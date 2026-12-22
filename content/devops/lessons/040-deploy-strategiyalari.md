---
n: 40
slug: deploy-strategiyalari
title: "Deployment strategiyalari: recreate, rolling, blue-green va canary"
summary: "Yangi versiyani ishlayotgan tizimga qanday qo'yish: har strategiya ikki savolga javob beradi, ya'ni nechta foydalanuvchi yangi versiyani ko'radi va ortga qaytish qancha vaqt oladi. Recreate (downtime = ishga tushish vaqti), rolling update (Kubernetes default `maxSurge` 25% yuqoriga, `maxUnavailable` 25% pastga yaxlitlanadi, readiness probe sharti), blue-green (ikki to'plam, Service selector bilan almashtirish, 2x sig'im) va canary (kichik ulush, metrika bo'yicha qaror). Real k3s klasterida: replica set'larning soniyama-soniya o'tishi, Recreate'dagi bo'sh oraliq va blue-green almashtirish. Laboratoriyada `ci.deploySim` bilan to'rt strategiyaning downtime, xato va sig'imi, yomon versiya uchun canary'ning avtomatik rollback'i va mashqda rolling chegaralarini hisoblash."
duration: 60
sources:
  - id: blue-green
    note: "Ikki bir xil muhit, router bilan almashtirish, tez rollback, yangi muhitni sinash, ma'lumotlar bazasi va sig'im muammolari"
  - id: canary
    note: "Kichik foydalanuvchi guruhiga bosqichma-bosqich chiqarish, metrika bo'yicha kengaytirish yoki orqaga qaytarish"
  - id: k8s-deployment
    note: "`strategy.type` Recreate va RollingUpdate, `maxSurge` va `maxUnavailable` (default 25%, ikkalasi 0 bo'lishi mumkin emas), `minReadySeconds`, rollout holatlari"
  - id: cd-book
    note: "Release'ni deploy'dan ajratish, ortga qaytish va 'build once' g'oyasi, deploy pipeline'ining avtomatlashtirilishi"
