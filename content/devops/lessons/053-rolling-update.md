---
n: 53
slug: rolling-update
title: "Rolling update: maxSurge, maxUnavailable, rollout history va rollback"
summary: "Image almashtirilganda Deployment pod'larni qanday tartibda yangilaydi, nega ba'zan rollout \"qotib\" qoladi va nega eski pod'lar shunda ham xizmat ko'rsatadi. Dars rolling update algoritmini Kubernetes 1.37 manba kodi bilan ochadi: maxSurge yuqoriga, maxUnavailable pastga yaxlitlanishi, ikkalasi nol bo'lganda 1 ga tushishi, yangi ReplicaSet'ni oshirish va eskisini kamaytirish formulalari, minReadySeconds, progressDeadlineSeconds va revisionHistoryLimit. Laboratoriyada turli maxSurge/maxUnavailable juftliklarining tezligi va mavjudligi o'lchanadi, minReadySeconds flapping versiyani qanday to'xtatishi va rollback ko'rsatiladi; real k3s klasterida xato image'li rollout, rollout history va undo tekshiriladi."
duration: 70
sources:
  - id: k8s-deployment
    note: "Rolling update strategiyasi, maxSurge va maxUnavailable, rollout history, undo, pause/resume, minReadySeconds, progressDeadlineSeconds"
quiz:
  - q: "10 replikali Deployment'da default strategiya (`25%` va `25%`). Rolling update boshlanganda bir vaqtda eng ko'pi bilan nechta pod bo'lishi mumkin va eng kamida nechta pod available bo'lishi kerak?"
    options:
      - "12 va 8: ikkala foiz ham yuqoriga yaxlitlanadi"
      - "13 va 8: surge 2.5 dan yuqoriga (3), unavailable 2.5 dan pastga (2) yaxlitlanadi"
      - "12 va 7: ikkala foiz ham pastga yaxlitlanadi"
      - "13 va 7: ikkala foiz ham yuqoriga yaxlitlanadi"
    answer: 1
    explain: "`ResolveFenceposts` `maxSurge` ni yuqoriga (`ceil(2.5) = 3`), `maxUnavailable` ni pastga (`floor(2.5) = 2`) yaxlitlaydi. Jami `10 + 3 = 13`, available kamida `10 - 2 = 8`. Boshqa variantlar yaxlitlash yo'nalishini noto'g'ri qo'llaydi."
  - q: "`kubectl set image` dan keyin `kubectl get rs` ko'rsatadi: eski ReplicaSet `DESIRED 3 READY 3`, yangisi `DESIRED 2 READY 0` (pod'lar `ImagePullBackOff`). 4 replika, default strategiya. Nega eski pod'lar yana kamaytirilmayapti?"
    options:
      - "Deployment controller yangi ReplicaSet xatosini ko'rib, rollout'ni avtomatik qaytardi"
      - "`maxSurge` 25% bo'lgani uchun eski pod'lar faqat 600 soniyadan keyin kamayadi"
      - "Kamaytirish `maxScaledDown = allPods - minAvailable - yangiRSUnavailable = 5 - 3 - 2 = 0` bilan to'sib qo'yilgan: tayyor bo'lmagan yangi pod'lar ruxsatni yeb qo'ygan"
      - "`ImagePullBackOff` pod'lari eski ReplicaSet'ning `terminationGracePeriodSeconds`ini bloklaydi"
    answer: 2
    explain: "Eski ReplicaSet'ni kamaytirish formulasi yangi ReplicaSet'dagi unavailable pod'larni ham hisobga oladi. Yangi pod'lar Ready bo'lmagani uchun mavjudlikni kamaytirishga yo'l yo'q va uchta sog'lom pod xizmat qilaveradi. Deployment hech narsani o'zi qaytarmaydi, 600 soniya faqat belgi qo'yish chegarasi."
  - q: "`progressDeadlineSeconds` o'tib, `Progressing=False ProgressDeadlineExceeded` bo'ldi. Deployment nima qiladi?"
    options:
      - "Eski revision'ga avtomatik qaytadi"
      - "Hamma pod'larni o'chirib, rollout'ni noldan boshlaydi"
      - "Yangi ReplicaSet'ni 0 ga tushiradi va to'xtaydi"
      - "Condition qo'yadi va `rollout status` xato bilan chiqadi; rollout to'xtamaydi va hech narsa qaytarilmaydi"
    answer: 3
    explain: "Deadline faqat belgi: controller xatoni ko'rsatadi, qaror qabul qilmaydi. Yangi pod'lar tayyor bo'lsa, rollout oxirigacha davom etishi mumkin. Avtomatik rollback uchun progressive delivery asboblari yoki CI'dagi `rollout status` tekshiruvi kerak."
  - q: "Yangi versiya ishga tushadi, readiness probe'dan o'tadi va 5 soniyadan keyin xotira xatosi bilan yiqiladi. `minReadySeconds: 0`. Rollout'da nima ko'rinadi va nimani o'zgartirish kerak?"
    options:
      - "Rollout oldinga yuradi, chunki pod bir lahza Available bo'ldi va eski pod'lar o'chiriladi. `minReadySeconds` ni (masalan, 10-30) qo'yish yangi pod'ni \"ishonchli\" deb hisoblashdan oldin kutdiradi"
      - "Rollout darhol to'xtaydi, chunki `restartCount` 0 dan katta"
      - "Hech narsa: readiness probe yiqilgan konteynerni baribir ushlaydi"
      - "`maxUnavailable` ni 0 qilish bu muammoni to'liq hal qiladi"
    answer: 0
    explain: "Rolling update available pod'lar bo'yicha ketadi va available Ready'dan keyin `minReadySeconds` o'tishini talab qiladi. 0 bo'lsa, bir lahza Ready bo'lish yetarli. `maxUnavailable: 0` mavjudlikni saqlaydi, lekin eski pod'larni o'chirish shartini o'zgartirmaydi: flapping pod Available deb sanalsa, eski pod'lar baribir kamayadi."
  - q: "Deployment'da image'lar ketma-ket: revision 1 (`v1`), 2 (`v2`), 3 (`v3`). `kubectl rollout undo --to-revision=1` dan keyin `kubectl rollout history` nimani ko'rsatadi?"
    options:
      - "1, 2, 3: revision raqamlari o'zgarmaydi, faqat joriy belgi 1 ga o'tadi"
      - "2, 3, 4: eski ReplicaSet qayta ishlatilib, unga yangi revision raqami (4) beriladi, 1 ro'yxatdan yo'qoladi"
      - "1, 2, 3, 4: har undo yangi ReplicaSet yaratadi"
      - "1 va 4: oraliq revision'lar o'chiriladi"
    answer: 1
    explain: "Template eski bilan bir xil bo'lgani uchun hash ham bir xil va eski ReplicaSet qayta ishlatiladi. Unga eng katta revision raqami beriladi va u ro'yxatda eski raqamini yo'qotadi (real klasterda `1, 2` dan `2, 3` bo'lgani kabi). Yangi ReplicaSet yaratilmaydi, oraliqdagilar o'chirilmaydi."
  - q: "Jamoa 3 replikali servisda `maxSurge: 0%` va `maxUnavailable: 25%` qo'ydi. Rollout'da nima bo'ladi?"
    options:
      - "API manifestni rad etadi, chunki surge 0"
      - "`maxUnavailable` `floor(0.75) = 0` bo'ladi va ikkalasi nolga tushgani uchun rollout abadiy to'xtaydi"
      - "Kod ikkalasi nol bo'lganini ko'rib, `maxUnavailable` ni 1 ga ko'taradi: har qadamda bitta pod kam bo'lib rollout davom etadi"
      - "Surge avtomatik 1 ga ko'tariladi"
    answer: 2
    explain: "Validatsiya faqat ikkalasi aniq 0 bo'lgan holni rad etadi. Foiz yaxlitlangach ikkalasi nol bo'lib qolsa, `ResolveFenceposts` `maxUnavailable` ni 1 ga ko'taradi (surge kvota tufayli ishlamasligi mumkin deb hisoblab). Rollout to'xtamaydi, lekin sig'im bitta pod'ga kamayadi."
