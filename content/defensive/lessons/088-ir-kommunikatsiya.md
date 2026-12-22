---
n: 88
slug: ir-kommunikatsiya
title: "Hodisa kommunikatsiyasi: rahbariyat, mijozlar, regulyator va jamoa"
summary: "Hodisa paytida kimga, qachon, nima deyiladi: NIST SP 800-61r3 dagi kommunikatsiya turlari, tasdiqlangan fakt va taxminni ajratish, yangilanish ritmi, out-of-band kanal va 2-darsdagi xabar berish majburiyatlari. Laboratoriyada xabar loyihasi tekshiriladi va faktlar ro'yxatidan mijoz xabari yig'iladi."
duration: 45
sources:
  - id: nist-61r3
    note: "RS.CO va RC.CO: hodisa kommunikatsiyasining turlari, tomonlarni xabardor qilish, tiklanish holatini yetkazish"
  - id: pagerduty-response
    note: "External Communication Guidelines: oldindan kelishilgan mezon, shablon, dastlabki xabar va yangilanish oralig'i (PagerDuty amaliyoti)"
  - id: lex-cyber
    note: "O'RQ-764 11, 16, 24, 28, 30-moddalar; 2-darsdagi o'qish orqali"
  - id: lex-pdp
    note: "O'RQ-547 va VMQ-415 4-bandi; 2-darsdagi o'qish orqali"
quiz:
  - q: "Hodisaning 20-daqiqasi. Mijoz so'rayapti: \"ma'lumotlarim sizib chiqdimi?\". Loglar hali tekshirilmagan. Qaysi javob to'g'ri?"
    options:
      - "Hozircha ma'lumot chiqmagan, xavotirga o'rin yo'q, o'zimiz yozamiz"
      - "Ta'sir hali aniqlanmadi; keyingi xabar aytilgan vaqtda bo'ladi"
      - "Ehtimol chiqmagan: bunday hodisada hujumchi mijoz ma'lumotiga tegmaydi"
      - "Tekshiruv tugamaguncha javob yo'q, keyin hisobot yuboramiz"
    answer: 1
    explain: "Isbotlanmagan mutlaq da'vo ham, taxmin ham keyin qaytarib olinadi. Jim turish mijozni boshqa manbadan eshitishga qoldiradi. Aniq \"hali aniqlanmadi\" va va'da qilingan vaqt - tasdiqlangan ma'lumot."
  - q: "Hodisa korporativ pochta akkauntining buzilishi. Jamoa muhokamani shu pochta va unga bog'langan chatda yuritmoqda. Asosiy xavf nima?"
    options:
      - "Buzilgan akkauntdan yuborilgan xatlar kechikib boradi"
      - "Muhokama loglarni ko'paytirib, kerakli yozuvlarni ko'mib yuboradi"
      - "Hujumchi rejani o'qib, javob choralaridan oldinroq harakat qilishi mumkin"
      - "Xavf yo'q: chat shifrlangani uchun begona o'qiy olmaydi"
    answer: 2
    explain: "Kanal tekshirilayotgan akkauntga bog'liq bo'lsa, uni hujumchi ham ko'rishi mumkin. Transport shifrlanishi akkaunt egasidek kirgan odamdan himoya qilmaydi."
  - q: "Tashkilot chet elga uzatgan shaxsga doir ma'lumot sizib chiqqani aniqlandi. 2-darsga ko'ra muddat qanday?"
    options:
      - "Muddat yo'q: hisobot tekshiruv yakunlangach yoki oy oxirida beriladi"
      - "Har qanday kiberhodisa uchun yagona 72 soatlik xabar muddati bor"
      - "Faqat shaxs shikoyat qilsa, shikoyatdan boshlab 30 kun ichida"
      - "VMQ-415 4-band: 24 soatda xabar, 72 soatda sabablar va choralar"
    answer: 3
    explain: "Bu aynan chet elga uzatilgan ma'lumot holati. O'RQ-764 16-moddasidagi xabardor qilishda muddat matnda yozilmagan, shuning uchun 24 va 72 soatni umumiy hodisalarga ko'chirmang."
  - q: "Rahbariyatga yangilanish yoziladi. Qaysi mazmun eng foydali?"
    options:
      - "Barcha IP, hash va Event ID ro'yxati, rahbar dalilni o'zi baholashi uchun"
      - "Ta'sir va ishonch darajasi, qilingan ish, kerakli qaror, keyingi vaqt"
      - "\"Ishlayapmiz\" degan xabar, qolgani tergov tugagach hisobotda"
      - "Xato qilgan xodimning ismi va unga taklif qilinayotgan chora"
    answer: 1
    explain: "Rahbar qaror qabul qiladi: unga ta'sir, noaniqlik va so'ralayotgan qaror kerak. Texnik ro'yxat texnik kanalga, ayblov esa hech qayerga kirmaydi."
  - q: "Va'da qilingan yangilanish vaqti keldi, lekin yangi fakt yo'q. Nima qilinadi?"
    options:
      - "Holat o'zgarmagani, nima tekshirilayotgani va keyingi vaqt yuboriladi"
      - "Yangi fakt chiqquncha kutiladi: bo'sh xabar ishonchni kamaytiradi"
      - "Eng ehtimolli sabab taxmin sifatida yozib yuboriladi"
      - "Ritm bekor qilinib, tiklanishdan keyin yakuniy xabar beriladi"
    answer: 0
    explain: "Ritmning maqsadi ishonch va so'rovlar oqimini kamaytirish. O'tkazib yuborilgan vaqt yomon xabar sifatida o'qiladi; taxmin bilan to'ldirish esa keyin tuzatishga majbur qiladi."
