---
n: 84
slug: kombinatorika
title: "Kombinatorika: nCr mod p"
summary: "Binomial koeffitsient C(n, k): Pascal uchburchagi (O(n^2)) va uning chegarasi, suzuvchi nuqtali faktorial nisbatidagi xato, faktorial va teskari faktorial massivlari bilan nCr mod p ni O(1) da hisoblash (Fermat teskarisi, invFact[i-1] = invFact[i] * i), Number'da BigInt'siz ko'paytirish (16 bitlik bo'laklash), grid yo'llari, stars and bars, Catalan sonlari va Lucas teoremasi chegarasi."
duration: 60
sources:
  - id: cp-algo
    note: "Binomial coefficients maqolasi: Pascal formulasi, faktorial va teskari faktorial bilan O(1) hisoblash, p <= max(k, n - k) bo'lganda teskari mavjud emasligi va Lucas teoremasi; Stars and bars va Catalan numbers maqolalari"
  - id: cph
    note: "Combinatorics bobi: binomial koeffitsientlar, ularning xossalari va modul bo'yicha hisoblash; Catalan sonlari va qavslar ketma-ketliklari"
  - id: skiena
    note: "Combinatorics va counting haqidagi bo'limlar: binomial koeffitsientlar va sanash masalalari; to'plam va kombinatsiyalarni sanash o'rniga hisoblash"
