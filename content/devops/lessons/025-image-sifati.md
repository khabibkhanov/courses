---
n: 25
slug: image-sifati
title: "Image sifati: hadolint, vulnerability scanning va SBOM"
summary: "Image'ni production'ga chiqarishdan oldin uch tekshiruv: Dockerfile'ni hadolint bilan lint qilish (DLxxxx qoidalari, ShellCheck, `--failure-threshold`), image'ni Trivy bilan zaiflik bazasi bo'yicha skanerlash (severity, `--ignore-unfixed`, base image'lar solishtiruvi) va SBOM (SPDX va CycloneDX): image tarkibining mashina o'qiydigan ro'yxati. Real hadolint 2.16.1, Trivy 0.77.0, BuildKit `--sbom=true` va syft chiqishlari; laboratoriyada SBOM'ni build natijasidan yig'ish, advisory bilan solishtirish va CI gate siyosati."
duration: 55
sources:
  - id: hadolint
    note: "Qoidalar (DLxxxx, SCxxxx), `--failure-threshold`, `--ignore`, inline ignore, ShellCheck integratsiyasi"
  - id: trivy
    note: "`trivy image`, scanner'lar, `--severity`, `--ignore-unfixed`, `--exit-code`, `.trivyignore`, `trivy sbom`"
  - id: cyclonedx
    note: "CycloneDX: components, bomFormat va specVersion, komponent turlari"
  - id: spdx
    note: "SPDX: Document, packages, spdxVersion va creationInfo"
  - id: docker-sbom
    note: "`docker buildx build --sbom=true`: SBOM attestation image index ichida"
quiz:
  - q: "`hadolint Dockerfile` chiqishida `DL3006 warning: Always tag the version of an image explicitly` va `DL3008 warning: Pin versions in apt get install`. CI qaysi holatda qizil bo'ladi?"
    options:
      - "Faqat `error` darajasidagi topilma bo'lsa, `warning` job'ni yiqitmaydi"
      - "Hech qachon: hadolint tavsiya beradi va exit kodi doim 0 bo'ladi"
      - "Standart sozlamada `info` va undan yuqori har qanday topilmada"
      - "Faqat `SC` (ShellCheck) qoidalari topilsa, `DL` qoidalari ogohlantiradi xolos"
    answer: 2
    explain: "Darsdagi real ishga tushirishda faqat `warning` va `info` topilmalari bor edi va exit kod 1 chiqdi. `--failure-threshold error` bilan xuddi shu Dockerfile 0 qaytardi. Chegarani jamoa tanlaydi: avval error, keyin warning."
  - q: "Trivy `node:22-alpine` skanerida OS paketlari uchun 0 topilma, lekin jami 52 ta (1 CRITICAL, 34 HIGH) ko'rsatdi. Topilmalar qayerdan?"
    options:
      - "Trivy adashgan: Alpine musl ishlatgani uchun unda ma'lum zaiflik bo'lmaydi"
      - "Node.js runtime'ning o'zidan (22.24.0 versiyasi), ya'ni `Node.js` lang-pkgs target'idan"
      - "npm keshida qolgan eski tarball'lardan, ular OS paketi hisoblanmaydi"
      - "Alpine'ning eskirgan `apk` indeksidan, `apk update` qilinsa yo'qoladi"
    answer: 1
    explain: "Trivy ikki turdagi target ko'rsatdi: `os-pkgs` (0) va `lang-pkgs: Node.js` (52). Topilmalar Node.js runtime versiyasiga bog'liq. Shuning uchun base image'ni distroless'ga almashtirish faqat OS paketlarini kamaytiradi, Node versiyasi uchun esa image'ni yangilash (yangi patch) kerak."
  - q: "`trivy image --ignore-unfixed` distroless/nodejs22 uchun topilmalarni 106 dan 40 ga tushirdi. Bu raqamni nima uchun hisobotga 'zaiflik yo'q' deb yozib bo'lmaydi?"
    options:
      - "Yamog'i chiqmagan zaifliklar faqat yashirilgan, ular image'da haligacha mavjud"
      - "Flag skanerlashni tezlashtirish uchun 66 ta topilmani tasodifiy tashlab yuboradi"
      - "Flag faqat CRITICAL darajani qoldiradi, HIGH va pastlari hisobga kirmay qoladi"
      - "Flag bazaning eski nusxasini ishlatadi, yangi CVE'lar ko'rinmaydi"
    answer: 0
    explain: "`--ignore-unfixed` yamoq mavjud bo'lmagan topilmalarni chiqarmaydi. CI gate uchun foydali (bajarib bo'ladigan ishga qaratadi), lekin xavf baholashda yashirilgan topilmalarni alohida kuzatish kerak: yamoq chiqqach ular blocker bo'ladi."
  - q: "SBOM nima va nega faqat skaner natijasidan farq qiladi?"
    options:
      - "SBOM image'dagi ma'lum zaifliklarning build paytida muzlatib qo'yilgan ro'yxati"
      - "SBOM Dockerfile va uning barcha layer buyruqlarining tarixiy nusxasi"
      - "SBOM image kelib chiqishini tasdiqlaydigan kriptografik imzo fayli"
      - "SBOM image tarkibining inventari: paket nomi, versiyasi va manbasi"
    answer: 3
    explain: "SBOM tarkibni qayd qiladi (SPDX yoki CycloneDX formatida), zaifliklar esa vaqt o'tishi bilan o'zgaradi. Darsda `trivy sbom` BuildKit yozgan SPDX fayldan image skaneri bilan bir xil natija berdi (1 CRITICAL, 34 HIGH), image'ning o'ziga tegmasdan."
  - q: "`docker buildx build --sbom=true` natijasini OCI tar'ga eksport qildik. Index ichida nimani ko'rish mumkin?"
    options:
      - "SBOM uchun yaratilgan alohida registry va unga ko'rsatuvchi havola yozuvi"
      - "SBOM image fayl tizimiga qo'shilgan `/sbom.json` fayli, u oxirgi layer'da turadi"
      - "`unknown/unknown` platformali `attestation-manifest` va uning ichida SPDX hujjat"
      - "SBOM faqat build log'iga chiqadi, OCI tar ichida esa image manifest'ining o'zi qoladi"
    answer: 2
    explain: "BuildKit SBOM'ni attestation sifatida image'dan tashqarida (index'dagi alohida manifest) saqlaydi, image ichiga fayl qo'shmaydi. Shuning uchun image hajmi va digest'i image manifest'iga bog'liq, attestation uni o'zgartirmaydi (24-darsda ko'rgan `unknown/unknown` yozuvlari)."
  - q: "SBOM'dagi 220 ta paketdan 196 tasi `/usr/local/lib/node_modules/npm/...` ostidan. Nimani anglatadi va nima qilish mumkin?"
    options:
      - "Bular npm'ning o'z bog'liqliklari, runtime'da npm kerak bo'lmasa olib tashlanadi"
      - "Dasturingizning 196 ta tranzitiv bog'liqligi global o'rnatilgan, hammasini yangilash kerak"
      - "syft bitta paketni bir necha marta sanagan, bu yozuvlarni e'tiborsiz qoldirish mumkin"
      - "Bu paketlar faqat build stage'da turadi va yakuniy image hajmiga umuman kirmaydi"
    answer: 0
    explain: "Rasmiy `node` image'ga npm kiritilgan va syft uning ichki `node_modules` ni ham hisobga oladi. Runtime'da npm kerak bo'lmasa (22-dars: node'ni to'g'ridan-to'g'ri ishga tushiramiz), npm'siz image yoki distroless SBOM'ni va hujum yuzasini kamaytiradi."
  - q: "Bir jamoa CI gate'ni 'har qanday HIGH topilmasi pipeline'ni yiqitadi' qilib yozdi. Hafta o'tmay hamma `--exit-code 0` bilan o'tkazib yuboryapti. Qaysi o'zgarish gate'ni barqaror qiladi?"
    options:
      - "Gate'ni olib tashlab, skaner hisobotini haftada bir marta qo'lda ko'rib chiqishga o'tish"
      - "Yamog'i bor CRITICAL/HIGH'da yiqitish, qabul qilinganini `.trivyignore` ga yozish"
      - "Chegarani LOW'ga tushirib, jamoani har bir mayda topilmani darhol tuzatishga o'rgatish"
      - "Skanerni faqat production'ga deploy bo'lgandan keyin ishga tushirib, xabar yuborish"
    answer: 1
    explain: "Aksiya qilib bo'lmaydigan topilma gate'ni shovqinga aylantiradi. `--ignore-unfixed` va ruxsat ro'yxati (sabab, muddat bilan) gate'ni haqiqatan bajariladigan ishga bog'laydi; base image'ni muntazam qayta yig'ish esa topilmalarning katta qismini o'zi yo'qotadi."
