---
n: 48
slug: controller
title: "Controller pattern: informer, workqueue va level-triggered mantiq"
summary: "43-darsdagi reconciliation loop ichidan qanday tuzilgan: Reflector list va watch qiladi, DeltaFIFO va indexer lokal kesh hosil qiladi, event handler obyektni emas, faqat `namespace/name` kalitini workqueue'ga qo'yadi, worker kalit bo'yicha keshdan hozirgi holatni o'qib `sync` qiladi. Workqueue nega takrorni birlashtiradi va bir kalitni ikki worker'ga bermaydi, xato bo'lsa rate limiter qanday kechiktiradi. Nega level-triggered mantiq o'tkazib yuborilgan voqeaga chidamli, ReplicaSet controller'ning expectations mexanizmi nima uchun kerak. ownerReferences, garbage collector, background, foreground va orphan o'chirish va adoption real k3s klasterida ko'rsatiladi. Laboratoriyada workqueue yoziladi."
duration: 55
sources:
  - id: k8s-controller
    note: "Controller ta'rifi: desired state'ni current state'ga yaqinlashtiradigan sikl, ishni API server orqali qilish"
  - id: sample-controller
    note: "client-go komponentlari: Reflector, DeltaFIFO, Informer, Indexer, event handler va workqueue o'rtasidagi bog'liqlik"
  - id: k8s-gc
    note: "Owner references, cascading deletion (foreground va background), orphan dependent'lar"
quiz:
  - q: "ReplicaSet controller'ning watch ulanishi bir daqiqaga uzildi. Shu vaqt ichida bitta pod o'chdi, `DELETED` xabarini controller hech qachon olmadi. Ulanish tiklangach nima bo'ladi?"
    options:
      - "Pod abadiy yo'qolgan bo'lib qoladi: voqea o'tib ketgan, uni qayta aytadigan hech kim yo'q"
      - "Controller `DELETED` xabarini boshqa controller'dan so'raydi"
      - "Reflector qayta `list` qiladi va keshni yangilaydi, keyingi `sync` keshdan hozirgi pod sonini o'qib kamomadni topadi va yangi pod yaratadi"
      - "Kubernetes barcha pod'larni qayta ishga tushiradi"
    answer: 2
    explain: "Controller voqealar tarixiga emas, hozirgi holatga qaraydi (level-triggered). Uzilgandan keyin Reflector qayta list qiladi, shuning uchun o'tkazib yuborilgan voqea kesh holatida baribir ko'rinadi. Voqeaga tayanadigan (edge-triggered) tizimda bu xato doimiy bo'lardi. Boshqa variantlar mavjud mexanizm emas."
  - q: "Laboratoriyada 6 pod yaratilganda ReplicaSet uchun 28 ta voqea keldi, lekin bitta worker 3 marta `sync` qildi. Voqealar qayerda 'yo'qoldi'?"
    options:
      - "Voqealar tashlab yuborildi, shuning uchun controller ishonchsiz"
      - "Event handler faqat kalit (`default/web-cc4df8f46`) qo'yadi, workqueue esa navbatda turgan bir xil kalitni qaytadan qo'shmaydi. Sync har safar keshdan hozirgi holatni o'qiydi, shuning uchun bitta sync ko'p voqeani qoplaydi"
      - "Har sync 28 ta pod'ni bir vaqtda ishlaydi"
      - "ReplicaSet controller voqealarning faqat har o'ninchisini oladi"
    answer: 1
    explain: "Hech narsa yo'qolmadi: har voqea kalitni navbatga qo'yadi, takrorlar birlashadi. Sync voqea mazmuniga emas, obyektning hozirgi holatiga qaraydi, shuning uchun bitta sync 28 ta o'zgarishning natijasini ko'radi. Shu sababli handler'larda 'nima o'zgardi' degan mantiq yozilmaydi."
  - q: "Worker `default/web-rs` kalitini qayta ishlayapti (hali `Done` chaqirilmagan). Shu paytda yana ikki marta `Add(\"default/web-rs\")` bo'ldi. Workqueue nima qiladi?"
    options:
      - "Ikkinchi worker'ga shu kalitni darhol beradi, parallel ishlash tezroq"
      - "Ikkala qo'shishni ham navbatga qo'yadi va kalit uch marta ishlanadi"
      - "Qo'shishlarni tashlab yuboradi, chunki kalit allaqachon ishlanyapti"
      - "Kalitni `dirty` deb belgilaydi va navbatga qo'ymaydi; `Done` chaqirilgach bitta marta qayta navbatga qo'yadi. Shu tufayli bir kalit bir vaqtda ikki worker'da ishlamaydi va yangi o'zgarish yo'qolmaydi"
    answer: 3
    explain: "Bu client-go workqueue'ning 'stingy' xossasi: bitta kalit parallel ishlanmaydi, navbatdagi takrorlar birlashadi, ishlanayotgan kalitga kelgan yangi Add esa Done'dan keyin bir marta qayta ishlanadi. Tashlab yuborish yangi o'zgarishni yo'qotardi, parallel ishlash esa bir obyektda ikki sync'ni to'qnashtirardi."
  - q: "Controller'ning `sync` funksiyasi xato qaytardi (masalan, API 409 Conflict). Default rate limiter bilan nima bo'ladi?"
    options:
      - "Kalit bir zumda qayta ishlanadi va cheksiz tez-tez takrorlanadi"
      - "Kalit `AddRateLimited` bilan qaytariladi: shu kalit uchun kutish 5 ms dan boshlab har xatoda ikki baravar oshadi (yuqori chegara 1000 s), umumiy qayta urinishlar esa 10 qps token bucket bilan cheklanadi"
      - "Kalit navbatdan butunlay o'chiriladi va keyingi voqeagacha ishlanmaydi"
      - "Controller to'xtaydi va qayta ishga tushirishni kutadi"
    answer: 1
    explain: "client-go DefaultControllerRateLimiter ikki limiter'ning maksimumi: kalit bo'yicha eksponensial (5 ms, 1000 s) va umumiy token bucket (10 qps, 100 burst). Muvaffaqiyatli sync'dan keyin `Forget` hisoblagichni nolga tushiradi. Kalit o'chirilmaydi va controller to'xtamaydi."
  - q: "`kubectl delete deployment web --cascade=orphan` dan keyin nima ko'rinadi va keyin xuddi shu selector'li `web` Deployment'ini qayta apply qilsangiz nima bo'ladi?"
    options:
      - "Hammasi o'chadi, orphan faqat nomi uchun"
      - "ReplicaSet va pod'lar `ownerReferences`siz qoladi (ular ishlashda davom etadi); yangi Deployment selector va template mosligi bo'yicha ReplicaSet'ni qayta egallaydi (adoption), pod'lar qayta yaratilmaydi"
      - "Pod'lar qoladi, lekin ReplicaSet o'chadi"
      - "Yangi Deployment doim yangi ReplicaSet va yangi pod'lar yaratadi, eskilari abadiy qoladi"
    answer: 1
    explain: "Orphan rejimida garbage collector dependent'larning owner reference'ini olib tashlaydi, o'zini o'chirmaydi. Adoption selector'ga mos egasiz obyektni controller o'ziga oladi; real klasterda pod'larning yaratilgan vaqti va nomlari o'zgarmadi. Faqat pod'lar qolib ReplicaSet o'chadigan rejim yo'q."
  - q: "ReplicaSet controller `replicas: 5` uchun 5 ta pod yaratish so'rovini yubordi, lekin informer keshi hali ularni ko'rmaydi. Keyingi sync keshdan 0 pod o'qiydi. Expectations bo'lmasa nima bo'lardi?"
    options:
      - "Controller yana 5 ta pod yaratardi va kesh yetib kelgach 10 ta pod bo'lardi"
      - "Hech narsa: API server dublikatni rad etadi"
      - "Controller to'xtab qolardi"
      - "Pod'lar o'chirilardi"
    answer: 0
    explain: "Kesh API'dan biroz orqada (eventual consistency). Expectations controller o'zi yaratgan, lekin hali keshda ko'rinmagan pod'larni hisoblaydi va ular ko'ringuncha (yoki 5 daqiqalik timeout o'tguncha) shu ReplicaSet'ni sync qilmaydi. Pod nomlari `generateName` bilan tasodifiy, shuning uchun server dublikatni rad etmaydi."
  - q: "`kubectl delete deployment web --cascade=foreground` paytida Deployment va ReplicaSet `deletionTimestamp` va `foregroundDeletion` finalizer bilan turibdi, pod'lar hali to'xtayapti. Bu nimani anglatadi?"
    options:
      - "Deployment qotib qoldi va uni qo'lda o'chirish kerak"
      - "Finalizer owner'ni API'dan olib tashlashni dependent'lar (`blockOwnerDeletion: true`) o'chguncha to'xtatib turibdi; pod'lar to'liq to'xtagach ReplicaSet, keyin Deployment yo'qoladi"
      - "Finalizer pod'larni o'chirishdan saqlayapti"
      - "Foreground rejimida owner dependent'lardan oldin darhol yo'qoladi"
    answer: 1
    explain: "Foreground'da owner 'o'chirilmoqda' holatiga o'tadi, garbage collector avval dependent'larni o'chiradi, keyin owner'dan finalizer'ni olib tashlaydi. Background rejimi aksincha: owner darhol yo'qoladi, dependent'lar ortidan tozalanadi. Qotib qolish emas, kutish ataylab."
