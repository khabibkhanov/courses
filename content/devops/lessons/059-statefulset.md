---
n: 59
slug: statefulset
title: "StatefulSet: barqaror identifikator, tartibli rollout va PVC shablonlari"
summary: "Deployment pod'lari almashtiriladigan, StatefulSet pod'lari esa o'z identifikatoriga ega: barqaror ordinal nom (pg-0, pg-1), headless Service orqali barqaror DNS va har pod uchun alohida PVC (volumeClaimTemplates). OrderedReady va Parallel podManagementPolicy, teskari tartibda scale down va rolling update, partition bilan bosqichli yangilash, OnDelete, PVC saqlanishi va persistentVolumeClaimRetentionPolicy, at-most-one kafolati. Laboratoriyada tartibli ishga tushish, pod o'chganda nom va PVC saqlanishi, partition; real k3s'da PVC'lar, DNS va retention policy."
duration: 70
sources:
  - id: k8s-statefulset
    note: "Identifikatorlar, headless Service, podManagementPolicy, updateStrategy va partition, volumeClaimTemplates, persistentVolumeClaimRetentionPolicy, at-most-one semantikasi"
  - id: k8s-pv
    note: "PVC va PV bog'lanishi, storage class va reclaim policy (66-darslar bilan bog'liq)"
quiz:
  - q: "`kubectl delete pod pg-1` dan keyin StatefulSet yangi pod yaratdi. Nima o'zgaradi va nima saqlanadi?"
    options:
      - "Nom yangi tasodifiy suffiks oladi va PVC qayta yaratilib, ma'lumot yo'qoladi"
      - "Hech narsa o'zgarmaydi: pod'ning UID va IP manzili ham eski holida qoladi"
      - "Nom, PVC va DNS saqlanadi, pod'ning UID hamda IP manzili esa yangi bo'ladi"
      - "Pod keyingi bo'sh ordinalni (`pg-3`) olib, `data-pg-1` PVC'siga ulanadi"
    answer: 2
    explain: "Identifikator ordinal indeksga bog'langan: nom, DNS yozuvi va PVC saqlanadi. Pod esa yangi obyekt: uning UID'si va IP'si boshqa. Shuning uchun mijoz IP emas, `pg-1.pg` DNS nomi orqali ulanishi kerak."
  - q: "StatefulSet 3 replikadan 1 ga kichraytirildi (default sozlamalar). `data-pg-1` va `data-pg-2` PVC'lariga nima bo'ladi?"
    options:
      - "Saqlanadi: `whenScaled` default holatda `Retain` qiymatini oladi"
      - "O'chiriladi: pod yo'q bo'lsa, unga tegishli PVC ham olib tashlanadi"
      - "5 daqiqagina saqlanadi, keyin controller ularni o'zi o'chiradi"
      - "`pg-0` pod'iga ulanadi va u ma'lumotni o'ziga ko'chirib oladi"
    answer: 0
    explain: "Default Retain: PVC'lar ma'lumot yo'qolmasligi uchun qoldiriladi. Retention policy `whenScaled: Delete` bo'lsa kichraytirishda PVC ham o'chadi (real k3s'da shunday ko'rsatildi). Hech qanday 5 daqiqalik taymer yo'q."
  - q: "`podManagementPolicy: OrderedReady` (default). `pg-1` hech qachon Ready bo'lmaydi (readiness probe xato). `pg-2` ga nima bo'ladi?"
    options:
      - "`pg-2` parallel yaratiladi: xato probe faqat `pg-1`ning o'z trafigiga ta'sir qiladi"
      - "`pg-1` 30 soniyadan keyin qayta yaratiladi, so'ng `pg-2` navbati kelib ishga tushadi"
      - "`pg-2` yaratiladi: StatefulSet uchun `pg-1` `Running` bo'lishining o'zi yetarli"
      - "`pg-2` yaratilmaydi: ketma-ketlik bo'yicha u avval `pg-1` Ready holatiga o'tishini kutib turadi"
    answer: 3
    explain: "OrderedReady kafolati: `i` ordinalli pod yaratilishidan oldin `0..i-1` hammasi Running va Ready. Bu ma'lumotlar bazasi klasterlarida (birlamchi oldin, replikalar keyin) kerak, lekin buzilgan pod'ni tuzatmaguncha davom etmaydi. Mustaqil pod'lar uchun `Parallel`."
  - q: "5 replikali StatefulSet, `updateStrategy.rollingUpdate.partition: 3`. Template o'zgartirildi. Qaysi pod'lar yangilanadi?"
    options:
      - "`pg-0`, `pg-1`, `pg-2`: partition birinchi uchta pod'ni belgilaydi"
      - "`pg-3` va `pg-4` yangilanadi: avval `pg-4`, undan keyingina `pg-3`"
      - "Hech qaysi: partition berilsa rollout butunlay to'xtatib turiladi"
      - "Hammasi: partition bir vaqtda nechtadan pod yangilanishini belgilaydi"
    answer: 1
    explain: "`partition` - yangilanadigan eng kichik ordinal: `ordinal >= partition` yangi revision oladi, pastroqlari eski revision'da qoladi (hatto pod qayta yaratilsa ham). Yangilash eng katta ordinaldan boshlanadi. Canary uchun partition'ni replika soniga yaqin qilib, asta-sekin pasaytiring."
  - q: "Nega StatefulSet uchun odatda `clusterIP: None` (headless) Service kerak?"
    options:
      - "Headless Service proxy'ni chetlab o'tib, ma'lumotlar bazasi uchun load balancing'ni tezlatadi"
      - "ClusterIP yoki NodePort Service bo'lsa, StatefulSet controller pod yaratishdan bosh tortadi"
      - "DNS'da har pod'ga alohida yozuv beradi, shuning uchun mijoz aniq bir ordinalga ulanadi"
      - "Headless Service PVC'larni ordinalga bog'lab, pod qaytganda o'sha diskni ulab beradi"
    answer: 2
    explain: "`spec.serviceName` pod'larning DNS nomlarini beradi. Headless Service'da `pg` ning o'zi barcha pod IP'larini qaytaradi, `pg-N.pg` esa bittasini. Oddiy Service ham qo'shimcha qilib yaratilishi mumkin (o'qish trafigi uchun), lekin identifikator uchun headless kerak."
  - q: "Node'ning tarmog'i uzildi, unda `pg-0` bor. StatefulSet nima qiladi?"
    options:
      - "Deployment kabi darhol boshqa node'da yangi `pg-0` pod'ini yaratib ishga tushiradi"
      - "Eski `pg-0` pod'i to'xtaganiga ishonch hosil bo'lmaguncha yangisini yaratmaydi"
      - "`data-pg-0` PVC'sini o'chirib, boshqa node'da bo'sh diskli yangi `pg-0` yaratadi"
      - "`pg-1`ni `pg-0` deb qayta nomlab, birlamchi vazifasini o'sha pod'ga o'tkazadi"
    answer: 1
    explain: "StatefulSet ikki pod bir xil identifikator va bir xil PVC bilan bir vaqtda ishlamasligini kafolatlaydi (ma'lumot buzilishining oldi). Shuning uchun node holati noma'lum bo'lsa, u kutadi. Qo'lda `--force --grace-period=0` bilan o'chirish faqat node haqiqatan o'chganiga ishonch bo'lsa xavfsiz."
