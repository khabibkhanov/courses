---
n: 38
slug: bitmask-subset
title: "Bitmask bilan subset'larni sanab chiqish"
summary: "Subset'ni butun son bilan ifodalash: 0 dan 2^n - 1 gacha hamma maskani sikl bilan ko'rish, to'plam amallari bit operatorlari bilan, lowbit orqali O(1) da subset yig'indisi (dp[mask]), mask'ning submask'larini (sub - 1) & mask bilan sanash va 3^n isboti, Gray kodi. n chegarasi va JavaScript'dagi 32-bit tuzoqlari."
duration: 60
sources:
  - id: cph
    note: "To'plamni bit maska bilan ifodalash, to'plam amallari va subset'larni bit yozuvi bilan generatsiya qilish bo'yicha umumiy manba"
  - id: cp-algo
    note: "Submask Enumeration maqolasi: (s - 1) & m bilan submask'larni kamayish tartibida sanash va umumiy O(3^n) isboti; Gray Code maqolasi: i ^ (i >> 1)"
  - id: skiena
    note: "Kombinatorial qidiruv: barcha subset'larni qurish va qidiruv maydoni hajmi 2^n; kichik n uchun to'liq sanab chiqish yetarli bo'lishi"
quiz:
  - q: "n = 32 elementli to'plam uchun `for (let mask = 0; mask < (1 << n); mask++)` sikli yozildi. Nima bo'ladi?"
    options:
      - "2^32 ta mask ko'riladi: sikl to'g'ri, lekin juda sekin ishlaydi"
      - "Sikl umuman ishlamaydi: 1 << 32 manfiy son qaytaradi"
      - "Faqat mask = 0 ko'riladi, chunki 1 << 32 === 1 bo'ladi"
      - "RangeError tashlanadi: siljish soni 31 dan oshmasligi shart"
    answer: 2
    explain: "JavaScript'da siljish soni modul 32 olinadi, shuning uchun 1 << 32 === 1 va sikl faqat mask = 0 da ishlaydi. n = 31 da esa 1 << 31 manfiy (-2147483648) va sikl hech ishlamaydi. Katta n uchun `2 ** n` ishlating (2 ** n aniq, u siljish emas), lekin amalda 2^n holatni ko'rib chiqish n 25-30 gacha mumkin."
  - q: "mask = 0b1011 uchun submask'larni `sub = (sub - 1) & mask` bilan sanayapmiz. sub = 0b1000 dan keyingi qiymat nima?"
    options:
      - "0b0111"
      - "0b0011"
      - "0b0000"
      - "0b0010"
    answer: 1
    explain: "sub - 1 = 0b0111. mask bilan AND: 0b0111 & 0b1011 = 0b0011. Mask'da bo'lmagan bit (bit 2) tashlanadi, shuning uchun kelasi submask 0b0011. Bu usul submask'larni kamayish tartibida beradi: 1011, 1010, 1001, 1000, 0011, 0010, 0001, so'ng 0."
  - q: "n = 12 uchun 'har bir mask va uning har bir submask'i' juftliklari soni nechta?"
    options:
      - "2^12 * 12 = 49 152: har mask'da o'rtacha 12 ta submask bor"
      - "3^12 = 531 441: har element uch holatning bittasida bo'ladi"
      - "4^12 = 16 777 216: har mask uchun 2^12 ta submask mavjud"
      - "2^12 = 4096: har bir submask faqat bitta mask'ga tegishli"
    answer: 1
    explain: "k ta biti o'rnatilgan mask'ning 2^k submask'i bor. Yig'indi sum_k C(n, k) * 2^k = (1 + 2)^n = 3^n. Ya'ni n = 12 da 531 441. Ikkita ichma-ich sikl (hamma mask uchun hamma sub) 4^n = 16 777 216 beradi: submask'ni (sub - 1) & mask bilan to'g'ridan-to'g'ri sanash 30 baravardan ko'p tejaydi."
  - q: "sum[mask] = sum[mask & (mask - 1)] + w[eng past o'rnatilgan bit indeksi] formulasi bilan jadvalni to'ldirishda mask'larni qaysi tartibda yurish kerak?"
    options:
      - "Kamayish tartibida: katta mask'lar kichiklarining qiymatini tayyorlaydi"
      - "Istalgan tartibda: formula har bir mask'ni boshqalardan mustaqil hisoblaydi"
      - "Avval toq mask'lar, keyin juftlari: juft mask'lar toqlariga tayanadi"
      - "O'sish tartibida: mask & (mask - 1) mask'dan kichik va oldin hisoblanadi"
    answer: 3
    explain: "mask & (mask - 1) eng past o'rnatilgan bitni o'chiradi, natija mask'dan qat'iy kichik. O'sish tartibida yurilsa, kerakli qiymat jadvalda tayyor turadi. Kamayish tartibida u hali hisoblanmagan bo'ladi. Natijada har mask uchun O(1) ish va jami O(2^n), har safar n bitni aylanib chiqadigan O(n * 2^n) o'rniga."
  - q: "Gray kodi g(i) = i ^ (i >> 1). g(5) = 0b111 va g(6) = 0b101. Bu ikki ketma-ket qiymat qaysi bit bilan farq qiladi va 6 ning qaysi xossasi buni beradi?"
    options:
      - "Bit 1: u 6 = 0b110 ning eng past yoniq biti"
      - "Bit 0: 6 juft son, shuning uchun eng quyi bit"
      - "Bit 2: u 6 = 0b110 ning eng yuqori yoniq biti"
      - "Hech qaysi bit: g(5) va g(6) o'zaro teng"
    answer: 0
    explain: "0b111 ^ 0b101 = 0b010, ya'ni bit 1. Umuman g(i) va g(i - 1) faqat i ning eng past o'rnatilgan biti o'rnidagi bit bilan farq qiladi (i = 6 = 0b110 uchun bit 1). Shuning uchun Gray tartibida yurganda har qadamda bitta element qo'shiladi yoki olinadi, subset yig'indisi O(1) da yangilanadi."
  - q: "40 ta ishchi va 12 ta ko'nikma bor, eng kam ishchi bilan hamma ko'nikmani yopish kerak. Qaysi yondashuv amaliy?"
    options:
      - "Ishchilarning barcha 2^40 ta subset'ini sanab, eng kichik mosini tanlash"
      - "Backtracking bilan ishchilarning 2^40 ta subset'ini kesishsiz aylanib chiqish"
      - "Tasodifiy jamoalarni ko'p marta tanlab, eng kichigini aniq javob deb olish"
      - "Ko'nikma maskasi bo'yicha DP: 2^12 holat, har birida 40 ta ishchini sinash"
    answer: 3
    explain: "2^40 = 1 099 511 627 776 holat, amaliy emas. Ammo ko'nikmalar 12 ta bo'lsa, ularning subset'lari 2^12 = 4096 ta: dp[mask | worker] = min(dp[mask] + 1) bilan 4096 * 40 amal yetadi. Bu bitmask DP (76-dars): maska ishchilar emas, 'ko'rib chiqilayotgan to'plam' holatini ifodalaydi. Mashqdagi usul esa 20 ishchigacha ishlaydi."
