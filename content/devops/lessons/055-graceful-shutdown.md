---
n: 55
slug: graceful-shutdown
title: "Graceful shutdown: SIGTERM, preStop va terminationGracePeriodSeconds"
summary: "Pod o'chirilganda ikki jarayon bir vaqtda ketadi: kubelet konteynerni to'xtatadi, control plane esa pod'ni Service endpoint'laridan chiqaradi. Ular o'rtasidagi poyga rollout paytidagi 502 va ulanish uzilishlarining asosiy sababi. Dars Kubernetes 1.37 manba kodi bilan to'xtatish ketma-ketligini ochadi: deletionTimestamp, preStop hook va grace period bir hisobdan ketishi, SIGTERM, 2 soniyalik minimum va SIGKILL, EndpointSlice'dagi ready, serving va terminating shartlari. Laboratoriyada preStop sleep'ning kerakli uzunligi endpoint kechikishiga bog'liqligi o'lchanadi, real k3s klasterida SIGTERM vaqti, pod'ni tinglamaydigan PID 1 va `sh -c` tufayli 30 soniya kutish ko'rsatiladi."
duration: 75
sources:
  - id: k8s-pod-lifecycle
    note: "Pod'ni to'xtatish ketma-ketligi, terminationGracePeriodSeconds (default 30), SIGTERM va SIGKILL, majburiy o'chirish"
  - id: k8s-hooks
    note: "preStop hook, exec, httpGet va sleep handler'lari, hook grace period hisobiga kirishi, FailedPreStopHook"
  - id: k8s-endpointslices
    note: "EndpointSlice shartlari: ready, serving va terminating; terminating endpoint'lar trafikdan chiqishi"
quiz:
  - q: "Pod'da `terminationGracePeriodSeconds: 30`, `preStop` hook 20 soniya ishlaydi, ilova esa SIGTERM'dan keyin tozalash uchun 15 soniya kerak. Pod o'chiriladi. Nima bo'ladi?"
    options:
      - "Ilova SIGTERM'ni 20-soniyada oladi, 15 soniya ishlaydi va 35-soniyada toza chiqadi: grace period faqat SIGTERM'dan keyin hisoblanadi"
      - "SIGTERM 20-soniyada keladi, grace period esa 30-soniyada tugaydi: ilovaga 10 soniya qoladi, shundan keyin SIGKILL va exit kodi 137"
      - "Kubelet preStop tugashini kutadi va grace period'ni 20 soniyaga uzaytiradi"
      - "preStop va SIGTERM bir vaqtda yuboriladi, shuning uchun ilova 15 soniyada chiqadi"
    answer: 1
    explain: "Grace period pod o'chirish so'rovi bilan boshlanadi va preStop hamda to'xtatish uchun umumiy hisoblanadi. SIGTERM faqat preStop tugagach yuboriladi (20-soniya), qolgan 10 soniya ilova uchun yetmaydi va SIGKILL (exit 137) keladi. Birinchi variant grace period hisobini noto'g'ri boshlaydi, uchinchisi mavjud bo'lmagan uzaytirishni nazarda tutadi, to'rtinchisi esa tartibni buzadi: preStop SIGTERM'dan oldin tugashi shart."
  - q: "Rollout paytida preStop'siz Deployment'da bir necha soniya 502 va `connection refused` ko'rinadi. Asosiy sabab qaysi?"
    options:
      - "Yangi pod'lar hali tayyor emas, shuning uchun Service ularni tanlay olmaydi"
      - "SIGTERM'ni ilova e'tiborsiz qoldiradi va kubelet shu paytda trafikni to'xtata olmaydi"
      - "Rolling update eski pod'ni yangisi Ready bo'lmasdan o'chiradi"
      - "Pod'ni o'chirish ikki parallel jarayon: kubelet SIGTERM yuboradi, endpoint'ni yangilash va kube-proxy qoidalari esa bir necha soniya kechikadi. Shu oraliqda trafik allaqachon yopilgan ilovaga ketadi"
    answer: 3
    explain: "Kubelet va EndpointSlice controller pod'ning deletionTimestamp'ini bir vaqtda ko'radi. Ilova SIGTERM'dan keyin tinglashni to'xtatsa, endpoint'ni o'chirish tarmoqqa yetib borguncha (EndpointSlice, kube-proxy, load balancer) so'rovlar xatoga tushadi. preStop sleep SIGTERM'ni shu kechikishdan keyinga suradi. Rolling update yangi pod Ready bo'lmaguncha eskisini o'chirmaydi (53-dars), shuning uchun boshqa variantlar sababni noto'g'ri ko'rsatadi."
  - q: "Konteyner `command: [\"sh\", \"-c\", \"node server.js\"]` bilan ishga tushadi. Ilovada SIGTERM handler bor, lekin pod har safar to'liq 30 soniya `Terminating` turadi va exit kodi 137. Nega?"
    options:
      - "PID 1 `sh`, u SIGTERM'ni `node`'ga yetkazmaydi: node handler'iga signal kelmaydi va grace period tugagach SIGKILL keladi. Yechim `exec node server.js`, to'g'ridan-to'g'ri `command: [\"node\", ...]` yoki tini kabi init"
      - "Node.js SIGTERM'ni umuman qo'llab-quvvatlamaydi, faqat SIGINT'ni"
      - "terminationGracePeriodSeconds minimal qiymati 30, undan kam bo'lmaydi"
      - "kubelet Node.js jarayonlariga SIGTERM yubormaydi, faqat SIGKILL"
    answer: 0
    explain: "Shell PID 1 bo'lib, o'zida SIGTERM handler yo'q: signal handler'siz PID 1'ga yetib kelmaydi (kernel qoidasi, Linux kursining 59-darsi), shell uni farzandga uzatmaydi. Real klasterda to'g'ridan-to'g'ri `node` pod'i 1 soniyada, `sh -c` orqali ishga tushgani 11 soniyada (10 grace + 1) yo'qoldi. Node.js SIGTERM'ni qo'llab-quvvatlaydi, minimal grace period 30 emas, kubelet esa avval SIGTERM yuboradi."
  - q: "Pod `Terminating` holatida, preStop sleep ishlayapti, readiness probe hali o'tmoqda. EndpointSlice'dagi shu pod endpoint'ining shartlari qanday?"
    options:
      - "`ready: true`, `serving: true`, `terminating: false`: endpoint o'zgarmaydi, chunki pod hali ishlayapti"
      - "`ready: false`, `serving: false`, `terminating: true`: endpoint to'liq yo'q qilinadi"
      - "`ready: false`, `serving: true`, `terminating: true`: endpoint ro'yxatda qoladi, lekin odatdagi trafik uchun ishlatilmaydi"
      - "Endpoint EndpointSlice'dan darhol o'chiriladi va shartlarni ko'rib bo'lmaydi"
    answer: 2
    explain: "Terminating pod'ning endpoint'i darhol o'chirilmaydi: `terminating: true` bo'ladi, `ready` esa orqaga moslik uchun har doim `false`. `serving` pod'ning Ready shartini aks ettiradi, shuning uchun probe o'tayotgan pod uchun `true`. Real k3s klasterida aynan shu uch qiymat ko'rindi. Service proxy'lari terminating endpoint'ni odatda e'tiborsiz qoldiradi, ammo hamma endpoint terminating bo'lsa, serving bo'lganlariga trafik yuborishi mumkin."
  - q: "Pod'da `terminationGracePeriodSeconds: 10`, preStop esa `exec` bilan `sleep 12`. Ilova SIGTERM'dan keyin 1 soniyada chiqadi. Kubelet shu holatni qanday boshqaradi?"
    options:
      - "preStop 12 soniya ishlaydi, keyin SIGTERM va ilova toza chiqadi: grace period preStop uchun hisobga olinmaydi"
      - "10 soniyada preStop kutish tugaydi, kubelet SIGTERM yuboradi va qolgan vaqt 0 bo'lgani uchun 2 soniyalik minimum beradi. Ilova 1 soniyada chiqsa ham, jami muddat 10 + 2 = 12 soniyadan oshmaydi"
      - "Pod API'da yaratilmaydi, chunki preStop grace period'dan uzun bo'lolmaydi"
      - "SIGKILL darhol 10-soniyada keladi, 2 soniyalik minimum faqat probe'lar uchun"
    answer: 1
    explain: "`killContainer` preStop'ni grace period bilan cheklaydi, qolgan vaqtni hisoblaydi va u 2 soniyadan kam bo'lsa, 2 ga ko'taradi (`minimumGracePeriodInSeconds`). Shuning uchun SIGTERM 10-soniyada, SIGKILL esa eng kechi 12-soniyada keladi. Uchinchi variant `sleep` action uchun to'g'ri (API uni grace period'dan uzun bo'lsa rad etadi), lekin `exec` hook'ni tekshirmaydi: u ishga tushadi. Birinchi va to'rtinchi variantlar manbaga zid."
  - q: "Servis `SIGTERM` olgach darhol `server.close()` chaqiradi va keyin chiqadi, lekin preStop'i yo'q. Ba'zi mijozlarda hamon 'connection reset' ko'rinadi. Eng to'g'ri tuzatish qaysi?"
    options:
      - "terminationGracePeriodSeconds'ni 300 ga oshirish"
      - "readinessProbe'ni o'chirib tashlash"
      - "SIGTERM'ni e'tiborsiz qoldirish va faqat SIGKILL'ga ishonish"
      - "Pod endpoint'dan chiqquncha kutish uchun preStop sleep (yoki ilova ichida SIGTERM'dan keyingi pauza) qo'shish, keyin `server.close()` va keep-alive ulanishlarni yopish"
    answer: 3
    explain: "Muammo kechikish: SIGTERM'dan keyin ham yangi so'rovlar kelaveradi, chunki endpoint yangilanishi hali tarqalmagan. Kutish (preStop sleep) va keyin graceful close shu oraliqni yopadi. Grace period'ni oshirish kutishni o'zi qo'shmaydi, ilova baribir darhol yopadi. Readiness'ni olib tashlash holatni yomonlashtiradi, SIGTERM'ni e'tiborsiz qoldirish esa har o'chirishni SIGKILL'ga aylantiradi."
