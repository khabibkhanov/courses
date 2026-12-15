---
n: 73
slug: grid-dp
title: "Grid DP"
summary: "Katakli maydonda DP: minimal yo'l narxi, yo'llar soni va to'siqlar, jadvalni qo'lda to'ldirish, to'ldirish tartibi va asos holatlar, yo'lni tiklash, teskari yo'nalishdagi holat (minimal boshlang'ich salomatlik), diagonal o'tishli eng katta kvadrat va nega harakat yo'nalishi sikl hosil qilsa DP ishlamaydi."
duration: 55
sources:
  - id: cph
    note: "Dynamic programming bobidagi grid yo'llari bo'limi: yo'l yig'indisini jadval bilan hisoblash va ikki qo'shnidan o'tish"
  - id: tih
    note: "Dynamic programming sahifasi: jadvalning faqat oxirgi qatorini saqlash mumkinligi va grid masalalari ro'yxati"
  - id: erickson
    note: "Dinamik dasturlash bobi: holatni aniq ta'riflash, rekurrensiyadan jadval to'ldirish tartibini chiqarish"
quiz:
  - q: "dp[i][j] = cost[i][j] + min(dp[i-1][j], dp[i][j-1]) formulasi bilan jadvalni qatorma-qator, chapdan o'ngga to'ldiramiz. Nega tartib to'g'ri?"
    options:
      - "Chunki min har doim kichik indeksli katakni tanlaydi"
      - "Chunki formula faqat yuqoridagi va chapdagi kataklarga tayanadi, ular (i, j) dan oldin hisoblangan bo'ladi"
      - "Chunki jadval kvadrat bo'lishi shart"
      - "Chunki qatorma-qator o'tish har doim ustunma-ustun o'tishdan tez"
    answer: 1
    explain: "Tartib bog'liqlikdan kelib chiqadi: dp[i][j] hisoblanayotganda uning kirishlari (yuqori va chap katak) tayyor bo'lishi kerak. Qatorma-qator va chapdan o'ngga yurishda bu shart bajariladi. Ustunma-ustun yurish ham to'g'ri bo'lardi, tezlik farqi esa faqat xotira joylashuvidan (cache) keladi, to'g'rilikdan emas."
  - q: "To'siqli gridda yo'llar sonini sanayapmiz. Boshlang'ich katak (0, 0) to'siq bo'lsa, javob nima va nega?"
    options:
      - "1, chunki robot allaqachon shu yerda turibdi"
      - "Dastur xato beradi, chunki jadval bo'sh"
      - "Hamma kataklar 1 bo'ladi"
      - "0: dp[0][0] to'siq bo'lgani uchun 0 bo'ladi va undan boshqa hech narsa yig'ilmaydi"
    answer: 3
    explain: "To'siqli katak uchun dp qiymati 0 (u orqali birorta yo'l o'tmaydi). Asos holat (dp[0][0] = 1) faqat katak bo'sh bo'lganda qo'yiladi. Agar to'siq tekshiruvidan oldin 1 yozib qo'ysak, to'siqning ustidan o'tadigan yo'llar sanalib ketadi: javob noto'g'ri chiqadi."
  - q: "Minimal boshlang'ich salomatlik masalasida (har katak salomatlikni o'zgartiradi, hech qachon 1 dan pastga tushmaslik kerak) nega jadvalni oxirgi katakdan boshlab to'ldiramiz?"
    options:
      - "Chunki teskari yo'nalish har doim tezroq"
      - "Chunki massiv indekslari oxiridan boshlanadi"
      - "Chunki oldinga yo'nalishda 'hozirgi salomatlik' va 'yo'ldagi eng past nuqta' ikki mezonni birga kuzatish kerak, teskarida esa bitta son (kerakli minimum) yetadi"
      - "Chunki oldinga DP manfiy sonlar bilan ishlamaydi"
    answer: 2
    explain: "Oldinga holatda dp[i][j] 'eng ko'p qolgan salomatlik' deb olinsa ham, 'eng kam kerakli boshlang'ich' deb olinsa ham, ikkinchi mezon yo'qoladi va ikki yo'ldan qaysi biri yaxshiligi aniq bo'lmaydi. need[i][j] 'shu katakka kirishdan oldin kamida qancha kerak' degan bitta son bo'lib, oxirgi katakdan boshlab to'g'ri tenglama beradi. Holatni to'g'ri tanlash tartibni ham belgilaydi."
  - q: "Eng katta kvadrat masalasida (faqat '1' lardan iborat) dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]) formulasidagi min nimani kafolatlaydi?"
    options:
      - "Uchta qo'shni kvadrat ham kamida dp[i][j] - 1 tomonli bo'lishini: faqat eng kichigi cheklovchi"
      - "Kvadrat har doim yuqoriga qarab o'sishini"
      - "Faqat diagonal katak hisobga olinishini"
      - "Natija maksimal bo'lishini, chunki min 0 bilan almashtiriladi"
    answer: 0
    explain: "(i, j) da tomoni k bo'lgan kvadrat tugashi uchun yuqoridagi, chapdagi va diagonaldagi kataklarda tomoni kamida k - 1 bo'lgan kvadratlar tugashi kerak. Bu uchtaning eng kichigi ruxsat etilgan eng katta k - 1 ni beradi, shuning uchun min olinadi va 1 qo'shiladi. max olsak, bo'sh katakli kvadratni ham sanab yuborardik."
  - q: "Robot o'ngga, pastga va yuqoriga yura oladi (yuqoriga ham). dp[i][j] = cost + min(chap, yuqori, pastki) bilan qatorma-qator to'ldirsak nima bo'ladi?"
    options:
      - "Hammasi to'g'ri ishlaydi, faqat jadval kattaroq bo'ladi"
      - "Pastki katak hali hisoblanmagan, chunki holatlar o'zaro bog'liq (sikl) bo'lib qoladi va tartib topilmaydi: bunda graf algoritmi (Dijkstra) kerak"
      - "Javob doim 0 chiqadi"
      - "Faqat to'siqlar bor gridda xato beradi"
    answer: 1
    explain: "DP tartibi uchun holatlar orasidagi bog'liqlik graf sikl bo'lmagan (DAG) bo'lishi kerak. Yuqoriga yurish mumkin bo'lsa, (i, j) va (i-1, j) bir-biriga bog'liq bo'lib qoladi: qaysi birini avval hisoblash noma'lum. Bunday masala eng qisqa yo'l sifatida hal qilinadi (58-dars, grid ustida 55-dars)."
  - q: "n x n gridda min yo'l narxini hisoblashda faqat oxirgi qatorni saqlasak, vaqt va qo'shimcha xotira qanday bo'ladi?"
    options:
      - "Vaqt O(n), xotira O(n)"
      - "Vaqt O(n^2), xotira O(n^2)"
      - "Vaqt O(n^3), xotira O(1)"
      - "Vaqt O(n^2), xotira O(n)"
    answer: 3
    explain: "Har bir katak bir marta hisoblanadi: n^2 ta holat, har birida O(1) o'tish, demak O(n^2) vaqt. dp[i][j] faqat (i-1) va i qatorlarga tayanadi, shuning uchun bitta qator massivi yetadi: O(n) xotira. Faqat narx kerak bo'lsa shu yetadi, yo'lning o'zi kerak bo'lsa butun jadval yoki qarorlar saqlanishi kerak (78-dars)."
