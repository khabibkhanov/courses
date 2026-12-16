---
n: 34
slug: ci-cache
title: 'Cache va artifact: cache key, restore-keys va Docker layer cache'
summary: 'Hosted runner har job uchun yangi mashina bo''lgani uchun bog''liqliklar har safar qaytadan yuklanadi. `actions/cache` (key, path, restore-keys, `cache-hit`), kesh o''zgarmasligi (immutable) va yangi key bilan saqlash, key qidiruv tartibi, branch scope qoidalari (joriy, base va default branch; qo''shni branch ko''rinmaydi), 10 GB va 7 kunlik eviction, kesh zaharlash va low-trust trigger''larda faqat o''qish. Artifact bilan farqi: v4 da nom bir run ichida noyob, saqlash muddati 90 kun. Docker layer cache: `cache-from` va `cache-to` `type=gha`, `mode=min` va `max`, `scope`. Laboratoriyada kesh hit, partial va miss, scope jadvali, artifact nomi 409 konflikti va Docker build keshi o''lchanadi.'
duration: 60
sources:
- id: gha-cache
  note: 'cache action: key, restore-keys, cache-hit, o''zgarmas kesh, key qidiruv tartibi, scope cheklovlari, low-trust trigger''lar, 10 GB va 7 kun eviction, xavfsizlik'
- id: gha-artifacts
  note: Artifact yuklash va yuklab olish, job'lar orasida ma'lumot uzatish, saqlash muddati (default 90 kun, retention-days), v4 da artifact'lar o'zgarmas
- id: docker-gha-cache
  note: 'type=gha kesh backend''i: cache-from, cache-to, mode min va max, scope, cache API v2 va minimal versiyalar, yozish cheklovlari'
quiz:
- q: 'Kesh key''i `npm-${{ hashFiles(''**/package-lock.json'') }}`, `restore-keys: npm-`. Dasturchi yangi bog''liqlik qo''shdi va `package-lock.json` o''zgardi. Keyingi run''da nima bo''ladi?'
  options:
  - Eski kesh yangi key bilan qayta yoziladi va tarkibi yangilanadi
  - Aniq key topilmaydi (miss), `restore-keys` prefiksi bilan eng yangi kesh tiklanadi (`cache-hit` false), job muvaffaqiyatli bo'lsa yangi key bilan yangi kesh saqlanadi
  - 'Run xato bilan tugaydi: key o''zgarganda action to''xtaydi'
  - Hech narsa tiklanmaydi, chunki prefiks mos kelishi faqat bir xil branch ichida ishlaydi
  answer: 1
  explain: 'Kesh o''zgarmas: mavjud key''ning tarkibini yangilab bo''lmaydi, faqat yangi key bilan yangi kesh yaratiladi. Aniq mos kelmasa restore-keys prefiksi bo''yicha eng yangi kesh tiklanadi (npm uchun bu ko''pchilik paketlarni yuklamaslik degani), `cache-hit` esa faqat aniq key mos kelganda true. Branch scope qoidasi alohida: joriy va default branch ichida qidiriladi.'
- q: '`feature/a` branch''ida kesh saqlandi. Yaqinda ochilgan `feature/b` (ikkalasi `main` dan tarqalgan) shu keshni topa olmaydi. Sabab?'
  options:
  - Kesh faqat 24 soat yashaydi
  - Kesh faqat bir xil workflow faylida ko'rinadi
  - Key'lar hash tufayli har safar farq qiladi
  - Workflow run'i faqat joriy branch, base branch va default branch keshlarini ko'radi; qo'shni (sibling) branch keshi ko'rinmaydi
  answer: 3
  explain: 'Hujjat: run joriy branch''dagi yoki default branch''dagi keshni tiklay oladi (PR bo''lsa base branch ham); bola va qo''shni branch keshlari ko''rinmaydi. Shuning uchun main''da ishlaydigan CI''ni cache''ni yangilab turishi muhim: boshqa hamma branch''lar undan boshlaydi.'
- q: 'Matrix''dagi ikkita job `actions/upload-artifact@v4` bilan bir xil `name: coverage` ga yuklamoqchi bo''ldi. Ikkinchisi yiqildi. Nega va qanday tuzatiladi?'
  options:
  - 'v4 da artifact o''zgarmas: bir run ichida nom noyob bo''lishi kerak (409 Conflict); nomga matrix qiymatini qo''shing, keyin birlashtirib yuklab oling'
  - Ikkinchi job birinchisining artifact'ini avtomatik qo'shib oladi, xato runner xotirasi to'lganidan
  - '`retention-days` ni oshirish kerak'
  - Artifact faqat `needs` bilan bog'langan job'larga yuklanadi
  answer: 0
  explain: 'Artifact''lar v4 da o''zgarmas deb hisoblanadi; bir workflow run''da bir nom ikki marta yuklansa konflikt chiqadi. Odatiy yechim: `coverage-${{ matrix.n }}` kabi noyob nomlar va keyingi job''da barchasini yuklab olish (`download-artifact` nomsiz hamma artifact''ni oladi). Retention muddati nomlar to''qnashuviga aloqasi yo''q.'