quiz:
  - q: "n = 10^6 uchun bitta C(n, k) ni Pascal uchburchagi bilan hisoblash nega yaroqsiz?"
    options:
      - "Pascal formulasi noto'g'ri natija beradi"
      - "C(n, k) manfiy bo'lib qoladi"
      - "Jadval uchun n^2 / 2 ~ 5 * 10^11 ta katak kerak: vaqt va xotira O(n^2)"
      - "Pascal faqat juft n uchun ishlaydi"
    answer: 2
    explain: "Pascal qatorlari C(i, j) = C(i - 1, j - 1) + C(i - 1, j) bilan ketma-ket quriladi: k-qatorgacha 1 + 2 + ... + n ~ n^2 / 2 katak. n = 10^6 da 5 * 10^11 amal va (butun jadvalni saqlasak) terabaytlab xotira. Formula to'g'ri va hamma n uchun ishlaydi, manfiy natija chiqmaydi. Faqat n <= bir necha ming bo'lganda Pascal qulay."
  - q: "nCr mod p ni faktorial massivlari bilan hisoblashda p tub bo'lishi va n < p bo'lishi nega muhim?"
    options:
      - "n < p bo'lsa n! ning ko'paytuvchilari orasida p yo'q, shuning uchun k! va (n - k)! p ga bo'linmaydi va ularning teskarisi mavjud (p tub bo'lganda). n >= p bo'lsa n! = 0 (mod p) va 0 ning teskarisi yo'q"
      - "Faqat tezlik uchun: p tub bo'lsa ko'paytirish tezroq"
      - "p tub bo'lsa faktorial massivi kichik bo'ladi"
      - "Hech qanday ahamiyati yo'q, har qanday modulda ishlaydi"
    answer: 0
    explain: "C(n, k) = n! * (k!)^(-1) * ((n - k)!)^(-1) (mod p). Teskari element faqat gcd(x, p) = 1 bo'lganda bor. p tub va x < p bo'lsa bu doim to'g'ri. n >= p da faktorialda p ko'paytuvchi paydo bo'ladi va (n - k)! yoki k! ham p ga bo'linishi mumkin: teskari yo'q. Bunday holda Lucas teoremasi ishlatiladi. Modul tub bo'lmaganda ham teskari yo'q bo'lishi mumkin. Tezlikka tegishli emas."
  - q: "invFact massivini qurishda faqat invFact[N] ni Fermat bilan (modPow) topib, keyin invFact[i - 1] = invFact[i] * i qilamiz. Nega bu to'g'ri va nima beradi?"
    options:
      - "Bu faqat taxmin, natija ba'zan noto'g'ri"
      - "Har bir invFact[i] ni alohida modPow bilan topish O(N log p) bo'lardi, bu esa kamroq xotira ishlatadi"
      - "Chunki invFact[i] = fact[i], ya'ni teskari faktorial faktorialning o'ziga teng"
      - "((i - 1)!)^(-1) = (i!)^(-1) * i, chunki i! = (i - 1)! * i. Shu sababli bitta modPow va N ta ko'paytirish: jami O(N + log p)"
    answer: 3
    explain: "i! = (i - 1)! * i tenglamani teskarilasak (i!)^(-1) * i = ((i - 1)!)^(-1). Shuning uchun massivni oxiridan boshlab bitta ko'paytirish bilan to'ldiramiz. Alohida modPow har bir i uchun O(log p) bo'lardi, jami O(N log p): yomonroq, kamroq xotira degani emas (xotira bir xil). invFact[i] = fact[i] noto'g'ri: masalan p = 13 da fact[3] = 6, invFact[3] = 11."
  - q: "Katak maydoni 3 qator va 4 ustun, yo'lchi yuqori chap burchakdan pastki o'ng burchakka faqat o'ngga yoki pastga yuradi. Yo'llar soni?"
    options:
      - "12"
      - "10"
      - "7"
      - "35"
    answer: 1
    explain: "Jami (3 - 1) + (4 - 1) = 5 qadam, shundan 2 tasi pastga (yoki 3 tasi o'ngga): C(5, 2) = 10. 12 = 3 * 4 katak soni, yo'llar soni emas. 7 qadam sonini xato sanash (3 + 4), C(7, 3) = 35 bo'lardi: qadamlar soni qatorlar va ustunlar sonidan bittadan kam. Umumiy formula: C(r + c - 2, r - 1)."
  - q: "mulMod(a, b) uchun b = high * 65536 + low (high < 2^14, low < 2^16), a < 2^30 deb, ((a * high) % p * 65536 + a * low) % p hisoblanadi. Nega oraliq qiymatlar 2^53 dan oshmaydi?"
    options:
      - "Chunki a * high < 2^44, (a * high % p) * 65536 < 2^46, a * low < 2^46, yig'indi < 2^47: Number'da aniq"
      - "Chunki % operatori sonni kichraytiradi"
      - "Chunki JavaScript 64 bitli butun sonlarni qo'llaydi"
      - "Aslida oshadi, lekin natija baribir to'g'ri chiqadi"
    answer: 0
    explain: "Number 2^53 gacha butun sonlarni aniq saqlaydi. a < 2^30 va high < 2^14 bo'lgani uchun a * high < 2^44; qoldiqdan keyin < 2^30, 65536 ga ko'paytirsak < 2^46; a * low < 2^30 * 2^16 = 2^46; yig'indi < 2^47. JavaScript'da butun tip yo'q, hamma son double. Oshganda natija jimgina yaxlitlanadi va 'baribir to'g'ri' bo'lmaydi."
  - q: "5 ta bir xil konfet 3 bolaga tarqatiladi (bola 0 ta ham olishi mumkin). Usullar soni?"
    options:
      - "15"
      - "10"
      - "35"
      - "21"
    answer: 3
    explain: "Stars and bars: k = 5 yulduz va n - 1 = 2 ta ajratgich, jami 7 o'rin, ajratgichlar joyini tanlash: C(5 + 3 - 1, 3 - 1) = C(7, 2) = 21. C(5, 3) = 10 yoki 3^5 = 243 kabi javoblar mos kelmaydi: konfetlar bir xil (tartib muhim emas) va bolalar ajratilgan. 35 = C(7, 3) = C(7, 4) ham 21 emas, indeks xato tanlangan."
