---
n: 74
slug: keda
title: "KEDA: navbat uzunligi bo'yicha event-driven scaling"
summary: "CPU bo'yicha HPA navbatdan o'qiydigan worker'ni scale qila olmaydi: pod'lar band emas, kutadi, navbat esa o'sib boradi. KEDA ScaledObject orqali tashqi hodisalarni (Redis ro'yxati, Kafka lag va boshqalar) HPA uchun External metrikaga aylantiradi va 0 <-> 1 oralig'ini o'zi boshqaradi. Ikki bosqich (activation va scaling), `pollingInterval`, `cooldownPeriod` (faqat 1 -> 0), `minReplicaCount`, `fallback`, `advanced.horizontalPodAutoscalerConfig`, pause annotatsiyalari. Real k3s'da: External metrikali HPA adapter'siz `FailedGetExternalMetric` beradi va `ScaledObject` CRD'siz rad etiladi. Laboratoriyada navbat va pod'lar modeli: listLength, startup va min 0 yoki 1 ning narxi."
duration: 60
sources:
  - id: keda
    note: "ScaledObject spetsifikatsiyasi (pollingInterval, cooldownPeriod, minReplicaCount, maxReplicaCount, fallback, advanced), activation va scaling bosqichlari, pause annotatsiyalari, Redis Lists scaler parametrlari"
  - id: k8s-hpa
    note: "External metrikalar, AverageValue target, HPA algoritmi va tolerance: KEDA yaratgan HPA shu algoritm bilan ishlaydi"
quiz:
  - q: "Deployment'ni 0 replicadan 1 ga kim oshiradi va nega HPA buni o'zi qila olmaydi?"
    options:
      - "HPA, chunki `minReplicas: 0` berilsa u pod'siz ham CPU metrikasini hisoblay oladi"
      - "KEDA operatori: 0 pod bo'lganda HPA metrika ololmaydi, faollikni KEDA tekshiradi"
      - "Scheduler: u Pending pod'larni ko'rib, replica sonini 0 dan 1 ga o'zi ko'taradi"
      - "kubelet: node tayyor bo'lgach, u Deployment'ning birinchi pod'ini o'zi ochadi"
    answer: 1
    explain: "HPA'ning an'anaviy metrikalari pod'lardan keladi, pod bo'lmasa metrika yo'q. HPAScaleToZero faqat Object va External metrikalar bilan mumkin, KEDA esa bu oraliqni o'z operatorida boshqaradi: activation (0 <-> 1) KEDA'da, scaling (1 <-> N) KEDA yaratgan HPA'da."
  - q: "ScaledObject'da `cooldownPeriod: 300` berilgan. U nimani bildiradi?"
    options:
      - "HPA'ning scale-down stabilizatsiya oynasini 300 soniyaga o'zgartiradi"
      - "Har scale-up'dan keyin keyingi scale-up'gacha 300 soniya kutishni belgilaydi"
      - "Pod ishga tushgach, 300 soniya davomida tayyor emas deb hisoblanishini bildiradi"
      - "Oxirgi faol trigger'dan keyin 1 dan 0 ga tushirishdan oldingi kutish vaqti"
    answer: 3
    explain: "cooldownPeriod faqat 0 ga tushishni kechiktiradi (default 300 soniya). 1 dan N gacha oraliqda scale-down HPA'ning behavior va stabilizatsiya oynasiga bo'ysunadi, ularni `advanced.horizontalPodAutoscalerConfig.behavior` orqali sozlaysiz."
  - q: "Redis scaler `listLength: \"20\"` bilan sozlangan, hozir 2 replica va ro'yxatda 400 element bor (per-pod 200, tolerance'dan tashqari). HPA umumiy nechta replica talab qiladi?"
    options:
      - "20: ceil(400 / 20)"
      - "4: ikki baravar"
      - "2: o'zgarmaydi"
      - "200: element soniga teng"
    answer: 0
    explain: "External metrika AverageValue bilan: pod boshiga o'rtacha qiymat target'dan tolerance'dan ko'p farq qilsa, replica soni ceil(jami / target) = ceil(400/20) = 20. Haqiqiy o'sish esa scale-up policy'lari bilan cheklanadi (har 15 soniyada max(+4 pod, +100%)), shuning uchun 20 ga bir necha qadamda yetadi."
  - q: "Redis ishlamay qoldi, KEDA metrikani ketma-ket olaolmayapti. ScaledObject'da `fallback: { failureThreshold: 3, replicas: 6 }`. Nima bo'ladi?"
    options:
      - "Metrika yo'qligi 'navbat bo'sh' deb olinadi va Deployment darhol 0 ga tushadi"
      - "KEDA ishlamayotgan ScaledObject'ni o'chiradi va replica soni o'zgarmay qoladi"
      - "3 ta ketma-ket xatodan so'ng KEDA replica sonini 6 qilib ushlab turadi"
      - "HPA eng so'nggi olingan metrika qiymati bilan scale qilishda davom etadi"
    answer: 2
    explain: "fallback metrika olinmaganda xavfsiz replica soni beradi: failureThreshold ketma-ket xato, so'ng `replicas`. Usiz HPA ScalingActive False holatiga tushadi va o'zgartirmaydi. Behavior `static` (default) berilgan replicas'ga o'tadi, `currentReplicas` esa joriy sonni ushlab turadi."
  - q: "Queue metrikasi uchun HPA'da nega `Utilization` emas, `AverageValue` target ishlatiladi?"
    options:
      - "Utilization faqat xotira metrikasida ishlaydi, navbat esa xotiraga kirmaydi"
      - "Navbat uzunligi request'ga nisbatan foiz emas, pod boshiga mutlaq elementlar soni"
      - "AverageValue tezroq hisoblanadi, chunki HPA pod'larning request'ini o'qiydi"
      - "Utilization navbat sig'imiga nisbatan foiz bo'ladi, KEDA esa bu sig'imni bilmaydi"
    answer: 1
    explain: "Utilization = sarf / request, bu faqat Resource metrikalarga ma'noli. External metrika (navbat uzunligi) pod'ning resursi emas: target 'pod boshiga 20 element' ko'rinishida beriladi va HPA jami / target bilan hisoblaydi. Shuning uchun CPU request'lari bu yerda umuman ishlamaydi."
  - q: "Texnik ishlar uchun consumer'ni vaqtincha 0 replicada ushlab, KEDA scale qilmasligini xohlaysiz. Qaysi biri to'g'ri?"
    options:
      - "ScaledObject'ga `autoscaling.keda.sh/paused-replicas: \"0\"` annotatsiyasini qo'yish"
      - "Deployment'ni qo'lda `kubectl scale --replicas=0` qilish: KEDA bunga aralashmaydi"
      - "KEDA yaratgan `keda-hpa-...` HPA'sini delete qilish: shunda scale butunlay to'xtaydi"
      - "ScaledObject'da `cooldownPeriod: 0` qo'yish: consumer darhol 0 ga tushib, shunda qoladi"
    answer: 0
    explain: "Hujjatdagi pause annotatsiyasi shu uchun: `paused-replicas` workload'ni ko'rsatilgan songa keltiradi va autoscaling to'xtaydi (`paused` esa joriy sonni qotiradi). Qo'lda scale qilsangiz KEDA keyingi siklda uni boshqacha qiladi. KEDA yaratgan HPA'ni qo'lda o'chirish ham tiklanadi (u ScaledObject'ning bolasi)."
  - q: "Namespace'da KEDA yaratgan `keda-hpa-consumer` HPA'si bor. Jamoa a'zosi shu Deployment uchun alohida CPU HPA'si ham yaratdi. Nima xavfli?"
    options:
      - "Hech narsa: ikkita HPA bir-birini kuchaytiradi va scale-up shunchaki tezroq bo'ladi"
      - "CPU HPA ustun bo'ladi, KEDA'niki esa avtomatik o'chirilib, navbat metrikasi yo'qoladi"
      - "KEDA ikkala HPA'ni avtomatik birlashtiradi va metrikalardan eng kattasini oladi"
      - "Ikkala HPA bitta workload'ga qarama-qarshi qiymatlar yozadi va replica tebranadi"
    answer: 3
    explain: "Bitta Deployment uchun faqat bitta HPA bo'lishi kerak. Bir nechta metrika kerak bo'lsa, ularni KEDA'ning bitta ScaledObject'idagi triggers ro'yxatiga qo'shing: HPA bir nechta metrikadan eng kattasini oladi. Ikki mustaqil HPA bir-birining qarorini bekor qiladi."
