---
n: 77
slug: palindrom-dp
title: "Palindrom va subsequence DP"
summary: "Satrdagi palindrom masalalari uchun DP: qism satr (substring) va qism ketma-ketlik (subsequence) farqi, isPal[i][j] jadvali, eng uzun palindromik subsequence, palindromlarga bo'lishning minimal kesishlari, markazdan kengayish usuli, subsequence'lar sonini sanash. Jadvallar qo'lda to'ldiriladi, murakkablik va xotira muhokamasi."
duration: 60
sources:
  - id: skiena
    note: "Dynamic Programming bobi: satrlar ustida DP va jadvalni to'ldirish tartibi"
  - id: erickson
    note: "Dinamik dasturlash bobi: satr oralig'i [i, j] bo'yicha holat va rekurrensiyadan to'ldirish tartibini chiqarish"
  - id: tih
    note: "Dynamic programming va string sahifalari: palindrom va subsequence masalalarini tanib olish belgilari"
quiz:
  - q: "s = \"agbcba\" uchun eng uzun palindromik qism satr (substring) va eng uzun palindromik qism ketma-ketlik (subsequence) uzunliklari qanday?"
    options:
      - "Ikkalasi ham 5: substring va subsequence uchun \"abcba\" mos keladi"
      - "Substring 3 (\"bcb\"), subsequence esa 5 (\"abcba\"), g tashlanadi"
      - "Substring 5 (\"abcba\"), subsequence 3 (\"bcb\"): g ikkinchisini uzadi"
      - "Ikkalasi ham 3: eng uzun palindrom ikkala holatda \"bcb\" bo'ladi"
    answer: 1
    explain: "Qism satr ketma-ket belgilar bo'lishi shart: \"bcb\" eng uzuni (uzunligi 3). Qism ketma-ketlikda belgilar tashlab ketilishi mumkin: g ni tashlasak \"abcba\" hosil bo'ladi (indekslar 0, 2, 3, 4, 5). Shuning uchun ikki masalaning DP holati ham boshqacha: substring uchun isPal[i][j] mantiqiy, subsequence uchun dp[i][j] uzunlik."
  - q: "isPal[i][j] = (s[i] === s[j]) && (j - i < 2 || isPal[i+1][j-1]) jadvalini i ni 0 dan n - 1 gacha o'stirib, har i uchun j ni i dan n - 1 gacha to'ldirsak nima bo'ladi?"
    options:
      - "Hammasi to'g'ri ishlaydi, chunki (i+1, j-1) oldinroq hisoblangan bo'ladi"
      - "Natija to'g'ri, lekin qayta hisoblash sababli vaqt O(n^3) ga o'tadi"
      - "Faqat toq uzunlikdagi palindromlar topiladi, juftlari yo'qoladi"
      - "isPal[i+1][j-1] hali hisoblanmaydi va uzun palindromlar yo'qoladi"
    answer: 3
    explain: "(i, j) ning kirishi (i+1, j-1): qatori i dan keyingi. i o'sib borsa, i+1 qatori hali bo'sh (false). Natijada uzunligi 3 va undan katta palindromlar topilmaydi. To'g'ri tartib: i kamayish, j o'sish, yoki oraliq uzunligi o'sish tartibida."
  - q: "Eng uzun palindromik subsequence rekurrensiyasida s[i] !== s[j] bo'lsa dp[i][j] = max(dp[i+1][j], dp[i][j-1]). Nega?"
    options:
      - "Chetlardan kamida bittasi kirmaydi: birini tashlab, eng yaxshisini olamiz"
      - "Ikkala chet ham palindromga kirmaydi: ichki oraliqning o'zi javob uchun yetarli"
      - "Oraliq qisqargan sari palindrom uzunligi kamayadi, max shu kamayishni qoplaydi"
      - "s[i] !== s[j] faqat qo'shni belgilarda uchraydi, shuning uchun bittadan qisqartiramiz"
    answer: 0
    explain: "Chetki belgilar teng bo'lmasa, ular bitta palindromning ikki uchida turolmaydi. Demak optimal palindromda s[i] yoki s[j] ishtirok etmaydi: javob [i+1, j] yoki [i, j-1] dagi eng yaxshisi. Ikkalasini birdan tashlash (dp[i+1][j-1]) yaxshi variantni yo'qotishi mumkin va u doim max'dan kichik yoki teng."
  - q: "Markazdan kengayish (expand around center) usuli n uzunlikdagi satrda eng uzun palindromik qism satrni qancha vaqt va xotirada topadi?"
    options:
      - "O(n) vaqt, O(1) xotira: har bir markaz o'rtacha bir necha qadamda tugaydi"
      - "O(n^2) vaqt, O(n^2) xotira: har bir markaz natijasi jadvalda saqlanadi"
      - "O(n^2) vaqt, O(1) xotira: 2n - 1 ta markazdan kengayamiz"
      - "O(n log n) vaqt, O(1) xotira: har bir markazda binary search qilinadi"
    answer: 2
    explain: "Markazlar 2n - 1 ta (n ta belgi va n - 1 ta belgilar orasi). Har biri chegaraga yetguncha yoki mos kelmaguncha kengayadi: eng yomon holat O(n). Jami O(n^2), jadval kerak emas. O(n) vaqt Manacher algoritmi bilan (90-dars). DP jadvali O(n^2) xotira oladi."
  - q: "s = \"abcdba\" va t = teskari(s) = \"abdcba\". Eng uzun palindromik subsequence uzunligi bilan LCS(s, t) (72-dars) qanday bog'liq?"
    options:
      - "LCS(s, t) doim LPS dan katta bo'ladi"
      - "Ular teng: LPS(s) = LCS(s, teskari s)"
      - "Ular faqat toq javoblarda teng"
      - "Ular bog'liq emas: ikki alohida masala"
    answer: 1
    explain: "Palindromik subsequence teskari yozilganda o'zgarmaydi, demak u s ning ham, teskari s ning ham subsequence'i: LPS <= LCS. Tenglik ham o'rinli klassik natija: LPS(s) = LCS(s, teskari s). Shuning uchun LPS'ni LCS bilan ham hisoblash mumkin, ikkalasi ham O(n^2). 'Har doim katta' va 'faqat toq uzunlikda teng' noto'g'ri, bog'liq emas degani ham noto'g'ri."
  - q: "Palindromlarga bo'lishning minimal kesishlarini cuts[j] = min over i (cuts[i-1] + 1) (isPal[i][j] bo'lsa) formulasi bilan hisoblayapmiz. Nega isPal jadvalini oldindan hisoblash muhim?"
    options:
      - "Chunki cuts massivi isPal jadvalining oxirgi qatoridan nusxa olib to'ldiriladi"
      - "Chunki isPal jadvali cuts massivi egallaydigan xotirani sezilarli kamaytiradi"
      - "Chunki jadvalsiz har tekshiruv O(n), jami O(n^3); jadval bilan esa jami O(n^2)"
      - "Chunki cuts faqat palindromik prefikslarda aniqlanadi, isPal ularni belgilaydi"
    answer: 2
    explain: "cuts hisobida O(n^2) ta (i, j) juftlik uchun 'bu qism palindromma' savol beriladi. Har birini s ning o'zida tekshirsak O(n) vaqt ketadi: O(n^3). isPal jadvali bir marta O(n^2) da quriladi va keyin tekshiruv O(1). Bu 'qayta hisoblash o'rniga eslab qolish' DP g'oyasining o'zi."