task:
  title: "Faktlar ro'yxatidan mijoz xabari"
  prompt: |
    `buildNotice(facts, nextUpdate, contact)` funksiyasini yozing. U `audience: "customer"` bo'lgan xabar obyektini qaytaradi:

    - `happened`, `impact`, `actions` maydonlariga faqat shu turdagi, `status: "confirmed"` va `internal` bo'lmagan faktlar bo'shliq bilan ulanadi;
    - fakt qolmasa mos ravishda: `"Hodisa tekshirilmoqda."`, `"Ta'sir hali aniqlanmadi."`, `"Tekshiruv boshlandi."`;
    - `nextUpdate` va `contact` o'z holicha qo'yiladi.

    Natija `soc.ir.checkNotice` tekshiruvidan kamchiliksiz o'tishi kerak.
  lang: ts
  starter: |
    type Fact = { kind: "happened" | "impact" | "actions"; status: "confirmed" | "suspected"; internal?: boolean; text: string };

    function buildNotice(facts: Fact[], nextUpdate: string, contact: string) {
      // TODO: hozir hamma fakt tashqariga chiqib ketadi
      const part = (kind: Fact["kind"]) => facts.filter((f) => f.kind === kind).map((f) => f.text).join(" ");
      return { audience: "customer" as const, happened: part("happened"), impact: part("impact"), actions: part("actions"), nextUpdate, contact };
    }

    const facts: Fact[] = [
      { kind: "happened", status: "confirmed", text: "Xodim akkauntiga begona kirish aniqlandi." },
      { kind: "happened", status: "confirmed", internal: true, text: "b.aliyev akkaunti 203.0.113.200 dan ochilgan." },
      { kind: "impact", status: "suspected", text: "Mijoz ma'lumoti chiqqan bo'lishi mumkin." },
      { kind: "actions", status: "confirmed", text: "Sessiyalar bekor qilindi." },
    ];
    console.log(buildNotice(facts, "2026-03-03 18:00 UTC", "security@avtopark.test"));
  solution: |
    type Fact = { kind: "happened" | "impact" | "actions"; status: "confirmed" | "suspected"; internal?: boolean; text: string };

    function buildNotice(facts: Fact[], nextUpdate: string, contact: string) {
      const part = (kind: Fact["kind"], empty: string) =>
        facts.filter((f) => f.kind === kind && f.status === "confirmed" && !f.internal).map((f) => f.text).join(" ") || empty;
      return {
        audience: "customer" as const,
        happened: part("happened", "Hodisa tekshirilmoqda."),
        impact: part("impact", "Ta'sir hali aniqlanmadi."),
        actions: part("actions", "Tekshiruv boshlandi."),
        nextUpdate,
        contact,
      };
    }

    const facts: Fact[] = [
      { kind: "happened", status: "confirmed", text: "Xodim akkauntiga begona kirish aniqlandi." },
      { kind: "happened", status: "confirmed", internal: true, text: "b.aliyev akkaunti 203.0.113.200 dan ochilgan." },
      { kind: "impact", status: "suspected", text: "Mijoz ma'lumoti chiqqan bo'lishi mumkin." },
      { kind: "actions", status: "confirmed", text: "Sessiyalar bekor qilindi." },
    ];
    console.log(buildNotice(facts, "2026-03-03 18:00 UTC", "security@avtopark.test"));
  solutionNotes: |
    - Filtr ikki shartli: tasdiqlangan va tashqariga chiqishi mumkin. Bittasi yetmaydi.
    - Bo'sh bo'lim o'rniga aniq matn: bo'sh joy ham, to'qilgan javob ham noto'g'ri.
    - `checkNotice` shakl tekshiruvi. Matn rost ekanini u bilmaydi, uni odam tasdiqlaydi.
  checklist:
    - "Faqat tasdiqlangan faktlar kiradi"
    - "Ichki identifikator tashqi xabarga chiqmaydi"
    - "Noma'lum ta'sir ochiq aytiladi"
    - "Keyingi yangilanish vaqti va aloqa bor"
