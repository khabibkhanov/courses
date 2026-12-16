---
n: 33
slug: workflow-tuzilishi
title: 'Workflow tuzilishi: needs, matrix, concurrency va if'
summary: Workflow'ni boshqaradigan to'rt mexanizm. `needs` job'lar grafi, job output'lari va `needs.<job>.result`; `strategy.matrix` (dekart ko'paytma, `include`/`exclude` qoidalari, `fail-fast`, `max-parallel`, 256 job chegarasi, `fromJSON` bilan dinamik matrix); `concurrency` (group, bitta running va bitta pending, `cancel-in-progress`); `if` va ifodalar (loose tenglik va tur o'zgartirish, katta-kichik harfga befarq satrlar, holat funksiyalari `success`, `failure`, `always`, `cancelled`, kontekstlar qayerda mavjud). Laboratoriyada ifodalar jadvali, fail-fast, concurrency timeline va holat funksiyalari modelda ishga tushiriladi; mashqda matrix yoyish algoritmi yoziladi.
duration: 60
sources:
- id: gha-syntax
  note: jobs.<job_id>.needs, strategy.matrix (include, exclude, 256 job), fail-fast, max-parallel, continue-on-error, concurrency (group, cancel-in-progress), jobs.<job_id>.if (matrix'dan oldin baholanadi)
- id: gha-expressions
  note: Loose tenglik va raqamga o'tkazish jadvali, satrlar katta-kichik harfga befarq, status check funksiyalari (success, always, cancelled, failure), `!` bilan boshlangan if
- id: gha-contexts
  note: Kontekstlar mavjudligi jadvali (jobs.<id>.if, concurrency, runs-on), needs.<job_id>.result va outputs, matrix va strategy kontekstlari
quiz:
- q: 'Matrix: 2 OS x 2 Node versiyasi, `fail-fast` yozilmagan. `windows-latest` + Node 22 yiqildi, qolgan uch job bir daqiqa ishlash o''rniga 22 soniyada `cancelled` bo''ldi. Ularning natijasini ko''rish uchun nima qilish kerak?'
  options:
  - '`strategy.fail-fast: false` yozish: default `true` bo''lib, bitta yiqilish qolgan queued va ishlayotgan matrix job''larini bekor qiladi'
  - '`max-parallel: 1` yozish'
  - '`continue-on-error: true` ni workflow darajasiga qo''yish'
  - '`needs` bilan ketma-ket bog''lash'
  answer: 0
  explain: '`fail-fast` default `true`: matrix''dagi bitta job yiqilsa, hamma ishlayotgan va navbatdagi matrix job''lari bekor qilinadi. Hamma natija kerak bo''lsa `false`. `max-parallel` faqat bir vaqtdagi job sonini cheklaydi, `continue-on-error` esa yiqilgan job''ni workflow natijasiga ta''sir qilmaydigan qiladi, bu boshqa maqsad.'
- q: 'Step: `if: steps.cache.outputs.cache-hit == true` (cache action `cache-hit` output''ini `''true''` satr sifatida beradi). Cache topilgan bo''lsa ham step ishlamaydi. Nega?'
  options:
  - '`==` operatori satr uchun ishlamaydi, `===` kerak'
  - Step output'lari hech qachon `if` ichida ishlatilmaydi
  - 'Satr `''true''` va mantiqiy `true` turlari har xil: ikkalasi raqamga o''tkaziladi, `''true''` ni raqam deb o''qib bo''lmaydi (NaN), `true` esa 1, shuning uchun teng emas. To''g''risi `== ''true''` yoki `!= ''true''`'
  - '`cache-hit` output''i faqat job''ning oxirida to''ldiriladi'
  answer: 2
  explain: 'Hujjat: tur mos kelmasa har ikki tomon raqamga o''tkaziladi; satr faqat to''g''ri JSON raqami bo''lsa raqam bo''ladi, aks holda NaN; `true` esa 1. Shuning uchun `''true'' == true` false. Step output''lari satr, shu sababli satr bilan solishtiring. `===` GitHub ifodalarida yo''q.'
- q: '`concurrency: { group: deploy-main, cancel-in-progress: false }`. 0, 10, 20 va 30-soniyalarda to''rtta push bo''ldi, deploy 60 soniya davom etadi. Nima bo''ladi?'
  options:
  - 'Hammasi navbat bilan bajariladi: 4 ta run ketma-ket'
  - 1-run ishlaydi; 2-run pending, 3-run kelganda 2-run bekor qilinadi; 4-run kelganda 3-run bekor bo'ladi; 1-run tugagach 4-run boshlanadi
  - 1-run darhol bekor qilinadi, 4-run ishlaydi
  - Birinchi ikkitasi ishlaydi, qolganlari bekor qilinadi
  answer: 1
  explain: 'Guruhda bir vaqtda bittagina running va bittagina pending bo''ladi; yangi pending eskisini bekor qiladi (hujjat, standart xulq). `cancel-in-progress: false` bo''lsa running tegilmaydi, shuning uchun deploy yarim yo''lda to''xtamaydi, lekin oraliq run''lar yo''qoladi. Hamma run navbat bilan ishlashi uchun hujjatning yangi tahririda alohida `queue` xossasi bor.'
- q: '`test` yiqilsa ham, oxirida Slack''ka natija yuboradigan `notify` job''i ishlashi kerak. Qaysi variant to''g''ri va xavfsiz?'
  options:
  - '`needs: test` yetarli, job natijadan qat''i nazar ishlaydi'
  - '`continue-on-error: true` ni `test` ga qo''yish: u holda workflow qizil bo''lmaydi va notify ishlaydi'
  - '`if: failure()` faqat notify''ning o''zida, `needs` siz'
  - '`needs: test` va `if: ${{ !cancelled() }}` (yoki `always()`), natija `needs.test.result` dan o''qiladi'
  answer: 3
  explain: '`needs` da job muvaffaqiyatsiz yoki skipped bo''lsa, unga bog''liq job''lar default''da skipped bo''ladi. Ruxsat berish uchun status funksiyasi kerak: hujjat `always()` o''rniga `!cancelled()` ni tavsiya qiladi, chunki `always()` bekor qilingan run''da ham ishlaydi. `continue-on-error` esa muvaffaqiyatsizlikni yashiradi, `failure()` esa `needs` siz natijani bilmaydi.'
- q: '`jobs.test.if: matrix.os == ''linux''` yozildi (matrix `os: [linux, windows]`). Natija: workflow xato yoki job ishlamaydi. Sabab?'
  options:
  - '`jobs.<id>.if` matrix qo''llanishidan oldin baholanadi va `matrix` kontekstiga ega emas: Linux/Windows farqi uchun `include`/`exclude` yoki step darajasidagi `if` ishlatiladi'
  - '`matrix.os` ni `${{ }}` siz yozib bo''lmaydi, ikkala holatda ham ishlaydi'
  - '`if` faqat `env` kontekstini ko''radi'
  - '`os` matrix kaliti uchun zahiralangan nom'
  answer: 0
  explain: 'Hujjat: `jobs.<job_id>.if` shartlari `strategy.matrix` qo''llanishidan oldin baholanadi; kontekstlar jadvalida bu joyda `github`, `needs`, `vars`, `inputs` bor, `matrix` yo''q. `${{ }}` `if` da ixtiyoriy. Matrix qiymatiga qarab kombinatsiyani olib tashlash uchun `exclude`, step''ni o''tkazish uchun step-level `if: matrix.os == ''linux''` ishlatiladi.'
- q: '`matrix: { os: [ubuntu, windows], node: [20, 22], include: [{ os: windows, node: 18 }] }`. Nechta job bo''ladi va nega?'
  options:
  - '4: include mavjud combo''larni to''ldiradi, yangisini qo''shmaydi'
  - '5: `node: 18` asl qiymat ro''yxatida yo''q, include hech bir combo''ga o''zgartirishsiz qo''shila olmagani uchun yangi job bo''ladi'
  - '4: `node: 18` xato sifatida e''tiborsiz qoldiriladi'
  - '6: include har OS uchun alohida qator qo''shadi'
  answer: 1
  explain: '`include` qiymatlari faqat asl matrix qiymatlarini o''zgartirmasa mavjud combo''ga qo''shiladi. `{os: windows, node: 18}` mavjud 4 ta combo''dan hech biriga (node 20 yoki 22 bo''lgani uchun) o''zgartirishsiz qo''shila olmaydi, shuning uchun alohida beshinchi job yaratiladi.'
task:
  title: 'Matrix yoyish: product, exclude va include'
  prompt: |
    `expand(matrix)` funksiyasini yozing: `strategy.matrix` obyektini job konfiguratsiyalari massiviga yoyadi. Qoidalar (GitHub Actions hujjati):

    1. `include` va `exclude` dan boshqa kalitlar o'q: ularning qiymatlar ro'yxatlari dekart ko'paytma beradi.
    2. `exclude`: ro'yxatdagi har obyekt qisman mos kelsa yetarli (uning hamma kaliti combo'da teng bo'lsa combo olib tashlanadi).
    3. `include` (exclude'dan keyin): har obyekt uchun mavjud (o'qlardan hosil bo'lgan) combo'lar ichidan **asl o'q qiymatlarini o'zgartirmaydiganlari** topiladi va include kalitlari ularga qo'shiladi. Hech bir combo mos kelmasa, include obyekti yangi combo bo'ladi. Qo'shilgan (o'q bo'lmagan) kalitlar keyingi include bilan qayta yozilishi mumkin.

    Starter faqat dekart ko'paytmani qaytaradi. Testlar kichik misollar, hujjatdagi fruit/animal misoli va `ops.ci.load(...).expandMatrix` bilan tasodifiy solishtirishni o'z ichiga oladi.
  lang: ts
  starter: |
    type Combo = Record<string, unknown>;
    type Matrix = { include?: Combo[]; exclude?: Combo[]; [axis: string]: unknown };

    // strategy.matrix ni job konfiguratsiyalari ro'yxatiga yoyadi (docs: run-job-variations).
    function expand(matrix: Matrix): Combo[] {
      const { include = [], exclude = [], ...axes } = matrix;
      // 1) o'qlarning dekart ko'paytmasi
      let base: Combo[] = Object.keys(axes).length ? [{}] : [];
      for (const [key, values] of Object.entries(axes)) {
        base = base.flatMap((c) => (values as unknown[]).map((v) => ({ ...c, [key]: v })));
      }
      // TODO 2) exclude: qisman mos kelish yetarli
      // TODO 3) include: mos combo'larga qo'shish yoki yangi combo
      return base;
    }

    const m: Matrix = { os: ["ubuntu", "windows"], node: [20, 22], exclude: [{ os: "windows", node: 20 }], include: [{ node: 22, coverage: true }] };
    console.log(JSON.stringify(expand(m)));
  solution: |
    type Combo = Record<string, unknown>;
    type Matrix = { include?: Combo[]; exclude?: Combo[]; [axis: string]: unknown };

    // strategy.matrix ni job konfiguratsiyalari ro'yxatiga yoyadi (docs: run-job-variations).
    function expand(matrix: Matrix): Combo[] {
      const { include = [], exclude = [], ...axes } = matrix;
      // 1) o'qlarning dekart ko'paytmasi
      let base: Combo[] = Object.keys(axes).length ? [{}] : [];
      for (const [key, values] of Object.entries(axes)) {
        base = base.flatMap((c) => (values as unknown[]).map((v) => ({ ...c, [key]: v })));
      }
      // 2) exclude: qisman mos kelish yetarli
      base = base.filter((c) => !exclude.some((e) => Object.entries(e).every(([k, v]) => c[k] === v)));
      // 3) include: asl o'q qiymatini o'zgartirmasa mos combo'larga qo'shiladi, hech biriga mos kelmasa yangi combo
      const result = base.map((c) => ({ ...c }));
      const added: Combo[] = [];
      for (const inc of include) {
        const hits = base.flatMap((c, i) => (Object.entries(inc).every(([k, v]) => !(k in c) || c[k] === v) ? [i] : []));
        if (hits.length) for (const i of hits) Object.assign(result[i], inc);
        else added.push({ ...inc });
      }
      return [...result, ...added];
    }

    const m: Matrix = { os: ["ubuntu", "windows"], node: [20, 22], exclude: [{ os: "windows", node: 20 }], include: [{ node: 22, coverage: true }] };
    console.log(JSON.stringify(expand(m)));
  solutionNotes: |
    - Ko'paytmani `flatMap` bilan o'q-o'q qurasiz: har yangi o'q har mavjud combo'ni uning qiymatlari soniga ko'paytiradi.
    - `exclude` mos kelishi qisman: exclude obyektidagi har kalit combo'da teng bo'lishi yetarli (obyektdagi kalitlar combo'dagidan kam bo'lishi mumkin).
    - `include` mosligi **asl** combo'lar bo'yicha tekshiriladi, ularga qo'shilgan include kalitlari bo'yicha emas. Shu sababli natijalar nusxasi (`result`) va asl `base` alohida saqlanadi: `{ fruit: banana }` va `{ fruit: banana, animal: cat }` ikki alohida combo bo'lib qoladi.
    - Include'dagi kalit asl combo'da bor bo'lsa va qiymati farq qilsa, o'sha combo mos kelmaydi. Faqat o'q bo'lmagan kalitlar (`color`) har qanday combo'ga mos keladi.
  checklist:
  - O'qlar dekart ko'paytma beradi (kalitlar `include` va `exclude` dan tashqari)
  - '`exclude` qisman mos kelish bilan combo''ni olib tashlaydi'
  - '`include` asl qiymatni o''zgartirmaydigan combo''larga qo''shiladi'
  - Hech bir combo'ga mos kelmagan `include` yangi combo bo'ladi
  - Mosligi asl combo'lar bo'yicha tekshiriladi, qo'shilgan kalitlar bo'yicha emas
---

## Muammo

`ingest-api` workflow'i o'sib bordi. Testlar Node 20, 22 va 24 da, Ubuntu va Windows'da ishlashi kerak: oltita kombinatsiya, qo'lda yozilgan oltita nusxa. Windows + Node 22 yiqilganda boshqa beshta job ham to'xtab qoldi va qaysi biri sog'lom ekanini ko'rib bo'lmadi. Ikkita ketma-ket push `main` ga ikkita deploy ishga tushirdi: ikkalasi bir vaqtda bazaga migratsiya yozmoqchi bo'ldi. `deploy` job'i testlar yiqilganda ham ishga tushdi, chunki `needs` yozilmagan edi. "Fayl o'zgarmagan bo'lsa deploy qilma" sharti esa hech qachon ishlamadi: `if` ichida `true` ga solishtirilgan satr chiqdi.

Bu to'rtta mexanizm bilan hal bo'ladi: `needs` (tartib va ma'lumot), `strategy.matrix` (kombinatsiyalar), `concurrency` (bir vaqtda nechta run) va `if` (shart). Har birining aniq qoidasi bor va intuitiv taxminlar ko'pincha noto'g'ri chiqadi: shu sababli hujjat bo'yicha ko'ramiz va modelda tekshiramiz.

## Asosiy g'oya

### needs: job'lar grafi

Job'lar default'da parallel ishlaydi. `needs` boshqa job'lar **muvaffaqiyatli** tugagandan keyin boshlanishini bildiradi. Hujjat: bog'liq job muvaffaqiyatsiz yoki skipped bo'lsa, unga `needs` qilgan hamma job skipped bo'ladi; zanjirda bu nuqtadan oxirigacha davom etadi. Istisno: job `if` da status funksiyasi (masalan `always()`) ishlatsa, u baribir ishlaydi.

`needs` ma'lumot ham uzatadi. Job `outputs:` e'lon qiladi (step output'idan to'ldiriladi), bog'liq job `needs.<job_id>.outputs.<nom>` bilan o'qiydi. Natija holati `needs.<job_id>.result` da: `success`, `failure`, `cancelled` yoki `skipped`. Bu oxirgi "gate" job'ning asosi: hamma natijani yig'ib, bitta check beradi (36-dars).

### matrix: kombinatsiyalar

`strategy.matrix` har o'qning qiymatlar ro'yxatidan dekart ko'paytma hosil qiladi: `os: [ubuntu-latest, windows-latest]` va `node: [20, 22, 24]` oltita job beradi. Job nomiga qiymatlar qo'shiladi: `test (ubuntu-latest, 20)`. Qiymatlarga `matrix.node` kontekstidan murojaat qilinadi, `runs-on` ham undan foydalanishi mumkin. Boshqaruv kalitlari:

- `exclude` - kombinatsiyani olib tashlaydi; qisman mos kelish yetarli.
- `include` - kombinatsiya qo'shadi yoki mavjudiga qo'shimcha kalitlar beradi (chuqurroq bo'limda aniq qoida).
- `fail-fast` (default `true`) - matrix'dagi bitta job yiqilsa, qolgan ishlayotgan va navbatdagi matrix job'lari bekor qilinadi.
- `max-parallel` - bir vaqtda ishlaydigan job soni chegarasi (default'da runner'lar imkon qadar parallel).
- Bitta workflow run'da matrix ko'pi bilan 256 job yaratadi (hujjat chegarasi).

Job-level `continue-on-error: true` bitta job'ning yiqilishi run'ni yiqitmasligi uchun; ko'pincha matrix'ning "tajriba" qatori (yangi Node versiyasi) uchun. Matrix qiymatlari oldindan ma'lum bo'lmasa, avvalgi job `fromJSON` uchun JSON satr chiqaradi:

```yaml
jobs:
  plan:
    runs-on: ubuntu-latest
    outputs:
      services: ${{ steps.pick.outputs.services }}
    steps:
      - id: pick
        run: echo 'services=["ingest-api","worker","dashboard"]' >> "$GITHUB_OUTPUT"
  test:
    needs: plan
    strategy:
      matrix:
        service: ${{ fromJSON(needs.plan.outputs.services) }}
    runs-on: ubuntu-latest
    steps:
      - run: npm test --workspace ${{ matrix.service }}
```

Bu monorepo'da o'zgargan paketlar bo'yicha dinamik matrix qurishning asosi (42-dars).

### concurrency: bir vaqtda nechta run

`concurrency.group` - istalgan satr yoki ifoda. Bir guruhda bir vaqtda ko'pi bilan bitta running bo'ladi. Hujjatning standart xulqi: yangi run kelganda guruhda running bo'lsa, u `pending` bo'ladi; guruhda allaqachon pending bo'lsa, eskisi bekor qilinadi va yangisi uning o'rniga turadi. `cancel-in-progress: true` bo'lsa, running ham bekor qilinadi. Guruh nomi katta-kichik harfga befarq. Workflow darajasida ifodada faqat `github`, `inputs` va `vars` kontekstlari ishlaydi; job darajasida `needs`, `strategy`, `matrix` ham qo'shiladi.

Ikkita odatiy naqsh. CI uchun: `group: ${{ github.workflow }}-${{ github.ref }}` va `cancel-in-progress: true`: bir PR'ga ketma-ket push'larda eskilarining natijasi keraksiz, ularni bekor qilish pulni tejaydi. Deploy uchun: `cancel-in-progress: false`, chunki yarim yo'lda to'xtatilgan deploy yarim yangilangan production qoldiradi.

## Chuqurroq: ifodalar va if

### Tur o'zgartirish va tenglik

Ifodalarda `==` loose tenglik. Hujjat qoidasi: turlar mos kelmasa, ikkala tomon raqamga o'tkaziladi: `null` 0, `true` 1, `false` 0, bo'sh satr 0, satr to'g'ri JSON raqami bo'lsa shu raqam, aks holda NaN, massiv va obyekt NaN. NaN bilan har qanday taqqoslash false. Satr bilan satr solishtirilsa katta-kichik harf e'tiborga olinmaydi (`'ABC' == 'abc'` true). Obyektlar faqat bitta nusxa bo'lsa teng. Step output'lari doim **satr**: `steps.x.outputs.cache-hit == true` hech qachon true bo'lmaydi (`'true'` raqamga NaN, `true` esa 1), to'g'ri yozuv `== 'true'`. Raqamli taqqoslash kerak bo'lsa `fromJSON()` bilan o'giring.

`&&` va `||` qiymat qaytaradi, ya'ni `cond && 'a' || 'b'` uchlik operator vazifasini bajaradi, lekin `'a'` falsy bo'lsa (bo'sh satr, 0) har doim `'b'` chiqadi. Falsy qiymatlar: `false`, `0`, `-0`, `""`, `''`, `null`.

### if, status funksiyalari va kontekstlar

`if` ichida `${{ }}` ixtiyoriy, **faqat** ifoda `!` bilan boshlansa shart: `!` YAML'da zahiralangan belgi, shuning uchun `if: ${{ !cancelled() }}`. Agar `if` da status funksiyasi bo'lmasa, avtomatik `success()` qo'shiladi: oldingi step yoki `needs` job'lari muvaffaqiyatli bo'lsagina ishlaydi. Funksiyalar: `success()`, `failure()`, `cancelled()`, `always()`. Hujjat `always()` dan ehtiyot bo'lishni aytadi (kritik xato, masalan kodni olish muvaffaqiyatsiz bo'lganda ham ishlab, run osilib qolishi mumkin) va "bekor qilinmagan bo'lsa" ma'nosida `!cancelled()` ni tavsiya qiladi. Yiqilgandan keyin ishlashi kerak step'da `failure()` ni yozing: u `success()` ning avtomatik qo'shilishini bekor qiladi.

Kontekstlar har joyda ham mavjud emas. Hujjat jadvali: `jobs.<id>.if` da `github`, `needs`, `vars`, `inputs`; step `if` da qo'shimcha `matrix`, `strategy`, `job`, `runner`, `env`, `steps`; `runs-on` da `matrix` mavjud. `secrets` esa `if` da umuman yo'q (shuning uchun `if: secrets.X != ''` ishlamaydi, 37-darsda aylanma yo'l). Muhim oqibat: `jobs.<id>.if` matrix qo'llanishidan **oldin** baholanadi, shu sababli job-level `if` ichida `matrix.os` ishlatib bo'lmaydi.

### include qoidasi

`include` exclude'dan keyin qo'llanadi (shuning uchun u exclude qilingan kombinatsiyani qaytarishi ham mumkin). Har include obyekti uchun: asl o'qlardan hosil bo'lgan combo'lar orasidan **asl qiymatni o'zgartirmaydiganlari** topiladi va obyekt kalitlari ularga qo'shiladi; qo'shilgan kalitlar keyingi include bilan qayta yoziladi, asl o'q qiymatlari esa yo'q. Hech bir combo mos kelmasa, obyekt yangi job bo'ladi. Mosligi doim **asl** combo'lar bo'yicha tekshiriladi, shuning uchun `{ fruit: banana }` va `{ fruit: banana, animal: cat }` ikki alohida job. Bu qoidani mashqda yozasiz.

## Misol: laboratoriyada to'rt mexanizm

Birinchi blok ifodalarning aniq natijalarini ko'rsatadi. Kontekstda ikkita commit, `matrix.node = 22` va `main` branch bor. `ops.ci.expr` hujjat qoidalari bo'yicha yozilgan o'quv modeli.

```ops run
const ctx = { github: { ref: "refs/heads/main", event: { commits: [{ message: "fix: retry" }, { message: "feat: batch" }] } }, matrix: { node: 22 } };
const exprs = [
  "'' == 0", "null == 0", "'abc' == 0", "'ABC' == 'abc'", "1e3 == '1000'",
  "matrix.node == 22 && 'yes' || 'no'", "github.ref == 'refs/heads/main' && 'deploy' || 'skip'",
  "contains(github.event.commits.*.message, 'FEAT: BATCH')", "startsWith(github.ref, 'refs/heads/')",
  "format('node-{0}-{1}', matrix.node, 'linux')", "!cancelled()",
];
ops.table(exprs.map((e) => ({ ifoda: e, natija: JSON.stringify(ops.ci.expr(e, ctx)) })));
```

```text
 ifoda                                                   | natija
---------------------------------------------------------+-----------------
 '' == 0                                                 | true
 null == 0                                               | true
 'abc' == 0                                              | false
 'ABC' == 'abc'                                          | true
 1e3 == '1000'                                           | true
 matrix.node == 22 && 'yes' || 'no'                      | "yes"
 github.ref == 'refs/heads/main' && 'deploy' || 'skip'   | "deploy"
 contains(github.event.commits.*.message, 'FEAT: BATCH') | true
 startsWith(github.ref, 'refs/heads/')                   | true
 format('node-{0}-{1}', matrix.node, 'linux')            | "node-22-linux"
 !cancelled()                                            | true
```

`'' == 0` va `null == 0` true: ikkalasi 0 ga o'tdi. `'abc' == 0` false: `'abc'` NaN. `1e3 == '1000'` true: satr JSON raqami sifatida o'qildi. `github.event.commits.*.message` - obyektlar filtri (`*`): commit xabarlari massivi, `contains` esa katta-kichik harfga befarq. `cond && 'a' || 'b'` uchlik vazifasini bajaradi.

Ikkinchi blok `fail-fast` ni solishtiradi: Windows + Node 22 qasddan yiqiladi (20 soniyadan keyin `exit 1`), qolgan job'lar 60 soniya ishlaydi.

```ops run
const wf = (failFast: boolean) => ops.ci.load(`
on: push
jobs:
  test:
    runs-on: \${{ matrix.os }}
    strategy:
      fail-fast: ${failFast}
      matrix:
        os: [ubuntu-latest, windows-latest]
        node: [20, 22]
    steps:
      - run: npm test
  build:
    needs: test
    runs-on: ubuntu-latest
    steps: [{ run: npm run build }]
`);
const steps = {
  "npm test": (c: any) => (c.matrix.os === "windows-latest" && c.matrix.node === 22 ? { duration: 20, exit: 1 } : { duration: 60 }),
  "npm run build": { duration: 30 },
};
for (const ff of [true, false]) {
  console.log("fail-fast:", ff);
  ops.ci.run(wf(ff), { steps }).summary();
}
```

```text
fail-fast: true
JOB                           CONCLUSION   QUEUED   DURATION   BILLABLE
⊘ test (ubuntu-latest, 20)    cancelled    0s       22s        1m
⊘ test (ubuntu-latest, 22)    cancelled    0s       22s        1m
⊘ test (windows-latest, 20)   cancelled    0s       22s        1m
X test (windows-latest, 22)   failure      0s       22s        1m
- build                       skipped

Run #1 failure   Total duration: 22s   Billable time: 4m
fail-fast: false
JOB                           CONCLUSION   QUEUED   DURATION   BILLABLE
✓ test (ubuntu-latest, 20)    success      0s       1m2s       2m
✓ test (ubuntu-latest, 22)    success      0s       1m2s       2m
✓ test (windows-latest, 20)   success      0s       1m2s       2m
X test (windows-latest, 22)   failure      0s       22s        1m
- build                       skipped

Run #1 failure   Total duration: 1m2s   Billable time: 7m
```

`fail-fast: true` da qolgan uchta job 22-soniyada `cancelled` bo'ldi: run 22 soniya, lekin sog'lom kombinatsiyalar haqida ma'lumot yo'q. `fail-fast: false` da ular to'liq ishladi (1 daqiqa 2 soniya), natijada "faqat Windows + 22 yiqiladi" aniq ko'rindi, lekin billable vaqt 4 dan 7 daqiqaga oshdi. `build` ikkala holatda skipped: `needs: test` yiqilgan matrix job tufayli. Tanlov: PR'larda `fail-fast: true` pulni tejaydi, nightly yoki release'dan oldin `false` to'liq rasm beradi.

Uchinchi blok concurrency: to'rtta push 0, 10, 20 va 30-soniyalarda, deploy 60 soniya. Avval `cancel-in-progress: false`, keyin `true`.

```ops run
const mk = (cancel: boolean) => ops.ci.load(`
on: push
concurrency: { group: "deploy-\${{ github.ref }}", cancel-in-progress: ${cancel} }
jobs:
  deploy: { runs-on: ubuntu-latest, steps: [{ run: ./deploy.sh }] }
`);
const events = [{ at: 0 }, { at: 10 }, { at: 20 }, { at: 30 }];
const steps = { "./deploy.sh": { duration: 60 } };
for (const cancel of [false, true]) {
  console.log("cancel-in-progress:", cancel);
  ops.ci.simulate(events, mk(cancel), { steps }).print();
}
```

```text
cancel-in-progress: false
RUN   EVENT                  CREATED   STARTED   ENDED   CONCLUSION   TIMELINE                                               NOTE
#1    push refs/heads/main   0s        0s        62s     success      |█████████████████████████                         |
#2    push refs/heads/main   10s       -         20s     cancelled    |    ~~~~/                                         |   Canceling since a higher priority waiting request for 'deploy-refs/heads/main' exists
#3    push refs/heads/main   20s       -         30s     cancelled    |        ~~~~/                                     |   Canceling since a higher priority waiting request for 'deploy-refs/heads/main' exists
#4    push refs/heads/main   30s       62s       124s    success      |            ~~~~~~~~~~~~~█████████████████████████|
cancel-in-progress: true
RUN   EVENT                  CREATED   STARTED   ENDED   CONCLUSION   TIMELINE                                               NOTE
#1    push refs/heads/main   0s        0s        10s     cancelled    |/////                                             |   Canceling since a higher priority waiting request for 'deploy-refs/heads/main' exists
#2    push refs/heads/main   10s       10s       20s     cancelled    |     //////                                       |   Canceling since a higher priority waiting request for 'deploy-refs/heads/main' exists
#3    push refs/heads/main   20s       20s       30s     cancelled    |           /////                                  |   Canceling since a higher priority waiting request for 'deploy-refs/heads/main' exists
#4    push refs/heads/main   30s       30s       92s     success      |                ██████████████████████████████████|
```

`false` da run #1 to'liq 62 soniya ishlaydi. #2 pending bo'ladi, 20-soniyada #3 kelib uni bekor qiladi, 30-soniyada #4 #3 ni bekor qiladi va #1 tugagach (62-soniya) ishga tushadi. Oraliq ikkita commit hech qachon deploy qilinmadi, lekin oxirgisi qilindi: bu deploy uchun aynan kerak xulq (oxirgi holat g'olib), shu bilan birga deploy yarim yo'lda uzilmaydi. `true` da har yangi push ishlayotgan run'ni darhol bekor qiladi: #1, #2, #3 qisqa muddatdan keyin `cancelled`, faqat #4 yakunlanadi. CI uchun mos, deploy uchun xavfli.

To'rtinchi blok `if` va holat funksiyalari. `test` yiqiladi, uning ichida `failure()` step'i log yig'adi va `always()` step'i baribir ishlaydi; `build` skipped; `report` esa `if: always()` bilan ishlab, natijalarni `needs.*.result` dan o'qiydi.

```ops run
const wf = ops.ci.load(`
on: push
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: npm test
      - if: failure()
        run: ./collect-logs.sh
      - if: always()
        run: echo "step tugadi"
  build:
    needs: test
    runs-on: ubuntu-latest
    steps: [{ run: npm run build }]
  report:
    needs: [test, build]
    if: always()
    runs-on: ubuntu-latest
    steps:
      - run: echo "test=\${{ needs.test.result }} build=\${{ needs.build.result }}"
`);
const r = ops.ci.run(wf, { steps: { "npm test": { duration: 40, exit: 1 }, "npm run build": { duration: 30 } } });
r.summary();
console.log(r.job("test").steps.map((s: any) => `${s.name}: ${s.conclusion}`).join("\n"));
console.log(r.job("report").steps.find((s: any) => s.name.startsWith("Run echo")).log.join("\n"));
```

```text
JOB        CONCLUSION   QUEUED   DURATION   BILLABLE
X test     failure      0s       44s        1m
- build    skipped
✓ report   success      0s       3s         1m

Run #1 failure   Total duration: 47s   Billable time: 2m
Set up job: success
Run npm test: failure
Run ./collect-logs.sh: success
Run echo "step tugadi": success
Complete job: success
##[group]Run echo "test=failure build=skipped"
echo "test=failure build=skipped"
shell: /usr/bin/bash -e {0}
##[endgroup]
```

`npm test` yiqildi, undan keyingi `failure()` step'i ishladi, `always()` step'i ham. `build` skipped (`needs: test` muvaffaqiyatsiz), `report` esa `always()` tufayli ishladi va `test=failure build=skipped` chop etdi. Butun run baribir `failure`: yiqilgan job'ni boshqa job'ning muvaffaqiyati yashirmaydi.

### Mashq: matrix yoyish

Endi `include` va `exclude` qoidalarini o'zingiz yozing. Starter faqat dekart ko'paytmani qaytaradi; hujjatdagi fruit/animal misoli va tasodifiy matritsalar uchun testlar `ops.ci` natijasi bilan solishtiriladi.

```ops run
type Combo = Record<string, unknown>;
type Matrix = { include?: Combo[]; exclude?: Combo[]; [axis: string]: unknown };

// strategy.matrix ni job konfiguratsiyalari ro'yxatiga yoyadi (docs: run-job-variations).
function expand(matrix: Matrix): Combo[] {
  const { include = [], exclude = [], ...axes } = matrix;
  // 1) o'qlarning dekart ko'paytmasi
  let base: Combo[] = Object.keys(axes).length ? [{}] : [];
  for (const [key, values] of Object.entries(axes)) {
    base = base.flatMap((c) => (values as unknown[]).map((v) => ({ ...c, [key]: v })));
  }
  // TODO 2) exclude: qisman mos kelish yetarli
  // TODO 3) include: mos combo'larga qo'shish yoki yangi combo
  return base;
}

const m: Matrix = { os: ["ubuntu", "windows"], node: [20, 22], exclude: [{ os: "windows", node: 20 }], include: [{ node: 22, coverage: true }] };
console.log(JSON.stringify(expand(m)));
```

```ops test
const key = (xs: Combo[]) => xs.map((c) => JSON.stringify(Object.fromEntries(Object.entries(c).sort()))).sort().join("|");
check("2x2 matritsa 4 ta combo beradi", () => expand({ os: ["a", "b"], node: [20, 22] }).length === 4);
check("exclude qisman mos kelish bilan: node 20 ikkala OS'dan ham chiqadi", () => expand({ os: ["a", "b"], node: [20, 22], exclude: [{ node: 20 }] }).length === 2);
check("include o'qlarga tegmasa hamma combo'ga qo'shiladi", () => expand({ os: ["a", "b"], include: [{ color: "green" }] }).every((c) => c.color === "green"));
check("include faqat mos combo'larga qo'shiladi, mos kelmasa yangi combo bo'ladi", () => {
  const r = expand({ os: ["a", "b"], node: [20], include: [{ os: "a", extra: 1 }, { os: "z", node: 18 }] });
  return r.length === 3 && r.find((c) => c.os === "a")!.extra === 1 && r.find((c) => c.os === "b")!.extra === undefined && r.some((c) => c.os === "z" && c.node === 18);
});
check("hujjatdagi fruit/animal misoli", () => {
  const r = expand({ fruit: ["apple", "pear"], animal: ["cat", "dog"], include: [{ color: "green" }, { color: "pink", animal: "cat" }, { fruit: "apple", shape: "circle" }, { fruit: "banana" }, { fruit: "banana", animal: "cat" }] });
  return key(r) === key([
    { fruit: "apple", animal: "cat", color: "pink", shape: "circle" }, { fruit: "apple", animal: "dog", color: "green", shape: "circle" },
    { fruit: "pear", animal: "cat", color: "pink" }, { fruit: "pear", animal: "dog", color: "green" }, { fruit: "banana" }, { fruit: "banana", animal: "cat" }]);
});
check("tasodifiy matritsalar ops.ci.load(...).expandMatrix bilan mos", () => {
  const rnd = ops.prng(9);
  for (let i = 0; i < 40; i++) {
    const m: Matrix = { os: ["linux", "win"].slice(0, 1 + Math.floor(rnd() * 2)), node: [20, 22, 24].slice(0, 1 + Math.floor(rnd() * 3)) };
    if (rnd() < 0.5) m.exclude = [rnd() < 0.5 ? { node: 22 } : { os: "win", node: 20 }];
    if (rnd() < 0.8) m.include = [rnd() < 0.5 ? { os: "linux", coverage: true } : { node: 18, exp: true }];
    const yml = "on: push\njobs:\n  j:\n    runs-on: x\n    strategy:\n      matrix: " + JSON.stringify(m) + "\n    steps: [{ run: a }]\n";
    if (key(expand(m)) !== key(ops.ci.load(yml).expandMatrix("j"))) return false;
  }
  return true;
});
```

## Qachon qo'llamaslik kerak

- **Matrix portlashi.** To'rt o'q ikkitadan qiymat bilan 16 job, har biri o'z runner'ida va o'z `npm ci` ida. Har kombinatsiya haqiqatan kerakmi? Ko'pincha LTS versiyalar va bitta ikkinchi OS yetarli; qolganini nightly workflow'ga o'tkazing.
- **`cancel-in-progress: true` deploy yoki migratsiyada.** Run yarim yo'lda uzilishi mumkin: baza migratsiyasi yarim bajarilgan, Kubernetes'da rollout to'xtagan. Deploy guruhida `false` qoldiring va deploy skriptini idempotent qiling (41-dars).
- **`continue-on-error` bilan yiqilishni yashirish.** Job yashil, ammo muammo ko'rinmaydi. Faqat haqiqatan "tajribaviy" kombinatsiya uchun ishlating va uni alohida kuzating.
- **`always()` hamma joyda.** U bekor qilingan run'da ham ishlaydi; `!cancelled()` odatda to'g'ri tanlov, `failure()` esa faqat yiqilish bo'lganda kerak bo'lgan tozalash yoki xabar uchun.
- **Uzun `needs` zanjiri.** Hamma job'ni ketma-ket bog'lash parallelizmni yo'qotadi (31-darsdagi kritik yo'l). Faqat haqiqiy bog'liqliklarni yozing.

## Production'da

- Matrix'ni haqiqiy qo'llab-quvvatlanadigan versiyalar bilan cheklang va job nomlari barqaror bo'lsin: required check'lar nom bo'yicha bog'lanadi, nom o'zgarsa check yo'qoladi (36-dars).
- Oxirgi "gate" job yozing: `needs` ga hamma job'ni yozing, `if: ${{ !cancelled() }}` qo'ying va `needs.*.result` ichida `failure` yoki `cancelled` bo'lsa yiqiling. Branch protection'da faqat shu job'ni required qiling: matrix o'zgarsa qoida o'zgarmaydi.
- Concurrency guruhini aniq nomlang: `${{ github.workflow }}-${{ github.ref }}`; PR bo'lmagan event'larda `github.head_ref` bo'sh, shuning uchun `github.head_ref || github.run_id` kabi zahira qiymat bering. Guruh nomlari workflow'lar orasida to'qnashmasin: aks holda boshqa workflow'ning run'i bekor qilinadi.
- Billable vaqtni kuzating: `fail-fast`, `max-parallel` va `timeout-minutes` xarajatni boshqaradi. Hujjatga ko'ra job default'da 360 daqiqagacha ishlaydi: har job'ga real vaqtdan biroz katta `timeout-minutes` yozing.
- Murakkab `if` ifodalarini kichik, nomlangan qismlarga bo'ling (job output'lari yoki oldingi step'dagi `outputs`), chunki ifoda xatolari jim `false` bo'lib chiqadi.

## Xulosa

- `needs` job'lar grafini beradi: yiqilgan yoki skipped job'ga bog'liq hamma job skipped bo'ladi, `always()` yoki `!cancelled()` bundan istisno. Ma'lumot `outputs` va `needs.<id>.result` orqali o'tadi.
- `matrix` dekart ko'paytma beradi; `exclude` qisman mos kelish bilan olib tashlaydi, `include` asl qiymatni o'zgartirmasa qo'shadi, bo'lmasa yangi job; `fail-fast` default `true`, chegara 256 job.
- `concurrency` bitta running va bitta pending ruxsat beradi; yangi pending eskisini bekor qiladi. CI'da `cancel-in-progress: true`, deploy'da `false`.
- Ifodalar loose tenglik va raqamga o'tkazish bilan ishlaydi, satrlar katta-kichik harfga befarq, step output'lari doim satr (`== 'true'`).
- `jobs.<id>.if` matrix'dan oldin baholanadi va `matrix`, `secrets` kontekstiga ega emas; status funksiyasi yozilmasa `success()` avtomatik qo'shiladi.
