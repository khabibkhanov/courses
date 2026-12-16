---
n: 68
slug: pv-pvc
title: "PersistentVolume, PersistentVolumeClaim va StorageClass"
summary: "Pod o'chadi, konteyner fayl tizimi esa u bilan yo'qoladi. PersistentVolume (klaster resursi), PersistentVolumeClaim (namespace'dagi so'rov) va StorageClass (volume'ni qanday yaratish) uchlik'i ma'lumotni pod hayotidan ajratadi. Binding qoidalari (sinf, access mode, hajm, eng kichik mos PV), statik va dinamik provisioning, `WaitForFirstConsumer`, reclaim policy (`Delete`, `Retain`, `Released` holati), storage object in use protection. Real k3s'da local-path provisioner bilan PVC `Pending` dan `Bound` ga o'tishi, `Retain` bilan PV'ning `Released` bo'lib qolishi va statik PV bog'lanishi o'lchanadi, laboratoriyada shu jarayon klaster modelida qayta ishlab chiqiladi."
duration: 60
sources:
  - id: k8s-pv
    note: "Persistent Volumes: PV va PVC hayot sikli, binding, reclaim policy (Retain, Delete, Recycle), phase'lar, access mode'lar, storage object in use protection"
  - id: k8s-storageclass
    note: "Storage Classes: provisioner, reclaimPolicy, volumeBindingMode (Immediate, WaitForFirstConsumer), allowVolumeExpansion"
quiz:
  - q: "`worker` pod'i `/data` ga yozadi. Deployment'ni yangilashda pod qayta yaratildi va fayllar yo'qoldi. `/data` `volumes` da `emptyDir` sifatida berilgan edi. Eng to'g'ri tuzatish qaysi?"
    options:
      - "`terminationGracePeriodSeconds` ni oshirish"
      - "`emptyDir` ni `medium: Memory` ga almashtirish"
      - "`/data` ni PVC'ga bog'lash: PVC pod'dan alohida obyekt, pod o'chsa ham qoladi"
      - "Image ichiga `/data` katalogini COPY qilish"
    answer: 2
    explain: "`emptyDir` pod bilan birga yaratiladi va o'chadi (Memory varianti ham). PVC namespace'dagi alohida obyekt, uning hayoti pod'ga bog'liq emas: yangi pod xuddi shu claim'ni mount qilib eski fayllarni ko'radi. Grace period va image'ga COPY ma'lumot saqlanishiga ta'sir qilmaydi."
  - q: "Klasterda default StorageClass `local-path` (`WaitForFirstConsumer`). `kubectl apply` bilan PVC yaratildi, lekin pod hali yo'q. `kubectl get pvc` nima ko'rsatadi va nega?"
    options:
      - "`Bound`: provisioner darhol volume yaratadi"
      - "`Pending` va event `waiting for first consumer to be created before binding`: volume qaysi node'da yaratilishini scheduler pod'ni joylashtirgach hal qiladi"
      - "`Lost`: pod yo'qligi uchun volume yo'qolgan"
      - "`Pending`, chunki provisioner ishlamayapti, uni qayta ishga tushirish kerak"
    answer: 1
    explain: "`WaitForFirstConsumer` binding va provisioning'ni birinchi pod joylashguncha kechiktiradi, shunda volume pod uchun mos node/zona'da yaratiladi. Bu xato emas, mo'ljallangan holat. `Lost` bound PV yo'qolganda bo'ladi. Provisioner ishlamasa event boshqacha bo'ladi (`ProvisioningFailed`)."
  - q: "PVC 2Gi so'radi, klasterda faqat 5Gi hajmli Available PV bor va sinf/access mode mos. Natija?"
    options:
      - "Bog'lanadi, claim'ning `CAPACITY` ustuni 5Gi bo'ladi"
      - "Bog'lanmaydi: hajm aynan teng bo'lishi shart"
      - "Bog'lanadi, lekin faqat 2Gi ishlatiladi va qolgan 3Gi boshqa claim'ga beriladi"
      - "PV avtomatik 2Gi ga kichraytiriladi"
    answer: 0
    explain: "Claim uchun hajm kamida so'ralgancha bo'lishi kerak, ko'pi mumkin: claim butun PV'ni oladi (1:1 bog'lanish) va `CAPACITY` PV'ning hajmini ko'rsatadi. PV bo'linmaydi va kichraymaydi. Real k3s'da ham 2Gi so'rov 5Gi PV'ga shunday bog'landi."
  - q: "`reclaimPolicy: Retain` PV'ga bog'langan PVC o'chirildi. PV holati va keyingi qadam?"
    options:
      - "PV ham o'chadi, ma'lumot yo'qoladi"
      - "PV `Available` bo'ladi va yangi claim darhol uni oladi"
      - "PV `Failed` bo'ladi, uni faqat qayta yaratish mumkin"
      - "PV `Released` bo'ladi: ma'lumot saqlanadi, lekin `claimRef` eski claim'ga ishora qilgani uchun yangi claim uni olmaydi; ma'lumotni olib, `claimRef`ni qo'lda tozalash kerak"
    answer: 3
    explain: "`Retain` PV va undagi ma'lumotni saqlaydi. `Released` PV avvalgi claimant ma'lumotlarini ushlab turadi, shuning uchun avtomatik qayta ishlatilmaydi. Real k3s'da yangi PVC alohida yangi PV oldi, eski PV `Released` qolib ketdi. `Delete` esa PV va storage'ni o'chiradi."
  - q: "PVC'ni pod hali ishlatayotgan paytda `kubectl delete pvc` qilindi. Nima bo'ladi?"
    options:
      - "PVC `Terminating` holatida qoladi (finalizer `kubernetes.io/pvc-protection`) va pod uni ishlatmay qo'ygach o'chadi"
      - "PVC darhol o'chadi, pod esa ma'lumotsiz qoladi"
      - "Pod avtomatik o'chiriladi"
      - "Delete buyrug'i xato bilan rad etiladi"
    answer: 0
    explain: "Storage object in use protection: PVC'da `pvc-protection` finalizer'i bor, shuning uchun uni ishlatayotgan pod bor ekan o'chirish kechiktiriladi. Shu bilan ishlayotgan pod ostidan volume tortib olinmaydi. Real k3s'da PVC `Terminating` ko'rinishida turdi va pod o'chgach yo'qoldi."
  - q: "`StatefulSet` 3 replika va `volumeClaimTemplates` bilan yaratilgan. `kubectl delete statefulset pg` dan keyin PVC'lar nima bo'ladi (default holatda)?"
    options:
      - "Hammasi o'chadi, chunki PVC'lar StatefulSet'ning bolalari"
      - "PVC'lar qoladi: StatefulSet ularni o'chirmaydi (retention policy default `Retain`), pod'lar qayta yaratilsa o'sha ma'lumotni topadi"
      - "PVC'lar `Released` bo'ladi"
      - "Faqat oxirgi replika PVC'si qoladi"
    answer: 1
    explain: "StatefulSet'ning `persistentVolumeClaimRetentionPolicy` default'i `Retain` (59-dars): PVC'lar sale/delete'da o'chirilmaydi. Shu sababli ma'lumot tasodifan yo'qolmaydi, lekin foydalanilmayotgan PVC'lar hisob-kitobda qoladi va qo'lda tozalash kerak."
