---
n: 32
slug: rekursiya-chuqur
title: "Rekursiya chuqur: call stack, chuqurlik limiti va iterativga o'tkazish"
summary: "Rekursiya xotirada qanday ishlaydi: call stack va stack frame, chuqurlik va chaqiruvlar sonining farqi, JavaScript'dagi stack overflow, tail call va uning V8'dagi holati, trampoline. Rekursiyani siklga va explicit stack'ga aylantirish: oddiy stack va frame saqlaydigan stack, chuqur daraxtda sinov."
duration: 55
sources:
  - id: erickson
    note: "Rekursiya bobi (Recursion): rekursiv funksiyani ishonch bilan yozish, base case va kichikroq kirishga keltirish; backtracking va dynamic programming boblari uchun asos"
  - id: ecma262
    note: "Tail Position Calls bo'limi: strict mode'dagi tail position chaqiruvlar uchun stack frame'ni almashtirish talabi (ES2015). Amalda engine'lar buni qo'llamaydi, quyida tekshirilgan"
  - id: sedgewick
    note: "1.1 bo'limidagi rekursiya qismi: base case, rekursiv chaqiruv kirishni kichraytirishi va rekursiyaning xavflari; stack va queue (1.3) explicit stack uchun asos"
quiz:
  - q: "function sumTo(n) { return n === 0 ? 0 : n + sumTo(n - 1); } hech qanday massiv yaratmaydi. Qo'shimcha xotira murakkabligi qancha?"
    options:
      - "O(1): faqat bitta o'zgaruvchi bor"
      - "O(log n): har chaqiruv n ni kichraytiradi"
      - "O(n): n ta stack frame bir vaqtda stack'da turadi"
      - "O(n^2): har frame oldingilarining nusxasini saqlaydi"
    answer: 2
    explain: "sumTo(n) sumTo(n - 1) javob qaytarmaguncha tugamaydi, shuning uchun eng chuqur nuqtada n + 1 ta frame stack'da bir vaqtda turadi. Har frame o'zgarmas hajmli, jami O(n). Siklli versiya O(1) xotira ishlatadi. Rekursiyaning xotira narxi chaqiruvlar soniga emas, bir vaqtdagi chuqurlikka bog'liq."
  - q: "Quyidagilardan qaysi biri tail call (strict mode'da spetsifikatsiya bo'yicha frame almashtiriladigan chaqiruv) bo'ladi va V8 (Node) da nima sodir bo'ladi?"
    options:
      - "return go(n - 1, acc + n): chaqiruvdan keyin ish yo'q; spetsifikatsiya talab qiladi, lekin V8 buni qo'llamaydi, chuqur n da baribir RangeError"
      - "return n + go(n - 1): chaqiruvdan keyin qo'shish bor; bu tail call, V8 uni siklga aylantiradi"
      - "return go(n - 1, acc + n): bu tail call va V8 uni siklga aylantiradi, shuning uchun overflow bo'lmaydi"
      - "Hech biri: tail call faqat funksiya o'zini chaqirmasa bo'ladi"
    answer: 0
    explain: "Tail call - chaqiruvdan keyin chaqiruvchi hech narsa qilmaydigan chaqiruv (natijani to'g'ridan-to'g'ri qaytaradi). n + go(n - 1) da qo'shish chaqiruvdan keyin bajariladi, demak tail call emas. ES2015 strict mode'da tail call'ni frame'ni almashtirib bajarishni talab qiladi, lekin V8 buni amalga oshirmagan va bayroqlarini olib tashlagan; Node'da tail shaklidagi funksiya ham chuqur n da stack'ni to'ldiradi (darsdagi o'lchov)."
  - q: "Naive fib(40) stack overflow bermaydi, lekin juda sekin. Nega?"
    options:
      - "V8 fib'ni avtomatik memoizatsiya qiladi, sekinlik boshqa sababdan"
      - "Chuqurlik ham eksponensial o'sadi, lekin stack katta"
      - "Chuqurlik n ga teng bo'lib qoladi, lekin chaqiruvlar soni eksponensial o'sadi"
      - "fib ikki marta chaqirilgani uchun chuqurlik 2n bo'ladi"
    answer: 2
    explain: "fib(n) chaqiruvlar daraxtining eng uzun yo'li fib(n), fib(n-1), ..., fib(1): uzunligi n. Stack faqat joriy yo'ldagi frame'larni saqlaydi, shuning uchun chuqurlik O(n). Daraxtdagi jami tugunlar esa eksponensial: darsdagi hisobda fib(25) uchun 242 785 chaqiruv, maksimal chuqurlik 25. Vaqt chaqiruvlar soniga, stack xotira chuqurlikka bog'liq."
  - q: "Daraxt balandligini explicit stack bilan hisoblaganda har bir frame'da nima saqlash kerak? (height(node) = 1 + eng katta bola balandligi)"
    options:
      - "Faqat tugunning o'zi: stack'dan olib, bolalarini push qilish yetadi"
      - "Tugun, keyingi ko'rilishi kerak bo'lgan bola indeksi va hozirgacha topilgan eng katta bola balandligi"
      - "Faqat daraxtning umumiy tugunlar soni"
      - "Hech narsa: balandlikni iterativ hisoblash mumkin emas"
    answer: 1
    explain: "Rekursiyada bu ma'lumotlar (qaysi bolaga yetdik, qisman natija) lokal o'zgaruvchilar sifatida call stack'da turadi. Qo'lda stack yozganda ularni frame obyektiga ko'chirish kerak. Faqat tugunni push qilish (oddiy DFS) natija tartibga bog'liq bo'lmagan masalalar uchun (masalan yig'indi) yetadi, balandlik esa bolalar tugagandan keyin ota-frame'da natijani birlashtirishni talab qiladi."
  - q: "Node'da sumTo(1_000_000) RangeError berdi. Eng ishonchli tuzatish qaysi?"
    options:
      - "try/catch bilan xatoni ushlab, qayta urinish"
      - "Har safar chaqirishdan oldin setTimeout bilan stack'ni bo'shatish"
      - "Node'ni --stack-size bilan ishga tushirish va qiymatni millionlab oshirib borish"
      - "Algoritmni siklga (yoki explicit stack'ga) o'tkazish: chuqurlik kirish hajmiga bog'liq bo'lmay qoladi"
    answer: 3
    explain: "Chuqurlik limiti engine va muhitga bog'liq (brauzer, Node, worker'larda har xil), shuning uchun katta n ga umid qilish mo'rt. --stack-size faqat chegarani siljitadi va katta qiymatda jarayon stack'i tugab, boshqacha qulashi mumkin. Xatoni ushlash ishni qayta bajarmaydi. Sikl yoki explicit stack chuqurlikni heap'ga ko'chiradi, uning hajmi esa xotira bilan cheklanadi."
  - q: "Kimdir 100 000 ta ketma-ket bolasi bor 'zanjir' daraxtida rekursiv DFS yozdi va u RangeError berdi. Daraxt muvozanatli bo'lganda esa 1 000 000 tugunda ishladi. Nega?"
    options:
      - "Muvozanatli daraxtda tugunlar kam bo'ladi"
      - "Chuqurlik tugunlar soniga emas, daraxt balandligiga teng: zanjirda balandlik n, muvozanatli daraxtda log2 n atrofida"
      - "Zanjirda har bir frame kattaroq bo'ladi"
      - "Muvozanatli daraxtda JIT stack'ni kengaytiradi"
    answer: 1
    explain: "Rekursiv DFS'da bir vaqtda stack'da turgan frame'lar ildizdan joriy tugungacha bo'lgan yo'l, ya'ni chuqurlik <= balandlik. Muvozanatli daraxtda 1 000 000 tugunning balandligi bor-yo'g'i 20 atrofida (log2 n). Zanjirda balandlik n ga teng. Shuning uchun xavfni tugunlar soni emas, eng yomon balandlik belgilaydi."
