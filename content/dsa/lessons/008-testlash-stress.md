---
n: 8
slug: testlash-stress
title: "Algoritmni testlash: edge case'lar va brute force bilan stress-test"
summary: "Tez, lekin murakkab yechimni sodda va aniq brute force bilan solishtirib xatoni topish: seed'li tasodifiy generator, kichik kirishlar, to'liq sanab chiqish (small scope), qarshi misolni qisqartirish (shrinking), edge case ro'yxati, property testlar va testlashning chegaralari."
duration: 50
sources:
  - id: cph
    note: "5-bob (Complete search): barcha variantlarni sanab chiqish yechimi, bu darsda tezkor yechim bilan solishtiriladigan brute force etalon sifatida ishlatiladi"
  - id: skiena
    note: "1-bob (Introduction to Algorithm Design): noto'g'rilikni qarshi misol (counterexample) bilan ko'rsatish va qarshi misol qidirish yo'llari: kichik, to'liq sanab chiqiladigan va ekstremal kirishlar"
  - id: tih
    note: "Coding interview cheatsheet va rubrics sahifalari: testlash intervyuda baholanadigan signal; edge case'larni (katta kirish, bo'sh va bitta elementli to'plam, manfiy sonlar) mustaqil topish"
quiz:
  - q: "Stress-testda tasodifiy massivlar uzunligini 1-8 va qiymatlarni -5..5 oralig'ida generatsiya qilamiz (1000000 emas). Asosiy sabab nima?"
    options:
      - "Brute force tez, chekka holatlar ko'p uchraydi, qarshi misol qisqa chiqadi"
      - "Katta kirishlarda fast algoritm xotiraga sig'may, qulab tushadi"
      - "Tasodifiy generator katta sonlar oralig'ida bir tekis taqsimot bera olmaydi"
      - "Kichik kirishlarda xato kam uchraydi, shu sabab testlar tez va toza o'tadi"
    answer: 0
    explain: "Xatolarning aksari kichik kirishda ham ko'rinadi (bitta element, bir xil qiymatlar, manfiylar). Kichik qiymat oralig'i takrorlar va chegara holatlarini ehtimolini oshiradi, brute force O(n^2) yoki O(2^n) bo'lsa ham tez ishlaydi, topilgan qarshi misol esa o'qiladigan darajada kichik. Katta kirish tezlikni tekshirish uchun (3-darsdagi ikkilantirish tajribasi), to'g'rilik uchun emas."
  - q: "Stress-test 'fast' va 'brute' javoblari farq qilganini ko'rsatdi. Birinchi navbatda nima qilish kerak?"
    options:
      - "fast'ni darhol o'zgartirish: brute force sodda bo'lgani uchun u to'g'ri"
      - "Misolni qisqartirib, qo'lda yechib, kim to'g'riligini aniqlash"
      - "Bu testni to'plamdan o'chirish: bitta farq tasodifiy bo'lishi mumkin"
      - "Generator seed'ini o'zgartirib, farq yana takrorlanishini kutib turish"
    answer: 1
    explain: "Brute force ham kod, unda ham xato bo'lishi mumkin (spetsifikatsiyani noto'g'ri tushunish, bo'sh kirish, off-by-one). Farq chiqsa, eng kichik qarshi misolni qo'lda hisoblab, qaysi biri spetsifikatsiyaga mos ekanini aniqlang. Seed'ni o'zgartirish xatoni yashiradi, testni o'chirish esa xatoni yo'qotmaydi."
  - q: "[10, 9, 1].sort() JavaScript'da qanday natija beradi va nega?"
    options:
      - "[1, 9, 10]: sort sonlarni turiga qarab qiymat bo'yicha saralaydi"
      - "[10, 9, 1]: comparator berilmasa, sort massivni o'zgartirmaydi"
      - "[9, 10, 1]: elementlar satr uzunligi bo'yicha taqqoslanadi"
      - "[1, 10, 9]: elementlar satrga aylantirib solishtiriladi"
    answer: 3
    explain: "MDN ko'rsatganidek, comparator bo'lmasa elementlar satrga aylantiriladi va UTF-16 code unit tartibida solishtiriladi: '1' < '10' < '9'. Shuning uchun [1, 10, 9]. Kichik bir xil xonali sonlar bilan test o'tadi, ko'p xonali sonlar aralashganda yiqiladi. Property tekshiruvi (natija o'sish tartibida va tarkib saqlangan) buni tutadi; a - b comparatorini yozish kerak."
  - q: "-2 dan 2 gacha 5 ta qiymatdan iborat, uzunligi 0 dan 3 gacha (bo'sh massivni qo'shib) bo'lgan barcha massivlar nechta?"
    options:
      - "125"
      - "155"
      - "31"
      - "156"
    answer: 3
    explain: "Uzunlik k bo'lsa 5^k ta massiv: 5^0 + 5^1 + 5^2 + 5^3 = 1 + 5 + 25 + 125 = 156. 125 faqat uzunligi aniq 3 bo'lganlar, 155 esa bo'sh massivni hisobga olmagandagi son. To'liq sanab chiqish (small scope) soni kirish o'lchami bilan eksponensial o'sadi, shuning uchun faqat kichik uzunliklarda ishlatiladi."
  - q: "removeDuplicates(sortedArray) funksiyasi uchun qaysi to'plam eng ko'p xato topadi?"
    options:
      - "[1, 2, 3], [4, 5, 6], [7, 8, 9] (hammasi noyob, o'rtacha uzunlik)"
      - "100000 ta tasodifiy son"
      - "[], [5], [5, 5], [1, 1, 2], [1, 2, 2], [3, 3, 3, 3], [-1, -1, 0]"
      - "Faqat bitta o'rtacha misol"
    answer: 2
    explain: "Dublikatlar ustida ishlaydigan funksiyada xatolar chegarada: bo'sh, bitta element, butun massiv bir xil, dublikat boshida yoki oxirida, manfiy sonlar. [1, 2, 3], [4, 5, 6], [7, 8, 9] to'plami dublikat bor holatni umuman tekshirmaydi, 100000 ta tasodifiy son esa kattalik bilan to'g'rilikni emas, tezlikni sinaydi. Edge case'lar tizimli tanlanadi: o'lcham chegaralari (0, 1, 2), takrorlar, belgi, tartib."
  - q: "Stress-test 100000 marta o'tdi. Qaysi xulosa to'g'ri?"
    options:
      - "Algoritm isbotlandi: 100000 ta test barcha muhim holatni qamraydi"
      - "Ko'rilgan kirishlarda xato topilmadi, lekin to'g'rilik isbotlanmadi"
      - "Kod barcha kirishlarda to'g'ri, chunki fast va brute bir xil javob berdi"
      - "Brute force endi kerak emas: fast o'zgarsa ham natija ishonchli qoladi"
    answer: 1
    explain: "Test faqat ko'rilgan kirishlar bo'yicha kafolat beradi: generator ko'rmagan sinfdagi xatoni (masalan, uzunligi 20 dan katta massivda paydo bo'ladigan overflow) topmaydi. Isbot (7-darsdagi invariant va induksiya) to'g'rilikni barcha kirishlar uchun beradi, test esa isbotdagi xatoni (noto'g'ri invariant) tutadi. Ikkalasi bir-birini to'ldiradi."