task:
  title: "Statik PV tanlash"
  prompt: |
    PersistentVolume controller statik PV'ni claim'ga bog'laganda qanday tanlaydi, shuni `pickPv(pvs, claim)` funksiyasida yozing. U mos PV'ning nomini qaytaradi, mos yo'q bo'lsa `null`.

    Qoidalar:

    - PV `Available` fazasida bo'lishi kerak.
    - `storageClassName` claim'nikiga teng (bo'sh sinf `""` ham sinf).
    - PV hajmi claim so'ragandan kam bo'lmasligi kerak (`ops.memBytes` bilan `Mi`/`Gi`ni solishtiring).
    - Claim'ning har bir access mode'i PV'da bor bo'lishi kerak.
    - Bir nechta mos PV bo'lsa **eng kichik hajmlisi** tanlanadi (kichik so'rov katta PV'ni egallamasligi uchun); hajm teng bo'lsa nom bo'yicha birinchisi.

    Starter faqat birinchi `Available` PV'ni oladi: hajm, sinf, access mode va "eng kichik"ni hisobga olmaydi. Testlar kichik misollar, `Mi`/`Gi` birliklari va RWX so'rovini tekshiradi.
  lang: ts
  starter: |
    type PV = { name: string; phase: string; storage: string; modes: string[]; sc: string };
    type Claim = { storage: string; modes: string[]; sc: string };

    // Statik PV tanlash: sinf bir xil, Available, hajm yetarli, access mode'lar PV'da bor;
    // bir nechta mos bo'lsa eng kichik hajmlisi, teng bo'lsa nomi bo'yicha birinchisi.
    function pickPv(pvs: PV[], claim: Claim): string | null {
      // TODO: filtr va eng kichigini tanlash
      const hit = pvs.find((pv) => pv.phase === "Available");
      return hit ? hit.name : null;
    }

    const pvs: PV[] = [
      { name: "pv-a", phase: "Available", storage: "10Gi", modes: ["ReadWriteOnce"], sc: "" },
      { name: "pv-b", phase: "Available", storage: "5Gi", modes: ["ReadWriteOnce"], sc: "" },
      { name: "pv-c", phase: "Bound", storage: "2Gi", modes: ["ReadWriteOnce"], sc: "" },
    ];
    console.log("2Gi so'rov ->", pickPv(pvs, { storage: "2Gi", modes: ["ReadWriteOnce"], sc: "" }));
    console.log("20Gi so'rov ->", pickPv(pvs, { storage: "20Gi", modes: ["ReadWriteOnce"], sc: "" }));
  solution: |
    type PV = { name: string; phase: string; storage: string; modes: string[]; sc: string };
    type Claim = { storage: string; modes: string[]; sc: string };

    // Statik PV tanlash: sinf bir xil, Available, hajm yetarli, access mode'lar PV'da bor;
    // bir nechta mos bo'lsa eng kichik hajmlisi, teng bo'lsa nomi bo'yicha birinchisi.
    function pickPv(pvs: PV[], claim: Claim): string | null {
      const want = ops.memBytes(claim.storage);
      const fit = pvs
        .filter((pv) => pv.phase === "Available" && pv.sc === claim.sc && ops.memBytes(pv.storage) >= want && claim.modes.every((m) => pv.modes.includes(m)))
        .sort((a, b) => ops.memBytes(a.storage) - ops.memBytes(b.storage) || a.name.localeCompare(b.name));
      return fit.length ? fit[0].name : null;
    }

    const pvs: PV[] = [
      { name: "pv-a", phase: "Available", storage: "10Gi", modes: ["ReadWriteOnce"], sc: "" },
      { name: "pv-b", phase: "Available", storage: "5Gi", modes: ["ReadWriteOnce"], sc: "" },
      { name: "pv-c", phase: "Bound", storage: "2Gi", modes: ["ReadWriteOnce"], sc: "" },
    ];
    console.log("2Gi so'rov ->", pickPv(pvs, { storage: "2Gi", modes: ["ReadWriteOnce"], sc: "" }));
    console.log("20Gi so'rov ->", pickPv(pvs, { storage: "20Gi", modes: ["ReadWriteOnce"], sc: "" }));
  solutionNotes: |
    - Filtr to'rt shartdan iborat: faza, sinf, hajm, access mode. Bittasi bajarilmasa PV mos emas. Shu sababli faqat sinf `""` bo'lgan PV'lar sinfsiz claim'ga mos.
    - Hajm satr sifatida solishtirilmaydi: `900Mi` va `1Gi` ni `ops.memBytes` baytga o'giradi, aks holda `"10Gi" < "5Gi"` bo'lib qoladi.
    - "Eng kichik mos PV" qoidasi katta PV'ni kichik so'rovdan saqlaydi. Claim PV'ni butunlay oladi (1:1), ortiqcha hajm isrof bo'ladi.
    - Teng hajmda nom bo'yicha tartib natijani deterministik qiladi. Real controller ham shu tamoyilga tayanadi, lekin aniq tartib uchun hujjatdagi qoidalarni (hajm bo'yicha eng kichigi) emas, o'z klasteringizdagi xulqni tekshiring.
  checklist:
    - "Faqat Available PV'lar ko'riladi"
    - "Sinf bir xil, access mode'lar PV'da bor"
    - "Hajm ops.memBytes bilan baytlarda solishtiriladi"
    - "Mos PV'lar ichidan eng kichik hajmlisi tanlanadi, mos yo'q bo'lsa null"
