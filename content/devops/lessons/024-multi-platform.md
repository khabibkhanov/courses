---
n: 24
slug: multi-platform
title: "Multi-platform build: buildx, amd64 va arm64"
summary: "Bitta tag ostida bir nechta CPU arxitekturasi uchun image: OCI image index (manifest list) tuzilishi va pull paytida platforma tanlash, `exec format error` nima uchun chiqadi. Uch strategiya: QEMU emulation, native node'lar va cross-compilation (`BUILDPLATFORM`, `TARGETPLATFORM`, `TARGETARCH`). Real `docker buildx` bilan amd64 va arm64 image'larni bitta buyruqda yig'ish, `imagetools` bilan index'ni o'qish, Go binary'ni cross-compile qilish; laboratoriyada `ops.oci.index`, `selectPlatform` va registry pull. Node.js uchun native addon va libc (musl, glibc) nozikliklari."
duration: 55
sources:
  - id: docker-multiplatform
    note: "Multi-platform build: image store talabi, uch strategiya (QEMU, native node'lar, cross-compilation), `--platform`"
  - id: docker-buildx
    note: "`docker buildx build` bayroqlari: `--platform`, `--push`, `--output`, `--provenance`"
  - id: oci-index
    note: "Image index: `manifests[]`, `platform` (`architecture`, `os`, `variant`), descriptor annotation'lari"
