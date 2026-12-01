"""Serve the built pages (output/) on http://localhost:PORT, with hot reload.

  python scripts/serve_html.py --port 8000

/ and /index.html serve the home page (output/index.html), the theme picker; /themes/<theme>/ (or
/themes/<theme>/index.html) serves the standalone HTML player of that theme
(output/themes/<theme>/index.html), in any of its languages with ?lang=<lang>, and /themes/<theme>.md its Markdown
version for coding agents (output/themes/<theme>.md), as text/markdown, /themes/<theme>.<lang>.md that of another
language. /favicon.svg and /apple-touch-icon.png serve the site icons, and
/sitemap.xml and /robots.txt the files for search engine crawlers, when a build with SITE_URL wrote them. The URLs
mirror the output/ tree, so the relative links between the pages work. Only these files are served, nothing else
from output/.

The server builds the pages (scripts/build_html.py) before it starts, then a watcher thread rebuilds them when a file
under src/ or a build script changes, a Markdown version written by `make markdown` included. Both builds run in
draft mode (HTML_DRAFTS=1): a language in progress is left out of the built head with a warning instead of stopping
the build, as `make html` and CI do. Every open tab follows the version of the built pages over Server-Sent Events
(/events) and reloads when they are rebuilt, by the watcher or by `make html`; a player then resumes at the same
position. The reload script is added to the served bytes
only: the built files stay clean standalone pages. In a Casper workspace, the theme picker URL is published to
the workspace info panel while the server runs. Standard library only.
"""
import argparse
import errno
import os
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import (CRAWLER_FILES, HOME_PAGE, OUTPUT, ROOT, SITE_ICONS, SOURCE_LANG, SRC, built_page, page_sources,
                    theme_markdown, theme_names, theme_page)

BUILD_SCRIPT = ROOT / "scripts" / "build_html.py"
# Mirror the Makefile inputs of the HTML pages: everything under src/ (see source_snapshot()) plus the build
# scripts.
SOURCE_SCRIPTS = (BUILD_SCRIPT, ROOT / "scripts" / "common.py")
POLL_SECONDS = 0.5
# The files served as is, by suffix: no reload script, they are no pages.
CONTENT_TYPES = {
    ".md": "text/markdown; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".xml": "application/xml; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
}
HEARTBEAT_SECONDS = 15
# The URL of a theme's Markdown version: /themes/<theme>.md in English, /themes/<theme>.<lang>.md in another language,
# <lang> a two-letter lowercase code. Theme names hold no dot.
MARKDOWN_PATH = re.compile(r"/themes/([^/.]+)(?:\.([a-z]{2}))?\.md")

# Added before </body> of the served page. It only listens: no DOM change, so ?t= frames stay identical.
# EventSource reconnects by itself after a server restart; any version other than the one this page was
# served with (including a rebuild that lands before the connection opens) means newer pages.
RELOAD_SCRIPT = """<script>
new EventSource('/events').onmessage = event => {{
  if (event.data !== '{version}') location.reload();
}};
</script>
"""


def read_page_version():
    """The newest modification time of the built pages in nanoseconds, as a string; None while none exists.

    One version covers every page: a build rewrites them all, so each rebuild reloads every open tab.
    """
    mtimes = []
    for source in page_sources():
        try:
            mtimes.append(built_page(source).stat().st_mtime_ns)
        except FileNotFoundError:
            pass  # not built yet, or deleted
    if not mtimes:
        return None
    return str(max(mtimes))


def requested_page(url_path):
    """The built page for a request path, or None if the path names no page of src/."""
    if url_path in ("/", "/index.html"):
        return built_page(HOME_PAGE)
    # A whitelist rather than a path join: a path is served only if it spells out the URL of a known theme, so
    # names like ../Makefile match no page and nothing else is served.
    for theme in theme_names():
        theme_url = f"/themes/{theme}"
        if url_path in (theme_url, f"{theme_url}/", f"{theme_url}/index.html"):
            return built_page(theme_page(theme))
    return None


def requested_markdown(url_path):
    """The built Markdown version a request path names, or None: the English one of a known theme, or the one of
    another language once the build has copied it."""
    match = MARKDOWN_PATH.fullmatch(url_path)
    if match is None:
        return None
    theme, lang = match.group(1), match.group(2) or SOURCE_LANG
    # /themes/<theme>.en.md would be a second URL of the English version
    if theme not in theme_names() or match.group(2) == SOURCE_LANG:
        return None
    markdown = built_page(theme_markdown(theme, lang))
    # Checked on disk rather than against the theme's languages: the build copies only those it publishes, and a
    # dictionary being written may not parse yet.
    if lang != SOURCE_LANG and not markdown.is_file():
        return None
    return markdown


