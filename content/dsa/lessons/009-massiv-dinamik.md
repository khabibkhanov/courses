---
n: 9
slug: massiv-dinamik
title: "Massiv va dinamik massiv: JS Array ichida"
summary: "Massiv xotirada qanday joylashadi va nega indeks bo'yicha kirish O(1), o'rtaga qo'shish esa O(n); dinamik massiv sig'im ikki baravar oshirib qanday amortizatsiyalangan O(1) push beradi; V8 elements kinds (Smi, double, holey) va bo'sh katakli (sparse) massivlarning tuzoqlari; aylantirish (rotate) masalasi."
duration: 50
sources:
  - id: clrs
    note: "Dinamik jadvallar (dynamic tables) bo'limi: sig'imni kengaytirish va amortizatsiyalangan tahlil g'oyasi; massivni elementar tuzilma sifatida ko'rish"
  - id: v8-elements
    note: "Elements kinds maqolasi: PACKED_SMI, PACKED_DOUBLE, PACKED_ELEMENTS, HOLEY variantlari, o'tish faqat bir yo'nalishda, chegaradan tashqari o'qishning narxi"
  - id: mdn-array
    note: "Array sahifasi: length va bo'sh kataklar (empty slots), forEach va indexOf bo'sh kataklarni o'tkazib yuborishi, includes esa ularni undefined deb o'qishi"
quiz:
  - q: "Bo'sh massivning boshiga n ta element ketma-ket qo'shiladi (har safar mavjud elementlar o'ngga suriladi). Jami nechta element suriladi?"
    options:
      - "n, chunki har qo'shishda bitta element suriladi"
      - "n log n"
      - "n(n - 1)/2: k-qo'shishda k ta element suriladi"
      - "0, chunki massiv xotirada joyni oldindan ajratgan"
    answer: 2
    explain: "k-qo'shishda massivda k ta element bor va hammasi bir katak o'ngga suriladi: 0 + 1 + ... + (n - 1) = n(n - 1)/2, ya'ni Theta(n^2). Darsdagi hisobda n = 1000 uchun 499 500. Oxiriga qo'shishda esa surish kerak emas."
  - q: "Dinamik massiv to'lganda sig'imni har safar 1 taga oshirsak, n ta push uchun jami nechta element qayta ko'chiriladi?"
    options:
      - "Theta(n), chunki har ko'chirishda bitta element qo'shiladi"
      - "Theta(n^2): har push butun massivni ko'chiradi (n(n - 1)/2)"
      - "Theta(n log n)"
      - "O(1), chunki ko'chirish faqat bir marta bo'ladi"
    answer: 1
    explain: "+1 siyosatida har push to'liq massivni ko'chiradi: 1 + 2 + ... + (n - 1) = n(n - 1)/2. Sig'imni ikki baravar oshirsak ko'chirishlar 1 + 2 + 4 + ... < 2n, ya'ni push amortizatsiyalangan O(1). Darsda n = 1000 uchun 499 500 ga qarshi 1023 chiqdi."
  - q: "const a = [10, 20, 30]; a[6] = 70; keyin a.forEach(f) nechta elementni ko'radi va a.length nimaga teng?"
    options:
      - "7 ta element, length 7: bo'sh kataklar undefined sifatida ko'riladi"
      - "4 ta element, length 4"
      - "3 ta element, length 3"
      - "4 ta element, length 7: forEach bo'sh kataklarni o'tkazib yuboradi"
    answer: 3
    explain: "a[6] = 70 length ni 7 ga oshiradi, 3, 4, 5 indekslar bo'sh katak (hole) bo'lib qoladi, ular mavjud emas. forEach faqat mavjud indekslarni (0, 1, 2, 6) ko'radi, shuning uchun 4 marta chaqiriladi. Darsdagi natija: length 7, Object.keys 4 ta."
  - q: "const grid = new Array(3).fill([]); grid[0].push(1); Natija qanday va nega?"
    options:
      - "[[1],[1],[1]]: uchala katak bitta massivga havola"
      - "[[1],[],[]]: fill har katakka yangi massiv yaratadi"
      - "[[1]]: fill bo'sh massiv uzunligini o'zgartirmaydi"
      - "TypeError: fill argumenti obyekt bo'lishi mumkin emas"
    answer: 0
    explain: "fill argumentni bir marta hisoblaydi va uni barcha kataklarga yozadi, demak uchala katak bir xil massivga ishora qiladi. Ajratilgan qatorlar uchun Array.from({ length: 3 }, () => []) ishlatiladi: u har katak uchun callback chaqiradi."
  - q: "[1, 2, 3] massivga 4.5 qo'shildi (PACKED_DOUBLE_ELEMENTS), keyin shu element 4 ga almashtirildi. V8 elements kind'i qanday bo'ladi?"
    options:
      - "PACKED_SMI_ELEMENTS ga qaytadi, chunki qiymatlar yana butun"
      - "HOLEY_ELEMENTS bo'ladi, chunki qayta yozilgan joyda teshik qoladi"
      - "PACKED_DOUBLE_ELEMENTS qoladi: kind faqat umumiyroq tomonga o'tadi"
      - "PACKED_ELEMENTS ga o'tadi, chunki massivda ikki xil tur uchragan"
    answer: 2
    explain: "V8 maqolasiga ko'ra elements kind massivning o'zi uchun belgilanadi va faqat aniqroqdan umumiyroq tomonga o'zgaradi (Smi, double, oddiy). Bir marta double bo'lgan massiv Smi'ga qaytmaydi, hatto kasr qiymat butunga almashtirilsa ham. Holey ham xuddi shunday: teshik hosil bo'lsa, to'ldirilganda ham holey qoladi."
  - q: "for (let i = 0; i <= arr.length; i++) sum += arr[i] kodi (arr = [3, 4, 5]) qanday natija beradi va nega yomon?"
    options:
      - "12: chegaradan tashqaridagi arr[3] qo'shilmaydi"
      - "NaN: arr[3] undefined, uni qo'shsak yig'indi buziladi"
      - "RangeError: arr[3] o'qilganda chegara tekshiruvi ishga tushadi"
      - "12: faqat bitta ortiqcha aylanish sabab sekinroq ishlaydi"
    answer: 1
    explain: "JavaScript chegaradan tashqari o'qishda xato tashlamaydi, undefined qaytaradi. 3 + 4 + 5 + undefined = NaN. V8 maqolasi chegaradan tashqari o'qish prototip zanjirini qidirishga olib kelishini va taqqoslash/hisoblashni ham sekinlashtirishini ko'rsatadi, ya'ni bu V8 da sekin yo'l. Sharti i < arr.length bo'lsin."
