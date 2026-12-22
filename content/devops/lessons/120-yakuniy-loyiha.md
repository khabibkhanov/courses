---
n: 120
slug: yakuniy-loyiha
title: "Yakuniy loyiha: telemetriya servisi uchun to'liq yetkazib berish zanjiri"
summary: "Kursdagi bo'laklarni bitta zanjirga yig'amiz: `ingest-api` kodi (Twelve-Factor), multi-stage Dockerfile va `ops.docker.build`, GitHub Actions workflow (test, image, GitOps repo'ga image tag yozish), Kustomize overlay va Kubernetes manifest (probe, preStop, resurslar), rolling update va GitOps orqali rollback, Argo CD Application (hujjatdan), SLO, burn-rate alert qoidalari va ularni Prometheus modelida sinash. Har bog'lanish uchun nimani tekshirish va u qaysi darsda o'rganilgani ko'rsatiladi. Mashq zanjirning ikki bo'lagini tekshiradi: CI'ning tag yozish qadamini va multiwindow page qarorini."
duration: 75
sources:
  - id: twelve-factor
    note: "Konfiguratsiya muhitda, log stdout'ga, disposability (tez ishga tushish va SIGTERM bilan to'g'ri to'xtash), dev/prod parity"
  - id: k8s-deployment
    note: "Deployment, RollingUpdate strategiyasi (maxSurge, maxUnavailable), rollout status va rollback"
  - id: gha
    note: "Workflow, job'lar orasidagi needs va outputs, if sharti, concurrency, permissions"
  - id: argocd
    note: "Application, source va destination, automated sync (prune, selfHeal), OutOfSync holati"
  - id: sre-alerting-slos
    note: "Burn rate, multiwindow va multi-burn-rate alert'lar, 14.4 va 6 chegaralari"
quiz:
  - q: "Nega bu zanjirda CI workflow klasterga `kubectl apply` qilmaydi, balki config repo'ga yangi image tag yozadi?"
    options:
      - "GitHub Actions runner'larida `kubectl` ishlamaydi, shuning uchun yo'l Git orqali"
      - "Klaster kalitlari CI'da turmaydi va har bir o'zgarish Git tarixida saqlanib qoladi"
      - "`kubectl apply` sekin, config repo orqali esa deploy ancha tezroq yetib boradi"
      - "Argo CD image'ni o'zi yig'adi va buning uchun config repo'dagi tag'ni o'qiydi"
    answer: 1
    explain: "Push modelida CI'da klaster kalitlari turadi va kim nimani deploy qilgani faqat CI log'ida qoladi. Pull modelida (80-dars) CI'ga klasterga kirish kerak emas, holat esa Git'da: rollback `git revert`, audit `git log`. `kubectl` Actions'da ishlaydi, lekin bu yondashuvning xavfsizlik va audit afzalliklari yo'qoladi."
  - q: "Rollout paytida yangi versiya (`sha-3333333`) ishga tushgach crash qildi. Laboratoriyada `maxUnavailable: 0` va readiness probe bor edi. Foydalanuvchilarga nima bo'ldi va nega?"
    options:
      - "Hamma so'rov xato oldi, chunki rollout eski pod'larning barchasini almashtirdi"
      - "So'rovlarning yarmi xato oldi, chunki trafik eski va yangi pod'larga teng bo'lindi"
      - "Hech narsa: yangi pod Ready bo'lmadi, eskilari trafikni olishda davom etdi"
      - "Qisqa uzilish bo'ldi, keyin Kubernetes o'zi avvalgi versiyaga rollback qildi"
    answer: 2
    explain: "`maxUnavailable: 0` bilan eski pod faqat yangisi Ready bo'lgandan keyin o'chiriladi (53-dars). Yangi pod `CrashLoopBackOff`/`Error` holatida qolgani uchun eski pod'lar saqlandi, so'rov xatolari 0. Lekin Kubernetes o'zi rollback qilmaydi: `rollout status` vaqt tugashi bilan xato beradi va qaytarish odamning (yoki progressive delivery'ning, 82-dars) ishi."
  - q: "Argo CD'da `selfHeal: true`. Rollout buzilgach navbatchi `kubectl rollout undo` qildi. Bir necha daqiqadan keyin Deployment yana buzuq versiyada. Nega?"
    options:
      - "`rollout undo` faqat ConfigMap'ni qaytaradi, image tag'i buzuqligicha qoladi"
      - "Argo CD image'ni buzuq commit'dan qayta yig'ib, klasterga o'zi yuklaydi"
      - "Git'da hali buzuq tag turibdi: selfHeal klasterni yana Git holatiga qaytaradi"
      - "Navbatchining RBAC huquqi yetmagan, shuning uchun `undo` bajarilmay qolgan"
    answer: 2
    explain: "Hujjatga ko'ra selfHeal klasterdagi qo'lda o'zgartirishni Git holatiga qaytaradi. GitOps'da haqiqat manbai Git, shuning uchun incident'da qaytarish ham Git commit orqali bo'ladi. Navbatchi avtomatik sync'ni vaqtincha to'xtatishi mumkin, lekin keyin baribir Git'ni tuzatishi shart."
  - q: "SLO 99.9% / 30 kun. Hodisada 40 daqiqa davomida so'rovlarning 3% xato berdi. Error budget'ning qancha qismi sarflandi?"
    options:
      - "Deyarli hammasi: 40 daqiqa 43 daqiqalik budjetga teng"
      - "2.8% atrofida: 1.2 daqiqa, budjet esa 43.2 daqiqa"
      - "3% atrofida: xato ulushi budjet ulushiga tengdir"
      - "93% atrofida: 40 / 43.2, chunki xato vaqti to'liq"
    answer: 1
    explain: "Budjet to'liq ishlamaslik daqiqalarida o'lchanadi: 30 kun x 0.1% = 43.2 daqiqa. 3% xato 40 daqiqa davom etsa, bu 1.2 daqiqalik to'liq uzilishga teng (40 x 0.03), ya'ni budjetning 1.2 / 43.2 = 2.8% i. Burn rate shu vaqtda 0.03 / 0.001 = 30. Xato ulushini vaqtga ko'paytirmasdan taqqoslash keng tarqalgan xato."
  - q: "Multiwindow alert `1h` va `5m` oynalarning ikkalasi chegaradan oshganda ishlaydi. Hodisa tugaganidan 5 daqiqa o'tgach `1h` hali yuqori, `5m` esa past. Alert holati?"
    options:
      - "Resolved: `and` sharti qisqa oyna pastga tushgach bajarilmaydi"
      - "Firing qoladi, chunki soatlik oyna hali chegaradan yuqori"
      - "Pending'ga qaytib, `1h` oyna ham tushguncha yopilmay turadi"
      - "Firing qoladi, chunki resolved uchun `repeat_interval` o'tishi kerak"
    answer: 0
    explain: "Uzun oyna alert'ni sezilarli budjet yonganda ishga tushiradi (shovqinli qisqa sakrashlarni filtrlaydi), qisqa oyna esa hodisa tugagach tez resolved qiladi. Laboratoriyadagi timeline'da shu ko'rinadi: Fast alert hodisa tugagandan keyin bir necha daqiqada resolved bo'ldi, soatlik oyna esa hali yuqori edi."
  - q: "Rollout paytida nega `preStop: sleep` bo'lmaganda ham `maxUnavailable: 0` xatoni to'liq yo'qotmaydi?"
    options:
      - "Endpoint olib tashlanishi kube-proxy'ga kechroq yetadi va o'layotgan pod hali trafik oladi"
      - "`preStop` bo'lmasa kubelet eski pod'ni yangisi Ready bo'lishidan oldin o'chiradi"
      - "`maxUnavailable: 0` faqat Recreate strategiyasida ishlaydi, RollingUpdate'da emas"
      - "Readiness probe yangi pod'ni ishga tushmasdan oldin Service'ga qo'shib yuboradi"
    answer: 0
    explain: "55-darsdagi mexanizm: endpoint o'chirilishi va SIGTERM parallel ketadi. Laboratoriya modeli ataylab kube-proxy'ni 1 soniya kechiktiradi, shuning uchun preStop'siz har o'chgan pod uchun qisqa xato oynasi qoladi. preStop sleep bu oynani yopadi: pod to'xtashdan oldin trafik oqimi tugaydi."