task:
  title: "Workqueue: takrorni birlashtirish va parallel ishlanmaslik"
  prompt: |
    `WorkQueue` klassini yozing: client-go workqueue'ning ma'nosi, kalitlar satr.

    - `add(key)`: kalit navbatda allaqachon bo'lsa, takror qo'shilmaydi. Kalit hozir ishlanayotgan bo'lsa, navbatga qo'yilmaydi, faqat `dirty` deb belgilanadi.
    - `get()`: navbatdagi eng eski kalitni qaytaradi va uni "ishlanayotgan" deb belgilaydi; navbat bo'sh bo'lsa `undefined`.
    - `done(key)`: kalit ishlanishi tugadi. Agar ishlanayotgan paytda `add` bo'lgan bo'lsa, kalit navbat oxiriga qaytariladi (bir marta).
    - `length`: navbatdagi kalitlar soni (ishlanayotganlar kirmaydi).

    Starter takrorni birlashtirmaydi va `done` hech narsa qilmaydi. Testlar tartib (FIFO), takrorlarning birlashishi, ishlanayotgan kalitni ikkinchi marta bermaslik va `done`dan keyin qayta navbatga tushishni tekshiradi.
  lang: ts
  starter: |
    class WorkQueue {
      private items: string[] = [];

      add(key: string): void {
        // TODO: takrorni birlashtiring; ishlanayotgan kalitni dirty deb belgilang
        this.items.push(key);
      }

      get(): string | undefined {
        // TODO: kalitni "ishlanayotgan" deb belgilang
        return this.items.shift();
      }

      done(key: string): void {
        // TODO: dirty bo'lsa qayta navbatga qo'ying
      }

      get length(): number {
        return this.items.length;
      }
    }

    const q = new WorkQueue();
    for (const k of ["default/web", "default/api", "default/web", "default/web"]) q.add(k);
    console.log("navbat uzunligi:", q.length);
    const first = q.get()!;
    q.add(first);
    q.done(first);
    console.log("birinchi:", first, "navbat:", q.length);
  solution: |
    class WorkQueue {
      private items: string[] = [];
      private dirty = new Set<string>();
      private processing = new Set<string>();

      add(key: string): void {
        if (this.dirty.has(key)) return;
        this.dirty.add(key);
        if (this.processing.has(key)) return;
        this.items.push(key);
      }

      get(): string | undefined {
        const key = this.items.shift();
        if (key === undefined) return undefined;
        this.processing.add(key);
        this.dirty.delete(key);
        return key;
      }

      done(key: string): void {
        this.processing.delete(key);
        if (this.dirty.has(key)) this.items.push(key);
      }

      get length(): number {
        return this.items.length;
      }
    }

    const q = new WorkQueue();
    for (const k of ["default/web", "default/api", "default/web", "default/web"]) q.add(k);
    console.log("navbat uzunligi:", q.length);
    const first = q.get()!;
    q.add(first);
    q.done(first);
    console.log("birinchi:", first, "navbat:", q.length);
  solutionNotes: |
    - Uchta to'plam kerak: tartib uchun massiv (`items`), "ishlov kutayapti" to'plami (`dirty`) va "hozir ishlanayapti" to'plami (`processing`). client-go'dagi `queue`, `dirty` va `processing` aynan shular.
    - `add` navbatda turgan kalitni `dirty` orqali taniydi va qaytadan qo'shmaydi. Ishlanayotgan kalit `dirty`ga tushadi, lekin `items`ga tushmaydi: aks holda ikkinchi worker uni parallel olardi.
    - `get` kalitni `dirty`dan olib tashlaydi va `processing`ga qo'yadi. Shundan keyingi `add` yangi o'zgarish demak va `dirty`ga yoziladi.
    - `done` faqat `dirty` bo'lsa kalitni navbat oxiriga qaytaradi. Ishlanish davomida nechta `add` bo'lganidan qat'i nazar, qayta ishlash bitta marta bo'ladi: sync hozirgi holatga qaraydi, shuning uchun bitta qo'shimcha sync yetarli.
    - Oddiy `Set` o'rniga `items.includes(key)` ham ishlaydi, lekin u O(n); workqueue har sekundda minglab kalit ko'radi.
  checklist:
    - "Navbatdagi takror kalit qo'shilmaydi"
    - "Ishlanayotgan kalit `add` da navbatga tushmaydi, faqat dirty bo'ladi"
    - "`get` kalitni processing'ga o'tkazadi va dirty'dan olib tashlaydi"
    - "`done` dirty kalitni bir marta navbat oxiriga qaytaradi"