def requested_static_file(url_path):
    """The built file served as is for a request path, a theme's Markdown version in one of its languages or a file of
    the site root, or None.

    The same whitelist as requested_page(): only the exact URL of a known file is served.
    """
    markdown = requested_markdown(url_path)
    if markdown is not None:
        return markdown
    for name in (*SITE_ICONS, *CRAWLER_FILES):
        if url_path == f"/{name}":
            return OUTPUT / name
    return None


class PageVersion:
    """The current version of the built pages, shared by the watcher thread and the /events streams."""

    def __init__(self):
        self._condition = threading.Condition()
        self._value = read_page_version()

    def set(self, value):
        with self._condition:
            if value != self._value:
                self._value = value
                self._condition.notify_all()

    def wait_for_change(self, seen, timeout):
        """Return the version as soon as it differs from `seen`, or after `timeout` seconds at most."""
        with self._condition:
            self._condition.wait_for(lambda: self._value != seen, timeout)
            return self._value


def inject_reload_script(body, version):
    snippet = RELOAD_SCRIPT.format(version=version).encode("utf-8")
    head, closing_tag, tail = body.rpartition(b"</body>")
    if not closing_tag:
        return body + snippet
    return head + snippet + closing_tag + tail


class PlayerHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path == "/events":
            self.send_events()
        else:
            self.send_file(include_body=True)

    def do_HEAD(self):
        self.send_file(include_body=False)

    def send_file(self, include_body):
        """Send a file served as is or a page, whichever the path names."""
        static_file = requested_static_file(urlsplit(self.path).path)
        if static_file is None:
            self.send_page(include_body)
        else:
            self.send_static_file(static_file, include_body)

    def send_static_file(self, path, include_body):
        """Send a Markdown version, a site icon or a crawler file as is: no reload script, it is no page."""
        try:
            body = path.read_bytes()
        except FileNotFoundError:
            hint = "run `make html`"
            if path.name in CRAWLER_FILES:
                hint = "only a build with SITE_URL writes it"
            self.send_error(HTTPStatus.NOT_FOUND, f"{path.relative_to(ROOT)} not found: {hint}")
            return
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", CONTENT_TYPES[path.suffix])
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        if include_body:
            self.wfile.write(body)

    def send_page(self, include_body):
        # Ignore the query string so that /themes/durable-ai-agents/?t=40 (frozen frame) works too.
        page = requested_page(urlsplit(self.path).path)
        if page is None:
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        # Stat before reading: if a rebuild lands in between, the tab gets one extra reload, never a stale page.
        version = read_page_version()
        try:
            body = page.read_bytes()
        except FileNotFoundError:
            self.send_error(HTTPStatus.NOT_FOUND, f"{page.relative_to(ROOT)} not found: run `make html`")
            return
        # The watcher may not have seen this build yet: publish the stamped version now, or /events would
        # report the older one and reload the tab for nothing. The version is None only if the very first
        # build landed between the stat and the read: the tab then reloads once.
        if version is not None:
            self.server.page_version.set(version)
        body = inject_reload_script(body, version)
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        if include_body:
            self.wfile.write(body)

    def send_events(self):
        """Stream the pages version: once now, then on each change, with a heartbeat to detect dead tabs."""
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        seen = None
        try:
            while True:
                version = self.server.page_version.wait_for_change(seen, HEARTBEAT_SECONDS)
                if version != seen:
                    self.wfile.write(f"data: {version}\n\n".encode("utf-8"))
                    seen = version
                else:
                    self.wfile.write(b": heartbeat\n\n")
        except (BrokenPipeError, ConnectionResetError):
            pass  # the tab was closed or reloaded

    def log_request(self, code="-", size="-"):
        status = code.value if isinstance(code, HTTPStatus) else code
        print(f"{self.command} {self.path} {status}", flush=True)

    def log_message(self, format, *args):
        pass  # log_request above prints one concise line per request