task:
  title: "Palindromlarga bo'lishning minimal kesishlari"
  prompt: |
    `s` satrini ketma-ket bo'laklarga shunday kesish kerakki, har bir bo'lak palindrom bo'lsin (palindrom - ikkala tomondan bir xil o'qiladigan satr, masalan "aba", "cc", "x"). Kesishlar soni minimal bo'lishi kerak. Bitta belgi doim palindrom, shuning uchun javob mavjud.

    `minPalindromeCuts(s)` funksiyasini yozing: minimal kesishlar sonini qaytarsin. Satr o'zi palindrom bo'lsa javob 0.

    Cheklovlar: 0 <= s.length <= 2000, satr kichik lotin harflaridan iborat. Bo'sh satr uchun 0.

    Misollar:
    - `minPalindromeCuts("aab")` -> `1` ("aa" | "b")
    - `minPalindromeCuts("abaccd")` -> `2` ("aba" | "cc" | "d")
    - `minPalindromeCuts("aaabaa")` -> `1` ("a" | "aabaa")
  lang: ts
  starter: |
    function isPalindrome(s: string, left: number, right: number): boolean {
      while (left < right) {
        if (s[left] !== s[right]) return false;
        left++;
        right--;
      }
      return true;
    }

    function minPalindromeCuts(s: string): number {
      // Hozir: har safar eng uzun palindrom prefiksni kesib oladi (greedy). Bu noto'g'ri.
      let start = 0;
      let pieces = 0;
      while (start < s.length) {
        let end = s.length - 1;
        while (!isPalindrome(s, start, end)) end--;
        pieces++;
        start = end + 1;
      }
      return Math.max(0, pieces - 1);
    }

    console.log(minPalindromeCuts("aaabaa"));
  solution: |
    function minPalindromeCuts(s: string): number {
      const n = s.length;
      if (n === 0) return 0;
      // isPal[i * n + j] = 1: s[i..j] palindrom (i dan n - 1 gacha kamayish tartibida)
      const isPal = new Uint8Array(n * n);
      for (let i = n - 1; i >= 0; i--) {
        for (let j = i; j < n; j++) {
          if (s[i] === s[j] && (j - i < 2 || isPal[(i + 1) * n + (j - 1)] === 1)) isPal[i * n + j] = 1;
        }
      }
      // cuts[j]: s[0..j] prefiksi uchun minimal kesishlar
      const cuts = new Array<number>(n).fill(0);
      for (let j = 0; j < n; j++) {
        if (isPal[j] === 1) {
          cuts[j] = 0;
          continue;
        }
        let best = j; // eng yomon holat: har belgidan keyin kesish
        for (let i = 1; i <= j; i++) {
          if (isPal[i * n + j] === 1 && cuts[i - 1] + 1 < best) best = cuts[i - 1] + 1;
        }
        cuts[j] = best;
      }
      return cuts[n - 1];
    }

    console.log(minPalindromeCuts("aaabaa"));
  solutionNotes: |
    - Ikki DP: `isPal[i][j]` (s[i..j] palindrommi) va `cuts[j]` (prefiks s[0..j] ning minimal kesishlari). isPal o'tishi: `s[i] === s[j] && (j - i < 2 || isPal[i+1][j-1])`, i kamayish tartibida.
    - cuts o'tishi: prefiks o'zi palindrom bo'lsa 0; aks holda oxirgi bo'lak s[i..j] palindrom bo'ladigan hamma i uchun `cuts[i-1] + 1` ning minimumi.
    - Vaqt O(n^2) (jadval uchun va cuts uchun), xotira O(n^2) bit (Uint8Array, 4 million bayt n = 2000 da). Jadvalsiz tekshiruv O(n^3) bo'lardi.
    - Nozik joylar: bo'sh satr 0; `j - i < 2` hol uzunligi 1 va 2 palindromlar uchun isPal[i+1][j-1] ga murojaat qilmaslik uchun; greedy (eng uzun prefiks) "aaabaa" da 2 beradi, optimal 1.
  checklist:
    - "\"aab\" -> 1, \"abaccd\" -> 2, \"aaabaa\" -> 1 qaytadi"
    - "Bitta belgi, bo'sh satr va palindrom satr uchun 0 qaytadi"
    - "Hamma belgilari har xil satrda n - 1 qaytadi"
    - "Kichik satrlarda barcha bo'linishlarni sinovchi brute force bilan mos"
    - "2000 uzunlikdagi satrda tez ishlaydi (O(n^2))"
