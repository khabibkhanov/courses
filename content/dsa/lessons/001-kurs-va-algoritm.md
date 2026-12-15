---
n: 1
slug: kurs-va-algoritm
title: "Algoritm va ma'lumotlar tuzilmasi: kurs qanday o'qiladi"
summary: "Algoritm va ma'lumotlar tuzilmasi nima, nega ikkalasi birga o'rganiladi va ish kodingizga qanday ta'sir qiladi. Bitta masala (takroriy so'rov ID'ni topish) ikki yechim bilan, qadamlar soni bilan solishtiriladi. Kursning 10 moduli, dars tuzilishi, TypeScript'ning ishlatiladigan qismi va intervyuga tayyorgarlik rejasi."
duration: 40
sources:
  - id: clrs
    note: "1-bob (The Role of Algorithms in Computing): algoritm va ma'lumotlar tuzilmasi ta'rifi, algoritm samaradorligi nega kompyuter tezligidan muhimroq"
  - id: skiena
    note: "Kitobning kirish qismi: algoritmni o'ylab topish va uning to'g'riligi hamda samaradorligini baholash birga o'rganiladi"
  - id: erickson
    note: "Kitobning kirish qismi: algoritmni aniq tavsiflash va uning ishlash vaqtini tahlil qilish yondashuvi"
  - id: tih
    note: "Coding interview rubrics sahifasi: intervyuda baholanadigan to'rt o'lchov (communication, problem solving, technical competency, testing); cheatsheet'dagi 'avval brute force, keyin optimallash' tavsiyasi"
