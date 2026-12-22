---
n: 112
slug: chaos
title: "Chaos engineering"
summary: "Chaos engineering nima va nima emas: tasodifiy sindirish emas, steady state'ga asoslangan gipotezani real hodisa bilan sinash. Principles of Chaos'ning beshta amaliyoti (steady state atrofida gipoteza, real hodisalarni o'zgartirish, production'da sinash, avtomatlash, blast radius'ni kichik tutish). Chaos Mesh CRD'lari: PodChaos (pod-failure, pod-kill, container-kill), NetworkChaos, Schedule, Workflow; selector va mode orqali blast radius. Laboratoriya modelida tajribalar: bitta pod o'ldirilganda 3 replika nega steady state'ni buzadi va 4 replika saqlaydi, latency kiritish nega pod o'ldirishdan xavfliroq, queueLimit bilan tiklanish. Real k3s'da pod'ni majburan o'chirish va mijoz so'rovlarini sanash. Gameday va tajriba checklisti."
duration: 55
sources:
  - id: chaos-principles
    note: "Steady state ta'rifi va besh amaliyot: gipoteza, real hodisalar, production, avtomatlash, blast radius"
  - id: chaos-mesh
    note: "PodChaos, NetworkChaos, Schedule va Workflow hujjatlari; selector turlari, mode qiymatlari, duration maydoni, pod-failure izohlari"
quiz:
  - q: "Jamoa 'kelasi hafta production'da tasodifiy pod'larni o'chirib ko'ramiz' dedi. Principles of Chaos nuqtai nazaridan birinchi qadam nima bo'lishi kerak?"
    options:
      - "Eng muhim servisning bitta pod'ini o'chirib, nima sinishini kuzatish"
      - "Steady state'ni o'lchanadigan chiqishda belgilab, gipoteza yozish"
      - "Hamma servisga PodDisruptionBudget qo'yib, o'chirishdan himoyalash"
      - "Chaos Mesh o'rnatib, Dashboard'da birinchi tajribani yaratish"
    answer: 1
    explain: "Chaos engineering tajriba: avval steady state (throughput, xato ulushi, latency persentillari) o'lchanadi, so'ng 'bu hodisa paytida ham saqlanadi' gipotezasi yoziladi. Asbob (Chaos Mesh) keyin keladi, tajribasiz o'chirish esa shunchaki sindirish. PDB voluntary eviction'dan himoya qiladi, majburan o'chirishdan emas."
  - q: "Laboratoriyada 3 replika, 200 rps (har replika 100 rps ko'taradi), bitta pod o'ldirildi. Xato 0%, lekin steady state buzildi. Sabab nima va nima qilish kerak?"
    options:
      - "Retry'lar kam sozlangan: retry sonini oshirib, sekin so'rovlarni qayta yuborish"
      - "Service yukni teng taqsimlamayapti: boshqa turdagi Service'ga almashtirish kerak"
      - "Tajriba noto'g'ri o'lchangan: xato 0% bo'lsa steady state buzilmagan hisoblanadi"
      - "2 replika sig'imi 200 rps yukka teng bo'lib, p99 buzildi; replika qo'shish kerak"
    answer: 3
    explain: "Steady state'da p99 < 500 ms ham bor edi. 2 replika x 100 rps = 200 rps, yuk esa 200: navbat hockey stick qismiga kirdi (111-dars) va p99 518 ms bo'ldi. 4 replika bilan qolgan 3 tasi 300 rps ko'taradi va gipoteza saqlanadi."
  - q: "Laboratoriyada +300 ms latency kiritish (timeout 1 s, retry 2, navbat chegarasi yo'q) tajribasi tugaganidan keyin ham throughput nol bo'lib qoldi. Pod o'ldirish esa bunday qilmadi. Nega?"
    options:
      - "Sekin javob worker'larni band qilib, navbat va retry o'z-o'zini kuchaytiradi"
      - "Latency kiritish pod'larning jarayonini buzadi va ular qayta ishga tushmay qoladi"
      - "Latency tajribasi aslida tugamagan: kechikish Chaos Mesh o'chirilguncha qoladi"
      - "Kubernetes o'lgan pod'ni tiklaydi, sekin pod'ni ham restart qilishi kerak edi"
    answer: 0
    explain: "Bog'liq servis sekinlashsa har so'rov uzoqroq worker'ni ushlab turadi. Sig'im pasayadi, kutish o'sadi, mijoz timeout bilan retry yuboradi va navbat behuda ish bilan to'ladi. Hodisa to'xtasa ham kirish tezligi sig'imdan yuqori qoladi. queueLimit ortiqchani rad etadi va 60-soniyada tizim tiklandi. Pod o'ldirish sig'imni kamaytiradi, lekin so'rovlarni sekinlashtirmaydi."
  - q: "PodChaos manifestida `action: pod-failure`, `mode: one` bor, lekin `duration` yozilmagan. Chaos Mesh hujjatiga ko'ra nima bo'ladi?"
    options:
      - "Nosozlik bir marta kiritilib, default 30 soniyadan keyin o'zi o'chadi"
      - "Manifest rad etiladi, chunki `pod-failure` uchun `duration` majburiy maydon"
      - "Nosozlik tajriba to'xtatilguncha yoki o'chirilguncha faol bo'lib turaveradi"
      - "Pod bir marta qayta ishga tushadi va tajriba shu bilan tugagan hisoblanadi"
    answer: 2
    explain: "Hujjat: pod-failure uchun duration'ni tushirib qoldirsangiz, fault siz to'xtatmaguningizcha yoki tajribani o'chirmaguningizcha faol turadi. Shuning uchun xavfsizlik uchun har doim duration yozing va abort yo'lini biling."
  - q: "Production'da birinchi marta chaos tajribasi o'tkaziladi. Qaysi reja blast radius'ni to'g'ri cheklaydi?"
    options:
      - "Barcha namespace'lar, `mode: all`, duration'siz, trafik kam bo'lgan kechada"
      - "Bitta pod, aniq selector, qisqa duration, steady state kuzatuvi va to'xtatish"
      - "Faqat staging'da o'tkazish, chunki production'dagi har qanday tajriba incident"
      - "Hech kimni ogohlantirmay o'tkazish, chunki shunda haqiqiy reaksiya ko'rinadi"
    answer: 1
    explain: "Principles of Chaos blast radius'ni minimal tutishni talab qiladi: tor selector, kichik mode, qisqa duration va kuzatuv. Staging production trafigini takrorlamaydi (tamoyil production'da sinashni tavsiya qiladi), jamoani ogohlantirmaslik esa xavfsizlik emas. Hammasini birdan o'chirish tajriba emas, incident."
  - q: "Real k3s'da 3 replikali Deployment'dan bitta pod majburan o'chirildi (`--grace-period=0 --force`), mijoz 400 so'rovdan 0 tasini yo'qotdi. Avvalgi urinishda 1 ta yo'qotgan edi. Xulosa qaysi?"
    options:
      - "Tizim yo'qotishsiz ishlashi isbotlandi: tajribani yopib, boshqasiga o'tish kerak"
      - "Birinchi urinishdagi yo'qotish o'lchash xatosi, uni natijadan chiqarib tashlash kerak"
      - "Xato oynasi bor va tasodifiy: tajribani takrorlab, natijani SLO bilan solishtirish kerak"
      - "Yo'qotish nol chiqqani uchun replikalar sonini endi bemalol 1 ga tushirish mumkin"
    answer: 2
    explain: "Endpoint o'zgarishi tarqalguncha qisqa oyna bor: undagi so'rovlarning ba'zilari o'lgan pod'ga yetadi. Bir tajriba isbot emas, shuning uchun tajribalar takrorlanadi va avtomatlashtiriladi. Yo'qotish kichik, lekin nolga teng deb bo'lmaydi: u SLO budjetidan qancha yeyishini hisoblang (107-dars)."