task:
  title: "StatefulSet tartiblari: ismlar, PVC, update va scale"
  prompt: |
    StatefulSet'ning deterministik qoidalarini kodga aylantiring:

    - `pvcName(template, sts, i)` - PVC nomi: `<template>-<sts>-<i>` (masalan `data-pg-1`).
    - `fqdn(ns, svc, sts, i)` - pod'ning to'liq DNS nomi: `<sts>-<i>.<svc>.<ns>.svc.cluster.local`.
    - `updateOrder(replicas, partition)` - rolling update'da yangilanadigan ordinallar: faqat `>= partition`, **eng kattasidan boshlab**.
    - `scaleDownOrder(current, target)` - kichraytirishda o'chiriladigan ordinallar: eng kattasidan boshlab (`current - 1` dan `target` gacha).
    - `startTimes(replicas, readySeconds, policy)` - har ordinalning yaratilish vaqti (soniya): `OrderedReady` da `i * readySeconds`, `Parallel` da hammasi 0.

    Starter ordinallarni o'sish tartibida beradi, `partition`ni hisobga olmaydi va `policy`ni e'tiborsiz qoldiradi.
  lang: ts
  starter: |
    const pvcName = (template: string, sts: string, i: number) => `${template}-${sts}-${i}`;
    const fqdn = (ns: string, svc: string, sts: string, i: number) => `${sts}-${i}.${svc}.${ns}.svc.cluster.local`;

    // Faqat ordinal >= partition, eng kattasidan boshlab.
    function updateOrder(replicas: number, partition: number): number[] {
      // TODO
      return [...Array(replicas).keys()];
    }

    // current dan target gacha kichraytirish: o'chiriladigan ordinallar, eng kattasidan boshlab.
    function scaleDownOrder(current: number, target: number): number[] {
      // TODO
      return [...Array(current - target).keys()].map((k) => target + k);
    }

    // Har ordinal qachon yaratiladi: OrderedReady da oldingisi Ready bo'lgach (i * readySeconds), Parallel da hammasi 0.
    function startTimes(replicas: number, readySeconds: number, policy: "OrderedReady" | "Parallel"): number[] {
      // TODO
      return [...Array(replicas).keys()].map(() => 0);
    }

    console.log(updateOrder(5, 3).join(","), startTimes(3, 15, "OrderedReady").join(","));
  solution: |
    const pvcName = (template: string, sts: string, i: number) => `${template}-${sts}-${i}`;
    const fqdn = (ns: string, svc: string, sts: string, i: number) => `${sts}-${i}.${svc}.${ns}.svc.cluster.local`;

    // Faqat ordinal >= partition, eng kattasidan boshlab.
    function updateOrder(replicas: number, partition: number): number[] {
      const out: number[] = [];
      for (let i = replicas - 1; i >= partition; i--) out.push(i);
      return out;
    }

    // current dan target gacha kichraytirish: o'chiriladigan ordinallar, eng kattasidan boshlab.
    function scaleDownOrder(current: number, target: number): number[] {
      const out: number[] = [];
      for (let i = current - 1; i >= target; i--) out.push(i);
      return out;
    }

    // Har ordinal qachon yaratiladi: OrderedReady da oldingisi Ready bo'lgach (i * readySeconds), Parallel da hammasi 0.
    function startTimes(replicas: number, readySeconds: number, policy: "OrderedReady" | "Parallel"): number[] {
      return [...Array(replicas).keys()].map((i) => (policy === "Parallel" ? 0 : i * readySeconds));
    }

    console.log(updateOrder(5, 3).join(","), startTimes(3, 15, "OrderedReady").join(","));
  solutionNotes: |
    - Identifikator ordinal bilan to'liq aniqlanadi: nom, PVC (`<template>-<sts>-<i>`) va DNS (`<pod>.<service>.<ns>.svc.cluster.local`). Shu sababli pod qayta yaratilsa ham ma'lumot va manzil saqlanadi.
    - Yangilash va kichraytirish teskari tartibda: ma'lumotlar bazasi klasterida eng yuqori ordinallar odatda replikalar, birlamchi `pg-0` oxirgi yangilanadi.
    - `partition` pastdagi pod'larni eski revision'da ushlab turadi: `updateOrder(5, 3)` faqat `[4, 3]`. `partition >= replicas` bo'lsa hech narsa yangilanmaydi (bo'sh ro'yxat).
    - `OrderedReady` da boshlanish vaqti oldingi pod Ready bo'lish vaqtiga bog'liq (bu yerda soddalashtirilgan: har pod `readySeconds`), `Parallel` esa hammasini birdaniga yaratadi.
  checklist:
    - "PVC nomi `<template>-<sts>-<i>`, DNS nomi `<pod>.<svc>.<ns>.svc.cluster.local`"
    - "`updateOrder` faqat `ordinal >= partition` va kamayish tartibida"
    - "`scaleDownOrder` eng kattasidan `target` gacha"
    - "`startTimes` `OrderedReady` da ketma-ket, `Parallel` da bir vaqtda"
