---
n: 4
slug: rekurrent-master
title: "Rekursiya murakkabligi: rekurrent tenglamalar va Master teorema"
summary: "Rekursiv algoritm vaqtini T(n) = a T(n/b) + f(n) ko'rinishidagi rekurrent tenglama bilan yozish va uch usulda yechish: rekursiya daraxti, substitution (taxmin va induksiya) va Master teorema. Binary search, merge sort, Hanoi minorasi va Fibonacci misollari, Master teoremasi qo'llanmaydigan holatlar."
duration: 55
sources:
  - id: clrs
    note: "4-bob (Divide-and-Conquer): rekurrentlarni yechishning substitution, recursion-tree va master usullari; Master teoremasining uch holati va regulyarlik sharti"
  - id: erickson
    note: "Rekursiya bobi: Hanoi minorasi va merge sort rekurrentlari, recursion tree usuli"
  - id: mit-6006
    note: "Divide and conquer algoritmlarini rekurrent tenglama va rekursiya daraxti bilan tahlil qilish"
quiz:
  - q: "T(n) = 4T(n/2) + n rekurrenti uchun Master teoremasi bo'yicha natija qanday?"
    options:
      - "Theta(n log n): masala ikkiga bo'linadi va har darajada ish n"
      - "Theta(n): f(n) = n rekursiyadan tashqaridagi ish hukmron"
      - "Theta(n^2): barg ishi n^2, f(n) = n undan polinomial kichik"
      - "Theta(n^2 log n): barg ishi n^2 va daraxtda log n ta daraja bor"
    answer: 2
    explain: "a = 4, b = 2, shuning uchun n^(log_b a) = n^2. f(n) = n = O(n^(2 - 1)), ya'ni f barg ishidan polinomial kichik: 1-holat, T(n) = Theta(n^2). Daraxtda har keyingi satr ishi ikki baravar ko'payadi (n, 2n, 4n, ...), shuning uchun eng pastki satr (barglar) hukmron. n^2 log n faqat f(n) = n^2 bo'lganda chiqardi, n log n esa a = 2 bo'lganda."
  - q: "T(n) = 2T(n/2) + n^2 rekurrentining yechimi?"
    options:
      - "Theta(n^2): f(n) = n^2 barg ishidan polinomial katta (3-holat)"
      - "Theta(n^2 log n): har darajada n^2 ish va log n daraja bor"
      - "Theta(n log n): masala ikkiga bo'linib, ikki marta chaqiriladi"
      - "Theta(n^3): n^2 ish n ta barg soniga ko'paytiriladi"
    answer: 0
    explain: "n^(log2 2) = n va f(n) = n^2 = Omega(n^(1 + 1)). Regulyarlik: 2 * (n/2)^2 = n^2 / 2 <= (1/2) * n^2, c = 1/2 < 1. Demak ildiz ishi hukmron: T(n) = Theta(n^2). Daraxtda satr ishlari n^2, n^2/2, n^2/4, ...: geometrik kamayuvchi qator, yig'indisi 2n^2 dan oshmaydi."
  - q: "T(n) = T(n-1) + n rekurrenti uchun nima to'g'ri?"
    options:
      - "Master teoremasi bilan Theta(n log n): a = 1, har qadamda n ta ish"
      - "Theta(n): har qadamda hajm bittaga kamayadi, demak n ta qadam bor"
      - "Theta(2^n): rekursiya har qadamda chaqiruvlar sonini ikkilantiradi"
      - "Master teoremasi qo'llanmaydi; ochib chiqsak n(n+1)/2 = Theta(n^2)"
    answer: 3
    explain: "Master teoremasi T(n) = aT(n/b) + f(n) shakli uchun, bu yerda muammo n/b ga emas, n - 1 ga kamayadi. Rekurrentni ketma-ket ochish yig'indi beradi: n + (n-1) + ... + 1 = n(n+1)/2. Chiziqli deyish har qadamdagi n ishini unutadi, eksponensial esa bitta chaqiruvdan bitta chaqiruv chiqishini hisobga olmaydi."
  - q: "Naive fib(n) chaqiruvlar soni n = 30 da 2 692 537, n = 40 da 331 160 281 bo'ldi (nisbat 123). Nega?"
    options:
      - "Chaqiruvlar soni n^2 kabi o'sadi, nisbat esa 40^2 / 30^2 bo'ladi"
      - "Har n da chaqiruvlar soni ikkilanadi, nisbat esa 2^10 = 1024 bo'ladi"
      - "Har n da chaqiruvlar phi = 1.618 ga ko'payadi: phi^10 = 123"
      - "Chaqiruvlarning ko'pi keshdan olinadi, shuning uchun o'sish sekinlashadi"
    answer: 2
    explain: "C(n) = C(n-1) + C(n-2) + 1: Fibonacci qoidasi, yechimi phi^n ga mutanosib. 10 qadamda phi^10 = 122.99, ya'ni 123 ga yaqin. Ikki baravar o'sish 1024 beradi, kvadratik o'sish 1.78. Oddiy rekursiyada kesh yo'q (memoization 66-darsda), shuning uchun o'sish sekinlashmaydi."
  - q: "Talaba T(n) = 2T(n/2) + n uchun T(n) <= cn deb faraz qildi: T(n) <= 2c(n/2) + n = (c + 1)n = O(n), demak T(n) = O(n). Xato qayerda?"
    options:
      - "Xato yo'q: (c + 1)n ham O(n), demak yechim chindan ham chiziqli"
      - "Faqat asos holat T(1) tekshirilmagan, induksiya qadamining o'zi to'g'ri"
      - "n/2 butun son bo'lmasligi mumkin, shuning uchun isbot yaroqsiz bo'ladi"
      - "Aynan T(n) <= cn chiqishi kerak edi, (c + 1)n > cn: induksiya yopilmadi"
    answer: 3
    explain: "Induksiyada isbotlanayotgan tengsizlikning aniq o'zi (T(n) <= cn) kelib chiqishi shart. (c + 1)n ni O(n) deb 'yutish' mumkin emas: har qadamda yana +n qo'shiladi va u yig'ilib ketadi. Haqiqiy javob Theta(n log n), ya'ni T(n) <= cn log n shaklidagi taxmin yopiladi. Butun bo'lmaslik masalasi asimptotikaga ta'sir qilmaydi."
  - q: "T(n) = 2T(n/2) + n log n rekurrenti uchun Master teoremasi (CLRS 4-nashr shakli) nimani beradi?"
    options:
      - "Theta(n log n): f(n) shu tartibda"
      - "Theta(n log^2 n): 2-holat, k = 1"
      - "Theta(n^2), 3-holat"
      - "Theta(n), 1-holat"
    answer: 1
    explain: "n^(log2 2) = n va f(n) = n log n = Theta(n^(log_b a) log^1 n): 2-holat, k = 1, javob Theta(n log^(k+1) n) = Theta(n log^2 n). 3-holat bo'lmaydi: n log n n^(1 + eps) dan polinomial katta emas. 1-holat ham emas: f(n) n dan katta. Daraxtda har satr n log n ishi atrofida, satrlar soni log n."