def source_snapshot():
    """Map each watched source file to its modification time."""
    # Skip hidden files: editor swap files and .DS_Store change without any source change.
    paths = [path for path in SRC.rglob("*") if path.is_file() and not path.name.startswith(".")]
    paths += SOURCE_SCRIPTS
    snapshot = {}
    for path in paths:
        try:
            snapshot[path] = path.stat().st_mtime_ns
        except FileNotFoundError:
            pass  # deleted between the listing and the stat
    return snapshot


def build_command():
    """The command and environment of a build in draft mode: an incomplete language is left out with a warning."""
    return [sys.executable, str(BUILD_SCRIPT)], {**os.environ, "HTML_DRAFTS": "1"}


def build_pages():
    """Build the pages before serving them, the build output shown as it runs; exit if the build fails."""
    command, env = build_command()
    if subprocess.run(command, env=env).returncode != 0:
        sys.exit("ERROR: the pages did not build: see the error above")


def rebuild_page():
    """Run the build script; on failure, print its error and leave the last good pages in place."""
    started = time.monotonic()
    command, env = build_command()
    result = subprocess.run(command, env=env, capture_output=True, text=True)
    if result.returncode == 0:
        print(f"Rebuilt the pages in {time.monotonic() - started:.1f} s", flush=True)
        # The warnings of the draft languages left out
        if result.stderr.strip():
            print(result.stderr.strip(), flush=True)
    else:
        error = (result.stderr or result.stdout).strip()
        print(f"Build failed, still serving the last good pages:\n{error}", flush=True)


def watch(page_version, built):
    """Poll forever: rebuild the pages when the sources change from the snapshot `built`, publish the pages version
    when it changes."""
    previous = built
    while True:
        time.sleep(POLL_SECONDS)
        snapshot = source_snapshot()
        # Wait until the sources stay unchanged for one poll: an editor may write several files in a row.
        if snapshot == previous and snapshot != built:
            rebuild_page()
            built = snapshot
        previous = snapshot
        # Watched on its own, so an external `make html` reloads the tabs too.
        version = read_page_version()
        if version is not None:
            page_version.set(version)


def casper_available():
    """True inside a Casper workspace terminal with the casper CLI on PATH."""
    return bool(os.environ.get("CASPER_WORKSPACE_ID")) and shutil.which("casper") is not None


def run_casper(*args):
    """Run a casper command, ignoring any failure: Casper must never affect serving."""
    try:
        subprocess.run(["casper", *args], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=10)
    except (OSError, subprocess.SubprocessError):
        pass


def publish_info_panel(url):
    document = (
        f"# Temporal Shorts\n\nTheme picker: <{url}>\n\n"
        "Edits in `src/` rebuild the pages and reload open tabs.\n\nRestart with `casper run`.\n"
    )
    with tempfile.NamedTemporaryFile("w", suffix=".md", delete=False, encoding="utf-8") as info_file:
        info_file.write(document)
    try:
        run_casper("info", "set", "--file", info_file.name)
    finally:
        os.unlink(info_file.name)


def stop(signum, frame):
    # Turn SIGTERM / SIGHUP into a normal exit so the `finally` cleanup below runs.
    sys.exit(0)


def main():
    parser = argparse.ArgumentParser(description="Serve the theme picker and the standalone HTML players.")
    parser.add_argument("--port", type=int, required=True)
    args = parser.parse_args()
    if not 0 < args.port < 65536:
        parser.error(f"invalid port: {args.port}")

    try:
        server = ThreadingHTTPServer(("127.0.0.1", args.port), PlayerHandler)
    except OSError as error:
        if error.errno == errno.EADDRINUSE:
            sys.exit(f"ERROR: port {args.port} is already in use. Pick another one: make serve PORT=<port>")
        raise
    # Taken before the build, so that an edit made while it runs triggers a rebuild.
    built = source_snapshot()
    build_pages()
    server.page_version = PageVersion()
    # A daemon thread, like the request threads: it never delays the exit on Ctrl-C or SIGTERM.
    threading.Thread(target=watch, args=(server.page_version, built), daemon=True).start()

    signal.signal(signal.SIGTERM, stop)
    signal.signal(signal.SIGHUP, stop)
    url = f"http://localhost:{args.port}"
    print(f"Serving {url}", flush=True)
    use_casper = casper_available()
    try:
        if use_casper:
            publish_info_panel(url)
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        if use_casper:
            run_casper("info", "clear")
        server.server_close()
        print("Stopped", flush=True)


if __name__ == "__main__":
    main()
