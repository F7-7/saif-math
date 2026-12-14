/**
 * Talks to the optional serverless endpoint /api/tutor.
 * The browser never sees an API key: the key lives only in the server's
 * environment variables. If the endpoint is missing, not configured, or
 * fails, the tutor silently stays in local mode.
 */

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

const ENDPOINT = '/api/tutor';
/** Static hosts with no serverless functions (GitHub Pages) build with VITE_TUTOR_API=off. */
const ENABLED = import.meta.env.VITE_TUTOR_API !== 'off';

export async function aiAvailable(signal?: AbortSignal): Promise<boolean> {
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

export async function askAI(history: ChatTurn[], signal?: AbortSignal): Promise<string> {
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
