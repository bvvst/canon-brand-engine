import type { AiProviderConfig, BrandDNAAxes, MetaphorKey } from '../types';
import { clampAxes } from './axes';

const VALID_METAPHORS: readonly MetaphorKey[] = [
  'apex',
  'aperture',
  'beacon',
  'prism',
  'compass',
  'keystone',
  'orbit',
  'pulse',
  'nexus',
  'weave',
];

export interface LiveLLMExtraction {
  axes: BrandDNAAxes;
  metaphors: MetaphorKey[];
  hue: number;
  tagline: string;
  rationale: string;
}

const SYSTEM_PROMPT = `You are a senior brand identity director at a world-class Swiss design studio.
Given a brand name and brief, output ONLY valid JSON (no markdown fences) matching this exact schema:
{
  "axes": {
    "geometry": number (-1 organic to +1 strict geometric),
    "mass": number (-1 hairline to +1 monolithic),
    "tension": number (-1 calm/static to +1 kinetic/asymmetric),
    "era": number (-1 heritage/editorial to +1 technical/avant-garde),
    "warmth": number (-1 clinical/cool to +1 human/tactile),
    "chroma": number (-1 restrained/achromatic to +1 expressive/vibrant),
    "complexity": number (-1 essential/minimal to +1 intricate/engineered),
    "sharpness": number (-1 soft/sculpted to +1 crisp/architectural)
  },
  "metaphors": array of 3 strings from ["apex","aperture","beacon","prism","compass","keystone","orbit","pulse","nexus","weave"],
  "hue": integer 0..359 (OKLCH primary accent hue),
  "tagline": concise 4-8 word positioning line,
  "rationale": one crisp sentence explaining the visual posture
}`;

export async function extractBrandDNAWithLLM(
  config: AiProviderConfig,
  name: string,
  brief: string
): Promise<LiveLLMExtraction> {
  if (config.provider === 'none' || !config.apiKey.trim()) {
    throw new Error('No AI provider key configured.');
  }

  const userPrompt = `Brand Name: ${name}\nBrief: ${brief || 'Modern design-forward brand.'}`;
  let rawText = '';

  if (config.provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: config.model || 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        temperature: 0.3,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`OpenAI API error (${res.status})`);
    const json = await res.json();
    rawText = json.choices?.[0]?.message?.content ?? '';
  } else if (config.provider === 'anthropic') {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey.trim(),
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: config.model || 'claude-3-5-haiku-latest',
        max_tokens: 512,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic API error (${res.status})`);
    const json = await res.json();
    rawText = json.content?.[0]?.text ?? '';
  } else if (config.provider === 'gemini') {
    const model = config.model || 'gemini-2.0-flash';
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(config.apiKey.trim())}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\n${userPrompt}` }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
        }),
      }
    );
    if (!res.ok) throw new Error(`Gemini API error (${res.status})`);
    const json = await res.json();
    rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  }

  const cleaned = rawText.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
  const parsed = JSON.parse(cleaned);
  const metaphors = Array.isArray(parsed.metaphors)
    ? parsed.metaphors.filter((m: string): m is MetaphorKey =>
        (VALID_METAPHORS as readonly string[]).includes(m)
      )
    : [];

  return {
    axes: clampAxes(parsed.axes ?? {}),
    metaphors: metaphors.length >= 1 ? metaphors.slice(0, 3) : ['prism', 'keystone', 'orbit'],
    hue: ((Math.round(Number(parsed.hue) || 240) % 360) + 360) % 360,
    tagline: String(parsed.tagline || '').slice(0, 90),
    rationale: String(parsed.rationale || 'Extracted via live LLM brand director.').slice(0, 220),
  };
}