task:
  title: "KEDA va HPA: keyingi replica soni"
  prompt: |
    `desiredReplicas(s)` funksiyasini yozing: queue-consumer uchun KEDA va HPA qarorlarining soddalashtirilgan modeli.

    - `current === 0`: faqat `queue > activation` bo'lsa KEDA 0 dan `max(1, min)` ga oshiradi, aks holda 0.
    - `min === 0`, `queue <= activation` va `idleFor >= cooldown`: 0 ga tushiradi.
    - Aks holda HPA (External, AverageValue): pod boshiga navbat `queue / current` target (`listLength`) dan 10% dan ko'p farq qilmasa `current` qoladi; farq qilsa `ceil(queue / listLength)`. Natija `max(1, min)` va `max` orasida kesiladi.

    Starter faqat `ceil(queue / listLength)` ni hisoblaydi: activation, tolerance va cooldown'ni bilmaydi.
  lang: ts
  starter: |
    type S = {
      queue: number;       // navbatdagi xabarlar
      current: number;     // hozirgi replica soni
      listLength: number;  // scaler'ning target'i: pod boshiga xabar (AverageValue)
      activation: number;  // activationListLength: 0 <-> 1 chegarasi
      min: number;         // minReplicaCount
      max: number;         // maxReplicaCount
      idleFor: number;     // navbat necha soniyadan beri "faol emas"
      cooldown: number;    // cooldownPeriod
    };

    // KEDA + HPA: keyingi replica soni. 0 <-> 1 ni KEDA operatori hal qiladi, 1 <-> N ni HPA.
    function desiredReplicas(s: S): number {
      // TODO: 0 -> 1 faqat queue > activation bo'lsa; 1 -> 0 faqat min = 0, navbat faol emas va idleFor >= cooldown;
      //       HPA qismida AverageValue va tolerance 0.1: pod boshiga navbat target'dan 10% dan kam farq qilsa o'zgarmaydi.
      const want = Math.ceil(s.queue / s.listLength);
      return Math.min(s.max, Math.max(s.min, want));
    }

    const base: S = { queue: 0, current: 0, listLength: 20, activation: 0, min: 0, max: 30, idleFor: 0, cooldown: 300 };
    console.log("navbat 600, 2 pod:", desiredReplicas({ ...base, queue: 600, current: 2 }));
    console.log("navbat 25, 0 pod:", desiredReplicas({ ...base, queue: 25 }));
  solution: |
    type S = {
      queue: number;       // navbatdagi xabarlar
      current: number;     // hozirgi replica soni
      listLength: number;  // scaler'ning target'i: pod boshiga xabar (AverageValue)
      activation: number;  // activationListLength: 0 <-> 1 chegarasi
      min: number;         // minReplicaCount
      max: number;         // maxReplicaCount
      idleFor: number;     // navbat necha soniyadan beri "faol emas"
      cooldown: number;    // cooldownPeriod
    };

    // KEDA + HPA: keyingi replica soni. 0 <-> 1 ni KEDA operatori hal qiladi, 1 <-> N ni HPA.
    function desiredReplicas(s: S): number {
      const floor = Math.max(1, s.min);
      if (s.current === 0) return s.queue > s.activation ? floor : 0;                          // KEDA: 0 -> 1
      if (s.min === 0 && s.queue <= s.activation && s.idleFor >= s.cooldown) return 0;        // KEDA: 1 -> 0
      const perPod = s.queue / s.current;                                                       // HPA: AverageValue
      const want = Math.abs(perPod / s.listLength - 1) <= 0.1 ? s.current : Math.ceil(s.queue / s.listLength);
      return Math.min(s.max, Math.max(floor, want));
    }

    const base: S = { queue: 0, current: 0, listLength: 20, activation: 0, min: 0, max: 30, idleFor: 0, cooldown: 300 };
    console.log("navbat 600, 2 pod:", desiredReplicas({ ...base, queue: 600, current: 2 }));
    console.log("navbat 25, 0 pod:", desiredReplicas({ ...base, queue: 25 }));
  solutionNotes: |
    - 0 <-> 1 va 1 <-> N ikki alohida mexanizm: KEDA operatori faollikni (activation) hal qiladi, HPA esa pod boshiga qiymat bo'yicha ishlaydi. Funksiya ham shu tartibda: avval `current === 0`, keyin 1 -> 0, keyin HPA formulasi.
    - Activation qat'iy "katta": `queue > activation`. Default `activation = 0` bilan 1 ta element ham yetadi, lekin `activation = 10` bilan 5 ta element 0 da qoldiradi: shu sababli past hajmli navbatda pod'lar bekorga uyg'onmaydi.
    - Tolerance `|perPod / listLength - 1| <= 0.1`: 5 pod va 105 element uchun pod boshiga 21, nisbat 1.05, o'zgarmaydi. HPA'siz hisob (`ceil(105 / 20) = 6`) bu yerda keraksiz pod ochardi.
    - 1 -> 0 uchun `idleFor >= cooldown` shart: navbat bir lahzaga bo'sh bo'lib qolsa pod'lar darhol yo'qolmaydi. Bo'sh bo'lsa-yu cooldown tugamagan bo'lsa, HPA formulasi 0 beradi va u `max(1, min)` ga ko'tariladi, ya'ni 1 qoladi.
    - `min > 0` bo'lsa, activation hisobga olinmaydi (hujjatda: scaler har doim faol) va KEDA 0 ga tushirmaydi.
  checklist:
    - "current = 0 holatida faqat queue > activation bo'lsa 1 (yoki min) ga oshadi"
    - "1 -> 0 faqat min = 0, navbat faol emas va idleFor >= cooldown bo'lganda"
    - "HPA qismi AverageValue va 10% tolerance bilan hisoblanadi"
    - "Natija max(1, min) va max orasida kesiladi"
