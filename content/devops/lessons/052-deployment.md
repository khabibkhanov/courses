---
n: 52
slug: deployment
title: "ReplicaSet va Deployment: replicas, selector va ownerReferences"
summary: "Pod'ni o'chirsangiz yangisi paydo bo'ladi, image'ni almashtirsangiz yangi ReplicaSet chiqadi, selector'ni o'zgartirmoqchi bo'lsangiz API rad etadi. Bularning hammasi uch qavatli egalik zanjiri (Deployment, ReplicaSet, Pod) va label selector'ga asoslangan. Dars ReplicaSet controller algoritmini (adoption, release, slow start, o'chiriladigan pod tanlash tartibi), pod-template-hash qanday hisoblanishini, Deployment default'larini (25%, revisionHistoryLimit 10, progressDeadlineSeconds 600) va garbage collector'ning cascade rejimlarini manba kodi bilan ko'rsatadi. Laboratoriyada adoption va release, scale va template o'zgarishining farqi, real k3s klasterida esa ownerReferences va selector validatsiyasi tekshiriladi."
duration: 65
sources:
  - id: k8s-replicaset
    note: "ReplicaSet qanday ishlaydi: selector, template, pod'larni egallash (ownerReferences) va Deployment'dan farqi"
  - id: k8s-deployment
    note: "Deployment spec'i, pod-template-hash, status maydonlari va conditions"
  - id: k8s-gc
    note: "Owner va dependent obyektlar, cascade o'chirish rejimlari (background, foreground, orphan)"
quiz:
  - q: "Production'dagi `ingest-api` pod'larining birida g'alati xatti-harakat bor. Uni trafikdan ajratib, ichiga kirib tekshirmoqchisiz, lekin pod o'chib ketmasin va o'rniga yangisi chiqsin. Eng toza yo'l qaysi?"
    options:
      - "`kubectl delete pod` qilib, o'rniga chiqqan yangi pod'ning ichiga kirib tekshirish"
      - "Deployment `replicas`ini bittaga oshirib, keyin shu pod'ni qo'lda to'xtatib turish"
      - "Pod'dan `app=ingest-api` label'ini olib tashlash: ReplicaSet uni darhol release qiladi"
      - "ReplicaSet'ni `--cascade=foreground` bilan o'chirib, pod'ni yakka holda qoldirish"
    answer: 2
    explain: "ReplicaSet faqat selector'ga mos pod'larni sanaydi. Label olib tashlansa pod mos kelmay qoladi, controller uning `ownerReferences` yozuvini olib tashlaydi (release) va yetishmagan replika uchun yangi pod yaratadi. Eski pod endi hech kimniki emas, shuning uchun o'chmaydi. `delete pod` esa pod'ni yo'q qiladi, dalil ham yo'qoladi. `replicas`'ni oshirish pod'ni ajratmaydi."
  - q: "Jamoa `Deployment` manifestida faqat `replicas: 3` ni `5` ga o'zgartirdi. `kubectl get rs` chiqishida nima kutiladi?"
    options:
      - "Yangi ReplicaSet paydo bo'ladi, eskisi 0 ga tushadi"
      - "Bitta ReplicaSet qoladi, uning `DESIRED` qiymati 5 bo'ladi, hash o'zgarmaydi"
      - "Deployment eski ReplicaSet'ni o'chirib, qayta yaratadi"
      - "Hech narsa bo'lmaydi, chunki `replicas` faqat `kubectl scale` bilan o'zgaradi"
    answer: 1
    explain: "`pod-template-hash` faqat pod template'dan hisoblanadi. `replicas` template'ga kirmaydi, shuning uchun hash va ReplicaSet nomi o'zgarmaydi, faqat mavjud ReplicaSet scale qilinadi. Yangi ReplicaSet image, env, resources, label yoki annotation kabi template maydonlari o'zgarganda yaratiladi."
  - q: "Deployment'ni `kubectl delete deployment ingest-api` bilan o'chirdingiz. Pod'lar nega ham o'chdi?"
    options:
      - "Deployment controller o'chirilishdan oldin har pod'ga o'zi `SIGTERM` yuboradi"
      - "Pod'lar Deployment label'iga bog'liq: label yo'qolsa kubelet ularni darhol to'xtatadi"
      - "`kubectl` Deployment'ga tegishli har bir pod'ni API orqali alohida-alohida o'chiradi"
      - "Garbage collector `ownerReferences` zanjiri bo'yicha dependent'larni o'chiradi"
    answer: 3
    explain: "Egalik `ownerReferences` bilan yoziladi. Default `background` cascade'da owner darhol o'chadi, garbage collector esa owner'i yo'q dependent'larni (avval ReplicaSet, keyin Pod) o'chiradi. `--cascade=orphan` bilan dependent'lar qoladi, faqat `ownerReferences` olib tashlanadi."
  - q: "`kubectl apply` selector'ni `app: ingest` ga o'zgartirgan manifestda `field is immutable` xatosini berdi. Nima qilish kerak?"
    options:
      - "`--force` bilan apply qilish: API shunda selector'ni joyida almashtiradi"
      - "Selector o'zgarmas: yangi selector bilan Deployment'ni qayta yaratish kerak"
      - "Avval pod'lardagi `pod-template-hash` label'ini qo'lda o'chirib, qayta apply qilish"
      - "Deployment'ni `paused` holatiga o'tkazib, keyin selector'ni o'zgartirish"
    answer: 1
    explain: "`apps/v1` da `spec.selector` yaratilgandan keyin o'zgarmaydi: u ReplicaSet'lar va pod'lar egaligini belgilaydi, o'zgartirsa ular yetim qolardi. Yo'l: Deployment'ni qayta yaratish. Pod'larni o'chirmaslik uchun `--cascade=orphan` ishlatiladi. `--force` ham, `pause` ham immutable tekshiruvini chetlab o'tmaydi."
  - q: "Bitta ReplicaSet 5 ta pod'dan 3 tasiga kamaytirildi. Hamma pod Ready, annotation yo'q, bitta node'da joylashgan. Qaysi pod'lar o'chadi?"
    options:
      - "Eng eskilari: uzoq ishlagan pod'da xotira ko'p yig'iladi"
      - "Tasodifiy ikkitasi: hammasi Ready bo'lsa farqi yo'q"
      - "Eng yangi Ready bo'lgan pod'lar o'chiriladi"
      - "Nomi alfavit bo'yicha oxirgi turgan ikkitasi"
    answer: 2
    explain: "`ActivePodsWithRanks` tartibida: tayinlanmagan, pending, not ready, past deletion cost, ko'p co-located pod, keyin Ready bo'lganiga qarab: yangiroq Ready bo'lgan oldin o'chadi. Sabab: eski pod bilan trafik va cache allaqachon qizigan. Tasodif yoki nom tartibi ishlatilmaydi (faqat hamma mezon teng bo'lsa UID solishtiriladi)."
  - q: "Deployment'ni HPA boshqaradi (71-dars). GitOps repo'sida esa `replicas: 3` yozilgan va har sinxronizatsiyada qo'llanadi. Nima bo'ladi?"
    options:
      - "Apply va HPA `replicas` qiymatini navbat bilan qayta yozib, pod sonini tebratadi"
      - "Hech narsa: HPA `replicas`ni ReplicaSet'da o'zgartiradi, apply Deployment'da"
      - "Apply birinchi sinxronizatsiyada HPA obyektini o'chirib, `replicas: 3` qoldiradi"
      - "Kubernetes bitta maydonga ikkinchi yozuvchini ko'rib, apply'ni conflict bilan rad etadi"
    answer: 0
    explain: "`spec.replicas` bitta maydon va ikki yozuvchi bor: apply uni manifestdagi qiymatga qaytaradi, HPA keyingi sikl (15 s) hisoblab qayta o'zgartiradi. Natija: yuk ostida replika bir tebranadi. Yechim: HPA ishlatilsa manifestdan `replicas` maydonini olib tashlash."