task:
  title: "Chaos tajribasi uchun hisob va tekshiruv"
  prompt: |
    Ikkita funksiya yozing:

    - `minReplicas(rps, perReplicaRps, lost, maxRho)` - `lost` ta replika yo'qolganda ham qolganlarning yuklama ulushi `maxRho` dan oshmasligi uchun kerakli minimal replika soni: `ceil(rps / (perReplicaRps x maxRho)) + lost`.
    - `firstViolation(windows, limits)` - `windows` massividagi (har biri `{ t, errorRate, p99 }`) birinchi steady state'ni buzgan oynaning `t` qiymatini qaytaradi, buzilish bo'lmasa `-1`. Oyna buzilgan, agar `errorRate >= limits.maxError` yoki `p99 >= limits.maxP99` bo'lsa.

    Starter `lost` ni hisobga olmaydi va faqat xato ulushini tekshiradi. Testlar qo'lda tuzilgan oynalar va `ops.chaos.experiment` natijalari bilan solishtiradi.
  lang: ts
  starter: |
    // Yo'qotishdan keyin ham maxRho dan oshmaydigan minimal replika soni.
    function minReplicas(rps: number, perReplicaRps: number, lost: number, maxRho: number): number {
      // TODO: lost ta replika yo'qolishini hisobga oling
      return Math.ceil(rps / (perReplicaRps * maxRho));
    }

    type Win = { t: number; errorRate: number; p99: number };
    // Birinchi buzilgan oynaning t qiymati yoki -1.
    function firstViolation(windows: Win[], limits: { maxError: number; maxP99: number }): number {
      // TODO: p99 ni ham tekshiring
      const w = windows.find((x) => x.errorRate >= limits.maxError);
      return w ? w.t : -1;
    }

    console.log(minReplicas(200, 100, 1, 0.8));
    console.log(firstViolation([{ t: 0, errorRate: 0, p99: 200 }, { t: 10, errorRate: 0, p99: 700 }], { maxError: 0.01, maxP99: 500 }));
  solution: |
    // Yo'qotishdan keyin ham maxRho dan oshmaydigan minimal replika soni.
    function minReplicas(rps: number, perReplicaRps: number, lost: number, maxRho: number): number {
      return Math.ceil(rps / (perReplicaRps * maxRho)) + lost;
    }

    type Win = { t: number; errorRate: number; p99: number };
    // Birinchi buzilgan oynaning t qiymati yoki -1.
    function firstViolation(windows: Win[], limits: { maxError: number; maxP99: number }): number {
      const w = windows.find((x) => x.errorRate >= limits.maxError || x.p99 >= limits.maxP99);
      return w ? w.t : -1;
    }

    console.log(minReplicas(200, 100, 1, 0.8));
    console.log(firstViolation([{ t: 0, errorRate: 0, p99: 200 }, { t: 10, errorRate: 0, p99: 700 }], { maxError: 0.01, maxP99: 500 }));
  solutionNotes: |
    - Tirik qolgan replikalar butun yukni ko'tarishi kerak, shuning uchun avval yukni `maxRho` da ko'taradigan replika soni hisoblanadi, keyin ustiga yo'qotiladigan replikalar qo'shiladi (N+k).
    - Steady state ko'p o'lchovli: faqat xato ulushiga qarasangiz p99 buzilishi o'tib ketadi, laboratoriyadagi 3 replikali tajriba aynan shunday.
    - `find` birinchi mos oynani qaytaradi, shuning uchun tajriba qaysi daqiqada buzilganini ko'rsatadi, `some` esa faqat bor-yo'qligini.
    - Chegara `>=` bilan solishtiriladi: `p99 < 500` steady state degani, 500 ning o'zi buzilish.
  checklist:
    - "Yo'qolgan replikalar maxRho hisobidan keyin qo'shiladi"
    - "Oyna xato ulushi yoki p99 bo'yicha buzilishi mumkin"
    - "Birinchi buzilgan oynaning t qiymati qaytariladi, bo'lmasa -1"
    - "Chegaralar >= bilan solishtiriladi (steady state qat'iy kichik)"
