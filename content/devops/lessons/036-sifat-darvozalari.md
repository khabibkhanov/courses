---
n: 36
slug: sifat-darvozalari
title: 'Sifat darvozalari: lint, typecheck, coverage, required checks va branch protection'
summary: 'Sifat darvozasi (quality gate) - merge''dan oldin avtomatik tekshiruv: lint, typecheck, test va coverage chegarasi. Fowler''ning CI amaliyotlari (har commit asosiy chiziqqa integratsiya, build o''z-o''zini tekshiradi, build tez) bilan bog''lanadi. GitHub tomonida: required status check (success, skipped yoki neutral bo''lishi kerak), strict va loose rejim, job nomlari workflow''lar orasida noyob bo''lishi, `paths` filtri sabab check umuman paydo bo''lmasa Pending bo''lib merge''ni to''sishi, job-level `if` bilan skipped bo''lsa o''tishi; yagona gate job (`needs.*.result`) naqshi va uning `if: !cancelled()` tuzog''i; ruleset''lar (aggregatsiya, Evaluate rejimi, bypass) va merge queue (`merge_group`). Laboratoriyada gate job turli yiqilishlarda, filtr va skipped holatlari va workflow lint ogohlantirishlari ko''riladi; mashqda required check''lar bo''yicha merge qilish mumkinligi hisoblanadi.'
duration: 60
sources:
- id: gh-protected-branches
  note: 'Branch protection: required status checks (successful, skipped yoki neutral), strict va loose, job nomlari noyob bo''lishi, merge''ga to''siq'
- id: gh-rulesets
  note: 'Ruleset''lar: bir nechta ruleset aggregatsiyasi (eng qattiq qoida), enforcement rejimlari, bypass ro''yxati, branch protection bilan qatlam'
- id: fowler-ci
  note: 'Continuous Integration amaliyotlari: asosiy chiziqqa tez-tez integratsiya, build''ni o''z-o''zini tekshiradigan qilish, build''ni tez saqlash, buzilgan build''ni darhol tuzatish'
quiz:
- q: Required status check qaysi holatlarda merge'ga to'sqinlik QILMAYDI?
  options:
  - Faqat `success` bo'lganda
  - '`success`, `skipped` yoki `neutral` bo''lganda'
  - '`success` va `failure` bo''lganda, chunki check tugagan'
  - Check tugamagan (`pending`) bo'lsa ham
  answer: 1
  explain: 'Hujjat: required status check''lar `successful`, `skipped` yoki `neutral` holatda bo''lishi kerak. `failure` va tugamagan (yoki umuman paydo bo''lmagan) check merge''ni to''xtatadi.'
- q: '`test` job''i required check. Workflow''da `on: pull_request: paths-ignore: [''docs/**'']` bor. Faqat `docs/` o''zgargan PR''da nima bo''ladi?'
  options:
  - Workflow skipped bo'ladi va `test` check'i success sifatida hisoblanadi
  - GitHub `paths-ignore` ni required check uchun e'tiborsiz qoldiradi va workflow'ni baribir ishga tushiradi
  - PR avtomatik merge qilinadi, chunki tekshiriladigan kod yo'q
  - Workflow ishga tushmaydi, `test` check'i hosil bo'lmaydi va Pending bo'lib PR merge'ini to'sadi
  answer: 3
  explain: 'Hujjatdagi muammolar bo''limi: path yoki branch filtri tufayli workflow o''tkazib yuborilsa, shu workflow''dagi required check Pending qoladi va merge bloklanadi. Yechim: workflow''ni filtrsiz ishga tushirib, job darajasida shart (`if`) bilan o''tkazib yuborish yoki alohida gate job: job-level `if` bilan skipped bo''lgan job success deb hisoblanadi.'
