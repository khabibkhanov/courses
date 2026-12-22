---
n: 32
slug: github-actions
title: 'GitHub Actions: workflow, event, job, step va runner'
summary: 'GitHub Actions''ning asosiy obyektlari: `.github/workflows` ichidagi workflow, uni ishga tushiruvchi event, runner''da bajariladigan job va step, tayyor action''lar. Har job yangi virtual mashinada ishlaydi, shuning uchun job''lar orasida holat output va artifact orqali uzatiladi. `push`, `pull_request` (merge ref''ni tekshiradi), `schedule` (UTC, default branch, kechikishi mumkin) va `workflow_dispatch` event''lari, `branches`, `tags` va `paths` filtrlari, filter naqshlari qoidalari (`*`, `**`, `?`, `!` tartibi). Hosted runner''lar spetsifikatsiyasi. Laboratoriyada trigger''lar jadvali, cron hisobi va job logi modelda ko''rsatiladi.'
duration: 55
sources:
- id: gha
  note: 'Actions tushunchalari: workflow, event, job, step, action, runner; har job o''z runner''ida'
- id: gha-syntax
  note: on, branches, tags, paths, jobs.<job_id>.runs-on, steps, shell, filter pattern cheat sheet
- id: gha-events
  note: push, pull_request (GITHUB_REF merge branch, default types, merge conflict), schedule (UTC, kechikish, 5 daqiqa, default branch), workflow_dispatch
- id: gha-runners
  note: 'GitHub-hosted runner''lar: label''lar, spetsifikatsiya (public va private repo), har job yangi VM'
quiz:
- q: 'Workflow `on: push: branches: [main]` bilan yozilgan. Dasturchi `feature/gps-batch` branch''iga push qildi, Actions tabida hech narsa yo''q. Sabab nima?'
  options:
  - "Actions faqat pull request ochilganda ishlaydi, oddiy push'ni hisobga olmaydi"
  - "Hamma runner band: run yaratilgan, lekin u tabda bo'shaganidan keyin ko'rinadi"
  - "Branch filtri `feature/gps-batch` ni o'tkazmagani uchun run umuman yaratilmadi"
  - "Workflow fayli feature branch'da `.github/workflows` dan tashqarida turishi kerak"
  answer: 2
  explain: '`branches` filtri mos kelmasa run yaratilmaydi, queued holati ham bo''lmaydi: run umuman ko''rinmaydi. Filtrga `feature/**` qo''shish yoki `pull_request` event''ini yoqish kerak. Runner band bo''lsa run navbatda ko''rinadi.'
- q: '`build` job''i `npm run build` bilan `dist/` yaratadi. `deploy` job''i `needs: build` bilan keladi, lekin `dist/` yo''q. Nega va nima qilish kerak?'
  options:
  - "Har job yangi mashinada ishlaydi: `dist/` ni artifact qilib yuklab, keyin olish kerak"
  - "`needs` fayllarni ko'chirmaydi, buning uchun uning o'rniga `after` yozish kerak"
  - "Runner `dist/` ni xavfsizlik uchun tozalab yuborgan, `permissions: write-all` yozish kerak"
  - "Ikkala job'ga bir xil `runs-on` yozilsa, ular bitta diskni bo'lishib ishlatadi"
  answer: 0
  explain: Har job o'z runner'ida (yangi VM) ishlaydi, `needs` faqat tartibni belgilaydi. Fayllar job'lar orasida artifact (yoki cache) orqali o'tadi; kichik qiymatlar `outputs` orqali. `after` kalit so'zi yo'q, `permissions` fayl tizimiga aloqasi yo'q.
- q: 'Nightly workflow `cron: "0 * * * *"` bilan sozlangan va ko''pincha 10-20 daqiqa kech boshlanadi, ba''zan umuman o''tkazib yuboriladi. Hujjatga ko''ra nima qilish kerak?'
  options:
  - "`cron` ni `*/1 * * * *` qilish: tez-tez ishga tushsa kechikish deyarli qolmaydi"
  - "Self-hosted runner'ga o'tish: schedule event'i shunda aniq daqiqada yaratiladi"
  - "Ikkinchi bir xil workflow ochib, ikkalasiga ham `0 * * * *` yozib qo'yish"
  - "Soat boshidan boshqa daqiqani tanlash: yuklama past paytda kechikish kamayadi"
  answer: 3
  explain: 'Hujjat: schedule yuqori yuklama paytida (jumladan har soat boshida) kechikishi, yuklama yetarlicha katta bo''lsa ba''zi queued job''lar tashlab yuborilishi mumkin; ehtimolni kamaytirish uchun soatning boshqa daqiqasini tanlash tavsiya etiladi. Minimal interval 5 daqiqa, shuning uchun `*/1` ishlamaydi.'
