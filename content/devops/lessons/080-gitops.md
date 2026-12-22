---
n: 80
slug: gitops
title: "GitOps: Argo CD va Flux, pull modeli, drift va sync"
summary: "GitOps'ning to'rt tamoyili (OpenGitOps), push va pull modelining farqi va reconcile sikli: agent Git'dagi holatni klaster bilan solishtiradi (OutOfSync), `sync` bilan tenglashtiradi, `selfHeal` qo'lda o'zgarishni qaytaradi, `prune` Git'dan olib tashlangan obyektni o'chiradi. Argo CD `Application` va Flux `GitRepository` + `Kustomization` manifestlari hujjatlar bo'yicha; reconcile fikri modelda TypeScript sikl bilan, asosi esa real k3s klasterda `kubectl diff -k` va `apply -k --prune` bilan ko'rsatiladi. Rollback `git revert` orqali, interval va webhook, qo'lda yozilmagan maydonlar, orphan obyektlar."
duration: 60
sources:
  - id: opengitops
    note: "GitOps'ning to'rt tamoyili: declarative, versioned and immutable, pulled automatically, continuously reconciled"
  - id: argocd
    note: "Application, syncPolicy.automated (prune, selfHeal, allowEmpty), Git polling oralig'i (120 s + jitter) va webhook, sync status"
  - id: flux
    note: "GitRepository va Kustomization: interval, retryInterval, prune, wait, dependsOn, suspend (kustomize-controller spetsifikatsiyasi)"
quiz:
  - q: "CI'da `kubectl apply` bilan deploy qiladigan jamoada kimdir production'da `kubectl scale deploy/web --replicas=8` qildi. Pull modelidagi GitOps agenti bunga qanday munosabat bildiradi?"
    options:
      - "Hech qanday: pull agenti klasterni emas, faqat yangi commit'ni kuzatib turadi"
      - "Agent klasterga yozmaydi: farq haqida jamoaning Slack kanaliga xabar yuboradi"
      - "OutOfSync deb ko'rsatadi, `selfHeal` yoqilgan bo'lsa Git'dagi holatga qaytaradi"
      - "Drift'ni CI pipeline qayta ishga tushirilgandagina ko'rib, replikani qaytaradi"
    answer: 2
    explain: "Push modelida CI faqat o'z ishi paytida klasterga tegadi, shuning uchun drift keyingi deploy'gacha yashaydi. Pull modelida agent klaster ichida doimiy ishlaydi. Darsdagi modelda `selfHeal` o'chiq bo'lsa t=30 da `OutOfSync, lekin avtomatik tuzatilmaydi` chiqdi, yoqilgan bo'lsa replika 8 dan 3 ga qaytdi."
  - q: "Argo CD `Application`da `syncPolicy: { automated: {} }` yozilgan (prune va selfHeal yo'q). Git'da yangi commit bo'ldi va undan keyin kimdir klasterdagi Deployment'ni qo'lda o'zgartirdi. Nima bo'ladi?"
    options:
      - "Yangi commit avtomatik sync bo'ladi, qo'lda o'zgarish esa OutOfSync bo'lib qoladi"
      - "Qo'lda o'zgarish darhol qaytariladi, chunki `automated` selfHeal'ni o'z ichiga oladi"
      - "Ikkalasi ham qo'llanmaydi: prune va selfHeal'siz avtomatik sync ishlamaydi"
      - "Qo'lda o'zgarish Git'ga commit bo'lib yoziladi va yangi commit bilan birlashadi"
    answer: 0
    explain: "Argo CD hujjatlariga ko'ra `automated` ichida `prune` va `selfHeal` default o'chiq. Avtomatik sync faqat Git'dagi o'zgarish (yangi commit) uchun ishlaydi, klasterdagi drift'ni qaytarish uchun `selfHeal: true` kerak. Aks holda ilova OutOfSync bo'lib qoladi."
  - q: "Git'dan `configmap.yaml` olib tashlandi va `kubectl apply -k apps/web` (prune'siz) bajarildi. Real klasterda `kubectl get cm -l app.kubernetes.io/managed-by=l80-sync` ni ko'rsatsangiz nima chiqadi?"
    options:
      - "`No resources found`: apply fayldan olib tashlangan obyektni ham o'chiradi"
      - "Xato chiqadi: kustomization klasterdagi obyektni resurslar ichidan topa olmaydi"
      - "ConfigMap ro'yxatda `Terminating` holatida turadi va keyingi sync'da yo'qoladi"
      - "`web-config` hali ham mavjud: olib tashlangan obyektni faqat prune o'chiradi"
    answer: 3
    explain: "Real natijada `web-config` 14 soniyalik yoshda qoldi, `--prune -l ...` bilan keyingi sync esa `configmap/web-config pruned` chiqardi. Shuning uchun GitOps agentlarida prune alohida sozlama: Argo CD'da `prune` default o'chiq, Flux Kustomization'da `prune` majburiy maydon."
  - q: "Webhook sozlanmagan, Argo CD default sozlamada. Git'ga commit tushgandan keyin Argo CD uni ko'rishi uchun eng ko'pi bilan qancha vaqt o'tishi mumkin?"
    options:
      - "Bir necha soniya, chunki Argo CD Git repo'ni doimiy ulanish orqali tinglab turadi"
      - "3 daqiqagacha: 120 soniyalik reconciliation va 60 soniyagacha bo'lgan jitter"
      - "24 soatgacha: webhook'siz Argo CD repo'ni sutkada bir marta yangilaydi"
      - "Cheksiz: webhook bo'lmasa, commit qo'lda `argocd app sync` qilinguncha ko'rinmaydi"
    answer: 1
    explain: "Argo CD hujjatlari: reconciliation timeout 120 s va unga 60 s gacha jitter (jami 3 daqiqagacha). Tezroq reaksiya uchun Git provayderidan webhook sozlanadi. Flux'da `GitRepository.spec.interval` majburiy maydon va qiymatini siz tanlaysiz."
  - q: "Kechagi deploy xato chiqdi, sizda GitOps agenti bor va sync avtomatik. To'g'ri rollback qaysi?"
    options:
      - "`kubectl rollout undo deploy/web`: agent bu rollback'ni ko'rmaydi va tegmaydi"
      - "Argo CD'ni o'chirib turib, eski manifestlarni qo'lda `kubectl apply` qilish"
      - "Klasterdagi Deployment'ni qo'lda tahrirlab, image'ni oldingisiga qaytarish"
      - "Git'da `git revert` qilish: agent yangi commit'ni klasterga o'zi qo'llaydi"
    answer: 3
    explain: "Real klasterda `git revert --no-edit HEAD` replikani 3 dan 2 ga qaytardi va o'chirilgan ConfigMap'ni qayta yaratdi. Klasterda qo'lda qilingan rollback Git bilan ziddiyatga tushadi: `selfHeal` yoki keyingi sync uni bosib ketadi. Argo CD'da avtomatik sync yoqiqligida `argocd app rollback` default rad etiladi."
  - q: "Real klasterda kimdir `kubectl annotate deploy/web owner=sre-ali` qildi, bu annotation Git'dagi manifestda yo'q. Keyingi `kubectl apply -k` nima qiladi?"
    options:
      - "Annotation'ga tegmaydi: Git'da e'lon qilingan maydonlar tenglashtiriladi"
      - "Annotation'ni o'chiradi, chunki klaster Git'dagi manifestga aynan tenglanadi"
      - "Deployment'ni o'chirib qayta yaratadi, shunda Git'dan tashqari maydonlar yo'qoladi"
      - "Conflict xatosi beradi, chunki boshqa odam qo'shgan annotation'ni yozib bo'lmaydi"
    answer: 0
    explain: "Real natija: sync'dan keyin `replicas=2 owner=sre-ali`. Replika Git'da e'lon qilingani uchun qaytdi, `owner` esa Git'da yo'qligi uchun qoldi. Shuning uchun HPA boshqaradigan `replicas` maydonini Git'da yozmang, aks holda agent va HPA bir-birini qayta-qayta bosib ketadi."
  - q: "Jamoa `Secret` manifestlarini ham Git repo'ga oddiy (shifrlanmagan) yozmoqchi, chunki GitOps'da hamma narsa Git'da bo'lishi kerak. Nima to'g'ri?"
    options:
      - "Bu to'g'ri: repo private bo'lsa va kirish cheklansa, ochiq Secret yozsa bo'ladi"
      - "Secret'larni GitOps'dan butunlay chiqarib, har klasterda qo'lda yaratish kerak"
      - "Git'da shifrlangan ko'rinish yoki tashqi secret manager'ga havola saqlash kerak"
      - "Qiymatlarni Base64 qilish yetarli: shunda Git tarixida ochiq sir qolmaydi"
    answer: 2
    explain: "Base64 shifrlash emas, kodlash. Git tarixi o'zgarmas bo'lishi tamoyilning o'zi (versioned and immutable), shuning uchun commit'ga tushgan ochiq sir tarixdan o'chmaydi. Yechimlar 115-darsda: SOPS, External Secrets va Vault."
