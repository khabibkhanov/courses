---
n: 83
slug: feature-flaglar
title: "Feature flag'lar: deploy va release'ni ajratish"
summary: "Kodni production'ga qo'yish (deploy) va foydalanuvchilarga ko'rsatish (release) ni ajratadigan runtime shartlar: feature flag'lar. Pete Hodgson (Martin Fowler saytida) tasnifi: release, experiment, ops va permissioning toggle'lar, ularning umri va dinamikasi. Flag tuzilmasi (variant, targeting qoidalari, foizli rollout, default), OpenFeature spetsifikatsiyasi (client, provider, evaluation context, targeting key, reason va error code'lar, hook'lar), foizli rollout bucket'i qanday ishlaydi (hash, sticky, bog'liq bo'lmagan to'plamlar). Real k3s klasterida flag'ni ConfigMap orqali o'zgartirish: volume yangilanadi, `subPath` va env o'zgaruvchi esa yo'q. Laboratoriyada `ops.flags` bilan baholash va rollout hisoboti, mashqda bucket funksiyasi."
duration: 55
sources:
  - id: feature-toggles
    note: "Toggle kategoriyalari (release, experiment, ops, permissioning), umr va dinamika, toggle router, toggle'larni o'chirish va ularning narxi, kombinatsiyalarni test qilish"
  - id: openfeature
    note: "Evaluation API (typed methodlar, default value), evaluation context va targeting key, birlashtirish tartibi, reason va error code'lar, provider va hook'lar"
quiz:
  - q: "Jamoa yangi `worker` batch yozuvchisini main'ga merge qildi, deploy qildi va flag orqali faqat 5% tenant uchun yoqdi. Ikki soatdan keyin PostgreSQL'da lock'lar ko'paydi. Eng tez va xavfsiz javob nima?"
    options:
      - "Image'ni oldingi versiyaga rollback qilish, chunki flag production'da yo'lni yopolmaydi"
      - "Flag'ni o'chirish (kill switch): yangi yo'l yangi deploy'siz to'xtaydi"
      - "Hamma pod'larni qayta ishga tushirish: shunda lock'lar va yangi yo'l birga yo'qoladi"
      - "PostgreSQL'ni vertikal masshtablash: kuchliroq serverda lock'lar kamayib ketadi"
    answer: 1
    explain: "Deploy va release ajratilgan: kod allaqachon production'da, qaror esa flag qiymatida. Flag'ni o'chirish provayderning yetkazish vaqti bilan ta'sir qiladi (provayderga bog'liq: soniyalardan minutgacha) va yangi image yig'ish, deploy qilish va rollout kutishni talab qilmaydi. Rollback ham ishlaydi, lekin sekinroq va migratsiyalarga bog'liq."
  - q: "`ops.flags` modelida foizli rollout 10% dan 25% ga o'zgartirildi. Nima kutiladi?"
    options:
      - "Foydalanuvchilarning yarmi variantini almashtiradi, chunki hash qayta hisoblanadi"
      - "Avvalgi 10% yoqilganicha qoladi va ularga qo'shimcha 15% foydalanuvchi qo'shiladi"
      - "Hamma foydalanuvchi qaytadan tasodifiy taqsimlanib, 25% yangidan tanlab olinadi"
      - "Mavjud foydalanuvchilar o'zgarmaydi, 25% chegara yangi kelganlarga qo'llanadi"
    answer: 1
    explain: "Bucket hash(flagKey, salt, userKey) dan chiqadi va foydalanuvchi uchun doimiy. 10% bu bucket < 10000, 25% bu bucket < 25000: birinchi to'plam ikkinchisining ichida. Laboratoriyada 10000 foydalanuvchidan o'zgarganlar 1474 ta, ularning birortasi yoqilgandan o'chmagan. Salt yoki flag key o'zgarsa taqsimot butunlay almashadi."
  - q: "`client.getBooleanValue('new-batch-writer', false, { plan: 'pilot' })` chaqirildi, provider esa foizli rollout flag'ini qaytarishi kerak. Context'da `targetingKey` yo'q. Spetsifikatsiya bo'yicha nima bo'lishi mumkin?"
    options:
      - "Provider tasodifiy foydalanuvchi kalitini yaratib, variantni o'shandan hisoblaydi"
      - "SDK targetingKey o'rniga `plan` atributini avtomatik oladi va bucket hisoblaydi"
      - "Provider `TARGETING_KEY_MISSING` qaytarishi mumkin, SDK esa `false` beradi"
      - "Chaqiruv exception tashlaydi va ushlanmasa, butun so'rov xato bilan yiqiladi"
    answer: 2
    explain: "Targeting key fractional evaluation uchun kerak bo'lishi mumkin; yo'q bo'lsa provider TARGETING_KEY_MISSING qaytaradi. Spetsifikatsiya bo'yicha abnormal holatda default qiymat qaytariladi va details'da error code va reason ERROR bo'ladi. Shuning uchun default'ni xavfsiz variantga qo'ying. Laboratoriya modelida ham xuddi shunday."
  - q: "Flag qiymati ConfigMap'da, pod'da esa uchta yo'l bor: (a) ConfigMap volume, (b) shu volume'dan `subPath` bilan bitta fayl, (c) `valueFrom.configMapKeyRef` env o'zgaruvchi. ConfigMap'da qiymat o'zgartirildi, pod qayta ishga tushirilmadi. Nima ko'rinadi?"
    options:
      - "Uchalasi ham yangilanadi, chunki kubelet ConfigMap'ni muntazam sinxronlaydi"
      - "Env o'zgaruvchi yangilanadi, ikkala fayl esa eski qiymatda qolib ketadi"
      - "Hech biri yangilanmaydi: uchala yo'lda ham pod'ni qayta ishga tushirish kerak"
      - "Faqat (a) volume yangilanadi, `subPath` va env esa eski qiymatda qolaveradi"
    answer: 3
    explain: "Real k3s klasterida o'lchandi: volume ichidagi fayl 44-82 soniyadan keyin yangilandi, `subPath` fayl va env eski qiymatda qoldi (volume yangilangach 70 soniya kutilganda ham). Kubernetes hujjati ham `subPath` mount ConfigMap yangilanishini olmasligini aytadi, env o'zgaruvchilar esa konteyner ishga tushganda o'qiladi."
  - q: "Release toggle uch oy oldin 100% ga chiqarilgan, lekin kodda hali `if (flag)` bor. Qaysi xulosa to'g'ri?"
    options:
      - "Zarari yo'q: doim rost bo'lgan flag kod yo'lini o'zgartirmaydi va test talab qilmaydi"
      - "Bu toggle debt: ikki kod yo'li saqlanadi, flag va eski kodni olib tashlash kerak"
      - "Faqat permissioning toggle'lar qarz bo'ladi, release toggle'ni qoldirsa bo'ladi"
      - "Flag'ni provider'da o'chirib tashlash kifoya, koddagi `if`ga tegmasa ham bo'ladi"
    answer: 1
    explain: "Fowler: toggle'lar inventory va ular narx keltiradi (kod yo'llari, test). Release toggle odatda bir-ikki hafta yashashi kerak. Eskirgan toggle xavfi: boshqa kishi uni tasodifan o'chiradi va 'eski' yo'l ishga tushadi, bu yo'l esa oylardir sinalmagan."
  - q: "`ingest-api` uchun foizli rollout flag'i `bucketBy` sifatida so'rovning IP manzilidan foydalanadi (tekshiruvdan o'tgan foydalanuvchi kaliti yo'q). Qanday muammo kutiladi?"
    options:
      - "Muammo yo'q: IP har bir klient uchun doimiy va noyob bo'lib, bucket o'zgarmaydi"
      - "IP o'zgarsa variant almashadi, NAT ortidagilar esa bitta bucket'ga tushadi"
      - "Ko'p foydalanuvchi IP almashtirgani sari rollout ulushi 100% dan oshib ketadi"
      - "Hash satrdan hisoblanmaydi, shuning uchun IP bilan bucket tanlab bo'lmaydi"
    answer: 1
    explain: "Foizli rollout bucket'i kalit doimiy bo'lgandagina sticky. IP barqaror emas va bir necha foydalanuvchini birlashtiradi. Server tomonda tenant yoki device ID, brauzerda cookie'dagi anonim ID ishlatiladi. Aks holda foydalanuvchi bir sahifada yangi, keyingisida eski interfeysni ko'radi."
