---
n: 73
slug: ti-asoslari
title: "Threat intelligence asoslari: strategik, operatsion va taktik daraja, hayot sikli"
summary: "Threat intelligence qarorga xizmat qiladigan tahlil qilingan ma'lumot: kim iste'mol qiladi, qaysi darajada, qanday talabdan boshlanadi va sikl qanday yopiladi; feed foydasini laboratoriyada moslik va zararli moslik bilan o'lchash."
duration: 45
sources:
  - id: nist-800-150
    note: "Cyber threat information va threat intelligence ta'rifi, ma'lumot turlari (indicator, TTP, alert, hisobot, konfiguratsiya), maqsad va manbalarni belgilash, hamjamiyatni baholash savollari"
  - id: cia-tradecraft
    note: "Tahlil texnikalari: taxminlarni tekshirish, manba sifatini tekshirish, muqobil tushuntirishlar va ishonch darajasini ko'rsatish"
  - id: attack-groups
    note: "Group tushunchasi: jamiyatda umumiy nom bilan kuzatiladigan faoliyat klasteri, nomlar to'liq mos kelmasligi, sahifadagi texnikalar faqat ochiq manbalardagi qism"
  - id: first-cti-curriculum
    note: "CTI'ga kirish: strategic, operational, tactical va technical turlari (MWR va NCSC hisobotidan)"
