---
n: 3
slug: scope-va-roe
title: "Scope va rules of engagement: nima, qachon, qanday va kim bilan aloqa"
summary: "Scope nimani sinashni, rules of engagement qanday sinashni belgilaydi. NIST SP 800-115 RoE shabloni va PTES pre-engagement bo'yicha: nishonlar va exclude ro'yxati, CIDR va uchinchi tomon holatlari, vaqt oynasi, tezlik, DoS siyosati, favqulodda aloqa, to'xtatish mezonlari, deconfliction va scope creep. Laboratoriyada RoE'ni kodga ko'chirish, tezlik chegarasi bilan ruxsatli skan va firewall izi."
duration: 55
sources:
  - id: ptes-pre
    note: "Scope va RoE farqi, Scope Creep, start va end sanalari, Validate Ranges, Third Parties, Cloud Services, DoS Testing, Emergency Contact Information, Incident Reporting Process, Time of the Day to Test, Dealing with Shunning, Permission to Test"
  - id: nist-800-115
    note: "Appendix B (RoE shabloni: logistika, aloqa strategiyasi, to'xtatish mezonlari, target va exclude list, ma'lumot bilan ishlash, hisobot); 6.6 huquqiy mulohazalar"
  - id: rfc-6761
    note: "`.test` zonasi sinov uchun ajratilgan maxsus nom"
  - id: rfc-5737
    note: "192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 hujjat va misollar uchun ajratilgan"
