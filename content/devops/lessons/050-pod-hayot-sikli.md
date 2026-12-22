---
n: 50
slug: pod-hayot-sikli
title: "Pod hayot sikli: phase, conditions, restartPolicy va CrashLoopBackOff"
summary: "`kubectl get pods` ustunidagi STATUS pod'ning phase'i emas: phase beshta qiymatli qo'pol xulosa (Pending, Running, Succeeded, Failed, Unknown), STATUS esa konteyner holatlari va sabablardan (Init:0/1, ContainerCreating, ErrImagePull, Error, CrashLoopBackOff, Completed) yig'iladi. Pod conditions (PodScheduled, Initialized, ContainersReady, Ready), konteyner holatlari (Waiting, Running, Terminated, `lastState`, exit code), `restartPolicy` (Always, OnFailure, Never) har birining natijasi jadvalda, CrashLoopBackOff'da kutish 10 soniyadan 300 soniyagacha ikki baravar oshadi va 10 daqiqalik barqaror ishlashdan keyin nolga tushadi. Real k3s klasterida uzoq muddatli o'lchov, laboratoriya modelida shu tartib va mashqda restart vaqtlari hisoblanadi."
duration: 55
sources:
  - id: k8s-pod-lifecycle
    note: "Pod phase'lari va conditions, konteyner holatlari, restartPolicy jadvali, CrashLoopBackOff va backoff, 10 daqiqada reset, `ReduceDefaultCrashLoopBackOffDecay` va `KubeletCrashLoopBackOffMax`"
  - id: k8s-pods
    note: "Pod'ning o'lmas emasligi: pod yaratiladi, node'ga biriktiriladi va almashtiriladi"
quiz:
  - q: "`kubectl get pod worker` STATUS ustunida `CrashLoopBackOff` ko'rsatyapti. Pod'ning `status.phase` qiymati qanday bo'ladi?"
    options:
      - "`Failed`, chunki konteyner qulagan va pod hozir ishlamayapti"
      - "`CrashLoopBackOff`, chunki STATUS ustuni pod phase'ini ko'rsatadi"
      - "`Running`, `CrashLoopBackOff` esa `waiting.reason` qiymati"
      - "`Pending`, chunki konteyner hozir `waiting` holatida turibdi"
    answer: 2
    explain: "Phase besh qiymatdan biri va u ataylab qo'pol xulosa. `CrashLoopBackOff`, `ErrImagePull`, `Init:0/1` kabi so'zlar phase emas, konteyner holatidagi sabablar va kubectl ularni STATUS'da yig'adi. Real klasterda `crash` pod'i 8 marta restart bo'lib ham phase `Running` edi."
  - q: "Pod `restartPolicy: Always` bilan, konteyner `exit 0` bilan tugadi. Nima bo'ladi?"
    options:
      - "Konteyner backoff bilan qayta ishga tushadi, phase esa `Running` qoladi"
      - "Pod `Succeeded` fazasiga o'tadi, chunki konteyner 0 kodi bilan muvaffaqiyatli tugagan"
      - "Pod o'chiriladi va uning o'rniga controller darhol yangi pod yaratib qo'yadi"
      - "Konteyner qayta ishga tushmaydi, chunki `Always` faqat xatoda ishlaydi"
    answer: 0
    explain: "`Always` konteyner har qanday tugaganda qayta ishga tushiradi. Shu sababli Deployment pod'lari faqat `Always` ruxsat etadi, batch ish uchun Job (`OnFailure` yoki `Never`). Modelda `Always` + exit 0 jadvalda STATUS `Completed` ko'rinadi, lekin phase `Running` va restartlar o'sib boradi."
  - q: "Job pod'i `restartPolicy: Never` bilan, konteyner `exit 3` qaytardi. Pod'ning phase'i va konteyner holati qanday bo'ladi?"
    options:
      - "`Running`; konteyner `waiting` holatida, kubelet uni qayta urinadi"
      - "`Succeeded`; konteyner `terminated` (`reason: Completed`, `exitCode: 3`) holatida"
      - "`Pending`; konteyner `waiting` holatida, Job yangi urinishni kutadi"
      - "`Failed`; konteyner `terminated` holatida (`reason: Error`, `exitCode: 3`)"
    answer: 3
    explain: "Real klasterda `failed` pod'i `Failed` fazasida, `Error exit=3` bilan qoldi, restart soni 0. `OnFailure`da esa xuddi shu chiqish kodi restartga olib keladi (real `onfail` pod'i 3 marta restart bo'ldi va phase `Running`)."
  - q: "Pod `ErrImagePull` ko'rsatyapti, `READY 0/1`. Phase qanday va nega?"
    options:
      - "`Failed`: image topilmadi, demak pod muvaffaqiyatsiz tugagan"
      - "`Pending`: konteyner image'i olinmagani uchun hali ishga tushmagan"
      - "`Running`: pod node'ga biriktirilgan, phase shuni bildiradi"
      - "`Unknown`: kubelet image holatini API serverga yetkaza olmayapti"
    answer: 1
    explain: "Pending: pod qabul qilingan, lekin bir yoki bir nechta konteyner hali tayyor emas (jadvalga biriktirilishi va image olish vaqti shunga kiradi). Real klasterda `ghost` pod'i shu holatda turdi. Sababni `kubectl describe pod` Events bo'limidan va `containerStatuses[].state.waiting.message`dan o'qiladi."
  - q: "Konteyner 11 daqiqa barqaror ishladi, keyin qulab tushdi (oldin 6 marta tez-tez qulagan edi). Kubelet qayta ishga tushirish kechikishini qanday tanlaydi?"
    options:
      - "300 soniya kutadi: bir marta o'sgan backoff pod umrida kamaymaydi"
      - "Kechikish yana ikki baravar ortadi va 600 soniyadan keyin ham o'sishda davom etadi"
      - "10 daqiqa muammosiz ishlagani uchun backoff hisobi qaytadan noldan boshlanadi"
      - "Kubelet restart'ni to'xtatib, pod'ni o'chiradi: 6 marta qulash limitdan oshgan"
    answer: 2
    explain: "Backoff taymeri 10 daqiqalik muammosiz ishlashdan keyin reset qilinadi. Bu to'planib qolgan 300 soniyalik kutish uzoq ishlagan, keyin bir marta qulagan konteynerga yopishib qolmasligi uchun. Maksimum 300 soniya, lekin u doim emas."
  - q: "Pod `Pending`, `PodScheduled=False`, sababi `Unschedulable`, xabar: `0/1 nodes are available: 1 Insufficient cpu`. Qaysi gap to'g'ri?"
    options:
      - "Pod'ning CPU request'i node'dagi bo'sh joydan katta, joy topilmadi"
      - "Kubelet node'da CPU yetmagani uchun konteynerni ishga tushira olmayapti"
      - "Konteyner ishga tushgach CPU limit'iga urildi va shu sabab to'xtatib turildi"
      - "Image juda katta: node'ning CPU'si band bo'lgani uchun pull uzoq davom etyapti"
    answer: 0
    explain: "`PodScheduled` condition'i scheduler natijasini beradi. `False` va `Unschedulable` bo'lsa pod node'ga biriktirilmagan, kubelet hali ishtirok etmagan. CPU request'ni kamaytirish yoki node qo'shish kerak (57-dars). Limit va pull boshqa bosqichlarga tegishli."
  - q: "Konteyner har 2 soniyada qulaydi. Real klasterda ketma-ket ishga tushishlar orasidagi vaqt 1, 14, 28, 59, 90, 170 soniya bo'ldi. Nominal backoff (10, 20, 40, 80, 160) bilan taqqoslab nima deyish mumkin?"
    options:
      - "Backoff buzilgan: kubelet oraliqlarni aniq 10, 20, 40, 80, 160 soniya qilishi shart"
      - "Hujjat xato: real kechikish har safar oldingisidan uch baravar o'sib boradi"
      - "Restart nominal vaqtdan keyingi pod sync'ida bo'ladi, shuning uchun biroz kechroq"
      - "Har konteyner o'ziga tasodifiy backoff tanlaydi, nominal qiymat rol o'ynamaydi"
    answer: 2
    explain: "Birinchi restart darhol (1 s), keyingilari 10, 20, 40, 80, 160 soniya nominal bilan. Kubelet manba kodida sync xatosidan keyin pod worker 10 soniya va 0.5 jitter bilan navbatga qaytadi, shuning uchun restart nominal vaqtdan keyingi birinchi sync'da bo'ladi. Oraliqlar 4 dan 19 soniyagacha nominaldan katta chiqdi."