---

## Muammo

`jobs` Redis ro'yxatiga web servis har xabar uchun bitta vazifa qo'yadi (rasmni kichraytirish, hisobot yaratish), `consumer` Deployment'idagi pod'lar ro'yxatdan o'qib ishlaydi. Dushanba kuni ertalab navbatda 40 000 vazifa to'planadi. `consumer` pod'lari esa ko'p vaqt tashqi API javobini **kutadi**: ularning CPU sarfi request'ning 8% idan oshmaydi. 71-darsdagi HPA CPU 50% target bilan hech narsa qilmaydi: u uchun hamma narsa joyida. Bir soatdan keyin mijoz natijani kutib turibdi, navbat esa hali ham o'sib boryapti. Kechasi esa aksincha: navbat bo'sh, lekin uchta pod "har ehtimolga" ishlab yotibdi va faqat resurs yeb turibdi.

Muammo shu: CPU va xotira pod ichidagi holat, vazifa esa pod'dan tashqarida. Scale qarori navbat uzunligi, Kafka'dagi lag, sorov tezligi kabi **tashqi hodisalarga** bog'liq bo'lishi kerak. Kubernetes HPA'ning buning uchun External metrika turi bor (71-dars), lekin metrikani kim beradi? KEDA aynan shu bo'shliqni to'ldiradi: u ko'p turdagi tashqi manbalardan (navbatlar, oqimlar, bazalar) o'qib, HPA uchun metrikaga aylantiradi, va qo'shimcha ravishda Deployment'ni 0 replicagacha tushirib, yana ko'tara oladi.

## Asosiy g'oya

### KEDA nima

KEDA (Kubernetes Event-driven Autoscaling) HPA'ning o'rnini bosmaydi, uni to'ldiradi. U klasterga uchta qism qo'shadi:

- **keda-operator**: `ScaledObject` obyektini kuzatadi va har biri uchun HPA yaratadi (nomi default'da `keda-hpa-{ScaledObject nomi}`), shuningdek 0 <-> 1 ni boshqaradi.
- **metrics adapter**: Kubernetes'ning `external.metrics.k8s.io` API'sini taqdim etadi. HPA yaratilgan External metrika uchun qiymatni aynan shu API'dan oladi.
- **admission webhook**'lar: ScaledObject manifestini yaratish vaqtida tekshiradi.

Foydalanuvchi uchun asosiy obyekt `ScaledObject`: u workload'ni (`scaleTargetRef`: Deployment, StatefulSet yoki scale subresource'li istalgan CR), **scaler** turlari ro'yxatini (`triggers`) va chegaralarni belgilaydi. Alohida `ScaledJob` esa navbatdagi har xabar uchun Job ishga tushirishni boshqaradi (60-dars), lekin bu darsda faqat ScaledObject.

```mermaid
flowchart LR
  R["Redis ro'yxati 'jobs'"] --> S["KEDA scaler (redis)"]
  S --> O["keda-operator: faollik 0 <-> 1"]
  S --> M["metrics adapter (external.metrics.k8s.io)"]
  M --> H["HPA keda-hpa-consumer (1 <-> N)"]
  O --> D["Deployment consumer"]
  H --> D
```