- q: 'PR ochildi, lekin main bilan konflikt bor. `on: pull_request` workflow''i ishga tushmadi. Nima bo''lyapti?'
  options:
  - "Workflow YAML'ida sintaksis xatosi bor, shuning uchun PR'da run yaratilmagan"
  - "Konflikt tufayli merge commit yo'q, shuning uchun run yaratilmagan"
  - "Konfliktli PR'da GitHub `pull_request` ni `pull_request_target` ga almashtiradi"
  - "PR fork'dan ochilgan, fork PR'lari uchun workflow hech qachon ishga tushmaydi"
  answer: 1
  explain: 'Hujjat: `pull_request` workflow''lari konfliktli PR''da ishga tushmaydi, chunki `GITHUB_REF` merge branch va `GITHUB_SHA` merge commit. Konflikt hal bo''lgach run boshlanadi. `pull_request_target` esa ishlashi mumkin, lekin u boshqa xavfsizlik kontekstida (37-dars).'
- q: '`on: push: paths-ignore: [''**.md'']`. Bitta push''da `README.md` va `src/server.ts` o''zgargan. Workflow ishga tushadimi?'
  options:
  - "Yo'q: push'da bitta `.md` fayl bo'lsa ham butun workflow o'tkazib yuboriladi"
  - "Ha: `src/server.ts` e'tiborsiz ro'yxatga tushmaydi, run uchun shu yetarli"
  - "Faqat `branches` ham berilsa, aks holda `paths-ignore` umuman qo'llanmaydi"
  - "Ha, lekin `README.md` ga tegishli job va step'lar skipped holatida qoladi"
  answer: 1
  explain: '`paths-ignore` bo''lsa workflow faqat barcha o''zgargan fayl e''tiborsiz naqshlarga tushganda ishga tushmaydi. Bitta mos kelmaydigan fayl yetarli. Run to''liq ishlaydi, fayl bo''yicha filtrlash job ichida emas, trigger darajasida.'
- q: '`branches: ["!releases/**-alpha", "releases/**"]` berilgan. `releases/v2-alpha` branch''iga push qilinsa nima bo''ladi?'
  options:
  - "Ishga tushadi: keyin kelgan `releases/**` uni qayta qo'shadi"
  - "Ishga tushmaydi: `!` naqsh qayerda tursa ham musbatdan ustun"
  - "Xato chiqadi: `branches` ro'yxati `!` naqsh bilan boshlana olmaydi"
  - "Ishga tushmaydi: `releases/**` defisli nomlarni qamrab olmaydi"
  answer: 0
  explain: 'Naqshlar tartib bilan qo''llanadi: `!` oldingi musbat naqshlarni bekor qiladi, undan keyingi mos musbat naqsh yana qo''shadi. Alpha''ni chiqarish uchun inkor musbatdan keyin turishi kerak: `["releases/**", "!releases/**-alpha"]`.'
- q: 'Hosted runner''da `runs-on: ubuntu-latest` job''i private repo''da ishlayapti. Hujjat bo''yicha qaysi bayonot to''g''ri?'
  options:
  - "Public va private repo'larda standart runner CPU va RAM'i bir xil, narxi boshqa"
  - "Runner doimiy mashina: oldingi job'ning fayllari keyingisiga qolishi mumkin"
  - "Har job yangi VM'da boshlanadi, spetsifikatsiya public va private uchun alohida"
  - "`ubuntu-latest` vendor yangi Ubuntu chiqargan kunning o'zida unga o'tadi"
  answer: 2
  explain: 'Hosted runner har job uchun yangi VM (bitta CPU''li `ubuntu-slim` bundan mustasno: u konteyner). Public va private repo''lar uchun standart runner''lar jadvali alohida (CPU va RAM farq qiladi). `-latest` eng yangi barqaror image, vendor''ning eng yangi relizi bo''lishi shart emas.'
