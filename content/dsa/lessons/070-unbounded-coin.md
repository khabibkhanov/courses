---
n: 70
slug: unbounded-coin
title: "Unbounded knapsack va coin change"
summary: "Buyumlar cheksiz miqdorda bo'lgan knapsack va coin change: eng kam tanga soni (greedy [1, 3, 4] da xato qiladi, DP to'g'ri), summani yig'ish usullari soni va sikl tartibi ta'siri (kombinatsiyalar va ketma-ketliklar), unbounded knapsack, 0/1 dan farqi bitta sikl yo'nalishida, yetib bo'lmaydigan holatlar (Infinity), eng qisqa yo'l sifatida qarash, kesish narxi bor rod cutting mashqi."
duration: 55
sources:
  - id: cph
    note: "Dynamic programming bobi: coin problem (eng kam tanga soni va usullar soni), tartibli va tartibsiz usullarni sanash farqi, greedy algoritm ba'zi tanga tizimlarida ishlashi"
  - id: skiena
    note: "Dynamic Programming bobi: rekursiv formuladan jadvalga o'tish va greedy yondashuvni qarshi misol bilan tekshirish g'oyasi"
  - id: tih
    note: "Dynamic programming bo'limi: Coin Change masalasi va unga o'xshash 'cheksiz buyumli' masalalar"
quiz:
  - q: "Tangalar [1, 3, 4], summa 6. Eng katta tangadan boshlovchi greedy nechta tanga topadi va to'g'ri javob nechta?"
    options:
      - "2 va 2: ikkalasi bir xil"
      - "3 (4 + 1 + 1) va 3: greedy to'g'ri"
      - "3 (4 + 1 + 1), to'g'ri javob 2 (3 + 3): greedy mahalliy eng katta tangani olib, undan keyin yomon qoldiq qoldiradi"
      - "2 (3 + 3), to'g'ri javob 3"
    answer: 2
    explain: "Greedy 4 ni oladi, qoldiq 2 ni 1 + 1 bilan yopadi: 3 tanga. 3 + 3 esa 2 tanga. Jadvaldan: dp[6] = min(dp[5] + 1, dp[3] + 1, dp[2] + 1) = min(3, 2, 3) = 2. Tajribada 0..100 oralig'ida bu tizimda greedy 24 summada xato qildi, [1, 5, 10, 25] tizimida esa birortasida."
  - q: "Tangalar [1, 2, 5], summa 5. 'Ichki sikl tangalar bo'yicha, tashqi sikl summa bo'yicha' (ways[a] += ways[a - coin]) qanday son beradi?"
    options:
      - "9: tartibi hisobga olingan ketma-ketliklar soni"
      - "4: tangalar kombinatsiyalari soni"
      - "5: tangalar soni"
      - "1: faqat bitta usul"
    answer: 0
    explain: "Summa tashqarida bo'lsa, har bir a uchun oxirgi tanga har xil bo'lishi mumkin va {1, 2, 2}, {2, 1, 2}, {2, 2, 1} turli usul sifatida sanaladi: 1 1 2 3 5 9. Kombinatsiyalarda (4 ta: 5; 2+2+1; 2+1+1+1; 1x5) tashqi sikl tangalar bo'yicha, ichki sikl summa bo'yicha bo'lishi shart."
  - q: "Unbounded knapsack 1D massivida sig'im sikli qanday yuritiladi va 0/1 dan farqi nimada?"
    options:
      - "O'ngdan chapga, 0/1 bilan bir xil"
      - "Tartibsiz, hamma yo'nalish ishlaydi"
      - "O'ngdan chapga, lekin dp qiymatlari boshqacha boshlanadi"
      - "Chapdan o'ngga: dp[w - weight] allaqachon shu buyum bilan yangilangan va buyum yana ishlatilishi mumkin"
    answer: 3
    explain: "0/1 da dp[w - weight] eski qatorda qolishi kerak, shuning uchun o'ngdan chapga. Unbounded'da esa aynan yangilangan qiymat kerak: shu buyumni yana olish mumkin. Chapdan o'ngga yurish buni beradi. Ikki masala orasidagi farq faqat shu sikl yo'nalishi."
  - q: "n ta tanga turi va summa S bo'lsa, eng kam tanga DP ning vaqti nima va qachon yaramaydi?"
    options:
      - "O(S) va hech qachon yaramaydi"
      - "O(n * S), S = 10^9 bo'lganda massiv va vaqt sig'maydi (psevdopolinomial)"
      - "O(n log S), chunki har bir tangani binary search bilan topamiz"
      - "O(2^n), chunki har bir tanga to'plamini ko'rib chiqamiz"
    answer: 1
    explain: "S + 1 holat, har birida n ta tanga bilan o'tish: O(n * S). S ning qiymatiga chiziqli, bitlariga eksponensial (69-dars). S = 10^9 da massivning o'zi sig'maydi. O(2^n) brute force qism to'plam sanash bo'lardi, bu DP emas."
  - q: "Tangalar [2], summa 3. Nega dp massivini 0 bilan emas, Infinity bilan boshlaymiz (dp[0] dan tashqari)?"
    options:
      - "Infinity tezroq ishlaydi"
      - "JavaScript massivlari faqat Infinity bilan to'ldiriladi"
      - "Hali yetib bo'lmagan summalar 'ko'p tanga' emas, 'yo'q' bo'lishi kerak: 0 min'da g'olib chiqib, noto'g'ri natija chiqarardi"
      - "dp[0] ni belgilash uchun"
    answer: 2
    explain: "dp[3] da hech bir tanga mos kelmaydi (3 - 2 = 1 ga yetib bo'lmaydi). Boshlang'ich qiymat 0 bo'lsa, yetib bo'lmaydigan dp[1] 0 bo'lib qoladi va dp[3] noto'g'ri tanga soni (0 yoki dp[1] + 1 = 1) bo'lib chiqadi. Infinity bilan dp[3] Infinity bo'lib qoladi va biz -1 qaytaramiz. Tezlik yoki massiv xususiyati bunga aloqador emas."
  - q: "[1, 5, 10, 25] tizimida 0..100 oralig'ida greedy DP bilan mos keldi. Bu isbotmi?"
    options:
      - "Ha, 101 ta tekshiruv yetarli, har qanday summa uchun to'g'ri"
      - "Yo'q, bu faqat tekshirilgan oraliq uchun dalil: [1, 3, 4] da ham kichik summalar (1 dan 5 gacha) greedy bilan mos keladi va xato 6 da chiqadi"
      - "Ha, chunki tangalar soni kichik"
      - "Yo'q, chunki greedy hech qachon ishlamaydi"
    answer: 1
    explain: "[1, 3, 4] da 1..5 summalarida greedy to'g'ri (1, 2, 1, 1, 2 tanga), birinchi xato summa 6 da chiqadi. Tekshirilgan oraliqdan tashqarida buzilish bo'lishi mumkin. Tizim uchun greedy to'g'riligi alohida isbot yoki kengroq tekshiruv talab qiladi; DP esa har qanday tizim uchun to'g'ri."
