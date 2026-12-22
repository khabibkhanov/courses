---
n: 1
slug: devops-nima
title: "Kurs, laboratoriya va DevOps nima: CALMS va DORA metrikalari"
summary: "Kurs tuzilishi va brauzerdagi `ops` laboratoriyasi: `ops run` va `ops test` bloklari, deterministik modellar (YAML, Kubernetes klasteri, CI, Terraform, Prometheus). DevOps nima va nima emas: rol yoki asbob emas, dasturni yozishdan production'gacha bo'lgan yo'lni qisqartiradigan madaniyat va amaliyotlar. CALMS modeli, DevOps Handbook'ning uch yo'li va DORA'ning besh metrikasi (change lead time, deployment frequency, failed deployment recovery time, change fail rate, deployment rework rate). Real git tag'lardan lead time o'lchanadi, laboratoriyada esa bir xil o'zgarishlar oqimi katta va kichik partiyalarda deploy qilinadi."
duration: 55
sources:
  - id: devops-handbook
    note: "Kirish va 1-qism (uch yo'l: flow, feedback, continual learning), 2-bob (kichik partiyalar va lead time)"
  - id: accelerate
    note: "1-2-boblar (software delivery performance o'lchovi), 3-bob (tempo va barqarorlik o'rtasida trade-off yo'qligi)"
  - id: dora-metrics
    note: "Besh metrika va ularning ta'riflari, throughput va instability guruhlari, metrikani maqsadga aylantirish xavfi"
  - id: dora-research
    note: "DORA tadqiqot dasturi va yillik hisobotlar: chegaralar har yili qayta hisoblanadi"
quiz:
  - q: "Jamoa yangi \"DevOps engineer\" lavozimini ochdi. U deploy skriptlarini yozadi, dasturchilar esa kodni hali ham ikki haftada bir \"release\" bo'limiga topshiradi va production muammolarini ko'rmaydi. Bu darsdagi ta'rif bo'yicha nima bo'ldi?"
    options:
      - "DevOps joriy qilindi: deploy skriptlari yozilgani avtomatlashtirish borligini bildiradi"
      - "Devor joyida qoldi, orasiga uchinchi jamoa qo'shildi: oqim va qayta aloqa qisqarmadi"
      - "Bu to'g'ri yondashuv, lekin DevOps to'liq bo'lishi uchun Kubernetes yetishmayapti"
      - "Katta jamoada DevOps aynan shunday alohida lavozim orqali joriy qilinadi, boshqa yo'l yo'q"
    answer: 1
    explain: "DevOps lavozim yoki asbob emas, balki o'zgarishni commit'dan production'gacha tez va xavfsiz olib borish va production'dan tez qayta aloqa olishga qaratilgan madaniyat va amaliyotlar. Yangi lavozim devorni olib tashlamasa, CALMS'dagi Culture va Sharing bajarilmaydi. Kubernetes yoki kompaniya hajmi bu yerda sabab emas."
  - q: "DORA ta'rifi bo'yicha change lead time qayerdan qayergacha o'lchanadi?"
    options:
      - "Vazifa (ticket) ochilgandan o'sha o'zgarish production'ga chiqqunicha"
      - "PR ochilgandan review tugab, asosiy branch'ga merge bo'lgunicha"
      - "CI pipeline ishga tushgandan deploy bosqichi muvaffaqiyatli tugagunicha"
      - "Version control'ga commit qilingandan production'da deploy bo'lgunicha"
    answer: 3
    explain: "dora.dev ta'rifi: commit'dan production'gacha. Ticket'dan boshlangan vaqt (mahsulot lead time) rejalashtirish va navbatni ham o'z ichiga oladi, uni jamoa yetkazib berish tizimi to'liq nazorat qilmaydi. PR review va CI vaqti lead time'ning faqat bo'laklari."
  - q: "Laboratoriyada A jamoa 2 haftada bir (40 o'zgarish bilan), B jamoa har ish kuni (4 o'zgarish bilan) deploy qildi. Har o'zgarish bir xil 3% ehtimol bilan xato olib keladi. Nega A ning change fail rate'i ancha yuqori?"
    options:
      - "40 ta o'zgarishli deploy'da kamida bitta xato bo'lish ehtimoli 4 talikdagidan ancha katta"
      - "A jamoaning kodi sifatsizroq: har bir o'zgarishining xato qilish ehtimoli yuqoriroq"
      - "A jamoa juma kunlari deploy qilgan, dam olish kuni oldidan xatolar ko'proq chiqadi"
      - "A jamoa testlarni kamroq yozgan, shuning uchun xatolar production'gacha yetib borgan"
    answer: 0
    explain: "Modelda kod sifati ikki jamoada bir xil (har o'zgarish 3%). Farq faqat partiya hajmida: deploy xato bo'lishi uchun undagi o'zgarishlardan bittasining xatosi yetarli. Juma va testlar modelda yo'q. Real hayotda kichik partiya xatoni topishni ham osonlashtiradi, bu tiklash vaqtida ko'rinadi."
  - q: "Rahbar har jamoaga \"choraklik maqsad: haftada kamida 20 deploy\" qo'ydi. dora.dev ogohlantirishiga ko'ra nima kutiladi?"
    options:
      - "Hammasi yaxshilanadi, chunki yuqori deployment frequency barqarorlik bilan birga keladi"
      - "Hech narsa o'zgarmaydi, chunki metrika hisobot uchun va jamoa xulqiga ta'sir qilmaydi"
      - "Metrika \"o'ynatiladi\": mayda deploy'lar ko'payadi, tizim yaxshilanmaydi"
      - "Change fail rate nolga yaqinlashadi, chunki har bir deploy ichida o'zgarish juda kam bo'ladi"
    answer: 2
    explain: "dora.dev metrikani maqsadga aylantirishni xato deb ataydi: bu metrikani o'ynatish ehtimolini oshiradi (Goodhart qonuni). Metrikalar xizmat yoki ilova darajasida tizimni yaxshilash uchun, jamoalarni solishtirish yoki ularga reja qo'yish uchun emas."
  - q: "Kechagi deploy'dan keyin xatolar ko'paydi, jamoa 40 daqiqadan keyin tuzatish (hotfix) deploy qildi. DORA metrikalarida bu qanday aks etadi?"
    options:
      - "Deployment frequency oshadi, xolos: hotfix ham deploy, qolgan metrikalar o'zgarmaydi"
      - "Change fail rate, failed deployment recovery time va deployment rework rate'da"
      - "Deploy vaqtida pipeline yiqilmagani uchun DORA metrikalarining hech birida ko'rinmaydi"
      - "Change lead time'da ko'rinadi, chunki hotfix asl o'zgarishdan ancha kech production'ga chiqdi"
    answer: 1
    explain: "Darhol aralashuv talab qilgan deploy change fail rate'ga, uning tiklanish vaqti failed deployment recovery time'ga kiradi. Incident sababli rejadan tashqari qilingan deploy deployment rework rate'ning ta'rifi. Hotfix deploy frequency'ni ham oshiradi, lekin buni yaxshilanish deb hisoblash xato: shuning uchun metrikalar birga o'qiladi."
  - q: "Accelerate kitobi va DORA tadqiqotlari tempo (throughput) va barqarorlik (instability) haqida qaysi xulosaga kelgan?"
    options:
      - "Tez deploy qilish barqarorlikni pasaytiradi, shuning uchun jamoa bittasini tanlashi kerak"
      - "Barqarorlik tempga bog'liq emas va uni alohida sekin release jarayoni bilan ta'minlash kerak"
      - "Ikkalasi bir-biriga bog'liq emas: tempni oshirish barqarorlikka na foyda, na zarar beradi"
      - "Kuchli jamoalarda tezlik ham, barqarorlik ham birga yaxshi: ular orasida majburiy tanlov yo'q"
    answer: 3
    explain: "Tadqiqot \"tezlik yoki barqarorlik\" degan an'anaviy tanlovni tasdiqlamagan: kuchli jamoalar ikkala guruh metrikalarida ham yaxshi. Mexanizm laboratoriyada ko'rinadi: kichik partiya xato ehtimolini ham, aybdor o'zgarishni topish vaqtini ham kamaytiradi."