task:
  title: "Stress-test: qarshi misol qidiruvchi"
  prompt: |
    `findCounterexample(fast, brute, trials, seed)` funksiyasini yozing. U `trials` marta tasodifiy massiv generatsiya qiladi va `fast(arr) !== brute(arr)` bo'lgan birinchi massivni qaytaradi; hammasi mos bo'lsa `null`.

    Talablar:
    - Generator seed'li va deterministik: bir xil `seed` bir xil natija beradi (`Math.random` ishlatmang; o'z generatoringizni yozing, masalan chiziqli kongruent generator).
    - Har massiv uzunligi 1 dan 8 gacha, qiymatlari -5 dan 5 gacha butun sonlar.
    - `trials = 0` bo'lsa `null`.
    - Generator uzunligi 6, 7, 8 bo'lgan massivlarni ham yaratsin.

    Misol: `fast` bo'sh qism massivga ruxsat beruvchi (xato) maksimal qism massiv yig'indisi, `brute` to'g'ri bo'lsa, natija barcha elementlari manfiy massiv bo'ladi.
  lang: ts
  starter: |
    function findCounterexample(
      fast: (arr: number[]) => number,
      brute: (arr: number[]) => number,
      trials: number,
      seed: number,
    ): number[] | null {
      // Hozir hech narsa tekshirmaydi
      return null;
    }

    const sumBrute = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
    const sumWrong = (arr: number[]) => (arr.length >= 3 ? 0 : sumBrute(arr));
    console.log(JSON.stringify(findCounterexample(sumWrong, sumBrute, 100, 1)));
  solution: |
    function findCounterexample(
      fast: (arr: number[]) => number,
      brute: (arr: number[]) => number,
      trials: number,
      seed: number,
    ): number[] | null {
      let state = seed >>> 0;
      const next = (m: number): number => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return (state >>> 16) % m;
      };
      for (let t = 0; t < trials; t++) {
        const length = 1 + next(8);
        const arr: number[] = [];
        for (let i = 0; i < length; i++) arr.push(next(11) - 5);
        if (fast(arr.slice()) !== brute(arr.slice())) return arr;
      }
      return null;
    }

    const sumBrute = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
    const sumWrong = (arr: number[]) => (arr.length >= 3 ? 0 : sumBrute(arr));
    console.log(JSON.stringify(findCounterexample(sumWrong, sumBrute, 100, 1)));
  solutionNotes: |
    - Generator: chiziqli kongruent `state = (state * 1664525 + 1013904223) mod 2^32`. Ko'paytma 2^53 dan kichik (2^32 * 1664525 < 9 * 10^15), shuning uchun Number'da aniq. Yuqori bitlar (`>>> 16`) ishlatiladi: LCG ning past bitlari qisqa davrga ega.
    - Har trial: uzunlik 1..8, qiymatlar -5..5. `fast` va `brute` ga massiv nusxasi beriladi (funksiya massivni o'zgartirib yuborsa ikkinchisiga ta'sir qilmasin).
    - Birinchi mos kelmaydigan massiv qaytariladi. Qisqartirish (shrinking) bu masalada talab qilinmaydi, lekin amalda foydali.
    - Murakkablik: trials * (fast + brute narxi). Xotira O(1) (massiv uzunligi chegaralangan).
  checklist:
    - "Xato yechimda mos kelmaydigan massiv topiladi va u haqiqatan fast != brute beradi"
    - "To'g'ri yechimda null qaytadi"
    - "trials = 0 da null qaytadi"
    - "Bir xil seed bir xil natija beradi"
    - "Faqat uzunligi 6 dan katta massivlarda paydo bo'ladigan xato ham topiladi"
