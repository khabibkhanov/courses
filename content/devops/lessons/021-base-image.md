---
n: 21
slug: base-image
title: "Base image tanlash: alpine (musl), debian-slim va distroless"
summary: "Base image faqat hajm emas: u libc (musl yoki glibc), shell, paket menejeri, standart foydalanuvchi va ichidagi paketlar to'plamini belgilaydi. Dars Node.js uchun to'rt variantni real Docker 29 da solishtiradi: `node:22` (1.64 GB), `node:22-bookworm-slim` (329 MB), `node:22-alpine` (240 MB) va `gcr.io/distroless/nodejs22-debian12` (204 MB), bir xil servisni to'rttasiga yig'adi va tekshiradi. Glibc'ga yig'ilgan binarni alpine'ga ko'chirish nega `not found` (exit 127) berishi, distroless'da `CMD [\"node\", ...]` nega `/home/nonroot/node` ni qidirishi, `docker images` hajmi containerd image store'da nimadan tashkil topishi va tag o'rniga digest bilan qotirish ko'rsatiladi. Laboratoriyada `ops.docker.images` katalogi bilan ishlanadi, mashqda o'quvchi talablarga (libc, shell, paket menejeri) mos eng kichik image'ni tanlaydigan funksiya yozadi."
duration: 65
sources:
  - id: distroless
    note: "Distroless: paket menejeri, shell va boshqa dasturlarsiz image'lar; `:nonroot`, `:debug`; ENTRYPOINT vector shaklida"
  - id: musl-glibc
    note: "musl va glibc o'rtasidagi farqlar (funktsional farqlar sahifasi); sahifaning o'ziga sandbox'dan kirib bo'lmadi, dars tajriba orqali tasdiqlangan xatti-harakatlarga tayanadi"
  - id: node-docker-image
    note: "node image variantlari: alpine (musl), slim, to'liq; alpine slim'dan qariyb 25% kichik, Debian ilovalari alpine'da odatda ishlamaydi"
  - id: docker-best-practices
    note: "Base image tanlash, digest bilan qotirish, multi-stage"
quiz:
  - q: "Build stage'i `node:22-bookworm-slim`, runtime stage'i `node:22-alpine`. `COPY --from=build` bilan glibc'ga yig'ilgan `node` binari alpine'ga ko'chirildi va `RUN /tmp/node-glibc -v` ishga tushirildi: `/tmp/node-glibc: not found`, exit code 127, lekin `ls /tmp/node-glibc` faylni ko'rsatadi. Sabab nima?"
    options:
      - "Fayl `COPY` paytida buzilgan, huquqlari yo'q"
      - "Alpine'da `node` nomli buyruqlarni ishga tushirish taqiqlangan"
      - "Binar glibc dinamik yuklovchisini (`/lib64/ld-linux-x86-64.so.2`) so'raydi, alpine'da u yo'q (u yerda musl yuklovchisi bor), shuning uchun shell 'not found' deydi, garchi fayl mavjud bo'lsa ham"
      - "Alpine'da `-v` flagi yo'q"
    answer: 2
    explain: "ELF binar ishga tushganda yadro uni yuklovchi (interpreter) orqali ishga tushiradi. Yuklovchi fayl yo'q bo'lsa, `not found` aynan yuklovchi haqida, binar haqida emas. Real tekshiruvda `ls /lib64/ld-linux-x86-64.so.2` alpine'da `No such file or directory` berdi. Shu sababli build va runtime stage'lari bitta libc oilasida bo'lishi kerak (19-dars)."
  - q: "`FROM gcr.io/distroless/nodejs22-debian12:nonroot` bazasida `CMD [\"node\", \"/app.js\"]` yozildi. Konteyner nima qiladi?"
    options:
      - "Xato: `Error: Cannot find module '/home/nonroot/node'`: distroless'ning ENTRYPOINT'i allaqachon `/nodejs/bin/node`, CMD esa unga argument bo'ladi, ya'ni `node node /app.js`; to'g'ri shakl `CMD [\"/app.js\"]`"
      - "Normal ishlaydi, chunki `node` PATH'da bor"
      - "Shell yo'qligi uchun CMD umuman ishlamaydi"
      - "Docker `node` ni ikki marta ishga tushirib, birinchisini tashlaydi"
    answer: 0
    explain: "Distroless nodejs image'larining entrypoint'i `[\"/nodejs/bin/node\"]`, ishchi katalog `/home/nonroot` (nonroot tag'ida). Real tajribada `CMD [\"node\", \"/app.js\"]` shu xatoni berdi, `CMD [\"/app.js\"]` esa `salom` chiqardi. Distroless README ham ENTRYPOINT/CMD'ni vector shaklida yozishni talab qiladi, chunki shell yo'q."
  - q: "`docker images` `node:22-alpine` uchun 240 MB ko'rsatadi, `docker history` layer'lari yig'indisi esa 178 MB. Farq qayerdan (containerd image store, shu muhit)?"
    options:
      - "`docker images` hajmga base image'ni ikki marta qo'shadi"
      - "Docker bu farqni tasodifiy qo'shadi, ma'nosi yo'q"
      - "240 MB registry'dan tortiladigan hajm, 178 MB lokal hajm"
      - "Containerd store'da `docker images` hajmi ochilgan layer'lar (178 MB) va diskdagi siqilgan nusxa (61 MB atrofida) yig'indisi; tarmoq orqali tortiladigan hajm esa siqilgan qismga yaqin"
    answer: 3
    explain: "Tekshirildi: `docker image inspect .Size` minus layer'lar yig'indisi 61.5 MB, `docker save | gzip` esa 61.3 MB berdi. Shuning uchun image'larni solishtirganda bir xil ustundan foydalaning (`docker images` yoki layer yig'indisi) va pull vaqti uchun siqilgan hajmni ko'ring."
  - q: "Servis `sharp` kabi glibc uchun tayyor binarlar yuklaydigan paketni ishlatadi, healthcheck `curl` talab qiladi va ba'zan konteynerga kirib tekshirish kerak. Qaysi base image mantiqiy tanlov?"
    options:
      - "`gcr.io/distroless/nodejs22-debian12`: eng kichigi"
      - "`node:22-bookworm-slim`: glibc (tayyor binarlar ishlaydi), shell va `apt` bor (curl o'rnatish, debug mumkin), `node:22` dan ancha kichik"
      - "`node:22-alpine`: eng kichik shell'li variant"
      - "`node:22`: eng ko'p vositali, production uchun ham yaxshi"
    answer: 1
    explain: "Alpine'da (musl) glibc uchun tayyor binarlar ishlamasligi mumkin (docker-node hujjati: Debian uchun yozilgan ilovalar odatda alpine'da ishlamaydi), distroless'da shell va curl yo'q. Slim ikkala talabni qoplaydi va to'liq `node:22` (1.64 GB) dan ancha kichik, ortiqcha paketlarsiz."
  - q: "Nega production Dockerfile'da `FROM node:22-alpine@sha256:2dcba0...` yoziladi, oddiy `FROM node:22-alpine` emas?"
    options:
      - "Digest pull'ni tezlashtiradi"
      - "Digest image'ni kichraytiradi"
      - "Digest alpine uchun majburiy"
      - "Tag mutable: ertaga `node:22-alpine` boshqa image'ga ishora qilishi mumkin va build takrorlanmaydi. Digest kontent bo'yicha aniqlanadi: har doim aynan bir image; yangilash esa ataylab (masalan, avtomatik PR bilan) qilinadi"
    answer: 3
    explain: "Bu muhitda `node:22-alpine` digest'i `sha256:2dcba0...` ga hal bo'ldi va build logida `FROM docker.io/library/node:22-alpine@sha256:2dcba0...` ko'rindi. Digest'ni qotirsangiz xavfsizlik yangilanishlari ham o'z-o'zidan kelmaydi: yangilash jarayonini (avtomatik PR, haftalik rebuild) sozlash kerak."
  - q: "`gcr.io/distroless/nodejs22-debian12` bilan `...:nonroot` o'rtasida real tekshiruv nimani ko'rsatdi?"
    options:
      - "Ikkalasida ham `uid 0` (root), farqi faqat nomida"
      - "Standart tag'da jarayon `root` (uid 0) bilan ishlaydi, `:nonroot` da esa `uid 65532` va ishchi katalog `/home/nonroot`; hajm bir xil (204 MB)"
      - "`:nonroot` kattaroq, chunki unda shell bor"
      - "`:nonroot` da `node` yo'q"
    answer: 1
    explain: "Probe natijasi: standart tag `uid 0`, `:nonroot` `uid 65532`, hajm ikkalasida 204 MB. Shell hech birida yo'q: shell kerak bo'lsa `:debug` (busybox) yoki `:debug-nonroot` tag'i ishlatiladi. `:nonroot` ni tanlash `USER` yozishni ham, passwd yozuvi yaratishni ham o'rniga qo'yadi."
