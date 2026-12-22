---
n: 69
slug: knapsack-01
title: "0/1 knapsack"
summary: "0/1 knapsack: sig'imli rukzakka har bir buyumni ko'pi bilan bir marta solib eng katta qiymat olish. Brute force 2^n va qiymat/og'irlik bo'yicha greedy qarshi misoli, dp[i][w] holati, o'tish, 2D jadvalni qo'lda to'ldirish, 1D ga qisqartirish va sig'im bo'yicha siklning o'ngdan chapga yo'nalishi, psevdopolinomial murakkablik, subset sum va 'aniq sig'im' variantlari, teng yig'indili ikkiga bo'lish mashqi."
duration: 60
sources:
  - id: clrs
    note: "Dinamik dasturlash va greedy algoritmlar boblari: 0-1 knapsack masalasi, uning optimal tuzilmasi va greedy yondashuv bu variantda ishlamasligi (kasr knapsack bilan taqqoslash)"
  - id: cph
    note: "Dynamic programming bobi: knapsack turidagi masalalar va qism yig'indilarni 'olish yoki olmaslik' bo'yicha hisoblash, bitta massivga qisqartirish"
  - id: skiena
    note: "Dynamic Programming bobi: jadval to'ldirish usuli; psevdopolinomial vaqt tushunchasi bilan taqqoslash uchun"
