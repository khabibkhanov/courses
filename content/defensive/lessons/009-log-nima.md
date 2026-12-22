---
n: 9
slug: log-nima
title: "Log nima va nimani yozish kerak: hodisa, maydon, daraja va sirlar"
summary: "Tergovda javob beradigan log yozuvi qanday tuziladi: qachon, qayerda, kim, nima va natija. Qaysi hodisalar majburiy yoziladi, daraja (level) nimani anglatadi va nima uchun parol, token va karta raqami logga umuman tushmasligi kerak. Laboratoriyada o'n uch manbaning qaysi savolga javob bermasligi o'lchanadi va sizgan satr maskalanadi."
duration: 45
sources:
  - id: nist-800-92
    note: "Log manbalarining ko'pligi va mazmunning har xilligi (manbalar turli maydon yozadi, hodisalarni bog'lash qiyinlashadi), log vaqti muammosi"
  - id: cs-logging
    note: "Har doim yoziladigan hodisalar ro'yxati, 'when, where, who and what' atributlari, logga yozilmaydigan ma'lumotlar, kuzatuv qonuniyligi haqida ogohlantirish"
  - id: cs-logging-vocab
    note: "Standart hodisa nomlari (authn_login_fail va boshqalar) va daraja namunasi"
  - id: t10-a09
    note: "A09:2025: yozilmaydigan yoki yaxlitligi himoyalanmagan loglar, noto'g'ri kodlangan log ma'lumoti va sirlarning logga tushishi"
quiz:
  - q: "API access logida `POST /api/v1/login` va `401` bor, foydalanuvchi nomi yo'q. Bu log nimaga javob bera olmaydi?"
    options:
      - "So'rov aniq qachon kelganiga: access logda vaqt belgisi odatda yozib borilmaydi"
      - "Qaysi akkauntga urinilganiga: brute force va spraying ajralmaydi"
      - "So'rov rad etilganiga: `401` faqat tarmoq nosozligini bildiradi"
      - "So'rov qaysi manbadan kelganiga: `POST` so'rovlarida manba IP logga yozilmaydi"
    answer: 1
    explain: "Vaqt, manba va status bor, lekin 'kim' yo'q. Brute force va spraying farqi aynan akkaunt ustunida (62-darsda). Access log yolg'iz o'zi yetmaydi, ilova autentifikatsiya natijasini o'zi yozishi kerak."
  - q: "Dasturchi debug uchun so'rovning butun `Authorization` sarlavhasini logga yozdi. Nega bu hodisa darajasidagi muammo?"
    options:
      - "Uzun sarlavha log hajmini oshiradi va saqlash muddati ichida diskni to'ldirib qo'yishi mumkin"
      - "Logni faqat adminlar o'qiydi, shuning uchun xavf log tashqariga chiqib ketsagina boshlanadi"
      - "Amaldagi tokenni log o'qigan har kim ishlata oladi, log nusxasi esa ko'p"
      - "Access token qisqa yashaydi va parol kabi sir hisoblanmaydi"
    answer: 2
    explain: "Log SIEM'ga, arxivga va backupga ko'chiriladi, kirish huquqi esa ilova bazasiga qaraganda kengroq bo'ladi. Token parol kabi ishlaydi. To'g'ri choralar: yozmaslik, tokenni bekor qilish va eski nusxalarni hisobga olish."
  - q: "Jamoa `INFO` va undan past darajalarni SIEM'ga yubormaslikka qaror qildi: hajm ikki baravar kamayadi. Eng katta xavf qaysi?"
    options:
      - "Muvaffaqiyatli kirish ko'pincha `INFO`: og'irlikni ko'rsatadigan dalil yo'qoladi"
      - "`ERROR` yozuvlari ham kesiladi, chunki filtr yuqoridan boshlab qo'llanadi"
      - "SIEM `INFO` siz manbaning jim qolganini va vaqt mintaqasini aniqlay olmaydi"
      - "Xavf sezilarli emas: xavfsizlik hodisalari doim `WARN` va undan yuqori"
    answer: 0
    explain: "Daraja dasturchining diagnostika ehtiyojini aks ettiradi, xavfsizlik ahamiyatini emas. Muvaffaqiyatli autentifikatsiya OWASP ro'yxatida majburiy hodisa. Filtrni daraja bo'yicha emas, hodisa turi bo'yicha tuzing."
  - q: "`mask()` funksiyasi parol, token va karta raqamini yashiradi. Bundan qanday xulosa to'g'ri?"
    options:
      - "Endi so'rov tanasini to'liq yozish mumkin: sirlar diskka tushishidan oldin baribir yashiriladi"
      - "Maskalangan log shifrlanganga teng: vakolatli odam asl qiymatni kerak paytda qayta tiklaydi"
      - "Ro'yxatda yo'q sir o'tib ketadi: asosiysi yozmaslik, maskalash ikkinchi qatlam"
      - "Maskalashni SIEM tomoniga ko'chirish kerak: bitta markaziy joy hamma nusxani himoya qiladi"
    answer: 2
    explain: "Naqshga asoslangan filtr faqat bilgan shaklni ushlaydi. SIEM'da maskalash ham kech: xom nusxa allaqachon diskda va yo'lda bo'lgan."
  - q: "Hamkasb `jwt` ichidagi `sub` qiymatini yozish o'rniga butun tokenni logga yozdi. Tergov uchun bu nima beradi?"
    options:
      - "Ortiqcha narsa yo'q: token ichida `sub` bor, xavfi ham bir xil"
      - "`sub` soxtalashtirilishi mumkin, faqat to'liq token dalil bo'ladi"
      - "Faqat disk sarfi oshadi: imzolangan tokenni boshqa odam ishlata olmaydi"
      - "Hech qanday foyda: identifikator yetadi, token esa xavfli nusxa"
    answer: 3
    explain: "Log uchun savol 'kim', javob identifikator. Token o'zi kirish kaliti: u yozilsa log o'qiydigan odam shu foydalanuvchi bo'la oladi."
  - q: "Ilova login natijasini yozadi, lekin yozuvda `outcome` yo'q, faqat matn: `Login processed`. Qoida muallifi nima qiladi?"
    options:
      - "`processed` ni muvaffaqiyat deb olib, qoidani shu matnga tayantiradi"
      - "Ilova egasidan alohida `outcome` va sabab maydonini so'raydi"
      - "Natijani HTTP statusdan oladi: `200` har ilovada muvaffaqiyat"
      - "Login qoidasidan voz kechadi: bunday logga talab qo'yib bo'lmaydi"
    answer: 1
    explain: "Natija aniq maydon bo'lishi kerak. HTTP status yo'qotadi: ko'p ilova xato parolga ham 200 qaytaradi. Talabni log egasiga yetkazish detection engineering ishining bir qismi."