task:
  title: "Kesish narxi bor rod cutting"
  prompt: |
    Uzunligi `n` bo'lgan yog'och arqon (rod) bor. U butun sonli uzunlikdagi bo'laklarga kesiladi. `prices[i]` - uzunligi `i + 1` bo'lgan bo'lakning narxi (`prices.length >= n`). Har bir kesish (arqonni ikki qismga ajratish) `cutCost` turadi. Arqonni umuman kesmaslik ham mumkin (bunda kesish narxi yo'q).

    `maxRevenue(prices, n, cutCost)` funksiyasini yozing: bo'laklar narxlari yig'indisidan kesishlar umumiy narxini ayirgandagi eng katta foydani qaytarsin. Bo'laklar soni k bo'lsa, kesishlar soni k - 1.

    Cheklovlar: 0 <= n <= 3000, 0 <= prices[i] <= 10^6, 0 <= cutCost <= 10^6. Vaqt O(n^2). n = 0 da javob 0.

    Misollar (prices = [1, 5, 8, 9, 10, 17, 17, 20]):
    - `maxRevenue(prices, 8, 0)` -> `22` (2 + 6: 5 + 17)
    - `maxRevenue(prices, 8, 1)` -> `21`
    - `maxRevenue(prices, 8, 100)` -> `20` (kesmaslik)
  lang: ts
  starter: |
    function maxRevenue(prices: number[], n: number, cutCost: number): number {
      // Hozircha kesish narxini hisobga olmaydi
      const best: number[] = new Array(n + 1).fill(0);
      for (let length = 1; length <= n; length++) {
        for (let piece = 1; piece <= length; piece++) {
          best[length] = Math.max(best[length], prices[piece - 1] + best[length - piece]);
        }
      }
      return best[n];
    }

    console.log(maxRevenue([1, 5, 8, 9, 10, 17, 17, 20], 8, 1));
  solution: |
    function maxRevenue(prices: number[], n: number, cutCost: number): number {
      const best: number[] = new Array(n + 1).fill(0);
      for (let length = 1; length <= n; length++) {
        for (let piece = 1; piece <= length; piece++) {
          const rest = length - piece;
          const cut = rest > 0 ? cutCost : 0;
          const candidate = prices[piece - 1] + best[rest] - cut;
          if (candidate > best[length]) best[length] = candidate;
        }
      }
      return best[n];
    }

    console.log(maxRevenue([1, 5, 8, 9, 10, 17, 17, 20], 8, 1));
  solutionNotes: |
    - Holat: `best[length]` - uzunligi `length` bo'lgan arqondan olinadigan eng katta foyda (kesish narxi hisobga olingan). O'tish: birinchi bo'lak uzunligi `piece` bo'lsin. Qolgan `rest = length - piece` uzunlik bo'sh bo'lsa, kesish yo'q: `prices[piece-1]`. Aks holda bitta kesish kerak: `prices[piece-1] - cutCost + best[rest]`.
    - Asos: `best[0] = 0`. Tartib: `length` o'sish tartibida. Javob: `best[n]`. Bu unbounded: bir xil uzunlikdagi bo'lakdan cheksiz olish mumkin.
    - Vaqt O(n^2), xotira O(n).
    - Nozik joy: `cutCost` ni faqat qolgan qism bo'sh bo'lmaganda ayiramiz. `best[rest]` ichida keyingi kesishlar narxi allaqachon hisoblangan, shuning uchun har bir kesish aynan bir marta sanaladi.
  checklist:
    - "n = 0 da 0 qaytadi"
    - "cutCost = 0 da oddiy rod cutting natijasini beradi"
    - "Kesish narxi katta bo'lsa, kesmasdan butun arqonni sotishni tanlaydi"
    - "Tasodifiy kichik kirishlarda rekursiv brute force bilan bir xil"
    - "n = 3000 da tez ishlaydi (O(n^2))"
