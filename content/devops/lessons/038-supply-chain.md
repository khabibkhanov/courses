---
n: 38
slug: supply-chain
title: "Supply chain xavfsizligi: action pinning, Dependabot, lockfile va SLSA provenance"
summary: "CI'ga kiradigan har narsa (action'lar, npm paketlari, base image'lar) sizning kodingiz kabi ishlaydi va secret'larga yaqin turadi. 2025-yil tj-actions/changed-files hodisasi: tag'lar zararli commit'ga ko'chirilgan. Himoya qatlamlari: action'larni to'liq commit SHA'ga pin qilish, `npm ci` va lockfile integrity, Dependabot va cooldown, SLSA Build level'lari, artifact attestation va Sigstore. Real `npm ci` xatolari (lock sinxron emas, `EINTEGRITY`), laboratoriyada pin lint'i, cooldown modeli, provenance tekshiruvi va `verifyImages` modelining chegarasi (imzoni tekshirmaydi)."
duration: 60
sources:
  - id: gha-secure-use
    note: "Third-party action'lar xavfi, to'liq SHA pin, workflow dependency lockfile tavsifi, Scorecards, dependency graph, Dependabot orqali yangilash"
  - id: dependabot
    note: "`dependabot.yml` parametrlari: `schedule`, `cooldown` (default 3 kun, security update'larga tegishli emas), `groups`, `open-pull-requests-limit`"
  - id: slsa
    note: "Build track: L1 provenance mavjud, L2 imzolangan provenance va hosted platforma, L3 qattiqlashtirilgan platforma; provenance maydonlari (`builder.id`, `externalParameters`, `resolvedDependencies`)"
  - id: sigstore
    note: "Qisqa muddatli sertifikat (OIDC), shaffoflik jurnali; npm provenance va GitHub artifact attestation bilan bog'lanishi"
  - id: npm-ci
    note: "`npm ci` lock bilan `package.json` sinxronligini talab qiladi va hech qachon lock'ni yangilamaydi"
quiz:
  - q: "Hamkasbingiz `uses: acme-org/changed-files@v45` ishlatadi. Tashqi repository egasi akkauntini egallagan hujumchi `v45` tag'ini zararli commit'ga ko'chirdi. Qaysi chora bunday hujumdan himoyalaydi?"
    options:
      - "`@v45` o'rniga aniqroq `@v45.0.0` tag'ini ko'rsatib qo'yish"
      - "Job'ga qisqa `timeout-minutes` qo'yib, begona kod vaqtini cheklash"
      - "Action'ni to'liq 40 belgili commit SHA'ga pin qilib qo'yish"
      - "`@v45` o'rniga action'ning `@main` branch'ini kuzatib borish"
    answer: 2
    explain: "Tag ham (`v45.0.0` ham) ko'chirilishi yoki o'chirilib qayta yaratilishi mumkin: u o'zgaruvchan ko'rsatkich. SHA tarkib bilan bog'langan, shuning uchun ko'chirish ta'sir qilmaydi. Timeout zararli kodni to'xtatmaydi (u secret'larni soniyalarda chiqarib bo'ladi). Shuning uchun SHA pin Dependabot bilan birga ishlatiladi, aks holda eskirib qoladi."
  - q: "CI'da `npm ci` shunday xato berdi: `can only install packages when your package.json and package-lock.json are in sync`. Nima bo'ldi va nima qilish kerak?"
    options:
      - "Lock `package.json` dan orqada: `npm install` qilib, lock'ni commit qilish kerak"
      - "CI'dagi `npm ci` o'rniga `npm install` yozish kerak, u lock muammosini hal qiladi"
      - "Cache'dan tiklangan `node_modules` eskirgan, keshni tozalab qayta ishga tushirish kerak"
      - "Registry lock'dagi versiyani vaqtincha bermayapti, biroz kutib run'ni qaytarish kerak"
    answer: 0
    explain: "`npm ci` aynan shu uchun yaratilgan: lock va manifest mos kelmasa, jim yangilamaydi, xato beradi. `npm install`ga o'tish xatoni yashiradi va build'ni qayta takrorlanmas qiladi. Cache ham, registry ham sababchi emas: xato install boshlanmasdan oldin, fayllarni solishtirishda chiqadi."
  - q: "Zararli versiya registry'ga qo'yildi va 2 kundan keyin olib tashlandi. Dependabot'da `cooldown: { default-days: 3 }`. Nega bu zararli versiya uchun PR ochilmaydi?"
    options:
      - "Dependabot yangi versiya kodini skanerlab, zararli ekanini o'zi aniqlab o'tkazadi"
      - "Cooldown faqat major versiyani taklif qiladi, zararli versiya esa odatda patch bo'ladi"
      - "PR ochiladi, lekin 3 kun davomida CI uni avtomatik ravishda rad etib turadi"
      - "3 kun to'lguncha u nomzod emas, 2-kuni esa u registry'dan allaqachon olib tashlangan"
    answer: 3
    explain: "Cooldown yangi versiyani ma'lum kunga kechiktiradi: jamiyat zararli versiyani aniqlab, yanking (olib tashlash) qilishga ulguradi. U zararli kodni taniydi degani emas va zararli versiya 3 kundan keyin ham qolsa, PR ochiladi. Hujjatga ko'ra cooldown version update'larga tegishli, security update'larga emas."
  - q: "Jamoa image'ga provenance qo'shdi, lekin uni imzolamaydi va tekshiruvchi tomon uni image bilan birga oddiy fayl sifatida oladi. SLSA Build level'lari bo'yicha bu qaysi daraja?"
    options:
      - "L3: provenance bor, demak build jarayoni to'liq isbotlangan sanaladi"
      - "L1: provenance bor, lekin imzosiz va uni soxtalashtirish oson"
      - "L0: imzolanmagan provenance SLSA'da umuman hisobga olinmaydi"
      - "L2: provenance image bilan yetkazilsa, imzo talab qilinmaydi"
    answer: 1
    explain: "SLSA'da L1 'provenance mavjud' (xatolar va hujjatlashtirish uchun foydali, lekin soxtalashtirish oson). L2 imzolangan provenance va hosted platforma, L3 qattiqlashtirilgan, izolyatsiyalangan build'ni talab qiladi. Imzosiz fayl tekshiruvchiga build'ning haqiqiyligini isbotlamaydi."
  - q: "Laboratoriya modelidagi `verifyImages` qoidasi faqat registry va digest'ni tekshiradi. Image `ghcr.io/acme/ingest-api@sha256:...` ko'rinishida, ruxsat etilgan registry'da. Bu nimani kafolatlaydi?"
    options:
      - "Image'ni aynan sizning CI'ingiz yig'gani va yo'lda almashtirilmagani"
      - "Image'dagi paketlarda ma'lum zaiflik yo'qligi va registry uni tekshirgani"
      - "Aynan shu baytlar ishga tushadi, lekin kim yig'gani noma'lum"
      - "Image Sigstore bilan imzolangan, chunki digest imzoning o'zi hisoblanadi"
    answer: 2
    explain: "Digest tarkib bilan bog'liq (o'zgarmaydi), shuning uchun tag almashtirish xavfi yo'qoladi. Lekin ruxsat etilgan registry'ga kim bo'lsa ham push qilishi mumkin, tarkibi zaif bo'lishi mumkin. Imzo (Sigstore, cosign) va provenance yig'uvchi kimligini bog'laydi. Modelda imzo tekshiruvi yo'q, bu ataylab ko'rsatilgan chegara."
  - q: "`npm ci` quyidagi xato bilan to'xtadi: `EINTEGRITY ... integrity checksum failed when using sha512`. Eng to'g'ri talqin?"
    options:
      - "Tarball lock'dagi hash'ga mos emas: kontent yoki lock o'zgargan, sababini topish kerak"
      - "Lokal Node versiyasi eski bo'lib, `sha512` hash'ini hisoblay olmaydi, uni yangilash kerak"
      - "npm keshi hajm limitiga yetib, yangi tarball'ni kesib yozgan, keshni kattalashtirish kerak"
      - "`package.json` da sintaksis xatosi borligi sababli hash noto'g'ri hisoblangan, uni tuzatish kerak"
    answer: 0
    explain: "Lock har tarball uchun `integrity` hash'ini saqlaydi va `npm ci` yuklangandan keyin solishtiradi. Mos kelmaslik himoya ishlayotganini bildiradi. Hash'ni o'chirib yoki `npm install` bilan qayta yaratish tekshiruvni yo'q qiladi. Node versiyasi, cache hajmi yoki `package.json` sintaksisi bu xatoni bermaydi."
