---
n: 65
slug: cloud-qoidalari
title: "Shared responsibility va cloud pentest qoidalari"
summary: "Cloud'da kim nimani himoya qiladi va kim nimani sinashga ruxsat beradi: shared responsibility modeli, AWS'ning pentest bo'yicha mijoz siyosati va Microsoft'ning rules of engagement hujjati. Ruxsat etilgan xizmatlar, taqiqlangan amallar va oldindan so'rov talab qiladigan mashqlar. Laboratoriyada cloud akkaunt scope'i tekshiriladi va auditor kaliti bilan qilingan har chaqiruv CloudTrail'da qanday ko'rinishi ko'rsatiladi."
duration: 50
sources:
  - id: aws-shared-responsibility
    note: "Security of the Cloud va Security in the Cloud, EC2 va S3 misollari, inherited, shared va customer specific nazoratlar"
  - id: aws-pentest-policy
    note: "Ruxsatsiz oldindan so'rov talab qilmaydigan xizmatlar ro'yxati, taqiqlangan amallar, Simulated Events formasi (kamida 2 hafta oldin), DoS taqiqi, topilmalarni 24 soatda AWS Security'ga yetkazish"
  - id: azure-pentest-rules
    note: "Microsoft Cloud rules of engagement: faqat o'z tenant va ruxsat berilgan aktivlar, DoS, boshqalarning ma'lumoti va sizgan kalitlardan foydalanish taqiqlangan"
