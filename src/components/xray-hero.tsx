"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

/**
 * Bosh sahifa qahramoni: fonda Go dasturi, ustida "rentgen" linzasi. Linza ostida xuddi shu dastur
 * xotiradagi baytlari ko'rinishida (xxd uslubidagi hex dump) chiqadi - "ichidan o'rganing" g'oyasi.
 * Linza kursorga ergashadi; kursor bo'lmasa (telefon, kursor tashqarida) o'zi sekin aylanadi.
 */

const SOURCE = `package main

import (
	"fmt"
	"runtime"
	"sync"
)

type Reading struct {
	Sensor string
	Value  float64
}

func average(xs []Reading) float64 {
	var sum float64
	for _, r := range xs {
		sum += r.Value
	}
	return sum / float64(len(xs))
}

func main() {
	var wg sync.WaitGroup
	ch := make(chan Reading, 64)
	for i := range 4 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			ch <- Reading{Sensor: fmt.Sprint("t", i), Value: 21.5}
		}()
	}
	wg.Wait()
	close(ch)

	var xs []Reading
	for r := range ch {
		xs = append(xs, r)
	}
	fmt.Printf("%.1f %d\\n", average(xs), runtime.NumGoroutine())
}
`;

/** xxd uslubidagi dump: manzil, 16 bayt hex, ASCII. */
const DUMP_LINES = (() => {
  const bytes = new TextEncoder().encode(SOURCE.repeat(6));
  const out: string[] = [];
  for (let off = 0; off < bytes.length; off += 16) {
    const row = bytes.slice(off, off + 16);
    const hex = [...row].map((b) => b.toString(16).padStart(2, "0"));
    const ascii = [...row].map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : ".")).join("");
    out.push(`${off.toString(16).padStart(8, "0")}  ${hex.slice(0, 8).join(" ")}  ${hex.slice(8).join(" ")}  |${ascii}|`);
  }
  return out;
})();

export function XrayHero({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pos = { x: 0, y: 0 };
    let target: { x: number; y: number } | null = null;
    let frame = 0;
    const t0 = performance.now();

    const place = () => {
      el.style.setProperty("--lx", `${pos.x}px`);
      el.style.setProperty("--ly", `${pos.y}px`);
    };
    const drift = (t: number) => {
      const { width: w, height: h } = el.getBoundingClientRect();
      const s = (t - t0) / 1000;
      // Lissajous yo'li: o'ng yarmida, matnni yopmasdan aylanadi.
      // Telefonda matn pastda turadi, linza tepada aylanadi.
      if (w < 640) return { x: w * (0.5 + 0.3 * Math.sin(s * 0.33)), y: h * (0.14 + 0.06 * Math.sin(s * 0.47 + 1)) };
      return { x: w * (0.72 + 0.2 * Math.sin(s * 0.33)), y: h * (0.34 + 0.2 * Math.sin(s * 0.47 + 1)) };
    };

    const start = drift(t0);
    pos.x = start.x;
    pos.y = start.y;
    place();
    if (still) return;

    const tick = (t: number) => {
      const goal = target ?? drift(t);
      pos.x += (goal.x - pos.x) * 0.12;
      pos.y += (goal.y - pos.y) * 0.12;
      place();
      frame = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      target = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onLeave = () => (target = null);
    // Ekrandan chiqqanda animatsiya to'xtaydi.
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    io.observe(el);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section ref={root} className="xray relative isolate overflow-hidden">
      <pre aria-hidden className="xray-layer xray-source">
        {Array(5).fill(SOURCE).join("\n")}
      </pre>
      <pre aria-hidden className="xray-layer xray-bytes">
        {DUMP_LINES.join("\n")}
      </pre>
      <span aria-hidden className="xray-ring" />
      <div className="relative z-10 mx-auto flex min-h-[min(88dvh,760px)] max-w-6xl flex-col justify-end px-4 pt-24 pb-14 sm:pb-20">
        {children}
      </div>
    </section>
  );
}