quiz:
  - q: "Buyurtma log'idagi 4000 ta takrorlanmas ID ustida ichma-ich sikl bilan takrorni qidirdik (i < j juftliklar). Taqqoslashlar soni qancha bo'ladi?"
    options:
      - "4 000: har bir ID bir marta tekshiriladi"
      - "16 000 000: har bir ID har bir ID bilan taqqoslanadi"
      - "7 998 000: juftliklar soni 4000 * 3999 / 2"
      - "12 000: n * log n"
    answer: 2
    explain: "i < j shartli juftliklar soni n(n-1)/2 = 4000 * 3999 / 2 = 7 998 000. Takror topilmasa, sikl hamma juftlikni ko'radi. 16 000 000 har bir ID o'zi bilan va har bir juftlik ikki marta sanalgan holat bo'lardi, 4000 va 12000 esa ichki siklni hisobga olmaydi."
  - q: "Kirish hajmi ikki baravar oshdi (n dan 2n ga). Takrorni topishning Set versiyasi (bir o'tish) va ichma-ich sikl versiyasi uchun qadamlar soni qanday o'zgaradi, takror topilmaydigan holatda?"
    options:
      - "Set versiyasida ikki baravar, ichma-ich sikl versiyasida to'rt baravarga yaqin"
      - "Ikkalasida ham ikki baravar"
      - "Set versiyasida o'zgarmaydi, ichma-ich sikl versiyasida ikki baravar"
      - "Set versiyasida to'rt baravar, ichma-ich sikl versiyasida ikki baravar"
    answer: 0
    explain: "Set versiyasi har bir elementga bitta has + add qiladi: qadamlar n ga proporsional, n ikki baravar oshsa ish ham ikki baravar. Ichma-ich sikl n(n-1)/2 juftlik ko'radi: (2n)(2n-1)/2 deyarli 4 * n(n-1)/2. Darsdagi jadvalda 1000 dan 2000 ga o'tganda 499 500 dan 1 999 000 ga sakrash shuni ko'rsatadi."
  - q: "Quyidagi qaysi holatda ichma-ich sikl o'rniga Set ishlatish ortiqcha murakkablik bo'ladi?"
    options:
      - "Har soniyada 50 000 ta ID tekshiriladigan so'rovlar oqimida"
      - "10 million qatorli log faylni bir marta o'qiydigan tahlil skriptida"
      - "Foydalanuvchi har safar 100 000 ta mahsulotdan takrorni qidiradigan funksiyada"
      - "Har chaqiruvda ko'pi bilan 12 ta elementli ro'yxatni tekshiradigan funksiyada"
    answer: 3
    explain: "n = 12 bo'lsa ichma-ich sikl atigi 66 juftlikni ko'radi: Set yaratish va xotira ajratish xarajati yutuqdan oshib ketishi mumkin, oddiy sikl esa o'qishga oson. Boshqa uch holatda n katta yoki takrorlanadi, shuning uchun n^2 o'sish haqiqiy muammo."
  - q: "Mashqdagi starter faqat qo'shni elementlarni taqqoslaydi (ids[i] === ids[i + 1]). Qaysi kirishda u noto'g'ri natija beradi?"
    options:
      - "[\"a\", \"a\", \"b\"]"
      - "[\"a\", \"b\", \"a\"]"
      - "[\"a\"]"
      - "[]"
    answer: 1
    explain: "[\"a\", \"b\", \"a\"] da takror bor, lekin u qo'shni emas: starter hech narsa topmaydi. [\"a\", \"a\", \"b\"] da takror qo'shni, starter uni topadi. Bitta elementli va bo'sh massivda takror yo'q, starter to'g'ri null qaytaradi. Qo'shni taqqoslash faqat massiv saralangan bo'lsa to'g'ri bo'lardi."
  - q: "Intervyuer sizning O(n^2) yechimingizga 'yaxshiroq qila olasizmi?' dedi. Qaysi javob intervyuda kutilgan yo'nalishga eng yaqin?"
    options:
      - "Darhol kodni qayta yozaman, tushuntirishga vaqt ketmaydi"
      - "Bu yechim ishlaydi, shuning uchun optimallash shart emas"
      - "Hozirgi yechim qayerda ishni takrorlayotganini aytaman (har bir element uchun ro'yxatni qayta skanerlash), Set bilan O(n) vaqt va O(n) xotira evaziga almashtirishni taklif qilaman va trade-off'ni nomlayman"
      - "Massivni saralayman, chunki saralash har doim tezroq"
    answer: 2
    explain: "Tech Interview Handbook'dagi tavsiya: yondashuvlarni, ularning vaqt va xotira murakkabligini va trade-off'ni ovoz chiqarib muhokama qilish. Savol: qayerda ortiqcha ish bor? Javob: qayta skanerlash, uni Set bilan olib tashlaymiz. Jim qayta yozish muloqot balini yo'qotadi, 'optimallash shart emas' esa n katta bo'lishini inobatga olmaydi, 'saralash har doim tezroq' esa noto'g'ri: saralash O(n log n)."
  - q: "Nega bu kursda algoritmlarni solishtirishda soniya o'rniga qadamlar (taqqoslashlar, qidiruvlar) soni sanaladi?"
    options:
      - "Qadamlar soni kirish hajmi bilan qanday o'sishini ko'rsatadi va mashina, JIT va shovqinga bog'liq emas; soniyalar esa har ishga tushirishda boshqacha"
      - "Soniyalarni o'lchab bo'lmaydi, JavaScript'da vaqt o'lchash funksiyasi yo'q"
      - "Qadamlar soni har doim real vaqtga teng"
      - "Chunki Big-O faqat taqqoslashlarni sanaydi, boshqa amallarni emas"
    answer: 0
    explain: "Soniyalar kompyuter, protsessor yuklamasi va JIT kompilyatsiyasiga bog'liq va takrorlanmaydi. Sanalgan qadamlar esa deterministik va n o'zgarganda o'sish qonunini ochiq ko'rsatadi. Vaqt o'lchash mumkin (Date.now()), lekin u bu maqsadga yaramaydi. Qadamlar soni real vaqtga teng emas, faqat uning o'sish shaklini beradi."