task:
  title: "Chuqur ichma-ich massivdagi sonlar yig'indisi"
  prompt: |
    Sozlamalar fayli yoki JSON javobi ichma-ich massivlardan iborat bo'lishi mumkin: har element yoki son, yoki yana shunday massiv. `sumNested(value)` funksiyasini yozing: u ichidagi barcha sonlar yig'indisini qaytarsin.

    Cheklov: ichma-ichlik chuqurligi 100 000 gacha bo'lishi mumkin, shuning uchun rekursiv yechim `RangeError` beradi. Yechim rekursiyasiz, explicit stack bilan bo'lsin. Kirishni o'zgartirmang.

    Misollar:
    - `sumNested([1, [2, [3]]])` -> `6`
    - `sumNested([])` -> `0`
    - `sumNested(5)` -> `5` (kirishning o'zi son bo'lishi ham mumkin)
    - `sumNested([-1, [-2], 3])` -> `0`
  lang: ts
  starter: |
    type Nested = number | Nested[];

    function sumNested(value: Nested): number {
      if (typeof value === "number") return value;
      let total = 0;
      for (const item of value) total += sumNested(item);
      return total;
    }

    console.log(sumNested([1, [2, [3]]]));
  solution: |
    type Nested = number | Nested[];

    function sumNested(value: Nested): number {
      let total = 0;
      const stack: Nested[] = [value];
      while (stack.length > 0) {
        const item = stack.pop()!;
        if (typeof item === "number") {
          total += item;
        } else {
          for (const child of item) stack.push(child);
        }
      }
      return total;
    }

    console.log(sumNested([1, [2, [3]]]));
  solutionNotes: |
    - G'oya: rekursiv chaqiruvlar stack'ini qo'lda yuritamiz. `stack` ichida hali ko'rilmagan elementlar turadi; massiv chiqsa, elementlarini stack'ga qo'shamiz, son chiqsa yig'indiga qo'shamiz.
    - Yig'indi qo'shish tartibiga bog'liq emas, shuning uchun bolalarni qaysi tartibda push qilish ahamiyatsiz, frame'da keyingi indeksni saqlash shart emas.
    - Murakkablik: har element stack'ga bir marta kiradi va bir marta chiqadi, vaqt O(N), bu yerda N - jami elementlar soni (sonlar va massivlar). Xotira O(N) gacha o'sishi mumkin (juda keng massivda), lekin u heap'da, call stack'da emas, shuning uchun chuqurlik limitiga duch kelmaydi.
    - Nozik joy: kirishning o'zi son bo'lsa ham ishlaydi, chunki stack `[value]` bilan boshlanadi.
  checklist:
    - "Chuqurligi 100 000 bo'lgan kirishda RangeError bermaydi"
    - "Bo'sh massiv uchun 0 qaytaradi"
    - "Manfiy sonlar to'g'ri qo'shiladi"
    - "Kirish massivi o'zgarmaydi"
    - "Kirishning o'zi son bo'lsa ham ishlaydi"
