---
n: 20
slug: buildkit
title: "BuildKit: parallel stage'lar, cache mount va secret mount"
summary: "BuildKit Docker'ning hozirgi builder'i: Dockerfile'ni LLB deb ataladigan content-addressable grafga aylantiradi, mustaqil stage'larni parallel bajaradi, keraksiz stage'larni o'tkazib yuboradi va context'dan faqat kerakli fayllarni oladi. Dars `RUN --mount` ning uch turini real Docker 29 da sinaydi: `type=secret` token'ni layer va `docker history` dan tashqarida saqlaydi (`ARG` bilan berilgan token esa tarixda va layer faylida qoladi), `type=cache` paket menejeri keshini builds orasida saqlaydi, lekin image'ga tushmaydi va `--cache-to` bilan eksport qilinmaydi, `type=bind` esa context'siz fayl o'qiydi. Laboratoriyada npm keshi mount'li va mount'siz solishtiriladi, parallel timeline ko'riladi, mashqda o'quvchi token oqayotgan Dockerfile'ni secret va cache mount bilan tuzatadi."
duration: 70
sources:
  - id: buildkit
    note: "BuildKit imkoniyatlari: LLB, frontend, unused stage'ni o'tkazish, parallel stage'lar, context'ni inkremental uzatish"
  - id: buildkit-repo
    note: "LLB content-addressable graf, frontend (`# syntax=`) tushunchasi, cache mount va secret mount manbasi"
  - id: docker-build-secrets
    note: "Secret mount, `--secret id=...,src=...` va `env=`, `target`, SSH mount; ARG va ENV secret uchun yaroqsizligi"
  - id: docker-cache-optimize
    note: "Cache mount: paket keshini builds orasida saqlash, bind mount, qatlam tartibi"
quiz:
  - q: "Jamoa private npm paketi uchun `ARG NPM_TOKEN` oldi, `RUN echo \"//registry.npmjs.org/:_authToken=$NPM_TOKEN\" > /root/.npmrc` yozdi, `npm ci` dan keyin esa alohida `RUN rm /root/.npmrc` qildi. Konteynerda `/root/.npmrc` yo'q. Token xavfsizmi?"
    options:
      - "Ha, fayl o'chirilgan, demak token image'da yo'q"
      - "Yo'q: token `docker history --no-trunc` da (`ARG NPM_TOKEN=...` va `RUN |1 NPM_TOKEN=...` qatorlarida) ko'rinadi, `.npmrc` yozilgan layer'ning o'zida esa fayl hamon bor, `rm` faqat keyingi layer'da whiteout qo'shadi"
      - "Ha, chunki `ARG` qiymati faqat build vaqtida bor va hech qayerga yozilmaydi"
      - "Faqat `docker save` bilan olingan arxivda ko'rinadi, registry'ga yuborilganda yo'qoladi"
    answer: 1
    explain: "Layer o'zgarmas: keyingi qadam faylni o'chira olmaydi, faqat uni yashiruvchi whiteout yozadi. Real tekshiruvda `docker save` dan ochilgan layer ichida `/root/.npmrc` token bilan topildi, `docker history --no-trunc` esa token'ni uch joyda ko'rsatdi. Registry'ga yuborilgan image ham aynan shu layer'larni olib yuradi."
  - q: "`RUN --mount=type=cache,target=/root/.npm npm ci` ishlatildi. Yig'ilgan image'da va `docker build --cache-to type=registry,...,mode=max` bilan eksport qilingan cache'da `/root/.npm` mazmuni bormi?"
    options:
      - "Image'da bor, tashqi cache'da yo'q"
      - "Image'da yo'q, tashqi cache'da bor"
      - "Ikkalasida ham bor, chunki `mode=max` hamma narsani saqlaydi"
      - "Ikkalasida ham yo'q: cache mount builder'ning lokal storage'ida yashaydi, layer'ga ham, eksport qilingan cache'ga ham tushmaydi"
    answer: 3
    explain: "Dockerfile reference'da yozilgan: cache mount'lar builder'ning lokal storage'ida saqlanadi, `--cache-to` bilan eksport qilingan cache'ga kirmaydi va `--cache-from` ularni tiklamaydi. Real build'da bu mount image hajmiga ta'sir qilmadi: 21 MB yozgan RUN layer'i 4.1 kB bo'lib qoldi."
  - q: "Ikki mustaqil stage (`a` va `b`) har biri `RUN sleep 3` bajaradi, uchinchi stage `sleep 30` bajaradi, lekin yakuniy stage unga hech bog'lanmagan. Yakuniy stage ikkala birinchisidan `COPY --from` qiladi. BuildKit bilan build qancha vaqt oladi?"
    options:
      - "Qariyb 4 soniya: `a` va `b` parallel ishlaydi, `sleep 30` stage'i umuman bajarilmaydi (real o'lchov: devor soati 4.1 s, qadamlar yig'indisi 6.4 s)"
      - "33 soniya, hamma stage ketma-ket"
      - "36 soniya, hamma stage'lar bajariladi, natijasi tashlanadi"
      - "6 soniya: parallel yo'q, lekin unused stage o'tkaziladi"
    answer: 0
    explain: "BuildKit LLB grafini yakuniy stage'dan orqaga qarab quradi: `unused` ga yo'l yo'q, shuning uchun u bajarilmaydi (build chiqishida qatorlari ham yo'q). `a` va `b` bir-biriga bog'liq emas, ular bir vaqtda ishlaydi: har biri 3.2 s, devor soati 4.1 s."
  - q: "Cache mount ishlatilgan `RUN` qatoridagi `ARG REV` qiymati o'zgardi. Nima bo'ladi?"
    options:
      - "`RUN` cache'dan olinadi, chunki mount'ning mazmuni o'zgarmagan"
      - "`RUN` va mount mazmuni ikkalasi ham tozalanadi"
      - "Layer cache kaliti o'zgargani uchun `RUN` qayta bajariladi, lekin cache mount mazmuni saqlanib qoladi: real tajribada hisoblagich 1, 2, 3 bo'lib o'sdi"
      - "Build xato bilan to'xtaydi, chunki mount mazmuni eskirgan"
    answer: 2
    explain: "Layer cache (18-dars) va cache mount ikki alohida mexanizm. Instruksiya yoki ARG o'zgarsa layer qayta quriladi, ichida esa avvalgi build'lardan qolgan mount fayllari tayyor turadi: shuning uchun faqat yangi paketlar yuklanadi. Hujjat: build har qanday mount mazmuni bilan ishlashi kerak, chunki GC uni tozalab yuborishi mumkin."
  - q: "Secret mount (`RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci`) bilan yig'ilgan image'dan keyingi `RUN ls /root/.npmrc` qatori nima chiqaradi va nega?"
    options:
      - "Fayl bor, chunki mount yo'li layer fayl tizimida qoladi"
      - "Fayl bor, lekin bo'sh: faqat nomi qoladi"
      - "Build xato bilan to'xtaydi, secret ishlatilgan stage'da boshqa RUN yozib bo'lmaydi"
      - "`No such file or directory`: secret faqat shu bitta `RUN` davomida mount qilinadi va uning layer'iga yozilmaydi"
    answer: 3
    explain: "Secret mount faylni build konteyneriga vaqtincha qo'yadi: u layer'ga, `docker history` ga va cache kalitiga kirmaydi. Keyingi `RUN` da yo'li ham, `/run/secrets` katalogi ham yo'q (real chiqish: `ls: /root/.npmrc: No such file or directory`)."
  - q: "CI'da har job yangi runner'da (yangi builder, bo'sh lokal storage) ishlaydi va `--cache-from/--cache-to` registry cache'i sozlangan. Dockerfile'da `RUN --mount=type=cache,target=/root/.npm npm ci` bor. CI'da `npm ci` nima uchun baribir har safar to'liq yuklaydi?"
    options:
      - "`mode=max` yetarli emas, `mode=inline` kerak"
      - "Cache mount mazmuni eksport qilinadigan cache'ga kirmaydi; yangi builder'da mount bo'sh boshlanadi. Layer cache (`package.json` o'zgarmasa `npm ci` `CACHED`) ishlaydi, lekin layer qayta qurilsa ham mount foyda bermaydi"
      - "`npm ci` cache mount bilan ishlamaydi, faqat `npm install` ishlaydi"
      - "`sharing=locked` yo'qligi sababli"
    answer: 1
    explain: "Layer cache va cache mount bir-birini almashtirmaydi. Tashqi cache layer'larni olib keladi, mount esa lokal. CI'da foyda ko'pincha layer cache'dan keladi; mount'ni CI'ga ko'chirish uchun alohida usullar kerak (masalan, runner'ning doimiy storage'i yoki GitHub Actions'dagi maxsus qadam)."
  - q: "Dockerfile'ning birinchi qatori `# syntax=docker/dockerfile:1` nima qiladi?"
    options:
      - "Docker Engine versiyasini tekshiradi va eskirgan bo'lsa to'xtatadi"
      - "Dockerfile frontend'ini alohida image sifatida tortib oladi va shu frontend LLB'ga aylantiradi; shu tufayli `--mount` kabi yangi sintaksis Docker'ni yangilamasdan ishlaydi"
      - "Base image'ni belgilaydi"
      - "BuildKit'ni majburan yoqadi, aks holda eski builder ishlaydi"
    answer: 1
    explain: "Frontend: inson tushunadigan formatni (Dockerfile) LLB ga aylantiruvchi komponent, u image sifatida tarqatiladi. Real build chiqishida `resolve image config for docker-image://docker.io/docker/dockerfile:1` qatori shuni ko'rsatdi. Qatorsiz ham BuildKit ishlaydi, lekin frontend daemon bilan birga kelgan versiyada qoladi."