task:
  title: "CrashLoopBackOff: restart vaqtlarini hisoblash"
  prompt: |
    `starts(runs)` funksiyasini yozing. `runs` - konteynerning har urinishda qulashdan oldin ishlagan soniyalari. Qaytadigan massiv har urinishning boshlanish vaqti (birinchi urinish `t = 0` da).

    Qoidalar (hujjat va o'lchovlar bo'yicha):
    - Ketma-ket qulashlar sanaladi: `n` - hozirgi qulash shu seriyadagi nechanchi qulash. Birinchi qulashdan keyin restart darhol (kechikish 0).
    - `n >= 2` bo'lsa kechikish `min(10 * 2^(n-2), 300)` soniya: 10, 20, 40, 80, 160, 300, 300, ...
    - Konteyner qulashdan oldin kamida 600 soniya ishlagan bo'lsa, backoff taymeri nolga tushadi: bu qulash yangi seriyaning birinchisi (`n = 1`).
    - Keyingi urinish boshlanishi = joriy boshlanish + `runs[i]` + kechikish.

    Starter doim 10 soniya kutadi. Testlar qisqa qulashlar ketma-ketligini, 300 soniyalik chegarani va reset'ni tekshiradi.
  lang: ts
  starter: |
    // runs[i] - i-urinish qulashdan oldin necha soniya ishladi
    function starts(runs: number[]): number[] {
      const out = [0];
      let t = 0;
      for (const run of runs) {
        // TODO: seriyadagi n bo'yicha kechikish, 10 daqiqada reset
        const delay = 10;
        t += run + delay;
        out.push(t);
      }
      return out;
    }

    console.log(starts([2, 2, 2, 2, 2, 2, 2]).join(", "));
  solution: |
    // runs[i] - i-urinish qulashdan oldin necha soniya ishladi
    function starts(runs: number[]): number[] {
      const out = [0];
      let t = 0;
      let n = 0; // seriyadagi ketma-ket qulashlar soni
      for (const run of runs) {
        n = run >= 600 ? 1 : n + 1;
        const delay = n === 1 ? 0 : Math.min(10 * 2 ** (n - 2), 300);
        t += run + delay;
        out.push(t);
      }
      return out;
    }

    console.log(starts([2, 2, 2, 2, 2, 2, 2]).join(", "));
  solutionNotes: |
    - Seriya sanagichi `n` kerak: kechikish qulashlarning umumiy soniga emas, ketma-ket qisqa qulashlar soniga bog'liq. 600 soniya ishlash `n`ni 1 ga qaytaradi (bu qulash seriyaning birinchisi), nolga emas, chunki qulash yuz berdi.
    - Birinchi restart darhol (kechikish 0), ikkinchisidan boshlab `10 * 2^(n-2)`: `n = 2` da 10, `n = 3` da 20. Yuqori chegara 300 soniya: `Math.min`.
    - Vaqt ketma-ket yig'iladi: yangi urinishning boshlanishi oldingisining boshlanishi + ishlagan vaqt + kechikish.
    - Bu nominal kechikishlar. Real kubelet restartni nominaldan keyingi pod sync'iga yaxlitlaydi, shuning uchun real oraliqlar bir necha soniya katta bo'ladi.
  checklist:
    - "Birinchi qulashdan keyin restart darhol"
    - "Kechikish 10 soniyadan boshlanib ikki baravar oshadi"
    - "300 soniyadan oshmaydi"
    - "600 soniya ishlash seriyani nolga tushiradi"
