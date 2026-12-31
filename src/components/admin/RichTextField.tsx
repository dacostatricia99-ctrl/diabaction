"use client";

import { useRef, useState } from "react";
import { RichText } from "@/components/ui/RichText";

/** Zone de rédaction avec boutons de mise en forme et aperçu du rendu public. */
export function RichTextField({
  id,
  label,
  help,
  value,
  onChange,
}: {
  id: string;
  label: string;
  help?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);

  /** Remplace [start, end[ puis sélectionne la partie utile du texte inséré. */
  function replace(start: number, end: number, text: string, selStart: number, selEnd: number) {
    onChange(value.slice(0, start) + text + value.slice(end));
    requestAnimationFrame(() => {
      ref.current?.focus();
      ref.current?.setSelectionRange(selStart, selEnd);
    });
  }

  function prefixLines(prefix: string) {
    const el = ref.current;
    if (!el) return;
    const start = value.lastIndexOf("\n", el.selectionStart - 1) + 1;
    const next = value.indexOf("\n", el.selectionEnd);
    const end = next === -1 ? value.length : next;
    const lines = value.slice(start, end).split("\n");
    const text = lines
      .map((l) => (l.trim() || lines.length === 1 ? prefix + l.replace(/^(#{1,3}|[-*•–])\s+/, "") : l))
      .join("\n");
    replace(start, end, text, start + text.length, start + text.length);
  }

  function bold() {
    const el = ref.current;
    if (!el) return;
    const selected = value.slice(el.selectionStart, el.selectionEnd).trim() || "texte important";
    const from = el.selectionStart + 2;
    replace(el.selectionStart, el.selectionEnd, `**${selected}**`, from, from + selected.length);
  }

  const tool = "min-h-[40px] rounded-lg border border-line bg-white px-3 text-sm font-semibold text-ink disabled:opacity-40";
  // Garde le curseur (et le clavier du téléphone) dans le texte.
  const keepFocus = (e: React.MouseEvent) => e.preventDefault();

  return (
    <div className="flex flex-col gap-2 text-sm sm:col-span-2">
      <label htmlFor={id} className="font-semibold text-ink">
        {label}
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={preview} onMouseDown={keepFocus} onClick={() => prefixLines("## ")} className={tool}>
          Intertitre
        </button>
        <button type="button" disabled={preview} onMouseDown={keepFocus} onClick={() => prefixLines("- ")} className={tool}>
          Liste
        </button>
        <button type="button" disabled={preview} onMouseDown={keepFocus} onClick={bold} className={tool}>
          Gras
        </button>
        <button type="button" aria-pressed={preview} onClick={() => setPreview((p) => !p)} className={`${tool} ml-auto text-primary`}>
          {preview ? "Continuer à écrire" : "Aperçu"}
        </button>
      </div>
      {preview ? (
        <div className="min-h-[12rem] rounded-lg border border-line bg-white p-4 text-base">
          {value.trim() ? <RichText source={value} /> : <p className="text-ink/70">Rien à afficher pour l'instant.</p>}
        </div>
      ) : (
        <textarea
          ref={ref}
          id={id}
          rows={14}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="rounded-lg border border-line px-3 py-2 text-base leading-relaxed"
        />
      )}
      {help && <span className="text-xs text-ink/70">{help}</span>}
    </div>
  );
}
