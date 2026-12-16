---
n: 47
slug: etcd
title: "etcd va optimistic concurrency: resourceVersion va conflict"
summary: "Klasterning butun holati bitta joyda saqlanadi: etcd (yoki k3s'da SQLite orqali ishlaydigan kine). Raft kvorumi va nega 3 yoki 5 nusxa kerak, MVCC revision'lari, compaction va 410 Expired, database space exceeded. `resourceVersion` bu storage'dagi revision ekanini real SQLite bazasida ko'ramiz, ikki mijoz bir obyektni yozganda 409 Conflict nega chiqishini va nega `kubectl replace` ba'zan jimgina boshqa odamning o'zgarishini bosib ketishini o'rganamiz. Laboratoriyada conflict va retry, merge patch farqi va kvorum jadvali, mashqda compare-and-swap bilan lost update'ni oldini olish."
duration: 55
sources:
  - id: etcd
    note: "etcd tuzilishi: Raft, kvorum, MVCC revision'lar, watch, compaction, limitlar (2 GiB default quota, 8 GiB tavsiya, 100 ms heartbeat va 1000 ms election timeout)"
  - id: raft
    note: "Raft: leader election, log replication, commit majority bilan, term"
  - id: k8s-api-concepts
    note: "resourceVersion semantikasi, 410 Gone, watch cache va tarix chegarasi"
  - id: k8s-api-conventions
    note: "Optimistic concurrency: resourceVersion va 409 Conflict, update va patch farqi"
