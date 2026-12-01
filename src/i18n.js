// ---------- languages
// English is the source language of every theme: scenes, subtitles and page heads are written in English. Another
// language of a theme is one dictionary, src/themes/<theme>/i18n/<lang>.js, which calls translations() and is loaded
// right after this file: { "<English text>": "<translation>" }. The engine translates the subtitles, chapter titles
// and source labels (see translateScenes() in engine.js); a scene wraps its on-screen labels in tr().
// Loaded after engine.js and before the dictionaries of the page, so everything that reads a dictionary looks it up
// at call time, never here.

// A language code: two lowercase letters (ISO 639-1)
const LANG_CODE = /^[a-z]{2}$/;

// The language the page asks for: the `lang` query parameter (?lang=fr -> 'fr'), 'en' without one. An invalid code
// plays in English, with a warning. A valid code with no dictionary also plays in English: see playedLanguage().
const LANG = (() => {
  const lang = new URLSearchParams(location.search).get('lang');
  if (lang === null || lang === 'en') return 'en';
  if (!LANG_CODE.test(lang)) {
    console.warn(`?lang=${lang} is not a language code (two lowercase letters, e.g. fr): playing in English`);
    return 'en';
  }
  return lang;
})();

// The dictionaries registered by translations(), in registration order: language code -> Map of English text ->
// translation. A Map, so a key such as "constructor" never finds an object property.
const DICTIONARIES = new Map();
// The keys looked up by tr() and trOptional(), and those without a translation, in first-seen order: the scripts
// read them with i18nReport() to check a dictionary.
const usedKeys = new Set();
const missingKeys = new Set();
// The strings tr() returned, placeholders filled, in first-seen order: the scripts accept a visible text equal to one
// of them as gone through tr(), so a label built from a template such as 'Day {n}' is not reported as untranslated.
const shownTexts = new Set();
// Set once the warning about a language with no dictionary is shown, so it shows once per page
let unknownLanguageWarned = false;

// Registers the dictionary of a language, called by src/themes/<theme>/i18n/<lang>.js: dict = { "<English text>":
// "<translation>" }, an empty translation standing for one not written yet.
function translations(lang, dict) {
  if (lang === 'en') throw new Error('translations(): English is the source language, it has no dictionary');
  if (typeof lang !== 'string' || !LANG_CODE.test(lang)) {
    throw new Error(`translations(): ${lang} is not a language code (two lowercase letters, e.g. fr)`);
  }
  if (typeof dict !== 'object' || dict === null || Array.isArray(dict)) {
    throw new Error(`translations('${lang}'): the dictionary is not an object of English text -> translation`);
  }
  if (DICTIONARIES.has(lang)) throw new Error(`translations('${lang}'): this language is already registered`);
  const notText = Object.keys(dict).filter(key => typeof dict[key] !== 'string');
  if (notText.length) {
    throw new Error(`translations('${lang}'): not a string, the translation of ${notText.map(k => `"${k}"`)}`);
  }
  DICTIONARIES.set(lang, new Map(Object.entries(dict)));
}

// The language the page plays in: LANG, or English when LANG has no dictionary on this page (one warning). Read at
// call time, once the dictionaries of the page are registered.
function playedLanguage() {
  if (LANG === 'en' || DICTIONARIES.has(LANG)) return LANG;
  if (!unknownLanguageWarned) {
    console.warn(`?lang=${LANG}: this theme has no translation in this language, playing in English`);
    unknownLanguageWarned = true;
  }
  return 'en';
}

// Replaces each {name} placeholder of text by String(vars[name]); a placeholder with no var stays as is
function fillPlaceholders(text, vars) {
  return text.replace(/\{(\w+)\}/g, (placeholder, name) => {
    return Object.hasOwn(vars, name) ? String(vars[name]) : placeholder;
  });
}

// The translation of key in the page language, its {name} placeholders replaced by vars: tr('Day {n}', { n: 3 }).
// A missing or empty translation falls back to English and is recorded as missing, so the live page still plays
// while a translation is in progress (the render, SRT and Markdown exports refuse it).
function tr(key, vars = {}) {
  usedKeys.add(key);
  const text = fillPlaceholders(translationOf(key), vars);
  shownTexts.add(text);
  return text;
}

// The translation of key in the page language: key itself in English, or when it has no translation (recorded as
// missing)
function translationOf(key) {
  if (playedLanguage() === 'en') return key;
  const translation = DICTIONARIES.get(LANG).get(key);
  if (!translation) {
    missingKeys.add(key);
    return key;
  }
  return translation;
}

// The translation of key in the page language, or undefined in English or when there is none: for a text with its
// own fallback, such as a subtitle's `say`, whose fallback is its translated text. Never recorded as missing.
function trOptional(key) {
  if (playedLanguage() === 'en') return undefined;
  const translation = DICTIONARIES.get(LANG).get(key);
  if (!translation) return undefined;
  usedKeys.add(key);
  return translation;
}

// The languages of the page: English, then each registered dictionary, e.g. ['en', 'fr']
function pageLanguages() {
  return ['en', ...DICTIONARIES.keys()];
}

// The translation state of the page, JSON-serializable for the scripts (page.evaluate): the language it plays in, the
// keys looked up so far, with those missing a translation, and the strings tr() returned (shown), placeholders
// filled: a visible text equal to one of them went through tr()
function i18nReport() {
  return {
    lang: playedLanguage(),
    missing: [...missingKeys],
    used: [...usedKeys],
    shown: [...shownTexts],
  };
}
