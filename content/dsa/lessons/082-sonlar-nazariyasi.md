---
n: 82
slug: sonlar-nazariyasi
title: "Sonlar nazariyasi: GCD, modular arifmetika, tez darajaga ko'tarish"
summary: "Evklid algoritmi va uning O(log n) tahlili (har ikki qadamda son yarmidan kamayadi), lcm, kengaytirilgan Evklid, modular arifmetika (manfiy qoldiq, ko'paytirish, teskari element, Fermat teoremasi), binary exponentiation va JavaScript'dagi 2^53 chegarasi sababli ko'paytirishda BigInt'dan foydalanish. Qo'lda bajarilish jadvallari, stress-test va powMod mashqi."
duration: 60
sources:
  - id: clrs
    note: "Number-Theoretic Algorithms bobi: Evklid algoritmi va uning tahlili (Lame teoremasi), kengaytirilgan Evklid, modular arifmetika, takroriy kvadratga ko'tarish"
  - id: cp-algo
    note: "Euclidean algorithm, Extended Euclidean algorithm, Binary exponentiation va Modular inverse maqolalari: murakkablik, Fermat teoremasi orqali teskari element"
  - id: cph
    note: "Number theory bobi: modular arifmetika, tez darajaga ko'tarish, Evklid algoritmi, teskari element"