---

## Muammo

7-darsda to'g'rilikni isbotlashni o'rgandik. Lekin kodni yozgach isbotlashga har doim vaqt yetavermaydi, intervyuda esa uni umuman yozmaysiz. Amalda ikkinchi qatlam kerak: kodni tekshirish usuli, u xatoni topadi va mashinaning o'zi ishlaydi.

Klassik vaziyat: massivdagi eng katta qism massiv (ketma-ket elementlar) yig'indisini topish. Sodda yechim hamma `[i, j]` oraliqni sanaydi: O(n^2). Tez yechim bitta o'tishda: joriy qism massiv yig'indisi manfiy bo'lib qolsa, uni tashlab yangidan boshlaymiz. Kod qisqa, uch-to'rtta misolda ishlaydi. Quyida tez yechim va sodda yechim yonma-yon, qo'lda yozilgan misollarda.

```ts run
function maxSubBrute(arr: number[]): number {
  let best = -Infinity;
  for (let i = 0; i < arr.length; i++) {
    let sum = 0;
    for (let j = i; j < arr.length; j++) {
      sum += arr[j];
      if (sum > best) best = sum;
    }
  }
  return best;
}

function maxSubFast(arr: number[]): number {
  let best = 0;
  let current = 0;
  for (const x of arr) {
    current = Math.max(0, current + x);
    best = Math.max(best, current);
  }
  return best;
}

for (const arr of [[1, -2, 3, 4], [2, -1, 2], [5], [-1, 4, -1, 4, -1]]) {
  console.log(`${JSON.stringify(arr)} brute=${maxSubBrute(arr)} fast=${maxSubFast(arr)}`);
}
console.log(`[-3,-1,-2] brute=${maxSubBrute([-3, -1, -2])} fast=${maxSubFast([-3, -1, -2])}`);
```

```text
[1,-2,3,4] brute=7 fast=7
[2,-1,2] brute=3 fast=3
[5] brute=5 fast=5
[-1,4,-1,4,-1] brute=7 fast=7
[-3,-1,-2] brute=-1 fast=0
```

Birinchi to'rt misolda ikkalasi mos. Beshinchisida (hamma elementlar manfiy) tez yechim 0 qaytardi: bu javob massivdagi hech qaysi bo'sh bo'lmagan qism massivning yig'indisi emas (eng yaxshisi -1). Tez yechim bo'sh qism massivni ham "qism massiv" deb sanadi. Masalaning spetsifikatsiyasida bo'sh bo'lmaganlik talabi bo'lsa, bu xato. Uni qo'lda tanlangan misollar ko'rsatmadi, chunki biz "odatiy" kirishlarni tanlaymiz. Kerak bo'lgan narsa: bizning tasavvurimizdan mustaqil kirishlarni mashina yaratadi va javoblarni tekshiradi.

## Asosiy g'oya

### Stress-test sxemasi

Stress-test (yoki differential testing) uch qismdan iborat:

1. **Brute force (etalon).** Sodda, ko'rinib turibdiki to'g'ri yechim. Sekin bo'lishi mumkin, chunki faqat kichik kirishlarda ishlatiladi. U ham kod, shuning uchun o'zi ham xato qilishi mumkin: lekin soddaligi sababli ehtimoli kam.
2. **Tezkor yechim.** Tekshirilayotgan kod.
3. **Generator.** Kichik tasodifiy kirishlar yaratadi.

Sikl: kirish generatsiya qil, ikkala yechimni ishga tushir, javoblarni solishtir. Mos kelmasa, kirishni chiqarib to'xtat: bu qarshi misol (counterexample). Mos kelsa, keyingisi. Skiena aynan shunday qarshi misol qidirishni tavsiya qiladi: kichik kirishlarni sinash, ularni to'liq sanab chiqish va ekstremal holatlarni qidirish.

Muhim qoidalar:

- **Deterministik bo'lsin.** Tasodifiy generator seed bilan ishlasin va seed chop etilsin. Aks holda xato topilganda uni qayta ishlab chiqarib bo'lmaydi. Biz ham `Math.random` o'rniga o'z generatorimizni yozamiz: chiziqli kongruent `state = (state * 1664525 + 1013904223) mod 2^32`. Ko'paytma 2^53 dan kichik, shuning uchun Number'da aniq. Past bitlar qisqa davrga ega, shuning uchun yuqori bitlarni (`state >>> 16`) olamiz.
- **Kichik o'lcham va kichik qiymatlar.** Uzunlik 1-8, qiymat -5..5. Kichik oraliq takrorlar va chegaralarni tez-tez beradi, brute force tez, qarshi misol qisqa.
- **Kirishni nusxalang.** Ikkala funksiyaga massivning alohida nusxasi bering: biri massivni o'zgartirsa, ikkinchisi buzilgan kirishni ko'rmasin.

### Qarshi misolni qisqartirish (shrinking)

Birinchi topilgan qarshi misol ko'pincha ortiqcha elementlarga ega. Uni qisqartiramiz: har qadamda bitta elementni olib tashlab (yoki qiymatini nolga yaqinlashtirib) xato saqlanib qolsa, o'zgarishni qabul qilamiz. Eng kichik misolni tahlil qilish ancha oson.

```ts run
function maxSubBrute(arr: number[]): number {
  let best = -Infinity;
  for (let i = 0; i < arr.length; i++) {
    let sum = 0;
    for (let j = i; j < arr.length; j++) {
      sum += arr[j];
      if (sum > best) best = sum;
    }
  }
  return best;
}

function maxSubFast(arr: number[]): number {
  let best = 0;
  let current = 0;
  for (const x of arr) {
    current = Math.max(0, current + x);
    best = Math.max(best, current);
  }
  return best;
}

function makeRandom(seed: number): (m: number) => number {
  let state = seed >>> 0;
  return (m: number) => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return (state >>> 16) % m; // yuqori bitlar
  };
}

function randomArray(next: (m: number) => number): number[] {
  const length = 1 + next(8);
  const arr: number[] = [];
  for (let i = 0; i < length; i++) arr.push(next(11) - 5);
  return arr;
}

const fails = (arr: number[]) => maxSubFast(arr) !== maxSubBrute(arr);

function shrink(arr: number[]): number[] {
  let current = arr.slice();
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < current.length && current.length > 1; i++) {
      const smaller = current.slice(0, i).concat(current.slice(i + 1));
      if (fails(smaller)) {
        current = smaller;
        changed = true;
        break;
      }
    }
    if (changed) continue;
    for (let i = 0; i < current.length; i++) {
      if (current[i] === 0) continue;
      const closer = current.slice();
      closer[i] += current[i] > 0 ? -1 : 1;
      if (fails(closer)) {
        current = closer;
        changed = true;
        break;
      }
    }
  }
  return current;
}

const next = makeRandom(11);
for (let trial = 1; trial <= 1000; trial++) {
  const arr = randomArray(next);
  if (fails(arr)) {
    console.log(`trial=${trial} kirish=${JSON.stringify(arr)} fast=${maxSubFast(arr)} brute=${maxSubBrute(arr)}`);
    const small = shrink(arr);
    console.log(`qisqartirilgan=${JSON.stringify(small)} fast=${maxSubFast(small)} brute=${maxSubBrute(small)}`);
    break;
  }
}
```

```text
trial=1 kirish=[-3,-4,-4,-5,-5,-3,-5] fast=0 brute=-3
qisqartirilgan=[-1] fast=0 brute=-1
```

