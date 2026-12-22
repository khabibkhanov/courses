---
n: 31
slug: ci-cd
title: 'CI va CD nima: pipeline, stage, job va artifact'
summary: 'Continuous Integration amaliyot, asbob emas: hamma mainline''ga kuniga kamida bir marta integratsiya qiladi, har push avtomatik build va testdan o''tadi, buzilgan build darhol tuzatiladi (Fowler). Continuous Delivery (har o''zgarish releasable, deploy qarori biznesniki) va Continuous Deployment (pipeline o''tsa avtomatik deploy) farqi. Pipeline, stage, job, step va artifact tushunchalari, ''bir marta build, ko''p muhitga promote''. Laboratoriyada bir xil qadamlar ketma-ket va parallel pipeline''da o''lchanadi, lint yiqilganda qimmat testlar o''tkazib yuboriladi, artifact build job''idan staging va production''ga o''zgarmagan holda boradi.'
duration: 55
sources:
- id: fowler-ci
  note: 'Continuous Integration: amaliyotlar ro''yxati (self-testing build, kunlik integratsiya, buzilgan build''ni darhol tuzatish, tez build, deploy avtomatizatsiyasi) va o''n daqiqalik build yo''riqnomasi'
- id: cd-book
  note: 'Deployment pipeline: commit stage, avtomatik acceptance stage, bir artifact''ning hamma bosqichlardan o''tishi (build once)'
- id: accelerate
  note: Continuous delivery amaliyotlari va yetkazib berish samaradorligi bilan bog'liqligi
quiz:
- q: Jamoada har dasturchi o'z branch'ida ikki hafta ishlaydi. Har push'da CI avtomatik ishlaydi va yashil. Fowler ta'rifi bo'yicha bu CI'mi?
  options:
  - "Ha: har push'da avtomatik build va test ishlayapti, CI talabining o'zi shu"
  - "Yo'q: CI har kimdan mainline'ga kamida kuniga bir marta integratsiya talab etadi"
  - "Ha, agar branch protection yoqilib, yashil build'siz merge qilish taqiqlab qo'yilgan bo'lsa"
  - "Yo'q: CI uchun GitHub Actions emas, alohida CI server (masalan Jenkins) kerak"
  answer: 1
  explain: CI asbob yoki 'build ishlayapti' degani emas. Branch'dagi yashil build faqat shu branch'ning o'zini tekshiradi, boshqalar o'zgarishlarini mainline'ga qo'shgan bo'lsa, konflikt va mos kelmaslik merge kuni chiqadi. Asbob (Jenkins, Actions) amaliyotni qo'llab-quvvatlaydi, uning o'rnini bosmaydi.
- q: 'Pipeline: lint 20 s, testlar 150 s. Dasturchi lint xatosi bilan push qildi. Qaysi tuzilmada u xatoni 22 soniyada ko''radi va 150 soniyalik testlar pulga tushmaydi?'
  options:
  - "lint va test job'larini bir-biriga bog'lamasdan parallel ishga tushirish"
  - "lint job'iga `needs: test` yozib, uni testlardan keyin ishga tushirish"
  - "Hamma qadamni bitta job'ga yig'ib, testlarni lint'dan oldinga qo'yish"
  - "test job'iga `needs: lint` yozib, lint'dan keyin ishlatish"
  answer: 3
  explain: 'Arzon va tez tekshiruv oldin, qimmat tekshiruv keyin (fail fast). `needs: lint` bo''lsa lint yiqilganda test job''i skipped bo''ladi, laboratoriyada 22 s va 1 daqiqa billable. Parallel tuzilmada test baribir 150 soniya ishlab pul yeydi. Teskari tartib (lint test''dan keyin) xatoni 2.5 daqiqada ko''rsatadi.'
- q: Jamoa har merge'dan keyin avtomatik tekshiruvlarni o'tkazadi, artifact tayyor bo'ladi, lekin production'ga chiqarish tugmasini mahsulot menejeri bosadi. Bu qaysi tushuncha?
  options:
  - Continuous Integration
  - Continuous Deployment
  - Continuous Delivery
  - Release engineering, CI/CD bilan aloqasi yo'q
  answer: 2
  explain: 'Continuous Delivery: har o''zgarish production''ga chiqishga tayyor holatda saqlanadi, chiqarish qarori esa biznesniki. Pipeline o''tgach hech kim aralashmasdan chiqsa, bu Continuous Deployment. CI faqat mainline''ga integratsiya va uning tekshiruvi.'