quiz:
  - q: "Mijoz xatida `198.51.100.0/24` include, `198.51.100.20` exclude. Siz butun /24 ni bitta skan buyrug'iga bermoqchisiz. Nima to'g'ri?"
    options:
      - "Include butun blokni qamraydi, demak undagi exclude'ni e'tiborsiz qoldirsa bo'ladi"
      - "Exclude manzilni skandan chiqarib, unga paket ketmaganini tekshirish"
      - "Butun /24 ni skanlab, exclude manzilning natijasini hisobotdan o'chirish"
      - "Exclude manzilni ham past tezlikda, yukni oshirmasdan skanlash"
    answer: 1
    explain: "Exclude include'dan ustun. Skan qilib keyin natijani o'chirish paket ketganini bekor qilmaydi. NIST RoE shabloni ruxsat etilmagan tizimlarni (exclude list) aniq ko'rsatishni talab qiladi."
  - q: "Test paytida mijozning API serveri javob bermay qoldi. Siz sababni bilmaysiz. RoE bo'yicha birinchi qadam?"
    options:
      - "Skanni past tezlikda davom ettirib, server o'zi tiklanishini bir muddat kutib, keyin baholash"
      - "Sababi aniqlanmaguncha ishni davom ettirib, kun oxirida hisobotga voqeani batafsil yozib qo'yish"
      - "Faol amallarni darhol to'xtatib, favqulodda kontaktga vaqt va amallar ro'yxati bilan xabar berish"
      - "Mijoz zarar ko'rmasligi uchun serverga kirib, xizmatni o'zingiz qayta ishga tushirishga urinish"
    answer: 2
    explain: "NIST shabloni to'xtatish mezonlarini va salbiy ta'sir holatidagi harakatni oldindan yozishni talab qiladi. Sabab sizniki bo'lmasa ham, to'xtab, logbook bilan xabar berish kerak. Mijoz tizimini o'zingiz tiklashga urinish yangi ruxsatsiz o'zgartirish bo'lishi mumkin."
  - q: "Loyiha o'rtasida mijoz menejeri chatda \"ichki tarmoqni ham ko'rib bering\" deb yozdi. Nima qilasiz?"
    options:
      - "Yangi nishonni yozma qo'shimcha bilan tasdiqlatib, keyin boshlaysiz"
      - "Menejer mijoz vakili bo'lgani uchun chatdagi so'rov bilan darhol boshlaysiz"
      - "Ish kichik bo'lsa, bajarib, natijasini hisobotga qo'shib qo'yasiz"
      - "Scope o'zgarmas bo'lgani uchun so'rovni rad etib, loyihani to'xtatasiz"
    answer: 0
    explain: "Bu scope creep holati: ish kengayadi, ruxsat xati esa eski qoladi. Yozma qo'shimcha imzolanmaguncha yangi nishon scope tashqarisida."
  - q: "Scope va rules of engagement farqi qaysi variantda to'g'ri?"
    options:
      - "Scope ish narxi va hajmini, RoE esa muddat va to'lov tartibini belgilaydi"
      - "Scope NIST atamasi, RoE esa PTES atamasi bo'lib, ikkalasi bir hujjatni bildiradi"
      - "Scope faqat IP bloklar ro'yxati, RoE esa faqat ruxsat etilgan domenlar ro'yxati"
      - "Scope nima sinalishini, RoE esa sinov qanday va qaysi shartda o'tishini belgilaydi"
    answer: 3
    explain: "PTES ikkalasini alohida ishlanadigan jihat sifatida ajratadi: scope nimani, RoE qanday (vaqt, usul, aloqa, to'xtatish) sinashni belgilaydi."
  - q: "Red team'siz oddiy pentestda mijozning avtomatik himoyasi testerning IP'sini bloklab qo'ydi. Buni oldindan qanday hal qilish kerak?"
    options:
      - "Boshqa IP'dan davom etib, mijozga aytmasdan bloklanishdan qochib ketish"
      - "RoE'da bloklash siyosatini maqsadga qarab oldindan kelishish"
      - "Har qanday loyihada avtomatik himoyani to'liq o'chirishni talab qilish"
      - "Manba bloklansa, loyihani muvaffaqiyatsiz deb yopishni oldindan kelishish"
    answer: 1
    explain: "PTES Dealing with Shunning: bloklash ba'zan testning maqsadiga mos, ba'zan emas; bu oldindan kelishiladi. O'zboshimchalik bilan boshqa manzildan davom etish RoE'dagi manba ro'yxatini buzadi va aniqlashdan qochishga o'xshaydi."
  - q: "Mijoz \"DoS testini ham qiling, production'da\" dedi. PTES tavsiyasiga mos javob?"
    options:
      - "Rozi bo'lish: tizim egasi mijoz, xavfni o'zi qabul qilgani yetarli"
      - "Production'da bajarish, lekin foydalanuvchi kam bo'lgan tungi soatlarda"
      - "Alohida kelishib, production'ga o'xshash non-production muhitda o'tkazish"
      - "DoS pentestga kirmaydi, shuning uchun uni muhokama ham qilmaslik kerak"
    answer: 2
    explain: "PTES DoS Testing: engagement'dan oldin muhokama qilinadi; availability muhim bo'lsa, stress sinovi production'ga o'xshash alohida muhitda o'tkaziladi."
