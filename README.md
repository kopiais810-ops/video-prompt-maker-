# 🎬 Video Prompt Maker

An AI-powered short video production planner. Give it a topic and it generates a complete, production-ready package: concept, scene-by-scene shot list, script (voiceover, dialogue, on-screen text), music direction, color grade, transitions, equipment checklist, and platform optimization — all in one shot.

Works as a **web UI** (dark-mode single-page app) or a **CLI** (pipe-friendly JSON output for agent workflows).

Supports **Anthropic Claude**, **OpenAI**, **Google Gemini**, **Ollama** (local/offline), and **OpenRouter** (100+ models).

---

## Features

- **Smart Q&A flow** — AI asks 10 tailored multiple-choice questions before generating, so the output fits your exact vision
- **Topic inspiration panel** — pre-built categories + AI-generated suggestions when you have no idea where to start
- **Inline editing + version compare** — edit any field in the result, then regenerate a V2 that aligns everything with your changes; V1/V2/V3 tabs stay visible side by side
- **5 AI providers** — Claude, OpenAI, Gemini, Ollama (local), OpenRouter
- **CLI for agents** — clean JSON to stdout, progress to stderr; pipe directly into `jq` or other tools
- **Chinese / English UI** — full translation toggle

---

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org) v18 or higher
- API key for at least one provider (or [Ollama](https://ollama.com) running locally)

### Install

```bash
git clone https://github.com/YOUR_USERNAME/video-prompt-maker.git
cd video-prompt-maker
npm install
cp .env.example .env
# Edit .env and add your API key(s)
```

### Run the web UI

```bash
npm start
# Opens at http://localhost:3456
```

On Linux you can also double-click the desktop shortcut (`Video Prompt Maker.desktop`) if you set it up.

---

## CLI Usage

Install globally (one-time):

```bash
npm link
```

Then use `video-prompt` from anywhere:

```bash
# Generate a full production package
video-prompt generate "Tokyo street food vlog" --pretty

# Get 10 clarifying questions before generating
video-prompt clarify "Product launch reveal" --pretty

# Get 8 topic suggestions
video-prompt suggest "fitness and wellness creator" --pretty
```

### All options

```
video-prompt generate "<topic>" [options]
video-prompt clarify  "<topic>" [options]
video-prompt suggest  [context]  [options]

--provider <name>       anthropic (default), openai, gemini, ollama, openrouter
--model <name>          Model override (uses provider default if omitted)
--key <apikey>          API key (falls back to env vars)
--platform <str>        Target platform, e.g. "TikTok"
--duration <str>        Video length, e.g. "60 seconds"
--tone <str>            Mood/tone, e.g. "Inspirational"
--style <str>           Visual style, e.g. "Documentary"
--audience <str>        Target audience description
--requirements <str>    Special constraints or must-haves
--lang <en|zh>          Output language: en (default) or zh
--answers <json>        Pre-filled Q&A answers as JSON array
--edited-package <json> Existing package JSON for realign-and-regenerate flow
--ollama-url <url>      Ollama base URL (default: http://localhost:11434)
--output, -o <file>     Write result to file instead of stdout
--pretty                Pretty-print JSON output
--quiet, -q             Suppress progress messages (stdout stays clean JSON)
```

### Examples

```bash
# Use OpenAI, save to file
video-prompt generate "Product launch reveal" \
  --provider openai --model gpt-4o --pretty --output launch.json

# Chinese output
video-prompt generate "美食探店vlog" --lang zh --pretty

# Pipe into jq to extract just the concept
video-prompt generate "Drone landscape reel" -q | jq '.concept'

# Agent pipeline: get questions → answer → generate
video-prompt clarify "Travel vlog" -q \
  | jq -r '.questions[] | "Q: \(.question)"'

video-prompt generate "Travel vlog" \
  --answers '[{"question":"Purpose?","answer":"Inspire people to travel solo"}]' \
  -q --pretty

# Realign all sections after editing one part
video-prompt generate "Travel vlog" \
  --edited-package "$(cat my-edited-package.json)" --pretty

# Use local Ollama (no API key needed)
video-prompt generate "Short horror film" \
  --provider ollama --model llama3.2 --pretty
```

---

## Environment Variables

| Variable | Provider |
|---|---|
| `ANTHROPIC_API_KEY` | Anthropic Claude |
| `OPENAI_API_KEY` | OpenAI |
| `GEMINI_API_KEY` | Google Gemini |
| `OPENROUTER_API_KEY` | OpenRouter |
| `PORT` | Web UI port (default: `3456`) |

Ollama requires no key — just [install Ollama](https://ollama.com) and pull a model (`ollama pull llama3.2`).

---

## Output Structure

Every `generate` call returns a JSON object with these top-level keys:

| Key | Contents |
|---|---|
| `concept` | Title, logline, hook, core message, target audience |
| `scenes[]` | Per-scene: description, duration, location, shots table, lighting, audio |
| `script` | Voiceover timeline, on-screen text, dialogue |
| `music` | Genre, mood, tempo, arc, royalty-free search terms, reference tracks |
| `post_production` | Color grade, transitions, effects, aspect ratio, export settings |
| `production_checklist` | Equipment, locations, talent, shoot order, time estimate, budget tier |
| `platform_optimization` | Caption hook, hashtags, thumbnail description, best post time, CTA |

---

## Provider Defaults

| Provider | Default Model |
|---|---|
| Anthropic | `claude-sonnet-4-6` |
| OpenAI | `gpt-4o` |
| Gemini | `gemini-2.0-flash` |
| Ollama | `llama3.2` |
| OpenRouter | `anthropic/claude-sonnet-4-6` |

---

## License

MIT — free to use, modify, and distribute.
