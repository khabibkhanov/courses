---
n: 29
slug: baseline-va-anomaliya
title: "Baseline va anomaliya: mediana, MAD, percentil va mavsumiylik"
summary: "\"Odatdagidan ko'p\" degan gapni o'lchanadigan qilish: o'rtacha va standart og'ish nega aldaydi, mediana va MAD, percentil, soat va hafta kuni bo'yicha baseline, birinchi marta ko'rilgan obyekt va nol tarqalish muammosi. Laboratoriyada Avtopark'ning tashqi trafigi va login manzillari bo'yicha anomaliya qidiriladi va nega olti \"anomaliya\"dan beshtasi arzimas ekani ko'rsatiladi."
duration: 50
sources:
  - id: nist-ehandbook-outlier
    note: "1.3.5.17: o'zgartirilgan z-score 0.6745*(x - mediana)/MAD, |M| > 3.5 chegarasi (Iglewicz va Hoaglin), masking va swamping, normal taqsimot farazi"
  - id: nist-ehandbook-mad
    note: "1.3.5.6: variance, standart og'ish, MAD va IQR; MAD va IQR'ning chetga chiqqan qiymatlarga chidamliligi"
  - id: attack-t1078
    note: "Valid Accounts: qonuniy hisob ma'lumotlari bilan kirish; zararli dastur va vositasiz faoliyatni aniqlash qiyinligi; faol bo'lmagan akkauntlar"
quiz:
  - q: "Oxirgi 8 kunlik trafik (MB): 12, 9, 11, 10, 13, 11, 10, 400. 400 ni o'rtacha va standart og'ish bilan baholasak z = 2.5 chiqadi va 3 chegarasidan o'tmaydi. Nega?"
    options:
      - "400 shu tarix uchun normal qiymat, chunki u uch sigma qoidasidan o'tmagan"
      - "400 ning o'zi o'rtacha va standart og'ishni shishirib, o'z ballini pasaytiradi"
      - "z-score faqat normal taqsimotda hisoblanadi, boshqa ma'lumotda 3 dan oshmaydi"
      - "Chegara 3 emas, 3.5 bo'lishi kerak edi, shunda 400 anomal deb topilardi"
    answer: 1
    explain: "Bu masking: tekshirilayotgan qiymat o'lchov asosiga kirib, markazni va tarqalishni o'ziga tortadi. Mediana va MAD bitta katta qiymatga deyarli sezgir emas."
  - q: "Akkaunt ro'yxatidagi baseline soat 05:00 uchun har kuni 0 xato login ko'rsatadi, bugun esa 33 ta. MAD = 0. To'g'ri xulosa?"
    options:
      - "Ball hisoblab bo'lmadi, demak bu slot uchun hodisa odatiy deb yopiladi"
      - "MAD 0 bo'lgani uchun ball cheksiz: manba darhol avtomatik bloklanishi kerak"
      - "Tarqalish nol, z-score ishlamaydi: mutlaq chegara kabi alohida qoida kerak"
      - "Tarix yaroqsiz: uni o'chirib, bugungi 33 tani ham qo'shib qaytadan yig'ish kerak"
    answer: 2
    explain: "Nolga bo'lish imkonsiz, \"ball yo'q\" degani \"xavf yo'q\" emas. Nol tarixli slotlarda mutlaq chegara va boshqa signallar ishlaydi."
  - q: "Modelda tashqi trafik bo'yicha 6 ta host anomal chiqdi, ulardan 5 tasining bugungi hajmi 1 MB dan kichik. Nima qilish kerak?"
    options:
      - "Ball yoniga mutlaq minimal hajm (ahamiyat) shartini qo'shish"
      - "Oltitasini ham incident deb ochish: ball 3.5 dan yuqori"
      - "O'rtacha va standart og'ishga qaytish: ular doim kam alert beradi"
      - "Eng katta balli hostni istisnoga qo'shib, qolgan beshtasini tekshirish"
    answer: 0
    explain: "Tarix deyarli nol bo'lsa, bir necha yuz kilobayt ham juda katta ball beradi. Ahamiyat chegarasi ball bilan birga qo'llanadi."
  - q: "Birinchi marta ko'rilgan `user + davlat` juftligi nima?"
    options:
      - "Akkaunt buzilganining isboti, chunki tarixda bunday juftlik hech bo'lmagan"
      - "Shovqin: yangi juftlik deyarli har doim mobil tarmoqdan, ularni yopaverish mumkin"
      - "Baseline xatosi: to'g'ri yig'ilgan tarixda yangi juftlik paydo bo'lmasligi kerak"
      - "Tekshirishga arziydigan signal: safar yoki VPN ham shunday ko'rinadi"
    answer: 3
    explain: "Yangi obyekt \"tarixda yo'q\" degan gapni aytadi, zararli degan gapni emas. Kontekst (qurilma, MFA, keyingi amallar) qarorni belgilaydi."
  - q: "Hujumchi bir oy davomida kuniga sal ko'proq ma'lumot yuklab, hajmni asta oshirdi. Sirpanuvchi 30 kunlik baseline nima qiladi?"
    options:
      - "Albatta ushlaydi, chunki 30 kunlik mediana hujumdan oldingi darajada qotib turadi"
      - "Asta o'sishni \"odatiy\"ga qo'shib yuborishi mumkin: boshqa taqqoslash ham kerak"
      - "Har kuni alert beradi, chunki har yangi qiymat kechagisidan katta bo'ladi"
      - "Ushlaydi, chunki asta o'sishda MAD nolga tushib, ball keskin ko'tariladi"
    answer: 1
    explain: "Baseline ko'rganini normal deb qabul qiladi. Uzunroq oyna, muzlatilgan etalon davr yoki peer group taqqoslashi shu ko'r nuqtani kamaytiradi."
  - q: "T1078 (Valid Accounts) faoliyatini aniqlashda baseline nega foydali?"
    options:
      - "Parol to'g'ri, shuning uchun farq ko'pincha vaqt, qurilma kabi xatti-harakatda ko'rinadi"
      - "Baseline ishlatilgan parolning o'g'irlanganini uning xeshidan aniqlab beradi"
      - "Qonuniy akkaunt bilan zararli amal qilib bo'lmaydi, faqat login vaqti qoladi"
      - "Bunda zararli fayl albatta qoladi, baseline esa uning hajmini o'lchab beradi"
    answer: 0
    explain: "Qonuniy hisob bilan kirishda login muvaffaqiyatli va ko'pincha zararli fayl yo'q. Qoladigani vaqt, manba, qurilma va amallardagi g'ayrioddiylik."