- q: Staging uchun `npm run build` ishlatildi, production uchun tasdiqdan keyin `npm run build` yana ishga tushdi. Bu nega xavfli?
  options:
  - "Production'ga staging'da tekshirilmagan boshqa artifact tushishi mumkin"
  - "Xavf yo'q: bir commit'dan build natijasi doim bayt-bayt bir xil chiqadi"
  - "Yagona zarar vaqt yo'qotish: qayta build tekshirilgan natijani takrorlaydi"
  - "GitHub bir workflow'da ikki build'ni bloklab, deploy'ni yarimda to'xtatadi"
  answer: 0
  explain: 'Deployment pipeline tamoyili: bir marta build qilinadi, o''sha artifact hamma muhitdan o''zgarmagan holda o''tadi, farq faqat konfiguratsiyada (5-darsdagi muhitlar). Qayta build tekshirilgan artifact va chiqayotgan artifact bir xil ekaniga kafolatni yo''qotadi. Reproducible build (23-dars) buni yumshatadi, lekin o''rnini bosmaydi.'
- q: 'Pipeline''da to''rt job bor: lint 20 s, typecheck 40 s, test 150 s (hammasi mustaqil), keyin build 60 s. Cheksiz runner bo''lsa eng qisqa davomiylik qancha?'
  options:
  - "270 s: to'rtala job davomiyligining yig'indisi"
  - "150 s: eng uzun job, qolganlari unga sig'adi"
  - "210 s: eng sekin test (150) va build (60)"
  - "120 s: lint, typecheck va build ketma-ket"
  answer: 2
  explain: 'Davomiylikni kritik yo''l belgilaydi: build uchta job''ning eng sekini tugagach boshlanadi, ya''ni 150 + 60 = 210. Lint va typecheck parallel ishlagani uchun davomiylikka qo''shilmaydi, lekin billable vaqtga qo''shiladi (pul yig''indi bo''yicha).'
- q: Mainline'dagi build qizil bo'ldi, kimning o'zgarishi sababi hali noma'lum, jamoa esa yangi funksiyalar ustida ishlayapti. Fowler tavsiyasi qaysi?
  options:
  - "Qizil build'ni keyingi sprintga qoldirib, yangi ishni to'xtatmaslik"
  - "Yiqilgan testlarni vaqtincha o'chirib, mainline'ni tezda yashil qilish"
  - "Hammaning o'zgarishlarini yangi branch'ga yig'ib, o'sha yerda davom etish"
  - "Mainline'ni darhol yashil qilish ustuvor: odatda shubhali commit revert qilinadi"
  answer: 3
  explain: 'Buzilgan build mainline''dan har kim o''z o''zgarishini ishonch bilan tekshirish imkonini olib qo''yadi. Fowler: tuzatishni birinchi o''ringa qo''ying, sabab aniq bo''lmasa commit''ni revert qiling, jamoa ishini davom ettirsin. Testni o''chirish signalni yo''qotadi.'
