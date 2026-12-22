---
n: 75
slug: yuqori-mavjudlik
title: "Yuqori mavjudlik: ko'p zona, control plane HA va failure domain'lar"
summary: "Yuqori mavjudlik har qatlamda alohida loyihalanadi: pod'lar (replica va topology spread), node'lar (zonalar bo'yicha), control plane (3 ta apiserver node'i, load balancer, leader election) va etcd (Raft quorum = floor(n/2)+1). Failure domain'lar: node, zona, region. Stacked va external etcd topologiyalari, control plane to'xtaganda running pod'lar davom etishi va yangi ish to'xtashi, `maxSkew` va `DoNotSchedule` hisobi, `minDomains`, zona yo'qolganda quorum va sig'im (N+1 zona). Real k3s'da: `readyz`, apiserver Lease'i, zona label'i yo'q node'da DoNotSchedule pod'lari Pending. Laboratoriyada zona o'chishi: spread bilan va spread'siz."
duration: 65
sources:
  - id: k8s-ha-topology
    note: "Stacked va external etcd topologiyalari, kamida uchta control plane node'i, bog'langan nosozlik xavfi"
  - id: k8s-multi-zone
    note: "Ko'p zonali klaster: control plane'ni kamida uch zonaga tarqatish, node'larni zonalar bo'yicha taqsimlash, storage va tarmoqning zona cheklovlari"
  - id: k8s-topology-spread
    note: "maxSkew, topologyKey, whenUnsatisfiable, minDomains, global minimum, kube-scheduler'ning built-in default constraint'lari"
quiz:
  - q: "Klasterda 5 ta etcd a'zosi bor. Raft quorum'i nechta va nechta a'zo yo'qolsa ham yozish davom etadi?"
    options:
      - "Quorum 5, a'zolar yo'qolishi mumkin emas"
      - "Quorum 2, 3 ta a'zo yo'qolishi mumkin"
      - "Quorum 3, 2 ta a'zo yo'qolishi mumkin"
      - "Quorum 4, 1 ta a'zo yo'qolishi mumkin"
    answer: 2
    explain: "Quorum = floor(n/2) + 1 = floor(5/2) + 1 = 3. Yozish uchun kamida 3 a'zo bir-biri bilan kelishishi kerak, shuning uchun 5 - 3 = 2 a'zo yo'qolishi mumkin. Quorum 2 bo'lsa, bo'lingan tarmoqda ikki tomon ham yozishga ruxsat olib, ma'lumot kelishmay qolardi."
  - q: "Jamoa etcd'ni 3 dan 4 a'zoga o'tkazdi (\"ishonchlilik uchun\"). Qanday natija?"
    options:
      - "Yo'qotish mumkin bo'lgan a'zo 1 ta bo'lib qoladi, quorum esa 3 ga ko'tariladi"
      - "Yo'qotish mumkin bo'lgan a'zolar soni 1 tadan 2 taga ko'tariladi, quorum o'zgarmaydi"
      - "Yozish tezligi deyarli ikki baravar oshadi, chunki yuk a'zolar o'rtasida bo'linadi"
      - "Quorum 2 da qoladi, shuning uchun ikkita a'zo yo'qolsa ham klaster yozishda davom etadi"
    answer: 0
    explain: "3 a'zoda quorum 2 va 1 ta a'zo yo'qolishi mumkin. 4 a'zoda quorum 3 va yana 1 ta a'zo yo'qolishi mumkin. Juft son qo'shimcha chidamlilik bermaydi, lekin ko'proq replikatsiya va bo'lingan tarmoqda 2/2 holatida hech bir tomonda quorum bo'lmaslik xavfini qo'shadi. Shuning uchun toq sonlar (3, 5, 7) ishlatiladi."
  - q: "Hamma control plane node'lari bir necha daqiqaga o'chdi. Klasterda nima davom etadi?"
    options:
      - "Hamma pod'lar darhol to'xtaydi, chunki kubelet apiserver'siz konteynerni ushlab turolmaydi"
      - "Service'lar ishlamay qoladi, chunki DNS va kube-proxy har so'rovda apiserver'ga murojaat qiladi"
      - "Hech narsa o'zgarmaydi: o'lgan pod'lar ham scheduler'siz kubelet tomonidan qayta joylanadi"
      - "Ishlayotgan pod'lar va ularning trafigi davom etadi, yangi pod joylash va rollout to'xtaydi"
    answer: 3
    explain: "Data plane (kubelet va konteynerlar, kube-proxy qoidalari) control plane'siz ham ishlaydi. Ammo hamma o'zgarish apiserver orqali o'tadi: scheduler pod joylamaydi, controller'lar (shu jumladan HPA) ishlamaydi, o'lgan pod qayta yaratilmaydi. Shuning uchun control plane HA uzluksiz o'zgarishlar uchun kerak, trafik uchun emas."
  - q: "Zonalar a=3, b=2, c=2 pod. Pod'da `topologySpreadConstraints: maxSkew 1, topologyKey zone, DoNotSchedule`. Yangi pod qaysi zonalarga joylasha oladi?"
    options:
      - "Faqat a zonasiga"
      - "Faqat b yoki c zonasiga"
      - "Uchala zonaning istalganiga"
      - "Hech qaysi zonaga, Pending"
    answer: 1
    explain: "Skew = (zonadagi pod'lar + 1) - global minimum. a uchun 3 + 1 - 2 = 2 > maxSkew 1: rad. b va c uchun 2 + 1 - 2 = 1 <= 1: ruxsat. DoNotSchedule qat'iy cheklov; ScheduleAnyway bo'lsa skew faqat scoring'ga ta'sir qiladi."
  - q: "Real k3s'da (zona label'i yo'q bitta node) Deployment'ga `topologyKey: topology.kubernetes.io/zone`, `DoNotSchedule` berildi. Natija?"
    options:
      - "Pod'lar normal joylashadi, chunki label'siz node ham bitta zona deb olinadi"
      - "Pod'lar Pending qoladi: node'da zona label'i yo'qligi event'da aytiladi"
      - "Scheduler node'ga zona label'ini o'zi qo'shib, pod'larni joylashtiradi"
      - "Deployment yaratilmaydi: API server noma'lum topologyKey'ni rad etadi"
    answer: 1
    explain: "Node'da topologyKey label'i bo'lmasa, DoNotSchedule uchun u node mos emas. Real klasterda pod'lar Pending va event shu xabarni berdi. Mavjud pod'larga bu ta'sir qilmaydi, scheduling'ga ta'sir qiladi. Bulutda node'larning zona label'ini odatda provayder qo'yadi, o'zingiz ko'targan klasterda esa qo'lda."
  - q: "Servis 3000 rps ko'tarishi kerak, bitta pod 200 rps, zaxira 30%. Bitta zona yo'qolganda ham yetishi kerak. 3 zonada nechta pod kerak (har zonada teng)?"
    options:
      - "15 ta pod: 3000 / 200"
      - "22 ta pod: zaxira bilan"
      - "44 ta pod: ikki baravar"
      - "33 ta: har zonada 11"
    answer: 3
    explain: "3000 / (200 x 0.7) = 21.4, 22 pod. Bitta zona tushganda 2 zona 22 podni ko'tarishi kerak: har zonada 11, jami 33. Ya'ni 3 zona 50% ortiqcha beradi. 2 zonada bu 100% (44 pod), 1 zonada zaxira umuman yo'q."
  - q: "Stacked etcd topologiyasining asosiy xavfi nima?"
    options:
      - "Bitta node tushsa, etcd a'zosi va control plane nusxasi birga yo'qoladi"
      - "etcd bitta node'da ishlaydi, boshqa node'lar undan nusxa olmaydi"
      - "apiserver'larni load balancer orqali bir manzilga birlashtirib bo'lmaydi"
      - "Stacked topologiyani kubeadm qo'llamaydi, uni qo'lda yig'ish kerak"
    answer: 0
    explain: "Stacked: har control plane node'i o'z etcd a'zosini ham ishlatadi. Bitta node yo'qolsa ikkalasi birga yo'qoladi. External etcd'da ular ajratilgan, lekin hostlar soni ikki baravar (3 + 3). kubeadm'ning default topologiyasi aynan stacked."
