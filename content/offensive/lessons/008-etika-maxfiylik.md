---
n: 8
slug: etika-maxfiylik
title: "Etika, maxfiylik va mijoz ma'lumotlari bilan ishlash"
summary: "Ruxsat borligi hamma narsa mumkinligini bildirmaydi: ISC2 Code of Ethics kanonlari, shaxsga doir ma'lumot va sirlar bilan uchrashganda minimal dalil, ma'lumot hayot sikli (yig'ish, saqlash, uzatish, yo'q qilish), O'RQ-547 talablari, kutilmagan holatlar (noqonuniy kontent, oldingi buzilish izi, scope tashqarisidagi topilma) va zaiflikni oshkor qilish. Laboratoriyada redaksiyaning chegarasi va qiymatsiz dalil yozuvi ko'rsatiladi."
duration: 50
sources:
  - id: isc2-ethics
    note: "Code of Ethics: preambula va to'rtta kanon"
  - id: lex-pdp
    note: "O'RQ-547: ta'rif, zarur va yetarli hajm, egasizlantirish, maqsad, himoya va saqlash joyi moddalari (AppSec 96-darsidagi tekshirilgan matn bo'yicha)"
  - id: nist-800-115
    note: "Qisqacha mazmun va mundarija: texnik ma'lumotni yig'ish, saqlash, uzatish va yo'q qilish (7.4-bo'lim)"
  - id: ptes-reporting
    note: "Hisobot tuzilishi: rahbariyat uchun xulosa va texnik qism; hisobot turli o'quvchiga mo'ljallanadi"
  - id: ptes-pre
    note: "Sezgir ma'lumotga egalik qilmaslik, sxema va fayl nomi bilan isbotlash, noqonuniy kontent topilganda xabar berish"
  - id: lex-cyber
    note: "O'RQ-764 16 va 24-moddalari (2-darsdagi va AppSec 9-darsidagi tekshirilgan matn bo'yicha)"
