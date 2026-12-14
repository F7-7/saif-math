/**
 * Where «أ. سلطان» gets AI answers, chosen at build time by VITE_TUTOR_API:
 *   - "gemini": Google Gemini, called from the browser with a key that Google restricts to this
 *               site's address (VITE_GEMINI_KEY, injected at build time from a GitHub secret —
 *               never stored in the repository). Free tier, no billing account.
 *   - "off":    no AI, local lesson-based answers only;
 *   - unset:    the optional serverless endpoint /api/tutor, whose key stays on the server.
 * Whatever fails (no key, daily limit reached, no internet), the tutor falls back to its local
 * answers, so the site never stops.
 */
import { SYSTEM_PROMPT } from './prompt';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

const ENDPOINT = '/api/tutor';
const MODE = import.meta.env.VITE_TUTOR_API as string | undefined;
const ENABLED = MODE !== 'off';

const GEMINI = 'https://generativelanguage.googleapis.com/v1beta/models';
const GEMINI_KEY = (import.meta.env.VITE_GEMINI_KEY as string | undefined) ?? '';
/** Free-tier Gemini 3 models, tried in order when one is busy (measured: 3.6 Flash answers in ~13 s with low thinking). */
const GEMINI_MODELS = ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'];

export async function aiAvailable(signal?: AbortSignal): Promise<boolean> {
  if (MODE === 'gemini') return GEMINI_KEY.length > 0; // each question is the real check; failures fall back to local answers
  if (!ENABLED) return false;
  try {
    const res = await fetch(ENDPOINT, { method: 'GET', headers: { accept: 'application/json' }, signal });
    if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return false;
    const data = (await res.json()) as { available?: boolean };
    return data.available === true;
  } catch {
    return false;
  }
}

async function askGemini(history: ChatTurn[], signal?: AbortSignal): Promise<string> {
  const contents = history.slice(-10).map((t) => ({ role: t.role === 'assistant' ? 'model' : 'user', parts: [{ text: t.content.slice(0, 1500) }] }));
  let last = 'no model answered';
  for (const model of GEMINI_MODELS) {
    const timeout = AbortSignal.timeout(45_000);
    const res = await fetch(`${GEMINI}/${model}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': GEMINI_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        // low thinking keeps a detailed answer near 10–15 s instead of a minute
        generationConfig: { temperature: 0.3, maxOutputTokens: 2500, thinkingConfig: { thinkingLevel: 'low' } },
      }),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    }).catch((e: unknown) => {
      last = String(e);
      return null;
    });
    if (!res) continue;
    const data = (await res.json().catch(() => ({}))) as {
      candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
      error?: { message?: string };
    };
    const text = (data.candidates?.[0]?.content?.parts ?? [])
      .filter((p) => !p.thought)
      .map((p) => p.text ?? '')
      .join('')
      .trim();
    if (res.ok && text) return text;
    last = data.error?.message ?? `HTTP ${res.status}`;
  }
  throw new Error(last);
}

export async function askAI(history: ChatTurn[], signal?: AbortSignal): Promise<string> {
  if (MODE === 'gemini') return askGemini(history, signal);
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ messages: history.slice(-10) }),
    signal,
  });
  const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
  if (!res.ok || typeof data.reply !== 'string') throw new Error(data.error ?? `HTTP ${res.status}`);
  return data.reply;
}
