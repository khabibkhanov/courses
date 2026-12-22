---
n: 73
slug: node-autoscaling
title: "Cluster Autoscaler va Karpenter: node qo'shish va bin packing"
summary: "HPA pod soni oshirdi, lekin node'lar yetmadi: pod'lar Pending. Node autoscaling ikki ish qiladi: provisioning (Pending pod'larga node qo'shish) va consolidation (kam ishlatiladigan node'larni olib tashlash). Cluster Autoscaler node group'lar bilan ishlaydi (scan-interval 10 s, utilization 0.5, unneeded 10 daqiqa, expander, scale-down'ga to'sqinlik qiladigan pod'lar); Karpenter node group'siz, pod'larga qarab instance tanlaydi va bin packing qiladi (NodePool, consolidationPolicy, budgets). Real k3s'da: Insufficient cpu bilan Pending pod'lar. Laboratoriyada Cluster Autoscaler sikli modeli, bin packing taqqoslash va scale-down mashqi."
duration: 65
sources:
  - id: cluster-autoscaler
    note: "FAQ: scale-up (Pending pod simulyatsiyasi, expander'lar), scale-down (utilization, unneeded time, to'sqinlik qiluvchi pod'lar), asosiy bayroqlar va default'lar"
  - id: karpenter
    note: "NodePool (requirements, limits, weight, disruption: consolidationPolicy, consolidateAfter, budgets, expireAfter), NodeClaim, batching va consolidation"
  - id: k8s-node-autoscaling
    note: "Provisioning va consolidation tushunchalari, scheduling constraint'lar va request'larga asoslangan qaror, HPA bilan birga ishlatish"
quiz:
  - q: "Cluster Autoscaler node qo'shish qarorini nimaga qarab qiladi?"
    options:
      - "Node'lardagi haqiqiy CPU sarfi 80% dan oshib ketganiga qarab"
      - "Node'dagi pod'lar soni `maxPods` chegarasiga yetganiga qarab"
      - "Pending pod yangi node qo'shilsa unga joylasha olishiga qarab qiladi"
      - "HPA `maxReplicas`ga yetib, yuk hali yuqoriligiga qarab"
    answer: 2
    explain: "Autoscaler Pending va Unschedulable pod'larni kuzatadi va node group'dagi shablon node'ga qo'yib simulyatsiya qiladi: shunda pod joylashsa, node qo'shadi. Haqiqiy CPU sarfi yoki HPA holati trigger emas. Pod joylashtirishga to'sqinlik qiladigan boshqa sabab (nodeSelector, taint) ham shablon node bilan tekshiriladi."
  - q: "Node'ning request'lar bo'yicha yuklanishi 30%, lekin pod'lar haqiqatda node'ning CPU'sini 90% ishlatyapti. Cluster Autoscaler scale-down'da qaysi sonni ishlatadi?"
    options:
      - "Haqiqiy CPU sarfini (90%), shuning uchun node olib tashlanmaydi"
      - "Request / allocatable nisbatini (30%): node nomzod bo'ladi"
      - "Limit'lar yig'indisi / allocatable nisbatini hisobga oladi"
      - "Pod'lar soni / `maxPods` nisbatini yuklanish deb oladi"
    answer: 1
    explain: "Cluster Autoscaler utilization'ni request'lar yig'indisi / allocatable deb hisoblaydi va haqiqiy sarfni ko'rmaydi. Shuning uchun request'lar kam qo'yilgan va haqiqiy yuk yuqori bo'lsa, node 'kam ishlatilgan' ko'rinadi va pod'lar boshqa node'larga ko'chirilishi mumkin. Request'larning to'g'riligi (72-dars) bu qaror uchun ham muhim."
  - q: "Node'ning request utilization'i 40%, uning pod'lari boshqa node'larga sig'adi va hech narsa to'sqinlik qilmaydi. Default'larda Cluster Autoscaler uni qachon olib tashlaydi?"
    options:
      - "Darhol: 40% default 50% chegaradan past bo'lishi bilan"
      - "Keyingi 10 soniyalik skanerlash siklida, kutish oynasisiz"
      - "1 daqiqadan keyin: bu default `scale-down-unneeded-time`"
      - "10 daqiqa keraksiz turib, scale-up kutishi ham o'tsa"
    answer: 3
    explain: "Scale-down ataylab sekin: node avval 'keraksiz' deb belgilanadi va 10 daqiqa shunday turishi kerak, scale-up'dan keyin esa yana 10 daqiqa scale-down baholanmaydi. Maqsad ishning tebranishidan va yangi qo'shilgan node'ni zudlik bilan olib tashlashdan saqlanish. Laboratoriya modelida birinchi scale-down yuk tushgandan 10 daqiqadan ko'proq keyin bo'ldi."
  - q: "Quyidagilardan qaysi biri Cluster Autoscaler'ning node'ni olib tashlashiga to'sqinlik qiladi?"
    options:
      - "Node'da controller'siz, bevosita yaratilgan pod ishlab turibdi"
      - "Node'da DaemonSet pod'i bor va uni boshqa node'ga ko'chirib bo'lmaydi"
      - "Node'da replikasi ko'p, PDB'siz oddiy Deployment pod'i ishlab turibdi"
      - "Node 10 daqiqadan uzoq ishlagan va endi doimiy deb hisoblanadi"
    answer: 0
    explain: "Controller'siz pod (yoki local storage, `safe-to-evict: false` annotatsiyasi, cheklovchi PDB, boshqa node'ga sig'maydigan pod) node'ni ushlab turadi, chunki evict qilingan pod qaytib yaratilmaydi. DaemonSet pod'lari ko'chirilmaydi va to'sqinlik qilmaydi, oddiy Deployment pod'lari esa boshqa node'larga ko'chadi."
  - q: "Karpenter va Cluster Autoscaler'ning asosiy farqi nimada?"
    options:
      - "Karpenter yangi node'lar qo'shadi, lekin ortiqchalarini o'zi olib tashlamaydi"
      - "Karpenter spot instance'lar uchun yaratilgan va on-demand node ochmaydi"
      - "Autoscaler node group'ni o'zgartiradi, Karpenter instance yaratadi"
      - "Karpenter pod request'lariga emas, ularning haqiqiy CPU sarfiga qarab ishlaydi"
    answer: 2
    explain: "Karpenter NodePool'dagi cheklovlar (requirements) ichida pod'lar to'plamiga mos instance turini tanlaydi va NodeClaim orqali launch qiladi, shuningdek consolidation bilan node'larni almashtiradi yoki olib tashlaydi. Cluster Autoscaler esa oldindan belgilangan node group'ni kattalashtiradi. Ikkalasi ham pod'larning request'lariga qaraydi, haqiqiy sarfga emas."
  - q: "NodePool'da `disruption.budgets` berilmagan (default `nodes: \"10%\"`). 10 ta node bor. Bir vaqtda nechta node ixtiyoriy (voluntary) disruption'ga uchraydi?"
    options:
      - "Hammasi: budget faqat drift uchun"
      - "Ko'pi bilan 1 ta"
      - "Ko'pi bilan 3 ta"
      - "Hech qaysisi: default budget 0"
    answer: 1
    explain: "Default budget NodePool'dagi node'larning 10% ini bir vaqtda disruption'ga ruxsat beradi: 10 node uchun 1 ta. Bu consolidation, drift va expiration kabi ixtiyoriy sabablar uchun. Shuning uchun katta NodePool'da consolidation to'lqinlarida klaster birdan yarmini yo'qotmaydi."
  - q: "HPA scale-up qilganda yangi pod'lar node qo'shilishini 2-3 daqiqa kutib Pending turadi va birinchi to'lqin so'rovlari xato oladi. Qaysi usul bu kechikishni kamaytiradi?"
    options:
      - "Cluster Autoscaler'ning scan-interval qiymatini 1 soatga oshirish: u node'larni oldindan yig'adi"
      - "scale-down-utilization-threshold'ni 0 ga tushirish: node'lar tezroq qo'shila boshlaydi"
      - "Pod'larning request'ini nolga tushirish: scheduler ularni node kutmasdan joylab yuboraveradi"
      - "Past priority'li 'pause' pod'lar bilan oldindan sig'im band qilish (overprovisioning)"
    answer: 3
    explain: "Overprovisioning Cluster Autoscaler FAQ'dagi usul: bo'sh joy pause pod'lar bilan band, haqiqiy pod kelganda ularni siqib chiqaradi va darhol ishga tushadi, siqilgan pod'lar esa Pending bo'lib node qo'shilishini boshlaydi. Scan interval'ni oshirish yoki threshold'ni nolga tushirish kechikishni kamaytirmaydi, nol request esa scheduler'ni chalg'itadi."
