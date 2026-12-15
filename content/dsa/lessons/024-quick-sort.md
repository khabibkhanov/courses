---
n: 24
slug: quick-sort
title: "Quick sort: partition sxemalari va tasodifiy pivot"
summary: "Quick sort: partition, Lomuto va Hoare sxemalari, qo'lda bajarilishi, eng yomon holat (saralangan kirish, hamma element teng) va Theta(n^2), tasodifiy pivot bilan kutilgan 2n ln n taqqoslash isboti, takrorlanuvchi kalitlar uchun 3-way partition, stek chuqurligini O(log n) ga tushirish, barqarorlik yo'qligi."
duration: 60
sources:
  - id: hoare-quicksort
    note: "Quicksort g'oyasining asl maqolasi: massivni pivot atrofida bo'lish va qismlarni rekursiv saralash"
  - id: clrs
    note: "7-bob (Quicksort): partition protsedurasi, eng yomon va eng yaxshi holat tahlili, tasodifiylashtirilgan quicksort va kutilgan vaqt isboti"
  - id: sedgewick
    note: "2.3 bo'limi (Quicksort): partition, o'rtacha ~2N ln N taqqoslash, 3-way partition va takrorlanuvchi kalitlar, algs4 kutubxonasidagi Quick va Quick3way"
quiz:
  - q: "Oxirgi element pivot bo'lgan quick sort allaqachon saralangan 1000 elementli massivni saralaydi. Birinchi partition'da pivot qayerga tushadi va jami taqqoslashlar soni qancha bo'ladi?"
    options:
      - "O'rtaga tushadi, jami 10 000 atrofida taqqoslash"
      - "Oxirgi o'ringa (hamma element undan kichik), qolgan 999 elementlik masala qoladi: jami n(n-1)/2 = 499 500 ta taqqoslash"
      - "Birinchi o'ringa, jami 1000 ta taqqoslash"
      - "Massiv saralangani uchun partition hech narsa qilmaydi, jami 1000 ta taqqoslash"
    answer: 1
    explain: "Pivot maksimum, shuning uchun partition uni oxirgi o'ringa qoldiradi, bir tomoni bo'sh, ikkinchi tomoni n - 1 element. T(n) = T(n - 1) + (n - 1) dan T(n) = n(n - 1)/2 = 499 500. Saralangan kirish bu sxema uchun eng yomon holat (quick sort uchun nomaqbul kirish). Birinchi variant pivot o'rtada bo'lganda to'g'ri, bu esa tasodifiy yoki o'rta pivotga xos."
  - q: "Lomuto partition (`a[j] < pivot` sharti bilan, pivot = oxirgi) 1000 ta bir xil qiymatli massivga qo'llanadi. Nima bo'ladi?"
    options:
      - "Har partition'da hamma element pivotga teng, shart `<` rost bo'lmaydi: pivot oxirida qoladi va masala n - 1 ga kamayadi. Jami Theta(n^2)"
      - "Massiv to'liq ikkiga bo'linadi, Theta(n log n)"
      - "Algoritm cheksiz rekursiyaga tushadi"
      - "Bitta partition'dan keyin tugaydi, Theta(n)"
    answer: 0
    explain: "Teng elementlar `a[j] < pivot` sharti bo'yicha 'kichik' emas, shuning uchun hammasi o'ng tomonga o'tadi va pivot ro'yxat oxirida qoladi: bo'linish n - 1 va 0. Bu aynan saralangan kirish holati, faqat sababi boshqa. Cheksiz rekursiya yo'q: har chaqiruvda pivot joyiga o'tadi va masala kamida 1 ga kamayadi. 3-way partition bunday kirishni bir o'tishda tugatadi (n ta taqqoslash)."
  - q: "Tasodifiy pivotli quick sort'da saralangan massivning i-chi va (i + 1)-chi eng kichik elementlari bir-biri bilan solishtirilish ehtimoli qancha?"
    options:
      - "1/2"
      - "2/n"
      - "1/n"
      - "1: ular orasida boshqa element yo'q, shuning uchun bittasi pivot bo'lmaguncha ajralmaydi va pivot bo'lganda ikkinchisi bilan solishtiriladi"
    answer: 3
    explain: "Umumiy formula: z_i va z_j ularning orasidagi (z_i ... z_j) qiymatlardan birinchi tanlangan pivot ulardan biri bo'lsagina solishtiriladi: ehtimol 2/(j - i + 1). j = i + 1 da bu 2/2 = 1. Chunki ularni ajratadigan boshqa element yo'q. Eng uzoq juftlik (z_1 va z_n) uchun 2/n. Jami taqqoslashlarning kutilgani shu ehtimollar yig'indisi: 2n ln n atrofida."
  - q: "Quick sort rekursiyasining eng yomon holatdagi stek chuqurligi O(n) bo'lishi mumkin. Uni kafolatli O(log n) ga tushirishning standart usuli qaysi?"
    options:
      - "Pivotni har doim median qilib tanlash (bu har holatda o'zi O(n) qimmat)"
      - "Kichikroq qismni rekursiv saralab, kattasini sikl bilan (tail call) davom ettirish: har rekursiv chaqiruv hajmni kamida ikki baravar kamaytiradi"
      - "Rekursiyani butunlay olib tashlab, massivni oldin saralab olish"
      - "Faqat tasodifiy pivot: u chuqurlikni O(log n) ga kafolatlaydi"
    answer: 1
    explain: "Rekursiv chaqiruv faqat kichik qismga qilinsa, uning hajmi <= n/2, demak chuqurlik <= log2 n, kattasi esa siklda qayta ishlanadi va stek ishlatmaydi. Tasodifiy pivot chuqurlikni faqat kutilgan ma'noda O(log n) qiladi, kafolat bermaydi. Median pivot ishlaydi, lekin uni topish alohida qimmat ish (27-dars). To'rtinchi variant mantiqsiz: saralash masalaning o'zi."
  - q: "n = 1 000 000 ta element faqat 3 xil qiymatdan iborat. 3-way quick sort qancha vaqt oladi?"
    options:
      - "Theta(n log n): 3-way tahlilga ta'sir qilmaydi"
      - "Theta(n^2), chunki takrorlanishlar ko'p"
      - "O(n * 3) = O(n): har partition pivotga teng hamma elementni bir o'tishda chiqarib tashlaydi, qiymatlar 3 ta bo'lgani uchun rekursiya chuqurligi ko'pi bilan 3"
      - "Hech qachon tugamaydi"
    answer: 2
    explain: "Har partition'da pivotning qiymati yo'q bo'lib, rekursiv chaqiruvlarga faqat qolgan qiymatlar o'tadi. k = 3 xil qiymatda chuqurlik <= 3, har daraja jami n ta taqqoslash: O(nk) = O(n). Oddiy Lomuto bunday kirishda kvadratik (har bir bir xil qiymatli guruh o'zi bilan n^2/2 ish qiladi). Bu 3-way partition'ning aynan foydasi."
  - q: "Tasodifiy pivot tanlash quick sort uchun aniq nimani kafolatlaydi?"
    options:
      - "Eng yomon holat Theta(n log n) bo'lishini"
      - "Algoritm barqaror bo'lishini"
      - "Har qanday aniq kirish uchun kutilgan vaqt O(n log n), pivot tanlash tasodifiyligi hisobiga: 'yomon kirish' tushunchasi yo'qoladi, lekin kam ehtimolli yomon ish yuritishi mumkin"
      - "Partition'ning O(1) ga tushishini"
    answer: 2
    explain: "Tasodifiylik kirish ustidan emas, o'zimizning tanlovimiz ustidan: har kirishda ehtimol bir xil taqsimlanadi va kutilgan taqqoslash 2n ln n atrofida. Eng yomon holat (juda kam ehtimolli) saqlanib qoladi, shuning uchun kafolat 'kutilgan' ma'noda. Barqarorlikka ta'siri yo'q: quick sort almashtirishlar sabab barqaror emas. Partition har holda O(n) ish."