Stress-test birinchi urinishdayoq 7 elementli qarshi misol topdi (hamma element manfiy), qisqartirish esa uni bitta elementga keltirdi: `[-1]`, tez yechim 0, brute force -1. Elementlarni olib tashlash va qiymatni nolga yaqinlashtirish xato saqlanib qolguncha davom etadi. Endi xato aniq: `best` va `current` ni 0 dan boshlash bo'sh qism massivga ruxsat beradi. Tuzatish: `best = -Infinity` va `current = Math.max(x, current + x)` (qism massiv kamida bitta elementdan iborat). Bu 7-darsdagi initialization muammosining aynan o'zi: invariant "current = shu pozitsiyada tugaydigan eng yaxshi bo'sh bo'lmagan qism massiv" boshida bo'sh prefiks uchun rost emas.

### Kichik sohani to'liq sanab chiqish (small scope)

Tasodifiy testlar xatoga duch kelmasligi mumkin. Kichik kirishlar uchun hamma kirishni sinash mumkin: qiymatlari -2..2 va uzunligi 1-4 bo'lgan massivlar 5 + 25 + 125 + 625 = 780 ta. Tajriba shuni ko'rsatadiki, ko'p xatolar kichik kirishda ham ko'rinadi (kichik doira gipotezasi: agar xato bo'lsa, u kichik kirishda ham chiqadi). To'liq sanab chiqish tasodifga qaramlikni yo'qotadi.

```ts run
function maxSubBrute(arr: number[]): number {
  let best = -Infinity;
  for (let i = 0; i < arr.length; i++) {
    let sum = 0;
    for (let j = i; j < arr.length; j++) {
      sum += arr[j];
      if (sum > best) best = sum;
    }
  }
  return best;
}

function maxSubWrong(arr: number[]): number {
  let best = 0;
  let current = 0;
  for (const x of arr) {
    current = Math.max(0, current + x);
    best = Math.max(best, current);
  }
  return best;
}

function maxSubFixed(arr: number[]): number {
  let best = -Infinity;
  let current = 0;
  for (const x of arr) {
    current = Math.max(x, current + x);
    best = Math.max(best, current);
  }
  return best;
}

function forEachArray(maxLength: number, values: number[], visit: (arr: number[]) => void): void {
  const build = (arr: number[]): void => {
    if (arr.length > 0) visit(arr.slice());
    if (arr.length === maxLength) return;
    for (const v of values) {
      arr.push(v);
      build(arr);
      arr.pop();
    }
  };
  build([]);
}

let total = 0;
let wrongCount = 0;
let fixedCount = 0;
let firstWrong: number[] | null = null;
forEachArray(4, [-2, -1, 0, 1, 2], (arr) => {
  total++;
  const want = maxSubBrute(arr);
  if (maxSubWrong(arr) !== want) {
    wrongCount++;
    if (firstWrong === null) firstWrong = arr;
  }
  if (maxSubFixed(arr) !== want) fixedCount++;
});
console.log(`jami=${total} xato yechim yiqildi=${wrongCount} birinchisi=${JSON.stringify(firstWrong)} tuzatilgan yiqildi=${fixedCount}`);
```

```text
jami=780 xato yechim yiqildi=30 birinchisi=[-2] tuzatilgan yiqildi=0
```

780 ta kirishdan 30 tasida xato yechim yiqildi: ular qiymatlari faqat -2 va -1 bo'lgan massivlar (2 + 4 + 8 + 16 = 30). Birinchisi `[-2]`. Tuzatilgan versiya hammasidan o'tdi. Massivlarni uzunligi bo'yicha o'sish tartibida sanasangiz, birinchi topilgan qarshi misol eng qisqasi bo'ladi (bu yerda sanash chuqurlik bo'yicha, shuning uchun bu kafolat emas, `[-2]` esa baribir birinchi chiqdi).

## Chuqurroq: edge case'lar, property testlar va chegaralar

### Edge case'larni tizimli tanlash

Tasodifiy test hamma narsani qamrab ololmaydi, shuning uchun qo'lda tanlangan edge case'lar ham kerak. Ularni "esga kelganicha" emas, ro'yxat bo'yicha tanlang. Tech Interview Handbook ham intervyuda katta kirishlar, bo'sh to'plam, bitta elementli to'plam va manfiy sonlarni o'zingiz topishni tavsiya qiladi.

