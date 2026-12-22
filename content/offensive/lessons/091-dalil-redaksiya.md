---
n: 91
slug: dalil-redaksiya
title: "Dalil va skrinshotlar: maxfiy ma'lumotni yashirish"
summary: "Hisobot dalilida sir va shaxsiy ma'lumot qolmasligi: avval kam yig'ish, keyin yashirish. Ruxsat ro'yxati va taqiq ro'yxati yondashuvi, maskalash, pseudonim va anonimlashtirish farqi, NIST SP 800-122 ta'riflari, skrinshotdagi yashirin qatlamlar, asl dalilni shifrlangan omborda saqlash va hash bilan yaxlitlik. Laboratoriyada avtomatik redaktor nimani o'tkazib yuborishini ko'rish va sizishni topadigan tekshiruvchi mashqi."
duration: 55
sources:
  - id: nist-800-115
    note: "Baholash ma'lumotini yig'ish, saqlash, uzatish va yo'q qilishni boshqarish; hisobot auditoriyaga mos"
  - id: lex-pdp
    note: "O'RQ-547: shaxsga doir ma'lumot ta'rifi, hajm va maqsad, egasizlantirish, himoya (2 va 8-darslarda tahlil qilingan)"
  - id: nist-800-122
    note: "4.2.3 de-identifying: yetarlicha PII olib tashlangan yoki yashirilgan ma'lumot; 4.2.4 anonymizing: qayta identifikatsiya kodi qolmagan; linked va linkable tushunchalari"
quiz:
  - q: "Skrinshotda telefon raqami ustidan yarim shaffof marker chizildi. Nega bu yetarli emas?"
    options:
      - "Marker rangi noto'g'ri tanlangan: yarim shaffof qora rang raqamni butunlay yo'qotadi"
      - "Piksellar saqlanib qoladi: qiymatni to'liq yopib, rasmni bitta qatlam qilish kerak"
      - "Telefon raqami shaxsiy ma'lumot emas, shuning uchun uni yopishning o'ziga hojat yo'q"
      - "Skrinshot dalil bo'lgani uchun unga umuman tegib bo'lmaydi, raqam ochiq qolishi kerak"
    answer: 1
    explain: "Yarim shaffof belgi ma'lumotni o'chirmaydi. To'liq bo'yab yopish va qatlamlarsiz yangi fayl eksport qilish kerak, keyin natijani tekshirish."
  - q: "Ismlar `[MIJOZ-1]`, `[MIJOZ-2]` bilan almashtirildi va moslik jadvali alohida saqlanadi. NIST SP 800-122 tushunchasida bu nima?"
    options:
      - "To'liq anonimlashtirilgan ma'lumot: ismlar matnda yo'q, demak egasini aniqlab bo'lmaydi"
      - "Shaxsga doir bo'lmagan ma'lumot: u endi hech qanday himoya choralarini talab qilmaydi"
      - "Shifrlangan ma'lumot: belgilar kalit vazifasini bajaradi, jadval esa shifr algoritmidir"
      - "De-identifikatsiya: qayta bog'lash imkoni qolgan, shuning uchun anonim emas"
    answer: 3
    explain: "NIST bo'yicha anonymized - de-identified va qayta bog'lash kodi yoki boshqa aloqasi qolmagan ma'lumot. Moslik jadvali bor ekan, jadvalning o'zi sezgir."
  - q: "Telefon raqami o'rniga uning SHA-256 hash'i yozildi. Asosiy zaiflik qaysi?"
    options:
      - "Raqamlar makoni kichik: nomzodlarni hashlab, qiymatni tiklash mumkin"
      - "SHA-256 teskarilanadigan shifr, uni kalitsiz ochib olish oson"
      - "Hash juda uzun bo'lib, hisobotdagi jadvalni o'qishga xalaqit beradi"
      - "Zaiflik yo'q: SHA-256 bir tomonlama, qiymatni tiklab bo'lmaydi"
    answer: 0
    explain: "Kam entropiyali qiymatning hash'i pseudonim emas: nomzodlarni sinab topiladi. Kalitli HMAC yoki tasodifiy belgi kerak, kalit esa alohida saqlanadi."
  - q: "`pt.report.redact` dan o'tgan matnda haydovchining ismi qoldi. To'g'ri xulosa qaysi?"
    options:
      - "Ism maxfiy ma'lumot hisoblanmaydi, shuning uchun redaktor uni ataylab qoldirib ketgan"
      - "Regex redaktori tanish naqshlarni tutadi: ruxsat ro'yxati va qo'lda ko'rish ham kerak"
      - "Redaktorni ikkinchi marta ishga tushirish kifoya, birinchi o'tishda hammasini tutmaydi"
      - "Matnni ingliz tiliga o'girish kerak, shunda regex ismlarni ham to'liq taniydigan bo'ladi"
    answer: 1
    explain: "Ism, guvohnoma raqami yoki koordinata umumiy naqshga ega emas. Taqiq ro'yxati hech qachon to'liq bo'lmaydi; faqat kerakli maydonlarni olish ishonchliroq."
  - q: "Asl (redaksiyalanmagan) javob faylini nima qilish to'g'ri, agar u retest yoki nizo uchun kerak bo'lsa?"
    options:
      - "Faylni hisobot ilovasiga qo'shib, mijozning barcha qabul qiluvchilari ko'ra olishini ta'minlash"
      - "Faylni nizo chiqishi ehtimoliga qarshi pentesterning shaxsiy pochtasida muddatsiz saqlash"
      - "Shifrlangan omborda, cheklangan kirish va aniq saqlash muddati bilan tutish"
      - "Faylni darhol o'chirib tashlab, hisobotda u xavfsiz joyda saqlanayotgan deb yozib qo'yish"
    answer: 2
    explain: "Asl dalil zarur bo'lsa, u alohida himoyalanadi va shartnomadagi muddatda yo'q qilinadi. Zarur bo'lmasa, umuman yig'ilmaydi. Hisobotga faqat redaksiyalangan nusxa kiradi."
  - q: "PDF hisobotda parol ustiga qora to'rtburchak chizildi. Qabul qiluvchi nimani qila olishi mumkin?"
    options:
      - "Hech narsa qila olmaydi: qora to'rtburchak ostidagi matnni fayldan butunlay o'chiradi"
      - "Faqat hujjatni chop etgandagina to'rtburchak ostidagi qiymatni ko'ra oladi"
      - "Faqat PDF faylining parolini buzgandan keyingina chizilgan shaklni olib tashlay oladi"
      - "Matn qatlami qolgani uchun qiymatni belgilab nusxalashi yoki topishi mumkin"
    answer: 3
    explain: "Shakl chizish matnni fayldan olib tashlamaydi. Qiymat manbadan o'chirilishi va eksportdan keyin fayl matn qidiruvi bilan tekshirilishi kerak."
