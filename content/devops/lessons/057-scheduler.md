---
n: 57
slug: scheduler
title: "Scheduler: filtering va scoring, nodeSelector, affinity, taint va toleration"
summary: "kube-scheduler pod'ni qanday tanlaydi: queue, scheduling va binding cycle, filter plugin'lar (NodeResourcesFit, TaintToleration, NodeAffinity, PodTopologySpread, InterPodAffinity) va score plugin'lar (LeastAllocated, BalancedAllocation, ImageLocality) formulalari, normalize qilish, default og'irliklar (3, 2, 1, 2, 2, 1, 1), percentageOfNodesToScore va tenglikni buzish. nodeSelector, node/pod affinity va anti-affinity, taint effect'lari va tolerationSeconds. Laboratoriyada schedulerExplain jadvali qo'lda hisoblanadi, strategiya va og'irliklar o'zgartiriladi; real k3s'da FailedScheduling xabarlari o'qiladi."
duration: 80
sources:
  - id: k8s-scheduler
    note: "Scheduling va binding cycle, filtering va scoring bosqichlari"
  - id: k8s-scheduler-config
    note: "Plugin'lar, extension point'lar, percentageOfNodesToScore va scoringStrategy sozlamalari"
  - id: k8s-assign-pod
    note: "nodeSelector, node affinity, pod affinity va anti-affinity, operator'lar"
  - id: k8s-taints
    note: "Taint effect'lari, toleration operator'lari, tolerationSeconds va avtomatik qo'shiladigan taint'lar"
quiz:
  - q: "Pod `Pending`, hodisada: `0/5 nodes are available: 3 Insufficient memory, 2 node(s) had untolerated taint(s).` Bu xabar scheduler'ning qaysi bosqichida chiqqanini va nimani anglatishini to'g'ri aytadi?"
    options:
      - "Score bosqichida beshta node ball oldi, lekin hech biri yetarli ball to'plamadi"
      - "Filter bosqichida beshala node rad etildi: uchtasida pod'ning memory request'i bo'sh allocatable'dan katta, ikkitasida taint'ni pod toleration qilmaydi. Score umuman ishlamagan"
      - "Uchta node'da xotira haqiqatan tugagan (`free -m` nolga yaqin), ikkitasi NotReady"
      - "Scheduler pod'ni navbatga qo'ydi va keyingi cycle'da node'larni qayta baholaydi, xabar faqat ogohlantirish"
    answer: 1
    explain: "`0/N nodes are available` filter natijasi: feasible node qolmasa score bosqichiga o'tilmaydi. `Insufficient memory` request'lar yig'indisiga asoslangan (haqiqiy ishlatilgan xotira emas). NotReady node boshqa sabab bilan (`node.kubernetes.io/not-ready` taint) ko'rinardi. Pod navbatga qaytadi, lekin xabar aynan filter rad etganini ko'rsatadi."
  - q: "Node'da `spot=true:PreferNoSchedule` taint bor, pod'da toleration yo'q va boshqa node'lar ham mos. Nima bo'ladi?"
    options:
      - "Pod bu node'ga hech qachon tushmaydi, chunki taint rad etadi"
      - "Pod bu node'ga tushadi, lekin bu node'ni evict qiladi"
      - "TaintToleration filter pod'ni rad etadi, score emas"
      - "Filter o'tkazadi; TaintToleration score'i taint'siz node'larga 100, bunisiga kamroq ball beradi va og'irligi 3 bo'lgani uchun odatda boshqa node tanlanadi, lekin boshqa node'lar to'lgan bo'lsa pod shu yerga tushishi mumkin"
    answer: 3
    explain: "`PreferNoSchedule` yumshoq taint: filter bosqichida faqat `NoSchedule` va `NoExecute` hisobga olinadi. `PreferNoSchedule` score plugin'ida kamaytiruvchi omil. Toleration yo'qligi rad etish emas, past ball. Evict qilish faqat `NoExecute` effect'iga tegishli."
  - q: "`scoringStrategy` `MostAllocated` qilindi, lekin 6 replikali Deployment baribir uchta node'ga 2 tadan taqsimlandi. Nega?"
    options:
      - "Default `PodTopologySpread` score'i (og'irlik 2, hostname va zone bo'yicha yumshoq cheklov) 0-100 oraliqda normalize qilinadi va `MostAllocated` ning bir necha ballik farqidan katta ta'sir qiladi"
      - "`MostAllocated` faqat bare Pod'larda ishlaydi, Deployment uchun ReplicaSet controller o'zi taqsimlaydi"
      - "Scheduler strategiyani faqat restart'dan keyin o'qiydi"
      - "`MostAllocated` faqat CPU bo'yicha ishlaydi, shuning uchun xotira farqi hisobga olinmadi"
    answer: 0
    explain: "Deployment pod'larida `topologySpreadConstraints` bo'lmasa, scheduler tizim default'lari (hostname maxSkew 3, zone maxSkew 5, `ScheduleAnyway`) bilan PodTopologySpread score'ini hisoblaydi. U normalize qilingan va og'irligi 2. Laboratoriyada spread og'irligini 0 qilsak pod'lar bitta node'ga yig'iladi. ReplicaSet controller joylashtirishga aralashmaydi, strategiya restart talab qilmaydi (config'da o'zgartirilsa scheduler qayta ishga tushadi, lekin bu sabab emas)."
  - q: "600 MiB image faqat uchta node'dan birida bor. ImageLocality shu node'ga qancha ball beradi va nega bu ball hal qiluvchi emas?"
    options:
      - "100 ball, chunki image node'da bor"
      - "Image hajmi node'lar ulushiga ko'paytiriladi (600 MiB * 1/3 = 200 MiB), 23 MiB va 1000 MiB chegaralari orasida chiziqli masshtablanadi: 18 ball atrofida. Weight 1 va boshqa plugin'lar farqidan kichik"
      - "0 ball, chunki ImageLocality faqat registry bilan ishlaydi"
      - "50 ball, chunki yarmi cache'langan"
    answer: 1
    explain: "`scaledImageScore = size * (NumNodes / totalNodes)`; yig'indi 23 MiB dan 1000 MiB gacha (konteyner soniga ko'paytiriladi) chiziqli 0-100 ga o'tadi. Spread ko'paytmasi 'node heating' ni oldini oladi: hamma pod bitta node'ga tushib qolmasin. Natijada ball kichik."
  - q: "Ikki feasible node. A: Fit 60, BalancedAllocation 70, TaintToleration 100. B: Fit 100, BalancedAllocation 100, TaintToleration 50. Default og'irliklar (Fit 1, Balanced 1, Taint 3). Qaysi node tanlanadi?"
    options:
      - "B, chunki oddiy yig'indi 250 va A ning 230 idan katta"
      - "Tasodifiy, chunki ikkalasi ham feasible"
      - "A: 60 + 70 + 3*100 = 430, B: 100 + 100 + 3*50 = 350"
      - "B, chunki Fit va Balanced ikkalasida ham yaxshiroq"
    answer: 2
    explain: "Jami ball = har plugin normalize qilingan ball * og'irlik yig'indisi. TaintToleration og'irligi 3 bo'lgani uchun A ustun. Tasodif faqat jami teng bo'lganda ishlaydi."
  - q: "Pod'ga `tolerations: [{key: dedicated, value: db, effect: NoSchedule}]` yozildi, `dedicated=db:NoSchedule` taint'li node bor. Pod aynan shu node'ga tushadimi?"
    options:
      - "Ha, toleration pod'ni taint'li node'ga bog'laydi"
      - "Yo'q, scheduler tolerationni e'tiborsiz qoldiradi"
      - "Hech qaerga tushmaydi, chunki toleration node selector o'rnini bosmaydi"
      - "Shart emas: toleration faqat ruxsat beradi. Pod boshqa node'larga ham tushishi mumkin. Aynan shu node'ga tushirish uchun nodeSelector yoki node affinity ham kerak"
    answer: 3
    explain: "Taint node'ni qaytaradi, toleration pod'ga o'tishga ruxsat beradi, lekin jalb qilmaydi. Taint va nodeSelector (yoki affinity) birga dedicated node pool hosil qiladi."
  - q: "Klasterda 1000 node bor, `percentageOfNodesToScore` berilmagan (0). Scheduler bitta pod uchun nechta feasible node topgach qidirishni to'xtatadi?"
    options:
      - "Hammasi (1000), chunki default 100%"
      - "100 ta, minimal chegara"
      - "420 ta: foiz = 50 - 1000/125 = 42, 1000 * 42 / 100"
      - "500 ta, doim yarmi"
    answer: 2
    explain: "Manba kodidagi `numFeasibleNodesToFind`: foiz berilmasa `50 - numAllNodes/125` (kamida 5%), natija kamida 100 node. 1000 node uchun 42% = 420. 100 dan kam node'li klasterda hamma node tekshiriladi."