task:
  title: "nCr mod p: ko'p so'rov uchun O(1)"
  prompt: |
    `nCrMod(n, r)` funksiyasini yozing: `C(n, r) mod 1_000_000_007` ni qaytarsin. `r < 0` yoki `r > n` bo'lsa 0. Funksiya juda ko'p marta (100 000 gacha) turli n, r bilan chaqiriladi, shuning uchun har chaqiruvda qayta hisoblash yaramaydi: faktorial massivlarini bir marta (birinchi chaqiruvda) quring.

    Cheklovlar: 0 <= n <= 10^6. Modul p = 10^9 + 7 (tub). Oraliq ko'paytmalar 2^53 dan oshib ketishi mumkin: aniqlikni saqlang.

    Misollar:
    - `nCrMod(5, 2)` -> `10`
    - `nCrMod(10, 0)` -> `1`
    - `nCrMod(4, 7)` -> `0`
    - `nCrMod(1000, 500)` -> `159835829`
  lang: ts
  starter: |
    const MOD = 1000000007;

    function nCrMod(n: number, r: number): number {
      if (r < 0 || r > n) return 0;
      let result = 1;
      for (let i = 1; i <= r; i++) result = (result * (n - r + i)) / i;
      return Math.round(result) % MOD;
    }

    console.log(nCrMod(5, 2));
  solution: |
    const MOD = 1000000007;
    let fact: Int32Array | null = null;
    let invFact: Int32Array | null = null;

    function mulMod(a: number, b: number): number {
      const high = b >>> 16;
      const low = b & 65535;
      return (((a * high) % MOD) * 65536 + a * low) % MOD;
    }

    function powMod(base: number, exp: number): number {
      let result = 1;
      while (exp > 0) {
        if (exp % 2 === 1) result = mulMod(result, base);
        base = mulMod(base, base);
        exp = Math.floor(exp / 2);
      }
      return result;
    }

    function prepare(size: number): void {
      const f = new Int32Array(size + 1);
      const g = new Int32Array(size + 1);
      f[0] = 1;
      for (let i = 1; i <= size; i++) f[i] = mulMod(f[i - 1], i);
      g[size] = powMod(f[size], MOD - 2);
      for (let i = size; i >= 1; i--) g[i - 1] = mulMod(g[i], i);
      fact = f;
      invFact = g;
    }

    function nCrMod(n: number, r: number): number {
      if (r < 0 || r > n) return 0;
      if (fact === null || invFact === null) prepare(1000000);
      const f = fact as Int32Array;
      const g = invFact as Int32Array;
      return mulMod(mulMod(f[n], g[r]), g[n - r]);
    }

    console.log(nCrMod(5, 2));
  solutionNotes: |
    - G'oya: C(n, r) = n! * (r!)^(-1) * ((n - r)!)^(-1) (mod p). fact[0..N] ni N ta ko'paytirish bilan quramiz. invFact[N] ni Fermat bilan (fact[N]^(p-2) mod p) topamiz, keyin invFact[i - 1] = invFact[i] * i. Har so'rov uchta ko'paytirish: O(1).
    - Aniqlik: a, b < p < 2^30 bo'lganda a * b ~ 10^18 > 2^53. b ni yuqori (b >>> 16) va quyi (b & 65535) qismlarga ajratamiz: (a * high % p * 65536 + a * low) % p, barcha oraliq qiymatlar 2^47 dan kichik. Alternativ: BigInt, lekin 10^6 ko'paytirishda sekinroq.
    - Murakkablik: tayyorlash O(N + log p), so'rov O(1), xotira O(N) (ikkita Int32Array).
    - Nozik joylar: r < 0 yoki r > n da 0; jadval faqat bir marta quriladi (lazy, keyingi chaqiruvlarda qayta ishlatiladi); n <= 10^6 < p bo'lgani uchun faktoriallar p ga bo'linmaydi.
  checklist:
    - "r < 0 yoki r > n uchun 0 qaytadi"
    - "fact va invFact bir marta quriladi, so'rovlar O(1)"
    - "Ko'paytirish 2^53 dan oshmaydi (bo'laklash yoki BigInt)"
    - "invFact Fermat bilan bir marta, qolganlari invFact[i - 1] = invFact[i] * i"
    - "100 000 so'rov tez ishlaydi"
---

## Muammo

Ombor sxemasida n ta maydon bor va "k ta maydon tanlansa, nechta turli kombinatsiya hosil bo'ladi" degan savol keladi. Yoki: logistika xaritasi r qator va c ustundan iborat, kuryer yuqori chap burchakdan pastki o'ng burchakka faqat o'ngga yoki pastga yurishi mumkin; nechta turli marshrut bor? Ikkala savolning javobi binomial koeffitsient C(n, k): n tadan k tasini tanlash usullari soni. Marshrutlar uchun C(r + c - 2, r - 1): (r - 1) + (c - 1) qadamning qaysi r - 1 tasi "pastga" bo'lishini tanlaymiz.

Javob tez o'sadi: C(1000, 500) 300 xonali son. Shuning uchun masalalar odatda "javobni 10^9 + 7 ga bo'lgandagi qoldiq sifatida bering" deydi (82-dars). n = 10^6 gacha va 10^5 ta so'rov bo'lsa nima qilamiz?