task:
  title: "Sizishni topuvchi"
  prompt: |
    `leaks(report, known)` funksiyasini yozing. `known` - hisobotda bo'lmasligi kerak qiymatlar ro'yxati `{ label, value }`. Funksiya hisobotda qolgan qiymatlarning **faqat label'larini**, takrorsiz va alifbo tartibida qaytaradi.

    Solishtirishdan oldin ikkala matn normallashtiriladi: kichik harfga o'tkaziladi, barcha bo'shliq, `-`, `(`, `)` belgilari olib tashlanadi. Normallashtirilgandan keyin bo'sh qolgan qiymat hisobga olinmaydi.

    Starter faqat aynan mos satrni topadi va qiymatning o'zini qaytaradi: sizish haqidagi xabarning o'zi sizishga aylanadi.
  lang: ts
  starter: |
    type Known = { label: string; value: string };

    function leaks(report: string, known: Known[]): string[] {
      // TODO: normallashtirish, label qaytarish, takrorsiz va saralangan
      return known.filter((k) => report.includes(k.value)).map((k) => k.value);
    }

    console.log(leaks("Haydovchi JASUR TOSHEV, tel 998-90-123-45-67", [
      { label: "ism", value: "Jasur Toshev" },
      { label: "telefon", value: "998901234567" },
    ]));
  solution: |
    type Known = { label: string; value: string };

    function leaks(report: string, known: Known[]): string[] {
      const norm = (s: string) => s.toLowerCase().replace(/[\s\-()]/g, "");
      const text = norm(report);
      const found = known.filter((k) => norm(k.value) !== "" && text.includes(norm(k.value))).map((k) => k.label);
      return [...new Set(found)].sort();
    }

    console.log(leaks("Haydovchi JASUR TOSHEV, tel 998-90-123-45-67", [
      { label: "ism", value: "Jasur Toshev" },
      { label: "telefon", value: "998901234567" },
    ]));
  solutionNotes: |
    - Normallashtirish formatlash farqini yo'qotadi: bitta telefon o'nlab ko'rinishda yozilishi mumkin.
    - Faqat label qaytarilgani uchun tekshiruv natijasini tiket yoki CI logiga qo'yish xavfsiz.
    - Bo'sh satr har qanday matn ichida bor, shuning uchun alohida chiqarib tashlanadi.
    - Bu tekshiruv faqat oldindan ma'lum qiymatlarni topadi; noma'lum sirni topmaydi va rasm ichini o'qimaydi.
  checklist:
    - "natijada qiymatlar yo'q, faqat label"
    - "katta-kichik harf va ajratgichlar farqi sizishni yashirmaydi"
    - "takror label bir marta"
    - "bo'sh qiymat sizish deb hisoblanmaydi"