---

## Muammo

Hamkasbingiz log'larni papkalar daraxti bo'yicha o'qiydigan funksiyani rekursiv yozdi. Test papkalarda (chuqurligi 5-6) u ishladi. Ishlab chiqarishda esa bitta mijozning arxivi 20 000 ta ichma-ich papkadan iborat bo'lib chiqdi va servis `RangeError: Maximum call stack size exceeded` bilan to'xtadi. Kod to'g'ri edi, lekin kirish juda chuqur edi.

Eng sodda holat: 1 dan n gacha sonlar yig'indisi. Rekursiv va siklli yozuvni solishtiramiz.

```ts run
function sumRecursive(n: number): number {
  if (n === 0) return 0;
  return n + sumRecursive(n - 1);
}

function sumLoop(n: number): number {
  let total = 0;
  for (let i = 1; i <= n; i++) total += i;
  return total;
}

function attempt(fn: (n: number) => number, n: number): string {
  try {
    return String(fn(n));
  } catch (err) {
    return "stack overflow";
  }
}

for (const n of [1000, 1000000]) {
  console.log(`n=${n} recursive=${attempt(sumRecursive, n)} loop=${attempt(sumLoop, n)}`);
}
```

```text
n=1000 recursive=500500 loop=500500
n=1000000 recursive=stack overflow loop=500000500000
```

Ikkala funksiya matematik jihatdan bir xil ishni qiladi, vaqti ham O(n). Farq xotirada: rekursiv versiya millionlab chaqiruvni bir vaqtda "ochiq" ushlab turadi. Bu darsda rekursiya mashinada qanday bajarilishini, chuqurlik limiti qayerdan kelishini va rekursiyani xavfsiz shaklga qanday o'tkazishni o'rganamiz. Rekursiyaning murakkabligini 4-darsda hisobladik; backtracking va divide and conquer (33-36 darslar) shu darsdagi mexanizmga tayanadi.