quiz:
  - q: "Jamoa M-seriyali noutbukda (arm64) image yig'ib `ingest-api:1.4` ni registry'ga push qildi. Production'dagi amd64 node'da pod `exec format error` bilan yiqildi. Nima bo'lgan va qanday tuzatiladi?"
    options:
      - "Registry image'ni buzgan, qayta push qilish kerak"
      - "Kubernetes arm64 image'larni qo'llab-quvvatlamaydi"
      - "Node'dagi Docker versiyasi eski, uni yangilash kifoya"
      - "Image faqat `linux/arm64` manifest'iga ega, amd64 node'da ishga tushadigan variant yo'q; `docker buildx build --platform linux/amd64,linux/arm64 --push` bilan index push qilinadi"
    answer: 3
    explain: "Konteyner host kernel'ini bo'lishadi, shuning uchun binary CPU arxitekturasiga mos bo'lishi shart. Bitta platforma uchun yig'ilgan image boshqasida `exec format error` beradi (darsda real ko'rdik). Yechim: ikkala platforma uchun manifest'lar va ularni birlashtiruvchi index (manifest list)."
  - q: "`docker buildx imagetools inspect --raw node:22-alpine` chiqishida `unknown/unknown` platformali yozuvlar bor va ularning annotation'ida `attestation-manifest` deyilgan. Bu nima?"
    options:
      - "Noma'lum arxitekturaga mo'ljallangan buzuq image'lar"
      - "Shu image'ning SBOM va provenance attestation'lari uchun manifest'lar: platforma tanlashda ular tashlab o'tiladi, ammo index ichida turadi"
      - "Windows image'lari"
      - "Registry'ning ichki keshi"
    answer: 1
    explain: "BuildKit provenance va SBOM attestation'larini image manifest'iga bog'langan alohida manifest sifatida index ichiga qo'yadi (`vnd.docker.reference.type: attestation-manifest`). Pull platforma bo'yicha tanlaydi, shuning uchun ular oddiy pull'ga ta'sir qilmaydi. Index'dagi manifest'lar sonini sanaganda ularni ham hisobga oling (SBOM: 25-dars)."
  - q: "Go servisni arm64 uchun QEMU ostida `RUN go build` bilan yig'moqchisiz va u sekin. Qaysi o'zgarish tezlashtiradi va nega arm64 binary baribir to'g'ri chiqadi?"
    options:
      - "`FROM --platform=$BUILDPLATFORM golang:...` va `GOOS=$TARGETOS GOARCH=$TARGETARCH go build`: kompilyator native ishlaydi, Go o'zi arm64 uchun kod chiqaradi"
      - "Build'ni `--no-cache` bilan ishga tushirish"
      - "`CGO_ENABLED=1` qilish"
      - "Faqat arm64 builder'ga o'tish yagona yo'l"
    answer: 0
    explain: "Cross-compilation: build bosqichi builder'ning o'z platformasida (`BUILDPLATFORM`) ishlaydi va `TARGETARCH` uchun binary chiqaradi. Darsdagi real tajribada `file` amd64 binary'ni `x86-64`, arm64 binary'ni `ARM aarch64` deb ko'rsatdi, `RUN` esa hech qachon emulation ostida bo'lmadi. Native node'lar ham yaxshi, lekin yagona yo'l emas."
  - q: "Dockerfile'ning birinchi qatori `FROM node:22-alpine`, keyin `RUN npm ci` (native addon bor, masalan `sharp`). `--platform linux/amd64,linux/arm64` bilan yig'ilmoqda, builder amd64. Nimaga ehtiyot bo'lish kerak?"
    options:
      - "Hech narsaga: npm o'zi hamma platforma uchun o'rnatadi"
      - "Native addon'ni kompilyatsiya qilish yoki platforma uchun tayyor binary tushirish talab etiladi; arm64 uchun `RUN npm ci` QEMU ostida ishlaydi (builder'da emulation bo'lmasa yiqiladi). Sof JavaScript bosqichini `$BUILDPLATFORM` da bajarish mumkin, native modullar esa target bosqichida o'rnatiladi"
      - "Faqat `musl` bor image'larda muammo yo'q"
      - "`npm ci` arm64 da ishlamaydi"
    answer: 1
    explain: "Sof JS (kompilyatsiya, bundle) platformadan mustaqil: `$BUILDPLATFORM` da bir marta bajarilsa yetadi. Native addon esa har platforma uchun alohida binary talab qiladi va `libc` (musl yoki glibc) ham farq qiladi; uni target platformada o'rnatish yoki cross-toolchain kerak. Darsda arm64 `RUN` bu muhitda `exec format error` (exit 255) berdi, chunki emulation yo'q."
  - q: "Registry'dagi `ingest-api:1.4` index'ida `linux/amd64` va `linux/arm64/v8` bor. `docker pull --platform linux/arm64 ingest-api:1.4` ishlaydimi va nima yuklanadi?"
    options:
      - "Xato: variant ko'rsatilmagan"
      - "Ikkala manifest ham yuklanadi, keyin mos keladigani ishlatiladi"
      - "Ishlaydi: `arm64` so'rovi `v8` variantiga mos keladi, faqat arm64 manifest'i va uning layer'lari yuklanadi (amd64 layer'lari yuklanmaydi)"
      - "Faqat index yuklanadi, layer'lar run paytida"
    answer: 2
    explain: "Pull index'ni o'qiydi, so'ralgan platformaga mos descriptor'ni tanlaydi va faqat shu manifest bilan layer'larni yuklaydi. `arm64` uchun standart variant `v8`. Laboratoriyada ham `selectPlatform` va registry pull shunday ishladi."
  - q: "`docker buildx build --platform linux/amd64,linux/arm64 -t ingest-api:1.4 --load .` klassik (containerd'siz) image store'li Docker'da xato beradi. Nega va qanday yo'llar bor?"
    options:
      - "Klassik image store manifest list'ni saqlay olmaydi. Yechimlar: containerd image store'ni yoqish, yoki `docker-container` driver'li builder yaratib `--push` (yoki `--output`) ishlatish"
      - "`--load` faqat Windows'da ishlaydi"
      - "arm64 platformasi faqat Docker Desktop'da bor"
      - "`-t` bayrog'i multi-platform bilan mos emas"
    answer: 0
    explain: "Docker hujjatiga ko'ra multi-platform image'lar manifest list'ni qo'llab-quvvatlaydigan image store talab qiladi: Docker Engine 29 da containerd image store default (shu muhitda `--load`siz ham local store'da index paydo bo'ldi). Eski sozlamada `docker-container` builder va `--push` yo'li."
  - q: "Production'da bir qism node arm64 (Graviton), qolgani amd64. `ingest-api:1.4` faqat amd64 manifest'iga ega. Deployment 6 replica bilan ishga tushdi. Nima kuzatiladi?"
    options:
      - "Hamma pod'lar muammosiz ishlaydi, Kubernetes arm64 node'da emulation qiladi"
      - "Scheduler pod'larni faqat amd64 node'larga qo'yadi"
      - "arm64 node'lar avtomatik cordon bo'ladi"
      - "arm64 node'larga tushgan pod'lar image'ni pull qila olmaydi yoki `exec format error` bilan `CrashLoopBackOff` ga tushadi; scheduler platformani image'ga qarab tanlamaydi. Yechim: multi-platform index yoki `nodeSelector`/`affinity` bilan `kubernetes.io/arch`"
    answer: 3
    explain: "Scheduler image arxitekturasini bilmaydi, `kubernetes.io/arch` label'iga faqat siz yozgan nodeSelector yoki affinity qarab ishlaydi. Image'da kerakli manifest bo'lmasa kubelet pull'da `no match for platform in manifest` xatosini beradi, yoki binary mos kelmasa `exec format error`. Doimiy yechim multi-platform index."