---

## Muammo

Pentester topilmani isbotlash uchun API javobining skrinshotini hisobotga qo'ydi. Unda haydovchining ismi, telefoni, guvohnoma raqami, mashinasining joylashuvi va so'rov sarlavhasidagi ishlaydigan token ko'rinib turibdi. Hisobot o'nlab odamga yuborildi, keyin tiket tizimiga ko'chirildi, keyin pudratchiga berildi. Zaiflik bir kunda tuzatildi, hujjat esa yillar davomida pochtalarda qoladi.

Shu yerda pentesterning o'zi sizish manbaiga aylanadi. Ikkinchi odatiy xato: "men yashirdim" deb ustidan marker chizish yoki avtomatik redaktorga ishonish. Ikkalasi ham ko'rinishda ishlaydi, lekin ma'lumot faylda yoki matnda qoladi.

## Asosiy g'oya

### Avval yig'maslik, keyin yashirish

Eng yaxshi redaksiya - qiymatni umuman olmaslik. O'RQ-547 ning 10 va 19-moddalari ishlov hajmi zarur va yetarli bo'lishini hamda foydalanish bildirilgan maqsadga mos bo'lishini talab qiladi (8-darsda batafsil); skrinshot va logdagi nusxa ham ishlov. NIST SP 800-115 esa baholash ma'lumotini yig'ish, saqlash, uzatish va yo'q qilishni boshqarishni talab qiladi.

Qaror daraxti:

1. Topilmani bu qiymatsiz isbotlab bo'ladimi? Ha bo'lsa, olmang.
2. Isbotga faqat mavjudlik kerakmi? Maydon nomi, tur va son yozing.
3. Qiymatning bir qismi solishtirish uchun kerakmi? Qisqa bo'lagini qoldiring.
4. To'liq qiymat retest yoki nizo uchun majburiymi? Uni hisobotga emas, shifrlangan omborga qo'ying.

### Nima yashiriladi

| Toifa | Misol | Hisobotda |
|---|---|---|
| Autentifikatsiya sirlari | parol, token, cookie, private key, API kalit | umuman yo'q; kalit id'sining oxirgi bir necha belgisi yetadi |
| To'g'ridan-to'g'ri identifikator | ism, telefon, email, hujjat raqami | olib tashlash yoki barqaror belgi |
| Bilvosita identifikator | davlat raqami, koordinata va vaqt, noyob lavozim | umumlashtirish yoki olib tashlash |
| Biznes sirlari | summa, shartnoma, mijozlar ro'yxati | son va toifa |
| Hujumga yordam beradigan tafsilot | parol hash'i, ichki konfiguratsiyadagi sirlar | kiritilmaydi |