task:
  title: "Hamma ko'nikmani yopadigan eng kichik jamoa"
  prompt: |
    Loyihada bir nechta ko'nikma kerak (`need` maskasida bitlar bilan berilgan, bit `i` o'rnatilgan bo'lsa ko'nikma `i` kerak). Har bir ishchi ko'nikmalar maskasi bilan berilgan (`workers[i]`). Ishchilar jamoasining ko'nikmalari ularning maskalarining OR'iga teng.

    `minTeamSize(need, workers)` funksiyasini yozing: u `need` dagi hamma ko'nikmani yopadigan eng kichik ishchilar soni qaytarsin. Yopib bo'lmasa `-1`. `need = 0` bo'lsa jamoa kerak emas: `0`.

    Cheklov: `0 <= workers.length <= 20`, `0 <= need < 2^30`, `0 <= workers[i] < 2^30`. Ishchilarning hamma subset'ini sanab chiqish mumkin.

    Misollar:
    - `minTeamSize(0b111, [0b011, 0b110])` -> `2`
    - `minTeamSize(0b111, [0b011])` -> `-1`
    - `minTeamSize(63, [27, 7, 56])` -> `2` (7 va 56; eng ko'p ko'nikmali 27 ni birinchi tanlash 3 ta jamoa beradi)
  lang: ts
  starter: |
    function minTeamSize(need: number, workers: number[]): number {
      // Hozir: har qadamda eng ko'p yangi ko'nikma beradigan ishchini tanlaydi (greedy)
      let covered = 0;
      let count = 0;
      const used: boolean[] = new Array(workers.length).fill(false);
      while ((covered & need) !== need) {
        let bestIndex = -1;
        let bestGain = 0;
        for (let i = 0; i < workers.length; i++) {
          if (used[i]) continue;
          let gain = 0;
          let fresh = workers[i] & need & ~covered;
          while (fresh !== 0) {
            fresh &= fresh - 1;
            gain++;
          }
          if (gain > bestGain) {
            bestGain = gain;
            bestIndex = i;
          }
        }
        if (bestIndex === -1) return -1;
        used[bestIndex] = true;
        covered |= workers[bestIndex];
        count++;
      }
      return count;
    }

    console.log(minTeamSize(63, [27, 7, 56]));
  solution: |
    function minTeamSize(need: number, workers: number[]): number {
      const n = workers.length;
      const total = 1 << n;
      const union = new Int32Array(total);
      const size = new Uint8Array(total);
      let best = -1;
      for (let mask = 0; mask < total; mask++) {
        if (mask > 0) {
          const low = mask & -mask;
          const index = 31 - Math.clz32(low);
          const rest = mask ^ low;
          union[mask] = union[rest] | workers[index];
          size[mask] = size[rest] + 1;
        }
        if ((union[mask] & need) === need && (best === -1 || size[mask] < best)) {
          best = size[mask];
        }
      }
      return best;
    }

    console.log(minTeamSize(63, [27, 7, 56]));
  solutionNotes: |
    - G'oya: ishchilarning har subset'i 0..2^n - 1 oralig'idagi mask. `union[mask]` - subset ko'nikmalarining OR'i, `size[mask]` - subset hajmi (birlar soni). Ikkalasi ham eng past bit orqali O(1) da to'ldiriladi: `rest = mask ^ low`, `union[mask] = union[rest] | workers[index]`.
    - Eng past bit indeksi: `31 - Math.clz32(mask & -mask)`. O'sish tartibida yurilgani uchun `rest < mask` allaqachon hisoblangan.
    - Tekshiruv: `(union[mask] & need) === need`, bu hamma kerakli bit yopilganini bildiradi. `need = 0` da mask = 0 darhol mos va javob 0.
    - Murakkablik: O(2^n) vaqt va O(2^n) xotira (n <= 20 da Int32Array 4 MB). Greedy (starter) esa optimalni kafolatlamaydi: 63, [27, 7, 56] da 27 ni birinchi tanlab 3 ta jamoa oladi, optimal 2.
    - Nozik joy: bit indeksi 30 gacha, shuning uchun Int32 ichida qoladi; `1 << n` n <= 20 da xavfsiz.
  checklist:
    - "need = 0 bo'lsa 0 qaytaradi"
    - "Yopib bo'lmasa -1 qaytaradi"
    - "Greedy xato qiladigan kirishda (63, [27, 7, 56]) 2 qaytaradi"
    - "20 ta ishchi bilan darhol ishlaydi"
    - "Tasodifiy kirishlarda backtracking bilan topilgan natijaga teng"