- **O'lcham chegaralari:** 0, 1, 2 element; maksimal o'lcham (tezlik uchun).
- **Takrorlar:** hamma element bir xil, juft takrorlar boshda yoki oxirda.
- **Qiymat chegaralari:** nol, manfiy, maksimal qiymat (overflow va suzuvchi nuqtali aniqlik, 86-dars), `-0`, `NaN`.
- **Tartib:** saralangan, teskari saralangan, deyarli saralangan.
- **Tuzilma:** daraxt uchun chuqur chiziqli daraxt (rekursiya chuqurligi, 32-dars), graf uchun bog'lanmagan komponentlar va sikllar, satr uchun bo'sh satr va yagona belgi.
- **Kirish shakli:** ko'p bo'lgan kirish (spetsifikatsiya ruxsat bergan), bir-biriga tutashgan oraliqlar.

Har bir edge case ro'yxati funksiya turiga mos: saralash uchun takrorlar va tartib, daraxt uchun chuqurlik, hisoblash uchun qiymat chegaralari.

### Property testlar

Ba'zan etalon brute force yozish qiyin, lekin natijaning xossalarini tekshirish oson. Saralash uchun xossalar: (1) natija o'sish tartibida, (2) natija kirishning almashtirishi (tarkib saqlangan). Bu xossalar kirishdagi har qanday massivda bajarilishi kerak, shuning uchun tasodifiy yaratilgan massivlarda tekshirish mumkin. Xossa testi JavaScript'ning mashhur tuzog'ini tutadi.

```ts run
function isSorted(arr: number[]): boolean {
  for (let i = 1; i < arr.length; i++) if (arr[i - 1] > arr[i]) return false;
  return true;
}

function sameElements(a: number[], b: number[]): boolean {
  const x = a.slice().sort((p, q) => p - q);
  const y = b.slice().sort((p, q) => p - q);
  return JSON.stringify(x) === JSON.stringify(y);
}

function defaultSort(arr: number[]): number[] {
  return arr.slice().sort(); // comparator yo'q
}

function correctSort(arr: number[]): number[] {
  return arr.slice().sort((p, q) => p - q);
}

const examples = [[3, 1, 2], [10, 9, 1], [100, 25, 3, 40]];
for (const arr of examples) {
  const bad = defaultSort(arr);
  const good = correctSort(arr);
  console.log(
    `${JSON.stringify(arr)} default=${JSON.stringify(bad)} sorted=${isSorted(bad)} same=${sameElements(arr, bad)} | comparator=${JSON.stringify(good)} sorted=${isSorted(good)}`,
  );
}
```

```text
[3,1,2] default=[1,2,3] sorted=true same=true | comparator=[1,2,3] sorted=true
[10,9,1] default=[1,10,9] sorted=false same=true | comparator=[1,9,10] sorted=true
[100,25,3,40] default=[100,25,3,40] sorted=false same=true | comparator=[3,25,40,100] sorted=true
```

Birinchi massiv bir xonali sonlardan iborat va xato yo'q: `[3, 1, 2]` to'g'ri saralanadi, shuning uchun uchta qo'lda yozilgan bir xonali misol xatoni ko'rmaydi. `[10, 9, 1]` va `[100, 25, 3, 40]` da `sorted=false`: comparator berilmaganda `sort` elementlarni satrga aylantirib solishtiradi (MDN), shuning uchun "10" < "9". Tarkib esa saqlangan (`same=true`): xato tartibda, elementlarni yo'qotishda emas. Ikkala xossa birga tekshirilgani uchun javobni bilmasdan ham xatoni topamiz.

Yana bir texnika: **metamorfik testlar**. Funksiyaning o'zgarmaydigan o'zgarishlarini tekshirasiz: kirishni almashtirib, chiqish o'zgarmasligi kerak bo'lsa (masalan, to'plam elementlari tartibi), yoki hamma qiymatga bir xil son qo'shilganda javob mos ravishda siljishi kerak bo'lsa.

### Tezlik ham test qilinadi

To'g'rilik testlari kichik kirishlarda, tezlik testlari katta kirishlarda. Kichik kirishda tez ishlagan O(n^2) kod 10^5 elementda to'xtab qoladi. Mashqlardagi testlarda n = 100000 shuning uchun bor. Tezlikni baholash uchun 3-darsdagi ikkilantirish tajribasi (n ikki baravar oshganda ish necha marta o'sadi), noto'g'ri tanlangan algoritmni va yashirin kvadratik narxni (masalan, sikl ichidagi `slice`) topadi.

### Testlashning chegaralari

