---
n: 42
slug: tez-pipeline
title: "Tez pipeline: path filter, monorepo, remote cache va self-hosted runner"
summary: "Sekin pipeline'ni tezlashtirishning to'rt yo'li: keraksiz ishni bajarmaslik (`paths` va `paths-ignore`, two-dot va three-dot diff, bir necha cheklov), bajarilgan ishni qayta bajarmaslik (monorepo task cache: global va paket hash'i, `--affected`, remote cache va `TURBO_TOKEN`), parallel ishlatish (runner sig'imi va navbat) va kuchliroq mashina (self-hosted runner, ephemeral va JIT). Muhim tuzoq: path filter sabab o'tkazib yuborilgan workflow required check'ni Pending qoldiradi va merge to'xtaydi. Real tajribada: `git diff` ikki va uch nuqta, Turborepo 2.11 lokal remote-cache serveri bilan ikki mashinada hit/miss, `--affected`. Laboratoriyada `paths` filtrlari, hash modeli va runner sig'imi; mashqda o'zgargan fayllardan ta'sirlangan paketlarni topish."
duration: 65
sources:
  - id: gha-syntax
    note: "`on.push.paths` va `paths-ignore`, `!` bilan istisno va tartib, `paths` bilan `paths-ignore` ni aralashtirib bo'lmasligi, tag'larda tekshirilmasligi, two-dot va three-dot diff, cheklovlar (1000 commit, diff timeout, 3000 fayl)"
  - id: turborepo-cache
    note: "Lokal kesh bitta mashinada; remote cache umumiy kesh, `TURBO_TOKEN`, `TURBO_TEAM`, artifact imzosi (HMAC-SHA256), log'lar ham artifact, o'zi hosting qilish API'si"
  - id: gha-self-hosted
    note: "Self-hosted runner: o'zingiz boshqarasiz va yangilaysiz, har job uchun toza nusxa shart emas, repository, organization va enterprise darajasi; xavfsizlik chegaralari"
quiz:
  - q: "`api.yml` workflow'i `on.pull_request.paths: [apps/api/**]` bilan sozlangan va uning `test` job'i branch protection'da required check. Faqat `docs/guide.md` o'zgargan PR ochildi. Nima bo'ladi?"
    options:
      - "Check muvaffaqiyatli deb hisoblanadi (`skipped`), PR merge qilinadi"
      - "Workflow ishga tushmaydi, check `Pending` qoladi va required check bo'lgani uchun PR merge bo'lmaydi"
      - "Workflow baribir ishga tushadi, chunki PR'da path filter qo'llanmaydi"
      - "GitHub path filter'ni avtomatik o'chirib qo'yadi"
    answer: 1
    explain: "GitHub hujjatiga ko'ra path, branch yoki commit message filtri sabab o'tkazib yuborilgan workflow'ning check'lari 'Pending' holatida qoladi va merge'ni bloklaydi; tavsiya: o'tkazib yuborilishi mumkin workflow'larni required qilmaslik. Odatiy yechim: har doim ishlaydigan bitta 'gate' job (`if: always()`) required bo'ladi va o'zgarish tahlili job ichida bajariladi."
  - q: "Feature branch `main` dan ajralgandan keyin `main`ga boshqa kishi `apps/api` ni o'zgartirdi. Siz faqat `docs/guide.md` ni o'zgartirdingiz. `paths: [apps/api/**]` bilan PR workflow'i ishga tushadimi?"
    options:
      - "Ha: PR'ning o'zgargan fayllari ikki nuqtali diff bilan hisoblanadi va `apps/api` ham chiqadi"
      - "Ha: hamma PR'larda workflow ishga tushadi"
      - "Yo'q: `main`dagi o'zgarishlar hisobga olinmaydi, lekin `docs/guide.md` baribir `apps/api/**` ga mos keladi"
      - "Yo'q: PR uchun three-dot diff ishlatiladi, ya'ni faqat topic branch'ning o'z o'zgarishlari (`docs/guide.md`) olinadi va `apps/api/**` ga mos kelmaydi"
    answer: 3
    explain: "Hujjatga ko'ra pull request'da three-dot diff: topic branch'ning oxirgi holati bilan base bilan oxirgi sinxronlangan commit orasidagi farq. Real tajribada `git diff --name-only main...feature` faqat `docs/guide.md` ni berdi, ikki nuqtali `main..feature` esa `apps/api/a.ts` ni ham ko'rsatdi."
  - q: "Turborepo monorepo'da `docs/README.md` (workspace paketi emas) o'zgardi, keyin ildizdagi `package-lock.json` o'zgardi. Cache'ga ta'siri qanday?"
    options:
      - "Docs o'zgarishi hech bir task hash'ini o'zgartirmaydi (hammasi cache hit); lockfile o'zgarishi esa global hash'ga kiradi va u ta'sir qilgan hamma task miss bo'ladi"
      - "Ikkalasi ham hamma task'ni miss qiladi"
      - "Ikkalasi ham hech narsani o'zgartirmaydi, Turborepo faqat kod fayllarini hash qiladi"
      - "Docs o'zgarishi hamma task'ni miss qiladi, lockfile esa hech narsaga ta'sir qilmaydi"
    answer: 0
    explain: "Real tajribada `docs/README.md` o'zgarganda uchala paket hit bo'ldi. Hujjatga ko'ra global hash'ga ildiz lockfile, `globalDependencies` fayllari, `globalEnv` qiymatlari va task konfiguratsiyasi kiradi: ular o'zgarsa hamma task miss. Paket hash'iga paketning o'z fayllari va bog'liqliklari kiradi."
  - q: "Remote cache'ga yozish tokenini fork'dan kelgan PR job'lariga ham berish nega xavfli?"
    options:
      - "Cache hajmi tez to'lib ketadi, boshqa xavf yo'q"
      - "Token ishlatilishi uchun pul to'lanadi"
      - "Ishonchsiz kod keshga noto'g'ri artifact yozishi mumkin, keyin ishonchli build (masalan `main`) shu hash bo'yicha uni yuklab oladi: kesh zaharlanadi. Yozishni ishonchli tarmoqlarga cheklash va artifact imzosi (HMAC) shuning uchun kerak"
      - "Fork PR hech qachon remote cache'ga ulana olmaydi"
    answer: 2
    explain: "Kesh tarkibi hash bo'yicha ishoniladi: hash mos kelsa artifact qayta bajarilmasdan qo'yiladi. Fork'dan kelgan kod yozuvchi bo'lsa, boshqa job'lar uning artifact'ini olishi mumkin. Turborepo artifact'larni HMAC-SHA256 bilan imzolashni qo'llab-quvvatlaydi; imzoni bilmaydigan yozuvchining artifact'i miss deb hisoblanadi. Token ham, imzo kaliti ham fork PR'larga berilmaydi (37-dars)."
  - q: "Ochiq (public) repository uchun o'zingizning serveringizdagi doimiy self-hosted runner'ni ulashni rejalashtiryapsiz. GitHub xavfsizlik hujjati bo'yicha bu qanday baholanadi?"
    options:
      - "Xavfsiz, chunki runner sizning serveringizda"
      - "Deyarli hech qachon qilinmasligi kerak: har kim PR ochib runner muhitini buzishi mumkin va runner doimiy bo'lsa buzilish saqlanib qoladi"
      - "Faqat Windows runner'lar xavfli"
      - "Xavfsiz, agar runner'ga `GITHUB_TOKEN` berilmasa"
    answer: 1
    explain: "Hujjatga ko'ra self-hosted runner'lar toza vaqtinchalik VM kafolatiga ega emas va ishonchsiz kod tomonidan doimiy buzilishi mumkin, shuning uchun ularni public repository'larda deyarli hech qachon ishlatmaslik kerak. Private repo'da ham fork va PR ochuvchi odam runner muhitiga, secret'lar va `GITHUB_TOKEN` ga yetishi mumkin. Ephemeral va JIT runner'lar xavfni kamaytiradi, lekin yo'q qilmaydi."
  - q: "4 shard'li test matrix'i, har shard 4 daqiqa. GitHub-hosted runner sig'imi 2 ga cheklangan. Sig'im 4 ga oshirilsa nima o'zgaradi?"
    options:
      - "Billable daqiqalar ikki barobar oshadi"
      - "Hech narsa o'zgarmaydi: parallellik runner soniga bog'liq emas"
      - "Billable daqiqalar yarmiga tushadi"
      - "Umumiy davomiylik yarmiga tushadi (navbat yo'qoladi), job'larning o'z davomiyligi va billable daqiqalar yig'indisi o'zgarmaydi"
    answer: 3
    explain: "Modelda sig'im 2 bo'lganda run 484 soniya (ikkinchi juftlik birinchi tugashini kutdi), sig'im 4 da 242 soniya; billable 20 daqiqada o'zgarmadi, chunki to'lov har job'ning ishlagan vaqtidan, navbatda kutish uchun emas. Tezlik parallellik va navbatga, narx esa job'lar yig'indisiga bog'liq."
