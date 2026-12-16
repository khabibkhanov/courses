---
n: 43
slug: orkestrator
title: "Nega orkestrator: desired state va reconciliation loop"
summary: "Skript bir marta ishlaydi, production esa har daqiqa o'zgaradi: pod qulaydi, node o'chadi, deploy yarmida to'xtaydi. Orkestrator ishni 'nima qil' emas, 'qanday bo'lishi kerak' deb beradi: desired state API'da saqlanadi, controller'lar esa uni current state bilan doimiy solishtirib tuzatadi. Borg, Omega va Kubernetes merosi, thermostat analogiyasi, spec va status ajratilishi, level-triggered mantiq. Laboratoriyada bir xil hodisalarda skript va reconciliation loop taqqoslanadi, pod o'chirilganda watch oqimi va node o'chganda 50 va 300 soniyalik kutish ko'rsatiladi. Real k3s klasterida pod o'chirilib, ReplicaSet uni qanday qaytarishi kuzatiladi."
duration: 55
sources:
  - id: borg-omega-k8s
    note: "Borg'dan Kubernetes'gacha: cell, API server, controller'lar, labels va Omega'ning shared state g'oyasi"
  - id: borg
    note: "Borg: job, task, BorgMaster va Borglet, qayta joylashtirish va mashinalar nosozligi"
  - id: k8s-overview
    note: "Kubernetes nima beradi: self-healing, rollout va rollback, service discovery, scaling"
  - id: k8s-controller
    note: "Control loop (thermostat), desired va current state, controller pattern"