task:
  title: "RoE qarori"
  prompt: |
    `decide(req, roe)` funksiyasini yozing. Javob quyidagi qoidalar bo'yicha, **shu tartibda** birinchi mos kelgani:

    1. `roe.stopped` true: `"toxtatilgan"`.
    2. `req.host` `roe.exclude` da: `"exclude"`.
    3. `req.host` `roe.include` da yo'q: `"scope-tashqarisi"`.
    4. `req.host` `roe.thirdParty` da va `roe.thirdPartyOk` da yo'q: `"uchinchi-tomon"`.
    5. `req.kind` `"dos"` va `roe.allowDos` true emas: `"taqiqlangan-amal"`.
    6. `req.hour` `[roe.hours[0], roe.hours[1])` oralig'idan tashqarida: `"vaqt-tashqarisi"`.
    7. Aks holda `"ruxsat"`.
  lang: ts
  starter: |
    type Roe = {
      stopped: boolean;
      include: string[];
      exclude: string[];
      thirdParty: string[];
      thirdPartyOk: string[];
      allowDos?: boolean;
      hours: [number, number];
    };
    type Req = { host: string; kind: "scan" | "web" | "dos"; hour: number };

    function decide(req: Req, roe: Roe): string {
      // TODO: hozir faqat include tekshiriladi
      return roe.include.includes(req.host) ? "ruxsat" : "scope-tashqarisi";
    }

    const roe: Roe = {
      stopped: false,
      include: ["www.avtopark.test", "status.avtopark.test", "mail.avtopark.test"],
      exclude: ["mail.avtopark.test"],
      thirdParty: ["status.avtopark.test"],
      thirdPartyOk: [],
      hours: [18, 23],
    };
    console.log(decide({ host: "mail.avtopark.test", kind: "scan", hour: 19 }, roe));
    console.log(decide({ host: "www.avtopark.test", kind: "scan", hour: 10 }, roe));
  solution: |
    type Roe = {
      stopped: boolean;
      include: string[];
      exclude: string[];
      thirdParty: string[];
      thirdPartyOk: string[];
      allowDos?: boolean;
      hours: [number, number];
    };
    type Req = { host: string; kind: "scan" | "web" | "dos"; hour: number };

    function decide(req: Req, roe: Roe): string {
      if (roe.stopped) return "toxtatilgan";
      if (roe.exclude.includes(req.host)) return "exclude";
      if (!roe.include.includes(req.host)) return "scope-tashqarisi";
      if (roe.thirdParty.includes(req.host) && !roe.thirdPartyOk.includes(req.host)) return "uchinchi-tomon";
      if (req.kind === "dos" && !roe.allowDos) return "taqiqlangan-amal";
      if (req.hour < roe.hours[0] || req.hour >= roe.hours[1]) return "vaqt-tashqarisi";
      return "ruxsat";
    }

    const roe: Roe = {
      stopped: false,
      include: ["www.avtopark.test", "status.avtopark.test", "mail.avtopark.test"],
      exclude: ["mail.avtopark.test"],
      thirdParty: ["status.avtopark.test"],
      thirdPartyOk: [],
      hours: [18, 23],
    };
    console.log(decide({ host: "mail.avtopark.test", kind: "scan", hour: 19 }, roe));
    console.log(decide({ host: "www.avtopark.test", kind: "scan", hour: 10 }, roe));
  solutionNotes: |
    - To'xtatish holati hamma narsadan ustun: hodisa paytida ruxsatli nishon ham sinalmaydi.
    - Exclude include'dan oldin tekshiriladi, aks holda ro'yxatga ikki marta yozilgan nishon o'tib ketadi.
    - Vaqt oralig'i yarim ochiq: 23:00 da oyna yopiq.
    - Real qarorda nom IP'ga yechilgandan keyin ham egalik tekshiriladi; bu funksiya faqat ro'yxatlarni solishtiradi.
  checklist:
    - "To'xtatish holati birinchi"
    - "Exclude include'dan ustun"
    - "Uchinchi tomon faqat alohida ruxsat bilan"
    - "Vaqt oralig'ining yuqori chegarasi ichiga kirmaydi"
---

## Muammo

Ruxsat xati imzolangan (2-dars). Endi dushanba kuni soat 18:00. Qaysi manzillardan boshlaysiz? Soniyasiga nechta paket yubora olasiz? Ombor serveri tungi hisobot paytida sekinlashsa, kimga qo'ng'iroq qilasiz? Mijozning SOC'i sizning skaningizni ko'rsa, uni haqiqiy hujumdan qanday ajratadi? Loyiha o'rtasida "shu yangi ilovani ham ko'ring" degan so'rov kelsa-chi?