**Bilvosita identifikator** xavfi ko'p e'tibordan qoladi. NIST SP 800-122 ma'lumotni **linked** (bog'langan) va **linkable** (boshqa manba bilan bog'lash mumkin) deb ajratadi: ism olib tashlangan bo'lsa ham, "soat 03:10 da shu nuqtada turgan yagona yuk mashinasi" haydovchini aniqlab beradi.

### De-identifikatsiya va anonimlashtirish

NIST SP 800-122 bo'yicha **de-identified** ma'lumot - qolgani shaxsni aniqlamaydigan darajada PII olib tashlangan yoki yashirilgan yozuv; kod yoki moslik jadvali orqali u qayta bog'lanishi mumkin. **Anonymized** ma'lumotda bunday bog'lanish qolmagan. Hisobotda `[HAYDOVCHI-1]` belgisi va alohida jadval ishlatsangiz, bu birinchisi: jadval sezgir obyekt. O'RQ-547 egasizlantirishni subyektni aniqlab bo'lmaydigan holat deb ko'radi (8-dars), shuning uchun ismni almashtirib ID yoki telefon qoldirish yetmaydi.

## Chuqurroq: maskalash, hash, skrinshot va ombor

### Ruxsat ro'yxati taqiq ro'yxatidan kuchli

Taqiq ro'yxati ("email, telefon, token'ni o'chir") yangi turdagi qiymatni o'tkazib yuboradi. Ruxsat ro'yxati teskari: javobdan **faqat** dalilga kerak maydonlar olinadi (usul, yo'l shabloni, kod, egalik belgisi, maydon nomlari, son). Qolgani hisobotga kirmaydi, hatto siz uni bilmasangiz ham. Regex redaktor bundan keyin qo'shimcha to'r bo'lib ishlaydi.

### Maskalash va hash tuzoqlari

Qisman maskalash ko'p narsani oshkor qiladi: uzunlik, prefiks va oxirgi belgilar birgalikda nomzodlar sonini keskin kamaytiradi. Parol uchun niqob ham yozilmaydi (54-dars).

Hash "maxfiy" degani emas. Telefon raqami, guvohnoma raqami yoki IP kabi qiymatlarning makoni kichik: barcha variantlarni hashlab, mos keladiganini topish mumkin. Bir xil qiymatni bog'lash uchun kalitli HMAC yoki shunchaki tartib raqamli belgi ishlating, kalit va jadvalni hisobotdan alohida saqlang.

### Skrinshot va fayllar

Skrinshotda ko'rinadigan maydondan tashqari narsa ko'p: brauzer yorliqlari, xatcho'plar, bildirishnomalar, manzil satridagi token, terminal tarixidagi oldingi buyruqlar. Tekshiruv ro'yxati:

- kerakli qismni kesib oling, butun ekranni emas;
- yopiladigan joyni to'liq, shaffof bo'lmagan rang bilan bo'yang; xiralashtirish asl piksellardan hosil bo'ladi, shuning uchun kursda ishlatilmaydi;
- qatlamlarni birlashtirib, yangi fayl eksport qiling; fayl metama'lumotini tozalang;
- PDF'da ustidan shakl chizish matn qatlamini o'chirmaydi: qiymatni manbadan olib tashlang, keyin yakuniy faylda matn qidirib tekshiring;
- hujjat tahrir tarixi va izohlarini ham tekshiring.

Iloji bo'lsa skrinshot o'rniga matnli parcha bering: uni tekshirish va tozalash osonroq (7-dars).

### Asl dalil va yaxlitlik

Redaksiyalangan nusxa ko'rsatiladigan dalil. Asl fayl saqlanishi shart bo'lsa, u shifrlangan omborda, kirishi cheklangan, saqlash muddati yozilgan holda turadi. Uning hash'i manifestga yoziladi: keyin fayl o'zgarmaganini ko'rsatish mumkin. Hash faylning butunligini bildiradi, mazmuni to'g'riligini yoki qachon olinganini emas; manifestni mustaqil joyga (masalan status xatiga) qo'yish o'zgartirishni qiyinlashtiradi (7-dars). Aloqa kanallari: hisobot va asl dalil shifrlangan holda, kalit boshqa kanaldan.

### Kim nimani ko'radi

Bitta hisobot uch darajada tarqatiladi va har daraja uchun tafsilot kamayadi:

| Nusxa | Oluvchi | Tarkib |
|---|---|---|
| Xulosa | rahbariyat, ba'zan mijozning hamkori yoki auditor | sonlar, umumiy holat, endpoint va zaiflik tafsilotisiz |
| Texnik hisobot | tuzatuvchi jamoa | redaksiyalangan dalil va takrorlash qadamlari |
| Dalil ombori | kelishilgan bir-ikki kishi | asl fayllar, moslik jadvali, kalit |

