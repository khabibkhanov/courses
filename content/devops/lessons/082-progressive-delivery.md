---
n: 82
slug: progressive-delivery
title: "Progressive delivery: Argo Rollouts, analysis va avtomatik rollback"
summary: "Canary'ni qo'lda emas, metrikalar bilan boshqarish: progressive delivery (trafik ulushi bosqichma-bosqich oshadi, har bosqichda metrika tahlili, yomon bo'lsa avtomatik orqaga qaytish). Argo Rollouts (`Rollout`, `steps`, `AnalysisTemplate`, `AnalysisRun`, `failureLimit`, `consecutiveErrorLimit`, blue-green'da pre va post promotion analysis) va Flagger (`Canary`, `interval`, `threshold`, `stepWeight`, `maxWeight`) manifestlari va hujjat bo'yicha xatti-harakati. Real k3s klasterida bitta Service ostida ikki Deployment bilan replica nisbati orqali canary (1/5 va 1/10 trafik ulushi), laboratoriyada Prometheus bilan canary analysis, rollback bilan va rollback'siz xatolar yig'indisi, mashqda `AnalysisRun` hisobi."
duration: 60
sources:
  - id: argo-rollouts
    note: "Rollout spec (canary steps, setWeight, pause, analysis, maxSurge, blueGreen active/preview), AnalysisTemplate (successCondition, failureLimit, inconclusiveLimit, consecutiveErrorLimit), Prometheus provider, traffic management"
  - id: flagger
    note: "Canary CRD (analysis interval, threshold, maxWeight, stepWeight, metrics), deployment strategies (canary service mesh yoki ingress talab qiladi, blue-green talab qilmaydi), gated promotion bosqichlari"
  - id: canary
    note: "Canary release: kichik guruhdan boshlash va metrika bo'yicha kengaytirish"
quiz:
  - q: "Bitta Service ostida `ingest-stable` (4 pod, v1) va `ingest-canary` (1 pod, v2) turibdi, ikkalasi ham Service selector'iga mos. Trafikning qancha ulushi v2'ga boradi va v2'ga 5% yo'naltirish uchun nima qilish kerak?"
    options:
      - "Aniq 5%, chunki Service canary deb nomlangan Deployment'ga kam trafik beradi"
      - "Taxminan 50%: ikkala Deployment teng; 5% uchun vaznli router shart bo'ladi"
      - "Taxminan 20%; 5% uchun 19 stable va 1 canary pod yoki vaznli routing kerak"
      - "Service pod yoshiga qarab tanlaydi; 5% uchun canary pod'larni qayta ochish kerak"
    answer: 2
    explain: "Service endpoint'lar orasida taqsimlaydi, Deployment'lar soni ahamiyatsiz: ulush pod nisbatiga teng (real klasterda 1000 so'rovdan 185 va 207 ta v2 chiqdi). Argo Rollouts hujjati ham trafik router'siz yagona usul replica soni ekanini aytadi. Aniq kichik vazn uchun router kerak."
  - q: "`AnalysisTemplate`'da `failureLimit: 3`, `interval: 5m`. Argo Rollouts manba kodida shart `failed > failureLimit`. Tahlil nechanchi muvaffaqiyatsiz o'lchovda `Failed` bo'ladi?"
    options:
      - "To'rtinchisida: uchtagacha muvaffaqiyatsizlik chidaladi"
      - "Uchinchisida"
      - "Birinchisida, `failureLimit` faqat `count` bilan ishlaydi"
      - "Hech qachon: tahlil faqat muvaffaqiyatli o'lchovlar sonini sanaydi"
    answer: 0
    explain: "Muvaffaqiyatsizliklar soni limitdan KATTA bo'lishi kerak, shuning uchun `failureLimit: 3` to'rtinchi muvaffaqiyatsizlikda tahlilni yiqitadi. Default 0 degani birinchi muvaffaqiyatsizlikdayoq Failed. Hujjatdagi umumiy tavsif 'uch marta' deb yozilgan, aniq qoida manba kodida."
  - q: "Flagger'da `interval: 1m`, `threshold: 10`, `maxWeight: 50`, `stepWeight: 5`. Metrikalar hamma vaqt yaxshi bo'lsa, canary analysis eng kamida qancha davom etadi va metrikalar yomon bo'lsa qachon rollback bo'ladi?"
    options:
      - "Kamida 50 daqiqa; rollback birinchi yomon o'lchov chiqishi bilanoq bo'ladi"
      - "Kamida 5 daqiqa; rollback 5 ta yomon o'lchov to'planganidan keyin bo'ladi"
      - "Kamida 1 daqiqa; yomon o'lchov kelmaguncha tahlil davom etaveradi"
      - "Kamida 10 daqiqa; rollback 10 ta yomon o'lchov to'planganda bo'ladi"
    answer: 3
    explain: "Flagger hujjatidagi formulalar: minimal vaqt interval * (maxWeight / stepWeight) = 1m * 10, rollback vaqti interval * threshold = 1m * 10. `threshold` yomon tekshiruvlarning ruxsat etilgan eng ko'p soni."
  - q: "Canary 1% trafik oladi (100 rps jami, ya'ni 1 rps), tahlil har 1 daqiqada xato ulushini o'lchaydi va chegara 2%. Haqiqiy xato ulushi 1%. Nega tahlil tez-tez yiqiladi?"
    options:
      - "Prometheus jami trafikning 1% idan kam ulushini ishonchli o'lchay olmaydi"
      - "1 daqiqada atigi 60 ga yaqin so'rov: ulush keskin tebranadi"
      - "Argo Rollouts 2% kabi kichik chegarani yaxlitlab, 0% deb qabul qiladi"
      - "Canary pod'i yangi bo'lgani uchun uning xatosi haqiqatda ikki baravar ko'p"
    answer: 1
    explain: "Namuna kichik bo'lsa binomial tebranish katta (standart og'ish sqrt(p(1-p)/n)): 60 so'rovda 1% haqiqiy ulushda standart og'ish 1.3% atrofida. Metrikaning o'zi emas, namuna hajmi muammo. Yechim: katta ulush yoki uzunroq oyna, `failureLimit` > 0 yoki `consecutiveSuccessLimit`."
  - q: "Prometheus bir necha daqiqaga javob bermay qoldi. Analysis metrikasida `consecutiveErrorLimit` ko'rsatilmagan. Hujjatdagi default bilan metrika qachon Error holatga o'tadi?"
    options:
      - "Birinchi xatoning o'zida, chunki default limit nolga teng qilib olingan"
      - "Uchinchi ketma-ket xatoda, chunki default limit ikkiga teng"
      - "Beshinchi ketma-ket xatoda: default limit 4, undan oshishi kerak"
      - "Hech qachon: provayder xatolari metrika holatini o'zgartirmaydi"
    answer: 2
    explain: "Hujjat: default 4, hisoblagich boshqa natija kelishi bilan nolga tushadi; manba kodida `ConsecutiveError > consecutiveErrorLimit`. Demak 5-ketma-ket xato Error beradi. Alohida uzilishlar tahlilni yiqitmaydi."
  - q: "Klasterda faqat oddiy Kubernetes Service (service mesh va ingress controller yo'q). Flagger bilan nima mumkin?"
    options:
      - "Blue-green: unga mesh yoki ingress kerak emas, canary uchun esa kerak"
      - "Canary va A/B: Flagger vaznni pod sonini o'zgartirib o'zi boshqaradi"
      - "Hech narsa: Flagger har qanday strategiya uchun Istio o'rnatishni talab qiladi"
      - "Mirroring: Flagger so'rov nusxasini oddiy Service orqali yubora oladi"
    answer: 0
    explain: "Flagger hujjati: canary va A/B uchun L7 trafik boshqaruvi (mesh yoki ingress) kerak, blue-green uchun yo'q (Kubernetes CNI provider). Mesh'siz canary kerak bo'lsa Argo Rollouts'ning replica asosidagi canary'si bor, lekin aniq vazn bermaydi."
