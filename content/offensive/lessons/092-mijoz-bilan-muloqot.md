---
n: 92
slug: mijoz-bilan-muloqot
title: "Mijoz bilan muloqot: kick-off, kritik topilma va debrief"
summary: "Engagement davomidagi muloqot reja sifatida: kick-off'da nima kelishiladi, favqulodda aloqa ro'yxati, kunlik status, kritik topilmani darhol va sirsiz xabar qilish, testni to'xtatish holatlari, mijozning \"bu sizmidingiz\" savoliga logbook bilan javob berish va yakuniy debrief. Laboratoriyada RoE'dagi aloqa rejasini tekshirish, parolsiz Redis topilmasi bo'yicha xabar tayyorlash va eskalatsiya qoidasi mashqi."
duration: 50
sources:
  - id: ptes-pre
    note: "Establish Lines of Communication bo'limi: favqulodda aloqa ro'yxati, incident reporting jarayoni, status report chastotasi, shifrlangan aloqa; Rules of Engagement ichidagi kunlik status uchrashuvlari (rejalar, progress, muammolar)"
  - id: nist-800-115
    note: "7.3-bo'lim: kritik zaiflik haqida ROE'dagi shaxsni darhol xabardor qilish; baholashni bajarish bo'limi: begona hujumchi izi topilsa darhol xabar va shu tizimlarda ishni to'xtatish; B ilovadagi ROE namunasi: aloqa strategiyasi va hodisa tartibi"
  - id: ptes-reporting
    note: "Hisobotning ikki auditoriyasi (executive summary va texnik qism): debrief ham shu ikki auditoriyaga mos tuziladi"
quiz:
  - q: "Sinovning ikkinchi kuni ichki Redis serveri parolsiz ochiq ekanini topdingiz. Yakuniy hisobot bir haftadan keyin topshiriladi. To'g'ri yo'l qaysi?"
    options:
      - "Yakuniy hisobotga yozib qo'yish: hamma topilma bir vaqtda, to'liq holda berilishi kerak"
      - "RoE'dagi aloqa shaxsiga shu kuniyoq kelishilgan shifrlangan kanalda sirsiz qisqa xabar berish"
      - "Xavfni darhol yopish uchun Redis'ga o'zingiz parol qo'yib, keyin mijozga xabar qilish"
      - "Ta'sirni isbotlash uchun keshdagi ma'lumotni ko'chirib olib, keyin mijozga qo'ng'iroq qilish"
    answer: 1
    explain: "NIST SP 800-115 kritik zaiflik haqida ROE'dagi shaxsni darhol xabardor qilishni talab qiladi. Parol qo'yish mijoz tizimini o'zgartirish (ruxsatsiz bo'lsa 278-4 doirasi) va xizmatni uzishi mumkin. Ma'lumot ko'chirish esa keraksiz va xavfli."
  - q: "Test davomida serverda sizga tegishli bo'lmagan hujumchi izi (noma'lum akkaunt, begona jarayon) ko'rindi. Nima qilasiz?"
    options:
      - "Izni o'zingiz o'rganib, hujumchi qayerdan kirganini aniqlab, hisobotga qo'shasiz"
      - "Begona akkaunt va jarayonni o'chirib tashlab, testni rejadagidek davom ettirasiz"
      - "Status yig'ilishini kutib, u yerda topilgan izni boshqa yangiliklar qatorida aytasiz"
      - "Shu tizimlarda sinovni to'xtatib, kelishilgan shaxsga shu zahoti darhol xabar berasiz"
    answer: 3
    explain: "NIST SP 800-115: hujumchi borligi aniqlansa darhol tegishli shaxsga xabar beriladi va hodisaga aloqador tizimlarda sinov to'xtatiladi. O'zingiz tergov qilish yoki o'chirish dalilni buzadi, kutish esa zararni oshiradi."
  - q: "Mijoz SOC'i qo'ng'iroq qiladi: \"cache01'ga so'rov sizdan keldimi?\" Javob nimaga tayanishi kerak?"
    options:
      - "Logbook'dagi vaqt, manba manzili, nishon va amalga"
      - "Xotirangizga: odatda qaysi serverlarni tekshirganingizni bilasiz"
      - "Skaner ishlab chiqaruvchisining hujjatiga"
      - "\"Ha, hammasi biz\" degan umumiy javobga, tez bo'lsin"
    answer: 0
    explain: "Deconfliction aniq faktlar bilan qilinadi: vaqt, manba, nishon. Umumiy \"ha\" haqiqiy hujumni ham sinov deb yopib qo'yishi mumkin."
  - q: "Kick-off'da aloqa ro'yxati uchun PTES tavsiya qilgan narsa qaysi?"
    options:
      - "Bosh direktorning ish emaili, barcha shoshilinch xabarlar avval unga yuborilishi uchun"
      - "IT help desk'ning bitta umumiy raqami, u tunda va dam olish kunlari ishlamasa ham"
      - "Har ishtirokchining ismi, lavozimi, ikki tezkor aloqa usuli va xavfsiz fayl yo'li"
      - "Aloqa ma'lumoti kick-off'da emas, yakuniy hisobot bilan birga yig'ib olinadi"
    answer: 2
    explain: "PTES favqulodda aloqa ro'yxatida to'liq ism, lavozim va mas'uliyat, 24/7 ikki aloqa usuli va xavfsiz katta hajm uzatish usulini sanaydi. Help desk faqat 24/7 ishlasa aloqa o'rnini bosadi."
  - q: "Debrief'da texnik jamoa bitta topilmani \"bu bizda xatar emas\" deb rad etadi. Eng to'g'ri javob qaysi?"
    options:
      - "Kelishuvga erishish uchun topilma jiddiyligini hech kimga aytmasdan bir pog'ona pasaytirish"
      - "Munosabat buzilmasligi uchun bahslashmasdan yig'ilishni tugatib, mavzuni yopib qo'yish"
      - "Texnik jamoa tizimni yaxshiroq bilgani uchun topilmani hisobotdan olib tashlash"
      - "Dalilni ko'rsatib, yangi fakt bo'lsa qayta baholash, bo'lmasa yozma qaror so'rash"
    answer: 3
    explain: "Baho faktga tayanadi: kompensatsion nazorat ko'rsatilsa va tekshirilsa, baho o'zgarishi mumkin. Aks holda mijoz riskni qabul qilishi mumkin, lekin u yozma bo'ladi (90-dars)."
