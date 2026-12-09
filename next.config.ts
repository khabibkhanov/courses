import type { NextConfig } from "next";
import { listCourses, syllabus } from "./src/lib/content";
import { stepsOf } from "./src/lib/renumber";

// Eski manzillar (alohida saytlar davri) yangi tuzilmaga yo'naltiriladi:
// - Clean Code: /clean-code/<slug> -> /clean-code/dars/<n>
// - System Design eski ildizi: /dars/<n> -> /system-design/dars/<n>. Eski raqam qayta raqamlash
//   qadamlari (content/system-design/renumber.json) bo'yicha joriy raqamga o'tkaziladi.
function legacySystemDesign() {
  const steps = stepsOf("system-design");
  return syllabus(listCourses().find((c) => c.slug === "system-design")!)
    .map((l) => l.n)
    .filter((n) => n <= 100)
    .map((old) => {
      const n = steps.reduce((x, s) => s.map[String(x)] ?? x, old);
      return { source: `/dars/${old}`, destination: `/system-design/dars/${n}`, permanent: true };
    });
}

function legacyRedirects() {
  const slugRoutes = listCourses().flatMap((c) =>
    syllabus(c)
      .filter((l) => l.slug)
      .map((l) => ({ source: `/${c.slug}/${l.slug}`, destination: `/${c.slug}/dars/${l.n}`, permanent: true })),
  );
  return [...slugRoutes, ...legacySystemDesign()];
}

const nextConfig: NextConfig = {
  async redirects() {
    return legacyRedirects();
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