task:
  title: "AnalysisRun hisobi: failureLimit va consecutiveErrorLimit"
  prompt: |
    `assess(measurements, opts)` funksiyasini yozing: bitta metrika bo'yicha Argo Rollouts tahlil natijasini hisoblaydi.

    - `measurements` har intervaldagi o'lchov (`number`), `null` provayder xatosi (Prometheus javob bermadi).
    - `opts.ok(v)` o'lchovning success sharti. `false` bo'lsa failed soni oshadi. `failed > failureLimit` (default 0) bo'lsa natija `Failed`.
    - `null` ketma-ket xato sanagichini oshiradi, har qanday boshqa o'lchov uni nolga qaytaradi. `consecutiveError > consecutiveErrorLimit` (default 4) bo'lsa natija `Error`.
    - `Failed` yoki `Error` bo'lgan zahoti to'xtang: `stoppedAt` shu o'lchov indeksi. Oxirigacha yetsa `Successful` va `stoppedAt: -1`.

    Starter hamma o'lchovlarni sanab chiqadi, erta to'xtamaydi va `Error` holatini bilmaydi. Testlar limitlarning chegara qiymatlarini tekshiradi.
  lang: ts
  starter: |
    // Argo Rollouts AnalysisRun modeli (bitta metrika).
    // measurements: har interval'dagi o'lchov; null = provayder xatosi (Prometheus javob bermadi).
    // Qoidalar (Argo Rollouts manba kodi va hujjati):
    //   - o'lchov success bo'lmasa (ok(v) false) failed++ ; failed > failureLimit bo'lsa tahlil Failed
    //   - null o'lchov consecutiveError++, boshqa har qanday o'lchov uni 0 ga qaytaradi;
    //     consecutiveError > consecutiveErrorLimit bo'lsa tahlil Error
    //   - Failed yoki Error bo'lganda keyingi o'lchovlar olinmaydi (stoppedAt = shu o'lchov indeksi)
    //   - oxirigacha yetsa Successful (stoppedAt = -1)
    type Phase = "Successful" | "Failed" | "Error";
    type Opts = { ok: (v: number) => boolean; failureLimit?: number; consecutiveErrorLimit?: number };

    function assess(measurements: (number | null)[], o: Opts): { phase: Phase; failed: number; stoppedAt: number } {
      const failureLimit = o.failureLimit ?? 0;
      // TODO: o'lchovlarni birma-bir ko'rib chiqing, limitlar buzilganda to'xtating
      const failed = measurements.filter((v) => v !== null && !o.ok(v)).length;
      return { phase: failed > failureLimit ? "Failed" : "Successful", failed, stoppedAt: -1 };
    }

    const errOk = (v: number) => v < 0.02;
    console.log(JSON.stringify(assess([0.001, 0.06, 0.003, 0.07, 0.08], { ok: errOk, failureLimit: 1 })));
  solution: |
    // Argo Rollouts AnalysisRun modeli (bitta metrika).
    // measurements: har interval'dagi o'lchov; null = provayder xatosi (Prometheus javob bermadi).
    // Qoidalar (Argo Rollouts manba kodi va hujjati):
    //   - o'lchov success bo'lmasa (ok(v) false) failed++ ; failed > failureLimit bo'lsa tahlil Failed
    //   - null o'lchov consecutiveError++, boshqa har qanday o'lchov uni 0 ga qaytaradi;
    //     consecutiveError > consecutiveErrorLimit bo'lsa tahlil Error
    //   - Failed yoki Error bo'lganda keyingi o'lchovlar olinmaydi (stoppedAt = shu o'lchov indeksi)
    //   - oxirigacha yetsa Successful (stoppedAt = -1)
    type Phase = "Successful" | "Failed" | "Error";
    type Opts = { ok: (v: number) => boolean; failureLimit?: number; consecutiveErrorLimit?: number };

    function assess(measurements: (number | null)[], o: Opts): { phase: Phase; failed: number; stoppedAt: number } {
      const failureLimit = o.failureLimit ?? 0;
      const errLimit = o.consecutiveErrorLimit ?? 4;
      let failed = 0;
      let consecutiveError = 0;
      for (let i = 0; i < measurements.length; i++) {
        const v = measurements[i];
        if (v === null) {
          consecutiveError++;
          if (consecutiveError > errLimit) return { phase: "Error", failed, stoppedAt: i };
          continue;
        }
        consecutiveError = 0;
        if (!o.ok(v)) {
          failed++;
          if (failed > failureLimit) return { phase: "Failed", failed, stoppedAt: i };
        }
      }
      return { phase: "Successful", failed, stoppedAt: -1 };
    }

    const errOk = (v: number) => v < 0.02;
    console.log(JSON.stringify(assess([0.001, 0.06, 0.003, 0.07, 0.08], { ok: errOk, failureLimit: 1 })));
  solutionNotes: |
    - Shart qat'iy katta: `failed > failureLimit`. Limitga teng muvaffaqiyatsizlik chidaladi, shuning uchun `failureLimit: 1` ikkinchi muvaffaqiyatsizlikda yiqiladi. Default 0 birinchisida.
    - Ketma-ket xato sanagichi har `null` da oshadi va har boshqa o'lchovda nolga qaytadi: alohida uzilishlar tahlilni yiqitmaydi, lekin uzoq uzilish Error beradi.
    - Natija chiqqan zahoti sikldan chiqiladi: real AnalysisRun ham Failed bo'lgach yangi o'lchov olmaydi, shuning uchun canary tez to'xtatiladi va xato yig'indisi kichik qoladi.
    - `null` va `!ok` bir-biridan farq qiladi: birinchisi o'lchov olinmaganini, ikkinchisi olingan o'lchov yomon ekanini bildiradi.
  checklist:
    - "failed > failureLimit bo'lganda Failed, limitga tengda hali chidaydi"
    - "Ketma-ket null'lar sanalib, boshqa o'lchov sanagichni nolga qaytaradi"
    - "Natija aniqlangach to'xtab, stoppedAt'ni qaytaradi"
    - "Oxirigacha yetsa Successful va stoppedAt -1"