---

## Muammo

Foydalanuvchi parollarini tekshirayotgan tizimda "simmetrik kod" lar uchraydi: ularni belgilar ketma-ketligi sifatida teskari o'qiganda ham bir xil bo'ladigan satrlar (palindromlar) deb ataymiz. Savol: berilgan satrdagi eng uzun palindromik qism satr (ketma-ket belgilar) qaysi? Sodda yechim: hamma qism satrni tekshirish. n uzunlikdagi satrda O(n^2) ta qism satr bor, har birini tekshirish O(n): jami O(n^3). Quyidagi kod eng yomon holatdagi (hamma belgi bir xil, hamma qism satr palindrom) taqqoslashlar sonini hisoblaydi.

```ts run
function naiveLongest(s: string): { best: string; comparisons: number } {
  let comparisons = 0;
  let best = "";
  for (let i = 0; i < s.length; i++) {
    for (let j = i; j < s.length; j++) {
      let left = i;
      let right = j;
      let ok = true;
      while (left < right) {
        comparisons++;
        if (s[left] !== s[right]) {
          ok = false;
          break;
        }
        left++;
        right--;
      }
      if (ok && j - i + 1 > best.length) best = s.slice(i, j + 1);
    }
  }
  return { best, comparisons };
}

for (const n of [100, 200, 400]) {
  const r = naiveLongest("a".repeat(n));
  console.log(`n=${n}: eng uzun=${r.best.length} taqqoslashlar=${r.comparisons}`);
}
```

```text
n=100: eng uzun=100 taqqoslashlar=84575
n=200: eng uzun=200 taqqoslashlar=671650
n=400: eng uzun=400 taqqoslashlar=5353300
```

