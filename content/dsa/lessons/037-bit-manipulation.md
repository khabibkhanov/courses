---
n: 37
slug: bit-manipulation
title: "Bit manipulation asoslari (JS'da 32-bit va BigInt)"
summary: "Bit operatsiyalari: AND, OR, XOR, NOT, siljitishlar, ikkining to'ldiruvchisi. Asosiy hiylalar (x & (x - 1), x & -x, popcount, XOR bilan juftlarni yo'qotish), bit maskalar bilan flag'lar. JavaScript'ning o'ziga xosligi: operandlar 32-bitli butun songa keltiriladi (ToInt32), siljish soni modul 32, >>> va BigInt bilan 32 bitdan katta sonlar."
duration: 60
sources:
  - id: ecma262
    note: "Bitwise operatorlar, siljish operatorlari va ToInt32 / ToUint32 konversiyalari: operandlarni 32-bitli butun songa keltirish (modul 2^32) va siljish sonini modul 32 bilan olish"
  - id: mdn-bigint
    note: "BigInt sahifasi: aralash tur amallariga ruxsat yo'qligi (TypeError), bitwise operatorlarning BigInt bilan ishlashi va >>> ning BigInt'da qo'llab-quvvatlanmasligi, BigInt.asUintN"
  - id: cph
    note: "Bit operatsiyalari va bit maskalar bilan to'plamlarni ifodalash bo'yicha umumiy manba"
quiz:
  - q: "JavaScript'da `(2 ** 32 + 5) | 0` qiymati nima?"
    options:
      - "4294967301: Number aniq saqlaydi, `| 0` uni o'zgartirmaydi"
      - "5: operand 32-bitli songa keltirilib, yuqori bitlari tashlanadi"
      - "NaN: 32 bitdan katta son ustida bitwise amal bajarilmaydi"
      - "2147483647: katta son eng katta 32-bitli qiymatda to'xtaydi"
    answer: 1
    explain: "ToInt32 sonni modul 2^32 oladi va 2^31 dan katta bo'lsa 2^32 ayiradi. 2^32 + 5 modul 2^32 da 5 beradi. Shuning uchun `| 0` yuqori bitlarni jimgina tashlaydi, xato bermaydi: katta sonlarda tekshiruv yolg'on natija berishi mumkin."
  - q: "`-8 >> 1` va `-8 >>> 1` mos ravishda nima beradi?"
    options:
      - "-4 va -4"
      - "2147483644 va -4"
      - "-4 va 4"
      - "-4 va 2147483644"
    answer: 3
    explain: ">> belgini saqlaydi (arifmetik siljish): -8 / 2 = -4. >>> avval sonni 32-bitli unsigned deb oladi (-8 uchun 4294967288), nollar bilan to'ldirib siljitadi: 2147483644. Natija doim manfiy emas. Shuning uchun 32-bitli maskani unsigned ko'rish kerak bo'lsa >>> 0 ishlatiladi."
  - q: "x = 0b101100 (44) uchun `x & (x - 1)` qiymati nima va u nimani bildiradi?"
    options:
      - "0b101000 (40): eng past yoniq bit o'chdi"
      - "0b000100 (4): eng past yoniq bitning o'zi"
      - "0b101011 (43): x dan bitta kichik son chiqadi"
      - "0b000000 (0): x ning hamma biti o'chib ketadi"
    answer: 0
    explain: "x - 1 eng past o'rnatilgan bitni 0 qiladi va undan pastdagi hamma nollarni 1 qiladi: 101011. x bilan AND qilganda faqat o'sha eng past bit va undan pastdagilar yo'qoladi: 101000 = 40. Eng past bitning o'zini ajratib olish esa x & -x (natija 4)."
  - q: "isPowerOfTwo(n) = n > 0 && (n & (n - 1)) === 0 funksiyasi n = 2 ** 32 + 1 uchun nima qaytaradi va nega?"
    options:
      - "false: n 2 ning darajasi emas, tekshiruv to'g'ri ishlaydi"
      - "false: n 32 bitda manfiy bo'lib, n > 0 sharti bajarilmaydi"
      - "true: & amali 32 bitga qisqartirib, 1 & 0 = 0 beradi"
      - "TypeError: & amali 32 bitdan katta sonni qabul qilmaydi"
    answer: 2
    explain: "n = 2^32 + 1 ToInt32 da 1 ga, n - 1 = 2^32 esa 0 ga aylanadi (modul 2^32). 1 & 0 = 0, shart bajarildi va funksiya true qaytaradi, lekin 2^32 + 1 2 ning darajasi emas. To'g'ri yechim: BigInt bilan yoki Math amallari bilan (masalan, n ni 2 ga bo'lib borish)."
  - q: "Quyidagi BigInt ifodalaridan qaysi biri xatosiz ishlaydi?"
    options:
      - "`5n & 3n`"
      - "`5n + 1`"
      - "`9n >>> 2n`"
      - "`Math.max(5n, 3n)`"
    answer: 0
    explain: "BigInt bilan BigInt orasida &, |, ^, <<, >> ishlaydi. `5n + 1` aralash tur: TypeError. `9n >>> 2n` TypeError, chunki BigInt'larda cheksiz bosh belgi bitlari bor va nol bilan to'ldirish ma'nosiz. Math funksiyalari BigInt qabul qilmaydi. Natija: 5n & 3n = 1n."
  - q: "Log'da har bir id'li hodisa juft marta yozilgan, faqat bittasi bir marta. Hamma id'larni XOR qilish nega yagona id'ni beradi? Qaysi holatda bu usul ishlamaydi?"
    options:
      - "XOR qo'shishga o'xshaydi: juftlar yig'ilib ketadi, usul har qanday sonda ishlaydi"
      - "Juftlar a ^ a = 0 bilan yo'qoladi; boshqa id 3 marta uchrasa, usul buziladi"
      - "XOR eng kichik id'ni ajratib beradi; yagona id eng kichik bo'lmasa, usul buziladi"
      - "XOR id'larni bit bo'yicha saralaydi; hodisalar tartibi aralash bo'lsa, usul buziladi"
    answer: 1
    explain: "Tartib ahamiyatsiz, shuning uchun bir xil id'lar juftlari a ^ a = 0 bo'lib yo'qoladi va faqat yagona element qoladi. Uch marta uchragan id esa (a ^ a ^ a = a) qoladi: tuzilma shartiga bog'liq. XOR manfiy sonlar bilan ham ishlaydi (32-bit doirasida), saralamaydi."
