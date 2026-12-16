---
n: 54
slug: probelar
title: "Probe'lar: liveness, readiness va startup"
summary: "Pod `Running` va `1/1`, lekin so'rovlar 502 qaytaradi; yoki ishga tushishi 45 soniya oladigan servis tuzatib bo'lmaydigan CrashLoopBackOff'ga tushadi; yoki DB ning bir daqiqalik uzilishi hamma pod'ni restart qiladi. Uchala holat ham probe'larni noto'g'ri tushunishdan. Dars kubelet'ning prober worker manba kodiga asoslanadi: har probe turining boshlang'ich natijasi (readiness Failure, liveness Success, startup Unknown), tick'lar vaqti, `initialDelaySeconds` bilan o'zaro ta'siri, threshold'lar, startup probe qanday qolganlarini ushlab turishi, default'lar (10 s, 1 s, 1, 3) va probe turlari. Laboratoriyada startup probe va liveness'ning farqi, readiness'ning umumiy bog'liqlikka nisbatan xavfi, deadlock restart'i; real klasterda esa Unhealthy hodisalari va EndpointSlice holati ko'rsatiladi."
duration: 70
sources:
  - id: k8s-probes
    note: "Uch probe turining vazifasi, probe mexanizmlari (httpGet, tcpSocket, exec, grpc), threshold va period parametrlari, startup probe"
  - id: k8s-probes-task
    note: "Probe konfiguratsiyasi namunalari, default qiymatlar, timeout va xato xabarlari"
  - id: k8s-pod-lifecycle
    note: "Container holatlari, Ready condition va restartPolicy, probe natijasi pod holatiga qanday ta'sir qilishi"
quiz:
  - q: "Node.js servisi ishga tushganda migratsiyalarni tekshiradi va portni 45 soniyadan keyin ochadi. Manifestda faqat `livenessProbe` bor: `httpGet /healthz`, `periodSeconds: 10`, `failureThreshold: 3`, `initialDelaySeconds` yo'q. Nima bo'ladi?"
    options:
      - "Pod 45 soniyada ishga tushadi, chunki liveness faqat ishlab turgan pod'ni tekshiradi"
      - "Kubelet 1-2 ta probe xatosidan keyin pod'ni Service'dan chiqaradi, restart qilmaydi"
      - "Probe 0, 10 va 20-soniyalarda xato beradi, uchinchi xatodan keyin konteyner restart qilinadi va sikl takrorlanadi (CrashLoopBackOff)"
      - "Liveness probe port ochilguncha avtomatik kutadi"
    answer: 2
    explain: "Liveness'ning boshlang'ich natijasi Success, lekin probe darhol tick'lay boshlaydi (initialDelay 0). Port yopiq bo'lgani uchun connection refused uch marta ketma-ket (0, 10, 20 s), shundan keyin konteyner o'ldiriladi. Ilova hech qachon 45 soniyaga yetmaydi. Yechim: startup probe (budjet `failureThreshold * periodSeconds`) yoki juda katta `initialDelaySeconds`, birinchisi yaxshiroq."
  - q: "Pod `0/1 Running`, `RESTARTS 0`, 10 daqiqadan beri shunday. Qaysi probe muvaffaqiyatsiz va nima uchun pod restart bo'lmayapti?"
    options:
      - "Readiness probe: muvaffaqiyatsizlik pod'ni Ready'siz qiladi va endpoint'lardan chiqaradi, lekin restart qilmaydi. `kubectl describe pod` da `Unhealthy` hodisalarini qidiring"
      - "Liveness probe: lekin `restartPolicy` buni bloklagan"
      - "Startup probe: u har doim restart qiladi, shuning uchun bu emas"
      - "Hech qaysi probe yo'q: `0/1` faqat image pull vaqtida ko'rinadi"
    answer: 0
    explain: "Readiness muvaffaqiyatsizligi faqat `Ready` condition'ni False qiladi va EndpointSlice'da `ready: false` bo'ladi, konteynerga tegmaydi. Liveness va startup esa restart sabab bo'ladi (`RESTARTS` oshadi). Real klasterda aynan shu tekshirildi: endpoint `ready: false`, hodisa `Readiness probe failed`."
  - q: "`ingest-api` ning `livenessProbe`i `/healthz` orqali PostgreSQL'ga `SELECT 1` yuboradi. Baza 2 daqiqaga uzildi. Nima kutiladi?"
    options:
      - "Faqat bazaga ulanolmagan pod'lar restart bo'ladi, qolganlari ishlaydi"
      - "Hamma pod'lar probe xatosi tufayli restart qilinadi (bazaning o'zi tuzalmaydi), ilova qayta ulanishni boshdan o'tadi va CrashLoopBackOff backoff'lari tiklanishni cho'zadi"
      - "Hech narsa: liveness faqat deadlock'ni aniqlaydi"
      - "Kubernetes bazani avtomatik qayta ishga tushiradi"
    answer: 1
    explain: "Liveness tashqi bog'liqlikni tekshirsa, uning uzilishi hamma replikada bir vaqtda xato beradi va hammasi restart bo'ladi. Restart bazani tuzatmaydi, faqat keraksiz ishga tushish yukini va backoff'ni qo'shadi. Liveness faqat jarayonning o'zini (event loop javob beradimi) tekshirishi kerak."
  - q: "Probe `initialDelaySeconds: 5`, `periodSeconds: 10`. Konteyner `t=0` da ishga tushdi. Kubelet birinchi marta qachon haqiqatan probe yuboradi?"
    options:
      - "5-soniyada: initialDelay tugagach darhol"
      - "15-soniyada: initialDelay va period qo'shiladi"
      - "0-soniyada: initialDelay faqat Ready holatiga tegadi"
      - "10-soniyada: tick'lar period bo'yicha ketadi, 0-soniyadagi tick initialDelay tufayli o'tkazib yuboriladi"
    answer: 3
    explain: "Worker darhol birinchi tick'ni bajaradi, lekin `initialDelaySeconds` hali o'tmaganini ko'rib o'tkazib yuboradi, keyingi tick esa period (10 s) dan keyin. Shu sababli birinchi haqiqiy probe 10-soniyada. `5` va `15` initialDelay tick'larga qo'shiladi degan noto'g'ri tasavvur."
  - q: "Startup probe: `periodSeconds: 5`, `failureThreshold: 12`. Ilova ishga tushishi 90 soniya oladi. Nima bo'ladi va nimani o'zgartirish kerak?"
    options:
      - "Startup budjeti 60 soniya: 12-xatodan keyin konteyner restart qilinadi. `failureThreshold` ni kamida 18 qilish yoki `periodSeconds` ni oshirish kerak"
      - "Startup probe budjeti yo'q, u ilova ochilguncha kutadi"
      - "Liveness probe budjetni qo'shimcha 30 soniyaga uzaytiradi"
      - "Kubelet startup probe xatosida pod'ni Pending holatiga qaytaradi"
    answer: 0
    explain: "Startup probe qolgan probe'larni ushlab turadi, lekin o'zi `failureThreshold * periodSeconds` (12 * 5 = 60 s) ichida muvaffaqiyatli bo'lmasa, konteyner restart qilinadi. 90 soniya uchun kamida 18 ta urinish kerak. Liveness startup tugamaguncha ishlamaydi va budjetga qo'shilmaydi."
  - q: "Hamma replikalar `/ready` da Redis'ni tekshiradi. Redis 40 soniyaga uzildi, ilova esa kesh'siz ham sekin ishlay olardi. Laboratoriyada shu holat o'lchandi. Natija nima va saboq qanday?"
    options:
      - "Faqat bitta pod chiqdi va qolganlari yukni oldi"
      - "Kubernetes pod'larni restart qildi va Redis qaytdi"
      - "Hamma pod endpoint'dan chiqdi, trafik 'connection refused' oldi. Readiness'ni tashqi bog'liqlikka bog'lash butun servis uzilishiga olib kelishi mumkin; kerak bo'lsa ilova degraded rejimda ready qoladi"
      - "Hech narsa bo'lmadi, readiness faqat rollout paytida ishlaydi"
    answer: 2
    explain: "Bog'liqlik hamma replikaga umumiy bo'lsa, readiness hammasini birdan Ready'dan chiqaradi va Service'da endpoint qolmaydi: o'lchovda 40 soniya davomida deyarli hamma so'rov xato bo'ldi. Degraded rejimda javob berishi mumkin bo'lgan servis uchun readiness'ni faqat shu pod trafikni qabul qila olishiga bog'lash kerak."