- q: Required status check'ning strict rejimi (Require branches to be up to date) loose'dan nimasi bilan farq qiladi?
  options:
  - "Strict'da merge'dan oldin PR branch'i base bilan yangilangan bo'lishi shart"
  - "Strict'da check'lar faqat `main` da ishlaydi, loose'da esa barcha branch'larda"
  - "Strict'da yiqilgan check merge'ni to'sadi, loose'da esa u ogohlantirish bo'ladi"
  - "Strict'da admin ham chetlab o'tolmaydi, loose'da esa admin merge qila oladi"
  answer: 0
  explain: Strict rejim (hujjatda default xulq) PR branch'ini base bilan yangilashni talab qiladi, shuning uchun ko'proq build kerak, lekin base'ga mos kelmaydigan o'zgarishlar merge'dan oldin ushlanadi. Loose'da kamroq build, lekin merge'dan keyin base bilan nomuvofiq yiqilish xavfi bor.
- q: 'Bitta branch''ga ikkita ruleset taalluqli: biri 1 ta, ikkinchisi 3 ta approval talab qiladi. Natija?'
  options:
  - "1 ta approval: ruleset'lar prioritet bo'yicha saralanib, birinchisi qo'llanadi"
  - "Oxirgi yaratilgan ruleset'dagi son olinadi, oldingisi bekor bo'ladi"
  - "3 ta approval: rule'lar birlashtiriladi va eng qattiq talab qo'llanadi"
  - "4 ta approval: ikkala ruleset talabi qo'shiladi, chunki ikkalasi faol"
  answer: 2
  explain: 'Hujjat: ruleset''ning prioriteti yo''q; bir nechta ruleset bitta branch''ga mos kelsa, rule''lar aggregatsiya qilinadi va bir xil rule har xil yozilgan bo''lsa eng qattiq versiyasi qo''llanadi. Ruleset''lar branch protection bilan ham qatlamlanadi.'
- q: 'Gate job `needs: [lint, test]` bilan yozilgan, lekin `if` yo''q va faqat `echo ok` bajaradi. `lint` yiqilsa, gate nima bo''ladi va bu merge''ga qanday ta''sir qiladi?'
  options:
  - "Gate `lint` bilan birga failure bo'ladi va required check merge'ni to'sadi"
  - "Gate skipped bo'ladi, bu o'tgan sanalib merge ochiq qoladi"
  - "Gate baribir ishlab `echo ok` bilan success beradi, `needs` faqat tartib beradi"
  - "Gate Pending holatida qoladi va merge u tugaguncha to'silib turadi"
  answer: 1
  explain: '`needs` dagi job yiqilsa, bog''liq job `if` da status funksiyasi bo''lmasa skipped bo''ladi. Required check uchun skipped o''tgan holat, shuning uchun gate''ga `if: ${{ !cancelled() }}` qo''yib, ichida `needs.*.result` ni tekshirish va yiqilishda `exit 1` kerak. Laboratoriyada `gate (if yo''q)` ustuni aynan skipped.'
- q: Ikkita workflow faylida ham `test` nomli job bor va `test` required check qilingan. Xavf nima?
  options:
  - "Xavf yo'q: GitHub bir nomli job'larni bitta check'ga birlashtirib hisoblaydi"
  - "Faqat CI sekinlashadi: required check ikkala job'ni ketma-ket ishga tushiradi"
  - "GitHub takroriy job nomini rad etib, ikkala workflow'ni ham ishga tushirmaydi"
  - "Check natijasi noaniq bo'lib qoladi va PR merge'i kutilmaganda bloklanishi mumkin"
  answer: 3
  explain: 'Hujjat tavsiyasi: required check''lar bilan job nomlari barcha workflow''lar orasida noyob bo''lsin, aks holda natija noaniq bo''lib PR bloklanishi mumkin. Mashqdagi `mergeable` bir nomli check''larning hammasini o''tgan bo''lishini talab qiladi (eng qattiq talqin).'
- q: Coverage chegarasini (masalan 80%) qanday qilib haqiqiy darvoza qilasiz?
  options:
  - "Coverage foizini PR'ga izoh qilib yozib, reviewer'ga e'tibor berishni qoldirish"
  - "Coverage'ni nightly workflow'da hisoblab, pasayishni ertasi kuni ko'rib chiqish"
  - "Chegaradan past bo'lsa job yiqilsin va o'sha job required check qilib qo'yilsin"
  - "Coverage step'iga `continue-on-error: true` yozib, natijani hisobotda saqlash"
  answer: 2
  explain: 'Darvoza - majburlovchi tekshiruv: chegara buzilsa step yiqilishi va shu job (yoki uni yig''uvchi gate) required check bo''lishi kerak. Izoh yoki `continue-on-error` signal beradi, lekin merge''ni to''xtatmaydi.'
