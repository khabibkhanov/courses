---
n: 66
slug: dp-goyasi
title: "DP g'oyasi: memoization va tabulation"
summary: "Dinamik dasturlashning asosi: takrorlanuvchi kichik masalalar va optimal substructure, Fibonacci misolida eksponensial rekursiyadan chiziqli yechimgacha. Memoization (yuqoridan pastga) va tabulation (pastdan yuqoriga), DP ning beshta qismi (state, o'tish, asos, tartib, javob joyi), murakkablikni holatlar soni bilan hisoblash, rekursiya chuqurligi va xotirani qisqartirish, Pascal uchburchagi bilan nCk."
duration: 55
sources:
  - id: clrs
    note: "Dinamik dasturlash bobi: optimal substructure va overlapping subproblems shartlari, top-down with memoization va bottom-up usullarining taqqoslanishi"
  - id: erickson
    note: "Dinamik dasturlash bobi: DP ni takrorlanishsiz rekursiya sifatida o'rganish, avval rekursiv formula, keyin keshlash; Fibonacci misoli"
  - id: bellman-dp
    note: "Richard Bellman, Dynamic Programming (1957): ko'p bosqichli qaror masalalarini bosqichma-bosqich hal qilish nazariyasi; fan nomi shu kitob bilan bog'liq"