task:
  title: "Zanjirning ikki bo'lagi: image tag yozish va burn-rate qarori"
  prompt: |
    Ikkita funksiya yozing:

    - `bumpImage(kustomizationYaml, imageName, tag)` - CI'ning GitOps repo'ga yozish qadami. `kustomization.yaml` matnini oladi va `images` ro'yxatida `name === imageName` bo'lgan yozuvning `newTag` ini `tag` ga o'zgartirib, yangilangan YAML matnini qaytaradi. Boshqa image'larga tegmaydi. Yozuv yo'q bo'lsa qo'shadi (`images` kaliti ham yo'q bo'lishi mumkin). `tag` bo'sh yoki `latest` bo'lsa `Error` tashlang: GitOps'da tag o'zgarmas bo'lishi shart.
    - `shouldPage(ratio1h, ratio5m, objective)` - multiwindow burn-rate qarori: ikkala oynadagi xato ulushi `14.4 * (1 - objective)` chegarasidan **katta** bo'lsagina `true`.

    Starter birinchi image'ni almashtiradi (nomga qaramaydi), tag'ni tekshirmaydi, `shouldPage` esa faqat soatlik oynani va 99.9% ni hisobga oladi. Testlar `ops.kustomize.build` natijasi va `ops.slo.burnRate` bilan solishtiradi.
  lang: ts
  starter: |
    // CI "bump" qadami: kustomization.yaml'da image tag'ini yangilaydi.
    function bumpImage(kustomizationYaml: string, imageName: string, tag: string): string {
      // TODO: nom bo'yicha qidiring, yo'q bo'lsa qo'shing, latest va bo'sh tag'ni rad eting
      const k = ops.yaml.parse(kustomizationYaml);
      k.images[0].newTag = tag;
      return ops.yaml.stringify(k);
    }

    // Multiwindow page qarori.
    function shouldPage(ratio1h: number, ratio5m: number, objective: number): boolean {
      // TODO: ikkala oyna va objective
      return ratio1h > 14.4 * 0.001;
    }

    const kz = "resources: [../../base]\nimages:\n- name: ghcr.io/acme/ingest-api\n  newTag: sha-aaaaaaa\n- name: ghcr.io/acme/worker\n  newTag: sha-bbbbbbb\n";
    console.log(bumpImage(kz, "ghcr.io/acme/worker", "sha-ccccccc"));
    console.log(shouldPage(0.02, 0.0001, 0.999));
  solution: |
    // CI "bump" qadami: kustomization.yaml'da image tag'ini yangilaydi.
    function bumpImage(kustomizationYaml: string, imageName: string, tag: string): string {
      if (!tag || tag === "latest") throw new Error("tag o'zgarmas bo'lishi kerak: " + (tag || "(bo'sh)"));
      const k = ops.yaml.parse(kustomizationYaml);
      if (!Array.isArray(k.images)) k.images = [];
      const entry = k.images.find((i: { name: string }) => i.name === imageName);
      if (entry) entry.newTag = tag;
      else k.images.push({ name: imageName, newTag: tag });
      return ops.yaml.stringify(k);
    }

    // Multiwindow page qarori.
    function shouldPage(ratio1h: number, ratio5m: number, objective: number): boolean {
      const limit = 14.4 * (1 - objective);
      return ratio1h > limit && ratio5m > limit;
    }

    const kz = "resources: [../../base]\nimages:\n- name: ghcr.io/acme/ingest-api\n  newTag: sha-aaaaaaa\n- name: ghcr.io/acme/worker\n  newTag: sha-bbbbbbb\n";
    console.log(bumpImage(kz, "ghcr.io/acme/worker", "sha-ccccccc"));
    console.log(shouldPage(0.02, 0.0001, 0.999));
  solutionNotes: |
    - Image'ni indeks bilan emas, `name` bilan toping: `images[0]` hozir to'g'ri bo'lishi mumkin, lekin ro'yxat tartibi o'zgarganda boshqa servis tag'i buziladi.
    - `images` kaliti yo'q yoki yozuv yo'q holat birinchi deploy'da uchraydi, shuning uchun qo'shish tarmog'i kerak.
    - `latest` va bo'sh tag'ni CI'ning o'zida rad etish: Git'da `latest` yozilsa rollback (`git revert`) aniq versiyaga qaytarmaydi, chunki `latest` o'zi o'zgaruvchan.
    - Page qarorida ikkala shart ham `and` bilan: soatlik oyna sezilarli yonishni, 5 daqiqalik oyna esa hodisa hali davom etayotganini ko'rsatadi.
    - Chegara `1 - objective` ga bog'liq: 99% SLO'da xuddi shu xato ulushi 14.4x burn emas. `0.001` ni qattiq yozish boshqa SLO'li servisda noto'g'ri alert beradi.
  checklist:
    - "Image `name` bo'yicha topiladi, boshqa image'larning `newTag` i o'zgarmaydi"
    - "`images` yoki yozuv yo'q bo'lsa qo'shiladi"
    - "`latest` va bo'sh tag xato bilan rad etiladi"
    - "`shouldPage` ikkala oynani `and` bilan tekshiradi"
    - "Chegara `14.4 * (1 - objective)` formulasi bilan, qattiq yozilgan 0.001 emas"