quiz:
  - q: "Zaiflikni tasdiqlash paytida ekranga haydovchilar ro'yxati (ism, telefon, guvohnoma raqami) chiqdi. Eng to'g'ri harakat qaysi?"
    options:
      - "Butun ro'yxatni saqlash: dalil qancha to'liq bo'lsa, topilma shuncha ishonchli"
      - "Qiymatlarni ko'chirmay, son va maydonlarni qayd etib, to'xtab xabar berish"
      - "Ro'yxatni o'z pochtangizga yuborib, keyin hisobot uchun redaksiya qilish"
      - "Shaxsiy ma'lumot bo'lgani uchun hech narsa yozmay, topilmani chiqarib tashlash"
    answer: 1
    explain: "Topilmani isbotlash uchun ma'lumot borligini ko'rsatish kifoya. Ko'chirish mijoz ma'lumotining yangi nusxasini yaratadi va O'RQ-547 talablari hamda 278-2-modda bo'yicha muammo bo'lishi mumkin. Topilmani yashirish esa mijozni riskda qoldiradi."
  - q: "Hisobotni avtomatik redaksiyadan o'tkazdingiz va vosita xato bermadi. Keyingi qadam?"
    options:
      - "Darhol yuborish: vosita xato bermagani hammasi yashirilganini bildiradi"
      - "Fayl nomidan mijoz nomini olib tashlab, hisobotni o'zini shundayligicha yuborish"
      - "Qo'lda ko'rib chiqish: shablonga tushmagan qiymatlar qolgan bo'lishi mumkin"
      - "O'sha vositani o'sha shablonlar bilan ikkinchi marta ishlatib, keyin yuborish"
    answer: 2
    explain: "Shablonga asoslangan redaksiya pochta, telefon va kalit kabi shakllarni tutadi. Erkin matndagi ism yoki mahalliy hujjat raqami qolishi mumkin. Asosiy himoya ma'lumotni hisobotga umuman kiritmaslik."
  - q: "Sinov paytida serverda pentestdan oldin yaratilgan noma'lum admin akkaunti va g'alati jadval vazifasi topildi. Nima qilasiz?"
    options:
      - "Akkaunt va vazifani darhol o'chiraman, chunki xavfli narsa mijoz serverida turmasligi kerak"
      - "Akkaunt bilan kirib, hujumchi nima qilganini o'zim tekshiraman va keyin mijozga xulosa beraman"
      - "Testni davom ettiraman va topilgan akkaunt bilan vazifani faqat yakuniy hisobotga yozaman"
      - "Ishni to'xtatib, hech narsani o'zgartirmay, darhol mijozga xabar beraman"
    answer: 3
    explain: "Bu real buzilish izi bo'lishi mumkin. O'chirish dalilni yo'qotadi, tekshirib yurish scope va vakolatdan chiqadi, hisobotni kutish esa hujumchiga vaqt beradi. Hodisaga javob mijozning ishi."
  - q: "Zaiflik tuzatildi, siz uni konferensiyada anonim tarzda aytib bermoqchisiz, mijoz roziligi yo'q. Qaysi fikr to'g'ri?"
    options:
      - "Anonim bo'lsa mumkin, chunki mijoz nomi aytilmasa maxfiylik buzilmagan bo'ladi"
      - "Himoya choralari ko'rilishidan tashqari subyektning ruxsati ham kerak"
      - "Zaiflik tuzatilgani uchun u endi maxfiy emas va erkin aytilsa bo'ladi"
      - "CVE berilmagan bo'lsa, uni ruxsatsiz ham konferensiyada aytsa bo'ladi"
    answer: 1
    explain: "24-modda zaiflik haqidagi axborotni himoya choralari ko'rilgandan keyin va subyektning ruxsati bilan oshkor qilishga ruxsat beradi. Anonimlik ruxsat o'rnini bosmaydi, mayda tafsilotlar mijozni tanitib qo'yishi mumkin."
  - q: "Do'stingiz ishlaydigan kompaniyada xavfsizlik zaif, u \"tez bir qarab ber\" deydi. Kanonlar va qonun nuqtai nazaridan javob?"
    options:
      - "Do'st shu kompaniya xodimi bo'lgani uchun uning so'rovi ruxsat o'rnini bosadi"
      - "Passiv tekshiruv bilan cheklansam, hech qanday ruxsat va shart talab qilinmaydi"
      - "Egasining yozma ruxsatisiz tekshirmayman, rasmiy yo'lni taklif qilaman"
      - "Natijani faqat do'stimga aytib, boshqa hech kimga bermasam, tekshirishda muammo yo'q"
    answer: 2
    explain: "Xodim tizim egasi emas va ruxsat bera olmaydi. Kanonlar qonuniy va halol harakatni hamda asosiy mijozga (principal) vijdonan xizmatni talab qiladi; norasmiy tekshiruv ikkalasiga ham zid kelishi mumkin."
  - q: "Engagement yopildi. Ombordagi dalillar bilan nima qilinadi?"
    options:
      - "Shartnomadagi tartibda yo'q qilinadi yoki qaytariladi va qayd etiladi"
      - "Retest va kelajakdagi ishlar uchun muddat cheklanmasdan omborda saqlanadi"
      - "Faqat laptopdagi nusxa o'chiriladi, zaxira nusxalar ehtiyot uchun qoladi"
      - "Nomlar olib tashlanib, o'quv va portfolio uchun ommaviy namunaga aylantiriladi"
    answer: 0
    explain: "Saqlanmagan ma'lumot sizmaydi. Zaxira nusxa, kesh va chatdagi ilovalar ham nusxa: ular yodda tutilmasa, yo'q qilish to'liq emas."
