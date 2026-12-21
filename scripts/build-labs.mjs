// Brauzer laboratoriyalari kutubxonalarini worker'ga qo'shiladigan JS matnga aylantiradi:
//   node scripts/build-labs.mjs          -> har laboratoriyaning prelude.generated.ts faylini yozadi
//   node scripts/build-labs.mjs --check  -> fayl manbalar bilan mos kelmasa xato bilan chiqadi
// Prelude = src/lib/labkit.ts (umumiy yordamchilar) + laboratoriya kutubxonasi, import/export'siz.
import fs from "node:fs";
import { transform } from "sucrase";

const LABS = {
  // ```net run - Kompyuter tarmoqlari kursi
  net: { src: "../src/lib/netlab/lib.ts", out: "../src/lib/netlab/prelude.generated.ts", constName: "NET_PRELUDE" },
  // ```os run - Linux va operatsion tizimlar kursi
  os: { src: "../src/lib/oslab/lib.ts", out: "../src/lib/oslab/prelude.generated.ts", constName: "OS_PRELUDE" },
  // ```ops run - DevOps kursi
  ops: { src: "../src/lib/opslab/lib.ts", out: "../src/lib/opslab/prelude.generated.ts", constName: "OPS_PRELUDE" },
  // ```pt run - Offensive security (pentest) kursi
  pt: { src: "../src/lib/ptlab/lib.ts", out: "../src/lib/ptlab/prelude.generated.ts", constName: "PT_PRELUDE" },
};

const toJs = (rel) => {
  const ts = fs.readFileSync(new URL(rel, import.meta.url), "utf8");
  return transform(ts, { transforms: ["typescript"], disableESTransforms: true })
    .code.replace(/^import .*;\n/gm, "")
    .replace(/^export const /gm, "const ")
    .trim();
};

export function labPrelude(name) {
  const lab = LABS[name];
  if (!lab) throw new Error(`Noma'lum laboratoriya: ${name}`);
  return `${toJs("../src/lib/labkit.ts")}\n${toJs(lab.src)}\n`;
}

const fileFor = (name) =>
  `// Avtomatik yaratilgan: node scripts/build-labs.mjs (manba: src/lib/labkit.ts + ${LABS[name].src.slice(3)}). Qo'lda o'zgartirmang.\nexport const ${LABS[name].constName} = ${JSON.stringify(labPrelude(name))};\n`;

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  const check = process.argv.includes("--check");
  let stale = false;
  for (const name of Object.keys(LABS)) {
    const out = new URL(LABS[name].out, import.meta.url);
    const want = fileFor(name);
    if (!check) fs.writeFileSync(out, want);
    else if (!fs.existsSync(out) || fs.readFileSync(out, "utf8") !== want) {
      console.error(`${LABS[name].out.slice(3)} eskirgan: node scripts/build-labs.mjs ni ishga tushiring`);
      stale = true;
    }
  }
  if (stale) process.exit(1);
}
