---
n: 19
slug: multi-stage
title: "Multi-stage build: Node.js uchun kichik image"
summary: "Bitta Dockerfile'da bir nechta `FROM`: har bosqich (stage) o'z fayl tizimiga ega, yakuniy image faqat oxirgi stage'ga `COPY --from` bilan ko'chirilgan fayllardan iborat. Dars TypeScript yozilgan Node.js servis uchun to'rt stage'li sxemani ko'rsatadi (base, deps, build, runtime), nega TypeScript, devDependencies va manba kodi production image'ga tushmasligi kerakligini, BuildKit unused stage'ni qanday o'tkazib yuborishini va mustaqil stage'larni qanday parallel yig'ishini, `--target` bilan alohida stage yig'ishni va `COPY --from` kalitining cache'ga ta'sirini tushuntiradi. Real Docker 29'da bir xil servis single-stage 295 MB, multi-stage 258 MB va distroless 223 MB bo'lib chiqdi; laboratoriyada shu variantlar solishtiriladi va mashqda o'quvchi single-stage Dockerfile'ni multi-stage'ga aylantiradi."
duration: 65
sources:
  - id: docker-multistage
    note: "Bir nechta FROM, stage nomlash (AS), COPY --from, --target, BuildKit faqat kerakli stage'larni yig'ishi"
  - id: dockerfile-ref
    note: "FROM ... AS, COPY --from va --chown, USER, ARG ko'lami stage bo'yicha"
  - id: node-docker-best
    note: "Node.js image'larida build va runtime ajratish, non-root user, NODE_ENV=production"
quiz:
  - q: "Multi-stage Dockerfile'da build stage'i 300 MB (kompilyator, devDependencies, manba), runtime stage'iga faqat `COPY --from=build /app/dist ./dist` qilingan. Yakuniy image'da nima bor?"
    options:
      - "Build stage'ning hamma layer'lari ham, chunki stage'lar bitta image tarixida"
      - "Build stage layer'lari ham bor, lekin ular `docker history`da yashirib qo'yilgan"
      - "Runtime stage'ning base'i va instruksiyalari, build'dan faqat ko'chirilgan `dist`"
      - "Ko'chirilgan `dist` va `CMD`, runtime stage'ning base image'i esa tashlab yuboriladi"
    answer: 2
    explain: "Har stage alohida fayl tizimi. Yakuniy image'ni oxirgi (yoki `--target` bilan tanlangan) stage'ning layer'lari tashkil qiladi; boshqa stage'lardan faqat `COPY --from` olingan fayllar yangi layer sifatida qo'shiladi. Real `docker history` da faqat runtime stage'dagi buyruqlar chiqdi, `npm run build` yo'q."
  - q: "Dockerfile'da to'rtinchi stage `FROM base AS test` bor, lekin yakuniy `runtime` stage unga `COPY --from=test` qilmaydi. `docker build .` ni ishga tushirsangiz `test` stage'dagi `RUN sleep 100` bajariladimi?"
    options:
      - "Yo'q: yakuniy stage unga bog'liq emas, BuildKit uni o'tkazib yuboradi"
      - "Ha: stage'lar Dockerfile'da yozilgan tartibda ketma-ket bajariladi"
      - "Ha: u parallel bajariladi, lekin natijasi yakuniy image'ga kirmaydi"
      - "Ha: `FROM base` dan boshlangan har stage `base` bilan birga bajariladi"
    answer: 0
    explain: "BuildKit LLB grafini yakuniy stage'dan orqaga qarab quradi va unga bog'liq bo'lmagan qadamlarni bajarmaydi (eski builder hamma stage'ni ketma-ket bajargan). Laboratoriya modelida ham `test:o'tkazildi` chiqdi. `--target test` esa aynan shu stage'ni yakuniy qiladi."
  - q: "`build` stage'i `node:22-alpine` da `npm ci` qiladi, runtime esa `gcr.io/distroless/nodejs22-debian12`. Servis `bcrypt` yoki `sharp` kabi native addon ishlatadi va `node_modules` ni `COPY --from=build` qiladi. Konteyner ishga tushganda nima bo'lishi mumkin?"
    options:
      - "Ishlaydi: `node_modules` JavaScript, u libc'ga bog'liq emas"
      - "Docker `COPY --from` paytida libc mos emasligini aniqlab, build'ni to'xtatadi"
      - "Distroless addon'ni birinchi ishga tushishda o'z glibc'siga moslab qayta yig'adi"
      - "musl uchun yig'ilgan addon glibc'li distroless'da yuklanmaydi"
    answer: 3
    explain: "Native `.node` fayllar libc'ga bog'langan. Alpine musl, Debian va distroless glibc ishlatadi (21-dars). Yechim: build stage'ni ham `node:22-bookworm-slim` kabi glibc image'da yig'ish yoki runtime'ni ham alpine qilish."
  - q: "Multi-stage Dockerfile (base, deps, build, runtime). Faqat `src/server.ts` o'zgardi. Qaysi stage'lardagi `npm ci` qayta ishlaydi?"
    options:
      - "Ikkalasi ham: `src` o'zgarsa, barcha stage'larning cache'i birdan bekor bo'ladi"
      - "Hech qaysisi: ikkala `npm ci` ham `CACHED` bo'lib qoladi"
      - "`deps` stage'idagisi, chunki runtime uning `node_modules`ini oladi"
      - "`build` stage'idagisi, chunki `npm run build` qayta ishlashi kerak"
    answer: 1
    explain: "Cache kaliti zanjir (18-dars): `npm ci` ning kaliti ota qadam (`package.json` + lock nusxasi) va buyruqqa bog'liq. `COPY src` pastroqda turgani uchun u ularga tegmaydi. Faqat `COPY src`, `npm run build` va runtime'dagi `COPY --from=build /app/dist` qayta ishlaydi."
  - q: "Jamoa runtime stage'ni distroless'ga o'tkazdi. Ertasi kuni kimdir muammoni tekshirish uchun `docker exec -it api sh` qildi va xato oldi. Nega va nima qilish mumkin?"
    options:
      - "Distroless image'da `docker exec` taqiqlangan, buni faqat `--privileged` ochadi"
      - "Image'da shell yo'q: `:debug` tag'li image yoki ephemeral debug container ishlatiladi"
      - "Distroless'da shell `ash` deb ataladi: `docker exec -it api ash` yozish kerak"
      - "Image `nonroot` user bilan ishlaydi: `docker exec -u root` bilan `sh` ochiladi"
    answer: 1
    explain: "Real tekshiruvda `docker run --entrypoint sh` aniq xato berdi: `exec: \"sh\": executable file not found in $PATH`. Bu distroless'ning maqsadi (hujum yuzasi kam), lekin debug uchun qo'shimcha yo'l kerak (21-dars va 30-dars)."
  - q: "`COPY --from=build /app/dist ./dist` da build stage'dagi fayllar `root` egaligida. Runtime stage `USER node` bilan ishlaydi va log yoki cache yozmaydi, lekin jamoa `RUN chown -R node:node /app` qo'shdi. Nega bu yomon va nima yaxshiroq?"
    options:
      - "Yomon emas: `COPY` qilingan fayllar `root` egaligida bo'lsa `USER node` ularni o'qiy olmaydi"
      - "`chown` `USER` qatoridan oldin ham ishlamaydi: egani konteyner ishga tushganda o'zgartirish kerak"
      - "`chown -R` yangi layer'da nusxa yaratadi: `COPY --chown` ishlatish yaxshiroq"
      - "`chown -R` build'da emas, `ENTRYPOINT` skriptida bajarilsa hajm va vaqt tejaladi"
    answer: 2
    explain: "Layer o'zgarmas: `chown -R` har fayl uchun copy-up qiladi va yangi layer'da to'liq nusxasi paydo bo'ladi (laboratoriyada 30 MB lik daraxt uchun 30 MB ortiqcha). `COPY --chown` bir qadamda hal qiladi. Ko'p ilovalar uchun fayllar `root` egaligida o'qish uchun yetarli: yozish kerak bo'lgan katalog bo'lsa faqat o'shaniki."