task:
  title: "3-way quick sort"
  prompt: |
    `quickSort3(arr, cmp)` funksiyasini yozing: `arr` ning saralangan **nusxasini** qaytarsin (kirish o'zgarmasin). Saralash uchun faqat `cmp(a, b)` dan foydalaning (manfiy, nol yoki musbat qaytaradi). Algoritm quick sort bo'lsin: pivot atrofida bo'lish va qismlarni rekursiv saralash.

    Talablar:
    - Tasodifiy pivot (o'z seed'li generatoringiz bilan, natija har safar bir xil bo'lsin).
    - 3-way partition: pivotdan kichik, unga teng va katta elementlar.
    - Hamma qiymat teng yoki kam xil qiymatli kirishda taqqoslashlar soni juda kam bo'lsin: testlar `cmp` chaqiruvlarini sanaydi.
    - Rekursiya chuqurligi O(log n) bo'lsin (kichik qismga rekursiya, kattasiga sikl).

    Cheklovlar: 0 <= n <= 100 000, qiymatlar butun sonlar.

    Misollar:
    - [3, 5, 1, 3, 4, 2, 3] -> [1, 2, 3, 3, 3, 4, 5]
    - 3000 ta bir xil son: 6000 dan kam `cmp` chaqiruvi
  lang: ts
  starter: |
    function quickSort3(arr: number[], cmp: (a: number, b: number) => number): number[] {
      const a = [...arr];
      // Hozir 2-way (Lomuto) partition: pivot oxirgi element
      function sort(lo: number, hi: number): void {
        if (lo >= hi) return;
        const pivot = a[hi];
        let store = lo;
        for (let j = lo; j < hi; j++) {
          if (cmp(a[j], pivot) < 0) {
            [a[store], a[j]] = [a[j], a[store]];
            store++;
          }
        }
        [a[store], a[hi]] = [a[hi], a[store]];
        sort(lo, store - 1);
        sort(store + 1, hi);
      }
      sort(0, a.length - 1);
      return a;
    }

    console.log(quickSort3([3, 5, 1, 3, 4, 2, 3], (x, y) => x - y).join(" "));
  solution: |
    function quickSort3(arr: number[], cmp: (a: number, b: number) => number): number[] {
      const a = [...arr];
      let seed = 20240607;
      // Park-Miller generatori: natija har safar bir xil
      const rand = (count: number): number => {
        seed = (seed * 48271) % 2147483647;
        return seed % count;
      };
      function sort(lo: number, hi: number): void {
        while (lo < hi) {
          const pivot = a[lo + rand(hi - lo + 1)];
          let lt = lo;
          let i = lo;
          let gt = hi;
          // a[lo..lt-1] < pivot, a[lt..i-1] = pivot, a[gt+1..hi] > pivot
          while (i <= gt) {
            const c = cmp(a[i], pivot);
            if (c < 0) {
              [a[lt], a[i]] = [a[i], a[lt]];
              lt++;
              i++;
            } else if (c > 0) {
              [a[i], a[gt]] = [a[gt], a[i]];
              gt--;
            } else {
              i++;
            }
          }
          // Kichik qismga rekursiya, kattasi siklda
          if (lt - lo < hi - gt) {
            sort(lo, lt - 1);
            lo = gt + 1;
          } else {
            sort(gt + 1, hi);
            hi = lt - 1;
          }
        }
      }
      sort(0, a.length - 1);
      return a;
    }

    console.log(quickSort3([3, 5, 1, 3, 4, 2, 3], (x, y) => x - y).join(" "));
  solutionNotes: |
    - G'oya: tasodifiy pivot tanlab, massivni uch qismga bo'lamiz: `< pivot`, `= pivot`, `> pivot`. Teng qism o'z joyida, faqat kichik va katta qismlar rekursiv saralanadi. Invariant: `a[lo..lt-1] < pivot`, `a[lt..i-1] = pivot`, `a[gt+1..hi] > pivot`, `a[i..gt]` hali ko'rilmagan.
    - Starter xatosi: 2-way Lomuto bilan pivot oxirgi element. Saralangan kirishda va takrorlanuvchi qiymatlarda masala har safar faqat 1 ga kamayadi: Theta(n^2) taqqoslash.
    - Takrorlanishlar: pivotga teng hamma element bir o'tishda joyiga o'tadi. k xil qiymatda rekursiya chuqurligi <= k, jami O(nk); hamma element teng bo'lsa bitta o'tish (n ta taqqoslash).
    - Tasodifiy pivot: har kirishda kutilgan vaqt O(n log n) (kutilgan taqqoslash ~2n ln n). Generator seed'li, shuning uchun natija va taqqoslashlar soni takrorlanadi.
    - Stek: kichik qismga rekursiya, katta qismga sikl: chuqurlik <= log2 n. Xotira O(log n) (nusxa massivdan tashqari).
    - Quick sort barqaror emas: almashtirishlar teng elementlarni o'rin almashtiradi.
  checklist:
    - "[3, 5, 1, 3, 4, 2, 3] to'g'ri saralanadi"
    - "Kirish massivi o'zgarmaydi, bo'sh va bitta elementli massivlar ishlaydi"
    - "3000 ta bir xil son 6000 dan kam cmp chaqiruvi bilan saralanadi"
    - "Saralangan va teskari saralangan kirishda taqqoslashlar kvadratik emas"
    - "Kam xil qiymatli kirishda taqqoslashlar soni O(n * xil qiymatlar soni)"
---

## Muammo

Merge sort (23-dars) har doim n log n, lekin O(n) qo'shimcha xotira talab qiladi. 5 000 000 ta o'lchov qiymatini saralashda bu xotiraning ikki baravar oshishi demak. Joyida saralaydigan va o'rtacha holatda tez algoritm kerak. Quick sort aynan shunday: qo'shimcha massiv yo'q, birlashtirish ham yo'q, faqat "bo'lish".

Asosiy savol: massivni qanday bo'lamiz? G'oya: bitta element (pivot) tanlaymiz va massivni qayta tartiblaymiz: pivotdan kichiklar chapda, kattalari o'ngda, pivot o'zi esa oradagi yakuniy joyda. Shundan keyin chap va o'ng qismlar bir-biriga bog'liq emas va ularni alohida saralash yetadi. Birlashtirish kerak emas: qismlar allaqachon to'g'ri tartibda yonma-yon turibdi.

Tuzoq: agar pivot tanlash noto'g'ri bo'lsa (masalan, har doim eng kichik yoki eng katta element), bo'linish "bitta element va qolganlari" shaklida chiqadi va algoritm kvadratik bo'lib qoladi. Va bu aynan eng ko'p uchraydigan kirishlarda: allaqachon saralangan ro'yxatda, ko'p takrorlanuvchi qiymatlarda. Shuning uchun darsning yarmi pivot tanlash va partition sxemalariga bag'ishlangan.

## Asosiy g'oya

### Partition: Lomuto sxemasi

Partition oraliq `a[lo..hi]` ni qayta tartiblaydi va pivotning yakuniy indeksini qaytaradi. Sodda sxema (Lomuto): pivot = oxirgi element. `store` ko'rsatkichi "pivotdan kichiklar chegarasi" ni bildiradi.

**Invariant** (har `j` qadamdan oldin): `a[lo..store-1] < pivot`, `a[store..j-1] >= pivot`, `a[j..hi-1]` hali ko'rilmagan, `a[hi]` pivot. `a[j] < pivot` bo'lsa uni `store` o'rniga almashtiramiz va `store` ni bittaga oshiramiz. Oxirida pivotni `store` ga almashtiramiz.

```ts run
// Lomuto bo'linishi: pivot = oxirgi element. Har qadamni chiqaradi.
function lomutoTrace(a: number[]): number {
  const hi = a.length - 1;
  const pivot = a[hi];
  let store = 0;
  console.log(`pivot=${pivot} boshlang'ich: ${a.join(" ")}`);
  for (let j = 0; j < hi; j++) {
    if (a[j] < pivot) {
      [a[store], a[j]] = [a[j], a[store]];
      store++;
    }
    console.log(`j=${j} store=${store}: ${a.join(" ")}`);
  }
  [a[store], a[hi]] = [a[hi], a[store]];
  console.log(`pivot joyiga: ${a.join(" ")} (indeks ${store})`);
  return store;
}

lomutoTrace([6, 3, 8, 1, 5, 2, 7, 4]);
```

```text
pivot=4 boshlang'ich: 6 3 8 1 5 2 7 4
j=0 store=0: 6 3 8 1 5 2 7 4
j=1 store=1: 3 6 8 1 5 2 7 4
j=2 store=1: 3 6 8 1 5 2 7 4
j=3 store=2: 3 1 8 6 5 2 7 4
j=4 store=2: 3 1 8 6 5 2 7 4
j=5 store=3: 3 1 2 6 5 8 7 4
j=6 store=3: 3 1 2 6 5 8 7 4
pivot joyiga: 3 1 2 4 5 8 7 6 (indeks 3)
```

Natija: pivot 4 indeks 3 da, chapda `3 1 2` (hammasi 4 dan kichik), o'ngda `5 8 7 6` (hammasi katta). Chap va o'ng qismlarning ichki tartibi hali yo'q, bu endi rekursiya ishi. Partition bitta o'tishda `hi - lo` ta taqqoslash qiladi: Theta(n).

Butun algoritm:

```ts
function quickSort(a: number[], lo: number, hi: number): void {
  if (lo >= hi) return;          // 0 yoki 1 element: saralangan
  const p = partition(a, lo, hi); // pivot a[p] da yakuniy joyida
  quickSort(a, lo, p - 1);
  quickSort(a, p + 1, hi);
}
```

Pivot har chaqiruvda yakuniy joyiga tushadi, shuning uchun rekursiya albatta tugaydi: masala hajmi kamida 1 ga kamayadi.

### Partition: Hoare sxemasi

Boshqa sxema ikki chetdan o'zaro yaqinlashuvchi ikkita indeks ishlatadi. `i` chapdan pivotdan kichik bo'lmagan birinchi elementni topguncha suriladi, `j` o'ngdan pivotdan katta bo'lmagan birinchi elementni topguncha suriladi, topilsa o'rin almashtiriladi va jarayon indekslar kesishguncha davom etadi. Bu sxema Hoare nomi bilan ataladi. Lomuto sxemasi soddaroq tushuntiriladi (CLRS asosiy sxema sifatida shuni beradi), Hoare'niki esa kam almashtirish qiladi va teng elementlarga yaxshi chidaydi: ikkala indeks teng elementda to'xtaydi va ular o'rin almashadi, shuning uchun hamma element teng bo'lsa bo'linish o'rtadan o'tadi. Quyida uchala sxemani solishtiramiz.

Kamchiligi: Hoare partition qaytargan indeks pivotning yakuniy joyi emas, shunchaki "chap qism <= o'ng qism" chegarasi; rekursiya `[lo, p]` va `[p + 1, hi]` ga bo'linadi. Chegara holatlarida (`<` yoki `<=`, o'rta element pivot) xato qilish oson.

### Rekursiya daraxti

Pivot har doim oraliqni teng ikkiga bo'lsa (eng yaxshi holat): T(n) = 2T(n/2) + Theta(n) = Theta(n log n), merge sort bilan bir xil (23-dars). Pivot har safar eng kichik yoki eng katta bo'lsa (eng yomon holat): T(n) = T(n - 1) + Theta(n), ya'ni Theta(n^2).

```mermaid
graph TD
    A["n elementli oraliq"] --> B["chap: kichiklar"]
    A --> P["pivot: yakuniy joyida"]
    A --> C["o'ng: kattalar"]
    B --> B1["rekursiv"]
    C --> C1["rekursiv"]
```

## Chuqurroq: eng yomon holat, tasodifiy pivot va takrorlanishlar

### Qaysi kirishlar yomon

Pivot = oxirgi element bo'lgan Lomuto'da yomon kirishlar:

- **Allaqachon saralangan** (yoki teskari saralangan) massiv: pivot maksimum (minimum), bo'linish `n - 1` va 0.
- **Hamma qiymat teng:** `a[j] < pivot` hech qachon rost bo'lmaydi, hamma element o'ngga tushadi: yana `n - 1` va 0.
- **Ko'p takrorlanuvchi qiymatlar:** har bir bir xil qiymatli guruh ichida shu holat takrorlanadi.

Bu hammasi amaliy kirishlar: tartiblangan jadvaldan keladigan ma'lumot, bir nechta qiymatli kategoriya ustuni. V8'ning eski quick sort'i shuning uchun pivotni birinchi, oxirgi va o'rta element medianasi qilib tanlagan va yetarlicha qisqa bo'laklarda insertion sort'ga o'tgan; baribir eng yomon holat O(n^2) qolgan (V8 blogi).

### Tasodifiy pivot

Eng sodda yechim: pivotni oraliqdan tasodifiy tanlash (uni oxirgi o'ringa almashtirib, keyin oddiy partition). Endi "yomon kirish" yo'q: yomon bo'linish faqat omadsiz tanlovda chiqadi. Quyidagi isbot kutilgan taqqoslashlar sonini beradi.

**Tasdiq:** barcha elementlar turli bo'lsa, tasodifiy pivotli quick sort'ning kutilgan taqqoslashlar soni <= 2n ln n.

Isbot (CLRS sxemasi). Elementlarni saralangan tartibda z_1 < z_2 < ... < z_n deymiz. Ikkita element ko'pi bilan bir marta solishtiriladi: faqat biri pivot bo'lganda, keyin pivot yakuniy joyiga o'tadi va endi ishtirok etmaydi. z_i va z_j (i < j) solishtiriladi **agar va faqat agar** {z_i, z_{i+1}, ..., z_j} to'plamdan birinchi pivot bo'lib z_i yoki z_j tanlansa. (Agar oradagi biri oldin tanlansa, z_i va z_j turli qismlarga ajraladi va hech qachon uchrashmaydi. Agar to'plamdan hech biri tanlanmagan bo'lsa, ular hamon bir qismda.) To'plamda j - i + 1 ta element va har biri birinchi pivot bo'lish ehtimoli bir xil, shuning uchun ehtimol 2/(j - i + 1).

Kutilgan taqqoslashlar = barcha juftliklar bo'yicha ehtimollar yig'indisi:

E = sum over i < j of 2/(j - i + 1) = sum over d = 1..n-1 of (n - d) * 2/(d + 1) <= 2n * sum over d = 1..n-1 of 1/(d + 1) <= 2n * ln n.

(Oxirgi qadam garmonik yig'indining integral bilan baholanishi, 3-dars.) Demak kutilgan vaqt O(n log n), bu 2n ln n = 2 ln 2 * n log2 n = 1.39 n log2 n, ya'ni merge sort'ning n log2 n chegarasidan 1.39 baravar ko'p (Sedgewick o'rtacha ~2N ln N taqqoslash natijasini keltiradi). Kichik hadlar tufayli amaliy son 2n ln n dan kam.

Tasodifiylik kirish ustida emas, bizning tanlovimiz ustida: har qanday aniq kirishda kutilgan vaqt bir xil. Eng yomon holat saqlanadi, lekin ehtimoli juda kichik.

Kodda tasodif kerak bo'lganda o'z seed'li generatoringizdan foydalaning (natija takrorlanishi uchun). Bu yerda Park-Miller generatori `seed = seed * 48271 % 2147483647`: ko'paytma 2^53 dan kichik, shuning uchun aniq.

### Uch sxemani solishtiramiz

Quyida Lomuto (oxirgi pivot), Lomuto (tasodifiy pivot), Hoare (o'rta element pivot) va 3-way partition (keyingi bo'lim) to'rt xil kirishda nechta taqqoslash qilishini sanaydi. n = 2000.

```ts run
let seed = 4242;
function rand(max: number): number {
  seed = (seed * 48271) % 2147483647;
  return seed % max;
}

type Counter = { comparisons: number };

function lomuto(a: number[], lo: number, hi: number, c: Counter): number {
  const pivot = a[hi];
  let store = lo;
  for (let j = lo; j < hi; j++) {
    c.comparisons++;
    if (a[j] < pivot) {
      [a[store], a[j]] = [a[j], a[store]];
      store++;
    }
  }
  [a[store], a[hi]] = [a[hi], a[store]];
  return store;
}

function quickLomuto(a: number[], lo: number, hi: number, c: Counter, randomPivot: boolean): void {
  if (lo >= hi) return;
  if (randomPivot) {
    const r = lo + rand(hi - lo + 1);
    [a[r], a[hi]] = [a[hi], a[r]];
  }
  const p = lomuto(a, lo, hi, c);
  quickLomuto(a, lo, p - 1, c, randomPivot);
  quickLomuto(a, p + 1, hi, c, randomPivot);
}

// Hoare: [lo..j] elementlari <= pivot <= [j+1..hi] elementlari
function hoare(a: number[], lo: number, hi: number, c: Counter): number {
  const pivot = a[lo + ((hi - lo) >> 1)];
  let i = lo - 1;
  let j = hi + 1;
  while (true) {
    do {
      i++;
      c.comparisons++;
    } while (a[i] < pivot);
    do {
      j--;
      c.comparisons++;
    } while (a[j] > pivot);
    if (i >= j) return j;
    [a[i], a[j]] = [a[j], a[i]];
  }
}

function quickHoare(a: number[], lo: number, hi: number, c: Counter): void {
  if (lo >= hi) return;
  const p = hoare(a, lo, hi, c);
  quickHoare(a, lo, p, c);
  quickHoare(a, p + 1, hi, c);
}

function quick3(a: number[], lo: number, hi: number, c: Counter): void {
  if (lo >= hi) return;
  const pivot = a[lo + rand(hi - lo + 1)];
  let lt = lo;
  let i = lo;
  let gt = hi;
  while (i <= gt) {
    c.comparisons++;
    if (a[i] < pivot) {
      [a[lt], a[i]] = [a[i], a[lt]];
      lt++;
      i++;
    } else if (a[i] > pivot) {
      [a[i], a[gt]] = [a[gt], a[i]];
      gt--;
    } else {
      i++;
    }
  }
  quick3(a, lo, lt - 1, c);
  quick3(a, gt + 1, hi, c);
}

const n = 2000;
const distinct = Array.from({ length: n }, () => rand(1000000));
const fewValues = Array.from({ length: n }, () => rand(5));
const allEqual = new Array(n).fill(7);
const sorted = [...distinct].sort((x, y) => x - y);
const inputs: [string, number[]][] = [["tasodifiy", distinct], ["5 xil qiymat", fewValues], ["hammasi teng", allEqual], ["saralangan", sorted]];

for (const [name, data] of inputs) {
  const results: string[] = [];
  const variants: [string, (a: number[], c: Counter) => void][] = [
    ["Lomuto(oxirgi)", (a, c) => quickLomuto(a, 0, a.length - 1, c, false)],
    ["Lomuto(tasodifiy)", (a, c) => quickLomuto(a, 0, a.length - 1, c, true)],
    ["Hoare(o'rta)", (a, c) => quickHoare(a, 0, a.length - 1, c)],
    ["3-way(tasodifiy)", (a, c) => quick3(a, 0, a.length - 1, c)],
  ];
  for (const [vname, run] of variants) {
    const a = [...data];
    const c: Counter = { comparisons: 0 };
    run(a, c);
    const ok = a.every((v, i) => i === 0 || a[i - 1] <= v);
    results.push(`${vname}=${c.comparisons}${ok ? "" : " XATO"}`);
  }
  console.log(`${name}: ${results.join(" ")}`);
}
console.log(`n log2 n = ${Math.round(n * Math.log2(n))}, 2 n ln n = ${Math.round(2 * n * Math.log(n))}`);
```

```text
tasodifiy: Lomuto(oxirgi)=23778 Lomuto(tasodifiy)=22658 Hoare(o'rta)=30704 3-way(tasodifiy)=25291
5 xil qiymat: Lomuto(oxirgi)=408096 Lomuto(tasodifiy)=408314 Hoare(o'rta)=26237 3-way(tasodifiy)=4417
hammasi teng: Lomuto(oxirgi)=1999000 Lomuto(tasodifiy)=1999000 Hoare(o'rta)=25726 3-way(tasodifiy)=2000
saralangan: Lomuto(oxirgi)=1999000 Lomuto(tasodifiy)=23454 Hoare(o'rta)=23951 3-way(tasodifiy)=26341
n log2 n = 21932, 2 n ln n = 30404
```

O'qiladigan narsalar:

- **Tasodifiy kirish:** hammasi 22 000-31 000 oralig'ida, 2n ln n = 30 404 dan past (kichik hadlar uni pasaytiradi).
- **Saralangan kirish:** Lomuto(oxirgi) 1 999 000 = n(n-1)/2, ya'ni kvadratik. Tasodifiy pivot buni bartaraf qiladi (23 454), o'rta pivotli Hoare ham (23 951).
- **Hammasi teng:** Lomuto'ning ikkala varianti kvadratik (tasodifiy pivot ham yordam bermaydi: pivotning qiymati hammasi teng). Hoare 25 726, 3-way esa 2000: bitta o'tish.
- **5 xil qiymat:** Lomuto 408 000, Hoare 26 000, 3-way 4417. Bu 3-way'ning ustunligi: takrorlanishlar bir o'tishda chiqarib tashlanadi.
- Hoare'ning taqqoslashlari biroz ko'p sanaladi: har to'xtashdagi taqqoslash hisobga olinadi. Bu jadvalda almashtirishlar soni sanalmagan, shuning uchun Hoare'ning boshqa afzalliklari ko'rinmaydi.

### 3-way partition

Oraliqni uch qismga bo'lamiz: pivotdan kichik, unga teng, katta. Uchta ko'rsatkich: `lt` (kichiklar chegarasi), `i` (joriy element), `gt` (kattalar chegarasi).

**Invariant:** `a[lo..lt-1] < pivot`, `a[lt..i-1] = pivot`, `a[i..gt]` hali ko'rilmagan, `a[gt+1..hi] > pivot`. `a[i]` ga qarab: kichik bo'lsa `a[lt]` bilan almashtirib ikkala ko'rsatkichni suramiz; katta bo'lsa `a[gt]` bilan almashtirib `gt` ni kamaytiramiz (`i` joyida qoladi, chunki kelgan element hali ko'rilmagan); teng bo'lsa faqat `i` ni suramiz. `i > gt` bo'lganda tamom.

`[3, 5, 1, 3, 4, 2, 3]` va pivot 3 uchun:

| lt | i | gt | massiv |
|---|---|---|---|
| 0 | 1 | 6 | 3 5 1 3 4 2 3 |
| 0 | 1 | 5 | 3 3 1 3 4 2 5 |
| 0 | 2 | 5 | 3 3 1 3 4 2 5 |
| 1 | 3 | 5 | 1 3 3 3 4 2 5 |
| 1 | 4 | 5 | 1 3 3 3 4 2 5 |
| 1 | 4 | 4 | 1 3 3 3 2 4 5 |
| 2 | 5 | 4 | 1 2 3 3 3 4 5 |

Natija: `[1, 2]` kichik, `[3, 3, 3]` indekslar 2-4 (yakuniy joyida), `[4, 5]` katta. Rekursiya faqat kichik va katta qismlarga. Tahlil: k xil qiymat bo'lsa har partition pivot qiymatini yo'q qiladi, demak chuqurlik <= k, har daraja jami <= n ta taqqoslash, umumiy O(nk). Hamma qiymat teng bo'lsa k = 1 va ish bitta o'tish, n ta taqqoslash (kodda n = 2000 uchun 2000 ta). Bu algs4'dagi `Quick3way` sxemasi bilan mos.

### Stek chuqurligi

Eng yomon holatda rekursiya chuqurligi O(n), JS'da bir necha ming kadrdan keyin stek to'lib `RangeError` beradi. Standart davo: partition'dan keyin kichikroq qismga rekursiv chaqiruv, kattasini esa sikl bilan (tail call'ni qo'lda) davom ettirish. Har rekursiv chaqiruv <= n/2 hajmli masalaga bo'ladi, shuning uchun chuqurlik <= log2 n. Vaqt o'zgarmaydi, xotira O(log n) kafolatlanadi. Mashq yechimi shunday yozilgan.

### Barqarorlik

Quick sort barqaror emas: partition elementlarni uzoq masofaga almashtiradi va teng elementlarning nisbiy tartibi buziladi (selection sort bilan bir sabab, 22-dars). Barqaror variant bor, lekin qo'shimcha O(n) xotira talab qiladi va quick sort'ning asosiy afzalligini yo'qotadi. Shu sabab JS'ning `sort`i quick sort'dan voz kechdi: ECMAScript 2019 barqarorlikni talab qildi va V8 7.0 da TimSort'ga o'tdi (25-dars).

## Misol: 3-way quick sort

Mashqda comparator orqali ishlaydigan 3-way quick sort yoziladi. Testlar `cmp` chaqiruvlari sonini sanaydi, shuning uchun kvadratik yoki 2-way variant bu mashqdan o'tmaydi.

### Mashq: 3-way quick sort

Starter Lomuto bilan pivot oxirgi element: saralangan va takrorlanuvchi kirishlarda kvadratik taqqoslash.

```ts run
function quickSort3(arr: number[], cmp: (a: number, b: number) => number): number[] {
  const a = [...arr];
  // Hozir 2-way (Lomuto) partition: pivot oxirgi element
  function sort(lo: number, hi: number): void {
    if (lo >= hi) return;
    const pivot = a[hi];
    let store = lo;
    for (let j = lo; j < hi; j++) {
      if (cmp(a[j], pivot) < 0) {
        [a[store], a[j]] = [a[j], a[store]];
        store++;
      }
    }
    [a[store], a[hi]] = [a[hi], a[store]];
    sort(lo, store - 1);
    sort(store + 1, hi);
  }
  sort(0, a.length - 1);
  return a;
}

console.log(quickSort3([3, 5, 1, 3, 4, 2, 3], (x, y) => x - y).join(" "));
```

```ts test
const countingCmp = () => {
  const state = { calls: 0 };
  const cmp = (x: number, y: number) => {
    state.calls++;
    return x - y;
  };
  return { state, cmp };
};
const isSorted = (v: number[]) => v.every((x, i) => i === 0 || v[i - 1] <= x);
let rng = 31337;
const next = (m: number) => {
  rng = (rng * 48271) % 2147483647;
  return rng % m;
};

check("[3, 5, 1, 3, 4, 2, 3] saralanadi", () => quickSort3([3, 5, 1, 3, 4, 2, 3], (x, y) => x - y).join(" ") === "1 2 3 3 3 4 5");
check("bo'sh va bitta element, kirish o'zgarmaydi", () => {
  const input = [5, 2, 9];
  const out = quickSort3(input, (x, y) => x - y);
  return quickSort3([], (x, y) => x - y).length === 0 && quickSort3([4], (x, y) => x - y).join("") === "4" && input.join(" ") === "5 2 9" && out.join(" ") === "2 5 9";
});
check("tasodifiy 1000 element, manfiylar bilan", () => {
  const data = Array.from({ length: 1000 }, () => next(2001) - 1000);
  const out = quickSort3(data, (x, y) => x - y);
  return isSorted(out) && out.length === 1000 && out.join(",") === [...data].sort((x, y) => x - y).join(",");
});
check("3000 ta bir xil son: 6000 dan kam taqqoslash", () => {
  const { state, cmp } = countingCmp();
  const out = quickSort3(new Array(3000).fill(8), cmp);
  return out.length === 3000 && state.calls < 6000;
});
check("3 xil qiymat, 3000 element: 40 000 dan kam taqqoslash", () => {
  const { state, cmp } = countingCmp();
  const data = Array.from({ length: 3000 }, () => next(3));
  const out = quickSort3(data, cmp);
  return isSorted(out) && state.calls < 40000;
});
check("saralangan 3000 element: kvadratik emas (80 000 dan kam)", () => {
  const { state, cmp } = countingCmp();
  const data = Array.from({ length: 3000 }, (_, i) => i);
  const out = quickSort3(data, cmp);
  return isSorted(out) && state.calls < 80000;
});
check("teskari saralangan 3000 element: 80 000 dan kam", () => {
  const { state, cmp } = countingCmp();
  const data = Array.from({ length: 3000 }, (_, i) => 3000 - i);
  const out = quickSort3(data, cmp);
  return isSorted(out) && state.calls < 80000;
});
check("100 000 tasodifiy element tez saralanadi", () => {
  const data = Array.from({ length: 100000 }, () => next(1000000));
  const start = Date.now();
  const out = quickSort3(data, (x, y) => x - y);
  return isSorted(out) && Date.now() - start < 1500;
});
```

Yechimda uch narsa starter'dan farq qiladi. Birinchisi: pivot tasodifiy tanlanadi, shuning uchun saralangan kirish endi yomon kirish emas. Ikkinchisi: partition uch qismli, teng elementlar o'z joyida qoladi va rekursiyaga kirmaydi. Uchinchisi: rekursiya kichik qismga, katta qism sikl bilan davom etadi, stek chuqurligi O(log n). Teng 3000 ta element uchun taqqoslashlar soni 3000 (bitta o'tish), 3 xil qiymatda esa har daraja n ta, chuqurlik <= 3, shuning uchun 9000 atrofida: limitdan ancha past. Starter'da esa bu testlarda millionlab taqqoslash chiqadi.

## Qachon qo'llamaslik kerak

- **Barqarorlik kerak bo'lsa.** Yozuvlarni ko'p kalit bo'yicha saralashda va UI jadvallarida quick sort mos emas (21-dars). Merge sort yoki TimSort ishlating.
- **Eng yomon holat kafolati kerak bo'lsa.** Real vaqt tizimlari va tashqaridan boshqariladigan kirishlarda (kimdir kirishni qasddan yomon tartibda yuborishi mumkin) tasodifiy pivot ham to'liq kafolat bermaydi. Introsort (25-dars) chuqurlik chegarasidan oshganda heap sort'ga o'tib O(n log n) kafolatlaydi.
- **Deyarli saralangan kirish.** Oddiy quick sort bu tuzilishdan foydalanmaydi (o'rta pivot bilan ham n log n qiladi), TimSort yoki insertion sort tezroq (22-, 25-dars).
- **Bog'langan ro'yxat.** Indeks bo'yicha kirish yo'q, partition noqulay: merge sort mos (23-dars).
- **Faqat k-chi element yoki top-k kerak.** To'liq saralash ortiqcha: quickselect (27-dars) xuddi shu partition bilan o'rtacha O(n).
- **Juda kichik massivlar.** Rekursiya sarfi insertion sort'dan qimmat; kichik bo'laklarda insertion sort'ga o'ting.

## Intervyuda

Quick sort intervyuda ikki xil: algoritmni yozish va uning xossalarini tushuntirish. "Eng yomon holat qachon?" savoliga to'liq javob: "pivot har doim minimum yoki maksimum bo'lsa, masalan, saralangan kirishda oxirgi element pivot bo'lsa, O(n^2); tasodifiy pivot bilan kutilgan O(n log n)". "Barqarormi?" "Yo'q." "Qo'shimcha xotira?" "Rekursiya steki O(log n) (kichik tomonga rekursiya qilinsa), massiv joyida."

Quick sort partition'i bilan yechiladigan klassik masalalar (nomi bilan): "Sort Colors" (3-way partition, bitta o'tishda, ya'ni Dutch national flag), "Kth Largest Element in an Array" (quickselect: 27-dars), "Move Zeroes" (ikki ko'rsatkichli partition). Partition'ning o'zi alohida mahorat: ko'p masala "bir o'tishda ikki guruhga ajrat" shaklida keladi.

Ko'p uchraydigan xatolar:

- Lomuto'da pivotni almashtirib qo'yishni (`[store] <-> [hi]`) unutish.
- Hoare'da `lo, p` va `p + 1, hi` o'rniga `p - 1` va `p` yozib cheksiz rekursiya yoki elementni yo'qotish.
- `Math.random` bilan pivot tanlash: natija takrorlanmaydi, test va tuzatish qiyinlashadi. Seed'li generator yoki aniq o'rta element yaxshiroq.
- "O'rtacha O(n log n)" deb "eng yomon O(n^2)" ni aytmaslik yoki aksincha takrorlanuvchi qiymatlar masalasini sezmaslik.
- Rekursiya chuqurligi masalasini unutish: 100 000 ta teng element bilan oddiy variant `RangeError` beradi.

## Xulosa

- Quick sort massivni pivot atrofida joyida bo'ladi (partition), so'ng chap va o'ng qismlarni rekursiv saralaydi; birlashtirish kerak emas, pivot yakuniy joyiga tushadi.
- Lomuto sxemasi sodda (bitta `store` ko'rsatkichi), Hoare sxemasi ikki chetdan yaqinlashadi va teng elementlarga yaxshi chidaydi, lekin chegara holatlarida nozik.
- Eng yomon holat Theta(n^2): pivot doim ekstremum (saralangan kirish, hamma element teng). Tasodifiy pivot bilan har kirishda kutilgan taqqoslash <= 2n ln n, isboti: z_i va z_j 2/(j - i + 1) ehtimol bilan solishtiriladi.
- 3-way partition takrorlanuvchi kalitlarni bir o'tishda ajratadi: k xil qiymatda O(nk), hamma element teng bo'lsa O(n).
- Kichik qismga rekursiya, kattasiga sikl qilish stek chuqurligini O(log n) ga tushiradi. Quick sort barqaror emas, shu sabab JS'da TimSort'ga o'tildi.