## Asosiy g'oya

### Call stack va stack frame

Funksiya chaqirilganda dastur "qayerga qaytish kerak"ni, argumentlarni va lokal o'zgaruvchilarni qayerdadir saqlashi kerak. Bu joy call stack: chaqiruvlar ustma-ust joylashadigan LIFO tuzilma. Har bir chaqiruv uchun bitta stack frame yaratiladi: unda argumentlar, lokal o'zgaruvchilar va qaytish manzili turadi. Funksiya tugaganda frame olib tashlanadi va ish chaqiruvchida davom etadi.

`fact(4)` ni ko'raylik. Har chaqiruv hali ko'paytirilmagan `n` ni ushlab turadi, chunki `n * fact(n - 1)` ifodasi ichki chaqiruv qaytgandan keyin tugaydi.

```ts run
const trace: string[] = [];

function fact(n: number, depth: number): number {
  trace.push(`${"  ".repeat(depth)}fact(${n}) boshlandi`);
  const result = n <= 1 ? 1 : n * fact(n - 1, depth + 1);
  trace.push(`${"  ".repeat(depth)}fact(${n}) qaytdi ${result}`);
  return result;
}

console.log(fact(4, 0));
console.log(trace.join("\n"));
```

```text
24
fact(4) boshlandi
  fact(3) boshlandi
    fact(2) boshlandi
      fact(1) boshlandi
      fact(1) qaytdi 1
    fact(2) qaytdi 2
  fact(3) qaytdi 6
fact(4) qaytdi 24
```

Eng chuqur nuqtada stack'da to'rtta frame turadi:

| Vaqt | Stack (pastdan yuqoriga) | Kutayotgan amal |
|---|---|---|
| 1 | fact(4) | 4 * ? |
| 2 | fact(4), fact(3) | 3 * ? |
| 3 | fact(4), fact(3), fact(2) | 2 * ? |
| 4 | fact(4), fact(3), fact(2), fact(1) | base case, 1 qaytadi |
| 5 | fact(4), fact(3), fact(2) | 2 * 1 = 2 |

Bu jadvaldan ikkita muhim xulosa chiqadi.

1. **Xotira chuqurlikka teng.** Bir vaqtda stack'da faqat joriy chaqiruv zanjiri turadi, ya'ni ildizdan hozirgi chaqiruvgacha bo'lgan yo'l. Qo'shimcha xotira O(d), bu yerda d - maksimal chuqurlik. 3-darsda aytilgan "rekursiyada call stack ham xotira" shuni bildiradi.
2. **Vaqt chaqiruvlar soniga teng.** Chaqiruvlar soni va chuqurlik turli narsa. Pastda buni `fib` bilan ko'ramiz.

### Chuqurlik limiti

Stack cheklangan joy. Engine har bir thread uchun stack hajmini belgilaydi; frame'lar uni to'ldirsa (stack overflow), JavaScript `RangeError` tashlaydi (Chrome va Node'da "Maximum call stack size exceeded", Firefox'da `InternalError: too much recursion`, MDN'dagi "too much recursion" sahifasiga qarang). Muhim tafsilotlar:

- **Limit chaqiruvlar soni emas, baytlar bilan o'lchanadi.** Frame qanchalik katta bo'lsa (ko'p argument, ko'p lokal o'zgaruvchi), chuqurlik shuncha kam. ECMAScript spetsifikatsiyasi limitni belgilamaydi.
- **Muhitga bog'liq.** Brauzer, Node, worker, hatto kod JIT bilan optimallashtirilganmi yoki yo'qmi, farq qiladi.

O'lchov (Node v22.23.5, standart sozlamalar, strict mode, stack hajmi o'zgartirilmagan): bitta argumentli bo'sh rekursiv funksiya 12 561 chuqurlikda to'xtadi; to'rtta argumentli funksiya 6 978 da. Ya'ni o'n ming atrofi, lekin aniq son kodga bog'liq. `node --stack-size=3000` bilan bir xil funksiya 38 366 gacha chiqdi, ammo bu chegarani faqat siljitadi, muammoni hal qilmaydi: xavfsiz qiymatdan oshirib yuborilsa, jarayon `RangeError`siz ham qulashi mumkin. Shuning uchun dastur "chuqurlik 10 000 dan oshmaydi" degan taxminga tayanmasligi kerak, agar kirish tashqaridan kelsa.

Darsning boshidagi 20 000 papka ana shu chegaradan oshdi. Muvozanatli daraxtda esa bu muammo yo'q: chuqurlik daraxt balandligiga teng, millionta tugunli muvozanatli daraxtning balandligi 20 atrofida. Xavfni tugunlar soni emas, eng yomon holatdagi balandlik belgilaydi (zanjir ko'rinishidagi daraxtda u n ga teng).

