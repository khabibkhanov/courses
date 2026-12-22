---
n: 17
slug: dockerfile
title: "Dockerfile asoslari: instruksiyalar, build context va .dockerignore"
summary: "Dockerfile - image'ni qadam-baqadam yig'adigan retsept. Dars har instruksiyaning nima qilishini (FROM, WORKDIR, COPY, ADD, RUN, ENV, ARG, USER, EXPOSE, CMD, ENTRYPOINT), qaysilari layer hosil qilishini va qaysilari faqat image config'ini o'zgartirishini ko'rsatadi. Keyin build context: `docker build .` dagi nuqta nima, nega `COPY ../x` ishlamaydi va `.dockerignore` qanday ishlaydi (`*.log` faqat ildizdagi fayllarni oladi, `**/*.log` hamma joydagisini). Real Docker 29 build'ida context 44 MB dan 180 baytgacha kamayadi va `.env` image'dan chiqib ketadi; laboratoriyada shu o'zgarish model build'ida o'lchanadi. Oxirida shell va exec form farqi (PID 1) va `.dockerignore` yozish mashqi."
duration: 55
sources:
  - id: dockerfile-ref
    note: "Instruksiyalar ro'yxati, shell va exec form, ARG va ENV ko'lami, COPY va ADD farqi, EXPOSE ma'nosi"
  - id: docker-build-context
    note: "Context turlari, .dockerignore joylashuvi va sintaksisi (filepath.Match, **, ! istisnolar, oxirgi mos qator hal qiladi), Dockerfile-specific ignore-fayl"