quiz:
  - q: "fibMemo(30) 59 marta chaqirildi, fibNaive(30) esa 2 692 537 marta. Farqning sababi nima?"
    options:
      - "Memoization rekursiyani siklga aylantirib, chaqiruvlar zanjirini yo'q qiladi"
      - "Har bir n uchun natija bir marta hisoblanadi, keyin u jadvaldan olinadi"
      - "Memoization `Map` tufayli har bir chaqiruvni O(1) dan ham tez bajaradi"
      - "Memoization juft n larni hisoblab, toqlarini ulardan chiqarib oladi"
    answer: 1
    explain: "Fibonacci uchun turli holatlar faqat n + 1 ta (0 dan n gacha). Memoization har birini bir marta hisoblaydi, qolgan chaqiruvlar kesh'dan javob qaytaradi: 2n - 1 chaqiruv. Memoization rekursiyani saqlab qoladi, siklga o'tish esa tabulation. `Map` tezligi chaqiruv narxiga tegishli, chaqiruvlar sonini o'zgartirmaydi."
  - q: "Quyidagilardan qaysi biri DP uchun mos emas, chunki kichik masalalar takrorlanmaydi?"
    options:
      - "Merge sort: har bir yarmini alohida saralash"
      - "Pascal uchburchagi orqali C(n, k) ni hisoblash"
      - "Fibonacci sonini rekursiv formula bilan topish"
      - "Zinapoyaga chiqish usullari sonini hisoblab chiqish"
    answer: 0
    explain: "Merge sort'da chap va o'ng yarmi har xil elementlardan iborat, bir xil kichik masala ikki marta uchramaydi: bu divide and conquer (33-dars), keshlash foyda bermaydi. Qolgan uchala masalada ham F(n) = F(n-1) + F(n-2) kabi o'tishlar bir xil kichik masalalarga qayta-qayta murojaat qiladi."
  - q: "fibMemoMod(200000) RangeError berdi, fibLoopMod(200000) esa javob qaytardi. Nega?"
    options:
      - "`Map` 200000 ta kalitni saqlay olmaydi va sig'im chegarasi oshib ketadi"
      - "Siklda modul amali har qadamda bajariladi, rekursiyada esa son toshib ketadi"
      - "Rekursiya chuqurligi n ga teng: call stack to'ladi, sikl stack'ni o'stirmaydi"
      - "Rekursiv funksiya o'zini ikki marta chaqirgani uchun vaqt limiti tugab qoladi"
    answer: 2
    explain: "Yuqoridan pastga yondashuvda fib(n) fib(n-1) ni, u fib(n-2) ni chaqiradi va hokazo: stack chuqurligi n. 200000 bu muhitda stack chegarasidan oshdi. Tabulation bir xil holatlarni o'sish tartibida sikl bilan to'ldiradi, stack kerak emas. Map muammo emas (kalitlar soni 200000 ga yetishidan oldin stack to'ladi), vaqt esa chiziqli."
  - q: "binomial(n, k) da bitta qator row ishlatilib, ichki sikl j ni o'ngdan chapga (j = min(i, k) dan 1 gacha) yuradi. Chapdan o'ngga yursak nima bo'ladi?"
    options:
      - "Natija o'zgarmaydi: qo'shish kommutativ, tartibning ahamiyati yo'q"
      - "row[j - 1] allaqachon yangilangan bo'ladi va yig'indi xato chiqadi"
      - "Sikl cheksiz ishlaydi: j yuqori chegaraga yetib bora olmay qoladi"
      - "row[0] ustidan yozib yuboriladi va hamma qiymat nolga aylanadi"
    answer: 1
    explain: "Yangi row[j] = eski row[j] + eski row[j-1] bo'lishi kerak. Chapdan o'ngga yursak, row[j-1] ni biz bir qadam oldin yangilab bo'lganmiz, ya'ni eski qiymat o'rniga yangisini qo'shamiz va C(n-1, k-1) o'rniga C(n, k-1) hisobga kiradi. O'ngdan chapga yursak row[j-1] hali eski. Bu 1D DP'da tartib masalasining birinchi namunasi (69-darsda knapsack bilan qaytamiz)."
  - q: "DP yechimining vaqti uchun to'g'ri umumiy formula qaysi?"
    options:
      - "Holatlar soni * bitta holatdagi o'tishlar narxi"
      - "Holatlar soni, o'tishlar narxi esa hisobga kirmaydi"
      - "Kirish hajmining kvadrati, holat qanday bo'lmasin"
      - "Rekursiya chuqurligi * tarmoqlanishlar soni"
    answer: 0
    explain: "Har bir holat bir marta hisoblanadi (memoization yoki jadval tufayli), uni hisoblash uchun o'tishlar soniga teng ish qilinadi. Fibonacci: n + 1 holat, har birida 2 ta qo'shiluvchi: O(n). Pascal: n * k holat, har birida bitta qo'shish: O(nk). Rekursiya chuqurligini tarmoqlanishga ko'paytirish DP vaqtini bermaydi."
  - q: "Quyidagi holatlardan qaysi birida memoization (yuqoridan pastga) tabulation'dan afzal bo'lishi mumkin?"
    options:
      - "Barcha holatlar albatta kerak va ularning tartibi aniq bo'lsa"
      - "n = 10^6 va rekursiya chuqurligi ham n ga teng bo'lsa"
      - "Oxirgi ikki holat yetarli va xotira O(1) bo'lishi shart bo'lsa"
      - "Holatlarning kichik qismigagina murojaat qilinadigan bo'lsa"
    answer: 3
    explain: "Memoization faqat javobga olib keladigan holatlarni hisoblaydi, tabulation esa butun jadvalni to'ldiradi. Ba'zi masalalarda holatlarning ko'pi hech qachon kerak bo'lmaydi. Qolgan uchala holat tabulation foydasiga: tartib aniq, chuqurlik katta yoki xotira O(1) kerak (rolling variables)."