task:
  title: "Master teoremasi holatini aniqlang"
  prompt: |
    T(n) = a T(n/b) + Theta(n^d) ko'rinishidagi rekurrent berilgan (a >= 1, b >= 2, d >= 0 butun sonlar). Barg ishi n^(log_b a) bilan ildiz ishi n^d ni solishtirib, qaysi qism hukmron ekanini qaytaring:

    - `"leaves"`: barglar hukmron (1-holat), T(n) = Theta(n^(log_b a))
    - `"balanced"`: har satr teng (2-holat), T(n) = Theta(n^d log n)
    - `"root"`: ildiz hukmron (3-holat), T(n) = Theta(n^d)

    Kasr va logarifm hisoblamang: n^(log_b a) bilan n^d ni solishtirish a bilan b^d ni solishtirishga teng. `masterCase(a, b, d)` funksiyasini yozing.

    Misollar:
    - binary search: T(n) = T(n/2) + 1 -> `masterCase(1, 2, 0)` = `"balanced"`
    - merge sort: T(n) = 2T(n/2) + n -> `masterCase(2, 2, 1)` = `"balanced"`
    - Strassen: T(n) = 7T(n/2) + n^2 -> `masterCase(7, 2, 2)` = `"leaves"`
    - T(n) = 2T(n/2) + n^2 -> `masterCase(2, 2, 2)` = `"root"`
  lang: ts
  starter: |
    function masterCase(a: number, b: number, d: number): "leaves" | "balanced" | "root" {
      // Hozir har doim "balanced" qaytaradi
      return "balanced";
    }

    console.log(masterCase(2, 2, 1));
  solution: |
    function masterCase(a: number, b: number, d: number): "leaves" | "balanced" | "root" {
      const rootGrowth = b ** d;
      if (a > rootGrowth) return "leaves";
      if (a === rootGrowth) return "balanced";
      return "root";
    }

    console.log(masterCase(2, 2, 1));
  solutionNotes: |
    - Daraxtda har satrda tugunlar soni b marta emas, a marta ko'payadi, har bir tugunning ishi esa (n/b^k)^d. Satr ishi n^d * (a / b^d)^k. Nisbat a / b^d > 1 bo'lsa satr ishlari o'sadi (barglar hukmron), = 1 bo'lsa teng, < 1 bo'lsa kamayadi (ildiz hukmron).
    - n^(log_b a) > n^d tengsizlik a > b^d ga teng, shuning uchun logarifm kerak emas, faqat butun sonlarni solishtirish yetadi.
    - d butun va f(n) = n^d bo'lgani uchun 3-holatning regulyarlik sharti avtomatik bajariladi: a * (n/b)^d = (a / b^d) n^d, nisbat 1 dan kichik.
    - Murakkablik: O(log d) ko'paytirish (yoki O(1) `**` bilan). Katta d da b ** d suzuvchi nuqtali bo'ladi; testlarda d <= 40 va b = 2 aniq ifodalanadi.
    - Chegara: f(n) polinom bo'lmasa (masalan n log n) bu funksiya qo'llanmaydi, 2-holatning k >= 1 varianti kerak.
  checklist:
    - "a = b^d bo'lganda 'balanced' qaytadi (binary search, merge sort)"
    - "a > b^d bo'lganda 'leaves' qaytadi (Strassen, T(n) = 8T(n/2) + n^2)"
    - "a < b^d bo'lganda 'root' qaytadi"
    - "d = 0 chegara holati to'g'ri ishlanadi"
    - "Logarifm yoki suzuvchi nuqtali bo'lishdan foydalanilmaydi"