task:
  title: "Index'dan platforma tanlash"
  prompt: |
    `pickPlatform(manifests, want)` funksiyasini yozing. `manifests` - image index'dagi `manifests` massivi (`{ digest, platform: { os, architecture, variant? }, annotations? }`), `want` - `"linux/arm64"` yoki `"linux/arm/v7"` ko'rinishidagi satr. Funksiya mos manifest'ning `digest` ini qaytaradi.

    Qoidalar:

    - `os` va `architecture` aynan mos kelishi shart.
    - `want` da variant berilgan bo'lsa, manifest'ning variant'i ham shu bo'lishi shart. Istisno: `arm64` uchun variant ko'rsatilmasa `v8` deb hisoblanadi (index'da `v8` ham, variant'siz yozuv ham mos).
    - `want` da variant bo'lmasa (arm64 dan boshqa), istalgan variant mos; ro'yxatdagi **birinchi** mos yozuv olinadi.
    - `annotations["vnd.docker.reference.type"] === "attestation-manifest"` bo'lgan yoki platformasi `unknown/unknown` yozuvlar hech qachon tanlanmaydi.
    - Mos yozuv bo'lmasa `Error("no matching manifest for <want>")` tashlang.

    Starter faqat `os/architecture` ni solishtiradi. Testlar real `node:22-alpine` index'idan olingan ro'yxat bilan ishlaydi.
  lang: ts
  starter: |
    type M = { digest: string; platform: { os: string; architecture: string; variant?: string }; annotations?: Record<string, string> };

    function pickPlatform(manifests: M[], want: string): string {
      const [os, architecture, variant] = want.split("/");
      // TODO: variant qoidalari, attestation va unknown/unknown yozuvlarni o'tkazib yuborish
      const m = manifests.find((x) => x.platform.os === os && x.platform.architecture === architecture);
      if (!m) throw new Error(`no matching manifest for ${want}`);
      return m.digest;
    }

    const list: M[] = [
      { digest: "sha256:aaa", platform: { os: "linux", architecture: "amd64" } },
      { digest: "sha256:bbb", platform: { os: "linux", architecture: "arm", variant: "v7" } },
      { digest: "sha256:ccc", platform: { os: "linux", architecture: "arm64", variant: "v8" } },
    ];
    console.log(pickPlatform(list, "linux/arm64"), pickPlatform(list, "linux/arm/v7"));
  solution: |
    type M = { digest: string; platform: { os: string; architecture: string; variant?: string }; annotations?: Record<string, string> };

    function pickPlatform(manifests: M[], want: string): string {
      const [os, architecture, variantIn] = want.split("/");
      const variant = variantIn ?? (architecture === "arm64" ? "v8" : undefined);
      const m = manifests.find((x) => {
        if (x.annotations?.["vnd.docker.reference.type"] === "attestation-manifest") return false;
        if (x.platform.os === "unknown" && x.platform.architecture === "unknown") return false;
        if (x.platform.os !== os || x.platform.architecture !== architecture) return false;
        if (variant === undefined) return true;
        const have = x.platform.variant ?? (x.platform.architecture === "arm64" ? "v8" : undefined);
        return have === variant;
      });
      if (!m) throw new Error(`no matching manifest for ${want}`);
      return m.digest;
    }

    const list: M[] = [
      { digest: "sha256:aaa", platform: { os: "linux", architecture: "amd64" } },
      { digest: "sha256:bbb", platform: { os: "linux", architecture: "arm", variant: "v7" } },
      { digest: "sha256:ccc", platform: { os: "linux", architecture: "arm64", variant: "v8" } },
    ];
    console.log(pickPlatform(list, "linux/arm64"), pickPlatform(list, "linux/arm/v7"));
  solutionNotes: |
    - Attestation manifest'lari index ichida oddiy yozuv sifatida turadi, ularni `unknown/unknown` platformasi va annotation orqali ajratamiz. Aks holda `os: "unknown"` so'rovi ularga mos kelib qolardi.
    - `arm64` da variant bo'sh bo'lsa `v8` deb normallashtiramiz: ham so'rovda, ham index yozuvida. Shunda `linux/arm64` ham `linux/arm64/v8` ga, ham variant'siz yozuvga mos keladi. `linux/arm` uchun bunday standart yo'q, shuning uchun u yerda variant aniq so'raladi.
    - Variant so'ralmaganda birinchi mos yozuv olinadi: real containerd host'ning qo'llab-quvvatlaydigan eng yaxshi variantini tanlaydi, bu mashqda oddiy qoida.
    - Xato matni containerd xabariga o'xshash: `no matching manifest for <platforma>`.
  checklist:
    - "`os` va `architecture` aynan solishtiriladi"
    - "arm64 uchun variant'siz so'rov `v8` ga teng"
    - "Attestation va `unknown/unknown` yozuvlar tanlanmaydi"
    - "Mos yozuv bo'lmasa `no matching manifest` xatosi"
