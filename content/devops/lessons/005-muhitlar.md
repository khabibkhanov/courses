---
n: 5
slug: muhitlar
title: "Muhitlar: dev, staging, production va dev/prod parity"
summary: "Muhit (deploy) kod, config, infratuzilma va ma'lumotning birikmasi. Odatiy zanjir: lokal, CI, preview, staging, production va har birining vazifasi. Dev/prod parity (vaqt, odamlar va asboblar bo'shliqlari), build once va promotion: bir xil image digest turli config bilan. Config qatlamlari (base + overlay) va muhitlar farqini o'lchash, NODE_ENV tuzog'i, branch-per-environment anti-pattern. GitHub Actions environments: required reviewers, deployment branches, wait timer va environment secrets. Real k3s'da bir xil image digest ikki namespace'da turli ConfigMap bilan, laboratoriyada config farqi va CI himoya qoidalari."
duration: 55
sources:
  - id: twelve-factor
    note: "III Config (deploy'lar), X Dev/prod parity (uch bo'shliq va backing service'lar)"
  - id: cd-book
    note: "Deployment pipeline: bir marta build, bir xil artifact har muhitda, muhitlar orasida promotion"
  - id: devops-handbook
    note: "Production'ga o'xshash muhitlarni talab bo'yicha yaratish, muhitlar bir xil mexanizm bilan quriladi"
  - id: gha-syntax
    note: "`jobs.<job_id>.environment` kaliti"
  - id: gha-environments
    note: "Environment: himoya qoidalari (required reviewers, wait timer, deployment branches) va environment secret'lari"
quiz:
  - q: "Jamoa staging'da `NODE_ENV=staging`, production'da `NODE_ENV=production` o'rnatdi. Nega bu muammo?"
    options:
      - "Node.js `staging` qiymatini qabul qilmaydi va ishga tushmaydi"
      - "Kutubxonalar `NODE_ENV` ni faqat `production` yoki boshqa (development) deb ajratadi: staging production'dan boshqa kod yo'li va sozlamalarni ishlatadi, shuning uchun staging production'ni to'liq tasdiqlay olmaydi. Muhit nomi uchun alohida o'zgaruvchi (masalan `APP_ENV`) kerak"
      - "`NODE_ENV` faqat testlar uchun ishlatiladi"
      - "Muammo yo'q, `NODE_ENV` ixtiyoriy matn va hech narsaga ta'sir qilmaydi"
    answer: 1
    explain: "Node.js qiymatni tekshirmaydi, lekin ko'p kutubxona (va `npm install --omit=dev` kabi asboblar) `production` ni alohida rejim sifatida o'qiydi. Staging production kodining sinovi bo'lgani uchun u ham `NODE_ENV=production` bilan ishlashi kerak, muhit nomi esa alohida config'da turadi."
  - q: "Laboratoriyadagi config jadvalida `queue.url` staging'da `redis://localhost:6379`, production'da `redis://prod-queue:6379`. Bu qatorda nima xavfli?"
    options:
      - "Production URL'ida `prod` so'zi bor, bu sir bo'lishi kerak"
      - "Redis portini `6379` dan o'zgartirish kerak"
      - "Hech narsa: muhitlar farq qilishi kerak"
      - "Staging overlay'da `queue.url` o'zgartirilmagan: u base'dagi lokal qiymatda qolgan. Konteyner ichida `localhost` shu konteynerning o'zi, shuning uchun staging navbatga ulanmaydi (yoki boshqa narsaga ulanadi) va staging production uchun ishonchli sinov emas"
    answer: 3
    explain: "Muhit farqi bo'lishi kerak (host, parol), lekin u ongli va to'liq bo'lishi kerak. Overlay'da unutilgan qiymat base'dagi dev qiymatida qolib, farq jadvalida shu tariqa ko'rinadi. Shu sababli farqlar ro'yxati ko'riladi va muhit uchun majburiy kalitlar tekshiriladi."
  - q: "Real kubectl chiqishida `l5-staging` va `l5-production` namespace'larida pod'lar bir xil `imageID` (sha256 digest) bilan, lekin turli `LOG_LEVEL` va `DATABASE_HOST` bilan ishladi. Bu qaysi tamoyilni ko'rsatadi?"
    options:
      - "Build once, deploy many: artifact o'zgarmas va bir xil, muhitlar orasidagi farq faqat config'da. Production'da ishga tushadigan baytlar staging'da sinalgan baytlar"
      - "Har muhit uchun alohida image build qilish kerak"
      - "Config image ichiga yozilishi kerak, shunda u o'zgarmaydi"
      - "Namespace'lar bir xil digest berishi tasodif"
    answer: 0
    explain: "Config'ni image'dan tashqarida (ConfigMap, env) tutish va bir digest'ni promote qilish staging sinovini production uchun haqiqiy qiladi. Muhit uchun alohida build har safar boshqa baytlarni chiqaradi va sinov ma'nosini yo'qotadi."
  - q: "GitHub Actions'da `production` environment uchun required reviewer va environment secrets sozlangan. `deploy` job'i `environment: production` ni ko'rsatgan. Environment secrets job'ga qachon ochiladi?"
    options:
      - "Workflow boshlanishi bilan, job navbatga qo'yilgan zahoti"
      - "Faqat `main` branch'da, reviewer'dan qat'i nazar"
      - "Job'ga protection rules (masalan reviewer tasdig'i) o'tgandan keyin; rule'lar o'tmaguncha job ishga tushmaydi va secret'larni ko'ra olmaydi"
      - "Hech qachon, environment secrets repository secrets'ga aylantirilishi kerak"
    answer: 2
    explain: "GitHub hujjatiga ko'ra environment'ga murojaat qilgan job protection rule'larga amal qilmaguncha ishga tushmaydi va uning secret'lariga kira olmaydi. Laboratoriyada ham production job'i tasdiq kutdi (umumiy davomiylikda 600 soniya) va `release/1.5` branch'idan bloklandi."
  - q: "Staging'da 200 ta qator, production'da 50 million qator bor. Migratsiya staging'da bir soniyada o'tdi, production'da jadvalni 40 daqiqa bloklab qo'ydi. Parity haqida nima deyish to'g'ri?"
    options:
      - "Staging'ni production bilan bir xil qilish kerak: 50 million qatorli nusxa, xarajatga qaramasdan"
      - "Staging shuning uchun foydasiz va uni o'chirish kerak"
      - "Bu faqat migratsiya xatosi, parity bilan aloqasi yo'q"
      - "Ma'lumot hajmi to'liq tenglashtirib bo'lmaydigan bo'shliq; uni hajmi production'ga yaqin sintetik yoki maskalangan ma'lumot bilan va xavfsiz migratsiya texnikasi (expand/contract) bilan yopish kerak, staging esa baribir kerak"
    answer: 3
    explain: "Parity maqsad, absolyut shart emas: hajm, trafik va uchinchi tomon integratsiyalari staging'da to'liq takrorlanmaydi. Bunday farqlar ma'lum bo'lsa, ularga qarshi vosita tanlanadi (katta ma'lumotli sinov, 41-darsdagi expand/contract, canary va flag). Maskalanmagan production ma'lumotini nusxalash esa maxfiylik xavfi."
  - q: "Loyihada dev muhitida SQLite, production'da PostgreSQL ishlatiladi. Twelve-Factor X bo'yicha bu qaysi bo'shliq?"
    options:
      - "Asboblar (tools) bo'shlig'i: backing service lokalda boshqa turda. Yengil o'rinbosar adapterlar orasidagi nozik farqlarni faqat production'da chiqaradi; lokalda ham haqiqiy PostgreSQL (masalan konteynerda) ishlating"
      - "Vaqt bo'shlig'i: dasturchi kodni kech chiqaradi"
      - "Odamlar bo'shlig'i: dasturchi va deploy qiluvchi boshqa kishilar"
      - "Bu bo'shliq emas, SQLite lokalda tezroq"
    answer: 0
    explain: "X omil uch bo'shliqni sanaydi: vaqt (kod haftalar o'tib chiqadi), odamlar (yozuvchi va deploy qiluvchi boshqa) va asboblar (dev va prod stack farq qiladi). SQLite va PostgreSQL turlicha tip, tranzaksiya va SQL xatti-harakatiga ega. Docker bilan bu bo'shliqni yopish arzon (29-dars)."