task:
  title: "Reconcile rejasi: create, update va prune"
  prompt: |
    GitOps agentining yuragi: Git'dagi holat va klasterdagi holatni solishtirib, nima qilish kerakligini aytadigan sof funksiya `diffState(desired, live, { prune })`.

    - `desired`: `{ "Deployment/web": spec }` ko'rinishidagi Git holati.
    - `live`: klasterdagi holat: `{ "Deployment/web": { managed, spec } }`. `managed` obyektni shu agent boshqarishini bildiradi.
    - `create`: `desired`da bor, `live`da yo'q kalitlar.
    - `update`: ikkalasida bor, lekin `live.spec` `desired`ni **qamramaydi** (`covers` yordamchisi tayyor: live'dagi qo'shimcha maydonlar, `status` va default'lar drift emas).
    - `prune`: faqat `opts.prune` true bo'lsa: `live`da `managed` bo'lgan, lekin `desired`da yo'q kalitlar. `managed: false` obyektga hech qachon tegilmaydi.
    - `allowEmpty` himoyasi: `desired` bo'sh bo'lsa (Git'da xato bilan hamma narsa o'chib ketgan) hech narsa prune qilinmaydi.
    - Uch ro'yxat ham alifbo tartibida qaytsin.

    Starter hamma ro'yxatni bo'sh qaytaradi. Testlar qoidalarni qo'lda tuzilgan misollarda tekshiradi.
  lang: ts
  starter: |
    const isObj = (v: any) => v !== null && typeof v === "object" && !Array.isArray(v);
    // live want'dagi har maydonni o'z ichiga oladimi (live'da status va default'lar bo'lishi mumkin)
    const covers = (live: any, want: any): boolean =>
      isObj(want) ? isObj(live) && Object.keys(want).every((k) => covers(live[k], want[k]))
      : Array.isArray(want) ? Array.isArray(live) && want.length === live.length && want.every((w, i) => covers(live[i], w))
      : live === want;

    type Live = Record<string, { managed: boolean; spec: any }>;

    // desired: Git'dagi holat { "Deployment/web": spec }, live: klasterdagi holat.
    // create: live'da yo'q; update: bor, lekin desired'ni qamramaydi; prune: managed, desired'da yo'q.
    function diffState(desired: Record<string, any>, live: Live, opts: { prune: boolean }) {
      const create: string[] = [], update: string[] = [], prune: string[] = [];
      // TODO: create, update va prune ro'yxatlarini to'ldiring (har biri alifbo tartibida)
      return { create, update, prune };
    }

    const desired = { "ConfigMap/cfg": { data: { LOG_LEVEL: "info" } }, "Deployment/web": { replicas: 3 } };
    const live: Live = {
      "Deployment/web": { managed: true, spec: { replicas: 8, paused: false } },
      "ConfigMap/temp": { managed: true, spec: { data: { x: "1" } } },
      "Secret/tls": { managed: false, spec: {} },
    };
    console.log(JSON.stringify(diffState(desired, live, { prune: true })));
  solution: |
    const isObj = (v: any) => v !== null && typeof v === "object" && !Array.isArray(v);
    // live want'dagi har maydonni o'z ichiga oladimi (live'da status va default'lar bo'lishi mumkin)
    const covers = (live: any, want: any): boolean =>
      isObj(want) ? isObj(live) && Object.keys(want).every((k) => covers(live[k], want[k]))
      : Array.isArray(want) ? Array.isArray(live) && want.length === live.length && want.every((w, i) => covers(live[i], w))
      : live === want;

    type Live = Record<string, { managed: boolean; spec: any }>;

    // desired: Git'dagi holat { "Deployment/web": spec }, live: klasterdagi holat.
    // create: live'da yo'q; update: bor, lekin desired'ni qamramaydi; prune: managed, desired'da yo'q.
    function diffState(desired: Record<string, any>, live: Live, opts: { prune: boolean }) {
      const create: string[] = [], update: string[] = [], prune: string[] = [];
      for (const key of Object.keys(desired)) {
        if (!(key in live)) create.push(key);
        else if (!covers(live[key].spec, desired[key])) update.push(key);
      }
      // allowEmpty himoyasi: Git bo'sh bo'lsa hech narsa o'chirilmaydi
      if (opts.prune && Object.keys(desired).length > 0)
        for (const key of Object.keys(live)) if (live[key].managed && !(key in desired)) prune.push(key);
      return { create: create.sort(), update: update.sort(), prune: prune.sort() };
    }

    const desired = { "ConfigMap/cfg": { data: { LOG_LEVEL: "info" } }, "Deployment/web": { replicas: 3 } };
    const live: Live = {
      "Deployment/web": { managed: true, spec: { replicas: 8, paused: false } },
      "ConfigMap/temp": { managed: true, spec: { data: { x: "1" } } },
      "Secret/tls": { managed: false, spec: {} },
    };
    console.log(JSON.stringify(diffState(desired, live, { prune: true })));
  solutionNotes: |
    - `covers` bir tomonlama: live'da Git'da yo'q maydonlar (status, default'lar, qo'lda qo'shilgan annotation) drift hisoblanmaydi. Bu real `kubectl apply -k` xatti-harakatiga mos: Git'da yo'q `owner` annotation sync'dan keyin ham qoldi.
    - Massivlar uzunligi bo'yicha ham tekshiriladi: ro'yxat elementi qo'shilgan yoki olib tashlangan bo'lsa bu update.
    - `prune` ikki shart bilan cheklanadi: `managed` va `opts.prune`. Boshqa agent yoki odam yaratgan obyektni o'chirish eng xavfli xato.
    - `allowEmpty` himoyasi Argo CD'dagi `allowEmpty` sozlamasiga mos g'oya: bo'sh manba (masalan noto'g'ri path) butun klasterni o'chirib yubormasligi kerak.
    - Natijani saralash testlarni barqaror qiladi: sikl tartibi kirishdagi kalit tartibiga bog'liq bo'lmasligi kerak.
  checklist:
    - "create: live'da yo'q kalitlar"
    - "update: live desired'ni qamramasa (qo'shimcha maydonlar drift emas)"
    - "prune: faqat managed va faqat prune=true"
    - "Bo'sh desired bo'lsa prune yo'q (allowEmpty himoyasi)"
    - "Ro'yxatlar alifbo tartibida"