---

## Muammo

`ingest-api` Deployment'ini `replicas: 3` dan `replicas: 20` ga o'zgartirdingiz. Bir necha soniyada 17 ta yangi pod paydo bo'ldi. Savol: bu kim va qanday qildi? Siz faqat bitta son o'zgartirdingiz. 43-darsda javobni umumiy aytgan edik: controller desired state bilan current state'ni solishtiradi va farqni yo'qotadi. Lekin bu javobdan bir nechta amaliy savol kelib chiqadi.

Klasterda o'nlab controller, minglab obyekt bor va ularning har biri doimiy o'zgaradi. Har controller har daqiqada API server'ga "hamma pod'ni ber" deb so'rasa, API server va etcd yuk ostida qoladi. Controller o'zgarishlar haqida xabar olsa, xabar yo'qolsa nima bo'ladi? Bir ReplicaSet uchun soniyada 30 xabar kelsa, controller 30 marta ishlaydimi? Ikkita worker bir ReplicaSet'ni bir vaqtda "tuzatsa", 20 emas 40 pod yaratib qo'yadimi? Controller yaratgan pod'lar o'z keshida hali ko'rinmasa-chi? Va Deployment o'chganda uning ReplicaSet'lari va pod'lari kim va qachon o'chiriladi?

Bu savollarga javob bitta mexanizm: controller'ning ichki tuzilishi (informer, kesh, workqueue, `sync` funksiyasi) va ownerReferences orqali ishlaydigan garbage collector. Kubernetes'ning har bir controller'i (ReplicaSet, Deployment, Job, Node, EndpointSlice, namespace) shu tuzilma bo'yicha yozilgan. Uni tushunsangiz, `kubectl` natijalari, `workqueue_*` metrikalari va "nega bu o'zgarish 30 soniya kechikdi" degan savollar tushunarli bo'ladi.

## Asosiy g'oya

Hujjatlar controller'ni "klaster holatini kuzatadigan va kerak bo'lsa o'zgartirish so'raydigan nazorat sikli" deb ta'riflaydi. Ishning o'zini controller to'g'ridan-to'g'ri qilmaydi: u API server'ga so'rov yuboradi (masalan, pod yaratish), keyingi bosqichlarni scheduler va kubelet bajaradi. Quyida shu siklning ichi.

### Informer: lokal kesh

Controller har safar API'dan o'qisa, yuk katta bo'lardi. Shuning uchun client-go kutubxonasi informer beradi (sample-controller hujjati komponentlarni shunday sanaydi):

