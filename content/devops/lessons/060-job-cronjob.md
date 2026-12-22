---
n: 60
slug: job-cronjob
title: "DaemonSet, Job va CronJob"
summary: "Har node'da bittadan pod (DaemonSet), oxiriga yetadigan ish (Job) va jadval bo'yicha Job yaratuvchi CronJob. DaemonSet'ning node tanlashi va default toleration'lari, Job'ning completions, parallelism, Indexed rejimi, backoffLimit va eksponensial kutish, activeDeadlineSeconds, ttlSecondsAfterFinished, CronJob'ning cron ifodasi, concurrencyPolicy, startingDeadlineSeconds, suspend va tarix limitlari. Laboratoriyada node qo'shilishi, backoff vaqtlari va concurrencyPolicy farqi; real k3s'da DaemonSet, muvaffaqiyatsiz Job va CronJob hodisalari."
duration: 65
sources:
  - id: k8s-daemonset
    note: "Har node'ga pod, default toleration'lar, updateStrategy, nodeSelector va affinity bilan cheklash"
  - id: k8s-job
    note: "completions, parallelism, Indexed, backoffLimit, activeDeadlineSeconds, ttlSecondsAfterFinished, podFailurePolicy, restartPolicy qoidalari"
  - id: k8s-cronjob
    note: "Cron sintaksisi, timeZone, concurrencyPolicy, startingDeadlineSeconds, tarix limitlari, suspend, kafolat chegaralari (bir marta, ikki marta yoki hech qachon)"
quiz:
  - q: "Klasterda `gpu=true:NoSchedule` taint'li node bor. DaemonSet (log agent) template'ida toleration yo'q. Bu node'da agent pod bo'ladimi?"
    options:
      - "Ha: DaemonSet har node'da pod yaratadi va taint'larni e'tiborsiz qoldiradi"
      - "Ha: DaemonSet pod'larga `nodeName`ni o'zi qo'yib, scheduler'ni chetlab o'tadi"
      - "Yo'q: avtomatik toleration'lar node holati taint'larigagina qo'shiladi"
      - "Yo'q: DaemonSet taint'li node'ga toleration yozilgan taqdirda ham pod qo'ymaydi"
    answer: 2
    explain: "DaemonSet controller har node uchun pod yaratadi va unga `metadata.name` bo'yicha node affinity qo'yadi, keyin default scheduler uni joylaydi, shuning uchun taint filtri ishlaydi. Avtomatik toleration'lar faqat `node.kubernetes.io/*` holat taint'lari (`not-ready`, `unreachable`, `disk-pressure` va hokazo) uchun qo'shiladi, maxsus `gpu` taint'i uchun toleration'ni o'zingiz yozasiz. DaemonSet taint'ni e'tiborsiz qoldiradi degani noto'g'ri, `nodeName`ni o'zi qo'yadi degani eskirgan modelga tegishli, toleration bilan ham pod yaratolmaydi degani ham noto'g'ri: toleration qo'shsangiz pod yaratiladi."
  - q: "Job: `backoffLimit: 2`, `restartPolicy: Never`, har urinish xato bilan tugaydi. Nima kuzatiladi?"
    options:
      - "3 ta pod: 10 s va 20 s kutish bilan, keyin Job `Failed` bo'ladi"
      - "2 ta pod: ikkalasi kutishsiz yaratiladi, keyin Job `Failed` bo'ladi"
      - "Cheksiz pod: `backoffLimit` ogohlantirish hodisasini yozadi xolos"
      - "1 ta pod: konteyner uning ichida 2 marta qayta ishga tushadi"
    answer: 0
    explain: "`restartPolicy: Never` da har xato yangi pod beradi: 1 + backoffLimit. Qayta urinishlar eksponensial kutish bilan (10 s, 20 s, 40 s, ... ko'pi bilan 10 daqiqa). Limitga yetganda Job `Failed` bo'ladi. Container ichida qayta ishga tushish `OnFailure` ga xos, `Never` ga emas."
  - q: "CronJob har 5 daqiqada, `concurrencyPolicy: Forbid`, bitta ish 7 daqiqa davom etadi. 10:05 da boshlangan ish ketayotganda 10:10 tick keldi. Nima bo'ladi?"
    options:
      - "10:10 da ikkinchi Job boshlanib, birinchisi bilan parallel ishlaydi"
      - "Ishlayotgan Job to'xtatilib o'chiriladi va 10:10 da yangisi boshlanadi"
      - "10:10 tick butunlay yo'qoladi va navbatdagi Job 10:15 da boshlanadi"
      - "Tick o'tkaziladi, 10:12 dan keyin esa 10:10 ishi kechikib boshlanadi"
    answer: 3
    explain: "Forbid ish ketayotganda yangisini boshlamaydi (`JobAlreadyActive` hodisasi), lekin o'tkazib yuborilgan jadvalni 'unutmaydi': birinchi Job tugagach (10:12) eng so'nggi o'tkazib yuborilgan vaqt uchun Job yaratiladi, agar `startingDeadlineSeconds` ruxsat bersa (real k3s'da `hisobot-29956560` shunday boshlandi). Parallel boshlash `Allow` ga, ishlayotgan Job'ni almashtirish `Replace` ga tegishli. Tick butunlay yo'qoladi degani noto'g'ri, chunki `startingDeadlineSeconds` bo'lmasa, kechikib boshlash cheklanmagan."
  - q: "Job template'ida `restartPolicy: Always` yozildi. Natija?"
    options:
      - "Job ishlayveradi: konteyner har tugaganda shu pod ichida qayta ishga tushadi"
      - "API server manifestni rad etadi: Job uchun `Never` yoki `OnFailure` kerak"
      - "Job controller `Always`ni `OnFailure`ga o'zgartirib, manifestni qabul qiladi"
      - "Oddiy Job qabul qiladi, CronJob template'ida esa API server uni rad etadi"
    answer: 1
    explain: "`Always` doimiy ishlaydigan jarayon (Deployment) uchun; Job tugashi kerak, shuning uchun validation `Always` ni rad etadi. `Never`: har xatoda yangi pod. `OnFailure`: xuddi shu pod ichida container qayta ishga tushadi (`backoffLimit` restart'larni sanaydi)."
  - q: "CronJob 20 daqiqaga `suspend: true` qilindi, keyin oxirgi jadval vaqtidan 3 daqiqa o'tganda `false`. `startingDeadlineSeconds: 120`, jadval har 5 daqiqada. Qaytarilgan zahoti nima bo'ladi?"
    options:
      - "O'tkazib yuborilgan 4 ta jadvalning har biri uchun bittadan, jami 4 ta Job yaratiladi"
      - "Job yaratilmaydi (`MissSchedule` hodisasi), keyingi tick'da esa yana boshlanadi"
      - "Eng birinchi o'tkazib yuborilgan jadval uchun bitta kechikkan Job yaratiladi"
      - "Controller CronJob'ni buzilgan deb hisoblab, uni klasterdan avtomatik o'chirib tashlaydi"
    answer: 1
    explain: "Controller hech qachon barcha o'tkazib yuborilganlarni to'ldirmaydi: eng ko'pi bilan eng so'nggi jadval vaqti uchun bitta Job. Deadline o'tgan bo'lsa, u ham o'tkazib yuboriladi (laboratoriyada `MissSchedule`). Deadline bo'lmasa, o'sha bitta so'nggi Job kechikib boshlanadi."
  - q: "Indexed Job: `completions: 4`, `parallelism: 2`. Har pod o'z qismini qanday biladi?"
    options:
      - "Pod nomining `etl-<random>` ko'rinishidagi tasodifiy qismini parse qilib oladi"
      - "Pod'lar bir-biri bilan API orqali kelishib, hali band bo'lmagan raqamni tanlaydi"
      - "Job controller har pod'ga qism raqami yozilgan alohida ConfigMap ulab beradi"
      - "Har pod `JOB_COMPLETION_INDEX` muhit o'zgaruvchisidan o'z raqamini (0..3) o'qib biladi"
    answer: 3
    explain: "Indexed rejimida har indeks aynan bir marta muvaffaqiyatli tugashi kerak; indeks env orqali beriladi (real k3s'da `etl-2` pod'i `index=2` chiqardi). Pod nomining tasodifiy qismi ma'lumot tashimaydi, pod'lar o'zaro kelishmaydi, ConfigMap ishlatilmaydi."