task:
  title: "Single-stage Dockerfile'ni multi-stage'ga aylantirish"
  prompt: |
    `makeDockerfile()` Dockerfile matnini qaytarsin. Starter single-stage: TypeScript, devDependencies va manba kodi yakuniy image'da qoladi, jarayon `root` bilan ishlaydi. Multi-stage ga aylantiring:

    - build stage'ida hamma bog'liqliklar bilan `npm ci`, manba `COPY` va `npm run build`;
    - alohida stage'da faqat production bog'liqliklar (`npm ci --omit=dev`);
    - yakuniy stage `node:22-alpine` da: faqat `node_modules` va `dist` ni `COPY --from` bilan oling, `NODE_ENV=production`, `USER node`, `CMD ["node", "dist/server.js"]`;
    - bog'liqliklar `COPY src` dan oldin o'rnatilsin (manba o'zgarganda `npm ci` cache'dan).

    Testlar Dockerfile'ni `ops.docker.build` bilan yig'adi va yakuniy image tarkibini, foydalanuvchini, hajmini va cache xatti-harakatini tekshiradi.
  lang: ts
  starter: |
    // Dockerfile matnini qaytaring
    function makeDockerfile(): string {
      // TODO: multi-stage: deps (prod), build (hamma bog'liqlik + tsc), runtime (node:22-alpine, USER node)
      return `FROM node:22-alpine
    WORKDIR /app
    COPY package.json package-lock.json tsconfig.json ./
    RUN npm ci
    COPY src ./src
    RUN npm run build
    ENV NODE_ENV=production
    CMD ["node", "dist/server.js"]
    `;
    }

    const files: Record<string, any> = {
      "package.json": JSON.stringify({ name: "ingest-api", version: "1.0.0", scripts: { build: "tsc" }, dependencies: { fastify: "^5.2.0", pg: "^8.13.0" }, devDependencies: { typescript: "^5.7.0", "@types/node": "^22.10.0" } }),
      "package-lock.json": "{}", "tsconfig.json": "{}",
      "src/server.ts": "import Fastify from 'fastify';\n", "src/db.ts": "export const db = 1;\n",
    };
    const r = ops.docker.build(makeDockerfile(), files);
    console.log("hajm:", ops.bytesHuman(r.size), "| typescript:", r.fs.has("/app/node_modules/typescript/package.json"), "| user:", r.image.config.config.User || "root");
  solution: |
    // Dockerfile matnini qaytaring
    function makeDockerfile(): string {
      return `FROM node:22-alpine AS base
    WORKDIR /app
    COPY package.json package-lock.json ./

    FROM base AS deps
    RUN npm ci --omit=dev

    FROM base AS build
    COPY tsconfig.json ./
    RUN npm ci
    COPY src ./src
    RUN npm run build

    FROM node:22-alpine AS runtime
    ENV NODE_ENV=production
    WORKDIR /app
    COPY --from=deps --chown=node:node /app/node_modules ./node_modules
    COPY --from=build --chown=node:node /app/dist ./dist
    USER node
    CMD ["node", "dist/server.js"]
    `;
    }

    const files: Record<string, any> = {
      "package.json": JSON.stringify({ name: "ingest-api", version: "1.0.0", scripts: { build: "tsc" }, dependencies: { fastify: "^5.2.0", pg: "^8.13.0" }, devDependencies: { typescript: "^5.7.0", "@types/node": "^22.10.0" } }),
      "package-lock.json": "{}", "tsconfig.json": "{}",
      "src/server.ts": "import Fastify from 'fastify';\n", "src/db.ts": "export const db = 1;\n",
    };
    const r = ops.docker.build(makeDockerfile(), files);
    console.log("hajm:", ops.bytesHuman(r.size), "| typescript:", r.fs.has("/app/node_modules/typescript/package.json"), "| user:", r.image.config.config.User || "root");
  solutionNotes: |
    - Yakuniy stage `node:22-alpine` dan boshlanadi, build stage'ning hech narsasini avtomatik olmaydi: faqat `COPY --from` bilan ko'chirilgan `node_modules` (prod) va `dist` image'da qoladi. TypeScript, `src/` va `tsconfig.json` stage ichida qoladi.
    - Production `node_modules` alohida `deps` stage'ida `npm ci --omit=dev` bilan o'rnatiladi; build stage'dagi to'liq `node_modules` yakuniy image'ga kirmaydi.
    - `base` stage faqat `package.json` va lock'ni nusxalaydi, `COPY src` esa `npm ci` dan keyin: manba o'zgarganda ikkala `npm ci` ham `CACHED`.
    - `COPY --chown=node:node` qo'shimcha `chown -R` layer'idan qochadi. `USER node` runtime stage oxirida; `node` foydalanuvchisi `node:22-alpine` base image'da bor.
  checklist:
    - "Yakuniy image'da typescript, src va tsconfig.json yo'q"
    - "node_modules faqat production bog'liqliklardan"
    - "Runtime stage non-root (`USER node`) va NODE_ENV=production"
    - "Bog'liqliklar `COPY src` dan oldin: manba o'zgarsa `npm ci` cache'dan"