Sodda yo'l 1: ta'rif bo'yicha n! / (k! * (n - k)!). Faktoriallar tez o'sadi: Number'da (IEEE 754 double) 2^53 dan oshgan butun sonlar yaxlitlanadi va bo'lishda xato to'planadi. Sodda yo'l 2: Pascal uchburchagi C(n, k) = C(n - 1, k - 1) + C(n - 1, k) faqat qo'shish bilan ishlaydi, lekin n qatorgacha n^2 / 2 katak: n = 10^6 da 5 * 10^11. Quyidagi kod ikkala narsani ko'rsatadi: faktorial nisbatidagi xato va Pascal jadvalining o'lchami.

```ts run
function factorial(n: number): number {
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

// aniq qiymat: ko'paytirish formulasi, har qadamda butun son
function exact(n: number, k: number): bigint {
  let result = 1n;
  for (let i = 1; i <= k; i++) result = (result * BigInt(n - k + i)) / BigInt(i);
  return result;
}

function pascalRow(n: number): number[] {
  let row = [1];
  for (let i = 1; i <= n; i++) {
    const next = [1];
    for (let j = 1; j < i; j++) next.push(row[j - 1] + row[j]);
    next.push(1);
    row = next;
  }
  return row;
}

console.log("Pascal, n = 6: " + pascalRow(6).join(" "));
for (const [n, k] of [[20, 10], [30, 15], [60, 30], [100, 50]]) {
  const ratio = factorial(n) / (factorial(k) * factorial(n - k));
  console.log("C(" + n + ", " + k + "): faktorial nisbati = " + ratio + ", aniq = " + exact(n, k));
}
let cells = 0;
for (let i = 1; i <= 1000; i++) cells += i;
console.log("n = 1000 uchun Pascal kataklari: " + cells + ", n = 10^6 uchun: " + (1e6 * (1e6 + 1)) / 2);
```

```text
Pascal, n = 6: 1 6 15 20 15 6 1
C(20, 10): faktorial nisbati = 184756, aniq = 184756
C(30, 15): faktorial nisbati = 155117519.99999997, aniq = 155117520
C(60, 30): faktorial nisbati = 118264581564861470, aniq = 118264581564861424
C(100, 50): faktorial nisbati = 1.0089134454556415e+29, aniq = 100891344545564193334812497256
n = 1000 uchun Pascal kataklari: 500500, n = 10^6 uchun: 500000500000
```

C(30, 15) uchun faktorial nisbati 155117520 emas, 155117519.99999997 chiqdi; C(60, 30) da oxirgi raqamlar noto'g'ri (118264581564861470 va aniq 118264581564861424); C(100, 50) esa 1.0089134454556415e+29 ko'rinishida yaxlitlangan, aniq son 30 xonali. Qaror: faktoriallarni qoldiqlar bilan saqlaymiz va bo'lishni teskari elementga ko'paytirish bilan almashtiramiz.

## Asosiy g'oya

### Ta'rif va Pascal formulasi

C(n, k) - n elementdan k tasini tartibsiz tanlash usullari soni, C(n, k) = n! / (k! * (n - k)!), 0 <= k <= n. Pascal: n-elementlardan birini "belgilab" olsak, k tanlovning bir qismi shu elementni o'z ichiga oladi (C(n - 1, k - 1) usul), qolgani oladi (C(n - 1, k) usul): C(n, k) = C(n - 1, k - 1) + C(n - 1, k). Simmetriya: C(n, k) = C(n, n - k). Qatorlar yig'indisi C(n, 0) + ... + C(n, n) = 2^n (har element yoki tanlanadi yoki yo'q).

Pascal jadvali faqat qo'shishdan iborat, shuning uchun har qanday modulda (tub bo'lmaganda ham) ishlaydi. Kamchiligi O(n * k) vaqt va xotira (bitta qator saqlasak O(k)). n <= 5000 atrofida qulay, n ~ 10^6 da yaroqsiz.

### Faktorial va teskari faktorial

p tub va n < p bo'lsa: C(n, k) = n! * (k!)^(-1) * ((n - k)!)^(-1) (mod p). Bo'lishni teskari elementga ko'paytirish bilan almashtirdik (82-dars). Oldindan hisoblaymiz:

1. `fact[i] = fact[i - 1] * i mod p`, i = 1..N. O(N).
2. `invFact[N] = fact[N]^(p - 2) mod p` (Fermat, bitta modPow, O(log p)).
3. `invFact[i - 1] = invFact[i] * i mod p`, i = N..1. Chunki i! = (i - 1)! * i, teskarilasak ((i - 1)!)^(-1) = (i!)^(-1) * i. O(N).