task:
  title: "Scheduler ballarini qo'lda hisoblash"
  prompt: |
    Scheduler'ning ikki plugin'ini va tanlash qoidasini yozing (barcha sonlar butun, kasr pastga yaxlitlanadi):

    - `leastScore(used, req, cap)` - bitta resurs uchun LeastAllocated: `(cap - (used + req)) * 100 / cap`, pastga yaxlitlab. Pod sig'masa (`used + req > cap`) 0.
    - `fitScore(node, pod)` - CPU va xotira ballarining o'rtachasi (pastga yaxlitlab).
    - `taintScores(counts)` - TaintToleration normalizatsiyasi: `counts[i]` node'dagi toleratsiya qilinmagan `PreferNoSchedule` taint'lar soni. Eng kattasi `max` bo'lsa, ball `100 - floor(count * 100 / max)`; hamma nol bo'lsa hammasiga 100.
    - `pick(nodes, pod)` - avval filter (CPU va xotira sig'ishi), keyin feasible node'lar orasida `fit * 1 + taint * 3` eng katta bo'lganini tanlang (tenglikda nomi alifbo bo'yicha birinchisi). Taint normalizatsiyasi faqat feasible node'lar orasida hisoblanadi. Hech biri mos kelmasa `null`.

    Starter'da `leastScore` pod request'ini hisobga olmaydi, `taintScores` doim 100 qaytaradi va `pick` filtrlamaydi. Testlar qo'lda hisoblangan misollarni va boshqa kirish ma'lumotlarini tekshiradi.
  lang: ts
  starter: |
    type NodeS = { name: string; cpu: number; mem: number; usedCpu: number; usedMem: number; preferNoSchedule: number };
    type PodS = { cpu: number; mem: number };

    // Bitta resurs: LeastAllocated. (cap - (used + req)) * 100 / cap, pastga; sig'masa 0.
    function leastScore(used: number, req: number, cap: number): number {
      // TODO: pod request'ini ham hisobga oling
      return Math.floor(((cap - used) * 100) / cap);
    }

    function fitScore(n: NodeS, p: PodS): number {
      return Math.floor((leastScore(n.usedCpu, p.cpu, n.cpu) + leastScore(n.usedMem, p.mem, n.mem)) / 2);
    }

    // TaintToleration normalizatsiyasi: 100 - floor(count * 100 / max); hamma nol bo'lsa 100.
    function taintScores(counts: number[]): number[] {
      // TODO
      return counts.map(() => 100);
    }

    function pick(nodes: NodeS[], p: PodS): string | null {
      // TODO: filter (CPU va xotira sig'ishi), score (fit * 1 + taint * 3), tenglikda nom bo'yicha
      const ts = taintScores(nodes.map((n) => n.preferNoSchedule));
      let best: { name: string; total: number } | null = null;
      nodes.forEach((n, i) => {
        const total = fitScore(n, p) + 3 * ts[i];
        if (!best || total > best.total) best = { name: n.name, total };
      });
      return best ? (best as { name: string }).name : null;
    }

    const A: NodeS = { name: "node-1", cpu: 4000, mem: 8192, usedCpu: 2000, usedMem: 1024, preferNoSchedule: 0 };
    console.log("fit:", fitScore(A, { cpu: 500, mem: 512 }), "taint:", taintScores([0, 2, 1]).join(","));
  solution: |
    type NodeS = { name: string; cpu: number; mem: number; usedCpu: number; usedMem: number; preferNoSchedule: number };
    type PodS = { cpu: number; mem: number };

    // Bitta resurs: LeastAllocated. (cap - (used + req)) * 100 / cap, pastga; sig'masa 0.
    function leastScore(used: number, req: number, cap: number): number {
      if (used + req > cap) return 0;
      return Math.floor(((cap - (used + req)) * 100) / cap);
    }

    function fitScore(n: NodeS, p: PodS): number {
      return Math.floor((leastScore(n.usedCpu, p.cpu, n.cpu) + leastScore(n.usedMem, p.mem, n.mem)) / 2);
    }

    // TaintToleration normalizatsiyasi: 100 - floor(count * 100 / max); hamma nol bo'lsa 100.
    function taintScores(counts: number[]): number[] {
      const max = Math.max(0, ...counts);
      return counts.map((v) => (max === 0 ? 100 : 100 - Math.floor((v * 100) / max)));
    }

    function pick(nodes: NodeS[], p: PodS): string | null {
      const feasible = nodes.filter((n) => n.usedCpu + p.cpu <= n.cpu && n.usedMem + p.mem <= n.mem);
      if (!feasible.length) return null;
      const ts = taintScores(feasible.map((n) => n.preferNoSchedule));
      let best: { name: string; total: number } | null = null;
      feasible.forEach((n, i) => {
        const total = fitScore(n, p) + 3 * ts[i];
        if (!best || total > best.total || (total === best.total && n.name < best.name)) best = { name: n.name, total };
      });
      return best ? (best as { name: string }).name : null;
    }

    const A: NodeS = { name: "node-1", cpu: 4000, mem: 8192, usedCpu: 2000, usedMem: 1024, preferNoSchedule: 0 };
    console.log("fit:", fitScore(A, { cpu: 500, mem: 512 }), "taint:", taintScores([0, 2, 1]).join(","));
  solutionNotes: |
    - `leastScore` ga pod request'i ham qo'shiladi: scheduler "pod shu node'ga tushsa qancha bo'sh qoladi" degan savolga javob beradi. Yaxlitlash har resurs bo'yicha ham, o'rtachada ham pastga (Go'da butun bo'lish).
    - Filter score'dan oldin ishlaydi, shuning uchun sig'maydigan node'ni score'ga qo'shib ham, taint normalizatsiyasiga ham kiritib bo'lmaydi: normalizatsiya `max` ga bog'liq va faqat feasible node'lar orasida hisoblanadi.
    - TaintToleration "teskari" normalizatsiya: kamroq taint = yuqori ball. `max === 0` holati alohida (nolga bo'lish yo'q, hamma 100).
    - Tenglikda real scheduler tasodifiy tanlaydi; testlar deterministik bo'lishi uchun bu yerda nom bo'yicha tartib olinadi.
  checklist:
    - "`leastScore` pod request'ini qo'shadi va sig'masa 0 qaytaradi"
    - "`taintScores` eng katta songa nisbatan teskari normalizatsiya qiladi, hamma nolda 100"
    - "`pick` avval CPU va xotira bo'yicha filtrlaydi, taint normalizatsiyasi faqat feasible node'lar ustida"
    - "Jami ball `fit * 1 + taint * 3`, tenglikda nom bo'yicha"
---

## Muammo

`ingest-api` uchun yangi Deployment yaratdingiz. `kubectl get pods` da uchta pod `Running`, to'rtinchisi `Pending`. `kubectl describe pod` oxirida bitta qator:

```text
0/3 nodes are available: 1 Insufficient cpu, 2 node(s) had untolerated taint(s).
```