### Chaqiruvlar soni va chuqurlik

```ts run
let calls = 0;
let depth = 0;
let maxDepth = 0;

function fib(n: number): number {
  calls++;
  depth++;
  if (depth > maxDepth) maxDepth = depth;
  const value = n < 2 ? n : fib(n - 1) + fib(n - 2);
  depth--;
  return value;
}

for (const n of [10, 20, 25]) {
  calls = 0;
  maxDepth = 0;
  const value = fib(n);
  console.log(`fib(${n})=${value} chaqiruvlar=${calls} chuqurlik=${maxDepth}`);
}
```

```text
fib(10)=55 chaqiruvlar=177 chuqurlik=10
fib(20)=6765 chaqiruvlar=21891 chuqurlik=20
fib(25)=75025 chaqiruvlar=242785 chuqurlik=25
```

Chaqiruvlar soni n har 5 ga oshganda 11 baravar atrofida o'sadi (eksponensial), chuqurlik esa n ga teng bo'lib qoladi. Shuning uchun `fib(40)` stack'ni to'ldirmaydi, uning muammosi vaqt. Bu takroriy qism masalalar muammosi: u memoization bilan hal qilinadi (66-dars). Stack muammosi esa boshqa narsa: chuqurlik.

### Tail call va V8

Chaqiruvdan keyin chaqiruvchi hech narsa qilmasa, bu tail call. Tail shaklidagi yig'indi:

```ts
function sumTail(n: number, acc: number): number {
  if (n === 0) return acc;
  return sumTail(n - 1, acc + n); // chaqiruvdan keyin ish yo'q
}
```

Bu chaqiruvda ichki natija to'g'ridan-to'g'ri qaytariladi, shuning uchun joriy frame keyin kerak emas va uni almashtirish mumkin: u holda stack o'smaydi va rekursiya siklga teng bo'ladi. ES2015 spetsifikatsiyasi strict mode'da tail position'dagi chaqiruvlar uchun aynan shuni talab qiladi (proper tail calls). MDN bu haqda yozadi: hozircha faqat Safari (JavaScriptCore) buni amalga oshirgan. V8 jamoasi bu xususiyatni ishlab chiqib, lekin yoqmay qo'ygan: debugging qiyinlashadi (stack trace'dan frame'lar yo'qoladi), V8 blogidagi "ES2015, ES2016, and beyond" maqolasi bayroqlar keyinroq olib tashlanganini ham yozadi.

Buni Node'da o'zimiz tekshirdik (v22.23.5, strict mode): tail shaklidagi to'rtta argumentli funksiya 6 978 chuqurlikda `RangeError` berdi, ya'ni frame almashtirilmadi. Demak JavaScript'da "kodni tail shaklga keltirdim, endi xavfsiz" deb bo'lmaydi; bu faqat spetsifikatsiyada bor, Chrome va Node'da yo'q. Tail shakl foydali bo'lgan joy: uni qo'lda siklga yoki trampoline'ga aylantirish juda oson.

### Trampoline

Trampoline'da rekursiv funksiya o'zini chaqirmaydi, balki "keyingi qadam" ni funksiya sifatida qaytaradi, tashqi sikl esa qadamlarni birin-ketin bajaradi. Stack hech qachon o'smaydi.

```ts run
type Step = number | (() => Step);

function sumStep(n: number, acc: number): Step {
  if (n === 0) return acc;
  return () => sumStep(n - 1, acc + n);
}

function trampoline(start: Step): number {
  let current = start;
  while (typeof current === "function") current = current();
  return current;
}

console.log(trampoline(sumStep(1000000, 0)));
```