task:
  title: "Log yozuvini tekshirish: nima yetishmaydi"
  prompt: |
    `lint(entry)` funksiyasini yozing. U bitta ilova log yozuvini (obyekt) oladi va muammolar ro'yxatini quyidagi tartibda qaytaradi:

    1. `"vaqt"`: `time` yo'q yoki RFC 3339 ko'rinishida emas (mintaqa `Z` yoki `+05:00` bilan tugashi shart).
    2. `"kim"`: `user` yo'q yoki bo'sh.
    3. `"nima"`: `event` yo'q yoki bo'sh.
    4. `"natija"`: `outcome` `"success"` yoki `"failure"` emas.
    5. `"qayerdan"`: `src` yo'q.
    6. `"sir"`: yozuvning butun JSON matnida `soc.logs.mask` sir topadi.

    Muammo bo'lmasa bo'sh ro'yxat qaytaring.
  lang: ts
  starter: |
    type Entry = Record<string, unknown>;

    function lint(entry: Entry): string[] {
      const problems: string[] = [];
      if (!entry.time) problems.push("vaqt");
      // TODO: mintaqani, kim/nima/natija/qayerdan va sirlarni tekshiring
      return problems;
    }

    console.log(lint({ time: "2026-03-10 09:00:00", msg: "login password=Qwerty!9" }));
  solution: |
    type Entry = Record<string, unknown>;

    function lint(entry: Entry): string[] {
      const problems: string[] = [];
      const time = String(entry.time ?? "");
      if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d:\d\d)$/.test(time)) problems.push("vaqt");
      if (!entry.user) problems.push("kim");
      if (!entry.event) problems.push("nima");
      if (entry.outcome !== "success" && entry.outcome !== "failure") problems.push("natija");
      if (!entry.src) problems.push("qayerdan");
      if (soc.logs.mask(JSON.stringify(entry)).found.length > 0) problems.push("sir");
      return problems;
    }

    console.log(lint({ time: "2026-03-10 09:00:00", msg: "login password=Qwerty!9" }));
  solutionNotes: |
    - Vaqt uchun `Date.parse` yetarli emas: mintaqasiz satr ham o'qiladi, lekin uni qaysi mintaqa deb olish noaniq. Shuning uchun `Z` yoki ofset talab qilinadi.
    - Natija erkin matn emas, ikki qiymatdan biri: qidiruv va qoida shunga tayanadi.
    - Sir tekshiruvi butun yozuv ustida ketadi, chunki sir ko'pincha kutilmagan maydonda (`msg`, `headers`, `query`) yashirinadi.
    - Bu chiziqli tekshiruv: real tizimda uni ilova testiga qo'shing, shunda yangi maydon yoki yangi endpoint talabni buzmaydi.
  checklist:
    - "mintaqasiz vaqt vaqt muammosi hisoblanadi"
    - "natija faqat success yoki failure"
    - "sir har qanday maydonda topiladi"
    - "muammosiz yozuvda bo'sh ro'yxat"
