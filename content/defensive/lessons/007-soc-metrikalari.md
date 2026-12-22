---
n: 7
slug: soc-metrikalari
title: "SOC metrikalari: MTTD, MTTR, navbat va alert yuklamasi"
summary: "Aniqlash va javob vaqtlari qanday ta'riflanadi, o'rtacha nega aldaydi, median va p90, Little qonuni va M/M/c navbat modeli, analitik sonini baholash va metrikani o'yinga aylantirmaslik; laboratoriyada hisob va navbat mashqi."
duration: 45
sources:
  - id: nist-800-55
    note: "800-55v1: o'lchov turlari (implementation, effectiveness, efficiency, impact), median va o'rtacha, ordinal va interval shkala"
  - id: little-law
    note: "Little (1961): L = λW bog'liqligi; maqola matni bu yerda qayta tekshirilmagan, qonun umumiy shaklda keltirilgan"
  - id: mitre-11-strategies
    note: "Strategy 10: median va percentil, metrikani o'yinga aylanishi, sifat nazorati va metrikani odamlarni jazolashga ishlatmaslik"
quiz:
  - q: "To'qqizta hodisa 10 daqiqada, bittasi 1000 daqiqada aniqlandi. Qaysi ko'rsatkich odatiy hodisani yaxshiroq tasvirlaydi?"
    options:
      - "O'rtacha: u o'nta hodisani teng hisobga oladi"
      - "Median, yoniga p90 va dumni alohida ko'rish"
      - "Maksimum: eng yomon holat darajani ko'rsatadi"
      - "1000 daqiqalik holatsiz o'rtacha"
    answer: 1
    explain: "Bitta uzun hodisa o'rtachani keskin ko'taradi. Median ko'pchilikni, p90 esa yomon dumni ko'rsatadi."
  - q: "Soatiga 12 alert keladi, har biri o'rtacha 30 daqiqa ishda turadi. Little qonuni bo'yicha bir vaqtda o'rtacha nechta alert tizimda?"
    options:
      - "6 ta alert"
      - "24 ta alert"
      - "0.4 ta alert"
      - "360 ta alert"
    answer: 0
    explain: "L = λW = 12 * 0.5 soat = 6. Birliklar mos bo'lishi shart: λ soatda, W ham soatda."
  - q: "M/M/c modelida bandlik rho = 1 yoki undan katta bo'lsa nima bo'ladi?"
    options:
      - "To'liq bandlikda navbat bir xil uzunlikda turadi"
      - "Kutish vaqti bandlikka mutanosib ravishda biroz uzayadi"
      - "Navbat o'sishda davom etadi, barqaror holat yo'q"
      - "Tahlilchilar tezlashadi va navbat o'zi tenglashib qoladi"
    answer: 2
    explain: "Kelish oqimi xizmat quvvatidan kam bo'lmasa, navbat cheksiz o'sadi. O'rtacha yuklama 100 foizdan sal past bo'lsa ham kutish keskin oshadi."
  - q: "Jamoaga \"MTTR 1 soatdan oshmasin\" maqsadi qo'yildi. Nima kutiladi?"
    options:
      - "Intizom oshib, tergov sifati vaqt bilan birga yaxshilanadi"
      - "Alertlar kamayadi, chunki har biri tez yopilib ketadi"
      - "Hech narsa o'zgarmaydi: maqsad faqat hisobotga tegishli"
      - "Ba'zi alertlar tekshirilmay yopiladi, sifat nazorati kerak"
    answer: 3
    explain: "MITRE: yopilish vaqtiga bog'langan SLA zaif tergovga majburlashi mumkin. Vaqt metrikasi yoniga sifat tekshiruvi qo'yiladi."
  - q: "NIST SP 800-55 o'lchov turlaridan qaysi biri \"tizimlarning necha foizi log yuboryapti\" savoliga mos?"
    options:
      - "Impact: biznesga ta'siri"
      - "Implementation: joriy etilganlik"
      - "Efficiency: resurs va vaqt sarfi"
      - "Effectiveness: natija berishi"
    answer: 1
    explain: "Implementation o'lchovlari nazorat joriy etilgan darajani, ko'pincha foizda, ko'rsatadi. Effectiveness u ishlayaptimi degan savolga javob beradi."
  - q: "MTTD qaysi ikki vaqt orasidagi farq (kurs laboratoriyasi ta'rifida)?"
    options:
      - "Aniqlanishdan yopilishgacha"
      - "Tasdiqlashdan containment'gacha"
      - "Hodisa boshlanishidan aniqlanishgacha"
      - "Alert kelishidan smena oxirigacha"
    answer: 2
    explain: "Kursda mttd = start -> detected, mtta = detected -> acked, mttc = detected -> contained, mttr = detected -> resolved. Boshqa jamoalarda ta'rif farq qilishi mumkin."