---

## Muammo

`ingest-api` TypeScript'da yozilgan. Birinchi Dockerfile oddiy: `npm ci`, `npm run build`, `CMD`. Image 295 MB chiqdi (shu muhitdagi `docker images`). Ichida `typescript`, `@types/*`, `src/*.ts`, `tsconfig.json` va butun devDependencies bor: ishga tushayotgan konteynerga hech biri kerak emas, lekin hammasi ro'yxatdagi zaifliklarga, registry'dan tortish vaqtiga va hujum yuzasiga qo'shiladi. Konteyner `root` bilan ishlaydi, chunki hech kim `USER` yozmagan.

Yechim qo'lda ikki Dockerfile emas (`Dockerfile.build` va `Dockerfile.run`, ularni skript bilan bog'lash). Docker bu masalani Dockerfile ichida hal qiladi: multi-stage build.

## Asosiy g'oya

Dockerfile'da bir nechta `FROM` bo'lishi mumkin. Har `FROM` yangi **stage** boshlaydi, o'z base image'i va o'z fayl tizimi bilan. Stage'larga `AS nom` bilan nom beriladi. Stage'lar orasida fayl faqat bitta yo'l bilan o'tadi: `COPY --from=<stage yoki image> <manba> <maqsad>`. Yakuniy image oxirgi stage'dan hosil bo'ladi (yoki `--target nom` bilan tanlangan stage'dan): boshqa stage'lar faqat `COPY --from` ko'chirgan fayllar orqali ta'sir qiladi.

```mermaid
flowchart LR
  B["base<br/>node:22-alpine<br/>package.json + lock"] --> D["deps<br/>npm ci --omit=dev"]
  B --> BU["build<br/>npm ci + tsc<br/>src, devDependencies"]
  D -- "COPY --from=deps node_modules" --> R["runtime<br/>node:22-alpine<br/>USER node"]
  BU -- "COPY --from=build dist" --> R
  B -. "test: hech kim COPY qilmaydi" .-> T["test (o'tkazib yuboriladi)"]
```