---

## Muammo

Tunda monitoring `api.avtopark.test` da xato javoblar ko'payganini ko'rsatadi. Tahlilchi access logni ochadi: yuzlab `POST /api/v1/login` satri, ba'zilarida `401`, ba'zilarida `200`. U javob berishi kerak bo'lgan savol oddiy: kimdir parol tanlayaptimi va tanlash muvaffaqiyatli bo'ldimi? Lekin satrlarda foydalanuvchi nomi yo'q. Bitta manbadan bitta akkauntga urinishmi yoki yuzta akkauntga bittadanmi, bilib bo'lmaydi. Ilovaning o'z logida esa `Login processed` degan matn, natija va sababsiz.

Bundan keyin ikkinchi muammo chiqadi: kimdir debug uchun so'rov tanasini yozib qo'ygan va logda parollar ochiq turibdi. Endi tergov materialining o'zi sizgan ma'lumotga aylandi.

Ikkala xato ham bir narsadan: hech kim "bu log qanday savolga javob berishi kerak" degan savolni bermagan. Log dasturchi uchun diagnostika sifatida yozilgan, himoyachi esa uni dalil sifatida o'qiydi. Bu darsdan boshlanadigan modul (9-21 darslar) aynan shu dalilni to'g'ri yozish, yetkazish va saqlash haqida.

## Asosiy g'oya

### Uch daraja: hodisa, yozuv, log

**Hodisa** (event) tizimda yuz bergan voqea: kimdir kirdi, jarayon ishga tushdi, ulanish rad etildi. **Log yozuvi** (log entry) shu voqeaning yozib qo'yilgan tasviri. **Log** yozuvlar to'plami. Muhimi, yozuv voqeaning o'zi emas: u tizim ko'rgan va yozishga qaror qilgan qismini aks ettiradi. Yozilmagan maydonni keyin hech qanday qidiruv tili qaytarmaydi.

NIST SP 800-92 katta tashkilotda log manbalari ko'pligini va har biri o'zi muhim deb bilgan ma'lumotni yozishini ta'kidlaydi. Natijada bir manba manba IP'ni yozadi, lekin foydalanuvchini yozmaydi, ikkinchisi teskarisini. Ikkalasini bog'lab bo'lmaydi.

### Yaxshi yozuvning savollari

OWASP Logging Cheat Sheet har hodisa uchun "when, where, who and what" yozilishini talab qiladi. Amaliyotda ikki savol qo'shiladi: qayerdan va natija.