task:
  title: "DoNotSchedule: qaysi zonalarga pod joylanadi"
  prompt: |
    `allowedZones(counts, zones, c)` funksiyasini yozing: `whenUnsatisfiable: DoNotSchedule` bilan yangi pod qaysi zonalarga joylasha oladi.

    - `counts` - zonadagi mos pod'lar soni (ro'yxatda yo'q zona 0 deb olinadi), `zones` - barcha mos zonalar.
    - Zona `z` uchun `skew = counts[z] + 1 - globalMin`. Ruxsat, agar `skew <= c.maxSkew`.
    - `globalMin` - `zones` ichidagi eng kichik son. Agar `zones.length < c.minDomains` bo'lsa, `globalMin = 0`.
    - Natija `zones` tartibida.

    Starter global minimum'ni hisobga olmaydi va `minDomains`ni bilmaydi.
  lang: ts
  starter: |
    type Spread = { maxSkew: number; minDomains?: number };

    // whenUnsatisfiable: DoNotSchedule. Yangi pod qaysi zonalarga joylashishi mumkin?
    // counts: zonadagi mos pod'lar soni (pod'siz zona ro'yxatda bo'lmasligi mumkin), zones: barcha mos zonalar.
    function allowedZones(counts: Record<string, number>, zones: string[], c: Spread): string[] {
      // TODO: har zona uchun skew = (zonadagi pod'lar + 1) - globalMin; skew <= maxSkew bo'lsa ruxsat.
      //       globalMin: zonalardagi eng kichik son; zonalar soni minDomains dan kam bo'lsa globalMin = 0.
      return zones.filter((z) => (counts[z] ?? 0) + 1 <= c.maxSkew);
    }

    console.log("2/2/2:", allowedZones({ a: 2, b: 2, c: 2 }, ["a", "b", "c"], { maxSkew: 1 }).join(","));
    console.log("3/2/2:", allowedZones({ a: 3, b: 2, c: 2 }, ["a", "b", "c"], { maxSkew: 1 }).join(","));
  solution: |
    type Spread = { maxSkew: number; minDomains?: number };

    // whenUnsatisfiable: DoNotSchedule. Yangi pod qaysi zonalarga joylashishi mumkin?
    // counts: zonadagi mos pod'lar soni (pod'siz zona ro'yxatda bo'lmasligi mumkin), zones: barcha mos zonalar.
    function allowedZones(counts: Record<string, number>, zones: string[], c: Spread): string[] {
      const n = (z: string) => counts[z] ?? 0;
      const globalMin = zones.length < (c.minDomains ?? 1) ? 0 : Math.min(...zones.map(n));
      return zones.filter((z) => n(z) + 1 - globalMin <= c.maxSkew);
    }

    console.log("2/2/2:", allowedZones({ a: 2, b: 2, c: 2 }, ["a", "b", "c"], { maxSkew: 1 }).join(","));
    console.log("3/2/2:", allowedZones({ a: 3, b: 2, c: 2 }, ["a", "b", "c"], { maxSkew: 1 }).join(","));
  solutionNotes: |
    - Skew mutlaq son emas, zona va global minimum o'rtasidagi farq: pod'siz zona minimum'ni 0 ga tushiradi va shu sababli to'lgan zonaga qo'shimcha pod'ni to'xtatadi.
    - `+ 1` joylanayotgan pod'ning o'zi: skew'ni hisoblash uchun uni mo'ljallangan zonaga qo'shib ko'ramiz.
    - `minDomains` kam zonada pod'larni Pending qiladi: bu ataylab. Masalan, 3 zona kutilsa va faqat 2 tasi bor bo'lsa, scheduler uchinchi zona paydo bo'lguncha pod joylamaydi (Cluster Autoscaler yoki Karpenter yangi zona node'ini qo'shishi mumkin, 73-dars).
    - `ScheduleAnyway` bilan bu funksiya cheklov emas, faqat scoring bo'lardi; DoNotSchedule qat'iy filtr.
    - Haqiqiy scheduler eligible domain'larni nodeAffinity va taint'lar bo'yicha ham filtrlaydi (`nodeAffinityPolicy`, `nodeTaintsPolicy`), bu yerda soddalashtirilgan.
  checklist:
    - "Skew = zonadagi pod'lar + 1 - global minimum"
    - "Pod'siz zonalar global minimum'ni 0 qiladi"
    - "Zonalar soni minDomains dan kam bo'lsa global minimum 0"
    - "Natija zones tartibida qaytariladi"