task:
  title: "Nechta tahlilchi kerak"
  prompt: |
    `minAnalysts(lambda, mu, maxWaitMin)` funksiyasini yozing. `lambda` - soatiga keladigan alert soni, `mu` - bitta tahlilchi soatiga yopadigan alert soni, `maxWaitMin` - navbatdagi o'rtacha kutish chegarasi (daqiqa).

    1. `soc.ir.mmc(lambda, mu, c)` dan foydalaning: u `stable` va `wq` (soatda) qaytaradi.
    2. Barqaror (`stable`) va `wq` daqiqaga o'tkazilganda chegaradan oshmaydigan eng kichik `c` ni qaytaring.
    3. Natija `lambda / mu` dan katta bo'lishi kerak: bandlik 1 ga yetsa navbat barqaror emas.

    Bu model: real navbatda tanaffus, tekshiruv chuqurligi va severity ustuvorligi bor.
  lang: ts
  starter: |
    function minAnalysts(lambda: number, mu: number, maxWaitMin: number): number {
      // TODO: faqat yuklamani qoplaydigan sonni oladi, kutish vaqtini hisobga olmaydi
      return Math.ceil(lambda / mu);
    }

    console.log("10 daqiqa:", minAnalysts(12, 4, 10));
    console.log("2 daqiqa:", minAnalysts(12, 4, 2));
  solution: |
    function minAnalysts(lambda: number, mu: number, maxWaitMin: number): number {
      let c = Math.max(1, Math.floor(lambda / mu));
      while (true) {
        const q = soc.ir.mmc(lambda, mu, c);
        if (q.stable && q.wq * 60 <= maxWaitMin) return c;
        c++;
      }
    }

    console.log("10 daqiqa:", minAnalysts(12, 4, 10));
    console.log("2 daqiqa:", minAnalysts(12, 4, 2));
  solutionNotes: |
    - `Math.ceil(lambda / mu)` faqat quvvatni qoplaydi; bandlik 1 bo'lsa navbat cheksiz o'sadi.
    - Qidiruv `c` ni bittadan oshiradi va birinchi mos keladiganini qaytaradi.
    - `wq` soatda, chegara daqiqada: 60 ga ko'paytirish unutilmasin.
    - Natija quyi chegara: ta'til, kasallik, tergov va o'qish vaqti uchun zaxira qo'shiladi.
  checklist:
    - "Barqarorlik tekshirilgan"
    - "Birliklar (soat, daqiqa) to'g'ri"
    - "Eng kichik mos c qaytadi"
    - "Boshqa lambda va mu uchun ham ishlaydi"
---

## Muammo

Rahbar "SOC yaxshi ishlayaptimi?" deb so'raydi. Jamoa bir oyda yopilgan alertlar sonini va o'rtacha yopilish vaqtini ko'rsatadi, ikkalasi ham chiroyli. Ayni paytda bitta jiddiy hodisa uch kun davomida aniqlanmagan, tahlilchilar esa ko'p alertni ochmasdan yopyapti.

Raqam noto'g'ri emas, u boshqa savolga javob beryapti. Metrika qaror uchun kerak: nechta odam, qaysi qoida, qaysi log va qayerda jarayon sekin. Qarorni o'zgartirmaydigan raqamni yig'ish ham xarajat.

## Asosiy g'oya

### Vaqt metrikalari

Ta'rifsiz "MTTR" ma'nosiz: "R" javobmi, tiklashmi, yopishmi? Kurs laboratoriyasida `soc.ir.metrics` shunday hisoblaydi:

| Metrika | Qayerdan qayergacha | Nimani aytadi |
|---|---|---|
| MTTD | boshlanish -> aniqlanish | detection va log qamrovi |
| MTTA | aniqlanish -> tasdiqlash | navbat va navbatchi |
| MTTC | aniqlanish -> containment | javob va ruxsat jarayoni |
| MTTR | aniqlanish -> hal qilish | to'liq javob uzunligi |