task:
  title: "O'zgargan fayllardan ta'sirlangan paketlar"
  prompt: |
    `affectedPackages(files, pkgs)` funksiyasini yozing. `files` o'zgargan fayl yo'llari, `pkgs` esa `{ nom: { dir, deps } }` shaklidagi monorepo paketlari (`deps` bu paket bog'liq bo'lgan boshqa paketlar nomlari). Qaytarish: build qilinishi kerak bo'lgan paket nomlari, alifbo tartibida, takrorsiz.

    - Fayl paketga tegishli, agar yo'li `dir` ga teng yoki `dir + "/"` bilan boshlansa. `apps/api-gateway/x.ts` paket `apps/api` ga tegishli emas.
    - O'zgargan paketga to'g'ridan-to'g'ri yoki bilvosita bog'liq paketlar ham ta'sirlanadi (dependents, tranzitiv).
    - Global fayllar (`package-lock.json`, `turbo.json`, `tsconfig.base.json`) o'zgarsa hamma paket ta'sirlanadi.
    - Hech bir paketga va global ro'yxatga tegishli bo'lmagan fayl (masalan `docs/guide.md`) hech narsani ta'sirlamaydi.

    Starter fayl yo'lini oddiy `startsWith(dir)` bilan solishtiradi, bog'liq paketlarni qo'shmaydi va global fayllarni bilmaydi.
  lang: ts
  starter: |
    // Monorepo: o'zgargan fayllardan build qilinishi kerak bo'lgan paketlarni topish.
    //   paket fayli:   yo'l === dir yoki yo'l dir + "/" bilan boshlanadi
    //   bog'liq paketlar (dependents) ham ta'sirlanadi, tranzitiv
    //   global fayllar o'zgarsa hamma paket ta'sirlanadi
    type Pkgs = Record<string, { dir: string; deps: string[] }>;
    const GLOBAL = ["package-lock.json", "turbo.json", "tsconfig.base.json"];

    function affectedPackages(files: string[], pkgs: Pkgs): string[] {
      const hit = new Set<string>();
      // TODO: katalog chegarasi, global fayllar va tranzitiv bog'liq paketlar
      for (const [name, p] of Object.entries(pkgs)) {
        if (files.some((f) => f.startsWith(p.dir))) hit.add(name);
      }
      return [...hit].sort();
    }

    const pkgs: Pkgs = {
      shared: { dir: "packages/shared", deps: [] },
      api: { dir: "apps/api", deps: ["shared"] },
      web: { dir: "apps/web", deps: ["shared"] },
    };
    console.log(affectedPackages(["packages/shared/src/index.ts"], pkgs));
    console.log(affectedPackages(["docs/guide.md"], pkgs));
  solution: |
    // Monorepo: o'zgargan fayllardan build qilinishi kerak bo'lgan paketlarni topish.
    //   paket fayli:   yo'l === dir yoki yo'l dir + "/" bilan boshlanadi
    //   bog'liq paketlar (dependents) ham ta'sirlanadi, tranzitiv
    //   global fayllar o'zgarsa hamma paket ta'sirlanadi
    type Pkgs = Record<string, { dir: string; deps: string[] }>;
    const GLOBAL = ["package-lock.json", "turbo.json", "tsconfig.base.json"];

    function affectedPackages(files: string[], pkgs: Pkgs): string[] {
      const names = Object.keys(pkgs);
      if (files.some((f) => GLOBAL.includes(f))) return [...names].sort();
      const hit = new Set<string>();
      for (const [name, p] of Object.entries(pkgs)) {
        if (files.some((f) => f === p.dir || f.startsWith(p.dir + "/"))) hit.add(name);
      }
      let grew = true;
      while (grew) {
        grew = false;
        for (const name of names) {
          if (!hit.has(name) && pkgs[name].deps.some((d) => hit.has(d))) {
            hit.add(name);
            grew = true;
          }
        }
      }
      return [...hit].sort();
    }

    const pkgs: Pkgs = {
      shared: { dir: "packages/shared", deps: [] },
      api: { dir: "apps/api", deps: ["shared"] },
      web: { dir: "apps/web", deps: ["shared"] },
    };
    console.log(affectedPackages(["packages/shared/src/index.ts"], pkgs));
    console.log(affectedPackages(["docs/guide.md"], pkgs));
  solutionNotes: |
    - Chegarani tekshiring: `startsWith(dir + "/")`, aks holda `apps/api-gateway` noto'g'ri `apps/api` ga tegishli bo'ladi.
    - Dependents'ni to'plam o'zgarmay qolguncha takrorlab toping: har aylanishda o'zgargan paketlarga bog'liq paketlarni qo'shing. Sikl bo'lmasa ham, bu usul tranzitiv bog'liqlikni to'liq qamraydi.
    - Global fayllar ro'yxati (lockfile, ildiz konfiguratsiya) Turborepo'ning global hash g'oyasiga mos: ular hamma task'ning kirishi. Tizimda bu ro'yxat ochiq va tekshirilgan bo'lishi kerak.
    - Natijani tartiblash testlarni barqaror qiladi. Haqiqiy vosita (`turbo run build --affected`) shu mantiqni hash va git tarixi bilan bajaradi.
  checklist:
    - "Fayl-paket moslashuvi katalog chegarasida (`dir` yoki `dir/`)"
    - "Tranzitiv bog'liq paketlar qo'shiladi"
    - "Global fayl o'zgarsa hamma paket qaytadi"
    - "Natija tartiblangan va takrorsiz"
