---
n: 86
slug: sonlar-js
title: "Sonlar va JS: Number, overflow, BigInt va float xatolari"
summary: "JavaScript'da Number IEEE 754 double: 2^53 - 1 gacha butun sonlar aniq (MAX_SAFE_INTEGER), undan keyin oraliq kattalashadi; 0.1 + 0.2 xatosi, EPSILON va nisbiy taqqoslash, -0, NaN, Infinity, % ishorasi, butun bo'lish; BigInt qoidalari (aralashtirib bo'lmaydi, bo'lish nolga qarab qirqiladi, JSON.stringify xato beradi, asUintN); overflow'ni oldindan aniqlash va tashqi chegaradagi (JSON, id) aniqlik yo'qolishi."
duration: 55
sources:
  - id: ecma262
    note: "Number type: IEEE 754 binary64 qiymatlar; Number::remainder (natija ishorasi bo'linuvchi bilan bir xil), Number::toString (1e21 dan boshlab daraja yozuvi), BigInt type va ToInt32; Number.MAX_SAFE_INTEGER, Number.EPSILON, Number.isSafeInteger"
  - id: mdn-number
    note: "Number sahifasi: 64 bitli double (1 ishora, 11 daraja, 52 mantissa bit), MAX_VALUE; Number.EPSILON sahifasi: EPSILON = 2^-52, 0.1 + 0.2 misoli va suzuvchi sonlarni === bilan taqqoslamaslik haqidagi maslahat"
  - id: mdn-bigint
    note: "BigInt: Number bilan arifmetikada aralashtirib bo'lmaydi (TypeError), bo'lish nolga qarab qirqiladi, JSON.stringify TypeError beradi, asIntN/asUintN, Number(bigint) aniqlikni yo'qotishi, taqqoslash operatorlari aralash ishlaydi"
quiz:
  - q: "JSON.parse('{\"id\":9007199254740993}').id nega 9007199254740992 qaytaradi?"
    options:
      - "JSON.parse katta sonlarni noto'g'ri o'qiydi, shuning uchun xato bor"
      - "Id maydoni har doim string bo'lishi shart, aks holda JSON.parse uni o'zgartiradi"
      - "9007199254740993 = 2^53 + 1: u double'da aniq ifodalanmaydi, shuning uchun eng yaqin ifodalanadigan songa yaxlitlanadi"
      - "Parse avtomatik ravishda BigInt'ga o'tadi va qiymatni qirqadi"
    answer: 2
    explain: "JSON'da son, JavaScript'da esa Number turiga o'qiladi: 64 bitli double. 2^53 dan boshlab double'lar orasidagi oraliq 2 ga teng, shuning uchun toq son 2^53 + 1 ifodalanmaydi va juft qo'shniga yaxlitlanadi. Xato JSON.parse'da emas, Number turining cheklovida. Parse hech qachon BigInt qaytarmaydi. To'g'ri yo'l: katta id'larni server tomondan string sifatida yuborish."
  - q: "0.1 + 0.2 === 0.3 nega false?"
    options:
      - "0.1 va 0.2 ikkilik tizimda cheksiz kasr: ikkalasi yaxlitlab saqlanadi, yig'indi yana yaxlitlanadi va 0.3 ning yaxlitlangan qiymatidan bir bit farq qiladi"
      - "JavaScript'da qo'shish operatori kasrlar uchun noto'g'ri yozilgan"
      - "Chunki 0.3 aslida 0.30000000000000004 ga teng"
      - "Faqat eski brauzerlarda shunday, zamonaviy dvigatellarda true"
    answer: 0
    explain: "IEEE 754 binary64 standartida 0.1 ham, 0.2 ham, 0.3 ham aniq saqlanmaydi: har biri eng yaqin ifodalanadigan songa yaxlitlanadi. Yig'indining yaxlitlangan natijasi 0.30000000000000004, 0.3 ning o'zi esa 0.299999999999999989... kabi qiymat. Bu til xatosi emas, ikkilik kasr xossasi: standartga amal qiladigan har bir dvigatelda va boshqa tillardagi double'larda ham shunday."
  - q: "Nega |a - b| < Number.EPSILON har doim yaxshi taqqoslash emas?"
    options:
      - "EPSILON faqat butun sonlar uchun belgilangan"
      - "EPSILON manfiy sonlarda ishlamaydi"
      - "Hech qanday sabab yo'q, bu eng to'g'ri usul"
      - "EPSILON = 2^-52 faqat 1 yaqinidagi sonlar orasidagi oraliq; sonlar kattalashsa oraliq ham kattalashadi (millionlar atrofida ~10^-10), farq har doim EPSILON dan katta bo'ladi"
    answer: 3
    explain: "Suzuvchi nuqtada oraliq songa mutanosib: 1 yaqinida 2^-52, 1000 yaqinida ~10^-13, 10^6 yaqinida ~10^-10. Shu sababli katta qiymatlarda ikki yaqin son EPSILON dan ko'p farq qiladi. Nisbiy xato bilan taqqoslang: |a - b| <= tol * max(1, |a|, |b|). EPSILON ning ishorasi va butunligi bilan aloqasi yo'q."
  - q: "Quyidagilardan qaysi biri TypeError beradi?"
    options:
      - "2n * 3n"
      - "2n * 3"
      - "2n < 3"
      - "BigInt(3) ** 2n"
    answer: 1
    explain: "Arifmetik operatorlarda BigInt va Number aralashmaydi: 2n * 3 TypeError. Taqqoslash operatorlari (<, >, ==) aralash ishlaydi: 2n < 3 true. 2n * 3n va BigInt(3) ** 2n ikkalasi ham toza BigInt amallari. Aralashtirish kerak bo'lsa, birini aniq o'tkazing: 2n * BigInt(3) yoki Number(2n) * 3 (ikkinchisi katta sonlarda aniqlikni yo'qotishi mumkin)."
  - q: "-7n / 2n va -7n % 3n natijalari mos ravishda qanday?"
    options:
      - "-4n va 2n"
      - "-3.5 va -1n"
      - "-3n va -1n"
      - "-3n va 2n"
    answer: 2
    explain: "BigInt bo'lishi nolga qarab qirqiladi: -7n / 2n = -3n (floor emas, -4n bo'lmaydi). Qoldiq ishorasi bo'linuvchi ishorasiga teng: -7n % 3n = -1n, chunki -7 = (-2) * 3 + (-1). Number'dagi % ham xuddi shunday: -7 % 3 = -1. Natijani doim [0, m) oralig'iga keltirish uchun ((a % m) + m) % m yozing. -3.5 BigInt'da bo'lishi mumkin emas, kasr qismi tashlab yuboriladi."
  - q: "a va b xavfsiz butun sonlar. a * b hisoblandi va Number.isSafeInteger(a * b) true chiqdi. Natija aniqmi?"
    options:
      - "Ha: agar haqiqiy ko'paytma 2^53 yoki undan katta bo'lsa, yaxlitlangan natija ham 2^53 dan kichik bo'lolmaydi; demak true bo'lsa haqiqiy ko'paytma ham xavfsiz va aniq"
      - "Yo'q: isSafeInteger faqat son butun ekanini tekshiradi, aniqligini emas"
      - "Faqat a va b musbat bo'lganda"
      - "Faqat ko'paytma 1000 dan kichik bo'lsa"
    answer: 0
    explain: "Yaxlitlash monoton: haqiqiy ko'paytma m >= 2^53 bo'lsa, double natijasi ham >= 2^53 (2^53 o'zi aniq ifodalanadi), isSafeInteger esa false beradi. Demak true chiqsa m <= 2^53 - 1, bu oraliqda har bir butun son aniq saqlanadi. Manfiy tomon uchun ham xuddi shunday (-(2^53 - 1) gacha). Shu sababli safeMul tekshiruvi to'g'ri; a yoki b xavfsiz bo'lmasa bu mulohaza ishlamaydi."