Boshqa kuni teskari muammo: klasterda uchta node bor, `worker` ning oltita replikasi esa bitta node'da, va shu node tushganda ishlov to'xtadi. Yana bir holat: eski node pool'ni bo'shatib, yangisiga o'tmoqchisiz, lekin pod'lar baribir eski node'larga tushayapti.

Hammasining savoli bitta: **scheduler pod uchun node'ni qanday tanlaydi?** Bu ro'yxatdagi sabablar ("Insufficient cpu", taint, selector) filter bosqichida chiqadi, taqsimot esa score bosqichida hal qilinadi. Mexanizmni bilmasdan `nodeSelector` yoki `affinity` yozish tasodifiy tajribaga aylanadi: qaysi qoida pod'ni qattiq rad etishi, qaysi biri faqat ball qo'shishi ma'lum emas. Bu darsda 56-darsdagi `requests` qiymatlari aynan shu yerda ishlatilishini ko'ramiz (56-darsda resurslar, QoS va OOMKilled).

## Asosiy g'oya

### Scheduler nima qiladi

`kube-scheduler` control plane komponenti (44-darsda). U faqat bitta ishni bajaradi: `spec.nodeName` bo'sh pod'larni topib, har biri uchun node tanlaydi va API server'ga `Binding` yozadi. Pod'ni ishga tushirmaydi: uni kubelet o'z node'ida `spec.nodeName` o'zgarganini watch orqali ko'rib ishga tushiradi. Bu 43-darsdagi reconciliation g'oyasining bir ko'rinishi: scheduler holatni emas, node tanlovini boshqaradi. Bizning k3s klasterda scheduler alohida jarayon emas, bitta `k3s server` jarayonining ichida (kubeadm klasterida u alohida static pod). Algoritm bir xil.

Qaror ikki yarmidan iborat:

1. **Filtering** (scheduler filter): pod'ga umuman mos kelmaydigan node'larni chiqarib tashlash (qattiq shartlar).
2. **Scoring** (scheduler score): qolgan (feasible) node'larni ballash va eng yuqorisini tanlash (yumshoq afzalliklar).

Feasible node bo'lmasa pod `Pending` qoladi va `FailedScheduling` hodisasi yoziladi. Faqat bitta feasible node bo'lsa, scoring o'tkazib yuboriladi: manba kodida `len(feasibleNodes) == 1` bo'lsa node to'g'ridan-to'g'ri qaytariladi.

### Scheduling cycle va binding cycle

Scheduler pod'ni **queue**dan oladi. Queue uch qismdan iborat: `activeQ` (tayyor pod'lar, ustuvorlik `priority` bo'yicha tartiblanadi), `backoffQ` va `unschedulablePods`. Joylashtirib bo'lmagan pod `unschedulablePods` ga tushadi va klasterdagi tegishli o'zgarish (yangi node, label o'zgarishi, boshqa pod o'chishi) bo'lganda yoki 5 daqiqalik chegara o'tganda qayta navbatga olinadi. Default'lar manba kodidan: boshlang'ich backoff 1 s, maksimal 10 s, `unschedulablePods`da turish chegarasi 5 daqiqa, parallelizm 16. Pod'ni bog'lash uchun hech narsa kutish shart emas: `kubectl label node` dan keyin Pending pod bir necha soniyada joylashadi (quyida real misol).

Bitta pod uchun ish ikki tsiklda o'tadi:

```mermaid
flowchart LR
  Q["queue: PreEnqueue, QueueSort"] --> PF["PreFilter"]
  PF --> F["Filter (har node uchun)"]
  F -->|"feasible yo'q"| PO["PostFilter: preemption"]
  F -->|"feasible bor"| PS["PreScore"]
  PS --> S["Score + NormalizeScore"]
  S --> R["Reserve"]
  R --> P["Permit"]
  P --> PB["PreBind"]
  PB --> B["Bind (API server)"]
  subgraph SC["scheduling cycle (ketma-ket, bitta pod)"]
    PF
    F
    PO
    PS
    S
    R
  end
  subgraph BC["binding cycle (parallel)"]
    P
    PB
    B
  end
```