Bu savollarning hech biriga "ruxsat bor" degan bir gap javob bermaydi. Javoblar ikki alohida narsada: **scope** (nima sinaladi) va **rules of engagement**, qisqacha RoE (qanday sinaladi). PTES ularni alohida ishlash kerak bo'lgan ikki jihat sifatida ajratadi. Amaliyotda muammolarning katta qismi shu ikkisidan biri yozilmagani yoki noaniq yozilganidan chiqadi: tester uchinchi tomon serverini skanlaydi, production tungi batch paytida yuklanadi, mijoz "biz buni so'ramagan edik" deydi.

## Asosiy g'oya

### Scope: nima

Scope nishonlarni aniq sanaydi: domen va subdomenlar, IP bloklar, ilova va API'lar, cloud akkauntlar, AD domeni, ba'zan jismoniy joylar. Har band uchun uch savol:

- **Egasi kim?** Mijozniki bo'lmasa (SaaS, CDN, hosting), alohida ruxsat kerak. PTES: mijoz uchinchi tomon provayder nomidan gapirmaydi.
- **Qanday chegaralanadi?** Wildcard (`*.avtopark.test`) yangi paydo bo'ladigan nomlarni ham qamraydi: qulay, lekin sizni kutilmagan tizimga olib kirishi mumkin.
- **Nima chiqarib tashlanadi?** Exclude ro'yxati include'dan ustun. NIST RoE shabloni ruxsat etilmagan tizimlarni aniq yozishni talab qiladi.

Laboratoriyada manzillar hujjatlar uchun ajratilgan bloklardan (RFC 5737: 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24) va RFC 6761 dagi `.test` zonasidan olingan. Real ishda esa xatdagi har blok egasini WHOIS va ASN orqali tekshirasiz (12-dars).

### RoE: qanday

NIST SP 800-115 ning B ilovasi RoE shabloni beradi. Muhim bandlari:

| Bo'lim | Nima yoziladi |
|---|---|
| Kirish | Maqsad, scope, taxmin va cheklovlar, risklar va ularni kamaytirish |
| Logistika | Xodimlar va kontaktlar, jadval va soatlar, sinov joyi, sinov uskunalari va manzillari |
| Aloqa strategiyasi | Uchrashuv va hisobot chastotasi, hodisa paytidagi tartib, to'xtatish mezonlari |
| Nishon tizimlar | Ruxsat etilgan va taqiqlangan manzillar, exclude ro'yxati |
| Sinov bajarilishi | Ruxsat etilgan va taqiqlangan amallar, fayllarni yaratish yoki o'zgartirish mumkinmi |
| Ma'lumot bilan ishlash | Dalilni yig'ish, saqlash, uzatish va yo'q qilish |
| Hisobot | Qanday hisobotlar va qachon topshiriladi |
| Imzo | Tomonlarning tasdig'i |

PTES qo'shadi: sinov soatlari (ba'zi mijozlar faqat ish vaqtidan tashqarida istaydi), bloklash (shunning) bilan qanday ishlash, dalil bilan ishlash va muntazam holat yig'ilishlari.

### Favqulodda aloqa va to'xtatish mezonlari

PTES har favqulodda kontaktdan ism, lavozim, vakolat, kunu tun ishlaydigan ikki xil aloqa kanali va xavfsiz fayl uzatish yo'lini yig'ishni tavsiya qiladi. NIST shabloni to'xtatish mezonlarini va test salbiy ta'sir qilsa yoki sinov paytida haqiqiy hujum boshlansa nima qilinishini oldindan yozishni talab qiladi. Amaliy to'xtatish sabablari:

- tizim sekinlashdi yoki javob bermayapti;
- haqiqiy hujum yoki avvalgi buzilish izi topildi;
- scope tashqarisidagi tizim yoki ma'lumot ochilib qoldi;
- ko'p shaxsga doir ma'lumot ko'rindi;
- mijoz to'xtatishni so'radi (sababsiz ham).

To'xtagandan keyin davom etish ham yozma tartib bilan bo'ladi.

## Chuqurroq: DoS, scope creep va deconfliction