---

## Muammo

Kursning 119 darsi har biri bitta muammoni hal qildi: image'ni qanday yig'ish, pipeline'ni qanday tezlashtirish, pod'ni qanday to'g'ri to'xtatish, nimani o'lchash. Production'da esa bu bo'laklar bir zanjir bo'lib ishlashi kerak va zanjir eng zaif halqasi darajasida kuchli. Quyidagi vaziyat tanish: `ingest-api` Dockerfile'i yaxshi, CI yashil, manifest to'g'ri, lekin image'ni dasturchi noutbukidan `docker push` qilgan, deploy qo'lda `kubectl apply` bilan, `latest` tag bilan; probe'lar bor, lekin SLO yo'q, shuning uchun 03:00 da xato oshganini mijoz aytadi. Har halqa alohida "bajarilgan", lekin commit'dan production'gacha yo'l va undan qaytib kelgan signal tekshirib bo'lmaydigan jarayon.

Bu darsda telemetriya tizimining `ingest-api` servisi uchun commit'dan alert'gacha yo'lni bir joyga yig'amiz. Maqsad yangi mexanizm o'rgatish emas: har halqani oldingi darslardagi vosita bilan quramiz, ular orasidagi shartnomani (interfeysni) aniq ko'rsatamiz va butun zanjirni laboratoriyada bir marta yurgizamiz. Dars oxirida har halqa uchun "buzilsa nima ko'rinadi" jadvali bo'ladi: aynan shu production readiness review'da tekshiriladi.

## Asosiy g'oya

### Zanjir

```mermaid
flowchart LR
  A["Kod va test (2)"] --> B["Dockerfile, image (17-25)"]
  B --> C["CI: test, image, bump (31-39)"]
  C --> D["Registry: image tag sha-..."]
  C --> E["Config repo: kustomization newTag"]
  E --> F["Argo CD sync (80-81)"]
  F --> G["Deployment rollout (52-55)"]
  G --> H["/metrics, Prometheus (95-99)"]
  H --> I["SLO va burn-rate alert (106-108)"]
  I -.->|"page: rollback Git'da"| E
```

Strelkalarning har biri shartnoma, ya'ni oldingi halqa nima beradi va keyingisi nimani kutadi:

| Halqa | Beradi | Keyingisi kutadi | Darslar |
|---|---|---|---|
| Kod | konfiguratsiya muhitdan, log stdout'ga, `/ready` va `/metrics`, SIGTERM'da to'g'ri to'xtash | image ichida bir xil ishlaydi | 2, 22, 55 |
| Dockerfile | multi-stage, non-root, kichik runtime image | CI uni deterministik yig'ishi | 17-25 |
| CI | testdan o'tgan, o'zgarmas tag (`sha-<commit>`) bilan image | config repo'da tag | 31-39 |
| Config repo | `kustomization.yaml` da image tag, Git tarixi | Argo CD o'qiydi | 77, 80, 81 |
| Argo CD | Git va klaster mosligi (sync, drift) | to'g'ri manifest | 80 |
| Deployment | rolling update, probe, resurs, preStop | metrika berish | 52-58 |
| Observability | RED metrikalari (rate, errors, duration) | SLI formulasi | 93-99 |
| SLO | burn-rate qoidalari va alert | odam yoki avtomatik qaytarish | 106-108 |

Zanjirning umumiy kafolati: faqat Git'ga tushgan, CI'dan o'tgan va tag bilan belgilangan image production'ga chiqadi, har o'zgarish izi Git'da qoladi, chiqish paytida foydalanuvchi xato ko'rmaydi va yomonlashsa odam o'zgarishdan 15-30 daqiqa ichida xabar topadi. Yuqoridagi ro'yxatning har bandi pastdagi laboratoriyada tekshiriladi.

### Qarorlar va ularning sabablari

**Tag o'zgarmas (`sha-<commit>`), `latest` emas.** 39-darsda ko'rdik: `latest` har safar boshqa image bo'lishi mumkin. GitOps'da esa Git holati aniq image'ni belgilashi kerak, aks holda `git revert` hech narsani qaytarmaydi. Eng kuchli shakl digest (`@sha256:...`), chunki tag ham boshqa image'ga ko'chirilishi mumkin; imzo va admission policy (118-dars) digest'ga tayanadi. Laboratoriyada o'qilishi osonroq bo'lishi uchun commit tag'i ishlatiladi.

**CI klasterga tegmaydi.** Pipeline uch ish qiladi: tekshiradi, image yig'ib registry'ga qo'yadi, config repo'da tag'ni yangilaydi. Klasterga yetkazish Argo CD'ning ishi (pull modeli, 80-dars). Natija: CI'da klaster kalitlari yo'q (37-darsdagi secret xavfi kamayadi), har deploy Git commit'i.

**Rollback Git'da.** Argo CD'da `selfHeal` yoqilgan klasterda qo'lda `kubectl rollout undo` Git holatiga qaytariladi, ya'ni buzuq versiya qaytib keladi. To'g'ri yo'l: config repo'dagi commit'ni `git revert` qilish. Shoshilinch holatda avtomatik sync'ni vaqtincha to'xtatish mumkin, lekin Git baribir tuzatilishi kerak.

**SLO foydalanuvchi ko'rgan narsani o'lchaydi.** `ingest-api` uchun SLI: 5xx bo'lmagan so'rovlar ulushi (availability). Maqsad 99.9% / 30 kun, budjet 43 daqiqa 12 soniya. Alert faqat budjet yonishiga qarab page qiladi (107-108-darslar): CPU yoki bitta pod'ning restart'i uchun emas.

## Chuqurroq: har halqada nima buzilishi mumkin

Quyidagi jadval readiness review'ning asosi: halqa, buzilganda ko'rinadigan belgi va tekshiruv.