"Boshlanish" vaqti odatda keyin tergovda tiklanadi, shuning uchun MTTD faqat aniqlangan hodisalar bo'yicha hisoblanadi. Hali aniqlanmagan hodisa bu songa kirmaydi: kichik MTTD "hammasini tez ko'ramiz" degani emas. Har hisobotda ta'rif, davr, qamrov va hodisalar soni (`n`) yonida yozilsin.

### O'rtacha, median, percentil

Hodisa davomiyliklari odatda notekis: ko'pchiligi qisqa, bir nechtasi juda uzun. Bitta uzun hodisa o'rtachani tortib ketadi. **Median** - o'rtadagi qiymat: ma'lumotning yarmi undan past, yarmi yuqori. **p90** - 90 foiz hodisa shu qiymatdan oshmaydi, ya'ni yomon dumning boshlanishi. MITRE "11 Strategies" median va percentillar chetdagi qiymatlarga chidamliroq ekanini aytadi.

NIST SP 800-55 shkala turini eslatadi: severity kabi tartib (ordinal) shkalada "o'rtacha 2.4" ma'nosiz, median yoki taqsimot ma'noli; vaqt kabi interval o'lchovlarda o'rtacha ham hisoblanadi, lekin taqsimotni bilmasdan bitta son yetmaydi.

### O'lchov turlari

