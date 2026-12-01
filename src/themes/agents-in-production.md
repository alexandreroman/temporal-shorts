# AI Agents in Production with Temporal

How Temporal records each step of an AI agent as an event so that it resumes
after a crash with nothing redone and no token wasted, makes the Event History
its audit trail in the Temporal UI, and lets it wait for a human approval as
long as it takes without losing its context.

[Watch the video](/themes/agents-in-production/)

Your AI agent works in a demo. But in production?

## Chapter 1: Durable execution with Temporal

[Watch from 0:06](/themes/agents-in-production/#t=6)

Temporal records each step of the agent as an event in the Event History. If the
agent goes down mid-run, its context stays in these events. Another instance
replays them to catch up, then carries on with the work. With the context saved,
no token is wasted on resume.

## Chapter 2: An auditable agent

[Watch from 0:28](/themes/agents-in-production/#t=28)

In the Temporal UI, you can trace each of the agent's decisions, step by step.
Every LLM call is recorded there: you can see why the agent made its decision.

## Chapter 3: Human approval

[Watch from 0:42](/themes/agents-in-production/#t=42)

A human approval can take days: with Temporal, the agent waits for it without
blocking anything. Thanks to a durable timer, even restarted days later, the
agent keeps its context.

## Outro

[Watch from 0:59](/themes/agents-in-production/#t=59)

In production, AI agents need durable execution. Use Temporal to make your AI
agents resilient.