quiz:
  - q: "Katalog tuzilishi `repo/Dockerfile`, `repo/config/app.json`, `repo/service/` (ichida `package.json`). Siz `repo/service` ichidan `docker build -f ../Dockerfile .` ishga tushirdingiz va Dockerfile'da `COPY ../config/app.json /app/` bor. Natija qanday va nega?"
    options:
      - "Ishlaydi: Docker yo'lni Dockerfile joylashgan katalogdan nisbiy hisoblaydi"
      - "Ishlaydi: BuildKit `..` yo'lini ko'rib, ota katalogni context'ga o'zi qo'shadi"
      - "Xato: `repo/service` context'idan tashqaridagi fayl builder'ga yuborilmaydi"
      - "Xato: `-f` bilan context tashqarisidagi Dockerfile'ni ko'rsatib bo'lmaydi"
    answer: 2
    explain: "Context - `docker build` oxirgi argumenti (bu yerda `.`), Dockerfile joyi emas. Builder'ga faqat context yuboriladi, shuning uchun `..` orqali tashqariga chiqib bo'lmaydi. Yechim: build'ni `repo` ildizidan `docker build -f service/Dockerfile .` bilan ishga tushirish yoki `--build-context` bilan nomlangan ikkinchi context berish."
  - q: "`.dockerignore` da `*.log` yozilgan, lekin `logs/ingest.log` baribir image'ga tushdi. Sabab nima?"
    options:
      - "Naqshdagi `*` `/` dan o'tmaydi: hamma katalog uchun `**/*.log` kerak"
      - "`.dockerignore` katalog nomlarini tushunadi, fayl naqshlarini emas"
      - "Naqsh `!*.log` ko'rinishida yozilmasa, fayl istisno qilinmaydi"
      - "`.dockerignore` build'ni tezlashtiradi, image tarkibiga ta'sir qilmaydi"
    answer: 0
    explain: "Moslashtirish Go `filepath.Match` qoidalari bo'yicha ishlaydi: `*` va `?` `/` ni qamramaydi. `**` esa Docker qo'shgan maxsus belgi: istalgan sondagi katalog. Darsdagi real build'da `*.log` bilan 5 MB lik `logs/ingest.log` context'ga tushdi, `**/*.log` bilan tushmadi."
  - q: "Dockerfile'da `COPY . .` bor, context'da `.env` fayli (DATABASE_URL va parol) bor, `.dockerignore` yo'q. Keyingi qatorda `RUN rm /app/.env` qo'shsangiz nima bo'ladi?"
    options:
      - "Fayl image'dan butunlay yo'qoladi va image'ni tortgan hech kim o'qiy olmaydi"
      - "`rm` xato beradi, chunki `COPY` bilan kelgan fayllar keyingi qadamda read-only"
      - "Fayl build cache'da qoladi, registry'ga yuborilgan layer'larga esa tushmaydi"
      - "`.env` `COPY` layer'ida qoladi va uni image'ni olgan har kim o'qiy oladi"
    answer: 3
    explain: "Layer'lar o'zgarmas (10-darsda overlayfs va whiteout). `rm` faqat birlashtirilgan ko'rinishdan yashiradi, `COPY` layer'idagi baytlar registry'da ham, `docker save` tarida ham saqlanadi. To'g'ri yechim: `.env` ni `.dockerignore` bilan context'ga umuman kiritmaslik, sirni build vaqtida secret mount bilan berish (20-dars)."
  - q: "Dockerfile oxirida `CMD node src/server.js || echo \"server exited\"` (shell form) yozilgan, ilova SIGTERM'ni to'g'ri ushlaydi. Nega `docker stop` 10 soniya kutib 137 bilan tugatadi?"
    options:
      - "Node.js shell ostida `process.on('SIGTERM')` handler'ini ro'yxatga ololmaydi"
      - "Shell form'da PID 1 shell bo'lib qoladi va SIGTERM node jarayoniga yetib bormaydi"
      - "`docker stop` signalni exec form'dagi `ENTRYPOINT`ga yuboradi, `CMD`ga esa yubormaydi"
      - "`||` sababli shell node tugashini kutadi va o'zi SIGTERM'ni node'ga kechikib uzatadi"
    answer: 1
    explain: "Shell form'da buyruq `/bin/sh -c` ichida ishga tushadi. Shell ko'pincha oxirgi oddiy buyruqni `exec` qiladi, lekin `||`, `;` yoki pipe bo'lsa shell PID 1 bo'lib qoladi va SIGTERM'ni node'ga uzatmaydi (14-dars). Real tekshiruvda `docker stop` 10.15 soniya olib 137 berdi. Exec form (`CMD [\"node\", \"src/server.js\"]`) node'ni to'g'ridan-to'g'ri PID 1 qiladi."
  - q: "`EXPOSE 3000` yozilgan image'ni `docker run l17-api` bilan ishga tushirdingiz va brauzerdan `localhost:3000` ochilmadi. Nega?"
    options:
      - "`EXPOSE` portni xost'da ochadi, lekin u tasodifiy portga ulanadi, 3000 ga emas"
      - "`EXPOSE` image metadata'si xolos: xost portini `-p 3000:3000` bilan publish qilish kerak"
      - "`EXPOSE` TCP uchun `/tcp` qo'shimchasini talab qiladi, aks holda ochmaydi"
      - "`EXPOSE` ishlashi uchun `docker run`ga `--network bridge` ham berish kerak"
    answer: 1
    explain: "`EXPOSE` ilova qaysi portda tinglashini bildiradi va `ExposedPorts` config maydoniga yoziladi, ammo hech narsani publish qilmaydi (15-darsda port publish va NAT). Layer ham hosil qilmaydi: `docker history` da 0B."
  - q: "Dockerfile boshida `ARG NODE=22-alpine`, keyin `FROM node:${NODE}`, keyin `RUN echo \"v=$NODE\" > /v`. Fayl ichida nima bo'ladi?"
    options:
      - "`v=22-alpine`, chunki `ARG` qiymati butun Dockerfile bo'ylab ko'rinadi"
      - "Build xato bilan to'xtaydi: `$NODE` stage ichida e'lon qilinmagan"
      - "`v=` (bo'sh): `FROM` oldidagi `ARG` stage ichida avtomatik ko'rinmaydi"
      - "`v=node:22-alpine`, chunki `FROM` qiymati `$NODE`ga yoziladi"
    answer: 2
    explain: "Birinchi `FROM` dan oldingi ARG global hisoblanadi, lekin faqat `FROM` argumentlarida ishlatiladi. Stage ichida ko'rinishi uchun `FROM` dan keyin `ARG NODE` ni qayta yozish kerak. Laboratoriya modeli buni aynan shunday ko'rsatadi."
