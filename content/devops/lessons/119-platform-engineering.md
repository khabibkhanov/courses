---
n: 119
slug: platform-engineering
title: "Platform engineering: internal developer platform va golden path"
summary: "Har yangi servis uchun Dockerfile, CI workflow va manifestlarni qo'lda nusxalash o'nlab bir-biriga o'xshamaydigan konfiguratsiya va tashqi jamoaga navbat yaratadi. CNCF Platforms white paper'ining platforma ta'rifi va 'mahsulot sifatida platforma' g'oyasi, Team Topologies'dagi to'rt jamoa turi, uch o'zaro ta'sir usuli va kognitiv yuk, Spotify'ning golden path tushunchasi, Backstage'ning Software Catalog (`catalog-info.yaml`) va Software Templates (scaffolder). Laboratoriyada bitta shablon repo fayllarini (catalog yozuvi, CI workflow, Deployment) hosil qiladi va ular `ops.yaml`, `ops.ci`, `ops.k8s` va `ops.policy` bilan tekshiriladi; platforma jamoasining xarajati modelda hisoblanadi."
duration: 60
sources:
  - id: cncf-platforms
    note: "Platforma ta'rifi, platform as a product, yaxshi platformaning xususiyatlari, imkoniyat sohalari (golden path shablonlari, portal, observability va boshqalar)"
  - id: backstage
    note: "Backstage nima: Software Catalog, Software Templates (scaffolder), TechDocs, plugin'lar; `Template` obyektidagi parameters va steps"
  - id: team-topologies
    note: "To'rt jamoa turi, uch o'zaro ta'sir usuli (collaboration, X-as-a-Service, facilitating), kognitiv yuk va thinnest viable platform"
  - id: golden-paths
    note: "Spotify golden path: tavsiya etilgan, qo'llab-quvvatlanadigan yo'l, majburiy emas"
quiz:
  - q: "Platforma jamoasi tez-tez 'platformadan foydalanish majburiy' deb qaror chiqardi, lekin ikki oydan keyin faqat 3 ta jamoa foydalanmoqda, qolganlari o'z skriptlarini yozishda. CNCF Platforms white paper'ining mantig'iga ko'ra nima noto'g'ri?"
    options:
      - "Platformada Kubernetes va bir nechta bulut uchun tayyor integratsiyalar yetishmaydi"
      - "Platforma mahsulot kabi yuritilmagan: foydalanuvchi ehtiyoji va qiymat o'rniga faqat mandat bor"
      - "Mandat yumshoq: skript yozishni texnik jihatdan taqiqlash va muddat qo'yish kerak edi"
      - "Platforma jamoasi juda katta: kichik jamoa bo'lsa, qabul qilish o'zi tezlashar edi"
    answer: 1
    explain: "White paper platformani foydalanuvchilari uchun mahsulot deb ataydi: ehtiyojni o'rganish, eng ko'p uchraydigan holatlarni birinchi o'ringa qo'yish, fikr-mulohaza va ko'rsatilgan qiymat bilan qabul qildirish. Faqat majburlash qarshilikka olib keladi. Texnologiya tanlovi (Kubernetes, bulut) bu muammoning sababi emas."
  - q: "Team Topologies'ga ko'ra platforma jamoasi stream-aligned jamoalar bilan odatda qaysi usulda ishlaydi?"
    options:
      - "X-as-a-Service: self-service xizmat, jamoalar uni so'rovsiz va kutmasdan ishlatadi"
      - "Collaboration: har bir jamoa bilan doimiy birga ishlab, kodini yozishadi"
      - "Facilitating: jamoalarni o'qitadi, lekin o'zi hech qanday xizmat bermaydi"
      - "Ticket navbati: jamoalar so'rov ochadi va platforma ularni bajarib beradi"
    answer: 0
    explain: "Platforma jamoasining maqsadi stream-aligned jamoalarning kognitiv yukini kamaytirish. Doimiy hamkorlik (collaboration) qimmat va faqat yangi imkoniyat topilayotganda vaqtincha mantiqli, X-as-a-Service esa masshtablanadi. Facilitating enabling jamoalarning xos usuli."
  - q: "Template bilan 80 ta repo yaratildi, har birida shablondan nusxa ko'chirilgan `ci.yaml` bor. Endi action'dagi xavfsizlik teshigini hammasida tuzatish kerak. Bu muammoni nima kamaytiradi?"
    options:
      - "Shablonni to'liqroq qilish, shunda eski repo'lar ham yangilanadi"
      - "Har repo'ga qo'lda alohida PR ochib, har birini o'zicha tuzatib chiqish"
      - "Har jamoadan o'z `ci.yaml` nusxasini o'zi yangilashini so'rash"
      - "Umumiy mantiqni versiyalangan reusable workflow'da bitta joyda saqlash"
    answer: 3
    explain: "Scaffold bir martalik nusxa: generatsiyadan keyin repo'lar shablondan ajralib ketadi (drift). Umumiy mantiqni reusable workflow, shared action yoki base chart'ga chiqarsangiz, shablon faqat unga havola qiladi. Platforma jamoasi bitta joyni yangilaydi va Renovate yoki Dependabot kabi vosita versiya havolasini repo'larga PR bilan yetkazadi."
  - q: "Backstage'da yangi servis yaratilganda `catalog:register` action'i nima qiladi?"
    options:
      - "Yangi servisni Kubernetes klasteriga birinchi marta deploy qiladi"
      - "Repo'dagi `catalog-info.yaml` faylini Software Catalog'ga ro'yxatdan o'tkazadi"
      - "Shablondan fayllarni hosil qilib, servisning Docker image'ini yig'adi"
      - "GitHub'da servis uchun yangi repo ochib, shablon fayllarini push qiladi"
    answer: 1
    explain: "Scaffolder qadamlari: `fetch:template` fayllarni hosil qiladi, `publish:github` repo yaratadi, `catalog:register` repo'dagi `catalog-info.yaml` ni katalogga ro'yxatdan o'tkazadi. Deploy va build Backstage'ning ishi emas, ular repo'dagi CI va GitOps zimmasida."
  - q: "Laboratoriya modelida 3 kishilik platforma jamoasi (yiliga 5400 soat) har servisga 32 soat ongoing va yangi servisga 27 soat tejaydi. 40 servisli kompaniyada nima kuzatiladi?"
    options:
      - "Jamoa darhol o'zini oqlaydi: tejalgan soat xarajatdan ancha ko'p"
      - "Bu hajmda o'zini oqlamaydi: ekvilibr 135 servis atrofida"
      - "Natija servis soniga bog'liq emas: tejam faqat jamoa kattaligiga qarab o'zgaradi"
      - "40 servisda aynan ekvilibr: tejam va xarajat ikkalasi 5400 soat"
    answer: 1
    explain: "40 servisda yillik tejam 1604 soat, jamoa xarajati esa 5400 soat. Ekvilibr nuqta tejam va xarajat tenglashgan joyda. Bu kichik kompaniyada to'liq platforma jamoasi emas, shablon va umumiy workflow'dan boshlash kerakligini ko'rsatadi. Bu faraz modeli, real raqam emas."
  - q: "Golden path haqida qaysi gap to'g'ri?"
    options:
      - "Golden path yagona ruxsat etilgan yo'l, undan chiqish texnik jihatdan yopiladi"
      - "Golden path faqat Kubernetes manifestlari va Helm chart'lariga tegishli tushuncha"
      - "Golden path tavsiya etilgan va qo'llab-quvvatlanadigan yo'l; boshqa yo'l ham mumkin"
      - "Golden path Backstage funksiyasi bo'lib, Backstage'siz uni joriy qilib bo'lmaydi"
    answer: 2
    explain: "Spotify tavsifida golden path majburiy emas: qo'llab-quvvatlanadigan, hujjatlashtirilgan, tez yo'l. Majbur qilish platformani mandatga aylantiradi. Golden path Backstage'siz ham mavjud bo'lishi mumkin: shablon repo, umumiy chart va hujjat yetarli. Backstage bu yo'lni topish va ishga tushirish interfeysi."