---

## Muammo

77 va 78-darslarda manifestlarni paketlashni o'rgandik: Kustomize overlay'lari va Helm chart'i `ingest-api` ni dev, staging va production uchun yig'adi. Lekin yig'ilgan manifest klasterga qanday va kim tomonidan yetib boradi? Odatiy javob: CI pipeline'ning oxirgi qadami `kubectl apply -k` yoki `helm upgrade` ni ishga tushiradi. Bu ishlaydi, lekin uchta muammo keltiradi.

Birinchisi, **drift**. Kechasi navbatchi muhandis `kubectl scale deploy/web --replicas=8` qildi va ConfigMap'dagi `LOG_LEVEL` ni `debug` ga o'zgartirdi. Hech narsa Git'ga tushmadi. Ertasiga klaster Git'dagi holatdan farq qiladi va buni hech kim bilmaydi, chunki CI faqat keyingi commit'da ishlaydi. Ikkinchisi, **kirish huquqi**: CI klasterga yozishi uchun unda production kubeconfig yoki token saqlanishi kerak, ya'ni build tizimining buzilishi klasterning buzilishiga aylanadi. Uchinchisi, **ko'rinmaslik**: "production'da hozir aynan qaysi commit ishlayapti?" degan savolga javob CI loglarini titkilashni talab qiladi.

GitOps bu uchala muammoga bitta g'oya bilan javob beradi: klaster ichida ishlaydigan agent Git'dagi holatni o'zi o'qiydi va klasterni unga tenglashtirib turadi. Bu dars shu g'oyani, uning ikki mashhur realizatsiyasini (Argo CD va Flux) va sozlamalaridagi qopqonlarni (`prune`, `selfHeal`, polling oralig'i) ko'rsatadi.

## Asosiy g'oya

### Git haqiqat manbai, agent esa uni tenglashtiradi

GitOps hujjati OpenGitOps to'rt tamoyilni belgilaydi. Tizimning istalgan holati (desired state):

1. **Declarative**: deklarativ ifodalangan bo'lishi kerak (Kubernetes manifestlari, Kustomize yoki Helm'dan chiqqan YAML).
2. **Versioned and immutable**: o'zgarmaslik, versiyalash va to'liq tarixni saqlaydigan joyda turishi kerak. Amalda bu Git.
3. **Pulled automatically**: dasturiy agentlar istalgan holatni manbadan o'zlari tortib oladi (pull).
4. **Continuously reconciled**: agentlar haqiqiy holatni uzluksiz kuzatadi va uni istalgan holatga keltirishga harakat qiladi.

Bu 43-darsdagi orkestrator g'oyasining (desired state va reconciliation loop) bir daraja yuqorisi. Kubernetes controller'i `spec` va `status`ni tenglashtirgani kabi, GitOps agenti ham Git'dagi manifestlar va klasterdagi obyektlarni tenglashtiradi. Faqat "istalgan holat" manbai etcd emas, Git. Controller pattern (48-dars) bu yerda ham o'sha: sikl level-triggered, ya'ni "qaysi hodisa kelgan" emas, "hozir farq bormi" degan savolga javob beradi.

### Push va pull

Push modelida tashqaridagi CI klasterga o'zgarish yuboradi. Pull modelida klaster ichidagi agent o'zgarishni olib keladi:

```mermaid
flowchart LR
  subgraph push ["Push: CI klasterga yozadi"]
    A1["Git"] --> B1["CI pipeline"] -->|"kubectl apply, kubeconfig bilan"| C1["Klaster"]
  end
  subgraph pull ["Pull: agent klaster ichida"]
    A2["Git"] -->|"o'qish"| B2["Agent: Argo CD yoki Flux"] -->|"apply"| C2["Klaster"]
    C2 -.->|"haqiqiy holat"| B2
  end
```

| Jihat | Push (CI deploy) | Pull (GitOps agenti) |
|---|---|---|
| Klaster kaliti | CI'da saqlanadi | Klasterdan chiqmaydi, agentga Git'ga faqat o'qish huquqi kerak |
| Drift | Keyingi deploy'gacha ko'rinmaydi | Agent uni doimiy topadi (OutOfSync) |
| Qo'lda o'zgarish | Jim yashaydi | Ko'rsatiladi yoki `selfHeal` bilan qaytariladi |
| "Nima ishlayapti?" | CI loglari | Git commit va agent holati |
| Rollback | Eski pipeline'ni qayta ishga tushirish | `git revert`, keyin avtomatik sync |

Pull modeli push'dan kuchliroq degani emas: u boshqa narsani ta'minlaydi. Push'da deploy hodisa ("pipeline ishladi"), pull'da esa holat ("klaster Git'ga mos"). Ikkinchisi drift va tiklanish uchun to'g'ri model.

### Reconcile sikli

Agent doimiy ravishda bitta ishni takrorlaydi:

1. Manbadan istalgan holatni oladi (Git commit'dagi manifestlar, kerak bo'lsa Kustomize yoki Helm render).
2. Klasterdagi joriy holatni o'qiydi.
3. Ikkalasini solishtiradi. Farq yo'q bo'lsa holat **Synced**, bor bo'lsa **OutOfSync**.
4. Sozlamaga qarab farqni qo'llaydi (**sync**), Git'dan olib tashlangan obyektlarni o'chiradi (**prune**) va klasterdagi qo'lda o'zgarishni qaytaradi (**self-heal**).

Uchala sozlama ham alohida va odatda default'da o'chiq: agent avval faqat ko'rsatadi, ishonch hosil bo'lgach avtomatlashtiriladi. 
### Argo CD va Flux

