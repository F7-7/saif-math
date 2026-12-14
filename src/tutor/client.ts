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
/**
 * Free-tier Gemini 3 models, fastest first, each tried only if the one before is busy.
 * Measured on lesson questions (streaming): 3.1 Flash Lite shows its first words in ~2 s and
 * finishes a detailed answer in 3–9 s, with correct results on the book's examples.
 */
const GEMINI_MODELS: { model: string; thinking: string }[] = [
  { model: 'gemini-3.1-flash-lite', thinking: 'low' },
  { model: 'gemini-3.6-flash', thinking: 'minimal' },
  { model: 'gemini-3.5-flash', thinking: 'minimal' },
];
/** Give up on a model that has not started answering after this long, and try the next. */
const FIRST_WORDS_MS = 15_000;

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

type Part = { text?: string; thought?: boolean };

/**
 * Streams the answer: onText receives the whole text so far, every time more arrives,
 * so the student starts reading after a couple of seconds instead of waiting for the end.
 */
async function askGemini(history: ChatTurn[], signal?: AbortSignal, onText?: (soFar: string) => void): Promise<string> {
  const contents = history.slice(-10).map((t) => ({ role: t.role === 'assistant' ? 'model' : 'user', parts: [{ text: t.content.slice(0, 1500) }] }));
  let last = 'no model answered';
  for (const { model, thinking } of GEMINI_MODELS) {
    const stall = new AbortController();
    const timer = setTimeout(() => stall.abort(), FIRST_WORDS_MS);
    let text = '';
    try {
      const res = await fetch(`${GEMINI}/${model}:streamGenerateContent?alt=sse`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': GEMINI_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          generationConfig: { temperature: 0.3, maxOutputTokens: 2500, thinkingConfig: { thinkingLevel: thinking } },
        }),
        signal: signal ? AbortSignal.any([signal, stall.signal]) : stall.signal,
      });
      if (!res.ok || !res.body) {
        const err = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
        last = err.error?.message ?? `HTTP ${res.status}`;
        continue;
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        const lines = buf.split('\n');
        buf = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const chunk = JSON.parse(line.slice(5)) as { candidates?: { content?: { parts?: Part[] } }[] };
          const piece = (chunk.candidates?.[0]?.content?.parts ?? [])
            .filter((p) => !p.thought)
            .map((p) => p.text ?? '')
            .join('');
          if (!piece) continue;
          if (!text) clearTimeout(timer); // it has started: let it finish however long the answer is
          text += piece;
          onText?.(text);
        }
      }
      if (text.trim()) return text.trim();
      last = 'empty answer';
    } catch (e) {
      if (signal?.aborted) throw e;
      if (text.trim()) return text.trim(); // keep what already arrived
      last = String(e);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(last);
}

export async function askAI(history: ChatTurn[], signal?: AbortSignal, onText?: (soFar: string) => void): Promise<string> {
  if (MODE === 'gemini') return askGemini(history, signal, onText);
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