task:
  title: "O'chirish ketma-ketligi: SIGTERM, SIGKILL va xato oynasi"
  prompt: |
    `shutdownPlan(s)` funksiyasini yozing. U bitta konteynerni o'chirishda kubelet qanday ishlashini hisoblaydi. Kirish: `{ grace, preStop, shutdown, ignoresSigterm?, propagation }` (hammasi soniyada). O'chirish so'rovi `t = 0` da keladi. Natija: `{ sigtermAt, killAt, goneAt, outcome, exitCode, errorSeconds }`.

    - preStop grace period ichida ishlaydi va u bilan cheklanadi: `sigtermAt = min(preStop, grace)`.
    - preStop'dan keyin qolgan vaqt `grace - sigtermAt`. U 2 soniyadan kam bo'lsa, 2 ga ko'tariladi. `killAt = sigtermAt + qolgan vaqt`.
    - Ilova SIGTERM'dan `shutdown` soniya keyin chiqadi: `exitAt = sigtermAt + shutdown`. `ignoresSigterm` bo'lsa, u hech qachon chiqmaydi (`Infinity`).
    - `exitAt < killAt` bo'lsa `outcome: "clean"`, `exitCode: 0`, `goneAt = exitAt`. Aks holda `outcome: "killed"`, `exitCode: 137`, `goneAt = killAt`.
    - `propagation` endpoint o'zgarishi tarmoqqa yetib borish vaqti. SIGTERM'dan keyin ilova yangi so'rovlarni qabul qilmaydi: `errorSeconds = max(0, propagation - sigtermAt)`.

    Starter preStop'ni hisobga olmaydi, 2 soniyalik minimumni bilmaydi va SIGTERM'ni har doim `t = 0` da yuboradi. Testlar grace period, preStop, sekin shutdown va SIGTERM'ni eshitmaydigan holatlarni tekshiradi.
  lang: ts
  starter: |
    type ShutdownSpec = {
      grace: number;
      preStop: number;
      shutdown: number;
      ignoresSigterm?: boolean;
      propagation: number;
    };

    function shutdownPlan(s: ShutdownSpec) {
      // TODO: preStop grace period'ning bir qismini yeydi; qolgan vaqt kamida 2 s; SIGTERM preStop'dan keyin
      const sigtermAt = 0;
      const killAt = s.grace;
      const exitAt = s.ignoresSigterm ? Infinity : sigtermAt + s.shutdown;
      const clean = exitAt < killAt;
      return {
        sigtermAt,
        killAt,
        goneAt: clean ? exitAt : killAt,
        outcome: clean ? "clean" : "killed",
        exitCode: clean ? 0 : 137,
        errorSeconds: Math.max(0, s.propagation - sigtermAt),
      };
    }

    console.log(JSON.stringify(shutdownPlan({ grace: 30, preStop: 5, shutdown: 2, propagation: 4 })));
    console.log(JSON.stringify(shutdownPlan({ grace: 30, preStop: 0, shutdown: 2, propagation: 4 })));
    console.log(JSON.stringify(shutdownPlan({ grace: 10, preStop: 5, shutdown: 40, propagation: 4 })));
  solution: |
    type ShutdownSpec = {
      grace: number;
      preStop: number;
      shutdown: number;
      ignoresSigterm?: boolean;
      propagation: number;
    };

    function shutdownPlan(s: ShutdownSpec) {
      const sigtermAt = Math.min(s.preStop, s.grace);
      const left = Math.max(s.grace - sigtermAt, 2);
      const killAt = sigtermAt + left;
      const exitAt = s.ignoresSigterm ? Infinity : sigtermAt + s.shutdown;
      const clean = exitAt < killAt;
      return {
        sigtermAt,
        killAt,
        goneAt: clean ? exitAt : killAt,
        outcome: clean ? "clean" : "killed",
        exitCode: clean ? 0 : 137,
        errorSeconds: Math.max(0, s.propagation - sigtermAt),
      };
    }

    console.log(JSON.stringify(shutdownPlan({ grace: 30, preStop: 5, shutdown: 2, propagation: 4 })));
    console.log(JSON.stringify(shutdownPlan({ grace: 30, preStop: 0, shutdown: 2, propagation: 4 })));
    console.log(JSON.stringify(shutdownPlan({ grace: 10, preStop: 5, shutdown: 40, propagation: 4 })));
  solutionNotes: |
    - `sigtermAt = min(preStop, grace)`: kubelet preStop'ni grace period bilan cheklaydi (`executePreStopHook` grace'dan keyin kutishni to'xtatadi), SIGTERM faqat preStop tugagach yuboriladi.
    - Qolgan vaqt `grace - sigtermAt`, lekin kamida 2 soniya (`minimumGracePeriodInSeconds`). Shuning uchun preStop grace'dan uzun bo'lsa, SIGKILL eng kechi `grace + 2` da keladi.
    - Xato oynasi SIGTERM vaqtiga bog'liq: SIGTERM endpoint yangilanishi tarqalishidan oldin kelsa, `propagation - sigtermAt` soniya so'rovlar yopilgan ilovaga boradi. preStop sleep shu oraliqni yopadi.
    - `exitAt < killAt` qat'iy tengsizlik: ikkalasi teng bo'lsa natija poyga, shuning uchun testlar bunday holatdan qochadi, haqiqiy tizimda ham unga tayanmang.
  checklist:
    - "SIGTERM preStop tugagach, grace period bilan cheklangan holda yuboriladi"
    - "Qolgan vaqt 2 soniyadan kam bo'lmaydi"
    - "Sekin yoki SIGTERM'ni eshitmaydigan ilova SIGKILL va exit 137 oladi"
    - "Xato oynasi propagation va SIGTERM vaqti farqidan hisoblanadi"
