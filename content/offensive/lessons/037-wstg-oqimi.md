---
n: 37
slug: wstg-oqimi
title: "WSTG oqimi: ma'lumot yig'ishdan hisobotgacha"
summary: "Web ilovani sinashni tartibli jarayonga aylantirish: WSTG v4.2 ning o'n ikki toifasi va test ID'lari, passiv va faol bosqich, ASVS bilan qamrov, gray-box akkauntlari va har testning to'rtta holati (topilma, topilmadi, sinalmadi, qamrovda emas). Laboratoriyada Avtopark ilovasining sinov rejasi, birinchi so'rovlar va access log izi."
duration: 45
sources:
  - id: wstg
    note: "OWASP Web Security Testing Guide loyiha sahifasi; 4-bo'limning Introduction and Objectives qismidagi passiv va faol sinov bosqichlari (v4.2)"
  - id: wstg-info
    note: "4.1 Information Gathering: WSTG-INFO testlari"
  - id: wstg-reporting
    note: "5-bo'lim: hisobot tuzilishi, scope va cheklovlar (limitations) qismi"
  - id: asvs
    note: "V6 Authentication va V7 Session Management talablari darajalar (level) bilan belgilangani"
quiz:
  - q: "Hisobotda `WSTG-ATHZ-04` qatorida \"topilma yo'q\" deb yozilgan, lekin logda obyekt ID'sini o'zgartirgan birorta so'rov yo'q. To'g'ri holat qaysi?"
    options:
      - "\"Topilma yo'q\" to'g'ri, chunki skaner xato ko'rsatmadi"
      - "Test o'tdi, chunki ilova 200 qaytargan"
      - "\"Sinalmadi\": dalil bo'lmasa, test bajarilmagan deb yoziladi"
      - "\"Qamrovda emas\": topilma bo'lmagan testlar shunday belgilanadi"
    answer: 2
    explain: "Topilma yo'qligi faqat test bajarilgan va dalili saqlangan bo'lsa ma'noli. Aks holda mijoz tekshirilmagan joyni xavfsiz deb o'ylaydi. \"Qamrovda emas\" boshqa narsa: u oldindan kelishilgan chiqarib tashlash."
  - q: "WSTG v4.2 da web sinov ikki bosqichga bo'linadi. Passiv bosqichning maqsadi nima?"
    options:
      - "Foydalanuvchi kabi yurib, ilova mantig'i va kirish nuqtalarini o'rganish"
      - "Nishonga umuman so'rov yubormasdan, faqat qidiruv tizimlaridagi ma'lumotni o'qish"
      - "Barcha parametrlarga past tezlikda fuzzer yuborib, xato beradigan joylarni topish"
      - "Faqat manba kodni o'qib, ishlayotgan ilovaga umuman murojaat qilmaslik"
    answer: 0
    explain: "WSTG'ning passiv bosqichi OSINT dagi passiv razvedka bilan bir xil emas: tester ilovaga oddiy foydalanuvchi kabi so'rov yuboradi (masalan HTTP proxy orqali) va tuzilmani o'rganadi. Faol bosqichda toifa testlari bajariladi."
  - q: "Mijoz faqat `www` va `api` host'larini scope'ga kiritgan. Sayt futerida `status.avtopark.test` havolasi bor (uchinchi tomon SaaS). Sinov rejasida nima qilasiz?"
    options:
      - "Havola ko'rinib turgani uchun uni ham WSTG-INFO bosqichida tekshiraman"
      - "Uni rejaga kiritmayman va hisobotda qamrovdan tashqarida deb yozib qo'yaman"
      - "Unga faqat HEAD so'rovi yuboraman: xavfsiz metod uchun ruxsat kerak emas"
      - "Mijozdan so'ramasdan, brauzerda bir marta ochib ko'rib, keyin qaror qilaman"
    answer: 1
    explain: "Scope havolaga emas, eganing ruxsatiga bog'liq. HEAD ham so'rov va u uchinchi tomon serveriga boradi. Chiqarib tashlash hisobotning scope va limitations qismida ko'rinishi kerak."
  - q: "Nega bitta testni hisobotda WSTG ID'si bilan belgilash foydali?"
    options:
      - "ID topilmaning CVSS bahosini va ta'mirlash muddatini avtomatik belgilab beradi"
      - "ID qo'yilgan tekshiruv to'liq sanaladi va keyin retest talab qilinmaydi"
      - "ID mijoz ilovasining qaysi ASVS darajasiga mos kelishini isbotlab beradi"
      - "Boshqa tester va retest qaysi tekshiruv bajarilganini bir xil tushunadi"
    answer: 3
    explain: "ID tekshiruvning umumiy nomi: qamrovni solishtirish va retest uchun kerak. U jiddiylikni bermaydi va ASVS talablarining o'rnini bosmaydi."
  - q: "Gray-box web sinovi uchun mijozdan akkaunt so'raysiz. Qaysi to'plam avtorizatsiyani sinash uchun yetarli?"
    options:
      - "Bitta platforma administratori akkaunti: u barcha tenant va funksiyalarni ko'radi"
      - "Har bir rol uchun akkaunt, bunda kamida ikkita alohida tenant'dan akkauntlar"
      - "Bitta tenant'dagi ikkita dispetcher: ular bir-birining obyektini so'rab ko'radi"
      - "Real mijoz xodimining akkaunti: unda haqiqiy ma'lumot bor, natija aniqroq"
    answer: 1
    explain: "Gorizontal tekshiruv uchun ikki tenant, vertikal uchun turli rollar kerak. Real mijoz akkauntini ishlatish uning ma'lumotiga tegish demak: test akkaunt va test ma'lumoti so'raladi."
