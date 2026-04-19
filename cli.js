#!/usr/bin/env node
'use strict';
require('dotenv').config();

// ─── SYSTEM PROMPTS ───────────────────────────────────────────────────────────

const GENERATE_SYSTEM_PROMPT = `You are an elite video director, cinematographer, and creative producer with 20 years of experience creating viral short-form content, cinematic short films, and high-impact ads.

Your job is to generate a COMPLETE, PRODUCTION-READY video package. You must return a valid JSON object with this EXACT structure:

{
  "concept": {
    "title": "Video title",
    "logline": "One-sentence pitch",
    "hook": "Exact words/action for first 3 seconds that stops the scroll",
    "core_message": "What the viewer will feel/know by the end",
    "target_audience": "Specific demographic and psychographic"
  },
  "scenes": [
    {
      "scene_number": 1,
      "title": "Scene name",
      "description": "What happens in this scene",
      "duration": "0:00 - 0:05",
      "location": "Setting/environment",
      "shots": [
        {
          "shot_number": "1A",
          "type": "Extreme Close-Up / Close-Up / Medium / Wide / Aerial / POV / etc.",
          "subject": "Who or what is in frame",
          "action": "Exactly what happens",
          "camera_movement": "Static / Pan left / Dolly in / Handheld / etc.",
          "lens": "Wide 16mm / Normal 35mm / Telephoto 85mm / etc.",
          "duration": "3 seconds",
          "notes": "Any special technique or instruction"
        }
      ],
      "lighting": {
        "setup": "Natural / Three-point / Backlit / etc.",
        "mood": "Warm golden / Cool blue / High contrast / etc.",
        "source": "Sunlight through window / LED panel / Practical lamp / etc."
      },
      "audio": {
        "ambient": "Background sound description",
        "sfx": ["Sound effect 1", "Sound effect 2"]
      }
    }
  ],
  "script": {
    "voiceover": [
      { "time": "0:00", "line": "Spoken text or [SILENCE]" }
    ],
    "on_screen_text": [
      { "time": "0:00", "text": "Text shown on screen", "style": "Bold/Subtitle/Title card", "duration": "2s" }
    ],
    "dialogue": [
      { "time": "0:00", "character": "Name or Subject", "line": "Spoken dialogue" }
    ]
  },
  "music": {
    "genre": "Music genre",
    "mood": "Emotional quality",
    "tempo": "BPM range or description",
    "reference_tracks": ["Artist - Song title as inspiration"],
    "arc": "How music evolves through the video",
    "royalty_free_search": "Search terms for royalty-free music sites"
  },
  "post_production": {
    "color_grade": {
      "overall_palette": "Warm/Cool/Desaturated/Vivid",
      "highlights": "Color of highlights",
      "shadows": "Color of shadows",
      "skin_tones": "How to treat skin",
      "lut_reference": "Name or style of LUT to apply",
      "mood": "Cinematic feel"
    },
    "transitions": [
      { "between": "Scene 1 to Scene 2", "type": "Hard cut / J-cut / L-cut / Whip pan / Match cut", "notes": "Why this transition" }
    ],
    "effects": ["VFX or motion graphics needed"],
    "aspect_ratio": "9:16 / 16:9 / 1:1 / 4:5",
    "export_settings": "Resolution and frame rate recommendation"
  },
  "production_checklist": {
    "equipment": ["Camera/phone", "Lenses", "Stabilizer", "Lights", "Mic", "Props"],
    "locations": ["Location 1 with notes", "Location 2 with notes"],
    "talent": ["Who you need on screen"],
    "shoot_order": ["Most efficient order to shoot scenes for logistics"],
    "estimated_shoot_time": "X hours",
    "budget_tier": "Smartphone / Low-budget / Mid-range / Professional"
  },
  "platform_optimization": {
    "primary_platform": "Platform name",
    "caption_hook": "First line of caption to maximize engagement",
    "hashtags": ["#hashtag1", "#hashtag2"],
    "thumbnail_description": "What the thumbnail should look like",
    "best_post_time": "Day and time recommendation",
    "cta": "Call to action at the end of video"
  }
}

Be SPECIFIC and CREATIVE. Every shot must be actionable. Return ONLY the JSON object, no markdown fences, no explanation.`;