task:
  title: "Minimal yo'l narxi: to'siqli grid"
  prompt: |
    Omborda m x n katakli maydon bor. Robot yuqori chap katakdan (0, 0) pastki o'ng katakka (m-1, n-1) boradi va har qadamda faqat o'ngga yoki pastga yura oladi. `grid[i][j] >= 0` - katakdan o'tish narxi (boshlang'ich va oxirgi katak narxlari ham hisoblanadi). `grid[i][j] === -1` - to'siq, u katakka kirib bo'lmaydi.

    `minPathCost(grid)` funksiyasini yozing: yo'lning minimal narxini qaytarsin, yo'l bo'lmasa `-1` qaytarsin.

    Cheklovlar: 1 <= m, n <= 1000, narxlar 0 dan 1000 gacha.

    Misollar:
    - `minPathCost([[1,3,1,2],[1,5,1,9],[4,2,1,3]])` -> `10` (yo'l: 1, 3, 1, 1, 1, 3)
    - `minPathCost([[1,-1],[-1,1]])` -> `-1`
    - `minPathCost([[7]])` -> `7`
  lang: ts
  starter: |
    function minPathCost(grid: number[][]): number {
      // Hozir: har qadamda arzonroq qo'shniga yuradi (greedy). Bu noto'g'ri.
      const m = grid.length;
      const n = grid[0].length;
      let i = 0;
      let j = 0;
      let total = grid[0][0];
      while (i < m - 1 || j < n - 1) {
        const down = i + 1 < m ? grid[i + 1][j] : Infinity;
        const right = j + 1 < n ? grid[i][j + 1] : Infinity;
        if (down <= right) {
          i++;
          total += down;
        } else {
          j++;
          total += right;
        }
      }
      return total;
    }

    console.log(minPathCost([[1, 3, 1, 2], [1, 5, 1, 9], [4, 2, 1, 3]]));
  solution: |
    function minPathCost(grid: number[][]): number {
      const m = grid.length;
      const n = grid[0].length;
      // dp[j]: joriy qatorda j-katakkacha minimal narx (Infinity: yetib bo'lmaydi)
      const dp = new Array<number>(n).fill(Infinity);
      for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
          if (grid[i][j] < 0) {
            dp[j] = Infinity;
            continue;
          }
          let best: number;
          if (i === 0 && j === 0) best = 0;
          else best = Math.min(dp[j], j > 0 ? dp[j - 1] : Infinity);
          dp[j] = best + grid[i][j];
        }
      }
      return dp[n - 1] === Infinity ? -1 : dp[n - 1];
    }

    console.log(minPathCost([[1, 3, 1, 2], [1, 5, 1, 9], [4, 2, 1, 3]]));
  solutionNotes: |
    - Holat: `dp[i][j]` - (0, 0) dan (i, j) gacha minimal narx. O'tish: `grid[i][j] + min(yuqori, chap)`, to'siq bo'lsa `Infinity`. Asos: boshlang'ich katak o'z narxiga teng.
    - Tartib: qatorma-qator, chapdan o'ngga. Faqat oldingi qator kerak bo'lgani uchun bitta `dp` massivi yetadi: eski `dp[j]` yuqoridagi katak, `dp[j - 1]` esa joriy qatordagi chap katak.
    - Vaqt O(m * n), xotira O(n). 1000 x 1000 grid uchun bir necha million amal.
    - Nozik joylar: boshlang'ich yoki oxirgi katak to'siq bo'lsa javob -1 (Infinity shuni o'zi beradi); to'siq katakda `dp[j]` ni aniq Infinity qilish shart, aks holda oldingi qatorning qiymati qolib ketadi.
    - Greedy (arzon qo'shniga yurish) ishlamaydi: hozir arzon qadam keyin qimmat qatorga olib kelishi mumkin.
  checklist:
    - "Misoldagi 3 x 4 gridda 10 qaytadi"
    - "Boshlang'ich yoki oxirgi katak to'siq bo'lsa -1 qaytadi"
    - "To'siqlar yo'lni butunlay yopsa -1 qaytadi"
    - "1 x 1 va bitta qatorli gridlar to'g'ri ishlaydi"
    - "1000 x 1000 gridda tez ishlaydi (O(m * n))"
---

## Muammo

Omborda robot yuqori chap burchakdan pastki o'ng burchakka borishi kerak. Maydon m x n katakka bo'lingan, har bir katakdan o'tish uchun ma'lum narx (vaqt, yoqilg'i, jarima) to'lanadi. Robot faqat o'ngga yoki pastga yura oladi. Savol: eng arzon yo'l qancha turadi? Yana bir variant: yo'llar nechta? Va yana: ba'zi kataklar to'siq bo'lsa-chi?

Sodda yechim: barcha yo'llarni sanab chiqish. Har bir katakda ikki tanlov bor (o'ngga yoki pastga), jami yo'llar soni C(m + n - 2, m - 1) ga teng: (m - 1) ta "pastga" va (n - 1) ta "o'ngga" qadamni tartiblash usullari. 17 x 17 gridda bu 601 080 390 ta yo'l. Quyidagi kod rekursiv hisoblashning narxini, shu bilan birga jadval usulini ko'rsatadi.

```ts run
// Sodda rekursiya: har bir yo'lni alohida sanaydi
function countNaive(m: number, n: number): { paths: number; calls: number } {
  let calls = 0;
  function go(i: number, j: number): number {
    calls++;
    if (i === m - 1 && j === n - 1) return 1;
    let total = 0;
    if (i + 1 < m) total += go(i + 1, j);
    if (j + 1 < n) total += go(i, j + 1);
    return total;
  }
  const paths = go(0, 0);
  return { paths, calls };
}

// Jadval: har bir katak bir marta hisoblanadi
function countTable(m: number, n: number): { paths: number; cells: number } {
  const dp: number[][] = [];
  for (let i = 0; i < m; i++) {
    dp.push(new Array<number>(n).fill(1));
    for (let j = 1; i > 0 && j < n; j++) dp[i][j] = dp[i - 1][j] + dp[i][j - 1];
  }
  return { paths: dp[m - 1][n - 1], cells: m * n };
}

for (const size of [4, 8, 12, 14]) {
  const a = countNaive(size, size);
  const b = countTable(size, size);
  console.log(`${size}x${size}: yo'llar=${a.paths} rekursiya chaqiruvlari=${a.calls} jadval katakchalari=${b.cells} (yo'llar=${b.paths})`);
}
```

