---
n: 70
slug: cspm
title: "Cloud konfiguratsiya nazorati: CSPM, drift va avtomatik tuzatish"
summary: "Noto'g'ri sozlamani hodisadan oldin topish: holat tekshiruvi (posture), CloudTrail hodisasi bilan drift, S3 Block Public Access, ustuvorlik va avtomatik tuzatishning xavfi. CSPM qoidalari va darajalari o'quv evristikasi sifatida."
duration: 55
sources:
  - id: aws-config
    note: "AWS Config resurs konfiguratsiyasi va tarixi, qoidalar bilan uzluksiz baholash"
  - id: aws-s3-bpa
    note: "Block Public Access'ning to'rt sozlamasi, darajalar va eng cheklovchi birikma"
  - id: aws-security-hub
    note: "Security Hub CSPM: standartlar, control tekshiruvi va finding'lar"
  - id: cis-benchmarks
    note: "CIS Benchmarks: konsensus asosidagi konfiguratsiya tavsiyalari"
quiz:
  - q: "Kechasi skaner 0 ta topilma ko'rsatdi, ertalab bucket 20 daqiqa ochiq bo'lib yana yopilgan. Nima uchun ko'rinmadi?"
    options:
      - "Davriy tekshiruv ikki o'lchov orasidagi o'zgarishni ko'rmaydi: hodisani kuzatish kerak"
      - "Bucket'ning ochilishi konfiguratsiya emas, ma'lumot amali, shuning uchun posture qoidasiga kirmaydi"
      - "Skaner resursning faqat yaratilish paytidagi shablonini baholaydi, keyingi holatni o'qimaydi"
      - "Yopilgan bucket topilmasi skaner tarixidan avtomatik o'chiriladi, shuning uchun 0 ko'rinadi"
    answer: 0
    explain: "Holat tekshiruvi surat. Qisqa umr ko'rgan o'zgarish CloudTrail hodisasi yoki konfiguratsiya tarixidan ko'rinadi."
  - q: "Account darajasida Block Public Access to'liq yoqilgan, bucket darajasida o'chiq. Natija?"
    options:
      - "Bucket sozlamasi ustun, chunki u resursga yaqinroq, demak bucket ommaviy bo'ladi"
      - "S3 eng cheklovchi birikmani qo'llaydi, shuning uchun account sozlamasi bucket'ni himoya qiladi"
      - "Ikki daraja ziddiyatli bo'lsa S3 ikkalasini ham e'tiborsiz qoldirib, bucket policy'ni qo'llaydi"
      - "Account sozlamasi faqat undan keyin yaratilgan bucket'larga ta'sir qiladi, eskisi ochiq qoladi"
    answer: 1
    explain: "AWS hujjatiga ko'ra access point, bucket va account sozlamalari farqli bo'lsa, eng cheklovchisi qo'llanadi. Bucket darajasidagi topilma shuning uchun kontekst bilan baholanadi."
  - q: "`sg-app` da 443 port `0.0.0.0/0` uchun ochiq. To'g'ri baho?"
    options:
      - "Har qanday `0.0.0.0/0` qoidasi kritik: port raqamidan qat'i nazar hodisa ochiladi"
      - "Ommaviy HTTPS xizmati uchun kutilgan holat bo'lishi mumkin: egasi va maqsadi yozilsin"
      - "443 shifrlangan port bo'lgani uchun har qanday resursda, ma'lumotlar bazasida ham xavfsiz"
      - "Portni darhol auto-fix bilan yopib, egasiga keyin xabar berish kerak"
    answer: 1
    explain: "Ochiqlik maqsadga bog'liq. Boshqaruv va baza portlari ochiqligi boshqa masala."
  - q: "Prod saytning bucket'i ataylab ommaviy. Auto-fix Block Public Access yoqsa nima bo'ladi?"
    options:
      - "Sayt ishlamay qolishi mumkin: avval egasi bilan bucket'ni CDN orqasiga o'tkazish rejasi kerak"
      - "Sayt ishlayveradi, chunki Block Public Access faqat yangi obyektlarga ta'sir qiladi"
      - "Sayt ishlayveradi: mavjud bucket policy ruxsati Block Public Access sozlamasidan ustun turadi"
      - "S3 yozuvlari to'xtaydi, lekin ommaviy o'qish avvalgidek davom etadi va foydalanuvchi sezmaydi"
    answer: 0
    explain: "Tuzatish ham o'zgarish: uzilishga olib kelishi mumkin. Teg yoki ro'yxat bilan istisno va egasi ko'rsatiladi."
  - q: "`StopLogging` chaqirildi, auto-fix darhol `StartLogging` qildi. Ish tugadimi?"
    options:
      - "Ha: log qayta yozilyapti, demak CloudTrail tiklandi va topilma yopilishi mumkin"
      - "Ha, agar trail multi-region bo'lsa: boshqa region yozuvlari o'chiq davrni to'ldiradi"
      - "Yo'q: trail buzilgan deb o'chirib, yangisini yaratmaguncha ma'lumot ishonchsiz bo'ladi"
      - "Yo'q: kim va nega o'chirgani tekshiriladi, o'chiq turgan davr logi esa qaytmaydi"
    answer: 3
    explain: "Sozlama tuzaldi, hodisa emas. Kim o'chirgani va oraliqda nima bo'lgani alohida savol."
  - q: "Posture topilmasi `critical`, lekin resurs test akkauntida va ma'lumot yo'q. Nima ustuvorlikni belgilaydi?"
    options:
      - "Qoidaning `critical` darajasi: u kontekstdan mustaqil va birinchi navbatda bajariladi"
      - "Shu qoida bo'yicha barcha akkauntlardagi topilmalar soni: ko'pi birinchi bo'lib tuzatiladi"
      - "Qoida darajasi internetdan yetib bo'lish, ma'lumot qiymati va egasi bilan birga baholanadi"
      - "Topilmaning yoshi: eng eski yozuv har doim eng xavflisi hisoblanib, navbat boshiga qo'yiladi"
    answer: 2
    explain: "Daraja boshlang'ich taxmin. Ekspozitsiya va ma'lumot qiymati tartibni o'zgartiradi (4-darsdagi crown jewels)."