Build tuzilmasi graf: `deps` va `build` ikkalasi `base` ga bog'liq, bir-biriga emas, shuning uchun BuildKit ularni parallel yig'ishi mumkin. `runtime` ikkalasini kutadi. `test` stage'iga yakuniy image hech qanday yo'l bilan bog'lanmagan: BuildKit grafni yakuniy stage'dan orqaga qarab quradi va unga yetmagan qadamlarni umuman bajarmaydi (BuildKit hujjati: "unused build stage'larni aniqlab o'tkazib yuboradi, mustaqil stage'larni parallel yig'adi"). Eski builder hamma stage'ni ketma-ket bajargan.

Stage nomi yoki indeksi (`--from=0`) bilan chaqiriladi; `--from` tashqi image ham bo'la bilsin: `COPY --from=gcr.io/distroless/static-debian12 /etc/ssl /etc/ssl`. Stage `FROM base AS deps` kabi boshqa stage'dan ham boshlanishi mumkin: umumiy boshlang'ich qadamlar (`COPY package.json`) bir marta bajariladi. Eslatma: `ARG` va `ENV` stage ko'lamida: yangi `FROM` dan keyin ARG'ni qayta e'lon qilish kerak (17-dars).

## Chuqurroq: Node.js uchun sxema

### To'rt stage

1. **base**: `node:22-alpine`, `WORKDIR`, faqat `package.json` va `package-lock.json` nusxalanadi. Barcha stage'lar shundan boshlanadi, shuning uchun dependency manifest'i bir joyda.
2. **deps**: `npm ci --omit=dev`. Yakuniy image'ga kiradigan `node_modules` shu yerda.
3. **build**: `npm ci` (devDependencies bilan), keyin `COPY src` va `npm run build` (`tsc`). Natija `dist/`.
4. **runtime**: toza base image, `NODE_ENV=production`, `COPY --from=deps` va `COPY --from=build`, `USER node`, `CMD ["node", "dist/server.js"]`.

`deps` ni alohida stage qilish o'rniga build stage'da `npm prune --omit=dev` ishlatish mumkin: kamroq stage, lekin `prune` natijasi ba'zan lock'dan farq qiladi va qayta o'rnatish talab qilmaydi; alohida stage'da ikki `npm ci` parallel ishlaydi va `deps` cache'i build stage'dagi o'zgarishlardan mustaqil. Ikkalasi ham to'g'ri; muhimi, devDependencies yakuniy image'da yo'q.

### Cache va `COPY --from`