task:
  title: "Probe qachon o'tadi yoki konteynerni o'ldiradi"
  prompt: |
    `probeOutcome(p, healthyAt)` funksiyasini yozing. Ilova `healthyAt` soniyasidan boshlab (shu soniya ham) probe'ga muvaffaqiyatli javob beradi. Funksiya natijani qaytaradi: `{ result: "passes", at }` yoki `{ result: "restart", at }`.

    Kubelet qoidalari (konteyner `t = 0` da ishga tushgan):

    - Tick'lar `k * period` soniyalarda (`k = 0, 1, 2, ...`). Tick `initialDelay` dan oldin bo'lsa o'tkazib yuboriladi (probe yuborilmaydi va xato sanalmaydi).
    - Tick shu soniya `healthyAt` dan kichik bo'lsa xato, aks holda muvaffaqiyat.
    - `failureThreshold` ta **ketma-ket** xatodan keyin konteyner restart qilinadi (`at` = shu xatoli tick vaqti).
    - Aks holda `successThreshold` ta ketma-ket muvaffaqiyat to'planganda probe o'tadi (`at` = oxirgi muvaffaqiyatli tick vaqti).

    Starter tick'larni `initialDelay + k * period` deb hisoblaydi va shu sabab `initialDelay` period'ga karrali bo'lmaganda noto'g'ri. Testlar 0 va 5 soniyalik `initialDelay`, startup va readiness uslubidagi sozlamalarni tekshiradi.
  lang: ts
  starter: |
    type Probe = { initialDelay: number; period: number; failureThreshold: number; successThreshold: number };

    function probeOutcome(p: Probe, healthyAt: number): { result: "passes" | "restart"; at: number } {
      // TODO: tick'lar k * period da, initialDelay dan oldingilari o'tkazib yuboriladi
      const first = p.initialDelay;
      const failures = Math.max(0, Math.ceil((healthyAt - first) / p.period));
      if (failures >= p.failureThreshold) return { result: "restart", at: first + (p.failureThreshold - 1) * p.period };
      return { result: "passes", at: first + (failures + p.successThreshold - 1) * p.period };
    }

    const liveness: Probe = { initialDelay: 0, period: 10, failureThreshold: 3, successThreshold: 1 };
    const startup: Probe = { initialDelay: 0, period: 5, failureThreshold: 30, successThreshold: 1 };
    console.log("liveness, ilova 45 s da:", JSON.stringify(probeOutcome(liveness, 45)));
    console.log("startup, ilova 45 s da:", JSON.stringify(probeOutcome(startup, 45)));
  solution: |
    type Probe = { initialDelay: number; period: number; failureThreshold: number; successThreshold: number };

    function probeOutcome(p: Probe, healthyAt: number): { result: "passes" | "restart"; at: number } {
      const firstTick = Math.ceil(p.initialDelay / p.period); // birinchi bajariladigan tick indeksi
      const firstGood = Math.max(firstTick, Math.ceil(healthyAt / p.period)); // birinchi muvaffaqiyatli tick
      const failures = firstGood - firstTick;
      if (failures >= p.failureThreshold) return { result: "restart", at: (firstTick + p.failureThreshold - 1) * p.period };
      return { result: "passes", at: (firstGood + p.successThreshold - 1) * p.period };
    }

    const liveness: Probe = { initialDelay: 0, period: 10, failureThreshold: 3, successThreshold: 1 };
    const startup: Probe = { initialDelay: 0, period: 5, failureThreshold: 30, successThreshold: 1 };
    console.log("liveness, ilova 45 s da:", JSON.stringify(probeOutcome(liveness, 45)));
    console.log("startup, ilova 45 s da:", JSON.stringify(probeOutcome(startup, 45)));
  solutionNotes: |
    - Kubelet worker'i tick'larni `time.NewTicker(period)` bilan yuboradi, shuning uchun ular `0, period, 2 * period, ...` da. `initialDelaySeconds` tick vaqtini siljitmaydi, faqat dastlabki tick'larni o'tkazib yuboradi. Natijada `initialDelay: 5` va `period: 10` bo'lsa birinchi haqiqiy probe 10-soniyada.
    - Birinchi muvaffaqiyatli tick indeksi `ceil(healthyAt / period)` (tick aynan `healthyAt` da ham muvaffaqiyatli). Undan oldingi, lekin bajariladigan tick'lar xato.
    - Xatolar soni `failureThreshold` ga yetsa konteyner o'ldiriladi va hodisa shu xatoli tick vaqtida bo'ladi (`firstTick + failureThreshold - 1`). Aks holda `successThreshold` ta muvaffaqiyat kerak: oxirgisi `successThreshold - 1` period keyin.
    - Muvaffaqiyatlar orasida xato bo'lmagani uchun (ilova bir marta sog'lom bo'lsa, qolganlari ham sog'lom) ketma-ketlik sharti soddalashadi. Real ilovada flapping bo'lsa, hisoblagich qayta boshlanadi.
  checklist:
    - "Tick'lar k * period da, initialDelay dan oldingilari o'tkazib yuboriladi"
    - "Birinchi muvaffaqiyatli tick ceil(healthyAt / period) indeksida"
    - "failureThreshold ta xatoda restart vaqti birinchi bajariladigan tick'dan hisoblanadi"
    - "successThreshold > 1 bo'lsa o'tish vaqti keyingi tick'larga suriladi"