quiz:
  - q: "4 replikali Deployment `strategy.type: Recreate` bilan yangilanmoqda, yangi pod tayyor bo'lishi uchun 10 soniya kerak. Foydalanuvchi qancha vaqt xizmatsiz qoladi?"
    options:
      - "Deyarli nol: Kubernetes eski pod'ni yangisi tayyor bo'lgach o'chiradi"
      - "Kamida 10 soniya: eskilari to'xtagach yangilari ko'tariladi"
      - "Eski pod'larning to'xtash vaqti, yangilari esa fonda oldindan tayyorlanadi"
      - "Taxminan 40 soniya: 4 ta yangi pod navbat bilan birma-bir ko'tariladi"
    answer: 1
    explain: "Recreate'da avval hamma eski pod to'xtaydi, keyin yangilari yaratiladi, shuning uchun downtime kamida yangi pod'ning tayyor bo'lish vaqti. Real k3s tajribasida replica set'lar almashgandan keyin bir necha soniya hech bir pod `ready` bo'lmadi, laboratoriya modelida downtime aynan `startSeconds`ga teng chiqdi."
  - q: "10 replikali Deployment, `maxSurge: 25%` va `maxUnavailable: 25%`. Rollout paytida eng ko'pi bilan nechta pod bo'lishi va kamida nechtasi tayyor turishi kerak?"
    options:
      - "12 pod, kamida 8 tayyor"
      - "12 pod, kamida 7 tayyor"
      - "13 pod, kamida 7 tayyor"
      - "13 pod, kamida 8 tayyor"
    answer: 3
    explain: "`maxSurge` foizi yuqoriga yaxlitlanadi (2,5 dan 3), `maxUnavailable` pastga (2,5 dan 2). Eng ko'p pod 10 + 3 = 13, kamida tayyor 10 - 2 = 8. Hujjatdagi qoida shu; 4 replikada esa 1 va 1 chiqadi, real klasterda ham 5 pod gacha va kamida 3 tayyor kuzatildi."
  - q: "Blue-green va canary orasidagi asosiy farq nimada?"
    options:
      - "Canary trafikni asta-sekin bosqichlab oshiradi, blue-green esa birdaniga o'tkazadi"
      - "Blue-green pod'larni birma-bir almashtiradi, canary esa hammasini birdan o'chiradi"
      - "Blue-green sxema o'zgarishi bor release uchun, canary esa frontend release uchun"
      - "Blue-green trafikni foizlab oshiradi, canary esa ikki to'liq muhitni almashtiradi"
    answer: 0
    explain: "Blue-green'da yangi to'plam to'liq tayyor bo'lgach hamma trafik o'tadi: xato bo'lsa hamma ko'radi, lekin selector'ni qaytarish bilan ortga qaytish tez. Canary kichik ulushdan boshlaydi (modelda 10%, 50%, 100%), shuning uchun zarar doirasi kichik, lekin metrika va qaror qoidasi kerak."
  - q: "Rolling update'da yangi pod'da readiness probe yo'q va konteyner jarayoni darhol 'ishga tushdi' hisoblanadi, ilova esa ulanishlarni 20 soniyadan keyin qabul qiladi. Nima bo'ladi?"
    options:
      - "Kubernetes ulanish rad etilayotganini sezib, pod'ni tayyor emas deydi va rollout to'xtaydi"
      - "Hech narsa: kubelet ilova portni ochganini o'zi kuzatib, trafikni 20 soniya ushlab turadi"
      - "Pod tayyor sanaladi, eskilari o'chadi va so'rovlar hali tinglamayotgan pod'larga boradi"
      - "Rollout avtomatik Recreate'ga o'tadi, chunki probe'siz rolling update bajarib bo'lmaydi"
    answer: 2
    explain: "Rolling update 'tayyor' deganda readiness holatini ko'radi. Probe bo'lmasa tayyorlik jarayon boshlanishi bilan bir, rollout tez ketadi va eski pod'lar erta olib tashlanadi. Shuning uchun rolling'ning xavfsizligi probe'ga bog'liq (54-dars); modelda ham yangi pod `startSeconds` dan keyingina trafik oladi."
  - q: "Rolling va canary paytida eski va yangi versiya bir vaqtda ishlaydi. Bu ma'lumotlar bazasi uchun qanday talab qo'yadi?"
    options:
      - "Sxema ikkala versiya kodi bilan ishlashi kerak: avval expand, keyin contract"
      - "Sxema deploy'dan oldin to'liq yangisiga almashtiriladi, eski kod moslashadi"
      - "Deploy paytida baza zaxiradan qayta yaratiladi, ikkala versiya toza boshlaydi"
      - "Sxema o'zgarishi va yangi kod bitta atomar deploy'da birga chiqarilishi kerak"
    answer: 0
    explain: "Ikki versiya bir bazaga yozar ekan, ustunni qayta nomlash yoki o'chirish eski versiyani buzadi. Bu 41-darsning mavzusi: expand va contract. Recreate bu talabni yumshatadi (ikki versiya bir vaqtda ishlamaydi), lekin downtime narxida."
  - q: "Kubernetes'da blue-green'ni ikki Deployment (`blue`, `green`) va `web` Service bilan qurdingiz. Yangi versiya (`green`) yomon chiqdi. Eng tez to'g'ri rollback qaysi?"
    options:
      - "`green` Deployment'ni o'chirib, `blue` ni eski manifestdan qaytadan yaratish"
      - "`blue` Deployment'ga `kubectl rollout undo` qo'llab, oldingi revision'ga qaytish"
      - "`kubectl rollout restart` bilan ikkala Deployment pod'larini qayta ishga tushirish"
      - "Service selector'ini `track: blue` ga qaytarish: blue hali ishlayapti"
    answer: 3
    explain: "Blue-green'ning asosiy sharti: eski to'plam almashtirishdan keyin ham bir muddat ishlab turadi (`keepOldSeconds`). Real tajribada selector almashgach javob beruvchi versiya `nginx/1.27.5` ga qaytdi; almashtirishdan darhol keyingi so'rov esa hali eski endpoint'ga ketishi mumkinligi kuzatildi, shuning uchun bir necha soniya kutish kerak."
