---
n: 83
slug: tub-sonlar
title: "Tub sonlar: Eratosfen elagi va faktorizatsiya"
summary: "Tub sonni tekshirish (sqrt(n) chegarasi), Eratosfen elagi (p * p dan boshlab belgilash, O(n log log n)), smallest prime factor (spf) massivi bilan O(log x) faktorizatsiya va katta n uchun sqrt(n) gacha sinab ko'rish. Qo'lda bajarilish jadvali, operatsiyalar sanagichi, qoldiq tub ko'paytuvchi tuzog'i va primeFactors mashqi."
duration: 55
sources:
  - id: cp-algo
    note: "Sieve of Eratosthenes maqolasi: algoritm, p * p dan boshlash optimizatsiyasi, O(n log log n) isboti, segmented sieve; Linear sieve va Integer factorization maqolalari"
  - id: cph
    note: "Number theory bobi: tub sonlar va ko'paytuvchilar, sqrt(n) gacha sinab ko'rish bilan faktorizatsiya, Eratosfen elagi"
  - id: clrs
    note: "Number-Theoretic Algorithms bobi: tub sonlar va butun sonning tub ko'paytuvchilarga yagona yoyilishi; tub sonlarni tekshirish usullari haqida umumiy tavsif"
quiz:
  - q: "n = 10^12 tub emas bo'lsa ham uni tekshirish uchun d ni faqat d * d <= n gacha sinab ko'rish yetarli. Nega?"
    options:
      - "Chunki n = a * b (a <= b) bo'lsa, kichik ko'paytuvchi a <= sqrt(n) bo'ladi"
      - "Chunki sqrt(n) dan katta hech bir son n ning bo'luvchisi bo'la olmaydi"
      - "Chunki ketma-ket tub sonlar orasidagi masofa sqrt(n) dan oshmaydi"
      - "Chunki Number turi sqrt(n) dan katta bo'luvchilarni aniq saqlamaydi"
    answer: 0
    explain: "Agar n = a * b va a <= b bo'lsa, a * a <= a * b = n, ya'ni a <= sqrt(n). Demak murakkab sonning eng kichik bo'luvchisi (1 dan keyingisi) sqrt(n) dan oshmaydi. sqrt(n) dan katta bo'luvchilar mavjud (n / a), faqat ular sinashni kerak qilmaydi: ularga mos kichik bo'luvchi allaqachon topilgan bo'lardi. Number hajmi sababi emas: 10^12 < 2^53."
  - q: "Eratosfen elagida n = 100 uchun p = 7 bo'lsa, ichki sikl (belgilash) nechadan boshlanadi va nega?"
    options:
      - "14 dan: 7 ning birinchi yangi karrasi 2 * 7 bo'ladi"
      - "7 dan: p ning o'zi ham karra sifatida belgilanishi kerak"
      - "49 dan: kichik karralarni 2, 3, 5 allaqachon belgilagan"
      - "100 dan: karralar oxirgi sondan teskari tartibda belgilanadi"
    answer: 2
    explain: "7 ning k * 7 karralari, k < 7, tarkibida 2, 3 yoki 5 bor (k ning kichik tub ko'paytuvchisi), shuning uchun ular p = 2, 3, 5 da belgilangan. Yangi son 7 * 7 = 49. 7 ning o'zini belgilash tub sonni o'chirib yuboradi. p * p dan boshlash murakkablikni o'zgartirmaydi, lekin amallar sonini sezilarli kamaytiradi, tashqi sikl esa p * p <= n gacha."
  - q: "Eratosfen elagi nega O(n log n) emas, O(n log log n)?"
    options:
      - "Chunki ichki sikl p * p dan boshlanadi va aynan shu n ln n ni n ln ln n ga tushiradi"
      - "Chunki bitta boolean massiv ishlatiladi va har son ko'pi bilan bir marta belgilanadi"
      - "Chunki tashqi sikl sqrt(n) gacha yuradi, har bir p uchun ichki sikl esa O(1) oladi"
      - "Chunki faqat tub p lar uchun belgilanadi: n/p yig'indisi tublar bo'yicha olinadi"
    answer: 3
    explain: "Agar elak har p = 2, 3, 4, ... uchun n / p ta belgilash qilsa, garmonik qator n ln n bo'lardi. Bizda faqat tub p lar uchun belgilanadi (p tub emas bo'lsa tashlab ketiladi). Tub sonlar bo'yicha 1/p yig'indisi ln ln n kabi o'sadi, shuning uchun jami n ln ln n. p * p dan boshlash konstantani kamaytiradi xolos. Ichki sikl O(1) emas: u n / p marta ishlaydi."
  - q: "spf (smallest prime factor) massivi bor. x = 360 ni tub ko'paytuvchilarga ajratishda x = x / spf[x] necha marta bajariladi?"
    options:
      - "3 marta: faqat 2, 3 va 5 tub ko'paytuvchilar bo'yicha"
      - "6 marta: tub ko'paytuvchilar takrorlari bilan sanaladi"
      - "360 marta: x bittadan kamayib, 1 ga yetguncha bo'linadi"
      - "12 marta: uch xil tub ko'paytuvchining har biriga 4 tadan"
    answer: 1
    explain: "Har qadamda x ni eng kichik tub ko'paytuvchisiga bo'lamiz: 360 -> 180 -> 90 -> 45 -> 15 -> 5 -> 1. 6 ta bo'lish, 6 = 3 + 2 + 1 (2^3, 3^2, 5^1 darajalari yig'indisi). Qadamlar soni sonning tub ko'paytuvchilari soni (takrorlari bilan) ga teng, bu log2(x) dan oshmaydi, shuning uchun O(log x)."
  - q: "Faktorizatsiya sikli `for (let d = 2; d * d <= n; d++) while (n % d === 0) { push(d); n /= d; }` bilan yozilgan, oxirida hech narsa tekshirilmaydi. n = 1994 = 2 * 997 uchun natija?"
    options:
      - "[2, 997]: sikl oxirida 997 ham qo'shiladi"
      - "[2]: qolgan 997 ro'yxatga qo'shilmadi"
      - "[997]: 2 sikl boshida o'tib ketiladi"
      - "[2, 2, 997]: 2 ikki marta qo'shiladi"
    answer: 1
    explain: "d = 2 da n = 997 bo'ladi, keyin d = 3, 4, ... da d * d <= 997 shart d = 31 gacha bajariladi, 997 tub bo'lgani uchun hech bir d bo'lmaydi va sikl tugaydi. n = 997 > 1 qoldi: u tub, lekin kod uni qaytarmaydi. To'g'ri kod sikldan keyin `if (n > 1) push(n)` qo'shadi. Katta tub ko'paytuvchi har doim ko'pi bilan bitta (sqrt(n) dan katta), shuning uchun shu qoldiq tub bo'ladi."
  - q: "Elak massivini yaratishda isPrime[0] va isPrime[1] ni false qilmasak nima bo'ladi?"
    options:
      - "Tub sonlar soni 2 taga ortiq chiqadi: 0 va 1 ham sanaladi"
      - "Hech narsa o'zgarmaydi: elak 0 va 1 ni o'zi false qiladi"
      - "Dastur xato beradi: 0 va 1 indekslari chegaradan chiqadi"
      - "Elak 2 dan boshlab barcha sonlarni tub emas deb belgilaydi"
    answer: 0
    explain: "Boshlang'ich massiv hammasi true, elak faqat p * p dan boshlab belgilaydi, 0 va 1 ni tegmaydi. Ularni qo'lda false qilmasak, sanash 2 ta ortiqcha beradi. 0 va 1 tub emas (tub son - aniq ikkita musbat bo'luvchisi bor, 1 va o'zi). Indeks xatosi chiqmaydi: massiv n + 1 uzunlikda."
