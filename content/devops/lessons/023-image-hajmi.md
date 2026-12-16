---
n: 23
slug: image-hajmi
title: "Image hajmi va reproducible build"
summary: "Image hajmi qayerdan keladi va uni qanday kichraytirish mumkin: layer'larning o'zgarmasligi (keyingi qatlamda `rm` hajmni qaytarmaydi), `chown -R` nusxasi, paket menejeri keshlari, `.dockerignore`, base image tanlovi. Real `docker history` va `docker image ls` o'lchovlari. Ikkinchi qism: reproducible build, ya'ni bir xil kirishdan bit-bit bir xil image. Nima uni buzadi (vaqt belgilari, harakatlanuvchi tag'lar, lock'siz o'rnatish), `SOURCE_DATE_EPOCH` va `rewrite-timestamp` bilan real buildx tajribasi va laboratoriyada layer digest'larini solishtirish."
duration: 55
sources:
  - id: docker-best-practices
    note: "Kichik image: multi-stage, keraksiz paket o'rnatmaslik, `.dockerignore`, base image'ni digest bilan qadash, bir RUN'da tozalash"
  - id: source-date-epoch
    note: "`SOURCE_DATE_EPOCH` konvensiyasi: build natijasidagi vaqt belgilarini bitta qiymatga qadash"
  - id: docker-reproducible
    note: "Reproducible build amaliyoti: pinned kirishlar va vaqt belgilarini boshqarish"
  - id: buildkit-repro
    note: "BuildKit'da `SOURCE_DATE_EPOCH` build-arg va `rewrite-timestamp` eksport opsiyasi"