task:
  title: "Node'ni olib tashlash mumkinmi?"
  prompt: |
    `canRemove(node, others, threshold = 0.5)` funksiyasini yozing: Cluster Autoscaler scale-down mantig'ining soddalashtirilgan varianti. Natija `{ ok, reason }`.

    1. Node utilization'i (barcha pod'lar request'i yig'indisi / `cap`) `threshold` dan kichik bo'lmasa: `reason: "util-high"`.
    2. DaemonSet bo'lmagan pod'lardan biri node'ni ushlab tursa: `reason: "blocked:<pod nomi>"`. Pod to'sqinlik qiladi, agar: `blockedByPdb`, yoki `safeToEvict === false`, yoki (`safeToEvict !== true` va (controller'i yo'q yoki `localStorage`)).
    3. Ko'chiriladigan pod'lar (katta CPU'dan boshlab) `others` node'larning bo'sh joyiga sig'masa: `reason: "no-fit"`.
    4. Hammasi o'tsa `{ ok: true, reason: "ok" }`.

    Starter faqat utilization'ni tekshiradi.
  lang: ts
  starter: |
    type Pod = { name: string; cpu: number; controller?: boolean; daemonSet?: boolean; localStorage?: boolean; safeToEvict?: boolean; blockedByPdb?: boolean };
    type Node = { name: string; cap: number; pods: Pod[] };            // cap va cpu: millicore
    type Verdict = { ok: boolean; reason: string };

    // Cluster Autoscaler: node'ni olib tashlasa bo'ladimi? (scale-down-utilization-threshold = 0.5)
    function canRemove(node: Node, others: Node[], threshold = 0.5): Verdict {
      const used = node.pods.reduce((a, p) => a + p.cpu, 0);
      // TODO: 1) util >= threshold -> "util-high"
      //       2) ko'chiriladigan (DaemonSet bo'lmagan) pod blok bo'lsa -> "blocked:<pod nomi>"
      //       3) ko'chiriladigan pod'lar boshqa node'larning bo'sh joyiga sig'masa -> "no-fit"
      return used / node.cap < threshold ? { ok: true, reason: "ok" } : { ok: false, reason: "util-high" };
    }

    const ds: Pod = { name: "node-exporter", cpu: 100, daemonSet: true };
    const web: Pod = { name: "web-1", cpu: 600, controller: true };
    const n1: Node = { name: "n1", cap: 4000, pods: [ds, web] };
    const n2: Node = { name: "n2", cap: 4000, pods: [ds, { name: "web-2", cpu: 1800, controller: true }] };
    console.log("n1:", JSON.stringify(canRemove(n1, [n2])));
    console.log("n1, pod controller'siz:", JSON.stringify(canRemove({ ...n1, pods: [ds, { ...web, controller: false }] }, [n2])));
  solution: |
    type Pod = { name: string; cpu: number; controller?: boolean; daemonSet?: boolean; localStorage?: boolean; safeToEvict?: boolean; blockedByPdb?: boolean };
    type Node = { name: string; cap: number; pods: Pod[] };            // cap va cpu: millicore
    type Verdict = { ok: boolean; reason: string };

    // Cluster Autoscaler: node'ni olib tashlasa bo'ladimi? (scale-down-utilization-threshold = 0.5)
    function canRemove(node: Node, others: Node[], threshold = 0.5): Verdict {
      const used = node.pods.reduce((a, p) => a + p.cpu, 0);
      if (used / node.cap >= threshold) return { ok: false, reason: "util-high" };
      const movable = node.pods.filter((p) => !p.daemonSet);
      for (const p of movable) {
        const blocked = p.blockedByPdb || p.safeToEvict === false ||
          (p.safeToEvict !== true && (!p.controller || p.localStorage));
        if (blocked) return { ok: false, reason: `blocked:${p.name}` };
      }
      const free = others.map((o) => o.cap - o.pods.reduce((a, p) => a + p.cpu, 0));
      for (const p of [...movable].sort((a, b) => b.cpu - a.cpu)) {
        const i = free.findIndex((f) => f >= p.cpu);
        if (i < 0) return { ok: false, reason: "no-fit" };
        free[i] -= p.cpu;
      }
      return { ok: true, reason: "ok" };
    }

    const ds: Pod = { name: "node-exporter", cpu: 100, daemonSet: true };
    const web: Pod = { name: "web-1", cpu: 600, controller: true };
    const n1: Node = { name: "n1", cap: 4000, pods: [ds, web] };
    const n2: Node = { name: "n2", cap: 4000, pods: [ds, { name: "web-2", cpu: 1800, controller: true }] };
    console.log("n1:", JSON.stringify(canRemove(n1, [n2])));
    console.log("n1, pod controller'siz:", JSON.stringify(canRemove({ ...n1, pods: [ds, { ...web, controller: false }] }, [n2])));
  solutionNotes: |
    - Utilization request'lardan hisoblanadi, haqiqiy sarfdan emas: shuning uchun 72-darsdagi request'larning to'g'riligi scale-down qaroriga ham ta'sir qiladi.
    - Tekshiruvlar tartibi muhim: avval arzon tekshiruv (util), keyin to'sqinlik qiluvchilar, eng oxirida joylashtirish simulyatsiyasi. Natijadagi `reason` kuzatuvchiga nega node qolayotganini aytadi.
    - `safeToEvict: true` controller'siz yoki local storage'li pod'ni ko'chirishga ruxsat beradi, lekin cheklovchi PDB'ni yengmaydi: PDB bloki uni baribir ushlab turadi. Haqiqiy CA'da local storage uchun maxsus `safe-to-evict-local-volumes` annotatsiyasi ham bor, bu yerda soddalashtirilgan.
    - Joylashtirish uchun first-fit decreasing: katta pod'lar birinchi, shunda kichik pod'lar bo'shliqlarni to'ldiradi. Haqiqiy CA scheduler predicate'larini to'liq simulyatsiya qiladi (nodeSelector, taint, affinity, hostPort).
    - Boshqa node'larning bo'sh joyi nusxada hisoblanadi (`free` massivi), shuning uchun bitta pod joylanganda ikkinchisiga bo'sh joy kamayadi.
  checklist:
    - "Utilization threshold'dan past bo'lmasa util-high"
    - "DaemonSet pod'lari ko'chirilmaydi va to'sqinlik qilmaydi"
    - "Controller'siz, local storage'li, safeToEvict false va PDB bloklagan pod'lar node'ni ushlab turadi"
    - "Pod'lar boshqa node'lardagi bo'sh joyga sig'ishi tekshiriladi, sig'masa no-fit"
---

## Muammo

71-darsdagi HPA ishladi: yuk oshdi, `worker` 2 dan 9 replicaga chiqdi, har pod 1500m CPU so'raydi. Klasterda esa bitta 4 CPU'li node bor va unda ikkita pod joylashdi. Qolgan yetti pod `Pending`, chunki `Insufficient cpu`. HPA o'z ishini qildi (replicas = 9), lekin servis hali ham o'sgan yukni ko'tarmayapti. Bir soat o'tgach, yuk tushadi, HPA replica'larni kamaytiradi, ammo qo'shilgan node'larga pod'lar tarqalib qolgan, har node 30-40% band va oyning oxirida hisobdagi raqam katta.

Bu ikki muammo bir tomonga ko'rsatadi: pod'lar sonini boshqarish yetarli emas, **node'lar sonini** ham boshqarish kerak. HPA va VPA workload darajasida ishlaydi, node qatlami uchun alohida mexanizm bor: node autoscaling. Bu darsda ikkita asbobni ko'ramiz: Cluster Autoscaler (CA) va Karpenter, ularning qarori qanday qabul qilinishini, nega scale-down sekin ekanini va node'larni "bin packing" bilan qanday zichroq joylash mumkinligini.

## Asosiy g'oya

### Node autoscaling nima qiladi

Kubernetes hujjati node autoscaling'ni ikki ishga ajratadi:

- **Provisioning** (ilgari "scale-up"): mavjud node'larga joylashtirib bo'lmagan pod'lar uchun yangi node'lar qo'shadi.
- **Consolidation** (ilgari "scale-down"): node'larni kamroq, to'liqroq yuklangan qilib birlashtiradi: kam ishlatilgan node'larning pod'larini boshqa joyga ko'chirib, node'ni olib tashlaydi.

Eng muhim nuqta: ikkala asbob ham qaror uchun **pod'larning request'lari va scheduling constraint'larini** ishlatadi, haqiqiy resurs sarfini emas. Shuning uchun node autoscaling HPA va to'g'ri request'lar bilan birga ishlaydi: HPA haqiqiy yuk bo'yicha pod'lar sonini o'zgartiradi, node autoscaler esa pod'lar uchun joy topadi.

```mermaid
flowchart LR
  L["yuk oshdi"] --> H["HPA: replicas++"]
  H --> P["Pending pod (Unschedulable)"]
  P --> A["node autoscaler (CA yoki Karpenter)"]
  A --> N["yangi node (VM)"]
  N --> S["scheduler pod'ni joylaydi"]
```

### Cluster Autoscaler: node group'lar

Cluster Autoscaler (kubernetes/autoscaler) bulut provayderidagi **node group**'lar (masalan, Auto Scaling Group yoki Managed Instance Group) bilan ishlaydi. Node group'ning hamma node'lari bir xil: bir xil instance turi, label va taint'lar. Autoscaler uni kattalashtiradi yoki kichraytiradi, node'ning o'zini esa provayder yaratadi. Asosiy sikl har **10 soniyada** (`--scan-interval`):

1. **Scale-up.** Pod `Unschedulable` bo'lsa (scheduler uni joylay olmagan), autoscaler har node group uchun shablon node (group'dagi tipik node) olib, pod'ni unga qo'shib simulyatsiya qiladi. Pod joylashadigan group'lar orasidan **expander** tanlaydi. Default expander `least-waste`: yangi node'dan keyin eng kam bo'sh CPU (teng bo'lsa xotira) qoladigan group. Boshqalar: `random`, `most-pods`, `least-nodes`, `price`, `priority`, `grpc`, ularni zanjirlash ham mumkin. Node `max-node-provision-time` (default 15 daqiqa) ichida klasterda ko'rinmasa, autoscaler uni simulyatsiyalarda hisobga olmaydi va pod'lar hali Pending bo'lsa boshqa group'ni kattalashtirishi mumkin.
2. **Scale-down.** Node'ning utilization'i (request'lar yig'indisi / allocatable) `--scale-down-utilization-threshold` (default 0.5) dan past bo'lsa va uning pod'lari boshqa node'larga sig'sa, node "keraksiz" deb belgilanadi. U `--scale-down-unneeded-time` (default 10 daqiqa) shunday tursa, olib tashlanadi. Scale-up'dan keyin ham `--scale-down-delay-after-add` (default 10 daqiqa) scale-down baholanmaydi. Pod'lar graceful tarzda to'xtatiladi (`--max-graceful-termination-sec`, default 600).