task:
  title: "ReplicaSet controller: adoption, release va replika hisobi"
  prompt: |
    ReplicaSet controller'ning bitta sync'ini soddalashtirib yozing.

    `reconcile(rs, pods)` ReplicaSet (`name`, `replicas`, `selector`) va pod ro'yxatini (`name`, `labels`, `owner`, `terminating`) oladi va qaytaradi: `{ adopt, release, create, remove }`.

    - **adopt**: egasi yo'q (`owner` berilmagan), `terminating` emas va selector'ga mos pod nomlari.
    - **release**: egasi shu ReplicaSet, lekin selector'ga endi mos kelmaydigan pod nomlari.
    - Faol pod: `terminating` emas, selector'ga mos va egasi shu ReplicaSet yoki adopt qilinadigan. Boshqa controller'ga tegishli pod'lar sanalmaydi va tegilmaydi.
    - **create**: faol pod'lar `replicas`dan kam bo'lsa, farqi. **remove**: ortiqcha bo'lsa, farqi.

    Selector'ga moslik: selector'dagi har bir kalit-qiymat pod label'larida bor bo'lishi kerak. Starter adoption va release'ni bilmaydi, faqat egasi shu ReplicaSet bo'lgan pod'larni sanaydi. Testlar qo'lda tuzilgan holatlarni tekshiradi.
  lang: ts
  starter: |
    type Pod = { name: string; labels: Record<string, string>; owner?: string; terminating?: boolean };
    type RS = { name: string; replicas: number; selector: Record<string, string> };

    const matches = (sel: Record<string, string>, labels: Record<string, string>) =>
      Object.entries(sel).every(([k, v]) => labels[k] === v);

    function reconcile(rs: RS, pods: Pod[]): { adopt: string[]; release: string[]; create: number; remove: number } {
      // TODO: adopt va release qoidalarini qo'shing, faol pod'larni to'g'ri sanang
      const owned = pods.filter((p) => p.owner === rs.name && !p.terminating);
      const diff = owned.length - rs.replicas;
      return { adopt: [], release: [], create: Math.max(0, -diff), remove: Math.max(0, diff) };
    }

    const web: RS = { name: "web", replicas: 2, selector: { app: "web" } };
    console.log(JSON.stringify(reconcile(web, [
      { name: "a", labels: { app: "web" }, owner: "web" },
      { name: "b", labels: { app: "web" } },
      { name: "c", labels: { app: "web-debug" }, owner: "web" },
    ])));
  solution: |
    type Pod = { name: string; labels: Record<string, string>; owner?: string; terminating?: boolean };
    type RS = { name: string; replicas: number; selector: Record<string, string> };

    const matches = (sel: Record<string, string>, labels: Record<string, string>) =>
      Object.entries(sel).every(([k, v]) => labels[k] === v);

    function reconcile(rs: RS, pods: Pod[]): { adopt: string[]; release: string[]; create: number; remove: number } {
      const adopt = pods.filter((p) => !p.owner && !p.terminating && matches(rs.selector, p.labels)).map((p) => p.name);
      const release = pods.filter((p) => p.owner === rs.name && !matches(rs.selector, p.labels)).map((p) => p.name);
      const active = pods.filter((p) => !p.terminating && matches(rs.selector, p.labels) && (p.owner === rs.name || !p.owner)).length;
      const diff = active - rs.replicas;
      return { adopt, release, create: Math.max(0, -diff), remove: Math.max(0, diff) };
    }

    const web: RS = { name: "web", replicas: 2, selector: { app: "web" } };
    console.log(JSON.stringify(reconcile(web, [
      { name: "a", labels: { app: "web" }, owner: "web" },
      { name: "b", labels: { app: "web" } },
      { name: "c", labels: { app: "web-debug" }, owner: "web" },
    ])));
  solutionNotes: |
    - Adoption va release bir xil predikat (`matches`) ustiga qurilgan: egasiz va mos pod olinadi, egasi bor, lekin mos kelmaydigan pod qo'yib yuboriladi. Haqiqiy controller shu mantiqni `ControllerRefManager` orqali bajaradi.
    - Faol pod'lar sonida adopt qilinadiganlar ham bor: controller avval egallaydi, keyin sanaydi. Shuning uchun starterda ortiqcha pod yaratilib, keyin o'chiriladi.
    - `terminating` pod faol emas va adopt qilinmaydi: u baribir o'chadi, replika hisobiga kirmaydi, shu sababli o'rniga yangi pod yaratiladi.
    - Boshqa controller'ga tegishli pod label'i mos kelsa ham tegilmaydi: `owner` bor va u ReplicaSet emas, demak na adopt, na sanash.
  checklist:
    - "Egasiz va selector'ga mos pod adopt ro'yxatiga tushadi"
    - "Egasi shu ReplicaSet, lekin label'i mos kelmaydigan pod release ro'yxatiga tushadi"
    - "Terminating pod faol hisoblanmaydi va adopt qilinmaydi"
    - "Boshqa controller'ning pod'iga tegilmaydi va u sanalmaydi"
    - "create va remove faol pod'lar bilan replicas farqidan chiqadi"