---

## Muammo

Uchta tanish holat. Birinchi: `kubectl get pods` `ingest-api-...  1/1 Running` ko'rsatadi, lekin yangi versiya chiqarilgandan keyin bir necha soniya 502 xatolar keladi: pod "Ready" edi, lekin hali Fastify portni ochmagan. Ikkinchi: yangi servis ishga tushganda 45 soniya migratsiyalarni tekshiradi, pod `CrashLoopBackOff` ga tushadi va tuzalmaydi, chunki restart orasidagi kutish ham o'sib boradi. Uchinchi: jamoa "sog'liq" tekshiruvini yaxshi niyat bilan `SELECT 1` bilan boyitadi, PostgreSQL bir daqiqa uziladi va butun servis restart bo'ladi, baza qaytgach esa ilovalar bir vaqtda ulanishga urinib bazani yana yiqitadi.

Hammasi bitta savoldan kelib chiqadi: Kubernetes konteyner "tirik", "tayyor" yoki "hali ishga tushayotgan" ekanini qayerdan biladi? Default javob: jarayon ishlayaptimi. Bu juda zaif signal. Probe'lar kubelet'ga ilovaning o'zidan haqiqiy holatni so'rash imkonini beradi, lekin uch turi uch xil qaror keltiradi va noto'g'ri tanlangani kutilganidan battar ta'sir qiladi. Dars shu uch qarorni va ularni boshqaradigan kubelet qoidalarini ko'rsatadi.

## Asosiy g'oya

### Uch probe, uch qaror

| Probe | Savol | Muvaffaqiyatsiz bo'lsa | Boshlang'ich natija |
|---|---|---|---|
| `startupProbe` | Ilova ishga tushib bo'ldimi? | Konteyner restart qilinadi (`restartPolicy` bo'yicha) | Unknown |
| `livenessProbe` | Ilova tiqilib qolmadimi (deadlock)? | Konteyner restart qilinadi | Success |
| `readinessProbe` | Ilova hozir trafikni qabul qila oladimi? | Pod `Ready` bo'lmaydi, endpoint'dan chiqadi. Restart yo'q | Failure |

Birinchi ustundagi tartib ham muhim. Startup probe'ning vazifasi boshqa ikkisini ushlab turish: u muvaffaqiyatli bo'lguncha liveness va readiness umuman ishlamaydi. Boshlang'ich natijalar ham ongli tanlangan: readiness `Failure` bilan boshlanadi (pod tayyor ekani isbotlanmaguncha trafik olmaydi), liveness `Success` bilan (isbotlanmaguncha o'ldirilmaydi).