task:
  title: "maxSurge va maxUnavailable chegaralarini hisoblash"
  prompt: |
    `fenceposts(replicas, maxSurge, maxUnavailable)` funksiyasini yozing. Qiymatlar mutlaq son (`2`) yoki foiz satri (`"25%"`) bo'lishi mumkin. Funksiya `{ surge, unavailable, maxTotal, minAvailable }` qaytaradi.

    - Foiz bo'lsa `replicas` ga ko'paytiriladi: `maxSurge` **yuqoriga**, `maxUnavailable` **pastga** yaxlitlanadi.
    - Mutlaq son o'zgarishsiz olinadi.
    - Ikkalasi ham 0 bo'lib chiqsa, `unavailable` 1 ga ko'tariladi.
    - `maxTotal = replicas + surge`, `minAvailable = replicas - unavailable`.

    Starter hamma foizni oddiy yaxlitlaydi (`Math.round`) va ikkalasi nol bo'lgan holni bilmaydi. Testlar 3, 4, 5, 6, 10 replikali holatlarni tekshiradi.
  lang: ts
  starter: |
    type Fence = number | string; // 2 yoki "25%"

    function fenceposts(replicas: number, maxSurge: Fence, maxUnavailable: Fence) {
      // TODO: maxSurge yuqoriga, maxUnavailable pastga yaxlitlanadi; ikkalasi 0 bo'lsa unavailable = 1
      const val = (v: Fence) => (typeof v === "string" ? Math.round((parseFloat(v) / 100) * replicas) : v);
      const surge = val(maxSurge);
      const unavailable = val(maxUnavailable);
      return { surge, unavailable, maxTotal: replicas + surge, minAvailable: replicas - unavailable };
    }

    console.log(JSON.stringify(fenceposts(4, "25%", "25%")));
    console.log(JSON.stringify(fenceposts(10, "25%", "25%")));
    console.log(JSON.stringify(fenceposts(3, 0, "25%")));
  solution: |
    type Fence = number | string; // 2 yoki "25%"

    function fenceposts(replicas: number, maxSurge: Fence, maxUnavailable: Fence) {
      const val = (v: Fence, up: boolean) => {
        if (typeof v !== "string") return v;
        const x = (parseFloat(v) / 100) * replicas;
        return up ? Math.ceil(x - 1e-9) : Math.floor(x + 1e-9);
      };
      const surge = val(maxSurge, true);
      let unavailable = val(maxUnavailable, false);
      if (surge === 0 && unavailable === 0) unavailable = 1;
      return { surge, unavailable, maxTotal: replicas + surge, minAvailable: replicas - unavailable };
    }

    console.log(JSON.stringify(fenceposts(4, "25%", "25%")));
    console.log(JSON.stringify(fenceposts(10, "25%", "25%")));
    console.log(JSON.stringify(fenceposts(3, 0, "25%")));
  solutionNotes: |
    - Yaxlitlash yo'nalishi har chegaraning vazifasiga bog'liq: surge yuqoriga (rollout albatta oldinga yursin), unavailable pastga (mavjudlik kafolati bo'lsin). `Math.round` ikkalasini ham noto'g'ri qiladi: masalan 3 replikada 25% (0.75) unavailable'ni 0 o'rniga 1 qiladi.
    - Suzuvchi nuqta xatosi uchun (`0.25 * 4` kabi aniq qiymatlar) `ceil` va `floor` dan oldin kichik tuzatish qo'shilgan: 4 replikada 25% aniq 1 bo'lishi kerak, 1.0000001 emas.
    - Nol qoidasi yaxlitlashdan keyin tekshiriladi, mutlaq nollarda ham ishlaydi. API aniq `0` va `0` ni validatsiyada rad etadi, funksiya esa foiz yaxlitlashidan chiqqan nolni tuzatadi.
    - Chegaralar `maxTotal` va `minAvailable` ko'rinishida rollout algoritmining ikkala formulasida ishlatiladi.
  checklist:
    - "maxSurge foizi yuqoriga, maxUnavailable foizi pastga yaxlitlanadi"
    - "Mutlaq sonlar o'zgarishsiz olinadi"
    - "Ikkalasi nol bo'lsa unavailable 1 ga ko'tariladi"
    - "maxTotal va minAvailable replicas bilan to'g'ri bog'langan"
---

## Muammo

Juma kuni kechqurun `ingest-api` ning yangi versiyasi chiqarildi: `kubectl set image` bajarildi, `kubectl rollout status` "Waiting for deployment rollout to finish: 2 out of 4 new replicas have been updated..." deb turibdi va hech qachon tugamaydi. Bir soatdan keyin jamoa tashvishlanadi: dashboard ishlayapti, xatolar yo'q, lekin Deployment "tugamagan". Boshqa safar teskari bo'ldi: rollout bir daqiqada "muvaffaqiyatli" tugadi, lekin yangi versiya har besh soniyada qulaydigan bo'lib chiqdi va to'rt pod'ning uchtasi shu orada almashtirib bo'lingan edi.

Ikkala holat ham tasodif emas. Birinchisida rolling update o'z vazifasini bajargan: yangi pod'lar tayyor bo'lmagani uchun eski pod'larni o'chirmagan, shuning uchun xizmat to'xtamagan. Ikkinchisida pod bir lahza "Ready" bo'ldi, Deployment buni muvaffaqiyat deb hisobladi va davom etdi. Bu mexanizmni tushunmasdan `maxSurge` va `maxUnavailable` qiymatlarini tanlab bo'lmaydi, rollout nega to'xtaganini o'qib bo'lmaydi va rollback nima tiklashini bilib bo'lmaydi. Dars shu algoritmni manba kodi, laboratoriya va real klaster bilan ko'rsatadi.

## Asosiy g'oya

### Ikki chegara

52-darsda Deployment pod template o'zgarganda yangi ReplicaSet yaratishi aytildi. Rolling update (default strategiya) eski va yangi ReplicaSet'ni bir vaqtda, ikki chegara ichida o'zgartiradi:

- **`maxSurge`**: kerakli `replicas` dan ortiqcha qancha pod bir vaqtda mavjud bo'lishi mumkin. Jami pod'lar `replicas + maxSurge` dan oshmaydi.
- **`maxUnavailable`**: kerakli `replicas` dan qancha pod "available" bo'lmasligi mumkin. Available pod'lar soni `replicas - maxUnavailable` dan kam bo'lmasligi kerak.

Ikkalasi ham mutlaq son yoki foiz (`25%`). Ular o'zaro almashinadigan resurs: ko'proq surge yangi pod'larni oldindan yaratish uchun qo'shimcha sig'im (CPU, xotira, node) talab qiladi, ko'proq unavailable esa xizmat sig'imining vaqtincha kamayishi evaziga ishlaydi.

| Tanlov | Xususiyat |
|---|---|
| `maxSurge: 1`, `maxUnavailable: 0` | Sig'im hech qachon kamaymaydi, lekin har qadamda bitta yangi pod ketma-ket kutiladi: sekin |
| `maxSurge: 0`, `maxUnavailable: 1` | Qo'shimcha sig'im kerak emas, lekin har qadamda bitta pod kam: sig'im pasayadi |
| `maxSurge: 100%`, `maxUnavailable: 0` | Hammasi bir vaqtda ikki baravar: tez (blue-green'ga yaqin), lekin ikki baravar resurs |
| default `25%` va `25%` | Muvozanat: kichik servisda deyarli har ikkisi 1 ga teng |

### Yaxlitlash qoidalari

Foiz bo'lsa, `replicas` ga ko'paytiriladi va yaxlitlanadi. Manbada (`ResolveFenceposts`, `deployment_util.go`): `maxSurge` **yuqoriga**, `maxUnavailable` **pastga** yaxlitlanadi. Sabab: surge yaxlitlanishi taraqqiyotni kafolatlaydi, unavailable yaxlitlanishi mavjudlikni kafolatlaydi (ikkalasi ham "xavfsizroq" tomonga).

Bundan kelib chiqadigan qoidalar:

- 4 replika, 25% va 25%: surge `ceil(1.0) = 1`, unavailable `floor(1.0) = 1`.
- 3 replika, 25% va 25%: surge `ceil(0.75) = 1`, unavailable `floor(0.75) = 0`. Bu qulay holat: ish yuk kamaymasdan ketadi.
- 10 replika: surge `ceil(2.5) = 3`, unavailable `floor(2.5) = 2`.
- Ikkalasi ham nolga chiqib qolsa (`maxSurge: 0%` va kichik replika sonida foiz unavailable 0 ga yaxlitlansa), kod `maxUnavailable` ni 1 ga ko'taradi: izoh aytadi, surge resurs kvotasi tufayli ishlamasligi mumkin. API ikkalasini aniq 0 deb yozishni validatsiyada rad etadi (`may not be 0 when maxSurge is 0`).

## Chuqurroq: algoritm va to'xtash sabablari

### Bir sync'ning ikki qadami

`rolloutRolling` funksiyasi har sync'da ikki qadamni shu tartibda sinaydi va birinchi bajarilgan qadamdan keyin to'xtaydi:

1. **Yangi ReplicaSet'ni oshirish** (`reconcileNewReplicaSet`). `maxTotalPods = replicas + maxSurge`. Hozirgi jami pod'lar (barcha ReplicaSet'larning `spec.replicas` yig'indisi) shundan kam bo'lsa, yangi ReplicaSet `min(maxTotalPods - hozirgi, replicas - yangi.spec.replicas)` ga oshiriladi.
2. **Eski ReplicaSet'larni kamaytirish** (`reconcileOldReplicaSets`). Avval `minAvailable = replicas - maxUnavailable`. Keyin `maxScaledDown = allPods - minAvailable - yangiRSUnavailable`. Bu yerda `yangiRSUnavailable` yangi ReplicaSet'dagi hali available bo'lmagan pod'lar soni: ular eski pod'larni kamaytirishga ruxsatni "yeb qo'yadi". `maxScaledDown <= 0` bo'lsa, kamaytirilmaydi.

Kamaytirishdan oldin controller eski ReplicaSet'lardagi **sog'lom bo'lmagan** pod'larni tozalaydi (`cleanupUnhealthyReplicas`): ularni o'chirish mavjudlikni kamaytirmaydi, lekin rollout'ni to'sib qo'yishi mumkin edi. Keyin `scaleDownOldReplicaSetsForRollingUpdate` available pod'lar `minAvailable` dan ko'p bo'lgan miqdorda eski ReplicaSet'larni (eskisidan boshlab) kamaytiradi.

To'rt replika, default'da qadamlar shunday:

```mermaid
sequenceDiagram
  participant D as Deployment controller
  participant N as yangi ReplicaSet
  participant O as eski ReplicaSet
  Note over D: replicas 4, surge 1, unavailable 1, minAvailable 3, maxTotal 5
  D->>N: 0 -> 1 (hozir 4, maxTotal 5)
  D->>O: 4 -> 3 (maxScaledDown = 5 - 3 - 1 = 1)
  D->>N: 1 -> 2 (hozir 4, bo'sh joy 1)
  Note over N: yangi pod Ready bo'lguncha boshqa qadam yo'q
  N-->>D: 2 pod Available
  D->>O: 3 -> 1 (available 5, minAvailable 3, ikkitasi ketadi)
  D->>N: 2 -> 4
  N-->>D: hammasi Available
  D->>O: 1 -> 0
```

Bu ketma-ketlikning boshi real klasterda quyida ko'rinadi: 12 soniyadan keyin yangi ReplicaSet'da 2 pod, eskisida 3.

### Pod qachon "available"

Rollout qadamlari faqat **available** pod'larga qarab ketadi. Available: pod Ready, va Ready bo'lganiga kamida `minReadySeconds` o'tgan (default 0). Agar faqat `Ready` yetarli bo'lsa, readiness probe'dan bir marta o'tib keyin qulaydigan versiya rollout'ni oldinga suradi (probe'lar 54-darsda). `minReadySeconds` shu tuzoqqa qarshi: pod'ni "ishonchli" deb hisoblashdan oldin kutish. Laboratoriyada bu to'g'ridan-to'g'ri ko'rinadi.

### progressDeadlineSeconds

Rollout "taraqqiyot qilmayotgan" bo'lsa, `Progressing` condition'i `False` va sababi `ProgressDeadlineExceeded` bo'ladi. Default 600 soniya. Taraqqiyot deb yangi ReplicaSet yaratilishi, scale qilinishi yoki pod'larning Available bo'lishi hisoblanadi: shu hodisalarning har biri taymerni qayta boshlaydi. Deadline o'tgach Deployment **rollback qilmaydi** va rollout'ni to'xtatmaydi: u faqat belgi qo'yadi, `kubectl rollout status` esa nolga teng bo'lmagan exit kod bilan chiqadi (CI'da pipeline'ni yiqitish uchun). Kuzatuv va avtomatik qaror boshqa asboblarning ishi (progressive delivery, 82-dars).

### Rollout history va rollback

Har yangi ReplicaSet `deployment.kubernetes.io/revision` annotation'i bilan raqamlanadi. `kubectl rollout history deployment/web` shu raqamlarni va ixtiyoriy `kubernetes.io/change-cause` annotation'ini ko'rsatadi. Eski revision'lar `revisionHistoryLimit` (default 10) bilan cheklangan: undan ortig'i eng eskisidan boshlab o'chiriladi. Faqat 0 replikali ReplicaSet'lar o'chirilishi mumkin.

`kubectl rollout undo` **faqat pod template'ni** eski revision'dagiga qaytaradi. `replicas`, strategiya va boshqa maydonlar qolmaydi o'z holicha. Eski template'dan hosil bo'lgan hash eskisiga teng bo'lgani uchun eski ReplicaSet qayta ishlatiladi va unga **yangi** revision raqami beriladi: real klasterda revision 1 undan keyin 3 bo'ldi, revision 1 ro'yxatdan yo'qoldi. Bu muhim: tarixdagi raqam "o'sha deploy" emas, "oxirgi marta ishlatilgan template".

Qo'shimcha boshqaruv: `kubectl rollout pause` pod template'ga bir nechta o'zgartirishni bitta rollout bilan chiqarish uchun (resume'gacha yangi ReplicaSet yaratilmaydi). `Recreate` strategiyasi esa avval hamma eski pod'larni o'chiradi, keyin yangilarini yaratadi: tanaffus bor, lekin ikki versiya bir vaqtda ishlamaydi (masalan, bitta yagona yozuvchi bo'lishi kerak bo'lgan hollarda).