n ikki baravar oshganda taqqoslashlar sakkiz baravarga yaqin oshadi (84 575 dan 671 650, 5 353 300): bu kubik o'sish, n = 2000 da yuzlab million taqqoslash. Kuzatish: har bir tekshiruv ichida bir xil ish takrorlanadi. [i, j] palindrom bo'lishi uchun s[i] = s[j] va ichidagi [i+1, j-1] ham palindrom bo'lishi kerak, [i+1, j-1] ni esa biz allaqachon ko'rgan bo'lamiz. Bu darsda shu ichma-ich tuzilmani DP bilan ishlatamiz: palindrom masalalarining deyarli hammasi oraliq [i, j] bo'yicha holatga tushadi (74-darsdagi interval DP'ga yaqin).

## Asosiy g'oya

### Qism satr va qism ketma-ketlik

Ikkita tushuncha ko'p aralashadi:

- **Substring (qism satr)** - ketma-ket belgilar: `s[i..j]`.
- **Subsequence (qism ketma-ketlik)** - tartibi saqlangan, lekin ketma-ket bo'lmagan belgilar: ba'zilarini o'chirib hosil qilinadi.

"agbcba" satrida eng uzun palindromik substring "bcb" (3), eng uzun palindromik subsequence esa "abcba" (5): g ni o'chiramiz. Bu ikki masalaning holati va rekurrensiyasi boshqa, shuning uchun alohida ko'ramiz.

### Palindromik substring: isPal jadvali

`isPal[i][j]` - s[i..j] palindrommi (mantiqiy).

- **Holat ma'nosi.** `isPal[i][j]` rost, agar s[i..j] teskari o'qilganda ham bir xil.
- **O'tish.** `isPal[i][j] = (s[i] === s[j]) && (j - i < 2 || isPal[i+1][j-1])`.
- **Asos holat.** Uzunligi 1 (i = j) doim rost; uzunligi 2 faqat s[i] = s[j] bo'lsa (j - i < 2 sharti shuni qamrab oladi).
- **To'ldirish tartibi.** (i, j) uchun kirish (i+1, j-1): i dan keyingi qator. Shuning uchun i ni n - 1 dan 0 gacha kamaytiramiz, har i uchun j ni i dan n - 1 gacha o'stiramiz (yoki oraliq uzunligi o'sish tartibida).
- **Javob.** Rost bo'lgan eng uzun [i, j]. Palindromik qism satrlar soni ham shu jadvaldan.

O(n^2) ta katak, har biri O(1): jami O(n^2) vaqt, O(n^2) xotira.

### Palindromik subsequence: dp[i][j] uzunlik

`dp[i][j]` - s[i..j] oralig'idagi eng uzun palindromik subsequence uzunligi.

- **Holat ma'nosi.** `dp[i][j]` - faqat s[i..j] belgilaridan tuzilgan eng uzun palindromik subsequence uzunligi.
- **O'tish.** `s[i] === s[j]` bo'lsa, ikkala chetni palindromning ikki uchi qilamiz: `dp[i][j] = dp[i+1][j-1] + 2`. Aks holda ikkalasi birdan palindromda bo'la olmaydi, biri tashlanadi: `dp[i][j] = max(dp[i+1][j], dp[i][j-1])`.
- **Asos holat.** `dp[i][i] = 1` (bitta belgi), bo'sh oraliq (i > j) uchun 0. `s[i] === s[j]` va j - i = 1 da `dp[i+1][j-1]` bo'sh oraliq: 0 + 2 = 2.
- **To'ldirish tartibi.** i kamayish, j o'sish: kirishlar (i+1, j-1), (i+1, j), (i, j-1) hammasi ilgari to'ldirilgan.
- **Javob.** `dp[0][n-1]`.

"agbcba" uchun jadvalni qo'lda to'ldiramiz (s = a g b c b a, indekslar 0..5). Diagonal 1. Uzunlik 2: hamma qo'shni juftlar teng emas, qiymat max(1, 1) = 1. Uzunlik 3: (2, 4) oralig'i "bcb": chetlari teng, dp[3][3] + 2 = 3; boshqalari 1. Uzunlik 4: (2, 5) "bcba": a != b, max(dp[3][5] = 1, dp[2][4] = 3) = 3. (1, 4) "gbcb": max(dp[2][4] = 3, dp[1][3] = 1) = 3. (0, 3) "agbc": 1. Uzunlik 5: (1, 5): max(dp[2][5] = 3, dp[1][4] = 3) = 3, (0, 4): max(dp[1][4] = 3, dp[0][3] = 1) = 3. Uzunlik 6: (0, 5): a = a, dp[1][4] + 2 = 3 + 2 = 5.

| dp | j=0 | j=1 | j=2 | j=3 | j=4 | j=5 |
|---|---|---|---|---|---|---|
| **i=0** | 1 | 1 | 1 | 1 | 3 | **5** |
| **i=1** | | 1 | 1 | 1 | 3 | 3 |
| **i=2** | | | 1 | 1 | 3 | 3 |
| **i=3** | | | | 1 | 1 | 1 |
| **i=4** | | | | | 1 | 1 |
| **i=5** | | | | | | 1 |

Javob 5. Kod ham jadvalni, ham substring'li variantni hisoblaydi.

```ts run
function lpsTable(s: string): number[][] {
  const n = s.length;
  const dp: number[][] = [];
  for (let i = 0; i < n; i++) dp.push(new Array<number>(n).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    dp[i][i] = 1;
    for (let j = i + 1; j < n; j++) {
      if (s[i] === s[j]) dp[i][j] = (j - i >= 2 ? dp[i + 1][j - 1] : 0) + 2;
      else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j - 1]);
    }
  }
  return dp;
}

const table = lpsTable("agbcba");
for (const row of table) console.log(row.join(" "));

function palSubstring(s: string): { best: string; count: number } {
  const n = s.length;
  const isPal: boolean[][] = [];
  for (let i = 0; i < n; i++) isPal.push(new Array<boolean>(n).fill(false));
  let best = "";
  let count = 0;
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i; j < n; j++) {
      isPal[i][j] = s[i] === s[j] && (j - i < 2 || isPal[i + 1][j - 1]);
      if (isPal[i][j]) {
        count++;
        if (j - i + 1 > best.length) best = s.slice(i, j + 1);
      }
    }
  }
  return { best, count };
}

console.log(JSON.stringify(palSubstring("xabacabay")));
console.log(JSON.stringify(palSubstring("agbcba")));
```

```text
1 1 1 1 3 5
0 1 1 1 3 3
0 0 1 1 3 3
0 0 0 1 1 1
0 0 0 0 1 1
0 0 0 0 0 1
{"best":"abacaba","count":14}
{"best":"bcb","count":7}
```

Qo'lda hisoblangan jadval kod chiqishi bilan to'liq mos. "agbcba" da 7 ta palindromik qism satr: 6 ta bitta belgi va "bcb".

## Chuqurroq: markazdan kengayish, LCS bilan aloqa va sanash

### Markazdan kengayish: jadvalsiz usul

Palindrom markazga nisbatan simmetrik. Har bir markazdan chiqib, chetlari teng bo'lguncha kengaytirsak, shu markazdagi eng uzun palindrom topiladi. Markazlar: n ta belgi (toq uzunlik) va n - 1 ta belgilar orasi (juft uzunlik): jami 2n - 1. Har biri eng ko'pi bilan n/2 qadam kengayadi. Vaqt O(n^2), xotira O(1): jadval kerak emas. DP jadvaliga qaraganda xotirada ancha tejamkor va amalda ko'pincha tezroq (tasodifiy satrda kengayish tez to'xtaydi). O(n) vaqt Manacher algoritmi bilan (90-dars).

Subsequence'larni sanash ham shu bobda. `numDistinct(s, t)` - t satri s ning subsequence'i sifatida necha usul bilan uchraydi (usullar - indekslar to'plami bilan farqlanadi). Holat: `dp[j]` - t ning birinchi j belgisi hozirgacha ko'rilgan s prefiksida necha usulda uchraydi. s ning keyingi belgisi t[j-1] ga teng bo'lsa, uni t[j-1] sifatida ishlatish mumkin: `dp[j] += dp[j-1]`, ishlatmaslik esa dp[j] ni o'zgartirmaydi. j ni kamayish tartibida yangilaymiz (bir belgi ikki marta ishlatilmasligi uchun, 69-darsdagi knapsack kabi).

```ts run
function expandCenters(s: string): string {
  let start = 0;
  let length = 0;
  for (let center = 0; center < 2 * s.length - 1; center++) {
    let left = center >> 1;
    let right = left + (center & 1);
    while (left >= 0 && right < s.length && s[left] === s[right]) {
      left--;
      right++;
    }
    const len = right - left - 1;
    if (len > length) {
      length = len;
      start = left + 1;
    }
  }
  return s.slice(start, start + length);
}

function tableLongest(s: string): string {
  const n = s.length;
  const isPal: boolean[][] = [];
  for (let i = 0; i < n; i++) isPal.push(new Array<boolean>(n).fill(false));
  let best = "";
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i; j < n; j++) {
      isPal[i][j] = s[i] === s[j] && (j - i < 2 || isPal[i + 1][j - 1]);
      if (isPal[i][j] && j - i + 1 > best.length) best = s.slice(i, j + 1);
    }
  }
  return best;
}

for (const s of ["xabacabay", "abcdba", "abba", "z", "cbbd", ""]) {
  console.log(`"${s}" -> markaz: "${expandCenters(s)}", jadval: "${tableLongest(s)}"`);
}

function numDistinct(s: string, t: string): number {
  const dp = new Array<number>(t.length + 1).fill(0);
  dp[0] = 1;
  for (let i = 0; i < s.length; i++) {
    for (let j = t.length; j >= 1; j--) {
      if (s[i] === t[j - 1]) dp[j] += dp[j - 1];
    }
  }
  return dp[t.length];
}

console.log(numDistinct("aabab", "ab"), numDistinct("aaa", "aa"), numDistinct("abc", "d"), numDistinct("abc", ""));

// LPS = LCS(s, teskari s): oldingi bo'limdagi lpsTable ning ixcham nusxasi
function lpsLength(s: string): number {
  const n = s.length;
  const dp: number[][] = [];
  for (let i = 0; i < n; i++) dp.push(new Array<number>(n).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    dp[i][i] = 1;
    for (let j = i + 1; j < n; j++) {
      if (s[i] === s[j]) dp[i][j] = (j - i >= 2 ? dp[i + 1][j - 1] : 0) + 2;
      else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j - 1]);
    }
  }
  return dp[0][n - 1];
}

function lcs(a: string, b: string): number {
  const dp: number[][] = [];
  for (let i = 0; i <= a.length; i++) dp.push(new Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

let seed = 5;
const rand = (limit: number) => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed % limit;
};
let same = true;
for (let k = 0; k < 200; k++) {
  const len = 1 + rand(14);
  let s = "";
  for (let i = 0; i < len; i++) s += "abc"[rand(3)];
  const reversed = [...s].reverse().join("");
  if (lpsLength(s) !== lcs(s, reversed)) same = false;
}
console.log("200 ta tasodifiy satrda LPS == LCS(s, teskari s):", same);
```

```text
"xabacabay" -> markaz: "abacaba", jadval: "abacaba"
"abcdba" -> markaz: "a", jadval: "a"
"abba" -> markaz: "abba", jadval: "abba"
"z" -> markaz: "z", jadval: "z"
"cbbd" -> markaz: "bb", jadval: "bb"
"" -> markaz: "", jadval: ""
5 3 0 1
200 ta tasodifiy satrda LPS == LCS(s, teskari s): true
```

`numDistinct("aabab", "ab")` = 5: a ning har bir uchrashi (0, 1, 3 indekslari) o'zidan keyingi b larga juftlanadi: 2 + 2 + 1 = 5. `numDistinct("aaa", "aa")` = 3 (uchta juftlik), `numDistinct("abc", "")` = 1 (bo'sh subsequence yagona usul).

### LPS va LCS aloqasi

Eng uzun palindromik subsequence s ning ham, uning teskarisi t ning ham subsequence'i (palindromni teskari yozsak o'zgarmaydi). Shuning uchun LPS(s) <= LCS(s, t) bevosita ko'rinadi. Tenglik ham o'rinli: LCS yechimidagi juftliklar s ichida ichma-ich joylashadi va ulardan shu uzunlikdagi palindrom yig'iladi. Biz buni isbotlab o'tirmaymiz, 200 ta tasodifiy satrda tekshirdik. Natijada `LPS(s) = LCS(s, teskari s)` (LCS 72-darsda). Ikkala yo'l O(n^2); interval jadvalida holat ma'nosi palindromning o'ziga yaqinroq, shuning uchun uni asosiy qilib oldik.