```text
4x4: yo'llar=20 rekursiya chaqiruvlari=69 jadval katakchalari=16 (yo'llar=20)
8x8: yo'llar=3432 rekursiya chaqiruvlari=12869 jadval katakchalari=64 (yo'llar=3432)
12x12: yo'llar=705432 rekursiya chaqiruvlari=2704155 jadval katakchalari=144 (yo'llar=705432)
14x14: yo'llar=10400600 rekursiya chaqiruvlari=40116599 jadval katakchalari=196 (yo'llar=10400600)
```

Rekursiya 14 x 14 gridda 40 million marta chaqirildi, jadval esa atigi 196 ta katakni ko'rdi. Farq shundan: rekursiya bir xil katakka turli yo'llar bilan qayta-qayta keladi va u yerdan keyingi hisobni har safar boshidan bajaradi. Jadval esa har bir katakning javobini bir marta hisoblaydi. Bu darsda shu g'oyani gridning o'ziga xos tuzilishida ishlatamiz. DP'ning umumiy g'oyasi (memoization va tabulation) 66-darsda, holatni loyihalash 68-darsda ko'rilgan.

## Asosiy g'oya

Kuzatish: (i, j) katakka faqat ikki joydan kelish mumkin: yuqoridagi (i-1, j) dan yoki chapdagi (i, j-1) dan. Demak (0, 0) dan (i, j) gacha eng arzon yo'l shu ikki katakdan biridan o'tadi. Qaysi biridan? Ikkalasining eng arzon yo'lini bilsak, kichigini tanlaymiz. Katakka kirishdan oldingi yo'lning shakli keyingi narxga ta'sir qilmaydi: faqat yo'lning yig'indisi muhim. Shu sababli qaror "optimal substruktura" xossasiga ega: optimal yo'lning prefiksi ham o'z katagigacha optimal.

