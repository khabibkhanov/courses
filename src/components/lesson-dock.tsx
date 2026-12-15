"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ClipboardCheck, Link2, ListTree, ListChecks, Type } from "lucide-react";
import { ReaderSettings } from "./reader-settings";
import { LessonToc, type TocItem } from "./lesson-toc";

type Props = {
  prevHref?: string;
  nextHref?: string;
  toc: TocItem[];
  /** Test va topshiriq bo'limlarining id'lari (bo'lmasa tugma chiqmaydi). */
  quizId?: string;
  taskId: string;
};

type Panel = "settings" | "toc" | null;

/** Dars pastidagi suzuvchi panel: oldingi/keyingi dars, mundarija, test, topshiriq, havola, sozlamalar. */
export function LessonDock({ prevHref, nextHref, toc, quizId, taskId }: Props) {
  const [panel, setPanel] = useState<Panel>(null);
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    const onClick = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setPanel(null);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onClick);
    };
  }, [panel]);

  const toggle = (p: Exclude<Panel, null>) => setPanel((cur) => (cur === p ? null : p));

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(location.href.split("#")[0]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div ref={root} className="lesson-dock fixed inset-x-0 bottom-4 z-20 flex justify-center px-3 print:hidden">
      <div className="relative">
        {panel && (
          <div className="absolute bottom-full right-0 mb-2 sm:left-1/2 sm:right-auto sm:-translate-x-1/2">
            {panel === "settings" ? (
              <ReaderSettings id="dock-panel" />
            ) : (
              <div
                id="dock-panel"
                className="max-h-[60dvh] w-72 overflow-y-auto rounded-xl border border-rule bg-sheet p-4 text-sm shadow-xl"
                onClick={(e) => (e.target as HTMLElement).closest("a") && setPanel(null)}
              >
                <LessonToc items={toc} />
              </div>
            )}
          </div>
        )}

        <nav
          aria-label="Dars paneli"
          className="flex items-center divide-x divide-rule rounded-full border border-rule bg-sheet/90 text-sm shadow-lg backdrop-blur"
        >
          <DockLink href={prevHref} label="Oldingi dars">
            <ArrowLeft size={16} aria-hidden />
          </DockLink>
          <DockButton
            label="Mundarija"
            className="lg:hidden"
            active={panel === "toc"}
            onClick={() => toggle("toc")}
            controls="dock-panel"
          >
            <ListTree size={16} aria-hidden />
          </DockButton>
          {quizId && (
            <DockAnchor href={`#${quizId}`} label="Test">
              <ListChecks size={16} aria-hidden />
            </DockAnchor>
          )}
          <DockAnchor href={`#${taskId}`} label="Topshiriq">
            <ClipboardCheck size={16} aria-hidden />
          </DockAnchor>
          <DockButton label={copied ? "Nusxa olindi" : "Havolani nusxalash"} onClick={copyLink}>
            {copied ? <Check size={16} aria-hidden /> : <Link2 size={16} aria-hidden />}
          </DockButton>
          <DockButton
            label="O'qish sozlamalari"
            active={panel === "settings"}
            onClick={() => toggle("settings")}
            controls="dock-panel"
          >
            <Type size={16} aria-hidden />
          </DockButton>
          <DockLink href={nextHref} label="Keyingi dars" primary>
            <ArrowRight size={16} aria-hidden />
          </DockLink>
        </nav>
      </div>
    </div>
  );
}

const item = "grid h-10 w-11 place-items-center first:rounded-l-full last:rounded-r-full transition-colors";

function DockLink({ href, label, primary, children }: { href?: string; label: string; primary?: boolean; children: React.ReactNode }) {
  if (!href)
    return (
      <span aria-disabled className={`${item} text-muted opacity-40`} title={label}>
        {children}
      </span>
    );
  return (
    <Link href={href} aria-label={label} title={label} className={`${item} ${primary ? "text-line hover:bg-line/10" : "text-muted hover:text-ink"}`}>
      {children}
    </Link>
  );
}

function DockAnchor({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a href={href} aria-label={label} title={label} className={`${item} text-muted hover:text-ink`}>
      {children}
    </a>
  );
}

function DockButton({
  label,
  active,
  className = "",
  controls,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  className?: string;
  controls?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-expanded={controls ? active : undefined}
      aria-controls={controls && active ? controls : undefined}
      onClick={onClick}
      className={`${item} ${active ? "text-ink" : "text-muted hover:text-ink"} ${className}`}
    >
      {children}
    </button>
  );
}
