---
n: 88
slug: hisobot-tuzilishi
title: "Hisobot tuzilishi: executive summary va texnik qism"
summary: "Pentest hisobotining ikki o'quvchisi va ikki qismi: executive summary rahbar qarori uchun, texnik qism tuzatuvchi muhandis uchun. PTES, WSTG v4.2 va NIST SP 800-115 bo'yicha bo'limlar, scope va cheklovlar, tizimli sabab, ilovalar va hisobotni himoyalash. Laboratoriyada topilmalardan `pt.report.build` bilan qoralama yig'ish, logbook ilovasi va sabab bo'yicha guruhlaydigan xulosa mashqi."
duration: 60
sources:
  - id: ptes-reporting
    note: "Ikki asosiy bo'lim: Executive Summary (background, overall posture, risk profile, general findings, recommendations, roadmap) va Technical Report; tizimli va alomat darajasidagi muammo farqi"
  - id: nist-800-115
    note: "8.1 tavsiyalar va ildiz sabab; 8.2 hisobot: bir nechta auditoriya uchun bir nechta format, ichki hisobotda metodologiya, natija, tahlil va POA&M; 7-bob: false positive va sabab tahlili"
  - id: wstg-reporting
    note: "Version control, jamoa, scope, cheklovlar, timeline, disclaimer, executive summary, findings jadvali va tafsilotlari, ilovalar; hisobotni shifrlash maslahati"
quiz:
  - q: "Bosh direktor hisobotni ochib, birinchi sahifada `TCP 8443`, CVE raqamlari va HTTP sarlavhalarini ko'rdi va hech qanday qaror qabul qilmadi. Xato nimada?"
    options:
      - "Texnik tafsilot yetishmagan: har bir topilmaga ko'proq log va so'rov qo'shish kerak edi"
      - "Executive summary texnik tilda yozilgan: unda biznes ta'siri va kerakli qarorlar yo'q"
      - "Format xato tanlangan: hisobot PDF emas, saralanadigan jadval bo'lishi kerak edi"
      - "Auditoriya xato: rahbarga hisobot berilmaydi, u IT bo'limiga topshirilishi kerak edi"
    answer: 1
    explain: "PTES va WSTG executive summary'ni rahbariyat uchun biznes tilida yozishni, texnik tafsilotni texnik qismga qo'yishni nazarda tutadi. Log qo'shish muammoni kuchaytiradi, rahbarni hisobotdan chiqarish esa qarorni egasiz qoldiradi."
  - q: "Uch serverda ham eski paket, ikkitasida standart parol topildi. Hisobotning umumiy holat qismida nima yozish eng foydali?"
    options:
      - "Beshta topilmani har bir server bo'yicha yana bir marta batafsil sanab chiqish"
      - "Eng yuqori CVSS ballini ko'rsatib, uni butun tarmoqning umumiy bahosi deb berish"
      - "Tizimli sabab: patch va boshlang'ich sozlash jarayoni yo'q, aynan jarayon o'zgarishi kerak"
      - "Aybdor administratorlarning ismlari va har birining yo'l qo'ygan xatolari ro'yxati"
    answer: 2
    explain: "PTES tizimli muammoni (patch boshqaruvi yo'qligi) alomatdan (bitta tizimda bitta yamoq yo'qligi) ajratadi. NIST SP 800-115 ham ildiz sababni aniqlashni muhim deb biladi. Ayblash hisobot vazifasi emas."
  - q: "Vaqt yetmagani uchun ichki tarmoqning bir segmenti sinalmadi. Hisobotda nima qilinadi?"
    options:
      - "Cheklovlar bo'limida sinalmagan segment va uning sababi aniq yoziladi"
      - "Segmentdan topilma chiqmagani uchun u haqda hech narsa yozilmaydi"
      - "Segment scope hujjatidan orqaga sana bilan olib tashlab qo'yiladi"
      - "Segment qolganlariga o'xshagani uchun xavfsiz deb belgilanadi"
    answer: 0
    explain: "WSTG cheklovlarga sinalmagan joylar, buzuq funksiyalar, vaqt va kirish yetishmasligini kiritadi. Yozilmasa o'quvchi segment tekshirilgan va toza deb o'ylaydi. Scope'ni orqaga o'zgartirish soxtalashtirish."
  - q: "Mijoz \"hisobotni barcha xodimlarga pochta bilan yuboring\" dedi. Pentesterning to'g'ri javobi qaysi?"
    options:
      - "Rozi bo'lish: shaffoflik muhim, hamma xodim to'liq hisobotni o'qib xulosa chiqarsin"
      - "Hisobotni ochiq havolaga joylab, havolani barcha xodimlarga pochta orqali tarqatish"
      - "Hisobotni umuman topshirmasdan, natijalarni og'zaki yig'ilishda aytib berish bilan cheklanish"
      - "Texnik qismni keraklilarga shifrlab berish, boshqalarga alohida qisqa xulosa tayyorlash"
    answer: 3
    explain: "Hisobot tizimga kirish xaritasi. WSTG uni himoyalash va shifrlashni maslahat beradi, NIST SP 800-115 turli auditoriya uchun turli format kerak bo'lishi mumkinligini aytadi."
  - q: "`pt.report.build` avtomatik yozgan summary \"Baholashda 4 ta topilma aniqlandi\" deydi. Nega buni yakuniy matn deb bo'lmaydi?"
    options:
      - "Chunki avtomatik yig'ilgan matndagi topilmalar soni deyarli har doim noto'g'ri chiqadi"
      - "Chunki u sanoqni biladi, biznes ta'siri, sabab va ustuvor qarorni esa mutlaqo bilmaydi"
      - "Chunki summary hisobot boshida emas, texnik topilmalardan keyin oxirida turishi kerak"
      - "Chunki executive summary xalqaro talab bo'yicha faqat ingliz tilida yozilishi shart"
    answer: 1
    explain: "Son to'g'ri bo'lishi mumkin, lekin rahbar uchun savol boshqa: biznesga nima xavf, nega yuz berdi va nima qilish kerak. Buni mijoz kontekstini bilgan odam yozadi."
  - q: "Qaysi bo'lim retestdan keyingi hisobotda WSTG tavsiyasiga mos?"
    options:
      - "Oldingi topilmalarni o'chirib, hisobotni hozirgi holat bo'yicha noldan yozish"
      - "Faqat yangi topilmalarni berib, oldingilarining holati haqida to'xtalmaslik"
      - "Oldingi topilmalar, ularning holati va joriy test bilan o'zaro havolalar"
      - "Oldingi ro'yxat o'rniga \"hammasi tuzatildi\" degan bitta umumiy jumla yozish"
    answer: 2
    explain: "WSTG retest bo'lsa oldingi topilmalar, ularning holati va joriy test bilan bog'lanishini alohida kichik bo'limda berishni taklif qiladi (93-darsda batafsil)."