task:
  title: "Ikki muhit config'ini solishtirish"
  prompt: |
    `diffConfigs(a, b)` funksiyasini yozing: ikki ichma-ich config obyektini solishtirib, **leaf** kalitlarning nuqta bilan yozilgan yo'llarini qaytaring (`db.host`).

    - `added` - faqat `b` da bor, `removed` - faqat `a` da bor, `changed` - ikkalasida bor va qiymati farq qiladi.
    - Massiv leaf hisoblanadi: butunligicha solishtiriladi (`JSON.stringify` bilan).
    - Har ro'yxat alifbo tartibida.
    - Obyekt havolalari emas, qiymatlar solishtiriladi: `structuredClone` bilan nusxalangan bir xil config bo'sh farq berishi kerak.

    Starter faqat birinchi daraja kalitlarini ko'radi va obyektlarni havola bo'yicha solishtiradi, shuning uchun `app` kabi butun bo'limlarni "o'zgargan" deb qaytaradi.
  lang: ts
  starter: |
    // Ikki config obyektini solishtiring. Natija: nuqta bilan yozilgan yo'llar (leaf kalitlar), tartiblangan.
    //   added   - faqat b da bor, removed - faqat a da bor, changed - ikkalasida bor, qiymati farq qiladi.
    // Massiv leaf hisoblanadi (butunligicha solishtiriladi).
    type Diff = { added: string[]; removed: string[]; changed: string[] };

    function diffConfigs(a: Record<string, any>, b: Record<string, any>): Diff {
      const diff: Diff = { added: [], removed: [], changed: [] };
      // TODO: faqat birinchi daraja kalitlarini ko'radi; ichki obyektlarga ham kiring
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
        if (!(k in a)) diff.added.push(k);
        else if (!(k in b)) diff.removed.push(k);
        else if (a[k] !== b[k]) diff.changed.push(k);
      }
      return diff;
    }

    const staging = { app: { port: 3000, logLevel: "info" }, db: { host: "staging-db", pool: 5 }, features: { batch: true } };
    const prod = { app: { port: 3000, logLevel: "warn" }, db: { host: "prod-db", pool: 5 }, queue: { url: "redis://q" } };
    console.log(JSON.stringify(diffConfigs(staging, prod)));
  solution: |
    // Ikki config obyektini solishtiring. Natija: nuqta bilan yozilgan yo'llar (leaf kalitlar), tartiblangan.
    //   added   - faqat b da bor, removed - faqat a da bor, changed - ikkalasida bor, qiymati farq qiladi.
    // Massiv leaf hisoblanadi (butunligicha solishtiriladi).
    type Diff = { added: string[]; removed: string[]; changed: string[] };

    function diffConfigs(a: Record<string, any>, b: Record<string, any>): Diff {
      const isObj = (v: unknown) => !!v && typeof v === "object" && !Array.isArray(v);
      const flat = (o: Record<string, any>, p = ""): Map<string, unknown> => {
        const m = new Map<string, unknown>();
        for (const [k, v] of Object.entries(o)) {
          if (isObj(v)) for (const [kk, vv] of flat(v, p + k + ".")) m.set(kk, vv);
          else m.set(p + k, v);
        }
        return m;
      };
      const fa = flat(a), fb = flat(b);
      const diff: Diff = { added: [], removed: [], changed: [] };
      for (const k of new Set([...fa.keys(), ...fb.keys()])) {
        if (!fa.has(k)) diff.added.push(k);
        else if (!fb.has(k)) diff.removed.push(k);
        else if (JSON.stringify(fa.get(k)) !== JSON.stringify(fb.get(k))) diff.changed.push(k);
      }
      diff.added.sort(); diff.removed.sort(); diff.changed.sort();
      return diff;
    }

    const staging = { app: { port: 3000, logLevel: "info" }, db: { host: "staging-db", pool: 5 }, features: { batch: true } };
    const prod = { app: { port: 3000, logLevel: "warn" }, db: { host: "prod-db", pool: 5 }, queue: { url: "redis://q" } };
    console.log(JSON.stringify(diffConfigs(staging, prod)));
  solutionNotes: |
    - Config'ni avval tekis `yo'l -> qiymat` xaritasiga aylantirish solishtirishni oddiy qiladi: bitta `Map` ustida added, removed va changed ajratiladi.
    - `a[k] !== b[k]` obyektlar uchun havolani solishtiradi: ikki bir xil obyekt ham farqli chiqadi. Leaf qiymatni `JSON.stringify` bilan solishtirish massivlar uchun ishlaydi.
    - Tartiblash natijani deterministik qiladi: farq ro'yxati PR'da yoki CI'da bir xil ko'rinadi va diff'da shovqin bermaydi.
    - Shu funksiya CI'ga qo'yilsa, staging va production orasida kutilmagan farqlarni (masalan unutilgan overlay) PR'da ko'rsatadi.
  checklist:
    - "Ichki obyektlar nuqta bilan yo'llarga yoyiladi (`app.logLevel`)"
    - "Massiv leaf sifatida butunligicha solishtiriladi"
    - "Qiymatlar solishtiriladi, havolalar emas"
    - "Natija ro'yxatlari tartiblangan"
---

## Muammo

`ingest-api` yangi `/batch` endpoint bilan chiqdi. Staging'da hammasi o'tdi, lekin production'da ikki soat ichida uchta narsa chiqdi. Birinchi: production'dagi PostgreSQL jadvalida 50 million qator bor, migratsiya staging'dagi 200 qatorda bir soniya olgan edi, production'da jadvalni 40 daqiqa bloklab qo'ydi. Ikkinchi: `batchEndpoint` flag'i staging'da yoqilgan, production'da o'chiq edi, shuning uchun mijoz yangi endpoint'ni topolmadi. Uchinchi: staging'da `QUEUE_URL` hech kim o'zgartirmagan holda `localhost` da qolgan edi, `worker` esa navbatni boshqa Redis'dan o'qiyotgan edi: staging "ishladi", chunki u production tizimini sinamagan.

Muhit (environment) shunchaki "boshqa server" emas: u kod, config, infratuzilma va ma'lumotning birikmasi. Muhitlar orasidagi har farq production'da chiqishi mumkin bo'lgan sinalmagan xavf. Shu bilan birga bir xil muhitlar qimmat, va ba'zi farqlar (hajm, trafik, haqiqiy credential'lar) hech qachon to'liq yopilmaydi. Bu dars qaysi muhitlar kerakligini, ular qanday farq qilishi kerak va qaysi farq xavfli ekanini, farqni qanday o'lchashni va muhitlarni GitHub Actions orqali qanday himoyalashni ko'rsatadi.

## Asosiy g'oya

### Muhit nima va qaysi muhitlar kerak

Twelve-Factor terminologiyasida muhit - ilovaning bitta deploy'i: ishga tushirilgan nusxa (2-darsda). Bir kod bazasidan ko'p deploy bo'ladi. Odatiy zanjir:

| Muhit | Vazifa | Ma'lumot | Umr |
|---|---|---|---|
| lokal (dev) | dasturchi yozadi va tezkor sinaydi | sintetik, kichik | dasturchi noutbuki, Compose (26-30-darslar) |
| CI | har commit uchun avtomatik testlar | sinov uchun yaratilgan | job davomida, keyin o'chadi |
| preview | PR'ni brauzerda ko'rish | sintetik | PR ochiq turguncha |
| staging | production'ga o'xshash oxirgi sinov | sintetik yoki maskalangan | doimiy |
| production | haqiqiy foydalanuvchilar | haqiqiy | doimiy |

Har muhitning vazifasi va kirish huquqi farq qiladi. Dasturchi lokalda hamma narsani o'zgartira oladi, staging'da deploy pipeline orqali, production'da esa ruxsat va audit bilan. Muhitlar orasida uchta narsa ajratilgan bo'lishi kerak: credential'lar (staging kaliti production bazasiga kirmaydi), ma'lumot (haqiqiy foydalanuvchi ma'lumotini maskalamasdan staging'ga ko'chirmang) va tarmoq (staging production bazasiga bog'lanmaydi). Ideal holda har muhit alohida hisob yoki klaster ichida; kamida alohida namespace va alohida credential.

### Dev/prod parity

Twelve-Factor X omili uch bo'shliqni sanaydi:

- **Vaqt bo'shlig'i**: dasturchi kodni yozadi, u kunlar yoki haftalar o'tib production'ga chiqadi. Maqsad: soatlar yoki daqiqalar (1-darsdagi kichik partiyalar).
- **Odamlar bo'shlig'i**: kodni bir kishi yozadi, boshqasi deploy qiladi. Maqsad: yozgan kishi deploy qiladi va production'dagi xatti-harakatini kuzatadi.
- **Asboblar bo'shlig'i**: lokalda boshqa stack (SQLite, boshqa OS), production'da boshqasi. Maqsad: backing service'lar bir xil turda va yaqin versiyada.

Amalda parity bir nechta aniq qoidaga aylanadi:

- Bir xil runtime va OS: lokalda ham, CI'da ham, production'da ham bir xil image (`node:22-alpine` kabi bir base).
- Backing service'lar bir xil turda va asosiy versiyada: PostgreSQL 17 lokalda ham, production'da ham. Konteyner bilan buni lokalda qilish bir qatorlik ish.
- Bir xil topologiya: production'da ikkita nusxa bo'lsa, staging'da ham kamida ikkita, shunda xotiradagi session kabi xatolar (2-dars) staging'da chiqadi.
- Bir xil config tuzilishi: kalitlar to'plami hamma muhitda bir xil, faqat qiymatlar farq qiladi.

### Build once, deploy many

Continuous Delivery kitobidagi deployment pipeline g'oyasi: artifact bir marta build qilinadi va aynan o'sha artifact hamma muhitdan o'tadi: CI, staging, production. Muhitga qarab qayta build qilinsa, production'da ishlaydigan baytlar hech qachon sinalmagan bo'ladi. Shuning uchun image digest o'zgarmaydi, muhit farqi faqat config orqali kiradi (muhit o'zgaruvchilari, ConfigMap). Real misol quyida: ikki muhitda bir xil digest. Artifactni muhitlar bo'ylab ko'chirish promotion deyiladi (81-darsda GitOps bilan).

Shundan kelib chiqadigan anti-pattern: branch-per-environment, ya'ni `staging` va `production` nomli uzoq yashaydigan branch'lar va kodni ular orasida merge qilish. Production'ga tushadigan commit staging'da sinalgan commit emas, balki yangi merge commit; branch'lar ajralib ketadi (3-darsdagi uzoq yashaydigan branch muammosi). To'g'ri yo'l: bitta branch, bitta artifact, farq config'da.

### Config qatlamlari

Muhit config'ini boshqarishning keng tarqalgan usuli: umumiy `base` va har muhit uchun kichik `overlay` (Kustomize'da overlay, Helm'da `values-<muhit>.yaml`, 77-78-darslar). Overlay faqat farq qiluvchi qiymatlarni o'z ichiga oladi, shu sabab farqlar ko'rinadigan va ko'rib chiqiladigan bo'ladi. Teskari yondashuv, ya'ni har muhit uchun to'liq nusxa fayl, ikki fayl asta-sekin ajralib ketishiga olib keladi (configuration drift).

Sirlar (parollar, kalitlar) overlay'ga yozilmaydi: ular maxsus saqlashdan olinadi (61 va 115-darslar).

## Chuqurroq: farqlarni tasniflash va NODE_ENV

Har muhit farqi uchta turdan biriga kiradi:

1. **Majburiy farq**: manzillar (`db.host`, `queue.url`), credential'lar, hostname, TLS sertifikatlari. Ular muhit ta'rifining o'zi. Bu qiymatlar hamma muhitda **berilgan** bo'lishi kerak: kalit yo'q yoki base'ning dev qiymatida qolgan bo'lsa, bu xato.
2. **Masshtab farqi**: replikalar soni, connection pool hajmi, resource limit'lar, ma'lumot hajmi. Production'da kattaroq. Bu farqni bilish kerak, chunki ba'zi xatolar faqat masshtabda chiqadi (pool tugashi, 56-darsdagi OOM).
3. **Xatti-harakat farqi**: feature flag'lar, log darajasi, tashqi integratsiya rejimi (sandbox va haqiqiy to'lov). Bular xavfliroq: ular **kod yo'lini** o'zgartiradi. Staging'da yoqilgan, production'da o'chiq flag staging'da sinalgan yo'lni production'da ishlatmaydi (yoki aksincha).

Birinchi tur kutiladi, ikkinchisi ma'lum bo'lishi va eng kam bo'lishi kerak, uchinchisi har safar nega farq qilishi ko'rib chiqilishi kerak. Laboratoriyada shu farqlar jadvali ko'rinadi.

**`NODE_ENV`.** Node.js ekotizimida `NODE_ENV` muhit nomi sifatida emas, kutubxonalar uchun rejim belgisi sifatida ishlaydi: `production` bo'lsa ko'p kutubxona keshni yoqadi va ortiqcha tekshiruvlarni o'chiradi (masalan Express hujjatlari production uchun shuni tavsiya qiladi), `npm install` esa `NODE_ENV=production` bo'lganda devDependencies'ni o'tkazib yuboradi. Shu sababli `NODE_ENV=staging` yoki `NODE_ENV=qa` qo'yish staging'ni production'dan boshqa kod yo'liga olib boradi. Qoida: staging ham production kabi `NODE_ENV=production` bilan ishlaydi, muhit nomi esa alohida o'zgaruvchida (`APP_ENV=staging`) turadi. Lokalda `NODE_ENV` ning o'rniga uni umuman o'rnatmaslik yoki `development` ham mumkin. Image'ni esa hamma muhit uchun bir marta yig'ing (22-dars).

**Ma'lumot.** Production ma'lumotini maskalamasdan staging'ga nusxalash maxfiylik va qonun buzilishi xavfini tug'diradi (shaxsiy ma'lumotlar, GPS koordinatalar). Variantlar: sintetik ma'lumot generatsiyasi, production hajmidagi maskalangan nusxa, yoki shunchaki yetarlicha katta sintetik jadval bilan migratsiyani sinash. Hajm bo'shlig'ini migratsiya texnikasi bilan ham kamaytiriladi (41-dars).

**Preview muhitlar.** Har PR uchun vaqtincha muhit (namespace yoki alohida stack) review'ni osonlashtiradi va staging'ga "navbat"ni yo'qotadi. Narxi: har muhit infratuzilma va ma'lumot talab qiladi, shuning uchun u PR yopilganda avtomatik o'chirilishi kerak. Muhitlarni kod bilan tavsiflash (Terraform, Kustomize, Helm) ularni talab bo'yicha yaratishni arzonlashtiradi (88-dars).

### GitHub Actions environments

GitHub'da environment - repository sozlamasi, workflow'da job `environment: production` bilan unga murojaat qiladi. Environment quyidagilarni beradi (GitHub hujjatidan): required reviewers (tasdiqlash uchun 6 tagacha odam yoki jamoa, bittasining tasdig'i yetarli; o'zi ishga tushirgan run'ni tasdiqlashni taqiqlash mumkin), wait timer (job'ni belgilangan daqiqaga kechiktirish), deployment branches and tags (qaysi branch yoki tag bu muhitga deploy qila oladi), environment secrets va variables. Muhim qoida: environment'ga murojaat qilgan job protection rule'lar o'tmaguncha ishga tushmaydi va uning secret'lariga kira olmaydi. Shu tufayli production credential'lari faqat tasdiqlangan, ruxsat etilgan branch'dan boshlangan job'ga ochiladi. (Private repo'da environment'lar tarif rejasiga bog'liq: hujjatda belgilangan.)

## Misol: real klaster va laboratoriya

### Real: bir xil image, turli config

Bir manifest (`Job`) ikki namespace'ga qo'llanadi: `l5-staging` va `l5-production`. Image bir xil (`busybox:1.36`), config esa `ConfigMap` orqali kiradi (`envFrom`). Job muhit o'zgaruvchilarini pod'ning termination message'iga (`/dev/termination-log`) yozadi va natija `jsonpath` bilan `terminated.message` dan olinadi. Kubernetes 1.37 (k3s); bu klasterda bitta node bor.

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: show-config
spec:
  backoffLimit: 0
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: app
          image: busybox:1.36
          command: ["sh", "-c", "env | grep -E '^(APP_|LOG_|DATABASE_)' | sort > /dev/termination-log"]
          envFrom:
            - configMapRef:
                name: ingest-api-config
```

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
for env in staging production; do
  kubectl create namespace l5-$env >/dev/null
  case $env in
    staging)    level=debug; db=staging-db.internal ;;
    production) level=warn;  db=prod-db.internal ;;
  esac
  kubectl -n l5-$env create configmap ingest-api-config \
    --from-literal=APP_ENV=$env --from-literal=LOG_LEVEL=$level --from-literal=DATABASE_HOST=$db >/dev/null
  kubectl -n l5-$env apply -f job.yaml >/dev/null
  kubectl -n l5-$env wait --for=condition=complete job/show-config --timeout=120s >/dev/null
  echo "== l5-$env"
  kubectl -n l5-$env get pods -l job-name=show-config \
    -o jsonpath='{.items[0].status.containerStatuses[0].state.terminated.message}{.items[0].status.containerStatuses[0].imageID}{"\n"}'