| Savol | Maydonlar | Yo'q bo'lsa nima bo'ladi |
|---|---|---|
| Qachon | hodisa vaqti (mintaqa bilan), kerak bo'lsa yozilgan vaqti | timeline tuzilmaydi (10-dars) |
| Qayerda | ilova nomi va versiyasi, host, xizmat, endpoint | qaysi tizim tekshirilishi noma'lum |
| Kim | foydalanuvchi identifikatori, xizmat akkaunti | brute force va spraying farqlanmaydi |
| Qayerdan | manba IP, qurilma identifikatori | manbani bloklash yoki solishtirish mumkin emas |
| Nima | hodisa turi, obyekt (qaysi yozuv, fayl, resurs) | qoida erkin matnga tayanadi |
| Natija | muvaffaqiyat, rad etish, xato va uning sababi | hodisaning og'irligi aniqlanmaydi |

Bu ro'yxatga bitta narsa qo'shing: **bog'lovchi identifikator** (request id, session id). U bitta so'rovning gateway, ilova va baza loglaridagi izlarini birlashtiradi (28-dars).

### Qaysi hodisalar majburiy

OWASP ro'yxati har doim yozilishi kerak bo'lganlarni sanaydi. Asosiylari:

- kirish tekshiruvi (input validation) muvaffaqiyatsizliklari;
- autentifikatsiya muvaffaqiyati **va** muvaffaqiyatsizligi;
- avtorizatsiya (ruxsat) rad etilishlari;
- sessiya boshqaruvidagi nosozliklar, masalan token tekshiruvi o'tmasligi;
- ilova xatolari va tizim hodisalari (ishga tushish, to'xtash, konfiguratsiya);
- yuqori xavfli amallar: foydalanuvchi qo'shish, huquq o'zgartirish, ma'lumot eksporti.

Muvaffaqiyatni yozmaslik keng tarqalgan xato. Xato urinishlar internetga ochiq har tizimda doim bor, hodisaning og'irligini esa muvaffaqiyatli kirish belgilaydi (1-darsdagi SSH misoli).

OWASP Top 10:2025 ning `A09` bandi aynan shu bo'shliqlarni zaiflik deb hisoblaydi: hodisalar yozilmaydi yoki har xil yoziladi, loglar faqat lokal saqlanadi, yaxlitligi himoyalanmaydi, ogohlantirishlar ko'rib chiqilmaydi.

### Daraja (level)

`DEBUG`, `INFO`, `WARN`, `ERROR` dastur diagnostikasi uchun o'ylab topilgan. Daraja xavfsizlik ahamiyatini bildirmaydi: muvaffaqiyatli kirish `INFO` bo'lishi mumkin, lekin tergovda eng qimmatli yozuv. Shuning uchun SIEM'ga nima yuborilishini daraja bo'yicha emas, **hodisa turi** bo'yicha tanlang.

Hodisa turiga barqaror nom bering. OWASP Logging Vocabulary Cheat Sheet'da `authn_login_fail`, `authn_login_fail_max` kabi nomlar taklif qilingan. Qoida `message` ichidagi `failed` so'zini qidirmaydi, balki `event` maydonini tekshiradi. Matn o'zgarsa qoida jim qolib ketmaydi.

## Chuqurroq: struktura, sirlar va ishonch

### Erkin matn va struktura

Erkin matnli satr odamga qulay, mashinaga qimmat: har ilova o'z regex'ini talab qiladi (23-dars). Strukturali JSON yozuvi esa maydonlarni nomlaydi:

```json
{"time":"2026-03-10T09:00:02+05:00","event":"authn_login_fail","outcome":"failure","reason":"bad_password","user":"n.yusupova","src":"198.51.100.70","app":"api","request_id":"r-91a7"}
```

Struktura o'zi yetarli emas. Maydon nomlari jamoalar bo'ylab bir xil bo'lishi kerak (24-darsdagi normalizatsiya), qiymatlar esa cheklangan to'plamdan olinishi kerak: `outcome` uchun `success` yoki `failure`, "ok", "OK", "passed" emas.

### Logga nima yozilmaydi

OWASP ro'yxati quyidagilarni logga to'g'ridan-to'g'ri yozmaslikni, kerak bo'lsa o'chirish, maskalash, xeshlash yoki shifrlashni tavsiya qiladi:

- autentifikatsiya parollari;
- sessiya identifikatorlari va access token'lar;
- ma'lumotlar bazasi ulanish satrlari va shifrlash kalitlari;
- to'lov kartasi va bank hisobi ma'lumotlari;
- sezgir shaxsiy ma'lumot (sog'liq, davlat identifikatorlari);
- URL ichidagi foydalanuvchi nomi, parol va sezgir query parametrlar;
- yig'ilishi qonunga zid yoki foydalanuvchi rozi bo'lmagan ma'lumot.