---

## Muammo

Sikllarni sanash oson: ichma-ich yoki ketma-ket tuzilma qadamlarni beradi. Rekursiyada sikl yo'q, funksiya o'zini chaqiradi va qadamlarni sanash uchun avval "o'zini necha marta va qanday hajm bilan chaqiradi" degan savolga javob kerak. Quyidagi uch rekursiyada chaqiruvlar sonini ko'ramiz.

```ts run
function sumRec(n: number): { value: number; calls: number } {
  if (n === 0) return { value: 0, calls: 1 };
  const rest = sumRec(n - 1);
  return { value: rest.value + n, calls: rest.calls + 1 };
}

// Saralangan massivda rekursiv binary search: chaqiruvlar sonini qaytaradi
function binarySearchCalls(arr: number[], target: number, lo: number, hi: number): number {
  if (lo > hi) return 1;
  const mid = Math.floor((lo + hi) / 2);
  if (arr[mid] === target) return 1;
  if (arr[mid] < target) return 1 + binarySearchCalls(arr, target, mid + 1, hi);
  return 1 + binarySearchCalls(arr, target, lo, mid - 1);
}

function fibCalls(n: number): number {
  if (n < 2) return 1;
  return 1 + fibCalls(n - 1) + fibCalls(n - 2);
}

for (const n of [10, 100, 1000]) console.log(`sumRec(${n}) calls=${sumRec(n).calls}`);
for (const k of [4, 10, 16, 20]) {
  const n = 2 ** k - 1;
  const arr: number[] = [];
  for (let i = 0; i < n; i++) arr.push(i * 2);
  // 1 toq son: massivda yo'q, eng uzun yo'l
  console.log(`binary n=${n} eng yomon chaqiruvlar=${binarySearchCalls(arr, 1, 0, n - 1)}`);
}
for (const n of [10, 20, 25]) console.log(`fib(${n}) calls=${fibCalls(n)}`);
```

```text
sumRec(10) calls=11
sumRec(100) calls=101
sumRec(1000) calls=1001
binary n=15 eng yomon chaqiruvlar=5
binary n=1023 eng yomon chaqiruvlar=11
binary n=65535 eng yomon chaqiruvlar=17
binary n=1048575 eng yomon chaqiruvlar=21
fib(10) calls=177
fib(20) calls=21891
fib(25) calls=242785
```