task:
  title: "Foizli rollout: hash bilan bucket"
  prompt: |
    `inRollout(flagKey, userKey, percent)` funksiyasini yozing: `percent` (0 dan 100 gacha) foydalanuvchiga `true` qaytarsin.

    - Natija bir foydalanuvchi va flag uchun doim bir xil bo'lsin (deterministik, tasodifsiz).
    - 10% da 10000 foydalanuvchining 10% atrofi yoqilsin: yaxshi taqsimlangan hash kerak (`ops.sha256` dan foydalaning).
    - `percent` oshganda avval yoqilganlar yoqilganicha qolsin (bucket doimiy, chegara `percent * 1000`).
    - Har flag uchun to'plam boshqacha bo'lsin: `flagKey` hash'ga kirsin.

    Starter foydalanuvchi kaliti uzunligidan yomon "hash" yasaydi: hamma `user-N` kalitlari bir necha uzunlikdan iborat, shuning uchun taqsimot buziladi. Testlar 10% va 30% foizlar, 0 va 100 chegaralari, monotonlik va ikki flag mustaqilligini tekshiradi.
  lang: ts
  starter: |
    // Foizli rollout: foydalanuvchi flag'ni ko'radimi?
    // inRollout(flagKey, userKey, percent): percent 0..100.
    // Talablar: (1) bir foydalanuvchi uchun natija doim bir xil (sticky), (2) 10% da foydalanuvchilarning 10% atrofi yoqiladi,
    // (3) percent oshganda avval yoqilganlar yoqilganicha qoladi, (4) har flag uchun to'plam boshqacha (bog'liq emas).
    // Maslahat: ops.sha256(matn) hex satr qaytaradi.
    function inRollout(flagKey: string, userKey: string, percent: number): boolean {
      // TODO: yaxshi hash bilan 0..99999 oralig'idagi bucket hisoblang
      const bucket = (userKey.length * 7919) % 100000;
      return bucket < percent * 1000;
    }

    const users = Array.from({ length: 10000 }, (_, i) => `user-${i + 1}`);
    const on = users.filter((u) => inRollout("new-checkout", u, 10)).length;
    console.log(`10% rollout: ${on} / 10000 yoqildi`);
  solution: |
    // Foizli rollout: foydalanuvchi flag'ni ko'radimi?
    // inRollout(flagKey, userKey, percent): percent 0..100.
    // Talablar: (1) bir foydalanuvchi uchun natija doim bir xil (sticky), (2) 10% da foydalanuvchilarning 10% atrofi yoqiladi,
    // (3) percent oshganda avval yoqilganlar yoqilganicha qoladi, (4) har flag uchun to'plam boshqacha (bog'liq emas).
    // Maslahat: ops.sha256(matn) hex satr qaytaradi.
    function inRollout(flagKey: string, userKey: string, percent: number): boolean {
      const h = ops.sha256(`${flagKey}.${userKey}`).slice(0, 8);
      const bucket = Math.floor((parseInt(h, 16) / 2 ** 32) * 100000);
      return bucket < percent * 1000;
    }

    const users = Array.from({ length: 10000 }, (_, i) => `user-${i + 1}`);
    const on = users.filter((u) => inRollout("new-checkout", u, 10)).length;
    console.log(`10% rollout: ${on} / 10000 yoqildi`);
  solutionNotes: |
    - Bucket `hash(flagKey + userKey)` ning birinchi 32 bitini 0..99999 oralig'iga masshtablashdan chiqadi; `percent * 1000` chegara bo'ladi (100000 bucket, 1% = 1000 bucket).
    - Sticky va monoton bo'lishi uchun bucket foydalanuvchi uchun doimiy bo'lishi kerak, o'zgaradigan faqat chegara. Shuning uchun 10% to'plam 25% to'plamning ichida.
    - `flagKey` hash'ga kiradi, shuning uchun ikkita flag bir xil 10% foydalanuvchini tanlamaydi: ikkalasi ham yoqilganlar 1% atrofida.
    - Uzunlik yoki oxirgi belgi kabi "hash"lar teng taqsimlamaydi; kriptografik hash'ning boshlang'ich qismi deyarli tekis taqsimot beradi.
  checklist:
    - "Bucket hash'dan 0..99999 oralig'ida hisoblanadi"
    - "Chegara percent * 1000, bucket < chegara yoqadi"
    - "flagKey hash'ga kiradi"
    - "0% hech kimni, 100% hammani yoqadi"
