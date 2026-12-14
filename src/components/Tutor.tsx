import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Send, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { aiAvailable, askAI, type ChatTurn } from '../tutor/client';
import { CALC_URL, CHIPS, isEngineIntent, localReply, WELCOME, type LocalState } from '../tutor/local';
import { RichText } from './RichText';
import { EASE_OUT } from './ui';

interface Msg extends ChatTurn {
  id: number;
  /** Where the answer came from — shown to the student for transparency. */
  source?: 'engine' | 'local' | 'ai';
}

let nextId = 1;

export function Tutor() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [ai, setAi] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 0, role: 'assistant', content: WELCOME, source: 'local' }]);
  const [local, setLocal] = useState<LocalState>({});
  const fab = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const checked = useRef(false);

  // Ask the server once whether a real AI model is configured.
  useEffect(() => {
    if (!open || checked.current) return;
    checked.current = true;
    const ctrl = new AbortController();
    aiAvailable(ctrl.signal).then(setAi);
    return () => ctrl.abort();
  }, [open]);

  // Other parts of the page can open the tutor with a question.
  useEffect(() => {
    const onAsk = (e: Event) => {
      const q = (e as CustomEvent<string>).detail;
      setOpen(true);
      if (q) setTimeout(() => void send(q), 60);
    };
    window.addEventListener('tutor:ask', onAsk);
    return () => window.removeEventListener('tutor:ask', onAsk);
  });

  useEffect(() => {
    if (!open) return;
    field.current?.focus({ preventScroll: true });
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      setTimeout(() => fab.current?.focus({ preventScroll: true }), 0);
    };
  }, [open]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  }, [msgs, busy, reduce]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setInput('');
    const user: Msg = { id: nextId++, role: 'user', content: q };
    const history = [...msgs, user];
    setMsgs(history);

    const useEngine = isEngineIntent(q, local);
    if (ai && !useEngine) {
      setBusy(true);
      try {
        const turns: ChatTurn[] = history.filter((m) => m.id !== 0).map(({ role, content }) => ({ role, content }));
        const reply = await askAI(turns);
        setMsgs((m) => [...m, { id: nextId++, role: 'assistant', content: reply, source: 'ai' }]);
      } catch {
        const r = localReply(q, local);
        setLocal(r.state);
        setMsgs((m) => [
          ...m,
          { id: nextId++, role: 'assistant', content: `تعذّر الوصول إلى الذكاء الاصطناعي الآن، فإليك الشرح من محتوى الدرس:\n\n${r.text}`, source: 'local' },
        ]);
      } finally {
        setBusy(false);
      }
      return;
    }
    const r = localReply(q, local);
    setLocal(r.state);
    setMsgs((m) => [...m, { id: nextId++, role: 'assistant', content: r.text, source: r.exact ? 'engine' : 'local' }]);
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(input);
    }
  };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="fab"
            ref={fab}
            type="button"
            className="tutor-fab"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            initial={{ opacity: 0, transform: 'scale(0.9)' }}
            animate={{ opacity: 1, transform: 'scale(1)' }}
            exit={{ opacity: 0, transform: 'scale(0.9)' }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
          >
            <span className="av" aria-hidden="true">
              س
            </span>
            <span className="lbl" aria-hidden="true">اسأل أ. سلطان</span>
            <span className="sr-only">اسأل أ. سلطان — AI Math Tutor</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            className="tutor"
            role="dialog"
            aria-modal="false"
            aria-labelledby="tutor-title"
            initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.95) translateY(12px)' }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, transform: 'scale(1) translateY(0px)' }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.97) translateY(8px)' }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
          >
            <div className="tutor-head">
              <span className="av" aria-hidden="true">
                س
              </span>
              <div>
                <h2 id="tutor-title">
                  اسأل أ. سلطان
                </h2>
                <p className={`mode${ai ? ' ai' : ''}`}>
                  <i aria-hidden="true" />
                  {ai ? 'متصل بالذكاء الاصطناعي' : 'وضع الشرح المحلي (بدون ذكاء اصطناعي)'}
                </p>
              </div>
              <button type="button" className="x" onClick={() => setOpen(false)} aria-label="إغلاق المساعد">
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="tutor-log" ref={log} role="log" aria-live="polite" aria-relevant="additions">
              {msgs.map((m) => (
                <div key={m.id} className={`msg ${m.role === 'user' ? 'me' : 'bot'}`}>
                  {m.role === 'user' ? <p>{m.content}</p> : <RichText text={m.content} />}
                  {m.source === 'engine' && <p className="msg-src">✓ محسوبة بالمحرك الرياضي الدقيق</p>}
                  {m.source === 'ai' && <p className="msg-src">إجابة من الذكاء الاصطناعي (جيميني) — تأكد من الأرقام في صفحة «حلّ سؤالك»</p>}
                </div>
              ))}
              {busy && (
                <div className="msg bot" aria-label="أ. سلطان يكتب">
                  <span className="typing" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  {ai && <span className="typing-note">أ. سلطان يفكّر في الجواب…</span>}
                </div>
              )}
            </div>

            <div className="tutor-chips" role="group" aria-label="اقتراحات">
              {CHIPS.map((c) => (
                <button key={c.label} type="button" onClick={() => void send(c.prompt)} disabled={busy}>
                  {c.label}
                </button>
              ))}
            </div>

            <form className="tutor-form" onSubmit={onSubmit}>
              <label htmlFor="tutor-input" className="sr-only">
                اكتب سؤالك
              </label>
              <textarea
                id="tutor-input"
                ref={field}
                rows={1}
                value={input}
                maxLength={1500}
                placeholder="اكتب سؤالك… أو مصفوفة مثل 2 3; 4 5"
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
              />
              <button type="submit" className="send" disabled={busy || !input.trim()} aria-label="إرسال">
                <Send size={20} aria-hidden="true" style={{ transform: 'scaleX(-1)' }} />
              </button>
            </form>
            <p className="tutor-note">
              {ai
                ? 'الشرح من نموذج ذكاء اصطناعي وقد يخطئ؛ أما الأمثلة والتحقق والحسابات فتتم بالمحرك الرياضي الدقيق.'
                : 'يعمل الآن بالشرح المحلي المبني على محتوى الدرس ومحرك رياضي دقيق. الذكاء الاصطناعي غير مفعّل على هذا الخادم.'}{' '}
              <a href={CALC_URL}>حلّ سؤالك</a>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
