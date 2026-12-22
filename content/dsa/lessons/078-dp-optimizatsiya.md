---
n: 78
slug: dp-optimizatsiya
title: "DP optimizatsiyasi: xotirani qisqartirish va javobni tiklash"
summary: "DP jadvalini kichraytirish va javobning o'zini tiklash: bog'liqlik oynasi, rolling array (ikki qator va bitta qator), 0/1 knapsack'da kamayish tartibi, LCS'da diagonal o'zgaruvchi, jadvaldan teskari yurib javobni tiklash, qarorlarni saqlash, Hirschberg usuli, deque bilan oyna minimumi. Vaqt va xotira almashinuvi, Knuth va divide-and-conquer optimizatsiyalari haqida."
duration: 60
sources:
  - id: clrs
    note: "Dynamic Programming bobi: optimal yechimni jadvaldan tiklash (qarorlarni saqlash yoki qayta chiqarish), LCS'da xotirani kamaytirish haqidagi muhokama"
  - id: cph
    note: "Dynamic programming bobi: knapsack'ni bitta massivda yechish va sikl yo'nalishi; jadval qatorlarini qayta ishlatish"
  - id: erickson
    note: "Dinamik dasturlash bobi: qiymatni topgandan keyin yechimni tiklash va jadval hajmi haqida muhokama"
quiz:
  - q: "0/1 knapsack'ni bitta dp[w] massivida yechayotganda ichki sikl w bo'yicha o'sish tartibida (weights[i] dan cap gacha) yursak nima bo'ladi?"
    options:
      - "Hamma narsa to'g'ri ishlaydi, faqat keraksiz tekshiruvlar sabab sekinroq"
      - "dp[w] noldan qolib ketadi, chunki kichik w lar hali hisoblanmagan bo'ladi"
      - "Joriy buyum bir necha marta ishlatilishi mumkin: unbounded javobi chiqadi"
      - "Massiv chegarasidan chiqiladi, chunki w - weights[i] manfiy bo'lib qoladi"
    answer: 2
    explain: "0/1 da dp[w - weights[i]] oldingi qatorning qiymati bo'lishi kerak. O'sish tartibida u joriy qatorda yangilangan bo'ladi va buyum ikkinchi marta ishlatiladi: darsdagi misolda sig'im 10 da to'g'ri javob 15, o'sish tartibida 16 chiqdi. Kamayish tartibida dp[w - weights[i]] hali yangilanmagan. Bu usul unbounded knapsack uchun (70-dars) to'g'ri."
  - q: "Knapsack jadvali dp[i][w] to'liq saqlangan. Backtracking'da dp[i][w] !== dp[i-1][w] bo'lsa nima xulosa qilamiz?"
    options:
      - "i-buyum tanlangan: w ni weights[i-1] ga kamaytirib, yuqoriga o'tamiz"
      - "i-buyum tanlanmagan: w ni o'zgartirmasdan, i - 1 qatorga o'tib ketamiz"
      - "Jadval xato to'ldirilgan: to'g'ri jadvalda qo'shni qatorlar teng bo'ladi"
      - "i-buyum va undan keyingi hamma buyumlar tanlangan: ularni javobga yozamiz"
    answer: 0
    explain: "dp[i][w] = max(dp[i-1][w], dp[i-1][w - wi] + vi). Agar qiymat dp[i-1][w] dan farq qilsa, maksimum ikkinchi tarmoqdan kelgan, ya'ni buyum tanlangan. Teng bo'lsa, buyumsiz variant ham optimal: tanlamaymiz va w o'zgarmaydi. Teng holatda ikkala tanlov to'g'ri va bir nechta optimal javob bo'lishi mumkin."
  - q: "LCS uzunligini ikki qatorda hisoblash vaqt va xotirada nima beradi, va uzunlikdan keyin umumiy subsequence'ning o'zini qanday olamiz?"
    options:
      - "Vaqt O(n + m), xotira O(1) bo'ladi; subsequence yurish davomida tayyor chiqadi"
      - "Vaqt O(n * m), xotira O(min(n, m)); tiklashga to'liq jadval yoki Hirschberg kerak"
      - "Vaqt O(min(n, m)) ga tushadi, xotira O(n * m) qoladi; yo'l jadvaldan tiklanadi"
      - "Vaqt O(n * m), xotira O(min(n, m)); subsequence shu ikki qatorning o'zidan tiklanadi"
    answer: 1
    explain: "Har bir katak baribir hisoblanadi: vaqt O(n * m). Faqat oxirgi qator saqlansa, oldingi qatorlardagi qaror izlari yo'qoladi, shuning uchun ketma-ketlikni tiklab bo'lmaydi. Variantlar: to'liq jadval (O(n * m) xotira), qarorlar massivi (bayt yoki bit) yoki Hirschberg (O(min(n, m)) xotira, vaqt ikki baravar)."
  - q: "Hirschberg usulida a ni o'rtasidan ikkiga bo'lib, nima uchun b ni kesadigan k ni left[k] + right[m - k] ning maksimumi sifatida tanlaymiz?"
    options:
      - "Chunki optimal LCS a ning chap yarmini b prefiksiga, o'ngini suffiksiga juftlaydi"
      - "Chunki optimal yechimda b ham doim o'rtasidan, ya'ni k = m/2 da bo'linadi"
      - "Chunki to'g'ri k da left[k] va right[m - k] qiymatlari doim teng bo'ladi"
      - "Chunki k tasodifiy tanlansa ham maksimum o'rtacha hisobda to'g'ri chiqadi"
    answer: 0
    explain: "Har qanday umumiy subsequence'ni a ning chap yarmiga mos qismi (b ning prefiksida) va o'ng yarmiga mos qismi (b ning suffiksida) ga ajratish mumkin. left[k] - chap yarmi va b[0..k) ning LCS'i, right[m - k] - o'ng yarmi va b[k..m) ning LCS'i. Ularning yig'indisi k bo'linishida erishiladigan eng yaxshi uzunlik, maksimum esa optimalni beradi. Rekursiyaning umumiy ishi nm + nm/2 + ... < 2nm."
  - q: "Bitta massivda LCS (dp[j] qiymatlari faqat bitta qatorni saqlaydi) hisoblayotganda `diag` o'zgaruvchisi nima uchun kerak?"
    options:
      - "Jadvalni diagonal bo'yicha to'ldirib, ichki siklni tezlashtirish uchun kerak"
      - "Massiv indeksi 0 dan boshlangani uchun satr indeksini bittaga surib turadi"
      - "dp[i-1][j-1] dp[j-1] yangilanganda yo'qoladi, uni oldindan saqlab qo'yish kerak"
      - "LCS o'tishi faqat diagonal katakka tayangani uchun butun qatorni almashtiradi"
    answer: 2
    explain: "LCS o'tishi uchta katakka tayanadi: yuqori (dp[i-1][j]), chap (dp[i][j-1]) va diagonal (dp[i-1][j-1]). Bitta massivda dp[j] hozircha yuqori, dp[j-1] esa chap qiymatni saqlaydi. Diagonal esa dp[j-1] ni yangilash vaqtida yo'qoladi, shuning uchun uni `saved` o'zgaruvchisida oldindan ushlab turamiz."
  - q: "dp[i] = cost[i] + min(dp[j]) (j = i - k ... i - 1) o'tishini deque bilan O(n) ga tushirish qanday ishlaydi?"
    options:
      - "Deque barcha dp qiymatlarini tartiblab saqlaydi va eng kichigini boshidan beradi"
      - "Deque oxirgi k ta qiymatni saqlaydi va har qadamda hammasini ko'rib min oladi"
      - "Deque o'suvchi tartibda turadi va har i uchun undan binary search bilan min topiladi"
      - "Deque oyna indekslarini dp o'sish tartibida saqlaydi: boshida doim minimum turadi"
    answer: 3
    explain: "Monotonic queue (20-dars): oynadan chiqqan indekslar boshdan, yangi dp[i] dan katta yoki teng qiymatlilar oxirdan olib tashlanadi. Minimum doim boshda. Har indeks navbatga bir marta kirib bir marta chiqadi: jami amortizatsiyalangan O(n). Naiv usul O(n * k)."