---

## Muammo

`ingest-api` ning yangi versiyasi rolling update bilan chiqarilmoqda. Dashboard'da har deploy paytida 5-10 soniyalik xato to'lqini ko'rinadi: ba'zi mijozlar `502`, ba'zilari `connection reset by peer` oladi. Yangi pod'lar sog'lom, eski pod'lar toza o'chiriladi, 53-darsdagi `maxUnavailable: 0` ham qo'yilgan, mavjudlik hech qachon kamaymaydi. Xatolar baribir bor. Boshqa safar Node.js ilovasi SIGTERM handler'i bilan yozilgan, lekin pod har safar to'liq 30 soniya `Terminating` turadi va exit kodi 137: handler hech qachon ishlamaydi.

Ikkala belgi bitta savolga olib keladi: pod o'chirilganda aslida nima bo'ladi va qaysi tartibda. Javobdagi muhim narsa shuki, "pod o'chirildi" bitta voqea emas. Konteynerni to'xtatish (kubelet ishi) va pod'ni trafikdan chiqarish (control plane va kube-proxy ishi) bir vaqtda, bir-biridan bexabar ketadi va tarmoqqa yetib borish tezligi har xil. Ilovaning kutilgan tarzda to'xtashi (yangi so'rovni qabul qilmaslik, joriylarini tugatish, ulanishlarni yopish) graceful shutdown deyiladi. Bu darsda shu ikki yo'lni manba kodi, laboratoriya va real klaster bilan ajratamiz va `terminationGracePeriodSeconds` hamda `preStop` qanday birgalikda ishlashini hisoblaymiz.

## Asosiy g'oya

### O'chirish so'rovidan keyin nima bo'ladi

`kubectl delete pod` yoki ReplicaSet'ning pod'ni kamaytirishi pod'ni darhol o'chirmaydi. API server pod'ga `deletionTimestamp` va `deletionGracePeriodSeconds` yozadi, xolos. Pod hamon mavjud, `kubectl get pod` uni `Terminating` deb ko'rsatadi. `deletionTimestamp` o'chirish so'rovi vaqti emas: bu pod "o'lik" hisoblanadigan vaqt (so'rov vaqti plus grace period). Real klasterda default grace 30 soniya bo'lganda bu vaqt so'rovdan 30 soniya keyin ko'rinadi.

Shundan keyin ikkita mustaqil kuzatuvchi bir xil o'zgarishni ko'radi:

1. **Kubelet** pod o'zining node'ida ekanini va `deletionTimestamp` o'rnatilganini ko'radi. U har konteyner uchun: `preStop` hook'ni (bo'lsa) ishga tushiradi, hook tugagach konteyner runtime'ga SIGTERM yuborishni buyuradi, qolgan vaqt tugagach SIGKILL yuboradi.
2. **EndpointSlice controller** pod'ning endpoint'ini terminating deb belgilaydi, so'ng **kube-proxy** (yoki boshqa proxy, load balancer, ingress controller) EndpointSlice'ni kuzatib o'z qoidalarini yangilaydi.

