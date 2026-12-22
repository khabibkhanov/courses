---
n: 35
slug: ci-testlar
title: 'Testlar CI''da: unit, integration (service containers), e2e va flaky testlar'
summary: 'CI''dagi testlar tezlik, ishonchlilik va ishlatish narxi bo''yicha farq qiladi. Test piramidasi (ko''p unit, ozroq integration, juda kam e2e) va uning job''lar tartibiga ta''siri; `services:` bilan service container (job konteynerda bo''lsa hostname label''ga teng, runner''da bo''lsa `localhost:port` va port mapping, health-check opsiyalari) va Testcontainers alternativasi; yiqilganda log va hisobotni artifact qilib saqlash (`if: failure()`); flaky test ta''rifi (bir xil kod ustida ham o''tgan, ham yiqilgan), nega kichik ehtimollik katta suite''da qizil run''ga aylanadi, retry va quarantine''ning narxi. Laboratoriyada flaky ehtimollik modelda o''lchanadi va fail-fast piramida tartibi solishtiriladi; `services:` modelda simulyatsiya qilinmasligi ochiq aytiladi. Mashqda test natijalaridan flaky, broken va stable testlar ajratiladi.'
duration: 60
sources:
- id: test-pyramid
  note: 'Amaliy test piramidasi: ko''p unit, ozroq integration, juda kam end-to-end; yuqori darajadagi testlarning sekinligi va beqarorligi; pastga surish qoidasi'
- id: gha-services
  note: 'Service container''lar: job konteynerda va to''g''ridan-to''g''ri runner''da ishlaganda tarmoq qoidalari, ports, options (health check), Linux talabi'
- id: testcontainers
  note: 'Testcontainers: testdan ichkarida dasturiy ravishda konteyner ishga tushirish; Node uchun PostgreSqlContainer va getConnectionUri'
- id: flaky-google
  note: 'Google Testing Blog (2016): flaky test ulushi, qayta ishga tushirish va karantin kabi yumshatish usullari'
quiz:
- q: Test piramidasiga ko'ra suite'ni qanday tuzish kerak?
  options:
  - "Unit, integration va e2e testlarni teng miqdorda yozib, bir xil ahamiyat berish"
  - "Asosan e2e testlar yozish, chunki ular foydalanuvchi ko'radigan holatni tekshiradi"
  - "Ko'p sonli tez unit test, ozroq integration test va juda kam sonli end-to-end test"
  - "Asosan integration testlar yozish, unit testlar kodga bog'lanib qolgani uchun"
  answer: 2
  explain: Amaliy piramida bo'yicha pastki qavat (unit) eng ko'p va tez, yuqoriga chiqqan sari testlar sekinroq va beqarorroq, shuning uchun kam bo'ladi. Yuqori darajadagi test xato topsa va pastda yiqilgan test bo'lmasa, avval pastki darajada test yozib, xatoni pastga surish tavsiya qilinadi.
