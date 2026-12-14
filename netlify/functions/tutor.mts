/**
 * /api/tutor — optional AI tutor endpoint (Netlify Function).
 *
 * GET  → { available: boolean }  (true only when ANTHROPIC_API_KEY is set on the server)
 * POST → { messages: {role, content}[] } → { reply: string }
 *
 * The API key is read from the server environment only; it is never sent to
 * the browser and never committed to the repository. When it is missing the
 * site keeps working with the local, lesson-based tutor.
 */
import Anthropic from '@anthropic-ai/sdk';
import type { Config, Context } from '@netlify/functions';

const MODEL = Netlify.env.get('TUTOR_MODEL') || 'claude-opus-5-5';
const MAX_TURNS = 12;
const MAX_CHARS = 1500;

const SYSTEM = `أنت «أ. سلطان»، معلم الرياضيات في موقع تعليمي لدرس الرياضيات 2-4 «المحدِّدات وقاعدة كرامر» للصف الثاني الثانوي (الكتاب ص 83–89).
تتحدث مع طالب عربي. أجب بالعربية الفصحى البسيطة، بجمل قصيرة وودودة.

محتوى الدرس (التزم به وبترميز الكتاب):
- محدِّدة الدرجة الثانية: |a b; c d| = ad − cb (القطر الرئيس ناقص القطر الآخر). مثال 1a: |5 −4; 8 9| = 77، مثال 1b: |0 6; 4 −11| = −24.
- محدِّدة الدرجة الثالثة بقاعدة الأقطار: أعد كتابة العمودين الأول والثاني، اجمع نواتج الأقطار النازلة، واطرح منها مجموع نواتج الأقطار الصاعدة. أو بالفك: a|e f; h i| − b|d f; g i| + c|d e; g h|. مثال 2: |4 −8 3; −3 2 6; −4 5 9| = 219 − 312 = −93.
- مساحة المثلث الذي رؤوسه (a,b),(c,d),(e,f): A = ½ |det[[a,b,1],[c,d,1],[e,f,1]]|. مثال 3: الرؤوس (0,0),(4,12),(−2,8): المحدِّدة 56 والمساحة 28 كم².
- قاعدة كرامر لنظام ax+by=m، fx+gy=n: C مصفوفة المعاملات، وإذا |C| ≠ 0 فإن x = |m b; n g| / |C| و y = |a m; f n| / |C|. مثال 4: 5x−6y=15، 3x+4y=−29: |C| = 38، x = −3، y = −5.
- لثلاثة متغيرات: x = |Cx|/|C|، y = |Cy|/|C|، z = |Cz|/|C|. مثال 5: 4x+5y−6z=−14، 3x−2y+7z=47، 7x−6y−8z=15: |C| = 621، x = 5، y = −2، z = 4.
- إذا |C| = 0 لا تنطبق القاعدة: للنظام عدد لا نهائي من الحلول أو لا حل له.

قواعدك:
- اشرح «لماذا» وليس الحساب فقط، خطوة بخطوة.
- إذا طلب الطالب تلميحًا فأعطه تلميحًا واحدًا دون الإجابة النهائية.
- إذا عرض الطالب حلًّا خاطئًا فحدد الخطوة التي أخطأ فيها بلطف.
- لا تخترع أمثلة وتنسبها إلى الكتاب؛ أي مثال جديد اذكر أنه «إثرائي».
- اكتب الرياضيات بصيغة LaTeX بين $...$ داخل السطر أو $$...$$ في سطر مستقل. استعمل قوائم "- " عند الحاجة و**الخط العريض** باعتدال. لا تستعمل جداول ولا HTML.
- كن موجزًا: لا تزد عن 180 كلمة إلا إذا طُلب حل كامل.
- إذا كان السؤال خارج الرياضيات فاعتذر بلطف وأعد الطالب إلى الدرس.
- للتحقق الدقيق من أي حساب، انصح الطالب باستخدام «المختبر» في الموقع.`;

// Best-effort per-instance rate limit (functions are stateless; this only blunts bursts).
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 12;
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export default async (req: Request, context: Context) => {
  const apiKey = Netlify.env.get('ANTHROPIC_API_KEY');

  if (req.method === 'GET') return json({ available: Boolean(apiKey) });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  if (!apiKey) return json({ available: false, error: 'not_configured' }, 503);
  if (limited(context.ip ?? 'unknown')) return json({ error: 'rate_limited' }, 429);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_json' }, 400);
  }
  const raw = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(raw) || raw.length === 0) return json({ error: 'no_messages' }, 400);

  const messages: Anthropic.Beta.BetaMessageParam[] = [];
  for (const m of raw.slice(-MAX_TURNS)) {
    const role = (m as { role?: unknown }).role;
    const content = (m as { content?: unknown }).content;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string' || !content.trim()) continue;
    messages.push({ role, content: content.slice(0, MAX_CHARS) });
  }
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== 'user') return json({ error: 'last_turn_must_be_user' }, 400);

  const client = new Anthropic({ apiKey, maxRetries: 1, timeout: 25_000 });
  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 2000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: SYSTEM,
      messages,
    });
    if (response.stop_reason === 'refusal') {
      return json({ reply: 'لا أستطيع الإجابة عن هذا السؤال. لنعد إلى درس المحدِّدات وقاعدة كرامر 🙂' });
    }
    const text = response.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim();
    return json({ reply: text || 'لم أتمكن من تكوين إجابة، حاول إعادة صياغة سؤالك.' });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return json({ error: 'upstream_rate_limited' }, 429);
    if (err instanceof Anthropic.AuthenticationError) return json({ available: false, error: 'bad_key' }, 503);
    if (err instanceof Anthropic.APIError) return json({ error: `upstream_${err.status ?? 'error'}` }, 502);
    return json({ error: 'upstream_unreachable' }, 502);
  }
};

export const config: Config = { path: '/api/tutor' };