task:
  title: "Talablarga mos eng kichik Node.js base image'ni tanlash"
  prompt: |
    `pick(req)` laboratoriyaning `ops.docker.images` katalogidan Node.js runtime'li (`runtime === "node"`) image nomini qaytarsin. `req` ixtiyoriy maydonlari:

    - `libc`: `"musl"` yoki `"glibc"`: image'ning libc'i aynan shu bo'lsin;
    - `shell: true`: image'da shell bo'lsin (`false` yoki berilmasa farqi yo'q);
    - `pkg`: `"apk"` yoki `"apt"`: image'ning paket menejeri aynan shu bo'lsin.

    Talablarga mos hamma image'lar ichidan eng kichigini (`size` maydoni) qaytaring. Hech biri mos kelmasa `null`. Starter eng KATTA image'ni qaytaradi va talablarni hisobga olmaydi. Testlar bir nechta talab to'plamini katalog bilan solishtiradi.
  lang: ts
  starter: |
    type Req = { libc?: "musl" | "glibc"; shell?: boolean; pkg?: "apk" | "apt" };

    // Talablarga mos eng kichik Node.js image nomini (yoki null) qaytaring
    function pick(req: Req): string | null {
      const catalog = ops.docker.images as Record<string, any>;
      // TODO: runtime === "node", libc/shell/pkg bo'yicha filtr, eng kichigini tanlang
      const names = Object.keys(catalog).filter((n) => catalog[n].runtime === "node");
      names.sort((a, b) => catalog[b].size - catalog[a].size);
      return names[0] ?? null;
    }

    for (const req of [{}, { shell: true }, { libc: "glibc" }, { libc: "glibc", shell: true }, { pkg: "apt" }, { libc: "musl", pkg: "apt" }] as Req[]) {
      console.log(JSON.stringify(req).padEnd(34), "->", pick(req));
    }
  solution: |
    type Req = { libc?: "musl" | "glibc"; shell?: boolean; pkg?: "apk" | "apt" };

    // Talablarga mos eng kichik Node.js image nomini (yoki null) qaytaring
    function pick(req: Req): string | null {
      const catalog = ops.docker.images as Record<string, any>;
      const names = Object.keys(catalog)
        .filter((n) => catalog[n].runtime === "node")
        .filter((n) => !req.libc || catalog[n].libc === req.libc)
        .filter((n) => !req.shell || catalog[n].shell)
        .filter((n) => !req.pkg || catalog[n].pkg === req.pkg);
      names.sort((a, b) => catalog[a].size - catalog[b].size);
      return names[0] ?? null;
    }

    for (const req of [{}, { shell: true }, { libc: "glibc" }, { libc: "glibc", shell: true }, { pkg: "apt" }, { libc: "musl", pkg: "apt" }] as Req[]) {
      console.log(JSON.stringify(req).padEnd(34), "->", pick(req));
    }
  solutionNotes: |
    - Katalog har image uchun `libc`, `shell`, `pkg`, `runtime` va `size` (layer'lar yig'indisi) maydonlarini beradi: filtrlar talablar bo'sh bo'lsa o'tkazib yuboriladi (`!req.libc || ...`), shuning uchun `{}` hamma Node image'larini qoldiradi.
    - Saralash o'sish tartibida (`a.size - b.size`) va birinchi element olinadi: starterdagi teskari tartib eng kattasini beradi.
    - `shell: true` distroless'ni chiqarib tashlaydi (unda shell yo'q), `pkg: "apt"` alpine'ni, `libc: "musl"` esa Debian va distroless'ni. Mos kelmasa massiv bo'sh va `names[0] ?? null` `null` beradi.
    - `{}` da distroless g'olib: u eng kichigi, lekin shell'siz. Shu sabab "eng kichigi" qoidasi qo'shimcha talablar (debug, healthcheck, native addon) bilan birga ishlatilishi kerak: talablarni ro'yxatga yozish asosiy intizom.
  checklist:
    - "Faqat `runtime === \"node\"` image'lari ko'riladi (golang va alpine'ning o'zi emas)"
    - "libc, shell va pkg talablari berilsa filtr ishlaydi, berilmasa e'tiborga olinmaydi"
    - "Eng kichigi (`size` o'sish tartibi) qaytariladi"
    - "Mos image bo'lmasa `null` qaytadi"