| Halqa | Buzilsa nima ko'rinadi | Qanday tekshiriladi |
|---|---|---|
| Dockerfile | image katta, root bilan ishlaydi, har build'da cache o'tkazib yuboriladi | `docker history`, 2-build'da `CACHED` ulushi (18-dars) |
| CI | PR'da yashil, main'da boshqa natija; secret log'da; 20 daqiqa | `needs` grafi, cache hit, lint (36, 38-darslar) |
| Tag | Git'dagi tag registry'da yo'q: `ImagePullBackOff` | CI'da `docker push` dan keyingina bump (job tartibi) |
| Config repo | bump commit'i yo'q yoki noto'g'ri overlay | Argo CD `OutOfSync` va diff |
| Rollout | `CrashLoopBackOff`, `rollout status` timeout, 502'lar | `kubectl rollout status`, Ready pod soni, xato metrikasi |
| SLO | alert hodisadan keyin kech keladi yoki doim yonib turadi | alert qoidalarini tarixiy ma'lumotda sinash |

### Rollout kafolati

Pod'lar o'chganda foydalanuvchi xato ko'rmasligi uchun to'rtta narsa birga ishlaydi: `readinessProbe` (54-dars) yangi pod tayyor bo'lmaguncha trafik olmaydi, `maxUnavailable: 0` eski pod faqat yangisi Ready bo'lgandan keyin o'chadi (53-dars), `preStop: sleep` endpoint o'chirilishi tarqalgunga qadar pod'ni ishlatib turadi, `terminationGracePeriodSeconds` esa Node.js jarayoniga SIGTERM'dan keyin yopilish uchun vaqt beradi (55-dars). Laboratoriya modelida kube-proxy endpoint o'zgarishini ataylab 1 soniya kech ko'radi, shuning uchun `preStop`siz xato oynasi qoladi, u bilan esa 0.

Resurslar (56-dars) ham zanjirning qismi: `requests` scheduler qarorini, memory `limits` esa OOM chegarasini belgilaydi. HPA (71-dars) va PodDisruptionBudget (58-dars) keyingi qatlam: yuklama oshganda replikalar sonini va node yangilanganda mavjudlikni boshqaradi. Ularni yakuniy loyihaga qo'shish alohida mashq.

### Alert qoidalari

Qoidalarni qo'lda yozamiz. SLI'ni oynalar bo'yicha yozib oluvchi (recording) qoidalar qo'shimcha `window` kabi label'siz, har oyna alohida nom bilan (`ingest_api:error_ratio:rate1h`, `rate5m`) bo'lishi kerak: Prometheus'da `and` operatori ikki tomonni barcha label'lar bo'yicha moslaydi, oyna nomi label'da bo'lsa `1h` va `5m` qatorlari hech qachon juftlashmaydi va alert hech qachon ishlamaydi. Chegaralar SRE Workbook jadvalidan: 14.4x burn (1 soatda budjetning 2% i) 1h va 5m oynada, 6x burn (6 soatda 5%) 6h va 30m oynada, ikkalasi ham page.

## Misol: zanjirni laboratoriyada yurgizish

### 1. Dockerfile va build

`ingest-api` ning multi-stage Dockerfile'i: `deps` bosqichi faqat production bog'liqliklarini, `build` bosqichi TypeScript'ni yig'adi, `runtime` esa distroless va `nonroot` foydalanuvchi bilan ishlaydi (19-22-darslar). `.dockerignore` `node_modules` ni context'dan chiqaradi.

```ops run
const dockerfile = `# syntax=docker/dockerfile:1
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM gcr.io/distroless/nodejs22-debian12 AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER nonroot
EXPOSE 3000
CMD ["dist/server.js"]
`;
const ctx: Record<string, any> = {
  "package.json": JSON.stringify({ name: "ingest-api", version: "1.0.0", scripts: { build: "tsc" }, dependencies: { fastify: "^5.0.0", pg: "^8.13.0" }, devDependencies: { typescript: "^5.7.0" } }),
  "package-lock.json": "{}",
  "tsconfig.json": "{}",
  "src/server.ts": "import Fastify from 'fastify';\n",
  "src/routes/ingest.ts": "export const ingest = 1;\n",
  ".dockerignore": "node_modules\n.git\n*.log\n",
  "node_modules/junk/index.js": { content: "x", size: 40000000 },
  "debug.log": "x",
};
const cache = ops.docker.cache();
const b1 = ops.docker.build(dockerfile, ctx, { cache, tag: "ingest-api:1.0.0" });
console.log("1-build: hit", b1.cacheHits, "miss", b1.cacheMisses, "| hajm", ops.bytesHuman(b1.size));
const b2 = ops.docker.build(dockerfile, { ...ctx, "src/routes/ingest.ts": "export const ingest = 2;\n" }, { cache, tag: "ingest-api:1.0.1" });
console.log("2-build: hit", b2.cacheHits, "miss", b2.cacheMisses);
console.log(b2.steps.filter((s) => !s.cached).map((s) => `${s.stage}: ${s.instruction}`).join("\n"));
const cfg = b1.image.config.config;
console.log("User:", cfg.User, "| Cmd:", cfg.Cmd.join(" "), "| NODE_ENV:", cfg.Env.includes("NODE_ENV=production"));
console.log("typescript runtime'da:", b1.fs.has("/app/node_modules/typescript/package.json"), "| fastify:", b1.fs.has("/app/node_modules/fastify/package.json"));
```

```text
1-build: hit 0 miss 10 | hajm 151.5Mi
2-build: hit 7 miss 3
build: COPY src ./src
build: RUN npm run build
runtime: COPY --from=build /app/dist ./dist
User: nonroot | Cmd: dist/server.js | NODE_ENV: true
typescript runtime'da: false | fastify: true
```

Birinchi build barcha 10 bosqichni bajardi, ikkinchisida faqat `src/routes/ingest.ts` o'zgardi: `deps` bosqichi va `build` ning `npm ci` qadami `CACHED`, qayta bajarilgan narsa faqat kodni nusxalash, `npm run build` va runtime'ga `dist` ni ko'chirish. Bu 18-darsdagi qoida: kam o'zgaradigan (`package*.json`) qatlam tepada, ko'p o'zgaradigan (`src`) pastda. `node_modules` va `debug.log` `.dockerignore` tufayli cache'ni buzmaydi. Runtime image'da `typescript` yo'q, `fastify` bor, foydalanuvchi `nonroot`. Image hajmi laboratoriya modelining baholashi, real hajm uchun `docker image ls` bilan o'lchang.

### 2. CI workflow