task:
  title: "Token oqayotgan Dockerfile'ni secret va cache mount bilan tuzatish"
  prompt: |
    `makeDockerfile()` Dockerfile matnini qaytarsin. Starter xavfli: private registry tokeni `ARG NPM_TOKEN` orqali kiradi, `/root/.npmrc` ga yoziladi va keyingi `RUN` da o'chiriladi; npm keshi esa image layer'ida qoladi. Tuzating:

    - token `ARG` bo'lmasin: `npmrc` id'li secret mount `/root/.npmrc` ga ulansin;
    - npm keshi `RUN --mount=type=cache,target=/root/.npm` ga ko'chsin;
    - `npm ci` va secret bitta `RUN` ichida bo'lsin, `rm` kerak emas;
    - `COPY package.json package-lock.json ./` `npm ci` dan oldin turishi saqlansin.

    Testlar Dockerfile'ni token bilan yig'adi (`buildArgs` ham, `secrets` ham beriladi) va `docker history` hamda layer fayllarida token yo'qligini, image'da `/root/.npm` yo'qligini, yangi paket qo'shilganda ikkinchi `npm ci` tezroq ekanini va `node_modules` yig'ilganini tekshiradi.
  lang: ts
  starter: |
    // Dockerfile matnini qaytaring
    function makeDockerfile(): string {
      // TODO: token ARG emas, secret mount; npm keshi cache mount
      return `FROM node:22-alpine
    ARG NPM_TOKEN
    WORKDIR /app
    COPY package.json package-lock.json ./
    RUN echo "//registry.npmjs.org/:_authToken=$NPM_TOKEN" > /root/.npmrc
    RUN npm ci
    RUN rm /root/.npmrc
    `;
    }

    const TOKEN = "npm_SECRET123456789";
    const files: Record<string, any> = {
      "package.json": JSON.stringify({ name: "gps-api", version: "1.0.0", dependencies: { fastify: "^5.2.0", pg: "^8.13.0" } }),
      "package-lock.json": "{}",
    };
    const r = ops.docker.build(makeDockerfile(), files, { buildArgs: { NPM_TOKEN: TOKEN }, secrets: { npmrc: `//registry.npmjs.org/:_authToken=${TOKEN}` } });
    const history = (r.image.config.history as any[]).map((h) => h.created_by).join("\n");
    const inLayers = r.layers.some((l: any) => (l.files ?? []).some((f: any) => String(f.content ?? "").includes(TOKEN)));
    console.log("tarixda token:", history.includes(TOKEN), "| layer faylida token:", inLayers, "| /root/.npm image'da:", r.fs.has("/root/.npm"));
  solution: |
    // Dockerfile matnini qaytaring
    function makeDockerfile(): string {
      return `# syntax=docker/dockerfile:1
    FROM node:22-alpine
    WORKDIR /app
    COPY package.json package-lock.json ./
    RUN --mount=type=secret,id=npmrc,target=/root/.npmrc \\
        --mount=type=cache,target=/root/.npm \\
        npm ci
    `;
    }

    const TOKEN = "npm_SECRET123456789";
    const files: Record<string, any> = {
      "package.json": JSON.stringify({ name: "gps-api", version: "1.0.0", dependencies: { fastify: "^5.2.0", pg: "^8.13.0" } }),
      "package-lock.json": "{}",
    };
    const r = ops.docker.build(makeDockerfile(), files, { buildArgs: { NPM_TOKEN: TOKEN }, secrets: { npmrc: `//registry.npmjs.org/:_authToken=${TOKEN}` } });
    const history = (r.image.config.history as any[]).map((h) => h.created_by).join("\n");
    const inLayers = r.layers.some((l: any) => (l.files ?? []).some((f: any) => String(f.content ?? "").includes(TOKEN)));
    console.log("tarixda token:", history.includes(TOKEN), "| layer faylida token:", inLayers, "| /root/.npm image'da:", r.fs.has("/root/.npm"));
  solutionNotes: |
    - `--mount=type=secret,id=npmrc,target=/root/.npmrc` faylni faqat shu `RUN` davomida build konteyneriga qo'yadi. U layer'ga, `docker history` ga va cache kalitiga kirmaydi, shuning uchun `ARG NPM_TOKEN` va `rm` kerak emas.
    - `--mount=type=cache,target=/root/.npm` npm keshini builds orasida saqlaydi: `package.json` o'zgarib `npm ci` qayta ishlasa ham faqat yangi paketlar yuklanadi. Kesh image layer'iga tushmaydi, hajm kamayadi.
    - Ikkala mount bitta `RUN` ga yoziladi; ketma-ket `\` bilan bo'lingan `--mount` flaglari bitta instruksiya. `# syntax=docker/dockerfile:1` yangi frontend sintaksisini kafolatlaydi.
    - `COPY package.json package-lock.json ./` oldingidek `RUN` dan oldin: manba kodi o'zgarganda `npm ci` layer cache'dan olinadi (18-dars). Cache mount faqat layer qayta qurilganda yordam beradi.
  checklist:
    - "Token `ARG` yoki `ENV` orqali kirmaydi, `--mount=type=secret` ishlatiladi"
    - "`docker history` va layer fayllarida token yo'q"
    - "npm keshi `--mount=type=cache` da, image'da `/root/.npm` yo'q"
    - "Yangi paket qo'shilganda ikkinchi `npm ci` birinchisidan tezroq"
    - "`COPY package*.json` `npm ci` dan oldin turibdi"