- q: 'Job `container:` ichida ishlaydi va `services: { redis: ... }` bor. Dastur Redis''ga qanday ulanadi?'
  options:
  - Hostname `redis` (service label'i) orqali, port mapping shart emas
  - Faqat `localhost:6379` orqali, `ports` bo'lsa ham bo'lmasa ham
  - Faqat tashqi IP orqali, chunki service container boshqa tarmoqda
  - 'Ulanib bo''lmaydi: service container''lar konteynerdagi job bilan ishlamaydi'
  answer: 0
  explain: 'Hujjat: job va service''lar bir user-defined bridge tarmog''ida bo''ladi, service hostname''i avtomatik label nomiga teng (`redis`) va barcha portlar o''sha tarmoq ichida ochiq. `localhost:port` va `ports` mapping job to''g''ridan-to''g''ri runner''da ishlaganda kerak.'
- q: 'Job to''g''ridan-to''g''ri runner''da ishlaydi, workflow''da `ports: [''5432'']` (faqat konteyner porti) yozilgan. Host portini qayerdan bilasiz?'
  options:
  - "Doim 5432: runner'da host porti konteyner portiga teng qilib ochiladi"
  - "`services.postgres.host` kontekstidan, u host nomi bilan portni ham beradi"
  - "Host porti tasodifiy va hech bir kontekstda yo'q, uni log'dan qo'lda o'qiladi"
  - "Host porti tasodifiy bo'lib, `job.services.postgres.ports['5432']` da beriladi"
  answer: 3
  explain: 'Hujjat: faqat konteyner porti ko''rsatilsa, host porti tasodifiy bo''sh port bo''ladi va uni `job.services.<label>.ports[<konteyner porti>]` konteksti beradi. Aniq port kerak bo''lsa `5432:5432` shaklida yozing.'
- q: Qaysi ta'rif flaky testga to'g'ri keladi?
  options:
  - "Har ishga tushganda yiqiladigan va koddagi aniq xatoni ko'rsatadigan test"
  - "Bir xil commit'da ba'zan o'tadigan, ba'zan yiqiladigan test"
  - "Boshqalarga qaraganda juda uzoq ishlab, CI'ni sekinlashtiradigan test"
  - "Faqat nightly workflow'da ishlab, PR tekshiruvlariga qo'shilmagan test"
  answer: 1
  explain: 'Flaky test kod o''zgarmasa ham natijasi o''zgaradi: Google maqolasi aynan shu ta''rifga tayanadi: bir xil kod ustidagi o''tish va yiqilish aralashuvi flakiness belgisi. Doim yiqiladigan test shunchaki buzilgan; sekin test esa tezlik muammosi, flaky emas.'
- q: Suite 5 ta parallel shard'dan iborat, har shard tasodifiy sabab bilan 5% ehtimol bilan yiqiladi. Run'ning qizil bo'lish ehtimoli necha foiz (butun songa yaxlitlab)?
  options:
  - "5%: run ehtimoli bitta shard'niki bilan bir xil bo'ladi"
  - "1%: beshta shard'da 5% teng taqsimlanib, 1% dan tushadi"
  - "23%: 1 - 0.95^5, ya'ni kamida bitta shard yiqilishi ehtimoli"
  - "77%: 0.95^5, ya'ni run'da kamida bitta shard yiqilishi ehtimoli"
  answer: 2
  explain: 'Run faqat hamma shard o''tsagina yashil: yashil ehtimol 0.95^5 = 0.774, ya''ni qizil 22.6%. Laboratoriyadagi o''lchov (22.5%) shuni tasdiqlaydi. Shuning uchun kichik flakiness ham katta suite''da tez-tez qizil run beradi.'
- q: '`integration` job''i yiqilganda log''larni artifact qilib saqlamoqchisiz. Qaysi step to''g''ri ishlaydi?'
  options:
  - '`- if: failure()` bilan `actions/upload-artifact@v4` step''i'
  - 'Hech qanday shartsiz `upload-artifact` step''i oxirida: u yiqilganda ham ishlaydi'
  - '`- if: success()` bilan `upload-artifact`: u yiqilganda ham ishlaydi'
  - '`needs:` bilan boshqa job''da, `if` yozmasdan'
  answer: 0
  explain: Status funksiyasi yozilmasa avtomatik `success()` qo'shiladi va oldingi step yiqilgan bo'lsa step skipped bo'ladi. `failure()` yoki `!cancelled()` yozish kerak. Laboratoriyada yashil run'da step `skipped`, yiqilgan run'da `success` ko'rinadi.
- q: Jamoa flaky testlarni faqat avtomatik retry (3 urinish) bilan yashirdi. Asosiy oqibat?
  options:
  - "Salbiy oqibat yo'q: uchinchi urinishgacha o'tgan test kod to'g'riligini isbotlaydi"
  - "Suite tezlashadi, chunki retry urinishlari alohida runner'larda parallel boshlanadi"
  - "Flaky testlar asta yo'qoladi, chunki qayta urinish ularning holatini tozalab boradi"
  - "Muammo yashirinadi: CI sekinlashadi va haqiqiy regressiya flaky'ga aralashib ketadi"
  answer: 3
  explain: 'Retry belgini yashiradi, sababni emas: har urinish runner vaqti va pul. Google maqolasi ham qayta ishga tushirish va flaky testlarni ajratib kuzatishni birga tavsiya qiladi. Flaky''ni aniqlash (mashqdagi classify) va karantin/tuzatish jarayoni kerak.'
task:
  title: Test natijalaridan flaky va broken testlarni ajratish
  prompt: |
    `classify(results)` funksiyasini yozing. `results` - `{ commit, test, passed }` yozuvlari (har test bir commit ustida bir necha marta ishlagan bo'lishi mumkin). Natija: har test nomi uchun `"stable"`, `"broken"` yoki `"flaky"`.

    - `flaky`: kamida bitta commit ustida shu test **ham** o'tgan, **ham** yiqilgan (kod bir xil, natija har xil).
    - `broken`: flaky emas, lekin kamida bir marta yiqilgan (har commit ustida bir xil natija, masalan kod xato yoki xato tuzatilgan).
    - `stable`: hech qachon yiqilmagan.

    Starter har yiqilishni `broken` deydi va flaky'ni topmaydi.
  lang: ts
  starter: |
    type Result = { commit: string; test: string; passed: boolean };
    type Kind = "stable" | "broken" | "flaky";

    // Google ta'rifi: bir xil kod (commit) ustida ham o'tgan, ham yiqilgan test - flaky.
    // Bitta commit ustida faqat yiqilgan (yoki commit'lar bo'yicha yiqilib, keyin tuzalgan) test - broken.
    // Hech qachon yiqilmagan test - stable.
    function classify(results: Result[]): Record<string, Kind> {
      const out: Record<string, Kind> = {};
      for (const r of results) {
        // TODO: flaky'ni aniqlang (bir commit'da ham passed, ham failed)
        if (out[r.test] !== "broken") out[r.test] = r.passed ? "stable" : "broken";
      }
      return out;
    }

    const runs: Result[] = [
      { commit: "a1", test: "ingest.parse", passed: true },
      { commit: "a1", test: "ingest.parse", passed: true },
      { commit: "a1", test: "db.connect", passed: false },
      { commit: "a1", test: "db.connect", passed: true },
      { commit: "a2", test: "api.health", passed: false },
      { commit: "a3", test: "api.health", passed: true },
    ];
    console.log(classify(runs));
  solution: |
    type Result = { commit: string; test: string; passed: boolean };
    type Kind = "stable" | "broken" | "flaky";

    function classify(results: Result[]): Record<string, Kind> {
      // test -> commit -> { pass, fail }
      const seen = new Map<string, Map<string, { pass: boolean; fail: boolean }>>();
      for (const r of results) {
        if (!seen.has(r.test)) seen.set(r.test, new Map());
        const byCommit = seen.get(r.test)!;
        const c = byCommit.get(r.commit) ?? { pass: false, fail: false };
        if (r.passed) c.pass = true;
        else c.fail = true;
        byCommit.set(r.commit, c);
      }
      const out: Record<string, Kind> = {};
      for (const [test, byCommit] of seen) {
        const commits = [...byCommit.values()];
        if (commits.some((c) => c.pass && c.fail)) out[test] = "flaky";
        else if (commits.some((c) => c.fail)) out[test] = "broken";
        else out[test] = "stable";
      }
      return out;
    }

    const runs: Result[] = [
      { commit: "a1", test: "ingest.parse", passed: true },
      { commit: "a1", test: "ingest.parse", passed: true },
      { commit: "a1", test: "db.connect", passed: false },
      { commit: "a1", test: "db.connect", passed: true },
      { commit: "a2", test: "api.health", passed: false },
      { commit: "a3", test: "api.health", passed: true },
    ];
    console.log(classify(runs));
  solutionNotes: |
    - Kalit g'oya: natijalarni test, keyin commit bo'yicha guruhlash. Natija faqat **bir xil commit** ichida solishtiriladi: commit'lar bo'yicha yiqilib keyin tuzalgan test kod o'zgargani uchun o'zgargan, flaky emas.
    - Har (test, commit) uchun ikkita bayroq (`pass`, `fail`) yetarli: ikkalasi true bo'lsa flaky.
    - Tekshirish tartibi: avval flaky, keyin broken, oxirida stable. Flaky test ham yiqilgan, shuning uchun `broken` tekshiruvi flaky'dan keyin kelishi kerak.
    - Real tizimda "bir xil commit" ko'pincha bir commit'ning qayta ishga tushirilishi (rerun) yoki ikkita workflow'ning bir SHA ustida ishlashi demak.
  checklist:
  - Natijalar test va commit bo'yicha guruhlangan
  - Bir commit ichida ham o'tgan, ham yiqilgan test flaky
  - Commit'lar bo'yicha yiqilib keyin o'tgan test broken (flaky emas)
  - Hech qachon yiqilmagan test stable
  - Natija tartibga (yozuvlar ketma-ketligiga) bog'liq emas
---

## Muammo

`ingest-api` jamoasi CI'ga testlarni qo'shdi va uch hafta ichida uchta muammoga duch keldi. Birinchisi: integration testlar bazaga ulanadi, lekin CI'da baza yo'q, shuning uchun `ECONNREFUSED` bilan yiqiladi. Ikkinchisi: end-to-end testlar 4 daqiqa ishlaydi, ular unit testlardan **oldin** boshlangani uchun oddiy sintaksis xatosi ham 4 daqiqadan keyin ma'lum bo'ladi. Uchinchisi eng og'riqli: ba'zi run'lar kod o'zgarmasa ham qizil, "Re-run" bosilsa yashil. Jamoa avval qizil run'ga ishonishni to'xtatdi, keyin PR'larni qizil bo'lsa ham merge qila boshladi.

Uchalasi bitta mavzu: testlarning CI'dagi tartibi, muhiti va ishonchliligi. Har test turi o'z narxi bilan keladi va bu narxni oldindan bilish kerak.

## Asosiy g'oya

### Test piramidasi: nima ko'p, nima kam

Amaliy test piramidasi (Fowler saytidagi maqola) tavsiyasi: **ko'p** kichik va tez unit testlar, **ozroq** yirik testlar (integration: baza, fayl tizimi, boshqa servis bilan ishlash) va **juda kam** yuqori darajadagi end-to-end testlar. Sabab narx: integration testlar baza va fayl tizimi bilan ishlagani uchun unit testlardan ancha sekin; e2e testlar esa maqolaga ko'ra ko'p parvarish talab qiladi, sekin ishlaydi va "kutilmagan sabablar bilan yiqilishi" (brauzer xususiyatlari, vaqt, animatsiya, kutilmagan oynalar) bilan mashhur. Teskari shakl (juda ko'p e2e, kam unit) maqolada "muzqaymoq stakani" deb ataladi: sekin va beqaror.

Maqolaning ikki qoidasi CI uchun muhim. Birinchisi: yuqori darajadagi test xato topsa-yu, pastda yiqilgan test bo'lmasa, pastki darajada test yozing. Ikkinchisi: testlarni imkon qadar pastga suring. Ya'ni e2e'ni "hamma narsani tekshirish" uchun emas, bir nechta asosiy foydalanuvchi yo'li uchun saqlang.

### Piramida job tartibiga aylanadi

31-darsdagi fail fast qoidasi bu yerda ishlaydi: arzon va tez tekshiruv oldin, qimmat va sekin keyin. Unit job'i birinchi, `integration` unga `needs`, `e2e` esa integration'ga. Oldingi qavat yiqilsa, keyingisi ishga tushmaydi va pul sarflanmaydi. Oqibat: unit yiqilsa developer javobni soniyalar ichida oladi. Kamchilik: qavatlar ketma-ket bo'lgani uchun to'liq yashil run uzoqroq (kritik yo'l hamma qavat yig'indisi). Agar e2e unit'ga bog'liq bo'lmasa, uni parallel qo'yib vaqt yutish va yiqilishda isrof qilish o'rtasida tanlaysiz: PR'larda ketma-ket tartib odatda to'g'ri.

### Service container: integration test uchun baza

Integration test haqiqiy bazani talab qiladi. GitHub Actions'da job'ga `services:` bo'limi qo'shiladi: har yozuv label (nom) va Docker image. Hujjatdagi qoidalar (Docker service containers):

- **Job konteynerda (`container:`) ishlasa**: job va service'lar bitta user-defined bridge tarmog'ida bo'ladi. Service hostname'i label nomiga avtomatik teng (`postgres`), port mapping kerak emas, barcha portlar tarmoq ichida ochiq.
- **Job to'g'ridan-to'g'ri runner'da ishlasa**: service'ga `localhost:<port>` yoki `127.0.0.1:<port>` orqali ulanasiz va `ports` bilan portni host'ga ochishingiz shart. `5432:5432` aniq port beradi; faqat `5432` yozilsa host porti tasodifiy tanlanadi va `job.services.postgres.ports['5432']` kontekstidan o'qiladi.
- Service container'lar Linux runner'da ishlaydi (hujjatda "Linux based operating systems" talabi).
- `options` ga Docker `--health-*` opsiyalarini yozing, aks holda test baza tayyor bo'lmasdan boshlanishi mumkin.

Namuna (hujjat shakli, `ingest-api` uchun moslangan):

```yaml
jobs:
  integration:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_PASSWORD: postgres
        ports:
          - 5432:5432
        options: >-
          --health-cmd "pg_isready -U postgres"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    env:
      DATABASE_URL: postgres://postgres:postgres@localhost:5432/postgres
    steps:
      - uses: actions/checkout@v5
      - run: npm run test:integration
```

Muhim eslatma: laboratoriya modeli `services:` kalitini o'qiydi, lekin konteynerni **ishga tushirmaydi va simulyatsiya qilmaydi**. Quyida ko'rasiz: step'lar va vaqtlar hisoblanadi, ammo bazaga ulanish yoki health check modelda yo'q. Service container xulqi bu yerda faqat hujjat bo'yicha tushuntiriladi.

### Testcontainers: alternativa

`services:` workflow'ga bog'langan: lokal ishga tushirish uchun o'zingiz `docker run` yozasiz. Testcontainers kutubxonasi konteynerni test kodining ichidan ishga tushiradi, shuning uchun lokalda ham, CI'da ham bir xil kod ishlaydi. Node uchun hujjat shakli:

```ts
import { PostgreSqlContainer } from "@testcontainers/postgresql";

const container = await new PostgreSqlContainer("postgres:16").start();
const url = container.getConnectionUri();
// ... test shu url bilan ishlaydi ...
await container.stop();
```

Tanlov: bazani bitta job'ga bog'lab, oddiy sozlash uchun `services:`; har test uchun alohida toza baza, lokal va CI bir xil bo'lishi kerak bo'lsa Testcontainers. Ikkala yo'lda ham ishlaydigan Docker demon kerak (GitHub-hosted Ubuntu runner'da bor).