---

## Muammo

Seshanba kuni 18:13 da Avtopark SOC'i Nilufar Yusupova akkauntiga push so'rovlari seriyasidan keyin begona kirish bo'lganini ko'radi. 18:30 da direktor chatda so'raydi: "Nima bo'ldi?". 18:35 da dispetcher xizmati boshlig'i mijoz savoliga o'zicha javob beradi: "hech narsa sizmagan". 19:00 da texnik kanalda uch xil versiya yuribdi. Ertalab ma'lum bo'ladiki, akkauntdan pochta qoidasi yaratilgan va "hech narsa sizmagan" degan gapni qaytarib olish kerak.

Texnik javob to'g'ri borayotgan bo'lsa ham, noto'g'ri yoki kechikkan xabar alohida zarar keltiradi: rahbar noto'g'ri qaror qiladi, mijoz ishonchini yo'qotadi, qonuniy xabar muddati o'tadi, hujumchi esa sizning rejangizni o'qiydi. Kommunikatsiya hodisa javobining bir qismi: unga egasi, shabloni, ritmi va tekshiruvi kerak.

## Asosiy g'oya

NIST SP 800-61r3 hodisa kommunikatsiyasini CSF 2.0 ning `RS.CO` (javob hisoboti va aloqa) va `RC.CO` (tiklanish aloqasi) toifalariga joylashtiradi va to'rt turni ajratadi.

| Tur | Kimga | Savol |
|---|---|---|
| Incident coordination | javobda roli bor ichki va tashqi tomonlar | kim nima qilyapti |
| Incident notification | ta'sir ko'rgan mijoz, xodim, hamkor, regulyator | rasmiy xabar: nima bo'ldi |
| Public communication | jamoatchilik, ommaviy axborot vositalari | tashqariga nima deymiz |
| Incident information sharing | sohadagi boshqa jamoalar | qanday belgi va usul ko'rindi |

Bu turlarning auditoriyasi, tili va tasdiqlovchisi har xil. Bitta matnni hammaga yuborish eng ko'p uchraydigan xato. `RC.CO-03` alohida eslatadi: tiklanish holati ham kelishilgan tomonlarga yetkaziladi, ya'ni containment bilan aloqa tugamaydi.

### Uch xil bilim

Har jumla yuborilishidan oldin uch qutidan biriga tushadi:

- **tasdiqlangan fakt** - dalili bor va uni ko'rsata olasiz ("akkauntga begona manzildan kirilgan");
- **taxmin** - gipoteza ("parol phishing orqali olingan bo'lishi mumkin"): ichki texnik kanalda, gipoteza deb belgilangan holda;
- **noma'lum** - hali tekshirilmagan ("fayllar ko'chirilganmi"): tashqariga "hali aniqlanmadi" deb aytiladi.

Taxmin tashqariga chiqsa, odamlar uni fakt deb eslab qoladi. "Hech qanday ma'lumot sizmagan" kabi inkor gap ham da'vo: uni isbotlash uchun to'liq telemetriya kerak, ko'pincha u yo'q (85-darsdagi "topilmadi" cheklovi).

