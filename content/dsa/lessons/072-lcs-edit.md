---
n: 72
slug: lcs-edit
title: "Satrlarda DP: LCS va edit distance"
summary: "Ikki satr ustida ikki indeksli DP: eng uzun umumiy qism ketma-ketlik (LCS) va edit distance (Levenshtein masofasi). dp[i][j] = a va b ning birinchi i va j belgilari uchun javob, oxirgi belgilarni solishtirib o'tish, 2D jadvalni qo'lda to'ldirish, asos qatorlari, ikki qatorli xotira, edit distance bilan LCS orasidagi bog'lanish, JavaScript satrlarida code unit muammosi, har xil narxli edit distance mashqi."
duration: 65
sources:
  - id: clrs
    note: "Dinamik dasturlash bobi: longest common subsequence masalasi, optimal tuzilma (oxirgi belgilar bo'yicha uch holat) va jadvalni to'ldirish tartibi"
  - id: wagner-fischer
    note: "Wagner va Fischer (1974): ikki satr orasidagi masofani ikki o'lchamli jadval bilan hisoblash algoritmi (insert, delete va replace amallari)"
  - id: skiena
    note: "Dynamic Programming bobi: approximate string matching va edit distance; holat, asos va javob joyini aniqlash"
quiz:
  - q: "LCS jadvalida a[i - 1] != b[j - 1] bo'lsa dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]). Nega?"
    options:
      - "Ikkala oxirgi belgi ham LCS'ga kirmaydi, shuning uchun ikkalasi tashlanadi"
      - "Belgilar teng bo'lmasa umumiy qism uziladi va uzunlik noldan sanaladi"
      - "Teng bo'lmagan belgilar 1 qo'shishni talab qiladi, max shuni tanlaydi"
      - "Ikkala oxirgi belgi bir-biriga juftlanmaydi: ulardan biri tashlab ko'riladi"
    answer: 3
    explain: "Oxirgi belgilar teng emas, demak ular juftlashmaydi. Optimal umumiy qism ketma-ketlik a ning oxirgi belgisini ishlatmaydi (dp[i-1][j]) yoki b ning oxirgi belgisini ishlatmaydi (dp[i][j-1]), ba'zan ikkalasini ham: bu ikki holatda qamrab olinadi. Javob nolga tushmaydi, oldingi prefikslardagi natijani saqlaydi."
  - q: "x = 'ABCDEFGHIJKL' va y = 'LKJIHGFEDCBA' uchun sodda rekursiya 1 412 911 marta chaqirildi, jadval esa 169 katak to'ldirdi. Jadvalning vaqt murakkabligi qancha?"
    options:
      - "O(m * n): (m + 1) * (n + 1) katak, har birida O(1)"
      - "O(m + n)"
      - "O(2^m)"
      - "O(m * n * min(m, n)) chunki har bir katak uchun ikkala satrni qarab chiqamiz"
    answer: 0
    explain: "Holat (i, j), i = 0..m, j = 0..n: (m + 1)(n + 1) = 13 * 13 = 169. Har bir katak faqat uchta qo'shni katakdan O(1) da hisoblanadi. Sodda rekursiya bir xil (i, j) juftlarini juda ko'p marta qayta hisoblaydi, shuning uchun eksponensial."
  - q: "Edit distance jadvalida dp[0][j] = j nimani bildiradi?"
    options:
      - "a ning birinchi j ta belgisini birma-bir o'chirish kerak"
      - "Bo'sh satrdan b ning j belgisiga j ta qo'shish kerak"
      - "Bo'sh satr va b ning umumiy qism ketma-ketligi j ga teng"
      - "b ning birinchi j belgisida j ta almashtirish kerak"
    answer: 1
    explain: "dp[0][j] - bo'sh prefiks va b ning birinchi j belgisi orasidagi masofa. Bo'shdan j belgili satr hosil qilishning yagona yo'li j ta qo'shish (insert). Xuddi shunday dp[i][0] = i ta o'chirish. Bu asos qatorlarisiz o'tish indeksdan tashqariga chiqib ketadi."
  - q: "'LOGIN' va 'LOGOUT' uchun edit distance 3, LCS 3. Faqat qo'shish va o'chirish (almashtirishsiz) ruxsat bo'lsa masofa qancha va qaysi formula bilan?"
    options:
      - "3: edit distance ham, LCS ham 3 ga teng"
      - "6: ikkinchi so'z uzunligi, hammasi yoziladi"
      - "5: m + n - 2 * LCS = 5 + 6 - 2 * 3"
      - "1: uzunliklar farqi, n - m = 6 - 5"
    answer: 2
    explain: "Almashtirishsiz faqat LCS'ga kirmagan belgilar o'chiriladi (a dan m - LCS ta) va qo'shiladi (b ga n - LCS ta): m + n - 2 * LCS = 5 + 6 - 6 = 5. Almashtirish bir amalda o'chirish va qo'shishni birlashtiradi, shuning uchun to'liq edit distance (3) kichikroq."
  - q: "Edit distance jadvalida a[i - 1] != b[j - 1] bo'lsa dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]). Uchta ikkinchi hadlar qaysi amallarga mos?"
    options:
      - "Almashtirish, o'chirish, qo'shish (shu tartibda)"
      - "O'chirish, qo'shish, almashtirish tartibida"
      - "Uchalasi ham almashtirish, farqi faqat indeksda"
      - "Qo'shish, almashtirish, o'chirish (shu tartibda)"
    answer: 1
    explain: "dp[i-1][j]: a ning oxirgi belgisini o'chirsak, qolgan a[0..i-1) va b[0..j) orasidagi masofa. dp[i][j-1]: b ning oxirgi belgisini a ga qo'shamiz (a[0..i) va b[0..j-1) orasidagi masofa). dp[i-1][j-1]: ikkala oxirgi belgini almashtirib moslaymiz. Uchala holat barcha mumkin bo'lgan oxirgi amallarni qamraydi."
  - q: "a = \"a\" + emoji (U+1F600) + \"b\" satrini \"ab\" ga aylantirishda foydalanuvchi uchun masofa 1 (emoji'ni o'chirish), a[i] bilan indekslovchi DP esa 2 beradi. Nega?"
    options:
      - "DP satrlar saralangan bo'lishini talab qiladi, emoji tartibni buzadi"
      - "Edit distance ta'rifi emoji'ni ikkita amal deb sanashni belgilaydi"
      - "DP jadvali lotin harflariga mo'ljallangan, boshqasi 2 birlik turadi"
      - "Emoji UTF-16 da ikkita code unit, indeks ularni alohida ko'radi"
    answer: 3
    explain: "Emoji surrogate juftlik: ikkita code unit. a[i] ularni alohida ko'radi, shuning uchun ikkita o'chirish kerak bo'ladi (masofa 2). Array.from(satr) code point'larga ajratadi va emoji bitta element bo'ladi (masofa 1, 13-dars). DP o'zi har qanday element turida ishlaydi: muammo indekslashda, algoritmda emas."