done
kubectl delete namespace l5-staging l5-production >/dev/null
```

```text
== l5-staging
APP_ENV=staging
DATABASE_HOST=staging-db.internal
LOG_LEVEL=debug
docker.io/library/busybox@sha256:73aaf090f3d85aa34ee199857f03fa3a95c8ede2ffd4cc2cdb5b94e566b11662
== l5-production
APP_ENV=production
DATABASE_HOST=prod-db.internal
LOG_LEVEL=warn
docker.io/library/busybox@sha256:73aaf090f3d85aa34ee199857f03fa3a95c8ede2ffd4cc2cdb5b94e566b11662
```

Ikki pod bir xil `imageID` digest'ida ishga tushdi, lekin `APP_ENV`, `DATABASE_HOST` va `LOG_LEVEL` farq qildi. Bu build once, deploy many ning ko'rinishi: farq image'da emas, config'da. Namespace har muhit uchun alohida chegara: ConfigMap nomi bir xil (`ingest-api-config`), lekin namespace ichida mustaqil. Ishdan keyin ikkala namespace o'chirildi.

### Laboratoriyada: base + overlay va farq jadvali

`base` va uchta overlay (dev bo'sh) `ops.yaml` bilan o'qiladi, chuqur birlashtiriladi (obyektlar qo'shiladi, massivlar almashadi) va tekis jadvalga aylantiriladi. Jadvalning oxirgi qatori staging va production orasidagi farqlarni ko'rsatadi.

```ops run
// Bitta base config va har muhit uchun kichik overlay. Massivlar to'liq almashadi, obyektlar chuqur birlashadi.
const base = `
app: { port: 3000, logLevel: info }
db: { host: localhost, pool: 5, ssl: false }
queue: { url: "redis://localhost:6379" }
features: { batchEndpoint: false }
`;
const overlays: Record<string, string> = {
  dev: "",
  staging: "db: { host: staging-db.internal, ssl: true }\nfeatures: { batchEndpoint: true }\n",
  production: "app: { logLevel: warn }\ndb: { host: prod-db.internal, pool: 20, ssl: true }\nqueue: { url: \"redis://prod-queue:6379\" }\n",
};
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
function merge(a: any, b: any): any {
  if (!isObj(a) || !isObj(b)) return b === undefined ? a : b;
  const out: Record<string, unknown> = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = merge(a[k], v);
  return out;
}
function flat(o: any, p = ""): Record<string, unknown> {
  return Object.entries(o).reduce((acc, [k, v]) => (isObj(v) ? { ...acc, ...flat(v, p + k + ".") } : { ...acc, [p + k]: v }), {});
}
const cfg = Object.fromEntries(Object.entries(overlays).map(([env, y]) => [env, flat(merge(ops.yaml.parse(base), ops.yaml.parse(y || "{}")))]));
const keys = Object.keys(cfg.dev);
ops.table(keys.map((k) => ({ kalit: k, dev: String(cfg.dev[k]), staging: String(cfg.staging[k]), production: String(cfg.production[k]) })));
const diff = keys.filter((k) => cfg.staging[k] !== cfg.production[k]);
console.log("staging va production farqi:", diff.join(", "));
```

```text
 kalit                  | dev                    | staging                | production