Birinchi yo'l bitta node ichida va deyarli darhol ishlaydi. Ikkinchi yo'l bir necha qadamdan iborat (API server, controller, watch, har node'dagi kube-proxy, tashqi load balancer), shuning uchun u sekinroq. Hech biri ikkinchisini kutmaydi:

```mermaid
sequenceDiagram
  participant A as API server
  participant K as kubelet
  participant C as konteyner
  participant E as EndpointSlice controller
  participant P as kube-proxy va LB
  Note over A: deletionTimestamp = hozir + grace
  A-->>K: pod Terminating
  A-->>E: pod Terminating
  K->>C: preStop hook
  E->>A: endpoint terminating, ready=false
  A-->>P: EndpointSlice o'zgardi
  Note over P: qoidalar yangilanguncha yangi so'rovlar ketaveradi
  C-->>K: preStop tugadi
  K->>C: SIGTERM
  K->>C: SIGKILL (grace period tugasa)
```

Agar ilova SIGTERM olishi bilan yangi ulanishlarni qabul qilishni to'xtatsa, lekin proxy hali eski endpoint'ni ro'yxatda tutib turgan bo'lsa, shu oraliqdagi har so'rov yopiq portga uriladi. Mana shu "xato oynasi". Uning uzunligi klasterdagi tarqalish tezligiga bog'liq (kichik klasterda soniya, katta klasterda va tashqi load balancer bilan o'nlab soniya).

### Grace period va preStop bir hisobdan ketadi

`terminationGracePeriodSeconds` pod spec'idagi maydon (default 30). U "SIGTERM'dan keyin" emas, **o'chirish so'rovidan** boshlab hisoblanadigan umumiy byudjet. `preStop` hook ham, SIGTERM'dan keyingi tozalash ham shu byudjetdan sarflanadi. Hujjatning o'z misoli: grace 60, hook 55 soniya, konteyner to'xtashi uchun yana 10 soniya kerak bo'lsa, 65 > 60 va konteyner SIGKILL oladi.

Shuning uchun uchta vaqt bor:

| Vaqt | Qachon | Kim yuboradi |
|---|---|---|
| `sigtermAt` | preStop tugagach (yoki grace tugagach) | kubelet, runtime orqali |
| `killAt` | `sigtermAt` dan keyin qolgan grace vaqt o'tgach (kamida 2 soniya) | runtime, SIGKILL |
| `exitAt` | ilova SIGTERM'ga javob berib chiqqan vaqt | ilova |

Ilova `exitAt < killAt` bo'lsa toza chiqadi (exit kodi ilovaniki, odatda 0). Aks holda SIGKILL oladi va exit kodi `137` bo'ladi (128 + 9). Linux kursining 57-59 darslarida signal turlari va handler'lar batafsil, 59-darsda Node.js va Kubernetes bilan bog'lanishi bor; bu dars shu tushunchalarning klaster tomonini beradi.

### preStop nima uchun kerak

preStop hook SIGTERM'dan oldin ishlaydi va tugamaguncha SIGTERM yuborilmaydi. Uch ko'rinishi bor: `exec` (konteyner ichida buyruq), `httpGet` (ilovaga so'rov) va `sleep` (kubelet o'zi kutadi). Eng ko'p ishlatiladigan namuna oddiy: SIGTERM'ni endpoint o'zgarishi tarqalguncha kechiktirish uchun bir necha soniya kutish.

```yaml
lifecycle:
  preStop:
    sleep:
      seconds: 10
```

`sleep` action Kubernetes 1.34 dan stable (alpha 1.29, beta 1.30). U kubelet jarayonida bajariladi, shuning uchun image'da `sleep` binary'si bo'lishi shart emas: distroless va scratch image'larda ham ishlaydi. `exec: ["sleep", "10"]` esa image'dagi `sleep` buyrug'iga tayanadi.

## Chuqurroq: kubelet manba kodida

### killContainer: ketma-ketlik

`pkg/kubelet/kuberuntime/kuberuntime_container.go` dagi `killContainer` (v1.37.3) to'xtatishning butun mantiqi:

1. `setTerminationGracePeriod` grace period'ni tanlaydi. Pod'da `deletionGracePeriodSeconds` bo'lsa, shu olinadi (`kubectl delete --grace-period=N` aynan shuni o'zgartiradi). Bo'lmasa `spec.terminationGracePeriodSeconds`. Liveness yoki startup probe tufayli o'ldirishda probe darajasidagi `terminationGracePeriodSeconds` ustun turadi (54-darsda probe'lar). Hech biri bo'lmasa minimal qiymat (2) ishlatiladi.
2. `preStop` hook bo'lsa va grace period nolga teng emas bo'lsa, `executePreStopHook` hook'ni alohida goroutine'da ishga tushiradi va grace period tugaguncha kutadi. Hook xato bersa, kubelet `FailedPreStopHook` hodisasini yozadi, lekin to'xtatishni davom ettiradi: **hook xatosi pod'ni o'chirishni to'xtata olmaydi**. Hook grace period ichida tugamasa, kubelet kutishni to'xtatadi.
3. Hook sarflagan butun soniyalar grace period'dan ayiriladi: `gracePeriod = gracePeriod - preStopDuration`.
4. Qolgan vaqt 2 soniyadan kam bo'lsa, 2 ga ko'tariladi. Kodning izohi: "always give containers a minimal shutdown window to avoid unnecessary SIGKILLs". Hujjat buni "kichik bir martalik uzaytirish" deb tasvirlaydi.
5. Oxirida `StopContainer(containerID, gracePeriod)` chaqiriladi: runtime SIGTERM yuboradi (yoki image'dagi `STOPSIGNAL`'ni), `gracePeriod` soniya kutadi, keyin SIGKILL.

Bu formuladan kelib chiqadigan oqibatlar:

- preStop 5 soniya, grace 30: SIGTERM 5-soniyada, ilovaga 25 soniya qoladi.
- preStop grace'dan uzun (exec hook bilan mumkin): SIGTERM grace tugaganda, SIGKILL esa yana 2 soniyadan keyin. Pod baribir `grace + 2` dan uzoq yashamaydi.
- preStop 29 soniya, grace 30: ilovaga SIGTERM'dan keyin 2 soniya (30 - 29 = 1 emas, minimum 2) qoladi. Ya'ni jami muddat 31 soniyagacha cho'zilishi mumkin.

`sleep` action uchun API qo'shimcha tekshiradi: `seconds` manfiy yoki `terminationGracePeriodSeconds`'dan katta bo'lsa pod yaratilmaydi. Real klasterda xato matni: `spec.containers[0].lifecycle.preStop.sleep: Invalid value: 12: must be non-negative and less than terminationGracePeriodSeconds (10)`. Xabar "less than" deydi, lekin manbada `sleep.Seconds > grace` rad etiladi, ya'ni tenglik ruxsat. `exec` va `httpGet` hook'larda bunday tekshiruv yo'q.

### Pod'ning boshqa konteynerlari va sidecar'lar

Pod'dagi konteynerlar SIGTERM'ni har xil vaqtda va ixtiyoriy tartibda oladi (runtime so'rovlarni asinxron bajaradi). Faqat sidecar'lar (49-dars, `restartPolicy: Always` init konteynerlari) istisno: kubelet ularni oxirgi asosiy konteyner to'liq to'xtagandan keyin va ochilish tartibining teskarisida to'xtatadi. Shu sababli loglarni yuboruvchi yoki proxy sidecar asosiy ilova tozalanayotganda ham ishlab turadi. Grace period butun pod uchun umumiy.

### Majburiy o'chirish

`kubectl delete pod X --grace-period=0 --force` API server'dan pod ob'ektini darhol o'chiradi va kubelet tasdig'ini kutmaydi. Pod ob'ekti yo'q bo'lgani uchun ReplicaSet darhol yangisini yaratadi, lekin eski konteyner node'da hali ishlab turgan bo'lishi mumkin. Oddiy Deployment pod'larida bu ko'pincha zararsiz, StatefulSet'da (59-dars) esa bir xil identifikatorli ikki pod'ga olib keladi. `--force`siz `--grace-period=0` berilsa, kubectl uni 1 soniyaga almashtiradi, ya'ni majburiy o'chirish bo'lmaydi.

### EndpointSlice: ready, serving, terminating

Endpoint uch shartga ega (EndpointSlice API 1.21 dan stable, bu shartlar esa 1.26 dan):

- `serving`: endpoint javob berishga tayyor. Pod endpoint'lari uchun bu pod'ning `Ready` sharti.
- `terminating`: pod'ga `deletionTimestamp` qo'yilgan. Konteynerlar hali chiqmagan bo'lishi mumkin.
- `ready`: "serving va terminating emas" ning qisqa shakli.

Pod o'chirilganda endpoint EndpointSlice'dan olib tashlanmaydi: `ready: false`, `terminating: true`, `serving` esa pod hali Ready bo'lsa `true` bo'lib turadi. Proxy'lar odatda terminating endpoint'larni e'tiborsiz qoldiradi, lekin hamma endpoint terminating bo'lib qolsa (masalan, hamma pod bir vaqtda o'chirilsa), serving bo'lganlariga trafik yuborishi mumkin: shu tufayli rolling update paytida trafik yo'qolmaydi. Service va kube-proxy 63-darsda.

Shu uch shart bitta xulosani beradi: pod endpoint'dan "chiqqan" paytni belgilaydigan bir lahza yo'q. Chiqish EndpointSlice o'zgarishi bilan boshlanadi va proxy'larning yangilanishi bilan tugaydi. preStop sleep shu davrni kutadi.

### Readiness va SIGTERM

Terminating pod'da readiness probe ishlashda davom etadi (real klasterda quyida ko'rinadi: pod `1/1 Terminating`). Shuning uchun SIGTERM handler'ida readiness'ni `503` ga o'tkazish ortiqcha, lekin zararsiz: endpoint baribir `terminating` sifatida chiqadi. Foydasi shundaki, ilova ichki load balancer yoki sidecar uchun ham "men yopilyapman" signalini beradi. Muhimi ilova SIGTERM'dan keyin **yangi** so'rovlarni to'xtatadi, **bor** so'rovlarni tugatadi va keep-alive ulanishlarni yopadi (Node.js'da `server.close()` yangi ulanishlarni to'xtatadi, lekin ochiq keep-alive ulanishlarni o'zi yopmaydi).

## Misol: laboratoriya va real klaster

Birinchi blok bitta pod'ni o'chirib, qancha vaqtdan keyin yo'qolishini o'lchaydi. Beshta holat: oddiy pod, preStop 5 soniya, SIGTERM'ga sekin javob beradigan ilova (40 soniya, grace 10), SIGTERM'ni eshitmaydigan ilova va grace'dan uzun preStop (`exec` bilan; `sleep` action API tomonidan rad etilgan bo'lardi). Yo'qolish vaqti model qadami (1 soniya) bilan o'lchanadi.

```ops run
const { Cluster } = ops.k8s;
const POD = (grace: number, pre: string) => `apiVersion: v1
kind: Pod
metadata: { name: p }
spec:
  terminationGracePeriodSeconds: ${grace}
  containers:
  - name: app
    image: ingest:v1
${pre}`;
function gone(label: string, preLabel: string, pre: string, shutdown: number, grace: number, ign = false) {
  const c = new Cluster({ seed: 3 });
  c.app("ingest:v1", { startup: 1, shutdown, ignoresSigterm: ign });
  c.apply(POD(grace, pre));
  c.run(15);
  const t0 = c.now;
  c.delete("pod", "p");
  let at = -1;
  for (let i = 0; i < 80 && at < 0; i++) { c.run(1); if (!c.pods().some((p) => p.name === "p")) at = c.now - t0; }
  return { holat: label, preStop: preLabel, "shutdown, s": shutdown, "grace, s": grace, "pod yo'qoldi, s": at };
}
const SLEEP5 = "    lifecycle: { preStop: { sleep: { seconds: 5 } } }";
const EXEC12 = "    lifecycle: { preStop: { exec: { command: [sleep, \"12\"] } } }";
ops.table([
  gone("oddiy", "-", "", 2, 30),
  gone("preStop sleep 5", "sleep 5", SLEEP5, 2, 30),
  gone("sekin shutdown", "-", "", 40, 10),
  gone("SIGTERM'ni eshitmaydi", "-", "", 2, 10, true),
  gone("preStop grace'dan uzun", "exec sleep 12", EXEC12, 2, 10),
]);
```

```text
 holat                  | preStop       | shutdown, s | grace, s | pod yo'qoldi, s
------------------------+---------------+-------------+----------+-----------------
 oddiy                  | -             | 2           | 30       | 3
 preStop sleep 5        | sleep 5       | 2           | 30       | 8
 sekin shutdown         | -             | 40          | 10       | 11
 SIGTERM'ni eshitmaydi  | -             | 2           | 10       | 11
 preStop grace'dan uzun | exec sleep 12 | 2           | 10       | 13
```

Jadval formulalar bilan mos. Oddiy pod ilovaning `shutdown` vaqtiga teng (2 soniya va bir qadam) ketadi. preStop 5 soniya shu vaqtga 5 soniya qo'shadi. Sekin ilova va SIGTERM'ni eshitmaydigan ilova grace period tugaguncha turadi (10 soniya va bir qadam) va SIGKILL bilan o'ladi: to'liq kutilgan vaqt, ya'ni har deploy shu kechikishni qo'shadi. Oxirgi qator manbadagi qoidani ko'rsatadi: preStop 12 soniya, grace 10, kubelet 10 soniyada kutishni to'xtatadi, 2 soniya beradi va pod 12-13 soniyada yo'qoladi. Bu model natijasi: haqiqiy node'da kubelet sinxronlashi va runtime'ning to'xtatish vaqti qo'shiladi (quyida real o'lchov).

