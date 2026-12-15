// src/lib/netlab/lib.ts ni brauzer worker'iga qo'shiladigan JS matnga aylantiradi:
//   node scripts/build-netlab.mjs          -> src/lib/netlab/prelude.generated.ts ni yozadi
//   node scripts/build-netlab.mjs --check  -> fayl lib.ts bilan mos kelmasa xato bilan chiqadi
import fs from "node:fs";
import { transform } from "sucrase";

const SRC = new URL("../src/lib/netlab/lib.ts", import.meta.url);
const OUT = new URL("../src/lib/netlab/prelude.generated.ts", import.meta.url);

export function netPrelude() {
  const ts = fs.readFileSync(SRC, "utf8");
  const js = transform(ts, { transforms: ["typescript"], disableESTransforms: true }).code;
  return js.replace(/^export const net =/m, "const net =").trim() + "\n";
}

const file = `// Avtomatik yaratilgan: node scripts/build-netlab.mjs (manba: src/lib/netlab/lib.ts). Qo'lda o'zgartirmang.\nexport const NET_PRELUDE = ${JSON.stringify(netPrelude())};\n`;

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  if (process.argv.includes("--check")) {
    const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
    if (cur !== file) {
      console.error("src/lib/netlab/prelude.generated.ts eskirgan: node scripts/build-netlab.mjs ni ishga tushiring");
      process.exit(1);
    }
  } else fs.writeFileSync(OUT, file);
}