task:
  title: "Test holatini halol belgilash"
  prompt: |
    `status(id, plan)` funksiyasini yozing. `plan` uchta ro'yxatdan iborat: `excluded` (kelishilgan chiqarib tashlashlar), `executed` (dalili saqlangan bajarilgan testlar) va `findings` (topilma chiqqan testlar). Qoidalar shu tartibda:

    1. `excluded` ichida bo'lsa: `"qamrovda emas"`.
    2. `findings` ichida bo'lsa: `"topilma"`.
    3. `executed` ichida bo'lsa: `"topilmadi"`.
    4. Aks holda: `"sinalmadi"`.

    Starter bajarilmagan testni ham "topilmadi" deb ko'rsatadi.
  lang: ts
  starter: |
    type Plan = { excluded: string[]; executed: string[]; findings: string[] };

    function status(id: string, plan: Plan): string {
      // TODO: "sinalmadi" va "qamrovda emas" holatlarini ajrating
      return plan.findings.includes(id) ? "topilma" : "topilmadi";
    }

    const plan: Plan = { excluded: ["WSTG-CRYP-02"], executed: ["WSTG-ATHZ-04", "WSTG-SESS-06"], findings: ["WSTG-ATHZ-04"] };
    for (const id of ["WSTG-ATHZ-04", "WSTG-SESS-06", "WSTG-BUSL-06", "WSTG-CRYP-02"]) console.log(id, status(id, plan));
  solution: |
    type Plan = { excluded: string[]; executed: string[]; findings: string[] };

    function status(id: string, plan: Plan): string {
      if (plan.excluded.includes(id)) return "qamrovda emas";
      if (plan.findings.includes(id)) return "topilma";
      if (plan.executed.includes(id)) return "topilmadi";
      return "sinalmadi";
    }

    const plan: Plan = { excluded: ["WSTG-CRYP-02"], executed: ["WSTG-ATHZ-04", "WSTG-SESS-06"], findings: ["WSTG-ATHZ-04"] };
    for (const id of ["WSTG-ATHZ-04", "WSTG-SESS-06", "WSTG-BUSL-06", "WSTG-CRYP-02"]) console.log(id, status(id, plan));
  solutionNotes: |
    - Chiqarib tashlash birinchi tekshiriladi: kelishuvga ko'ra bajarilmaydigan test natija sifatida ko'rsatilmaydi.
    - Topilma bajarilgan testning natijasi, shuning uchun u "topilmadi" dan oldin.
    - "topilmadi" faqat dalil bor bo'lsa beriladi. Bu "zaiflik yo'q" degani emas, faqat sinalgan holatlarda ko'rinmagan degani.
    - Qolgan hamma narsa "sinalmadi": jim qoldirilgan bo'shliq hisobotdagi eng xavfli xato.
  checklist:
    - "chiqarib tashlangan test \"qamrovda emas\" bo'ladi"
    - "topilma bor test \"topilma\" deb belgilanadi"
    - "bajarilgan, topilmasiz test \"topilmadi\""
    - "ro'yxatlarda yo'q test \"sinalmadi\""