task:
  title: "Tub ko'paytuvchilarga ajratish (n <= 10^12)"
  prompt: |
    `primeFactors(n)` funksiyasini yozing: musbat butun n ni tub ko'paytuvchilarga ajratib, `[tub, daraja]` juftliklari massivini tub sonlar o'sish tartibida qaytarsin. Masalan, 360 = 2^3 * 3^2 * 5.

    Cheklovlar: 1 <= n <= 10^12. n = 1 uchun bo'sh massiv. n katta tub son yoki ikki katta tub sonning ko'paytmasi bo'lishi mumkin (sinash d * d <= n gacha ishlashi kerak).

    Misollar:
    - `primeFactors(360)` -> `[[2, 3], [3, 2], [5, 1]]`
    - `primeFactors(14)` -> `[[2, 1], [7, 1]]`
    - `primeFactors(97)` -> `[[97, 1]]`
    - `primeFactors(1)` -> `[]`
  lang: ts
  starter: |
    function primeFactors(n: number): [number, number][] {
      const result: [number, number][] = [];
      for (let d = 2; d * d <= n; d++) {
        let power = 0;
        while (n % d === 0) {
          n /= d;
          power++;
        }
        if (power > 0) result.push([d, power]);
      }
      return result;
    }

    console.log(JSON.stringify(primeFactors(360)));
  solution: |
    function primeFactors(n: number): [number, number][] {
      const result: [number, number][] = [];
      for (let d = 2; d * d <= n; d++) {
        let power = 0;
        while (n % d === 0) {
          n /= d;
          power++;
        }
        if (power > 0) result.push([d, power]);
      }
      if (n > 1) result.push([n, 1]);
      return result;
    }

    console.log(JSON.stringify(primeFactors(360)));
  solutionNotes: |
    - G'oya: d = 2, 3, 4, ... ni d * d <= n gacha sinaymiz; n % d === 0 bo'lsa d ning darajasini hisoblab, n ni d ga bo'lamiz. Tub bo'lmagan d (masalan 4, 6) hech qachon bo'luvchi bo'lmaydi: ularning tub ko'paytuvchilari avval bo'lib yuborilgan.
    - Qoldiq: sikl tugagach n > 1 bo'lsa, u sqrt(n) dan katta bitta tub ko'paytuvchi, uni daraja 1 bilan qo'shamiz. Starter shuni unutadi: 14 va 97 testlari yiqiladi.
    - Murakkablik: O(sqrt(n)) bo'lish, ya'ni n = 10^12 uchun ko'pi bilan 10^6 qadam. Qo'shimcha xotira O(log n).
    - Nozik joylar: n = 1 da bo'sh massiv. `d * d <= n` har safar yangilangan (qisqargan) n bilan tekshiriladi: n bo'linib kamaygani sari sikl erta tugaydi. Qiymatlar 2^53 dan kichik, shuning uchun % va / aniq (d bo'luvchi bo'lganda n / d butun).
  checklist:
    - "Sikl d * d <= n gacha, yangilangan n bilan ishlaydi"
    - "Har bir tub ko'paytuvchining darajasi to'g'ri sanaladi"
    - "Sikldan keyin qoldiq n > 1 bo'lsa tub ko'paytuvchi sifatida qo'shiladi"
    - "n = 1 da bo'sh massiv qaytadi"
    - "n = 10^12 atrofida ham tez ishlaydi (10^6 qadam)"