quiz:
  - q: "Mijoz EC2'dagi Ubuntu serverida eskirgan paketni tuzatishni so'raydi. Shared responsibility bo'yicha bu kimning ishi?"
    options:
      - "AWS'niki, chunki server AWS ma'lumot markazida turibdi va gipervizorni u boshqaradi"
      - "Mijozniki, chunki IaaS'da guest OS va uni yangilash mijoz javobgarligida"
      - "Hech birining emas: paket Ubuntu'niki, uni Canonical serverda o'zi o'rnatib beradi"
      - "AWS'niki, chunki patch management shared nazorat va guest OS qismini AWS bajaradi"
    answer: 1
    explain: "EC2 IaaS: guest operatsion tizim, unga o'rnatilgan dasturlar va security group sozlamasi mijozga tegishli. Patch management shared nazorat, lekin AWS o'z infratuzilmasini, mijoz esa guest OS va ilovasini yangilaydi."
  - q: "AWS siyosati bo'yicha qaysi amal mijoz o'z akkauntida ham bajarishi mumkin emas?"
    options:
      - "O'z EC2 instance'ida ochiq portlarni aniqlash uchun port skan qilish"
      - "O'z API Gateway'ida injection zaifliklarini so'rovlar bilan tekshirish"
      - "O'z ilovasini so'rovlar toshqini (flooding) bilan bardoshga sinash"
      - "O'z RDS bazasida xavfsizlik konfiguratsiyasining auditini o'tkazish"
    answer: 2
    explain: "Siyosat DoS va DDoS, ularning simulyatsiyasi va request, port, protocol flooding'ni taqiqlaydi: hatto o'z aktivingizga ham. Yuklama sinovi alohida Stress Test va DDoS simulation siyosatlari bilan tartibga solinadi."
  - q: "Mijoz SOC'ni sinash uchun yashirin adversary simulyatsiyasi va C2 serverni AWS'da o'rnatmoqchi. Nima qilish kerak?"
    options:
      - "AWS'ga Simulated Events formasi bilan kamida ikki hafta oldin so'rov berib, javobni kutish"
      - "Hech narsa: akkaunt mijozniki, shuning uchun C2 server uchun AWS'ga xabar kerak emas"
      - "Mijozning yozma ruxsatini olish kifoya, chunki AWS mijoz akkauntidagi sinovni nazorat qilmaydi"
      - "Test tugagach, ishlatilgan C2 manzillari bilan AWS'ga hisobot yuborish kifoya"
    answer: 0
    explain: "Yashirin red team va C2 oldindan AWS ko'rib chiqishini talab qiladi, so'rov boshlanishdan kamida ikki hafta oldin beriladi. Mijozning ruxsati kerak, lekin yetarli emas."
  - q: "Pentester engagement paytida mijozning ochiq repo'sida cloud access key topdi. RoE'da kalitlardan foydalanish haqida hech narsa yozilmagan. Nima qiladi?"
    options:
      - "Kalit bilan akkauntni faqat o'qish so'rovlari orqali ko'rib chiqib, sizish ta'siri bo'yicha dalil to'playdi"
      - "Kalit ishlashini bir marta `ListBuckets` bilan sinab, natija bilan birga mijozga darhol xabar beradi"
      - "Kalitni to'liq qiymati bilan hisobotga yozib, engagement oxirida boshqa topilmalar qatorida topshiradi"
      - "Kalitni ishlatmaydi, kelishilgan kanal orqali darhol xabar beradi va yozma ruxsatsiz davom etmaydi"
    answer: 3
    explain: "Sizgan kalit avtomatik ruxsat emas. Microsoft rules of engagement ham boshqalarning kalit va sirlaridan, sizganlaridan ham foydalanishni taqiqlaydi. To'liq qiymat hisobotga tushmaydi; egasi kalitni bekor qiladi va ishlatilganini CloudTrail'dan tekshiradi."
  - q: "Mijoz `avtopark.test` scope'da, lekin unda `cloud:111122223333` yo'q. Pentester cloud akkauntga so'rov yubora oladimi?"
    options:
      - "Ha: `avtopark.test` domeni shu cloud akkauntda joylashgani uchun akkaunt ham scope'ga kiradi"
      - "Yo'q: akkaunt scope'da alohida ko'rsatilmagan, kengaytirishga yozma tasdiq kerak"
      - "Ha, faqat o'qiydigan so'rovlar bo'lsa: ular holatni o'zgartirmagani uchun kirish emas"
      - "Ha: AWS siyosati mijoz resurslarini sinashga ruxsat bergani pentester uchun ham yetarli"
    answer: 1
    explain: "AWS siyosati mijoz o'z resurslarini sinashi mumkinligini aytadi, lekin mijozning pentesterga bergan ruxsati alohida. Domen scope'i akkauntni avtomatik qamrab olmaydi. O'qish so'rovlari ham kirishdir."
  - q: "AWS'ning ruxsat etilgan xizmatlar ro'yxatida yo'q xizmatni (masalan ro'yxatda nomlanmagan boshqariladigan servisni) faol sinash kerak bo'ldi. To'g'ri harakat?"
    options:
      - "AWS Support yoki vakil bilan kelishadi, hozircha konfiguratsiyani audit qiladi"
      - "Ro'yxatda yo'q xizmat taqiqlanmagan hisoblanadi, mijoz ruxsati bilan faol sinayveradi"
      - "Mijozdan console parolini so'rab, o'sha xizmatni avtomatik vositasiz qo'lda faol sinaydi"
      - "Xizmat yuklamasi kam bo'ladigan tunda, so'rovlar tezligini cheklagan holda sinaydi"
    answer: 0
    explain: "Siyosat ro'yxatdan tashqari xizmatlarni sinamoqchi bo'lgan mijozlar AWS Support yoki akkaunt vakili bilan to'g'ridan-to'g'ri ishlashi kerakligini aytadi. Ungacha mijozning o'z konfiguratsiyasini o'qib tahlil qilish (mijoz ruxsati bilan) alohida ish."