task:
  title: "Massivni joyida o'ngga aylantirish"
  prompt: |
    `rotateRight(arr, k)` funksiyasini yozing: u `arr` massivini **joyida** (yangi massiv yaratmasdan) k qadam o'ngga aylantirsin va o'sha massivning o'zini qaytarsin. Aylantirishda oxirgi k ta element boshga o'tadi, qolganlari o'ngga suriladi.

    Cheklovlar: 0 <= arr.length <= 10^5, k >= 0 (k massiv uzunligidan katta bo'lishi mumkin, k <= 10^9). Qo'shimcha xotira O(1) bo'lsin, vaqt O(n).

    Misollar:
    - `rotateRight([1, 2, 3, 4, 5], 2)` -> `[4, 5, 1, 2, 3]`
    - `rotateRight([1, 2, 3], 7)` -> `[3, 1, 2]` (7 mod 3 = 1)
    - `rotateRight([], 5)` -> `[]`
  lang: ts
  starter: |
    function rotateRight(arr: number[], k: number): number[] {
      // Hozir hech narsa qilmaydi
      return arr;
    }

    console.log(JSON.stringify(rotateRight([1, 2, 3, 4, 5], 2)));
  solution: |
    function reverseRange(arr: number[], left: number, right: number): void {
      while (left < right) {
        const tmp = arr[left];
        arr[left] = arr[right];
        arr[right] = tmp;
        left++;
        right--;
      }
    }

    function rotateRight(arr: number[], k: number): number[] {
      const n = arr.length;
      if (n === 0) return arr;
      const shift = k % n;
      if (shift === 0) return arr;
      reverseRange(arr, 0, n - 1);
      reverseRange(arr, 0, shift - 1);
      reverseRange(arr, shift, n - 1);
      return arr;
    }

    console.log(JSON.stringify(rotateRight([1, 2, 3, 4, 5], 2)));
  solutionNotes: |
    - G'oya: uchta teskari aylantirish (reverse). Butun massivni teskari qilsak, oxirgi k element boshga tushadi, lekin teskari tartibda. Birinchi k ta va qolgan n - k ta elementni alohida teskari qilib, har bir qismni to'g'ri tartibga qaytaramiz.
    - Har element ko'pi bilan ikki marta almashtiriladi: vaqt O(n), qo'shimcha xotira O(1) (faqat bitta tmp o'zgaruvchi).
    - Nozik joylar: k = k mod n (k uzunlikdan katta bo'lishi mumkin), bo'sh massiv (n = 0 da mod NaN beradi), k mod n = 0 holati.
    - `slice` va `concat` bilan yechim ishlaydi, lekin yangi massiv yaratadi: O(n) qo'shimcha xotira va vazifa sharti "joyida" buziladi.
  checklist:
    - "Natija o'sha massiv obyektining o'zi (yangi massiv emas)"
    - "k massiv uzunligidan katta bo'lganda k mod n ishlatiladi"
    - "Bo'sh massiv va k mod n = 0 holatlari xatosiz o'tadi"
    - "n = 10^5 da vaqt O(n), qo'shimcha massiv yaratilmaydi"
---

## Muammo

Tizim oxirgi n ta voqeani saqlaydi. Yangi voqea kelganda uni ro'yxatning boshiga qo'yamiz, shunda eng yangisi doim `events[0]` da turadi. Kod oddiy: `events.unshift(event)`. n = 1000 da tezlik sezilmaydi, n = 100 000 da esa har yangi voqea butun ro'yxatni bir katakka suradi va jami ish kvadratik bo'lib ketadi. Ikkinchi holat: dasturchi massivni oldindan `new Array(n)` bilan yaratadi, keyin uni `map` bilan to'ldirmoqchi bo'ladi va hech narsa o'zgarmaydi: massivda qiymat emas, bo'sh kataklar bor (pastda sababi).

Ikkala holat ham massiv ichida nima bo'lishini bilmaslikdan kelib chiqadi. Avval hisoblab ko'ramiz: o'rtadagi qo'shishning narxi nima? `insertAt` funksiyasi qiymatni berilgan indeksga qo'yadi va suriladigan elementlarni sanaydi.

```ts run
function insertAt(arr: number[], index: number, value: number): number {
  // index dan keyingi elementlarni bir katak o'ngga suramiz, nechta surilganini qaytaramiz
  let moved = 0;
  arr.push(value);
  for (let i = arr.length - 1; i > index; i--) {
    arr[i] = arr[i - 1];
    moved++;
  }
  arr[index] = value;
  return moved;
}

for (const n of [1000, 2000, 4000]) {
  const front: number[] = [];
  const back: number[] = [];
  let frontMoves = 0;
  let backMoves = 0;
  for (let i = 0; i < n; i++) {
    frontMoves += insertAt(front, 0, i);
    backMoves += insertAt(back, back.length, i);
  }
  console.log(`n=${n} boshiga=${frontMoves} oxiriga=${backMoves}`);
}
```

```text
n=1000 boshiga=499500 oxiriga=0
n=2000 boshiga=1999000 oxiriga=0
n=4000 boshiga=7998000 oxiriga=0
```

Boshiga qo'shishda surishlar soni n(n-1)/2 (n ikki baravar oshganda to'rt baravar), oxiriga qo'shishda esa nol. Farqning sababi massivning xotirada joylashishida.

## Asosiy g'oya

### Massiv xotirada: ketma-ket joy

Massiv (array) - bir xil o'lchamli elementlarni xotirada ketma-ket joylashtirish. Birinchi element `base` manzilda, har element `size` bayt bo'lsa, i-element `base + i * size` manzilda turadi. Bu bitta ko'paytirish va qo'shish: i qancha katta bo'lmasin, vaqt bir xil, ya'ni indeks bo'yicha kirish O(1). Ketma-ket joylashuv yana bir foyda beradi: bir elementdan keyingisiga o'tish xotirada qo'shni katakka o'tish, protsessor cache'i uchun qulay (6-dars).

Narxi ham shu joylashuvdan kelib chiqadi. O'rtaga element qo'yish uchun joy ochish kerak: undan keyingi hamma element bir katak suriladi. Bu O(n). O'chirishda ham teshik qoladi va keyingi elementlar chapga suriladi. Faqat oxirida o'zgartirish arzon: suriladigan narsa yo'q.

| Amal | Narx | Sababi |
| --- | --- | --- |
| `arr[i]` o'qish yoki yozish | O(1) | manzil formulasi |
| oxiriga qo'shish, oxiridan olish | O(1) amortizatsiyalangan | surish yo'q |
| boshiga/o'rtaga qo'shish, o'chirish | O(n) | keyingi elementlar suriladi |
| qiymat bo'yicha qidirish | O(n) | har katakni ko'rish kerak |

Tech Interview Handbook ham aynan shu jadvalni beradi va "o'rtadagi qo'shish va o'chirish sekin, oxirida esa yo'q" deb ta'kidlaydi. `shift` va `unshift` ham shu guruhda: spetsifikatsiyadagi algoritm har elementni bir katak suradi. Ayrim dvigatellar bu holatni maxsus optimallashtirishi mumkin, lekin intervyuda va murakkablikni hisoblashda ularni O(n) deb hisoblang: bu kafolatlangan narx.

### Qat'iy uzunlikdan dinamik massivgacha

Past darajali tillarda massivning uzunligi yaratilganda qat'iy. Elementlar soni noma'lum bo'lsa, trik oddiy: **dinamik massiv** ikkita sonni saqlaydi: `size` (nechta element bor) va `capacity` (xotirada nechta joy ajratilgan). `push` da `size < capacity` bo'lsa element keyingi bo'sh katakka yoziladi. To'lgan bo'lsa, kattaroq blok ajratamiz, eski elementlarni unga ko'chiramiz va keyin yozamiz.

Savol: yangi sig'im qancha bo'lsin? Ikkita sodda siyosatni yozib sanab ko'ramiz.

```ts run
type Growth = "plus1" | "double";

class DynArray {
  size = 0;
  capacity = 1;
  copies = 0;
  private data: number[] = new Array<number>(1);

  constructor(private growth: Growth) {}

  push(value: number): void {
    if (this.size === this.capacity) {
      const newCapacity = this.growth === "double" ? this.capacity * 2 : this.capacity + 1;
      const bigger = new Array<number>(newCapacity);
      for (let i = 0; i < this.size; i++) {
        bigger[i] = this.data[i];
        this.copies++;
      }
      this.data = bigger;
      this.capacity = newCapacity;
    }
    this.data[this.size++] = value;
  }

  get(index: number): number {
    if (index < 0 || index >= this.size) throw new RangeError("indeks chegaradan tashqarida");
    return this.data[index];
  }
}

const trace = new DynArray("double");
for (let i = 1; i <= 9; i++) {
  trace.push(i * 10);
  console.log(`push ${i}: size=${trace.size} capacity=${trace.capacity} copies=${trace.copies}`);
}

for (const n of [1000, 2000, 4000]) {
  const slow = new DynArray("plus1");
  const fast = new DynArray("double");
  for (let i = 0; i < n; i++) {
    slow.push(i);
    fast.push(i);
  }
  console.log(`n=${n} plus1=${slow.copies} double=${fast.copies}`);
}

const big = new DynArray("double");
for (let i = 0; i < 100000; i++) big.push(i);
console.log(`n=100000 double=${big.copies} capacity=${big.capacity}`);
```

```text
push 1: size=1 capacity=1 copies=0
push 2: size=2 capacity=2 copies=1
push 3: size=3 capacity=4 copies=3
push 4: size=4 capacity=4 copies=3
push 5: size=5 capacity=8 copies=7
push 6: size=6 capacity=8 copies=7
push 7: size=7 capacity=8 copies=7
push 8: size=8 capacity=8 copies=7
push 9: size=9 capacity=16 copies=15
n=1000 plus1=499500 double=1023
n=2000 plus1=1999000 double=2047
n=4000 plus1=7998000 double=4095
n=100000 double=131071 capacity=131072
```

Trace jadvali kuzatishni ko'rsatadi. Sig'im faqat 1, 2, 4, 8 da to'lib, kengayadi: 2-pushda 1 ta, 3-pushda 2 ta, 5-pushda 4 ta, 9-pushda 8 ta element ko'chdi. Qolgan pushlar ko'chirishsiz. "+1" siyosatida esa har push to'liq ko'chiradi va jami n(n-1)/2 (499 500, to'rt baravar o'sish). Ikki baravar oshirsak n = 1000 uchun 1023, n = 4000 uchun 4095: ko'chirishlar soni n dan kam.

### Nega ikki baravar ishlaydi

Kengayishlar sig'im 1, 2, 4, ..., 2^m bo'lganda bo'ladi va har safar shuncha element ko'chiriladi. Jami ko'chirish: 1 + 2 + 4 + ... + 2^m = 2^(m+1) - 1. Oxirgi kengayish 2^m < n bo'lganda sodir bo'lgani uchun 2^(m+1) <= 2n va jami ko'chirishlar 2n dan kam. Demak n ta push ning umumiy narxi n (yozishlar) + 2n (ko'chirishlar) = O(n), bitta push uchun o'rtacha O(1). Bu amortizatsiyalangan tahlil: alohida push ba'zan O(n) (kengayish paytida), lekin ketma-ketlikning o'rtachasi O(1). Isbotning to'liq ko'rinishi 5-darsda; CLRS dinamik jadvallar bo'limida shu g'oyani potensial usul bilan isbotlaydi. Ikki baravar o'rniga 1.5 yoki 3 ham ishlaydi: muhimi o'sishning **ko'paytiruvchi** (geometrik) bo'lishi, qo'shiluvchi (+c) emas. Nega +c yetmaydi: har c ta pushda butun massiv ko'chadi, demak n/c marta n ta element: yana kvadratik.

Bunda xotira narxi bor: massiv to'la bo'lmasligi mumkin, sig'imning yarmigacha bo'sh joy qolishi mumkin. Tezlik uchun ortiqcha xotira bilan to'laymiz.

## Chuqurroq: JavaScript Array va V8 ichida

JavaScript'da `Array` ko'rinishda dinamik massiv: uzunlikni aytmaysiz, `push` bilan o'sadi. Lekin spetsifikatsiya tomondan u maxsus obyekt: indekslar aslida xossa nomlari. Dvigatel tezlik uchun ularni ketma-ket xotirada saqlashga harakat qiladi. V8 dvigateli buni **elements kind** bilan boshqaradi: Mathias Bynens maqolasiga ko'ra V8 har massivga ichidagi elementlar turini belgilaydi va amallarni shu tur uchun optimallashtiradi.

### Elements kinds

Uchta asosiy tur bor: kichik butun sonlar (Smi) uchun `PACKED_SMI_ELEMENTS`, kasr yoki Smi'ga sig'maydigan sonlar uchun `PACKED_DOUBLE_ELEMENTS`, qolgan hamma narsa (satr, obyekt) uchun `PACKED_ELEMENTS`. `[1, 2, 3]` ga `4.5` push qilinsa, tur double'ga o'tadi, keyin satr qo'shilsa umumiy turga. O'tish faqat **bir yo'nalishda**: aniqdan umumiyga. Bir marta double bo'lgan massiv, kasr qiymat butunga almashtirilsa ham, Smi'ga qaytmaydi. `-0`, `NaN`, `Infinity` ham double sanaladi: Smi massivga bitta `NaN` qo'shish uni double qiladi.

Har tur yana ikki variantda: `PACKED` (teshiksiz) va `HOLEY` (teshiklari bor). Teshik hosil bo'lgan massiv holey bo'ladi va to'ldirilganda ham shunday qoladi. Maqola sababini tushuntiradi: packed massivda amallarni agressiv optimallashtirish mumkin, holey massivda esa qo'shimcha tekshiruvlar va prototip zanjirida qidiruv kerak. Amaliy xulosa: massivni teshiksiz, bir turdagi qiymatlar bilan to'ldiring. Bu mikrooptimallash emas, qoida: 100 000 elementli massivda tur o'tishi bir marta bo'ladi, lekin keyingi har amal sekinroq turda ishlashi mumkin.

Aniq tur nomini JavaScript'dan o'qib bo'lmaydi, shuning uchun bu bo'limdagi tezlik haqidagi gaplar V8 maqolasiga tayanadi, o'zimiz o'lchagan raqam emas. Boshqa dvigatellar (SpiderMonkey, JavaScriptCore) o'z yo'llari bilan optimallashtiradi.

### Teshiklar (sparse massivlar)

Uzunlikni indeks yozish orqali oshirsak, oraliq kataklar **mavjud emas**, ular `undefined` qiymatli element ham emas. MDN buni "bo'sh katak" (empty slot) deydi. Quyidagi kod farqni ko'rsatadi.

```ts run
const a: (number | undefined)[] = [10, 20, 30];
a[6] = 70; // 3, 4, 5 indekslar bo'sh katak bo'lib qoldi
console.log(a.length, Object.keys(a).length);

let visited = 0;
a.forEach(() => visited++);
console.log(visited, 4 in a, String(a[4]));
console.log(a.includes(undefined), a.indexOf(undefined));

const shared = new Array(3).fill([]);
shared[0].push(1);
console.log(JSON.stringify(shared));

const separate = Array.from({ length: 3 }, () => [] as number[]);
separate[0].push(1);
console.log(JSON.stringify(separate));
```

```text
7 4
4 false undefined
true -1
[[1],[1],[1]]
[[1],[],[]]
```

`length` 7, lekin haqiqiy elementlar 4 ta. `forEach` bo'sh kataklarni o'tkazib yuboradi (MDN: eski usullar bo'sh kataklarni undefined'dan farqlaydi), `includes` esa ularni `undefined` deb o'qiydi va `true` qaytaradi, `indexOf` esa topa olmaydi. Bunday nomuvofiqlik xatolarga olib keladi: `new Array(n)` n uzunlikdagi **bo'sh kataklar** massivini beradi, uni `map` bilan to'ldirib bo'lmaydi, chunki `map` bo'sh kataklarni chaqirmaydi. To'g'ri yo'llar: `new Array(n).fill(0)` (qiymatlar primitiv bo'lsa) yoki `Array.from({ length: n }, (_, i) => ...)`.

Oxirgi ikki qator ikkinchi tuzoqni ko'rsatadi. `fill` argumentni **bir marta** hisoblaydi va hamma katakka yozadi: obyekt yoki massiv bo'lsa, uch katak bitta obyektga havola bo'ladi. Grid yoki "ro'yxatlar ro'yxati" yaratishda doim `Array.from` ni callback bilan ishlating (55-darsdagi grid masalalarida shu xato eng ko'p uchraydi).

### Chegaradan tashqari o'qish

JavaScript'da `arr[arr.length]` xato bermaydi, `undefined` qaytaradi. `i <= arr.length` yozilgan sikl oxirgi qadamda `undefined` bilan hisoblaydi (yig'indi `NaN`). V8 maqolasi shu naqshni tahlil qiladi: chegaradan tashqari o'qish prototip zanjirini qidirishga olib keladi va taqqoslash ham maxsus holatlarni ishlashi kerak; ular misolida to'g'ri shart 6 baravar tezlikni bergan (10 000 elementli massivlarda o'lchangan, V8 muallifi tomonidan). Bu yerda raqam ham maqoladan, bizniki emas.

### Boshqa variantlar

Faqat sonlar uchun `Int32Array`, `Float64Array` kabi typed array'lar bor: uzunligi qat'iy, turi bitta, boshlang'ich qiymati 0. Ular `push` qilmaydi, lekin teshik ham, tur o'tishi ham yo'q. Katta sonli ma'lumotlarda (piksellar, tezkor DP jadvallari) ular tabiiy tanlov. Oddiy intervyu masalalarida esa oddiy `Array` yetarli.

## Misol: aylantirishni joyida bajarish

`rotateLeft(arr, k)`: massivni k qadam chapga siljitish (birinchi k element oxiriga o'tadi). Sodda yechim: `k` marta `arr.push(arr.shift())`, narxi O(n * k). Yoki yangi massiv: `arr.slice(k).concat(arr.slice(0, k))`, O(n) vaqt, lekin O(n) qo'shimcha xotira. Joyida va O(n) uchun kuzatish: aylantirish uch marta teskari qilish (reverse) bilan bajariladi. [1, 2, 3, 4, 5, 6, 7] ni k = 3 chapga aylantirish uchun: avval birinchi 3 ta elementni teskari qilamiz, keyin qolgan 4 tani, keyin hamma massivni.

| Qadam | Massiv |
| --- | --- |
| boshlang'ich | 1 2 3 4 5 6 7 |
| [0..2] teskari | 3 2 1 4 5 6 7 |
| [3..6] teskari | 3 2 1 7 6 5 4 |
| hammasi teskari | 4 5 6 7 1 2 3 |

Nega ishlaydi: massivni ikki qism deb ko'ramiz, A (birinchi k) va B (qolgan). Maqsad A B dan B A ni olish. Oldin har qismni alohida teskari qilamiz (A^r B^r), keyin butun yozuvni teskari qilamiz: (A^r B^r)^r = B A, chunki konkatenatsiyani teskari qilish qismlarning o'rnini almashtiradi va har qism ichida tartib asl holatiga qaytadi. Har element ko'pi bilan ikki marta tegiladi: O(n) vaqt, O(1) xotira.

```ts run
function reverseRange(arr: number[], left: number, right: number): void {
  while (left < right) {
    const tmp = arr[left];
    arr[left] = arr[right];
    arr[right] = tmp;
    left++;
    right--;
  }
}

function rotateLeft(arr: number[], k: number): number[] {
  const n = arr.length;
  if (n === 0) return arr;
  const shift = k % n;
  reverseRange(arr, 0, shift - 1);
  reverseRange(arr, shift, n - 1);
  reverseRange(arr, 0, n - 1);
  return arr;
}

console.log(JSON.stringify(rotateLeft([1, 2, 3, 4, 5, 6, 7], 3)));
console.log(JSON.stringify(rotateLeft([1, 2, 3], 4)));
console.log(JSON.stringify(rotateLeft([], 2)));
```

```text
[4,5,6,7,1,2,3]
[2,3,1]
[]
```

Ikkinchi qator: k = 4 uzunlik 3 dan katta, 4 mod 3 = 1, natija bitta qadam chapga. Uchinchi qatorda bo'sh massiv: `k % 0` NaN beradi, shuning uchun `n === 0` tekshiruvi kerak.

### Mashq: o'ngga aylantirish

Endi teskari yo'nalish. `rotateRight(arr, k)`: oxirgi k element boshga o'tadi. Uch teskari qilish tartibini o'zingiz topasiz: avval qaysi qismlarni teskari qilish kerakligini [1, 2, 3, 4, 5] va k = 2 da qo'lda tekshiring.

```ts run
function rotateRight(arr: number[], k: number): number[] {
  // Hozir hech narsa qilmaydi
  return arr;
}

console.log(JSON.stringify(rotateRight([1, 2, 3, 4, 5], 2)));
```

```ts test
check("oddiy holat: k = 2", () => JSON.stringify(rotateRight([1, 2, 3, 4, 5], 2)) === "[4,5,1,2,3]");
check("k = 0: o'zgarmaydi", () => JSON.stringify(rotateRight([1, 2, 3], 0)) === "[1,2,3]");
check("k uzunlikka teng: o'zgarmaydi", () => JSON.stringify(rotateRight([1, 2, 3], 3)) === "[1,2,3]");
check("k uzunlikdan katta: 7 mod 3", () => JSON.stringify(rotateRight([1, 2, 3], 7)) === "[3,1,2]");
check("bo'sh massiv", () => JSON.stringify(rotateRight([], 5)) === "[]");
check("bitta element", () => JSON.stringify(rotateRight([9], 1000000000)) === "[9]");
check("joyida: o'sha massiv qaytadi", () => {
  const arr = [1, 2, 3, 4];
  return rotateRight(arr, 1) === arr && arr[0] === 4;
});
check("n = 100000, k = 33333: tez va to'g'ri", () => {
  const n = 100000;
  const arr: number[] = [];
  for (let i = 0; i < n; i++) arr.push(i);
  rotateRight(arr, 33333);
  return arr[0] === n - 33333 && arr[33333] === 0 && arr[n - 1] === n - 33334;
});
```

## Qachon qo'llamaslik kerak

Massiv hamma joyda yaxshi emas.

- **Boshiga yoki o'rtaga tez-tez qo'shish va o'chirish.** Har amal O(n). Navbat uchun `shift` ni qayta-qayta chaqirish o'rniga ikki ko'rsatkichli navbat yoki deque (19-dars) ishlating. Ketma-ket joylashuv hajmi katta bo'lmaganda (yuzlab elementgacha) baribir yaxshi: oddiy massiv yodlanishi oson va tez.
- **Qiymat bo'yicha ko'p qidirish.** `includes` va `indexOf` O(n). Qidiruv ko'p bo'lsa, `Set` yoki `Map` (14-15 darslar) yoki saralangan massivda binary search (28-dars).
- **Faqat tezkor boshi va oxiri kerak bo'lsa.** Deque yoki circular buffer massivdan ko'ra to'g'riroq.
- **Sparse ma'lumot.** Indekslar katta va tasodifiy bo'lsa (masalan, foydalanuvchi ID'lari), `a[1000000] = x` massivni teshiklar bilan to'ldiradi: Map yoki obyekt tabiiyroq.
- **Dinamik o'sish narxi.** Real vaqt tizimlarida bitta push ba'zan O(n) bo'ladi. Elementlar soni oldindan ma'lum bo'lsa, massivni oldindan to'g'ri o'lchamda yarating (typed array yoki `Array.from({ length: n })`).

## Intervyuda

Massiv masalalari intervyuda eng ko'p uchraydigan guruh. Tanib olish belgilari: kirish massiv, "joyida", "qo'shimcha xotirasiz" so'zlari, indekslar bilan ishlash. Tech Interview Handbook massiv bo'yicha uchta narsani eslatadi: bo'sh va bitta elementli holatlar, takrorlanuvchi qiymatlar, chegaradan chiqish. Yana: `slice` va `concat` O(n) ekanini unutmang va imkon bo'lsa, boshlang'ich va tugash indekslari bilan ishlang.

Tez-tez uchraydigan masalalar nomlari: "Rotate Array" (shu darsdagi uch teskari qilish), "Move Zeroes", "Merge Sorted Array", "Product of Array Except Self", "Best Time to Buy and Sell Stock". Ko'p xatolar: k ni uzunlikka moslamaslik (`k % n`), bo'sh massivda `% 0`, `new Array(n).fill([])` aliasing, `i <= arr.length` sikli, `shift()` ni siklda O(1) deb o'ylash.

Intervyuerga ayting: "massiv ketma-ket xotirada, indeks bo'yicha O(1); o'rtadagi qo'shish O(n); dinamik massiv sig'imni ikki baravar oshirib push'ni amortizatsiyalangan O(1) qiladi". Bu uch gap asosiy bilimni ko'rsatadi.

## Xulosa

- Massiv elementlarni ketma-ket xotirada saqlaydi: manzil base + i * size, shuning uchun indeks bo'yicha kirish O(1), o'rtaga qo'shish va o'chirish esa O(n) (keyingi elementlar suriladi).
- Dinamik massiv size va capacity saqlaydi; to'lganda sig'imni ko'paytiruvchi (x2) oshirsak, jami ko'chirishlar 2n dan kam va push amortizatsiyalangan O(1). Qo'shiluvchi (+1) o'sish kvadratik ko'chirish beradi: n = 1000 da 499 500 ga qarshi 1023.
- V8 har massivga elements kind belgilaydi (Smi, double, umumiy; packed yoki holey). O'tish faqat umumiyroq tomonga: massivni teshiksiz va bir turdagi qiymatlar bilan to'ldiring.
- `new Array(n)` bo'sh kataklar yaratadi: `forEach` va `map` ularni o'tkazib yuboradi, `includes` esa undefined deb o'qiydi. `fill([])` bitta obyektga ko'p havola beradi, `Array.from({ length }, () => [])` esa ajratilgan obyektlar beradi.
- Chegaradan tashqari o'qish xato bermaydi, undefined qaytaradi va sekin yo'lga olib boradi: sikl sharti `i < arr.length`.
- Joyida aylantirish uch teskari qilish bilan O(n) vaqt va O(1) xotirada bajariladi; k ni `k % n` ga keltirish va bo'sh massivni alohida tekshirish shart.