---

## Muammo

`ingest-api` va `worker` stateless: istalgan pod almashtirilishi mumkin, nomi va IP'si ahamiyatsiz. PostgreSQL esa boshqacha. Birlamchi (primary) va ikkita replika bor. Replikalar birlamchiga ma'lum bir nom bilan ulanadi, har biri o'z ma'lumotlar katalogiga ega va pod qayta ishga tushganda aynan o'sha katalogni olishi kerak. Deployment'da bu bajarilmaydi:

- pod nomlari tasodifiy (`pg-7d9f6c-x8k2p`) va qayta yaratishda o'zgaradi;
- ular bitta PVC'ni baham ko'rishi yoki hech biri ega bo'lmasligi mumkin;
- hammasi birdaniga yaratiladi va birdaniga yangilanadi, birlamchi va replika tartibi buziladi.

Natija: replika qayta ishga tushganda bo'sh katalog bilan ko'tariladi va nolinchi nusxadan sinxronlanadi, yoki ikkita pod bir ma'lumotga yozadi. 52-53-darslarda Deployment pod'larning o'zaro almashtirilishiga tayanardi. Bu dars unga qarama-qarshi bo'lgan primitiv: **StatefulSet**, pod'ga barqaror identifikator beradigan controller.

## Asosiy g'oya

StatefulSet uch narsani kafolatlaydi:

1. **Barqaror nom**: pod'lar `<sts>-0`, `<sts>-1`, ... deb nomlanadi va pod o'chib qayta yaratilganda ham o'sha nomni oladi.
2. **Barqaror tarmoq identifikatori**: `spec.serviceName` ko'rsatgan headless Service orqali har pod'ning o'z DNS nomi bor: `pg-0.pg.<ns>.svc.cluster.local`.
3. **Barqaror saqlash**: `volumeClaimTemplates` har ordinal uchun alohida PVC yaratadi (`data-pg-0`, `data-pg-1`). Pod qayta yaratilsa o'sha PVC ulanadi.

Qo'shimcha: pod'lar **tartib** bilan yaratiladi, yangilanadi va o'chiriladi, va controller "bir identifikatordan ko'pi bilan bitta" (at-most-one) qoidasiga amal qiladi.

```yaml
apiVersion: v1
kind: Service
metadata: { name: pg }
spec:
  clusterIP: None            # headless
  selector: { app: pg }
  ports: [{ port: 5432 }]
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: pg }
spec:
  serviceName: pg            # headless Service nomi
  replicas: 3
  selector: { matchLabels: { app: pg } }
  template:
    metadata: { labels: { app: pg } }
    spec:
      containers:
      - name: db
        image: postgres:18-alpine
        volumeMounts: [{ name: data, mountPath: /var/lib/postgresql/data }]
  volumeClaimTemplates:
  - metadata: { name: data }
    spec:
      accessModes: [ReadWriteOnce]
      resources: { requests: { storage: 10Gi } }
```

### Headless Service va DNS

Headless Service (`clusterIP: None`) virtual IP bermaydi (63-darsda Service, 64-darsda headless). DNS shunday javob beradi: `pg.<ns>.svc` barcha tayyor pod'larning IP'larini qaytaradi, `pg-0.pg.<ns>.svc` esa faqat `pg-0` ning IP'sini. Mijoz (replika) birlamchiga IP bilan emas, `pg-0.pg` nomi bilan ulanadi: pod qayta yaratilib IP o'zgarsa ham, DNS yozuvi yangilanadi. `spec.serviceName` majburiy, Service'ning o'zi StatefulSet tomonidan yaratilmaydi, uni o'zingiz yaratasiz.

### volumeClaimTemplates va PVC

Controller har ordinal uchun `<template>-<sts>-<i>` nomli PVC yaratadi. PVC ni pod emas, StatefulSet boshqaradi, shuning uchun pod o'chsa PVC qoladi. Bu ataylab qilingan: ma'lumot pod hayotidan uzoq yashaydi. Yangi pod yaratilganda controller PVC allaqachon mavjudligini ko'radi va uni ulaydi. 66-70-darslarda PV/PVC batafsil bo'ladi; hozirgi muhim fakt: `ReadWriteOnce` PVC bitta node'dan ulanadi, `local-path` storage class (k3s default) esa PV'ni node'ning o'zida yaratadi va pod faqat shu node'da ishlay oladi.

### podManagementPolicy