task:
  title: "Har xil narxli edit distance"
  prompt: |
    Ikki satr `a` va `b`, hamda uch amalning narxlari berilgan:
    - qo'shish (insert): a ga bitta belgi qo'shish, narxi `insertCost`;
    - o'chirish (delete): a dan bitta belgi o'chirish, narxi `deleteCost`;
    - almashtirish (replace): a dagi belgini boshqasiga almashtirish, narxi `replaceCost` (bir xil belgini "almashtirish" kerak emas, narxi 0).

    `weightedEdit(a, b, insertCost, deleteCost, replaceCost)` funksiyasini yozing: a ni b ga aylantirishning eng kam umumiy narxi.

    Cheklovlar: 0 <= |a|, |b| <= 2000, 0 <= narxlar <= 1000. Vaqt O(|a| * |b|).

    Misollar:
    - `weightedEdit("kitten", "sitting", 1, 1, 1)` -> `3`
    - `weightedEdit("", "abc", 2, 5, 5)` -> `6` (3 ta qo'shish)
    - `weightedEdit("a", "b", 1, 1, 5)` -> `2` (almashtirish qimmat: o'chirish + qo'shish arzonroq)
  lang: ts
  starter: |
    function weightedEdit(a: string, b: string, insertCost: number, deleteCost: number, replaceCost: number): number {
      // Hozircha hamma amal narxini 1 deb hisoblaydi
      const dp: number[][] = [];
      for (let i = 0; i <= a.length; i++) dp.push(new Array(b.length + 1).fill(0));
      for (let i = 1; i <= a.length; i++) dp[i][0] = i;
      for (let j = 1; j <= b.length; j++) dp[0][j] = j;
      for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
          const diagonal = dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
          dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, diagonal);
        }
      }
      return dp[a.length][b.length];
    }

    console.log(weightedEdit("kitten", "sitting", 1, 1, 1));
  solution: |
    function weightedEdit(a: string, b: string, insertCost: number, deleteCost: number, replaceCost: number): number {
      const m = a.length;
      const n = b.length;
      const dp: number[][] = [];
      for (let i = 0; i <= m; i++) dp.push(new Array(n + 1).fill(0));
      for (let i = 1; i <= m; i++) dp[i][0] = i * deleteCost;
      for (let j = 1; j <= n; j++) dp[0][j] = j * insertCost;
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          const diagonal = dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : replaceCost);
          dp[i][j] = Math.min(dp[i - 1][j] + deleteCost, dp[i][j - 1] + insertCost, diagonal);
        }
      }
      return dp[m][n];
    }

    console.log(weightedEdit("kitten", "sitting", 1, 1, 1));
  solutionNotes: |
    - Holat: `dp[i][j]` - a ning birinchi i belgisini b ning birinchi j belgisiga aylantirishning eng kam narxi. O'tish: oxirgi belgi bo'yicha uch yo'l: o'chirish `dp[i-1][j] + deleteCost`, qo'shish `dp[i][j-1] + insertCost`, almashtirish yoki moslik `dp[i-1][j-1] + (teng ? 0 : replaceCost)`.
    - Asos: `dp[i][0] = i * deleteCost`, `dp[0][j] = j * insertCost`. Tartib: i va j o'sish tartibida. Javob: `dp[m][n]`.
    - Vaqt O(m * n), xotira O(m * n) (ikki qator bilan O(n) ga qisqartirish mumkin).
    - Nozik joy: amallar narxi teng emas, shuning uchun asos qatorlari 1 emas, mos narx bilan to'ldiriladi. Almashtirish narxi o'chirish + qo'shishdan katta bo'lsa, minimum o'zi shuni tanlaydi.
  checklist:
    - "Asos qatorlari mos narx bilan to'ldirilgan (o'chirish va qo'shish)"
    - "Teng belgilar uchun diagonal narx 0"
    - "Almashtirish qimmat bo'lsa o'chirish + qo'shishni tanlaydi"
    - "Bo'sh satrlar to'g'ri ishlaydi"
    - "2000 x 2000 satrlarda tez ishlaydi"