---

## Muammo

`ingest-api` uchta replica bilan ishlaydi va PDB bor, HPA ham qo'yilgan. Seshanba tunida bulut provayderi bitta zonadagi tarmoq uzilishini e'lon qiladi. Scheduler pod'larni 57-darsdagi qoidalar bilan, ya'ni bo'sh joyi ko'p node'larga joylagan edi, va uchala pod bitta zonadagi node'larga tushgan. Zona o'chdi: uch replica bir vaqtda yo'qoldi, PDB bu holatdan himoya qilmaydi (PDB ixtiyoriy uzilishlar uchun, 58-dars), servis to'xtadi. Bir yildan keyin boshqa voqea: control plane yagona node'da, u diski to'lgani uchun yiqildi. Pod'lar ishlayapti, lekin hech kim HPA ishlamayotganini, deploy qilib bo'lmayotganini va crash qilgan pod qaytib kelmayotganini bilmaydi.

Ikkala holat bir xil savol: **nima bilan birga nima yiqiladi?** Bu failure domain tushunchasi: bir sababga ko'ra birga yo'qoladigan komponentlar to'plami (node, rack, zona, region). Yuqori mavjudlik har qatlamda alohida o'ylanadi: workload'lar, node'lar, control plane va etcd. Bu darsda har birini ko'rib chiqamiz, control plane'ni nega kamida uchta node'da ushlash va etcd quorum'i qanday ishlashini hisoblaymiz, zona o'chishini laboratoriyada sinaymiz.

## Asosiy g'oya

### Failure domain'lar

Failure domain odatiy iyerarxiya: **konteyner < pod < node < rack < zona < region**. Har darajada alohida nosozlik turlari bor: konteyner crash qiladi (probe va restart, 50 va 54-darslar), node yo'qoladi (kubelet, OOM, disk, VM), zona (elektr, tarmoq, bulutning bitta data center'i), region (kamdan-kam). Kubernetes hujjati ko'p zonali klasterni shunday tasvirlaydi: zonalar bir regionda, bir-biriga yaqin va bir-biridan mustaqil nosozlikka ega deb faraz qilinadi, bir zonadagi nosozlik boshqasini buzmaydi.

Yuqori mavjudlik qoidasi: har muhim komponentni kamida bitta domain yo'qolishiga chidaydigan qilib **tarqating**. Node darajasida buni replica'lar va `kubernetes.io/hostname` bo'yicha spread beradi, zona darajasida `topology.kubernetes.io/zone` bo'yicha spread va node'larning zonalar bo'yicha taqsimlanishi, control plane darajasida esa yo'qotishga chidaydigan komponentlar soni.

```mermaid
flowchart TB
  LB["load balancer (kube-apiserver)"] --> A1["control plane 1 (zona a): apiserver + etcd"]
  LB --> A2["control plane 2 (zona b): apiserver + etcd"]
  LB --> A3["control plane 3 (zona c): apiserver + etcd"]
  A1 --- E["etcd (Raft): quorum 2/3"]
  A2 --- E
  A3 --- E
  W1["worker'lar zona a"] --> LB
  W2["worker'lar zona b"] --> LB
  W3["worker'lar zona c"] --> LB
```