Autoscaler faqat shu node group'larning ichida ishlaydi. Katta pod (masalan, 6 CPU) hech bir group'dagi shablon node'ga sig'masa, scale-up bo'lmaydi: pod abadiy Pending qoladi.

### Nima node'ni olib tashlashga to'sqinlik qiladi

CA FAQ ro'yxati (qisqartirilgan): cheklovchi PodDisruptionBudget (58-dars); `kube-system`'dagi PDB'siz pod'lar; controller'siz pod'lar (Deployment, ReplicaSet, Job, StatefulSet tomonidan yaratilmagan); local storage'li pod'lar (`hostPath`, xotira bo'lmagan `emptyDir`); boshqa node'ga scheduling constraint'lar tufayli sig'maydigan pod'lar; `cluster-autoscaler.kubernetes.io/safe-to-evict: "false"` annotatsiyasi. `safe-to-evict: "true"` annotatsiyasi ba'zi to'siqlarni (controller'siz, local storage) olib tashlaydi. Node uchun alohida `cluster-autoscaler.kubernetes.io/scale-down-disabled: "true"` annotatsiyasi uni scale-down'dan butunlay chiqaradi. DaemonSet pod'lari ko'chirilmaydi va to'sqinlik qilmaydi.

### Karpenter: node group'siz