### Kim yozadi

83-darsdagi rollar shu yerda ishlaydi. Incident commander nima yuborilishini tasdiqlaydi, communications matnni yozadi, legal qonuniy xabarlarni belgilaydi, tahlilchi fakt beradi, lekin tashqariga o'zi yozmaydi. SOC xodimining ijtimoiy tarmoqdagi "qiziq hodisa bo'ldi" posti ham tashqi kommunikatsiya.

## Chuqurroq: ritm, kanal va majburiyatlar

### Yangilanish ritmi

Ritm oldindan belgilanadi: qaysi severity qancha vaqtda bir yangilanadi. Bu **yangilanish ritmi** so'rovlar oqimini kamaytiradi: hamma qachon javob olishini biladi va tahlilchini bezovta qilmaydi. PagerDuty o'zining xizmat uzilishlari uchun qo'llanmasida dastlabki xabarni hodisa qo'ng'irog'i boshlanganidan 5 daqiqa ichida, ta'sir doirasi haqidagi ikkinchisini yana 5 daqiqada, keyin birinchi ikki soat davomida kamida har 20 daqiqada yangilashni yozadi. Bu bitta kompaniyaning uzilish amaliyoti, xavfsizlik hodisasi uchun standart emas: akkaunt buzilishida 5 daqiqada ommaviy xabar yuborish hujumchini ogohlantirib qo'yishi mumkin. O'zingizning raqamingizni severity jadvalidan chiqaring.

Dastlabki xabar (**holding statement**) kam narsa aytadi: hodisa tekshirilmoqda, keyingi xabar qachon. Uni hodisa paytida yozmaysiz, shablon oldindan tasdiqlangan bo'ladi. Mezon ham oldindan yoziladi: qaysi mahsulot, nechta mijoz, qanday ta'sir bo'lsa tashqi xabar chiqadi.

### Kanal

Hodisa pochta, chat yoki domen akkauntlariga tegsa, shu kanallarda muhokama qilish rejangizni raqibga ko'rsatadi. Out-of-band kanal (telefon, alohida tizimdagi guruh) oldindan sinaladi. Kanalni almashtirishni kim e'lon qilishi ham rejada turadi.

### Kim kimdan eshitadi

Ritm va matndan oldin **stakeholder xaritasi** tuziladi: har tomon uchun kim bog'lanadi, qaysi kanal bilan, qaysi severity'dan boshlab va kimning tasdig'i bilan. Xaritasiz xabar ikki marta yuboriladi yoki umuman yuborilmaydi: hamma buni boshqasi qildi deb o'ylaydi.

| Tomon | Bog'lovchi | Qachon |
|---|---|---|
| Tizim va ma'lumot egalari | incident commander | scoping ularning aktiviga yetganda |
| Rahbariyat | incident commander | SEV1 va SEV2 ochilganda, qaror kerak bo'lganda |
| Legal | communications | shaxsga doir ma'lumot yoki qonuniy majburiyat ehtimoli paydo bo'lganda |
| Yetkazib beruvchi (cloud, hosting, pochta) | tech lead | ularning tizimi yoki loglari kerak bo'lganda |
| Qo'llab-quvvatlash xizmati | communications | mijoz savoli kelishidan oldin |

Oxirgi qator ko'p unutiladi. Muammodagi dispetcher boshlig'i yomon niyatli emas edi: unda savol bor, javob matni va kimga yo'naltirishni bilish yo'q edi. Qo'llab-quvvatlash xodimlariga bitta tasdiqlangan javob va murojaatni qayerga uzatish beriladi.

Tashqi tomondan kelgan so'rov ham shu xarita orqali o'tadi. O'zini mijoz, hamkor yoki tekshiruvchi deb tanishtirgan odamga hodisa tafsiloti berilmaydi, avval uning kimligi ma'lum kontakt orqali qayta tekshiriladi. Hodisa paytida shoshilinch so'rov odatiy ko'rinadi, shuning uchun tekshiruv qoidasi oldindan yozilgan bo'lishi kerak.

### Xato yuborilganda