Endi shu mexanizmning xatolarga ta'siri. Model kube-proxy kechikishini `endpointPropagation` konfiguratsiyasi bilan boshqaradi (default 1 soniya; real klasterlarda ko'pincha bir necha soniya, tashqi load balancer bilan undan ham ko'p, shuning uchun 4 soniya qo'yamiz). Uch replikali `ingest` Deployment'ida sekundiga 100 so'rov yuboriladi va bitta pod o'chiriladi. preStop sleep 0, 2, 4, 5 va 8 soniya:

```ops run
const { Cluster } = ops.k8s;
const DEP = (sleep: number) => `apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest }
spec:
  replicas: 3
  selector: { matchLabels: { app: ingest } }
  template:
    metadata: { labels: { app: ingest } }
    spec:
      containers:
      - name: ingest
        image: ingest:v1
        ports: [{ containerPort: 8080 }]
        readinessProbe: { httpGet: { path: /, port: 8080 }, periodSeconds: 1 }
${sleep ? `        lifecycle: { preStop: { sleep: { seconds: ${sleep} } } }` : ""}`;
const SVC = `apiVersion: v1
kind: Service
metadata: { name: ingest }
spec: { selector: { app: ingest }, ports: [{ port: 80, targetPort: 8080 }] }`;
const rows: any[] = [];
for (const sleep of [0, 2, 4, 5, 8]) {
  const c = new Cluster({ seed: 12, config: { endpointPropagation: 4 } });
  c.app("ingest:v1", { startup: 1, shutdown: 2 });
  c.apply(DEP(sleep)); c.apply(SVC);
  c.run(20);
  c.traffic({ service: "ingest", rps: 100 });
  c.run(5);
  c.delete("pod", c.pods({ selector: "app=ingest" })[0].name);
  c.run(40);
  const bad = c.metrics.traffic.filter((r) => r.errors > 0);
  rows.push({
    "preStop sleep, s": sleep,
    "xato so'rovlar": Math.round(c.metrics.traffic.reduce((a, r) => a + r.errors, 0)),
    "xatoli soniyalar": bad.length,
  });
}
ops.table(rows);
```