task:
  title: "SHA pin tekshiruvi va Dependabot cooldown"
  prompt: |
    Ikkita funksiyani yozing.

    - `isPinned(uses)` - `uses:` qiymati supply chain nuqtai nazaridan pin qilinganmi. Qoidalar: `./...` lokal action tashqi bog'liqlik emas va `true`; `docker://image@sha256:<64 hex>` pin qilingan, `docker://image:tag` emas; boshqa hammasi `owner/repo[/yo'l]@<aynan 40 ta kichik hex belgi>` bo'lsa pin qilingan. Tag (`v5`), branch (`main`) va qisqa SHA pin hisoblanmaydi.
    - `eligible(releases, today, cooldown)` - Dependabot bugun nomzod qilib ko'rishi mumkin bo'lgan versiyalar ro'yxati (kirish tartibida). Versiya `day <= today - cooldown` bo'lsa va bugunga qadar yank qilinmagan bo'lsa (`yankedDay` yo'q yoki `yankedDay > today`) nomzod.

    Starter faqat oxiri hex belgi bilan tugashiga qaraydi (qisqa SHA'ni ham pin deb hisoblaydi, lokal action'ni esa yo'q) va cooldown bilan yank'ni hisobga olmaydi.
  lang: ts
  starter: |
    type Release = { v: string; day: number; yankedDay?: number };

    // Tashqi action to'liq 40 belgili SHA'ga (yoki docker digest'ga) pin qilinganmi?
    // Lokal action (./...) tashqi bog'liqlik emas: pin talab qilinmaydi.
    function isPinned(uses: string): boolean {
      // TODO: tag, branch va qisqa SHA pin hisoblanmaydi
      return /@[0-9a-f]+$/.test(uses);
    }

    // Dependabot cooldown: bugun (today) PR uchun nomzod bo'la oladigan versiyalar.
    // Versiya kamida `cooldown` kun oldin chiqqan bo'lishi va bugunga qadar registry'dan olib tashlanmagan bo'lishi kerak.
    function eligible(releases: Release[], today: number, cooldown: number): string[] {
      // TODO
      return releases.filter((r) => r.day < today).map((r) => r.v);
    }

    console.log(isPinned("actions/checkout@v5"), isPinned("actions/checkout@" + "a".repeat(40)));
    console.log(eligible([{ v: "5.1.0", day: 9 }, { v: "5.1.1", day: 12, yankedDay: 14 }], 13, 3));
  solution: |
    type Release = { v: string; day: number; yankedDay?: number };

    // Tashqi action to'liq 40 belgili SHA'ga (yoki docker digest'ga) pin qilinganmi?
    // Lokal action (./...) tashqi bog'liqlik emas: pin talab qilinmaydi.
    function isPinned(uses: string): boolean {
      if (uses.startsWith("./")) return true;
      if (uses.startsWith("docker://")) return /@sha256:[0-9a-f]{64}$/.test(uses);
      return /^[^@\s]+@[0-9a-f]{40}$/.test(uses);
    }

    // Dependabot cooldown: bugun (today) PR uchun nomzod bo'la oladigan versiyalar.
    // Versiya kamida `cooldown` kun oldin chiqqan bo'lishi va bugunga qadar registry'dan olib tashlanmagan bo'lishi kerak.
    function eligible(releases: Release[], today: number, cooldown: number): string[] {
      return releases
        .filter((r) => r.day <= today - cooldown && !(r.yankedDay !== undefined && r.yankedDay <= today))
        .map((r) => r.v);
    }

    console.log(isPinned("actions/checkout@v5"), isPinned("actions/checkout@" + "a".repeat(40)));
    console.log(eligible([{ v: "5.1.0", day: 9 }, { v: "5.1.1", day: 12, yankedDay: 14 }], 13, 3));
  solutionNotes: |
    - Pin tekshiruvi qat'iy bo'lishi kerak: `{40}` aynan 40 belgi, butun satrga (`^...$`) bog'langan. `[0-9a-f]+$` qisqa SHA (7 belgi) va hatto `@abc` ni ham o'tkazadi, qisqa SHA esa to'qnashuvga ochiq.
    - `docker://` ko'rsatkichlari alohida: pin bu yerda tag emas, `@sha256:` digest'i.
    - Lokal action (`./.github/actions/x`) shu repository'ning o'zidan keladi, supply chain chegarasi ichida emas.
    - Cooldown shartida `today - cooldown` chegarasi kiritilgan (`<=`): bugun chiqqan versiya `cooldown: 0` da nomzod, 3 kunlikda esa 3 kundan keyin. Yank sanasi `<= today` bo'lsa, o'sha kunning o'zida versiya yo'q.
  checklist:
    - "40 belgili kichik hex SHA pin hisoblanadi, tag, branch va qisqa SHA emas"
    - "Lokal action va digest bilan berilgan docker image pin hisoblanadi"
    - "Cooldown kunlari chegarasi to'g'ri (`day <= today - cooldown`)"
    - "Bugunga qadar yank qilingan versiyalar nomzod emas"