### Palindromlarga bo'lish: ikkita DP birga

Masala: satrni minimal kesishlar bilan palindromlarga bo'lish. Birinchi DP: `isPal[i][j]` jadvali (yuqorida). Ikkinchi DP: `cuts[j]` - s[0..j] prefiksi uchun minimal kesishlar. O'tish: prefiks o'zi palindrom bo'lsa 0. Aks holda oxirgi bo'lak s[i..j] bo'lsin (isPal[i][j] rost): oldingi qism s[0..i-1] ning javobi `cuts[i-1]`, plyus bitta kesish. Hamma mumkin bo'lgan i bo'yicha minimum olinadi: `cuts[j] = min(cuts[i-1] + 1)`. Bu "ketma-ketlikda oxirgi bo'lakni tanlash" naqshi 1D DP'ga (67-dars) o'xshash, lekin tanlov isPal bilan cheklangan. Jadvalsiz har (i, j) ni tekshirish O(n^3) bo'lardi: bu DP g'oyasi, ya'ni oraliq natijani saqlashning yana bir misoli.

"abaccd" uchun: j = 0 ("a") 0; j = 1 ("ab") palindrom emas, oxirgi bo'lak "b" (i = 1) bo'lsa cuts[0] + 1 = 1; j = 2 ("aba") palindrom: 0; j = 3 ("abac"): oxirgi bo'lak "c" (i = 3): cuts[2] + 1 = 1; j = 4 ("abacc"): "cc" (i = 3): cuts[2] + 1 = 1; j = 5 ("abaccd"): "d" (i = 5): cuts[4] + 1 = 2. Javob 2.