task:
  title: 'Pipeline davomiyligi: kritik yo''l'
  prompt: |
    `criticalPath(jobs)` funksiyasini yozing. `jobs` - massiv, har elementda `name`, `needs` (shu job boshlanishidan oldin tugashi kerak bo'lgan job nomlari) va `seconds`. Runner'lar cheksiz deb hisoblang: job o'zi `needs` qilgan job'larning eng sekini tugagan zahoti boshlanadi.

    Funksiya `{ total, path }` qaytaradi: `total` - butun pipeline davomiyligi (soniya), `path` - eng uzun zanjir job nomlari, boshidan oxirigacha. Job'lar massivda ixtiyoriy tartibda berilishi mumkin (bog'liq job oldinroq kelishi ham mumkin). Starter faqat yig'indini qaytaradi, bu parallel job'larni ikki marta sanaydi. Testlar `ops.ci.run` davomiyligi bilan tasodifiy graf bo'yicha solishtiradi.
  lang: ts
  starter: |
    type Job = { name: string; needs: string[]; seconds: number };

    // Pipeline'ning eng qisqa davomiyligi: cheksiz runner bo'lganda
    // har job o'zi needs qilgan eng sekin job tugagandan keyin boshlanadi.
    function criticalPath(jobs: Job[]): { total: number; path: string[] } {
      // TODO: kritik yo'l (eng uzun zanjir) bo'yicha hisoblang
      return { total: jobs.reduce((s, j) => s + j.seconds, 0), path: jobs.map((j) => j.name) };
    }

    const jobs: Job[] = [
      { name: "lint", needs: [], seconds: 20 },
      { name: "typecheck", needs: [], seconds: 40 },
      { name: "test", needs: [], seconds: 150 },
      { name: "build", needs: ["lint", "typecheck", "test"], seconds: 60 },
    ];
    const r = criticalPath(jobs);
    console.log(r.total, "s:", r.path.join(" -> "));
  solution: |
    type Job = { name: string; needs: string[]; seconds: number };

    // Pipeline'ning eng qisqa davomiyligi: cheksiz runner bo'lganda
    // har job o'zi needs qilgan eng sekin job tugagandan keyin boshlanadi.
    function criticalPath(jobs: Job[]): { total: number; path: string[] } {
      const by = new Map(jobs.map((j) => [j.name, j]));
      const memo = new Map<string, { t: number; path: string[] }>();
      const finish = (name: string): { t: number; path: string[] } => {
        const known = memo.get(name);
        if (known) return known;
        let slowest = { t: 0, path: [] as string[] };
        for (const dep of by.get(name)!.needs) {
          const x = finish(dep);
          if (x.t > slowest.t) slowest = x;
        }
        const res = { t: slowest.t + by.get(name)!.seconds, path: [...slowest.path, name] };
        memo.set(name, res);
        return res;
      };
      let best = { t: 0, path: [] as string[] };
      for (const j of jobs) {
        const x = finish(j.name);
        if (x.t > best.t) best = x;
      }
      return { total: best.t, path: best.path };
    }

    const jobs: Job[] = [
      { name: "lint", needs: [], seconds: 20 },
      { name: "typecheck", needs: [], seconds: 40 },
      { name: "test", needs: [], seconds: 150 },
      { name: "build", needs: ["lint", "typecheck", "test"], seconds: 60 },
    ];
    const r = criticalPath(jobs);
    console.log(r.total, "s:", r.path.join(" -> "));
  solutionNotes: |
    - Job'ning tugash vaqti = o'zining davomiyligi + `needs` ichidagi eng kech tugaydigan job'ning tugash vaqti. Bog'liqliklar bo'lmasa 0 dan boshlanadi.
    - Rekursiya + `Map` bilan eslab qolish (memo) har job'ni bir marta hisoblaydi. Job massivda bog'liqlikdan oldin kelsa ham ishlashi uchun massiv tartibiga tayanmaydigan rekursiv yondashuv kerak.
    - Yo'lni qaytarish uchun faqat vaqtni emas, eng sekin ota zanjirini ham saqlang (`path`).
    - Davomiylik (kritik yo'l) va billable vaqt (hamma job'lar yig'indisi) har xil: parallellashtirish birinchisini kamaytiradi, ikkinchisini emas.
  checklist:
  - Job tugash vaqti needs ichidagi eng kechiga o'z davomiyligini qo'shib hisoblanadi
  - Hisob massiv tartibiga bog'liq emas (rekursiya yoki topologik tartib)
  - Eng uzun zanjir path sifatida qaytadi
  - Bog'liqliksiz job'lar parallel hisoblanadi, yig'indiga qo'shilmaydi
---

## Muammo

`ingest-api` jamoasida har dasturchi o'z branch'ida ikki hafta ishlaydi. Merge kuni konfliktlar chiqadi, merge'dan keyin esa birinchi marta hamma o'zgarishlar birga ishga tushadi: `worker` eski xabar formatini kutadi, `ingest-api` yangisini yuboradi. Buni uch kundan keyin, dashboard bo'sh xarita ko'rsatganda payqashadi. Release juma kuni kechqurun: kimdir noutbukida `npm run build` qiladi, `scp` bilan serverga yuklaydi. Staging'da tekshirilgan kod bilan production'ga ketgan kod orasida nima farq borligini hech kim aytolmaydi, chunki ikkisi turli vaqtda, turli mashinada yig'ilgan.

Bu yerda uchta alohida savol bor. Kimning o'zgarishi mainline'ni buzdi va qachon bilamiz? Production'ga chiqayotgan fayllar aynan tekshirilgan fayllarmi? Release qo'lda bajariladigan marosimmi yoki takrorlanadigan jarayonmi? CI/CD shu uch savolga javob beradigan amaliyotlar to'plami. Asboblar (GitHub Actions, GitLab CI, Jenkins) ularni bajaradi, lekin amaliyot asbobdan oldin keladi: asbobni o'rnatish, lekin ikki hafta yashaydigan branch'larni qoldirish muammoni hal qilmaydi.

## Asosiy g'oya

### Continuous Integration

Martin Fowler maqolasida CI jamoa a'zolari o'z ishini kamida kuniga bir marta umumiy mainline'ga qo'shadigan va har qo'shishni avtomatik build tekshiradigan amaliyot sifatida ta'riflanadi. Maqola amaliyotlarni tartib bilan sanaydi: hamma narsa version control'dagi mainline'da; build avtomatlashtirilgan; build o'zi testlarni ishga tushiradi (self-testing); hamma mainline'ga kuniga kamida bir marta push qiladi; har push build'ni ishga tushiradi; buzilgan build darhol tuzatiladi; build tez; tugallanmagan ish yashiriladi; production'ga o'xshash muhitda sinov; hamma natijani ko'ra oladi; deploy avtomatlashtirilgan.

Bu ro'yxatda asbob nomi yo'q. Eng muhim talab amaliyotlarning ikkinchi qismida: **integratsiya tez-tez bo'lishi kerak**. Fowler tuzatadi: branch'da yashil build integratsiya emas, chunki u faqat shu branch'ni tekshiradi. Boshqalarning o'zgarishlari bilan to'qnashuv hali bilinmaydi. Shuning uchun CI 3-darsdagi trunk-based development bilan chambarchas bog'liq: qisqa yashaydigan branch'lar va tugallanmagan ishni feature flag orqali yashirish.

### Continuous Delivery va Continuous Deployment

Fowler CI'ni dasturchilarning mainline'ga integratsiyasi deb, Continuous Delivery'ni esa undan keyingi yo'l deb ajratadi: mahsulot har doim chiqarishga tayyor holatda saqlanadi, chiqarish qarori esa texnik emas, biznes qarori bo'ladi. Pipeline'dan o'tgan o'zgarish hech kim aralashmasdan production'ga chiqsa, bu **Continuous Deployment**. Maqola shuni ham eslatadi: odamlar bu atamalarni turlicha ishlatadi va ko'pincha "CI/CD" ni bitta amaliyot deb tushunadi. Bu darsda va kursning qolgan qismida: CI = integratsiya va tekshiruv, delivery = har o'zgarish releasable, deployment = avtomatik chiqarish.

Delivery va deployment orasidagi farq texnik emas, tashkiliy: tasdiqlash (approval) qadami bor-yo'qligi. Accelerate kitobi continuous delivery amaliyotlarini yetkazib berish samaradorligi bilan bog'laydi (1-darsdagi DORA metrikalari): kichik va tez-tez o'zgarishlar lead time'ni ham, xato bilan chiqish xavfini ham kamaytiradi.

### Pipeline, stage, job, step va artifact

Humble va Farley kitobidagi **deployment pipeline** o'zgarishning commit'dan release'gacha avtomatlashtirilgan yo'li. Birinchi bosqich (commit stage) tez: kompilyatsiya, unit testlar, statik tekshiruv. Keyingi bosqichlar sekinroq: integratsiya va acceptance testlar, staging'ga deploy, qo'lda tasdiqlash. Har bosqich oldingisi yashil bo'lsa ishga tushadi. Terminlar:

- **pipeline** - butun yo'l; **stage** - mantiqiy bosqich (commit, acceptance, release);
- **job** - bitta mashinada bajariladigan ish birligi; bir stage'da bir nechta job parallel ishlashi mumkin;
- **step** - job ichidagi bitta buyruq yoki action;
- **artifact** - build natijasi (`dist/` katalogi, image, test hisoboti), keyingi job'lar uchun saqlanadigan fayllar.

```mermaid
flowchart LR
  C["commit / PR"] --> L["lint"]
  C --> T["test"]
  C --> TC["typecheck"]
  L --> B["build: artifact dist"]
  T --> B
  TC --> B
  B --> S["staging deploy"]
  S --> A{"tasdiq"}
  A --> P["production deploy"]
```

Diagrammadagi eng muhim qoida: `build` bir marta bajariladi, staging va production **o'sha** artifact'ni oladi. Kitobda bu "build once, deploy many" deb ataladi: muhitlar orasidagi farq faqat konfiguratsiyada (5-darsdagi dev/prod parity, 2-darsdagi config environment'dan). Qayta build qilsangiz, tekshirilgan narsa va chiqayotgan narsa bir xil ekaniga ishonch yo'qoladi: bog'liqliklar orasida yangi versiya chiqib qolishi, build vaqti yoki mashina farqi natijani o'zgartirishi mumkin (23-darsda reproducible build bu xavfni kamaytiradi, lekin artifact'ni qayta ishlatish baribir oddiyroq va ishonchliroq).

## Chuqurroq: feedback tezligi, tartib va narx

CI'ning qiymati feedback tezligida. Fowler "tez build" uchun XP'dagi o'n daqiqalik yo'riqnomani aytadi va ko'p loyihalar unga erishganini yozadi. Sekin build'larning odatiy sababi testlar, ayniqsa tashqi servislarga (baza) tayanadiganlari. Tavsiya: **deployment pipeline** qurish, ya'ni tez commit build va undan keyingi sekinroq bosqichlar. Natija: dasturchi tez signalni commit stage'dan oladi, sekin tekshiruvlar fonda davom etadi.

Pipeline davomiyligini belgilaydigan narsa job'larning yig'indisi emas, **kritik yo'l**: bog'liqliklar grafidagi eng uzun zanjir. Mustaqil job'larni parallel qilsangiz (`needs` yozmasangiz), davomiylik kamayadi, lekin pul ketadigan vaqt kamaymaydi: har job o'z runner'ida ishlaydi va hisoblanadi (hujjatdagi misol: standart Linux runner'da 10 daqiqalik workflow 10 daqiqa hisobidan ayriladi). Shuning uchun ikkita o'lchov kerak: davomiylik (dasturchi qancha kutadi) va billable vaqt (qancha to'laymiz).

Tartib ham muhim. Arzon va tez tekshiruv (lint, typecheck) oldin, qimmat tekshiruv (testlar, e2e) keyin ishlasa, xato bo'lganda qimmat qadamlar o'tkazib yuboriladi (fail fast). Lekin teskari tomoni bor: hamma narsani ketma-ket qilsangiz, birinchi yiqilishdan keyin dasturchi ikkinchi xatoni faqat birinchisini tuzatgach ko'radi. Odatda qoida: lint va typecheck testlarga **kerak emas**, ular parallel ishlaydi, lekin build yoki deploy hammasi yashil bo'lgandan keyingina boshlanadi.

Uchinchi tomon: **mainline'ning holati**. CI faqat mainline yashil bo'lsa foydali. Fowler qizil build'ni eng yuqori ustuvorlik deb hisoblaydi: sabab darrov aniq bo'lmasa, aybdor commit'ni revert qilish ma'qul, jamoa ishlay oladi. Mainline'ni himoya qilish (required check va branch protection) 36-darsda.

## Misol: ketma-ket va parallel pipeline

Dastlabki tajriba: bir xil to'rt qadam (`lint` 20 s, `typecheck` 40 s, `test` 150 s, `build` 60 s) ikki xil tuzilmada. Birinchisida job'lar zanjir (`needs` ketma-ket), ikkinchisida lint, typecheck va test mustaqil, build uchalasini kutadi. GitHub Actions runner'lari bu muhitda yo'q: bu `ops.ci` modeli, workflow YAML'i esa real sintaksis. Model har job boshiga "Set up job" uchun 2 soniya qo'shadi, shuning uchun davomiyliklar qadam vaqtidan biroz katta.

```ops run
const steps = {
  "npm run lint": { duration: 20 }, "npm run typecheck": { duration: 40 },
  "npm test": { duration: 150 }, "npm run build": { duration: 60 },
};
const seq = ops.ci.load(`
on: push
jobs:
  lint:
    runs-on: ubuntu-latest
    steps: [{ run: npm run lint }]
  typecheck:
    needs: lint
    runs-on: ubuntu-latest
    steps: [{ run: npm run typecheck }]
  test:
    needs: typecheck
    runs-on: ubuntu-latest
    steps: [{ run: npm test }]
  build:
    needs: test
    runs-on: ubuntu-latest
    steps: [{ run: npm run build }]
`);
const par = ops.ci.load(`
on: push
jobs:
  lint:
    runs-on: ubuntu-latest
    steps: [{ run: npm run lint }]
  typecheck:
    runs-on: ubuntu-latest
    steps: [{ run: npm run typecheck }]
  test:
    runs-on: ubuntu-latest
    steps: [{ run: npm test }]
  build:
    needs: [lint, typecheck, test]
    runs-on: ubuntu-latest
    steps: [{ run: npm run build }]
`);
const a = ops.ci.run(seq, { steps });
const b = ops.ci.run(par, { steps });
a.timeline();
b.timeline();
console.log("ketma-ket:", a.duration, "s, billable", a.billableMinutes, "min");
console.log("parallel :", b.duration, "s, billable", b.billableMinutes, "min");
```

```text
           0s                                            4m38s
lint      |████                                              | success 22s
typecheck |    ████████                                      | success 42s
test      |            ███████████████████████████           | success 2m32s
build     |                                       ███████████| success 1m2s
           0s                                            3m34s
lint      |█████                                             | success 22s
typecheck |██████████                                        | success 42s
test      |████████████████████████████████████              | success 2m32s
build     |                                    ██████████████| success 1m2s
ketma-ket: 278 s, billable 7 min
parallel : 214 s, billable 7 min
```

Timeline'dagi `█` - job ishlagan vaqt. Ketma-ket variantda `build` 3 daqiqa 34 soniyadan keyin boshlanadi va run 278 soniya davom etadi. Parallel variantda uchta job bir vaqtda boshlanadi, `build` faqat eng sekini (`test`, 2 daqiqa 32 soniya) tugagach ishga tushadi va run 214 soniya. Davomiylik 64 soniyaga qisqardi, billable vaqt esa o'zgarmadi: ikkalasi ham 7 daqiqa, chunki model har job'ni butun daqiqaga yuqoriga yaxlitlaydi (real hisob-kitob qoidalarini billing hujjatidan tekshiring). Tez-tez ishga tushadigan pipeline'da bu yaxlitlash o'zi alohida xarajat: o'n soniyalik job ham bir daqiqa hisoblanishi mumkin.

### Fail fast: lint yiqilganda nima bo'ladi

Endi dasturchi lint xatosi bilan push qildi. Ikki tuzilma: `test` job'i `needs: lint` bilan va `needs`siz.

```ops run
const mk = (needsLine: string) => ops.ci.load(`
on: push
jobs:
  lint:
    runs-on: ubuntu-latest
    steps: [{ run: npm run lint }]
  test:
    ${needsLine}
    runs-on: ubuntu-latest
    steps: [{ run: npm test }]
`);
const steps = { "npm run lint": { duration: 20, exit: 1 }, "npm test": { duration: 150 } };
console.log("needs: lint");
ops.ci.run(mk("needs: lint"), { steps }).summary();
console.log("\nneeds yo'q");
ops.ci.run(mk(""), { steps }).summary();
```

```text
needs: lint
JOB      CONCLUSION   QUEUED   DURATION   BILLABLE
X lint   failure      0s       22s        1m
- test   skipped

Run #1 failure   Total duration: 22s   Billable time: 1m

needs yo'q
JOB      CONCLUSION   QUEUED   DURATION   BILLABLE
X lint   failure      0s       22s        1m
✓ test   success      0s       2m32s      3m

Run #1 failure   Total duration: 2m32s   Billable time: 4m
```

Birinchi holda xato 22 soniyada ma'lum, `test` esa `skipped` va pul olmaydi (1 daqiqa billable). Ikkinchi holda run baribir qizil, lekin dasturchi natijani 2 daqiqa 32 soniyadan keyin oladi va 4 daqiqa to'lanadi: yiqilishi aniq bo'lgan kod uchun testlar to'liq ishladi. `needs` shu yerda nafaqat tartib, balki xarajatni boshqarish vositasi.

### Bir artifact, uch muhit

Endi "build once" tamoyili. `build` job'i `dist/` ni artifact sifatida yuklaydi, `staging` va `production` job'lari uni yuklab oladi. Build'ni qayta bajaradigan qadam yo'q. `production` job'i `environment: production` bilan himoyalangan: modelda tasdiqlovchi (reviewer) 90 soniyadan keyin ruxsat beradi (37-darsda environment va secret'lar batafsil).