Sessiyani kuzatish kerak bo'lsa, identifikator o'rniga uning xeshini yozing: bir xil sessiya bir xil xesh beradi, xeshdan sessiyani tiklab bo'lmaydi.

Log sirni yozishi xavfi oddiy diagnostikada paydo bo'ladi: butun so'rov tanasi, `Authorization` sarlavhasi, xato matnidagi ulanish satri. Shuning uchun himoya uch qatlamli: yozishdan oldin **tanlab olish** (allowlist maydonlar), umumiy logger darajasida **maskalash**, keyin logni o'qiy oladiganlar ro'yxatini cheklash.

### Ishonchsiz kirish

Foydalanuvchi yozgan har qiymat (`User-Agent`, login nomi, fayl nomi) logga kirganda soxta satr yoki boshqaruv belgisi bo'lib chiqishi mumkin. Himoya: qiymatni strukturali kodlovchi orqali yozish va yangi qator belgisini ko'rinadigan shaklga aylantirish. Bu mavzu to'liq 16-darsda.

### Kim yozgan maydon qanchalik ishonchli

Bitta yozuvdagi maydonlarning kelib chiqishi har xil va tahlilchi ularga bir xil ishonmasligi kerak.

| Maydon manbai | Misol | Ishonch |
|---|---|---|
| Server o'zi kuzatgan | ulanish kelgan manzil, server soati, autentifikatsiya qilingan akkaunt | yuqori, agar server buzilmagan bo'lsa |
| Mijoz yuborgan | `User-Agent`, login maydoniga yozilgan nom, `X-Forwarded-For` | past: istalgan matn bo'lishi mumkin |
| Keyin qo'shilgan | geo, aktiv egasi, bo'lim | qo'shilgan paytdagi ma'lumot bazasiga bog'liq (25-dars) |

Masalan, muvaffaqiyatsiz kirishdagi `user` qiymati mijoz yozgan matn: bunday akkaunt umuman bo'lmasligi mumkin. Muvaffaqiyatli kirishdagi `user` esa server tekshirgan identifikator. Qoida ikkalasini bir ustun deb sanasa, mavjud bo'lmagan nomlar hisobotda "hujum qilingan xodimlar" bo'lib ko'rinadi. Shuning uchun yozuvda imkon qadar ikkalasini ajrating: kiritilgan nom va topilgan akkaunt identifikatori alohida maydon bo'lsin, akkaunt topilmasa ikkinchisi bo'sh qolsin.

## Misol: manbalar qaysi savolga javob bermaydi

> **Ta'lim maqsadida.** Loglarni ko'rish va tekshirish xodim hamda mijozlarning shaxsga doir ma'lumotiga tegishi mumkin: real tizimda uni faqat ish beruvchi yoki tizim egasi bergan vakolat, e'lon qilingan maqsad va zarur hajm doirasida yig'ing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

`soc.logs.describe` har yozuv uchun besh savolni (kim, nima, qachon, qayerda, natija) to'ldiradi va javobsizlarini `missing` ro'yxatida qaytaradi. Bu model: u maydon mavjudligini tekshiradi, maydon to'g'riligini emas.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7 });
const rows = soc.sources.map((source) => {
  const events = day.of(source);
  const gaps = new Map<string, number>();
  for (const ev of events) for (const k of soc.logs.describe(ev).missing) gaps.set(k, (gaps.get(k) ?? 0) + 1);
  return { source, hodisa: events.length, javobsiz: [...gaps].map(([k, n]) => `${k}:${n}`).join(" ") || "-" };
}).filter((row) => row.hodisa > 0);
soc.table(rows);
const sample = soc.logs.describe(day.of("web")[5]);
console.log(sample.what, "| kim:", sample.who || "yo'q", "| qayerda:", sample.where, "|", sample.outcome);
```

```text
 source     | hodisa | javobsiz