task:
  title: "Anomaliya qarori: ball, nol tarqalish va minimal hajm"
  prompt: |
    `judge(history, value, floor)` funksiyasini yozing. `history` - oldingi davrlar qiymatlari, `value` - bugungi qiymat. Qoidalar tartib bilan:

    1. `history` 7 dan kam bo'lsa `"tarix-kam"`;
    2. `value < floor` bo'lsa `"odatiy"` (ahamiyatsiz hajm);
    3. MAD 0 bo'lsa: `value` tarixdagi eng katta qiymatdan katta bo'lsa `"anomal"`, aks holda `"odatiy"`;
    4. aks holda o'zgartirilgan z-score 3.5 dan katta bo'lsa (faqat yuqori tomon) `"anomal"`, aks holda `"odatiy"`.

    `soc.siem.stats` va `soc.siem.zscore` dan foydalanishingiz mumkin.
  lang: ts
  starter: |
    function judge(history: number[], value: number, floor: number): string {
      // TODO: o'rtacha o'rniga mediana va MAD, nol tarqalish va minimal hajm
      const mean = history.reduce((a, b) => a + b, 0) / history.length;
      return value > 3 * mean ? "anomal" : "odatiy";
    }

    console.log(judge([12, 9, 11, 10, 13, 11, 10, 400], 90, 5));
  solution: |
    function judge(history: number[], value: number, floor: number): string {
      if (history.length < 7) return "tarix-kam";
      if (value < floor) return "odatiy";
      const s = soc.siem.stats(history);
      if (s.mad === 0) return value > Math.max(...history) ? "anomal" : "odatiy";
      return soc.siem.zscore(value, s, "mad")! > 3.5 ? "anomal" : "odatiy";
    }

    console.log(judge([12, 9, 11, 10, 13, 11, 10, 400], 90, 5));
  solutionNotes: |
    - Tarix kam bo'lsa hukm chiqarilmaydi: bu "odatiy" bilan bir xil emas.
    - Minimal hajm statistik farqni amaliy ahamiyatdan ajratadi.
    - MAD 0 bo'lganda bo'lish o'rniga sodda va tushuntiriladigan qoida ishlaydi.
    - Faqat yuqori tomon: trafik kamayishi boshqa savol (masalan manba jim qolishi, 30-dars).
    - Qiymatlar va chegaralar o'quv uchun; real qiymatni o'z ma'lumotingizda sinab tanlaysiz.
  checklist:
    - "7 dan kam tarixda hukm yo'q"
    - "floor dan kichik qiymat hech qachon anomal emas"
    - "bitta katta tarixiy qiymat bugungi anomaliyani yashirmaydi"
    - "MAD 0 holatida xato yo'q"