Uchinchi tomonga (masalan mijozning buyurtmachisiga) texnik hisobot emas, alohida tasdiqnoma yoki xulosa beriladi; qaysi biri ekani shartnomada kelishiladi.

### Bog'lanadigan ma'lumot misoli

Dalil jadvalida ism yo'q, lekin uch ustun bor: filial, lavozim va oxirgi kirish vaqti. Filialda bitta bosh buxgalter bo'lsa, qator aniq odamni ko'rsatadi. Shuning uchun redaksiyani maydon bo'yicha emas, butun qator bo'yicha o'qing va savol bering: "kompaniyani biladigan odam buni kimligini topa oladimi?" Topa olsa, ustunni umumlashtiring (filial o'rniga hudud, vaqt o'rniga kun) yoki jadval o'rniga son bering. NIST SP 800-122 de-identifikatsiya uchun qolgan ma'lumot shaxsni aniqlamasligi va bunga asosli imkon bo'lmasligi mezonini beradi.

### Xato bo'lib qolganda

Redaksiyalanmagan nusxa yuborilgani aniqlansa, buni yashirmang. Tartib: tarqatishni to'xtatish; mijoz aloqa odamiga darhol xabar; kim qabul qilgan va qayerga ko'chirilganini aniqlash; nusxalarni o'chirishni so'rash va tasdiq olish; ko'ringan sirlarni almashtirish; tuzatilgan versiyani yangi raqam bilan chiqarish. Shaxsga doir ma'lumot oshkor bo'lgan bo'lsa, keyingi majburiyatlarni mijozning huquqshunosi aniqlaydi. Bu hodisa engagement logbook'iga ham yoziladi (8-dars).

### Redaksiyani ish oqimiga qo'shish

Redaksiya hisobot oxiridagi bir martalik tozalash bo'lsa, unutiladi. U uch nuqtada ishlaydi. **Yig'ishda:** so'rov javobidan kerakli maydonlargina logbook'ga yoziladi, proxy tarixi esa engagement papkasidan tashqariga chiqmaydi. **Yozishda:** topilmaga faqat redaksiyalangan dalil qo'shiladi, asl fayl ombordagi id bilan ko'rsatiladi. **Yuborishdan oldin:** ma'lum sinov va mijoz qiymatlari bo'yicha avtomatik qidiruv, so'ng ikkinchi odamning ko'z bilan tekshiruvi. Uchala nuqtada ham natija "topildi" yoki "topilmadi" emas, kim va qachon tekshirgani bilan yoziladi.

Sinov akkauntlari va sintetik ma'lumot bu ishni keskin yengillashtiradi: ismi `Sinov Haydovchi 1` bo'lgan yozuv skrinshotda qolsa, zarar yo'q. Shuning uchun kick-off'da mijozdan sinov tenantlari va sintetik ma'lumot so'raladi. Ishlab chiqarish ma'lumoti bilan ishlash muqarrar bo'lsa, bu RoE'da alohida yoziladi: nechta yozuvni ko'rish mumkin, qayerda saqlanadi va qachon yo'q qilinadi.

## Misol: redaktor nimani o'tkazib yuboradi

Bu darsda nishonga so'rov yuborilmaydi: o'ylab topilgan javob matni ustida ishlaymiz.

### Taqiq ro'yxatining chegarasi

```pt run
const raw = '{"name":"Jasur Toshev","phone":"+998 90 123 45 67","phone2":"998901234567","license":"AB1234567","plate":"01A123BC","gps":"41.2995,69.2401"} Authorization: Bearer lab-token-9f8a7b6c5d';
const r = pt.report.redactWithStats(raw);
console.log(r.text.replace(/,"/g, ',\n"'));
console.log(r.found);
```

```text
{"name":"Jasur Toshev",
"phone":"+998 ** *** ** **",
"phone2":"998901234567",
"license":"AB1234567",
"plate":"01A123BC",
"gps":"41.2995,69.2401"} Authorization: Bearer [TOKEN YASHIRILDI]
{
  "bearer": 1,
  "phone": 1
}
```