---

## Muammo

Do'konda chek bor: 7 so'm uchun sizga tanga bilan qaytim berilishi kerak. Mavjud tangalar 1, 3 va 4 so'mlik, har biridan istalgancha. Eng kam tanga bilan qaytim berish usuli qanday? Bu coin change masalasi. Sodda fikr: "eng katta tangadan boshlab olamiz, qolganini keyingi tangalar bilan yopamiz" (greedy). Ko'p real pul tizimlarida ishlaydi, shuning uchun u to'g'ridek tuyuladi. Tekshirib ko'ramiz.

```ts run
let calls = 0;
// Brute force: qolgan summadan har bir tangani ayirib ko'ramiz
function minCoinsRec(coins: number[], amount: number): number {
  calls++;
  if (amount === 0) return 0;
  let best = Infinity;
  for (const coin of coins) {
    if (coin <= amount) best = Math.min(best, 1 + minCoinsRec(coins, amount - coin));
  }
  return best;
}

// Greedy: eng katta tangadan boshlab olamiz
function minCoinsGreedy(coins: number[], amount: number): number {
  const sorted = [...coins].sort((a, b) => b - a);
  let left = amount;
  let count = 0;
  for (const coin of sorted) {
    count += Math.floor(left / coin);
    left %= coin;
  }
  return left === 0 ? count : -1;
}

function minCoinsDp(coins: number[], amount: number): number[] {
  const dp: number[] = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a && dp[a - coin] + 1 < dp[a]) dp[a] = dp[a - coin] + 1;
    }
  }
  return dp;
}

const coins = [1, 3, 4];
console.log("greedy:", minCoinsGreedy(coins, 6), "dp:", minCoinsDp(coins, 6).join(" "));
console.log(minCoinsRec(coins, 6), "chaqiruvlar:", calls);
calls = 0;
console.log(minCoinsRec(coins, 25), "chaqiruvlar:", calls);
console.log("dp[25]:", minCoinsDp(coins, 25)[25]);

for (const system of [[1, 5, 10, 25], [1, 3, 4]]) {
  let mismatch = 0;
  let first = -1;
  for (let amount = 0; amount <= 100; amount++) {
    const dp = minCoinsDp(system, amount)[amount];
    if (minCoinsGreedy(system, amount) !== dp) {
      mismatch++;
      if (first === -1) first = amount;
    }
  }
  console.log(`[${system.join(",")}] amount 0..100: greedy xato ${mismatch}, birinchi: ${first}`);
}
```