task:
  title: 'Branch filter naqshlari: tartib bilan baholash'
  prompt: |
    `branchMatches(patterns, name)` funksiyasini yozing: GitHub Actions `branches` filtri qoidalari bo'yicha `name` naqshlar ro'yxatiga mos keladimi.

    - `*` - `/` dan boshqa har qanday belgilar (nol yoki ko'p); `**` - `/` ham kiradi.
    - `?` va `+` oldingi belgi uchun (regex'dagi kabi), `[...]` belgilar to'plami. `.` oddiy nuqta.
    - Naqsh to'liq nomga mos kelishi kerak (`main` `main2` ga mos emas).
    - `!` bilan boshlangan naqsh oldingi musbat naqshlarni bekor qiladi; ro'yxat tartib bilan qo'llanadi va oxirgi mos naqsh natijani belgilaydi.

    Starter `*` ni hamma belgi deb oladi va `!` ni umuman e'tiborga olmaydi. Testlar `ops.ci.filterMatch` bilan ham solishtiradi.
  lang: ts
  starter: |
    // GitHub Actions filter naqshlari (branches, tags): `*` slash'siz, `**` hammasi,
    // `?` oldingi belgining 0 yoki 1 ta nusxasi, `!` oldingi musbat naqshlarni bekor qiladi.
    function branchMatches(patterns: string[], name: string): boolean {
      // TODO: har naqshni regex'ga aylantiring va ro'yxatni tartib bilan qo'llang
      return patterns.some((p) => new RegExp("^" + p.replace(/\*/g, ".*") + "$").test(name));
    }

    const patterns = ["releases/**", "!releases/**-alpha"];
    for (const b of ["main", "releases/v2", "releases/v2-alpha"]) console.log(b.padEnd(18), branchMatches(patterns, b));
  solution: |
    // GitHub Actions filter naqshlari (branches, tags): `*` slash'siz, `**` hammasi,
    // `?` oldingi belgining 0 yoki 1 ta nusxasi, `!` oldingi musbat naqshlarni bekor qiladi.
    function branchMatches(patterns: string[], name: string): boolean {
      const toRegExp = (p: string): RegExp => {
        let re = "";
        for (let i = 0; i < p.length; i++) {
          const c = p[i];
          if (c === "*" && p[i + 1] === "*") { re += ".*"; i++; }
          else if (c === "*") re += "[^/]*";
          else if ("?+[]".includes(c)) re += c;
          else re += c.replace(/[.\\^$(){}|]/g, "\\$&");
        }
        return new RegExp("^" + re + "$");
      };
      let included = false;
      for (const p of patterns) {
        const negated = p.startsWith("!");
        if (toRegExp(negated ? p.slice(1) : p).test(name)) included = !negated;
      }
      return included;
    }

    const patterns = ["releases/**", "!releases/**-alpha"];
    for (const b of ["main", "releases/v2", "releases/v2-alpha"]) console.log(b.padEnd(18), branchMatches(patterns, b));
  solutionNotes: |
    - Naqshni regex'ga aylantirishda belgilarni birma-bir ko'rib chiqing: `**` va `*` ni ajrating (`**` avval tekshiriladi), `?+[]` regex ma'nosida qoladi, `.` va boshqa maxsus belgilar `\` bilan ekranlanadi.
    - `^...$` bilan to'liq moslik: aks holda `main` naqshi `main2` ga ham mos keladi.
    - Natija `included` o'zgaruvchisi: mos musbat naqsh `true` qiladi, mos `!` naqsh `false` qiladi, shuning uchun tartib muhim. `!releases/**-alpha` ni `releases/**` dan oldin yozsangiz alpha branch baribir o'tadi.
    - Faqat inkor naqshlardan iborat ro'yxat hech narsani o'tkazmaydi (`included` boshida `false`). Hujjat bunday holat uchun `branches-ignore` ni tavsiya qiladi.
  checklist:
  - '`*` slash''dan boshqa belgilarga, `**` hamma belgiga aylantirilgan'
  - Regex `^...$` bilan to'liq nomga bog'langan, `.` ekranlangan
  - '`!` naqsh mos kelsa natija false bo''ladi, keyingi mos musbat naqsh uni yana true qiladi'
  - Ro'yxat boshidan oxirigacha tartib bilan qo'llanadi
---

## Muammo

`ingest-api` repository'sida birinchi workflow yozildi, `.github/workflows/ci.yml` commit qilindi. Keyin savollar boshlandi. `feature/gps-batch` branch'iga push qilindi, lekin Actions tabida hech narsa yo'q. PR ochildi, testlar yashil, merge qilingach `main` qizil. `build` job'i `dist/` yaratdi, `deploy` job'i esa "fayl topilmadi" dedi. "Har tun 02:30 da" deb yozilgan workflow soat 02:41 da ishga tushdi, ba'zan umuman tushmadi.

Bu savollarning hammasi bitta joydan kelib chiqadi: Actions'da kod **qayerda**, **qachon** va **qanday holatda** ishlashini bilmaslik. Event nima uchun bu workflow'ni ishga tushirdi (yoki tushirmadi)? Job qaysi mashinada, qaysi commit'da ishlayapti? Bir job'ning natijasi ikkinchisiga qanday o'tadi? 31-darsda pipeline'ning umumiy shaklini ko'rdik. Endi uni GitHub Actions'da yozamiz va uning obyektlarini tartib bilan ochamiz.

## Asosiy g'oya

### Beshta obyekt

- **Workflow** - `.github/workflows/` ichidagi YAML fayl. Repository'da bir nechta bo'lishi mumkin va ular mustaqil.
- **Event** - workflow'ni ishga tushiradigan hodisa: `push`, `pull_request`, `schedule`, `workflow_dispatch` va boshqalar. `on:` kaliti shularni (va filtrlarni) sanaydi.
- **Job** - bitta runner'da bajariladigan step'lar to'plami. Job'lar default'da parallel ishlaydi, tartib `needs` bilan beriladi (33-dars).
- **Step** - job ichidagi ketma-ket qadam: `run:` (shell buyrug'i) yoki `uses:` (tayyor action, masalan `actions/checkout`).
- **Runner** - job'ni bajaradigan mashina. GitHub'ning hosted runner'lari yoki o'zingizning self-hosted runner'ingiz (42-dars).

Hujjatning asosiy qoidasi: har job o'z virtual mashinasida (yoki konteynerda) ishlaydi. Hosted runner'da bu har safar yangi VM: oldingi job'dan fayl, o'rnatilgan paket, muhit o'zgaruvchisi qolmaydi. Shuning uchun job'lar orasida ma'lumot uchta yo'l bilan uzatiladi: kichik qiymatlar `outputs` bilan (33-dars), fayllar artifact bilan, qayta ishlatiladigan bog'liqliklar cache bilan (34-dars). Tez-tez uchraydigan xato: `build` job'ida yaratilgan `dist/` ni `deploy` job'ida qidirish.

```mermaid
sequenceDiagram
  participant D as Dasturchi
  participant G as GitHub
  participant R as Runner (yangi VM)
  D->>G: git push / PR ochish
  G->>G: on: filtrlarini tekshiradi
  G->>R: job'ni navbatga qo'yadi (runs-on label)
  R->>G: kodni oladi (checkout), step'larni bajaradi
  R-->>G: log, status, artifact
  G-->>D: check natijasi (commit/PR'da)
```

### Minimal workflow

```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm test
```

`permissions: contents: read` workflow'ning `GITHUB_TOKEN` huquqini eng kamiga tushiradi (37-darsda to'liq). `runs-on: ubuntu-latest` - runner label'i. `actions/checkout` kodni runner'ga oladi: u yo'q bo'lsa, repository fayllari runner'da umuman bo'lmaydi. Eslatma (6-dars): YAML 1.1 qoidalarida `on` kaliti boolean bo'lib qolishi mumkin, GitHub bu kalitni o'zi taniydi, lekin boshqa asboblar (editor, linter) xato ko'rsatishi mumkin.

## Chuqurroq: event'lar, filtrlar va runner

### push, pull_request va merge ref

`push` event'i `GITHUB_SHA` va `GITHUB_REF` ni push qilingan commit va branch bilan to'ldiradi. `pull_request` esa boshqacha: hujjatga ko'ra, ochiq va merge qilish mumkin bo'lgan PR uchun `GITHUB_REF` merge branch (`refs/pull/N/merge`), `GITHUB_SHA` esa shu branch'dagi merge commit. `actions/checkout` default'da `GITHUB_REF` ni oladi, ya'ni CI **PR + base'ning birlashgan natijasini** tekshiradi, faqat PR branch'ini emas. Faqat head commit kerak bo'lsa `github.event.pull_request.head.sha` ishlatiladi.

Muhim oqibatlar: PR'da merge konflikt bo'lsa, `pull_request` workflow'i ishga tushmaydi (konflikt hal bo'lishi kerak). `pull_request` default'da faqat `opened`, `synchronize` va `reopened` activity type'larida ishlaydi; `labeled` kabilar uchun `types:` yozish kerak. Merge qilingandan keyin yashil check eskirgan bo'lishi mumkin: PR tekshirilgandan so'ng `main` o'zgargan bo'lsa, birlashgan natija boshqacha. Buni 36-darsdagi "branch up to date" talabi hal qiladi.

### schedule va workflow_dispatch

`schedule` POSIX cron sintaksisi bilan ishlaydi. Hujjatga ko'ra: vaqt UTC, workflow default branch'dagi oxirgi commit'da ishlaydi, minimal interval 5 daqiqa, `@daily` kabi qisqartmalar yo'q. Yuqori yuklama vaqtlarida (jumladan har soatning boshida) run kechikishi, yetarlicha katta yuklamada esa ba'zi queued job'lar tashlab yuborilishi mumkin: shuning uchun soat boshidan boshqa daqiqani tanlang. Public repository'da 60 kun repository faolligi bo'lmasa, scheduled workflow avtomatik o'chiriladi. `workflow_dispatch` esa qo'lda ishga tushirish (UI yoki `gh workflow run`), `inputs` bilan parametr berish mumkin.

### Filtrlar

`branches`, `tags` va `paths` filtrlari workflow'ni **ishga tushirmaslik** uchun. Qoidalar (hujjat):

- Faqat `branches` berilsa, teg push'lari ishga tushirmaydi (va aksincha). Hech biri berilmasa, ikkalasi ham ishlaydi.
- `branches` va `paths` ikkalasi berilsa, ikkala shart bajarilishi kerak.
- `paths`: kamida bitta o'zgargan fayl naqshga mos kelsa ishga tushadi; `paths-ignore`: barcha o'zgargan fayllar e'tiborsiz naqshlarga tushsagina ishga tushmaydi. `paths` va `paths-ignore` bitta event'da birga ishlatilmaydi. Teg push'ida path filtri hisobga olinmaydi.
- Pull request'da `branches` - **base** (nishon) branch'ga qo'llanadi.
- Naqshlar: `*` - `/` dan boshqa belgilar, `**` - hamma belgilar, `?` - oldingi belgining nol yoki bitta nusxasi, `+` - bir yoki ko'p, `[]` - belgilar to'plami, `!` - oldingi musbat naqshlarni bekor qiladi. Tartib muhim: musbat naqsh `!` dan keyin kelsa, yana qo'shadi.
- Cheklovlar: 1000 dan ko'p commit'li push'da workflow doim ishlaydi; diff'ni hisoblash vaqt chegarasidan oshsa ham. `*` bilan boshlanuvchi naqshni YAML'da qo'shtirnoqqa olish kerak.

### Runner'lar

`runs-on` label'i runner turini tanlaydi. Hujjatdagi standart hosted runner'lar: public repository'larda `ubuntu-latest` 4 CPU, 16 GB RAM, 14 GB SSD; private repository'larda 2 CPU, 8 GB RAM, 14 GB SSD (jadvallar o'zgarib turadi, joriy qiymat uchun hujjatga qarang). `-latest` - GitHub taqdim etadigan oxirgi **barqaror** image, shuning uchun vendor'ning eng yangi relizi bo'lishi shart emas; versiyani aniq berish (`ubuntu-24.04`) kutilmagan yangilanishdan saqlaydi. Windows va macOS runner'lari ham bor. Bitta CPU'li `ubuntu-slim` konteynerda ishlaydi va yengil vazifalar uchun.

Step darajasida: `run` default'da bash'ni `-e` bilan ishga tushiradi, ya'ni birinchi nolga teng bo'lmagan exit kod step'ni (va undan keyingi step'larni) to'xtatadi. Aniq `shell: bash` yozsangiz `-o pipefail` ham qo'shiladi: quvurdagi (pipe) xato yutilib ketmaydi.

## Misol: laboratoriyada trigger va log

`ops.ci` - GitHub Actions'ning o'quv modeli (real runner kodi emas): trigger qoidalari hujjat bo'yicha yozilgan. Birinchi blok sakkizta hodisani bir workflow'ning `on:` bo'limiga qarshi tekshiradi. `matches` natijasida `run` va qisqa sabab keladi.

```ops run
const wf = ops.ci.load(`
name: CI
on:
  push:
    branches: [main, "releases/**"]
    paths-ignore: ["**.md", docs/**]
  pull_request:
    branches: [main]
  workflow_dispatch:
jobs:
  test: { runs-on: ubuntu-latest, steps: [{ run: npm test }] }
`);
const events = [
  { name: "push", ref: "refs/heads/main", changed: ["src/server.ts"] },
  { name: "push", ref: "refs/heads/main", changed: ["README.md", "docs/guide.md"] },
  { name: "push", ref: "refs/heads/feature/gps-batch", changed: ["src/server.ts"] },
  { name: "push", ref: "refs/tags/v1.4.0" },
  { name: "pull_request", action: "opened", base: "main", head: "feature/gps-batch" },
  { name: "pull_request", action: "labeled", base: "main" },
  { name: "pull_request", action: "synchronize", base: "dev" },
  { name: "workflow_dispatch" },
];
const rows = events.map((e) => {
  const m = ops.ci.matches(wf.on, e);
  return { hodisa: `${e.name} ${e.ref ?? e.action ?? ""}`.trim(), run: m.run ? "ha" : "yo'q", sabab: m.reason };
});
ops.table(rows);
```

```text
 hodisa                            | run  | sabab
-----------------------------------+------+-------------------------------------------------------------------------------
 push refs/heads/main              | ha   | paths-ignore: 'src/server.ts' e'tiborsiz emas
 push refs/heads/main              | yo'q | paths-ignore: barcha o'zgargan fayllar e'tiborsiz
 push refs/heads/feature/gps-batch | yo'q | branches: 'feature/gps-batch' tarmoq filtriga mos kelmadi (main, releases/**)
 push refs/tags/v1.4.0             | yo'q | faqat branches filtri bor: 'v1.4.0' teg push'i ishga tushirmaydi
 pull_request opened               | ha   | pull_request -> main
 pull_request labeled              | yo'q | types: 'labeled' ro'yxatda yo'q (opened, synchronize, reopened)
 pull_request synchronize          | yo'q | branches: 'dev' baza tarmoq filtriga mos kelmadi (main)
 workflow_dispatch                 | ha   | workflow_dispatch: filtrsiz
```

Muammodagi `feature/gps-batch` push'i uchinchi qatorda: `branches` filtriga mos kelmadi, shuning uchun run yaratilmaydi. Ikkinchi qatorda faqat `.md` fayllar o'zgargan, `paths-ignore` hammasini yutdi. To'rtinchi qatorda `branches` bor, `tags` yo'q: teg push'i ishga tushirmaydi. Oxirgi uch PR qatori: `opened` base `main` ga mos, `labeled` default type'lar ro'yxatida yo'q, `dev` esa base filtriga mos emas.

Ikkinchi blok `pull_request` event'ida job logini ko'rsatadi: "Checking out ref" qatorida merge ref ko'rinadi. Log formati real runner logiga o'xshatilgan, lekin runner nomi, image yo'llari va qatorlar modelniki: real log boshqacha va uzunroq bo'ladi.

```ops run
const wf = ops.ci.load(`
name: CI
on: [push, pull_request]
permissions: { contents: read }
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with: { node-version: 22 }
      - run: npm ci
      - run: npm test
`);
const r = ops.ci.run(wf, {
  event: { name: "pull_request", number: 12, base: "main", head: "feature/gps-batch" },
  steps: { "npm ci": { duration: 35 }, "npm test": { duration: 48, log: ["Tests: 214 passed"] } },
});
r.log("test");
```

```text
✓ test
✓ Set up job  2s
    Runner name: 'GitHub Actions 2'
    Runner Image: ubuntu-24.04
    Operating System: Linux X64
    GITHUB_TOKEN Permissions:
      Metadata: read
      Contents: read
    Download action repository 'actions/checkout@v5'
    Download action repository 'actions/setup-node@v5'
✓ Run actions/checkout@v5  1s
    ##[group]Run actions/checkout@v5
    ##[endgroup]
    Syncing repository: acme/app
    Checking out ref: refs/pull/12/merge
✓ Run actions/setup-node@v5  2s
    ##[group]Run actions/setup-node@v5
    with:
      node-version: 22
    ##[endgroup]
    Found in cache @ /opt/hostedtoolcache/node/22/x64
✓ Run npm ci  35s
    ##[group]Run npm ci
    npm ci
    shell: /usr/bin/bash -e {0}
    ##[endgroup]
✓ Run npm test  48s
    ##[group]Run npm test
    npm test
    shell: /usr/bin/bash -e {0}
    ##[endgroup]
    Tests: 214 passed
✓ Post Run actions/checkout@v5  0s
    Post job cleanup.
    [command]/usr/bin/git config --local --unset-all http.https://github.com/.extraheader
✓ Complete job  0s
    Cleaning up orphan processes
```

`Checking out ref: refs/pull/12/merge` - hujjat tasvirlagan xatti-harakat: tekshirilayotgan narsa PR'ning head commit'i emas, birlashgan natija. "Set up job" bo'limidagi `GITHUB_TOKEN Permissions` ro'yxati workflow'dagi `permissions:` ning natijasi. Har step uchun vaqt va `##[group]` qatorlari bor; xato bo'lsa `##[error]` qatori ko'rinadi (36-darsda).

Uchinchi blok schedule qoidalari: UTC'dagi cron hisobi, `dom` va `dow` maydonlari birga berilsa YOKI mantiq (hujjatdagi POSIX qoidasi), va modelning kechikish simulyatsiyasi. Kechikish qiymatlari modelning `seed` bo'yicha taxminiy namunasi: real kechikish GitHub yuklamasiga bog'liq va hujjatda son berilmagan.

```ops run
const nightly = ops.ci.cron("30 2 * * 1-5");
console.log("keyingi 3 run (UTC):", nightly.next("2026-12-18T10:00Z", 3));
console.log("har daqiqa:", ops.ci.cron("* * * * *").warnings);
console.log("13-kun YOKI juma:", ops.ci.cron("0 0 13 * 5").next("2026-02-01T00:00Z", 3));
console.log(nightly.simulate("2026-12-18T10:00Z", 2, { seed: 4 }));
```

```text
keyingi 3 run (UTC): [
  "2026-12-21T02:30Z",
  "2026-12-22T02:30Z",
  "2026-12-23T02:30Z"
]
har daqiqa: [
  "eng qisqa interval 1 daqiqa: GitHub schedule uchun minimal 5 daqiqa"
]
13-kun YOKI juma: [
  "2026-02-06T00:00Z",
  "2026-02-13T00:00Z",
  "2026-02-20T00:00Z"
]
[
  {
    "scheduled": "2026-12-21T02:30Z",
    "started": "2026-12-21T02:39:14Z",
    "delay": 554
  },
  {
    "scheduled": "2026-12-22T02:30Z",
    "started": "2026-12-22T02:33:20Z",
    "delay": 200
  }
]
```

Birinchi qatorda jumadan (18-dekabr 10:00 UTC) keyingi birinchi run dushanba 02:30 UTC. `* * * * *` uchun model ogohlantiradi: schedule minimal intervali 5 daqiqa. `0 0 13 * 5` 13-kunlarda **yoki** juma kunlari ishlaydi, ikkalasi bir vaqtda emas: 2026 yil fevralida 6, 13 va 20-sanalar chiqdi. `simulate` har run uchun rejadagi va haqiqiy boshlanish vaqtini beradi; model kechikishi namunaviy.

### Mashq: filter naqshlari

Filter qoidalarini o'zingiz yozing: naqshni regex'ga aylantirish va `!` tartibini qo'llash. Starter `*` ni hamma belgi deb oladi va `!` ni umuman bilmaydi.

```ops run
// GitHub Actions filter naqshlari (branches, tags): `*` slash'siz, `**` hammasi,
// `?` oldingi belgining 0 yoki 1 ta nusxasi, `!` oldingi musbat naqshlarni bekor qiladi.
function branchMatches(patterns: string[], name: string): boolean {
  // TODO: har naqshni regex'ga aylantiring va ro'yxatni tartib bilan qo'llang
  return patterns.some((p) => new RegExp("^" + p.replace(/\*/g, ".*") + "$").test(name));
}