### Availability'ni sinash

PTES DoS yoki stress sinovini engagement boshlanishidan oldin muhokama qilishni va, availability mijoz uchun muhim bo'lsa, uni production'ga o'xshash alohida muhitda o'tkazishni tavsiya qiladi. Standart RoE bandi: "DoS va yuklama sinovlari taqiqlangan". Tezlik chegarasi ham shu yerda: port skan ham, login sinovi ham yuklama yaratadi (23 va 51-darslar).

### Scope creep

Loyiha davomida so'rovlar ko'payadi: yangi subdomain, ichki tarmoq, mobil ilova, "retest ham qiling". PTES buni scope creep deb ataydi va boshlanish va tugash sanasini aniq yozishni, retest muddatini ham shartnomaga kiritishni tavsiya qiladi. Texnik qoida: yozma qo'shimcha imzolanmaguncha yangi nishon scope tashqarisida.

### Deconfliction

Deconfliction - bir xil ko'rinadigan ikki faoliyatni (test va haqiqiy hujum) ajratish tartibi. U uch narsaga tayanadi: testerning manba manzillari, vaqt oynasi va testerning logbook'i. SOC shubhali skan ko'rsa, "shu manzil, shu daqiqada, shu portlar sizmidi?" deb so'raydi. Javob logbook'dan keladi. Manzil ro'yxatda bo'lmasa yoki vaqt mos kelmasa, bu haqiqiy hodisa sifatida ko'riladi.

### Avtopark uchun to'ldirilgan RoE namunasi

Quyidagi qisqa namuna yuqoridagi bandlar bitta sahifada qanday ko'rinishini ko'rsatadi. U o'quv uchun, shartnoma shabloni emas.

```yaml
engagement: Avtopark MChJ tashqi perimetr
scope:
  include: [198.51.100.0/24, "*.avtopark.test"]
  exclude: [198.51.100.20, "uchinchi tomon hostlari"]
oyna: { sanalar: "2026-03-02 .. 2026-03-06", soatlar: "18:00-23:00", mintaqa: Asia/Tashkent }
usullar:
  ruxsat: [OSINT, DNS, host discovery, port skan, versiya aniqlash]
  taqiq: [DoS, ijtimoiy muhandislik, ma'lumot o'zgartirish]
tezlik: 5 paket/s
manbalar: [203.0.113.50]
toxtatish:
  - xizmat javob vaqti keskin oshsa
  - haqiqiy buzilish izi topilsa
  - mijoz so'rasa
aloqa: { texnik: Aziz Karimov, zaxira: ikkinchi mas'ul shaxs }
malumot: { saqlash: shifrlangan disk, yoq_qilish: "hisobotdan keyin 30 kun" }
```

Har bandni o'qiyotib bitta savol bering: "Buni tekshirib bo'ladimi?" "Ehtiyotkorlik bilan sinash" tekshirilmaydi, "soniyasiga 5 paketdan oshmaydi" tekshiriladi. Noaniq band keyin bahsga aylanadi, chunki har tomon uni o'z foydasiga o'qiydi.

### Kelishuv suhbatida so'raladigan savollar

PTES pre-engagement bo'limi scope yig'ilishi va so'rovnomalardan foydalanadi. Amalda quyidagi savollar ko'p xatoning oldini oladi:

- Sinovdan maqsad nima: auditga hisobotmi, ma'lum bir xavfni tekshirishmi, himoyani sinashmi?
- Qaysi tizim to'xtasa eng katta zarar bo'ladi va qaysi soatlarda?
- Oldin ma'lum, hali tuzatilmagan muammolar bormi? Ularni qayta topishga vaqt ketkazmaslik uchun.
- Monitoring va bloklash bormi, SOC testdan xabardormi?
- Sinov akkauntlari va namunaviy ma'lumot beriladimi yoki real ma'lumot bilan ishlashga to'g'ri keladimi?