### Ikki bosqich: activation va scaling

KEDA qarori ikki qismga bo'linadi (hujjatdagi terminlar):

- **Activation** (0 <-> 1): KEDA operatori scaler'ning `IsActive` natijasiga qarab workload'ni 0 dan `max(1, minReplicaCount)` ga oshiradi yoki 0 ga tushiradi. Faollik chegarasi `activation...` parametrida (Redis uchun `activationListLength`, default 0): metrika bu qiymatdan **qat'iy katta** bo'lsagina scaler faol. Faollik qiymati scaling qiymatidan ustun.
- **Scaling** (1 <-> N): KEDA yaratgan HPA External metrikani (masalan, `listLength` o'rtacha target) 71-darsdagi algoritm bilan hisoblaydi.

Nega bunday ajratish kerak? HPA metrikani **pod'lar bo'yicha o'rtacha** deb hisoblaydi, 0 pod bo'lsa bo'linadigan narsa yo'q. Bu real klasterda ham ko'rinadi (pastda). `minReplicaCount >= 1` bo'lsa, scaler har doim faol va activation ahamiyatsiz.

### Asosiy ScaledObject maydonlari

| Maydon | Default | Ma'nosi |
|---|---|---|
| `pollingInterval` | 30 | KEDA scaler'dan faollikni necha soniyada tekshiradi (workload 0 da turganda aynan shu) |
| `cooldownPeriod` | 300 | oxirgi faol trigger'dan keyin 1 -> 0 gacha kutish |
| `initialCooldownPeriod` | 0 | ScaledObject yaratilgandan keyin cooldown boshlanishini kechiktiradi |
| `minReplicaCount` | 0 | pastki chegara |
| `maxReplicaCount` | 100 | yuqori chegara |
| `idleReplicaCount` | e'tiborsiz | faol bo'lmaganda 0 emas shu songa tushish (min'dan kichik bo'lishi kerak) |
| `fallback` | yo'q | metrika olinmaganda `failureThreshold` dan keyin `replicas` ga o'tish |
| `advanced.horizontalPodAutoscalerConfig` | | HPA nomi va `behavior` (71-dars) |

Redis ro'yxati uchun trigger: `address`, `listName`, `listLength` (target, default `"5"`) va `activationListLength`. Parol va foydalanuvchi to'g'ridan-to'g'ri manifestga emas, `passwordFromEnv` yoki `TriggerAuthentication` orqali beriladi.

## Chuqurroq: kechikishlar, to'qnashuvlar va xavfsizlik

### HPA nuqtai nazaridan

KEDA yaratgan HPA oddiy `autoscaling/v2` HPA, faqat metrika turi `External` va target `AverageValue`. 71-darsdagi hamma qoida shu yerda ham amal qiladi: har 15 soniyada hisob, `ceil(jami / target)` (pod boshiga qiymat target'dan tolerance 0.1 dan ko'p farq qilsa), scale-up policy'lar (`Pods 4` / `Percent 100` har 15 soniya), scale-down'da 300 soniyalik stabilizatsiya oynasi, eng katta metrika yutadi. Navbat uzunligi pod qo'shilganda qisqaradi: bu 71-darsdagi "metrika pod soniga teskari" farazini bajaradi, shuning uchun jami / target formulasi bu yerda yaxshi ishlaydi.

KEDA sizga HPA'ni boshqarish uchun `advanced.horizontalPodAutoscalerConfig.behavior` ni beradi: scale-down'ni sekinlashtirish yoki scale-up policy'sini o'zgartirish uchun. Bu faqat 1 <-> N oralig'iga tegishli: 0 ga tushishni `cooldownPeriod` boshqaradi.

### Kechikish zanjiri: 0 dan birinchi xabargacha

Navbat 0 pod bilan turganda, birinchi xabar kelganda: scaler'ni tekshirish (`pollingInterval`, ko'pi bilan 30 soniya), KEDA workload'ni 1 ga oshiradi, pod yaratiladi (scheduler, image pull, hayot sikli, 50-dars), konteyner ishga tushadi va tayyor bo'ladi (54-dars). Ya'ni 30-60 soniyadan daqiqagacha, node yetmasa node qo'shilishini ham kutadi (73-dars). Shu sababli `minReplicaCount: 0` yaxshi, agar kechikish xabar uchun muhim bo'lmasa (fon vazifalar). Kechikish muhim bo'lsa `minReplicaCount: 1` qo'yiladi. Laboratoriyada ikkala variant narxi taqqoslanadi.

### Navbat sifatida to'g'ri sozlash: `listLength` nima

`listLength` - pod boshiga ruxsat etilgan navbat. Agar bitta pod sekundiga bitta xabar ishlasa va `listLength: 20` bo'lsa, doimiy ish rejimida xabar navbatda qariyb 20 soniya kutadi. `listLength` ni xabarning ruxsat etilgan kutish vaqtidan (kutish soniya x pod tezligi) chiqarish kerak, "qiziqarli" qiymatdan emas. Juda kichik qiymat (`5`, default) ko'p pod ochadi va ularning startup xarajati oshadi, juda katta qiymat esa kutishni uzaytiradi.

### Xavfsizlik va ishonchlilik