---

## Muammo

Dushanba ertalab `worker` Deployment'ining bitta pod'i `kubectl get pods`da shunday ko'rinadi: `0/1   CrashLoopBackOff   14   2h`. Navbat o'qilmayapti, lekin Deployment "3 ta replika bor" deb turibdi. Dasturchi savol beradi: "pod Running'mi yoki Failed'mi? Nega `kubectl get pod` bir narsani, `describe` boshqasini aytadi? Nega 14 marta restart bo'ldi, lekin hech qaysi restart tezda bo'lmadi? Konteyner qulashini tuzatdim, lekin pod yana 5 daqiqa qulagan holda turibdi."

Boshqa kuni pod `Pending`: u 5 daqiqa image tortadimi, scheduler uni joylay olmayaptimi yoki init konteyner qotib qolganmi, `STATUS` ustuni aytmaydi. Uchinchi kuni migratsiya Job'ining pod'i `Error` ko'rsatadi, lekin Job qayta urinmayapti. Bularning hammasini bitta mexanizm tushuntiradi: pod hayot sikli. U ikki darajada ishlaydi: pod darajasida (`phase` va `conditions`) va konteyner darajasida (`state` va `restartPolicy`). Ularni ajratsangiz, `kubectl` chiqishidan muammo qaysi bosqichda ekanini bir qarashda aytasiz.

## Asosiy g'oya

### Phase: qo'pol xulosa

`status.phase` pod hayotining qisqa xulosasi. Hujjat uni holat mashinasi emas, yuqori darajali ko'rsatkich deb ataydi va beshta qiymatni belgilaydi:

| Phase | Ma'nosi |
|---|---|
| `Pending` | pod qabul qilingan, lekin konteynerlardan biri yoki bir nechtasi hali tayyor emas: scheduler kutish, image olish ham shunga kiradi |
| `Running` | pod node'ga biriktirilgan, hamma konteyner yaratilgan va kamida bittasi ishlayapti yoki ishga tushmoqda yoki qayta ishga tushmoqda |
| `Succeeded` | hamma konteyner muvaffaqiyatli tugagan va qayta ishga tushirilmaydi |
| `Failed` | hamma konteyner tugagan va kamida bittasi xato bilan; qayta ishga tushirilmaydi |
| `Unknown` | pod holatini olib bo'lmadi, odatda node bilan aloqa xatosi |

Pod'ning o'zi "o'lmas" emas: u yaratiladi, bir marta node'ga biriktiriladi va tugagach yoki node o'lgach controller yangisini yaratadi (49-dars). Bu holat o'tishlarini quyidagicha chizish mumkin:

```mermaid
stateDiagram-v2
    [*] --> Pending: pod yaratildi
    Pending --> Running: node'ga biriktirildi, kamida bitta konteyner ishlayapti
    Running --> Running: konteyner qulaydi va restartPolicy qayta ishga tushiradi
    Running --> Succeeded: hamma konteyner 0 bilan tugadi, restart yo'q
    Running --> Failed: konteyner xato bilan tugadi, restart yo'q
    Pending --> Failed: init xato va restartPolicy Never
    Running --> Unknown: node bilan aloqa yo'q
    Succeeded --> [*]
    Failed --> [*]
```

### Conditions: bosqichlar bo'yicha holat