---

## Muammo

`ingest-api` v2 da `worker`'ga yuboriladigan yuklama tuzilmasi o'zgargan. Staging'da hamma narsa yaxshi, chunki u yerda real GPS trekerlar yo'q. Production'ga rolling update bilan chiqarildi: 40 soniyada 10 ta pod'ning hammasi v2 bo'ldi. Qaysidir treker modelida v2 6% so'rovga 500 qaytaradi. Birinchi alert beshinchi daqiqada keldi, rollback (53-dars) yana bir necha daqiqa oldi. Natijada o'sha oynada trafikning to'liq ulushi xato oldi.

Yaxshiroq usul 40-darsda ko'rilgan: canary. Lekin qo'lda canary ham muammoli: kimdir 10% ga chiqaradi, Grafana oldida o'tirib 10 daqiqa kuzatadi, keyin 50% ga oshiradi. Tungi deploy'da, ta'tilda yoki yuklama o'zgarganda bu kuzatish bajarilmaydi yoki noto'g'ri baholanadi. Progressive delivery shu qarorni mashinaga topshiradi: trafik ulushi qadam-baqadam oshadi, har qadamda metrikalar tekshiriladi, yomon bo'lsa tizim o'zi orqaga qaytadi. Bu dars mexanizmni, Argo Rollouts va Flagger manifestlarini va qaror qanday hisoblanishini ko'rsatadi.

## Asosiy g'oya

### Progressive delivery nima

Progressive delivery uchta qismdan iborat. Birinchi: yangi versiya trafikning kichik ulushini oladi va ulush bosqichma-bosqich oshadi (canary) yoki to'liq tayyor to'plam sinovdan keyin almashtiriladi (blue-green, 40-dars). Ikkinchi: har bosqichda tahlil, ya'ni canary'ning xato ulushi va latency'si o'lchanadi (94-97-darslardagi Prometheus metrikalari) va chegara yoki stable bilan solishtiriladi. Uchinchi: avtomatik qaror: yaxshi bo'lsa keyingi qadam, yomon bo'lsa trafik darhol stable'ga qaytadi. Zarar doirasi (40-dars) endi trafik ulushi va tahlil kechikishining ko'paytmasi bilan cheklanadi.

### Trafik ulushini nima belgilaydi

Argo Rollouts hujjati ikki rejimni ajratadi. Trafik router'siz Service'ning yagona qo'li replica soni: Rollout "eng yaxshi urinish" bilan `setWeight` ulushiga replica nisbati orqali yaqinlashadi (10 replikada 10% bu 1 canary va 9 stable; 41% bu 4 canary, chunki 4/10 ga 5/10 dan yaqinroq). Router bor bo'lsa (Istio, NGINX Ingress, AWS ALB, Gateway API plugin va boshqalar) vazn router'da o'rnatiladi va replica soniga bog'liq emas, `canaryService` va `stableService` orqali boshqariladi.

Quyidagi jadval ikki rejimni solishtiradi:

| | Replica nisbati (router'siz) | Trafik routing (mesh, ingress, Gateway API) |
|---|---|---|
| Aniq kichik ulush (1%) | Yo'q: 1% uchun 100 pod kerak | Ha |
| Header bo'yicha routing, mirroring | Yo'q | Router qo'llab-quvvatlasa |
| Qo'shimcha komponent | Yo'q | Router va uning CRD'lari |
| Canary'ni to'xtatish | Canary pod'larini kamaytirish | Vaznni 0 ga qaytarish (pod'lar `abortScaleDownDelaySeconds` gacha turadi, default 30 s) |

