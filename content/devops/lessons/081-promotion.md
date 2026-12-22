---
n: 81
slug: promotion
title: "Muhitlar bo'ylab promotion: dev, staging va production"
summary: "Bitta tasdiqlangan artifact'ni dev'dan staging'ga, keyin production'ga qanday ko'chirish kerak: build once, deploy many, muhitlar orasida faqat konfiguratsiya farq qiladi. GitOps'da promotion config repo'dagi commit yoki PR, kim va nima uchun commit qilishi (CI bot, image automation, odam), repo tuzilmasi (har muhit uchun papka, branch yoki repo), Argo CD ApplicationSet va Flux image automation, sync window va health gate'lar. Real k3s klasterida va git'da Kustomize overlay'lari bo'ylab promotion va `git revert` bilan rollback, laboratoriyada esa config repo modeli va approval kutadigan promotion pipeline'i."
duration: 55
sources:
  - id: argocd
    note: "ApplicationSet git directory generator, sync window (allow va deny), best practices: config repo'ni kod repo'sidan ajratish"
  - id: flux
    note: "Repository tuzilmasi (monorepo, repo per environment), image automation (ImagePolicy, ImageUpdateAutomation), kustomize-controller `dependsOn` va `healthChecks`"
  - id: cd-book
    note: "Deployment pipeline: artifact bir marta yig'iladi va har bosqichdan o'zgarishsiz o'tadi, bosqichlar orasidagi darvozalar"
quiz:
  - q: "Staging'da 1.28 versiyasi sinaldi. Production deploy'i CI'da `git checkout v1.28 && docker build` bilan qaytadan image yig'di. Muammo nimada?"
    options:
      - "Hech narsada: tag va kod commit'i bir xil bo'lsa, image ham albatta bir xil chiqadi"
      - "Qayta yig'ilgan image staging'da sinalgan image bilan bir xil bo'lmasligi mumkin"
      - "Build vaqti ortadi, xolos: Docker cache bir xil tag uchun bir xil natijani beradi"
      - "Production'ga image CI'da yig'ilmasdan, Docker Hub'dan olinishi shart edi"
    answer: 1
    explain: "Build once, deploy many: sinov faqat shu bayt-bayt artifact uchun to'g'ri. Qayta build base image yangilanishi, dependency versiyasi yoki build muhiti farqi tufayli boshqa image berishi mumkin, tag esa bir xil qolaveradi. Promotion digest'ni (yoki o'zgarmas tag'ni) ko'chiradi."
  - q: "Config repo'da `overlays/staging` va `overlays/production` bor. `kubectl kustomize` natijalarini solishtirganda image tag, replicas, namespace, label va yana ingress hostname farq qilyapti. Qaysi farq promotion nuqtai nazaridan xavfli signal?"
    options:
      - "Replicas soni farqi: production staging'dagi bilan bir xil sonda ishlashi kerak"
      - "Namespace farqi: ikkala muhit bir xil namespace nomida turishi shart edi"
      - "Staging'da sinalmagan image tag yoki digest'ning production'da turgani"
      - "Ingress hostname farqi: u production'ga sinalmagan manzil chiqqanini bildiradi"
    answer: 2
    explain: "Replicas, namespace, hostname va resurslar muhitga xos va farq qilishi kerak. Promotion'ning mohiyati: production tag'i oldin staging'da sinalgan tag bo'lishi. Tag'dagi kutilmagan farq (production staging'dan oldinda yoki umuman boshqa) pipeline'ni aylanib o'tilganini bildiradi."
  - q: "Jamoa har muhit uchun alohida git branch (`env/staging`, `env/production`) qildi va promotion'ni `main` dan merge bilan qiladi. Birinchi haftadayoq production branch'ida staging'ning replicas qiymati paydo bo'ldi. Nega bunday bo'ladi?"
    options:
      - "Merge o'zgargan qatorlarni ko'chirmaydi, qiymatni kimdir qo'lda yozgan bo'lishi kerak"
      - "Argo CD branch'larni kuzata olmay, staging manifestini production'ga ham qo'llagan"
      - "Merge muhitga xos qatorni umumiy qatordan ajrata olmaydi va qiymat oqib o'tib ketadi"
      - "Branch'lar asinxron ishlaydi va Git ikki muhit commit'larini o'zi aralashtiradi"
    answer: 2
    explain: "Branch-per-environment'da promotion merge bilan bajariladi, merge esa qaysi qator muhitga xos ekanini bilmaydi. Papka-per-muhit (overlay) da promotion bitta qatorli, o'qiladigan diff. Flux hujjati ham asosiy yo'l sifatida bitta branch'dagi papkalarni ko'rsatadi."
  - q: "Argo CD'da production uchun `deny` sync window (juma 18:00 dan dushanba 08:00 gacha) va 24/7 `allow` window bor. Juma kechqurun avtomatik sync nima qiladi?"
    options:
      - "Allow window kuchliroq, sync ishlaydi"
      - "Sync bloklanadi: aktiv deny window aktiv allow window'ni bosadi"
      - "Hamma sync'lar navbatga qo'yilib dushanbada birdan bajariladi"
      - "Faqat manual sync bloklanadi"
    answer: 1
    explain: "Hujjatga ko'ra deny window faol bo'lsa, matching allow window bo'lsa ham sync'lar rad etiladi. Hujjatga ko'ra manual sync uchun override mumkin, avtomatik sync esa deny window faol ekan bajarilmaydi. Qolgan variantlar hujjatdagi qoidaga zid."
  - q: "Promotion pipeline'i 5 bosqichli (dev, test, staging, preprod, production), har birida qo'lda tasdiq. O'zgarish commit'dan production'gacha o'rtacha 6 kun oladi. Qaysi xulosa to'g'ri?"
    options:
      - "Bu normal: har qo'shimcha bosqich va qo'lda tasdiq production xavfsizligini oshiradi"
      - "Kutish va katta partiya muammo: bosqichni kamaytirib, avtodarvoza qo'yish kerak"
      - "Production'dagi approval sabab: qolgan to'rt bosqich tasdig'iga tegmaslik kifoya"
      - "Lead time deploy tezligini o'lchaydi, shuning uchun promotion kutishi unga kirmaydi"
    answer: 1
    explain: "Dars boshida DORA bo'yicha: lead time commit'dan production'gacha. Qo'lda tasdiq kutish eng katta qism. Katta partiya xavfni oshiradi (1-dars). Tasdiq o'rniga ishonchli avtomatik darvoza va kichik, tez promotion afzal."
  - q: "Production Deployment'ida `replicas: 3` Git'da yozilgan, lekin HPA ham bu Deployment'ni boshqaradi. Har promotion'dan keyin replica soni qayta 3 ga tushyapti. Eng to'g'ri tuzatish?"
    options:
      - "HPA'ni o'chirib, replica sonini Git'da yuk cho'qqisiga moslab qat'iy belgilash"
      - "Argo CD'da selfHeal'ni o'chirish: shunda promotion HPA qo'ygan replica soniga tegmaydi"
      - "Production overlay'idan `replicas` qatorini olib tashlab, sonni HPA'ga qoldirish"
      - "Har promotion oldidan Git'dagi `replicas`ni HPA'ning joriy soniga qo'lda tenglab qo'yish"
    answer: 2
    explain: "Argo CD best practices aynan shuni aytadi: replicas HPA bilan boshqarilsa, uni manifestda saqlamang, aks holda Git va HPA bir-biri bilan kurashadi. Muhitga xos farq bu yerda Git'da qaysi maydon borligida: production'da replicas yo'q, HPA bor."