---

## Muammo

Parolni tekshiruvchi yoki hash jadvalini loyihalovchi kod "bu son tubmi?" degan savolga javob berishi kerak. Savol bitta bo'lsa, javob oson: 2 dan n - 1 gacha hamma sonni bo'lib ko'ramiz. n = 10^12 bo'lsa 10^12 bo'lish kerak, bu juda sekin. Bundan yaxshisi: murakkab sonning bo'luvchisi sqrt(n) dan oshmaydi, shuning uchun 10^6 qadam yetadi.

Savol ko'p bo'lsa boshqa muammo chiqadi: 1 dan 10^7 gacha barcha tub sonlarni topish kerak. Har bir son uchun sqrt(n) bo'lish qo'llansa, har bir tub son uchun 3000 ga yaqin bo'lish kerak (sqrt(10^7) ~ 3162): umumiy ish eng yomon holatda O(n sqrt n). Bu holda boshqa g'oya kerak: har bir sonni alohida tekshirish o'rniga tub sonlarning karralarini o'chirish. Uchinchi muammo: 10^5 ta so'rov, har birida 10^6 gacha bo'lgan sonni tub ko'paytuvchilarga ajratish. Har so'rovga sqrt(n) = 1000 qadam ham bo'lsa, jami 10^8; yaxshi, lekin n = 10^6 gacha bo'lgan bir martalik oldindan hisoblash bilan har so'rovni 20 qadamda hal qilish mumkin.