task:
  title: "CI gate: topilmalar va siyosat"
  prompt: |
    `gate(findings, policy)` funksiyasini yozing. `findings` - skaner topilmalari: `{ id, severity, fixed? }` (`fixed` - tuzatilgan versiya, yo'q bo'lsa yamoq hali chiqmagan). `policy` - `{ failOn, ignoreUnfixed?, allow? }`:

    - `failOn` - `"UNKNOWN" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"`: shu daraja va undan yuqori topilmalar pipeline'ni to'xtatadi (daraja tartibi: UNKNOWN < LOW < MEDIUM < HIGH < CRITICAL);
    - `ignoreUnfixed` - `true` bo'lsa `fixed` bo'lmagan topilmalar hisobga olinmaydi;
    - `allow` - qabul qilingan topilma id'lari (`.trivyignore` kabi): hisobga olinmaydi.

    Natija: `{ exitCode, blocking }`. `blocking` - to'xtatuvchi topilma id'lari: avval darajasi yuqorilari, bir xil darajada id bo'yicha alifbo tartibida. Hech biri bo'lmasa `exitCode` 0, aks holda 1.

    Starter faqat darajani tekshiradi: `ignoreUnfixed` va `allow` ni e'tiborsiz qoldiradi va tartiblamaydi. Testlar qo'lda tuzilgan topilmalar bilan ishlaydi.
  lang: ts
  starter: |
    type Sev = "UNKNOWN" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    type Finding = { id: string; severity: Sev; fixed?: string };
    type Policy = { failOn: Sev; ignoreUnfixed?: boolean; allow?: string[] };

    const RANK: Record<Sev, number> = { UNKNOWN: 0, LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 };

    function gate(findings: Finding[], policy: Policy): { exitCode: number; blocking: string[] } {
      // TODO: ignoreUnfixed va allow ni hisobga oling, tartiblang
      const blocking = findings.filter((f) => RANK[f.severity] >= RANK[policy.failOn]).map((f) => f.id);
      return { exitCode: blocking.length ? 1 : 0, blocking };
    }

    const found: Finding[] = [
      { id: "LAB-1", severity: "HIGH", fixed: "1.2.3" },
      { id: "LAB-2", severity: "CRITICAL" },
      { id: "LAB-3", severity: "MEDIUM", fixed: "2.0.0" },
    ];
    console.log(JSON.stringify(gate(found, { failOn: "HIGH", ignoreUnfixed: true })));
  solution: |
    type Sev = "UNKNOWN" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    type Finding = { id: string; severity: Sev; fixed?: string };
    type Policy = { failOn: Sev; ignoreUnfixed?: boolean; allow?: string[] };

    const RANK: Record<Sev, number> = { UNKNOWN: 0, LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 };

    function gate(findings: Finding[], policy: Policy): { exitCode: number; blocking: string[] } {
      const allow = new Set(policy.allow ?? []);
      const blocking = findings
        .filter((f) => RANK[f.severity] >= RANK[policy.failOn])
        .filter((f) => !allow.has(f.id))
        .filter((f) => !policy.ignoreUnfixed || f.fixed)
        .sort((a, b) => RANK[b.severity] - RANK[a.severity] || a.id.localeCompare(b.id))
        .map((f) => f.id);
      return { exitCode: blocking.length ? 1 : 0, blocking };
    }

    const found: Finding[] = [
      { id: "LAB-1", severity: "HIGH", fixed: "1.2.3" },
      { id: "LAB-2", severity: "CRITICAL" },
      { id: "LAB-3", severity: "MEDIUM", fixed: "2.0.0" },
    ];
    console.log(JSON.stringify(gate(found, { failOn: "HIGH", ignoreUnfixed: true })));
  solutionNotes: |
    - Siyosat bir necha mustaqil filtrdan iborat: daraja, ruxsat ro'yxati, `fixed` mavjudligi. Har birini alohida `filter` qilish xatoga kam moyil va Trivy bayroqlariga (`--severity`, `.trivyignore`, `--ignore-unfixed`) bir-bir mos keladi.
    - `fixed` bo'sh satr yoki `undefined` bo'lsa yamoq yo'q: `!policy.ignoreUnfixed || f.fixed` yamoqsiz topilmani faqat bayroq yoqilganda tashlaydi.
    - Tartib: avval yuqori daraja, keyin id bo'yicha. `sort` raqamli farq bilan, `localeCompare` bir xil darajada barqaror natija beradi.
    - `exitCode` faqat `blocking` uzunligidan: `allow` dagi topilma gate'ni yiqitmaydi, lekin hisobotda (skaner chiqishida) ko'rinishda qoladi: gate va hisobot ikki alohida narsa.
  checklist:
    - "Daraja chegarasi `failOn` va undan yuqori topilmalarni oladi"
    - "`allow` dagi id'lar hisobga olinmaydi"
    - "`ignoreUnfixed` faqat `fixed` yo'q topilmalarni tashlaydi"
    - "Natija daraja kamayish va id alifbo tartibida"
