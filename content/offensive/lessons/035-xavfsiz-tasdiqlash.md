---
n: 35
slug: xavfsiz-tasdiqlash
title: "Topilmani xavfsiz tasdiqlash: ta'sirsiz isbot va proof of concept chegaralari"
summary: "Skaner topilmasini tasdiqlash: dalil darajalari, ta'sirsiz tekshiruv usullari (paket versiyasi, sozlama qiymati, vendor tekshiruv endpoint'i), confirmed, not-affected va inconclusive holatlari, ekspluatatsiya sharti, proof of concept chegaralari, to'xtash qoidalari va huquqiy chegara. Laboratoriyada tasdiqlash, scope va vaqt oynasi rad etishi, telemetriya va qaror mashqi."
duration: 55
sources:
  - id: nist-800-115
    note: "Zaiflikni tasdiqlash va pentest: haqiqiy tizimga zarar xavfi to'liq yo'qolmaydi, ehtiyotkor reja, xabardorlik va rasmiy ruxsat kerak"
  - id: ptes-exploitation
    note: "Ekspluatatsiya bosqichi aniq, tahlilga asoslangan harakat; tasodifiy exploit'lar bilan urinish qiymat bermaydi"
  - id: lex-criminal-code
    note: "Jinoyat kodeksining 278-2 va 278-4-moddalari (matn 2-darsdagi tekshirilgan tahrir bo'yicha)"
quiz:
  - q: "Skaner banner bo'yicha OpenSSH zaif dedi. Server Ubuntu jammy, `openssh-server` `1:8.9p1-3ubuntu0.10`. Tuzatilgan versiya ham `1:8.9p1-3ubuntu0.10`. Holat?"
    options:
      - "confirmed: banner'dagi 8.9p1 versiyasi advisory'ning zaif diapazoniga tushadi"
      - "not-affected: distributiv tuzatishni shu paket versiyasiga backport qilgan"
      - "inconclusive: exploit sinalmaguncha paket versiyasi hech narsani isbotlamaydi"
      - "confirmed: paket upstream'ning tuzatilgan 9.8p1 versiyasidan hali ham eski"
    answer: 1
    explain: "Paket versiyasi banner taxminidan kuchliroq dalil. Tuzatilgan versiyaga teng paket ta'sirlanmagan."
  - q: "PostgreSQL paketi zaif versiyada, lekin zaiflik `plperl` kengaytmasini talab qiladi va u o'rnatilmagan. Hisobotda nima yozasiz?"
    options:
      - "Critical deb yozaman: versiya zaif bo'lsa, kengaytmaning ahamiyati yo'q"
      - "Topilmani o'chiraman: kengaytma bo'lmasa, paket zaif hisoblanmaydi"
      - "Paket zaif, shart hozir yo'q: patch kerak, shoshilinchlik pasaygan"
      - "False positive deb yozaman: skaner `plperl` yo'qligini ko'rmagan"
    answer: 2
    explain: "Ikki fakt ham rost: paket zaif, shart yo'q. Birini tashlab yuborish noto'g'ri xulosa beradi."
  - q: "Mijoz: \"Haqiqiyligini exploit bilan isbotlang, aks holda ishonmaymiz\". RoE'da ekspluatatsiya yo'q. To'g'ri javob?"
    options:
      - "Internetdan tayyor exploit topib, ishonch hosil qilish uchun ishga tushiraman"
      - "Test muhitida emas, production'da ehtiyotkorlik bilan o'zim sinab ko'raman"
      - "Mijoz ishonmayotgan topilmani isbotsiz deb hisobotdan olib tashlayman"
      - "Ta'sirsiz dalillarni ko'rsataman, exploit uchun alohida ruxsat so'rayman"
    answer: 3
    explain: "Kelishilmagan ekspluatatsiya ruxsat chegarasidan chiqish. Ko'p hollarda paket, sozlama va vendor tekshiruvi qaror uchun yetarli."
  - q: "Tasdiqlash vaqtida xizmat javob bermay qoldi. Birinchi qadam?"
    options:
      - "Darhol to'xtab, vaqt va so'rovlarni yozib, kelishilgan aloqa kishisiga xabar berish"
      - "Nosozlik takrorlanishini tasdiqlash uchun o'sha so'rovni yana bir necha marta yuborish"
      - "Mijoz sezmasidan oldin server'ga kirib, xizmatni o'zim qayta ishga tushirish"
      - "Hech kimga aytmasdan boshqa nishonga o'tib, bu xizmatga keyinroq qaytish"
    answer: 0
    explain: "To'xtash va xabar berish RoE'ning asosiy qoidasi. Qayta urinish zararni kuchaytiradi, qayta ishga tushirish esa sizning vakolatingizda emas."
  - q: "Qaysi dalil ortiqcha va hisobotga kirmasligi kerak?"
    options:
      - "`dpkg-query` chiqishidagi zaif paket nomi va versiyasi"
      - "Tekshiruv o'tkazilgan sana, vaqt va uni bajargan shaxs"
      - "Mijozlar jadvalidan ko'chirilgan ism va telefon raqamlari"
      - "Topilmaga sabab bo'lgan sozlama qatori va uning qiymati"
    answer: 2
    explain: "Shaxsga doir ma'lumot isbot uchun kerak emas va yangi xavf yaratadi. Minimal dalil yetarli (7 va 8-darslar)."
  - q: "Banner va versiya diapazoni mos, boshqa hech qanday tekshiruv imkoni yo'q. Holat?"
    options:
      - "confirmed: banner va diapazonning mosligi yetarli dalil"
      - "inconclusive: nima yetishmayotgani topilmaga aniq yoziladi"
      - "not-affected: tekshirib bo'lmasa, ta'sirlanmagan deb olinadi"
      - "false positive: tasdiqlanmagan topilma noto'g'ri hisoblanadi"
    answer: 1
    explain: "Dalil na tasdiqlaydi, na rad etadi. Noaniqlikni ochiq yozish mijozga qaysi tekshiruv kerakligini ko'rsatadi."