quiz:
  - q: "Jamoa control plane uchun 4 ta etcd member o'rnatdi: \"3 dan ko'proq, demak ishonchliroq\". Raft kvorumi nuqtai nazaridan bu to'g'rimi?"
    options:
      - "To'g'ri: 4 member 2 ta nosozlikka chidaydi"
      - "To'g'ri: 4 member 3 tadan tezroq yozadi"
      - "Yo'q: kvorum 3 (4/2+1), shuning uchun 4 member ham faqat 1 ta nosozlikka chidaydi, xuddi 3 member kabi, lekin ko'proq resurs va yozishda ko'proq tasdiq kerak. Toq son (3 yoki 5) tejamkorroq"
      - "Yo'q: etcd faqat 1 ta member bilan ishlaydi"
    answer: 2
    explain: "Yozuv commit bo'lishi uchun a'zolarning ko'pchiligi (n/2 + 1) tasdiqlashi kerak. 3 member: kvorum 2, 1 ta nosozlik. 4 member: kvorum 3, yana 1 ta nosozlik. 5 member: kvorum 3, 2 ta nosozlik. Juft son qo'shimcha nosozlik chidamliligini bermaydi, lekin tarmoq bo'linishida teng bo'linish xavfini oshiradi."
  - q: "Ikki mijoz Deployment'ni o'qidi (resourceVersion 1011). Birinchisi yozdi (1012). Ikkinchi `PUT` qildi va `409 Conflict: the object has been modified` oldi. Nima to'g'ri harakat?"
    options:
      - "Obyektni qayta o'qish, o'z o'zgarishini yangi nusxaga qo'llash va yana yozish (retry-on-conflict)"
      - "Xuddi shu so'rovni o'zgartirmasdan qayta yuborish"
      - "resourceVersion maydonini manifest'dan o'chirib yozish, shunda server ruxsat beradi"
      - "Klasterni qayta ishga tushirish"
    answer: 0
    explain: "409 optimistik qulfning to'g'ri signali: sizning nusxangiz eskirgan. Yagona xavfsiz yo'l yangi nusxani o'qib, o'zgarishni qayta hisoblash. Aynan o'sha so'rovni qayta yuborish yana 409 beradi. `resourceVersion`ni olib tashlash conflict'ni o'chiradi, lekin boshqa odamning o'zgarishini jimgina bosib ketadi (lost update)."
  - q: "`kubectl get cm -o yaml > cm.yaml`, kimdir ConfigMap'ni o'zgartirdi, siz `cm.yaml` ni tahrirlab `kubectl replace -f cm.yaml` qildingiz va `409 Conflict` oldingiz. Agar `cm.yaml` dan `resourceVersion` qatorini o'chirsangiz nima bo'ladi?"
    options:
      - "Yana 409, chunki replace har doim conflict tekshiradi"
      - "Server obyektni birlashtiradi (merge), ikkala o'zgarish ham saqlanadi"
      - "Xato: `resourceVersion` majburiy maydon"
      - "Replace muvaffaqiyatli bo'ladi va boshqa odamning o'zgarishi jimgina yo'qoladi: sharti yo'q, shuning uchun oxirgi yozuvchi yutadi"
    answer: 3
    explain: "`PUT`da `resourceVersion` bo'lsa, server uni saqlangan versiya bilan taqqoslaydi (compare-and-swap). Yo'q bo'lsa, shart yo'q va PUT to'liq almashtiradi. Real klasterda aynan shunday bo'ldi: `green` o'rniga `red` yozildi, hech qanday ogohlantirishsiz. Replace merge qilmaydi."
  - q: "k3s'da (SQLite/kine) bir ConfigMap `resourceVersion` 5870, boshqa bir Pod'niki 5874. Bu raqamlar nimani bildiradi?"
    options:
      - "Har obyekt turi o'z hisoblagichiga ega, raqamlar bir-biriga bog'liq emas"
      - "Ikkalasi ham bitta global revision hisoblagichidan (kine'da jadval qatorining `id`si, etcd'da global revision) olingan: har yozuv uni bittaga oshiradi, shuning uchun raqamlar klasterdagi umumiy yozuvlar tartibini ko'rsatadi"
      - "5874 Pod 4 marta o'zgargan degani"
      - "Raqamlar tasodifiy identifikator"
    answer: 1
    explain: "Storage'dagi har yozuv yangi revision oladi va `metadata.resourceVersion` aynan shu. Shuning uchun 'fon' (events, lease'lar) yozuvlari ham raqamni oshiradi. Solishtirish faqat bir tur ichida mantiqli (hujjat), lekin raqamning manbai umumiy."
  - q: "Controller uzoq uzilgach `watch?resourceVersion=<eski>` ochdi va `410 Expired: too old resource version` oldi. Bu nima sabab bo'lgan va nima qilinadi?"
    options:
      - "Server buzilgan, qayta urinish kerak"
      - "Mijoz tokenining muddati tugagan"
      - "Server eski revision'larni compaction bilan tozalagan (default 5 daqiqada bir marta): mijoz keshni tashlab, yangi `list` qilib, undan kelgan `resourceVersion` bilan watch'ni qayta boshlaydi"
      - "Watch faqat bitta marta ochilishi mumkin"
    answer: 2
    explain: "MVCC har yozuv uchun yangi versiya saqlaydi, compaction eskilarini o'chiradi (aks holda DB cheksiz o'sadi). Tarixi tozalangan versiyadan watch ochib bo'lmaydi: 'kimlar qanday o'zgargan' ma'lumoti yo'q. Relist yangi boshlang'ich nuqta beradi."
  - q: "k3s default'da SQLite bilan ishlayapti. Jamoa ikkinchi server (control plane) node qo'shmoqchi. Nima kerak?"
    options:
      - "Yangi server'ni `k3s server --server https://...` bilan qo'shsa bo'ladi, SQLite o'zi replikatsiya qiladi"
      - "Hech narsa: k3s avtomatik ko'chiradi"
      - "SQLite bir nechta server'ni qo'llamaydi: ma'lumot bazasini embedded etcd (`--cluster-init`, kamida 3 server) yoki tashqi SQL/etcd'ga o'tkazish kerak"
      - "Faqat agent node qo'shish mumkin, control plane har doim bitta"
    answer: 2
    explain: "kine hujjati: SQLite backend faqat bitta kine nusxasini qo'llaydi, bir nechta server uchun tashqi SQL, NATS yoki embedded etcd kerak. HA'da Raft kvorumi uchun toq sonli server (3 yoki 5). Replikatsiyani SQLite bajarmaydi."
  - q: "API server `etcdserver: mvcc: database space exceeded` xatosini qaytaryapti va yozuvlar rad etilyapti, o'qish ishlayapti. Eng ehtimoliy sabab va yo'l?"
    options:
      - "Disk to'lgan, diskni tozalash yetarli"
      - "Kvorum yo'qolgan: member qo'shish kerak"
      - "Sertifikat muddati tugagan"
      - "etcd'ning backend o'lchami quota'dan (default 2 GiB) oshib, NOSPACE alarmi yoqilgan: eski revision'lar compaction qilinmagan yoki juda ko'p yozuv (masalan events). Compaction, defragmentatsiya va alarmni o'chirish kerak, sababni topish uchun hajm bo'yicha eng katta resurslarga qarang"
    answer: 3
    explain: "Quota oshgach etcd faqat o'qish rejimiga o'tadi va alarm bilan yozishni to'xtatadi. Disk to'lmagan bo'lishi mumkin: bu etcd'ning o'z chegarasi. Kvorum yo'qolsa xato boshqacha ('no leader', timeout). Defragmentatsiya compaction'dan keyin bo'sh joyni diskka qaytaradi."