---

## Muammo

Telemetriya platformasi bitta monorepo'ga ko'chdi: `apps/api`, `apps/web`, `packages/shared` va `docs`. CI bitta workflow: lint, typecheck, testlar, image build. Har pull request 28 daqiqa ketadi, hatto README'dagi bitta imlo xatosini tuzatganda ham. Jamoa ikkita noto'g'ri yechimga o'tadi. Birinchisi: `docs` o'zgarganda hammasini o'tkazib yuborish uchun workflow'ga `paths` filtri qo'yiladi. Keyingi hafta docs-only PR merge bo'lmay qoladi: `test` check'i required, workflow esa ishga tushmagani uchun check abadiy "Pending". Ikkinchisi: sekin testlarni "ba'zan" o'tkazib yuborish. Natija: sifat darvozasi (36-dars) ishonchsizlashadi.

Tezlikni to'g'ri oshirish to'rt savolga javob beradi: keraksiz ishni bajarmasak bo'ladimi (filtr), bajarilgan ishni qayta bajarmasak bo'ladimi (kesh), ishni parallel qila olamizmi (runner sig'imi), mashinani kuchaytira olamizmi (self-hosted yoki katta runner)? Har biri o'z narxi va xavfi bilan keladi.

## Asosiy g'oya

### Pipeline vaqti: ish, qayta ish, navbat

Pipeline davomiyligi ish hajmi, qayta bajarilgan ish va kutish (navbat) yig'indisi. Tezlashtirishning to'rt vositasi:

| Vosita | Nimani kamaytiradi | Tuzoq |
|---|---|---|
| Path filtr, changes job | Keraksiz ish | Required check Pending; noto'g'ri filtr ishni o'tkazib yuboradi |
| Task cache (lokal, remote) | Qayta bajarilgan ish | Hash'ga kirmagan kirish (env) noto'g'ri keshga olib keladi |
| Ko'proq runner, shard | Kutish va ketma-ketlik | Narx (billable) o'zgarmaydi yoki oshadi |
| Self-hosted runner | Mashina tezligi va narx | Xavfsizlik va xizmat ko'rsatish |

### Path filtr