---

## Muammo

`worker` navbatdan GPS nuqtalarini o'qib, har soatda diskka `points.log` fayliga yozib boradi va keyin PostgreSQL'ga yuklaydi. Dasturchi uni Deployment qilib chiqardi. Birinchi rolling update'dan keyin fayl yo'q: yangi pod toza fayl tizimi bilan boshlandi, yuklanmagan nuqtalar yo'qoldi. Boshqa safar `postgres` pod'i node muammosi tufayli boshqa node'ga ko'chdi va bazaning katalogi bo'sh qoldi. Konteyner fayl tizimi image qatlamlari ustidagi yozish qatlami (9-10-darslar), u konteyner bilan birga o'chadi. Pod'ning `emptyDir` volume'i ham pod bilan birga yo'qoladi.

Docker'da buni named volume hal qilardi (16-dars). Kubernetes'da pod istalgan node'da qayta yaratilishi mumkin, shuning uchun savol boshqacha: ma'lumot qayerda yashaydi, pod unga qanday ulanadi, kim uni yaratadi va PVC o'chirilsa nima bo'ladi? Javob uchta obyektda: PersistentVolume, PersistentVolumeClaim va StorageClass. Dars ular o'zaro qanday bog'lanishini, `Pending` PVC nega normal bo'lishi mumkinligini va `Delete` bilan `Retain` orasidagi farq ma'lumotni qanday saqlashini ko'rsatadi.

## Asosiy g'oya

### Uchta obyekt va ularning rollari