---

## Muammo

`worker` navbatdan o'qib PostgreSQL'ga yozadi. Jamoa yozishni tezlashtirish uchun yangi batch yozuvchisini yozdi: bitta INSERT o'rniga 500 qatorlik `COPY`. Kod uch hafta alohida branch'da yashadi, chunki "tayyor emas" edi. Branch main'dan uzoqlashdi, merge'da konflikt bo'ldi va birinchi ishga tushirishda yangi yo'l hamma tenant'ga bir vaqtda chiqdi. Ikki soatdan keyin PostgreSQL'da lock'lar ko'paydi. Orqaga qaytarish uchun image yig'ish, deploy qilish va rollout (53-dars) kutish kerak, ayni paytda migratsiya (41-dars) bilan bog'liq qaror ham bor.

Muammo kodning o'zida emas, ikki qaror bir narsaga bog'langanida: kod production'ga tushganda u foydalanuvchiga ham ko'rinadi. 40-darsda deploy va release ajratilgan: pod'da ishlash bitta, trafik olish boshqa. Progressive delivery (82-dars) buni trafik darajasida qiladi. Feature flag buni kod darajasida qiladi: yangi kod production'da, lekin `if` orqasida, `if` qiymatini esa deploy qilmasdan o'zgartirish mumkin. Dars flag'lar qanday tuzilganini, ularni OpenFeature orqali qanday ishlatishni va foizli rollout ichida nima borligini ko'rsatadi.

## Asosiy g'oya

### Flag nima va nima uchun

Feature flag: kod yo'lini runtime'da tanlaydigan shart, qiymati konfiguratsiyadan keladi. Pete Hodgson maqolasi toggle'larni ikki o'q bo'yicha tasniflaydi: umri (necha vaqt yashaydi) va dinamikasi (qaror qanchalik tez-tez o'zgaradi: har so'rovda yoki faqat deploy paytida). To'rt kategoriya:

| Kategoriya | Nima uchun | Umri | Qaror |
|---|---|---|---|
| Release toggle | Tugallanmagan kodni main'ga qo'yish (trunk-based development), tayyor bo'lganda yoqish | Bir-ikki hafta | Asosan statik |
| Experiment toggle | A/B yoki ko'p variantli test: foydalanuvchi doim bir guruhda | Soatlardan haftalargacha | Har so'rovda, konfiguratsiya statik |
| Ops toggle | Operator tizimni muammoda yoki yuklamada yoqish yoki o'chirish (kill switch) | Odatda qisqa, ba'zi kill switch'lar doimiy | Tez o'zgarishi kerak, redeploy'siz |
| Permissioning toggle | Bepul, pullik, beta, ichki foydalanuvchilar uchun funksiyalar | Yillar | Har so'rovda |