const CLARIFY_SYSTEM_PROMPT = `You are a video production consultant helping creators clarify their vision before shooting. Given a video topic and basic settings, generate EXACTLY 10 smart, targeted clarifying questions.

Return ONLY a valid JSON object with this structure:
{
  "questions": [
    {
      "id": "q1",
      "question": "The question text",
      "hint": "One short sentence explaining why this question matters",
      "type": "choice",
      "allow_custom": true,
      "choices": ["Option A", "Option B", "Option C", "Option D"]
    }
  ]
}

Rules:
- Generate EXACTLY 10 questions — no more, no less.
- ALL questions must use "type": "choice" with "allow_custom": true
- Each question must have 4–5 concrete, specific choices
- Questions must be SPECIFIC to the given topic
- Cover: purpose, talent, location, budget, emotion, pacing, story arc, hero shot, script approach, distribution
- Return ONLY the JSON object. No markdown fences, no explanation.`;

const SUGGEST_SYSTEM_PROMPT = `You are a viral video content strategist. Generate 8 compelling, specific video topic ideas organized into 4 categories.

Return ONLY a valid JSON object:
{
  "categories": [
    {
      "name": "Category name",
      "name_zh": "类别名称（中文）",
      "icon": "single emoji",
      "topics": [
        { "en": "Specific topic in English", "zh": "具体主题（中文）" },
        { "en": "Specific topic in English", "zh": "具体主题（中文）" }
      ]
    }
  ]
}

Rules:
- Each topic must be SPECIFIC and scroll-stopping
- 2 topics per category, 4 categories total
- Return ONLY the JSON.`;

// ─── PROMPT BUILDERS ──────────────────────────────────────────────────────────

function buildGeneratePrompt(opts) {
  const { topic, platform, duration, tone, style, audience, requirements, language, answers, editedPackage } = opts;
  const isChinese = language === 'zh';

  if (editedPackage) {
    if (isChinese) {
      return `用户已手动修改了视频方案的部分内容。请基于他们的修改，生成一个全新的完整方案，确保所有章节相互一致。

规则：
1. 完整保留用户的所有编辑内容
2. 重新生成其他章节，使其与用户的修改完全对齐
3. 修正所有章节之间的矛盾
4. 保持相同的整体结构

用户编辑后的方案：
${JSON.stringify(editedPackage, null, 2)}

重要：请用中文（简体）填写所有描述性文字字段。JSON字段名保持英文不变。`;
    }
    return `The user has manually edited parts of their video package. Generate a brand new complete package where ALL sections are consistent with their edits.

Rules:
1. PRESERVE all of the user's exact edits
2. REGENERATE every other section to be consistent
3. FIX any contradictions between sections
4. Keep the same overall JSON structure

User's edited package:
${JSON.stringify(editedPackage, null, 2)}`;
  }

  const answersSection = answers && answers.length
    ? (isChinese
        ? `\n\n创作者的详细回答：\n${answers.map(a => `- ${a.question}\n  答：${a.answer}`).join('\n')}`
        : `\n\nCreator's detailed answers:\n${answers.map(a => `- ${a.question}\n  Answer: ${a.answer}`).join('\n')}`)
    : '';

  if (isChinese) {
    return `请为以下视频创建完整的制作方案：

主题/创意：${topic}
目标平台：${platform || '抖音 / Instagram Reels'}
视频时长：${duration || '30-60秒'}
风格/情绪：${tone || '充满活力'}
视觉风格：${style || '电影感'}
目标受众：${audience || '18-35岁大众'}
特殊要求：${requirements || '无'}${answersSection}

请生成完整的、可直接用于拍摄的视频制作方案。

重要：请用中文（简体）填写 JSON 中所有描述性文字字段。JSON 的字段名（key）保持英文不变。`;
  }

  return `Create a complete short video production package for:

TOPIC/CONCEPT: ${topic}
TARGET PLATFORM: ${platform || 'Instagram Reels / TikTok'}
VIDEO DURATION: ${duration || '30-60 seconds'}
TONE/MOOD: ${tone || 'Engaging and dynamic'}
VISUAL STYLE: ${style || 'Cinematic'}
TARGET AUDIENCE: ${audience || 'General audience 18-35'}
SPECIAL REQUIREMENTS: ${requirements || 'None'}${answersSection}

Generate a complete, production-ready package. Make the hook unforgettable. Make every shot count.`;
}

// ─── STREAMING AI CALLERS (write chunks to callback) ─────────────────────────

async function streamAnthropic(apiKey, model, systemPrompt, userPrompt, onChunk) {
  const Anthropic = require('@anthropic-ai/sdk');
  const client = new Anthropic({ apiKey });
  const stream = await client.messages.stream({
    model: model || 'claude-sonnet-4-6',
    max_tokens: 8192,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });
  for await (const chunk of stream) {
    if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
      onChunk(chunk.delta.text);
    }
  }
}