Rollout davomida `replicas` o'zgartirilsa (`kubectl scale` yoki HPA), Deployment qo'shimcha pod'larni mavjud ReplicaSet'lar orasida ularning ulushiga mutanosib taqsimlaydi (proportional scaling).

## Misol: laboratoriya va real klaster

Birinchi blok bir xil rollout'ni (4 replika, readiness probe 1 soniyada, yangi versiya 6 soniyada ishga tushadi) turli juftliklar bilan o'tkazadi. Ustunlar: rollout davomiyligi, rollout paytida eng kam Ready pod va eng ko'p jami pod. Oxirgi ikki ustun chegaralar bilan solishtiriladi: kutilgan `replicas - maxUnavailable` va `replicas + maxSurge`.

```ops run
const DEP = (s: string) => `apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 4
  selector: { matchLabels: { app: web } }
  strategy: ${s}
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
      - name: web
        image: web:v1
        readinessProbe: { httpGet: { path: /, port: 8080 }, periodSeconds: 1 }`;
function trial(label: string, strategy: string, minWant: number, maxWant: number) {
  const c = new ops.k8s.Cluster({ seed: 3, nodes: [{ name: "n1" }, { name: "n2" }] });
  c.app("web:v1", { startup: 2 }).app("web:v2", { startup: 6 });
  c.apply(DEP(strategy));
  c.run(30);
  const t0 = c.now;
  c.setImage("web", "web", "web:v2");
  c.run(2);
  c.runUntil((x) => {
    const d = x.get("Deployment", "web").status;
    return d.updatedReplicas === 4 && d.availableReplicas === 4 && d.replicas === 4 && x.pods({ selector: "app=web" }).length === 4;
  }, { timeout: 200 });
  const snaps = c.history.filter((h) => h.t >= t0).map((h) => h.pods.filter((p) => p[0].startsWith("default/web")));
  return {
    strategiya: label,
    "davomiylik, s": c.now - t0,
    "eng kam Ready": Math.min(...snaps.map((s) => s.filter((p) => p[2]).length)),
    "kutilgan min": minWant,
    "eng ko'p pod": Math.max(...snaps.map((s) => s.length)),
    "kutilgan max": maxWant,
  };
}
ops.table([
  trial("surge 1, unavailable 0", "{ rollingUpdate: { maxSurge: 1, maxUnavailable: 0 } }", 4, 5),
  trial("surge 0, unavailable 1", "{ rollingUpdate: { maxSurge: 0, maxUnavailable: 1 } }", 3, 4),
  trial("surge 2, unavailable 1", "{ rollingUpdate: { maxSurge: 2, maxUnavailable: 1 } }", 3, 6),
  trial("surge 100%, unavailable 0", "{ rollingUpdate: { maxSurge: 100%, maxUnavailable: 0 } }", 4, 8),
  trial("Recreate", "{ type: Recreate }", 0, 4),
]);
```