task:
  title: "Knapsack: tanlangan buyumlarni tiklash"
  prompt: |
    Yuk mashinasi `capacity` og'irlik ko'tara oladi. `weights[i]` va `values[i]` - i-buyumning og'irligi va qiymati. Har buyum ko'pi bilan bir marta olinadi. Umumiy og'irlik `capacity` dan oshmasdan, umumiy qiymat maksimal bo'ladigan buyumlar to'plamini toping.

    `knapsackItems(weights, values, capacity)` funksiyasini yozing: tanlangan buyumlar indekslarini o'sish tartibida qaytarsin. Bir nechta optimal to'plam bo'lsa, istalgan biri yaroqli (umumiy qiymat optimal va og'irlik chegarada bo'lishi shart).

    Cheklovlar: 0 <= n <= 500, 1 <= weights[i] <= 10000, 0 <= values[i] <= 1000, 0 <= capacity <= 10000.

    Misollar:
    - `knapsackItems([5, 4, 3], [10, 7, 5], 7)` -> `[1, 2]` (qiymat 12; greedy "eng yaxshi nisbat" faqat 0-buyumni olib 10 beradi)
    - `knapsackItems([2, 3, 4, 5], [3, 4, 5, 8], 7)` -> `[0, 3]` (qiymat 11)
    - `knapsackItems([6], [9], 5)` -> `[]`
  lang: ts
  starter: |
    function knapsackItems(weights: number[], values: number[], capacity: number): number[] {
      // Hozir: qiymat/og'irlik nisbati bo'yicha greedy. Bu noto'g'ri.
      const order = weights.map((_, i) => i).sort((a, b) => values[b] / weights[b] - values[a] / weights[a]);
      const chosen: number[] = [];
      let left = capacity;
      for (const i of order) {
        if (weights[i] <= left) {
          chosen.push(i);
          left -= weights[i];
        }
      }
      return chosen.sort((a, b) => a - b);
    }

    console.log(JSON.stringify(knapsackItems([5, 4, 3], [10, 7, 5], 7)));
  solution: |
    function knapsackItems(weights: number[], values: number[], capacity: number): number[] {
      const n = weights.length;
      const width = capacity + 1;
      // dp[i * width + w]: dastlabki i ta buyumdan w sig'imda eng katta qiymat
      const dp = new Int32Array((n + 1) * width);
      for (let i = 1; i <= n; i++) {
        const weight = weights[i - 1];
        const value = values[i - 1];
        for (let w = 0; w <= capacity; w++) {
          let best = dp[(i - 1) * width + w];
          if (w >= weight) {
            const take = dp[(i - 1) * width + (w - weight)] + value;
            if (take > best) best = take;
          }
          dp[i * width + w] = best;
        }
      }
      // Tiklash: dp[i][w] dp[i-1][w] dan farq qilsa, i-buyum tanlangan
      const chosen: number[] = [];
      let w = capacity;
      for (let i = n; i >= 1; i--) {
        if (dp[i * width + w] !== dp[(i - 1) * width + w]) {
          chosen.push(i - 1);
          w -= weights[i - 1];
        }
      }
      return chosen.reverse();
    }

    console.log(JSON.stringify(knapsackItems([5, 4, 3], [10, 7, 5], 7)));
  solutionNotes: |
    - To'liq jadval `dp[i][w]` (tekis `Int32Array`, (n + 1) * (capacity + 1) katak): faqat qiymatni topish uchun bitta qator yetardi, lekin tanlangan buyumlarni tiklash uchun oldingi qatorlar kerak.
    - Tiklash: oxirgi qatordan boshlab `dp[i][w] !== dp[i-1][w]` bo'lsa i-buyum tanlangan va `w -= weights[i-1]`. Teng bo'lsa tanlanmaydi. Bu qaror o'tish formulasini qayta tekshirish bilan teng, qo'shimcha parent massivi kerak emas.
    - Vaqt O(n * capacity), xotira O(n * capacity). n = 500 va capacity = 10000 da 5 million katak (Int32Array'da 20 MB).
    - Nozik joylar: sig'imdan og'ir buyumlar jadvalda e'tiborsiz qoladi; capacity = 0 da width = 1; qiymatlar yig'indisi 500 * 1000 = 500000, Int32 ga sig'adi; javob indekslarini oxirdan to'plab `reverse` qilish kerak.
    - Greedy (nisbat bo'yicha) umumiy holda noto'g'ri: [5, 4, 3] / [10, 7, 5] / 7 da u 10 beradi, optimal 12.
  checklist:
    - "Misollarda [1, 2], [0, 3] va [] qaytadi"
    - "Qaytarilgan to'plamning og'irligi chegaradan oshmaydi va qiymati optimal"
    - "n = 0 va capacity = 0 holatlari to'g'ri ishlaydi"
    - "Hamma buyum sig'sa hammasi tanlanadi"
    - "n = 500, capacity = 10000 da tez ishlaydi (O(n * capacity))"
---

## Muammo

DP jadvali odatda O(n * m) katakdan iborat. Ikki satr uzunligi 10^4 dan bo'lsa, LCS (72-dars) jadvali 10^8 katak. Hatto `Int32Array`da har katak 4 bayt bo'lsa ham bu 400 MB; oddiy `number[][]` massivlari bundan ham ko'p joy oladi. Xotira vaqtdan oldin tugaydi. Ikkinchi muammo teskari yo'nalishda: DP faqat qiymatni topadi (LCS uzunligi, maksimal qiymat), amalda esa ko'pincha javobning o'zi kerak: qaysi buyumlar olindi, qaysi belgilar umumiy.

Bu darsda ikkita ko'nikma: jadvalni kichraytirish (xotirani O(nm) dan O(m) ga tushirish) va yechimni tiklash. Ularning o'zaro ziddiyati ham bor: jadvalni kichraytirsak, tiklash qiyinlashadi. Avval xotirani o'lchaymiz: LCS uzunligini to'liq jadval, ikki qator va bitta qator bilan hisoblaymiz.

```ts run
function makeString(n: number, seed0: number): string {
  let seed = seed0 >>> 0;
  let s = "";
  for (let i = 0; i < n; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    s += "abcd"[seed >>> 30];
  }
  return s;
}

function lcsFull(a: string, b: string): { length: number; cells: number } {
  const dp: number[][] = [];
  for (let i = 0; i <= a.length; i++) dp.push(new Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return { length: dp[a.length][b.length], cells: (a.length + 1) * (b.length + 1) };
}

// Ikki qator: o'tgan va joriy. Qisqa satrni ustun qilib olamiz.
function lcsRolling(a: string, b: string): { length: number; cells: number } {
  if (b.length > a.length) [a, b] = [b, a];
  let prev = new Array<number>(b.length + 1).fill(0);
  let cur = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    [prev, cur] = [cur, prev];
  }
  return { length: prev[b.length], cells: 2 * (b.length + 1) };
}

// Bitta qator: diagonal qiymatni alohida o'zgaruvchida ushlaymiz
function lcsOneRow(a: string, b: string): number {
  const dp = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let diag = 0;
    for (let j = 1; j <= b.length; j++) {
      const saved = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? diag + 1 : Math.max(dp[j], dp[j - 1]);
      diag = saved;
    }
  }
  return dp[b.length];
}

for (const n of [500, 1000, 2000]) {
  const a = makeString(n, 1);
  const b = makeString(n, 2);
  const full = lcsFull(a, b);
  const rolling = lcsRolling(a, b);
  console.log(`n=${n}: uzunlik=${full.length}/${rolling.length}/${lcsOneRow(a, b)} katakchalar: to'liq=${full.cells} ikki qator=${rolling.cells}`);
}
```

```text
n=500: uzunlik=331/331/331 katakchalar: to'liq=251001 ikki qator=1002
n=1000: uzunlik=652/652/652 katakchalar: to'liq=1002001 ikki qator=2002
n=2000: uzunlik=1305/1305/1305 katakchalar: to'liq=4004001 ikki qator=4002
```

Uchala usul bir xil uzunlikni berdi, lekin saqlangan katakchalar soni 4 million o'rniga 4002 ga tushdi. Vaqt esa o'zgarmadi: har katak baribir bir marta hisoblandi. Nega bu ishlaydi va qachon ishlamaydi, shuni tushunamiz.

## Asosiy g'oya

### Bog'liqlik oynasi

Rolling array'ning asosi bitta savol: **o'tish formulasi oldingi katakchalardan qaysilarini o'qiydi?** Agar qator i faqat qator i - 1 ga tayansa, undan oldingi qatorlar ortiqcha va ularni saqlamaymiz. Bog'liqlik "oynasi" qancha kichik bo'lsa, xotira shuncha kam:

| Masala | O'tish o'qiydigan kataklar | Qoldiriladigan oyna |
|---|---|---|
| Grid yo'li (73-dars) | yuqori, chap | bitta qator |
| 0/1 knapsack (69-dars) | oldingi qator: shu ustun va chap tomondagi ustun | bitta qator (kamayish tartibida) |
| LCS (72-dars) | yuqori, chap, diagonal | bitta qator + diagonal o'zgaruvchisi |
| 1D DP (house robber, 67-dars) | dp[i-1], dp[i-2] | ikkita o'zgaruvchi |
| Interval DP (74-dars) | hamma qisqaroq oraliqlar | oyna yo'q: butun jadval |

Interval DP'da oyna yo'q: [i, j] hamma qisqa oraliqlarga murojaat qiladi, shuning uchun bu usul unga qo'llanmaydi.

### Ikki qator va bitta qator

Ikki qator usuli doim ishlaydi (agar o'tish faqat oldingi qatorga tayansa): `prev` va `cur` massivlarini har qatordan keyin almashtiramiz. Ustun sifatida qisqa satrni olamiz, shu sababli xotira O(min(n, m)).

Bitta qatorga o'tish aniqlikni talab qiladi: massiv hali o'qilmagan eski qiymatlar ustiga yozilishi mumkin emas.

- **0/1 knapsack.** `dp[w] = max(dp[w], dp[w - wi] + vi)`. `dp[w - wi]` oldingi qatorning qiymati bo'lishi kerak. Agar w ni o'sish tartibida yursak, `dp[w - wi]` joriy buyum bilan allaqachon yangilangan va u yana bir marta qo'shiladi. Shuning uchun w ni **kamayish** tartibida yuramiz: kichik w lar hali yangilanmagan. O'sish tartibi esa unbounded knapsack'ni (70-dars) beradi, bu o'sish tartibi bilan har buyum cheksiz marta olinadi.
- **LCS.** O'tish `dp[i-1][j-1]` ga tayanadi. `dp[j-1]` ni yangilagandan keyin eski diagonal qiymat yo'qoladi, shuning uchun uni `saved` o'zgaruvchisida ushlaymiz.

### Qiymatdan javobga: tiklash

Jadval yo'q bo'lsa tiklash ham yo'q: eski qatorlar yo'qolgan. Jadval to'liq saqlansa, javobni orqaga yurish bilan tiklaymiz va qo'shimcha parent massivi shart emas: qaror o'tish formulasini qayta tekshirish bilan topiladi.

Knapsack uchun: `dp[i][w] = max(dp[i-1][w], dp[i-1][w - wi] + vi)`. Agar `dp[i][w] !== dp[i-1][w]` bo'lsa, maksimum ikkinchi tarmoqdan kelgan: i-buyum olingan. Keyin w ni `wi` ga kamaytirib, i - 1 qatorga o'tamiz. Teng bo'lsa, buyumsiz ham optimal: olmaymiz.

Hand table: `weights = [2, 3, 4, 5]`, `values = [3, 4, 5, 8]`, sig'im 7. Qator i - dastlabki i ta buyum, ustun - sig'im w = 0..7.

| i \ w | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1 (2, 3) | 0 | 0 | 3 | 3 | 3 | 3 | 3 | 3 |
| 2 (3, 4) | 0 | 0 | 3 | 4 | 4 | 7 | 7 | 7 |
| 3 (4, 5) | 0 | 0 | 3 | 4 | 5 | 7 | 8 | 9 |
| 4 (5, 8) | 0 | 0 | 3 | 4 | 5 | 8 | 8 | 11 |

Qator 2, w = 5: 2-buyumni (og'irlik 3, qiymat 4) olsak dp[1][2] + 4 = 3 + 4 = 7, olmasak dp[1][5] = 3; maksimum 7. Qator 4, w = 7: buyumni olsak dp[3][2] + 8 = 3 + 8 = 11, olmasak dp[3][7] = 9. Javob 11. Tiklash: (i = 4, w = 7): 11 !== 9, demak 3-indeksli buyum olingan, w = 2. (i = 3, w = 2): dp[3][2] = 3 teng dp[2][2] = 3: olinmagan. (i = 2, w = 2): 3 teng dp[1][2] = 3: olinmagan. (i = 1, w = 2): 3 !== 0: 0-indeksli buyum olingan, w = 0. Natija {0, 3}: og'irlik 2 + 5 = 7, qiymat 3 + 8 = 11.

```ts run
function knapTable(weights: number[], values: number[], cap: number): number[][] {
  const n = weights.length;
  const dp: number[][] = [];
  for (let i = 0; i <= n; i++) dp.push(new Array<number>(cap + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    for (let w = 0; w <= cap; w++) {
      dp[i][w] = dp[i - 1][w];
      if (w >= weights[i - 1]) dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - weights[i - 1]] + values[i - 1]);
    }
  }
  return dp;
}