task:
  title: "Executive summary uchun faktlar"
  prompt: |
    `facts(findings)` funksiyasini yozing. Kirish: `{ id, severity, cause }` yozuvlari (`severity`: critical, high, medium, low; `cause` - ildiz sabab nomi). Natija:

    - `total` - topilmalar soni;
    - `urgent` - `critical` va `high` topilmalar id'lari, avval critical, keyin high, har guruhda id bo'yicha;
    - `systemic` - **kamida ikki** topilmada uchragan sabablar, soni ko'p bo'lgani oldin, teng bo'lsa alifbo bo'yicha.

    Starter high'larni tashlab yuboradi va har sababni tizimli deb hisoblaydi.
  lang: ts
  starter: |
    type F = { id: string; severity: "critical" | "high" | "medium" | "low"; cause: string };

    function facts(findings: F[]) {
      // TODO: urgent ikki darajani tartib bilan, systemic esa faqat takrorlangan sabablar
      return {
        total: findings.length,
        urgent: findings.filter((f) => f.severity === "critical").map((f) => f.id),
        systemic: [...new Set(findings.map((f) => f.cause))],
      };
    }

    console.log(facts([
      { id: "F-3", severity: "high", cause: "patch" },
      { id: "F-1", severity: "critical", cause: "patch" },
      { id: "F-2", severity: "low", cause: "sozlash" },
    ]));
  solution: |
    type F = { id: string; severity: "critical" | "high" | "medium" | "low"; cause: string };

    function facts(findings: F[]) {
      const rank = { critical: 0, high: 1, medium: 2, low: 3 };
      const urgent = findings
        .filter((f) => rank[f.severity] <= 1)
        .sort((a, b) => rank[a.severity] - rank[b.severity] || a.id.localeCompare(b.id))
        .map((f) => f.id);
      const count = new Map<string, number>();
      for (const f of findings) count.set(f.cause, (count.get(f.cause) ?? 0) + 1);
      const systemic = [...count]
        .filter(([, n]) => n >= 2)
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([cause]) => cause);
      return { total: findings.length, urgent, systemic };
    }

    console.log(facts([
      { id: "F-3", severity: "high", cause: "patch" },
      { id: "F-1", severity: "critical", cause: "patch" },
      { id: "F-2", severity: "low", cause: "sozlash" },
    ]));
  solutionNotes: |
    - Daraja tartibi satr bo'yicha emas, `rank` jadvali bilan beriladi: alifbo bo'yicha "critical" va "high" tartibi tasodifan to'g'ri chiqadi, qolganlari esa yo'q.
    - Bitta topilmadagi sabab alomat bo'lishi mumkin; takrorlangani jarayon muammosiga ishora qiladi. Chegara (2) kurs qoidasi, standart emas.
    - `filter` yangi massiv qaytaradi, shuning uchun `sort` kirish ma'lumotini o'zgartirmaydi.
    - Bu funksiya matn yozmaydi: faqat xulosa yozuvchi odam tayanadigan sonlarni beradi.
  checklist:
    - "urgent ichida critical va high, shu tartibda"
    - "bitta marta uchragan sabab systemic emas"
    - "systemic soni bo'yicha kamayish tartibida"
    - "bo'sh ro'yxatda total 0 va ikkala massiv bo'sh"