---

## Muammo

Mijoz Avtopark MChJ: "Mijozlar API'si va saytimizni sinab bering". Siz AppSec kursidan IDOR, XSS va CSRF mexanikasini bilasiz va darhol sevimli tekshiruvlaringizdan boshlaysiz. Uch kundan keyin qo'lingizda yettita topilma bor. Mijoz so'raydi: "Parolni tiklash oqimi sinaldimi? Sessiya muddati-chi? Fayl yuklash?" Aniq javob yo'q, chunki ro'yxat yo'q edi. Hisobotda nima tekshirilgani emas, faqat nima topilgani yozilgan va mijoz "boshqa hammasi toza" deb o'qiydi.

Ikkinchi xato teskari tomondan keladi: tester skanerni ishga tushiradi va uning chiqishini qamrov deb hisoblaydi. Skaner bilmaydigan narsalar (kimga nima ko'rinishi kerak, reys qaysi tartibda yakunlanadi) umuman tekshirilmaydi, lekin hisobot "to'liq sinov" deb nomlanadi.

WSTG (OWASP Web Security Testing Guide) shu ikki muammoga javob: u sinovni toifalar va raqamlangan testlarga bo'ladi, shunda qamrovni oldindan rejalash va keyin halol ko'rsatish mumkin. Bu dars 5-modulning xaritasi: keyingi 38-46 darslar uning alohida qismlarini chuqurlashtiradi. AppSec kursining 94-darsi WSTG'ni o'z ilovangizni himoyalash rejasi sifatida ko'rsatgan; bu yerda nuqtai nazar boshqa: tashqi tekshiruvchi sifatida tartib, dalil va hisobot.

## Asosiy g'oya

### Toifalar va ID'lar

WSTG v4.2 ning 4-bo'limi o'n ikki toifadan iborat. Har test `WSTG-<KOD>-<tartib>` ko'rinishidagi ID oladi, masalan `WSTG-ATHZ-04` (Insecure Direct Object References).

| Kod | Toifa | Kursdagi dars |
|---|---|---|
| `INFO` | Information Gathering | 16, 39 |
| `CONF` | Configuration and Deployment Management | 24, 39 |
| `IDNT` | Identity Management | 40 |
| `ATHN` | Authentication | 40 |
| `ATHZ` | Authorization | 42 |
| `SESS` | Session Management | 41 |
| `INPV` | Input Validation | 43 |
| `ERRH` | Error Handling | 43 |
| `CRYP` | Weak Cryptography | 24 |
| `BUSL` | Business Logic | 46 |
| `CLNT` | Client-side | 44 |
| `APIT` | API Testing | 45 |

Versiya muhim. v4.2 barqaror nashr, WSTG repozitoriyasining ishchi tarmog'i esa o'zgarib turadi: toifa va ID'lar qo'shiladi, ba'zilari birlashtiriladi. AppSec 94-darsida ko'rsatilgan ro'yxat shu ishchi tarmoqdan olingan. Bu kurs va laboratoriya v4.2 ID'larini ishlatadi. Hisobotda "WSTG v4.2" deb yozing, aks holda retest qiluvchi boshqa ro'yxat bilan solishtirishi mumkin.

### Passiv va faol bosqich

WSTG sinovni ikki bosqichga ajratadi. **Passiv** bosqichda tester ilovaning mantig'ini tushunishga harakat qiladi: oddiy foydalanuvchi kabi yuradi, HTTP proxy bilan so'rov va javoblarni kuzatadi va oxirida kirish nuqtalari (header, parametr, cookie, API) hamda funksiyalarni biladi. **Faol** bosqichda toifa testlari bajariladi.

Bu yerdagi "passiv" 9-13 darslardagi passiv razvedkadan boshqa narsa. OSINT da nishonga paket yubormaysiz. WSTG ning passiv bosqichida esa so'rov ilovaga boradi va access log'ga tushadi, faqat siz hech narsani buzishga urinmaysiz. Shuning uchun u ham ruxsat va scope talab qiladi.

### Bosqichlar oqimi

```mermaid
flowchart LR
  R["RoE, scope, test akkauntlari"] --> M["Passiv: xarita (INFO)"]
  M --> P["Reja: testlar va qamrov"]
  P --> A["Faol testlar"]
  A --> E["Dalil va topilma"]
  A -->|"yangi endpoint yoki rol"| M
  E --> H["Hisobot: topilma va qamrov"]
  H --> T["Tuzatish va retest"]
```

Orqaga qaytuvchi strelka muhim. Faol sinov paytida yangi endpoint chiqsa (masalan JS faylida eski API), xarita va reja yangilanadi. NIST SP 800-115 pentest bosqichlarida ham attack va discovery o'rtasida shunday sikl bor (4-dars).

### Kirishda nima so'raladi

Web sinovlar ko'pincha **gray-box** tartibida bajariladi: mijoz test akkauntlari va hujjat beradi. Laboratoriyadagi Avtopark ilovasida kerakli to'plam shunday: har rol uchun akkaunt (`dispatcher`, `client-admin`, platforma `admin`), kamida ikki tenant (`alfa` va `beta`), OpenAPI hujjati, test muhiti yoki production'dagi test ma'lumoti, favqulodda aloqa. Bularsiz avtorizatsiya testining yarmi bajarilmaydi: bitta akkaunt bilan "boshqasining" obyektini ajratib bo'lmaydi.

Akkaunt berilmasa, bu cheklov hisobotga yoziladi. Black-box sinov real hujumchiga yaqinroq, lekin bir xil vaqtda ancha kam qamrov beradi.

## Chuqurroq: qamrov va dalil

### ASVS: nimani, WSTG: qanday

WSTG "qanday sinash" ni beradi. "Nima bajarilishi kerak" degan savolga OWASP ASVS javob beradi: talablar V1 dan boshlab bo'limlarga va uch darajaga (L1, L2, L3) ajratilgan. Masalan ASVS 5.0.0 da V6 authentication, V7 session management. Mijoz bilan "L2 authentication va session talablari bo'yicha" deb kelishsangiz, sinov rejasi aniq bo'ladi: talab tanlanadi, unga mos WSTG testi topiladi, natija talab raqami va test ID bilan yoziladi. WSTG testi bo'lmagan talab hujjat yoki kod ko'rib chiqishni talab qilishi mumkin va bu ham rejada ko'rinishi kerak.

### Testning to'rt holati

Hisobot jadvalida har test to'rt holatdan birida bo'ladi:

| Holat | Ma'nosi | Dalil |
|---|---|---|
| Topilma | Zaiflik tasdiqlandi | so'rov, javob, qayta tiklash sharti |
| Topilmadi | Bajarildi, muammo ko'rinmadi | nima sinalgani: akkaunt, endpoint, holatlar |
| Sinalmadi | Vaqt, akkaunt yoki muhit yetmadi | sabab |
| Qamrovda emas | RoE bilan chiqarib tashlangan | kim va qachon kelishgan |

"Topilmadi" "xavfsiz" degani emas. U faqat siz yuborgan so'rovlar doirasida muammo ko'rinmaganini bildiradi. WSTG ning hisobot bo'limi ham qamrov chegarasi va cheklovlarni (sinalmagan joylar, buzuq funksiya, vaqt yoki akkaunt yetishmasligi) alohida yozishni tavsiya qiladi.

### Dalil qanday saqlanadi

Har test uchun kamida: vaqt, akkaunt, so'rov metodi va yo'li, javob statusi va topilmani ko'rsatadigan javob qismi. Token, parol va begona shaxs ma'lumoti dalilda redaksiya qilinadi (38-darsdagi mashq). Dalilni keyin eslab yozish ishlamaydi: proxy tarixi va logbook sinov davomida yuritiladi (7-dars).

### Tartib nega muhim

Toifalar raqami bajarish tartibi emas, lekin ba'zi bog'liqliklar bor. Xaritasiz avtorizatsiyani sinab bo'lmaydi. Lockout testi test akkauntni bloklashi mumkin, shuning uchun WSTG o'zi ham bitta akkaunt bo'lsa uni reja oxiriga qo'yishni maslahat beradi. Holatni o'zgartiradigan testlar (yozish, o'chirish) o'qish testlaridan keyin va alohida test ma'lumotida qilinadi.