### Argo Rollouts

`Rollout` Deployment'ning o'rnini bosadi: pod template bir xil, lekin `strategy.canary` yoki `strategy.blueGreen` bor. Mavjud Deployment'ni ko'chirmasdan ham `workloadRef` bilan ishlatish mumkin. `steps` ro'yxatida `setWeight`, `pause` va boshqa qadamlar tartib bilan bajariladi; `pause: {}` davomiylik bermasa cheksiz kutadi va `kubectl argo rollouts promote` bilan davom ettiriladi. Tahlil ikki xil ulanadi:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: ingest-api
spec:
  replicas: 10
  selector:
    matchLabels:
      app: ingest-api
  template:
    metadata:
      labels:
        app: ingest-api
    spec:
      containers:
        - name: api
          image: registry.example.com/telemetry/ingest-api@sha256:<digest>
          ports:
            - containerPort: 3000
  strategy:
    canary:
      maxSurge: "25%"
      maxUnavailable: 0
      analysis:                  # fon tahlili: butun rollout davomida
        templates:
          - templateName: error-rate
        args:
          - name: latest-hash
            valueFrom:
              podTemplateHashValue: Latest
      steps:
        - setWeight: 10
        - pause: { duration: 2m }
        - setWeight: 50
        - pause: { duration: 5m }
```

```yaml
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: error-rate
spec:
  args:
    - name: latest-hash
  metrics:
    - name: error-rate
      interval: 1m
      successCondition: result[0] < 0.02
      failureLimit: 1
      provider:
        prometheus:
          address: http://prometheus.monitoring:9090
          query: |
            sum(rate(http_requests_total{rollouts_pod_template_hash="{{args.latest-hash}}", status=~"5.."}[2m]))
            /
            sum(rate(http_requests_total{rollouts_pod_template_hash="{{args.latest-hash}}"}[2m]))
```

`analysis` Rollout darajasida bo'lsa (fon tahlili) u rollout bilan birga ishlaydi va `startingStep` bilan keyinroq boshlanishi mumkin; `steps` ichida `- analysis:` qadami bo'lsa, qadam tugagach natijani kutadi. `AnalysisTemplate` shablon, `AnalysisRun` uning bajarilgan nusxasi (Job kabi: oxir-oqibat `Successful`, `Failed` yoki `Inconclusive` bo'ladi). Hujjatga ko'ra `Failed` tahlil Rollout'ni abort qiladi: canary vazni nolga qaytadi va Rollout `Degraded` holatga tushadi. `Inconclusive` esa rollout'ni to'xtatib turadi va odamni kutadi. Prometheus so'rovi vektor qaytargani uchun `result[0]` ishlatiladi. Metrika label'ining nomi (`rollouts_pod_template_hash`) scrape konfiguratsiyasiga bog'liq: pod label'ini metrika label'iga o'tkazishni siz sozlaysiz.

Blue-green'da Rollout `activeService` va ixtiyoriy `previewService` bilan ishlaydi. Yangi ReplicaSet tayyor bo'lgach `prePromotionAnalysis` preview'da sinovdan o'tkazadi, muvaffaqiyatda `autoPromotionEnabled` (default true) bo'yicha active service almashtiriladi, `postPromotionAnalysis` esa almashtirishdan keyin tekshiradi va yiqilsa trafikni orqaga qaytaradi. Eski ReplicaSet `scaleDownDelaySeconds` (default 30) gacha turadi: hujjatga ko'ra bu node'larda iptables qoidalari yangilanishi uchun kerak (63-dars).

### Flagger

Flagger boshqacha qurilgan: Deployment'ni o'zgartirmaysiz, `Canary` resursi unga `targetRef` bilan ulanadi. Flagger `ingest-api-primary` Deployment'ini (barqaror versiya) va kerakli Service'larni yaratadi; Deployment'dagi o'zgarish canary tahlilini boshlaydi:

```yaml
apiVersion: flagger.app/v1beta1
kind: Canary
metadata:
  name: ingest-api
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: ingest-api
  progressDeadlineSeconds: 120
  service:
    port: 3000
  analysis:
    interval: 1m
    threshold: 5
    maxWeight: 50
    stepWeight: 10
    metrics:
      - name: request-success-rate
        thresholdRange:
          min: 99
        interval: 1m
      - name: request-duration
        thresholdRange:
          max: 500
        interval: 1m