task:
  title: "Pascal uchburchagi: nCk ni DP bilan hisoblash"
  prompt: |
    `binomial(n, k)` funksiyasini yozing: n ta elementdan k tasini tanlash usullari soni C(n, k). Formula (faktoriallar) emas, DP bilan: C(n, 0) = C(n, n) = 1 va C(n, k) = C(n-1, k-1) + C(n-1, k).

    Sodda rekursiya bir xil C(a, b) larni juda ko'p marta hisoblaydi. Vaqt O(n * k) bo'lsin.

    Cheklovlar: 0 <= n <= 50, k har qanday butun son. k < 0 yoki k > n bo'lsa javob 0. Javob 2^53 dan kichik.

    Misollar:
    - `binomial(5, 2)` -> `10`
    - `binomial(10, 0)` -> `1`
    - `binomial(4, 7)` -> `0`
  lang: ts
  starter: |
    function binomial(n: number, k: number): number {
      // Hozircha har doim 0 qaytaradi
      return 0;
    }

    console.log(binomial(5, 2));
  solution: |
    function binomial(n: number, k: number): number {
      if (k < 0 || k > n) return 0;
      const row: number[] = new Array(k + 1).fill(0);
      row[0] = 1;
      for (let i = 1; i <= n; i++) {
        for (let j = Math.min(i, k); j >= 1; j--) {
          row[j] += row[j - 1];
        }
      }
      return row[k];
    }

    console.log(binomial(5, 2));
  solutionNotes: |
    - Holat: `row[j]` joriy qator i uchun C(i, j). O'tish: `row[j] = row[j] + row[j - 1]` (eski qiymatlar). Asos: `row[0] = 1`. Tartib: i = 1..n, ichida j o'ngdan chapga. Javob: oxirida `row[k]`.
    - Vaqt O(n * k), xotira O(k). Faqat 0..k ustunlar kerak, chunki C(i, j) faqat j - 1 va j ga tayanadi.
    - Nozik joy: j ni o'ngdan chapga yuritish shart, aks holda `row[j - 1]` yangilangan bo'lib qoladi. `j <= i` sharti C(i, j) = 0 (j > i) holatlarini o'tkazib yuboradi.
    - k > n yoki k < 0 ni boshida qaytaramiz, `new Array(k + 1)` manfiy uzunlik bermasligi uchun.
  checklist:
    - "k < 0 va k > n da 0 qaytadi"
    - "k = 0 va k = n da 1 qaytadi"
    - "binomial(50, 25) to'g'ri chiqadi (butun sonlarda aniq)"
    - "O(n * k) vaqtda ishlaydi, qayta hisoblash yo'q"
---

## Muammo

Fibonacci sonini hisoblash uchun eng tabiiy kod formulaning o'zini yozishdir: `fib(n) = fib(n - 1) + fib(n - 2)`. Kod to'g'ri, ammo narxi hayratlanarli. Quyida bu kod bilan uning bitta o'zgarishli varianti yonma-yon turibdi: ikkalasi chaqiruvlar sonini sanaydi.

```ts run
function fibNaive(n: number, stats: { calls: number }): number {
  stats.calls++;
  if (n < 2) return n;
  return fibNaive(n - 1, stats) + fibNaive(n - 2, stats);
}

function fibMemo(n: number, memo: Map<number, number>, stats: { calls: number }): number {
  stats.calls++;
  if (n < 2) return n;
  const cached = memo.get(n);
  if (cached !== undefined) return cached;
  const result = fibMemo(n - 1, memo, stats) + fibMemo(n - 2, memo, stats);
  memo.set(n, result);
  return result;
}

for (const n of [10, 20, 30]) {
  const naive = { calls: 0 };
  const memo = { calls: 0 };
  const a = fibNaive(n, naive);
  const b = fibMemo(n, new Map(), memo);
  console.log(`n=${n} fib=${a} bir xil=${b === a} naiveCalls=${naive.calls} memoCalls=${memo.calls}`);
}
```

```text
n=10 fib=55 bir xil=true naiveCalls=177 memoCalls=19
n=20 fib=6765 bir xil=true naiveCalls=21891 memoCalls=39
n=30 fib=832040 bir xil=true naiveCalls=2692537 memoCalls=59
```

n = 30 uchun sodda kod 2 692 537 marta chaqiriladi, ikkinchisi 59 marta. n ga 10 qo'shsak, birinchi son 123 baravar o'sadi (21 891 dan 2 692 537 gacha), ikkinchisi esa 20 taga ko'payadi. Birinchisi eksponensial, ikkinchisi chiziqli. Natijalar bir xil, farq faqat bitta qatorda: `memo`.

Real hayotda ham xuddi shu naqsh uchraydi. Buyurtmani qismlarga bo'lib yetkazishning eng arzon narxi, matnni xatosiz so'zlarga ajratishning usullari soni, ikki fayl orasidagi farq: har birida "katta masalani kichik masalalardan yig'amiz, kichik masalalar esa o'zaro ko'p bor takrorlanadi". Bu darsda shu holatni tanib olish va uni to'g'ri jadvalga aylantirishni o'rganamiz. Keyingi 12 darsning hammasi shu g'oyaning variantlari.

