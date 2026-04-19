require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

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
- Generate EXACTLY 10 questions — no more, no less. Count them before returning.
- ALL questions must use "type": "choice" — never use "type": "text"
- Every question MUST have "allow_custom": true so users can type a custom answer if none of the choices fit
- Each question must have 4–5 concrete, specific choices that are realistic options a creator would pick
- Questions must be SPECIFIC to the given topic — not generic filler
- Cover these 10 angles, one question each:
  1. Purpose / goal of the video
  2. Who is the main on-screen subject or talent
  3. Primary filming location or environment
  4. Budget and equipment level
  5. Desired emotional response from viewers
  6. Pacing and editing style
  7. Story arc or narrative structure
  8. Key hero visual moment or climax shot
  9. Script / voiceover approach
  10. Platform posting and distribution plan
- Choices must be concrete and visual, not vague categories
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
- Each topic must be a SPECIFIC, visual, scroll-stopping concept — not a vague label
- Make topics feel fresh and current, not generic
- 2 topics per category, 4 categories total
- Categories should vary widely (lifestyle, emotion, business, niche/unexpected)
- Return ONLY the JSON.`;

// ─── PROMPT BUILDERS ──────────────────────────────────────────────────────────

function buildGeneratePrompt(body) {
  const { topic, platform, duration, tone, style, audience, requirements, language, answers, editedPackage } = body;
  const isChinese = language === 'zh';

  // Regenerate-aligned flow: user edited a version, align everything
  if (editedPackage) {
    const langNote = isChinese
      ? '\n\n重要：请用中文（简体）填写所有描述性文字字段。JSON字段名保持英文不变。'
      : '';
    if (isChinese) {
      return `用户已手动修改了视频方案的部分内容。请基于他们的修改，生成一个全新的完整方案，确保所有章节相互一致、逻辑统一。

规则：
1. 完整保留用户的所有编辑内容（标题、旁白、场景描述等）
2. 重新生成其他章节，使其与用户的修改完全对齐
3. 修正所有章节之间的矛盾或不一致之处
4. 保持相同的整体结构和格式

用户编辑后的方案：
${JSON.stringify(editedPackage, null, 2)}${langNote}`;
    }
    return `The user has manually edited parts of their video package. Generate a brand new complete package where ALL sections are fully consistent and aligned with their edits.

Rules:
1. PRESERVE all of the user's exact edits (titles, scripts, hooks, shot descriptions, etc.)
2. REGENERATE every other section to be consistent with those changes
3. FIX any contradictions or inconsistencies between sections
4. Keep the same overall JSON structure

User's edited package:
${JSON.stringify(editedPackage, null, 2)}`;
  }

  const answersSection = answers && answers.length
    ? (isChinese
        ? `\n\n创作者的详细回答：\n${answers.map(a => `- ${a.question}\n  答：${a.answer}`).join('\n')}`
        : `\n\nCreator's detailed answers:\n${answers.map(a => `- ${a.question}\n  Answer: ${a.answer}`).join('\n')}`)
    : '';

  const langNote = isChinese
    ? '\n\n重要：请用中文（简体）填写 JSON 中所有描述性文字字段。JSON 的字段名（key）保持英文不变，只将值（value）翻译为中文。'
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

请生成完整的、可直接用于拍摄的视频制作方案。钩子要令人难忘，每个镜头都要有价值。${langNote}`;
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

function buildClarifyPrompt(body) {
  const { topic, platform, duration, tone, style, language } = body;
  const isChinese = language === 'zh';
  const langNote = isChinese
    ? '\n\nIMPORTANT: Write all question text, hint text, and choice text IN CHINESE (Simplified). Keep JSON keys in English.'
    : '';
  return `Topic: ${topic}
Platform: ${platform || 'Short-form video'}
Duration: ${duration || '30-60 seconds'}
Tone: ${tone || 'Engaging'}
Style: ${style || 'Cinematic'}${langNote}

Generate EXACTLY 10 multiple-choice clarifying questions for this specific video topic. All 10 must use "type": "choice" with "allow_custom": true.`;
}

function buildSuggestPrompt(context) {
  return `Context: ${context || 'General short-form video creator, no specific niche'}
Generate 8 fresh, specific, scroll-stopping video topic ideas in 4 categories relevant to this context.`;
}

// ─── AI CALLERS (streaming) ───────────────────────────────────────────────────

async function streamAnthropic(apiKey, model, systemPrompt, userPrompt, res) {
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
      res.write(`data: ${JSON.stringify({ chunk: chunk.delta.text })}\n\n`);
    }
  }
}

async function streamOpenAI(apiKey, model, systemPrompt, userPrompt, res) {
  const OpenAI = require('openai');
  const client = new OpenAI({ apiKey });
  const stream = await client.chat.completions.create({
    model: model || 'gpt-4o',
    max_tokens: 8192,
    stream: true,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  });
  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content || '';
    if (text) res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
  }
}

async function streamOpenRouter(apiKey, model, systemPrompt, userPrompt, res) {
  const OpenAI = require('openai');
  const client = new OpenAI({
    apiKey,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: { 'HTTP-Referer': 'http://localhost:3456', 'X-Title': 'Video Prompt Maker' },
  });
  const stream = await client.chat.completions.create({
    model: model || 'anthropic/claude-sonnet-4-6',
    max_tokens: 8192,
    stream: true,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  });
  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content || '';
    if (text) res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
  }
}

async function streamGemini(apiKey, model, systemPrompt, userPrompt, res) {
  const { GoogleGenerativeAI } = require('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(apiKey);
  const gemini = genAI.getGenerativeModel({ model: model || 'gemini-2.0-flash' });
  const result = await gemini.generateContentStream(systemPrompt + '\n\n' + userPrompt);
  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
  }
}

async function streamOllama(baseUrl, model, systemPrompt, userPrompt, res) {
  const url = `${baseUrl || 'http://localhost:11434'}/api/chat`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: model || 'llama3.2',
      stream: true,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Ollama error: ${response.status} ${response.statusText}`);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    for (const line of decoder.decode(value).split('\n').filter(Boolean)) {
      try {
        const json = JSON.parse(line);
        const text = json.message?.content || '';
        if (text) res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
      } catch {}
    }
  }
}