---

## Muammo

`gps-api` jamoasi Dockerfile'ni `FROM node:22` bilan boshladi: ishlaydi, hamma narsa bor. Image 1.64 GB. Registry'dan tortish sekin, skaner (25-dars) to'rt yuzdan ortiq paket topadi va ularning har birida zaiflik bo'lishi mumkin. Bir dasturchi `node:22-alpine` ga o'tdi: image 240 MB, lekin keyingi hafta `bcrypt` yoki `sharp` kabi tayyor binarni olib keladigan paket yuklanmay qoldi. Boshqasi distroless'ga o'tdi: image yana kichik, lekin ertasi kuni `docker exec -it api sh` xato berdi, healthcheck'dagi `curl` yo'q, `CMD ["node", "dist/server.js"]` ham ishlamay qoldi.

Uchala holatda ham sabab bitta: base image'ni hajm bo'yicha tanlandi, tarkibi bo'yicha emas. Base image'ning tarkibi (libc, shell, paket menejeri, standart foydalanuvchi, paketlar) ilova va jamoa ishiga mos kelishi kerak. Bu dars shu tanlovni real o'lchovlar bilan qiladi.

## Asosiy g'oya

Base image kernel'siz to'liq userland: konteyner kernel'ni xostdan oladi, qolgan hammasi (`/bin`, `/lib`, `/etc`) image'ning ichida. Node.js uchun uch oila bor:

- **Debian** (`node:22`, `node:22-bookworm-slim`): **glibc**, `bash`, `apt`. To'liq variantda kompilyator va yuzlab paket bor; `-slim` faqat minimumni qoldiradi.
- **Alpine** (`node:22-alpine`): **musl libc**, `busybox` (shell va asosiy buyruqlar), `apk`. Eng kichik shell'li variant.
- **Distroless** (`gcr.io/distroless/nodejs22-debian12`): glibc va runtime, lekin **shell ham, paket menejeri ham yo'q**. Faqat ilovani ishga tushirish uchun kerak narsa.

```mermaid
flowchart TD
  Q1{"Native addon yoki tayyor binar<br/>(sharp, bcrypt, prisma) bormi?"} -- "ha, glibc uchun" --> G["glibc kerak:<br/>slim yoki distroless"]
  Q1 -- "yo'q yoki musl bilan sinalgan" --> Q2{"Shell, curl yoki<br/>debug kerakmi?"}
  G --> Q2
  Q2 -- "ha" --> S["shell'li: alpine (musl)<br/>yoki slim (glibc)"]
  Q2 -- "yo'q, debug boshqa yo'l bilan" --> D["distroless<br/>(:nonroot, :debug zaxirada)"]
  S --> P["multi-stage (19-dars), USER non-root,<br/>digest bilan qotirish"]
  D --> P
```

Tanlash o'qlari: **libc mosligi** (eng qimmat xato: runtime'da yuklanmaydi), **debug va healthcheck** (shell va vositalar), **hujum yuzasi** (ichidagi paketlar soni), **hajm** (pull vaqti va disk) va **yangilanish** (tag va digest, kim va qachon yangilaydi).

## Chuqurroq: base image ichida

### musl va glibc

Libc dasturlar bilan operatsion tizim orasidagi qatlam: fayllarni ochish, DNS, thread'lar, `malloc`, dinamik yuklovchi (loader). Alpine **musl**, Debian va distroless **glibc** ishlatadi. Ikkala libc ham standartga mos, lekin ikkilik jihatdan mos emas: glibc uchun yig'ilgan binar musl'da ishlamaydi va aksincha.