task:
  title: "Tuzatishni kim bajaradi"
  lang: ts
  prompt: |
    `fixMode(finding, tags)` funksiyasini yozing. `finding` - `{ rule, severity }`, `tags` - resurs teglari. Natija:

    - `istisno`: `rule` `s3-` bilan boshlanadi va `tags.public` bor (egasi bilan reja kerak);
    - `avtomatik`: `rule` `trail-off` bo'lsa, yoki `tags.env` `prod` bo'lmagan `sg-open`;
    - `tasdiq`: qolgan hamma holat (odam tasdiqlaydi).
  starter: |
    type Finding = { rule: string; severity: string };

    // Boshlang'ich kod: har kritik topilmani avtomatik tuzatadi.
    export function fixMode(f: Finding, tags: Record<string, string>): string {
      return f.severity === "critical" ? "avtomatik" : "tasdiq";
    }

    const res = soc.cloud.sampleResources();
    for (const f of soc.cloud.posture(res))
      console.log(f.rule, f.resource, fixMode(f, res.find((r) => r.name === f.resource)?.tags ?? {}));
  solution: |
    type Finding = { rule: string; severity: string };

    export function fixMode(f: Finding, tags: Record<string, string>): string {
      if (f.rule.startsWith("s3-") && tags.public) return "istisno";
      if (f.rule === "trail-off") return "avtomatik";
      if (f.rule === "sg-open" && tags.env !== "prod") return "avtomatik";
      return "tasdiq";
    }

    const res = soc.cloud.sampleResources();
    for (const f of soc.cloud.posture(res))
      console.log(f.rule, f.resource, fixMode(f, res.find((r) => r.name === f.resource)?.tags ?? {}));
  solutionNotes: |
    - Qaror darajaga emas, amalning qaytariladiganligi va uzish xavfiga bog'liq.
    - Ataylab ommaviy resurs istisnosi egasi va muddati bilan yozilishi kerak; teg yolg'iz o'zi yetarli dalil emas, uni kim qo'ygani ham nazorat qilinadi.
    - Prod'dagi ochiq port odam tasdig'ini kutadi, lekin kutish muddati qisqa va kuzatuvli bo'lsin.
  checklist:
    - "Ommaviy teg faqat s3 topilmalariga istisno beradi"
    - "trail-off avtomatik"
    - "prod bo'lmagan ochiq port avtomatik"
    - "Qolgani tasdiq talab qiladi"