---

## Muammo

Jamoa `ingest-api` ni 3 replika bilan ishga tushirgan va "bitta pod tushsa ham ishlayveradi" deb ishonadi. Bir kuni node qayta ishga tushadi, bitta pod yo'qoladi va p99 yarim soniyadan oshadi, dashboard esa sekin yuklanadi. Yana bir kuni Redis kechikib javob bera boshlaydi (o'chmaydi, faqat sekinlashadi) va `ingest-api` o'zi sog'lom turib, hamma so'rovlarga timeout beradi. Jamoa bu holatlarni production'da, mijoz shikoyatidan keyin bilib oladi.

Muammo kod xatosida emas, ishonchda: "tizim bardoshli" degan fikr hech qachon sinalmagan. Redundancy bor (replika, zona, retry), lekin ular ishlashini faqat nosozlik ko'rsatadi. Chaos engineering shu savolga javob beradi: nosozlikni **o'zimiz, nazorat ostida, ish vaqtida** keltirib, tizim kutganday javob berishini tekshiramiz. 111-darsda sig'imni hisobladik, bu darsda shu hisob nosozlik paytida ham to'g'ri ekanini sinaymiz.

## Asosiy g'oya

### Tasodifiy sindirish emas, tajriba

Chaos engineering tasodifiy buzish emas. Principles of Chaos hujjatiga ko'ra bu ilmiy tajriba: avval **steady state**, ya'ni tizim normal ishlayotganini ko'rsatadigan o'lchanadigan chiqish (throughput, xato ulushi, latency persentillari) aniqlanadi. Ichki tuzilma emas, tashqaridan ko'rinadigan natija muhim. Keyin gipoteza: "bu hodisa paytida va undan keyin ham steady state saqlanadi". Tajriba hodisani kiritadi va gipotezani rad etishga urinadi. Gipoteza saqlansa, ishonch oshadi. Buzilsa, siz production'dagi incident'dan oldin zaiflikni topdingiz.

Hujjat beshta amaliyotni sanaydi:

1. **Steady state atrofida gipoteza qurish.** Metrika tanlanadi, chegaralar yoziladi (masalan, xato ulushi 1% dan kam, p99 500 ms dan past).
2. **Real hodisalarni o'zgartirish.** Server o'chishi, noto'g'ri javoblar, trafik ko'tarilishi: ta'siri yoki ehtimoli bo'yicha tanlanadi.
3. **Production'da tajriba.** Real trafik va real bog'liqliklar faqat shu yerda bor, staging ko'p yo'llarni qoldirib ketadi.
4. **Tajribalarni avtomatlash va uzluksiz ishga tushirish.** Qo'lda bir marta o'tkazilgan tajriba keyingi release'dan keyin eskiradi.
5. **Blast radius'ni minimallashtirish.** Tajriba mijozlarga ta'sirini cheklashi kerak.

