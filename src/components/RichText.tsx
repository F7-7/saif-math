import { Fragment, type ReactNode } from 'react';
import { Tex } from './Tex';

/**
 * Renders the tutor's tiny markdown subset without injecting HTML:
 * paragraphs, "- " / "1. " lists, **bold**, `code`, $inline$ and $$display$$ math,
 * and links to pages of this site only ([text](./calc.html)); any other URL stays plain text.
 */
/**
 * Plain-text math inside Arabic, such as «(−3, −5)» or «2 − 5 = −3», would be reordered by the
 * bidi algorithm and read backwards. Runs of numbers, signs and brackets are isolated as LTR.
 */
const NUM_RUN = /([(\[]?\s*[−-]?\d[\d.,/×÷+−\-=\s()[\]]*[\d)\]])/g;
function isolateNumbers(text: string, keyBase: string): ReactNode[] {
  return text.split(NUM_RUN).map((p, i) =>
    i % 2 === 1 && /[\s,()=+×÷−-]/.test(p.trim()) ? (
      <bdi key={`${keyBase}-n${i}`} dir="ltr">
        {p}
      </bdi>
    ) : (
      <Fragment key={`${keyBase}-n${i}`}>{p}</Fragment>
    ),
  );
}

function inline(text: string, keyBase: string): ReactNode[] {
  const parts = text.split(/(\$[^$\n]+\$|\[\[(?:plus|minus|pick):[^\]\n]+\]\]|\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\))/g);
  return parts.map((p, i) => {
    const k = `${keyBase}-${i}`;
    if (p.length > 2 && p.startsWith('$') && p.endsWith('$')) return <Tex key={k}>{p.slice(1, -1)}</Tex>;
    const hl = /^\[\[(plus|minus|pick):([^\]]+)\]\]$/.exec(p);
    if (hl)
      return (
        <span key={k} className={`hl hl-${hl[1]}`}>
          {hl[2]}
        </span>
      );
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return <strong key={k}>{inline(p.slice(2, -2), k)}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(p);
    if (link) {
      const href = link[2];
      const sameSite = /^(\.\/|\/(?!\/)|#)/.test(href);
      return sameSite ? (
        <a key={k} href={href}>
          {link[1]}
        </a>
      ) : (
        <Fragment key={k}>{link[1]}</Fragment>
      );
    }
    if (p.startsWith('`') && p.endsWith('`') && p.length > 2)
      return (
        <code key={k} dir="ltr">
          {p.slice(1, -1)}
        </code>
      );
    return <Fragment key={k}>{isolateNumbers(p, k)}</Fragment>;
  });
}

/** One line of tutor-style text ($math$, **bold**) rendered inline. */
export function InlineText({ text }: { text: string }) {
  return <>{inline(text, 'i')}</>;
}

type Block = { t: 'p'; lines: string[] } | { t: 'ul' | 'ol'; items: string[] } | { t: 'tex'; tex: string };

function parse(src: string): Block[] {
  const lines = src.replace(/\r/g, '').split('\n');
  const out: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }
    if (line.startsWith('$$')) {
      let body = line.slice(2);
      if (body.endsWith('$$') && body.length >= 2) {
        out.push({ t: 'tex', tex: body.slice(0, -2) });
        i++;
        continue;
      }
      i++;
      while (i < lines.length && !lines[i].includes('$$')) body += `\n${lines[i++]}`;
      if (i < lines.length) body += `\n${lines[i++].replace('$$', '')}`;
      out.push({ t: 'tex', tex: body });
      continue;
    }
    const ul = /^[-•*]\s+(.*)$/.exec(line);
    const ol = /^\d+[.)]\s+(.*)$/.exec(line);
    if (ul || (ol && !line.startsWith('**'))) {
      const kind = ul ? 'ul' : 'ol';
      const re = ul ? /^[-•*]\s+(.*)$/ : /^\d+[.)]\s+(.*)$/;
      const items: string[] = [];
      while (i < lines.length) {
        const m = re.exec(lines[i].trim());
        if (!m) break;
        items.push(m[1]);
        i++;
      }
      out.push({ t: kind, items });
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !lines[i].trim().startsWith('$$') && !/^[-•*]\s+/.test(lines[i].trim())) {
      para.push(lines[i].trim());
      i++;
    }
    out.push({ t: 'p', lines: para });
  }
  return out;
}

export function RichText({ text }: { text: string }) {
  return (
    <>
      {parse(text).map((b, i) => {
        const k = `b${i}`;
        if (b.t === 'tex') return <Tex key={k} block>{b.tex}</Tex>;
        if (b.t === 'ul' || b.t === 'ol') {
          const Tag = b.t;
          return (
            <Tag key={k}>
              {b.items.map((it, j) => (
                <li key={j}>{inline(it, `${k}-${j}`)}</li>
              ))}
            </Tag>
          );
        }
        if (b.t !== 'p') return null;
        return (
          <p key={k}>
            {b.lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {inline(l, `${k}-${j}`)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}
