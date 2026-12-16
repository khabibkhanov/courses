"use client";

import { setSavingProgress, useSavingProgress } from "@/lib/progress";

const OFF_CONFIRM = "Shu brauzerda saqlangan progress o'chiriladi. Davom etasizmi?";

/** Progressni saqlash kalitchasi (o'qish sozlamalarida). O'chirishda saqlanganlar o'chirilishi so'raladi. */
export function ProgressSavingSwitch() {
  const on = useSavingProgress();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Progressni saqlash"
      onClick={() => {
        if (on && !window.confirm(OFF_CONFIRM)) return;
        setSavingProgress(!on);
      }}
      className={`relative h-6 w-11 rounded-full border border-rule transition-colors ${on ? "border-transparent bg-line" : "bg-rule"}`}
    >
      <span
        className={`absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-transform ${
          on ? "translate-x-5.5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

/** Saqlash o'chiq bo'lsa, natija yonida eslatma va yoqish tugmasi. Yoqilgan bo'lsa hech narsa ko'rsatmaydi. */
export function SaveProgressPrompt() {
  const on = useSavingProgress();
  if (on) return null;
  return (
    <div className="mt-4 flex flex-col gap-3 rounded-lg border border-rule bg-soft p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="leading-relaxed text-muted">
        Progress saqlanmayapti: sahifani yangilasangiz yoki yopsangiz, natijalar yo&apos;qoladi. Saqlash faqat shu
        brauzerda bo&apos;ladi.
      </p>
      <button
        type="button"
        onClick={() => setSavingProgress(true)}
        className="shrink-0 self-start rounded-lg bg-ink px-4 py-2 font-medium text-paper hover:opacity-90 sm:self-auto"
      >
        Progressni saqlash
      </button>
    </div>
  );
}