Keyin har so'rov: `fact[n] * invFact[k] % p * invFact[n - k] % p`: uchta ko'paytirish, O(1). Alohida invFact[i] ni har biri uchun modPow qilsak O(N log p) bo'lardi.

Qo'lda: kichik tub p = 13, N = 6.

| i | fact[i] mod 13 | invFact[i] mod 13 | tekshiruv fact * invFact |
| --- | --- | --- | --- |
| 0 | 1 | 1 | 1 |
| 1 | 1 | 1 | 1 |
| 2 | 2 | 7 | 14 = 1 |
| 3 | 6 | 11 | 66 = 1 |
| 4 | 24 -> 11 | 6 | 66 = 1 |
| 5 | 11 * 5 = 55 -> 3 | 9 | 27 = 1 |
| 6 | 3 * 6 = 18 -> 5 | 8 | 40 = 1 |

invFact[6] = 5^11 mod 13 = 8 (Fermat: 5^2 = 25 = 12, 5^4 = 144 = 1, 5^8 = 1, 5^11 = 5^8 * 5^2 * 5 = 1 * 12 * 5 = 60 = 8). Keyin invFact[5] = 8 * 6 = 48 = 9, invFact[4] = 9 * 5 = 45 = 6, invFact[3] = 6 * 4 = 24 = 11, invFact[2] = 11 * 3 = 33 = 7, invFact[1] = 7 * 2 = 14 = 1. C(6, 2) = fact[6] * invFact[2] * invFact[4] = 5 * 7 * 6 = 210 = 2 (mod 13). To'g'ri qiymat: C(6, 2) = 15 = 2 (mod 13). Mos.

### Number'da ko'paytirish

Modul p = 10^9 + 7 < 2^30, a, b < p uchun a * b ~ 10^18 > 2^53: Number aniq emas. 82-darsda BigInt ishlatdik. Faktorial jadvali uchun 10^6 dan ortiq ko'paytirish kerak va BigInt qimmat. Ikkinchi yo'l: b ni ikki qismga ajratamiz: b = high * 65536 + low, high < 2^14 va low < 2^16. Unda a * b = a * high * 65536 + a * low, va

mulMod(a, b) = ((a * high % p) * 65536 + a * low) % p.

Oraliq qiymatlar: a * high < 2^44, (a * high % p) * 65536 < 2^46, a * low < 2^46, yig'indi < 2^47. Hammasi 2^53 dan kichik, Number aniq. b ni ajratish uchun `b >>> 16` va `b & 65535` (b < 2^30 bo'lgani uchun 32 bitli amallar xavfsiz, 37-dars).

Quyidagi kod: (1) mulMod ni BigInt natijasi bilan 100 000 tasodifiy juftlikda solishtiradi, (2) p = 13 misolini chop etadi, (3) p = 10^9 + 7 uchun N = 10^6 gacha jadval qurib, bir nechta qiymat va xossalarni tekshiradi.