task:
  title: "DORA metrikalarini qo'lda hisoblash"
  prompt: |
    Uchta funksiyani yozing:

    - `leadTimesHours(deploys)` - har deploy'dagi **har bir** commit uchun lead time'ni soatda qaytaradi (`deploy.at - commitAt`).
    - `median(xs)` - tartiblanmagan ro'yxatning medianasi: toq sonli bo'lsa o'rtadagi element, juft bo'lsa o'rtadagi ikki elementning o'rtachasi.
    - `changeFailRate(deploys)` - `failed: true` bo'lgan deploy'lar ulushi (0 dan 1 gacha), bo'sh ro'yxatda 0.

    Vaqtlar ISO satr ko'rinishida (`Date.parse` bilan millisekundga o'giring). Starter faqat birinchi commit'ni oladi, medianani tartiblamasdan hisoblaydi va change fail rate'ni hisoblamaydi. Testlar kichik qo'lda tuzilgan misollarni va tasodifiy 30 deploy'li tarixni `ops.dora.metrics` natijasi bilan solishtiradi.
  lang: ts
  starter: |
    type Deploy = { at: string; commitAt: string[]; failed?: boolean };

    // Har commit uchun lead time (soat): deploy vaqti - commit vaqti.
    function leadTimesHours(deploys: Deploy[]): number[] {
      // TODO: hamma deploy'lardagi hamma commit'lar uchun hisoblang
      return deploys.map((d) => (Date.parse(d.at) - Date.parse(d.commitAt[0])) / 3600e3);
    }

    // Median: tartiblangan ro'yxatning o'rtasi; juft sonli bo'lsa ikki o'rtadagining o'rtachasi.
    function median(xs: number[]): number {
      // TODO
      return xs[Math.floor(xs.length / 2)];
    }

    // Change fail rate: xato deploy'lar ulushi (0..1).
    function changeFailRate(deploys: Deploy[]): number {
      // TODO
      return 0;
    }

    const sample: Deploy[] = [
      { at: "2026-11-03T10:00:00Z", commitAt: ["2026-11-02T09:10:00Z", "2026-11-02T15:40:00Z"] },
      { at: "2026-11-04T16:30:00Z", commitAt: ["2026-11-04T11:00:00Z"] },
      { at: "2026-11-06T17:00:00Z", commitAt: ["2026-11-05T08:20:00Z", "2026-11-06T13:00:00Z"], failed: true },
    ];
    console.log("lead median:", median(leadTimesHours(sample)).toFixed(2), "soat, CFR:", changeFailRate(sample));
  solution: |
    type Deploy = { at: string; commitAt: string[]; failed?: boolean };

    // Har commit uchun lead time (soat): deploy vaqti - commit vaqti.
    function leadTimesHours(deploys: Deploy[]): number[] {
      return deploys.flatMap((d) => d.commitAt.map((c) => (Date.parse(d.at) - Date.parse(c)) / 3600e3));
    }

    // Median: tartiblangan ro'yxatning o'rtasi; juft sonli bo'lsa ikki o'rtadagining o'rtachasi.
    function median(xs: number[]): number {
      const s = [...xs].sort((a, b) => a - b);
      const mid = Math.floor(s.length / 2);
      return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
    }

    // Change fail rate: xato deploy'lar ulushi (0..1).
    function changeFailRate(deploys: Deploy[]): number {
      return deploys.length ? deploys.filter((d) => d.failed).length / deploys.length : 0;
    }

    const sample: Deploy[] = [
      { at: "2026-11-03T10:00:00Z", commitAt: ["2026-11-02T09:10:00Z", "2026-11-02T15:40:00Z"] },
      { at: "2026-11-04T16:30:00Z", commitAt: ["2026-11-04T11:00:00Z"] },
      { at: "2026-11-06T17:00:00Z", commitAt: ["2026-11-05T08:20:00Z", "2026-11-06T13:00:00Z"], failed: true },
    ];
    console.log("lead median:", median(leadTimesHours(sample)).toFixed(2), "soat, CFR:", changeFailRate(sample));
  solutionNotes: |
    - Lead time har commit uchun alohida o'lchanadi: bitta deploy'da 5 ta commit bo'lsa, ro'yxatga 5 ta qiymat tushadi. Shuning uchun `map` emas, `flatMap`.
    - Median o'rtacha qiymatdan barqaror: bitta 2 haftalik commit o'rtachani keskin oshiradi, medianaga deyarli ta'sir qilmaydi. Hisoblashdan oldin nusxani tartiblash shart (`[...xs].sort`), aks holda asl massiv o'zgaradi va natija tartibga bog'liq bo'ladi.
    - `sort((a, b) => a - b)` - sonlar uchun; argumentsiz `sort()` satr sifatida solishtiradi (`10 < 4`).
    - Change fail rate ning maxraji deploy'lar soni, commit'lar emas. Bo'sh ro'yxatda nolga bo'lishdan saqlaning.
  checklist:
    - "Har deploy'dagi har commit lead time ro'yxatiga tushadi"
    - "Median tartiblangan nusxa ustida hisoblanadi, juft holatda o'rtacha olinadi"
    - "Sonlar raqam sifatida tartiblanadi, satr sifatida emas"
    - "Change fail rate deploy'lar soniga bo'linadi, bo'sh ro'yxatda 0"