Eng ko'p uchraydigan alomat: `not found`, garchi fayl diskda tursa. ELF binar o'zi qaysi dinamik yuklovchi bilan ishga tushishini yozib qo'yadi (glibc'da `/lib64/ld-linux-x86-64.so.2`, musl'da `/lib/ld-musl-x86_64.so.1`). Yuklovchi fayl yo'q bo'lsa shell "not found" deydi: binar haqida emas, yuklovchi haqida. Quyidagi real tajribada aynan shu ko'rinadi.

Bu Node.js'da ikki joyda uchraydi. Birinchi: **native addon** (`bcrypt`, `sharp`, `prisma`, `node-sass`): paket o'rnatilganda platformaga mos tayyor binar yuklanadi yoki manbadan yig'iladi (alpine'da yig'ish uchun `python`, `make`, `g++` kerak va bu build stage'ini og'irlashtiradi). Ikkinchi: **build va runtime libc'i farq qilsa** (19-dars): `node:22-alpine` da o'rnatilgan `node_modules` ni distroless'ga ko'chirish yuklanmaydigan modul beradi. docker-node hujjati ham shuni aytadi: Debian uchun yozilgan ilovalar odatda alpine'da ishlamaydi, ba'zi muammolarni `gcompat` (glibc moslik qatlami) hal qiladi, lekin bu yamoq, kafolat emas.

Musl'ning xatti-harakat farqlari (DNS resolver, thread stack hajmi, locale) musl hujjatidagi "functional differences from glibc" sahifasida sanalgan. Bu sahifaga sandbox'dan kirib bo'lmadi, shuning uchun dars farqlarni sanamaydi: kritik servisni production'da ishlatiladigan libc'da sinang.

### Alpine

Alpine'da `busybox` ichida `sh`, `ls`, `wget` va boshqa asosiy buyruqlar bir binarda, paketlar `apk` bilan o'rnatiladi. Real o'lchov: `apk info` 19 paket. Docker-node hujjati alpine variantni slim'dan qariyb 25% kichik deb ta'riflaydi (bu muhitda 240 MB va 329 MB). Alpine'ning kamchiligi libc farqidan tashqari: `git`, `bash` kabi vositalar yo'q (kerak bo'lsa `apk add`), Debian paketlari bilan mos emas.

### Debian slim va to'liq

`node:22-bookworm-slim` 88 paket (`dpkg -l`), to'liq `node:22` esa 413 paket va 1.64 GB: kompilyatorlar, git, kutubxonalar. To'liq variant faqat build stage'i uchun mantiqli (va ko'pincha slim yetadi), runtime uchun deyarli hech qachon. Slim glibc'ni, `apt`ni va shell'ni saqlaydi: tayyor binarlar ishlaydi, debug mumkin, hajm o'rtacha.

### Distroless

Distroless README'si: bu image'larda paket menejeri, shell va oddiy Linux distributivida kutiladigan boshqa dasturlar yo'q. Real tekshiruv: `nodejs22-debian12` da atigi 10 paket (`base-files`, `libc6`, `libssl3`, `libstdc++6`, `tzdata`, `netbase` va yana bir nechta). Natijalar:

- **Shell yo'q.** `docker exec -it api sh` ishlamaydi; Shell-form `RUN` distroless'da yiqiladi, shuning uchun distroless faqat runtime stage'ida ishlatiladi (19-dars).
- **Entrypoint `/nodejs/bin/node`.** CMD faqat skript yo'li. `CMD ["node", "app.js"]` esa `node node app.js` bo'ladi.
- **Tag'lar:** `latest` (root), `nonroot` (uid 65532, ishchi katalog `/home/nonroot`), `debug` (busybox shell), `debug-nonroot`. Debug kerak bo'lsa `FROM ...:debug` qilib sinab ko'riladi, production'da esa oddiy tag.
- **Debian versiyasi.** README endi `debian13` tag'larini sanaydi. Real o'lchov: `debian12` 204 MB, glibc 2.36, Node v22.22.0; `debian13` 212 MB, glibc 2.41, Node v22.24.0. Ya'ni debian12 distroless image'ning Node patch'i official `node:22` (v22.24.0) dan orqada qolgan: distroless'ni tanlasangiz Node versiyasini ham tekshiring.
- **Healthcheck** `curl` bilan yozilmaydi: ilovaning o'zi (`node healthcheck.js`) yoki orkestrator probe'i ishlatiladi (Kubernetes darslarida).

### Hajm: nimani o'lchayapmiz

`docker images` ustuni containerd image store'da (bu muhit) ochilgan layer'lar yig'indisi va diskdagi siqilgan nusxa yig'indisiga yaqin: alpine uchun 178 MB layer'lar va 61 MB siqilgan, jami 239 MB. Laboratoriya (`ops.docker.images`) layer'lar yig'indisini ko'rsatadi va MiB (2^20) birligida chop etadi, shuning uchun uni `docker history` yig'indisi bilan solishtirish kerak, `docker images` bilan emas. Tarmoq orqali tortiladigan hajm siqilgan layer'larga yaqin.

### Tag, digest va yangilanish

`node:22-alpine` tag'i mutable: bugun bir image, ertaga (Alpine yoki Node yangilansa) boshqasi. Digest (`@sha256:...`) kontentni aniqlaydi. Digest bilan qotirish build'ni takrorlanuvchan qiladi, lekin yangilanishni qo'lda yoki avtomatik jarayon (dependency bot, rejali rebuild) bilan qilish kerak: aks holda image yillar eskirib, zaifliklar to'planadi.

## Misol: to'rt base image

### Laboratoriya