## Chuqurroq: flaky testlar

### Ta'rif va hajm

Flaky test: kod o'zgarmaganda ba'zan o'tadigan, ba'zan yiqiladigan test. Google Testing Blog (2016) raqamlari: test run'larining 1.5 foizga yaqini flaky natija bergan, testlarning deyarli 16 foizida qandaydir flakiness bo'lgan va o'tishdan yiqilishga o'tishlarning katta qismi (84 foizga yaqini) flaky testlardan kelgan. Ya'ni qizil signalning ko'p qismi haqiqiy regressiya emas. Bu bitta kompaniyaning ma'lumoti, o'zingizning ulushingizni o'lchang.

Sabablar odatda: vaqtga bog'liq kutish (`sleep` o'rniga holatni kutish), testlar orasidagi umumiy holat (baza, fayl, tartib), tashqi servis, tasodifiy ma'lumot, resurs tanqisligi (sekin runner, timeout). E2E testlarda eng ko'p, shuning uchun piramida ularni kam qiladi.

### Nega kichik ehtimol katta suite'da portlaydi

Run faqat **hamma** test o'tsagina yashil. Har test mustaqil `p` ehtimol bilan tasodifiy yiqilsa, run qizil bo'lish ehtimoli `1 - (1 - p)^n`. 5 ta shard va `p = 5%` uchun bu 22.6%: har to'rtinchi run yolg'on qizil. Laboratoriyada buni o'lchaymiz.