- q: 'Cache action''dan keyin: `if: steps.npm-cache.outputs.cache-hit != ''true''` bilan `npm ci` ishlaydi. Kesh `restore-keys` prefiksi bilan tiklangan bo''lsa (aniq key topilmagan), bu step ishlaydimi?'
  options:
  - 'Yo''q: kesh tiklangan, demak `cache-hit` true'
  - Faqat `fail-on-cache-miss` berilsa
  - 'Ha: `cache-hit` faqat aniq key mos kelganda true, partial tiklashda false, shuning uchun o''rnatish bajariladi va yangilangan bog''liqliklar saqlanadi'
  - Ha, lekin faqat Windows'da
  answer: 2
  explain: 'Hujjat: `cache-hit` aniq key topilganini bildiradi. restore-keys orqali tiklangan kesh eski bo''lishi mumkin, shuning uchun step''lar keyingi o''rnatishni qayta ishga tushiradi (u tezroq bo''ladi, chunki ko''p narsa keshda bor) va job muvaffaqiyatli bo''lsa yangi kesh yoziladi.'
- q: '`docker/build-push-action` da `cache-to: type=gha` (mode ko''rsatilmagan), Dockerfile esa ikki stage''li. Keyingi build''larda `npm ci` qatlami har safar qayta bajariladi. Eng ehtimoliy sabab?'
  options:
  - '`mode` default''i `min`: faqat yakuniy image''ga kirgan qatlamlar eksport qilinadi, builder stage''dagi `npm ci` qatlami kesh''ga tushmaydi; `mode=max` kerak'
  - '`type=gha` faqat bitta stage''li Dockerfile bilan ishlaydi'
  - GitHub kesh'ni 1 soatdan keyin o'chiradi
  - '`cache-from` ni qo''shish shart emas, `cache-to` o''zi yetadi'
  answer: 0
  explain: Docker hujjatida `gha` backend'ining `mode` default'i `min`. `min` rejimida faqat natijaviy image qatlamlari eksport qilinadi, multi-stage'da oraliq (builder) stage qatlamlari tushmaydi. `max` hamma stage'lar qatlamlarini eksport qiladi (kesh hajmi katta bo'ladi). Kesh'ni tiklash uchun `cache-from` ham kerak.
- q: Public repo'da `pull_request_target` workflow'i `actions/cache` bilan `npm ci` natijasini saqlamoqchi. Hujjatga ko'ra nima bo'ladi?
  options:
  - Kesh default branch scope'iga yoziladi va keyingi hamma workflow'lar undan foydalanadi
  - Workflow ishga tushmaydi
  - 'Job yiqiladi: `pull_request_target` da kesh umuman mavjud emas'
  - Tiklash ishlaydi, lekin saqlash faqat o'qish huquqi bo'lgani uchun muvaffaqiyatsiz bo'ladi (ogohlantirish), step va job yiqilmaydi
  answer: 3
  explain: 'Kesh zaharlashdan himoya: `push`, `workflow_dispatch`, `schedule` kabi ishonchli trigger''lar default branch keshini yoza oladi; `pull_request_target`, `issue_comment`, `workflow_run` default branch kontekstida faqat o''qiydi. Saqlash muvaffaqiyatsiz bo''ladi, lekin step va job yiqilmaydi: log''da ogohlantirish. Yechim: keshni `push` workflow''i yozsin, bu workflow esa `actions/cache/restore` ishlatsin.'
task:
  title: 'Kesh qidiruvi: scope, prefiks va eng yangisi'
  prompt: |
    `restore(entries, key, restoreKeys, scopes)` funksiyasini yozing: `actions/cache` qidiruv tartibini takrorlaydi. `entries` - kesh yozuvlari (`key`, `scope`, `created`: kattaroq son yangiroq), `scopes` - qidiruv tartibi (masalan `["refs/heads/feature/a", "refs/heads/main"]`: avval joriy branch, keyin default).

    Har scope uchun (tartib bilan): (1) aniq `key` bor bo'lsa, `{ key, exact: true }`; (2) bo'lmasa `[key, ...restoreKeys]` tartibida har prefiks uchun shu scope'dagi shu prefiks bilan boshlanadigan **eng yangi** yozuv `{ key, exact: false }`. Hech scope'da topilmasa `null`. Boshqa scope'dagi yozuvlar ko'rinmaydi.

    Starter faqat aniq key'ni, scope'larsiz qidiradi. Testlar `ops.ci.cacheStore().lookup` bilan ham solishtiradi.
  lang: ts
  starter: |
    type Entry = { key: string; scope: string; created: number };

    // actions/cache qidiruvi (docs: dependency-caching, "Cache key matching").
    // scopes - qidiruv tartibi: avval joriy branch, keyin base/default branch.
    // Har scope uchun: aniq `key` -> `key` prefiksi -> restore-keys ketma-ket (prefiks, eng yangisi).
    function restore(entries: Entry[], key: string, restoreKeys: string[], scopes: string[]): { key: string; exact: boolean } | null {
      // TODO: scope'lar tartibi, restore-keys prefiksi va "eng yangisi" qoidasini qo'llang
      const hit = entries.find((e) => e.key === key);
      return hit ? { key: hit.key, exact: true } : null;
    }

    const entries: Entry[] = [
      { key: "npm-Linux-aaa", scope: "refs/heads/main", created: 1 },
      { key: "npm-Linux-bbb", scope: "refs/heads/main", created: 2 },
      { key: "npm-Linux-ccc", scope: "refs/heads/feature/x", created: 3 },
    ];
    console.log(restore(entries, "npm-Linux-zzz", ["npm-Linux-", "npm-"], ["refs/heads/feature/y", "refs/heads/main"]));
  solution: |
    type Entry = { key: string; scope: string; created: number };

    // actions/cache qidiruvi (docs: dependency-caching, "Cache key matching").
    // scopes - qidiruv tartibi: avval joriy branch, keyin base/default branch.
    // Har scope uchun: aniq `key` -> `key` prefiksi -> restore-keys ketma-ket (prefiks, eng yangisi).
    function restore(entries: Entry[], key: string, restoreKeys: string[], scopes: string[]): { key: string; exact: boolean } | null {
      const newest = (xs: Entry[]) => xs.reduce<Entry | undefined>((best, e) => (!best || e.created > best.created ? e : best), undefined);
      for (const scope of scopes) {
        const pool = entries.filter((e) => e.scope === scope);
        const exact = pool.find((e) => e.key === key);
        if (exact) return { key: exact.key, exact: true };
        for (const prefix of [key, ...restoreKeys]) {
          const hit = newest(pool.filter((e) => e.key.startsWith(prefix)));
          if (hit) return { key: hit.key, exact: false };
        }
      }
      return null;
    }

    const entries: Entry[] = [
      { key: "npm-Linux-aaa", scope: "refs/heads/main", created: 1 },
      { key: "npm-Linux-bbb", scope: "refs/heads/main", created: 2 },
      { key: "npm-Linux-ccc", scope: "refs/heads/feature/x", created: 3 },
    ];
    console.log(restore(entries, "npm-Linux-zzz", ["npm-Linux-", "npm-"], ["refs/heads/feature/y", "refs/heads/main"]));
  solutionNotes: |
    - Qidiruv tashqi sikli scope'lar bo'yicha: joriy branch'da topilgan prefiks mos kelish default branch'dagi aniq mosdan ustun. Haqiqiy tartib hujjatdagi: joriy branch'da key, keyin joriy branch'da restore-keys, keyin default branch'da shu ketma-ketlik.
    - Prefiks ichida bir nechta yozuv mos kelsa, `created` bo'yicha eng yangisi olinadi (`reduce` bilan).
    - `exact: true` faqat aniq key mos kelganda; bu `cache-hit` output'iga mos keladi.
    - Birinchi prefiks (`key` ning o'zi) ham partial mos kelishni tekshiradi: `[key, ...restoreKeys]` ro'yxatida `key` birinchi turadi.
  checklist:
  - Scope'lar berilgan tartibda ko'riladi, boshqa scope yozuvlari e'tiborga olinmaydi
  - Har scope'da aniq key birinchi tekshiriladi
  - restore-keys tartib bilan prefiks sifatida qo'llanadi
  - Prefiksga mos bir nechta yozuvdan eng yangisi tanlanadi
  - Natija `exact` bayrog'i bilan qaytadi, hech narsa topilmasa `null`
---

## Muammo

`ingest-api` CI'si har run'da `npm ci` bilan 60 soniya bog'liqliklarni yuklaydi, keyin Docker image'ni noldan yig'adi. Jamoa kesh qo'shdi, lekin natija g'alati: bir PR'da kesh ishlaydi, boshqasida yo'q. `feature/a` da yangi kesh yaratildi, yaqinda ochilgan `feature/b` uni ko'rmadi. Coverage hisobotini matrix'ning ikkala shard'i bir xil nom bilan yuklamoqchi bo'ldi va ikkinchi job `409 Conflict` bilan yiqildi. Docker build har safar 5 soniya ishlaydi, chunki hosted runner har job uchun yangi mashina: oldingi run'ning qatlamlari yo'q.

Hosted runner'da hech narsa job'dan job'ga o'tmaydi: har job toza virtual mashinada boshlanadi va tugagach o'chiriladi. Shuning uchun ma'lumotni runner'dan **tashqarida** saqlash kerak: keshda (qayta ishlatiladigan bog'liqliklar) yoki artifact'da (bu run'ning natijasi). Ikkalasining qoidalari har xil va farqini bilmaslik yuqoridagi xatolarning manbai.