quiz:
  - q: "Production'da `ingest-api` uchun 3 ta nusxa kerak. Bash skript uchta `docker run` bajaradi. Bir kundan keyin bitta konteyner qulagan. Skript va orkestrator bu holatda nima qiladi?"
    options:
      - "Ikkalasi ham qulagan konteynerni qaytaradi, chunki ikkalasi ham 3 ta kerakligini biladi"
      - "Skript qulagan konteynerni qaytaradi, orkestrator esa faqat yangi pod'lar yaratadi"
      - "Orkestrator ham hech narsa qilmaydi, chunki konteynerni faqat odam qayta ishga tushirishi mumkin"
      - "Skript hech narsa qilmaydi: u faqat buyruqlarni bir marta bajargan va maqsad (3 ta) haqida ma'lumot saqlamaydi. Orkestrator esa desired state'ni saqlaydi va farqni topgach yangi nusxa yaratadi"
    answer: 3
    explain: "Imperativ skript harakatlar ketma-ketligi, u 'nima bo'lishi kerak'ligini eslab qolmaydi. Orkestratorda maqsad (replicas: 3) obyekt sifatida saqlanadi va controller har safar haqiqiy holatni shu bilan solishtiradi. Skript maqsadni bilmaydi, shuning uchun u qulagan konteynerni qaytara olmaydi. Orkestrator self-healing'ni aynan shu sabab bajaradi, qo'lda qayta ishga tushirish shart emas."
  - q: "`kubectl delete pod` buyrug'idan keyin Deployment'ning pod'i darhol qaytib keldi. Nega aynan shunday bo'ladi?"
    options:
      - "kubectl delete buyrug'i o'chirishdan keyin pod'ni qayta yaratishni ham bajaradi"
      - "Scheduler pod yo'qolganini sezib, uni boshqa node'ga ko'chiradi"
      - "ReplicaSet controller `spec.replicas` (desired) va mavjud pod'lar soni (current) orasida farq ko'rdi va yangi pod yaratdi; o'chirish faqat current state'ni o'zgartirdi"
      - "kubelet pod'ni o'chirishdan oldin nusxasini saqlab qo'yadi"
    answer: 2
    explain: "O'chirish desired state'ni (replicas) o'zgartirmaydi, faqat current state'ni. Farq paydo bo'ldi va controller uni yopdi. Scheduler yangi pod'ga node tanlaydi, lekin pod yaratmaydi, kubelet esa controller emas, node agent'i."
  - q: "Node tarmoqdan uzildi (kubelet heartbeat'i to'xtadi). Default sozlamalarda uning pod'lari boshqa node'da qachon qayta yaratiladi?"
    options:
      - "Darhol, heartbeat to'xtagan zahoti"
      - "50 soniyadan keyin node Unknown/NotReady bo'ladi, pod'lar esa NoExecute taint'ga 300 soniya (default `tolerationSeconds`) chidaydi, shundan keyin evict qilinadi"
      - "Hech qachon: node qaytmaguncha pod'lar o'sha yerda qoladi"
      - "10 soniyadan keyin, kubelet'ning `nodeStatusUpdateFrequency` qiymati bo'yicha"
    answer: 1
    explain: "node-monitor-grace-period 50 s: shundan keyin node controller node'ni Unknown deb belgilaydi va taint qo'yadi. Pod'larda default tolerationSeconds 300, shuning uchun evict 350 soniyada (50 + 300). Bu kutish ataylab: qisqa tarmoq uzilishida pod'larni ko'chirmaslik uchun. Pod'lar node qaytmasa ham ko'chiriladi."
  - q: "Reconciliation loop 'level-triggered' deganda nima nazarda tutiladi?"
    options:
      - "Controller har safar voqea tarixiga emas, hozirgi holat (daraja) bilan desired holat farqiga qarab ish qiladi, shuning uchun o'tkazib yuborilgan voqea keyingi sikl bilan tuzatiladi"
      - "Controller faqat 'pod o'chdi' degan voqea kelganda ishlaydi va har voqeani bir marta qayta ishlaydi"
      - "Controller faqat belgilangan daraja (log level) yetganda ishga tushadi"
      - "Controller'lar bir-biriga ketma-ket daraja bo'yicha buyruq beradi"
    answer: 0
    explain: "Edge-triggered tizim voqeani o'tkazib yuborsa, holat noto'g'ri qoladi. Level-triggered controller esa 'hozir nima bor va nima bo'lishi kerak' degan savolga javob beradi: voqea yo'qolsa ham keyingi sikl farqni topadi. Shuning uchun Kubernetes controller'lari xatoga chidamli."
  - q: "Dasturchi `kubectl scale deploy/ingest-api --replicas=5` qildi, lekin bir daqiqadan keyin `kubectl get pods` 3 ta pod ko'rsatyapti va `kubectl get deploy -o yaml` da `spec.replicas: 3`. Eng ehtimolli sabab?"
    options:
      - "Kubernetes scale buyrug'ini e'tiborsiz qoldiradi"
      - "Scheduler pod'larni joylashtira olmayapti, shuning uchun spec.replicas 3 ga qaytgan"
      - "kubelet pod'larni o'chirib yubordi"
      - "Boshqa narsa (masalan, CI/CD yoki HPA) desired state'ni qayta 3 ga yozmoqda: loop faqat so'nggi desired state'ga amal qiladi, kim yozganini hisobga olmaydi"
    answer: 3
    explain: "Scheduler spec.replicas'ni o'zgartirmaydi: joylashtirilmagan pod Pending bo'lib turadi. Agar spec o'zi 3 ga qaytsa, uni kimdir qayta yozgan: pipeline'dagi `kubectl apply`, GitOps yoki HPA. Desired state bitta manba bo'lishi kerak, aks holda ikki 'boshqaruvchi' bir-biriga qarshi kurashadi."
  - q: "Nega controller'lar bir-biriga to'g'ridan-to'g'ri murojaat qilmay, hamma o'zgarishni API server orqali o'tkazadi?"
    options:
      - "Chunki API server controller'larni tezlashtiradi"
      - "Chunki controller'lar turli tillarda yozilgan"
      - "Chunki hamma holat bir joyda (API server va uning storage'ida) saqlanadi: har controller faqat o'z obyektiga qaraydi va natijani yozadi, boshqalar uni kuzatib o'z ishini qiladi. Controller qulasa ham holat yo'qolmaydi"
      - "Chunki to'g'ridan-to'g'ri murojaat taqiqlangan, texnik sababi yo'q"
    answer: 2
    explain: "Shared state va unga asoslangan bog'lanmagan controller'lar Borg/Omega tajribasidan keladi. Controller'ni qayta ishga tushirish xavfsiz: u holatni API'dan qayta o'qiydi. Til yoki tezlik bu loyihaning sababi emas, taqiq esa arxitektura tanlovi, qoida emas."