---

## Muammo

Engagement tugadi. Sizda logbook, skan natijalari, tasdiqlash yozuvlari va yigirmaga yaqin qoralama topilma bor. Avtopark'ning bosh direktori bitta savol beradi: "Biz xavf ostidamizmi va nima qilishimiz kerak?" Infratuzilma muhandisi boshqa savol beradi: "Qaysi serverda, aniq nimani o'zgartiraman va tuzalganini qanday bilaman?" Auditor uchinchi savolni beradi: "Nima sinaldi, nima sinalmadi va qachon?"

Tajribasiz pentester uchalasiga bitta hujjat beradi: skaner chiqishi, ustiga muqova. Direktor birinchi sahifada port raqamlarini ko'rib yopadi. Muhandis bir xil zaiflikni o'n joyda topadi va qaysi biri birinchi ekanini bilmaydi. Auditor sinalmagan segment haqida hech narsa topmaydi va uni toza deb hisoblaydi. Sinov sifatli bo'lgan bo'lishi mumkin, lekin natija yetib bormadi. OWASP WSTG buni ochiq aytadi: mijoz topilmalarni tushunmasa, texnik ish sifati ahamiyatsiz bo'lib qoladi.

## Asosiy g'oya

### Bitta engagement, turli o'quvchilar

Hisobot o'quvchiga qarab tuziladi. PTES uni ikki asosiy bo'limga ajratadi: **executive summary** va **technical report**. NIST SP 800-115 ham hisobot bir nechta auditoriyaga mo'ljallanishi mumkinligini va bir nechta format talab qilinishi mumkinligini aytadi.

| Qism | O'quvchi | Javob beradigan savol | Til |
|---|---|---|---|
| Executive summary | rahbariyat, xavfsizlik dasturi egasi | Holat qanday, biznesga nima xavf, qanday qaror kerak? | biznes tili |
| Texnik qism | tuzatuvchi muhandislar | Nima topildi, qanday tekshiriladi, qanday tuzatiladi? | aniq texnik |
| Ilovalar | tekshiruvchi, keyingi tester | Qanday sinalgan, qanday dalil bilan? | jadval va log |

Executive summary texnik qismning qisqartmasi emas. U boshqa savolga javob beradi, shuning uchun alohida yoziladi va odatda hammasi tugagach, oxirida yoziladi: xulosa chiqarish uchun butun manzara kerak.