task:
  title: ".dockerignore yozish"
  prompt: |
    `makeIgnore()` funksiyasi `.dockerignore` fayl matnini qaytarsin. Talablar (ingest-api loyihasi):

    - `.git` va `.env` context'ga tushmasin, lekin `.env.example` tushsin.
    - `node_modules` hamma chuqurlikda (`packages/shared/node_modules` ham) chiqarib tashlansin.
    - `.log` bilan tugaydigan fayllar hamma chuqurlikda chiqarib tashlansin (`logs/app.log` ham).
    - Markdown fayllar chiqarib tashlansin, lekin ildizdagi `README.md` qolsin.
    - `src/server.js` va `package.json` albatta qolsin.

    Starter'dagi naqshlar faqat ildizdagi fayllarni oladi va `.env*` `.env.example` ni ham o'chiradi. Testlar `ops.docker.dockerignore(matn)` matcher'i bilan har yo'lni tekshiradi va oxirida build context hajmini solishtiradi.
  lang: ts
  starter: |
    // .dockerignore matnini qaytaring (har qator bitta naqsh)
    function makeIgnore(): string {
      // TODO: nested node_modules, hamma chuqurlikdagi *.log, .env.example istisnosi, *.md va README.md
      return [".git", "node_modules", ".env*", "*.log"].join("\n");
    }

    const ig = ops.docker.dockerignore(makeIgnore());
    for (const p of [".git/HEAD", "node_modules/a/index.js", "packages/shared/node_modules/b/index.js", ".env", ".env.example", "logs/app.log", "docs/guide.md", "README.md", "src/server.js"]) {
      console.log(ig(p) ? "chiqarildi" : "qoldi     ", p);
    }
  solution: |
    // .dockerignore matnini qaytaring (har qator bitta naqsh)
    function makeIgnore(): string {
      return [".git", ".env", "**/node_modules", "**/*.log", "**/*.md", "!README.md"].join("\n");
    }

    const ig = ops.docker.dockerignore(makeIgnore());
    for (const p of [".git/HEAD", "node_modules/a/index.js", "packages/shared/node_modules/b/index.js", ".env", ".env.example", "logs/app.log", "docs/guide.md", "README.md", "src/server.js"]) {
      console.log(ig(p) ? "chiqarildi" : "qoldi     ", p);
    }
  solutionNotes: |
    - `node_modules` ildizdagini oladi, ichki `packages/shared/node_modules` ni emas: chunki naqsh context ildiziga nisbatan va `*` `/` dan o'tmaydi. `**/node_modules` istalgan chuqurlikni oladi.
    - `.env*` `.env.example` ni ham o'chiradi. Aniq `.env` yozing yoki `.env*` dan keyin `!.env.example` qo'shing: oxirgi mos qator hal qiladi.
    - `**/*.md` hamma markdown'ni oladi, `!README.md` esa ildizdagi bitta faylni qaytaradi. Istisno qatori o'chirish qatoridan keyin turishi shart; teskari tartibda u hech narsa qilmaydi.
    - `.dockerignore` o'zi va `Dockerfile` ni chiqarsangiz ham builder ularni baribir oladi, faqat `COPY` bilan image'ga ko'chirib bo'lmaydi.
  checklist:
    - "`.git` va `.env` chiqariladi, `.env.example` qoladi"
    - "`node_modules` va `*.log` hamma chuqurlikda `**/` bilan chiqariladi"
    - "Markdown chiqariladi, `!README.md` o'chirish qatoridan keyin turadi"
    - "Kod fayllari (`src/server.js`, `package.json`) hech qachon chiqarilmaydi"
---

## Muammo

Jamoa `ingest-api` ni Docker bilan yig'a boshladi. Birinchi `docker build .` lokal mashinada 20 soniya, CI'da bir daqiqadan oshiq ketdi va chiqishda `transferring context: 44.40MB` ko'rindi. Ilovaning o'zi bir necha kilobayt. Keyin xavfsizlik tekshiruvi image'ni ochib, `/app/.env` ichida `DATABASE_URL` ni parol bilan topdi. Dockerfile'da `COPY . .` yagona qator, xolos.

Ikkala muammo bitta sabab bilan bog'liq: `docker build` buyrug'idagi nuqta nimani anglatishini va `COPY` builder'ga yuborilgan nimani ko'rishini bilmaslik. Bu darsda Dockerfile instruksiyalari, build context va `.dockerignore` qanday ishlashini ko'ramiz. Keyingi darslar (cache, multi-stage, BuildKit) shu asosga quriladi.

## Asosiy g'oya

Dockerfile - oddiy matn fayl: har qatorda bitta instruksiya. Builder ularni yuqoridan pastga bajaradi. Fayl tizimini o'zgartiradigan instruksiya (`RUN`, `COPY`, `ADD`) yangi layer hosil qiladi (9-10-darslarda layer va overlayfs), qolganlari faqat image config'iga (`env`, `cmd`, `user`, `exposed ports`) yozuv qo'shadi.

### Build context