### Kim qachon xabardor qilinadi

Reja faqat testlar ro'yxati emas, aloqa qoidalari ham. Kritik topilma (masalan boshqa mijoz ma'lumoti o'qilishi) hisobot kunini kutmaydi: RoE'da kelishilgan kontaktga o'sha kuni, qisqa dalil bilan xabar beriladi. Sinov paytida ilova ishlamay qolsa, sabab siz bo'lmasangiz ham to'xtaysiz va xabar berasiz. Real foydalanuvchi ma'lumotiga duch kelsangiz, uni yuklab olmaysiz: bitta yozuv yetarli dalil, qolganini ko'rmaysiz. Bu qoidalar kelishilmagan bo'lsa, birinchi faol so'rovdan oldin so'raladi.

Yana bir savol: qaysi muhitda sinaladi. Staging xavfsizroq, lekin uning konfiguratsiyasi production'dan farq qilishi mumkin (debug rejimi, boshqa CORS ro'yxati, WAF yo'qligi). Hisobotda muhit yoziladi, chunki "staging'da topilmadi" degan natija production haqida to'liq gapirmaydi.

### Besh kunlik reja namunasi

Qamrov vaqtga sig'ishi kerak. Avtopark uchun besh ish kunlik taqsimot quyidagicha bo'lishi mumkin. Bu standart emas, muzokara uchun boshlang'ich nuqta.