---

## Muammo

Jamoa yangi dasturchilarga M-seriyali noutbuklar berdi. Dasturchi `docker build -t ingest-api:1.4 .` qiladi, `docker push` qiladi va production'dagi Kubernetes node'larida pod'lar `exec format error` bilan tushib qoladi. Aynan shu image dasturchining noutbukida mukammal ishlagan. Yoki teskarisi: CI amd64 runner'da image yig'adi, jamoa xarajatni kamaytirish uchun arm64 node'larga o'tadi va hamma pod'lar `CrashLoopBackOff` da.

Konteyner kernel'ni host bilan bo'lishadi (Linux kursida), shuning uchun image ichidagi binary host'ning CPU arxitekturasiga mos bo'lishi shart: x86-64 binary arm64 kernel'da ishga tushmaydi. `ingest-api:1.4` degan nom esa arxitekturani aytmaydi. Yechim "arm64 uchun alohida tag" emas: bitta tag ostida bir nechta arxitektura uchun variantlar saqlanadi va pull paytida host o'ziga mosini oladi. Bu dars shu mexanizmni, uni yig'ish usullarini (buildx) va Node.js uchun nozik joylarni ko'rsatadi.

## Asosiy g'oya

### Image index: bitta tag, ko'p manifest

9-12-darslarda ko'rdik: tag manifest'ga, manifest esa config va layer'larga ishora qiladi. Multi-platform image'da tag **image index** (Docker nomi: manifest list) ga ishora qiladi: bu `manifests` massivi, har elementda platforma (`os`, `architecture`, ixtiyoriy `variant`) va shu platformaning oddiy manifest digest'i bor. Har platforma o'z config'i va o'z layer'lariga ega.

```mermaid
flowchart TD
    T["tag: ingest-api:1.4"] --> I["image index (OCI)"]
    I --> A["manifest linux/amd64"]
    I --> B["manifest linux/arm64/v8"]
    I --> S["attestation manifests (unknown/unknown)"]
    A --> AC["config + layer'lar (amd64)"]
    B --> BC["config + layer'lar (arm64)"]
```

Pull'da klient avval index'ni oladi, o'z platformasiga mos descriptor'ni tanlaydi va faqat shu manifest bilan layer'larni yuklaydi. amd64 node arm64 layer'larini hech qachon yuklamaydi. Shuning uchun "multi-platform image 2 baravar katta" degan tasavvur noto'g'ri: registry'da ikki baravar joy egallaydi, lekin har node faqat o'zinikini oladi.

Real index'ni ko'ramiz. `node:22-alpine` ni `docker buildx imagetools inspect --raw` bilan o'qib, `jq` bilan qisqartirdik:

```bash
docker buildx imagetools inspect --raw mirror.gcr.io/library/node:22-alpine \
  | jq -r '.mediaType, (.manifests[] | [(.platform.os+"/"+.platform.architecture+(if .platform.variant then "/"+.platform.variant else "" end)), .digest[7:19], .size, (.annotations["vnd.docker.reference.type"] // "image")] | @tsv)'
```

```text
application/vnd.oci.image.index.v1+json
linux/amd64	ffa7e4953a77	1720	image
unknown/unknown	8d0e04b64629	840	attestation-manifest
linux/arm/v6	77f47b9f3cd7	1722	image
unknown/unknown	89f53bf92715	567	attestation-manifest
linux/arm/v7	bc6c6e71e0a6	1722	image
unknown/unknown	c9778305fe96	840	attestation-manifest
linux/arm64/v8	8b726aa24bfd	1722	image
unknown/unknown	b7ff3e2b8ad0	840	attestation-manifest
linux/s390x	3c31c85c5a00	1720	image
unknown/unknown	19fdea114114	840	attestation-manifest
```

Beshta platforma (amd64, arm/v6, arm/v7, arm64/v8, s390x) va har biri uchun yana bittadan `unknown/unknown` yozuv. Bu attestation manifest'lar: BuildKit SBOM va provenance'ni alohida manifest sifatida index ichiga qo'yadi va annotation `vnd.docker.reference.type: attestation-manifest` bilan belgilaydi (25-darsda SBOM). Platforma tanlashda ular o'tkazib yuboriladi. Qarang: arm64 yozuvida variant `v8`, amd64 da variant yo'q.

### Noto'g'ri platforma: exec format error