- **Reflector** bir turdagi obyektlar ro'yxatini `list` bilan oladi va `watch` bilan o'zgarishlar oqimini ochadi (46-darsda list-then-watch). Watch uzilsa yoki `410 Gone` bo'lsa, qayta `list` qiladi.
- Olingan o'zgarishlar **DeltaFIFO** navbatiga tushadi.
- **Informer** uni navbatdan oladi, obyektni **indexer**ga (xotiradagi `namespace/name` bo'yicha kesh, kerak bo'lsa label kabi qo'shimcha indekslar bilan) yozadi va controller'ning **event handler**larini chaqiradi (`OnAdd`, `OnUpdate`, `OnDelete`).

Natijada controller o'qishlarni API'dan emas, o'z xotirasidagi keshdan oladi. API server'ga faqat bitta uzoq muddatli watch va yozish so'rovlari boradi. Shared informer bir turdagi obyektni kuzatadigan bir nechta controller uchun keshni bitta qiladi: `kube-controller-manager` ichidagi ReplicaSet, Deployment va garbage collector bir pod keshini bo'lishadi.

Kesh API'dan biroz orqada: voqea API server'da sodir bo'ladi, keyin watch orqali keladi. Bu eventual consistency va controller'larni yozishda shunga moslashish kerak (pastda expectations).

### Workqueue: obyekt emas, kalit

Event handler ichida ish qilinmaydi. Handler faqat obyektning kalitini (`namespace/name`) workqueue'ga qo'yadi: pod voqeasida pod'ning egasi (`ownerReferences`dagi `controller: true` obyekt) kalitini, ya'ni ReplicaSet'ni. Alohida worker goroutine'lar navbatdan kalit oladi va `sync(key)` chaqiradi. Nega obyektning o'zi emas, kalit?

- Obyekt navbatda turgan paytda eskirib qoladi. Kalit bo'yicha sync keshdan eng yangi holatni o'qiydi.
- Kalitlar takrorlanishi mumkin va ularni birlashtirish oson: 30 ta voqea bitta kalit bo'lib qoladi.
- Kalit o'chirilgan obyektni ham bildiradi: keshda yo'q bo'lsa, demak o'chirilgan.

client-go workqueue paket hujjati uning xossalarini aniq beradi: tartib adolatli (FIFO); kalit navbatdagi paytda necha marta qo'shilsa ham bir marta ishlanadi; bitta kalit bir vaqtda ikki worker'da ishlanmaydi; ishlanayotgan kalitni qayta qo'shish mumkin va u keyin yana ishlanadi. Ichkarida uchta tuzilma bor: tartibli `queue`, `dirty` to'plami (ishlov kutayotganlar) va `processing` to'plami (hozir ishlanayotganlar). `Add` kalit `dirty`da bo'lsa hech narsa qilmaydi; yo'q bo'lsa `dirty`ga qo'shadi va faqat `processing`da bo'lmasa navbatga qo'yadi. `Get` kalitni navbatdan oladi, `processing`ga o'tkazadi va `dirty`dan olib tashlaydi. `Done` kalitni `processing`dan chiqaradi va `dirty`da bo'lsa navbatga qaytaradi. Mashqda aynan shuni yozasiz.

### Level-triggered mantiq

`sync(key)` ning asosiy qoidasi: voqea nima bo'lgani ("pod o'chdi") emas, hozirgi holat qanday ("kerak 3 ta, keshda 2 ta") hal qiladi. Bunday yondashuv level-triggered deyiladi (signal darajasiga qarash), voqealarga reaksiya esa edge-triggered (o'zgarish lahzasiga qarash). Level-triggered controller uchun:

- o'tkazib yuborilgan voqea muammo emas: keyingi sync baribir farqni topadi;
- sync idempotent: farq yo'q bo'lsa hech narsa qilmaydi, ikki marta chaqirilsa zarar yo'q;
- controller qayta ishga tushsa ham tuzaladi: Reflector yangi `list` qiladi, har obyekt uchun `OnAdd` keladi va hamma kalit qayta tekshiriladi;
- ixtiyoriy resync davri: informer keshdagi hamma obyektni davriy ravishda handler'ga qayta beradi, bu kamdan-kam yuz beradigan nomuvofiqliklarni ham tuzatadi.

```mermaid
flowchart LR
    API["API server"] -->|"list + watch"| R["Reflector"]
    R --> F["DeltaFIFO"]
    F --> I["Informer"]
    I -->|"yozadi"| S["Indexer (kesh)"]
    I -->|"OnAdd/OnUpdate/OnDelete"| H["Event handler"]
    H -->|"faqat kalit"| Q["Workqueue"]
    Q --> W["Worker: sync(key)"]
    W -->|"o'qiydi"| S
    W -->|"yaratadi, o'chiradi, status yozadi"| API
```

## Chuqurroq: xato, expectations va egalik

### Xato va rate limiter

`sync` xato qaytarsa (masalan, 409 Conflict: 47-darsda optimistic concurrency), worker kalitni `AddRateLimited` bilan qaytaradi. client-go'ning `DefaultControllerRateLimiter`i ikki limiter'dan kattasini oladi: kalit bo'yicha eksponensial kechikish (5 ms dan boshlanadi, har xatoda ikki baravar, yuqori chegara 1000 s) va umumiy token bucket (10 qps, 100 burst). Sync muvaffaqiyatli bo'lsa `Forget` kalitning xato hisobini nolga tushiradi. Bunday kechikish buzilgan bitta obyekt butun controller'ni band qilishidan saqlaydi. `workqueue_retries_total` metrikasi aynan shunday kechiktirilgan qo'shishlarni sanaydi (`AddAfter` chaqiruvlari).

### Expectations

ReplicaSet `replicas: 5` bo'lib, keshda 0 ta pod ko'rsa, 5 ta pod yaratadi. Ikkinchi sync darhol kelsa-chi (masalan, ReplicaSet statusi yangilangani uchun)? Kesh hali yangi pod'larni ko'rmaydi, demak yana 5 ta yaratilardi. Buning oldini olish uchun ReplicaSet controller expectations ishlatadi: pod yaratish so'rovini yuborishdan oldin "kalit uchun N ta yaratilish kutilmoqda" deb yozadi, informer har pod'ning `OnAdd`ini ko'rganda hisobni kamaytiradi. Kutilayotgan voqealar qolgan ekan, shu ReplicaSet uchun sync pod yaratmaydi. Manba kodida kutish muddati chegarasi 5 daqiqa (`ExpectationsTimeout`), bitta sync'da yaratiladigan pod soni esa 500 bilan cheklangan (`BurstReplicas`). Expectations level-triggered g'oyaning istisnosi emas, unga qo'shimcha: kesh orqada ekanini bilib, o'z yozganlarini hisobga oladi.

### Owner references va garbage collector

Deployment ReplicaSet yaratadi, ReplicaSet pod yaratadi. Har bir yaratilgan obyektda `metadata.ownerReferences` bor: egasining `kind`, `name`, `uid`, `controller: true` (shu egasi boshqaruvchi) va `blockOwnerDeletion: true`. Bu label va selector'dan farqli (45-dars): selector kim kimni tanlashini, ownerReference esa kim kim uchun javobgar ekanini aytadi.

Garbage collector controller'i egasi yo'q obyektlarni o'chiradi. Hujjatlar uchta rejimni sanaydi:

- **background** (default): egasi darhol o'chadi, dependent'lar garbage collector tomonidan ortidan tozalanadi;
- **foreground**: egasi `deletionTimestamp` va `foregroundDeletion` finalizer bilan "o'chirilmoqda" holatida API'da qoladi, garbage collector avval `blockOwnerDeletion: true` dependent'larni o'chiradi, keyin finalizer olib tashlanadi va egasi yo'qoladi;
- **orphan**: egasi o'chadi, dependent'lardan owner reference olib tashlanadi va ular ishlashda davom etadi.

Owner reference'siz, selector'ga mos obyektni controller o'ziga oladi (adoption): pod'lari bor, lekin egasi yo'q ReplicaSet'ga mos yangi Deployment paydo bo'lsa, u ReplicaSet'ni qayta egallaydi. Cross-namespace ownerReference'lar taqiqlangan: namespace'li dependent'ning egasi shu namespace'da yoki klaster darajasida bo'lishi kerak.

## Misol: voqea, kalit va sync

Birinchi blok edge- va level-triggered controller'ni solishtiradi. Uchta pod ketma-ket o'ladi (`DELETED` voqealari), controller har pod o'rniga yangi pod yaratishi kerak. Voqealarning ba'zilari controller'ga yetib bormaydi (watch uzilgan). Edge-triggered controller voqea kelganda bitta pod yaratadi, level-triggered controller esa pod'larning hozirgi sonini desired bilan solishtiradi. Oxirgi ikki qatorda hamma voqea yo'qolgan: resync (davriy qayta tekshiruv) bo'lmasa level-triggered ham harakatsiz, bo'lsa tuzaladi.

```ops run
type Ev = { type: "DELETED"; pod: string };
function run(mode: "edge" | "level", lost: number[], resync: boolean) {
  const desired = 3;
  const world = new Set(["p1", "p2", "p3"]);
  let n = 3;
  const events: Ev[] = [];
  for (const p of ["p1", "p2", "p3"]) { world.delete(p); events.push({ type: "DELETED", pod: p }); }
  const create = () => world.add("p" + ++n);
  const reconcile = () => { while (world.size < desired) create(); };
  events.forEach((_e, i) => {
    if (lost.includes(i)) return;              // watch uzilgan: voqea yetib kelmadi
    if (mode === "edge") create(); else reconcile();
  });
  const afterEvents = world.size;
  if (resync && mode === "level") reconcile(); // davriy resync: holatga qaraydi
  return { "voqeadan keyin": afterEvents, "oxirida": world.size };
}
ops.table([
  { controller: "edge, hech voqea yo'qolmadi", ...run("edge", [], false) },
  { controller: "edge, 2-voqea yo'qoldi", ...run("edge", [1], false) },
  { controller: "level, 2-voqea yo'qoldi", ...run("level", [1], false) },
  { controller: "edge, hamma voqea yo'qoldi", ...run("edge", [0, 1, 2], true) },
  { controller: "level, hamma yo'qoldi, resync yo'q", ...run("level", [0, 1, 2], false) },
  { controller: "level, hamma yo'qoldi, resync bor", ...run("level", [0, 1, 2], true) },
]);
```

```text
 controller                         | voqeadan keyin | oxirida
------------------------------------+----------------+---------
 edge, hech voqea yo'qolmadi        | 3              | 3
 edge, 2-voqea yo'qoldi             | 2              | 2
 level, 2-voqea yo'qoldi            | 3              | 3
 edge, hamma voqea yo'qoldi         | 0              | 0
 level, hamma yo'qoldi, resync yo'q | 0              | 0
 level, hamma yo'qoldi, resync bor  | 0              | 3
```

Edge-triggered controller bitta voqeani o'tkazib yubordi va 2 pod bilan qoldi: hech narsa uni tuzatmaydi. Level-triggered controller esa keyingi voqea (yoki resync) kelishi bilanoq to'g'ri songa qaytdi. Hamma voqea yo'qolganda (oxirgi qator) voqealardan keyin pod 0 ta, resync esa uni 3 ga qaytardi: bunday holatni faqat resync yoki qayta `list` qutqaradi. Shu sababli Reflector uzilgandan keyin doim qayta `list` qiladi.

### Voqealar oqimi va workqueue

Endi Kubernetes modelida Deployment'ni 0 dan 6 ga o'lchaymiz. `c.api.watch` orqali pod va ReplicaSet voqealarini ushlaymiz. Handler faqat kalit qo'yadi: pod voqeasida egasi (`controller: true`), ReplicaSet voqeasida o'zi. Keyin bitta worker (har sync 1 model soniya) va takrorni birlashtiradigan navbat bilan nechta sync kerak bo'lishini hisoblaymiz. Bu klaster modeli (haqiqiy controller-manager emas): voqealar soni modelga xos, lekin birlashish mexanizmi real.

```ops run
const c = new ops.k8s.Cluster({ seed: 3, nodes: [{ name: "node-1" }] });
c.app("web:v1", { startup: 2, imageSize: 1e6 });
c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 0
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
      - name: web
        image: web:v1
        resources: { requests: { cpu: 100m, memory: 64Mi } }`);