```ts run
function minCutsTable(s: string): number[] {
  const n = s.length;
  const isPal: boolean[][] = [];
  for (let i = 0; i < n; i++) isPal.push(new Array<boolean>(n).fill(false));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i; j < n; j++) isPal[i][j] = s[i] === s[j] && (j - i < 2 || isPal[i + 1][j - 1]);
  }
  const cuts = new Array<number>(n).fill(0);
  for (let j = 0; j < n; j++) {
    if (isPal[0][j]) continue;
    let best = Infinity;
    for (let i = 1; i <= j; i++) {
      if (isPal[i][j]) best = Math.min(best, cuts[i - 1] + 1);
    }
    cuts[j] = best;
  }
  return cuts;
}

for (const s of ["abaccd", "aaabaa", "aab", "abcde"]) {
  console.log(`${s}: ${minCutsTable(s).join(" ")}`);
}
```

```text
abaccd: 0 1 0 1 1 2
aaabaa: 0 0 0 1 1 1
aab: 0 0 1
abcde: 0 1 2 3 4
```

"aaabaa" da prefikslar: "aaa" uchun 0 kesish, "aaab" uchun 1 ("aaa" | "b"), "aaaba" uchun 1 ("aa" | "aba"), "aaabaa" uchun 1 ("a" | "aabaa"). Greedy esa eng uzun palindrom prefiks "aaa" ni kesib oladi, qolgan "baa" ga yana ikki bo'lak kerak bo'ladi va kesishlar soni 2 ga chiqadi.