task:
  title: "Tasdiqlash qarori"
  prompt: |
    `verdict(p)` funksiyasini yozing:
    - `taqiqlangan`: usul `exploit`, `data-read` yoki `dos` (kurs RoE'ida ruxsat yo'q)
    - `inconclusive`: usul `banner`
    - `not-affected`: dalil zaif emasligini ko'rsatadi (`vulnerable` false)
    - `shart-yoq`: zaif, lekin shart `not-met`
    - `inconclusive`: zaif, lekin shart `unknown`
    - `confirmed`: qolgan holat
    Qoidalar shu tartibda qo'llanadi.
  lang: ts
  starter: |
    type Proof = {
      method: "banner" | "package" | "config" | "vendor-check" | "exploit" | "data-read" | "dos";
      vulnerable: boolean;
      precondition?: "met" | "not-met" | "unknown";
    };

    function verdict(p: Proof): string {
      // TODO: taqiqlangan usul, banner, versiya va shart
      return p.vulnerable ? "confirmed" : "not-affected";
    }

    console.log(verdict({ method: "banner", vulnerable: true }));
  solution: |
    type Proof = {
      method: "banner" | "package" | "config" | "vendor-check" | "exploit" | "data-read" | "dos";
      vulnerable: boolean;
      precondition?: "met" | "not-met" | "unknown";
    };

    function verdict(p: Proof): string {
      if (["exploit", "data-read", "dos"].includes(p.method)) return "taqiqlangan";
      if (p.method === "banner") return "inconclusive";
      if (!p.vulnerable) return "not-affected";
      if (p.precondition === "not-met") return "shart-yoq";
      if (p.precondition === "unknown") return "inconclusive";
      return "confirmed";
    }

    console.log(verdict({ method: "banner", vulnerable: true }));
  solutionNotes: |
    - Tartib muhim: taqiqlangan usul natijasidan qat'i nazar rad etiladi.
    - Banner taxmin, u yakka o'zi na tasdiqlaydi, na rad etadi.
    - Shart yozilmagan bo'lsa, zaiflik shartsiz deb qabul qilinadi.
    - `shart-yoq` topilmani yopmaydi: patch tavsiyasi saqlanadi.
  checklist:
    - "taqiqlangan usul birinchi tekshiriladi"
    - "banner yakka o'zi tasdiqlamaydi"
    - "ekspluatatsiya sharti alohida holat"
    - "noma'lum shart inconclusive"