```text
 preStop sleep, s | xato so'rovlar | xatoli soniyalar
------------------+----------------+------------------
 0                | 133            | 4
 2                | 67             | 2
 4                | 0              | 0
 5                | 0              | 0
 8                | 0              | 0
```

Xatolar soni to'g'ridan-to'g'ri `propagation - sigtermAt` ga bog'liq: sleep 0 bo'lsa SIGTERM darhol keladi va 4 soniyalik oyna ochiladi, sleep 2 oynani ikki soniyaga qisqartiradi, sleep 4 va undan uzun esa oynani yopadi. Eng muhim xulosa: preStop sleep **endpoint tarqalish vaqtidan** uzunroq bo'lishi kerak, aks holda yarim foyda beradi. Haqiqiy klasterda tarqalish vaqtini oldindan bilib bo'lmaydi: u node soniga, kube-proxy rejimiga, tashqi load balancer'ning health check davriga bog'liq. Shuning uchun amalda 5-15 soniya olinadi va o'lchanadi.

Uchinchi blok shu mexanizmni rolling update ichida ko'rsatadi: bir xil deploy (`maxSurge: 1`, `maxUnavailable: 0`, 53-dars), lekin preStop'siz, 2 soniyalik va 6 soniyalik sleep bilan. Endpoint kechikishi yana 4 soniya.

```ops run
const { Cluster } = ops.k8s;
const DEP = (image: string, sleep: number) => `apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest }
spec:
  replicas: 3
  selector: { matchLabels: { app: ingest } }
  strategy: { rollingUpdate: { maxSurge: 1, maxUnavailable: 0 } }
  template:
    metadata: { labels: { app: ingest } }
    spec:
      containers:
      - name: ingest
        image: ${image}
        ports: [{ containerPort: 8080 }]
        readinessProbe: { httpGet: { path: /, port: 8080 }, periodSeconds: 1 }
${sleep ? `        lifecycle: { preStop: { sleep: { seconds: ${sleep} } } }` : ""}`;
const SVC = `apiVersion: v1
kind: Service
metadata: { name: ingest }
spec: { selector: { app: ingest }, ports: [{ port: 80, targetPort: 8080 }] }`;
const out: any[] = [];
for (const [label, sleep] of [["preStop yo'q", 0], ["preStop sleep 2", 2], ["preStop sleep 6", 6]] as [string, number][]) {
  const c = new Cluster({ seed: 5, config: { endpointPropagation: 4 } });
  c.app("ingest:v1", { startup: 2, shutdown: 2 }).app("ingest:v2", { startup: 2, shutdown: 2 });
  c.apply(DEP("ingest:v1", sleep)); c.apply(SVC);
  c.run(20);
  c.traffic({ service: "ingest", rps: 100 });
  c.run(5);
  const t0 = c.now;
  c.apply(DEP("ingest:v2", sleep));
  c.run(60);
  const rows = c.metrics.traffic.filter((r) => r.t >= t0);
  out.push({
    variant: label,
    "jami so'rov": Math.round(rows.reduce((a, r) => a + r.ok + r.errors, 0)),
    "xato so'rov": Math.round(rows.reduce((a, r) => a + r.errors, 0)),
    "xatoli soniyalar": rows.filter((r) => r.errors > 0).length,
  });
}
ops.table(out);
```

```text
 variant         | jami so'rov | xato so'rov | xatoli soniyalar
-----------------+-------------+-------------+------------------
 preStop yo'q    | 6000        | 350         | 12
 preStop sleep 2 | 6000        | 150         | 6
 preStop sleep 6 | 6000        | 0           | 0
```

Uch pod almashganda har eski pod uchun alohida xato oynasi ochiladi, shuning uchun preStop'siz variantda xatolar bitta emas, deploy davomida takrorlanadi: jami 12 soniya xatoli. 2 soniyalik sleep oynani yarmiga qisqartiradi, 6 soniyalik esa to'liq yopadi: butun deploy xatosiz. Bu 53-darsning oxirida aytilgan "rollout paytida 502" holatining aniq sababi va davosi.

Endi real klasterda (k3s, Kubernetes 1.37.3) tekshiramiz. Birinchi tajriba SIGTERM vaqtini ko'rsatadi: konteyner SIGTERM'ga handler o'rnatadi, 3 soniya "tozalaydi" va chiqadi; preStop hook 4 soniya ishlaydi va log'ga yozadi. Pod'ni o'chirayotganda `kubectl logs -f` bilan loglarni tutamiz:

```bash
kubectl -n l55 logs -f trap > trap.log &
date +%T; kubectl -n l55 delete pod trap >/dev/null; date +%T
cat trap.log
```

```text
03:59:47
03:59:55
03:59:45 boshlandi
03:59:48 preStop boshlandi
03:59:52 preStop tugadi
03:59:52 SIGTERM keldi, tozalash 3 s
03:59:55 chiqdim
```

Ketma-ketlik shunday: o'chirish 03:59:47 da yuborildi, preStop bir soniya keyin boshlandi (kubelet sinxronlashi), 4 soniya ishladi, SIGTERM aynan preStop tugagan soniyada (03:59:52) keldi, ilova 3 soniya tozalab chiqdi va pod 8 soniya ichida yo'qoldi. Grace period 20 edi: bu muddatning faqat yarmidan kamini ishlatdik. SIGTERM preStop **dan keyin** kelishi shu logda ko'rinib turibdi.

Ikkinchi tajriba endpoint tomonini ko'rsatadi: `preStop: sleep: 15` bo'lgan pod Service orqasida, uni o'chiramiz va ikki soniyadan keyin EndpointSlice shartlarini va pod holatini o'qiymiz:

```bash
kubectl -n l55 get endpointslice -o jsonpath='{range .items[*].endpoints[*]}{.conditions}{"\n"}{end}'
kubectl -n l55 delete pod web-a --wait=false >/dev/null; sleep 2
kubectl -n l55 get endpointslice -o jsonpath='{range .items[*].endpoints[*]}{.conditions}{"\n"}{end}'
kubectl -n l55 get pod web-a -o jsonpath='{.metadata.deletionTimestamp} {.metadata.deletionGracePeriodSeconds}{"\n"}'
kubectl -n l55 get pod web-a
```

```text
{"ready":true,"serving":true,"terminating":false}
{"ready":false,"serving":true,"terminating":true}
2026-12-16T03:57:57Z 30
NAME    READY   STATUS        RESTARTS   AGE
web-a   1/1     Terminating   0          3s
```