task:
  title: "Qiymatsiz dalil yozuvi"
  prompt: |
    `evidence(rows)` funksiyasini yozing. `rows` - obyektlar ro'yxati (masalan model API javobi). Natija dalil yozuvi: `count` (yozuvlar soni), `fields` (barcha yozuvlarda uchragan maydon nomlari, takrorsiz va saralangan), `sensitive` (`fields` ichidan `SENSITIVE` ro'yxatidagilari, saralangan). Natijada hech qanday qiymat bo'lmasligi kerak. Starter birinchi yozuvni qiymatlari bilan qaytaradi.
  lang: ts
  starter: |
    const SENSITIVE = ["name", "phone", "license", "gps"];

    function evidence(rows: Record<string, unknown>[]) {
      // TODO: qiymat emas, son va maydon nomlari
      return { count: rows.length, fields: Object.keys(rows[0] ?? {}), sensitive: [] as string[], sample: rows[0] };
    }

    console.log(evidence([{ name: "O'quv Haydovchi 1", phone: "+998 90 000 00 01", plate: "01A001AA" }]));
  solution: |
    const SENSITIVE = ["name", "phone", "license", "gps"];

    function evidence(rows: Record<string, unknown>[]) {
      const fields = [...new Set(rows.flatMap((r) => Object.keys(r)))].sort();
      return { count: rows.length, fields, sensitive: fields.filter((f) => SENSITIVE.includes(f)) };
    }

    console.log(evidence([{ name: "O'quv Haydovchi 1", phone: "+998 90 000 00 01", plate: "01A001AA" }]));
  solutionNotes: |
    - `sample` maydoni olib tashlanadi: bitta yozuv ham shaxsga doir ma'lumot.
    - Maydonlar barcha yozuvlardan yig'iladi: ba'zi yozuvlarda qo'shimcha sezgir maydon bo'lishi mumkin.
    - `sensitive` kichik o'quv ro'yxatiga tayanadi; real ishda u mijozning ma'lumot tasnifidan olinadi.
  checklist:
    - "natijada hech bir qiymat yo'q"
    - "fields barcha yozuvlardan, takrorsiz va saralangan"
    - "sensitive fields ichidan tanlangan"
    - "bo'sh ro'yxatda count 0"
---

## Muammo

Avtopark'ning mijozlar API'sida ruxsat tekshiruvi buzuq: bitta mijoz boshqasining haydovchilarini ko'ra oladi. Bu jiddiy topilma va uni isbotlash kerak. Javobda ismlar, telefonlar, guvohnoma raqamlari va GPS izlari turibdi. Keyingi besh daqiqada pentester qiladigan ish texnik mahoratga emas, qarorga bog'liq: nechta yozuvni ko'radi, nimani saqlaydi, kimga aytadi.

Xuddi shunday paytlar ko'p: konfiguratsiya faylida administrator paroli, serverda xodimning shaxsiy hujjatlari, rahbar pochtasining nusxasi, sinovdan oldin kimdir qoldirgan noma'lum akkaunt. RoE bunday holatlarning hammasini oldindan sanab chiqa olmaydi. Ruxsat "shu tizimni sinash mumkin" deydi, "ko'rgan narsangiz bilan xohlaganingizni qiling" demaydi. Yomon qaror esa topilmaning o'zidan katta zarar keltiradi: mijoz ma'lumoti pentester orqali sizadi, odamlarning shaxsiy hayoti buziladi, kasbga ishonch yo'qoladi.

## Asosiy g'oya

### Kasb etikasi kanonlari

ISC2 Code of Ethics sertifikatlangan mutaxassislar uchun majburiy, boshqalar uchun yaxshi yo'nalish. U to'rtta kanondan iborat:

| Kanon (mazmuni) | Pentestda nimani anglatadi |
|---|---|
| Jamiyat, umumiy manfaat, ishonch va infratuzilmani himoya qilish | Odamlarga zarar yetkazadigan sinovni qilmaslik, kritik riskni darhol aytish |
| "Act honorably, honestly, justly, responsibly, and legally." - halol va qonuniy harakat qilish | Qonun va scope chegarasi, hisobotda bo'rttirmaslik va yashirmaslik |
| Asosiy tomonlarga (principals) vijdonan va malakali xizmat | Maxfiylik, malakangiz yetmaydigan ishni ochiq aytish |
| Kasbni rivojlantirish va himoya qilish | Bilim ulashish, lekin mijoz tafsilotlarisiz |