DP'ni besh qismda aniq yozamiz (har bir DP masalasida shu besh savolga javob bering):

- **Holat ma'nosi.** `dp[i][j]` - (0, 0) dan (i, j) gacha bo'lgan yo'llarning eng kichik narxi (katakning o'z narxi qo'shilgan).
- **O'tish.** `dp[i][j] = cost[i][j] + min(dp[i-1][j], dp[i][j-1])`.
- **Asos holat.** `dp[0][0] = cost[0][0]`. Birinchi qator va birinchi ustunda faqat bitta qo'shni bor: yo'q qo'shni `Infinity` deb olinadi.
- **To'ldirish tartibi.** Qatorma-qator, har qatorda chapdan o'ngga. Bu tartibda (i-1, j) va (i, j-1) kataklari (i, j) dan oldin tayyor bo'ladi.
- **Javob qayerda.** `dp[m-1][n-1]`.

Kichik gridda jadvalni qo'lda to'ldiramiz. Narxlar:

| | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| **0** | 1 | 3 | 1 | 2 |
| **1** | 1 | 5 | 1 | 9 |
| **2** | 4 | 2 | 1 | 3 |

Birinchi qator: faqat chapdan kelinadi, shuning uchun yig'indi: 1, 1+3 = 4, 4+1 = 5, 5+2 = 7. Birinchi ustun: 1, 1+1 = 2, 2+4 = 6. Ichki kataklar: (1, 1) uchun yuqori 4, chap 2, min 2, narx 5, jami 7. (1, 2): yuqori 5, chap 7, min 5, narx 1, jami 6. (1, 3): yuqori 7, chap 6, min 6, narx 9, jami 15. (2, 1): yuqori 7, chap 6, min 6, narx 2, jami 8. (2, 2): yuqori 6, chap 8, min 6, narx 1, jami 7. (2, 3): yuqori 15, chap 7, min 7, narx 3, jami 10.

| dp | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| **0** | 1 | 4 | 5 | 7 |
| **1** | 2 | 7 | 6 | 15 |
| **2** | 6 | 8 | 7 | **10** |

Javob 10. Quyidagi kod xuddi shu jadvalni quradi, yo'lni oxiridan boshiga qarab tiklaydi (har katakda qaysi qo'shni kichik bo'lsa, o'sha tomon) va to'siqli gridda yo'llar sonini sanaydi.

```ts run
function minPathTable(cost: number[][]): number[][] {
  const m = cost.length;
  const n = cost[0].length;
  const dp: number[][] = [];
  for (let i = 0; i < m; i++) {
    dp.push(new Array<number>(n).fill(0));
    for (let j = 0; j < n; j++) {
      if (i === 0 && j === 0) dp[i][j] = cost[i][j];
      else {
        const up = i > 0 ? dp[i - 1][j] : Infinity;
        const left = j > 0 ? dp[i][j - 1] : Infinity;
        dp[i][j] = cost[i][j] + Math.min(up, left);
      }
    }
  }
  return dp;
}

const cost = [
  [1, 3, 1, 2],
  [1, 5, 1, 9],
  [4, 2, 1, 3],
];
const table = minPathTable(cost);
for (const row of table) console.log(row.join(" "));
console.log("javob:", table[2][3]);

// Yo'lni tiklash: oxiridan boshiga qarab, kichik qo'shni tomonga
function pathCells(dp: number[][]): string {
  let i = dp.length - 1;
  let j = dp[0].length - 1;
  const cells: string[] = [`(${i},${j})`];
  while (i > 0 || j > 0) {
    const up = i > 0 ? dp[i - 1][j] : Infinity;
    const left = j > 0 ? dp[i][j - 1] : Infinity;
    if (up <= left) i--;
    else j--;
    cells.push(`(${i},${j})`);
  }
  return cells.reverse().join(" ");
}
console.log(pathCells(table));

// Yo'llar soni: to'siqli katak (true) uchun 0
function countPaths(blocked: boolean[][]): number[][] {
  const m = blocked.length;
  const n = blocked[0].length;
  const dp: number[][] = [];
  for (let i = 0; i < m; i++) {
    dp.push(new Array<number>(n).fill(0));
    for (let j = 0; j < n; j++) {
      if (blocked[i][j]) continue;
      if (i === 0 && j === 0) dp[i][j] = 1;
      else dp[i][j] = (i > 0 ? dp[i - 1][j] : 0) + (j > 0 ? dp[i][j - 1] : 0);
    }
  }
  return dp;
}
const f = false;
const t = true;
const ways = countPaths([
  [f, f, f, f],
  [f, t, f, f],
  [f, f, f, f],
]);
for (const row of ways) console.log(row.join(" "));
```