### Executive summary ichida nima bor

PTES executive summary uchun quyidagi mazmunni sanaydi (hammasi majburiy emas, engagement hajmiga qarab):

- **Background:** test nima uchun o'tkazildi, maqsad nima edi; maqsad yo'lda o'zgargan bo'lsa, o'zgarish qayd etiladi.
- **Overall posture:** umumiy holat haqida so'z bilan baho va maqsadga erishilgani.
- **Risk profile:** umumiy risk darajasi va u qanday o'lchov bilan olingani.
- **General findings:** topilmalarning statistik ko'rinishi va sabablari.
- **Recommendation summary:** nima qilinishi kerakligi va taxminiy mehnat hajmi.
- **Strategic roadmap:** biznes maqsadlariga bog'langan ustuvor reja.

WSTG v4.2 shu g'oyani boshqacha aytadi: maqsad, sinovning biznes sababi, topilmalar biznes kontekstida va strategik tavsiyalar; texnik tafsilot bu yerga qo'yilmaydi.

Muhim farq PTES'da: **tizimli muammo** va **alomat**. "Bitta serverda bitta yamoq yo'q" - alomat. "Yamoqlarni o'rnatish jarayonining egasi va muddati yo'q" - tizimli sabab. Rahbar ikkinchisi bo'yicha qaror qabul qiladi, birinchisi esa muhandis ishi.

### Texnik qism

PTES texnik hisobotda quyidagi qatlamlarni ko'radi: kirish (ishtirokchilar, aktivlar, maqsad, scope, yondashuv, baholash shkalasi), razvedka natijasi, zaiflik tahlili, ekspluatatsiya yoki zaiflikni tasdiqlash, post-exploitation, risk va ta'sir, xulosa. Kursda ekspluatatsiya ramziy bo'lgani uchun bu yerda "ta'sirsiz tasdiqlash" va uning dalili yoziladi (35-dars).

WSTG hisobot skeletini amaliyroq beradi:

1. Versiya jadvali (qaysi qoralama, qachon, kim).
2. Mundarija va jamoa.
3. Scope, cheklovlar va timeline.
4. Disclaimer: natija ma'lum vaqtdagi holatni aks ettiradi va hamma zaiflik topilgani kafolatlanmaydi.
5. Executive summary.
6. Findings: avval jadval, keyin har topilma tafsiloti (89-dars).
7. Ilovalar: metodologiya, baholash shkalasi izohi, tozalangan vosita natijalari, bajarilgan sinovlar ro'yxati.

WSTG bu tuzilmani taklif sifatida beradi, qat'iy qoida sifatida emas, va u konsultatsiya hisobotlariga mos kelishini, ichki yoki bug bounty xabari uchun ortiqcha bo'lishi mumkinligini aytadi.

## Chuqurroq: scope, cheklov, sabab va yetkazib berish

### Scope va cheklovlar

Bu ikki bo'lim hisobotdagi eng arzon va eng ko'p tushirib qoldiriladigan qismlar. Scope RoE'dan olinadi: include, exclude, ruxsat etilgan amallar, oyna, sinov akkauntlari (3-dars). Cheklovlar esa rejadan farqlarni yozadi: sinalmagan segment, ishlamagan funksiya, berilmagan akkaunt, vaqt yetmagani, mijoz so'rovi bilan to'xtatilgan sinov. Har cheklov uch qismdan iborat bo'lsa foydali: nima sinalmadi, nega va bu xulosaga qanday ta'sir qiladi.

"Topilma yo'q" va "sinalmadi" hisobotda hech qachon bir xil ko'rinmasligi kerak. Birinchisi kuzatuv natijasi, ikkinchisi bilim yo'qligi.

### Timeline va logbook

Timeline asosiy sanalar: kick-off, sinov oynasi, kritik topilma xabari, qoralama, debrief, retest. To'liq logbook ilovaga yoki alohida faylga tushadi. U mijozning SOC'iga deconfliction uchun kerak: shu vaqtdagi shubhali hodisa sinovmi yoki begonami (7-dars).

### Sabablarni guruhlash