`on.push` va `on.pull_request` ichida `paths` (ro'yxat) va `paths-ignore` (faqat istisno) ishlatiladi. GitHub hujjatidagi qoidalar:

- `paths` va `paths-ignore` ni bitta hodisada aralashtirib bo'lmaydi; ham kiritish, ham istisno kerak bo'lsa `paths` ichida `!` ishlating (masalan `!**/*.md`). Naqshlar tartib bilan qo'llanadi: undan keyingi `!` naqsh chiqaradi, keyingi musbat naqsh qaytaradi.
- Naqshlarda `*` va `**` ishlatiladi; `branches` bilan birga berilsa workflow ikkalasi ham bajarilgandagina ishga tushadi.
- Tag push'larida path filtri baholanmaydi.
- O'zgargan fayllar ro'yxati: pull request uchun three-dot diff (topic branch va base bilan oxirgi sinxronlangan commit orasidagi farq), mavjud branch'ga push uchun two-dot diff.
- Cheklovlar: push'da 1000 dan ortiq commit bo'lsa yoki diff vaqt tugasa workflow **har doim** ishlaydi; diff 3000 dan ortiq fayl bersa va filtr mos keladigan fayllar dastlabki 3000 ichida bo'lmasa workflow **ishlamaydi**.

Eng katta tuzoq (hujjatdagi "skipped but required checks" jadvali): path filtri, branch filtri yoki commit message sabab o'tkazib yuborilgan workflow'ning check'lari Pending qoladi va PR'ni bloklaydi. Job darajasidagi `if` bilan o'tkazib yuborilgan job esa "Success" hisoblanadi. Shuning uchun amaliy naqsh: workflow har PR'da ishga tushadi, birinchi `changes` job o'zgargan fayllardan chiqish qiymatlarini yasaydi, qolgan job'lar `if: needs.changes.outputs.api == 'true'` bilan o'tkaziladi va oxirida `if: always()` bilan bitta gate job (`gate`) natijani yig'adi. Faqat `gate` required bo'ladi.

### Monorepo va task cache

CI keshi (34-dars) bog'liqliklarni saqlaydi, task cache esa natijani: agar paketning kirishi (fayllar, bog'liqliklar, env) o'zgarmagan bo'lsa, build qayta bajarilmaydi, artifact va log'lar keshdan tiklanadi. Turborepo har task uchun ikki hash yasaydi: global (ildiz lockfile, `globalDependencies` fayllari, `globalEnv` qiymatlari, task konfiguratsiyasi, behavior-changing flag'lar) va paket hash'i (paketning o'z fayllari, `package.json`, unga ta'sir qiladigan lockfile qismi, ichki bog'liqliklar). Biri o'zgarsa task miss. `turbo run build --affected` esa GitHub Actions muhitidan (masalan `GITHUB_BASE_REF`) base'ni aniqlab faqat o'zgargan paketlar va ularga bog'liqlarni tanlaydi. Hujjat ogohlantiradi: yetarli tarix bo'lmasa (juda sayoz clone) hamma paket o'zgargan hisoblanadi, shuning uchun `actions/checkout` da `fetch-depth: 0` (yoki blobless clone) ishlating.

Lokal kesh faqat bitta mashinada. Yangi CI runner'da u bo'sh, shuning uchun bir xil kirishda ham har run hamma narsani qaytadan bajaradi. Remote cache bu cheklovni olib tashlaydi: hash bo'yicha artifact umumiy serverga yoziladi va boshqa runner'lar, dasturchilar uni yuklaydi. CI'da `TURBO_TOKEN` (Bearer token) va `TURBO_TEAM` muhit o'zgaruvchilari ishlatiladi; o'z serveringizni ham yuritish mumkin, `turbo login --manual`. Hujjatning ikki ogohlantirishi muhim: env o'zgaruvchilarini to'g'ri hash'ga kiriting va log'lar ham artifact ekanini unutmang (konsolga maxfiy narsa chiqarmang).

## Chuqurroq: kesh xavfsizligi, parallellik va self-hosted

### Kesh ishonchi va zaharlanishi

Kesh hash bo'yicha ishonadi: hash mos kelsa kod qayta bajarilmaydi, artifact shunchaki qo'yiladi. Shuning uchun kesh tarkibini kim yozishi build xavfsizligining qismi. Fork'dan kelgan ishonchsiz PR remote cache'ga yozish huquqiga ega bo'lsa, u zararli artifact yozishi va `main` ning build'i shu hash bo'yicha uni yuklab olishi mumkin (cache poisoning, 38-dars bilan bir oila). Himoya: yozish tokenini faqat ishonchli branch'lardagi job'larga berish (fork PR secret olmaydi, 37-dars), PR job'lariga faqat o'qish, va Turborepo artifact imzosi: `remoteCache.signature: true` va `TURBO_REMOTE_CACHE_SIGNATURE_KEY`; hujjatga ko'ra HMAC-SHA256 imzosi tekshiruvdan o'tmagan artifact miss hisoblanadi.

### Runner sig'imi va narx

Job'lar runner'ga navbatga turadi. Sig'im yetmasa (bir vaqtda ishlaydigan job'lar limiti yoki self-hosted runner soni) job'lar kutadi: davomiylik oshadi, ammo to'lov faqat ishlagan vaqtga qarab, har job uchun daqiqaga yuqoriga yaxlitlanadi (modelda ham). Shuning uchun shardlash (matrix) tezlikni oshiradi, narxni esa deyarli o'zgartirmaydi, hatto biroz oshirishi mumkin (har shard o'zining setup vaqtini to'laydi).

### Self-hosted runner

Self-hosted runner o'zingiz boshqaradigan mashina: ko'proq nazorat (apparat, tarmoqdagi ichki xizmatlar), GitHub bilan ishlatish uchun bepul, lekin mashina xarajati va yangilash (OS, dasturlar) sizniki. Runner ilovasining o'zi avtomatik yangilanadi. Har job uchun toza nusxa kafolatlanmaydi. GitHub xavfsizlik hujjatining ogohlantirishlari:

- Self-hosted runner'larni public repository'larda deyarli hech qachon ishlatmang: har kim PR ochib runner muhitini buzishi mumkin.
- Private va internal repo'larda ham fork va PR ochishi mumkin kishilar runner muhitiga, `GITHUB_TOKEN` va secret'larga yetishi mumkin. Environment tasdig'i bu xavfni o'chirmaydi, chunki job izolyatsiyalanmagan muhitda ishlaydi.
- Organization yoki enterprise darajasidagi runner turli repository'lardan job oladi: runner guruhlari bilan chegara qo'ying.
- "Har jobdan keyin mashinani o'chirish" yetarli emas: bir runner faqat bitta job bajarishi kafolatlanmaydi, va command-line argumentlaridagi secret boshqa job'ga ko'rinishi mumkin (`ps`).
- Yaxshiroq: REST API orqali ephemeral just-in-time (JIT) runner'lar, ular ko'pi bilan bitta job bajarib o'chadi. Apparatni qayta ishlatsangiz muhitni toza qilishni avtomatlashtiring.
- Mashinada nima borligini o'ylang: SSH kalitlari, API tokenlari.

Autoscaling'da ham shu g'oya: har job uchun yangi mashina yoki pod, job tugagach u o'chiriladi.

## Misol: real vositalar va laboratoriya

Birinchi navbatda path filtrdagi diff turi. Real git repository: `main` da base commit, `feature` branch'da faqat docs o'zgargan, shundan keyin `main` da `apps/api` ham o'zgargan.

```bash
git switch -q -c feature && echo 2 >> docs/guide.md && git commit -qam "docs: typo"
git switch -q main && echo 2 >> apps/api/a.ts && git commit -qam "api: main'da boshqa o'zgarish"
echo "main...feature (pull_request: three-dot):"; git diff --name-only main...feature
echo "main..feature (two-dot):"; git diff --name-only main..feature
```

```text
main...feature (pull_request: three-dot):
docs/guide.md
main..feature (two-dot):
apps/api/a.ts
docs/guide.md
```

Three-dot faqat topic branch'ning o'z o'zgarishini ko'rsatadi, two-dot esa `main`dagi `apps/api` o'zgarishini ham qo'shadi (u `feature`da yo'q, shuning uchun farq sifatida chiqadi). PR uchun GitHub three-dot'ni ishlatgani uchun `paths: [apps/api/**]` bunday PR'ni ishga tushirmaydi: bu to'g'ri xatti-harakat. Endi task cache. Real Turborepo 2.11.15 (npm orqali o'rnatilgan), uchta paket: `shared`, `api` va `web` (`api` va `web` `shared` ga bog'liq, `build` task'i `^build` ga bog'liq), hamda `docs/README.md` (workspace paketi emas). Remote cache serveri: Turborepo remote cache API'sining ~30 qatorli lokal taqlidi (`127.0.0.1`, xotirada saqlaydi), faqat tajriba uchun; haqiqiy muhitda Vercel yoki o'zingizning serveringiz bo'ladi. Ikki mashina: ikkita alohida clone (`A` va `B`), `TURBO_API`, `TURBO_TOKEN`, `TURBO_TEAM` o'rnatilgan.

```bash
export TURBO_API=http://127.0.0.1:5042 TURBO_TOKEN=l42-token TURBO_TEAM=team_l42
# A mashina: bo'sh keshda
npx turbo run build
# B mashina: yangi clone, npm install, lokal kesh bo'sh
git clone /tmp/A /tmp/B && cd /tmp/B && npm install && npx turbo run build
```

```text
   • Remote caching enabled
@telemetry/shared:build: cache miss, executing 9a2d6c7f23c2f674
@telemetry/api:build: cache miss, executing 4c013745fd582267
@telemetry/web:build: cache miss, executing fb0f7ae03a896f99
 Tasks:    3 successful, 3 total
Cached:    0 cached, 3 total
B mashina:
   • Remote caching enabled
@telemetry/shared:build: cache hit, replaying logs 9a2d6c7f23c2f674
@telemetry/api:build: cache hit, replaying logs 4c013745fd582267
@telemetry/web:build: cache hit, replaying logs fb0f7ae03a896f99
 Tasks:    3 successful, 3 total
Cached:    3 cached, 3 total
  Time:    61ms >>> FULL TURBO
```

Mashina `B` hech narsani build qilmadi: hash'lar `A` bilan bir xil va artifact serverdan keldi. Server jurnalida `A` dan uchta `GET` (404) va uchta `PUT`, `B` dan uchta `GET` (200) ko'rindi, token `Bearer` sarlavhasida keldi. Endi `B` da uch xil o'zgarish: docs, `apps/web` va `packages/shared`.

```text
docs/README.md o'zgardi:      shared HIT, api HIT, web HIT          (Cached: 3 cached, 3 total)
apps/web/src o'zgardi:        shared HIT, api HIT, web MISS         (Cached: 2 cached, 3 total)
packages/shared o'zgardi:     shared MISS, web MISS, api MISS       (Cached: 0 cached, 3 total)
```

`docs` hech bir paketga kirmagani uchun uchala task cache'dan keldi. `web` o'zgarganda faqat `web` qayta build qilindi. `shared` o'zgarganda unga bog'liq `api` va `web` ham miss bo'ldi: bog'liqlik hash orqali tarqaladi. `--affected` shu mantiqni git tarixi bilan qo'llaydi. `GITHUB_ACTIONS=true` va `GITHUB_BASE_REF=main` bilan `turbo run build --affected --dry=json` tanlagan task'lar:

```text
docs o'zgardi:    (bo'sh)
web o'zgardi:     shared#build, web#build
shared o'zgardi:  api#build, shared#build, web#build
```

Docs-only o'zgarishda ro'yxat bo'sh: CI'da bajariladigan task yo'q. `web` o'zgarganda `shared#build` ham ro'yxatda, chunki `web#build` `^build` orqali unga bog'liq (u keshdan keladi). Tajriba tugagach lokal server to'xtatildi va vaqtinchalik papkalar o'chirildi. Endi laboratoriya. Birinchi blok path filtrlarni `ci.matches` bilan tekshiradi: push uchun `paths` (istisno `!**/*.md`) va PR uchun `paths-ignore`.

```ops run
const wf = ops.ci.load(`
name: api
on:
  push:
    branches: [main]
    paths:
      - "apps/api/**"
      - "packages/shared/**"
      - "package-lock.json"
      - ".github/workflows/api.yml"
      - "!**/*.md"
  pull_request:
    paths-ignore:
      - "docs/**"
      - "**/*.md"
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: npm test
`);
const push = (...changed: string[]) => ({ name: "push", ref: "refs/heads/main", changed });
const pr = (...changed: string[]) => ({ name: "pull_request", base: "main", head: "f", changed });
const cases: [string, any][] = [
  ["push: apps/api/src/app.ts", push("apps/api/src/app.ts")],
  ["push: apps/api/README.md", push("apps/api/README.md")],
  ["push: docs/guide.md", push("docs/guide.md")],
  ["push: package-lock.json", push("package-lock.json")],
  ["push: .github/workflows/api.yml", push(".github/workflows/api.yml")],
  ["PR: docs/guide.md", pr("docs/guide.md")],
  ["PR: docs/guide.md, apps/web/x.ts", pr("docs/guide.md", "apps/web/x.ts")],
];
ops.table(cases.map(([n, e]) => { const m = ops.ci.matches(wf, e); return { hodisa: n, "ishga tushadi": m.run ? "ha" : "yo'q", sabab: m.reason }; }));
```

```text
 hodisa                           | ishga tushadi | sabab
----------------------------------+---------------+-----------------------------------------------------------------
 push: apps/api/src/app.ts        | ha            | paths: 'apps/api/src/app.ts' mos keldi
 push: apps/api/README.md         | yo'q          | paths: hech bir o'zgargan fayl (apps/api/README.md) mos kelmadi
 push: docs/guide.md              | yo'q          | paths: hech bir o'zgargan fayl (docs/guide.md) mos kelmadi
 push: package-lock.json          | ha            | paths: 'package-lock.json' mos keldi
 push: .github/workflows/api.yml  | ha            | paths: '.github/workflows/api.yml' mos keldi
 PR: docs/guide.md                | yo'q          | paths-ignore: barcha o'zgargan fayllar e'tiborsiz
 PR: docs/guide.md, apps/web/x.ts | ha            | paths-ignore: 'apps/web/x.ts' e'tiborsiz emas
```

`apps/api/README.md` push'da `paths` ga mos keldi, lekin `!**/*.md` uni chiqardi: tartib muhim. PR'da esa `paths-ignore` faqat hamma o'zgargan fayl istisno bo'lsa o'tkazadi: bitta `apps/web/x.ts` workflow'ni ishga tushiradi. Bu filtr o'tkazib yuborishi mumkin bo'lgan workflow'ni required qilmaslik kerak: yuqorida tushuntirilgan `gate` job naqshi. Ikkinchi blok Turborepo hash modelini soddalashtirilgan ko'rinishda hisoblaydi (`ops.sha256` bilan). Paketlar hash'i: global qism (lockfile va env), paketning o'z fayllari va bog'liq paketlar hash'lari. Har CI run yangi runner'da (lokal kesh bo'sh) boshlanadi, remote cache esa runlar orasida saqlanadi.