task:
  title: "exactSum: katta butun sonlar yig'indisi"
  prompt: |
    `exactSum(values: string[]): string` funksiyasini yozing. `values` ichidagi har bir satr o'nli butun sonni ifodalaydi (ixtiyoriy bosh `-` bilan). Funksiya barcha sonlarning aniq yig'indisini o'nli satr ko'rinishida qaytarsin. Sonlar 2^53 dan ancha katta bo'lishi mumkin va yig'indi ham.

    Cheklovlar: 0 <= values.length <= 100 000; har bir satr 1 dan 40 gacha raqam (va ixtiyoriy minus). Bo'sh massiv uchun "0". Yig'indi daraja (`1e+21`) ko'rinishida emas, oddiy raqamlar bilan yozilsin.

    Misollar:
    - `exactSum(["1", "2", "3"])` -> `"6"`
    - `exactSum(["9007199254740993", "1"])` -> `"9007199254740994"`
    - `exactSum(["-9007199254740993", "9007199254740992"])` -> `"-1"`
    - `exactSum([])` -> `"0"`
  lang: ts
  starter: |
    function exactSum(values: string[]): string {
      let sum = 0;
      for (const v of values) sum += Number(v);
      return String(sum);
    }

    console.log(exactSum(["1", "2", "3"]));
  solution: |
    function exactSum(values: string[]): string {
      let sum = 0n;
      for (const v of values) sum += BigInt(v);
      return sum.toString();
    }

    console.log(exactSum(["1", "2", "3"]));
  solutionNotes: |
    - Muammo: Number(v) 2^53 dan katta satrlarni yaxlitlaydi va yig'indi 1e21 dan oshsa String(...) daraja yozuvi beradi. Starter kichik sonlarda to'g'ri, lekin "9007199254740993" + "1" da noto'g'ri.
    - Yechim: har bir satrni BigInt(v) bilan aniq o'qiymiz, BigInt'da qo'shamiz va oxirida toString() bilan o'nli satrga aylantiramiz. BigInt turi o'lchamga chegara qo'ymaydi, daraja yozuvi ishlatilmaydi.
    - Murakkablik: n ta qo'shish, har biri raqamlar soniga (4 ga yaqin 64 bitli so'z) proporsional: amalda O(n * d), d <= 40 raqam.
    - Nozik joylar: bo'sh massiv "0" qaytaradi (boshlang'ich qiymat 0n); "-0" BigInt'da 0n bo'ladi va "0" chiqadi; Number va BigInt'ni qo'shishga urinmang (TypeError). Satrlar BigInt(...) ga to'g'ridan-to'g'ri beriladi, oraliq Number kerak emas.
  checklist:
    - "Sonlar BigInt(v) bilan satrdan o'qiladi, Number(v) emas"
    - "Yig'indi BigInt'da hisoblanadi, bo'sh massiv uchun 0n"
    - "Natija toString() bilan qaytariladi (daraja yozuvisiz)"
    - "Manfiy sonlar to'g'ri ishlaydi"
    - "100 000 ta qo'shiluvchi tez ishlaydi"