NIST SP 800-115 baholashdan keyingi tahlilning maqsadlari sifatida false positive'larni aniqlash, zaifliklarni toifalash va sabablarini topishni ko'rsatadi. Tipik ildiz sabablar: yamoqlarni o'z vaqtida qo'llamaslik, xavfsizlik bazaviy konfiguratsiyasi yo'qligi va shunga o'xshash jarayon kamchiliklari. Har topilmaga "sabab" maydoni qo'shsangiz, executive summary'dagi umumiy holat o'zi chiqadi: beshta topilma uchta sababga yig'iladi.

Tavsiyalar ham ikki turli bo'ladi. NIST texnik tavsiya (yamoq qo'llash) va notexnik tavsiya (yamoq boshqaruvi jarayonini o'zgartirish) ni ajratadi. NIST ichki hisobotlar uchun metodologiya, natija, tahlil va POA&M (plan of action and milestones, egasi va muddati bor tuzatish rejasi) bo'lishini aytadi.

### Ijobiy natijalar va ohang

Ishlagan nazorat ham yoziladi: firewall skanni yozdi, admin portali MFA so'radi, spraying'ga alert chiqdi. Bu mijozga nimani saqlash kerakligini ko'rsatadi va baholashni ayblov emas, o'lchovga aylantiradi. WSTG xulosaning konstruktiv bo'lishini va jargon hamda asossiz salbiy taxmindan qochishni maslahat beradi. Odamlarning ismi va xatosi hisobotga kirmaydi; lavozim va jarayon yetadi.

### Hisobotni yetkazib berish

Hisobot mijozning zaif joylari xaritasi. Amaliy minimum: shifrlangan fayl yoki kirishi cheklangan portal, kalit yoki parol boshqa kanaldan; qabul qiluvchilar ro'yxati shartnomada; versiya raqami va "Maxfiy" belgisi har sahifada; qoralama nusxalar ham shu tartibda saqlanadi va muddati kelganda yo'q qilinadi (8-dars).

### Executive summary: yomon va yaxshi

Bir xil natijadan ikki matn chiqadi. Birinchisi:

```text
Test davomida 4 ta zaiflik topildi (1 critical, 1 high, 2 medium). dev-panel serverida
8443 portida FleetPanel 2.3.1 ishlayapti va legacy token rejimi yoqilgan. Tavsiya:
patch qo'yish va xavfsizlikni kuchaytirish.
```

Rahbar bundan nima qilishini bilmaydi: serverning vazifasi, biznes xavfi, egasi va muddat yo'q. Ikkinchisi:

```text
Sinov muhitidagi boshqaruv paneli internetdan ochiq va eski versiyada: begona odam
parolsiz boshqaruv funksiyalariga yetishi mumkin. Sabab bitta serverdan kengroq:
sinov muhitlarining egasi va yangilash muddati belgilanmagan.
Qaror kerak: (1) panelni bugun internetdan yopish, (2) sinov muhitlari uchun mas'ul
tayinlash, (3) bir oy ichida barcha tashqi aktivlarni inventarga kiritish.
Cheklov: faqat bitta server tekshirildi, ichki tarmoq sinalmadi.
```

Ikkinchi matnda nima qilingani, biznes tilidagi xavf, tizimli sabab, qaror va cheklov bor. "Yetishi mumkin" iborasi ham ataylab: tasdiq faqat ta'sirsiz tekshiruv bergan darajada.

### Yozish tartibi va sifat nazorati

Kursning tavsiya etilgan tartibi: avval dalil va topilmalar (ish davomida, oxirida emas), keyin sababni guruhlash, keyin summary, eng oxirida versiya jadvali va ilovalar. Yuborishdan oldin ikkinchi o'quvchi quyidagilarni tekshiradi:

- summary'dagi har da'vo ortida topilma bormi;
- sonlar jadval, matn va grafiklarda bir xilmi;
- jadvaldagi id'lar tafsilotlar bilan mosmi;
- boshqa mijozning nomi yoki eski shablon matni qolib ketmaganmi;
- sir va shaxsiy ma'lumot yo'qmi (91-dars).

Eski shablondan boshqa mijoz nomining qolishi nafaqat uyat, balki maxfiylik buzilishi: shuning uchun shablon bo'sh maydonlardan iborat bo'ladi, oldingi hisobot nusxasidan emas. Qoralama mijoz bilan debrief'da muhokama qilinadi; faktik xato (masalan server allaqachon o'chirilgan) tuzatiladi va versiya jadvaliga yoziladi, baho esa faqat yangi fakt bilan o'zgaradi.