```ops run
const wf = ops.ci.load(`
on: push
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - run: npm ci && npm run build
      - uses: actions/upload-artifact@v4
        with: { name: dist, path: dist/ }
  staging:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with: { name: dist }
      - run: ./deploy.sh staging
  production:
    needs: staging
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/download-artifact@v4
        with: { name: dist }
      - run: ./deploy.sh production
`);
const r = ops.ci.run(wf, {
  steps: { "/deploy/": { duration: 12 } },
  environments: { production: { protection: { reviewers: ["lola"], approveAfter: 90 } } },
});
r.summary();
r.timeline();
console.log("artifact'lar:", r.artifacts.join(", "));
```

```text
JOB            CONCLUSION   QUEUED   DURATION   BILLABLE
✓ build        success      0s       5s         1m
✓ staging      success      0s       15s        1m
✓ production   success      0s       15s        1m

Run #1 success   Total duration: 2m5s   Billable time: 3m
            0s                                             2m5s
build      |██                                                | success 5s
staging    |  ██████                                          | success 15s
production |        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~██████| success 15s
artifact'lar: dist
```

`production` job'ining boshida `~~~` belgisi: u tasdiqni kutgan vaqt, runner band emas va pul olinmaydi. Artifact'lar ro'yxatida faqat `dist` bor: ikkala deploy job'i uni yuklaydi, hech biri qayta build qilmaydi. Real GitHub Actions'da har job alohida runner'da ishlaydi va fayl tizimi umumiy emas (32-darsda), shuning uchun job'lar orasida fayl uzatishning yagona yo'li artifact (yoki cache, 34-dars).