task:
  title: "53 bitli sonda o'rnatilgan bitlar soni"
  prompt: |
    Ba'zi tizimlar 53 bitgacha bo'lgan id'larni (xavfsiz butun sonlar) bit maskalar ko'rinishida saqlaydi. `popcount53(n)` funksiyasini yozing: u `n` ning ikkilik yozuvidagi birlar sonini qaytarsin.

    Cheklov: `n` butun son, `0 <= n <= 2^53 - 1` (Number.MAX_SAFE_INTEGER). Oddiy `n & (n - 1)` sikli faqat quyi 32 bitni ko'radi, shuning uchun 32 bitdan katta sonlarda noto'g'ri natija beradi. Yechim 53 bitgacha to'g'ri bo'lsin.

    Misollar:
    - `popcount53(0)` -> `0`
    - `popcount53(255)` -> `8`
    - `popcount53(2 ** 32 + 1)` -> `2`
    - `popcount53(2 ** 53 - 1)` -> `53`
  lang: ts
  starter: |
    function popcount53(n: number): number {
      // Hozir faqat quyi 32 bitni ko'radi
      let count = 0;
      while (n !== 0) {
        n = n & (n - 1);
        count++;
      }
      return count;
    }

    console.log(popcount53(255));
  solution: |
    function popcount32(value: number): number {
      let x = value >>> 0;
      let count = 0;
      while (x !== 0) {
        x = (x & (x - 1)) >>> 0;
        count++;
      }
      return count;
    }

    function popcount53(n: number): number {
      const high = Math.floor(n / 4294967296);
      const low = n % 4294967296;
      return popcount32(high) + popcount32(low);
    }

    console.log(popcount53(255));
  solutionNotes: |
    - G'oya: bitwise operatorlar Number'ni 32 bitga qisqartiradi, shuning uchun 53 bitli sonni ikkiga bo'lamiz: `high = floor(n / 2^32)` (21 bitgacha) va `low = n % 2^32` (32 bit). Ularning har birini 32-bitli sikl bilan sanaymiz.
    - Kernighan sikli: `x & (x - 1)` har qadamda eng past o'rnatilgan bitni o'chiradi, shuning uchun qadamlar soni birlar soniga teng (O(popcount)).
    - Nozik joy: `low` 2^31 dan katta bo'lganda `&` natijasi manfiy chiqishi mumkin; `>>> 0` natijani yana unsigned ko'rinishga qaytaradi va `x !== 0` sharti to'g'ri ishlaydi.
    - Alternativa: `BigInt(n)` bilan Kernighan sikli yoki `n.toString(2)` dagi birlarni sanash; ular to'g'ri, lekin BigInt amallari katta hajmda sekinroq (darsda o'lchangan).
    - Murakkablik: O(birlar soni) vaqt, O(1) xotira.
  checklist:
    - "0 va 1 uchun to'g'ri natija"
    - "2^31, 2^32 - 1, 2^32 va 2^32 + 1 chegaralarida to'g'ri"
    - "2^53 - 1 uchun 53 qaytaradi"
    - "Tasodifiy 53 bitli sonlarda toString(2) bilan sanalgan natijaga teng"
    - "Kirishni o'zgartirmaydi va 100000 ta son uchun tez ishlaydi"
---

## Muammo

Foydalanuvchi huquqlarini saqlaymiz: o'qish, yozish, o'chirish, eksport, admin va hokazo. Har foydalanuvchi uchun `{ read: true, write: false, ... }` obyekti qulay, lekin millionlab foydalanuvchida katta, tekshirish `a.read && a.write` kabi bir nechta maydonni o'qiydi. Ikkinchi vaziyat: ikki foydalanuvchining umumiy huquqlarini topish yoki roldagi hamma huquq foydalanuvchida borligini tekshirish.

Barcha bayroqlarni bitta butun sonning bitlariga joylashtirish bu amallarni bitta mashina buyrug'iga aylantiradi. Quyida shu g'oya:

```ts run
const READ = 1 << 0;
const WRITE = 1 << 1;
const DELETE = 1 << 2;
const EXPORT = 1 << 3;
const ADMIN = 1 << 4;

function show(label: string, mask: number): void {
  console.log(`${label.padEnd(18)} ${mask.toString(2).padStart(5, "0")} (${mask})`);
}

let user = READ | WRITE; // ikki huquq berildi
show("boshlang'ich", user);

user |= EXPORT; // huquq qo'shish
show("EXPORT qo'shildi", user);

user &= ~WRITE; // huquqni olib tashlash
show("WRITE olindi", user);

console.log("READ bormi:", (user & READ) !== 0);
console.log("WRITE bormi:", (user & WRITE) !== 0);

const editorRole = READ | WRITE | DELETE;
console.log("rolning hammasi bormi:", (user & editorRole) === editorRole);
console.log("rolning birortasi bormi:", (user & editorRole) !== 0);
user ^= ADMIN; // almashtirish (toggle)
show("ADMIN almashtirildi", user);
```

```text
boshlang'ich       00011 (3)
EXPORT qo'shildi   01011 (11)
WRITE olindi       01001 (9)
READ bormi: true
WRITE bormi: false
rolning hammasi bormi: false
rolning birortasi bormi: true
ADMIN almashtirildi 11001 (25)
```

Hamma amal bir mashina buyrug'i: qo'shish `|`, olib tashlash `& ~`, tekshirish `&`, almashtirish `^`. Bu darsda bit operatsiyalarini, ular asosidagi hiylalarni va JavaScript'ning bitlar bilan ishlashdagi ikkita muhim farqini o'rganamiz: operandlar 32 bitga keltiriladi va 32 bitdan katta sonlar uchun BigInt kerak. Keyingi dars (38) bit maskalarni to'plam sifatida ishlatib, subset'larni sanab chiqadi.

## Asosiy g'oya

### Sonning ikkilik yozuvi

Butun son bitlar qatori: `b_k ... b_1 b_0`, qiymat = `b_0 * 2^0 + b_1 * 2^1 + ...`. Masalan `44 = 0b101100 = 32 + 8 + 4`. Bit raqami 0 dan boshlanadi, o'ngdan (eng past bit).

### Operatorlar

| Operator | Ma'nosi | Misol (8 bit) |
|---|---|---|
| `a & b` | har bitda ikkalasi 1 bo'lsa 1 | `1100 & 1010 = 1000` |
| `a \| b` | birortasi 1 bo'lsa 1 | `1100 \| 1010 = 1110` |
| `a ^ b` | bitlar har xil bo'lsa 1 (XOR) | `1100 ^ 1010 = 0110` |
| `~a` | hamma bitni teskari qiladi | `~0101 = 1010` (8 bitda) |
| `a << k` | k ta bitga chapga: `a * 2^k` | `0011 << 2 = 1100` |
| `a >> k` | k ta o'ngga, belgi saqlanadi | `-8 >> 1 = -4` |
| `a >>> k` | k ta o'ngga, nol bilan to'ldiradi | `-8 >>> 1 = 2147483644` (32 bit) |

Muhim identifikatorlar: `a ^ a = 0`, `a ^ 0 = a`, `a & a = a`, `a | 0 = a`; XOR kommutativ va assotsiativ.

### Ikkining to'ldiruvchisi (two's complement)

Manfiy sonlar 32 bitda shunday saqlanadi: `-x = ~x + 1`. Masalan 8 bitda `5 = 00000101`, `~5 = 11111010`, `-5 = 11111011`. Shuning uchun `~x = -x - 1` (JS'da `~5 === -6`). Eng yuqori (belgi) bit 1 bo'lsa son manfiy.

### Bit hiylalari

Uchta amal hamma narsaning asosi.

**1. Bitni tekshirish, o'rnatish, o'chirish, almashtirish** (bit raqami `i`):

- tekshirish: `(x >> i) & 1` yoki `(x & (1 << i)) !== 0`
- o'rnatish: `x | (1 << i)`
- o'chirish: `x & ~(1 << i)`
- almashtirish: `x ^ (1 << i)`

**2. Eng past o'rnatilgan bitni o'chirish: `x & (x - 1)`.** `x - 1` eng past o'rnatilgan bitni 0 ga aylantiradi va undan pastdagi hamma nollarni 1 ga aylantiradi. AND shu bit va pastdagilarni o'chiradi.

**3. Eng past o'rnatilgan bitni ajratish: `x & -x`.** `-x = ~x + 1`: eng past o'rnatilgan bitdan yuqorisi teskari bo'ladi, shu bit va pastdagi nollar o'z holicha qoladi. AND faqat shu bitni qoldiradi.

`x = 44 = 0b101100` uchun qo'lda:

| Ifoda | Ikkilik (8 bit) | O'nlik |
|---|---|---|
| x | 00101100 | 44 |
| x - 1 | 00101011 | 43 |
| x & (x - 1) | 00101000 | 40 |
| -x = ~x + 1 | 11010100 | -44 |
| x & -x | 00000100 | 4 |

Bu hiylalardan quyidagilar kelib chiqadi:

- **2 ning darajasi:** `x > 0 && (x & (x - 1)) === 0`, chunki daraja bitta o'rnatilgan bitga ega.
- **Birlar soni (popcount, Hamming weight):** `x & (x - 1)` ni `x === 0` bo'lguncha takrorlash: qadamlar soni birlar soniga teng, ya'ni Kernighan usuli. 44 uchun 44 -> 40 -> 32 -> 0: uch qadam, uch bit.
- **Pastdan bit indeksi:** `31 - Math.clz32(x & -x)` (`Math.clz32` yuqoridagi nollar sonini beradi).

### XOR bilan juftlarni yo'qotish

`a ^ a = 0` va `a ^ 0 = a` bo'lgani uchun, bitta id bundan mustasno hamma id juft marta uchraydigan ro'yxatni XOR qilsak, yagona id qoladi: O(n) vaqt, O(1) xotira, Set kerak emas.

```ts run
function findUnpaired(ids: number[]): number {
  let acc = 0;
  for (const id of ids) acc ^= id;
  return acc;
}

console.log(findUnpaired([7, 3, 9, 3, 7, 12, 9]));

function popcount(x: number): number {
  let count = 0;
  let value = x >>> 0;
  while (value !== 0) {
    value = (value & (value - 1)) >>> 0;
    count++;
  }
  return count;
}

function isPowerOfTwo32(x: number): boolean {
  return x > 0 && (x & (x - 1)) === 0;
}

for (const x of [0, 1, 44, 255, 1024, 4294967295]) {
  console.log(`x=${x} bin=${(x >>> 0).toString(2)} popcount=${popcount(x)} pow2=${isPowerOfTwo32(x)} lowbit=${x & -x}`);
}
```

```text
12
x=0 bin=0 popcount=0 pow2=false lowbit=0
x=1 bin=1 popcount=1 pow2=true lowbit=1
x=44 bin=101100 popcount=3 pow2=false lowbit=4
x=255 bin=11111111 popcount=8 pow2=false lowbit=1
x=1024 bin=10000000000 popcount=1 pow2=true lowbit=1024
x=4294967295 bin=11111111111111111111111111111111 popcount=32 pow2=false lowbit=1
```

44 uchun `lowbit = 4` va `popcount = 3`, qo'lda hisobga mos. `x & -x` 4294967295 (hamma 32 bit 1) uchun 1: eng past bit.

## Chuqurroq: JavaScript'dagi 32 bit va BigInt

Bu bo'lim JavaScript'ning bit operatorlari C yoki Java'dan farq qiladigan joylarini aytadi; ularga ECMAScript spetsifikatsiyasi (ToInt32, siljish operatorlari) va MDN sahifalari asos.

### Operandlar 32-bitli butun songa keltiriladi

JavaScript Number'i 64-bitli suzuvchi nuqtali son. `&`, `|`, `^`, `~`, `<<`, `>>` ularni avval **ToInt32** bilan imzoli 32-bitli butun songa aylantiradi: son modul 2^32 olinadi va 2^31 dan katta qiymat 2^32 ga kamaytiriladi. `>>>` esa **ToUint32** ishlatadi: modul 2^32, natija 0 dan 2^32 - 1 gacha. Natija: yuqori bitlar jimgina tashlanadi. `>>>` dan boshqa operatorlar imzoli 32-bitli butun son qaytaradi; `>>>` natijasi esa unsigned (0 dan 2^32 - 1 gacha).

Siljish soni (o'ng operand) ham ToUint32 bilan olinib, **modul 32** olinadi (past 5 bit). `1 << 32 === 1`, `1 << 33 === 2`. Bu C'dagi "aniqlanmagan xatti-harakat" emas, JavaScript'da aniq belgilangan, lekin kutilmagan.

```ts run
console.log(1 << 31, 1 << 32, 1 << 33);
console.log((2 ** 32 + 5) | 0, 2 ** 31 | 0, 2 ** 32 >>> 0);
console.log(-1 >>> 0, -1 >> 0, -8 >> 1, -8 >>> 1);
console.log(~5, ~~3.7, 5 & -5, 44 & -44, 44 & 43);

function isPowerOfTwoBig(n: number): boolean {
  const b = BigInt(n);
  return b > 0n && (b & (b - 1n)) === 0n;
}

for (const n of [2 ** 32, 2 ** 32 + 1, 2 ** 40, 2 ** 40 + 8, 2 ** 52]) {
  const buggy = n > 0 && (n & (n - 1)) === 0;
  console.log(`n=${n} 32-bit=${buggy} BigInt=${isPowerOfTwoBig(n)}`);
}
```

```text
-2147483648 1 2
5 -2147483648 0
4294967295 -1 -4 2147483644
-6 3 1 4 40
n=4294967296 32-bit=true BigInt=true
n=4294967297 32-bit=true BigInt=false
n=1099511627776 32-bit=true BigInt=true
n=1099511627784 32-bit=true BigInt=false
n=4503599627370496 32-bit=true BigInt=true
```

Birinchi satr: `1 << 31` manfiy (belgi biti 1 bo'ldi), `1 << 32` esa `1 << 0`. Ikkinchi satr: `2 ** 32 + 5` modul 2^32 da 5; `2 ** 31` imzoli 32-bitda manfiy. Uchinchi: `>>> 0` sonni unsigned ko'rinishga qaytaradi. 32 bitli maskalar bilan ishlaganda `(x >>> 0)` ni natijani o'qishda ishlating. To'rtinchi: `~~3.7` o'nlik qismni tashlaydi (3).

Oxirgi sikl asosiy tuzoqni ko'rsatadi. `2 ** 32 + 1` uchun 32-bitli `n & (n - 1)` ikkala operandni qisqartiradi (1 va 0) va 0 ni beradi, ya'ni funksiya "2 ning darajasi" deydi. `2 ** 40 + 8` uchun ham xuddi shunday: quyi 32 bit faqat `8` va `8 & 7 = 0`. 2 ning haqiqiy darajalari (`2 ** 32`, `2 ** 40`, `2 ** 52`) esa tasodifan to'g'ri chiqadi. Bunday xato testlarda ko'rinmaydi, chunki kichik sonlarda hamma narsa to'g'ri.

### Xavfsiz oraliq

Number 2^53 - 1 gacha butun sonlarni aniq saqlaydi (`Number.MAX_SAFE_INTEGER`). 32 bitdan 53 bitgacha sonlar bilan bit amallari kerak bo'lsa, ikkita yo'l bor: sonni yuqori va quyi qismlarga bo'lish (`Math.floor(n / 2 ** 32)` va `n % 2 ** 32`) yoki BigInt.

### BigInt

BigInt - ixtiyoriy uzunlikdagi butun son (`123n`). Bit operatorlari (`&`, `|`, `^`, `~`, `<<`, `>>`) BigInt bilan ishlaydi va qisqartirmaydi. Qoidalar:

- BigInt va Number aralashtirib bo'lmaydi (`5n + 1` TypeError); ikkala operand ham BigInt bo'lishi kerak.
- `>>>` BigInt'da yo'q (TypeError): BigInt'lar cheksiz belgi bitlari bor deb qaraladi, nol bilan to'ldirish ma'nosiz.
- Fixed uzunlikka kerak bo'lganda `BigInt.asUintN(64, x)` yoki `BigInt.asIntN(64, x)` ishlatiladi.
- `BigInt(n)` Number butun son bo'lsa ishlaydi; kasr sonda RangeError.
- `JSON.stringify` BigInt'ni qabul qilmaydi (TypeError).

```ts run
console.log(`${(5n & 3n)} ${(5n | 3n)} ${(5n ^ 3n)} ${(1n << 70n)}`);
console.log(`${-1n >> 1n} ${BigInt.asUintN(64, -1n)} ${BigInt.asIntN(8, 255n)}`);

function tryIt(label: string, fn: () => unknown): void {
  try {
    console.log(`${label}: ${String(fn())}`);
  } catch (err) {
    console.log(`${label}: xato`);
  }
}

tryIt("5n + 1", () => (5n as any) + (1 as any));
tryIt("9n >>> 2n", () => ((9n as any) >>> (2n as any)));
tryIt("BigInt(1.5)", () => BigInt(1.5));
tryIt("BigInt(2 ** 40)", () => BigInt(2 ** 40));
```

```text
1 7 6 1180591620717411303424
-1 18446744073709551615 -1
5n + 1: xato
9n >>> 2n: xato
BigInt(1.5): xato
BigInt(2 ** 40): 1099511627776
```

BigInt kerak bo'lganda ishlating (53 bitdan katta maskalar, kriptografiya sonlari, 64 bitli xesh). Lekin u sekinroq: Node v22.23.5 da 300 000 ta tasodifiy 53 bitli son uchun Kernighan sikli Number'ni (yuqori va quyi 32 bitga bo'lib) 30-40 ms da, BigInt bilan 50-60 ms da bajardi (bir necha ishga tushirish, shu mashinada o'lchandi; qurilmaga qarab farq qiladi). Har BigInt amali yangi qiymat yaratadi.

### Parallel sanash (popcount tezroq)

32 bitli sonda birlarni sikl o'rniga bit-parallel hisoblash mumkin: ketma-ket 2, 4, 8 bitli guruhlar yig'indisi. Shu usul bilan 32 bitli son uchun doimiy sonli amal yetadi.

```ts run
function popcountParallel(input: number): number {
  let x = input >>> 0;
  x = x - ((x >>> 1) & 0x55555555); // har 2 bit ichidagi birlar soni
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); // har 4 bit
  x = (x + (x >>> 4)) & 0x0f0f0f0f; // har 8 bit
  return Math.imul(x, 0x01010101) >>> 24; // to'rtta baytni yig'ish
}

function popcountLoop(input: number): number {
  let x = input >>> 0;
  let count = 0;
  while (x !== 0) {
    x = (x & (x - 1)) >>> 0;
    count++;
  }
  return count;
}

let seed = 7;
let mismatches = 0;
for (let i = 0; i < 100000; i++) {
  seed = (seed * 48271) % 2147483647;
  const value = (seed * 2) % 4294967296;
  if (popcountParallel(value) !== popcountLoop(value)) mismatches++;
}
console.log(popcountParallel(0), popcountParallel(255), popcountParallel(4294967295), mismatches);
```

```text
0 8 32 0
```

Ikki usul 100 000 ta tasodifiy sonda bir xil javob beradi. `Math.imul` 32 bitli ko'paytirishni to'g'ri bajaradi (oddiy `*` 2^53 dan oshib aniqlikni yo'qotishi mumkin).

### Murakkablik va qachon bit amallari foydali

Bit amallari konstanta vaqtda bajariladi (32 bit uchun). Bit maska bilan to'plamni saqlash n element uchun n bit oladi: 32 elementgacha bitta Number yetadi. Foyda: kichik xotira, to'plam amallari (birlashma `|`, kesishma `&`, ayirma `& ~`) bitta buyruq, va subset'larni sonlar bilan sanab chiqish mumkin (38-dars). Kamchilik: o'qilishi qiyin, 32 bitdan katta masklarda JavaScript'ga maxsus e'tibor kerak.

## Misol: 53 bitli maskada birlar sonini sanash

Katta id maskasi 32 bitdan oshsa, `n & (n - 1)` quyi 32 bitni ko'radi. Mashq: 53 bitgacha to'g'ri ishlaydigan `popcount53`.

### Mashq: 53 bitli sonda o'rnatilgan bitlar soni

```ts run
function popcount53(n: number): number {
  // Hozir faqat quyi 32 bitni ko'radi
  let count = 0;
  while (n !== 0) {
    n = n & (n - 1);
    count++;
  }
  return count;
}

console.log(popcount53(255));
```

```ts test
function reference(n: number): number {
  return n.toString(2).split("1").length - 1;
}
check("0 uchun 0", () => popcount53(0) === 0);
check("1 uchun 1", () => popcount53(1) === 1);
check("255 uchun 8", () => popcount53(255) === 8);
check("2^31 uchun 1 (belgi biti)", () => popcount53(2 ** 31) === 1);
check("2^32 - 1 uchun 32", () => popcount53(2 ** 32 - 1) === 32);
check("2^32 uchun 1", () => popcount53(2 ** 32) === 1);
check("2^32 + 1 uchun 2", () => popcount53(2 ** 32 + 1) === 2);
check("2^53 - 1 uchun 53", () => popcount53(2 ** 53 - 1) === 53);
check("tasodifiy 53 bitli sonlar toString(2) bilan mos", () => {
  let seed = 31;
  for (let i = 0; i < 2000; i++) {
    seed = (seed * 48271) % 2147483647;
    const high = seed % 2097152;
    seed = (seed * 48271) % 2147483647;
    const low = (seed * 2) % 4294967296;
    const n = high * 4294967296 + low;
    if (popcount53(n) !== reference(n)) return false;
  }
  return true;
});
```

Tahlil: sonni `high = floor(n / 2^32)` va `low = n % 2^32` ga bo'lamiz, har birida Kernighan siklini ishlatamiz. `>>> 0` natijani unsigned holatga qaytaradi, shuning uchun `x !== 0` sharti `low >= 2^31` da ham to'g'ri.

## Qachon qo'llamaslik kerak

- **Aniq o'qilish muhim bo'lganda.** `flags & (1 << 3)` o'rniga `flags.canExport` ko'pincha yaxshiroq. Bit maskalar xotira yoki tezlik haqiqatan kerak bo'lganda (millionlab yozuv, to'plam amallari, DP holati) ma'noli.
- **Sonlar 32 bitdan katta bo'lsa.** Number bitwise operatorlari jimgina qisqartiradi. Oraliq 2^31 dan oshishi mumkin bo'lsa BigInt yoki Number'ni qismlarga bo'lish ishlating. Aks holda xato testda ko'rinmasdan qoladi.
- **`| 0` yoki `>> 0` bilan "butun qismini olish".** Bu faqat 32 bitgacha ishlaydi; kattaroq sonlar uchun `Math.trunc` yoki `Math.floor`.
- **BigInt tezlik kerak bo'lganda.** BigInt amallari Number'dan sekinroq (darsda 30-40 ms va 50-60 ms). Imkon qadar Number va 32-bitli qismlar.
- **Mikrooptimallash.** Bit-parallel hiylalar o'lchovsiz foyda bermaydi (6-dars); avval algoritm murakkabligini yaxshilang.
- **Bayroqlar soni o'zgaruvchan bo'lganda.** Bayroq soni 32 dan oshsa va dinamik bo'lsa, `Uint32Array` yoki `Set` aniqroq.

## Intervyuda

Tanib olish belgilari: "O(1) qo'shimcha xotirada", "juft marta uchragan, bittasi bir marta", "2 ning darajasi", "birlar sonini toping", "to'plamni son bilan ifodalang", "+ yoki - ishlatmasdan". Intervyuda ko'pincha bit operatsiyalari yechimning bir qismi, to'liq yechim emas.

Ko'p xatolar:

- 32 bitdan katta kirishda bitwise operatorlarni ishlatish (jim xato).
- `1 << 31` ni musbat deb kutish; u manfiy. Unsigned natija kerak bo'lsa `>>> 0`.
- `>>` va `>>>` ni aralashtirish: manfiy sonlarda natija farq qiladi.
- Operator ustuvorligini unutish: `x & 1 === 0` `x & (1 === 0)` deb o'qiladi. Qavs qo'ying: `(x & 1) === 0`.
- XOR usulini "uch marta uchragan" holatlarda ishlatish.
- Siljish soni 32 va undan katta bo'lsa natija modul 32 bilan olinishini bilmaslik.

Mashhur masalalar: "Single Number" (XOR), "Number of 1 Bits", "Power of Two", "Counting Bits" (DP bilan: `bits[i] = bits[i >> 1] + (i & 1)`), "Reverse Bits", "Missing Number" (XOR yoki yig'indi), "Sum of Two Integers" (+ siz yig'indi).

## Xulosa

- Bit operatsiyalari: `&`, `|`, `^`, `~`, `<<`, `>>`, `>>>`. Bitni tekshirish, o'rnatish, o'chirish va almashtirish `& (1 << i)`, `| (1 << i)`, `& ~(1 << i)`, `^ (1 << i)`.
- `x & (x - 1)` eng past o'rnatilgan bitni o'chiradi (popcount, 2 ning darajasi), `x & -x` uni ajratib oladi. Manfiy sonlar ikkining to'ldiruvchisida: `-x = ~x + 1`.
- XOR bilan juftlar yo'qoladi (`a ^ a = 0`): bitta toq elementni O(n) vaqt, O(1) xotirada topish.
- JavaScript'da bitwise operatorlar operandni 32-bitli butun songa keltiradi (modul 2^32), shuning uchun katta sonlarda yuqori bitlar jimgina tashlanadi (`(2 ** 32 + 5) | 0 === 5`); siljish soni modul 32.
- `>>> 0` natijani unsigned ko'rinishga qaytaradi; `1 << 31` manfiy bo'ladi.
- 32 bitdan katta sonlar uchun BigInt (aralash tur yo'q, `>>>` yo'q) yoki sonni yuqori va quyi qismlarga bo'lish. BigInt sekinroq (Node v22.23.5 da o'lchov: 30-40 ms va 50-60 ms).