quiz:
  - q: "Nega gcd(a, b) = gcd(b, a mod b) (a >= b > 0)?"
    options:
      - "Chunki a mod b doim b dan kichik bo'ladi, sonlar kichraygani uchun gcd o'zgarmay qoladi"
      - "(a, b) va (b, a mod b) juftliklarining umumiy bo'luvchilari to'plami aynan bir xil"
      - "Chunki a mod b doim a ning bo'luvchisi bo'ladi, shuning uchun gcd shu qoldiqqa o'tadi"
      - "Tenglik a va b o'zaro tub bo'lgandagina o'rinli, chunki shunda gcd o'zgarmay qoladi"
    answer: 1
    explain: "d | a va d | b bo'lsa, d | (a - q * b), ya'ni d | (a mod b). Teskari yo'nalishda d | b va d | (a mod b) bo'lsa, d | (q * b + a mod b) = a. Umumiy bo'luvchilar to'plami bir xil, shuning uchun eng kattalari ham bir xil. Tezlashish bu tenglikning sababi emas, uning natijasi. b har doim a ning bo'luvchisi emas (aks holda gcd = b bo'lardi). Tub sonlar sharti yo'q."
  - q: "Evklid algoritmining qadamlari soni qaysi kirishlarda eng ko'p bo'ladi va nega logarifmik?"
    options:
      - "Ikkita tub sonda: ular bo'linmaydi, shuning uchun qadamlar soni sqrt(a) tartibida bo'ladi"
      - "Juda katta sonlarda: har qadamda b ga kamayadi, qadamlar soni a qiymatiga chiziqli"
      - "Ikkala son teng bo'lganda: qoldiqlar sekin kamayadi, har qadamda atigi bittaga"
      - "Ketma-ket Fibonachchi sonlarida: har ikki qadamda katta son kamida yarmiga kamayadi"
    answer: 3
    explain: "a >= b bo'lsin. b <= a / 2 bo'lsa a mod b < b <= a / 2; b > a / 2 bo'lsa a mod b = a - b < a / 2. Demak har qadamdan keyin juftlikning birinchi soni (a) keyingi qadamda yarmidan kam. Ketma-ket Fibonachchi sonlari eng sekin kamayadi (qoldiq doim keyingi Fibonachchi). Teng sonlarda bitta qadam, tub sonlarda esa ko'p qadam shart emas. Qiymatga chiziqli qadamlar sonlar katta bo'lganda ham o'sishi 'logarifmik' degan isbot bilan zid."
  - q: "JavaScript'da MOD = 1e9 + 7 uchun (a * b) % MOD ni a = b = 999999999 bilan hisoblasak nima bo'ladi?"
    options:
      - "Ko'paytma 2^53 dan katta: natija xato xabarisiz noto'g'ri bo'ladi"
      - "RangeError otiladi: ko'paytma Number.MAX_SAFE_INTEGER chegarasidan katta bo'lib ketadi"
      - "Natija aniq chiqadi, chunki % operatori oraliq ko'paytmani yaxlitlamasdan bo'ladi"
      - "NaN qaytadi, chunki 2^53 dan katta qiymat Number turida umuman ifodalanmaydi"
    answer: 0
    explain: "Number IEEE 754 double: 2^53 gacha butun sonlar aniq. 999999999^2 ~ 10^18 > 2^53 ~ 9 * 10^15, ko'paytma yaxlitlanadi va % yaxlitlangan sondan olinadi: natija 64 (to'g'ri) emas. Hech qanday istisno yoki ogohlantirish yo'q: xato jimgina keladi. RangeError va NaN bu holatda chiqmaydi. Yechim: ko'paytirishni BigInt bilan qilish (yoki sonni bo'laklarga bo'lish)."
  - q: "JavaScript'da (-7) % 5 nima beradi va 0..4 oralig'idagi qoldiqni qanday olamiz?"
    options:
      - "3; % doim manfiy emas"
      - "-2; Math.abs(x % m) berib 2 chiqadi"
      - "-2; ((x % m) + m) % m berib 3 chiqadi"
      - "2; % ishorani tashlaydi"
    answer: 2
    explain: "JavaScript'da % qoldig'i bo'linuvchining (x) ishorasini oladi: -7 = 5 * (-1) + (-2), qoldiq -2. Matematik 'mod' esa 0..m-1 oralig'ida: -7 = 5 * (-2) + 3, 3. Formula ((x % m) + m) % m: x % m (-m, m) oralig'ida, m qo'shish uni (0, 2m) ga o'tkazadi, yana % m 0..m-1. Math.abs 2 beradi va noto'g'ri: 3 va 2 bir xil sinfda emas."
  - q: "Modul 10 bo'lsa, 4 ning teskarisi (4 * x = 1 mod 10) mavjudmi?"
    options:
      - "Ha: Fermat teoremasi bo'yicha teskarisi 4^8 mod 10 ga teng"
      - "Ha: x = 3, chunki 4 * 3 = 12 va 12 ni 10 ga bo'lish mumkin"
      - "Yo'q: 4 juft son, juft sonlarning hech qaysi modulda teskarisi yo'q"
      - "Yo'q: gcd(4, 10) = 2, teskari element faqat gcd = 1 da bor"
    answer: 3
    explain: "4 * x doim juft, 10 ga bo'lganda qoldiq ham juft bo'ladi, 1 bo'la olmaydi. Umumiy qoida: a * x = 1 (mod m) yechimi faqat gcd(a, m) = 1 bo'lganda bor (kengaytirilgan Evklid x, y topadi: a * x + m * y = 1). Fermat teoremasi m tub bo'lgandagina ishlaydi (10 tub emas). 'Juft sonlarning teskarisi yo'q' degan javob noto'g'ri: modul toq bo'lsa juft sonning teskarisi bor, masalan 2 * 4 = 8 = 1 mod 7."
  - q: "Binary exponentiation'da exp = 13 (ikkilikda 1101) uchun nechta kvadratga ko'tarish va ko'paytirish bajariladi (natijaga qo'shiladigan ko'paytirishlar bilan)?"
    options:
      - "13 ta ko'paytirish: base natijaga ketma-ket 13 marta ko'paytiriladi"
      - "4 ta kvadratga ko'tarish va 3 ta ko'paytirish (uchta 1 bit)"
      - "4 ta kvadratga ko'tarish va 4 ta ko'paytirish (har bitda bitta)"
      - "3 ta kvadratga ko'tarish va 2 ta ko'paytirish (faqat yuqori bitlar)"
    answer: 1
    explain: "13 = 1101 (ikkilik): 4 ta bit, 1 bo'lgan bitlar 3 ta. Kod har iteratsiyada base ni kvadratga ko'taradi (4 marta) va bit 1 bo'lsa result ni base ga ko'paytiradi (3 marta). Jami 7 ta amal, 13 emas. 'Har bitda ko'paytiriladi' noto'g'ri: bit 0 bo'lsa faqat base kvadratga ko'tariladi. Umumiy qoida: bitlar soni log2(exp) + 1 ga teng, ko'pi bilan 2 log2(exp) ta ko'paytirish."