quiz:
  - q: "Rahbariyat 'tahdidlar haqida ma'lumot bering' deb so'radi. TI ishini nimadan boshlash kerak?"
    options:
      - "Sohada ko'p ishlatiladigan uchta ommaviy feed'ni ulab, IOC'larni firewall'ga yuklashdan"
      - "Sohaga hujum qiladigan mashhur guruhlar va ularning ATT&CK texnikalari ro'yxatini tuzishdan"
      - "Kim qaysi qarorni qabul qilishi va unga qaysi savol kerakligini aniqlashdan"
      - "SIEM'ga yetmayotgan barcha log manbalarini ulab, saqlash muddatini bir yilga uzaytirishdan"
    answer: 2
    explain: "Sikl yo'naltirishdan boshlanadi: iste'molchi va uning savoli aniqlanmasa, yig'ilgan narsa kimga kerakligi noma'lum qoladi. Feed va ro'yxat javob bo'lishi mumkin, lekin savolsiz tanlanadi."
  - q: "Feed'dagi domen laboratoriyada 168 ta hodisaga mos keldi, ularning birortasi zararli emas. Qaysi xulosa to'g'ri?"
    options:
      - "Indikator juda keng va shovqin beradi: faol ro'yxatdan chiqarib, sababini manbaga aytish"
      - "Moslik ko'p, demak faoliyat keng tarqalgan: indikatorga yuqori ustuvorlik berib, blokga o'tkazish"
      - "Feed ishlayapti: moslik bor, zararli tasdiq esa tergov chuqurlashgach albatta paydo bo'ladi"
      - "Domen tasdiqlanmagan log manbalaridan kelgan, parser va yig'ish zanjirini tuzatish kerak"
    answer: 0
    explain: "Moslik soni foyda emas. Zararli moslik yo'q va hajm katta bo'lsa, bu false positive manbai. Qaror: allowlist yoki rad etish va manbaga qaytar aloqa."
  - q: "NIST SP 800-150 ma'nosida quyidagilardan qaysi biri threat intelligence'ga eng yaqin?"
    options:
      - "Ochiq manbadan olinib, har kecha SIEM'ga avtomatik yuklanadigan IP manzillar ro'yxati"
      - "Antivirus ishlab chiqaruvchisi yuborib turadigan signature bazasi va uning yangilanishlari"
      - "Tashkilotning barcha manbalaridan SIEM'ga to'plangan va bir sxemaga keltirilgan loglar"
      - "Tahlil qilingan yoki boyitilib, aniq qaror uchun kontekst beradigan tahdid ma'lumoti"
    answer: 3
    explain: "Farq qayta ishlov va kontekstda. Xom ro'yxat cyber threat information bo'lishi mumkin, lekin intelligence uchun u qaror egasiga kerakli kontekst berishi lozim."
  - q: "SOC navbatchisi uchun eng foydali mahsulot qaysi?"
    options:
      - "Sohaga qaratilgan geosiyosiy tendensiyalar va motivlar haqida choraklik yoki yillik sharh"
      - "Texnika tavsifi, u qaysi logda qanday ko'rinishi va navbatchi qiladigan birinchi tekshiruv"
      - "Keyingi yil byudjeti uchun tahdid aktorlari va kutilayotgan yo'qotishlar taqdimoti"
      - "Tahdid guruhining tarixi, ehtimoliy davlat aloqasi va boshqa nomlari keltirilgan profil"
    answer: 1
    explain: "Navbatchi qarorni daqiqalarda qabul qiladi, unga kuzatiladigan belgi va birinchi qadam kerak. Qolganlari boshqa iste'molchi uchun."
  - q: "Vendor hisoboti hujumni ATT&CK'dagi mashhur group nomiga bog'lagan. Tahlilchi nima qilishi kerak?"
    options:
      - "Nomni bitta manbaning bahosi deb belgilab, xulosani o'z loglaridagi dalilga tayantirish"
      - "Nomni fakt sifatida kartaga yozib, qidiruvni shu guruhga yozilgan texnikalar bilan cheklash"
      - "Vendor baholari xato bo'lishi mumkinligi uchun texnika va belgilarni ham e'tiborsiz qoldirish"
      - "ATT&CK sahifasida yo'q texnika loglarda ko'rinsa, uni shu hodisaga aloqasiz deb chiqarib tashlash"
    answer: 0
    explain: "ATT&CK Groups sahifasi turli tashkilot ta'riflari qisman ustma-ust tushishi va texnikalar ro'yxati to'liq emasligini aytadi. Nom qidiruvga yo'nalish beradi, dalilni almashtirmaydi."
  - q: "Talab bo'yicha uch oy davomida birorta mos yozuv kelmadi. Bu nimani anglatadi?"
    options:
      - "Xavf yo'q: uch oy javobsiz qolgani tahdid bu muhitga qaratilmaganini tasdiqlaydi"
      - "Talab noto'g'ri qo'yilgan: javobsiz talab avtomatik o'chirilib, ro'yxatdan chiqariladi"
      - "Ichki manbalar yetarli emas, shuning uchun qimmatroq pullik feed'ga o'tish kerak"
      - "Manba yoki yig'ishda bo'shliq bo'lishi mumkin: tekshirmasdan talab yopilmaydi"
    answer: 3
    explain: "Ma'lumot yo'qligi xavf yo'qligini isbotlamaydi. Bo'shliq yozib qo'yiladi va sababi (manba, filtr, talab) tekshiriladi."
