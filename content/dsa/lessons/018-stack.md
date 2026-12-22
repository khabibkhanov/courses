---
n: 18
slug: stack
title: "Stack: qavslar, ifoda hisoblash va monotonic stack"
summary: "Stack (LIFO) va uning uchta asosiy qo'llanilishi: qavslar balansini tekshirish, ikki stack bilan arifmetik ifodani hisoblash (ustuvorlik va qavslar) va monotonic stack bilan 'keyingi kattaroq element' turidagi masalalarni O(n) da yechish. Amortizatsiyalangan tahlil, min stack va stock span mashqi."
duration: 60
sources:
  - id: clrs
    note: "Stacks and queues bo'limi (Elementary Data Structures): LIFO tartibi, push va pop, massivda stack realizatsiyasi, to'lib ketish va bo'sh stack holatlari"
  - id: sedgewick
    note: "Bags, Queues, and Stacks bo'limi: stack API, massiv va linked list realizatsiyasi, Dijkstra'ning ikki stackli ifoda hisoblash algoritmi (to'liq qavsli ifodalar uchun)"
  - id: cp-algo
    note: "Minimum stack / Minimum queue maqolasi: stackda minimumni O(1) da topish uchun har bir elementni 'shu joygacha minimum' bilan juftlab saqlash"