function backtrack(dp: number[][], weights: number[], cap: number): number[] {
  const items: number[] = [];
  let w = cap;
  for (let i = dp.length - 1; i >= 1; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      items.push(i - 1);
      w -= weights[i - 1];
    }
  }
  return items.reverse();
}

// Bitta massiv; descending=true: 0/1, false: har buyum cheksiz (noto'g'ri tartib)
function oneRow(weights: number[], values: number[], cap: number, descending: boolean): number {
  const dp = new Array<number>(cap + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    if (descending) {
      for (let w = cap; w >= weights[i]; w--) dp[w] = Math.max(dp[w], dp[w - weights[i]] + values[i]);
    } else {
      for (let w = weights[i]; w <= cap; w++) dp[w] = Math.max(dp[w], dp[w - weights[i]] + values[i]);
    }
  }
  return dp[cap];
}

const weights = [2, 3, 4, 5];
const values = [3, 4, 5, 8];
const table = knapTable(weights, values, 7);
for (const row of table) console.log(row.join(" "));
console.log("tanlangan:", JSON.stringify(backtrack(table, weights, 7)));
console.log("bitta massiv, sig'im 7:", oneRow(weights, values, 7, true));
console.log("sig'im 10, kamayish:", oneRow(weights, values, 10, true), "o'sish (xato):", oneRow(weights, values, 10, false));
```

```text
0 0 0 0 0 0 0 0
0 0 3 3 3 3 3 3
0 0 3 4 4 7 7 7
0 0 3 4 5 7 8 9
0 0 3 4 5 8 8 11
tanlangan: [0,3]
bitta massiv, sig'im 7: 11
sig'im 10, kamayish: 15 o'sish (xato): 16
```

Jadval qo'lda to'ldirilgan bilan mos. Sig'im 10 da to'g'ri javob 15 (buyumlar 0, 1, 3: 2 + 3 + 5 = 10, qiymat 3 + 4 + 8), o'sish tartibi esa 5-og'irlikdagi buyumni ikki marta olib 16 beradi.

## Chuqurroq: xotira va tiklash orasidagi almashinuv

### Uch yo'l

Bir massivga o'tgandan keyin tiklash uchun uchta yo'l bor:

1. **To'liq jadval.** O(nm) xotira, tiklash O(n + m). Eng sodda. Xotira cheklangan bo'lmasa, shuni tanlang.
2. **Qarorlarni saqlash.** Qiymat uchun bitta qator, qarorlar uchun alohida massiv: har katak uchun "olindi/olinmadi" belgisi (`Uint8Array`, yoki bit bilan 8 baravar kam). Xotira O(nm) bayt yoki bit bo'lib qoladi, lekin qiymatlar uchun 4-8 baytli sonlar o'rniga: konstanta bo'yicha yutuq, tartib bo'yicha emas.
3. **Hirschberg usuli.** Faqat LCS (va shunga o'xshash o'tishlar) uchun: qayta hisoblash evaziga xotira O(min(n, m)) ga tushadi.

### Hirschberg: bo'lib, qayta hisoblash

a ni o'rtasidan ikkiga bo'lamiz: `a1 = a[0..mid)`, `a2 = a[mid..)`. Optimal umumiy subsequence a1 qismi b ning qaysidir prefiksi `b[0..k)` bilan, a2 qismi suffiksi `b[k..m)` bilan juftlashadi. Ikkita ikki qatorli hisob bizga hamma k lar uchun kerakli uzunliklarni beradi: `left[k] = LCS(a1, b[0..k))` oldinga, `right[m - k] = LCS(a2, b[k..m))` esa ikkala satrni teskari aylantirib hisoblanadi. `left[k] + right[m - k]` ning maksimumi optimal uzunlik va uni beruvchi k - bo'linish nuqtasi. Endi masalani ikkiga bo'lamiz: (a1, b[0..k)) va (a2, b[k..m)), rekursiv hal qilamiz va natijani birlashtiramiz. Rekursiya asosi: a bo'sh bo'lsa "", bitta belgidan iborat bo'lsa b da bor-yo'qligi.

Vaqt: bir darajada ikkita yarim masala, har birida ish a ning yarmi * b ning bir qismi. Birinchi darajada jami ish `n * m`, ikkinchida `(n/2) * m` (chunki b ning qismlari yig'indisi m), keyingisida `(n/4) * m`, shunday: `nm (1 + 1/2 + 1/4 + ...) < 2nm`. Demak vaqt O(nm), faqat konstanta 2 gacha ko'payadi. Xotira: har bir hisob ikki qator (O(m)) va rekursiya chuqurligi O(log n).

```ts run
function lcsLastRow(a: string, b: string): number[] {
  let prev = new Array<number>(b.length + 1).fill(0);
  let cur = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    cur[0] = 0;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    [prev, cur] = [cur, prev];
  }
  return prev;
}