---

## Muammo

`gps-api` servisi private npm paketidan foydalanadi, shuning uchun `npm ci` registry tokenini talab qiladi. Birinchi Dockerfile oddiy: `ARG NPM_TOKEN`, `.npmrc` yoziladi, `npm ci`, `.npmrc` o'chiriladi. Konteynerga kirib qarasangiz, `/root/.npmrc` yo'q: hammasi toza ko'rinadi. Aslida token image'ning ikki joyida turibdi: `docker history --no-trunc` chiqishida va `.npmrc` yozilgan layer'ning ichida (bu darsda ikkalasi ham real build'da ko'rsatiladi).

Ikkinchi muammo vaqt. `package.json` ga bitta paket qo'shildi, `npm ci` layer'i qayta ishladi va hamma paketlarni noldan yuklab oldi, garchi 99 tasi o'zgarmagan bo'lsa ham. Layer cache (18-dars) butun `RUN` ni almashtiradi yoki qoldiradi, "qisman qayta ishlatish" yo'q.

Uchinchi muammo: ikki mustaqil bosqich (masalan, `deps` va `build`) ketma-ket bajarilsa, vaqt ikki baravar. Bularning hammasini BuildKit hal qiladi, lekin uning imkoniyatlarini ishlatish uchun Dockerfile'da bir nechta yangi sintaksis kerak: `# syntax=` qatori va `RUN --mount`.

## Asosiy g'oya

**BuildKit** (moby/buildkit loyihasi) Docker Engine'da va Docker Desktop'da standart builder. U Dockerfile'ni to'g'ridan-to'g'ri bajarmaydi. Ish ikki qismga bo'lingan:

- **Frontend** inson yoziladigan formatni (Dockerfile) **LLB** (Low-Level Build) ga aylantiradi. Frontend alohida image sifatida tarqatiladi: `# syntax=docker/dockerfile:1` qatori BuildKit'ga "shu frontend image'ni ol" deydi.
- **LLB** content-addressable bog'liqlik grafi: har tugun (vertex) o'z kirishlari va amalining checksum'i bilan aniqlanadi. Bajarish va cache butunlay shu graf ustida: eski builder'dagi "image'larni taqqoslash" evristikasi yo'q.

```mermaid
flowchart LR
  DF["Dockerfile<br/># syntax=docker/dockerfile:1"] --> FE["frontend<br/>(image)"]
  FE --> LLB["LLB grafi<br/>content-addressable"]
  LLB --> SOLVER["graf yechuvchi<br/>parallel, unused'ni tashlash"]
  SOLVER --> EX["executor<br/>RUN mount'lar bilan"]
  EX --> OUT["image / cache"]
  CTX["context<br/>faqat kerakli fayllar"] --> SOLVER
  SEC["--secret"] -. "mount, layer'siz" .-> EX
```

Graf yechuvchi shu grafni to'liq biladi, shuning uchun BuildKit hujjatida sanalgan imkoniyatlar keladi: unused stage'larni aniqlab o'tkazib yuborish, mustaqil stage'larni parallel qurish, build'lar orasida context'ning faqat o'zgargan fayllarini uzatish, ishlatilmagan fayllarni umuman uzatmaslik, cache'ni ustuvorlik bo'yicha tozalash.

`RUN --mount` esa BuildKit'ning Dockerfile frontend'idagi qo'shimchasi: `RUN` davomida konteynerga vaqtincha fayl tizimi qo'shish. Bu darsda uch tur: **secret** (sirni layer'siz berish), **cache** (builds orasida saqlanadigan katalog), **bind** (context'dagi yoki boshqa stage'dagi fayllarni nusxalamasdan o'qish).

## Chuqurroq: BuildKit ichida

### Frontend va `# syntax=`

Dockerfile'ning birinchi qatori `# syntax=docker/dockerfile:1` bo'lsa, BuildKit shu nomli frontend image'ni registry'dan oladi (digest bilan qotiradi) va Dockerfile'ni o'sha frontend bilan o'qiydi. Foydasi: `--mount`, `COPY --link` kabi yangi sintaksis Docker Engine versiyasiga bog'liq bo'lmaydi: frontend image yangilanadi, daemon emas. Aksi: build birinchi marta frontend image'ni tortadi, ya'ni registry'ga chiqish kerak (yopiq tarmoqda image'ni oldindan mirror qiling). Frontend `:1` tag'i mutable, qat'iy takrorlanuvchanlik kerak bo'lsa digest yoki aniq versiya bilan qotirish mumkin.

### Parallel va unused stage

LLB grafida har `FROM` ... `AS` stage'i alohida novda. Bir-biriga bog'liq bo'lmagan novdalar bir vaqtda ishlaydi. Yakuniy stage'dan orqaga qarab yetib bo'lmaydigan novdalar umuman bajarilmaydi (19-darsdagi `test` stage'i shunday o'tkazib yuborilgan). Graf content-addressable bo'lgani uchun ikki stage'ning bir xil kirishli va bir xil buyruqli qadamlari bitta vertex'ga birlashadi: real tajribada ikkita bir xil `FROM alpine / RUN sleep 2 && echo X > /x` stage'idan faqat bittasi bajarildi.

### Context'ni uzatish

Eski builder `docker build .` da context'ning hammasini daemon'ga yuborar edi. BuildKit faylni `COPY` talab qilganda oladi va keyingi build'larda faqat o'zgarganini uzatadi. Bu dars oxiridagi real tajribada ko'rsatiladi. `.dockerignore` (17-dars) baribir kerak: uzatish hajmini emas, **cache kalitini** ham himoya qiladi (keraksiz fayl o'zgarishi `COPY .` ni buzmasligi uchun).