const patterns = ["releases/**", "!releases/**-alpha"];
for (const b of ["main", "releases/v2", "releases/v2-alpha"]) console.log(b.padEnd(18), branchMatches(patterns, b));
```

```ops test
check("`*` slash'ni o'tmaydi, `**` o'tadi", () => branchMatches(["feature/*"], "feature/a") && !branchMatches(["feature/*"], "feature/a/b") && branchMatches(["feature/**"], "feature/a/b"));
check("aniq nom to'liq mos kelishi kerak", () => branchMatches(["main"], "main") && !branchMatches(["main"], "main2"));
check("`!` oldingi musbat naqshni bekor qiladi", () => !branchMatches(["releases/**", "!releases/**-alpha"], "releases/v2-alpha") && branchMatches(["releases/**", "!releases/**-alpha"], "releases/v2"));
check("tartib muhim: `!` dan keyingi musbat naqsh qaytaradi", () => branchMatches(["!releases/**-alpha", "releases/**"], "releases/v2-alpha"));
check("`.` literal, `?` oldingi belgi uchun ixtiyoriy", () => branchMatches(["*.jsx?"], "page.jsx") && branchMatches(["*.jsx?"], "page.js") && !branchMatches(["*.jsx?"], "pagexjsx"));
check("ops.ci.filterMatch bilan mos", () => {
  const sets = [["v2*"], ["*feature"], ["**"], ["*"], ["a/**", "!a/b/**", "a/b/keep"], ["release/v[0-9].[0-9]"]];
  const names = ["v2", "v2.9", "mona-feature", "feature", "a/x", "a/b/c", "a/b/keep", "release/v1.2", "release/v12.2", "x/y"];
  return sets.every((p) => names.every((n) => branchMatches(p, n) === ops.ci.filterMatch(p, n)));
});
```

## Qachon qo'llamaslik kerak

- **Aniq vaqtga bog'liq ish uchun `schedule`.** Run daqiqalarga kechikishi mumkin va ba'zan tashlanadi. Kritik vazifa (to'lov hisoboti, tozalash) uchun tashqi scheduler yoki Kubernetes CronJob (60-dars), Actions faqat "shu vaqt atrofida" yetarli bo'lsa.
- **`pull_request_target` va fork kodi.** Bu event base branch kontekstida va secret'lar bilan ishlaydi; fork PR kodini checkout qilib ishga tushirish xavfli (37-38-darslar).
- **Hosted runner kerak bo'lmaganda.** Maxsus uskuna, yopiq tarmoq yoki juda katta build uchun self-hosted yoki katta runner (42-dars). Hosted runner'ning har safar yangi bo'lishi cache'ni ham, tezlikni ham cheklaydi.
- **Hamma narsani bitta job'ga solish.** Parallelizm, qayta ishga tushirish (re-run failed jobs) va aniq xato joyi uchun mantiqiy bo'laklarga bo'ling, lekin har job runner sozlash vaqtini qo'shadi (31-dars: ketma-ket va parallel).
- **`paths` filtri workflow darajasida required check bilan.** Workflow filtr tufayli ishga tushmasa, uning check'i yaratilmaydi: bu 36-darsdagi muhim tuzoq.

## Production'da

- Run tarixini `gh run list`, `gh run view <id> --log-failed` va `gh run watch` bilan terminalda ko'ring. Xato oldidan job logidagi "Set up job" bo'limida runner image versiyasi va `GITHUB_TOKEN` huquqlari yoziladi.
- Qo'lda sinash uchun `workflow_dispatch` qo'shing, schedule'dagi workflow'ni ham: har safar cron kutish shart emas.
- `runs-on` da aniq versiya (`ubuntu-24.04`) va `timeout-minutes` yozing: job default'da 360 daqiqagacha ishlashi mumkin, osilib qolgan job pulni yeydi.
- Filtrlarni `paths` bilan keraksiz run'larni kamaytirish uchun ishlating, lekin required check bilan birga ishlatishdan oldin 36-darsni o'qing.
- Schedule'lar soatning boshiga emas, "noqulay" daqiqaga qo'ying (`17 2 * * *`). Public repo'da 60 kunlik faolsizlikdan keyin o'chirilishini unutmang.

## Xulosa

- Workflow event bilan ishga tushadi, job'lardan iborat, job step'lardan iborat; step `run` yoki `uses` (action). Har job o'z runner'ida (hosted'da yangi VM) ishlaydi, shuning uchun holat output, artifact va cache bilan uzatiladi.
- `pull_request` birlashgan merge ref'ni tekshiradi (`refs/pull/N/merge`) va konfliktli PR'da ishga tushmaydi. `push` aynan push qilingan commit'ni tekshiradi.
- `schedule` UTC, default branch, minimal 5 daqiqa, yuklama paytida kechikishi yoki tashlanishi mumkin. Soat boshidan qoching.
- `branches`, `tags`, `paths` filtrlari workflow'ni ishga tushirmaslik uchun; naqshlar tartib bilan qo'llanadi (`*` slash'siz, `**` hammasi, `!` bekor qiladi).
- Hosted runner spetsifikatsiyasi public va private repo'lar uchun farq qiladi; `-latest` eng yangi barqaror image, kutilmagan yangilanish xavfi bor.