Laboratoriya katalogi o'lchangan base image'larni beradi (layer'lar, siqilgan hajm, libc, shell, paket menejeri). Birinchi blok Node image'larini jadvalga soladi.

```ops run
const imgs = ops.docker.images as Record<string, any>;
ops.table(Object.entries(imgs).filter(([, i]) => i.runtime === "node").map(([name, i]) => ({
  image: name,
  "layer'lar": ops.bytesHuman(i.size),
  siqilgan: ops.bytesHuman(i.compressed),
  libc: i.libc,
  shell: i.shell ? "bor" : "yo'q",
  "paket menejeri": i.pkg ?? "yo'q",
  user: i.user || "root",
})));
```

```text
 image                               | layer'lar | siqilgan | libc  | shell | paket menejeri | user
-------------------------------------+-----------+----------+-------+-------+----------------+------
 node:22-alpine                      | 169.4Mi   | 58.7Mi   | musl  | bor   | apk            | root
 node:22-bookworm-slim               | 234.7Mi   | 76.3Mi   | glibc | bor   | apt            | root
 node:22                             | 1.1Gi     | 390.1Mi  | glibc | bor   | apt            | root
 gcr.io/distroless/nodejs22-debian12 | 144.5Mi   | 50.1Mi   | glibc | yo'q  | yo'q           | 0
```

Distroless eng kichik, alpine undan keyin, slim ancha katta, to'liq `node:22` esa bir necha baravar. Faqat distroless'da shell va paket menejeri yo'q; alpine'da musl, qolganlarida glibc. Ikkinchi blok bir xil servisni to'rtta base'ga multi-stage bilan yig'adi (distroless'da build stage'i glibc'li slim'da, runtime stage'i distroless).

```ops run
const imgs = ops.docker.images as Record<string, any>;
const ctx: Record<string, any> = {
  "package.json": JSON.stringify({ name: "gps-api", version: "1.0.0", scripts: { build: "tsc" }, dependencies: { fastify: "^5.2.0", pg: "^8.13.0" }, devDependencies: { typescript: "^5.7.0", "@types/node": "^22.10.0" } }),
  "package-lock.json": "{}", "tsconfig.json": "{}", "src/server.ts": "import Fastify from 'fastify';\n",
};
const df = (buildBase: string, runBase: string, user: string, cmd: string) => `FROM ${buildBase} AS base
WORKDIR /srv/gps-api
COPY package.json package-lock.json ./
FROM base AS deps
RUN npm ci --omit=dev
FROM base AS build
COPY tsconfig.json ./
RUN npm ci
COPY src ./src
RUN npm run build
FROM ${runBase} AS runtime
ENV NODE_ENV=production
WORKDIR /srv/gps-api
COPY --from=deps --chown=${user}:${user} /srv/gps-api/node_modules ./node_modules
COPY --from=build --chown=${user}:${user} /srv/gps-api/dist ./dist
USER ${user}
CMD ${cmd}
`;
const variants: [string, string, string, string, string][] = [
  ["alpine", "node:22-alpine", "node:22-alpine", "node", `["node", "dist/server.js"]`],
  ["slim", "node:22-bookworm-slim", "node:22-bookworm-slim", "node", `["node", "dist/server.js"]`],
  ["full", "node:22", "node:22", "node", `["node", "dist/server.js"]`],
  ["distroless", "node:22-bookworm-slim", "gcr.io/distroless/nodejs22-debian12", "nonroot", `["dist/server.js"]`],
];
ops.table(variants.map(([name, b, r, u, c]) => {
  const x = ops.docker.build(df(b, r, u, c), ctx);
  return { variant: name, runtime: r, hajm: ops.bytesHuman(x.size), shell: x.fs.has("/bin/sh") ? "bor" : "yo'q", libc: imgs[r].libc, user: x.image.config.config.User || "root", "paket menejeri": imgs[r].pkg ?? "yo'q" };
}));
```

```text
 variant    | runtime                             | hajm    | shell | libc  | user    | paket menejeri
------------+-------------------------------------+---------+-------+-------+---------+----------------
 alpine     | node:22-alpine                      | 176.4Mi | bor   | musl  | node    | apk
 slim       | node:22-bookworm-slim               | 241.8Mi | bor   | glibc | node    | apt
 full       | node:22                             | 1.1Gi   | bor   | glibc | node    | apt
 distroless | gcr.io/distroless/nodejs22-debian12 | 151.5Mi | yo'q  | glibc | nonroot | yo'q
```

Servis kodi bir xil, farq faqat runtime base'da. Distroless'da `CMD` faqat skript yo'li (entrypoint `node`), shell yo'q. Hajm farqi (layer'lar yig'indisi): to'liq variant boshqalardan bir necha baravar katta, alpine va distroless bir-biriga yaqin. Hozir shu to'rtlikni real Docker 29 da tekshiramiz.

### Real Docker 29