task:
  title: "Shablon renderer: values, yo'llar va begona ifodalar"
  prompt: |
    Backstage `fetch:template` qadamining kichik modelini yozing:

    - `render(text, values)` - matndagi `${{ values.nom }}` ifodalarini qiymat bilan almashtiradi. Bo'shliqlar ixtiyoriy (`${{values.nom}}` ham ishlaydi), qiymat son bo'lsa satrga aylanadi. Qiymat berilmagan bo'lsa `Error("missing value: nom")` tashlang. `values.` bilan boshlanmagan ifodalar (masalan GitHub Actions'ning `${{ github.sha }}`) **o'zgarishsiz** qolishi shart.
    - `renderAll(files, values)` - `{ yo'l: matn }` obyektidagi hamma fayl matnini va yo'l nomini ham `render` dan o'tkazadi (yo'lda `${{ values.name }}` bo'lishi mumkin).

    Starter faqat bitta aniq bo'shliqli yozuvni almashtiradi, yo'llarni tegmaydi va yetishmagan qiymatni jim qoldiradi.
  lang: ts
  starter: |
    // Matndagi ${{ values.nom }} ifodalarini almashtiradi.
    function render(text: string, values: Record<string, string | number>): string {
      // TODO: bo'shliqsiz yozuv, yetishmagan qiymat va begona ifodalar
      let out = text;
      for (const [k, v] of Object.entries(values)) out = out.split("${{ values." + k + " }}").join(String(v));
      return out;
    }

    // Fayl yo'llarini ham, matnlarini ham render qiladi.
    function renderAll(files: Record<string, string>, values: Record<string, string | number>): Record<string, string> {
      // TODO
      return { ...files };
    }

    const files = {
      "k8s/${{ values.name }}.yaml": "name: ${{ values.name }}\nport: ${{values.port}}\nsha: ${{ github.sha }}\n",
    };
    console.log(renderAll(files, { name: "geofence-api", port: 3000 }));
  solution: |
    // Matndagi ${{ values.nom }} ifodalarini almashtiradi.
    function render(text: string, values: Record<string, string | number>): string {
      return text.replace(/\$\{\{\s*values\.([A-Za-z_]\w*)\s*\}\}/g, (_m, key: string) => {
        if (!(key in values)) throw new Error("missing value: " + key);
        return String(values[key]);
      });
    }

    // Fayl yo'llarini ham, matnlarini ham render qiladi.
    function renderAll(files: Record<string, string>, values: Record<string, string | number>): Record<string, string> {
      const out: Record<string, string> = {};
      for (const [path, text] of Object.entries(files)) out[render(path, values)] = render(text, values);
      return out;
    }

    const files = {
      "k8s/${{ values.name }}.yaml": "name: ${{ values.name }}\nport: ${{values.port}}\nsha: ${{ github.sha }}\n",
    };
    console.log(renderAll(files, { name: "geofence-api", port: 3000 }));
  solutionNotes: |
    - Regex faqat `values.` prefiksli ifodani ushlaydi: `${{ github.sha }}` mos kelmaydi va o'zgarishsiz qoladi. Shablon generatori boshqa tizimning (GitHub Actions) sintaksisini buzmasligi kerak.
    - `\s*` bo'shliqlarni ixtiyoriy qiladi, `\w*` esa identifikator qismini oladi.
    - Yetishmagan qiymatda jim bo'sh satr qo'yish eng xavfli: noto'g'ri repo yaratiladi va xato keyinroq, deploy paytida chiqadi. Shuning uchun darhol xato.
    - `key in values` qiymat `0` yoki bo'sh satr bo'lganda ham to'g'ri ishlaydi (`if (!values[key])` bunda xato qilardi).
    - Yo'llar ham render qilinadi: bitta shablondan `k8s/${{ values.name }}.yaml` kabi fayl nomlari chiqadi.
  checklist:
    - "`${{ values.x }}` va `${{values.x}}` ikkala yozuv ishlaydi"
    - "Qiymat berilmasa aniq xato (`missing value: x`) tashlanadi"
    - "`${{ github.sha }}` kabi begona ifodalar tegilmaydi"
    - "Qiymat `0` yoki son bo'lsa ham to'g'ri almashtiriladi"
    - "Fayl yo'llari ham render qilinadi"
