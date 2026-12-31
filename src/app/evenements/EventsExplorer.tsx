"use client";

import { useState } from "react";
import { eventTypeLabels, type EventItem, type EventType } from "@/data/demo";
import { EventRow } from "@/components/cards/EventRow";

const ALL = "Tous";

export function EventsExplorer({ upcoming, past }: { upcoming: EventItem[]; past: EventItem[] }) {
  const [type, setType] = useState<string>(ALL);
  const types = [ALL, ...Array.from(new Set([...upcoming, ...past].map((e) => e.type)))];
  const matches = (e: EventItem) => type === ALL || e.type === type;
  const next = upcoming.filter(matches);
  const previous = past.filter(matches);

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {types.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`badge min-h-[36px] px-3 ${
              type === t ? "bg-primary text-white" : "bg-white text-ink/70 border border-line"
            }`}
          >
            {t === ALL ? "Tous" : eventTypeLabels[t as EventType]}
          </button>
        ))}
      </div>

      <div className="card divide-y divide-line px-5">
        {next.map((e) => (
          <EventRow key={e.slug} event={e} />
        ))}
        {next.length === 0 && <p className="py-6 text-center text-ink/70">Aucun événement à venir pour le moment.</p>}
      </div>

      {previous.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-extrabold text-ink">Événements passés</h2>
          <div className="card divide-y divide-line px-5">
            {previous.map((e) => (
              <EventRow key={e.slug} event={e} past />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