task:
  title: "powMod: katta darajani modul bo'yicha hisoblash"
  prompt: |
    `powMod(base, exp, mod)` funksiyasini yozing: `base^exp mod mod` ni qaytarsin. `exp` juda katta bo'lishi mumkin, shuning uchun darajani bir-bir ko'paytirish yaramaydi. Ko'paytma 2^53 dan oshib ketishi mumkin, shuning uchun hisoblashda aniqlik yo'qolmasligi kerak.

    Cheklovlar: 0 <= base <= 10^15, 0 <= exp <= 2^53 - 1 (Number.MAX_SAFE_INTEGER), 1 <= mod <= 10^15. `base` mod dan katta bo'lishi mumkin. 0^0 = 1 deb olinadi (mod = 1 bo'lsa natija 0). Natija 0 <= natija < mod.

    Misollar:
    - `powMod(2, 10, 1000)` -> `24`
    - `powMod(3, 13, 1000)` -> `323`
    - `powMod(999999999, 2, 1000000007)` -> `64`
  lang: ts
  starter: |
    function powMod(base: number, exp: number, mod: number): number {
      // Hozir: Math.pow bilan, katta darajada xato
      return Math.pow(base, exp) % mod;
    }

    console.log(powMod(2, 10, 1000));
  solution: |
    function powMod(base: number, exp: number, mod: number): number {
      const m = BigInt(mod);
      let result = 1n % m;
      let b = BigInt(base) % m;
      let e = BigInt(exp);
      while (e > 0n) {
        if (e & 1n) result = (result * b) % m;
        b = (b * b) % m;
        e >>= 1n;
      }
      return Number(result);
    }

    console.log(powMod(2, 10, 1000));
  solutionNotes: |
    - G'oya: binary exponentiation. exp ning bitlarini o'ngdan chapga o'qiymiz: bit 1 bo'lsa natijani joriy base bilan ko'paytiramiz, har qadamda base ni kvadratga ko'taramiz. Har ko'paytirishdan keyin mod bo'yicha qoldiq olinadi, sonlar mod dan oshmaydi.
    - Ko'paytma (mod 10^15 gacha) 10^30 ga yetadi, shuning uchun hisoblash BigInt bilan. exp ham BigInt'ga o'tkaziladi: `e & 1n`, `e >>= 1n`.
    - Murakkablik: O(log exp) ko'paytirish (ko'pi bilan 2 * 53), xotira O(1).
    - Nozik joylar: mod = 1 bo'lsa natija 0 (`1 % 1`); exp = 0 da natija 1 % mod; base mod dan katta bo'lsa avval base % mod; Math.pow(base, exp) % mod yaramaydi, chunki Math.pow Infinity yoki yaxlitlangan qiymat beradi.
  checklist:
    - "exp ning bitlari bo'yicha O(log exp) ko'paytirish"
    - "Ko'paytirish BigInt bilan (2^53 dan oshganda ham aniq)"
    - "exp = 0 va mod = 1 chegara holatlari to'g'ri"
    - "base mod dan katta bo'lganda avval qoldiq olinadi"
    - "Natija 0 <= natija < mod"
---

## Muammo

Ikkita davriy vazifa bor: biri har 12 daqiqada, ikkinchisi har 18 daqiqada ishga tushadi. Ular birinchi marta qachon bir vaqtda ishga tushadi? Javob 36, ya'ni 12 va 18 ning eng kichik umumiy karralisi (lcm). Uni topish uchun eng katta umumiy bo'luvchi (gcd) kerak: lcm(a, b) = a / gcd(a, b) * b.

Ikkinchi vaziyat: kasr surat va maxrajini qisqartirish uchun ham gcd kerak. Uchinchisi: "n ta elementdan k tasini tanlash usullari soni" yoki "n-chi Fibonachchi soni" juda katta bo'ladi va masalada "javobni 10^9 + 7 ga bo'lgandagi qoldiq sifatida bering" deyiladi. Bu modular arifmetika: yig'indi, ayirma, ko'paytma qoldiqlari bilan hisoblash. To'rtinchisi: `a^b mod m`, bu yerda b ~ 10^18. b marta ko'paytirish 10^18 qadam: soniyasiga milliard amal bilan ham o'ttiz yildan ko'p.

Sodda gcd: ikkala sonni ham bo'ladigan eng katta d ni topish uchun d ni min(a, b) dan 1 gacha tushirib sinab ko'ramiz. Sonlar 10^12 atrofida bo'lsa 10^12 qadam. Bu darsda ularning hammasini logarifmik vaqtda hisoblaymiz: Evklid algoritmi 10^12 atrofidagi sonlar uchun gcd'ni bir necha o'nlab qadamda, tez daraja esa b ~ 10^18 uchun a^b mod m ni 60 atrofidagi ko'paytirishda topadi.