---

## Muammo

Yuk mashinasi 100 kg gacha ko'tara oladi. Omborda 16 ta posilka bor, har birining og'irligi va qiymati ma'lum. Qaysi posilkalarni olish qiymatni eng ko'p qiladi? Bu 0/1 knapsack, lekin n kichik bo'lgani uchun to'g'ridan-to'g'ri hamma kombinatsiyani ko'rib chiqish mumkin. 34-darsda subset'larni rekursiya bilan hosil qilgan edik. Endi yana bir usul: **subset'ni butun son sifatida ifodalash**.

n ta elementdan iborat to'plam uchun har bir subset n bitli son: bit `i` o'rnatilgan bo'lsa, `i`-element subset'da. 0 dan 2^n - 1 gacha hamma sonlar bir martadan hamma subset'larni beradi. Rekursiya ham, `path` ham kerak emas: oddiy sikl.

Quyida sodda yondashuv (har mask uchun og'irlik va qiymatni n ta bitni aylanib hisoblash) va tez yondashuv (mask'ning eng past bitidan foydalanib, avval hisoblangan natijadan O(1) da olish) solishtiriladi.

```ts run
let seed = 11;
function nextRandom(limit: number): number {
  seed = (seed * 48271) % 2147483647;
  return seed % limit;
}

const n = 16;
const weight: number[] = [];
const value: number[] = [];
for (let i = 0; i < n; i++) {
  weight.push(1 + nextRandom(30));
  value.push(1 + nextRandom(50));
}
const capacity = 100;

// Sodda: har mask uchun n ta bitni aylanamiz
let slowOps = 0;
let slowBest = 0;
let slowMask = 0;
for (let mask = 0; mask < 1 << n; mask++) {
  let w = 0;
  let v = 0;
  for (let i = 0; i < n; i++) {
    slowOps++;
    if ((mask >> i) & 1) {
      w += weight[i];
      v += value[i];
    }
  }
  if (w <= capacity && v > slowBest) {
    slowBest = v;
    slowMask = mask;
  }
}

// Tez: jadvalni o'sish tartibida to'ldiramiz
const sumWeight = new Int32Array(1 << n);
const sumValue = new Int32Array(1 << n);
let fastOps = 0;
let fastBest = 0;
let fastMask = 0;
for (let mask = 1; mask < 1 << n; mask++) {
  fastOps++;
  const low = mask & -mask; // eng past o'rnatilgan bit
  const index = 31 - Math.clz32(low);
  const rest = mask ^ low; // shu bitsiz mask, u mask'dan kichik
  sumWeight[mask] = sumWeight[rest] + weight[index];
  sumValue[mask] = sumValue[rest] + value[index];
  if (sumWeight[mask] <= capacity && sumValue[mask] > fastBest) {
    fastBest = sumValue[mask];
    fastMask = mask;
  }
}

console.log(`sodda: qiymat=${slowBest} mask=${slowMask.toString(2).padStart(n, "0")} amallar=${slowOps}`);
console.log(`tez:   qiymat=${fastBest} mask=${fastMask.toString(2).padStart(n, "0")} amallar=${fastOps}`);
```