const reverse = (s: string) => [...s].reverse().join("");

function hirschberg(a: string, b: string): string {
  if (a.length === 0 || b.length === 0) return "";
  if (a.length === 1) return b.includes(a) ? a : "";
  const mid = a.length >> 1;
  const left = lcsLastRow(a.slice(0, mid), b);
  const right = lcsLastRow(reverse(a.slice(mid)), reverse(b));
  let bestK = 0;
  let bestSum = -1;
  for (let k = 0; k <= b.length; k++) {
    const sum = left[k] + right[b.length - k];
    if (sum > bestSum) {
      bestSum = sum;
      bestK = k;
    }
  }
  return hirschberg(a.slice(0, mid), b.slice(0, bestK)) + hirschberg(a.slice(mid), b.slice(bestK));
}

function isSubsequence(sub: string, s: string): boolean {
  let i = 0;
  for (const ch of s) if (i < sub.length && ch === sub[i]) i++;
  return i === sub.length;
}

function lcsLength(a: string, b: string): number {
  const row = lcsLastRow(a, b);
  return row[b.length];
}

for (const [a, b] of [["AGGTAB", "GXTXAYB"], ["abcbdab", "bdcaba"], ["xyz", "abc"], ["", "abc"]]) {
  const h = hirschberg(a, b);
  const valid = h.length === lcsLength(a, b) && isSubsequence(h, a) && isSubsequence(h, b);
  console.log(`${JSON.stringify(a)} ${JSON.stringify(b)} -> ${JSON.stringify(h)} yaroqli=${valid}`);
}
```

```text
"AGGTAB" "GXTXAYB" -> "GTAB" yaroqli=true
"abcbdab" "bdcaba" -> "bdab" yaroqli=true
"xyz" "abc" -> "" yaroqli=true
"" "abc" -> "" yaroqli=true
```

Natija to'g'ri: uzunlik LCS'ga teng va ikkala satrning subsequence'i. Bir nechta optimal javob bo'lishi mumkin ("abcbdab" va "bdcaba" uchun ham "bcba", ham "bdab" yaroqli), usullar turlicha tanlashi mumkin.

### Bir nechta optimal javob

Optimal yechim yagona bo'lmasligi mumkin: tiklash qoidasi (`!==` bo'lsa olish, teng bo'lsa tashlash) bitta aniq javobni beradi. Boshqa qoida (masalan, teng bo'lsa ham olishni afzal ko'rish) boshqa, teng yaxshi javob beradi. Testlarda yagona javob kutmang: yaroqlilikni (chegara va optimal qiymat) tekshiring. Leksikografik eng kichik javob kerak bo'lsa, DP ni suffikslar bo'yicha (oxirgi buyumdan boshlab) quring va javobni boshidan oldinga yurib tiklang: har qadamda optimal qiymatni saqlaydigan eng kichik indeksli tanlovni oling.

### Oyna minimumi: vaqtni qisqartirish

Xotira bilan bir qatorda o'tishning ham o'zini tezlashtirish mumkin. Misol: tegmachalar qatori, i-katakning narxi `cost[i]`, bir sakrashda 1 dan k gacha oldinga o'tamiz, 0 dan n - 1 ga eng arzon yo'lni toping. `dp[i] = cost[i] + min(dp[i-k..i-1])`. Har i uchun k ta qiymatni ko'rish O(n * k). Oynadagi minimumni monotonic queue (20-dars) bilan O(1) amortizatsiyalangan vaqtda olamiz: deque oynadagi indekslarni dp qiymati o'sish tartibida saqlaydi, boshi minimum.

```ts run
function jumpNaive(cost: number[], k: number): { best: number; ops: number } {
  const n = cost.length;
  const dp = new Array<number>(n).fill(Infinity);
  let ops = 0;
  dp[0] = cost[0];
  for (let i = 1; i < n; i++) {
    for (let j = Math.max(0, i - k); j < i; j++) {
      ops++;
      if (dp[j] + cost[i] < dp[i]) dp[i] = dp[j] + cost[i];
    }
  }
  return { best: dp[n - 1], ops };
}