task:
  title: "So'rov AWS qoidalari bo'yicha nima talab qiladi"
  prompt: |
    `verdict(job)` funksiyasini yozing. U sinov rejasi bandini oladi va quyidagilardan birini qaytaradi, qoidalar **shu tartibda** tekshiriladi:

    1. `clientApproved` false bo'lsa: `"mijoz ruxsati yo'q"`.
    2. `activity` `"dos"`, `"flooding"`, `"bucket-takeover"`, `"subdomain-takeover"` yoki `"dns-zone-walking"` bo'lsa: `"taqiqlangan"`.
    3. `activity` `"c2"`, `"covert-red-team"`, `"phishing"` yoki `"malware"` bo'lsa: `"AWS formasi kerak"`.
    4. `service` `permitted` ro'yxatida bo'lmasa: `"AWS bilan kelishish"`.
    5. Aks holda: `"ruxsat etilgan"`.
  lang: ts
  starter: |
    type Job = { clientApproved: boolean; service: string; activity: string };
    const permitted = ["EC2", "RDS", "CloudFront", "Aurora", "API Gateway", "Lambda", "ECS", "Fargate"];

    function verdict(job: Job): string {
      // TODO: qoidalarni to'g'ri tartibda yozing
      if (permitted.includes(job.service)) return "ruxsat etilgan";
      return "AWS bilan kelishish";
    }

    console.log(verdict({ clientApproved: true, service: "EC2", activity: "vuln-scan" }));
    console.log(verdict({ clientApproved: true, service: "EC2", activity: "dos" }));
  solution: |
    type Job = { clientApproved: boolean; service: string; activity: string };
    const permitted = ["EC2", "RDS", "CloudFront", "Aurora", "API Gateway", "Lambda", "ECS", "Fargate"];

    function verdict(job: Job): string {
      if (!job.clientApproved) return "mijoz ruxsati yo'q";
      if (["dos", "flooding", "bucket-takeover", "subdomain-takeover", "dns-zone-walking"].includes(job.activity)) return "taqiqlangan";
      if (["c2", "covert-red-team", "phishing", "malware"].includes(job.activity)) return "AWS formasi kerak";
      if (!permitted.includes(job.service)) return "AWS bilan kelishish";
      return "ruxsat etilgan";
    }

    console.log(verdict({ clientApproved: true, service: "EC2", activity: "vuln-scan" }));
    console.log(verdict({ clientApproved: true, service: "EC2", activity: "dos" }));
  solutionNotes: |
    - Mijoz ruxsati eng oldinda: provayder siyosati mijoz o'rniga ruxsat bermaydi.
    - Taqiqlar xizmatdan oldin: ruxsat etilgan xizmatda ham DoS taqiqlangan.
    - Forma talab qiladigan amallar ham xizmatdan mustaqil.
    - Ro'yxatda yo'q xizmat "taqiqlangan" emas, "kelishiladi": farqni yo'qotmang.
    - Real ishda ro'yxatni har engagement oldidan AWS sahifasidan qayta o'qing, u o'zgaradi.
  checklist:
    - "mijoz ruxsatisiz hech qanday boshqa javob chiqmaydi"
    - "taqiqlangan amal ruxsat etilgan xizmatda ham taqiqlangan"
    - "forma talab qiladigan amallar alohida javob oladi"
    - "ro'yxatda yo'q xizmat kelishuv talab qiladi"
---

## Muammo

Avtopark MChJ AWS'ga o'xshash cloud akkauntida API, telemetriya va zaxira nusxalarini saqlaydi. Dilshod Rahimov sizga aytadi: "Cloud ham o'z ichiga kirsin. Akkaunt bizniki, demak hammasini sinashingiz mumkin." Gapning yarmi to'g'ri. Akkaunt, ichidagi resurslar va ma'lumotlar mijozniki, lekin ular provayder infratuzilmasida ishlaydi. Shu infratuzilmani boshqa mijozlar ham ishlatadi.

Bu yerda uch xil xato uchraydi. Birinchisi: pentester ro'yxatda yo'q yoki taqiqlangan amalni bajarib, mijozni provayder bilan shartnoma buzilishiga qo'yadi. Ikkinchisi: aksincha, "cloud'da sinab bo'lmaydi" deb akkauntni butunlay chiqarib tashlaydi va eng xavfli qism, noto'g'ri sozlangan ruxsatlar, tekshirilmay qoladi. Uchinchisi: hisobotda provayder javobgarligidagi narsa mijozga "tuzating" deb yoziladi yoki, yomonrog'i, mijoz javobgarligidagi narsa "bu AWS ishi" deb yopiladi.