Probe turlari to'rtta. `httpGet`: javob kodi 200 dan 399 gacha bo'lsa muvaffaqiyat (manba: `pkg/probe/http`). `tcpSocket`: port ochilsa muvaffaqiyat. `exec`: konteyner ichida buyruq, exit kod 0 bo'lsa muvaffaqiyat. `grpc`: standart gRPC health protokoli. Timeout (default 1 soniya) ham xato hisoblanadi.

### Parametrlar va default'lar

Default'lar `pkg/apis/core/v1/defaults.go` (`SetDefaults_Probe`) dan:

| Maydon | Default | Ma'nosi |
|---|---|---|
| `periodSeconds` | 10 | tick'lar orasidagi vaqt |
| `timeoutSeconds` | 1 | bitta probe uchun kutish |
| `successThreshold` | 1 | muvaffaqiyatga o'tish uchun ketma-ket muvaffaqiyatlar |
| `failureThreshold` | 3 | xatoga o'tish uchun ketma-ket xatolar |
| `initialDelaySeconds` | 0 | konteyner ishga tushgandan beri probe boshlanmaydigan vaqt |

Validatsiyada `successThreshold` liveness va startup uchun faqat 1 bo'lishi mumkin; readiness uchun ko'proq bo'lishi mumkin. Probe darajasida ixtiyoriy `terminationGracePeriodSeconds` ham bor: probe sababli o'ldirilayotgan konteyner uchun pod darajasidagidan boshqa grace period (55-darsda).

### Mexanizm: worker

Har konteyner va probe turi uchun kubelet bitta **worker** ishga tushiradi (`pkg/kubelet/prober/worker.go`). U tsiklda ishlaydi: darhol bir marta `doProbe`, keyin `time.NewTicker(period)` tick'lari. Muhim qoidalar:

- Konteyner ishga tushgan vaqtdan `initialDelaySeconds` o'tmagan bo'lsa, tick o'tkazib yuboriladi. Tick'lar vaqti siljimaydi: `initialDelay: 5` va `period: 10` bo'lsa birinchi haqiqiy probe 10-soniyada.
- Konteyner `started` bo'lmaguncha liveness va readiness probe qilmaydi. `startupProbe` bo'lmasa konteyner ishga tushishi bilanoq `started` hisoblanadi.
- Natija ketma-ket sanaladi: muvaffaqiyat `successThreshold` marta, xato `failureThreshold` marta takrorlangandagina holat o'zgaradi. Bitta xato readiness'ni bekor qilmaydi.
- Liveness xatosida va startup'ning har ikki natijasida worker to'xtaydi (`onHold`) va yangi konteyner ID ko'rinmaguncha probe qilmaydi: restart'dan oldin konteynerga ortiqcha yuk bermaslik uchun.
- Pod o'chirilayotgan bo'lsa (`deletionTimestamp`), liveness va startup probe'lar to'xtaydi: natija `Success` deb yoziladi, restart qilinmasligi uchun. Readiness esa ishlashda davom etadi.