Bu darsda uchta asbob: sqrt(n) bilan tekshirish va ajratish, Eratosfen elagi (sieve of Eratosthenes) va "eng kichik tub ko'paytuvchi" massivi (spf).

## Asosiy g'oya

### Bitta sonni tekshirish: sqrt(n) gacha

Kuzatish: n = a * b va a <= b bo'lsa, a * a <= a * b = n, ya'ni a <= sqrt(n). Murakkab sonning (1 dan farqli) eng kichik bo'luvchisi sqrt(n) dan oshmaydi. Shuning uchun d ni 2 dan d * d <= n gacha sinash yetadi: hech bir d bo'lmasa, n tub. Murakkablik O(sqrt n). Qo'shimcha: 2 ni alohida tekshirib, keyin faqat toq d lar bilan yurish ishni ikki baravar kamaytiradi.

### Eratosfen elagi

Kuzatish: tub sonlarni topish uchun har bir sonni tekshirmasdan, tub sonning karralarini "tub emas" deb belgilab chiqsak, belgilanmay qolgan sonlar tub. Algoritm: `isPrime[0..n]` hammasi true, 0 va 1 false. p = 2, 3, 4, ... uchun: agar isPrime[p] true bo'lsa (p tub), p * p dan boshlab p qadam bilan n gacha hamma sonni false qilamiz.

Nega p * p dan? p ning k * p karralari (k < p) tarkibida k ning kichik tub ko'paytuvchisi bor, shuning uchun ular kichik tub sonlar bilan allaqachon belgilangan. Yangi son p * p. Shuning uchun tashqi sikl ham p * p <= n gacha ishlaydi.

Qo'lda: n = 30.

| p | isPrime[p] | Belgilanadigan sonlar (p * p dan p qadam bilan) |
| --- | --- | --- |
| 2 | true | 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30 |
| 3 | true | 9, 12, 15, 18, 21, 24, 27, 30 |
| 4 | false | o'tkazib yuboriladi |
| 5 | true | 25, 30 |
| 6 | p * p = 36 > 30 | tugadi |

Belgilanmay qolganlar: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29. Bular 30 gacha bo'lgan 10 ta tub son.

### Murakkablik

Har tub p uchun ichki sikl ~n / p qadam qiladi. Agar barcha p = 2, 3, 4, ... uchun qilsak, yig'indi n(1/2 + 1/3 + 1/4 + ...), ya'ni garmonik qator n ln n (3-darsdagi `harmonic` sikli shu). Biz faqat tub p lar uchun qilamiz: jami n * sum(1/p, p tub, p <= n). Tub sonlar teskarilari yig'indisi ln ln n kabi o'sadi (cp-algorithms bu natijani isbot bilan beradi), shuning uchun elak O(n log log n). ln ln 10^7 ~ 2.8: amalda deyarli chiziqli. Xotira O(n): n = 10^7 uchun `Uint8Array` 10 MB (har element 1 bayt).

Quyidagi kod bitta-bitta tekshirish (trial division) va elakni 100 000 gacha solishtiradi: qaysi usul necha amal qiladi.

