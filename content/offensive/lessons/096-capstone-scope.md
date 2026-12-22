---
n: 96
slug: capstone-scope
title: "Capstone: scope va rules of engagement"
summary: "Yakuniy loyiha boshlanadi: Avtopark MChJ bo'yicha to'liq engagement. Mijoz xatidagi umumiy istakni o'lchanadigan maqsadlarga, scope va RoE'ga aylantiramiz, sinov akkauntlari va manba manzillarini kelishamiz, nom bo'yicha exclude IP'ni yopmasligini laboratoriyada topamiz va ishni boshlashdan oldingi tekshiruv (go/no-go) funksiyasini yozamiz."
duration: 55
sources:
  - id: ptes-pre
    note: "Scope, savolnomalar, scope creep, IP oraliqlarini tekshirish, uchinchi tomon provayderlar, favqulodda aloqa va hisobot chastotasi bo'limlari"
  - id: nist-800-115
    note: "Rejalashtirish bosqichi va B ilovasidagi Rules of Engagement shabloni: scope, logistika, aloqa, to'xtatish mezonlari, ma'lumot bilan ishlash, imzo"
quiz:
  - q: "RoE'da exclude ro'yxatiga faqat `mail.avtopark.test` yozilgan, include'da esa `198.51.100.0/24` bor. Pochta serverining manzili 198.51.100.20. Eng to'g'ri xulosa qaysi?"
    options:
      - "Pochta serveri to'liq himoyalangan: nomi chiqarilgani uchun manzili ham avtomatik chiqadi"
      - "Manzil bo'yicha sinov unga tegishi mumkin: exclude'ga nom ham, IP ham yozib tasdiqlatiladi"
      - "Include'dagi CIDR exclude'dagi nomdan ustun, shuning uchun pochta serverini sinash mumkin"
      - "Bu DNS yozuvidagi texnik nomuvofiqlik bo'lib, scope va exclude ro'yxatiga aloqasi yo'q"
    answer: 1
    explain: "Nom va manzil ikki xil identifikator. Skaner CIDR yoki IP bilan ishlaganda nom qoidasi qo'llanmasligi mumkin, laboratoriyada `198.51.100.20` alohida so'ralganda scope'da chiqadi. Mijoz istagi pochtaga tegmaslik, demak ikkalasi yoziladi. Include'ning ustunligi haqidagi variant noto'g'ri: exclude include'dan ustun, gap u nimani qamraganida."
  - q: "Mijoz xatida \"barcha tizimlarimizni tekshiring\" deb yozilgan. Scope uchun eng to'g'ri keyingi qadam?"
    options:
      - "Razvedkada topilgan barcha subdomainlarni sinashni boshlash: \"barcha tizimlar\" degani shu"
      - "Faqat bosh sahifani sinab, qolgan hamma narsaga ruxsat berilmagan deb hisoblash"
      - "CT loglarida chiqqan barcha nomlarni mijozdan so'ramasdan scope deb qabul qilish"
      - "Aktivlar ro'yxatini yozma olib, har birining egaligini tekshirish"
    answer: 3
    explain: "PTES IP oraliqlari va domenlarni aniq ko'rsatish va ular mijozga tegishliligini tekshirishni talab qiladi. CT loglari va razvedka nomzod beradi, ruxsat bermaydi. Umumiy gap bilan boshlash uchinchi tomon tizimiga tegishga olib keladi."
  - q: "Nima uchun RoE'da testerning barcha manba manzillari sanab yoziladi?"
    options:
      - "SOC shubhali faoliyatni test yoki haqiqiy hujum deb ajrata olishi uchun"
      - "Mijoz test boshlanishi bilan shu manzillarni firewall'da bloklab qo'ya olishi uchun"
      - "Manzillar yozilgach, har bir nishonni scope bo'yicha tekshirish shart bo'lmasligi uchun"
      - "Qonun har bir shartnomada testerning IP ro'yxati rasmiy ilova bo'lishini talab qilgani uchun"
    answer: 0
    explain: "Bitta engagement bir nechta manbadan ish olib boradi: tashqi skaner, web proxy, ichki skan hosti. Ro'yxatda bo'lmagan manzil haqiqiy hodisa sifatida ko'riladi. Ro'yxat scope o'rnini bosmaydi, qonun haqida bunday talab darsda keltirilmagan."
  - q: "Mijoz AD qismini sinash uchun oddiy foydalanuvchi huquqidagi sinov akkaunti beradi. Bu yondashuv (assumed breach) nimani yutadi?"
    options:
      - "Perimetr va phishing'ga qarshi kirish himoyasi ham avtomatik sinalgan deb hisoblanadi"
      - "Akkauntni mijozning o'zi bergani uchun alohida RoE va scope hujjatiga ehtiyoj qolmaydi"
      - "Ichkaridagi hujumchi nimaga yeta olishini ko'rsatadi va vaqt imtiyoz yo'llariga ketadi"
      - "Boshlang'ich nuqta kelishilgani uchun uni hisobotda cheklov sifatida yozish shart emas"
    answer: 2
    explain: "Boshlang'ich nuqta berilgani sababli kirish bosqichi sinalmaydi: bu cheklov hisobotga yoziladi. RoE va scope o'z kuchida qoladi."
  - q: "Kick-off'dan keyin test boshlanishidan oldin qaysi holatda ishni boshlamaslik to'g'ri?"
    options:
      - "Favqulodda aloqa ro'yxatida ikki kishi yozilgan bo'lsa"
      - "Vaqt oynasi mijozning ish soatlariga to'g'ri kelgan bo'lsa"
      - "Uchinchi tomon xizmatlari exclude ro'yxatiga kiritilgan bo'lsa"
      - "Ruxsat og'zaki berilgan, imzosi ertaga keladigan bo'lsa"
    answer: 3
    explain: "Imzolanmagan ruxsat ruxsat emas (2-dars). Qolgan uch holat to'g'ri tayyorgarlik belgisi."
  - q: "Engagement davomida mijoz xodimi chatda \"yangi mobil API'ni ham ko'rib qo'ying\" deb yozdi. Nima qilasiz?"
    options:
      - "Xodim mijoz vakili bo'lgani uchun so'rovni ruxsat deb qabul qilib, yangi API'ni sinaysiz"
      - "Yozma scope qo'shimchasigacha API'ga tegmaysiz va so'rovni qayd qilasiz"
      - "Yozma hujjatni kutmasdan, API'ni ehtiyotkor faol skan bilan oldindan tanishib chiqasiz"
      - "So'rovni hech qanday javob va tushuntirishsiz e'tiborsiz qoldirib, ishni davom ettirasiz"
    answer: 1
    explain: "PTES buni scope creep deb ataydi: qo'shimcha nishon yozma o'zgartirish va vakolatli imzo bilan kiradi. So'rovni jimgina rad etish ham noto'g'ri, mijozga tartib tushuntiriladi."