---

## Muammo

`ingest-api` servisi GPS trekerlardan koordinatalarni qabul qiladi. Dasturchilar har kuni bir necha commit qiladi, lekin production'ga o'zgarish ikki haftada bir, juma kuni kechqurun "release" sifatida chiqadi. Release'dan oldin bir kun "muzlatish" bo'ladi, keyin alohida jamoa serverga yangi versiyani qo'lda o'rnatadi. Har ikkinchi release'dan keyin nimadir buziladi: dashboard xaritasi bo'sh qoladi yoki `worker` navbatni o'qishni to'xtatadi. Kim aybdor ekanini topish uchun 40 ta o'zgarishni birma-bir ko'rib chiqish kerak, shuning uchun tiklash soatlab cho'ziladi. Natijada jamoa release'lardan qo'rqadi va ularni yanada kamroq, yanada kattaroq qiladi. Bu esa xavfni yanada oshiradi.

Bunga "ko'proq test yozamiz" yoki "Kubernetes o'rnatamiz" deb javob berish oson. Lekin muammo bitta asbobda emas. U o'zgarish commit'dan production'gacha qanday yo'l bosishi, yo'lda qancha kutishi va production'dan dasturchiga qayta aloqa qancha vaqtda kelishi bilan bog'liq. Buni o'lchamasdan turib qaysi o'zgarish yordam berganini bilib bo'lmaydi. Bu dars kursning qolgan 119 darsi uchun asos qo'yadi: DevOps nima, uni qanday o'lchash mumkin va brauzerdagi laboratoriya qanday ishlaydi.

## Asosiy g'oya

### Kurs qanday tuzilgan

Kurs 14 moduldan iborat va kodni yozishdan uni production'da kuzatishgacha bo'lgan yo'lni tartib bilan bosib o'tadi:

| Modul | Darslar | Mavzu |
|---|---|---|
| Asoslar | 1-6 | DevOps, Twelve-Factor, git oqimi, versiyalash, muhitlar, YAML |
| Konteynerlar ichidan | 7-16 | namespace va cgroup, OCI image, layer, overlayfs, runtime, registry |
| Dockerfile va image build | 17-25 | build cache, multi-stage, BuildKit, base image, Node.js image |
| Docker Compose | 26-30 | lokal muhit, `depends_on`, healthcheck, debug |
| CI/CD | 31-42 | GitHub Actions, cache, testlar, secrets, supply chain, deploy strategiyalari |
| Kubernetes arxitekturasi | 43-51 | API server, etcd, controller, scheduler, pod |
| Workload'lar | 52-61 | Deployment, rolling update, probe, graceful shutdown, resurslar |
| Tarmoq va storage | 62-70 | Service, DNS, Ingress, NetworkPolicy, PV/PVC |
| Masshtablash | 71-76 | HPA, VPA, node autoscaling, yuqori mavjudlik, upgrade |
| Paketlash va GitOps | 77-83 | Kustomize, Helm, GitOps, progressive delivery |
| Infrastructure as Code | 84-92 | Terraform plan, state, graf, modullar |
| Observability | 93-105 | Prometheus, PromQL, histogram, loglar, tracing |
| SRE va incident'lar | 106-114 | SLO, error budget, alerting, incident, postmortem |
| DevSecOps va yakun | 115-120 | secret'lar, RBAC, admission, platform engineering |

O'quvchi sifatida sizni Node.js backend dasturchi deb hisoblaymiz: `docker run` va `git push` qilgansiz, CI'da qizil build ko'rgansiz va `kubectl get pods` ishlatgansiz. Konteyner ichidagi namespace, cgroup, signal va OOM mavzulari Linux kursida batafsil yoritilgan, bu yerda ularga havola beramiz. Har darsda bir xil tartib: production'da ko'rinadigan muammo, mexanizm, laboratoriyada isbot, chegara holatlar va production uchun amaliy xulosa.