task:
  title: "Yozuvni talabga yo'naltirish"
  lang: ts
  prompt: |
    `route(item, reqs)` funksiyasini yozing. Yozuv faqat mavzusi va darajasi mos talabga boradi. Mos talab bo'lmasa `"rad"`, yozuv yoshi shu talabning `maxAgeDays` qiymatidan katta bo'lsa `"eskirgan"`, aks holda talab id'si qaytadi. Testlar uch xil talab bilan chegara holatlarini tekshiradi.
  starter: |
    type Req = { id: string; level: "strategik" | "operatsion" | "taktik"; topic: string; maxAgeDays: number };
    type Item = { id: string; level: Req["level"]; topic: string; ageDays: number };

    // Natija: talab id'si, "eskirgan" yoki "rad"
    function route(item: Item, reqs: Req[]): string {
      // TODO: hozir faqat mavzuga qaraydi
      const r = reqs.find((x) => x.topic === item.topic);
      return r ? r.id : "rad";
    }

    const reqs: Req[] = [
      { id: "R2", level: "operatsion", topic: "phishing", maxAgeDays: 30 },
      { id: "R3", level: "taktik", topic: "phishing", maxAgeDays: 7 },
    ];
    console.log(route({ id: "M1", level: "taktik", topic: "phishing", ageDays: 2 }, reqs));
  solution: |
    type Req = { id: string; level: "strategik" | "operatsion" | "taktik"; topic: string; maxAgeDays: number };
    type Item = { id: string; level: Req["level"]; topic: string; ageDays: number };

    function route(item: Item, reqs: Req[]): string {
      const r = reqs.find((x) => x.topic === item.topic && x.level === item.level);
      if (!r) return "rad";
      return item.ageDays > r.maxAgeDays ? "eskirgan" : r.id;
    }

    const reqs: Req[] = [
      { id: "R2", level: "operatsion", topic: "phishing", maxAgeDays: 30 },
      { id: "R3", level: "taktik", topic: "phishing", maxAgeDays: 7 },
    ];
    console.log(route({ id: "M1", level: "taktik", topic: "phishing", ageDays: 2 }, reqs));
  solutionNotes: |
    - Mavzu va daraja birga tekshiriladi: taktik IOC rahbariyat hisobotiga javob bo'lmaydi.
    - Yosh chegarasi talabga tegishli: tezkor navbatchi uchun bir hafta, strategik sharh uchun yarim yil bo'lishi mumkin.
    - `>` ishlatilgani uchun aynan chegaradagi yozuv hali yaroqli; bu qarorni jamoa yozma belgilaydi.
    - Haqiqiy tizimda mos kelmagan yozuv o'chirilmaydi, sababi bilan sanaladi: bu feed sifati o'lchovi.
  checklist:
    - "Har talabning egasi va darajasi yozilgan"
    - "Daraja mos kelmasa yozuv rad etiladi"
    - "Eskirgan yozuv alohida natija oladi"
    - "Rad etilganlar sanaladi va manbaga qaytar aloqa beriladi"
---

## Muammo

Dushanba kuni Avtopark MChJ SOC'ida yangi "threat intelligence" loyihasi boshlandi. Bir haftada uchta ommaviy feed ulandi, o'n minglab IP va domen SIEM'ga yuklandi, juma kuni esa navbatchi `l.jalolova` bitta alert bo'ronini yopib o'tirardi: ro'yxatdagi qiymat ofisdagi oddiy sayt trafigiga mos kelgan. Ayni paytda direktor o'rinbosari "bizga nima tahdid solmoqda" degan savoliga javob olmagan, detection muhandisi esa qaysi texnika uchun qoida yozishni bilmaydi.

Uchalasi ham "TI kerak" degan, lekin uch xil narsani so'ragan. Ro'yxat yig'ish ishni bajarilgandek ko'rsatadi, qarorni esa o'zgartirmaydi. TI bo'yicha ko'p xato shu yerdan boshlanadi: avval manba tanlanadi, savol keyin qidiriladi.

## Asosiy g'oya

NIST SP 800-150 **cyber threat information** ni tashkilotga tahdidni aniqlash, baholash, kuzatish va unga javob berishda yordam beradigan har qanday ma'lumot deb ta'riflaydi. Unga indikatorlar, tahdid aktorining taktika, texnika va protseduralari (TTP), aniqlash va to'xtatish bo'yicha tavsiyalar hamda hodisa tahlillari natijalari kiradi. Hujjat alohida turlar sifatida indicator, TTP, security alert, **threat intelligence** hisoboti va vosita konfiguratsiyasini ajratadi. Threat intelligence esa shu hujjat bo'yicha yig'ilgan, o'zgartirilgan, tahlil qilingan, talqin qilingan yoki boyitilgan, qaror qabul qilish uchun kontekst beradigan tahdid ma'lumoti.

Amaliy farq shunda: `203.0.113.45` manzili ma'lumot. "Shu manzil ish haqi mavzusidagi phishing kampaniyasida C2 sifatida kuzatilgan, oxirgi marta 3-mart kuni, bizning buxgalteriyaga shunday xat kelgan, shuning uchun proxy logida shu manzilga ulanishni tekshiring" intelligence. Ikkinchisida kim, qachon, nega va nima qilish kerakligi bor.