---

## Muammo

Ikki versiyadagi konfiguratsiya fayli bor. Git `diff` qaysi qatorlar o'zgargani ko'rsatadi. Ikki hujjat orasida plagiat darajasini baholash kerak. Foydalanuvchi "kitob" o'rniga "kitop" yozdi va qidiruv "kitob" ni topishi kerak. Barcha uchala holatda ikki satr orasidagi o'xshashlikni o'lchaymiz va bu uchun ikki xil o'lcham ishlatiladi:

- **LCS (longest common subsequence):** ikkala satrda ham bir tartibda uchraydigan eng uzun qism ketma-ketlik (belgilar ketma-ket bo'lishi shart emas). "LOGIN" va "LOGOUT" uchun "LOG": uzunlik 3.
- **Edit distance (Levenshtein masofasi):** bir satrni ikkinchisiga aylantirish uchun eng kam amallar soni; amallar: belgi qo'shish, o'chirish, boshqasiga almashtirish. "LOGIN" -> "LOGOUT": I ni O ga, N ni U ga almashtiramiz, oxiriga T qo'shamiz: 3 amal.

Brute force: a ning har bir qism ketma-ketligi (2^m) b da qism ketma-ketlik bo'ladimi, tekshiriladi. m = 40 uchun bu bir trillion qism. Birinchi urinish sifatida rekursiyani oxirgi belgilarga qarab yozish mumkin: `lcs(i, j)` - a ning birinchi i va b ning birinchi j belgisi uchun javob. Belgilar teng bo'lsa ikkalasini tashlaymiz va 1 qo'shamiz, aks holda bittasini tashlab ikki variantdan kattasini olamiz. Bu to'g'ri, lekin takrorlanishni ko'ring:

```ts run
let calls = 0;
// Brute force rekursiya: oxirgi belgilarga qarab
function lcsRec(a: string, b: string, i: number, j: number): number {
  calls++;
  if (i === 0 || j === 0) return 0;
  if (a[i - 1] === b[j - 1]) return 1 + lcsRec(a, b, i - 1, j - 1);
  return Math.max(lcsRec(a, b, i - 1, j), lcsRec(a, b, i, j - 1));
}

function lcsTable(a: string, b: string): number[][] {
  const dp: number[][] = [];
  for (let i = 0; i <= a.length; i++) dp.push(new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp;
}

const x = "ABCDEFGHIJKL";
const y = "LKJIHGFEDCBA";
console.log("rekursiya:", lcsRec(x, y, x.length, y.length), "chaqiruvlar:", calls);
const table = lcsTable(x, y);
console.log("jadval:", table[x.length][y.length], "kataklar:", (x.length + 1) * (y.length + 1));
```

```text
rekursiya: 1 chaqiruvlar: 1412911
jadval: 1 kataklar: 169
```

12 belgili ikki satr uchun rekursiya 1 412 911 marta chaqirildi, javob esa 1. Turli (i, j) juftlari atigi 13 * 13 = 169 ta. Jadval ularning har birini bir marta hisoblaydi. Bu 66-darsdagi takrorlanuvchi kichik masalalar holati: chaqiruvlar daraxti juda katta, turli holatlar kam.

## Asosiy g'oya

### LCS: oxirgi belgilarga qarab

Holat ikki parametrdan iborat: a ning qaysi prefiksi va b ning qaysi prefiksi (68-dars: kirishdagi o'rin, ikki satrda ikkita indeks).

1. **State:** `dp[i][j]` - `a[0..i)` va `b[0..j)` prefikslarining LCS uzunligi.
2. **O'tish:** oxirgi belgilar `a[i-1]` va `b[j-1]` ga qaraymiz.
   - Teng bo'lsa: ular juftlashadi va umumiy qism ketma-ketlik oxirida turadi: `dp[i][j] = dp[i-1][j-1] + 1`.
   - Teng bo'lmasa: ular juftlashmaydi. `a[i-1]` ni ishlatmaymiz (`dp[i-1][j]`) yoki `b[j-1]` ni ishlatmaymiz (`dp[i][j-1]`): ikkalasidan kattasi.
3. **Asos:** bo'sh prefiks bilan LCS 0: `dp[0][j] = dp[i][0] = 0`.
4. **Tartib:** `i` o'sish tartibida, ichida `j` o'sish tartibida (har bir katak chap, yuqori va chap-yuqori qo'shnilariga tayanadi).
5. **Javob:** `dp[m][n]` (m = |a|, n = |b|).

Belgilar teng bo'lganda diagonal katakni olish yetarlimi, `max` ga boshqa variantlar kerak emasmi? Kerak emas. Teng oxirgi belgi c bo'lsin va S - optimal umumiy qism ketma-ketlik. S ning oxirgi belgisi c bo'lmasa, oxiriga c ni qo'shib uzunroq umumiy qism ketma-ketlik hosil qilardik: bu optimallikka zid. Oxirgi belgisi c bo'lsa, uning juftini `(i-1, j-1)` ga ko'chirish mumkin (oldingi juftlar tartibi buzilmaydi). Demak optimal yechim oxirgi teng belgilarni juftlaydi va `dp[i-1][j-1] + 1` yetarli.

"LOGIN" (a) va "LOGOUT" (b) uchun jadvalni qo'lda to'ldiramiz. Qator - a ning prefiksi, ustun - b ning prefiksi. Bo'sh prefiks `-`.

| | - | L | O | G | O | U | T |
|---|---|---|---|---|---|---|---|
| **-** | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| **L** | 0 | 1 | 1 | 1 | 1 | 1 | 1 |
| **O** | 0 | 1 | 2 | 2 | 2 | 2 | 2 |
| **G** | 0 | 1 | 2 | 3 | 3 | 3 | 3 |
| **I** | 0 | 1 | 2 | 3 | 3 | 3 | 3 |
| **N** | 0 | 1 | 2 | 3 | 3 | 3 | 3 |

Bir nechta katak:

- `dp[1][1]` ("L" va "L"): teng, `dp[0][0] + 1 = 1`.
- `dp[2][2]` ("LO" va "LO"): teng, `dp[1][1] + 1 = 2`.
- `dp[2][4]` ("LO" va "LOGO"): a[1] = 'O', b[3] = 'O' teng, `dp[1][3] + 1 = 1 + 1 = 2`.
- `dp[3][5]` ("LOG" va "LOGOU"): 'G' va 'U' teng emas, `max(dp[2][5], dp[3][4]) = max(2, 3) = 3`.
- `dp[4][4]` ("LOGI" va "LOGO"): 'I' va 'O' teng emas, `max(dp[3][4], dp[4][3]) = max(3, 3) = 3`.

Javob `dp[5][6] = 3` (LCS = "LOG").

```ts run
function lcsTable(a: string, b: string): number[][] {
  const dp: number[][] = [];
  for (let i = 0; i <= a.length; i++) dp.push(new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp;
}

// Faqat ikki qator saqlaymiz: xotira O(min(m, n)) ga yaqin
function lcsTwoRows(a: string, b: string): number {
  let prev: number[] = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const cur: number[] = new Array(b.length + 1).fill(0);
    for (let j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    prev = cur;
  }
  return prev[b.length];
}

const a = "LOGIN";
const b = "LOGOUT";
const dp = lcsTable(a, b);
console.log("   " + ["-", ...b].map((c) => c.padStart(2)).join(" "));
for (let i = 0; i <= a.length; i++) {
  const label = i === 0 ? "-" : a[i - 1];
  console.log(label.padStart(2) + " " + dp[i].map((v) => String(v).padStart(2)).join(" "));
}
console.log("LCS:", dp[a.length][b.length], "ikki qator:", lcsTwoRows(a, b));
```

```text
    -  L  O  G  O  U  T
 -  0  0  0  0  0  0  0
 L  0  1  1  1  1  1  1
 O  0  1  2  2  2  2  2
 G  0  1  2  3  3  3  3
 I  0  1  2  3  3  3  3
 N  0  1  2  3  3  3  3
LCS: 3 ikki qator: 3
```

Chiqish qo'lda to'ldirgan jadvalimizga aynan mos. Vaqt: (m + 1)(n + 1) katak, har birida O(1): O(m * n). Xotira O(m * n); `lcsTwoRows` har katak faqat oldingi qatorga va joriy qatorning chap qo'shnisiga tayanishidan foydalanib, xotirani O(n) ga tushiradi (78-dars). Ammo ikki qator bilan LCS'ning o'zini (belgilarni) tiklab bo'lmaydi, faqat uzunligini: tiklash uchun to'liq jadval yoki boshqa usul kerak.

### Edit distance: uch amal

Endi bir satrni ikkinchisiga aylantirish. Oxirgi belgilarga qarab uch xil amal bor:

1. **State:** `dp[i][j]` - `a[0..i)` ni `b[0..j)` ga aylantirishning eng kam amallari soni.
2. **O'tish:** `dp[i][j] = min(` o'chirish `dp[i-1][j] + 1`, qo'shish `dp[i][j-1] + 1`, almashtirish yoki moslik `dp[i-1][j-1] + (a[i-1] == b[j-1] ? 0 : 1) `)`.
   - O'chirish: a ning oxirgi belgisini o'chiramiz, qolgan `a[0..i-1)` ni `b[0..j)` ga aylantiramiz.
   - Qo'shish: `a[0..i)` ni `b[0..j-1)` ga aylantiramiz va b ning oxirgi belgisini qo'shamiz.
   - Almashtirish: oxirgi belgilar teng bo'lsa 0, aks holda 1; qolgan prefikslarni aylantiramiz.
3. **Asos:** `dp[i][0] = i` (i ta o'chirish), `dp[0][j] = j` (j ta qo'shish).
4. **Tartib:** `i`, `j` o'sish tartibida.
5. **Javob:** `dp[m][n]`.

"LOGIN" -> "LOGOUT" jadvali:

| | - | L | O | G | O | U | T |
|---|---|---|---|---|---|---|---|
| **-** | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| **L** | 1 | 0 | 1 | 2 | 3 | 4 | 5 |
| **O** | 2 | 1 | 0 | 1 | 2 | 3 | 4 |
| **G** | 3 | 2 | 1 | 0 | 1 | 2 | 3 |
| **I** | 4 | 3 | 2 | 1 | 1 | 2 | 3 |
| **N** | 5 | 4 | 3 | 2 | 2 | 2 | 3 |

Qo'lda tekshirish: `dp[1][1]`: "L" -> "L": teng, `dp[0][0] + 0 = 0`. `dp[4][4]` ("LOGI" -> "LOGO"): 'I' != 'O': o'chirish `dp[3][4] + 1 = 2`, qo'shish `dp[4][3] + 1 = 2`, almashtirish `dp[3][3] + 1 = 1`: minimum 1. `dp[5][5]` ("LOGIN" -> "LOGOU"): 'N' != 'U': `dp[4][5] + 1 = 3`, `dp[5][4] + 1 = 3`, `dp[4][4] + 1 = 2`: 2. `dp[5][6]` ("LOGIN" -> "LOGOUT"): 'N' != 'T': `dp[4][6] + 1 = 4`, `dp[5][5] + 1 = 3`, `dp[4][5] + 1 = 3`: javob 3.

```ts run
function editTable(a: ArrayLike<string>, b: ArrayLike<string>): number[][] {
  const dp: number[][] = [];
  for (let i = 0; i <= a.length; i++) {
    dp.push(new Array(b.length + 1).fill(0));
    dp[i][0] = i; // a ning birinchi i ta belgisi -> bo'sh satr: i ta o'chirish
  }
  for (let j = 0; j <= b.length; j++) dp[0][j] = j; // bo'sh satr -> b ning j ta belgisi: j ta qo'shish
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const replace = dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, replace);
    }
  }
  return dp;
}

function printTable(a: string, b: string, dp: number[][]): void {
  console.log("   " + ["-", ...b].map((c) => c.padStart(2)).join(" "));
  for (let i = 0; i <= a.length; i++) {
    const label = i === 0 ? "-" : a[i - 1];
    console.log(label.padStart(2) + " " + dp[i].map((v) => String(v).padStart(2)).join(" "));
  }
}

function lcsLength(a: string, b: string): number {
  const dp: number[][] = [];
  for (let i = 0; i <= a.length; i++) dp.push(new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

const a = "LOGIN";
const b = "LOGOUT";
const dp = editTable(a, b);
printTable(a, b, dp);
console.log("masofa:", dp[a.length][b.length]);
console.log("faqat qo'shish/o'chirish:", a.length + b.length - 2 * lcsLength(a, b));
console.log(editTable("kitten", "sitting")[6][7], editTable("", "abc")[0][3], editTable("abc", "abc")[3][3]);

// Emoji (U+1F600) ikki code unit: indeks bilan ishlasak masofa 2, code point'lar bo'yicha 1
const withEmoji = "a\u{1F600}b";
const units = editTable(withEmoji, "ab");
const points = editTable(Array.from(withEmoji), Array.from("ab"));
console.log(withEmoji.length, Array.from(withEmoji).length, units[withEmoji.length][2], points[3][2]);
```

```text
    -  L  O  G  O  U  T
 -  0  1  2  3  4  5  6
 L  1  0  1  2  3  4  5
 O  2  1  0  1  2  3  4
 G  3  2  1  0  1  2  3
 I  4  3  2  1  1  2  3
 N  5  4  3  2  2  2  3
masofa: 3
faqat qo'shish/o'chirish: 5
3 3 0
4 3 2 1
```

Jadval qo'lda to'ldirilganiga mos: masofa 3. Vaqt va xotira LCS bilan bir xil: O(m * n).

## Chuqurroq: asoslar, bog'lanishlar va satr nozikliklari

### Nega oxirgi belgi bo'yicha uch holat yetarli

`a[0..i)` ni `b[0..j)` ga aylantirishning ixtiyoriy optimal amallar ketma-ketligini chapdan o'ngga moslashtirish (alignment) deb qarasak, oxirgi belgilar bilan bog'liq amal faqat uch xil bo'ladi: a ning oxirgi belgisi o'chiriladi, b ning oxirgi belgisi qo'shiladi, yoki ikkalasi bir-biriga mos qo'yiladi (teng bo'lsa narxi 0, bo'lmasa almashtirish). Har biridan keyin qolgan masala prefikslar bo'yicha kichikroq o'sha masala: bu optimal tuzilma (66-dars). Wagner va Fischer (1974) maqolasi masofani aynan shunday jadval bilan O(mn) vaqtda hisoblashni ko'rsatadi.

Asos qatorlari muhim: `dp[i][0] = i` va `dp[0][j] = j`. Ularsiz birinchi qator va ustun uchun o'tish mavjud emas bo'lardi (indeks -1). Masofa chegaralari: `|m - n| <= dp[m][n] <= max(m, n)`: pastki chegara uzunlik farqini qoplash uchun kerak, yuqorisi esa har bir belgini almashtirib va ortig'ini qo'shib/o'chirib hosil qilinadi. Yuqoridagi LOGIN/LOGOUT: 1 <= 3 <= 6.

### LCS va edit distance orasidagi bog'lanish

Faqat qo'shish va o'chirish ruxsat etilsa (almashtirishsiz), masofa `m + n - 2 * LCS`. Sabab: LCS'ga kirmagan belgilar a dan o'chiriladi (m - LCS ta), b ga qo'shiladi (n - LCS ta). LOGIN/LOGOUT uchun 5 + 6 - 6 = 5; almashtirish bir amalda o'chirish va qo'shishni birlashtirgani uchun to'liq edit distance 3.

Shu bilan birga ikkala masala bitta jadval shakli: ikki prefiks, oxirgi belgilar bo'yicha uch qo'shni katak. Farq faqat o'tishda: LCS'da teng bo'lmasa `max`, edit distance'da `1 + min`.

### Xotira

Har bir katak faqat oldingi qatorga (yuqori va chap-yuqori) va joriy qatorning chap katagiga tayanadi. Shuning uchun ikkita qator yetadi: xotira O(n) (yoki qisqaroq satr bo'yicha qatorlar tanlansa O(min(m, n))). Bu hisoblashda `lcsTwoRows` kabi. Yo'lni (qaysi belgilar mos kelgani, qaysi amallar bajarilgani) tiklash uchun jadvalning o'zi kerak: oxirgi katakdan boshlab har safar qaysi qo'shni natija bergan bo'lsa shu tomonga yuramiz (78-dars).

### JavaScript satrlari: code unit muammosi

JavaScript satri UTF-16 code unit'lar ketma-ketligi (13-dars). `a[i]` code unit qaytaradi, foydalanuvchi ko'rayotgan belgi emas. Emoji kabi belgilar (masalan, U+1F600) ikki code unit (surrogate juftlik). Yuqoridagi oxirgi qatorda `"a\u{1F600}b"` satrining `length` i 4, `Array.from` esa 3 ta code point beradi. Uni `"ab"` ga aylantirish foydalanuvchi uchun bitta belgini o'chirish (masofa 1). Lekin indeks bilan ishlaydigan DP ikkita code unit'ni o'chiradi: masofa 2. Belgilar bo'yicha hisoblash uchun satrlarni avval `Array.from(satr)` bilan code point'lar massiviga aylantiring va DP'ni shu massivlar ustida yuriting (`editTable` `ArrayLike` qabul qiladi, shuning uchun ikkala shaklda ishlaydi). Bitta "ko'rinadigan belgi" bir necha code point'dan ham iborat bo'lishi mumkin (grapheme cluster), bu holda yana murakkabroq.

### Variantlar

- **Boshqa narx.** Amallar har xil narxli bo'lsa, o'tishdagi `+ 1` lar mos narxlar bilan almashtiriladi, asos qatorlari esa `i * deleteCost`, `j * insertCost` (mashq).
- **Yonma-yon almashtirish.** Qo'shni ikki belgini almashtirish ham bir amal (Damerau varianti): jadvalga qo'shimcha o'tish kerak. Bu darsda emas.
- **Eng uzun umumiy qism satr** (ketma-ket belgilar): `dp[i][j] = teng ? dp[i-1][j-1] + 1 : 0`, javob jadvaldagi maksimum.
- **Eng qisqa umumiy super-ketma-ketlik:** uzunligi `m + n - LCS`.
- **Pattern matching (wildcard, regex):** bir xil jadval shakli, o'tishlar boshqacha.
- **Diff:** LCS jadvalidan yo'l tiklab, qaysi qatorlar o'chirilgan va qo'shilganini chiqarish mumkin.

## Misol: har xil narxli edit distance

Haqiqiy tizimlarda amallar bir xil narxda emas: klaviaturada qo'shni tugmani bosib xato qilish arzon, butun harfni tashlab ketish qimmat bo'lishi mumkin. Biz oddiylashtirib uch amal uchun alohida narx beramiz. Jadvalning o'zi o'zgarmaydi, faqat o'tishdagi `+ 1` lar mos narxga almashadi va asos qatorlari ham shu narxlar bilan to'ldiriladi.

Misol: `weightedEdit("a", "b", 1, 1, 5)`: almashtirish 5 turadi, o'chirish + qo'shish 1 + 1 = 2: javob 2. `weightedEdit("abc", "", 2, 5, 5)`: uch belgini o'chirish: 15.

### Mashq: weightedEdit

Starter hamma amalni 1 ga teng deb hisoblaydi va `("", "abc", 2, 5, 5)` da 3 qaytaradi (to'g'ri javob 6).

```ts run
function weightedEdit(a: string, b: string, insertCost: number, deleteCost: number, replaceCost: number): number {
  // Hozircha hamma amal narxini 1 deb hisoblaydi
  const dp: number[][] = [];
  for (let i = 0; i <= a.length; i++) dp.push(new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) dp[i][0] = i;
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const diagonal = dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, diagonal);
    }
  }
  return dp[a.length][b.length];
}

console.log(weightedEdit("kitten", "sitting", 1, 1, 1));
```

```ts test
function makeRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state;
  };
}
// Brute force rekursiya (kichik satrlar uchun)
function brute(a: string, b: string, insertCost: number, deleteCost: number, replaceCost: number): number {
  if (a.length === 0) return b.length * insertCost;
  if (b.length === 0) return a.length * deleteCost;
  const last = a[a.length - 1] === b[b.length - 1] ? 0 : replaceCost;
  return Math.min(
    brute(a.slice(0, -1), b, insertCost, deleteCost, replaceCost) + deleteCost,
    brute(a, b.slice(0, -1), insertCost, deleteCost, replaceCost) + insertCost,
    brute(a.slice(0, -1), b.slice(0, -1), insertCost, deleteCost, replaceCost) + last,
  );
}
check("kitten -> sitting, narxlar 1: 3", () => weightedEdit("kitten", "sitting", 1, 1, 1) === 3);
check("bo'sh -> abc, qo'shish narxi 2: 6", () => weightedEdit("", "abc", 2, 5, 5) === 6);
check("abc -> bo'sh, o'chirish narxi 5: 15", () => weightedEdit("abc", "", 2, 5, 5) === 15);
check("bir xil satrlar: 0", () => weightedEdit("abc", "abc", 9, 9, 9) === 0);
check("almashtirish qimmat: o'chirish + qo'shish tanlanadi", () => weightedEdit("a", "b", 1, 1, 5) === 2);
check("almashtirish arzon: bitta almashtirish", () => weightedEdit("abc", "axc", 3, 3, 2) === 2);
check("200 ta tasodifiy kirish brute force bilan bir xil", () => {
  const rng = makeRng(23);
  for (let t = 0; t < 200; t++) {
    let a = "";
    let b = "";
    const la = rng() % 6;
    const lb = rng() % 6;
    for (let i = 0; i < la; i++) a += "abc"[rng() % 3];
    for (let i = 0; i < lb; i++) b += "abc"[rng() % 3];
    const insertCost = 1 + (rng() % 5);
    const deleteCost = 1 + (rng() % 5);
    const replaceCost = rng() % 8;
    if (weightedEdit(a, b, insertCost, deleteCost, replaceCost) !== brute(a, b, insertCost, deleteCost, replaceCost)) return false;
  }
  return true;
});
check("2000 x 2000: bo'shga va bo'shdan, bir xil satr", () => {
  const rng = makeRng(8);
  let a = "";
  let b = "";
  for (let i = 0; i < 2000; i++) {
    a += "abcd"[rng() % 4];
    b += "abcd"[rng() % 4];
  }
  return weightedEdit(a, a, 2, 3, 4) === 0 && weightedEdit(a, "", 2, 3, 4) === 6000 && weightedEdit("", b, 2, 3, 4) === 4000;
});
```

Tahlil: jadval (m + 1) x (n + 1). Birinchi ustun `i * deleteCost` (a ning prefiksi bo'shga o'chiriladi), birinchi qator `j * insertCost`. Har katak uch variantdan eng kichigi. Narxlar teng bo'lmagani uchun "1" lar mos narx bilan almashtirilishi kerak. Vaqt O(m * n).

## Qachon qo'llamaslik kerak

- **Satrlar juda uzun.** m, n = 10^5 bo'lsa jadval 10^10 katak. Edit distance uchun kichik masofa k bo'lsa, faqat diagonal polosa (|i - j| <= k) hisoblanadi: O(k * min(m, n)). Katta fayllarni diff qilishda boshqa algoritmlar ishlatiladi (masalan, O(ND) turidagi usullar), bu darsdan tashqari.
- **Faqat tengmi yoki o'xshashmi deb so'ralsa.** Teng bo'lish uchun oddiy taqqoslash O(n). "Ikki satr bitta xato bilan farq qiladimi" savoliga to'liq jadval kerak emas: ikki pointer bilan O(n).
- **Ko'p satrdan eng yaqinini qidirish.** Har bir juftlik uchun O(mn) jadval qimmat. Indekslar (trie, BK-tree), n-gram yoki fuzzy qidiruv tizimlari ishlatiladi (49-dars trie).
- **Belgilar o'rniga so'z yoki token bo'yicha o'xshashlik.** Jadval o'sha, lekin elementlar so'zlar: satrlarni avval tokenlarga ajrating.
- **Unicode belgilar.** Yuqorida ko'rilgan code unit muammosi: indeks bilan ishlash o'rniga code point'larga ajrating, kerak bo'lsa grapheme cluster'larga.

## Intervyuda

LCS va edit distance eng ko'p so'raladigan ikki satrli DP masalalari. Tanib olish belgisi: ikkita satr (yoki ikkita massiv), "umumiy qism ketma-ketlik", "aylantirish uchun eng kam amal", "ikki satrni moslashtirish". Holat har doim (i, j) = ikkala prefiks.

Tartib: oxirgi belgilarga qarab rekursiya, uch (yoki ikki) holat, asos (bo'sh prefikslar), jadval, javob joyi `dp[m][n]`, keyin ikki qatorga qisqartirish va savol bo'lsa yo'lni tiklash.

Ko'p xatolar:

- Asos qatorini 0 bilan to'ldirish (edit distance'da `dp[i][0] = i`).
- Indeks siljishi: `dp[i][j]` prefiks uzunligi, belgilar esa `a[i - 1]`, `b[j - 1]`.
- LCS'da teng bo'lmaganda `dp[i-1][j-1]` ni ham `max` ga qo'shish shart emas (u ikki boshqasidan oshmaydi), lekin foydali emas.
- Qism ketma-ketlik (belgilar orasida bo'sh joy bor) bilan qism satrni (ketma-ket) adashtirish.
- Ikki qatorli versiyada `prev` va `cur` ni noto'g'ri almashtirish.

Masala nomlari: "Longest Common Subsequence", "Edit Distance", "Delete Operation for Two Strings", "Minimum ASCII Delete Sum for Two Strings", "Shortest Common Supersequence", "Uncrossed Lines", "Longest Common Substring".

## Xulosa

- Ikki satrli DP holati `dp[i][j]`: a ning birinchi i va b ning birinchi j belgisi uchun javob. Oxirgi belgilar `a[i-1]`, `b[j-1]` bo'yicha o'tish yoziladi, asos bo'sh prefikslar, javob `dp[m][n]`.
- LCS: belgilar teng bo'lsa `dp[i-1][j-1] + 1`, aks holda `max(dp[i-1][j], dp[i][j-1])`. Edit distance: `min` (o'chirish, qo'shish, almashtirish yoki moslik), asos `dp[i][0] = i`, `dp[0][j] = j`.
- Vaqt O(m * n), xotira ikki qator bilan O(n); javob uzunlikdan boshqa narsa (belgilar yoki amallar) bo'lsa to'liq jadvaldan orqaga yuramiz (78-dars).
- LIS, qo'shish/o'chirish masofasi va boshqa masalalar LCS'ga keltiriladi: faqat qo'shish va o'chirish bilan masofa `m + n - 2 * LCS`.
- JavaScript satrlari UTF-16 code unit'lardan iborat: emoji va qo'shma belgilar uchun avval `Array.from` bilan ajratish kerak.
- Amallar narxi har xil bo'lsa, o'tishdagi `+ 1` va asos qatorlari mos narxga almashtiriladi; jadvalning shakli o'zgarmaydi.