```text
sodda: qiymat=250 mask=0100110010100101 amallar=1048576
tez:   qiymat=250 mask=0100110010100101 amallar=65535
```

Ikkala usul bir xil javob beradi. Sodda usul n * 2^n = 1 048 576 ta bit tekshiruvi qildi, tez usul 2^n - 1 = 65 535 ta qadam. Farq n ga teng ko'paytuvchi. Bu darsda shu texnikani, ya'ni hamma subset'ni sonlar bilan sanab chiqish, uning murakkabligi va submask sanash usulini o'rganamiz.

## Asosiy g'oya

### Mask va subset

Elementlarni 0 dan n - 1 gacha raqamlaymiz. Mask - n bitli son: bit `i` = 1 bo'lsa `i`-element subset'da. Masalan n = 3 va elementlar `[a, b, c]` bo'lsa:

| mask | ikkilik | subset |
|---|---|---|
| 0 | 000 | {} |
| 1 | 001 | {a} |
| 2 | 010 | {b} |
| 3 | 011 | {a, b} |
| 4 | 100 | {c} |
| 5 | 101 | {a, c} |
| 6 | 110 | {b, c} |
| 7 | 111 | {a, b, c} |

Hamma 2^n subset'ni sanab chiqish uchun `for (mask = 0; mask < 2 ** n; mask++)` yetadi. Mask'lar ikkilik sanash tartibida yuradi: bu 34-darsdagi include/exclude rekursiyasi bilan bir xil to'plamni beradi, tartibi boshqacha.

### To'plam amallari bit operatorlari bilan

Ikki to'plam `A` va `B` mask sifatida berilgan bo'lsa, 37-darsdagi operatorlar to'plam amallariga aylanadi:

| To'plam amali | Bit amali |
|---|---|
| birlashma A ∪ B | `A \| B` |
| kesishma A ∩ B | `A & B` |
| ayirma A \ B | `A & ~B` |
| to'ldiruvchi (n elementdan) | `full ^ A`, `full = (1 << n) - 1` |
| element `i` bormi | `(A >> i) & 1` |
| element `i` ni qo'shish / olish | `A \| (1 << i)` / `A & ~(1 << i)` |
| hajm | popcount(A) |
| A, B ning qismi (subset) | `(A & B) === A` |
| A bo'sh | `A === 0` |

Hammasi O(1) (n <= 32 uchun). Bu "ko'nikmalar maskasi" kabi masalalarda shu qadar qulay: ishchining ko'nikmalari `workers[i]`, jamoa ko'nikmalari OR.

### Qo'shimcha ma'lumotni O(1) da yig'ish: lowbit

Har mask uchun yig'indini (og'irlik, qiymat, OR) n ta bitni aylanib hisoblash O(n). Kuzatish: mask'dan eng past o'rnatilgan bitni olib tashlasak, kichikroq mask hosil bo'ladi va unga tegishli natija jadvalda allaqachon bor, bitta elementni qo'shish qoladi:

```
sum[mask] = sum[mask & (mask - 1)] + w[eng past o'rnatilgan bit indeksi]
```

`mask & (mask - 1) < mask` bo'lgani uchun o'sish tartibida yurilganda kerakli qiymat tayyor. Eng past bit: `low = mask & -mask`, indeksi `31 - Math.clz32(low)` (37-dars). Natija: jami O(2^n) vaqt va O(2^n) xotira, O(n * 2^n) emas.

Qo'lda `w = [3, 5, 2]` uchun:

| mask | ikkilik | low | rest | sum[mask] |
|---|---|---|---|---|
| 0 | 000 | - | - | 0 |
| 1 | 001 | 001 (indeks 0) | 000 | 0 + 3 = 3 |
| 2 | 010 | 010 (indeks 1) | 000 | 0 + 5 = 5 |
| 3 | 011 | 001 (indeks 0) | 010 | 5 + 3 = 8 |
| 4 | 100 | 100 (indeks 2) | 000 | 0 + 2 = 2 |
| 5 | 101 | 001 (indeks 0) | 100 | 2 + 3 = 5 |
| 6 | 110 | 010 (indeks 1) | 100 | 2 + 5 = 7 |
| 7 | 111 | 001 (indeks 0) | 110 | 7 + 3 = 10 |

Har qator oldingi qatorlardan olinadi; 7-qator `{a, b, c}` ning yig'indisi 3 + 5 + 2 = 10 bilan mos.

### n ning chegarasi

2^n tez o'sadi: n = 20 da 1 048 576 ta subset (bir soniyadan kam), n = 25 da 33 554 432, n = 30 da bir milliarddan ko'p. Jadvallar uchun xotira ham: n = 20 da `Int32Array` 4 MB, n = 25 da 128 MB. Amaliy chegara: sanab chiqish n 20-25 gacha. Undan katta n uchun kesish bilan backtracking (35-dars) yoki DP kerak.

JavaScript'da 32-bit tuzog'i (37-dars): `1 << n` faqat n <= 30 da musbat. n = 31 da `1 << 31` manfiy, n = 32 da esa `1 << 32 === 1`. Sikl chegarasi sifatida `2 ** n` yoki `(1 << n)` n <= 30 uchun ishlating, 32 elementdan ko'p to'plamda bit maskalar o'rniga BigInt yoki massiv.

## Chuqurroq: submask'lar, Gray kodi va DP'ga o'tish

### Submask'larni sanash

Berilgan `mask` ning hamma submask'lari (faqat mask'dagi bitlardan tuzilgan sonlar) ni qanday sanash mumkin? Sodda yo'l: 0 dan 2^n - 1 gacha hamma `s` ni olib, `(s & mask) === s` ni tekshirish. Bu har mask uchun 2^n ish. Yaxshiroq:

```ts
for (let sub = mask; sub > 0; sub = (sub - 1) & mask) {
  // sub - mask'ning bo'sh bo'lmagan submask'i
}
```

Nega ishlaydi: `sub - 1` eng past o'rnatilgan bitni 0 qiladi va undan pastdagi hamma bitni 1 qiladi. `& mask` mask'da bo'lmagan bitlarni tashlaydi. Natija `sub` dan kichik eng katta submask. Shunday qilib submask'lar kamayish tartibida, har biri bir marta chiqadi; `sub = 0` ga yetgach sikl to'xtaydi (bo'sh submask alohida qayta ishlanadi). cp-algorithms maqolasi aynan shu usulni beradi.

`mask = 0b1011` uchun: 1011, 1010, 1001, 1000, 0011, 0010, 0001, (0000). Har submask uchun bitta ayirish va bitta AND.

### 3^n isboti

Ko'p bitmask DP masalalarida har mask uchun uning hamma submask'lari ko'rib chiqiladi. Jami necha juft (mask, submask)? Har element uchta holatdan birida: (1) mask'da yo'q (demak submask'da ham yo'q), (2) mask'da bor, submask'da yo'q, (3) ikkalasida ham bor. n ta element uchun 3^n holat. Boshqa isbot: k ta biti o'rnatilgan mask'ning 2^k submask'i bor, bunday mask'lar C(n, k) ta, jami sum C(n, k) * 2^k = (1 + 2)^n = 3^n (binomial teorema).