```text
 strategiya                | davomiylik, s | eng kam Ready | kutilgan min | eng ko'p pod | kutilgan max
---------------------------+---------------+---------------+--------------+--------------+--------------
 surge 1, unavailable 0    | 50            | 4             | 4            | 5            | 5
 surge 0, unavailable 1    | 49            | 3             | 3            | 4            | 4
 surge 2, unavailable 1    | 24            | 3             | 3            | 6            | 6
 surge 100%, unavailable 0 | 17            | 4             | 4            | 8            | 8
 Recreate                  | 17            | 0             | 0            | 4            | 4
```

Natija formulalar bilan mos. `surge 1, unavailable 0` rollout davomida hech qachon to'rtdan kam Ready pod qoldirmaydi, lekin eng sekin (50 soniya): har yangi pod'ni 6 soniya kutib, keyin keyingisiga o'tadi. `surge 0, unavailable 1` shu tezlikda, lekin bitta pod kam ishlaydi va qo'shimcha joy kerak emas. `surge 2, unavailable 1` ikki baravar tez, `100%` ikki baravar resurs bilan eng tez. `Recreate` ham tez, lekin 0 Ready pod'li oraliq bor: servis to'liq to'xtaydi. Davomiylik modelning o'lchovi: haqiqiy rollout'da pull va probe vaqtlari boshqacha bo'ladi, lekin tartib (kam surge sekinroq) saqlanadi.