task:
  title: "Boshlashdan oldingi go/no-go tekshiruvi"
  prompt: |
    `preflight(roe)` funksiyasini yozing. U RoE tavsifini oladi va ishni boshlashga to'sqinlik qiladigan kamchiliklar kodlarini **shu tartibda** massiv qilib qaytaradi:

    1. `signed` false bo'lsa: `"imzo"`.
    2. `contacts` uzunligi 2 dan kam bo'lsa: `"aloqa"`.
    3. `stopCriteria` bo'sh bo'lsa: `"toxtatish"`.
    4. `sources` (tester manba manzillari) bo'sh bo'lsa: `"manba"`.
    5. `excludeNames` dagi har nom uchun `hosts[nom]` manzili `excludeIps` da bo'lmasa: `"exclude-ip:<nom>"` (nomlar tartibida). Manzili noma'lum nom (`hosts`da yo'q) tekshirilmaydi.

    Kamchilik bo'lmasa bo'sh massiv qaytadi. Starter faqat imzoni tekshiradi.
  lang: ts
  starter: |
    type Roe = {
      signed: boolean;
      contacts: string[];
      stopCriteria: string[];
      sources: string[];
      excludeNames: string[];
      excludeIps: string[];
    };

    function preflight(roe: Roe, hosts: Record<string, string>): string[] {
      const gaps: string[] = [];
      if (!roe.signed) gaps.push("imzo");
      // TODO: aloqa, to'xtatish mezonlari, manba manzillari va exclude IP'lari
      return gaps;
    }

    const draft: Roe = {
      signed: true, contacts: ["Aziz Karimov"], stopCriteria: [],
      sources: ["203.0.113.50"], excludeNames: ["mail.avtopark.test"], excludeIps: [],
    };
    console.log(preflight(draft, { "mail.avtopark.test": "198.51.100.20" }));
  solution: |
    type Roe = {
      signed: boolean;
      contacts: string[];
      stopCriteria: string[];
      sources: string[];
      excludeNames: string[];
      excludeIps: string[];
    };

    function preflight(roe: Roe, hosts: Record<string, string>): string[] {
      const gaps: string[] = [];
      if (!roe.signed) gaps.push("imzo");
      if (roe.contacts.length < 2) gaps.push("aloqa");
      if (!roe.stopCriteria.length) gaps.push("toxtatish");
      if (!roe.sources.length) gaps.push("manba");
      for (const name of roe.excludeNames) {
        const ip = hosts[name];
        if (ip && !roe.excludeIps.includes(ip)) gaps.push("exclude-ip:" + name);
      }
      return gaps;
    }

    const draft: Roe = {
      signed: true, contacts: ["Aziz Karimov"], stopCriteria: [],
      sources: ["203.0.113.50"], excludeNames: ["mail.avtopark.test"], excludeIps: [],
    };
    console.log(preflight(draft, { "mail.avtopark.test": "198.51.100.20" }));
  solutionNotes: |
    - Tartib qat'iy: ro'yxat bir xil kirish uchun bir xil chiqadi va uni kick-off'da o'qish oson.
    - Ikki kontakt sharti bitta odam javob bermay qolgan vaziyatga qarshi.
    - Exclude tekshiruvi nom va manzilni bog'laydi: DNS javobi test davomida o'zgarishi mumkin, shuning uchun manzil har ish kuni boshida qayta solishtiriladi.
    - Manzili noma'lum nom jimgina o'tib ketadi: real ishda bu alohida savol sifatida mijozga yuboriladi.
  checklist:
    - "Kamchiliklar kodlari ko'rsatilgan tartibda"
    - "To'liq RoE uchun bo'sh massiv"
    - "Har yopilmagan exclude nomi alohida kod bo'ladi"
    - "Manzili noma'lum nom xato bermaydi"
---

## Muammo

Avtopark MChJ direktori Dilshod Rahimov xat yuboradi: "Yirik mijoz shartnoma oldidan xavfsizlik hisobotini so'rayapti. Tizimlarimizni tekshirib bering." Xatda na sana, na aktivlar ro'yxati, na "nima ta'sir qilmasligi kerak" degan bitta qator bor. Shu holatda skanerni ishga tushirgan mutaxassis uch xatoning kamida bittasini qiladi: uchinchi tomon serveriga tegadi, ish kunining o'rtasida og'ir sinov bilan dispetcherlikni sekinlashtiradi yoki mijoz umuman kutmagan narsani topib, "bunga ruxsat bormidi?" degan savolga javob bera olmaydi.

Kursning oxirgi moduli bitta to'liq loyiha. Besh dars bir engagement'ning besh bosqichi:

| Dars | Bosqich | Tayanadigan modullar | Natija |
|---|---|---|---|
| 96 | Scope va RoE | 1-modul (1-8) | Imzolanadigan RoE va go/no-go tekshiruvi |
| 97 | Razvedka va skanerlash | 2 va 3-modul (9-27) | Aktivlar ro'yxati va qamrov jadvali |
| 98 | Zaiflik, identity va konfiguratsiya tahlili | 4-9-modul (28-79) | Tasdiqlangan topilmalar reestri |
| 99 | Purple team va aniqlash | 10-modul (80-87) | Aniqlash qamrovi va qoida takliflari |
| 100 | Yakuniy hisobot | 11-modul (88-95) | Hisobot, risk matritsasi, retest rejasi |

Chegara o'zgarmaydi: hamma nishon o'ylab topilgan laboratoriyada, har amal logbook'ga yoziladi, zaiflik ta'sirsiz tasdiqlanadi, konfiguratsiya auditi o'qish bilan cheklanadi, har faol qadamdan keyin himoyachi nima ko'rgani tekshiriladi, natija esa hujjat. Bu darsda paket yuborilmaydi: faqat kelishuv va tekshiruv.

## Asosiy g'oya

### Istakdan o'lchanadigan maqsadga

"Tekshirib bering" sinov maqsadi emas. PTES pre-engagement bo'limi scope yig'ilishi va savolnomalar orqali mijozning nima uchun sinov buyurtma qilayotganini aniqlashni tavsiya qiladi. Avtopark bilan suhbatdan keyin uch maqsad chiqadi:

1. Internetdan ko'rinadigan xizmatlar orqali mijozlar ma'lumotiga yetish mumkinmi.
2. Oddiy domen foydalanuvchisi huquqiga ega odam (masalan, parolini boy bergan dispetcher) qayergacha yeta oladi.
3. Shu faoliyatni mijozning monitoringi ko'radimi.

Har maqsadga "bajarildi" mezoni yoziladi. Birinchisi: har tashqi xizmat sinalgan yoki sinalmaganligi sababi bilan qayd etilgan. Ikkinchisi: imtiyoz yo'llari ro'yxati va har biri uchun uziladigan bo'g'in. Uchinchisi: kelishilgan texnikalar ro'yxati bo'yicha "aniqlandi, faqat loglandi, ko'rinmadi" jadvali. Bu mezonlar engagement tugaganini bahslashmasdan aytish imkonini beradi.

### Sinov modeli

Maqsadlarga qarab model tanlanadi. Tashqi qism uchun tester deyarli hech narsa bilmaydi, lekin mijoz egalik ro'yxatini beradi. Web qismi gray-box: ikki tenant uchun sinov akkauntlari beriladi, chunki tenantlar orasidagi izolyatsiyani bitta akkaunt bilan tekshirib bo'lmaydi (42-dars). Ichki qism assumed breach: boshlang'ich nuqta sifatida dispetcher darajasidagi akkaunt. Cloud va host qismi autentifikatsiyali: faqat o'qish huquqidagi audit identifikatsiyasi va konfiguratsiyani o'qish (65 va 79-darslar).

Assumed breach vaqtni tejaydi va eng qimmatli savolni beradi, lekin kirish bosqichini sinamaydi. Bu cheklov RoE'ga ham, hisobotga ham yoziladi: "ijtimoiy muhandislik va boshlang'ich kirish sinalmadi".

### RoE bandlari

NIST SP 800-115 B ilovasidagi shablon asosida (3-dars) Avtopark RoE'si:

```yaml
engagement: Avtopark MChJ to'liq baholash
oyna: { sanalar: "2026-03-02 .. 2026-03-13", soatlar: "09:00-18:00", kunlar: "ish kunlari" }
scope:
  include: [avtopark.test, "*.avtopark.test", 198.51.100.0/24, 10.20.0.0/16, "ad:corp.avtopark.test", "cloud:111122223333"]
  exclude: [mail.avtopark.test, 198.51.100.20]
usullar:
  ruxsat: [OSINT, DNS, discovery, port skan, versiya, web, auth, AD, cloud o'qish, host audit, emulyatsiya]
  taqiq: [DoS va yuklama, ijtimoiy muhandislik, real mijoz ma'lumotini nusxalash, sinovdan keyin qoladigan persistence, real ma'lumotni tashqariga chiqarish]
tezlik: 10 so'rov/s
manbalar: [203.0.113.50, 203.0.113.200, 203.0.113.250, 198.51.100.200, 10.20.10.200, 10.20.30.50]
sinov_akkauntlari: [ikki web tenant, dispetcher darajasidagi domen akkaunti, pentest-auditor (cloud, o'qish)]
toxtatish:
  - xizmat javob vaqti sezilarli oshsa
  - haqiqiy buzilish izi topilsa
  - scope tashqarisidagi ma'lumot ochilsa
  - mijoz so'rasa
aloqa: { texnik: Aziz Karimov, qaror: Dilshod Rahimov }
kritik_topilma: "24 soat kutilmaydi, shu kunning o'zida xavfsiz kanal orqali"
malumot: { saqlash: shifrlangan disk, yoq_qilish: "retestdan keyin 30 kun" }
```

Bu o'quv namunasi, shartnoma shabloni emas. Ruxsat xati alohida hujjat: u egasining roziligini, muddatni va uchinchi tomon ruxsatlarini yozadi (2-dars).

### Sinov akkauntlari va ma'lumot

Akkauntlar RoE'ning eng ko'p unutiladigan qismi. Har sinov akkaunti uchun yoziladi: kim yaratadi, qaysi rol va huquq, parol qaysi xavfsiz kanal orqali beriladi, qachon va kim o'chiradi. Web sinovi uchun ikki tenant kerak, va ikkalasida ham sun'iy ma'lumot bo'lishi lozim. Real mijozning tenantida tekshirish shaxsga doir va tijorat ma'lumotini ko'rishga olib keladi, buning uchun Avtoparkning roziligi yetmasligi mumkin.

Ma'lumot bilan ishlash bandi uch savolga javob beradi: nima yig'iladi, qayerda saqlanadi, qachon yo'q qilinadi. Dalil minimal: mavjudlikni isbotlash uchun yozuvlar soni va maydon nomlari yetadi, mazmuni emas. Sinov davomida tasodifan katta hajmdagi shaxsga doir ma'lumot ochilib qolsa, to'xtash va xabar berish tartibi shu yerda yozilgan bo'ladi.

### Holatni o'zgartiradigan amallar

Capstone'da deyarli hamma ish o'qishdan iborat, lekin 99-darsdagi emulyatsiya test akkaunti va guruh a'zoligi kabi o'zgarishlarni modellashtiradi. RoE bunday amallarni nomma-nom sanaydi: nima yaratiladi, qaysi nom bilan, qancha vaqt turadi va qanday qaytariladi. "Kerak bo'lsa o'zgartirish mumkin" degan umumiy band ruxsat ham, himoya ham bermaydi. Qaytarib bo'lmaydigan amal (o'chirish, parol almashtirish, real xodim akkauntiga tegish) ro'yxatga kirmaydi.