```text
greedy: 3 dp: 0 1 2 1 1 2 2
2 chaqiruvlar: 24
7 chaqiruvlar: 229970
dp[25]: 7
[1,5,10,25] amount 0..100: greedy xato 0, birinchi: -1
[1,3,4] amount 0..100: greedy xato 24, birinchi: 6
```

Summa 6 uchun greedy 4 + 1 + 1 = 3 tanga topdi, to'g'ri javob 3 + 3 = 2 tanga. [1, 3, 4] tizimida 0..100 oralig'ida greedy 24 ta summada xato qildi (birinchisi 6), [1, 5, 10, 25] tizimida esa birortasida. Demak greedy ba'zi tangalar to'plami uchun to'g'ri, ba'zilari uchun yo'q va bu dastlab ko'rinmaydi.

Brute force rekursiya to'g'ri javob topadi (2), lekin 6 uchun 24 marta, 25 uchun 229 970 marta chaqiriladi. Chaqiruvlar daraxtida bir xil qoldiq summalar qayta-qayta uchraydi (66-dars). Aynan shu takrorlanish DP'ni talab qiladi.

## Asosiy g'oya

### Eng kam tanga soni

Holat nima bo'lishi kerak? Brute force rekursiyasining yagona parametri qolgan summa. Demak holat bitta son.

1. **State:** `dp[a]` - summa a ni yig'ish uchun kerak bo'lgan eng kam tanga soni. Yig'ib bo'lmasa `Infinity`.
2. **O'tish:** oxirgi tangani tanlaymiz. Har bir tanga `c <= a` uchun: `dp[a - c] + 1`. Ularning minimumi: `dp[a] = min(dp[a - c] + 1)`.
3. **Asos:** `dp[0] = 0` (bo'sh to'plam).
4. **Tartib:** `a` o'sish tartibida (har bir `a` o'zidan kichik summalarga tayanadi).
5. **Javob:** `dp[amount]`; `Infinity` bo'lsa `-1`.

Tangalar [1, 3, 4], summa 6 uchun jadval:

| a | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| dp[a] | 0 | 1 | 2 | 1 | 1 | 2 | 2 |
| hisob | asos | dp[0]+1 | dp[1]+1 | dp[0]+1 | dp[0]+1 | min(dp[4]+1, dp[2]+1, dp[1]+1) = min(2, 3, 2) | min(dp[5]+1, dp[3]+1, dp[2]+1) = min(3, 2, 3) |

Qo'lda tekshiramiz: `dp[2]`: tanga 1 mos (2 - 1 = 1), 3 va 4 katta, `dp[1] + 1 = 2`. `dp[3]`: tanga 3 mos, `dp[0] + 1 = 1`. `dp[5]`: tanga 1 beradi `dp[4] + 1 = 2`, tanga 3 beradi `dp[2] + 1 = 3`, tanga 4 beradi `dp[1] + 1 = 2`: minimum 2 (4 + 1 yoki 1 + 4). `dp[6]`: 1 beradi `dp[5] + 1 = 3`, 3 beradi `dp[3] + 1 = 2`, 4 beradi `dp[2] + 1 = 3`: minimum 2 (3 + 3). Kod chiqishi `0 1 2 1 1 2 2` bilan mos.

Murakkablik: `amount + 1` holat, har birida tangalar soni (m ta) o'tish: O(amount * m). Xotira O(amount). 25 summa uchun brute force 229 970 chaqiruv qilgan joyda DP 25 * 3 = 75 ta o'tish bajaradi.

### Unbounded knapsack

Coin change - unbounded knapsack'ning xususiy holi. 69-darsdagi 0/1 knapsack'da har bir buyum ko'pi bilan bir marta olinardi. Endi har bir turdan istalgancha olish mumkin (cheksiz zaxira). Holat soddalashadi: "birinchi i ta buyum" kerak emas, chunki buyumni qayta olish mumkin, faqat qolgan sig'im bor:

1. **State:** `dp[w]` - sig'imi w bo'lgan rukzakka joylash mumkin bo'lgan eng katta qiymat.
2. **O'tish:** `dp[w] = max(dp[w - weight] + value)` barcha buyumlar uchun (`weight <= w`).
3. **Asos:** `dp[0] = 0`. Tartib: w o'sish tartibida. Javob: `dp[W]`.