Redaktor faqat ikki narsani tutdi: formatlangan telefon va `Bearer` token. Ism, ikkinchi ko'rinishdagi telefon, guvohnoma raqami, davlat raqami va koordinata joyida. Bu redaktorning xatosi emas, taqiq ro'yxatining tabiati.

### Ruxsat ro'yxati va manifest

Endi dalilni teskari tartibda tuzamiz: javobdan faqat keraklisi olinadi, asl matnning hash'i esa manifestga tushadi.

```pt run
const raw = '{"tenant":"beta","name":"Jasur Toshev","phone":"+998 90 123 45 67","license":"AB1234567","gps":"41.2995,69.2401"}';
const body = JSON.parse(raw);
const evidence = {
  sorov: "GET /api/v1/drivers/{id}",
  rol: "alfa-disp",
  kod: 200,
  egasi_tenant: body.tenant,
  maydonlar: Object.keys(body).sort(),
};
console.log(JSON.stringify(evidence, null, 1));
console.log("asl fayl sha256:", pt.hash.sha256(raw).slice(0, 16) + "...");
const secrets = ["Jasur Toshev", "AB1234567", "41.2995", "998 90 123"];
console.log("sizgan:", secrets.filter((s) => JSON.stringify(evidence).includes(s)).length);
```

```text
{
 "sorov": "GET /api/v1/drivers/{id}",
 "rol": "alfa-disp",
 "kod": 200,
 "egasi_tenant": "beta",
 "maydonlar": [
  "gps",
  "license",
  "name",
  "phone",
  "tenant"
 ]
}
asl fayl sha256: a2d90fb58719b28b...
sizgan: 0
```

Dalil zaiflikni ko'rsatadi: `alfa-disp` `beta` egaligidagi obyektni `200` bilan olgan va javobda shaxsiy maydonlar bor. Qiymatlar esa yo'q. To'liq hash manifestda turadi, bu yerda qisqartirib chiqarilgan. Manifestdagi hash ombordagi fayl bilan solishtiriladi; u `raw` ichidagi ma'lumotni yashirmaydi, shuning uchun manifestni ham ortiqcha tarqatmang.

### Barqaror belgi

Bir nechta dalilda bir odam takrorlansa, o'quvchi buni ko'rishi kerak, lekin kimligini emas.

```pt run
const key = "lab-kalit-hisobotdan-alohida";
const tag = (v: string) => "SHAXS-" + pt.hash.hmac("sha256", key, v).slice(0, 6);
const rows = ["998901234567", "998935550011", "998901234567"];
console.log(rows.map(tag).join(" "));
console.log(tag(rows[0]) === tag(rows[2]), tag(rows[0]) === tag(rows[1]));
```

```text
SHAXS-b72d87 SHAXS-b7e5c0 SHAXS-b72d87
true false
```

Bir xil qiymat bir xil belgi oladi. Kalit bo'lmasa nomzodlarni sinab topib bo'lmaydi, lekin kalit sizsa, kichik makonli qiymatlar tiklanadi: kalit alohida saqlanadi va engagement yopilganda yo'q qilinadi. Qisqartirilgan belgi nazariy jihatdan to'qnashishi mumkin; katta to'plamda uzunroq oling. Bu anonimlashtirish emas, pseudonimlash.

### Mashq: sizishni topuvchi

Hisobotni yuborishdan oldin ma'lum sinov va mijoz qiymatlari qolmaganini tekshiring.

```pt run
type Known = { label: string; value: string };

function leaks(report: string, known: Known[]): string[] {
  // TODO: normallashtirish, label qaytarish, takrorsiz va saralangan
  return known.filter((k) => report.includes(k.value)).map((k) => k.value);
}

console.log(leaks("Haydovchi JASUR TOSHEV, tel 998-90-123-45-67", [
  { label: "ism", value: "Jasur Toshev" },
  { label: "telefon", value: "998901234567" },
]));
```