- `OrderedReady` (default): `i` ordinalli pod yaratilishidan oldin `0..i-1` Running va Ready bo'lishi shart. Kichraytirishda teskari tartib va har pod to'liq to'xtagach keyingisi.
- `Parallel`: hamma pod'lar bir vaqtda yaratiladi va o'chiriladi, tartib kafolati yo'q. Bu faqat ishga tushish tartibiga ta'sir qiladi, rolling update'ga emas.

```mermaid
sequenceDiagram
  participant C as StatefulSet controller
  participant K as kubelet
  C->>K: pg-0 yaratildi (PVC data-pg-0)
  K-->>C: pg-0 Running va Ready
  C->>K: pg-1 yaratildi (PVC data-pg-1)
  K-->>C: pg-1 Running va Ready
  C->>K: pg-2 yaratildi (PVC data-pg-2)
  K-->>C: pg-2 Running va Ready
  Note over C,K: o'chirishda teskari: pg-2, pg-1, pg-0
```

### updateStrategy va partition

`RollingUpdate` (default): template o'zgarsa pod'lar **eng katta ordinaldan** boshlab bittadan yangilanadi, har biri Ready bo'lgunicha keyingisi kutiladi. `OnDelete`: controller o'zi hech narsani yangilamaydi, yangi revision faqat pod'ni qo'lda o'chirganingizda qo'llanadi.

`rollingUpdate.partition: N`: faqat `ordinal >= N` pod'lar yangi revision oladi, qolganlari eski template bilan qoladi (hatto ular qayta yaratilsa ham). Bu bosqichli (canary) yangilash: avval `partition = replicas - 1` (faqat oxirgi pod), natijani tekshirib, partition'ni pasaytirish. `partition` ni `replicas` dan katta qilib, yangilanishni vaqtincha to'xtatish ham mumkin. 1.37 klasterida `rollingUpdate.maxUnavailable` default `1` (real chiqishda ko'rinadi) va `minReadySeconds` pod Ready bo'lgandan keyin qo'shimcha kutishni beradi.

## Chuqurroq: kafolatlar va chegaralar

### At-most-one

Deployment'da node uzilsa, controller 5 daqiqalik toleration'dan keyin (57-dars) yangi pod yaratadi, eskisi esa uzilgan node'da ishlashda davom etishi mumkin. Barqaror identifikator bilan bu xavfli: bir PVC'ni ikki pod bir vaqtda ishlatsa, ma'lumot buziladi. StatefulSet controller yangi `pg-0` ni faqat eskisining to'xtaganiga ishonch hosil qilgandan keyin yaratadi. Node'ning holati noma'lum bo'lsa, pod `Terminating`/`Unknown` da qoladi. Tiklash: node qaytadi, yoki node obyekti klasterdan o'chiriladi, yoki operator node chindan o'chganiga ishonch hosil qilib `kubectl delete pod --force --grace-period=0` bajaradi. Bu qaror mavjudlikka emas, izchillikka ustuvorlik beradi.

### Ordinal, identifikator va yangilash

`spec.ordinals.start` ordinallarni boshqa raqamdan boshlash imkonini beradi (masalan, bitta klasterni ikki StatefulSet'ga bo'lib ko'chirishda). `controller-revision-hash` label'i pod qaysi revision'da ekanini ko'rsatadi: yangilash vaqtida `kubectl get pods -L controller-revision-hash` eski va yangi pod'larni ajratadi. StatefulSet'ning faqat ayrim maydonlarini o'zgartirish mumkin: `replicas`, `template`, `updateStrategy`, `persistentVolumeClaimRetentionPolicy`, `minReadySeconds`, `ordinals`, `revisionHistoryLimit`. `volumeClaimTemplates` va `serviceName` o'zgartirib bo'lmaydi.

### PVC hayot sikli

Default'da PVC'lar StatefulSet o'chirilganda ham, kichraytirilganda ham saqlanadi. `persistentVolumeClaimRetentionPolicy` buni boshqaradi:

| Maydon | Retain (default) | Delete |
|---|---|---|
| `whenDeleted` | StatefulSet o'chirilsa PVC qoladi | PVC ham o'chadi |
| `whenScaled` | kichraytirishda PVC qoladi | kamayib ketgan ordinal PVC'lari o'chadi |

PVC o'chganda PV'ning taqdiri storage class `reclaimPolicy` (Delete yoki Retain) bilan belgilanadi (68-dars). Eslatma: PVC retention faqat ordinal kichraytirish va StatefulSet o'chirilishida ishlaydi, pod oddiy qayta yaratilganda yoki node drain'da PVC o'chmaydi.

### StatefulSet nima emas

StatefulSet ma'lumotlar bazasini "boshqarmaydi": birlamchi saylash, replikatsiya, backup, failover va sxema migratsiyasi unda yo'q. U faqat identifikator va saqlash primitivi. Haqiqiy ishonchli klaster uchun odatda operator (CloudNativePG, Zalando postgres-operator va shunga o'xshash) ishlatiladi: u StatefulSet (yoki pod'lar) ustiga failover mantiqini qo'shadi.

## Misol: laboratoriyada

### Tartibli ishga tushish

Uch replikali `pg` StatefulSet, har bir pod 5 soniyada tayyor bo'ladi (`startup: 5`, probe har soniya). `c.api.watch` pod'lar yaratilgan va Ready bo'lgan vaqtlarni yozadi.

```ops run
const STS = `apiVersion: v1
kind: Service
metadata: { name: pg }
spec: { clusterIP: None, selector: { app: pg }, ports: [{ port: 5432 }] }
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: pg }
spec:
  serviceName: pg
  replicas: 3
  selector: { matchLabels: { app: pg } }
  template:
    metadata: { labels: { app: pg } }
    spec:
      containers:
      - name: db
        image: db:v1
        readinessProbe: { tcpSocket: { port: 5432 }, periodSeconds: 1 }
        volumeMounts: [{ name: data, mountPath: /var/lib/postgresql/data }]
  volumeClaimTemplates:
  - metadata: { name: data }
    spec: { accessModes: [ReadWriteOnce], resources: { requests: { storage: 1Gi } } }`;
const c = new ops.k8s.Cluster({ seed: 10 });
c.app("db:v1", { startup: 5 });
c.apply(STS);
const created: Record<string, number> = {}, ready: Record<string, number> = {};
c.api.watch("Pod", (t, p) => {
  created[p.metadata.name] ??= c.now;
  if (p.status?.conditions?.some((x: any) => x.type === "Ready" && x.status === "True")) ready[p.metadata.name] ??= c.now;
});
c.run(60);
ops.table(["pg-0", "pg-1", "pg-2"].map((n) => ({ pod: n, "yaratildi, s": created[n], "Ready, s": ready[n] })));
c.kubectl("get pvc");
```