```ts run
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mulMod(a: number, b: number, p: number): number {
  const high = b >>> 16;
  const low = b & 65535;
  return (((a * high) % p) * 65536 + a * low) % p;
}

function powMod(base: number, exp: number, p: number): number {
  let result = 1;
  base %= p;
  while (exp > 0) {
    if (exp % 2 === 1) result = mulMod(result, base, p);
    base = mulMod(base, base, p);
    exp = Math.floor(exp / 2);
  }
  return result;
}

function build(size: number, p: number): { fact: Int32Array; invFact: Int32Array } {
  const fact = new Int32Array(size + 1);
  const invFact = new Int32Array(size + 1);
  fact[0] = 1;
  for (let i = 1; i <= size; i++) fact[i] = mulMod(fact[i - 1], i, p);
  invFact[size] = powMod(fact[size], p - 2, p);
  for (let i = size; i >= 1; i--) invFact[i - 1] = mulMod(invFact[i], i, p);
  return { fact, invFact };
}

const rand = mulberry32(5);
const P = 1000000007;
let badMul = 0;
for (let i = 0; i < 100000; i++) {
  const a = Math.floor(rand() * P);
  const b = Math.floor(rand() * P);
  if (BigInt(mulMod(a, b, P)) !== (BigInt(a) * BigInt(b)) % BigInt(P)) badMul++;
}
console.log("mulMod BigInt'dan farq qilgan holatlar: " + badMul);

const small = build(6, 13);
console.log("p = 13 fact:    " + Array.from(small.fact).join(" "));
console.log("p = 13 invFact: " + Array.from(small.invFact).join(" "));
console.log("C(6, 2) mod 13 = " + mulMod(mulMod(small.fact[6], small.invFact[2], 13), small.invFact[4], 13));

const N = 1000000;
const { fact, invFact } = build(N, P);
const nCr = (n: number, r: number): number =>
  r < 0 || r > n ? 0 : mulMod(mulMod(fact[n], invFact[r], P), invFact[n - r], P);

console.log("C(10, 3) = " + nCr(10, 3));
console.log("C(1000, 500) mod p = " + nCr(1000, 500));
console.log("C(10^6, 5 * 10^5) mod p = " + nCr(N, 500000));
console.log("1000 x 1000 katakdagi yo'llar mod p = " + nCr(1998, 999));

let bad = 0;
for (let i = 0; i < 2000; i++) {
  const n = 1 + Math.floor(rand() * (N - 1));
  const r = Math.floor(rand() * (n + 1));
  const pascal = r === 0 ? 1 : (nCr(n - 1, r - 1) + nCr(n - 1, r)) % P;
  if (nCr(n, r) !== pascal) bad++;
}
console.log("Pascal tengligi buzilgan holatlar: " + bad);

let badExact = 0;
for (let n = 0; n <= 60; n++) {
  for (let r = 0; r <= n; r++) {
    let exactValue = 1n;
    for (let i = 1; i <= r; i++) exactValue = (exactValue * BigInt(n - r + i)) / BigInt(i);
    if (BigInt(nCr(n, r)) !== exactValue % BigInt(P)) badExact++;
  }
}
console.log("n <= 60 da aniq qiymat bilan farq: " + badExact);
```

```text
mulMod BigInt'dan farq qilgan holatlar: 0
p = 13 fact:    1 1 2 6 11 3 5
p = 13 invFact: 1 1 7 11 6 9 8
C(6, 2) mod 13 = 2
C(10, 3) = 120
C(1000, 500) mod p = 159835829
C(10^6, 5 * 10^5) mod p = 996692777
1000 x 1000 katakdagi yo'llar mod p = 965601742
Pascal tengligi buzilgan holatlar: 0
n <= 60 da aniq qiymat bilan farq: 0
```

## Chuqurroq: chegaralar, usullar tanlovi va qo'llanishlar

### n >= p bo'lganda

Tayyorlash n < p ni talab qiladi. n >= p bo'lsa n! tarkibida p bor va n! = 0 (mod p), k! yoki (n - k)! ham p ga bo'linishi mumkin: ularning teskarisi yo'q. Bu holda Lucas teoremasi (cp-algorithms'da bayoni bor): C(n, k) mod p ni n va k ni p asosidagi raqamlarga ajratib, har juft raqam uchun kichik C ni hisoblab ko'paytiramiz. Murakkablik O(p + log_p n) tayyorlash bilan. Bu darsda p = 10^9 + 7 va n <= 10^6, shuning uchun Lucas kerak emas.

### Modul tub bo'lmaganda