### Control plane HA

Control plane komponentlari turlicha ishlaydi:

- **kube-apiserver** stateless: bir nechta nusxa bir vaqtda ishlaydi (active-active). Node'lar va kubectl ularga load balancer orqali murojaat qiladi. Apiserver nusxalari orasida versiya farqi bir minordan oshmasligi kerak (76-dars).
- **kube-scheduler** va **kube-controller-manager** nusxalari ko'p bo'lishi mumkin, lekin bir vaqtda faqat bittasi (leader) ishlaydi: leader election Lease obyekti orqali. Leader yiqilsa, boshqasi lease'ni oladi.
- **etcd** - holat ombori. U Raft konsensusi bilan ishlaydi: yozuv a'zolarning **ko'pchiligi** (quorum) tasdiqlagandagina qabul qilinadi. Quorum = `floor(n/2) + 1`.

Quorum hisobi shu jadvalda (laboratoriyada ham ko'rasiz): 3 a'zo - quorum 2, 1 ta yo'qolishi mumkin; 5 a'zo - quorum 3, 2 ta; 7 a'zo - 3 ta. **Juft son foyda bermaydi**: 4 a'zo 3 a'zodan ko'proq nosozlikka chidamaydi (ikkalasida ham 1), faqat bo'lingan tarmoqda 2 va 2 holatida hech tomon quorum olmaydi. Shu sababli toq sonli a'zolar (3 yoki 5) ishlatiladi. 5 dan ortiq a'zo odatda keraksiz: har yozuv ko'proq a'zoga tarqalishi kerak.

### Stacked va external etcd

kubeadm hujjati ikki topologiyani beradi:

| | Stacked etcd | External etcd |
|---|---|---|
| etcd qayerda | har control plane node'ida o'z a'zosi | alohida hostlarda |
| Minimum hostlar | 3 (control plane + etcd birga) | 3 control plane + 3 etcd |
| Afzallik | oddiyroq, hostlar kam | control plane va etcd nosozligi bog'lanmagan |
| Xavf | node tushsa, apiserver ham etcd a'zosi ham yo'qoladi | ikki baravar ko'p host, murakkabroq |

Stacked kubeadm'ning default topologiyasi va hujjat kamida uchta control plane node'ini tavsiya qiladi. Ko'p zonali klasterda hujjat control plane komponentlarini kamida uchta failure zone bo'yicha tarqatishni aytadi: har zonada bittadan 3 a'zo bilan bitta zona yo'qolsa quorum (2 ta) saqlanadi.

### Control plane to'xtaganda nima bo'ladi

Bu qatlamlar orasidagi muhim farq. Data plane (kubelet, konteyner runtime, kube-proxy qoidalari) o'z qarorlarini mahalliy bajaradi: allaqachon ishlayotgan pod'lar va ularga yo'nalgan trafik control plane'siz ham davom etadi. Lekin har **o'zgarish** apiserver'dan o'tadi: scheduler yangi pod'ni joylamaydi, controller'lar (shu jumladan 71-darsdagi HPA) qaror qilmaydi, o'lgan pod qayta yaratilmaydi, node'lar yo'qolishi sezilmaydi, kubectl ishlamaydi. Shu sababli control plane HA "servis ishlayaptimi" emas, "o'zgarishni va o'z-o'zini tuzatishni davom ettira olamizmi" degani.

### Topology spread constraints

Workload'ni domain'lar bo'yicha tarqatish uchun (58-dars ko'rgan) `topologySpreadConstraints`:

- `topologyKey` - node label'i (`kubernetes.io/hostname`, `topology.kubernetes.io/zone`);
- `maxSkew` - domain'lar orasidagi ruxsat etilgan eng katta farq;
- `whenUnsatisfiable` - `DoNotSchedule` (qat'iy filtr) yoki `ScheduleAnyway` (faqat scoring);
- `labelSelector` - qaysi pod'lar sanaladi; `minDomains` - kamida shuncha domain bo'lmasa, global minimum 0 deb olinadi.

Skew formulasi: domain `d` ga joylanayotgan pod uchun `skew = (d dagi mos pod'lar + 1) - globalMin`. `globalMin` - eligible domain'lardagi eng kichik son (yoki `minDomains` dan kam domain bo'lsa 0). Skew `maxSkew` dan oshsa, DoNotSchedule bilan domain mos emas. Constraint berilmagan bo'lsa, kube-scheduler built-in default'larni qo'llaydi: hostname bo'yicha `maxSkew 3` va zona bo'yicha `maxSkew 5`, ikkalasi ham `ScheduleAnyway`, ya'ni yumshoq tavsiya.

## Chuqurroq: zona yo'qolishi, sig'im va cheklovlar

### Zona yo'qolganda quorum va sig'im

Zonaga chidamlilik ikki hisobdan iborat. Birinchisi etcd: 3 a'zo 1/1/1 bo'lsa, istalgan bitta zona yo'qolganda 2 a'zo qoladi va quorum saqlanadi. 3 a'zoni ikki zonaga 2/1 qo'ysangiz, 2 a'zoli zona yo'qolganda 1 a'zo qoladi: quorum yo'q, klaster faqat o'qiydi. Shuning uchun hujjat kamida uch zonani aytadi. Ikkinchisi sig'im: zona yo'qolganda qolgan zonalar **butun yukni** ko'tarishi kerak. N zonada har zonada `ceil(kerakli / (N - 1))` pod bo'lishi kerak. Natija: ko'proq zona = kamroq ortiqcha sig'im (3 zona uchun 50%, 2 zona uchun 100% zaxira), laboratoriyada hisoblaymiz.