Workflow'ning uch job'i: `test` (lint va test), `image` (build va, faqat main'da, push) va `bump` (faqat main'da config repo'ga tag yozadi). Tag `sha-<to'liq commit SHA>` va job'lar orasida `outputs` bilan uzatiladi. `concurrency` PR'da eski run'ni bekor qiladi, main'da esa yo'q (deploy yarmida kesilmasligi uchun). `permissions` minimal: faqat `image` job'i `packages: write` oladi, `bump` esa `contents: write`.

```ops run
const WF = `name: ingest-api
"on":
  push: { branches: [main] }
  pull_request: { branches: [main] }
permissions: { contents: read }
concurrency:
  group: ingest-api-\${{ github.ref }}
  cancel-in-progress: \${{ github.ref != 'refs/heads/main' }}
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm test
  image:
    needs: test
    runs-on: ubuntu-latest
    permissions: { contents: read, packages: write }
    outputs:
      tag: \${{ steps.meta.outputs.tag }}
    steps:
      - uses: actions/checkout@v5
      - id: meta
        run: echo "tag=sha-\${{ github.sha }}" >> "$GITHUB_OUTPUT"
      - run: docker build -t ghcr.io/acme/ingest-api:\${{ steps.meta.outputs.tag }} .
      - if: \${{ github.ref == 'refs/heads/main' }}
        run: docker push ghcr.io/acme/ingest-api:\${{ steps.meta.outputs.tag }}
  bump:
    needs: image
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions: { contents: write }
    steps:
      - uses: actions/checkout@v5
        with: { repository: acme/telemetry-config }
      - run: ./scripts/bump-image.sh ingest-api \${{ needs.image.outputs.tag }}
`;
const wf = ops.ci.load(WF);
wf.jobsGraph().print();
const files = { "package-lock.json": '{"lockfileVersion":3}' };
const cache = ops.ci.cacheStore();
const opts = { files, cache, steps: { "npm ci": { duration: 40, cachedDuration: 8, cache: "npm" }, "npm run lint": { duration: 10 }, "npm test": { duration: 30 }, "/docker build/": { duration: 60 }, "/docker push/": { duration: 15 }, "/bump-image/": { duration: 5 } } };
const r1 = ops.ci.run(wf, opts);
r1.summary();
const r2 = ops.ci.run(wf, opts);
console.log("2-run:", r2.conclusion, r2.duration + "s, cache hit:", r2.cacheEvents.filter((e) => e.type === "hit").length);
const pr = ops.ci.run(wf, { ...opts, event: { name: "pull_request", ref: "refs/pull/7/merge", base: "main" } });
console.log("PR:", pr.jobs.map((j) => `${j.id}=${j.conclusion}`).join(" "));
console.log(r1.job("bump").steps.flatMap((s) => s.log).filter((l) => l.startsWith("./scripts/bump-image.sh"))[0]);
const lint = ops.ci.lint(wf);
console.log("lint:", lint.length, "ogohlantirish, hammasi SHA pin:", lint.every((p) => /SHA/.test(p.message)));
```

```text
1-bosqich: test
2-bosqich: image
3-bosqich: bump
JOB       CONCLUSION   QUEUED   DURATION   BILLABLE
✓ test    success      0s       1m26s      2m
✓ image   success      0s       1m19s      2m
✓ bump    success      0s       8s         1m

Run #1 success   Total duration: 2m53s   Billable time: 5m
2-run: success 140s, cache hit: 1
PR: test=success image=success bump=skipped
./scripts/bump-image.sh ingest-api sha-49eef946557f1a0bb38e85db96986a19ed1f8552
lint: 4 ogohlantirish, hammasi SHA pin: true
```

Asosiy natijalar: job'lar `test -> image -> bump` tartibida, tag `image` job'idan `bump` ga o'tdi (bump qadami to'liq `sha-...` tag'ni oldi). Ikkinchi run cache hit bilan tezroq (173 soniyadan 140 soniyaga: faqat `npm ci` ning cache'li varianti, 34-dars). PR run'da `bump` `skipped`: `if: github.ref == 'refs/heads/main'` PR'da bajarilmaydi, `image` esa build qiladi, lekin `push` qadami ham `if` bilan o'tkazib yuboriladi: PR'dan registry'ga hech narsa chiqmaydi. Lint'ning to'rtta ogohlantirishi bitta turdagi: action'lar commit SHA'ga pin qilinmagan (38-dars), haqiqiy loyihada bu qatorlar SHA bilan yoziladi (SHA'larni bu yerda o'ylab topmaymiz). Ushbu workflow modelda ishlaydi; haqiqiy GitHub runner'da `docker push` uchun registry'ga kirish (`docker/login-action` yoki OIDC, 37-dars) kerak bo'ladi.

### 3. GitOps va rollout

`bump-image.sh` ning ishi: config repo'dagi `overlays/prod/kustomization.yaml` da `images[].newTag` ni yangilash va commit qilish. Laboratoriyada shu qadamni `ops.yaml` bilan modellaymiz, Argo CD'ning render va sync qismini `ops.kustomize.build` bilan olinadigan manifestni klasterga `c.apply` qilish orqali. Argo CD o'zining haqiqiy ishini bu muhitda bajarmaydi: u hujjatga ko'ra Git'dagi manifestni render qiladi va klaster bilan solishtiradi, biz esa render qilingan natijani qo'llaymiz, xolos.

Ssenariy: v1 (`sha-1111111`) ishlayapti, 80 so'rov/s trafik bor. Keyin `sha-2222222` ga bump (yaxshi release), keyin `sha-3333333` ga (u ishga tushgach crash qiladi), keyin Git'da qaytarish.

```ops run
const base = `apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 4
  selector: { matchLabels: { app: ingest-api } }
  strategy: { type: RollingUpdate, rollingUpdate: { maxSurge: 1, maxUnavailable: 0 } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec:
      terminationGracePeriodSeconds: 30
      containers:
      - name: api
        image: ghcr.io/acme/ingest-api:0.0.0
        ports: [{ containerPort: 3000 }]
        readinessProbe: { httpGet: { path: /ready, port: 3000 }, periodSeconds: 2 }
        lifecycle: { preStop: { sleep: { seconds: 5 } } }
        resources:
          requests: { cpu: 100m, memory: 128Mi }
          limits: { memory: 256Mi }
---
apiVersion: v1
kind: Service
metadata: { name: ingest-api }
spec: { selector: { app: ingest-api }, ports: [{ port: 80, targetPort: 3000 }] }
`;
const files: Record<string, string> = {
  "base/kustomization.yaml": "resources: [app.yaml]\n",
  "base/app.yaml": base,
  "overlays/prod/kustomization.yaml": "resources: [../../base]\nimages:\n- name: ghcr.io/acme/ingest-api\n  newTag: sha-1111111\n",
};
// CI'ning bump qadami: config repo'dagi kustomization.yaml'ga yangi tag
function bump(tag: string) {
  const k = ops.yaml.parse(files["overlays/prod/kustomization.yaml"]);
  k.images[0].newTag = tag;
  files["overlays/prod/kustomization.yaml"] = ops.yaml.stringify(k);
}
const c = new ops.k8s.Cluster({ seed: 7, nodes: [{ name: "node-1" }, { name: "node-2" }] });
for (const t of ["sha-1111111", "sha-2222222"]) c.app(`ghcr.io/acme/ingest-api:${t}`, { startup: 3 });
c.app("ghcr.io/acme/ingest-api:sha-3333333", { startup: 2, crashAfter: 1, exitCode: 1 });
const sync = () => c.apply(ops.kustomize.build(files, "overlays/prod")); // Argo CD: render + apply
const errors = () => c.metrics.traffic.reduce((a, r) => a + r.errors, 0);

sync(); c.run(30);
c.traffic({ service: "ingest-api", rps: 80 });
bump("sha-2222222"); sync();
console.log(c.kubectl("rollout status deployment/ingest-api", { quiet: true }).split("\n").pop());
c.run(10);
console.log("1) sha-2222222: xato so'rovlar =", errors());

bump("sha-3333333"); sync(); c.run(60);
c.kubectl("get pods");
console.log(c.kubectl("rollout status deployment/ingest-api --timeout=1s", { quiet: true }).split("\n").pop());

bump("sha-2222222"); sync(); c.run(40);   // Git'da qaytarish (git revert)
c.kubectl("get deploy ingest-api -o wide");
console.log("3) qaytarishdan keyin xato so'rovlar =", errors());
```

```text
deployment "ingest-api" successfully rolled out
1) sha-2222222: xato so'rovlar = 0
NAME                          READY   STATUS    RESTARTS      AGE
ingest-api-6458c8d687-6l2tw   1/1     Running   0             85s
ingest-api-6458c8d687-cngxz   1/1     Running   0             111s
ingest-api-6458c8d687-dck65   1/1     Running   0             98s
ingest-api-6458c8d687-mss92   1/1     Running   0             78s
ingest-api-6d68b884bb-2strs   0/1     Error     3 (41s ago)   60s
error: timed out waiting for the condition
NAME         READY   UP-TO-DATE   AVAILABLE   AGE    CONTAINERS   IMAGES                                SELECTOR
ingest-api   4/4     4            4           3m2s   api          ghcr.io/acme/ingest-api:sha-2222222   app=ingest-api
3) qaytarishdan keyin xato so'rovlar = 0
```

Birinchi rollout 4 ta pod'ni ketma-ket almashtirdi (`maxSurge: 1`, `maxUnavailable: 0`) va 80 so'rov/s trafikda **0 ta xato**: readiness va `preStop` birga ishladi. Ikkinchi rollout'da yangi pod `Error` holatida (`RESTARTS 3`) va `0/1` Ready: eski to'rtta pod `Running` bo'lib qolgani sababli trafik uzilmadi, lekin rollout tugamaydi (`error: timed out waiting for the condition`). Kubernetes o'zi qaytarmaydi. Qaytarish Git'da: `bump("sha-2222222")` ni qayta yozish (haqiqatda `git revert`) sync orqali Deployment'ni oldingi ReplicaSet shabloniga qaytardi, to'rt replikaning hammasi `sha-2222222` da va umumiy xato 0. Bu yo'l `kubectl rollout undo` dan sekinroq (commit, sync), lekin Git bilan klaster mos qoladi va `selfHeal` uni bekor qilmaydi.

### 4. Argo CD Application

Bu muhitda Argo CD yo'q, quyida hujjat bo'yicha konfiguratsiya (80-darsdagi struktura). `automated` sync Git o'zgargach klasterni yangilaydi, `prune` Git'dan olib tashlangan resurslarni o'chiradi, `selfHeal` esa klasterdagi qo'lda o'zgartirishni Git holatiga qaytaradi. Hujjatga ko'ra `prune` va `selfHeal` default'da o'chiq, shuning uchun ularni aniq yozamiz.

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: ingest-api
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/acme/telemetry-config.git
    targetRevision: main
    path: ingest-api/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: telemetry
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
```