### Mashq: pipeline davomiyligi

Yuqoridagi hisobni o'zingiz qiling: kritik yo'lni topadigan funksiya. Starter parallel job'larni ikki marta sanaydi (yig'indini qaytaradi).

```ops run
type Job = { name: string; needs: string[]; seconds: number };

// Pipeline'ning eng qisqa davomiyligi: cheksiz runner bo'lganda
// har job o'zi needs qilgan eng sekin job tugagandan keyin boshlanadi.
function criticalPath(jobs: Job[]): { total: number; path: string[] } {
  // TODO: kritik yo'l (eng uzun zanjir) bo'yicha hisoblang
  return { total: jobs.reduce((s, j) => s + j.seconds, 0), path: jobs.map((j) => j.name) };
}

const jobs: Job[] = [
  { name: "lint", needs: [], seconds: 20 },
  { name: "typecheck", needs: [], seconds: 40 },
  { name: "test", needs: [], seconds: 150 },
  { name: "build", needs: ["lint", "typecheck", "test"], seconds: 60 },
];
const r = criticalPath(jobs);
console.log(r.total, "s:", r.path.join(" -> "));
```

```ops test
check("parallel job'lar: eng sekini hisoblanadi (150 + 60 = 210)", () => criticalPath(jobs).total === 210);
check("yo'l test -> build", () => criticalPath(jobs).path.join(",") === "test,build");
check("ketma-ket zanjir yig'indiga teng", () =>
  criticalPath([
    { name: "a", needs: [], seconds: 10 },
    { name: "b", needs: ["a"], seconds: 20 },
    { name: "c", needs: ["b"], seconds: 30 },
  ]).total === 60);
check("diamond: a -> (b|c) -> d", () => {
  const r = criticalPath([
    { name: "d", needs: ["b", "c"], seconds: 5 },
    { name: "b", needs: ["a"], seconds: 50 },
    { name: "c", needs: ["a"], seconds: 10 },
    { name: "a", needs: [], seconds: 7 },
  ]);
  return r.total === 62 && r.path.join(",") === "a,b,d";
});
check("tasodifiy graf ops.ci.run davomiyligi bilan mos", () => {
  const rnd = ops.prng(11);
  const js: Job[] = [];
  for (let i = 0; i < 8; i++) js.push({ name: "j" + i, needs: js.filter(() => rnd() < 0.3).map((j) => j.name), seconds: 5 + Math.floor(rnd() * 70) });
  const yml = "on: push\njobs:\n" + js.map((j) => `  ${j.name}:\n    runs-on: ubuntu-latest\n${j.needs.length ? `    needs: [${j.needs.join(", ")}]\n` : ""}    steps: [{ run: work-${j.name} }]\n`).join("");
  const steps: any = Object.fromEntries(js.map((j) => [`work-${j.name}`, { duration: j.seconds }]));
  const run = ops.ci.run(ops.ci.load(yml), { steps, setupSeconds: 0 });
  return criticalPath(js).total === run.duration;
});
```