task:
  title: "promote: faqat newTag'ni ko'chiring"
  prompt: |
    Config repo fayllar xaritasi (`yo'l -> mazmun`) ko'rinishida berilgan. `promote(files, from, to)` funksiyasini yozing: `overlays/<from>/kustomization.yaml` dagi `newTag` qiymatini `overlays/<to>/kustomization.yaml` ga ko'chiradi va qolgan hamma narsani (`namespace`, `replicas`, label'lar) o'sha fayldagidek qoldiradi.

    - Kirish obyekti `files` o'zgarmasligi kerak, yangi obyekt qaytaring.
    - Ikkinchi marta chaqirilganda natija o'zgarmasligi kerak.
    - `from` overlay'da `newTag` bo'lmasa xato tashlang.

    Starter butun faylni nusxalaydi: `to` muhitning namespace va replicas'i yo'qoladi. Testlar boshqa muhitlar va boshqa tag (`2.0.1-rc.1`) bilan ham tekshiradi.
  lang: ts
  starter: |
    // Config repo'ni fayllar xaritasi (yo'l -> mazmun) sifatida ko'rasiz.
    // promote(files, from, to): `from` overlay'dagi image tag'ni `to` overlay'ga ko'chiradi.
    // Faqat newTag o'zgaradi: namespace, replicas, label'lar `to` da o'z qiymatida qoladi.
    type Files = Record<string, string>;
    const overlay = (env: string, replicas: number, tag: string) => `resources:
    - ../../base
    namespace: l81-${env}
    images:
    - name: nginx
      newTag: ${tag}
    replicas:
    - name: ingest-api
      count: ${replicas}
    `;
    const path = (env: string) => `overlays/${env}/kustomization.yaml`;

    function promote(files: Files, from: string, to: string): Files {
      // TODO: faqat newTag qatorini ko'chiring, files'ni o'zgartirmang
      return { ...files, [path(to)]: files[path(from)] };
    }

    const files: Files = {
      [path("dev")]: overlay("dev", 1, "1.28-alpine"),
      [path("staging")]: overlay("staging", 2, "1.27-alpine"),
    };
    const next = promote(files, "dev", "staging");
    console.log(next[path("staging")]);
  solution: |
    // Config repo'ni fayllar xaritasi (yo'l -> mazmun) sifatida ko'rasiz.
    // promote(files, from, to): `from` overlay'dagi image tag'ni `to` overlay'ga ko'chiradi.
    // Faqat newTag o'zgaradi: namespace, replicas, label'lar `to` da o'z qiymatida qoladi.
    type Files = Record<string, string>;
    const overlay = (env: string, replicas: number, tag: string) => `resources:
    - ../../base
    namespace: l81-${env}
    images:
    - name: nginx
      newTag: ${tag}
    replicas:
    - name: ingest-api
      count: ${replicas}
    `;
    const path = (env: string) => `overlays/${env}/kustomization.yaml`;

    function promote(files: Files, from: string, to: string): Files {
      const m = /^( *newTag: )(\S+)$/m.exec(files[path(from)]);
      if (!m) throw new Error(`${from} overlay'da newTag yo'q`);
      return { ...files, [path(to)]: files[path(to)].replace(/^( *newTag: )\S+$/m, (_x, p) => p + m[2]) };
    }

    const files: Files = {
      [path("dev")]: overlay("dev", 1, "1.28-alpine"),
      [path("staging")]: overlay("staging", 2, "1.27-alpine"),
    };
    const next = promote(files, "dev", "staging");
    console.log(next[path("staging")]);
  solutionNotes: |
    - Promotion bitta qiymatning ko'chishi: butun faylni nusxalash `to` muhitning o'z qiymatlarini (namespace, replicas) yo'qotadi va production'ni dev'ga aylantirib qo'yadi.
    - `^( *newTag: )\S+$` regex'i `m` bayrog'i bilan faqat shu qatorni almashtiradi; chekinish saqlanadi. Replacer funksiyasi (`(_x, p) => p + tag`) `$1` + raqam bilan boshlanadigan tag'dagi noaniqlikdan saqlaydi.
    - `{ ...files, [path]: ... }` yangi obyekt qaytaradi: git'dagi commit kabi, eski holat o'zgarmaydi, shuning uchun diff va rollback oson.
    - Idempotentlik tabiiy: qiymatni yozish, qo'shish emas. Shuning uchun promotion avtomatik qayta urinishga chidamli.
  checklist:
    - "Faqat newTag qatori almashadi"
    - "namespace va replicas to muhitda o'z qiymatida qoladi"
    - "Kirish obyekti o'zgarmaydi"
    - "from overlay'da newTag bo'lmasa xato tashlanadi"
---

## Muammo

`ingest-api` 1.28 versiyasi staging'da bir hafta sinaldi: yuklama sinovi o'tdi, `worker` bilan integratsiya yaxshi. Juma kuni production'ga chiqarish kerak. Deploy pipeline'i esa production uchun `main` branch'dan image'ni qaytadan yig'adi. Ikki kun ichida base image'ning yangi patch'i chiqqan va `npm install` bitta tranzitiv dependency'ni ko'targan: production'da staging'da hech kim ko'rmagan image ishlayapti. Xato birinchi soatda paydo bo'ldi, staging'da esa uni qayta ishlab chiqarib bo'lmadi, chunki u yerdagi image boshqa.

Ikkinchi holat: production'ga yangi versiya chiqdi va jamoa staging'da `replicas: 2`, production'da `replicas: 6` borligini bilgan, lekin hech kim `LOG_LEVEL`, resurs limitlari va ingress hostname farqini bir joyda ko'rmagan. Muhitlar orasidagi farq tasodifiy to'planib borgan: biri hotfix'ni qo'lda `kubectl edit` bilan qilgan, boshqasi staging'da ConfigMap qiymatini o'zgartirgan.

Savol ikki qismli. Birinchi: sinalgan narsaning aynan o'zi production'ga qanday boradi? Ikkinchi: muhitlar orasida nima farq qilishi mumkin va bu farq qayerda, qanday ko'rinadigan, ko'rib chiqiladigan shaklda saqlanadi? Bu darsning mavzusi promotion: artifact'ni muhitlar bo'ylab o'zgarishsiz ko'chirish va har qadamni git tarixiga yozish.

## Asosiy g'oya

### Build once, deploy many

Continuous Delivery kitobining asosiy g'oyasi: artifact commit'dan bir marta yig'iladi va deployment pipeline'ning har bosqichidan o'zgarishsiz o'tadi. Bosqichlar faqat sinov va ishonch darajasini oshiradi. 39-darsda image digest'i va promotion tushunchasi shu uchun kiritilgan: tag'ni emas, `sha256:...` digest'ni ko'chiramiz, chunki tag boshqa image'ga ko'chirilishi mumkin. Config repo darajasida bu degani: dev, staging va production overlay'larida image bitta (bir xil digest), muhitlar orasidagi farq faqat konfiguratsiyada.

Muhitlarda nima farq qiladi va nima qilmasligi kerak:

| Farq qilishi mumkin | Farq qilmasligi kerak |
|---|---|
| `replicas`, `resources`, HPA chegaralari | Image digest (sinovdan o'tgandan keyin) |
| Hostname, namespace, label'lar | Manifest tuzilmasi (qaysi obyektlar bor) |
| Tashqi bog'lanishlar (DB manzili, secret nomi) | Probe'lar, `securityContext` va boshqa xavfsizlik sozlamalari |
| Log darajasi, feature flag default'lari (83-dars) | Kod yo'li: muhitga qarab `if` yo'q |

Muhitlarning bir-biriga yaqinligi (dev/prod parity) 5-darsda ko'rilgan. Bu yerda uning amaliy tomoni: farq qancha kam bo'lsa, staging'dagi sinov production uchun shuncha ishonchli.

### GitOps'da promotion nima

80-darsda ko'rilgandek, GitOps'da klasterning kerakli holati Git'da yoziladi va controller (Argo CD yoki Flux) uni klasterga tortadi. Shuning uchun promotion `kubectl set image` emas: u config repo'dagi commit. Staging'ga promotion degani `overlays/staging` dagi tag'ni o'zgartirish, production'ga promotion degani `overlays/production` dagi tag'ni o'zgartirish. Shu yerdan uchta foyda kelib chiqadi: har promotion tarixda avtor, vaqt va sabab bilan turadi; ko'rib chiqish (PR review) oddiy kod review; rollback `git revert`.

Config repo'ni ilova kodidan ajratish Argo CD best practices'da tavsiya etiladi: replicas'ni o'zgartirish uchun to'liq CI build kerak emas, audit tarixi shovqinsiz, production'ga yozish huquqi dasturchilarnikidan alohida, va CI bot manifest repo'ga yozganda o'zi yozgan commit yangi build'ni ishga tushirmaydi.

### Repo tuzilmasi

| Yondashuv | Promotion | Afzallik | Kamchilik |
|---|---|---|---|
| Papka per muhit (`overlays/dev`, `overlays/staging`, `overlays/production`) bitta branch'da | Bitta overlay'dagi tag'ni o'zgartiruvchi PR | Diff kichik va o'qiladi, hamma muhit bir qarashda ko'rinadi | Hamma production konfiguratsiyasini o'qiy oladi (huquq repo darajasida) |
| Branch per muhit | `main` dan muhit branch'iga merge | Huquqni branch darajasida cheklash oson | Merge muhitga xos va umumiy qatorlarni ajrata olmaydi, branch'lar bir-biridan uzoqlashadi |
| Repo per muhit (production alohida) | Repo'lar orasida PR yoki avtomatlashtirilgan push | Production'ga kirish alohida cheklanadi, o'zgarish ko'lami kichik | Promotion sekinroq, infratuzilma o'zgarishlari uchun kam avtomatik |

Flux hujjati monorepo'ni (`apps/base`, `apps/staging`, `apps/production`, `clusters/staging`, `clusters/production`) birinchi yondashuv sifatida beradi: bitta `main` branch, qisqa umrli feature branch'lar. Repo per environment'ni production'ga kirishni cheklash kerak bo'lganda ko'rsatadi. Branch per muhit hujjatda uchta yondashuv orasida yo'q; yuqoridagi sababdan u kamdan-kam yaxshi tanlov (bu muallifning bahosi).

### Kim commit qiladi

Promotion'ning har qadamini kim bajarishi alohida qaror:

- **CI bot** build tugagach `overlays/dev` ga yangi digest'ni yozadi. Bu qadam avtomatik, chunki dev'da xavf kichik.
- **Image automation.** Flux'da `ImagePolicy` registry'dagi tag'lar orasidan qoidaga mos eng yangisini tanlaydi (masalan semver `5.0.x`), `ImageUpdateAutomation` esa Git'dagi maydonlarni `# {"$imagepolicy": "flux-system:podinfo"}` kabi marker'lar bo'yicha yangilab, commit va push qiladi. Flux hujjati staging uchun shuni, production uchun esa o'zgarishni alohida branch'ga push qilib, PR orqali qo'lda tasdiqlashni tavsiya qiladi.
- **Odam yoki promotion avtomatizatsiyasi** staging va production overlay'lariga PR ochadi. Tag'ni oldingi muhitdan olish funksiyasi (quyida `promote`) odam xatosini kamaytiradi.

### Darvozalar

Promotion oldidan tekshiruvlar uch xil bo'ladi. Avtomatik: oldingi muhitda controller health'ni `Healthy` deb ko'rsatgan, smoke test o'tgan, xato ulushi chegara ichida (82-dars). Vaqtga bog'liq: Argo CD sync window'lari `allow` yoki `deny` bo'lib cron jadvali va davomiylik bilan berilgan; hujjatga ko'ra faol deny window mos allow window'ni bosadi va manual sync uchun override bor. Odamga bog'liq: PR review yoki GitHub Actions environment'dagi required reviewers.

Tartib ham darvoza: Flux'da `Kustomization.spec.dependsOn` boshqa Kustomization'ga bog'lanadi va u tayyor bo'lguncha kutadi, `healthChecks` yoki `wait` esa o'z resurslari sog'lom bo'lishini kutadi. Shuning uchun kluster addon'lari (CRD, controller) ilovalardan oldin reconcile qilinadi.

```mermaid
flowchart LR
  CI["CI: build, test, digest"] -->|"bot commit"| DEV["overlays/dev"]
  DEV -->|"smoke test o'tdi"| PRS["PR: overlays/staging"]
  PRS -->|"merge"| STG["staging klasteri"]
  STG -->|"sinov, metrika yaxshi"| PRP["PR: overlays/production"]
  PRP -->|"review, sync window"| PRD["production klasteri"]
  PRD -.->|"muammo: git revert"| PRP
```

## Chuqurroq: digest, farq va rollback

### Tag yoki digest

Kustomize `images` transformer'i `newTag` yoki `digest` maydonini oladi. `newTag: 1.28-alpine` o'qishga qulay, lekin tag registry'da boshqa image'ga ko'chirilishi mumkin (39-dars). Promotion uchun digest ishonchliroq: bir marta yozilgan `sha256:...` qiymat o'zgarmaydi, demak production'dagi image aynan staging'da sinalgan. Bu darsda o'qiladigan tag'lar ishlatiladi, lekin production uchun digest yoki o'zgarmas (immutable) tag siyosati kerak.

### Argo CD: papkadan Application

ApplicationSet'ning git directory generator'i repo'dagi papkalarni skanerlaydi va har biri uchun bitta Argo CD `Application` yaratadi. Yangi muhit qo'shish papka qo'shish bilan teng:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: ingest-api
  namespace: argocd
spec:
  goTemplate: true
  generators:
    - git:
        repoURL: https://git.example.com/telemetry/config.git
        revision: main
        directories:
          - path: overlays/*
  template:
    metadata:
      name: 'ingest-api-{{.path.basename}}'
    spec:
      project: default
      source:
        repoURL: https://git.example.com/telemetry/config.git
        targetRevision: main
        path: '{{.path.path}}'
      destination:
        server: https://kubernetes.default.svc
        namespace: 'l81-{{.path.basename}}'
      syncPolicy:
        automated:
          prune: true
          selfHeal: true
```

Hujjatga ko'ra `{{.path.basename}}` yo'lning oxirgi qismi (`dev`, `staging`, `production`). Production'ga `automated` sync'ni o'chirib, sync window yoki qo'lda sync qoldirish ham mumkin: bu qaror ishonch darajasiga bog'liq.

### Muhitlar orasidagi farqni ko'rish

Promotion'ning sog'lomligi bitta savol bilan tekshiriladi: ikkita overlay'ning render qilingan natijasida nima farq qiladi? `kubectl kustomize overlays/staging` va `overlays/production` ni `diff` bilan solishtiring. Kutiladigan farq: muhit label'i, namespace, replicas, resurslar. Kutilmagan farq: image, probe, env o'zgaruvchi, ya'ni kimdir muhitga xos mantiqni yashirincha qo'shgan.

### Rollback

Promotion commit bo'lgani uchun rollback `git revert`. Controller kerakli holat o'zgarganini ko'rib, klasterni oldingi holatga qaytaradi. Cheklov: revert faqat konfiguratsiyani qaytaradi. Agar yangi versiya ma'lumotlar bazasi sxemasini o'zgartirgan bo'lsa, eski kod yangi sxema bilan ishlamasligi mumkin: shuning uchun migratsiyalar expand va contract bosqichlari bilan yoziladi (41-dars), shunda ikkala versiya ham bir sxema bilan ishlaydi.

### Tezlik narxi

Har bosqichdagi kutish lead time'ga qo'shiladi (1-dars). Eng katta xavf: qo'lda tasdiqni kutayotgan paytda yangi commit'lar to'planadi va keyingi promotion kattaroq partiya bo'ladi. Shuning uchun bosqich sonini kamaytirish, qo'lda darvozani avtomatik tekshiruvga almashtirish va har promotion'ni kichik tutish ahamiyatli.

## Misol: Kustomize overlay'lari bo'ylab promotion

Real tajriba: k3s klasteri, uchta namespace (`l81-dev`, `l81-staging`, `l81-production`), `/tmp/l81` da git repo (`base/` va uchta overlay), image `nginx` ning `1.27-alpine` va `1.28-alpine` tag'lari. Hammasi tajribadan keyin o'chirildi. Overlay'lar `images`, `replicas`, `namespace` va `labels` transformer'laridan iborat (77-dars). Avval hamma muhit `1.27-alpine` da, keyin dev'ga `1.28-alpine` qo'yildi:

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
git diff HEAD~1 | tail -8          # dev'ga promotion commit'i
kubectl apply -k overlays/dev
for e in dev staging production; do
  echo -n "$e: "
  kubectl -n l81-$e get deploy ingest-api -o jsonpath='{.spec.replicas} {.spec.template.spec.containers[0].image}{"\n"}'
done
diff <(kubectl kustomize overlays/staging) <(kubectl kustomize overlays/production)
```

```text
     env: dev
 images:
 - name: nginx
-  newTag: 1.27-alpine
+  newTag: 1.28-alpine
 replicas:
 - name: ingest-api
   count: 1
dev: 1 nginx:1.28-alpine
staging: 2 nginx:1.27-alpine
production: 3 nginx:1.27-alpine
5c5
<     env: staging
---
>     env: production
7c7
<   namespace: l81-staging
---
>   namespace: l81-production
9c9
<   replicas: 2
---
>   replicas: 3
```

Promotion commit'i bitta qatorli diff: `newTag` o'zgardi, replicas va namespace tegilmagan. Ikkinchi qismdagi `diff` staging va production orasidagi butun farqni ko'rsatadi: muhit label'i, namespace va replicas. Image bir xil. Endi promotion funksiyasi: oldingi muhitning tag'ini o'qib, keyingisiga yozadi, commit qiladi va apply'dan keyin rollout tugashini kutadi:

```bash
tag() { grep newTag overlays/$1/kustomization.yaml | awk '{print $2}'; }
promote() {
  sed -i "s/newTag: .*/newTag: $(tag $1)/" overlays/$2/kustomization.yaml
  git commit -qam "promote $1 -> $2: $(tag $1)"
  kubectl apply -k overlays/$2 >/dev/null
  kubectl -n l81-$2 rollout status deploy/ingest-api --timeout=90s | tail -1
}
promote dev staging
promote staging production
git log --oneline
git revert --no-edit HEAD && kubectl apply -k overlays/production
```

```text
deployment "ingest-api" successfully rolled out
deployment "ingest-api" successfully rolled out
e046276 promote staging -> production: 1.28-alpine
fc82943 promote dev -> staging: 1.28-alpine
bd35f61 dev: 1.28-alpine
77b6e56 initial: hammasi 1.27-alpine
```

`git log` butun promotion yo'lini ko'rsatadi: kim, qachon, qaysi muhitga. Production'ga qo'yilgan 1.28 dan keyin `git revert` yangi commit (`Revert "promote staging -> production: 1.28-alpine"`) qo'shdi va `apply` production'ni qaytadan 1.27-alpine'ga olib keldi. Oxirgi holat: dev 1.28, staging 1.28, production 1.27. Tarix o'chirilmadi, rollback ham auditda turadi. Bu yerda `kubectl apply -k` Argo CD yoki Flux o'rnida ishlatilgan: klaster'ga tortish qadami shu bo'lardi. Pull modelida controller commit'ni o'zi ko'radi va `rollout status` o'rniga `Healthy` holatini kuzatadi.

Endi shu mantiq laboratoriya modelida. `ops.git.Repo` config repo'ni, `ops.kustomize.buildObjects` overlay'larni yig'ishni ko'rsatadi. `promote` funksiyasi `from` dagi tag'ni oladi va faqat `to` dagi `newTag` qatorini almashtiradi (mashqda siz shuni yozasiz):

```ops run
const base = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ingest-api
spec:
  replicas: 1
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
        image: nginx
`;
const overlay = (env: string, replicas: number, tag: string) => `resources:
- ../../base
namespace: l81-${env}
images:
- name: nginx
  newTag: ${tag}
replicas:
- name: ingest-api
  count: ${replicas}
`;
const repo = new ops.git.Repo({ branch: "main", author: "ci-bot", time: "2026-12-01T09:00:00Z" });
repo.commit("initial", { files: {
  "base/deployment.yaml": base, "base/kustomization.yaml": "resources:\n- deployment.yaml\n",
  "overlays/dev/kustomization.yaml": overlay("dev", 1, "1.27-alpine"),
  "overlays/staging/kustomization.yaml": overlay("staging", 2, "1.27-alpine"),
  "overlays/production/kustomization.yaml": overlay("production", 3, "1.27-alpine"),
} });
function promote(from: string, to: string) {
  const files = repo.files();
  const tag = /newTag: (\S+)/.exec(files[`overlays/${from}/kustomization.yaml`])![1];
  const path = `overlays/${to}/kustomization.yaml`;
  return repo.commit(`promote ${from} -> ${to}: ${tag}`, { files: { [path]: files[path].replace(/newTag: \S+/, `newTag: ${tag}`) } });
}
repo.commit("dev: 1.28-alpine", { files: { "overlays/dev/kustomization.yaml": overlay("dev", 1, "1.28-alpine") } });
promote("dev", "staging");
repo.log({ n: 5 });
ops.table(["dev", "staging", "production"].map((e) => {
  const d = ops.kustomize.buildObjects(repo.files(), `overlays/${e}`).resources[0] as any;
  return { env: e, ns: d.metadata.namespace, replicas: d.spec.replicas, image: d.spec.template.spec.containers[0].image };
}));
```

```text
145b1cc (HEAD -> main) promote dev -> staging: 1.28-alpine
dd3fc41 dev: 1.28-alpine
e6019af initial
 env        | ns             | replicas | image
------------+----------------+----------+-------------------
 dev        | l81-dev        | 1        | nginx:1.28-alpine
 staging    | l81-staging    | 2        | nginx:1.28-alpine
 production | l81-production | 3        | nginx:1.27-alpine
```

Jadval real tajribadagi holatning modeli: staging dev bilan bir xil versiyaga ko'tarildi, production hali oldingisida, replicas va namespace har muhitda o'z qiymatida. Model Git commit'larini va Kustomize natijasini real asboblarga yaqin hisoblaydi, lekin klasterga tortmaydi.

Endi darvozalar. Bu GitOps o'rniga push modeli: CI workflow'ida `environment` himoyasi. `deploy-production` `environments.production.protection` bo'yicha 10 daqiqadan keyin tasdiqlovchi kelguncha kutadi. Staging'da smoke test yiqilsa production job umuman ishga tushmaydi:

```ops run
const wf = ops.ci.load(`
name: promote
on: { push: { branches: [main] } }
permissions: { contents: read }
jobs:
  build:
    runs-on: ubuntu-latest
    outputs: { digest: "\${{ steps.push.outputs.digest }}" }
    steps:
      - run: npm test
      - id: push
        run: docker push ingest-api
  deploy-staging:
    needs: build
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - run: ./deploy.sh staging \${{ needs.build.outputs.digest }}
      - run: ./smoke.sh staging
  deploy-production:
    needs: deploy-staging
    runs-on: ubuntu-latest
    environment: production
    concurrency: { group: production, cancel-in-progress: false }
    steps:
      - run: ./deploy.sh production \${{ needs.build.outputs.digest }}
`);
const steps = { "npm test": { duration: 60 }, "docker push ingest-api": { duration: 30 }, "/deploy\\.sh/": { duration: 20 }, "./smoke.sh staging": { duration: 45 } };
const environments = { production: { protection: { reviewers: ["lead"], approveAfter: 600 } } };
const ok = ops.ci.run(wf, { steps, environments });
ok.summary();
ok.timeline();
const broken = ops.ci.run(wf, { steps: { ...steps, "./smoke.sh staging": { duration: 45, exit: 1 } }, environments });
broken.summary();
```

```text
JOB                   CONCLUSION   QUEUED   DURATION   BILLABLE
✓ build               success      0s       1m32s      2m
✓ deploy-staging      success      0s       1m7s       2m
✓ deploy-production   success      0s       22s        1m

Run #1 success   Total duration: 13m1s   Billable time: 5m
                   0s                                            13m1s
build             |██████                                            | success 1m32s
deploy-staging    |      ████                                        | success 1m7s
deploy-production |          ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~█| success 22s
JOB                   CONCLUSION   QUEUED   DURATION   BILLABLE
✓ build               success      0s       1m32s      2m
X deploy-staging      failure      0s       1m7s       2m
- deploy-production   skipped

Run #1 failure   Total duration: 2m39s   Billable time: 4m
```

Birinchi run'da hamma ishlash 2 daqiqa 1 soniya, lekin umumiy davomiylik 13 daqiqa 1 soniya: `~` belgilari production approval'ni kutish (600 soniya) va u lead time'ning katta qismi. Ikkinchi run'da staging smoke test yiqildi, `deploy-production` `skipped`: sinalmagan artifact production'ga o'tmadi. Model approval kutishni ko'rsatadi, lekin odam o'zi qancha kechikishini bilmaydi: bu kutishni real pipeline'da o'lchang.

### Mashq: promote

`promote` funksiyasini yozing: faqat `newTag` qatori `from` dan `to` ga o'tadi. Starter butun faylni ko'chiradi va `to` muhitning replicas va namespace qiymatlarini yo'qotadi:

```ops run
// Config repo'ni fayllar xaritasi (yo'l -> mazmun) sifatida ko'rasiz.
// promote(files, from, to): `from` overlay'dagi image tag'ni `to` overlay'ga ko'chiradi.
// Faqat newTag o'zgaradi: namespace, replicas, label'lar `to` da o'z qiymatida qoladi.
type Files = Record<string, string>;
const overlay = (env: string, replicas: number, tag: string) => `resources:
- ../../base
namespace: l81-${env}
images:
- name: nginx
  newTag: ${tag}
replicas:
- name: ingest-api
  count: ${replicas}
`;
const path = (env: string) => `overlays/${env}/kustomization.yaml`;

function promote(files: Files, from: string, to: string): Files {
  // TODO: faqat newTag qatorini ko'chiring, files'ni o'zgartirmang
  return { ...files, [path(to)]: files[path(from)] };
}

const files: Files = {
  [path("dev")]: overlay("dev", 1, "1.28-alpine"),
  [path("staging")]: overlay("staging", 2, "1.27-alpine"),
};
const next = promote(files, "dev", "staging");
console.log(next[path("staging")]);
```

```ops test
check("staging faqat tag'ni oladi: 1.28-alpine", () => /newTag: 1\.28-alpine/.test(promote(files, "dev", "staging")[path("staging")]));
check("staging'ning namespace va replicas'i o'zgarmaydi", () => {
  const s = promote(files, "dev", "staging")[path("staging")];
  return s.includes("namespace: l81-staging") && /count: 2/.test(s) && !s.includes("l81-dev");
});
check("kirish obyekti o'zgarmaydi (yangi obyekt qaytadi)", () => {
  const before = JSON.stringify(files);
  const out = promote(files, "dev", "staging");
  return JSON.stringify(files) === before && out !== files;
});
check("boshqa yo'nalish va boshqa tag: staging -> production (2.0.1-rc.1)", () => {
  const f: Files = { [path("staging")]: overlay("staging", 2, "2.0.1-rc.1"), [path("production")]: overlay("production", 6, "1.27-alpine") };
  const s = promote(f, "staging", "production")[path("production")];
  return s.includes("newTag: 2.0.1-rc.1") && s.includes("count: 6") && s.includes("namespace: l81-production");
});
check("ikki marta promote qilish natijani o'zgartirmaydi (idempotent)", () => {
  const once = promote(files, "dev", "staging");
  return JSON.stringify(promote(once, "dev", "staging")) === JSON.stringify(once);
});
check("tag yo'q overlay'dan promote xato beradi", () => {
  try { promote({ [path("dev")]: "resources:\n- ../../base\n", [path("staging")]: overlay("staging", 2, "1") }, "dev", "staging"); } catch { return true; }
  return false;
});
```

## Qachon qo'llamaslik kerak

- **Besh va undan ko'p bosqichli zanjir.** Har bosqich qo'lda tasdiqli bo'lsa, o'zgarishlar to'planadi va partiya kattalashadi. Ko'pchilik jamoalarga staging va production yetarli; qo'shimcha ishonchni avtomatik darvozalar va progressive delivery (82-dars) beradi.
- **Staging production'ga o'xshamasa.** Ma'lumot hajmi, trafik shakli va tashqi bog'lanishlar farq qilsa, staging'dagi muvaffaqiyat ishonch emas, balki yolg'on xotirjamlik. Bunda staging'dan keyingi canary muhimroq.
- **Branch per muhit.** Yuqoridagi merge muammosi tufayli ehtiyotkorlik bilan. Papka per muhit odatda ancha oddiy.
- **Avtomatik promotion metrikasiz.** Faqat "deploy tugadi" ni darvoza qilish yetarli emas: pod'lar ishga tushgan, lekin xato ulushi oshgan bo'lishi mumkin.
- **Hotfix yo'li.** Hammasini bosqichma-bosqich o'tkazish incident paytida sekin. Hotfix uchun alohida, qisqa, lekin auditli yo'l (masalan production overlay'iga to'g'ridan-to'g'ri PR va retrospektiv tahlil) oldindan kelishilgan bo'lsin.
- **Replicas va HPA to'qnashuvi.** HPA boshqaradigan maydonni Git'da saqlasangiz, har sync uni qaytaradi. Argo CD best practices shu maydonni manifestdan olib tashlashni aytadi.