`path` ichida `kustomization.yaml` bo'lgani uchun Argo CD uni Kustomize bilan render qiladi, ya'ni yuqoridagi laboratoriyadagi `ops.kustomize.build` ning real ekvivalenti. Muhim nozik joy: avtomatik sync muvaffaqiyatsiz bo'lgan sync'ni o'sha commit uchun qayta urinmaydi (retry sozlamalari alohida), shuning uchun buzuq manifest commit'i `OutOfSync` yoki `Degraded` holatda qoladi va yangi commit kutadi.

### 5. SLO va burn-rate alert

Endi alert. Model: 6 soatlik ma'lumot, ikki pod, har biri 100 so'rov/s. Odatda xato ulushi 0.02%, 60-daqiqadan 100-daqiqagacha (40 daqiqa) 3%. Bu 30x burn: `ops.slo.burnRate(0.03, 0.999) = 30`. Qoidalar yuqorida tushuntirilgan tuzilishda (qisqartirish uchun recording qoidalar tsiklda yig'iladi).

```ops run
const OBJ = 0.999;
const b = ops.slo.budget({ objective: OBJ, window: "30d" });
console.log("budjet:", b.allowedDowntimeText, "| 14.4x burn budjetni", ops.dur(ops.slo.timeToExhaustion(14.4, "30d")), "da tugatadi");
const E = 'sum(rate(http_requests_total{job="ingest-api",code=~"5.."}[W]))';
const T = 'sum(rate(http_requests_total{job="ingest-api"}[W]))';
const rec = ["5m", "30m", "1h", "6h"]
  .map((w) => `      - record: ingest_api:error_ratio:rate${w}\n        expr: ${E.replace("W", w)} / ${T.replace("W", w)}`).join("\n");
const rules = `groups:
  - name: ingest-api-sli
    interval: 30s
    rules:
${rec}
  - name: ingest-api-slo-alerts
    interval: 30s
    rules:
      - alert: IngestApiBudgetBurnFast
        expr: ingest_api:error_ratio:rate1h > (14.4 * ${1 - OBJ}) and ingest_api:error_ratio:rate5m > (14.4 * ${1 - OBJ})
        labels: { severity: page, service: ingest-api }
        annotations: { summary: "ingest-api: budjet 1 soatda 2% tezlikda yonmoqda" }
      - alert: IngestApiBudgetBurnSlow
        expr: ingest_api:error_ratio:rate6h > (6 * ${1 - OBJ}) and ingest_api:error_ratio:rate30m > (6 * ${1 - OBJ})
        labels: { severity: page, service: ingest-api }
        annotations: { summary: "ingest-api: budjet 6 soatda 5% tezlikda yonmoqda" }
`;
const END = 21600;
const bad = (t: number) => (t >= 3600 && t < 6000 ? 0.03 : 0.0002);
const db = new ops.prom.TSDB();
let seed = 1;
for (const pod of ["pod-a", "pod-b"]) {
  db.add("http_requests_total", { job: "ingest-api", instance: pod, code: "200" }, ops.prom.gen.counter({ start: 0, end: END, step: 15, seed: seed++, rate: (t) => 100 * (1 - bad(t)) }));
  db.add("http_requests_total", { job: "ingest-api", instance: pod, code: "500" }, ops.prom.gen.counter({ start: 0, end: END, step: 15, seed: seed++, rate: (t) => 100 * bad(t) }));
}
const res = ops.prom.evaluateRules(db, ops.prom.rules(rules), { start: 0, end: END, step: 30 });
res.printTimeline();
console.log("burn:", ops.slo.burnRate(0.03, OBJ), "| sarflangan budjet:", ((40 * 0.03) / (43.2) * 100).toFixed(1) + "%");
```

```text
budjet: 43m 12s | 14.4x burn budjetni 2d2h da tugatadi
VAQT       ALERT                     HOLAT      QIYMAT     LABELS
01:15:00   IngestApiBudgetBurnSlow   firing     0.006154   {service="ingest-api", severity="page"}
01:28:30   IngestApiBudgetBurnFast   firing     0.01443    {service="ingest-api", severity="page"}
01:43:00   IngestApiBudgetBurnFast   resolved   0.02024    {service="ingest-api", severity="page"}
02:04:30   IngestApiBudgetBurnSlow   resolved   0.00985    {service="ingest-api", severity="page"}
burn: 30 | sarflangan budjet: 2.8%
```

Hodisa 01:00 da (60-daqiqa) boshlandi. `Slow` alert (6x, 6h va 30m) 01:15 da firing bo'ldi: 6 soatlik o'rtacha 0.6% chegaradan o'tgach. `Fast` alert (14.4x, 1h va 5m) 01:28:30 da: soatlik oynada 40 daqiqalik yuqori xato to'planib, 1.44% chegarasidan oshdi. Ya'ni model bo'yicha navbatchi hodisadan 15 daqiqa keyin page oladi, bu yetkazib berish zanjirining oxirgi halqasi: 03:00 da mijoz aytguncha emas. Hodisa 100-daqiqada tugadi, 5 daqiqalik oyna darhol tozalandi: `Fast` 01:43 da (hodisadan 3 daqiqa keyin), `Slow` esa 02:04:30 da resolved. Sarflangan budjet 40 x 0.03 / 43.2 = 2.8%: bunday hodisa oyiga bir necha marta takrorlanmasligi kerak, aks holda budjet tugaydi va error budget siyosatiga ko'ra (107-dars) yangi funksiyalar sekinlashtiriladi.

Model haqiqiy Prometheus emas: qiymatlar deterministik generator, alert'ning `for` bandi yo'q va `ALERTS` Alertmanager'ga marshrutlanishi alohida (108-dars). Real tizimda `for: 2m` kabi band qo'shish flapping'ni kamaytiradi.

### Mashq: zanjirning ikki bo'lagi

CI'ning "tag yozish" qadamini (xavfsiz: `latest` yo'q, nom bo'yicha) va alert qarorini yozing. Starter birinchi image'ni almashtiradi, tag'ni tekshirmaydi va chegarani 99.9% ga qattiq bog'laydi.

```ops run
// CI "bump" qadami: kustomization.yaml'da image tag'ini yangilaydi.
function bumpImage(kustomizationYaml: string, imageName: string, tag: string): string {
  // TODO: nom bo'yicha qidiring, yo'q bo'lsa qo'shing, latest va bo'sh tag'ni rad eting
  const k = ops.yaml.parse(kustomizationYaml);
  k.images[0].newTag = tag;
  return ops.yaml.stringify(k);
}

// Multiwindow page qarori.
function shouldPage(ratio1h: number, ratio5m: number, objective: number): boolean {
  // TODO: ikkala oyna va objective
  return ratio1h > 14.4 * 0.001;
}

const kz = "resources: [../../base]\nimages:\n- name: ghcr.io/acme/ingest-api\n  newTag: sha-aaaaaaa\n- name: ghcr.io/acme/worker\n  newTag: sha-bbbbbbb\n";
console.log(bumpImage(kz, "ghcr.io/acme/worker", "sha-ccccccc"));
console.log(shouldPage(0.02, 0.0001, 0.999));
```

```ops test
const kz2 = "resources: [../../base]\nimages:\n- name: ghcr.io/acme/ingest-api\n  newTag: sha-aaaaaaa\n- name: ghcr.io/acme/worker\n  newTag: sha-bbbbbbb\n";
const render = (kustomization: string) => ops.kustomize.build({
  "base/kustomization.yaml": "resources: [app.yaml]\n",
  "base/app.yaml": "apiVersion: apps/v1\nkind: Deployment\nmetadata: { name: x }\nspec:\n  selector: { matchLabels: { app: x } }\n  template:\n    metadata: { labels: { app: x } }\n    spec:\n      containers:\n      - { name: api, image: ghcr.io/acme/ingest-api:0 }\n      - { name: wk, image: ghcr.io/acme/worker:0 }\n",
  "o/kustomization.yaml": kustomization,
}, "o");
check("nom bo'yicha: worker o'zgaradi, ingest-api qoladi", () => {
  const out = render(bumpImage(kz2, "ghcr.io/acme/worker", "sha-ccccccc"));
  return out.includes("ghcr.io/acme/worker:sha-ccccccc") && out.includes("ghcr.io/acme/ingest-api:sha-aaaaaaa");
});
check("birinchi image ham nomi bilan topiladi", () => {
  const out = render(bumpImage(kz2, "ghcr.io/acme/ingest-api", "sha-ddddddd"));
  return out.includes("ingest-api:sha-ddddddd") && out.includes("worker:sha-bbbbbbb");
});
check("yozuv yo'q bo'lsa qo'shadi (images kaliti ham yo'q)", () => {
  const out = render(bumpImage("resources: [../../base]\n", "ghcr.io/acme/worker", "sha-eeeeeee"));
  return out.includes("worker:sha-eeeeeee");
});
check("latest va bo'sh tag rad etiladi", () => {
  const bad = (t: string) => { try { bumpImage(kz2, "ghcr.io/acme/worker", t); return false; } catch { return true; } };
  return bad("latest") && bad("");
});
check("shouldPage: ikkala oyna yuqori bo'lsa true, 5m past bo'lsa false", () => shouldPage(0.02, 0.02, 0.999) === true && shouldPage(0.02, 0.0001, 0.999) === false);
check("shouldPage objective'ga bog'liq (99% da 0.02 yetmaydi) va burnRate bilan mos", () => {
  const ref = (a: number, b: number, o: number) => ops.slo.burnRate(a, o) > 14.4 && ops.slo.burnRate(b, o) > 14.4;
  return shouldPage(0.02, 0.02, 0.99) === false && [[0.02, 0.02, 0.999], [0.2, 0.2, 0.99], [0.0005, 0.03, 0.9999]].every(([a, b, o]) => shouldPage(a, b, o) === ref(a, b, o));
});
```

## Qachon qo'llamaslik kerak

- **Hamma narsa har servis uchun kerak emas.** Ichki, kuniga bir marta ishlaydigan cron servis uchun Argo CD, multiwindow SLO alert va 4 replika ortiqcha. Ayrim servislar uchun oddiy `docker compose` yoki boshqariladigan PaaS yetadi (26-29-darslar): zanjirning murakkabligi qiymat bilan mutanosib bo'lishi kerak.
- **Kubernetes majburiy emas.** Orkestrator operatsion yuk keltiradi (43-76-darslar). Bir-ikki servis va kichik jamoada Kubernetes o'rniga oddiy deploy skripti ham halol tanlov, faqat o'zgarmas image, rollback yo'li va monitoring baribir kerak.
- **Burn-rate alert past trafikda.** Daqiqasiga bir necha so'rov bo'lsa, bitta xato xato ulushini keskin sakratadi va alert flapping qiladi. Bunday servislarda minimal so'rov chegarasi, uzunroq oynalar yoki sintetik tekshiruv (probe) kerak.
- **Push modeli ham mumkin.** Agar jamoada Argo CD qo'llab-quvvatlashga resurs bo'lmasa, CI'dan `kubectl apply` yoki `helm upgrade` ishlaydi, lekin klaster kalitlari CI'da turadi va drift'ni hech kim ko'rmaydi. Bu ongli trade-off bo'lishi kerak.
- **Bu loyiha andoza, mandat emas.** Platforma jamoasi (119-dars) buni golden path sifatida bersa, har servis o'z ehtiyojiga qarab farq qilishi mumkin: migratsiyali servis (41-dars) uchun expand-contract qadami, stateful servis uchun StatefulSet (59-dars) kerak.

## Production'da

Production readiness review checklist'i. Har band qaysi darsga tayanadi:

1. Image: multi-stage, non-root, aniq tag yoki digest, zaiflik skaneri va SBOM (17-25, 118-darslar).
2. CI: testlar, lint va typecheck majburiy check, secret'lar va OIDC (35-38), minimal `permissions`.
3. Deploy: Git'dagi o'zgarish Argo CD orqali, `OutOfSync` va `Degraded` holatlari alert qiladi (80-81).
4. Rollout: `readinessProbe`, `maxUnavailable: 0`, `preStop`, `terminationGracePeriodSeconds`, resurs requests va limits (53-56).
5. Mavjudlik: PodDisruptionBudget va topology spread (58, 75), kerak bo'lsa HPA (71).
6. Xavfsizlik: RBAC, Pod Security `restricted`, secret'lar tashqi manbadan, admission policy (115-118).
7. Observability: `/metrics` (RED), strukturali loglar, trace ID (99, 101, 103).
8. SLO: aniq SLI, maqsad, error budget siyosati, multiwindow alert va runbook havolasi (106-108).
9. Incident: on-call jadvali, eskalatsiya, postmortem shabloni (109-110).
10. Backup va tiklash sinovi (113), xarajat nazorati (114).

Nimani o'lchash: DORA metrikalari (1-dars): change lead time (commit'dan production'gacha), deploy chastotasi, change fail rate va tiklash vaqti. Bu zanjirda lead time CI davomiyligi (laboratoriyada 2-3 daqiqa model) plus Argo CD sync plus rollout vaqti. Qo'shimcha signal'lar: Argo CD'da `OutOfSync` davomiyligi, `kubectl rollout status` muvaffaqiyatsizliklari, error budget qoldig'i va alert'larning noto'g'ri ishga tushish ulushi. Agar budjet tez tugasa, yangi funksiya o'rniga barqarorlikka vaqt ajratiladi.

## Xulosa

- Zanjir halqalarining kuchi ular orasidagi shartnomada: CI o'zgarmas tag va config repo commit'i beradi, Argo CD uni klasterga moslashtiradi, Deployment foydalanuvchi xato ko'rmasdan almashadi, SLO esa yomonlashganda odamga xabar beradi.
- Dockerfile'da kam o'zgaradigan qatlam tepada: koddagi o'zgarish `npm ci` ni qayta bajarmaydi. Runtime image kichik va non-root.
- CI klasterga tegmaydi: image'ni yig'ib push qiladi va config repo'ga tag yozadi. PR'da push va bump bajarilmaydi (`if` sharti).
- Rollout xavfsizligi to'rt narsaning yig'indisi: readiness, `maxUnavailable: 0`, `preStop` va yetarli grace period. Buzuq versiya eski pod'larni o'chirmaydi, lekin Kubernetes o'zi qaytarmaydi.
- GitOps'da rollback Git'da (`git revert`): `selfHeal` klasterdagi qo'lda o'zgartirishni Git holatiga qaytaradi.
- Burn-rate alert (14.4x va 6x, uzun va qisqa oyna `and` bilan) 40 daqiqalik 3% xatoli hodisani 15 daqiqada topdi va tugagach tez resolved bo'ldi. Chegarani SLO maqsadidan hisoblang, qattiq yozmang.