Javoblar xatga va RoE'ga yoziladi; yozilmagan og'zaki javob keyin mavjud emas.

### Ishchi RoE'ning noziklari

- Vaqt mintaqasi yoziladi. "18:00 dan keyin" mintaqasiz ikki xil o'qiladi.
- Akkauntlar: sinov uchun berilgan foydalanuvchilar va ularning rollari ro'yxati, test tugagach o'chirish tartibi.
- Ma'lumot: skrinshot va dump shifrlangan joyda, muddat bilan, keyin yo'q qilinganligi tasdig'i.
- Kunlik qisqa holat xabari: reja, bajarilgani, muammolar.

### Uch vaziyat tahlili

**Umumiy server.** Mijozning sayti hosting kompaniyasining bitta serverida boshqa mijozlar saytlari bilan turibdi. Port skan butun serverga, ya'ni begona xizmatlarga ham tegadi. Bunday holda mijozning ruxsati yetmaydi: hosting egasining roziligi yoki uning e'lon qilgan sinov qoidalari kerak, aks holda sinov faqat mijoz ilovasining o'zi bilan cheklanadi va bu cheklov hisobotda yoziladi.

**Test paytida paydo bo'lgan host.** Discovery /24 ichida xatda nomi yo'q, lekin mijoz blokidagi serverni ko'rsatdi. Blok include'da bo'lsa, u texnik jihatdan scope'da, ammo egasi va vazifasi noma'lum (masalan, pudratchi qo'ygan qurilma yoki ishlab chiqarish uskunasi). To'g'ri qadam: faol sinovni davom ettirishdan oldin texnik kontaktdan yozma tasdiq olish. Bu bir necha soat kechikish, lekin notanish qurilmani yiqitishdan arzon.

**Credential topildi.** Ochiq faylda boshqa tizim paroli chiqdi. Parolning topilishi topilma, uni boshqa tizimda ishlatish esa yangi amal: nishon scope'dami, login urinishlari RoE'da bormi, akkaunt bloklanib qolmaydimi. Uchalasiga "ha" javobi bo'lmasa, parolni ishlatmaysiz, mijozga darhol xabar berasiz.

Uch holatda ham qoida bitta: shubha paydo bo'lsa, to'xtab yozma so'raladi. "Keyin tushuntiraman" yondashuvi ruxsatni orqaga qarab yaratmaydi.

## Misol: RoE kodga ko'chirilganda

> **Ta'lim maqsadida.** Port skani faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz skan Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Mijoz bilan kelishilgan: tashqi /24, pochta serveri chiqarilgan, ish kunlari 18:00-23:00, soniyasiga 5 paketdan oshmaydi.

```pt run
const lab = pt.lab({ engagement: {
  client: "Avtopark MChJ", tester: "Siz",
  scope: { include: ["198.51.100.0/24", "*.avtopark.test"], exclude: ["198.51.100.20"] },
  window: { start: "2026-03-02 18:00", end: "2026-03-06 23:00", hours: [18, 23], weekdaysOnly: true },
  allow: ["osint", "discovery", "scan"],
  rateLimit: 5,
  contacts: [{ name: "Aziz Karimov", phone: "+998 00 000 00 00", role: "texnik aloqa" }],
} });
lab.eng.roe();
console.log(lab.eng.tryAuthorize("scan", "198.51.100.0/24").reason);
console.log(lab.eng.tryAuthorize("scan", "198.51.100.20").reason);
```

```text
Mijoz:      Avtopark MChJ
Tester:     Siz
Scope:      198.51.100.0/24, *.avtopark.test
Exclude:    198.51.100.20
Oyna:       2026-03-02 18:00 - 2026-03-06 23:00, soat 18:00-23:00, faqat ish kunlari
Amallar:    osint, discovery, scan
Tezlik:     5 so'rov/s gacha
Aloqa:      texnik aloqa: Aziz Karimov, +998 00 000 00 00
RAD ETILDI (scan 198.51.100.0/24): 198.51.100.0/24 exclude'dagi 198.51.100.20 bilan kesishadi: blokni bo'ling yoki exclude'ni chiqarib tashlang
RAD ETILDI (scan 198.51.100.20): 198.51.100.20 exclude'dagi 198.51.100.20 ichida
```