---

## Muammo

`ingest-api` workflow'i `uses: tj-actions/changed-files@v45` kabi uchinchi tomon action'ini ishlatadi, `npm install` bilan paketlarni o'rnatadi va `node:22-alpine` bazasi ustida image yig'adi. Bir kuni ertalab xavfsizlik xabari keladi: action'ning bir necha tag'i zararli commit'ga ko'chirilgan va u runner xotirasidagi secret'larni log'ga chiqargan. Sizning workflow'ingiz hech narsani o'zgartirmagan: shunchaki tag'ning ko'rsatkichi boshqa kodga qaragan. Bu xayoliy emas: GitHub advisory'si (GHSA-mrrh-fwg8-r2c3, CVE-2025-30066) 2025-yil 14-15 mart kunlari `tj-actions/changed-files` action'i buzilgani va 23 000 dan ortiq repository ta'sirlangani haqida yozadi. Hujumchi bir nechta versiya tag'ini qayta yozgan edi.

Savollar shu: workflow'ga kirgan kodning qaysi qismini siz o'zingiz tekshirdingiz? Bugun o'tgan build ertaga ham xuddi shu kodni olib keladimi? Tashqi paket yoki image'ning aynan sizning commit'ingizdan yig'ilganini qanday isbotlaysiz? Bu "supply chain" (ta'minot zanjiri) masalasi: kodingiz, bog'liqliklaringiz, build muhiti va artifact'ingiz orasidagi har bo'g'in hujum nuqtasi.

> **Ta'lim maqsadida.** Bu darsda hujum usullari faqat tushunchaviy darajada va o'quv modelida tasvirlanadi; ularni faqat o'z infratuzilmangizda yoki yozma ruxsat va kelishilgan doirada sinang. Ruxsatsiz qo'llash Jinoyat kodeksining 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) va 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin (kurs talqini). Batafsil: AppSec kursining 9-darsi.

## Asosiy g'oya

```mermaid
flowchart LR
  S["Source (commit)"] --> B["Build (runner)"]
  D["Bog'liqliklar: action, npm, base image"] --> B
  B --> A["Artifact (image)"]
  A --> R["Registry"]
  R --> P["Deploy (cluster)"]
```

Har strelka ishonch qarori. Hujumchi uchun eng arzon nuqta odatda yo'l boshidagi bog'liqliklar (tag'ni ko'chirish, zararli versiya chiqarish), keyingisi build muhiti. Himoya shu bo'g'inlarni birma-bir mahkamlash: nima ishga tushishini aniq belgilash (pin va lock), o'zgarishni sekinlashtirish va ko'rinadigan qilish (Dependabot, cooldown) va natijani kim qanday yig'gani haqida tekshiriladigan isbot qoldirish (provenance, imzo).