### Retry, quarantine, tuzatish

Uchta javob va uchalasining narxi bor:

- **Retry** (qayta ishga tushirish): yolg'on qizilni kamaytiradi, lekin sababni yashiradi, vaqt va pulni oshiradi. Flaky haqiqiy xatoni (masalan race condition) ham yashirishi mumkin.
- **Quarantine** (karantin): flaky testni bloklovchi suite'dan ajratib, alohida (bloklamaydigan) job'da kuzatish. Test yo'qolmaydi, lekin merge'ni to'xtatmaydi. Muddat va egasi bo'lmasa karantin qabristonga aylanadi.
- **Tuzatish**: sababni topish. Buning uchun avval flaky'ni **aniqlash** kerak: aynan mashqdagi `classify`.

Yana bir amaliyot: yiqilgan job'ning log, skrinshot va hisobotlarini artifact qilib saqlash. Status funksiyasi yozilmasa step `success()` shartiga bog'lanadi, shuning uchun yiqilgandan keyin ishlashi kerak bo'lgan step'ga `if: failure()` (yoki `!cancelled()`) yozing, quyidagi laboratoriyada ko'rinadi.

## Misol: laboratoriyada flaky va piramida

Birinchi blok: `npm test` shard'lari (matrix) har biri 5% ehtimol bilan tasodifiy yiqiladi (`flakyFailRate: 0.05`). Har son uchun 400 ta turli `seed` bilan run qilamiz, run qizilmi sanaymiz. Oxirgi ustun: yiqilgan run'ni **bir marta** qayta ishga tushirish (yangi seed).