task:
  title: "Compare-and-swap va retry"
  prompt: |
    Kichik MVCC saqlagich berilgan: har yozuv yangi revision oladi (`mod`), `put(key, value, ifMod)` esa `ifMod` berilsa va joriy `mod` unga teng bo'lmasa `Conflict` tashlaydi. Kalit hali yo'q bo'lsa uning `mod`i 0 hisoblanadi.

    `update(store, key, fn, hook, maxAttempts)` funksiyasini yozing: joriy qiymatni o'qiydi, `fn` bilan yangisini hisoblaydi va **o'qilgan `mod` sharti bilan** yozadi. `Conflict` chiqsa, qayta o'qib qayta urinadi (eng ko'pi `maxAttempts` marta). Natija: `{ value, attempts }` (yozilgan qiymat va urinishlar soni). Urinishlar tugasa, oxirgi `Conflict` tashlanadi.

    `hook` o'qishdan keyin va yozishdan oldin chaqiriladi: u boshqa mijoz yozuvini simulyatsiya qiladi. Starter shartsiz yozadi va qayta urinmaydi, shuning uchun lost update beradi. Testlar bir vaqtdagi yozuvlar yo'qolmasligini va urinishlar sonini tekshiradi.
  lang: ts
  starter: |
    class Conflict extends Error {}
    class Store {
      rev = 1000;
      data = new Map<string, { value: number; mod: number }>();
      get(key: string) { const e = this.data.get(key); return e ? { ...e } : undefined; }
      put(key: string, value: number, ifMod?: number): number {
        const cur = this.data.get(key);
        if (ifMod !== undefined && (cur?.mod ?? 0) !== ifMod) throw new Conflict(`409 ${key}: mod ${cur?.mod ?? 0} != ${ifMod}`);
        this.data.set(key, { value, mod: ++this.rev });
        return this.rev;
      }
    }

    function update(store: Store, key: string, fn: (v: number) => number, hook?: () => void, maxAttempts = 5): { value: number; attempts: number } {
      // TODO: o'qigan mod sharti bilan yozing, Conflict bo'lsa qayta o'qib qayta urining
      const cur = store.get(key);
      const next = fn(cur?.value ?? 0);
      hook?.();
      store.put(key, next);
      return { value: next, attempts: 1 };
    }

    const s = new Store();
    s.put("counter", 10);
    let other = 0;
    const r = update(s, "counter", (v) => v + 1, () => { if (other++ === 0) s.put("counter", 100); });
    console.log(r, s.get("counter")?.value);
  solution: |
    class Conflict extends Error {}
    class Store {
      rev = 1000;
      data = new Map<string, { value: number; mod: number }>();
      get(key: string) { const e = this.data.get(key); return e ? { ...e } : undefined; }
      put(key: string, value: number, ifMod?: number): number {
        const cur = this.data.get(key);
        if (ifMod !== undefined && (cur?.mod ?? 0) !== ifMod) throw new Conflict(`409 ${key}: mod ${cur?.mod ?? 0} != ${ifMod}`);
        this.data.set(key, { value, mod: ++this.rev });
        return this.rev;
      }
    }

    function update(store: Store, key: string, fn: (v: number) => number, hook?: () => void, maxAttempts = 5): { value: number; attempts: number } {
      let last: unknown;
      for (let attempts = 1; attempts <= maxAttempts; attempts++) {
        const cur = store.get(key);
        const next = fn(cur?.value ?? 0);
        hook?.();
        try {
          store.put(key, next, cur?.mod ?? 0);
          return { value: next, attempts };
        } catch (e) {
          if (!(e instanceof Conflict)) throw e;
          last = e;
        }
      }
      throw last;
    }

    const s = new Store();
    s.put("counter", 10);
    let other = 0;
    const r = update(s, "counter", (v) => v + 1, () => { if (other++ === 0) s.put("counter", 100); });
    console.log(r, s.get("counter")?.value);
  solutionNotes: |
    - Optimistik qulf: "o'qigan versiyam hali joriymi?" sharti yozuv bilan bitta atomik amalda tekshiriladi. etcd'da bu `Txn` ichidagi `mod_revision` taqqoslashi, API server'da `GuaranteedUpdate`.
    - Retry'da `fn` yangi o'qilgan qiymat bilan qayta hisoblanadi: `fn(v) = v + 1` birinchi urinishda 11, ikkinchida 101 beradi. Eski natijani qayta yuborish lost update'ni qaytaradi.
    - Mavjud bo'lmagan kalit uchun shart `ifMod = 0` ("faqat yo'q bo'lsa yarat"): ikki mijoz bir vaqtda yaratmoqchi bo'lsa, faqat biri yutadi.
    - `Conflict`dan boshqa xatoni qayta tashlaymiz: retry faqat konfliktni hal qiladi, boshqa xatolarni yashirmaydi.
    - Urinishlarni cheklash shart: juda ko'p mijoz bir kalitga yozsa, retry cheksiz kurashga aylanmasligi kerak.
  checklist:
    - "Yozuv o'qilgan `mod` sharti bilan yuboriladi"
    - "Conflict'da qiymat qayta o'qiladi va `fn` qayta hisoblanadi"
    - "Mavjud bo'lmagan kalit uchun shart 0 (faqat yo'q bo'lsa yaratish)"
    - "Urinishlar `maxAttempts` bilan cheklangan, oxirgi Conflict tashlanadi"
---

## Muammo

Ikkita CI job'i bir vaqtda `ingest-api` Deployment'ini yangilamoqchi: birinchisi image tag'ini, ikkinchisi `replicas` ni o'zgartiradi. Ikkalasi ham Deployment'ni o'qigan, o'z o'zgarishini qo'shgan va butun obyektni qaytarib yozgan. Natija: sekinroq yozgan job birinchisining image tag'ini eski qiymatga qaytarib yuboradi. Hech kim xato ko'rmaydi, faqat bir soatdan keyin eski versiya ishlab turganini payqaydi. Bu klassik "lost update".

Boshqa tomondan, klaster butunlay yo'qolishi mumkin. Barcha obyektlar bitta joyda saqlanadi: Deployment'lar, Secret'lar, RBAC qoidalari, Node'lar. Bu joy buzilsa yoki disk sekinlashsa, control plane yozolmaydi va hamma controller to'xtaydi. 44-darsda ko'rdik, hamma narsa API server orqali o'tadi, API server esa faqat bitta joyga yozadi: etcd'ga. Bu dars shu joyni, uning ishonchlilik mexanizmini (Raft) va API server undan lost update'ni oldini olish uchun qanday foydalanishini (`resourceVersion`) ochadi.