`COPY --from=build /app/dist ./dist` qadamining kaliti manba stage'ning oxirgi holatiga bog'liq (18-dars): build stage'dagi har qanday miss runtime stage'ning shu `COPY` iga o'tadi. Shuning uchun kam o'zgaradiganlarni (runtime'dagi tizim paketlari, `USER`, `ENV`) `COPY --from` dan oldin yozing. `--chown` bayrog'i nusxalash paytida egani belgilaydi; `RUN chown -R` esa butun daraxtni yangi layer'da qayta yozadi (17-darsda laboratoriya: 30 MB uchun 30 MB ortiqcha).

Build stage'ning layer'lari yakuniy image'da yo'q, lekin ular build cache'ida va (`--cache-to mode=max` bilan) tashqi cache'da turadi. Shuning uchun build stage'ga yozilgan sir (`COPY .npmrc`) cache orqali sizib chiqishi mumkin. Sirlar uchun secret mount (20-dars).

### Build va runtime libc bir oilada

Build stage'dan `node_modules` ni boshqa base image'li runtime'ga ko'chirganda native addon (`bcrypt`, `sharp`, `node-gyp` bilan yig'ilganlar) libc'ga bog'liq: alpine musl, Debian va distroless glibc. Alpine'da yig'ilgan `.node` fayl distroless'da yuklanmaydi. Qoida: build va runtime bitta libc oilasidan (21-darsda batafsil). Toza JavaScript paketlarda bu muammo yo'q.

### `--target`

`docker build --target build .` Dockerfile'ni `build` stage'igacha yig'adi va shu stage'ni image qiladi. Foydalanish: CI'da `--target test` bilan testlar, lokal dev uchun `--target dev`. Yakuniy image uchun `--target` berilmasa oxirgi stage olinadi, shuning uchun production stage'ni oxirga qo'ying.

## Misol: single-stage, multi-stage va distroless

### Laboratoriya

Bir xil servis (fastify, pg, TypeScript) uchun uch variant: single-stage (`node:22-alpine`), multi-stage (runtime `node:22-alpine`) va multi-stage distroless (`gcr.io/distroless/nodejs22-debian12`). Multi-stage Dockerfile'da ataylab `test` stage bor, uni hech kim ishlatmaydi.

```ops run
const ctx: Record<string, any> = {
  "package.json": JSON.stringify({ name: "ingest-api", version: "1.0.0", scripts: { build: "tsc" }, dependencies: { fastify: "^5.2.0", pg: "^8.13.0" }, devDependencies: { typescript: "^5.7.0", "@types/node": "^22.10.0" } }),
  "package-lock.json": "{}", "tsconfig.json": "{}",
  "src/server.ts": "import Fastify from 'fastify';\n", "src/db.ts": "export const db = 1;\n",
};
const single = `FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
RUN npm ci
COPY src ./src
RUN npm run build
ENV NODE_ENV=production
CMD ["node", "dist/server.js"]
`;
const stages = (runtime: string, tail: string) => `FROM node:22-alpine AS base
WORKDIR /app
COPY package.json package-lock.json ./

FROM base AS deps
RUN npm ci --omit=dev

FROM base AS build
COPY tsconfig.json ./
RUN npm ci
COPY src ./src
RUN npm run build

FROM base AS test
COPY --from=build /app/node_modules ./node_modules
RUN sleep 100

FROM ${runtime} AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
${tail}`;
const multi = stages("node:22-alpine", `USER node\nCMD ["node", "dist/server.js"]\n`);
const distroless = stages("gcr.io/distroless/nodejs22-debian12", `USER nonroot\nCMD ["dist/server.js"]\n`);
const rows = [["single-stage", single], ["multi-stage, alpine", multi], ["multi-stage, distroless", distroless]].map(([name, df]) => {
  const r = ops.docker.build(df, ctx);
  return {
    variant: name, size: ops.bytesHuman(r.size),
    typescript: r.fs.has("/app/node_modules/typescript/package.json") ? "bor" : "yo'q",
    "src/": r.fs.has("/app/src/server.ts") ? "bor" : "yo'q",
    shell: r.fs.has("/bin/sh") ? "bor" : "yo'q",
    user: r.image.config.config.User || "root",
    vaqt: r.duration.toFixed(1) + "s",
  };
});
ops.table(rows);
const m = ops.docker.build(multi, ctx);
console.log(m.stages.map((s) => `${s.name}:${s.built ? "qurildi" : "o'tkazildi"}`).join(" "));
m.timeline();
const t = ops.docker.build(multi, ctx, { target: "build" });
console.log("--target build:", t.stages.filter((s) => s.built).map((s) => s.name).join(", "), ops.bytesHuman(t.size));
```

```text
 variant                 | size    | typescript | src/ | shell | user    | vaqt
-------------------------+---------+------------+------+-------+---------+------
 single-stage            | 210.1Mi | bor        | bor  | bor   | root    | 9.9s
 multi-stage, alpine     | 176.4Mi | yo'q       | yo'q | bor   | node    | 9.6s
 multi-stage, distroless | 151.5Mi | yo'q       | yo'q | yo'q  | nonroot | 9.6s
base:qurildi deps:qurildi build:qurildi test:o'tkazildi runtime:qurildi
[base 2/3] WORKDIR /app                |            # 0.05s
[base 3/3] COPY package.json package-l |            # 0.03s
[deps 2/2] RUN npm ci --omit=dev       |            ########### 2.657s
[build 2/5] COPY tsconfig.json ./      |            # 0.03s
[build 3/5] RUN npm ci                 |            ################### 4.41s
[build 4/5] COPY src ./src             |                               # 0.03s
[build 5/5] RUN npm run build          |                               ######### 2.153s
[base 2/3] WORKDIR /app                |            # 0.05s
[runtime 3/4] COPY --from=deps /app/no |                       # 0.079s
[runtime 4/4] COPY --from=build /app/d |                                        # 0.03s
--target build: base, build 210.1Mi
```

Jadval: single-stage'da typescript, `src/` va shell bor va jarayon `root`; multi-stage'da typescript ham, manba ham yo'q, `node` foydalanuvchisi; distroless'da shell ham yo'q, hajm eng kichik. Modeldagi hajmlar mutlaq raqam emas (model `node_modules` hajmini baholaydi), yo'nalish esa real bilan mos, quyida ko'ramiz. Stage ro'yxatida `test` `o'tkazildi`: model ham BuildKit kabi unga yetmagan stage'ni bajarmaydi (`RUN sleep 100` ishlamadi, vaqt 9.6 s). `timeline` da `deps` va `build` (`npm ci`) bir vaqtda boshlandi: bir-biriga bog'liq emas. `--target build` faqat `base` va `build` ni yig'di.

### Real Docker 29

Xuddi shu servis TypeScript va fastify bilan (src/server.ts, to'liq `package-lock.json`). Build konteynerlari bu muhitda registry'ga chiqolmaydi, shuning uchun `npm ci` oflayn kesh bilan (nomlangan context `npmcache`, 17-18-darslardagidek). Dockerfile real build'dagi:

```dockerfile
# syntax=docker/dockerfile:1
FROM node:22-alpine AS base
WORKDIR /srv/gps-api
COPY package.json package-lock.json ./

FROM base AS deps
RUN --mount=type=bind,from=npmcache,target=/tmp/npmcache,rw npm ci --omit=dev --offline --cache /tmp/npmcache

FROM base AS build
COPY tsconfig.json ./
RUN --mount=type=bind,from=npmcache,target=/tmp/npmcache,rw npm ci --offline --cache /tmp/npmcache
COPY src ./src
RUN npm run build

FROM base AS test
COPY --from=build /srv/gps-api/node_modules ./node_modules
COPY --from=build /srv/gps-api/dist ./dist
RUN node -e "console.log('testlar ishlamoqda')"

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /srv/gps-api
COPY --from=deps --chown=node:node /srv/gps-api/node_modules ./node_modules
COPY --from=build --chown=node:node /srv/gps-api/dist ./dist
COPY --chown=node:node package.json ./
USER node
CMD ["node", "dist/server.js"]
```

Build chiqishidan stage'lar va holatlarni ko'rsatadigan yordamchi `steps.sh` (18-darsdagi kabi, stage nomlarini ham tanigani bilan):

```bash
cat > steps.sh <<'SH'
#!/bin/sh
awk '/^#[0-9]+ \[[a-z0-9-]+ [0-9]+\/[0-9]+\]/ {id=$1; if (!(id in lbl)) { l=$0; sub(/^#[0-9]+ /,"",l); gsub(/--mount=[^ ]+/,"--mount=...",l); lbl[id]=l; ord[++n]=id }}
/^#[0-9]+ CACHED$/ {st[$1]="CACHED"}
/^#[0-9]+ DONE/ {if (!($1 in st)) { st[$1]="DONE " $3; t=$3; sub(/s$/,"",t); if ($1 in lbl) sum+=t }}
END {for(i=1;i<=n;i++){ printf "%-11s %s\n", st[ord[i]], substr(lbl[ord[i]],1,70)}; printf "qadamlar yig\047indisi: %.1fs\n", sum}'
SH
chmod +x steps.sh
bld() { s=$(date +%s.%N); docker build --build-context npmcache=/tmp/l19/npmcache --progress=plain "$@" . 2>&1 | ./steps.sh; printf 'devor soati: %.1fs\n' "$(echo "$(date +%s.%N) - $s" | bc)"; }
echo "--- multi (runtime = node:22-alpine)"; bld -t l19-api:multi
echo "--- --target build"; bld --target build -t l19-api:build
```

```text
--- multi (runtime = node:22-alpine)
CACHED      [base 1/3] FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6a
DONE 0.0s   [base 2/3] WORKDIR /srv/gps-api
DONE 0.0s   [base 3/3] COPY package.json package-lock.json ./
DONE 0.0s   [build 1/4] COPY tsconfig.json ./
DONE 1.8s   [deps 1/1] RUN --mount=... npm ci --omit=dev --offline --cache /tmp/np
DONE 1.9s   [build 2/4] RUN --mount=... npm ci --offline --cache /tmp/npmcache
DONE 0.1s   [build 3/4] COPY src ./src
DONE 0.2s   [runtime 3/5] COPY --from=deps --chown=node:node /srv/gps-api/node_mod
DONE 2.2s   [build 4/4] RUN npm run build
DONE 0.0s   [runtime 4/5] COPY --from=build --chown=node:node /srv/gps-api/dist ./
DONE 0.0s   [runtime 5/5] COPY --chown=node:node package.json ./
qadamlar yig'indisi: 6.2s
devor soati: 5.7s
--- --target build
DONE 0.0s   [base 1/3] FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6a
CACHED      [base 2/3] WORKDIR /srv/gps-api
CACHED      [base 3/3] COPY package.json package-lock.json ./
CACHED      [build 1/4] COPY tsconfig.json ./
CACHED      [build 2/4] RUN --mount=... npm ci --offline --cache /tmp/npmcache
CACHED      [build 3/4] COPY src ./src
CACHED      [build 4/4] RUN npm run build
qadamlar yig'indisi: 0.0s
devor soati: 2.4s
```

`test` stage'ining `[test ...]` qatorlari yo'q: BuildKit uni o'tkazib yubordi (testlar yig'ilmadi, `console.log` ishlamadi). `deps` va `build` stage'lari `npm ci` ni ikkalasi ham 1.8-1.9 s da tugatdi va qadamlar yig'indisi 6.2 s bo'lsa-da devor soati 5.7 s: mustaqil stage'lar bir vaqtda ishladi (eksport va unpack ham devor soatiga kiradi). `--target build` ikkinchi build'da faqat `base` va `build` qadamlarini chiqardi, hammasi `CACHED`, `deps`, `test` va `runtime` umuman yo'q.

Endi uch variantni yig'ib hajm va tarkibni solishtiramiz (single-stage va distroless Dockerfile'lari ham shu loyiha uchun):

```bash
docker images --format 'table {{.Repository}}:{{.Tag}}\t{{.Size}}' | grep -E "^(REPOSITORY|l19-api)"
for t in single multi; do printf '%-7s' $t; docker run --rm --entrypoint sh l19-api:$t -c 'echo "$(du -sh node_modules | cut -f1) node_modules, tsc: $(ls node_modules/.bin | grep -c "^tsc$"), src: $(ls src 2>/dev/null | wc -l), user: $(id -un)"'; done
docker run --rm --entrypoint sh l19-api:distroless -c 'echo hi' 2>&1 | head -1 | sed 's/.*init: //'
```

```text
REPOSITORY:TAG                                SIZE
l19-api:distroless                            223MB
l19-api:single                                295MB
l19-api:multi                                 258MB
l19-api:build                                 295MB
--- node_modules va typescript
single 41.7M node_modules, tsc: 1, src: 1, user: root
multi  16.0M node_modules, tsc: 0, src: 0, user: node
--- distroless
exec: "sh": executable file not found in $PATH
```

Single-stage 295 MB, multi-stage 258 MB (-37 MB), distroless runtime 223 MB (-72 MB). `l19-api:build` (`--target build`) 295 MB: u single-stage bilan deyarli bir xil, chunki aynan shu tarkib. `node_modules` 41.7 MB dan 16.0 MB gacha kamaydi, `tsc` binary va `src/` yo'q, jarayon `node` foydalanuvchisida. Distroless'da `sh` yo'q: `docker run --entrypoint sh` aniq xato berdi. Tekshiruv: `l19-api:multi` va `l19-api:distroless` ni ishga tushirib `/healthz` ga so'rov yuborganda ikkalasi ham `{"ok":true}` qaytardi.

`docker history` yakuniy image'da faqat runtime stage'dagi buyruqlarni ko'rsatadi:

```bash
docker history l19-api:multi --format 'table {{.CreatedBy}}\t{{.Size}}' | cut -c1-100 | head -8
```

```text
CREATED BY                                      SIZE
CMD ["node" "dist/server.js"]                   0B
USER node                                       0B
COPY --chown=node:node package.json ./ # bui…   16.4kB
COPY --chown=node:node /srv/gps-api/dist ./d…   20.5kB
COPY --chown=node:node /srv/gps-api/node_mod…   16.8MB
WORKDIR /srv/gps-api                            12.3kB
ENV NODE_ENV=production                         0B
```

`npm run build`, `npm ci` va devDependencies tarixda yo'q (single-stage image'ning tarixida ular `RUN ... 46.4MB` qatorlari bilan turadi).