---

## Muammo

Telemetriya tizimi o'sdi. Boshida bitta `ingest-api` va `worker` bor edi, endi yana `geofence-api`, `alert-router`, `export-job` va `dashboard`. Har yangi servis uchun dasturchi o'tgan servisning repo'sidan Dockerfile, `.github/workflows/ci.yaml` va `k8s/` papkasini nusxalaydi, nomlarni almashtiradi va qolganini sinab ko'radi. Natija: `worker` uchun Dockerfile multi-stage, `export-job` uchun yo'q; ikkita servisning CI'sida eski `actions/checkout`; `alert-router` manifestida memory limit unutilgan; `geofence-api` `latest` tag bilan deploy qilinadi. Har servisda `catalog-info.yaml`ga o'xshash hech narsa yo'q, shuning uchun nechta servis borligi va egasi kim ekanini hech kim aniq aytolmaydi.

Dasturchilar buni o'zlari hal qila olmaydi: Node.js backend dasturchidan Dockerfile, GitHub Actions, Kubernetes manifest, Prometheus metrika, secret'lar va RBAC'ni bir vaqtda bilish talab qilinadi. Ikkinchi yo'l: har so'rovni "DevOps jamoa"ga ticket qilib berish. U holda navbat paydo bo'ladi: yangi servis uchun bir hafta kutish va jamoa kengayish o'rniga ticket'larga tobe bo'lib qoladi. Bu darsda ikkala yo'lga muqobil ko'riladi: dasturchilar ishlatadigan **ichki platforma**, uning ichidagi **golden path** va uni qanday o'lchash va nima uchun ba'zan qurmaslik kerakligi.

## Asosiy g'oya

### Platforma nima

Ichki platformalarni qurish va yuritish amaliyoti platform engineering deb ataladi, uning natijasi esa internal developer platform (IDP): dasturchilar o'z servislarini yaratish, deploy qilish va kuzatish uchun ishlatadigan ichki mahsulot.

CNCF TAG App Delivery'ning Platforms white paper'i ichki platformani shunday ta'riflaydi: foydalanuvchilar ehtiyojiga moslangan, bir-biri bilan integratsiyalangan cloud-native imkoniyatlar to'plami. U portal, shablon va self-service API'lar orqali xizmatlarni olish va ishlatishning yagona usulini beradi. Platforma jamoasi barcha xizmatlarni o'zi yozishi shart emas: boshqa jamoalar yoki boshqariladigan provayderlar ustiga eng yupqa foydali qatlam bo'lishi mumkin.

White paper'dagi yaxshi platformaning xususiyatlari (o'z so'zimiz bilan):

- Mahsulot sifatida quriladi va rivojlanadi: foydalanuvchilar ehtiyoji, eng ko'p uchraydigan holatlar, ularni jarayonga erta jalb qilish.
- Interfeyslar izchil: GUI, API, CLI va IDE bir xil modelni ko'rsatadi.
- Hujjat va onboarding yaxshi, golden path shablonlari bor.
- Self-service: oddiy ish uchun odam aralashmaydi.
- Murakkablikni yashiradi va kognitiv yukni kamaytiradi.
- Ixtiyoriy va tarkibiy: jamoa kerakli qismini oladi yoki o'zinikini ulaydi.
- Xavfsizlik va muvofiqlik default holatda.