## Misol: topilmalardan hisobot qoralamasi

> **Ta'lim maqsadida.** Port skani va versiya bo'yicha zaiflik skani faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Kichik engagement'ni takrorlaymiz: sinov panelini skanerlaymiz, zaiflik skani natijasini tasdiqlashdan o'tkazamiz va faqat tasdiqlangan hamda kuzatilgan narsalarni hisobotga olamiz.

```pt run
const lab = pt.lab();
lab.net.scan(["dev-panel.avtopark.test"], { ports: [22, 443, 8443] });
lab.vuln.scan(["dev-panel.avtopark.test"]);
for (const f of lab.vuln.findings()) {
  console.log(f.id.padEnd(36), lab.vuln.verify(f.id).status);
}
console.log("tarmoq:", lab.net.findings().map((f: { id: string }) => f.id).join(", "));
```

```text
LAB-2026-0002@dev-panel:8443         confirmed
CVE-2024-6387@dev-panel:22           not-affected
LAB-2026-0003@dev-panel:8443         confirmed
MISCONF-ADMIN-EXPOSED@dev-panel:8443 confirmed
tarmoq: NET-EXPOSED-dev-panel-tcp-22, NET-EXPOSED-dev-panel-tcp-8443
```

To'rt zaiflik nomzodidan bittasi `not-affected`: u hisobotga topilma sifatida kirmaydi, faqat ilovada "tekshirildi va rad etildi" deb yozilishi mumkin. Endi tasdiqlangan advisory va ikki tarmoq kuzatuvidan hisobot yig'amiz. `pt.report.build` scope, ruxsat etilgan amallar va logbook hisobini `lab.eng` dan o'zi oladi, summary va cheklovlarni esa biz beramiz.

```pt run
const lab = pt.lab();
lab.net.scan(["dev-panel.avtopark.test"], { ports: [22, 443, 8443] });
lab.vuln.scan(["dev-panel.avtopark.test"]);
const confirmed = lab.vuln.findings().filter((f: { id: string }) => lab.vuln.verify(f.id).status === "confirmed");
const exposed = lab.net.findings().filter((f: { id: string }) => f.id.endsWith("8443"));
const md = pt.report.build({
  engagement: lab.eng,
  findings: [...confirmed, ...exposed],
  summary: "Internetdan ochiq sinov paneli kompaniyaning ichki boshqaruviga yo'l ochishi mumkin. Sabab: sinov muhitining egasi va yangilash tartibi belgilanmagan. Bugun: panelni internetdan yopish; ikki hafta ichida yangilash va egasini tayinlash.",
  limitations: ["Faqat bitta host va uchta port tekshirildi.", "Ichki tarmoq va web ilova sinalmadi."],
});
console.log(md.split("\n").slice(0, 34).join("\n"));
```

```text
# Xavfsizlik baholash hisoboti: Avtopark MChJ

Tester: pentester. Davr: 2026-03-02 09:00 - 2026-03-06 18:00. Maxfiy hujjat.

## Executive summary

Internetdan ochiq sinov paneli kompaniyaning ichki boshqaruviga yo'l ochishi mumkin. Sabab: sinov muhitining egasi va yangilash tartibi belgilanmagan. Bugun: panelni internetdan yopish; ikki hafta ichida yangilash va egasini tayinlash.

## Scope va rules of engagement

- Include: avtopark.test, *.avtopark.test, 198.51.100.0/26, 10.20.0.0/16, cloud:111122223333, ad:corp.avtopark.test
- Exclude: -
- Ruxsat etilgan amallar: osint, dns, discovery, scan, web, auth, ad, cloud, host

## Metodologiya

NIST SP 800-115 bosqichlari (planning, discovery, attack, reporting) va PTES asosida. Zaifliklar ta'sirsiz usulda tasdiqlandi.

## Cheklovlar

- Faqat bitta host va uchta port tekshirildi.
- Ichki tarmoq va web ilova sinalmadi.

## Topilmalar jadvali

| Id | Jiddiylik | Sarlavha | Aktiv |
|---|---|---|---|
| LAB-2026-0002@dev-panel:8443 | Kritik | FleetPanel API'da legacy token rejimida autentifikatsiyani aylanib o'tish (o'quv advisory) | dev-panel.avtopark.test |
| NET-EXPOSED-dev-panel-tcp-8443 | Yuqori | dev-panel.avtopark.test: admin panel (8443/tcp) internetdan ochiq | dev-panel.avtopark.test |
| LAB-2026-0003@dev-panel:8443 | O'rta | FleetPanel /debug/vars ichki ma'lumotni ochadi (o'quv advisory) | dev-panel.avtopark.test |
| MISCONF-ADMIN-EXPOSED@dev-panel:8443 | O'rta | Admin panel internetga ochiq | dev-panel.avtopark.test |

## Topilmalar
```

