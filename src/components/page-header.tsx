import { XRAY_SOURCE } from "@/lib/xray-source";

/** Ichki sahifalar sarlavhasi: bosh sahifa qahramonidagi to'q plyonka va xira kod foni. */
export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="xr relative isolate overflow-hidden">
      <pre aria-hidden className="xr-code">{XRAY_SOURCE}</pre>
      <div className="relative z-10 mx-auto max-w-3xl px-4 pt-16 pb-12 sm:pt-20 sm:pb-14">
        <h1 className="text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-balance sm:text-6xl">{title}</h1>
        {children && <div className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted">{children}</div>}
      </div>
    </header>
  );
}