## Asosiy g'oya

### etcd nima

etcd taqsimlangan, izchil (consistent) key-value saqlagich. Kubernetes uchun u yagona haqiqat manbai: har obyekt `/registry/<resurs>/<namespace>/<nom>` kabi kalit ostida saqlanadi (masalan `/registry/configmaps/l47/tracker-cfg`). API server etcd'ning yagona mijozi: controller'lar, scheduler va kubelet unga to'g'ridan-to'g'ri yozmaydi (44-dars).

etcd ma'lumotni bir nechta member'da nusxalaydi va ularni **Raft** konsensus algoritmi bilan izchil saqlaydi (Ongaro va Ousterhout, 2014):

- Member'lardan biri **leader** (bir vaqtda faqat bittasi). Barcha yozuvlar leader orqali o'tadi.
- Leader yozuvni log'ga qo'shadi va follower'larga yuboradi. Yozuv **commit** bo'ladi, qachonki a'zolarning ko'pchiligi (**kvorum**: `n/2 + 1`) uni diskka yozib tasdiqlasa.
- Leader o'chsa, follower'lar election timeout (etcd'da default 1000 ms) davomida heartbeat (default 100 ms) olmay, yangi leader saylaydi. Saylov uchun ham kvorum kerak.

Shundan nosozlik chegarasi: kvorum yo'qolsa, klaster yozolmaydi (o'qish ham to'xtashi mumkin). Shuning uchun member'lar soni toq (3 yoki 5) tanlanadi.

### MVCC va revision

etcd har kalitning oldingi qiymatlarini o'chirmaydi, yangi **revision** sifatida saqlaydi (MVCC). Butun saqlagich uchun bitta global `revision` hisoblagichi bor: har yozuv uni bittaga oshiradi. Har kalitda `create_revision` va `mod_revision` (oxirgi o'zgargan revision) saqlanadi. Bu ikki natija beradi:

- Eski versiyadan o'qish va **watch** mumkin: "revision R dan keyin nima o'zgardi?" so'rovi etcd'da arzon (46-darsdagi `watch?resourceVersion=`).
- Eskilar to'planadi. **Compaction** ma'lum revision'dan eskilarini o'chiradi, **defragmentatsiya** bo'shagan joyni diskka qaytaradi. Kubernetes API server compaction'ni o'zi so'raydi (default har 5 daqiqada, `DefaultCompactInterval` manba kodida).

### resourceVersion = revision