### Storage va zona cheklovlari

Kubernetes hujjati eslatadi: PersistentVolume'lar zona label'iga ega bo'lishi mumkin va ularga bog'langan pod'lar faqat shu zonada joylashadi. Ya'ni zonaga bog'langan disk pod'ni zonaga bog'laydi: zona o'chsa, StatefulSet pod'i boshqa zonada qayta ishga tusholmaydi. Disk replikatsiyasini va CSI'ning zona-xabardor binding'ini (68-69-darslar) alohida ko'rib chiqing. Tarmoq ham zona-xabardor emas: zonalar orasidagi trafik uchun kechikish va ba'zan narx bor.

### Spread va autoscaler

DoNotSchedule va node autoscaler (73-dars) birga ishlaydi: scheduler skew tufayli pod'ni joylamasa, u Pending bo'ladi, autoscaler esa "kerakli zonada yangi node qo'shsam pod joylashadimi" deb simulyatsiya qiladi. Shuning uchun node group'lar yoki NodePool zonalar bo'yicha bo'lishi yoki CA'da `--balance-similar-node-groups` bo'lishi kerak. Cheklov qat'iy, zona zaiflashganda (node'lar tugagan) pod'lar Pending bo'lib qoladi: `ScheduleAnyway` bilan servis ishlayveradi, lekin tarqalish kafolati yo'q.

### Spread va rolling update

Rolling update (53-dars) paytida eski va yangi ReplicaSet pod'lari bir vaqtda bor. `labelSelector` faqat `app` ga qarasa, hamma pod sanaladi va tarqalish saqlanadi; `pod-template-hash` ni selector'ga qo'shsangiz, har ReplicaSet alohida tarqatiladi. Qaysi variant kerakligini aniq o'ylang.

## Misol: zona o'chishi, quorum va sig'im

### Zona yo'qolishi: constraint'siz va bilan

Model: to'rt node, zona a da ikkita (`a1`, `a2`), b va c da bittadan, har node 4 CPU. `ingest-api` 8 replica (500m request). Trafik 300 rps, keyin zona a ning ikkala node'i birdan yo'qoladi. Ikki holat: constraint yo'q va `maxSkew: 1, DoNotSchedule` zona bo'yicha. Constraint yo'q holatda scheduler eng bo'sh node'larga joylaydi: zona a'dagi ikki node ko'p pod oladi.

```ops run
function run(label: string, spread: string, strategy: "LeastAllocated" | "MostAllocated") {
  const nodes = [["a", 1], ["a", 2], ["b", 1], ["c", 1]].map(([z, i]) => ({ name: `${z}${i}`, zone: z as string, cpu: 4, memory: "8Gi" }));
  const c = new ops.k8s.Cluster({ seed: 5, nodes, scheduler: { strategy } });
  c.app("ingest-api:1.0", { startup: 2, cpuPerRps: 8, cpuBase: 5 });
  c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 8
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec:
${spread}
      containers:
      - name: api
        image: ingest-api:1.0
        readinessProbe: { tcpSocket: { port: 8080 }, periodSeconds: 2 }
        resources: { requests: { cpu: 500m, memory: 256Mi } }
---
apiVersion: v1
kind: Service
metadata: { name: ingest-api }
spec: { selector: { app: ingest-api }, ports: [{ port: 80, targetPort: 8080 }] }`);
  c.run(30);
  const perZone: Record<string, number> = { a: 0, b: 0, c: 0 };
  for (const p of c.pods({ selector: "app=ingest-api" })) perZone[p.node![0]]++;
  c.traffic({ service: "ingest-api", rps: 300 });
  c.run(20);
  c.failNode("a1"); c.failNode("a2");              // zona a to'liq o'chdi (elektr/tarmoq)
  const t0 = c.now;
  c.run(120);
  const w = c.metrics.traffic.filter((r: any) => r.t > t0);
  const minOk = Math.min(...w.map((r: any) => r.ok));
  return { holat: label, "zona a/b/c": `${perZone.a}/${perZone.b}/${perZone.c}`, "eng kam OK rps": Math.round(minOk), "xato req": Math.round(w.reduce((a: number, r: any) => a + r.errors + r.refused, 0)) };
}
const SPREAD = `      topologySpreadConstraints:
      - { maxSkew: 1, topologyKey: topology.kubernetes.io/zone, whenUnsatisfiable: DoNotSchedule, labelSelector: { matchLabels: { app: ingest-api } } }`;
ops.table([run("constraint yo'q", "", "LeastAllocated"), run("zone spread maxSkew 1", SPREAD, "LeastAllocated")]);
```

```text
 holat                 | zona a/b/c | eng kam OK rps | xato req
-----------------------+------------+----------------+----------
 constraint yo'q       | 4/2/2      | 150            | 7500
 zone spread maxSkew 1 | 3/2/3      | 188            | 5625