Uch xil o'sish. `sumRec` n + 1 chaqiruv: chiziqli. Binary search millionlab element uchun 21 chaqiruv: logarifmik. `fib` esa n 10 dan 20 ga oshganda 177 dan 21 891 ga sakradi: n = 40 da bu 331 160 281 chaqiruv bo'ladi. Uchala funksiyada ham sikl yo'q, shuning uchun 3-darsdagi qoidalar bu yerda yetmaydi. Bizga rekursiv funksiyaning ish vaqtini o'zi orqali ifodalaydigan vosita kerak.

## Asosiy g'oya

### Rekurrent tenglama

Rekursiv funksiyaning vaqtini T(n) deb belgilaymiz va uni o'zi orqali yozamiz. Kodni o'qib uch narsani topamiz: nechta rekursiv chaqiruv (a), har birining kirish hajmi (n/b yoki n - 1), va rekursiyadan tashqari ish f(n) (bo'lish va birlashtirish). Asos holat T(1) = O(1).

- `sumRec`: T(n) = T(n - 1) + 1.
- Binary search: T(n) = T(n/2) + 1 (bitta chaqiruv, hajm yarmiga kamayadi).
- Merge sort: T(n) = 2T(n/2) + n (ikki yarim, keyin n elementni birlashtirish; 23-dars).
- Hanoi minorasi: T(n) = 2T(n - 1) + 1 (n - 1 diskni ko'chirish, bittasini ko'chirish, yana n - 1).
- Naive Fibonacci: T(n) = T(n - 1) + T(n - 2) + 1.

Tenglamani yozish yarim ish. Uni yechish uchun uch usul bor.

### Usul 1: rekursiya daraxti

Har chaqiruv daraxtning tuguni, uning o'z ishi tugunga yoziladi. Satrlar bo'yicha ishni qo'shamiz, keyin satrlar yig'indisini hisoblaymiz. T(n) = 2T(n/2) + n va n = 8 uchun (T(1) = 1):

| Satr | Tugunlar soni | Har birining hajmi | Har birining ishi | Satr ishi |
|---|---|---|---|---|
| 0 | 1 | 8 | 8 | 8 |
| 1 | 2 | 4 | 4 | 8 |
| 2 | 4 | 2 | 2 | 8 |
| 3 (barglar) | 8 | 1 | 1 | 8 |

Satr k da 2^k tugun, har birining hajmi n/2^k, shuning uchun satr ishi doim n. Satrlar soni log2 n + 1 (hajm 1 ga tushguncha). Jami n(log2 n + 1) = n log2 n + n. n = 8 da 8 * 3 + 8 = 32.

### Usul 2: substitution (taxmin va induksiya)

Yechimni taxmin qilamiz (daraxtdan), keyin induksiya bilan isbotlaymiz. Taxmin: n = 2^k da T(n) = n log2 n + n. Asos: T(1) = 0 + 1 = 1. Qadam: T(n/2) = (n/2)(log2 n - 1) + n/2 faraz qilinsa,

T(n) = 2T(n/2) + n = n(log2 n - 1) + n + n = n log2 n + n.

Taxmin tasdiqlandi. Bu aniq tenglik, shuning uchun T(n) = Theta(n log n). Quyidagi Misol bo'limida raqamlar bilan tekshiramiz.

### Usul 3: Master teoremasi

T(n) = a T(n/b) + f(n), a >= 1, b > 1 uchun daraxt umumiy ko'rinishga ega: satr k da a^k tugun, har birining hajmi n/b^k. Barglar soni a^(log_b n) = n^(log_b a). Uchta narsa taqqoslanadi: ildizdagi ish f(n) va barglardagi ish n^(log_b a). Kim kattaroq bo'lsa, o'sha hukmron. CLRS (4-nashr) buni uch holat bilan yozadi:

1. f(n) = O(n^(log_b a - eps)), qandaydir eps > 0 uchun: barglar hukmron, T(n) = Theta(n^(log_b a)).
2. f(n) = Theta(n^(log_b a) log^k n), k >= 0: satrlar teng, T(n) = Theta(n^(log_b a) log^(k+1) n).
3. f(n) = Omega(n^(log_b a + eps)) va regulyarlik sharti a f(n/b) <= c f(n) (c < 1): ildiz hukmron, T(n) = Theta(f(n)).

Namunalar:

| Rekurrent | a, b | n^(log_b a) | f(n) | Holat | Yechim |
|---|---|---|---|---|---|
| T(n/2) + 1 (binary search) | 1, 2 | 1 | 1 | 2, k = 0 | Theta(log n) |
| 2T(n/2) + n (merge sort) | 2, 2 | n | n | 2, k = 0 | Theta(n log n) |
| 8T(n/2) + n^2 (bloklarga bo'lingan matritsa ko'paytirish) | 8, 2 | n^3 | n^2 | 1 | Theta(n^3) |
| 7T(n/2) + n^2 (Strassen) | 7, 2 | n^(log2 7) | n^2 | 1 | Theta(n^2.81) |
| 2T(n/2) + n^2 | 2, 2 | n | n^2 | 3 | Theta(n^2) |
| T(n/2) + n | 1, 2 | 1 | n | 3 | Theta(n) |
| 2T(n/2) + n log n | 2, 2 | n | n log n | 2, k = 1 | Theta(n log^2 n) |

Oxirgi ikkinchi qator quickselect'ning o'rtacha holati g'oyasiga o'xshaydi (27-dars): har qadamda hajm yarmiga tushadi, lekin bo'lish n ish oladi, shuning uchun jami chiziqli.

## Chuqurroq: Master teoremasi qo'llanmaydigan joylar

### Ayirish shaklidagi rekurrentlar

Hajm n/b ga emas, n - c ga kamaysa Master teoremasi yaroqsiz. Bunda rekurrentni ochib chiqamiz.

- T(n) = T(n-1) + 1: n ta bir. Theta(n).
- T(n) = T(n-1) + n: n + (n-1) + ... + 1 = n(n+1)/2. Theta(n^2).
- T(n) = 2T(n-1) + 1, T(0) = 0 (Hanoi): har satrda chaqiruvlar ikki baravar. Yechim 2^n - 1; induksiya: 2(2^(n-1) - 1) + 1 = 2^n - 1. Theta(2^n).
- T(n) = T(n-1) + T(n-2) + 1 (naive Fibonacci): yechim phi^n bilan mutanosib, phi = (1 + sqrt 5)/2 = 1.618. Quiz'dagi 30 dan 40 ga nisbat 123 = phi^10.

Shuning uchun Fibonacci rekursiyasi eksponensial: bir xil kichik muammolar son-sanoqsiz marta qayta hisoblanadi. Buni memoization olib tashlaydi (66-dars).

### Teng bo'lmagan bo'linish

T(n) = T(n/3) + T(2n/3) + n. Ikki chaqiruv har xil hajmda, shuning uchun teorema qo'llanmaydi. Daraxtda har satr ishi n dan oshmaydi, eng uzun yo'l (2n/3 tomon) log_{3/2} n satr: jami O(n log n). Yaxshi taxmin qilib substitution bilan isbotlanadi. Bunday umumiy hollar uchun CLRS Akra-Bazzi teoremasini beradi; bu kursda daraxt va substitution yetadi.

### Oraliqdagi f(n)

Teorema f(n) bilan n^(log_b a) polinomial farq qilganda ishlaydi. T(n) = 2T(n/2) + n / log n da f(n) n dan kichik, lekin n^(1 - eps) dan katta: 1-holat ham, 2-holat ham qo'llanmaydi. 2-holatning k >= 0 varianti (log faqat ko'paytuvchi bo'lib kelganda) f(n) = n log n kabi hollarni qamraydi, n / log n ni emas.

### Taxmin va substitution'dagi klassik xato

Quizdagi misol: T(n) <= cn deb faraz qilib, T(n) <= (c + 1)n ni O(n) deb "yutish" xato. Induksiyada isbotlanadigan tengsizlikning aniq shakli chiqishi kerak. To'g'ri taxmin cn log n, bunda T(n) <= cn log n - cn + n <= cn log n (c >= 1 uchun). Aniq tengliklar (yuqoridagi n log n + n) bunday xatoga yo'l qo'ymaydi.

### Butun bo'lmagan hajmlar va asos holat

n/2 butun bo'lmasa kodda floor yoki ceil olinadi. Asimptotika o'zgarmaydi: CLRS teoremaning floor va ceil bilan ham to'g'ri qolishini ko'rsatadi. Misol bo'limida n = 1000 (ikkining darajasi emas) uchun T(n) n log2 n dan 1.1 baravar katta chiqadi. Asos holat T(1) = O(1) ning aniq qiymati ham faqat konstantaga ta'sir qiladi.

### Rekursiya xotirasi

Vaqt bilan bir qatorda call stack chuqurligi ham muhim: binary search O(log n), merge sort O(log n) chuqurlik (qo'shimcha massivdan tashqari), `sumRec` esa O(n) chuqurlik. 32-darsda ko'ramiz, chuqurlik cheklangan.

## Misol: rekurrentni raqam bilan tekshirish

Rekurrentni kodga yozib, yopiq formula bilan solishtiramiz. Asl funksiyalarni ishga tushirmasdan T(n) ni rekurrentning o'zidan hisoblaymiz.

```ts run
// T(n) = T(floor(n/2)) + T(ceil(n/2)) + n, T(1) = 1
function tMerge(n: number): number {
  if (n <= 1) return 1;
  return tMerge(Math.floor(n / 2)) + tMerge(Math.ceil(n / 2)) + n;
}

for (const k of [1, 2, 3, 10, 20]) {
  const n = 2 ** k;
  console.log(`n=${n} T=${tMerge(n)} n*lg(n)+n=${n * k + n}`);
}
for (const n of [1000, 1000000]) {
  console.log(`n=${n} T/(n*log2 n)=${(tMerge(n) / (n * Math.log2(n))).toFixed(3)}`);
}

// Naive fib chaqiruvlari: C(n) = C(n-1) + C(n-2) + 1, rekursiyasiz hisoblanadi
function fibCallsFast(n: number): number {
  let prev = 1;
  let cur = 1;
  for (let i = 2; i <= n; i++) {
    const next = prev + cur + 1;
    prev = cur;
    cur = next;
  }
  return n < 2 ? 1 : cur;
}
for (const n of [10, 20, 30, 40]) console.log(`fib(${n}) calls=${fibCallsFast(n)}`);

// Hanoi: M(n) = 2 M(n-1) + 1
function hanoi(n: number): number {
  return n === 0 ? 0 : 2 * hanoi(n - 1) + 1;
}
for (const n of [10, 20, 30]) console.log(`hanoi(${n})=${hanoi(n)}`);
```

```text
n=2 T=4 n*lg(n)+n=4
n=4 T=12 n*lg(n)+n=12
n=8 T=32 n*lg(n)+n=32
n=1024 T=11264 n*lg(n)+n=11264
n=1048576 T=22020096 n*lg(n)+n=22020096
n=1000 T/(n*log2 n)=1.101
n=1000000 T/(n*log2 n)=1.051
fib(10) calls=177
fib(20) calls=21891
fib(30) calls=2692537
fib(40) calls=331160281
hanoi(10)=1023
hanoi(20)=1048575
hanoi(30)=1073741823
```

Bosqichma-bosqich: `tMerge` rekurrentning o'zi. n = 2^k da natija aniq n log2 n + n ga teng (induksiyada isbotlaganimiz). n = 1000 (ikki darajasi emas) da ham T / (n log2 n) 1.1 atrofida va n o'sganda 1 ga yaqinlashadi (1.051): bu Theta(n log n). `fibCallsFast` chaqiruvlar sonini yig'indi bilan hisoblaydi: n = 40 da 331 160 281 chaqiruv, bu 10 qadamda 123 baravar. Hanoi 2^n - 1: 30 diskda milliarddan oshiq yurish.

### Mashq: Master holati

`masterCase(a, b, d)`: T(n) = aT(n/b) + Theta(n^d) uchun qaysi qism hukmron ekanini qaytaring. Starter har doim `"balanced"` qaytaradi.

```ts run
function masterCase(a: number, b: number, d: number): "leaves" | "balanced" | "root" {
  // Hozir har doim "balanced" qaytaradi
  return "balanced";
}

console.log(masterCase(2, 2, 1));
```

```ts test
check("binary search: T(n/2) + 1", () => masterCase(1, 2, 0) === "balanced");
check("merge sort: 2T(n/2) + n", () => masterCase(2, 2, 1) === "balanced");
check("Strassen: 7T(n/2) + n^2", () => masterCase(7, 2, 2) === "leaves");
check("matritsa ko'paytirish: 8T(n/2) + n^2", () => masterCase(8, 2, 2) === "leaves");
check("2T(n/2) + n^2: ildiz hukmron", () => masterCase(2, 2, 2) === "root");
check("T(n/2) + n: ildiz hukmron", () => masterCase(1, 2, 1) === "root");
check("3T(n/4) + n: ildiz hukmron", () => masterCase(3, 4, 1) === "root");
check("2T(n/2) + 1: barglar hukmron (d = 0)", () => masterCase(2, 2, 0) === "leaves");
check("katta daraja: 2^40 = 2^40 teng", () => masterCase(1099511627776, 2, 40) === "balanced");
```

Satrlar ishi n^d * (a / b^d)^k ko'rinishida: a / b^d nisbati 1 dan katta bo'lsa satrlar o'sadi (barglar), teng bo'lsa har satr bir xil, kichik bo'lsa kamayadi (ildiz). Logarifm hisoblash shart emas.

## Qachon qo'llamaslik kerak

- **Teorema shakliga mos kelmasa.** T(n - 1) shakli, har xil hajmli bo'linish, a yoki b o'zgaruvchi bo'lsa: daraxt yoki substitution ishlating. Teoremani ko'r-ko'rona qo'llash noto'g'ri javob beradi.
- **Rekursiya takrorlanuvchi holatlar bilan.** Memoization'li rekursiyada (DP) vaqt T(n) tenglamasidan emas, holatlar soni va har holat narxidan hisoblanadi (66-dars). Naive Fibonacci tenglamasini memoizatsiyali variantga qo'llash xato.
- **Asimptotika va real tezlik.** T(n) = 2T(n/2) + n da konstantalar va rekursiya xarajati (stack kadrlari) bor. Amaliy kutubxonalar kichik hajmda oddiy algoritmga o'tadi (22- va 25-darslar).
- **Yodlash o'rniga daraxt.** Uch holatni yodlash zarur emas: daraxt chizib satr ishlari o'sishi, bir xilligi yoki kamayishini ko'rsangiz, javob chiqadi.
- **Amaliy xato manbai.** Rekurrentni noto'g'ri yozish (masalan, `slice` yoki `concat` bilan massiv nusxalashni f(n) ga qo'shmaslik) yechimdan ko'ra katta xato beradi (3-dars).

## Intervyuda

Rekursiv yechimdan keyin odatiy savol: "murakkabligi qancha?" Tartib: rekurrentni yozing, daraxtni bir-ikki satr chizing, javobni ayting.

- **Tanib olish.** "Ikkiga bo'lib, ikkala yarmini yechamiz" va birlashtirish chiziqli bo'lsa: n log n. "Bitta yarmini tashlab yuboramiz" (binary search, pow): log n. "Ikkala shoxga kiramiz, hajm n - 1": eksponensial.
- **Daraxt masalalari.** Binary tree aylanishi T(n) = T(chap) + T(o'ng) + O(1): Theta(n), chunki har tugun bir marta. Bu teng bo'linish emas, shuning uchun Master teoremasi emas, tugunlar sonini sanash ishlatiladi.
- **Xatolar.** Fibonacci kabi qayta hisoblanuvchi rekursiyani O(n) deb aytish; `slice` bilan massivni bo'lgan merge sort'ni O(n log n) deb hisoblab nusxalash narxini qo'shmaslik; chuqurlik (stack) xotirasini unutish.
- **Klassik masalalar:** "Fibonacci Number" (naive va memoization), "Pow(x, n)", Hanoi minorasi, "Sort an Array" (merge sort).

## Xulosa

- Rekursiv algoritm vaqti T(n) = aT(n/b) + f(n) ko'rinishidagi rekurrent tenglama: a chaqiruv soni, n/b ularning hajmi, f(n) rekursiyadan tashqari ish.
- Uch usul: rekursiya daraxti (satr ishlarini qo'shish), substitution (taxmin va induksiya, yopilmagan "c + 1" xatosidan saqlaning) va Master teoremasi.
- Master teoremasi barg ishi n^(log_b a) bilan f(n) ni solishtiradi: barglar hukmron (Theta(n^(log_b a))), teng (log ko'paytuvchi qo'shiladi), ildiz hukmron (Theta(f(n)), regulyarlik sharti bilan).
- Binary search Theta(log n), merge sort Theta(n log n), Hanoi Theta(2^n), naive Fibonacci phi^n; T(n-1) shaklidagi rekurrentlar ochib chiqiladi.
- Teorema teng bo'lmagan bo'linish, ayirish shakli va oraliq f(n) uchun qo'llanmaydi: daraxtni chizing.
- Intervyuda rekurrentni yozing, daraxt bilan asoslang va stack chuqurligini ham ayting.