## Asosiy g'oya

### Nima takrorlanyapti

`fibNaive(5)` chaqiruvlar daraxtini chizamiz. Tugunlar `F(n)`, yoylar chaqiruvlar.

```mermaid
graph TD
  A["F(5)"] --> B["F(4)"]
  A --> C["F(3)"]
  B --> D["F(3)"]
  B --> E["F(2)"]
  C --> F["F(2)"]
  C --> G["F(1)"]
  D --> H["F(2)"]
  D --> I["F(1)"]
  E --> J["F(1)"]
  E --> K["F(0)"]
  F --> L["F(1)"]
  F --> M["F(0)"]
  H --> N["F(1)"]
  H --> O["F(0)"]
```

Bu daraxtda 15 tugun bor, lekin turli masalalar atigi 6 ta: F(0) dan F(5) gacha. F(3) ikki marta, F(2) uch marta hisoblanyapti. n o'sganda takrorlanish ham ko'payadi, chunki F(n) uchun tugunlar soni 2 * F(n + 1) - 1 ga teng (n = 30 da 2 692 537 shundan). Bu kuzatish DP ning birinchi sharti:

- **Overlapping subproblems (takrorlanuvchi kichik masalalar):** rekursiya daraxtidagi turli tugunlar bir xil kichik masalani hal qiladi, turli kichik masalalar soni esa daraxt hajmidan ancha kam.

Ikkinchi shart:

- **Optimal substructure (optimal tuzilma):** katta masalaning optimal javobi kichik masalalarning optimal javoblaridan yig'iladi. Fibonacci'da bu oddiy: F(n) to'g'ridan-to'g'ri F(n-1) va F(n-2) dan formula bilan chiqadi. Keyingi darslarda "eng kam tanga", "eng katta qiymat" kabi optimallashtirish masalalari uchun bu shart muhimroq bo'ladi.

Ikkala shart bajarilsa, har bir kichik masalani bir marta hisoblab, javobini saqlab qo'yish yetadi. Bu dinamik dasturlash (DP).

### Memoization: yuqoridan pastga

Yuqoridagi `fibMemo` nima qilganini ko'ring: funksiya avval `memo` da javob bormi tekshiradi. Bo'lsa qaytaradi, bo'lmasa hisoblab saqlaydi. Rekursiya o'zgarmaydi, faqat ikki qator qo'shildi. Bu **memoization** (memo-ga yozib qo'yish, "eslab qolish"): masalani yuqoridan, ya'ni katta kirishdan boshlab kichikka tushamiz, javoblarni esa kesh'da saqlaymiz.

Afzalligi: rekursiv formula tayyor bo'lsa, o'tkazish juda oson va faqat kerak bo'lgan holatlar hisoblanadi.

### Tabulation: pastdan yuqoriga

Ikkinchi yo'l: rekursiyadan butunlay voz kechamiz. Holatlarning tartibini o'zimiz belgilaymiz: avval eng kichiklari (F(0), F(1)), keyin ularga tayanuvchilar. Natijalarni jadvalga (massivga) yozamiz. Bu **tabulation**.

n = 8 uchun jadvalni qo'lda to'ldiramiz. `dp[i]` = F(i):

| i | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| dp[i] | 0 | 1 | 1 | 2 | 3 | 5 | 8 | 13 | 21 |
| hisob | asos | asos | 0+1 | 1+1 | 1+2 | 2+3 | 3+5 | 5+8 | 8+13 |

Har bir katak faqat chap tomondagi ikkita katakka bog'liq, shuning uchun chapdan o'ngga yursak, kerakli qiymatlar har doim tayyor.

### DP yechimining beshta qismi

Har DP masalasida shu beshta narsani aniq yozib chiqamiz. Bu kursning keyingi hamma darslarida takrorlanadi:

1. **State (holat):** `dp[i]` nimani anglatadi. Fibonacci'da: `dp[i]` - i-Fibonacci soni.
2. **O'tish (transition):** holat qanday qilib kichik holatlardan chiqadi. `dp[i] = dp[i-1] + dp[i-2]`.
3. **Asos (base case):** o'tishsiz javobi ma'lum bo'lgan holatlar. `dp[0] = 0`, `dp[1] = 1`.
4. **Tartib:** holatlarni qaysi tartibda to'ldiramiz, shunda har bir holat o'ziga kerakli holatlardan keyin hisoblansin. Bu yerda `i` o'sish tartibida.
5. **Javob joyi:** natija jadvalning qaysi katagida. Bu yerda `dp[n]`.

Beshtadan biri noaniq qolsa, kod ham noaniq chiqadi. Masalan, holatning ma'nosini aytolmasangiz, o'tishni to'g'ri yozolmaysiz.

### Kod: tabulation va xotirani qisqartirish

```ts run
function fibTable(n: number): number[] {
  const dp: number[] = new Array(n + 1).fill(0);
  if (n >= 1) dp[1] = 1;
  for (let i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
  return dp;
}

function fibTwoVars(n: number): number {
  if (n < 2) return n;
  let prev = 0;
  let cur = 1;
  for (let i = 2; i <= n; i++) {
    const next = prev + cur;
    prev = cur;
    cur = next;
  }
  return cur;
}

console.log(fibTable(8).join(" "));
console.log(fibTwoVars(50));
console.log(fibTable(50)[50] === fibTwoVars(50));
```

```text
0 1 1 2 3 5 8 13 21
12586269025
true
```

`fibTable(8)` qo'lda to'ldirgan jadvalimizga mos. `fibTwoVars` jadvalning faqat oxirgi ikki katagini saqlaydi: `dp[i]` faqat `dp[i-1]` va `dp[i-2]` ga tayanadi, undan oldingilar endi kerak emas. Xotira O(n) dan O(1) ga tushdi, vaqt o'zgarmadi. Bu texnikani 78-darsda har xil masalalarda ko'ramiz.

## Chuqurroq: murakkablik, chuqurlik va shartlar

### Murakkablik: holatlar soni ko'paytirilgan o'tish narxi

DP ning vaqt bahosi bitta qoidaga tayanadi: har bir holat bir marta hisoblanadi, hisoblash uchun esa uning o'tishlari soniga teng ish qilinadi.