- **Scale-down vaqtida xabar yo'qolmasligi.** Pod o'chirilganda u xabar ustida ishlayotgan bo'lishi mumkin. Consumer SIGTERM'ni tutib, joriy xabarni tugatishi va `terminationGracePeriodSeconds` yetarli bo'lishi shart (55-dars). Xabarlar kamida bir marta (at-least-once) yetkazilsin va qayta ishlash idempotent bo'lsin.
- **Metrika manbai ishlamasa.** `fallback` yo'q bo'lsa HPA `ScalingActive: False` bo'ladi va replica soni qotib qoladi: xavfsiz sonni `fallback.replicas` bilan belgilang.
- **Bitta workload, bitta autoscaler.** KEDA yaratgan HPA bilan qo'lda yaratilgan HPA to'qnashadi. Bir nechta trigger bitta ScaledObject'da bo'lsin.
- **Pause.** Texnik ishlarda `autoscaling.keda.sh/paused: "true"` joriy sonni qotiradi, `paused-replicas: "N"` esa workload'ni N ga keltirib to'xtatadi. Ikki yo'nalishni alohida (`paused-scale-in`, `paused-scale-out`) ham to'xtatish mumkin.
- **Ma'lumotlar bazasi parollari.** Trigger'dagi parolni manifestga yozmang: `TriggerAuthentication` va Secret orqali bering (61-dars, 115-dars).

## Misol: navbat modeli va real klaster

### Navbat, HPA va KEDA modelda

Laboratoriyada KEDA ham, External metrika ham yo'q: `ops.k8s` HPA modeli faqat Resource va ContainerResource turlarini biladi. Shuning uchun quyida KEDA + HPA zanjiri oddiy TypeScript'da, har sekund (tick) bilan modellashtirilgan (o'quv modeli): navbat, `pollingInterval`, 0 <-> 1 ni KEDA ("operator"), 1 <-> N ni HPA (har 15 s `ceil(navbat / listLength)`, tolerance 0.1, 300 soniyalik scale-down oynasi, default scale-up policy'lari). Har pod sekundiga bitta xabar ishlaydi (`mu = 1`). 60-soniyadan boshlab 60 soniya davomida sekundiga 10 xabar keladi (jami 600). Jadvalda to'rt sozlama.

```ops run
// KEDA + HPA modeli: navbat (masalan Redis ro'yxati) va worker pod'lar. Tick = 1 s, deterministik.
type Cfg = { listLength: number; polling: number; cooldown: number; min: number; max: number; startup: number; mu: number };
function sim(cfg: Cfg, arrivals: (t: number) => number, T = 1200) {
  let queue = 0, replicas = cfg.min, ready = cfg.min, lastActive = -1e9, metric = 0;
  const starting: number[] = [], recs: { t: number; r: number }[] = [], added: { t: number; n: number }[] = [];
  const out: { t: number; q: number; r: number; ready: number }[] = [];
  for (let t = 0; t < T; t++) {
    queue = Math.max(0, queue + arrivals(t) - ready * cfg.mu);
    while (starting.length && starting[0] <= t) { starting.shift(); ready++; }
    if (t % cfg.polling === 0) {                                          // KEDA operatori
      metric = queue;
      if (metric > 0) lastActive = t;
      if (replicas === 0 && metric > 0) { replicas = Math.max(1, cfg.min); starting.push(t + cfg.startup); }          // 0 -> 1: KEDA o'zi
      if (replicas > 0 && cfg.min === 0 && metric === 0 && t - lastActive >= cfg.cooldown) { replicas = 0; ready = 0; starting.length = 0; } // 1 -> 0
    }
    if (t % 15 === 0 && replicas > 0) {                                   // HPA: External metrika, AverageValue (replica_calculator getPerPodReplicas)
      let want = Math.abs(metric / replicas / cfg.listLength - 1) <= 0.1 ? replicas : Math.ceil(metric / cfg.listLength);
      want = Math.min(cfg.max, Math.max(1, want));
      recs.push({ t, r: want });
      const hi = Math.max(...recs.filter((x) => x.t > t - 300).map((x) => x.r));  // scaleDown: oxirgi 300 s dagi eng katta tavsiya
      if (want < replicas) want = Math.min(replicas, hi);
      if (want > replicas) {                                              // default scaleUp: max(+4 pod, +100%) / 15 s
        const start = replicas - added.filter((e) => e.t > t - 15).reduce((a, e) => a + e.n, 0);
        want = Math.min(want, Math.max(start + 4, start * 2));
        for (let i = replicas; i < want; i++) starting.push(t + cfg.startup);
        added.push({ t, n: want - replicas });
      }
      if (want < replicas) ready = Math.min(ready, want);
      replicas = want;
    }
    out.push({ t, q: queue, r: replicas, ready });
  }
  return out;
}
const burst = (t: number) => (t >= 60 && t < 120 ? 10 : 0);            // 60 s ichida 600 xabar
const base: Cfg = { listLength: 20, polling: 30, cooldown: 300, min: 0, max: 30, startup: 20, mu: 1 };
const rows: any[] = [];
for (const [name, cfg] of [["listLength 20", base], ["listLength 5", { ...base, listLength: 5 }], ["listLength 20, min 1", { ...base, min: 1 }], ["listLength 20, startup 60 s", { ...base, startup: 60 }]] as [string, Cfg][]) {
  const h = sim(cfg, burst);
  const firstReady = h.find((x) => x.ready > 0)?.t ?? -1;
  rows.push({ sozlama: name, "birinchi pod tayyor (s)": firstReady, "max navbat": Math.round(Math.max(...h.map((x) => x.q))), "max pod": Math.max(...h.map((x) => x.r)), "navbat bo'shadi (s)": h.find((x) => x.t > 120 && x.q === 0)?.t ?? -1, "0 pod (s)": h.find((x) => x.t > 120 && x.r === 0)?.t ?? "-" });
}
ops.table(rows);
const h = sim(base, burst).filter((x) => x.t % 30 === 0 && x.t <= 600);
ops.plot({ navbat: h.map((x) => [x.t, x.q]), "pod x10": h.map((x) => [x.t, x.r * 10]) }, { width: 60, height: 12, title: "listLength 20" });
```