Mexanizm buzilganda nima bo'lishini shu muhitda real ko'ramiz. `linux/amd64` va `linux/arm64` uchun bitta Dockerfile (`FROM alpine`, `COPY app.json`, `CMD ["cat", "/app.json"]`) bilan image yig'dik va ikkalasini ishga tushirdik:

```bash
docker buildx build --platform linux/amd64,linux/arm64 -t l24-multi --provenance=false .
docker run --rm --platform linux/amd64 l24-multi
docker run --rm --platform linux/arm64 l24-multi
```

```text
{"arch-test":1}
exec /bin/cat: exec format error
```

Build ikkala platforma uchun o'tdi: `COPY` va `FROM` kernel'dan binary ishga tushirishni talab qilmaydi. arm64 variantni ishga tushirishda amd64 kernel `/bin/cat` (arm64 ELF) ni bajara olmadi. Xato matni `exec ...: exec format error`: kernel bu faylning arxitekturasini tushunmaydi. Kubernetes'da bu `Error` yoki `CrashLoopBackOff` holati bo'ladi, pod hayot sikli uchun 50-darsga qarang.

## Chuqurroq: yig'ish strategiyalari

Docker hujjati multi-platform image yig'ishning uch strategiyasini beradi.

**1. QEMU emulation.** Builder boshqa arxitekturani emulyatsiya qiladi (`binfmt_misc` orqali QEMU user-mode). Dockerfile o'zgarmaydi: `RUN npm ci` arm64 uchun emulyatsiya ostida ishlaydi. Hujjat ogohlantiradi: emulation native build'dan ancha sekin, ayniqsa kompilyatsiya va siqish kabi hisoblash og'ir ishlarda. Bu muhitda emulation yo'q: `docker buildx inspect` builder platformalari sifatida `linux/amd64` va uning `v2`, `v3`, `v4` darajalarini ko'rsatdi. Shuning uchun arm64 `RUN` darhol yiqildi:

```text
#5 0.169 exec /bin/sh: exec format error
#5 ERROR: process "/bin/sh -c echo hello" did not complete successfully: exit code: 255
```

Emulation tezligini bu muhitda o'lchay olmadik, shuning uchun raqam bermaymiz: hujjatning "ancha sekin" degan bahosiga tayanamiz.

**2. Native node'lar.** Builder bir nechta tugundan iborat (`docker buildx create --append`): har arxitektura o'z native tuguniga yuboriladi. Tez va emulation chegaralaridan xoli, lekin builder'lar infratuzilmasini boshqarish kerak.

**3. Cross-compilation.** Kompilyatsiya qadami builder'ning o'z platformasida ishlaydi va boshqa platforma uchun kod chiqaradi. Dockerfile frontend avtomatik ARG'lar beradi: `BUILDPLATFORM` (builder), `TARGETPLATFORM` (natija), shuningdek `TARGETOS`, `TARGETARCH`, `TARGETVARIANT` (va `BUILD*` analoglari). Ularni ishlatish uchun `ARG TARGETARCH` deb e'lon qilish kerak (ARG scope qoidasi 17-darsdagidek).

Real tajriba: sodda Go servis (`ingest-gateway`), Dockerfile:

```dockerfile
FROM --platform=$BUILDPLATFORM golang:1.25-alpine AS build
ARG TARGETOS
ARG TARGETARCH
WORKDIR /src
COPY go.mod main.go ./
RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -o /out/gateway .

FROM gcr.io/distroless/static-debian12
COPY --from=build /out/gateway /gateway
USER 65532:65532
ENTRYPOINT ["/gateway"]
```

`docker buildx build --platform linux/amd64,linux/arm64 -t l24-go .` ikkala platforma uchun bitta buyruqda o'tdi: loglarda build bosqichi faqat `[linux/amd64 build ...]` bo'lib ko'rindi, ya'ni arm64 uchun hech qanday emulyatsiya bo'lmadi. Natijani tekshiramiz:

```bash
docker run --rm l24-go
docker run --rm --platform linux/arm64 l24-go
docker create --platform linux/arm64 --name x l24-go; docker cp x:/gateway ./gateway-arm64
file gateway-amd64 gateway-arm64
```

```text
ingest-gateway linux amd64
exec /gateway: exec format error
gateway-amd64: ELF 64-bit LSB executable, x86-64, version 1 (SYSV), statically linked, ...
gateway-arm64: ELF 64-bit LSB executable, ARM aarch64, version 1 (SYSV), statically linked, ...
```

Ikki binary bitta amd64 builder'da yig'ildi, `file` ularni to'g'ri arxitekturalar bilan ko'rsatdi. arm64 image ishga tushmadi, chunki bu host amd64. Aynan shu sabab CI'da arm64 image'ni test qilish uchun arm64 runner yoki emulation kerak: yig'ish va ishga tushirish alohida masalalar.