quiz:
  - q: "Dockerfile'da ikki qator bor: `RUN curl -o /tmp/dist.tgz https://.../dist.tgz && tar xf /tmp/dist.tgz -C /opt` va keyingi qator `RUN rm /tmp/dist.tgz`. Image kichrayadimi?"
    options:
      - "Yo'q: fayl avvalgi layer'da qoladi, `rm` faqat yangi layer'ga whiteout yozadi. Pull'da fayl baribir yuklanadi. Yuklash va o'chirishni bitta `RUN` ga yoki build bosqichiga ko'chirish kerak"
      - "Ha, `rm` fayl tizimidan faylni o'chiradi va image hajmi shuncha kamayadi"
      - "Faqat disk hajmi kamayadi, registry'dagi hajm emas, lekin pull vaqti qisqaradi"
      - "Docker build oxirida layer'larni avtomatik siqib birlashtiradi"
    answer: 0
    explain: "Layer'lar o'zgarmas va faqat qo'shiladi. `rm` ushbu fayl uchun whiteout yozadi, asl baytlar eski layer'da. Real o'lchovda 20 MB fayl yaratib o'chirgan image CONTENT SIZE'ida 20 MB ortiqcha edi; bitta RUN'da yaratib o'chirgan image esa kichik qoldi. Docker layer'larni o'zi birlashtirmaydi."
  - q: "`COPY . .` dan keyin `RUN chown -R node:node /app` yozildi. `/app` 10 MB. Image qanchaga kattalashadi?"
    options:
      - "Deyarli kattalashmaydi, chunki faqat metadata o'zgaradi"
      - "Hech qancha, chown layer hosil qilmaydi"
      - "Fayllar hajmicha, ya'ni 10 MB ga: `chown` har fayl uchun yangi nusxa yozadi (copy-up), layer o'sha fayllarning to'liq nusxasini saqlaydi; `COPY --chown` bu nusxani oldini oladi"
      - "Faqat o'zgargan fayllar soniga qarab"
    answer: 2
    explain: "overlay fayl tizimida egasini o'zgartirish faylni pastki layer'dan yuqoriga copy-up qiladi. Real o'lchov: `chown -R` layer'i 10 MB, `COPY` layer'i 10 MB, jami 20 MB; `COPY --chown` bilan 10 MB. Shuning uchun egalik `COPY --chown` yoki `ADD --chown` bilan beriladi."
  - q: "Bir xil Dockerfile va bir xil kod bilan ikki marta `docker build --no-cache` ishga tushirildi, image digest'lari har safar boshqacha. Qaysi ro'yxat sabablarning aniq va to'liq javobi?"
    options:
      - "Docker tasodifiy son qo'shadi"
      - "Image config'dagi `created` va history vaqtlari hamda layer ichidagi fayl vaqt belgilari (mtime) har build'da yangi; layer tar'i va config digest'i shu baytlardan hisoblanadi. Qo'shimcha manba: harakatlanuvchi tag va lock'siz o'rnatish"
      - "Registry digest'ni push paytida qayta hisoblaydi"
      - "Digest faqat COPY'dagi fayllar mazmunidan hisoblanadi, shuning uchun farq bo'lmasligi kerak"
    answer: 1
    explain: "Digest baytlarning xeshi. Config'dagi `created` va RUN yaratgan fayllarning mtime'i har build'da o'zgaradi, shuning uchun baytlar va digest ham. Real tajribada faqat `SOURCE_DATE_EPOCH` va `rewrite-timestamp=true` birga berilganda digest'lar mos tushdi."
  - q: "Jamoa `--build-arg SOURCE_DATE_EPOCH=1700000000` qo'shdi, lekin ikki build'ning manifest digest'lari hali ham har xil. Image config'dagi `created` esa bir xil. Nima yetishmayapti?"
    options:
      - "`SOURCE_DATE_EPOCH` faqat Windows'da ishlaydi"
      - "Build'ni `--no-cache` bilan emas, keshli ishga tushirish kerak"
      - "Layer ichidagi fayllarning vaqt belgilari hali qadalmagan: image exporter'ga `rewrite-timestamp=true` berish kerak"
      - "Docker Hub'ga push qilish kerak, lokal build reproducible bo'lmaydi"
    answer: 2
    explain: "BuildKit hujjatiga ko'ra `SOURCE_DATE_EPOCH` build arg config va history vaqtlarini qadaydi, layer ichidagi fayl vaqtlari uchun esa `rewrite-timestamp=true` exporter opsiyasi kerak. Darsdagi real tajribada faqat SDE: `created` bir xil, layer digest'lari har xil. SDE va rewrite birga: manifest digest bir xil."
  - q: "Dockerfile: `FROM node:22-alpine`, `RUN npm install`, lock fayl `.dockerignore` ga qo'shilgan. Ikki hafta o'tib shu commit'dan qayta build qilingan image boshqacha ishlayapti. Qaysi uchta kirish qadalmagan?"
    options:
      - "Faqat Node versiyasi"
      - "Kod, Dockerfile va CPU turi"
      - "Faqat npm cache"
      - "Base image (tag harakatlanadi, digest bilan qadalmagan), npm paketlari (lock'siz `npm install` yangi minor/patch oladi) va build vaqti belgilari"
    answer: 3
    explain: "Reproducible build uchun kirishlar qadalishi kerak: base image digest bilan (`FROM node:22-alpine@sha256:...`), paketlar lock fayl va `npm ci` bilan, vaqt `SOURCE_DATE_EPOCH` bilan. Tag o'zgaruvchan ko'rsatkich, digest esa o'zgarmas."
  - q: "Laboratoriyada ikki image'ning layer digest'lari ro'yxatini solishtirdik: 1-layer bir xil, 2-layer boshqa, 3-layer yana bir xil. Pull'da nima yuklanadi va nega ehtiyot bo'lish kerak?"
    options:
      - "Faqat 2-layer yuklanadi, boshqalari o'tkazib yuboriladi: layer'lar digest bo'yicha mustaqil saqlanadi, lekin build cache zanjir bo'yicha ishlaydi (2-qatlam o'zgarsa 3-qatlam qayta quriladi, garchi natijasi bir xil bo'lsa ham)"
      - "Hamma layer qayta yuklanadi, chunki manifest o'zgargan"
      - "Faqat 3-layer yuklanadi"
      - "Hech narsa yuklanmaydi, chunki Docker image'larni 'id' bo'yicha taqqoslaydi"
    answer: 0
    explain: "Registry va pull layer'larni digest bo'yicha saqlaydi va faqat yo'q layer'larni yuklaydi. Cache esa boshqacha: kalit oldingi layer'ga bog'liq (18-dars), shuning uchun oraliq layer o'zgarsa keyingilar qayta quriladi. Natija layer digest'i bir xil bo'lishi mumkin (reproducible fayl vaqtlari bilan), lekin build vaqti yo'qotiladi."