---

## Muammo

Dushanba kuni hisobot bucket'i internetga ochiq bo'lib qolgani ma'lum bo'ldi. Kim ochgan, qachon va nega? "Oylik skaner topishi kerak edi" degan javob yetarli emas: orada uch hafta bor. Xuddi shunday tarzda test security group'i 22 portni butun internetga ochiq qoldiradi, eski access key bir yildan beri almashtirilmaydi.

Bu hujum emas, lekin hujumga eshik. CSPM (cloud security posture management) shu eshiklarni muntazam topadi va yopishni tashkil qiladi. SOC uchun savol ikkita: nima noto'g'ri sozlangan va nima **hozir o'zgardi**.

## Asosiy g'oya

### Uch xil ko'rinish

| Yondashuv | Savol | Kuchi | Ko'r nuqtasi |
|---|---|---|---|
| Davriy holat tekshiruvi | hozir nima noto'g'ri | to'liq surat | ikki o'lchov orasidagi o'zgarish |
| Hodisaga asoslangan | kim nimani o'zgartirdi | daqiqalar ichida | hodisa yetib kelmasa yoki eski kamchilik |
| Deploy oldidan (IaC skaneri) | nima yaratilmoqchi | eng arzon tuzatish | qo'lda qilingan o'zgarish |

Uchalasi birga kerak. DevOps kursidagi IaC tekshiruvi kamchilikni kodda ushlaydi, lekin konsoldagi qo'l o'zgarishini ko'rmaydi: aynan shu farq **drift**, ya'ni haqiqiy holat kutilganidan uzoqlashishi.

### AWS vositalari

**AWS Config** resurslarning konfiguratsiyasini va tarixini yozadi, qoidalar bilan baholaydi: natija `COMPLIANT` yoki `NON_COMPLIANT`. Qoida konfiguratsiya o'zgarganda yoki davriy ravishda ishlaydi. **AWS Security Hub CSPM** xavfsizlik standartlari bo'yicha control tekshiruvlarini o'tkazadi (AWS Foundational Security Best Practices, CIS va boshqalar) va boshqa xizmatlardan finding yig'adi. **CIS Benchmarks** konsensus asosida yozilgan konfiguratsiya tavsiyalari. Ular "nima tekshirilsin" degan ro'yxat beradi, sizning muhitingizda nima ataylab boshqacha ekanini bilmaydi.

## Chuqurroq: S3, ustuvorlik va tuzatish

### Qoida qanday yoziladi

Yaxshi posture qoidasi to'rt narsani aniq aytadi: qaysi resurs turi, qaysi holat noto'g'ri, nega va nima qilinadi. "Xavfsiz emas" degan qoida ishlamaydi. Misol uchun "`sg` ichida 80 va 443 dan boshqa port `0.0.0.0/0` yoki `::/0` uchun ochiq" tekshiriladigan shart. IPv6 ko'rinishini unutish odatiy xato: IPv4 bo'yicha yopiq guruh IPv6 bo'yicha ochiq qolishi mumkin.

Qoida natijasining to'rt holati bo'lsin: mos, mos emas, xato va qo'llanmaydi. Ruxsat yetishmasligi tufayli tekshirilmay qolgan resurs "mos" ko'rinmasligi kerak. Qoidaning o'zi ham kod: sinov inventarida u kamchilikni topishi va toza resursda jim turishi test bilan isbotlanadi (35-darsdagi yondashuv).

### S3 Block Public Access