quiz:
  - q: "isBalanced(s) funksiyasida har bir yopuvchi qavs uchun stack.pop() natijasi mos kelmasa false qaytariladi, sikl tugagach esa stack.length === 0 tekshiriladi. Qaysi kirishda sikl mos kelmaslik topmaydi, lekin javob baribir false?"
    options:
      - "Kirish `(()`: oxirida stackda bitta ochuvchi qavs qoladi"
      - "Kirish `)(`: birinchi belgidayoq stack bo'sh bo'lib chiqadi"
      - "Kirish `([)]`: yopuvchi qavs turi tepadagiga mos emas"
      - "Kirish `()[]`: ikki juft ketma-ket kelib, stackni bo'shatadi"
    answer: 0
    explain: "'(()' da har bir yopuvchi qavs o'z ochuvchisini topadi, mos kelmaslik yo'q, lekin bitta '(' yopilmay qoladi: oxirgi stack.length === 0 shartisiz bu xato o'tkazib yuborilardi. ')(' da pop bo'sh stackdan undefined qaytaradi (birinchi belgidayoq xato), '([)]' da pop '[' beradi va '(' kutiladi, '()[]' esa to'g'ri."
  - q: "Ifodani hisoblashda operator uchun while (top operatorning ustuvorligi > joriy operator ustuvorligi) apply() sharti yozilsa (>= o'rniga), '8 - 3 - 2' qancha chiqadi?"
    options:
      - "3, chunki teng ustuvorlikdagi amallar baribir chapdan bajariladi"
      - "-3, chunki stack amallarni ham, operandlarni ham teskari oladi"
      - "7: eski '-' stackda qoladi va ifoda 8 - (3 - 2) bo'lib hisoblanadi"
      - "Xato: oxirida stackda ikkita operator qolib, operand yetmaydi"
    answer: 2
    explain: "Qo'shish va ayirish chapdan o'ngga bog'langan (left associative): 8 - 3 - 2 = (8 - 3) - 2 = 3. Joriy '-' kelganda stackdagi '-' ni darhol bajarish uchun shart >= bo'lishi kerak. Qat'iy > bilan ikkinchi '-' kelganda birinchisi stackda qoladi va oxirida 3 - 2 = 1 hisoblanib, 8 - 1 = 7 chiqadi."
  - q: "daysUntilWarmer ichida for ichida while sikli bor. Nega umumiy murakkablik O(n^2) emas, O(n)?"
    options:
      - "Chunki while har bir i uchun ko'pi bilan bir marta ishga tushadi"
      - "Chunki stack saralangani uchun while binary search kabi ishlaydi"
      - "Chunki kirish massivi oldindan saralangan deb faraz qilingan"
      - "Har indeks ko'pi bilan bir marta push va pop qilinadi"
    answer: 3
    explain: "Ichki sikl alohida iteratsiyada ko'p marta ishlashi mumkin, lekin jami pop'lar soni n dan oshmaydi, chunki har bir element bir marta kiradi. Jami ish: n ta push + eng ko'pi bilan n ta pop + n ta taqqoslash chiqishi = O(n). Bu 5-darsdagi amortizatsiyalangan tahlil."
  - q: "Haroratlar [5, 5, 6] va 'qat'iy iliqroq kun' kerak. Stackdan pop sharti temps[top] < temps[i] o'rniga temps[top] <= temps[i] yozilsa natija qanday bo'ladi?"
    options:
      - "O'zgarmaydi, [2, 1, 0]: teng qiymatlar javobga ta'sir qilmaydi"
      - "[1, 1, 0]: teng haroratli keyingi kun ham iliqroq deb sanaladi"
      - "[0, 0, 0]: teng qiymatda hamma indeks javobsiz qoladi"
      - "Cheksiz sikl: teng element pop qilinib, stackka qaytadi"
    answer: 1
    explain: "To'g'ri javob [2, 1, 0]: birinchi 5 uchun qat'iy iliqroq kun 6 (2 kundan keyin). <= bilan i = 1 da temps[0] = 5 <= 5 pop qilinadi va javob 1 - 0 = 1 bo'ladi, bu teng harorat. Qat'iy yoki qat'iy emas taqqoslash masala shartiga qarab tanlanadi va chegara tengliklarda xato aynan shu joyda chiqadi."
  - q: "daysUntilWarmer stackida (indekslar bo'yicha) haroratlar pastdan yuqoriga qanday tartibda turadi?"
    options:
      - "Qat'iy o'sish tartibida: eng kichik harorat eng pastda turadi"
      - "Tartibsiz: indekslar faqat kiritilish ketma-ketligida turadi"
      - "O'smaydigan (non-increasing) tartibda: pastda eng katta"
      - "Faqat bir xil qiymat: stackda teng haroratli kunlar to'planadi"
    answer: 2
    explain: "Yangi kunning harorati stack tepasidagidan katta bo'lsa, tepadagi pop qilinadi (uning javobi topildi). Shuning uchun tepada qoladigan har bir element yangisiga teng yoki undan katta: stack pastdan yuqoriga kamayuvchi (monotonic). Javobi hali topilmagan kunlar aynan shular."
  - q: "Stack elementlarini push va pop qilib borayotganda hozirgi minimumni O(1) da bilish kerak. Qaysi usul to'g'ri?"
    options:
      - "Bitta min o'zgaruvchisi: push'da yangilanadi, pop'da o'zgarmaydi"
      - "Har elementni shu joygacha bo'lgan minimum bilan juftlab saqlash"
      - "Har safar so'ralganda butun stackni aylanib, minimumni topish"
      - "Stackni saralangan holda tutish: har push'da joyiga qo'yish"
    answer: 1
    explain: "Min stack: har bir push'da (qiymat, min(qiymat, avvalgi tepaning minimumi)) juftini yozamiz. Tepadagi juftning ikkinchi qismi hozirgi minimum, pop esa juftni olib tashlaydi va avvalgi minimum avtomatik tiklanadi. Bitta o'zgaruvchi minimum o'chirilganda yangi minimumni bilmaydi, to'liq aylanish O(n), saralangan stack esa push narxini oshiradi."