task:
  title: "Layer digest'larini solishtirish va pull hajmi"
  prompt: |
    Ikkita funksiya yozing:

    - `firstDivergence(a, b)` - ikki layer digest ro'yxatini solishtiradi va birinchi farq qiluvchi indeksni qaytaradi. Ro'yxatlardan biri ikkinchisining prefiksi bo'lsa, qisqa ro'yxat uzunligini qaytaradi. Ro'yxatlar bir xil bo'lsa `-1`.
    - `pullBytes(have, layers)` - node'da allaqachon bor digest'lar (`have`) va image layer'lari (`{ digest, size }`) berilgan. Registry'dan yuklanishi kerak bo'lgan jami baytni qaytaradi. Yo'q layer yuklanadi, bor layer yuklanmaydi, bir xil digest ikki marta uchrasa bir marta hisoblanadi.

    Starter ro'yxat uzunligini solishtiradi va hamma layer'ni yuklaydi. Testlar qo'lda yozilgan misollar va `ops.docker.build` natijalari bilan solishtiradi.
  lang: ts
  starter: |
    type Layer = { digest: string; size: number };

    // Birinchi farq qiluvchi indeks (-1 = bir xil).
    function firstDivergence(a: string[], b: string[]): number {
      // TODO: element-element solishtiring
      return a.length === b.length ? -1 : Math.min(a.length, b.length);
    }

    // Node'da yo'q layer'larning jami hajmi (baytda).
    function pullBytes(have: string[], layers: Layer[]): number {
      // TODO: bor layer yuklanmaydi, takror digest bir marta
      return layers.reduce((s, l) => s + l.size, 0);
    }

    const v1 = [{ digest: "sha256:a", size: 10 }, { digest: "sha256:b", size: 20 }, { digest: "sha256:c", size: 5 }];
    console.log(firstDivergence(["a", "b", "c"], ["a", "x", "c"]), pullBytes(["sha256:a"], v1));
  solution: |
    type Layer = { digest: string; size: number };

    // Birinchi farq qiluvchi indeks (-1 = bir xil).
    function firstDivergence(a: string[], b: string[]): number {
      const n = Math.min(a.length, b.length);
      for (let i = 0; i < n; i++) if (a[i] !== b[i]) return i;
      return a.length === b.length ? -1 : n;
    }

    // Node'da yo'q layer'larning jami hajmi (baytda).
    function pullBytes(have: string[], layers: Layer[]): number {
      const owned = new Set(have);
      let total = 0;
      for (const l of layers) {
        if (owned.has(l.digest)) continue;
        owned.add(l.digest);
        total += l.size;
      }
      return total;
    }

    const v1 = [{ digest: "sha256:a", size: 10 }, { digest: "sha256:b", size: 20 }, { digest: "sha256:c", size: 5 }];
    console.log(firstDivergence(["a", "b", "c"], ["a", "x", "c"]), pullBytes(["sha256:a"], v1));
  solutionNotes: |
    - `firstDivergence` birinchi farqda to'xtaydi, keyingi layer'larning bir xil bo'lishi muhim emas: build cache zanjir bo'yicha ishlaydi, shuning uchun boshlang'ich farq keyingilarini ham qayta qurishga majbur qiladi.
    - Prefiks holatida (bitta ro'yxat qisqa) farq qisqa ro'yxat tugagan joyda: bu image'ga yangi layer qo'shilgan degani.
    - `pullBytes` da `Set` ikki vazifani bajaradi: node'dagi layer'larni eslab qoladi va bir xil digest'li ikkinchi layer'ni (masalan, bir xil bo'sh `RUN` natijasi) qayta hisoblamaydi. Registry ham, containerd ham layer'ni digest bo'yicha bir marta saqlaydi.
    - Hajm `size` maydonidagi baytlar bo'yicha qo'shiladi; siqilgan hajmni olsangiz, real tarmoq trafigiga yaqinroq bo'ladi (23-dars, CONTENT SIZE).
  checklist:
    - "Birinchi farq indeksi qaytariladi, keyingi layer'lar bir xil bo'lsa ham"
    - "Prefiks holatida qisqa ro'yxat uzunligi qaytariladi"
    - "Node'dagi layer'lar yuklanmaydi"
    - "Takror digest bir marta hisoblanadi"
---

## Muammo

`ingest-api` image'i 1.2 GB. Har yangi node'ga birinchi pull 40 soniya oladi, autoscaling paytida pod'lar `ContainerCreating` da kutadi. CI'da build'dan keyingi push 3 daqiqa. Registry hajmi har hafta o'sadi, chunki har commit uchun yangi image saqlanadi. Dasturchi ichida `docker history` ochib ko'radi: bitta qatorda `RUN rm -rf /var/cache/...` bor, lekin hajm kichraymagan.

Ikkinchi muammo boshqacha. Xavfsizlik jamoasi so'raydi: "Production'dagi `sha256:...` image aynan shu commit'dan yig'ilganmi?" Siz commit'dan qayta build qilasiz va digest boshqa chiqadi. Kod bir xil, Dockerfile bir xil, lekin natija bir xil emas. Image'ni commit bilan bog'lab bo'lmaydi va ikki jamoa mustaqil build qilgan natijani solishtirib bo'lmaydi. Birinchi muammo layer'larning ishlashidan, ikkinchisi build'ning deterministik emasligidan kelib chiqadi. Ikkalasini ham o'lchab, sababini ko'ramiz.

## Asosiy g'oya

### Image hajmi layer'lar yig'indisi

Image layer'lar ro'yxati (OCI image, 9-10-darslar). Har layer oldingisiga nisbatan o'zgarishlar to'plami (diff) va o'zgarmas. Image hajmi shu layer'lar hajmining yig'indisi. Bundan ikki xulosa:

1. Faylni keyingi layer'da o'chirish hajmni kamaytirmaydi. O'chirish yangi layer'ga "whiteout" yozuvi qo'shadi (10-darsda ko'rgan), faylning o'zi pastki layer'da qoladi va pull paytida yuklanadi.
2. Layer'ga tushgan hamma narsa (build keshlari, paket indekslari, vaqtinchalik arxivlar) image hajmiga qo'shiladi, agar xuddi shu layer ichida tozalanmasa.

Buni real Docker 29 bilan o'lchadik. Alpine ustiga 20 MB tasodifiy fayl yozdik va uni o'chirdik, ikki usulda: ikki alohida `RUN` va bitta `RUN` (`... && rm ...`). Ikkinchi juftlikda 10 MB faylni `COPY` qilib, egasini `RUN chown -R` bilan va `COPY --chown` bilan o'zgartirdik.

```bash
cat Dockerfile.s1   # RUN head -c 20000000 /dev/urandom > /tmp/cache.bin  /  RUN rm /tmp/cache.bin
docker history --format 'table {{.Size}}\t{{.CreatedBy}}' l23-s1 | cut -c1-70
```

```text
SIZE      CREATED BY
8.19kB    RUN /bin/sh -c rm /tmp/cache.bin # buildkit
20MB      RUN /bin/sh -c head -c 20000000 /dev/urandom…
0B        CMD ["/bin/sh"]
8.97MB    ADD alpine-minirootfs-3.22.8-x86_64.tar.gz /…
```

`rm` layer'i 8 kB (whiteout), uning ostida 20 MB layer turibdi. To'rttala image'ni solishtiramiz:

```bash
docker images | grep -E "^IMAGE|l23-s"
```

```text
IMAGE                                         ID             DISK USAGE   CONTENT SIZE   EXTRA
l23-s1:latest                                 a465d632463d       52.8MB         23.8MB        
l23-s2:latest                                 f4bf8b213507       12.8MB          3.8MB        
l23-s3:latest                                 f924df3bc210       52.8MB         23.8MB        
l23-s4:latest                                 0489ce32aba4       32.8MB         13.8MB        
```

Jadvalni o'qish: `l23-s1` ikki `RUN` (yaratish va o'chirish), `l23-s2` bitta `RUN` (yaratib o'chirish), `l23-s3` `COPY` va `RUN chown -R`, `l23-s4` `COPY --chown`. CONTENT SIZE ustuni siqilgan blob'lar yig'indisi, ya'ni registry'ga yuklanadigan va pull qilinadigan hajm. DISK USAGE ustuni containerd image store'da siqilgan blob'larni ham, ochilgan snapshot'larni ham hisoblaydi, shuning uchun u kattaroq (masalan s2: 3.8 MB blob + 8.97 MB ochilgan alpine = 12.8 MB). Xulosa: o'chirilgan 20 MB fayl `s1` da registry hajmiga to'liq kirdi (23.8 va 3.8 MB), bitta `RUN` da esa yo'q. `s3` da `chown -R` faylning 10 MB nusxasini yana yozdi (23.8 MB), `s4` da `COPY --chown` bilan 10 MB (13.8 MB). Sababi copy-up: overlay'da egalik o'zgarishi faylni yuqori layer'ga to'liq ko'chiradi.

### Hajmni kamaytirish ro'yxati

Rejalashtirish tartibi bilan, eng katta ta'sirdan boshlab:

- **Base image.** 21-darsda ko'rdik: `node:22` (Debian, build vositalari bilan) o'nlab marta katta `node:22-alpine` va `distroless` dan. Bu bitta qator o'zgarishi.
- **Multi-stage build** (19-dars): kompilyator, dev paketlar va build keshlari faqat build bosqichida qoladi.
- **`.dockerignore`** (17-dars): `COPY . .` kontekstdagi hamma narsani oladi, shu jumladan `node_modules`, `.git`, test ma'lumotlari.
- **Bitta `RUN` ichida tozalash.** Paket menejeri keshlarini o'sha layer'da o'chiring: `apt-get install --no-install-recommends ... && rm -rf /var/lib/apt/lists/*`, Alpine'da `apk add --no-cache`, npm uchun `npm ci --omit=dev && npm cache clean --force` yoki cache mount (20-dars), shunda kesh layer'ga umuman tushmaydi.
- **`COPY --chown`** o'rniga `chown -R` ishlatmang.
- **Keraksiz paket yo'q.** `curl`, `vim`, kompilyator runtime image'da kerak emas: hujum yuzasini ham kattalashtiradi.

### Reproducible build: bir xil kirish, bir xil bayt

Build reproducible (takrorlanadigan), agar bir xil kirishlardan har safar bit-bit bir xil image chiqsa. Image digest'i manifest baytlarining xeshi (SHA-256), manifest esa config va layer digest'larini o'z ichiga oladi. Demak bitta bayt farq butun digest'ni o'zgartiradi. Reproducibility nega muhim: digest'ni commit bilan bog'lash mumkin bo'ladi (supply chain, 38-dars), ikki mustaqil build natijasini solishtirib, tizim buzilmaganini tekshirish mumkin, va keraksiz qayta yuklash bo'lmaydi (layer o'zgarmasa, digest ham o'zgarmaydi).

Nondeterminizm manbalari uch guruhga bo'linadi:

1. **Vaqt.** Image config'dagi `created` va history yozuvlari, hamda layer tar'idagi har fayl uchun `mtime`. `RUN` yaratgan fayllarning vaqti build paytiga teng.
2. **Harakatlanuvchi kirishlar.** `FROM node:22-alpine` tag'i bugun bir digest'ga, ikki haftadan keyin boshqasiga ishora qilishi mumkin. `apt-get install curl` repozitoriydagi joriy versiyani oladi. `npm install` lock'siz yangi minor/patch versiyalarni oladi.
3. **Build jarayonining o'zi.** Fayllar tartibi, hozirgi soat yoki tasodifiy qiymat yozadigan buyruqlar (`date`, build ID ichiga yozilishi), parallel qadamlarning natija tartibi.

## Chuqurroq: SOURCE_DATE_EPOCH va rewrite-timestamp

`SOURCE_DATE_EPOCH` build tizimlarida vaqt belgilarini qadash uchun umumiy konvensiya. BuildKit hujjatiga ko'ra Dockerfile frontend uni maxsus build arg sifatida o'qiydi (BuildKit 0.11 dan). Qiymat ikki joyga yoziladi: image config'dagi `created` va `history` vaqtlariga. Layer ichidagi fayl vaqtlari uchun alohida `rewrite-timestamp=true` exporter opsiyasi kerak (BuildKit 0.13 dan): u `SOURCE_DATE_EPOCH` dan katta bo'lgan fayl vaqtlarini shu qiymatga tushiradi. Dockerfile ichida default berish ham mumkin: global scope'da `ARG SOURCE_DATE_EPOCH=1704067200`. Maxsus qiymat `SOURCE_DATE_EPOCH=context` git kontekstda commit vaqtini oladi.

Real tajriba (buildx 0.39, BuildKit 0.34.2, Docker 29). Dockerfile oddiy: `FROM alpine:3.22`, `WORKDIR /app`, `COPY app.txt .`, `RUN echo build > /app/build.txt`. Har variantni `--no-cache` bilan ikki marta qurib, OCI tar'ga eksport qildik va `index.json` dagi manifest digest va oxirgi layer digest'ini oldik. Oraliqda bir soniyadan ko'p kutdik, chunki fayl vaqtlari soniya aniqligida.

```bash
# har variant: --no-cache bilan ikki marta, oraliqda 1 soniyadan ko'p kutib, OCI tar'ga eksport
docker buildx build -q --no-cache -f Dockerfile.r -o type=oci,dest=a1.tar .
docker buildx build -q --no-cache --build-arg SOURCE_DATE_EPOCH=1700000000 -f Dockerfile.r -o type=oci,dest=b1.tar .
docker buildx build -q --no-cache --build-arg SOURCE_DATE_EPOCH=1700000000 -f Dockerfile.r -o type=oci,dest=c1.tar,rewrite-timestamp=true .
# tar ichidagi index.json'dan manifest digest, manifest'dan oxirgi layer digest olinadi (jq)
```

```text
variant                                   manifest digest (1-build / 2-build)   oxirgi layer (1 / 2)
oddiy build                               b44270b60e4b / 5f7322678e94           8025ae8616a0 / 32a626dd5bbb
SOURCE_DATE_EPOCH                         106d49be8dab / 5d55fc5815e8           928799e06ea8 / 7a40d6c3259f
SOURCE_DATE_EPOCH + rewrite-timestamp     1db429ad30e2 / 1db429ad30e2           3b075e602698 / 3b075e602698
```

Buyruq (uchinchi qator): `docker buildx build --no-cache --build-arg SOURCE_DATE_EPOCH=1700000000 -o type=oci,dest=out.tar,rewrite-timestamp=true .`. Faqat `SOURCE_DATE_EPOCH` berilganda `docker image inspect` `Created` maydoni `2023-11-14T22:13:20Z` ga qadaldi (1700000000 shu vaqt), lekin layer digest'lari baribir farq qildi: fayl vaqtlari qadalmagan. Ikkala opsiya birga manifest va layer digest'larini bir xil qildi.

Ikki ogohlantirish. Birinchi: bu tajribada base image lokal keshdan olindi, ya'ni `FROM` kirishi qadalgan edi. Real loyihada `FROM` ni digest bilan yozish kerak (`FROM node:22-alpine@sha256:...`), BuildKit'ning source policy mexanizmi esa mavjud tag'larni build paytida digest'ga aylantira oladi. Ikkinchi: `rewrite-timestamp` image exporter'ga tegishli, shuning uchun docker-container yoki containerd image store ishlatiladigan builder kerak. Tajribamizda `docker` driver bilan oci exporter ishladi, chunki bu muhitda Docker 29 containerd image store ishlatadi. Boshqa sozlamada exporter turini hujjatdan tekshiring.

Digest nega "faqat fayl mazmunidan" hisoblanmaydi: tar formati har fayl uchun `mtime`, `uid`, `gid`, `mode` ni ham yozadi. Shuning uchun fayl mazmuni bir xil, lekin vaqti boshqa bo'lgan layer boshqa digest oladi.

## Misol: hajm va digest'lar laboratoriyada

Birinchi laboratoriya bloki hajm qoidalarini `ops.docker.build` modelida tekshiradi. Model real qoidalarga amal qiladi: layer'lar tar'ning to'liq hajmi bilan qo'shiladi, `rm` keyingi layer'da hajmni qaytarmaydi, `COPY --chown` nusxa yaratmaydi, `chown -R` yaratadi, `.dockerignore` kontekstni kichraytiradi. Hajmlar base image'larning o'lchangan qiymatlari bo'yicha (`ops.docker.images`), paket tarkibi esa nomlardan generatsiya qilinadi, shuning uchun mutlaq sonlarga emas, farqlarga qarang.

```ops run
const ctx = { "package.json": JSON.stringify({ name: "x", version: "1.0.0", dependencies: { fastify: "^5.0.0", pg: "^8.13.0" }, devDependencies: { typescript: "^5.7.0" } }), "package-lock.json": "{}", "server.js": "1\n", "data/big.bin": { size: 30000000 } };
const variants = [
  ["apt: ikki RUN, tozalamasdan", `FROM debian:bookworm-slim\nRUN apt-get update\nRUN apt-get install -y curl\n`, {}],
  ["apt: bitta RUN, no-recommends, lists tozalangan", `FROM debian:bookworm-slim\nRUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*\n`, {}],
  ["npm ci (dev paketlar bilan)", `FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\n`, ctx],
  ["npm ci --omit=dev va cache clean", `FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev && npm cache clean --force\n`, ctx],
  ["COPY . . va chown -R", `FROM node:22-alpine\nWORKDIR /app\nCOPY . .\nRUN chown -R node:node /app\n`, ctx],
  ["COPY . . va keyingi RUN da rm -rf data", `FROM node:22-alpine\nWORKDIR /app\nCOPY . .\nRUN rm -rf data\n`, ctx],
  ["COPY --chown", `FROM node:22-alpine\nWORKDIR /app\nCOPY --chown=node:node . .\n`, ctx],
  ["COPY --chown va .dockerignore: data", `FROM node:22-alpine\nWORKDIR /app\nCOPY --chown=node:node . .\n`, { ...ctx, ".dockerignore": "data\n" }],
];
ops.table(variants.map(([name, df, files]) => { const r = ops.docker.build(df, files); return { variant: name, size: ops.bytesHuman(r.size), layers: r.layers.length }; }));
```

```text
 variant                                         | size    | layers
-------------------------------------------------+---------+--------
 apt: ikki RUN, tozalamasdan                     | 112.3Mi | 3
 apt: bitta RUN, no-recommends, lists tozalangan | 90.6Mi  | 2
 npm ci (dev paketlar bilan)                     | 207Mi   | 4
 npm ci --omit=dev va cache clean                | 176.4Mi | 4
 COPY . . va chown -R                            | 226.7Mi | 4
 COPY . . va keyingi RUN da rm -rf data          | 198Mi   | 4
 COPY --chown                                    | 198Mi   | 3
 COPY --chown va .dockerignore: data             | 169.4Mi | 3
```

Qatorlarni juftlab o'qing. Apt'ning birinchi varianti ikki layer'da indeksni yuklab, tozalamaydi: farq 20 MB atrofida. `npm ci --omit=dev` runtime image'dan dev paketlarni olib tashlaydi. `chown -R` variantida `/app` ikki marta saqlanadi. `RUN rm -rf data` esa `COPY` allaqachon 30 MB ni yozgani uchun hajmni kamaytirmaydi: yagona to'g'ri yo'l fayl `COPY` ga umuman kirmasligi, ya'ni `.dockerignore` (oxirgi qator).

Ikkinchi blok layer digest'larini solishtiradi. Modeldagi build'lar ataylab deterministik (config `created` 1970-01-01, fayl vaqti 0), shuning uchun ikki build'ning digest'i bir xil. Real tizimdagi vaqt belgilari modelda yo'q: bu qism yuqoridagi buildx tajribasida ko'rsatildi. Model esa digest'ning mazmunga bog'liqligini ko'rsatadi: `server.js` ning bitta belgisi o'zgarsa, faqat unga bog'liq layer'lar o'zgaradi.

```ops run
const df = `FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js ./
USER node
CMD ["node", "server.js"]
`;
const pk = JSON.stringify({ name: "ingest-api", version: "1.0.0", dependencies: { fastify: "^5.0.0" } });
const files = { "package.json": pk, "package-lock.json": "{}", "server.js": "console.log(1)\n" };
const a = ops.docker.build(df, files);
const b = ops.docker.build(df, files, { noCache: true });
const c = ops.docker.build(df, { ...files, "server.js": "console.log(2)\n" }, { noCache: true });
console.log("a va b manifest digest bir xil:", a.image.manifestDigest === b.image.manifestDigest);
console.log("a va c manifest digest bir xil:", a.image.manifestDigest === c.image.manifestDigest);
const off = a.image.layers.length - (a.layers.length - 1); // base image bir nechta layer
ops.table(a.layers.slice(1).map((l, i) => {
  const da = a.image.layers[off + i].digest, dc = c.image.layers[off + i].digest;
  return { instruction: l.instruction, a: ops.short(da), c: ops.short(dc), bir: da === dc ? "ha" : "yo'q" };
}));
const o1 = ops.oci.layer({ "/a": "1", "/b": "2" }), o2 = ops.oci.layer({ "/b": "2", "/a": "1" });
console.log("fayllar tartibi digest'ga ta'sir qilmaydi:", o1.digest === o2.digest);
```

```text
a va b manifest digest bir xil: true
a va c manifest digest bir xil: false
 instruction                            | a            | c            | bir
----------------------------------------+--------------+--------------+------
 WORKDIR /app                           | 5f8abbbabec5 | 5f8abbbabec5 | ha
 COPY package.json package-lock.json ./ | 9d5b1fc6836c | 9d5b1fc6836c | ha
 RUN npm ci --omit=dev                  | f1e51795a53e | f1e51795a53e | ha
 COPY server.js ./                      | 6b9751b8b16b | 2cc8ca296f20 | yo'q
fayllar tartibi digest'ga ta'sir qilmaydi: true
```

Bir xil kirish, bir xil digest. `server.js` o'zgarganda faqat `COPY server.js` layer'i farq qiladi, `npm ci` layer'i esa bir xil. Manifest digest baribir o'zgaradi, chunki u layer digest'larini o'z ichiga oladi. Shu sabab `COPY server.js` ni `npm ci` dan keyin yozish pull hajmini ham kamaytiradi: node'da `npm ci` layer'i allaqachon bor va faqat kichik layer yuklanadi. `ops.oci.layer` modelida fayllarni qaysi tartibda bersangiz ham tar bir xil, chunki yo'llar tartiblanadi. Real tar'da ham yozuvlar tartibi barqaror bo'lishi shart, aks holda digest o'zgaradi.

### Mashq: farq qiluvchi layer va pull hajmi

```ops run
type Layer = { digest: string; size: number };

// Birinchi farq qiluvchi indeks (-1 = bir xil).
function firstDivergence(a: string[], b: string[]): number {
  // TODO: element-element solishtiring
  return a.length === b.length ? -1 : Math.min(a.length, b.length);
}

// Node'da yo'q layer'larning jami hajmi (baytda).
function pullBytes(have: string[], layers: Layer[]): number {
  // TODO: bor layer yuklanmaydi, takror digest bir marta
  return layers.reduce((s, l) => s + l.size, 0);
}

const v1 = [{ digest: "sha256:a", size: 10 }, { digest: "sha256:b", size: 20 }, { digest: "sha256:c", size: 5 }];
console.log(firstDivergence(["a", "b", "c"], ["a", "x", "c"]), pullBytes(["sha256:a"], v1));
```

```ops test
check("bir xil ro'yxatlar: -1", () => firstDivergence(["a", "b", "c"], ["a", "b", "c"]) === -1);
check("o'rtadagi farq birinchi indeksni beradi, keyingi bir xil layer'ga qaramaydi", () => firstDivergence(["a", "b", "c"], ["a", "x", "c"]) === 1);
check("prefiks holati: qisqa ro'yxat uzunligi", () => firstDivergence(["a", "b"], ["a", "b", "c"]) === 2 && firstDivergence(["a", "b", "c"], ["a", "b"]) === 2);
check("pull: node'dagi layer yuklanmaydi", () => pullBytes(["sha256:l1"], [{ digest: "sha256:l1", size: 10 }, { digest: "sha256:l2", size: 20 }]) === 20);
check("pull: takror digest bir marta hisoblanadi", () => pullBytes([], [{ digest: "sha256:x", size: 5 }, { digest: "sha256:y", size: 7 }, { digest: "sha256:x", size: 5 }]) === 12);
check("ops.docker.build natijasida farq birinchi o'zgargan layer'da", () => {
  const df = "FROM alpine:3.22\nWORKDIR /app\nCOPY a.txt .\nCOPY b.txt .\n";
  const x = ops.docker.build(df, { "a.txt": "1", "b.txt": "1" }).image.layers.map((l) => l.digest);
  const y = ops.docker.build(df, { "a.txt": "1", "b.txt": "2" }).image.layers.map((l) => l.digest);
  return firstDivergence(x, y) === x.length - 1;
});
```

## Qachon qo'llamaslik kerak

- **Hajmni har narxda kichraytirmang.** `distroless` va `scratch` shell, `curl` va paket menejerini olib tashlaydi: debug qiyinlashadi (30-dars). Hajmni 20 MB ga kamaytirish uchun debug imkoniyatini yo'qotish har doim ham foyda emas. Qaror: pull vaqti va hujum yuzasi muhimmi yoki debug osonligimi.
- **Layer sonini minimallashtirish maqsad emas.** "Hammasini bitta RUN ga" tavsiyasi eski. Hozir muhimi layer'lar tarkibi: keshlanadigan va tez-tez o'zgaradigan qadamlarni ajrating (18-dars). Keraksiz qo'shma `RUN` build cache'ni buzadi.
- **`SOURCE_DATE_EPOCH` hamma narsani reproducible qilmaydi.** U faqat vaqt belgilarini qadaydi. `apt-get install`, `npm install` lock'siz va harakatlanuvchi `FROM` tag'i qadalmaguncha digest baribir farq qiladi. Shuningdek, ba'zi paket menejerlari o'zlari vaqt yoki tasodifiy ID yozadi: ular uchun alohida tuzatish kerak.
- **Reproducibility hamma uchun kerak emas.** Tashqi tekshiruvchi, supply chain talabi yoki build'ni mustaqil tasdiqlash bo'lmasa, birinchi qadam: base image'ni digest bilan qadash va lock fayl bilan o'rnatish. Bit-bit takrorlanuvchanlik keyingi bosqich.
- **Model va real farqi.** `ops.docker.build` modeli vaqt belgilarini 0 qiladi, shuning uchun u o'zi reproducible: real nondeterminizmni u ko'rsata olmaydi (buildx tajribasi shu uchun).

## Production'da

- `docker history --no-trunc <image>` va `docker image ls` (CONTENT SIZE ustuni): eng katta layer qaysi instruksiyadan? Registry'ga push va node'da pull aynan shu hajm bilan o'lchanadi.
- Katta layer'ni topganingizdan keyin: `docker run --rm --entrypoint sh <image> -c 'du -ah / | sort -rh | head'` (shell bor image'da) yoki layer'ni `docker save` bilan ochib ko'ring.
- CI'da image hajmiga chegara qo'ying: oldingi build'dan 10% dan ko'p o'ssa pipeline ogohlantirsin (o'lchov: `docker image inspect` yoki registry API'dagi manifest hajmi).
- `docker buildx imagetools inspect <ref>` manifest digest'ini beradi; ikki build'ning digest'ini solishtirib reproducibility'ni tekshiring.
- Build'da: `FROM image@sha256:...` (Dependabot kabi vosita bilan yangilab turing), `npm ci`, `--build-arg SOURCE_DATE_EPOCH=$(git log -1 --pretty=%ct)` va `rewrite-timestamp=true`.
- Pull sekin bo'lsa: kerakli layer'lar keshlanadimi (node'da qoladimi)? Katta va kam o'zgaradigan layer'ni (dependencies) tepaga, tez-tez o'zgaradigan kodni pastga qo'ying.

## Xulosa

- Image hajmi layer'lar yig'indisi: keyingi layer'da `rm` hajmni qaytarmaydi, chunki asl baytlar pastki layer'da qoladi. Real o'lchovda o'chirilgan 20 MB registry hajmida qoldi.
- `chown -R` fayllarning to'liq nusxasini yozadi (copy-up). `COPY --chown` va `.dockerignore` nusxani yo'q qiladi.
- Paket keshini o'sha `RUN` ichida tozalang yoki cache mount ishlating. Hajm, bu birinchi navbatda base image, multi-stage va kontekst.
- Reproducible build bir xil kirishdan bir xil digest beradi. Digest bayt xeshi, shuning uchun vaqt belgilari, harakatlanuvchi tag va lock'siz o'rnatish uni buzadi.
- `SOURCE_DATE_EPOCH` config vaqtlarini, `rewrite-timestamp=true` esa layer ichidagi fayl vaqtlarini qadaydi: darsdagi real tajribada faqat ikkalasi birga digest'ni bir xil qildi.
- Digest'ni commit bilan bog'lash supply chain xavfsizligi (38-dars) uchun asos: base image digest bilan, paketlar lock bilan qadalishi kerak.