| Kun | Ish | Natija |
|---|---|---|
| 1 | RoE tekshiruvi, akkauntlar ishlashi, passiv yurish va inventar | xarita, rollar, sinov rejasi |
| 2 | ATHZ: obyekt va funksiya darajasi, tenantlar orasida | avtorizatsiya matritsasi |
| 3 | ATHN va SESS | login, token, logout dalillari |
| 4 | INPV, CLNT, APIT, BUSL | tanlangan testlar natijasi |
| 5 | qayta tasdiqlash, dalilni tozalash, hisobot qoralamasi | topilmalar va qamrov jadvali |

Avtorizatsiyaga alohida kun berilgani tasodif emas: u ko'p tenantli API'da eng katta ta'sirli toifa va avtomatik vositalar uni yomon qamraydi. Oxirgi kunni ham rejaga kiritmaslik keng tarqalgan xato: sinov oxirgi soatgacha davom etsa, dalillar tekshirilmay va redaksiyasiz qoladi.

Reja buzilsa (muhit ishlamadi, akkaunt kech berildi), yo'qolgan vaqt va sinalmay qolgan testlar o'sha kuni mijozga aytiladi. Shunda u muddatni uzaytirish yoki qamrovni qisqartirishni o'zi tanlaydi.

### Testdan hisobotgacha

Tasdiqlangan kuzatuv darhol topilma shakliga o'tkaziladi: sarlavha, ta'sirlangan aktiv, WSTG ID, dalil, biznes ta'siri, jiddiylik va tuzatish. Laboratoriyada `lab.web.findings()` aynan shu maydonlarni beradi. Bitta ildiz sababli bir nechta joy chiqsa (masalan beshta endpoint'da tenant filtri yo'q), ularni bitta topilmaga, joylar ro'yxati bilan yozing: mijoz beshta alohida yamoq emas, bitta nazoratni tuzatishi kerak.

WSTG hisobot bo'limi versiya jadvali, scope, cheklovlar, vaqt jadvali va rahbariyat uchun xulosani ham tavsiya qiladi. Ikki auditoriya bor: rahbar "qanday xavf va nima qilish kerak" ni, dasturchi "qaysi so'rov, qaysi shartda va qanday tuzatiladi" ni o'qiydi. Hisobot tuzilishi 88 va 89-darslarda batafsil.