### Kim o'qiydi: darajalar

Darajalar iste'molchi va qaror muddati bo'yicha ajratiladi. NIST SP 800-150 bu nomlarni kategoriya sifatida belgilamaydi; FIRST CTI SIG o'quv rejasi MWR va NCSC hisobotidan to'rt turni keltiradi (strategic, operational, tactical, technical). Dars nomidagi uch daraja shu taqsimotning qisqargan ko'rinishi: "technical" (IOC va forensik belgilar) bizda taktik daraja ichida yuradi. Ba'zi manbalar bu chegaralarni boshqacha chizadi, shuning uchun jamoa o'z ta'rifini yozib qo'yadi.

| Daraja | Kim uchun | Qaysi qaror | Muddat | Mahsulot namunasi |
|---|---|---|---|---|
| Strategik | rahbariyat, risk egasi | byudjet, ustuvorlik, xavfni qabul qilish | oy va chorak | qisqa sharh: sohada ransomware xavfi, bizning zaif joylar |
| Operatsion | IR guruhi, SOC rahbari | qaysi kampaniyaga tayyorlanish, nima kuzatilishi | kun va hafta | kampaniya tavsifi: kirish yo'li, bosqichlar, belgilar |
| Taktik | navbatchi, detection muhandisi | qoida, blok, birinchi tekshiruv | soat va kun | texnika va IOC: qaysi logda qanday ko'rinadi |

Bitta hodisadan uch mahsulot chiqadi. Phishing kampaniyasi haqida direktorga "moliya xodimlariga qaratilgan xatlar ko'paydi, MFA va xat hisoboti tugmasiga mablag' kerak" deyiladi, IR guruhiga bosqichlar zanjiri, navbatchiga esa domen, C2 manzili va `WINWORD.EXE` dan `powershell.exe` ishga tushishini tekshirish ko'rsatmasi beriladi.

### Sikl: talabdan qaytar aloqagacha

FIRST CTI SIG metodologiya sahifasi an'anaviy **intelligence cycle** bosqichlarini shunday beradi: Direction, Collection, Processing, Analysis, Dissemination, Feedback. Bu kursda ular shunday o'qiladi:

```mermaid
flowchart LR
  A["1. Direction: talab va iste'molchi"] --> B["2. Collection: ichki va tashqi manbalar"]
  B --> C["3. Processing: parsing, dedup, format"]
  C --> D["4. Analysis: kontekst va ishonch darajasi"]
  D --> E["5. Dissemination: kim, qaysi shaklda, qaysi TLP"]
  E --> F["6. Feedback: foydali bo'ldimi"]
  F --> A
```

Sikl nomining o'zi muhim emas, yopilishi muhim. Feedback bo'lmasa, navbatchiga yaramagan yozuv yana keladi va manba bundan bexabar qoladi.

**Priority Intelligence Requirement** (PIR) direction bosqichining mahsuloti: rahbariyat yoki operatsiya egasi qaysi qarori uchun nimani bilishi kerakligini bir gapda ifodalaydi. FIRST materiali PIR'lar kam, aniq qaror nuqtasiga bog'langan va muntazam qayta ko'riladigan bo'lishi kerakligini ta'kidlaydi. Yaxshi PIR: "Bizning moliya xodimlariga qaratilgan phishing kampaniyasi belgilari o'tgan hafta paydo bo'ldimi?" Yomon PIR: "Hamma tahdidlar haqida bilmoqchimiz."

## Chuqurroq: manbalar va iste'molchi

### Ichki manba birinchi

NIST SP 800-150 avval ichki manbalarni aniqlashni tavsiya qiladi: log, sensor va omborlar allaqachon nima yig'adi va ular hozir qaroringizga qanday xizmat qiladi. O'z loglaringizdagi phishing xati, rad etilgan loginlar va EDR ogohlantirishlari tashqi ro'yxatdan ko'ra aniqroq, chunki ular aynan sizning muhitingizdan. Tashqi manba bo'shliqni to'ldirish uchun olinadi: bo'shliqni avval yozib qo'yasiz.