Eslatma: bu laboratoriyada `25%` default bilan o'tkazilgan sinov jadvalga kiritilmagan. Modelda `maxSurge` ham, `maxUnavailable` ham noldan katta bo'lgan ba'zi juftliklarda (masalan, 25% va 25%) available pod'lar `replicas - maxUnavailable` dan pastga tushib ketdi. Bu modelning kamchiligi: real manba kodi `maxScaledDown` hisobi bilan bunga yo'l qo'ymaydi. Shu sababli default'ning xatti-harakati quyida real klasterda ko'rsatilgan.

Ikkinchi blok `minReadySeconds` ning vazifasini ko'rsatadi. Yangi versiya (`web:v2`) ishga tushadi, Ready bo'ladi va 4 soniyadan keyin qulaydi: readiness probe bir lahza o'tadi, keyin konteyner o'ladi. Birinchi Deployment'da `minReadySeconds` yo'q, ikkinchisida 10.

```ops run
function trial(minReady: number) {
  const c = new ops.k8s.Cluster({ seed: 3, nodes: [{ name: "n1" }, { name: "n2" }] });
  c.app("web:v1", { startup: 2 }).app("web:v2", { startup: 2, crashAfter: 4 });
  c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 4
  minReadySeconds: ${minReady}
  selector: { matchLabels: { app: web } }
  strategy: { rollingUpdate: { maxSurge: 1, maxUnavailable: 0 } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
      - name: web
        image: web:v1
        readinessProbe: { httpGet: { path: /, port: 8080 }, periodSeconds: 1 }`);
  c.run(20);
  c.setImage("web", "web", "web:v2");
  c.run(100);
  const d = c.get("Deployment", "web");
  const rs = c.get("ReplicaSet").map((r: any) => `${r.metadata.labels["pod-template-hash"].slice(0, 4)}=${r.spec.replicas}`).join(" ");
  return { minReadySeconds: minReady, "ReplicaSet replikalari": rs, "yangi pod'lar": d.status.updatedReplicas, available: d.status.availableReplicas ?? 0 };
}
ops.table([trial(0), trial(10)]);
```

```text
 minReadySeconds | ReplicaSet replikalari | yangi pod'lar | available