Go uchun cross-compilation oson (Go'ning o'zida bor). Node.js'da vaziyat boshqacha:

- **Sof JavaScript/TypeScript.** `tsc`, bundler va boshqalar platformadan mustaqil chiqish beradi: ularni `FROM --platform=$BUILDPLATFORM node:22 AS build` da bir marta bajaring va natijani (`dist`) har platforma image'iga nusxalang. Emulation kerak emas.
- **Native addon'lar** (`sharp`, `bcrypt`, `better-sqlite3`): ularning binary'si har platforma va libc uchun alohida. Odatda install paytida prebuilt binary yuklanadi yoki `node-gyp` bilan kompilyatsiya qilinadi. Bu `npm ci` ni target platformada (emulation yoki native node'da) bajarishni yoki cross-toolchain'ni talab qiladi.
- **libc.** `node:22-alpine` musl, `node:22-bookworm-slim` glibc. Prebuilt binary'lar odatda platforma va libc juftligi uchun yoziladi (21-dars). Ikki arxitektura bilan bu ikki baravar ko'p kombinatsiya degani.
- **`npm ci` va `--omit=dev`** (22-dars) multi-platform'da ham o'z o'rnida: runtime image'ga faqat `dependencies` kiradi.

Multi-platform image'ni image store'ga saqlash ham alohida mavzu. Docker hujjatiga ko'ra index'ni saqlay oladigan image store kerak: Docker Engine 29.0 dan containerd image store default, shu sababli bu muhitda `docker buildx build --platform linux/amd64,linux/arm64 ...` natijasi `--load`siz ham lokal store'da index sifatida paydo bo'ldi. Eski sozlamada `docker-container` driver'li builder yaratib, natijani `--push` bilan registry'ga yuborish kerak.

## Misol: index va platforma tanlash laboratoriyada

Laboratoriya modelida `ops.docker.build(..., { platform })` har platforma uchun alohida image yig'adi (`BUILDPLATFORM` har doim `linux/amd64`, `TARGETPLATFORM` va `TARGETARCH` esa so'ralgan platformadan), `ops.oci.index` ularni index'ga birlashtiradi. Modelda emulation narxi yo'q (RUN har doim bir xil tezlikda), farq faqat tuzilma.

```ops run
const df = `FROM --platform=$BUILDPLATFORM golang:1.25-alpine AS build
ARG TARGETOS
ARG TARGETARCH
ARG TARGETPLATFORM
ARG BUILDPLATFORM
WORKDIR /src
COPY go.mod main.go ./
RUN echo "build=$BUILDPLATFORM target=$TARGETPLATFORM arch=$TARGETARCH" > /info
RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -o /out/gateway .
FROM gcr.io/distroless/static-debian12
COPY --from=build /out/gateway /gateway
COPY --from=build /info /info
USER 65532:65532
ENTRYPOINT ["/gateway"]
`;
const ctx = { "go.mod": "module example.com/gw\n\ngo 1.25\n", "main.go": "package main\nfunc main(){}\n" };
const rows = ["linux/amd64", "linux/arm64/v8"].map((p) => {
  const r = ops.docker.build(df, ctx, { platform: p });
  return { platform: p, image: ops.short(r.image.manifestDigest), size: ops.bytesHuman(r.size), info: String(r.fs.get("/info")?.content).trim() };
});
ops.table(rows);
```

```text
 platform       | image        | size  | info
----------------+--------------+-------+----------------------------------------------------
 linux/amd64    | 07843998b61d | 7.3Mi | build=linux/amd64 target=linux/amd64 arch=amd64
 linux/arm64/v8 | 99b353b148ee | 7.3Mi | build=linux/amd64 target=linux/arm64/v8 arch=arm64
```

Ikkala image'ning `BUILDPLATFORM` i bir xil (`linux/amd64`: builder), `TARGETPLATFORM` va `TARGETARCH` esa har xil. Manifest digest'lar farq qiladi, chunki config'dagi `architecture` va `variant` boshqa (va binary boshqa). Endi index tuzamiz, platformalarni tanlaymiz va registry'ga push qilib, har platforma pull'ida qancha yuklanishini ko'ramiz.