Dastlabki ma'lumot keyin o'zgarishi normal: scoping kengayadi. Tuzatish xabari oldingisini nomlaydi, nima o'zgarganini va nega o'zgarganini aytadi ("yangi log manbasi tekshirildi"). Eski matnni jimgina almashtirish ishonchni yo'qotadi va xabarlar jurnalini buzadi. Shuning uchun har xabarda vaqt va "shu paytgacha ma'lum bo'lgani" iborasi turadi: o'quvchi uni oxirgi hukm deb o'qimaydi.

### Regulyator va mijoz oldidagi majburiyat

Bu yerda yangi huquqiy da'vo yo'q: 2-darsdagi jadval qo'llanadi.

| Holat | Kimga | Muddat |
|---|---|---|
| Kiberxavfsizlik subyektida hodisa (O'RQ-764 16) | vakolatli organ (11-modda: Davlat xavfsizlik xizmati) | modda matnida ko'rsatilmagan |
| MAI subyekti (28-modda, PQ-167) | belgilangan tartibda | "darhol" |
| Chet elga uzatilgan shaxsga doir ma'lumot sizib chiqishi (VMQ-415 4) | vakolatli organ | 24 soatda xabar, 72 soatda sabab va choralar |
| Boshqa shaxsga doir ma'lumot sizishi | O'RQ-547 da alohida xabar moddasi yo'q; 16-modda va shartnomalar | yurist aniqlaydi |

MAI hodisalari haqidagi axborot cheklangan (30-modda), zaiflik haqidagi axborot esa himoya choralaridan keyin, subyekt ruxsati bilan oshkor qilinadi (24-modda). Har hodisa kartasida "xabar kerakmi, kimga, kim qaror qildi, qachon" maydoni bo'ladi. Qaror "kerak emas" bo'lsa ham yoziladi: keyin nega yuborilmagani so'raladi. Shartnomadagi muddatlar (mijoz bilan kelishuv) qonundan qisqa bo'lishi mumkin, ularni ham reyestrga kiriting.

**Incident notification** rasmiy hujjat: yuborilgan matn, vaqt, qabul qiluvchi va tasdiqlovchi saqlanadi.

### Auditoriyaga qarab matn

- **Jamoa**: xom dalil, gipoteza belgisi bilan, vazifa egasi.
- **Rahbariyat**: biznes ta'siri, ishonch darajasi, qabul qilinishi kerak bo'lgan qaror ("serverni 2 soatga to'xtatamizmi"), keyingi vaqt.
- **Mijoz**: nima bo'ldi, unga nima tegdi, siz nima qildingiz, u nima qilsin, qayerga murojaat qilsin. Ichki host, login va IP yo'q.
- **Regulyator**: so'ralgan shakl va maydonlar, faktlar va ularning vaqti.
- **Xodimlar**: nima qilish va nima qilmaslik ("parolni portaldan almashtiring, xatdagi havoladan emas").

### Yakuniy xabar va tiklanish

Containment tugagani hodisa tugagani emas. `RC.CO` bo'yicha tiklanish holati ham yetkaziladi: qaysi xizmat qaytdi, qaysi biri hali cheklangan, foydalanuvchidan nima talab qilinadi. Yakuniy xabar to'rt narsani yopadi: nima bo'lgani (tasdiqlangan doirada), kimga qanday ta'sir qilgani, nima tuzatilgani va qoldiq xavf yoki kuzatuv davri. "Hodisa to'liq bartaraf etildi" deyishdan oldin 87-darsdagi qaytish mezoni bajarilganini tekshiring. Ildiz sabab hali tahlil qilinayotgan bo'lsa, shuni yozing va natijani qachon e'lon qilishingizni ayting. Ichki tafsilotlar 94-darsdagi tahlil hujjatida qoladi, tashqi xabarga ko'chirilmaydi.

### Qisqa shablonning skeleti

Yaxshi shablon bo'sh joylari bilan keladi, shunda tungi smenada gap tuzilmaydi, faqat fakt qo'yiladi. Ichki yangilanish uchun bir xil tartib yetadi: holat (tekshirilmoqda, cheklandi, tiklanmoqda), oxirgi yangilanishdan beri nima o'zgardi, hozir nimani bilamiz, nimani bilmaymiz, kimdan qanday qaror kutilyapti, keyingi yangilanish qachon. Rahbar har safar bir joydan bir narsani topadi va oldingi xabar bilan solishtira oladi. Smena almashganda shu oxirgi xabar topshirishning birinchi sahifasi bo'ladi (6-dars).

## Misol: xabar loyihasini tekshirish

`soc.ir.checkNotice` xabar loyihasining shaklini tekshiradi: bo'limlar, taxmin so'zlari, mutlaq da'vo va tashqi xabardagi ichki identifikatorlar. Bu modelning qisqa ro'yxati, u matnning rostligini bilmaydi.

```soc run
const yomon = {
  audience: "customer" as const,
  happened: "Ehtimol b.aliyev akkaunti 10.20.10.104 dan buzilgan",
  impact: "Hech qanday ma'lumot sizmagan",
};
const yaxshi = {
  audience: "customer" as const,
  happened: "Xodim pochta akkauntiga begona kirish aniqlandi.",
  impact: "Mijoz ma'lumotiga ta'sir hali aniqlanmadi.",
  actions: "Sessiyalar bekor qilindi, pochta qoidalari tekshirildi.",
  nextUpdate: "2026-03-03 20:00 UTC",
  contact: "security@avtopark.test",
};
console.log(soc.ir.checkNotice(yomon));
console.log("yaxshi:", soc.ir.checkNotice(yaxshi).length, "ta kamchilik");
```

```text
[
  "bo'lim yo'q: actions",
  "bo'lim yo'q: nextUpdate",
  "bo'lim yo'q: contact",
  "taxmin so'zi: ehtimol (tasdiqlanganini yozing, noma'lumni \"hali aniqlanmadi\" deng)",
  "isbotlab bo'lmaydigan mutlaq da'vo",
  "tashqi xabarda ichki identifikator: b.aliyev, 10.20.10.104"
]
yaxshi: 0 ta kamchilik
```

Birinchi loyihadagi muammolarning hammasi mashinada topiladigan turdan: yetishmayotgan bo'limlar, taxmin so'zi, mutlaq da'vo va ichki identifikator. Lekin "Sessiyalar bekor qilindi" jumlasi rost bo'lmasa, tekshiruv buni sezmaydi: fakt egasi tasdiqlashi shart.

Ikkinchi blok va'da qilingan yangilanishlarni kuzatadi. Ritm qiymatlari jamoa parametri sifatida berilgan.

```soc run
const cadenceMin = { SEV1: 30, SEV2: 60, SEV3: 240 };
const boshlandi = soc.time.parse("2026-03-03T18:15:00Z");
const yuborilgan = ["18:20", "18:50", "20:05"].map((h) => soc.time.parse(`2026-03-03T${h}:00Z`));
let oldingi = boshlandi;
for (const t of yuborilgan) {
  const kechikish = (t - oldingi) / 60 - cadenceMin.SEV2;
  console.log(soc.time.iso(t).slice(11, 16), kechikish > 0 ? `kechikdi ${kechikish} daqiqa` : "vaqtida");
  oldingi = t;
}
```

```text
18:20 vaqtida
18:50 vaqtida
20:05 kechikdi 15 daqiqa
```

Uchinchi yangilanish ritmdan chiqib ketgan. Amalda buni hodisa kartasidagi taymer va zaxira kishi hal qiladi: communications band bo'lsa, kim "o'zgarish yo'q" xabarini yuboradi.

### Mashq: faktlardan mijoz xabari

Tahlilchi faktlarni holati bilan yozadi. Ulardan tashqariga chiqadigan xabarni yig'ing: faqat tasdiqlangan va ichki bo'lmagan fakt kiradi.

```soc run
type Fact = { kind: "happened" | "impact" | "actions"; status: "confirmed" | "suspected"; internal?: boolean; text: string };

function buildNotice(facts: Fact[], nextUpdate: string, contact: string) {
  // TODO: hozir hamma fakt tashqariga chiqib ketadi
  const part = (kind: Fact["kind"]) => facts.filter((f) => f.kind === kind).map((f) => f.text).join(" ");
  return { audience: "customer" as const, happened: part("happened"), impact: part("impact"), actions: part("actions"), nextUpdate, contact };
}

const facts: Fact[] = [
  { kind: "happened", status: "confirmed", text: "Xodim akkauntiga begona kirish aniqlandi." },
  { kind: "happened", status: "confirmed", internal: true, text: "b.aliyev akkaunti 203.0.113.200 dan ochilgan." },
  { kind: "impact", status: "suspected", text: "Mijoz ma'lumoti chiqqan bo'lishi mumkin." },
  { kind: "actions", status: "confirmed", text: "Sessiyalar bekor qilindi." },
];
console.log(buildNotice(facts, "2026-03-03 18:00 UTC", "security@avtopark.test"));
```

```soc test
const F = (kind, text, status = "confirmed", internal = false) => ({ kind, text, status, internal });
const run = (list) => buildNotice(list, "19:00 UTC", "security@avtopark.test");
check("taxmin tashqariga chiqmaydi", () => !run([F("impact", "Balki chiqqan.", "suspected")]).impact.includes("chiqqan"));
check("ichki fakt chiqmaydi", () => !run([F("happened", "fs01 buzildi.", "confirmed", true)]).happened.includes("fs01"));
check("bo'sh bo'limlar uchun aniq matn", () => { const n = run([]); return n.happened === "Hodisa tekshirilmoqda." && n.impact === "Ta'sir hali aniqlanmadi." && n.actions === "Tekshiruv boshlandi."; });
check("tasdiqlangan faktlar ulanadi", () => run([F("actions", "Birinchi."), F("actions", "Ikkinchi.")]).actions === "Birinchi. Ikkinchi.");
check("checkNotice kamchilik topmaydi", () => soc.ir.checkNotice(run([F("happened", "Akkauntga begona kirish aniqlandi."), F("impact", "Ehtimol katta zarar.", "suspected")])).length === 0);
```

## Qachon qo'llamaslik kerak

**Har alert uchun hodisa kommunikatsiyasini ishga tushirmang.** False positive yoki benign true positive uchun rahbariyatga ko'tarilgan xabar charchoq va ishonchsizlik beradi. Mezon severity jadvalida turadi.

**Shablonni ko'r-ko'rona yubormang.** Dastlabki matn tayyor bo'lsa ham, mahsulot, vaqt va ta'sir tekshiriladi.

**Shoshilish bilan containment'ni ochib qo'ymang.** Tashqi e'lon hujumchi hali ichkarida bo'lganda unga sizni ko'rganingizni bildiradi (86-darsdagi erta signal). Qonuniy muddat bo'lsa, legal bilan birga matn va vaqt hal qilinadi, majburiyat kechiktirilmaydi.

**Maxfiylik bilan yashirishni aralashtirmang.** Texnik tafsilot (qaysi zaiflik ochiq) cheklanadi, ta'sir ko'rgan odamga uni himoya qiladigan ma'lumot esa beriladi.

**Tekshiruv funksiyasiga tayanib qolmang.** Kalit so'z ro'yxati yumshoq taxminni ("aftidan", "ko'rinishidan") o'tkazib yuborishi mumkin. Inson o'qishi majburiy.

## Amalda nima qilish kerak

- uchta shablonni oldindan yozing va tasdiqlating: dastlabki, yangilanish, yakuniy;
- severity bo'yicha ritm, tasdiqlovchi va kanal jadvalini IR rejaga kiriting;
- hodisa kartasida xabarlar jurnali yuriting: matn, vaqt, kimga, kim tasdiqladi;
- regulyator va shartnoma muddatlarini legal bilan reyestr qiling, kontaktlarni yilda sinang;
- tabletop mashqida (83-dars) bitta inject jurnalist qo'ng'irog'i yoki mijoz savoli bo'lsin;
- har yangilanishda "nimani bilmaymiz" bandini qoldiring.

## Xulosa

- Kommunikatsiya to'rt turga bo'linadi: muvofiqlashtirish, rasmiy xabar, ommaviy aloqa va ma'lumot almashish.
- Tashqariga faqat tasdiqlangan fakt chiqadi; noma'lum narsa "hali aniqlanmadi" deb aytiladi.
- Ritm va shablon hodisadan oldin kelishiladi; yangilik bo'lmasa ham va'da qilingan xabar yuboriladi.
- Qonuniy muddatlar 2-darsdagi jadvaldan olinadi va har hodisada qaror yoziladi.
- Keyingi darsdan boshlab playbook'lar: birinchisi akkaunt buzilishi.