```pt test
const known = [
  { label: "ism", value: "Jasur Toshev" },
  { label: "telefon", value: "+998 90 123 45 67" },
  { label: "guvohnoma", value: "AB 1234567" },
  { label: "ism", value: "Malika Sobirova" },
  { label: "bo'sh", value: "  " },
];
const s = (x: unknown) => JSON.stringify(x);
check("toza hisobot", () => s(leaks("alfa-disp beta egaligidagi obyektni 200 bilan oldi", known)) === "[]");
check("boshqa formatdagi telefon", () => s(leaks("tel: +998(90)123-45-67", known)) === s(["telefon"]));
check("katta harf va ajratgich", () => s(leaks("id ab-1234567, JASUR  TOSHEV", known)) === s(["guvohnoma", "ism"]));
check("takror label bir marta", () => s(leaks("Jasur Toshev va Malika Sobirova", known)) === s(["ism"]));
check("qiymat natijaga chiqmaydi", () => !s(leaks("Jasur Toshev", known)).includes("Jasur"));
```

### Yakuniy faylni tekshirish

Tekshiruv manba hujjatda emas, mijoz oladigan yakuniy faylda bajariladi: eksport paytida yashirilgan izohlar, eski varaqlar yoki rasmning kesilmagan asli qo'shilib qolishi mumkin. Yakuniy faylni ochib matnini to'liq nusxalang va shu matnni tekshiruvchidan o'tkazing; fayl ichidagi ilovalar va metama'lumot ro'yxatini ko'ring; rasmlarni kattalashtirib chetlari va fonini o'qing. Arxiv yuborilsa, ichidagi har faylni sanang: vaqtinchalik nusxa yoki xom natija fayli bilmasdan qo'shilib ketishi keng tarqalgan xato. Tekshirilgan faylning hash'ini versiya jadvaliga yozsangiz, mijozga aynan tekshirilgan nusxa yetganini solishtirish mumkin bo'ladi.

## Qachon qo'llamaslik kerak

**Redaksiya topilmani o'ldirmasin.** Endpoint, rol, egalik va javob kodi ham yashirilsa, muhandis takrorlay olmaydi. Sinov akkauntlari va o'zingiz yaratgan sinov obyektlarining id'lari odatda qoladi.

**Redaksiya yig'ish ruxsatini bermaydi.** "Keyin yashiraman" deb ortiqcha ma'lumot ko'chirish ham ishlov hisoblanadi.

**Avtomatik vositaga yakuniy hakam sifatida qaramang.** Matn redaktori rasmni o'qimaydi, ro'yxatdagi naqshdan boshqasini tanimaydi.

**Asl dalilni o'zboshimchalik bilan o'zgartirmang yoki o'chirmang.** Saqlash va yo'q qilish shartnomadagi tartibga bo'ysunadi; huquqiy jarayon ehtimoli bo'lsa, chain of custody talab qiladi (7-dars).

## Himoyachi nuqtai nazaridan

Hisobotni qabul qiluvchi ham tekshirsin: matn qidiruvi bilan telefon, email, token va kalit naqshlarini, skrinshotlarni ko'z bilan. Sir topilsa, hisobotni tarqatishni to'xtating, nusxalar ro'yxatini tuzing va sirni **almashtiring**: fayldan o'chirish allaqachon ko'chirilgan nusxani qaytarmaydi.

Tizim tomonida ildizni kamaytiring: loglarga token va shaxsiy ma'lumot yozilmasin, sinov muhitida sintetik ma'lumot ishlatilsin, pentester uchun alohida sinov tenantlari bo'lsin. Shunda dalilda real odam ma'lumoti paydo bo'lish imkoni keskin kamayadi (AppSec kursining 96-darsida shaxsiy ma'lumotni himoyalash batafsil).

## Xulosa

- Eng ishonchli redaksiya - qiymatni yig'maslik; dalil maydon nomi, son va egalik faktidan tuziladi.
- Ruxsat ro'yxati taqiq ro'yxatidan kuchli; regex redaktor faqat qo'shimcha to'r.
- Maskalash va hash qiymatni yashirmasligi mumkin; pseudonim anonim emas.
- Skrinshot va PDF'da ko'rinmaydigan qatlam, metama'lumot va tarixni tekshiring.
- Asl dalil shifrlangan omborda, hash manifestda, muddati kelganda yo'q qilinadi.
- Keyingi darsda mijoz bilan muloqot: kick-off, kritik topilma va debrief.