task:
  title: "Stock span: kunlik narx oralig'i"
  prompt: |
    Aksiyaning kunlik narxlari `prices` berilgan. Har bir kun i uchun `span[i]` ni toping: i-kun va undan oldingi ketma-ket kunlar ichida narxi `prices[i]` dan oshmagan (<=) kunlarning soni, i-kunning o'zi ham sanaladi. Ya'ni i dan chapga yurib, narxi prices[i] dan qat'iy katta bo'lgan birinchi kungacha bo'lgan kunlar soni (agar bunday kun bo'lmasa, i + 1).

    `stockSpans(prices: number[]): number[]` funksiyasini yozing. O(n) vaqtda ishlashi kerak.

    Cheklovlar: 0 <= prices.length <= 100000, narxlar butun sonlar (takrorlanishi mumkin).

    Misollar:
    - `stockSpans([20, 15, 18, 25, 10, 12])` -> `[1, 1, 2, 4, 1, 2]`
    - `stockSpans([5, 5, 5])` -> `[1, 2, 3]`
    - `stockSpans([])` -> `[]`
  lang: ts
  starter: |
    function stockSpans(prices: number[]): number[] {
      // Hozir har bir kun uchun 1 qaytaradi
      return prices.map(() => 1);
    }

    console.log(JSON.stringify(stockSpans([20, 15, 18, 25, 10, 12])));
  solution: |
    function stockSpans(prices: number[]): number[] {
      const spans: number[] = [];
      const stack: number[] = []; // narxlari kamayuvchi kunlar indekslari
      for (let i = 0; i < prices.length; i++) {
        while (stack.length > 0 && prices[stack[stack.length - 1]] <= prices[i]) stack.pop();
        spans.push(stack.length === 0 ? i + 1 : i - stack[stack.length - 1]);
        stack.push(i);
      }
      return spans;
    }

    console.log(JSON.stringify(stockSpans([20, 15, 18, 25, 10, 12])));
  solutionNotes: |
    - Kuzatish: i-kun uchun chapdagi eng yaqin QAT'IY KATTA narxli kun kerak. Narxi prices[i] dan oshmaydigan kunlar keyingi kunlar uchun foydasiz: i-kun ulardan ham yangi, ham kam emas, shuning uchun ularni stackdan olib tashlash mumkin.
    - Stack indekslarni saqlaydi, narxlar pastdan yuqoriga qat'iy kamayadi. `<=` sharti bilan pop qilinadi, chunki teng narx ham span'ga kiradi.
    - Javob: stack bo'sh bo'lsa i + 1, aks holda i - (tepadagi indeks).
    - Murakkablik: vaqt O(n) amortizatsiyalangan (har bir indeks bir marta kiradi, bir marta chiqadi), xotira O(n) (stack va natija).
    - Nozik joy: `<` yozilsa teng narxlar span'ga kirmaydi ([5, 5, 5] da [1, 1, 1] chiqadi).
  checklist:
    - "Bo'sh massivda bo'sh massiv qaytadi"
    - "Teng narxlar span'ga kiradi ([5, 5, 5] -> [1, 2, 3])"
    - "O'suvchi va kamayuvchi massivlarda to'g'ri (n va 1 qiymatlar)"
    - "Tasodifiy kirishlarda qo'pol kuch bilan bir xil natija"
    - "n = 100000 da tez ishlaydi"
---

## Muammo

Kod muharririda fayl ochiladi va u qavslar balansini tekshirishi kerak: `{ [ ( ) ] }` to'g'ri, `( [ ) ]` noto'g'ri. Kalkulyator `2 + 3 * 4` ni 14 deb hisoblaydi, 20 deb emas. Ob-havo ilovasi har bir kun uchun "necha kundan keyin bundan iliqroq kun bo'ladi?" ni ko'rsatadi. Uchala masalada ham ma'lumotni "oxirgi kelgani birinchi ishlanadi" tartibida saqlash kerak bo'ladi.

Uchinchisini ko'raylik. Sodda yechim: har bir kun uchun o'ngga qarab birinchi iliqroq kunni qidiramiz. Eng yomon holat: harorat doim pasayadi, hech qaysi kun uchun iliqroq kun topilmaydi, har bir qidiruv massiv oxirigacha boradi. Jami taqqoslashlar (n-1) + (n-2) + ... + 0 = n(n-1)/2: 3-darsdagi kvadratik yig'indi. Quyidagi kod ikkala usulda taqqoslashlarni sanaydi. Ikkinchisi stack bilan ishlaydi, uning g'oyasini keyingi bo'limlarda tushuntiramiz.