---

## Muammo

Server yozuv yuboradi: `{"id": 9007199254740993}`. `JSON.parse` dan keyin id `9007199254740992` bo'lib qoladi: bitta raqam jimgina o'zgardi, ogohlantirish ham, xato ham yo'q. Natijada boshqa foydalanuvchining yozuvi ochiladi. Boshqa kun, boshqa xato: `0.1 + 0.2 === 0.3` shartidan kutilgan `true` o'rniga `false` keladi, narxlar yig'indisi tiyinlarga farq qiladi. Uchinchisi: faktorialni oddiy tsikl bilan hisoblaysiz va 25! ning javobi `1.5511210043330986e+25` ko'rinishida qaytadi, aniq qiymatning esa ko'p raqami boshqacha.

Hammasining ildizi bitta: JavaScript'da butun tip yo'q. `Number` hamma narsa uchun, butun uchun ham, kasr uchun ham, 64 bitli suzuvchi nuqtali son. Quyidagi kod yuqoridagi uchala holatni bir joyda ko'rsatadi.

```ts run
function factorialPlain(n: number): number {
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

function factorialBig(n: number): bigint {
  let result = 1n;
  for (let i = 2n; i <= BigInt(n); i++) result *= i;
  return result;
}

console.log("JSON'dagi id 9007199254740993, parse'dan keyin: " + JSON.parse('{"id":9007199254740993}').id);
console.log("2^53 + 1 === 2^53: " + (2 ** 53 + 1 === 2 ** 53));
console.log("0.1 + 0.2 = " + (0.1 + 0.2));
console.log("0.1 + 0.2 === 0.3: " + (0.1 + 0.2 === 0.3));
console.log("25! Number bilan: " + factorialPlain(25));
console.log("25! BigInt bilan: " + String(factorialBig(25)));
```

```text
JSON'dagi id 9007199254740993, parse'dan keyin: 9007199254740992
2^53 + 1 === 2^53: true
0.1 + 0.2 = 0.30000000000000004
0.1 + 0.2 === 0.3: false
25! Number bilan: 1.5511210043330986e+25
25! BigInt bilan: 15511210043330985984000000
```

Bu darsda Number nima ekanini, qayerda aniq ekanini, kasrlar nega xato berishini va BigInt qachon va qanday ishlatilishini ko'ramiz. 32 bitli bit operatsiyalari (`|`, `&`, `<<`, `>>>`) alohida mavzu va 37-darsda ko'rilgan; bu yerda ularga faqat chegara sifatida qaytamiz.

## Asosiy g'oya

### Number: 64 bitli double

Number turi IEEE 754 binary64 standartidagi qiymatlardir. MDN va ECMA-262 ga ko'ra 64 bit shunday bo'linadi: 1 bit ishora, 11 bit daraja, 52 bit mantissa. Son `ishora * (1 + mantissa / 2^52) * 2^e` ko'rinishida saqlanadi, bunda `e` darajadan olinadi. Muhim xulosa: qiymatlar orasidagi oraliq songa mutanosib. 1 yaqinida oraliq 2^-52 (bu `Number.EPSILON`), 2^52 dan boshlab oraliq 1, 2^53 dan boshlab 2, 2^60 yaqinida 256.

Shu sababli butun sonlar faqat `Number.MAX_SAFE_INTEGER = 2^53 - 1 = 9007199254740991` gacha (va manfiy tomonda `MIN_SAFE_INTEGER` gacha) "xavfsiz": bu oraliqda har bir butun son o'zining aniq vakiliga ega va ikki turli butun bir xil double'ga tushmaydi. `Number.isSafeInteger(x)` shuni tekshiradi. Undan keyin ba'zi butun sonlar ifodalanmaydi va yaxlitlanadi. Quyidagi kod "keyingi double bilan farq"ni bevosita o'lchaydi: `Float64Array` va `BigUint64Array` bitta buferni ikki xil o'qiydi, shuning uchun double'ning bit shakliga 1 qo'shsak, keyingi ifodalanadigan songa o'tamiz.

```ts run
function gapAfter(x: number): number {
  const f = new Float64Array(1);
  const u = new BigUint64Array(f.buffer);
  f[0] = x;
  u[0] += 1n;
  return f[0] - x;
}

for (const x of [1, 1000, 2 ** 52, 2 ** 53 - 1, 2 ** 53, 2 ** 60]) {
  console.log("x = " + x + ", keyingi son bilan farq: " + gapAfter(x));
}
console.log("isSafeInteger(2^53 - 1): " + Number.isSafeInteger(2 ** 53 - 1) + ", isSafeInteger(2^53): " + Number.isSafeInteger(2 ** 53));
console.log("MAX_SAFE_INTEGER + 1 = " + (Number.MAX_SAFE_INTEGER + 1) + ", + 2 = " + (Number.MAX_SAFE_INTEGER + 2));
console.log("2^53 + 1 = " + (2 ** 53 + 1) + ", 2^53 + 3 = " + (2 ** 53 + 3));
console.log("EPSILON = " + Number.EPSILON + ", 2^-52: " + (Number.EPSILON === 2 ** -52));
```