Phase qo'pol bo'lgani uchun pod'da `status.conditions` bor: har biri `type`, `status` (`True`, `False`, `Unknown`), `reason`, `message` va `lastTransitionTime` maydonlari. Hujjat quyidagilarni sanaydi: `PodScheduled` (pod node'ga biriktirilgan), `PodReadyToStartContainers` (sandbox yaratilgan va tarmoq tayyor), `Initialized` (hamma init konteyner tugagan), `ContainersReady` (hamma konteyner tayyor), `Ready` (pod so'rovlarni qabul qila oladi, Service endpoint'lariga kiradi), shuningdek `DisruptionTarget` (pod uzilish sababli to'xtatiladi). Pod `Pending`mi yoki `Running`mi bilishdan ko'ra qaysi condition `False` ekanini bilish foydaliroq: `PodScheduled=False` scheduler muammosi (57-dars), `Initialized=False` init konteyner, `ContainersReady=False` esa probe yoki ishga tushish muammosi (54-dars).

### Konteyner holatlari

Har konteynerning `status.containerStatuses[]` yozuvida `state` bor va u uch holatdan biri:

- **Waiting**: konteyner hali ishlamayapti, `reason` sababni aytadi: `ContainerCreating`, `PodInitializing`, `ErrImagePull`, `ImagePullBackOff`, `CrashLoopBackOff`.
- **Running**: ishlayapti, `startedAt` bor.
- **Terminated**: tugagan; `reason` (`Completed`, `Error`, `OOMKilled`), `exitCode`, `startedAt`, `finishedAt`.

`lastState` oldingi tugagan holatni saqlaydi: `CrashLoopBackOff` paytida `state` `waiting`, lekin nega qulagani `lastState.terminated`da (exit kod va sabab). `restartCount` konteynerning qayta ishga tushishlar soni. `kubectl get pods`dagi STATUS ustuni shu maydonlardan yig'iladi: `Init:0/1`, `ContainerCreating`, `Error`, `Completed`, `CrashLoopBackOff`; pod o'chirilayotgan bo'lsa `Terminating`. Shuning uchun u phase bilan mos kelmaydi.

### restartPolicy

Pod `spec.restartPolicy` uchta qiymatga ega, default `Always`; u app konteynerlarga va oddiy init konteynerlarga tegishli (sidecar'lar o'zining konteyner darajasidagi `Always`ini ishlatadi, 49-dars). Hujjat jadvali:

| Chiqish | `Always` | `OnFailure` | `Never` |
|---|---|---|---|
| 0 | qayta ishga tushadi | tugaydi | tugaydi |
| nolga teng emas | qayta ishga tushadi | qayta ishga tushadi | tugaydi |

Deployment faqat `Always`ga ruxsat beradi, Job `OnFailure` yoki `Never` ishlatadi (60-dars). Muhim: restart faqat shu node'da, shu pod ichida yangi konteyner yaratadi. Pod'ning o'zi boshqa node'ga ko'chmaydi.

## Chuqurroq: CrashLoopBackOff

Konteyner qulaganda kubelet uni darhol qayta ishga tushiradi, lekin seriyali qulashlarda eksponensial kechikish qo'yadi. Hujjat: kechikish 10, 20, 40 soniya va hokazo, yuqori chegara 300 soniya (5 daqiqa); konteyner 10 daqiqa muammosiz ishlagach kubelet backoff taymerini nolga tushiradi. Kechikish davomida konteyner `Waiting` holatida `CrashLoopBackOff` sababi bilan turadi, `kubectl describe`da esa `Back-off restarting failed container` voqeasi ko'rinadi. Bu xato emas, kubelet'ning o'zini himoya qilishi: har soniyada qulayotgan konteyner node'ni image, log va cgroup yaratish bilan band qilmasin.

Kubelet manba kodida bu qiymatlar: boshlang'ich 10 soniya, yuqori chegara 300 soniya. Ikki feature gate ularni o'zgartiradi. `ReduceDefaultCrashLoopBackOffDecay` (1.33 dan alpha, default o'chiq) boshlang'ich kechikishni 1 soniyaga, chegarani 60 soniyaga tushiradi. `KubeletCrashLoopBackOffMax` har node'da kubelet sozlamasi `crashLoopBackOff.maxContainerRestartPeriod` bilan chegarani 1 dan 300 soniyagacha belgilashga imkon beradi. Default klasterda 10 va 300 amal qiladi.

Pod worker sync xatosidan keyin pod'ni navbatga 10 soniya va 0.5 jitter bilan (10 dan 15 soniyagacha) qaytaradi (kubelet manba kodi, `pod_workers.go`). Shuning uchun restart nominal kechikish tugagan zahoti emas, shundan keyingi birinchi sync'da bo'ladi: real oraliqlar nominaldan bir necha soniya katta chiqadi (quyida o'lchangan).

Yangi `ContainerRestartRules` feature gate'i har konteyner uchun alohida `restartPolicy` va chiqish kodiga qarab qoidalar beradi (va pod'ni joyida qayta ishga tushirish imkonini), lekin default xulq yuqoridagi pod darajasidagi `restartPolicy`.

Ketma-ket xatolar sabablari: tez-tez uchraydigan: noto'g'ri konfiguratsiya yoki yo'q secret (ilova ishga tushmaydi), baza yoki Redis'ga ulana olmaslik, xotira limitidan oshish (`OOMKilled`, exit kod 137, 56-dars), liveness probe noto'g'ri sozlangani (54-dars), image'dagi noto'g'ri `CMD`. Birinchi qadam doim `lastState.terminated.reason` va `exitCode`ni o'qish, keyin `kubectl logs --previous` bilan oldingi konteynerning loglarini ko'rish.