Skeletning tartibi ko'rinadi: executive summary, scope va RoE, metodologiya, cheklovlar, topilmalar jadvali, keyin tafsilotlar. Summary'da port ham, CVE ham yo'q: aktiv nomi o'rniga uning vazifasi, sabab va ikki muddatli qaror. Jadval jiddiylik bo'yicha tartiblangan. Kutubxona default summary ham yoza oladi, lekin u faqat sonlarni sanaydi.

Modelning chegarasini bilib oling: laboratoriya hisoboti versiya jadvali, jamoa, timeline va disclaimer bo'limlarini yaratmaydi. Haqiqiy hujjatda ularni shablon qo'shadi.

### Iz va deconfliction ilovasi

Hisobot ilovasiga logbook va mijoz tomonidagi iz birga qo'yilsa, SOC o'z alertlarini sinov bilan solishtiradi.

```pt run
const lab = pt.lab();
lab.net.scan(["dev-panel.avtopark.test"], { ports: [22, 443, 8443] });
lab.vuln.scan(["dev-panel.avtopark.test"]);
lab.eng.printLog();
const count: Record<string, number> = {};
for (const e of lab.eng.events()) count[e.source + "/" + e.kind] = (count[e.source + "/" + e.kind] ?? 0) + 1;
pt.table(Object.entries(count).map(([manba, soni]) => ({ manba, soni })));
```

```text
 vaqt             | amal | nishon                  | natija | izoh
------------------+------+-------------------------+--------+---------------------------------------------------
 2026-03-02 09:00 | scan | dev-panel.avtopark.test | ok     | lab.net (internet: 203.0.113.50) syn skan, 3 port
 2026-03-02 09:00 | scan | dev-panel.avtopark.test | ok     | zaiflik skani
 manba           | soni
-----------------+------
 fw/conn         | 3
 fw/flow-summary | 1
 ids/vuln-scan   | 1
 web/request     | 1
```

Logbook pentesterning yozuvi, telemetriya esa himoyachi ko'rgan narsa. Ikkalasi bir xil emas: bitta logbook qatori firewall, IDS va web logda bir nechta hodisa bo'lishi mumkin. Hisobotga "SOC bu skanni ko'rdimi, qaysi alert chiqdi, kim javob berdi" degan savollarga javob ham kiradi: PTES countermeasure effectiveness uchun alohida joy ajratadi.

### Mashq: executive summary uchun faktlar

Summary yozishdan oldin uchta fakt kerak: nechta topilma, qaysilari shoshilinch va qaysi sabab takrorlanadi.

```pt run
type F = { id: string; severity: "critical" | "high" | "medium" | "low"; cause: string };

function facts(findings: F[]) {
  // TODO: urgent ikki darajani tartib bilan, systemic esa faqat takrorlangan sabablar
  return {
    total: findings.length,
    urgent: findings.filter((f) => f.severity === "critical").map((f) => f.id),
    systemic: [...new Set(findings.map((f) => f.cause))],
  };
}

console.log(facts([
  { id: "F-3", severity: "high", cause: "patch" },
  { id: "F-1", severity: "critical", cause: "patch" },
  { id: "F-2", severity: "low", cause: "sozlash" },
]));
```