Kanonlar tayyor javob bermaydi, ular ziddiyatni ko'rishga yordam beradi. Masalan mijoz "bu kritik topilmani hisobotga yozmang, auditorlar ko'radi" desa, asosiy tomonga xizmat halollikni bekor qilmaydi: topilma yoziladi, uni qanday tuzatish rejasi bilan birga berish mumkin.

### Beshta ish qoidasi

1. **Zarur bo'lgandan ortiq ko'rmang.** Zaiflikni isbotlash uchun bitta javob shakli yetsa, ikkinchisini so'ramang.
2. **Qiymatni ko'chirmang.** Sonini, maydon nomlarini, huquqlarni yozing. PTES ham shaxsiy va sog'liq ma'lumotiga egalik qilmaslikni, kirishni baza sxemasi yoki fayl huquqlari bilan, faylni ochmasdan nomi bilan ko'rsatishni maslahat beradi.
3. **Sirni ishlatmang, xabar qiling.** Topilgan parol yoki kalit avtomatik ravishda ruxsat doirasini kengaytirmaydi. Uni sinash faqat RoE'da yozilgan bo'lsa.
4. **Ko'rganingizni muhokama qilmang.** Maosh, shaxsiy yozishma, xodimning xatosi - ishga aloqasi bo'lmasa, umuman tilga olinmaydi.
5. **Shubhada to'xtang va so'rang.** Favqulodda aloqa aynan shu uchun RoE'da turadi.

## Chuqurroq: ma'lumot, qonun va kutilmagan holatlar

### Shaxsga doir ma'lumot