```ts run
function trialSteps(n: number): { prime: boolean; steps: number } {
  if (n < 2) return { prime: false, steps: 0 };
  let steps = 0;
  for (let d = 2; d * d <= n; d++) {
    steps++;
    if (n % d === 0) return { prime: false, steps };
  }
  return { prime: true, steps };
}

function sieve(limit: number): { isPrime: Uint8Array; marks: number } {
  const isPrime = new Uint8Array(limit + 1).fill(1);
  isPrime[0] = 0;
  if (limit >= 1) isPrime[1] = 0;
  let marks = 0;
  for (let p = 2; p * p <= limit; p++) {
    if (!isPrime[p]) continue;
    for (let multiple = p * p; multiple <= limit; multiple += p) {
      isPrime[multiple] = 0;
      marks++;
    }
  }
  return { isPrime, marks };
}

const small = sieve(30);
const list: number[] = [];
for (let i = 0; i <= 30; i++) if (small.isPrime[i]) list.push(i);
console.log("30 gacha tublar: " + list.join(" ") + " (belgilashlar: " + small.marks + ")");

const limit = 100000;
let trialTotal = 0;
let trialPrimes = 0;
for (let n = 0; n <= limit; n++) {
  const result = trialSteps(n);
  trialTotal += result.steps;
  if (result.prime) trialPrimes++;
}
const big = sieve(limit);
let sievePrimes = 0;
for (let i = 0; i <= limit; i++) sievePrimes += big.isPrime[i];
console.log("n=" + limit + ": tub sonlar trial=" + trialPrimes + ", sieve=" + sievePrimes);
console.log("bo'lishlar (trial): " + trialTotal + ", belgilashlar (sieve): " + big.marks);

for (const n of [1000000, 10000000]) {
  const marked = sieve(n);
  let count = 0;
  for (let i = 0; i <= n; i++) count += marked.isPrime[i];
  console.log("n=" + n + ": tublar " + count + ", belgilashlar " + marked.marks);
}
```

```text
30 gacha tublar: 2 3 5 7 11 13 17 19 23 29 (belgilashlar: 24)
n=100000: tub sonlar trial=9592, sieve=9592
bo'lishlar (trial): 2745694, belgilashlar (sieve): 193078
n=1000000: tublar 78498, belgilashlar 2122048
n=10000000: tublar 664579, belgilashlar 22850051
```

30 gacha 10 ta tub son va 24 ta belgilash (14 + 8 + 2): ba'zi sonlar bir necha marta belgilangan (masalan 12 ni 2 va 3 belgilaydi). 100 000 gacha ikkala usul bir xil 9592 ta tub son topdi, lekin trial division 2 745 694 ta bo'lish qildi, elak esa atigi 193 078 ta belgilash. n = 10^7 da belgilashlar soni 2.3 * n atrofida: n ln ln n o'sishiga mos (ln ln 10^7 ~ 2.8).

### Smallest prime factor (spf) massivi

Elakni kengaytiramiz: har bir son uchun uning eng kichik tub ko'paytuvchisini saqlaymiz. `spf[x] = 0` bo'lsa x hali hech kim tomonidan belgilanmagan: demak x tub, `spf[x] = x`. Tub p topilganda p * p dan boshlab karralariga, agar ularning spf'i hali nol bo'lsa, `spf[multiple] = p` yozamiz. Eng kichik tub avval keladi, shuning uchun birinchi yozuv to'g'ri.

Faktorizatsiya: x > 1 bo'lsa, `p = spf[x]`, p ni natijaga qo'shamiz, `x = x / p`, takrorlaymiz. Har qadam sonning tub ko'paytuvchilaridan birini olib tashlaydi, ularning soni (takrorlari bilan) log2(x) dan oshmaydi: har so'rov O(log x). Oldindan hisoblash O(n log log n) (spf bilan elak).

Quyidagi kod 10^6 gacha spf massivini quradi va bir nechta so'rovni hal qiladi. Katta n (10^12) uchun spf massivi yaramaydi (xotira), shuning uchun sqrt(n) gacha sinash ishlatiladi: sikl tugagach qoldiq n > 1 bo'lsa, u tub.