```text
x = 1, keyingi son bilan farq: 2.220446049250313e-16
x = 1000, keyingi son bilan farq: 1.1368683772161603e-13
x = 4503599627370496, keyingi son bilan farq: 1
x = 9007199254740991, keyingi son bilan farq: 1
x = 9007199254740992, keyingi son bilan farq: 2
x = 1152921504606847000, keyingi son bilan farq: 256
isSafeInteger(2^53 - 1): true, isSafeInteger(2^53): false
MAX_SAFE_INTEGER + 1 = 9007199254740992, + 2 = 9007199254740992
2^53 + 1 = 9007199254740992, 2^53 + 3 = 9007199254740996
EPSILON = 2.220446049250313e-16, 2^-52: true
```

Chiqishdan ko'rinadiki, 2^53 da farq 2 ga teng: 2^53 + 1 ifodalanmaydi. U ikki qo'shnidan (2^53 va 2^53 + 2) teng masofada, shuning uchun IEEE 754 qoidasi bo'yicha mantissasi juft bo'lgan qo'shniga yaxlitlanadi: 2^53 + 1 ning o'rniga 2^53, 2^53 + 3 ning o'rniga 2^53 + 4 chiqadi. Muhimi, yaxlitlash jimgina bo'ladi: istisno ham, ogohlantirish ham yo'q. Butun sonlarning ichki chegarasi 2^53 ekani va aniqlik yo'qolishi chegarasini siz o'zingiz kuzatishingiz kerakligini eslab qoling. Boshqa tillardagi 64 bitli `long` kabi o'rash (wraparound) bu yerda yo'q: ishlamay qolish emas, "yaqin son"ga jimgina almashish bo'ladi.

### Suzuvchi nuqta: kasrlar xatosi

0.1 ikkilik tizimda cheksiz kasr (0.000110011001100...), xuddi 1/3 o'nlikda cheksiz bo'lgani kabi. 52 bitda kesilgani uchun saqlangan qiymat 0.1 emas, unga eng yaqin ifodalanadigan son. 0.2 va 0.3 ham shunday. Ularning yig'indisi yana yaxlitlanadi va 0.3 ning yaxlitlangan qiymatiga mos kelmaydi. MDN ham suzuvchi sonlarni `===` bilan taqqoslamaslikni tavsiya qiladi.

Odatiy davo: farq kichik ekanini tekshirish. Lekin `Math.abs(a - b) < Number.EPSILON` har doim ishlamaydi: EPSILON faqat 1 atrofidagi oraliq. Sonlar katta bo'lsa, ikki qo'shni double orasidagi oraliq EPSILON dan ancha katta, shuning uchun to'g'ri teng sonlar ham EPSILON dan ko'p farq qilishi mumkin. Nisbiy tolerantlik ishlatiladi.

```ts run
function nearlyEqual(a: number, b: number, tol = 1e-9): boolean {
  return Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
}

let tenth = 0;
for (let i = 0; i < 10; i++) tenth += 0.1;
console.log("0.1 ni 10 marta qo'shish: " + tenth + ", === 1: " + (tenth === 1));
console.log("0.1 + 0.2 - 0.3 = " + (0.1 + 0.2 - 0.3) + ", EPSILON dan kichik: " + (Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON));

const big1 = 100000.1 + 200000.2;
const big2 = 300000.3;
console.log("katta sonlar: " + big1 + " va " + big2 + ", farq: " + Math.abs(big1 - big2));
console.log("EPSILON dan kichik: " + (Math.abs(big1 - big2) < Number.EPSILON) + ", nisbiy tolerantlik: " + nearlyEqual(big1, big2));

console.log("4.35 * 100 = " + 4.35 * 100 + ", Math.round bilan: " + Math.round(4.35 * 100));
console.log("1.005.toFixed(2) = " + (1.005).toFixed(2));

const cents = [1999, 250, 1].reduce((sum, c) => sum + c, 0);
console.log("tiyinlarda jami: " + cents + ", so'm: " + Math.floor(cents / 100) + "." + String(cents % 100).padStart(2, "0"));
```

```text
0.1 ni 10 marta qo'shish: 0.9999999999999999, === 1: false
0.1 + 0.2 - 0.3 = 5.551115123125783e-17, EPSILON dan kichik: true
katta sonlar: 300000.30000000005 va 300000.3, farq: 5.820766091346741e-11
EPSILON dan kichik: false, nisbiy tolerantlik: true
4.35 * 100 = 434.99999999999994, Math.round bilan: 435
1.005.toFixed(2) = 1.00
tiyinlarda jami: 2250, so'm: 22.50
```