Hamjamiyatga qo'shilishdan oldin SP 800-150 savol berishni taklif qiladi: almashinayotgan ma'lumot sizning tahdid muhitingizga tegishlimi va mavjudini to'ldiradimi; uni amalda qo'llab bo'ladimi; o'z vaqtida, ishonchli va sifati ma'lummi. Bu savollarni har feed uchun ham so'rash mumkin, va javobi yo'q bo'lsa, pullik obuna ham shovqin bo'ladi.

### Group nomlari

TI hisobotlarida hujum ko'pincha "guruh" nomiga bog'lanadi. ATT&CK Groups sahifasi Group'ni xavfsizlik jamiyatida umumiy nom bilan kuzatiladigan faoliyat klasteri deb tushuntiradi. O'sha sahifa uch narsadan ogohlantiradi: turli tashkilot bir faoliyatni boshqacha nomlaydi, ta'riflar qisman ustma-ust tushadi, ko'rsatilgan texnikalar esa faqat ochiq manbalarda e'lon qilingan qism. Demak Group sahifasidan hujumchi boshqa hech narsa qilmaydi degan xulosa chiqmaydi. U qidiruv boshlanadigan ro'yxat.

### Tahlil talabi

Intelligence tahlilchisi xulosani ishonch darajasi bilan beradi. CIA'ning tahlil primeri manbalarning sifatini tekshirish, asosiy taxminlarni ochiq yozish va muqobil tushuntirishlarni ko'rib chiqishni asosiy intizom deb ko'rsatadi (8-darsda ACH bilan ishlagansiz). TI mahsulotida ham shunday: "tasdiqlangan", "ehtimol", "bitta manbadan" degan belgisiz jumla keyinchalik faktga aylanib ketadi.

### Qanday o'lchanadi

TI ishini "nechta IOC yukladik" bilan o'lchamang. Foydali o'lchovlar: talablarning qanchasiga javob bor; qancha mahsulot iste'molchi qarorini o'zgartirdi (yangi qoida, blok, tekshiruv); feed bo'yicha zararli moslik ulushi; mahsulot kelgandan qarorgacha vaqt. Bu raqamlar tashkilotga bog'liq, sizning boshlang'ich qiymatingiz birinchi oyda o'lchanadi.

### Talabni mahsulotga aylantirish

PIR yozilgach, undan yig'ish rejasi chiqadi. Bir talab bir nechta aniq savolga bo'linadi, har savolga manba biriktiriladi. Masalan moliya xodimlariga qaratilgan phishing haqidagi talab uchun:

| Savol | Ichki manba | Tashqi manba | Javob bo'lmasa |
|---|---|---|---|
| Shunday mavzudagi xat keldimi | mail gateway | hamkor xabari | pochta logini yig'ishni yo'lga qo'yish |
| Havola bosildimi | proxy, DNS | - | proxy qamrovini tekshirish |
| Qurilmada ketidan skript ishga tushdimi | Sysmon yoki EDR | - | agent qamrovi (52-dars) |
| Kampaniya boshqalarda ham bormi | - | sharing hamjamiyati | manbadan so'rash |

Jadvaldagi oxirgi ustun muhim: u TI ishini telemetriya va detection ishiga bog'laydi. Javob berib bo'lmagan savol hisobotda "aniqlab bo'lmadi" deb yoziladi, "topilmadi" deb emas. Rahbar ikkisini bir xil eshitmasligi kerak.

### Mahsulot shakli

Navbatchiga yuboriladigan kartochka qisqa va bir xil tartibda bo'lsa, tez o'qiladi:

```text
Sarlavha: ish haqi mavzusidagi phishing, moliya bo'limiga
Daraja: taktik | Ishonch: o'rta (bitta hamkor, bizning pochtada tasdiqlandi)
Nima qidiriladi: proxy va DNS'da domen; Sysmon'da Word -> PowerShell
Birinchi qadam: xatni olganlar ro'yxati, havolani ochganlarni aniqlash
Muddat: 7 kun, keyin qayta ko'rish
TLP: AMBER
Savol bo'lsa: IR navbatchisi
```