Scheduling cycle bir vaqtda faqat bitta pod uchun ishlaydi (shu sababli qaror oldingi pod'lar hisobga olingan holda chiqadi). Reserve bosqichida tanlangan node'dagi resurs "ushlab turiladi" (assume), keyin binding cycle parallel davom etadi: Permit, PreBind (masalan, volume'ni bog'lash), Bind. Binding muvaffaqiyatsiz bo'lsa ushlab turilgan joy qaytariladi va pod navbatga tushadi.

### Filter plugin'lari

Default profildagi filter'lar (manba: `pkg/scheduler/apis/config/v1/default_plugins.go`), har biri bitta savolga javob beradi:

| Plugin | Rad etish sababi (`FailedScheduling` xabari) |
|---|---|
| `NodeName` | `spec.nodeName` boshqa node |
| `NodeUnschedulable` | node cordon qilingan (`node(s) were unschedulable`) |
| `TaintToleration` | `node(s) had untolerated taint(s)` |
| `NodeAffinity` | `node(s) didn't match Pod's node affinity/selector` |
| `NodePorts` | `hostPort` band |
| `NodeResourcesFit` | `Insufficient cpu`, `Insufficient memory`, `Too many pods` |
| `VolumeBinding`, `VolumeZone`, `NodeVolumeLimits` | PVC va PV node'ga mos emas (Tarmoq va storage moduli) |
| `PodTopologySpread` | `maxSkew` buziladi (58-darsda) |
| `InterPodAffinity` | `node(s) didn't match pod affinity rules` yoki `pod anti-affinity rules` |

Muhim: `NodeResourcesFit` **request'larga** qaraydi, haqiqiy ishlatilishga emas. Node'da `top` bo'yicha CPU bo'sh bo'lsa ham, pod'lar request yig'indisi `allocatable` ga yetgan bo'lsa pod sig'maydi. Bu 56-darsdagi "request = scheduler uchun kafolat" g'oyasining davomi.

Xabardagi `0/3 nodes are available:` dan keyingi ro'yxat har node uchun bitta (birinchi rad etgan) sababni sanaydi. Shuning uchun taint va selector bir vaqtda xato bo'lgan node'da ro'yxatda faqat bittasi ko'rinadi.

### Score plugin'lari va og'irliklar

Feasible node'lar score plugin'lardan o'tadi. Har plugin har node'ga 0 dan 100 gacha ball beradi (`MaxNodeScore = 100`). Kerak bo'lsa plugin o'z `NormalizeScore` bosqichida ballarni 0-100 ga keltiradi. So'ng jami ball:

```text
total(node) = sum( weight(plugin) * normalizedScore(plugin, node) )
```

Default og'irliklar `default_plugins.go` dan:

| Plugin | Weight | Nima uchun |
|---|---|---|
| `TaintToleration` | 3 | `PreferNoSchedule` taint'lardan qochish |
| `NodeAffinity` | 2 | `preferredDuringScheduling...` shartlari |
| `NodeResourcesFit` | 1 | bo'sh joy ko'p (yoki kam) node'ni afzal ko'rish (strategiyaga bog'liq) |
| `PodTopologySpread` | 2 | domen bo'yicha tekis taqsimlash |
| `InterPodAffinity` | 2 | `preferred` pod affinity/anti-affinity |
| `NodeResourcesBalancedAllocation` | 1 | CPU va xotira nisbatini muvozanatda ushlash |
| `ImageLocality` | 1 | image allaqachon yuklangan node |

Yana `DynamicResources` (weight 2) ro'yxatda bor, lekin u faqat DRA resurs claim'li pod'lar uchun ball beradi, bu kursda ko'rilmaydi. Hamma node'ga teng og'irlik berilsa ham, taqsimot qarori asosan `TaintToleration`, `PodTopologySpread`, `NodeAffinity` va `InterPodAffinity` bilan boshqariladi, chunki ularning ball kengligi katta (0 yoki 100 atrofida) va og'irligi 2-3.

Tanlash: eng yuqori jami ballli node. Jamlar teng bo'lsa 1.37 manbasida tartib `TotalScore` bo'yicha, tenglikda tasodifiy `Randomizer` qiymati bo'yicha: ya'ni teng node'lar orasida tanlov tasodifiy.

### Selector, affinity, taint

Bu mexanizmlar filter va score plugin'larga kirish qiymatlarini beradi. Qaysi biri qattiq, qaysi biri yumshoq ekanini nomiga qarab ajratish mumkin: `required...` filter, `preferred...` score.

| Mexanizm | Qaerda yoziladi | Filter | Score |
|---|---|---|---|
| `nodeSelector` | `spec.nodeSelector` | ha (label teng bo'lishi shart) | yo'q |
| node affinity (required) | `spec.affinity.nodeAffinity.requiredDuringSchedulingIgnoredDuringExecution` | ha | yo'q |
| node affinity (preferred) | `...preferredDuringSchedulingIgnoredDuringExecution` (weight 1-100) | yo'q | `NodeAffinity` |
| pod affinity / anti-affinity (required) | `spec.affinity.podAffinity` / `podAntiAffinity` | ha (`topologyKey` bo'yicha) | yo'q |
| pod affinity / anti-affinity (preferred) | ... `preferred...` | yo'q | `InterPodAffinity` |
| taint (`NoSchedule`, `NoExecute`) | node `spec.taints` | ha, toleration yo'q bo'lsa | yo'q |
| taint (`PreferNoSchedule`) | node `spec.taints` | yo'q | `TaintToleration` |

`...IgnoredDuringExecution` qo'shimchasi: shart faqat joylashtirish vaqtida tekshiriladi. Keyin node label'i o'zgarsa, ishlayotgan pod ko'chirilmaydi. Taint'ning `NoExecute` effect'i bundan istisno: u allaqachon ishlayotgan pod'larni ham evict qiladi (`tolerationSeconds` bilan kechiktirilishi mumkin).

Node affinity operator'lari: `In`, `NotIn`, `Exists`, `DoesNotExist`, `Gt`, `Lt`. Pod affinity'da `topologyKey` pod'lar "birga" yoki "alohida" bo'lishi kerak bo'lgan domenni belgilaydi: `kubernetes.io/hostname` (bitta node), `topology.kubernetes.io/zone` (zona).

Taint va toleration juftligi teskari tomondan ishlaydi: taint node'ni **himoyalaydi** (pod'larni qaytaradi), toleration pod'ga o'tishga **ruxsat** beradi, lekin jalb qilmaydi. Shuning uchun ajratilgan (dedicated) node pool uchun ikkalasi kerak: node'da `dedicated=db:NoSchedule` taint, pod'da mos toleration va `nodeSelector`. Toleration'da `operator: Equal` (kalit va qiymat teng) yoki `Exists` (faqat kalit) ishlatiladi, `effect` bo'sh bo'lsa hamma effect'larga mos keladi.

Tizim o'zi qo'yadigan taint'lar: node `NotReady` bo'lganda `node.kubernetes.io/not-ready` va `node.kubernetes.io/unreachable` (`NoExecute`), `cordon` da `node.kubernetes.io/unschedulable`, xotira bosimida `node.kubernetes.io/memory-pressure`. Admission `DefaultTolerationSeconds` har pod'ga `not-ready` va `unreachable` uchun `tolerationSeconds: 300` toleration qo'shadi. Shu sababli node uzilganda pod'lar 5 daqiqa kutib keyin evict qilinadi (real chiqish quyida).

## Chuqurroq: plugin formulalari

Quyidagi formulalar `release-1.37` shoxidagi `pkg/scheduler/framework/plugins/...` fayllaridan olingan. Hamma bo'linish butun songa (Go `int64`).

### NodeResourcesFit: LeastAllocated va MostAllocated

Default `scoringStrategy` - `LeastAllocated`, resurslar `cpu` va `memory`, har birining og'irligi 1. Har resurs uchun:

```text
LeastAllocated: (capacity - requested) * 100 / capacity
MostAllocated:  requested * 100 / capacity
node ball = sum(resourceScore * resourceWeight) / sum(resourceWeight)
```

Bu yerda `requested` - node'dagi mavjud pod'lar request'lari **plus joylashtirilayotgan pod'ning request'i**, `capacity` - node'ning `allocatable` qiymati. Bitta nozik joy: score uchun request'i yo'q konteynerga "non-zero" qiymat beriladi, ya'ni 100m CPU va 200Mi xotira (`DefaultMilliCPURequest`, `DefaultMemoryRequest`). Filter esa haqiqiy (nol) request bilan ishlaydi. Shu sababli request'siz pod'lar node'ni score'da "ko'rinmas" qilmaydi.

Qo'lda hisob: `node-1` (4 CPU, 8 GiB), unda 2 CPU va 1 GiB band, yangi pod 500m va 512Mi so'raydi.

- CPU: `(4000 - 2500) * 100 / 4000 = 37` (37.5 pastga)
- xotira: `(8192 - 1536) * 100 / 8192 = 81` (81.25 pastga)
- Fit: `(37 + 81) / 2 = 59`

`MostAllocated` esa bo'sh node'ni emas, to'lgan node'ni afzal ko'radi (bin packing): autoscaler bilan birga ortiqcha node'larni bo'shatish uchun foydali.

### NodeResourcesBalancedAllocation

CPU va xotira ulushlari (`fraction = requested / allocatable`, 1 dan oshmaydi) bir-biriga yaqin bo'lsa node muvozanatli. Ikki resurs uchun `std = |f1 - f2| / 2`, resurs ball `int((1 - std) * 100)`. Plugin pod qo'shishdan **oldingi** va **keyingi** muvozanatni solishtiradi:

```text
score = 50 + (50 + balanceWith - balanceWithout) / 2
```

Muvozanat yaxshilansa ball 100 ga, yomonlashsa 50 ga qarab siljiydi, o'zgarmasa 75 atrofida qoladi. Bu plugin `requested` ni non-zero emas, haqiqiy request bilan hisoblaydi (manbada `useRequested: true`). Yuqoridagi node'da: oldin `fc = 0.5`, `fm = 0.125`, `std = 0.1875`, ball 81; keyin `fc = 0.625`, `fm = 0.1875`, `std = 0.21875`, ball 78; natija `50 + (50 + 78 - 81) / 2 = 73`.

### TaintToleration

Raw ball: node'dagi, pod toleratsiya **qilmaydigan** `PreferNoSchedule` taint'lar soni. Normalizatsiya teskari: `100 - count * 100 / max` (`max` - feasible node'lardagi eng katta son), hamma nol bo'lsa hamma node 100. Weight 3 bo'lgani uchun bitta `PreferNoSchedule` taint ham node'ni 300 ballga orqaga suradi: bu default'dagi eng kuchli yumshoq signal.

### NodeAffinity

Raw ball: pod'ning `preferred` shartlaridan moslarining `weight` yig'indisi. Normalizatsiya: `100 * score / max`. Misol: yagona shart `weight: 80` va faqat bitta node mos kelsa, o'sha node 100, qolganlar 0 ball oladi. Weight (1-100) faqat shartlar orasidagi nisbatni belgilaydi, plugin og'irligi (2) esa umumiy ta'sirni.

### InterPodAffinity

Preferred pod affinity shartlari uchun mos pod'lar `topologyKey` domenida sanaladi: affinity `+weight`, anti-affinity `-weight`. Normalizatsiya min-max: `100 * (score - min) / (max - min)`. Hamma node bir xil bo'lsa 0.

### PodTopologySpread

Pod'da `ScheduleAnyway` cheklovlari bo'lsa (yoki bo'lmasa tizim default'lari: `kubernetes.io/hostname` bo'yicha `maxSkew: 3` va `topology.kubernetes.io/zone` bo'yicha `maxSkew: 5`, ikkalasi ham `ScheduleAnyway`), har cheklov uchun:

```text
raw += matchingPods(domain) * ln(domainCount + 2) + (maxSkew - 1)
normalized = 100 * (max + min - raw) / max
```

Ya'ni pod'lari kam domen yuqori ball oladi. `ln(domainCount + 2)` kichik topologiyalar ta'sirini katta topologiyalar bilan suyultirmaslik uchun. Default cheklovlar faqat pod'ning controller'i (Deployment, ReplicaSet, StatefulSet, Service selector) orqali "o'xshash pod'lar" aniqlanganda ishlaydi. Pod'da o'z `topologySpreadConstraints` bo'lsa defaults ishlatilmaydi. `DoNotSchedule` cheklovlar esa filter bo'lib ishlaydi (58-darsda).

### ImageLocality

Node'da pod image'i bor bo'lsa, raw ball `imageSize * (imageni olgan node'lar soni / jami node'lar)`. Yig'indi `23 MiB` dan `1000 MiB * konteynerlar soni` gacha chiziqli 0-100 ga o'tkaziladi. Spread ko'paytmasi bitta node'ga hamma pod'lar tushib qolishining oldini oladi. 600 MiB image uchta node'dan birida bo'lsa: `200 MiB` -> `(200 - 23) * 100 / 977 = 18`.

### percentageOfNodesToScore

Katta klasterda hamma node'ni baholash qimmat. Scheduler yetarli feasible node topgach qidirishni to'xtatadi:

```text
agar node soni < 100 -> hammasi
foiz = percentageOfNodesToScore (0 bo'lsa: 50 - node_soni / 125, kamida 5)
topiladigan node = node_soni * foiz / 100, lekin kamida 100
```

Ya'ni 5000 node'li klasterda ham scheduler kamida 100 ta, default'da 500 ta feasible node'ni baholaydi. Bu tezlik uchun to'langan narx: eng yaxshi node tekshirilmay qolishi mumkin. Filter node'lardan aylanib o'tishda oldingi pod to'xtagan joydan davom etadi, shuning uchun hamma node'ga navbat yetadi.

## Misol: scheduler laboratoriyada

### schedulerExplain: qo'lda hisobni tekshirish

Uchta node: `node-1` va `node-2` 4 CPU / 8 GiB, `node-3` 8 CPU / 16 GiB. Ikki "yuk" pod'i node'larni turlicha band qilgan, `ingest-api-0` pod'i esa scheduler'ga topshirilgan. `c.schedulerExplain` har node uchun filter natijasini, plugin ballarini va jamini chiqaradi (matnni `kubectl` bilan birga o'zi chop etadi).

```ops run
const c = new ops.k8s.Cluster({ seed: 1, nodes: [
  { name: "node-1", cpu: 4, memory: "8Gi", zone: "a" },
  { name: "node-2", cpu: 4, memory: "8Gi", zone: "b" },
  { name: "node-3", cpu: 8, memory: "16Gi", zone: "c" },
]});
c.apply(`apiVersion: v1
kind: Pod
metadata: { name: load-1 }
spec:
  nodeName: node-1
  containers: [{ name: a, image: nginx:1.27, resources: { requests: { cpu: 2, memory: 1Gi } } }]
---
apiVersion: v1
kind: Pod
metadata: { name: load-2 }
spec:
  nodeName: node-2
  containers: [{ name: a, image: nginx:1.27, resources: { requests: { cpu: 500m, memory: 4Gi } } }]
---
apiVersion: v1
kind: Pod
metadata: { name: ingest-api-0 }
spec:
  containers: [{ name: api, image: ingest-api:1.0, resources: { requests: { cpu: 500m, memory: 512Mi } } }]`);
c.run(10);
c.schedulerExplain("ingest-api-0");
```

```text
pod default/ingest-api-0 (hozir: node-3)
NODE     FILTER   NodeResourcesFit(x1)   NodeResourcesBalancedAllocation(x1)   TaintToleration(x3)   NodeAffinity(x2)   InterPodAffinity(x2)   PodTopologySpread(x2)   ImageLocality(x1)   TOTAL
node-1   ok       59                     73                                    100                   0                  0                      0                       0                   432
node-2   ok       59                     76                                    100                   0                  0                      0                       0                   435
node-3   ok       94                     74                                    100                   0                  0                      0                       0                   468
```

`node-1` uchun `NodeResourcesFit` = 59 va `BalancedAllocation` = 73: bu yuqorida qo'lda hisoblangan qiymatlar. `node-3` da CPU `(8000 - 500) * 100 / 8000 = 93`, xotira `(16384 - 512) * 100 / 16384 = 96`, o'rtacha 94. Barcha node'larda `TaintToleration` = 100 (taint yo'q), shuning uchun u 300 ball qo'shadi, lekin node'lar orasidagi farqni bermaydi. Jami: `node-3` = `94 + 74 + 3 * 100 = 468`. `NodeAffinity`, `InterPodAffinity` va `PodTopologySpread` 0 ball beradi: pod'da shartlar yo'q va uning controller'i yo'q (default spread cheklovlari yoqilmagan), ImageLocality ham 0: image hech qaysi node'da yo'q. Pod `node-3` ga tushadi.

### Strategiya va default spread

Endi oltita bir xil pod: bare Pod'lar sifatida, so'ng Deployment sifatida. Strategiyani `scheduler: { strategy }` bilan almashtiramiz, oxirgi qatorda `PodTopologySpread` og'irligini 0 qilamiz.

```ops run
const nodes = [
  { name: "node-1", cpu: 4, memory: "8Gi", zone: "a" },
  { name: "node-2", cpu: 4, memory: "8Gi", zone: "b" },
  { name: "node-3", cpu: 4, memory: "8Gi", zone: "c" }];
const spec = `containers:
      - name: w
        image: worker:1.0
        resources: { requests: { cpu: 500m, memory: 512Mi } }`;
const POD = (i: number) => `apiVersion: v1
kind: Pod
metadata: { name: job-${i} }
spec:
  ${spec.replace(/\n      /g, "\n  ")}`;
const DEP = `apiVersion: apps/v1
kind: Deployment
metadata: { name: worker }
spec:
  replicas: 6
  selector: { matchLabels: { app: worker } }
  template:
    metadata: { labels: { app: worker } }
    spec:
      ${spec}`;
function run(label: string, scheduler: any, deploy: boolean) {
  const c = new ops.k8s.Cluster({ seed: 3, scheduler, nodes });
  if (deploy) c.apply(DEP); else for (let i = 0; i < 6; i++) { c.apply(POD(i)); c.run(1); }
  c.run(10);
  const per: Record<string, number> = {};
  for (const p of c.pods()) per[p.node!] = (per[p.node!] ?? 0) + 1;
  console.log(label.padEnd(44), JSON.stringify(Object.fromEntries(Object.entries(per).sort())));
}
run("bare pod, LeastAllocated", { strategy: "LeastAllocated" }, false);
run("bare pod, MostAllocated", { strategy: "MostAllocated" }, false);
run("Deployment, MostAllocated", { strategy: "MostAllocated" }, true);
run("Deployment, MostAllocated, spread weight 0", { strategy: "MostAllocated", weights: { PodTopologySpread: 0 } }, true);
```

```text
bare pod, LeastAllocated                     {"node-1":2,"node-2":2,"node-3":2}
bare pod, MostAllocated                      {"node-3":6}
Deployment, MostAllocated                    {"node-1":2,"node-2":2,"node-3":2}
Deployment, MostAllocated, spread weight 0   {"node-1":6}
```

Bare pod'larda strategiya natijani to'liq belgilaydi: `LeastAllocated` 2-2-2 qiladi, `MostAllocated` hammasini bitta node'ga yig'adi (bin packing). Deployment'da esa `MostAllocated` ham 2-2-2 beradi: ReplicaSet pod'lariga default `PodTopologySpread` score'i (weight 2, normalizatsiya 0-100) qo'shiladi va u resurs ballidagi bir necha ballik farqdan ancha katta. Spread og'irligi 0 bo'lganda pod'lar yig'iladi. Xulosa: "scoring strategy" ni o'zgartirganda boshqa plugin'larning ham ta'sirini hisobga oling. Modelda `PodTopologySpread` default cheklovlari uchun ball formulasi manbadagidan farq qilishi mumkin (maxSkew 1 dan katta bo'lsa), shuning uchun bu yerda faqat natijaviy taqsimotga qarang.

### ImageLocality va og'irlik

Image yuklash scheduler qaroriga ta'sir qilishi uchun image node'da bo'lishi kerak. Model `worker:2.0` image'ini (600 MiB) `node-1` da bir marta ishga tushirib o'chiradi: image node'da qoladi. `node-1` yana bir pod bilan band. Ikki holat: default og'irlik va `ImageLocality: 20`.

```ops run
function build(weights?: Record<string, number>) {
  const c = new ops.k8s.Cluster({ seed: 5, scheduler: { weights }, nodes: [
    { name: "node-1", cpu: 4, memory: "8Gi" }, { name: "node-2", cpu: 4, memory: "8Gi" }, { name: "node-3", cpu: 4, memory: "8Gi" }] });
  c.app("worker:2.0", { imageSize: "600Mi", startup: 1 });
  c.apply(`apiVersion: v1
kind: Pod
metadata: { name: warm }
spec:
  nodeName: node-1
  containers: [{ name: w, image: worker:2.0, resources: { requests: { cpu: 1, memory: 1Gi } } }]`);
  c.run(60);
  c.delete("pod", "warm");
  c.run(40);
  c.apply(`apiVersion: v1
kind: Pod
metadata: { name: busy }
spec:
  nodeName: node-1
  containers: [{ name: w, image: nginx:alpine, resources: { requests: { cpu: 1, memory: 1Gi } } }]
---
apiVersion: v1
kind: Pod
metadata: { name: new }
spec:
  containers: [{ name: w, image: worker:2.0, resources: { requests: { cpu: 500m, memory: 512Mi } } }]`);
  c.run(5);
  return c;
}
for (const w of [undefined, { ImageLocality: 20 }]) {
  const c = build(w);
  const t = c.schedulerExplain("new", { quiet: true }).split("\n");
  console.log(`weights: ${JSON.stringify(w ?? "default")} -> new@${c.get("Pod", "new").spec.nodeName}`);
  console.log(["NODE", "NodeResourcesFit", "ImageLocality", "TOTAL"].join("\t"));
  for (const line of t.slice(2)) { const f = line.trim().split(/\s{2,}/); console.log([f[0], f[2], f[f.length - 2], f[f.length - 1]].join("\t")); }
}
```

```text
weights: "default" -> new@node-2
NODE	NodeResourcesFit	ImageLocality	TOTAL
node-1	71	18	462
node-2	90	0	463
node-3	90	0	463
weights: {"ImageLocality":20} -> new@node-1
NODE	NodeResourcesFit	ImageLocality	TOTAL
node-1	71	18	804
node-2	90	0	463
node-3	90	0	463
```

Default'da `node-1` ga `ImageLocality` 18 ball berdi (yuqoridagi `200 MiB` hisobi), lekin `NodeResourcesFit` farqi (71 ga qarshi 90) uni yo'qotdi: jami 462 ga qarshi 463, pod boshqa node'ga ketdi (ikki node'ning 463 balli teng, tanlov tasodifiy). Og'irlik 20 bo'lganda `18 * 20 = 360` ball hammasini o'zgartiradi. Real klasterda image locality ataylab zaif: katta image'ni pull qilish kechikishi sekundlar bilan o'lchanadi, lekin hamma pod'larni bitta node'ga yig'ish xavfli.

### Filter xabarlari va yumshoq taint

Uchta node: `node-1` da `dedicated=db:NoSchedule`, `node-2` da `spot=true:PreferNoSchedule`, label'lar `disk=ssd` (1, 2) va `disk=hdd` (3). Uch pod: `ssd-pod` (selector `disk=ssd`), `nvme-pod` (`disk=nvme`, hech qaysi node'da yo'q), `flexible` (`disk=hdd` ga 80 weight'li preferred affinity).

```ops run
const c = new ops.k8s.Cluster({ seed: 2, nodes: [
  { name: "node-1", cpu: 4, memory: "8Gi", labels: { disk: "ssd" } },
  { name: "node-2", cpu: 4, memory: "8Gi", labels: { disk: "ssd" } },
  { name: "node-3", cpu: 4, memory: "8Gi", labels: { disk: "hdd" } }] });
c.taint("node-1", "dedicated=db:NoSchedule");
c.taint("node-2", "spot=true:PreferNoSchedule");
c.apply(`apiVersion: v1
kind: Pod
metadata: { name: ssd-pod }
spec:
  nodeSelector: { disk: ssd }
  containers: [{ name: w, image: nginx:alpine, resources: { requests: { cpu: 500m } } }]
---
apiVersion: v1
kind: Pod
metadata: { name: nvme-pod }
spec:
  nodeSelector: { disk: nvme }
  containers: [{ name: w, image: nginx:alpine }]
---
apiVersion: v1
kind: Pod
metadata: { name: flexible }
spec:
  affinity:
    nodeAffinity:
      preferredDuringSchedulingIgnoredDuringExecution:
      - weight: 80
        preference: { matchExpressions: [{ key: disk, operator: In, values: [hdd] }] }
  containers: [{ name: w, image: nginx:alpine, resources: { requests: { cpu: 500m } } }]`);
c.run(5);
c.kubectl("get pods -o wide");
console.log(c.events({ reason: "FailedScheduling", object: "pod/nvme-pod" })[0].message);
const cut = (s: string) => s.split("\n").map((l) => l.split(/\s{2,}/)).map((f) => [f[0], f[1], f[2], f[4], f[5], f[f.length - 1]].join(" | ")).join("\n");
console.log(cut(c.schedulerExplain("flexible", { quiet: true }).split("\n").slice(1).join("\n")));
```

```text
NAME       READY   STATUS              RESTARTS   AGE   IP          NODE     NOMINATED NODE   READINESS GATES
flexible   0/1     ContainerCreating   0          5s    10.42.2.2   node-3   <none>           <none>
nvme-pod   0/1     Pending             0          5s    <none>      <none>   <none>           <none>
ssd-pod    0/1     ContainerCreating   0          5s    10.42.1.2   node-2   <none>           <none>
0/3 nodes are available: 1 node(s) had untolerated taint(s), 2 node(s) didn't match Pod's node affinity/selector. preemption: 0/3 nodes are available: 3 Preemption is not helpful for scheduling.
NODE | FILTER | NodeResourcesFit(x1) | TaintToleration(x3) | NodeAffinity(x2) | TOTAL
node-1 | node(s) had untolerated taint(s) | - | - | - | -
node-2 | ok | 85 | 0 | 0 | 157
node-3 | ok | 92 | 100 | 100 | 663
```

`nvme-pod` hech qaerga tushmadi: `node-1` ni taint, qolgan ikkitasini selector rad etdi (xabarda har node bir marta sanaladi, taint selector'dan oldin tekshiriladi). `ssd-pod` da selector `node-3` ni, taint `node-1` ni rad etdi, yagona feasible `node-2` qoldi, shuning uchun scoring o'tkazilmay `node-2` tanlandi. `flexible` da `node-3` NodeAffinity'dan 100 ball (`80 * 100 / 80`) va TaintToleration'dan 100 oldi, `node-2` esa `spot` taint tufayli TaintToleration'da 0 ball va jami 157 ga qarshi 663 bilan yutqazdi. Taqsimotni belgilaganlar: weight 3 va weight 2 bo'lgan yumshoq signallar, resurs ballari (85-92) emas.

### percentageOfNodesToScore hisobi

Manba kodidagi `numFeasibleNodesToFind` funksiyasini TypeScript'da qayta yozamiz va turli klaster hajmlari uchun jadval chiqaramiz.

```ops run
// pkg/scheduler/schedule_one.go: numFeasibleNodesToFind (percentageOfNodesToScore = 0 holati)
function feasibleToFind(n: number, pct = 0): number {
  if (n < 100) return n;
  let p = pct;
  if (p === 0) { p = 50 - Math.floor(n / 125); if (p < 5) p = 5; }
  const found = Math.floor((n * p) / 100);
  return found < 100 ? 100 : found;
}
ops.table([50, 100, 500, 1000, 5000, 10000].map((n) => ({ node: n, "foiz": n < 100 ? 100 : Math.max(5, 50 - Math.floor(n / 125)), "baholanadi": feasibleToFind(n) })));
```

```text
 node  | foiz | baholanadi
-------+------+------------
 50    | 100  | 50
 100   | 50   | 100
 500   | 46   | 230
 1000  | 42   | 420
 5000  | 10   | 500
 10000 | 5    | 500
```

Jadvaldan ko'rinadiki, 100 node'da ham 50% emas, minimal chegara (100) ishlaydi, ya'ni hamma node baholanadi. 500 node'da 230 ta, 5000 node'da foiz 10 ga tushadi va 500 ta node baholanadi, 10000 node'da esa 5% chegarasi.

### Mashq: scheduler ballarini qo'lda hisoblash

Yuqoridagi formulalarni o'zingiz yozing: LeastAllocated, taint normalizatsiyasi va filter hamda score'ni birlashtiruvchi `pick`. Starter request'ni hisobga olmaydi, taint'ni e'tiborsiz qoldiradi va filtrlamaydi.

```ops run
type NodeS = { name: string; cpu: number; mem: number; usedCpu: number; usedMem: number; preferNoSchedule: number };
type PodS = { cpu: number; mem: number };

// Bitta resurs: LeastAllocated. (cap - (used + req)) * 100 / cap, pastga; sig'masa 0.
function leastScore(used: number, req: number, cap: number): number {
  // TODO: pod request'ini ham hisobga oling
  return Math.floor(((cap - used) * 100) / cap);
}

function fitScore(n: NodeS, p: PodS): number {
  return Math.floor((leastScore(n.usedCpu, p.cpu, n.cpu) + leastScore(n.usedMem, p.mem, n.mem)) / 2);
}

// TaintToleration normalizatsiyasi: 100 - floor(count * 100 / max); hamma nol bo'lsa 100.
function taintScores(counts: number[]): number[] {
  // TODO
  return counts.map(() => 100);
}

function pick(nodes: NodeS[], p: PodS): string | null {
  // TODO: filter (CPU va xotira sig'ishi), score (fit * 1 + taint * 3), tenglikda nom bo'yicha
  const ts = taintScores(nodes.map((n) => n.preferNoSchedule));
  let best: { name: string; total: number } | null = null;
  nodes.forEach((n, i) => {
    const total = fitScore(n, p) + 3 * ts[i];
    if (!best || total > best.total) best = { name: n.name, total };
  });
  return best ? (best as { name: string }).name : null;
}

const A: NodeS = { name: "node-1", cpu: 4000, mem: 8192, usedCpu: 2000, usedMem: 1024, preferNoSchedule: 0 };
console.log("fit:", fitScore(A, { cpu: 500, mem: 512 }), "taint:", taintScores([0, 2, 1]).join(","));
```

```ops test
const nA: NodeS = { name: "A", cpu: 4000, mem: 8192, usedCpu: 2000, usedMem: 1024, preferNoSchedule: 0 };
const nB: NodeS = { name: "B", cpu: 4000, mem: 8192, usedCpu: 500, usedMem: 4096, preferNoSchedule: 0 };
const nC: NodeS = { name: "C", cpu: 8000, mem: 16384, usedCpu: 0, usedMem: 0, preferNoSchedule: 0 };
const pod = { cpu: 500, mem: 512 };
check("LeastAllocated: 2000 band + 500 so'rov, 4000 sig'im -> 37", () => leastScore(2000, 500, 4000) === 37);
check("sig'maydigan resurs 0 ball", () => leastScore(3800, 500, 4000) === 0);
check("fitScore: CPU 37 va xotira 81 -> 59", () => fitScore(nA, pod) === 59);
check("taintScores [0,2,1] -> [100,0,50]", () => JSON.stringify(taintScores([0, 2, 1])) === "[100,0,50]");
check("taintScores hamma nol -> hamma 100", () => JSON.stringify(taintScores([0, 0])) === "[100,100]");
check("pick: eng bo'sh node tanlanadi", () => pick([nA, nB, nC], pod) === "C");
check("pick: taint fit farqidan kuchli (weight 3)", () => {
  const X: NodeS = { name: "X", cpu: 4000, mem: 8192, usedCpu: 3000, usedMem: 4096, preferNoSchedule: 0 };
  const Y: NodeS = { name: "Y", cpu: 8000, mem: 16384, usedCpu: 0, usedMem: 0, preferNoSchedule: 1 };
  return pick([Y, X], pod) === "X";
});
check("pick: sig'maydigan node chiqariladi, hech biri sig'masa null", () => {
  const full: NodeS = { name: "full", cpu: 1000, mem: 1024, usedCpu: 900, usedMem: 100, preferNoSchedule: 0 };
  return pick([full, nA], pod) === "A" && pick([full], pod) === null;
});
```

## Misol: real klasterda (k3s 1.37)

Endi xuddi shu xabarlarni haqiqiy scheduler'dan olamiz (namespace `l57`). Node bitta (`vm`), shuning uchun taqsimotni emas, filter xabarlarini ko'ramiz. To'rt pod: `oddiy` (oddiy), `sel-yoq` (mavjud bo'lmagan label'ni so'raydi), `katta` (6 CPU, node'da 4 CPU), `anti` va `anti2` (bir xil label, `podAntiAffinity` `hostname` bo'yicha).

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
kubectl get pods -n l57 -o wide
kubectl get events -n l57 --field-selector reason=FailedScheduling
```

```text
NAME      READY   STATUS    RESTARTS   AGE     IP            NODE     NOMINATED NODE   READINESS GATES
anti      1/1     Running   0          6m20s   10.42.0.189   vm       <none>           <none>
anti2     0/1     Pending   0          6m5s    <none>        <none>   <none>           <none>
katta     0/1     Pending   0          6m20s   <none>        <none>   <none>           <none>
oddiy     1/1     Running   0          6m20s   10.42.0.188   vm       <none>           <none>
sel-yoq   0/1     Pending   0          6m      <none>        <none>   <none>           <none>
LAST SEEN   TYPE      REASON             OBJECT        MESSAGE
6m4s        Warning   FailedScheduling   pod/anti2     0/1 nodes are available: 1 node(s) didn't match pod anti-affinity rules. preemption: 0/1 nodes are available: 1 No preemption victims found for incoming pod.
6m19s       Warning   FailedScheduling   pod/katta     0/1 nodes are available: 1 Insufficient cpu. preemption: 0/1 nodes are available: 1 Preemption is not helpful for scheduling.
6m19s       Warning   FailedScheduling   pod/sel-yoq   0/1 nodes are available: 1 node(s) didn't match Pod's node affinity/selector. preemption: 0/1 nodes are available: 1 Preemption is not helpful for scheduling.
```

(`sel-yoq` qatori bu yerda pod'ning Pending vaqtidagi holati; hodisalar ro'yxati qisqartirildi, takroriy qatorlar olib tashlandi.) Uchta xabarning ikki qismi bor. Birinchisi filter natijasi. Ikkinchisi (`preemption: ...`) PostFilter bosqichi: scheduler yuqori ustuvorlikli pod uchun past ustuvorlikli pod'ni chiqarib joy ochish mumkinligini tekshirgan (58-darsda). Selector va resurs xatolarida "Preemption is not helpful" deyilgan: pod'ni o'chirsangiz ham node label'i paydo bo'lmaydi va 6 CPU baribir 4 CPU'ga sig'maydi. Anti-affinity xatosida esa boshqa pod'ni chiqarish nazariy jihatdan yordam berishi mumkin, shuning uchun "No preemption victims found": chiqariladigan past ustuvorlikli pod topilmadi (hammasi default prioritet 0 da).

`katta` aynan 56-darsdagi mavzu: u so'ragan 6 CPU node'ning `allocatable` qiymati (4 CPU) dan katta. `Insufficient cpu` ko'rsangiz `kubectl describe node` dagi `Allocated resources` bo'limiga qarang: unda request'lar yig'indisi ko'rinadi, haqiqiy ishlatish emas.

Endi `sel-yoq` pod'iga mos label'ni node'ga qo'yamiz. Bu Pending pod'ni qayta navbatga oladigan klaster hodisasi. Pod'ni qayta yaratib, label'dan keyin necha soniyada joylashishini ko'ramiz:

```bash
kubectl get pod sel-yoq -n l57
kubectl label node vm l57-disk=ssd
sleep 5
kubectl get pod sel-yoq -n l57
kubectl get events -n l57 --field-selector involvedObject.name=sel-yoq,reason=Scheduled
kubectl label node vm l57-disk-
```

```text
NAME      READY   STATUS    RESTARTS   AGE
sel-yoq   0/1     Pending   0          3s
node/vm labeled
NAME      READY   STATUS    RESTARTS   AGE
sel-yoq   1/1     Running   0          8s
LAST SEEN   TYPE     REASON      OBJECT        MESSAGE
5s          Normal   Scheduled   pod/sel-yoq   Successfully assigned l57/sel-yoq to vm
node/vm unlabeled
```

Label qo'yilgandan keyin pod 5 soniya ichida `Running` bo'ldi va `Scheduled` hodisasi yozildi (eski, o'chirilgan pod nusxasining hodisasi ro'yxatdan olib tashlandi). Scheduler Pending pod'ni doimiy so'ramaydi: node label'i o'zgarishi pod'ni `unschedulablePods` dan navbatga qaytaradi.

Avtomatik toleration'lar ham real:

```bash
kubectl get pod oddiy -n l57 -o jsonpath='{.spec.tolerations}{"\n"}{.spec.schedulerName}{"\n"}'
```

```text
[{"effect":"NoExecute","key":"node.kubernetes.io/not-ready","operator":"Exists","tolerationSeconds":300},{"effect":"NoExecute","key":"node.kubernetes.io/unreachable","operator":"Exists","tolerationSeconds":300}]
default-scheduler
```

Hech qanday toleration yozmagan pod'da ikkita `NoExecute` toleration paydo bo'ldi (`tolerationSeconds: 300`): node uzilsa pod 5 daqiqa kutib evict bo'ladi. Ishlashi kerak bo'lgan tezroq failover uchun bu qiymatni pod spec'ida kamaytirish mumkin. `schedulerName` default `default-scheduler`: bir klasterda bir nechta scheduler profili bo'lishi mumkin, har pod `spec.schedulerName` bilan o'zinikini tanlaydi.

## Qachon qo'llamaslik kerak

- **Hamma narsaga `nodeSelector`.** Har qattiq shart feasible node'lar sonini kamaytiradi va node tushganda pod'ning boshqa joyga o'tish imkonini yo'qotadi. Faqat haqiqiy talab (GPU, SSD, zona) bo'lsa qo'ying. Afzallik bo'lsa `preferred` affinity ishlating.
- **Required pod anti-affinity katta klasterda.** `requiredDuringScheduling` pod anti-affinity har node uchun mavjud pod'larni qayta ko'rib chiqishni talab qiladi va ko'p node/pod'da scheduler'ni sekinlashtiradi. Replikalarni node va zona bo'yicha taqsimlashning zamonaviy yo'li `topologySpreadConstraints` (58-dars).
- **Toleration va taint'ni bir-birining o'rniga o'ylash.** Toleration jalb qilmaydi. `operator: Exists` va bo'sh kalit hamma taint'ga toleration beradi: bu dedicated node'larni ochib yuboradi. DaemonSet'lar shu sababli tizimli toleration oladi (60-darsda).
- **`nodeName` ni qo'lda yozish.** Scheduler'ni chetlab o'tadi: resurs, taint va affinity tekshirilmaydi, node tushsa pod qaytib kelmaydi. Faqat tajribada.
- **Ball formulasini o'zgartirib mo'jiza kutish.** Strategiya yoki og'irlik tuning'i klaster ko'lami va pod soni oshganda ma'noli. Kichik klasterda `requests` to'g'ri qo'yilmagan bo'lsa (56-dars), hech qanday plugin sozlamasi yordam bermaydi.
- **`percentageOfNodesToScore` ni ko'tarish.** 1000 dan kam node'da sezilarli foyda yo'q, katta klasterda esa scheduler throughput'ini kamaytiradi.

## Production'da

- **Pending pod'ni o'qish tartibi**: `kubectl describe pod` oxiridagi `FailedScheduling` xabari. `0/N` dan keyingi har ro'yxat bandi bitta sabab. `Insufficient cpu` bo'lsa node'larning `Allocated resources` qismi, taint bo'lsa `kubectl describe node | grep Taints`, selector bo'lsa `kubectl get nodes --show-labels`.
- **Scheduler metrikalari** (scheduler `/metrics` endpoint'i, Prometheus bilan: Observability moduli): `scheduler_pending_pods` (queue turlari bo'yicha), `scheduler_schedule_attempts_total` (natija bo'yicha: scheduled, unschedulable, error), `scheduler_scheduling_attempt_duration_seconds` va `scheduler_pod_scheduling_sli_duration_seconds`. `unschedulable` ning doimiy o'sishi va kutayotgan pod'lar soni signal.
- **Request'larni to'g'ri qo'ying** (56-dars): scheduler ular bo'yicha ishlaydi. Katta request node'larni bekorga band qiladi, kichigi node'ni haddan oshiradi.
- **Dedicated pool**: taint + toleration + `nodeSelector` (yoki required node affinity) uchtasi birga. Bittasi yetishmasa, pod yo o'tmaydi, yo boshqa node'larni egallaydi.
- **Qaror izohlash**: bu darsdagi `schedulerExplain` modelning o'quv vositasi. Real klasterda scheduler `-v=10` log'ida har plugin ballini yozadi, lekin u juda shovqinli va faqat tahlil uchun vaqtincha yoqiladi.
- **Checklist**: har servisda `requests`; zonalar bo'yicha taqsimlash uchun `topologySpreadConstraints`; bir xil label'li ma'lumotlar bazasi replikalari uchun anti-affinity; maxsus node'larga taint; `PreferNoSchedule` faqat spot kabi "bo'lsa yaxshi" holatda.

## Xulosa

- Scheduler ikki qadamda ishlaydi: filter (qattiq, `FailedScheduling` xabari shu yerdan) va score (yumshoq, jami = og'irlik * normalize ball). Faqat bitta feasible node bo'lsa score o'tkazilmaydi.
- Qaror `requests` ga asoslanadi: `NodeResourcesFit` haqiqiy ishlatishni ko'rmaydi. Default strategiya `LeastAllocated`, `MostAllocated` esa bin packing beradi.
- Default og'irliklar: `TaintToleration` 3, `NodeAffinity` 2, `PodTopologySpread` 2, `InterPodAffinity` 2, qolgan uchtasi 1. Shuning uchun taqsimlashni resurs ballari emas, spread va taint boshqaradi.
- `required...` filter, `preferred...` score; `...IgnoredDuringExecution` ishlayotgan pod'ni ko'chirmaydi. Taint himoyalaydi, toleration ruxsat beradi lekin jalb qilmaydi.
- Katta klasterda scheduler hamma node'ni tekshirmaydi: `50 - n/125` foiz, kamida 5% va 100 node.
- Pending pod'ni tekshirish: `describe pod` xabari, `describe node` dagi allocated resources, taint va label'lar.