quiz:
  - q: "Sig'im 10, buyumlar (og'irlik, qiymat): (6, 30), (5, 24), (5, 24). Qiymat/og'irlik nisbati bo'yicha greedy nima beradi va nega?"
    options:
      - "48: nisbati eng yaxshi ikkita buyum olinib, sig'im to'ladi"
      - "30: (6, 30) olingach qolgan 4 birlikka hech narsa sig'maydi"
      - "54: nisbatlar yaqin, greedy (6, 30) va (5, 24) ni birga oladi"
      - "24: greedy avval eng yengil buyumni olib, shunda to'xtaydi"
    answer: 1
    explain: "Nisbatlar: 5, 4.8, 4.8. Greedy 5 nisbatli buyumni oladi, 4 birlik qoladi, ikkita 5 og'irlikli buyum sig'maydi: 30. Optimal yechim ikkita 5 og'irlikli buyum: 48. Buyumni bo'lib bo'lmasa, mahalliy yaxshi tanlov sig'imni isrof qilishi mumkin. (6, 30) va (5, 24) birga 11 og'irlik beradi, bu 10 dan katta, shuning uchun 54 olib bo'lmaydi."
  - q: "Jadvalda dp[3][4] = 30 (buyumlar (2,12), (1,10), (3,20), sig'im 4). Bu qiymat qaysi ikki variantdan kattasi?"
    options:
      - "dp[2][4] va dp[3][3] + 20: o'z qatoridan"
      - "dp[2][4] va dp[2][3] + 12: 1-buyum qayta"
      - "dp[3][3] va dp[3][0] + 20: ikkovi 3-qator"
      - "dp[2][4] = 22 va dp[2][1] + 20 = 30"
    answer: 3
    explain: "3-buyum (og'irlik 3, qiymat 20): olmasak dp[2][4] = 22, olsak sig'imdan 3 ayiramiz: dp[2][1] + 20 = 10 + 20 = 30. Katta 30. Buyumni olganda qator oldingi (i - 1) qator bo'lishi shart: bir xil buyumni ikki marta olmaslik uchun. dp[3][...] ga murojaat buyumni qayta olishni anglatardi."
  - q: "1D massivda (dp[w]) 0/1 knapsack uchun sig'im bo'yicha ichki sikl w ni chapdan o'ngga yuritsa nima bo'ladi?"
    options:
      - "Bitta buyum bir necha marta ishlatilib ketishi mumkin"
      - "Natija o'zgarmaydi, chunki har bir w baribir bir marta ko'riladi"
      - "Sikl cheksiz ishlaydi, chunki w - weight qayta-qayta oshib boradi"
      - "dp[0] ustidan yoziladi va hamma sig'imlar noto'g'ri boshlanadi"
    answer: 0
    explain: "Chapdan o'ngga yursak dp[w - weight] shu buyum qo'shilgan yangi qiymat bo'lib bo'lgan bo'ladi. Misol: bitta (3, 10) buyum, sig'im 9: to'g'ri javob 10, xato sikl 30 beradi (buyum uch marta). Bu aynan 70-darsdagi unbounded knapsack. O'ngdan chapga yursak dp[w - weight] hali oldingi qator qiymatida."
  - q: "n = 100 buyum, sig'im W = 10^9. O(n * W) DP haqida to'g'ri xulosa qaysi?"
    options:
      - "O(n * W) polinomial, shuning uchun har qanday W da tez ishlaydi"
      - "n = 100 kichik: vaqtni buyumlar soni belgilaydi, muammo bo'lmaydi"
      - "Vaqt W ga proporsional: 10^11 amal va ulkan xotira, bu DP yaramaydi"
      - "W bo'yicha binary search qo'llab, vaqtni O(n log W) ga tushirsa bo'ladi"
    answer: 2
    explain: "Bu psevdopolinomial murakkablik (3-dars): W ni yozish uchun log W bit kerak, algoritm esa W ga proporsional. 100 * 10^9 = 10^11 amal va W + 1 uzunlikdagi massiv amalda mumkin emas. Binary search DP jadvalining o'lchamini kamaytirmaydi. Bunday kirishlarda boshqa yondashuv kerak (masalan, qiymatlar kichik bo'lsa, qiymat bo'yicha DP)."
  - q: "Aniq sig'imni to'ldiruvchi variantda (rukzak to'liq to'lishi shart) 1D massiv qanday boshlanadi?"
    options:
      - "Hamma katak 0: bo'sh rukzak har qanday w ni to'ldiradi"
      - "dp[0] = 0, qolganlari -Infinity (hali yetib bo'lmaydi)"
      - "Hamma katak Infinity, dp[0] ham: max uni kamaytiradi"
      - "dp[W] = 0, qolganlari -Infinity: to'ldirish W dan boshlanadi"
    answer: 1
    explain: "'Ko'pi bilan w' ta'rifida hamma kataklar 0 bilan boshlanadi: hech narsa olmaslik ham ruxsat. 'Aniq w' ta'rifida faqat bo'sh rukzak (w = 0) yetib boriladigan holat, shuning uchun dp[0] = 0 va qolgan sig'imlar hali yetib bo'lmaydi (-Infinity). Javob dp[W], agar -Infinity bo'lsa to'liq to'ldirish mumkin emas."
  - q: "[1, 1, 4] massivini yig'indilari teng ikki qismga bo'lish mumkinmi, va uni jami yig'indi juft ekanligini tekshirish bilan hal qilish yetadimi?"
    options:
      - "Mumkin: jami yig'indi juft bo'lsa, shuning o'zi yetarli"
      - "Mumkin emas: jami yig'indi toq, buni darhol ko'rish mumkin"
      - "Mumkin emas: 6 juft bo'lsa ham, 3 beradigan qism to'plam yo'q"
      - "Mumkin: 1 + 1 + 4 = 6 va 6 / 2 = 3, demak ikki qism teng"
    answer: 2
    explain: "Yig'indi 6 juft, target = 3. Qism to'plamlar yig'indisi: 0, 1, 2, 4, 5, 6: 3 yo'q. Juftlik zarur shart: toq bo'lsa darhol mumkin emas. Yetarli emas: qolgan ishni subset sum DP bajaradi. Starterdagi 'juft bo'lsa true' aynan shu xatoni qiladi."