---

## Muammo

`ingest-api` image'i build bo'ldi va ishlayapti, lekin Dockerfile'da `FROM node` (tag'siz), `apt-get install -y curl` va `CMD npm start`. Uch hafta o'tgach xavfsizlik jamoasi yozadi: "production'dagi image'da `openssl` ning yangi zaifligi bor. Qaysi servislar ta'sirlangan?". Siz bilmaysiz: image ichida qaysi paketlar, qaysi versiyada borligini hech qayerda yozib qo'ymagansiz. Image'larni birma-bir ochib `dpkg -l` yuritishga to'g'ri keladi.

Bu muammo uchta qatlamda yechiladi. Birinchi qatlam, **Dockerfile sifati**: ishonchsiz yozilgan Dockerfile (tag'siz base, keshni to'ldiruvchi `apt-get`, root bilan ishga tushish) keyingi muammolarning ko'pini o'zi yaratadi. Uni build'dan oldin avtomatik tekshirish mumkin (lint). Ikkinchi qatlam, **image tarkibidagi zaifliklar**: paketlar ma'lum zaiflik bazasi bilan solishtiriladi (vulnerability scanning). Uchinchi qatlam, **SBOM** (Software Bill of Materials): image tarkibining build paytida yozib qo'yilgan, mashina o'qiydigan inventari. Shu uchtasi bilan savolga bir daqiqada javob beriladi: "qaysi image'larda `openssl` 3.5.9 bor?".

## Asosiy g'oya

### hadolint: Dockerfile linter

hadolint Dockerfile'ni AST'ga parse qiladi va qoidalarni shu daraxt ustida ishga tushiradi; `RUN` ichidagi shell kod uchun ShellCheck'dan foydalanadi (hadolint README). Qoidalar ikki oilada: `DLxxxx` (Dockerfile) va `SCxxxx` (ShellCheck). Har qoidaning darajasi bor: `error`, `warning`, `info`, `style`.