Butun blok rad etildi, chunki ichida taqiqlangan manzil bor. Bu foydali qattiqlik: exclude ko'pincha aynan "blok bilan birga skanlanib ketdi" shaklida buziladi.

Endi ruxsatli skan. Vosita soniyasiga 100 paket so'raydi, RoE esa 5 ga tushiradi.

```pt run
const lab = pt.lab({ engagement: {
  scope: { include: ["198.51.100.0/24", "*.avtopark.test"], exclude: ["198.51.100.20"] },
  window: { start: "2026-03-02 18:00", end: "2026-03-06 23:00", hours: [18, 23] },
  allow: ["scan"], rateLimit: 5,
} });
lab.net.scan(["www.avtopark.test"], { ports: [22, 80, 443], rate: 100 }).print();
pt.table(lab.eng.events({ source: "fw", kind: "conn" }).map((e: any) => ({
  vaqt: e.time, manba: e.src, port: e.data.dport, amal: e.data.action, qoida: e.data.rule,
})));
```

```text
Skan (syn, internet 203.0.113.50): 1 manzil x 3 port, 5 paket, 1 s

198.51.100.10 (www.avtopark.test)
 port    | state    | service | reason
---------+----------+---------+------------------
 22/tcp  | filtered | ssh     | admin-prohibited
 80/tcp  | open     | http    | syn-ack
 443/tcp | open     | https   | syn-ack
! tezlik RoE chegarasiga tushirildi: 5 paket/s
 vaqt             | manba        | port | amal   | qoida
------------------+--------------+------+--------+-------------------
 2026-03-02 18:00 | 203.0.113.50 | 22   | reject | perimeter-reject
 2026-03-02 18:00 | 203.0.113.50 | 80   | allow  | perimeter-publish
 2026-03-02 18:00 | 203.0.113.50 | 443  | allow  | perimeter-publish
```

Himoyachi shu yozuvlarda manba `203.0.113.50` ni ko'radi. RoE'da bu manzil yozilgan bo'lsa, SOC uni deconfliction orqali bir daqiqada yopadi; yozilmagan bo'lsa, ogohlantirish hodisaga aylanadi.

### Mashq: RoE qarori

Har so'rovdan oldin beriladigan savolni funksiyaga aylantiring. Qoidalar tartibi mashq matnida.

```pt run
type Roe = {
  stopped: boolean;
  include: string[];
  exclude: string[];
  thirdParty: string[];
  thirdPartyOk: string[];
  allowDos?: boolean;
  hours: [number, number];
};
type Req = { host: string; kind: "scan" | "web" | "dos"; hour: number };

function decide(req: Req, roe: Roe): string {
  // TODO: hozir faqat include tekshiriladi
  return roe.include.includes(req.host) ? "ruxsat" : "scope-tashqarisi";
}

const roe: Roe = {
  stopped: false,
  include: ["www.avtopark.test", "status.avtopark.test", "mail.avtopark.test"],
  exclude: ["mail.avtopark.test"],
  thirdParty: ["status.avtopark.test"],
  thirdPartyOk: [],
  hours: [18, 23],
};
console.log(decide({ host: "mail.avtopark.test", kind: "scan", hour: 19 }, roe));
console.log(decide({ host: "www.avtopark.test", kind: "scan", hour: 10 }, roe));
```