## Chuqurroq: scope'dagi tuzoqlar

### Nom va manzil bir narsa emas

"Pochtaga tegmang" degan so'rovni faqat nom bilan yozish yetmaydi. Port skan CIDR bilan, ayrim vositalar esa faqat IP bilan ishlaydi. Nom qoidasi bunday nishonni ushlamaydi. Shuning uchun exclude'ga nom ham, manzil ham yoziladi va DNS javobi test davomida o'zgarmaganligi ish kuni boshida qayta tekshiriladi.

Ikkinchi oqibat: include'da butun /24, exclude'da uning ichidagi bitta manzil bo'lsa, "blokni skanla" buyrug'i endi ruxsat etilgan bitta amal emas. Blok bo'linadi yoki nishonlar ro'yxat bilan beriladi. Laboratoriya kesishgan blokni rad etadi.

### Uchinchi tomon

`status.avtopark.test` va `cdn.avtopark.test` mijoz nomida, lekin provayder serverida. PTES mijoz provayder nomidan ruxsat bera olmasligini va alohida ruxsat kerakligini aytadi. `promo.avtopark.test` esa egasiz qolgan (dangling) CNAME: uni "band qilib ko'rish" boshqa platformada amal bajarishdir, shuning uchun faqat topilma sifatida yoziladi (10-dars). Cloud akkaunt uchun provayderning sinov qoidalari alohida o'qiladi (65-dars).