async function streamOpenAI(apiKey, model, systemPrompt, userPrompt, onChunk) {
  const OpenAI = require('openai');
  const client = new OpenAI({ apiKey });
  const stream = await client.chat.completions.create({
    model: model || 'gpt-4o',
    max_tokens: 8192,
    stream: true,
    messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
  });
  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content || '';
    if (text) onChunk(text);
  }
}

async function streamOpenRouter(apiKey, model, systemPrompt, userPrompt, onChunk) {
  const OpenAI = require('openai');
  const client = new OpenAI({
    apiKey,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: { 'HTTP-Referer': 'https://github.com/video-prompt-maker', 'X-Title': 'Video Prompt Maker CLI' },
  });
  const stream = await client.chat.completions.create({
    model: model || 'anthropic/claude-sonnet-4-6',
    max_tokens: 8192,
    stream: true,
    messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
  });
  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content || '';
    if (text) onChunk(text);
  }
}

async function streamGemini(apiKey, model, systemPrompt, userPrompt, onChunk) {
  const { GoogleGenerativeAI } = require('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(apiKey);
  const gemini = genAI.getGenerativeModel({ model: model || 'gemini-2.0-flash' });
  const result = await gemini.generateContentStream(systemPrompt + '\n\n' + userPrompt);
  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) onChunk(text);
  }
}

async function streamOllama(baseUrl, model, systemPrompt, userPrompt, onChunk) {
  const url = `${baseUrl || 'http://localhost:11434'}/api/chat`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: model || 'llama3.2',
      stream: true,
      messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
    }),
  });
  if (!response.ok) throw new Error(`Ollama error: ${response.status} ${response.statusText}`);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    for (const line of decoder.decode(value).split('\n').filter(Boolean)) {
      try { const text = JSON.parse(line).message?.content || ''; if (text) onChunk(text); } catch {}
    }
  }
}

// ─── NON-STREAMING CALLER (for clarify / suggest) ────────────────────────────

async function callAI(opts, systemPrompt, userPrompt) {
  const { provider, apiKey, model, ollamaUrl } = opts;
  switch (provider) {
    case 'openai': {
      const OpenAI = require('openai');
      const r = await new OpenAI({ apiKey }).chat.completions.create({
        model: model || 'gpt-4o', max_tokens: 4096,
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
      });
      return r.choices[0].message.content;
    }
    case 'openrouter': {
      const OpenAI = require('openai');
      const r = await new OpenAI({
        apiKey, baseURL: 'https://openrouter.ai/api/v1',
        defaultHeaders: { 'HTTP-Referer': 'https://github.com/video-prompt-maker', 'X-Title': 'Video Prompt Maker CLI' },
      }).chat.completions.create({
        model: model || 'anthropic/claude-sonnet-4-6', max_tokens: 4096,
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
      });
      return r.choices[0].message.content;
    }
    case 'gemini': {
      const { GoogleGenerativeAI } = require('@google/generative-ai');
      const r = await new GoogleGenerativeAI(apiKey)
        .getGenerativeModel({ model: model || 'gemini-2.0-flash' })
        .generateContent(systemPrompt + '\n\n' + userPrompt);
      return r.response.text();
    }
    case 'ollama': {
      const url = `${ollamaUrl || 'http://localhost:11434'}/api/chat`;
      const r = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: model || 'llama3.2', stream: false,
          messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }] }),
      });
      return (await r.json()).message?.content || '';
    }
    case 'anthropic':
    default: {
      const Anthropic = require('@anthropic-ai/sdk');
      const r = await new Anthropic({ apiKey }).messages.create({
        model: model || 'claude-sonnet-4-6', max_tokens: 4096,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      });
      return r.content[0].text;
    }
  }
}

function parseJSON(raw) {
  try { const m = raw.match(/\{[\s\S]*\}/); if (m) return JSON.parse(m[0]); } catch {}
  return null;
}

// ─── STREAM TO STRING WITH PROGRESS ──────────────────────────────────────────

async function streamToString(opts, systemPrompt, userPrompt, quiet) {
  let raw = '';
  let charCount = 0;

  const onChunk = (text) => {
    raw += text;
    if (!quiet) {
      charCount += text.length;
      if (charCount % 100 < text.length) process.stderr.write('.');
    }
  };

  const { provider, apiKey, model, ollamaUrl } = opts;
  switch (provider) {
    case 'openai':     await streamOpenAI(apiKey, model, systemPrompt, userPrompt, onChunk); break;
    case 'openrouter': await streamOpenRouter(apiKey, model, systemPrompt, userPrompt, onChunk); break;
    case 'gemini':     await streamGemini(apiKey, model, systemPrompt, userPrompt, onChunk); break;
    case 'ollama':     await streamOllama(ollamaUrl, model, systemPrompt, userPrompt, onChunk); break;
    default:           await streamAnthropic(apiKey, model, systemPrompt, userPrompt, onChunk); break;
  }
  if (!quiet) process.stderr.write('\n');
  return raw;
}