Kubernetes `metadata.resourceVersion` ga obyekt oxirgi yozilgan storage revision'ini qo'yadi. Shu raqam ikki ishni qiladi. Birinchisi: watch boshlanish nuqtasi (46-dars). Ikkinchisi: **optimistik concurrency**. Mijoz obyektni o'qiydi (RV 1011), o'zgartiradi va `PUT` qiladi, so'rovda RV 1011. API server storage'ga "kalit hali RV 1011 da bo'lsa yoz" shartli tranzaksiyasini yuboradi (`GuaranteedUpdate` va `OptimisticPut`: kalitning `mod_revision`i kutilganga teng bo'lsa yozadi). Kalit shu orada o'zgargan bo'lsa, tranzaksiya bajarilmaydi va mijoz `409 Conflict` oladi.

```mermaid
sequenceDiagram
    participant A as Mijoz A
    participant B as Mijoz B
    participant S as API server
    participant E as etcd
    A->>S: GET deployment
    S-->>A: resourceVersion 1011
    B->>S: GET deployment
    S-->>B: resourceVersion 1011
    A->>S: PUT (RV 1011, yangi image)
    S->>E: Txn: mod_revision == 1011 bo'lsa yoz
    E-->>S: ok, revision 1012
    S-->>A: 200 OK, RV 1012
    B->>S: PUT (RV 1011, yangi replicas)
    S->>E: Txn: mod_revision == 1011 bo'lsa yoz
    E-->>S: shart bajarilmadi (kalit 1012 da)
    S-->>B: 409 Conflict
```

"Optimistik" deyilishi sababi: mijoz qulf olmaydi (pessimistik qulf kabi), yozishga urinadi va faqat to'qnashuv bo'lsa qayta urinadi. Kam to'qnashuvli tizim uchun bu arzon va deadlock yo'q. Mijoz 409 olsa, qayta o'qiydi, o'z o'zgarishini yangi nusxaga qo'llaydi va yana yozadi. client-go'da buning tayyor yordamchisi bor (`retry.RetryOnConflict`).

## Chuqurroq: nima shartli, nima emas

- **PUT va PATCH farqi.** `PUT` (replace) butun obyektni almashtiradi: `resourceVersion` berilgan bo'lsa tekshiriladi, berilmagan bo'lsa shart yo'q va oxirgi yozuvchi yutadi. `PATCH` esa API server ichida o'qib-o'zgartirib-yozadi: server ustidan qayta urinish (retry) qiladi va faqat siz ko'rsatgan maydonlarni o'zgartiradi, shuning uchun turli maydonlarga patch'lar bir-biriga to'sqinlik qilmaydi. Patch ichida `resourceVersion` berilsa, u shart sifatida ham ishlaydi.
- **Server o'zi ham retry qiladi.** `GuaranteedUpdate` (o'qi, o'zgartir, shartli yoz) ichki zanjirda conflict bo'lsa o'zi qayta o'qib urinadi. 409 mijozga faqat mijoz yuborgan eski `resourceVersion` bilan to'qnashganda chiqadi.
- **Hamma o'zgarish yangi revision.** `status` yozuvi, kubelet heartbeat'i (Lease), Event'lar ham storage'ga yoziladi va global hisoblagichni oshiradi. Shuning uchun faqat ikkita obyektni solishtirsangiz, ular orasidagi raqam farqi "o'sha obyekt necha marta o'zgargan"ni bildirmaydi.
- **Raft narxi.** Har yozuv leader diskiga va follower'larning ko'pchiligi diskiga `fsync` bilan tushishi kerak. Shuning uchun etcd disk kechikishiga juda sezgir: sekin disk (yoki shovqinli qo'shni) yozuv kechikishini oshiradi, leader heartbeat'ni kechiktirsa, keraksiz saylov bo'ladi. Ishlab chiqarishda etcd'ga tez SSD/NVMe va ajratilgan disk beriladi.
- **Limitlar.** etcd default'da bitta so'rov uchun 1.5 MiB, saqlagich hajmi uchun 2 GiB quota (tavsiya etilgan maksimum 8 GiB). Shuning uchun ConfigMap va Secret 1 MiB bilan cheklangan (61-darsda) va etcd'ga katta fayl yozilmaydi. Quota oshsa etcd `NOSPACE` alarmi bilan faqat o'qishga o'tadi (`database space exceeded`).
- **k3s'da kine.** k3s default'da etcd o'rnatmaydi: kine nomli shim etcd API'sining Kubernetes uchun kerak qismini taqlid qiladi va ma'lumotni SQLite (yoki MySQL, PostgreSQL) da saqlaydi. API server uni oddiy etcd deb ko'radi (shuning uchun `/readyz` da `[+]etcd ok`). SQLite faqat bitta server uchun; HA kerak bo'lsa, embedded etcd (`--cluster-init`) yoki tashqi baza.

## Misol: conflict, retry va patch

Birinchi qism: kvorum jadvali. Bu Raft'ning hisobi: yozuv commit bo'lishi uchun nechta member kerak va nechtasi o'chishi mumkin.

```ops run
const rows = [1, 2, 3, 4, 5, 6, 7].map((n) => {
  const quorum = Math.floor(n / 2) + 1;
  return { members: n, quorum, "nosozlikka chidaydi": n - quorum };
});
ops.table(rows);
```

```text
 members | quorum | nosozlikka chidaydi
---------+--------+---------------------
 1       | 1      | 0
 2       | 2      | 0
 3       | 2      | 1
 4       | 3      | 1
 5       | 3      | 2
 6       | 4      | 2
 7       | 4      | 3
```

3 member: kvorum 2, bitta nosozlikka chidaydi. 4 member: kvorum 3, yana bitta. 5 member: ikkita. Juft sonlar (2, 4, 6) oldingi toq sondan ortiq chidamlilik bermaydi: shuning uchun amalda 3 yoki 5 ishlatiladi. 7 dan ortiq member Raft'ning har yozuvda tasdiq kutish narxi tufayli foydali emas.

Ikkinchi qism: laboratoriya klasterida ikki mijoz bir ConfigMap'ni o'qiydi va yozadi. `c.api.update` eskirgan `resourceVersion` bilan haqiqiy 409 xabarini beradi; keyin retry va `patch` bilan solishtiramiz.

```ops run
const c = new ops.k8s.Cluster({ seed: 13 });
c.apply(`apiVersion: v1
kind: ConfigMap
metadata: { name: tracker-cfg }
data: { mode: blue, batch: "100" }`);
const a = c.api.get("ConfigMap", "tracker-cfg");
const b = c.api.get("ConfigMap", "tracker-cfg");
console.log("a va b resourceVersion:", a.metadata.resourceVersion, b.metadata.resourceVersion);
a.data.mode = "green";
console.log("a yozdi:", c.api.update(a).metadata.resourceVersion);
b.data.batch = "500";
try { c.api.update(b); } catch (e) { console.log(`${(e as any).code} ${(e as any).reason}: ${(e as Error).message}`); }
// retry: yangi nusxani o'qib, o'z o'zgarishini qayta qo'llash
const b2 = c.api.get("ConfigMap", "tracker-cfg");
b2.data.batch = "500";
console.log("retry yozdi:", c.api.update(b2).metadata.resourceVersion, JSON.stringify(c.get("ConfigMap", "tracker-cfg").data));
// merge patch: resourceVersion sharti yo'q, maydonlar alohida
c.patch("ConfigMap", "tracker-cfg", { data: { mode: "red" } });
c.patch("ConfigMap", "tracker-cfg", { data: { batch: "50" } });
console.log("patch'lar:", JSON.stringify(c.get("ConfigMap", "tracker-cfg").data));
ops.table(c.api.requests.filter((r) => r.kind === "ConfigMap" && r.verb !== "get").map((r) => ({ verb: r.verb, manager: r.user, code: r.code })));
```

```text
a va b resourceVersion: 1011 1011
a yozdi: 1012
409 Conflict: Operation cannot be fulfilled on configmaps "tracker-cfg": the object has been modified; please apply your changes to the latest version and try again
retry yozdi: 1013 {"mode":"green","batch":"500"}
patch'lar: {"mode":"red","batch":"50"}
 verb   | manager                   | code
--------+---------------------------+------
 create | kubectl-client-side-apply | 201
 update | api                       | 200
 update | api                       | 409
 update | api                       | 200
 update | kubectl-patch             | 200
 update | kubectl-patch             | 200
```

Ikkala mijoz ham RV 1011 ni ko'rdi. `a` yozdi va obyekt 1012 ga o'tdi, shundan keyin `b` ning `update` i `409 Conflict` bilan qaytdi: xabar real API server'nikiga aynan mos (`the object has been modified; please apply your changes to the latest version and try again`). Retry yangi nusxani o'qib, `batch` o'zgarishini qo'llaydi va muvaffaqiyatli bo'ladi: natijada `a` ning `mode: green` o'zgarishi saqlanadi, `b` ning `batch: 500` ham. Audit jadvalida `409` yozuvi ko'rinadi. Oxirgi ikki `patch` shartsiz o'tadi va bir-biriga to'sqinlik qilmaydi, chunki ular turli maydonlarni o'zgartiradi (`mode: red`, `batch: 50`).

### Real klaster: resourceVersion storage'da

Real k3s (Kubernetes 1.37, `l47` namespace). Birinchi: ConfigMap yaratib, o'zgartirib va o'chirib, `kubectl` ko'rsatgan `resourceVersion` ni kutamiz:

```bash
kubectl -n l47 create configmap tracker-cfg --from-literal=mode=blue -o jsonpath='create rv={.metadata.resourceVersion}{"\n"}'
kubectl -n l47 patch cm tracker-cfg -p '{"data":{"mode":"green"}}' -o jsonpath='patch  rv={.metadata.resourceVersion}{"\n"}'
kubectl -n l47 delete cm tracker-cfg
```

```text
create rv=5870
patch  rv=5871
configmap "tracker-cfg" deleted from l47 namespace
```

Endi k3s'ning storage'ini ochamiz. Default datastore SQLite fayli `/var/lib/rancher/k3s/server/db/state.db` (WAL rejimida; ishlab turgan bazaga tegmaslik uchun fayllarni nusxalab o'qiymiz). Jadvalning tuzilishi:

```bash
cp /var/lib/rancher/k3s/server/db/state.db* /tmp/l47/
python3 -c "
import sqlite3
c = sqlite3.connect('/tmp/l47/state.db')
print([r[1] for r in c.execute('pragma table_info(kine)')])
print(c.execute('select count(*), count(distinct name), max(id) from kine').fetchone())"
```

```text
['id', 'name', 'created', 'deleted', 'create_revision', 'prev_revision', 'lease', 'value', 'old_value']
(1753, 660, 5892)
```

Bitta `kine` jadvali: har yozuv yangi qator (`id` o'suvchi), `name` esa etcd kaliti. 660 ta kalit uchun 1753 qator: har o'zgarish eski qatorni o'chirmaydi, yangisini qo'shadi, ya'ni MVCC. Endi bizning ConfigMap'ning hayoti:

```bash
python3 -c "
import sqlite3
c = sqlite3.connect('/tmp/l47/state.db')
print('id created deleted prev_revision magic')
for r in c.execute(\"select id, created, deleted, prev_revision, hex(substr(value,1,4)) from kine where name='/registry/configmaps/l47/tracker-cfg' and id<=5872 order by id\"): print(*r)"
```

```text
id created deleted prev_revision magic
5870 1 0 0 6B387300
5871 0 0 5870 6B387300
5872 0 1 5871 
```

Bu jadvalning har qatori bitta revision. Qator `id` si aynan `kubectl` ko'rsatgan `resourceVersion`: yaratish 5870, patch 5871, o'chirish 5872 (`deleted=1`, qiymat yo'q). `prev_revision` oldingi versiyaga zanjir. `magic` ustuni qiymatning birinchi to'rt baytini ko'rsatadi: `6B387300` (`k8s` va nol bayt), ya'ni Kubernetes protobuf kodlashi. Kalit `/registry/configmaps/l47/tracker-cfg`: etcd'dagi bilan bir xil nomlash. k3s'da `etcd` yo'q, lekin API server uchun kine orqali etcd API'si bor, shuning uchun `readyz` da `etcd ok`.

Compaction ham ko'rinadi. `compact_rev_key` qatori oxirgi compaction revision'ini saqlaydi, undan eski versiyalar tozalangan; shuning uchun eski `resourceVersion` bilan watch rad etiladi:

```bash
kubectl get --raw "/api/v1/namespaces/l47/configmaps?watch=1&resourceVersion=1&timeoutSeconds=1" | jq -r .object.message
```

```text
too old resource version: 1 (762)
```

`410 Expired`: server bu resurs uchun hali bera oladigan eng eski versiyani (qavsdagi raqam) hisobiga olib, `1` ni rad etdi. 46-darsdagi qoida amalda: mijoz keshni tashlab, qayta `list` qilishi kerak.

### Real klaster: 409 va lost update

Endi haqiqiy 409. `kubectl get -o yaml` bilan ConfigMap'ni faylga saqlaymiz (unda `resourceVersion: "5875"` bor), keyin boshqa "mijoz" (`kubectl patch`) uni o'zgartiradi va biz eski faylni `kubectl replace` bilan yozamiz:

```bash
kubectl -n l47 get cm tracker-cfg -o yaml > stale.yaml            # resourceVersion: "5875", mode: blue
kubectl -n l47 patch cm tracker-cfg -p '{"data":{"mode":"green"}}'  # boshqa mijoz: RV 5876
sed -i 's/mode: blue/mode: red/' stale.yaml
kubectl replace -f stale.yaml -v=6 2>&1 | grep -E 'PUT|Error'
```

```text
"Response" verb="PUT" url="/api/v1/namespaces/l47/configmaps/tracker-cfg?fieldManager=kubectl-replace&fieldValidation=Strict" status="409 Conflict"
Error from server (Conflict): error when replacing "stale.yaml": Operation cannot be fulfilled on configmaps "tracker-cfg": the object has been modified; please apply your changes to the latest version and try again
```

`PUT` `409 Conflict` bilan qaytdi: faylda RV 5875, saqlangan obyekt esa 5876. Xabar laboratoriya modelidagi bilan so'zma-so'z bir xil. Endi fayldan `resourceVersion` qatorini olib tashlaymiz:

```bash
grep -v resourceVersion stale.yaml > norv.yaml
kubectl replace -f norv.yaml
kubectl -n l47 get cm tracker-cfg -o jsonpath='{.data.mode} rv={.metadata.resourceVersion}{"\n"}'
```

```text
configmap/tracker-cfg replaced
red rv=5877
```

Conflict yo'q, `replace` o'tdi va boshqa mijozning `mode: green` o'zgarishi jimgina `red` bilan almashtirildi. Aynan shu lost update. Sabab: `resourceVersion` bo'lmasa, shart ham yo'q. Shuning uchun CI skriptlarida `kubectl get > file; edit; replace` patterni xavfli: yoki `kubectl patch`/`apply` (server tomonda), yoki `resourceVersion` ni saqlab 409 ni kutish kerak.

### Mashq: compare-and-swap

etcd'ning shartli yozuvini o'zingiz modellang. `Store` berilgan; `update` ni shunday yozingki, bir vaqtdagi yozuvlar yo'qolmasin. Starter shartsiz yozadi (lost update).

```ops run
class Conflict extends Error {}
class Store {
  rev = 1000;
  data = new Map<string, { value: number; mod: number }>();
  get(key: string) { const e = this.data.get(key); return e ? { ...e } : undefined; }
  put(key: string, value: number, ifMod?: number): number {
    const cur = this.data.get(key);
    if (ifMod !== undefined && (cur?.mod ?? 0) !== ifMod) throw new Conflict(`409 ${key}: mod ${cur?.mod ?? 0} != ${ifMod}`);
    this.data.set(key, { value, mod: ++this.rev });
    return this.rev;
  }
}

function update(store: Store, key: string, fn: (v: number) => number, hook?: () => void, maxAttempts = 5): { value: number; attempts: number } {
  // TODO: o'qigan mod sharti bilan yozing, Conflict bo'lsa qayta o'qib qayta urining
  const cur = store.get(key);
  const next = fn(cur?.value ?? 0);
  hook?.();
  store.put(key, next);
  return { value: next, attempts: 1 };
}

const s = new Store();
s.put("counter", 10);
let other = 0;
const r = update(s, "counter", (v) => v + 1, () => { if (other++ === 0) s.put("counter", 100); });
console.log(r, s.get("counter")?.value);
```

```ops test
check("bo'sh sharoitda bitta urinish", () => {
  const s = new Store(); s.put("k", 1);
  const r = update(s, "k", (v) => v + 1);
  return r.value === 2 && r.attempts === 1 && s.get("k")!.value === 2;
});
check("bir vaqtdagi yozuv yo'qolmaydi: 10 -> (100) -> 101, 2 urinish", () => {
  const s = new Store(); s.put("k", 10);
  let n = 0;
  const r = update(s, "k", (v) => v + 1, () => { if (n++ === 0) s.put("k", 100); });
  return r.value === 101 && r.attempts === 2 && s.get("k")!.value === 101;
});
check("ikki marta to'qnashuv: 3 urinish", () => {
  const s = new Store(); s.put("k", 0);
  let n = 0;
  const r = update(s, "k", (v) => v + 1, () => { if (n++ < 2) s.put("k", s.get("k")!.value + 10); });
  return r.value === 21 && r.attempts === 3;
});
check("mavjud bo'lmagan kalit yaratiladi (mod 0 sharti)", () => {
  const s = new Store();
  const r = update(s, "new", (v) => v + 5);
  return r.value === 5 && s.get("new")!.value === 5;
});
check("yaratishda to'qnashuv: boshqa mijoz oldin yaratdi, qiymat yo'qolmaydi", () => {
  const s = new Store();
  let n = 0;
  const r = update(s, "new", (v) => v + 1, () => { if (n++ === 0) s.put("new", 50); });
  return r.value === 51 && r.attempts === 2;
});
check("urinishlar tugasa Conflict tashlanadi va qiymat buzilmaydi", () => {
  const s = new Store(); s.put("k", 1);
  let threw = false;
  try { update(s, "k", (v) => v + 1, () => { s.put("k", s.get("k")!.value + 100); }, 3); } catch (e) { threw = e instanceof Conflict; }
  return threw && s.get("k")!.value === 301;
});
```

## Qachon qo'llamaslik kerak

- **etcd'ni umumiy ma'lumotlar bazasi sifatida ishlatmang.** U kichik metadata uchun (so'rov 1.5 MiB gacha, jami 2-8 GiB). Katta obyektlar, log yoki tez-tez o'zgaradigan hisoblagichlar uni sekinlashtiradi va quota'ni to'ldiradi. Ilova ma'lumotini PostgreSQL yoki Redis'da saqlang, etcd'da emas.
- **Yagona etcd (yoki SQLite) production'da.** Bitta nusxa yagona nosozlik nuqtasi: disk o'lsa, klaster ma'lumoti yo'qoladi. 3 yoki 5 member va muntazam snapshot (zaxira) kerak (75-darsda control plane HA).
- **Juft sonli member'lar.** 4 yoki 6 member qo'shimcha chidamlilik bermaydi (yuqoridagi jadval), faqat xarajat va tarmoq bo'linishi xavfi.
- **Optimistik qulfni qo'lda aylanib o'tmang.** `resourceVersion` ni o'chirib "conflict chiqmasin" qilish xatoni yo'qotmaydi, uni jimgina ma'lumot yo'qotishga aylantiradi. 409 ni "qayta o'qib qayta urin" deb ishlang.
- **Etcd'ni qo'lda tahrirlash.** Kalitlarni `etcdctl put` bilan o'zgartirish API server'ning validatsiya, admission va watch cache'ini aylanib o'tadi. Faqat zaxiradan tiklash kabi favqulodda holatlarda.
- **Tashqi SQL (k3s kine) va multi-master.** kine HA uchun tashqi SQL bilan ishlaydi, lekin hujjatga ko'ra `auto_increment_increment` birdan katta bo'lgan multi-master bazalar qo'llab-quvvatlanmaydi: revision doim aynan 1 ga oshishi kerak.

## Production'da

- Zaxira: etcd snapshot'larini muntazam olish va tiklashni sinash (`etcdctl snapshot save/restore`; k3s'da `k3s etcd-snapshot` embedded etcd uchun, SQLite uchun `state.db` fayli nusxasi). Tiklanmagan zaxira zaxira emas.
- Sog'liq: `kubectl get --raw='/readyz?verbose'` dagi `etcd` qatorlari; etcd metrikalari: `etcd_disk_wal_fsync_duration_seconds` va `etcd_disk_backend_commit_duration_seconds` (disk kechikishi), `etcd_server_leader_changes_seen_total` (tez-tez saylov signal), `etcd_mvcc_db_total_size_in_bytes` (quota'ga yaqinlik).
- Hajm: API server metrikasi `apiserver_storage_objects` qaysi resurs turi ko'p joy egallashini ko'rsatadi; ko'pincha `events` yoki ishlatilmayotgan ConfigMap/Secret. Quota oshishidan oldin ogohlantirish qo'ying (13-modulda alert qoidalari).
- Conflict'larni kuzating: `apiserver_request_total{code="409"}` o'sishi ikki avtomatika bir obyektni bir vaqtda yozayotganini bildiradi (masalan, ikkita controller). Bu loop'lar to'qnashuvi belgisi (43 va 48-darslar).
- Kod yozsangiz: klient kutubxonasida `RetryOnConflict` ishlating, `PUT` o'rniga ko'p hollarda `PATCH` yoki server-side apply (46-dars) tanlang va `resourceVersion` ni o'zgartirmasdan qaytaring.

## Xulosa

- etcd Raft bilan izchil key-value saqlagich: yozuv a'zolarning ko'pchiligi (kvorum) tasdiqlagandan keyin commit bo'ladi, shuning uchun 3 member 1 ta, 5 member 2 ta nosozlikka chidaydi, juft sonlar foyda bermaydi.
- Har yozuv yangi global revision oladi (MVCC), `metadata.resourceVersion` aynan shu: k3s'da u SQLite'dagi `kine` jadvali qatorining `id`si. Compaction eski revision'larni tozalaydi, shuning uchun juda eski versiyadan watch `410 Expired` beradi.
- Optimistik concurrency: `PUT` da `resourceVersion` storage'dagi `mod_revision` bilan taqqoslanadi. Mos kelmasa `409 Conflict`: mijoz qayta o'qib, o'zgarishni qayta qo'llab yozadi.
- `resourceVersion`siz `PUT` (masalan `kubectl replace` eski fayldan) shartsiz almashtiradi va lost update beradi; `PATCH` va server-side apply serverda o'qib-yozadi va turli maydonlarni to'qnashtirmaydi.
- k3s default'da etcd o'rniga kine/SQLite ishlatadi: bitta server uchun. HA uchun embedded etcd yoki tashqi baza, 3-5 member va zaxira kerak; etcd disk kechikishiga, quota'ga va compaction'ga sezgir.