---

## Muammo

`ingest-api` uchta pod bilan ishlayapti. Dasturchi bittasini `kubectl delete pod` bilan o'chiradi va bir soniyada o'rniga yangisi paydo bo'ladi: "pod o'lmas ekan". Boshqa dasturchi xatti-harakati g'alati pod'ni tekshirish uchun yana bir pod'ni qo'lda yaratadi, `app=ingest-api` label'ini qo'yadi va bir necha soniyadan keyin uning pod'i o'zi yo'qoladi. Uchinchisi `kubectl get pods` chiqishida `ingest-api-756d5f5b96-2cjdd` nomini ko'radi va `756d5f5b96` nima ekanini so'raydi. Image yangilangandan keyin esa `kubectl get rs` ro'yxatida `DESIRED 0` bilan eski ReplicaSet turibdi. Jamoa uni o'chirib tashlaydi va keyingi rollback ishlamay qoladi.

Bularning hech biri tasodif emas. Hammasi bitta mexanizmdan kelib chiqadi: Kubernetes obyektlarni "kim kimga tegishli" zanjiri va label selector orqali bog'laydi. Mexanizmni bilmasdan pod'ni o'chirib "tuzatib" bo'lmaydi, debug uchun pod'ni xavfsiz ajratib bo'lmaydi, selector'ni nega o'zgartirib bo'lmasligini tushunib bo'lmaydi va Deployment o'chirilganda pod'lar qayerga ketishini bilib bo'lmaydi. Bu dars shu zanjirni (Deployment, ReplicaSet, Pod) va uni boshqaradigan controller'larning aniq qoidalarini ko'rsatadi.

## Asosiy g'oya

### Uch qavat: Pod, ReplicaSet, Deployment

48-darsda controller pattern ko'rildi: controller kerakli holatni (spec) kuzatilgan holat (status) bilan solishtiradi va farqni yo'qotadi. Bu yerda uchta obyekt shu patternning qatlamlari:

- **Pod** (49-dars) bitta ishga tushgan birlik. O'zi o'lsa, hech kim uni qayta yaratmaydi.
- **ReplicaSet** selector'ga mos faol pod'lar soni `spec.replicas` ga teng bo'lishini ta'minlaydi. Uning spec'ida uch narsa bor: `replicas`, `selector` va `template` (yangi pod qanday ko'rinishda bo'lishi). Template faqat yangi pod'lar uchun ishlatiladi: mavjud pod'lar o'zgarmaydi.
- **Deployment** ReplicaSet'larni boshqaradi. Pod template o'zgarsa yangi ReplicaSet yaratadi va pod'larni eskisidan yangisiga ko'chiradi (53-dars). Deployment pod'larni to'g'ridan-to'g'ri yaratmaydi.

Nega ikki qavat? ReplicaSet "hozirgi vaqtda N ta shu shablondagi pod" degan oddiy va barqaror va'da beradi. Versiya almashtirish, tarix va rollback esa boshqa mas'uliyat: ular Deployment'da, bitta template'ga bitta ReplicaSet beriladi. Eski ReplicaSet 0 replika bilan qoladi va aynan shu rollback'ni tez qiladi: eski template tayyor turibdi.

```mermaid
graph TD
  D["Deployment ingest-api<br/>replicas: 3"] --> R1["ReplicaSet ingest-api-756d5f5b96<br/>replicas: 3, hozirgi template"]
  D -.-> R0["ReplicaSet ingest-api-6b8c7d9f4<br/>replicas: 0, tarix"]
  R1 --> P1["Pod ...-2cjdd"]
  R1 --> P2["Pod ...-4srwk"]
  R1 --> P3["Pod ...-9x68h"]
```