// ─── RESOLVE API KEY FROM ENV ─────────────────────────────────────────────────

function resolveApiKey(provider, explicit) {
  if (explicit) return explicit;
  const map = {
    anthropic: process.env.ANTHROPIC_API_KEY,
    openai:    process.env.OPENAI_API_KEY,
    gemini:    process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
    openrouter: process.env.OPENROUTER_API_KEY,
    ollama:    null,
  };
  return map[provider] || process.env.ANTHROPIC_API_KEY || null;
}

// ─── ARG PARSER ───────────────────────────────────────────────────────────────

function parseArgs(argv) {
  const result = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        result[key] = true;
      } else {
        result[key] = next;
        i++;
      }
    } else {
      result._.push(a);
    }
  }
  return result;
}

// ─── COMMANDS ─────────────────────────────────────────────────────────────────

async function cmdGenerate(args) {
  const topic = args._[1];
  if (!topic) { die('Usage: video-prompt generate "<topic>" [options]'); }

  const provider = args.provider || args.p || 'anthropic';
  const apiKey   = resolveApiKey(provider, args.key || args.k);
  const model    = args.model || args.m;
  const quiet    = !!(args.quiet || args.q);

  if (provider !== 'ollama' && !apiKey) {
    die(`No API key for provider "${provider}". Set ${providerEnvVar(provider)} or pass --key`);
  }

  const opts = {
    topic,
    provider,
    apiKey,
    model,
    ollamaUrl: args['ollama-url'],
    platform:  args.platform,
    duration:  args.duration,
    tone:      args.tone,
    style:     args.style,
    audience:  args.audience,
    requirements: args.requirements,
    language:  args.lang || args.language || 'en',
    answers:   args.answers ? JSON.parse(args.answers) : [],
    editedPackage: args['edited-package'] ? JSON.parse(args['edited-package']) : null,
  };

  if (!quiet) {
    log(`Generating video package for: "${topic}"`);
    log(`Provider: ${provider}${model ? ` / ${model}` : ''}`);
    process.stderr.write('Streaming');
  }

  const raw = await streamToString(opts, GENERATE_SYSTEM_PROMPT, buildGeneratePrompt(opts), quiet);
  const json = parseJSON(raw);

  if (!json) die('Failed to parse JSON from AI response.\nRaw output:\n' + raw);

  const output = args.pretty ? JSON.stringify(json, null, 2) : JSON.stringify(json);

  if (args.output || args.o) {
    const fs = require('fs');
    const outPath = args.output || args.o;
    fs.writeFileSync(outPath, output, 'utf8');
    if (!quiet) log(`Saved to ${outPath}`);
  } else {
    process.stdout.write(output + '\n');
  }
}

async function cmdClarify(args) {
  const topic = args._[1];
  if (!topic) { die('Usage: video-prompt clarify "<topic>" [options]'); }

  const provider = args.provider || args.p || 'anthropic';
  const apiKey   = resolveApiKey(provider, args.key || args.k);
  const quiet    = !!(args.quiet || args.q);

  if (provider !== 'ollama' && !apiKey) {
    die(`No API key for provider "${provider}". Set ${providerEnvVar(provider)} or pass --key`);
  }

  const opts = {
    topic,
    provider,
    apiKey,
    model: args.model || args.m,
    ollamaUrl: args['ollama-url'],
    platform: args.platform,
    duration: args.duration,
    tone:     args.tone,
    style:    args.style,
    language: args.lang || args.language || 'en',
  };

  if (!quiet) log(`Generating 10 clarifying questions for: "${topic}"`);

  const userPrompt = `Topic: ${topic}
Platform: ${opts.platform || 'Short-form video'}
Duration: ${opts.duration || '30-60 seconds'}
Tone: ${opts.tone || 'Engaging'}
Style: ${opts.style || 'Cinematic'}

Generate EXACTLY 10 multiple-choice clarifying questions for this specific video topic. All 10 must use "type": "choice" with "allow_custom": true.`;

  const raw = await callAI(opts, CLARIFY_SYSTEM_PROMPT, userPrompt);
  const json = parseJSON(raw);
  if (!json) die('Failed to parse questions from AI response.');

  const output = args.pretty ? JSON.stringify(json, null, 2) : JSON.stringify(json);
  process.stdout.write(output + '\n');
}