task:
  title: Required check'lar bo'yicha merge qilish mumkinmi
  prompt: |
    `mergeable(required, checks)` funksiyasini yozing. `required` - required check nomlari, `checks` - PR'dagi check hisobotlari `{ name, state }` (`state`: `success`, `failure`, `skipped`, `neutral`, `cancelled`, `pending`).

    Qoidalar (branch protection hujjati bo'yicha): required check `success`, `skipped` yoki `neutral` bo'lsagina o'tadi. Required nomli check umuman yo'q bo'lsa (workflow ishga tushmagan), u Pending hisoblanadi va merge'ni to'sadi. Bir nomli bir nechta hisobot bo'lsa (ikki workflow'da bir xil job nomi), hujjat natija noaniq deydi; mashqda eng qattiq talqin: hammasi o'tgan bo'lishi kerak. Required bo'lmagan check'lar e'tiborga olinmaydi.

    Natija: `{ ok, blocking }`, `blocking` - to'sib turgan required nomlar, `required` tartibida.
  lang: ts
  starter: |
    type State = "success" | "failure" | "skipped" | "neutral" | "cancelled" | "pending";
    type Check = { name: string; state: State };

    // Branch protection: required check muvaffaqiyatli, skipped yoki neutral bo'lishi kerak.
    // Check umuman yo'q bo'lsa (workflow ishga tushmagan) u Pending hisoblanadi va merge'ni to'sadi.
    function mergeable(required: string[], checks: Check[]): { ok: boolean; blocking: string[] } {
      // TODO: skipped/neutral o'tadi; yo'q check va bir nomli ikkita check qoidalarini qo'llang
      const blocking = required.filter((name) => !checks.some((c) => c.name === name && c.state === "success"));
      return { ok: blocking.length === 0, blocking };
    }

    const checks: Check[] = [
      { name: "lint", state: "success" },
      { name: "test", state: "skipped" },
      { name: "build", state: "failure" },
    ];
    console.log(mergeable(["lint", "test", "build", "e2e"], checks));
  solution: |
    type State = "success" | "failure" | "skipped" | "neutral" | "cancelled" | "pending";
    type Check = { name: string; state: State };

    const PASS = new Set<State>(["success", "skipped", "neutral"]);

    function mergeable(required: string[], checks: Check[]): { ok: boolean; blocking: string[] } {
      const blocking = required.filter((name) => {
        const reports = checks.filter((c) => c.name === name);
        if (reports.length === 0) return true; // check yo'q: Pending
        return !reports.every((c) => PASS.has(c.state)); // bir nomli check'larning hammasi o'tishi kerak
      });
      return { ok: blocking.length === 0, blocking };
    }

    const checks: Check[] = [
      { name: "lint", state: "success" },
      { name: "test", state: "skipped" },
      { name: "build", state: "failure" },
    ];
    console.log(mergeable(["lint", "test", "build", "e2e"], checks));
  solutionNotes: |
    - Har required nom uchun shu nomdagi hisobotlar yig'iladi. Bo'sh bo'lsa nom to'sadi (Pending).
    - O'tadigan holatlar to'plami: `success`, `skipped`, `neutral`. `cancelled`, `failure` va `pending` to'sadi.
    - Bir nomli hisobotlar uchun `every` ishlatiladi: bittasi o'tmasa nom to'sadi (hujjatning "noaniq natija" ogohlantirishiga eng ehtiyotkor javob).
    - `blocking` `required.filter(...)` natijasi bo'lgani uchun tartib avtomatik `required` tartibida.
    - Real GitHub'da bu mantiq serverda ishlaydi; funksiya faqat qoidani tushunish uchun va modelda yo'q workflow-skip holatini aniq ko'rsatadi.
  checklist:
  - skipped va neutral o'tgan hisoblanadi
  - Hisoboti yo'q required check to'sadi (Pending)
  - failure, cancelled va pending to'sadi
  - Bir nomli ikkita hisobotda biri o'tmasa nom to'sadi
  - Required bo'lmagan check'lar natijaga ta'sir qilmaydi, blocking required tartibida
---

## Muammo

`ingest-api` jamoasida lint, testlar va coverage tekshiruvi bor, lekin ular faqat maslahat: qizil check ustida ham "Merge" tugmasi yoniq. Bir haftada uchta hodisa bo'ldi. Birinchisi: shoshilgan dasturchi qizil lint bilan merge qildi va `main` ning build'i buzildi. Ikkinchisi: yangi workflow'da job nomi `test` dan `unit` ga o'zgartirildi, required check ro'yxatida eski nom qoldi va PR'lar abadiy "kutilmoqda" holatida osilib qoldi. Uchinchisi: faqat `README.md` o'zgargan PR merge bo'lmay turib qoldi, chunki `test` check'i umuman paydo bo'lmadi.

Sifat darvozasi (quality gate) tekshiruvni maslahatdan majburiyatga aylantiradi: shart bajarilmasa kod `main` ga kirmaydi. Tekshiruvlarning o'zi (lint, typecheck, test, coverage) oddiy; qiyin joyi GitHub'ning ularni merge qoidasi bilan bog'lash tafsilotlarida: qaysi holat o'tgan hisoblanadi, yo'q check nimaga aylanadi, nom o'zgarsa nima bo'ladi.

## Asosiy g'oya

### Nega darvoza

Fowler'ning Continuous Integration amaliyotlari ro'yxatida uchta qoida bu yerda asosiy: build o'zini-o'zi tekshirsin (testlar build'ning bir qismi), buzilgan build'ni darhol tuzating va build tez bo'lsin (maqolaning o'n daqiqalik qoidasi, 31-dars). Darvoza birinchisini texnik majburiyatga aylantiradi: "tekshiruv o'tmadi" holati `main` ga yo'l bermaydi, odamning ehtiyotkorligiga tayanmaydi.

### Darvoza turlari

- **Lint** - kod uslubi va ishonchsiz naqshlar (ishlatilmagan o'zgaruvchi, noto'g'ri `==`). Tez (soniyalar), shuning uchun birinchi o'rinda turadi.
- **Typecheck** - tur tekshiruvi (`tsc --noEmit`). Testlardan oldin type xatolarni ushlaydi, ham tez.
- **Test** - unit va integration (35-dars).
- **Coverage chegarasi** - testlar kodning qancha foizini ishlatadi (masalan kamida 80%). Raqamning o'zi sifat kafolati emas: 100% qoplama noto'g'ri tekshiruvlar bilan ham mumkin. Uni "pasaymasin" qoidasi sifatida ishlating va chegarani step yiqilishi bilan majburlang (`node scripts/check-coverage.js 80` kabi, non-zero exit).
- **Workflow'ning o'zi** - action'larni pin qilish, `permissions` (38-dars). Modelda `ops.ci.lint` shunday ogohlantirishlar beradi.

Tartib 35-darsdagi qoidaga bo'ysunadi: arzon va tez tekshiruvlar parallel boshlanadi, qimmat testlar keyin yoki ular o'tgandan so'ng.

### Required status check

Branch protection (yoki ruleset) da qaysi check'lar majburiy ekanini yozasiz. Hujjat qoidasi: required status check merge'dan oldin `successful`, `skipped` yoki `neutral` holatda bo'lishi kerak. `failure`, `cancelled` va tugamagan check to'sadi. Yana ikki muhim qoida:

- **Strict yoki loose.** "Require branches to be up to date before merging" belgilansa (strict, hujjatda default xulq), PR branch'i base bilan yangilangan bo'lishi shart. Plyus: base'ga mos kelmaydigan o'zgarishlar merge'dan oldin ushlanadi. Minus: ko'proq build, har merge'dan keyin boshqa PR'lar yangilanishi kerak. Loose'da kamroq build, ammo merge'dan keyin nomuvofiqlik chiqishi mumkin.
- **Nom noyob bo'lsin.** Check job nomi bilan bog'lanadi. Hujjat: bir xil job nomi bir nechta workflow'da bo'lsa, natija noaniq bo'lib PR bloklanishi mumkin. Nomni o'zgartirsangiz, required ro'yxatni ham yangilang.

## Chuqurroq: skipped, Pending va gate job

### Ikki xil "o'tkazib yuborish"

Bu eng ko'p xato qilinadigan joy. Hujjatdagi muammolar bo'limi ikki holatni farqlaydi:

- **Job darajasida** shart (`jobs.<id>.if`) bilan o'tkazib yuborilgan job `skipped` holatida check beradi va required check uchun **muvaffaqiyat** hisoblanadi.
- **Workflow darajasida** `paths`, `paths-ignore` yoki `branches` filtri tufayli workflow umuman ishga tushmasa, job'lar yaratilmaydi, check hisobot **qilinmaydi** va required check **Pending** qoladi: PR merge qilinmaydi.

Shuning uchun required check bo'lgan workflow'da path filtri bilan ehtiyot bo'ling. Yechimlar: workflow'ni filtrsiz ishga tushirib, kerak bo'lmagan job'larni `if` bilan o'tkazib yuborish (job-level skipped = success); yoki o'zgargan fayllarni birinchi job'da aniqlab (42-dars), keyingilariga `needs`/`if` bilan yuborish.

### Yagona gate job

Matrix, shard va ko'p job'lar bo'lganda har bir nomni required qilish noqulay: nom o'zgarsa qoida buziladi. Naqsh: oxirida bitta `gate` job. U hamma kerakli job'larga `needs` qiladi, natijalarni `needs.*.result` dan tekshiradi va faqat shu bitta job required qilinadi. Lekin bu yerda tuzoq bor:

`needs` dagi job yiqilsa yoki skipped bo'lsa, bog'liq job `if` da status funksiyasi yozilmasa avtomatik `success()` shartiga bog'lanadi va **skipped** bo'ladi. Skipped esa required check uchun o'tgan holat. Ya'ni naiv gate yiqilgan lint bilan ham merge'ga yo'l ochadi. To'g'ri gate: `if: ${{ !cancelled() }}` (yoki `always()`) bilan **har doim** ishlaydi va yiqilish yoki bekor qilish bo'lsa `exit 1` bilan yiqiladi. Quyida laboratoriyada ikkala variantni solishtiramiz.

### Ruleset'lar va branch protection

Branch protection qoidasi bitta branch nomi yoki naqshi uchun yoziladi; ruleset'lar (GitHub'ning yangi mexanizmi) esa bir nechta branch'ga, tag'larga va ko'p repo'larga bir xil qoidani qo'llaydi. Hujjat qoidalari:

- Ruleset'ning prioriteti yo'q. Bitta branch'ga bir nechta ruleset (va branch protection) mos kelsa, rule'lar **aggregatsiya** qilinadi; bir xil rule har xil yozilgan bo'lsa **eng qattiq** versiyasi qo'llanadi. Masalan biri 1 ta, boshqasi 3 ta approval talab qilsa, 3 ta kerak.
- Enforcement rejimlari: Active (majburlaydi), Evaluate (faqat qayd qiladi, to'smaydi: qoidani joriy qilishdan oldin ta'sirini ko'rish uchun) va Disabled.
- Bypass ro'yxati: ma'lum rol, jamoa yoki GitHub App qoidani chetlab o'tishi mumkin. Bu zaruriy emergency uchun, lekin ro'yxatni qisqa tuting va audit qiling.

### Merge queue

Merge queue yoqilgan bo'lsa, PR navbatga qo'shilganda GitHub `merge_group` event'ini yuboradi va hujjat bo'yicha workflow'ingiz shu event bilan ishga tushishi **shart** (`on: merge_group`). Aks holda required check navbatda hech qachon hosil bo'lmaydi.

## Misol: darvozalar laboratoriyada

Birinchi blok: uchta parallel tekshiruv (`lint`, `typecheck`, `test` ichida coverage chegarasi) va ikkita gate: to'g'ri (`if: !cancelled()`) hamda naiv (`if` yo'q). Uch holat: hammasi yashil, lint yiqildi, coverage chegaradan past.

```ops run
const wf = ops.ci.load(`
on: pull_request
permissions: { contents: read }
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - run: npm run lint
  typecheck:
    runs-on: ubuntu-latest
    steps:
      - run: npx tsc --noEmit
  test:
    runs-on: ubuntu-latest
    steps:
      - run: npm test -- --coverage
      - run: node scripts/check-coverage.js 80
  gate:
    needs: [lint, typecheck, test]
    if: \${{ !cancelled() }}
    runs-on: ubuntu-latest
    steps:
      - run: echo "lint=\${{ needs.lint.result }} typecheck=\${{ needs.typecheck.result }} test=\${{ needs.test.result }}"
      - if: \${{ contains(needs.*.result, 'failure') || contains(needs.*.result, 'cancelled') }}
        run: exit 1
  gate-naive:
    needs: [lint, typecheck, test]
    runs-on: ubuntu-latest
    steps:
      - run: echo "hamma tekshiruv o'tdi"
`);
const ok = { "npm run lint": { duration: 20 }, "npx tsc --noEmit": { duration: 35 }, "npm test": { duration: 60 }, "/check-coverage/": { duration: 2 } };
const cases: [string, any][] = [
  ["hammasi yashil", ok],
  ["lint yiqildi", { ...ok, "npm run lint": { duration: 20, exit: 1 } }],
  ["coverage 71% < 80%", { ...ok, "/check-coverage/": { duration: 2, exit: 1, log: ["coverage 71% < 80%"] } }],
];
const rows = cases.map(([nom, st]) => {
  const r = ops.ci.run(wf, { steps: st, setupSeconds: 0, event: { name: "pull_request", base: "main", number: 5 } });
  const c = (id: string) => r.job(id).conclusion;
  return { holat: nom, lint: c("lint"), typecheck: c("typecheck"), test: c("test"), "gate (if bilan)": c("gate"), "gate (if yo'q)": c("gate-naive"), run: r.conclusion };
});
ops.table(rows);
```

```text
 holat              | lint    | typecheck | test    | gate (if bilan) | gate (if yo'q) | run
--------------------+---------+-----------+---------+-----------------+----------------+---------
 hammasi yashil     | success | success   | success | success         | success        | success
 lint yiqildi       | failure | success   | success | failure         | skipped        | failure
 coverage 71% < 80% | success | success   | failure | failure         | skipped        | failure
```

Yashil holatda hammasi `success`. Lint yiqilganda to'g'ri gate `failure` bo'ladi: u `needs.lint.result` ni ko'rib, `exit 1` qildi va merge to'siladi. Naiv gate esa `skipped`: lint yiqilgani uchun u ishga tushmadi, required check uchun bu o'tgan holat, ya'ni yiqilgan lint bilan ham merge ochiq. Coverage holatida ham xuddi shunday. Shuning uchun "gate" yozilgan job'ni required qilishdan oldin uning yiqilgan holatini sinab ko'ring.

Ikkinchi blok filtr: `paths-ignore` bilan workflow va ichida fork'dan kelgan PR'da o'tkazib yuboriladigan `deploy-preview` job'i.

```ops run
const wf = ops.ci.load(`
on:
  pull_request:
    paths-ignore: ["docs/**", "**.md"]
jobs:
  test:
    runs-on: ubuntu-latest
    steps: [{ run: npm test }]
  deploy-preview:
    needs: test
    if: \${{ github.event.pull_request.head.repo.fork == false }}
    runs-on: ubuntu-latest
    steps: [{ run: ./preview.sh }]
`);
for (const changed of [["src/app.ts"], ["docs/guide.md", "README.md"]]) {
  const m = ops.ci.matches(wf.on, { name: "pull_request", base: "main", changed });
  console.log(changed.join(", "), "->", m.run ? "workflow ishga tushadi" : "workflow ishga tushmaydi", "|", m.reason);
}
ops.ci.run(wf, { event: { name: "pull_request", base: "main", number: 3, fork: true, changed: ["src/app.ts"] } }).summary();
```

```text
src/app.ts -> workflow ishga tushadi | paths-ignore: 'src/app.ts' e'tiborsiz emas
docs/guide.md, README.md -> workflow ishga tushmaydi | paths-ignore: barcha o'zgargan fayllar e'tiborsiz
JOB                CONCLUSION   QUEUED   DURATION   BILLABLE
✓ test             success      0s       3s         1m
- deploy-preview   skipped

Run #1 success   Total duration: 3s   Billable time: 1m
```

Faqat `docs/` va `README.md` o'zgargan PR'da workflow **ishga tushmaydi**: modelda `run` yo'q. Real GitHub'da bu `test` required check'ining Pending qolishi demak (hujjat bo'yicha; filtr natijasini model shu darajada ko'rsatadi, check holatini esa o'zimiz hujjatdan olamiz). Ikkinchi qism: workflow ishga tushganda `deploy-preview` job-level `if` bilan `skipped`, ya'ni required bo'lsa ham o'tgan hisoblanadi, chunki job yaratilgan va hisobot qilingan.

Uchinchi blok workflow'ning o'z sifati: `ops.ci.lint` hujjatdagi xavfsizlik amaliyotlariga zid joylarni ko'rsatadi.

```ops run
const wf = ops.ci.load(`
on: pull_request
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - run: npm test
`);
for (const f of ops.ci.lint(wf)) console.log(`[${f.level}] ${f.where}: ${f.message.slice(0, 80)}`);
```

```text
[warning] permissions: permissions ko'rsatilmagan: GITHUB_TOKEN repo default'ini oladi; eng kam huquq b
[warning] jobs.test.steps[0].uses: 'actions/checkout@v5' to'liq 40 belgili commit SHA'ga pin qilinmagan (teg ko'chi
```

Ikki ogohlantirish: `permissions` ko'rsatilmagan (GITHUB_TOKEN huquqlari repo default'idan keladi) va `actions/checkout@v5` commit SHA'ga pin qilinmagan. Bu qoidalar 37- va 38-darslarda; bu yerdagi fikr: CI konfiguratsiyasi ham kod, uni ham tekshirib turish kerak.

### Mashq: merge qilish mumkinmi

GitHub'ning required check mantig'ini o'zingiz yozing. Testlarda skipped, yo'q (Pending) check va bir nomli ikkita check holatlari bor.

```ops run
type State = "success" | "failure" | "skipped" | "neutral" | "cancelled" | "pending";
type Check = { name: string; state: State };

// Branch protection: required check muvaffaqiyatli, skipped yoki neutral bo'lishi kerak.
// Check umuman yo'q bo'lsa (workflow ishga tushmagan) u Pending hisoblanadi va merge'ni to'sadi.
function mergeable(required: string[], checks: Check[]): { ok: boolean; blocking: string[] } {
  // TODO: skipped/neutral o'tadi; yo'q check va bir nomli ikkita check qoidalarini qo'llang
  const blocking = required.filter((name) => !checks.some((c) => c.name === name && c.state === "success"));
  return { ok: blocking.length === 0, blocking };
}

const checks: Check[] = [
  { name: "lint", state: "success" },
  { name: "test", state: "skipped" },
  { name: "build", state: "failure" },
];
console.log(mergeable(["lint", "test", "build", "e2e"], checks));
```

```ops test
const C = (name: string, state: any) => ({ name, state });
check("skipped va neutral o'tadi", () => mergeable(["a", "b"], [C("a", "skipped"), C("b", "neutral")]).ok);
check("failure to'sadi", () => { const r = mergeable(["a", "b"], [C("a", "success"), C("b", "failure")]); return !r.ok && r.blocking.join() === "b"; });
check("check umuman yo'q (pending) to'sadi", () => { const r = mergeable(["lint", "e2e"], [C("lint", "success")]); return !r.ok && r.blocking.join() === "e2e"; });
check("required bo'lmagan check hisobga olinmaydi", () => mergeable(["a"], [C("a", "success"), C("x", "failure"), C("y", "pending")]).ok);
check("bir nomli ikkita check: biri yiqilsa to'sadi", () => !mergeable(["test"], [C("test", "success"), C("test", "failure")]).ok);
check("boshqa ma'lumot: blocking required tartibida", () => {
  const r = mergeable(["z", "m", "a", "k"], [C("a", "cancelled"), C("m", "success"), C("k", "pending")]);
  return !r.ok && r.blocking.join() === "z,a,k";
});
```

## Qachon qo'llamaslik kerak

- **Hamma narsani required qilish.** Sekin yoki flaky check required bo'lsa, jamoa PR'larni kutib o'tiradi yoki qoidani chetlab o'tadi. Required faqat tez va ishonchli check'lar bo'lsin; qolgani axborot uchun.
- **Coverage foizini maqsadga aylantirish.** Raqamni oshirish uchun mazmunsiz testlar yoziladi. Chegarani past va barqaror ushlang, pasayishini to'sing, mazmunni code review ko'rsin.
- **Bypass ro'yxatini kengaytirish.** "Admin hamma narsani merge qila oladi" darvozani bezak qiladi. Bypass'ni emergency uchun qoldiring va har ishlatilishini ko'rib chiqing.
- **Birinchi kundan qat'iy darvoza.** Mavjud kodda yuzlab lint xatolari bo'lsa, qat'iy darvoza jamoani to'xtatadi. Avval Evaluate rejimida yoki faqat o'zgargan kod uchun yoqing.
- **Strict + yirik jamoa + sekin CI.** Har merge'dan keyin hamma PR'larni yangilash navbatga aylanadi. Bunday holatda merge queue yoki loose rejim.

## Production'da

- Bitta gate job'ni required qiling, ichki job nomlari o'zgarsa ham qoida o'zgarmasin. Gate'ga `if: ${{ !cancelled() }}` qo'ying va yiqilgan holatini haqiqatan sinab ko'ring (yuqoridagi `gate-naive` tuzog'i).
- Required check'ni yaratayotgan workflow'da `paths` yoki `branches` filtri bo'lmasin; kerak bo'lsa filtrni job darajasiga (o'zgargan fayllarni aniqlab, `if` bilan) ko'chiring.
- Yangi qoidani avval ruleset'ning Evaluate rejimida yoqing, ta'sirini ko'ring, so'ng Active qiling. Bypass ro'yxati qisqa va nomlangan bo'lsin.
- Merge queue ishlatsangiz, workflow'larga `merge_group` event'ini qo'shing, aks holda navbatdagi PR check'siz osilib qoladi.
- Job nomlarini o'zgartirishni qoidani o'zgartirish deb biling: bir PR'da workflow nomini va required ro'yxatni birga yangilang. Nomlar workflow'lar orasida noyob bo'lsin.
- Darvoza yiqilganda sabab ko'rinsin: gate job log'ida `needs.*.result` natijalarini chop eting (laboratoriyadagi echo kabi), yiqilgan job'ning log'ini artifact qiling (35-dars).

## Xulosa

- Sifat darvozasi tekshiruvni (lint, typecheck, test, coverage chegarasi) merge qoidasiga bog'laydi: tekshiruv o'tmasa kod `main` ga kirmaydi.
- Required status check `success`, `skipped` yoki `neutral` bo'lishi kerak; strict rejim PR'ni base bilan yangilashni talab qiladi (ko'proq build), loose kamroq build beradi, job nomlari workflow'lar orasida noyob bo'lsin.
- Job-level `if` bilan skipped bo'lsa check o'tgan hisoblanadi, lekin `paths` yoki `branches` filtri workflow'ni umuman ishga tushirmasa required check Pending qoladi va merge to'siladi.
- Yagona gate job `needs.*.result` ni tekshiradi, lekin `if: ${{ !cancelled() }}` siz u yiqilgan job'da skipped bo'lib, yo'l ochib yuboradi.
- Ruleset'lar aggregatsiya qilinadi (eng qattiq rule), Evaluate rejimi qoidani xavfsiz joriy qilishga yordam beradi, bypass ro'yxati qisqa bo'lsin; merge queue `merge_group` event'ini talab qiladi.