task:
  title: "Job va CronJob qoidalari"
  prompt: |
    Job va CronJob'ning deterministik qoidalarini kodga aylantiring:

    - `retryDelay(retry)` - `retry`-chi qayta urinishdan oldingi kutish (soniya, `retry >= 1`): 10, 20, 40, ... , lekin 600 dan oshmaydi.
    - `maxPods(backoffLimit)` - `restartPolicy: Never` va har urinish xato bo'lganda Job eng ko'pi bilan nechta pod yaratadi: `backoffLimit + 1`.
    - `waves(completions, parallelism)` - hammasi muvaffaqiyatli bo'lsa, ish nechta ketma-ket to'lqinda tugaydi: `ceil(completions / parallelism)`.
    - `onTick(policy, running)` - jadval vaqti keldi, oldingi Job `running` yoki yo'q. `Allow` doim `"start"`. `Forbid`: ishlayotgan bo'lsa `"skip"`, aks holda `"start"`. `Replace`: ishlayotgan bo'lsa `"replace"`, aks holda `"start"`.
    - `canStartLate(lateSeconds, deadline?)` - jadval vaqtidan `lateSeconds` o'tdi. `deadline` (`startingDeadlineSeconds`) berilgan bo'lsa va `lateSeconds` undan katta bo'lsa `false`, aks holda `true`.

    Starter qiymatlarni to'g'ri qaytarmaydi.
  lang: ts
  starter: |
    // n-chi qayta urinishdan oldingi kutish: 10, 20, 40, ... 600 dan oshmaydi.
    function retryDelay(retry: number): number {
      // TODO
      return 10;
    }

    // restartPolicy: Never, hammasi xato: nechta pod.
    function maxPods(backoffLimit: number): number {
      // TODO
      return backoffLimit;
    }

    // Hammasi muvaffaqiyatli bo'lsa, nechta to'lqin.
    function waves(completions: number, parallelism: number): number {
      // TODO
      return completions;
    }

    // concurrencyPolicy bo'yicha tick'da nima bo'ladi.
    function onTick(policy: "Allow" | "Forbid" | "Replace", running: boolean): "start" | "skip" | "replace" {
      // TODO
      return "start";
    }

    // Jadval vaqti o'tib ketgan: boshlash mumkinmi.
    function canStartLate(lateSeconds: number, deadline?: number): boolean {
      // TODO
      return true;
    }

    console.log(retryDelay(3), maxPods(2), waves(6, 2), onTick("Forbid", true), canStartLate(300, 120));
  solution: |
    // n-chi qayta urinishdan oldingi kutish: 10, 20, 40, ... 600 dan oshmaydi.
    function retryDelay(retry: number): number {
      return Math.min(10 * 2 ** (retry - 1), 600);
    }

    // restartPolicy: Never, hammasi xato: nechta pod.
    function maxPods(backoffLimit: number): number {
      return backoffLimit + 1;
    }

    // Hammasi muvaffaqiyatli bo'lsa, nechta to'lqin.
    function waves(completions: number, parallelism: number): number {
      return Math.ceil(completions / parallelism);
    }

    // concurrencyPolicy bo'yicha tick'da nima bo'ladi.
    function onTick(policy: "Allow" | "Forbid" | "Replace", running: boolean): "start" | "skip" | "replace" {
      if (!running || policy === "Allow") return "start";
      return policy === "Forbid" ? "skip" : "replace";
    }

    // Jadval vaqti o'tib ketgan: boshlash mumkinmi.
    function canStartLate(lateSeconds: number, deadline?: number): boolean {
      return deadline === undefined || lateSeconds <= deadline;
    }

    console.log(retryDelay(3), maxPods(2), waves(6, 2), onTick("Forbid", true), canStartLate(300, 120));
  solutionNotes: |
    - Qayta urinishlar eksponensial kutish bilan: 10 s, 20 s, 40 s, ... va 10 daqiqada to'xtaydi. Shuning uchun katta `backoffLimit` kutishni cheksiz uzaytirmaydi, lekin Job uzoq vaqt `Running` ko'rinishi mumkin. Kutishni qisqartirish kerak bo'lsa `activeDeadlineSeconds` bilan umumiy vaqtni cheklang.
    - `restartPolicy: Never` da har xato yangi pod beradi, shuning uchun jami `backoffLimit + 1` pod. `OnFailure` da esa container shu pod ichida qayta ishga tushadi.
    - `waves` ideal holatni hisoblaydi: haqiqatda har pod turli vaqt oladi, shuning uchun controller yangi pod'ni oldingisi tugashi bilan yaratadi (laboratoriyada `0 0 11 11 16 16`).
    - `Forbid` o'tkazib yuborilgan tick'ni keyin kechikib boshlashi mumkin, `Replace` esa ishlayotgan Job'ni o'chiradi, shuning uchun Replace faqat qayta boshlash xavfsiz bo'lgan ishlarga mos.
    - `startingDeadlineSeconds` bo'lmasa, kechikib boshlash vaqt bo'yicha cheklanmaydi: controller eng so'nggi o'tkazib yuborilgan jadval uchun Job yaratadi.
  checklist:
    - "`retryDelay` ikki barobar o'sadi va 600 da to'xtaydi"
    - "`maxPods` = `backoffLimit + 1`"
    - "`waves` yuqoriga yaxlitlaydi"
    - "`onTick` uch siyosatni to'g'ri ajratadi"
    - "`canStartLate` deadline berilmaganda `true`"