```text
500000500000
```

Trampoline aslida o'sha sikl, faqat rekursiv yozuvni saqlab qoladi. Amalda to'g'ridan-to'g'ri sikl yozish soddaroq va tezroq: har qadamda yangi closure yaratish ortiqcha narx.

## Chuqurroq: rekursiyani iterativga o'tkazish

Rekursiyani stack'ga bog'liq bo'lmagan shaklga o'tkazishning uch yo'li bor, soddadan murakkabga.

### 1. Chiziqli rekursiya: sikl

Funksiya o'zini bir marta chaqirsa va natija oddiy formula bilan birlashsa (yig'indi, ko'paytma, maksimum), uni o'zgaruvchi (accumulator) bilan siklga aylantirish yetadi. `sumLoop` shunday.

### 2. Daraxt rekursiyasi, natija tartibga bog'liq emas: oddiy explicit stack

Rekursiyani "hali ko'rilmagan ishlar ro'yxati" bilan almashtiramiz. Stack'da kutayotgan tugunlar turadi: bittasini olamiz, ishlaymiz, bolalarini qo'shamiz. Tartib: stack LIFO, shuning uchun bolalar chapdan o'ngga push qilinsa, o'ng bola birinchi ishlanadi. Rekursiv preorder tartibini (chap bola birinchi) saqlash kerak bo'lsa, bolalarni teskari tartibda push qilamiz. Yig'indi kabi tartibga befarq masalalarda bu shart emas.

### 3. Natijani birlashtirish kerak bo'lsa: frame obyektli stack

Daraxt balandligi kabi masalalarda ota-tugun bolalarning natijasini kutadi. Rekursiyada bu ma'lumotlar (qaysi bolaga yetdik, hozirgi eng yaxshi natija) lokal o'zgaruvchilar sifatida call stack'da turadi. Qo'lda yozganda ularni frame obyektiga solamiz: `{ node, next, best }`. Har qadamda eng yuqori frame'ni ko'ramiz: agar bolalar tugamagan bo'lsa, keyingisi uchun yangi frame push qilamiz (bu "chaqiruv"), tugagan bo'lsa frame'ni pop qilib natijani ota-frame'ga beramiz (bu "qaytish"). Umumiy qoida: rekursiv funksiyaning har bir lokal o'zgaruvchisi va "qayerda to'xtadim" holati frame maydoniga aylanadi.

Quyida bir daraxt ustida uchala usulni 200 000 uzunlikdagi zanjirda sinaymiz.

```ts run
type Dir = { size: number; children: Dir[] };

function totalSizeRec(dir: Dir): number {
  let sum = dir.size;
  for (const child of dir.children) sum += totalSizeRec(child);
  return sum;
}

function totalSizeIter(root: Dir): number {
  let sum = 0;
  const stack: Dir[] = [root];
  while (stack.length > 0) {
    const dir = stack.pop()!;
    sum += dir.size;
    for (const child of dir.children) stack.push(child);
  }
  return sum;
}

type Frame = { dir: Dir; next: number; best: number };

function heightIter(root: Dir): number {
  const stack: Frame[] = [{ dir: root, next: 0, best: 0 }];
  let returned = 0;
  while (stack.length > 0) {
    const frame = stack[stack.length - 1];
    if (frame.next < frame.dir.children.length) {
      // keyingi bola uchun "chaqiruv"
      stack.push({ dir: frame.dir.children[frame.next], next: 0, best: 0 });
      frame.next++;
    } else {
      // "qaytish": natijani ota-frame'ga beramiz
      returned = 1 + frame.best;
      stack.pop();
      if (stack.length > 0) {
        const parent = stack[stack.length - 1];
        parent.best = Math.max(parent.best, returned);
      }
    }
  }
  return returned;
}

function attempt(fn: () => number): string {
  try {
    return String(fn());
  } catch (err) {
    return "stack overflow";
  }
}

let chain: Dir = { size: 1, children: [] };
for (let i = 1; i < 200000; i++) chain = { size: 1, children: [chain] };

const small: Dir = {
  size: 10,
  children: [
    { size: 5, children: [{ size: 1, children: [] }] },
    { size: 7, children: [] },
  ],
};

console.log(`kichik: sum=${totalSizeRec(small)}/${totalSizeIter(small)} height=${heightIter(small)}`);
console.log(`zanjir: rekursiv=${attempt(() => totalSizeRec(chain))} iterativ=${totalSizeIter(chain)} height=${heightIter(chain)}`);
```