```ts run
function buildSpf(limit: number): Int32Array {
  const spf = new Int32Array(limit + 1);
  for (let i = 2; i <= limit; i++) {
    if (spf[i] !== 0) continue;
    spf[i] = i;
    for (let multiple = i * i; multiple <= limit; multiple += i) {
      if (spf[multiple] === 0) spf[multiple] = i;
    }
  }
  return spf;
}

function factorizeSpf(x: number, spf: Int32Array): string {
  const parts: string[] = [];
  while (x > 1) {
    const p = spf[x];
    let power = 0;
    while (x % p === 0) {
      x /= p;
      power++;
    }
    parts.push(power === 1 ? String(p) : p + "^" + power);
  }
  return parts.join(" * ");
}

function factorizeTrial(n: number): string {
  const parts: string[] = [];
  for (let d = 2; d * d <= n; d++) {
    if (n % d !== 0) continue;
    let power = 0;
    while (n % d === 0) {
      n /= d;
      power++;
    }
    parts.push(power === 1 ? String(d) : d + "^" + power);
  }
  if (n > 1) parts.push(String(n)); // sqrt(n) dan katta qoldiq tub
  return parts.join(" * ");
}

const spf = buildSpf(1000000);
for (const x of [360, 999983, 1000000, 720720, 65536]) {
  console.log(x + " = " + factorizeSpf(x, spf));
}
for (const n of [999999999999, 999999999989, 1099511627776, 999962000357]) {
  console.log(n + " = " + factorizeTrial(n));
}
```

```text
360 = 2^3 * 3^2 * 5
999983 = 999983
1000000 = 2^6 * 5^6
720720 = 2^4 * 3^2 * 5 * 7 * 11 * 13
65536 = 2^16
999999999999 = 3^3 * 7 * 11 * 13 * 37 * 101 * 9901
999999999989 = 999999999989
1099511627776 = 2^40
999962000357 = 999979 * 999983
```

999983 - 10^6 gacha eng katta tub son (spf[999983] = 999983). 10^12 - 1 uchun sikl 3, 7, 11, 13, 37, 101 ni ajratgach n = 9901 ga tushadi va d ~ 100 da to'xtaydi, shuning uchun qadamlar kam; 999999999989 esa tub, shuning uchun sikl 10^6 ga yaqin qadam qiladi. Oxirgi son ikki katta tub (999983 va 999979) ko'paytmasi: sikl d = 999979 gacha yuradi, qoldiq esa 999983 tub.

## Chuqurroq: chegaralar, optimizatsiyalar va xatolar

### Nega qoldiq tub bo'ladi

Sikl d * d <= n gacha ishlaydi va n har bo'linishda kichrayadi. Sikl tugaganda d * d > n (yangilangan n uchun) va n ning hech bir d' < d bo'luvchisi qolmagan (hammasi bo'lib bo'lingan). Agar n murakkab bo'lsa, uning eng kichik tub bo'luvchisi sqrt(n) dan oshmaydi, ya'ni d dan kichik: mumkin emas. Demak qoldiq n > 1 tub. Bu qoldiqni `if (n > 1) push(n)` bilan qo'shmasak, katta tub ko'paytuvchi yo'qoladi: n = 14, 97, 1994 kabi sonlarda xato.

### Tub bo'lmagan d lar nega bo'luvchi bo'lmaydi

d = 4 ga yetganda n ning 2 ga bo'linishi to'liq tugatilgan (while ichida n 2 ga bo'linmay qolguncha bo'lingan), shuning uchun n 4 ga bo'linmaydi. Umuman d murakkab bo'lsa, uning tub ko'paytuvchilari d dan kichik va allaqachon "yutib yuborilgan". Demak kod faqat tub bo'luvchilarni qabul qiladi, ularni oldindan bilish shart emas.

### Optimizatsiyalar