## Asosiy g'oya

### Kesh va artifact: ikki xil vazifa

| | Kesh (`actions/cache`) | Artifact (`upload-artifact`) |
|---|---|---|
| Maqsad | tezlashtirish: run'lar orasida qayta ishlatish | natijani saqlash: job'lar orasida uzatish va yuklab olish |
| Yo'qolsa | build sekinroq, lekin to'g'ri | pipeline buziladi |
| Aniqlash | `key` (mazmun hash'i) | `name` (run ichida noyob) |
| Yangilash | mumkin emas, faqat yangi key | v4 da mumkin emas (409) |
| Muddat | 7 kun foydalanilmasa o'chadi, repo uchun 10 GB | default 90 kun (`retention-days`) |

Qoida: kesh "bo'lmasa ham ishlayverishi" kerak bo'lgan narsa uchun (paket yuklash, kompilyatsiya natijasi), artifact "bo'lishi shart" bo'lgan narsa uchun (31-darsdagi bir marta yig'ilgan build, test hisoboti).

### actions/cache: key, path, restore-keys

`actions/cache` bitta step'da ikki ish qiladi. Job boshida (o'zi turgan joyda) `key` bo'yicha keshni qidirib tiklaydi, job muvaffaqiyatli tugagach esa "post" bosqichida saqlaydi. Asosiy parametrlar:

```yaml
- id: npm-cache
  uses: actions/cache@v4
  with:
    path: ~/.npm
    key: npm-${{ runner.os }}-${{ hashFiles('**/package-lock.json') }}
    restore-keys: |
      npm-${{ runner.os }}-
```

`path` - nimani saqlash. `key` - cache key: mazmun hash'i, shuning uchun lock fayli o'zgarsa key ham o'zgaradi (hujjat bo'yicha ko'pi bilan 512 belgi). `restore-keys` - aniq key topilmasa, ketma-ket sinaladigan prefikslar ro'yxati. Output `cache-hit` faqat **aniq** key mos kelganda `true`: `restore-keys` bilan tiklangan keshda u `false` (ya'ni tiklash bo'lgan, lekin to'liq mos emas). Keshni `npm ci` uchun `~/.npm` ga qo'ying, `node_modules` ga emas: `npm ci` `node_modules` ni o'chirib, noldan o'rnatadi, shuning uchun keshlanadigan narsa yuklab olingan paket arxivlari (npm'ning global keshi).

Eng muhim xossa: **kesh o'zgarmas** (immutable). Mavjud key ostidagi keshni qayta yozib bo'lmaydi. Lock fayli o'zgarsa yangi key yaratiladi va eski kesh o'z holicha qoladi (keyin eviction uni o'chiradi). Saqlash faqat job muvaffaqiyatli bo'lsa va aniq key hali yo'q bo'lsagina bajariladi.

`setup-node` kabi action'larda ichki `cache: npm` opsiyasi bor: u xuddi shu mexanizmni (`~/.npm`, key lock fayli hash'idan) yozib beradi. Oddiy holatlar uchun qulay; kesh siyosatini o'zingiz boshqarmoqchi bo'lsangiz (alohida `restore`/`save`, maxsus key), `actions/cache` ni to'g'ridan-to'g'ri yozing.

## Chuqurroq: qidiruv tartibi, scope va xavfsizlik

### Key qidiruv tartibi

Hujjatdagi tartib: avval aniq `key` (joriy scope'da), keyin shu `key` prefiksi bo'yicha eng yangi kesh, so'ng `restore-keys` ro'yxatidagi har bir prefiks ketma-ket: har biri bo'yicha eng yangi mos kesh olinadi. Shuning uchun `restore-keys` ni aniqdan umumiyga qarab yozing (`npm-Linux-` oldin, `npm-` keyin), aks holda umumiy prefiks boshqa OS'ning keshini tiklab yuborishi mumkin. Bu qoidani mashqda o'zingiz kodlaysiz.

### Scope: qaysi branch'ning keshi ko'rinadi

Kesh yaratilgan ref'ga bog'lanadi. Run faqat o'z branch'ining keshini, PR bo'lsa base branch'ning keshini va default branch'ning keshini tiklay oladi. Hujjat: bola va **qo'shni** branch'larning keshlari ko'rinmaydi; PR keshi `refs/pull/N/merge` scope'iga yoziladi va faqat shu PR ichida ko'rinadi. Amaliy xulosa: default branch'da (`main`) keshni muntazam yangilab turing, chunki hamma yangi branch aynan undan "meros" oladi. Agar `main` da kesh hech qachon yaratilmasa, har yangi branch birinchi run'ini noldan boshlaydi.

### Eviction va chegaralar

Hujjat bo'yicha 7 kun foydalanilmagan kesh o'chiriladi; repo uchun default umumiy hajm 10 GB, oshsa eng eskilari o'chiriladi. Bu degani: hajmli, tez-tez o'zgaradigan kesh (har commit'da yangi key) boshqa foydali keshlarni siqib chiqaradi. Keshni yozish ham ixtiyoriy: hujjat bo'yicha saqlash muvaffaqiyatsiz bo'lsa faqat ogohlantirish chiqadi, job yiqilmaydi.

### Xavfsizlik: kesh zaharlash

Kesh tarkibi keyingi run'larda ishonib bajariladigan fayllar bo'lishi mumkin (paketlar, build natijalari). Agar ishonchsiz kod (masalan fork'dan PR) default branch scope'iga kesh yoza olsa, bu cache poisoning: hujumchi zararli faylni keshga qo'yadi, `main` dagi ishonchli run uni tiklaydi. Shuning uchun hujjat "low-trust" trigger'lar (`pull_request_target`, `issue_comment`, `workflow_run` va shunga o'xshash) uchun default branch scope'ini **faqat o'qish** qiladi: tiklash mumkin, saqlash mumkin emas. `push`, `workflow_dispatch`, `schedule` kabi ishonchli trigger'lar yoza oladi. Ishonchsiz kod ishlaydigan job'da maxfiy ma'lumot va yozish huquqi bo'lmasligi kerak (37-dars).

### Artifact: v4 qoidalari

`upload-artifact@v4` artifact'ni nomi bo'yicha run ichida noyob saqlaydi va uni o'zgartirib bo'lmaydi: bir xil nom bilan ikkinchi yuklash `409 Conflict` beradi. Matrix job'larida nomga matrix qiymatini qo'shing (`coverage-${{ matrix.n }}`), keyin `download-artifact` bilan `pattern` va `merge-multiple` orqali birlashtiring. Default saqlash muddati 90 kun; kichraytirish uchun `retention-days` yozing, chunki artifact ham repo'ning saqlash kvotasini ishlatadi.

### Docker layer cache

31-darsda ko'rgan "bir marta yig'ish" Docker image uchun ham o'z keshiga muhtoj. Runner yangi bo'lgani uchun BuildKit'ning lokal keshi yo'q. `docker/build-push-action` da `cache-from: type=gha` va `cache-to: type=gha,mode=max` uni GitHub'ning kesh servisida saqlaydi. Muhim tafsilotlar (Docker hujjati): `mode` default'i `min` (faqat yakuniy image qatlamlari), `max` esa oraliq stage'larni ham eksport qiladi; ko'p stage'li Dockerfile'da `min` bilan `npm ci` stage'i keshga tushmaydi va har safar qayta bajariladi. Bir repo'da bir nechta image yig'ilsa, `scope` bering (default `buildkit`), aks holda image'lar bir-birining keshini bosib yozadi. Kesh servisi API v2 ga o'tgan (2025 aprelidan faqat v2): Buildx >= 0.21.0 va BuildKit >= 0.20.0 kerak; eski versiyalarda kesh ishlamaydi. `RUN --mount=type=cache` keshlari bu yo'l bilan saqlanmaydi. Qatlam keshining o'zi 18-darsda, image pipeline'i 39-darsda batafsil ko'riladi.

### Modeldagi farqlar

Laboratoriya modeli hujjat qoidalarining bir qismini aniq hisoblaydi (key, prefiks, scope, immutable, low-trust), lekin ikki joyda real'dan farq qiladi: kesh job **boshida** tiklanadi va 7 kunlik eviction yo'q (10 GB chegarasi hujjatda bor, lekin bu yerda o'lchanmaydi). Billing bo'yicha ham model har job'ni butun daqiqaga yaxlitlaydi; haqiqiy qoidalarni billing hujjatidan tekshiring.

## Misol: kesh, scope, artifact va Docker laboratoriyada

Birinchi blok to'rt run: lock fayli `v1`, `v1`, `v2`, `v2`. `npm ci` aniq mos kelsa 8 soniya, prefiks bilan 22, kesh yo'q bo'lsa 60 soniya.

```ops run
const wf = ops.ci.load(`
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - id: npm-cache
        uses: actions/cache@v4
        with:
          path: ~/.npm
          key: npm-\${{ runner.os }}-\${{ hashFiles('**/package-lock.json') }}
          restore-keys: |
            npm-\${{ runner.os }}-
      - run: npm ci
      - run: npm test
`);
const cache = ops.ci.cacheStore();
const steps = { "npm ci": { duration: 60, cachedDuration: 8, partialDuration: 22, cache: "~/.npm" }, "npm test": { duration: 40 } };
const lock = (v: string) => ({ "package-lock.json": v });
const runs = [
  ["1: birinchi run", lock("v1")],
  ["2: lock o'zgarmadi", lock("v1")],
  ["3: yangi bog'liqlik", lock("v2")],
  ["4: yana v2", lock("v2")],
];
const rows = runs.map(([nom, files]: any) => {
  const r = ops.ci.run(wf, { files, cache, steps, event: { name: "push", ref: "refs/heads/main" } });
  const e = r.cacheEvents.find((x: any) => x.type !== "saved" && x.type !== "save-skipped")!;
  const saved = r.cacheEvents.some((x: any) => x.type === "saved");
  return { run: nom, kesh: e.type, "npm ci": r.job("test").steps.find((s: any) => s.name === "Run npm ci")!.duration + "s", saqlandi: saved ? "ha" : "yo'q" };
});
ops.table(rows);
cache.print();
```

```text
 run                 | kesh    | npm ci | saqlandi
---------------------+---------+--------+----------
 1: birinchi run     | miss    | 60s    | ha
 2: lock o'zgarmadi  | hit     | 8s     | yo'q
 3: yangi bog'liqlik | partial | 22s    | ha
 4: yana v2          | hit     | 8s     | yo'q
KEY                                                                          SCOPE             SIZE      RUN
npm-Linux-6624bc030b20abe7ccc1597dce71e692dc3137df1054e61ca0bb8b4cd93ecb44   refs/heads/main   104.1MB   #1
npm-Linux-02c612c4e409195752df3e0edc3b145fdba2cbfc0a370e7ff10223d3ed7537fe   refs/heads/main   112.1MB   #3
```

Run 1: `miss`, `npm ci` 60 soniya, job muvaffaqiyatli bo'lgani uchun kesh saqlandi. Run 2: lock o'zgarmagan, key aniq mos (`hit`), 8 soniya va qayta saqlash yo'q: kesh o'zgarmas, ortiqcha yozilmaydi. Run 3: yangi key topilmadi, lekin `npm-Linux-` prefiksi eski keshni tiklab berdi (`partial`, 22 soniya), keyin yangi key bilan ikkinchi kesh saqlandi. Run 4: yana `hit`. Oxirgi jadval ikkala yozuvni ko'rsatadi: eski kesh o'chmagan, u eviction'ni kutadi.

Ikkinchi blok scope: bir xil workflow'ni turli branch'lar va trigger'lar boshqaradi, kesh umumiy.

```ops run
const wf = ops.ci.load(`
on: [push, pull_request, pull_request_target]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/cache@v4
        with:
          path: ~/.npm
          key: npm-\${{ hashFiles('package-lock.json') }}
          restore-keys: npm-
      - run: npm ci
`);
const cache = ops.ci.cacheStore();
const steps = { "npm ci": { duration: 60, cachedDuration: 8, partialDuration: 22, cache: "~/.npm" } };
const go = (nom: string, lockV: string, event: any) => {
  const r = ops.ci.run(wf, { files: { "package-lock.json": lockV }, cache, steps, event });
  const e = r.cacheEvents.filter((x: any) => x.type !== "save-skipped").map((x: any) => x.type + (x.scope ? " (" + x.scope + ")" : "")).join(", ");
  return { nom, "kesh hodisalari": e };
};
ops.table([
  go("main push, lock v1", "v1", { name: "push", ref: "refs/heads/main" }),
  go("feature/a push, lock v2", "v2", { name: "push", ref: "refs/heads/feature/a" }),
  go("feature/b push, lock v3", "v3", { name: "push", ref: "refs/heads/feature/b" }),
  go("feature/a push, lock v2", "v2", { name: "push", ref: "refs/heads/feature/a" }),
  go("PR (base main), lock v1", "v1", { name: "pull_request", number: 7, base: "main", head: "feature/c" }),
  go("pull_request_target, lock v9", "v9", { name: "pull_request_target", base: "main" }),
]);
```

```text
 nom                          | kesh hodisalari
------------------------------+----------------------------------------------------------
 main push, lock v1           | miss, saved (refs/heads/main)
 feature/a push, lock v2      | partial (refs/heads/main), saved (refs/heads/feature/a)
 feature/b push, lock v3      | partial (refs/heads/main), saved (refs/heads/feature/b)
 feature/a push, lock v2      | hit (refs/heads/feature/a)
 PR (base main), lock v1      | hit (refs/heads/main)
 pull_request_target, lock v9 | partial (refs/heads/main), save-failed (refs/heads/main)
```

`main` dan boshlandi va keshni o'z scope'iga yozdi. `feature/a` yangi lock bilan `main` keshini prefiks orqali (`partial`) tiklab, o'z scope'iga yangi kesh saqladi. `feature/b` ham `main` ni ko'rdi, lekin `feature/a` ning yangi keshini **ko'rmadi**: u `partial` bo'ldi (qo'shni branch ko'rinmaydi). `feature/a` ning o'z keshi keyingi push'da `hit`. PR base'i `main` bo'lgani uchun `main` keshini topdi. Oxirgi qator: `pull_request_target` default branch scope'ida faqat o'qiy oldi (`partial`), saqlash esa `save-failed`: low-trust trigger yozolmaydi va job shundan yiqilmaydi.

Uchinchi blok artifact nomi: matrix'dagi ikkita shard bir xil `name: coverage` bilan, keyin `coverage-${{ matrix.n }}` bilan yuklaydi.

```ops run
const mk = (name: string) => ops.ci.load(`
on: push
jobs:
  shard:
    runs-on: ubuntu-latest
    strategy:
      matrix: { n: [1, 2] }
    steps:
      - run: npm test -- --shard=\${{ matrix.n }}/2
      - uses: actions/upload-artifact@v4
        with: { name: "${name}", path: coverage/ }
`);
for (const name of ["coverage", "coverage-\${{ matrix.n }}"]) {
  const r = ops.ci.run(mk(name), { steps: { "/npm test/": { duration: 30 } } });
  console.log("name:", name);
  r.summary();
  const bad = r.jobs.flatMap((j: any) => j.steps.flatMap((s: any) => s.log.filter((l: string) => /409|Conflict/.test(l))));
  console.log(bad.join("\n") || "(konflikt yo'q)", "\n");
}
```

```text
name: coverage
JOB           CONCLUSION   QUEUED   DURATION   BILLABLE
✓ shard (1)   success      0s       34s        1m
X shard (2)   failure      0s       34s        1m

Run #1 failure   Total duration: 34s   Billable time: 2m
##[error]Failed to CreateArtifact: Received non-retryable error: Failed request: (409) Conflict: an artifact with this name already exists on the workflow run 

name: coverage-${{ matrix.n }}
JOB           CONCLUSION   QUEUED   DURATION   BILLABLE
✓ shard (1)   success      0s       34s        1m
✓ shard (2)   success      0s       34s        1m

Run #1 success   Total duration: 34s   Billable time: 2m
(konflikt yo'q) 
```

Bir xil nom bilan birinchi shard yukladi, ikkinchisi `409 Conflict` bilan yiqildi: artifact v4 da o'zgarmas. Nomga `matrix.n` qo'shilgach ikkalasi muvaffaqiyatli. Xato matni modelda hujjatdagi xatoning o'quv imitatsiyasi; real run'da aniq log sizniki bo'ladi.

To'rtinchi blok Docker layer cache. Model BuildKit qatlam keshini lokal hisoblaydi; `type=gha` ning vazifasi shu keshni runner'lar orasida saqlash. Birinchi build keshsiz, ikkinchisida faqat `src` o'zgargan.

```ops run
const dockerfile = `FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
CMD ["node", "src/server.js"]`;
const files = (src: string) => ({ "package.json": '{"name":"ingest-api","dependencies":{"fastify":"5.0.0"}}', "package-lock.json": '{"lockfileVersion":3}', "src/server.js": src });
const cache = ops.docker.cache();
const first = ops.docker.build(dockerfile, files("v1"), { cache });
const warm = ops.docker.build(dockerfile, files("v2"), { cache });
ops.table([
  { build: "kesh yo'q (yangi runner)", davomiylik: first.duration + "s", hit: first.cacheHits, miss: first.cacheMisses },
  { build: "src o'zgardi, kesh tiklandi", davomiylik: warm.duration + "s", hit: warm.cacheHits, miss: warm.cacheMisses },
]);
console.log(warm.steps.map((s: any) => `${s.vertex}: ${s.cached ? "CACHED" : "bajarildi"}`).join("\n"));
```

```text
 build                       | davomiylik | hit | miss
-----------------------------+------------+-----+------
 kesh yo'q (yangi runner)    | 5.321s     | 0   | 4
 src o'zgardi, kesh tiklandi | 0.22s      | 3   | 1
[2/5] WORKDIR /app: CACHED
[3/5] COPY package.json package-lock.json ./: CACHED
[4/5] RUN npm ci --omit=dev: CACHED
[5/5] COPY src ./src: bajarildi
```

Birinchi build to'rtta qatlamni noldan yig'di (4 miss). Ikkinchisida `WORKDIR`, `package*.json` va `npm ci` qatlamlari `CACHED` (3 hit), faqat `COPY src` qayta bajarildi: davomiylik 5.3 soniyadan 0.22 soniyaga tushdi. Fayllar tartibi muhim: `COPY src` ni `npm ci` dan **keyin** qo'yish dastur kodi o'zgarganda og'ir qatlamni keshda saqlaydi. Real `type=gha` da kesh shu workflow'ning keyingi run'lari uchun yoziladi va yuqoridagi scope qoidalariga bo'ysunadi.

### Mashq: kesh qidiruvi

Kesh qidiruv qoidasini o'zingiz yozing: scope tartibi, aniq key, prefiks va "eng yangisi". Testlar `ops.ci.cacheStore().lookup` natijasi bilan solishtiradi.

```ops run
type Entry = { key: string; scope: string; created: number };

// actions/cache qidiruvi (docs: dependency-caching, "Cache key matching").
// scopes - qidiruv tartibi: avval joriy branch, keyin base/default branch.
// Har scope uchun: aniq `key` -> `key` prefiksi -> restore-keys ketma-ket (prefiks, eng yangisi).
function restore(entries: Entry[], key: string, restoreKeys: string[], scopes: string[]): { key: string; exact: boolean } | null {
  // TODO: scope'lar tartibi, restore-keys prefiksi va "eng yangisi" qoidasini qo'llang
  const hit = entries.find((e) => e.key === key);
  return hit ? { key: hit.key, exact: true } : null;
}

const entries: Entry[] = [
  { key: "npm-Linux-aaa", scope: "refs/heads/main", created: 1 },
  { key: "npm-Linux-bbb", scope: "refs/heads/main", created: 2 },
  { key: "npm-Linux-ccc", scope: "refs/heads/feature/x", created: 3 },
];
console.log(restore(entries, "npm-Linux-zzz", ["npm-Linux-", "npm-"], ["refs/heads/feature/y", "refs/heads/main"]));
```

```ops test
const E = (key: string, scope: string, created: number): Entry => ({ key, scope, created });
const MAIN = "refs/heads/main", FEAT = "refs/heads/feature/a";
check("aniq key mos kelsa exact: true", () => {
  const r = restore([E("npm-1", MAIN, 1)], "npm-1", ["npm-"], [MAIN]);
  return !!r && r.key === "npm-1" && r.exact;
});
check("aniq key yo'q: restore-keys prefiksi bo'yicha eng yangisi, exact: false", () => {
  const r = restore([E("npm-a", MAIN, 1), E("npm-b", MAIN, 2), E("npm-c", MAIN, 3)], "npm-z", ["npm-"], [MAIN]);
  return !!r && r.key === "npm-c" && !r.exact;
});
check("restore-keys tartibi: avval aniqroq prefiks", () => {
  const r = restore([E("npm-old-1", MAIN, 5), E("npm-linux-1", MAIN, 1)], "npm-linux-9", ["npm-linux-", "npm-"], [MAIN]);
  return !!r && r.key === "npm-linux-1";
});
check("boshqa branch'ning cache'i ko'rinmaydi", () => restore([E("npm-1", "refs/heads/feature/b", 1)], "npm-1", ["npm-"], [FEAT, MAIN]) === null);
check("joriy branch scope'i main'dan oldin qidiriladi", () => {
  const r = restore([E("npm-main", MAIN, 9), E("npm-feat", FEAT, 1)], "npm-x", ["npm-"], [FEAT, MAIN]);
  return !!r && r.key === "npm-feat";
});
check("ops.ci.cacheStore().lookup bilan tasodifiy solishtirish", () => {
  const rnd = ops.prng(21), store = ops.ci.cacheStore(), es: Entry[] = [];
  const scopes = ["refs/heads/main", "refs/heads/feature/a", "refs/heads/feature/b"];
  for (let i = 0; i < 12; i++) {
    const key = "npm-" + (rnd() < 0.5 ? "Linux-" : "macOS-") + Math.floor(rnd() * 4), scope = scopes[Math.floor(rnd() * 3)];
    if (es.some((e) => e.key === key && e.scope === scope)) continue;
    store.add({ key, version: "v", scope, size: 1, run: 1, paths: [] });
    es.push({ key, scope, created: es.length + 1 });
  }
  for (let t = 0; t < 30; t++) {
    const key = "npm-" + (rnd() < 0.5 ? "Linux-" : "macOS-") + Math.floor(rnd() * 6), rk = ["npm-Linux-", "npm-"].slice(0, Math.floor(rnd() * 3));
    const sc = rnd() < 0.5 ? [scopes[1], scopes[0]] : [scopes[2], scopes[0]];
    const a = restore(es, key, rk, sc), b = store.lookup(key, rk, "v", sc);
    if ((a === null) !== (b === null) || (a && b && (a.key !== b.entry.key || a.exact !== b.exact))) return false;
  }
  return true;
});
```

## Qachon qo'llamaslik kerak

- **Tez, kichik bog'liqliklar.** Agar `npm ci` 5 soniya olsa, kesh tiklash va saqlash step'lari (arxivlash, yuklash) shuncha vaqt olishi mumkin. Avval o'lchang: kesh foydasi vaqtni qisqartirsagina bor.
- **Natija keshga bog'liq bo'lib qolishi.** Kesh "bo'lsa tez, bo'lmasa sekin" bo'lishi kerak. Agar build keshsiz ishlamasa (masalan, kesh ichida `node_modules` va noto'g'ri versiya), bu 23-darsdagi qayta tiklanuvchanlikni buzadi. Release build'ni toza yig'ing yoki kesh ichidagini lock hash'iga bog'lang.
- **Har commit'da yangi key.** `key: ${{ github.sha }}` har run'da yangi kesh yaratadi, hech qachon aniq mos kelmaydi va 10 GB chegarasini tez to'ldiradi. Key'ga o'zgarishi mazmunga bog'liq narsani (lock hash) qo'ying.
- **Keshni artifact o'rniga ishlatish.** Job'lar orasida natija uzatish uchun kesh emas, artifact: kesh scope va eviction tufayli "yo'qolishi" mumkin va bir run ichida ketma-ketlikka kafolat bermaydi.
- **Maxfiy ma'lumotni keshlash.** Kesh va artifact'lar repo'ga kirish huquqi borlarga ko'rinishi mumkin. Token, `.env` yoki kalit fayllarini `path` ga kiritmang.

## Production'da

- Hit rate'ni kuzating: workflow log'ida `Cache restored from key` yoki `Cache not found` qatorlari bor. Hit foizi pastga tushsa, key'ni yoki `restore-keys` ni qayta ko'ring. `gh cache list` repo'dagi keshlarni, `gh cache delete` esa keraksizini ko'rsatadi va o'chiradi.
- Default branch'da kesh yangilab turing: kamida `push` to `main` workflow'i keshni saqlasin, aks holda PR'lar eskirgan yoki bo'sh keshdan boshlanadi.
- Keshni "bust" qilish kerak bo'lsa (buzilgan kesh), key boshiga versiya prefiksini qo'ying: `v2-npm-...`. Eski keshlar ishlatilmay qoladi va eviction ularni olib tashlaydi.
- Maxsus qidiruvli workflow'larda `actions/cache/restore` va `actions/cache/save` ni ajratib ishlating: masalan, faqat `main` da saqlash, PR'larda faqat tiklash. Bu keshni toza va hajmni kichik tutadi.
- Artifact'larga `retention-days` bering va faqat kerakli fayllarni yuklang; hajmli artifact repo kvotasini yeydi. Docker uchun `type=gha` o'rniga katta image'larda registry keshi (`type=registry`) ham ko'riladi (39-dars).

## Xulosa

- Hosted runner har job'da yangi mashina, shuning uchun qayta ishlatiladigan narsa keshda, job'lar orasida uzatiladigan natija artifact'da saqlanadi.
- `actions/cache` o'zgarmas: key aniq mos kelsa `cache-hit: true`, `restore-keys` prefiksi bilan tiklansa `false`; yangi key bilan yangi kesh saqlanadi, mavjud key qayta yozilmaydi.
- Qidiruv joriy branch, base va default branch ichida bo'ladi; qo'shni branch keshi ko'rinmaydi, low-trust trigger'lar default scope'ga yoza olmaydi (cache poisoning'dan himoya).
- Kesh 7 kunlik eviction va repo uchun 10 GB chegarasiga ega; key mazmun hash'iga bog'liq bo'lsin, har commit uchun emas.
- Artifact v4 da nom noyob (409) va default 90 kun saqlanadi; matrix'da nomga matrix qiymatini qo'shing.
- Docker layer cache uchun `type=gha` ni `mode=max` va aniq `scope` bilan ishlating, Dockerfile'da kam o'zgaradigan qatlamlarni tepaga qo'ying.