### ownerReferences va selector

Egalik ikki mexanizmdan iborat va ikkalasi birga ishlaydi.

Birinchisi **label selector**: ReplicaSet qaysi pod'larni o'z hisobiga olishini `spec.selector` hal qiladi. Ikkinchisi **`metadata.ownerReferences`**: pod ichida yozilgan "men shu ReplicaSet'ning dependent'iman" yozuvi (`controller: true` va `blockOwnerDeletion: true` bilan). Selector "kimlar nomzod" degan savolga, `ownerReferences` esa "kim aniq egallagan" degan savolga javob beradi.

Shu sababli controller tartib bilan ish ko'radi (manbada `ControllerRefManager`):

1. Selector'ga mos, lekin hech qaysi controller'ga tegishli bo'lmagan va o'chirilayotgan bo'lmagan pod **adopt** qilinadi: ReplicaSet unga o'z `ownerReferences` yozuvini qo'yadi.
2. Egasi shu ReplicaSet, lekin label'lari endi selector'ga mos kelmaydigan pod **release** qilinadi: yozuv olib tashlanadi. Pod tirik qoladi, lekin yetim.
3. Boshqa controller'ga tegishli pod'ga tegilmaydi, label'i mos kelsa ham.

Deployment ReplicaSet'lari bir-birining pod'ini olib qo'ymasligi uchun ularning selector'iga qo'shimcha label qo'shadi: `pod-template-hash`. ReplicaSet selector'i faqat `app=ingest-api` emas, `app=ingest-api` va `pod-template-hash=756d5f5b96` birga. Bu hash tufayli eski va yangi ReplicaSet bir-biridan ajraladi, garchi pod'larning `app` label'i bir xil bo'lsa ham.

### Garbage collector va cascade

`ownerReferences` o'chirishni ham boshqaradi. Owner o'chirilganda garbage collector (48-darsda ko'rilgan controller'lardan biri) uni ko'rsatib turgan dependent'larni topadi. `kubectl delete` uchta rejim beradi:

| Rejim | Nima bo'ladi |
|---|---|
| `background` (default) | Owner darhol o'chadi, dependent'lar keyin garbage collector tomonidan o'chadi |
| `foreground` | Owner `deletionTimestamp` va `foregroundDeletion` finalizer bilan qoladi, `blockOwnerDeletion: true` bo'lgan dependent'lar o'chgandan keyingina o'chadi |
| `orphan` | Owner o'chadi, dependent'lardan `ownerReferences` yozuvi olib tashlanadi va ular qoladi |

Shu sababli Deployment o'chirilganda ReplicaSet va pod'lar ham ketadi, `--cascade=orphan` bilan esa ularni saqlash mumkin.

## Chuqurroq: controller ichida

### pod-template-hash

Hash `controller.ComputeHash` funksiyasi bilan hisoblanadi: pod template obyektiga FNV-1a (32 bit) hash qo'llanadi, agar Deployment'ning `status.collisionCount` qiymati bo'lsa, u ham qo'shiladi, natija "yomon so'zlar" chiqmasligi uchun alfavit-raqamli ko'rinishga o'tkaziladi (`756d5f5b96`). ReplicaSet nomi `<deployment>-<hash>`, pod nomi `<replicaset>-<5 belgi>`.

Muhim xulosa: hash faqat **pod template'dan** olinadi. Shuning uchun:

- `replicas` o'zgarishi hash'ni o'zgartirmaydi: bitta ReplicaSet scale qilinadi.
- template'dagi har bir o'zgarish (image, env, resources, label, annotation, probe) yangi hash, yangi ReplicaSet va yangi revision demak.
- `kubectl rollout restart` aslida template annotation'iga vaqt yozadi va shu yo'l bilan yangi ReplicaSet hosil qiladi.
- Template'ni avvalgi holatga qaytarsangiz hash ham avvalgi bo'ladi, shuning uchun eski ReplicaSet qayta ishlatiladi (rollback mexanizmi, 53-dars).

### ReplicaSet sync algoritmi

Har sync'da controller ReplicaSet'ga tegishli faol pod'larni (o'chirilayotgan va tugallangan pod'lar chiqarib tashlanadi) sanaydi va `diff = faol - replicas` ni hisoblaydi.

- `diff < 0` bo'lsa, yetishmagan pod'lar yaratiladi. Bir sync'da ko'pi bilan `BurstReplicas = 500` ta. Yaratish **slow start** bilan batch'larda: 1, 2, 4, 8 va hokazo. Batch xatosiz tugasa keyingisi ikki baravar katta bo'ladi. Sabab: quota yoki admission webhook hamma yaratishni rad etsa, 500 ta behuda so'rov o'rniga bittasi yetadi.
- `diff > 0` bo'lsa, ortiqcha pod'lar o'chiriladi. Qaysilari ekani qat'iy tartibda hal qilinadi.

O'chiriladigan pod tanlash tartibi (`ActivePodsWithRanks`): har bosqichda "kichik" pod oldin o'chadi.

1. Node'ga tayinlanmagan pod tayinlanganidan oldin.
2. Pending, keyin Unknown, keyin Running.
3. Ready bo'lmagan pod Ready bo'lganidan oldin.
4. `controller.kubernetes.io/pod-deletion-cost` annotation'i past bo'lgani oldin (beta, 1.22 dan default yoqilgan).
5. O'sha node'da shu ReplicaSet'ning ko'proq Ready pod'i bor bo'lgan pod oldin (bir node'ga to'planishni kamaytiradi).
6. Yaqinda Ready bo'lgan pod ko'proq vaqt Ready bo'lganidan oldin.
7. Ko'proq restart qilgan pod oldin.
8. Yangiroq yaratilgan pod eskisidan oldin.