```

Hujjatga ko'ra `request-success-rate` 5xx bo'lmagan javoblar foizi (kamida 99), `request-duration` esa P99 millisekundda (ko'pi bilan 500). Analiz `interval` bilan takrorlanadi, har qadamda trafik `stepWeight` ga oshadi, `threshold` ta muvaffaqiyatsiz tekshiruvdan keyin trafik primary'ga qaytadi, canary nolga masshtablanadi va natija belgilanadi. Hujjat formulalari: minimal promotion vaqti `interval * (maxWeight / stepWeight)` (bu yerda 1m * 5 = 5 daqiqa), rollback vaqti `interval * threshold`. Flagger'ning canary va A/B strategiyalari L7 boshqaruvni (mesh yoki ingress controller) talab qiladi, blue-green uchun esa mesh ham, ingress ham kerak emas.

| | Argo Rollouts | Flagger |
|---|---|---|
| Ish qanday ulanadi | Deployment o'rniga `Rollout` (yoki `workloadRef`) | Mavjud Deployment ustiga `Canary` |
| Tahlil | `AnalysisTemplate` va `AnalysisRun`, ixtiyoriy provayderlar | Ichki metrikalar (success rate, P99) va `MetricTemplate` |
| Qadamlar | Aniq `steps` ro'yxati | `stepWeight` va `maxWeight` bilan chiziqli |
| Router'siz canary | Replica nisbati bilan (yaqinlashtirilgan) | Yo'q (blue-green bor) |
| Qaysi loyiha oilasi | Argo loyihasi | Flux loyihasi |

Ikkalasi ham GitOps'da muammoli bir nuqtaga ega: controller Deployment yoki Rollout'ning replica sonini va ReplicaSet'larni o'zi boshqaradi, Argo CD yoki Flux esa Git'dagi holatni ko'radi. Shuning uchun Git'ga faqat niyatni (image, steps) yozing, vaqtinchalik ulush va primary nusxalarni emas (81-dars).

## Chuqurroq: tahlil nimani o'lchaydi

### Namuna hajmi

Canary'ga kichik ulush berilsa, tahlil kichik namunada ishlaydi. Xato ulushi `p`, so'rovlar soni `n` bo'lsa, o'lchovning standart og'ishi `sqrt(p(1-p)/n)`. 100 rps va 10% canary'da 2 daqiqalik oynada 1200 so'rov, `p` = 1% da og'ish 0.29%: 2% chegara ishonchli. 1% canary'da 120 so'rov, og'ish 0.9%: chegara 2% bo'lsa tahlil tez-tez yolg'on yiqiladi (hisob mening qo'shimcham, hujjatdan emas). Davo: kattaroq ulush, uzunroq oyna, `failureLimit` ni 0 dan oshirish, yoki mutlaq chegara o'rniga stable bilan nisbiy solishtirish (canary xato ulushi stable'nikidan ko'pi bilan 2 baravar va ko'pi bilan 1 foiz punkt yuqori).

### Argo tahlilidagi limitlar

Hujjat va manba kodi bo'yicha qoidalar: o'lchov `successCondition` ni bajarsa muvaffaqiyatli. `failureCondition` berilmagan bo'lsa, success sharti bajarilmagan o'lchov muvaffaqiyatsiz; ikkala shart ham berilgan va ikkalasi ham bajarilmasa o'lchov `Inconclusive`. Muvaffaqiyatsizliklar `failed > failureLimit` bo'lganda metrika `Failed` (default 0). `inconclusiveLimit` default 0: bitta noaniq o'lchov metrikani `Inconclusive` qiladi. `consecutiveErrorLimit` default 4: provayder xatolari (Prometheus javob bermadi) ketma-ket 5 ta bo'lsa `Error`, har boshqa natija sanagichni nolga qaytaradi. Shuning uchun Prometheus qisqa uzilsa rollout yiqilmaydi. `count` o'lchovlar sonini cheklaydi; `count: 0` fon tahlilida rollout oxirigacha davom etadi.

### Qaysi metrikalar

- **Xato ulushi** va **latency P99** (Flagger'ning ichki ikki tekshiruvi): ikkalasi ham canary pod'lari bo'yicha ajratilgan bo'lishi kerak. Pod label'i yoki `version` metrika label'i orqali (Argo'da `podTemplateHashValue` argumenti shu uchun).
- **To'yinganlik** (CPU, memory): v2 xotira sizdirsa, xato birinchi daqiqada ko'rinmaydi, lekin pod `OOMKilled` (56-dars) bo'ladi.
- **Biznes metrika**: `ingest-api` uchun qabul qilingan koordinatalar soni yoki `worker` navbat kechikishi. Yuqori xato ulushi bo'lmasa ham v2 ma'lumotni noto'g'ri yozishi mumkin.

Tahlil faqat o'lchanadigan narsani ko'radi. Instrumentatsiya yo'q yoki label'lar ajratilmagan bo'lsa, avtomatik rollback ko'r.

### Replica nisbati chegaralari

Router'siz canary'da ulush pod nisbatidan kelib chiqadi va kube-proxy L4 darajasida ulanish bo'yicha taqsimlaydi (63-dars). Keep-alive ulanishli klient bir pod'ga yopishib qolishi mumkin, shuning uchun so'rovlar ulushi pod nisbatidan farq qilishi mumkin. Pod'lardan biri readiness'dan chiqsa, nisbat o'zgaradi (endpoint'lardan chiqadi). HPA canary yoki stable'ni masshtablasa ulush o'zgaradi. Bularning hammasi trafik router'ida yo'q.

## Misol: replica nisbati, tahlil va rollback

Real tajriba: k3s, namespace `l82` (keyin o'chirildi). `ingest-stable` (4 pod, javob `v1`) va `ingest-canary` (1 pod, javob `v2`) ikkalasi `app: ingest-api` label'i bilan bitta Service'ga ulangan. Pod'lar `busybox:1.37` `httpd` bilan, har pod o'z versiyasini qaytaradi. Klient pod'i har so'rovga yangi ulanish ochib 1000 marta murojaat qiladi va javoblarni sanaydi:

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
# klient: 1000 marta wget http://ingest-api, javoblarni sort | uniq -c
bash hit.sh 1000          # 4 stable + 1 canary
bash hit.sh 1000          # yana bir marta
kubectl -n l82 scale deploy/ingest-stable --replicas=9
bash hit.sh 1000          # 9 stable + 1 canary
kubectl -n l82 scale deploy/ingest-canary --replicas=0
bash hit.sh 300           # canary yo'q (abort)
```

```text
    815 v1
    185 v2
    793 v1
    207 v2
    908 v1
     92 v2
    300 v1
```

Birinchi ikki natija 5 pod'dan 1 tasi uchun 18-21% oralig'ida, ya'ni pod nisbati (20%) atrofida: bir xil sozlamada ikki ishga tushirish turlicha chiqdi, chunki taqsimot tasodifiy. 9 stable va 1 canary bilan ulush 9% atrofida (1000 dan 92). Canary nolga tushirilgach 300 so'rovning hammasi v1. Bu Argo Rollouts'ning router'siz canary'si ichidagi mexanizm: Rollout shu nisbatni o'zi ReplicaSet'lar orqali boshqaradi. Real tahlilda ham shu: ulushni faqat pod soni boshqaradi.