Imkoniyat sohalari ro'yxati keng: veb-portal, API va CLI, golden path shablonlari, build va test avtomatizatsiyasi, delivery avtomatizatsiyasi, dev muhitlar, observability, infratuzilma, ma'lumot xizmatlari, xabar almashish, identity va secret'lar, xavfsizlik, artifact saqlash. Bu kursning deyarli har moduli shu ro'yxatdagi bitta qator: CI/CD (31-42), Kubernetes (43-76), GitOps (80), Terraform (84-92), Prometheus (93-105), secret'lar va policy (115-118). Platforma bularni dasturchi uchun bir interfeysga yig'adi, qaysi biri ichkarida nima bilan ishlashini esa yashiradi.

Muhim jihat: white paper mandatni ogohlantiradi. Faqat majburlash qarshilikka olib keladi, platforma foydalanuvchini fikr-mulohaza, hujjat va ko'rsatilgan qiymat bilan jalb qilishi kerak. Platformaga ham mahsulot kabi muomala qilinadi: roadmap, foydalanuvchilar so'rovi, qabul qilinish (adoption) o'lchovi.

### Team Topologies: nima uchun platforma jamoasi

Matthew Skelton va Manuel Pais'ning Team Topologies kitobi jamoalarni to'rt turga bo'ladi:

- **Stream-aligned** - biznes oqimi (masalan "telemetriya qabul qilish") bo'yicha ishlaydi, mahsulotni boshdan oxirigacha o'zi yuritadi. Kompaniyadagi jamoalarning asosiy qismi.
- **Platform** - stream-aligned jamoalar uchun ichki xizmatlar beradi, ularning kognitiv yukini kamaytiradi.
- **Enabling** - boshqa jamoalarga yangi amaliyotni o'rganishga yordam beradi (masalan xavfsizlik bo'yicha maslahatchi).
- **Complicated-subsystem** - chuqur mutaxassislik talab qiladigan komponentni olib yuradi (masalan geofence hisoblash algoritmi).

Kitobdagi markaziy tushuncha **kognitiv yuk**: bitta jamoa bir vaqtda ushlab tura oladigan narsalar miqdori cheklangan. Agar `ingest-api` jamoasi biznes mantig'idan tashqari Kubernetes, CI, observability va secret'larni ham bilishi shart bo'lsa, ish sekinlashadi va sifat tushadi. Platforma shu yukning bir qismini olib tashlaydi.

Jamoalar uch usulda o'zaro ta'sirlashadi: **collaboration** (birga ishlash, qimmat va vaqtinchalik), **X-as-a-Service** (bir jamoa xizmat beradi, boshqasi uni so'rovsiz ishlatadi) va **facilitating** (bir jamoa boshqasiga o'rganishda yordam beradi). Platforma uchun asosiy usul X-as-a-Service. Kitob yana "thinnest viable platform" g'oyasini beradi: platforma kerak bo'lgan minimal qatlam, katta ichki Heroku emas.

### Golden path

Spotify muhandislik maqolasida golden path "biror narsani qurishning tavsiya etilgan, qo'llab-quvvatlanadigan yo'li" sifatida tavsiflanadi: shablon, hujjat va avtomatlashtirish bilan. Bu yagona yo'l emas, ixtiyoriy, lekin eng oson. Boshqa yo'lni tanlagan jamoa uni o'zi qo'llab-quvvatlaydi. Shuning uchun golden path mandatdan farq qiladi: jamoa uni majburiyat uchun emas, undan kam ish chiqishi uchun tanlaydi.

Bizning domenda golden path shunday ko'rinadi: dasturchi "yangi Node.js servis" shablonini tanlaydi, nom, port va jamoani kiritadi. Bir necha daqiqadan keyin repo tayyor: multi-stage Dockerfile (19-21), CI workflow (32-36), tekshirilgan Deployment manifest (52-56), katalogdagi yozuv, dashboard va alert'lar uchun kerakli metrika endpoint'i. Birinchi deploy'gacha yo'l ikki kundan bir soatgacha qisqaradi.

### Backstage

Backstage hujjatida tushuntirilishicha, bu tayyor mahsulot emas, **developer portal qurish uchun framework**. Uning asosiy qismlari:

- **Software Catalog** - barcha servislar, API'lar, resurslar, jamoalar va ularning bog'lanishlarining yagona reestri. Ma'lumot har repo ildizidagi `catalog-info.yaml` fayldan olinadi.
- **Software Templates** (scaffolder) - yangi komponent yaratish uchun shablonlar. Qadamlar ketma-ketligi: fayllarni hosil qilish, repo yaratish, katalogga yozish.
- **TechDocs** - repo'dagi markdown hujjatlarni portalda ko'rsatadi.
- Plugin'lar - CI holati, Kubernetes obyektlari, alert'lar va boshqa narsalar uchun.