```ops run
type Pkg = { dir: string; deps: string[] };
const pkgs: Record<string, Pkg> = {
  shared: { dir: "packages/shared", deps: [] },
  api: { dir: "apps/api", deps: ["shared"] },
  web: { dir: "apps/web", deps: ["shared"] },
};
const order = ["shared", "api", "web"];
function hashes(files: Record<string, string>, env: Record<string, string>): Record<string, string> {
  const g = ops.sha256(files["package-lock.json"] + JSON.stringify(env));
  const out: Record<string, string> = {};
  for (const n of order) {
    const own = Object.keys(files).filter((f) => f.startsWith(pkgs[n].dir + "/")).sort().map((f) => f + ":" + files[f]).join("|");
    out[n] = ops.sha256([g, own, ...pkgs[n].deps.map((d) => out[d])].join("#")).slice(0, 8);
  }
  return out;
}
let files: Record<string, string> = {
  "package-lock.json": "lock-v1", "docs/README.md": "docs v1",
  "packages/shared/src/index.ts": "shared v1", "apps/api/src/app.ts": "api v1", "apps/web/src/app.ts": "web v1",
};
const remote = new Set<string>();
let missWith = 0;
function ci(label: string, f: Record<string, string>, env: Record<string, string>) {
  const h = hashes(f, env);
  const row: Record<string, string> = { stsenariy: label };
  let hit = 0;
  for (const n of order) {
    const cached = remote.has(h[n]);
    if (cached) hit++; else { remote.add(h[n]); missWith++; }
    row[n] = (cached ? "HIT " : "MISS ") + h[n];
  }
  row["hit"] = hit + "/3";
  return row;
}
const env = { NODE_ENV: "production" };
const rows = [ci("1. birinchi run", files, env), ci("2. o'zgarishsiz, boshqa runner", files, env)];
files = { ...files, "docs/README.md": "docs v2" };
rows.push(ci("3. faqat docs", files, env));
files = { ...files, "apps/web/src/app.ts": "web v2" };
rows.push(ci("4. apps/web o'zgardi", files, env));
files = { ...files, "packages/shared/src/index.ts": "shared v2" };
rows.push(ci("5. packages/shared o'zgardi", files, env));
rows.push(ci("6. NODE_ENV o'zgardi", files, { NODE_ENV: "development" }));
ops.table(rows);
console.log(`bajarilgan task: remote bilan ${missWith}/18, remote'siz (har run yangi runner) 18/18`);
```

```text
 stsenariy                      | shared        | api           | web           | hit