function jumpDeque(cost: number[], k: number): { best: number; ops: number } {
  const n = cost.length;
  const dp = new Array<number>(n).fill(Infinity);
  const queue: number[] = [0];
  let head = 0;
  let ops = 0;
  dp[0] = cost[0];
  for (let i = 1; i < n; i++) {
    while (queue[head] < i - k) {
      head++;
      ops++;
    }
    dp[i] = dp[queue[head]] + cost[i];
    while (queue.length > head && dp[queue[queue.length - 1]] >= dp[i]) {
      queue.pop();
      ops++;
    }
    queue.push(i);
    ops++;
  }
  return { best: dp[n - 1], ops };
}

const small = [3, 1, 4, 1, 5, 9, 2, 6];
console.log("kichik:", jumpNaive(small, 3).best, jumpDeque(small, 3).best);

const costs: number[] = [];
let seed = 7;
for (let i = 0; i < 20000; i++) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  costs.push(1 + ((seed >>> 24) % 100));
}
for (const k of [10, 100, 500]) {
  const slow = jumpNaive(costs, k);
  const fast = jumpDeque(costs, k);
  console.log(`k=${k}: javoblar ${slow.best}/${fast.best} naiv amallar=${slow.ops} deque amallar=${fast.ops}`);
}
```

```text
kichik: 12 12
k=10: javoblar 29535/29535 naiv amallar=199945 deque amallar=39996
k=100: javoblar 661/661 naiv amallar=1994950 deque amallar=39993
k=500: javoblar 207/207 naiv amallar=9874750 deque amallar=39993
```

Naiv amallar k bilan o'sadi, deque esa 2n atrofida qoladi: har indeks bir marta qo'shiladi va ko'pi bilan bir marta chiqariladi. Kichik misolda qo'lda tekshiramiz: `cost = [3, 1, 4, 1, 5, 9, 2, 6]`, k = 3: dp = 3, 4, 7, 4, 9, 13, 6, 12. Javob 12.

### Boshqa optimizatsiyalar

Murakkab DP'larni tezlashtirish uchun nomlarini bilish foydali. Divide and conquer optimizatsiyasi `dp[i][j] = min over k (dp[i-1][k-1] + C(k, j))` ko'rinishidagi o'tishda optimal k monoton bo'lsa O(mn^2) ni O(mn log n) ga tushiradi. Knuth optimizatsiyasi interval DP'da (74-dars) shartlar bajarilsa O(n^3) ni O(n^2) ga tushiradi. Ikkalasining shartlari va isboti cp-algorithms'da keltirilgan; shart bajarilmasa noto'g'ri javob chiqadi, shuning uchun avval sodda yechim bilan tekshirish kerak. Yana: ba'zan faqat erishiladigan holatlarni saqlash (Map orqali) jadvaldan ancha kam xotira oladi, agar sig'im juda katta, lekin yig'indilarning farqli qiymatlari kam bo'lsa.

## Misol: knapsack'da buyumlarni tiklash

Mashqda n = 500 buyum va sig'im 10 000: jadval 5 million katak. Qiymatni bitta qatorda ham topsa bo'ladi, lekin buyumlarni tiklash uchun oldingi qatorlar kerak: to'liq jadvalni saqlaymiz va tiklashni orqaga yurish bilan qilamiz. Starter qiymat/og'irlik nisbati bo'yicha greedy: [5, 4, 3], [10, 7, 5], sig'im 7 da faqat 0-buyumni oladi (qiymat 10), optimal esa 1 va 2 (qiymat 12).

### Mashq: knapsackItems

```ts run
function knapsackItems(weights: number[], values: number[], capacity: number): number[] {
  // Hozir: qiymat/og'irlik nisbati bo'yicha greedy. Bu noto'g'ri.
  const order = weights.map((_, i) => i).sort((a, b) => values[b] / weights[b] - values[a] / weights[a]);
  const chosen: number[] = [];
  let left = capacity;
  for (const i of order) {
    if (weights[i] <= left) {
      chosen.push(i);
      left -= weights[i];
    }
  }
  return chosen.sort((a, b) => a - b);
}