- **PersistentVolume (PV)** - klaster resursi (namespace'siz): haqiqiy storage'ning Kubernetes ichidagi tavsifi. Unda hajm, `accessModes`, `persistentVolumeReclaimPolicy`, `storageClassName` va volume manbai (`local`, `hostPath`, `csi` va boshqalar) bor. PV'ni administrator yoki provisioner yaratadi.
- **PersistentVolumeClaim (PVC)** - namespace'dagi so'rov: "menga RWO, 1Gi va shu sinfdan volume kerak". Ilova dasturchisi yozadi, pod uni `volumes[].persistentVolumeClaim.claimName` bilan ishlatadi.
- **StorageClass** - volume'ni qanday yaratishning tavsifi: qaysi `provisioner`, qanday `parameters`, qaysi `reclaimPolicy` va `volumeBindingMode`.

Bu ajratish rollarni bo'ladi: dasturchi storage'ning qaysi disk ekanini bilmasdan "1Gi kerak" deydi, platforma jamoasi esa sinflarni belgilaydi. PVC bilan pod orasida ham ajratish bor: PVC pod'dan oldin va keyin yashaydi.

### Binding: claim va PV 1:1

Controller claim'ga mos PV topadi va ikkalasini bir-biriga bog'laydi: PV'ning `spec.claimRef` maydoni claim'ga, claim'ning `spec.volumeName` maydoni PV'ga ishora qiladi. Bog'lanish eksklyuziv: bitta PV bitta claim'ga tegishli, boshqa claim uni ololmaydi. Claim PV'ni butun hajmi bilan oladi, shuning uchun 2Gi so'rov 5Gi PV'ga bog'lansa, `CAPACITY` 5Gi ko'rinadi va ortiqcha 3Gi boshqaga berilmaydi.

Mos PV tanlash qoidalari: `storageClassName` teng (bo'sh `""` ham sinf: u dinamik provisioning'ni o'chiradi), PV'ning access mode'lari claim so'ragan hammasini o'z ichiga oladi, hajm kamida so'ralgancha va (agar berilgan bo'lsa) label selector mos. Bir nechta mos PV bo'lsa, eng kichigi tanlanadi. Mos PV topilmasa claim `Pending` bo'lib kutadi va yangi PV paydo bo'lganda bog'lanadi.

### Statik va dinamik provisioning

**Statik:** administrator PV'larni oldindan yaratadi, claim ulardan birini oladi. Bu NFS kabi mavjud storage'ni ulashda va qo'lda boshqariladigan hajmlarda qulay. **Dinamik:** claim `storageClassName` ko'rsatadi (yoki klasterda default sinf bor), provisioner shu claim uchun yangi PV va storage'ni o'zi yaratadi. Klaster ichida PVC `Bound` bo'lgach PV `pvc-<uid>` nomi bilan paydo bo'ladi. Dinamik provisioning "ticket ochib disk so'rash" jarayonini yo'q qiladi.

### volumeBindingMode: qachon bog'lash

`Immediate` (default) claim yaratilishi bilan volume yaratadi va bog'laydi. Lokal yoki zonaga bog'liq storage uchun bu muammo: volume pod hali joylashmasdan, tasodifiy zonada yaratiladi, so'ng scheduler pod'ni boshqa zonaga qo'yishga majbur bo'lishi mumkin. `WaitForFirstConsumer` esa binding va provisioning'ni claim'ni ishlatadigan birinchi pod joylashguncha kechiktiradi: scheduler avval node tanlaydi, keyin volume shu node/zonada yaratiladi (57-dars scheduler, 69-darsda batafsil). Shu sababli PVC pod yo'qligida `Pending` turishi xato emas. Shartlardan biri: `WaitForFirstConsumer` bilan pod spec'ida `nodeName` ishlatmang, u scheduler'ni chetlab o'tadi va PVC hech qachon bog'lanmaydi.

### Hayot sikli va reclaim policy

PV fazalari: `Available` (bog'lanmagan), `Bound`, `Released` (claim o'chgan, lekin resurs hali bo'sh emas) va `Failed` (avtomatik reclaim muvaffaqiyatsiz). PVC fazalari: `Pending`, `Bound`, `Lost` (bog'langan PV yo'qolgan).

PVC o'chganda PV taqdirini `persistentVolumeReclaimPolicy` hal qiladi:

| Policy | PVC o'chgach nima bo'ladi |
| --- | --- |
| `Delete` | PV va tashqi storage ham o'chadi. Dinamik provisioning'da default (sinfdan olinadi) |
| `Retain` | PV va ma'lumot saqlanadi, PV `Released` bo'ladi, qo'lda tozalash/qayta ishlatish kerak |
| `Recycle` | Eskirgan (deprecated), `rm -rf` bilan tozalash; o'rniga dinamik provisioning tavsiya etiladi |

`Retain` qoidasi hujjatda shunday: `Released` PV boshqa claim'ga avtomatik berilmaydi, chunki oldingi egasining ma'lumoti hali ichida. Administrator uni qayta ishlatish uchun ma'lumotni qo'lda tozalaydi va PV'dagi `claimRef`ni olib tashlaydi (yoki PV'ni o'chirib, shu storage uchun yangisini yaratadi).

## Chuqurroq: himoya, kengaytirish va k3s tafsilotlari

### Storage object in use protection

PVC pod tomonidan ishlatilayotgan bo'lsa, uni o'chirish darhol bajarilmaydi: PVC'da `kubernetes.io/pvc-protection` finalizer'i bor, shuning uchun obyekt `Terminating` ko'rinishida kutadi va ishlatayotgan pod'lar tugagach o'chadi. Shu tarzda ishlayotgan pod'ning volume'i ostidan tortib olinmaydi. Xuddi shunday bog'langan PV'da `pv-protection` finalizer'i bor. Namespace o'chirilganda ham tartib shunday: avval pod'lar, keyin PVC'lar, keyin reclaim policy bo'yicha PV'lar.

### Claim'da selector va volumeName

Claim `spec.volumeName` bilan aniq PV'ni so'rashi mumkin (oldindan bog'lash), yoki `spec.selector` bilan PV label'lari bo'yicha toraytirishi mumkin.

### Hajmni kengaytirish

PVC'ning `resources.requests.storage` qiymatini oshirish uchun sinfda `allowVolumeExpansion: true` bo'lishi va provisioner buni qo'llashi kerak. Real k3s'dagi local-path sinfida bu yo'q va API shunday javob beradi (69-darsda real chiqish ko'rsatiladi). Kichraytirish umuman qo'llab-quvvatlanmaydi.

### k3s'da local-path

Bu klasterda default sinf `local-path`: provisioner `rancher.io/local-path`, `WaitForFirstConsumer`, `Delete`. U volume'ni node'ning `/var/lib/rancher/k3s/storage/pvc-<uid>_<namespace>_<claim>` katalogida yaratadi va PV'ga `local` manbasi bilan `nodeAffinity` (`kubernetes.io/hostname`) yozadi. Demak ma'lumot faqat shu node'da, node o'lsa disk bilan birga yo'qoladi: bu sinov klasteri uchun, production uchun emas. Bu sinf CSI driver emas: `kubectl get csinode` da `DRIVERS` ustuni 0 (69-dars).

## Misol: real k3s va laboratoriya

Real k3s'da `l68` namespace'ida 1Gi RWO PVC yaratamiz. Pod hali yo'q.

```bash
kubectl -n l68 get pvc
kubectl -n l68 describe pvc tracks | tail -3
```

```text
NAME     STATUS    VOLUME   CAPACITY   ACCESS MODES   STORAGECLASS   VOLUMEATTRIBUTESCLASS   AGE
tracks   Pending                                      local-path     <unset>                 3s
Events:
  Type    Reason                Age   From                         Message
  ----    ------                ----  ----                         -------
  Normal  WaitForFirstConsumer  3s    persistentvolume-controller  waiting for first consumer to be created before binding
```

Endi `/data` ni shu PVC'dan mount qiluvchi `worker` pod'i (busybox, `echo p1 >> /data/points.log`) yaratiladi.

```bash
kubectl -n l68 get pvc,pv
kubectl get pv -o yaml | sed -n '/^spec:/,/^status/p'   # bitta PV, qisqartirilgan
```

```text
NAME     STATUS   VOLUME                                     CAPACITY   ACCESS MODES   STORAGECLASS   VOLUMEATTRIBUTESCLASS   AGE
tracks   Bound    pvc-de052ca7-6561-4a1a-ac74-a21faaec3371   1Gi        RWO            local-path     <unset>                 11s
NAME                                       CAPACITY   ACCESS MODES   RECLAIM POLICY   STATUS   CLAIM        STORAGECLASS   VOLUMEATTRIBUTESCLASS   REASON   AGE
pvc-de052ca7-6561-4a1a-ac74-a21faaec3371   1Gi        RWO            Delete           Bound    l68/tracks   local-path     <unset>                          1s
spec:
  accessModes:
  - ReadWriteOnce
  capacity:
    storage: 1Gi
  claimRef:
    name: tracks
    namespace: l68
    ...
  local:
    path: /var/lib/rancher/k3s/storage/pvc-de052ca7-6561-4a1a-ac74-a21faaec3371_l68_tracks
  nodeAffinity:
    required:
      nodeSelectorTerms:
      - matchExpressions:
        - key: kubernetes.io/hostname
          operator: In
          values:
          - vm
  persistentVolumeReclaimPolicy: Delete
  storageClassName: local-path
  volumeMode: Filesystem
```

Pod joylashgach claim `Bound` bo'ldi va PV avtomatik yaratildi (`pvc-<uid>` nomi, `Delete` policy). Pod o'chirilib qayta yaratilganda fayl joyida turadi:

```bash
kubectl -n l68 delete pod worker && kubectl apply -f pod.yaml
kubectl -n l68 exec worker -- cat /data/points.log
```

```text
p1
p1
```

Ikkita `p1`: birinchisi eski pod yozgan, ikkinchisini yangi pod qo'shdi. Ma'lumot pod'dan emas, claim'dan keyin yashaydi.

Endi `Retain`. PV'ga `persistentVolumeReclaimPolicy: Retain` yamoqlab, PVC o'chiramiz:

```bash
kubectl patch pv $PV -p '{"spec":{"persistentVolumeReclaimPolicy":"Retain"}}'
kubectl -n l68 delete pvc tracks
kubectl get pv
```

```text
persistentvolumeclaim "tracks" deleted from l68 namespace
NAME                                       CAPACITY   ACCESS MODES   RECLAIM POLICY   STATUS     CLAIM        STORAGECLASS   VOLUMEATTRIBUTESCLASS   REASON   AGE
pvc-de052ca7-6561-4a1a-ac74-a21faaec3371   1Gi        RWO            Retain           Released   l68/tracks   local-path     <unset>                          70s
```

PV `Released`, `CLAIM` ustunida eski `l68/tracks` hali ko'rinadi. Xuddi shu nomli yangi PVC yaratilganda eski PV'ga emas, yangi PV'ga (`pvc-fbe25e93...`) bog'landi, eski PV `Released` qolaverdi. `ls /var/lib/rancher/k3s/storage` ikkala `pvc-...` katalogini ko'rsatdi: eski katalog `Retain` tufayli saqlanib qoldi. Ma'lumotni qaytarish uchun administrator `claimRef`ni tozalab PV'ni qayta `Available` qiladi yoki katalogdan ma'lumotni olib PV'ni o'chiradi (`Retain` katalogni o'zi o'chirmaydi, uni qo'lda tozalash kerak).

Statik PV. `l68-archive` nomli 5Gi RWO PV (`storageClassName: ""`, hostPath, `Retain`) va ikkita claim: `big` (10Gi) va `fit` (2Gi), ikkalasida `storageClassName: ""`:

```text
NAME   STATUS    VOLUME        CAPACITY   ACCESS MODES   STORAGECLASS   VOLUMEATTRIBUTESCLASS   AGE
big    Pending                                                          <unset>                 5s
fit    Bound     l68-archive   5Gi        RWO                           <unset>                 5s
NAME          CAPACITY   ACCESS MODES   RECLAIM POLICY   STATUS   CLAIM     STORAGECLASS   VOLUMEATTRIBUTESCLASS   REASON   AGE
l68-archive   5Gi        RWO            Retain           Bound    l68/fit                  <unset>                          5s
Events:
  Type    Reason         Age   From                         Message
  ----    ------         ----  ----                         -------
  Normal  FailedBinding  5s    persistentvolume-controller  no persistent volumes available for this claim and no storage class is set
```

(Birinchi ikki jadval `kubectl -n l68 get pvc big fit` va `kubectl get pv l68-archive` chiqishlari, oxirgi blok `kubectl -n l68 describe pvc big` ning event qismi.) `fit` 2Gi so'radi va 5Gi PV'ni to'liq oldi: `CAPACITY` 5Gi. `big` 10Gi so'radi, hech bir PV yetarli emas, claim `Pending` va `FailedBinding` eventi sababni aytadi: bo'sh sinf dinamik provisioning'ni o'chirgan, mos PV yo'q.

### Laboratoriyada dinamik provisioning

Klaster modeli ham PV controller va local-path sinfini o'z ichiga oladi: PVC `Pending` dan pod joylashgach `Bound` ga o'tadi, PV avtomatik yaratiladi, `Delete` PV'ni olib tashlaydi. Farq: modelda PV `hostPath` manbasi bilan yaratiladi (real k3s'da `local`), shuning uchun faqat jadval ustunlari va holatlarga qarang.

```ops run
const c = new ops.k8s.Cluster({ seed: 1, nodes: [{ name: "vm", cpu: 4, memory: "8Gi" }] });
c.app("worker:v1", { startup: 1 });
c.apply(`apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: tracks }
spec:
  accessModes: [ReadWriteOnce]
  resources: { requests: { storage: 1Gi } }`);
c.run(5);
console.log("# pod'dan oldin");
c.kubectl("get pvc,pv");
c.apply(`apiVersion: v1
kind: Pod
metadata: { name: worker }
spec:
  containers:
  - name: c
    image: worker:v1
    volumeMounts: [{ name: data, mountPath: /data }]
  volumes: [{ name: data, persistentVolumeClaim: { claimName: tracks } }]`);
c.run(10);
console.log("# pod'dan keyin");
c.kubectl("get pvc,pv");
console.log(c.events({ object: "persistentvolumeclaim/tracks" }).map((e: any) => `${e.reason}: ${e.message.slice(0, 60)}`).join("\n"));
c.kubectl("delete pod worker");
c.kubectl("delete pvc tracks");
c.run(5);
console.log("# PVC o'chgach (reclaimPolicy: Delete)");
c.kubectl("get pv");
```

```text
# pod'dan oldin
NAME                           STATUS    VOLUME   CAPACITY   ACCESS MODES   STORAGECLASS   VOLUMEATTRIBUTESCLASS   AGE
persistentvolumeclaim/tracks   Pending                                      local-path     <unset>                 5s
# pod'dan keyin
NAME                           STATUS   VOLUME                                     CAPACITY   ACCESS MODES   STORAGECLASS   VOLUMEATTRIBUTESCLASS   AGE
persistentvolumeclaim/tracks   Bound    pvc-f2e921c5-fa56-49bb-9e1a-66b75306a855   1Gi        RWO            local-path     <unset>                 15s

NAME                                                        CAPACITY   ACCESS MODES   RECLAIM POLICY   STATUS   CLAIM            STORAGECLASS   VOLUMEATTRIBUTESCLASS   REASON   AGE
persistentvolume/pvc-f2e921c5-fa56-49bb-9e1a-66b75306a855   1Gi        RWO            Delete           Bound    default/tracks   local-path     <unset>                          7s
WaitForFirstConsumer: waiting for first consumer to be created before binding
ExternalProvisioning: Waiting for a volume to be created either by the external pr
Provisioning: External provisioner is provisioning volume for claim "defau
ProvisioningSucceeded: Successfully provisioned volume pvc-f2e921c5-fa56-49bb-9e1a-
pod "worker" deleted from default namespace
persistentvolumeclaim "tracks" deleted from default namespace
# PVC o'chgach (reclaimPolicy: Delete)
No resources found
```

Model real klasterdagi ketma-ketlikni takrorlaydi: pod yo'q vaqtda `Pending`, pod'dan keyin `Bound` va PV paydo bo'ldi, events'da `WaitForFirstConsumer`, `ExternalProvisioning`, `Provisioning`. Pod va PVC o'chirilgach, `Delete` policy PV'ni ham olib tashladi: `No resources found`.

Endi statik PV, `Retain` va `Released`. Modelda `status: { phase: Available }` ni YAML'da berish kerak: controller yangi PV'ni o'zi `Available` qilmaydi (real klasterda qiladi), shuning uchun bu qator model uchun yordamchi.

```ops run
const c = new ops.k8s.Cluster({ seed: 1, nodes: [{ name: "vm", cpu: 4, memory: "8Gi" }] });
const claim = (name: string, size: string) => `apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: ${name} }
spec:
  storageClassName: ""
  accessModes: [ReadWriteOnce]
  resources: { requests: { storage: ${size} } }`;
// Model eslatmasi: PV controller yangi PV'ni o'zi Available qilmaydi, shuning uchun status berilgan
c.apply(`apiVersion: v1
kind: PersistentVolume
metadata: { name: archive }
spec:
  capacity: { storage: 5Gi }
  accessModes: [ReadWriteOnce]
  persistentVolumeReclaimPolicy: Retain
  storageClassName: ""
  hostPath: { path: /data/archive }
status: { phase: Available }`);
c.apply(claim("big", "10Gi"));
c.apply(claim("fit", "2Gi"));
c.run(3);
console.log("# statik PV: 10Gi va 2Gi so'rov");
c.kubectl("get pvc,pv");
c.kubectl("delete pvc fit");
c.run(3);
console.log("# fit o'chgach (Retain)");
c.kubectl("get pv");
c.apply(claim("again", "2Gi"));
c.run(3);
console.log("# yangi claim Released PV'ga bog'lanmaydi");
c.kubectl("get pvc");
```

```text
# statik PV: 10Gi va 2Gi so'rov
NAME                        STATUS    VOLUME    CAPACITY   ACCESS MODES   STORAGECLASS   VOLUMEATTRIBUTESCLASS   AGE
persistentvolumeclaim/big   Pending                                                      <unset>                 3s
persistentvolumeclaim/fit   Bound     archive   5Gi        RWO                           <unset>                 3s

NAME                       CAPACITY   ACCESS MODES   RECLAIM POLICY   STATUS   CLAIM         STORAGECLASS   VOLUMEATTRIBUTESCLASS   REASON   AGE
persistentvolume/archive   5Gi        RWO            Retain           Bound    default/fit                  <unset>                          3s
persistentvolumeclaim "fit" deleted from default namespace
# fit o'chgach (Retain)
NAME      CAPACITY   ACCESS MODES   RECLAIM POLICY   STATUS     CLAIM         STORAGECLASS   VOLUMEATTRIBUTESCLASS   REASON   AGE
archive   5Gi        RWO            Retain           Released   default/fit                  <unset>                          7s
# yangi claim Released PV'ga bog'lanmaydi
NAME    STATUS    VOLUME   CAPACITY   ACCESS MODES   STORAGECLASS   VOLUMEATTRIBUTESCLASS   AGE
again   Pending                                                     <unset>                 3s
big     Pending                                                     <unset>                 10s
```

`big` (10Gi) `Pending` qoldi, `fit` (2Gi) 5Gi PV'ni oldi. `fit` o'chgach PV `Released`, `CLAIM` ustunida `default/fit` hali yozilgan. Yangi `again` claim 2Gi so'radi, hajmi mos PV bor, lekin u `Released` bo'lgani uchun olinmadi: `Pending`. Real klasterda ham aynan shunday.

### Mashq: statik PV tanlash

Statik bog'lash qoidalarini o'zingiz yozing: faza, sinf, hajm, access mode va eng kichik hajmli PV. Starter birinchi `Available` PV'ni oladi.

```ops run
type PV = { name: string; phase: string; storage: string; modes: string[]; sc: string };
type Claim = { storage: string; modes: string[]; sc: string };

// Statik PV tanlash: sinf bir xil, Available, hajm yetarli, access mode'lar PV'da bor;
// bir nechta mos bo'lsa eng kichik hajmlisi, teng bo'lsa nomi bo'yicha birinchisi.
function pickPv(pvs: PV[], claim: Claim): string | null {
  // TODO: filtr va eng kichigini tanlash
  const hit = pvs.find((pv) => pv.phase === "Available");
  return hit ? hit.name : null;
}

const pvs: PV[] = [
  { name: "pv-a", phase: "Available", storage: "10Gi", modes: ["ReadWriteOnce"], sc: "" },
  { name: "pv-b", phase: "Available", storage: "5Gi", modes: ["ReadWriteOnce"], sc: "" },
  { name: "pv-c", phase: "Bound", storage: "2Gi", modes: ["ReadWriteOnce"], sc: "" },
];
console.log("2Gi so'rov ->", pickPv(pvs, { storage: "2Gi", modes: ["ReadWriteOnce"], sc: "" }));
console.log("20Gi so'rov ->", pickPv(pvs, { storage: "20Gi", modes: ["ReadWriteOnce"], sc: "" }));
```

```ops test
const RWO = ["ReadWriteOnce"];
const mk = (name: string, storage: string, extra: Partial<PV> = {}): PV => ({ name, phase: "Available", storage, modes: RWO, sc: "", ...extra });
check("eng kichik yetarli PV tanlanadi (5Gi, 10Gi emas)", () => pickPv([mk("pv-a", "10Gi"), mk("pv-b", "5Gi")], { storage: "2Gi", modes: RWO, sc: "" }) === "pv-b");
check("Bound PV tanlanmaydi", () => pickPv([mk("pv-a", "5Gi", { phase: "Bound" })], { storage: "1Gi", modes: RWO, sc: "" }) === null);
check("hajm yetmasa null", () => pickPv([mk("pv-a", "10Gi")], { storage: "20Gi", modes: RWO, sc: "" }) === null);
check("storageClass farq qilsa mos emas", () => pickPv([mk("pv-a", "10Gi", { sc: "fast" })], { storage: "1Gi", modes: RWO, sc: "" }) === null);
check("RWX so'ralsa faqat RWX beruvchi PV mos", () => pickPv([mk("pv-a", "1Gi"), mk("pv-b", "50Gi", { modes: ["ReadWriteOnce", "ReadWriteMany"] })], { storage: "1Gi", modes: ["ReadWriteMany"], sc: "" }) === "pv-b");
check("Mi va Gi birliklari to'g'ri solishtiriladi", () => pickPv([mk("pv-a", "900Mi"), mk("pv-b", "1Gi")], { storage: "950Mi", modes: RWO, sc: "" }) === "pv-b");
check("hajm teng bo'lsa nom bo'yicha birinchisi", () => pickPv([mk("pv-z", "5Gi"), mk("pv-m", "5Gi")], { storage: "5Gi", modes: RWO, sc: "" }) === "pv-m");
```

## Qachon qo'llamaslik kerak

- **Tez-tez almashadigan kesh va vaqtinchalik fayllar uchun.** Ularga `emptyDir` yetadi: PVC provisioning kechikishi va pod'ni bitta node/zonaga bog'laydi. Ma'lumotni har qayta ishga tushishda qayta yaratish mumkin bo'lsa PVC kerak emas.
- **Local volume'ni haqiqiy ma'lumot uchun.** local-path PV node'ga yopishgan: node disk bilan yo'qolsa ma'lumot ham yo'qoladi, pod boshqa node'ga ko'chmaydi. Production'da tarmoq storage (bulut disklari, Ceph, NFS) va CSI driver ishlatiladi (69-dars). Local volume faqat ilova o'zi replikatsiya qilsa (masalan, PostgreSQL streaming replication) ma'noli.
- **`Delete` policy'ni haqiqiy ma'lumot sinfida default qoldirish.** Tasodifan `kubectl delete pvc` yoki namespace o'chirilishi diskni ham o'chiradi. Muhim sinflar uchun `Retain` yoki alohida backup/snapshot siyosati bilan.
- **Hajmi katta, claim kichik.** Statik PV'larda 1Gi so'rov 500Gi PV'ni egallab qolishi mumkin: PV'larni sinflar bo'yicha bir necha o'lchamda yarating yoki dinamik provisioning'ga o'ting.
- **PVC'ni backup o'rniga ishlatish.** PVC ma'lumotni pod o'chishidan saqlaydi, disk buzilishi, noto'g'ri `DELETE FROM` yoki namespace o'chirilishidan emas. Backup va snapshot alohida masala (69-darsda VolumeSnapshot eslatiladi).

## Production'da

- **Holatni kuzating:** `kubectl get pvc -A` da uzoq `Pending` va `kubectl describe pvc` event'lari (`FailedBinding`, `ProvisioningFailed`, `WaitForFirstConsumer`). `Pending` + `WaitForFirstConsumer` normal, `ProvisioningFailed` va `FailedBinding` muammo.
- **Sinf siyosati:** default sinfni ongli tanlang. Sinflarda `reclaimPolicy` (muhim ma'lumot uchun `Retain`), `allowVolumeExpansion`, `volumeBindingMode: WaitForFirstConsumer` ni belgilang.
- **Sig'im:** PVC'lar to'lib ketishidan oldin ogohlantiring (`kubelet_volume_stats_used_bytes` / `kubelet_volume_stats_capacity_bytes` metrikasi, 80-85% chegarasi). To'lgan volume ilovani `No space left on device` bilan yiqitadi.
- **Orphan PV va PVC:** `Released` PV'lar va hech bir pod ishlatmayotgan PVC'lar tozalanmay qoladi (StatefulSet o'chirilgach PVC'lar qoladi, 59-dars). Ularni davriy tekshiring: ular pul turadi.
- **`kubectl get pv`** da `RECLAIM POLICY` va `STATUS` ustunlari: o'chirishdan oldin policy'ga qarang.
- **Checklist:** ma'lumotli ilova uchun PVC bor; sinf va policy aniq; backup bor va tiklash sinalgan; PVC hajmi monitoring ostida; pod ma'lumot uchun node'ga bog'lanib qolmaydi (yoki bog'lanish ongli qaror).

## Xulosa

- PV - klaster resursi, PVC - namespace'dagi so'rov, StorageClass - volume'ni qanday yaratish. PVC pod'dan alohida yashaydi, shuning uchun pod o'lsa ma'lumot qoladi.
- Binding 1:1 va eksklyuziv: sinf, access mode va hajm (kamida so'ralgancha, eng kichik mos PV) mos bo'lishi kerak. Claim PV'ni butun hajmi bilan oladi.
- Dinamik provisioning claim uchun PV yaratadi. `WaitForFirstConsumer` bilan PVC pod joylashguncha `Pending` turadi: bu xato emas.
- `Delete` PV va storage'ni o'chiradi, `Retain` esa PV'ni `Released` holatida qoldiradi: ma'lumot saqlanadi, lekin avtomatik qayta ishlatilmaydi.
- `pvc-protection` finalizer'i ishlatilayotgan PVC'ni `Terminating` holatida ushlab turadi, pod ostidan volume tortib olinmaydi.
- local-path faqat sinov uchun: ma'lumot bitta node'da. Production'da tarmoq storage va CSI (69-dars), backup va sig'im monitoringi bilan.