--------------------------------+---------------+---------------+---------------+-----
 1. birinchi run                | MISS d0ac106d | MISS 86a4895e | MISS 1159269c | 0/3
 2. o'zgarishsiz, boshqa runner | HIT d0ac106d  | HIT 86a4895e  | HIT 1159269c  | 3/3
 3. faqat docs                  | HIT d0ac106d  | HIT 86a4895e  | HIT 1159269c  | 3/3
 4. apps/web o'zgardi           | HIT d0ac106d  | HIT 86a4895e  | MISS ebaca20b | 2/3
 5. packages/shared o'zgardi    | MISS af099a04 | MISS 1a196ef5 | MISS 81b870cc | 0/3
 6. NODE_ENV o'zgardi           | MISS 45693e36 | MISS edae9e21 | MISS 8334826a | 0/3
bajarilgan task: remote bilan 10/18, remote'siz (har run yangi runner) 18/18
```

Model real natija bilan mos: docs o'zgarishi hech narsani miss qilmadi, `web` faqat o'zini, `shared` esa hammani. Oxirgi qatorda muhim saboq: `NODE_ENV` hash'da bo'lgani uchun uning o'zgarishi hamma natijani almashtirdi. Env hash'ga kirmasa (Turborepo'da `env`/`globalEnv` ro'yxati) kesh ichida production va development artifact'lari aralashib ketadi: bu eng ko'p uchraydigan "kesh noto'g'ri natija beryapti" sababi. Uchinchi blok navbat va narx: 4 shardli test matrix'i, har shard 240 soniya. Uchta sozlama: GitHub-hosted 2 sig'imli, GitHub-hosted 4 sig'imli va self-hosted 4 sig'imli.

```ops run
const mk = (runsOn: string) => ops.ci.load(`
name: ci
on: { pull_request: { branches: [main] } }
jobs:
  test:
    runs-on: ${runsOn}
    strategy:
      matrix: { shard: [1, 2, 3, 4] }
    steps:
      - run: npm test -- --shard=\${{ matrix.shard }}/4
`);
const steps = { "/npm test/": { duration: 240 } } as any;
const ev = { name: "pull_request", base: "main", head: "feature" } as any;
const rows: object[] = [];
for (const [name, runsOn, caps] of [
  ["GitHub-hosted, 2 sig'im", "ubuntu-latest", { "ubuntu-latest": 2 }],
  ["GitHub-hosted, 4 sig'im", "ubuntu-latest", { "ubuntu-latest": 4 }],
  ["self-hosted, 4 sig'im", "[self-hosted, linux]", { "self-hosted": 4 }],
] as const) {
  const r = ops.ci.run(mk(runsOn), { event: ev, runners: caps as any, steps });
  const hosted = r.jobs.filter((j: any) => j.runner !== "self-hosted").reduce((s: number, j: any) => s + j.minutes, 0);
  const wait = Math.max(...r.jobs.map((j: any) => j.start - j.queued));
  rows.push({ sozlama: name, davomiylik: r.duration + "s", "eng uzoq kutish": wait + "s", "GitHub-hosted billable": hosted + "m" });
}
ops.table(rows);
```

```text
 sozlama                 | davomiylik | eng uzoq kutish | GitHub-hosted billable
-------------------------+------------+-----------------+------------------------
 GitHub-hosted, 2 sig'im | 484s       | 242s            | 20m
 GitHub-hosted, 4 sig'im | 242s       | 0s              | 20m
 self-hosted, 4 sig'im   | 242s       | 0s              | 0m
```

Sig'im 2 bo'lganda ikki shard 4 daqiqa kutdi (484 soniya), sig'im 4 da kutish yo'qoldi (242 soniya) va hosted billable 20 daqiqada qoldi: to'lov ishlagan vaqt uchun. Self-hosted runner'da hosted billable 0. Model `billableMinutes` ni hamma job uchun hisoblaydi, shuning uchun bu yerda faqat hosted job'lar yig'ildi. Self-hosted "bepul" bo'lishi mashina xarajatini, xavfsizlik chegarasini va xizmat ko'rsatishni hisobga olmaydi. Tezlashtirish ishi esa mashinadan oldin, odatda filtr va kesh bilan tugaydi.

### Mashq: ta'sirlangan paketlar

`turbo --affected` mantig'ini o'zingiz yozing: o'zgargan fayllar ro'yxati va paket grafidan build qilinishi kerak bo'lgan paketlar.

```ops run
// Monorepo: o'zgargan fayllardan build qilinishi kerak bo'lgan paketlarni topish.
//   paket fayli:   yo'l === dir yoki yo'l dir + "/" bilan boshlanadi
//   bog'liq paketlar (dependents) ham ta'sirlanadi, tranzitiv
//   global fayllar o'zgarsa hamma paket ta'sirlanadi
type Pkgs = Record<string, { dir: string; deps: string[] }>;
const GLOBAL = ["package-lock.json", "turbo.json", "tsconfig.base.json"];

function affectedPackages(files: string[], pkgs: Pkgs): string[] {
  const hit = new Set<string>();
  // TODO: katalog chegarasi, global fayllar va tranzitiv bog'liq paketlar
  for (const [name, p] of Object.entries(pkgs)) {
    if (files.some((f) => f.startsWith(p.dir))) hit.add(name);
  }
  return [...hit].sort();
}