- Faqat toq sonlar: 2 ni alohida qayta ishlab, d ni 3 dan 2 qadam bilan yuramiz. Elakda ham faqat toq sonlarni saqlab xotirani yarmiga kamaytirish mumkin.
- Tashqi sikl sqrt(n) gacha: undan keyin belgilanadigan yangi son yo'q (p * p > n).
- Massiv turi: `Uint8Array` har belgi uchun 1 bayt; oddiy `Array<boolean>` har element uchun odatda bir necha bayt ishlatadi (6-dars: xotira va cache).
- Linear sieve: har murakkab sonni aynan bir marta (eng kichik tub ko'paytuvchisi bilan) belgilaydi va O(n) vaqt beradi, spf ni ham o'zi to'ldiradi (cp-algorithms'da to'liq tavsif). Amalda n ~ 10^7 uchun farq kam, oddiy elak yetarli.
- Segmented sieve: [L, R] oralig'ida (R ~ 10^12 gacha, R - L ~ 10^6) tub sonlarni topish uchun sqrt(R) gacha tub sonlarni topib, ular bilan oraliqni belgilaydi; xotira O(sqrt R + R - L).

### Tub sonlar qancha

Tub sonlarning zichligi n gacha ~ n / ln n (tub sonlar teoremasi). 10^6 gacha 78 498 ta, ya'ni 7.8 foiz; 10^7 gacha 664 579 ta, 6.6 foiz. Bu elak natijasi kodda chiqdi. Shu sababli "n-chi tub son" kabi masalalarda chegarani baholash mumkin: n-chi tub son n ln n ga yaqin.

### Yagona yoyilish

Har musbat butun son tub ko'paytuvchilar ko'paytmasi sifatida tartib aniqligida yagona yoziladi (arifmetikaning asosiy teoremasi). Bu faktorizatsiyaga asoslangan formulalarni to'g'ri qiladi: bo'luvchilar soni (daraja + 1 larning ko'paytmasi), gcd va lcm (82-dars) ko'rsatkichlarning min va max'i bilan.

### Tez-tez uchraydigan xatolar

- `isPrime[0]` va `isPrime[1]` ni false qilmaslik.
- Ichki siklni 2 * p dan boshlash natijani buzmaydi, faqat ishni ko'paytiradi. Lekin tashqi sikl shartini `p * p <= n` o'rniga `p <= n` yozsangiz ham to'g'ri, ammo ancha sekin.
- Murakkab sonni tub deb qabul qilish: sikl `d < n` o'rniga `d * d < n` yozish (n = 4, 9, 25 da xato: kvadratlar).
- Elakni n = 10^9 gacha qurishga urinish: xotira 1 GB.

## Misol: primeFactors

Katta n uchun spf massivi yaramaydi, sqrt(n) gacha sinash va qoldiq tekshiruvi yetadi. Bu mashqning mazmuni.

### Mashq: primeFactors

Starter faktorizatsiya siklini yozgan, lekin sikldan keyin qoldiqni unutgan: 14 uchun faqat [2, 1] qaytaradi. Uni to'g'rilang.

```ts run
function primeFactors(n: number): [number, number][] {
  const result: [number, number][] = [];
  for (let d = 2; d * d <= n; d++) {
    let power = 0;
    while (n % d === 0) {
      n /= d;
      power++;
    }
    if (power > 0) result.push([d, power]);
  }
  return result;
}

console.log(JSON.stringify(primeFactors(360)));
```

```ts test
const same = (a: [number, number][], b: [number, number][]) => JSON.stringify(a) === JSON.stringify(b);
check("n = 1: bo'sh", () => same(primeFactors(1), []));
check("360 = 2^3 * 3^2 * 5", () => same(primeFactors(360), [[2, 3], [3, 2], [5, 1]]));
check("14 = 2 * 7 (qoldiq tub)", () => same(primeFactors(14), [[2, 1], [7, 1]]));
check("tub son 97", () => same(primeFactors(97), [[97, 1]]));
check("ikkining darajasi: 2^40", () => same(primeFactors(1099511627776), [[2, 40]]));
check("10^12 - 1 = 3^3 * 7 * 11 * 13 * 37 * 101 * 9901", () =>
  same(primeFactors(999999999999), [[3, 3], [7, 1], [11, 1], [13, 1], [37, 1], [101, 1], [9901, 1]]));
check("katta tub son 999999999989", () => same(primeFactors(999999999989), [[999999999989, 1]]));
check("ikki katta tub ko'paytmasi", () => same(primeFactors(999983 * 999979), [[999979, 1], [999983, 1]]));
check("ko'paytma qayta tiklanadi: n = 1..3000", () => {
  for (let n = 1; n <= 3000; n++) {
    let product = 1;
    for (const [p, e] of primeFactors(n)) product *= p ** e;
    if (product !== n) return false;
  }
  return true;
});
```


