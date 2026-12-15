"use client";

import { useEffect, useState } from "react";

export type TocItem = { id: string; text: string };

/** "Shu darsda" ro'yxati: hozir o'qilayotgan bo'lim belgilanadi. */
export function LessonToc({ items }: { items: TocItem[] }) {
  const active = useActiveHeading(items);

  return (
    <nav aria-label="Shu darsda">
      <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">Shu darsda</p>
      <ul className="space-y-0.5 border-l border-rule">
        {items.map((h) => {
          const on = h.id === active;
          return (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                aria-current={on ? "location" : undefined}
                className={`-ml-px block border-l-2 py-1 pl-3 leading-snug transition-colors ${
                  on ? "border-line font-medium text-ink" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Ekran tepasidan o'tgan oxirgi sarlavha - joriy bo'lim. */
function useActiveHeading(items: TocItem[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => e !== null);
    if (els.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = 120;
      let current: string | null = null;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) current = el.id;
        else break;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [items]);

  return active;
}