```text
 sozlama                     | birinchi pod tayyor (s) | max navbat | max pod | navbat bo'shadi (s) | 0 pod (s)
-----------------------------+-------------------------+------------+---------+---------------------+-----------
 listLength 20               | 80                      | 525        | 26      | 157                 | 450
 listLength 5                | 80                      | 486        | 30      | 152                 | 450
 listLength 20, min 1        | 0                       | 504        | 25      | 156                 | -
 listLength 20, startup 60 s | 120                     | 600        | 30      | 197                 | 480
listLength 20
520 |            *
    |
    |
    |
    |
    |         *     o  o  o  o  o  o o  o  o  o
    |
    |            o
    |               *
    |
    |         o
  0 |o  o  o           *  *  *  *  * *  *  *  *  o  o  o  o  o  o
    +------------------------------------------------------------
     0                                                        600
* navbat   o pod x10
```

Birinchi qatorda: yuk 60-soniyada boshlandi, KEDA uni 60-soniyada ko'rdi (30 soniyalik polling bilan mos tushdi), pod 20 soniyada tayyor bo'ldi (80-soniya), navbat 525 gacha o'sdi va HPA 26 gacha pod ochdi. Navbat 157-soniyada bo'shadi, lekin pod'lar 450-soniyagacha turadi: oldin HPA'ning 300 soniyalik oynasi, keyin KEDA'ning cooldown'i. `listLength 5` ko'proq pod ochadi (30, maksimum) lekin navbat deyarli bir xil tez bo'shadi: o'sish tezligini bu yerda scale-up policy'si (har 15 soniyada 4 pod yoki 2 baravar) va pod startup cheklaydi, ya'ni target'ni kichraytirish tezlashtirmaydi. `min 1` birinchi pod'ni nolinchi soniyadan beradi, `startup 60 s` esa hammasini 40 soniyaga kechiktiradi va navbat 600 ga yetadi.

### Min 0 narxi va foydasi

Endi ikki to'lqin (60-120 s va 1800-1860 s) va uchta sozlama: pod-soniya (replica x vaqt) va ikkinchi to'lqinda birinchi pod qancha vaqtda tayyor bo'lishi.

```ops run
// KEDA + HPA modeli: navbat (masalan Redis ro'yxati) va worker pod'lar. Tick = 1 s, deterministik.
type Cfg = { listLength: number; polling: number; cooldown: number; min: number; max: number; startup: number; mu: number };
function sim(cfg: Cfg, arrivals: (t: number) => number, T = 1200) {
  let queue = 0, replicas = cfg.min, ready = cfg.min, lastActive = -1e9, metric = 0;
  const starting: number[] = [], recs: { t: number; r: number }[] = [], added: { t: number; n: number }[] = [];
  const out: { t: number; q: number; r: number; ready: number }[] = [];
  for (let t = 0; t < T; t++) {
    queue = Math.max(0, queue + arrivals(t) - ready * cfg.mu);
    while (starting.length && starting[0] <= t) { starting.shift(); ready++; }
    if (t % cfg.polling === 0) {
      metric = queue;
      if (metric > 0) lastActive = t;
      if (replicas === 0 && metric > 0) { replicas = Math.max(1, cfg.min); starting.push(t + cfg.startup); }
      if (replicas > 0 && cfg.min === 0 && metric === 0 && t - lastActive >= cfg.cooldown) { replicas = 0; ready = 0; starting.length = 0; }
    }
    if (t % 15 === 0 && replicas > 0) {
      let want = Math.abs(metric / replicas / cfg.listLength - 1) <= 0.1 ? replicas : Math.ceil(metric / cfg.listLength);
      want = Math.min(cfg.max, Math.max(1, want));
      recs.push({ t, r: want });
      const hi = Math.max(...recs.filter((x) => x.t > t - 300).map((x) => x.r));
      if (want < replicas) want = Math.min(replicas, hi);
      if (want > replicas) {
        const start = replicas - added.filter((e) => e.t > t - 15).reduce((a, e) => a + e.n, 0);
        want = Math.min(want, Math.max(start + 4, start * 2));
        for (let i = replicas; i < want; i++) starting.push(t + cfg.startup);
        added.push({ t, n: want - replicas });
      }
      if (want < replicas) ready = Math.min(ready, want);
      replicas = want;
    }
    out.push({ t, q: queue, r: replicas, ready });
  }
  return out;
}
// Ikki to'lqin (60-120 s va 1800-1860 s): min 0 va min 1 narxi va kechikishi
const bursts = (t: number) => ((t >= 60 && t < 120) || (t >= 1800 && t < 1860) ? 10 : 0);
const base: Cfg = { listLength: 20, polling: 30, cooldown: 300, min: 0, max: 30, startup: 20, mu: 1 };
const rows: any[] = [];
for (const [name, cfg] of [["min 0, startup 20 s", base], ["min 0, startup 60 s", { ...base, startup: 60 }], ["min 1, startup 20 s", { ...base, min: 1 }]] as [string, Cfg][]) {
  const h = sim(cfg, bursts, 2400);
  const podSec = h.reduce((a, x) => a + x.r, 0);
  const second = h.find((x) => x.t >= 1800 && x.ready > 0)?.t ?? -1;
  rows.push({ sozlama: name, "pod-soniya": podSec, "0 pod (% vaqt)": Math.round((100 * h.filter((x) => x.r === 0).length) / h.length), "2-to'lqinda birinchi pod tayyor (s)": second - 1800, "max navbat": Math.round(Math.max(...h.map((x) => x.q))) });
}
ops.table(rows);
```

```text
 sozlama             | pod-soniya | 0 pod (% vaqt) | 2-to'lqinda birinchi pod tayyor (s) | max navbat
---------------------+------------+----------------+-------------------------------------+------------
 min 0, startup 20 s | 16950      | 68             | 20                                  | 525
 min 0, startup 60 s | 21450      | 65             | 60                                  | 600
 min 1, startup 20 s | 18120      | 0              | 0                                   | 504
```