------------+--------+-------------
 windows    | 245    | -
 sysmon     | 258    | outcome:258
 linux      | 70     | -
 auditd     | 4      | outcome:4
 web        | 445    | who:445
 dns        | 369    | who:369
 flow       | 1109   | who:1109
 proxy      | 360    | -
 fw         | 80     | who:80
 cloudtrail | 25     | -
 k8s        | 34     | -
 idp        | 52     | -
 mail       | 90     | -
GET /phpmyadmin/ | kim: yo'q | qayerda: www, 203.0.113.199 dan | failure
```

Ko'ring: web, dns, flow va fw yozuvlarida `kim` yo'q. Bu nuqson emas, manbaning tabiati: access log autentifikatsiya qilinmagan so'rovni, flow esa faqat manzillarni biladi. Lekin shundan kelib chiqadigan xulosa muhim: "kim" savoli uchun boshqa manba (ilova autentifikatsiya logi, proxy, identity provider) kerak bo'ladi va bu manbalar o'zaro `src` yoki `request_id` bilan bog'lanishi kerak. `sysmon` va `auditd` da `natija` ko'pincha yo'q: jarayon yaratilgani hodisaning o'zi, muvaffaqiyat alohida maydon emas. Har manbaning o'zi javob bera oladigan savollari bor, buni inventarga yozib qo'ying (4-darsdagi aktivlar ro'yxati yoniga).

### Sirni maskalash

Quyidagi satr sun'iy namuna: ilova xato paytida so'rovni to'liq yozib qo'ygan. `mask` naqshlar bilan sirlarni yashiradi, `neutralize` esa boshqaruv belgilarini ko'rinadigan qiladi.

```soc run
const line = 'login failed user=n.yusupova password=Qwerty!9 Authorization: Bearer abcdef1234567890 karta 4111 1111 1111 1111';
const { text, found } = soc.logs.mask(line);
console.log(text);
console.log("topildi:", found.join(", "));
const unknown = "kod=XK7-PLM-2291 (ichki bir martalik kod)";
console.log(soc.logs.mask(unknown).text, "| topildi:", soc.logs.mask(unknown).found.length);
console.log(soc.logs.neutralize("User-Agent: brauzer\r\nIKKINCHI SATR"));
```

```text
login failed user=n.yusupova password=*** Authorization: Bearer *** karta ****1111
topildi: bearer, password, card
kod=XK7-PLM-2291 (ichki bir martalik kod) | topildi: 0
User-Agent: brauzer\r\nIKKINCHI SATR
```

Birinchi satrda uch sir yashirildi. Ikkinchisida ichki bir martalik kod o'tib ketdi, chunki bunday naqsh ro'yxatda yo'q. Maskalash filtri hech qachon to'liq emas: u faqat tanish shaklni ushlaydi. Uchinchi satr `\r\n` ni matnga aylantirib, bitta yozuv bitta satr bo'lib qolishini ta'minlaydi.

### Mashq: log yozuvini tekshirish

Ilova yozuvlari talabga mos ekanini avtomatik tekshirish mumkin. Quyidagi starter faqat vaqt maydoni borligini ko'radi.

```soc run
type Entry = Record<string, unknown>;

function lint(entry: Entry): string[] {
  const problems: string[] = [];
  if (!entry.time) problems.push("vaqt");
  // TODO: mintaqani, kim/nima/natija/qayerdan va sirlarni tekshiring
  return problems;
}