## Misol: hayot sikli

### Real klaster: phase va STATUS

Bu real k3s klasteri (Kubernetes 1.37, namespace `l50`). Besh pod, har biri boshqa holatda: `done` (`Never`, exit 0), `failed` (`Never`, exit 3), `onfail` (`OnFailure`, exit 3), `ghost` (mavjud bo'lmagan image tag'i) va `big` (64 CPU request).

```bash
cat <<'E' | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata: { name: done, namespace: l50 }
spec:
  restartPolicy: Never
  containers: [{ name: c, image: "busybox:1.37", command: ["sh","-c","echo ok"] }]
---
apiVersion: v1
kind: Pod
metadata: { name: failed, namespace: l50 }
spec:
  restartPolicy: Never
  containers: [{ name: c, image: "busybox:1.37", command: ["sh","-c","exit 3"] }]
---
apiVersion: v1
kind: Pod
metadata: { name: onfail, namespace: l50 }
spec:
  restartPolicy: OnFailure
  containers: [{ name: c, image: "busybox:1.37", command: ["sh","-c","exit 3"] }]
---
apiVersion: v1
kind: Pod
metadata: { name: ghost, namespace: l50 }
spec:
  containers: [{ name: c, image: "busybox:no-such-tag" }]
---
apiVersion: v1
kind: Pod
metadata: { name: big, namespace: l50 }
spec:
  containers: [{ name: c, image: "busybox:1.37", command: ["sleep","3600"], resources: { requests: { cpu: "64" } } }]
E
sleep 45
kubectl -n l50 get pods
kubectl -n l50 get pods -o custom-columns=NAME:.metadata.name,PHASE:.status.phase,RESTARTS:.status.containerStatuses[0].restartCount
```

```text
NAME     READY   STATUS         RESTARTS       AGE
big      0/1     Pending        0              57s
done     0/1     Completed      0              57s
failed   0/1     Error          0              57s
ghost    0/1     ErrImagePull   0              57s
onfail   0/1     Error          3 (43s ago)    57s
NAME     PHASE       RESTARTS
big      Pending     <none>
done     Succeeded   0
failed   Failed      0
ghost    Pending     0
onfail   Running     3
```

Birinchi jadval STATUS, ikkinchisi phase. `Completed` va `Error` STATUS'da boshqa so'zlar, phase'da esa `Succeeded` va `Failed`. `ghost` image olinmagani uchun `Pending`, `big` esa umuman biriktirilmagani uchun `Pending`: ikki xil sabab, bir xil phase, shuning uchun phase bilan yetmaydi. `onfail` pod'i xuddi shu exit 3 bilan `Running` va 3 marta restart bo'ldi, `failed` esa `Failed`ga tushib qoldi: farq `restartPolicy`da. Sababni conditions va konteyner holati beradi:

```bash
kubectl -n l50 get pod big -o jsonpath='{.status.conditions[0].type}={.status.conditions[0].status} {.status.conditions[0].reason}{"\n"}{.status.conditions[0].message}{"\n"}'
kubectl -n l50 get pod failed -o jsonpath='{.status.containerStatuses[0].state.terminated.reason}{" exit="}{.status.containerStatuses[0].state.terminated.exitCode}{"\n"}'
kubectl -n l50 get pod ghost -o jsonpath='{.status.containerStatuses[0].state.waiting.reason}{"\n"}'
```

```text
PodScheduled=False Unschedulable
0/1 nodes are available: 1 Insufficient cpu. preemption: 0/1 nodes are available: 1 Preemption is not helpful for scheduling.
Error exit=3
ErrImagePull
```