```

Constraint'siz scheduler 8 pod'ni zonalarga 4/2/2 qilib taqsimladi: zona a o'chganda yarmi yo'qoldi. Spread bilan 3/2/3: zona a o'chganda 3 pod yo'qoladi, 5 qoladi va eng yomon sekundda 188 rps ko'tariladi (150 o'rniga); xato so'rovlar 7500 dan 5625 ga tushdi. Farq katta, lekin ikkalasida ham xato bor: 300 rps uchun 8 pod ham, 5 pod ham yetmaydi, ya'ni **tarqatish sig'imni almashtirmaydi**. Spread yo'qolgan qismni kamaytiradi, lekin qolgan zonalar yukni ko'tara olishi uchun sig'im zaxirasi ham kerak: pastda hisoblaymiz. Bu modelning natijasi: real tizimda replacement pod'lar, readiness va retry xatti-harakati boshqacha.

### Quorum va sig'im hisobi

Endi Raft quorum jadvali, zona yo'qolganda etcd holati va N+1 zona sig'imi (`ops.load.capacity`): hammasi hisob, klasterga tegmaydi.

```ops run
// 1) etcd (Raft): quorum = floor(n/2) + 1; qancha a'zo yo'qolsa ham klaster yozishni davom etadi
const quorum = (n: number) => Math.floor(n / 2) + 1;
ops.table([1, 2, 3, 4, 5, 7].map((n) => ({ "etcd a'zolari": n, quorum: quorum(n), "yo'qolishi mumkin": n - quorum(n), "3 zonada taqsimot": [0, 1, 2].map((z) => Math.floor(n / 3) + (z < n % 3 ? 1 : 0)).join("/") })));
// 2) Bir zona yo'qolganda quorum: har zonadagi a'zolar soni bo'yicha eng yomon holat
for (const n of [3, 5]) {
  const dist = [0, 1, 2].map((z) => Math.floor(n / 3) + (z < n % 3 ? 1 : 0));
  const worst = Math.max(...dist);
  console.log(`${n} a'zo (${dist.join("/")}): eng katta zona yo'qolsa ${n - worst} a'zo qoladi, kerak ${quorum(n)} -> ${n - worst >= quorum(n) ? "quorum saqlanadi" : "QUORUM YO'Q"}`);
}
// 3) Workload sig'imi: 3000 rps, pod 200 rps, 30% zaxira; bitta zona yo'qolsa ham yetishi uchun (ops.load.capacity)
ops.table([1, 2, 3, 4, 5].map((z) => { const c = ops.load.capacity({ peakRps: 3000, perPodRps: 200, zones: z }); return { zonalar: z, "har zonada": c.perZone, "jami pod": c.total, "ortiqcha %": Math.round((100 * (c.total - c.withHeadroom)) / c.withHeadroom) }; }));
```

```text
 etcd a'zolari | quorum | yo'qolishi mumkin | 3 zonada taqsimot
---------------+--------+-------------------+-------------------
 1             | 1      | 0                 | 1/0/0
 2             | 2      | 0                 | 1/1/0
 3             | 2      | 1                 | 1/1/1
 4             | 3      | 1                 | 2/1/1
 5             | 3      | 2                 | 2/2/1
 7             | 4      | 3                 | 3/2/2
3 a'zo (1/1/1): eng katta zona yo'qolsa 2 a'zo qoladi, kerak 2 -> quorum saqlanadi
5 a'zo (2/2/1): eng katta zona yo'qolsa 3 a'zo qoladi, kerak 3 -> quorum saqlanadi
 zonalar | har zonada | jami pod | ortiqcha %
---------+------------+----------+------------
 1       | 22         | 22       | 0
 2       | 22         | 44       | 100
 3       | 11         | 33       | 50
 4       | 8          | 32       | 45
 5       | 6          | 30       | 36