task:
  title: "Birinchi takrorlangan ID"
  prompt: |
    So'rovlar log'idan ID'lar ketma-ketligi keladi. Chapdan o'ngga o'qib, ilgari uchragan ID ikkinchi marta uchrashgan birinchi joyda to'xtash kerak: shu ID'ni qaytaring. Takror yo'q bo'lsa `null` qaytaring.

    `firstDuplicate(ids: string[]): string | null` funksiyasini yozing. Starter faqat qo'shni elementlarni taqqoslaydi va shuning uchun uzoq takrorlarni o'tkazib yuboradi.

    Cheklovlar: 0 <= n <= 200 000. Yechim O(n) vaqtda ishlashi kerak (ichma-ich sikl n = 200 000 da juda sekin).

    Misollar:
    - `["a", "b", "c", "a"]` -> `"a"`
    - `["x", "y", "z", "y", "x"]` -> `"y"` (y ikkinchi marta x'dan oldin uchraydi)
    - `["a", "b"]` -> `null`
  lang: ts
  starter: |
    function firstDuplicate(ids: string[]): string | null {
      // Hozir faqat qo'shni elementlarni taqqoslaydi
      for (let i = 0; i + 1 < ids.length; i++) {
        if (ids[i] === ids[i + 1]) return ids[i];
      }
      return null;
    }

    console.log(firstDuplicate(["a", "b", "c", "a"]));
  solution: |
    function firstDuplicate(ids: string[]): string | null {
      const seen = new Set<string>();
      for (const id of ids) {
        if (seen.has(id)) return id;
        seen.add(id);
      }
      return null;
    }

    console.log(firstDuplicate(["a", "b", "c", "a"]));
  solutionNotes: |
    - G'oya: har bir ID uchun "men buni ilgari ko'rganmanmi?" savoliga javob kerak. Ro'yxatni qayta skanerlash o'rniga ko'rilgan ID'larni Set'da saqlaymiz va savolga bitta `has` bilan javob olamiz.
    - Birinchi `seen.has(id)` rost bo'lgan joy aynan "ikkinchi marta uchragan birinchi ID": chapdan o'ngga bir o'tishda tartib o'zi saqlanadi.
    - Murakkablik: vaqt O(n) (har element uchun bitta `has` va bitta `add`, JS Set'da o'rtacha O(1)), xotira O(n) (eng yomon holda hamma ID Set'da).
    - Nozik joylar: bo'sh massiv va bitta elementli massivda sikl hech narsa topmaydi va `null` qaytadi. Qo'shni taqqoslash faqat massiv saralangan bo'lsa to'g'ri bo'lardi.
  checklist:
    - "Uzoq takror ([\"a\", \"b\", \"c\", \"a\"]) topiladi"
    - "Bir nechta takror bo'lsa, ikkinchi marta birinchi uchragani qaytariladi"
    - "Bo'sh va bitta elementli massivda null qaytadi"
    - "Yechim bitta o'tishda ishlaydi, ichma-ich sikl yo'q"
    - "n = 200 000 da sekundning bir qismida tugaydi"
---

## Muammo

Buyurtmalar qabul qiladigan servisni tasavvur qiling. Mijoz ilovasi tarmoq uzilganda so'rovni qayta yuboradi, shuning uchun bir xil `requestId` log'ga ikki marta tushishi mumkin. Sizdan log'dagi birinchi takrorni topadigan funksiya so'rashdi. Birinchi fikr tabiiy: har bir ID'ni undan keyingi barcha ID'lar bilan taqqoslash.

```ts run
function makeIds(n: number): string[] {
  const ids: string[] = [];
  // 7919 va 1000003 tub sonlar, shuning uchun n <= 1000003 uchun ID'lar takrorlanmaydi
  for (let i = 0; i < n; i++) ids.push("req-" + ((i * 7919) % 1000003));
  return ids;
}

function findDuplicateNaive(ids: string[]): { dup: string | null; comparisons: number } {
  let comparisons = 0;
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      comparisons++;
      if (ids[i] === ids[j]) return { dup: ids[i], comparisons };
    }
  }
  return { dup: null, comparisons };
}

for (const n of [1000, 2000, 4000]) {
  console.log(`n=${n}: ${findDuplicateNaive(makeIds(n)).comparisons} ta taqqoslash`);
}
```

```text
n=1000: 499500 ta taqqoslash
n=2000: 1999000 ta taqqoslash
n=4000: 7998000 ta taqqoslash
```

Kod to'g'ri ishlaydi va kichik log'da sezilmaydi. Lekin raqamlarga qarang: kirish ikki baravar oshganda ish ikki baravar emas, to'rt baravar oshdi (499 500 dan 1 999 000 ga, keyin 7 998 000 ga). Kunlik log 100 000 qator bo'lsa, takror umuman bo'lmagan holatda 100 000 * 99 999 / 2 = 4 999 950 000 taqqoslash kerak, ya'ni deyarli besh milliard. Hatto har bir taqqoslash soniyaning milliarddan biriga teng bo'lsa ham (satrlar uchun bu real emas, ular sekinroq), bu besh soniya bitta tekshiruvga ketadi. Servis esa buni har daqiqada bajaradi.

Muammo kompyuterning sekinligida emas. Mashinani olti baravar tezlashtirsangiz ham o'sish qonuni o'zgarmaydi: kirish ikki baravar oshsa, ish to'rt baravar oshadi. Kodning o'zida ortiqcha ish bor: har bir ID uchun "bu ID ilgari uchraganmi?" savoliga javob topish uchun ro'yxatning butun qismini qayta o'qiymiz. Algoritm va ma'lumotlar tuzilmalarini o'rganish shu ortiqcha ishni ko'ra bilish va uni olib tashlash usullarini bilishdir.

## Asosiy g'oya

### Ikki tushuncha

CLRS darsligi birinchi bobda **algoritm**ni shunday ta'riflaydi: kirishga qiymat (yoki qiymatlar to'plami) olib, chiqishga qiymat (yoki to'plam) beradigan aniq belgilangan hisoblash tartibi. **Ma'lumotlar tuzilmasi** esa ma'lumotni unga kirish va uni o'zgartirish qulay bo'ladigan tarzda saqlash va tashkil qilish usuli. Bu ikki tushuncha ajralmas: algoritm ma'lumot ustida ishlaydi, ma'lumot qanday joylashgani esa algoritm qancha ish qilishini belgilaydi.

Yuqoridagi misolda algoritm "takrorni qidirish", tuzilma esa oddiy massiv. Massivda "bu qiymat bormi?" degan savolga javob berishning yagona yo'li uni boshidan oxirigacha ko'rish. Savol esa n marta beriladi.

### Kuzatish: bir savolni qayta-qayta so'rayapmiz

Yaxshilash uchun savol berish: biz qaysi ishni takrorlayapmiz? Har bir yangi ID uchun eski ID'larni qayta ko'rib chiqyapmiz, garchi ularni avval ham ko'rgan bo'lsak. Agar "ko'rilgan ID'lar" to'plamini saqlasak va unda "bu ID bormi?" savoliga bir qadamda javob bera oladigan tuzilma tanlasak, qayta skanerlash kerak bo'lmaydi.

JavaScript'da bunday tuzilma `Set`. ECMAScript spetsifikatsiyasi (MDN'da ham keltirilgan) Set elementlariga o'rtacha sublinear, ya'ni elementlar sonidan sekinroq o'suvchi kirish vaqtini talab qiladi, V8 esa Map va Set'ni hash table asosida amalga oshiradi (hash table'ni 14-darsda ichidan ko'ramiz). Hozircha bitta fakt yetarli: `has` va `add` o'rtacha bitta qadam sarflaydi, ro'yxat uzunligidan qat'i nazar.

### Qo'lda bajarib ko'ramiz

Kirish: `["a", "b", "c", "a"]`. Set bo'sh holatdan boshlaydi.

| Qadam | Joriy ID | `seen.has(id)` | Amal | `seen` |
|---|---|---|---|---|
| 1 | a | yo'q | qo'shamiz | {a} |
| 2 | b | yo'q | qo'shamiz | {a, b} |
| 3 | c | yo'q | qo'shamiz | {a, b, c} |
| 4 | a | ha | to'xtaymiz, "a" qaytaramiz | {a, b, c} |

To'rt element uchun to'rt qadam. Ichma-ich sikl shu kirishda (a,b), (a,c), (a,a) juftliklarini ko'rib, uchinchi taqqoslashda topadi, lekin takror bo'lmasa hamma 6 juftlikni ko'rardi. n = 4 da farq sezilmaydi, n = 100 000 da esa 4 999 950 000 ga 100 000 qarshi turadi.

## Chuqurroq: kurs qanday tuzilgan va qanday o'qiladi

### O'n modul

Kurs 100 darsdan iborat va 10 modulga bo'lingan. Har modul keyingisining tayanchi.

| Modul | Mavzu | Darslar |
|---|---|---|
| 1 | Asoslar va murakkablik tahlili | 1-8 |
| 2 | Chiziqli tuzilmalar va asosiy texnikalar | 9-20 |
| 3 | Saralash va qidiruv | 21-31 |
| 4 | Rekursiya, backtracking va bitlar | 32-38 |
| 5 | Daraxtlar va heap | 39-51 |
| 6 | Graflar | 52-65 |
| 7 | Dinamik dasturlash | 66-78 |
| 8 | Greedy va matematik algoritmlar | 79-86 |
| 9 | Satr algoritmlari | 87-91 |
| 10 | Texnik intervyuga tayyorgarlik | 92-100 |

Birinchi modul eng "quruq" ko'rinadi, lekin boshqa hammasi unga tayanadi. 2-darsda Big-O va uning ikki sherigi (Big-Omega, Big-Theta) qat'iy ta'riflanadi, 3-darsda real kod murakkabligi hisoblanadi, 4-darsda rekursiv algoritmlar uchun rekurrent tenglamalar va Master teorema ko'riladi, 5-darsda amortizatsiyalangan tahlil, 6-darsda xotira va cache nega nazariyadan farq qilishi, 7-darsda algoritm to'g'riligini isbotlash (invariant), 8-darsda esa stress-test bilan qanday sinash o'rganiladi. Ikkinchi modulda massiv, hash table, linked list, stack va queue hamda ular ustida ishlaydigan texnikalar (two pointers, sliding window, prefix sum) boshlanadi.

### Dars qanday tuzilgan

Har dars bir xil yetti bo'limdan iborat. Muammo bo'limi sodda yechim nega yetmasligini raqam bilan ko'rsatadi. Asosiy g'oya kuzatishdan yaxshi yechimgacha yo'l. Chuqurroq bo'limda murakkablik asoslanadi va nozik holatlar ochiladi. Misol bo'limida ishlaydigan kod va mashq bor. Qachon qo'llamaslik kerak texnikaning chegarasini aytadi. Intervyuda bo'limi mavzu intervyuda qanday ko'rinishda kelishini ko'rsatadi. Xulosa bandlar ro'yxati.

Kod bloklarining ko'pi brauzerda ishga tushadi: kodni tahrirlang va ishga tushirish tugmasini bosing. Kod bloki ostidagi `text` bloki kutilgan chiqish: o'zgartirishdan oldin natijani bashorat qiling, keyin ishga tushirib solishtiring. Bu mashq o'qishdan ko'ra ko'proq o'rgatadi. Mashq starter kod va uning ostidagi testlardan iborat: testlar yechimingizni avtomatik tekshiradi. Dars oxirida quiz bor, u kodni yodlashni emas, tushunishni tekshiradi. Topshiriq (task) shu mashqning o'zi: to'liq sharti, starter kod, yechim va uning izohlari bilan. Avval o'zingiz urinib ko'ring, keyin yechimga qarang.

### Qadamlarni sanash

Solishtirishda soniya o'rniga qadamlarni sanaymiz: taqqoslashlar, `Set.has` chaqiruvlari, massivga kirishlar. Soniyalar kompyuterga, boshqa jarayonlarga va JIT kompilyatsiyasiga bog'liq va har ishga tushirishda farq qiladi. Sanalgan qadamlar esa har safar bir xil va n o'zgarganda o'sish qonunini ochiq ko'rsatadi: yuqoridagi jadvalda 1000, 2000, 4000 uchun natijalar to'rt baravardan o'sdi, bu n^2 belgisi. Sedgewick va Wayne buni ikkilantirish tajribasi (doubling test) deb ataydi: kirishni ikki baravar oshiring va ishning qancha marta oshganini ko'ring. 3-darsda bu usulni to'liq ishlatamiz.

### TypeScript'ning qaysi qismi ishlatiladi

Kod TypeScript'da, lekin faqat oddiy qismi: o'zgaruvchi va funksiya tiplari (`number`, `string`, `boolean`), massiv tiplari (`number[]`), obyekt tiplari (`{ dup: string | null }`), oddiy generic'lar (`Set<string>`, `Map<string, number>`). Dekoratorlar, murakkab tip manipulyatsiyasi, `import` va Node API'lari yo'q: har kod bloki o'zi yetarli. JavaScript, Python yoki Go biladigan dasturchi uchun hammasi tanish bo'lishi kerak. Bitta eslatma: JavaScript'da hamma son ikki karrali aniqlikdagi suzuvchi nuqtali son. Butun sonlar 2^53 - 1 gacha aniq (`Number.MAX_SAFE_INTEGER`). Undan katta qiymatlar bilan 8-moduldagi 86-darsda ishlaymiz.

## Misol: takroriy so'rovlarni topish, ikki yechim yonma-yon

Endi ikkala yechimni bir joyda ishga tushiramiz: ichma-ich sikl va Set. Sanagich har ikkala funksiyada: birida taqqoslashlar, ikkinchisida `has` chaqiruvlari.

```ts run
function makeIds(n: number): string[] {
  const ids: string[] = [];
  for (let i = 0; i < n; i++) ids.push("req-" + ((i * 7919) % 1000003));
  return ids;
}

function findDuplicateNaive(ids: string[]): { dup: string | null; steps: number } {
  let steps = 0;
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      steps++;
      if (ids[i] === ids[j]) return { dup: ids[i], steps };
    }
  }
  return { dup: null, steps };
}

function findDuplicateSet(ids: string[]): { dup: string | null; steps: number } {
  const seen = new Set<string>();
  let steps = 0;
  for (const id of ids) {
    steps++;
    if (seen.has(id)) return { dup: id, steps };
    seen.add(id);
  }
  return { dup: null, steps };
}

for (const n of [1000, 2000, 4000, 8000]) {
  const ids = makeIds(n);
  console.log(`n=${n} naive=${findDuplicateNaive(ids).steps} set=${findDuplicateSet(ids).steps}`);
}

// Takror bor holat: oxirgi ID uchinchisini takrorlaydi
const withDup = makeIds(5);
withDup.push(withDup[2]);
console.log(JSON.stringify(withDup));
console.log(findDuplicateNaive(withDup).dup, findDuplicateSet(withDup).dup);
```

```text
n=1000 naive=499500 set=1000
n=2000 naive=1999000 set=2000
n=4000 naive=7998000 set=4000
n=8000 naive=31996000 set=8000
["req-0","req-7919","req-15838","req-23757","req-31676","req-15838"]
req-15838 req-15838
```

Bosqichma-bosqich: `makeIds` n ta takrorlanmas ID yasaydi (shuning uchun hech bir yechim erta to'xtamaydi: bu eng yomon holat). `findDuplicateNaive` har bir `i` uchun `j > i` bo'yicha yuradi, jami n(n-1)/2 qadam. `findDuplicateSet` har bir ID uchun bitta `has` qiladi, jami n qadam. n ikki baravar oshganda ichma-ich sikl natijasi to'rt baravar (499 500, 1 999 000, 7 998 000, 31 996 000), Set natijasi ikki baravar oshadi. Oxirgi ikki qatorda takror bor kirish: ikkala yechim ham bir xil javob beradi, farq faqat sarflangan ishda.

Bu natijalar 2-darsda "O(n^2)" va "O(n)" deb nomlanadigan ikki o'sish tartibining aniq ko'rinishi. Narx ham bor: Set versiyasi eng yomon holatda hamma ID'ni saqlaydi, ya'ni O(n) qo'shimcha xotira ishlatadi, ichma-ich sikl esa O(1).

### Mashq: birinchi takrorlangan ID

`firstDuplicate` funksiyasi chapdan o'ngga o'qib, ilgari uchragan ID ikkinchi marta uchragan birinchi joyda shu ID'ni qaytarsin, takror yo'q bo'lsa `null`. Starter faqat qo'shni elementlarni taqqoslaydi: uni to'g'rilang va n = 200 000 da tez ishlasin.

```ts run
function firstDuplicate(ids: string[]): string | null {
  // Hozir faqat qo'shni elementlarni taqqoslaydi
  for (let i = 0; i + 1 < ids.length; i++) {
    if (ids[i] === ids[i + 1]) return ids[i];
  }
  return null;
}

console.log(firstDuplicate(["a", "b", "c", "a"]));
```

```ts test
check("takror yo'q bo'lsa null", () => firstDuplicate(["a", "b", "c"]) === null);
check("qo'shni takror topiladi", () => firstDuplicate(["a", "b", "b"]) === "b");
check("uzoq takror topiladi", () => firstDuplicate(["a", "b", "c", "a"]) === "a");
check("ikkinchi marta birinchi uchragan ID qaytadi", () => firstDuplicate(["x", "y", "z", "y", "x"]) === "y");
check("bo'sh massiv", () => firstDuplicate([]) === null);
check("bitta element", () => firstDuplicate(["a"]) === null);
check("n = 200000 da tez ishlaydi", () => {
  const ids: string[] = [];
  for (let i = 0; i < 200000; i++) ids.push("id-" + i);
  ids.push("id-0");
  const start = Date.now();
  const result = firstDuplicate(ids);
  return result === "id-0" && Date.now() - start < 1000;
});
```

## Qachon qo'llamaslik kerak

Algoritmik fikrlash har qadamda "eng tez" yechim yozish degani emas. Bir necha halol cheklov.

- **n kichik bo'lsa.** 12 elementli ro'yxatda ichma-ich sikl 66 juftlikni ko'radi. Set yaratish ham o'z xarajatiga ega, sikl esa o'qishga osonroq. Optimallash masalasi kirish o'sishi mumkin bo'lganda paydo bo'ladi.
- **Xotira tor bo'lsa.** Set'li yechim O(n) qo'shimcha xotira talab qiladi. Agar ma'lumot allaqachon saralangan bo'lsa, qo'shni elementlarni taqqoslash O(n) vaqt va O(1) xotirada ishlaydi. Agar saralanmagan bo'lsa, avval saralash O(n log n) vaqt oladi (21-dars), lekin Set'siz ishlaydi. Trade-off doim bor.
- **Qiyin joy boshqa joyda bo'lsa.** Servisning sekinligi ko'pincha ma'lumotlar bazasi so'rovi, tarmoq yoki serializatsiyada bo'ladi, ichma-ich sikl esa muammo emas. Optimallashdan oldin o'lchang (profiler). Algoritm bilimi shu o'lchovni to'g'ri o'qishga yordam beradi, uning o'rnini bosmaydi.
- **Bir martalik skript.** Bir marta ishga tushadigan va 10 soniyada tugaydigan skriptni optimallash uchun soatlab o'tirish foydasiz.

Ikkinchi tomoni ham bor: ko'plab "tezlashtirishlar" aslida ma'lumotlar tuzilmasini almashtirishdir. Ma'lumotlar bazasidagi indeks daraxt tuzilmasi (B-tree, 46-dars), kesh hash table. Siz kodni tezlatayotganingizni sezmasdan ham algoritm tanlayotgan bo'lasiz. Kursning maqsadi shu tanlovni ongli qilish.

## Intervyuda

Texnik intervyularda algoritm masalalari ikki sababdan keladi: ular qisqa vaqtda muammoni tahlil qilish va muloqot qilish qobiliyatini ko'rsatadi. Tech Interview Handbook yirik kompaniyalarning rubrikalarini to'rt o'lchovga jamlaydi: communication (savol berish, yondashuvni tushuntirish), problem solving (yondashuv tanlash, trade-off tahlili, optimallash), technical competency (kod tezligi va to'g'riligi) va testing (oddiy va chekka holatlarni sinash).

Shu darsdagi masala intervyu uchun klassik shaklga mos: avval sodda yechim (har bir juftlik), uning murakkabligini aytish (O(n^2) vaqt, O(1) xotira), keyin kuzatish (qayta skanerlash ortiqcha), keyin yaxshi yechim (Set, O(n) vaqt, O(n) xotira) va trade-off. Handbook'ning cheatsheet'i ham aynan shu tartibni tavsiya qiladi: bir nechta yondashuvni muhokama qiling, murakkabligini ayting va trade-off'ni nomlang. Masalaning oilasi "Contains Duplicate" nomi bilan mashhur, uning variantlari (birinchi takror, har bir qiymatning takrorlar soni) Map va Set bilan masalalarda (15-dars) yana uchraydi.

Tez-tez uchraydigan xatolar: tushuntirmasdan kodga o'tish, murakkablikni aytmaslik, bo'sh va bitta elementli kirishni sinamaslik. Kursning 10-moduli (92-100 darslar) intervyu jarayonini, masala yechish tartibini va mock intervyularni batafsil qamrab oladi, lekin shu tartibni birinchi darsdan mashq qilishni boshlang.

## Xulosa

- Algoritm kirishni chiqishga aylantiruvchi aniq tartib, ma'lumotlar tuzilmasi esa ma'lumotni qulay kirish va o'zgartirish uchun tashkil qilish usuli. Algoritm tezligi ko'pincha tuzilma tanlovida hal bo'ladi.
- Sodda yechim kichik n da to'g'ri ishlaydi, lekin ish n bilan tez o'sishi mumkin: takror qidirishda 100 000 ta ID uchun 4 999 950 000 taqqoslash.
- Yaxshilashning boshlanishi savol: qaysi ishni takrorlayapman? Takroriy "ilgari ko'rganmanmi?" savoliga Set bir qadamda javob beradi, narxi O(n) xotira.
- Algoritmlarni qadamlar soni bilan solishtiramiz: bu deterministik va n o'zgarganda o'sish qonunini ko'rsatadi, soniyalar esa mashinaga bog'liq.
- Kurs 10 modul va 100 darsdan iborat, har dars Muammo, Asosiy g'oya, Chuqurroq, Misol, Qachon qo'llamaslik, Intervyuda va Xulosa bo'limlaridan; kodni o'zgartirib ishga tushiring va avval natijani bashorat qiling.
- Optimallash har doim ham kerak emas: n kichik, xotira tor yoki muammo boshqa joyda bo'lsa, oddiy yechim to'g'ri tanlov.