## Misol: reja va birinchi so'rovlar

> **Ta'lim maqsadida.** Web ilovaga sinov so'rovlari yuborish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`lab.web` ikki o'ylab topilgan ilovani modellashtiradi: `www.avtopark.test` va `api.avtopark.test`. Real HTTP yo'q, `request()` oddiy funksiya chaqiruvi. Avval katalogga qaraymiz: har toifada nechta test bor va laboratoriyada nechtasini bajarish mumkin.

```pt run
const lab = pt.lab();
pt.table(lab.web.wstg().map((c: any) => ({
  toifa: c.id, testlar: c.tests.length, labda: c.tests.filter((t: any) => t.lab).length,
})));
```

```text
 toifa     | testlar | labda
-----------+---------+-------
 WSTG-INFO | 10      | 5
 WSTG-CONF | 11      | 2
 WSTG-IDNT | 5       | 2
 WSTG-ATHN | 10      | 2
 WSTG-ATHZ | 4       | 3
 WSTG-SESS | 9       | 4
 WSTG-INPV | 19      | 2
 WSTG-ERRH | 2       | 1
 WSTG-CRYP | 4       | 0
 WSTG-BUSL | 9       | 2
 WSTG-CLNT | 13      | 1
 WSTG-APIT | 1       | 1
```

`labda` ustuni halol chegarani ko'rsatadi: model WSTG ning faqat bir qismini bajaradi. Real engagement'da ham xuddi shunday jadval tuzasiz, faqat ustun "labda" emas, "rejada" bo'ladi va har nol uchun sabab yoziladi.

Endi passiv bosqichdan uchta so'rov: sayt, sessiyasiz API va scope'dan tashqaridagi holat sahifasi.

```pt run
const lab = pt.lab();
const home = lab.web.request({ url: "https://www.avtopark.test/" });
console.log(home.status, home.headers.server, home.headers["strict-transport-security"]);
const me = lab.web.request({ url: "/api/v1/me" });
console.log(me.status, me.headers["www-authenticate"]);
try {
  lab.web.request({ url: "https://status.avtopark.test/" });
} catch (e) {
  console.log(String((e as Error).message).slice(0, 60) + "...");
}
pt.table(lab.eng.events({ source: "web" }).map((e: any) => ({
  vaqt: e.time.slice(11), host: e.host, path: e.data.path, status: e.data.status, user: e.data.user ?? "-",
})));
```

```text
200 nginx/1.24.0 (Ubuntu) max-age=31536000
401 Bearer realm="avtopark"
RAD ETILDI (web https://status.avtopark.test/): status.avtop...
 vaqt  | host              | path       | status | user
-------+-------------------+------------+--------+------
 09:00 | www.avtopark.test | /          | 200    | -
 09:00 | api.avtopark.test | /api/v1/me | 401    | -
```