p tub bo'lmasa teskarisi hamma sonda yo'q: faktorial usuli yaramaydi. Pascal formulasi (faqat qo'shish) har qanday modulda to'g'ri. Yoki modulni tub darajalarga ajratib alohida hisoblash va birlashtirish (kengaytirma, bu kursdan tashqarida).

### Bitta so'rov uchun

Faqat bitta C(n, k) kerak bo'lsa, ikki yo'l bor: ko'paytirish formulasi `prod_(i=1..k) (n - k + i) / i` (k va n - k dan kichigini oling, simmetriya) BigInt bilan O(k), yoki modulda suratni va maxrajni alohida ko'paytirib, bitta teskari element olish: O(k + log p). Faktorial jadvali n ning maksimal qiymati bo'yicha qurilganda foyda beradi.

### Jadval hajmi

Jadvalni so'rovlarning eng katta n si bo'yicha quring: n <= 10^6 uchun ikkita `Int32Array` (4 MB har biri). `Int32Array` ga p = 10^9 + 7 < 2^31 sig'adi. Oddiy `number[]` ham ishlaydi, lekin katta massivda xotira va cache jihatidan yomonroq (6-dars).

### Qo'llanishlar

- **Grid yo'llari.** r qator va c ustun, faqat o'ngga/pastga: C(r + c - 2, r - 1). Kodda 1000 x 1000 uchun C(1998, 999).
- **Stars and bars.** k ta bir xil narsani n ta qutiga (bo'sh qolishi mumkin) taqsimlash: C(k + n - 1, n - 1). Har usul k ta yulduz va n - 1 ta ajratgichdan iborat qator, ajratgichlar o'rnini tanlaymiz. Har qutida kamida bittadan bo'lishi shart bo'lsa: C(k - 1, n - 1).
- **Catalan sonlari.** To'g'ri qavslar ketma-ketligi (n juft qavs) soni C_n = C(2n, n) / (n + 1). Modulda: nCr(2n, n) * inverse(n + 1). Binary tree'lar soni va ko'pburchakni uchburchaklarga bo'lish usullari ham Catalan sonlari bilan sanaladi.
- **Qatorlar yig'indisi.** sum C(n, k) = 2^n; bu 82-darsdagi modPow bilan tez tekshiriladi.

### Faktorial jadvali o'rniga: ko'p aniq qiymat

Agar modul yo'q va aniq katta qiymat kerak bo'lsa (masalan C(100, 50)) BigInt va ko'paytirish formulasi: `result = result * (n - k + i) / i`. Har qadamda natija butun son bo'lib qoladi, chunki i ta ketma-ket son ko'paytmasi i! ga bo'linadi. Birinchi kodda `exact` shu usul.

## Misol: nCrMod

Mashqda yuqoridagi jadvalni funksiya ichida bir marta quramiz (birinchi chaqiruvda), keyin so'rovlar O(1).

### Mashq: nCrMod

Starter ko'paytirish formulasini oddiy Number bilan hisoblaydi va oxirida mod oladi: kichik sonlarda to'g'ri, katta n da natija Infinity yoki yaxlitlangan son bo'ladi. Uni faktorial va teskari faktorial massivlariga o'tkazing.

```ts run
const MOD = 1000000007;

function nCrMod(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  let result = 1;
  for (let i = 1; i <= r; i++) result = (result * (n - r + i)) / i;
  return Math.round(result) % MOD;
}

console.log(nCrMod(5, 2));
```

```ts test
let seed = 1234;
const next = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};
const P = 1000000007n;
const powBig = (base: bigint, exp: bigint): bigint => {
  let result = 1n;
  base %= P;
  while (exp > 0n) {
    if (exp & 1n) result = (result * base) % P;
    base = (base * base) % P;
    exp >>= 1n;
  }
  return result;
};
const reference = (n: number, r: number): number => {
  if (r < 0 || r > n) return 0;
  const k = Math.min(r, n - r);
  let top = 1n;
  let bottom = 1n;
  for (let i = 1; i <= k; i++) {
    top = (top * BigInt(n - k + i)) % P;
    bottom = (bottom * BigInt(i)) % P;
  }
  return Number((top * powBig(bottom, P - 2n)) % P);
};
check("C(5, 2) = 10", () => nCrMod(5, 2) === 10);
check("C(n, 0) = C(n, n) = 1, C(0, 0) = 1", () => nCrMod(10, 0) === 1 && nCrMod(10, 10) === 1 && nCrMod(0, 0) === 1);
check("r > n yoki r < 0: 0", () => nCrMod(4, 7) === 0 && nCrMod(4, -1) === 0);
check("C(1000, 500) mod p = 159835829", () => nCrMod(1000, 500) === 159835829);
check("simmetriya: C(n, r) = C(n, n - r)", () => {
  for (let i = 0; i < 200; i++) {
    const n = 1 + Math.floor(next() * 1000000);
    const r = Math.floor(next() * (n + 1));
    if (nCrMod(n, r) !== nCrMod(n, n - r)) return false;
  }
  return true;
});
check("qator yig'indisi: sum C(1000, r) = 2^1000 mod p", () => {
  let sum = 0;
  for (let r = 0; r <= 1000; r++) sum = (sum + nCrMod(1000, r)) % 1000000007;
  return sum === Number(powBig(2n, 1000n));
});
check("katta n: C(10^6, 5 * 10^5) mustaqil hisob bilan mos", () => nCrMod(1000000, 500000) === reference(1000000, 500000));
check("tasodifiy so'rovlar mustaqil hisob bilan mos", () => {
  for (let i = 0; i < 20; i++) {
    const n = 1 + Math.floor(next() * 1000000);
    const r = Math.floor(next() * (n + 1));
    if (nCrMod(n, r) !== reference(n, r)) return false;
  }
  return true;
});
check("100000 so'rov tez ishlaydi va Pascal tengligini bajaradi", () => {
  for (let i = 0; i < 100000; i++) {
    const n = 2 + Math.floor(next() * 999998);
    const r = 1 + Math.floor(next() * (n - 1));
    if (nCrMod(n, r) !== (nCrMod(n - 1, r - 1) + nCrMod(n - 1, r)) % 1000000007) return false;
  }
  return true;
});
```


Tahlil: starter C(1000, 500) uchun to'g'ri qiymat emas (suzuvchi nuqtali o'tish yo'qotadi). Yechimda fact va invFact massivlari modul darajasida (global o'zgaruvchi) bir marta quriladi, so'rov esa uchta mulMod. 100 000 so'rovli test tezlikni va Pascal tengligini tekshiradi.

## Qachon qo'llamaslik kerak

- **n >= p yoki modul tub emas.** Faktorial usuli yaramaydi (yuqorida). Lucas teoremasi yoki Pascal formulasi.
- **Bitta yoki bir nechta so'rov.** 10^6 faktorial jadvalini bitta C(n, k) uchun qurish ortiqcha: ko'paytirish formulasi O(k) bilan yetadi.
- **Aniq javob kerak, modul yo'q.** C(n, k) tez o'sadi: n = 100 dan keyin Number aniq emas. BigInt va ko'paytirish formulasi (yoki ma'lumotni qisqartirish).
- **n juda katta (10^9 dan yuqori), k kichik.** Jadval o'tmaydi. Ko'paytirish formulasi O(k) va bitta teskari element.
- **Pascal yetarli bo'lsa.** n <= 2000 va ko'p so'rov bo'lsa Pascal jadvali sodda, teskari element va tub modul haqida o'ylamaysiz, modul ixtiyoriy.
- **Kombinatsiyalarni o'zlarini ko'rish kerak bo'lsa.** Hisoblash emas, sanab chiqish (backtracking, 35-dars): bu eksponensial va faqat natija soni emas, ro'yxati kerak bo'lganda.

## Intervyuda

Tanib olish: "nechta usul bor" (sanash), "yo'llar soni" (grid), "bir xil buyumlarni taqsimlash" (stars and bars), "to'g'ri qavs ketma-ketliklari soni" (Catalan). Intervyuda ko'pincha mod 10^9 + 7 ning o'zi aytilmaydi, lekin javob katta bo'lishini aytsangiz kutiladi.

Odatiy savollar: "Unique Paths" (grid yo'llari, DP bilan O(r * c) yoki C(r + c - 2, r - 1) bilan O(min(r, c))), "Pascal's Triangle" va "Pascal's Triangle II" (qatorni O(k) xotirada), "Unique Binary Search Trees" (Catalan sonlari). Intervyuda DP yechimini avval ayting (grid DP, 73-dars), keyin yopiq formulani taklif qiling. Ko'p qilinadigan xatolar: indeks xatosi (r + c - 2 emas, r + c), faktorialni Number bilan hisoblash, modda bo'lishni to'g'ridan-to'g'ri qilish, 2^53 dan oshadigan ko'paytirish.

## Xulosa

- C(n, k) = n! / (k! (n - k)!), Pascal: C(n, k) = C(n - 1, k - 1) + C(n - 1, k). Pascal faqat qo'shishdan iborat va har qanday modulda ishlaydi, lekin O(n * k).
- Tub p va n < p uchun fact va invFact massivlarini O(N) da quramiz: invFact[N] Fermat bilan bir marta, qolgani invFact[i - 1] = invFact[i] * i. Keyin har C(n, k) O(1).
- JavaScript'da a * b ~ 10^18 aniq emas: BigInt yoki b ni 16 bitlik bo'laklarga ajratish (oraliq qiymatlar < 2^47).
- n >= p bo'lsa faktorial 0 mod p va teskari yo'q: Lucas teoremasi. Modul tub bo'lmaganda Pascal.
- Qo'llanishlar: grid yo'llari C(r + c - 2, r - 1), stars and bars C(k + n - 1, n - 1), Catalan sonlari C(2n, n) / (n + 1).