console.log(lint({ time: "2026-03-10 09:00:00", msg: "login password=Qwerty!9" }));
```

```soc test
const good = { time: "2026-03-10T09:00:02+05:00", user: "n.yusupova", event: "authn_login_fail", outcome: "failure", src: "198.51.100.70" };
check("to'liq yozuvda muammo yo'q", () => lint(good).length === 0);
check("mintaqasiz vaqt muammo", () => lint({ ...good, time: "2026-03-10 09:00:02" }).join() === "vaqt");
check("Z bilan vaqt yaroqli", () => lint({ ...good, time: "2026-03-10T04:00:02.500Z" }).length === 0);
check("erkin matnli natija qabul qilinmaydi", () => lint({ ...good, outcome: "OK" }).join() === "natija");
check("kim va qayerdan yo'q", () => { const { user, src, ...rest } = good; return lint(rest).join() === "kim,qayerdan"; });
check("sir kutilmagan maydonda ham topiladi", () => lint({ ...good, msg: "Authorization: Bearer zz99yy88xx77" }).join() === "sir");
check("bo'sh yozuvda hamma bo'shliq", () => lint({}).join() === "vaqt,kim,nima,natija,qayerdan");
```

### Tahlilchi bo'shliqni qanday yozadi

Boshidagi tungi holatga qayting. Access logdan tahlilchi "`401` javoblar ko'paydi, manbalar ro'yxati mana" deb yoza oladi. "Parol tanlandi" deb yoza olmaydi, chunki akkaunt va sabab yo'q: `401` eskirgan token bilan qayta urinayotgan mobil ilovadan ham keladi. To'g'ri yozuv uch qismdan iborat: nima ko'rildi, qaysi savol javobsiz qoldi va uni yopish uchun kimdan nima so'raladi (ilova jamoasidan autentifikatsiya hodisasi, `user` va `reason` maydonlari bilan). Javobsiz savol ham natija: u log talabiga aylanadi.

## Qachon qo'llamaslik kerak

**"Hamma narsani yozamiz" strategiyasi.** To'liq so'rov tanasi va javoblar diskni to'ldiradi, qidiruvni sekinlashtiradi va sirlarni ko'paytiradi. Kerakli savoldan kelib chiqib maydon tanlang (21-dars).

**Har yozuvga `ERROR` yoki `WARN` berish.** Daraja inflyatsiyasi alert qoidalarini yaroqsiz qiladi. Xato parol oddiy hodisa, uning to'plami signal.

**Maskalashni yagona himoya deb bilish.** Yuqorida ko'rdingiz: naqshga mos kelmagan sir o'tadi.

**Sirni "xeshlab" hamma narsani yechish.** Past entropiyali qiymat (telefon raqami, karta raqami, qisqa kod) xeshini ro'yxat bo'yicha tekshirib tiklash mumkin. Bunday qiymatga kalitli usul yoki umuman yozmaslik kerak.

**Kuzatuvni maqsadsiz kengaytirish.** Foydalanuvchi ekranidagi matn yoki pochta mazmuni kabi ma'lumot tergovga kerak bo'lmasa, yig'ilmasin: kerakmas ma'lumot ham huquqiy, ham xavfsizlik yuki (2 va 20-darslar).

## Amalda nima qilish kerak

- Har muhim ilova uchun bir sahifalik "log shartnomasi" yozing: hodisa turlari ro'yxati, majburiy maydonlar, taqiqlangan maydonlar.
- Autentifikatsiya muvaffaqiyati va muvaffaqiyatsizligi, huquq rad etilishi va huquq o'zgarishi yozilayotganini test bilan tekshiring.
- Logger'ning markazlashgan qatlamida maskalash va strukturali kodlashni yoqing, har dasturchiga qoldirmang.
- Logda sir topilsa uni hodisa deb rasmiylashtiring: sirni almashtiring (rotate), nusxalar qayerga ketganini aniqlang, manbani tuzating.
- Manbalar inventariga har manba javob bera olmaydigan savollarni yozib qo'ying: tergovda vaqt tejaydi.

## Xulosa

- Yozuv voqeaning o'zi emas, tizim tanlagan tasvir: yozilmagan maydonni keyin tiklab bo'lmaydi.
- Yaxshi yozuv qachon, qayerda, kim, qayerdan, nima va natija savollariga javob beradi va bog'lovchi identifikator tashiydi.
- Daraja xavfsizlik ahamiyatini bildirmaydi: SIEM uchun hodisa turiga barqaror nom bering.
- Parol, token, karta va shunga o'xshash sirlar umuman yozilmasin; maskalash faqat ikkinchi qatlam.
- Keyingi dars yozuvdagi vaqt nima uchun ishonchsiz bo'lishi va uni qanday o'lchashni ko'rsatadi.