Natijadan uch xulosa. Birinchi, kasrli yig'indini `===` bilan emas, nisbiy tolerantlik bilan taqqoslang va tolerantlikni masalaga qarab tanlang. Ikkinchi, `toFixed` qiymatni o'nli yozuv bilan emas, saqlangan ikkilik qiymat bo'yicha yaxlitlaydi: `1.005` aslida 1.005 dan bir oz kichik saqlanadi, shuning uchun `"1.00"` chiqadi, "1.01" emas. Uchinchi, pul va aniq o'nli hisob uchun eng ishonchli yo'l butun sonlar: tiyinlarni (yoki eng kichik birlikni) butun Number'da saqlang. Butun sonlar 2^53 gacha aniq.

### Maxsus qiymatlar

Suzuvchi nuqta uch narsani qo'shimcha beradi. `NaN` o'ziga teng emas: `NaN === NaN` false, tekshirish uchun `Number.isNaN(x)` yoki `Object.is`. `Infinity` natija `Number.MAX_VALUE` (1.797... * 10^308) dan oshganda paydo bo'ladi; `1 / 0` ham `Infinity`, `0 / 0` esa `NaN`. `-0` mavjud: `-0 === 0` true, lekin `Object.is(-0, 0)` false va `1 / -0` `-Infinity`. Bu holat ko'pincha `Math.round(-0.4)` kabi yaxlitlashdan keyin chiqadi va xato topishni qiyinlashtiradi.