------------------------+------------------------+------------------------+-------------------------
 app.port               | 3000                   | 3000                   | 3000
 app.logLevel           | info                   | info                   | warn
 db.host                | localhost              | staging-db.internal    | prod-db.internal
 db.pool                | 5                      | 5                      | 20
 db.ssl                 | false                  | true                   | true
 queue.url              | redis://localhost:6379 | redis://localhost:6379 | redis://prod-queue:6379
 features.batchEndpoint | false                  | true                   | false
staging va production farqi: app.logLevel, db.host, db.pool, queue.url, features.batchEndpoint
```

Jadvalni uch turga ajratamiz. `db.host`, `queue.url` majburiy farqlar, `db.pool` va `app.logLevel` masshtab va log farqlari. Lekin ikki qator ayb: `queue.url` staging'da hali `redis://localhost:6379` (base'dan qolgan: staging overlay'ida unutilgan), `features.batchEndpoint` esa staging'da `true`, production'da `false`. Birinchisi staging'ni production'ga tegishsiz qiladi, ikkinchisi staging'da sinalgan kod yo'lini production'da o'chirib qo'yadi. Muammo bo'limidagi ikki hodisa aynan shu.

### Laboratoriyada: muhitlarni himoyalash

`ops.ci` modeli GitHub Actions environment qoidalarini takrorlaydi: `production` uchun faqat `main` branch'dan ruxsat va tasdiqlovchi (modelda tasdiq 600 soniyadan keyin keladi). Workflow `main` va `release/**` ga push'da ishga tushadi.