```mermaid
flowchart LR
  A["Steady state: o'lchanadigan chiqish"] --> B["Gipoteza: hodisa paytida saqlanadi"]
  B --> C["Hodisani kiritish (kichik blast radius)"]
  C --> D{"Steady state saqlandimi?"}
  D -->|"ha"| E["Ishonch oshdi: ko'lamni kattalashtirish, avtomatlash"]
  D -->|"yo'q"| F["Zaiflik topildi: tuzatish va qayta tajriba"]
  F --> B
```

### Qaysi hodisalarni kiritish

Hodisalar ishlab chiqarishda haqiqatan bo'ladigan narsalardan olinadi: pod yoki container o'lishi (OOM, node qayta ishga tushishi), tarmoq kechikishi va paket yo'qolishi, bog'liq servisning sekinlashishi yoki xato qaytarishi, CPU bosimi, zona yo'qolishi. Ro'yxatni 106-114 darslardagi tajribadan to'ldiring: oxirgi incident'lar, postmortem'dagi contributing factor'lar (110-dars) tajriba uchun eng yaxshi manba.

## Chuqurroq: Chaos Mesh va blast radius

### CRD'lar

Chaos Mesh nosozliklarni Kubernetes obyektlari sifatida beradi: har nosozlik turi alohida CRD (`chaos-mesh.org/v1alpha1`). Hujjatdagi asosiylari:

- **PodChaos**: `action` uchta: `pod-failure` (pod bir muddat ishlamaydi), `pod-kill` (pod o'ldiriladi, qayta yaratilishi uchun ReplicaSet yoki shunga o'xshash controller kerak) va `container-kill` (pod ichidagi bitta container, `containerNames` bilan).
- **NetworkChaos**: tarmoq nosozliklari; hujjatdagi misol `action: delay` va `delay.latency` bilan kechikish qo'shadi.
- **Schedule**: `CronJob'ga o'xshash`, belgilangan vaqtda yangi chaos obyektini yaratadi. `schedule` besh maydonli cron, `historyLimit` va `concurrencyPolicy` bor. Nomi 57 belgidan oshmasligi kerak, chunki yaratilgan tajriba nomiga 6 ta tasodifiy belgi qo'shiladi.
- **Workflow**: tajribalarni ketma-ket yoki parallel ishga tushiradi, shartli tarmoqlanish va o'z vazifalari (task) bor. Hujjat uni Argo Workflows'dan ilhomlangan deb ataydi.

Misol: bitta `ingest-api` pod'ini 30 soniyaga ishdan chiqarish:

```yaml
apiVersion: chaos-mesh.org/v1alpha1
kind: PodChaos
metadata:
  name: ingest-api-pod-failure
  namespace: chaos-mesh
spec:
  action: pod-failure
  mode: one
  duration: '30s'
  selector:
    namespaces: ['prod']
    labelSelectors:
      app: ingest-api
```

Har soat 5-daqiqada 12 soniyalik tarmoq kechikishi esa `Schedule` bilan:

```yaml
apiVersion: chaos-mesh.org/v1alpha1
kind: Schedule
metadata:
  name: ingest-redis-delay
spec:
  schedule: '5 * * * *'
  historyLimit: 2
  concurrencyPolicy: 'Allow'
  type: 'NetworkChaos'
  networkChaos:
    action: delay
    mode: one
    selector:
      namespaces: ['prod']
      labelSelectors:
        app: ingest-api
    delay:
      latency: '300ms'
    duration: '12s'
```

Bu YAML'lar hujjat misollari asosida yozilgan. Chaos Mesh bu muhitga o'rnatilmagan, shuning uchun uning chiqishi ko'rsatilmaydi: tajribalarni quyida laboratoriya modeli va oddiy `kubectl` bilan o'tkazamiz.

### Blast radius: selector, mode, duration

Blast radius uchta tutqich bilan boshqariladi. **Selector** nishon pod'larni tanlaydi: `namespaces`, `labelSelectors`, `expressionSelectors`, `annotationSelectors`, `fieldSelectors` va hujjatdagi boshqalar. Bir nechta selector berilsa, nishon hammasiga bir vaqtda mos kelishi kerak, ya'ni ular kesishmasi olinadi. `namespaces` bo'sh bo'lsa, tajribaning o'z namespace'i ishlatiladi. **Mode** tanlangan pod'lardan nechtasi ta'sirlanishini beradi: `one` (tasodifiy bittasi), `all`, `fixed` (aniq son), `fixed-percent` (foiz) va `random-max-percent`. **Duration** nosozlik qancha turishini belgilaydi.

`pod-failure` bilan bog'liq hujjatdagi muhim ogohlantirish: u pod container'larining image'ini maxsus "pause" image'iga almashtiradi. Bu image yuklanishi tajriba vaqtidan sanaladi, shuning uchun amaldagi ta'sir vaqti belgilangan `duration` dan qisqaroq bo'lishi mumkin, probe'lari (54-dars) va `command` yo'q container esa pause image'dan keyin ham `Running` va `Ready` ko'rinishi mumkin. Ya'ni `pod-failure` natijasi ishonchli bo'lishi uchun probe'lar sozlangan bo'lishi kerak.