`catalog-info.yaml` oddiy yozuvdir:

```yaml
apiVersion: backstage.io/v1alpha1
kind: Component
metadata:
  name: geofence-api
  description: Geofence tekshiruvi servisi
spec:
  type: service
  lifecycle: production
  owner: group:telemetry
```

Shablon esa `scaffolder.backstage.io/v1beta3` guruhidagi `Template` obyekti. Hujjatdagi namunaga o'xshash (qisqartirilgan):

```yaml
apiVersion: scaffolder.backstage.io/v1beta3
kind: Template
metadata:
  name: node-service
  title: Node.js servis
spec:
  owner: group:platform
  type: service
  parameters:
    - title: Servis ma'lumotlari
      required: [name, repoUrl]
      properties:
        name: { title: Nom, type: string }
        repoUrl:
          title: Repozitoriy
          type: string
          ui:field: RepoUrlPicker
  steps:
    - id: fetch
      name: Fayllarni hosil qilish
      action: fetch:template
      input:
        url: ./skeleton
        values:
          name: ${{ parameters.name }}
    - id: publish
      name: Repo yaratish
      action: publish:github
      input:
        repoUrl: ${{ parameters.repoUrl }}
    - id: register
      name: Katalogga yozish
      action: catalog:register
      input:
        repoContentsUrl: ${{ steps.publish.output.repoContentsUrl }}
        catalogInfoPath: /catalog-info.yaml
```

Bu yerda Backstage bu muhitda ishga tushirilmaydi: yuqoridagi YAML hujjat bo'yicha ko'rsatilgan. Laboratoriyada esa shu qadamlardan birinchisini (`fetch:template`) o'zimiz modellaymiz.

## Chuqurroq: shablonning chegaralari va platformaning narxi

### Scaffold bir martalik nusxa

Eng katta tuzoq: shablon repo'ni bir marta yaratadi va uzilib qoladi. 80 ta servis 80 ta bir xil `ci.yaml` nusxasi bilan yashaydi. Action'da zaiflik topilganda (38-darsda supply chain) 80 ta PR kerak. Yechim: ikki qatlam.

1. **Umumiy mantiq markazda, versiyalanadi.** CI'dagi qadamlar GitHub Actions'ning reusable workflow'iga (`jobs.<id>.uses: acme/platform/.github/workflows/service-ci.yaml@v3`) yoki shared action'ga chiqariladi. Deployment uchun umumiy Helm chart (78-79) yoki Kustomize base (77) ishlatiladi. Servis repo'sida faqat parametrlar qoladi.
2. **Repo'larga versiya havolasi avtomatik yetkaziladi.** Renovate yoki Dependabot (38-dars) `@v3` dan `@v4` ga o'tishni PR sifatida ochadi.

Laboratoriya modelida reusable workflow ochilmaydi, shuning uchun u yerda CI to'liq faylda yoziladi. Real golden path'da faylning katta qismi bitta `uses:` qatoriga aylanadi.

### Platforma narxi va o'lchovi

Platforma jamoasi xarajat: 3 muhandis yilda ming soatlab ish. U qancha servisdan keyin o'zini oqlaydi, hisob oddiy: yillik tejam (servislar soni, har biriga tejalgan soat) jamoa xarajatidan oshishi kerak. Pastdagi laboratoriyada shu hisob modelda ko'rsatiladi. Natija muhim va ko'pchilik uchun kutilmagan: kichik kompaniyada to'liq platforma jamoasi pul tejamaydi, shablon va umumiy workflow esa deyarli bepul.