```ts run
function naive(temps: number[]): { answer: number[]; compares: number } {
  const answer: number[] = new Array(temps.length).fill(0);
  let compares = 0;
  for (let i = 0; i < temps.length; i++) {
    for (let j = i + 1; j < temps.length; j++) {
      compares++;
      if (temps[j] > temps[i]) {
        answer[i] = j - i;
        break;
      }
    }
  }
  return { answer, compares };
}

function withStack(temps: number[]): { answer: number[]; compares: number } {
  const answer: number[] = new Array(temps.length).fill(0);
  const stack: number[] = [];
  let compares = 0;
  for (let i = 0; i < temps.length; i++) {
    while (stack.length > 0) {
      compares++;
      const top = stack[stack.length - 1];
      if (temps[top] >= temps[i]) break;
      answer[top] = i - top;
      stack.pop();
    }
    stack.push(i);
  }
  return { answer, compares };
}

console.log(JSON.stringify(naive([30, 31, 27, 25, 28, 33, 29]).answer), JSON.stringify(withStack([30, 31, 27, 25, 28, 33, 29]).answer));
for (const n of [1000, 2000, 4000]) {
  const falling = Array.from({ length: n }, (_, i) => n - i);
  console.log(`n=${n} naive=${naive(falling).compares} stack=${withStack(falling).compares}`);
}
```

```text
[1,4,2,1,1,0,0] [1,4,2,1,1,0,0]
n=1000 naive=499500 stack=999
n=2000 naive=1999000 stack=1999
n=4000 naive=7998000 stack=3999
```

Kamayuvchi massivda sodda usul 499 500, 1 999 000, 7 998 000 taqqoslash qiladi (to'rt baravar o'sish), stackli usul esa n - 1 (chiziqli). Birinchi qatorda ikkala usul bir xil javob beradi. Stack nima va nega bunday ishlaydi?

## Asosiy g'oya

**Stack** (stek) - LIFO (last in, first out) tartibidagi tuzilma: oxirgi qo'shilgan element birinchi chiqadi. Faqat bitta uch (tepa) bilan ishlanadi: `push` (qo'shish), `pop` (tepani olib tashlash va qaytarish) va `peek` (tepaga qarash). JavaScript'da oddiy massiv yetadi: `arr.push(x)`, `arr.pop()`, `arr[arr.length - 1]`. Massiv oxiriga qo'shish va oxiridan olish amortizatsiyalangan O(1) (5-dars). Stack tanish: funksiya chaqiruvlari ham stack (call stack, 32-dars), brauzerdagi "orqaga" tugmasi ham.

Stack kerak bo'ladigan belgi: "eng oxirgi ochilgan narsa birinchi yopilishi kerak" yoki "hali javobi topilmagan narsalarni eslab turish kerak".

### Qavslar balansi

Kuzatish: har bir yopuvchi qavs eng oxirgi ochilgan, hali yopilmagan ochuvchi qavsga mos kelishi kerak. Demak "hali yopilmagan ochuvchilar" ro'yxatini ushlab turamiz va uning eng oxirgisi bizga kerak: bu stack.

Algoritm: ochuvchi qavsni stackka push qilamiz. Yopuvchi qavs kelsa, stackdan pop qilib turi mosligini tekshiramiz. Oxirida stack bo'sh bo'lishi shart. Invariant: har bir qadamdan keyin stackda aynan "hali yopilmagan ochuvchilar" turadi, kiritilish tartibida.

| Belgi | Amal | Stack |
| --- | --- | --- |
| `{` | push | `{` |
| `[` | push | `{ [` |
| `(` | push | `{ [ (` |
| `)` | pop `(`, mos | `{ [` |
| `]` | pop `[`, mos | `{` |
| `}` | pop `{`, mos | bo'sh |

Natija to'g'ri. `([)]` da `)` kelganda tepada `[` turadi: mos emas, false. `(()` da hammasi mos, lekin oxirida stack bo'sh emas. `)(` da birinchi belgida stack bo'sh: pop `undefined` beradi, mos emas. Vaqt O(n), xotira O(n) (eng yomon holat `((((` ).

### Ifodani hisoblash: ikki stack

`2 + 3 * 4` da ko'paytirish qo'shishdan oldin bajariladi. Chapdan o'ngga o'qiganimizda `+` ni ko'rganimizda hali `3 * 4` kelishini bilmaymiz. Shuning uchun bajarilmagan operatorlarni stackda saqlaymiz va sonlarni boshqa stackda.