```ops run
const wf = ops.ci.load(`
name: deploy
on:
  push:
    branches: [main, "release/**"]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - run: npm ci
      - run: npm test
      - run: docker build -t ingest-api:$GITHUB_SHA .
  staging:
    needs: build
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - run: ./deploy.sh staging
  production:
    needs: staging
    runs-on: ubuntu-latest
    environment:
      name: production
      url: https://ingest.example.com
    steps:
      - run: ./deploy.sh production
`);
const steps = { "npm ci": { duration: 40 }, "npm test": { duration: 30 }, "/docker build/": { duration: 60 }, "/deploy\\.sh/": { duration: 20 } };
const environments = {
  staging: {},
  production: { branches: ["main"], reviewers: ["alice"], approveAfter: 600 },
};
for (const ref of ["refs/heads/main", "refs/heads/release/1.5"]) {
  console.log("== push:", ref);
  const r = ops.ci.run(wf, { event: { name: "push", ref }, steps, environments });
  r.summary(); if (r.conclusion !== "success") r.log("production");
}
```

```text
== push: refs/heads/main
JOB            CONCLUSION   QUEUED   DURATION   BILLABLE
✓ build        success      0s       2m12s      3m
✓ staging      success      0s       22s        1m
✓ production   success      0s       22s        1m

Run #1 success   Total duration: 12m56s   Billable time: 5m
== push: refs/heads/release/1.5
JOB            CONCLUSION   QUEUED   DURATION   BILLABLE
✓ build        success      0s       2m12s      3m
✓ staging      success      0s       22s        1m
X production   failure

Run #1 failure   Total duration: 2m34s   Billable time: 4m
X production  (Branch "release/1.5" is not allowed to deploy to production due to environment protection rules.)
```