### Tajribani xavfsiz o'tkazish

- **To'xtatish sharti oldindan yozilgan.** Steady state metrikasi chegaradan chiqsa, tajriba darhol to'xtatiladi (obyekt o'chiriladi yoki pauza qilinadi). Avtomatlashtirilgan tajribada bu qoida kodga yoziladi.
- **Gameday.** Birinchi tajribalar jamoa bilan, kunduzi, on-call va dashboard ochiq holda o'tadi (109-dars). Maqsad tizimni ham, jamoaning reaksiyasini ham sinash.
- **Avval kichik.** Bitta pod, qisqa duration, keyin yarmi, keyin zona.
- **Natijani yozing.** Gipoteza, natija, topilgan zaiflik va tuzatish: postmortem formatida (110-dars).

## Misol: gipoteza, hodisalar va tiklanish

Laboratoriya `ops.chaos.experiment` tizimni yuklama modeli (111-dars) sifatida beradi: replikalar, har replika sig'imi, yuk, timeout va retry. Steady state: xato ulushi 1% dan kam va p99 500 ms dan past. Bu model, real tizim emas: pod'lar o'rtasida teng bo'linish, tarmoq va autoscaler yo'q.

### Bitta pod o'ldirilsa

Yuk 200 rps, har replika 100 rps ko'taradi. 30-soniyada bitta pod 20 soniyaga yo'qoladi. Ikki variant: 3 va 4 replika.

```ops run
const steady = (m: any) => m.errorRate < 0.01 && m.p99 < 500;
for (const replicas of [3, 4]) {
  const r = ops.chaos.experiment({
    steadyState: steady, inject: { type: "kill-pod", at: 30, duration: 20 },
    system: { replicas, perReplicaRps: 100, rps: 200, retries: 2, timeout: 1 }, duration: 90,
  });
  console.log(`${replicas} replika: steady state ${r.holds ? "saqlandi" : "buzildi"}`);
  ops.table(r.phases.map((p: any) => ({ faza: p.phase, rps: p.rps, "xato %": +(p.errorRate * 100).toFixed(1), "p50 ms": Math.round(p.p50), "p99 ms": Math.round(p.p99) })));
}
```

```text
3 replika: steady state buzildi
 faza           | rps    | xato % | p50 ms | p99 ms
----------------+--------+--------+--------+--------
 oldin          | 200.23 | 0      | 36     | 264
 inject paytida | 198.7  | 0      | 167    | 518
 keyin          | 201.65 | 0      | 37     | 371
4 replika: steady state saqlandi
 faza           | rps    | xato % | p50 ms | p99 ms
----------------+--------+--------+--------+--------
 oldin          | 200.23 | 0      | 35     | 264
 inject paytida | 200.55 | 0      | 35     | 280
 keyin          | 200.73 | 0      | 35     | 282
```

3 replikada xato 0%, lekin inject paytida p50 36 dan 167 ms ga, p99 esa 518 ms ga chiqdi va steady state buzildi. Sabab 111-darsdagi hisob: ikki replika 200 rps ko'taradi, yuk ham 200 rps, ya'ni `rho` 1 ga yaqin. Retry'lar yordam bermaydi, chunki muammo xatoda emas, navbatda. 4 replikada qolgan uchtasi 300 rps ko'taradi (`rho` 0.67) va hamma metrika chegarada qoladi. Faqat xato ulushiga qarab "tajriba o'tdi" deyish xato bo'lardi: steady state'ni bir nechta o'lchov bilan ta'riflang.

### Turli hodisalar

Endi 3 replika, 3 zona va bir xil yuk bilan beshta hodisa. Jadvalda inject paytidagi natija va hodisadan keyingi xato ulushi.

```ops run
const steady = (m: any) => m.errorRate < 0.01 && m.p99 < 500;
const sys = { replicas: 3, zones: 3, perReplicaRps: 100, rps: 200, retries: 2, timeout: 1 };
const cases: any[] = [
  ["kill-pod", { type: "kill-pod", at: 30, duration: 20 }],
  ["zone-outage", { type: "zone-outage", at: 30, duration: 20 }],
  ["latency +300 ms", { type: "latency", at: 30, duration: 20, ms: 300 }],
  ["cpu x3", { type: "cpu", at: 30, duration: 20, factor: 3 }],
  ["errors 10%", { type: "errors", at: 30, duration: 20, rate: 0.1 }],
];
ops.table(cases.map(([name, inject]) => {
  const r = ops.chaos.experiment({ steadyState: steady, inject, system: sys, duration: 90 });
  const [, during, after] = r.phases;
  return { hodisa: name, "rps (paytida)": during.rps, "xato % (paytida)": +(during.errorRate * 100).toFixed(1), "p99 ms": Math.round(during.p99), "xato % (keyin)": +(after.errorRate * 100).toFixed(1) };
}));
```

```text
 hodisa          | rps (paytida) | xato % (paytida) | p99 ms | xato % (keyin)
-----------------+---------------+------------------+--------+----------------
 kill-pod        | 198.7         | 0                | 518    | 0
 zone-outage     | 198.7         | 0                | 518    | 0
 latency +300 ms | 2.65          | 99.5             | 1000   | 100
 cpu x3          | 10.25         | 98               | 1000   | 100
 errors 10%      | 202.05        | 10.4             | 292    | 0
```

`zone-outage` bu yerda `kill-pod` bilan bir xil: har zonada bittadan replika bor, zona yo'qolsa bitta replika yo'qoladi. Eng yomon natija latency (+300 ms) va CPU sekinlashuvi (3 baravar): paytida rps 2.65 va 10.25 ga tushdi, xato 99.5% va 98%, hodisadan keyin ham xato 100% va 100% (jadvalning oxirgi ustuni). Bu pod o'ldirishdan ancha xavfliroq: sekin javob worker'ni uzoq ushlab turadi, sig'im keskin pasayadi. Shuning uchun tajriba ro'yxatiga nafaqat "o'chish", balki "sekinlashish" ham kiritiladi. Eslatma: `errors 10%` qatorida xato ulushi 10.4% ko'rinadi, chunki model har urinishni alohida sanaydi. Retry'lar foydalanuvchi ko'radigan xatoni kamaytiradi, lekin yukni oshiradi (rps 202).

### Latency'dan tiklanish va queueLimit

Qaysi himoya latency tajribasidan tizimni qaytaradi? 111-darsdagi `queueLimit` (ortiqcha so'rovni darhol rad etish) bilan taqqoslaymiz.

```ops run
const steady = (m: any) => m.errorRate < 0.01 && m.p99 < 500;
const sys = { replicas: 3, zones: 3, perReplicaRps: 100, rps: 200, retries: 2, timeout: 1 };
for (const ql of [undefined, 20]) {
  const r = ops.chaos.experiment({ steadyState: steady, inject: { type: "latency", at: 30, duration: 20, ms: 300 }, system: { ...sys, queueLimit: ql }, duration: 120 });
  console.log(`queueLimit=${ql ?? "yo'q"}`);
  console.log(r.windows.filter((w: any) => w.t >= 30).map((w: any) => `${w.t}s:${w.rps}`).join("  "));
}
```

```text
queueLimit=yo'q
30s:5.3  40s:0  50s:0  60s:0  70s:0  80s:0  90s:0  100s:0  110s:0
queueLimit=20
30s:41.6  40s:42.9  50s:200.5  60s:204  70s:198.7  80s:200.5  90s:200.4  100s:198.6  110s:193.4
```

Navbat chegarasisiz 30-soniyadan oxirigacha (120 s) so'rovlar o'tmaydi: hodisa 50-soniyada tugadi, lekin tizim hech qachon tiklanmadi. `queueLimit: 20` bilan 30-50 soniyalarda ham ko'p so'rov rad etildi (rps 41-43), 50-oynada 200 ga qaytdi. Demak, gipoteza ikkala holatda ham buzildi (paytida), lekin farq katta: biri incident'ga aylanadi, ikkinchisi o'zi tuzaladi. Chaos tajribasining foydasi shu: "retry va timeout qo'shdik, endi bardoshli" degan faraz tajribada rad etilishi mumkin.

### Kubernetes modelida pod-kill

Endi bir xil tajribani Kubernetes simulyatorida: 3 replikali Deployment, Service, `100` rps. 10-soniyada bitta pod `gracePeriodSeconds: 0` bilan o'chiriladi, ya'ni kutilmagan crash kabi.

```ops run
const c = new ops.k8s.Cluster({ seed: 5, nodes: ["n1", "n2", "n3"].map((name) => ({ name })) });
c.app("web:v1", { startup: 2 });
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
        ports: [{ containerPort: 8080 }]
        readinessProbe: { httpGet: { path: /, port: 8080 }, periodSeconds: 1 }
---
apiVersion: v1
kind: Service
metadata: { name: web }
spec: { selector: { app: web }, ports: [{ port: 80, targetPort: 8080 }] }`);
c.run(20);
c.traffic({ service: "web", rps: 100, duration: 60 });
c.at(c.now + 10, () => c.delete("Pod", c.pods()[0].name, { gracePeriodSeconds: 0 }));
c.run(40);
c.trafficReport();
```

```text
TIME   RPS   REQUESTS   OK     ERRORS   ERR%   REFUSED   TIMEOUT   5XX   P50     P99    ENDPOINTS
20s    100   1000       1000   0        0%     0         0         0     3.5ms   23ms   3
30s    100   1000       967    33       3.3%   33        0         0     3.5ms   23ms   2
40s    100   1000       1000   0        0%     0         0         0     3.5ms   23ms   3
50s    100   1000       1000   0        0%     0         0         0     3.5ms   23ms   3
```

Modelda o'chirilgan pod endpoint'lardan bir soniya kech chiqariladi (`ENDPOINTS` 3 dan 2 ga tushgan oynada), shu oynada yukning uchdan biri, ya'ni 33 so'rov, yo'qoldi. Bu model xususiyati: u ataylab kube-proxy kechikishini 1 soniya qilib oladi. Gipoteza "xato 1% dan kam" bo'lsa, 10 soniyalik hisobot oynasida 3.3% chiqadi va steady state buziladi. Real tizimda esa oyna qisqaroq bo'lishi mumkin. Buni real klasterda tekshiramiz.

### Real k3s: pod'ni majburan o'chirish

`l112` namespace'da 3 replikali `nginx:alpine` Deployment (readiness probe bilan) va `web` Service. Mijoz pod har 50 ms da `wget` bilan 400 marta so'rov yuboradi, 6-soniyada bitta pod `--grace-period=0 --force` bilan o'chiriladi:

```bash
kubectl -n l112 run client --image=busybox:1.37 --restart=Never -- sh -c 'i=0; f=0; while [ $i -lt 400 ]; do wget -q -T 1 -O /dev/null http://web/ || f=$((f+1)); i=$((i+1)); sleep 0.05; done; echo "jami=$i xato=$f"'
kubectl -n l112 get pods -l app=web
kubectl -n l112 delete pod <pod-nomi> --grace-period=0 --force
kubectl -n l112 get pods -l app=web
kubectl -n l112 logs client
```

```text
NAME                   READY   STATUS    RESTARTS   AGE
web-7bd4db769f-8nhbd   1/1     Running   0          31s
web-7bd4db769f-vxgqw   1/1     Running   0          2m1s
web-7bd4db769f-w7qnc   1/1     Running   0          56s
pod "web-7bd4db769f-8nhbd" force deleted from l112 namespace
NAME                   READY   STATUS    RESTARTS   AGE
web-7bd4db769f-56cst   0/1     Running   0          1s
web-7bd4db769f-vxgqw   1/1     Running   0          2m2s
web-7bd4db769f-w7qnc   1/1     Running   0          57s
jami=400 xato=0
```

Deployment controller o'chirilgan pod o'rniga bir soniya ichida yangisini yaratdi (`0/1`, keyin readiness'dan o'tib `1/1`), mijoz 400 so'rovdan birortasini yo'qotmadi. Bu muhitda yana to'rt marta takrorlandi (uchtasi force, bittasi oddiy delete): birinchi urinishda `xato=1`, qolganlarda 0. Xulosa: real oyna model ko'rsatgan bir soniyadan qisqa, lekin nolga teng emas va tasodifiy. Bitta tajriba isbot emas: tajribani takrorlash va avtomatlash tamoyilining sababi shu. Natijaga baho berish uchun yo'qotilgan so'rovlar ulushini SLO budjeti bilan solishtiring (107-dars). Bu mijoz sekundiga 16 so'rov yuboradi, 100 rps li real trafikda bir xil oyna ko'proq so'rovga to'g'ri keladi.

### Mashq: tajriba hisobi va tekshiruvi

```ops run
// Yo'qotishdan keyin ham maxRho dan oshmaydigan minimal replika soni.
function minReplicas(rps: number, perReplicaRps: number, lost: number, maxRho: number): number {
  // TODO: lost ta replika yo'qolishini hisobga oling
  return Math.ceil(rps / (perReplicaRps * maxRho));
}

type Win = { t: number; errorRate: number; p99: number };
// Birinchi buzilgan oynaning t qiymati yoki -1.
function firstViolation(windows: Win[], limits: { maxError: number; maxP99: number }): number {
  // TODO: p99 ni ham tekshiring
  const w = windows.find((x) => x.errorRate >= limits.maxError);
  return w ? w.t : -1;
}

console.log(minReplicas(200, 100, 1, 0.8));
console.log(firstViolation([{ t: 0, errorRate: 0, p99: 200 }, { t: 10, errorRate: 0, p99: 700 }], { maxError: 0.01, maxP99: 500 }));
```

```ops test
check("200 rps, 100/replika, rho 0.8, 1 yo'qotish: 4 replika", () => minReplicas(200, 100, 1, 0.8) === 4);
check("yo'qotishsiz 3 replika yetadi", () => minReplicas(200, 100, 0, 0.8) === 3);
check("hisoblangan replika soni laboratoriyada steady state'ni saqlaydi, bittaga kam esa buzadi", () => {
  const run = (replicas: number) => ops.chaos.experiment({
    steadyState: (m: any) => m.errorRate < 0.01 && m.p99 < 500, inject: { type: "kill-pod", at: 30, duration: 20 },
    system: { replicas, perReplicaRps: 100, rps: 200, retries: 2, timeout: 1 }, duration: 90 }).holds;
  const n = minReplicas(200, 100, 1, 0.8);
  return run(n) === true && run(n - 1) === false;
});
check("p99 buzilishi ham hisobga olinadi", () => firstViolation([{ t: 0, errorRate: 0, p99: 200 }, { t: 10, errorRate: 0, p99: 700 }, { t: 20, errorRate: 0.05, p99: 100 }], { maxError: 0.01, maxP99: 500 }) === 10);
check("buzilish yo'q bo'lsa -1", () => firstViolation([{ t: 0, errorRate: 0, p99: 200 }], { maxError: 0.01, maxP99: 500 }) === -1);
check("laboratoriya oynalarida birinchi buzilish 30-soniya", () => {
  const r = ops.chaos.experiment({ steadyState: (m: any) => m.errorRate < 0.01 && m.p99 < 500, inject: { type: "kill-pod", at: 30, duration: 20 },
    system: { replicas: 3, perReplicaRps: 100, rps: 200, retries: 2, timeout: 1 }, duration: 90 });
  return firstViolation(r.windows as any, { maxError: 0.01, maxP99: 500 }) === 30;
});
```

## Qachon qo'llamaslik kerak

- **Tizim hali sinalmagan va monitoring yo'q.** Steady state'ni o'lchay olmasangiz, tajriba ma'nosiz va xavfli. Avval metrikalar va alert'lar (93-108 darslar), keyin chaos.
- **Ma'lum zaiflikni isbotlash uchun.** Agar bitta replikali servis tushsa mijoz xato ko'rishini bilsangiz, tajriba shuni takrorlaydi. Avval tuzating (replika, PDB, probe), keyin tajriba bilan tasdiqlang.
- **Backup'siz ma'lumotlarga.** Ma'lumot yo'qotishi mumkin bo'lgan tajribalar (disk, PostgreSQL) faqat tiklash tasdiqlangandan keyin (113-dars).
- **SLO budjeti tugagan davrda.** Error budget (107-dars) qolmagan bo'lsa, qo'shimcha tajribalar mijozga zarar. Tajribani ham budjetdan to'lanadigan xarajat deb qarang.
- **Tashkiliy tayyorlik yo'q.** Kim to'xtatadi, kim kuzatadi, mijozlarga nima deyiladi: bularsiz production tajribasi boshlanmaydi. Qo'rqsangiz, staging'dan boshlang, lekin staging natijasi production trafigi va ma'lumotlarini takrorlamasligini unutmang.
- **Chaos asbobini o'rnatish maqsad emas.** Chaos Mesh'ning o'zi privileged komponentlar (har node'da daemon) qo'shadi. Oddiy `kubectl delete pod` va ichki feature flag bilan latency kiritish ham ko'p narsani ochib beradi.

## Production'da

- **Tajriba shabloni:** steady state metrikalari va chegaralar, gipoteza, hodisa, `selector`, `mode`, `duration`, to'xtatish sharti, mas'ul, natija. Har tajriba shu bilan yoziladi.
- **O'lchash:** xato ulushi, p99, sig'im (`rho`), Ready replika soni, SLO budjeti sarfi. Tajriba paytida shularni bitta dashboard'da ko'ring.
- **Tadrij:** pod, container, tarmoq kechikishi, bog'liq servis sekinlashishi, zona. Har bosqichdan keyin keyingisiga o'ting.
- **Avtomatlash:** Chaos Mesh `Schedule` yoki CI'da release'dan keyin kichik tajriba. Natija buzilsa, alert yoki build qizil.
- **Tuzatishlar:** timeout va retry (backoff, jitter), queue limit, replika zaxirasi (N+1), probe'lar, graceful shutdown (55-dars).
- **Checklist:** steady state yozilgan; blast radius cheklangan; to'xtatish yo'li sinalgan; on-call xabardor; tajriba natijalari saqlanadi va bartaraf etilgan zaiflik qayta sinalgan.

## Xulosa

- Chaos engineering tajriba: steady state o'lchanadi, gipoteza yoziladi, hodisa kiritiladi va gipotezani rad etishga urinadi. Tasodifiy buzish emas.
- Principles of Chaos: steady state atrofida gipoteza, real hodisalar, production'da sinash, avtomatlash va kichik blast radius.
- Chaos Mesh'da nosozliklar CRD'lar (PodChaos, NetworkChaos, Schedule, Workflow). Blast radius `selector`, `mode` va `duration` bilan cheklanadi.
- Laboratoriyada 3 replikali servis bitta pod yo'qolganda xatosiz p99 bo'yicha buzildi, N+1 bilan saqlandi: steady state'ni bir nechta o'lchov bilan ta'riflang.
- Latency kiritish pod o'ldirishdan xavfliroq: timeout, retry va cheksiz navbat bilan tizim o'zi tiklanmaydi. `queueLimit` kabi himoya buni o'zgartiradi.
- Bitta tajriba isbot emas: real k3s'da bir xil tajriba 0 yoki 1 ta so'rovni yo'qotdi. Takrorlang, avtomatlang va natijani SLO bilan solishtiring.