Ikkinchi nozik joy: `%` ishorasi. ECMA-262 bo'yicha Number uchun qoldiq ishorasi bo'linuvchi ishorasiga teng, shuning uchun `-7 % 3 === -1`. Modulga keltirish uchun `((a % m) + m) % m` yoziladi (82-darsdagi modul arifmetikasida kerak bo'lgan shakl). Butun bo'lish JavaScript'da yo'q: `a / b` kasr beradi. Nolga qarab qirqish uchun `Math.trunc(a / b)`, pastga yaxlitlash uchun `Math.floor(a / b)`; manfiy sonlarda ular farq qiladi.

```ts run
console.log("NaN === NaN: " + (NaN === NaN) + ", Number.isNaN(NaN): " + Number.isNaN(NaN) + ", Object.is(NaN, NaN): " + Object.is(NaN, NaN));
console.log("-0 === 0: " + (-0 === 0) + ", Object.is(-0, 0): " + Object.is(-0, 0) + ", 1 / -0 = " + 1 / -0);
console.log("MAX_VALUE * 2 = " + Number.MAX_VALUE * 2 + ", 2 ** 1024 = " + 2 ** 1024);
console.log("-7 % 3 = " + (-7 % 3) + ", ((-7 % 3) + 3) % 3 = " + (((-7 % 3) + 3) % 3));
console.log("-7 / 3: trunc = " + Math.trunc(-7 / 3) + ", floor = " + Math.floor(-7 / 3));
console.log("1e20 = " + 1e20 + ", 1e21 = " + 1e21);
console.log("2 ** 32 | 0 = " + (2 ** 32 | 0) + ", 2 ** 31 | 0 = " + (2 ** 31 | 0) + ", 1 << 32 = " + (1 << 32));
console.log("[1, 10, 2, 3].sort(): " + [1, 10, 2, 3].sort().join(" "));
```

```text
NaN === NaN: false, Number.isNaN(NaN): true, Object.is(NaN, NaN): true
-0 === 0: true, Object.is(-0, 0): false, 1 / -0 = -Infinity
MAX_VALUE * 2 = Infinity, 2 ** 1024 = Infinity
-7 % 3 = -1, ((-7 % 3) + 3) % 3 = 2
-7 / 3: trunc = -2, floor = -3
1e20 = 100000000000000000000, 1e21 = 1e+21
2 ** 32 | 0 = 0, 2 ** 31 | 0 = -2147483648, 1 << 32 = 1
[1, 10, 2, 3].sort(): 1 10 2 3
```

Oxirgi ikki qator ham chegara haqida. Bit operatorlari (`|`, `<<`, `>>>`) argumentni avval 32 bitli butunga o'tkazadi, shuning uchun `2 ** 32 | 0` nol bo'ladi va 2^31 manfiyga aylanadi: bu ECMA-262 dagi `ToInt32`, 37-darsda batafsil. `sort()` komparatorsiz elementlarni satrga aylantirib solishtiradi, shuning uchun 10 bu yerda 2 dan oldin turadi (31-dars: comparator).

### BigInt: o'lchamsiz butun sonlar

Aniq katta butun sonlar uchun til alohida tur beradi: `BigInt`. Literal `123n`, konstruktor `BigInt("123")` yoki `BigInt(123)`. Uning cheklovi faqat xotira hajmi: `2n ** 100n` bemalol hisoblanadi. Qoidalar:

- `+`, `-`, `*`, `**`, `%`, `/` ikkala operand BigInt bo'lganda ishlaydi. BigInt va Number aralashsa, `TypeError`. Aralashtirish kerak bo'lsa, birini aniq o'tkazing: `BigInt(x)` yoki `Number(b)`.
- Bo'lish nolga qarab qirqiladi: `7n / 2n === 3n`, `-7n / 2n === -3n`. Qoldiq ishorasi bo'linuvchiniki: `-7n % 3n === -1n`.
- Taqqoslash operatorlari aralash ishlaydi: `1n < 2` true, `2n == 2` true, lekin `2n === 2` false (tur boshqa).
- `Number(bigint)` 2^53 dan katta qiymatda aniqlikni yo'qotadi. `BigInt(1.5)` kabi kasrli songa `RangeError` beradi.
- `JSON.stringify` BigInt'ga duch kelsa `TypeError` tashlaydi: serializatsiyani o'zingiz hal qiling (odatda satr sifatida).
- `Math.max`, `Math.sqrt` kabi funksiyalar BigInt qabul qilmaydi.
- `BigInt.asUintN(bits, x)` va `BigInt.asIntN(bits, x)` natijani belgilangan bit kengligiga o'raydi: 64 bitli `long`/`uint64` xulqini taqlid qilish uchun.

```ts run
const a = 9007199254740993n;
console.log("a + 1n = " + String(a + 1n) + ", typeof a = " + typeof a);
console.log("2n ** 100n = " + String(2n ** 100n));
console.log("7n / 2n = " + String(7n / 2n) + ", -7n / 2n = " + String(-7n / 2n) + ", -7n % 3n = " + String(-7n % 3n));
console.log("Number(a) = " + Number(a) + ", BigInt(MAX_SAFE_INTEGER) + 2n = " + String(BigInt(Number.MAX_SAFE_INTEGER) + 2n));
console.log("2n == 2: " + (2n == 2) + ", 2n === 2: " + (2n === 2) + ", 1n < 2: " + (1n < 2));

function attempt(label: string, fn: () => unknown): void {
  try {
    console.log(label + " -> " + String(fn()));
  } catch (e) {
    console.log(label + " -> " + (e as Error).name);
  }
}
attempt("1n + 1", () => (1n as unknown as number) + 1);
attempt("BigInt(1.5)", () => BigInt(1.5));
attempt("JSON.stringify({ a: 1n })", () => JSON.stringify({ a: 1n }));
attempt("Math.max(1n, 2)", () => Math.max(1n as unknown as number, 2));
attempt("BigInt.asUintN(64, -1n)", () => BigInt.asUintN(64, -1n));
attempt("BigInt.asIntN(64, 2n ** 63n)", () => BigInt.asIntN(64, 2n ** 63n));
```

```text
a + 1n = 9007199254740994, typeof a = bigint
2n ** 100n = 1267650600228229401496703205376
7n / 2n = 3, -7n / 2n = -3, -7n % 3n = -1
Number(a) = 9007199254740992, BigInt(MAX_SAFE_INTEGER) + 2n = 9007199254740993
2n == 2: true, 2n === 2: false, 1n < 2: true
1n + 1 -> TypeError
BigInt(1.5) -> RangeError
JSON.stringify({ a: 1n }) -> TypeError
Math.max(1n, 2) -> TypeError
BigInt.asUintN(64, -1n) -> 18446744073709551615
BigInt.asIntN(64, 2n ** 63n) -> -9223372036854775808
```

`asUintN(64, -1n)` 2^64 - 1 beradi va `asIntN(64, 2n ** 63n)` -2^63: ikkalasi ham 64 bitli butun o'ramini ko'rsatadi. Xesh, tasodifiy sonlar generatori yoki boshqa tildan o'tkazilgan kod kabi joylarda mod 2^64 amali aynan shu bilan yoziladi (82-darsda `a * b % p` uchun BigInt ishlatganimiz kabi).

## Chuqurroq: chegaralarni nazorat qilish

### Overflow'ni oldindan aniqlash

Number'da overflow yo'q, "aniqlik yo'qolishi" bor, shuning uchun uni o'zimiz tekshiramiz. Qoida: `a` va `b` xavfsiz butun sonlar bo'lsa, `a * b` ni hisoblab, natijani `Number.isSafeInteger` bilan tekshiramiz. Bu to'g'ri, chunki yaxlitlash monoton: haqiqiy ko'paytma 2^53 yoki katta bo'lsa, hisoblangan natija ham 2^53 dan kichik bo'lolmaydi (2^53 aniq ifodalanadi), demak tekshiruv `false` beradi. `true` chiqsa, haqiqiy ko'paytma ham xavfsiz oraliqda va aniq. Qo'shish uchun ham xuddi shu mulohaza ishlaydi. Bu tekshiruv faqat ikkala operand ham xavfsiz bo'lganda isbotlangan.

```ts run
function safeMul(a: number, b: number): number {
  const product = a * b;
  if (!Number.isSafeInteger(product)) throw new RangeError("overflow: " + a + " * " + b);
  return product;
}

function factorialPlain(n: number): number {
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

function factorialBig(n: number): bigint {
  let result = 1n;
  for (let i = 2n; i <= BigInt(n); i++) result *= i;
  return result;
}

function factorialSafe(n: number): number {
  let result = 1;
  for (let i = 2; i <= n; i++) result = safeMul(result, i);
  return result;
}

let n = 1;
for (;;) {
  try {
    factorialSafe(n + 1);
    n++;
  } catch {
    break;
  }
}
console.log("Number bilan xavfsiz eng katta faktorial: " + n + "! = " + factorialSafe(n));

try {
  factorialSafe(n + 1);
} catch (e) {
  console.log((n + 1) + "! uchun: " + (e as Error).message);
}
const plain = factorialPlain(25);
const exact = factorialBig(25);
console.log("25! Number'da saqlangan qiymat: " + String(BigInt(plain)));
console.log("25! aniq qiymat: " + String(exact) + ", teng: " + (BigInt(plain) === exact));
```

```text
Number bilan xavfsiz eng katta faktorial: 18! = 6402373705728000
19! uchun: overflow: 6402373705728000 * 19
25! Number'da saqlangan qiymat: 15511210043330986055303168
25! aniq qiymat: 15511210043330985984000000, teng: false
```

Chiqishda 18! eng katta xavfsiz faktorial, 19! uchun `safeMul` xato tashlaydi (6402373705728000 * 19 xavfsiz oraliqdan chiqadi). Qiziq nuqta: 19! ni oddiy Number bilan hisoblasak javob tasodifan aniq chiqadi (faktorialda ikkining darajasi ko'p, shuning uchun u ba'zan aniq ifodalanadi), lekin 25! da qiymat aniqdan farq qiladi: Number'da saqlangani 15511210043330986055303168, aniqi 15511210043330985984000000. Bu farqni oldindan bilishning ishonchli yo'li yo'q, shuning uchun "bu safar to'g'ri chiqdi" degan kuzatishga emas, tekshiruvga tayaning.

### Qaysi turni qachon tanlash

- Qiymat va barcha oraliq natijalar 2^53 - 1 dan kichik ekani isbotlangan bo'lsa, Number. U tez va massivlar (`Int32Array`, `Float64Array`) bilan ishlaydi. Masalan 1 dan n gacha yig'indi n(n + 1) / 2: n = 10^7 uchun 5 * 10^13 (oraliq n * (n + 1) ham 10^14), xavfsiz; n = 10^9 uchun 5 * 10^17 xavfsiz oraliqdan tashqarida.
- Aniq natija 2^53 dan oshishi mumkin bo'lsa, BigInt. U sekinroq: har amal xotira ajratadi, tsiklda millionlab amal bo'lsa sezilarli. Shuning uchun 84-darsda `a * b % p` ni to'liq BigInt'ga o'tkazmay, 16 bitli bo'laklash bilan Number'da qoldirdik (82-darsda esa soddalik uchun BigInt ishlatilgan).
- Kasr kerak va xato toleransi bor bo'lsa, Number va nisbiy taqqoslash. Aniq o'nli kasr kerak bo'lsa (pul), eng kichik birlikni butun sonda saqlang.

### Tashqi chegaralar: JSON, URL, ma'lumotlar bazasi

Eng qimmat xatolar algoritmda emas, chegarada: tashqi tizim 64 bitli id yuboradi (ko'p tizimlarda butun 64 bit ishlatiladi), `JSON.parse` esa uni Number'ga aylantiradi va oxirgi raqamlar yo'qoladi. Parse'dan keyin tuzatib bo'lmaydi: `9007199254740993` va `9007199254740992` ikkalasi ham bir xil double. Yechim: id'larni tashqi tomonda satr sifatida uzating (`"id": "9007199254740993"`), ichkarida satr yoki `BigInt("9007199254740993")` sifatida ushlang. `Number("9007199254740993")` va `parseFloat` ham yo'qotadi, `BigInt("...")` esa aniq. Teskari yo'nalishda `JSON.stringify` BigInt'ni qabul qilmaydi, shuning uchun `String(x)` bilan o'zingiz o'giring.

## Misol: exactSum

Mashqda bu darsning asosiy qoidasini qo'llaymiz: o'lchamsiz aniq butun yig'indi. Sonlar satr bo'lib keladi (aynan tashqi chegara holati), yig'indi 2^53 dan oshib, hatto 1e21 dan oshishi mumkin, shuning uchun Number ham, uning `String(...)` natijasi ham yaramaydi.

### Mashq: exactSum

Starter hamma qiymatni `Number` ga o'tkazib qo'shadi. Kichik sonlarda javob to'g'ri, lekin 2^53 dan katta satrlarda va 1e21 dan katta yig'indida noto'g'ri. Uni BigInt'ga o'tkazing.

```ts run
function exactSum(values: string[]): string {
  let sum = 0;
  for (const v of values) sum += Number(v);
  return String(sum);
}

console.log(exactSum(["1", "2", "3"]));
```

```ts test
check("oddiy: 1 + 2 + 3 = 6", () => exactSum(["1", "2", "3"]) === "6");
check("bo'sh massiv: 0", () => exactSum([]) === "0");
check("2^53 + 1 aniq saqlanadi", () => exactSum(["9007199254740993", "1"]) === "9007199254740994");
check("manfiy va musbat: -1", () => exactSum(["-9007199254740993", "9007199254740992"]) === "-1");
check("qarama-qarshi sonlar 0 beradi", () => exactSum(["123456789012345678901234567890", "-123456789012345678901234567890"]) === "0");
check("o'ttiz xonali son", () => exactSum(["123456789012345678901234567890", "1"]) === "123456789012345678901234567891");
check("daraja yozuvi yo'q: 1e21 dan katta", () => exactSum(["1000000000000000000000", "1"]) === "1000000000000000000001");
check("100 000 ta qo'shiluvchi", () => exactSum(Array.from({ length: 100000 }, () => "10000000000000001")) === "1000000000000000100000");
check("bitta manfiy son", () => exactSum(["-5"]) === "-5");
```


Tahlil: starter `Number("9007199254740993")` da allaqachon 9007199254740992 oladi, ya'ni xato kiritishda sodir bo'ladi, qo'shishda emas; 100 000 ta 10^16 + 1 yig'indisi esa 1e21 dan oshib, `String` daraja yozuvi beradi. Yechimda boshlang'ich qiymat `0n`, har satr `BigInt(v)` bilan aniq o'qiladi va `sum.toString()` oddiy raqamlar beradi.

## Qachon qo'llamaslik kerak

- **Hamma qiymat kichik va butun.** Indekslar, hisoblagichlar, sonlar 2^31 ichida bo'lsa BigInt ortiqcha: sekinroq va `Number` bilan aralashmaydi. Faqat oraliq natijalarning chegarasini isbotlang.
- **Tezlik muhim tsikllar.** BigInt har amalda yangi obyekt hosil qiladi. Katta massiv ustida milliondan ortiq amal uchun Number va bo'laklash (84-dars) yoki typed array'lar tezroq.
- **Aniq o'nli kasr kerak bo'lsa BigInt bilan kasrni qo'lda yozmang.** Eng kichik birlikni (tiyin) butun Number sifatida saqlash odatda yetadi; murakkab hollarda maxsus o'nli kutubxona.
- **Sonlarni JSON orqali uzatayotgan bo'lsangiz.** BigInt'ni to'g'ridan-to'g'ri serializatsiya qilib bo'lmaydi: avvaldan satr formatini kelishing.
- **Taqqoslashda tolerantlik tanlamasdan.** `nearlyEqual` ning `tol` qiymatini masalaga qarab o'ylamasdan 1e-9 qoldirish ham xato bo'lishi mumkin: o'lchov birligi va kutilgan xato hajmidan kelib chiqing.
- **Bit operatsiyalari bilan 2^32 dan katta sonlar.** `|`, `<<` argumentni 32 bitga kesadi: 2^32 dan katta sonlar uchun BigInt operatsiyalari yoki `%` va `Math.floor` ishlatiladi (37-dars).

## Intervyuda

Tanib olish: "natija 10^18 gacha" yoki "javobni 64 bitli butun sonda saqlang" degan cheklov, "id'larni qaytaring", "pul", "float". Intervyuda yaxshi javob qisqa: "JavaScript'da Number 64 bitli double, butun sonlar 2^53 - 1 gacha aniq. Natija undan oshishi mumkin, shuning uchun BigInt ishlataman yoki ko'paytirishdan oldin chegarani tekshiraman".

Odatiy savollar: "Add Strings", "Multiply Strings" (raqamma-raqam amallar, BigInt'siz), "Reverse Integer" va "String to Integer (atoi)" (32 bitli chegaraga qirqish: `Math.max(-(2 ** 31), Math.min(2 ** 31 - 1, x))`), "Pow(x, n)" (tez daraja, kasr xatosi, manfiy daraja), "Sum of Two Integers" (bit operatsiyalari, 37-dars), "Fraction to Recurring Decimal" (kasrni o'nli sifatida butun sonlar bilan chiqarish). Ko'p qilinadigan xatolar: `0.1 + 0.2` ni `===` bilan solishtirish, `a / b` ni butun bo'lish deb o'ylash, `%` ni manfiy sonda mod deb bilish, `JSON.parse` dan keyin id'ni Number deb ishonish, BigInt va Number'ni aralashtirish, `sort()` ni komparatorsiz ishlatish. Intervyuerga chegarani ovoz chiqarib ayting: bu eng yaxshi signal.

## Xulosa

- Number IEEE 754 double: 1 + 11 + 52 bit. Butun sonlar `MAX_SAFE_INTEGER = 2^53 - 1` gacha aniq; undan keyin oraliq 2, 4, ... bo'lib o'sadi va natija jimgina yaxlitlanadi, istisno yo'q.
- Kasrlar ikkilik tizimda aniq saqlanmaydi: `0.1 + 0.2 !== 0.3`. `===` o'rniga nisbiy tolerantlik, pul uchun butun sonli eng kichik birlik. `EPSILON` faqat 1 atrofidagi oraliq.
- `NaN !== NaN`, `-0 === 0` lekin `Object.is(-0, 0)` false, `%` ishorasi bo'linuvchiniki (`((a % m) + m) % m`), butun bo'lish uchun `Math.trunc` yoki `Math.floor`.
- BigInt o'lchamsiz va aniq: Number bilan arifmetikada aralashmaydi, bo'lish nolga qarab qirqiladi, `JSON.stringify` xato beradi, `asUintN`/`asIntN` 64 bitli o'ramni beradi. Sekinroq, shuning uchun faqat kerak joyda.
- Number'da overflow'ni `Number.isSafeInteger(a * b)` bilan oldindan aniqlang (operandlar xavfsiz bo'lsa to'g'ri). 64 bitli id'larni JSON orqali satr sifatida uzating. 32 bitli bit operatsiyalari 37-darsda.