task:
  title: "Xabar berish kanalini tanlash"
  prompt: |
    `notify(f)` funksiyasini yozing. U test davomidagi kuzatuvni oladi va qaysi tartibda xabar berilishini qaytaradi. Qoidalar **shu tartibda** tekshiriladi:

    1. `intruderSigns` (begona hujumchi izi) yoki `serviceDisrupted` (xizmat buzildi) true bo'lsa: `"toxtat-va-xabar"`.
    2. `severity` `"critical"` bo'lsa, yoki `"high"` va `criticalAsset` true bo'lsa: `"darhol"`.
    3. `exposedData` (sir yoki shaxsga doir ma'lumot ochiq) true bo'lsa: `"darhol"`.
    4. `severity` `"high"` yoki `"medium"` bo'lsa: `"kunlik-status"`.
    5. Aks holda: `"hisobot"`.

    Bu tartib kursning o'quv rejasi: real engagement'da chegaralar RoE'da kelishiladi.
  lang: ts
  starter: |
    type Obs = {
      severity: "critical" | "high" | "medium" | "low" | "info";
      criticalAsset?: boolean;
      exposedData?: boolean;
      intruderSigns?: boolean;
      serviceDisrupted?: boolean;
    };

    function notify(f: Obs): string {
      // TODO: to'xtatish holatlari va ma'lumot ochilishi hisobga olinmagan
      if (f.severity === "critical") return "darhol";
      return "hisobot";
    }

    console.log(notify({ severity: "critical" }));
    console.log(notify({ severity: "low", intruderSigns: true }));
  solution: |
    type Obs = {
      severity: "critical" | "high" | "medium" | "low" | "info";
      criticalAsset?: boolean;
      exposedData?: boolean;
      intruderSigns?: boolean;
      serviceDisrupted?: boolean;
    };

    function notify(f: Obs): string {
      if (f.intruderSigns || f.serviceDisrupted) return "toxtat-va-xabar";
      if (f.severity === "critical" || (f.severity === "high" && f.criticalAsset)) return "darhol";
      if (f.exposedData) return "darhol";
      if (f.severity === "high" || f.severity === "medium") return "kunlik-status";
      return "hisobot";
    }

    console.log(notify({ severity: "critical" }));
    console.log(notify({ severity: "low", intruderSigns: true }));
  solutionNotes: |
    - To'xtatish holatlari jiddiylikdan oldin: past darajali kuzatuv ham hujumchi izi bo'lsa kutib turmaydi.
    - Jiddiylik yolg'iz mezon emas: aktivning ahamiyati va ochilgan ma'lumot xabar tezligini oshiradi.
    - `high` oddiy aktivda kunlik status'ga tushadi: hamma narsani "darhol" qilish mijozni signalga o'rganib qolishga olib keladi.
    - Chegaralar standart emas, RoE'da kelishiladigan qoida.
  checklist:
    - "intruderSigns va serviceDisrupted har qanday jiddiylikdan ustun"
    - "high faqat kritik aktivda darhol bo'ladi"
    - "exposedData past jiddiylikda ham darhol xabarni beradi"
    - "medium kunlik status'ga, low va info hisobotga tushadi"
---

## Muammo

Sinovning uchinchi kuni. Siz ichki tarmoqda kesh serveri parolsiz javob berayotganini ko'rdingiz va uni hisobot uchun yozib qo'ydingiz. Ikki kundan keyin mijozning IT administratori jahl bilan qo'ng'iroq qiladi: "Nega bu haqda jim edingiz? Kecha shu serverga begona so'rovlar kelgan." Ikkinchi holat: kechki soat o'n birda SOC navbatchisi g'ayrioddiy ulanishlarni ko'radi, hujum deb o'ylab serverni tarmoqdan uzadi, chunki sinov oynasi haqida unga hech kim aytmagan. Uchinchi holat: yakuniy yig'ilishda direktor slaydlarni tinglab, "xo'sh, biz xavfsizmizmi?" deb so'raydi, siz esa o'n beshta CVE nomini aytasiz.

Uchala holatda ham texnik ish to'g'ri bajarilgan bo'lishi mumkin. Muammo muloqotda: kim, qachon, nimani, qaysi kanal orqali aytadi. Pentest natijasi mijozga faqat xabar va hisobot orqali yetadi. Xabar kechiksa, noto'g'ri odamga borsa yoki sirni ochiq matnda olib yursa, sinovning o'zi yangi risk yaratadi.

## Asosiy g'oya

Muloqot improvizatsiya emas, RoE'ning bir qismi (3-dars). NIST SP 800-115 ning RoE namunasida alohida aloqa strategiyasi bor: umumiy aloqa (chastota, usul, yig'ilishlar) va hodisa tartibi (sinovni to'xtatish mezonlari, sinov tarmoqqa zarar yetkazsa yoki begona hujumchi paydo bo'lsa jamoa nima qiladi). PTES ham xuddi shu narsani pre-engagement bosqichiga qo'yadi: favqulodda aloqa ro'yxati, mijozning hodisaga javob imkoniyatlari, status hisoboti chastotasi va shifrlangan aloqa.

