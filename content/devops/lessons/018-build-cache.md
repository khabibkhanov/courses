---
n: 18
slug: build-cache
title: "Build cache: cache key, invalidatsiya va instruksiyalar tartibi"
summary: "BuildKit har instruksiya uchun cache kaliti hisoblaydi: ota qadam kaliti, instruksiya matni, `COPY` va `ADD` uchun manba fayllar checksum'i (mtime emas), `RUN` uchun faqat buyruq satri, ENV va build argument qiymatlari. Bitta qadam o'zgarsa, undan keyingilarning hammasi qayta bajariladi. Dars shu zanjirni to'liq ochadi: nega `COPY . .` dan keyingi `npm ci` har commit'da qayta ishlaydi, nega `package.json` dagi `version` o'zgarishi bog'liqliklarni qayta o'rnatadi, nega `RUN apt-get update` bir yil eskirgan paketlar bilan keshda qoladi, `ARG GIT_SHA` ni Dockerfile boshiga qo'ysangiz nima bo'ladi, CI'da toza runner uchun `--cache-to` va `--cache-from` (`mode=min` va `mode=max`). Real Docker 29 build'lari va laboratoriya modelida yig'ilgan jadval, oxirida o'quvchi o'zi cache kalit funksiyasini yozadi."
duration: 70
sources:
  - id: docker-build-cache
    note: "Cache'ning umumiy ishlashi, layer qayta ishlatilishi, lokal cache va tashqi backend'lar"
  - id: docker-cache-invalidation
    note: "Invalidatsiya qoidalari: COPY/ADD checksum'i (mtime hisobga olinmaydi), RUN faqat buyruq satri bo'yicha, --no-cache va --no-cache-filter, secret'lar cache kalitiga kirmaydi, build arg kiradi"
  - id: docker-cache-optimize
    note: "Layer tartibi, kichik context, bind va cache mount, tashqi cache"
  - id: buildkit
    note: "LLB: content-addressable graf va checksum'larni kuzatadigan cache modeli"
  - id: docker-cache-backends
    note: "Tashqi cache backend'lari: inline, registry, local, gha; mode=min va mode=max"
  - id: docker-cache-gc
    note: "BuildKit cache garbage collection: chegaralar va saqlash qoidalari"
quiz:
  - q: "Dockerfile'da `COPY . .` keyin `RUN npm ci` turibdi. Dasturchi faqat `README.md` dagi bitta so'zni tuzatdi, lekin CI'da `npm ci` yana butun bog'liqliklarni o'rnatdi. Nega?"
    options:
      - "`npm ci` `node_modules`ni o'chirib o'rnatgani uchun Docker uni keshlamaydi"
      - "README `COPY . .` checksum'ini o'zgartirdi, shuning uchun keyingi qadam miss bo'ldi"
      - "Docker `README.md`ni npm paketining qismi deb bilib, `npm ci` kalitiga qo'shadi"
      - "`COPY . .` fayl mtime'larini tekshiradi, CI klonida esa ular har safar yangilanadi"
    answer: 1
    explain: "Cache kaliti zanjir: har qadamning kaliti ota qadam kalitiga bog'liq. `COPY . .` miss olsa, undan keyingi barcha qadamlar ham miss. Yechim: avval faqat `package.json` va lock faylni nusxalab `npm ci` ishlatish, keyin `COPY src ./src`; shunda README o'zgarishi dependencies layer'iga tegmaydi (real build'da `COPY src` varianti README o'zgarganda 0 miss berdi)."
  - q: "Kechagi build'da `RUN apk add --no-cache curl` bor edi. Bugun xavfsizlik yangilanishi chiqdi, Dockerfile'ga tegmasdan build qildingiz va chiqishda hamma qadam `CACHED`. Yangi curl image'ga tushadimi?"
    options:
      - "Ha: BuildKit paket indeksini tekshirib, yangilanish bo'lsa `RUN`ni qayta bajaradi"
      - "Ha: `--no-cache` bayrog'i bor `apk add` Docker cache'ini ham avtomatik buzadi"
      - "Ha, agar `--pull` berilsa: u base o'zgarmasa ham barcha `RUN` qadamlarini qayta bajaradi"
      - "Yo'q: `RUN` kaliti tarmoqdan nima kelishiga qaramaydi, shuning uchun eski layer ishlatiladi"
    answer: 3
    explain: "`COPY` va `ADD` dan boshqa qadamlarda BuildKit fayllarni tekshirmaydi: faqat buyruq matni va kirish kaliti. Real tekshiruvda `RUN date +%s > /built-at` ikkinchi build'da CACHED bo'ldi va fayldagi vaqt o'zgarmadi. `--pull` base image tagini yangilaydi, lekin zanjirdagi `RUN` kalitini o'zgartirmasa cache'ni buzmaydi (base digest o'zgarsa, ota kalit o'zgaradi va hammasi qayta ketadi)."
  - q: "`git checkout` yoki CI'da repository klonlash barcha fayllarning mtime'ini yangilaydi, lekin mazmuni o'zgarmagan. `COPY src ./src` cache'ga nima bo'ladi?"
    options:
      - "Cache saqlanadi: checksum'ga mtime kirmaydi"
      - "Cache buziladi: mtime checksum'ning bir qismi"
      - "Cache 24 soat saqlanadi, keyin mtime tekshiriladi"
      - "Cache buziladi: klondagi fayllar yangi inode oladi"
    answer: 0
    explain: "Hujjatga ko'ra mtime checksum'ga kirmaydi. Real tekshiruvda `touch -d 2030-01-01 src/server.js` dan keyin barcha qadamlar CACHED qoldi. Cache'ni buzadigan metadata: fayl rejimi (`chmod`), egasi, yangi yoki o'chirilgan fayl."
  - q: "Dockerfile boshida `ARG GIT_SHA` e'lon qilingan va faqat oxirida `LABEL revision=$GIT_SHA` ishlatiladi. CI har commit'da `--build-arg GIT_SHA=<yangi sha>` beradi. Nega har commit'da `npm ci` qayta ishlaydi va qanday tuzatiladi?"
    options:
      - "`LABEL` qadami zanjirdagi barcha qadamlarning cache'ini buzadi, uni olib tashlash kerak"
      - "`--build-arg` berilgan build'da cache o'chadi, sha'ni argument sifatida berib bo'lmaydi"
      - "E'lon qilingan ARG keyingi `RUN` kalitiga kiradi: uni oxirida, `LABEL` oldidan e'lon qilish kerak"
      - "`npm ci` git sha'ni package.json bilan solishtiradi, uni `--ignore-scripts` bilan ishlatish kerak"
    answer: 2
    explain: "ARG qiymati e'lon qilingan nuqtadan boshlab `RUN` qadamlari kalitiga kiradi. Real tekshiruvda `ARG` yuqorida bo'lganda sha o'zgarsa `npm ci` 1.3 s qayta ishladi, oxirida bo'lganda barcha qadamlar CACHED qoldi, `LABEL` esa baribir yangi qiymatni oldi."
  - q: "GitHub Actions runner har job'da toza virtual mashina. Lokal BuildKit cache bo'sh, har build 4 daqiqa ketadi. Nima yordam beradi?"
    options:
      - "Instruksiyalar tartibini o'zgartirish: shunda lokal cache job'lar orasida saqlanadi"
      - "Cache'ni tashqariga eksport (`--cache-to`) va import (`--cache-from`) qilish"
      - "`RUN --mount=type=cache` qo'shish: u toza runner'larga o'zi ko'chib o'tadi"
      - "Kuchliroq CPU'li runner tanlash: unda cache job tugagandan keyin ham saqlanib qoladi"
    answer: 1
    explain: "Lokal cache runner bilan birga yo'qoladi; tashqi backend uni build'lar orasida ko'chiradi. `mode=min` faqat yakuniy image layer'larini, `mode=max` oraliq qadamlarni ham yozadi (multi-stage uchun kerak). Batafsil 34-39-darslarda."
  - q: "Ilova private, `package.json` da `\"version\"` har release'da oshiriladi. Bu cache'ga qanday ta'sir qiladi va nima qilish mumkin?"
    options:
      - "Ta'sir yo'q: BuildKit checksum hisoblaganda `version` maydonini e'tiborsiz qoldiradi"
      - "`npm ci` qadami `CACHED` qoladi, `COPY src`dan keyingi qadamlar qayta ishlaydi"
      - "Base image qayta tortiladi: `--build-arg` bilan versiya `FROM`ga berilishi kerak"
      - "Har release'da `npm ci` qayta ishlaydi: versiyani oxirgi qadamlarda berish mumkin"
    answer: 3
    explain: "package.json faylining har bir baytiga checksum bog'liq. Real build'da `1.0.0` dan `1.0.1` ga o'tish `COPY package.json` va `npm ci` ni qayta ishlatdi (1.3 s). Dependencies o'zgarmagan bo'lsa ham. Release versiyasini oxirgi qatlamlarda bering."
  - q: "Build chiqishida `[3/6] COPY package.json ...` miss, `[4/6] RUN npm ci` ham miss, garchi `npm ci` ning buyruq satri o'zgarmagan. Bu xatomi?"
    options:
      - "Yo'q: `RUN` kaliti ota qadam kalitiga bog'liq, ota miss bo'lsa bola qadam ham miss"
      - "Ha: buyruq satri o'zgarmagan `RUN` qadami har qanday holatda ham `CACHED` bo'lishi shart"
      - "Yo'q: `npm ci` qadami tarmoqdan paket oladi, shuning uchun BuildKit uni keshlamaydi"
      - "Yo'q: `npm ci` `--mount=type=cache`siz yozilgani uchun Docker layer'ini saqlamaydi"
    answer: 0
    explain: "Cache zanjiri parent -> child: har qadam kalitiga ota kaliti kiradi. Laboratoriyadagi kalit jadvalida `parent` ustuni buni ko'rsatadi."