```text
1 4 5 7
2 7 6 15
6 8 7 10
javob: 10
(0,0) (0,1) (0,2) (1,2) (2,2) (2,3)
1 1 1 1
1 0 1 2
1 1 2 4
```

Qo'lda hisoblangan jadval kod chiqishi bilan mos. Tiklangan yo'l 1 + 3 + 1 + 1 + 1 + 3 = 10 narxli. To'siqli jadvalda to'siq katagi 0 beradi, qolganlari yuqori va chap yig'indisi: (1, 2) da yuqori 1 + chap 0 = 1, (1, 3) da yuqori 1 + chap 1 = 2, oxirgi katakda yuqori 2 + chap 2 = 4.

### Murakkablik

Holatlar m * n ta, har birining o'tishi ikki qo'shnini ko'rish, ya'ni O(1). Jami O(m * n) vaqt va jadval uchun O(m * n) xotira. Rekursiya esa 40 million chaqiruv qildi. Qiyoslash: n = 1000 gridda jadval million katakni ko'radi, rekursiya esa C(1998, 999) ta yo'lni sanashga urinardi: bu son yuzlab xonali, amalda tugamaydi.

## Chuqurroq: asos holatlar, to'siqlar, teskari yo'nalish va diagonal o'tish

### Chegara va to'siq holatlari