---

## Muammo

Rahbar so'raydi: "`ws-118` kecha 5 GB ni tashqariga yubordi. Bu ko'pmi?" Tahlilchi "ko'p" deydi. Nima bilan solishtirib? Dasturchi noutbuki uchun 5 GB odatiy bo'lishi, moliya xodimi uchun esa mislsiz bo'lishi mumkin. Tunda ishlaydigan backup hosti uchun 30 GB ham jimgina o'tadi.

Ikkinchi holat: qoida "o'rtachadan uch standart og'ishdan ko'p bo'lsa" deb yozilgan va katta yuklashni o'tkazib yubordi, chunki o'sha yuklashning o'zi o'rtachani va og'ishni shishirgan.

**Baseline** - odatiy xatti-harakatning o'lchangan tasviri. **Anomaliya** - undan sezilarli farq. Ikkala so'z ham o'lchov, tarix va chegara aytilmasa, ma'nosiz.

## Asosiy g'oya

Qonuniy hisob ma'lumotlari bilan kirgan hujumchi (ATT&CK T1078, Valid Accounts) parolni to'g'ri teradi va ko'pincha zararli dastur ishlatmaydi. Login muvaffaqiyatli, qoida jim. Farq faqat xatti-harakatda ko'rinishi mumkin: notanish manzil, g'ayrioddiy soat, ko'p ma'lumot, umuman ishlatilmagan akkaunt. Shu farqni topish uchun "odatiy" ni bilish kerak.

Baseline'ni uch savol bilan quring:

1. **Kimniki:** foydalanuvchi, host, manba, butun tashkilot yoki tengdoshlar guruhi.
2. **Qaysi o'lchov:** soni, hajmi, noyob obyektlar soni, birinchi ko'rinish.
3. **Qaysi davr:** necha kun va qanday mavsumiylik (soat, hafta kuni).

### Markaz va tarqalish

NIST e-Handbook tarqalishni o'lchashning bir necha usulini beradi: variance va standart og'ish, median absolute deviation, interquartile range. Standart og'ish ma'lumot normal taqsimotga yaqin bo'lganda yaxshi; uzun dumli, ya'ni ba'zan juda katta qiymat chiqadigan ma'lumotda MAD va IQR chidamliroq. Xavfsizlik telemetriyasi (trafik hajmi, hodisalar soni) ko'pincha aynan shunday.

- **Mediana:** saralangan qiymatlarning o'rtasi.
- **MAD:** har qiymatning medianadan uzoqligi olinadi, shu uzoqliklarning medianasi.
- **O'zgartirilgan z-score** (Iglewicz va Hoaglin): `M = 0.6745 * (x - mediana) / MAD`. NIST sahifasi `|M| > 3.5` bo'lgan kuzatuvlarni mumkin bo'lgan chetga chiqqanlar deb belgilashni tavsiya sifatida keltiradi.

Muhim cheklov: bu testlar ma'lumot normal taqsimotga yaqin deb faraz qiladi. Telemetriya odatda normal emas, shuning uchun 3.5 - boshlang'ich nuqta, qonun emas. NIST outlier'ni ko'r-ko'rona o'chirishni ham tavsiya qilmaydi: xato ekanini isbotlay olmasangiz, u ma'lumot.

### Percentil

Percentil savolni boshqacha beradi: "kunlarning 95 foizida qiymat shundan past edi". U tarqalish shakliga faraz qilmaydi va tushunarli. Kamchiligi: 95-percentil ta'rifi bo'yicha kunlarning 5 foizi uni oshib o'tadi. Kuniga 1000 obyektni kuzatsangiz, bu kuniga o'nlab "anomaliya" demak (34-dars, base rate).