task:
  title: "Cache kalit funksiyasini yozish"
  prompt: |
    `ops.docker.cache({ key })` o'quvchining kalit funksiyasini ulaydi: `key` har qadam uchun `{ parent, kind, instruction, args, env, checksum, platform }` oladi va satr qaytaradi. Shu funksiyani yozing, to'g'ri cache xatti-harakati chiqsin:

    - bir xil build qayta ishlansa hamma qadam cache'dan;
    - `COPY` manba fayllari o'zgarsa shu qadam va undan keyingilar qayta ishlansin, oldingilari esa yo'q;
    - oldingi qadam o'zgarsa keyingi (o'zi bir xil) qadamlar ham qayta ishlansin;
    - ARG va ENV qiymatlari `RUN` natijasiga ta'sir qiladi;
    - boshqa platforma (arm64) cache'ni bo'lishmasin.

    Starter faqat `parent`, `kind` va `instruction` dan kalit tuzadi, shu sababli fayl o'zgarishi eskirgan cache beradi. Kalit deterministik bo'lsin (vaqt yoki tasodif yo'q). Testlar har holatni alohida Dockerfile bilan tekshiradi.
  lang: ts
  starter: |
    type KeyInfo = { parent: string; kind: string; instruction: string; args: Record<string, string>; env: string[]; checksum?: string; platform: string };

    // Cache kaliti: bir xil kirish -> bir xil kalit, kirishdagi har muhim o'zgarish -> boshqa kalit.
    function cacheKey(i: KeyInfo): string {
      // TODO: yetishmayotgan maydonlarni qo'shing
      return ops.digest(ops.canonical({ parent: i.parent, kind: i.kind, instruction: i.instruction }));
    }

    const df = `FROM node:22-alpine
    WORKDIR /app
    COPY package.json package-lock.json ./
    RUN npm ci --omit=dev
    COPY src ./src
    RUN node src/check.js
    `;
    const ctx: Record<string, any> = { "package.json": "{}", "package-lock.json": "{}", "src/server.js": "console.log(1)\n", "src/check.js": "console.log('ok')\n" };
    const cache = ops.docker.cache({ key: cacheKey });
    ops.docker.build(df, ctx, { cache });
    const r = ops.docker.build(df, { ...ctx, "src/server.js": "console.log(2)\n" }, { cache });
    console.log("src o'zgardi:", r.steps.map((s) => (s.cached ? "H" : "M")).join(""), "(H cache, M miss; kutilgan HHHMM)");
  solution: |
    type KeyInfo = { parent: string; kind: string; instruction: string; args: Record<string, string>; env: string[]; checksum?: string; platform: string };

    // Cache kaliti: bir xil kirish -> bir xil kalit, kirishdagi har muhim o'zgarish -> boshqa kalit.
    function cacheKey(i: KeyInfo): string {
      return ops.digest(ops.canonical({ parent: i.parent, kind: i.kind, instruction: i.instruction, args: i.args, env: i.env, checksum: i.checksum ?? null, platform: i.platform }));
    }

    const df = `FROM node:22-alpine
    WORKDIR /app
    COPY package.json package-lock.json ./
    RUN npm ci --omit=dev
    COPY src ./src
    RUN node src/check.js
    `;
    const ctx: Record<string, any> = { "package.json": "{}", "package-lock.json": "{}", "src/server.js": "console.log(1)\n", "src/check.js": "console.log('ok')\n" };
    const cache = ops.docker.cache({ key: cacheKey });
    ops.docker.build(df, ctx, { cache });
    const r = ops.docker.build(df, { ...ctx, "src/server.js": "console.log(2)\n" }, { cache });
    console.log("src o'zgardi:", r.steps.map((s) => (s.cached ? "H" : "M")).join(""), "(H cache, M miss; kutilgan HHHMM)");
  solutionNotes: |
    - Kalit zanjir: `parent` oldingi qadam kaliti, shuning uchun bitta miss uning ostidagi hamma narsani yaroqsiz qiladi. Parent'siz kalit boshqa tarixdagi bir xil instruksiyani eskirgan natija bilan topib beradi.
    - `COPY` va `ADD` uchun `checksum` (fayl mazmuni va metadata'si) kerak: faqat instruksiya matni bilan fayl o'zgarishi sezilmaydi va image eski kodni saqlaydi. `RUN` uchun checksum yo'q (faqat bind mount bo'lsa bor), shuning uchun `?? null` bilan kanonik JSON'ga qo'shiladi.
    - `args` va `env` `RUN` natijasini o'zgartiradi (`echo $V`, `NODE_ENV`), ularsiz kalit ularni ko'rmaydi. `platform` esa arm64 va amd64 natijalarini aralashtirmaslik uchun.
    - Kalitga vaqt, tasodif yoki yo'l ichidagi mtime qo'shmang: bir xil kirish bir xil kalit bersa, cache build'lar va mashinalar orasida ishlaydi (tashqi cache shunga tayanadi).
  checklist:
    - "Kalitga ota qadam kaliti kiradi (zanjir)"
    - "COPY va ADD uchun fayl checksum'i kiradi"
    - "ARG va ENV qiymatlari RUN kalitiga kiradi"
    - "Platforma kalitga kiradi, vaqt yoki tasodif kirmaydi"
---

## Muammo

`ingest-api` CI'da har commit'da 4 daqiqa yig'iladi. Dasturchi bitta faylda bitta qatorni o'zgartiradi, lekin build chiqishida `npm ci` yana hamma bog'liqliklarni yuklaydi. Boshqa jamoada teskari holat: `RUN apt-get update && apt-get install -y curl` ketma-ket oylar davomida `CACHED` va image'dagi curl bir yil eskirgan, xavfsizlik skaneri uni topdi. Ikkalasi bitta mexanizmdan: BuildKit qaysi qadamni qayta ishlatishni qanday hal qilishini bilmaslik.

Cache - build tezligining asosiy qismi, shuningdek korrektlik xavfi. Bu darsda kalit qanday hisoblanishini, nimalar unga kirishini (va nimalar kirmasligini), zanjir nega "bitta miss hammasini buzishini" ko'ramiz, so'ng CI'da cache'ni build'lar orasida saqlashni.

## Asosiy g'oya

BuildKit Dockerfile'ni LLB (low-level build) grafiga aylantiradi: har qadam kirishlari va operatsiyasi bilan belgilanadi. **Build cache** bu grafning content-addressable keshi: qadam natijasi uning **cache kaliti** bilan topiladi. Kalit "nima bajarildi va nimaga qarab" degan savolga javob:

- **ota qadam kaliti** (`parent`): qadam qaysi holatga qo'llanildi;
- **instruksiya** (`RUN` uchun buyruq satri va mount'lar, `COPY` uchun manba va maqsad yo'li);
- **`COPY` va `ADD` uchun manba fayllar checksum'i**: mazmun va metadata (nom, rejim, hajm), mtime emas;
- **muhit**: ENV va shu nuqtagacha e'lon qilingan ARG qiymatlari `RUN` uchun;
- **platforma** (`linux/amd64` va `linux/arm64` bo'lishmaydi).

Kalit topilsa (**cache hit**) qadam `CACHED`, bajarilmaydi va layer qayta ishlatiladi. Topilmasa (**cache miss**) bajariladi va natija shu kalit ostida saqlanadi. Eng muhim xususiyat: kalit **zanjir**. Ota kaliti kalitga kirgani uchun bitta qadam miss olsa, undan keyingi hamma qadamlar ham yangi kalitga ega bo'ladi va miss oladi. Shu sababli Dockerfile'da kam o'zgaradigan qadamlar yuqorida, tez-tez o'zgaradiganlari pastda turishi kerak.

```mermaid
flowchart LR
  F["FROM node:22-alpine @digest"] --> W["WORKDIR /app"]
  W --> C1["COPY package.json lock<br/>checksum: lock + package.json"]
  C1 --> R1["RUN npm ci<br/>kalit: parent + buyruq"]
  R1 --> C2["COPY src<br/>checksum: src/**"]
  C2 --> R2["RUN npm run build"]
  C2 -. "src o'zgarsa miss" .-> R2
  C1 -. "package.json o'zgarsa miss, pastdagi hammasi ham" .-> R1
```

Base image ham zanjir boshida: `FROM node:22-alpine` tag mutable (12-dars), shuning uchun BuildKit uni digest'ga aylantirib kalitga yozadi. Real build chiqishida `FROM docker.io/library/node:22-alpine@sha256:...` ko'rinadi. Tag yangi image'ga ko'chsa, digest o'zgaradi va butun zanjir qayta yig'iladi.

## Chuqurroq: nimalar kalitga kiradi va nimalar kirmaydi

### COPY va ADD: mazmun, mtime emas

Hujjat bo'yicha `COPY`/`ADD` (va bind mount'li `RUN`) uchun BuildKit fayl metadata'sidan checksum hisoblaydi va mtime'ni hisobga olmaydi. Shuning uchun `git clone` yoki CI checkout'i barcha fayllarning vaqtini yangilasa ham cache saqlanadi. Aksincha, bitta bayt, fayl rejimi (`chmod +x`), yangi fayl qo'shilishi yoki o'chirilishi checksum'ni o'zgartiradi. `COPY . .` context'dagi hamma narsaga bog'liq, shuning uchun README yoki `docker-compose.yml` o'zgarishi ham miss beradi. Context'ni `.dockerignore` bilan toraytiring (17-dars) va aniq yo'llarni nusxalang: `COPY package.json package-lock.json ./`, keyin `COPY src ./src`.

### RUN: faqat buyruq satri

`RUN` qadamlarida BuildKit konteyner ichidagi fayllarni tekshirmaydi: kalit buyruq satri, muhit, mount'lar va ota kalitdan iborat. Natija: `RUN apk add curl`, `RUN npm install` (lock'siz) yoki `RUN curl -sL https://.../latest | sh` birinchi marta bajarilgandan keyin abadiy cache'da qoladi, tarmoq tarafdagi yangilanishlar ko'rinmaydi. Tuzatish yo'llari:

- Versiyani buyruqqa yozing (`apk add curl=8.14.1-r2`, `npm ci` + lock fayl): endi yangi versiya buyruq matnini o'zgartiradi va miss beradi.
- Haftalik/muntazam to'liq build: CI'da `docker build --pull --no-cache` (yoki faqat bitta stage uchun `--no-cache-filter <stage>`) jadval bilan.
- Cache'ni oldingi qatlamni o'zgartirib buzish (masalan versiya ARG'i).

`--pull` faqat base image tagini qayta so'raydi, `--no-cache` esa lokal cache'dan o'qishni o'chiradi (natija baribir yoziladi).

### ARG va ENV

`ENV` qiymati keyingi barcha `RUN` larning muhitiga kiradi va kalitga qo'shiladi. `ARG` ham xuddi shunday, **e'lon qilingan nuqtadan boshlab**. Dockerfile boshiga `ARG GIT_SHA` qo'ysangiz, keyingi har `RUN` (shu jumladan `npm ci`) har commit'da boshqa kalit oladi va cache amalda yo'q. Qoida: o'zgaruvchan ARG'ni ishlatiladigan joydan oldin e'lon qiling (odatda eng oxirida, `LABEL` yoki `ENV` oldidan). Build secret'lari (`--mount=type=secret`) bundan istisno: ularning qiymati cache kalitiga kirmaydi (20-dars). Secret qiymatini o'zgartirgach cache'ni buzish kerak bo'lsa, qo'shimcha ARG ishlatiladi.

### Version maydoni va monorepo

`package.json` dagi `"version"` ham fayl mazmuni: `1.0.0` dan `1.0.1` ga bump `COPY package.json` checksum'ini o'zgartiradi va `npm ci` qayta ishlaydi, garchi dependencies o'zgarmagan bo'lsa ham. Bunday holat private servislar uchun tuzatiladi: versiyani `package.json` da emas, git tag/ARG/label orqali bering yoki `version` ni `0.0.0` da qoldiring. Monorepo'da bir paket o'zgarishi boshqasining `COPY` checksum'ini buzmasligi uchun har servis uchun alohida context va `.dockerignore` kerak.

### COPY --link, cache mount va tashqi cache

`COPY --link` qadamning kalitini ota qatlamdan ajratadi: oldingi `RUN` o'zgarsa ham shu layer qayta yig'ilmaydi va keyin ustiga qo'yiladi. `RUN --mount=type=cache` paket menejeri keshini build'lar orasida saqlaydi: layer qayta yig'ilganda ham faqat yangi paketlar yuklanadi (20-dars).

BuildKit lokal cache'i builder mashinasida yashaydi. Toza CI runner'da u bo'sh, shuning uchun tashqi backend kerak: `inline` (cache image ichida), `registry` (alohida cache image), `local` (katalog), `gha` (GitHub Actions cache). Docker Engine'ning standart `docker` driver'i bularni containerd image store yoqilganda qo'llaydi (Docker 29'da shunday). `--cache-to ...,mode=max` oraliq qadamlarni ham yozadi, `mode=min` (standart) faqat yakuniy image layer'larini; multi-stage build'da `max` kerak, chunki build stage'lari yakuniy image'ga kirmaydi. Backend'lar bilan pipeline 34-darsda va 39-darsda.

### Multi-stage va parallel build'da cache

Multi-stage Dockerfile'da (19-dars) har stage o'z zanjiriga ega, lekin umumiy boshlang'ich qadamlar bitta kalitga tushadi: ikki stage bir xil `FROM` va bir xil `COPY package*.json` dan boshlansa, BuildKit ularni bir marta bajaradi. `--target` bilan faqat kerakli stage va uning bog'liqliklari qurildi, qolganlari o'tkazib yuboriladi. Stage'lar orasidagi `COPY --from=build /app/dist ./dist` kaliti manba stage'ning oxirgi holatiga bog'liq: build stage'idagi har qanday miss runtime stage'ning shu `COPY` iga o'tadi. Shuning uchun runtime stage'ga tizim paketlarini `COPY --from` dan oldin qo'ying.

`RUN --mount=type=bind` (masalan kodni `go build` uchun mount qilish) `COPY` kabi mount manbasining checksum'ini kalitga qo'shadi, lekin fayllar image'ga layer bo'lib tushmaydi. Bu katta context'ni cache'ga yozmasdan ishlatish usuli (optimize hujjatidagi tavsiya).

## Misol: laboratoriya va real build

### Kalit anatomiyasi

Avval kalit nimadan iboratligini ko'ramiz: `ops.docker.cache({ key })` ga kalit funksiyasini beramiz va u olgan ma'lumotni yig'amiz. Standart kalit `digest(canonical(info))`.

```ops run
const df = `FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
`;
const ctx: Record<string, any> = { "package.json": "{}", "package-lock.json": "{}", "src/server.js": "console.log(1)\n" };
const seen: any[] = [];
const cache = ops.docker.cache({ key: (i: any) => { seen.push(i); return ops.digest(ops.canonical(i)); } });
ops.docker.build(df, ctx, { cache });
ops.table(seen.map((i, n) => ({
  "#": n + 1, kind: i.kind, parent: i.parent ? ops.short(i.parent) : "-",
  instruction: i.instruction.length > 34 ? i.instruction.slice(0, 31) + "..." : i.instruction,
  checksum: i.checksum ? ops.short(i.checksum) : "-",
})));
console.log("maydonlar:", Object.keys(seen[3]).join(", "));
```

```text
 # | kind    | parent       | instruction                        | checksum
---+---------+--------------+------------------------------------+--------------
 1 | FROM    | -            | docker.io/library/node:22-alpine   | -
 2 | WORKDIR | 392807f9d31f | WORKDIR /app                       | -
 3 | COPY    | 2316a94109aa | COPY  /app/package.json,/app/pa... | f40752a47b16
 4 | RUN     | 625daacbf4d0 | ["/bin/sh","-c","npm ci --omit=... | -
 5 | COPY    | ed35e2b485c2 | COPY  /app/src/server.js,/app/src  | ee2526b2586e
maydonlar: parent, platform, kind, instruction, args, env, checksum
```

Har qadamning `parent` ustuni oldingi qadam kalitidir (qisqa ko'rinishda), shuning uchun zanjir. `COPY` qatorlarida `checksum` bor (fayl mazmuni), `RUN` va `WORKDIR` da yo'q: ularda faqat instruksiya va muhit. Model BuildKit'ning real kalit formatini emas, g'oyasini takrorlaydi (real kalit LLB operatsiyasi va kirish digest'laridan hisoblanadi).

### Tartib: yaxshi va yomon Dockerfile

Endi besh hodisani ikki Dockerfile'da o'lchaymiz. "Yaxshi": avval `package.json` va lock, keyin `npm ci`, keyin `COPY src`. "Yomon": `COPY . .` boshida, keyin `npm ci`. Har hodisa uchun alohida cache bilan ikki build: birinchi to'liq, ikkinchi o'zgarishdan keyin; jadvalda ikkinchi build'dagi miss soni va model vaqti.

```ops run
const good = `FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
RUN node src/check.js
`;
const bad = `FROM node:22-alpine
WORKDIR /app
COPY . .
RUN npm ci --omit=dev
RUN node src/check.js
`;
const base: Record<string, any> = {
  "package.json": JSON.stringify({ name: "ingest-api", version: "1.0.0", dependencies: { fastify: "^5.2.0", pg: "^8.13.0" } }),
  "package-lock.json": "{}",
  "src/server.js": "console.log(1)\n", "src/check.js": "console.log('ok')\n",
  "README.md": "# ingest-api\n",
};
const events: [string, (c: Record<string, any>) => Record<string, any>][] = [
  ["o'zgarish yo'q", (c) => c],
  ["src/server.js tahrir", (c) => ({ ...c, "src/server.js": "console.log(2)\n" })],
  ["README.md tahrir", (c) => ({ ...c, "README.md": "# ingest-api v2\n" })],
  ["package.json: version 1.0.1", (c) => ({ ...c, "package.json": c["package.json"].replace("1.0.0", "1.0.1") })],
  ["package-lock.json yangilandi", (c) => ({ ...c, "package-lock.json": '{"lockfileVersion":3}' })],
];
const rows = events.map(([name, edit]) => {
  const out: Record<string, string | number> = { hodisa: name };
  for (const [label, df] of [["yaxshi", good], ["yomon", bad]] as const) {
    const cache = ops.docker.cache();
    ops.docker.build(df, base, { cache });
    const r = ops.docker.build(df, edit(base), { cache });
    out[label + ": miss"] = r.cacheMisses;
    out[label + ": vaqt"] = r.duration.toFixed(1) + "s";
  }
  return out;
});
ops.table(rows);
console.log("sovuq build (yaxshi):", ops.docker.build(good, base).duration.toFixed(1) + "s");
```

```text
 hodisa                       | yaxshi: miss | yaxshi: vaqt | yomon: miss | yomon: vaqt
------------------------------+--------------+--------------+-------------+-------------
 o'zgarish yo'q               | 0            | 0.2s         | 0           | 0.2s
 src/server.js tahrir         | 2            | 0.4s         | 3           | 3.1s
 README.md tahrir             | 0            | 0.2s         | 3           | 3.1s
 package.json: version 1.0.1  | 4            | 3.2s         | 3           | 3.1s
 package-lock.json yangilandi | 4            | 3.2s         | 3           | 3.1s
sovuq build (yaxshi): 5.8s
```

`src/server.js` tahriri: yaxshi tartibda 2 miss (`COPY src` va `RUN node`), `npm ci` cache'da; yomon tartibda 3 miss va `npm ci` ham ketadi, vaqt 0.4 s dan 3.1 s ga. `README.md`: yaxshi tartibda `src` va lock'ga tegmagani uchun 0 miss, yomon tartibda yana 3. `package.json` ning faqat `version` maydoni o'zgarishi ikkala tartibda ham `npm ci` ni qayta ishlatadi (yaxshi tartibda 4 miss): tartib bunga yordam bermaydi. `package-lock.json` yangilansa ham xuddi shunday: bu qonuniy invalidatsiya, dependencies o'zgardi.

### ARG joyi va --no-cache

```ops run
const mk = (argAt: "top" | "end") => `FROM node:22-alpine
${argAt === "top" ? "ARG GIT_SHA\n" : ""}WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
${argAt === "end" ? "ARG GIT_SHA\n" : ""}LABEL revision=$GIT_SHA
`;
const ctx: Record<string, any> = { "package.json": "{}", "package-lock.json": "{}", "src/server.js": "x" };
for (const at of ["top", "end"] as const) {
  const cache = ops.docker.cache();
  ops.docker.build(mk(at), ctx, { cache, buildArgs: { GIT_SHA: "a1b2c3" } });
  const r = ops.docker.build(mk(at), ctx, { cache, buildArgs: { GIT_SHA: "d4e5f6" } });
  console.log(`ARG ${at}: qadamlar`, r.steps.map((s) => (s.cached ? "H" : "M")).join(""), "miss:", r.cacheMisses, "label:", r.image.config.config.Labels.revision);
}
const cache = ops.docker.cache();
ops.docker.build(mk("end"), ctx, { cache });
console.log("--no-cache:", ops.docker.build(mk("end"), ctx, { cache, noCache: true }).cacheMisses, "miss");
```

```text
ARG top: qadamlar HHMM miss: 2 label: d4e5f6
ARG end: qadamlar HHHH miss: 0 label: d4e5f6
--no-cache: 4 miss
```

`ARG` yuqorida bo'lganda sha o'zgarsa `npm ci` va undan keyingi `COPY src` miss oladi, pastda bo'lganda hamma qadam `H` (cache), `LABEL` esa baribir yangi qiymatni oladi. `noCache: true` (`--no-cache`) hamma qadamni qayta bajaradi.

### Nega miss? Birinchi farqli qadamni topish

Real BuildKit "nega bu qadam miss oldi" deb aytmaydi, faqat qaysi qadam `CACHED` emasligini ko'rsatadi. Qoida shunday: **birinchi `CACHED` bo'lmagan qadam** sababchi, undan keyingilari zanjir tufayli ergashadi. Sababni topish uchun ikki build orasida shu qadamning kirishini solishtirish kerak: `COPY` uchun fayllar (`git diff`, `sha256sum`), `RUN` uchun ARG/ENV qiymatlari va buyruq satri. Laboratoriyada kalit funksiyasi shu ma'lumotni ushlab beradi, shuning uchun farqni avtomatik topamiz:

```ops run
const df = `FROM node:22-alpine
ARG GIT_SHA
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
`;
const ctx: Record<string, any> = { "package.json": "{}", "package-lock.json": "{}", "src/server.js": "console.log(1)\n" };
// Har build uchun kalit ma'lumotlarini yozib boruvchi cache
const record = () => { const log: any[] = []; const cache = ops.docker.cache({ key: (i: any) => { log.push(i); return ops.digest(ops.canonical(i)); } }); return { log, cache }; };
// Ikki build'dagi birinchi farqli qadam va farqli maydonlar
function whyMiss(a: any[], b: any[]) {
  for (let n = 0; n < Math.min(a.length, b.length); n++) {
    const fields = Object.keys(a[n]).filter((k) => ops.canonical(a[n][k] ?? null) !== ops.canonical(b[n][k] ?? null));
    if (fields.length) return `qadam ${n + 1} (${b[n].kind}): ${fields.join(", ")}`;
  }
  return "farq yo'q";
}
const first = record();
ops.docker.build(df, ctx, { cache: first.cache, buildArgs: { GIT_SHA: "a1" } });
const tests: [string, Record<string, any>, Record<string, string>][] = [
  ["src/server.js tahrir", { ...ctx, "src/server.js": "console.log(2)\n" }, { GIT_SHA: "a1" }],
  ["GIT_SHA o'zgardi", ctx, { GIT_SHA: "b2" }],
  ["package-lock.json o'zgardi", { ...ctx, "package-lock.json": '{"v":3}' }, { GIT_SHA: "a1" }],
];
for (const [name, c, args] of tests) {
  const second = record();
  ops.docker.build(df, c, { cache: second.cache, buildArgs: args });
  console.log(name.padEnd(28), "->", whyMiss(first.log, second.log));
}
```

```text
src/server.js tahrir         -> qadam 5 (COPY): checksum
GIT_SHA o'zgardi             -> qadam 4 (RUN): args
package-lock.json o'zgardi   -> qadam 3 (COPY): checksum
```

Uch hodisa uch xil maydonni o'zgartirdi: `COPY` da `checksum`, `RUN` da `args`, lock faylda yana `COPY` `checksum`. Bu yerda `GIT_SHA` ARG'i boshda turgani uchun `npm ci` qadami `args` bilan farqlandi: oldingi bo'limdagi tuzoq aynan shu. Haqiqiy loyihada farqni ko'rish uchun qadamning kirishlarini ko'rsatadigan asbob yo'q, shuning uchun amaliy yo'l: `--progress=plain` bilan birinchi miss qatorini topish va u yerda nima o'zgarganini `git diff` bilan ko'rish.

### Real Docker 29: zanjir va invalidatsiya

Endi shu mexanizm real BuildKit'da. Build konteynerlari bu muhitda tashqi registry'ga chiqolmaydi, shuning uchun 17-darsdagidek `npm ci` oldindan to'ldirilgan npm keshidan `--offline` ishlaydi (nomlangan context `npmcache`). Dockerfile (yaxshi tartib):

```dockerfile
# syntax=docker/dockerfile:1
FROM node:22-alpine
WORKDIR /srv/svc
COPY package.json package-lock.json ./
RUN --mount=type=bind,from=npmcache,target=/tmp/npmcache,rw npm ci --omit=dev --offline --cache /tmp/npmcache
COPY src ./src
RUN echo ok > BUILD_INFO
CMD ["node", "src/server.js"]
```

`--progress=plain` chiqishi uzun, shuning uchun har qadamning holatini ko'rsatadigan kichik `awk` yordamchisi (`steps.sh`) yozdik: `#N [stage-0 k/n] ...` qatorini `CACHED` yoki `DONE <vaqt>` bilan juftlaydi.

```bash
cat > steps.sh <<'SH'
#!/bin/sh
awk '/^#[0-9]+ \[(stage-0 )?[0-9]+\/[0-9]+\]/ {id=$1; l=$0; sub(/^#[0-9]+ \[(stage-0 )?/,"",l); lbl[id]=l; ord[++n]=id}
/^#[0-9]+ CACHED$/ {st[$1]="CACHED"}
/^#[0-9]+ DONE/ {st[$1]="DONE " $3}
END {for(i=1;i<=n;i++){ x=lbl[ord[i]]; split(x,q,"]"); s=q[1]; sub(/\/.*/,"",s); instr=substr(x,length(q[1])+3); gsub(/--mount=[^ ]+/,"--mount=...",instr); printf "%s [%s] %-10s %s\n", s, q[1], st[ord[i]], substr(instr,1,60)}}' | sort -n | uniq | cut -d' ' -f2-
SH
chmod +x steps.sh
bld() { s=$(date +%s.%N); docker build --build-context npmcache=/tmp/l17/npmcache --progress=plain "$@" . 2>&1 | ./steps.sh; printf 'jami: %.1fs\n' "$(echo "$(date +%s.%N) - $s" | bc)"; }
echo "--- 1: sovuq";                    bld -t l18-api
echo "--- 2: o'zgarishsiz";             bld -t l18-api
echo "--- 3: src/server.js tahrirlandi"; echo "// v2" >> src/server.js; bld -t l18-api
echo "--- 4: faqat mtime o'zgardi";     touch -d 2030-01-01 src/server.js; bld -t l18-api
echo "--- 5: package.json version 1.0.1"; sed -i 's/"version": "1.0.0"/"version": "1.0.1"/' package.json; bld -t l18-api
```

```text
--- 1: sovuq
[1/6] CACHED     FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6ae
[2/6] DONE 0.0s  WORKDIR /srv/svc
[3/6] DONE 0.0s  COPY package.json package-lock.json ./
[4/6] DONE 1.5s  RUN --mount=... npm ci --omit=dev --offline --cache /tmp/npm
[5/6] DONE 0.0s  COPY src ./src
[6/6] DONE 0.2s  RUN echo ok > BUILD_INFO
jami: 3.1s
--- 2: o'zgarishsiz
[1/6] DONE 0.0s  FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6ae
[2/6] CACHED     WORKDIR /srv/svc
[3/6] CACHED     COPY package.json package-lock.json ./
[4/6] CACHED     RUN --mount=... npm ci --omit=dev --offline --cache /tmp/npm
[5/6] CACHED     COPY src ./src
[6/6] CACHED     RUN echo ok > BUILD_INFO
jami: 0.7s
--- 3: src/server.js tahrirlandi
[1/6] DONE 0.0s  FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6ae
[2/6] CACHED     WORKDIR /srv/svc
[3/6] CACHED     COPY package.json package-lock.json ./
[4/6] CACHED     RUN --mount=... npm ci --omit=dev --offline --cache /tmp/npm
[5/6] DONE 0.0s  COPY src ./src
[6/6] DONE 0.2s  RUN echo ok > BUILD_INFO
jami: 0.9s
--- 4: faqat mtime o'zgardi
[1/6] DONE 0.0s  FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6ae
[2/6] CACHED     WORKDIR /srv/svc
[3/6] CACHED     COPY package.json package-lock.json ./
[4/6] CACHED     RUN --mount=... npm ci --omit=dev --offline --cache /tmp/npm
[5/6] CACHED     COPY src ./src
[6/6] CACHED     RUN echo ok > BUILD_INFO
jami: 0.7s
--- 5: package.json version 1.0.1
[1/6] DONE 0.0s  FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6ae
[2/6] CACHED     WORKDIR /srv/svc
[3/6] DONE 0.0s  COPY package.json package-lock.json ./
[4/6] DONE 1.3s  RUN --mount=... npm ci --omit=dev --offline --cache /tmp/npm
[5/6] DONE 0.0s  COPY src ./src
[6/6] DONE 0.2s  RUN echo ok > BUILD_INFO
jami: 3.0s
```

Natijalar:

1. Sovuq build: `FROM` base image'ning digest'ini aniqladi (`@sha256:...`), qolgan hamma qadam `DONE`; `npm ci` 1.5 s (oflayn keshdan; real registry'dan bu odatda ancha uzoq, bu yerda o'lchanmagan).
2. O'zgarishsiz: hamma qadam `CACHED`, jami 0.7 s (CLI va builder bilan aloqa).
3. `src/server.js` tahriri: `WORKDIR`, `COPY package*.json` va `npm ci` `CACHED`, `COPY src` va undan keyingi `RUN` qayta ishladi. Aynan shu yaxshi tartibning foydasi.
4. Faqat mtime: `touch -d 2030-01-01` mazmunni o'zgartirmadi, hamma qadam `CACHED`.
5. `package.json` da faqat `version`: `COPY package.json` va `npm ci` qayta ishladi (1.3 s), keyingilari ham.

`FROM` qatori ba'zan `DONE 0.0s` (metadata so'rovi), ba'zan `CACHED` bo'ladi: qadamning o'zi emas, base image digest'ini aniqlash. Endi README o'zgarishi, yaxshi va yomon tartibda (yomon Dockerfile: `COPY . .`, keyin `npm ci`):

```bash
echo "# ingest-api: telemetriya qabul qilish" > README.md
echo "--- yaxshi tartib (COPY src), README tahrirlandi"; bld -t l18-api
echo "--- yomon tartib (COPY . .), README tahrirlandi";  bld -f Dockerfile.bad -t l18-bad
```

```text
--- yaxshi tartib (COPY src), README tahrirlandi
[1/6] DONE 0.0s  FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6ae
[2/6] CACHED     WORKDIR /srv/svc
[3/6] CACHED     COPY package.json package-lock.json ./
[4/6] CACHED     RUN --mount=... npm ci --omit=dev --offline --cache /tmp/npm
[5/6] CACHED     COPY src ./src
[6/6] CACHED     RUN echo ok > BUILD_INFO
jami: 0.8s
--- yomon tartib (COPY . .), README tahrirlandi
[1/5] DONE 0.0s  FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6ae
[2/5] CACHED     WORKDIR /srv/svc-bad
[3/5] DONE 0.0s  COPY . .
[4/5] DONE 1.6s  RUN --mount=... npm ci --omit=dev --offline --cache /tmp/npm
[5/5] DONE 0.2s  RUN echo ok > BUILD_INFO
jami: 3.2s
```

Yaxshi tartibda README `COPY src` ga tegmaydi: hamma qadam `CACHED`. Yomon tartibda `COPY . .` README'ni ham oladi, `npm ci` va keyingi qadam qayta ishladi.

`RUN` faqat buyruq satri bo'yicha cache'lanishini ko'rsatamiz: `RUN date +%s > /built-at` va uni ikki marta, 2 soniya oraliq bilan yig'amiz (ikkinchi marta `--no-cache` bilan ham).

```bash
bld -f Dockerfile.stale -t l18-stale; docker run --rm l18-stale cat /built-at; sleep 2
bld -f Dockerfile.stale -t l18-stale; docker run --rm l18-stale cat /built-at
echo "--- --no-cache"; bld -f Dockerfile.stale --no-cache -t l18-stale; docker run --rm l18-stale cat /built-at
```

```text
[1/2] CACHED     FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6ae
[2/2] DONE 0.2s  RUN date +%s > /built-at
jami: 0.8s
1797391638
[1/2] DONE 0.0s  FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6ae
[2/2] CACHED     RUN date +%s > /built-at
jami: 0.3s
1797391638
--- --no-cache
[1/2] CACHED     FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6ae
[2/2] DONE 0.2s  RUN date +%s > /built-at
jami: 0.5s
1797391642
```

Ikkinchi build'da `RUN` `CACHED`, va fayldagi vaqt (unix epoch) o'zgarmadi: buyruq satri bir xil, natija keshdan. `--no-cache` bilan `RUN` qayta bajarildi va yangi qiymat chiqdi. Bu aynan `apt-get update` va `apk add` bilan sodir bo'ladigan holat, faqat vaqt o'rniga paket indeksi.

ARG joyi (`Dockerfile.argtop`: `ARG GIT_SHA` boshida, `Dockerfile.argend`: oxirida, ikkala holatda ham `LABEL revision=$GIT_SHA`):

```bash
for v in argtop argend; do for sha in a1b2c3 d4e5f6; do
  echo "--- $v: GIT_SHA=$sha"; bld -f Dockerfile.$v --build-arg GIT_SHA=$sha -t l18-$v
done; done
```

```text
--- argtop: GIT_SHA=a1b2c3
[1/5] CACHED     FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6ae
[2/5] DONE 0.0s  WORKDIR /srv/argtop3
[3/5] DONE 0.0s  COPY package.json package-lock.json ./
[4/5] DONE 1.4s  RUN --mount=... npm ci --omit=dev --offline --cache /tmp/npm
[5/5] DONE 0.0s  COPY src ./src
jami: 2.9s
--- argtop: GIT_SHA=d4e5f6
[1/5] DONE 0.0s  FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6ae
[2/5] CACHED     WORKDIR /srv/argtop3
[3/5] CACHED     COPY package.json package-lock.json ./
[4/5] DONE 1.3s  RUN --mount=... npm ci --omit=dev --offline --cache /tmp/npm
[5/5] DONE 0.0s  COPY src ./src
jami: 2.7s
--- argend: GIT_SHA=a1b2c3
[1/5] CACHED     FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6ae
[2/5] DONE 0.0s  WORKDIR /srv/argend3
[3/5] DONE 0.0s  COPY package.json package-lock.json ./
[4/5] DONE 1.7s  RUN --mount=... npm ci --omit=dev --offline --cache /tmp/npm
[5/5] DONE 0.0s  COPY src ./src
jami: 3.6s
--- argend: GIT_SHA=d4e5f6
[1/5] DONE 0.0s  FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6ae
[2/5] CACHED     WORKDIR /srv/argend3
[3/5] CACHED     COPY package.json package-lock.json ./
[4/5] CACHED     RUN --mount=... npm ci --omit=dev --offline --cache /tmp/npm
[5/5] CACHED     COPY src ./src
jami: 1.2s
```

`argtop` da sha o'zgargach `npm ci` yana 1.3 s ishladi (`WORKDIR` va `COPY package.json` esa `CACHED`: ARG faqat `RUN` muhitiga kiradi); `argend` da hamma `CACHED` va `LABEL` yangi sha bilan yozildi. Laboratoriya modeli aynan shu farqni ko'rsatdi.

### Tashqi cache: toza runner uchun

```bash
docker build --build-context npmcache=/tmp/l17/npmcache --cache-to type=local,dest=/tmp/l18/cache-out,mode=max -t l18-api .
du -sh /tmp/l18/cache-out; ls /tmp/l18/cache-out
docker build --build-context npmcache=/tmp/l17/npmcache --progress=plain --cache-from type=local,src=/tmp/l18/cache-out -t l18-api . 2>&1 | grep "importing cache"
```

```text
62M	/tmp/l18/cache-out
blobs
cache.lock
index.json
ingest
ingest-locks
oci-layout
#7 importing cache manifest from local:15246220782473620240
```

`type=local` cache'ni oddiy OCI layout katalogi sifatida yozdi (`index.json`, `blobs/`). 62 MB: `mode=max` base image layer'larini ham olgan. Keyingi build `--cache-from` bilan uni import qildi (`importing cache manifest`). CI'da shu katalog o'rniga `type=registry,ref=...` yoki `type=gha` ishlatiladi: runner o'chsa ham cache qoladi. Eslatma: bu muhitda lokal cache bu build'larni allaqachon bilgani uchun import qanchalik hit berganini alohida isbotlay olmaymiz; mexanizm import qatori va katalog tuzilishida ko'rindi.

### Mashq: cache kalit funksiyasi

`ops.docker.cache({ key })` ga o'zingizning funksiyangizni bering. Starter faqat `parent`, `kind` va `instruction` ni ishlatadi: fayl o'zgarsa ham cache'dan eski natija oladi.

```ops run
type KeyInfo = { parent: string; kind: string; instruction: string; args: Record<string, string>; env: string[]; checksum?: string; platform: string };

// Cache kaliti: bir xil kirish -> bir xil kalit, kirishdagi har muhim o'zgarish -> boshqa kalit.
function cacheKey(i: KeyInfo): string {
  // TODO: yetishmayotgan maydonlarni qo'shing
  return ops.digest(ops.canonical({ parent: i.parent, kind: i.kind, instruction: i.instruction }));
}

const df = `FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
RUN node src/check.js
`;
const ctx: Record<string, any> = { "package.json": "{}", "package-lock.json": "{}", "src/server.js": "console.log(1)\n", "src/check.js": "console.log('ok')\n" };
const cache = ops.docker.cache({ key: cacheKey });
ops.docker.build(df, ctx, { cache });
const r = ops.docker.build(df, { ...ctx, "src/server.js": "console.log(2)\n" }, { cache });
console.log("src o'zgardi:", r.steps.map((s) => (s.cached ? "H" : "M")).join(""), "(H cache, M miss; kutilgan HHHMM)");
```

```ops test
const pat = (r: any) => r.steps.map((s: any) => (s.cached ? "H" : "M")).join("");
const dfT = `FROM node:22-alpine
WORKDIR /srv
COPY package.json package-lock.json ./
RUN npm ci
COPY app ./app
RUN node app/main.js
`;
const ctxT: Record<string, any> = { "package.json": "{}", "package-lock.json": "{}", "app/main.js": "1" };
const fresh = () => ops.docker.cache({ key: cacheKey });
check("o'zgarishsiz qayta build: hamma qadam cache'dan", () => {
  const c = fresh(); ops.docker.build(dfT, ctxT, { cache: c });
  return ops.docker.build(dfT, ctxT, { cache: c }).cacheMisses === 0;
});
check("COPY manbasi o'zgarsa shu qadam va keyingilari qayta bajariladi, npm ci cache'da", () => {
  const c = fresh(); ops.docker.build(dfT, ctxT, { cache: c });
  return pat(ops.docker.build(dfT, { ...ctxT, "app/main.js": "2" }, { cache: c })) === "HHHMM";
});
check("package.json o'zgarsa npm ci va undan keyingilar qayta bajariladi", () => {
  const c = fresh(); ops.docker.build(dfT, ctxT, { cache: c });
  return pat(ops.docker.build(dfT, { ...ctxT, "package.json": '{"version":"2"}' }, { cache: c })) === "HMMMM";
});
check("oldingi RUN o'zgarsa, aynan bir xil keyingi COPY ham qayta bajariladi", () => {
  const c = fresh();
  ops.docker.build("FROM alpine:3.22\nRUN echo a > /x\nCOPY f.txt /f.txt\n", { "f.txt": "F" }, { cache: c });
  return pat(ops.docker.build("FROM alpine:3.22\nRUN echo b > /x\nCOPY f.txt /f.txt\n", { "f.txt": "F" }, { cache: c })) === "MM";
});
check("ARG va ENV qiymati RUN kalitiga kiradi", () => {
  const c = fresh(), d = fresh();
  const a = "FROM alpine:3.22\nARG V\nRUN echo $V > /v\n";
  ops.docker.build(a, {}, { cache: c, buildArgs: { V: "1" } });
  const argMiss = ops.docker.build(a, {}, { cache: c, buildArgs: { V: "2" } }).cacheMisses === 1;
  ops.docker.build("FROM alpine:3.22\nENV MODE=a\nRUN echo $MODE > /m\n", {}, { cache: d });
  const envMiss = ops.docker.build("FROM alpine:3.22\nENV MODE=b\nRUN echo $MODE > /m\n", {}, { cache: d }).cacheMisses === 1;
  return argMiss && envMiss;
});
check("arm64 build amd64 cache'ini ishlatmaydi", () => {
  const c = fresh(), d1 = "FROM alpine:3.22\nRUN echo hi > /x\n";
  ops.docker.build(d1, {}, { cache: c });
  return ops.docker.build(d1, {}, { cache: c, platform: "linux/arm64" }).cacheMisses === 1;
});
```

## Qachon qo'llamaslik kerak

- **Release build'da cache'ga ko'r-ko'rona ishonmang.** Production image'ni tarmoqdan o'qiydigan `RUN` (paket indeksi, `curl | sh`) lar bilan cache'dan yig'sangiz, eskirgan paketlar (va ularning zaifliklari) image'da qoladi. Haftalik yoki release oldidan `--pull --no-cache` (yoki cache'siz stage uchun `--no-cache-filter`) bilan toza build, versiyalarni buyruqqa qattiq yozish.
- **Hamma narsani cache qilishga urinmang.** Natijasi har safar boshqacha bo'lishi kerak bo'lgan qadam (build vaqti yoki commit sha'ni image'ga yozish) cache'ni buzadi: uni oxirgi qatlamga ko'chiring yoki ARG/label bilan bering.
- **Tashqi cache bepul emas.** `mode=max` registry'da gigabaytlarni egallaydi, import va export vaqti o'zi ham build vaqtini yeydi; kichik image'da `--cache-from` olish uchun ketadigan vaqt tejalgandan ko'p bo'lishi mumkin. O'lchang.
- **Cache poisoning va sirlar.** Cache layer'lari ham image layer'lari kabi: ichiga tushgan sir (`COPY .npmrc`, ARG orqali token) cache backend'ida ham, `docker history` da ham qoladi. Ulashiladigan cache'ga faqat ishonchli job'lar yozsin.
- **Cache'ni build'ning to'g'riligi isboti deb hisoblamang.** "Mening mashinamda `CACHED`" ko'pincha kerakli qadam bajarilmagan degani. Muhim build'larni vaqti-vaqti bilan cache'siz takrorlang.

## Production'da

- Build chiqishini `--progress=plain` bilan saqlang va `CACHED` ulushini kuzating: kodni o'zgartirgan oddiy PR'da `npm ci` va base qadamlar `CACHED` bo'lishi kerak. Bo'lmasa, qaysi qadam birinchi miss olganini toping: shu qatordan yuqorisi barqaror, quyisi buzilgan.
- Dockerfile tartibi: base, tizim paketlari, dependency manifest + lock, `npm ci`, manba, build, ARG/LABEL, CMD. O'zgaruvchan ARG (`GIT_SHA`, `BUILD_DATE`) eng oxirida.
- `COPY` ni toraytiring va `.dockerignore` yozing; `package.json` dagi `version` ni release'da oshirishdan voz keching yoki uni dependency qatlamidan ajrating.
- CI'da tashqi cache: `--cache-from` hamma branch uchun, `--cache-to` faqat default branch'da (cache bir joyga yozilganda oldingisi ustiga yoziladi, branch'lar to'qnashmasligi uchun alohida ref ishlating).
- Cache hajmini nazorat qiling: `docker buildx du` lokal cache'ni ko'rsatadi, BuildKit GC'i uni 48 soatdan beri ishlatilmagan qayta yaratiladigan yozuvlardan, 60 kundan eski yozuvlardan va hajm limitidan oshganda tozalaydi (hujjat standart siyosatni shunday tasvirlaydi). `docker builder prune` ni shared builder'da ehtiyotkorlik bilan ishlating.
- Xavfsizlik yangilanishlari uchun alohida jadval: base image digest'ini avtomatik yangilash (Dependabot yoki Renovate, 38-dars) cache'ni tabiiy ravishda buzadi.

## Xulosa

- Cache kaliti zanjir: ota kalit + instruksiya + (`COPY`/`ADD` uchun) fayl checksum'i + muhit + platforma. Bitta miss undan keyingi hamma qadamlarni buzadi.
- `COPY` checksum'i mazmun va metadata'dan, mtime'dan emas; `RUN` faqat buyruq satridan: tarmoqdan keladigan yangilanishlar kalitga kirmaydi, shuning uchun versiyalarni qattiq yozing yoki vaqti-vaqti bilan `--no-cache`.
- Tartib: kam o'zgaradiganlar yuqorida. `package.json` + lock, `npm ci`, keyin manba. `COPY . .` va yuqoridagi `ARG GIT_SHA` cache'ni o'ldiradi; real build'da README tahriri yaxshi tartibda 0 miss, yomonida `npm ci` ni qayta ishlatdi.
- `package.json` dagi `version` o'zgarishi ham `npm ci` ni qayta ishlatadi: release versiyasini oxirgi qatlamlarda bering.
- CI'dagi toza runner uchun tashqi cache (`--cache-to` va `--cache-from`, `registry`, `gha` yoki `local`; `mode=max` multi-stage uchun) kerak, aks holda cache hech qachon tushmaydi.