Modelda ikki to'lqin orasida `min 0` vaqtning qariyb 2/3 qismida 0 pod bilan turadi, ammo to'lqinlar katta bo'lgani uchun umumiy pod-soniya `min 1` dan faqat 6% kam (16 950 va 18 120). Haqiqiy foyda to'lqinlar orasidagi bo'sh vaqt uzayganda katta bo'ladi, narxi esa ikkinchi to'lqinning birinchi pod'i 20 yoki 60 soniya kech tayyor bo'lishi. Ya'ni "0 ga tushish" tejash, lekin kechikish evaziga. Bu model: real tejamkorlik pod hajmiga va to'lqinlar chastotasiga bog'liq.

### Real k3s: External metrika va KEDA'siz klaster

Bu klasterda KEDA yo'q (o'rnatmaymiz), shuning uchun u nima qo'shishini teskari tomondan ko'ramiz. Avval bu klasterda `external.metrics.k8s.io` API'si mavjudmi: faqat `metrics.k8s.io` (metrics-server) bor.

```bash
kubectl get apiservices | grep -i metrics
kubectl apply -f external-hpa.yaml     # HPA: type External, queue-length, AverageValue 20
kubectl -n l74 get hpa
kubectl -n l74 get hpa consumer -o jsonpath='{.status.conditions[?(@.type=="ScalingActive")].message}'
```

```text
v1beta1.metrics.k8s.io              kube-system/metrics-server   True        127m
NAME       REFERENCE             TARGETS              MINPODS   MAXPODS   REPLICAS   AGE
consumer   Deployment/consumer   <unknown>/20 (avg)   1         5         1          45s
the HPA was unable to compute the replica count: unable to get external metric l74/queue-length/&LabelSelector{MatchLabels:map[string]string{queue: jobs,},MatchExpressions:[]LabelSelectorRequirement{},}: unable to fetch metrics from external metrics API: the server could not find the requested resource (get queue-length.external.metrics.k8s.io)
```

HPA obyekti qabul qilindi (API External metrikani biladi), lekin metrikani beradigan `external.metrics.k8s.io` yo'q: `<unknown>/20 (avg)` va `FailedGetExternalMetric`. KEDA'ning metrics adapter'i aynan shu API'ni to'ldiradi, HPA'ni esa KEDA operatorining o'zi ScaledObject'dagi trigger'dan yaratadi: qo'lda yozish shart emas. ScaledObject'ning o'zini ham sinaymiz:

```yaml
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata: { name: consumer, namespace: l74 }
spec:
  scaleTargetRef: { name: consumer }
  minReplicaCount: 0
  maxReplicaCount: 30
  pollingInterval: 30
  cooldownPeriod: 300
  triggers:
  - type: redis
    metadata: { address: "redis.l74:6379", listName: jobs, listLength: "20", activationListLength: "0" }
```

```bash
kubectl apply --dry-run=server -f scaledobject.yaml
```

```text
error: resource mapping not found for name: "consumer" namespace: "l74" from "scaledobject.yaml": no matches for kind "ScaledObject" in version "keda.sh/v1alpha1"
ensure CRDs are installed first
```

Manifest KEDA o'rnatilgan klasterda ishlaydi: CRD yo'q bo'lsa, API server tur nomini bilmaydi (VPA bilan bir xil holat, 72-dars). Redis manzili namuna: bu klasterda Redis yo'q. Production uchun spetsifikatsiyaga yana ikki blok qo'shiladi: metrika manbai tushganda xavfsiz replica soni va HPA'ning scale-down oynasi.

```yaml
spec:
  fallback: { failureThreshold: 3, replicas: 6 }
  advanced:
    horizontalPodAutoscalerConfig:
      behavior:
        scaleDown: { stabilizationWindowSeconds: 120 }
```

### Mashq: KEDA va HPA qarori

Starter faqat `ceil(queue / listLength)` ni hisoblaydi: activation, 10% tolerance va cooldown'ni bilmaydi.

```ops run
type S = {
  queue: number;       // navbatdagi xabarlar
  current: number;     // hozirgi replica soni
  listLength: number;  // scaler'ning target'i: pod boshiga xabar (AverageValue)
  activation: number;  // activationListLength: 0 <-> 1 chegarasi
  min: number;         // minReplicaCount
  max: number;         // maxReplicaCount
  idleFor: number;     // navbat necha soniyadan beri "faol emas"
  cooldown: number;    // cooldownPeriod
};

// KEDA + HPA: keyingi replica soni. 0 <-> 1 ni KEDA operatori hal qiladi, 1 <-> N ni HPA.
function desiredReplicas(s: S): number {
  // TODO: 0 -> 1 faqat queue > activation bo'lsa; 1 -> 0 faqat min = 0, navbat faol emas va idleFor >= cooldown;
  //       HPA qismida AverageValue va tolerance 0.1: pod boshiga navbat target'dan 10% dan kam farq qilsa o'zgarmaydi.
  const want = Math.ceil(s.queue / s.listLength);
  return Math.min(s.max, Math.max(s.min, want));
}

const base: S = { queue: 0, current: 0, listLength: 20, activation: 0, min: 0, max: 30, idleFor: 0, cooldown: 300 };
console.log("navbat 600, 2 pod:", desiredReplicas({ ...base, queue: 600, current: 2 }));
console.log("navbat 25, 0 pod:", desiredReplicas({ ...base, queue: 25 }));
```