Real hadolint 2.16.1 ni (Docker image sifatida) quyidagi Dockerfile'da ishga tushirdik:

```dockerfile
FROM node
RUN apt-get update && apt-get install -y curl
WORKDIR /app
COPY . .
RUN npm install
ENV NODE_ENV production
CMD npm start
```

```bash
docker run --rm -i hadolint/hadolint hadolint --no-color - < Dockerfile
```

```text
-:1 DL3006 warning: Always tag the version of an image explicitly
-:2 DL3008 warning: Pin versions in apt get install. Instead of `apt-get install <package>` use `apt-get install <package>=<version>`
-:2 DL3015 info: Avoid additional packages by specifying `--no-install-recommends`
-:2 DL3009 info: Delete the apt lists (/var/lib/apt/lists) after installing something
-:7 DL3025 warning: Use arguments JSON notation for CMD and ENTRYPOINT arguments
```

Exit kod 1. Besh topilma, hammasi oldingi darslarning qoidalari: tag'siz `FROM` harakatlanuvchi kirish (23-dars), `apt-get` ning `lists` va `--no-install-recommends` haqidagi qoidalari image hajmi (23-dars), shell form `CMD` PID 1 muammosi (22-dars). Ikkinchi Dockerfile'da boshqa qoidalar:

```dockerfile
FROM node:22-alpine
# hadolint ignore=DL3018
RUN apk add curl
WORKDIR /app
ADD server.js /app/
RUN cd /app && echo $HOME | cat
USER root
CMD ["node", "server.js"]
```