### Mashq: single-stage'ni multi-stage'ga aylantirish

Starter single-stage'ni qaytaradi. `makeDockerfile()` ni multi-stage'ga aylantiring.

```ops run
// Dockerfile matnini qaytaring
function makeDockerfile(): string {
  // TODO: multi-stage: deps (prod), build (hamma bog'liqlik + tsc), runtime (node:22-alpine, USER node)
  return `FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
RUN npm ci
COPY src ./src
RUN npm run build
ENV NODE_ENV=production
CMD ["node", "dist/server.js"]
`;
}

const files: Record<string, any> = {
  "package.json": JSON.stringify({ name: "ingest-api", version: "1.0.0", scripts: { build: "tsc" }, dependencies: { fastify: "^5.2.0", pg: "^8.13.0" }, devDependencies: { typescript: "^5.7.0", "@types/node": "^22.10.0" } }),
  "package-lock.json": "{}", "tsconfig.json": "{}",
  "src/server.ts": "import Fastify from 'fastify';\n", "src/db.ts": "export const db = 1;\n",
};
const r = ops.docker.build(makeDockerfile(), files);
console.log("hajm:", ops.bytesHuman(r.size), "| typescript:", r.fs.has("/app/node_modules/typescript/package.json"), "| user:", r.image.config.config.User || "root");
```