### `--mount=type=secret`

Secret mount sirni build mijozidan (`docker build --secret id=npmrc,src=...`) olib, `RUN` davomida konteynerga fayl sifatida qo'yadi. Standart yo'l `/run/secrets/<id>`, `target=` bilan o'zgartiriladi, `env=` bilan esa muhit o'zgaruvchisiga aylantiriladi (hujjatdagi misol). Manba fayl yoki muhit o'zgaruvchisi: `--secret id=API_TOKEN` o'zgaruvchini `/run/secrets/API_TOKEN` ga bog'laydi.

Muhim xossalar:

- sir **layer'ga yozilmaydi**: RUN tugagach mount olib tashlanadi;
- `docker history` da ko'rinmaydi: `RUN` qatorida faqat mount flagi bor, qiymat yo'q;
- sir **cache kalitiga kirmaydi**: token almashsa ham `RUN` `CACHED` bo'lib qolaveradi. Bu qulay, lekin ehtiyot bo'ling: token o'zgarib natija o'zgarishi kerak bo'lsa (masalan, boshqa registry), cache eskirgan natijani beradi.

Hujjat aniq aytadi: build argument va environment variable sirlar uchun yaroqsiz, chunki ular oxirgi image'da qoladi. Sir kerak bo'lsa secret mount yoki SSH mount ishlatiladi.

### `--mount=type=ssh` va bind

SSH mount SSH agent soketini build konteyneriga uzatadi (`docker build --ssh default`): private git repozitoriydan bog'liqlik yuklash uchun, kalitni image'ga qo'ymasdan. `type=bind` esa context'dagi (yoki `from=` bilan boshqa stage'dagi yoki nomlangan context'dagi) faylni `COPY`siz o'qiydi: standart bo'yicha faqat o'qish uchun, layer qo'shmaydi. Bu darsning real build'larida sandbox cheklovi tufayli oflayn npm keshi aynan shunday berilgan (`from=npmcache`).

### `--mount=type=cache`

Cache mount builder'ning lokal storage'idagi doimiy katalog. Parametrlar (Dockerfile reference):

| Parametr | Ma'nosi |
| --- | --- |
| `target` | mount yo'li (`/root/.npm`, `/var/cache/apt`, `/root/.cache/go-build`) |
| `id` | alohida keshlarni ajratish (standart: `target` qiymati) |
| `sharing` | `shared` (parallel yozuvchilar, standart), `private`, `locked` (kutadi; `apt` uchun kerak) |
| `uid`, `gid`, `mode` | yangi katalog egasi va huquqi (non-root build uchun) |
| `from`, `source` | boshlang'ich mazmun, boshqa stage yoki image'dan |
| `ro` | faqat o'qish |

Uchta qoida:

1. **Layer cache bilan aralashtirmang.** `RUN` ning layer cache kaliti (18-dars) odatdagidek: buyruq, ARG yoki ota qadam o'zgarsa `RUN` qayta ishlaydi. Cache mount esa qayta ishlayotgan `RUN` ichida tayyor kesh beradi: `npm` faqat yangi paketlarni yuklaydi.
2. **Faqat tezlik uchun.** Build mount bo'sh bo'lsa ham to'g'ri ishlashi kerak: GC mount'ni tozalashi, boshqa build uni o'zgartirishi mumkin.
3. **Lokal.** Mount mazmuni `--cache-to` bilan eksport qilinmaydi va `--cache-from` uni tiklamaydi. Yangi runner'da mount bo'sh boshlanadi.

Layer'ga tushmagani uchun mount katalogidagi hamma narsa image hajmiga kirmaydi: eski usulda `npm cache clean --force` yoki `rm -rf /root/.npm` qatorlari kerak edi.

### `--progress` va buildx

`docker build` hozir buildx'ning `build` buyrug'iga yo'naltirilgan. `--progress=plain` har qadamni to'liq matn sifatida chiqaradi (bu darsdagi chiqishlar shunday olingan), standart `auto` esa terminalda jonli ko'rinish beradi. `docker buildx inspect` builder'ning drayveri va BuildKit versiyasini ko'rsatadi: bu muhitda `docker` drayveri va BuildKit v0.34.2. Docker drayveri `--cache-to type=registry` ni faqat containerd image store bilan qo'llaydi (18-dars); boshqa drayverlar (`docker-container`) tashqi cache'ni to'liq qo'llaydi.

## Misol: secret, cache mount va parallel build

### Laboratoriya

Laboratoriya modeli BuildKit'ning shu uch xususiyatini ko'rsatadi. Birinchi blok bir xil `npm ci` ni ikki usulda yig'adi: `ARG NPM_TOKEN` + `.npmrc` yozish (alohida `RUN` lar, oddiy xato) va `--mount=type=secret`.

```ops run
const ctx: Record<string, any> = {
  "package.json": JSON.stringify({ name: "gps-api", version: "1.0.0", dependencies: { fastify: "^5.2.0", pg: "^8.13.0" }, devDependencies: { typescript: "^5.7.0" } }),
  "package-lock.json": "{}",
};
const TOKEN = "npm_SECRET123456789";
const bad = `FROM node:22-alpine
ARG NPM_TOKEN
WORKDIR /app
COPY package.json package-lock.json ./
RUN echo "//registry.npmjs.org/:_authToken=$NPM_TOKEN" > /root/.npmrc
RUN npm ci
RUN rm /root/.npmrc
`;
const good = `# syntax=docker/dockerfile:1
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci
`;
const a = ops.docker.build(bad, ctx, { buildArgs: { NPM_TOKEN: TOKEN } });
const b = ops.docker.build(good, ctx, { secrets: { npmrc: `//registry.npmjs.org/:_authToken=${TOKEN}` } });
const hist = (r: any) => (r.image.config.history as any[]).map((h) => h.created_by).join("\n");
const inLayers = (r: any) => r.layers.some((l: any) => (l.files ?? []).some((f: any) => String(f.content ?? "").includes(TOKEN)));
ops.table([
  { variant: "ARG + echo > .npmrc", "tarixda token": hist(a).includes(TOKEN) ? "BOR" : "yo'q", "layer faylida token": inLayers(a) ? "BOR" : "yo'q", "image fs'da .npmrc": a.fs.has("/root/.npmrc") ? "bor" : "yo'q" },
  { variant: "--mount=type=secret", "tarixda token": hist(b).includes(TOKEN) ? "BOR" : "yo'q", "layer faylida token": inLayers(b) ? "BOR" : "yo'q", "image fs'da .npmrc": b.fs.has("/root/.npmrc") ? "bor" : "yo'q" },
]);
```

```text
 variant             | tarixda token | layer faylida token | image fs'da .npmrc