Flag'larning hammasi bir xil emas: release toggle qisqa umrli va jamoa ichida, permissioning toggle esa mahsulot qismi. Bitta umumiy "flag" tushunchasi ikkalasiga bir xil ishlov berishga olib keladi va natijada eskirgan release toggle'lar yillar turadi.

### Flag tuzilmasi

Odatda flag quyidagilardan iborat: kalit (`new-batch-writer`), variantlar (`on`, `off`, yoki satr/son/JSON), default variant, targeting qoidalari (kontekst atributlariga shartlar: `tenant` ro'yxatda, `plan == "pilot"`) va foizli rollout. Baholash natijasi faqat qiymat emas: variant nomi va reason (qiymat nega shunday: qoida mos keldi, foizli taqsimot, default, flag o'chirilgan, xato). Reason'siz qiymat debug qilib bo'lmaydi.

### OpenFeature

Flag provayderlari (LaunchDarkly, Unleash, flagd, o'zingizning ConfigMap'ingiz) har xil API beradi. OpenFeature shu API'ni vendor'dan mustaqil qiladi (CNCF loyihasi, spetsifikatsiya hujjatda). Qismlar:

- **Client** typed metodlarni beradi: `getBooleanValue`, `getStringValue`, `getNumberValue`, `getObjectValue` va tafsilotli `get...Details`. Parametrlar: flag key, default value (majburiy), ixtiyoriy evaluation context va options.
- **Provider** haqiqiy flag tizimiga ulanadi va qiymatni hal qiladi (resolve). Provider almashsa, ilova kodi o'zgarmaydi.
- **Evaluation context** baholash uchun ma'lumot: ixtiyoriy `targetingKey` (baholash sub'ekti, ya'ni foydalanuvchi, tenant, qurilma) va boshqa atributlar. Spetsifikatsiyaga ko'ra context shu tartibda birlashadi: API (global, eng past ustunlik), transaction, client, invocation, before hook'lar (eng yuqori).
- **Hook'lar** baholash hayot siklining to'rt nuqtasida ishlaydi: `before`, `after`, `error`, `finally`. Ular context'ga ma'lumot qo'shish, qiymatni tekshirish, telemetriya va log uchun ishlatiladi.
- **Evaluation details** qiymatdan tashqari `flagKey`, `variant`, `reason` va xato bo'lsa `errorCode` ni qaytaradi. Standart reason'lar: `STATIC`, `DEFAULT`, `TARGETING_MATCH`, `SPLIT`, `CACHED`, `DISABLED`, `UNKNOWN`, `STALE`, `ERROR`. Xato kodlaridan: `PROVIDER_NOT_READY`, `FLAG_NOT_FOUND`, `PARSE_ERROR`, `TYPE_MISMATCH`, `TARGETING_KEY_MISSING`, `INVALID_CONTEXT`, `GENERAL`.