`big`: `PodScheduled=False` va xabar "Insufficient cpu": scheduler pod'ni joylay olmadi (57-dars), kubelet'ga hali topshirilmagan. `failed`: konteyner `Error` sababi va exit kod 3 bilan tugagan. `ghost`: konteyner `Waiting` holatida `ErrImagePull` sababi bilan (to'liq xabar `state.waiting.message`da).

### Real klaster: conditions vaqt bo'yicha

Pod'ga 8 soniyalik `initialDelaySeconds` bilan readiness probe qo'yamiz va conditions'ni ikki nuqtada o'qiymiz.

```bash
kubectl apply -f web.yaml   # nginx:alpine, readinessProbe httpGet / initialDelaySeconds: 8
sleep 4
kubectl -n l50 get pod web -o jsonpath='{.status.phase}{"\n"}{range .status.conditions[*]}{.type}={.status}{" "}{end}{"\n"}'
sleep 12
kubectl -n l50 get pod web -o jsonpath='{.status.phase}{"\n"}{range .status.conditions[*]}{.type}={.status}{" "}{end}{"\n"}'
```

```text
Running
PodReadyToStartContainers=True Initialized=True Ready=False ContainersReady=False PodScheduled=True 
Running
PodReadyToStartContainers=True Initialized=True Ready=True ContainersReady=True PodScheduled=True 
```

4-soniyada phase allaqachon `Running`, lekin `Ready=False` va `ContainersReady=False`: konteyner ishlayapti, lekin probe hali o'tmagan. 16-soniyada probe o'tdi va ikkala condition `True`. Phase `Running` ikkala holatda ham bir xil: shuning uchun trafikka tayyorlikni `Ready` condition'dan bilamiz, phase'dan emas. Service endpoint'lari `Ready` bo'yicha tuziladi (63-dars).

### Real klaster: CrashLoopBackOff vaqtlari

Endi backoff. Pod `exit 1` bilan darhol qulaydi. Har ishga tushish vaqtini `lastState.terminated.startedAt` dan olamiz: kubelet keyingi ishga tushishdan keyin oldingisining boshlanish vaqtini shu yerga yozadi. Shell sikli maydonni har yarim soniyada o'qib, o'zgarishlarni yozib boradi.

```bash
cat <<'E' | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata: { name: crash, namespace: l50 }
spec:
  containers:
  - name: worker
    image: busybox:1.37
    command: ["sh","-c","echo boot; echo fatal >&2; exit 1"]
E
last=""
for i in $(seq 1 1440); do
  s=$(kubectl -n l50 get pod crash -o jsonpath='{.status.containerStatuses[0].lastState.terminated.startedAt}')
  [ -n "$s" ] && [ "$s" != "$last" ] && { echo "$s"; last="$s"; }
  sleep 0.5
done
```

```text
2026-12-16T03:49:34Z
2026-12-16T03:49:35Z
2026-12-16T03:49:49Z
2026-12-16T03:50:17Z
2026-12-16T03:51:16Z
2026-12-16T03:52:46Z
2026-12-16T03:55:36Z
```

Har qator konteynerning navbatdagi ishga tushish vaqti. Ular orasidagi farq (soniya): 1, 14, 28, 59, 90, 170. Konteyner deyarli darhol tugagani uchun bu farq kechikishning o'ziga teng. Nominal tartib bilan solishtirsak:

| Restart | Nominal kechikish | O'lchangan oraliq |
|---|---|---|
| 1 | 0 | 1 |
| 2 | 10 | 14 |
| 3 | 20 | 28 |
| 4 | 40 | 59 |
| 5 | 80 | 90 |
| 6 | 160 | 170 |

Yettinchi restart 300 soniyalik chegara bilan bo'ldi. `kubectl get pod` uni shunday ko'rsatdi:

```bash
kubectl -n l50 get pod crash
kubectl -n l50 get pod crash -o jsonpath='{.status.containerStatuses[0].state.waiting.message}{"\n"}'
```

```text
NAME    READY   STATUS             RESTARTS      AGE
crash   0/1     CrashLoopBackOff   7 (63s ago)   12m
back-off 5m0s restarting failed container=worker pod=crash_l50(15edc664-576e-41ee-a9cb-c8b9dac978d7)
```

Bu restart 63 soniya oldin bo'lgan: u oldingisidan 321 soniya keyin (04:00:57 va 03:55:36, 300 soniyalik chegara va yaxlitlash). Tartib hujjatga mos: kechikish ikki baravar o'sadi va 300 soniyada to'xtaydi. O'lchangan oraliqlar nominaldan 4 dan 21 soniyagacha katta (yuqorida: birinchi restart darhol, 1 soniya). Sabab kubelet'ning pod sync davrida: restart nominal vaqt tugagan zahoti emas, undan keyingi birinchi sync'da bo'ladi, sync xatosidan keyin pod worker pod'ni 10 soniya va 50% jitter bilan qayta navbatga qo'yadi. Hujjat ham, manba kodi ham yaxlitlash qiymatini va'da qilmaydi, shuning uchun amalda "nominal va undan bir necha soniya ko'p" deb hisoblang. Waiting xabaridagi `back-off 5m0s` kubelet'ning hozirgi kechikish chegarasini ko'rsatadi.

### Laboratoriya: restartPolicy va backoff modelda

Klaster modelida avval `restartPolicy` va chiqish kodining olti kombinatsiyasini 60 model soniyasi davomida ko'ramiz.

```ops run
const rows: any[] = [];
for (const policy of ["Always", "OnFailure", "Never"]) for (const code of [0, 1]) {
  const c = new ops.k8s.Cluster({ seed: 5, nodes: [{ name: "node-1" }] });
  c.app(`job:v1`, { runFor: 1, exitCode: code, imageSize: 1e6 });
  c.apply(`apiVersion: v1
kind: Pod
metadata: { name: p }
spec:
  restartPolicy: ${policy}
  containers: [{ name: c, image: job:v1 }]`);
  c.run(60);
  const p = c.get("Pod", "p");
  const cs = p.status.containerStatuses[0];
  rows.push({ policy, exit: code, phase: p.status.phase, restarts: cs.restartCount, status: c.kubectl("get pod p", { quiet: true }).split("\n")[1].split(/\s+/)[2] });
}
ops.table(rows);
```

```text
 policy    | exit | phase     | restarts | status
-----------+------+-----------+----------+-----------
 Always    | 0    | Running   | 3        | Completed
 Always    | 1    | Running   | 3        | Error
 OnFailure | 0    | Succeeded | 0        | Completed
 OnFailure | 1    | Running   | 3        | Error
 Never     | 0    | Succeeded | 0        | Completed
 Never     | 1    | Failed    | 0        | Error
```

Jadval hujjatdagi restart jadvalini to'liq takrorlaydi. `Always` + exit 0 qiziq: konteyner muvaffaqiyatli tugagan, lekin qayta ishga tushyapti (3 marta 60 soniyada, backoff bilan), shuning uchun STATUS ustuni lahzalarda `Completed` ko'rsatadi, phase esa `Running`. `OnFailure` va `Never` uchun exit 0 `Succeeded`ga olib keladi. `Never` + exit 1 `Failed`ga tushadi va restart yo'q. Hamma restartlar 3 ta: qisqa tugash va backoff kechikishlari 60 soniyada shuncha restartga yetadi.

Endi CrashLoopBackOff'ning modeldagi tartibi: konteyner 2 soniyadan keyin qulaydi, 700 model soniyasi kuzatiladi.

```ops run
const c = new ops.k8s.Cluster({ seed: 4, nodes: [{ name: "node-1" }] });
c.app("crash:v1", { startup: 1, crashAfter: 2, exitCode: 1, imageSize: 1e6 });
c.apply(`apiVersion: v1
kind: Pod
metadata: { name: worker }
spec: { containers: [{ name: c, image: crash:v1 }] }`);
const starts: number[] = [];
c.api.watch("Pod", (_t: string, p: any) => { const s = p.status?.containerStatuses?.[0]; if (s?.state?.running && !starts.includes(c.now)) starts.push(c.now); });
let last = "";
const states: string[] = [];
for (let i = 0; i < 700; i++) {
  c.run(1);
  const row = c.kubectl("get pod worker", { quiet: true }).split("\n")[1].split(/\s+/).slice(1, 4).join(" ");
  const k = row.split(" ")[1];
  if (k !== last) { last = k; states.push(`${String(c.now).padStart(3)}s ${row}`); }
}
console.log(states.slice(0, 10).join("\n"));
console.log("start:", starts.join(", "));
console.log("kechikish:", starts.slice(1).map((t, i) => t - starts[i] - 2).join(", "));
const p = c.get("Pod", "worker").status.containerStatuses[0];
console.log(JSON.stringify({ reason: p.lastState.terminated.reason, exitCode: p.lastState.terminated.exitCode }), p.state.waiting?.reason);
console.log(p.state.waiting?.message.replace(/\(.*\)/, "(...)"));
```

```text
  1s 0/1 ContainerCreating 0
  2s 1/1 Running 0
  6s 0/1 Error 1
 16s 1/1 Running 2
 18s 0/1 Error 2
 38s 1/1 Running 3
 40s 0/1 Error 3
 80s 1/1 Running 4
 82s 0/1 Error 4
142s 0/1 CrashLoopBackOff 4
start: 1, 3, 15, 37, 79, 161, 323, 625
kechikish: 0, 10, 20, 40, 80, 160, 300
{"reason":"Error","exitCode":1} CrashLoopBackOff
back-off 5m0s restarting failed container=c pod=worker_default(...)
```

Model oraliqlari: birinchi restart darhol (0), keyin 10, 20, 40, 80, 160 va 300 soniya: hujjatdagi nominal tartib. Model kechikishni aniq nominal qiymatlarda beradi, real kubelet esa pod sync davriga yaxlitlaydi (yuqoridagi o'lchovlar). Yuqori chegara 300 soniya, xabarda `back-off 5m0s`. 142-soniyada STATUS `CrashLoopBackOff`ga o'tdi: kutish paytida konteyner `Waiting`, tugagan lahzada esa `Error` ko'rinadi.

### Mashq: restart vaqtlari

Starter har safar 10 soniya kutadi: u chegarani, birinchi restartning darhol bo'lishini va reset'ni bilmaydi.

```ops run
// runs[i] - i-urinish qulashdan oldin necha soniya ishladi
function starts(runs: number[]): number[] {
  const out = [0];
  let t = 0;
  for (const run of runs) {
    // TODO: seriyadagi n bo'yicha kechikish, 10 daqiqada reset
    const delay = 10;
    t += run + delay;
    out.push(t);
  }
  return out;
}

console.log(starts([2, 2, 2, 2, 2, 2, 2]).join(", "));
```

```ops test
check("birinchi restart darhol, ikkinchisi 10 soniyadan keyin", () => {
  const s = starts([2, 2, 2]);
  return s[1] === 2 && s[2] === 14 && s[3] === 36;
});
check("kechikishlar 10, 20, 40, 80, 160 (model bilan bir xil)", () => {
  const s = starts([2, 2, 2, 2, 2, 2]);
  const d = s.slice(1).map((t, i) => t - s[i] - 2);
  return [0, 10, 20, 40, 80].every((v, i) => d[i] === v) && d[5] === 160;
});
check("kechikish 300 soniyadan oshmaydi", () => {
  const s = starts(Array(10).fill(1));
  const d = s.slice(1).map((t, i) => t - s[i] - 1);
  return d.slice(6).every((v) => v === 300) && Math.max(...d) === 300;
});
check("600 soniya ishlagan konteyner seriyani nolga tushiradi", () => {
  const s = starts([2, 2, 2, 600, 2, 2]);
  // 4-urinish 600 s ishladi: restart darhol, keyingi qulash 10 s, undan keyingisi 20 s
  const gap = (i: number) => s[i + 1] - s[i];
  return gap(3) === 600 && gap(4) === 12 && gap(5) === 22;
});
check("599 soniya reset qilmaydi", () => {
  const s = starts([2, 2, 599, 2]);
  return s[3] - s[2] === 599 + 20;
});
check("bo'sh ro'yxat faqat birinchi urinish", () => starts([]).length === 1 && starts([])[0] === 0);
```

## Qachon qo'llamaslik kerak

- **Phase'ga tayanib monitoring qurmang.** `phase == Running` pod ishlayapti degani emas: qulab turgan konteyner ham `Running`. Sog'liq uchun `Ready` condition, restart soni va konteyner holati kerak. `kube_pod_container_status_restarts_total` va `waiting_reason` metrikalari (kube-state-metrics, 93-modul) shu uchun.
- **Backoff'ni kutib o'tirmang.** Muammoni tuzatgach 5 daqiqalik kutish kerak emas: `kubectl delete pod` yangi pod yaratadi (controller bor bo'lsa) va backoff nolga tushadi. Deployment'da `kubectl rollout restart` ham xuddi shuni qiladi. Lekin bu faqat sabab tuzalganda yordam beradi.
- **`restartPolicy: Always`ni batch ishga qo'ymang.** Tugaydigan vazifa Job'da `OnFailure` yoki `Never` bilan ishlasin; `Always`da u cheksiz qayta ishga tushadi. Aksincha, doimiy servisga `Never` qo'ysangiz, u qulaganda hech kim qaytarmaydi.
- **Backoff chegarasini kamaytirib "tezroq tiklash" ga urinmang.** `maxContainerRestartPeriod` ni 1-2 soniyaga tushirish qulayotgan konteyner node'ni to'liq band qilishiga olib kelishi mumkin. Avval qulash sababini tuzating.
- **Xatoni yashiruvchi retry'lardan ehtiyot bo'ling.** Ilova xatosida ham, tashqi bazaga ulana olmaganda ham pod CrashLoopBackOff'ga tushadi. Ilova ulanishni o'zi qayta urinishi va readiness probe orqali "tayyor emas" deb turishi yaxshiroq, qulab-restart bo'lishdan ko'ra.

## Production'da

- Birinchi buyruq: `kubectl get pod <nom> -o jsonpath='{.status.containerStatuses[*].lastState}'` va `kubectl describe pod <nom>`: `Last State: Terminated`, `Reason`, `Exit Code`, keyin Events. `kubectl logs <nom> --previous` oldingi konteynerning loglarini beradi.
- Exit kodlari: 0 muvaffaqiyat, 1 odatda ilova xatosi, 137 SIGKILL (ko'pincha `OOMKilled`, 56-dars), 143 SIGTERM (55-dars). Exit kodi va `reason` birga o'qiladi.
- Pending'da conditions'ni ko'ring: `PodScheduled=False` bo'lsa `message` ("Insufficient cpu", "untolerated taint", "didn't match node selector"); `Initialized=False` bo'lsa init konteyner holatini (`Init:N/M`); undan keyin image pull voqealarini.
- Monitoring: restart soni bo'yicha alert (masalan, 15 daqiqada 3 dan ortiq restart), `waiting_reason="CrashLoopBackOff"` doimiy 5 daqiqadan oshsa. Alert tizimi 108-darsda.
- Joyida tuzatib bo'lmasa pod'ni debug qilish: `kubectl debug` bilan nusxa yoki ephemeral konteyner; CrashLoopBackOff'da `command` ni `sleep` bilan almashtirib qolgan muhitni tekshirish mumkin.
- Job va CronJob'da `backoffLimit` va `activeDeadlineSeconds`ni belgilang: ular Job controller darajasida restartlarni cheklaydi (60-dars). Deployment'da qulayotgan pod'ni rollout `progressDeadlineSeconds` bilan "failed" deb belgilaydi (53-dars).

## Xulosa

- `phase` (Pending, Running, Succeeded, Failed, Unknown) qo'pol xulosa, `STATUS` ustuni esa konteyner holatlaridan yig'iladi: `CrashLoopBackOff`, `ErrImagePull`, `Init:0/1` phase emas. Real klasterda 8 marta qulagan pod ham `Running` edi.
- Muammo bosqichini `conditions` ko'rsatadi: `PodScheduled`, `Initialized`, `ContainersReady`, `Ready`. Trafikka tayyorlik `Ready` bilan, phase bilan emas.
- Konteyner `Waiting`, `Running` yoki `Terminated`; qulash sababi `lastState.terminated`da (`reason`, `exitCode`), oldingi loglar `kubectl logs --previous` bilan.
- `restartPolicy`: `Always` har tugashda qayta ishga tushiradi, `OnFailure` faqat nolga teng bo'lmagan chiqishda, `Never` hech qachon. Deployment faqat `Always`, Job `OnFailure` yoki `Never`.
- CrashLoopBackOff: birinchi restart darhol, keyin 10, 20, 40, 80, 160 va 300 soniya (yuqori chegara), 10 daqiqa barqaror ishlagach reset. Real kubelet restartni pod sync'iga yaxlitlaydi, shuning uchun o'lchangan oraliqlar nominaldan katta.