Tahlil: starter 360 uchun [[2, 3], [3, 2]] qaytaradi: 2 va 3 chiqarilgandan keyin n = 5 qoladi, sikl d * d <= 5 da to'xtaydi va 5 yo'qoladi. Yechimdagi bitta qator `if (n > 1) result.push([n, 1])` bu holni to'g'rilaydi. Ikki katta tub ko'paytmasi testi ham shuni sinaydi: sikl d = 999979 gacha yuradi (10^6 qadam), 999983 qoldiq sifatida qo'shiladi.

## Qachon qo'llamaslik kerak

- **Bitta son uchun elak.** Faqat bitta n ni tekshirsangiz, O(n) xotira va vaqt behuda: sqrt(n) bilan sinash yetadi.
- **n juda katta (10^9 dan yuqori) elak.** Xotira o'tmaydi. Oraliq uchun segmented sieve, bitta son uchun sqrt(n) gacha sinash.
- **n ~ 10^18 atrofida.** sqrt(n) = 10^9 qadam ham ko'p. Kuchli sonlar uchun ehtimolli Miller-Rabin testi va Pollard rho kabi usullar kerak (cp-algorithms'da bor; bu darsda yo'q). Number 2^53 dan katta sonlarni aniq saqlamaydi: BigInt ham kerak bo'ladi (86-dars).
- **Faqat bir necha so'rov.** spf massivini oldindan qurish (n ~ 10^7) kam so'rovda foyda bermaydi: har so'rovni sqrt(x) bilan hal qilish soddaroq.
- **Kriptografik tub sonlar.** Katta tub sonlarni elak bilan emas, ehtimolli testlar bilan topiladi. O'quv elagi buning uchun emas.

## Intervyuda

Tub sonlar intervyuda ikki ko'rinishda keladi. Birinchisi: "n gacha nechta tub son bor" (elak), "son tubmi" (sqrt(n)), "bo'luvchilar soni" yoki "tub ko'paytuvchilarga ajrating" (sikl + qoldiq). Ikkinchisi yashirin: "kvadrat bo'lmagan sonlar", "faqat 2, 3, 5 ko'paytuvchili sonlar" (ugly numbers), "o'zaro tub juftliklar" - bularda faktorizatsiya yoki gcd (82-dars) kerak bo'ladi.

Intervyuda quyidagilarni ayting: sqrt(n) isboti (a <= sqrt n), elakning p * p dan boshlanishi sababi, murakkablik O(n log log n) va uning sababi (faqat tub p lar bo'yicha), 0 va 1 holati, qoldiq tub ko'paytuvchi. Ko'p qilinadigan xatolar: `d * d < n` (kvadratlarni o'tkazib yuborish), qoldiqni unutish, `isPrime[1] = true`, elak massivini `Array<boolean>` bilan n = 10^7 uchun qurish (sekin va ko'p xotira).

Klassik masalalar (nomlari bilan): "Count Primes", "Ugly Number", "Prime Factorization", "Number of Divisors". Elak g'oyasi (karralarini o'chirish) boshqa masalalarda ham uchraydi: har bir son uchun bo'luvchilarni yig'ish (n * (1/1 + 1/2 + ...) = n ln n).

## Xulosa

- Murakkab sonning eng kichik bo'luvchisi sqrt(n) dan oshmaydi: tub tekshirish va faktorizatsiya O(sqrt n). Faktorizatsiya sikli tugagach qoldiq n > 1 bo'lsa, u tub ko'paytuvchi (uni qo'shishni unutmang).
- Eratosfen elagi tub p ning karralarini p * p dan p qadam bilan belgilaydi, tashqi sikl p * p <= n gacha. Vaqt O(n log log n), xotira O(n); `Uint8Array` bilan.
- O(n log log n) sababi: belgilash faqat tub p lar uchun va sum(1/p) ~ ln ln n; hamma p uchun garmonik qator n ln n bo'lardi.
- spf massivi bilan har x <= n ni O(log x) da tub ko'paytuvchilarga ajratamiz; n ~ 10^12 uchun spf yaramaydi, sqrt(n) gacha sinash ishlatiladi.
- Chegaralar: n ~ 10^9 dan katta elak xotiraga sig'maydi (segmented sieve), n ~ 10^18 uchun ehtimolli testlar va Pollard rho kerak.