## Asosiy g'oya

### Evklid algoritmi

Kuzatish: a >= b > 0 bo'lsin va a = q * b + r (r = a mod b). a va b ning har qanday umumiy bo'luvchisi d uchun d | a va d | b, demak d | (a - q * b) = r. Teskarisi: b va r ning umumiy bo'luvchisi a = q * b + r ni ham bo'ladi. Umumiy bo'luvchilar to'plami bir xil, demak gcd(a, b) = gcd(b, a mod b). Juftlik kichrayib boradi va oxirida b = 0 bo'ladi: gcd(a, 0) = a.

Qo'lda: gcd(2024, 1100).

| Qadam | a | b | a mod b |
| --- | --- | --- | --- |
| 1 | 2024 | 1100 | 924 |
| 2 | 1100 | 924 | 176 |
| 3 | 924 | 176 | 44 |
| 4 | 176 | 44 | 0 |
| 5 | 44 | 0 | to'xtadi |

gcd(2024, 1100) = 44. Tekshiruv: 2024 = 44 * 46, 1100 = 44 * 25, va 46 bilan 25 o'zaro tub. lcm = 2024 / 44 * 1100 = 50600.

lcm ni hisoblashda `a / gcd * b` tartibini saqlang: avval bo'lish (aniq bo'linadi), keyin ko'paytirish, shunda oraliq natija a * b ga yetmaydi (2^53 dan oshish xavfi kam).

### Murakkablik: nega log

a >= b bo'lsin. Ikki holat: agar b <= a / 2, u holda a mod b < b <= a / 2. Agar b > a / 2, u holda a mod b = a - b < a / 2. Har ikki holatda a mod b < a / 2. Demak (a, b) juftligi bir qadamda (b, r) ga o'tadi, keyingi qadamda (r, b mod r) ga, va r = a mod b < a / 2. Ya'ni har ikki qadamdan keyin juftlikning birinchi soni kamida ikki baravar kichrayadi. Shuning uchun qadamlar soni ko'pi bilan 2 * log2(a) + O(1). Eng yomon holat - ketma-ket Fibonachchi sonlari (Lame teoremasi): har qadamda qoldiq keyingi kichik Fibonachchi soni bo'lgani uchun son eng sekin kamayadi. Quyidagi kod buni o'lchaydi.

```ts run
function gcdNaive(a: number, b: number): { value: number; steps: number } {
  let steps = 0;
  for (let d = Math.min(a, b); d >= 1; d--) {
    steps++;
    if (a % d === 0 && b % d === 0) return { value: d, steps };
  }
  return { value: 0, steps };
}

function gcd(a: number, b: number): { value: number; steps: number } {
  let steps = 0;
  while (b !== 0) {
    [a, b] = [b, a % b];
    steps++;
  }
  return { value: a, steps };
}

function lcm(a: number, b: number): number {
  return (a / gcd(a, b).value) * b;
}

console.log("gcd(2024, 1100) = " + gcd(2024, 1100).value + ", lcm = " + lcm(2024, 1100));
console.log("lcm(12, 18) = " + lcm(12, 18));

const naive = gcdNaive(1000003, 1000033);
const euclid = gcd(1000003, 1000033);
console.log("gcd(1000003, 1000033): naive " + naive.steps + " qadam, Evklid " + euclid.steps + " qadam, qiymat " + euclid.value);

let prev = 1;
let cur = 1;
for (let i = 3; i <= 78; i++) [prev, cur] = [cur, prev + cur];
const worst = gcd(cur, prev);
console.log("F77 = " + prev + ", F78 = " + cur + ": " + worst.steps + " qadam, 2*log2(F78) = " + Math.floor(2 * Math.log2(cur)));
```

```text
gcd(2024, 1100) = 44, lcm = 50600
lcm(12, 18) = 36
gcd(1000003, 1000033): naive 1000003 qadam, Evklid 6 qadam, qiymat 1
F77 = 5527939700884757, F78 = 8944394323791464: 76 qadam, 2*log2(F78) = 105
```

1 000 003 va 1 000 033 uchun sodda usul million qadam qildi, Evklid esa atigi 6 qadam. Fibonachchi sonlari (F78 ~ 8.9 * 10^15, 2^53 dan kichik, shuning uchun aniq) uchun qadamlar soni 76 ta: bu 2 * log2(F78) = 105 chegarasidan kam, lekin tasodifiy sonlardagi 6 ga nisbatan juda ko'p, ya'ni eng yomon holat.