Xuddi shu sxema modelda, endi xato bilan: v2 `errorRate: 0.2` beradi, v1 `0.001`. 100 rps trafik, uch bosqich. Xatolar ulushi nisbatga mutanosib:

```ops run
const mk = (name: string, image: string, track: string, replicas: number) => `apiVersion: apps/v1
kind: Deployment
metadata: { name: ${name} }
spec:
  replicas: ${replicas}
  selector: { matchLabels: { app: ingest-api, track: ${track} } }
  template:
    metadata: { labels: { app: ingest-api, track: ${track} } }
    spec:
      containers:
      - name: api
        image: ${image}
        ports: [{ containerPort: 8080 }]
        readinessProbe: { httpGet: { path: /, port: 8080 }, periodSeconds: 1 }
        resources: { requests: { cpu: 100m, memory: 64Mi } }`;
const c = new ops.k8s.Cluster({ seed: 7 });
c.app("ingest-api:v1", { startup: 2, errorRate: 0.001 }).app("ingest-api:v2", { startup: 2, errorRate: 0.2 });
c.apply(mk("ingest-stable", "ingest-api:v1", "stable", 4));
c.apply(mk("ingest-canary", "ingest-api:v2", "canary", 1));
c.apply(`apiVersion: v1
kind: Service
metadata: { name: ingest-api }
spec: { selector: { app: ingest-api }, ports: [{ port: 80, targetPort: 8080 }] }`);
c.run(20);
c.traffic({ service: "ingest-api", rps: 100 });
const phase = (label: string, secs: number, warm = 0) => {
  c.run(warm);
  const from = c.now;
  c.run(secs);
  console.log(label);
  c.trafficReport({ from, to: from + secs, every: secs });
};
phase("4 stable + 1 canary (canary ulushi 1/5)", 30);
c.scale("deployment", "ingest-stable", 9);
phase("9 stable + 1 canary (1/10)", 30, 15);
c.scale("deployment", "ingest-canary", 0);
phase("canary 0 replika (abort)", 30, 5);
```

```text
4 stable + 1 canary (canary ulushi 1/5)
TIME   RPS   REQUESTS   OK     ERRORS   ERR%   REFUSED   TIMEOUT   5XX   P50     P99    ENDPOINTS
20s    100   3000       2878   122      4.1%   0         0         122   3.5ms   23ms   5
9 stable + 1 canary (1/10)
TIME   RPS   REQUESTS   OK     ERRORS   ERR%   REFUSED   TIMEOUT   5XX   P50     P99    ENDPOINTS
65s    100   3000       2937   63       2.1%   0         0         63    3.5ms   23ms   10
canary 0 replika (abort)
TIME   RPS   REQUESTS   OK     ERRORS   ERR%   REFUSED   TIMEOUT   5XX   P50     P99    ENDPOINTS
100s   100   3000       2997   3        0.1%   0         0         3     3.5ms   23ms   9
```

Umumiy xato ulushi tartibi bo'yicha ulush * v2 xato darajasi + stable'ning o'zi: 0.2 * 0.2 = 4% (4.1% chiqdi), 0.1 * 0.2 = 2% (2.1%). Canary olib tashlangach faqat stable'ning 0.1% i qoldi. Model trafikni endpoint'larga teng taqsimlaydi va real kube-proxy'ning tasodifiy taqsimotidan farq qiladi (real klasterdagi 185 va 207 shuning oqibati).

Endi qaror. Prometheus bazasida v1 va v2 uchun xato counter'lari bor: v2 300-soniyada 10% trafik bilan chiqdi va 6% xato beradi, v1 esa 0.1%. Tahlil har 60 soniyada `error-rate` so'rovini bajaradi, `successCondition: result[0] < 0.02` va `failureLimit: 1` (ikkinchi muvaffaqiyatsizlikda abort):

```ops run
const db = new ops.prom.TSDB();
const START = 0, END = 900, rps = 100;
const share = (t: number) => (t < 300 ? 0 : 0.1);
const add = (version: string, status: string, rate: (t: number) => number, seed: number) =>
  db.add("http_requests_total", { job: "ingest-api", version, status },
    ops.prom.gen.counter({ start: START, end: END, step: 15, seed, rate }));
const bad = { v1: 0.001, v2: 0.06 };
add("v1", "200", (t) => rps * (1 - share(t)) * (1 - bad.v1), 1);
add("v1", "500", (t) => rps * (1 - share(t)) * bad.v1, 2);
add("v2", "200", (t) => rps * share(t) * (1 - bad.v2), 3);
add("v2", "500", (t) => rps * share(t) * bad.v2, 4);

const q = (v: string) =>
  `sum(rate(http_requests_total{version="${v}",status=~"5.."}[2m])) / sum(rate(http_requests_total{version="${v}"}[2m]))`;
const val = (expr: string, t: number) => (ops.prom.query(db, expr, t) as any).result[0]?.value[1] as number | undefined;

const cfg = { interval: 60, failureLimit: 1, ok: (r: number) => r < 0.02 };
let failures = 0;
const rows: Record<string, unknown>[] = [];
for (let t = 360; t <= END; t += cfg.interval) {
  const r = val(q("v2"), t)!;
  const pass = cfg.ok(r);
  if (!pass) failures++;
  rows.push({ t: `${t}s`, "v2 xato": (r * 100).toFixed(2) + "%", "v1 xato": (val(q("v1"), t)! * 100).toFixed(2) + "%", natija: pass ? "Successful" : "Failed", failures });
  if (failures > cfg.failureLimit) { rows.push({ t: `${t}s`, "v2 xato": "", "v1 xato": "", natija: "AnalysisRun Failed -> abort", failures }); break; }
}
ops.table(rows);
```