```text
kichik: sum=23/23 height=3
zanjir: rekursiv=stack overflow iterativ=200000 height=200000
```

Kichik daraxtda ikki variant bir xil natija beradi (yig'indi 23, balandlik 3: ildiz, 5 li papka va uning 1 li bolasi). 200 000 uzunlikdagi zanjirda rekursiv variant qulaydi, iterativ variantlar esa xotira bilan cheklangan. Frame obyektlari heap'da turadi, heap'ning chegarasi esa call stack chegarasidan ancha yuqori, shuning uchun chuqurlik millionlab bo'lishi ham mumkin.

### Iterativga o'tkazishning narxi

Iterativ kod ko'pincha uzunroq va o'qish qiyinroq. Daraxtlarning ko'p rekursiv yechimlari (oddiy balandlik, preorder) balanslangan daraxtda rekursiv qolsa bo'ladi. Qoida: chuqurlik kirishdan nazorat qilib bo'lmaydigan darajada katta bo'lishi mumkin bo'lsa (foydalanuvchi yuborgan JSON, log papkalari, bog'langan ro'yxat, graf DFS'i) iterativ yozing. Kirish chuqurligi log n bilan cheklangan bo'lsa (merge sort, binary search tree'ning balanslangan turlari), rekursiya xavfsiz.

Bundan tashqari rekursiyada xotira va tezlik narxi bor: har chaqiruv frame yaratadi. Sikl bu xarajatsiz, lekin ishning asimptotikasi o'zgarmaydi: O(n) rekursiya iterativ yozilganda ham O(n).

## Misol: chuqur ichma-ich massiv

Misol sifatida JSON'dagi ichma-ich massivni olamiz. Ishlab chiqarishda bunday kirish tashqaridan keladi, shuning uchun uning chuqurligiga ishonib bo'lmaydi.

### Mashq: chuqur ichma-ich massivdagi sonlar yig'indisi

`sumNested(value)` ichma-ich massivdagi barcha sonlarni qo'shsin. Starter rekursiv, kichik kirishda to'g'ri ishlaydi, lekin chuqurligi 100 000 bo'lgan kirishda qulaydi. Uni explicit stack bilan qayta yozing.

```ts run
type Nested = number | Nested[];

function sumNested(value: Nested): number {
  if (typeof value === "number") return value;
  let total = 0;
  for (const item of value) total += sumNested(item);
  return total;
}

console.log(sumNested([1, [2, [3]]]));
```

```ts test
check("bitta son", () => sumNested(5) === 5);
check("bo'sh massiv", () => sumNested([]) === 0);
check("ichma-ich kichik massiv", () => sumNested([1, [2, [3, [4]]]]) === 10);
check("manfiy sonlar", () => sumNested([-1, [-2], 3]) === 0);
check("kenglik: 100000 ta element", () => {
  const wide: number[] = [];
  for (let i = 0; i < 100000; i++) wide.push(1);
  return sumNested(wide) === 100000;
});
check("chuqurlik: 100000 daraja ichma-ich", () => {
  let deep: Nested = 1;
  for (let i = 0; i < 100000; i++) deep = [deep, 1];
  return sumNested(deep) === 100001;
});
check("kirish o'zgarmaydi", () => {
  const input: Nested = [1, [2, [3]], []];
  const before = JSON.stringify(input);
  sumNested(input);
  return JSON.stringify(input) === before;
});
```

Tahlil: stack'da hali ko'rilmagan elementlar turadi. Massiv chiqsa, uning elementlari stack'ga qo'shiladi; son chiqsa, yig'indiga qo'shiladi. Har element bir marta kiradi va bir marta chiqadi, vaqt O(N). Yig'indi tartibga bog'liq emas, shuning uchun frame'da indeks saqlash shart emas (2-usul). Stack heap'da o'sadi, call stack'da emas.

## Qachon qo'llamaslik kerak

Iterativga o'tkazish har doim ham to'g'ri qaror emas.