-----------------+------------------------+---------------+-----------
 0               | 549c=3 6767=2          | 2             | 3
 10              | 549c=4 6767=1          | 1             | 4
```

`minReadySeconds: 0` bilan har safar yangi pod bir soniya Ready bo'ladi, Deployment buni "taraqqiyot" deb eski pod'ni o'chiradi, yangi pod esa qulaydi: yuz soniyadan keyin eski ReplicaSet'dan faqat 3 pod, yangisida 2 ta qulayotgan pod qoldi (available 3). `minReadySeconds: 10` bilan yangi pod hech qachon "available" bo'lmaydi, shuning uchun eski ReplicaSet'dan birorta pod ham o'chmadi: 4 ta eski pod xizmatda, yangi ReplicaSet'da bitta (surge) pod. Bu mexanizmning narxi: har sog'lom rollout har qadamda 10 soniya sekinlashadi (4 replikada 40 soniya).

Uchinchi blok yangi versiya hech qachon tayyor bo'lmagan holat: readiness endpoint muvaffaqiyatsiz (`ready: false`). Trafik ostida rollout'ni boshlaymiz, keyin `ProgressDeadlineExceeded` va `rollout undo`.

```ops run
const c = new ops.k8s.Cluster({ seed: 3, nodes: [{ name: "n1" }, { name: "n2" }] });
c.app("web:v1", { startup: 2 }).app("web:v2", { startup: 2, ready: false });
c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 4
  progressDeadlineSeconds: 60
  selector: { matchLabels: { app: web } }
  strategy: { rollingUpdate: { maxSurge: 1, maxUnavailable: 0 } }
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
c.traffic({ service: "web", rps: 40 });
c.setImage("web", "web", "web:v2");
c.run(90);
c.kubectl("get rs");
c.kubectl("rollout status deployment/web --timeout=1s");
console.log(c.get("Deployment", "web").status.conditions.map((x: any) => `${x.type}=${x.status} ${x.reason}`).join("; "));
console.log("trafik xatolari:", c.metrics.traffic.reduce((a, r) => a + r.errors, 0).toFixed(1));
c.kubectl("rollout undo deployment/web");
c.run(5);
c.kubectl("rollout history deployment/web");
c.kubectl("get rs");
```

```text
NAME             DESIRED   CURRENT   READY   AGE
web-7cc4d8474b   1         1         0       90s
web-d857cdd57    4         4         4       110s
error: deployment "web" exceeded its progress deadline
Available=True MinimumReplicasAvailable; Progressing=False ProgressDeadlineExceeded
trafik xatolari: 0.0
deployment.apps/web rolled back
deployment.apps/web 
REVISION  CHANGE-CAUSE
2         <none>
3         <none>

NAME             DESIRED   CURRENT   READY   AGE
web-7cc4d8474b   0         0         0       95s
web-d857cdd57    4         4         4       115s
```

To'qson soniya davomida yangi ReplicaSet'da bitta pod Ready bo'lmagani uchun eski to'rt pod joyida qoldi va trafikda xato yo'q (`maxUnavailable: 0` mavjudlikni saqlaydi). 60 soniyadan keyin `Progressing=False ProgressDeadlineExceeded`, `rollout status` esa xato bilan chiqadi, lekin Deployment hech narsani o'zi qaytarmaydi. `rollout undo` eski template'ni qaytardi: eski ReplicaSet qayta ishlatildi va revision 3 oldi (`1` o'rniga), yaroqsiz ReplicaSet revision 2 bilan tarixda qoldi.

### Real klaster

Endi xuddi shu narsa k3s'da (Kubernetes 1.37.3, namespace `l53`): 4 replikali `web` (nginx, readiness probe), `progressDeadlineSeconds: 30` va **default** strategiya. Rollout nginx image'ining mavjud bo'lmagan tag'iga yo'naltiriladi:

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
kubectl -n l53 get deploy web -o jsonpath='{.spec.strategy}'
kubectl -n l53 set image deploy/web web=nginx:no-such-tag
sleep 12
kubectl -n l53 get deploy,rs,pods
```