**Vaqt = (turli holatlar soni) * (bitta holat uchun o'tishlar narxi).**

Fibonacci: n + 1 holat, har birida bitta qo'shish: O(n). Pascal uchburchagi (pastdagi mashq): (n + 1) * (k + 1) gacha holat, har birida bitta qo'shish: O(n * k). Keyingi darslarda bu formula doim ishlatiladi: n * W holatli knapsack O(n * W), ikki satr uzunliklari m va n bo'lgan LCS O(m * n). Memoization'da ham xuddi shunday: kesh bo'lgani uchun holat ikkinchi marta hisoblanmaydi, unga keyingi murojaatlar esa kesh'dan O(1) da javob oladi.

Eksponensial rekursiya shundan kelib chiqadi: daraxtdagi tugunlar soni holatlar sonidan juda katta, chunki bir holat ko'p marta hisoblanyapti. `fib(30)` uchun 31 holat va 2 692 537 tugun.

### Memoization va tabulation: qachon qaysi

Ikkala usul bir xil holatlarni va bir xil o'tishni ishlatadi. Farqlar amaliy:

| Mezon | Memoization | Tabulation |
|---|---|---|
| Yozish | Rekursiv formula bevosita ko'chadi | Tartibni o'zingiz aniqlaysiz |
| Hisoblanadigan holatlar | Faqat javobga kerak bo'lganlari | Hammasi |
| Rekursiya chuqurligi | Chuqur bo'lishi mumkin | Yo'q |
| Xotirani qisqartirish | Qiyin | Oson (oxirgi qatorlarni saqlash) |
| Doimiy ko'paytuvchi | Chaqiruvlar va Map narxi | Massiv, tezroq |

Chuqurlik muammosini kod bilan ko'ramiz. Ikkala funksiya ham Fibonacci'ni 10^9 + 7 moduli bo'yicha hisoblaydi (sonlar kattalashib ketmasligi uchun):

```ts run
const MOD = 1_000_000_007;

// Yuqoridan pastga: rekursiya chuqurligi n ga teng
function fibMemoMod(n: number, memo: Map<number, number>): number {
  if (n < 2) return n;
  const cached = memo.get(n);
  if (cached !== undefined) return cached;
  const result = (fibMemoMod(n - 1, memo) + fibMemoMod(n - 2, memo)) % MOD;
  memo.set(n, result);
  return result;
}

// Pastdan yuqoriga: rekursiya yo'q
function fibLoopMod(n: number): number {
  let prev = 0;
  let cur = 1;
  for (let i = 2; i <= n; i++) {
    const next = (prev + cur) % MOD;
    prev = cur;
    cur = next;
  }
  return n === 0 ? 0 : cur;
}

console.log("n=1000:", fibMemoMod(1000, new Map()), fibLoopMod(1000));
try {
  console.log(fibMemoMod(200000, new Map()));
} catch (err) {
  console.log("n=200000 memo:", err instanceof RangeError ? "RangeError" : "boshqa xato");
}
console.log("n=200000 loop:", fibLoopMod(200000));
```

```text
n=1000: 517691607 517691607
n=200000 memo: RangeError
n=200000 loop: 216653165
```

n = 1000 da ikkalasi bir xil. n = 200000 da memoization call stack'ni to'ldiradi (32-darsda rekursiya chuqurligi haqida), sikl esa bemalol ishlaydi. Shuning uchun n 10^5 dan oshishi mumkin bo'lgan masalalarda tabulation xavfsizroq. Holatlarning tartibi aniq bo'lsa, tabulation'ni tanlang; formulani tez yozib, avval to'g'riligini tekshirmoqchi bo'lsangiz, memoization'dan boshlang.

### Sodda yechimdan DP'ga yo'l

Intervyuda ham, ishda ham ishonchli yo'l shunday:

1. Brute force rekursiyani yozing. Parametrlari nima (bu holat), funksiya nimani qaytaradi (bu holatning javobi).
2. Parametrlar to'plamini sanang: turli parametrlar kombinatsiyasi nechta? Daraxt tugunlaridan ancha kam bo'lsa, takrorlanish bor.
3. Memoization qo'shing.
4. Kerak bo'lsa, tartibni aniqlab tabulation'ga o'ting va xotirani qisqartiring.

Erickson DP ni aynan shunday o'rgatadi: avval rekursiya, uni to'g'ri yozish asosiy qadam, keyin keshlash mexanik.

### Optimal substructure har doim ham bor emas

Ikkinchi shartni unutmang. Grafda ikki tugun orasidagi eng uzun oddiy yo'l (tugunlar takrorlanmaydi) masalasida kichik masalalarning optimal javoblarini qo'shib bo'lmaydi: bir qismda ishlatilgan tugunlar boshqa qismga xalaqit beradi. Shuning uchun DP bu masalaga to'g'ridan-to'g'ri qo'llanmaydi. Eng qisqa yo'l (58-dars) esa optimal tuzilmaga ega: eng qisqa yo'lning har bir bo'lagi o'zi ham eng qisqa.

### "Dynamic programming" nomi haqida

Bellman 1950-yillarda ko'p bosqichli qaror qabul qilish masalalarini o'rgangan va 1957-yilda "Dynamic Programming" kitobini nashr qilgan. Atamadagi "programming" kod yozish emas: u "reja tuzish", "jadval to'ldirish" ma'nosida (xuddi "linear programming" kabi). Shuning uchun nomni tom ma'noda tushunmang.

## Misol: Pascal uchburchagi bilan C(n, k)

Kombinatsiyalar soni C(n, k) = n elementdan k tasini tanlash usullari. Rekursiv ifoda: oxirgi elementni tanlaymiz yoki tanlamaymiz.

- Tanlasak: qolgan n - 1 dan k - 1 tasini tanlash kerak: C(n-1, k-1).
- Tanlamasak: qolgan n - 1 dan k tasini tanlash: C(n-1, k).

Demak C(n, k) = C(n-1, k-1) + C(n-1, k), asos: C(n, 0) = C(n, n) = 1. Bu Fibonacci'dan farqli ikki parametrli holat: `(n, k)`. Beshta qism:

1. **State:** C(i, j) = i elementdan j tasini tanlash usullari.
2. **O'tish:** C(i, j) = C(i-1, j-1) + C(i-1, j).
3. **Asos:** C(i, 0) = 1; j > i bo'lsa 0.
4. **Tartib:** i o'sish tartibida (har bir qator avvalgisiga tayanadi).
5. **Javob:** C(n, k).

`binomialRec` sodda rekursiya, `binomialRows` esa jadvalni qator-qator to'ldiradi (har bir qatorda faqat 0..k ustunlar kerak, chunki C(i, j) faqat j - 1 va j ustunlarga tayanadi).

```ts run
let calls = 0;
function binomialRec(n: number, k: number): number {
  calls++;
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;
  return binomialRec(n - 1, k - 1) + binomialRec(n - 1, k);
}

function binomialRows(n: number, k: number): number[][] {
  const rows: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const row: number[] = [];
    for (let j = 0; j <= Math.min(i, k); j++) {
      row.push(j === 0 || j === i ? 1 : rows[i - 1][j - 1] + rows[i - 1][j]);
    }
    rows.push(row);
  }
  return rows;
}

console.log(binomialRec(20, 10), "chaqiruvlar:", calls);
const rows = binomialRows(6, 3);
for (const row of rows) console.log(row.join(" "));
console.log("holatlar:", rows.reduce((sum, row) => sum + row.length, 0));
console.log("C(20, 10) holatlari:", binomialRows(20, 10).reduce((sum, row) => sum + row.length, 0));
```

```text
184756 chaqiruvlar: 369511
1
1 1
1 2 1
1 3 3 1
1 4 6 4
1 5 10 10
1 6 15 20
holatlar: 22
C(20, 10) holatlari: 176
```

C(20, 10) = 184 756 ni topish uchun sodda rekursiya 369 511 marta chaqirildi: har bir barg chaqiruv 1 qaytaradi va barglar yig'indisi javobni beradi, shuning uchun barglar soni javobga teng (184 756), jami tugunlar 2 * 184 756 - 1. Jadval esa atigi 176 ta holat saqlaydi. Qo'lda kuzatamiz: i = 6 qator `1 6 15 20` C(6, 0), C(6, 1), C(6, 2), C(6, 3) ga teng, va 20 = 10 + 10 (i = 5 qatorning `10 10` qismi). Pascal uchburchagining har bir soni uning ustidagi ikkita sonning yig'indisi, bu o'tish formulasining o'zi.

### Mashq: binomial(n, k)

Yuqoridagi `binomialRows` butun jadvalni saqlaydi. Siz bitta qator yetarli ekanini ko'rsating: xotira O(k), vaqt O(n * k). Eslatma: ichki sikl yo'nalishi muhim (viktorinadagi savolga qarang).

```ts run
function binomial(n: number, k: number): number {
  // Hozircha har doim 0 qaytaradi
  return 0;
}

console.log(binomial(5, 2));
```

```ts test
check("binomial(5, 2) = 10", () => binomial(5, 2) === 10);
check("k = 0 da 1", () => binomial(10, 0) === 1 && binomial(0, 0) === 1);
check("k = n da 1", () => binomial(10, 10) === 1 && binomial(1, 1) === 1);
check("k > n yoki k < 0 da 0", () => binomial(4, 7) === 0 && binomial(4, -1) === 0);
check("binomial(30, 15) = 155117520", () => binomial(30, 15) === 155117520);
check("binomial(50, 25) = 126410606437752", () => binomial(50, 25) === 126410606437752);
check("simmetriya C(40, 13) = C(40, 27)", () => binomial(40, 13) === binomial(40, 27));
check("Pascal tengligi C(30, 11) = C(29, 10) + C(29, 11)", () => binomial(30, 11) === binomial(29, 10) + binomial(29, 11));
```

Tahlil: `row[j]` joriy qatorning j-ustuni. Yangi qatorga o'tishda `row[j] += row[j - 1]` bajariladi: o'ng tomondan chapga yursak, `row[j - 1]` hali oldingi qatorniki bo'lib turadi. Javob `row[k]`. Murakkablik O(n * k), xotira O(k).

## Qachon qo'llamaslik kerak

- **Kichik masalalar takrorlanmasa.** Merge sort, quick sort, binary search: kichik masalalar bir-biri bilan kesishmaydi. Kesh'ga hech narsa qaytmaydi, faqat xotira sarflanadi. Bunday masalalarga divide and conquer (33-dars) mos.
- **Greedy yetsa.** Ba'zi optimallashtirish masalalarida har qadamda eng yaxshi mahalliy tanlov global optimumga olib boradi (79-dars). Unda DP ortiqcha: jadval va o'tishlarsiz tezroq va sodda yechim bor. Asosiysi, greedy to'g'riligini isbotlay olish.
- **Holatlar soni juda katta bo'lsa.** n * W jadvalda W = 10^9 bo'lsa, xotira ham, vaqt ham yetmaydi. Holat ichiga guruh yoki to'plam kiritsangiz (bitmask, 76-dars), holatlar 2^n gacha o'sishi mumkin: n = 25 gacha ishlaydi, n = 60 da yo'q.
- **Yopiq formula bor.** Fibonacci uchun matritsa darajasi O(log n) beradi, C(n, k) uchun faktoriallar va modulli teskari (84-dars). Aniq formula bor joyda butun jadval kerak emas.
- **Optimal tuzilma yo'q.** Yuqorida ko'rsatilgan eng uzun oddiy yo'l kabi masalalarda DP g'oyasi to'g'ridan-to'g'ri ishlamaydi.
- **Float natijali qiymatlar.** F(79) dan boshlab Fibonacci sonlari 2^53 dan oshadi va `number` aniqligini yo'qotadi. Natijani modul bilan olish yoki BigInt kerak (86-dars).

## Intervyuda

DP masalasini tanib olish belgilari:

- "Necha usul bor", "eng kam / eng ko'p qancha", "mumkinmi" kabi savol va har qadamda bir nechta tanlov.
- Brute force rekursiya aniq eksponensial, lekin parametrlar kombinatsiyasi kichik (n, W, indeks, qoldiq).
- Kirish chegaralari n <= 1000-5000 yoki n * W <= 10^7 kabi: bu polinomial jadval ishora qiladi.

Tavsiya etiladigan javob tartibi: brute force rekursiya, uning daraxtidagi takrorni ko'rsating, memoization, keyin tabulation va oxirida xotirani qisqartirish. Interviewer ko'pincha aynan shu yo'lni ko'rishni xohlaydi.

Ko'p qilinadigan xatolar: holat ma'nosini aytmasdan kod yozish, asos holatlarni unutish (`dp[0]`, bo'sh kirish), tartibni buzish (kerakli holat hali to'ldirilmagan), memoization'da natija `0` ni "hali hisoblanmagan" deb o'qish (`if (memo[n])` o'rniga `!== undefined` yoki `has` ishlating).

Klassik masalalar: "Fibonacci Number", "Climbing Stairs", "N-th Tribonacci Number", "Pascal's Triangle" (67-darsda zinapoya va boshqa 1D masalalar).

## Xulosa

- DP ikki shartda ishlaydi: kichik masalalar takrorlanadi (overlapping subproblems) va katta javob kichiklaridan yig'iladi (optimal substructure).
- Memoization rekursiyaga kesh qo'shadi (yuqoridan pastga), tabulation holatlarni tartib bilan jadvalga yozadi (pastdan yuqoriga). Ikkalasi bir xil holat va o'tishlarni ishlatadi.
- Har DP masalasida beshtasini yozing: holat ma'nosi, o'tish, asos, to'ldirish tartibi, javob joyi.
- Vaqt = turli holatlar soni * bitta holat uchun o'tishlar narxi. Fibonacci: O(n), Pascal: O(n * k). Eksponensial rekursiya shu bahodan juda katta daraxt hajmidan kelib chiqadi.
- Memoization chuqur rekursiya tufayli RangeError berishi mumkin, tabulation berilmaydi. Faqat oxirgi qatorlar kerak bo'lsa, xotira qisqartiriladi.
- DP har doim kerak emas: takrorlanish yo'q bo'lsa divide and conquer, greedy isbotlansa greedy yaxshiroq.