800-55 to'rt turni ajratadi: **implementation** (nazorat qanchalik joriy etilgan, ko'pincha foiz), **effectiveness** (ishlayaptimi), **efficiency** (qancha resurs va vaqt bilan), **impact** (biznesga ta'siri). Log manbalarining necha foizi ulangani implementation, sinov hodisasi alert bergani effectiveness, alertga ketgan tahlilchi vaqti efficiency, hodisa keltirgan to'xtash esa impact. Faqat efficiency o'lchasangiz, tez, lekin ko'r SOC ham "yaxshi" ko'rinadi.

### Vaqt belgilari qayerdan olinadi

Metrika sifati vaqt belgilarining sifatidan yuqori bo'lolmaydi. `acked` va `contained` kartadagi holat o'zgarishidan avtomatik olinishi kerak. Keyin qo'lda yozilgan vaqt yaxlitlanadi va chiroyli tomonga siljiydi. `detected` alert yaratilgan vaqtmi yoki SIEM ga kelgan vaqtmi, bir marta kelishiladi. `start` esa tergov natijasi: eng erta tasdiqlangan hodisa yozuvi olinadi va keyin topilgan yangi dalil uni orqaga surishi mumkin. Hamma manba bir xil vaqt zonasida (UTC) va sinxron soat bilan yozilmasa, farqlar manfiy yoki ma'nosiz chiqadi; `soc.ir.metrics` manfiy farqni xato deb qaytaradi. Soat va zona muammolari 10-darsda ko'riladi.

### Yuklama va sifat ko'rsatkichlari

Vaqtdan tashqari bir nechta sanoq SOC holatini ko'rsatadi. Har birining tuzog'i bor:

| Ko'rsatkich | Nimani ko'rsatadi | Tuzog'i |
|---|---|---|
| Soatiga alert, smena kesimida | kelish oqimi | shovqinli bitta qoida hammasini belgilaydi |
| Ochiq kartalar soni va eng eskisi | navbat yig'ilyaptimi | ommaviy yopish bilan tozalanadi |
| Qoida bo'yicha true positive ulushi | qoida foydaliligi | verdictlar sifatiga bog'liq |
| Kerakli log manbalarining ulanganligi | qamrov | ulangan manba to'liq ma'lumot bermasligi mumkin |
| Qayta ochilgan kartalar ulushi | yopish sifati | kichik sonlarda tebranadi |
| Sinov ssenariysining aniqlanishi | detection ishlayaptimi | faqat sinalgan yo'lni ko'rsatadi |

Qoida kesimidagi ulush ayniqsa foydali: umumiy "alertlarning ko'pi yolg'on" degan gap hech nima qilmaydi, "shu uchta qoida navbatning yarmini beradi va deyarli hammasi ruxsatli ish" degani esa aniq vazifa. Aniqlik va to'liqlikni o'lchash 34-darsda batafsil.

Qamrov bilan vaqt metrikalari birga o'qilsin. Yangi log manbasi ulangach hodisalar soni ko'payishi va MTTD o'rtachasi yomonlashishi mumkin, chunki endi ilgari ko'rinmagan sekin hodisalar ham sanaladi. Buni jamoa oldindan bilmasa, yaxshilanish jazoga aylanadi.

## Chuqurroq: Little qonuni va navbat

**Little qonuni** barqaror tizimda o'rtacha sonni kelish tezligi va turish vaqtiga bog'laydi: `L = λW`. `λ` - vaqt birligidagi alert soni, `W` - alert tizimda (navbat va ish) turadigan o'rtacha vaqt, `L` - bir vaqtda tizimdagi o'rtacha alert soni. Soatiga 12 alert, har biri 15 daqiqa tursa, o'rtacha 3 tasi ochiq bo'ladi. Teskari o'qish ham foydali: ochiq alertlar soni va kelish tezligidan o'rtacha kutishni topish mumkin. Qonun taqsimot shaklini talab qilmaydi, lekin barqarorlikni talab qiladi: navbat doim o'sayotgan bo'lsa, u ishlamaydi.

**M/M/c** modeli qo'shimcha faraz qiladi: alertlar tasodifiy (Puasson) keladi, ish davomiyligi eksponensial, `c` ta bir xil tahlilchi, birinchi kelgan birinchi olinadi. Har tahlilchi soatiga `mu` alert yopsa, bandlik `rho = lambda / (c * mu)`. `rho` 1 ga yaqinlashgan sari kutish chiziqli emas, keskin o'sadi. Shuning uchun "tahlilchilar 95 foiz band" yaxshi xabar emas: bitta to'lqin navbatni soatlarga cho'zadi.

Model farazlari haqiqatdan uzoq: alertlar to'lqin bo'lib keladi, ba'zisi 2 daqiqa, ba'zisi 3 soat oladi, severity navbatni buzadi (6-dars), odam charchaydi. Model yo'nalish va tartibni tushunish uchun; shaxsiy sonlarni o'z ma'lumotingiz bilan almashtiring.

### Qo'lda hisob: smena sig'imi

Model ishlatishdan oldin oddiy arifmetika qiling. Bir smena 8 soat. Tahlilchi uning hammasini navbatga bera olmaydi: topshirish, tanaffus, hujjat, qoida sozlash va o'qish bor. Kursda foydali vaqtni 6 soat deb olamiz. Bitta alert o'rtacha 15 daqiqa bo'lsa, bir tahlilchi smenada 24 ta alert yopadi. Smenada 96 alert kelsa, 4 tahlilchi quvvati aynan yetadi, ya'ni bandlik 1 ga teng va navbat barqaror emas. Demak yoki beshinchi odam kerak, yoki alert soni kamaytiriladi, yoki har biriga ketadigan vaqt qisqaradi (masalan, kontekstni avtomatik qo'shish bilan).

Uch dastakning narxi har xil. Odam qo'shish qimmat va sekin. Shovqinli qoidani sozlash arzon, lekin noto'g'ri sozlansa haqiqiy hodisa yo'qoladi, shuning uchun o'zgarish sinov bilan tekshiriladi. Vaqtni avtomatlashtirish bilan qisqartirish foydali, ammo qaror va tasdiqni mashinaga bermaslik kerak.

O'rtacha oqim ham aldaydi: kunduzi soatiga 20, tunda 4 alert kelsa, sutkalik o'rtacha 12 ikkala smenani ham noto'g'ri tasvirlaydi. Hisobni soat yoki smena kesimida qiling. Bir kunlik to'lqin (masalan, ommaviy phishing yoki noto'g'ri yangilangan qoida) uchun ham reja bo'lsin: qaysi toifa vaqtincha kechiktiriladi va buni kim tasdiqlaydi.

## Misol: median va navbat

Sakkiz hodisa: hammasi bir kunda boshlangan sintetik yozuv, bittasi kech aniqlangan.

```soc run
const rows = [[0, 4, 9, 40, 90], [0, 6, 8, 30, 80], [0, 5, 12, 55, 120], [0, 8, 10, 45, 100],
  [0, 7, 15, 60, 150], [0, 3, 6, 25, 70], [0, 9, 14, 50, 130], [0, 2880, 2900, 2990, 3100]];
const at = (m) => new Date(Date.parse("2026-03-02T00:00:00Z") + m * 60000).toISOString();
const list = rows.map(([s, d, a, c, r]) => ({ start: at(s), detected: at(d), acked: at(a), contained: at(c), resolved: at(r) }));
const m = soc.ir.metrics(list);
const min = (x) => Math.round(x / 60);
for (const [name, v] of Object.entries(m)) console.log(name, "n", v.n, "| o'rtacha", min(v.mean), "| median", min(v.median), "| p90", min(v.p90), "daqiqa");
```

```text
mttd n 8 | o'rtacha 365 | median 7 | p90 870 daqiqa
mtta n 8 | o'rtacha 7 | median 5 | p90 12 daqiqa
mttc n 8 | o'rtacha 47 | median 39 | p90 70 daqiqa
mttr n 8 | o'rtacha 115 | median 104 | p90 166 daqiqa
```

MTTD ning o'rtachasi medianadan o'nlab barobar katta: bitta ikki kunlik hodisa uni belgilaydi. Median "odatda bir necha daqiqada ko'ramiz" deydi, o'rtacha esa "kechikish bor" deydi. Ikkalasi ham rost, lekin qaror uchun o'sha bitta hodisani alohida o'rganing: nega ko'rinmadi, qaysi log yo'q edi.

Endi yuklama. Soatiga 12 alert, bitta tahlilchi soatiga 4 tasini yopadi.

```soc run
for (const c of [3, 4, 5]) {
  const q = soc.ir.mmc(12, 4, c);
  console.log(c, "tahlilchi: rho", q.rho, q.stable ? "kutish " + (q.wq * 60).toFixed(1) + " daq, navbatda " + q.lq : "barqaror emas");
}
const sim = soc.ir.queue({ lambda: 12, mu: 4, c: 4, n: 2000, seed: 5 });
console.log("simulyatsiya (c=4):", "o'rtacha", (sim.meanWait * 60).toFixed(1), "daq, p90", (sim.p90Wait * 60).toFixed(1), "daq, eng uzun navbat", sim.maxQueue);
console.log("Little: L =", soc.ir.little(12, soc.ir.mmc(12, 4, 4).w));
```

```text
3 tahlilchi: rho 1 barqaror emas
4 tahlilchi: rho 0.75 kutish 7.6 daq, navbatda 1.528
5 tahlilchi: rho 0.6 kutish 1.8 daq, navbatda 0.354
simulyatsiya (c=4): o'rtacha 6.8 daq, p90 22.7 daq, eng uzun navbat 11
Little: L = 4.524
```

Uch tahlilchi quvvati kelish tezligiga teng, shuning uchun barqaror holat yo'q. To'rtinchi odam navbatni barqaror qiladi, beshinchisi kutishni bir necha barobar qisqartiradi. Simulyatsiya formulaga yaqin, lekin aynan teng emas: u chekli sondagi tasodifiy alert. p90 o'rtachadan ancha katta: ayrim alertlar ko'ringanidan uzoq kutadi. Oxirgi qator Little qonunini qo'llaydi: to'rt tahlilchida tizimda (navbat va ishda) o'rtacha qancha alert turadi.

### Mashq: nechta tahlilchi

```soc run
function minAnalysts(lambda: number, mu: number, maxWaitMin: number): number {
  // TODO: faqat yuklamani qoplaydigan sonni oladi, kutish vaqtini hisobga olmaydi
  return Math.ceil(lambda / mu);
}

console.log("10 daqiqa:", minAnalysts(12, 4, 10));
console.log("2 daqiqa:", minAnalysts(12, 4, 2));
```

```soc test
check("12/4, 10 daqiqa", () => minAnalysts(12, 4, 10) === 4);
check("12/4, 2 daqiqa", () => minAnalysts(12, 4, 2) === 5);
check("bandlik 1 bo'lmaydi", () => minAnalysts(12, 4, 10000) === 4);
check("boshqa yuklama", () => { const c = minAnalysts(20, 5, 3); const ok = (n) => { const q = soc.ir.mmc(20, 5, n); return q.stable && q.wq * 60 <= 3; }; return ok(c) && !ok(c - 1); });
check("kichik oqim", () => minAnalysts(1, 4, 60) === 1);
```

### Raqam qanday buziladi

Yuqoridagi sakkiz hodisada kech aniqlangan bittasi o'rtacha MTTD ni deyarli yolg'iz o'zi yaratadi. Endi tasavvur qiling, rahbar o'rtachani kamaytirishni talab qildi. Eng oson yo'llar xavfsizlikni yaxshilamaydi: uzoq hodisani "alohida holat" deb hisobdan chiqarish, boshlanish vaqtini aniqlanish vaqtiga teng qo'yish, murakkab kartalarni yangi karta qilib ochish, alertni tekshirmay "false positive" deb yopish. Shuning uchun hisobot qoidalari oldindan yoziladi: nima chiqariladi, kim tasdiqlaydi, chiqarilgan yozuvlar soni ham ko'rsatiladi.

Muvozanat uchun har vaqt ko'rsatkichiga juft ko'rsatkich qo'ying. Yopish vaqti bilan qayta ochilgan kartalar ulushi, kunlik yopilgan alert soni bilan tanlab qayta ko'rilganlardagi xatolar, navbat tozaligi bilan eng eski ochiq karta yoshi. Juftlikning biri yaxshilanib, ikkinchisi yomonlashsa, o'zgarish shubhali.

### Bir sahifali hisobot

```text
Davr: 2026 yil mart. Doira: Avtopark SOC, linux va idp loglari.
Ta'rif: MTTD start->detected, MTTR detected->resolved.
Hodisalar: n=8. MTTD median 7 daq, p90 870 daq (bitta kech aniqlangan hodisa).
Yuklama: soatiga o'rtacha 12 alert; eng eski ochiq karta 3 soat.
Ko'r joy: dns-tunnel uchun resolver logi yo'q.
Qaror so'ralmoqda: shu logni ulash; ikki shovqinli qoidani sozlash.
```

Oxirgi ikki qator eng muhimi: hisobot qarorga olib boradi. Sonlar yonida ko'r joyni yozmasangiz, rahbar "o'lchanmagan" degan joyni "muammosiz" deb o'qiydi. Yuqoridagi matn namunadir, undagi sonlar sintetik.

## Qachon qo'llamaslik kerak

**Metrikani odamni baholashga aylantirmang.** MITRE metrikani jamoa a'zolarini jazolash uchun ishlatmaslikni maslahat beradi. Aks holda raqam yaxshilanadi, ish emas.

**Kichik `n` dan xulosa qilmang.** Oyda uch hodisa bo'lsa, medianning o'zgarishi shovqin. Sonini yozing va uzoqroq davrni ko'ring.

**Alert sonini muvaffaqiyat deb o'qimang.** Alertlar kamayishi yaxshi sozlashdan ham, log uzilishidan ham bo'ladi.

**Vaqt chegarasini yakka qo'ymang.** Yopilish vaqtiga bog'langan SLA tahlilchini tekshiruvni qisqartirishga undaydi. MITRE bunday o'lchovlarni sifat ko'rigi bilan muvozanatlashni tavsiya qiladi.

**Tashkilotlararo solishtirmang.** Boshqa SOC ning MTTR raqami sizniki bilan bir xil ta'rif, qamrov va severity aralashmasida hisoblanganini bilmaysiz. O'z ko'rsatkichingizni o'z tarixingiz bilan, ta'rif o'zgarmagan davrlarda solishtiring. Ta'rif yoki qamrov o'zgarsa, grafikda shu sanani belgilang, aks holda o'quvchi o'zgarishni ish sifatiga yozadi. Solishtirish kerak bo'lsa, avval ikki tomonning ta'rifini yonma-yon yozib chiqing.

## Amalda nima qilish kerak

- har metrikaga bir qator ta'rif, manba maydonlari, davr va egasini yozing;
- median, p90 va `n` ni birga ko'rsating, dumdagi hodisalarni nomi bilan o'rganing;
- har oy tasodifiy yopilgan alertlardan bir qismini ikkinchi tahlilchi qayta ko'rsin;
- yuklamani kuzating: kelish tezligi, ochiq soni, eng eski yoshi, smena bo'yicha;
- yuklama yuqori bo'lsa avval shovqinli qoidalarni sozlang, keyin odam sonini hisoblang (36 va 107-darslar);
- metrika bilan birga "qaysi qarorga ta'sir qiladi" degan ustun yozing, bo'sh qolganlarini o'chiring.

## Xulosa

- MTTD, MTTA, MTTC, MTTR ta'rifsiz solishtirib bo'lmaydi; aniqlanmagan hodisa MTTD ga kirmaydi.
- O'rtacha uzun dumga sezgir; median va p90 ni `n` bilan birga ko'rsating.
- Little qonuni `L = λW` barqaror tizim uchun; bandlik 1 ga yaqinlashsa kutish keskin o'sadi.
- M/M/c faraz bilan ishlaydi: javob quyi chegara va yo'nalish, shtat jadvali emas.
- Tez yopish o'z-o'zicha maqsad emas: sifat ko'rigi bo'lmasa raqam xavfni yashiradi. Keyingi dars ana shu ko'rikning mazmuni: dalil va xulosani qanday tekshirish.