```text
 pod  | yaratildi, s | Ready, s
------+--------------+----------
 pg-0 | 0            | 14
 pg-1 | 15           | 29
 pg-2 | 30           | 44
NAME        STATUS   VOLUME                                     CAPACITY   ACCESS MODES   STORAGECLASS   VOLUMEATTRIBUTESCLASS   AGE
data-pg-0   Bound    pvc-38744250-0d13-449d-9f4d-a9ac8c4d482b   1Gi        RWO            local-path     <unset>                 60s
data-pg-1   Bound    pvc-1a4cb385-e442-4dce-ade7-93654dc1bb17   1Gi        RWO            local-path     <unset>                 45s
data-pg-2   Bound    pvc-a29be8d5-59b3-4f41-9ea3-544e98606938   1Gi        RWO            local-path     <unset>                 30s
```

Har keyingi pod oldingisi Ready bo'lgandan keyin yaratildi: `pg-0` 14 s da Ready bo'ldi, `pg-1` 15 s da yaratildi (model 1 soniyalik qadamlar bilan ishlaydi), `pg-2` esa `pg-1` Ready (29 s) bo'lgach, 30 s da. Har ordinal uchun o'z PVC'si (`data-pg-0..2`) yaratildi va `Bound`. Modelda storage `local-path` (k3s default), `WaitForFirstConsumer` bilan: PVC pod node'ga tanlangandan keyin ulanadi. Bu 57-darsdagi `VolumeBinding` plugin'i va node tanlash bilan bog'liq.

### Pod o'chganda nom, PVC va DNS

`pg-1` ni o'chiramiz va 30 soniya o'tkazamiz: nom bir xil, UID boshqa. So'ng 3 dan 1 ga kichraytiramiz: pod'lar teskari tartibda o'chadi, PVC'lar qoladi. DNS: `pg-0.pg` bitta IP, `pg` ning o'zi hozirgi pod'lar IP'larini qaytaradi.

```ops run
const c = new ops.k8s.Cluster({ seed: 10 });
c.app("db:v1", { startup: 5 });
c.apply(`apiVersion: v1
kind: Service
metadata: { name: pg }
spec: { clusterIP: None, selector: { app: pg }, ports: [{ port: 5432 }] }
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: pg }
spec:
  serviceName: pg
  replicas: 3
  selector: { matchLabels: { app: pg } }
  template:
    metadata: { labels: { app: pg } }
    spec:
      containers:
      - name: db
        image: db:v1
        readinessProbe: { tcpSocket: { port: 5432 }, periodSeconds: 1 }
        volumeMounts: [{ name: data, mountPath: /data }]
  volumeClaimTemplates:
  - metadata: { name: data }
    spec: { accessModes: [ReadWriteOnce], resources: { requests: { storage: 1Gi } } }`);
c.run(60);
const before = c.get("Pod", "pg-1");
const pvcBefore = c.get("PersistentVolumeClaim", "data-pg-1").metadata.uid;
c.delete("pod", "pg-1");
c.run(30);
const after = c.get("Pod", "pg-1");
console.log("nom:", after.metadata.name, "| uid o'zgardi:", after.metadata.uid !== before.metadata.uid, "| PVC uid bir xil:", c.get("PersistentVolumeClaim", "data-pg-1").metadata.uid === pvcBefore);
console.log("pg-1.pg:", c.dns("pg-1.pg").answer.length, "yozuv; pg:", c.dns("pg").answer.length, "yozuv");
const deleted: string[] = [];
c.api.watch("Pod", (t, p) => { if (t === "DELETED") deleted.push(p.metadata.name); });
c.scale("StatefulSet", "pg", 1);
c.run(40);
console.log("o'chish tartibi:", deleted.join(" -> "));
console.log("PVC'lar:", c.get("PersistentVolumeClaim").map((p: any) => p.metadata.name).join(", "));
```

```text
nom: pg-1 | uid o'zgardi: true | PVC uid bir xil: true
pg-1.pg: 1 yozuv; pg: 3 yozuv
o'chish tartibi: pg-2 -> pg-1
PVC'lar: data-pg-0, data-pg-1, data-pg-2
```