Nimani o'lchash kerak: birinchi deploy'gacha vaqt (yangi servis uchun), shablonni tanlagan jamoalar ulushi (adoption), dasturchilar qoniqishi (so'rov), golden path'dagi va undan tashqaridagi servislarning DORA metrikalari (1-dars: lead time va change fail rate). Agar golden path'dagi servislarning lead time'i qisqa bo'lmasa, platforma qiymat bermayapti. Kognitiv yuk sub'ektiv, uni davriy so'rov bilan baholash mumkin ("deploy qilish uchun nimalarni bilish kerak edi?").

## Misol: shablondan repo, CI va manifest

Laboratoriyada golden path'ning `fetch:template` qadamini yozamiz: `scaffold()` parametrlardan uchta fayl hosil qiladi. Keyin ularni mavjud modellar tekshiradi: `ops.yaml.lint` fayllarni, `ops.ci` workflow'ni (graf, lint, ishga tushirish), `ops.k8s` manifestni (klasterga qo'llash).

```ops run
function scaffold(v: { name: string; port: number; team: string; owner: string }) {
  const catalog = `apiVersion: backstage.io/v1alpha1
kind: Component
metadata:
  name: ${v.name}
  description: ${v.name} servisi (golden path shablonidan)
spec:
  type: service
  lifecycle: production
  owner: ${v.owner}
`;
  const ci = `name: ci
"on":
  push: { branches: [main] }
  pull_request: { branches: [main] }
permissions: { contents: read }
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm test
  image:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - run: docker build -t ghcr.io/acme/${v.name}:\${{ github.sha }} .
`;
  const deploy = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${v.name}
  labels: { app: ${v.name}, team: ${v.team} }
spec:
  replicas: 2
  selector: { matchLabels: { app: ${v.name} } }
  template:
    metadata:
      labels: { app: ${v.name}, team: ${v.team} }
    spec:
      securityContext:
        runAsNonRoot: true
        seccompProfile: { type: RuntimeDefault }
      containers:
      - name: ${v.name}
        image: ghcr.io/acme/${v.name}:1.0.0
        ports: [{ containerPort: ${v.port} }]
        resources:
          requests: { cpu: 100m, memory: 128Mi }
          limits: { memory: 256Mi }
        securityContext:
          allowPrivilegeEscalation: false
          capabilities: { drop: [ALL] }
`;
  return { "catalog-info.yaml": catalog, ".github/workflows/ci.yaml": ci, "k8s/deployment.yaml": deploy };
}

const files = scaffold({ name: "geofence-api", port: 3000, team: "telemetry", owner: "group:telemetry" });
for (const [path, text] of Object.entries(files)) {
  console.log(path.padEnd(28), ops.yaml.lint(text).length ? "yaml ogohlantirish bor" : "yaml ok", text.split("\n").length - 1, "qator");
}
const wf = ops.ci.load(files[".github/workflows/ci.yaml"]);
wf.jobsGraph().print();
const lint = ops.ci.lint(wf);
console.log("CI lint:", lint.length, "ogohlantirish (SHA pin yo'q):", [...new Set(lint.map((p) => p.message.split("'")[1]))].join(", "));
const run = ops.ci.run(wf, { files: { "package-lock.json": "{}" }, steps: { "npm ci": { duration: 35 }, "npm test": { duration: 25 }, "/docker build/": { duration: 50 } } });
run.summary();

const c = new ops.k8s.Cluster({ seed: 1 });
c.app("ghcr.io/acme/geofence-api:1.0.0", { startup: 3 });
c.apply(files["k8s/deployment.yaml"]);
c.run(20);
c.kubectl("get deploy,pods");
```

```text
catalog-info.yaml            yaml ok 9 qator
.github/workflows/ci.yaml    yaml ok 20 qator
k8s/deployment.yaml          yaml ok 25 qator
1-bosqich: test
2-bosqich: image
CI lint: 3 ogohlantirish (SHA pin yo'q): actions/checkout@v5, actions/setup-node@v5
JOB       CONCLUSION   QUEUED   DURATION   BILLABLE
✓ test    success      0s       1m6s       2m
✓ image   success      0s       53s        1m

Run #1 success   Total duration: 1m59s   Billable time: 3m
NAME                           READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/geofence-api   2/2     2            2           20s

NAME                                READY   STATUS    RESTARTS   AGE
pod/geofence-api-5688d8548f-j644h   1/1     Running   0          20s
pod/geofence-api-5688d8548f-ldb4n   1/1     Running   0          20s
```

Birinchi uch qator: shablon uchta fayl hosil qildi va hammasi YAML jihatidan to'g'ri (`on` kaliti qo'shtirnoqda: 6-darsdagi YAML 1.1 tuzog'i shablonda bir marta hal qilinadi, 80 repo'da emas). Keyin CI modeli: `test` va `image` job'lari, `needs` bilan bog'langan, workflow modelda muvaffaqiyatli o'tdi (job'larning davomiyligi laboratoriyaga berilgan farazlar, real runner'niki emas). `setup-node` ning `cache: npm` ishlashi uchun repo'da `package-lock.json` bo'lishi kerak: modelda uni bermasak workflow shu qadamda yiqiladi, aynan real runner'dagi xato kabi. Shuning uchun shablon skeleton'iga lock fayli ham kirishi kerak.

CI lint natijasi shablonning o'zidagi kamchilikni ko'rsatdi: `uses: actions/checkout@v5` commit SHA'ga pin qilinmagan (38-dars). Bu platforma jamoasi uchun foydali: kamchilik bitta joyda, shablonda tuzatiladi va yangi servislarga avtomatik tushadi. Eski servislar uchun esa yuqoridagi reusable workflow yechimi kerak. Oxirgi qism: manifest klasterga qo'llandi, ikki replika `Running`.

Endi golden path'ning "xavfsiz default" va'dasi. Qo'lda nusxalangan manifest ko'pincha 117-darsdagi Pod Security `restricted` darajasidan o'tmaydi, shablondan chiqqan o'tadi. Admission policy (118-dars) esa shu farqni klasterda majburiy qiladi.

```ops run
const handMade = {
  metadata: { labels: { app: "alert-router" } },
  spec: { containers: [{ name: "alert-router", image: "ghcr.io/acme/alert-router:latest", securityContext: { privileged: true } }] },
};
const golden = {
  metadata: { labels: { app: "geofence-api" } },
  spec: {
    securityContext: { runAsNonRoot: true, seccompProfile: { type: "RuntimeDefault" } },
    containers: [{ name: "geofence-api", image: "ghcr.io/acme/geofence-api:1.0.0", securityContext: { allowPrivilegeEscalation: false, capabilities: { drop: ["ALL"] } } }],
  },
};
ops.policy.podSecurity(handMade, "restricted").print();
ops.policy.podSecurity(golden, "restricted").print();
```

```text
Warning: would violate PodSecurity "restricted:latest": allowPrivilegeEscalation != false (container "alert-router" must set securityContext.allowPrivilegeEscalation=false), unrestricted capabilities (container "alert-router" must set securityContext.capabilities.drop=["ALL"]), privileged (container "alert-router" must not set securityContext.privileged=true), runAsNonRoot != true (pod or container "alert-router" must set securityContext.runAsNonRoot=true), seccompProfile (pod or container "alert-router" must set securityContext.seccompProfile.type to "RuntimeDefault" or "Localhost")
Pod/?: PodSecurity "restricted:latest" talablariga mos
```

Qo'lda yozilgan variantda `privileged`, `allowPrivilegeEscalation`, `capabilities`, `runAsNonRoot` va `seccompProfile` buzilishlari bir xabarda ro'yxatlandi (xabar formati Kubernetes manba kodidan). Shablonli variantda esa dasturchi hech narsa yozmadi, hammasi skeleton'da turibdi.

Endi iqtisod. Quyidagi raqamlar **model farazlari**, real tashkilotdan olingan ma'lumot emas: 3 muhandislik platforma jamoasi yiliga 5400 soat, har servisga yiliga 32 soat ongoing tejam (patch, upgrade, hujjat, onboarding), yangi servisga yana 27 soat tejam, yangi servislar soni mavjudning 30% i.

```ops run
const teamCost = 3 * 1800;          // soat/yil: 3 muhandis
const ongoingSave = 32;             // soat/yil har servisga
const setupSave = 27;               // soat har yangi servisga
const newRatio = 0.3;               // yiliga yangi servislar ulushi
const saving = (services: number) => services * ongoingSave + services * newRatio * setupSave;
const rows = [20, 40, 80, 134, 135, 200, 400].map((s) => ({
  servislar: s,
  "tejam, soat": Math.round(saving(s)),
  "xarajat, soat": teamCost,
  sof: Math.round(saving(s) - teamCost),
}));
ops.table(rows);
const be = teamCost / (ongoingSave + newRatio * setupSave);
console.log("ekvilibr nuqta:", be.toFixed(1), "servis");
```

```text
 servislar | tejam, soat | xarajat, soat | sof
-----------+-------------+---------------+-------
 20        | 802         | 5400          | -4598
 40        | 1604        | 5400          | -3796
 80        | 3208        | 5400          | -2192
 134       | 5373        | 5400          | -27
 135       | 5414        | 5400          | 14
 200       | 8020        | 5400          | 2620
 400       | 16040       | 5400          | 10640
ekvilibr nuqta: 134.7 servis
```

Model bo'yicha 134 servisda jamoa hali oqlanmagan (sof natija manfiy), 135 da ijobiy bo'ladi: ekvilibr 134.7 servis. 40 servisli kompaniyada jamoa yiliga 3800 soat atrofida zarar qiladi. Natija farazlarga juda sezgir: tejam 2 baravar bo'lsa, ekvilibr ham 2 baravar pasayadi. Shuning uchun hisobni o'zingizning o'lchovlaringiz bilan qayta qiling: birinchi deploy'gacha vaqtni o'lchang, tejamni faraz qilib qoldirmang. Asosiy xulosa: kichik tashkilotda "platforma jamoasi" emas, shablon repo, reusable workflow va umumiy chart'dan boshlang, bu `thinnest viable platform` g'oyasi.

### Mashq: shablon renderer

Backstage `fetch:template` ning asosiy qismini yozing: `${{ values.nom }}` ifodalarini almashtirish, yetishmagan qiymatda xato va GitHub Actions'ning `${{ github.sha }}` kabi ifodalariga tegmaslik.

```ops run
// Matndagi ${{ values.nom }} ifodalarini almashtiradi.
function render(text: string, values: Record<string, string | number>): string {
  // TODO: bo'shliqsiz yozuv, yetishmagan qiymat va begona ifodalar
  let out = text;
  for (const [k, v] of Object.entries(values)) out = out.split("${{ values." + k + " }}").join(String(v));
  return out;
}

// Fayl yo'llarini ham, matnlarini ham render qiladi.
function renderAll(files: Record<string, string>, values: Record<string, string | number>): Record<string, string> {
  // TODO
  return { ...files };
}

const files = {
  "k8s/${{ values.name }}.yaml": "name: ${{ values.name }}\nport: ${{values.port}}\nsha: ${{ github.sha }}\n",
};
console.log(renderAll(files, { name: "geofence-api", port: 3000 }));
```

```ops test
check("bo'shliqli va bo'shliqsiz yozuv ishlaydi", () => render("a=${{ values.x }} b=${{values.x}}", { x: "1" }) === "a=1 b=1");
check("son qiymat satrga aylanadi, 0 ham", () => render("${{ values.n }}", { n: 0 }) === "0");
check("yetishmagan qiymat xato beradi", () => {
  try { render("${{ values.nom }}", {}); return false; } catch (e) { return String((e as Error).message) === "missing value: nom"; }
});
check("begona ifoda tegilmaydi", () => render("${{ github.sha }} ${{ values.x }}", { x: "v" }) === "${{ github.sha }} v");
check("yo'l nomi ham render qilinadi", () => {
  const r = renderAll({ "k8s/${{ values.name }}.yaml": "n: ${{ values.name }}" }, { name: "worker" });
  return Object.keys(r)[0] === "k8s/worker.yaml" && r["k8s/worker.yaml"] === "n: worker";
});
check("ortiqcha qiymat zarar qilmaydi, takrorlangan ifoda hammasi almashadi", () => render("${{ values.a }}-${{ values.a }}", { a: "q", z: "w" }) === "q-q");
```

## Qachon qo'llamaslik kerak

- **Kichik tashkilot.** Yuqoridagi hisob ko'rsatdi: bir necha servis va kichik jamoada to'liq platforma jamoasi tejagandan ko'p xarajat qiladi. Shablon repo va umumiy workflow yetadi, Backstage'ni o'rnatish va qo'llab-quvvatlash o'zi bir odamning to'liq ishi.
- **Portal platforma emas.** Backstage o'rnatish platforma qurish degani emas. Portal faqat interfeys, qiymat shablon ortidagi avtomatlashtirish va ishonchli infratuzilmada. Portal bor, ammo shablonlar eskirgan bo'lsa, u foydasiz katalogga aylanadi.
- **Mandat.** Golden path majburlansa, jamoalar uni aylanib o'tadi, platforma jamoasi esa o'zining haqiqiy foydalanuvchilaridan ajralib qoladi. Qiymat ko'rsatish va qabul qilinishni o'lchash majburlashdan yaxshi.
- **Yagona o'lchamga moslashtirish.** Real vaqt tizimi, batch job va ML servisi bir shablonga sig'maydi. Bir nechta golden path (servis, job, frontend) va chiqish yo'li (escape hatch) kerak.
- **Bir martalik scaffold bilan cheklanish.** Fayllarni nusxalash va undan keyin e'tiborsiz qoldirish drift yaratadi. Yangilanishlar uchun versiyalangan umumiy komponentlar kerak.
- **Platforma jamoasi ichki mahsulotsiz.** Roadmap, foydalanuvchilar bilan aloqa va metrikalarsiz jamoa ticket'larni bajaradigan yana bir "Ops" navbatiga aylanadi, bu esa boshlang'ich muammoning o'zi.

## Production'da

Nimani o'lchash:

- Yangi servis uchun birinchi production deploy'gacha vaqt: shablon bilan va shablonsiz.
- Golden path'dagi servislar ulushi (adoption) va undan chiqib ketgan jamoalarning sabablari.
- DORA metrikalari (1-dars): lead time va change fail rate, golden path va qolganlar bo'yicha alohida.
- Katalogning to'liqligi: egasi yo'q servislar soni, `catalog-info.yaml` bo'lmagan repo'lar.
- Dasturchilar so'rovi: kognitiv yuk, hujjat sifati, platforma jamoasi javob tezligi.

Checklist:

1. Birinchi navbatda shablon repo va reusable workflow, keyin portal. Portalni faqat katalogga haqiqiy ehtiyoj bo'lganda qo'shing.
2. Skeleton'ga xavfsiz default'lar kiriting: `securityContext`, resurs limitlari, probe'lar, metrika endpoint'i, `catalog-info.yaml`.
3. Umumiy mantiqni versiyalang (`@v3`) va yangilanishni avtomatik yetkazing.
4. Shablon o'zi CI'dan o'tsin: har o'zgarishda namunaviy servis generatsiya qilinib, lint, build va klasterga qo'llash sinovidan o'tkazilsin.
5. Policy (118-dars) golden path'ning minimal talablarini majburiy qilsin, qolganini shablon yumshoq tavsiya qilsin.
6. Platformaga mahsulot sifatida qarang: roadmap, foydalanuvchilar bilan muntazam uchrashuv, adoption va qoniqish metrikasi.

## Xulosa

- Platforma ichki mahsulot: dasturchilar uchun self-service imkoniyatlar to'plami, maqsadi kognitiv yukni kamaytirish va birinchi deploy'gacha vaqtni qisqartirish.
- Team Topologies'da platforma jamoasi stream-aligned jamoalarga X-as-a-Service usulida xizmat qiladi va imkon qadar yupqa (thinnest viable) bo'ladi.
- Golden path tavsiya etilgan va qo'llab-quvvatlanadigan yo'l, majburiy emas. Uning kuchi xavfsiz default'lar va kam ishda.
- Backstage portal qurish framework'i: Software Catalog `catalog-info.yaml` dan, Software Templates esa `fetch:template`, `publish:github` va `catalog:register` qadamlaridan iborat.
- Scaffold bir martalik nusxa, shuning uchun umumiy mantiqni versiyalangan reusable workflow va chart'ga chiqaring.
- Platforma jamoasi servislar soni yetarli bo'lgandagina o'zini oqlaydi: hisobni o'z o'lchovlaringiz bilan qiling, kichik tashkilotda shablondan boshlang.