task:
  title: "Massivni teng yig'indili ikki qismga bo'lish"
  prompt: |
    Musbat butun sonlar massivi `nums` berilgan. Uni ikki qismga bo'ling (har bir son aynan bitta qismga tushadi) va ikkala qism yig'indisi teng bo'lsin. Bu mumkinmi?

    `canSplitEqual(nums)` funksiyasini yozing: mumkin bo'lsa `true`, bo'lmasa `false`.

    Cheklovlar: 1 <= n <= 200, 1 <= nums[i] <= 100. Vaqt O(n * yig'indi).

    Misollar:
    - `canSplitEqual([1, 5, 11, 5])` -> `true` (11 va 1 + 5 + 5)
    - `canSplitEqual([1, 2, 3, 5])` -> `false` (yig'indi 11, toq)
    - `canSplitEqual([1, 1, 4])` -> `false` (yig'indi juft, lekin 3 hosil bo'lmaydi)
  lang: ts
  starter: |
    function canSplitEqual(nums: number[]): boolean {
      // Hozircha faqat yig'indi juftligini tekshiradi
      let total = 0;
      for (const num of nums) total += num;
      return total % 2 === 0;
    }

    console.log(canSplitEqual([1, 5, 11, 5]));
  solution: |
    function canSplitEqual(nums: number[]): boolean {
      let total = 0;
      for (const num of nums) total += num;
      if (total % 2 !== 0) return false;
      const target = total / 2;
      const reachable: boolean[] = new Array(target + 1).fill(false);
      reachable[0] = true;
      for (const num of nums) {
        for (let sum = target; sum >= num; sum--) {
          if (reachable[sum - num]) reachable[sum] = true;
        }
      }
      return reachable[target];
    }

    console.log(canSplitEqual([1, 5, 11, 5]));
  solutionNotes: |
    - Masala subset sum'ga aylanadi: yig'indisi `total / 2` bo'lgan qism to'plam bormi. Yig'indi toq bo'lsa darhol `false`.
    - Holat: `reachable[s]` - hozirgacha ko'rilgan sonlardan qism to'plam tuzib yig'indini aynan s qilish mumkinmi. O'tish: son `num` uchun `reachable[s] ||= reachable[s - num]`. Asos: `reachable[0] = true`. Javob: `reachable[target]`.
    - Sikl s ni o'ngdan chapga yuritadi: shunda har bir son ko'pi bilan bir marta ishlatiladi (0/1). Chapdan o'ngga yursak bitta sondan bir necha marta olish mumkin bo'lib qoladi.
    - Vaqt O(n * target), xotira O(target). n = 200, har bir son <= 100 bo'lsa target <= 10000, ya'ni 2 * 10^6 amal.
  checklist:
    - "Toq yig'indida false qaytaradi"
    - "Juft yig'indi, lekin bo'lib bo'lmaydigan kirishda (masalan [1, 1, 4]) false qaytaradi"
    - "Bitta element va ikkita teng element to'g'ri ishlaydi"
    - "Tasodifiy kichik kirishlarda brute force bilan bir xil"
    - "n = 200, qiymatlar 100 gacha bo'lganda tez ishlaydi"
---

## Muammo

Kuryer mashinasi 10 kg gacha yuk ko'tara oladi. Bugun uchta buyurtma bor: birinchisi 6 kg va 30 ming so'm foyda keltiradi, ikkinchisi va uchinchisi 5 kg va 24 mingdan. Buyurtmani bo'lib bo'lmaydi: yo butun olinadi, yo olinmaydi. Qaysilarini olsak, foyda eng katta bo'ladi?

Bu 0/1 knapsack ("rukzak") masalasi: n ta buyum, har birining og'irligi `weight` va qiymati `value`, rukzak sig'imi W. Har bir buyumni ko'pi bilan bir marta (0 yoki 1) olamiz, olinganlar og'irligi yig'indisi W dan oshmasin, qiymat yig'indisi eng katta bo'lsin. Nomdagi "0/1" shu yerdan: har bir buyum uchun tanlov ikki xil.

Birinchi urinish: buyumlarni qiymat/og'irlik nisbati bo'yicha kamayish tartibida olamiz. Bu mantiqli ko'rinadi: "har kilogrammdan eng ko'p foyda". Ikkinchi urinish brute force: har bir buyum uchun olish yoki olmaslik, 2^n variant. Ikkalasini sinaymiz.

```ts run
type Item = { weight: number; value: number };

let calls = 0;
// Brute force: har bir buyum uchun "olamiz / olmaymiz"
function knapBrute(items: Item[], capacity: number, i = 0): number {
  calls++;
  if (i === items.length) return 0;
  let best = knapBrute(items, capacity, i + 1);
  if (items[i].weight <= capacity) {
    best = Math.max(best, items[i].value + knapBrute(items, capacity - items[i].weight, i + 1));
  }
  return best;
}

// Greedy: qiymat / og'irlik nisbati bo'yicha kamayish tartibida olamiz
function knapGreedy(items: Item[], capacity: number): number {
  const order = [...items].sort((a, b) => b.value / b.weight - a.value / a.weight);
  let left = capacity;
  let total = 0;
  for (const item of order) {
    if (item.weight <= left) {
      left -= item.weight;
      total += item.value;
    }
  }
  return total;
}

const items: Item[] = [
  { weight: 6, value: 30 },
  { weight: 5, value: 24 },
  { weight: 5, value: 24 },
];
console.log("greedy:", knapGreedy(items, 10), "brute:", knapBrute(items, 10), "chaqiruvlar:", calls);

// n buyum uchun brute force chaqiruvlari soni (hammasi sig'adigan holat)
for (const n of [10, 20]) {
  calls = 0;
  const many: Item[] = [];
  for (let i = 0; i < n; i++) many.push({ weight: 1, value: 1 + (i % 3) });
  knapBrute(many, n);
  console.log(`n=${n} chaqiruvlar=${calls}`);
}
```

```text
greedy: 30 brute: 48 chaqiruvlar: 11
n=10 chaqiruvlar=2047
n=20 chaqiruvlar=2097151
```

Greedy 30 topdi, to'g'ri javob 48. Nisbatlar 5, 4.8, 4.8: greedy birinchisini oladi va qolgan 4 kg ga ikkita 5 kg li buyum sig'maydi. Brute force to'g'ri, lekin chaqiruvlar soni har bir buyumda ikki baravar o'sadi: n = 10 da 2047, n = 20 da 2 097 151, n = 40 da esa trilliondan oshadi. Brute force daraxtida bir xil kichik masalalar takrorlanadi: "qolgan buyumlar i..n, qolgan sig'im c" bir xil juftlikka turli yo'llar bilan kelish mumkin. Bu DP uchun belgi (66-dars).

## Asosiy g'oya

### Holat: buyumlar soni va qolgan sig'im

Brute force rekursiyasining parametrlari (i, capacity). Nimani kelajak uchun bilish kerak? Qaysi buyumlarni ko'rib chiqib bo'lganimiz (i) va rukzakda qancha joy qolgani. Qaysi aniq buyumlarni olganimiz emas (68-darsdagi "kelajak faqat holatga bog'liq" qoidasi). Demak holat (i, w).

Oldinga emas, orqaga qarab beshta qismni yozamiz:

1. **State:** `dp[i][w]` - birinchi i ta buyumdan tanlab, sig'imi w bo'lgan rukzakka (og'irlik yig'indisi ko'pi bilan w) joylash mumkin bo'lgan eng katta qiymat.
2. **O'tish:** i-buyumni (og'irligi `weight`, qiymati `value`) ko'ramiz:
   - olmaymiz: `dp[i-1][w]`.
   - olamiz (agar `weight <= w`): `dp[i-1][w - weight] + value`.
   - `dp[i][w] = max(olmaymiz, olamiz)`.
3. **Asos:** `dp[0][w] = 0` (buyum yo'q, qiymat yo'q).
4. **Tartib:** i o'sish tartibida (har qator oldingisiga tayanadi); ichidagi w tartibi muhim emas.
5. **Javob:** `dp[n][W]`.

"Olamiz" shoxida `dp[i-1]` qatoriga murojaat qilamiz, `dp[i]` ga emas: i-buyum allaqachon olinib bo'lgani hisobga olinadi va u yana olinmaydi. Qolgan sig'im `w - weight` esa i-buyum uchun joy ajratilganini bildiradi.

```mermaid
flowchart LR
  A["dp[i-1][w]"] -->|"i-buyumni olmaymiz"| C["dp[i][w]"]
  B["dp[i-1][w - weight]"] -->|"+ value: olamiz"| C
```

### Qo'lda jadval

Buyumlar (og'irlik, qiymat): 1-buyum (2, 12), 2-buyum (1, 10), 3-buyum (3, 20), 4-buyum (2, 15). Sig'im W = 5. Jadval (qator i - buyumlar soni, ustun w - sig'im):

| i | w = 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1 (2, 12) | 0 | 0 | 12 | 12 | 12 | 12 |
| 2 (1, 10) | 0 | 10 | 12 | 22 | 22 | 22 |
| 3 (3, 20) | 0 | 10 | 12 | 22 | 30 | 32 |
| 4 (2, 15) | 0 | 10 | 15 | 25 | 30 | 37 |

Bir nechta katakni qo'lda hisoblaymiz:

- `dp[1][2]`: 1-buyum (2, 12). Olmaymiz: `dp[0][2] = 0`. Olamiz: `dp[0][0] + 12 = 12`. Maksimum 12. `dp[1][1]`: og'irlik 2 > 1, sig'maydi, `dp[0][1] = 0`.
- `dp[2][3]`: 2-buyum (1, 10). Olmaymiz: `dp[1][3] = 12`. Olamiz: `dp[1][2] + 10 = 22`. Maksimum 22 (ikkala buyum, jami og'irlik 3).
- `dp[3][4]`: 3-buyum (3, 20). Olmaymiz: `dp[2][4] = 22`. Olamiz: `dp[2][1] + 20 = 30`. Maksimum 30 (2- va 3-buyum, og'irlik 4).
- `dp[4][5]`: 4-buyum (2, 15). Olmaymiz: `dp[3][5] = 32`. Olamiz: `dp[3][3] + 15 = 37`. Maksimum 37.

Javob 37: 2-buyum (1, 10), 1-buyum (2, 12) va 4-buyum (2, 15) (jami og'irlik 5). Qaysi buyumlar olinganini jadvaldan orqaga qarab tiklash 78-darsda.

```ts run
type Item = { weight: number; value: number };

function knapTable(items: Item[], capacity: number): number[][] {
  const dp: number[][] = [];
  dp.push(new Array(capacity + 1).fill(0));
  for (let i = 1; i <= items.length; i++) {
    const { weight, value } = items[i - 1];
    const row: number[] = [];
    for (let w = 0; w <= capacity; w++) {
      let best = dp[i - 1][w];
      if (weight <= w) best = Math.max(best, dp[i - 1][w - weight] + value);
      row.push(best);
    }
    dp.push(row);
  }
  return dp;
}

const items: Item[] = [
  { weight: 2, value: 12 },
  { weight: 1, value: 10 },
  { weight: 3, value: 20 },
  { weight: 2, value: 15 },
];
const dp = knapTable(items, 5);
for (let i = 0; i < dp.length; i++) console.log(`i=${i} ${dp[i].join(" ")}`);
console.log("javob:", dp[items.length][5]);
```

```text
i=0 0 0 0 0 0 0
i=1 0 0 12 12 12 12
i=2 0 10 12 22 22 22
i=3 0 10 12 22 30 32
i=4 0 10 15 25 30 37
javob: 37
```

Chiqish qo'lda to'ldirgan jadvalimizga aynan mos. Vaqt: (n + 1) * (W + 1) holat, har birida O(1) o'tish: O(n * W). Xotira ham O(n * W).

### Nega bu to'g'ri

Optimal yechimning tuzilishi: i-buyumni oladigan yoki olmaydigan yechimlarning ikki klassi bor va ular barcha mumkin yechimlarni qamraydi. Birinchi klassda optimal yechim uchun qolgan buyumlardan birinchi i - 1 tasi bilan sig'im w ni to'ldirish optimal bo'lishi shart: aks holda i-buyumni olgan holda qolgan qismni yaxshilab umumiy yechimni yaxshilash mumkin bo'lardi (kesib-yopishtirish argumenti). Bu optimal tuzilma sharti (66-dars). Ikkinchi klassda ham xuddi shunday.

## Chuqurroq: 1D qisqartirish, yo'nalish va variantlar

### Bitta massivga qisqartirish

`dp[i]` qatori faqat `dp[i-1]` ga tayanadi, shuning uchun hamma qatorlarni saqlash shart emas: bitta massiv `dp[w]` yetadi va har buyum uchun uni joyida yangilaymiz. Xotira O(W). Lekin yo'nalish muhim:

```text
for (const item of items)
  for (w = W; w >= item.weight; w--)      // o'ngdan chapga
    dp[w] = max(dp[w], dp[w - item.weight] + item.value)
```

`dp[w - weight]` hali i - 1 qatorning qiymatida bo'lishi kerak. O'ngdan chapga yursak, `w - weight < w` katagi hali yangilanmagan. Chapdan o'ngga yursak, u allaqachon i-buyum qo'shilgan yangi qiymat bo'ladi va buyum bir necha marta ishlatiladi. Quyidagi kod ikkalasini solishtiradi:

```ts run
type Item = { weight: number; value: number };

// 1D versiya: sig'im bo'yicha o'ngdan chapga
function knap1d(items: Item[], capacity: number): number {
  const dp: number[] = new Array(capacity + 1).fill(0);
  for (const { weight, value } of items) {
    for (let w = capacity; w >= weight; w--) {
      dp[w] = Math.max(dp[w], dp[w - weight] + value);
    }
  }
  return dp[capacity];
}

// Xato versiya: chapdan o'ngga, buyum qayta ishlatiladi
function knap1dForward(items: Item[], capacity: number): number {
  const dp: number[] = new Array(capacity + 1).fill(0);
  for (const { weight, value } of items) {
    for (let w = weight; w <= capacity; w++) {
      dp[w] = Math.max(dp[w], dp[w - weight] + value);
    }
  }
  return dp[capacity];
}

const items: Item[] = [
  { weight: 2, value: 12 },
  { weight: 1, value: 10 },
  { weight: 3, value: 20 },
  { weight: 2, value: 15 },
];
console.log(knap1d(items, 5), knap1dForward(items, 5));
const single: Item[] = [{ weight: 3, value: 10 }];
console.log(knap1d(single, 9), knap1dForward(single, 9));
```

```text
37 50
10 30
```

Bitta (3, 10) buyum va sig'im 9 uchun to'g'ri javob 10, chapdan o'ngga yurgan versiya 30 beradi: buyum uch marta olingan. Chapdan o'ngga yo'nalishning o'zi yomon emas: u buyumlar cheksiz miqdorda bo'lgan masalaning to'g'ri yechimi. Uni 70-darsda ko'ramiz. Demak ikki masala orasidagi farq faqat bitta sikl yo'nalishida.

### Psevdopolinomial murakkablik

Vaqt O(n * W). Bu n va W qiymatiga polinomial, lekin W ning yozuv uzunligiga (log W bit) nisbatan eksponensial: W ga bitta bit qo'shsak, ish ikki baravar o'sadi. 3-darsdagi `isPrimeNaive` bilan bir xil holat: qiymat bo'yicha chiziqli, bitlar bo'yicha eksponensial. Shuning uchun W = 10^9 da DP yaramaydi: jadvalning o'zi sig'maydi.

0/1 knapsack umumiy holda NP-qiyin masala hisoblanadi: bitlar soniga polinomial algoritm ma'lum emas (P va NP muammosi ochiq). Psevdopolinomial DP buni inkor etmaydi: u W kichik bo'lganda ishlaydi. Amaliyotda W odatda 10^4-10^6 chegarasida bo'ladi.

### Variantlar

- **Subset sum.** Qiymat yo'q, faqat "sig'imni aniq to'ldirish mumkinmi": `reachable[s]` boolean. Mashq shu.
- **Aniq sig'im.** Rukzak to'liq to'lishi shart bo'lsa, `dp[0] = 0`, qolganlari `-Infinity` (hali yetib bo'lmaydi). "Ko'pi bilan w" ta'rifida esa hamma kataklar 0 bilan boshlanadi.
- **Usullar soni.** Qism to'plamlar sonini sanash: `ways[s] += ways[s - num]`, `ways[0] = 1`, sikl yo'nalishi bir xil.
- **Qiymat bo'yicha DP.** Qiymatlar kichik, og'irliklar katta bo'lsa, holatni almashtirish mumkin: `dp[v]` - qiymat v ni olish uchun kerak bo'lgan eng kichik og'irlik. Vaqt O(n * (qiymatlar yig'indisi)). Bu holat ta'rifini o'zgartirish qanday yordam berishiga (68-dars) yaxshi misol.
- **Ikkita cheklov.** Og'irlik va hajm bo'yicha ikkita sig'im bo'lsa, holat ikki sig'imli: `dp[w1][w2]`, vaqt O(n * W1 * W2).
- **Buyumlar bo'linadigan bo'lsa.** Kasr (fractional) knapsack greedy bilan yechiladi: nisbat bo'yicha saralab, oxirgisini bo'lib olamiz (79-dars). Bu 0/1 variantdan jiddiy farq: butunlik sharti greedy'ni buzadi.

### Tanlov tartibi: jadvalni to'ldirish

Qatorlar tartibi (buyumlar) natijaga ta'sir qilmaydi: buyumlarni aralashtirsak ham javob o'zgarmaydi, chunki hamma kombinatsiya ko'rib chiqiladi.  Faqat oraliq qatorlar o'zgaradi, `dp[n][W]` esa bir xil qoladi.

## Misol: massivni teng ikki qismga bo'lish

Subset sum'ning klassik qo'llanilishi: `nums` ni ikki qismga bo'lish, yig'indilari teng. Jami yig'indi total bo'lsa, bitta qismning yig'indisi total / 2 bo'lishi kerak. Demak: yig'indisi total / 2 bo'lgan qism to'plam bormi? Total toq bo'lsa darhol yo'q. Aks holda knapsack'ning boolean variantini ishlatamiz: buyum og'irligi `num`, qiymat yo'q, `reachable[s]` - yig'indi s ni hosil qilish mumkinmi.

Mini misol: `[1, 5, 11, 5]`. Total 22, target 11. `reachable` jadvali (0..11), har bir son qo'shilgach:

| son | reachable true bo'lgan yig'indilar |
|---|---|
| boshlang'ich | 0 |
| 1 | 0, 1 |
| 5 | 0, 1, 5, 6 |
| 11 | 0, 1, 5, 6, 11 |
| 5 | 0, 1, 5, 6, 10, 11 |

Target 11 reachable, javob true (11 yoki 1 + 5 + 5).

### Mashq: canSplitEqual

Starter faqat total juftligini tekshiradi: `[1, 1, 4]` kabi kirishda xato qiladi.

```ts run
function canSplitEqual(nums: number[]): boolean {
  // Hozircha faqat yig'indi juftligini tekshiradi
  let total = 0;
  for (const num of nums) total += num;
  return total % 2 === 0;
}

console.log(canSplitEqual([1, 5, 11, 5]));
```

```ts test
function makeRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state;
  };
}
function brute(nums: number[]): boolean {
  let total = 0;
  for (const num of nums) total += num;
  for (let mask = 0; mask < 1 << nums.length; mask++) {
    let sum = 0;
    for (let i = 0; i < nums.length; i++) if (mask & (1 << i)) sum += nums[i];
    if (sum * 2 === total) return true;
  }
  return false;
}
check("[1, 5, 11, 5]: true", () => canSplitEqual([1, 5, 11, 5]) === true);
check("toq yig'indi: false", () => canSplitEqual([1, 2, 3, 5]) === false);
check("juft yig'indi, lekin bo'lib bo'lmaydi: [1, 1, 4]", () => canSplitEqual([1, 1, 4]) === false);
check("bitta element: false", () => canSplitEqual([7]) === false);
check("ikkita teng element: true", () => canSplitEqual([6, 6]) === true);
check("400 ta tasodifiy kirish brute force bilan bir xil", () => {
  const rng = makeRng(5);
  for (let t = 0; t < 400; t++) {
    const n = 1 + (rng() % 11);
    const nums: number[] = [];
    for (let i = 0; i < n; i++) nums.push(1 + (rng() % 12));
    if (canSplitEqual(nums) !== brute(nums)) return false;
  }
  return true;
});
check("n = 200, hammasi 100: true", () => canSplitEqual(new Array(200).fill(100)) === true);
check("n = 200: 199 ta 100 va bitta 2 (yig'indi 19902): false", () => {
  const nums: number[] = new Array(199).fill(100);
  nums.push(2);
  return canSplitEqual(nums) === false;
});
```

Tahlil: `reachable[0] = true`, har bir `num` uchun s ni `target` dan `num` gacha kamayish tartibida yuritamiz: `reachable[s]` true bo'ladi, agar `reachable[s - num]` oldin true bo'lsa. Kamayish tartibi har bir sonni bir marta ishlatishni kafolatlaydi. Vaqt O(n * target), xotira O(target).

## Qachon qo'llamaslik kerak

- **W juda katta.** n * W jadvalga sig'masa (W ~ 10^9), DP yaramaydi. n kichik bo'lsa (n <= 40), qism to'plamlarni ikki yarmiga bo'lib alohida sanash kabi usullar bor; qiymatlar kichik bo'lsa, qiymat bo'yicha DP ishlaydi.
- **Buyumlar bo'linadigan bo'lsa.** Kasr knapsack greedy bilan O(n log n) da yechiladi, DP kerak emas (79-dars).
- **Qo'shimcha tuzilma bo'lsa.** Buyumlar orasida bog'liqlik (A ni olsang B ni ham ol), guruhlar yoki ko'p cheklovli holatlar holatni kengaytiradi va DP juda katta bo'lib ketadi. Bunday masalalar uchun integer programming yoki aniq heuristika kerak.
- **Real sonli og'irliklar.** Og'irlik kasr bo'lsa, `w` indeksi ishlamaydi: avval butun songa keltirish mumkin bo'lsa ishlating.
- **Kichik n.** n <= 20 bo'lsa va W katta bo'lsa, bitmask yoki brute force oddiyroq.

## Intervyuda

Knapsack naqshi ko'p masalaning ostida yotadi: "yig'indisi X bo'lgan qism to'plam bormi", "massivni ikkiga teng bo'lish", "qanday sonlar qo'shilib target ni beradi (har biri bir marta)", "belgilar +/- bilan target ga yetish usullari soni". Tanib olish belgisi: elementlar to'plami, har birini bir marta olamiz, qandaydir yig'indi yoki sig'imga yetish kerak, yig'indi chegarasi unchalik katta emas (10^4-10^6).

Tavsiya etiladigan tartib: brute force (2^n), takrorlanishni ko'rsatish (qolgan elementlar + qolgan yig'indi), 2D jadval, 1D ga qisqartirish va yo'nalishni asoslash.

Ko'p xatolar:

- Greedy (nisbat bo'yicha) ni 0/1 variantda qo'llash.
- 1D sikl yo'nalishini chalkashtirish (0/1 uchun o'ngdan chapga).
- Boshlang'ich qiymat: "ko'pi bilan" (hamma 0) bilan "aniq" (`-Infinity`) farqini unutish.
- Manfiy sonlar bo'lganda indeks chiqib ketishi: ular uchun siljitish yoki Map kerak.
- Vaqtni O(n * W) deb aytib, W ning chegarasini ko'rsatmaslik.

Masala nomlari: "Partition Equal Subset Sum", "Target Sum", "Last Stone Weight II", "Ones and Zeroes" (ikkita sig'im), "Subset Sum".

## Xulosa

- 0/1 knapsack: har bir buyum uchun "olamiz yoki olmaymiz", `dp[i][w] = max(dp[i-1][w], dp[i-1][w - weight] + value)`. Qiymat/og'irlik bo'yicha greedy bu variantda xato qiladi, DP esa to'g'ri.
- Holat (i, w): kelajak uchun qaysi buyumlar ko'rib chiqilgani va qolgan sig'im kerak, qaysi buyumlar olingani kerak emas. Javob `dp[n][W]`.
- Vaqt va xotira O(n * W), bitta massivga qisqartirib xotirani O(W) qilish mumkin. 1D da sig'im sikli o'ngdan chapga yuradi, aks holda buyum qayta ishlatiladi.
- O(n * W) psevdopolinomial: W qiymatiga chiziqli, bitlar soniga eksponensial. W = 10^9 da DP yaramaydi.
- Subset sum, teng ikki qismga bo'lish va usullar sonini sanash bir xil jadvalning variantlari: boolean yoki qo'shish bilan. Boshlang'ich qiymat "ko'pi bilan" va "aniq" ta'riflariga qarab o'zgaradi.
- Buyum bo'linadigan bo'lsa greedy yetadi (79-dars), bo'linmasa DP kerak.