Bu dars cloud engagement'ni ochishdan oldin javob berilishi kerak bo'lgan savollarni tartibga soladi: kim nima uchun javobgar, provayder nimaga ruxsat beradi, mijoz nimaga ruxsat beradi.

## Asosiy g'oya

### Shared responsibility

AWS modeli javobgarlikni ikkiga bo'ladi. **Security of the Cloud** AWS zimmasida: xizmatlar ishlaydigan apparat, dasturiy qatlam, tarmoq va binolar. **Security in the Cloud** mijoz zimmasida, uning hajmi tanlangan xizmatga bog'liq. EC2 kabi IaaS'da mijoz guest operatsion tizim va uning yangilanishlari, o'rnatgan dasturlari va security group sozlamasi uchun javob beradi. S3 yoki DynamoDB kabi abstraktroq xizmatlarda provayder operatsion tizim va platformani boshqaradi, mijozga esa ma'lumotni tasniflash, shifrlash tanlovi va IAM orqali to'g'ri ruxsat berish qoladi.

Modelda nazoratlar uch turga ham ajraladi: mijoz to'liq meros qilib oladiganlari (jismoniy va muhit nazorati), ikkala tomon alohida qatlamda bajaradiganlari (patch management, konfiguratsiya, xodimlarni o'qitish) va faqat mijozga tegishlilari.

Pentester uchun amaliy xulosa: sinov va topilmalar deyarli to'liq "in the Cloud" tomonida yotadi. Jadval tez qaror uchun:

| Savol | Kim javobgar | Pentest hisobotida |
|---|---|---|
| Ma'lumot markazi eshiklari | Provayder | Topilma emas |
| EC2 guest OS'dagi eskirgan paket | Mijoz | Topilma |
| Ochiq S3 bucket policy | Mijoz | Topilma |
| Ortiqcha IAM ruxsati | Mijoz | Topilma |
| Provayder xizmatining o'zidagi nuqson | Provayder | Provayderga xabar, mijozga eslatma |

Oxirgi qatorga e'tibor bering. AWS siyosati mijozlar AWS infratuzilmasi yoki xizmatlarining o'zini sinashiga ruxsat bermaydi va sinov davomida xizmatda muammo ko'rinsa, AWS Security'ga darhol yozishni so'raydi; provayder xizmatlaridan kelib chiqadigan zaifliklar sinov tugagach 24 soat ichida yetkazilishi shart.

### AWS'ning mijoz siyosati

AWS'ning penetration testing sahifasidagi qoidalar (dars yozilgan paytda tekshirilgan) uch qismdan iborat.

**Oldindan so'rovsiz sinash mumkin bo'lgan xizmatlar** ro'yxat bilan beriladi. Ichida EC2, WAF, NAT Gateway va Elastic Load Balancer, RDS, Aurora, CloudFront, API Gateway, AppSync, Lambda va Lambda@Edge, Lightsail, Elastic Beanstalk, ECS, Fargate, OpenSearch, FSx, Transit Gateway, Bedrock AgentCore va Global Accelerator bor. Ro'yxatda nomlanmagan xizmatni sinamoqchi bo'lgan mijoz AWS Support yoki akkaunt vakili bilan kelishadi. Ro'yxat o'zgaradi, shuning uchun har engagement oldidan qayta o'qiladi.

**Taqiqlangan amallar:** Route 53 bo'yicha DNS zone walking, DNS hijacking va pharming; DoS va DDoS hamda ularning simulyatsiyasi; port, protocol va request flooding (login yoki API so'rovlari toshqini ham); S3 bucket takeover va subdomain takeover. Bu taqiqlar o'zingizning aktivingizga ham tegishli. Sinov vositasi ichida DoS imkoniyati bo'lsa, uni o'chirib qo'yish mijoz va uning pudratchisi javobgarligida.