- **Test xato yo'qligini isbotlamaydi.** Generator ko'rmagan sinfdagi xato (uzunligi 20 dan katta kirishdagi overflow, faqat bitta aniq qiymatda paydo bo'ladigan xato) o'tib ketadi. Ishonch uchun test + isbot (7-dars).
- **Etalon xato bo'lishi mumkin.** Brute force spetsifikatsiyani noto'g'ri tushunsa, ikkala yechim bir xil xato qiladi va test o'tadi. Etalonni qo'lda hisoblangan 3-4 misolda tekshiring.
- **Generator qamrovi.** Faqat tasodifiy kichik massivlar ma'lum shaklli xatolarni (masalan, uzun saralangan ketma-ketlik) bermasligi mumkin. Shakllarni qo'lda qo'shing.
- **Suzuvchi nuqtali solishtirish.** `===` bilan solishtirish kasr sonlarda yaroqsiz; kichik xatolik (epsilon) bilan solishtiring (86-dars).
- **Nodeterminizm.** Seed bo'lmasa muvaffaqiyatsiz test qayta ishlab chiqarilmaydi. Seed'ni har doim xato xabariga yozing.

## Misol: stress-test sikli

Mashq yuqoridagi siklni funksiyaga aylantiradi: `findCounterexample(fast, brute, trials, seed)`. Siz generatorni yozasiz va tekshiruv shu funksiya bilan turli xato yechimlarni ushlaydi. Funksiyani kelajakda (24-dars quick sort, 28-dars binary search, 58-dars Dijkstra) har bir yangi algoritmni shu usulda sinash mumkin.

### Mashq: qarshi misol topuvchi

Starter hech narsani tekshirmaydi va doim `null` qaytaradi.

```ts run
function findCounterexample(
  fast: (arr: number[]) => number,
  brute: (arr: number[]) => number,
  trials: number,
  seed: number,
): number[] | null {
  // Hozir hech narsa tekshirmaydi
  return null;
}

const sumBrute = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
const sumWrong = (arr: number[]) => (arr.length >= 3 ? 0 : sumBrute(arr));
console.log(JSON.stringify(findCounterexample(sumWrong, sumBrute, 100, 1)));
```

```ts test
function maxSubBruteT(arr: number[]): number {
  let best = -Infinity;
  for (let i = 0; i < arr.length; i++) {
    let sum = 0;
    for (let j = i; j < arr.length; j++) {
      sum += arr[j];
      if (sum > best) best = sum;
    }
  }
  return best;
}
const maxSubWrongT = (arr: number[]): number => {
  let best = 0;
  let current = 0;
  for (const x of arr) {
    current = Math.max(0, current + x);
    best = Math.max(best, current);
  }
  return best;
};
const maxSubFixedT = (arr: number[]): number => {
  let best = -Infinity;
  let current = 0;
  for (const x of arr) {
    current = Math.max(x, current + x);
    best = Math.max(best, current);
  }
  return best;
};
const total = (arr: number[]) => arr.reduce((a, b) => a + b, 0);

check("xato yechimda qarshi misol topiladi va u haqiqatan farq beradi", () => {
  const ce = findCounterexample(maxSubWrongT, maxSubBruteT, 2000, 11);
  return ce !== null && ce.length >= 1 && maxSubWrongT(ce) !== maxSubBruteT(ce);
});
check("to'g'ri yechimda null qaytadi", () => findCounterexample(maxSubFixedT, maxSubBruteT, 3000, 5) === null);
check("trials = 0 da null", () => findCounterexample(maxSubWrongT, maxSubBruteT, 0, 5) === null);
check("bir xil seed bir xil natija beradi", () => {
  const a = findCounterexample(maxSubWrongT, maxSubBruteT, 2000, 99);
  const b = findCounterexample(maxSubWrongT, maxSubBruteT, 2000, 99);
  return a !== null && JSON.stringify(a) === JSON.stringify(b);
});
check("qarshi misol uzunligi 1..8 va qiymatlari -5..5", () => {
  const ce = findCounterexample(maxSubWrongT, maxSubBruteT, 2000, 3);
  return ce !== null && ce.length >= 1 && ce.length <= 8 && ce.every((v) => Number.isInteger(v) && v >= -5 && v <= 5);
});
check("faqat uzunligi >= 6 massivda chiqadigan xato topiladi", () => {
  const longOnly = (arr: number[]) => (arr.length >= 6 ? total(arr) + 1 : total(arr));
  const ce = findCounterexample(longOnly, total, 3000, 21);
  return ce !== null && ce.length >= 6;
});
check("faqat 5 qiymati bor massivda chiqadigan xato topiladi", () => {
  const onlyFive = (arr: number[]) => (arr.includes(5) ? total(arr) - 1 : total(arr));
  const ce = findCounterexample(onlyFive, total, 3000, 8);
  return ce !== null && ce.includes(5);
});
check("kirishni o'zgartiruvchi funksiya natijaga ta'sir qilmaydi", () => {
  const mutating = (arr: number[]) => {
    arr.sort((p, q) => p - q);
    return total(arr);
  };
  return findCounterexample(mutating, total, 2000, 4) === null;
});
```

Tahlil: tashqi sikl `trials` marta ishlaydi, har safar generator bilan massiv yaratib, ikkala funksiyani ishga tushiradi. Mos kelmasa massiv qaytariladi. Generator LCG yuqori bitlari bilan ishlaydi, uzunlik `1 + next(8)`, qiymat `next(11) - 5`. Funksiyalarga massiv nusxasi beriladi.

## Qachon qo'llamaslik kerak

Stress-test kuchli, lekin har doim ham mumkin yoki mos emas.

- **Brute force yo'q yoki juda sekin.** Ba'zi masalalarda sodda yechim ham murakkab yoki kichik kirishda ham chidab bo'lmas darajada sekin (masalan, barcha 2^n qism to'plamni sanab chiqish n = 40 da amalda tugamaydi). Shunda property testlar (xossalar) va qo'lda tanlangan misollarga tayaning.
- **Spetsifikatsiya noaniq.** Nima "to'g'ri" ekani aniq bo'lmasa, etalon ham noaniq bo'ladi. Avval talabni aniq yozing (bo'sh bo'lmagan qism massiv yoki yo'qmi?).
- **Tashqi tizim yoki nodeterminizm.** Tarmoq, vaqt, parallel jarayonlar bilan o'zaro ta'sirda deterministik generator va etalon yetarli emas; integratsion testlar va mocklar kerak.
- **Intervyuda vaqt yo'q.** Intervyuda to'liq stress-test yozish vaqt oladi. U yerda qo'lda 3-4 edge case va bitta o'rtacha misolni kod bo'ylab "yurib" chiqish yetadi (93-darsda tartib beriladi).
- **Tezlik uchun.** Stress-test to'g'rilikni tekshiradi. Tezlik uchun alohida katta kirishlar va ikkilantirish tajribasi kerak.

## Intervyuda

Intervyuda test qilish baholanadigan signal: Tech Interview Handbook rubrikasida "kod oddiy va chekka holatlarda sinaldimi, o'zi xatoni topib tuzatdimi" deb yoziladi. Tavsiya etiladigan tartib:

1. Kod yozilgach, uni berilgan misolda qo'lda ishga tushiring: o'zgaruvchilar qiymatini ovoz chiqarib ayting.
2. Edge case'larni o'zingiz sanang: bo'sh kirish, bitta element, takrorlar, manfiy sonlar, maksimal o'lcham. Interviewer'ga "qaysi kirishlar ruxsat etilgan?" deb so'rang.
3. Xato topsangiz, panikaga tushmang: qarshi misolni oling, qaysi qatorda invariant buzilganini toping va tuzating. Xatoni topib tuzatish ijobiy signal.
4. Brute force yechimni intervyuda ham etalon sifatida ishlating: tez yechimni topgach, kichik misolda ikkalasi mos kelishini ayting.
5. Murakkablikni yana bir bor aytib chiqing (3-dars).

Ko'p xatolar: faqat berilgan misolni tekshirish, "bo'sh massiv bo'lmaydi" deb faraz qilish, birinchi misol o'tgach to'xtash, o'zgaruvchi nomi bilan adashish. Test qilish talab qilinadigan klassik masalalar: "Maximum Subarray" (hamma elementlar manfiy), "Merge Intervals" (tutashgan oraliqlar), "Valid Parentheses" (bo'sh satr, yagona belgi), "Move Zeroes" (nol bor-yo'qligi), "Search in Rotated Sorted Array" (aylantirilmagan va takrorli massiv).

## Xulosa

- Stress-test: sodda va to'g'ri brute force, tezkor yechim va kichik tasodifiy kirishlar generatori. Javoblar mos kelmaguncha takrorlanadi, mos kelmasa qarshi misol chop etiladi.
- Generator seed'li va deterministik bo'lsin, kirishlar kichik (uzunlik va qiymat), kirish funksiyalarga nusxa sifatida berilsin. Qarshi misolni qisqartirish uni o'qiladigan qiladi.
- Kichik sohani to'liq sanab chiqish (780 ta massiv) tasodifga bog'liq emas; ko'p xato kichik kirishda ham ko'rinadi. Edge case'larni tizimli tanlang: o'lcham chegaralari, takrorlar, belgi, tartib, tuzilma.
- Etalon yozish qiyin bo'lsa, xossalarni tekshiring (property test): saralangan va tarkib saqlangan. Comparator'siz `sort` bunga yaxshi misol.
- Test xato yo'qligini isbotlamaydi va etalon ham xato bo'lishi mumkin. To'g'rilik uchun isbot (7-dars) va test birga ishlaydi; tezlik uchun alohida katta kirishlar kerak.