```ops run
const df = `FROM --platform=$BUILDPLATFORM golang:1.25-alpine AS build
ARG TARGETOS
ARG TARGETARCH
WORKDIR /src
COPY go.mod main.go ./
RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -o /out/gateway .
FROM gcr.io/distroless/static-debian12
COPY --from=build /out/gateway /gateway
USER 65532:65532
ENTRYPOINT ["/gateway"]
`;
const ctx = { "go.mod": "module example.com/gw\n\ngo 1.25\n", "main.go": "package main\nfunc main(){}\n" };
const imgs = {
  "linux/amd64": ops.docker.build(df, ctx, { platform: "linux/amd64" }).image,
  "linux/arm64/v8": ops.docker.build(df, ctx, { platform: "linux/arm64/v8" }).image,
};
const idx = ops.oci.index(imgs);
console.log(idx.index.mediaType, "manifestlar:", idx.index.manifests.map((m) => m.platform.os + "/" + m.platform.architecture + (m.platform.variant ? "/" + m.platform.variant : "")).join(", "));
for (const want of ["linux/amd64", "linux/arm64", "linux/arm64/v8", "linux/arm/v7", "linux/s390x"]) {
  try { console.log(want.padEnd(16), "->", ops.short(ops.oci.selectPlatform(idx, want).digest)); }
  catch (e) { console.log(want.padEnd(16), "->", e.message.replace("ops.oci.selectPlatform: ", "")); }
}
const reg = new ops.Registry({ name: "registry.example.com", latencyMs: 40, bandwidthMBps: 20 });
reg.push("gateway", "1.0", idx);
for (const p of ["linux/amd64", "linux/arm64"]) {
  const r = reg.pull("gateway:1.0", { platform: p });
  console.log("pull", p, "->", r.downloaded, "blob,", ops.bytesHuman(r.bytes));
}
```

```text
application/vnd.oci.image.index.v1+json manifestlar: linux/amd64, linux/arm64/v8
linux/amd64      -> c104782942fa
linux/arm64      -> d78312ddc5b7
linux/arm64/v8   -> d78312ddc5b7
linux/arm/v7     -> no matching manifest for linux/arm/v7 in the manifest list entries
linux/s390x      -> no matching manifest for linux/s390x in the manifest list entries
pull linux/amd64 -> 14 blob, 1.4Mi
pull linux/arm64 -> 14 blob, 1.4Mi
```

Index'da ikkita manifest. `linux/arm64` so'rovi `linux/arm64/v8` yozuviga mos tushdi (arm64 uchun `v8` standart variant), `linux/arm/v7` va `linux/s390x` esa `no matching manifest` xatosini berdi: aynan shu xabar pod'da `ErrImagePull` ga olib keladi. Pull har platforma uchun faqat o'z manifest'ining layer'larini yukladi.

### Mashq: index'dan platforma tanlash

Real `containerd` mantiqining soddalashtirilgan varianti. Starter faqat `os` va `architecture` ni solishtiradi va attestation yozuvlari bilan variantni hisobga olmaydi.

```ops run
type M = { digest: string; platform: { os: string; architecture: string; variant?: string }; annotations?: Record<string, string> };

function pickPlatform(manifests: M[], want: string): string {
  const [os, architecture, variant] = want.split("/");
  // TODO: variant qoidalari, attestation va unknown/unknown yozuvlarni o'tkazib yuborish
  const m = manifests.find((x) => x.platform.os === os && x.platform.architecture === architecture);
  if (!m) throw new Error(`no matching manifest for ${want}`);
  return m.digest;
}

const list: M[] = [
  { digest: "sha256:aaa", platform: { os: "linux", architecture: "amd64" } },
  { digest: "sha256:bbb", platform: { os: "linux", architecture: "arm", variant: "v7" } },
  { digest: "sha256:ccc", platform: { os: "linux", architecture: "arm64", variant: "v8" } },
];
console.log(pickPlatform(list, "linux/arm64"), pickPlatform(list, "linux/arm/v7"));
```

```ops test
const real: M[] = [
  { digest: "sha256:ffa7", platform: { os: "linux", architecture: "amd64" } },
  { digest: "sha256:8d0e", platform: { os: "unknown", architecture: "unknown" }, annotations: { "vnd.docker.reference.type": "attestation-manifest" } },
  { digest: "sha256:77f4", platform: { os: "linux", architecture: "arm", variant: "v6" } },
  { digest: "sha256:bc6c", platform: { os: "linux", architecture: "arm", variant: "v7" } },
  { digest: "sha256:8b72", platform: { os: "linux", architecture: "arm64", variant: "v8" } },
  { digest: "sha256:b7ff", platform: { os: "unknown", architecture: "unknown" }, annotations: { "vnd.docker.reference.type": "attestation-manifest" } },
  { digest: "sha256:3c31", platform: { os: "linux", architecture: "s390x" } },
];
const fails = (want: string, list: M[] = real) => { try { pickPlatform(list, want); return false; } catch (e: any) { return /no matching manifest for/.test(e.message) && e.message.includes(want); } };
check("amd64 o'z digest'ini oladi", () => pickPlatform(real, "linux/amd64") === "sha256:ffa7");
check("arm64 variant'siz so'rov v8 ga mos", () => pickPlatform(real, "linux/arm64") === "sha256:8b72" && pickPlatform(real, "linux/arm64/v8") === "sha256:8b72");
check("arm/v7 variant aniq tanlanadi", () => pickPlatform(real, "linux/arm/v7") === "sha256:bc6c");
check("arm variant'siz: birinchi mos yozuv (v6)", () => pickPlatform(real, "linux/arm") === "sha256:77f4");
check("noma'lum platforma xato beradi", () => fails("linux/riscv64") && fails("linux/arm/v5") && fails("linux/arm64/v9"));
check("attestation yozuvlar tanlanmaydi", () => fails("unknown/unknown"));
check("index'da variant'siz arm64 yozuvi ham arm64/v8 so'roviga mos", () => pickPlatform([{ digest: "sha256:x", platform: { os: "linux", architecture: "arm64" } }], "linux/arm64/v8") === "sha256:x");
```