const pkgs: Pkgs = {
  shared: { dir: "packages/shared", deps: [] },
  api: { dir: "apps/api", deps: ["shared"] },
  web: { dir: "apps/web", deps: ["shared"] },
};
console.log(affectedPackages(["packages/shared/src/index.ts"], pkgs));
console.log(affectedPackages(["docs/guide.md"], pkgs));
```

```ops test
const P = {
  shared: { dir: "packages/shared", deps: [] },
  api: { dir: "apps/api", deps: ["shared"] },
  web: { dir: "apps/web", deps: ["shared"] },
};
check("faqat docs: hech narsa ta'sirlanmaydi", () => affectedPackages(["docs/guide.md"], P).length === 0);
check("apps/web o'zgardi: faqat web", () => affectedPackages(["apps/web/src/x.ts"], P).join() === "web");
check("packages/shared o'zgardi: shared, api va web", () => affectedPackages(["packages/shared/src/index.ts"], P).join() === "api,shared,web");
check("package-lock.json global: hamma paket", () => affectedPackages(["package-lock.json"], P).join() === "api,shared,web");
check("katalog chegarasi: apps/api-gateway apps/api emas", () =>
  affectedPackages(["apps/api-gateway/x.ts"], { api: { dir: "apps/api", deps: [] } }).length === 0);
check("tranzitiv zanjir: c o'zgarsa a, b, c", () =>
  affectedPackages(["packages/c/i.ts"], {
    a: { dir: "apps/a", deps: ["b"] }, b: { dir: "packages/b", deps: ["c"] }, c: { dir: "packages/c", deps: [] },
  }).join() === "a,b,c");
check("takrorsiz va tartibli: ikki fayl bir paketda", () =>
  affectedPackages(["apps/web/a.ts", "apps/web/b.ts"], P).join() === "web");
```

## Qachon qo'llamaslik kerak

- **Required check bo'lgan workflow'da `on.paths`.** Pending tuzog'i. Required workflow har PR'da ishlasin va qaror job ichida bo'lsin (`changes` va `gate`).
- **Kichik repository'da murakkab monorepo asboblari.** 5 daqiqalik CI uchun task cache, remote server va tokenlar ortiqcha ish. Avval CI keshi (34-dars) va parallel job'lar yetadi.
- **Remote cache'ni ishonchsiz kodga ochish.** Fork PR'lar yozishsiz bo'lishi kerak; bo'lmasa kesh zaharlanadi. Muhim release build'larini keshdan emas, toza muhitda yig'ish ham mumkin.
- **Self-hosted runner public repository'da.** Hujjat bo'yicha deyarli hech qachon. Tezlik uchun GitHub-hosted katta runner yoki kesh ko'proq xavfsiz.
- **Hash'ga kirmagan kirishlar bilan keshlash.** Build env, vaqt, tarmoqdan olingan ma'lumotga bog'liq bo'lsa kesh noto'g'ri natija beradi: avval deterministik build (23-dars), keyin kesh.
- **Testni "tezlik uchun" filtrlash.** Faqat kod bilan bog'liq bo'lmagan fayllar (docs) uchun ishonchli. Umumiy bog'liqliklar o'zgarsa (lockfile, ildiz konfiguratsiya) hammasi ishlashi kerak.

## Production'da

- Required check sifatida bitta `gate` job (`if: always()`, `needs` hammaga): u `failure` va `cancelled` ni xatoga, `skipped` ni esa ruxsat etilgan deb hisoblaydi. Path filtri o'rniga `changes` job (`git diff --name-only` yoki asbob) va job darajasidagi `if` ishlating.
- Checkout'da diff uchun yetarli tarix (`fetch-depth: 0` yoki PR base'igacha) bering; sayoz clone hamma paketni "o'zgargan" qiladi.
- Task cache hash'ini tekshiring: `--dry=json` va `--summarize` bilan "nega miss" ni toping; env o'zgaruvchilarini `env` yoki `globalEnv` ga kiriting, build'ga kirmaydigan o'zgaruvchilarni kiritmang (har run miss bo'lmasin).
- Remote cache: yozish tokeni faqat ishonchli job'larga, PR'larda faqat o'qish, artifact imzosi (`signature: true`), cache hajmi va saqlash muddati nazorati. Log'larga secret chiqarmang.
- Kesh hit nisbati, o'rtacha pipeline davomiyligi, navbat vaqti va billable daqiqalarni o'lchang (34-dars, DORA, 1-dars).
- Runner navbati o'sayotgan bo'lsa shardlash yoki sig'im; self-hosted uchun ephemeral/JIT runner'lar, runner guruhlari, mashinada kalit va tokenlar yo'qligini tekshirish; runner image'ini muntazam yangilash.
- Sekin testlarni o'chirib emas, ajrating: tezkor PR to'plami va to'liq (nightly yoki main) to'plam, flaky testlar uchun alohida jarayon (35-dars).
- Pipeline o'zgarishlarini ham o'lchang: "28 daqiqadan 9 daqiqagacha" tezlashtirish PR tavsifida raqam bilan bo'lsin.

## Xulosa

- Pipeline tezligi to'rt ish bilan: keraksiz ishni bajarmaslik (filtr), qayta bajarmaslik (task cache), parallel qilish (runner sig'imi, shard) va mashinani kuchaytirish (self-hosted); har biri o'z xavfi bilan.
- `paths` filtri PR uchun three-dot diff bilan ishlaydi; o'tkazib yuborilgan workflow required check'ni Pending qoldiradi, shuning uchun required bo'ladigan narsa har doim ishlaydigan `gate` job.
- Monorepo task cache global va paket hash'idan iborat: docs hech narsani miss qilmadi, `web` faqat o'zini, `shared` esa unga bog'liq hammani. Remote cache kesh natijasini mashinalar orasida bo'lishadi (real tajribada mashina `B` hammasini hit qildi), lekin yozuvchi huquqi, env hash'i va imzo masalalarini talab qiladi.
- Sig'imni oshirish davomiylikni kamaytiradi, billable daqiqalarni emas; narx har job'ning ishlagan vaqtidan yig'iladi.
- Self-hosted runner public repository'da deyarli hech qachon ishlatilmaydi; ephemeral/JIT runner'lar, runner guruhlari va toza muhit xavfni kamaytiradi.