O'zbekistonda asosiy hujjat O'RQ-547 (Shaxsga doir ma'lumotlar to'g'risida). AppSec kursining 96-darsida uning matni tahlil qilingan; pentester uchun ahamiyatli nuqtalar:

| Modda | Mazmuni | Engagement'da |
|---|---|---|
| 4 | Jismoniy shaxsga taalluqli yoki uni identifikatsiya qiladigan axborot shaxsga doir ma'lumot; ishlov berish juda keng tushuncha | Skrinshot, log va hisobotdagi nusxa ham ishlov |
| 10 va 19 | Hajm zarur va yetarli; foydalanish bildirilgan maqsadga mos | "Har ehtimolga qarshi" nusxa olinmaydi |
| 16 | Egasizlantirishdan keyin subyektni aniqlab bo'lmaydi | Ismni almashtirib ID yoki telefon qoldirish yetmaydi |
| 27 va 28 | Himoya choralari va maxfiylik | Dalil ombori shifrlangan va cheklangan |
| 27-1 | Ayrim toifalarni saqlash joyi bo'yicha talab | Dalilni chet eldagi bulutga qo'yishdan oldin tekshiriladi |

Javobgarlik Ma'muriy kodeksning 46-2 va Jinoyat kodeksining 141-2-moddalarida nazarda tutilgan. Aniq vaziyatda kim operator, kim ma'lumotni uning topshirig'i bilan qayta ishlayotgani shartnomada va huquqshunos bilan aniqlanadi: bu kurs yuridik xulosa bermaydi.

### Ma'lumot hayot sikli

NIST SP 800-115 baholash davomida texnik ma'lumotni yig'ish, saqlash, uzatish va yo'q qilishni to'g'ri boshqarishni talab qiladi. Har bosqich uchun savol:

- **Yig'ish:** bu bayt topilmani isbotlash uchun kerakmi?
- **Saqlash:** qayerda, shifrlanganmi, kim o'qiy oladi?
- **Uzatish:** qaysi kanal, kimga, hisobotning qaysi nusxasi?
- **Yo'q qilish:** qachon, qanday, zaxira nusxa va chat ilovalari bilan birgami?

Hisobot ham sezgir hujjat: unda mijozni buzish xaritasi bor. PTES hisobotni rahbariyat uchun xulosa va texnik qismga ajratadi; kursning tavsiyasi: har qismni faqat unga muhtoj odamlar olsin.

### Kutilmagan holatlar

| Holat | Birinchi harakat |
|---|---|
| Real buzilish izi (noma'lum akkaunt, jarayon, begona fayl) | Shu tizimda to'xtash, o'zgartirmaslik, darhol xabar |
| Aniq noqonuniy kontent | To'xtash, nusxalamaslik; qonunda talab qilingan tartibda huquqni muhofaza organlari va mijozga xabar |
| Kritik zaiflik, hozir ekspluatatsiya qilinishi mumkin | Hisobotni kutmasdan xabar |
| Scope tashqarisidagi tizimda zaiflik ko'rindi | Sinamaslik; mijozga aytish, egasiga xabarni kelishish |
| Xizmat sinovdan keyin ishlamay qoldi | Sinovni to'xtatish, logbook bilan aloqa odamiga xabar |
| Manfaatlar to'qnashuvi (masalan o'zingiz qurgan tizim) | Oldindan yozma bildirish, kerak bo'lsa ishni boshqaga berish |

PTES noqonuniy kontent topilsa, darhol huquqni muhofaza organlariga, keyin mijozga xabar berishni tavsiya qiladi. Aniq tartib mamlakat qonuniga bog'liq, shuning uchun uni shartnoma bosqichida huquqshunos bilan yozib oling.

### Zaiflikni oshkor qilish

Topilma mijozniki va sirligicha qoladi. O'RQ-764 24-moddasi zaiflik haqidagi axborotni himoya choralari ko'rilgandan keyin va kiberxavfsizlik subyektining ruxsati bilan oshkor qilishga yo'l qo'yadi (2-dars). Uchinchi tomon mahsulotida yangi zaiflik topilsa, ishlab chiqaruvchiga kelishilgan kanal orqali xabar beriladi; tartib 94-darsda.

### Ssenariy: haydovchilar ro'yxati ochilib qoldi

Muammo bo'limidagi vaziyatni qadamlab ko'ramiz.

1. **To'xtash.** Javob boshqa mijozga tegishli yozuvlarni qaytargani ko'rindi. Zaiflik shu bilan isbotlandi. Sahifalash bo'yicha davom etish yoki boshqa identifikatorlarni sinash yangi dalil bermaydi, faqat ko'rilgan ma'lumot hajmini oshiradi.
2. **Yozish.** Vaqt, sinov akkaunti va uning roli, endpoint, javob kodi, qaytgan yozuvlar soni va maydon nomlari logbook'ga tushadi. Javob tanasi vosita tarixida qolgan bo'lsa, u ham nusxa: tarixdan o'chiriladi yoki shifrlangan omborga ko'chiriladi va bu qayd etiladi.
3. **Xabar berish.** Kritik topilma hisobotni kutmaydi. Aloqa odamiga kelishilgan shifrlangan kanal orqali qisqa xabar yuboriladi: nima, qayerda, qachon kuzatildi, qancha ma'lumot ko'rildi, vaqtinchalik chora. Xabarning o'zida ism va telefon bo'lmaydi.
4. **Davomini kelishish.** Mijoz ta'sir doirasini o'zi aniqlamoqchi bo'lsa, o'z loglari va bazasidan foydalanadi. Pentester buning uchun ko'proq yozuv yig'ishi shart emas.
5. **Retest.** Tuzatilgach, o'sha so'rov sinov akkauntlari bilan qayta yuboriladi va rad javobi qayd etiladi (93-dars).

Ikkinchi mijoz o'rnida ham pentester yaratgan ikkita sinov tenanti bo'lsa, butun isbot real odamlarning ma'lumotiga tegmasdan o'tadi. Shuning uchun RoE bosqichida ikkita sinov tenanti so'raladi.

## Misol: redaksiya va qiymatsiz dalil

Bu darsda hech qanday nishonga so'rov yuborilmaydi: hammasi matn va o'quv yozuvlari ustida.

### Avtomatik redaksiya nimani tutmaydi

Hisobot qoralamasiga tasodifan tushishi mumkin bo'lgan qiymatlarni laboratoriyadagi redaktordan o'tkazamiz.

```pt run
const report = "a.karimov@avtopark.test 10.20.10.5 haydovchi Jasur Toshev, tel +998 90 123 45 67, guvohnoma AB1234567, password=Sinov123!, kalit AKIAIOSFODNN7EXAMPLE";
const r = pt.report.redactWithStats(report);
console.log(r.text);
console.log(r.found);
const left = ["Jasur Toshev", "AB1234567", "Sinov123", "a.karimov"].filter((s) => r.text.includes(s));
console.log("redaksiyadan keyin qoldi:", left);
```

```text
a***@avtopark.test 10.20.x.x haydovchi Jasur Toshev, tel +998 ** *** ** **, guvohnoma AB1234567, password=[YASHIRILDI], kalit AKIA************MPLE
{
  "aws-key": 1,
  "secret": 1,
  "email": 1,
  "phone": 1,
  "ip": 1
}
redaksiyadan keyin qoldi: [
  "Jasur Toshev",
  "AB1234567"
]
```

Pochta, IP, telefon, parol va kalit yashirildi: ularning tanib bo'ladigan shakli bor. Ism va guvohnoma raqami qoldi. Demak avtomatik redaksiya oxirgi himoya qatlami, birinchi emas. Birinchi qatlam - qiymatni dalilga umuman kiritmaslik.

### Qiymatsiz dalil

Uchta o'ylab topilgan yozuvni kod ichida yaratamiz va dalil sifatida faqat shaklini saqlaymiz.

```pt run
const rows = [
  { name: "O'quv Haydovchi 1", phone: "+998 90 000 00 01", license: "AA0000001", gps: "41.3,69.2" },
  { name: "O'quv Haydovchi 2", phone: "+998 90 000 00 02", license: "AA0000002", gps: "41.3,69.3" },
  { name: "O'quv Haydovchi 3", phone: "+998 90 000 00 03", license: "AA0000003", gps: "39.6,66.9" },
];
const evidence = {
  endpoint: "GET /api/v1/drivers/export (model)",
  records: rows.length,
  fields: Object.keys(rows[0]).join(", "),
  fingerprint: pt.hash.sha256(JSON.stringify(rows)).slice(0, 16),
};
console.log(evidence);
console.log("dalilda ism bormi:", JSON.stringify(evidence).includes("Haydovchi"));
```

```text
{
  "endpoint": "GET /api/v1/drivers/export (model)",
  "records": 3,
  "fields": "name, phone, license, gps",
  "fingerprint": "5fbd38c5033c6461"
}
dalilda ism bormi: false
```

Mijoz uchun bu yetarli: qaysi endpoint, nechta yozuv, qaysi toifadagi maydonlar. `fingerprint` retestda o'sha javob qaytayotganini solishtirishga yordam beradi. U egasizlantirish emas: qiymatlari taxmin qilinadigan kichik ma'lumotning hash'ini sinab topish mumkin, shuning uchun uni ham dalil ombori ichida saqlang.

### Mashq: dalil yozuvini tuzish

Har qanday ro'yxatdan qiymatsiz dalil yasaydigan funksiya yozing.

```pt run
const SENSITIVE = ["name", "phone", "license", "gps"];

function evidence(rows: Record<string, unknown>[]) {
  // TODO: qiymat emas, son va maydon nomlari
  return { count: rows.length, fields: Object.keys(rows[0] ?? {}), sensitive: [] as string[], sample: rows[0] };
}

console.log(evidence([{ name: "O'quv Haydovchi 1", phone: "+998 90 000 00 01", plate: "01A001AA" }]));
```

```pt test
const data = [
  { plate: "01A001AA", phone: "+998 90 000 00 11" },
  { plate: "01A002AA", phone: "+998 90 000 00 12", license: "BB0000012" },
];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
check("yozuvlar soni", () => evidence(data).count === 2);
check("maydonlar barcha yozuvlardan va saralangan", () => same(evidence(data).fields, ["license", "phone", "plate"]));
check("sezgir maydonlar", () => same(evidence(data).sensitive, ["license", "phone"]));
check("hech bir qiymat chiqmaydi", () => !["01A001AA", "000 00 11", "BB0000012"].some((v) => JSON.stringify(evidence(data)).includes(v)));
check("bo'sh ro'yxat", () => evidence([]).count === 0 && evidence([]).fields.length === 0);
```

## Qachon qo'llamaslik kerak

**Minimal dalil "dalilsiz topilma" degani emas.** Juda kam yozilsa, mijoz topilmani takrorlay olmaydi va rad etadi. So'rov, vaqt, akkaunt roli, javob kodi va javob shakli qolishi kerak.

**Redaksiyani asl dalil ustida qilmang.** Hisobot uchun nusxa redaksiya qilinadi. Asl dalil kerak bo'lsa, u cheklangan omborda, yo'q qilish muddati bilan turadi. Umuman kerak bo'lmasa, olinmaydi.

**"Ta'sirni ko'rsatish" uchun odamlarning ma'lumotini ko'rsatmang.** Rahbarga uning o'z maoshini yoki yozishmasini ko'rsatish e'tiborni oladi, lekin ishonchni va ehtimol qonunni buzadi. Kirish darajasi huquq ro'yxati yoki sintetik yozuv bilan ko'rsatiladi.

**Etikani shartnoma o'rnida ishlatmang va shartnomani etika o'rnida ham.** "Yaxshi niyatda edim" ruxsat bermaydi. "Shartnomada taqiqlanmagan" esa zararli harakatni to'g'ri qilmaydi.

**Real shaxsiy ma'lumotni o'quv va namuna uchun ishlatmang.** Laboratoriya, slayd va maqolada sintetik ma'lumot ishlatiladi. Oldingi mijoz hisobotidan "namuna" yasash ham shu qoidaga zid.

## Himoyachi nuqtai nazaridan

Mijoz pentester ko'radigan ma'lumotni oldindan kamaytira oladi: sinov uchun sintetik yozuvli muhit, alohida sinov akkauntlari, imkon bo'lsa production o'rniga nusxa. Bu eng ishonchli nazorat, chunki mavjud bo'lmagan ma'lumot sizmaydi.

Sinov akkauntlarining so'rovlari alohida belgilanadi va loglanadi. Shunda engagement'dan keyin ikki savolga javob beriladi: sinov qaysi yozuvlarga tegdi va shu vaqtda boshqa hech kim o'sha zaiflikdan foydalanganmi. Ikkinchisi muhim: ruxsat tekshiruvi buzuqligi pentestgacha ham mavjud bo'lgan, shuning uchun eski loglarda boshqa mijozning identifikatorlariga so'rovlar qidiriladi. Haqiqiy foydalanish izi topilsa, bu hodisa: O'RQ-764 16-moddasi kiberxavfsizlik subyektlarini vakolatli organni xabardor qilish va raqamli izlarni saqlashga majbur qiladi.

Shartnomaga yoziladiganlar: maxfiylik muddati, dalilni saqlash joyi va muddati, yo'q qilish tasdig'i, subpudratchilar, hodisa topilsa aloqa tartibi. Hisobotga esa "sinov davomida ko'rilgan sezgir ma'lumot" bo'limi: qaysi toifa, qancha, saqlandimi, yo'q qilinganmi.

## Xulosa

- Ruxsat sinashga beriladi, ko'rilgan ma'lumotni ko'chirish, ishlatish yoki muhokama qilishga emas.
- Dalil son, maydon nomi, huquq va vaqtdan tuziladi; qiymat va sir ko'chirilmaydi.
- Avtomatik redaksiya ism va hujjat raqami kabi qiymatlarni o'tkazib yuborishi mumkin, shuning uchun qo'lda ko'rib chiqish shart.
- Ma'lumotning butun hayot sikli (yig'ish, saqlash, uzatish, yo'q qilish) shartnomada va logbook'da aks etadi.
- Buzilish izi, noqonuniy kontent yoki kritik risk hisobotni kutmaydi: to'xtang va xabar bering; oshkor qilish faqat ruxsat bilan.