```text
 t    | v2 xato | v1 xato | natija                      | failures
------+---------+---------+-----------------------------+----------
 360s | 6.19%   | 0.10%   | Failed                      | 1
 420s | 5.89%   | 0.10%   | Failed                      | 2
 420s |         |         | AnalysisRun Failed -> abort | 2
```

Birinchi o'lchov 360-soniyada (canary 300 da chiqdi va `rate[2m]` oynasi to'lishi uchun vaqt kerak): v2 6.19%, v1 0.10%. `failures: 1` hali limitga teng, tahlil chidaydi. Ikkinchi o'lchovda `failures: 2 > failureLimit: 1`, tahlil `Failed` va rollout abort qilinadi. Shu qarorni olish uchun 2 daqiqa va ikki o'lchov kerak bo'ldi: tahlil kechikishi ham zarar doirasining bir qismi. Model Argo Rollouts'ning real `AnalysisRun` mantig'ini soddalashtiradi (bitta metrika, yagona provayder); real controller `startingStep`, `count`, `inconclusiveLimit` va boshqa qoidalarni ham hisobga oladi.

Nihoyat, shu qaror xato yig'indisiga qanchalik ta'sir qiladi. `ci.deploySim` 10 replikali rolling'ni (surge 3), tahlilsiz canary'ni (10%, 50%, 100%, har qadam 60 s) va `rollbackOn: 0.02` bilan canary'ni solishtiradi. v2 ning xato darajasi 6%:

```ops run
const base = { replicas: 10, startSeconds: 10, rps: 100, duration: 300, errorRate: { v1: 0.001, v2: 0.06 }, steps: [10, 50, 100], stepSeconds: 60 };
const runs: [string, any][] = [
  ["rolling", ops.ci.deploySim({ ...base, strategy: "rolling", maxSurge: 3, maxUnavailable: 0 })],
  ["canary, tahlilsiz", ops.ci.deploySim({ ...base, strategy: "canary" })],
  ["canary, rollbackOn 2%", ops.ci.deploySim({ ...base, strategy: "canary", rollbackOn: 0.02 })],
];
ops.table(runs.map(([n, d]) => ({ strategiya: n, xatolar: d.totalErrors, rollback: d.rolledBack ? "ha" : "yo'q", tugadi: d.completedAt ?? "-" })));
runs[2][1].printTimeline();
```

```text
 strategiya            | xatolar | rollback | tugadi
-----------------------+---------+----------+--------
 rolling               | 1676.2  | yo'q     | 40
 canary, tahlilsiz     | 1168.8  | yo'q     | 150
 canary, rollbackOn 2% | 65.5    | ha       | -
canary: v1 -> v2, 10 replika, 100 rps
T      PODS          V1   V2   v2 TRAFFIC   ERR/S
0s     oooooooooo+   10   0    0%           0.1
10s    oooooooooon   10   1    10%          0.69
70s    oooooooooo    10   0    0%           0.1
300s   oooooooooo    10   0    0%           0.1
downtime: 0s, xatolar: 65.5, eng ko'p nusxa: 11, ROLLBACK
```

Rolling 40 soniyada tugadi va 1676 ta so'rov xato oldi. Canary tahlilsiz qadam jadvaliga rioya qildi va 1169 xato to'pladi: trafik 150-soniyaga qadar bosqichma-bosqich o'sdi, lekin hech kim to'xtatmadi. Tahlil bilan (`rollbackOn`) canary 70-soniyada to'xtadi: 65.5 xato, ya'ni rollingga nisbatan 25 baravar kam. Bu `ci.deploySim` ning xulosasi: tahlil trafik ulushini 10% da to'xtatadi va qolgan 90% ni xato ko'rmasdan saqlaydi. Model bitta `rollbackOn` chegarasini qadamlar orasida tekshiradi, real tahlil esa o'lchovlar oynasi, limitlar va metrika kechikishini hisobga oladi.

### Mashq: assess

`AnalysisRun` natijasini hisoblang: `failureLimit` va `consecutiveErrorLimit` bilan. Starter hamma o'lchovlarni sanab chiqadi va hech qachon `Error` bermaydi:

```ops run
// Argo Rollouts AnalysisRun modeli (bitta metrika).
// measurements: har interval'dagi o'lchov; null = provayder xatosi (Prometheus javob bermadi).
// Qoidalar (Argo Rollouts manba kodi va hujjati):
//   - o'lchov success bo'lmasa (ok(v) false) failed++ ; failed > failureLimit bo'lsa tahlil Failed
//   - null o'lchov consecutiveError++, boshqa har qanday o'lchov uni 0 ga qaytaradi;
//     consecutiveError > consecutiveErrorLimit bo'lsa tahlil Error
//   - Failed yoki Error bo'lganda keyingi o'lchovlar olinmaydi (stoppedAt = shu o'lchov indeksi)
//   - oxirigacha yetsa Successful (stoppedAt = -1)
type Phase = "Successful" | "Failed" | "Error";
type Opts = { ok: (v: number) => boolean; failureLimit?: number; consecutiveErrorLimit?: number };

function assess(measurements: (number | null)[], o: Opts): { phase: Phase; failed: number; stoppedAt: number } {
  const failureLimit = o.failureLimit ?? 0;
  // TODO: o'lchovlarni birma-bir ko'rib chiqing, limitlar buzilganda to'xtating
  const failed = measurements.filter((v) => v !== null && !o.ok(v)).length;
  return { phase: failed > failureLimit ? "Failed" : "Successful", failed, stoppedAt: -1 };
}

const errOk = (v: number) => v < 0.02;
console.log(JSON.stringify(assess([0.001, 0.06, 0.003, 0.07, 0.08], { ok: errOk, failureLimit: 1 })));
```