```

Birinchi jadval: 2 a'zo 1 a'zodan yaxshi emas (quorum 2, yo'qolishi mumkin 0), 4 a'zo 3 dan yaxshi emas. Ikkinchi qismi: 3 a'zo 1/1/1 va 5 a'zo 2/2/1 uch zonada istalgan bitta zona yo'qolganda quorum saqlaydi. Uchinchi jadval: bitta zonada (22 pod) zaxira yo'q, ikkita zonada bitta zona tushsa qolgani hammasini ko'tarishi uchun 44 pod (100% ortiqcha), uch zonada 33 (50%), besh zonada 30 (36%). Ya'ni ko'proq zona = arzonroq N+1. Bunday hisob zona tushganda ham `HPA`ning ishlashi (control plane ishlayotgan bo'lsa) va node autoscaling'ni nazarda tutmaydi: bu faqat boshlang'ich sig'im.

### Real k3s: control plane holati va zona label'i

Real klaster bitta node'li k3s, shuning uchun HA emas: control plane va etcd bitta jarayonda. Ammo HA qismlari qanday ko'rinishini ko'rsatish mumkin. API server tayyorligi (`readyz`, faqat etcd va tayyorlik tekshiruvlari):

```bash
kubectl get --raw='/readyz?verbose' | grep -E "^\[\+\](etcd|informer-sync|shutdown)|passed"
kubectl -n kube-system get lease
kubectl get nodes -L topology.kubernetes.io/zone,kubernetes.io/hostname
```

```text
[+]etcd ok
[+]etcd-readiness ok
[+]informer-sync ok
[+]shutdown ok
readyz check passed
NAME                                   HOLDER                                                                      AGE
apiserver-wlv32tlttr4jl3gtroqexyxapa   apiserver-wlv32tlttr4jl3gtroqexyxapa_8b04e56a-93ca-4862-b1ea-0afd891ba2ec   34m
NAME   STATUS   ROLES           AGE    VERSION        ZONE   HOSTNAME
vm     Ready    control-plane   131m   v1.37.3+k3s1          vm
```

`readyz` har komponent uchun alohida satr beradi: load balancer aynan shu endpoint bilan nusxaning tayyorligini aniqlaydi (`[+]etcd ok`: apiserver etcd'ga yetib boryapti). `kube-system`da faqat `apiserver-...` Lease'i ko'rinadi: har apiserver nusxasi o'z identity lease'ini yangilaydi, HA klasterda ularning har bir nusxa uchun bittadan bo'ladi. (Kubeadm klasterida bu yerda `kube-scheduler` va `kube-controller-manager` leader election Lease'lari ham bo'ladi, holder'i hozirgi leader. Bu k3s'da ko'rinmadi.) Oxirgi jadval: node'da zona label'i yo'q, `ZONE` ustuni bo'sh.

Endi shu klasterda zona bo'yicha DoNotSchedule berilgan Deployment (`l75` namespace'ida, 3 replica):

```bash
kubectl -n l75 get deploy ingest-api -o jsonpath='{.spec.template.spec.topologySpreadConstraints}'
kubectl -n l75 get pods
kubectl -n l75 get events --field-selector reason=FailedScheduling | tail -1 | cut -c1-250
```

```text
[{"labelSelector":{"matchLabels":{"app":"ingest-api"}},"maxSkew":1,"topologyKey":"topology.kubernetes.io/zone","whenUnsatisfiable":"DoNotSchedule"}]
NAME                          READY   STATUS    RESTARTS   AGE
ingest-api-57b6fc99fb-6nxhr   0/1     Pending   0          24m
ingest-api-57b6fc99fb-llcgj   0/1     Pending   0          24m
ingest-api-57b6fc99fb-sxsv9   0/1     Pending   0          24m
3m54s       Warning   FailedScheduling   pod/ingest-api-57b6fc99fb-sxsv9   0/1 nodes are available: 1 node(s) didn't match pod topology spread constraints (missing required label). preemption: 0/1 nodes are available: 1 Preemption is not helpful for
```

Hamma pod'lar Pending: node'da `topology.kubernetes.io/zone` label'i yo'q, DoNotSchedule shu sababli uni mos emas deb hisoblaydi (`missing required label`). Bu ham amaliy saboq: DoNotSchedule'ni yoqishdan oldin node'larda `topologyKey` label'lari borligini tekshiring. (Shu namespace'ning avvalgi event'larida `Insufficient cpu` ham bo'lgan: klaster boshqa ishlar bilan band.)

### Mashq: qaysi zonalarga joylanadi

Starter skew'ni hisoblamaydi va global minimum'ni bilmaydi: oddiy "zonada nechta pod bor" bo'yicha hukm chiqaradi.

```ops run
type Spread = { maxSkew: number; minDomains?: number };

// whenUnsatisfiable: DoNotSchedule. Yangi pod qaysi zonalarga joylashishi mumkin?
// counts: zonadagi mos pod'lar soni (pod'siz zona ro'yxatda bo'lmasligi mumkin), zones: barcha mos zonalar.
function allowedZones(counts: Record<string, number>, zones: string[], c: Spread): string[] {
  // TODO: har zona uchun skew = (zonadagi pod'lar + 1) - globalMin; skew <= maxSkew bo'lsa ruxsat.
  //       globalMin: zonalardagi eng kichik son; zonalar soni minDomains dan kam bo'lsa globalMin = 0.
  return zones.filter((z) => (counts[z] ?? 0) + 1 <= c.maxSkew);
}

console.log("2/2/2:", allowedZones({ a: 2, b: 2, c: 2 }, ["a", "b", "c"], { maxSkew: 1 }).join(","));
console.log("3/2/2:", allowedZones({ a: 3, b: 2, c: 2 }, ["a", "b", "c"], { maxSkew: 1 }).join(","));
```

```ops test
const Z = ["a", "b", "c"];
check("2/2/2, maxSkew 1: uchala zona ruxsat", () => allowedZones({ a: 2, b: 2, c: 2 }, Z, { maxSkew: 1 }).join() === "a,b,c");
check("3/2/2, maxSkew 1: faqat b va c", () => allowedZones({ a: 3, b: 2, c: 2 }, Z, { maxSkew: 1 }).join() === "b,c");
check("pod'siz zona global minimum 0 qiladi: {a:1}, maxSkew 1 -> b va c", () =>
  allowedZones({ a: 1 }, Z, { maxSkew: 1 }).join() === "b,c");
check("maxSkew 2: 3/1/1 da a rad etiladi (4 - 1 = 3), b ruxsat (2 - 1 = 1)", () =>
  allowedZones({ a: 3, b: 1, c: 1 }, Z, { maxSkew: 2 }).join() === "b,c");