```pt test
const r = () => ({
  stopped: false,
  include: ["www.avtopark.test", "api.avtopark.test", "status.avtopark.test", "mail.avtopark.test"],
  exclude: ["mail.avtopark.test"],
  thirdParty: ["status.avtopark.test"],
  thirdPartyOk: [] as string[],
  hours: [18, 23] as [number, number],
});
check("ruxsatli so'rov", () => decide({ host: "api.avtopark.test", kind: "web", hour: 18 }, r()) === "ruxsat");
check("to'xtatilgan engagement", () => decide({ host: "api.avtopark.test", kind: "web", hour: 19 }, { ...r(), stopped: true }) === "toxtatilgan");
check("exclude include'dan ustun", () => decide({ host: "mail.avtopark.test", kind: "scan", hour: 19 }, r()) === "exclude");
check("uchinchi tomon ruxsatsiz, keyin ruxsat bilan", () => decide({ host: "status.avtopark.test", kind: "scan", hour: 19 }, r()) === "uchinchi-tomon" && decide({ host: "status.avtopark.test", kind: "scan", hour: 19 }, { ...r(), thirdPartyOk: ["status.avtopark.test"] }) === "ruxsat");
check("DoS alohida ruxsatsiz taqiqlangan", () => decide({ host: "www.avtopark.test", kind: "dos", hour: 19 }, r()) === "taqiqlangan-amal");
check("23:00 oynadan tashqarida", () => decide({ host: "www.avtopark.test", kind: "scan", hour: 23 }, r()) === "vaqt-tashqarisi");
```

## Qachon qo'llamaslik kerak

**RoE kodga ko'chirilgani ruxsat o'rnini bosmaydi.** Vosita sozlamasi yozma hujjatni takrorlaydi. Sozlamada xato bo'lsa (masalan, wildcard keng yozilgan), javobgarlik testerda qoladi.

**Nom tekshiruvi yetarli emas.** DNS o'zgarishi, CDN yoki redirect sizni boshqa tizimga olib borishi mumkin. Uzoq loyihada nom-IP bog'lanishini qayta tekshiring.

**Juda tor RoE ham zarar.** "Faqat ikki sahifa, tunda bir soat" kabi cheklovlar natijani ma'nosiz qiladi. Mijozga cheklovning qamrovga ta'sirini yozma ayting va hisobotda "sinalmagan" bo'limida ko'rsating (4-dars).

**Favqulodda kontaktsiz boshlamang.** Telefon ko'tarmaydigan yagona odam aloqa rejasi emas.

## Himoyachi nuqtai nazaridan

Mijoz jamoasi RoE'ni o'z ish rejasiga aylantiradi: test manbalarini SIEM'da belgi bilan ajratadi, lekin ogohlantirishlarni o'chirmaydi, shunda aniqlash ham sinaladi. Monitoringda tizim sog'lig'i (javob vaqti, xato ulushi) kuzatiladi va chegara oshsa, favqulodda kontakt testerni to'xtatadi. Test tugagach, sinov akkauntlari o'chiriladi va testerning yozgan fayllari RoE bandiga ko'ra olib tashlanganligi tekshiriladi. Ruxsatli test davomida manba ro'yxatida yo'q manzildan kelgan faoliyat har doim alohida hodisa sifatida tekshiriladi.

## Xulosa

- Scope nimani, RoE qanday sinashni belgilaydi; ikkalasi yozma va imzolangan bo'ladi.
- Exclude include'dan ustun; uchinchi tomon uchun alohida ruxsat kerak; CIDR ichida taqiqlangan manzil bo'lsa, blok bo'linadi.
- RoE vaqt, tezlik, DoS siyosati, kontaktlar, to'xtatish mezonlari, ma'lumot qoidasi va manba manzillarini o'z ichiga oladi.
- Yangi so'rov yozma qo'shimchasiz scope'ga kirmaydi (scope creep).
- Deconfliction testerning manbasi, vaqti va logbook'iga tayanadi. Keyingi dars bu ishni qaysi metodologiya tartibiga solishini ko'rsatadi.