c.run(5);
// Handler faqat KEY qo'yadi: pod -> egasi (ReplicaSet), ReplicaSet -> o'zi.
const arrivals: { t: number; key: string }[] = [];
c.api.watch("Pod", (_type: string, o: any) => {
  const ow = o.metadata.ownerReferences?.find((r: any) => r.controller);
  if (ow) arrivals.push({ t: c.now, key: `default/${ow.name}` });
});
c.api.watch("ReplicaSet", (_type: string, o: any) => arrivals.push({ t: c.now, key: `default/${o.metadata.name}` }));
c.scale("Deployment", "web", 6);
c.run(20);
// Bitta worker, har sync 1 soniya. Navbatdagi kalit takror qo'shilmaydi.
function drain(syncSec: number) {
  const queue: string[] = [], queued = new Set<string>();
  let busyUntil = 0, syncs = 0, i = 0;
  for (let t = arrivals[0].t; t <= 30; t++) {
    while (i < arrivals.length && arrivals[i].t <= t) {
      const k = arrivals[i++].key;
      if (!queued.has(k)) { queued.add(k); queue.push(k); }
    }
    if (t >= busyUntil && queue.length) { queued.delete(queue.shift()!); syncs++; busyUntil = t + syncSec; }
  }
  return syncs;
}
console.log("voqealar:", arrivals.length, " ReplicaSet kalitlari:", new Set(arrivals.map((a) => a.key)).size);
console.log("sync soni (har sync 1 s):", drain(1));
```

```text
voqealar: 28  ReplicaSet kalitlari: 1
sync soni (har sync 1 s): 3
```

28 ta voqea faqat bitta kalitga tegishli va bitta worker 3 marta sync qildi. Birinchi sync pod'larni yaratgan paytda voqealar kelaverdi, ular navbatda bitta kalit bo'lib birlashdi. Uchinchi sync oxirgi status o'zgarishini ko'rdi. Agar controller har voqeaga alohida javob bersa, 28 ta ishlov bo'lardi va ularning ko'pi bir xil "hammasi joyida" natijasini berardi.

### Garbage collector modelda

Endi uch nusxali Deployment'ni ikki xil rejimda o'chiramiz va 1 soniyadan keyin hamda 10 soniyadan keyin klasterga qaraymiz.

```ops run
const mk = () => {
  const c = new ops.k8s.Cluster({ seed: 4, nodes: [{ name: "node-1" }] });
  c.app("web:v1", { startup: 1, imageSize: 1e6 });
  c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 3
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
      - name: web
        image: web:v1
        resources: { requests: { cpu: 100m, memory: 64Mi } }`);
  c.run(10);
  return c;
};
const count = (c: any) => `ReplicaSet=${c.get("ReplicaSet").length} pod=${c.pods().length}`;
for (const cascade of ["background", "orphan"] as const) {
  const c = mk();
  c.delete("Deployment", "web", { cascade });
  c.run(1);
  console.log(`${cascade.padEnd(10)} 1 s:  ${count(c)}`);
  c.run(10);
  console.log(`${cascade.padEnd(10)} 11 s: ${count(c)}`);
}
```

```text
background 1 s:  ReplicaSet=0 pod=3
background 11 s: ReplicaSet=0 pod=0
orphan     1 s:  ReplicaSet=1 pod=3
orphan     11 s: ReplicaSet=1 pod=3
```

Background rejimida Deployment va ReplicaSet darhol yo'qoldi, lekin pod'lar bir lahza qolib, keyin garbage collector tomonidan o'chirildi: tozalash asinxron. Orphan rejimida ReplicaSet va pod'lar abadiy qoldi.

### Real klaster: owner, orphan va adoption

Endi shu narsa real k3s klasterida (Kubernetes 1.37). Namespace `l48`da Deployment yaratib, pod'lardan ReplicaSet'gacha va undan Deployment'gacha bo'lgan egalik zanjirini ko'ramiz.

```bash
kubectl create namespace l48
kubectl -n l48 create deployment tracker --image=nginx:alpine --replicas=3
kubectl -n l48 get rs,pods -o custom-columns=NAME:.metadata.name,OWNER:.metadata.ownerReferences[0].name,KIND:.metadata.ownerReferences[0].kind
```

```text
NAME                       OWNER                KIND
tracker-6ffdd8ffdc         tracker              Deployment
tracker-6ffdd8ffdc-klhwz   tracker-6ffdd8ffdc   ReplicaSet
tracker-6ffdd8ffdc-kp98x   tracker-6ffdd8ffdc   ReplicaSet
tracker-6ffdd8ffdc-nkgmc   tracker-6ffdd8ffdc   ReplicaSet
```

Zanjir Deployment, ReplicaSet, Pod. Endi Deployment'ni orphan rejimida o'chiramiz, keyin xuddi shunday Deployment'ni qayta yaratamiz va pod'larning nomlari o'zgarmaganini tekshiramiz.

```bash
kubectl -n l48 get pods -o name | sort > before.txt
kubectl -n l48 delete deployment tracker --cascade=orphan
kubectl -n l48 get rs,pods -o custom-columns=NAME:.metadata.name,OWNER:.metadata.ownerReferences[0].name
kubectl -n l48 create deployment tracker --image=nginx:alpine --replicas=3
sleep 6
kubectl -n l48 get rs,pods -o custom-columns=NAME:.metadata.name,OWNER:.metadata.ownerReferences[0].name
kubectl -n l48 get pods -o name | sort | diff before.txt - && echo "pod'lar o'zgarmagan"
```

```text
deployment.apps "tracker" deleted from l48 namespace
NAME                       OWNER
tracker-6ffdd8ffdc         <none>
tracker-6ffdd8ffdc-klhwz   tracker-6ffdd8ffdc
tracker-6ffdd8ffdc-kp98x   tracker-6ffdd8ffdc
tracker-6ffdd8ffdc-nkgmc   tracker-6ffdd8ffdc
deployment.apps/tracker created
NAME                       OWNER
tracker-6ffdd8ffdc         tracker
tracker-6ffdd8ffdc-klhwz   tracker-6ffdd8ffdc
tracker-6ffdd8ffdc-kp98x   tracker-6ffdd8ffdc
tracker-6ffdd8ffdc-nkgmc   tracker-6ffdd8ffdc
pod'lar o'zgarmagan
```

Orphan o'chirishdan keyin pod'lar ishlashda davom etdi, ReplicaSet'ning owner'i `<none>` bo'ldi (pod'larning egasi esa o'sha ReplicaSet bo'lib qoldi). Yangi Deployment ReplicaSet'ni selector va pod template hash'i bo'yicha tanidi va uni egalladi: yangi pod yaratilmadi. Bu migratsiya paytida (masalan, Deployment'ni boshqa manifestga ko'chirganda) ish beradi.