```ts run
function submasks(mask: number): string[] {
  const result: string[] = [];
  for (let sub = mask; sub > 0; sub = (sub - 1) & mask) result.push(sub.toString(2).padStart(4, "0"));
  result.push("0000");
  return result;
}
console.log(submasks(0b1011).join(" "));

function pow(base: number, exp: number): number {
  let r = 1;
  for (let i = 0; i < exp; i++) r *= base;
  return r;
}

for (const n of [4, 8, 10, 12]) {
  let smart = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    smart++; // bo'sh submask
    for (let sub = mask; sub > 0; sub = (sub - 1) & mask) smart++;
  }
  console.log(`n=${n} (mask, submask) juftlari=${smart} 3^n=${pow(3, n)} sodda 4^n=${pow(4, n)}`);
}
```

```text
1011 1010 1001 1000 0011 0010 0001 0000
n=4 (mask, submask) juftlari=81 3^n=81 sodda 4^n=256
n=8 (mask, submask) juftlari=6561 3^n=6561 sodda 4^n=65536
n=10 (mask, submask) juftlari=59049 3^n=59049 sodda 4^n=1048576
n=12 (mask, submask) juftlari=531441 3^n=531441 sodda 4^n=16777216
```

Hisoblangan juftlar soni aynan 3^n. n = 12 da 531 441 ta, sodda ikki sikl esa 16 777 216 ta tekshiruv qilardi. Shu sababli bitmask DP'da submask bo'yicha o'tish O(3^n) deb baholanadi va n 15-18 atrofida amaliy bo'ladi: 3^15 = 14 348 907, 3^18 = 387 420 489 (76-dars).

### Gray kodi

Ba'zan ketma-ket ikki subset bitta element bilan farq qilishi kerak (bitta element qo'shiladi yoki olinadi): shunda subset yig'indisi O(1) da yangilanadi, hatto `lowbit` jadvalsiz va qo'shimcha xotirasiz. Shunday ketma-ketlik Gray kodi: `g(i) = i ^ (i >> 1)`. `g(i)` va `g(i - 1)` faqat `i` ning eng past o'rnatilgan biti o'rnida farq qiladi. cp-algorithms'da bu xossa va teskari o'tish keltirilgan.

```ts run
const w = [3, 5, 2, 7];
const n = w.length;

let previous = 0;
let currentSum = 0;
const lines: string[] = [];
for (let i = 0; i < 1 << n; i++) {
  const gray = i ^ (i >> 1);
  if (i > 0) {
    const changed = gray ^ previous; // faqat bitta bit farq qiladi
    const index = 31 - Math.clz32(changed);
    currentSum += (gray & changed) !== 0 ? w[index] : -w[index];
  }
  previous = gray;
  if (i < 8) lines.push(`i=${i} gray=${gray.toString(2).padStart(n, "0")} yig'indi=${currentSum}`);
}
console.log(lines.join("\n"));