```text
-:3 DL3019 info: Use the `--no-cache` switch to avoid the need to use `--update` and remove `/var/cache/apk/*` when done installing packages
-:5 DL3020 error: Use COPY instead of ADD for files and folders
-:6 DL3003 warning: Use WORKDIR to switch to a directory
-:6 DL4006 warning: Set the SHELL option -o pipefail before RUN with a pipe in it. If you are using /bin/sh in an alpine image or if your shell is symlinked to busybox then consider explicitly setting your SHELL to /bin/ash, or disable this check
-:6 SC2086 info: Double quote to prevent globbing and word splitting.
-:7 DL3066 info: Non-numeric user-id may not be resolvable by host system
-:7 DL3002 warning: Last USER should not be root
```

Uch narsa e'tiborga loyiq. `# hadolint ignore=DL3018` inline izohi keyingi qatorning shu qoidasini o'chirdi (apk versiya qadash qoidasi chiqmadi, boshqalari chiqdi). `SC2086` ShellCheck topilmasi: `$HOME` qo'shtirnoqsiz. `DL3002` esa `USER root` ni ushlaydi, lekin `USER` umuman yo'q Dockerfile'ni hadolint ushlamaydi (birinchi namunada `USER` yo'q va `DL3002` chiqmadi): non-root'ni 22-darsdagi kabi alohida tekshirish kerak (masalan, image'ni `docker inspect` bilan).

CI uchun muhim bayroq `--failure-threshold`. Standart holatda `info` topilmasi ham exit kod 1 beradi. Birinchi Dockerfile'ni `--failure-threshold error` bilan ishga tushirsak exit kod 0 bo'ladi (error yo'q), topilmalar baribir ko'rinadi. Amaliy yo'l: avval chegara `error`, keyin `warning`; qoidani `--ignore` yoki `.hadolint.yaml` dagi `ignored` ro'yxati bilan o'chirishni sababi bilan yozing.

### Trivy: image'ni zaiflik bazasi bilan solishtirish

Zaiflik skaneri image'dagi paketlar ro'yxatini (OS paket menejeri bazasi va til paketlari: `package-lock.json`, `node_modules`) ma'lum zaifliklar bazasi (CVE va distributiv advisory'lari) bilan solishtiradi. Trivy bazani OCI artifact sifatida registry'dan yuklaydi va lokal keshlaydi. Real Trivy 0.77.0 (bu muhitda konteyner sifatida, `docker.sock` orqali lokal image'larni o'qib; baza `mirror.gcr.io/aquasec/trivy-db` dan) bazasi `UpdatedAt: 2026-12-16 01:11:48 UTC` edi. Raqamlar kunlik o'zgaradi: ularni qat'iy qiymat deb emas, joriy kun uchun namuna deb o'qing.

Beshta base image'ni (21-dars) skaner qildik:

```bash
trivy image --scanners vuln --format json -q <image> | jq '...severity bo'yicha sanash...'
```

```text
IMAGE                                     CRIT  HIGH   MED   LOW
alpine:3.22                                  0     7    11    10
node:22-alpine                               1    34    16     1
node:22-bookworm-slim                        2    59   135   100
gcr.io/distroless/nodejs22-debian12          1     7    57    36
gcr.io/distroless/static-debian12            0     0     0     0
```

Bu jadvaldan to'g'ri xulosa chiqarish uchun bir necha izoh. Birinchidan, `node:22-alpine` da OS paketlari bo'yicha 0 topilma, hamma 52 topilma `Node.js` target'idan, ya'ni Node.js runtime binary'sining versiyasi (22.24.0) bo'yicha. Ikkinchidan, `distroless/nodejs22` da 106 ta topilmaning hammasi OS paketlaridan, `--ignore-unfixed` bilan esa 40 ta qoladi. Ya'ni 66 tasi uchun hali tuzatilgan versiya yo'q. Uchinchidan, `static-debian12` (Node'siz, faqat statik binary uchun) bo'sh: kam paket, kam topilma. Xulosa "distroless xavfsizroq" emas, balki "topilma soni tarkibdagi paketlar soniga va ularning yangiligiga bog'liq": distroless'da ham 106 ta topilma bor va ularning katta qismi uchun yamoq hali yo'q.

Gate'ni boshqaradigan asosiy Trivy bayroqlari:

| Bayroq | Vazifasi |
|---|---|
| `--severity HIGH,CRITICAL` | Faqat shu darajalarni ko'rsatish |
| `--ignore-unfixed` | Tuzatilgan versiyasi yo'q topilmalarni ko'rsatmaslik |
| `--exit-code 1` | Topilma bo'lsa shu kod bilan chiqish (CI'ni yiqitish) |
| `.trivyignore` | Qabul qilingan topilma ID'lari ro'yxati (sabab va muddat izohi bilan yozing) |
| `--scanners vuln,misconfig,secret` | Zaiflikdan tashqari konfiguratsiya xatolari va fayldagi secret'larni ham qidirish |

### SBOM: image tarkibi inventari

SBOM image ichidagi har komponentning (OS paketi, npm paketi, binary) nomi, versiyasi, litsenziyasi va manbasini yozadi. Ikki keng tarqalgan format: **SPDX** (Linux Foundation) va **CycloneDX** (OWASP). Skaner SBOM'ni o'zi ham yaratishi mumkin (Trivy, syft), lekin eng qulay joy build paytida: BuildKit `--sbom=true` bilan image index'iga **attestation** sifatida SBOM qo'shadi (docker-sbom). 24-darsda ko'rgan `unknown/unknown` `attestation-manifest` yozuvi aynan shu.

Real tajriba: `FROM node:22-alpine`, `ms` paketi bilan kichik loyiha, `docker buildx build --sbom=true --provenance=mode=min -o type=oci,dest=out.tar .`. Index'ni ochdik:

```bash
# index.json -> manifest list -> attestation manifest -> layers[].annotations
jq -r '.manifests[] | [.platform.os+"/"+.platform.architecture, (.annotations["vnd.docker.reference.type"]//"image")] | @tsv'
jq -r '.layers[] | [.annotations["in-toto.io/predicate-type"], .size] | @tsv'
```

```text
linux/amd64	image
unknown/unknown	attestation-manifest
https://spdx.dev/Document	612412
https://slsa.dev/provenance/v1	1165
```

Attestation manifest'da ikki layer: SPDX hujjat (612 kB) va SLSA provenance (1 kB; provenance 38-darsda). SPDX hujjatining ichi:

```bash
jq -r '.predicate.spdxVersion, (.predicate.packages|length)' sbom.json
jq -r '.predicate.packages[] | select(.name=="ms" or .name=="node" or .name=="musl") | [.name,.versionInfo] | @tsv' sbom.json
jq -r '.predicate.creationInfo.creators[]' sbom.json
```

```text
SPDX-2.3
220
ms	2.1.3
musl	1.2.6-r7
node	22.24.0
Organization: Anchore, Inc
Tool: syft-v1.57.2
Tool: buildkit-v0.34.2
```

220 paket. Ularni joylashuvi bo'yicha guruhlasak: 196 tasi `/usr/local/lib/node_modules/npm/...` ostidan (npm'ning o'z bog'liqliklari), 1 tasi bizning `/app` dan (`ms`), 23 tasi boshqalar (musl, Node.js, Alpine paketlari). Ya'ni sizning bitta bog'liqligingiz uchun SBOM'da npm'ning 196 ta paketi bor. Bu nafaqat SBOM hajmi: skaner ham shu paketlarni tekshiradi va ularning zaifliklarini hisobotga qo'shadi, garchi runtime'da npm hech qachon ishlamasa ham. Runtime image'dan npm'ni chiqarish (multi-stage yoki distroless) skaner shovqinini kamaytiradi.

Yana bitta amaliy tasdiq: BuildKit yozgan SPDX faylni `trivy sbom` bilan skanerladik va natija image'ni to'g'ridan-to'g'ri skanerlash bilan bir xil chiqdi (`CRITICAL=1 HIGH=34`). Ya'ni SBOM bor bo'lsa image'ni qayta tortmasdan, yangi zaiflik e'lon qilingan kuni ham tekshirish mumkin. syft CycloneDX formatida bir xil image uchun 502 komponent chiqardi (282 tasi `file` turida: syft fayllarni ham komponent sifatida yozadi), 218 `library`, 1 `application` va 1 `operating-system`. Formatlar o'rtasida komponent soni farq qilishi normal: ular ma'lumotni turlicha modellashtiradi.

```mermaid
flowchart LR
    D["Dockerfile"] -->|hadolint| L{"lint"}
    L -->|ok| B["buildx build --sbom=true"]
    B --> I["image + attestation (SBOM)"]
    I -->|trivy image / trivy sbom| S{"gate: severity, ignore-unfixed"}
    S -->|ok| R["registry (push)"]
    S -->|fail| X["pipeline to'xtaydi"]
    I -->|SBOM saqlanadi| A["yangi CVE: SBOM bo'yicha qayta tekshiruv"]
```

## Chuqurroq: topilmalarni to'g'ri talqin qilish

**Match qanday ishlaydi.** Skaner komponent (nom, versiya, ekotizim) ni advisory bazasidagi `paket + versiya diapazoni` bilan solishtiradi. Diapazon semver (npm uchun), distributiv versiya qoidasi (apk, dpkg) yoki CPE bo'lishi mumkin. Topilma `fixed` maydoni bilan keladi: shu versiyaga yangilansangiz yo'qoladi. `fixed` bo'sh bo'lsa yamoq hali yo'q.

**Aksiya qilinadigan topilma.** Hammasi ham ishlaydigan xavf emas. Zaiflik image'dagi paketning ishlatilmaydigan qismida bo'lishi mumkin (masalan, npm'ning internal paketi, runtime'da chaqirilmaydi). Shuning uchun ustuvorlik: (1) CRITICAL va HIGH, fixed mavjud; (2) tashqaridan kirish mumkin bo'lgan komponentlar; (3) qolganlari rejali yangilashda. Skaner "bor" deydi, "ekspluatatsiya mumkin" demaydi (VEX hujjatlari shu farqni yozish uchun, bu darsdan tashqarida).

**Bazaning vaqtga bog'liqligi.** Bugun toza image ertaga topilma bilan chiqishi mumkin: kod o'zgarmadi, baza o'zgardi. Shuning uchun skanerni faqat PR'da emas, jadval bo'yicha ham ishga tushiring (CI darslarida schedule trigger) va SBOM'ni saqlab qo'ying.

**Skanerning ko'r joylari.** Skaner faqat taniydigan narsani ko'radi: paket menejeri bazasi yoki lock fayl bilan e'lon qilingan komponentlar. `curl ... | tar xz` bilan qo'lda yuklangan binary yoki vendored kutubxona ko'rinmasligi mumkin. SBOM generatori ham xuddi shu cheklovga ega (syft fayl tahlili bilan qisman to'ldiradi, shuning uchun 282 `file` komponenti chiqdi).

**Lint chegarasi.** hadolint Dockerfile matnini tahlil qiladi, image'ni emas. Build argumentlari yoki `FROM` dagi o'zgaruvchi orqali kelgan qiymatni bilmaydi. Image haqiqatda non-root'mi, devDependencies yo'qmi: bularni image'ning o'zida tekshirish kerak (22-dars).

## Misol: SBOM va advisory laboratoriyada

Laboratoriyada skaner yo'q, lekin uning ikki qismini modellashtirish mumkin: build natijasidan komponentlar ro'yxatini yig'ish (SBOM) va uni advisory ma'lumotlari bilan semver bo'yicha solishtirish. Quyidagi advisory'lar **o'quv ma'lumoti**: ID'lar `LAB-` bilan boshlanadi va haqiqiy CVE emas.

Birinchi blok `ops.docker.build` natijasidagi fayl tizimidan `package.json` fayllarini o'qib npm paketlarini va base image paket ro'yxatidan OS komponentlarini yig'adi, CycloneDX'ga o'xshash hujjat tuzadi va uning digest'ini ko'rsatadi. Bog'liqlik qo'shilsa digest o'zgaradi: SBOM image tarkibining barmoq izi.

```ops run
const mk = (deps) => {
  const pk = { name: "ingest-api", version: "1.0.0", dependencies: deps, devDependencies: { typescript: "^5.7.0" } };
  const ctx = { "package.json": JSON.stringify(pk), "package-lock.json": "{}", "server.js": "1\n" };
  const r = ops.docker.build(`FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY server.js ./\nUSER 1000\nCMD ["node", "server.js"]\n`, ctx);
  const components = [];
  for (const [path, e] of r.fs) {
    if (!path.endsWith("/package.json")) continue;
    if (!path.includes("/node_modules/") && !path.startsWith("/usr/local/lib/node_modules/npm/")) continue;
    const j = JSON.parse(e.content);
    components.push({ type: "library", name: j.name, version: j.version, where: path.startsWith("/app/") ? "app" : "npm" });
  }
  for (const p of ops.docker.images["node:22-alpine"].packages) {
    const m = p.match(/^(\S+) \(v?([^)]+)\)$/);
    components.push({ type: "os", name: m ? m[1] : p, version: m ? m[2] : "-", where: "base" });
  }
  return { bomFormat: "CycloneDX", specVersion: "1.6", components };
};
const a = mk({ fastify: "^5.0.0", pg: "^8.13.0" });
const b = mk({ fastify: "^5.0.0", pg: "^8.13.0", zod: "^3.24.0" });
ops.table(a.components.filter((c) => c.where !== "base").concat(a.components.filter((c) => ["musl", "nodejs", "libcrypto3"].includes(c.name))));
console.log("SBOM digest a:", ops.short(ops.digest(ops.canonical(a))), "komponent:", a.components.length);
console.log("SBOM digest b:", ops.short(ops.digest(ops.canonical(b))), "komponent:", b.components.length, "(zod qo'shildi)");
```

```text
 type    | name       | version | where
---------+------------+---------+-------
 library | npm        | 10.9.9  | npm
 library | fastify    | 5.0.0   | app
 library | pg         | 8.13.0  | app
 os      | libcrypto3 | -       | base
 os      | musl       | -       | base
 os      | nodejs     | 22.24.0 | base
SBOM digest a: dd8b1b68bf2d komponent: 20
SBOM digest b: ef143adec598 komponent: 21 (zod qo'shildi)
```

Runtime image'da `typescript` yo'q (`--omit=dev`), lekin npm'ning o'zi bor. `zod` qo'shilgach digest o'zgardi: SBOM image tarkibiga bog'langan. Endi advisory bilan solishtiramiz va Trivy'ga o'xshash natija jadvalini chiqaramiz. `ops.semver.satisfies` versiyani diapazon bilan solishtiradi.

```ops run
const sbom = [
  { name: "fastify", version: "5.0.0" }, { name: "pg", version: "8.13.0" }, { name: "npm", version: "10.9.9" },
  { name: "node", version: "22.24.0" }, { name: "musl", version: "1.2.6" },
];
const advisories = [
  { id: "LAB-0001", pkg: "fastify", range: "<5.1.0", severity: "HIGH", fixed: "5.1.0" },
  { id: "LAB-0002", pkg: "pg", range: ">=8.0.0 <8.13.1", severity: "MEDIUM", fixed: "8.13.1" },
  { id: "LAB-0003", pkg: "musl", range: "<1.2.7", severity: "LOW" },
  { id: "LAB-0004", pkg: "node", range: ">=22.0.0 <22.25.0", severity: "CRITICAL", fixed: "22.25.0" },
  { id: "LAB-0005", pkg: "npm", range: "<10.9.9", severity: "HIGH", fixed: "10.9.9" },
];
const findings = sbom.flatMap((c) => advisories.filter((a) => a.pkg === c.name && ops.semver.satisfies(c.version, a.range))
  .map((a) => ({ id: a.id, package: c.name, installed: c.version, severity: a.severity, fixed: a.fixed ?? "-" })));
ops.table(findings);
const unfixed = findings.filter((f) => f.fixed === "-").length;
console.log(`jami ${findings.length} topilma, shundan yamoqsiz: ${unfixed}`);
```

```text
 id       | package | installed | severity | fixed
----------+---------+-----------+----------+---------
 LAB-0001 | fastify | 5.0.0     | HIGH     | 5.1.0
 LAB-0002 | pg      | 8.13.0    | MEDIUM   | 8.13.1
 LAB-0004 | node    | 22.24.0   | CRITICAL | 22.25.0
 LAB-0003 | musl    | 1.2.6     | LOW      | -
jami 4 topilma, shundan yamoqsiz: 1
```

`npm` 10.9.9 `<10.9.9` diapazoniga kirmadi, shuning uchun `LAB-0005` yo'q: yangilangan versiya topilmani yo'qotadi. `musl` uchun yamoq yo'q (`fixed: -`): `--ignore-unfixed` bu topilmani yashiradi, lekin u qoladi.

### Mashq: CI gate siyosati

Trivy bayroqlarini (`--severity`, `--ignore-unfixed`, `.trivyignore`) bitta funksiyaga yig'amiz. Starter faqat darajani tekshiradi.

```ops run
type Sev = "UNKNOWN" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
type Finding = { id: string; severity: Sev; fixed?: string };
type Policy = { failOn: Sev; ignoreUnfixed?: boolean; allow?: string[] };

const RANK: Record<Sev, number> = { UNKNOWN: 0, LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 };

function gate(findings: Finding[], policy: Policy): { exitCode: number; blocking: string[] } {
  // TODO: ignoreUnfixed va allow ni hisobga oling, tartiblang
  const blocking = findings.filter((f) => RANK[f.severity] >= RANK[policy.failOn]).map((f) => f.id);
  return { exitCode: blocking.length ? 1 : 0, blocking };
}

const found: Finding[] = [
  { id: "LAB-1", severity: "HIGH", fixed: "1.2.3" },
  { id: "LAB-2", severity: "CRITICAL" },
  { id: "LAB-3", severity: "MEDIUM", fixed: "2.0.0" },
];
console.log(JSON.stringify(gate(found, { failOn: "HIGH", ignoreUnfixed: true })));
```

```ops test
const set: Finding[] = [
  { id: "B-2", severity: "HIGH", fixed: "1.0.1" },
  { id: "A-1", severity: "HIGH", fixed: "2.0.0" },
  { id: "C-3", severity: "CRITICAL" },
  { id: "D-4", severity: "MEDIUM", fixed: "3.0.0" },
  { id: "E-5", severity: "LOW" },
];
const g = (policy: Policy, f: Finding[] = set) => gate(f, policy);
check("failOn HIGH: HIGH va CRITICAL to'xtatadi, tartib: daraja, keyin id", () => g({ failOn: "HIGH" }).blocking.join() === "C-3,A-1,B-2" && g({ failOn: "HIGH" }).exitCode === 1);
check("ignoreUnfixed yamoqsiz CRITICAL ni tashlaydi", () => g({ failOn: "HIGH", ignoreUnfixed: true }).blocking.join() === "A-1,B-2");
check("allow ro'yxatidagi id hisobga olinmaydi", () => g({ failOn: "HIGH", allow: ["A-1", "C-3"] }).blocking.join() === "B-2");
check("hamma ruxsat berilsa exitCode 0 va bo'sh ro'yxat", () => { const r = g({ failOn: "HIGH", allow: ["A-1", "B-2", "C-3"] }); return r.exitCode === 0 && r.blocking.length === 0; });
check("failOn CRITICAL faqat CRITICAL'ni oladi", () => g({ failOn: "CRITICAL" }).blocking.join() === "C-3");
check("bo'sh topilma ro'yxati: exitCode 0", () => g({ failOn: "LOW" }, []).exitCode === 0);
check("UNKNOWN chegarasi hammasini oladi", () => g({ failOn: "UNKNOWN" }).blocking.length === 5);
```

## Qachon qo'llamaslik kerak

- **Gate'ni birinchi kundan qat'iy qilmang.** Mavjud image'larda yuzlab topilma bo'ladi. Avval hisobot rejimi (exit kod 0), keyin faqat yangi topilmalar uchun, keyin fixed CRITICAL uchun. Aks holda jamoa gate'ni o'chirib qo'yadi.
- **Skaner natijasi xavf baholash emas.** Topilma soni ishlatilmaydigan kod yo'lini ham sanaydi. Bitta "HIGH" ni yopish uchun image'ni sindirish yoki ishlamaydigan yangilash qimmatga tushadi. Ustuvorlik va kontekst kerak.
- **`.trivyignore` va `hadolint ignore` axlatxona emas.** Har yozuv uchun sabab va muddat izohi bo'lsin; aks holda ro'yxat o'sib boradi va haqiqiy xavf yashirinadi.
- **SBOM o'z-o'zidan xavfsizlik bermaydi.** U faqat inventar. Qimmati uni saqlash, qidirish va yangi zaiflik chiqqanda ishlatishda: usiz u shunchaki katta fayl.
- **Lint va skaner build'ni almashtirmaydi.** hadolint toza o'tgan Dockerfile ishlamasligi mumkin, Trivy toza o'tgan image esa xatoli ilova kodini ushlamaydi.
- **Model chegarasi.** Laboratoriyadagi advisory'lar to'qima o'quv ma'lumoti, haqiqiy zaiflik bazasi emas, `ops.docker.build` esa paket tarkibini nomlardan generatsiya qiladi. Mexanizm (SBOM, diapazon, siyosat) real, raqamlar real emas. Real raqamlar bu darsda hadolint, Trivy va BuildKit chiqishlaridan olindi.

## Production'da

- CI'da tartib: `hadolint` (Dockerfile o'zgarganda), build (`--sbom=true --provenance=mode=max`), `trivy image` (`--severity HIGH,CRITICAL --ignore-unfixed --exit-code 1`), push. SBOM'ni artifact yoki registry attestation sifatida saqlang (39-dars pipeline).
- Jadval bo'yicha qayta skaner: bugun yig'ilgan image ertaga topilma olishi mumkin. Haftalik yoki kunlik schedule bilan `trivy image <registry-ref>` yoki `trivy sbom` ni production'dagi image'lar ro'yxati uchun ishga tushiring.
- "Qaysi image'da X bor?" savoli uchun SBOM'lar markazda (artifact yoki registry) bo'lsin va `jq` yoki maxsus asbob bilan qidirilsin: `jq '.predicate.packages[] | select(.name=="openssl")'`.
- Base image'ni muntazam qayta yig'ing (haftalik): topilmalarning katta qismi base image yangilanishi bilan yo'qoladi. Dependabot yoki Renovate bilan digest'ni yangilang (38-dars).
- Belgilar: gate'ni `--exit-code 0` bilan o'tkazish odati, `.trivyignore` ning to'xtovsiz o'sishi, SBOM'ning saqlanmasligi, hisobotdagi topilma sonining o'zgarmay turishi (skaner bazasi yangilanmayapti).
- Runtime image'ni kichraytirish (22-23-darslar: npm'siz, `--omit=dev`, distroless) SBOM va topilma sonini ham kamaytiradi: sifat va hajm bog'liq.

## Xulosa

- hadolint Dockerfile'ni build'dan oldin tekshiradi (AST va ShellCheck): tag'siz `FROM`, shell form `CMD`, `ADD`, root `USER`. CI uchun `--failure-threshold` ni belgilang; `USER` yo'qligini u ushlamaydi.
- Zaiflik skaneri (Trivy) paketlarni bazaga solishtiradi. Natija kunlik o'zgaradi, topilma soni tarkibdagi paketlar soniga bog'liq; `node:22-alpine` da hamma topilma Node.js runtime'idan edi.
- `--ignore-unfixed` yamoqsiz topilmalarni yashiradi, yo'q qilmaydi: ularni alohida kuzating.
- SBOM image tarkibining inventari (SPDX yoki CycloneDX). BuildKit `--sbom=true` uni image index'iga attestation sifatida qo'shadi; `trivy sbom` image'ni qayta tortmasdan bir xil natija berdi.
- Rasmiy `node` image'ning SBOM'ida 220 paketdan 196 tasi npm'niki: runtime'da npm'siz image shovqinni kamaytiradi.
- Gate siyosati daraja, yamoq mavjudligi va qasddan qabul qilingan topilmalar ro'yxatidan (sabab va muddat bilan) tuziladi; aks holda jamoa uni aylanib o'tadi.