```ops test
const base: Record<string, any> = {
  "package.json": JSON.stringify({ name: "x", version: "1.0.0", scripts: { build: "tsc" }, dependencies: { express: "^4.21.0", pg: "^8.13.0" }, devDependencies: { typescript: "^5.7.0", jest: "^29.7.0" } }),
  "package-lock.json": "{}", "tsconfig.json": "{}",
  "src/server.ts": "import express from 'express';\n", "src/util.ts": "export const u = 1;\n",
};
const build1 = () => ops.docker.build(makeDockerfile(), base);
check("yakuniy image'da typescript va jest yo'q (devDependencies chiqdi)", () => {
  const r = build1();
  return !r.fs.has("/app/node_modules/typescript/package.json") && !r.fs.has("/app/node_modules/jest/package.json");
});
check("production bog'liqlik (express) va dist/server.js bor", () => {
  const r = build1();
  return r.fs.has("/app/node_modules/express/package.json") && r.fs.has("/app/dist/server.js");
});
check("manba kodi va tsconfig.json yakuniy image'da yo'q", () => {
  const r = build1();
  return !r.fs.has("/app/src/server.ts") && !r.fs.has("/app/tsconfig.json");
});
check("jarayon non-root, NODE_ENV=production", () => {
  const c = build1().image.config.config;
  return !!c.User && c.User !== "root" && c.User !== "0" && (c.Env ?? []).includes("NODE_ENV=production");
});
check("manba o'zgarganda har ikkala npm ci cache'dan", () => {
  const cache = ops.docker.cache();
  ops.docker.build(makeDockerfile(), base, { cache });
  const r2 = ops.docker.build(makeDockerfile(), { ...base, "src/util.ts": "export const u = 2;\n" }, { cache });
  const npm = r2.steps.filter((s: any) => /npm ci/.test(s.instruction));
  return npm.length >= 2 && npm.every((s: any) => s.cached);
});
check("yakuniy image single-stage'dan kamida 20 MiB kichik", () => {
  const single = ops.docker.build(`FROM node:22-alpine\nWORKDIR /app\nCOPY package.json package-lock.json tsconfig.json ./\nRUN npm ci\nCOPY src ./src\nRUN npm run build\nCMD ["node","dist/server.js"]\n`, base);
  return build1().size < single.size - 20 * 1024 * 1024;
});
```