### Kick-off: sinov boshlanishidan oldin

Kick-off yig'ilishi shartnoma imzolangandan keyin, birinchi paketdan oldin o'tadi. Uning natijasi qog'ozda qoladigan aniq javoblar:

| Savol | Kelishiladigan narsa |
|---|---|
| Nimani sinaymiz va nimani sinamaymiz | scope, exclude ro'yxati, uchinchi tomon resurslari |
| Qachon | oyna, taqiqlangan soatlar, rejalashtirilgan o'zgarishlar |
| Kimdan | manba IP'lar, sinov akkauntlari |
| Kim bilan | asosiy va zaxira aloqa shaxsi, tungi raqam |
| Qanday | shifrlangan kanal, kalit almashinuvi, fayl uzatish usuli |
| Qachon to'xtaymiz | to'xtatish mezonlari va qayta boshlashga kim ruxsat beradi |
| Kim xabardor | SOC biladimi yoki faqat kichik guruh (white cell) |

PTES favqulodda ro'yxatdagi har bir kishi uchun ism, lavozim va mas'uliyat, ikki xil 24/7 aloqa usuli va xavfsiz fayl uzatish usulini yig'ishni tavsiya qiladi. Ro'yxat ikki tomonlama: mijoz ham sizga kechasi yetib bora olishi kerak. Bitta odam ta'tilda bo'lsa, butun eskalatsiya to'xtab qolmasligi uchun zaxira shaxs majburiy.