---------------------+---------------+---------------------+--------------------
 ARG + echo > .npmrc | BOR           | BOR                 | yo'q
 --mount=type=secret | yo'q          | yo'q                | yo'q
```

Birinchi qatordagi uchinchi ustun muhim: image'ning yakuniy fayl tizimida `.npmrc` yo'q (konteynerga kirgan odam uni ko'rmaydi), lekin tokenli layer'ning o'zi image tarkibida va tarixda. Ikkinchi qatorda hech qayerda yo'q. Ikkinchi blok npm keshi: `package.json` ga `zod` qo'shilganda ikkinchi `npm ci` mount bilan va mount'siz qancha vaqt oladi.

```ops run
const base = { name: "gps-api", version: "1.0.0", devDependencies: { typescript: "^5.7.0" } };
const ctx1: Record<string, any> = { "package.json": JSON.stringify({ ...base, dependencies: { fastify: "^5.2.0", pg: "^8.13.0" } }), "package-lock.json": "{}" };
const ctx2: Record<string, any> = { "package.json": JSON.stringify({ ...base, dependencies: { fastify: "^5.2.0", pg: "^8.13.0", zod: "^3.24.0" } }), "package-lock.json": "{}" };
const plain = `FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
`;
const mounted = plain.replace("RUN npm ci", "RUN --mount=type=cache,target=/root/.npm npm ci");
const rows = [["mount'siz", plain], ["cache mount", mounted]].map(([name, df]) => {
  const cache = ops.docker.cache();
  const a = ops.docker.build(df, ctx1, { cache });
  const b = ops.docker.build(df, ctx2, { cache });
  const npm = (r: any) => r.steps.at(-1);
  return {
    variant: name,
    "1-build npm ci": npm(a).duration.toFixed(1) + "s",
    "paket qo'shilgach": npm(b).duration.toFixed(1) + "s",
    image: ops.bytesHuman(b.size),
    "/root/.npm image'da": b.fs.has("/root/.npm") ? "bor" : "yo'q",
  };
});
ops.table(rows);
```

```text
 variant     | 1-build npm ci | paket qo'shilgach | image   | /root/.npm image'da
-------------+----------------+-------------------+---------+---------------------
 mount'siz   | 4.2s           | 4.5s              | 212.2Mi | bor
 cache mount | 4.2s           | 1.7s              | 202.4Mi | yo'q
```

Birinchi build ikkala variantda bir xil (kesh bo'sh). `package.json` o'zgargach ikkala variantda `npm ci` layer'i qayta ishlaydi (cache miss), lekin mount'li variantda kesh issiq: yangi paketlar yuklanadi, qolganlari lokal keshdan olinadi. Mount'siz variantda yana hammasi yuklanadi va `/root/.npm` image ichida qoladi. Laboratoriya vaqti model hisobi (tarmoq tezligi model parametri), real o'lchovlar quyida. Uchinchi blok parallel build.

```ops run
const par = `FROM alpine:3.22 AS a
RUN sleep 3 && echo A > /a
FROM alpine:3.22 AS b
RUN sleep 3 && echo B > /b
FROM alpine:3.22 AS unused
RUN sleep 30
FROM alpine:3.22
COPY --from=a /a /a
COPY --from=b /b /b
`;
const p = ops.docker.build(par, {});
const sum = p.steps.reduce((s: number, x: any) => s + (x.cached ? 0 : x.duration), 0);
console.log("qadamlar yig'indisi:", sum.toFixed(1) + "s", "| devor soati:", p.duration.toFixed(1) + "s");
console.log(p.stages.map((s: any) => `${s.name}:${s.built ? "qurildi" : "o'tkazildi"}`).join(" "));
p.timeline();
```

```text
qadamlar yig'indisi: 6.4s | devor soati: 4.0s
a:qurildi b:qurildi unused:o'tkazildi stage-3:qurildi
[a 2/2] RUN sleep 3 && echo A > /a     |        ################################ 3.15s
[b 2/2] RUN sleep 3 && echo B > /b     |      ################################ 3.15s
[stage-3 2/3] COPY --from=a /a /a      |                                       # 0.03s
[stage-3 3/3] COPY --from=b /b /b      |                                        # 0.03s
```

`a` va `b` deyarli bir xil vaqt oralig'ida (timeline'da ustma-ust) ishlaydi, `unused` stage'ning 30 soniyasi umuman yo'q va devor soati qadamlar yig'indisidan kichik. Hozir shu uch xususiyatni real Docker 29 da tekshiramiz.

### Real Docker 29

Muhit: Docker 29.9.3, buildx v0.39.0, BuildKit v0.34.2, `docker` drayveri, containerd image store. Sandbox build konteynerlari internetga chiqolmaydi (npm registry yo'q), shuning uchun token va kesh mexanikasi sinovlarida npm o'rniga fayl tekshiruvi va hisoblagich ishlatiladi: bu mount'larning o'zini isbotlaydi, registry'ni emas.

Avval versiyalar va frontend:

```bash
docker buildx version
docker buildx inspect | grep -E '^(Driver|BuildKit version)'
docker build --no-cache --progress=plain -f Dockerfile.good --secret id=npmrc,src=npmrc.txt -t l20-good . 2>&1 \
  | grep -E 'resolve image config|^#[0-9]+ docker-image' | cut -c1-110
```

```text
github.com/docker/buildx v0.39.0 360040a78d6113dc84e5d4dcdf0f438e1be7a41f
Driver:        docker
BuildKit version: v0.34.2
#2 resolve image config for docker-image://docker.io/docker/dockerfile:1
#3 docker-image://docker.io/docker/dockerfile:1@sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe58
```

Frontend image `docker/dockerfile:1` build boshida ochilib, digest'ga qotirilgan. Endi token. Ikki Dockerfile:

```dockerfile
# Dockerfile.bad
FROM node:22-alpine
ARG NPM_TOKEN
WORKDIR /app
RUN echo "//registry.npmjs.org/:_authToken=${NPM_TOKEN}" > /root/.npmrc \
 && echo "npmrc yozildi: $(wc -c < /root/.npmrc) bayt"