**Forma talab qiladigan mashqlar:** yashirin adversary simulyatsiyasi yoki C2 hosting, simulyatsiya qilingan phishing, malware testing va iPerf o'lchovlari Simulated Events formasi orqali, boshlanishdan kamida ikki hafta oldin so'raladi. Yuklama va DDoS simulyatsiyasi alohida siyosatlarga ega.

Siyosat yana bir narsani eslatadi: AWS testingiz bo'yicha abuse shikoyati olsa, uni sizga yuboradi va siz tushuntirishingiz kerak; reseller o'z mijozlarining sinovlari uchun javobgar.

### Microsoft bo'yicha

Azure va boshqa Microsoft Cloud xizmatlarida o'xshash hujjat rules of engagement deyiladi. Mohiyati: sinovni o'z tenant'ingiz yoki aniq ruxsat berilgan aktivlarda bajarasiz; boshqa mijozlar ma'lumoti, o'zingizniki bo'lmagan kalit va sirlar (sizganlari ham), DoS va katta trafik beradigan fuzzing, Microsoft xodimlariga phishing, boshlang'ich isbotdan keyingi post-exploitation taqiqlanadi. Zaiflik MSRC'ga xabar qilinadi. Boshqa provayderlarda ham o'z shartlari bo'lishi mumkin: multi-cloud engagement'da har birini alohida o'qing, bittasidagi ruxsat boshqasiga o'tmaydi.

## Chuqurroq: ikkita ruxsat va cloud'ning o'ziga xosligi

### Ruxsat ikki qatlamli

Provayder siyosati sizga "bu xizmat turini sinash mumkin" deydi, mijoz esa "bu akkauntni, shu muddatda, shu usullar bilan sinang" deydi. Ikkalasi ham kerak. Provayder ruxsati mijozning yozma ruxsati o'rnini bosmaydi (2-dars: qonun tizim egasining ruxsatini talab qiladi), mijoz ruxsati esa provayder qoidasini bekor qilmaydi.

Cloud engagement RoE'sida (3-dars) qo'shimcha yoziladigan bandlar:

| Band | Nega |
|---|---|
| Akkaunt ID'lari va regionlar | Domen scope'i akkauntni qamrab olmaydi |
| Qaysi identity bilan ishlanadi | Odatda faqat o'qiydigan audit role yoki user |
| Yozadigan amallar taqiqi | Yaratilgan resurs, o'zgargan policy izsiz qolmaydi va buzishi mumkin |
| Topilgan kalitlar bilan nima qilinadi | Ishlatilmaydi, xabar beriladi |
| Data event va ma'lumot ko'rish chegarasi | Obyekt mazmunini o'qish shart emas |
| Qaysi vaqtda, qaysi IP'dan | Himoyachi CloudTrail'da sizni ajrata olsin |

### Management plane

Cloud'ni on-premise tarmoqdan ajratadigan narsa shundaki, boshqaruvning o'zi API: kim so'rov yuborayotgani IAM identity va kaliti bilan aniqlanadi, so'rovlarning ko'pi CloudTrail'ga yoziladi. Shuning uchun cloud audit ko'pincha port skan emas, balki konfiguratsiyani o'qish: kimda qanday ruxsat bor, qaysi resurs ochiq, qaysi log yoqilmagan. Bu konfiguratsiyani o'qish ham kirish hisoblanadi va ruxsat talab qiladi.

Ikkinchi xususiyat: har kalit ikki xil bo'lishi mumkin. `AKIA` bilan boshlanadigan access key uzoq muddatli (IAM user yoki root), `ASIA` bilan boshlanadigani STS bergan vaqtinchalik kalit. Audit uchun pentesterga alohida, o'qish ruxsati bilan cheklangan va muddati ma'lum identity beriladi; mijozning administrator kaliti emas.

### Engagement oldidan savollar