### Laboratoriya: `ops run` va `ops test`

Darslardagi `ops run` bloklari brauzerning o'zida ishlaydigan TypeScript kodi. Kod oldiga `ops` kutubxonasi qo'shiladi: unda DevOps asboblarining **deterministik o'quv modellari** bor. YAML parser (1.2 va 1.1 qoidalari bilan), OCI image va registry, Dockerfile build va uning cache'i, GitHub Actions workflow modeli, Kubernetes klaster simulyatori, Terraform plan va state, Kustomize va Helm, Prometheus vaqt qatorlari bazasi va PromQL, Alertmanager, SLO hisoblari, tracing va yuklama modeli. Kod Web Worker'da 5 soniya chegarasi bilan ishlaydi, tarmoqqa va haqiqiy Docker yoki Kubernetes'ga chiqmaydi. Tasodif faqat `seed` orqali beriladi va vaqt modelning o'z soati bilan yuradi, shuning uchun bir xil kod har safar bir xil natija beradi.

Model haqiqiy tizim emas. Ular mexanizmni ko'rsatish uchun yozilgan va formatlari real asboblarga yaqin: Kubernetes modeli `kubectl` jadvallarini, Terraform modeli `terraform plan` matnini, PromQL modeli Prometheus natijalarini takrorlaydi. Farq bor joyda darsda aniq aytamiz va real asbob chiqishini alohida beramiz. Real chiqishlar shu kurs uchun haqiqiy Docker 29, Kubernetes 1.37 (k3s), Helm 4 va Terraform 1.17 da olingan.

Har darsda bitta mashq bor: `ops run` starter kodi va undan keyin `ops test` bloki. Testlar `check(nom, () => boolean)` ko'rinishida yozilgan va sizning kodingiz bilan bir muhitda ishlaydi. Starter xatosiz ishlaydi, lekin testlardan o'tmaydi: vazifa uni tuzatish.

### DevOps nima va nima emas

2009 yilda ikki voqea bu so'zga asos bo'ldi. Velocity konferensiyasida Flickr'dan John Allspaw va Paul Hammond dasturchilar va operatsiya jamoasi hamkorligida kuniga o'ndan ortiq deploy qilish haqida gapirdi. Shu yili Patrick Debois Gentda birinchi DevOpsDays konferensiyasini o'tkazdi. G'oya oddiy edi: dasturchilar (Dev) o'zgarishni tezroq chiqarishni xohlaydi, operatsiya jamoasi (Ops) barqarorlik uchun javob beradi va o'zgarishdan qo'rqadi. Ular orasidagi devor ikkala maqsadga ham zarar qiladi.

DevOps lavozim, jamoa nomi yoki asbob emas. Bu dasturiy ta'minotni commit'dan production'gacha tez va xavfsiz yetkazish va production'dan tez o'rganishga qaratilgan madaniyat va amaliyotlar to'plami. "DevOps engineer" lavozimi ochilib, dasturchilar kodni hali ham boshqa jamoaga "otib yuborsa", devor yo'qolmaydi: shunchaki unga yangi qavat qo'shiladi. Docker, Kubernetes va CI bu amaliyotlarni bajarishga yordam beradigan asboblar, xolos.

### CALMS

DevOps'ni baholash uchun keng tarqalgan model CALMS. Avval Damon Edwards va John Willis CAMS deb taklif qilgan, keyin Jez Humble unga Lean'ni qo'shgan:

- **Culture** (madaniyat): umumiy javobgarlik. Servisni yozgan jamoa uning production'dagi holatini ham ko'radi, incident'dan keyin aybdor qidirilmaydi, tizim tuzatiladi (110-darsda blameless postmortem).
- **Automation** (avtomatlashtirish): build, test, deploy va infratuzilma qo'lda emas, takrorlanadigan kod bilan (CI/CD modulida va Terraform modulida).
- **Lean**: kichik partiyalar, kutish va navbatlarni kamaytirish, oqimni ko'rinadigan qilish.
- **Measurement** (o'lchash): o'zgarish oqimi va production holati raqamlarda. Bu darsdagi DORA metrikalari va observability moduli.
- **Sharing** (bo'lishish): bilim, asbob va xulosalar jamoalar orasida ochiq.

### Uch yo'l

The DevOps Handbook xuddi shu g'oyani uch tamoyil bilan beradi. Birinchi yo'l **flow**: ish chapdan o'ngga, dasturchidan mijozga tez va kichik bo'laklarda oqsin. Ikkinchi yo'l **feedback**: o'ngdan chapga, production'dan dasturchiga xabar tez kelsin (testlar, monitoring, alert). Uchinchi yo'l **uzluksiz o'rganish va tajriba**: xatolardan tizimli xulosa chiqarish va xavfsiz tajriba qilish madaniyati. Kursning har moduli shu uchtadan biriga xizmat qiladi: CI/CD va Kubernetes flow uchun, observability feedback uchun, SRE moduli o'rganish uchun.

### DORA metrikalari

Madaniyatni o'lchab bo'lmaydi, lekin uning natijasini o'lchash mumkin. DORA tadqiqot dasturi (hozir Google Cloud tarkibida) yillar davomida minglab jamoalar so'rovlari asosida dasturiy ta'minot yetkazib berish samaradorligini besh metrika bilan o'lchaydi. Ta'riflar dora.dev sahifasidan:

| Metrika | Nima o'lchanadi | Guruh |
|---|---|---|
| Change lead time | o'zgarish commit qilingandan production'ga deploy bo'lgunicha vaqt | throughput |
| Deployment frequency | ma'lum davrdagi deploy'lar soni yoki deploy'lar orasidagi vaqt | throughput |
| Failed deployment recovery time | darhol aralashuv talab qilgan xato deploy'dan tiklanish vaqti | throughput |
| Change fail rate | deploy'dan keyin darhol aralashuv talab qilgan deploy'lar ulushi | instability |
| Deployment rework rate | production'dagi incident sababli qilingan rejadan tashqari deploy'lar ulushi | instability |

Throughput guruhi o'zgarish tizimdan qanchalik tez o'tishini, instability guruhi esa bu o'zgarishlar qanchalik tez-tez muammo keltirishini ko'rsatadi. Avvalgi "to'rt kalit" modelida tiklash vaqti MTTR deb atalgan edi. Hozirgi nom aniqroq: faqat deploy keltirib chiqargan nosozlikdan tiklanish o'lchanadi, ma'lumot markazidagi elektr uzilishi emas. Accelerate kitobining asosiy xulosasi: kuchli jamoalar ikkala guruhda ham yaxshi. Tezlik va barqarorlik orasida "bittasini tanlang" degan tanlov ma'lumotlarda tasdiqlanmagan.

## Chuqurroq: o'lchash qoidalari va partiya hajmi

Metrikani hisoblash uchun ikki manba kerak: version control (commit vaqtlari) va deploy tarixi (qaysi commit qachon production'ga chiqdi). Eng oddiy yo'l har deploy'ni git tag bilan belgilash. Shunda lead time `tag vaqti - commit vaqti`, deployment frequency esa davrdagi tag'lar soni. Xato deploy va tiklanish vaqti incident tizimidan (yoki rollback va hotfix deploy'laridan) olinadi.

Bir necha nozik joy bor:

- **Lead time har commit uchun alohida.** Deploy'da 40 ta commit bo'lsa, 40 ta qiymat bor. Ularni o'rtacha emas, median va yuqori persentil (p90) bilan ko'rsating: bitta uzoq turgan branch o'rtachani buzadi.
- **Davr tanlovi.** Haftada bir deploy qiladigan jamoaning bir kunlik oynasidagi deployment frequency nol yoki 7 bo'lib chiqadi. Kamida bir necha hafta oling.
- **Darajasi.** dora.dev metrikalarni ilova yoki servis darajasida qo'llashni tavsiya qiladi. Turli servislarni bitta raqamga aralashtirish va jamoalarni bir-biri bilan solishtirish noto'g'ri xulosaga olib boradi: mobil ilova va ichki API turli cheklovlarga ega.
- **Maqsad emas.** dora.dev ochiq ogohlantiradi: metrikani reja yoki maqsadga aylantirish uni o'ynatishga undaydi. "Haftada 20 deploy" talabi bo'sh deploy'larni ko'paytiradi, tizimni yaxshilamaydi. Metrika qaysi to'siqni olib tashlash kerakligini topish uchun.
- **Chegaralar o'zgaradi.** "Elite", "high", "medium", "low" chegaralari har yilgi hisobotda so'rov natijalaridan qayta hisoblanadi. Shuning uchun ularni yodlamang va kodga qattiq yozmang, joriy hisobotga qarang.

Nega kichik partiya ham tezroq, ham barqarorroq? Har o'zgarish mustaqil ravishda `q` ehtimol bilan xato olib keladi desak, `n` ta o'zgarishli deploy xato bo'lish ehtimoli `1 - (1 - q)^n`. `q = 0.03` da 4 o'zgarishli deploy uchun bu 11.5% atrofida, 40 o'zgarishli uchun 70% atrofida. Bundan tashqari, xato topilganda aybdor o'zgarishni qidirish nomzodlar soniga bog'liq: 4 tadan topish 40 tadan topishdan tez. Lead time ham partiya hajmiga bog'liq: o'zgarish tayyor bo'lgach keyingi release'ni kutadi, ikki haftalik siklda bu o'rtacha bir hafta kutish demak. Bu Lean'dagi navbat g'oyasi: ish tayyor, lekin turibdi.

## Misol: laboratoriya va DORA metrikalari

Avval laboratoriya bilan tanishamiz. Birinchi qism YAML modelida bitta satrning ikki xil o'qilishini ko'rsatadi (6-darsda batafsil). Ikkinchi qism uch node'li Kubernetes klaster modelida Deployment yaratadi va 20 soniya model vaqtini o'tkazadi.

```ops run
// 1) YAML: GitHub Actions workflow'idagi `on` kaliti YAML 1.2 va 1.1 qoidalarida
const wf = "on: push\nenv:\n  COUNTRY: NO\n";
console.log("1.2:", JSON.stringify(ops.yaml.parse(wf)));
console.log("1.1:", JSON.stringify(ops.yaml.parse(wf, { version: "1.1" })));

// 2) Kubernetes modeli: 3 node'li klaster, Deployment va kubectl chiqishi
const c = new ops.k8s.Cluster({ seed: 1, nodes: ["node-1", "node-2", "node-3"].map((name) => ({ name })) });
c.app("ingest-api:1.0", { startup: 2 });
c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 3
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec:
      containers:
      - name: api
        image: ingest-api:1.0
        resources: { requests: { cpu: 100m, memory: 128Mi } }`);
c.run(20);
c.kubectl("get deploy,pods -o wide"); // kubectl chiqishini o'zi chop etadi
```

```text
1.2: {"on":"push","env":{"COUNTRY":"NO"}}
1.1: {"true":"push","env":{"COUNTRY":false}}
NAME                         READY   UP-TO-DATE   AVAILABLE   AGE   CONTAINERS   IMAGES           SELECTOR
deployment.apps/ingest-api   3/3     3            3           20s   api          ingest-api:1.0   app=ingest-api

NAME                              READY   STATUS    RESTARTS   AGE   IP          NODE     NOMINATED NODE   READINESS GATES
pod/ingest-api-789bff544f-j644h   1/1     Running   0          20s   10.42.1.2   node-2   <none>           <none>
pod/ingest-api-789bff544f-ldb4n   1/1     Running   0          20s   10.42.0.2   node-1   <none>           <none>
pod/ingest-api-789bff544f-p6wmm   1/1     Running   0          20s   10.42.2.2   node-3   <none>           <none>
```

YAML 1.1 qoidalarida `on` kaliti `true` boolean'ga, `NO` qiymati `false`ga aylandi. GitHub Actions workflow'idagi `on:` kaliti va Norvegiya mamlakat kodi shu sababli mashhur muammolar. Kubernetes modeli esa haqiqiy `kubectl get deploy,pods -o wide` formatida javob berdi: scheduler uchta pod'ni uchta node'ga taqsimladi, pod IP'lari node'ning pod CIDR'idan olindi. Pod nomidagi `789bff544f` ReplicaSet'ning pod template hash'i (52-darsda).

### Real git tarixidan lead time

Endi metrikalar. Haqiqiy git repository'da har deploy annotated tag bilan belgilangan bo'lsa, lead time'ni shell bilan hisoblash mumkin. Quyida shu muhitda yaratilgan kichik repository: besh commit va uchta deploy tag'i.

```bash
git for-each-ref --sort=creatordate --format='%(refname:short) %(creatordate:iso-strict)' refs/tags
prev=""
for tag in $(git tag --sort=creatordate); do
  d=$(git for-each-ref --format='%(creatordate:unix)' refs/tags/$tag)
  for ct in $(git log --format=%ct ${prev:+$prev..}$tag); do echo "$tag $(( (d-ct)/60 )) min"; done
  prev=$tag
done
```

```text
deploy-2026.11.03 2026-11-03T10:00:00+00:00
deploy-2026.11.04 2026-11-04T16:30:00+00:00
deploy-2026.11.06 2026-11-06T17:00:00+00:00
deploy-2026.11.03 1100 min
deploy-2026.11.03 1490 min
deploy-2026.11.04 330 min
deploy-2026.11.06 240 min
deploy-2026.11.06 1960 min
```

`prev..tag` diapazoni oldingi deploy'dan keyingi commit'larni beradi: har commit qaysi deploy bilan production'ga chiqqanini aniqlashning asosiy g'oyasi shu. Haqiqiy loyihada merge commit'lar, cherry-pick va bir necha muhit bu hisobni murakkablashtiradi, shuning uchun deploy vaqtini CI/CD tizimi o'zi yozib boradi (39-darsda image pipeline).

### Laboratoriyada besh metrika

Xuddi shu deploy'larni `ops.dora.metrics` ga beramiz va ikkita voqea qo'shamiz: 6-noyabrdagi deploy xato chiqdi, 18:10 da hotfix bilan tiklandi. Hotfix rejadan tashqari deploy, shuning uchun `rework: true`.

```ops run
// Git tag'lardan olingan uchta deploy (yuqoridagi real chiqish bilan bir xil vaqtlar).
const deploys = [
  { at: "2026-11-03T10:00:00Z", commitAt: ["2026-11-02T09:10:00Z", "2026-11-02T15:40:00Z"] },
  { at: "2026-11-04T16:30:00Z", commitAt: ["2026-11-04T11:00:00Z"] },
  { at: "2026-11-06T17:00:00Z", commitAt: ["2026-11-05T08:20:00Z", "2026-11-06T13:00:00Z"], failed: true, restoredAt: "2026-11-06T18:10:00Z" },
  { at: "2026-11-06T18:10:00Z", commitAt: ["2026-11-06T17:50:00Z"], rework: true },
];
const m = ops.dora.metrics(deploys, { period: { from: "2026-11-02T00:00:00Z", to: "2026-11-09T00:00:00Z" } });
m.print();
console.log("lead time median:", m.changeLeadTime.medianHours, "soat");
```

```text
 metric                          | value
---------------------------------+-----------------------------------------
 Deployment frequency            | 0.571/kun (4/hafta)
 Change lead time                | median 11.92h, p90 28.75h (6 o'zgarish)
 Change fail rate                | 25.0% (1/4)
 Failed deployment recovery time | median 1.17h
 Deployment rework rate          | 25.0%
davr: 2026-11-02 .. 2026-11-09 (7 kun). Chegaralar uchun joriy DORA hisobotiga qarang.
lead time median: 11.92 soat
```

Lead time medianasi 11.92 soat: oltita qiymat (0.33, 4, 5.5, 18.33, 24.83 va 32.67 soat) tartiblanganda o'rtadagi ikkitasining o'rtachasi. p90 qiymati 28.75 soat: eng sekin o'zgarishlar dushanba kuni yozilib, deploy'ni bir kun kutgan. To'rt deploy'dan bittasi xato (25%), u 1 soat 10 daqiqada tiklangan. Hotfix deploy frequency'ni oshirdi, lekin rework rate ham 25% ga chiqdi: metrikalarni birga o'qish kerakligi shundan.

### Katta va kichik partiyalar

Endi Chuqurroq bo'limidagi hisobni modelda tekshiramiz. Bir xil o'zgarishlar oqimi (8 hafta, har ish kuni 4 ta commit) ikki xil rejimda deploy qilinadi: A jamoa har ikkinchi juma, B jamoa har ish kuni soat 16:00 da. Xato ehtimoli (har o'zgarishga 3%) va tiklash vaqti formulasi (0.5 soat va har o'zgarish uchun 0.2 soat) modelning **farazlari**, real ma'lumot emas. Natija tasodifga bog'liq bo'lmasligi uchun 50 ta ikki oylik davr simulyatsiya qilinadi va o'rtachasi olinadi.

```ops run
// Bir xil o'zgarishlar oqimi, ikki xil deploy rejimi: 8 hafta, har ish kuni 4 ta commit (09:00-18:00).
// MODEL farazlari (real tizim emas): har o'zgarish 3% ehtimol bilan xato olib keladi;
// xato deploy'ni tiklash = 0.5 soat + deploy'dagi har o'zgarish uchun 0.2 soat (aybdorni qidirish).
const H = 3600e3, DAY = 24 * H, start = Date.parse("2026-09-07T00:00:00Z"); // dushanba

function simulate(seed: number, deployDays: number[]) {
  const rnd = ops.prng(seed);
  const commits: number[] = [];
  for (let d = 0; d < 56; d++) {
    if (d % 7 >= 5) continue; // dam olish kunlari
    for (let i = 0; i < 4; i++) commits.push(start + d * DAY + 9 * H + rnd() * 9 * H);
  }
  commits.sort((a, b) => a - b);
  const deploys: any[] = [];
  let i = 0;
  for (const d of deployDays) {
    const at = start + d * DAY + 16 * H;
    const batch: number[] = [];
    while (i < commits.length && commits[i] < at) batch.push(commits[i++]);
    if (!batch.length) continue;
    const failed = batch.some(() => rnd() < 0.03);
    deploys.push({ at, commitAt: batch, failed, restoredAt: failed ? at + (0.5 + 0.2 * batch.length) * H : undefined });
  }
  return ops.dora.metrics(deploys, { period: { from: start, to: start + 56 * DAY } });
}

function team(name: string, deployDays: number[]) {
  const runs = [...Array(50).keys()].map((s) => simulate(s + 1, deployDays)); // 50 ta "ikki oy"
  const avg = (f: (m: any) => number) => +(runs.reduce((a, m) => a + f(m), 0) / runs.length).toFixed(1);
  return {
    jamoa: name,
    "deploy/hafta": avg((m) => m.deploymentFrequency.perWeek),
    "o'zgarish/deploy": avg((m) => m.changeLeadTime.changes / m.deployments),
    "lead median, soat": avg((m) => m.changeLeadTime.medianHours),
    "CFR, %": avg((m) => m.changeFailRate * 100),
    "tiklash, soat": avg((m) => m.failedDeploymentRecoveryTime.medianHours),
  };
}
const everyOtherFriday = [11, 25, 39, 53];
const everyWorkday = [...Array(56).keys()].filter((d) => d % 7 < 5);
ops.table([team("A: 2 haftada bir", everyOtherFriday), team("B: har ish kuni", everyWorkday)]);
```

```text
 jamoa            | deploy/hafta | o'zgarish/deploy | lead median, soat | CFR, % | tiklash, soat
------------------+--------------+------------------+-------------------+--------+---------------
 A: 2 haftada bir | 0.5          | 39.8             | 168.2             | 76     | 8.5
 B: har ish kuni  | 5            | 4                | 4.5               | 12.6   | 1.4
```

Kod sifati ikki jamoada bir xil, faqat partiya hajmi farq qiladi. Shunga qaramay A jamoada lead time medianasi bir haftaga yaqin: o'zgarish tayyor bo'lgach keyingi release'ni kutadi. Change fail rate 76% (nazariy qiymat 70% atrofida, 50 davrdagi tasodifiy farq bilan), B da 12.6% (nazariy 11.5%). Tiklash vaqti esa faraz bo'yicha partiyaga bog'liq va B da olti barobar qisqa. Real jamoada bu farq bundan ham katta bo'lishi mumkin: katta release'da o'zgarishlar bir-biri bilan ta'sirlashadi va rollback ham qiyinlashadi. Modeldagi farazlarni o'zgartirib ko'ring: `0.03` ni `0.01` ga tushirsangiz, ikkala jamoaning CFR'i kamayadi, lekin nisbat saqlanadi.

### Mashq: DORA metrikalarini qo'lda hisoblash

`ops.dora.metrics` qora quti bo'lib qolmasligi uchun asosiy hisoblarni o'zingiz yozing: har commit uchun lead time, mediana va change fail rate. Starter faqat birinchi commit'ni oladi va medianani tartiblamasdan hisoblaydi.

```ops run
type Deploy = { at: string; commitAt: string[]; failed?: boolean };

// Har commit uchun lead time (soat): deploy vaqti - commit vaqti.
function leadTimesHours(deploys: Deploy[]): number[] {
  // TODO: hamma deploy'lardagi hamma commit'lar uchun hisoblang
  return deploys.map((d) => (Date.parse(d.at) - Date.parse(d.commitAt[0])) / 3600e3);
}

// Median: tartiblangan ro'yxatning o'rtasi; juft sonli bo'lsa ikki o'rtadagining o'rtachasi.
function median(xs: number[]): number {
  // TODO
  return xs[Math.floor(xs.length / 2)];
}

// Change fail rate: xato deploy'lar ulushi (0..1).
function changeFailRate(deploys: Deploy[]): number {
  // TODO
  return 0;
}

const sample: Deploy[] = [
  { at: "2026-11-03T10:00:00Z", commitAt: ["2026-11-02T09:10:00Z", "2026-11-02T15:40:00Z"] },
  { at: "2026-11-04T16:30:00Z", commitAt: ["2026-11-04T11:00:00Z"] },
  { at: "2026-11-06T17:00:00Z", commitAt: ["2026-11-05T08:20:00Z", "2026-11-06T13:00:00Z"], failed: true },
];
console.log("lead median:", median(leadTimesHours(sample)).toFixed(2), "soat, CFR:", changeFailRate(sample));
```

```ops test
const near = (a: number, b: number) => Math.abs(a - b) < 0.01;
check("bitta commit'li deploy: lead time 5.5 soat", () => {
  const l = leadTimesHours([{ at: "2026-11-04T16:30:00Z", commitAt: ["2026-11-04T11:00:00Z"] }]);
  return l.length === 1 && near(l[0], 5.5);
});
check("har commit hisobga olinadi (2 deploy, 3 commit)", () =>
  leadTimesHours([
    { at: "2026-11-03T10:00:00Z", commitAt: ["2026-11-02T09:10:00Z", "2026-11-02T15:40:00Z"] },
    { at: "2026-11-04T16:30:00Z", commitAt: ["2026-11-04T11:00:00Z"] },
  ]).length === 3);
check("median juft sonli ro'yxatda o'rtadagi ikkitasining o'rtachasi", () => median([10, 1, 4, 30]) === 7);
check("median toq sonli va tartiblanmagan ro'yxatda", () => median([9, 2, 5]) === 5);
check("change fail rate 1/4 = 0.25", () =>
  changeFailRate([
    { at: "2026-11-01T10:00:00Z", commitAt: [] }, { at: "2026-11-02T10:00:00Z", commitAt: [], failed: true },
    { at: "2026-11-03T10:00:00Z", commitAt: [] }, { at: "2026-11-04T10:00:00Z", commitAt: [] },
  ]) === 0.25);
check("tasodifiy 30 deploy'da ops.dora.metrics bilan bir xil", () => {
  const rnd = ops.prng(42), t0 = Date.parse("2026-10-01T00:00:00Z");
  const ds: Deploy[] = [...Array(30).keys()].map((i) => {
    const at = t0 + i * 86400e3;
    const n = 1 + Math.floor(rnd() * 4);
    return { at: new Date(at).toISOString(), commitAt: [...Array(n)].map(() => new Date(at - rnd() * 72 * 3600e3).toISOString()), failed: rnd() < 0.2 };
  });
  const ref = ops.dora.metrics(ds);
  return near(median(leadTimesHours(ds)), ref.changeLeadTime.medianHours) && near(changeFailRate(ds), ref.changeFailRate);
});
```

## Qachon qo'llamaslik kerak

- **Metrikani maqsad qilib qo'ymang.** Jamoaga "lead time 1 soatdan kam bo'lsin" deb reja berish uni o'ynatishga olib keladi: o'zgarishlar sun'iy bo'linadi yoki xavfli tekshiruvlar olib tashlanadi. Metrika to'siqni topish uchun: lead time'ning qaysi qismi (review kutish, CI, qo'lda tasdiq) uzun ekanini qidiring.
- **Jamoalarni solishtirmang.** Embedded firmware, mobil ilova va ichki API turli cheklovlarga ega. Bitta jamoaning vaqt bo'yicha o'zgarishi ikki jamoa raqamlaridan foydaliroq.
- **"Tez-tez deploy" xavfsizlik to'rsiz xavfli.** Avtomatik testlar, kuzatuv va tez rollback bo'lmasa, deploy'larni ko'paytirish shunchaki xatolarni ko'paytiradi. Kichik partiya mexanizmi faqat feedback (ikkinchi yo'l) bilan birga ishlaydi.
- **DevOps'ni lavozim yoki asbob xaridi bilan almashtirmang.** Kubernetes'ga ko'chish lead time'ni o'zi kamaytirmaydi. Agar o'zgarish ikki haftalik release kutsa, yangi platforma ham shuni kutadi.
- **Tashqi tashkiliy cheklovlar.** Ba'zi sohalarda (to'lov, tibbiyot) deploy'lar qonuniy tasdiq talab qiladi. Bunday joyda maqsad tasdiqlash jarayonini avtomatlashtirish va dalillarni pipeline'da yig'ish (38-darsda supply chain), nazoratni olib tashlash emas.

## Production'da

- Deploy tarixini avtomatik yozib boring: har production deploy'da commit SHA, vaqt va natija (CI/CD tizimi, git tag yoki deploy event'lari). Qo'lda to'ldirilgan jadval tezda eskiradi.
- Lead time'ni bo'laklarga ajrating: commit'dan PR'gacha, review kutish, CI vaqti, merge'dan deploy'gacha. Eng uzun bo'lak birinchi navbatdagi ish.
- Xato deploy ta'rifini oldindan kelishing: rollback, hotfix yoki incident ochilishi. Ta'rif o'zgarsa, change fail rate tarixini taqqoslab bo'lmaydi.
- Metrikalarni servis bo'yicha, haftalik yoki oylik oynada, median va p90 bilan ko'rsating. Tendensiya bitta raqamdan muhim.
- Ikkala guruhni birga kuzating: deployment frequency oshib, change fail rate ham oshsa, sifat to'ri yetishmaydi (35-36-darslarda CI testlari va sifat darvozalari).

## Xulosa

- DevOps lavozim yoki asbob emas: o'zgarishni commit'dan production'gacha tez va xavfsiz olib borish va production'dan tez o'rganish madaniyati va amaliyotlari.
- CALMS (Culture, Automation, Lean, Measurement, Sharing) va uch yo'l (flow, feedback, uzluksiz o'rganish) kursning har modulini shu maqsadga bog'laydi.
- DORA besh metrikasi: change lead time, deployment frequency va failed deployment recovery time (throughput), change fail rate va deployment rework rate (instability). Ular servis darajasida, birga va tendensiya sifatida o'qiladi.
- Kichik partiyalar lead time'ni ham, xato ehtimolini ham, tiklash vaqtini ham kamaytiradi: `1 - (1 - q)^n` formulasi va laboratoriya buni ko'rsatdi.
- `ops run` bloklari deterministik o'quv modellari: formatlari real asboblarga yaqin, farqlari har darsda alohida aytiladi.