## Qachon qo'llamaslik kerak

- **Build bosqichi bo'lmagan ilovada multi-stage keraksiz.** Oddiy JavaScript (TypeScript yo'q, bundler yo'q) uchun bitta stage `npm ci --omit=dev` yetarli: ortiqcha stage murakkablik qo'shadi, tejaydigan narsa yo'q.
- **Distroless har doim ham qulay emas.** Shell yo'q, `docker exec -it ... sh` ishlamaydi, paket menejeri yo'q, native addon uchun libc mosligi kerak. Debug uchun `:debug` tag (busybox bor) yoki `kubectl debug` va ephemeral container kerak bo'ladi (30-dars). Jamoa bunga tayyor bo'lmasa `node:22-alpine` yoki `-slim` bilan boshlang (21-dars).
- **Stage'larni ko'paytirish cache'ni yaxshilamaydi.** Har `COPY --from` yangi layer va yangi cache kaliti: ortiqcha stage'lar build vaqtini uzaytirishi mumkin. Parallelizm foyda beradi, lekin faqat stage'lar haqiqatan mustaqil bo'lsa.
- **Build stage'ni sirlardan tozalangan deb o'ylamang.** Stage layer'lari yakuniy image'da yo'q, lekin lokal cache'da, `--target build` image'ida va `mode=max` tashqi cache'ida bor. Token'ni `COPY` yoki `ARG` bilan bermang (20-dars).
- **`COPY --from=<tashqi image>` ni tag bilan emas, digest bilan bering.** Tag mutable (12-dars); aks holda build takrorlanmaydi va supply chain xavfi oshadi (38-dars).

## Production'da

- Yakuniy image'ni tekshiring: `docker run --rm --entrypoint sh img -c 'ls -A; ls node_modules/.bin | grep tsc'` (distroless'da `docker export` yoki `docker create` + `docker cp`). Ichida `src`, `tsconfig.json`, `.ts` fayllar, `typescript` va test kutubxonalari bo'lmasligi kerak.
- Hajmni kuzating: `docker images` (ochilgan) va registry'dagi siqilgan hajm (`docker buildx imagetools inspect` yoki registry UI). Tezlashtirish maqsadi bo'lsa pull vaqtini o'lchang; 100-300 MB dan pastga tushish bilan pull sekundlarda qoladi.
- Multi-stage + CI: testlar uchun `docker build --target test`, production image uchun oddiy `docker build`. Cache'ni tashqi saqlashda `--cache-to ...,mode=max`: aks holda `deps` va `build` stage'lari saqlanmaydi (18-dars).
- Runtime stage: `USER` non-root, `NODE_ENV=production`, `CMD` exec form (17-dars), `HEALTHCHECK` kerak bo'lsa (shell'siz image'da `CMD ["node", "healthcheck.js"]`).
- Skanerlash (25-dars) yakuniy image'ni skanerlaydi: devDependencies chiqarilgani zaifliklar sonini kamaytiradi, lekin base image paketlarini ham unutmang.

## Xulosa

- Multi-stage: bir nechta `FROM`; yakuniy image oxirgi (yoki `--target`) stage'dan, boshqa stage'lardan faqat `COPY --from` ko'chirgan fayllar. Build vositalari yakuniy image'ga tushmaydi.
- BuildKit grafni yakuniy stage'dan orqaga quradi: unused stage'ni o'tkazib yuboradi, mustaqil stage'larni (`deps` va `build`) parallel yig'adi.
- Node.js uchun sxema: `base` (manifest), `deps` (`npm ci --omit=dev`), `build` (to'liq `npm ci` + `tsc`), `runtime` (toza base, `COPY --from`, `USER node`). Real o'lchov: 295 MB dan 258 MB va 223 MB (distroless) gacha, `node_modules` 41.7 MB dan 16.0 MB gacha.
- Cache kaliti zanjir: bog'liqliklarni `COPY src` dan oldin o'rnating, `COPY --chown` ishlating, `RUN chown -R` ishlatmang.
- Build va runtime bitta libc oilasidan (musl yoki glibc) bo'lsin, aks holda native addon yuklanmaydi. Distroless'da shell yo'q: debug yo'lini oldindan rejalashtiring.