`main` da `build -> staging -> production` ketma-ket o'tadi, umumiy davomiylik 12 daqiqa 56 soniya: job'lar atigi 2 daqiqa 56 soniya, qolgan 10 daqiqa tasdiq kutishi. `release/1.5` da `production` job'i ishga tushmasdan oldin bloklanadi, `staging` esa o'tadi. Modelda reviewer va wait timer'ning haqiqiy GitHub interfeysi yo'q va tasdiq faqat vaqt sifatida modellanadi; branch qoidasi hujjatdagi xabarni qaytaradi.

### Mashq: ikki muhit config'ini solishtirish

Yuqoridagi "farq" ustuni qo'lda ko'zdan kechirilmaydi: uni funksiya hisoblasin. Starter faqat birinchi daraja kalitlarni ko'radi va ichki obyektlarni havola bo'yicha solishtiradi.

```ops run
// Ikki config obyektini solishtiring. Natija: nuqta bilan yozilgan yo'llar (leaf kalitlar), tartiblangan.
//   added   - faqat b da bor, removed - faqat a da bor, changed - ikkalasida bor, qiymati farq qiladi.
// Massiv leaf hisoblanadi (butunligicha solishtiriladi).
type Diff = { added: string[]; removed: string[]; changed: string[] };

function diffConfigs(a: Record<string, any>, b: Record<string, any>): Diff {
  const diff: Diff = { added: [], removed: [], changed: [] };
  // TODO: faqat birinchi daraja kalitlarini ko'radi; ichki obyektlarga ham kiring
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (!(k in a)) diff.added.push(k);
    else if (!(k in b)) diff.removed.push(k);
    else if (a[k] !== b[k]) diff.changed.push(k);
  }
  return diff;
}

const staging = { app: { port: 3000, logLevel: "info" }, db: { host: "staging-db", pool: 5 }, features: { batch: true } };
const prod = { app: { port: 3000, logLevel: "warn" }, db: { host: "prod-db", pool: 5 }, queue: { url: "redis://q" } };
console.log(JSON.stringify(diffConfigs(staging, prod)));
```