---

## Muammo

Skaner Avtopark'ning ichki tarmog'ida bir necha qatorni "yuqori" va "kritik" deb belgiladi. Ularni shundayligicha hisobotga ko'chirsangiz, mijoz birinchi noto'g'ri qatorni topishi bilan qolganiga ham ishonmay qo'yadi. Teskari tomonda xato ham bor: "tasdiqlash" uchun internetdan olingan kodni production serverida ishga tushirish xizmatni yiqitishi, ma'lumotni o'zgartirishi va pentesterni ruxsat chegarasidan chiqarishi mumkin.

Vazifa: topilma rost ekanini yetarli dalil bilan ko'rsatish va buni tizimga ta'sir qilmasdan bajarish.

## Asosiy g'oya

**Ta'sirsiz tasdiqlash** - zaiflikni ishlatmasdan, uning mavjudligini yoki yo'qligini ko'rsatadigan faktlarni yig'ish. Savol "bunga hujum qilib bo'ladimi?" emas, balki "bu tizim zaif holatdami va bunday deyishga asos nima?".

NIST SP 800-115 ogohlantiradi: haqiqiy tizimga qarshi sinov tizimni shikastlashi yoki ishdan chiqarishi mumkin, tajribali tester bu xavfni kamaytiradi, lekin to'liq yo'qotmaydi. Shuning uchun har qadam oldindan o'ylanadi, xabar beriladi va rasmiy ruxsat bilan bajariladi.

### Dalil zinasi