### Modular arifmetika

a mod m ni "bo'linishdagi qoldiq" sifatida olamiz. Asosiy xossa: yig'indi, ayirma va ko'paytma qoldiqlarini alohida olib, oxirida yana qoldiq olish mumkin:

- (a + b) mod m = ((a mod m) + (b mod m)) mod m
- (a * b) mod m = ((a mod m) * (b mod m)) mod m

Shuning uchun ketma-ket hisobda har qadamdan keyin mod olamiz va sonlar m dan oshmaydi. Bo'lish uchun bunday qoida yo'q: (a / b) mod m ni a mod m va b mod m dan olib bo'lmaydi. Uning o'rniga b ning teskarisiga ko'paytiramiz.

JavaScript'da ikki ehtiyotkorlik kerak.

1. **Manfiy qoldiq.** `%` qoldig'i bo'linuvchi ishorasini oladi: `-7 % 5` = -2, matematik mod esa 3. 0..m-1 oralig'ini olish uchun `((x % m) + m) % m`.
2. **Ko'paytirishda aniqlik.** Number - IEEE 754 double: butun sonlar faqat 2^53 - 1 gacha aniq (86-dars). m = 10^9 + 7 uchun a, b < m, ko'paytma 10^18 gacha, bu 2^53 ~ 9 * 10^15 dan ancha katta, natija jimgina yaxlitlanadi. Yechim: ko'paytirishni BigInt bilan qilish (37-darsda BigInt asoslari bor).

### Binary exponentiation

a^b ni b marta ko'paytirish o'rniga b ning ikkilik yozuvidan foydalanamiz: a^13 = a^8 * a^4 * a^1 (13 = 8 + 4 + 1 = 1101 ikkilik). a, a^2, a^4, a^8, ... ni ketma-ket kvadratga ko'tarib, b ning 1 bo'lgan bitlariga mos darajalarni ko'paytiramiz. Qadamlar soni b ning bitlari soniga teng: log2(b) + 1. b ~ 10^18 bo'lsa atigi 60 ta kvadratga ko'tarish va ko'pi bilan 60 ta ko'paytirish.

Qo'lda: 3^13 mod 1000. result = 1, base = 3, exp = 13.

| exp (ikkilik) | Oxirgi bit | result | base (keyingi) |
| --- | --- | --- | --- |
| 13 (1101) | 1 | 1 * 3 = 3 | 3^2 = 9 |
| 6 (110) | 0 | 3 | 9^2 = 81 |
| 3 (11) | 1 | 3 * 81 = 243 | 81^2 = 6561 -> 561 |
| 1 (1) | 1 | 243 * 561 = 136323 -> 323 | 561^2 -> 721 |
| 0 | to'xtadi | 323 | |

3^13 = 1 594 323, uning oxirgi uch raqami 323: mos.

Teskari element (modular inverse). a ning m modul bo'yicha teskarisi - shunday x, a * x = 1 (mod m). U faqat gcd(a, m) = 1 bo'lganda mavjud. Agar m tub bo'lsa, Fermat kichik teoremasiga ko'ra a^(m-1) = 1 (mod m) (a m ga bo'linmasa), demak x = a^(m-2) mod m. Umumiy holatda (m tub bo'lmasa ham) kengaytirilgan Evklid algoritmi a * x + m * y = gcd(a, m) tenglamadagi x, y ni topadi; gcd = 1 bo'lsa x - teskari. U ham O(log m).

Quyidagi kod yuqoridagilarni ko'rsatadi: manfiy mod, ko'paytirishdagi xato, BigInt bilan to'g'ri ko'paytirish, binary exponentiation, ikki usul bilan teskari element va 2^(10^18) mod p.