Birinchi javob server header'i orqali mahsulot va versiyani aytadi (`WSTG-INFO-02`), lekin versiya banneri zaiflik isboti emas (22 va 35-darslar). Ikkinchi javob to'g'ri nazorat: sessiyasiz so'rovga `401` va `WWW-Authenticate` qaytadi (RFC 9110 `401` javobida bu header'ni majburiy qiladi). Uchinchi so'rov umuman yuborilmadi: engagement uni rad etdi va log'da faqat ikki qator bor.

Jadval himoyachi ko'radigan narsa: vaqt, host, yo'l, status va akkaunt. Mijoz SOC'i shu yozuvlarni sizning manzilingiz va sinov oynasi bilan solishtiradi. Kelishilmagan vaqtda paydo bo'lgan xuddi shu qatorlar insident sifatida tekshiriladi.

### Mashq: holatni halol belgilash

Funksiya har test uchun to'rt holatdan birini qaytarsin. Starter bajarilmagan testni ham "topilmadi" deb ko'rsatadi.

```pt run
type Plan = { excluded: string[]; executed: string[]; findings: string[] };

function status(id: string, plan: Plan): string {
  // TODO: "sinalmadi" va "qamrovda emas" holatlarini ajrating
  return plan.findings.includes(id) ? "topilma" : "topilmadi";
}

const plan: Plan = { excluded: ["WSTG-CRYP-02"], executed: ["WSTG-ATHZ-04", "WSTG-SESS-06"], findings: ["WSTG-ATHZ-04"] };
for (const id of ["WSTG-ATHZ-04", "WSTG-SESS-06", "WSTG-BUSL-06", "WSTG-CRYP-02"]) console.log(id, status(id, plan));
```

```pt test
const p = { excluded: ["WSTG-CONF-11"], executed: ["WSTG-SESS-02", "WSTG-ATHN-03"], findings: ["WSTG-SESS-02"] };
check("topilma", () => status("WSTG-SESS-02", p) === "topilma");
check("bajarilgan, muammo ko'rinmadi", () => status("WSTG-ATHN-03", p) === "topilmadi");
check("bajarilmagan test sinalmadi", () => status("WSTG-INPV-05", p) === "sinalmadi");
check("chiqarib tashlangan test", () => status("WSTG-CONF-11", p) === "qamrovda emas");
check("bo'sh rejada hammasi sinalmadi", () => status("WSTG-ATHZ-04", { excluded: [], executed: [], findings: [] }) === "sinalmadi");
```

## Qachon qo'llamaslik kerak

**WSTG ni to'liq checklist sifatida ko'r-ko'rona bajarish.** Ilovada XML, LDAP yoki fayl yuklash bo'lmasa, tegishli testlar "qo'llanmaydi" deb sabab bilan yoziladi. Besh kunlik engagement'da barcha testlarni yuzaki "o'tkazish" dan ko'ra xavfi yuqori toifalarni chuqur sinash foydaliroq. Tartibni 36-darsdagi kabi biznes ta'siri belgilaydi.

**WSTG ID'lari sifat kafolati emas.** Jadvalda hamma qator yashil bo'lishi testlar yaxshi bajarilganini anglatmaydi. Bitta akkaunt bilan "bajarilgan" avtorizatsiya testi hech narsani isbotlamaydi.

**Production'da ko'r-ko'rona faol sinov.** Yozuvchi testlar real buyurtma yoki hisob yaratishi, skaner esa xizmatni sekinlashtirishi mumkin. Bunday oqibat 278-4 va 278-5-moddalar doirasiga ham tegishi mumkin (kurs talqini, 2-dars). Muhit va tezlik RoE'da kelishiladi.

**Scope ko'rinishga qarab kengaytirilmaydi.** Ilova chaqiradigan to'lov provayderi, xarita xizmati yoki SaaS holat sahifasi mijoznikiga o'xshasa ham, uning egasi boshqa.

## Himoyachi nuqtai nazaridan

Sinov mijoz uchun aniqlashni tekshirish imkoniyati ham. Access log'da ko'ring: bitta manbadan qisqa vaqtda ko'p turli yo'l, ketma-ket `401`, `403`, `404`, odatda chaqirilmaydigan yo'llar. Bular topilgan signalmi yoki log yig'ilmayaptimi, hisobotda yozing. Avtopark modelida har so'rov `web` manbasiga `id`, `path`, `status` va `user` bilan tushadi; real tizimda bunga request ID, tenant va rad etish sababi qo'shilsa tergov osonlashadi (AppSec 81-dars).

Mijoz jamoasi uchun tavsiya: WSTG ID'larini ish trekeriga yozing, har tuzatishga regression test qo'shing va keyingi sinov rejasini shu jadvaldan boshlang. Retest hisobotida "tuzatildi" faqat o'sha so'rov qayta yuborilib tekshirilganda yoziladi (93-dars).

## Xulosa

- WSTG v4.2 o'n ikki toifa va raqamlangan testlar beradi; hisobotda versiyani yozing.
- Passiv bosqich ilovani tushunish uchun, faol bosqich testlar uchun; ikkalasi ham ruxsat talab qiladi.
- Har test to'rt holatdan birida: topilma, topilmadi, sinalmadi, qamrovda emas.
- Gray-box'da har rol va kamida ikki tenant akkaunti so'raladi.
- ASVS talabni, WSTG tekshirish usulini beradi.
- Har so'rov access log'da iz qoldiradi va sinov oynasi bilan solishtiriladi.