```ops test
const ok = (v: number) => v < 0.02;
const j = (x: unknown) => JSON.stringify(x);
check("failureLimit 1: ikkinchi muvaffaqiyatsizlikda Failed va shu yerda to'xtaydi", () =>
  j(assess([0.001, 0.06, 0.003, 0.07, 0.08], { ok, failureLimit: 1 })) === j({ phase: "Failed", failed: 2, stoppedAt: 3 }));
check("failureLimit'ga teng muvaffaqiyatsizlik chidaladi (Successful)", () =>
  j(assess([0.001, 0.06, 0.003, 0.004], { ok, failureLimit: 1 })) === j({ phase: "Successful", failed: 1, stoppedAt: -1 }));
check("default failureLimit 0: birinchi xatoda Failed", () =>
  j(assess([0.05, 0.001], { ok })) === j({ phase: "Failed", failed: 1, stoppedAt: 0 }));
check("ketma-ket 5 ta null (default limit 4) Error beradi", () =>
  j(assess([0.001, null, null, null, null, null, 0.002], { ok })) === j({ phase: "Error", failed: 0, stoppedAt: 5 }));
check("null'lar ketma-ket bo'lmasa Error emas (hisoblagich nolga qaytadi)", () =>
  assess([null, null, null, 0.001, null, null, null, 0.001], { ok }).phase === "Successful");
check("consecutiveErrorLimit 1: ikkinchi null Error", () =>
  assess([null, null, 0.001], { ok, consecutiveErrorLimit: 1 }).phase === "Error" && assess([null, 0.001, null], { ok, consecutiveErrorLimit: 1 }).phase === "Successful");
```

## Qachon qo'llamaslik kerak

- **Past trafik.** Servis kuniga bir necha ming so'rov olsa, 10% canary'da 1 daqiqada tahlil uchun namuna yetmaydi: metrika ma'nosiz bo'ladi. Bunda uzun pause va qo'lda tekshiruv yoki sintetik trafik (smoke test) yaxshiroq.
- **Metrikasiz tahlil.** Instrumentatsiya yo'q yoki label'lar canary va stable'ni ajratmasa, avtomatik tahlil yolg'on xavfsizlik beradi. Avval 94-99 darslardagi metrikalarni qo'ying.
- **Sxema o'zgaradigan versiyalar.** Canary paytida ikki versiya bitta bazaga yozadi: migratsiya expand/contract bo'lmasa (41-dars) canary xavfni kamaytirmaydi, balki ikki versiyali xatolarni yaratadi.
- **Sekin signal.** Xato bir necha soatdan keyin chiqsa (kesh to'lishi, kunlik batch), 10 daqiqalik tahlil uni ko'rmaydi. Bunday xavf uchun feature flag va kuzatuv (83-dars) kerak.
- **Kichik jamoa va bitta servis.** Rollout va controller'ni boshqarish xarajati qo'shiladi. Oddiy rolling update, yaxshi probe va tez rollback (53-dars) ko'p hollarda yetarli.
- **Controller va GitOps bir-biriga qarshi.** Rollout yoki Canary controller'i replica va ReplicaSet'lar bilan ishlaganda Argo CD selfHeal ularni qaytarmasligi uchun maydonlarni to'g'ri ignore qiling.

## Production'da

- **Har bosqichdagi qarorni ko'ring.** Argo Rollouts: `kubectl argo rollouts get rollout ingest-api` (qadam, vazn, `AnalysisRun` holati). Flagger: Canary resursining `status.phase` va event'lari.
- **Tahlil vaqti.** Flagger formulasi `interval * (maxWeight / stepWeight)`: jami tahlil davomiyligini bilib, deploy oynasini rejalang. Argo'da `steps` dagi `pause` va `interval` yig'indisi.
- **Alert va tahlil mos bo'lsin.** Tahlil chegarasi SLO (106-dars) va burn rate alert'lariga (107-dars) mos, aks holda canary o'tadi, lekin alert darhol yonadi.
- **Abort'dan keyin.** Aborted rollout'ni Git'da qaytaring (81-dars), aks holda keyingi sync yana canary'ni boshlaydi.
- **Checklist.** Canary va stable alohida o'lchanadi (label); `failureLimit` namuna hajmiga mos; `consecutiveErrorLimit` Prometheus uzilishiga chidaydi; abort'dan keyin qayta urinish siyosati bor; DB migratsiyasi ikki versiyaga mos; analysis natijasi bildirishnoma yuboradi.

## Xulosa

- Progressive delivery: kichik ulushdan boshlash, har bosqichda metrika tahlili va yomon bo'lsa avtomatik orqaga qaytish. Zarar doirasi ulush va tahlil kechikishi bilan cheklanadi.
- Router'siz Service'da canary ulushi pod nisbati bilan belgilanadi (real klasterda 1/5 uchun 18-21%, 1/10 uchun 9%); aniq kichik vazn va header routing uchun mesh, ingress yoki Gateway API kerak.
- Argo Rollouts: `Rollout` + `steps` + `AnalysisTemplate`; `failed > failureLimit` bo'lsa abort, `consecutiveErrorLimit` default 4 Prometheus uzilishlariga chidaydi.
- Flagger: mavjud Deployment ustiga `Canary`; `interval * (maxWeight / stepWeight)` minimal vaqt, `interval * threshold` rollback vaqti; canary L7 router, blue-green router'siz.
- Tahlil sifati namuna hajmiga va to'g'ri ajratilgan metrikaga bog'liq: kichik ulushda 2% chegara yolg'on signal beradi.
- Modelda tahlilli canary rolling'ga qaraganda 25 baravar kam xato berdi, lekin tahlil faqat o'lchanadigan narsani ko'radi.