Kartochkada "nega biz uchun muhim", "nimani tekshirish" va "qachongacha yaroqli" bo'lmasa, u ma'lumot bo'lib qoladi. Muddat ayniqsa foydali: navbat to'lganda eskirgan kartochkalarni ko'rib o'tirmaslik imkonini beradi.

### Ko'p uchraydigan uch buzilish

Birinchisi, **collection-first**: manba ko'p, savol yo'q. Belgisi: hech kim "bu feed nima uchun ulangan" deb javob bera olmaydi. Ikkinchisi, **tahlilsiz uzatish**: kelgan ro'yxat o'zgarishsiz navbatchiga yetadi. Belgisi: navbatchi har safar kontekstni o'zi qidiradi. Uchinchisi, **qaytar aloqasiz tarqatish**: mahsulot yuboriladi, ishlatilgani noma'lum. Belgisi: oylik hisobotda faqat "yuborildi" soni bor. Uchala holatda sikl bir joyda uzilgan, va tuzatish o'sha bosqichning egasini tayinlashdan boshlanadi.

## Misol: feed va talab

> **Ta'lim maqsadida.** Phishing xatidan beacon'gacha bo'lgan iz bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-6 (Zarar keltiruvchi dasturlar) moddalari doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyadagi `phishing-endpoint` ssenariysi bo'lgan bir kunni olamiz va besh indikatorli kichik "feed" bilan solishtiramiz. `soc.intel.feedReport` har qiymat nechta hodisaga tushganini va ularning nechtasi haqiqatan zararli ekanini sanaydi. Zararli belgisi laboratoriya javob kaliti; real SOC'da bunday kalit yo'q, uni analyst tekshiruvi beradi.

```soc run
const d = soc.day({ scenarios: ["phishing-endpoint"] });
const I = soc.intel;
const feed = [
  I.ioc("203.0.113.45", { source: "hamkor-CERT" }),
  I.ioc("avtopark-hujjat.test", { source: "pochta tahlili" }),
  I.ioc("198.51.100.200", { source: "ommaviy ro'yxat" }),
  I.ioc("boshqa-soha.example", { source: "ommaviy ro'yxat" }),
  I.ioc("example.com", { source: "ommaviy ro'yxat" }),
];
const rep = I.feedReport(d, feed);
rep.forEach((r, i) => console.log(feed[i].source.padEnd(16), r.value.padEnd(22), "moslik:", r.hits, "zararli:", r.malicious, "precision:", r.precision));
const bySource = new Map();
rep.forEach((r, i) => {
  const s = bySource.get(feed[i].source) ?? { jami: 0, ishlagan: 0 };
  s.jami++; if (r.malicious > 0) s.ishlagan++;
  bySource.set(feed[i].source, s);
});
for (const [s, v] of bySource) console.log(s + ": " + v.ishlagan + "/" + v.jami + " indikator foydali");
const match = I.match(d.events, feed.slice(0, 2));
const src = soc.groupBy(match.map((m) => m.event), (e) => e.source);
console.log([...src].map(([k, v]) => k + "=" + v.length).join(" "));
```

```text
hamkor-CERT      203.0.113.45           moslik: 92 zararli: 92 precision: 1
pochta tahlili   avtopark-hujjat.test   moslik: 6 zararli: 6 precision: 1
ommaviy ro'yxat  198.51.100.200         moslik: 0 zararli: 0 precision: null
ommaviy ro'yxat  boshqa-soha.example    moslik: 0 zararli: 0 precision: null
ommaviy ro'yxat  example.com            moslik: 168 zararli: 0 precision: 0
hamkor-CERT: 1/1 indikator foydali
pochta tahlili: 1/1 indikator foydali
ommaviy ro'yxat: 0/3 indikator foydali
mail=4 dns=2 proxy=2 flow=90
```