Natija amaliy: scale-down kutilmagan tarzda emas, bashorat qilinadigan tarzda ishlaydi. Sog'lom, eski pod oxirgi bo'lib o'chadi, buzuq va yangi pod birinchi bo'lib. 6 va 8-bosqichlarda vaqtlar logarifmik darajalarga bo'lib solishtiriladi, shuning uchun bir necha soniya farq qiladigan pod'lar teng hisoblanadi va UID bo'yicha ajratiladi.

### Deployment default'lari va status

Default'lar `pkg/apis/apps/v1/defaults.go` dan (Kubernetes 1.37):

| Maydon | Default | Izoh |
|---|---|---|
| `spec.replicas` | 1 | ko'rsatilmasa |
| `spec.strategy.type` | `RollingUpdate` | boshqa variant `Recreate` |
| `rollingUpdate.maxSurge` | `25%` | 53-darsda formulasi |
| `rollingUpdate.maxUnavailable` | `25%` | 53-darsda formulasi |
| `spec.revisionHistoryLimit` | 10 | eski ReplicaSet'lar soni |
| `spec.progressDeadlineSeconds` | 600 | `ProgressDeadlineExceeded` sharti |
| `spec.minReadySeconds` | 0 | pod Ready bo'lgach Available bo'lishi uchun kutish |

`status` ichida ahamiyatlilari: `replicas` (jami pod'lar), `updatedReplicas` (hozirgi template'dagilar), `readyReplicas`, `availableReplicas` (Ready va `minReadySeconds` o'tgan), `unavailableReplicas`. `kubectl get deploy` ning `READY`, `UP-TO-DATE`, `AVAILABLE` ustunlari shulardan olinadi. `observedGeneration` controller qaysi `metadata.generation` ni ko'rganini aytadi: ular teng bo'lmasa, status eskirgan. Ikkita condition bor: `Available` (minimum mavjudlik bajarilgan) va `Progressing` (rollout oldinga ketyapti yoki tugagan).

### Validatsiya

`apps/v1` da `spec.selector` majburiy va yaratilgandan keyin o'zgarmaydi. Selector pod template label'lariga mos kelishi shart, aks holda Deployment yaratilmaydi: ReplicaSet o'zi yaratgan pod'larni ko'rmasdan abadiy yangilarini yaratardi. Ikkala qoidaning real xabari quyida real klasterdan ko'rsatiladi. Ikki controller'ning selector'lari kesishsa, ular bir-biriga halaqit beradi: hujjat buni aniq ogohlantiradi.

## Misol: egalik zanjiri laboratoriyada

Avval Deployment'ni yaratib, ReplicaSet va pod'larning egalik zanjirini ko'ramiz.

```ops run
const c = new ops.k8s.Cluster({ seed: 1, nodes: [{ name: "node-1" }, { name: "node-2" }] });
c.app("ingest-api:1.0", { startup: 2 });
c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 3
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec:
      containers:
      - { name: api, image: "ingest-api:1.0" }`);
c.run(10);
c.kubectl("get deploy,rs,pods");
const own = (o: any) => o.metadata.ownerReferences.map((r: any) => `${r.kind}/${r.name} controller=${r.controller}`).join(",");
const rs = c.get("ReplicaSet")[0];
console.log("RS selector:", JSON.stringify(rs.spec.selector.matchLabels));
console.log("RS owner:", own(rs));
console.log("Pod owner:", own(c.get("Pod")[0]));
console.log("Pod labels:", JSON.stringify(c.get("Pod")[0].metadata.labels));
```

```text
NAME                         READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/ingest-api   3/3     3            3           10s

NAME                                    DESIRED   CURRENT   READY   AGE
replicaset.apps/ingest-api-5d94f5ff47   3         3         3       10s

NAME                              READY   STATUS    RESTARTS   AGE
pod/ingest-api-5d94f5ff47-6bgb9   1/1     Running   0          10s
pod/ingest-api-5d94f5ff47-s24ch   1/1     Running   0          10s
pod/ingest-api-5d94f5ff47-xjnlh   1/1     Running   0          10s
RS selector: {"app":"ingest-api","pod-template-hash":"5d94f5ff47"}
RS owner: Deployment/ingest-api controller=true
Pod owner: ReplicaSet/ingest-api-5d94f5ff47 controller=true
Pod labels: {"app":"ingest-api","pod-template-hash":"5d94f5ff47"}
```

ReplicaSet nomi `ingest-api-` va template hash'dan, pod nomi esa ReplicaSet nomi va tasodifiy suffix'dan iborat. Selector'da Deployment'ning `app` label'iga hash qo'shilgan, pod label'larida ham xuddi shu hash bor. Har pod'ning egasi ReplicaSet (`controller=true`), ReplicaSet'ning egasi Deployment. Bu zanjir `kubectl get pod -o yaml` da ham ko'rinadi.

Endi ReplicaSet to'g'ridan-to'g'ri, Deployment'siz: egallash va qo'yib yuborish. Avval selector'ga mos "yetim" pod qo'shamiz, keyin ReplicaSet pod'laridan birining label'ini o'zgartiramiz.

```ops run
const c = new ops.k8s.Cluster({ seed: 1 });
c.apply(`apiVersion: apps/v1
kind: ReplicaSet
metadata: { name: web }
spec:
  replicas: 2
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
      - { name: web, image: nginx:1.27 }`);