```text
{"rollingUpdate":{"maxSurge":"25%","maxUnavailable":"25%"},"type":"RollingUpdate"}
deployment.apps/web image updated
NAME                  READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/web   3/4     2            3           21s

NAME                             DESIRED   CURRENT   READY   AGE
replicaset.apps/web-66c8579fdf   2         2         0       12s
replicaset.apps/web-694dff995c   3         3         3       21s

NAME                       READY   STATUS         RESTARTS   AGE
pod/web-66c8579fdf-br92c   0/1     ErrImagePull   0          12s
pod/web-66c8579fdf-mrzgp   0/1     ErrImagePull   0          12s
pod/web-694dff995c-cm6qv   1/1     Running        0          21s
pod/web-694dff995c-wzfg4   1/1     Running        0          21s
pod/web-694dff995c-zxl5q   1/1     Running        0          21s
```

Bu yuqoridagi formulaning to'g'ridan-to'g'ri natijasi. 4 replika: `maxSurge = 1`, `maxUnavailable = 1`, `minAvailable = 3`, `maxTotal = 5`. Yangi ReplicaSet'da 2 pod bor (1 ta surge va 1 ta eskisidan bo'shagan joy), eskisida 3. Yangi pod'lar `ErrImagePull` holatida, Ready bo'lmaydi, shuning uchun `maxScaledDown = 5 - 3 - 2 = 0`: eski pod'lar keyingi kamaytirilmaydi. Uchta sog'lom pod xizmat qilayapti. Keyin deadline:

```bash
kubectl -n l53 rollout status deploy/web --timeout=2s
kubectl -n l53 get deploy web -o jsonpath='{range .status.conditions[*]}{.type}={.status} {.reason}{"\n"}{end}'
```

```text
error: deployment "web" exceeded its progress deadline
Available=True MinimumReplicasAvailable
Progressing=False ProgressDeadlineExceeded
```

`Available=True`: servis ishlayapti, `Progressing=False`: rollout oldinga ketmayapti. Endi tarix va rollback (`change-cause` annotation'lari qo'lda qo'yilgan):

```bash
kubectl -n l53 rollout history deploy/web
kubectl -n l53 rollout undo deploy/web
kubectl -n l53 rollout history deploy/web
kubectl -n l53 get rs
```

```text
deployment.apps/web 
REVISION  CHANGE-CAUSE
1         nginx 1.27 bilan birinchi deploy
2         nginx:no-such-tag (xato tag)

deployment.apps/web rolled back
deployment.apps/web 
REVISION  CHANGE-CAUSE
2         nginx:no-such-tag (xato tag)
3         nginx 1.27 bilan birinchi deploy

NAME             DESIRED   CURRENT   READY   AGE
web-66c8579fdf   0         0         0       47s
web-694dff995c   4         4         4       56s
```

Revision 1 yo'qoldi, uning o'rniga 3 paydo bo'ldi: eski ReplicaSet `web-694dff995c` qayta ishlatildi. `kubectl` bunda ogohlantirish ham beradi: `apply` bilan boshqariladigan resursni `undo` qilsangiz, `last-applied-configuration` annotation'i yangilanmaydi, keyingi `apply` kutilmagan natija berishi mumkin. Shu sababli GitOps'da rollback manifestni git'da qaytarish bilan bajariladi (80-dars), `undo` esa avariya vositasi.

### Mashq: maxSurge va maxUnavailable

Rolling update'ning birinchi qadami: foiz va mutlaq qiymatlardan chegaralarni hisoblash. Starter ikkalasini ham oddiy yaxlitlaydi va ikkalasi nol bo'lgan holatni bilmaydi.

```ops run
type Fence = number | string; // 2 yoki "25%"

function fenceposts(replicas: number, maxSurge: Fence, maxUnavailable: Fence) {
  // TODO: maxSurge yuqoriga, maxUnavailable pastga yaxlitlanadi; ikkalasi 0 bo'lsa unavailable = 1
  const val = (v: Fence) => (typeof v === "string" ? Math.round((parseFloat(v) / 100) * replicas) : v);
  const surge = val(maxSurge);
  const unavailable = val(maxUnavailable);
  return { surge, unavailable, maxTotal: replicas + surge, minAvailable: replicas - unavailable };
}

console.log(JSON.stringify(fenceposts(4, "25%", "25%")));
console.log(JSON.stringify(fenceposts(10, "25%", "25%")));
console.log(JSON.stringify(fenceposts(3, 0, "25%")));
```

```ops test
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
check("4 replika, 25% va 25%: surge 1, unavailable 1", () => same(fenceposts(4, "25%", "25%"), { surge: 1, unavailable: 1, maxTotal: 5, minAvailable: 3 }));
check("10 replika, 25% va 25%: surge yuqoriga (3), unavailable pastga (2)", () => same(fenceposts(10, "25%", "25%"), { surge: 3, unavailable: 2, maxTotal: 13, minAvailable: 8 }));
check("3 replika, 25% va 25%: surge 1, unavailable 0", () => same(fenceposts(3, "25%", "25%"), { surge: 1, unavailable: 0, maxTotal: 4, minAvailable: 3 }));
check("ikkalasi 0 bo'lsa unavailable 1 ga ko'tariladi", () => same(fenceposts(3, 0, "25%"), { surge: 0, unavailable: 1, maxTotal: 3, minAvailable: 2 }));
check("mutlaq sonlar yaxlitlanmaydi", () => same(fenceposts(6, 2, 1), { surge: 2, unavailable: 1, maxTotal: 8, minAvailable: 5 }));
check("100% surge replikani ikki baravar qiladi", () => same(fenceposts(5, "100%", 0), { surge: 5, unavailable: 0, maxTotal: 10, minAvailable: 5 }));
```

## Qachon qo'llamaslik kerak

- **`maxUnavailable: 0` bilan `maxSurge: 0` bermang.** API buni rad etadi: qadam qo'yishga joy yo'q. `maxUnavailable: 0` qo'yilsa, `maxSurge` noldan katta bo'lishi shart va klasterda surge pod uchun sig'im (CPU, xotira, pod limiti) bo'lishi kerak. Sig'im bo'lmasa surge pod `Pending` bo'lib qoladi va rollout turib qoladi (scheduler, 57-dars).
- **Default `25%` hamma servis uchun mos emas.** Ikki replikali servisda `ceil(0.5) = 1` surge va `floor(0.5) = 0` unavailable: bu yaxshi. Yuz replikali servisda esa 25 pod bir vaqtda yangilanadi: yangi versiya xato bersa, 25 pod ta'sirlanadi. Katta servisda `maxUnavailable` ni kamaytirish yoki kanareyka (progressive delivery, 82-dars) kerak.
- **Rolling update ikki versiyani bir vaqtda ishlatadi.** Eski va yangi kod bir bazaga yozadi, bir navbatdan o'qiydi. Migratsiya mos kelmasa (ustun o'chirildi), rolling update xavfli: ikki bosqichli migratsiya (expand va contract) kerak. Yagona versiya talab qilinsa, `Recreate` va tanaffus.
- **`rollout undo` tartibga solingan jarayon emas.** U faqat template'ni qaytaradi. Ma'lumotlar bazasi migratsiyasi, ConfigMap yoki `replicas` qaytmaydi. GitOps'da git commit'ni qaytarish toza yo'l.
- **`progressDeadlineSeconds` avtomatik rollback emas.** Belgi qo'yadi, xolos. Avtomatik qaror Argo Rollouts, Flagger kabi vositalar yoki CI'dagi `rollout status` tekshiruvi orqali (82-dars).
- **`minReadySeconds`ni juda katta qilmang.** Har bir to'lqin kamida shu vaqtga uzayadi. 100 replika, `maxSurge: 10%` (10 pod) va 30 soniya bo'lsa, 10 ta to'lqin rollout'ga 5 daqiqa qo'shadi.