// tekshiruv: har gray mask uchun yig'indi sodda hisob bilan teng
let ok = true;
let sum = 0;
let prev = 0;
for (let i = 0; i < 1 << n; i++) {
  const gray = i ^ (i >> 1);
  if (i > 0) {
    const changed = gray ^ prev;
    const index = 31 - Math.clz32(changed);
    sum += (gray & changed) !== 0 ? w[index] : -w[index];
  }
  prev = gray;
  let expected = 0;
  for (let b = 0; b < n; b++) if ((gray >> b) & 1) expected += w[b];
  if (expected !== sum) ok = false;
}
console.log("hamma mask uchun mos:", ok);
```

```text
i=0 gray=0000 yig'indi=0
i=1 gray=0001 yig'indi=3
i=2 gray=0011 yig'indi=8
i=3 gray=0010 yig'indi=5
i=4 gray=0110 yig'indi=7
i=5 gray=0111 yig'indi=10
i=6 gray=0101 yig'indi=5
i=7 gray=0100 yig'indi=2
hamma mask uchun mos: true
```

Har qadamda bitta bit o'zgaradi va yig'indi `w[index]` ga o'zgaradi: qo'shimcha xotirasiz va O(1) yangilanish. Gray kodidan foydalanish: "subset yig'indisi X ga tengmi" kabi masalalarda har subset'ni yangidan hisoblamaslik.

### Bitmask DP'ga o'tish

Bu darsdagi texnikaning keyingi bosqichi bitmask DP (76-dars): mask endi subset'ni emas, "hozirgacha ko'rilgan elementlar to'plami" holatini ifodalaydi va `dp[mask]` shu holatdagi eng yaxshi qiymat. O'tishlar: `dp[mask | (1 << i)] = min(dp[mask] + cost)`. Holatlar 2^n, har holatdan n o'tish: O(n * 2^n). Mana shu holatlar sonining 2^n bo'lishi n ning 20 atrofida cheklanishiga sabab.

### Backtracking bilan solishtirish

Bitmask sanash sodda va tez (rekursiya yo'q, qo'shimcha xotira faqat jadvallar), lekin har bir subset majburan ko'riladi. Backtracking (34-35) qismiy yechimni kesadi: yig'indi oshib ketsa, shoxni tashlaydi va ko'pincha 2^n ning kichik qismini ko'radi. Bitmask'ning afzalligi: kesish kerak bo'lmaganda (hamma subset baribir kerak) yoki submask va DP bilan birga ishlatilganda.

## Misol: eng kichik jamoa

Mashq: ishchilar to'plamining hamma subset'ini sanab chiqib, hamma ko'nikmani yopadigan eng kichigini topish. Starter greedy ishlatadi (eng ko'p yangi ko'nikma beradigan ishchini oladi), bu tez, lekin optimal emas.

### Mashq: hamma ko'nikmani yopadigan eng kichik jamoa

```ts run
function minTeamSize(need: number, workers: number[]): number {
  // Hozir: har qadamda eng ko'p yangi ko'nikma beradigan ishchini tanlaydi (greedy)
  let covered = 0;
  let count = 0;
  const used: boolean[] = new Array(workers.length).fill(false);
  while ((covered & need) !== need) {
    let bestIndex = -1;
    let bestGain = 0;
    for (let i = 0; i < workers.length; i++) {
      if (used[i]) continue;
      let gain = 0;
      let fresh = workers[i] & need & ~covered;
      while (fresh !== 0) {
        fresh &= fresh - 1;
        gain++;
      }
      if (gain > bestGain) {
        bestGain = gain;
        bestIndex = i;
      }
    }
    if (bestIndex === -1) return -1;
    used[bestIndex] = true;
    covered |= workers[bestIndex];
    count++;
  }
  return count;
}