Abnormal holatda (provider yo'q, flag topilmadi, tur mos kelmadi) client default qiymatni qaytaradi, exception tashlamaydi. Shuning uchun default qiymat qaror: xato bo'lganda eski, xavfsiz yo'l ishlashi kerak.

Node.js server SDK'da (`@openfeature/server-sdk`) shunday ko'rinadi. Bu kod laboratoriyada ishlamaydi (kutubxona o'rnatilmagan), hujjat misollariga mos yozilgan:

```ts
import { OpenFeature } from "@openfeature/server-sdk";

await OpenFeature.setProviderAndWait(new YourProvider());   // provider tayyor bo'lguncha kutadi
const client = OpenFeature.getClient("worker");

export async function pickWriter(tenantId: string, plan: string) {
  const useBatch = await client.getBooleanValue(
    "new-batch-writer",
    false,                                   // default: eski, sinalgan yo'l
    { targetingKey: tenantId, plan },        // evaluation context
  );
  return useBatch ? batchWriter : singleInsertWriter;
}
```

Hujjatga ko'ra `targetingKey` baholash sub'ektini aniqlaydi va provider foizli taqsimot yoki qoidalar uchun undan foydalanishi mumkin.

### Release, deploy va qaror

Flag bilan release jarayoni boshqacha: yangi kod `off` holatida deploy qilinadi, keyin ichki foydalanuvchilar, pilot tenant'lar, 5%, 25%, 100% ga bosqichma-bosqich yoqiladi. Har qadamda metrikalar (82-dars): qaysi variant qaysi xato ulushini beryapti. Agar flag variantini metrika va trace label'iga qo'shsangiz (kam kardinalli qiymat: `on` yoki `off`, tenant ID emas), flag rollout'ini ham canary tahlili kabi tahlil qilish mumkin (98-dars: kardinallik).

## Chuqurroq: bucket, yetkazish va qarz

### Foizli rollout ichida

Provider foydalanuvchini ishonchli ravishda bir guruhga qo'yishi kerak. Standart usul: `hash(flagKey + salt + userKey)` ni 0 dan N gacha songa aylantirish (bucket) va variantlarni intervallarga bo'lish. 10% yoqilgan bo'lsa, bucket birinchi 10% oraliqda bo'lganlar yoqiladi. Natijalar:

- **Sticky.** Bir foydalanuvchi uchun bucket doimiy, shuning uchun u har so'rovda bir xil variantni oladi.
- **Monoton.** 10% dan 25% ga o'tganda avval yoqilganlar yoqilganicha qoladi, chunki oraliq faqat kengayadi.
- **Mustaqillik.** `flagKey` (va ixtiyoriy salt) hash'ga kirgani uchun ikki flag bir xil 10% foydalanuvchini tanlamaydi. Aks holda doim bir xil odamlar hamma tajribaning "quyon" bo'lib qoladi.
- **Kalit tanlovi.** Kalit barqaror bo'lishi kerak. Foydalanuvchi ID, tenant yoki qurilma ID yaxshi; IP yoki so'rov ID yomon (flicker). Telemetriya tizimida qurilma ID tabiiy tanlov, lekin bitta tenant ichidagi hamma qurilma bir xil ishlashi kerak bo'lsa, tenant ID tanlanadi.
- **Salt o'zgarishi.** Salt yoki flag key o'zgarsa, hamma bucket qayta taqsimlanadi: bu yangi tajriba boshlash uchun ishlatiladi, rollout paytida emas.

Modeldagi bucket SHA-256 ning boshlang'ich qismidan olinadi; real SDK'lar o'z hash formulalarini ishlatadi, shuning uchun model bilan aynan bir xil foydalanuvchilar chiqmaydi, lekin xossalar (sticky, monoton, mustaqil) bir xil.

### Flag qiymati pod'ga qanday yetib boradi

Flag o'zgargach ilova uni qancha vaqtda ko'radi? Provider ikki yo'l bilan oladi: polling (har N soniyada so'raydi) yoki streaming (server o'zgarishni yuboradi). Oddiy holat: flag fayl yoki ConfigMap, Kubernetes uni pod'ga ulaydi. Bu yerda uchta turli xulq bor (quyida real klasterda ko'rasiz): ConfigMap volume yangilanadi (kubelet eventual yangilaydi, hujjatga ko'ra kechikish kubelet sync davri va cache tarqalish kechikishi yig'indisiga teng bo'lishi mumkin), `subPath` bilan ulangan fayl yangilanmaydi, env o'zgaruvchi esa konteyner ishga tushganda o'qiladi va keyin o'zgarmaydi.

Provider xizmatiga ulanish uzilsa nima bo'ladi? SDK yoki provider odatda oxirgi bilgan qiymatni (yoki cache'ni, reason `STALE` yoki `CACHED`) ishlatadi, ilk ishga tushishda esa default'ni. Flag xizmati yiqilganda ilova ham yiqilmasligi kerak: default qiymatni va provider kechikishini (timeout) alohida tekshiring.

### Testlash va toggle qarzi

Har flag kod yo'llari sonini ikki baravar oshiradi. Fowler hamma kombinatsiyani sinab bo'lmasligini ta'kidlaydi va tavsiya qiladi: kutilgan production konfiguratsiyasi, rejalashtirilgan release konfiguratsiyasi, qaytish (fallback) konfiguratsiyasi, ba'zan hamma yoqilgan. "Off" eski, "on" yangi xulq degan kelishuv xatoni kamaytiradi.

Toggle inventory'dir: har biri egasi, sanasi va olib tashlash rejasi bilan. Hodgson usullari: toggle yaratilganda olib tashlash vazifasini backlog'ga qo'yish, tugash sanasi (hatto muddati o'tganda test yiqilishi), umumiy toggle sonini cheklash. Olib tashlash degani flag'ni ham, `if` ni ham, eski kod yo'lini ham o'chirish.

### Xavfsizlik va chegaralar

- Flag permissioning vositasi bo'lishi mumkin, lekin avtorizatsiya emas: huquq tekshiruvi serverda alohida bo'lishi kerak (116-dars).
- Brauzerga yuboriladigan flag qiymatlari foydalanuvchiga ko'rinadi: ichki loyiha nomlari va secret'lar flag qiymatida bo'lmasin.
- Sxema o'zgarishi flag bilan boshqarilmaydi: yangi yo'l yangi ustunni yozsa, ustun oldin qo'shilgan bo'lishi kerak (expand va contract, 41-dars). Flag faqat xulqni almashtiradi.

## Misol: ConfigMap, baholash va rollout hisoboti

