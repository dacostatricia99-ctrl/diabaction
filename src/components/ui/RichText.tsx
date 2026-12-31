import type { ReactNode } from "react";

// Mise en forme légère des textes saisis dans l'admin. Le texte devient des
// éléments React, jamais du HTML : aucun risque d'injection.
//   ## Intertitre · - liste · 1. liste numérotée · **gras** · https://lien
// Les expressions restent lisibles par d'anciens navigateurs (aperçu admin).

const HEADING = /^#{1,3}\s+(.+)$/;
const BULLET = /^[-*•–]\s+(.+)$/;
const NUMBERED = /^(\d{1,3})[.)]\s+(.+)$/;
const INLINE = /(\*\*[^*]+\*\*|https?:\/\/[^\s<>"]+)/;

type Block =
  | { kind: "heading"; text: string }
  | { kind: "text"; lines: string[] }
  | { kind: "bullets"; items: string[] }
  | { kind: "numbers"; start: number; items: string[] };

function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  let open: Block | null = null; // bloc que la ligne suivante peut prolonger
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = HEADING.exec(line);
    const bullet = BULLET.exec(line);
    const numbered = NUMBERED.exec(line);
    if (!line) {
      open = null;
    } else if (heading) {
      blocks.push({ kind: "heading", text: heading[1] });
      open = null;
    } else if (bullet) {
      if (open?.kind === "bullets") open.items.push(bullet[1]);
      else blocks.push((open = { kind: "bullets", items: [bullet[1]] }));
    } else if (numbered) {
      if (open?.kind === "numbers") open.items.push(numbered[2]);
      else blocks.push((open = { kind: "numbers", start: Number(numbered[1]), items: [numbered[2]] }));
    } else if (open?.kind === "text") {
      open.lines.push(line);
    } else {
      blocks.push((open = { kind: "text", lines: [line] }));
    }
  }
  return blocks;
}

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const url = part.replace(/[.,;:!?)»*]+$/, ""); // ponctuation de la phrase
    return (
      <span key={i}>
        <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">
          {url}
        </a>
        {part.slice(url.length)}
      </span>
    );
  });
}

export function RichText({ source }: { source: string }) {
  return (
    <div className="space-y-4 break-words leading-relaxed text-ink/80">
      {parseBlocks(source).map((b, i) => {
        if (b.kind === "heading")
          return (
            <h2 key={i} className="pt-2 text-lg font-extrabold text-ink">
              {inline(b.text)}
            </h2>
          );
        if (b.kind === "text")
          return (
            <p key={i}>
              {b.lines.map((l, j) => (
                <span key={j}>
                  {j > 0 && <br />}
                  {inline(l)}
                </span>
              ))}
            </p>
          );
        const items = b.items.map((it, j) => <li key={j}>{inline(it)}</li>);
        return b.kind === "bullets" ? (
          <ul key={i} className="list-disc space-y-1 pl-6">
            {items}
          </ul>
        ) : (
          <ol key={i} start={b.start} className="list-decimal space-y-1 pl-6">
            {items}
          </ol>
        );
      })}
    </div>
  );
}