### Qo'lda hisoblab ko'ring

Formulani bir marta qo'lda bajarish uning nima qilishini tushuntiradi. Qiymatlar: 9, 10, 10, 11, 12, 13, va bugungi 30. Tarixning medianasi 10.5. Har qiymatning medianadan uzoqligi: 1.5, 0.5, 0.5, 0.5, 1.5, 2.5. Shu uzoqliklarning medianasi, ya'ni MAD, 1. Bugungi qiymat uchun `0.6745 * (30 - 10.5) / 1 = 13.15`, bu 3.5 dan ancha katta.

Endi tarixga bitta 300 qo'shing. Mediana 11 ga siljiydi, MAD 1 ligicha qoladi va 30 baribir anomal ko'rinadi. O'rtacha esa 10.8 dan 52 atrofiga sakraydi, standart og'ish 1.5 dan 109 ga chiqadi va 30 "o'rtachadan past" bo'lib qoladi. Bitta iflos kun butun qoidani o'chirib qo'ydi, va buni hech qanday xato xabari bildirmaydi.

### Qaysi o'lchovni olish

Hajm yoki son eng oson, lekin har doim eng foydalisi emas. Exfiltration uchun tashqariga yuborilgan bayt, parol sochish uchun noyob akkauntlar soni, razvedka uchun noyob manzil yoki port soni ma'noliroq. Nisbat ham ishlaydi: yuborilgan baytning qabul qilinganga nisbati oddiy brauzing uchun kichik, yuklash uchun katta. Bir o'lchov bir savolga javob beradi; o'nta o'lchovni bitta ballga qo'shib yuborsangiz, nima o'zgarganini tushuntirib bo'lmaydi.

Obyekt tanlovi ham natijani belgilaydi. Butun tashkilot bo'yicha jamlansa, bitta hostning o'sishi umumiy hajmda yo'qoladi. Har foydalanuvchi bo'yicha olinsa, sezgirlik oshadi, ammo har birining tarixi qisqaroq va shovqinliroq bo'ladi.

## Chuqurroq: masking, mavsumiylik va yangi obyekt

### Masking va swamping

NIST ikki hodisani ajratadi. **Masking:** bir nechta chetga chiqqan qiymat bir-birini yashiradi, chunki ular test statistikasining o'zini buzadi. **Swamping:** aksincha, yaxshi nuqtalar ham outlier deb belgilanadi. Himoyada masking xavfliroq: oldingi kunlarda ham kichik exfiltration bo'lgan bo'lsa, baseline allaqachon zaharlangan.

### Mavsumiylik

Dispetcher kechasi ishlaydi, buxgalter oy oxirida, backup 02:00 da. Bitta umumiy o'rtacha dushanba tongidagi 200 ta loginni anomaliya deb ko'radi va yakshanba tungi 5 tasini sezmaydi. Yechim - slot bo'yicha baseline: soat (24 ta), hafta kuni (7 ta) yoki hafta soati (168 ta). Har slot o'z tarixiga solishtiriladi. Narxi - slot ko'paygan sari har biriga kamroq namuna tushadi: 168 slot uchun bir haftalik tarix bitta qiymat beradi, undan tarqalish chiqmaydi. Slot vaqti mahalliy vaqtda bo'lsin, chunki odamlar UTC'da ishlamaydi.

### Yangi obyekt va sovuq boshlanish

Ba'zi signallar sonni emas, **yangilikni** o'lchaydi: bu akkaunt bu mamlakatdan birinchi marta kirdi, bu host bu domenni birinchi marta so'radi, bu rol bu API'ni birinchi marta chaqirdi. Bu `first seen` mantig'i tushunarli va arzon. Uning muammosi - sovuq boshlanish: yangi xodim, yangi server va yangi ilova uchun hamma narsa birinchi marta. Tarix ham qisqa bo'lsa, birinchi haftada har qoida shovqin beradi. Shuning uchun natijada "tarix yetarli emas" alohida holat bo'lishi kerak.

Tengdoshlar guruhi (peer group) yangi obyektga yordam beradi: yangi dispetcherni boshqa dispetcherlar bilan solishtiring.

### Baseline ham nishon