Foreground rejimini ko'rish uchun pod'larga uzun to'xtash vaqtini beramiz (`preStop` 30 soniya kutadi) va o'chirish paytida tez qaraymiz:

```bash
kubectl -n l48 delete deployment tracker --cascade=foreground --wait=false
sleep 3
kubectl -n l48 get deployment,rs,pods -o custom-columns=NAME:.metadata.name,DELETING:.metadata.deletionTimestamp,FINALIZERS:.metadata.finalizers
```

```text
deployment.apps "tracker" deleted from l48 namespace
NAME                       DELETING               FINALIZERS
tracker                    2026-12-16T03:42:29Z   [foregroundDeletion]
tracker-5d5f8574bb         2026-12-16T03:42:29Z   [foregroundDeletion]
tracker-5d5f8574bb-b8jsv   2026-12-16T03:43:29Z   <none>
tracker-5d5f8574bb-m5nxh   2026-12-16T03:43:29Z   <none>
```

Deployment va ReplicaSet `foregroundDeletion` finalizer bilan API'da turibdi, pod'lar esa to'xtash bosqichida (`deletionTimestamp` kelajak vaqtni, o'chirish so'rovi vaqtiga grace period qo'shilganini ko'rsatadi). Pod'lar to'liq yo'qolgach ReplicaSet, keyin Deployment API'dan yo'qoldi. ReplicaSet nomi yuqoridagilardan farq qiladi, chunki bu tajribada Deployment `preStop` va uzun grace period bilan alohida manifestdan yaratilgan (pod template boshqa, shuning uchun hash ham boshqa).