```ops test
const b: S = { queue: 0, current: 0, listLength: 20, activation: 0, min: 0, max: 30, idleFor: 0, cooldown: 300 };
check("0 pod, navbat 3 > activation 0: KEDA 1 ga oshiradi", () => desiredReplicas({ ...b, queue: 3 }) === 1);
check("0 pod, navbat activation'dan oshmasa (5, activation 10): 0 da qoladi", () =>
  desiredReplicas({ ...b, queue: 5, activation: 10 }) === 0);
check("HPA: 4 pod, navbat 400, listLength 20 -> 20", () => desiredReplicas({ ...b, current: 4, queue: 400 }) === 20);
check("tolerance: 5 pod, navbat 105 (pod boshiga 21, target 20) o'zgarmaydi", () =>
  desiredReplicas({ ...b, current: 5, queue: 105 }) === 5);
check("maxReplicaCount bilan kesiladi: navbat 10000 -> 30", () => desiredReplicas({ ...b, current: 6, queue: 10000 }) === 30);
check("1 -> 0: navbat bo'sh, cooldown tugamaguncha 1 pod (idleFor 100), tugagach 0 (idleFor 300)", () =>
  desiredReplicas({ ...b, current: 3, queue: 0, idleFor: 100 }) === 1 && desiredReplicas({ ...b, current: 3, queue: 0, idleFor: 300 }) === 0);
```

## Qachon qo'llamaslik kerak

- **Yuk CPU va xotira bilan o'lchansa.** Veb servisda CPU HPA yetarli. KEDA qo'shimcha komponentlar (operator, adapter, webhook) va ular uchun javobgarlik degani.
- **Past kechikish talab qilinadigan servislarda `min 0`.** 0 dan birinchi xabargacha 30-60+ soniya: foydalanuvchiga ko'rinadigan API uchun bu qabul qilinmaydi. `minReplicaCount: 1` yoki oddiy HPA.
- **Navbat tezligini cheklaydigan tashqi omil.** Consumer tashqi API'ning rate limit'iga tiralgan bo'lsa, pod qo'shish navbatni tezlashtirmaydi, faqat xatolarni ko'paytiradi. `maxReplicaCount` ni shu limit bo'yicha qo'ying.
- **Tartib muhim bo'lgan navbatlar.** Bitta partition yoki ketma-ket qayta ishlashga bog'liq consumer'lar (Kafka partition soni) ko'p pod ochishdan foyda ko'rmaydi: replica soni partition sonidan oshmasin.
- **Metrika manbaiga ishonch past bo'lsa.** KEDA navbatni har polling'da so'raydi. Manba sekin yoki ishonchsiz bo'lsa, `fallback` va timeout sozlanmaguncha scale xatti-harakati noaniq.
- **Bir workload uchun bir nechta autoscaler.** KEDA va qo'lda yozilgan HPA yoki VPA bir xil resurs bo'yicha to'qnashadi.

## Production'da

1. **Avval navbat kutish vaqtini o'lchang, keyin `listLength` ni tanlang.** `listLength` = ruxsat etilgan kutish soniyasi x bitta pod tezligi. Default `5` ko'p servislar uchun mos emas.
2. **`minReplicaCount` ni biznesga qarab qo'ying.** Fon vazifalarda 0, foydalanuvchi kutadigan ishda 1 yoki 2. Startup vaqtini (image pull, readiness) kamaytirish 0 dan ko'tarilish narxini ham kamaytiradi (54-dars, 73-dars).
3. **`maxReplicaCount` va resurs limitlarini hisoblang.** Navbat ming xabar bo'lsa KEDA 100 gacha pod ochadi: bazaning ulanish limiti, tashqi API va namespace ResourceQuota'si shuncha pod'ga chidashi kerak.
4. **`fallback` ni yoqing.** Metrika manbasi tushganda HPA xavfsiz holatga o'tsin (`failureThreshold`, `replicas`).
5. **Graceful shutdown (55-dars).** Consumer SIGTERM'da joriy xabarni tugatadi va qaytarilmagan xabarni qayta navbatga qo'yadi, `terminationGracePeriodSeconds` uzoq xabarlardan katta bo'lsin.
6. **Scale-down'ni ehtiyotkor qiling.** `advanced.horizontalPodAutoscalerConfig.behavior.scaleDown` bilan oynani va policy'larni o'rnating (71-dars): navbat bir lahza bo'shaganda pod'lar yo'qolmasin.
7. **Pause'ni deploy va migratsiyalarda ishlating.** Maintenance paytida `autoscaling.keda.sh/paused-replicas` bilan scale'ni qotiring, so'ng annotatsiyani olib tashlang.
8. **Kuzating.** HPA conditions va KEDA operator loglari (`ScaledObject` holatlari `Ready`, `Active`, `Fallback`) hamda navbat uzunligi va eng eski xabar yoshi: bular alertga mos (observability moduli, 93-105-darslar).

## Xulosa

- CPU bo'yicha HPA kutib turadigan consumer'ni scale qila olmaydi: kerakli metrika navbat uzunligi kabi tashqi hodisa. HPA'ning External metrikasi buning uchun bor, ammo `external.metrics.k8s.io` API'sini KEDA metrics adapter'i beradi (real klasterda adapter'siz `FailedGetExternalMetric`).
- KEDA ikki bosqichli: activation (0 <-> 1, KEDA operatori, `activation...` chegarasi qat'iy katta bo'lsa) va scaling (1 <-> N, KEDA yaratgan `keda-hpa-...`, AverageValue, 71-darsdagi algoritm).
- ScaledObject default'lari: `pollingInterval` 30, `cooldownPeriod` 300 (faqat 1 -> 0), `minReplicaCount` 0, `maxReplicaCount` 100; `fallback` metrika yo'qolganda xavfsiz replica sonini beradi; `advanced` HPA behavior'ini sozlaydi.
- `listLength` navbatda ruxsat etilgan kutish bilan bog'liq (pod boshiga navbat), `min 0` pulni tejaydi, lekin 0 dan ko'tarilish kechikishi bor: modelda to'lqin orasida 0 pod, ammo birinchi pod 20-60 soniya kech.
- Bir workload'ga bitta autoscaler; consumer graceful shutdown'ni bilsin va qayta ishlash idempotent bo'lsin.