task:
  title: "Reconcile: desired va current farqidan reja"
  prompt: |
    `reconcile(desired, pods, aliveNodes)` funksiyasini yozing. U controller'ning bitta sikli: haqiqiy holatni desired bilan solishtirib, reja qaytaradi (`{ create, delete }`), o'zi hech narsani o'zgartirmaydi.

    - `desired` - `{ app: kerakli_soni }`. Ro'yxatda yo'q app uchun kerakli son 0.
    - Faqat `aliveNodes` ichidagi node'dagi pod'lar hisobga olinadi (boshqalari yo'qolgan deb hisoblanadi va ularga tegilmaydi).
    - Yetishmasa: `create[app] = yetishmagan_son`.
    - Ortiqcha bo'lsa: `delete` ro'yxatiga ortiqcha pod nomlarini qo'shing. Avval tayyor emas (`ready: false`) pod'lar, keyin nomi alifbo bo'yicha **oxirgilari** o'chiriladi.
    - Reja idempotent bo'lishi kerak: rejani qo'llagandan keyin yana `reconcile` chaqirilsa, bo'sh reja chiqadi.

    Starter desired sonni current'ga qaramay yaratadi (imperativ skript kabi). Testlar kamayish, ko'payish, o'lik node, ro'yxatda yo'q app va idempotentlikni tekshiradi.
  lang: ts
  starter: |
    type Pod = { name: string; app: string; node: string; ready: boolean };
    type Plan = { create: Record<string, number>; delete: string[] };

    function reconcile(desired: Record<string, number>, pods: Pod[], aliveNodes: string[]): Plan {
      const plan: Plan = { create: {}, delete: [] };
      // TODO: har app uchun jonli pod'larni sanang, desired bilan solishtiring
      for (const [app, want] of Object.entries(desired)) plan.create[app] = want;
      return plan;
    }

    const pods: Pod[] = [
      { name: "api-1", app: "api", node: "node-1", ready: true },
      { name: "api-2", app: "api", node: "node-2", ready: true },
      { name: "worker-1", app: "worker", node: "node-3", ready: true },
    ];
    console.log(JSON.stringify(reconcile({ api: 3, worker: 1 }, pods, ["node-1", "node-2", "node-3"])));
  solution: |
    type Pod = { name: string; app: string; node: string; ready: boolean };
    type Plan = { create: Record<string, number>; delete: string[] };

    function reconcile(desired: Record<string, number>, pods: Pod[], aliveNodes: string[]): Plan {
      const plan: Plan = { create: {}, delete: [] };
      const apps = new Set([...Object.keys(desired), ...pods.map((p) => p.app)]);
      for (const app of [...apps].sort()) {
        const live = pods.filter((p) => p.app === app && aliveNodes.includes(p.node));
        const want = desired[app] ?? 0;
        if (live.length < want) plan.create[app] = want - live.length;
        else if (live.length > want) {
          const order = [...live].sort((a, b) => Number(a.ready) - Number(b.ready) || b.name.localeCompare(a.name));
          plan.delete.push(...order.slice(0, live.length - want).map((p) => p.name));
        }
      }
      return plan;
    }

    const pods: Pod[] = [
      { name: "api-1", app: "api", node: "node-1", ready: true },
      { name: "api-2", app: "api", node: "node-2", ready: true },
      { name: "worker-1", app: "worker", node: "node-3", ready: true },
    ];
    console.log(JSON.stringify(reconcile({ api: 3, worker: 1 }, pods, ["node-1", "node-2", "node-3"])));
  solutionNotes: |
    - Funksiya hech narsani o'zgartirmaydi, faqat farqni hisoblaydi: controller'ning "kuzat va solishtir" qismi. Harakat (pod yaratish) alohida qadam.
    - Hisob current state'dan boshlanadi (`live.length`), desired'ni ko'r-ko'rona yaratmaydi. Shu sababli reja qayta chaqirilganda bo'sh chiqadi (idempotentlik).
    - `new Set([...desired kalitlari, ...pod app'lari])` desired'da yo'q app'larni ham ko'radi: ro'yxatdan olib tashlangan app'ning pod'lari ortiqcha hisoblanadi.
    - O'lik node'dagi pod'lar hisobga olinmaydi, shuning uchun ularning o'rniga yangilari yaratiladi. Real klasterda ular node controller evict qilguncha obyekt sifatida turaveradi.
    - `Number(a.ready) - Number(b.ready)` tayyor emas pod'larni oldinga qo'yadi, keyin nom bo'yicha teskari tartib. Saralashdan oldin nusxa olinadi, kirish massivi o'zgarmaydi.
  checklist:
    - "Har app uchun faqat jonli node'lardagi pod'lar sanaladi"
    - "Yetishmagan son create'da, ortiqchalar delete'da"
    - "Desired'da yo'q app'ning pod'lari o'chiriladi"
    - "Avval tayyor emas, keyin nomi bo'yicha oxirgi pod'lar o'chiriladi"
    - "Rejani qo'llagach reconcile bo'sh reja qaytaradi"
---

## Muammo

`ingest-api` GPS trekerlardan ma'lumot qabul qiladi, shuning uchun bir nusxa yetmaydi: uchta nusxa uchta serverda ishlashi kerak. Birinchi variant oddiy: deploy skripti uchta serverga SSH qilib `docker run` bajaradi. Bir hafta ishlaydi. Keyin 2-serverning diski to'ladi va konteyner o'ldi. Tunda 3-server qayta ishga tushdi va konteyner ko'tarilmadi, chunki `--restart` bayrog'i unutilgan edi. Yangi versiyani chiqarish uchun skript tahrirlandi, lekin u birinchi serverda ishladi, ikkinchisida ulanish uzildi va endi ikki xil versiya aralash ishlayapti. Hech kim "hozir nima ishlayapti va nima ishlashi kerak" degan savolga bir joydan javob olmaydi.

Muammo skript xatosida emas. Skript harakatlar ketma-ketligi: "shuni bajar, keyin buni bajar". U bajarilgandan keyin tugaydi va maqsadni (uch nusxa, versiya 1.4) hech qayerda saqlamaydi. Dunyo esa skript tugagandan keyin ham o'zgaradi: konteynerlar qulaydi, serverlar o'chadi, trafik oshadi. Shuning uchun maqsadni saqlaydigan va uni doimiy ta'minlab turadigan tizim kerak. Bu dars shu g'oyaning o'zini tushuntiradi: Kubernetes'ning qolgan hamma qismi (pod, Deployment, scheduler) unga tayanadi.

## Asosiy g'oya

### Orkestrator nima beradi

Orkestrator (cluster manager) bir nechta mashinani bitta resurs havzasi sifatida ko'rsatadi va ularning ustida ilovalarni boshqaradi. Kubernetes hujjatlari bu vazifalarni sanab o'tadi: ishlamayotgan konteynerni qayta ishga tushirish (self-healing), o'zgarishni bosqichma-bosqich chiqarish va kerak bo'lsa qaytarish, servislarni nom bo'yicha topish, yuklamani taqsimlash, resurslarga qarab joylashtirish va masshtablash. Bularning hammasi bitta mexanizmga tayanadi: desired state va uni ta'minlaydigan loop.

### Borg, Omega, Kubernetes

Bu g'oya yangi emas. Google ichida 2000-yillar o'rtasidan Borg ishlaydi (Verma va boshq., 2015). Borg'da foydalanuvchi job'ni deklarativ tavsif bilan beradi (nechta task, qancha resurs), BorgMaster esa uni joylashtiradi, mashinadagi Borglet agenti task'larni ishga tushiradi, qulagan task'ni qayta ishga tushiradi va nosoz mashinadagi task'larni boshqa joyga ko'chiradi. BorgMaster o'zi bir nechta nusxada ishlaydi va holati replika qilingan.

Burns va hammuallifning "Borg, Omega, and Kubernetes" maqolasi (2016) keyingi ikki qadamni tushuntiradi. Omega klaster holatini bitta umumiy saqlanadigan joyga qo'ydi va bir nechta mustaqil komponent unga optimistik concurrency bilan yozadi. Kubernetes bu g'oyani oldi: holat API server orqasida saqlanadi, mantiq esa mustaqil controller'larga bo'lingan, ular bir-biri bilan emas, faqat API orqali gaplashadi. 47-darsda shu optimistik concurrency'ning o'zini (`resourceVersion`) ko'ramiz.

### Desired state va current state

Kubernetes'da har obyektning ikki qismi bor: `spec` (siz xohlagan holat) va `status` (haqiqiy holat, uni tizim yozadi). 45-darsda bu ajratish batafsil. Hozir muhimi: `spec.replicas: 3` yozish uchta pod yaratish buyrug'i emas, maqsadni e'lon qilish. Maqsad API'da obyekt sifatida saqlanadi va u siz uni o'zgartirmaguncha o'zgarmaydi.

Hujjatlar buni thermostat bilan tushuntiradi. Siz 22 daraja qo'yasiz (desired), xonadagi harorat 19 (current), thermostat isitgichni yoqadi. Xona sovib ketsa yana yoqadi. Thermostat "isitgichni 10 minut yoq" degan buyruqni bajarmaydi, u har safar farqqa qaraydi.

```mermaid
flowchart LR
    U["Siz: kubectl apply"] -->|"spec (desired)"| A["API server + storage"]
    A -->|"watch: o'zgarish xabari"| C["Controller"]
    C -->|"1. desired va current ni o'qiydi"| A
    C -->|"2. farqni topadi"| C
    C -->|"3. pod yaratadi yoki o'chiradi"| A
    N["kubelet (node)"] -->|"status (current)"| A
```

### Reconciliation loop

Controller'ning sikli uch qadam: kuzat (desired va current'ni o'qi), solishtir (farq nima), tuzat (farqni kamaytiradigan eng kichik harakatni qil). Keyin yana kuzatadi. Sikl hech qachon tugamaydi va har safar bir xil mantiq bilan ishlaydi. Shuning uchun u **idempotent**: farq yo'q bo'lsa, hech narsa qilmaydi.

Muhim nuqta: controller tarixga emas, hozirgi holatga qaraydi. Bunday yondashuv **level-triggered** deyiladi (48-darsda batafsil). "Pod o'chdi" degan voqea xabarini controller o'tkazib yuborsa ham (qayta ishga tushayotgan edi, tarmoq uzildi), keyingi sikl "uchta kerak, ikkita bor" farqini baribir topadi. Voqeaga tayanadigan (edge-triggered) tizimda o'tkazib yuborilgan voqea holatni abadiy noto'g'ri qoldiradi.

## Chuqurroq: sikl chegaralari

- **Controller ishni o'zi qilmaydi.** Hujjatlardagi Job controller misolida: u pod'ni ishga tushirmaydi, API server'dan pod yaratishni so'raydi. Pod'ni node'ga scheduler biriktiradi, konteynerni kubelet ishga tushiradi. Har komponent bitta narsaga javob beradi va natijani obyektga yozadi, keyingisi uni o'qiydi (44-darsda komponentlar).
- **Eventual consistency.** Farq paydo bo'lgandan tuzatilguncha vaqt o'tadi. Pod o'chirilsa, yangisi bir necha soniyada paydo bo'ladi, node o'chsa, bir necha daqiqada. Tizim "hamisha to'g'ri" emas, "oxir-oqibat to'g'ri".
- **Node o'chganda sozlanadigan kutish.** Kubelet har 10 soniyada node'ning Lease obyektini yangilaydi (heartbeat, 44-darsda real klasterda ko'ramiz). Node controller `node-monitor-grace-period` (default 50 soniya) davomida xabar kelmasa node'ni `Unknown` deb belgilaydi va `node.kubernetes.io/unreachable` taint'ini qo'yadi. Pod'larda `DefaultTolerationSeconds` admission plugin'i qo'shgan toleration bor: 300 soniya. Shundan keyin pod evict qilinadi va ReplicaSet yangisini yaratadi. Bu kutish ataylab: tarmoqning qisqa uzilishida pod'larni bekorga ko'chirmaslik uchun. Natijada node o'lganda to'liq tiklanish 6 daqiqa atrofida.
- **Bitta desired state manbasi.** Agar ikkita tizim (masalan, CI'dagi `kubectl apply` va HPA) bitta maydonni yozsa, loop oxirgisiga amal qiladi, ular esa bir-biriga qarshi kurashadi. Har maydonning bitta egasi bo'lsin.
- **Loop xato qilsa ham to'xtamaydi.** Yaratish xato qaytarsa (masalan, quota), controller keyingi siklda yana urinadi, odatda orqaga chekinish (backoff) bilan.

## Misol: skript va loop

Avval ikkala yondashuvni bir xil hodisalarda solishtiramiz. Bu oddiy TypeScript hisob, Kubernetes emas: skript uch pod'ni bir marta ishga tushiradi, loop esa har 5 soniyada farqni tuzatadi. 22-soniyada bitta pod qulaydi, 42-soniyada `node-3` o'chadi.

```ops run
// Bir xil hodisalar: t=22 da bitta pod qulaydi, t=42 da node-3 o'chadi (uning pod'lari yo'qoladi).
type Pod = { name: string; node: string };
function simulate(mode: "script" | "loop") {
  const pods: Pod[] = [];
  let n = 0;
  const desired = 3;
  const start = () => pods.push({ name: `api-${++n}`, node: "node-" + (1 + (n % 3)) });
  if (mode === "script") for (let i = 0; i < desired; i++) start(); // skript: bir marta ishlaydi
  const count: number[] = [];
  for (let t = 0; t <= 60; t++) {
    if (t === 22) pods.splice(0, 1);
    if (t === 42) for (let i = pods.length - 1; i >= 0; i--) if (pods[i].node === "node-3") pods.splice(i, 1);
    if (mode === "loop" && t % 5 === 0) {              // loop: har 5 soniyada kuzat, solishtir, tuzat
      while (pods.length < desired) start();
      while (pods.length > desired) pods.pop();
    }
    count.push(pods.length);
  }
  return count;
}
const s = simulate("script"), l = simulate("loop");
ops.table([0, 21, 22, 25, 42, 45, 60].map((t) => ({ "t, s": t, "skript": s[t], "loop": l[t] })));
```

```text
 t, s | skript | loop
------+--------+------
 0    | 3      | 3
 21   | 3      | 3
 22   | 2      | 2
 25   | 2      | 3
 42   | 1      | 2
 45   | 1      | 3
 60   | 1      | 3
```

Skript 3 pod bilan boshladi va hodisalardan keyin 1 pod bilan qoldi: u buni bilmaydi ham. Loop 22-soniyada ham, 42-soniyada ham 3 dan kam pod ko'rsatdi (siklni kutish kerak), lekin keyingi ikki tekshiruvda, 25 va 45-soniyada, uchga qaytdi. Sikl davri (bu yerda 5 soniya) tiklanish vaqtining yuqori chegarasi. Real Kubernetes'da controller'lar voqealarga watch orqali javob beradi, shuning uchun ko'p hollarda kutish soniyadan kam, kutish uzun bo'ladigan joy faqat node nosozligi (yuqoridagi 50 va 300 soniya).

### Kubernetes modelida pod o'chirish

Endi o'sha g'oya Deployment va ReplicaSet bilan. Klaster modelida uch nusxali Deployment yaratamiz, bitta pod'ni o'chiramiz va `c.api.watch` orqali API server'dan kelgan voqealarni ko'ramiz.

```ops run
const c = new ops.k8s.Cluster({ seed: 3 });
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
      - name: api
        image: ingest-api:1.0`);
c.run(10);
const seen: string[] = [];
c.api.watch("Pod", (type, p) => seen.push(`t=${c.now} ${type} ${p.metadata.name.slice(-5)} ${p.status?.phase ?? "-"}${p.metadata.deletionTimestamp ? " deleting" : ""}`));
c.delete("pod", c.pods()[0].name);
c.run(8);
console.log(seen.join("\n"));
c.kubectl("get pods");
```

```text
t=10 MODIFIED 4mqm9 Running deleting
t=10 ADDED bm8kc Pending
t=10 MODIFIED bm8kc Pending
t=10 MODIFIED bm8kc Running
t=11 DELETED 4mqm9 Running deleting
NAME                          READY   STATUS    RESTARTS   AGE
ingest-api-5d94f5ff47-877kl   1/1     Running   0          18s
ingest-api-5d94f5ff47-bm8kc   1/1     Running   0          8s
ingest-api-5d94f5ff47-w5x4f   1/1     Running   0          18s
```

Voqealar tartibiga qarang. 10-soniyada pod'ga `deletionTimestamp` qo'yildi (`MODIFIED ... deleting`) va **o'sha soniyada** ReplicaSet controller yangi pod yaratdi (`ADDED`, `Pending`): u eski pod tugashini kutmadi, chunki jonli (o'chirilmayotgan) pod'lar ikkita, kerak esa uchta. Keyin yangi pod `Running` bo'ldi, eski pod 11-soniyada yo'qoldi (`DELETED`). `kubectl get pods` uchta pod ko'rsatadi, AGE ustunidan ikkitasi eski, bittasi yangi. Shu natija sizning `delete` buyrug'ingiz bilan emas, controller'ning loop'i bilan bog'liq.

### Real klasterda xuddi shu

Xuddi shuni real k3s klasterida (Kubernetes 1.37) tekshiramiz. `l43` namespace'da uch nusxali Deployment yaratilgan; `--watch --output-watch-events` bilan API server'dan kelayotgan voqealar turi ham ko'rinadi. Ikkinchi terminalda pod'lardan biri o'chiriladi.

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
kubectl -n l43 create deployment ingest-api --image=nginx:alpine --replicas=3
kubectl -n l43 get pods --watch --output-watch-events --no-headers \
  -o custom-columns=EVENT:.type,POD:.object.metadata.name,PHASE:.object.status.phase,DELETION:.object.metadata.deletionTimestamp &
kubectl -n l43 delete pod ingest-api-8569c66d68-92xrb --wait=false
```

```text
ADDED     92xrb  Running    <none>
ADDED     kvx8z  Running    <none>
ADDED     pn5wp  Running    <none>
MODIFIED  92xrb  Running    2026-12-16T03:21:12Z
ADDED     n2r8g  Pending    <none>
MODIFIED  n2r8g  Pending    <none>
MODIFIED  92xrb  Running    2026-12-16T03:21:12Z
MODIFIED  92xrb  Succeeded  2026-12-16T03:21:12Z
MODIFIED  n2r8g  Running    <none>
DELETED   92xrb  Succeeded  2026-12-16T03:20:43Z
```

Pod nomlaridagi umumiy `ingest-api-8569c66d68-` prefiksi qisqartirildi. Tartib laboratoriya modelidagi bilan bir xil: avval eski pod'da `deletionTimestamp`, darhol yangi pod `ADDED` (`Pending`, ya'ni hali node'ga biriktirilmagan), eski pod `Succeeded` bo'ladi (konteyner SIGTERM'dan keyin chiqdi, 55-darsda graceful shutdown), yangisi `Running` va oxirida eski obyekt `DELETED`. Event'lar buni tasdiqlaydi:

```bash
kubectl -n l43 get events --sort-by=.metadata.creationTimestamp | grep -E "SuccessfulCreate|Killing|Scheduled" | tail -3
```

```text
9s          Normal   Scheduled           pod/ingest-api-8569c66d68-n2r8g    Successfully assigned l43/ingest-api-8569c66d68-n2r8g to vm
9s          Normal   SuccessfulCreate    replicaset/ingest-api-8569c66d68   Created pod: ingest-api-8569c66d68-n2r8g
9s          Normal   Killing             pod/ingest-api-8569c66d68-92xrb    Stopping container nginx
```

Bu yerda uchta komponent ishlagan: `SuccessfulCreate` ReplicaSet controller'ning (pod obyektini yaratdi), `Scheduled` scheduler'ning (node tanladi), `Killing` esa kubelet'ning (eski konteynerni to'xtatdi) yozuvi. Bu bo'laklarni 44-darsda komponentlar bo'yicha ajratamiz. Kubernetes 1.37 k3s'da bitta node (`vm`) bor, shuning uchun `Scheduled` har doim shu node'ga.

### Node nosozligi

Pod o'chirish tez tiklanadi. Node o'chishi esa boshqacha. Laboratoriyada uch node'li klasterda `node-1` ni o'chiramiz (kubelet heartbeat to'xtaydi) va qaysi vaqtda nima bo'lishini event'lardan o'qiymiz.

```ops run
const c = new ops.k8s.Cluster({ seed: 3 });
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
      - name: api
        image: ingest-api:1.0`);
c.run(20);
const t0 = c.now;
c.failNode("node-1"); // kubelet heartbeat to'xtaydi, node'dagi container'lar o'ladi
c.run(400);
const rel = (t: number) => `+${t - t0}s`;
ops.table(c.events().filter((e) => ["NodeNotReady", "TaintManagerEviction", "SuccessfulCreate", "Scheduled"].includes(e.reason) && e.t > t0)
  .map((e) => ({ t: rel(e.t), reason: e.reason, object: e.object.replace(/-[a-z0-9]{5}$/, "") })));
c.kubectl("get pods -o wide");
```

```text
 t     | reason               | object
-------+----------------------+----------------------------------
 +50s  | NodeNotReady         | node/node-1
 +50s  | NodeNotReady         | pod/ingest-api-5d94f5ff47
 +350s | TaintManagerEviction | pod/ingest-api-5d94f5ff47
 +350s | SuccessfulCreate     | replicaset/ingest-api-5d94f5ff47
 +350s | Scheduled            | pod/ingest-api-5d94f5ff47
NAME                          READY   STATUS        RESTARTS   AGE   IP          NODE     NOMINATED NODE   READINESS GATES
ingest-api-5d94f5ff47-4mqm9   1/1     Terminating   0          7m    10.42.0.2   node-1   <none>           <none>
ingest-api-5d94f5ff47-877kl   1/1     Running       0          7m    10.42.1.2   node-2   <none>           <none>
ingest-api-5d94f5ff47-w5x4f   1/1     Running       0          7m    10.42.2.2   node-3   <none>           <none>
ingest-api-5d94f5ff47-x2hj9   1/1     Running       0          50s   10.42.2.3   node-3   <none>           <none>
```

Jadvalda +50s: node `NotReady` (grace period), ikki marta: node va unda ishlagan pod uchun. Keyingi 300 soniya hech narsa bo'lmaydi: pod `Running` ko'rinadi, aslida esa uning node'i javob bermaydi. +350s da `TaintManagerEviction` pod'ni evict qiladi, ReplicaSet yangi pod yaratadi, scheduler uni tirik node'ga qo'yadi. Eski pod'ning `Terminating` holatida qolishi ham haqiqiy xatti-harakat: node'dagi kubelet javob bermagani uchun API server uni to'liq o'chira olmaydi. Modelda bu vaqtlar manba kodidagi default qiymatlardan olingan, haqiqiy klaster ularni sozlashi mumkin va taint'ga bardosh vaqti pod darajasida o'zgartiriladi.

### Mashq: reconcile

Controller'ning bitta siklini yozing: haqiqiy holatni desired bilan solishtirib reja qaytaradi. Starter imperativ skript kabi desired sonni current'ga qaramay yaratadi.

```ops run
type Pod = { name: string; app: string; node: string; ready: boolean };
type Plan = { create: Record<string, number>; delete: string[] };

function reconcile(desired: Record<string, number>, pods: Pod[], aliveNodes: string[]): Plan {
  const plan: Plan = { create: {}, delete: [] };
  // TODO: har app uchun jonli pod'larni sanang, desired bilan solishtiring
  for (const [app, want] of Object.entries(desired)) plan.create[app] = want;
  return plan;
}

const pods: Pod[] = [
  { name: "api-1", app: "api", node: "node-1", ready: true },
  { name: "api-2", app: "api", node: "node-2", ready: true },
  { name: "worker-1", app: "worker", node: "node-3", ready: true },
];
console.log(JSON.stringify(reconcile({ api: 3, worker: 1 }, pods, ["node-1", "node-2", "node-3"])));
```

```ops test
const N = ["n1", "n2", "n3"];
const mk = (name: string, app: string, node = "n1", ready = true): Pod => ({ name, app, node, ready });
check("yetishmagan pod'lar soni create'da (3 kerak, 2 bor -> 1)", () => {
  const p = reconcile({ api: 3 }, [mk("api-1", "api"), mk("api-2", "api")], N);
  return p.create.api === 1 && p.delete.length === 0;
});
check("farq bo'lmasa reja bo'sh", () => {
  const p = reconcile({ api: 2 }, [mk("api-1", "api"), mk("api-2", "api")], N);
  return Object.keys(p.create).length === 0 && p.delete.length === 0;
});
check("ortiqcha: avval tayyor emas, keyin nomi bo'yicha oxirgisi o'chadi", () => {
  const ps = [mk("w-1", "w"), mk("w-2", "w"), mk("w-3", "w", "n2", false), mk("w-4", "w")];
  const p = reconcile({ w: 2 }, ps, N);
  return JSON.stringify(p.delete) === JSON.stringify(["w-3", "w-4"]);
});
check("o'lik node'dagi pod hisobga olinmaydi: o'rniga yangisi yaratiladi", () => {
  const ps = [mk("api-1", "api", "n1"), mk("api-2", "api", "n9"), mk("api-3", "api", "n9")];
  const p = reconcile({ api: 3 }, ps, N);
  return p.create.api === 2 && p.delete.length === 0;
});
check("desired'da yo'q app'ning hamma pod'i o'chadi", () => {
  const p = reconcile({ api: 1 }, [mk("api-1", "api"), mk("old-1", "old"), mk("old-2", "old")], N);
  return JSON.stringify(p.delete) === JSON.stringify(["old-2", "old-1"]) && !("old" in p.create);
});
check("rejani qo'llagach reconcile bo'sh reja beradi (idempotent)", () => {
  const desired = { api: 4, db: 1 };
  let ps = [mk("api-1", "api"), mk("api-2", "api", "n2"), mk("db-1", "db"), mk("db-2", "db", "n3", false)];
  const p1 = reconcile(desired, ps, N);
  ps = ps.filter((x) => !p1.delete.includes(x.name));
  for (const [app, n] of Object.entries(p1.create)) for (let i = 0; i < n; i++) ps.push(mk(`${app}-new${i}`, app));
  const p2 = reconcile(desired, ps, N);
  return Object.keys(p2.create).length === 0 && p2.delete.length === 0;
});
```

## Qachon qo'llamaslik kerak

- **Bitta servis, bitta server.** Bitta VM'da ishlaydigan va kamdan-kam o'zgaradigan servis uchun orkestrator qo'shimcha murakkablik. `systemd` yoki Docker Compose (26-darsdan boshlab) yetarli bo'lishi mumkin. Orkestrator o'zi ham servis: yangilanadi, nosozlik qiladi va uni bilgan odam kerak.
- **Bir martalik amallar.** Ma'lumotlar bazasini migratsiya qilish yoki fayl ko'chirish "bo'lishi kerak bo'lgan holat" emas, voqea. Kubernetes buning uchun Job beradi, lekin ketma-ketlik muhim bo'lsa, buyruqlar tartibi pipeline'da qoladi (41-darsda migratsiyalar).
- **Loop mo'jiza emas.** U faqat desired state'ga yetkazadi, desired state to'g'ri ekaniga javob bermaydi. `replicas: 3` va bitta node bo'lsa, node o'lsa uch nusxa ham yo'qoladi. Noto'g'ri image yoki sozlama ham "to'g'ri" qayta ishga tushiriladi (`CrashLoopBackOff`, 50-darsda).
- **Tezkor tiklanish kafolatlanmagan.** Node nosozligida 5-6 daqiqa tabiiy. Qattiq SLO bo'lsa, nusxalar soni, probe'lar va toleration sozlamalari oldindan o'ylanishi kerak (58 va 75-darslarda).
- **Imperativ buyruqlar.** `kubectl scale` va `kubectl set image` ishlaydi, lekin desired state Git'dagi manifest bilan mos kelmay qoladi. Doimiy yo'l: manifest'ni o'zgartirish va qo'llash (80-darsda GitOps).

## Production'da

- Deployment holatini ikki sonda o'qing: `kubectl get deploy` dagi `READY` va `UP-TO-DATE`. `spec` va `status` farqi doim desired va current farqidir: `kubectl get deploy -o jsonpath='{.spec.replicas} {.status.readyReplicas}'`.
- Tiklanish "sehr" bo'lmasligi uchun `kubectl get events --sort-by=.metadata.creationTimestamp` ni o'qishni o'rganing: `SuccessfulCreate`, `Scheduled`, `Killing`, `NodeNotReady` har biri qaysi komponent ish qilganini aytadi.
- Desired state'ni bitta manbadan boshqaring (Git va bitta qo'llash mexanizmi). Qo'lda `kubectl edit` qilingan o'zgarish keyingi qo'llashda yo'qoladi yoki HPA bilan to'qnashadi.
- Node nosozligi uchun kutishni biling: ~50 s + 300 s. Muhim servislarda kamida ikki nusxa va ularni turli node'larga taqsimlash (58 va 75-darslarda) kutish vaqtidagi uzilishni kamaytiradi.
- Controller to'xtab qolsa nima bo'ladi savoliga javob: mavjud pod'lar ishlashda davom etadi (kubelet o'zi ishlaydi), lekin yangi o'zgarishlar va tiklanish to'xtaydi. Bu control plane'ni nega kuzatish kerakligini ko'rsatadi (44-darsda).

## Xulosa

- Skript harakatlar ketma-ketligi va maqsadni saqlamaydi. Orkestrator maqsadni (desired state) API'da obyekt sifatida saqlaydi va uni doimiy ta'minlaydi.
- Reconciliation loop: kuzat, solishtir, tuzat. U idempotent va tarixga emas, hozirgi holatga qaraydi (level-triggered), shuning uchun o'tkazib yuborilgan voqea keyingi siklda tuzatiladi.
- `spec` desired, `status` current. Controller faqat API server orqali ishlaydi va ishni o'zi bajarmaydi: pod'ni ReplicaSet controller yaratadi, scheduler joylaydi, kubelet ishga tushiradi.
- Pod o'chsa tiklanish soniyalarda, node o'chsa 350 soniyada (50 s grace + 300 s toleration): bu kutish ataylab va sozlanadi.
- Bitta maydonga bitta ega bo'lsin: ikki tizim bitta desired state'ni yozsa, loop ular o'rtasida to'xtovsiz kurashadi.