Klasterdagi controller navbatlarining metrikalari ham ochiq. `kubectl get --raw /metrics` k3s'da kube-controller-manager navbatlarini ham beradi (k3s'da hamma komponent bitta jarayonda, 44-dars):

```bash
kubectl get --raw /metrics | grep -E '^workqueue_(depth|adds_total|retries_total)\{name="(replicaset|deployment)"\}'
```

```text
workqueue_adds_total{name="deployment"} 493
workqueue_adds_total{name="replicaset"} 348
workqueue_depth{name="deployment"} 0
workqueue_depth{name="replicaset"} 0
workqueue_retries_total{name="deployment"} 355
workqueue_retries_total{name="replicaset"} 24
```

`workqueue_depth` navbatda kutayotgan kalitlar: bu qiymat doim noldan katta tursa, controller yetib ulgurmayapti. `workqueue_adds_total` va `retries_total` hisoblagichlar bo'lib, ular butun klaster bo'yicha jamlanadi (klaster ishga tushgandan beri), shuning uchun bitta namespace'dagi ishni ular bilan ajratib bo'lmaydi, faqat o'sish tezligiga qarash mumkin. Deployment navbatidagi `retries_total` yuqori: Deployment controller ReplicaSet statusi o'zgarganda sync'ni kechiktirib qayta qo'shadi.

### Mashq: workqueue

Starter takrorni birlashtirmaydi va `done` hech narsa qilmaydi. Uni client-go workqueue ma'nosiga keltiring.

```ops run
class WorkQueue {
  private items: string[] = [];

  add(key: string): void {
    // TODO: takrorni birlashtiring; ishlanayotgan kalitni dirty deb belgilang
    this.items.push(key);
  }

  get(): string | undefined {
    // TODO: kalitni "ishlanayotgan" deb belgilang
    return this.items.shift();
  }

  done(key: string): void {
    // TODO: dirty bo'lsa qayta navbatga qo'ying
  }

  get length(): number {
    return this.items.length;
  }
}

const q = new WorkQueue();
for (const k of ["default/web", "default/api", "default/web", "default/web"]) q.add(k);
console.log("navbat uzunligi:", q.length);
const first = q.get()!;
q.add(first);
q.done(first);
console.log("birinchi:", first, "navbat:", q.length);
```