Yoki 0/1 jadvalidagi 1D siklni saqlab, yo'nalishni o'zgartirish mumkin: tashqi sikl buyumlar bo'yicha, ichki sikl w bo'yicha **chapdan o'ngga**. 0/1 da o'ngdan chapga yurardik, shunda `dp[w - weight]` eski qatorda qolardi. Bu yerda esa aynan yangilangan qiymat kerak, shuning uchun buyum qayta ishlatiladi. 69-darsda "xato" deb ko'rsatilgan sikl bu yerda to'g'ri.

### Usullar soni va sikl tartibi

Endi savol boshqa: summani tangalar bilan necha xil usulda yig'ish mumkin? Bu yerda ikki xil ma'noda sanash mumkin va ular turli javob beradi.

- **Kombinatsiyalar.** {1, 2, 2} va {2, 1, 2} bitta usul (tanga tartibi ahamiyatsiz).
- **Ketma-ketliklar.** {1, 2, 2} va {2, 1, 2} turli usul (tartib muhim).

Kodda farq faqat sikllar joyida. Kombinatsiyalar uchun **tashqi sikl tangalar bo'yicha**: har bir tanga turini bir marta, ketma-ket "qo'shamiz". Natija har tanga uchun jadval `ways` yangilanadi. Ketma-ketliklar uchun **tashqi sikl summa bo'yicha**: har bir summa uchun oxirgi tanga ixtiyoriy.

```ts run
// Kombinatsiyalar: tanga tartibi ahamiyatsiz ({1,2,2} va {2,1,2} bitta usul)
function waysCombinations(coins: number[], amount: number): number[][] {
  const snapshots: number[][] = [];
  const ways: number[] = new Array(amount + 1).fill(0);
  ways[0] = 1;
  snapshots.push([...ways]);
  for (const coin of coins) {
    for (let a = coin; a <= amount; a++) ways[a] += ways[a - coin];
    snapshots.push([...ways]);
  }
  return snapshots;
}

// Ketma-ketliklar: tanga tartibi muhim ({1,2,2} va {2,1,2} turli usul)
function waysSequences(coins: number[], amount: number): number[] {
  const ways: number[] = new Array(amount + 1).fill(0);
  ways[0] = 1;
  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a) ways[a] += ways[a - coin];
    }
  }
  return ways;
}

const snaps = waysCombinations([1, 2, 5], 5);
snaps.forEach((row, i) => console.log(i === 0 ? "boshlang'ich" : `tanga ${[1, 2, 5][i - 1]}`, row.join(" ")));
console.log("ketma-ketliklar:", waysSequences([1, 2, 5], 5).join(" "));
console.log(waysCombinations([1, 2, 5], 200).pop()![200], waysSequences([1, 2, 5], 30)[30]);

// Unbounded knapsack
type Item = { weight: number; value: number };
function unbounded(items: Item[], capacity: number): number {
  const dp: number[] = new Array(capacity + 1).fill(0);
  for (let w = 1; w <= capacity; w++) {
    for (const { weight, value } of items) {
      if (weight <= w) dp[w] = Math.max(dp[w], dp[w - weight] + value);
    }
  }
  return dp[capacity];
}
const items: Item[] = [{ weight: 3, value: 10 }, { weight: 4, value: 13 }, { weight: 5, value: 16 }];
console.log(unbounded(items, 9), unbounded(items, 10), unbounded(items, 2));
```

```text
boshlang'ich 1 0 0 0 0 0
tanga 1 1 1 1 1 1 1
tanga 2 1 1 2 2 3 3
tanga 5 1 1 2 2 3 4
ketma-ketliklar: 1 1 2 3 5 9
2081 5508222
30 33 0
```