c.run(8);
// 1) Selector'ga mos, egasiz pod: ReplicaSet uni egallaydi, replika 3 bo'ladi va ortiqchasini o'chiradi
c.apply(`apiVersion: v1
kind: Pod
metadata: { name: stray, labels: { app: web } }
spec:
  containers:
  - { name: web, image: nginx:1.27 }`);
c.run(1);
console.log(c.events({ object: "replicaset/web" }).map((e) => `${e.reason}: ${e.message}`).join("\n"));
// 2) Pod'dan label'ni olib tashlash: ReplicaSet uni sanamaydi va o'rniga yangisini yaratadi
const victim = c.pods({ selector: "app=web" })[0].name;
c.label("pod", victim, { app: "web-debug" });
c.run(3);
console.log("---", victim, "label'i o'zgardi");
c.kubectl("get pods");
console.log("RS status:", JSON.stringify(c.get("ReplicaSet", "web").status));
```

```text
SuccessfulCreate: Created pod: web-xwfrs
SuccessfulCreate: Created pod: web-dgpsk
SuccessfulDelete: Deleted pod: stray
--- web-dgpsk label'i o'zgardi
NAME        READY   STATUS    RESTARTS   AGE
web-dgpsk   1/1     Running   0          12s
web-wb49g   1/1     Running   0          3s
web-xwfrs   1/1     Running   0          12s
RS status: {"replicas":2,"observedGeneration":1,"fullyLabeledReplicas":2,"readyReplicas":2,"availableReplicas":2}
```

Birinchi qismda ReplicaSet `stray` pod'ini adopt qildi va faol pod'lar uchtaga chiqdi, shuning uchun `SuccessfulDelete` hodisasi bilan ortiqchasini o'chirdi. Tanlov tartibga mos: `stray` hali node'ga tayinlanmagan edi (1-bosqich), shuning uchun u birinchi o'ladi. Ikkinchi qismda `victim` pod'i selector'ga mos kelmay qoldi va tirik turibdi, ReplicaSet esa o'rniga uchinchisini yaratdi: `RS status` da `replicas: 2`. Bu mashhur debug usuli: label'ni olib tashlangan pod trafikdan chiqadi (Service selector'iga ham mos kelmaydi), lekin o'chmaydi. Model bitta narsada haqiqiy tizimdan farq qiladi: u release paytida `ownerReferences` yozuvini olib tashlamaydi. Real klasterda bu quyida ko'rsatilgan.

Uchinchi qism: `replicas`ni o'zgartirish va template'ni o'zgartirish ReplicaSet darajasida turlicha ko'rinadi.

```ops run
const c = new ops.k8s.Cluster({ seed: 1, nodes: [{ name: "node-1" }, { name: "node-2" }] });
c.app("ingest-api:1.0", { startup: 2 }).app("ingest-api:1.1", { startup: 2 });
c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 3
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec:
      containers:
      - { name: api, image: "ingest-api:1.0" }`);
c.run(10);
c.scale("deploy", "ingest-api", 5);
c.run(5);
console.log("replicas 3 -> 5:");
c.kubectl("get rs");
c.setImage("ingest-api", "api", "ingest-api:1.1");
c.run(20);
console.log("image 1.0 -> 1.1:");
ops.table(c.get("ReplicaSet").map((r: any) => ({
  rs: r.metadata.name,
  revision: r.metadata.annotations["deployment.kubernetes.io/revision"],
  hash: r.metadata.labels["pod-template-hash"],
  replicas: r.spec.replicas,
})));
```

```text
replicas 3 -> 5:
NAME                    DESIRED   CURRENT   READY   AGE
ingest-api-5d94f5ff47   5         5         5       15s
image 1.0 -> 1.1:
 rs                    | revision | hash       | replicas
-----------------------+----------+------------+----------
 ingest-api-5d94f5ff47 | 1        | 5d94f5ff47 | 0
 ingest-api-b5c6d8684  | 2        | b5c6d8684  | 5
```

`replicas` 3 dan 5 ga o'tganda ReplicaSet nomi o'zgarmadi: bitta ReplicaSet `DESIRED 5` bilan. Image almashgach hash o'zgardi, yangi ReplicaSet (`revision 2`) 5 ta pod bilan ishlayapti, eskisi `replicas 0` bilan tarix sifatida qoldi. `revision` annotation'i `deployment.kubernetes.io/revision` Deployment va uning ReplicaSet'larida yoziladi va `kubectl rollout history` uni o'qiydi.

### Real klaster: ownerReferences, release va validatsiya