```pt test
const s = (x: unknown) => JSON.stringify(x);
const data = [
  { id: "F-4", severity: "high" as const, cause: "sozlash" },
  { id: "F-2", severity: "high" as const, cause: "patch" },
  { id: "F-5", severity: "critical" as const, cause: "sozlash" },
  { id: "F-1", severity: "medium" as const, cause: "sozlash" },
  { id: "F-3", severity: "low" as const, cause: "patch" },
  { id: "F-6", severity: "low" as const, cause: "trening" },
];
check("umumiy son", () => facts(data).total === 6);
check("shoshilinch: critical, keyin high id bo'yicha", () => s(facts(data).urgent) === s(["F-5", "F-2", "F-4"]));
check("tizimli sabablar soni bo'yicha", () => s(facts(data).systemic) === s(["sozlash", "patch"]));
check("bir martalik sabab tizimli emas", () => !facts(data).systemic.includes("trening"));
check("bo'sh ro'yxat", () => s(facts([])) === s({ total: 0, urgent: [], systemic: [] }));
```

## Qachon qo'llamaslik kerak

**To'liq shablon har ishga kerak emas.** Bitta endpoint bo'yicha ichki tekshiruv yoki bug bounty xabariga o'nta bo'limli hujjat ortiqcha; WSTG ham shuni aytadi. Lekin scope, dalil, ta'sir va tavsiya har qanday hajmda qoladi.

**Kritik topilmani hisobotgacha ushlab turmang.** Hisobot yakuniy hujjat, shoshilinch xabar emas. Faol ekspluatatsiya qilinishi mumkin bo'lgan zaiflik darhol kelishilgan kanal bilan yetkaziladi (92-dars).

**Skaner eksportini texnik qism deb bermang.** Tasdiqlanmagan nomzodlar va takrorlar o'quvchini chalg'itadi. WSTG vosita natijasini ilovaga qo'yganda tozalashni maslahat beradi.

**Umumiy risk "balli"ga ortiqcha ishonmang.** PTES namunasida umumiy risk bahosi bor, lekin turli topilmalarning o'rtachasi yoki yig'indisi ma'no bermaydi. Baho bersangiz, qoidasini yozing (90-dars).

**Disclaimer javobgarlikni o'chirmaydi.** U huquqiy matn va uni huquqshunos yozadi; "ruxsatsiz sinov" yoki "noto'g'ri dalil" kabi xatolarni u tuzatmaydi.

## Himoyachi nuqtai nazaridan

Hisobotni qabul qiladigan tomon uchun tekshiruv ro'yxati: scope va cheklovlar aniqmi; har topilmada aktiv, dalil, tavsiya va qayta tekshirish usuli bormi; tizimli sabablar ko'rsatilganmi; har tavsiyaga egasi va muddati qo'yiladimi. Yo'q bo'lsa, qoralamani debrief'gacha qaytaring.

Hisobot faylining o'zi ham himoya obyekti. Uni kim yuklab olgani va ochgani audit logida ko'rinadigan omborda saqlang, pochta ilovasi va chatda nusxa ko'paytirmang. Topilmalarni tiket tizimiga ko'chirganda dalildagi sezgir qismlar hamma ko'radigan tiketga tushib qolmasin: tiketda id va qisqa tavsif, tafsilot esa cheklangan hujjatda qoladi.

Hisobot kelgach, SOC ilovadagi logbook'ni o'z loglari bilan solishtiradi. Sinov vaqtida ko'rinmagan amallar aniqlash bo'shlig'i sifatida alohida vazifaga aylanadi (86-dars).

## Xulosa

- Executive summary rahbar qarori uchun, texnik qism tuzatuvchi uchun; biri ikkinchisining qisqartmasi emas.
- Summary maqsad, umumiy holat, biznes ta'siri, tizimli sabab va ustuvor qarorni beradi.
- Scope va cheklovlar majburiy: "sinalmadi" bilan "topilmadi" aralashmaydi.
- Tasdiqlanmagan nomzod topilma emas; ilovalar logbook va metodologiyani saqlaydi.
- Hisobot maxfiy hujjat: shifrlash, cheklangan ro'yxat, versiya va yo'q qilish muddati.
- Keyingi darsda bitta topilmani o'quvchi tuzata oladigan darajada yozamiz.