- **Chuqurlik kichik va kafolatlangan bo'lganda.** Merge sort, balanslangan daraxtlar, binary search: chuqurlik log n. Rekursiv kod bu yerda qisqaroq va xatosiz, uni almashtirish foydasiz.
- **Backtracking.** Backtracking holatni "chaqiruv - qaytish" juftligi bilan tiklaydi (34-dars). Uni explicit stack'ga o'tkazish mumkin, lekin kod murakkablashadi, chuqurlik esa odatda tanlovlar soni bilan (n gacha) cheklangan.
- **Tail shakl bilan stack muammosini hal qilishga urinish.** JavaScript'da (V8) tail call optimallashtirilmaydi. Sikl yoki trampoline ishlating.
- **Stack hajmini oshirish.** `--stack-size` va thread'ga kattaroq stack berish vaqtinchalik yechim: limit mo'rt, muhitdan muhitga o'zgaradi.
- **Trampoline kichik ishlar uchun.** Har qadamda closure yaratiladi; sikl tezroq. Trampoline faqat rekursiv strukturani saqlab qolish kerak bo'lganda ma'noli (masalan, o'zaro rekursiya).
- **Xotira va tezlik kritik bo'lmagan kichik skriptlar.** Kirishi oldindan ma'lum va kichik bo'lsa, o'qilishi osonroq rekursiv kod yaxshiroq.

## Intervyuda

Rekursiya intervyuda ikki ko'rinishda keladi: rekursiv yechim yozish va "bu yechimning stack xotirasi qancha? chuqur kirishda nima bo'ladi?" degan savolga javob berish. Tanib olish belgilari: ro'yxat, daraxt yoki graf bo'yicha chuqur yurish, "ichma-ich" tuzilmalar, "chuqurlik 10^5 bo'lishi mumkin" degan cheklov.

Ko'p xatolar:

- Rekursiv yechimning xotirasini O(1) deb aytish; to'g'risi O(chuqurlik).
- Base case'ni unutish yoki kirishni kichraytirmaydigan chaqiruv yozish (cheksiz rekursiya).
- "Tail recursion qilsam, JavaScript uni optimallashtiradi" deb o'ylash; V8 buni qilmaydi.
- Iterativ DFS'da bolalarni noto'g'ri tartibda push qilib, tartib talab qilingan masalada teskari natija olish.
- Chaqiruvlar soni va chuqurlikni aralashtirish (`fib`).

Mashhur masalalar: "Flatten Nested List Iterator" (iterator ichida explicit stack), "Binary Tree Inorder Traversal" (iterativ variant), "Clone Graph" (DFS va BFS), "Decode String" (ichma-ich qavslar, stack). Intervyu o'tkazuvchilar ko'pincha "buni rekursiyasiz yoza olasizmi?" deb so'raydi: javob uchun yuqoridagi 1-3 usullarni bilish kifoya.

## Xulosa

- Rekursiv chaqiruv call stack'da frame oladi; qo'shimcha xotira O(d), d - maksimal chuqurlik, vaqt esa chaqiruvlar soniga bog'liq (`fib(25)`: 242 785 chaqiruv, chuqurlik 25).
- Chuqurlik limiti engine va frame hajmiga bog'liq, bayt bilan o'lchanadi. Node v22.23.5 da oddiy funksiya 12 500 chuqurlik atrofida to'xtadi; kirish tashqaridan kelsa, o'n minglab chuqurlikka ishonib bo'lmaydi.
- Xavf tugunlar soni emas, eng yomon balandlik: zanjir daraxtda n, muvozanatli daraxtda log n.
- ES2015 strict mode'da tail call frame'ni almashtirishni talab qiladi, lekin V8 (Node, Chrome) buni amalga oshirmaydi (o'lchandi), faqat Safari qiladi. Tail shakl o'zi stack'ni qutqarmaydi.
- Iterativga o'tkazish: chiziqli rekursiya sikl bo'ladi; daraxt rekursiyasi explicit stack bo'ladi; natija birlashtirish kerak bo'lsa frame'da `{ node, next, best }` kabi holat saqlanadi.
- Kichik va kafolatlangan chuqurlikda (log n) rekursiya xavfsiz va o'qishli; chuqurlik kirishga bog'liq bo'lsa explicit stack ishlating.