### 1) Action'larni pin qilish

Tag va branch o'zgaruvchan ko'rsatkich: GitHub hujjati tag'ni siljitish yoki o'chirish mumkinligini ochiq yozadi. Eng kuchli chora hujjatda "workflow dependency lockfile" deb tasvirlangan: u har action'ni va uning ichki bog'liqliklarini aniq commit'ga bog'laydi. Sahifa hozircha alohida feature sifatida belgilangan, shuning uchun hisobingizda mavjudligini tekshiring. Lockfile'siz repository'lar uchun hujjatdagi tavsiya: action'ni to'liq uzunlikdagi (40 belgili) commit SHA'ga pin qilish. Hujumchi SHA'ga mos boshqa Git obyekti yasashi uchun SHA-1 to'qnashuvi kerak bo'lardi. Qisqa SHA bunday himoya bermaydi.

```yaml
- uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v5
```

Izohdagi `# v5` Dependabot va odamlar uchun: bu SHA qaysi versiyaga mos. Bu yerdagi SHA misol uchun yozilgan, uni o'z action'ingizning haqiqiy commit'i bilan almashtiring. Tag'ga ishonish faqat muallifga ishongan holatda mumkin (verified creator belgisi foydali signal), lekin hujjat o'sha holatda ham xavf qolishini aytadi. Har holda action kodini o'qib chiqing: secret'lar kutilmagan manzilga yuborilmayaptimi?

### 2) npm: lock va `npm ci`

`npm install` `package.json`dagi `^` va `~` oraliqlariga qarab o'sha kundagi eng yangi mos versiyani oladi. Bugungi va ertangi build farq qilishi mumkin. `package-lock.json` esa har paketning aniq versiyasini, tarball manzilini va `integrity` hash'ini (odatda SHA-512) saqlaydi. `npm ci` (22-darsda Dockerfile'da ham ko'rgansiz) lock'ga bo'ysunadi: hujjatga ko'ra lock mavjud bo'lishi shart, `package.json` bilan mos kelmasa xato beradi va `package.json` yoki lock'ni hech qachon yozmaydi. Quyida real `npm ci` (npm 10.9, Node 22) ikkita holatda.

```bash
# package.json: "ms": "^1.0.0", lekin lock'da ms 2.1.3 turibdi
npm ci --no-audit --no-fund
```

```text
npm error code EUSAGE
npm error
npm error `npm ci` can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with `npm install` before continuing.
npm error
npm error Invalid: lock file's ms@2.1.3 does not satisfy ms@1.0.0
```