## Production'da

- Rollout holatini `kubectl rollout status deployment/<nom> --timeout=5m` bilan kuting: u deadline o'tsa yoki vaqt tugasa noldan farqli kod bilan chiqadi, CI'da shu bilan deploy muvaffaqiyatini aniqlang.
- Yarim qolgan rollout'ni o'qing: `kubectl get rs` (qaysi ReplicaSet'da nechta pod), `kubectl get pods -l app=<nom>` (yangi pod'lar holati: `ImagePullBackOff`, `CrashLoopBackOff`, `Running 0/1`), `kubectl describe deploy` (`Conditions` va hodisalar). 0/1 Running holati odatda readiness probe (54-dars).
- `minReadySeconds` ni servisning "qulashga ulgurish" vaqtiga qarab qo'ying: ko'p ilova ishga tushgach 5-15 soniyada yiqiladi (xotira, konfiguratsiya, ulanish xatosi).
- `maxUnavailable: 0` va `maxSurge: 1` yoki foiz ishlatsangiz, klasterda surge sig'imi borligiga ishonch hosil qiling (`kubectl describe node`, `Allocated resources`).
- `revisionHistoryLimit` ni rollback talab qiladigan chuqurlikka mos qo'ying. Rollout oldidan `kubernetes.io/change-cause` annotation'ini (commit SHA, PR) yozing: `rollout history` aks holda `<none>` ko'rsatadi.
- Rollout paytida 502 yoki ulanish xatolari ko'rinsa, sabab odatda probe emas, pod'ni o'chirish tartibi: 55-dars.
- Pause: bir nechta o'zgartirishni (image va env) bitta rollout bilan chiqarish uchun `kubectl rollout pause`, keyin `resume`.

## Xulosa

- Rolling update ikki chegara bilan ishlaydi: jami pod'lar `replicas + maxSurge` dan oshmaydi, available pod'lar `replicas - maxUnavailable` dan kam bo'lmaydi. `maxSurge` yuqoriga, `maxUnavailable` pastga yaxlitlanadi, ikkalasi nol bo'lib qolsa unavailable 1 ga ko'tariladi.
- Har sync'da avval yangi ReplicaSet oshiriladi, so'ng eskisi kamaytiriladi. Kamaytirish `maxScaledDown = allPods - minAvailable - yangiRSUnavailable` bilan cheklangan: tayyor bo'lmagan yangi pod'lar eskisini o'chirishga yo'l bermaydi.
- Rollout "available" pod'lar bo'yicha ketadi. `minReadySeconds` Ready'dan keyingi kutishni qo'shib, bir lahza Ready bo'lib qulaydigan versiyani to'xtatadi.
- `progressDeadlineSeconds` (default 600) taraqqiyotsizlikni `Progressing=False ProgressDeadlineExceeded` bilan belgilaydi, lekin rollback qilmaydi.
- `rollout undo` faqat template'ni qaytaradi, eski ReplicaSet'ni qayta ishlatadi va unga yangi revision raqamini beradi. Tarix `revisionHistoryLimit` (default 10) bilan cheklangan.
- Rolling update ikki versiyani bir vaqtda ishlatadi: migratsiya va API mosligini oldindan tekshiring, aks holda `Recreate` yoki progressive delivery.