task:
  title: "Rolling update chegaralari"
  prompt: |
    `rolloutLimits(replicas, maxSurge, maxUnavailable)` funksiyasini yozing: Deployment rolling update chegaralarini hisoblaydi va `{ surge, unavailable, maxPods, minReady }` obyektini qaytaradi.

    - `maxSurge` va `maxUnavailable` butun son yoki `"25%"` kabi foiz bo'lishi mumkin.
    - `surge`: foiz bo'lsa `replicas` ga nisbatan hisoblanib yuqoriga yaxlitlanadi.
    - `unavailable`: foiz bo'lsa pastga yaxlitlanadi.
    - `maxPods = replicas + surge`, `minReady = replicas - unavailable`.
    - Foydalanuvchi ikkalasini ham aniq 0 deb bersa (`0` yoki `"0%"`) xato tashlang: bunday spec qabul qilinmaydi.
    - Foizlar yaxlitlangach ikkalasi 0 chiqsa (masalan 2 replika, `maxSurge: 0`, `maxUnavailable: "25%"`) `unavailable` 1 bo'ladi: real klasterda bunday Deployment qabul qilindi va rollout bitta pod kamaytirib davom etdi.

    Starter qiymatlarni oddiy `parseInt` bilan o'qiydi: foizni replika soniga bog'lamaydi, yaxlitlamaydi va nol qoidalarini bilmaydi.
  lang: ts
  starter: |
    // Deployment rolling update chegaralari (Kubernetes qoidasi).
    //   maxSurge, maxUnavailable: butun son yoki "25%" kabi foiz.
    //   surge: foiz bo'lsa yuqoriga yaxlitlanadi; unavailable: pastga.
    //   maxPods = replicas + surge; minReady = replicas - unavailable.
    //   aniq 0 va 0: xato. Foizlar yaxlitlangach ikkalasi 0 chiqsa: unavailable = 1.
    type Lim = number | string;

    function rolloutLimits(replicas: number, maxSurge: Lim, maxUnavailable: Lim) {
      // TODO: foizni replika soniga bog'lang, yaxlitlang va nol qoidalarini qo'shing
      const surge = parseInt(String(maxSurge), 10);
      const unavailable = parseInt(String(maxUnavailable), 10);
      return { surge, unavailable, maxPods: replicas + surge, minReady: replicas - unavailable };
    }

    console.log(JSON.stringify(rolloutLimits(4, "25%", "25%")));
    console.log(JSON.stringify(rolloutLimits(10, 2, 0)));
  solution: |
    // Deployment rolling update chegaralari (Kubernetes qoidasi).
    //   maxSurge, maxUnavailable: butun son yoki "25%" kabi foiz.
    //   surge: foiz bo'lsa yuqoriga yaxlitlanadi; unavailable: pastga.
    //   maxPods = replicas + surge; minReady = replicas - unavailable.
    //   aniq 0 va 0: xato. Foizlar yaxlitlangach ikkalasi 0 chiqsa: unavailable = 1.
    type Lim = number | string;

    const isZero = (v: Lim) => parseFloat(String(v)) === 0;

    function resolve(v: Lim, replicas: number, up: boolean): number {
      if (typeof v === "string" && v.endsWith("%")) {
        const x = (parseFloat(v) * replicas) / 100;
        return up ? Math.ceil(x) : Math.floor(x);
      }
      return Number(v);
    }

    function rolloutLimits(replicas: number, maxSurge: Lim, maxUnavailable: Lim) {
      if (isZero(maxSurge) && isZero(maxUnavailable)) {
        throw new Error("maxSurge va maxUnavailable ikkalasi 0 bo'lishi mumkin emas");
      }
      const surge = resolve(maxSurge, replicas, true);
      let unavailable = resolve(maxUnavailable, replicas, false);
      if (surge === 0 && unavailable === 0) unavailable = 1;
      return { surge, unavailable, maxPods: replicas + surge, minReady: replicas - unavailable };
    }

    console.log(JSON.stringify(rolloutLimits(4, "25%", "25%")));
    console.log(JSON.stringify(rolloutLimits(10, 2, 0)));
  solutionNotes: |
    - Foiz va butun sonni bitta yordamchi funksiyada hal qiling: `"25%"` uchun `(25 * replicas) / 100` hisoblanadi, keyin `surge` uchun `Math.ceil`, `unavailable` uchun `Math.floor`. Butun sonlar o'zgarishsiz qoladi.
    - Aniq nol tekshiruvi yaxlitlashdan oldin qilinadi (`0` yoki `"0%"`), chunki u foydalanuvchi niyatini ko'rsatadi; yaxlitlashdan keyingi nol alohida holat.
    - Yaxlitlashdan keyin ikkalasi nol bo'lsa `unavailable = 1`: aks holda rollout hech qachon boshlanmasdi. Bu qoida real k3s klasterida tekshirilgan (2 replika, `maxSurge: 0`, `maxUnavailable: 25%`).
    - Natija obyektida `maxPods` va `minReady` ham bor: `kubectl rollout` paytida pod'lar soni shu oraliqda turadi.
  checklist:
    - "Foiz replika soniga nisbatan hisoblanadi: `surge` yuqoriga, `unavailable` pastga yaxlitlanadi"
    - "`maxPods` va `minReady` to'g'ri hisoblanadi"
    - "Ikkala aniq 0 qiymat xato tashlaydi"
    - "Yaxlitlashdan keyingi ikkala nol holatida `unavailable` 1 bo'ladi"
---

## Muammo

`ingest-api` v2 tayyor: testlar o'tdi, image yig'ilib digest bilan olib o'tilmoqda (39-dars). Endi uni production'dagi 4 ta pod'ga qo'yish kerak. Jamoa uch xil yo'l ko'radi. Birinchisi: `kubectl delete` va yangidan `apply`. Oddiy, lekin deploy davomida hech kim so'rovga javob bermaydi. Ikkinchisi: pod'larni birin-ketin almashtirish. Downtime yo'q, lekin v2'da faqat haqiqiy trafikda chiqadigan xato bo'lsa, deploy tugaguncha hamma pod v2 bo'ladi va "ortga qaytish" yangi deploy kabi yana bir necha daqiqa oladi. Uchinchisi: v2 uchun alohida to'plam ko'tarib, tayyor bo'lgach trafikni birdaniga o'tkazish. Ortga qaytish tez, lekin ikki barobar sig'im kerak va xato bo'lsa, baribir hamma foydalanuvchi ko'radi.

Hech bir yo'l hamma holat uchun yaxshi emas. Strategiya tanlash ikki savolga javob berish: yangi versiyadagi xato necha foydalanuvchiga yetadi (zarar doirasi) va xatoni payqagach asl holatga qancha vaqtda qaytamiz. Bu dars to'rt klassik strategiyani, Kubernetes'dagi o'zagini va ularning narxini ko'rsatadi.

## Asosiy g'oya

### Deploy va release