## Qachon qo'llamaslik kerak

- **CI teatri.** Pipeline bor, hamma narsa yashil, lekin testlar yo'q yoki faqat `npm run build` ishlaydi. "Self-testing build" talabi bajarilmagan: yashil rang hech narsani isbotlamaydi. Coverage foizi ham kafolat emas (36-dars).
- **Branch'lar uzoq yashasa.** Har PR'da CI bo'lsa ham, ikki haftalik branch integratsiyani kechiktiradi. Bu holda muammo asbobda emas, ish tartibida (3-dars).
- **Har commit'ni production'ga avtomatik chiqarish** avtomatik testlar, kuzatuv (observability) va tez rollback bo'lmaganda xavfli. Bunday jamoa continuous delivery'dan boshlaydi: artifact tayyor, chiqarish qo'lda, lekin bir tugma bilan.
- **Qo'lda tasdiqlash ko'p bosqichli bo'lsa**, har bosqich navbat yaratadi va lead time'ni oshiradi. Ba'zi sohalarda (to'lov, tibbiyot) tasdiq qonun talabi: unda maqsad tasdiqni olib tashlash emas, dalillarni pipeline'da avtomatik yig'ish.
- **Hamma narsani parallel qilish** doim to'g'ri emas: runner'lar soni cheklangan bo'lsa, parallel job'lar navbatda kutadi va yutuq yo'qoladi (queue time ham davomiylikka kiradi).