```ts run
const MOD = 1000000007;

function mod(x: number, m: number): number {
  return ((x % m) + m) % m;
}

function mulModWrong(a: number, b: number, m: number): number {
  return (a * b) % m;
}

function mulMod(a: number, b: number, m: number): number {
  return Number((BigInt(a) * BigInt(b)) % BigInt(m));
}

function modPow(base: number, exp: bigint, m: number): number {
  const mm = BigInt(m);
  let result = 1n;
  let b = BigInt(base) % mm;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) result = (result * b) % mm;
    b = (b * b) % mm;
    e >>= 1n;
  }
  return Number(result % mm);
}

// kengaytirilgan Evklid: a * x + b * y = g
function extGcd(a: number, b: number): [number, number, number] {
  if (b === 0) return [a, 1, 0];
  const [g, x1, y1] = extGcd(b, a % b);
  return [g, y1, x1 - Math.floor(a / b) * y1];
}

function inverseExtGcd(a: number, m: number): number {
  const [g, x] = extGcd(a, m);
  return g === 1 ? mod(x, m) : -1;
}

console.log("-7 % 5 = " + (-7 % 5) + ", mod(-7, 5) = " + mod(-7, 5));
console.log("a = b = 999999999: xato = " + mulModWrong(999999999, 999999999, MOD) + ", BigInt bilan = " + mulMod(999999999, 999999999, MOD));
console.log("3^13 mod 1000 = " + modPow(3, 13n, 1000));
console.log("2^(10^18) mod p = " + modPow(2, 10n ** 18n, MOD));

const a = 123456789;
const viaFermat = modPow(a, BigInt(MOD - 2), MOD);
const viaExt = inverseExtGcd(a, MOD);
console.log("teskari: Fermat " + viaFermat + ", kengaytirilgan Evklid " + viaExt + ", tekshiruv a * inv mod p = " + mulMod(a, viaFermat, MOD));
console.log("4 ning 10 modulidagi teskarisi: " + inverseExtGcd(4, 10) + ", 3 ning 7 modulidagi: " + inverseExtGcd(3, 7));
```

```text
-7 % 5 = -2, mod(-7, 5) = 3
a = b = 999999999: xato = 63, BigInt bilan = 64
3^13 mod 1000 = 323
2^(10^18) mod p = 719476260
teskari: Fermat 18633540, kengaytirilgan Evklid 18633540, tekshiruv a * inv mod p = 1
4 ning 10 modulidagi teskarisi: -1, 3 ning 7 modulidagi: 5
```

`mulModWrong` 999999999^2 mod p uchun 64 emas, 63 beradi: ko'paytma 2^53 dan oshdi va yaxlitlandi. Haqiqiy javob 64: 999999999 = p - 8, (-8)^2 = 64. Ikkala teskari usul bir xil natija beradi va tekshiruv 1 chiqadi. 4 ning 10 modulidagi teskarisi yo'q (gcd = 2), shuning uchun -1.

## Chuqurroq: kengaytirilgan Evklid, chegaralar va xatolar

### Kengaytirilgan Evklid nima uchun ishlaydi

Maqsad: a * x + b * y = g = gcd(a, b) tenglamani yechish. Rekursiv: (b, a mod b) uchun b * x1 + (a mod b) * y1 = g yechimi berilgan. a mod b = a - floor(a / b) * b ni qo'ysak: b * x1 + (a - floor(a / b) * b) * y1 = a * y1 + b * (x1 - floor(a / b) * y1) = g. Demak x = y1, y = x1 - floor(a / b) * y1. Baza: b = 0 da g = a, x = 1, y = 0. Rekursiya chuqurligi Evklid qadamlari soniga teng, ya'ni O(log b). gcd(a, m) = 1 bo'lsa a * x + m * y = 1, ya'ni a * x = 1 (mod m) va x teskari (mod m ga keltirib musbat qilinadi).

### Fermat va qachon ishlatish

Fermat usuli (a^(m-2)) m tub bo'lgandagina to'g'ri, kod yozishda esa eng oddiy: modPow bor bo'lsa bitta qator. Ko'pgina masalalarda modul 10^9 + 7 yoki 998244353 (ikkalasi tub). Modul tub bo'lmasa yoki noma'lum bo'lsa, kengaytirilgan Evklid ishlatiladi. Ikkala usul O(log m).

### Musbat va nolga yaqin chegaralar

- `exp = 0`: a^0 = 1, mod = 1 bo'lsa 0. Kodda `result = 1` bilan boshlab, oxirida `% m` qilish shu ikkalasini ham to'g'ri hal qiladi.
- Manfiy a: avval `mod(a, m)` bilan 0..m-1 ga keltiring.
- `a mod m = 0` bo'lsa teskari yo'q (gcd = m > 1).
- Ayirma: `(a - b) mod m` ni `mod(a - b, m)` bilan, aks holda manfiy chiqadi.