console.log(JSON.stringify(knapsackItems([5, 4, 3], [10, 7, 5], 7)));
```

```ts test
function optimum(weights: number[], values: number[], capacity: number): number {
  const dp = new Array<number>(capacity + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    for (let w = capacity; w >= weights[i]; w--) dp[w] = Math.max(dp[w], dp[w - weights[i]] + values[i]);
  }
  return dp[capacity];
}
function valid(weights: number[], values: number[], capacity: number, items: number[]): boolean {
  const seen = new Set<number>();
  let weight = 0;
  let value = 0;
  for (const i of items) {
    if (!Number.isInteger(i) || i < 0 || i >= weights.length || seen.has(i)) return false;
    seen.add(i);
    weight += weights[i];
    value += values[i];
  }
  return weight <= capacity && value === optimum(weights, values, capacity);
}
check("greedy tuzog'i: [5,4,3] / [10,7,5] / 7 -> qiymat 12", () => {
  const items = knapsackItems([5, 4, 3], [10, 7, 5], 7);
  return valid([5, 4, 3], [10, 7, 5], 7, items);
});
check("jadvaldagi misol: {0, 3}", () => {
  const items = knapsackItems([2, 3, 4, 5], [3, 4, 5, 8], 7);
  return JSON.stringify([...items].sort((a, b) => a - b)) === "[0,3]";
});
check("hech narsa sig'maydi: bo'sh to'plam", () => JSON.stringify(knapsackItems([6], [9], 5)) === "[]");
check("buyum yo'q", () => JSON.stringify(knapsackItems([], [], 10)) === "[]");
check("sig'im 0", () => JSON.stringify(knapsackItems([1, 2], [5, 6], 0)) === "[]");
check("hamma buyum sig'adi: hammasi tanlanadi", () => JSON.stringify(knapsackItems([1, 2, 3], [4, 5, 6], 100)) === "[0,1,2]");
check("indekslar o'sish tartibida", () => {
  const items = knapsackItems([2, 3, 4, 5], [3, 4, 5, 8], 9);
  for (let i = 1; i < items.length; i++) if (items[i] <= items[i - 1]) return false;
  return true;
});
check("tasodifiy 100 ta holat: yaroqli va optimal", () => {
  let seed = 123;
  const rand = (limit: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed >>> 8) % limit;
  };
  for (let t = 0; t < 100; t++) {
    const n = rand(10);
    const weights: number[] = [];
    const values: number[] = [];
    for (let i = 0; i < n; i++) {
      weights.push(1 + rand(15));
      values.push(rand(30));
    }
    const capacity = rand(40);
    if (!valid(weights, values, capacity, knapsackItems(weights, values, capacity))) return false;
  }
  return true;
});
check("n = 500, sig'im 10000: tez va optimal", () => {
  let seed = 55;
  const rand = (limit: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed >>> 8) % limit;
  };
  const weights: number[] = [];
  const values: number[] = [];
  for (let i = 0; i < 500; i++) {
    weights.push(1 + rand(800));
    values.push(rand(1001));
  }
  return valid(weights, values, 10000, knapsackItems(weights, values, 10000));
});
```

Tahlil: jadval tekis `Int32Array`, indeks `i * width + w`. Tiklashda `dp[i][w] !== dp[i-1][w]` sharti buyum olinganini bildiradi. Yagona to'g'ri javob yo'q, shuning uchun testlar yaroqlilik va optimal qiymatni tekshiradi.

## Qachon qo'llamaslik kerak

- **Tiklash kerak bo'lsa va xotira yetarli bo'lsa.** To'liq jadval eng sodda va xatosiz: rolling array bilan qiyin qilish shart emas. n * m = 10^7 gacha bo'lgan jadvallar odatda muammo emas.
- **Oyna yo'q bo'lsa.** Interval DP kabi masalalarda har bir katak ko'p qatorlarga tayanadi, rolling array qo'llanmaydi.
- **Hirschberg uchun.** U kod murakkabligini oshiradi va vaqtni ikki baravar qiladi. Faqat xotira haqiqatan to'siq bo'lganda (uzun satrlar, ketma-ketliklar, masalan genomlar) oqlanadi.
- **Optimizatsiya sharti tekshirilmasa.** Knuth va divide-and-conquer optimizatsiyalari monotonlik shartiga tayanadi. Sodda yechim bilan stress-test (8-dars) qilmay ishlatmang.
- **Erta optimizatsiya.** Avval to'g'ri va sodda yechimni yozing, o'lchang. Xotira yoki vaqt chegarasiga urilsagina o'tishni tuzating: noto'g'ri tartib (masalan, knapsack'da o'sish) jimgina xato javob beradi.

## Intervyuda

Ko'p intervyularda "xotirani kamaytira olasizmi?" degan davomiy savol bo'ladi. Tayyor javob: "dp[i] qatori faqat dp[i-1] ga tayanadi, shuning uchun ikkita qator (yoki bitta qator va to'g'ri tartib) yetadi: xotira O(m)". Keyingi savol: "javobning o'zi kerak bo'lsa?" Javob: "u holda ikki qator yetmaydi: to'liq jadval yoki qarorlar massivi kerak, yoki Hirschberg bilan qayta hisoblash."

Tanish masalalar: "Climbing Stairs" va "House Robber" (ikki o'zgaruvchi), "Minimum Path Sum" (bir qator), "Partition Equal Subset Sum" va "Target Sum" (bitta massiv, kamayish tartibi), "Longest Common Subsequence" va "Edit Distance" (ikki qator), "Sliding Window Maximum" asosidagi DP (deque).

Ko'p qilinadigan xatolar:

1. Knapsack'ni bitta massivda yechishda w ni o'sish tartibida yurish (unbounded javob).
2. LCS'ni bitta massivda yechishda diagonal qiymatni yo'qotish.
3. Ikki qatorni almashtirishda `cur` ni tozalamaslik (eski qiymat qolib ketadi): har iteratsiyada hamma katak qayta yozilishini tekshiring.
4. Tiklashda tenglik holatini noto'g'ri qayta ishlash: `>=` va `>` farqi bir xil javob bermaydi, lekin ikkalasi ham yaroqli bo'lishi shart.
5. Natijani yagona deb kutish: bir nechta optimal javob bo'lishi mumkin.

## Xulosa

- Rolling array'ning asosiy savoli: o'tish oldingi qatorlardan nimani o'qiydi? Oyna kichik bo'lsa (bitta yoki ikki qator), qolgan qatorlarni saqlash shart emas; xotira O(nm) dan O(m) ga tushadi, vaqt o'zgarmaydi.
- Bitta massivga o'tishda tartib muhim: 0/1 knapsack'da w kamayish bilan, aks holda unbounded javob chiqadi; LCS'da diagonal qiymat alohida o'zgaruvchida saqlanadi.
- Javobni tiklash to'liq jadvalda orqaga yurish bilan bajariladi: knapsack'da `dp[i][w] !== dp[i-1][w]` bo'lsa buyum olingan. Parent massivi shart emas.
- Xotira va tiklash orasida almashinuv bor: qarorlarni saqlash (kichik konstanta), Hirschberg (LCS uchun O(min(n, m)) xotira, vaqt 2 baravargacha).
- Optimal javob yagona bo'lmasligi mumkin: testlarda yaroqlilik va optimal qiymatni tekshiring.
- Vaqtni tezlashtirish: oyna minimumi deque bilan O(n), Knuth va divide-and-conquer optimizatsiyalari shartlar bajarilganda; shart tekshirilmasa javob noto'g'ri.