// ─── AI CALLERS (non-streaming, for clarify/suggest) ─────────────────────────

async function callAI(body, systemPrompt, userPrompt) {
  const { provider, apiKey, model, ollamaUrl } = body;
  switch (provider) {
    case 'openai': {
      const OpenAI = require('openai');
      const client = new OpenAI({ apiKey });
      const r = await client.chat.completions.create({
        model: model || 'gpt-4o',
        max_tokens: 2048,
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
      });
      return r.choices[0].message.content;
    }
    case 'openrouter': {
      const OpenAI = require('openai');
      const client = new OpenAI({
        apiKey,
        baseURL: 'https://openrouter.ai/api/v1',
        defaultHeaders: { 'HTTP-Referer': 'http://localhost:3456', 'X-Title': 'Video Prompt Maker' },
      });
      const r = await client.chat.completions.create({
        model: model || 'anthropic/claude-sonnet-4-6',
        max_tokens: 2048,
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
      });
      return r.choices[0].message.content;
    }
    case 'gemini': {
      const { GoogleGenerativeAI } = require('@google/generative-ai');
      const genAI = new GoogleGenerativeAI(apiKey);
      const gemini = genAI.getGenerativeModel({ model: model || 'gemini-2.0-flash' });
      const r = await gemini.generateContent(systemPrompt + '\n\n' + userPrompt);
      return r.response.text();
    }
    case 'ollama': {
      const url = `${ollamaUrl || 'http://localhost:11434'}/api/chat`;
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: model || 'llama3.2',
          stream: false,
          messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
        }),
      });
      const data = await r.json();
      return data.message?.content || '';
    }
    case 'anthropic':
    default: {
      const Anthropic = require('@anthropic-ai/sdk');
      const client = new Anthropic({ apiKey });
      const r = await client.messages.create({
        model: model || 'claude-sonnet-4-6',
        max_tokens: 2048,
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

// ─── ROUTES ───────────────────────────────────────────────────────────────────

app.post('/api/generate', async (req, res) => {
  const { topic, provider, apiKey, ollamaUrl } = req.body;
  if (!topic) return res.status(400).json({ error: 'Topic is required' });
  if (provider !== 'ollama' && !apiKey) return res.status(400).json({ error: 'API key is required' });

  const userPrompt = buildGeneratePrompt(req.body);
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const { provider: p, apiKey: k, model, ollamaUrl: ou } = req.body;
    switch (p) {
      case 'openai':      await streamOpenAI(k, model, GENERATE_SYSTEM_PROMPT, userPrompt, res); break;
      case 'openrouter':  await streamOpenRouter(k, model, GENERATE_SYSTEM_PROMPT, userPrompt, res); break;
      case 'gemini':      await streamGemini(k, model, GENERATE_SYSTEM_PROMPT, userPrompt, res); break;
      case 'ollama':      await streamOllama(ou, model, GENERATE_SYSTEM_PROMPT, userPrompt, res); break;
      default:            await streamAnthropic(k, model, GENERATE_SYSTEM_PROMPT, userPrompt, res); break;
    }
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error(`[generate] error:`, err.message);
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    res.end();
  }
});

app.post('/api/clarify', async (req, res) => {
  const { topic, provider, apiKey } = req.body;
  if (!topic) return res.status(400).json({ error: 'Topic is required' });
  if (provider !== 'ollama' && !apiKey) return res.status(400).json({ error: 'API key is required' });

  try {
    const raw = await callAI(req.body, CLARIFY_SYSTEM_PROMPT, buildClarifyPrompt(req.body));
    const json = parseJSON(raw);
    if (!json) return res.status(500).json({ error: 'Failed to parse questions' });
    res.json(json);
  } catch (err) {
    console.error(`[clarify] error:`, err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/suggest-topics', async (req, res) => {
  const { provider, apiKey, context } = req.body;
  if (provider !== 'ollama' && !apiKey) return res.status(400).json({ error: 'API key is required' });

  try {
    const raw = await callAI(req.body, SUGGEST_SYSTEM_PROMPT, buildSuggestPrompt(context));
    const json = parseJSON(raw);
    if (!json) return res.status(500).json({ error: 'Failed to parse suggestions' });
    res.json(json);
  } catch (err) {
    console.error(`[suggest] error:`, err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/ollama-models', async (req, res) => {
  const base = req.query.url || 'http://localhost:11434';
  try {
    const r = await fetch(`${base}/api/tags`);
    const data = await r.json();
    res.json(data.models || []);
  } catch { res.json([]); }
});

app.get('/api/openrouter-models', async (req, res) => {
  const apiKey = req.query.key;
  if (!apiKey) return res.json([]);
  try {
    const r = await fetch('https://openrouter.ai/api/v1/models', {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const data = await r.json();
    const models = (data.data || [])
      .filter(m => m.context_length >= 8000)
      .sort((a, b) => a.id.localeCompare(b.id))
      .map(m => ({ id: m.id, name: m.name || m.id, context: m.context_length }));
    res.json(models);
  } catch { res.json([]); }
});

const PORT = process.env.PORT || 3456;
app.listen(PORT, () => {
  console.log(`\n🎬 Video Prompt Maker running at http://localhost:${PORT}\n`);
});