## Qachon qo'llamaslik kerak

- **Hamma platforma kerak emas.** Agar production faqat amd64 bo'lsa, arm64 variant build vaqtini va registry hajmini oshiradi, test qilinmagan variantni jo'natish esa xavf. Platformalar ro'yxatini haqiqiy kerakdan tuzing.
- **Emulation bilan og'ir build.** Kompilyatsiya qiladigan yoki katta paketlarni o'rnatadigan `RUN` QEMU ostida sezilarli sekinlashadi (Docker hujjati ogohlantiradi). Imkon bo'lsa cross-compilation yoki native node ishlating.
- **Native addon'li Node.js.** Cross-compilation ko'pincha mumkin emas va emulation yagona yo'l bo'lishi mumkin. Alternativa: native addon'siz kutubxonaga o'tish yoki arm64 uchun native builder.
- **Yig'ish test emas.** Image'ning arm64 variantini yig'ish uni ishga tushirib sinashni anglatmaydi: bu muhitda arm64 image yig'ildi, lekin ishlamadi. CI'da har platforma uchun smoke test (native runner yoki emulation) kerak.
- **Model chegarasi.** Laboratoriyada emulation narxi va libc farqi modellashtirilmagan, `BUILDPLATFORM` har doim `linux/amd64`. Index tuzilishi va platforma tanlash esa real xulqqa mos.

## Production'da

- `docker buildx imagetools inspect <image:tag>` (yoki `--raw | jq`): index'da kerakli platformalar bormi? Attestation yozuvlari soni platformalar sonidan oshmasligi kerak.
- Yig'ishda: `docker buildx build --platform linux/amd64,linux/arm64 --push -t <ref> .`. CI'da (GitHub Actions) bu `docker/build-push-action` va `docker/setup-qemu-action`/`setup-buildx-action` bilan (39-dars).
- Qaysi node arxitekturasi: `kubectl get nodes -L kubernetes.io/arch`. Aralash klasterda image index bo'lmasa pod'lar notekis yiqiladi.
- Belgilar: `exec format error` (konteyner ichida yoki loglarda), `no match for platform in manifest` (`ErrImagePull`), arm64 node'larda faqat bitta image'ning `CrashLoopBackOff` bo'lishi.
- Aralash klasterda vaqtincha chora: `nodeSelector: kubernetes.io/arch: amd64` yoki affinity. Doimiy chora: multi-platform index.
- Cross-compile qilingan binary'ni tekshiring: arm64 runner'da smoke test, yoki emulation bo'lmasa `docker create` + `docker cp` + `file` bilan arxitekturani ko'ring (darsdagidek).

## Xulosa

- Multi-platform image: tag image index'ga ishora qiladi, index har platforma uchun alohida manifest'ni ko'rsatadi, pull faqat host platformasini yuklaydi.
- Noto'g'ri arxitektura `exec format error` beradi: konteyner kernel'ni bo'lishadi, binary mos bo'lishi shart.
- Uch strategiya: QEMU emulation (sodda, sekin), native node'lar (tez, murakkab infratuzilma), cross-compilation (`$BUILDPLATFORM`, `TARGETARCH`; Go uchun eng qulay).
- Node.js'da sof JS platformadan mustaqil, native addon va libc (musl yoki glibc) esa har platforma uchun alohida muammo.
- BuildKit attestation'larni index ichiga `unknown/unknown` manifest sifatida qo'shadi; platforma tanlashda ular o'tkazib yuboriladi.
- Image yig'ish uni ishga tushirishni kafolatlamaydi: har platforma uchun smoke test va Kubernetes'da `kubernetes.io/arch` bilan boshqaruv kerak.