Baseline nimani ko'rsa, shuni normal deb oladi. Asta-sekin o'sish, hujum davrida o'rgatilgan model yoki bir necha oylik "shovqinli" akkaunt farqni yo'qotadi. Choralar: etalon davrni tekshirilgan paytdan olish va muzlatish, uzun va qisqa davrni birga kuzatish, mutlaq chegaralar (masalan har qanday host uchun kunlik yuklash shipi).

## Misol: Avtopark trafigi va loginlari

> **Ta'lim maqsadida.** Ish vaqtidan tashqari katta yuklash va parol sochish izlari bu yerda faqat sintetik log sifatida berilgan; bunday amal Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Xodim xatti-harakati baseline'i shaxsga doir ma'lumot: faqat vakolat va zarur hajm doirasida yuriting (O'RQ-547, 10-modda, kurs talqini). Batafsil: 2-dars.

### O'rtacha nega yetmaydi

```soc run
const kunlar = [12, 9, 11, 10, 13, 11, 10, 400];
const s = soc.siem.stats(kunlar);
console.log(`o'rtacha ${s.mean.toFixed(1)}, sd ${s.sd.toFixed(1)}, mediana ${s.median}, MAD ${s.mad}`);
console.log(`400 ning z balli:   ${soc.siem.zscore(400, s)!.toFixed(2)}`);
console.log(`400 ning MAD balli: ${soc.siem.zscore(400, s, "mad")!.toFixed(1)}`);
console.log(`95-percentil: ${soc.siem.percentile(kunlar, 95)!.toFixed(1)}`);
```

```text
o'rtacha 59.5, sd 137.6, mediana 11, MAD 1
400 ning z balli:   2.47
400 ning MAD balli: 262.4
95-percentil: 264.5
```

O'rtacha va standart og'ish 400 ni o'z ichiga olgani uchun uni "uch sigma ichida" deb ko'rsatadi. Mediana va MAD esa 400 ni yuzlab birlik uzoqda deb topadi. Percentil ham shu qiymatga tortiladi: 8 ta namunada 95-percentil eng katta qiymatlar orasida interpolyatsiya qilinadi, kichik tarixda u ma'lumot bermaydi.

### Tashqi trafik: ball va ahamiyat

Sakkiz kunlik flow logida har ichki host tashqariga yuborgan hajmni kunma-kun jamlab, oxirgi kunni oldingilari bilan solishtiramiz. Ssenariyda bitta host oxirgi kuni ko'p yuklaydi.

```soc run
const day = soc.day({ date: "2026-03-16", days: 8, seed: 5, scenarios: ["exfiltration"] });
const external = day.of("flow").filter((e) => !e.dst!.startsWith("10."));
const rows = [...soc.groupBy(external, "src")].flatMap(([src, events]) => {
  const perDay = [...soc.groupBy(events, (e) => soc.time.local(e.t).slice(0, 10))]
    .map(([date, g]) => ({ date, mb: g.reduce((a, e) => a + Number(e.data.orig_bytes), 0) / 1e6 }));
  const today = perDay.find((d) => d.date === "2026-03-23");
  const history = perDay.filter((d) => d.date !== "2026-03-23").map((d) => d.mb);
  if (!today || history.length < 5) return [];
  return [{ src, kun: history.length, mediana_mb: +soc.siem.stats(history).median.toFixed(3), bugun_mb: +today.mb.toFixed(3), ball: +(soc.siem.zscore(today.mb, history, "mad") ?? 0).toFixed(1) }];
});
const high = rows.filter((r) => r.ball > 3.5).sort((a, b) => b.ball - a.ball);
console.log(`${rows.length} host, ball > 3.5: ${high.length} ta, shundan bugun 1 MB dan katta: ${high.filter((r) => r.bugun_mb > 1).length} ta`);
soc.siem.print(high);
```

```text
30 host, ball > 3.5: 6 ta, shundan bugun 1 MB dan katta: 1 ta
 src          | kun | mediana_mb | bugun_mb | ball
--------------+-----+------------+----------+----------
 10.20.10.118 | 5   | 0.074      | 5723.304 | 329857.2
 10.20.10.121 | 5   | 0.057      | 0.106    | 41.7
 10.20.10.106 | 5   | 0.08       | 0.162    | 8.6
 10.20.10.130 | 5   | 0.139      | 0.184    | 6
 10.20.10.120 | 5   | 0.146      | 0.161    | 4.1
 10.20.10.111 | 5   | 0.082      | 0.118    | 3.6
