# Sparkforge Openai Launch Lab

A generated OpenAI-powered launch brief builder for turning rough product ideas into first-release plans.

## What It Does

Sparkforge Openai Launch Lab turns a rough product idea into a launch-ready JSON brief with a name, audience, problem, solution, feature set, launch plan, risks, and next actions.

The server calls the OpenAI Responses API with Structured Outputs so the browser receives predictable fields that are easy to render.

## Setup

```powershell
copy .env.example .env
$env:OPENAI_API_KEY = "your_api_key_here"
# or
$env:openai_api_key = "your_api_key_here"
```

## Development

```powershell
npm test
npm start
```

Then open `http://localhost:3000`.