Birinchi jadval qo'lda to'ldirilgan holda tekshirilgan. Boshida faqat `ways[0] = 1` (bo'sh usul). Faqat 1 tangasi bilan har summa bitta usul (1 + 1 + ... + 1). 2 tanga qo'shilgach `ways[a] += ways[a - 2]`: `ways[2] = 1 + 1 = 2` (1 + 1 va 2), `ways[4] = 1 + ways[2] = 3` (1111, 112, 22), `ways[5] = 1 + ways[3] = 1 + 2 = 3`. 5 tanga qo'shilgach `ways[5] += ways[0]`: 3 + 1 = 4: kombinatsiyalar 5; 2 + 2 + 1; 2 + 1 + 1 + 1; 1 + 1 + 1 + 1 + 1. Ketma-ketliklar uchun `ways[a] = sum ways[a - c]`: `ways[5] = ways[4] + ways[3] + ways[0] = 5 + 3 + 1 = 9`.

Nega sikl tartibi farq qiladi? Tangalar tashqi siklda bo'lsa, har bir tanga turi "qo'shilganda" oldingi turlar bilan hosil qilingan usullarga faqat bir tomonlama qo'shiladi: tanga 2 ni qo'shgach tanga 1 qaytib kelmaydi, shuning uchun {1, 2} va {2, 1} bitta usul sifatida sanaladi. Summa tashqi siklda bo'lsa, har bir `a` uchun oxirgi qo'yilgan tanga ixtiyoriy: turli oxirgi tangalar turli ketma-ketliklarni beradi.

Oxirgi qatorda `unbounded` jadvalini ko'ramiz: buyumlar (3, 10), (4, 13), (5, 16). Sig'im 9 uchun 3 + 3 + 3 = 30 (to'g'ri), sig'im 10 uchun 3 + 3 + 4 = 33 (5 + 5 = 32 dan yaxshi). Sig'im 2 ga hech narsa sig'maydi: 0.

## Chuqurroq: Infinity, grafga qarash va greedy

### Yetib bo'lmaydigan holatlar

Tangalar [2], summa 3: toq summaga 2 lik tangalar bilan yetib bo'lmaydi. `dp[3]` hisoblanganda `dp[1]` ko'riladi, u ham yetib bo'lmaydi. Boshlang'ich qiymat `Infinity` bo'lsa, `dp[1] + 1 = Infinity` va `dp[3]` `Infinity` bo'lib qoladi: natijani `-1` bilan almashtiramiz. Agar massivni 0 bilan boshlasak, yetib bo'lmaydigan `dp[1]` 0 bo'lib qoladi va `dp[3]` noto'g'ri qiymat oladi (masalan, `dp[1] + 1 = 1`). Xuddi shu sababdan `Infinity` o'rniga katta aniq son (masalan `amount + 1`) ishlatish ham mumkin: eng ko'pi bilan `amount` ta tanga (hammasi 1 so'm) kerak bo'ladi, shuning uchun `amount + 1` "yetib bo'lmaydi" belgisi bo'ladi.

Boshqa chekka holatlar: `amount = 0` da javob 0 (hech narsa kerak emas). Tanga qiymati 0 yoki manfiy bo'lsa, `a - c >= a`, tartib buziladi: bunday tangalarni oldindan filtrlash kerak.

### Eng qisqa yo'l sifatida

Coin change'ni graf sifatida ko'rish mumkin: tugunlar summalar 0..amount, har bir tanga `c` uchun `a` dan `a + c` ga yoy. Eng kam tanga = tugun 0 dan `amount` gacha eng kam yoyli yo'l. Bu BFS (53-dars) bilan ham yechiladi, vaqti O(amount * m): DP bilan bir xil. DP esa BFS'ning bu yerdagi tartibini sodda siklga aylantirib qo'ygan: graf yo'naltirilgan va siklsiz (yoylar faqat o'sish tomonga), shuning uchun summa tartibida yurish yetarli.

### Greedy qachon to'g'ri

[1, 5, 10, 25] tizimida greedy har qanday summa uchun optimal ekani ma'lum (bunday tizimlarni kanonik deyishadi), [1, 3, 4] da esa yo'q. Lekin bu bizning kodimizdan kelib chiqmaydi: u 0..100 oralig'ida 101 ta summani tekshirdi va birinchi tizimda xato topmadi, xolos. Bu faqat tekshirilgan oraliq uchun dalil, umumiy isbot emas. Greedy to'g'riligi tangalar tizimiga bog'liq va uni tekshirish uchun yo isbot, yo kengroq tekshiruv kerak. Amaliy qoida: tangalar ixtiyoriy bo'lsa, DP ishlating. Greedy'ni faqat tizim aniq ma'lum va isbotlangan bo'lsa ishlating (79-dars).

### DP bilan variantlar

- **Aniq tangalar soni cheklangan** (har turdan k ta): bu bounded knapsack, 0/1 ga keltiriladi yoki ikkilik ajratish bilan tezlashtiriladi. 0/1 dan farqi: har turdan bir nechta nusxa.
- **Eng ko'p tanga soni**: min o'rniga max, `Infinity` o'rniga `-Infinity`.
- **Natijani modul bo'yicha**: usullar soni tez o'sadi (summa 200 uchun 2081, ketma-ketliklar uchun summa 30 da 5 508 222). Ko'p masalalarda javob 10^9 + 7 modulida so'raladi (82-dars).
- **Yo'lni tiklash.** Qaysi tangalar olinganini bilish uchun `dp[a]` bilan birga qaysi tanga tanlanganini eslab qolamiz: `choice[a] = c`. Keyin `a` dan `choice[a]` ayirib yuramiz (78-dars).

## Misol: kesish narxi bor rod cutting

Klassik rod cutting: uzunligi n bo'lgan arqon, uzunlik bo'yicha narxlar jadvali. Arqonni bo'laklarga kesib, narxlar yig'indisini eng katta qilamiz. Bu unbounded knapsack: bo'lak uzunligi buyum og'irligi, narx buyum qiymati, arqon uzunligi sig'im, har bir uzunlikdan istalgancha bo'lak olish mumkin.

Biz masalani qiyinlashtiramiz: har bir kesish `cutCost` turadi. Bo'laklar soni k bo'lsa, kesishlar k - 1 ta. O'tish: birinchi bo'lakni `piece` uzunlikda kesib olamiz. Qolgan `rest = length - piece` bo'sh bo'lsa, kesish yo'q (butun arqon bitta bo'lak). Aks holda bitta kesish turadi:

`best[length] = max over piece: prices[piece - 1] + best[rest] - (rest > 0 ? cutCost : 0)`.

`best[rest]` ichida keyingi kesishlar narxi allaqachon hisoblangan, shuning uchun har bir kesish bir marta sanaladi. Misol: `prices = [1, 5, 8, 9, 10, 17, 17, 20]`, n = 8. Kesishsiz 20. 2 va 6 ga kesilsa 5 + 17 = 22, kesish narxi 1 bo'lsa 21, 100 bo'lsa kesish foyda bermaydi va javob 20.

### Mashq: maxRevenue

Starter kesish narxini hisobga olmaydi: `cutCost = 1` da 21 o'rniga 22 qaytaradi.

```ts run
function maxRevenue(prices: number[], n: number, cutCost: number): number {
  // Hozircha kesish narxini hisobga olmaydi
  const best: number[] = new Array(n + 1).fill(0);
  for (let length = 1; length <= n; length++) {
    for (let piece = 1; piece <= length; piece++) {
      best[length] = Math.max(best[length], prices[piece - 1] + best[length - piece]);
    }
  }
  return best[n];
}

console.log(maxRevenue([1, 5, 8, 9, 10, 17, 17, 20], 8, 1));
```

```ts test
function makeRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state;
  };
}
// Brute force rekursiya
function brute(prices: number[], n: number, cutCost: number): number {
  if (n === 0) return 0;
  let best = -Infinity;
  for (let piece = 1; piece <= n; piece++) {
    const rest = n - piece;
    best = Math.max(best, prices[piece - 1] + (rest > 0 ? brute(prices, rest, cutCost) - cutCost : 0));
  }
  return best;
}
const P = [1, 5, 8, 9, 10, 17, 17, 20];
check("n = 0: 0", () => maxRevenue(P, 0, 3) === 0);
check("n = 1: bitta bo'lak, kesish yo'q", () => maxRevenue(P, 1, 5) === 1);
check("kesish narxi 0: 22", () => maxRevenue(P, 8, 0) === 22);
check("kesish narxi 1: 21", () => maxRevenue(P, 8, 1) === 21);
check("kesish narxi 100: kesmaslik, 20", () => maxRevenue(P, 8, 100) === 20);
check("n = 4: kesish narxi 0 -> 10, 1 -> 9", () => maxRevenue(P, 4, 0) === 10 && maxRevenue(P, 4, 1) === 9);
check("300 ta tasodifiy kirish brute force bilan bir xil", () => {
  const rng = makeRng(3);
  for (let t = 0; t < 300; t++) {
    const n = rng() % 10;
    const prices: number[] = [];
    for (let i = 0; i < n; i++) prices.push(rng() % 30);
    const cutCost = rng() % 6;
    if (maxRevenue(prices, n, cutCost) !== brute(prices, n, cutCost)) return false;
  }
  return true;
});
check("n = 3000: O(n^2) vaqtda", () => {
  const prices: number[] = [];
  for (let i = 1; i <= 3000; i++) prices.push(i * 3 - (i % 7));
  return maxRevenue(prices, 3000, 5) === 8996;
});
```

Tahlil: ikkita sikl: uzunlik `length` o'sish tartibida, ichkarida birinchi bo'lak `piece`. Bu unbounded: `best[rest]` hisoblangan va shu uzunlikdagi bo'lak yana ishlatilishi mumkin. Kesish narxi faqat `rest > 0` bo'lganda ayriladi. Vaqt O(n^2), xotira O(n).

## Qachon qo'llamaslik kerak

- **Greedy isbotlangan tizim.** [1, 5, 10, 25] kabi tizimlarda greedy O(m) da javob beradi, DP ortiqcha. Faqat tizim ma'lum va isbot yoki keng tekshiruv bor bo'lsa.
- **Summa juda katta.** amount = 10^9 da DP massivi sig'maydi (psevdopolinomial, 69-dars). Tangalar kam va katta bo'lsa, boshqa usullar (masalan, katta tangalarni cheklab, qolganini DP) kerak.
- **Tangalar soni cheklangan.** Har tanga turidan faqat bir nechta nusxa bo'lsa, bu unbounded emas: bounded knapsack, jadval boshqacha.
- **Faqat mumkinmi?** Savol "yig'ib bo'ladimi" bo'lsa, boolean DP (`reachable[a]`) yetadi, sonlarni saqlash shart emas.
- **Natijani qaytarish kerak, lekin summa katta.** Yo'lni tiklash uchun qo'shimcha massiv kerak: xotira ikki baravar.

## Intervyuda

Coin change intervyuda eng ko'p so'raladigan DP masalalaridan biri. Savol uch xil ko'rinishda keladi: eng kam tanga soni, usullar soni (kombinatsiya), ketma-ketliklar soni. Aytish kerak bo'lgan narsalar:

- Greedy nega ishlamaydi: [1, 3, 4] va 6 qarshi misoli.
- Holat `dp[a]`, o'tish oxirgi tanga bo'yicha, asos `dp[0] = 0`, yetib bo'lmaydigan `Infinity`.
- Usullar sonida sikl tartibi: kombinatsiya uchun tashqi sikl tangalar. Bu eng ko'p xato qilinadigan joy.
- Vaqt O(amount * m), xotira O(amount).

Ko'p xatolar:

- `dp` ni 0 bilan boshlash (eng kam tanga uchun).
- Yetib bo'lmaydigan summani `-1` bilan belgilab, uni `min` ichida oddiy son sifatida ishlatish: `min` noto'g'ri g'olib chiqaradi.
- Javob `amount = 0` da 0 bo'lishini unutish.
- Kombinatsiya o'rniga ketma-ketlik sanash.
- Tangalarni tartiblab, "birinchi ishlagan tanga to'plami optimal" deb o'ylash.

Masala nomlari: "Coin Change", "Coin Change II", "Combination Sum IV", "Perfect Squares", "Minimum Cost For Tickets", "Integer Break".

## Xulosa

- Coin change va unbounded knapsack bir oila: har bir buyum cheksiz miqdorda, holat faqat qolgan summa yoki sig'im. `dp[a] = min(dp[a - c] + 1)`.
- Greedy ba'zi tizimlarda ([1, 5, 10, 25]) to'g'ri, [1, 3, 4] da yo'q: 6 uchun greedy 3, to'g'ri javob 2. Ixtiyoriy tangalar uchun DP ishlating.
- 0/1 va unbounded orasidagi farq 1D sikl yo'nalishida: 0/1 da o'ngdan chapga (buyum bir marta), unbounded'da chapdan o'ngga (buyum qayta ishlatiladi).
- Usullar sonini sanashda sikl tartibi ma'noni belgilaydi: tashqi sikl tangalar bo'lsa kombinatsiyalar ([1, 2, 5] va 5 uchun 4), tashqi sikl summa bo'lsa ketma-ketliklar (9).
- Yetib bo'lmaydigan summalar uchun `Infinity` (yoki `amount + 1`) ishlating, 0 emas; javobda `-1` qaytaring.
- Vaqt O(amount * m), xotira O(amount): psevdopolinomial, katta summalarda DP yaramaydi.