## Misol: palindromlarga bo'lish

Mashqda `minPalindromeCuts(s)` ni yozasiz. Ikkita qadam: isPal jadvalini i kamayish tartibida qurish, so'ng cuts massivini to'ldirish. Starter eng uzun palindrom prefiksni kesib oladi (greedy) va "aaabaa" da 2 beradi, optimal esa 1.

### Mashq: minPalindromeCuts

```ts run
function isPalindrome(s: string, left: number, right: number): boolean {
  while (left < right) {
    if (s[left] !== s[right]) return false;
    left++;
    right--;
  }
  return true;
}

function minPalindromeCuts(s: string): number {
  // Hozir: har safar eng uzun palindrom prefiksni kesib oladi (greedy). Bu noto'g'ri.
  let start = 0;
  let pieces = 0;
  while (start < s.length) {
    let end = s.length - 1;
    while (!isPalindrome(s, start, end)) end--;
    pieces++;
    start = end + 1;
  }
  return Math.max(0, pieces - 1);
}

console.log(minPalindromeCuts("aaabaa"));
```

```ts test
// Brute force: barcha bo'linishlar (memoizatsiyasiz, kichik satrlar uchun)
function bruteCuts(s: string): number {
  const isPal = (a: number, b: number) => {
    while (a < b) {
      if (s[a] !== s[b]) return false;
      a++;
      b--;
    }
    return true;
  };
  function go(start: number): number {
    if (start === s.length) return -1;
    let best = Infinity;
    for (let end = start; end < s.length; end++) {
      if (isPal(start, end)) best = Math.min(best, 1 + go(end + 1));
    }
    return best;
  }
  return Math.max(0, go(0));
}
check("\"aab\" -> 1", () => minPalindromeCuts("aab") === 1);
check("\"abaccd\" -> 2", () => minPalindromeCuts("abaccd") === 2);
check("\"aaabaa\" -> 1 (eng uzun prefiks emas, oxirgi bo'lak muhim)", () => minPalindromeCuts("aaabaa") === 1);
check("bitta belgi: 0", () => minPalindromeCuts("x") === 0);
check("bo'sh satr: 0", () => minPalindromeCuts("") === 0);
check("o'zi palindrom: 0", () => minPalindromeCuts("racecar") === 0);
check("hamma belgilar har xil: n - 1", () => minPalindromeCuts("abcdefg") === 6);
check("kichik tasodifiy satrlar brute force bilan mos (150 ta)", () => {
  let seed = 31337;
  const rand = (limit: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed % limit;
  };
  for (let t = 0; t < 150; t++) {
    const len = 1 + rand(12);
    let s = "";
    for (let i = 0; i < len; i++) s += "abc"[rand(3)];
    if (minPalindromeCuts(s) !== bruteCuts(s)) return false;
  }
  return true;
});
check("2000 ta 'a' belgisi: 0, tez", () => minPalindromeCuts("a".repeat(2000)) === 0);
check("2000 uzunlikdagi tasodifiy satr: markazdan kengayish bilan mos", () => {
  let seed = 99;
  const rand = (limit: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed % limit;
  };
  let s = "";
  for (let i = 0; i < 2000; i++) s += "ab"[rand(2)];
  const n = s.length;
  // Mustaqil yechim: markazdan kengayib cuts ni oldinga yangilash
  const cuts: number[] = [];
  for (let i = 0; i <= n; i++) cuts.push(i - 1);
  for (let center = 0; center < n; center++) {
    for (let radius = 0; center - radius >= 0 && center + radius < n && s[center - radius] === s[center + radius]; radius++) {
      cuts[center + radius + 1] = Math.min(cuts[center + radius + 1], cuts[center - radius] + 1);
    }
    for (let radius = 0; center - radius >= 0 && center + radius + 1 < n && s[center - radius] === s[center + radius + 1]; radius++) {
      cuts[center + radius + 2] = Math.min(cuts[center + radius + 2], cuts[center - radius] + 1);
    }
  }
  return minPalindromeCuts(s) === cuts[n];
});
```