Cloud engagement boshlanishidan oldin mijozdan quyidagilarni yozma so'rang. Javoblar RoE'ning bir qismi bo'ladi va keyinchalik "nega shu qilinmadi" degan savolga ham javob beradi.

1. Qaysi akkauntlar va regionlar kiradi? Organization bo'lsa, qaysi a'zo akkauntlar va management akkaunt kiradimi?
2. Qaysi muhit: production, staging yoki alohida nusxa? Production'da qanday amallar mutlaqo taqiqlanadi?
3. Uchinchi tomon integratsiyalari bormi: boshqa akkauntga berilgan role, hamkor bilan ulashilgan bucket, SaaS monitoring? Ular kimniki va ularga tegish uchun kimning ruxsati kerak?
4. Ma'lumotlarning qaysi turi nozik: haydovchilar ma'lumoti, GPS telemetriya, mijoz shartnomalari?
5. Kim favqulodda aloqada, qaysi kanal orqali va qaysi hodisada test darhol to'xtatiladi?
6. Audit tugagach nima tozalanadi: audit identity, kalitlar, pentester tomonidagi nusxalar?

Uchinchi savol ayniqsa muhim. Akkauntdagi trust policy tashqi akkauntga ruxsat bergan bo'lsa, siz o'sha akkauntni sinay olmaysiz: faqat mijoz tomonidagi ishonch sozlamasini topilma sifatida tasvirlaysiz. Ulashilgan resurs ham xuddi shunday: konfiguratsiyasi mijozniki, ichidagi boshqa tomon ma'lumoti esa egasining roziligisiz o'qilmaydi.

### Hisobotda chegarani ko'rsatish

Hisobotning qamrov bo'limida uch narsa alohida turadi: nima tekshirildi, nima tekshirilmadi va nega. Masalan: "IAM, S3, security group va IMDS sozlamalari o'qib tekshirildi; yuklama sinovi provayder siyosati sababli qilinmadi; ro'yxatda nomlanmagan xizmat faol sinalmadi". Bu mijozni noto'g'ri xotirjamlikdan saqlaydi: tekshirilmagan narsa xavfsiz degani emas.

## Misol: scope va birinchi cloud chaqiruvi

> **Ta'lim maqsadida.** Bu cloud API chaqiruvlari (identity aniqlash va ro'yxat so'rovlari) faqat kursning o'ylab topilgan akkauntida ko'rsatilgan; real akkauntda faqat egasining yozma ruxsati va kelishilgan scope bilan bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Avval ikki engagement'ni solishtiramiz: birida scope'da faqat domen, ikkinchisida (default) cloud akkaunt ham bor.

```pt run
const web = pt.lab({ engagement: {
  client: "Avtopark MChJ", tester: "Siz",
  scope: { include: ["avtopark.test", "*.avtopark.test"] },
  allow: ["osint", "dns", "cloud"],
} });
console.log(web.eng.inScope("cloud:111122223333").reason);
console.log(web.eng.tryAuthorize("cloud", "cloud:111122223333").ok);
const lab = pt.lab();
console.log(lab.eng.inScope("cloud:111122223333").ok, lab.eng.inScope("cloud:444455556666").ok);
```

```text
cloud:111122223333 scope'da yo'q
false
true false
```

Birinchi engagement domenni qamraydi, lekin akkaunt nishoni ro'yxatda yo'q, shuning uchun rad etiladi. Ikkinchisida o'quv akkaunti `111122223333` scope'da, begona akkaunt `444455556666` esa yo'q. Amalda akkaunt ID'sini RoE'ga yozib, birinchi chaqiruvda tekshirib olasiz.

Endi mijoz bergan audit kaliti (`pentest-auditor`, namuna ID `AKIAI44QH8DHBEXAMPLE`) bilan "men kimman" va ro'yxat so'rovlari:

```pt run
const lab = pt.lab();
const me = lab.cloud.whoami("AKIAI44QH8DHBEXAMPLE");
console.log(me.arn);
const inv = lab.cloud.enumerate(me);
console.log("ruxsat:", inv.allowed.length, "rad:", inv.denied.length);
lab.cloud.printTrail(8);
```