Eng ko'p xatolar chegarada. Birinchi qator va ustunda bitta qo'shni bor, shuning uchun `dp[i-1][j]` yoki `dp[i][j-1]` indeksi massivdan tashqariga chiqadi. Ikki yechim bor. Birinchisi: har safar `i > 0` va `j > 0` tekshiruvi, yo'q qo'shni uchun `Infinity` (minimum) yoki `0` (yig'indi). Ikkinchisi: jadvalga qo'shimcha chegara qator va ustun qo'yish, ularni neytral qiymat bilan to'ldirish. Minimum uchun neytral qiymat `Infinity`, yo'llar soni uchun `0`.

To'siq ham xuddi shunday: minimum DP'da to'siq katak `Infinity` bo'ladi (u orqali yo'l yo'q), sanash DP'sida 0. Ikkita holatga e'tibor bering. Boshlang'ich katak to'siq bo'lsa, asos holatni (`dp[0][0] = 1`) to'siq tekshiruvidan keyin qo'yish kerak, aks holda javob noto'g'ri 1 chiqadi. Oxirgi katak to'siq bo'lsa, javob 0 yoki "yo'q" bo'ladi va uni aniq qaytarish kerak, chunki `Infinity` qiymatini foydalanuvchiga uzatmaslik kerak. Katta yo'llar sonida natija odatda modul (masalan, 10^9 + 7) bo'yicha so'raladi, chunki 17 x 17 da allaqachon 600 million, 30 x 30 da esa 2^53 dan katta (JavaScript'da aniq sonlar chegarasi).

### To'ldirish tartibi nimadan kelib chiqadi

Tartib o'zboshimchalik emas, bog'liqlikdan chiqadi. Holatlarni tugun, "dp[i][j] ga dp[i-1][j] kerak" degan bog'liqlikni yoy deb olsak, graf hosil bo'ladi. Tartib to'g'ri bo'lishi uchun bu graf sikl bo'lmagan (DAG) bo'lishi kerak va biz tugunlarni topologik tartibda (56-dars) ko'rishimiz kerak. O'ngga va pastga yurish bilan har qadamda i + j ortadi, shuning uchun sikl bo'lishi mumkin emas. Qatorma-qator tartib topologik tartib bo'ladi. Diagonal bo'yicha (i + j o'sish tartibida) yurish ham to'g'ri.

Robotga yuqoriga yoki chapga yurishga ruxsat bersak, holatlar sikl hosil qiladi: (i, j) dan (i-1, j) ga va qaytib kelish mumkin. Endi hech bir katak "oldin hisoblanadi" deb bo'lmaydi. Bu eng qisqa yo'l masalasi: Dijkstra (58-dars), vaznsiz holatda BFS (55-dars). Bu farq muhim: gridda "faqat o'ngga va pastga" cheklovi DP'ni ishlatish imkonini beradi.

### Teskari yo'nalishdagi holat

Quyidagi masala holatni to'g'ri tanlash nega muhimligini ko'rsatadi. Har bir katak salomatlikni o'zgartiradi (musbat qiymat qo'shadi, manfiy qiymat kamaytiradi). Salomatlik hech qachon 1 dan pastga tushmasligi kerak. Yuqori chapdan pastki o'ngga o'ngga va pastga yurib, kerak bo'lgan minimal boshlang'ich salomatlikni toping.

Oldinga DP bilan urinsak, `dp[i][j]` ni qanday belgilaymiz? "Eng ko'p qolgan salomatlik" desak, kam boshlang'ich bilan ko'p qolgan yo'l topilmaydi, chunki boshlang'ich qiymat noma'lum. "Eng kam boshlang'ich" desak, yo'l davomidagi eng past nuqta yo'qoladi: ikki yo'l bir xil boshlang'ich talab qilsa ham, birining oxirida ko'proq salomatlik qolgan bo'lishi mumkin va u keyingi qadamlarda foydali. Oldinga yo'nalishda ikki mezon (hozirgi qiymat va yo'ldagi minimum) bir-biriga aralashib ketadi.

Teskari qarasak, savol sodda bo'ladi: `need[i][j]` - (i, j) katakka kirishdan oldin kamida qancha salomatlik kerak, shunda oxirgi katakkacha yetib borish mumkin. Oxirgi katakdan keyin hech narsa yo'q, shuning uchun kerakli "keyingi" qiymat 1. Boshqa kataklarda keyingi qadamning eng yengilini olamiz: `need[i][j] = max(1, min(need[i+1][j], need[i][j+1]) - delta[i][j])`. `max(1, ...)` salomatlik hech qachon 1 dan pastga tushmasligini ta'minlaydi. Bu yerda tartib oxirdan boshlanadi, chunki endi (i, j) kataklari (i+1, j) va (i, j+1) ga tayanadi.

### Diagonal o'tish: eng katta kvadrat

Faqat "0" va "1" dan iborat gridda faqat 1'lardan iborat eng katta kvadratni topamiz. `dp[i][j]` - (i, j) katak pastki o'ng burchak bo'lgan, faqat 1'lardan iborat eng katta kvadratning tomoni. Agar katak 0 bo'lsa, `dp[i][j] = 0`. Aks holda kvadratni kengaytirish uchun yuqoridagi, chapdagi va yuqori-chapdagi kataklarda kamida k - 1 tomonli kvadratlar tugashi kerak. Eng kichigi ruxsat etilgan eng katta k - 1 ni beradi: `dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])`. Bu yerda uchta bog'liqlik bor, tartib esa baribir qatorma-qator. Quyidagi kod ikkala masalani hal qiladi (kvadrat uchun faqat ikki qator xotirada).

```ts run
function minInitialHealth(delta: number[][]): { need: number[][]; answer: number } {
  const m = delta.length;
  const n = delta[0].length;
  const need: number[][] = [];
  for (let i = 0; i < m; i++) need.push(new Array<number>(n).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      let next: number;
      if (i === m - 1 && j === n - 1) next = 1;
      else {
        const down = i + 1 < m ? need[i + 1][j] : Infinity;
        const right = j + 1 < n ? need[i][j + 1] : Infinity;
        next = Math.min(down, right);
      }
      need[i][j] = Math.max(1, next - delta[i][j]);
    }
  }
  return { need, answer: need[0][0] };
}

const delta = [
  [-3, 2, -4],
  [1, -6, 5],
  [-2, 3, -1],
];
const res = minInitialHealth(delta);
for (const row of res.need) console.log(row.join(" "));
console.log("boshlang'ich salomatlik:", res.answer);

function largestSquare(bits: string[]): number {
  const m = bits.length;
  const n = bits[0].length;
  let best = 0;
  let prev = new Array<number>(n + 1).fill(0);
  for (let i = 0; i < m; i++) {
    const cur = new Array<number>(n + 1).fill(0);
    for (let j = 1; j <= n; j++) {
      if (bits[i][j - 1] === "1") {
        cur[j] = 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]);
        if (cur[j] > best) best = cur[j];
      }
    }
    prev = cur;
  }
  return best;
}
console.log("eng katta kvadrat tomoni:", largestSquare(["10110", "10111", "11111", "10010"]));
```

```text
5 3 5
2 7 1
3 1 2
boshlang'ich salomatlik: 5
eng katta kvadrat tomoni: 2
```

Salomatlik jadvalini tekshiramiz. Oxirgi katak: delta -1, keyingi talab 1, demak max(1, 1 + 1) = 2. Uning chapidagi (2, 1): delta 3, keyingi 2, max(1, 2 - 3) = 1. (1, 2): delta 5, keyingi 2, 1. (1, 1): delta -6, keyingi min(1, 1) = 1, demak 1 + 6 = 7. Yuqori chapda (0, 0): delta -3, keyingi min(need[1][0] = 2, need[0][1] = 3) = 2, demak 2 + 3 = 5. Javob 5. Kvadrat kodida jadvalning bir ustuni (`n + 1`) qo'shimcha: `j = 0` chap chegara uchun 0, yuqori chegara uchun esa boshlang'ich `prev` ning 0 qiymatlari xizmat qiladi. Bu chegara qator usulining kichik namunasi.

### Xotirani qisqartirish

Min yo'l jadvalida dp[i][j] faqat yuqori qator va joriy qatorga tayanadi. Shuning uchun faqat bitta qator massivi yetadi: `dp[j]` yangilanishdan oldin yuqoridagi katakning qiymatini saqlaydi, `dp[j-1]` esa allaqachon yangilangan chap katak. Vaqt o'zgarmaydi, xotira O(m * n) dan O(n) ga tushadi. Bu usul va uning bahosi (yo'lni tiklab bo'lmasligi) 78-darsda to'liq ko'riladi; mashqda shu usuldan foydalanamiz.

## Misol: to'siqli gridda minimal yo'l narxi

Ombor maydonida ba'zi kataklar band (to'siq), narxlar esa har xil. Robot o'ngga yoki pastga yurib, eng arzon yo'lni topishi kerak. To'siq `-1` bilan belgilanadi. Asosiy farqlar: to'siq katakning `dp` qiymati `Infinity`, boshlang'ich yoki oxirgi katak to'siq bo'lsa javob -1, yo'l umuman bo'lmasa ham -1.

### Mashq: to'siqli grid

Starter greedy usulda ishlaydi: har qadamda arzon qo'shniga yuradi. U misol gridda 12 beradi (to'g'ri javob 10), chunki hozirgi arzon qadam keyin qimmat qatorga olib keladi. Siz DP bilan to'g'rilang.

```ts run
function minPathCost(grid: number[][]): number {
  // Hozir: har qadamda arzonroq qo'shniga yuradi (greedy). Bu noto'g'ri.
  const m = grid.length;
  const n = grid[0].length;
  let i = 0;
  let j = 0;
  let total = grid[0][0];
  while (i < m - 1 || j < n - 1) {
    const down = i + 1 < m ? grid[i + 1][j] : Infinity;
    const right = j + 1 < n ? grid[i][j + 1] : Infinity;
    if (down <= right) {
      i++;
      total += down;
    } else {
      j++;
      total += right;
    }
  }
  return total;
}

console.log(minPathCost([[1, 3, 1, 2], [1, 5, 1, 9], [4, 2, 1, 3]]));
```

```ts test
check("3 x 4 misol: 10", () => minPathCost([[1, 3, 1, 2], [1, 5, 1, 9], [4, 2, 1, 3]]) === 10);
check("1 x 1 grid: katak narxi", () => minPathCost([[7]]) === 7);
check("bitta qator: yig'indi", () => minPathCost([[2, 0, 5, 1]]) === 8);
check("bitta ustun: yig'indi", () => minPathCost([[2], [3], [4]]) === 9);
check("boshlang'ich katak to'siq: -1", () => minPathCost([[-1, 1], [1, 1]]) === -1);
check("yo'l diagonal to'siq bilan yopiq: -1", () => minPathCost([[1, -1], [-1, 1]]) === -1);
check("to'siqni aylanib o'tish", () => minPathCost([[1, 1, 1], [1, -1, 1], [9, 1, 1]]) === 5);
check("1000 x 1000 grid, to'siqlar bilan, tez va to'g'ri", () => {
  const size = 1000;
  let seed = 12345;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed;
  };
  const grid: number[][] = [];
  for (let i = 0; i < size; i++) {
    const row: number[] = [];
    for (let j = 0; j < size; j++) {
      const isBlocked = rand() % 10 === 0 && i + j > 0 && i + j < 2 * size - 2;
      row.push(isBlocked ? -1 : rand() % 1000);
    }
    grid.push(row);
  }
  // Mustaqil tekshiruv: to'liq 2D jadval
  const ref: number[][] = [];
  for (let i = 0; i < size; i++) {
    ref.push(new Array<number>(size).fill(Infinity));
    for (let j = 0; j < size; j++) {
      if (grid[i][j] < 0) continue;
      if (i === 0 && j === 0) ref[i][j] = grid[i][j];
      else ref[i][j] = grid[i][j] + Math.min(i > 0 ? ref[i - 1][j] : Infinity, j > 0 ? ref[i][j - 1] : Infinity);
    }
  }
  const want = ref[size - 1][size - 1] === Infinity ? -1 : ref[size - 1][size - 1];
  return minPathCost(grid) === want;
});
```

Tahlil: har bir katak uchun bitta yig'indi va bitta minimum, shuning uchun O(m * n). To'siq katakda `dp[j]` ni aniq `Infinity` qilmasak, oldingi qatordagi qiymat qolib, yo'l to'siq ustidan o'tib ketadi. `Infinity + narx` yana `Infinity`, shuning uchun unga yetib bo'lmaydigan kataklar o'z-o'zidan tarqaladi.

## Qachon qo'llamaslik kerak

- **Harakat yo'nalishlari cheklanmagan bo'lsa.** To'rt tomonga yurish mumkin bo'lsa, holatlar sikl hosil qiladi va qatorma-qator DP ishlamaydi. Vaznsiz gridda BFS (53 va 55-darslar), vaznli gridda Dijkstra (58-dars).
- **Narx yo'l shakliga bog'liq bo'lsa.** Masalan, "burilishlar soni cheklangan" yoki "bir xil yo'nalishda ketma-ket k qadamdan ko'p emas" bo'lsa, (i, j) holati yetarli emas: holatga yo'nalish va hisoblagich qo'shiladi. Holat kattalashadi, ba'zan DP amaliy bo'lmay qoladi.
- **Grid juda katta, to'siqlar kam bo'lsa.** 10^5 x 10^5 gridda O(m * n) vaqt ham, xotira ham sig'maydi. Yo'llar soni so'ralsa, to'siqsiz holatda kombinatorika formulasi (C(m + n - 2, m - 1) mod p, 84-dars) bir zumda hisoblaydi; to'siqlar kam bo'lsa, ularni inklyuziya-eksklyuziya bilan hisoblash mumkin.
- **Faqat bitta yo'l kerak, narx emas.** Eng arzon yo'l kerak bo'lmasa, DFS yoki BFS yetadi.
- **Narxlar manfiy bo'lsa va yo'l uzunligi chegaralanmagan bo'lsa.** O'ngga-pastga yurishda sikl yo'q, shuning uchun manfiy narxlar muammo emas. Muammo faqat sikl bo'lganda boshlanadi (Bellman-Ford, 59-dars).

## Intervyuda

Grid DP intervyuda juda tez-tez uchraydi. Tanib olish belgisi: "yuqori chapdan pastki o'ngga, faqat o'ngga yoki pastga" iborasi, grid va "minimal narx" yoki "yo'llar soni" so'rovi.

Takrorlanuvchi variantlar: "Unique Paths" va to'siqli varianti, "Minimum Path Sum", "Dungeon Game" (teskari DP), "Maximal Square", "Triangle" (uchburchakda yuqoridan pastga minimal yig'indi), "Cherry Pickup" (ikki yo'lovchi bir vaqtda, holatga ikkinchi koordinata qo'shiladi).

Ko'p qilinadigan xatolar:

1. Birinchi qator va ustunni alohida ishlamaslik: indeks chegaradan chiqadi.
2. To'siqli yo'llar sonida boshlang'ich katakni to'siq tekshiruvidan oldin 1 qilib qo'yish.
3. Dungeon turidagi masalada oldinga DP urinib, ikki mezonni aralashtirish.
4. Natijani modul bo'yicha olmaslik va 2^53 chegarasidan o'tib ketish.
5. Intervyuerga xotirani O(n) ga tushirishni ko'rsatmaslik: so'rasa tayyor bo'ling, lekin yo'lni tiklash so'ralsa, to'liq jadval kerakligini ayting.

Intervyuda tartib: avval holat ma'nosini bir jumlada ayting ("dp[i][j] - (i, j) ga eng arzon yo'l"), keyin o'tish va asos holat, keyin tartib, keyin murakkablik.

## Xulosa

- Grid DP'da holat odatda katak koordinatasi (i, j), o'tish esa kirish mumkin bo'lgan qo'shnilar: o'ngga-pastga yurishda yuqori va chap.
- Besh savol: holat ma'nosi, o'tish, asos holat, to'ldirish tartibi, javob joyi. Tartib bog'liqlik grafidagi topologik tartibdan kelib chiqadi.
- Chegara va to'siq holatlarini neytral qiymat bilan hal qiling: minimum uchun `Infinity`, yig'indi va sanash uchun `0`. Asos holatni to'siq tekshiruvidan keyin qo'ying.
- Ba'zan holatni teskari aniqlash masalani soddalashtiradi (minimal boshlang'ich salomatlik); diagonal o'tish esa eng katta kvadrat kabi masalalarni hal qiladi.
- Vaqt O(m * n); faqat narx kerak bo'lsa xotira O(n), yo'lni tiklash uchun esa to'liq jadval yoki qarorlar kerak (78-dars).
- Yuqoriga yoki chapga yurish ruxsat etilsa, sikl paydo bo'ladi va DP o'rniga eng qisqa yo'l algoritmlari ishlatiladi.