Endi k3s (Kubernetes 1.37.3) klasterida namespace `l52` ichida xuddi shuni tekshiramiz. Deployment `ingest-api` (nginx image, 3 replika):

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
kubectl -n l52 get pod -o jsonpath='{.items[0].metadata.ownerReferences}'
kubectl -n l52 get pod -o jsonpath='{.items[0].metadata.labels}'
kubectl -n l52 get rs -o jsonpath='{.items[0].metadata.ownerReferences}'
kubectl -n l52 get rs -o jsonpath='{.items[0].spec.selector}'
kubectl -n l52 get deploy ingest-api -o jsonpath='{.spec.strategy}{"\n"}{.spec.revisionHistoryLimit} {.spec.progressDeadlineSeconds}'
```

```text
[{"apiVersion":"apps/v1","blockOwnerDeletion":true,"controller":true,"kind":"ReplicaSet","name":"ingest-api-756d5f5b96","uid":"48afbe9c-ea21-43fa-a6a5-d6c077d3463b"}]
{"app":"ingest-api","pod-template-hash":"756d5f5b96"}
[{"apiVersion":"apps/v1","blockOwnerDeletion":true,"controller":true,"kind":"Deployment","name":"ingest-api","uid":"154ea08e-dc8d-4ded-b068-a0375f05604b"}]
{"matchLabels":{"app":"ingest-api","pod-template-hash":"756d5f5b96"}}
{"rollingUpdate":{"maxSurge":"25%","maxUnavailable":"25%"},"type":"RollingUpdate"}
10 600
```

Default'lar jadvaldagiga mos: `25%`, `25%`, 10 va 600 hech qayerda yozilmagan, API server ularni o'zi to'ldirgan. Endi ReplicaSet'ni alohida (`worker`, selector `app=worker`, 2 replika) yaratamiz, selector'ga mos pod'ni qo'lda qo'shamiz, keyin bitta pod'ning label'ini o'zgartiramiz:

```bash
kubectl -n l52 run stray --image=nginx:alpine --labels=app=worker
kubectl -n l52 get events --field-selector involvedObject.name=worker -o custom-columns=REASON:.reason,MESSAGE:.message
kubectl -n l52 label pod worker-9vhb2 app=worker-debug --overwrite
kubectl -n l52 get pod worker-9vhb2 -o jsonpath='{.metadata.ownerReferences}'
kubectl -n l52 get pods -l 'app in (worker,worker-debug)'
```

```text
REASON             MESSAGE
SuccessfulCreate   Created pod: worker-tmc7d
SuccessfulCreate   Created pod: worker-9vhb2
SuccessfulDelete   Deleted pod: stray

NAME           READY   STATUS    RESTARTS   AGE
worker-6tnwx   1/1     Running   0          8s
worker-9vhb2   1/1     Running   0          15s
worker-tmc7d   1/1     Running   0          15s
```

`stray` adopt qilinib ortiqcha bo'lgani uchun o'chirildi (model bilan bir xil). Label o'zgargach `worker-9vhb2` ning `ownerReferences` buyrug'i bo'sh qator qaytardi: yozuv olib tashlangan, release real klasterda aynan shunday bo'ladi. `worker-6tnwx` esa uning o'rniga yaratilgan yangi pod. `worker-9vhb2` tirik turibdi va hech kimniki emas. Cascade rejimlari ham tekshirildi: `kubectl delete rs worker --cascade=orphan` dan keyin pod'lar qoldi va ularning `ownerReferences` yozuvi bo'sh bo'ldi, Deployment `kubectl delete deploy ingest-api` dan keyin esa ReplicaSet bilan birga pod'lar `Terminating` holatiga o'tdi. Va nihoyat, validatsiya xabari:

```text
The Deployment "ingest-api" is invalid: 
* spec.template.metadata.labels: Invalid value: {"app":"ingest-api"}: `selector` does not match template `labels`
* spec.selector: Invalid value: {"matchLabels":{"app":"ingest"}}: field is immutable
```

Bu xabar bitta apply ikkala qoidani birga buzganda chiqdi: selector `app: ingest` ga o'zgartirilgan, template label'i esa `app: ingest-api` bo'lib qolgan. Ikkinchi qator o'zgarmaslikni ko'rsatadi.

### Mashq: ReplicaSet sync'i

Starter faqat egasi shu ReplicaSet bo'lgan pod'larni sanaydi. Adoption, release va terminating pod'larni qo'shing.

```ops run
type Pod = { name: string; labels: Record<string, string>; owner?: string; terminating?: boolean };
type RS = { name: string; replicas: number; selector: Record<string, string> };

const matches = (sel: Record<string, string>, labels: Record<string, string>) =>
  Object.entries(sel).every(([k, v]) => labels[k] === v);

function reconcile(rs: RS, pods: Pod[]): { adopt: string[]; release: string[]; create: number; remove: number } {
  // TODO: adopt va release qoidalarini qo'shing, faol pod'larni to'g'ri sanang
  const owned = pods.filter((p) => p.owner === rs.name && !p.terminating);
  const diff = owned.length - rs.replicas;
  return { adopt: [], release: [], create: Math.max(0, -diff), remove: Math.max(0, diff) };
}