console.log(minTeamSize(63, [27, 7, 56]));
```

```ts test
function reference(need: number, workers: number[]): number {
  let best = -1;
  function walk(i: number, covered: number, taken: number): void {
    if (best !== -1 && taken >= best) return;
    if ((covered & need) === need) {
      best = taken;
      return;
    }
    if (i === workers.length) return;
    walk(i + 1, covered | workers[i], taken + 1);
    walk(i + 1, covered, taken);
  }
  walk(0, 0, 0);
  return best;
}
check("need = 0 uchun 0", () => minTeamSize(0, [5, 3]) === 0);
check("ishchilar yo'q va need > 0 bo'lsa -1", () => minTeamSize(7, []) === -1);
check("yopib bo'lmaydi", () => minTeamSize(0b111, [0b011]) === -1);
check("bitta ishchi hammasini yopadi", () => minTeamSize(0b101, [0b111, 0b001]) === 1);
check("ikkita ishchi kerak", () => minTeamSize(0b111, [0b011, 0b110]) === 2);
check("greedy tuzog'i: 63, [27, 7, 56] uchun 2", () => minTeamSize(63, [27, 7, 56]) === 2);
check("20 ta ishchi, har biri bitta ko'nikma: 20", () => {
  const workers: number[] = [];
  for (let i = 0; i < 20; i++) workers.push(1 << i);
  return minTeamSize((1 << 20) - 1, workers) === 20;
});
check("tasodifiy kirishlar backtracking bilan mos", () => {
  let seed = 5;
  for (let t = 0; t < 40; t++) {
    const workers: number[] = [];
    for (let i = 0; i < 12; i++) {
      seed = (seed * 48271) % 2147483647;
      workers.push(seed % 256);
    }
    seed = (seed * 48271) % 2147483647;
    const need = seed % 256;
    if (minTeamSize(need, workers) !== reference(need, workers)) return false;
  }
  return true;
});
```

Tahlil: `mask` ishchilar subset'i. `union[mask]` va `size[mask]` eng past bit orqali O(1) da to'ldiriladi. Subset hamma kerakli ko'nikmani yopsa (`(union & need) === need`) hajmini eng kichigi bilan solishtiramiz. Vaqt O(2^n), n <= 20.

## Qachon qo'llamaslik kerak

- **n katta bo'lganda.** 2^n n = 30 dan boshlab amaliy emas. 40 ishchi va 12 ko'nikma masalasida ishchilar bo'yicha subset sanash o'rniga ko'nikmalar maskasi bo'yicha DP (76-dars) ishlaydi.
- **Kesish mumkin bo'lganda.** Yig'indi oshib ketsa shoxni tashlash mumkin bo'lgan masalalarda backtracking (35-dars) ko'pincha 2^n ning kichik qismini ko'radi; bitmask sanash esa hammasini ko'radi.
- **Subset'ning o'zi emas, faqat optimal qiymat kerak bo'lsa va tuzilma DP'ga mos bo'lsa.** Knapsack uchun 0/1 DP (O(n * C)) 2^n dan tezroq, agar C kichik bo'lsa (psevdopolinomial).
- **Elementlar soni 32 dan oshishi mumkin bo'lsa.** Number maskasi 32 bitda tugaydi (37-dars). BigInt maskalar ishlaydi, lekin sekinroq; massiv yoki `Set` yaxshiroq bo'lishi mumkin.
- **O'qilish muhim bo'lsa.** Kichik n va bir martalik hisobda `include/exclude` rekursiyasi tushunarliroq.
- **Xotira cheklangan bo'lsa.** `Int32Array(2^n)` n = 25 da 128 MB. Bunday holatda Gray kodi (qo'shimcha jadvalsiz) yoki rekursiya.

## Intervyuda

Tanib olish belgilari: "n <= 20 yoki n <= 16", "hamma subset'dan eng yaxshisini toping", "to'plamlarni birlashtirib hamma narsani yoping", "jamoa/vazifa/ko'nikma maskalari", "subset'lar orasida DP". n <= 20 intervyuda deyarli har doim 2^n yoki n * 2^n yechim kutilishini bildiradi.

Ko'p xatolar:

- `1 << n` ni n >= 31 da ishlatish (jimgina noto'g'ri bo'ladi).
- Operator ustuvorligi: `mask & 1 === 0` ifodasi `mask & (1 === 0)` deb o'qiladi, chunki `===` `&` dan kuchliroq bog'laydi. Qavs qo'ying: `(mask & 1) === 0`.
- Submask sanashda `sub = 0` ni siklga kiritish (`(0 - 1) & mask === mask`, cheksiz sikl) yoki bo'sh submask'ni unutish.
- Hamma mask va hamma submask juftlarini 4^n deb baholash; to'g'risi 3^n.
- Mask'larni kamayish tartibida yurib, `sum[mask & (mask - 1)]` hali hisoblanmagan bo'lishi.
- Bitlar indeksi va elementlar indeksini aralashtirish (0 yoki 1 dan boshlash).

Mashhur masalalar: "Subsets" (bit usulida), "Partition to K Equal Sum Subsets" (maska bilan), "Shortest Path Visiting All Nodes" (bitmask + BFS), "Smallest Sufficient Team" (ko'nikmalar maskasi, mashq bilan bir xil g'oya), "Maximum Compatibility Score Sum". Katta ehtimol bilan keyingi savol: "n = 40 bo'lsa nima qilasiz?" - javob: ikkiga bo'lish (meet in the middle) yoki ko'nikmalar bo'yicha DP.

## Xulosa

- Subset - n bitli son: bit `i` o'rnatilgan bo'lsa `i`-element subset'da. `for (mask = 0; mask < 2 ** n; mask++)` hamma 2^n subset'ni rekursiyasiz sanaydi.
- To'plam amallari bit operatorlari: birlashma `|`, kesishma `&`, ayirma `& ~`, hajm popcount, `A` ning `B` qismi ekani `(A & B) === A`.
- Har mask uchun yig'indini `sum[mask & (mask - 1)] + w[lowbit indeksi]` bilan O(1) da olamiz (o'sish tartibida): O(2^n) vaqt, O(n * 2^n) emas.
- Submask'lar: `for (sub = mask; sub > 0; sub = (sub - 1) & mask)`; hamma mask'lar uchun jami 3^n juft, 4^n emas.
- Gray kodi `i ^ (i >> 1)`: ketma-ket subset'lar bitta element bilan farq qiladi, yig'indi O(1) da yangilanadi.
- n amaliy chegarasi 20-25; `1 << n` faqat n <= 30 da musbat. Kesish mumkin bo'lsa backtracking, subset'lar ustida DP kerak bo'lsa bitmask DP (76-dars).