```ops test
const A = { app: { port: 3000, logLevel: "info" }, db: { host: "staging-db", pool: 5 }, features: { batch: true } };
const B = { app: { port: 3000, logLevel: "warn" }, db: { host: "prod-db", pool: 5 }, queue: { url: "redis://q" } };
check("o'zgargan ichki kalitlar nuqta yo'li bilan", () => JSON.stringify(diffConfigs(A, B).changed) === '["app.logLevel","db.host"]');
check("faqat b dagi kalit added, faqat a dagi removed", () => {
  const d = diffConfigs(A, B);
  return JSON.stringify(d.added) === '["queue.url"]' && JSON.stringify(d.removed) === '["features.batch"]';
});
check("bir xil config'lar bo'sh farq beradi (obyekt havolasi boshqa bo'lsa ham)", () => {
  const d = diffConfigs(structuredClone(A), structuredClone(A));
  return d.added.length + d.removed.length + d.changed.length === 0;
});
check("massiv butunligicha solishtiriladi", () => {
  const d = diffConfigs({ hosts: ["a", "b"], x: 1 }, { hosts: ["a", "c"], x: 1 });
  return JSON.stringify(d) === '{"added":[],"removed":[],"changed":["hosts"]}';
});
check("uch daraja chuqurlik va tartiblash", () => {
  const d = diffConfigs({ a: { b: { c: 1, d: 1 } }, z: 1 }, { a: { b: { c: 2, e: 1 } }, y: 1 });
  return JSON.stringify(d) === '{"added":["a.b.e","y"],"removed":["a.b.d","z"],"changed":["a.b.c"]}';
});
check("ops.yaml bilan o'qilgan config'larda ishlaydi", () => {
  const x = ops.yaml.parse("db: { pool: 5, ssl: false }\n") as Record<string, any>;
  const y = ops.yaml.parse("db: { pool: 20, ssl: false }\n") as Record<string, any>;
  return JSON.stringify(diffConfigs(x, y).changed) === '["db.pool"]';
});
```