Karpenter (kubernetes-sigs/karpenter) node group'larni bilmaydi. Uning ikkita asosiy obyekti: **NodePool** (qanday node'lar mumkin: cheklovlar, limitlar, disruption siyosati) va provayderga xos **NodeClass** (masalan, `EC2NodeClass`: AMI, subnet, security group). Pending pod'lar paydo bo'lganda Karpenter ularni qisqa vaqt yig'adi (batching: idle 1 soniya, ko'pi bilan 10 soniya), keyin NodePool cheklovlari ichida butun to'plamni joylashtiradigan **eng mos instance turlarini** tanlaydi va to'g'ridan-to'g'ri **NodeClaim** yaratib node ochadi. Ya'ni qaror "group'ni +1 qil" emas, "bu 9 pod uchun qaysi o'lchamdagi node'lar kerak" shaklida.

NodePool bo'limlari: `template.spec.requirements` (label bo'yicha cheklovlar: arxitektura, capacity type, instance oilasi), `limits` (NodePool'ning jami sig'imi), `weight` (bir nechta NodePool orasida tartib), `disruption`. Consolidation:

- `consolidationPolicy`: `WhenEmptyOrUnderutilized` (default: bo'sh yoki kam yuklangan node'larni birlashtiradi), `WhenEmpty` (faqat bo'shlarini). Yangiroq (main shoxida) `Balanced` ham bor.
- `consolidateAfter`: node consolidation uchun nomzod bo'lgunicha kutish (default `0s`, `Never` o'chiradi).
- `budgets`: bir vaqtda necha node ixtiyoriy disruption'ga uchrashi mumkin (default `nodes: "10%"`).
- `expireAfter`: node umri (default `720h`), eskirgan node almashtiriladi.
- `karpenter.sh/do-not-disrupt` annotatsiyasi pod yoki node'ni consolidation'dan himoya qiladi.

Consolidation ikki yo'l bilan: node'ni **o'chirish** (pod'lari boshqa node'larga sig'sa) yoki **almashtirish** (arzonroq bitta node bilan).