```text
arn:aws:iam::111122223333:user/pentest-auditor
ruxsat: 7 rad: 0
 vaqt                 | kim             | event                        | ip           | xato
----------------------+-----------------+------------------------------+--------------+------
 2026-03-02T04:00:00Z | pentest-auditor | sts:GetCallerIdentity        | 203.0.113.50 | -
 2026-03-02T04:00:00Z | pentest-auditor | iam:ListUsers                | 203.0.113.50 | -
 2026-03-02T04:00:00Z | pentest-auditor | iam:ListRoles                | 203.0.113.50 | -
 2026-03-02T04:00:00Z | pentest-auditor | s3:ListBuckets               | 203.0.113.50 | -
 2026-03-02T04:01:00Z | pentest-auditor | ec2:DescribeInstances        | 203.0.113.50 | -
 2026-03-02T04:01:00Z | pentest-auditor | ec2:DescribeSecurityGroups   | 203.0.113.50 | -
 2026-03-02T04:01:00Z | pentest-auditor | lambda:ListFunctions20150331 | 203.0.113.50 | -
 2026-03-02T04:02:00Z | pentest-auditor | cloudtrail:DescribeTrails    | 203.0.113.50 | -
```

`sts:GetCallerIdentity` har kalit uchun birinchi qadam: u ruxsat talab qilmaydi, hatto policy'da aniq Deny bo'lsa ham javob beradi, shuning uchun to'g'ri identity bilan ishlayotganingizni shu bilan tekshirasiz. Undan keyingi so'rovlar identity nimani ko'ra olishini ko'rsatadi. Jurnalga qarang: har chaqiruv kim, qachon, qaysi IP'dan, qaysi xizmatga va qanday natija bilan bajarilgani bilan yozilgan. Rad etilgan so'rov ham xuddi shunday, xato kodi bilan yoziladi; bu identity'da o'qish ruxsati yetarli bo'lgani uchun rad yo'q. Hisobotga aynan shu dalil ilova qilinadi: "shu kalit, shu vaqt, shu IP, mana shu chaqiruvlar". Mijoz SOC'i ulardan sizning auditingizni ajratadi, sizniki bo'lmagan chaqiruvlar chiqsa, u alohida hodisa.

Model real AWS emas: u faqat bir necha xizmatni biladi, ARN va kalitlar o'quv qiymatlari, yozuv maydonlari qisqartirilgan. Real CloudTrail yozuvlarini 71-darsda ko'ramiz.

### Mashq: sinov bandiga qaror

Sinov rejasidagi har band uchun nima talab qilinishini aniqlaydigan funksiya yozing. Qoidalar AWS siyosatidan soddalashtirilgan.

```pt run
type Job = { clientApproved: boolean; service: string; activity: string };
const permitted = ["EC2", "RDS", "CloudFront", "Aurora", "API Gateway", "Lambda", "ECS", "Fargate"];

function verdict(job: Job): string {
  // TODO: qoidalarni to'g'ri tartibda yozing
  if (permitted.includes(job.service)) return "ruxsat etilgan";
  return "AWS bilan kelishish";
}

console.log(verdict({ clientApproved: true, service: "EC2", activity: "vuln-scan" }));
console.log(verdict({ clientApproved: true, service: "EC2", activity: "dos" }));
```

```pt test
check("mijoz ruxsatisiz hech narsa mumkin emas", () => verdict({ clientApproved: false, service: "EC2", activity: "vuln-scan" }) === "mijoz ruxsati yo'q");
check("ruxsat etilgan xizmatda ham DoS taqiqlangan", () => verdict({ clientApproved: true, service: "EC2", activity: "dos" }) === "taqiqlangan");
check("bucket takeover taqiqlangan", () => verdict({ clientApproved: true, service: "S3", activity: "bucket-takeover" }) === "taqiqlangan");
check("C2 forma talab qiladi", () => verdict({ clientApproved: true, service: "EC2", activity: "c2" }) === "AWS formasi kerak");
check("ro'yxatda yo'q xizmat kelishiladi", () => verdict({ clientApproved: true, service: "Redshift", activity: "vuln-scan" }) === "AWS bilan kelishish");
check("Lambda konfiguratsiya sinovi mumkin", () => verdict({ clientApproved: true, service: "Lambda", activity: "vuln-scan" }) === "ruxsat etilgan");
```