---

## Muammo

Platformada yana uch xil ish bor, ularning hech biri Deployment'ga to'g'ri kelmaydi.

Birinchisi: har node'da ishlashi kerak bo'lgan jarayon. Log yig'uvchi agent, node metrikalarini beruvchi exporter, tarmoq plagini. Deployment'da `replicas: 3` yozsangiz, uchta pod chiqadi, lekin ular bitta node'ga tushishi mumkin, node qo'shilganda esa hech narsa o'zgarmaydi. Replika sonini node soniga qo'lda tenglashtirish kerak bo'lib qoladi.

Ikkinchisi: oxiriga yetadigan ish. Ma'lumotlar bazasi migratsiyasi, bir martalik import, hisobot. Deployment'da bunday ish tugagach pod `Completed` bo'ladi va controller uni darhol qayta ishga tushiradi, chunki Deployment pod doimo ishlab turishini xohlaydi. Natija: migratsiya cheksiz takrorlanadi.

Uchinchisi: jadval bo'yicha takrorlanadigan ish. Har kecha soat 02:30 da hisobot. VM'dagi `cron` ishlaydi, lekin u bitta mashinaga bog'langan, uning log'lari va xatolari klaster monitoringidan tashqarida, mashina o'chsa ish ham yo'qoladi.

Kubernetes shu uch holat uchun uch controller beradi: DaemonSet, Kubernetes Job va CronJob. Ularning har biri o'z "tugallanish" ta'rifiga ega va aynan shu ta'rif ularni ajratadi.

## Asosiy g'oya

| Resurs | Qachon "tayyor" | Pod soni | Tipik ish |
|---|---|---|---|
| Deployment | Hech qachon (doimiy) | `replicas` | API, web |
| DaemonSet | Hech qachon (doimiy) | Mos node'lar soni | Log agent, node exporter, CNI |
| Job | Kerakli soni muvaffaqiyatli tugaganda | `parallelism` gacha bir vaqtda | Migratsiya, import |
| CronJob | Hech qachon; jadval bo'yicha Job yaratadi | Har tick'da bitta Job | Kechki hisobot, tozalash |

Uchala controller ham ReplicaSet'ga o'xshash mantiqda ishlaydi: kerakli holat (`spec`) va haqiqiy holat (`status`) solishtiriladi, farq yo'qolguncha pod'lar yaratiladi yoki o'chiriladi (43 va 44-darslarda ko'rgan reconcile sikli). Farq faqat "kerakli holat" nima ekanida.

**DaemonSet**: har bir mos node'da aynan bitta pod. Node qo'shilsa, unga pod keladi. Node o'chirilsa, pod ham yo'qoladi. Replika soni yozilmaydi, u node'lar to'plamidan kelib chiqadi.

**Job**: `completions` ta pod muvaffaqiyatli tugashi kerak. Pod xato bilan tugasa, yangisi yaratiladi, lekin `backoffLimit` gacha. Job tugagach pod'lar `Completed` holatida qoladi (log'larni o'qish uchun) va qayta ishga tushmaydi.

**CronJob**: jadval vaqti kelganda `jobTemplate` dan Job yaratadi. O'zi pod ishga tushirmaydi, faqat Job yaratadi va eski Job'larni tozalaydi.

Job va CronJob uchun muhim eslatma: kafolat "aynan bir marta" emas. Job "kamida bir marta" ishlaydi (tarmoq uzilishida controller pod tugaganini bilmay, ikkinchisini yaratishi mumkin), CronJob uchun ham xuddi shunday: kam holatlarda jadval tick'i o'tib ketishi yoki ikki marta ishga tushishi mumkin. Shuning uchun ish idempotent bo'lishi kerak: ikki marta ishlasa ham natija buzilmasin (masalan, "hisobot sanasi bo'yicha upsert").

## Chuqurroq: har controller qanday ishlaydi

### DaemonSet: node'ga bog'langan pod

DaemonSet controller har node uchun pod yaratadi va pod'ning affinity'siga `metadata.name` bo'yicha `requiredDuringSchedulingIgnoredDuringExecution` node affinity qo'shadi (real k3s'da shuni ko'rasiz). Pod'ni baribir default scheduler joylaydi (57-dars), shuning uchun resource request, taint va boshqa filtrlar ishlaydi. Natijada:

- Node'ni cheklash uchun `nodeSelector` yoki `nodeAffinity` ishlatiladi (masalan, faqat `disk=ssd` node'lar). DaemonSet shu to'plam uchun "har node'ga bitta" qoidasini qo'llaydi.
- Maxsus taint'li node'da pod bo'lishi uchun toleration'ni o'zingiz yozasiz (laboratoriyada `gpu` taint'i).
- DaemonSet pod'lariga `not-ready`, `unreachable`, `disk-pressure`, `memory-pressure`, `pid-pressure` va `unschedulable` taint'lari uchun toleration'lar avtomatik qo'shiladi. Shu sababli node muammoli bo'lganda ham agent ishlashda davom etadi, `kubectl cordon` qilingan node'dan ham ketmaydi. Shuning uchun `kubectl drain` DaemonSet pod'larini ko'chira olmaydi va `--ignore-daemonsets` talab qiladi (58-dars).
- `updateStrategy`: default `RollingUpdate` (`maxUnavailable: 1`, ya'ni bir vaqtda bitta node'da yangilanadi) yoki `OnDelete`.

DaemonSet pod'i har node'da ishlagani uchun uning `requests` qiymati butun klaster hajmiga ko'paytiriladi: 100m CPU so'ralgan agent 50 node'da 5 CPU egallaydi. Shuning uchun DaemonSet'ga ham aniq resurs limitlari (56-dars) yoziladi.

### Job: tugash va qayta urinish

Asosiy maydonlar:

- `completions` (default 1): nechta muvaffaqiyatli pod kerak.
- `parallelism` (default 1): bir vaqtda nechta pod.
- `completionMode: Indexed`: har pod 0 dan `completions - 1` gacha indeks oladi (`JOB_COMPLETION_INDEX` env va pod nomida). Bu ish bo'laklarga bo'linganda foydali: pod o'z shardini indeksdan biladi.
- `backoffLimit` (default 6): xato pod'lar soni limitga yetsa, Job `Failed` bo'ladi, sabab `BackoffLimitExceeded`.
- Qayta urinishlar orasidagi kutish eksponensial: 10 s, 20 s, 40 s va hokazo, ko'pi bilan 10 daqiqa.
- `activeDeadlineSeconds`: Job'ning umumiy ishlash vaqti chegarasi. Chegaraga yetsa, ishlayotgan pod'lar to'xtatiladi va Job `Failed` bo'ladi (`DeadlineExceeded`), `backoffLimit` e'tiborga olinmaydi.
- `ttlSecondsAfterFinished`: tugagan Job (va pod'lari) shuncha soniyadan keyin avtomatik o'chiriladi. Aks holda ular qoladi va minglab Job to'planib, API serverni og'irlashtiradi.
- `suspend`: Job'ni to'xtatib turish (pod'lar o'chiriladi, Job qoladi).
- `podFailurePolicy`: exit code yoki pod sharti bo'yicha qaror: masalan, "exit code 42 bo'lsa qayta urinma, Job'ni darhol to'xtat". Dasturiy xato (qayta urinishning foydasi yo'q) bilan vaqtinchalik xatoni (node o'chdi) ajratishga imkon beradi.

`restartPolicy` faqat `Never` yoki `OnFailure` bo'lishi mumkin. `Never`: xato bo'lsa yangi pod yaratiladi, eski pod log'lari bilan qoladi (tashxis uchun qulay). `OnFailure`: container shu pod ichida qayta ishga tushadi, pod soni kam, lekin har urinish log'i bitta pod ichida aralashadi.

### CronJob: jadval, bir vaqtdalik va o'tkazib yuborish

`schedule` standart 5 maydonli cron: daqiqa, soat, oy kuni, oy, hafta kuni. Muhim nozikliklar:

- Oy kuni va hafta kunining ikkalasi ham cheklangan bo'lsa (`0 9 13 * 5`), ular "yoki" bilan birlashadi: 13-sana **yoki** juma. Laboratoriyada shuni ko'rasiz.
- Vaqt zonasi `spec.timeZone` bilan beriladi (masalan, `Asia/Tashkent`). Berilmasa, kube-controller-manager jarayonining zonasi ishlatiladi, bu ko'pincha UTC. Shu sababli "02:30" yozib, tashqi mijoz uchun xohlagan vaqt chiqmasligi mumkin.
- Job nomi jadval vaqtidan olinadi: `hisobot-29956559` dagi son epoch'dan beri o'tgan daqiqalar soni. Shu sababli bir tick uchun ikkita Job bir xil nom olib, to'qnashadi va ikkinchisi yaratilmaydi, bu "ikki marta ishlash"dan himoya.
- `concurrencyPolicy`: `Allow` (default, Job'lar ustma-ust ketaveradi), `Forbid` (oldingisi tugamaguncha yangisi boshlanmaydi), `Replace` (oldingisini o'chirib yangisini boshlaydi).
- `startingDeadlineSeconds`: jadval vaqtidan keyin shuncha soniya ichida boshlanmasa, tick o'tkazib yuborilgan hisoblanadi. Berilmasa, kechikish cheklanmaydi. Controller har sinxronlashda o'tkazib yuborilgan jadvallardan faqat eng so'nggisini ko'radi, ya'ni uzoq to'xtashdan keyin 100 ta Job to'lqini kelmaydi.
- `successfulJobsHistoryLimit` (default 3) va `failedJobsHistoryLimit` (default 1): nechta tugagan Job qoldiriladi.
- `suspend: true`: yangi Job yaratilmaydi, ishlayotganlariga tegilmaydi.

## Misol: laboratoriyada

Birinchi tajriba: DaemonSet. Uchta node: ikkitasi oddiy, `gpu` esa `NoSchedule` taint'li. Avval toleration'siz, keyin toleration bilan, so'ng yangi node qo'shamiz.

```ops run
const ds = (tol: string) => `apiVersion: apps/v1
kind: DaemonSet
metadata: { name: log-agent }
spec:
  selector: { matchLabels: { app: log-agent } }
  template:
    metadata: { labels: { app: log-agent } }
    spec:
      ${tol}
      containers: [{ name: a, image: "agent:v1" }]`;
const c = new ops.k8s.Cluster({ seed: 3, nodes: [
  { name: "w1", cpu: 4 },
  { name: "w2", cpu: 4 },
  { name: "gpu", cpu: 4, taints: [{ key: "gpu", value: "true", effect: "NoSchedule" }] },
]});
c.app("agent:v1", {});
c.apply(ds(""));
c.run(20);
console.log("--- 3 node, gpu taint'li, toleration yo'q");
c.kubectl("get ds");
c.apply(ds(`tolerations: [{ key: gpu, operator: Exists, effect: NoSchedule }]`));
c.run(60);
console.log("--- toleration qo'shildi");
c.kubectl("get pods -o wide");
c.apply(`apiVersion: v1
kind: Node
metadata: { name: w3 }`);
c.run(20);
console.log("--- yangi node w3 qo'shildi");
c.kubectl("get ds");
c.kubectl("get pods -o wide");
```

```text
--- 3 node, gpu taint'li, toleration yo'q
NAME        DESIRED   CURRENT   READY   UP-TO-DATE   AVAILABLE   NODE SELECTOR   AGE
log-agent   2         2         2       2            2           <none>          20s
--- toleration qo'shildi
NAME              READY   STATUS    RESTARTS   AGE   IP          NODE   NOMINATED NODE   READINESS GATES
log-agent-2mkkc   1/1     Running   0          52s   10.42.0.3   w1     <none>           <none>
log-agent-c7xv5   1/1     Running   0          60s   10.42.2.2   gpu    <none>           <none>
log-agent-z7cgz   1/1     Running   0          50s   10.42.1.3   w2     <none>           <none>
--- yangi node w3 qo'shildi
NAME        DESIRED   CURRENT   READY   UP-TO-DATE   AVAILABLE   NODE SELECTOR   AGE
log-agent   4         4         4       4            4           <none>          100s
NAME              READY   STATUS    RESTARTS   AGE   IP          NODE   NOMINATED NODE   READINESS GATES
log-agent-2mkkc   1/1     Running   0          72s   10.42.0.3   w1     <none>           <none>
log-agent-c7xv5   1/1     Running   0          80s   10.42.2.2   gpu    <none>           <none>
log-agent-l2sz7   1/1     Running   0          20s   10.42.3.2   w3     <none>           <none>
log-agent-z7cgz   1/1     Running   0          70s   10.42.1.3   w2     <none>           <none>
```

DESIRED avval 2 (taint'li node hisobga olinmadi). Toleration qo'shilgach `gpu` node'da ham pod paydo bo'ldi, yangi node qo'shilgach DESIRED 4 bo'ldi: replika soni yozilmagan, u node'lar to'plamidan kelib chiqdi. Toleration o'zgargani template'ni o'zgartirdi, shuning uchun mavjud pod'lar rolling update'da almashtirildi (pod yoshlari shuni ko'rsatadi).

Ikkinchi tajriba: Job'ning qayta urinishi va Indexed rejimi. `bad:v1` 1 soniyadan keyin xato bilan chiqadi, `etl:v1` 4 soniya ishlaydi.

```ops run
const c = new ops.k8s.Cluster({ seed: 11 });
c.app("bad:v1", { runFor: 1, exitCode: 1 }).app("etl:v1", { runFor: 4 });
c.apply(`apiVersion: batch/v1
kind: Job
metadata: { name: bad }
spec:
  backoffLimit: 2
  template:
    spec:
      restartPolicy: Never
      containers: [{ name: b, image: "bad:v1" }]
---
apiVersion: batch/v1
kind: Job
metadata: { name: etl }
spec:
  completions: 6
  parallelism: 2
  completionMode: Indexed
  template:
    spec:
      restartPolicy: Never
      containers: [{ name: e, image: "etl:v1" }]`);
const made: Record<string, number[]> = {};
c.api.watch("Pod", (t, p) => { if (t === "ADDED") (made[p.metadata.labels["job-name"]] ??= []).push(Math.round(c.now)); });
c.run(150);
for (const [job, times] of Object.entries(made)) console.log(job.padEnd(4), "pod yaratilgan soniyalar:", times.join(" "));
for (const e of c.events({ object: "job/bad" })) console.log(Math.round(e.t) + "s", e.type, e.reason, "-", e.message);
console.log("etl:", c.get("Job", "etl").status.succeeded + "/6 muvaffaqiyatli");
```

```text
bad  pod yaratilgan soniyalar: 0 17 38
etl  pod yaratilgan soniyalar: 0 0 11 11 16 16
0s Normal SuccessfulCreate - Created pod: bad-zffw9
17s Normal SuccessfulCreate - Created pod: bad-blpwn
38s Normal SuccessfulCreate - Created pod: bad-nd4gt
46s Warning BackoffLimitExceeded - Job has reached the specified backoff limit
etl: 6/6 muvaffaqiyatli
```

`bad` uchun pod'lar 0, 17 va 38 soniyada: birinchi xato 1 s dan keyin, 10 s kutish, ikkinchi urinish, 20 s kutish, uchinchi urinish. `etl` da ikkitadan pod bir vaqtda ketadi: `0 0`, `11 11`, `16 16` (har juftlik oldingisi tugagach).

Uchinchi tajriba: cron ifodalari va `concurrencyPolicy`. Avval `parseCron` va `cronNext` bilan keyingi ishga tushish vaqtlarini hisoblaymiz, keyin uchta CronJob'ni (har 5 daqiqada, ish 400 s davom etadi) 20 daqiqa ishlatamiz.

```ops run
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 16).replace("T", " ");
const start = Date.parse("2026-12-16T10:00:00Z");
for (const expr of ["*/15 * * * *", "30 2 * * 1-5", "0 9 13 * 5"]) {
  const sets = ops.k8s.parseCron(expr);
  let t = start;
  const next: string[] = [];
  for (let i = 0; i < 3; i++) { t = ops.k8s.cronNext(sets, t); next.push(iso(t)); }
  console.log(expr.padEnd(14), next.join("  |  "));
}
try { ops.k8s.parseCron("*/5 * * *"); } catch (e) { console.log("xato:", (e as Error).message); }

const c = new ops.k8s.Cluster({ seed: 12, epoch: "2026-12-16T10:00:00Z" });
c.app("report:v1", { runFor: 400 });
for (const pol of ["Allow", "Forbid", "Replace"]) {
  c.apply(`apiVersion: batch/v1
kind: CronJob
metadata: { name: rep-${pol.toLowerCase()} }
spec:
  schedule: "*/5 * * * *"
  concurrencyPolicy: ${pol}
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: Never
          containers: [{ name: r, image: "report:v1" }]`);
}
const made: Record<string, number[]> = {};
c.api.watch("Job", (t, j) => { if (t === "ADDED") (made[j.metadata.ownerReferences[0].name] ??= []).push(Math.round(c.now)); });
c.run(1200);
console.log("");
for (const [name, times] of Object.entries(made)) console.log(name.padEnd(12), "Job yaratilgan soniyalar:", times.join(" "));
for (const r of ["JobAlreadyActive", "SuccessfulDelete"]) {
  const e = c.events({ reason: r }).filter((x) => x.object.startsWith("cronjob/"));
  console.log(r.padEnd(17), e[0]?.object, "-", e[0]?.message);
}
```

```text
*/15 * * * *   2026-12-16 10:15  |  2026-12-16 10:30  |  2026-12-16 10:45
30 2 * * 1-5   2026-12-17 02:30  |  2026-12-18 02:30  |  2026-12-21 02:30
0 9 13 * 5     2026-12-18 09:00  |  2026-12-25 09:00  |  2027-01-01 09:00
xato: spec.schedule: Invalid value: "*/5 * * *": expected exactly 5 fields, found 4: [*/5 * * *]

rep-allow    Job yaratilgan soniyalar: 300 600 900
rep-forbid   Job yaratilgan soniyalar: 300 708 1110
rep-replace  Job yaratilgan soniyalar: 300 600 900
JobAlreadyActive  cronjob/rep-forbid - Not starting job because prior execution is running and concurrency policy is Forbid
SuccessfulDelete  cronjob/rep-replace - Deleted job rep-replace-29956925
```

Uchinchi qatordagi `0 9 13 * 5` 13-sanani ham, jumani ham oladi (bu yerda 13 dekabr o'tib ketgan, shuning uchun jumalar). `Allow` da Job'lar 300, 600, 900 s da ustma-ust boshlanadi. `Forbid` da 600 tick o'tkazib yuborildi, birinchi Job tugagach (708 s) kechikib boshlandi. `Replace` da har tick'da oldingisi o'chirilib, yangisi boshlandi.

To'rtinchi tajriba: `suspend` va `startingDeadlineSeconds`. Ikki CronJob 17 daqiqa to'xtatib turilgan, ulardan biriga `startingDeadlineSeconds: 120`.

```ops run
const c = new ops.k8s.Cluster({ seed: 12, epoch: "2026-12-16T10:00:00Z" });
c.app("report:v1", { runFor: 20 });
for (const [name, extra] of [["muddatsiz", ""], ["muddatli", "startingDeadlineSeconds: 120"]]) {
  c.apply(`apiVersion: batch/v1
kind: CronJob
metadata: { name: ${name} }
spec:
  schedule: "*/5 * * * *"
  ${extra}
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: Never
          containers: [{ name: r, image: "report:v1" }]`);
}
c.run(100);
for (const n of ["muddatsiz", "muddatli"]) c.kubectl(`patch cronjob ${n} -p '{"spec":{"suspend":true}}'`);
c.run(1020);
for (const n of ["muddatsiz", "muddatli"]) c.kubectl(`patch cronjob ${n} -p '{"spec":{"suspend":false}}'`);
c.run(30);
for (const e of c.events({}).filter((e) => e.object.startsWith("cronjob/"))) console.log(Math.round(e.t) + "s", e.object, e.reason, "-", e.message);
c.kubectl("get jobs");
```

```text
cronjob.batch/muddatsiz patched
cronjob.batch/muddatli patched
cronjob.batch/muddatsiz patched
cronjob.batch/muddatli patched
1120s cronjob/muddatsiz SuccessfulCreate - Created job muddatsiz-29956935
1120s cronjob/muddatli MissSchedule - Missed scheduled time to start a job: 2026-12-16T10:15:00Z
1148s cronjob/muddatsiz SawCompletedJob - Saw completed job: muddatsiz-29956935, condition: Complete
NAME                 STATUS     COMPLETIONS   DURATION   AGE
muddatsiz-29956935   Complete   1/1           27s        30s
```

O'tkazib yuborilgan uch tick (10:05, 10:10, 10:15) uchun uchta Job emas: faqat eng so'nggisi uchun bitta Job. Deadline'li CronJob'da esa u ham o'tkazib yuborildi (`MissSchedule`), chunki 10:15 dan 220 soniya o'tgan.

### Mashq: Job va CronJob qoidalari

Qayta urinish kutishi, pod soni, to'lqinlar va concurrencyPolicy qarorlarini o'zingiz yozing.

```ops run
// n-chi qayta urinishdan oldingi kutish: 10, 20, 40, ... 600 dan oshmaydi.
function retryDelay(retry: number): number {
  // TODO
  return 10;
}

// restartPolicy: Never, hammasi xato: nechta pod.
function maxPods(backoffLimit: number): number {
  // TODO
  return backoffLimit;
}

// Hammasi muvaffaqiyatli bo'lsa, nechta to'lqin.
function waves(completions: number, parallelism: number): number {
  // TODO
  return completions;
}

// concurrencyPolicy bo'yicha tick'da nima bo'ladi.
function onTick(policy: "Allow" | "Forbid" | "Replace", running: boolean): "start" | "skip" | "replace" {
  // TODO
  return "start";
}

// Jadval vaqti o'tib ketgan: boshlash mumkinmi.
function canStartLate(lateSeconds: number, deadline?: number): boolean {
  // TODO
  return true;
}

console.log(retryDelay(3), maxPods(2), waves(6, 2), onTick("Forbid", true), canStartLate(300, 120));
```

```ops test
check("retryDelay: 10, 20, 40", () => retryDelay(1) === 10 && retryDelay(2) === 20 && retryDelay(3) === 40);
check("retryDelay: 6-urinish 320, 7 dan boshlab 600 cheklov", () => retryDelay(6) === 320 && retryDelay(7) === 600 && retryDelay(12) === 600);
check("maxPods: backoffLimit + 1", () => maxPods(2) === 3 && maxPods(6) === 7 && maxPods(0) === 1);
check("waves: yuqoriga yaxlitlanadi", () => waves(6, 2) === 3 && waves(5, 2) === 3 && waves(4, 10) === 1);
check("Allow doim start", () => onTick("Allow", true) === "start" && onTick("Allow", false) === "start");
check("Forbid: ishlayotgan bo'lsa skip, aks holda start", () => onTick("Forbid", true) === "skip" && onTick("Forbid", false) === "start");
check("Replace: ishlayotgan bo'lsa replace, aks holda start", () => onTick("Replace", true) === "replace" && onTick("Replace", false) === "start");
check("canStartLate: deadline bilan va deadline'siz", () => canStartLate(120, 100) === false && canStartLate(50, 100) === true && canStartLate(100, 100) === true && canStartLate(99999) === true);
```

## Misol: real klasterda (k3s 1.37)

Namespace `l60`: DaemonSet `agent` (busybox, o'zi ishlayotgan node'ning nomini chiqaradi), ikkita Job (`bad` har doim xato qaytaradi, `etl` Indexed, 4 ta bo'lak) va CronJob `hisobot` (`* * * * *`, `concurrencyPolicy: Forbid`, ish 75 soniya davom etadi, ya'ni jadval intervalidan uzun).

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
kubectl get ds,jobs,pods -n l60
```

```text
NAME                   DESIRED   CURRENT   READY   UP-TO-DATE   AVAILABLE   NODE SELECTOR   AGE
daemonset.apps/agent   1         1         1       1            1           <none>          45s

NAME                         STATUS     COMPLETIONS   DURATION   AGE
job.batch/bad                Failed     0/1           45s        45s
job.batch/etl                Complete   4/4           14s        45s
job.batch/hisobot-29956559   Running    0/1           8s         8s

NAME                         READY   STATUS      RESTARTS   AGE
pod/agent-xftzp              1/1     Running     0          45s
pod/bad-4rt6n                0/1     Error       0          13s
pod/bad-cwf8s                0/1     Error       0          33s
pod/bad-pmbzb                0/1     Error       0          45s
pod/etl-0-sc59x              0/1     Completed   0          45s
pod/etl-1-mjbmp              0/1     Completed   0          45s
pod/etl-2-gdcm9              0/1     Completed   0          38s
pod/etl-3-tgwl6              0/1     Completed   0          38s
pod/hisobot-29956559-sjq4q   1/1     Running     0          8s
```

Klasterda bitta node (`vm`) bor, shuning uchun DESIRED 1. `bad` uchta pod berdi (`backoffLimit: 2`, 1 + 2), pod yoshlari 45, 33 va 13 soniya: oraliqlar 12 va 20 soniya, ya'ni 10 s va 20 s kutish va container'ning ishlash vaqti. `etl` da ikki pod'dan ikki to'lqin (`etl-0`, `etl-1`, keyin `etl-2`, `etl-3`).

Job holati va hodisalari:

```bash
kubectl get job bad -n l60 -o jsonpath='{.status.conditions[*].reason}{"\n"}{.status.conditions[*].message}{"\n"}'
kubectl get events -n l60 --field-selector involvedObject.name=bad --sort-by=.lastTimestamp
```

```text
BackoffLimitExceeded BackoffLimitExceeded
Job has reached the specified backoff limit Job has reached the specified backoff limit
LAST SEEN   TYPE      REASON                 OBJECT    MESSAGE
108s        Normal    SuccessfulCreate       job/bad   Created pod: bad-pmbzb
96s         Normal    SuccessfulCreate       job/bad   Created pod: bad-cwf8s
76s         Normal    SuccessfulCreate       job/bad   Created pod: bad-4rt6n
73s         Warning   BackoffLimitExceeded   job/bad   Job has reached the specified backoff limit
```

(Jsonpath ikkita shart uchun satrni takrorladi: `FailureTarget` va `Failed`, ikkalasining sababi bir xil.) Indexed Job va DaemonSet pod'larining log'lari:

```bash
kubectl logs -n l60 etl-2-gdcm9
kubectl logs -n l60 ds/agent
```

```text
index=2
node=vm
```

`etl-2` pod'i `JOB_COMPLETION_INDEX=2` ni oldi. DaemonSet pod'ining affinity va toleration'larini DaemonSet controller o'zi qo'shgan, template'da ular yo'q edi:

```bash
kubectl get pod -n l60 -l app=agent -o jsonpath='{.items[0].spec.tolerations}{"\n"}{.items[0].spec.affinity}{"\n"}'
```

```text
[{"effect":"NoExecute","key":"node.kubernetes.io/not-ready","operator":"Exists"},{"effect":"NoExecute","key":"node.kubernetes.io/unreachable","operator":"Exists"},{"effect":"NoSchedule","key":"node.kubernetes.io/disk-pressure","operator":"Exists"},{"effect":"NoSchedule","key":"node.kubernetes.io/memory-pressure","operator":"Exists"},{"effect":"NoSchedule","key":"node.kubernetes.io/pid-pressure","operator":"Exists"},{"effect":"NoSchedule","key":"node.kubernetes.io/unschedulable","operator":"Exists"}]
{"nodeAffinity":{"requiredDuringSchedulingIgnoredDuringExecution":{"nodeSelectorTerms":[{"matchFields":[{"key":"metadata.name","operator":"In","values":["vm"]}]}]}}}
```

Oxirida CronJob. Ish 75 soniya, tick har 60 soniyada, `Forbid`:

```bash
kubectl get cronjob,jobs -n l60
kubectl get events -n l60 --field-selector involvedObject.kind=CronJob --sort-by=.lastTimestamp
```

```text
NAME                    SCHEDULE    TIMEZONE   SUSPEND   ACTIVE   LAST SCHEDULE   AGE
cronjob.batch/hisobot   * * * * *   <none>     False     1        54s             3m31s

NAME                         STATUS     COMPLETIONS   DURATION   AGE
job.batch/bad                Failed     0/1           3m31s      3m31s
job.batch/etl                Complete   4/4           14s        3m31s
job.batch/hisobot-29956559   Complete   1/1           78s        2m54s
job.batch/hisobot-29956560   Complete   1/1           78s        96s
job.batch/hisobot-29956561   Running    0/1           18s        18s
LAST SEEN   TYPE     REASON             OBJECT            MESSAGE
2m54s       Normal   SuccessfulCreate   cronjob/hisobot   Created job hisobot-29956559
96s         Normal   SawCompletedJob    cronjob/hisobot   Saw completed job: hisobot-29956559, condition: Complete
96s         Normal   SuccessfulCreate   cronjob/hisobot   Created job hisobot-29956560
18s         Normal   JobAlreadyActive   cronjob/hisobot   Not starting job because prior execution is running and concurrency policy is Forbid
18s         Normal   SawCompletedJob    cronjob/hisobot   Saw completed job: hisobot-29956560, condition: Complete
18s         Normal   SuccessfulCreate   cronjob/hisobot   Created job hisobot-29956561
```

Ish 78 s, tick 60 s: har ikkinchi tick `JobAlreadyActive` bilan o'tkazib yuborildi, lekin Job tugashi bilan kechikkan jadval uchun yangisi boshlandi (`SawCompletedJob`, so'ng `SuccessfulCreate`). Job nomidagi `29956559` va `29956560` ketma-ket daqiqalar, ya'ni jadval vaqti. `bad` ning DURATION ustuni uning yoshiga teng ko'rinadi: muvaffaqiyatsiz Job uchun bu ustunga ishonib bo'lmaydi, hodisalar va `status.conditions` aniqroq.

## Qachon qo'llamaslik kerak

- **DaemonSet** har node'ga kerak bo'lmagan ish uchun emas. "3 ta replika, hammasi turli node'larda" kerak bo'lsa, Deployment va topology spread yoki anti-affinity (58-dars) ishlating. DaemonSet node soni bilan o'sadi, 200 node'da u 200 pod.
- **Job** doimiy ishlaydigan va navbatni tinglaydigan worker uchun emas (u Deployment). Job oxiriga yetadigan ish uchun.
- **CronJob** sekundlik yoki minutdan tez jadval uchun emas: eng kichik birlik daqiqa, har Job pod yaratish va image tortish xarajatini keltiradi. Tez takrorlanadigan ish uchun doimiy ishlayotgan jarayon ichida taymer ishlating.
- **CronJob** aniq bir marta bajarilishi kerak bo'lgan, takrorlanishi pul yo'qotishiga olib keladigan ish uchun yagona himoya emas. Idempotentlik va tashqi blokirovka (masalan, ma'lumotlar bazasida unique kalit) kerak.
- Murakkab bog'liqliklarga ega ko'p qadamli pipeline (A tugagach B, xatoda qayta urinish va hokazo) uchun Job emas, workflow engine (masalan, Argo Workflows yoki Airflow).

## Production'da

- Job va CronJob uchun har doim `activeDeadlineSeconds` va `ttlSecondsAfterFinished` qo'ying, aks holda osilib qolgan ish yoki to'planib ketgan tugagan Job'lar muammo bo'ladi. CronJob'da `successfulJobsHistoryLimit` va `failedJobsHistoryLimit` ni ham ongli tanlang: tashxis uchun bir-ikkita xato Job qolsin.
- Hisobot va migratsiya uchun `concurrencyPolicy: Forbid` odatda xavfsiz tanlov. `Replace` ishni o'rtasida o'chiradi, shuning uchun yarim yozilgan natijalar chiqmasligi kerak. `startingDeadlineSeconds` ni jadval intervalidan qisqaroq qo'ying.
- `timeZone` ni aniq yozing. Yozning vaqt o'zgarishi bo'lgan zonalarda (UTC bo'lmagan) jadvalning ayrim tick'lari o'tib ketishi yoki takrorlanishi mumkin; kritik ish uchun UTC jadvalini tanlang.
- Ishni idempotent qiling: natijani "hisobot sanasi" kalit bilan upsert qiling, chiqish fayllarini vaqtinchalik nomga yozib, oxirida almashtiring. Job pod'i kamida bir marta ishlashi kerak, aynan bir marta emas.
- DaemonSet'ga `resources.requests` qo'ying (56-dars) va kerak bo'lsa `priorityClassName: system-node-critical` (58-dars): resurslar tugaganda eviction birinchi navbatda oddiy workload'larni olsin, agent'ni emas. Rolling update'da `maxUnavailable` ni klaster hajmiga qarab oshiring, aks holda 200 node'da yangilanish soatlab davom etadi.
- Qo'lda tekshirish uchun: `kubectl create job tekshiruv-1 --from=cronjob/hisobot` jadvalni kutmasdan bitta Job yaratadi. Muvaffaqiyatsiz Job'lar haqida ogohlantirish qo'ying (Observability moduli): jim yiqilgan hisobot eng yomon holat.
- Pod `Completed` bo'lgani ish to'g'ri bajarilganini anglatmaydi: chiqish kodi 0 faqat dastur "muvaffaqiyat" deganini bildiradi. Natijani (masalan, yozilgan qatorlar sonini) dastur ichida tekshiring va 0 bo'lmagan kod bilan chiqing.

## Xulosa

- DaemonSet har mos node'da bitta pod ushlab turadi; node qo'shilsa pod keladi. Node holati taint'lariga toleration avtomatik qo'shiladi, maxsus taint uchun o'zingiz yozasiz.
- Job oxiriga yetadigan ish: `completions`, `parallelism`, Indexed rejimi; xatolarda `backoffLimit` gacha eksponensial kutish (10 s dan 10 daqiqagacha) bilan qayta urinadi.
- `restartPolicy` faqat `Never` (har xato yangi pod) yoki `OnFailure` (shu pod ichida restart). `activeDeadlineSeconds` va `ttlSecondsAfterFinished` ishni chegaralaydi va tozalaydi.
- CronJob jadval bo'yicha Job yaratadi: `concurrencyPolicy` (`Allow`, `Forbid`, `Replace`), `startingDeadlineSeconds`, `suspend`, tarix limitlari va `timeZone` bilan boshqariladi.
- Kafolat "aynan bir marta" emas: Job kamida bir marta, CronJob esa tick'ni o'tkazib yuborishi yoki (kam hollarda) ikki marta ishga tushirishi mumkin, shuning uchun ish idempotent bo'lishi kerak.