Pod'ning nomi, PVC'si (UID bir xil) va DNS nomi saqlandi, pod obyektining UID'si boshqa. `pg-2` birinchi o'chdi, so'ng `pg-1`: teskari tartib. Uchala PVC kichraytirishdan keyin ham qoldi: default `Retain`. Replikani qayta oshirsangiz `pg-1` eski ma'lumotni topadi. Model eslatmasi: laboratoriya `persistentVolumeClaimRetentionPolicy` ni qabul qiladi, lekin PVC'ni o'chirishni modellashtirmaydi. `whenScaled: Delete` ning real ishlashini quyida real klasterda ko'ramiz.

### Partition bilan bosqichli yangilash

`partition: 2` bilan template'ni `db:v1` dan `db:v2` ga o'zgartiramiz: faqat `pg-2` yangilanadi. So'ng partition'ni 0 ga tushiramiz: qolganlari teskari tartibda (`pg-1`, so'ng `pg-0`).

```ops run
const c = new ops.k8s.Cluster({ seed: 10 });
c.app("db:v1", { startup: 3 }).app("db:v2", { startup: 3 });
c.apply(`apiVersion: apps/v1
kind: StatefulSet
metadata: { name: pg }
spec:
  serviceName: pg
  replicas: 3
  updateStrategy: { type: RollingUpdate, rollingUpdate: { partition: 2 } }
  selector: { matchLabels: { app: pg } }
  template:
    metadata: { labels: { app: pg } }
    spec:
      containers:
      - name: db
        image: db:v1
        readinessProbe: { tcpSocket: { port: 5432 }, periodSeconds: 1 }
  volumeClaimTemplates:
  - metadata: { name: data }
    spec: { accessModes: [ReadWriteOnce], resources: { requests: { storage: 1Gi } } }`);
c.run(40);
const img = () => c.pods({ selector: "app=pg" }).map((p) => p.name + "=" + c.get("Pod", p.name).spec.containers[0].image).join(" ");
console.log("boshlang'ich:", img());
c.patch("sts", "pg", { spec: { template: { spec: { containers: [{ name: "db", image: "db:v2" }] } } } });
c.run(30);
console.log("partition 2:  ", img());
c.kubectl("rollout status sts/pg --timeout=1s");
const order: string[] = [];
c.api.watch("Pod", (t, p) => { if (t === "DELETED") order.push(p.metadata.name); });
c.patch("sts", "pg", { spec: { updateStrategy: { rollingUpdate: { partition: 0 } } } });
c.run(60);
console.log("partition 0:  ", img(), "| tartib:", order.join(" -> "));
```

```text
boshlang'ich: pg-0=db:v1 pg-1=db:v1 pg-2=db:v1
partition 2:   pg-0=db:v1 pg-1=db:v1 pg-2=db:v2
partitioned roll out complete: 1 new pods have been updated...
partition 0:   pg-0=db:v2 pg-1=db:v2 pg-2=db:v2 | tartib: pg-1 -> pg-0
```

`partition: 2` da faqat `pg-2` yangi revision oldi, `rollout status` "partitioned roll out complete" deb xabar beradi (bu yangilash tugagani emas, partition cheklagan qismi tugagani). Partition 0 ga tushirilgach yangilash teskari tartibda davom etdi.

### Mashq: ordinallar va tartiblar

Deterministik qoidalarni o'zingiz yozing: PVC va DNS nomlari, yangilash tartibi (`partition` bilan), kichraytirish tartibi va ishga tushish vaqtlari.

```ops run
const pvcName = (template: string, sts: string, i: number) => `${template}-${sts}-${i}`;
const fqdn = (ns: string, svc: string, sts: string, i: number) => `${sts}-${i}.${svc}.${ns}.svc.cluster.local`;

// Faqat ordinal >= partition, eng kattasidan boshlab.
function updateOrder(replicas: number, partition: number): number[] {
  // TODO
  return [...Array(replicas).keys()];
}

// current dan target gacha kichraytirish: o'chiriladigan ordinallar, eng kattasidan boshlab.
function scaleDownOrder(current: number, target: number): number[] {
  // TODO
  return [...Array(current - target).keys()].map((k) => target + k);
}

// Har ordinal qachon yaratiladi: OrderedReady da oldingisi Ready bo'lgach (i * readySeconds), Parallel da hammasi 0.
function startTimes(replicas: number, readySeconds: number, policy: "OrderedReady" | "Parallel"): number[] {
  // TODO
  return [...Array(replicas).keys()].map(() => 0);
}

console.log(updateOrder(5, 3).join(","), startTimes(3, 15, "OrderedReady").join(","));
```

```ops test
check("PVC nomi: template-sts-ordinal", () => pvcName("data", "pg", 1) === "data-pg-1");
check("DNS nomi to'liq", () => fqdn("prod", "pg", "pg", 0) === "pg-0.pg.prod.svc.cluster.local");
check("updateOrder: 3 replika, partition 0 -> 2,1,0", () => updateOrder(3, 0).join(",") === "2,1,0");
check("updateOrder: 5 replika, partition 3 -> 4,3", () => updateOrder(5, 3).join(",") === "4,3");
check("updateOrder: partition replikadan katta -> bo'sh", () => updateOrder(3, 3).length === 0);
check("scaleDownOrder: 5 dan 2 ga -> 4,3,2", () => scaleDownOrder(5, 2).join(",") === "4,3,2");
check("startTimes OrderedReady: 4 pod, 20 s", () => startTimes(4, 20, "OrderedReady").join(",") === "0,20,40,60");
check("startTimes Parallel: hammasi 0", () => startTimes(4, 20, "Parallel").join(",") === "0,0,0,0");
```

## Misol: real klasterda (k3s 1.37)

Namespace `l59`: headless Service `pg` va StatefulSet (3 replika, `nginx:alpine`, 100Mi PVC, `local-path`). Pod'lar ketma-ket yaratildi: har pod'ning `creationTimestamp` va Ready vaqti.

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
kubectl get sts,pods,pvc -n l59
kubectl get pods -n l59 -o custom-columns=NAME:.metadata.name,CREATED:.metadata.creationTimestamp,READY:.status.conditions[?\(@.type==\"Ready\"\)].lastTransitionTime
```

```text
NAME                  READY   AGE   CONTAINERS   IMAGES
statefulset.apps/pg   3/3     25s   db           nginx:alpine

NAME       READY   STATUS    RESTARTS   AGE   IP            NODE   NOMINATED NODE   READINESS GATES
pod/pg-0   1/1     Running   0          25s   10.42.0.120   vm     <none>           <none>
pod/pg-1   1/1     Running   0          19s   10.42.0.123   vm     <none>           <none>
pod/pg-2   1/1     Running   0          13s   10.42.0.126   vm     <none>           <none>

NAME                              STATUS   VOLUME                                     CAPACITY   ACCESS MODES   STORAGECLASS   VOLUMEATTRIBUTESCLASS   AGE
persistentvolumeclaim/data-pg-0   Bound    pvc-8eab0666-0ceb-4ae1-8257-db3427558d37   100Mi      RWO            local-path     <unset>                 25s
persistentvolumeclaim/data-pg-1   Bound    pvc-d56cef4e-e6b6-4742-a894-3deaa6a6c3dd   100Mi      RWO            local-path     <unset>                 19s
persistentvolumeclaim/data-pg-2   Bound    pvc-b5ac5b39-04d5-4e47-bf0d-949fc9e28350   100Mi      RWO            local-path     <unset>                 13s
NAME   CREATED                READY
pg-0   2026-12-16T03:50:38Z   2026-12-16T03:50:43Z
pg-1   2026-12-16T03:50:44Z   2026-12-16T03:50:50Z
pg-2   2026-12-16T03:50:50Z   2026-12-16T03:50:56Z
```

`pg-1` `03:50:44` da yaratildi, `pg-0` esa `03:50:43` da Ready bo'lgan edi. `pg-2` `pg-1` Ready (`03:50:50`) bo'lgach yaratildi. PVC'lar pod bilan birga yaratilgan (AGE bir xil).

Endi `pg-1` ga ma'lumot yozamiz, pod'ni o'chiramiz va nima o'zgarganini ko'ramiz. DNS'ni namespace'dagi `busybox` pod'idan tekshiramiz.

```bash
kubectl run dns -n l59 --image=busybox:1.37 --restart=Never --command -- sleep 120
kubectl exec -n l59 pg-1 -- sh -c 'echo "ingest-shard-1" > /data/id; hostname; cat /data/id'
kubectl delete pod pg-1 -n l59 > /dev/null
kubectl get pod pg-1 -n l59 -o jsonpath='{.status.podIP}{"\n"}'
kubectl exec -n l59 pg-1 -- cat /data/id
kubectl exec -n l59 dns -- nslookup pg-1.pg.l59.svc.cluster.local | tail -2
kubectl exec -n l59 dns -- nslookup pg.l59.svc.cluster.local | grep Address | tail -3
```

```text
pod/dns created
pg-1
ingest-shard-1
10.42.0.129
ingest-shard-1
Name:	pg-1.pg.l59.svc.cluster.local
Address: 10.42.0.129

Address: 10.42.0.120
Address: 10.42.0.126
Address: 10.42.0.129
```

Pod'ning IP'si `10.42.0.123` dan `10.42.0.129` ga o'zgardi, lekin nomi (`pg-1`), PVC va `/data/id` fayli saqlandi. DNS `pg-1.pg` yangi IP'ni qaytardi, `pg` ning o'zi uchala pod'ning IP'larini (headless: virtual IP yo'q).

Retention policy. Avval default (`Retain`) bilan 1 ga kichraytiramiz, qayta oshiramiz (eski ma'lumot qaytadi), keyin `whenScaled: Delete` qo'yib yana kichraytiramiz:

```bash
kubectl scale sts pg -n l59 --replicas=1; sleep 20; kubectl get pods,pvc -n l59 -o name
kubectl scale sts pg -n l59 --replicas=3; sleep 30; kubectl exec -n l59 pg-1 -- cat /data/id
kubectl patch sts pg -n l59 --type merge -p '{"spec":{"persistentVolumeClaimRetentionPolicy":{"whenScaled":"Delete","whenDeleted":"Retain"}}}'
kubectl scale sts pg -n l59 --replicas=1; sleep 25; kubectl get pods,pvc -n l59 -o name
```

```text
statefulset.apps/pg scaled
pod/dns
pod/pg-0
persistentvolumeclaim/data-pg-0
persistentvolumeclaim/data-pg-1
persistentvolumeclaim/data-pg-2
statefulset.apps/pg scaled
ingest-shard-1
statefulset.apps/pg patched
statefulset.apps/pg scaled
pod/dns
pod/pg-0
persistentvolumeclaim/data-pg-0
```

Default'da uchala PVC kichraytirishdan keyin qoldi va `pg-1` qayta ko'tarilganda `ingest-shard-1` ni o'qidi. `whenScaled: Delete` dan keyin `data-pg-1` va `data-pg-2` o'chdi.

Bosqichli yangilash: partition 2 va env'ni o'zgartirish (yangi revision):

```bash
kubectl scale sts pg -n l59 --replicas=3
kubectl patch sts pg -n l59 --type merge -p '{"spec":{"updateStrategy":{"rollingUpdate":{"partition":2}}}}'
kubectl set env sts/pg -n l59 SHARD_MODE=v2
kubectl get pods -n l59 -l app=pg -L controller-revision-hash
kubectl rollout status sts/pg -n l59 --timeout=5s
kubectl patch sts pg -n l59 --type merge -p '{"spec":{"updateStrategy":{"rollingUpdate":{"partition":0}}}}'
sleep 40; kubectl get pods -n l59 -l app=pg -L controller-revision-hash
```

```text
NAME   READY   STATUS    RESTARTS   AGE    CONTROLLER-REVISION-HASH
pg-0   1/1     Running   0          3m5s   pg-854949fcf7
pg-1   1/1     Running   0          50s    pg-854949fcf7
pg-2   1/1     Running   0          23s    pg-b7bb7bf46
partitioned roll out complete: 1 new pods have been updated...
NAME   READY   STATUS    RESTARTS   AGE   CONTROLLER-REVISION-HASH
pg-0   1/1     Running   0          38s   pg-b7bb7bf46
pg-1   1/1     Running   0          40s   pg-b7bb7bf46
pg-2   1/1     Running   0          64s   pg-b7bb7bf46
```

Partition 2 da faqat `pg-2` yangi revision (`pg-b7bb7bf46`) oldi. Partition 0 dan keyin yangilash teskari tartibda o'tdi: `pg-2` (64 s) oldin, `pg-1` (40 s) va `pg-0` (38 s) ketma-ket.

## Qachon qo'llamaslik kerak

- **Stateless servislar.** `ingest-api`, `worker`, `dashboard` uchun StatefulSet kerak emas: sekin ishga tushish, sekin yangilash, bitta buzuq pod hammani to'xtatishi. Deployment yetarli.
- **Hamma narsani StatefulSet'ga qo'yish "ma'lumot uchun".** Agar ma'lumot tashqarida (managed DB, S3) saqlansa, pod'ga identifikator kerak emas.
- **Ma'lumotlar bazasini StatefulSet'da o'zingiz boshqarish.** Failover, backup, restore va upgrade mantiqi StatefulSet'da yo'q. Production DB uchun operator yoki managed xizmat. StatefulSet o'zi "klaster" yaratmaydi.
- **`OrderedReady` bilan mustaqil pod'lar.** Qatorda bitta buzuq pod hammasini bloklaydi. Mustaqil pod'lar (masalan, shardlar) uchun `Parallel`.
- **`local-path` kabi node-bound storage bilan yuqori mavjudlik umidi.** Pod faqat PV turgan node'da ishlaydi: node o'lsa, pod boshqa joyda ko'tarila olmaydi. Tarmoq storage (CSI) kerak (66-darslar).
- **PVC retention `Delete`'ni yuqori ishonchsiz joyda yoqish.** Tasodifiy `kubectl scale` ma'lumotni o'chiradi. Default `Retain` xavfsizroq, tozalash esa ataylab.

## Production'da

- **Tekshirish**: `kubectl get sts` dagi `READY`, `kubectl get pvc` (hammasi `Bound`), `kubectl describe sts` hodisalari, pod `Pending` bo'lsa PVC va node (57-darsdagi `volume node affinity conflict`).
- **Yangilash**: `partition` bilan bosqichma-bosqich: avval oxirgi ordinal (odatda replika), natijani kuzatib (replikatsiya lag, xatolar) partition'ni pasaytirish. Birlamchi `pg-0` oxirida. Yangilashdan oldin backup.
- **Probe'lar**: readiness probe pod'ning haqiqatan tayyorligini ko'rsatsin (replikatsiyaga ulangan). `OrderedReady` va rollout shu probe'ga tayanadi (54-dars).
- **Graceful shutdown**: ma'lumotlar bazasi uchun `terminationGracePeriodSeconds` katta (checkpoint va flush uchun), `preStop` bilan. 55-darsdagi qoidalar.
- **PDB**: kvorum bor klasterda `maxUnavailable: 1` (58-dars), aks holda drain bir vaqtda ikkita replikani olib tashlaydi.
- **Backup**: PVC snapshot yoki ma'lumotlar bazasining o'z backup'i. PVC'ning o'zi backup emas.
- **Checklist**: headless Service bor; `volumeClaimTemplates` hajmi yetarli (keyin o'zgartirish faqat storage class `allowVolumeExpansion` bilan va manual); retention policy ataylab tanlangan; pod anti-affinity yoki topology spread (58-dars); `terminationGracePeriodSeconds` yetarli.

## Xulosa

- StatefulSet pod'ga barqaror nom (`<sts>-<i>`), DNS (`<pod>.<headless-svc>`) va PVC (`<template>-<sts>-<i>`) beradi. Pod qayta yaratilganda UID va IP o'zgaradi, identifikator saqlanadi.
- `OrderedReady` (default): oldingi pod Ready bo'lgach keyingisi; o'chirish va yangilash teskari tartibda. `Parallel` tartibni olib tashlaydi.
- `partition` bilan yangilash bosqichli: `ordinal >= partition` yangi revision oladi. `OnDelete` yangilashni qo'lga topshiradi.
- PVC'lar default'da qoladi (`Retain`); `persistentVolumeClaimRetentionPolicy` `whenScaled` va `whenDeleted` uchun o'chirishni yoqadi.
- At-most-one: node holati noma'lum bo'lsa, StatefulSet kutadi, izchillik mavjudlikdan ustun.
- StatefulSet ma'lumotlar bazasi klasteri emas: failover, backup va replikatsiya mantiqi uning tashqarisida (operator).