```ops run
const mk = (n: number) => ops.ci.load(`
on: push
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        shard: [${Array.from({ length: n }, (_, i) => i + 1).join(", ")}]
    steps:
      - run: npm test -- --shard=\${{ matrix.shard }}
`);
const p = 0.05, N = 400;
const red = (wf: any, seed: number) => ops.ci.run(wf, { seed, steps: { "/npm test/": { duration: 30, flakyFailRate: p } } }).conclusion === "failure";
const rows = [1, 5, 20].map((n) => {
  const wf = mk(n);
  let bad = 0, badAfterRetry = 0;
  for (let seed = 1; seed <= N; seed++) {
    if (red(wf, seed)) { bad++; if (red(wf, seed + 10000)) badAfterRetry++; }
  }
  return {
    shard: n,
    nazariy: ((1 - Math.pow(1 - p, n)) * 100).toFixed(1) + "%",
    "o'lchangan": (bad / N * 100).toFixed(1) + "%",
    "1 retry bilan": (badAfterRetry / N * 100).toFixed(1) + "%",
  };
});
ops.table(rows);
```

```text
 shard | nazariy | o'lchangan | 1 retry bilan
-------+---------+------------+---------------
 1     | 5.0%    | 5.8%       | 0.3%
 5     | 22.6%   | 22.5%      | 4.5%
 20    | 64.2%   | 62.3%      | 41.0%
```