Birinchi holat: manifest o'zgargan, lock eskirgan. `npm ci` jim yangilamaydi, to'xtaydi: jamoa lock'ni lokal yangilab commit qiladi va diff'da qaysi paketlar o'zgargani ko'rinadi. Ikkinchi holatda lock'dagi `integrity` hash'i atayin buzildi (haqiqiy tarball hash'i boshqa):

```bash
npm ci --no-audit --no-fund --fetch-retries=0
```

```text
npm warn tarball tarball data for ms@https://registry.npmjs.org/ms/-/ms-2.1.3.tgz (sha512-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==) seems to be corrupted. Trying again.
npm warn tarball tarball data for ms@https://registry.npmjs.org/ms/-/ms-2.1.3.tgz (sha512-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==) seems to be corrupted. Trying again.
npm error code EINTEGRITY
npm error sha512-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA== integrity checksum failed when using sha512: wanted sha512-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA== but got sha512-6FlzubTLZG3J2a/NVCAleEhjzq5oxgHyaCU9yYXvcLsvoVaHJq/s5xXI6/XXP6tz7R9xAOtHnSO/tXtF3WRTlA==. (2967 bytes)
```

npm tarball'ni yuklab, hash'ni lock bilan solishtirdi va mos kelmagani uchun o'rnatishni to'xtatdi (`node_modules` yaratilmadi). Haqiqiy hayotda bu registry, mirror yoki oradagi proxy kontenti o'zgargan yoki lock buzilgan degani: sababni toping, hash'ni o'chirib xatoni yashirmang. Lock faqat PR'da ko'rib chiqilgandagina himoya bo'ladi: yangi `resolved` manzili ichki registry o'rniga boshqa host'ga ko'rsatsa, bu diff'da ko'rinishi kerak.

`npm ci --ignore-scripts` paket o'rnatish skriptlarini (`postinstall`) ishga tushirmaydi: zararli paketlar ko'pincha aynan shu skriptlardan foydalanadi. Faqat build jarayoni o'zi bilgan skriptlarni alohida chaqirsin.

### 3) Dependabot va cooldown

Pin va lock yangilanishni to'xtatadi, shuning uchun uni avtomatlashtirish kerak. Dependabot `dependabot.yml`da ko'rsatilgan har ekotizim (`github-actions`, `npm`, `docker`) uchun jadval bo'yicha yangi versiyalarni tekshiradi va PR ochadi. Action'larni SHA'ga pin qilgan bo'lsangiz, Dependabot SHA ni va `# v5` izohini birga yangilaydi. Hujjatdagi muhim parametrlar: `schedule.interval`, `groups` (bir nechta yangilanishni bitta PR'ga yig'adi), `open-pull-requests-limit` va `cooldown`. Hujjatga ko'ra `cooldown` yangi versiyani chiqqandan keyin berilgan kun davomida nomzod hisoblamaydi (`default-days`, `semver-major-days` va boshqalar) va u faqat version update'larga tegishli, security update'larga emas. Shu sahifaga ko'ra cooldown ko'rsatilmasa ham version update'larga 3 kunlik default qo'llanadi: bu qiymatni versiyangiz hujjatida tekshiring.

```yaml
version: 2
updates:
  - package-ecosystem: github-actions
    directory: /
    schedule: { interval: weekly }
    cooldown: { default-days: 7 }
  - package-ecosystem: npm
    directory: /
    schedule: { interval: weekly }
    cooldown: { default-days: 3, semver-major-days: 14 }
    groups:
      dev-dependencies: { dependency-type: development }
```

Sabab: zararli versiya odatda chiqqandan bir necha soat yoki kun ichida aniqlanib, registry'dan olib tashlanadi (yank). Yangilashni bir necha kunga kechiktirish bu oynada zararli versiyani olishdan saqlaydi. Narxi: haqiqiy tuzatishlar ham kechikadi, shuning uchun security update'lar cooldown'dan chiqarilgan.

## Chuqurroq: provenance, imzo va SLSA

Pin va lock "nimani ishga tushiramiz" savoliga javob beradi. Yana bir savol: bizning image'imiz haqiqatan bizning repository'imizning shu commit'idan, ishonchli build platformasida yig'ilganmi? Buni provenance (kelib chiqish ma'lumoti) hal qiladi: artifact digest'i bilan, kim, qaysi manbadan va qanday build qilgani yozilgan imzolangan tasdiq.

SLSA (Supply-chain Levels for Software Artifacts) spetsifikatsiyasining Build track'i uch darajani belgilaydi:

| Daraja | Talab | Nimadan himoyalaydi |
|---|---|---|
| L1 | Provenance mavjud | Xatolar, hujjatlashtirish (soxtalashtirish oson) |
| L2 | Imzolangan provenance, hosted build platforma | Build'dan keyin o'zgartirish |
| L3 | Qattiqlashtirilgan build platforma | Build vaqtida aralashuv |

Eslatma: spetsifikatsiyaning 1.2 versiyasi Source track'ni ham qo'shgan, bu darsda faqat Build track ko'riladi. Provenance (`https://slsa.dev/provenance/v1`) in-toto statement ichida keladi: `subject` (artifact va uning digest'i), `buildDefinition.externalParameters` (build'ni nima ishga tushirdi: workflow, repository, ref), `resolvedDependencies` (kirish commit'i) va `runDetails.builder.id` (build platformasi).

GitHub'da bu `actions/attest` action'i bilan bajariladi: job `id-token: write`, `attestations: write`, `contents: read` ruxsatlarini oladi (OIDC, 37-darsdagi mexanizm), action image'ning `subject-name` va `subject-digest` qiymatlariga provenance yozadi va imzolaydi. Imzolash Sigstore'da: OIDC token asosida qisqa muddatli sertifikat beriladi va imzo shaffoflik jurnaliga yoziladi, shuning uchun uzoq muddatli imzo kaliti saqlanmaydi. npm paketlari uchun xuddi shu g'oya `npm publish --provenance` (yoki trusted publishing) va `npm audit signatures` buyrug'i bilan: registry imzolarini va provenance attestation'larni tekshiradi. Muhim cheklov (npm hujjati): provenance paketda zararli kod yo'qligini kafolatlamaydi, faqat kodning qayerdan va qanday yig'ilganini tekshirish imkonini beradi.

Imzo yoki provenance bir marta qo'yilgani yetmaydi: uni deploy vaqtida tekshirish kerak (admission control, 118-darsda Kyverno `verifyImages`). Laboratoriya modeli bu yerda cheklangan: `verifyImages` qoidasi faqat ruxsat etilgan registry va digest borligini tekshiradi, imzoni emas.

## Misol: laboratoriya

Birinchi blok `ops.ci.lint` bilan pin tekshiruvi. Tag va branch bilan yozilgan workflow'da ogohlantirishlar chiqadi, SHA bilan yozilganida yo'q. SHA'lar misol uchun yasalgan (har biri bitta belgi takrori), haqiqiy action commit'lari emas.

```ops run
const sha = (c: string) => c.repeat(40).slice(0, 40); // misol uchun soxta 40 belgili SHA
const wf = (checkout: string, setup: string, scan: string) => `
on: { pull_request: {}, push: { branches: [main] } }
permissions: { contents: read }
jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: ${checkout}
      - uses: ${setup}
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - uses: ${scan}
`;
console.log("--- tag'lar bilan");
ops.ci.lint(wf("actions/checkout@v5", "actions/setup-node@v5", "acme-sec/scan-action@main")).print();
console.log("--- SHA bilan");
ops.ci.lint(wf(`actions/checkout@${sha("a")} # v5`, `actions/setup-node@${sha("b")} # v5`, `acme-sec/scan-action@${sha("c")} # v2.3.1`)).print();
```

```text
--- tag'lar bilan
warning jobs.ci.steps[0].uses: 'actions/checkout@v5' to'liq 40 belgili commit SHA'ga pin qilinmagan (teg ko'chirilishi mumkin - supply chain hujumi, masalan 2025 tj-actions/changed-files)
warning jobs.ci.steps[1].uses: 'actions/setup-node@v5' to'liq 40 belgili commit SHA'ga pin qilinmagan (teg ko'chirilishi mumkin - supply chain hujumi, masalan 2025 tj-actions/changed-files)
warning jobs.ci.steps[3].uses: 'acme-sec/scan-action@main' to'liq 40 belgili commit SHA'ga pin qilinmagan (teg ko'chirilishi mumkin - supply chain hujumi, masalan 2025 tj-actions/changed-files)
--- SHA bilan
muammo topilmadi
```

Lint har ko'chuvchan ko'rsatkichni topdi: `@v5` ham, `@main` ham. Tag'ga ishonadigan har `uses:` satri alohida xavf. Ikkinchi blok lock va cooldown'ning birgalikdagi ta'sirini ko'rsatadi. Model: `5.1.1` versiyasi 12-kuni chiqadi va zararli deb topilgach 14-kuni registry'dan olib tashlanadi; lock 9-kuni olingan `5.1.0` ga bog'langan. Kunlar modelning o'z soati, versiya raqamlari xayoliy.

```ops run
// Model: bog'liqlik `pino-http-plus` (soxta nom). Versiyalar va chiqish kunlari (kunlar - modelning o'z soati).
const rel = [
  { v: "5.0.0", day: 0 }, { v: "5.1.0", day: 9 },
  { v: "5.1.1", day: 12, yankedDay: 14 }, // zararli versiya: 14-kuni registry'dan olib tashlangan
  { v: "5.1.2", day: 15 },
];
const live = (d: number) => rel.filter((r) => r.day <= d && !(r.yankedDay !== undefined && r.yankedDay <= d)).map((r) => r.v);
const lock = "5.1.0"; // package-lock.json 9-kuni commit qilingan
const dependabot = (d: number, cooldown: number) => {
  const ok = rel.filter((r) => r.day <= d - cooldown && !(r.yankedDay !== undefined && r.yankedDay <= d)).map((r) => r.v);
  const best = ops.semver.maxSatisfying(ok, "*");
  return best && ops.semver.gt(best, lock) ? `PR: ${best}` : "-";
};
ops.table([11, 12, 13, 14, 15, 17, 18].map((d) => ({
  kun: d,
  "npm install (lock'siz, ^5.0.0)": ops.semver.maxSatisfying(live(d), "^5.0.0"),
  "npm ci (lock 5.1.0)": lock,
  "Dependabot, cooldown 0": dependabot(d, 0),
  "Dependabot, cooldown 3": dependabot(d, 3),
})));
```

```text
 kun | npm install (lock'siz, ^5.0.0) | npm ci (lock 5.1.0) | Dependabot, cooldown 0 | Dependabot, cooldown 3
-----+--------------------------------+---------------------+------------------------+------------------------
 11  | 5.1.0                          | 5.1.0               | -                      | -
 12  | 5.1.1                          | 5.1.0               | PR: 5.1.1              | -
 13  | 5.1.1                          | 5.1.0               | PR: 5.1.1              | -
 14  | 5.1.0                          | 5.1.0               | -                      | -
 15  | 5.1.2                          | 5.1.0               | PR: 5.1.2              | -
 17  | 5.1.2                          | 5.1.0               | PR: 5.1.2              | -
 18  | 5.1.2                          | 5.1.0               | PR: 5.1.2              | PR: 5.1.2
```

12 va 13-kunlari lock'siz `npm install` zararli `5.1.1` ni oldi. `npm ci` har kuni `5.1.0` da qoldi. Cooldown'siz Dependabot shu ikki kunda `5.1.1` uchun PR ochgan bo'lardi: PR'ni tezda merge qilgan jamoa zararli versiyani olgan bo'lardi. 3 kunlik cooldown'da PR faqat 18-kuni va faqat `5.1.2` uchun ochiladi. Modelning chegarasi: real hayotda zararli versiya har doim 2 kunda aniqlanmaydi, shuning uchun cooldown ehtimolni kamaytiradi, yo'qotmaydi.

Uchinchi blok provenance tekshiruvini ko'rsatadi. Image digest'i `ops.docker.build` natijasidan olinadi. Statement modeli SLSA provenance'ning qisqartirilgan shakli: unda imzo yo'q, imzo tekshiruvi alohida qadam (Sigstore). Tekshiruv uchta narsani solishtiradi: image digest'i `subject` bilan mos, builder ishonchli ro'yxatda va manba repository'ning release tag'i.

```ops run
const df = "FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nCMD [\"node\", \"server.js\"]\n";
const ctx = { "package.json": JSON.stringify({ name: "ingest-api", version: "1.0.0", dependencies: { fastify: "^5.0.0" } }), "package-lock.json": "{}", "server.js": "console.log('ingest-api')\n" };
const built = ops.docker.build(df, ctx, {}).image.manifestDigest;
const tampered = ops.docker.build(df, { ...ctx, "server.js": "console.log('ingest-api'); sendSecrets()\n" }, {}).image.manifestDigest;

// SLSA provenance v1 predicate'ining qisqartirilgan modeli (in-toto Statement ichida)
const statement = {
  _type: "https://in-toto.io/Statement/v1",
  subject: [{ name: "ghcr.io/acme/ingest-api", digest: { sha256: built.slice(7) } }],
  predicateType: "https://slsa.dev/provenance/v1",
  predicate: {
    buildDefinition: { externalParameters: { workflow: { repository: "https://github.com/acme/ingest-api", path: ".github/workflows/release.yml", ref: "refs/tags/v1.0.0" } },
      resolvedDependencies: [{ uri: "git+https://github.com/acme/ingest-api@refs/tags/v1.0.0", digest: { gitCommit: "3f2a9c1d5e7b8a60412f3c9d8e7a6b5c4d3e2f10" } }] },
    runDetails: { builder: { id: "https://github.com/actions/runner/github-hosted" } },
  },
};
const policy = { builders: ["https://github.com/actions/runner/github-hosted"], repository: "https://github.com/acme/ingest-api", refPrefix: "refs/tags/v" };
function verify(imageDigest: string, st: typeof statement, p: typeof policy) {
  const e: string[] = [];
  if (!st.subject.some((s) => "sha256:" + s.digest.sha256 === imageDigest)) e.push("subject digest image digest'iga mos emas");
  if (!p.builders.includes(st.predicate.runDetails.builder.id)) e.push("builder ishonchli ro'yxatda yo'q");
  const w = st.predicate.buildDefinition.externalParameters.workflow;
  if (w.repository !== p.repository) e.push("boshqa repository'dan yig'ilgan");
  if (!w.ref.startsWith(p.refPrefix)) e.push("release tag'idan emas");
  return e.length ? "RAD: " + e.join("; ") : "OK";
}
console.log("asl image          :", verify(built, statement, policy));
console.log("o'zgartirilgan     :", verify(tampered, statement, policy));
const fork = { ...statement, predicate: { ...statement.predicate, buildDefinition: { ...statement.predicate.buildDefinition,
  externalParameters: { workflow: { repository: "https://github.com/evil/ingest-api", path: ".github/workflows/release.yml", ref: "refs/heads/main" } } } } };
console.log("fork'dan yig'ilgan :", verify(built, fork, policy));

// Admission modeli faqat registry va digest'ni tekshiradi, imzo yoki provenance'ni emas
const pod = (img: string) => ({ apiVersion: "v1", kind: "Pod", metadata: { name: "ingest-api", namespace: "prod" }, spec: { containers: [{ name: "app", image: img }] } });
const pols = [{ name: "images", validationFailureAction: "Enforce", rules: [{ name: "reg", match: { resources: { kinds: ["Pod"] } }, verifyImages: { allowedRegistries: ["ghcr.io/acme"], requireDigest: true } }] }];
for (const [nom, img] of [["tag bilan", "ghcr.io/acme/ingest-api:1.0.0"], ["asl digest", `ghcr.io/acme/ingest-api@${built}`], ["o'zgartirilgan digest", `ghcr.io/acme/ingest-api@${tampered}`]] as const)
  console.log(nom.padEnd(22), "admission:", ops.policy.admission(pod(img), pols).admitted.length ? "ruxsat" : "rad");
```

```text
asl image          : OK
o'zgartirilgan     : RAD: subject digest image digest'iga mos emas
fork'dan yig'ilgan : RAD: boshqa repository'dan yig'ilgan; release tag'idan emas
tag bilan              admission: rad
asl digest             admission: ruxsat
o'zgartirilgan digest  admission: ruxsat
```

Bitta bayt farqi digest'ni to'liq o'zgartiradi, shuning uchun o'zgartirilgan image provenance'ning `subject`iga mos kelmaydi. Fork'dan yig'ilgan image esa digest to'g'ri bo'lsa ham repository va ref bo'yicha rad etiladi. Oxirgi uch qator model chegarasini ko'rsatadi: `verifyImages` modeli o'zgartirilgan image'ni ham ruxsat etilgan registry'da digest bilan turgani uchun o'tkazdi. Real Kyverno `verifyImages` imzo yoki attestation'ni ham tekshiradi (118-darsda); modelda bunday tekshiruv yo'q.

### Mashq: pin va cooldown

Ikki kichik funksiyani yozing: `uses` qiymati to'g'ri pin qilinganmi va Dependabot cooldown'ida qaysi versiyalar nomzod bo'ladi.

```ops run
type Release = { v: string; day: number; yankedDay?: number };

// Tashqi action to'liq 40 belgili SHA'ga (yoki docker digest'ga) pin qilinganmi?
// Lokal action (./...) tashqi bog'liqlik emas: pin talab qilinmaydi.
function isPinned(uses: string): boolean {
  // TODO: tag, branch va qisqa SHA pin hisoblanmaydi
  return /@[0-9a-f]+$/.test(uses);
}

// Dependabot cooldown: bugun (today) PR uchun nomzod bo'la oladigan versiyalar.
// Versiya kamida `cooldown` kun oldin chiqqan bo'lishi va bugunga qadar registry'dan olib tashlanmagan bo'lishi kerak.
function eligible(releases: Release[], today: number, cooldown: number): string[] {
  // TODO
  return releases.filter((r) => r.day < today).map((r) => r.v);
}

console.log(isPinned("actions/checkout@v5"), isPinned("actions/checkout@" + "a".repeat(40)));
console.log(eligible([{ v: "5.1.0", day: 9 }, { v: "5.1.1", day: 12, yankedDay: 14 }], 13, 3));
```

```ops test
check("40 belgili SHA pin hisoblanadi", () => isPinned("actions/checkout@" + "0123456789abcdef".repeat(3).slice(0, 40)));
check("tag va branch pin emas", () => !isPinned("actions/checkout@v5") && !isPinned("acme/x@main"));
check("qisqa SHA pin emas", () => !isPinned("actions/checkout@3f2a9c1"));
check("lokal action tashqi bog'liqlik emas", () => isPinned("./.github/actions/setup"));
check("docker: digest pin, tag emas", () =>
  isPinned("docker://alpine@sha256:" + "ab".repeat(32)) && !isPinned("docker://alpine:3.22"));
check("cooldown: 12-kuni chiqqan versiya 14-kuni nomzod emas, 15-kuni nomzod", () => {
  const r = [{ v: "5.1.0", day: 9 }, { v: "5.1.1", day: 12 }];
  return eligible(r, 14, 3).join() === "5.1.0" && eligible(r, 15, 3).join() === "5.1.0,5.1.1";
});
check("yank qilingan versiya nomzod emas, cooldown 0 da ham", () =>
  eligible([{ v: "1.0.0", day: 1 }, { v: "1.0.1", day: 5, yankedDay: 6 }], 7, 0).join() === "1.0.0" &&
  eligible([{ v: "1.0.1", day: 5, yankedDay: 6 }], 5, 0).join() === "1.0.1");
```

## Qachon qo'llamaslik kerak

- **SHA pin yolg'iz o'zi yetmaydi.** SHA eskirib qoladi, ularni qo'lda yangilash esa tez tashlab qo'yiladi. Pin Dependabot (yoki Renovate) bilan birga bo'lishi kerak. Pin qilingan action'ning ichki bog'liqliklari tashqaridan ko'chirilishi mumkin (shuning uchun hujjatdagi lockfile transitive bog'liqliklarni ham qamraydi).
- **Cooldown shoshilinch tuzatishni kechiktiradi.** U version update'lar uchun; security update'lar cooldown'dan tashqarida. Lekin sizning kodingizdagi "mana bu versiyada bug tuzatilgan" holatida kutish xarajat bo'ladi.
- **Lockfile'ni "jim" yangilash.** `npm install` natijasidagi katta lock diff'ini o'qimasdan merge qilish himoyani yo'q qiladi. Lock o'zgarishi ham review'ga loyiq.
- **Provenance ishonchni almashtirmaydi.** U "bu image shu commit'dan, shu platformada" deydi, "bu kod xavfsiz" demaydi. Zararli commit ham imzolangan provenance bilan chiqishi mumkin.
- **Hamma narsa L3 bo'lishi shart emas.** Ichki xizmat uchun L1-L2 va deploy vaqtida tekshiruv ko'pincha mantiqiy, L3 build platformasini alohida qurishni talab qiladi.
- **Skanerlar (zaiflik skaneri) boshqa vazifa.** Ma'lum CVE'larni topadi (25-darsda), lekin oldindan noma'lum zararli paketni emas.

## Production'da

- Workflow'larda barcha tashqi action'lar to'liq SHA'ga pin qilingan, izohda versiya yozilgan va `github-actions` ekotizimi Dependabot'da yoqilgan bo'lsin. `ops.ci.lint` yoki actionlint CI'da shuni tekshirsin.
- `npm ci` ishlating (`npm install` emas); lock'ni commit qiling; lock diff'ini review qiling; `resolved` host'lari kutilgan registry bo'lsin. Imkon bo'lsa `--ignore-scripts` bilan o'rnating.
- Dependabot'da `cooldown` va `groups` sozlang, `open-pull-requests-limit` bilan PR oqimini boshqaring; security update'lar tezkor ketsin.
- Image'larda base image'ni digest bilan pin qiling (21 va 23-darslar) va release image'iga provenance (va SBOM, 25-dars) qo'shing: `actions/attest` yoki `docker/build-push-action` attestation'lari.
- Deploy vaqtida tekshiring: admission control imzo yoki attestation bo'lmagan image'ni rad etsin (118-dars). Registry'ga push qilish huquqini cheklang.
- Self-hosted runner va workflow fayllarini himoyalang: `CODEOWNERS` bilan `.github/workflows` review'ga bog'liq bo'lsin; OpenSSF Scorecards action'i pin qilinmagan action'lar, token ruxsatlari va xavfli workflow'larni ko'rsatadi.
- Hodisa bo'lsa: ta'sirlangan action yoki paket versiyalari qaysi run'larda ishlatilganini workflow log'laridan toping, shu run'larga ulangan secret'larni aylantiring (37-dars).

## Xulosa

- CI'ga kiradigan har bog'liqlik sizning kodingiz kabi ishlaydi. Tag va branch o'zgaruvchan, shuning uchun action'lar to'liq commit SHA'ga pin qilinadi va Dependabot bilan yangilanadi.
- `npm ci` lock'ga bo'ysunadi: sinxron bo'lmasa xato beradi (`EUSAGE`), tarball hash'i mos kelmasa to'xtaydi (`EINTEGRITY`), hech qachon lock'ni yozmaydi.
- Dependabot cooldown yangi versiyani kechiktirib, zararli versiya olib tashlanguncha qo'shilib ketish ehtimolini kamaytiradi; narxi kechikish.
- SLSA Build track: L1 provenance mavjud, L2 imzolangan va hosted, L3 qattiqlashtirilgan platforma. Provenance artifact digest'ini kim va qaysi manbadan yig'gani bilan bog'laydi, lekin kod xavfsizligini kafolatlamaydi.
- Imzo va provenance deploy vaqtida tekshirilgandagina foyda beradi. Laboratoriyadagi `verifyImages` modeli imzoni tekshirmaydi: digest va registry himoyasi "kim yig'gan" savoliga javob bermaydi.