O'chirishdan ikki soniya o'tgach endpoint o'chmagan: `ready: false`, `serving: true`, `terminating: true`. Pod hamon `1/1`: konteyner ishlayapti, readiness probe o'tmoqda, shuning uchun `serving` `true`. Proxy'lar bu endpoint'ni odatdagi trafikdan chiqarib qo'yadi, pod esa preStop sleep tugaguncha ishlab turadi. `deletionTimestamp` o'chirish so'rovidan 30 soniya keyingi vaqt, `deletionGracePeriodSeconds` 30.

Uchinchi tajriba mashhur tuzoqni ko'rsatadi. Bir xil Node.js server (SIGTERM'da `server.close()` chaqiradi va chiqadi) ikki usulda ishga tushiriladi: `command: ["node", "/app/server.js"]` va `command: ["sh", "-c", "node /app/server.js; echo node-tugadi"]`. Ikkalasida grace period 10 soniya. Har biri uchun log kuzatilib, pod o'chiriladi:

```bash
for p in node-direct node-sh; do
  kubectl -n l55 logs -f $p > $p.log 2>&1 & LP=$!; sleep 1
  T0=$(date +%s); kubectl -n l55 delete pod $p >/dev/null
  echo "$p: pod $(( $(date +%s)-T0 )) s da yo'qoldi"; sleep 1; kill $LP; cat $p.log
done
```

```text
node-direct: pod 1 s da yo'qoldi
tinglayapti
SIGTERM keldi, server.close()
ulanishlar yopildi, chiqaman
node-sh: pod 11 s da yo'qoldi
tinglayapti
```

To'g'ridan-to'g'ri `node` SIGTERM'ni oladi, `server.close()` ishlaydi va pod 1 soniyada yo'qoladi. `sh -c` orqali ishga tushirilganda PID 1 shell bo'ladi va u SIGTERM'ni node'ga yetkazmaydi: log'da "SIGTERM keldi" yo'q, pod grace period (10 soniya) va yana bir soniya turib SIGKILL bilan o'ladi. Xuddi shunday `sh -c "sleep 3600"` bilan ishga tushgan pod 5 soniyalik grace period'da 6 soniyada yo'qoldi, ya'ni har safar to'liq kutdi. Bu 54-darsda liveness tufayli qayta ishga tushayotgan `slow-live` pod'ida ham ko'rilgan: exit kodi 137, to'liq 30 soniya. Yechimlar: Dockerfile'da exec shakli (`CMD ["node", "server.js"]`), `command: ["node", ...]`, shell kerak bo'lsa `exec node server.js`, yoki signalni uzatuvchi minimal init (tini; Linux kursining 59-darsi). Node.js'ni `npm start` bilan ishga tushirish ham xuddi shu tuzoq: npm signalni uzatmaydi.

To'rtinchi tajriba 2 soniyalik minimumni tekshiradi. Grace 10, ilova SIGTERM'ni eshitmaydi (`sh -c "sleep 3600"`), preStop `exec` bilan 3, 9 va 12 soniya:

```bash
for n in 3 9 12; do   # har biri alohida pod: terminationGracePeriodSeconds 10, preStop exec sleep $n
  T0=$(date +%s.%N); kubectl -n l55 delete pod pre$n >/dev/null; T1=$(date +%s.%N)
  printf "preStop sleep %s: %.1f s\n" $n $(echo "$T1 - $T0" | bc)
done
```

```text
preStop sleep 3: 11.3 s
preStop sleep 9: 11.5 s
preStop sleep 12: 12.7 s
```