## Production'da

- **Har muhitdagi versiya bir qarashda.** `kubectl get deploy -A -o wide`, `argocd app list` yoki Flux'da `flux get kustomizations` va `flux get images all`. Bir xil servis uchun uch muhitdagi digest'lar oldin-ketin tartibda bo'lsin (production <= staging <= dev).
- **Drift.** Muhitlar orasidagi kutilmagan render farqini CI'da `kubectl kustomize` + `diff` bilan tekshiring. Klasterdagi qo'lda o'zgarishlarni controller'ning `selfHeal` yoki drift hisobotlari ko'rsatadi (80-dars).
- **Promotion lead time.** Har qadam uchun vaqt: commit'dan dev'gacha, dev'dan staging'gacha, staging'dan production'gacha. Eng uzun qadam odatda qo'lda kutish.
- **Change fail rate muhit kesimida.** Agar xatolar asosan production'da chiqsa, staging yetarli emas (parity). Xato staging'da chiqsa, darvoza ishlayapti.
- **Checklist.** Image digest bilan; config repo alohida; production'ga PR review; sync window va avtomatik health darvoza; rollback `git revert` bilan sinab ko'rilgan; migratsiyalar expand/contract; HPA maydonlari Git'da yo'q.

## Xulosa

- Artifact bir marta yig'iladi va muhitlar bo'ylab o'zgarishsiz (digest bilan) ko'chiriladi; muhitlar orasida faqat konfiguratsiya farq qiladi.
- GitOps'da promotion config repo'dagi commit: bitta qatorli diff, review, tarix va `git revert` bilan rollback.
- Muhit uchun papka (Kustomize overlay) odatda branch yoki repo'dan oddiyroq; repo per environment faqat kirishni cheklash kerak bo'lganda.
- Darvozalar avtomatik (health, smoke test, metrika), vaqtga bog'liq (Argo CD sync window, deny allow'dan kuchli) va odamga bog'liq (PR, required reviewers) bo'ladi; qo'lda kutish lead time'ni eng ko'p oshiradi.
- Rollback faqat konfiguratsiyani qaytaradi: sxema o'zgarishlari expand va contract bilan yozilsa, eski versiya ham ishlayveradi.
- Replicas kabi boshqa controller (HPA) boshqaradigan maydonni Git'da saqlamang.