## Qachon qo'llamaslik kerak

- **Hamma muhitni to'liq production nusxasi qilmang.** 50 million qatorli va to'liq masshtabli staging ko'p jamoa uchun ortiqcha xarajat. Qaysi farqni qabul qilishingizni aniq yozing va uni boshqa vositalar (canary, flag, yuklama sinovi) bilan yoping.
- **Muhitlar sonini ko'paytirmang.** Har yangi doimiy muhit (qa, uat, pre-prod) navbat va farq manbai. Preview muhitlar vaqtinchalik bo'lsin, doimiylari esa kam.
- **Branch-per-environment ishlatmang.** Production'ga tushgan commit staging'da sinalgan commit bo'lishi kerak: bitta branch va bitta artifact (3-dars).
- **Staging production'ni to'liq tasdiqlamaydi.** Trafik, haqiqiy foydalanuvchi xatti-harakati va uchinchi tomon integratsiyalari staging'da yo'q. Production'da kuzatuv, tez rollback va bosqichma-bosqich chiqarish (canary, flag: 82-83-darslar) qo'shimcha xavfsizlik beradi.
- **Sirni overlay'ga yozmang.** Overlay'lar repository'da turadi: parollar maxsus saqlash orqali beriladi.
- **Production ma'lumotini maskalamasdan nusxalamang.** Qulaylik xavfdan qimmatga tushmasin.

## Production'da

- Muhitlar farqini kod sifatida saqlang va avtomatik ko'rsating: `diffConfigs(staging, production)` natijasi PR'da yoki CI'da bosiladi, har yangi farq ko'rib chiqiladi.
- Majburiy kalitlar ro'yxatini tekshiring: har muhit uchun hamma kalit berilganini (`localhost`-ga o'xshash dev qiymatlar qolmaganini) deploy'dan oldin tekshiring (2-darsdagi sxema tekshiruvi).
- Image digest'ni promote qiling, tag'ni emas: digest o'zgarmaydi (8-9-darslar). Production deploy'i staging'da sinalgan digest bilan teng ekanini tekshiring.
- `NODE_ENV=production` hamma deploy qilingan muhitda, muhit nomi alohida o'zgaruvchida.
- GitHub environment'lari: production uchun required reviewers, deployment branches (`main` yoki release tag'lar) va environment secrets; staging'ga reviewer qo'ymang (sekinlashtiradi). Administratorlarga qoidani chetlab o'tishni cheklash mumkin.
- Muhitlar uchun alohida credential va (imkon bo'lsa) alohida hisob yoki klaster; staging'ning production ma'lumotiga kirishi yo'q.
- Flag holatlari muhitlar bo'yicha ko'rinsin va staging'da yoqilgan, production'da o'chiq flag'lar muntazam ko'rib chiqilsin.

## Xulosa

- Muhit - kod, config, infratuzilma va ma'lumotning birikmasi. Har farq production'da chiqishi mumkin bo'lgan sinalmagan xavf: farqlarni bilish va ro'yxatga olish kerak.
- Dev/prod parity uch bo'shliqni yopadi: vaqt (tez-tez deploy), odamlar (yozgan deploy qiladi) va asboblar (bir xil turdagi backing service'lar). Hajm va trafik kabi bo'shliqlar to'liq yopilmaydi, ularga boshqa vosita kerak.
- Build once, deploy many: bir xil image digest turli config bilan. Real k3s chiqishida ikki namespace'da bir xil `imageID` va turli o'zgaruvchilar ko'rindi. Branch-per-environment bu tamoyilni buzadi.
- Config base va kichik overlay'lardan iborat: farqlar ko'rinadi. Farqlar tasnifi: majburiy, masshtab va xatti-harakat; oxirgisi (flag'lar) eng xavfli. `NODE_ENV` rejim belgisi, muhit nomi emas.
- GitHub Actions environment'lari tasdiq, branch cheklovi va secret'larni protection rule'lar o'tgach ochishni beradi; laboratoriya modelida production job'i `release/**` dan bloklandi.