const web: RS = { name: "web", replicas: 2, selector: { app: "web" } };
console.log(JSON.stringify(reconcile(web, [
  { name: "a", labels: { app: "web" }, owner: "web" },
  { name: "b", labels: { app: "web" } },
  { name: "c", labels: { app: "web-debug" }, owner: "web" },
])));
```

```ops test
const w1: RS = { name: "web", replicas: 2, selector: { app: "web" } };
const P = (name: string, app: string, owner?: string, terminating = false): Pod => ({ name, labels: { app }, owner, terminating });
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
check("ikkita mos pod: o'zgarish yo'q", () => same(reconcile(w1, [P("a", "web", "web"), P("b", "web", "web")]), { adopt: [], release: [], create: 0, remove: 0 }));
check("egasiz mos pod adopt qilinadi va replika hisobiga kiradi", () => same(reconcile(w1, [P("a", "web", "web"), P("b", "web")]), { adopt: ["b"], release: [], create: 0, remove: 0 }));
check("label mos kelmagan pod release qilinadi va o'rniga yangi yaratiladi", () => same(reconcile(w1, [P("a", "web", "web"), P("b", "web-debug", "web")]), { adopt: [], release: ["b"], create: 1, remove: 0 }));
check("terminating pod sanalmaydi va adopt qilinmaydi", () => same(reconcile(w1, [P("a", "web", "web"), P("b", "web", "web", true), P("c", "web", undefined, true)]), { adopt: [], release: [], create: 1, remove: 0 }));
check("ortiqcha pod'lar remove bilan hisoblanadi", () => same(reconcile({ name: "api", replicas: 1, selector: { app: "api" } }, [P("a", "api", "api"), P("b", "api", "api"), P("c", "api", "api")]), { adopt: [], release: [], create: 0, remove: 2 }));
check("boshqa controller'ning pod'iga tegilmaydi", () => same(reconcile(w1, [P("a", "web", "web"), P("b", "web", "other-rs")]), { adopt: [], release: [], create: 1, remove: 0 }));
```

## Qachon qo'llamaslik kerak

- **Yalang'och ReplicaSet yozmang.** Hujjat ham Deployment ishlatishni tavsiya qiladi: ReplicaSet rollout, tarix va rollback bermaydi. Bu darsda u faqat mexanizmni ko'rsatish uchun to'g'ridan-to'g'ri yaratildi.
- **Pod'ni o'chirib "restart qilish" qaror emas.** Pod almashadi, lekin template bir xil qoladi: xatoning sababi template'da (image, env, resources) bo'lsa, yangi pod ham xuddi shunday buziladi. Hamma pod'larni yangilash kerak bo'lsa `kubectl rollout restart` ishlating: u template'ni o'zgartiradi va rollout strategiyasi bilan almashtiradi.
- **Debug pod'ini label'ni olib tashlab ajratish vaqtinchalik.** Ajratilgan pod hech kim nazorat qilmaydigan resurs: node'da joy egallaydi, hech qanday controller uni tozalamaydi. Tekshiruvdan keyin o'zingiz o'chiring.
- **Bir maydonda ikkita yozuvchi.** HPA (71-dars) `replicas`ni boshqarsa, manifestdan `replicas`ni olib tashlang. Aks holda har apply uni qaytaradi va ikki controller kurashadi (quiz'dagi holat).
- **Selector tanlovi umr bo'yi.** Selector o'zgarmaydi, shuning uchun `app: web` kabi umumiy label o'rniga ilova va komponentni aniq belgilang. Selector Service selector'i bilan ham bog'lanadi (63-dars), noto'g'ri tanlov trafikni boshqa pod'larga yo'naltirishi mumkin.
- **Tarix cheksiz emas.** Eski ReplicaSet'lar `revisionHistoryLimit` bilan cheklangan (default 10). Ko'p deploy qiladigan servisda uni kamaytirish etcd yukini qisqartiradi, lekin rollback imkoniyatini ham qisqartiradi (53-dars).
- **Stateful ish yukini Deployment'da saqlamang.** Barqaror nom, tartibli ishga tushish va har replikaga alohida disk kerak bo'lsa StatefulSet (59-dars).

## Production'da

- Egalikni tekshirish: `kubectl get pod <nom> -o jsonpath='{.metadata.ownerReferences}'`. Bo'sh chiqsa, pod yetim: uni hech kim boshqarmaydi.
- Holat zanjirini bir buyruqda ko'ring: `kubectl get deploy,rs,pods -l app=ingest-api`. Bir nechta ReplicaSet'da noldan katta `DESIRED` bo'lsa, rollout davom etyapti yoki to'xtab qolgan.
- `kubectl describe deploy` chiqishida `OldReplicaSets` va `NewReplicaSet` qatorlari, hodisalar esa ReplicaSet'ning scale tarixini beradi.
- `status.observedGeneration` va `metadata.generation` teng emasmi: controller hali yangi spec'ni ko'rmagan. CI skriptlarida bu shartni ham tekshirib kuting.
- Manifestda `replicas` HPA bilan to'qnashmasligini tekshiring. GitOps vositalarida bu maydonni sinxronizatsiyadan chiqarib qo'yish sozlamasi bor.
- `revisionHistoryLimit`ni servis bo'yicha ongli tanlang. `kubectl get rs` da 0 replikali eski ReplicaSet'larni qo'lda tozalamang: ular rollback manbai.
- Selector'ni o'zgartirish kerak bo'lsa: Deployment'ni `--cascade=orphan` bilan o'chiring, yangi selector bilan qayta yarating va natijani `kubectl get rs,pods` bilan tekshiring, chunki yangi ReplicaSet mavjud pod'larni adopt qiladimi yoki yangilarini yaratadimi, pod label'lariga bog'liq.

## Xulosa

- Pod'ni ReplicaSet, ReplicaSet'ni Deployment boshqaradi. Egalik `metadata.ownerReferences` bilan yoziladi, nomzod pod'larni esa label selector tanlaydi.
- ReplicaSet mos va egasiz pod'ni adopt qiladi, mos kelmay qolgan pod'ni release qiladi. Label'ni olib tashlash pod'ni trafikdan ajratib, o'chirmasdan saqlashning toza yo'li.
- `pod-template-hash` faqat pod template'dan hisoblanadi (FNV-1a). `replicas` o'zgarishi mavjud ReplicaSet'ni scale qiladi, template o'zgarishi yangi ReplicaSet va yangi revision beradi.
- Scale-down tartibi qat'iy: tayinlanmagan, pending, not ready, past deletion cost, yaqinda Ready bo'lgan, ko'p restart qilgan va yangiroq pod oldin o'chadi.
- Default'lar: `replicas` 1, `RollingUpdate` 25% va 25%, `revisionHistoryLimit` 10, `progressDeadlineSeconds` 600. `spec.selector` `apps/v1` da o'zgarmaydi.
- Owner o'chirilganda garbage collector dependent'larni o'chiradi (`background`, `foreground`) yoki ularni qoldiradi (`orphan`).