Grace period 10 soniya edi, lekin pod'lar 11-13 soniyada yo'qoldi. Ortiqcha soniyalar `kubectl`, kubelet sinxronlashi va runtime'ning to'xtatish vaqtidan keladi (ular o'lchovdan o'lchovga 1 soniya atrofida o'zgaradi). 12 soniyalik preStop grace'dan oshgani uchun eng uzun: kubelet 10 soniyada kutishni to'xtatdi va yana 2 soniya berdi (12,7 soniya). Aniq soniyalar kubelet sinxronlashiga bog'liq, shuning uchun `min(preStop, grace)` va "qolgan vaqt kamida 2" formulasini tartib sifatida oling, soniyagacha aniq bashorat sifatida emas.

### Mashq: o'chirish ketma-ketligini hisoblash

Quyidagi mashq kubelet hisobini funksiyaga aylantiradi: SIGTERM vaqti, SIGKILL vaqti, toza chiqish yoki kill va xato oynasi. Starter preStop'ni hisobga olmaydi.

```ops run
type ShutdownSpec = {
  grace: number;
  preStop: number;
  shutdown: number;
  ignoresSigterm?: boolean;
  propagation: number;
};

function shutdownPlan(s: ShutdownSpec) {
  // TODO: preStop grace period'ning bir qismini yeydi; qolgan vaqt kamida 2 s; SIGTERM preStop'dan keyin
  const sigtermAt = 0;
  const killAt = s.grace;
  const exitAt = s.ignoresSigterm ? Infinity : sigtermAt + s.shutdown;
  const clean = exitAt < killAt;
  return {
    sigtermAt,
    killAt,
    goneAt: clean ? exitAt : killAt,
    outcome: clean ? "clean" : "killed",
    exitCode: clean ? 0 : 137,
    errorSeconds: Math.max(0, s.propagation - sigtermAt),
  };
}

console.log(JSON.stringify(shutdownPlan({ grace: 30, preStop: 5, shutdown: 2, propagation: 4 })));
console.log(JSON.stringify(shutdownPlan({ grace: 30, preStop: 0, shutdown: 2, propagation: 4 })));
console.log(JSON.stringify(shutdownPlan({ grace: 10, preStop: 5, shutdown: 40, propagation: 4 })));
```

```ops test
const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
check("preStop 5 s: SIGTERM 5-soniyada, xato oynasi yopiladi", () => sameJson(shutdownPlan({ grace: 30, preStop: 5, shutdown: 2, propagation: 4 }), { sigtermAt: 5, killAt: 30, goneAt: 7, outcome: "clean", exitCode: 0, errorSeconds: 0 }));
check("preStop yo'q: SIGTERM darhol, 4 soniya xato oynasi", () => sameJson(shutdownPlan({ grace: 30, preStop: 0, shutdown: 2, propagation: 4 }), { sigtermAt: 0, killAt: 30, goneAt: 2, outcome: "clean", exitCode: 0, errorSeconds: 4 }));
check("sekin shutdown: grace tugaganda SIGKILL va exit 137", () => sameJson(shutdownPlan({ grace: 10, preStop: 5, shutdown: 40, propagation: 4 }), { sigtermAt: 5, killAt: 10, goneAt: 10, outcome: "killed", exitCode: 137, errorSeconds: 0 }));
check("preStop grace'dan uzun: SIGTERM grace'da, kill 2 soniyadan keyin", () => sameJson(shutdownPlan({ grace: 10, preStop: 12, shutdown: 5, propagation: 4 }), { sigtermAt: 10, killAt: 12, goneAt: 12, outcome: "killed", exitCode: 137, errorSeconds: 0 }));
check("qolgan vaqt 2 soniyadan kam bo'lsa ko'tariladi", () => sameJson(shutdownPlan({ grace: 30, preStop: 29, shutdown: 1.5, propagation: 4 }), { sigtermAt: 29, killAt: 31, goneAt: 30.5, outcome: "clean", exitCode: 0, errorSeconds: 0 }));
check("SIGTERM'ni eshitmaydigan ilova har doim kill", () => sameJson(shutdownPlan({ grace: 5, preStop: 0, shutdown: 1, ignoresSigterm: true, propagation: 2 }), { sigtermAt: 0, killAt: 5, goneAt: 5, outcome: "killed", exitCode: 137, errorSeconds: 2 }));
```

## Qachon qo'llamaslik kerak

- **preStop sleep'ni har servisga ko'r-ko'rona qo'ymang.** Servisga kiruvchi trafik bo'lmasa (navbat consumer, cron job, batch), endpoint kechikishi uchun kutishning hojati yo'q: u har rollout va har scale down'ni sekinlashtiradi. Consumer uchun SIGTERM'da yangi xabar olishni to'xtatish va joriy xabarni tugatish yetarli.
- **Katta `terminationGracePeriodSeconds` yechim emas.** U faqat ilova haqiqatan uzoq tozalash qilganda (ochiq WebSocket'lar, uzun so'rovlar, buferni diskka yozish) kerak. Ilova SIGTERM'ni eshitmasa, katta grace period faqat har rollout va node drain'ni shuncha uzaytiradi. Avval signal yetib kelayotganini tekshiring.
- **`--grace-period=0 --force` odat bo'lmasin.** U pod'ning to'xtaganini kutmaydi. Oddiy pod'larda ko'pincha o'tadi, lekin bitta yozuvchi talab qiladigan ishlarda (StatefulSet, volume'ni RWO ulagan pod) ikki nusxa bir vaqtda ishlashi mumkin.
- **preStop uchun murakkab skript yozmang.** Hook xatosi o'chirishni to'xtatmaydi, hook'ning logi esa pod hodisalarida ko'rinmaydi (faqat `FailedPreStopHook`). Murakkab tozalashni SIGTERM handler'ida qiling, preStop'ni endpoint kechikishini kutish yoki yengil "drain boshla" so'rovi uchun saqlang.
- **Bu mexanizm node ichidagi uzilishlarni qoplamaydi.** Node to'satdan o'chsa (hardware, kernel panic), preStop va SIGTERM umuman ishlamaydi. Bunday holat uchun ilova idempotent bo'lishi va mijoz retry qilishi kerak; node drain va PodDisruptionBudget 58-darsda.

## Production'da

- Rollout paytida 502 yoki `connection reset` ko'rsangiz, birinchi navbatda `preStop` borligini va SIGTERM handler'ini tekshiring. Tezkor sinov: pod'ni o'chirib, `kubectl logs -f` bilan SIGTERM kelish vaqtini va ilovaning javobini ko'ring, `kubectl get endpointslice -o yaml` bilan `terminating` shartini kuzating.
- preStop sleep qiymatini real tarqalish vaqtidan katta qiling. Ichki Service uchun 5-10 soniya ko'pincha yetadi; tashqi load balancer (health check davri) bo'lsa, uning deregistration kechikishini ham hisoblang. Natijani deploy paytidagi xato sonida o'lchang.
- `terminationGracePeriodSeconds` ni quyidagicha tanlang: `preStop + ilovaning eng uzun tozalash vaqti + zaxira`. Misol: sleep 10, so'rov timeout'i 30, zaxira 10, jami 50. Bu qiymat `kubectl drain` va rollout vaqtiga ham qo'shiladi.
- Dockerfile'da va pod spec'da signal PID 1 ga yetishini ta'minlang: exec shakli (`CMD ["node", "server.js"]`), `npm start` o'rniga to'g'ridan-to'g'ri `node`, shell wrapper kerak bo'lsa `exec`, yoki tini. Bir marta tekshirish: `kubectl delete pod` ni o'lchang; grace period'ga teng vaqt signal yetmayotganini ko'rsatadi.
- Node.js'da SIGTERM'da: `server.close()`, keep-alive ulanishlarni yopish (`server.closeIdleConnections()`), ochiq so'rovlarni kutish, DB va navbat ulanishlarini yopish, keyin `process.exit(0)`. Handler'ga ichki taymer qo'ying (grace period'dan kichik), aks holda osilib qolgan so'rov SIGKILL'ga olib keladi.
- Kuzating: pod'ning `lastState.terminated.exitCode` 137 (grace period yetmadi yoki signal yetmadi) va `FailedPreStopHook` hodisalari. Rollout paytida 5xx ulushini metrikada ko'ring (Prometheus moduli, 95-dars va undan keyin).
- Majburiy o'chirish, `kubectl delete --force`, faqat node yo'qolgan va pod'ni boshqa yo'l bilan olib tashlab bo'lmaydigan hollarda, oqibatini tushunib ishlating.

## Xulosa

- Pod o'chirilganda ikki parallel jarayon boshlanadi: kubelet konteynerni to'xtatadi, control plane esa endpoint'ni terminating qiladi. Ular bir-birini kutmaydi, shuning uchun SIGTERM tez kelsa, proxy yangilanishigacha so'rovlar yopiq ilovaga ketadi.
- `terminationGracePeriodSeconds` (default 30) o'chirish so'rovidan boshlanadigan umumiy byudjet: preStop va SIGTERM'dan keyingi tozalash shundan sarflanadi. SIGTERM faqat preStop tugagach yuboriladi, qolgan vaqt kamida 2 soniya, tugagach SIGKILL va exit 137.
- preStop sleep endpoint tarqalish vaqtidan uzunroq bo'lsa, xato oynasini yopadi: laboratoriyada 4 soniyalik kechikishda sleep 0 va 2 xato berdi, 4 va undan uzuni bermadi. `sleep` action 1.34 dan stable, binary talab qilmaydi va API uni grace period'dan uzun bo'lsa rad etadi.
- Terminating endpoint'da `ready: false`, `terminating: true`, `serving` esa pod Ready ekaniga bog'liq. Pod `1/1 Terminating` bo'lib preStop davomida ishlayveradi.
- Signal PID 1 ga yetishi kerak: `sh -c` yoki `npm start` orqali ishga tushgan Node.js SIGTERM olmaydi va har o'chirishda to'liq grace period kutadi (real klasterda 1 soniyaga qarshi 11 soniya). Exec shakli, `exec` yoki tini bilan tuzatiladi.
- preStop hook xatosi o'chirishni to'xtatmaydi, majburiy o'chirish (`--grace-period=0 --force`) kubelet tasdig'ini kutmaydi: ikkalasi ham ehtiyotkorlik talab qiladi.