### BigInt'siz ko'paytirish

BigInt hamma joyda ham qulay emas: sekinroq (qiymatlari o'zgaruvchan uzunlikda, har amal yangi obyekt hosil qiladi), va massivlarda saqlash qiyin. Agar m < 2^26 bo'lsa a * b < 2^52 va oddiy Number yetadi. Katta m (10^9 + 7) uchun ko'paytirishni bo'laklarga bo'lish mumkin: b ni yuqori va pastki 16 bitga ajratamiz, har bir qismning ko'paytmasi 2^53 dan kichik. Bu usulni 84-darsda ko'ramiz.

### Qiymat va hajm

gcd, modPow uchun kirish hajmi sonning bitlari soniga teng. Evklid va binary exponentiation uchun qadamlar soni bitlar soniga chiziqli, ya'ni bitlar bo'yicha polinomial: 3-darsdagi "psevdopolinomial" sodda gcd (d ni 1 gacha tushirish, qiymatga chiziqli) bilan farq shu yerda. Uzun sonlar (yuzlab bit) uchun ham Evklid ishlaydi, faqat har amal narxi ortadi.

### Bir nechta son

n ta sonning gcd'i: gcd(a1, a2, ..., an) = gcd(gcd(a1, a2), a3, ...). Umumiy vaqt O(n + log C), C - eng katta son: har noldan farqli qadam joriy gcd ni kamida ikki baravar kamaytiradi yoki o'zgartirmaydi (cp-algorithms tahlili). lcm ham shu usul bilan ketma-ket hisoblanadi, lekin n ta sonning lcm'i tez o'sadi, shuning uchun overflow'ga ehtiyot bo'ling.

## Misol: powMod

Binary exponentiation bitta masalada hamma narsani birlashtiradi: bitlarni o'qiymiz, base ni kvadratga ko'taramiz, har ko'paytirishdan keyin mod olamiz va ko'paytma aniq bo'lishi uchun BigInt ishlatamiz.

### Mashq: powMod

Starter `Math.pow(base, exp) % mod` ni ishlatadi: kichik sonlarda to'g'ri, lekin daraja katta bo'lganda Infinity yoki yaxlitlangan son beradi (NaN chiqadi). Uni binary exponentiation bilan almashtiring.

```ts run
function powMod(base: number, exp: number, mod: number): number {
  // Hozir: Math.pow bilan, katta darajada xato
  return Math.pow(base, exp) % mod;
}

console.log(powMod(2, 10, 1000));
```

```ts test
check("2^10 mod 1000 = 24", () => powMod(2, 10, 1000) === 24);
check("3^13 mod 1000 = 323", () => powMod(3, 13, 1000) === 323);
check("exp = 0 da 1, mod = 1 da 0", () => powMod(5, 0, 7) === 1 && powMod(0, 0, 7) === 1 && powMod(5, 0, 1) === 0 && powMod(9, 4, 1) === 0);
check("base mod dan katta: 10^3 mod 7 = 6", () => powMod(10, 3, 7) === 6);
check("ko'paytma 2^53 dan katta: (p - 8)^2 = 64", () => powMod(999999999, 2, 1000000007) === 64);
check("Fermat: 2^(p-1) = 1 va 3^(p-1) = 1 (p = 10^9 + 7)", () => powMod(2, 1000000006, 1000000007) === 1 && powMod(3, 1000000006, 1000000007) === 1);
check("katta modul 10^15: 2^50 mod 10^15", () => powMod(2, 50, 1e15) === 125899906842624);
check("exp = 2 * (p - 1) + 10 dan 2^10 = 1024", () => powMod(2, 2 * 1000000006 + 10, 1000000007) === 1024);
check("exp ~ 9 * 10^15: darajani p - 1 modulida qisqartirish bilan mos", () => {
  const p = 1000000007;
  const e = Number.MAX_SAFE_INTEGER;
  return powMod(7, e, p) === powMod(7, e % (p - 1), p);
});
check("natija 0 <= r < mod: tasodifiy parametrlar", () => {
  let seed = 5;
  for (let i = 0; i < 200; i++) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    const base = seed % 1000;
    const exp = seed % 50;
    const mod = 2 + (seed % 97);
    let want = 1 % mod;
    for (let j = 0; j < exp; j++) want = (want * base) % mod;
    if (powMod(base, exp, mod) !== want) return false;
  }
  return true;
});
```


Tahlil: starter 2^10 mod 1000 = 24 ni to'g'ri beradi, lekin (p - 8)^2 uchun noto'g'ri, katta darajalarda esa Infinity % mod = NaN. Yechimda ikki muhim joy: `1n % m` (mod = 1 bo'lganda boshlang'ich result 0 bo'lishi uchun) va ko'paytirishning BigInt'da bajarilishi (mod 10^15 bo'lsa ko'paytma 10^30 gacha).

## Qachon qo'llamaslik kerak

- **Kichik sonlarda.** a^b mod m da b <= 20 bo'lsa, oddiy sikl ham tez va sodda. Binary exponentiation foydasi b katta bo'lganda ko'rinadi.
- **Modul 2^26 dan kichik bo'lsa.** BigInt kerak emas: oddiy Number ko'paytmasi aniq. BigInt'ni faqat zarur joyda ishlating (tezlik va xotira).
- **Modul tub bo'lmaganda Fermat bo'yicha teskari.** Noto'g'ri natija beradi (xato bildirmaydi). Tub ekaniga ishonmasangiz kengaytirilgan Evklid qo'llang.
- **Juda katta sonlar (yuzlab bit).** Number va 64 bitli BigInt emas, ko'p xonali arifmetika kerak; hisoblash narxi bitlar soniga bog'liq bo'lib qoladi.
- **Aniq natija kerak bo'lsa, qoldiq emas.** Modular arifmetika faqat qoldiqni saqlaydi: ikki sonni taqqoslash (qaysi biri katta) yoki bo'lish natijasi bu yerda ma'nosiz.
- **Kriptografiya.** O'quv kodidagi modPow vaqt bo'yicha doimiy emas (kalit bitlariga qarab turlicha ishlaydi). Haqiqiy kriptografik hisobda sinalgan kutubxona ishlating.

## Intervyuda

Bu mavzu to'g'ridan-to'g'ri ("Pow(x, n)", "GCD of Strings", "Fraction Addition and Subtraction") yoki yashirin (davriy jarayonlar sinxronlanishi - lcm, "javobni 10^9 + 7 ga bo'ling" - modular arifmetika) uchraydi. Tanib olish belgilari: "eng katta umumiy bo'luvchi", "qachon birga uchrashadi", "javob juda katta, modul bo'yicha".

Intervyuda quyidagilarni ayting: Evklid formulasi va nega ishlashi (umumiy bo'luvchilar bir xil), log murakkablik (har ikki qadamda yarmidan kam), n ning ikkilik yozuvi bilan darajaga ko'tarish (Pow(x, n) uchun n manfiy bo'lsa x ni 1/x ga almashtirib n ni musbat qilish), modul bo'yicha hisoblashda har qadamdan keyin mod olish. JavaScript'da: `%` manfiy sonlarda manfiy qoldiq beradi, ko'paytma 2^53 dan oshsa BigInt kerak.

Ko'p qilinadigan xatolar: `a * b / gcd` tartibi (overflow), manfiy qoldiqni unutish, bo'lishni mod ichida to'g'ridan-to'g'ri qilish (teskari element o'rniga), exp ni Number deb olib 2^31 dan oshganda `>>` bilan yo'qotish (JavaScript'da `>>` 32 bitga qirqadi: 37-dars), tub bo'lmagan modulda Fermat.

## Xulosa

- gcd(a, b) = gcd(b, a mod b): umumiy bo'luvchilar to'plami bir xil. Qadamlar soni O(log min(a, b)): har ikki qadamda katta son kamida ikki baravar kamayadi; eng yomon holat - ketma-ket Fibonachchi sonlari.
- lcm(a, b) = a / gcd(a, b) * b, avval bo'lish: overflow xavfi kam.
- Modular arifmetikada qoldiqni har qadamdan keyin olamiz; JavaScript'da manfiy qoldiq uchun ((x % m) + m) % m, 2^53 dan oshadigan ko'paytirish uchun BigInt.
- Binary exponentiation a^b mod m ni O(log b) ko'paytirishda hisoblaydi: b ning bitlari bo'yicha base kvadratga ko'tariladi, bit 1 bo'lsa natijaga ko'paytiriladi.
- Teskari element faqat gcd(a, m) = 1 bo'lganda bor; m tub bo'lsa a^(m-2) mod m (Fermat), umuman olganda kengaytirilgan Evklid: a * x + m * y = 1.