Uchta natijaga qarang. Birinchidan, hamkor CERT va pochta tahlilidan kelgan ikki qiymat har bir mosligida zararli. Ikkinchidan, ommaviy ro'yxatdagi ikki qiymat hech narsaga tushmadi: ular foydasiz emas, lekin bu muhit uchun hozir ma'nosiz. Uchinchidan, `example.com` 168 ta hodisaga tushdi va birortasi zararli emas. Hodisa soniga qarab baho bersangiz, eng "faol" indikator aynan eng zararli ko'rinadi.

Oxirgi qator qayerdan moslik kelganini ko'rsatadi: `flow` ko'p, chunki beacon har daqiqada takrorlanadi, `mail` esa to'rtta, chunki to'rt xodimga xat yuborilgan. Bitta kampaniya turli manbada turli hajmda ko'rinadi, shuning uchun moslik sonidan jiddiylikni o'lchab bo'lmaydi.

Endi talablar tomonidan qaraymiz. Talablar to'rtta, kelgan yozuvlar oltita.

```soc run
const reqs = [
  { id: "R1", who: "rahbariyat", level: "strategik", topic: "ransomware" },
  { id: "R2", who: "IR guruhi", level: "operatsion", topic: "phishing" },
  { id: "R3", who: "SOC navbatchisi", level: "taktik", topic: "phishing" },
  { id: "R4", who: "detection muhandisi", level: "taktik", topic: "cloud-kalit" },
];
const items = [
  { id: "M1", level: "taktik", topic: "phishing" },
  { id: "M2", level: "taktik", topic: "phishing" },
  { id: "M3", level: "operatsion", topic: "phishing" },
  { id: "M4", level: "strategik", topic: "ransomware" },
  { id: "M5", level: "taktik", topic: "sanoat-kontrolleri" },
  { id: "M6", level: "strategik", topic: "kriptobirja" },
];
for (const r of reqs) {
  const hit = items.filter((m) => m.topic === r.topic && m.level === r.level).map((m) => m.id);
  console.log(r.id, r.who.padEnd(20), r.level.padEnd(11), hit.length ? hit.join(", ") : "BO'SHLIQ: javob yo'q");
}
const unused = items.filter((m) => !reqs.some((r) => r.topic === m.topic && r.level === m.level));
console.log("talabga bog'lanmagan:", unused.map((m) => m.id + " (" + m.topic + ")").join(", "));
```

```text
R1 rahbariyat           strategik   M4
R2 IR guruhi            operatsion  M3
R3 SOC navbatchisi      taktik      M1, M2
R4 detection muhandisi  taktik      BO'SHLIQ: javob yo'q
talabga bog'lanmagan: M5 (sanoat-kontrolleri), M6 (kriptobirja)
```