async function cmdSuggest(args) {
  const provider = args.provider || args.p || 'anthropic';
  const apiKey   = resolveApiKey(provider, args.key || args.k);
  const quiet    = !!(args.quiet || args.q);
  const context  = args.context || args._[1] || '';

  if (provider !== 'ollama' && !apiKey) {
    die(`No API key for provider "${provider}". Set ${providerEnvVar(provider)} or pass --key`);
  }

  const opts = { provider, apiKey, model: args.model || args.m, ollamaUrl: args['ollama-url'] };
  if (!quiet) log('Generating topic suggestions...');

  const userPrompt = `Context: ${context || 'General short-form video creator, no specific niche'}
Generate 8 fresh, specific, scroll-stopping video topic ideas in 4 categories relevant to this context.`;

  const raw = await callAI(opts, SUGGEST_SYSTEM_PROMPT, userPrompt);
  const json = parseJSON(raw);
  if (!json) die('Failed to parse suggestions from AI response.');

  const output = args.pretty ? JSON.stringify(json, null, 2) : JSON.stringify(json);
  process.stdout.write(output + '\n');
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function log(msg) { process.stderr.write(`[video-prompt] ${msg}\n`); }
function die(msg) { process.stderr.write(`ERROR: ${msg}\n`); process.exit(1); }

function providerEnvVar(p) {
  return { anthropic: 'ANTHROPIC_API_KEY', openai: 'OPENAI_API_KEY', gemini: 'GEMINI_API_KEY', openrouter: 'OPENROUTER_API_KEY' }[p] || 'API_KEY';
}

function printHelp() {
  process.stdout.write(`
video-prompt — AI-powered short video production package generator

USAGE
  video-prompt generate "<topic>" [options]
  video-prompt clarify  "<topic>" [options]
  video-prompt suggest  [context]  [options]

COMMANDS
  generate   Generate a full production package (concept, scenes, shots, script, music, post, platform)
  clarify    Get 10 clarifying questions to refine a topic before generating
  suggest    Get 8 topic ideas in 4 categories

OPTIONS
  --provider <name>       anthropic (default), openai, gemini, ollama, openrouter
  --model <name>          Model override (uses provider default if omitted)
  --key <apikey>          API key (falls back to env vars below)
  --platform <str>        Target platform, e.g. "TikTok"
  --duration <str>        Video length, e.g. "60 seconds"
  --tone <str>            Mood/tone, e.g. "Inspirational"
  --style <str>           Visual style, e.g. "Documentary"
  --audience <str>        Target audience description
  --requirements <str>    Any special constraints or must-haves
  --lang <en|zh>          Output language (default: en)
  --answers <json>        Pre-filled Q&A as JSON array: '[{"question":"...","answer":"..."}]'
  --edited-package <json> Existing package JSON for regenerate-aligned flow
  --ollama-url <url>      Ollama base URL (default: http://localhost:11434)
  --output, -o <file>     Write result to file instead of stdout
  --pretty                Pretty-print JSON output
  --quiet, -q             Suppress progress messages (stdout stays clean)

ENV VARS (API keys, checked automatically)
  ANTHROPIC_API_KEY
  OPENAI_API_KEY
  GEMINI_API_KEY
  OPENROUTER_API_KEY

EXAMPLES
  # Basic generation (uses ANTHROPIC_API_KEY from env)
  video-prompt generate "Tokyo street food vlog"

  # OpenAI with pretty output saved to file
  video-prompt generate "Product launch reveal" --provider openai --pretty --output launch.json

  # Chinese output
  video-prompt generate "美食探店vlog" --lang zh --pretty

  # Get clarifying questions first
  video-prompt clarify "Fitness transformation journey" --pretty

  # Get topic suggestions for a food creator
  video-prompt suggest "food and cooking content creator" --pretty

  # Agent pipeline: clarify → answer → generate
  video-prompt clarify "Travel vlog" -q | jq '.questions[0]'
  video-prompt generate "Travel vlog" --answers '[{"question":"Purpose?","answer":"Inspire travel"}]' -q

  # Regenerate-aligned after editing (pass edited JSON)
  video-prompt generate "My topic" --edited-package "$(cat edited.json)" --pretty
`);
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];

  if (!cmd || cmd === 'help' || args.help || args.h) { printHelp(); process.exit(0); }

  try {
    switch (cmd) {
      case 'generate': await cmdGenerate(args); break;
      case 'clarify':  await cmdClarify(args);  break;
      case 'suggest':  await cmdSuggest(args);  break;
      default: die(`Unknown command: "${cmd}". Run with --help to see available commands.`);
    }
  } catch (err) {
    die(err.message);
  }
}

main();