`docker build .` dagi `.` Dockerfile joyi emas, **build context**: client builder'ga yuboradigan fayllar to'plami. Docker 29'da `docker build` BuildKit orqali ishlaydi (13-darsda arxitektura) va BuildKit faqat `COPY`/`ADD` haqiqatan so'ragan fayllarni o'qiydi, shu bilan birga context'ni build ishga tushishidan oldin `.dockerignore` bilan filtrlaydi. Context turlari: lokal katalog, tar arxiv, git repository URL'i, stdin. Dockerfile alohida joyda bo'lsa `-f` bilan ko'rsatiladi, lekin `COPY` baribir context ildiziga nisbatan ishlaydi. Shu sababli `COPY ../config.json .` xato beradi: context'dan tashqaridagi fayl builder'ga yuborilmagan. Bir nechta manba kerak bo'lsa, `--build-context nom=yo'l` nomlangan ikkinchi context beradi va `COPY --from=nom` bilan olinadi.

### Instruksiyalar

| Instruksiya | Nima qiladi | Layer? |
|---|---|---|
| `FROM image AS nom` | yangi stage, base image | base layer'lar |
| `WORKDIR /app` | ishchi katalog (yo'q bo'lsa yaratadi) | katalog yaratsa ha |
| `COPY src dst` | context'dan (yoki boshqa stage'dan) fayl nusxalash | ha |
| `ADD src dst` | `COPY` + lokal tar'ni ochish, URL va git manbalar | ha |
| `RUN buyruq` | build vaqtida buyruqni bajaradi | ha |
| `ENV K=V` | image'ga va keyingi `RUN` larga muhit o'zgaruvchisi | yo'q (config) |
| `ARG K=V` | faqat build vaqtidagi o'zgaruvchi | yo'q |
| `USER nom` | keyingi `RUN` va konteyner jarayoni foydalanuvchisi | yo'q |
| `EXPOSE 3000` | ilova porti haqida metadata, port ochmaydi | yo'q |
| `CMD`, `ENTRYPOINT` | konteyner ishga tushganda bajariladigan buyruq | yo'q |
| `HEALTHCHECK`, `LABEL`, `STOPSIGNAL` | config maydonlari | yo'q |

`COPY` va `ADD` orasidan odatda `COPY` tanlanadi: u aniq va oldindan aytib bo'ladigan. `ADD` lokal `.tar.gz` ni avtomatik ochadi va URL'dan yuklaydi, bu kutilmagan xatti-harakatga olib kelishi mumkin. `ENV` qiymati image ichida qoladi va har konteynerga o'tadi, `ARG` esa runtime'da yo'q, lekin `docker history` da ko'rinadi (sirlar uchun yaramaydi, 20-dars).

### Shell va exec form

`RUN`, `CMD`, `ENTRYPOINT` ikki shaklda yoziladi. Shell form (`CMD node src/server.js`) buyruqni `/bin/sh -c` ga beradi: shell o'zgaruvchi almashtirish va `&&`, `||` beradi. Ba'zi shell'lar (busybox `ash`, `bash`) oxirgi oddiy buyruqni `exec` qilib, o'zini almashtiradi va shunda PID 1 ilova bo'ladi, lekin bu shell va buyruq satriga bog'liq tasodif, kafolat emas: `||` yoki `;` bilan shell PID 1 bo'lib qoladi. Exec form (`CMD ["node", "src/server.js"]`) JSON massiv: shell'siz to'g'ridan-to'g'ri jarayon ishga tushadi va PID 1 shu jarayon. SIGTERM'ni ilova o'zi ushlashi uchun (14-dars va 55-dars graceful shutdown) `CMD` va `ENTRYPOINT` uchun exec form yozing. `RUN` uchun shell form odatiy: u yerda zanjir `&&` kerak.

## Chuqurroq: .dockerignore va qatlamlar