Qoida: yangi operator `op` kelganda, operatorlar stackining tepasidagi operator ustuvorligi `op` nikidan katta yoki teng bo'lsa, uni hozir bajaramiz (ikki sondan natija chiqaramiz), keyin `op` ni push qilamiz. Teng ustuvorlikda ham bajarish chapdan o'ngga bog'lanishni ta'minlaydi: `8 - 3 - 2` = `(8 - 3) - 2`. `(` ni stackka push qilamiz va uni `)` kelgunicha bajarmaymiz; `)` kelganda `(` gacha bo'lgan hamma operatorni bajaramiz. Oxirida qolgan operatorlarni bajaramiz.

`3 + 4 * 2` ni qo'lda bajaramiz:

| Token | Sonlar stacki | Operatorlar stacki | Izoh |
| --- | --- | --- | --- |
| 3 | 3 | | |
| + | 3 | + | stack bo'sh, push |
| 4 | 3 4 | + | |
| * | 3 4 | + * | `+` ustuvorligi `*` dan past: bajarilmaydi |
| 2 | 3 4 2 | + * | |
| oxiri | 3 8 | + | `*`: 4 * 2 = 8 |
| oxiri | 11 | | `+`: 3 + 8 = 11 |

Vaqt O(n): har bir son va operator bir marta kiradi va bir marta chiqadi.

### Monotonic stack: keyingi kattaroq element

Endi Muammo'dagi masala. Kuzatish: biz kunlarni chapdan o'ngga ko'ryapmiz, va hali "iliqroq kun" topilmagan kunlarni eslab turamiz. Yangi kun harorati `t` kelganda, eslab turilgan kunlardan harorati `t` dan past bo'lganlar javobini topdi: ularning iliqroq kuni bugun. Qolganlar kutishda qoladi.

Muhim: eslab turilgan kunlar haroratlari pastdan yuqoriga kamayuvchi bo'ladi. Aks holda, ikki kunning ikkinchisi birinchisidan iliqroq bo'lsa, birinchisi allaqachon javobini topgan bo'lardi. Shuning uchun stack tepasidan boshlab pop qilsak, hammasi javob topadigan kunlar tepada ketma-ket turadi va bitta `while` ularni olib tashlaydi. Bunday stack **monotonic stack** deyiladi.

Haroratlar [30, 31, 27, 25, 28, 33, 29] (stackda indekslar):

| i | t | Pop qilinganlar (javob) | Stack (indekslar) |
| --- | --- | --- | --- |
| 0 | 30 | - | 0 |
| 1 | 31 | 0 (javob 1 - 0 = 1) | 1 |
| 2 | 27 | - | 1 2 |
| 3 | 25 | - | 1 2 3 |
| 4 | 28 | 3 (javob 1), 2 (javob 2) | 1 4 |
| 5 | 33 | 4 (javob 1), 1 (javob 4) | 5 |
| 6 | 29 | - | 5 6 |

Oxirida stackda qolgan 5 va 6 uchun iliqroq kun yo'q: javob 0. Natija [1, 4, 2, 1, 1, 0, 0].

### Nega O(n)?

`for` ichida `while` bor, shuning uchun qarashda O(n^2) ko'rinadi. Aslida har bir indeks stackka aynan bir marta kiradi va ko'pi bilan bir marta chiqadi. Jami push soni n, jami pop soni n dan oshmaydi. `while` ning bitta iteratsiyada ishi katta bo'lishi mumkin, lekin umumiy ish 2n atrofida: bu amortizatsiyalangan tahlil (5-dars). Har bir qadamning tashqi sikldagi narxi emas, ketma-ketlikning umumiy narxi hisoblanadi.

## Chuqurroq: variantlar va nozik joylar

### Qat'iy va qat'iy bo'lmagan taqqoslash

"Iliqroq" qat'iy (>) bo'lsa, stackdan faqat `temps[top] < t` bo'lganda pop qilinadi. Teng haroratlar stackda qoladi. Qat'iy bo'lmagan (>=) talab qilinsa, shart `<=` bo'ladi. Aralashtirib yuborish chegara tengliklarda xato beradi: [5, 5, 6] da to'g'ri javob [2, 1, 0], `<=` bilan esa [1, 1, 0]. Mashqdagi stock span'da shart aksincha: teng narx span'ga kiradi, shuning uchun pop sharti `<=`.