Real tajriba: k3s, namespace `l83` (keyin o'chirildi). `flags` ConfigMap'ida `new-batch-writer: "off"`. Pod uni volume sifatida `/flags` ga ulaydi. Qiymatni navbat bilan `on` va `off` ga o'zgartirib, pod ichidagi fayl yangilanguncha necha soniya o'tishini 6 marta o'lchadik (har 0.5 soniyada `kubectl exec ... cat`):

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
s=$(date +%s.%N)
kubectl -n l83 patch cm flags --type merge -p '{"data":{"new-batch-writer":"on"}}'
until [ "$(kubectl -n l83 exec api -- cat /flags/new-batch-writer)" = on ]; do sleep 0.5; done
echo "$(echo "$(date +%s.%N) - $s" | bc) s"       # 6 marta, on va off navbatma-navbat
```

```text
trial 1: 43.988356496 s
trial 2: 69.977424846 s
trial 3: 81.940317648 s
trial 4: 56.212572306 s
trial 5: 54.666409879 s
trial 6: 72.956574191 s
```

Fayl 44 dan 82 soniyagacha kechikib yangilandi. Bu ConfigMap volume'ning eventual consistency'si: hujjatga ko'ra kechikish kubelet sync davri va cache tarqalish kechikishi yig'indisiga teng bo'lishi mumkin. Bu darsni tayyorlashda yana bir marta o'lchaganda 2 soniya ham, 75 soniya ham chiqdi: kechikish kubelet sync fazasiga bog'liq va oldindan aytib bo'lmaydi. "Flagni o'zgartirdim, darhol ishlaydi" deb o'ylash xato: ConfigMap orqali flag yetkazish minut darajasidagi kechikishga ega. Ikkinchi pod bir vaqtda uch yo'lni sinaydi: volume, `subPath` fayl va `configMapKeyRef` env o'zgaruvchi:

```yaml
    env:
    - name: NEW_BATCH_WRITER
      valueFrom: { configMapKeyRef: { name: flags, key: new-batch-writer } }
    volumeMounts:
    - { name: flags, mountPath: /flags }
    - { name: flags, mountPath: /sub/new-batch-writer, subPath: new-batch-writer }
```

Qiymat `on` edi. Uni `off` ga qaytarib, volume yangilangach yana 70 soniya kutib uchalasini ham o'qiymiz:

```bash
kubectl -n l83 patch cm flags --type merge -p '{"data":{"new-batch-writer":"off"}}'
# ... volume 'off' bo'lguncha kutish va yana 70 s ...
echo "dir=$(kubectl -n l83 exec api2 -- cat /flags/new-batch-writer) subPath=$(kubectl -n l83 exec api2 -- cat /sub/new-batch-writer) env=$(kubectl -n l83 exec api2 -- printenv NEW_BATCH_WRITER)"
```

```text
dir=off subPath=on env=on
```

Volume (`dir`) `off` bo'ldi, `subPath` bilan ulangan fayl va env o'zgaruvchi esa `on` da qoldi. Bu hujjatdagi qoidaga mos: `subPath` mount yangilanishni olmaydi, env faqat konteyner start'ida o'qiladi. Natija: ConfigMap'ni flag manbai sifatida ishlatsangiz, fayl volume sifatida (butun papka) ulang va SDK/provider uni qayta o'qisin; kechikish minut darajasida bo'lishini hisobga oling. Env va `subPath` flag'lari faqat redeploy bilan o'zgaradi, ya'ni ular flag emas, konfiguratsiya. Soniyalarda ta'sir qilishi kerak bo'lgan kill switch uchun polling yoki streaming provider (flagd, Unleash kabi) kerak.

Endi baholash. `ops.flags.evaluate` OpenFeature reason nomlarini ishlatadi. Flag'da ikkita qoida (ichki jamoa, UZ'dagi pilot tenant'lar) va 10% foizli rollout bor:

```ops run
const flag = (pct: number) => ({
  key: "new-batch-writer", variants: { on: true, off: false }, defaultVariant: "off",
  rules: [
    { name: "internal", if: [{ attr: "team", op: "eq", value: "internal" }], serve: "on" },
    { name: "uz-pilot", if: [{ attr: "country", op: "in", values: ["UZ"] }, { attr: "plan", op: "eq", value: "pilot" }], serve: "on" },
  ],
  fallthrough: { rollout: { on: pct, off: 100 - pct } },
});
const f10 = flag(10);
const show = (ctx: Record<string, unknown>, f = f10) => console.log(JSON.stringify(ops.flags.evaluate(f, ctx)));
show({ key: "tenant-1", team: "internal" });
show({ key: "tenant-2", country: "UZ", plan: "pilot" });
show({ key: "tenant-3" });
show({});
show({ key: "tenant-3" }, { ...f10, enabled: false } as any);
```

```text
{"value":true,"variant":"on","reason":"TARGETING_MATCH","rule":"internal"}
{"value":true,"variant":"on","reason":"TARGETING_MATCH","rule":"uz-pilot"}
{"value":false,"variant":"off","reason":"SPLIT","bucket":54818}
{"value":false,"variant":"off","reason":"ERROR","errorCode":"TARGETING_KEY_MISSING"}
{"value":false,"variant":"off","reason":"DISABLED"}
```

Birinchi ikki qator qoidaga mos keldi (`TARGETING_MATCH`, qaysi qoida ekani ko'rinadi). Uchinchi tenant hech qaysi qoidaga mos kelmadi va foizli taqsimotga tushdi (`SPLIT`, bucket 0 dan 99999 gacha, 10% bu bucket < 10000: bu yerda bucket yuqori, shuning uchun `off`). To'rtinchi chaqiruvda targeting key yo'q: provider `TARGETING_KEY_MISSING` bilan javob beradi, qiymat default'ga (`off`) tushadi, reason `ERROR`. Oxirgi qatorda flag boshqaruv panelida o'chirilgan (kill switch): reason `DISABLED`, qoidalar ham, rollout ham hisobga olinmaydi. Kill switch shu qadar tez va aniq ishlaydi, chunki baholash qoidalardan oldin `enabled` ni tekshiradi.

Endi 10000 foydalanuvchi bo'yicha taqsimot. Rollout 5%, 25% va 50% da, undan keyin 10% dan 25% ga oshirishda kimlar variantini almashtirishi va ikki flag'ning mustaqilligi:

```ops run
const flag = (key: string, pct: number) => ({
  key, variants: { on: true, off: false }, defaultVariant: "off",
  fallthrough: { rollout: { on: pct, off: 100 - pct } },
});
for (const p of [5, 25, 50]) ops.flags.rolloutReport(flag("new-batch-writer", p), 10000);
const r = ops.flags.rolloutReport(flag("new-batch-writer", 25), 10000, { compareTo: flag("new-batch-writer", 10), print: false });
console.log("10% -> 25%: variant o'zgargan", r.changed, ", yoqilgandan o'chganlar", r.changedFromNonDefault);
let a = 0, both = 0;
for (let i = 1; i <= 10000; i++) {
  const u = { key: `tenant-${i}` };
  const x = ops.flags.evaluate(flag("flag-a", 10), u).variant === "on";
  const y = ops.flags.evaluate(flag("flag-b", 10), u).variant === "on";
  if (x) a++;
  if (x && y) both++;
}
console.log(`flag-a yoqilgan: ${a}, ikkala flag ham yoqilgan: ${both}`);
```

```text
flag new-batch-writer: 10000 foydalanuvchi; sabablar: SPLIT=10000
 variant | users | %
---------+-------+-------
 on      | 489   | 4.89
 off     | 9511  | 95.11
flag new-batch-writer: 10000 foydalanuvchi; sabablar: SPLIT=10000
 variant | users | %
---------+-------+-------
 on      | 2499  | 24.99
 off     | 7501  | 75.01
flag new-batch-writer: 10000 foydalanuvchi; sabablar: SPLIT=10000
 variant | users | %
---------+-------+-------
 on      | 5045  | 50.45
 off     | 4955  | 49.55
10% -> 25%: variant o'zgargan 1474 , yoqilgandan o'chganlar 0
flag-a yoqilgan: 990, ikkala flag ham yoqilgan: 96
```

5%, 25% va 50% da yoqilganlar nisbati 10000 foydalanuvchida kutilgan foizga yaqin (tabiiy tebranish bilan). `10% -> 25%`: 1474 foydalanuvchi variantini o'zgartirdi (`off` dan `on` ga), yoqilgandan o'chganlar nol: rollout monoton va sticky. Oxirgi qatorda `flag-a` 10% ni yoqdi, ikkala flag ham yoqilganlar esa bu to'plamning 10% ga yaqini (1% atrofida), ya'ni bog'liq emas. Model SHA-256 asosida; real provayder boshqa hash ishlatadi, shuning uchun alohida foydalanuvchining varianti model bilan mos kelmaydi, xossalar esa mos.

### Mashq: inRollout

Bucket funksiyasini o'zingiz yozing. Starter kalit uzunligidan "hash" yasaydi va 10% da hech kimni yoqmaydi:

```ops run
// Foizli rollout: foydalanuvchi flag'ni ko'radimi?
// inRollout(flagKey, userKey, percent): percent 0..100.
// Talablar: (1) bir foydalanuvchi uchun natija doim bir xil (sticky), (2) 10% da foydalanuvchilarning 10% atrofi yoqiladi,
// (3) percent oshganda avval yoqilganlar yoqilganicha qoladi, (4) har flag uchun to'plam boshqacha (bog'liq emas).
// Maslahat: ops.sha256(matn) hex satr qaytaradi.
function inRollout(flagKey: string, userKey: string, percent: number): boolean {
  // TODO: yaxshi hash bilan 0..99999 oralig'idagi bucket hisoblang
  const bucket = (userKey.length * 7919) % 100000;
  return bucket < percent * 1000;
}

const users = Array.from({ length: 10000 }, (_, i) => `user-${i + 1}`);
const on = users.filter((u) => inRollout("new-checkout", u, 10)).length;
console.log(`10% rollout: ${on} / 10000 yoqildi`);
```

```ops test
const U = Array.from({ length: 10000 }, (_, i) => `user-${i + 1}`);
const count = (flag: string, pct: number) => U.filter((u) => inRollout(flag, u, pct)).length;
check("10% da 10000 foydalanuvchidan 900-1100 tasi yoqiladi", () => { const n = count("new-checkout", 10); return n >= 900 && n <= 1100; });
check("30% da 2800-3200 tasi yoqiladi (boshqa flag nomi bilan)", () => { const n = count("fast-search", 30); return n >= 2800 && n <= 3200; });
check("0% hech kimni, 100% hammani yoqadi", () => count("x", 0) === 0 && count("x", 100) === 10000);
check("sticky: bir xil kirish doim bir xil natija", () => U.slice(0, 200).every((u) => inRollout("new-checkout", u, 25) === inRollout("new-checkout", u, 25)));
check("10% dan 25% ga oshganda avval yoqilganlar yoqilganicha qoladi", () => U.every((u) => !inRollout("new-checkout", u, 10) || inRollout("new-checkout", u, 25)));
check("ikki flag bog'liq emas: ikkalasi ham yoqilganlar 10% * 10% = 1% atrofida", () => {
  const both = U.filter((u) => inRollout("flag-a", u, 10) && inRollout("flag-b", u, 10)).length;
  return both > 40 && both < 200;
});
```

## Qachon qo'llamaslik kerak

- **Hamma narsani flag qilish.** Har flag kod yo'lini ikki baravar oshiradi. Sodda refaktoring, kutubxona yangilanishi yoki kichik tuzatish uchun flag kerak emas: oddiy deploy va tez rollback (53-dars) yetarli.
- **Uzoq yashaydigan release toggle.** Toggle qarzi to'planadi, eskirgan toggle'lar noaniq xatti-harakat beradi. Release toggle'ga muddat va egasi bering, to'liq yoqilgach olib tashlang.
- **Sxema yoki qaytarilmaydigan o'zgarishlar.** Flag kodni almashtiradi, ma'lumotlar bazasini emas. Eski va yangi yo'l bitta sxema bilan ishlamasa, flag orqasiga yashirish yordam bermaydi (41-dars).
- **Xavfsizlik chegarasi sifatida.** Flag qiymati va targeting qoidalari xavfsizlik nazorati emas. Foydalanuvchi huquqi serverda tekshirilsin.
- **Flag xizmatiga qattiq bog'liqlik.** Provider uzilganda ilova yiqilmasligi uchun default qiymatlar xavfsiz va timeout qisqa bo'lsin. Flag provider'i kritik yo'lda ishlashi kerak bo'lsa, uni alohida mavjudlik talabi bilan ko'ring.
- **Canary o'rniga.** Flag foydalanuvchilar to'plamini boshqaradi, pod'larni emas. Yangi versiya xotira sizdirsa yoki yuklamani buzsa, buni faqat pod darajasidagi canary (82-dars) ushlaydi.

## Production'da

- **Flag inventory.** Har flag: egasi, turi (release, ops, experiment, permissioning), yaratilgan sana, olib tashlash sanasi. Muddati o'tgan release toggle'lar uchun alert yoki test.
- **Qaror izi.** Hook yoki middleware orqali har baholashning variant, reason va flag key'ini log va trace'ga yozing (kardinallik: `tenant` emas, `variant` label'i). Qaysi so'rov qaysi yo'ldan o'tganini bilmasdan xatoni tushuntirib bo'lmaydi.
- **Kill switch mashqi.** Production'dagi ops toggle'larni muntazam sinab ko'ring: o'chirish necha soniyada hamma pod'larda ta'sir qiladi? Provayder polling oralig'i va ConfigMap volume kechikishini (yuqorida 44-82 soniya) o'lchang.
- **Default'lar.** Har chaqiruvdagi default qiymat eski, sinalgan yo'l bo'lsin. `FLAG_NOT_FOUND`, `PROVIDER_NOT_READY` va `TYPE_MISMATCH` xatolari sonini kuzating: u konfiguratsiya yoki integratsiya muammosi belgisi.
- **Rollout tartibi.** Ichki foydalanuvchilar, pilot tenant'lar, 5%, 25%, 100%; har qadam oldidan metrika (xato ulushi, latency, yozuv kechikishi) yaxshi ekanini tekshiring. Salt'ni rollout paytida o'zgartirmang.
- **Checklist.** Flag egasi va muddati bor; default xavfsiz; kalit barqaror (tenant yoki device ID); variant telemetriyaga yoziladi; kill switch sinalgan; ConfigMap flag volume sifatida ulangan (env yoki `subPath` emas); flag 100% ga chiqqach kod va flag o'chiriladi.

## Xulosa

- Feature flag deploy va release'ni ajratadi: kod `off` holatida production'ga tushadi, yoqish esa runtime qarori. Kill switch redeploy'siz ishlaydi.
- Toggle'lar to'rt turga bo'linadi (release, experiment, ops, permissioning) va umri hamda dinamikasi farq qiladi; release toggle qisqa yashashi va olib tashlanishi kerak.
- OpenFeature vendor'dan mustaqil API beradi: typed client, provider, evaluation context (`targetingKey`), hook'lar va `reason` bilan details. Xatoda default qiymat qaytadi, shuning uchun default xavfsiz bo'lsin.
- Foizli rollout bucket'i hash(flag key, salt, kalit) dan chiqadi: sticky, monoton va flag'lar orasida mustaqil. Kalit barqaror bo'lishi shart.
- ConfigMap'dagi flag volume sifatida yangilanadi, lekin kechikish bilan (bu klasterda 6 o'lchovda 44-82 soniya), `subPath` va env esa pod qayta ishga tushguncha eski qiymatda qoladi.
- Flag sxema o'zgarishini hal qilmaydi va xavfsizlik chegarasi emas; toggle qarzi inventory, muddat va olib tashlash bilan boshqariladi.