R4 (cloud kaliti bo'yicha) talabi bo'sh qoldi. Bu "cloud xavfi yo'q" degani emas, "bu haftada manbalarimiz javob bermadi" degani. M5 va M6 hech qaysi talabga tegmaydi: ular navbatchiga yuborilmaydi, lekin rad sababi yozib qo'yiladi. Bir necha haftadan keyin rad etilganlar ulushi manbani tanlashda dalil bo'ladi.

### Mashq: yozuvni yo'naltirish

```soc run
type Req = { id: string; level: "strategik" | "operatsion" | "taktik"; topic: string; maxAgeDays: number };
type Item = { id: string; level: Req["level"]; topic: string; ageDays: number };

// Natija: talab id'si, "eskirgan" yoki "rad"
function route(item: Item, reqs: Req[]): string {
  // TODO: hozir faqat mavzuga qaraydi
  const r = reqs.find((x) => x.topic === item.topic);
  return r ? r.id : "rad";
}

const reqs: Req[] = [
  { id: "R2", level: "operatsion", topic: "phishing", maxAgeDays: 30 },
  { id: "R3", level: "taktik", topic: "phishing", maxAgeDays: 7 },
];
console.log(route({ id: "M1", level: "taktik", topic: "phishing", ageDays: 2 }, reqs));
```

```soc test
const R: any = [
  { id: "R2", level: "operatsion", topic: "phishing", maxAgeDays: 30 },
  { id: "R3", level: "taktik", topic: "phishing", maxAgeDays: 7 },
  { id: "R9", level: "strategik", topic: "ransomware", maxAgeDays: 180 },
];
const it = (level: string, topic: string, ageDays: number): any => ({ id: "x", level, topic, ageDays });
check("taktik yozuv taktik talabga boradi", () => route(it("taktik", "phishing", 2), R) === "R3");
check("operatsion yozuv operatsion talabga boradi", () => route(it("operatsion", "phishing", 10), R) === "R2");
check("muddati o'tgan yozuv eskirgan", () => route(it("taktik", "phishing", 8), R) === "eskirgan");
check("aynan chegaradagi yosh hali yaroqli", () => route(it("strategik", "ransomware", 180), R) === "R9");
check("talabi yo'q mavzu rad etiladi", () => route(it("taktik", "kriptobirja", 1), R) === "rad");
check("daraja mos kelmasa rad etiladi", () => route(it("strategik", "phishing", 1), R) === "rad");
```

Starter faqat mavzuni tekshiradi, shuning uchun darajasi mos kelmaydigan yozuvni ham beradi va eskirganini sezmaydi.

## Qachon qo'llamaslik kerak

**Asos yo'q bo'lsa TI'dan boshlamang.** Log yig'ilmasa, aktiv inventari bo'lmasa, navbatchi alertlarni ko'rmasa, eng yaxshi intelligence ham hech narsani o'zgartirmaydi. Avval 4-darsdagi aktivlar va 9-21-darslardagi telemetriya.

**Har feed'ni avtomatik blokga ulamang.** Manbasi noma'lum yoki eskirgan qiymat ish to'xtashiga sabab bo'lishi mumkin. Blok va alert qarorini 74 va 76-darslar ko'radi.

**Attribution'ni mahsulotning markaziga qo'ymang.** Kichik jamoaga "kim qildi" emas, "biz himoyalanganmizmi va nima tekshiramiz" kerak (77-darsda batafsil).

**Uzun hisobotni hamma uchun yozmang.** Navbatchiga bir sahifalik kartochka, rahbarga bir xatboshi yetadi.

**TI'ni kuzatuvni kengaytirish bahonasiga aylantirmang.** Xodimlar haqida ma'lumot yig'ish uchun alohida maqsad va vakolat kerak (2-dars). Tashqaridan olingan ma'lumotda ham boshqa odamlarga tegishli shaxsiy qiymatlar bo'lishi mumkin.

## Amalda nima qilish kerak

- uchta-beshta PIR yozing, har biriga egasi, darajasi va yaroqlilik muddatini qo'shing;
- har PIR uchun qaysi ichki log javob bera olishini tekshiring, yo'qlarini bo'shliq sifatida yozing;
- har manbani ulashdan oldin moslik va zararli moslik ulushini tarixiy loglarda o'lchang;
- har mahsulotda ishonch darajasi, manba va keyingi qadam bo'lsin;
- oyda bir marta iste'molchidan "qaysi yozuv qarorni o'zgartirdi" deb so'rang va natijani manbalarga qaytaring.

## Xulosa

- TI qarorga xizmat qiladi: avval kim va qaysi qaror, keyin manba.
- Ma'lumot kontekst va tahlildan o'tgandagina intelligence bo'ladi.
- Strategik, operatsion va taktik daraja iste'molchi va muddat bilan farqlanadi; chegaralar qat'iy standart emas.
- Sikl feedback bilan yopiladi, aks holda shovqin takrorlanadi.
- Moslik soni foyda o'lchovi emas: laboratoriyada eng ko'p mos kelgan qiymat birorta ham zararli hodisa bermadi.
- Keyingi dars eng ko'p almashiladigan mahsulot, IOC, va uning qancha yashashini ko'rib chiqadi.