Natija: probe xatosini aniqlash vaqti yaqinlashtirma emas, aniq: `failureThreshold * periodSeconds` soniyagacha (xato birinchi tick'dan boshlansa). Startup probe uchun bu "ishga tushish budjeti".

```mermaid
stateDiagram-v2
  [*] --> Starting: konteyner ishga tushdi
  Starting --> Started: startup probe o'tdi
  Starting --> Restart: failureThreshold ta xato
  Started --> NotReady: readiness xato (failureThreshold)
  NotReady --> Ready: readiness muvaffaqiyat (successThreshold)
  Ready --> NotReady: readiness xato
  Started --> Restart: liveness xato (failureThreshold)
  Ready --> Restart: liveness xato
  Restart --> Starting: backoff va yangi konteyner
```

## Chuqurroq: har probe nimani tekshirsin

### Liveness: faqat jarayonning o'zi

Liveness'ning yagona maqsadi: "restart yordam beradigan holat" ni aniqlash. Deadlock, tugallanmagan event loop, bloklangan thread pool, oxirigacha ketgan fayl deskriptorlari kabilar. Restart yordam bermaydigan holatlarni (bazaga ulanolmaslik, tashqi API xatosi, yuklama oshib ketishi) liveness'ga qo'shish zarar qiladi: ular hamma replikada bir vaqtda sodir bo'ladi, hamma restart bo'ladi, har restart keraksiz ishga tushish yukini va `CrashLoopBackOff` kutishlarini (10 s dan 300 s gacha, 50-dars) qo'shadi.

Node.js ilovada `/healthz` yo'li eng sodda holatda `200` qaytarsin: u event loop'ga yetib borgani o'zi signal. Agar event loop bloklangan bo'lsa (uzoq sinxron hisob), probe `timeoutSeconds` ichida javob ololmaydi va xato bo'ladi. Shu sababli liveness `timeoutSeconds` va `failureThreshold` ni haqiqiy to'xtash davomiyligidan baland qo'ying, aks holda sekin GC yoki katta JSON parse restart sababi bo'ladi.

### Readiness: shu pod hozir trafik olsinmi

Readiness pod'ning `Ready` condition'ini va `EndpointSlice` dagi `ready` bayrog'ini boshqaradi (63-dars). Service faqat `ready: true` endpoint'larga trafik yuboradi. Readiness uchun tashqi bog'liqlik savoli murakkab:

- **Faqat shu pod'ga tegishli bog'liqliklar** (ilova hali kesh'ni isitmadi, konfiguratsiyani yuklamadi, ulanish pool'i bo'sh): readiness'da tekshirish mantiqiy.
- **Hamma replikaga umumiy bog'liqlik** (bitta PostgreSQL, bitta Redis): uzilish hamma pod'ni birdan unready qiladi, Service'da endpoint qolmaydi va servis butunlay uziladi, garchi ilova ba'zi so'rovlarga javob bera olsa ham. Bunday holatda ilova o'zi xatoni qaytarishi yoki degraded rejimda ishlashi yaxshiroq.

Qaror servis xarakteriga bog'liq: ingest qiluvchi servis uchun navbat uzilsa so'rovlarni qabul qilishning ma'nosi yo'q (xato qaytarish va klient qayta urinishi to'g'ri), o'qish servisi uchun kesh uzilishi esa sekin, lekin ishlaydigan holat.

### Startup: sekin ishga tushish

Startup probe liveness'ni ishga tushish paytida xavfsiz qilish uchun. Alternativa `initialDelaySeconds` katta qilish: u ilova tez ishga tushsa ham ortiqcha kutish qo'yadi va deadlock'ni kech aniqlaydi. Startup bilan `failureThreshold * periodSeconds` kerakli maksimal vaqtni beradi, ilova tez ochilsa probe darhol o'tadi (period tick'iga qadar), keyin liveness o'zining qattiq sozlamalari bilan ishlaydi. Misol: 90 soniyagacha ishga tushish uchun `periodSeconds: 5`, `failureThreshold: 18` yoki ko'proq.

## Misol: laboratoriya va real klaster

Birinchi blok bir xil sekin ilovani (port 45-soniyada ochiladi) ikki sozlama bilan ishga tushiradi: liveness va readiness, keyin startup qo'shilgan variant.

```ops run
const POD = (probes: string) => `apiVersion: v1
kind: Pod
metadata: { name: api, labels: { app: api } }
spec:
  containers:
  - name: api
    image: slow-api:1
    ports: [{ containerPort: 8080 }]
${probes}`;
const LIVE = "    livenessProbe: { httpGet: { path: /healthz, port: 8080 }, periodSeconds: 10, failureThreshold: 3 }";
const READY = "    readinessProbe: { httpGet: { path: /ready, port: 8080 }, periodSeconds: 5 }";
const STARTUP = "    startupProbe: { httpGet: { path: /healthz, port: 8080 }, periodSeconds: 5, failureThreshold: 30 }";
function trial(label: string, probes: string) {
  const c = new ops.k8s.Cluster({ seed: 1 });
  c.app("slow-api:1", { startup: 45 });
  c.apply(POD(probes));
  let readyAt = -1, restartAt = -1;
  for (let t = 0; t < 200; t++) {
    c.run(1);
    if (readyAt < 0 && c.pods()[0].isReady) readyAt = c.now;
    if (restartAt < 0 && c.pods()[0].restarts > 0) restartAt = c.now;
  }
  const p = c.pods()[0];
  return { probe: label, "birinchi Ready, s": readyAt, "birinchi restart, s": restartAt, "restart (200 s)": p.restarts, holat: p.status };
}
ops.table([trial("liveness + readiness", LIVE + "\n" + READY), trial("startup + liveness + readiness", STARTUP + "\n" + LIVE + "\n" + READY)]);
```

```text
 probe                          | birinchi Ready, s | birinchi restart, s | restart (200 s) | holat
--------------------------------+-------------------+---------------------+-----------------+-----------
 liveness + readiness           | -1                | 28                  | 4               | Completed
 startup + liveness + readiness | 52                | -1                  | 0               | Running
```

Birinchi sozlamada liveness tick'lari 0, 10 va 20-soniyalarda `connection refused` oladi, uchinchi xatodan keyin konteyner restart qilinadi (model restart'ni 28-soniyada ko'rsatdi) va ilova hech qachon 45 soniyaga yetmaydi: 200 soniyada 4 restart, pod bir marta ham Ready bo'lmadi. Ikkinchisida startup probe 5 soniyada bir tekshiradi, 45-soniyada o'tadi (budjet 30 * 5 = 150 s), shundan keyingina liveness va readiness ishga tushadi va pod 52-soniyada Ready. Model tick vaqtlarini boshlanish momentidan hisoblaydi (`initialDelaySeconds: 0` da bu real kubelet bilan mos).

Real klasterda xuddi shu tajriba (namespace `l54`): `busybox` 20 soniya uxlab, keyin `httpd` ni 8080 portda ishga tushiradi. Ikkita pod: faqat liveness (`periodSeconds: 2`, `failureThreshold: 3`) va startup probe (`periodSeconds: 2`, `failureThreshold: 15`) bilan birga liveness va readiness:

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
kubectl -n l54 apply -f slow.yaml
for i in $(seq 1 14); do sleep 3; echo "t=$((i*3))s $(kubectl -n l54 get pods --no-headers | awk '{printf "%s %s %s %s | ", $1,$2,$3,$4}')"; done
```

```text
t=3s slow-live 1/1 Running 0 | slow-startup 0/1 Running 0 | 
t=9s slow-live 1/1 Running 0 | slow-startup 0/1 Running 0 | 
t=21s slow-live 1/1 Running 0 | slow-startup 0/1 Running 0 | 
t=24s slow-live 1/1 Running 0 | slow-startup 1/1 Running 0 | 
t=33s slow-live 1/1 Running 0 | slow-startup 1/1 Running 0 | 
t=36s slow-live 1/1 Running 1 | slow-startup 1/1 Running 0 | 
t=42s slow-live 1/1 Running 1 | slow-startup 1/1 Running 0 | 
```

`slow-startup` 24-soniyada Ready bo'ldi: `httpd` 20 soniyada ochildi, startup probe keyingi tick'da o'tdi, readiness esa undan keyin. `slow-live` ga e'tibor bering: unda readiness probe yo'q, shuning uchun u birinchi soniyadan `1/1` ko'rinadi, ya'ni hali hech narsa tinglamayotgan pod "tayyor" va Service unga trafik yuboradi. Birinchi restart 36-soniyada, garchi liveness 6-soniyadayoq o'ldirishga qaror qilgan bo'lsa ham. `kubectl describe pod slow-live` hodisalari buni ko'rsatadi:

```text
  Type     Reason     Age                From     Message
  ----     ------     ----               ----     -------
  Normal   Started    18s (x2 over 53s)  kubelet  spec.containers{api}: Container started
  Warning  Unhealthy  12s (x6 over 52s)  kubelet  spec.containers{api}: Liveness probe failed: Get "http://10.42.0.109:8080/index.html": dial tcp 10.42.0.109:8080: connect: connection refused
  Normal   Killing    12s (x2 over 48s)  kubelet  spec.containers{api}: Container api failed liveness probe, will be restarted
```

`Killing` birinchi marta 48 soniya oldin (ya'ni konteyner ishga tushgandan 6 soniya keyin) yozilgan, lekin konteyner 35 soniyada o'ldi: `sh -c` PID 1 bo'lgani uchun `SIGTERM` ni e'tiborsiz qoldiradi va faqat 30 soniyalik `terminationGracePeriodSeconds` tugagach `SIGKILL` bilan o'ldiriladi (exit kod 137). Bu 55-dars mavzusi, Linux kursining 59-darsida ham ko'rilgan: probe sababli o'lishga ham xuddi shu grace period qo'llanadi.

Ikkinchi blok readiness'ning umumiy bog'liqlik bilan xavfini o'lchaydi. Uch replikali servis, Redis 60 dan 100-soniyagacha uzilgan. Birinchi variantda `/ready` Redis'ni tekshiradi, ikkinchisida faqat jarayonning o'zini. Model bu yerda ikkinchi variantda so'rovlar muvaffaqiyatli deb hisoblaydi (ilova Redis'siz degraded ishlay oladi): bu faraz, har servis uchun to'g'ri bo'lavermaydi.

```ops run
const DEP = (img: string) => `apiVersion: apps/v1
kind: Deployment
metadata: { name: api }
spec:
  replicas: 3
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
      - name: api
        image: ${img}
        ports: [{ containerPort: 8080 }]
        readinessProbe: { httpGet: { path: /ready, port: 8080 }, periodSeconds: 2, failureThreshold: 2 }
---
apiVersion: v1
kind: Service
metadata: { name: api }
spec: { selector: { app: api }, ports: [{ port: 80, targetPort: 8080 }] }`;
function trial(label: string, img: string, dependsOnRedis: boolean) {
  const c = new ops.k8s.Cluster({ seed: 1 });
  // Redis 60-100 s oralig'ida ishlamaydi. /ready unga bog'liqmi?
  c.app(img, { startup: 2, ready: dependsOnRedis ? (_t, ctx) => !(ctx.now >= 60 && ctx.now < 100) : true });
  c.apply(DEP(img));
  c.run(20);
  c.traffic({ service: "api", rps: 30 });
  c.run(110);
  const rows = c.metrics.traffic.filter((r) => r.t >= 60 && r.t < 100);
  const ok = rows.reduce((a, r) => a + r.ok, 0), err = rows.reduce((a, r) => a + r.errors, 0);
  return { "/ready": label, "OK so'rov": Math.round(ok), "xato so'rov": Math.round(err) };
}
ops.table([trial("Redis'ni tekshiradi", "a:1", true), trial("faqat jarayonni tekshiradi", "b:1", false)]);
```

```text
 /ready                     | OK so'rov | xato so'rov
----------------------------+-----------+-------------
 Redis'ni tekshiradi        | 90        | 1110
 faqat jarayonni tekshiradi | 1200      | 0
```

Redis'ga bog'langan readiness uzilish davomida (40 soniya, 30 so'rov/s, jami 1200) deyarli hamma so'rovni "connection refused" bilan rad etdi: uch pod ham birdan endpoint'dan chiqdi. Ikkinchi variantda xato yo'q, lekin faqat ilova haqiqatan Redis'siz javob bera olsa. Tanlov kod darajasidagi savol: readiness ilova ichida so'rovga javob bera olishni tekshirishi kerak, hamma replikaga umumiy tashqi tizimning holatini emas.

Uchinchi blok liveness'ning vazifasini ko'rsatadi: ilova 40-soniyadan keyin tiqilib qoladi (deadlock), liveness 5 soniyada bir tekshiradi, `failureThreshold: 3`.

```ops run
const c = new ops.k8s.Cluster({ seed: 1 });
c.app("api:1", { startup: 2, livenessBreaksAfter: 40 });
c.apply(`apiVersion: v1
kind: Pod
metadata: { name: api }
spec:
  containers:
  - name: api
    image: api:1
    ports: [{ containerPort: 8080 }]
    livenessProbe: { httpGet: { path: /healthz, port: 8080 }, periodSeconds: 5, failureThreshold: 3, timeoutSeconds: 1 }
    readinessProbe: { httpGet: { path: /ready, port: 8080 }, periodSeconds: 5 }`);
c.run(60);
c.kubectl("get pod api");
for (const e of c.events({ reason: "Killing" })) console.log(`t=${e.t} ${e.reason}: ${e.message}`);
for (const e of c.events({ reason: "Unhealthy" }).filter((x) => x.message.includes("statuscode"))) console.log(`t=${e.t} x${e.count} ${e.reason}: ${e.message}`);
```

```text
NAME   READY   STATUS    RESTARTS     AGE
api    0/1     Running   1 (3s ago)   60s
t=56 Killing: Container api failed liveness probe, will be restarted
t=56 x3 Unhealthy: Liveness probe failed: HTTP probe failed with statuscode: 500
```

Deadlock 40-soniyada boshlandi, probe xatolari 45, 50 va 55-soniyalarda (`x3`), uchinchisidan keyin `Killing` va restart. Aniqlash vaqti `failureThreshold * periodSeconds = 15` soniya. Model 56-soniyada kuzatdi, yangi konteyner esa hali ishga tushmagan (`0/1`, `RESTARTS 1`).

Endi readiness'ning real xatti-harakati. Pod'da `nginx` bor, readiness `/ready` yo'liga (u yo'q), Service uni tanlaydi:

```bash
kubectl -n l54 get pod web
kubectl -n l54 get endpointslice -l kubernetes.io/service-name=web -o jsonpath='{.items[0].endpoints}'
kubectl -n l54 get events --field-selector involvedObject.name=web,reason=Unhealthy -o custom-columns=REASON:.reason,MSG:.message
```

```text
NAME   READY   STATUS    RESTARTS   AGE
web    0/1     Running   0          9s
[{"addresses":["10.42.0.132"],"conditions":{"ready":false,"serving":false,"terminating":false},"nodeName":"vm","targetRef":{"kind":"Pod","name":"web","namespace":"l54","uid":"e5e8498d-0545-4027-926b-582d15ff2114"}}]
REASON      MSG
Unhealthy   Readiness probe failed: Get "http://10.42.0.132:80/ready": dial tcp 10.42.0.132:80: connect: connection refused
Unhealthy   Readiness probe failed: HTTP probe failed with statuscode: 404
```

`0/1 Running` va `RESTARTS 0`: readiness xatosi konteynerga tegmaydi. EndpointSlice'da pod bor, lekin `ready: false`, shuning uchun Service unga trafik yubormaydi. Birinchi xato `connection refused` (nginx hali ochilmagan), keyin `404`: `/ready` fayli yo'q. Faylni yaratganimizdan 4 soniya keyin pod `1/1` bo'ldi va endpoint `{"ready":true,"serving":true,"terminating":false}` ga o'tdi.

### Mashq: probe vaqtini hisoblash

Starter tick'larni `initialDelay + k * period` deb hisoblaydi. Haqiqiy kubelet tick'lari `k * period` da va dastlabki tick'lar `initialDelay` bilan o'tkazib yuboriladi.

```ops run
type Probe = { initialDelay: number; period: number; failureThreshold: number; successThreshold: number };

function probeOutcome(p: Probe, healthyAt: number): { result: "passes" | "restart"; at: number } {
  // TODO: tick'lar k * period da, initialDelay dan oldingilari o'tkazib yuboriladi
  const first = p.initialDelay;
  const failures = Math.max(0, Math.ceil((healthyAt - first) / p.period));
  if (failures >= p.failureThreshold) return { result: "restart", at: first + (p.failureThreshold - 1) * p.period };
  return { result: "passes", at: first + (failures + p.successThreshold - 1) * p.period };
}

const liveness: Probe = { initialDelay: 0, period: 10, failureThreshold: 3, successThreshold: 1 };
const startup: Probe = { initialDelay: 0, period: 5, failureThreshold: 30, successThreshold: 1 };
console.log("liveness, ilova 45 s da:", JSON.stringify(probeOutcome(liveness, 45)));
console.log("startup, ilova 45 s da:", JSON.stringify(probeOutcome(startup, 45)));
```

```ops test
const J = JSON.stringify;
check("liveness (10 s x 3) ilova 45 s da ochilsa 20-soniyada restart", () => J(probeOutcome({ initialDelay: 0, period: 10, failureThreshold: 3, successThreshold: 1 }, 45)) === J({ result: "restart", at: 20 }));
check("startup (5 s x 30) ilova 45 s da ochilsa 45-soniyada o'tadi", () => J(probeOutcome({ initialDelay: 0, period: 5, failureThreshold: 30, successThreshold: 1 }, 45)) === J({ result: "passes", at: 45 }));
check("initialDelay 5, period 10: ilova darhol sog'lom bo'lsa ham birinchi probe 10-soniyada", () => J(probeOutcome({ initialDelay: 5, period: 10, failureThreshold: 3, successThreshold: 1 }, 0)) === J({ result: "passes", at: 10 }));
check("readiness successThreshold 2: ikkinchi muvaffaqiyatli tick'da o'tadi", () => J(probeOutcome({ initialDelay: 0, period: 5, failureThreshold: 3, successThreshold: 2 }, 7)) === J({ result: "passes", at: 15 }));
check("initialDelay 25 va period 10: tick'lar 30, 40 da, 3-xatoda restart 50 da", () => J(probeOutcome({ initialDelay: 25, period: 10, failureThreshold: 3, successThreshold: 1 }, 100)) === J({ result: "restart", at: 50 }));
check("ilova aynan tick vaqtida sog'lom bo'lsa o'sha tick o'tadi", () => J(probeOutcome({ initialDelay: 0, period: 10, failureThreshold: 3, successThreshold: 1 }, 20)) === J({ result: "passes", at: 20 }));
```

## Qachon qo'llamaslik kerak

- **Liveness'ni tashqi bog'liqlik bilan bog'lamang.** Baza, Redis, boshqa servis: ularning uzilishi restart bilan tuzalmaydi va hamma replikani bir vaqtda o'ldiradi. Liveness faqat jarayon ichidagi tiqilishni aniqlasin.
- **Liveness shart emas.** Ko'p servis uchun jarayon o'zi chiqib ketadi (xato, `uncaughtException`) va kubelet restart qiladi. Deadlock bo'lishi mumkin bo'lmagan oddiy servisga liveness qo'shish faqat yolg'on restart xavfini qo'shadi. Node.js'da event loop to'liq bloklansa, jarayon tirik, lekin hech narsaga javob bermaydi: shu holat liveness'ni oqlaydi.
- **Liveness va readiness uchun bir xil yo'l.** Ikkalasini ham `/health` ga qo'ysangiz, readiness xatosi liveness xatosi ham bo'ladi va yuklama paytida pod restart bo'ladi. Alohida endpoint'lar: `/healthz` (jarayon tirik) va `/ready` (trafik qabul qiladi).
- **`initialDelaySeconds` bilan sekin ishga tushishni yopmang.** Qiymat eng yomon holat uchun tanlanadi, shuning uchun tez ishga tushganda ham ortiqcha kutadi. Startup probe tezlikni saqlab, budjetni beradi.
- **Og'ir probe yozmang.** Har 5 soniyada uzoq so'rov (SQL, tashqi API) yukni oshiradi va probe'ning o'zi timeout beradi. Probe endpoint'i arzon va sinxron-bloklanmagan bo'lsin.
- **Readiness uchun juda qattiq `failureThreshold: 1`.** Bitta sekin javob pod'ni endpoint'dan chiqaradi va qolgan pod'larga yuk oshib, ular ham chiqib ketishi mumkin (kaskad). 2-3 ta xato oqilona.
- **Probe rollout'ni qayta ishga tushirishning o'rnini bosmaydi.** Readiness probe'siz Deployment (53-dars) har yangi pod'ni darhol "tayyor" deb hisoblab, eski pod'larni o'chiradi.

## Production'da

- Har servisga kamida readiness probe qo'ying va `kubectl describe pod` da `Unhealthy` hodisalarini kuzating. `0/1 Running` va `RESTARTS 0` readiness xatosi, `RESTARTS` o'sib borsa liveness yoki startup yoki OOM (56-dars). `kubectl get pod -o jsonpath='{.status.containerStatuses[0].lastState}'` oxirgi to'xtash sababini (exit kod, reason) beradi.
- Sekin ishga tushadigan servisga startup probe qo'ying: budjet `failureThreshold * periodSeconds` ni eng sekin ishga tushishdan 2-3 baravar baland tanlang. Real ishga tushish vaqtini deploy paytidagi `Started` va `Ready` hodisalari orasidan o'lchang.
- Probe xatolarini metrikada kuzating: `kube_pod_container_status_restarts_total` va `kube_pod_status_ready` (kube-state-metrics) alert uchun yaxshi asos; kubelet'ning probe metrikalari ham bor, lekin ularni klasterda tekshirib ko'ring (Prometheus moduli, 95-dars va undan keyin).
- Readiness endpoint'ini o'z ilovangiz ichida boshqaring: graceful shutdown paytida `503` qaytaring (55-dars), warmup tugaguncha ham.
- Fastify'da yo'llarni alohida yozing: `/healthz` ma'lumotlar bazasiga murojaat qilmaydi, `/ready` esa ichki holatga qaraydi (navbatga ulanish pool'ida bo'sh joy bormi, konfiguratsiya yuklandimi). Ularni autentifikatsiya va log middleware'idan tashqarida qoldiring.
- `timeoutSeconds` default 1 soniya: sekin GC yoki CPU throttling (56-dars) probe'ni timeout qiladi. Yuklama ostida `Unhealthy` hodisalari ko'paysa, avval resurslarni tekshiring, keyin timeout'ni oshiring.
- Sozlamalarni ko'rib chiqish ro'yxati: har probe uchun yo'l, port, `periodSeconds`, `failureThreshold`, natijada aniqlash vaqti (`failureThreshold * periodSeconds`) va u servis uchun maqbulmi.

## Xulosa

- Uch probe uch qaror beradi: startup (ishga tushish tugadimi, muvaffaqiyatsiz bo'lsa restart), liveness (restart yordam beradigan tiqilish bormi), readiness (hozir trafik qabul qilish mumkinmi, muvaffaqiyatsiz bo'lsa faqat endpoint'dan chiqish).
- Boshlang'ich natijalar: readiness Failure, liveness Success, startup Unknown. Startup muvaffaqiyatli bo'lguncha qolgan ikki probe ishlamaydi. Default'lar: `periodSeconds` 10, `timeoutSeconds` 1, `successThreshold` 1, `failureThreshold` 3, `initialDelaySeconds` 0.
- Tick'lar `k * period` da, `initialDelaySeconds` faqat dastlabki tick'larni o'tkazib yuboradi. Xatoni aniqlash vaqti `failureThreshold * periodSeconds`, startup uchun u ishga tushish budjeti.
- Liveness faqat jarayonning o'zini tekshirsin: tashqi bog'liqlik uzilishi hamma replikani bir vaqtda restart qiladi va tiklanishni cho'zadi.
- Readiness'ni hamma replikaga umumiy bog'liqlikka bog'lasangiz, uzilish butun servisni endpoint'dan chiqaradi. Laboratoriyada 40 soniyada 1200 so'rovning deyarli hammasi rad etildi.
- `1/1 Running` probe'siz hech narsa isbotlamaydi: konteyner ishga tushishi bilan Ready bo'ladi va Service unga trafik yuboradi.
