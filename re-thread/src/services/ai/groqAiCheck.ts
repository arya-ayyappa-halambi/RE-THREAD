/**
 * Groq Vision AI photo quality checker.
 * Uses llama-3.2-11b-vision-preview when VITE_GROQ_API_KEY is set.
 * Falls through to deterministic mock when key is absent or in test env.
 */
import type { AiCheckResult } from '@/shared/types';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.2-11b-vision-preview';

const SYSTEM_PROMPT = `You are a garment photo quality auditor for a sustainable fashion resale marketplace.
Analyse each uploaded image and return ONLY valid JSON (no markdown, no explanation) with this exact shape:
{
  "status": "pass" | "flagged",
  "score": <integer 0-100>,
  "issues": [
    { "code": "<code>", "imageIndex": <integer>, "message": "<short user-facing message>" }
  ]
}
Issue codes (use only these): blurry, dark, watermark, stock-photo, no-garment, duplicate.
Return "pass" and score >= 80 when all images are good quality photos of real garments.
Return "flagged" and score < 70 if any issue is found.`;

/** Convert a File to a base64 data URL */
function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('FileReader error'));
    reader.readAsDataURL(file);
  });
}

/** Build the Groq request body with image_url content blocks */
async function buildGroqPayload(files: File[]): Promise<unknown> {
  const imageContents = await Promise.all(
    files.map(async (file, idx) => {
      const dataUrl = await fileToDataUrl(file);
      return {
        type: 'image_url' as const,
        image_url: { url: dataUrl },
        // Not standard, but harmless — Groq ignores unknown fields
        _imageIndex: idx,
      };
    }),
  );

  return {
    model: GROQ_MODEL,
    temperature: 0,
    max_tokens: 512,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Analyse these ${files.length} garment photo(s) and return JSON as instructed.`,
          },
          ...imageContents,
        ],
      },
    ],
  };
}

/** Validate & coerce Groq JSON response into AiCheckResult */
function parseGroqResponse(raw: unknown): AiCheckResult {
  const VALID_CODES = new Set(['blurry', 'dark', 'watermark', 'stock-photo', 'no-garment', 'duplicate']);

  if (typeof raw !== 'object' || raw === null) {
    throw new Error('Groq response is not an object');
  }

  const obj = raw as Record<string, unknown>;
  const status = obj['status'] === 'flagged' ? 'flagged' : 'pass';
  const score = typeof obj['score'] === 'number' ? Math.min(100, Math.max(0, Math.round(obj['score']))) : 85;

  const rawIssues = Array.isArray(obj['issues']) ? (obj['issues'] as unknown[]) : [];
  const issues: AiCheckResult['issues'] = rawIssues
    .filter((i): i is Record<string, unknown> => typeof i === 'object' && i !== null)
    .filter((i) => VALID_CODES.has(String(i['code'])))
    .map((i) => ({
      code: i['code'] as AiCheckResult['issues'][number]['code'],
      imageIndex: typeof i['imageIndex'] === 'number' ? i['imageIndex'] : 0,
      message: typeof i['message'] === 'string' ? i['message'] : 'Quality issue detected.',
    }));

  return { status, score, issues, checkedAt: new Date().toISOString() };
}

/** Call Groq Vision API; throws on network / API error */
export async function checkImagesWithGroq(files: File[]): Promise<AiCheckResult> {
  const apiKey = import.meta.env['VITE_GROQ_API_KEY'] as string | undefined;
  if (!apiKey) throw new Error('VITE_GROQ_API_KEY not set');

  const payload = await buildGroqPayload(files);

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => response.statusText);
    throw new Error(`Groq API error ${response.status}: ${errText}`);
  }

  const json = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const content = json.choices?.[0]?.message?.content;
  if (!content) throw new Error('Empty response from Groq');

  const parsed: unknown = JSON.parse(content);
  return parseGroqResponse(parsed);
}

/** Is the code running inside Vitest? */
export function isTestEnv(): boolean {
  return typeof process !== 'undefined' && process.env['VITEST'] === 'true';
}