```

Olti host statistik jihatdan "anomal", lekin faqat bittasi amalda ahamiyatli: `10.20.10.118` odatda arzimas hajm yuborgan va bugun bir necha gigabayt. Qolganlari kilobaytlar darajasidagi tebranish. Ball chegarasiga minimal hajm sharti qo'shilmasa, navbat shunday "anomaliya"larga to'ladi. Tarix faqat ish kunlari bor hostlarda 5 namuna: dam olish kunlari ofis noutbuklari o'chiq. Bu juda qisqa, real tizimda bir necha hafta kerak.

### Nol tarqalish va yangi obyekt

Identity logida parol sochish kuni. Xato loginlar bo'yicha soatlik baseline va birinchi marta ko'rilgan juftliklar.

```soc run
const day = soc.day({ date: "2026-03-16", days: 8, seed: 5, scenarios: ["password-spray"] });
const cut = soc.time.parse("2026-03-23T00:00:00+05:00");
const idp = day.of("idp");
const before = idp.filter((e) => e.t < cut), today = idp.filter((e) => e.t >= cut);
const base = soc.siem.baseline(before.filter((e) => e.data.result === "failure"), { by: "hour", from: day.start, to: cut });
for (const w of soc.siem.tumbling(today.filter((e) => e.data.result === "failure"), 3600)) {
  if (w.count < 5) continue;
  const r = base.score("", w.start, w.count, "mad") as { n: number; median: number; mad: number; score: number | null };
  console.log(`${soc.time.local(w.start).slice(11, 16)}: ${w.count} xato; tarix n=${r.n}, mediana ${r.median}, MAD ${r.mad}, ball ${r.score}`);
}
const ok = (list: typeof idp) => list.filter((e) => e.data.result === "success");
for (const field of [["user", "country"], ["user", "src"]]) {
  const fresh = soc.siem.firstSeen(ok(before), ok(today), field);
  console.log(`yangi ${field.join("+")}: ${fresh.length} ta, hujumga tegishlisi ${fresh.filter((f) => day.malicious(f.event)).length} ta`);
}
```

```text
05:00: 32 xato; tarix n=7, mediana 0, MAD 0, ball null
06:00: 28 xato; tarix n=7, mediana 0, MAD 0, ball null
yangi user+country: 1 ta, hujumga tegishlisi 1 ta
yangi user+src: 18 ta, hujumga tegishlisi 1 ta
```

Spraying soatlarida tarix har kuni nol, shuning uchun MAD ham nol va ball `null`. Bu eng ochiq anomaliya, lekin formula javob bermaydi: nol tarixli slotga mutlaq chegara kerak. `user + davlat` yangiligi bitta signal berdi va u haqiqiy. `user + manzil` esa 18 ta berdi va 17 tasi oddiy: mobil tarmoqda manzil tez-tez o'zgaradi. Qaysi obyektni "yangi" deb sanash shovqin darajasini belgilaydi.

### Mashq: anomaliya qarori

```soc run
function judge(history: number[], value: number, floor: number): string {
  // TODO: o'rtacha o'rniga mediana va MAD, nol tarqalish va minimal hajm
  const mean = history.reduce((a, b) => a + b, 0) / history.length;
  return value > 3 * mean ? "anomal" : "odatiy";
}

