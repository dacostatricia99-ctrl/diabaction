"use client";

export type FaqItem = { q: string; a: string };

/** Liste de questions et réponses : ajouter, modifier, déplacer, retirer. */
export function FaqField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: FaqItem[];
  onChange: (value: FaqItem[]) => void;
}) {
  const edit = (i: number, change: Partial<FaqItem>) =>
    onChange(value.map((x, j) => (j === i ? { ...x, ...change } : x)));
  const moveUp = (i: number) => {
    const next = [...value];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    onChange(next);
  };
  const action = "min-h-[40px] text-xs font-semibold hover:underline";

  return (
    <fieldset className="text-sm sm:col-span-2">
      <legend className="font-semibold text-ink">{label}</legend>
      <div className="mt-2 space-y-3">
        {value.map((item, i) => (
          <div key={i} className="flex flex-col gap-2 rounded-lg border border-line p-3">
            <label htmlFor={`${id}-q${i}`} className="font-semibold text-ink/70">
              Question {i + 1}
            </label>
            <input
              id={`${id}-q${i}`}
              value={item.q}
              onChange={(e) => edit(i, { q: e.target.value })}
              className="min-h-[44px] rounded-lg border border-line px-3"
            />
            <label htmlFor={`${id}-a${i}`} className="font-semibold text-ink/70">
              Réponse {i + 1}
            </label>
            <textarea
              id={`${id}-a${i}`}
              rows={3}
              value={item.a}
              onChange={(e) => edit(i, { a: e.target.value })}
              className="rounded-lg border border-line px-3 py-2"
            />
            <div className="flex gap-5">
              {i > 0 && (
                <button type="button" onClick={() => moveUp(i)} className={`${action} text-primary`}>
                  Monter
                </button>
              )}
              <button
                type="button"
                onClick={() => onChange(value.filter((_, j) => j !== i))}
                className={`${action} text-accent`}
              >
                Retirer
              </button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onChange([...value, { q: "", a: "" }])} className="btn-outline mt-3">
        Ajouter une question
      </button>
    </fieldset>
  );
}