| | Cluster Autoscaler | Karpenter |
|---|---|---|
| Birlik | node group (bir xil shablon) | NodePool + NodeClass, node'lar har xil bo'lishi mumkin |
| Scale-up qarori | group tanlash (expander) va +N | pod'lar to'plamiga mos instance tanlash |
| Scale-down | utilization < 0.5, 10 daqiqa | consolidation (o'chirish yoki almashtirish), budgets |
| Eskirgan node | alohida jarayon | `expireAfter` va drift |
| Bulutlar | ko'p provayder | provayder plagini (AWS, Azure va boshqa) |

## Chuqurroq: simulyatsiya, bin packing va nozik joylar

### Scale-up simulyatsiyasi nimaga bog'liq

Autoscaler pod'ning **hamma** scheduling cheklovlarini hisobga olishi kerak: request'lar, `nodeSelector`, affinity, taint va toleration (57-dars), topology spread (58 va 75-darslar), hostPort, PVC zonasi (68-69-darslar). Pod joylashmasa (masalan, zonaga bog'langan PV boshqa zonada), yangi node qo'shish yordam bermaydi va CA uni "scale-up'dan foyda yo'q" deb o'tkazib yuboradi. Shu sababli "nega node qo'shilmayapti" degan savolda birinchi qadam: pod'ning cheklovlari shablon node'ga mos keladimi.

### Bin packing

Bin packing: berilgan o'lchamli pod'larni imkon qadar kamroq (yoki eng arzon) node'ga joylashtirish. Masala NP-qiyin, shuning uchun real asboblar evristikalardan foydalanadi: katta pod'lar birinchi (first-fit decreasing). Node group yondashuvida har node bir xil o'lchamda: shablon node 4 CPU bo'lsa, 1500m'lik pod'lardan har node'ga atigi ikkitasi sig'adi (3000m, qolgan 1000m bo'sh qoladi). Karpenter esa katalogdan o'lchamni tanlay oladi: to'qqiz pod uchun bitta katta node. Natijada kamroq bo'shliq, lekin bu tanlovning narxi bor: node'lar kamroq va kattaroq bo'lsa, bitta node yo'qolganda blast radius kattaroq. Shu sababli topology spread (75-dars) va PDB'lar muhim.

### Scale-up kechikishi

Pending pod'dan ishlaydigan pod'gacha vaqt: autoscaler siklini kutish (CA'da 10 soniyagacha, Karpenter'da batching 1-10 soniya), provayderning node yaratishi (VM yaratish va boot, odatda daqiqa va undan ko'p), kubelet'ning klasterga qo'shilishi, image pull, readiness. Bu daqiqalarda yuk to'lqini allaqachon o'tishi mumkin. Shu sababli **overprovisioning**: past priority'li (CA FAQ -10 ni tavsiya qiladi) "pause" pod'lar joyni band qilib turadi; haqiqiy pod kelganda scheduler pause pod'larni preempt qiladi va haqiqiy pod darhol ishga tushadi, siqilgan pause pod'lar Pending bo'lib yangi node'ni yaratadi.

### Scale-down nega sekin va nega buzilishi mumkin

Scale-down xavfliroq: pod'lar ko'chiriladi. Shuning uchun cheklovlar ko'p: unneeded time, delay after add, PDB hurmati, graceful termination. Haqiqiy tizimda ko'p uchraydigan muammolar: kube-system'dagi PDB'siz bitta pod node'ni abadiy ushlab turadi; `emptyDir` ishlatadigan pod hamma node'ni bloklaydi; cheklovchi PDB (`maxUnavailable: 0`) consolidation'ni va 76-darsdagi drain'ni ham to'xtatadi.

## Misol: Cluster Autoscaler sikli, bin packing va real Pending

### Cluster Autoscaler sikli modelda

Laboratoriyada Cluster Autoscaler yo'q, shuning uchun uning sikli oddiy TypeScript'da, `ops.k8s` klasteri ustida yozilgan (o'quv modeli): har 10 soniyada Pending pod'larni qidiradi, shablon (4 CPU) node'larga first-fit decreasing bilan hisoblaydi, node'larni `PROVISION` soniyadan keyin qo'shadi (90 soniya: bu modelning farazi, real qiymat provayderga bog'liq) va scale-down qoidalarini (utilization < 0.5, 10 daqiqa, scale-up'dan keyin 10 daqiqa) bajaradi. Klaster: bitta 4 CPU'li node; `worker` 2 replica (har biri 1500m), 100-soniyada 9 ga, 700-soniyada yana 2 ga.

```ops run
// Cluster Autoscaler sikli (scan-interval 10 s) - modelning ustida: Pending pod -> yangi node, kam yuklangan node -> olib tashlash
const c = new ops.k8s.Cluster({ seed: 3, nodes: [{ name: "n-0", cpu: 4, memory: "8Gi" }] });
const PROVISION = 90, UNNEEDED = 600, THRESHOLD = 0.5;      // PROVISION modelning farazi; UNNEEDED va THRESHOLD - CA default'lari
let seq = 1, lastScaleUp = -1e9;
const booting: { name: string; at: number }[] = [];
const unneeded = new Map<string, number>();
const log: string[] = [];
const rows: any[] = [];
const cpuOf = (p: any) => p.spec.containers.reduce((a: number, x: any) => a + ops.cpuMilli(x.resources?.requests?.cpu ?? "0"), 0);

function ca() {
  const pods = c.get("Pod").filter((p: any) => !p.metadata.deletionTimestamp);
  const pending = pods.filter((p: any) => !p.spec.nodeName && p.status.conditions?.some((x: any) => x.reason === "Unschedulable"));
  if (pending.length && !booting.length) {
    const bins: number[] = [];                                // template node: 4 CPU; first-fit decreasing
    for (const p of [...pending].sort((a: any, b: any) => cpuOf(b) - cpuOf(a))) {
      const i = bins.findIndex((free) => free >= cpuOf(p));
      if (i >= 0) bins[i] -= cpuOf(p); else bins.push(4000 - cpuOf(p));
    }
    bins.forEach(() => booting.push({ name: `n-${seq++}`, at: c.now + PROVISION }));
    lastScaleUp = c.now;
    log.push(`${c.now}s scale-up: ${pending.length} pending pod -> +${bins.length} node`);
  }
  for (const n of [...booting]) if (n.at <= c.now) { c.apply({ apiVersion: "v1", kind: "Node", metadata: { name: n.name } }); booting.splice(booting.indexOf(n), 1); }
  if (pending.length || c.now - lastScaleUp < UNNEEDED) return;   // scale-down-delay-after-add
  const nodes = c.get("Node").map((n: any) => ({ name: n.metadata.name, cap: ops.cpuMilli(n.status.allocatable.cpu), pods: pods.filter((p: any) => p.spec.nodeName === n.metadata.name) }));
  const used = (n: any) => n.pods.reduce((a: number, p: any) => a + cpuOf(p), 0);
  for (const n of nodes) { if (used(n) / n.cap < THRESHOLD) unneeded.set(n.name, unneeded.get(n.name) ?? c.now); else unneeded.delete(n.name); }
  const ready = nodes.filter((n) => c.now - (unneeded.get(n.name) ?? c.now) >= UNNEEDED && nodes.length > 1);
  const empty = ready.filter((n) => !n.pods.length);
  // bo'sh node'lar birdaniga; bo'sh bo'lmaganlardan har siklda bittasi va faqat pod'lari boshqa node'larga sig'sa
  const victims = empty.length ? empty : ready.filter((n) => { const free = nodes.filter((o) => o !== n).map((o) => o.cap - used(o)); return n.pods.every((p: any) => { const i = free.findIndex((f) => f >= cpuOf(p)); if (i >= 0) free[i] -= cpuOf(p); return i >= 0; }); }).slice(0, 1);
  for (const n of victims) {
    log.push(`${c.now}s scale-down: ${n.name} (util ${Math.round((100 * used(n)) / n.cap)}%, ${n.pods.length} pod)`);
    c.drain(n.name, { ignoreDaemonSets: true, timeout: 30 }); c.delete("Node", n.name); unneeded.delete(n.name);
  }
}
c.app("worker:1", { startup: 2 });
c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: worker }
spec:
  replicas: 2
  selector: { matchLabels: { app: worker } }
  template:
    metadata: { labels: { app: worker } }
    spec:
      containers: [{ name: w, image: "worker:1", resources: { requests: { cpu: "1500m", memory: 512Mi } } }]`);
for (let t = 0; t < 1800; t += 10) {
  if (t === 100) c.scale("deployment", "worker", 9);
  if (t === 700) c.scale("deployment", "worker", 2);
  c.run(10); ca();
  if ([90, 190, 290, 690, 790, 1390, 1790].includes(t)) rows.push({ t: c.now, node: c.get("Node").length, "boot": booting.length, pod: pods(), pending: c.get("Pod").filter((p: any) => !p.spec.nodeName).length });
}
function pods() { return c.get("Pod").filter((p: any) => p.status.phase === "Running").length; }
console.log(log.join("\n"));
ops.table(rows);
```

```text
110s scale-up: 7 pending pod -> +4 node
1310s scale-down: n-1 (util 0%, 0 pod)
1310s scale-down: n-3 (util 0%, 0 pod)
1310s scale-down: n-4 (util 0%, 0 pod)
1320s scale-down: n-0 (util 38%, 1 pod)
 t    | node | boot | pod | pending
------+------+------+-----+---------
 100  | 1    | 0    | 2   | 0
 200  | 5    | 0    | 2   | 7
 300  | 5    | 0    | 9   | 0
 700  | 5    | 0    | 9   | 0
 800  | 5    | 0    | 2   | 0
 1402 | 1    | 0    | 2   | 0
 1802 | 1    | 0    | 2   | 0
```

Modelda ketma-ketlik shunday: 100-soniyada replicas 9 ga o'sdi, 110-soniyada autoscaler 7 ta Pending pod uchun to'rtta node qo'shishga qaror qildi (har 4 CPU'ga ikkitadan pod sig'adi), 90 soniyadan keyin node'lar tayyor bo'ldi va hamma pod ishga tushdi: Pending davri qariyb 100 soniya, shundan 90 soniyasi node yaratishda. Yuk 700-soniyada tushdi, lekin scale-down birinchi marta 1310-soniyada (10 daqiqadan ko'proq keyin): avval scale-up'dan keyingi kutish, keyin "keraksiz" 10 daqiqa. Uchta bo'sh node bir vaqtda olib tashlandi, to'rtinchisida pod bor edi va faqat u boshqa node'ga sig'ishi tekshirilgandan keyin (util 38%, bitta pod) ketdi. Oxirida 1 node. Bu modelning natijasi: provision vaqti real klasterda boshqacha (daqiqalar bo'lishi mumkin), CA qoidalari esa soddalashtirilgan.

### Bin packing: node group va katalog

Endi node group (4 vCPU) bilan katalogdan tanlash (Karpenter g'oyasi) farqini hisoblaymiz. Narx modeli sodda: narx jami vCPU'ga teng; real instance narxlari bunday chiziqli emas va "node'ning allocatable'i capacity'dan kam" va blast radius hisobga olinmagan. Maqsad faqat bin packing g'oyasi.

```ops run
// Bin packing: bir xil pod'lar uchun ikki yondashuv. Narx modeli: narx = vCPU (haqiqiy narxlar bunday chiziqli emas).
const CATALOG = [2, 4, 8, 16, 32];                            // mavjud node o'lchamlari (vCPU)
type Pod = { name: string; cpu: number };                     // mCPU
// 1) Cluster Autoscaler: node group'dagi shablon node (4 vCPU), kerakli node'lar soni
function fixedGroup(pods: Pod[], cap = 4) {
  const bins: number[] = [];
  const never = pods.filter((p) => p.cpu > cap * 1000);        // hech bir shablon node'ga sig'maydi: scale-up bo'lmaydi
  for (const p of pods.filter((p) => p.cpu <= cap * 1000).sort((a, b) => b.cpu - a.cpu)) {
    const i = bins.findIndex((free) => free >= p.cpu);
    if (i >= 0) bins[i] -= p.cpu; else bins.push(cap * 1000 - p.cpu);
  }
  return { nodes: bins.length, cpu: bins.length * cap, used: pods.filter((p) => p.cpu <= cap * 1000).reduce((a, p) => a + p.cpu, 0), never: never.length };
}
// 2) Karpenter uslubi: katalogdan mos o'lcham; bu yerda: eng katta node'ga sig'adiganini to'plab, uni eng kichik yetarli o'lchamda olamiz
function catalogPick(pods: Pod[]) {
  let rest = [...pods].sort((a, b) => b.cpu - a.cpu), nodes: number[] = [];
  while (rest.length) {
    const big = CATALOG[CATALOG.length - 1];
    let placed: Pod[] = [], free = big * 1000;
    for (const p of rest) if (p.cpu <= free) { placed.push(p); free -= p.cpu; }
    const need = placed.reduce((a, p) => a + p.cpu, 0);
    const size = CATALOG.find((s) => s * 1000 >= need)!;
    nodes.push(size); rest = rest.filter((p) => !placed.includes(p));
  }
  return { nodes: nodes.length, cpu: nodes.reduce((a, b) => a + b, 0), used: pods.reduce((a, p) => a + p.cpu, 0) };
}
const sets: [string, Pod[]][] = [
  ["9 x 1500m", Array.from({ length: 9 }, (_, i) => ({ name: `a${i}`, cpu: 1500 }))],
  ["6 x 2100m + 6 x 300m", [...Array.from({ length: 6 }, (_, i) => ({ name: `b${i}`, cpu: 2100 })), ...Array.from({ length: 6 }, (_, i) => ({ name: `c${i}`, cpu: 300 }))]],
  ["1 x 6000m (4 vCPU'ga sig'maydi)", [{ name: "big", cpu: 6000 }]],
];
ops.table(sets.flatMap(([nom, pods]) => {
  const a = fixedGroup(pods), b = catalogPick(pods);
  const need = (n: number) => n / 1000;
  return [{ holat: nom, yondashuv: "4 vCPU group", node: a.nodes, "vCPU": a.cpu, "band %": a.cpu ? Math.round((100 * need(a.used)) / a.cpu) : 0, "sig'maydi": a.never },
          { holat: "", yondashuv: "katalog", node: b.nodes, "vCPU": b.cpu, "band %": Math.round((100 * need(b.used)) / b.cpu), "sig'maydi": 0 }];
}));
```

```text
 holat                           | yondashuv    | node | vCPU | band % | sig'maydi
---------------------------------+--------------+------+------+--------+-----------
 9 x 1500m                       | 4 vCPU group | 5    | 20   | 68     | 0
                                 | katalog      | 1    | 16   | 84     | 0
 6 x 2100m + 6 x 300m            | 4 vCPU group | 6    | 24   | 60     | 0
                                 | katalog      | 1    | 16   | 90     | 0
 1 x 6000m (4 vCPU'ga sig'maydi) | 4 vCPU group | 0    | 0    | 0      | 1
                                 | katalog      | 1    | 8    | 75     | 0
```

To'qqizta 1500m pod uchun 4 vCPU'li group'da besh node (20 vCPU, 68% band), katalogdan esa bitta 16 vCPU (84%). Ikkinchi to'plamda farq yanada katta: 24 va 16 vCPU. Uchinchi qator node group'ning asosiy cheklovi: 6 CPU'lik pod shablon node'ga sig'maydi, shu sababli CA hech narsa qilmaydi va pod abadiy Pending qoladi, katalogdan tanlaydigan yondashuv esa 8 vCPU'li node tanlaydi. Tashqi tomondan, hamma pod'ni bitta node'ga to'plash xavfli: node yo'qolsa servis to'xtaydi. Karpenter shuning uchun topology spread (75-dars) va PDB bilan birga ishlatiladi.

Karpenter NodePool'i shunday ko'rinadi (AWS provayderi uchun namuna; bu klasterga o'rnatilmagan):

```yaml
apiVersion: karpenter.sh/v1
kind: NodePool
metadata: { name: default }
spec:
  template:
    spec:
      nodeClassRef: { group: karpenter.k8s.aws, kind: EC2NodeClass, name: default }
      requirements:
      - { key: karpenter.sh/capacity-type, operator: In, values: ["on-demand", "spot"] }
      - { key: kubernetes.io/arch, operator: In, values: ["amd64"] }
      expireAfter: 720h
  limits: { cpu: "200" }
  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized
    consolidateAfter: 1m
    budgets:
    - nodes: "10%"
```

### Real k3s: Pending pod, autoscaler'ning kirishi

Real klaster bitta node'li (`vm`, 4 CPU), shuning uchun node qo'shish ishlamaydi, lekin autoscaler **kirishida** nima turishini ko'ramiz: `l73` namespace'ida 4 replica, har biri 1500m request.

```bash
kubectl apply -f worker.yaml
kubectl -n l73 get pods -o jsonpath='{range .items[?(@.status.phase=="Pending")]}{.metadata.name} {.status.conditions[?(@.type=="PodScheduled")].reason}{"\n"}{end}'
kubectl -n l73 get events --field-selector reason=FailedScheduling | tail -1 | cut -c1-230
kubectl describe node vm | sed -n '/^Allocated resources/,/^Events/p' | sed -n 4,5p
```

```text
worker-f88cfff4-d9x9b Unschedulable
worker-f88cfff4-klqc6 Unschedulable
worker-f88cfff4-qq5v2 Unschedulable
8s         Warning   FailedScheduling   pod/worker-f88cfff4-qq5v2   0/1 nodes are available: 1 Insufficient cpu. preemption: 0/1 nodes are available: 1 No preemption victims found for incoming pod.
  cpu                3950m (98%)  300m (7%)
  memory             716Mi (4%)   330Mi (2%)
```

Mana, Cluster Autoscaler'ning ishlash nuqtasi: pod'ning `PodScheduled` sharti `Unschedulable`, sababi `Insufficient cpu`. Node'dagi request'lar yig'indisi 3950m (98%): allocatable (4 CPU) deyarli to'lgan. Autoscaler shu holatni ko'rib, node group'dagi shablon node'ga pod'ni qo'yib ko'radi. Eslatma: bu klaster boshqa ishlar bilan ham band, shuning uchun 98% faqat bizning pod'lardan emas. (`kubectl get nodes` qiymatlari scale-down tomoni uchun ham foydali: utilization aynan shu `Allocated resources` dagi request'lar nisbati bilan o'lchanadi, `kubectl top node` dagi haqiqiy sarf bilan emas.)

### Mashq: node'ni olib tashlash mumkinmi

Starter faqat utilization'ni tekshiradi: controller'siz pod, local storage va PDB to'siqlarini, hamda boshqa node'larda joy borligini hisobga olmaydi.

```ops run
type Pod = { name: string; cpu: number; controller?: boolean; daemonSet?: boolean; localStorage?: boolean; safeToEvict?: boolean; blockedByPdb?: boolean };
type Node = { name: string; cap: number; pods: Pod[] };            // cap va cpu: millicore
type Verdict = { ok: boolean; reason: string };

// Cluster Autoscaler: node'ni olib tashlasa bo'ladimi? (scale-down-utilization-threshold = 0.5)
function canRemove(node: Node, others: Node[], threshold = 0.5): Verdict {
  const used = node.pods.reduce((a, p) => a + p.cpu, 0);
  // TODO: 1) util >= threshold -> "util-high"
  //       2) ko'chiriladigan (DaemonSet bo'lmagan) pod blok bo'lsa -> "blocked:<pod nomi>"
  //       3) ko'chiriladigan pod'lar boshqa node'larning bo'sh joyiga sig'masa -> "no-fit"
  return used / node.cap < threshold ? { ok: true, reason: "ok" } : { ok: false, reason: "util-high" };
}

const ds: Pod = { name: "node-exporter", cpu: 100, daemonSet: true };
const web: Pod = { name: "web-1", cpu: 600, controller: true };
const n1: Node = { name: "n1", cap: 4000, pods: [ds, web] };
const n2: Node = { name: "n2", cap: 4000, pods: [ds, { name: "web-2", cpu: 1800, controller: true }] };
console.log("n1:", JSON.stringify(canRemove(n1, [n2])));
console.log("n1, pod controller'siz:", JSON.stringify(canRemove({ ...n1, pods: [ds, { ...web, controller: false }] }, [n2])));
```

```ops test
const roomy: Node = { name: "big", cap: 8000, pods: [] };
const mk = (...pods: Pod[]): Node => ({ name: "x", cap: 4000, pods });
check("faqat DaemonSet pod'i bor node bo'sh hisoblanadi va olib tashlanadi", () =>
  canRemove(mk({ name: "log", cpu: 200, daemonSet: true }), [roomy]).ok);
check("util 60% (>= 0.5): util-high", () => {
  const v = canRemove(mk({ name: "a", cpu: 2400, controller: true }), [roomy]);
  return !v.ok && v.reason === "util-high";
});
check("controller'siz pod node'ni blokka oladi", () =>
  canRemove(mk({ name: "lonely", cpu: 300 }), [roomy]).reason === "blocked:lonely");
check("local storage blok qiladi, safe-to-evict: true esa blokni olib tashlaydi", () =>
  canRemove(mk({ name: "db", cpu: 300, controller: true, localStorage: true }), [roomy]).reason === "blocked:db" &&
  canRemove(mk({ name: "db", cpu: 300, controller: true, localStorage: true, safeToEvict: true }), [roomy]).ok);
check("PDB bloklagan pod safe-to-evict: true bo'lsa ham node'ni ushlab turadi", () =>
  canRemove(mk({ name: "api", cpu: 300, controller: true, safeToEvict: true, blockedByPdb: true }), [roomy]).reason === "blocked:api");
check("boshqa node'larda joy yetmasa: no-fit", () => {
  const full: Node = { name: "full", cap: 4000, pods: [{ name: "f", cpu: 3500, controller: true }] };
  return canRemove(mk({ name: "w", cpu: 900, controller: true }), [full]).reason === "no-fit";
});
```

## Qachon qo'llamaslik kerak

- **Bitta qattiq o'lchamli bare-metal yoki lokal klaster.** Node'lar qo'lda qo'shilsa va bulut API yo'q bo'lsa (k3s'ning bitta node'li dev klasteri), node autoscaling'ning ma'nosi yo'q.
- **Yuk yil davomida deyarli o'zgarmasa.** Barqaror yukda node'lar soni ham barqaror: autoscaler faqat murakkablik qo'shadi. Bunday yukda sig'imni oldindan rejalashtirish ko'pincha oddiyroq va arzonroq.
- **Pod'larning request'lari noto'g'ri bo'lsa.** Autoscaler request'lar bilan ishlaydi: ortiqcha request ortiqcha node, kam request esa tiqilib qolgan node degani. Avval 72-dars (right-sizing).
- **Bir nechta tez-tez va qisqa to'lqinlar.** Node yaratish daqiqalar oladi: 30 soniyalik to'lqin allaqachon tugagan bo'ladi. Bunday yuk uchun oldindan sig'im (overprovisioning) yoki katta bufer.
- **Pod bitta node'ga qattiq bog'langan** (hostPath, local PV, zonaga bog'langan PV). Scale-down uni ko'chira olmaydi, scale-up esa noto'g'ri zonada node ochishi mumkin.
- **Stateful workload'larni agressiv consolidation'ga topshirish.** Karpenter consolidation'i pod'larni evict qiladi. `karpenter.sh/do-not-disrupt` yoki `WhenEmpty` siyosati va PDB bilan cheklang.

## Production'da

1. **HPA, request'lar va node autoscaler uchtasini birga loyihalang.** HPA `maxReplicas` x request node sig'imiga mosligini tekshiring, NodePool `limits` yoki group `max-size` shuncha o'sishga imkon bersin, aks holda pod'lar Pending bo'lib qoladi (71-dars).
2. **Scale-up kechikishini o'lchang.** Pending'dan Running'gacha vaqtni metrika sifatida kuzating. Yuk to'lqini bundan tezroq bo'lsa, overprovisioning (past priority'li pause pod'lar) qo'shing.
3. **PDB'larni to'g'ri qo'ying (58-dars).** `maxUnavailable: 0` yoki `minAvailable` replicalar soniga teng bo'lsa, consolidation ham, upgrade drain'i ham (76-dars) abadiy to'xtaydi. Teskarisi: PDB yo'q bo'lsa, consolidation bir vaqtda hamma replica'ni ko'chirishi mumkin.
4. **To'siqlarni oldindan toping.** `safe-to-evict: "false"`, controller'siz pod'lar, `emptyDir`, kube-system'dagi PDB'siz pod'lar: node'larni qimmat ushlab turadi. Autoscaler loglari va `kube-system`dagi `cluster-autoscaler-status` ConfigMap'i node nega qolayotganini ko'rsatadi.
5. **Zona va failure domain'lar.** Node'lar zonalar bo'yicha taqsimlansin: CA'da `--balance-similar-node-groups`, Karpenter'da topology spread. Bu 75-darsga ulanadi.
6. **Karpenter'da budgets va `expireAfter` ni ongli qo'ying.** Default budget 10%: katta pool uchun ko'p, kichik pool uchun bitta node. Ish vaqtida (masalan, eng gavjum soatlarda) consolidation'ni vaqt oynasi bilan cheklang.
7. **Spot va uzilish.** Arzon (spot) node'lar qisqa ogohlantirish bilan ketishi mumkin: graceful shutdown (55-dars) va yetarli replica'lar bo'lsin.
8. **Hisob-kitobni o'lchang.** Foizlar emas, node-soatlar va ishlatilmagan CPU'ni solishtiring: consolidation foydasi shu yerda ko'rinadi.

## Xulosa

- Node autoscaling ikki ish qiladi: Pending pod'lar uchun node qo'shish (provisioning) va kam yuklangan node'larni olib tashlash (consolidation). Ikkalasi ham request'larga va scheduling constraint'larga qaraydi, haqiqiy sarfga emas.
- Cluster Autoscaler node group'lar bilan har 10 soniyada ishlaydi: Unschedulable pod'ni shablon node'da simulyatsiya qiladi, expander (default `least-waste`) group tanlaydi; scale-down uchun utilization < 0.5, `scale-down-unneeded-time` 10 daqiqa va scale-up'dan keyin 10 daqiqa kutish kerak.
- Controller'siz pod, local storage, `safe-to-evict: false`, cheklovchi PDB va boshqa node'ga sig'maydigan pod node'ni olib tashlashga to'sqinlik qiladi.
- Karpenter node group'siz: NodePool cheklovlari ichida pod'lar to'plamiga mos instance'ni tanlaydi (bin packing), consolidation node'ni o'chiradi yoki almashtiradi; `consolidationPolicy`, `consolidateAfter`, `budgets` (default 10%) va `expireAfter` (720h) uni boshqaradi.
- HPA, to'g'ri request'lar, PDB va zonalar bo'yicha taqsimlash node autoscaling bilan birga loyihalanadi; scale-up kechikishi overprovisioning bilan yumshatiladi.