Bir shard'da 5%, besh shard'da 22% yolg'on qizil, yigirmatada 60 foizdan ko'p run yolg'on qizil. Nazariy `1 - 0.95^n` ga model yaqin keladi (tasodif tufayli bir necha foiz farq normal). Bir retry qizil run'larni kamaytiradi (besh shard'da 4.5% gacha; yigirmatada esa hali 41%), ammo bu faqat belgini yashiradi: har yiqilgan run ikki marta pul to'laydi, flaky test esa joyida qoladi.

Ikkinchi blok piramida tartibi. Unit, integration (`services:` bilan) va e2e ketma-ket; birinchi navbatda hammasi yashil, keyin integration yiqiladi. Yiqilishda `if: failure()` step'i log'larni artifact qiladi. `setupSeconds: 0` vaqtni sof step davomiyligiga keltiradi.

```ops run
const wf = ops.ci.load(`
on: [push, pull_request]
jobs:
  unit:
    runs-on: ubuntu-latest
    steps:
      - run: npm run test:unit
  integration:
    needs: unit
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_PASSWORD: postgres
        ports:
          - 5432:5432
    env:
      DATABASE_URL: postgres://postgres:postgres@localhost:5432/postgres
    steps:
      - run: npm run test:integration
      - if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: integration-logs
          path: logs/
  e2e:
    needs: integration
    runs-on: ubuntu-latest
    steps:
      - run: npm run test:e2e
`);
const base = { "npm run test:unit": { duration: 25 }, "npm run test:integration": { duration: 70 }, "npm run test:e2e": { duration: 240 } };
const cases: [string, any][] = [
  ["hammasi yashil", base],
  ["integration yiqiladi", { ...base, "npm run test:integration": { duration: 70, exit: 1 } }],
];
for (const [nom, st] of cases) {
  console.log("--", nom);
  const r = ops.ci.run(wf, { steps: st, setupSeconds: 0 });
  r.summary();
  console.log(r.job("integration").steps.filter((s: any) => /test:integration|upload-artifact/.test(s.name)).map((s: any) => `${s.name}: ${s.conclusion}`).join("\n"));
}
```

```text
-- hammasi yashil
JOB             CONCLUSION   QUEUED   DURATION   BILLABLE
✓ unit          success      0s       25s        1m
✓ integration   success      0s       1m10s      2m
✓ e2e           success      0s       4m         4m

Run #1 success   Total duration: 5m35s   Billable time: 7m
Run npm run test:integration: success
Run actions/upload-artifact@v4: skipped
-- integration yiqiladi
JOB             CONCLUSION   QUEUED   DURATION   BILLABLE
✓ unit          success      0s       25s        1m
X integration   failure      0s       1m12s      2m
- e2e           skipped

Run #1 failure   Total duration: 1m37s   Billable time: 3m
Run npm run test:integration: failure
Run actions/upload-artifact@v4: success
```

Yashil run 5 daqiqa 35 soniya (25 + 70 + 240 soniya) va 7 daqiqa billable. Integration yiqilganda `e2e` skipped, run 1 daqiqa 37 soniyada tugaydi va 3 daqiqa billable: 4 daqiqalik e2e ishga tushmadi. `upload-artifact` yashil run'da `skipped`, yiqilganda `success`: `if: failure()` aynan shunday ishlaydi. Yuqoridagi `services:` bu yerda hech narsani o'zgartirmadi, chunki model uni simulyatsiya qilmaydi: bu sizga real run'dagi bazaning tayyorligi haqida hech narsa demaydi, faqat workflow tuzilishi va vaqtlarni tekshiradi.

### Mashq: flaky va broken ajratish

`classify(results)` ni yozing: bir xil commit ustida ham o'tgan, ham yiqilgan test flaky; commit'lar bo'yicha yiqilib keyin tuzalgan test esa flaky emas.

```ops run
type Result = { commit: string; test: string; passed: boolean };
type Kind = "stable" | "broken" | "flaky";

// Google ta'rifi: bir xil kod (commit) ustida ham o'tgan, ham yiqilgan test - flaky.
// Bitta commit ustida faqat yiqilgan (yoki commit'lar bo'yicha yiqilib, keyin tuzalgan) test - broken.
// Hech qachon yiqilmagan test - stable.
function classify(results: Result[]): Record<string, Kind> {
  const out: Record<string, Kind> = {};
  for (const r of results) {
    // TODO: flaky'ni aniqlang (bir commit'da ham passed, ham failed)
    if (out[r.test] !== "broken") out[r.test] = r.passed ? "stable" : "broken";
  }
  return out;
}

const runs: Result[] = [
  { commit: "a1", test: "ingest.parse", passed: true },
  { commit: "a1", test: "ingest.parse", passed: true },
  { commit: "a1", test: "db.connect", passed: false },
  { commit: "a1", test: "db.connect", passed: true },
  { commit: "a2", test: "api.health", passed: false },
  { commit: "a3", test: "api.health", passed: true },
];
console.log(classify(runs));
```

```ops test
const R = (commit: string, test: string, passed: boolean) => ({ commit, test, passed });
check("hech qachon yiqilmagan test stable", () => classify([R("a", "t1", true), R("b", "t1", true)]).t1 === "stable");
check("bir commit'da ham o'tgan, ham yiqilgan test flaky", () => classify([R("a", "t1", false), R("a", "t1", true)]).t1 === "flaky");
check("tartib muhim emas: avval o'tgan, keyin yiqilgan", () => classify([R("a", "t1", true), R("a", "t1", false)]).t1 === "flaky");
check("commit'lar bo'yicha yiqilib tuzalgan test flaky emas, broken", () => classify([R("a", "t1", false), R("b", "t1", true)]).t1 === "broken");
check("har commit'da faqat yiqilgan test broken", () => classify([R("a", "t1", false), R("a", "t1", false), R("b", "t1", false)]).t1 === "broken");
check("boshqa ma'lumot: bir nechta test aralash", () => {
  const k = classify([
    R("x1", "login", true), R("x1", "login", false), R("x2", "login", true),
    R("x1", "export", true), R("x2", "export", true),
    R("x2", "billing", false), R("x3", "billing", true),
    R("x3", "upload", false), R("x3", "upload", false),
  ]);
  return k.login === "flaky" && k.export === "stable" && k.billing === "broken" && k.upload === "broken";
});
```

## Qachon qo'llamaslik kerak

- **Hamma narsani e2e bilan tekshirish.** Har kichik qoida uchun brauzer testi sekin va beqaror suite beradi. Mantiqni unit darajasida tekshiring, e2e'da faqat asosiy yo'llar qolsin.
- **Integration uchun haqiqiy baza kerak bo'lmagan joyda `services:`.** Sof hisob-kitob funksiyasini bazasiz sinash mumkin; service container job'ni sekinlashtiradi (image yuklash, health check).
- **Retry'ni doimiy yechim qilish.** Vaqtinchalik choradan boshqa narsa emas: flaky ro'yxatini yuriting va muddatli tuzatish rejasi bo'lsin.
- **Karantinni jim chiqindixonaga aylantirish.** Egasiz va muddatsiz karantindagi test hech qachon tuzalmaydi va qoplama haqiqatda yo'qoladi.
- **Testcontainers'ni oddiy holatga ortiqcha qo'shish.** Bitta baza va bitta job uchun `services:` yetarli; Testcontainers qo'shimcha bog'liqlik va Docker kirishini talab qiladi.

## Production'da

- Flaky ulushini o'lching: har yiqilgan test uchun shu commit'ning rerun natijasini saqlang va `classify` kabi mantiq bilan ro'yxat tuzing. Eng ko'p yiqiladigan beshta flaky testdan boshlang.
- Piramida tartibini job grafida aks ettiring (`unit` -> `integration` -> `e2e`), lekin PR uchun umumiy vaqt bo'yicha 10 daqiqa maqsadini (31-dars) unutmang: sekin e2e'ni nightly'ga yoki faqat `main` ga ko'chirishni o'ylang.
- Service container uchun `options` da health check yozing va image'ni aniq tag bilan belgilang (`postgres:16`, `latest` emas): aks holda "kecha ishlagan" test o'zgargan image tufayli buziladi.
- Yiqilgan job'larda `if: failure()` (yoki `!cancelled()`) bilan log, hisobot va skrinshotlarni artifact qiling, `retention-days` ni qisqa qo'ying (34-dars).
- Testlarda `sleep` o'rniga holat kuting, umumiy holatni (baza, fayllar) har test uchun toza boshlang, tasodifiy ma'lumotga `seed` bering va yiqilganda seed'ni log'ga chiqaring: flaky'ni qayta ishlab chiqarish uchun bu kerak.

## Xulosa

- Piramida: ko'p tez unit, ozroq integration, juda kam e2e; yuqori darajadagi xatoni pastki darajada test bilan qoplang.
- Piramidani `needs` zanjiriga aylantiring: arzon qavat oldin, qimmat qavat keyin; shunda xato tez topiladi va keraksiz job'lar ishlamaydi.
- Service container: job konteynerda bo'lsa hostname label'ga teng, runner'da bo'lsa `localhost:port` va `ports` mapping; `options` ga health check qo'ying. Modelda `services:` simulyatsiya qilinmaydi, real xulq hujjat bo'yicha.
- Flaky test - bir xil kod ustida natijasi o'zgaradigan test; run qizil bo'lish ehtimoli `1 - (1 - p)^n`, shuning uchun kichik flakiness katta suite'da tez-tez yolg'on qizil beradi.
- Retry belgini yashiradi, quarantine egasi va muddati bilan ishlaydi, haqiqiy yechim aniqlash va tuzatish.
- Yiqilishdan keyingi artifact yuklash `if: failure()` yoki `!cancelled()` talab qiladi.