Muhit: Docker 29.9.3, containerd image store, `mirror.gcr.io` va `gcr.io` dan olingan image'lar. Birinchi skript har image'ni ishga tushirib, ichidan `node` bilan OS nomini, libc'ni va foydalanuvchini so'raydi (distroless'da shell yo'qligi uchun probe shell'siz bir xil `node -e` bilan olinadi):

```bash
P='const fs=require("fs");const o=fs.readFileSync("/etc/os-release","utf8").match(/PRETTY_NAME="(.*)"/)[1];const g=process.report.getReport().header.glibcVersionRuntime;console.log(o+" | "+(g?"glibc "+g:"musl")+" | node "+process.version+" | uid "+process.getuid())'
printf '%-45s %7s %8s  %s\n' IMAGE IMAGES LAYERS PROBE
for img in node:22-alpine node:22-bookworm-slim node:22 gcr.io/distroless/nodejs22-debian12 gcr.io/distroless/nodejs22-debian12:nonroot gcr.io/distroless/nodejs22-debian13:nonroot; do
  sz=$(docker images --format '{{.Size}}' $img | head -1)
  ly=$(docker history --human=false --format '{{.Size}}' $img | awk '{s+=$1} END{printf "%.0fMB", s/1e6}')
  if docker image inspect $img --format '{{.Config.Entrypoint}}' | grep -q nodejs; then out=$(docker run --rm $img -e "$P")
  else out=$(docker run --rm --entrypoint node $img -e "$P"); fi
  printf '%-45s %7s %8s  %s\n' "$img" "$sz" "$ly" "$out"
done
```

```text
IMAGE                                          IMAGES   LAYERS  PROBE
node:22-alpine                                  240MB    178MB  Alpine Linux v3.25 | musl | node v22.24.0 | uid 0
node:22-bookworm-slim                           329MB    246MB  Debian GNU/Linux 12 (bookworm) | glibc 2.36 | node v22.24.0 | uid 0
node:22                                        1.64GB   1216MB  Debian GNU/Linux 12 (bookworm) | glibc 2.36 | node v22.24.0 | uid 0
gcr.io/distroless/nodejs22-debian12             204MB    151MB  Distroless | glibc 2.36 | node v22.22.0 | uid 0
gcr.io/distroless/nodejs22-debian12:nonroot     204MB    151MB  Distroless | glibc 2.36 | node v22.22.0 | uid 65532
gcr.io/distroless/nodejs22-debian13:nonroot     212MB    157MB  Distroless | glibc 2.41 | node v22.24.0 | uid 65532
```

Ikkala hajm ustuni ham to'g'ri, ular turli narsani o'lchaydi: `IMAGES` ustuni layer'lar va siqilgan nusxa yig'indisi (alpine: 178 + 61 = 239 MB), `LAYERS` esa faqat ochilgan layer'lar. Laboratoriya katalogi ikkinchisiga mos. Standart official node image'lari `root` bilan ishga tushadi (`uid 0`): non-root uchun `USER node` kerak (19-dars). Distroless'da `:nonroot` tag'i `uid 65532` beradi, standart tag esa root. Debian 12 distroless'dagi Node v22.22.0, official image'lardagi v22.24.0 dan orqada.

Ikkinchi skript: paketlar soni, shell mavjudligi va `:debug` tag'i.

```bash
echo "--- paketlar (apk / dpkg), shell, package manager"
printf 'alpine: %s paket\n' "$(docker run --rm node:22-alpine apk info | wc -l)"
printf 'slim:   %s paket\n' "$(docker run --rm --entrypoint dpkg node:22-bookworm-slim -l | grep -c '^ii')"
printf 'full:   %s paket\n' "$(docker run --rm --entrypoint dpkg node:22 -l | grep -c '^ii')"
printf 'distroless: %s paket (status.d)\n' "$(docker run --rm gcr.io/distroless/nodejs22-debian12 -e 'console.log(require("fs").readdirSync("/var/lib/dpkg/status.d").filter(f=>!f.endsWith(".md5sums")).length)')"
for img in node:22-alpine node:22-bookworm-slim gcr.io/distroless/nodejs22-debian12; do
  printf '%-40s sh: ' $img; docker run --rm --entrypoint sh $img -c 'echo bor' 2>&1 | head -1 | sed 's/.*init: //'
done
printf '%-40s sh: ' distroless:debug; docker run --rm --entrypoint sh gcr.io/distroless/nodejs22-debian12:debug -c 'echo bor; busybox | head -1' 2>&1 | tr '\n' ' '; echo
```

```text
--- paketlar (apk / dpkg), shell, package manager
alpine: 19 paket
slim:   88 paket
full:   413 paket
distroless: 10 paket (status.d)
node:22-alpine                           sh: bor
node:22-bookworm-slim                    sh: bor
gcr.io/distroless/nodejs22-debian12      sh: exec: "sh": executable file not found in $PATH
distroless:debug                         sh: bor BusyBox v1.37.0 (2024-09-26 21:31:42 UTC) multi-call binary. 
```

Paketlar: 413 (to'liq), 88 (slim), 19 (alpine), 10 (distroless): skaner topadigan sirt bir xil darajada kamayadi. Distroless'da `sh` yo'q (`exec: "sh": executable file not found`), `:debug` tag'ida busybox shell bor. Endi libc moslik tajribasi: glibc'da yig'ilgan `node` binarini alpine'ga ko'chiramiz.

```dockerfile
FROM node:22-alpine
COPY --from=node:22-bookworm-slim /usr/local/bin/node /tmp/node-glibc
RUN ls /tmp/node-glibc; ls /lib64/ld-linux-x86-64.so.2; /tmp/node-glibc -v
```

```bash
docker build --progress=plain --no-cache -t l21-mm . 2>&1 | grep -E '^#[0-9]+ [0-9.]+ |exit code' | sed 's/^#[0-9]* [0-9.]* //' | head -4
```

```text
/tmp/node-glibc
ls: /lib64/ld-linux-x86-64.so.2: No such file or directory
/bin/sh: line 0: /tmp/node-glibc: not found
#8 ERROR: process "/bin/sh -c ls /tmp/node-glibc; ls /lib64/ld-linux-x86-64.so.2; /tmp/node-glibc -v" did not complete successfully: exit code: 127
```

Fayl bor (`ls` uni ko'rsatdi), lekin ishga tushmadi: glibc yuklovchisi alpine'da yo'q, shell esa `not found` deydi va exit code 127 qaytadi. Shu sabab native addon'ni musl muhitida yig'ib glibc runtime'ga ko'chirish (yoki aksincha) ishlamaydi. Endi bir xil servisni to'rtta base'ga yig'ib, ishga tushirib `/healthz` ni tekshiramiz (npm oflayn kesh bilan, 17-20-darslardagidek; build va runtime base'lar `ARG` bilan almashtiriladi, distroless uchun build stage'i `node:22-bookworm-slim`):

```bash
bld() { # etiket Dockerfile build-arg...
  tag=$1; f=$2; shift 2
  docker build --build-context npmcache=/tmp/l21/npmcache -f $f "$@" -t l21-api:$tag . >/dev/null 2>&1 || echo "$tag: BUILD XATO"
}
bld alpine  Dockerfile
bld slim    Dockerfile --build-arg BUILD_BASE=node:22-bookworm-slim --build-arg RUN_BASE=node:22-bookworm-slim
bld full    Dockerfile --build-arg BUILD_BASE=node:22 --build-arg RUN_BASE=node:22
bld distroless Dockerfile.distroless --build-arg BUILD_BASE=node:22-bookworm-slim --build-arg RUN_BASE=gcr.io/distroless/nodejs22-debian12:nonroot --build-arg RUN_USER=nonroot
printf '%-11s %7s %8s  %-9s %s\n' TAG IMAGES LAYERS USER /healthz
for t in alpine slim full distroless; do
  id=$(docker run -d -p 127.0.0.1::3000 l21-api:$t)
  sleep 1.5
  port=$(docker port $id 3000/tcp | head -1 | sed 's/.*://')
  r=$(curl -s --max-time 3 http://127.0.0.1:$port/healthz)
  printf '%-11s %7s %8s  %-9s %s\n' $t "$(docker images --format '{{.Size}}' l21-api:$t)" "$(docker history --human=false --format '{{.Size}}' l21-api:$t | awk '{s+=$1} END{printf "%.0fMB", s/1e6}')" "$(docker image inspect l21-api:$t --format '{{.Config.User}}')" "$r"
  docker rm -f $id >/dev/null
done
```

```text
TAG          IMAGES   LAYERS  USER      /healthz
alpine        258MB    194MB  node      {"ok":true}
slim          345MB    263MB  node      {"ok":true}
full         1.64GB   1233MB  node      {"ok":true}
distroless    223MB    168MB  nonroot   {"ok":true}
```

Distroless uchun CMD shakli va shell'siz muhit xatti-harakatini alohida tekshiramiz (entrypoint, `CMD`, `:nonroot` ishchi katalogi):

```bash
docker build -q -f Dockerfile.wrong -t l21-wrong . >/dev/null
docker build -q -f Dockerfile.right -t l21-right . >/dev/null
echo "--- CMD [\"node\", \"/app.js\"]"
docker run --rm l21-wrong 2>&1 | grep -E '^Error'
echo "--- CMD [\"/app.js\"]"
docker run --rm l21-right
echo "--- shell (entrypoint sh)"
docker run --rm --entrypoint sh l21-right -c 'echo ok' 2>&1 | head -1 | sed 's/.*init: //'
echo "--- entrypoint, user, workdir"
docker image inspect l21-right --format 'entrypoint={{json .Config.Entrypoint}} user={{.Config.User}} workdir={{.Config.WorkingDir}}'
```

```text
--- CMD ["node", "/app.js"]
Error: Cannot find module '/home/nonroot/node'
--- CMD ["/app.js"]
salom
--- shell (entrypoint sh)
exec: "sh": executable file not found in $PATH
--- entrypoint, user, workdir
entrypoint=["/nodejs/bin/node"] user=65532 workdir=/home/nonroot
```

Natija: `CMD ["node", "/app.js"]` entrypoint'ga argument bo'lib `node node /app.js` ga aylandi va `/home/nonroot/node` modulini qidirdi. Oxirgi tajriba: base'ni digest bilan qotirish.

```bash
docker image inspect node:22-alpine --format '{{index .RepoDigests 0}}'
printf 'FROM node:22-alpine@sha256:2dcba0c1231f6aeb65339ab6c76a46f4c1e5f697de5a48243abdcbf50edbc498\nRUN node -v\n' > Dockerfile
docker build --no-cache --progress=plain -t l21-dg . 2>&1 | grep -E '^#[0-9]+ \[1/2\]|^#[0-9]+ [0-9.]+ v22' | sed 's/^#[0-9]* \(\[.*\]\)/\1/; s/^#[0-9]* [0-9.]* //'
```

```text
node@sha256:2dcba0c1231f6aeb65339ab6c76a46f4c1e5f697de5a48243abdcbf50edbc498
[1/2] FROM docker.io/library/node:22-alpine@sha256:2dcba0c1231f6aeb65339ab6c76a46f4c1e5f697de5a48243abdcbf50edbc498
v22.24.0
```

Digest `RepoDigests` dan olinadi va `FROM tag@digest` shaklida yoziladi: tag odamga o'qish uchun, digest esa aniq image uchun.

### Mashq: talablar bo'yicha base image tanlash

Starter eng KATTA image'ni qaytaradi. `pick(req)` ni talablarga mos eng kichik Node.js image'ni tanlaydigan qilib yozing.

```ops run
type Req = { libc?: "musl" | "glibc"; shell?: boolean; pkg?: "apk" | "apt" };

// Talablarga mos eng kichik Node.js image nomini (yoki null) qaytaring
function pick(req: Req): string | null {
  const catalog = ops.docker.images as Record<string, any>;
  // TODO: runtime === "node", libc/shell/pkg bo'yicha filtr, eng kichigini tanlang
  const names = Object.keys(catalog).filter((n) => catalog[n].runtime === "node");
  names.sort((a, b) => catalog[b].size - catalog[a].size);
  return names[0] ?? null;
}

for (const req of [{}, { shell: true }, { libc: "glibc" }, { libc: "glibc", shell: true }, { pkg: "apt" }, { libc: "musl", pkg: "apt" }] as Req[]) {
  console.log(JSON.stringify(req).padEnd(34), "->", pick(req));
}
```

```ops test
check("talab yo'q: eng kichik Node image (distroless)", () => pick({}) === "gcr.io/distroless/nodejs22-debian12");
check("shell kerak: eng kichigi alpine", () => pick({ shell: true }) === "node:22-alpine");
check("glibc + shell: slim", () => pick({ libc: "glibc", shell: true }) === "node:22-bookworm-slim");
check("musl: faqat alpine", () => pick({ libc: "musl" }) === "node:22-alpine");
check("apt kerak: slim (to'liq node:22 emas)", () => pick({ pkg: "apt" }) === "node:22-bookworm-slim");
check("mos image yo'q: null", () => pick({ libc: "musl", pkg: "apt" }) === null);
```

## Qachon qo'llamaslik kerak

- **Alpine'ni "eng kichik" deb ko'r-ko'rona tanlamang.** Native addon'li loyihada musl yig'ishni murakkablashtiradi (kompilyator, `python`, `make`), tayyor binarlar kelmasligi mumkin, xatti-harakat farqlari faqat production yukida chiqadi. Hajm ustunligi (slim'ga nisbatan o'nlab MB) pull vaqtida sezilmasligi mumkin.
- **Distroless'ni debug tayyorgarligisiz tanlamang.** `docker exec`, `curl`, `ps` yo'q. Jamoa ephemeral container (Kubernetes `kubectl debug`) yoki `:debug` image bilan ishlashni bilmasa, har muammo uzoqroq tekshiriladi.
- **To'liq `node:22` ni runtime'da ishlatmang.** 413 paket va 1.64 GB: hujum yuzasi va pull vaqti ortadi, foydasi yo'q. Build stage'ida ham ko'pincha slim yetadi.
- **`latest` va suzuvchi tag'larga tayanmang.** `node:22-alpine` bugun va ertaga turlicha bo'lishi mumkin; digest'siz build takrorlanmaydi. Digest bilan qotirib, yangilanish jarayoni yo'q bo'lsa, bu ham yomon: image eskiradi.
- **Hajm bo'yicha qaror qilishdan oldin o'lchang.** `docker images` ustuni store'ga bog'liq (containerd'da siqilgan nusxa qo'shiladi), tarmoq hajmi esa siqilgan layer'lar. Bir xil usulda o'lchang.
- **Scratch yoki static distroless faqat statik binar uchun.** Go yoki Rust'ning statik binari `gcr.io/distroless/static-debian12` (6.9 MB) ga mos, Node.js esa runtime va libc talab qiladi: Node.js uchun `scratch` bo'lmaydi.

## Production'da

- **Digest bilan qotiring va yangilanishni avtomatlashtiring.** `FROM node:22-alpine@sha256:...`, digest'ni dependency bot yoki rejali (haftalik) rebuild bilan yangilang. Sharh yoki changelog'da qaysi tag'dan olinganini yozing.
- **Build va runtime libc bir xil bo'lsin.** Alpine'da yig'ib distroless'ga ko'chirmang. Distroless uchun build stage'i `node:22-bookworm-slim` (glibc), `node_modules` tayyor binarlari bilan.
- **Non-root.** Official node image'lari `uid 0` bilan ishga tushadi: `USER node` (uid 1000) yozing. Distroless'da `:nonroot` (uid 65532) tag'i va `COPY --chown=nonroot:nonroot`. Katalogga yozish kerak bo'lsa (log, tmp) uni alohida ruxsat bering.
- **Skanerlang.** Base image'ni tanlash skaner natijasiga eng katta ta'sir qiladi (25-dars): to'liq image'dan slim'ga, undan distroless'ga o'tish paketlar sonini 413 dan 88 va 10 ga tushiradi. Distroless debian12 Node patch'i orqada qolishi mumkin: tarkibdagi Node versiyasini ham tekshiring.
- **Debug yo'lini oldindan tayyorlang.** Distroless'ni tanlagan jamoa `:debug-nonroot` image'ni yoki ephemeral container'ni oldindan sinab qo'ysin; incident vaqtida buni birinchi marta ishlatish kech.
- **Healthcheck shell'siz.** `HEALTHCHECK` o'rniga orkestrator probe'i yoki `node -e "fetch(...)"` bilan yozilgan kichik skript (`CMD ["node", "healthcheck.js"]` shell'siz shaklda).
- **Hajm byudjeti.** Servis image'ining maqsadli hajmini belgilang (masalan, 300 MB dan kam) va CI'da `docker history` yig'indisini tekshiring; bir xil o'lchov usuli bilan.

## Xulosa

- Base image libc (musl yoki glibc), shell, paket menejeri, standart foydalanuvchi va paketlar to'plamini belgilaydi. Tanlash o'qlari: libc mosligi, debug va healthcheck, hujum yuzasi, hajm, yangilanish.
- Real o'lchov (Docker 29, containerd): `node:22` 1.64 GB (413 paket), `node:22-bookworm-slim` 329 MB (88 paket), `node:22-alpine` 240 MB (19 paket), `gcr.io/distroless/nodejs22-debian12` 204 MB (10 paket). Bir xil servis: 1.64 GB, 345 MB, 258 MB va 223 MB.
- Glibc binari alpine'da `not found` (exit 127) beradi: yuklovchi yo'q. Build va runtime bitta libc oilasida bo'lsin.
- Distroless'da shell yo'q, entrypoint `/nodejs/bin/node`, `CMD` faqat skript yo'li, `:nonroot` uid 65532, debug uchun `:debug`. Standart tag `root`.
- Tag mutable: production'da digest bilan qotirib, yangilanishni avtomatlashtiring.