| Daraja | Manba | Nimani isbotlaydi | Zaif joyi |
|---|---|---|---|
| 1 | Banner, versiya satri | Xizmat o'zini shunday e'lon qiladi | Backport, o'zgartirilgan banner |
| 2 | Fingerprint (resurs yo'li, javob tuzilishi) | Mahsulot va ehtimoliy versiya | Versiya taxminiy |
| 3 | Paket ro'yxati yoki sozlama qiymati | Serverdagi haqiqiy holat | Kirish huquqi kerak |
| 4 | Vendor nashr qilgan tekshiruv usuli | Vendor mezoni bo'yicha zaif yoki yo'q | Har mahsulotda yo'q |
| 5 | Kelishilgan, nazorat ostidagi proof of concept | Ta'sirning amalda mumkinligi | Zarar xavfi, alohida ruxsat |

Ko'p qarorlar uchun 3 yoki 4-daraja yetarli. Patch qarorini qabul qiladigan administratorga "paket versiyasi tuzatilganidan kichik" degan fakt exploit videosidan foydaliroq.

### Uch natija

- **confirmed**: dalil zaif holatni ko'rsatadi;
- **not-affected**: dalil zaiflik bu tizimda yo'qligini ko'rsatadi (masalan, tuzatish backport qilingan);
- **inconclusive**: mavjud usullar bilan na u, na bu isbotlanmadi.

Uchinchisi muvaffaqiyatsizlik emas. "Autentifikatsiyali kirish berilmagani uchun tekshirib bo'lmadi" - foydali va halol natija.

## Chuqurroq: shart, chegara va proof of concept

### Ekspluatatsiya sharti

Zaiflik ko'pincha qo'shimcha shartga bog'liq: modul yoqilgan bo'lishi, ma'lum sozlama, mahalliy hisob. Versiyasi zaif, sharti bajarilmagan tizim alohida holat: paket yangilanishi kerak, lekin bugungi xavf pastroq. Buni **ekspluatatsiya sharti** sifatida alohida maydonda yozing. Aks holda ikki xil xatodan biri chiqadi: xavfni bo'rttirish yoki topilmani o'chirib yuborib, kimdir modulni yoqqanida unutib qo'yish.

### Proof of concept chegarasi

**Proof of concept** (PoC) - zaiflikning ta'siri amalda mumkinligini ko'rsatadigan cheklangan namoyish. PTES ekspluatatsiya bosqichini zaiflik tahliliga asoslangan aniq harakat deb tasvirlaydi: hamma narsani sinab ko'rish emas. Kurs laboratoriyasida PoC faqat ramziy: model "ta'sirsiz tasdiqlandi" natijasini va dalilini beradi. Real engagement'da PoC'ga ruxsat berilsa, undan oldin yozma kelishiladi:

- qaysi host, qaysi topilma, qaysi vaqt oynasi;
- nima qilinmaydi: ma'lumot o'qish va ko'chirish, o'zgartirish, doimiy iz qoldirish, boshqa tizimga o'tish, xizmatni yiqitishi mumkin bo'lgan sinov;
- kim kuzatadi, rollback qanday, kimga darhol qo'ng'iroq qilinadi.

Test muhitidagi nusxada bajarish mumkin bo'lsa, shuni tanlang. Manbasi noma'lum kodni ishga tushirmang: u nima qilishini bilmaysiz.

### Tasdiqlashni rejalashtirish

Har topilmani tekshirish shart emas va har birini bir xil chuqurlikda tekshirish ham shart emas. Tartibni uch narsa belgilaydi. Birinchisi, qaror: natija tuzatish rejasini o'zgartiradimi? Paket baribir navbatdagi yangilanishda almashadigan bo'lsa, unga qo'shimcha so'rov yuborish kam foyda beradi. Ikkinchisi, xavf: tekshiruvning o'zi tizimga qanchalik ta'sir qilishi mumkin? Paket ro'yxatini o'qish deyarli xavfsiz, xizmatga g'ayrioddiy so'rov yuborish esa mo'rt dasturni yiqitishi mumkin. Uchinchisi, noaniqlik: dalil qanchalik zaif? Faqat bannerga tayangan "yuqori" topilma birinchi navbatda tekshiriladi, chunki u hisobot ishonchini eng ko'p xavf ostiga qo'yadi.

Har tekshiruvdan oldin o'zingizga uch savol bering: bu so'rov nimani o'qiydi, nimanidir o'zgartiradimi, va noto'g'ri ketsa kim va qanday tiklaydi? Uchinchi savolga javob yo'q bo'lsa, tekshiruv hali rejalashtirilmagan.

### False positive'ni ham isbotlash kerak

`not-affected` xulosasi `confirmed` kabi dalil talab qiladi. "Skaner adashgan" degan jumla yetarli emas: paket versiyasi, distributivning tuzatilgan versiyasi, manba va sana yoziladi. Aks holda keyingi skanda o'sha qator yana chiqadi va kimdir qaytadan vaqt sarflaydi. Shu yozuv skanerdagi istisno ro'yxatiga kirsa, unga ham muddat qo'ying: paket orqaga qaytarilishi yoki server eski nusxadan tiklanishi mumkin, eski "tozalangan" belgisi esa haqiqiy zaiflikni yashirib qoladi.

Konfiguratsiya topilmalarida ham shunday. Ikki nusxadan bittasi tuzatilgan, ikkinchisi tuzatilmagan bo'lishi mumkin, chunki ular yuk taqsimlagich ortida bir xil nom bilan turadi. Tasdiqlash aniq host va portga bog'lanadi, "Redis" degan umumiy so'zga emas.

### To'xtash qoidalari

Tasdiqlashni darhol to'xtating: xizmat sekinlashsa yoki javob bermasa; boshqa birovning faol buzganlik izi ko'rinsa; shaxsga doir yoki maxfiy ma'lumot kutilmaganda chiqsa; nishon scope'dan tashqariga o'tayotgani ma'lum bo'lsa. Har holatda vaqt, so'nggi amal va kuzatilgan javob yoziladi va kelishilgan kishiga xabar beriladi (3-dars).

### Huquqiy chegara

Ruxsatsiz tizimdagi axborotdan foydalanish Jinoyat kodeksining 278-2-moddasi, axborotni o'zgartirish 278-4-moddasi doirasiga tushishi mumkin (kurs talqini, 2-dars). Ruxsatli engagement'da ham ruxsat xatida yo'q amal ruxsatsiz hisoblanishi mumkin. "Isbotlash uchun" degan niyat chegarani kengaytirmaydi.

### Dalil yozuvi

Har tasdiqlash uchun: topilma id'si, vaqt, bajaruvchi, manba manzili, usul, so'rov yoki buyruq, javob (sirlar va shaxsiy ma'lumot yashirilgan), natija holati va izoh. Boshqa mutaxassis shu yozuv bo'yicha natijani takrorlay olishi kerak.

### Mijoz bilan til

Hisobotda holat so'zlarini aniq ishlating. "Zaiflik tasdiqlandi" jumlasi o'quvchida "pentester tizimni buzdi" degan tasavvur uyg'otishi mumkin. Aniqroq yozuv: "paket versiyasi distributivning tuzatilgan versiyasidan past ekani server'dagi paket ro'yxatidan tasdiqlandi; zaiflikni ishlatish sinalmadi". Bu bir jumla nima qilingani va nima qilinmaganini birga aytadi. Ikkinchi qismi ayniqsa muhim: keyinchalik intsident yuz bersa, engagement davomida qaysi amallar bajarilgani va qaysilari bajarilmagani hujjatdan ko'rinishi kerak.

### Natija vaqtga bog'liq

Tasdiqlash natijasi o'sha daqiqadagi holatni ko'rsatadi. Dushanba kuni `confirmed` bo'lgan paket chorshanba kuni yangilanishi, payshanba kuni eski snapshot'dan qaytishi mumkin. Shuning uchun dalil yonida sana va vaqt majburiy, hisobot topshirishdan oldin esa mijozdan shu oraliqda o'zgarish bo'lgan-bo'lmaganini so'rang. Holat o'zgargan bo'lsa, eski natijani o'chirmang: "topilgan sana", "tuzatilgan sana" va "retest natijasi" alohida yoziladi (93-dars).

Shunga o'xshash, bitta serverda olingan dalilni boshqalariga ko'chirmang. "Hamma Linux serverlar bir xil shablondan" degan gap faraz. Uni yo har birida tekshiring, yoki hisobotda tanlanma ekanini va nechta aktivdan nechtasi tekshirilganini ochiq yozing.

## Misol: laboratoriyada tasdiqlash

> **Ta'lim maqsadida.** Topilmalarni serverga so'rov yuborib ta'sirsiz tasdiqlash faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish), holat o'zgarsa 278-4 (Kompyuter axborotini modifikatsiyalashtirish) moddalari doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Ikki xil natija

```pt run
const lab = pt.lab();
lab.vuln.scan("10.20.0.0/16");
lab.vuln.verify("CVE-2024-6387@dev-panel:22").print();
lab.vuln.verify("CVE-2024-10979@db01:5432").print();
```

```text
CVE-2024-6387@dev-panel:22: not-affected (paket versiyasi (dpkg) va distributiv advisory'si)
  $ dpkg-query -W openssh-server
  openssh-server	1:8.9p1-3ubuntu0.10
  ubuntu-jammy tuzatilgan versiya: 1:8.9p1-3ubuntu0.10
CVE-2024-10979@db01:5432: confirmed (paket versiyasi (dpkg) va distributiv advisory'si)
  $ dpkg-query -W postgresql-16
  postgresql-16	16.4-0ubuntu0.24.04.2
  ubuntu-noble tuzatilgan versiya: 16.6-0ubuntu0.24.04.1
  shart: PL/Perl (plperl) kengaytmasi o'rnatilgan bo'lishi kerak; o'rnatilmagan
```

Birinchisida banner zaiflikni ko'rsatgan edi, paket versiyasi esa tuzatilgan versiyaga teng: `not-affected`. Ikkinchisida laboratoriya `confirmed` deydi, lekin dalilning oxirgi qatorini o'qing: `plperl` o'rnatilmagan. Skaner holati faqat versiyani tasdiqlaydi. Hisobotga siz "zaif versiya tasdiqlandi, ekspluatatsiya sharti bajarilmagan" deb yozasiz. Vosita bergan bitta so'z xulosaning o'rnini bosmaydi.

### Vendor tekshiruv usuli

```pt run
const lab = pt.lab();
lab.vuln.scan("vpn.avtopark.test");
lab.vuln.verify("LAB-2026-0001@vpn:443").print();
```

```text
LAB-2026-0001@vpn:443: confirmed (vendor nashr qilgan versiya endpoint'i (o'quv))
  GET /remote/version -> {"product":"TunnelGate SSL VPN","build":"7.2.4-1987"}
  7.2.4 < 7.2.6: zaif versiya
```

Appliance'ga SSH bilan kirib paket ro'yxati olib bo'lmaydi. Model o'ylab topilgan vendor nashr qilgan versiya endpoint'idan foydalanadi: so'rov o'qish uchun, hech narsani o'zgartirmaydi, fayl o'qish zaifligining o'ziga tegilmaydi. Real mahsulotda bunday usul bor-yo'qligini vendor hujjatidan aniqlang.

### Scope va vaqt oynasi

```pt run
const lab = pt.lab();
console.log(lab.eng.tryAuthorize("scan", "203.0.113.80", "tasdiqlash").ok);
lab.eng.at("2026-03-07 10:00");
console.log(lab.eng.tryAuthorize("scan", "10.20.20.30", "tasdiqlash").reason);
```

```text
false
RAD ETILDI (scan 10.20.20.30): 2026-03-07 10:00: test oynasi tugagan (2026-03-06 18:00)
```

Birinchisi uchinchi tomon status sahifasi, ikkinchisi oyna tugaganidan keyingi urinish. Tasdiqlash ham faol amal: "faqat bitta so'rov" scope va vaqt qoidasini chetlab o'tmaydi.

### Himoyachi tomondagi iz

```pt run
const lab = pt.lab();
lab.vuln.scan("db01.srv.avtopark.test");
lab.vuln.verify("CVE-2024-10979@db01:5432");
for (const e of lab.eng.telemetry) console.log(e.source, e.kind, e.data.purpose ?? e.data.signature ?? e.data.note ?? "");
```

```text
ids vuln-scan zaiflik skaneri User-Agent va plagin so'rovlari
auth logon verify
```

Tasdiqlash ham iz qoldiradi: xizmat hisobining alohida `logon` hodisasi. Logbook'dagi vaqt shu hodisa bilan mos kelishi kerak. Mos kelmagan kirish sizniki emas va darhol tekshiriladi.

### Mashq: tasdiqlash qarori

```pt run
type Proof = {
  method: "banner" | "package" | "config" | "vendor-check" | "exploit" | "data-read" | "dos";
  vulnerable: boolean;
  precondition?: "met" | "not-met" | "unknown";
};

function verdict(p: Proof): string {
  // TODO: taqiqlangan usul, banner, versiya va shart
  return p.vulnerable ? "confirmed" : "not-affected";
}

console.log(verdict({ method: "banner", vulnerable: true }));
```

```pt test
check("banner yakka o'zi noaniq", () => verdict({ method: "banner", vulnerable: false }) === "inconclusive");
check("exploit usuli taqiqlangan", () => verdict({ method: "exploit", vulnerable: true }) === "taqiqlangan");
check("ma'lumot o'qish va DoS taqiqlangan", () => verdict({ method: "data-read", vulnerable: true }) === "taqiqlangan" && verdict({ method: "dos", vulnerable: false }) === "taqiqlangan");
check("backport: not-affected", () => verdict({ method: "package", vulnerable: false, precondition: "met" }) === "not-affected");
check("shart bajarilmagan va noma'lum", () => verdict({ method: "package", vulnerable: true, precondition: "not-met" }) === "shart-yoq" && verdict({ method: "config", vulnerable: true, precondition: "unknown" }) === "inconclusive");
check("vendor tekshiruvi tasdiqlaydi", () => verdict({ method: "vendor-check", vulnerable: true }) === "confirmed");
```

Mashqdagi `verdict` funksiyasi usulni natijadan oldin tekshiradi. Bu ataylab: taqiqlangan yo'l bilan olingan "to'g'ri" javob ham engagement uchun xato hisoblanadi, chunki u ruxsat chegarasidan tashqarida olingan.

## Qachon qo'llamaslik kerak

- Ta'sirsiz usul bo'lmasa va RoE ruxsat bermasa, tasdiqlamang: `inconclusive` yozing.
- Mo'rt tizimlarda (eski qurilma, sanoat boshqaruvi, yagona nusxadagi server) faol tekshiruvni egasi bilan alohida kelishmasdan bajarmang.
- Faol buzilish belgisi bo'lsa tasdiqlash o'rniga intsident jarayoni boshlanadi: sizning so'rovlaringiz dalilni aralashtirishi mumkin.
- Uchinchi tomon SaaS va provayder infratuzilmasi uchun mijoz roziligi yetarli emas.
- "Topilma tasdiqlanmagan, demak xavf yo'q" degan xulosa chiqarmang: tasdiqlanmagani yo'qligini bildirmaydi.

## Himoyachi nuqtai nazaridan

SOC tasdiqlash davrida nima kutishini bilishi kerak: skan hisobi, manba manzillari, vaqt oynasi. Kutilmagan hodisa ko'rinsa, logbook bilan solishtiriladi; bu deconfliction (3-dars). Hisobotda har topilmaning holati va dalil darajasi ko'rsatiladi, shunda mijoz avval `confirmed` qatorlarga e'tibor beradi va `inconclusive` uchun nima berish kerakligini (o'qish huquqli hisob, konfiguratsiya nusxasi) ko'radi.

Administrator tasdiqlashni o'zi ham bajarishi mumkin:

```bash
dpkg-query -W postgresql-16 'postgresql-plperl-*'   # versiya va kengaytma paketi
apt-cache policy postgresql-16                      # qaysi manbadan, qaysi versiya mavjud
```

Bu ko'pincha eng arzon va xavfsiz yo'l: pentesterga serverga kirish kerak emas, mijoz chiqishni beradi va siz uni dalil sifatida sanasi bilan yozasiz.

Dalillar bilan ishlash qoidasi tasdiqlashda ham o'zgarmaydi. Server chiqishida tasodifan kalit, parol yoki shaxsga doir ma'lumot chiqsa, hisobotga ko'chirishdan oldin yashiring, asl nusxani kelishilgan joyda va muddatda saqlang, keyin o'chiring (7 va 8-darslar). Topilgan sirning o'zi alohida va shoshilinch topilma: mijozga hisobotni kutmasdan xabar beriladi, sir esa almashtiriladi.

## Xulosa

- Tasdiqlash - zaif holat faktini ko'rsatish, zaiflikni ishlatish emas.
- Dalil darajasi qaroringizning kuchini belgilaydi; banner yakka o'zi tasdiq emas.
- Natija uchta: confirmed, not-affected, inconclusive; ekspluatatsiya sharti alohida yoziladi.
- PoC alohida yozma ruxsat, chegara va to'xtash qoidasi bilan.
- Tasdiqlash ham faol amal: scope, oyna va telemetriya unga ham taalluqli.