RUN rm /root/.npmrc
```

```dockerfile
# Dockerfile.good
# syntax=docker/dockerfile:1
FROM node:22-alpine
WORKDIR /app
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc \
    echo "npmrc ko'rindi: $(wc -c < /root/.npmrc) bayt"
RUN ls /root/.npmrc /run/secrets 2>&1 | head -2; echo "tugadi"
```

Tekshiruv skripti: ikkala image'ni yig'adi, tarixdagi token qatorlarini sanaydi, ishlayotgan konteynerda faylni qidiradi, `docker save` dan har layer'ni ochib token'ni `grep` qiladi:

```bash
T=npm_SECRET123456789
docker build -f Dockerfile.bad  --build-arg NPM_TOKEN=$T -t l20-bad  . >/dev/null 2>&1
docker build -f Dockerfile.good --secret id=npmrc,src=/tmp/l20/npmrc.txt -t l20-good . >/dev/null 2>&1
for img in l20-bad l20-good; do
  echo "--- $img: docker history --no-trunc"
  docker history --no-trunc --format '{{.CreatedBy}}' $img | grep -c $T
  echo "--- $img: ishlayotgan konteynerda /root/.npmrc"
  docker run --rm $img ls /root/.npmrc 2>&1
  echo "--- $img: layer fayllarida token"
  rm -rf /tmp/l20/x && mkdir -p /tmp/l20/x/img && docker save $img | tar -x -C /tmp/l20/x/img
  for b in /tmp/l20/x/img/blobs/sha256/*; do
    tar -tf $b >/dev/null 2>&1 || continue
    mkdir -p /tmp/l20/x/l && rm -rf /tmp/l20/x/l/* && tar -xf $b -C /tmp/l20/x/l 2>/dev/null
    grep -rl $T /tmp/l20/x/l 2>/dev/null | sed 's|/tmp/l20/x/l||'
  done
  echo "(tugadi)"
done
```

```text
--- l20-bad: docker history --no-trunc
3
--- l20-bad: ishlayotgan konteynerda /root/.npmrc
ls: /root/.npmrc: No such file or directory
--- l20-bad: layer fayllarida token
/root/.npmrc
(tugadi)
--- l20-good: docker history --no-trunc
0
--- l20-good: ishlayotgan konteynerda /root/.npmrc
ls: /root/.npmrc: No such file or directory
--- l20-good: layer fayllarida token
(tugadi)
```

`l20-bad` da konteyner ichida fayl yo'q (`rm` ishladi), lekin tarixda token uch qatorda (`ARG NPM_TOKEN=...`, `RUN |1 NPM_TOKEN=... rm ...`, `RUN |1 NPM_TOKEN=... echo ...`), va `docker save` dan ochilgan bitta layer'da `/root/.npmrc` tokeni bilan turibdi. Bu image registry'ga yuborilsa, `docker pull` qilgan har kim layer'ni ochib o'qiy oladi. `l20-good` da tarixda ham, layer'da ham token yo'q va secret mount ichida fayl build vaqtida ko'rinadi (RUN chiqishida `npmrc ko'rindi: 53 bayt`), keyingi `RUN` da `/root/.npmrc` ham, `/run/secrets` ham yo'q (`No such file or directory`).

Endi cache mount. Hisoblagich tajribasi: mount ichida `n` faylini oshiramiz va 20 MB blob yozamiz. `REV` argumenti `RUN` ning cache kalitini o'zgartiradi.

```dockerfile
# syntax=docker/dockerfile:1
FROM node:22-alpine
ARG REV=1
RUN --mount=type=cache,id=l20-counter2,target=/cache sh -c '\
  n=$(cat /cache/n 2>/dev/null || echo 0); n=$((n+1)); echo $n > /cache/n; \
  dd if=/dev/zero of=/cache/blob bs=1M count=20 2>/dev/null; \
  echo "REV=$REV: cache mount hisobi $n, /cache hajmi $(du -sm /cache | cut -f1) MB"'
```

`Dockerfile.nomount` bir xil, faqat mount o'rniga `RUN mkdir -p /cache && sh -c '...'`. Skript:

```bash
for r in 31 32 33; do
  docker build --progress=plain --build-arg REV=$r -t l20-cm . 2>&1 | grep -E '^#[0-9]+ [0-9.]+ REV='  | sed 's/^#[0-9]* [0-9.]* //'
done
echo "--- REV=33 qayta (argument o'zgarmadi)"
docker build --progress=plain --build-arg REV=33 -t l20-cm . 2>&1 | awk '/stage-0 2\/2\]/ {id=$1} $1==id && /CACHED/'
echo "--- image ichida"
docker run --rm l20-cm ls /cache 2>&1
echo "--- mount'siz variant, REV=31 va REV=32"
for r in 31 32; do
  docker build --progress=plain -f Dockerfile.nomount --build-arg REV=$r -t l20-nomount . 2>&1 | grep -E '^#[0-9]+ [0-9.]+ REV=' | sed 's/^#[0-9]* [0-9.]* //'
done
docker images --format '{{.Repository}} {{.Size}}' | grep -E '^l20-(cm|nomount) '
docker history --format '{{.Size}}' l20-nomount | head -2 | tr '\n' ' '; echo "(nomount: oxirgi 2 layer)"
docker history --format '{{.Size}}' l20-cm | head -2 | tr '\n' ' '; echo "(cm: oxirgi 2 layer)"
```

```text
REV=31: cache mount hisobi 1, /cache hajmi 21 MB
REV=32: cache mount hisobi 2, /cache hajmi 21 MB
REV=33: cache mount hisobi 3, /cache hajmi 21 MB
--- REV=33 qayta (argument o'zgarmadi)
#7 CACHED
--- image ichida
ls: /cache: No such file or directory
--- mount'siz variant, REV=31 va REV=32
REV=31: oddiy RUN hisobi 1, /cache hajmi 21 MB
REV=32: oddiy RUN hisobi 1, /cache hajmi 21 MB
l20-nomount 260MB
l20-cm 239MB
21MB 0B (nomount: oxirgi 2 layer)
4.1kB 0B (cm: oxirgi 2 layer)
```

Natijalar:

- `REV` o'zgargan sari `RUN` qayta ishladi (layer cache miss), lekin mount ichidagi hisoblagich 1, 2, 3 bo'lib o'sdi: avvalgi build'larning fayllari saqlanib qolgan.
- `REV=33` ni takrorlash `CACHED`: layer cache mount'dan mustaqil ishlaydi.
- Mount'siz variantda har safar hisoblagich 1: avvalgi `RUN` natijasi keyingisiga o'tmaydi.
- Image'da `/cache` yo'q, layer 4.1 kB. Mount'siz variantda 20 MB blob layer'da qoldi (21 MB), image 239 MB ga qarshi 260 MB.

Parallel build. Dockerfile laboratoriyadagi bilan bir xil. `a` va `b` ni bir xil buyruq qilsak ular bir vertex'ga birlashadi (shuning uchun real tajribada ularning `echo A` va `echo B` farqi bor):

```bash
cat > steps.sh <<'SH'
#!/bin/sh
awk '/^#[0-9]+ \[[a-z0-9-]+ [0-9]+\/[0-9]+\]/ {id=$1; if (!(id in lbl)) { l=$0; sub(/^#[0-9]+ /,"",l); gsub(/--mount=[^ ]+/,"--mount=...",l); lbl[id]=l; ord[++n]=id }}
/^#[0-9]+ CACHED$/ {st[$1]="CACHED"}
/^#[0-9]+ DONE/ {if (!($1 in st)) { st[$1]="DONE " $3; t=$3; sub(/s$/,"",t); if ($1 in lbl) sum+=t }}
END {for(i=1;i<=n;i++){ printf "%-11s %s\n", st[ord[i]], substr(lbl[ord[i]],1,70)}; printf "qadamlar yig\047indisi: %.1fs\n", sum}'
SH
chmod +x steps.sh
s=$(date +%s.%N)
docker build --no-cache --progress=plain -t l20-par . 2>&1 | ./steps.sh
printf 'devor soati: %.1f s\n' "$(echo "$(date +%s.%N) - $s" | bc)"
```

```text
CACHED      [b 1/2] FROM docker.io/library/alpine:3.22@sha256:49340b346798875b5592
DONE 3.2s   [a 2/2] RUN sleep 3 && echo A > /a
DONE 3.2s   [b 2/2] RUN sleep 3 && echo B > /b
DONE 0.0s   [stage-3 2/3] COPY --from=a /a /a
DONE 0.0s   [stage-3 3/3] COPY --from=b /b /b
qadamlar yig'indisi: 6.4s
devor soati: 4.1 s
```

Ikkala `sleep 3` qadami 3.2 s dan; devor soati 4.1 s (6.4 s emas, eksport va unpack ham devor soatiga kiradi). `sleep 30` li `unused` stage'ning qatorlari chiqishda umuman yo'q: BuildKit uni bajarmadi. `FROM ... CACHED` qatori `--no-cache` bilan ham chiqdi: base image metadata'si cache'dan olinadi (kuzatilgan holat, sababini tekshirmadim).

Va nihoyat context uzatish. Context'da 39 MB `big.bin` bor, Dockerfile esa faqat `small.txt` ni nusxalaydi:

```bash
echo hello > small.txt
ls -lh big.bin small.txt | awk '{print $5, $9}'
echo "--- BuildKit, 1-build"
docker build --no-cache --progress=plain -t l20-ctx . 2>&1 | grep -E 'transferring context'
echo "--- BuildKit, small.txt o'zgardi"
echo changed >> small.txt
docker build --progress=plain -t l20-ctx . 2>&1 | grep -E 'transferring context'
echo "--- eski builder (DOCKER_BUILDKIT=0)"
DOCKER_BUILDKIT=0 docker build -t l20-ctx-legacy . 2>&1 | grep -E 'Sending build context'
```

```text
39M big.bin
6 small.txt
--- BuildKit, 1-build
#3 transferring context: 2B done
#4 transferring context: 42B done
--- BuildKit, small.txt o'zgardi
#3 transferring context: 2B done
#4 transferring context: 50B done
--- eski builder (DOCKER_BUILDKIT=0)
Sending build context to Docker daemon     40MB
```

`#3` bu `.dockerignore` ning o'zi (2 bayt, bo'sh fayl), `#4` esa asosiy context: BuildKit faqat `small.txt` ni oldi (42 bayt, o'zgarganda 50 bayt), 39 MB faylga tegmadi. Eski builder 40 MB ni daemon'ga yubordi (u hozir deprecated deb belgilangan).

### Mashq: token oqayotgan Dockerfile'ni tuzatish

Starter token'ni `ARG` bilan qabul qiladi. `makeDockerfile()` ni secret va cache mount ishlatadigan qilib yozing.

```ops run
// Dockerfile matnini qaytaring
function makeDockerfile(): string {
  // TODO: token ARG emas, secret mount; npm keshi cache mount
  return `FROM node:22-alpine
ARG NPM_TOKEN
WORKDIR /app
COPY package.json package-lock.json ./
RUN echo "//registry.npmjs.org/:_authToken=$NPM_TOKEN" > /root/.npmrc
RUN npm ci
RUN rm /root/.npmrc
`;
}

const TOKEN = "npm_SECRET123456789";
const files: Record<string, any> = {
  "package.json": JSON.stringify({ name: "gps-api", version: "1.0.0", dependencies: { fastify: "^5.2.0", pg: "^8.13.0" } }),
  "package-lock.json": "{}",
};
const r = ops.docker.build(makeDockerfile(), files, { buildArgs: { NPM_TOKEN: TOKEN }, secrets: { npmrc: `//registry.npmjs.org/:_authToken=${TOKEN}` } });
const history = (r.image.config.history as any[]).map((h) => h.created_by).join("\n");
const inLayers = r.layers.some((l: any) => (l.files ?? []).some((f: any) => String(f.content ?? "").includes(TOKEN)));
console.log("tarixda token:", history.includes(TOKEN), "| layer faylida token:", inLayers, "| /root/.npm image'da:", r.fs.has("/root/.npm"));
```

```ops test
const T2 = "npm_SECRET123456789";
const pkg = (deps: Record<string, string>): Record<string, any> => ({ "package.json": JSON.stringify({ name: "gps-api", version: "1.0.0", dependencies: deps, devDependencies: { typescript: "^5.7.0" } }), "package-lock.json": "{}" });
const opts = (extra: any = {}) => ({ buildArgs: { NPM_TOKEN: T2 }, secrets: { npmrc: `//registry.npmjs.org/:_authToken=${T2}` }, ...extra });
const hist2 = (x: any) => (x.image.config.history as any[]).map((h) => h.created_by).join("\n");
check("docker history da token yo'q", () => !hist2(ops.docker.build(makeDockerfile(), pkg({ fastify: "^5.2.0" }), opts())).includes(T2));
check("hech bir layer faylida token yo'q", () => {
  const x = ops.docker.build(makeDockerfile(), pkg({ fastify: "^5.2.0" }), opts());
  return !x.layers.some((l: any) => (l.files ?? []).some((f: any) => String(f.content ?? "").includes(T2)));
});
check("image'da npm keshi (/root/.npm) qolmaydi", () => !ops.docker.build(makeDockerfile(), pkg({ fastify: "^5.2.0", pg: "^8.13.0" }), opts()).fs.has("/root/.npm"));
check("yangi paket qo'shilganda ikkinchi npm ci kamida ikki baravar tez", () => {
  const cache = ops.docker.cache();
  const first = ops.docker.build(makeDockerfile(), pkg({ fastify: "^5.2.0", pg: "^8.13.0" }), opts({ cache }));
  const second = ops.docker.build(makeDockerfile(), pkg({ fastify: "^5.2.0", pg: "^8.13.0", zod: "^3.24.0" }), opts({ cache }));
  const npm = (x: any) => x.steps.filter((s: any) => /npm ci/.test(s.instruction)).at(-1);
  return !npm(second).cached && npm(second).duration < npm(first).duration / 2;
});
check("node_modules yig'ildi va package.json layer'i npm ci dan oldin", () => {
  const x = ops.docker.build(makeDockerfile(), pkg({ fastify: "^5.2.0", pg: "^8.13.0" }), opts());
  const ins = x.steps.map((s: any) => s.instruction);
  const copy = ins.findIndex((i: string) => /^COPY package/.test(i)), npm = ins.findIndex((i: string) => /npm ci/.test(i));
  return x.fs.has("/app/node_modules/fastify/package.json") && copy >= 0 && npm > copy;
});
```

## Qachon qo'llamaslik kerak

- **Cache mount'ga build to'g'riligini bog'lamang.** Hujjat aniq yozadi: mount faqat tezlik uchun, build har qanday mazmun (hatto bo'sh) bilan ishlashi kerak. Mount ichidagi fayldan "oldingi build natijasi" sifatida foydalanish (masalan, kompilyatsiya qilingan artefaktni qayta ishlatish) takrorlanmaydigan build beradi.
- **Cache mount CI'da avtomatik foyda bermaydi.** Runner har job uchun yangi bo'lsa mount bo'sh boshlanadi va `--cache-to` uni olib bormaydi. CI uchun asosiy vosita layer cache (18-dars); mount'ni ko'chirish uchun alohida qadamlar yoki doimiy builder kerak.
- **Secret mount'ni image runtime'da sir berish yo'li deb o'ylamang.** U faqat build vaqtida bor. Konteyner ishga tushganda sirlar muhit o'zgaruvchisi, fayl yoki secret manager (Docker/Kubernetes secrets, Vault) orqali beriladi. Build'da ishlatilgan token'ni runtime image'da qoldirmaslik uchun ham secret mount: image'ni ishlatuvchiga build tokeni berilmaydi.
- **Sirni `COPY` bilan ham, `ENV` bilan ham, `--build-arg` bilan ham bermang.** Hujjat bo'yicha ARG va ENV image'da qoladi. `COPY .npmrc` ham layer'ga yozadi.
- **`# syntax=docker/dockerfile:1` yopiq tarmoqda muammo.** Birinchi build frontend image'ni registry'dan tortadi. Offline yoki air-gapped muhitda uni oldindan mirror qiling yoki qatorni olib tashlang (bunda `--mount` kabi sintaksis daemon bilan kelgan frontend'ga bog'liq bo'ladi).
- **Secret mount cache kalitiga kirmaydi.** Token almashganda `RUN` `CACHED` bo'lib qoladi. Natija tokenga bog'liq bo'lsa (masalan, boshqa registry'dan boshqa paket), qadamni majburan qayta ishlating (`--no-cache-filter` yoki ataylab o'zgartirilgan ARG).

## Production'da

- CI'da sirlarni fayl yoki muhit o'zgaruvchisidan bering: `docker build --secret id=npmrc,src=$HOME/.npmrc` yoki `--secret id=NPM_TOKEN` (env). Token'ni CI'ning secret store'idan oling va build log'iga chiqarmang.
- Image'ni yuborishdan oldin tekshiring: `docker history --no-trunc IMAGE | grep -i -E 'token|secret|password|key'` va skaner (25-dars). Skaner layer ichidagi `.npmrc`, `.env`, kalit fayllarini topadi, lekin allaqachon registry'ga ketgan sirni qaytarib bo'lmaydi: uni almashtiring (rotate).
- Kerakli joyga cache mount qo'ying: `npm` uchun `/root/.npm`, `apt` uchun `/var/cache/apt` va `/var/lib/apt` (ikkalasida `sharing=locked`), Go uchun `/root/.cache/go-build`, pip uchun `/root/.cache/pip`. Non-root build'da `uid=` va `gid=` bering. `apt` uchun `docker-clean` ni o'chirish kerak, aks holda paketlar keshda qolmaydi.
- Parallel stage'lar CI'da yordam beradi: `deps` va `build` bir-biriga bog'liq bo'lmasin, linter va test stage'lari alohida `--target` bilan chaqirilsin. Parallelizm builder resurslari (CPU, I/O) bilan cheklanadi: ko'p stage bir vaqtda ishlasa, sekinlashishi mumkin.
- Builder'ning disk hajmini kuzating: `docker buildx du`. BuildKit GC cache va mount'larni cheklangan hajmdan oshganda tozalaydi (18-dars), shuning uchun mount mazmuniga ishonib bo'lmaydi.
- `docker build` chiqishini `--progress=plain` bilan CI log'iga yozing: qaysi qadam `CACHED`, qaysisi qayta ishlagani va qancha vaqt olgani muammo qidirishda asosiy dalil.

## Xulosa

- BuildKit: frontend Dockerfile'ni LLB grafiga aylantiradi, graf yechuvchi uni bajaradi. `# syntax=docker/dockerfile:1` frontend'ni image sifatida tanlaydi.
- Mustaqil stage'lar parallel ishlaydi (real o'lchov: 4.1 s devor soati, 6.4 s qadamlar yig'indisi), unused stage bajarilmaydi, bir xil vertex'lar birlashadi, context'dan faqat kerakli fayllar olinadi (39 MB dan 42 bayt).
- `--mount=type=secret` sirni layer, `docker history` va cache kalitidan tashqarida saqlaydi. `ARG` + `echo > .npmrc` + `rm` esa token'ni tarixda va layer faylida qoldiradi.
- `--mount=type=cache` paket keshini builds orasida saqlaydi (hisoblagich 1, 2, 3), image'ga tushmaydi (layer 4.1 kB, 21 MB emas), lekin faqat lokal: `--cache-to` uni eksport qilmaydi, CI'dagi yangi builder'da u bo'sh.
- Cache mount layer cache o'rnini bosmaydi: ikkalasi birga ishlaydi. Build bo'sh mount bilan ham to'g'ri ishlashi shart.