## Qachon qo'llamaslik kerak

**"Cloud bizniki" ruxsat emas.** Akkaunt mijozniki bo'lsa ham, ruxsat yozma, scope aniq va provayder qoidalariga mos bo'lishi kerak. Mijoz o'ziga tegishli bo'lmagan akkaunt (hamkor, SaaS provayder) nomidan ruxsat bera olmaydi.

**Production'da yozadigan amal qilmang.** "Ruxsat bormi" degan savolga javob berish uchun ko'pincha resurs yaratish shart emas: policy'ni o'qib va baholab (66-dars) xulosa chiqariladi. Yaratilgan test user yoki bucket unutilib qoladi va o'zi yangi zaiflikka aylanadi.

**Topilgan kalitni sinamang.** Kalit ishlayaptimi degan savol pentesterniki emas, egasiniki. Egasi `GetAccessKeyLastUsed` va CloudTrail orqali o'zi tekshiradi (14-dars).

**Provayder siyosatini bir marta o'qib yodda saqlamang.** Ruxsat etilgan xizmatlar va forma talablari o'zgaradi; hisobotda siyosatni qaysi sanada o'qiganingizni yozing.

**Shared responsibility bilan topilmani yopmang.** "Bu AWS'ning ishi" degan javob ko'pincha noto'g'ri: ochiq bucket, keng role va o'chiq log mijoz sozlamasi.

## Himoyachi nuqtai nazaridan

Mijoz jamoasi engagement oldidan uch narsani tayyorlaydi. Birinchisi: CloudTrail barcha regionlarda yoqilganini va yozuvlar kamida engagement tugagunga qadar saqlanishini tekshirish. CloudTrail Event history management event'larni 90 kun saqlaydi, undan uzog'i uchun trail kerak. Ikkinchisi: audit identity'ni alohida yaratish, unga faqat o'qish ruxsati berish va tugagach o'chirish. Uchinchisi: pentester IP'lari va vaqt oynasini SOC'ga yozib berish, shunda CloudTrail'dagi `sourceIPAddress` va `userIdentity` bo'yicha test faoliyati haqiqiy hujumdan ajratiladi.

```bash
# Trail holatini egasi o'z akkauntida tekshiradi
aws cloudtrail describe-trails
aws cloudtrail get-trail-status --name <trail-nomi>
```

Engagement oxirida himoyachi quyidagilarni oladi: tester qaysi kalit bilan nima qilgani, qaysi amallar aniqlandi, qaysilari o'tib ketdi. Keyingi darsda shu konfiguratsiyaning eng muhim qismi, IAM policy'larini tahlil qilamiz.

## Xulosa

- Shared responsibility: provayder cloud infratuzilmasi uchun, mijoz ichidagi konfiguratsiya, identity va ma'lumot uchun javob beradi; chegara xizmat turiga qarab siljiydi.
- Cloud sinovi ikki ruxsat talab qiladi: provayder qoidalariga moslik va akkaunt egasining yozma ruxsati aniq akkaunt ID'si bilan.
- AWS'da DoS va flooding, bucket va subdomain takeover taqiqlangan; C2, yashirin red team, phishing simulyatsiyasi forma talab qiladi; ro'yxatda yo'q xizmat kelishiladi.
- Audit alohida, cheklangan identity bilan qilinadi; har chaqiruv CloudTrail'da ko'rinadi va shu yozuv sizning daliliingiz.
- Topilgan sir ishlatilmaydi, egasiga xabar qilinadi.