Deploy bu kodni muhitga qo'yish, release esa foydalanuvchilar uni ishlata boshlashi. Strategiyalar shu ikki voqea orasidagi masofani boshqaradi: yangi versiya pod'larda ishlab turishi va trafik olishi bir xil narsa emas. Continuous Delivery kitobi ham deploy pipeline'ini avtomatlashtirib, deploy'ni tez-tez va xavfsiz qilishni, blue-green va canary kabi usullar bilan release'ni boshqariladigan qaror qilishni tasvirlaydi. Feature flag'lar bu ajratishni kod darajasiga olib boradi (83-dars).

### To'rt strategiya

| Strategiya | Downtime | Qo'shimcha sig'im | Ikki versiya birga | Rollback |
|---|---|---|---|---|
| Recreate | Bor (ishga tushish vaqtiga teng) | Yo'q | Yo'q | Yangi deploy (sekin) |
| Rolling | Yo'q (probe to'g'ri bo'lsa) | Kam (`maxSurge`) | Ha, deploy davomida | Teskari rolling (daqiqalar) |
| Blue-green | Yo'q | 2x deploy vaqtida | Pod'lar ha, trafik bitta versiyaga | Almashtirishni qaytarish (soniyalar) |
| Canary | Yo'q | Kam (kichik to'plam) | Ha, uzoq | Og'irlikni 0 ga tushirish (soniyalar) |

**Recreate.** Hamma eski nusxa to'xtatiladi, keyin yangilari ishga tushadi. Downtime kamida yangi nusxaning ishga tushish vaqti. Kubernetes'da `strategy.type: Recreate`. Qachon mantiqli bo'lishi quyida: eski va yangi versiya bir vaqtda ishlay olmaydigan holatlarda.