## Production'da

- Pipeline davomiyligini (median va p90), navbatda kutish vaqtini va mainline'dagi muvaffaqiyat foizini kuzating. GitHub'ning Actions sahifasida har run'ning vaqti ko'rinadi, ko'proq tahlil uchun `gh run list --json` yoki API ishlatiladi.
- Qizil mainline qancha turishini o'lchang: bu "buzilgan build'ni darhol tuzatish" amaliyotining ko'rsatkichi. DORA metrikalari (1-dars) bilan birga o'qing: change lead time'ning katta qismi CI kutishidan iborat bo'lishi mumkin.
- Build vaqti o'n daqiqadan oshsa, kritik yo'lni chiqaring va eng uzun zanjirni qisqartiring: cache (34-dars), parallel testlar (35-dars), faqat o'zgargan qismni tekshirish (42-dars).
- Artifact'ni commit SHA bilan bog'lang: production'dagi har versiya qaysi commit va qaysi pipeline run'dan kelganini ko'rsatsin (39-darsda image tag strategiyasi).
- Pipeline'ni kod sifatida saqlang (workflow fayllari repo'da, PR orqali o'zgaradi), qo'lda sozlangan CI serveri o'rniga.

## Xulosa

- CI - integratsiya amaliyoti: kuniga kamida bir marta mainline'ga, har push avtomatik build va test bilan, qizil build darhol tuzatiladi. Asbob amaliyotni qo'llab-quvvatlaydi, o'rnini bosmaydi.
- Delivery va deployment orasidagi farq: delivery'da har o'zgarish releasable va chiqarish qarori biznesniki, deployment'da pipeline o'tsa avtomatik chiqadi.
- Pipeline stage'lardan, stage job'lardan, job step'lardan iborat. Artifact bir marta build qilinadi va hamma muhitdan o'zgarmagan holda o'tadi.
- Davomiylikni kritik yo'l belgilaydi, narxni job'lar yig'indisi: parallellashtirish birinchisini kamaytiradi, ikkinchisini emas.
- Arzon tekshiruvlar oldin va `needs` bilan qimmatlarini himoyalash fail fast beradi, feedback tez keladi va pul tejaladi.