### Manba manzillari va logbook

Bitta engagement bir nechta manbadan ish olib boradi: tashqi skaner, zaiflik skaneri, web proxy, ichki skan hosti, emulyatsiya manbasi. Hammasi ro'yxatda bo'lishi kerak, aks holda SOC 203.0.113.200 dan kelgan zaiflik skanini haqiqiy hujum deb qabul qiladi (yoki, yomonroq, haqiqiy hujumni test deb o'ylaydi). Ro'yxatdagi manzildan kelgan faoliyat ham logbook'dagi vaqt va nishon bilan solishtiriladi.

### Scope o'zgarishi

Loyiha davomida yangi nishon paydo bo'ladi: razvedka `api-staging` nomini ko'rsatadi, xodim "buni ham ko'ring" deydi. Qoida oddiy: yozma qo'shimcha imzolanmaguncha yangi nishon tashqarida. Include'dagi wildcard texnik jihatdan uni qamrasa ham, egasi va vazifasi noma'lum tizimni sinashdan oldin so'raladi.

### Imkoniyat va vaqt byudjeti

Ikki haftalik oyna cheksiz emas. PTES vaqtni baholash uchun metrikalardan foydalanishni tavsiya qiladi. Amaliy taqsimot: birinchi kunlar razvedka va skan, o'rta qism tahlil, oxirgi ikki-uch kun purple team, tozalash va hisobot qoralamasi. Hisobot oyna tugagandan keyin boshlanmaydi: har kungi qaydlar uning qoralamasi.

### Kick-off suhbati: nima so'raladi

Kick-off'da Avtopark tomonidan kamida uch odam qatnashadi: qaror qiladigan (Dilshod Rahimov), texnik egasi (Aziz Karimov) va ilovani biladigan dasturchi (Sardor Tursunov). Suhbatda javobi yoziladigan savollar:

- Qaysi tizim to'xtasa ish to'xtaydi va qaysi soatlarda? Dispetcherlik va GPS ma'lumotini qabul qiladigan server shu ro'yxatda bo'lsa, unga alohida tezlik va soat kelishiladi.
- Sinov muhiti bormi yoki production sinaladimi? Production bo'lsa, holatni o'zgartiradigan so'rovlar faqat sinov tenantlarida.
- Qaysi ma'lumot shaxsga doir: haydovchi ismi, telefon, joylashuv tarixi? Dalilda ular ko'rinmasligi uchun qoida hozir yoziladi (8-dars).
- Oldin ma'lum, tuzatilmagan muammolar bormi?
- Monitoring kimda va uning qaysi qismi testdan xabardor bo'ladi?

"Bilmaymiz" javobi ham yoziladi. Masalan mijoz staging muhiti bor-yo'qligini bilmasa, razvedka topgan `staging` nomlari savol sifatida qaytadi.

## Misol: RoE laboratoriyada

Laboratoriya engagement'i yuqoridagi RoE'ni kodda saqlaydi. Quyidagi blok faqat scope qarorlarini hisoblaydi, hech qayerga so'rov yubormaydi.

```pt run
const lab = pt.lab({ engagement: {
  client: "Avtopark MChJ", tester: "Siz",
  scope: { include: ["avtopark.test", "*.avtopark.test", "198.51.100.0/24", "10.20.0.0/16", "ad:corp.avtopark.test", "cloud:111122223333"],
           exclude: ["mail.avtopark.test", "198.51.100.20"] },
  window: { start: "2026-03-02 09:00", end: "2026-03-13 18:00", hours: [9, 18], weekdaysOnly: true },
  rateLimit: 10,
} });
for (const t of ["api.avtopark.test", "198.51.100.20", "cdn.avtopark.test", "app01.srv.avtopark.test", "cloud:999999999999"]) {
  const s = lab.eng.inScope(t);
  console.log(t.padEnd(24), s.ok ? "ICHIDA  " : "TASHQARI");
}
console.log(lab.eng.inScope("198.51.100.0/26").reason);
lab.eng.at("2026-03-07 11:00");
console.log(lab.eng.inWindow().reason);
```

```text
api.avtopark.test        ICHIDA  
198.51.100.20            TASHQARI
cdn.avtopark.test        TASHQARI
app01.srv.avtopark.test  ICHIDA  
cloud:999999999999       TASHQARI
198.51.100.0/26 exclude'dagi 198.51.100.20 bilan kesishadi: blokni bo'ling yoki exclude'ni chiqarib tashlang
2026-03-07 11:00: dam olish kuni, RoE faqat ish kunlari
```

`cloud:999999999999` begona akkaunt: ARN yoki akkaunt raqami noto'g'ri nusxalansa ham, model uni o'tkazmaydi. CIDR satri esa exclude bilan kesishgani uchun to'liq rad etildi. Shanba kuni hech qanday faol amal bajarilmaydi.

Endi nom bo'yicha exclude yetarli emasligini ko'ramiz. Qoralama RoE'da faqat nom yozilgan:

```pt run
const lab = pt.lab({ engagement: {
  scope: { include: ["*.avtopark.test", "198.51.100.0/24"], exclude: ["mail.avtopark.test"] },
} });
for (const t of ["mail.avtopark.test", "198.51.100.20"]) {
  const s = lab.eng.inScope(t);
  console.log(t.padEnd(20), s.ok, s.reason);
}
```

```text
mail.avtopark.test   false mail.avtopark.test exclude'dagi mail.avtopark.test ga mos
198.51.100.20        true 198.51.100.20 include'dagi 198.51.100.0/24 ga mos
```

Bitta server ikki xil javob oldi. Real loyihada bu teshik mijoz taqiqlagan serverga skan paketlari ketishi bilan tugaydi. RoE ko'rib chiqishda har exclude bandi uchun savol bering: "Bu tizimga yana qaysi nom va manzil bilan yetib borish mumkin?"

### Mashq: go/no-go tekshiruvi

Kick-off yig'ilishining oxirida qisqa ro'yxat o'qiladi: imzo, ikki kontakt, to'xtatish mezonlari, manba manzillari, exclude'larning manzil bilan yopilgani. Shu ro'yxatni funksiyaga aylantiring.

```pt run
type Roe = {
  signed: boolean;
  contacts: string[];
  stopCriteria: string[];
  sources: string[];
  excludeNames: string[];
  excludeIps: string[];
};

function preflight(roe: Roe, hosts: Record<string, string>): string[] {
  const gaps: string[] = [];
  if (!roe.signed) gaps.push("imzo");
  // TODO: aloqa, to'xtatish mezonlari, manba manzillari va exclude IP'lari
  return gaps;
}

const draft: Roe = {
  signed: true, contacts: ["Aziz Karimov"], stopCriteria: [],
  sources: ["203.0.113.50"], excludeNames: ["mail.avtopark.test"], excludeIps: [],
};
console.log(preflight(draft, { "mail.avtopark.test": "198.51.100.20" }));
```

```pt test
const H = { "mail.avtopark.test": "198.51.100.20", "vpn.avtopark.test": "198.51.100.30" };
const good = { signed: true, contacts: ["a", "b"], stopCriteria: ["mijoz so'rasa"], sources: ["203.0.113.50"], excludeNames: ["mail.avtopark.test"], excludeIps: ["198.51.100.20"] };
check("to'liq RoE o'tadi", () => preflight(good, H).length === 0);
check("imzosiz birinchi kod imzo", () => preflight({ ...good, signed: false, sources: [] }, H).join() === "imzo,manba");
check("bitta kontakt va mezonsiz", () => preflight({ ...good, contacts: ["a"], stopCriteria: [] }, H).join() === "aloqa,toxtatish");
check("har yopilmagan nom alohida", () => preflight({ ...good, excludeNames: ["mail.avtopark.test", "vpn.avtopark.test"], excludeIps: [] }, H).join() === "exclude-ip:mail.avtopark.test,exclude-ip:vpn.avtopark.test");
check("manzili noma'lum nom xato bermaydi", () => preflight({ ...good, excludeNames: ["new.avtopark.test"] }, H).length === 0);
```

## Qachon qo'llamaslik kerak

**RoE'ni shablondan o'qimasdan ko'chirmang.** Boshqa mijozning soatlari, exclude ro'yxati yoki tezlik chegarasi Avtoparkka mos kelmaydi. Shablon savollar ro'yxati, javob emas.

**Kod scope'ni tekshirsa, ruxsat bor degani emas.** Laboratoriyadagi `inScope` siz yozgan ro'yxatni tekshiradi. Ro'yxat noto'g'ri bo'lsa, kod noto'g'ri nishonni "ICHIDA" deb aytadi. Egalikni WHOIS, RDAP va mijoz tasdig'i bilan tekshirish odam ishi (12-dars).

**Maqsadga xizmat qilmaydigan amalni qo'shmang.** "Balki kerak bo'lar" deb DoS yoki phishing'ni RoE'ga yozish riskni oshiradi va imzolovchini shubhaga soladi. Kerak bo'lsa alohida kelishiladi.

**Kichik ish uchun ham yozma ruxsat kerak.** Bitta endpoint'ni tekshirish ham engagement: hujjat qisqa bo'lishi mumkin, lekin yo'q bo'lishi mumkin emas.

**"Keyin yozib qo'yamiz" bilan boshlamang.** Og'zaki kelishilgan soat, tezlik yoki exclude nizoda mavjud emas. O'zgarish bo'lsa, qisqa yozma tasdiq, sana va vakolatli shaxsning ismi yetadi.

**RoE'ni bir marta yozib unutmang.** Har ish kuni boshida uch narsa tekshiriladi: oyna hali amaldami, manzillar o'zgarmadimi, mijozda bugun rejalashtirilgan texnik ish yoki muhim hisobot yo'qmi. Mijozning migratsiya kuni skan qilish qoidaga mos bo'lsa ham, yomon qaror.

## Himoyachi nuqtai nazaridan

RoE mijozning ham hujjati. Kick-off'da Avtopark tomoni quyidagilarni tayyorlaydi: oynani va manba manzillarini biladigan navbatchi, zaxira nusxa va tiklash tekshirilgani, log saqlash muddati sinov davrini qamrashi, sinov akkauntlarining egasi va o'chirish sanasi. Aniqlashni ham sinayotganda (maqsad 3) manba manzillari butun SOC'ga emas, faqat kichik nazorat guruhiga beriladi va ogohlantirishlar oq ro'yxatga qo'shilmaydi: aks holda o'lchov ma'nosiz.

Test oldidan bitta narsa o'lchab qo'yiladi: qaysi log manbalari SIEM'ga keladi. Sinov oxirida "ko'rinmadi" natijasi chiqsa, sabab qoida yo'qligimi yoki manba yo'qligimi ajratish mumkin bo'ladi (99-dars).

Hisobotga RoE o'zgartirilmasdan ilova qilinadi: scope, oyna, ruxsat etilgan amallar, cheklovlar va test davomidagi o'zgartirishlar sanasi bilan.

## Xulosa

- Capstone besh bosqich: scope, razvedka va skan, tahlil, purple team, hisobot. Chegara har bosqichda bir xil.
- Umumiy istak o'lchanadigan maqsad va "bajarildi" mezoniga aylantiriladi; sinov modeli va uning cheklovi yoziladi.
- Exclude'ga nom ham, manzil ham yoziladi; kesishgan blok bo'linadi; uchinchi tomon alohida ruxsat talab qiladi.
- Barcha manba manzillari, to'xtatish mezonlari va kamida ikki kontakt go/no-go ro'yxatida.
- Keyingi dars shu RoE doirasida razvedka va skanerlashni bajaradi va aktivlar ro'yxatini tuzadi.