Ikkala vosita bir g'oyaning ikki realizatsiyasi. Ikkalasi ham klasterga CRD'lar bilan o'rnatiladi va Git manbasini kuzatadi.

**Argo CD**da bitta obyekt `Application` manba (repo, revision, path) va maqsadni (klaster, namespace) bog'laydi:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: web
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://git.example.com/platform/config.git
    targetRevision: main
    path: apps/web/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: web
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

`path` ichida `kustomization.yaml` bo'lsa Argo CD uni Kustomize bilan, `Chart.yaml` bo'lsa Helm bilan render qiladi: 77 va 78-darslardagi paketlash bu yerda to'g'ridan-to'g'ri ishlatiladi. `syncPolicy.automated` bo'lmasa sync qo'lda ishga tushiriladi (Application OutOfSync deb ko'rinadi, lekin tegilmaydi).

**Flux**da vazifa ikki controller'ga bo'lingan. `GitRepository` (source-controller) repo'ni oladi, `Kustomization` (kustomize-controller) undan manifestlarni olib klasterga qo'llaydi:

```yaml
apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata:
  name: config
  namespace: flux-system
spec:
  interval: 5m
  url: https://git.example.com/platform/config.git
  ref:
    branch: main
---
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: web
  namespace: flux-system
spec:
  interval: 10m
  sourceRef:
    kind: GitRepository
    name: config
  path: ./apps/web/overlays/prod
  prune: true
  wait: true
  timeout: 2m
```

Bu manifestlar Argo CD va Flux hujjatlaridan olingan shakl. Ikkala vosita bu muhitda o'rnatilmagan, shuning uchun YAML'lar klasterga qo'llanmagan va ularning chiqishini ko'rsata olmaymiz. Bu darsda real ishga tushirilgan narsa agentning yuragi: `kubectl diff -k` va `kubectl apply -k --prune` ketma-ketligi. Reconcile g'oyasini esa laboratoriya modelida TypeScript sikl bilan isbotlaymiz.

## Chuqurroq: sozlamalar, vaqt va chegaralar

### Sync, prune va selfHeal

Argo CD hujjatlariga ko'ra `syncPolicy.automated` uch qismdan iborat. Avtomatik sync Git'dagi yangi commit'ni klasterga qo'llaydi. `prune` yoqilmasa Git'dan olib tashlangan resurs klasterda qoladi, chunki Argo CD default'da hech narsani o'chirmaydi. `selfHeal` yoqilmasa klasterdagi qo'lda o'zgarish ilovani OutOfSync qiladi, lekin qaytarilmaydi: avtomatik sync faqat Git tomonidagi o'zgarishda ishga tushadi. `selfHeal` yoqilganda qo'lda o'zgarish tuzatiladi (hujjatlarda self-heal timeout default 5 soniya, `--self-heal-timeout-seconds` bilan sozlanadi). Yana bir himoya `allowEmpty`: default'da avtomatik sync bo'sh manbani (masalan noto'g'ri `path` yoki tasodifan o'chib ketgan fayllar) klasterga qo'llamaydi, aks holda hamma narsa prune bo'lardi. Mashqda aynan shu himoyani yozasiz.

Hujjatlarda yana bir qoida bor: avtomatik sync bitta commit SHA va parametrlar juftligi uchun faqat bir marta urinadi va xato bergan sync'ni o'sha commit uchun qayta urmaydi; yangi commit yoki qo'lda sync kerak. Avtomatik sync yoqilganda rollback (`argocd app rollback`) default'da rad etiladi, chunki agent baribir Git'dagi holatga qaytaradi. Rollback Git'da bo'ladi.

Flux'da bu sozlamalar boshqacha nomlangan. `Kustomization.spec.prune` majburiy boolean maydon: yoqilsa oldin qo'llangan, lekin joriy manbada yo'q obyektlar o'chiriladi va Kustomization o'chirilganda ham u qo'llagan hamma obyekt tozalanadi. `spec.interval` Kustomization qancha vaqtda qayta reconcile bo'lishini belgilaydi va "mavjud drift'ni tuzatish" ham shu sikl bilan bog'liq (hujjatda minimal qiymat 60 soniya tavsiya etiladi). `retryInterval` faqat xato bo'lgan reconcile'ni qayta urinish oralig'i, berilmasa `interval`ga teng. `wait: true` qo'llangan hamma obyektning tayyor bo'lishini kutadi (aks holda Kustomization faqat "apply qilindi"da Ready bo'ladi), `timeout` esa bu amallarning umumiy vaqtini cheklaydi. `suspend: true` reconcile'ni vaqtincha to'xtatadi.

### Vaqt: polling, webhook va interval

Agent "doimiy" kuzatadi, lekin Git'ni har soniya o'qimaydi. Argo CD hujjatlariga ko'ra default'da repo'ni har 120 soniyada (`timeout.reconciliation`), ustiga 60 soniyagacha jitter qo'shib so'raydi, ya'ni commit 3 daqiqagacha ko'rinmay turishi mumkin. Tezlashtirish uchun Git provayderidan webhook sozlanadi; polling'ni butunlay o'chirish ham mumkin (qiymat 0), lekin shunda webhook ishonchli bo'lishi shart. Flux'da `GitRepository.spec.interval` majburiy maydon va uni siz tanlaysiz. Hujjatga ko'ra spec o'zgarganda (generation) yoki source revision o'zgarganda Kustomization reconcile'i interval oynasini kutmasdan darhol ishlaydi.

Drift'ni tuzatish kechikishi shu interval bilan chegaralangan (Misol'dagi ikkinchi blok). Interval kalta bo'lsa Git va API server yuklanadi, shuning uchun ko'p jamoalar uzunroq polling va webhook'ni birga qo'llaydi.

### Faqat Git'da yozilgan maydonlar tenglashtiriladi

Agent klasterdagi hamma narsani Git bilan teng qilmaydi: u faqat Git manifestida **e'lon qilingan** maydonlarni solishtiradi. Real `kubectl apply -k` bilan buni ko'ramiz: qo'lda qo'shilgan `owner` annotation'i Git'da yo'q va sync'dan keyin ham qoladi, e'lon qilingan `replicas` esa qaytadi. Bu ikki tomonlama oqibat beradi. Yaxshi tomoni: boshqa controller'lar yozgan maydonlar (status, default'lar, mutating webhook qo'shgan sidecar) drift emas. Yomon tomoni: HPA (71-dars) `replicas`ni o'zgartirsa va Git'da ham `replicas` yozilgan bo'lsa agent va HPA bir-birini cheksiz bosib ketadi. Qoida: boshqa controller boshqaradigan maydonni Git'da yozmang yoki agentning "bu maydonni e'tiborsiz qoldir" mexanizmidan foydalaning (Argo CD'da `ignoreDifferences`).

### Prune ko'rinmas obyektni topishi kerak

`kubectl diff -k` Git'da **bor** obyektlarni klaster bilan solishtiradi. Git'dan olib tashlangan obyektni u ko'rmaydi: real klasterda `configmap.yaml` olib tashlangandan keyin ham `status: Synced` chiqdi, lekin `web-config` hali klasterda turardi va faqat `--prune` uni o'chirdi. Shuning uchun agentga "qaysi obyektlarni men yaratgan edim" degan yozuv kerak: `kubectl apply --prune` bunga label selector (`-l app.kubernetes.io/managed-by=l80-sync`) ishlatadi, Flux qo'llagan obyektlar ro'yxatini Kustomization holatida saqlaydi (garbage collection shu ro'yxat bilan ishlaydi). Selector noto'g'ri bo'lsa prune begona obyektni o'chiradi, shu sababli prune'ni ishonch hosil bo'lgandan keyin yoqing va `kubectl apply --prune` da `--prune-allowlist` bilan turlarni aniq cheklang.

### Rollback Git'da

GitOps'da rollback klasterdagi buyruq emas, Git tarixidagi amal: `git revert` yangi commit yaratadi, agent uni sync qiladi va tarix hech narsani yo'qotmaydi. Klasterda qo'lda `kubectl rollout undo` qilsangiz Git bilan ziddiyat paydo bo'ladi va `selfHeal` yoki keyingi sync uni bosib ketadi. Real klasterda `git revert` replikani 3 dan 2 ga qaytardi va o'chirilgan ConfigMap'ni qayta yaratdi.

## Misol: reconcile sikli modelda va real klasterda

Birinchi blok agentning yuragini yozadi: `plan` Git va klasterni solishtiradi, `sync` rejani qo'llaydi. "Git" bu yerda ikkita YAML. `gitops/managed` label'i agent boshqaradigan obyektlarni belgilaydi (real klasterda ham aynan shunday: `app.kubernetes.io/managed-by`). Modelda `c.api` orqali o'qish, yaratish, patch va o'chirish ishlaydi, shuning uchun sikl real agent kabi API'ga murojaat qiladi.

```ops run
const { Cluster } = ops.k8s;
const isObj = (v: any) => v !== null && typeof v === "object" && !Array.isArray(v);
// live obyekt want'dagi har maydonni o'z ichiga oladimi (live'da status va default'lar bo'lishi mumkin)
const covers = (live: any, want: any): boolean =>
  isObj(want) ? isObj(live) && Object.keys(want).every((k) => covers(live[k], want[k]))
  : Array.isArray(want) ? Array.isArray(live) && want.length === live.length && want.every((w, i) => covers(live[i], w))
  : live === want;

// "Git": istalgan holat. gitops/managed label'i bilan belgilangan obyektlar sync'ga tegishli.
const git = [`apiVersion: apps/v1
kind: Deployment
metadata: { name: web, labels: { gitops/managed: "true" } }
spec:
  replicas: 3
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
      - name: web
        image: nginx:1.27
        resources: { requests: { cpu: 100m, memory: 64Mi } }`,
`apiVersion: v1
kind: ConfigMap
metadata: { name: web-config, labels: { gitops/managed: "true" } }
data: { LOG_LEVEL: info }`].map((t) => ops.yaml.parse(t));

type Act = { op: "create" | "update" | "prune"; kind: string; name: string };
function plan(c: any, desired: any[], prune: boolean): Act[] {
  const acts: Act[] = [];
  for (const want of desired) {
    let live: any = null;
    try { live = c.api.get(want.kind, want.metadata.name); } catch {}
    const { metadata, ...body } = want;
    if (!live) acts.push({ op: "create", kind: want.kind, name: metadata.name });
    else if (!covers(live, body) || !covers(live.metadata, { labels: metadata.labels })) acts.push({ op: "update", kind: want.kind, name: metadata.name });
  }
  if (prune) for (const kind of ["Deployment", "ConfigMap"])
    for (const live of c.api.list(kind).items)
      if (live.metadata.labels?.["gitops/managed"] === "true" && !desired.some((d) => d.kind === kind && d.metadata.name === live.metadata.name))
        acts.push({ op: "prune", kind, name: live.metadata.name });
  return acts;
}
function sync(c: any, desired: any[], acts: Act[]) {
  for (const a of acts) {
    const want = desired.find((d) => d.kind === a.kind && d.metadata.name === a.name);
    if (a.op === "create") c.api.create(want);
    else if (a.op === "update") c.api.patch(a.kind, a.name, want);
    else c.api.delete(a.kind, a.name);
  }
}

const c = new Cluster({ seed: 1 });
c.app("nginx:1.27", { startup: 1 });
function loop(title: string, prune: boolean) {
  title = title.padEnd(22);
  const acts = plan(c, git, prune);
  console.log(`${title}: ${acts.length ? "OutOfSync " + acts.map((a) => `${a.op} ${a.kind}/${a.name}`).join(", ") : "Synced"}`);
  sync(c, git, acts); c.run(5);
}
loop("1. birinchi sync", true);
loop("2. qayta sync   ", true);
c.scale("deployment", "web", 8);                                   // kimdir qo'lda o'zgartirdi
c.patch("configmap", "web-config", { data: { LOG_LEVEL: "debug" } });
c.api.create(`apiVersion: v1\nkind: ConfigMap\nmetadata: { name: temp, labels: { gitops/managed: "true" } }\ndata: { x: "1" }`);
c.patch("deployment", "web", { metadata: { annotations: { owner: "sre-ali" } } }); // Git'da yo'q maydon
loop("3. drift, prune=false", false);
loop("4. drift, prune=true ", true);
console.log(c.kubectl("get deploy,cm", { quiet: true }));
console.log("owner annotation:", c.get("Deployment", "web").metadata.annotations.owner);
```

```text
1. birinchi sync      : OutOfSync create Deployment/web, create ConfigMap/web-config
2. qayta sync         : Synced
3. drift, prune=false : OutOfSync update Deployment/web, update ConfigMap/web-config
4. drift, prune=true  : OutOfSync prune ConfigMap/temp
NAME                  READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/web   3/3     3            3           20s

NAME                   DATA   AGE
configmap/web-config   1      20s
owner annotation: sre-ali
```

Birinchi sync ikkala obyektni yaratadi, ikkinchisi `Synced` (hech narsa qilmaydi: sikl idempotent). Keyin uchta qo'lda o'zgarish qilinadi: replika 8 ga, `LOG_LEVEL` `debug` ga o'zgartirildi, Git'da yo'q `temp` ConfigMap yaratildi, plus Git'da yo'q `owner` annotation qo'shildi. `prune=false` bilan faqat ikki `update` qaytadi (drift tuzatildi, `temp` tegilmay qoldi). `prune=true` bilan keyingi o'tishda `temp` o'chadi. `owner` annotation'i esa oxirigacha saqlandi: Git'da e'lon qilinmagan maydon drift emas. Bu real `kubectl apply -k` natijasiga mos, pastda tekshiramiz.

Ikkinchi blok vaqtni qo'shadi: agent faqat har `interval` soniyada Git'ni ko'radi. Bir xil voqealar ketma-ketligi ikki rejimda ishga tushadi: `selfHeal` o'chiq (faqat yangi commit sync qilinadi) va yoqiq. Voqealar: t=20 da kimdir replikani 8 ga o'zgartiradi, t=45 da Git'ga yangi commit tushadi (image 1.28).

```ops run
const { Cluster } = ops.k8s;
const isObj = (v: any) => v !== null && typeof v === "object" && !Array.isArray(v);
const covers = (live: any, want: any): boolean =>
  isObj(want) ? isObj(live) && Object.keys(want).every((k) => covers(live[k], want[k]))
  : Array.isArray(want) ? Array.isArray(live) && want.length === live.length && want.every((w, i) => covers(live[i], w))
  : live === want;
const manifest = (replicas: number, image: string) => `apiVersion: apps/v1
kind: Deployment
metadata: { name: web, labels: { gitops/managed: "true" } }
spec:
  replicas: ${replicas}
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
      - name: web
        image: ${image}
        resources: { requests: { cpu: 100m, memory: 64Mi } }`;

// Git tarixi: har commit to'liq istalgan holat. HEAD o'zgarsa yangi commit.
const history: string[] = [manifest(3, "nginx:1.27")];
const head = () => history.length - 1;

function run(selfHeal: boolean, interval: number) {
  const c = new Cluster({ seed: 1 });
  c.app("nginx:1.27", { startup: 1 }).app("nginx:1.28", { startup: 1 });
  const log: string[] = [];
  let synced = -1;                         // oxirgi sync qilingan commit
  const events: [number, () => void][] = [
    [20, () => { c.scale("deployment", "web", 8); log.push(`t=20  qo'lda: replicas=8 (drift)`); }],
    [45, () => { history.push(manifest(3, "nginx:1.28")); log.push(`t=45  yangi commit #${head()}: image 1.28`); }],
  ];
  for (let t = 0; t <= 120; t++) {
    events.filter(([at]) => at === t).forEach(([, f]) => f());
    if (t % interval === 0) {
      const want = ops.yaml.parse(history[head()]);
      const live = (() => { try { return c.api.get("Deployment", "web"); } catch { return null; } })();
      const outOfSync = !live || !covers(live, { spec: want.spec });
      const newCommit = synced !== head();
      if (outOfSync && (newCommit || selfHeal)) {
        live ? c.api.patch("Deployment", "web", want) : c.api.create(want);
        synced = head();
        log.push(`t=${String(t).padEnd(3)} sync: commit #${head()} (${newCommit ? "yangi commit" : "selfHeal"})`);
      } else if (outOfSync) log.push(`t=${String(t).padEnd(3)} OutOfSync, lekin avtomatik tuzatilmaydi`);
    }
    c.run(1);
  }
  const d = c.get("Deployment", "web");
  log.push(`oxiri: replicas=${d.spec.replicas} image=${d.spec.template.spec.containers[0].image}`);
  return log;
}
for (const [name, heal] of [["selfHeal=false", false], ["selfHeal=true", true]] as const) {
  history.length = 1;
  console.log(`== ${name}, interval=30s`);
  console.log(run(heal, 30).join("\n"));
}
```

```text
== selfHeal=false, interval=30s
t=0   sync: commit #0 (yangi commit)
t=20  qo'lda: replicas=8 (drift)
t=30  OutOfSync, lekin avtomatik tuzatilmaydi
t=45  yangi commit #1: image 1.28
t=60  sync: commit #1 (yangi commit)
oxiri: replicas=3 image=nginx:1.28
== selfHeal=true, interval=30s
t=0   sync: commit #0 (yangi commit)
t=20  qo'lda: replicas=8 (drift)
t=30  sync: commit #0 (selfHeal)
t=45  yangi commit #1: image 1.28
t=60  sync: commit #1 (yangi commit)
oxiri: replicas=3 image=nginx:1.28
```

`selfHeal=false` rejimida t=30 da agent drift'ni ko'radi, lekin tegmaydi, replika 8 bo'lib qoladi. Faqat t=60 da yangi commit sync qilinganda manifestdagi `replicas: 3` ham qo'llanadi, ya'ni drift tasodifan, commit bilan birga tuzaladi. `selfHeal=true` rejimida t=30 da replika qaytadi, yangi commit esa t=60 da qo'llanadi: 45 dan 60 gacha kechikish interval (30 s) tufaylidir. Model soddalashtirilgan: Argo CD'da selfHeal polling'ga bog'liq emas, klaster hodisalariga reaksiya beradi (yuqorida aytilgan 5 soniyalik timeout), webhook ham yo'q. Lekin "sikl faqat interval bilan uyg'onadi" xulosasi Flux'ga to'g'ridan-to'g'ri mos.

### Real klaster: pull siklining yadrosi

Argo CD va Flux bu muhitda yo'q, lekin ularning yadrosini k3s klasterda ishga tushiramiz. Lokal Git repo (`/tmp/l80/repo`) ichida `apps/web` papkasida Kustomize bor: Deployment (`replicas: 2`, `nginx:1.27-alpine`) va ConfigMap, `labels` bilan hamma obyektga `app.kubernetes.io/managed-by: l80-sync` qo'yiladi. Reconcile skripti:

```bash
cat /tmp/l80/sync.sh
```

```text
#!/bin/bash
# Bitta reconcile iteratsiyasi: Git'dagi holat (apps/web) klasterga tenglashtiriladi
cd /tmp/l80/repo
echo "commit: $(git rev-parse --short HEAD) $(git log -1 --format=%s)"
if kubectl diff -k apps/web > /tmp/l80/diff.out 2>/dev/null; then echo "status: Synced"; else
  echo "status: OutOfSync"
  grep -E '^[-+] +(replicas|LOG_LEVEL):|^[-+]kind:' /tmp/l80/diff.out | sed 's/^/  diff /'
fi
kubectl apply -k apps/web --prune -l app.kubernetes.io/managed-by=l80-sync \
  --prune-allowlist=core/v1/ConfigMap --prune-allowlist=apps/v1/Deployment
```

Skript haqiqiy agent emas (sikl yo'q, uni qo'lda ishga tushiramiz), lekin qadamlar bir xil: Git holatini o'qish, `kubectl diff -k` bilan solishtirish, `apply -k --prune` bilan qo'llash. Birinchi o'tish bo'sh namespace'ni (`l80`) to'ldiradi, ikkinchisi hech narsa o'zgartirmaydi:

```bash
/tmp/l80/sync.sh; echo ---; /tmp/l80/sync.sh
kubectl -n l80 get deploy,cm -l app.kubernetes.io/managed-by=l80-sync
```

```text
commit: bc2526f web: 2 replika, LOG_LEVEL=info
status: OutOfSync
  diff +kind: Deployment
  diff +  replicas: 2
  diff +  LOG_LEVEL: info
  diff +kind: ConfigMap
configmap/web-config created
deployment.apps/web created
---
commit: bc2526f web: 2 replika, LOG_LEVEL=info
status: Synced
configmap/web-config unchanged
deployment.apps/web unchanged
NAME                  READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/web   0/2     2            0           1s

NAME                   DATA   AGE
configmap/web-config   1      1s
```

Birinchi o'tishda diff `+kind: Deployment`, `+replicas: 2`, `+LOG_LEVEL: info` va `+kind: ConfigMap` qatorlarini beradi: hamma narsa yangi. Ikkinchi o'tishda `status: Synced` va `unchanged`: apply idempotent. Endi drift. Navbatchi muhandis replikani 5 ga, `LOG_LEVEL`ni `debug` ga o'zgartirdi va Git'da yo'q `owner` annotation qo'shdi, keyin skript ishga tushdi:

```bash
kubectl -n l80 scale deploy/web --replicas=5
kubectl -n l80 patch cm web-config --type merge -p '{"data":{"LOG_LEVEL":"debug"}}'
kubectl -n l80 annotate deploy/web owner=sre-ali
/tmp/l80/sync.sh
kubectl -n l80 get deploy web -o jsonpath='replicas={.spec.replicas} owner={.metadata.annotations.owner}{"\n"}'
```

```text
deployment.apps/web scaled
configmap/web-config patched
deployment.apps/web annotated
---
commit: bc2526f web: 2 replika, LOG_LEVEL=info
status: OutOfSync
  diff -  replicas: 5
  diff +  replicas: 2
  diff -  LOG_LEVEL: debug
  diff +  LOG_LEVEL: info
configmap/web-config configured
deployment.apps/web configured
---
replicas=2 owner=sre-ali
LOG_LEVEL=info
```

Diff aynan o'zgargan ikki qiymatni ko'rsatdi (`-  replicas: 5`, `+  replicas: 2`; `-  LOG_LEVEL: debug`, `+  LOG_LEVEL: info`) va apply ikkalasini qaytardi. `owner=sre-ali` esa qoldi: Git'da e'lon qilinmagan maydon drift emas, model bilan bir xil natija.

Endi Git'ga yangi commit: replika 3 ga, `configmap.yaml` repo'dan olib tashlandi. Avval prune'siz `kubectl apply -k`, keyin skript:

```bash
kubectl apply -k apps/web
kubectl -n l80 get cm -l app.kubernetes.io/managed-by=l80-sync
/tmp/l80/sync.sh
kubectl -n l80 get cm -l app.kubernetes.io/managed-by=l80-sync
```

```text
deployment.apps/web configured
NAME         DATA   AGE
web-config   1      14s
---
commit: ac8ddff web: 3 replika, configmap olib tashlandi
status: Synced
deployment.apps/web unchanged
configmap/web-config pruned
No resources found in l80 namespace.
```

`apply -k` prune'siz Deployment'ni yangiladi, lekin `web-config` klasterda qoldi (14 soniyalik). Skript esa `status: Synced` dedi (diff Git'da yo'q obyektni ko'rmaydi) va shunga qaramay `configmap/web-config pruned` chiqardi: o'chirish `--prune` ning ishi. Eng muhim saboq: "Synced" holati va "klaster toza" holati bir narsa emas, agent obyektlar ro'yxatini alohida kuzatishi kerak. Oxirgi qadam: bu commit xato edi, `git revert`:

```bash
git revert --no-edit HEAD
git log --oneline
/tmp/l80/sync.sh
kubectl -n l80 get deploy,cm -l app.kubernetes.io/managed-by=l80-sync
```

```text
0190d79 Revert "web: 3 replika, configmap olib tashlandi"
ac8ddff web: 3 replika, configmap olib tashlandi
bc2526f web: 2 replika, LOG_LEVEL=info
---
commit: 0190d79 Revert "web: 3 replika, configmap olib tashlandi"
status: OutOfSync
  diff -  replicas: 3
  diff +  replicas: 2
  diff +  LOG_LEVEL: info
  diff +kind: ConfigMap
configmap/web-config created
deployment.apps/web configured
NAME                  READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/web   2/2     2            2           21s

NAME                   DATA   AGE
configmap/web-config   1      6s
```

Revert yangi commit yaratdi (tarix saqlandi), keyingi sync replikani 3 dan 2 ga qaytardi va ConfigMap'ni qayta yaratdi. Rollback klasterda emas, Git'da bo'ldi.

### Mashq: reconcile rejasi

Agentning "miyasini" sof funksiya sifatida yozing: `diffState` Git'dagi va klasterdagi holatni solishtirib `create`, `update` va `prune` ro'yxatlarini qaytaradi. `covers` yordamchisi tayyor (live'dagi qo'shimcha maydonlar drift emas), siz uch ro'yxatni to'ldirasiz va ikki himoyani qo'shasiz: `managed` bo'lmagan obyektga tegmaslik va bo'sh Git'da prune qilmaslik.

```ops run
const isObj = (v: any) => v !== null && typeof v === "object" && !Array.isArray(v);
// live want'dagi har maydonni o'z ichiga oladimi (live'da status va default'lar bo'lishi mumkin)
const covers = (live: any, want: any): boolean =>
  isObj(want) ? isObj(live) && Object.keys(want).every((k) => covers(live[k], want[k]))
  : Array.isArray(want) ? Array.isArray(live) && want.length === live.length && want.every((w, i) => covers(live[i], w))
  : live === want;

type Live = Record<string, { managed: boolean; spec: any }>;

// desired: Git'dagi holat { "Deployment/web": spec }, live: klasterdagi holat.
// create: live'da yo'q; update: bor, lekin desired'ni qamramaydi; prune: managed, desired'da yo'q.
function diffState(desired: Record<string, any>, live: Live, opts: { prune: boolean }) {
  const create: string[] = [], update: string[] = [], prune: string[] = [];
  // TODO: create, update va prune ro'yxatlarini to'ldiring (har biri alifbo tartibida)
  return { create, update, prune };
}

const desired = { "ConfigMap/cfg": { data: { LOG_LEVEL: "info" } }, "Deployment/web": { replicas: 3 } };
const live: Live = {
  "Deployment/web": { managed: true, spec: { replicas: 8, paused: false } },
  "ConfigMap/temp": { managed: true, spec: { data: { x: "1" } } },
  "Secret/tls": { managed: false, spec: {} },
};
console.log(JSON.stringify(diffState(desired, live, { prune: true })));
```

```ops test
check("yo'q obyekt create, farq qilgan update, boshqasi tegilmaydi", () => {
  const r = diffState({ "Deployment/web": { replicas: 3 }, "ConfigMap/cfg": { data: { a: "1" } } }, { "Deployment/web": { managed: true, spec: { replicas: 8 } } }, { prune: false });
  return ops.canonical(r) === ops.canonical({ create: ["ConfigMap/cfg"], update: ["Deployment/web"], prune: [] });
});
check("live'dagi qo'shimcha maydonlar (status, default) drift emas", () => {
  const r = diffState({ "Deployment/web": { replicas: 3, template: { image: "nginx:1.27" } } }, { "Deployment/web": { managed: true, spec: { replicas: 3, paused: false, status: { ready: 3 }, template: { image: "nginx:1.27", pullPolicy: "IfNotPresent" } } } }, { prune: true });
  return r.create.length === 0 && r.update.length === 0 && r.prune.length === 0;
});
check("prune faqat managed obyektni va faqat prune=true bo'lganda o'chiradi", () => {
  const live = { "ConfigMap/temp": { managed: true, spec: {} }, "Secret/tls": { managed: false, spec: {} }, "Deployment/web": { managed: true, spec: { replicas: 1 } } };
  const d = { "Deployment/web": { replicas: 1 } };
  return diffState(d, live, { prune: false }).prune.length === 0 && ops.canonical(diffState(d, live, { prune: true }).prune) === ops.canonical(["ConfigMap/temp"]);
});
check("Git bo'sh bo'lsa prune qilinmaydi (allowEmpty himoyasi)", () => {
  const r = diffState({}, { "Deployment/web": { managed: true, spec: { replicas: 3 } } }, { prune: true });
  return r.prune.length === 0;
});
check("massiv uzunligi farq qilsa update, natija alifbo tartibida", () => {
  const live = { "Service/b": { managed: true, spec: { ports: [80] } }, "Service/a": { managed: true, spec: { ports: [80, 443] } } };
  const r = diffState({ "Service/b": { ports: [80, 443] }, "Service/a": { ports: [80] }, "Service/c": {}, "Service/0": {} }, live, { prune: true });
  return ops.canonical(r) === ops.canonical({ create: ["Service/0", "Service/c"], update: ["Service/a", "Service/b"], prune: [] });
});
```

## Qachon qo'llamaslik kerak

**Bitta kichik servis, bitta muhit.** Agar jamoada bitta servis, bitta klaster va oddiy CI bor bo'lsa, Argo CD yoki Flux o'rnatish va ularni yangilab turish qo'shimcha ish. `kubectl apply -k` yoki `helm upgrade` bilan CI'dan deploy qilish yetarli bo'lishi mumkin. GitOps drift muammosi haqiqatan bo'lganda yoki ko'p klaster va ko'p jamoa bo'lganda o'zini oqlaydi.

**Git intizomi yo'q jamoa.** Agent Git'ni haqiqat deb hisoblaydi. Agar manifestlar PR review'siz, himoyasiz branch'ga tushsa, yoki hamma `main`ga to'g'ridan-to'g'ri push qilsa, avtomatik sync xatoni ham tez va hamma joyga yetkazadi. `prune` va `selfHeal` ni yoqishdan oldin branch himoyasi va review kerak.

**Tez-tez qo'lda o'zgaradigan holat.** Ma'lumotlar bazasi migratsiyalari, bir martalik buyruqlar, HPA yoki operator boshqaradigan maydonlar Git'da deklarativ yozilmaydi. Ularni majburan Git'ga solish agent bilan doimiy to'qnashuv beradi. Bunday maydonlarni manifestdan olib tashlang yoki e'tiborsiz qoldirish qoidasi bilan chiqarib qo'ying.

**Secret'larni oddiy YAML'da saqlash.** GitOps "hamma narsa Git'da" degani emas. Git tarixi o'chmaydi (tamoyilning o'zi shu), shuning uchun ochiq sir bir marta tushsa abadiy qoladi. Secret'lar shifrlangan holda (SOPS, Sealed Secrets) yoki tashqi manbaga havola sifatida (External Secrets) saqlanadi, bu 115-darsda.

## Production'da

- Ilova kodi va konfiguratsiya repo'sini ajrating. CI image'ni yig'ib, yangi tag'ni config repo'ga commit qiladi (yoki PR ochadi), agent esa faqat config repo'ni kuzatadi. Shunda deploy tarixi Git tarixiga teng.
- Config repo'da branch himoyasi va majburiy review qo'ying: har production o'zgarishi PR orqali o'tadi. `targetRevision` uchun production'da branch yoki tag'ni aniq belgilang (muhitlar bo'ylab o'tkazish 81-darsda).
- Avval faqat `automated` (yoki qo'lda sync), keyin `prune`, oxirida `selfHeal` yoqing. `prune` yoqishdan oldin qaysi obyektlar o'chishini ko'rib chiqing, `allowEmpty` himoyasini o'chirmang.
- Agent holati monitoring'da bo'lsin: OutOfSync uzoq turgan, sync xato bergan, reconcile to'xtab qolgan ilovalar uchun alert. Argo CD'da notifications, Flux'da Alert va Provider obyektlari bor. Flux'da `Ready=False` va Argo CD'da `Degraded` yoki `Missing` ni kuzating.
- Agentning o'z huquqini cheklang: Argo CD'da `AppProject` bilan qaysi repo, namespace va resurs turiga yozish mumkinligini, Flux'da namespace bo'yicha service account'ni belgilang. Agent klasterda keng huquqli aktor, uning kirish huquqi eng ehtiyot talab qiladigan joy (RBAC, 116-dars).
- HPA va boshqa controller boshqaradigan maydonlarni Git'da yozmang yoki `ignoreDifferences` kabi qoida bering. Aks holda agent va controller bir-birini cheksiz bosib ketadi.
- Rollback faqat Git'da (`git revert`). Argo CD'da avtomatik sync yoqilganda `argocd app rollback` rad etiladi, qo'lda klaster tahriri esa `selfHeal` bilan qaytariladi.

## Xulosa

- GitOps: istalgan holat Git'da deklarativ saqlanadi (versioned and immutable), klaster ichidagi agent uni o'zi tortib oladi va klaster holatini unga uzluksiz tenglashtiradi (OpenGitOps to'rt tamoyili).
- Pull modeli klaster kalitini CI'dan chiqarib tashlaydi va drift'ni ko'rinadigan qiladi: Git va klaster farqi OutOfSync, tenglashgan holat Synced.
- Sync, prune va selfHeal alohida sozlamalar va default'da o'chiq. Prune'siz Git'dan olib tashlangan obyekt klasterda qoladi (real klasterda ko'rdik), selfHeal'siz qo'lda o'zgarish OutOfSync sifatida qoladi.
- Faqat Git'da e'lon qilingan maydonlar tenglashtiriladi: qo'shimcha annotation qoladi, HPA boshqaradigan `replicas`ni esa Git'da yozmaslik kerak.
- Agent Git'ni interval bilan o'qiydi (Argo CD default 120 s + 60 s gacha jitter, Flux'da `interval` majburiy), webhook reaksiyani tezlashtiradi. Rollback `git revert` bilan, klasterda emas Git'da qilinadi.
- Argo CD `Application` yoki Flux `GitRepository` + `Kustomization` bilan ishlaydi va Kustomize/Helm manbalarini o'zi render qiladi (77-79 darslar). Keyingi dars: muhitlar bo'ylab promotion (81).