To'rt mustaqil sozlama bor: `BlockPublicAcls`, `IgnorePublicAcls`, `BlockPublicPolicy`, `RestrictPublicBuckets`. Ular access point, bucket, account va organization darajasida qo'llanadi; farq bo'lsa S3 eng cheklovchisini oladi. AWS account darajasida to'rttalasini yoqishni tavsiya qiladi va yangi bucket'lar default bo'yicha ommaviy emas. Ommaviy kirish kerak bo'lgan holatda (statik sayt) sozlamalarni ataylab moslashtirasiz.

Tekshiruv savoli: "bucket ochiqmi" emas, "qaysi darajada va qaysi yo'l bilan". Bucket policy, ACL va access point alohida yo'llar; identity yoki KMS policy orqali berilgan kirish Block Public Access bilan yopilmaydi.

### Ustuvorlik

Qoida darajasi boshlang'ich taxmin. Ro'yxatni tartiblaydigan omillar:

- **yetib bo'lish**: internetdan haqiqatan ochiqmi yoki boshqa qatlam to'syaptimi;
- **ma'lumot qiymati**: maxfiy yoki shaxsga doir ma'lumot bormi (4-dars);
- **muhit**: prod yoki sinov;
- **egasi**: kim tuzatadi, egasiz resurs o'zi alohida topilma;
- **yoshi va faolligi**: uzoq ochiq turgan kritik topilma jarayon muammosi.

Topilmalar soni ish ko'rsatkichi emas. "Ochiq turgan kritiklarning o'rtacha yoshi" va "takror paydo bo'lgan topilma" foydaliroq o'lchovlar (7-dars).

### Topilma hodisaga aylanganda

Ochiq resurs topildi: bu hali sizib chiqish emas, lekin savollar boshlanadi. Tartib:

1. Qachondan beri ochiq? Konfiguratsiya tarixi yoki CloudTrail'dan o'zgartirish vaqtini toping.
2. Kim va qaysi jarayon bilan o'zgartirgan? Change yozuvi bormi?
3. Oraliqda kim kirgan? Server access log yoki data event yoqilmagan bo'lsa, buni ochiq yozing.
4. Ichida qanday ma'lumot bor? Shaxsga doir bo'lsa, xabar berish majburiyati yurist bilan baholanadi (2-dars).
5. Yopish va dalilni saqlash: eski konfiguratsiya nusxasi tuzatishdan oldin olinadi.

O'zgarish begona manzil yoki sizgan kalit bilan qilingan bo'lsa, bu endi CSPM ishi emas, 69-darsdagi identity hodisasi.

### Qamrovni o'lchash

"Hammasi yashil" hisobot uchta savolsiz ma'nosiz: ro'yxatdagi akkauntlar soni haqiqiysiga tengmi, qaysi regionlar tekshirilmaydi, qaysi resurs turlari yozilmaydi. AWS Config'da qaysi resurs turlari yozilishini siz tanlaysiz, tanlanmagan tur baholanmaydi. Shuning uchun har chorakda inventarni billing yoki organization ro'yxati kabi mustaqil manba bilan solishtiring. Yangi akkaunt yaratilganda yozuv va standartlar avtomatik yoqilishi shart, aks holda eng yangi va eng kam ko'rilgan muhit nazoratsiz qoladi.

### Avtomatik tuzatish

AWS Config tuzatish amallarini Systems Manager Automation hujjatlari orqali qo'llaydi, qo'lda yoki avtomatik. Avtomatik tuzatishdan oldin so'rovlar:

1. Amal qaytariladimi va qaytarish yo'li bormi?
2. Qonuniy ishlatish uzilishi mumkinmi (ommaviy sayt, VPN'siz admin)?
3. Amal qayta-qayta bajarilsa zarar qiladimi (idempotentlik)?
4. Kim xabardor bo'ladi va istisno qayerda yoziladi?
5. Tuzatishning o'zi ham CloudTrail'da yozuv qoldiradi: uni hujumchi harakati deb o'qimaslik uchun tuzatish rolini alohida belgilang.

Avtomatika sozlamani tuzatadi, hodisani emas. Kim o'chirgani va oraliqda nima bo'lgani alohida tergov.

### Istisnolarni boshqarish

Har muhitda ataylab "noto'g'ri" turgan narsalar bor: ommaviy statik sayt, sherik uchun ochiq port, eski tizimga qoldirilgan kalit. Ularni qoidani o'chirib hal qilmang. Istisno alohida yozuv bo'ladi va unda quyidagilar turadi:

| Maydon | Nima uchun |
|---|---|
| resurs identifikatori | istisno butun turga emas, bitta resursga |
| qoida | boshqa kamchiliklar ko'rinib tursin |
| biznes sababi | keyin kim so'rasa, javob bor |
| egasi | javobgar odam |
| muddati | muddat tugasa topilma qaytadi |
| o'rnini bosuvchi nazorat | masalan kirish loglari va IP cheklovi |

Teg orqali istisno (`public: true` kabi) qulay, lekin tegni resursni o'zgartira oladigan har kim qo'ya oladi. Shuning uchun tegga ishonsangiz, tegni qo'shishning o'zi ham kuzatilsin va ro'yxatdagi tasdiqlangan istisnolar bilan solishtirilsin. Aks holda teg qoidani jimgina o'chirish usuliga aylanadi.

### Jamoa bilan ishlash

Topilmani tuzatadigan odam odatda SOC emas, resurs egasi. Unga yuboriladigan xabar bir o'qishda tushunilsin: qaysi resurs, nima ochiq, qanday oqibat mumkin, qaysi qadam va qaysi muddat. "Security Hub'da qizil bor" degan xabar ishlamaydi. Tayyor IaC parchasi yoki runbook havolasi qo'shilsa, tuzatish tezlashadi. Bir xil topilma ko'p jamoada takrorlansa, muammo odamlarda emas, shablonda: umumiy modulni tuzating va yaratish paytidagi tekshiruvni qo'shing.

Haftalik ko'rib chiqishda uch savol yetadi: qaysi kritik topilma muddatidan o'tdi, qaysi biri yopilib qayta ochildi va qaysi akkaunt umuman hisobot bermayapti. Qolgan raqamlar shu uch savoldan keyin.

### Kutilgan holatni qayerdan olamiz

Drift degan so'z taqqoslanadigan etalon bo'lgandagina ma'noga ega. Etalon uch joydan keladi: IaC shabloni, tasdiqlangan bazaviy sozlama va change yozuvi. Uchalasi bir-biriga zid bo'lsa, avval shu ziddiyatni hal qiling. Qo'lda qilingan favqulodda o'zgarish qonuniy bo'lishi mumkin, lekin u belgilangan muddatda kodga qaytarilmasa, keyingi deploy uni bekor qiladi va nosozlik qaytadi. Shuning uchun favqulodda o'zgarish tartibida "kodga qachon kiritiladi" savoliga javob majburiy bo'lsin, SOC esa shunday o'zgarishlarni oldindan biladigan kanalga ega bo'lsin.

## Misol: inventar va drift

> **Ta'lim maqsadida.** Konfiguratsiyani o'zgartirish izlari bu yerda faqat himoyachi ko'radigan sintetik CloudTrail yozuvlari sifatida berilgan; tizim sozlamasini ruxsatsiz o'zgartirish Jinoyat kodeksining 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`soc.cloud.posture` kursning o'quv qoidalari to'plami: CIS yoki AWS control raqamlari emas, darajalari va "kalit 90 kundan eski" kabi chegaralari ham evristika.

```soc run
const res = soc.cloud.sampleResources();
const order = ["critical", "high", "medium", "low"];
const found = soc.cloud.posture(res).sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity));
soc.table(found.map((f) => ({ daraja: f.severity, qoida: f.rule, resurs: f.resource })));
```

```text
 daraja   | qoida       | resurs
----------+-------------+---------------------
 critical | s3-public   | avtopark-sayt
 high     | sg-open     | sg-dev
 medium   | s3-bpa      | avtopark-sayt
 medium   | iam-key-age | ci-deployer
 medium   | iam-admin   | ci-deployer
 low      | s3-logging  | avtopark-hisobotlar
```

Ro'yxat bir qarashda aralash. Eng yuqorisi saytning ochiq bucket policy'si, lekin u ataylab shunday bo'lishi mumkin (`public` tegi). Eng xavfli kombinatsiya `ci-deployer`: 412 kunlik kalit va `AdministratorAccess`. Bu 69-darsdagi sizgan kalit hikoyasining oldindan ko'ringan qismi.

Endi o'zgarish hodisalari inventarga qo'llanadi. Modelda `requestParameters` soddalashtirilgan: real yozuvlarda tuzilma murakkabroq.

```soc run
const res = soc.cloud.sampleResources();
const who = { type: "IAMUser", userName: "ci-deployer" };
const ev = (t: number, api: string, p: object) => ({ d: soc.make.cloud(t, "203.0.113.50", "x", api, who, { requestParameters: p }) });
const t0 = soc.time.parse("2026-03-03T16:00:00Z");
const changes = soc.dataset([
  ev(t0, "StopLogging", { name: "org-trail" }),
  ev(t0 + 60, "AuthorizeSecurityGroupIngress", { groupId: "sg-app", port: 3389, cidr: "0.0.0.0/0" }),
  ev(t0 + 120, "DeleteBucketPublicAccessBlock", { bucketName: "avtopark-hisobotlar" }),
]).events;
const d = soc.cloud.drift(res, changes);
for (const c of d.changes) console.log(`${soc.time.local(c.t).slice(11)} ${c.api} -> ${c.resource} (${c.by})`);
for (const f of d.newFindings) console.log(`YANGI ${f.severity} ${f.resource}: ${f.detail}`);
console.log(`o'zgarishdan oldingi topilmalar: ${soc.cloud.posture(res).length}, keyin: ${soc.cloud.posture(d.resources).length}`);
```

```text
21:00:00 StopLogging -> org-trail (ci-deployer)
21:01:00 AuthorizeSecurityGroupIngress -> sg-app (ci-deployer)
21:02:00 DeleteBucketPublicAccessBlock -> avtopark-hisobotlar (ci-deployer)
YANGI medium avtopark-hisobotlar: Block Public Access o'chiq: BlockPublicAcls, IgnorePublicAcls, BlockPublicPolicy, RestrictPublicBuckets
YANGI high sg-app: port 3389 internetga ochiq
YANGI critical org-trail: audit yozuvi to'xtatilgan
o'zgarishdan oldingi topilmalar: 6, keyin: 9
```

Uch hodisa uch yangi topilma berdi va har birida kim qilgani bor. Davriy skaner faqat oxirgi holatni ko'rsatardi, egasi va vaqtini emas.

Tuzatish rejasi har topilma uchun xavfni ham aytsin:

```soc run
const res = soc.cloud.sampleResources();
for (const p of soc.cloud.fixPlan(soc.cloud.posture(res), res))
  console.log(`${p.auto ? "avto  " : "tasdiq"} ${p.rule} ${p.resource}: ${p.action} (xavf: ${p.risk})`);
```

```text
avto   s3-logging avtopark-hisobotlar: sozlamani to'g'rilash (xavf: o'zgarishdan oldin bog'liqlikni tekshiring)
tasdiq s3-bpa avtopark-sayt: egasi bilan kelishib CDN orqasiga o'tkazish (xavf: ochiq sayt ishlamay qoladi)
tasdiq s3-public avtopark-sayt: egasi bilan kelishib CDN orqasiga o'tkazish (xavf: ochiq sayt ishlamay qoladi)
avto   sg-open sg-dev: qoidani VPN tarmog'iga toraytirish (xavf: masofadan boshqaruv uzilishi mumkin)
tasdiq iam-key-age ci-deployer: egasi bilan kalitni almashtirish yoki huquqni toraytirish (xavf: kalitni to'satdan o'chirish CI/CD'ni to'xtatadi)
tasdiq iam-admin ci-deployer: egasi bilan kalitni almashtirish yoki huquqni toraytirish (xavf: kalitni to'satdan o'chirish CI/CD'ni to'xtatadi)
```

Model `avto` deb belgilagan `sg-dev` portini real muhitda ham avtomatik toraytirish mumkin, lekin kimdir shu portdan ishlayotgan bo'lsa, u xabarsiz uzilib qoladi. Modeldagi xavf ustuni muhim: u "nimani buzishi mumkin" savoliga javob. Real muhitda bu javobni egasi beradi.

### Mashq: tuzatishni kim bajaradi

Boshlang'ich kod har kritik topilmani avtomatik tuzatadi, ya'ni ommaviy saytni yopib qo'yadi.

```soc run
type Finding = { rule: string; severity: string };

// Boshlang'ich kod: har kritik topilmani avtomatik tuzatadi.
export function fixMode(f: Finding, tags: Record<string, string>): string {
  return f.severity === "critical" ? "avtomatik" : "tasdiq";
}

const res = soc.cloud.sampleResources();
for (const f of soc.cloud.posture(res))
  console.log(f.rule, f.resource, fixMode(f, res.find((r) => r.name === f.resource)?.tags ?? {}));
```

```soc test
const f = (rule: string, severity = "critical") => ({ rule, severity });
check("ommaviy sayt istisno", () => fixMode(f("s3-public"), { public: "website", env: "prod" }) === "istisno");
check("maxfiy bucket tasdiq talab qiladi", () => fixMode(f("s3-public"), { env: "prod" }) === "tasdiq");
check("log o'chirilgani avtomatik", () => fixMode(f("trail-off"), {}) === "avtomatik");
check("sinov muhitidagi ochiq port avtomatik", () => fixMode(f("sg-open", "high"), { env: "dev" }) === "avtomatik");
check("prod ochiq port tasdiq", () => fixMode(f("sg-open", "high"), { env: "prod" }) === "tasdiq");
check("public teg IAM topilmasiga istisno bermaydi", () => fixMode(f("iam-admin", "medium"), { public: "website" }) === "tasdiq");
```

## Qachon qo'llamaslik kerak

- **Posture hisobotini hodisa aniqlash deb hisoblamang.** U ochiq eshikni ko'rsatadi, kimdir kirganini emas. Ochiq bucket topilsa, kirish loglarini alohida ko'ring.
- **Har qoidani yoqmang.** Muhitga mos kelmaydigan yuzlab topilma haqiqiy muammoni yashiradi. Istisno egasi, sababi va muddati bilan yozilsin.
- **Ko'r auto-fix'dan qoching:** uzilish, qayta paydo bo'lish (IaC eski holatni qaytaradi) va "tuzatildi" degan soxta xotirjamlik.
- **Drift'ni faqat konsol o'zgarishi deb o'ylamang:** CI ham, provayder xizmati ham o'zgartiradi.
- **Bitta provayder yoki akkaunt bilan cheklanmang:** ro'yxatda yo'q akkaunt ko'r nuqta.

## Amalda nima qilish kerak

1. Barcha akkaunt va regionlarda resurs inventari va konfiguratsiya yozuvini yoqing.
2. S3 Block Public Access'ni account yoki organization darajasida yoqing, istisnolarni alohida yozing.
3. Kritik o'zgarishlarga hodisa alerti: log to'xtashi, ommaviylik, boshqaruv portining ochilishi.
4. Har topilmaga egasi va muddat; muddat oshsa eskalatsiya.
5. Kamchilikni IaC shablonida tuzating, aks holda keyingi deploy uni qaytaradi.
6. Avtomatik tuzatishni avval faqat xabar berish rejimida sinang, keyin eng xavfsiz sinfga yoqing.
7. Har oyda bitta kritik topilmani oxirigacha kuzating: kim ochdi, nega jarayon to'smadi.

## Xulosa

- CSPM eshiklarni topadi, drift esa ularning qachon ochilganini aytadi.
- Davriy surat, hodisa va deploy oldidan tekshiruv bir-birining ko'r nuqtasini yopadi.
- Daraja yetarli emas: ekspozitsiya, ma'lumot va egasi ustuvorlikni belgilaydi.
- Auto-fix faqat qaytariladigan va uzmaydigan amal uchun; hodisa tergovi alohida.
- Keyingi dars klaster ichidagi izlarga, Kubernetes audit va runtime signallariga o'tadi.