console.log(judge([12, 9, 11, 10, 13, 11, 10, 400], 90, 5));
```

```soc test
const h = [12, 9, 11, 10, 13, 11, 10, 400];
check("bitta katta tarixiy qiymat yashirmaydi", () => judge(h, 90, 5) === "anomal" && judge(h, 13, 5) === "odatiy");
check("tarix kam", () => judge([1, 2, 3], 1000, 0) === "tarix-kam");
check("floor dan kichik qiymat odatiy", () => judge([0, 0, 0, 0, 0, 0, 0.01], 0.5, 1) === "odatiy");
check("nol tarqalish: tarix maksimumidan katta", () => judge([0, 0, 0, 0, 0, 0, 0], 33, 5) === "anomal" && judge([5, 5, 5, 5, 5, 5, 40], 30, 5) === "odatiy");
check("pasayish anomal emas", () => judge([100, 110, 90, 105, 95, 100, 98], 10, 5) === "odatiy");
check("o'rtachaga emas, medianaga tayanadi", () => judge([10, 10, 11, 9, 10, 12, 8, 1000], 40, 5) === "anomal");
```

### Natijani tahlilchiga yetkazish

Anomaliya alerti faqat ball bilan kelsa, tahlilchi undan hech narsa qila olmaydi. Kartada solishtirishning o'zi ko'rinsin: bugungi qiymat, odatdagi qiymat (mediana), tarix davri va namuna soni, qaysi obyekt bilan solishtirilgani. "`10.20.10.118` bugun 5723 MB yubordi, oldingi 5 ish kunida medianasi 1 MB dan kichik" degan bir satr "ball 329857" dan foydaliroq.

Keyingi savollar ham oldindan yozilsin: manzil qaysi xizmatga tegishli, shu akkaunt uchun bu ish vazifasiga mosmi, yuklashdan oldin ichki serverdan katta hajm olinganmi, egasi buni tasdiqlaydimi. Javoblar anomaliyani oddiy ish, siyosat buzilishi yoki hodisa nomzodi deb ajratadi. Qaror va sababi yozib qo'yiladi: shu obyekt keyingi safar chiqqanda tahlilchi noldan boshlamaydi, qoida egasi esa qaysi istisno yoki chegarani o'zgartirishni biladi (36-dars).

## Qachon qo'llamaslik kerak

**Aniq qoida yetganda anomaliya modeli kerak emas.** Audit o'chirildi, canary akkaunt ishlatildi, service account'ga interaktiv kirish: bunday holatlar ro'yxat va shart bilan topiladi.

**Tarix qisqa yoki iflos bo'lsa ball bermang.** Bir haftalik yoki hodisa davrida yig'ilgan baseline yolg'on ishonch beradi.

**Anomaliyani hujum demang.** U "g'ayrioddiy" degani. Yangi loyiha, migratsiya va oy yopilishi ham g'ayrioddiy.

**Har xodimni ko'r-ko'rona profillamang.** Xatti-harakat baseline'i shaxsni kuzatish vositasi: maqsad, hajm, kim ko'ra olishi va saqlash muddati yozilsin (2-dars). Natijani intizomiy xulosa uchun ishlatish alohida va yurist bilan hal qilinadigan masala.

**Tushuntirib bo'lmaydigan ballga qaror bog'lamang.** Tahlilchi "nega 87 ball" degan savolga javob topa olmasa, alert yopiladi yoki e'tiborsiz qoladi.

## Amalda nima qilish kerak

- Har anomaliya qoidasi uchun yozing: obyekt, o'lchov, davr, mavsumiylik, chegara va minimal hajm.
- "Tarix yetarli emas" va "nol tarqalish" holatlarini alohida chiqaring, jim "odatiy" ga aylantirmang.
- Baseline tarixidan tasdiqlangan hodisa kunlarini chiqarib tashlang va buni yozib qo'ying.
- Chegarani o'tgan davr ma'lumotida orqaga sinab, kuniga nechta alert berishini hisoblang.
- Anomaliya signalini yakka alert emas, boshqa dalil bilan birga ko'taring (38-dars).
- Har baseline'ning egasi va qayta ko'rish sanasi bo'lsin: xodim lavozimi almashsa, yangi xizmat ishga tushsa yoki ofis ko'chsa, "odatiy" ham o'zgaradi.
- Qaror sifatini kuzating: anomaliya alertlarining qanchasi tekshiruvdan keyin oddiy ish bo'lib chiqdi va qaysi obyektlar qayta-qayta shovqin beryapti. Bu sonlar chegara va minimal hajmni tuzatish uchun asos.

## Xulosa

- Baseline: kimniki, qaysi o'lchov va qaysi davr; busiz "ko'p" ma'nosiz.
- O'rtacha va standart og'ish bitta katta qiymatdan buziladi; mediana va MAD chidamliroq. 0.6745 va 3.5 boshlang'ich nuqta.
- Ball yuqori bo'lishi ahamiyatli degani emas: modelda 6 ta anomaliyaning 5 tasi kilobaytlar edi.
- MAD 0 va qisqa tarix alohida ishlanadi.
- Yangi obyekt signali foydali, lekin qaysi obyekt tanlanganiga bog'liq.
- Baseline'ning o'zi zaharlanishi mumkin. Keyingi dars: ma'lumot umuman kelmayotganini qanday bilish.