Kick-off'da yana bir narsa aniqlanadi: mijoz nima istaydi. "Audit uchun hisobot" bilan "to'lov tizimimizga kirib bo'ladimi" boshqa ishlar. Maqsad aniq bo'lmasa, debrief'da har tomon o'z savoliga javob kutadi.

### Sinov davomida: status va eskalatsiya

PTES kunlik va imkon qadar qisqa uchrashuvlarni tavsiya qiladi: rejalar, progress va muammolar. Rejalar mijozning katta o'zgarishi yoki avariyasi paytida sinamaslik uchun, progress nima tugaganini bilish uchun, muammolar esa to'siqlarni (ishlamayotgan akkaunt, bloklangan manba manzili) tez yechish uchun. Yechimni muhokama qilish odatda yig'ilishdan tashqarida qoladi.

Status hisoboti ham topilmalar ro'yxati emas. Unda qisqa uch band yetadi: bugun nima sinaldi, nima rejalangan, nima to'sib turibdi. Status kelishilgan chastotada kelishi kerak; uni jim o'tkazib yuborish mijozning ishonchini yo'qotadi.

Ba'zi narsalar statusni kutmaydi. NIST SP 800-115 ikki holatni aniq nomlaydi. Birinchisi: kritik zaiflik, masalan sinov kritik tizimda administrator huquqi olish mumkinligini ko'rsatsa, ROE'da belgilangan shaxs darhol xabardor qilinadi. Ikkinchisi: sinov davomida begona hujumchi izi topilsa, darhol xabar beriladi, aloqador tizimlarda sinov to'xtatiladi va tashkilot o'z javob tartibini boshlaydi.

### Debrief

Yakuniy uchrashuv hisobot qoralamasi topshirilgandan keyin o'tadi. Uni ikki auditoriyaga ajratish foydali (88-darsdagi ikki qism kabi): rahbariyat bilan qisqa sessiya (umumiy holat, biznes ta'siri, tizimli sabab, kerakli qarorlar) va muhandislar bilan texnik sessiya (dalil, qayta tekshirish, tuzatish tartibi). Debrief natijasi ham yoziladi: kim qaysi topilmaning egasi, muddat, qaysi risk qabul qilinadi, retest qachon (93-dars). Bu kursning tavsiyasi; standartlar yig'ilish ssenariysini belgilamaydi.

## Chuqurroq: kritik topilma xabari

### Xabar tarkibi

Darhol xabar mini-hisobot emas. U qabul qiluvchi bir daqiqada harakat qila oladigan qisqa matn:

1. Nima topildi va qaysi aktivda.
2. Qachon va qaysi manzildan kuzatildi (logbook'dan).
3. Nega shoshilinch: mumkin bo'lgan ta'sir, bitta gapda.
4. Darhol qilinadigan vaqtinchalik chora (masalan ulanishni cheklash).
5. Sinovchi nima qildi va nima qilmadi (ma'lumot o'qilmadi, o'zgartirilmadi).
6. Keyingi qadam va aloqa.

Xabarda parol, token, kalit, mijoz yozuvi bo'lmaydi. Dalil kerak bo'lsa, u shifrlangan omborda qoladi va xabarda faqat havola id'si ko'rsatiladi (91-dars). Kanal ham muhim: PTES shifrlashni ixtiyoriy deb hisoblamaydi. Telefon bilan xabar berilsa, keyin yozma tasdiq yuboriladi, chunki og'zaki gap keyinroq tekshirib bo'lmaydi.

Xabarni kim qabul qilganini ham yozing. "Yubordim" bilan "u o'qidi va tasdiqladi" bir narsa emas. Kelishilgan vaqt ichida javob kelmasa, zaxira shaxsga o'tasiz.

Masalan yomon va yaxshi xabarni solishtiring. Yomon: "Kesh serveringiz butunlay ochiq, hammasini o'qib ko'rdim, tezda hal qiling". Unda vaqt va manba yo'q, sinovchining keraksiz ma'lumot o'qigani tan olingan va aniq chora yo'q. Yaxshi: aktiv va port, kuzatilgan vaqt, "parolsiz javob berdi" degan fakt, "ma'lumot o'qilmadi", "portni ilova serverlariga cheklang" va "soat 16:00 da qo'ng'iroq qilaman". Ikkinchi xatni navbatchi administrator sizni tanimasa ham bajara oladi.

Xabarda fakt bilan taxminni ajrating. "Port ochiq va autentifikatsiya so'ramaydi" fakt. "Hujumchi sessiyalarni o'g'irlagan bo'lishi mumkin" taxmin; uni yozsangiz, qaysi log bilan tekshirilishini ham ayting. Aks holda mijoz hodisa sodir bo'lgan deb tushunadi.

### To'xtatish mezonlari

Sinov quyidagi holatlarda to'xtaydi va RoE'da ular oldindan yoziladi:

- xizmat sekinlashdi yoki ishdan chiqdi va buni sinov bilan bog'lash mumkin;
- scope'dan tashqaridagi tizimga tegildi yoki shunday bo'lgani shubha qilindi;
- shaxsga doir ma'lumot kutilmagan hajmda ko'rindi;
- begona hujumchi izi topildi;
- ruxsat beruvchi shaxs to'xtatishni so'radi.

Xato o'zingizdan chiqsa ham (masalan noto'g'ri IP'ga skan), uni darhol ayting. Yashirilgan xato keyin logda chiqadi va butun hisobotga ishonchni yo'qotadi. Izlarni o'chirish yoki yashirish esa mumkin emas.

To'xtagandan keyin qayta boshlash ham tartibli: kim ruxsat berdi, qachon, qaysi cheklov bilan. Buni logbook'ga yozing. To'xtash vaqtida bajarilmay qolgan tekshiruvlar hisobotning cheklovlar qismiga tushadi (88-dars), ya'ni "topilmadi" emas, "sinalmadi" deb.

### Qiyin suhbatlar

Muhandislar topilmani shaxsiy tanqid deb qabul qilishi mumkin. Tilni tizimga qarating: "Aziz xato qilgan" emas, "kesh serverida autentifikatsiya sozlamasi yo'q, standart konfiguratsiyada bu tekshiruv qamrab olinmagan". "Xavfsizmizmi?" savoliga "ha" yoki "yo'q" demang: sinov belgilangan scope va vaqtdagi holatni ko'rsatadi. Javobni shunday tuzing: nima tekshirildi, eng og'ir uch xavf nima, ularni yopish uchun qaysi qaror kerak, nima tekshirilmadi.

## Misol: kick-off rejasi va kritik topilma

> **Ta'lim maqsadida.** Kesh serveriga port skani va zaiflik tekshiruvi faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Aloqa rejasini kick-off'da tekshirish

Avval RoE'ni va unga bog'langan aloqa ro'yxatini ko'ramiz. Funksiya ro'yxatdagi bo'shliqlarni topadi: zaxira shaxs, tungi aloqa, shifrlangan kanal, to'xtatish mezonlari.

```pt run
const lab = pt.lab({ engagement: {
  client: "Avtopark MChJ", tester: "Siz",
  scope: { include: ["*.avtopark.test", "10.20.0.0/16"] },
  contacts: [{ role: "Texnik aloqa", name: "Aziz Karimov", phone: "+998 00 000 00 01" }],
} });
lab.eng.roe();
const plan = { secureChannel: "PGP email", stopRules: [] as string[], statusAt: "17:30" };
const gaps: string[] = [];
if (lab.eng.contacts.length < 2) gaps.push("zaxira aloqa shaxsi yo'q");
if (!plan.secureChannel) gaps.push("shifrlangan kanal kelishilmagan");
if (!plan.stopRules.length) gaps.push("to'xtatish mezonlari yozilmagan");
if (!plan.statusAt) gaps.push("status vaqti yo'q");
console.log("Kick-off bo'shliqlari: " + (gaps.join("; ") || "-"));
```

```text
Mijoz:      Avtopark MChJ
Tester:     Siz
Scope:      *.avtopark.test, 10.20.0.0/16
Exclude:    -
Oyna:       2026-03-02 09:00 - 2026-03-06 18:00
Amallar:    osint, dns, discovery, scan, web, auth, ad, cloud, host
Tezlik:     cheklanmagan
Aloqa:      Texnik aloqa: Aziz Karimov, +998 00 000 00 01
Kick-off bo'shliqlari: zaxira aloqa shaxsi yo'q; to'xtatish mezonlari yozilmagan
```

Ikki bo'shliq chiqdi. Aziz Karimov javob bermasa, xabar kimga boradi? To'xtatish mezonlari yo'q bo'lsa, xizmat sekinlashganda sinovni kim to'xtatadi? Ikkalasi ham birinchi paketdan oldin yopiladi. Telefon raqami laboratoriyada ataylab o'ylab topilgan.

### Kritik topilma va "bu sizmidingiz"

Ikkinchi kuni ichki pozitsiyadan kesh serverini tekshiramiz. Topilma chiqqanda xabar matnini tuzamiz va redaksiya funksiyasidan o'tkazamiz. Keyin SOC savoliga javob uchun logbook va himoyachi telemetriyasini ko'ramiz.

```pt run
const lab = pt.lab();
lab.eng.at("2026-03-03 10:15");
lab.net.from("corp").scan(["cache01.srv.avtopark.test"], { ports: [6379] });
const va = lab.vuln.scan(["cache01.srv.avtopark.test"], { from: "corp" });
const f = va.findings[0];
const msg = [
  `SHOSHILINCH: ${f.title} (${f.id})`,
  `Kuzatildi: ${lab.eng.time}, ichki sinov pozitsiyasidan`,
  "Ta'sir: ichki tarmoqdagi istalgan host keshni o'qishi va o'zgartirishi mumkin",
  "Vaqtinchalik chora: 6379 portni faqat ilova serverlariga cheklang",
  "Sinovchi: keshdagi ma'lumot o'qilmadi va o'zgartirilmadi",
].join("\n");
console.log(pt.report.redact(msg));
console.log("jiddiylik: " + f.severity);
lab.eng.printLog();
for (const e of lab.eng.events({ source: "fw" }).slice(0, 2))
  console.log(`${e.time} fw ${e.kind}: ${e.src} -> ${e.dst}`);
```

```text
SHOSHILINCH: Redis autentifikatsiyasiz ochiq (MISCONF-REDIS-NOAUTH@cache01:6379)
Kuzatildi: 2026-03-03 10:15, ichki sinov pozitsiyasidan
Ta'sir: ichki tarmoqdagi istalgan host keshni o'qishi va o'zgartirishi mumkin
Vaqtinchalik chora: 6379 portni faqat ilova serverlariga cheklang
Sinovchi: keshdagi ma'lumot o'qilmadi va o'zgartirilmadi
jiddiylik: high
 vaqt             | amal | nishon                    | natija | izoh
------------------+------+---------------------------+--------+-----------------------------------------------
 2026-03-03 10:15 | scan | cache01.srv.avtopark.test | ok     | lab.net (corp: 10.20.10.200) syn skan, 1 port
 2026-03-03 10:15 | scan | cache01.srv.avtopark.test | ok     | zaiflik skani
2026-03-03 10:15 fw conn: 10.20.10.200 -> 10.20.20.31
2026-03-03 10:15 fw flow-summary: 10.20.10.200 -> 10.20.20.31
```

Skaner bu topilmani `high` deb baholadi. Lekin kesh serveri sessiya va telemetriya ma'lumotini ushlab turishi mumkin, shuning uchun uni kritik aktiv deb kelishgan bo'lsangiz, darhol xabar qilinadi. Jiddiylik yorlig'i yolg'iz mezon emas. Matnda parol ham, kesh mazmuni ham yo'q. "Ta'sir" gapi bu yerda kutilayotgan oqibat: real sinovda uni faqat kuzatgan faktingiz darajasida yozing.

Logbook va firewall yozuvlari bir xil vaqt va manzillarni ko'rsatadi. SOC "10:15 dagi ulanish sizdanmi?" desa, siz manba manzilini va amalni aytasiz. Agar SOC ko'rgan manzil logbook'da bo'lmasa, javob "yo'q" va bu haqiqiy hodisa bo'lishi mumkin (deconfliction, 3-dars).

### Mashq: xabar berish kanali

Kuzatuv qaysi tartibda xabar qilinishini aniqlaydigan funksiyani tugating. Qoidalar tartibi muhim: to'xtatish holatlari, keyin jiddiylik va aktiv, keyin ochilgan ma'lumot, qolgani statusga yoki hisobotga.

```pt run
type Obs = {
  severity: "critical" | "high" | "medium" | "low" | "info";
  criticalAsset?: boolean;
  exposedData?: boolean;
  intruderSigns?: boolean;
  serviceDisrupted?: boolean;
};

function notify(f: Obs): string {
  // TODO: to'xtatish holatlari va ma'lumot ochilishi hisobga olinmagan
  if (f.severity === "critical") return "darhol";
  return "hisobot";
}

console.log(notify({ severity: "critical" }));
console.log(notify({ severity: "low", intruderSigns: true }));
```

```pt test
check("begona hujumchi izi: to'xtash", () => notify({ severity: "info", intruderSigns: true }) === "toxtat-va-xabar");
check("xizmat buzilsa to'xtash", () => notify({ severity: "critical", serviceDisrupted: true }) === "toxtat-va-xabar");
check("kritik aktivdagi high darhol", () => notify({ severity: "high", criticalAsset: true }) === "darhol");
check("oddiy aktivdagi high kunlik statusga", () => notify({ severity: "high" }) === "kunlik-status");
check("ochilgan ma'lumot past darajada ham darhol", () => notify({ severity: "low", exposedData: true }) === "darhol");
check("past daraja hisobotga", () => notify({ severity: "low" }) === "hisobot");
```

## Qachon qo'llamaslik kerak

**Har topilmani darhol yubormang.** Kuniga yigirmata "shoshilinch" xat mijozni signalga o'rgatadi va haqiqatan kritik xabar ko'milib ketadi. Chegarani RoE'da kelishing.

**Red team'da umumiy kanalga yozmang.** SOC sinov haqida bilmasligi kelishilgan bo'lsa, status va xabarlar faqat kichik guruhga boradi. Lekin begona hujumchi izi yoki real zarar bo'lsa, yashirinlik tugaydi.

**Vaqtinchalik chorani o'zingiz bajarmang.** "Men tuzatib qo'ydim" mijoz tizimini o'zgartirish demakdir. Taklif qiling, tizim egasi bajarsin.

**Sinov oynasidan keyingi savollarga eslab qolganingiz bo'yicha javob bermang.** Logbook'da yozuv bo'lmasa, buni ochiq ayting va tekshiring. Taxminiy "ha" haqiqiy hujumni yopib yuborishi mumkin.

**Muloqot ruxsat o'rnini bosmaydi.** Yig'ilishda kimdir "uni ham qarab qo'ying" desa, bu scope o'zgarishi emas. Yozma qo'shimcha kerak (3-dars).

## Himoyachi nuqtai nazaridan

Mijoz tomonida ham reja kerak. Sinov bo'yicha bitta mas'ul shaxs va zaxirasi tayinlansin. SOC (agar sinovdan xabardor bo'lsa) manba manzillarini, oynani va aloqa raqamini olsin. Eng muhimi: manba manzilini allowlist'ga qo'shib, loglarni o'chirib qo'ymang. Allowlist aniqlash imkoniyatini sinashni bekor qiladi; kelishuv bo'lsa, u ham yozma va vaqtli bo'lsin.

Kritik xabar kelganda uni hodisa jarayoni kabi qabul qiling: egasi, vaqtinchalik chora, muddat, tasdiq. Sinov topilmasi bilan bog'liq eski loglarni ham ko'ring: zaiflik sinovdan oldin ishlatilgan bo'lishi mumkin. O'zbekistonda kiberxavfsizlik subyekti uchun hodisa haqida xabar berish majburiyati ham bor (O'RQ-764 ning 16-moddasi, 2-dars), shuning uchun begona iz topilsa, yurist va xavfsizlik rahbari darhol jalb qilinadi.

## Xulosa

- Muloqot RoE'ning qismi: aloqa ro'yxati, zaxira shaxs, shifrlangan kanal va to'xtatish mezonlari kick-off'da yoziladi.
- Kunlik status qisqa: rejalar, progress, muammolar; kritik topilma va begona iz uni kutmaydi.
- Darhol xabar sirsiz, qisqa va tasdiqlanadigan: aktiv, vaqt, ta'sir, vaqtinchalik chora.
- "Bu sizmidingiz" savoliga faqat logbook bilan javob beriladi.
- Debrief rahbariyat va muhandislar uchun alohida tuziladi va egasi, muddati, retest sanasi bilan tugaydi.
- Keyingi darsda tuzatishlarni retest bilan tekshiramiz.