`.dockerignore` context ildizida turadi (yoki Dockerfile yonida `Dockerfile.dockerignore` nomi bilan, u ustun bo'ladi). Builder context'ni yuborishdan oldin shu naqshlar bo'yicha filtrlaydi. Qoidalar:

- Moslashtirish Go `filepath.Match` bo'yicha: `*` va `?` `/` belgisini qamramaydi. Shuning uchun `*.log` faqat ildizdagi `error.log` ni oladi, `logs/error.log` ni emas.
- `**` istalgan sondagi katalog (nol ham): `**/*.log`, `**/node_modules`.
- Naqshlar context ildiziga nisbatan; boshidagi va oxiridagi `/` e'tiborga olinmaydi.
- `!` bilan boshlangan qator istisno: **oxirgi mos qator** hal qiladi. `*.md` keyin `!README.md` ildizdagi README'ni qaytaradi; tartib teskari bo'lsa istisno hech narsa qilmaydi.
- `Dockerfile` va `.dockerignore` ni ro'yxatga yozsangiz ham builder ularni oladi (build uchun kerak), faqat `COPY` bilan image'ga ko'chirib bo'lmaydi.

Ignore qilish ikki foyda beradi: context kichrayadi (yuborish tezlashadi, ayniqsa uzoq builder'da) va `COPY . .` kesh kaliti keraksiz fayllar o'zgarishidan buzilmaydi (18-darsda). Lekin u asosan **xavfsizlik chegarasi** ham: ignore qilingan fayl context'ga tushmaydi, demak `COPY` unga yeta olmaydi.

Layer ham bir nuqtada hal qiluvchi. `COPY . .` bilan tushgan `.env` ni keyingi `RUN rm /app/.env` bilan o'chirib bo'lmaydi: `COPY` layer'idagi baytlar yangi layer'da faqat whiteout bilan yashirinadi (10-dars), image'ni tortgan har kim eski layer'ni ochib o'qiy oladi. Sirdan himoya yo'li: uni context'ga kiritmaslik (`.dockerignore`) yoki build vaqtida secret mount bilan berish (20-dars).

Dockerfile birinchi qatorida `# syntax=docker/dockerfile:1` direktivasi (parser direktivasi) BuildKit'ga qaysi Dockerfile frontend versiyasini ishlatishni aytadi. Kurs davomida ko'rinadigan `--mount` bayroqlari va heredoc kabi imkoniyatlar shu frontend orqali keladi (20-dars).

## Misol: context va instruksiyalar

Quyidagi laboratoriya bloki `ingest-api` loyihasini model builder'da yig'adi: context'da ongli ravishda `node_modules` (21 MB native modul), `.git` (38 MB), log va `.env` bor. Avval `.dockerignore`siz, keyin u bilan.

```ops run
const df = `FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
CMD ["node", "src/server.js"]
`;
const files = {
  "package.json": JSON.stringify({ name: "ingest-api", version: "1.0.0", dependencies: { fastify: "^5.2.0", pg: "^8.13.0" } }),
  "package-lock.json": "{}",
  "src/server.js": "require('fastify')().listen({ port: 3000 });\n",
  "README.md": "# ingest-api\n",
  ".env": "DATABASE_URL=postgres://tracker:s3cret@db/tracker\n",
  ".git/objects/pack/pack-1.pack": { content: "x", size: 38000000 },
  "node_modules/sharp/build/Release/sharp-darwin-arm64.node": { content: "x", size: 21000000 },
  "logs/ingest.log": { content: "x", size: 5000000 },
};
const ctxLine = (r: any) => r.logs.filter((l: string) => l.includes("transferring context")).at(-1);
const copyOf = (r: any) => r.steps.find((s: any) => s.instruction === "COPY . .");

const a = ops.docker.build(df, files);
console.log("ignore yo'q:", ctxLine(a), "| COPY . . fayl:", copyOf(a).files.filter((f: any) => f.type !== "dir").length);
console.log(".env image ichida:", copyOf(a).files.some((f: any) => f.path === "/app/.env"));

const b = ops.docker.build(df, { ...files, ".dockerignore": ".git\nnode_modules\n.env\n*.log\n" });
console.log("ignore bor: ", ctxLine(b), "| COPY . . fayl:", copyOf(b).files.filter((f: any) => f.type !== "dir").map((f: any) => f.path.replace("/app/", "")).join(", "));
```

```text
ignore yo'q: #5 transferring context: 64MB done | COPY . . fayl: 8
.env image ichida: true
ignore bor:  #5 transferring context: 5MB done | COPY . . fayl: package.json, package-lock.json, src/server.js, README.md, logs/ingest.log, .dockerignore
```

Birinchi build'da context 64 MB, `COPY . .` sakkizta faylni oladi, shu jumladan `.env`. `.dockerignore` bilan `.git`, `node_modules`, `.env` ketdi. Lekin `logs/ingest.log` qoldi va context 5 MB bo'lib turibdi: `*.log` faqat ildizdagi fayllarni oladi. Xato aynan shu, mashqda shuni tuzatamiz.

### Real Docker 29: shu tajriba

Xuddi shu loyiha real Docker 29.9.3 (BuildKit) bilan, shu muhitda. Build konteynerlari bu muhitda tashqi registry'ga chiqolmaydi, shuning uchun `npm ci` oldindan to'ldirilgan npm keshidan `--offline` ishlaydi va kesh `--build-context npmcache=...` bilan nomlangan context sifatida beriladi (u loyiha context'iga kirmaydi). Dockerfile qolgan qismi yuqoridagidek.

```bash
docker build --build-context npmcache=/tmp/l17/npmcache --progress=plain -t l17-api:noignore . 2>&1 | grep "transferring context"
docker run --rm l17-api:noignore sh -c 'ls -A /app; cat /app/.env'
```

```text
#4 transferring context: 2B done
#7 transferring context: 44.40MB 0.4s done
.env
.git
Dockerfile
README.md
logs
node_modules
package-lock.json
package.json
src
DATABASE_URL=postgres://tracker:s3cret@db/tracker
```

`#4` - `.dockerignore` ni o'qish (fayl yo'q, 2 bayt), `#7` - haqiqiy context: 44.40 MB. Image'ning `/app` papkasida `.env` va `.git` bor va parol `cat` bilan o'qiladi. Endi `.dockerignore` (`.git`, `.env`, `**/node_modules`, `**/*.log`) bilan:

```bash
docker build --build-context npmcache=/tmp/l17/npmcache --progress=plain -t l17-api:ignore . 2>&1 | grep "transferring context"
docker run --rm l17-api:ignore sh -c 'ls -A /app; cat /app/.env'
docker images --format 'table {{.Repository}}:{{.Tag}}\t{{.Size}}' | grep l17-api
```

```text
#4 transferring context: 100B done
#7 transferring context: 180B 0.4s done
README.md
logs
node_modules
package-lock.json
package.json
src
cat: can't open '/app/.env': No such file or directory
l17-api:noignore                              315MB
l17-api:ignore                                261MB
```

Context 44.40 MB dan 180 baytga tushdi, `.env` image'da yo'q, image 54 MB kichik (`.git` va xost'ning `node_modules` papkasi chiqdi). Bu hajm `docker images` dagi ochilgan (uncompressed) o'lchov. Bitta tekshiruv: faqat `*.log` yozsak (`**/` siz):

```bash
printf '.git\n.env\n**/node_modules\n*.log\n' > .dockerignore
docker build --build-context npmcache=/tmp/l17/npmcache --progress=plain -t l17-api:tmp . 2>&1 | grep "transferring context"
docker run --rm l17-api:tmp ls -l /app/logs
```

```text
#4 transferring context: 72B done
#7 transferring context: 5.00MB 0.0s done
total 4884
-rw-r--r--    1 root     root       5000000 Dec 16 03:17 ingest.log
```

Real BuildKit ham laboratoriya modeli kabi: `*.log` ildizdan pastdagi `logs/ingest.log` ni olmadi, 5 MB context'da qoldi.

### Qatlamlar va config

Image tarixi qaysi instruksiya layer hosil qilganini ko'rsatadi:

```bash
docker history l17-api:ignore --format 'table {{.CreatedBy}}\t{{.Size}}' | head -7
```

```text
CREATED BY                                      SIZE
CMD ["node" "src/server.js"]                    0B
COPY . . # buildkit                             57.3kB
RUN /bin/sh -c npm ci --omit=dev --offline -…   19.5MB
COPY package.json package-lock.json ./ # bui…   41kB
WORKDIR /app                                    8.19kB
CMD ["node"]                                    0B
```

`CMD` 0B: faqat config. `WORKDIR` 8.19kB: katalog yaratdi. `RUN npm ci` 19.5 MB `node_modules`. Pastdagi `CMD ["node"]` base image'dan keladi, bizning `CMD` ni ustiga yozadi (tarixda ikkalasi ham turadi).

### Exec va shell form

```ops run
const base = `FROM node:22-alpine\nWORKDIR /app\nCOPY . .\n`;
const ctx = { "src/server.js": "require('fastify')().listen({ port: 3000 });\n" };
const sh = ops.docker.build(base + `CMD node src/server.js || echo "server exited"\n`, ctx);
const ex = ops.docker.build(base + `CMD ["node", "src/server.js"]\n`, ctx);
console.log("shell form:", JSON.stringify(sh.command), "PID 1 shell:", sh.pid1Shell);
console.log("exec form: ", JSON.stringify(ex.command), "PID 1 shell:", ex.pid1Shell);

const e = new ops.docker.Engine();
e.run(sh, { name: "api-shell", app: { handlesSigterm: true, shutdownSeconds: 1, pid1Shell: sh.pid1Shell } });
e.run(ex, { name: "api-exec", app: { handlesSigterm: true, shutdownSeconds: 1, pid1Shell: ex.pid1Shell } });
e.advance(2);
console.log("docker stop exit kodi:", "shell", e.stop("api-shell").exitCode, "| exec", e.stop("api-exec").exitCode);
```

```text
shell form: ["docker-entrypoint.sh","/bin/sh","-c","node src/server.js || echo \"server exited\""] PID 1 shell: true
exec form:  ["docker-entrypoint.sh","node","src/server.js"] PID 1 shell: false
docker stop exit kodi: shell 137 | exec 0
```

Shell form'da `docker-entrypoint.sh` oxirida `exec` bilan `sh -c "node ... || echo ..."` ni ishga tushiradi va PID 1 shell bo'lib qoladi: SIGTERM node'ga yetmaydi, `docker stop` 10 soniya (model sekundlari) kutib SIGKILL yuboradi, exit kodi 137. Exec form'da node o'zi PID 1, signalni ushlaydi va 0 bilan chiqadi. Model shell form'ni har doim "shell PID 1" deb hisoblaydi; real shell'lar soddaroq buyruqni `exec` qilishi mumkin, shuning uchun real tekshiruv ham kerak. Ikkala image'ni shu muhitda (Alpine, busybox `sh`) ishga tushiramiz. Ilova SIGTERM'ni ushlaydigan kichik server (`process.on("SIGTERM", ...)`), `l17-pid1:shell` da `CMD node src/server.js || echo "server exited"`, `l17-pid1:exec` da exec form:

```bash
for v in shell exec; do
  docker run -d --name l17-$v l17-pid1:$v >/dev/null; sleep 1
  echo "== $v"
  docker exec l17-$v sh -c 'for p in /proc/[0-9]*; do echo "$(basename $p) $(tr "\0" " " < $p/cmdline)"; done' | sort -n | head -2 | cut -c1-60
  s=$(date +%s.%N); docker stop l17-$v >/dev/null; e=$(date +%s.%N)
  echo "docker stop: $(echo "$e - $s" | bc | cut -c1-5) s, $(docker inspect l17-$v --format 'exit={{.State.ExitCode}}')"
  docker rm -f l17-$v >/dev/null
done
```

```text
== shell
1 /bin/sh -c node src/server.js || echo "server exited"
8 node src/server.js
docker stop: 10.15 s, exit=137
== exec
1 node src/server.js
14 sh -c for p in /proc/[0-9]*; do echo "$(basename $p) $(tr
docker stop: .1628 s, exit=0
```

Real natija modeldagi bilan bir xil: shell form'da PID 1 `/bin/sh`, node 8-jarayon va signal olmaydi; `docker stop` 10.15 soniyadan keyin SIGKILL yuboradi (137). Exec form'da PID 1 node, to'xtash 0.16 soniya va exit kodi 0. Faqat `CMD node src/server.js` (bitta oddiy buyruq) bo'lganda busybox shell uni `exec` qilgani ham kuzatildi, lekin bunga tayanmang.

### Mashq: .dockerignore yozish

Starter naqshlari faqat ildizdagi fayllarni oladi va `.env*` `.env.example` ni ham o'chiradi. Funksiyani to'g'rilang.

```ops run
// .dockerignore matnini qaytaring (har qator bitta naqsh)
function makeIgnore(): string {
  // TODO: nested node_modules, hamma chuqurlikdagi *.log, .env.example istisnosi, *.md va README.md
  return [".git", "node_modules", ".env*", "*.log"].join("\n");
}

const ig = ops.docker.dockerignore(makeIgnore());
for (const p of [".git/HEAD", "node_modules/a/index.js", "packages/shared/node_modules/b/index.js", ".env", ".env.example", "logs/app.log", "docs/guide.md", "README.md", "src/server.js"]) {
  console.log(ig(p) ? "chiqarildi" : "qoldi     ", p);
}
```

```ops test
const matcher = ops.docker.dockerignore(makeIgnore());
const out = (p: string) => matcher(p);
check(".git va .env chiqariladi", () => out(".git/HEAD") && out(".env"));
check(".env.example context'da qoladi", () => !out(".env.example"));
check("ildizdagi va ichki node_modules chiqariladi", () => out("node_modules/a/index.js") && out("packages/shared/node_modules/b/index.js"));
check("*.log hamma chuqurlikda chiqariladi", () => out("debug.log") && out("logs/app.log") && out("a/b/c/x.log"));
check("markdown chiqariladi, ildizdagi README.md qoladi", () => out("docs/guide.md") && out("CHANGELOG.md") && !out("README.md"));
check("kod fayllari qoladi va context kichrayadi", () => {
  if (out("src/server.js") || out("package.json")) return false;
  const files: Record<string, any> = { "package.json": "{}", "src/server.js": "x", ".env": "s", ".git/pack": { content: "x", size: 30e6 }, "a/node_modules/m.node": { content: "x", size: 20e6 }, "logs/app.log": { content: "x", size: 5e6 } };
  const r = ops.docker.build("FROM alpine:3.22\nCOPY . /app/\n", { ...files, ".dockerignore": makeIgnore() });
  return r.steps.find((s: any) => s.instruction.startsWith("COPY")).size < 1e5;
});
```

## Qachon qo'llamaslik kerak

- **`.dockerignore` xavfsizlik kafolati emas.** U faqat context'ni filtrlaydi. Sir fayllari Git tarixida, CI muhitida yoki boshqa `COPY` manbasida bo'lsa, ular baribir image'ga tushishi mumkin. Sirlar uchun secret mount (20-dars) va image'ni skanerlash (25-dars).
- **`COPY . .` har doim ham yomon emas, lekin keng.** Kichik loyihada yetarli; katta repo'da va monorepo'da aniq yo'llar (`COPY src ./src`) cache'ni ham, auditni ham yaxshilaydi.
- **`ADD` uzoq URL'lar uchun tavsiya etilmaydi.** Yuklangan fayl uchun checksum yo'q bo'lsa, build takrorlanmaydi; versiyali URL va tekshiruvli `RUN curl` (yoki `ADD --checksum`) aniqroq.
- **Katta binary'larni context'da saqlamang.** Build artifact, DB dump, video context'ni shishiradi. `.dockerignore` yoki alohida volume/registry yaxshiroq.
- **Dockerfile'ni deploy skripti sifatida ishlatmang.** `RUN` build vaqtida bajariladi; ma'lumotlar bazasi migratsiyasi yoki tashqi servisga so'rov build ichida emas, deploy bosqichida (41-dars).

## Production'da

- Har yangi repo'da birinchi bo'lib `.dockerignore` yozing: `.git`, `**/node_modules`, `.env*` (istisno `!.env.example`), `**/*.log`, `dist` (agar build ichida yig'ilsa), IDE va OS fayllari.
- Build chiqishida `transferring context:` qatorini kuzating. Bir necha MB dan oshgan context shubhali: `docker buildx build --progress=plain` yoki `docker build --progress=plain` bilan qayta ishga tushirib, nima kirayotganini toping.
- Tayyor image'ni tekshiring: `docker run --rm img ls -A /app` va `docker history img`. Ichida `.env`, `.git`, `Dockerfile`, test fixture'lar yo'qligiga ishonch hosil qiling.
- `CMD` va `ENTRYPOINT` ni exec form'da yozing. `docker inspect --format '{{.Config.Cmd}}' img` bilan tekshiring.
- `# syntax=docker/dockerfile:1` ni birinchi qatorga qo'ying: frontend versiyasi tasodifan o'zgarmasin va keyingi darslardagi mount bayroqlari ishlasin.

## Xulosa

- Context - `docker build` oxirgi argumenti; builder faqat shuni ko'radi. `COPY ../x` xato beradi, Dockerfile joyi context'ni belgilamaydi.
- Fayl tizimini o'zgartiradigan instruksiya (`RUN`, `COPY`, `ADD`) layer hosil qiladi; `ENV`, `ARG`, `USER`, `EXPOSE`, `CMD` faqat config. `EXPOSE` port ochmaydi.
- `.dockerignore`da `*` `/` dan o'tmaydi: hamma chuqurlik uchun `**/`; `!` istisnoda oxirgi mos qator hal qiladi. Real build'da context 44.40 MB dan 180 baytgacha tushdi.
- `COPY . .` bilan kirgan sirni keyingi `RUN rm` o'chirmaydi: layer'lar o'zgarmas. Sirni context'ga kiritmang.
- `CMD` va `ENTRYPOINT` uchun exec form (`["node", "src/server.js"]`): shell form'da PID 1 shell bo'ladi va SIGTERM ilovaga yetmaydi.