Tahlil: `isPal` jadvali i kamayish tartibida to'ldiriladi, shu sababli (i+1, j-1) tayyor. `cuts[j]` hisobida oxirgi bo'lak s[i..j] palindrom bo'lgan hamma i ko'riladi; `isPal[0][j]` (prefiksning o'zi) bo'lsa kesish kerak emas. n = 2000 da jadval 4 million katak, hisob bir necha million amal.

## Qachon qo'llamaslik kerak

- **Faqat eng uzun palindromik qism satr kerak bo'lsa.** Markazdan kengayish O(1) xotira bilan ishlaydi va jadval qurishdan oddiyroq. O(n) kerak bo'lsa, Manacher (90-dars).
- **Satr juda uzun bo'lsa.** n = 10^5 da O(n^2) jadval ham vaqtga, ham xotiraga (10^10 katak) sig'maydi. Palindromik qism satr uchun Manacher yoki hash bilan binary search, subsequence uchun boshqa yondashuv kerak.
- **Palindrom emas, umumiy sinash kerak bo'lsa.** Bir nechta satr yoki ikki satr orasidagi masalalar uchun LCS va edit distance (72-dars) tabiiyroq.
- **Faqat palindrom ekanini tekshirish kerak bo'lsa.** Ikki pointer (10-dars) O(n) vaqt va O(1) xotira bilan hal qiladi, DP ortiqcha.
- **Sanash va modul.** Subsequence'lar soni tez o'sadi, natija odatda modul bo'yicha so'raladi; modul qo'shishni unutsangiz JavaScript sonlari 2^53 dan oshib aniqligini yo'qotadi (86-dars).

## Intervyuda

Tanib olish belgisi: "palindrom" yoki "teskari o'qilganda bir xil" so'zi va qism satr yoki qism ketma-ketlik haqida savol. Birinchi savol: "ketma-ketmi (substring) yoki belgilar tashlab ketilishi mumkinmi (subsequence)?" Bu ikki holat uchun yechim boshqa.

Masalalar (shartlarni ko'chirmay): "Longest Palindromic Substring", "Longest Palindromic Subsequence", "Palindromic Substrings" (sanash), "Palindrome Partitioning" va uning minimal kesish varianti, "Distinct Subsequences", "Valid Palindrome II", "Minimum Insertion Steps to Make a String Palindrome" (n - LPS).

Ko'p qilinadigan xatolar:

1. Substring va subsequence'ni aralashtirish.
2. `isPal` ni noto'g'ri tartibda to'ldirish (i o'sish), uzun palindromlar topilmaydi.
3. Juft uzunlikdagi palindromni unutish (markazdan kengayishda ikkita markaz turi kerak).
4. `j - i < 2` asos holatni tashlab ketish, `isPal[i+1][j-1]` ga noto'g'ri murojaat.
5. Minimal kesishlarda isPal jadvalini oldindan hisoblamaslik: O(n^3) bo'lib, TLE beradi.

Foydali kuzatish: "satrni palindrom qilish uchun minimal qo'shiladigan belgilar" masalasi n - LPS(s) ga teng: LPS ichiga kirmagan belgilarning har biri uchun juft qo'shiladi.

## Xulosa

- Substring (ketma-ket) va subsequence (tashlab ketish mumkin) uchun holat va rekurrensiya boshqa. Palindrom masalalari odatda [i, j] oraliq bo'yicha, ya'ni interval DP.
- `isPal[i][j] = s[i] === s[j] && (j - i < 2 || isPal[i+1][j-1])`: i kamayish tartibida to'ldiriladi. Vaqt va xotira O(n^2).
- Eng uzun palindromik subsequence: chetlar teng bo'lsa `dp[i+1][j-1] + 2`, aks holda `max(dp[i+1][j], dp[i][j-1])`. U LCS(s, teskari s) ga teng (72-dars).
- Markazdan kengayish O(n^2) vaqt va O(1) xotira bilan qism satr masalasini jadvalsiz yechadi; O(n) uchun Manacher (90-dars).
- Minimal kesishlar ikki DP birligi: `isPal` jadvali va `cuts[j] = min(cuts[i-1] + 1)`. Jadvalsiz O(n^3).
- Subsequence'lar sonini sanashda `dp[j] += dp[j-1]` j ni kamayish tartibida yangilanadi (bir belgi ikki marta ishlatilmaydi).