```ops test
check("takror kalitlar navbatda birlashadi", () => {
  const q = new WorkQueue();
  ["a", "b", "a", "a", "b"].forEach((k) => q.add(k));
  return q.length === 2;
});
check("tartib FIFO: avval qo'shilgan avval chiqadi", () => {
  const q = new WorkQueue();
  ["x", "y", "z"].forEach((k) => q.add(k));
  return q.get() === "x" && q.get() === "y" && q.get() === "z" && q.get() === undefined;
});
check("ishlanayotgan kalit add'da navbatga tushmaydi", () => {
  const q = new WorkQueue();
  q.add("a");
  const k = q.get()!;
  q.add(k);
  return q.length === 0 && q.get() === undefined;
});
check("done'dan keyin dirty kalit bir marta qaytadi", () => {
  const q = new WorkQueue();
  q.add("a");
  const k = q.get()!;
  q.add(k); q.add(k); q.add(k);
  q.done(k);
  return q.length === 1 && q.get() === "a" && q.get() === undefined;
});
check("dirty bo'lmasa done kalitni qaytarmaydi", () => {
  const q = new WorkQueue();
  q.add("a");
  const k = q.get()!;
  q.done(k);
  return q.length === 0;
});
check("boshqa kalit ishlanayotgan paytda ham olinadi", () => {
  const q = new WorkQueue();
  q.add("a"); q.add("b");
  const a = q.get()!;
  q.add(a);
  return q.get() === "b";
});
```

## Qachon qo'llamaslik kerak

- **Voqea mazmuniga tayanmang.** Handler ichida "nima o'zgardi" deb hisoblab ish qilish (masalan, `OnUpdate`da eski va yangi obyektni solishtirib faqat shu farqni bajarish) o'tkazib yuborilgan voqeada xato beradi. Handler faqat kalit qo'ysin, qolganini sync hozirgi holatdan hisoblasin.
- **Sync ichida kesh va API'ni aralashtirmang.** Keshdan o'qiganda obyekt eskirgan bo'lishi mumkin. Yozishda 409 Conflict kelsa, bu normal: xato qaytaring, kalit rate limiter bilan qaytadi va yangi holat bilan qayta urinadi.
- **Obyektni keshdan olib o'zgartirmang.** Keshdagi obyekt shared informer orqali boshqa controller'larga ham tegishli. Avval nusxa oling.
- **Orphan va foreground'ni ongsiz ishlatmang.** `--cascade=orphan` egasiz pod'larni qoldiradi: ular hech kim kuzatmaydigan, lekin resurs yeydigan obyektga aylanishi mumkin. Foreground'da finalizer bajarilmasa egasi `Terminating` holatida qotib qoladi (51-darsda namespace misolida).
- **O'zingizning controller'ingizni yozishdan oldin tayyorini qidiring.** Ko'p masala Deployment, Job, CronJob yoki mavjud operator bilan hal bo'ladi. Controller yozish uchun client-go yoki controller-runtime ishlatiladi, ular informer, workqueue va leader election'ni tayyor beradi.

## Production'da

- Controller'lar sekin yoki to'xtab qolganda belgi: `workqueue_depth{name="replicaset"}` doim yuqori, `workqueue_queue_duration_seconds` (kalit navbatda turgan vaqt) va `workqueue_work_duration_seconds` (sync davomiyligi) o'sib boradi. Boshqariladigan klasterda (EKS, GKE, AKS) bu metrikalar ko'pincha ochiq emas, shu holda `kubectl get events` va obyekt `status`iga tayaning.
- `workqueue_retries_total` oshib borsa, sync xato qaytaryapti: sababini obyektning event'lari (`kubectl describe`) va controller loglaridan qidiring. Quota, admission webhook rad etishi yoki Conflict'lar odatiy sabab.
- "Men o'zgartirdim, lekin hech narsa bo'lmadi" holatida zanjirni ko'ring: `status.observedGeneration` `metadata.generation`ga tengmi (controller o'zgarishni ko'rdimi), obyekt `conditions`ida nima yozilgan, egalik zanjiri (`ownerReferences`) to'g'rimi.
- Egasiz obyektlarni qidiring: `kubectl get pods -A -o json | jq` bilan `ownerReferences`i yo'q pod'lar (qo'lda yaratilgan yoki orphan o'chirilgan) hech kim tomonidan qayta yaratilmaydi.
- Deployment'ni o'chirishdan oldin `--cascade` rejimini ongli tanlang: default (background) tez, foreground tozalash tugaganini kutish kerak bo'lganda (masalan, skriptda keyingi qadam shu pod'lar yo'qolganiga bog'liq), orphan faqat ko'chirishda.
- Controller'larga HA kerak: `kube-controller-manager` bir nechta nusxada ishlaydi, lekin leader election (Lease obyekti, 44-darsdagi heartbeat'ga o'xshash) tufayli bir vaqtda faqat bittasi sikl qiladi.

## Xulosa

- Controller sikli: Reflector list va watch qiladi, informer lokal keshni yangilaydi va handler'larni chaqiradi, handler faqat `namespace/name` kalitini workqueue'ga qo'yadi, worker `sync(key)` bilan keshdan hozirgi holatni o'qib farqni tuzatadi.
- Workqueue takrorlarni birlashtiradi, bir kalitni parallel ishlatmaydi va ishlanayotgan kalitga kelgan yangi o'zgarishni `Done`dan keyin qayta ishlaydi. Xatoda kalit rate limiter bilan (5 ms dan 1000 s gacha, umumiy 10 qps) qaytadi.
- Level-triggered mantiq voqealarga emas, holatga qaraydi: o'tkazib yuborilgan voqea, qayta ishga tushish va uzilgan watch tizimni abadiy buzmaydi. Kesh orqada qolishi sababli ReplicaSet controller expectations ishlatadi.
- `ownerReferences` garbage collector uchun javobgarlik zanjirini beradi: background (default), foreground (finalizer bilan) va orphan o'chirish; egasiz obyektni controller adoption bilan o'ziga olishi mumkin.
- Controller sog'lig'i `workqueue_depth`, `workqueue_retries_total` va `observedGeneration` bilan o'lchanadi.