check("minDomains 3, faqat 2 zona bor: global minimum 0, hech qaysi zona ruxsat emas", () =>
  allowedZones({ a: 1, b: 1 }, ["a", "b"], { maxSkew: 1, minDomains: 3 }).length === 0);
check("zonalar soni minDomains'ga yetsa u ta'sir qilmaydi: 4/4/4 -> hammasi", () =>
  allowedZones({ a: 4, b: 4, c: 4 }, Z, { maxSkew: 1, minDomains: 3 }).join() === "a,b,c");
```

## Qachon qo'llamaslik kerak

- **Bitta zonali klasterda zona spread.** Zonalar bitta bo'lsa, `topologyKey: zone` ma'nosiz; node darajasidagi (`hostname`) spread yetarli.
- **Zona label'i yo'q klasterlarda DoNotSchedule.** Yuqorida ko'rilgandek, hamma pod Pending bo'ladi. Avval label'larni qo'ying yoki `ScheduleAnyway` ishlating.
- **Kichik dev klasterlarda 3+3 control plane va external etcd.** Murakkablik narxi mavjudlikdan katta. Bitta node (k3s) yoki 3 ta stacked control plane yetarli.
- **Juft sonli etcd a'zolari.** 4 yoki 6 a'zo foyda bermaydi: 3 yoki 5 ni ishlating.
- **Bir regiondan tashqarida bitta etcd.** etcd kechikishga sezgir: zonalar orasidagi kechikish qabul qilinadi, regionlar orasi odatda yo'q. Multi-region uchun alohida klasterlar va ularning yuqorisida trafik boshqaruvi ishlatiladi.
- **Stateful servisni faqat Kubernetes spread bilan "himoyalash".** Replikatsiya ilova yoki ma'lumotlar bazasi darajasida bo'lishi kerak: zonaga bog'langan disk (PV) tarqatishni cheklaydi.

## Production'da

1. **Control plane: 3 node, 3 zona, load balancer.** Har zonada bittadan control plane node'i, apiserver oldida load balancer (`readyz` bilan), etcd a'zolari ham shu node'larda (stacked) yoki alohida (external). Control plane node'larida oddiy ish yuklamang (taint).
2. **Worker'lar kamida 3 zonada.** Node group yoki NodePool'lar zonalar bo'yicha, har zonada node'lar soni hisoblangan (N+1 formula), `--balance-similar-node-groups` (73-dars).
3. **Har muhim Deployment uchun ikki constraint.** `hostname` bo'yicha (`ScheduleAnyway` yoki `maxSkew 1`) va `zone` bo'yicha (`maxSkew 1`). Qat'iyligini xavf bilan tanlang: DoNotSchedule tarqalishni kafolatlaydi, lekin zona yetishmasa pod Pending.
4. **PDB + replicas + spread birga.** Spread zonani yo'qotishdan, PDB ixtiyoriy uzilishlardan (76-dars, drain) himoya qiladi. Ikkalasi bir-birini almashtirmaydi.
5. **Sig'imni N+1 zona bo'yicha hisoblang.** Bitta zona tushganda qolganlari yukni ko'tarsin (yuqoridagi `capacity`), HPA'ning `maxReplicas` shunga yetsin (71-dars).
6. **etcd: zaxira nusxa va monitoring.** HA zaxira nusxaning o'rnini bosmaydi: etcd snapshot'ini muntazam oling va tiklashni sinab ko'ring. etcd disk kechikishi va leader o'zgarishlarini kuzating.
7. **Zona o'chishini sinang.** Chaos tajribasida (staging'da) bitta zona node'larini o'chiring va servis, quorum va autoscaling'ni tekshiring. Real klasterda drain qilmasdan, tajriba rejasi va to'xtatish sharti bilan (110-dars, postmortem amaliyoti).
8. **Storage zonasini oldindan rejalashtiring.** Zona-xabardor StorageClass va `volumeBindingMode: WaitForFirstConsumer` (68-69-darslar) pod va diskni bir zonada tutadi.

## Xulosa

- Yuqori mavjudlik failure domain'lar bo'yicha o'ylanadi (node, zona, region): har muhim komponent bitta domain yo'qolishiga chidaydigan qilib tarqatiladi, workload, node, control plane va etcd uchun alohida.
- Control plane HA: apiserver nusxalari active-active load balancer orqasida, scheduler va controller-manager leader election bilan, etcd Raft quorum'i `floor(n/2) + 1` bilan: toq son (3 yoki 5), kamida 3 zona, stacked topologiya kamida uch control plane node'ini talab qiladi.
- Control plane to'xtaganda running pod'lar davom etadi, lekin joylash, HPA, rollout va o'z-o'zini tuzatish to'xtaydi.
- `topologySpreadConstraints` skew = zonadagi pod'lar + 1 - global minimum bilan ishlaydi; DoNotSchedule qat'iy (zona label'i yo'q node'da pod Pending), `minDomains` kam zonada global minimum'ni 0 qiladi. Modelda spread zona o'chganda yo'qotishni 4 dan 3 pod'ga tushirdi.
- Zona yo'qolganda qolganlar yukni ko'tarishi uchun sig'im zaxirasi kerak: 3 zonada har zonada 11 pod (jami 33) 50% ortiqcha, 2 zonada 100%; tarqatish sig'imni almashtirmaydi.