**Rolling update.** Nusxalar bosqichma-bosqich almashtiriladi. Kubernetes'da bu default (`RollingUpdate`) va ikki chegara bilan boshqariladi: `maxSurge` (kerakli sondan nechta ortiqcha pod bo'lishi mumkin) va `maxUnavailable` (nechta pod tayyor bo'lmasligi mumkin). Hujjatga ko'ra ikkalasi default'da 25%; foiz `maxSurge` uchun yuqoriga, `maxUnavailable` uchun pastga yaxlitlanadi va ikkalasi bir vaqtda 0 bo'lishi mumkin emas. Rolling update'ning tafsilotlari, `rollout history` va `undo` 53-darsda.

**Blue-green.** Martin Fowler tavsifi: ikkita imkon qadar bir xil muhit, bittasi (blue) jonli trafik oladi, ikkinchisiga (green) yangi versiya qo'yiladi va sinab ko'riladi. Tayyor bo'lgach router trafikni green'ga o'tkazadi. Blue qoladi, xato chiqsa router'ni orqaga qaytarish kifoya. Narxi: ikkala muhit sig'imi va ma'lumotlar bazasi: ikkalasi bir bazaga yozsa, sxema ikkala versiya bilan ishlashi kerak (41-dars).

**Canary.** Nom shaxta kanareykasidan olingan: yangi versiya avval kichik guruhga (masalan 5% trafik) beriladi va metrikalar (xato ulushi, latency) kuzatiladi. Yaxshi bo'lsa ulush oshiriladi (10, 50, 100%), yomon bo'lsa guruh orqaga qaytariladi. Zarar doirasi eng kichik, lekin qaror uchun metrika, trafik ulushini boshqarish va ko'pincha avtomatlashtirilgan tahlil kerak: bu progressive delivery mavzusi (82-dars).

```mermaid
flowchart LR
  subgraph rec["Recreate"]
    R1["v1 x4"] --> R2["bo'sh"] --> R3["v2 x4"]
  end
  subgraph roll["Rolling"]
    L1["v1 x4"] --> L2["v1 x3, v2 x2"] --> L3["v1 x1, v2 x4"] --> L4["v2 x4"]
  end
  subgraph bg["Blue-green"]
    B1["blue v1: 100%"] --> B2["green v2: tayyor, 0%"] --> B3["green: 100%, blue turadi"]
  end
  subgraph can["Canary"]
    C1["v1: 100%"] --> C2["v2: 10%"] --> C3["v2: 50%"] --> C4["v2: 100%"]
  end
```

## Chuqurroq: probe, yaxlitlash, trafik ulushi va narx

### Rolling'ning xavfsizligi readiness probe'ga bog'liq

Rolling update nusxani "tayyor" deganda `Ready` holatini ko'radi. Probe bo'lmasa konteyner jarayoni boshlangan zahoti pod tayyor hisoblanadi: yangi nusxa hali ulanish qabul qilmaydi, Kubernetes esa eskisini allaqachon o'chirgan bo'ladi. Natijada "rolling" amalda Recreate'dan yomonroq: xatolar bir necha soniya emas, butun rollout davomida chiqadi. Probe va `minReadySeconds` 54-darsda; yopilayotgan eski pod'ning ulanishlarni to'g'ri tugatishi esa graceful shutdown (55-dars) masalasi, aks holda rolling paytida ham uzilgan so'rovlar bo'ladi.

### Yaxlitlash qoidasi

Foizlar replika soniga qarab hisoblanadi: 4 replikada 25% aniq 1, 10 replikada 2,5. `maxSurge` yuqoriga yaxlitlanadi (3), `maxUnavailable` pastga (2): demak 10 replikada rollout paytida eng ko'pi bilan 13 pod bo'ladi va kamida 8 tasi tayyor turadi. Kichik Deployment'larda yaxlitlash kutilmagan natija beradi: 2 replikada 25% `maxUnavailable` 0 ga tushadi. Ikkala qiymat ham 0 ga yaxlitlansa rollout to'xtab qolmaydi: real klasterda bunday Deployment qabul qilindi va rollout bitta pod kamaytirib davom etdi (quyida). Aniq `0` va `0` yozish esa spec darajasida rad etiladi.

### Trafik ulushini nima boshqaradi

Kubernetes'da ikki versiya bitta Service ostida bo'lsa, ulush pod'lar soniga mos keladi: 10 pod'dan 1 tasi v2 bo'lsa v2 trafikning o'ziga yarasha qismini oladi, lekin aniq vazn (masalan 1%) berib bo'lmaydi: buning uchun 100 pod kerak bo'lardi. Aniq ulush uchun Ingress yoki Gateway API vazni (66-dars) yoki service mesh (70-dars) kerak. Blue-green esa oddiyroq: Service selector yoki Ingress backend'ini almashtirish.

### Almashtirish bir lahzada emas

Real tajribada blue-green almashtirishni qilib, darhol so'rov yuborganimizda javob hali eski versiyadan keldi: selector yangilangach EndpointSlice va node'dagi kube-proxy qoidalari yangilanishi bir necha soniya oladi (63-dars). Shuning uchun "bir zumda rollback" amalda soniyalar degani va almashtirish skriptida kutish va tekshiruv (smoke test) kerak. Eski to'plamni almashtirishdan keyin darhol o'chirmang: model buni `keepOldSeconds` bilan ifodalaydi.

### Narx va zarar doirasi

Blue-green deploy davomida ikki barobar pod talab qiladi (modelda 4 o'rniga eng ko'p 8). Rolling kam ortiqcha sig'im oladi (5), Recreate esa ortiqcha sig'im olmaydi, lekin xizmatsiz qoladi. Zarar doirasini esa sig'im emas, trafikning qancha ulushi qancha vaqt yangi versiyada qolgani belgilaydi: xatolar ≈ rps × v2 ulushi × v2 xato darajasi, vaqt bo'yicha yig'indisi. Canary shu yig'indini qaror nuqtalari bilan kesadi. Quyidagi laboratoriya shuni raqamlarda ko'rsatadi.

## Misol: real klaster va laboratoriya

Real tajriba: bir tugunli k3s klasteri, alohida namespace (`l40`, tajribadan keyin o'chirildi), `nginx:1.27` dan `nginx:1.28` ga yangilash, har pod'da readiness probe (4 soniya kechikish bilan, ilovaning ishga tushishini taqlid qiladi). Har soniyada replica set'larning kerakli (`want`) va tayyor (`ready`) soni olinadi.

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
kubectl -n l40 get deploy ingest-api -o jsonpath='{.spec.strategy}'     # strategy ko'rsatilmagan Deployment
kubectl -n l40 set image deploy/ingest-api web=nginx:1.28                # rolling: har soniya replica set'lar
kubectl -n l40 get rs -l app=ingest-api -o jsonpath='{range .items[*]}{.spec.template.spec.containers[0].image}{" want="}{.spec.replicas}{" ready="}{.status.readyReplicas}{" | "}{end}{"\n"}'
```

```text
{"rollingUpdate":{"maxSurge":"25%","maxUnavailable":"25%"},"type":"RollingUpdate"}
t= 1s nginx:1.28 want=2 ready= | nginx:1.27 want=3 ready=3 |
t= 5s nginx:1.28 want=2 ready= | nginx:1.27 want=3 ready=3 |
t= 6s nginx:1.28 want=4 ready=2 | nginx:1.27 want=1 ready=1 |
t=10s nginx:1.28 want=4 ready=2 | nginx:1.27 want=1 ready=1 |
t=11s nginx:1.28 want=4 ready=4 | nginx:1.27 want=0 ready= |
```

4 replikada default 25%/25% 1 va 1 beradi. Birinchi soniyada eski set 3 ga tushdi va yangisi 2 ga ko'tarildi: jami 5 pod, kamida 3 tayyor. Olingan namunalarning birortasida tayyor pod'lar 3 dan kam bo'lmadi: downtime yo'q. Yangi pod'lar tayyor bo'lgach (t=6) qadam takrorlandi. Rollout 11 soniya oldi, chunki har bosqich 4 soniyalik probe kechikishini kutdi.

Endi xuddi shu Deployment'da turini `Recreate` ga o'zgartirib, `nginx:1.27` ga qaytarib sinaymiz:

```text
t= 1s nginx:1.28 want=0 ready= | nginx:1.27 want=0 ready= |
t= 2s nginx:1.28 want=0 ready= | nginx:1.27 want=4 ready= |
t= 5s nginx:1.28 want=0 ready= | nginx:1.27 want=4 ready= |
t= 6s nginx:1.28 want=0 ready= | nginx:1.27 want=4 ready=4 |
```

t=1 dan t=5 gacha birorta tayyor pod yo'q: xizmat shu oraliqda javob bermaydi. Bu 4 soniyalik probe kechikishi va pod yaratilish vaqtidan iborat; real ilovada u ilovaning ishga tushish vaqtiga teng. Blue-green uchun ikkita Deployment (`ingest-blue` nginx:1.27, `ingest-green` nginx:1.28, har biri 2 replika) va `web` Service ishlatildi. Selector'ni almashtirib har safar 2 soniya kutilgach `Server` sarlavhasi tekshirildi:

```text
selector.track=blue   Server: nginx/1.27.5
selector.track=green  Server: nginx/1.28.3
selector.track=blue   Server: nginx/1.27.5
```

Rollback bu yerda `track` ni qaytarish: blue pod'lari hali ishlab turgani uchun yangi pod yaratish kerak bo'lmadi. Oxirgi tajriba: 2 replikali Deployment, `maxSurge: 0` va `maxUnavailable: 25%`:

```text
t=1s nginx:1.28 want=1 ready= | nginx:1.27 want=1 ready=1 |
t=6s nginx:1.28 want=2 ready=1 | nginx:1.27 want=0 ready= |
```

25% ning 2 replikadagi qiymati 0,5 pastga yaxlitlanib 0 bo'ladi, lekin rollout to'xtamadi: bitta pod kamaytirildi. Bu mashqdagi oxirgi qoida. Endi laboratoriya modeli. `ci.deploySim` soniyalik jadval hisoblaydi: tayyor nusxalar, yangi versiyaga trafik ulushi va xatolar (`rps × ulush × xato darajasi`). Bu abstrakt model: tarmoq, probe va balansirovkani modellashtirmaydi, faqat strategiyalarning mantiqini solishtiradi. Birinchi blok yaxshi v2 (xato darajasi v1 bilan bir xil) bilan beshta variantni solishtiradi va Kubernetes default'idagi rolling'ning vaqt jadvalini chiqaradi (bu real klasterdagi 5 pod chegarasiga mos).

```ops run
const base = { replicas: 4, startSeconds: 10, rps: 100, duration: 120 };
const good = { v1: 0.001, v2: 0.001 };
const row = (name: string, d: any) => ({
  strategy: name, downtime: d.downtimeSeconds + "s", xato: d.totalErrors,
  "eng ko'p pod": d.peakInstances, tugadi: d.completedAt === null ? "-" : d.completedAt + "s",
});
const sims: [string, any][] = [
  ["recreate", ops.ci.deploySim({ ...base, strategy: "recreate", errorRate: good })],
  ["rolling 1/0", ops.ci.deploySim({ ...base, strategy: "rolling", errorRate: good })],
  ["rolling 1/1 (k8s default)", ops.ci.deploySim({ ...base, strategy: "rolling", maxSurge: 1, maxUnavailable: 1, errorRate: good })],
  ["blue-green", ops.ci.deploySim({ ...base, strategy: "blue-green", errorRate: good })],
  ["canary 10/50/100", ops.ci.deploySim({ ...base, strategy: "canary", errorRate: good })],
];
ops.table(sims.map(([n, d]) => row(n, d)));
console.log("");
sims[2][1].printTimeline();
```

```text
 strategy                  | downtime | xato   | eng ko'p pod | tugadi
---------------------------+----------+--------+--------------+--------
 recreate                  | 10s      | 1011.1 | 4            | 10s
 rolling 1/0               | 0s       | 12.1   | 5            | 40s
 rolling 1/1 (k8s default) | 0s       | 12.1   | 5            | 20s
 blue-green                | 0s       | 12.1   | 8            | 40s
 canary 10/50/100          | 0s       | 12.1   | 8            | 90s

rolling: v1 -> v2, 4 replika, 100 rps
T      PODS    V1   V2   v2 TRAFFIC   ERR/S
0s     ooo++   3    0    0%           0.1
10s    onn++   1    2    67%          0.1
20s    nnnn    0    4    100%         0.1
120s   nnnn    0    4    100%         0.1
downtime: 0s, xatolar: 12.1, eng ko'p nusxa: 5, tugadi: 20s
```

Recreate yagona strategiya, downtime beradi (10 soniya, ya'ni `startSeconds`), shuning uchun xatolar soni ancha katta (1011 va 12). Qolganlarida downtime 0 va yaxshi v2 da xatolar bir xil: farq sig'imda (rolling 5 pod, blue-green va canary modelida 8) va tezlikda. Kubernetes default'idagi rolling 20 soniyada tugaydi, `maxUnavailable: 0` bilan esa 40 soniya: har yangi pod tayyor bo'lmaguncha eski o'chirilmaydi. Bu xavfsizroq va sekinroq tanlov.

Ikkinchi blok muhim holat: v2 da 5% xato bor (v1: 0,1%). Hamma strategiya bir xil xatoni ko'radi, farqni qaror qoidasi yaratadi.

```ops run
const base = { replicas: 4, startSeconds: 10, rps: 100, duration: 120, errorRate: { v1: 0.001, v2: 0.05 } };
const run = (name: string, o: object) => {
  const d = ops.ci.deploySim({ ...base, ...o } as any);
  return { variant: name, "v2 ulushi (oxirida)": d.rows[d.rows.length - 1].trafficNew + "%", "xato (120s)": d.totalErrors, rollback: d.rolledBack ? "ha" : "yo'q" };
};
ops.table([
  run("rolling, qaror yo'q", { strategy: "rolling" }),
  run("blue-green, qaror yo'q", { strategy: "blue-green" }),
  run("canary, qaror yo'q", { strategy: "canary" }),
  run("canary, rollbackOn 2%", { strategy: "canary", rollbackOn: 0.02 }),
]);
const c = ops.ci.deploySim({ ...base, strategy: "canary", rollbackOn: 0.02 });
console.log("");
c.printTimeline();
```

```text
 variant                | v2 ulushi (oxirida) | xato (120s) | rollback
------------------------+---------------------+-------------+----------
 rolling, qaror yo'q    | 100%                | 482.5       | yo'q
 blue-green, qaror yo'q | 100%                | 556         | yo'q
 canary, qaror yo'q     | 100%                | 281.6       | yo'q
 canary, rollbackOn 2%  | 0%                  | 26.8        | ha

canary: v1 -> v2, 4 replika, 100 rps
T      PODS    V1   V2   v2 TRAFFIC   ERR/S
0s     oooo+   4    0    0%           0.1
10s    oooon   4    1    10%          0.59
40s    oooo    4    0    0%           0.1
120s   oooo    4    0    0%           0.1
downtime: 0s, xatolar: 26.8, eng ko'p nusxa: 5, ROLLBACK
```

Rolling va blue-green yomon v2 ni 100% ga yetkazdi va qolgan vaqt davomida 5% xato bilan ishladi (482,5 va 556). Qarorsiz canary ham oxirida 100% ga yetdi; uning jami xatosi (281,6) kamroq bo'lishining sababi faqat shuki, u 100% ga 90-soniyada yetdi va xatoli holatda kamroq vaqt qoldi: qaror qoidasi bo'lmasa canary shunchaki sekin rolling. `rollbackOn: 0.02` bilan esa birinchi qadamdan keyingi tekshiruv 5% > 2% ni ko'rdi, yangi pod'lar o'chirildi va trafik v1 ga qaytdi: jami xato 26,8 (10% ulush 30 soniya turdi). Strategiya o'zi himoya qilmaydi, strategiya va kuzatuv birgalikda himoya qiladi.

### Mashq: rolling chegaralari

Real klasterda kuzatilgan qoidalarni kodga soling: foizni yaxlitlab `surge` va `unavailable` ni hisoblang, nol holatlarini boshqaring.

```ops run
// Deployment rolling update chegaralari (Kubernetes qoidasi).
//   maxSurge, maxUnavailable: butun son yoki "25%" kabi foiz.
//   surge: foiz bo'lsa yuqoriga yaxlitlanadi; unavailable: pastga.
//   maxPods = replicas + surge; minReady = replicas - unavailable.
//   aniq 0 va 0: xato. Foizlar yaxlitlangach ikkalasi 0 chiqsa: unavailable = 1.
type Lim = number | string;

function rolloutLimits(replicas: number, maxSurge: Lim, maxUnavailable: Lim) {
  // TODO: foizni replika soniga bog'lang, yaxlitlang va nol qoidalarini qo'shing
  const surge = parseInt(String(maxSurge), 10);
  const unavailable = parseInt(String(maxUnavailable), 10);
  return { surge, unavailable, maxPods: replicas + surge, minReady: replicas - unavailable };
}

console.log(JSON.stringify(rolloutLimits(4, "25%", "25%")));
console.log(JSON.stringify(rolloutLimits(10, 2, 0)));
```

```ops test
check("4 replika, 25% va 25%: 1 va 1, eng ko'pi 5, kamida 3 tayyor", () =>
  JSON.stringify(rolloutLimits(4, "25%", "25%")) === JSON.stringify({ surge: 1, unavailable: 1, maxPods: 5, minReady: 3 }));
check("10 replika, 25% va 25%: surge yuqoriga (3), unavailable pastga (2)", () =>
  JSON.stringify(rolloutLimits(10, "25%", "25%")) === JSON.stringify({ surge: 3, unavailable: 2, maxPods: 13, minReady: 8 }));
check("butun sonlar o'zgarishsiz: 3 replika, 2 va 0", () =>
  JSON.stringify(rolloutLimits(3, 2, 0)) === JSON.stringify({ surge: 2, unavailable: 0, maxPods: 5, minReady: 3 }));
check("aniq 0 va 0 xato tashlaydi", () => {
  for (const [s, u] of [[0, 0], ["0%", "0"], [0, "0%"]] as const) {
    let threw = false;
    try { rolloutLimits(4, s, u); } catch { threw = true; }
    if (!threw) return false;
  }
  return true;
});
check("foizdan ikkalasi 0 chiqsa unavailable 1: 2 replika, 0 va 25%", () =>
  JSON.stringify(rolloutLimits(2, 0, "25%")) === JSON.stringify({ surge: 0, unavailable: 1, maxPods: 2, minReady: 1 }));
check("surge foizdan 0 chiqmasligi kerak: 1 replika, 25% va 0 -> surge 1", () =>
  rolloutLimits(1, "25%", 0).surge === 1 && rolloutLimits(1, "25%", 0).maxPods === 2);
```

## Qachon qo'llamaslik kerak

- **Canary yoki blue-green har servis uchun shart emas.** Kam trafikli ichki vosita uchun rolling va yaxshi readiness probe yetarli. Canary kuzatuv (xato, latency) va trafik boshqaruvini talab qiladi, ularsiz u shunchaki sekin deploy.
- **Recreate ba'zida to'g'ri tanlov.** Eski va yangi versiya bir vaqtda ishlay olmasa (buzuvchi sxema o'zgarishi, bitta jarayon bajarishi kerak bo'lgan singleton worker, bitta yozuvchi talab qiladigan fayl) Recreate yoki alohida ish oynasi kerak. Downtime narxi qabul qilinadigan bo'lsa u eng sodda.
- **Blue-green'da ma'lumotlar bazasi ikkiga bo'linmaydi.** Ikkita muhit odatda bitta bazaga ulangan: sxema ikkala versiya bilan ishlashi kerak (41-dars). Bazani ham "blue-green" qilish (nusxa va sinxronlash) alohida, qimmat va qiyin vazifa.
- **Qaror qoidasisiz canary.** "Birozdan keyin kengaytiramiz" degan odam kuzatuvi qoida emas: aniq eshik (xato ulushi, p99) va avtomatik rollback bo'lmasa canary xavfsizlik hissini beradi, xolos.
- **Strategiya feature flag o'rnini bosmaydi.** Deploy strategiyasi pod'lar darajasida ishlaydi: ma'lum foydalanuvchi guruhiga funksiyani ko'rsatish yoki uni o'chirish uchun flag (83-dars) tezroq va aniqroq.

## Production'da

- Kubernetes'da `strategy`ni aniq yozing va `maxSurge`/`maxUnavailable` ni ongli tanlang: xizmat kritik bo'lsa `maxUnavailable: 0` va `maxSurge: 25%`, kerakli sig'imi (resurs quota, node'lar) bor-yo'qligini tekshiring (56 va 73-darslar).
- Har pod'ga readiness probe va `minReadySeconds` bering; rolling update shu bilan xavfsiz bo'ladi (54-dars). Graceful shutdown (55-dars) va PodDisruptionBudget (58-dars) uzilishlarni kamaytiradi.
- Deploy'dan keyin avtomatik smoke test va kuzatuv: xato ulushi, latency, SLO burn rate (106-107-darslar). Sozlangan eshikdan o'tmasa pipeline rollback'ni o'zi qilsin.
- Canary va blue-green uchun Argo Rollouts yoki mesh/Gateway vazni (82, 66, 70-darslar); ulush o'zgarishlari jurnalga yozilsin.
- Rollback rejasini deploy'dan oldin yozing va sinang: kim, qaysi buyruq, qancha vaqt. 53-darsdagi `rollout undo`, GitOps'da esa muhit repo'sida commit'ni qaytarish (80-81-darslar).
- Eski to'plamni (blue) almashtirishdan keyin tez o'chirmang va ma'lumotlar sxemasini orqaga mos tuting: rollback paytida eski kod yangi sxemada ishlay olishi kerak (41-dars).
- Deploy chastotasi va qaytarish ulushini o'lchang (DORA, 1-dars): strategiya yaxshilanganini raqam ko'rsatadi.

## Xulosa

- Strategiya ikki savolga javob beradi: zarar doirasi (necha foydalanuvchi) va rollback tezligi. Deploy (kod qo'yildi) va release (foydalanuvchi ko'radi) bir narsa emas.
- Recreate downtime beradi (ishga tushish vaqtiga teng), lekin ikki versiya birga ishlamaydi. Rolling Kubernetes default'i: `maxSurge` 25% yuqoriga, `maxUnavailable` 25% pastga yaxlitlanadi, ikkalasi aniq 0 bo'lishi mumkin emas.
- Rolling'ning xavfsizligi readiness probe'ga bog'liq; real klasterda 4 replikada eng ko'pi 5 pod, kamida 3 tayyor kuzatildi, Recreate'da esa bir necha soniya tayyor pod bo'lmadi.
- Blue-green tez rollback va test imkonini beradi, lekin 2x sig'im talab qiladi va almashtirish bir lahzada emas; canary zarar doirasini kichraytiradi, ammo metrika va avtomatik qaror qoidasi kerak.
- Ikki versiya birga ishlaganda ma'lumotlar bazasi sxemasi ikkalasiga mos bo'lishi shart: bu keyingi darsning mavzusi.