### Qiymat emas, indeks saqlash

Stackda indeks saqlaymiz: qiymat indeksdan olinadi (`temps[idx]`), masofa esa indekslar ayirmasi (`i - top`). Faqat qiymat saqlasak, masofani bilmaymiz.

### Monotonic stack oilasi

Bir g'oya turli masalalarni yechadi. Yo'nalish va taqqoslash o'zgaradi:

- **Keyingi kattaroq element** (o'ng tomonda): chapdan o'ngga, stack kamayuvchi (yuqorida).
- **Oldingi kattaroq element** (chap tomonda): har bir elementda pop qilingandan keyin tepa javob. Stock span shu.
- **Keyingi/oldingi kichikroq**: taqqoslash teskari, stack o'suvchi.
- **Histogramdagi eng katta to'rtburchak**: har bir ustun uchun chap va o'ng chegara (keyingi va oldingi kichikroq) topiladi. Bu keyingi kichikroq masalasining qo'llanilishi.
- **Aylana massiv** (oxirgidan keyin yana boshi): indekslarni 2n gacha aylantirib `i % n` bilan yuriladi.

### Min stack

Stackda hozirgi minimumni O(1) da bilish kerak bo'lsin. Faqat bitta o'zgaruvchi yetmaydi: minimum pop qilinganda yangi minimumni bilmaymiz. cp-algorithms maqolasidagi g'oya: har bir elementni "shu joygacha minimum" bilan juftlab saqlash. Tepa juftning ikkinchi qismi hozirgi minimum, pop esa juftni olib tashlaydi va avvalgi minimum avtomatik tiklanadi. Barcha amallar O(1), xotira ikki baravar. Bu g'oya navbat (queue) uchun ham ishlaydi (19-20 darslar).

### Rekursiya va stack

Har qanday rekursiyani stack bilan iterativga aylantirish mumkin: chaqiruv ramkalari o'rniga o'z stackimizni yuritamiz (32-dars). Daraxtni iterativ DFS bilan aylanish ham stackga tayanadi (40-dars).

## Misol: qavslar, ifoda va min stack

```ts run
function isBalanced(s: string): boolean {
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const stack: string[] = [];
  for (const ch of s) {
    if (ch === "(" || ch === "[" || ch === "{") {
      stack.push(ch);
    } else if (pairs[ch] !== undefined) {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;
}

function evaluate(expr: string): number {
  const values: number[] = [];
  const ops: string[] = [];
  const prec: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2 };
  const apply = (): void => {
    const op = ops.pop()!;
    const b = values.pop()!;
    const a = values.pop()!;
    if (op === "+") values.push(a + b);
    else if (op === "-") values.push(a - b);
    else if (op === "*") values.push(a * b);
    else values.push(a / b);
  };
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (ch === " ") {
      i++;
    } else if (ch >= "0" && ch <= "9") {
      let num = 0;
      while (i < expr.length && expr[i] >= "0" && expr[i] <= "9") {
        num = num * 10 + Number(expr[i]);
        i++;
      }
      values.push(num);
    } else if (ch === "(") {
      ops.push(ch);
      i++;
    } else if (ch === ")") {
      while (ops[ops.length - 1] !== "(") apply();
      ops.pop();
      i++;
    } else {
      while (ops.length > 0 && ops[ops.length - 1] !== "(" && prec[ops[ops.length - 1]] >= prec[ch]) apply();
      ops.push(ch);
      i++;
    }
  }
  while (ops.length > 0) apply();
  return values[0];
}

class MinStack {
  private items: { value: number; min: number }[] = [];
  push(value: number): void {
    const min = this.items.length === 0 ? value : Math.min(value, this.items[this.items.length - 1].min);
    this.items.push({ value, min });
  }
  pop(): number | undefined {
    return this.items.pop()?.value;
  }
  min(): number | undefined {
    return this.items[this.items.length - 1]?.min;
  }
}

for (const s of ["{[()]}", "([)]", "(()", ")(", "", "a(b)c[d]"]) console.log(JSON.stringify(s), isBalanced(s));
for (const e of ["2 + 3 * 4", "(2 + 3) * 4", "100 / 5 / 2", "8 - 3 - 2", "2 * (3 + 4) - 5", "12 + 34"]) console.log(e, "=", evaluate(e));
const ms = new MinStack();
const trace: string[] = [];
for (const x of [5, 3, 7, 3, 8]) {
  ms.push(x);
  trace.push(`${x}:${ms.min()}`);
}
console.log(trace.join(" "));
const popped: string[] = [];
for (let k = 0; k < 4; k++) {
  const v = ms.pop();
  popped.push(`${v}:${ms.min()}`);
}
console.log(popped.join(" "));
```

```text
"{[()]}" true
"([)]" false
"(()" false
")(" false
"" true
"a(b)c[d]" true
2 + 3 * 4 = 14
(2 + 3) * 4 = 20
100 / 5 / 2 = 10
8 - 3 - 2 = 3
2 * (3 + 4) - 5 = 9
12 + 34 = 46
5:5 3:3 7:3 3:3 8:3
8:3 3:3 7:3 3:5
```

Izoh. `isBalanced`: bo'sh satr va qavssiz belgilar muammo emas. `evaluate`: ko'p xonali sonlar (`12 + 34`), qavslar va chapdan o'ngga bog'lanish (`100 / 5 / 2` = 10, `8 - 3 - 2` = 3) to'g'ri ishlaydi. Funksiya noto'g'ri ifodani (balanssiz qavs, ketma-ket ikki operator) tekshirmaydi va unar minusni qo'llab-quvvatlamaydi: haqiqiy kodda bunga tekshiruv qo'shiladi. `MinStack`: har bir element push paytida "shu joygacha minimum" bilan yoziladi (5:5, 3:3, 7:3, 3:3, 8:3). Oxirgi qatorda pop'dan keyingi minimum: 8 olinganda 3, ikkinchi 3 olinganda 3 (birinchi 3 stackda bor), 7 olinganda 3, birinchi 3 ham olinganda minimum 5 ga tushadi. Hech qanday qayta hisoblash kerak bo'lmadi.

### Mashq: stock span

Monotonic stack'ni "oldingi kattaroq element" yo'nalishida qo'llang. Starter har bir kun uchun 1 qaytaradi.

```ts run
function stockSpans(prices: number[]): number[] {
  // Hozir har bir kun uchun 1 qaytaradi
  return prices.map(() => 1);
}

console.log(JSON.stringify(stockSpans([20, 15, 18, 25, 10, 12])));
```

```ts test
function brute(prices: number[]): number[] {
  return prices.map((p, i) => {
    let span = 1;
    for (let j = i - 1; j >= 0 && prices[j] <= p; j--) span++;
    return span;
  });
}
check("bo'sh massiv", () => JSON.stringify(stockSpans([])) === "[]");
check("misol: [20, 15, 18, 25, 10, 12]", () => JSON.stringify(stockSpans([20, 15, 18, 25, 10, 12])) === "[1,1,2,4,1,2]");
check("teng narxlar: [5, 5, 5]", () => JSON.stringify(stockSpans([5, 5, 5])) === "[1,2,3]");
check("o'suvchi: [1, 2, 3, 4]", () => JSON.stringify(stockSpans([1, 2, 3, 4])) === "[1,2,3,4]");
check("kamayuvchi: [4, 3, 2, 1]", () => JSON.stringify(stockSpans([4, 3, 2, 1])) === "[1,1,1,1]");
check("tasodifiy kirishlar qo'pol kuch bilan bir xil", () => {
  let seed = 7;
  const next = () => (seed = (seed * 48271) % 2147483647);
  for (let t = 0; t < 300; t++) {
    const prices = Array.from({ length: next() % 15 }, () => next() % 6);
    if (JSON.stringify(stockSpans(prices)) !== JSON.stringify(brute(prices))) return false;
  }
  return true;
});
check("n = 100000 o'suvchi: oxirgi span n", () => {
  const prices = Array.from({ length: 100000 }, (_, i) => i);
  const spans = stockSpans(prices);
  return spans.length === 100000 && spans[99999] === 100000;
});
```

Tahlil: stackda indekslar, narxlar pastdan yuqoriga qat'iy kamayadi. Yangi narx kelganda narxi undan oshmaydigan kunlar pop qilinadi: ular keyingi kunlar uchun foydasiz, chunki yangi kun ulardan keyin va ularni "yutadi". Qolgan tepa - chapdagi eng yaqin qat'iy katta narx. Span = i - tepa (yoki stack bo'sh bo'lsa i + 1).

## Qachon qo'llamaslik kerak

- **Tasodifiy kirish kerak bo'lsa.** Stack faqat tepani ko'rsatadi. O'rtadagi elementga yetish yoki qidirish kerak bo'lsa massiv yoki Map.
- **Navbat tartibi kerak bo'lsa.** FIFO (birinchi kelgan birinchi chiqadi) uchun queue (19-dars). Stackni navbat sifatida ishlatish elementlar tartibini buzadi.
- **Ichma-ich qavslarning chuqurligi juda katta bo'lsa va rekursiv yozilgan bo'lsa.** Rekursiv parser chuqurlik cheklovidan oshadi; o'z stackingiz bilan iterativ yozing.
- **Ifoda murakkab bo'lsa.** Unar operatorlar, funksiyalar, o'ng bog'langan operatorlar (daraja) uchun ikki stackli sodda sxema yetmaydi: to'liq parser (rekursiv tushish yoki shunting-yard) kerak. Ishlab chiqarishda tayyor parser ishlating.
- **Monotonic stack faqat "eng yaqin" savollarga mos.** "Keyingi kattaroq" emas, "k-chi kattaroq" yoki "oraliqdagi maksimum" so'ralsa, boshqa vosita kerak (heap, sparse table, segment tree).
- **Kirish kichik bo'lsa.** n = 20 da ichma-ich sikl ham yaxshi.

## Intervyuda

Belgilar: "mos juftlash", "ichma-ich", "oxirgi ochilgan", "keyingi/oldingi kattaroq (kichikroq)", "ifodani hisoblash", "orqaga qaytarish (undo)". Ko'pincha masala shartida "stack" so'zi bo'lmaydi.

Ko'p uchraydigan masalalar: "Valid Parentheses", "Min Stack", "Evaluate Reverse Polish Notation", "Basic Calculator" (ikki stack, qavslar bilan), "Daily Temperatures", "Next Greater Element I/II", "Online Stock Span", "Largest Rectangle in Histogram", "Remove K Digits" (monotonic stack), "Decode String", "Simplify Path".

Xatolar: pop'dan oldin bo'sh stackni tekshirmaslik; oxirida stack bo'shligini tekshirmaslik; monotonic stackda `<` va `<=` ni adashtirish; qiymat o'rniga indeks saqlamaslik; ustuvorlik tengligida `>` o'rniga `>=` ishlatishni unutish. Murakkablikni aytganda "while ichida bo'lsa ham har bir element bir marta kiradi va bir marta chiqadi, shuning uchun O(n)" deb asoslang.

## Xulosa

- Stack LIFO tuzilma: push, pop va peek. JavaScript massivida amortizatsiyalangan O(1).
- Qavslarni tekshirish: ochuvchini push, yopuvchida pop va tur mosligi; oxirida stack bo'sh. Invariant: stackda yopilmagan ochuvchilar.
- Ifoda hisoblash: sonlar va operatorlar uchun ikki stack; yangi operator kelganda tepasi ustuvorligi katta yoki teng operatorlar bajariladi (chapdan o'ngga bog'lanish).
- Monotonic stack: javobi hali topilmagan elementlarni saqlaydi va tartibini monoton ushlaydi; bitta o'tishda "eng yaqin kattaroq/kichikroq" masalalarini yechadi.
- `for` ichidagi `while` bo'lsa ham O(n): har bir element bir marta kiradi, bir marta chiqadi (amortizatsiya).
- Taqqoslash qat'iy yoki qat'iy emasligi masala shartidan keladi; tengliklarda xato qilish oson.
