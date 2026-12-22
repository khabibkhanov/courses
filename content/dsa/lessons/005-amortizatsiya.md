---
n: 5
slug: amortizatsiya
title: "Amortizatsiyalangan tahlil: dinamik massiv misolida"
summary: "Bitta operatsiya qimmat, lekin ketma-ketligi arzon bo'lganda narxni to'g'ri baholash: dinamik massivning ikkilanishi, aggregate, accounting va potential usullari, o'sish koeffitsientining ta'siri (+1, +16, x2, x1.5), V8 massivlarining o'sish formulasi va qisqarishdagi thrashing tuzog'i."
duration: 55
sources:
  - id: clrs
    note: "Amortized analysis bobi (16-bob): aggregate, accounting va potential usullari; dinamik jadval (dynamic table) misoli, kengaytirish va qisqartirish"
  - id: sedgewick
    note: "1.3 bo'limi (Bags, Queues, and Stacks): resizing array implementatsiyasi, ikkilantirish va to'rtdan bir to'lganda yarmiga qisqartirish; 1.4 bo'limidagi amortizatsiya muhokamasi"
  - id: v8-elements
    note: "Elements kinds in V8: massiv backing store'ining turlari (SMI, DOUBLE, HOLEY) va elements kind o'zgarishida yangi backing store ajratilishi (trace-elements-transitions namunasi)"
quiz:
  - q: "Dinamik massiv sig'im to'lganda sig'imni 10 taga oshiradi (ikkilantirmaydi). n ta push'ning jami nusxalash narxi qanday o'sadi?"
    options:
      - "Theta(n): har 10 ta push'da bir marta nusxalanadi, 10 esa o'zgarmas"
      - "Theta(n log n): sig'im o'sgani sari nusxalashlar tobora siyraklashadi"
      - "Theta(n^2): n/10 marta nusxalash, har birining narxi n ga chiziqli"
      - "Theta(log n): nusxalash faqat sig'im to'lganda, juda kam bo'ladi"
    answer: 2
    explain: "Sig'im k = 10 ga oshsa, nusxalashlar n/10 marta bo'ladi va i-nusxalash qariyb 10*i ta element ko'chiradi: yig'indi 10 * (1 + 2 + ... + n/10) = Theta(n^2/10) = Theta(n^2). Konstantaga bo'linish kvadratik o'sishni o'zgartirmaydi. Faqat sig'imni ko'paytirish (g > 1 marta) amortizatsiyalangan O(1) beradi."
  - q: "Aggregate usulida ikkilanuvchi massivning n ta push'i uchun jami nusxalash 1 + 2 + 4 + ... + 2^k (2^k < n). Nega bu 2n dan kichik?"
    options:
      - "Chunki har bir push o'rtacha emas, aniq 2 ta nusxalash bajaradi"
      - "Geometrik qator: yig'indi 2^(k+1) - 1, 2^k < n bo'lgani uchun 2n dan kichik"
      - "Chunki har kengayishda massivning atigi yarmi yangi joyga ko'chiriladi"
      - "Chunki yig'indida k = log n ta had bor, n log n esa 2n bilan teng tartibda"
    answer: 1
    explain: "Oxirgi nusxalash 2^k element ko'chiradi, bu n dan kichik. Geometrik yig'indi eng katta hadidan ikki baravardan kam: 2^(k+1) - 1 < 2n. Jami ish = n ta yozish + 2n dan kichik nusxalash < 3n, ya'ni push uchun o'rtacha 3 dan kam amal. Har bir push 2 nusxalash qilmaydi: ko'pchilik push 0 nusxalaydi, kam sonlisi juda ko'p."
  - q: "Massiv sig'imi 1024, uzunligi 1024. Siz push(), pop() juftligini 1000 marta takrorlaysiz. Qisqarish qoidasi: 'uzunlik sig'imning yarmiga tushsa sig'imni yarmiga kamaytir'. Nima bo'ladi?"
    options:
      - "Hech narsa: push ham, pop ham O(1), sig'im 2048 bo'lib o'zgarmay qoladi"
      - "Har juftlikda sig'im 2048 ga chiqib qaytadi: har safar 1024 nusxa"
      - "Massiv bir marta kengayadi va keyingi pop'larda qisqarmay turaveradi"
      - "Birinchi push'dayoq xato chiqadi, chunki sig'im 1024 bilan cheklangan"
    answer: 1
    explain: "push 1025-element uchun sig'imni 2048 ga oshiradi (1024 nusxa). Keyingi pop uzunlikni 1024 ga tushiradi, bu 2048 ning yarmi, demak qoida qisqartiradi (yana 1024 nusxa). Bu thrashing: har amal ketma-ket qimmat. Yechim: yarmida emas, to'rtdan bir to'lganda qisqartirish, shunda kengaytirish va qisqartirish orasida kamida sig'imning to'rtdan biri qadar amal bo'ladi."
  - q: "Accounting usulida har push'ga 3 'tanga' to'laymiz: 1 yozish uchun, 1 shu elementni keyingi nusxalashga, 1 yarim massivdagi eski elementlardan birini nusxalashga. Kengayish paytida sig'im m bo'lsa, nusxalashga qancha tanga kerak va qayerdan keladi?"
    options:
      - "m tanga: oxirgi kengayishdan keyingi m/2 ta push 2 tangadan yig'gan"
      - "m tanga: barcha m element 1 tangadan beradi, shuning uchun 2-tanga ortiqcha"
      - "2m tanga: jamg'arma yetmaydi, demak 3 tangali amortizatsiya ishlamaydi"
      - "Tanga kerak emas: nusxalashni runtime bajaradi va u hisobga kirmaydi"
    answer: 0
    explain: "Oxirgi kengayishdan keyin sig'im m ga yetgunicha m/2 ta push bo'lgan, har biri 2 tanga jamg'argan: m tanga. Aynan shu m ta nusxalashga yetadi (m/2 yangi element o'zi uchun, m/2 eskilar uchun). Jamg'arma hech qachon manfiy bo'lmaydi, shuning uchun har push uchun 3 haqiqiy narxning yuqori chegarasi."
  - q: "Quyidagi gap qaysi biri to'g'ri? 'Dinamik massivning push'i amortizatsiyalangan O(1)'."
    options:
      - "Har bir push'ning o'zi eng yomon holatda ham O(1) vaqt oladi"
      - "Tasodifiy kirishlar bo'yicha push'ning kutilgan vaqti O(1) bo'ladi"
      - "Istalgan n ta push jami O(n) vaqt oladi, alohida push O(n) bo'lishi mumkin"
      - "push hech qachon nusxalamaydi, chunki sig'im oldindan ajratib qo'yilgan"
    answer: 2
    explain: "Amortizatsiya ehtimol emas: u eng yomon ketma-ketlik uchun kafolat. n ta amal jami O(n), shuning uchun amal boshiga O(1). Alohida kengaytiruvchi push Theta(n) vaqt oladi, bu real vaqtli tizimda kechikish sakrashi (latency spike) beradi. O'rtacha holat (average case) esa kirish taqsimotiga tayanadi, amortizatsiya tayanmaydi."
  - q: "V8'da massiv backing store'i to'lganda yangi sig'im old + old/2 + 16 formulasi bilan topiladi (old - hozirgi sig'im). Katta massivlarda bu qancha marta kengayish koeffitsientiga mos keladi va jami nusxalash qancha?"
    options:
      - "2 marta; jami nusxalash n dan kam, chunki kengayishlar juda siyrak"
      - "Har safar 16 ta element qo'shiladi, shuning uchun jami Theta(n^2)"
      - "1.5 marta; lekin jami nusxalash n^2/16 tartibida, ya'ni kvadratik"
      - "Qariyb 1.5 marta; jami nusxalash 3n dan kam, ya'ni Theta(n)"
    answer: 3
    explain: "Katta old da 16 qo'shimcha ahamiyatsiz, koeffitsient 1.5. g koeffitsientli o'sishda jami nusxalash g/(g - 1) * n dan kam: g = 1.5 da 3n, g = 2 da 2n. Ikkalasi ham chiziqli. +16 ni doimiy qadam deb o'ylash xato: qo'shimcha 16 old ga qo'shiladi, old/2 esa old ga proporsional bo'lgani uchun o'sish geometrik."
task:
  title: "Ikkilanuvchi va qisqaruvchi dinamik massiv"
  prompt: |
    `DynamicArray` sinfini to'g'rilang. U `number` saqlaydi, ichida sig'imi (`capacity`) aniq massiv `data` bor va har bir nusxalangan element `copies` hisoblagichiga qo'shiladi (`resize` ichida bajarilgan).

    Talablar:
    - Boshlang'ich sig'im 1, uzunlik 0.
    - `push(x)`: uzunlik sig'imga teng bo'lsa sig'imni ikki baravar oshiring (`resize`), keyin element qo'shing.
    - `pop()`: bo'sh bo'lsa `undefined`; aks holda oxirgi elementni olib tashlab qaytaring. Olib tashlagandan keyin `length * 4 <= capacity` va `capacity > 1` bo'lsa sig'imni yarmiga kamaytiring.
    - `get(i)`: i-elementni qaytaradi.
    - n ta push jami O(n) nusxalash qilsin (3n dan oshmasin), push/pop juftliklari kengayish chegarasida thrashing qilmasin.

    Starter sig'imni har safar 1 taga oshiradi va qisqartirmaydi.

    Misol:
    - 5 ta push dan keyin `capacity` = 8, `length` = 5.
    - 5 push + 3 pop dan keyin `length` = 2 va `capacity` = 4.
  lang: ts
  starter: |
    class DynamicArray {
      data: number[] = new Array(1).fill(0);
      length = 0;
      capacity = 1;
      copies = 0;

      private resize(newCapacity: number): void {
        const next: number[] = new Array(newCapacity).fill(0);
        for (let i = 0; i < this.length; i++) {
          next[i] = this.data[i];
          this.copies++;
        }
        this.data = next;
        this.capacity = newCapacity;
      }

      push(x: number): void {
        if (this.length === this.capacity) this.resize(this.capacity + 1);
        this.data[this.length++] = x;
      }

      pop(): number | undefined {
        if (this.length === 0) return undefined;
        return this.data[--this.length];
      }

      get(i: number): number {
        return this.data[i];
      }
    }

    const demo = new DynamicArray();
    for (let i = 0; i < 5; i++) demo.push(i);
    console.log(demo.capacity, demo.length, demo.copies);
  solution: |
    class DynamicArray {
      data: number[] = new Array(1).fill(0);
      length = 0;
      capacity = 1;
      copies = 0;

      private resize(newCapacity: number): void {
        const next: number[] = new Array(newCapacity).fill(0);
        for (let i = 0; i < this.length; i++) {
          next[i] = this.data[i];
          this.copies++;
        }
        this.data = next;
        this.capacity = newCapacity;
      }

      push(x: number): void {
        if (this.length === this.capacity) this.resize(this.capacity * 2);
        this.data[this.length++] = x;
      }

      pop(): number | undefined {
        if (this.length === 0) return undefined;
        const x = this.data[--this.length];
        if (this.capacity > 1 && this.length * 4 <= this.capacity) {
          this.resize(this.capacity / 2);
        }
        return x;
      }

      get(i: number): number {
        return this.data[i];
      }
    }

    const demo = new DynamicArray();
    for (let i = 0; i < 5; i++) demo.push(i);
    console.log(demo.capacity, demo.length, demo.copies);
  solutionNotes: |
    - Kengayish: sig'im to'lganda 2 baravar. n ta push jami 1 + 2 + 4 + ... < 2n nusxalash qiladi (aggregate usuli), shuning uchun push amortizatsiyalangan O(1).
    - Qisqarish: uzunlik sig'imning to'rtdan biriga tushganda yarmiga. Qisqargandan keyin massiv yarmigacha to'la, kengayish uchun yana sig'imning yarmicha push, qisqarish uchun esa uzunlikni yana yarmiga tushiradigan pop (sig'imning to'rtdan biricha) kerak: thrashing yo'q.
    - Nozik joy: `capacity > 1` sharti sig'im 0 ga tushmasligini ta'minlaydi. Uzunlik 0 bo'lganda `0 * 4 <= capacity` har doim rost, shuning uchun sig'im 1 gacha tushadi.
    - Murakkablik: push va pop amortizatsiyalangan O(1), xotira O(n) (sig'im uzunlikdan 4 baravardan ko'p bo'lmaydi).
  checklist:
    - "n = 1000 push dan keyin copies 3n dan oshmaydi"
    - "5 ta push dan keyin capacity 8"
    - "Pop qiymatlarni teskari tartibda qaytaradi, bo'sh massivda undefined"
    - "5 push + 3 pop dan keyin capacity 4"
    - "Kengayish chegarasida 1000 ta push/pop juftligi qo'shimcha nusxalash qilmaydi"
---

## Muammo

Log'larni yig'ish xizmatini yozyapsiz: so'rovlar kelishi bilan har biri massivga `push` qilinadi. Massiv hajmi oldindan noma'lum. JavaScript'da `push` bir qatorli oddiy chaqiruv, lekin ichkarida massiv "elementlar saqlanadigan uzluksiz xotira bo'lagi" va u to'lganda yangi, kattaroq bo'lak ajratilib, eskisidagi hamma narsa ko'chiriladi. Savol: bu ko'chirish jami qancha narxga tushadi? 3-darsda `push` ni "bir qadam" deb hisobladik. Bu darsda shu soddalashtirish qachon o'rinli, qachon yo'qligini aniqlaymiz.

Eng sodda strategiya: har safar to'lganda sig'imni 1 taga oshirish. Unda har `push` yangi bo'lak ajratadi va hamma elementni ko'chiradi. Ikkinchi strategiya: har safar 16 ta joy qo'shish. Uchinchisi: sig'imni ikki baravar (yoki 1.5 baravar) oshirish. Uchalasini qadam sanagich bilan solishtiramiz: faqat nusxalangan elementlarni sanaymiz.

```ts run
function copiesFor(n: number, nextCapacity: (cap: number) => number): number {
  let capacity = 1;
  let length = 0;
  let copies = 0;
  for (let i = 0; i < n; i++) {
    if (length === capacity) {
      copies += length; // hamma elementni yangi bo'lakka ko'chirish
      capacity = nextCapacity(capacity);
    }
    length++;
  }
  return copies;
}

for (const n of [1000, 10000, 100000]) {
  const plus1 = copiesFor(n, (c) => c + 1);
  const plus16 = copiesFor(n, (c) => c + 16);
  const times2 = copiesFor(n, (c) => c * 2);
  const times15 = copiesFor(n, (c) => Math.ceil(c * 1.5));
  console.log(`n=${n} +1=${plus1} +16=${plus16} x2=${times2} x1.5=${times15}`);
}
```

```text
n=1000 +1=499500 +16=31311 x2=1023 x1.5=2120
n=10000 +1=49995000 +16=3120625 x2=16383 x1.5=24261
n=100000 +1=4999950000 +16=312456250 x2=131071 x1.5=276492
```

n = 100 000 da "+1" strategiyasi 4 999 950 000 (qariyb 5 milliard) element ko'chiradi, "+16" esa 312 milliondan ko'proq. "x2" va "x1.5" esa n ning bir-uch baravariga teng: 131 071 va 276 492. Farq konstanta emas, o'sish tartibida: "+1" va "+16" kvadratik, "x2" va "x1.5" chiziqli. Bu darsning mavzusi: nega ko'paytirish usuli ishlaydi, qo'shish usuli ishlamaydi va buni qanday qat'iy isbotlash kerak.

## Asosiy g'oya

Kuzatish: ko'chirish qimmat, lekin kam uchraydi. Ikkilanuvchi massivda kengayish sig'im 1, 2, 4, 8, ... bo'lganda sodir bo'ladi, ya'ni push'larning aksariyati (masalan 1025-dan 2048-gacha 1023 tasi) hech narsa nusxalamaydi. Bitta qimmat amalning narxini uni "yuzaga keltirgan" arzon amallar bo'yicha taqsimlash mumkin. Shu g'oya amortizatsiyalangan tahlil (amortized analysis) deyiladi: ketma-ketlikdagi har bir amalning o'rtacha narxi, ketma-ketlik eng yomon bo'lgan holda ham. U ehtimolga emas, kafolatga tayanadi.

### Aggregate usuli

Eng sodda yo'l: n ta push'ning jami narxini to'g'ridan-to'g'ri hisoblaymiz va n ga bo'lamiz. Sig'im 1 dan boshlab ikkilanadi. Kengayish uzunlik sig'imga teng bo'lganda sodir bo'ladi, ya'ni uzunlik 1, 2, 4, ..., 2^k bo'lganda, bu yerda 2^k < n (oxirgi kengayishdan keyin hali n ta elementga yetmagan). Har kengayish uzunlik ta element ko'chiradi:

1 + 2 + 4 + ... + 2^k = 2^(k+1) - 1.

2^k < n bo'lgani uchun 2^(k+1) < 2n va jami nusxalash 2n dan kichik. Har push'ning o'zi bitta yozish: jami n. Hammasi: n + (2n dan kam) < 3n amal. Demak n ta push O(n), har biri o'rtacha 3 dan kam amal: amortizatsiyalangan O(1). Geometrik yig'indi (3-darsdagi `geometric` sikli) asosiy sabab: yig'indining eng katta hadi yig'indining yarmidan ko'pini beradi.

### Hand trace: sig'im 1 dan 9 ta push

| push # | uzunlikdan oldin | sig'imdan oldin | nusxalash | yozish | sig'imdan keyin | jami narx |
|---|---|---|---|---|---|---|
| 1 | 0 | 1 | 0 | 1 | 1 | 1 |
| 2 | 1 | 1 | 1 | 1 | 2 | 2 |
| 3 | 2 | 2 | 2 | 1 | 4 | 3 |
| 4 | 3 | 4 | 0 | 1 | 4 | 1 |
| 5 | 4 | 4 | 4 | 1 | 8 | 5 |
| 6 | 5 | 8 | 0 | 1 | 8 | 1 |
| 7 | 6 | 8 | 0 | 1 | 8 | 1 |
| 8 | 7 | 8 | 0 | 1 | 8 | 1 |
| 9 | 8 | 8 | 8 | 1 | 16 | 9 |

Jami narx 1 + 2 + 3 + 1 + 5 + 1 + 1 + 1 + 9 = 24 = 9 ta yozish + 15 ta nusxalash (1 + 2 + 4 + 8). 24 < 3 * 9 = 27. Beshinchi va to'qqizinchi push'lar eng qimmat, qolganlari arzon.

### Accounting usuli

Aggregate usuli faqat ketma-ketlik oddiy bo'lganda qulay. Umumiyroq yo'l: har amalga belgilangan "amortizatsiyalangan narx" (to'lov) belgilaymiz va ortiqcha to'lovni jamg'arma (kredit) sifatida saqlaymiz. Shart: jamg'arma hech qachon manfiy bo'lmasin, shunda jami to'lov jami haqiqiy narxning yuqori chegarasi.

Har push'ga 3 tanga: 1 tanga o'zini yozishga, 2 tanga jamg'armaga (elementning ustiga "yopishtirib" qo'yilgan). Massiv m sig'imga yetib kengayganda, oxirgi kengayishdan beri m/2 ta yangi element qo'shilgan, har birining ustida 2 tanga: jami m tanga. Aynan m ta element nusxalanadi (m/2 yangi va m/2 eski), har biriga 1 tanga. Jamg'arma nolga tushadi, manfiy emas. Demak 3 tanga yetarli: push amortizatsiyalangan O(1).

### Potential usuli

CLRS'dagi uchinchi usul: tuzilmaning holatiga "potensial" Phi beramiz, amortizatsiyalangan narx = haqiqiy narx + (Phi o'zgarishi). Dinamik massiv uchun Phi = 2 * uzunlik - sig'im. Oddiy push: haqiqiy narx 1, uzunlik 1 ga oshadi, Phi 2 ga oshadi: amortizatsiyalangan 3. Kengayuvchi push (uzunlik = sig'im = m): haqiqiy narx m + 1, Phi m dan 2 ga tushadi (o'zgarish 2 - m): amortizatsiyalangan m + 1 + 2 - m = 3. Ikkala holatda 3. Bu hisobni kodda tekshiramiz:

```ts run
function checkPotential(n: number): { maxAmortized: number; totalActual: number } {
  let capacity = 1;
  let length = 0;
  let totalActual = 0;
  let maxAmortized = 0;
  const phi = () => 2 * length - capacity;
  for (let i = 0; i < n; i++) {
    const before = phi();
    let actual = 1; // yozish
    if (length === capacity) {
      actual += length; // nusxalash
      capacity *= 2;
    }
    length++;
    totalActual += actual;
    const amortized = actual + (phi() - before);
    if (amortized > maxAmortized) maxAmortized = amortized;
  }
  return { maxAmortized, totalActual };
}

for (const n of [9, 1000, 100000]) {
  const r = checkPotential(n);
  console.log(`n=${n} maxAmortized=${r.maxAmortized} totalActual=${r.totalActual} limit=${3 * n}`);
}
```

```text
n=9 maxAmortized=3 totalActual=24 limit=27
n=1000 maxAmortized=3 totalActual=2023 limit=3000
n=100000 maxAmortized=3 totalActual=231071 limit=300000
```

Har push uchun amortizatsiyalangan narx hech qachon 3 dan oshmaydi (birinchi push'da Phi = -1 dan 1 gacha o'zgaradi: 1 + 2 = 3). Jami haqiqiy narx 3n dan kichik, n = 9 uchun 24 (yuqoridagi jadval bilan mos).

## Chuqurroq: o'sish koeffitsienti, V8 va qisqarish

### Nega qo'shish ishlamaydi

Sig'im har safar k ga oshsa, kengayishlar soni n/k, i-kengayishda i * k element ko'chadi: jami k * (1 + 2 + ... + n/k) = Theta(n^2 / k). k konstanta bo'lsa (1 yoki 16) bu baribir Theta(n^2); k ni kattalashtirish faqat konstantani kamaytiradi. Natijaviy jadvaldagi +16 ustuni +1 dan qariyb 16 baravar kichik, lekin n ni o'n baravar oshirganda yuz baravar o'sadi. Ko'paytirish esa sig'imga proporsional qadam beradi: g > 1 uchun kengayishlar sig'im geometrik qatoriga to'g'ri keladi va jami nusxalash g/(g - 1) * n dan kam (oxirgi kengayish n dan kam element ko'chiradi, undan oldingisi g marta kam va hokazo): g = 2 da 2n, g = 1.5 da 3n, g = 1.1 da 11n. g birga yaqinlashgan sari nusxalash ko'payadi, lekin baribir chiziqli.

### Nega g = 2 emas, 1.5

Ikkilantirishda xotira isrofi katta: massiv 2^k + 1 element bo'lganda sig'im 2^(k+1), ya'ni deyarli yarmi bo'sh. Bundan tashqari, eski bo'lak bo'shatilgach, yangi bo'lakdan kichik bo'ladi va xotira allokatori uni qayta ishlata olmasligi mumkin (g = 2 da yangi bo'lak oldingi barcha bo'laklar yig'indisidan katta). Kichikroq g isrofni kamaytiradi, nusxalashni oshiradi: trade-off. Aniq tanlov har bir ish muhitida o'lchanadi.

V8 kodida (`NewElementsCapacity` funksiyasi) kengayish formulasi: `new_capacity = old_capacity + old_capacity / 2 + 16`, ya'ni 1.5 baravar va kichik massivlar uchun 16 ta joy qo'shimcha. Buni V8 blogidagi trace ham tasdiqlaydi: 3 elementli massivning 3-indeksiga qiymat yozilganda yangi backing store uzunligi 22 chiqadi: kerakli sig'im 4, 4 + 4/2 + 16 = 22. `+16` doimiy qadam emas, old/2 ga qo'shilgan konstanta: o'sish geometrik, ya'ni yuqoridagi "x1.5" ustuniga mos. Bu implementatsiya tafsiloti, spetsifikatsiya emas (ECMAScript massiv sig'imini belgilamaydi); boshqa dvigatellarda koeffitsient boshqa bo'lishi mumkin.

### Amortizatsiya, o'rtacha holat va eng yomon holat

Bu uch tushunchani aralashtirmang. Eng yomon holat bitta amal uchun: kengayuvchi push Theta(n). O'rtacha holat (average case) kirishlarning ehtimoliy taqsimotiga tayanadi (masalan, tasodifiy massivda chiziqli qidiruv). Amortizatsiya esa istalgan amallar ketma-ketligi uchun kafolat: "har qanday n ta push jami O(n)". Amalda farq bor: servis 1 000 000 elementli massivni to'ldirayotgan bo'lsa, bitta push 1 000 000 element ko'chirishi mumkin, va agar bu so'rov javob berish yo'lida bo'lsa, p99 kechikishida shu sakrash ko'rinadi. Amortizatsiya o'tkazuvchanlik (throughput) uchun kafolat, kechikish (latency) uchun emas.

### Qisqarish va thrashing

Faqat kengaytiruvchi massiv xotirani hech qachon qaytarmaydi. Qisqartirmoqchi bo'lsak, "yarmi bo'sh bo'lsa, yarmiga kamaytir" degan qoida o'rinli ko'rinadi, lekin u tuzoq. Sig'im to'lgan paytda push kengaytiradi, undan keyingi pop yarmiga qisqartiradi, keyingi push yana kengaytiradi... har amal butun massivni ko'chiradi. Quyidagi kod ikki qoidani bir xil ketma-ketlikda solishtiradi: 1024 ta push, keyin 1000 ta (push, pop) juftligi.

```ts run
function simulate(shrinkWhen: (length: number, capacity: number) => boolean): number {
  let capacity = 1;
  let length = 0;
  let copies = 0;
  const push = () => {
    if (length === capacity) {
      copies += length;
      capacity *= 2;
    }
    length++;
  };
  const pop = () => {
    length--;
    if (capacity > 1 && shrinkWhen(length, capacity)) {
      copies += length;
      capacity /= 2;
    }
  };
  for (let i = 0; i < 1024; i++) push();
  const afterFill = copies;
  for (let i = 0; i < 1000; i++) {
    push();
    pop();
  }
  return copies - afterFill;
}

const half = simulate((length, capacity) => length * 2 <= capacity);
const quarter = simulate((length, capacity) => length * 4 <= capacity);
console.log(`yarmida qisqartirish: ${half} nusxa`);
console.log(`to'rtdan birida qisqartirish: ${quarter} nusxa`);
```

```text
yarmida qisqartirish: 2048000 nusxa
to'rtdan birida qisqartirish: 1024 nusxa
```

Yarmida qisqartirish qoidasi 1000 ta juftlikda 2 048 000 element ko'chiradi (har juftlikda 2 * 1024), to'rtdan birida esa atigi 1024 (birinchi push bir marta kengaytiradi, qolgan juftliklar hech narsa ko'chirmaydi): kengayishdan keyin qisqarish chegarasigacha yana sig'imning to'rtdan biri qadar pop kerak. Umumiy qoida: kengaytirish va qisqartirish chegaralari orasida sig'imga proporsional "bufer" bo'lsin. Sedgewick va Wayne resizing array'ni aynan shu usulda (to'rtdan bir to'lganda yarmiga) tavsiflaydi, CLRS'dagi dinamik jadval tahlili ham shu qoida bilan potensial usulida isbotlanadi.

### Boshqa joylarda amortizatsiya

Bu naqsh faqat massivda emas. Hash table to'lib qolganda qayta hash qiladi (14-dars): bitta qo'shish qimmat, ketma-ketlik arzon. Ikkita stack bilan queue yasash (19-dars) har elementni ko'pi bilan ikki marta ko'chiradi. Ikkilik hisoblagichni 1 ga oshirish ham shunday. Har holatda savol bitta: qimmat amaldan keyin keyingi qimmat amalgacha necha arzon amal bo'lishi kafolatlanadi.

## Misol: DynamicArray

Mashq `DynamicArray` ni to'g'rilashni so'raydi: sig'im ikki baravar oshsin, uzunlik sig'imning to'rtdan biriga tushganda yarmiga kamaysin. `copies` hisoblagichi test uchun kerak: amortizatsiya o'lchanadigan kattalik.

### Mashq: ikkilanuvchi va qisqaruvchi massiv

Starter sig'imni har safar 1 taga oshiradi va hech qachon qisqartirmaydi. Uni to'g'rilang.

```ts run
class DynamicArray {
  data: number[] = new Array(1).fill(0);
  length = 0;
  capacity = 1;
  copies = 0;

  private resize(newCapacity: number): void {
    const next: number[] = new Array(newCapacity).fill(0);
    for (let i = 0; i < this.length; i++) {
      next[i] = this.data[i];
      this.copies++;
    }
    this.data = next;
    this.capacity = newCapacity;
  }

  push(x: number): void {
    if (this.length === this.capacity) this.resize(this.capacity + 1);
    this.data[this.length++] = x;
  }

  pop(): number | undefined {
    if (this.length === 0) return undefined;
    return this.data[--this.length];
  }

  get(i: number): number {
    return this.data[i];
  }
}

const demo = new DynamicArray();
for (let i = 0; i < 5; i++) demo.push(i);
console.log(demo.capacity, demo.length, demo.copies);
```

```ts test
check("5 ta push dan keyin sig'im 8, uzunlik 5", () => {
  const a = new DynamicArray();
  for (let i = 0; i < 5; i++) a.push(i);
  return a.capacity === 8 && a.length === 5;
});
check("elementlar tartibi saqlanadi", () => {
  const a = new DynamicArray();
  for (let i = 0; i < 100; i++) a.push(i * 3);
  for (let i = 0; i < 100; i++) if (a.get(i) !== i * 3) return false;
  return true;
});
check("1000 ta push 3000 dan ko'p nusxalamaydi", () => {
  const a = new DynamicArray();
  for (let i = 0; i < 1000; i++) a.push(i);
  return a.copies <= 3000;
});
check("pop teskari tartibda qaytaradi, bo'shda undefined", () => {
  const a = new DynamicArray();
  for (let i = 0; i < 5; i++) a.push(i);
  const got: Array<number | undefined> = [];
  for (let i = 0; i < 6; i++) got.push(a.pop());
  return JSON.stringify(got) === JSON.stringify([4, 3, 2, 1, 0, undefined]);
});
check("5 push + 3 pop: uzunlik 2, sig'im 4", () => {
  const a = new DynamicArray();
  for (let i = 0; i < 5; i++) a.push(i);
  for (let i = 0; i < 3; i++) a.pop();
  return a.length === 2 && a.capacity === 4;
});
check("hammasi pop qilinganda sig'im 1 gacha tushadi", () => {
  const a = new DynamicArray();
  for (let i = 0; i < 64; i++) a.push(i);
  for (let i = 0; i < 64; i++) a.pop();
  return a.length === 0 && a.capacity === 1;
});
check("kengayish chegarasida push/pop thrashing qilmaydi", () => {
  const a = new DynamicArray();
  for (let i = 0; i < 1025; i++) a.push(i);
  const before = a.copies;
  for (let i = 0; i < 1000; i++) {
    a.pop();
    a.push(i);
  }
  return a.copies === before;
});
check("100000 push 300000 dan ko'p nusxalamaydi", () => {
  const a = new DynamicArray();
  for (let i = 0; i < 100000; i++) {
    a.push(i);
    if (a.copies > 300000) return false; // sekin starter vaqt chegarasiga yetmasin
  }
  return true;
});
```

Tahlil: kengayishni `capacity * 2` ga almashtirish n ta push'ni O(n) qiladi. Qisqarish shartini `length * 4 <= capacity` qilib yozish thrashing'ni oldini oladi. Sig'im 1 da qisqartirmaslik uchun `capacity > 1` sharti kerak.

## Qachon qo'llamaslik kerak

Amortizatsiyalangan tahlil har doim kerakli kafolat emas.

- **Real vaqtli yoki past kechikishli kod.** Kafolat jami uchun, alohida amal uchun emas. Agar har bir so'rov 5 ms ichida tugashi shart bo'lsa, bitta `push` ning Theta(n) sakrashi qabul qilinmaydi. Yechimlar: sig'imni oldindan ajratish (n oldindan ma'lum bo'lsa), yoki kengayishni bo'laklarga bo'lib bajaradigan tuzilma.
- **Oldindan ma'lum n.** `new Array(n)` yoki hajmi ma'lum bo'lsa, kengayishning o'zi kerak emas. Lekin V8'da `new Array(n)` holey massiv beradi (6-darsda): amalda ko'pincha `push` yoki literal yaxshiroq.
- **Persistent yoki bo'lishiladigan tuzilma.** Amortizatsiya "tuzilma bir tarixiy ketma-ketlikda ishlatiladi" deb faraz qiladi. Agar bir xil qimmat holatga qaytib qayta-qayta murojaat qilinsa (masalan, persistent tuzilmada eski versiyani qayta-qayta kengaytirish), kafolat buziladi.
- **Konstantalar muhim bo'lganda.** O(1) amortizatsiyalangan push ham xotira ajratish va nusxalashni o'z ichiga oladi (6-dars). Kichik massivlar uchun sig'im formulasidagi `+16` shu sababli kiritilgan.
- **Qisqartirish keraksiz.** Qisqa muddatli massivlar uchun xotirani qaytarish shart emas; uzoq yashaydigan servislarda esa katta massiv o'tkinchi cho'qqidan keyin xotirani ushlab turadi. Bu amortizatsiya savoli emas, xotira siyosati.

## Intervyuda

Amortizatsiya intervyuda ikki shaklda keladi: nazariy savol va implementatsiya.

1. "ArrayList/vektor/`push` nega O(1)?" - javob sxemasi: kengayish ikki baravar (yoki g > 1), geometrik yig'indi < 2n, jami < 3n, har push o'rtacha 3 amal. "Eng yomon push O(n), lekin amortizatsiyalangan O(1)" deb ayting.
2. "Amortizatsiya va o'rtacha holat farqi nima?" - ehtimol ishtirok etadimi.
3. "Sig'imni 1 taga oshirsak-chi?" - Theta(n^2) va isbot: 1 + 2 + ... + n.
4. "Qisqartirish qoidasi qanday bo'lishi kerak?" - to'rtdan birida yarmiga, yarmida emas (thrashing).

Klassik masalalar: "Implement Queue using Stacks" (har element ko'pi bilan ikki marta ko'chadi, amortizatsiya), "Design a Dynamic Array / Vector", "Min Stack" variantlari, "Binary counter increment" tahlili, "Design HashMap" (qayta hash). Ko'p xatolar: amortizatsiyani "o'rtacha" deb atash, kengayishda sig'imni konstantaga oshirish, qisqarish chegarasini yarmida qo'yish, push'ning eng yomon narxini O(1) deb aytish.

## Xulosa

- Amortizatsiyalangan tahlil qimmat amalning narxini unga olib kelgan arzon amallar bo'yicha taqsimlaydi: istalgan n ta amal jami T(n), amal boshiga T(n)/n. Bu ehtimolga emas, eng yomon ketma-ketlikka kafolat.
- Ikkilanuvchi massivda nusxalashlar 1 + 2 + 4 + ... < 2n, jami narx 3n dan kam: push amortizatsiyalangan O(1). Uch usul (aggregate, accounting, potential Phi = 2 * length - capacity) bir xil javob beradi.
- Sig'imni konstantaga oshirish (+1, +16) Theta(n^2); ko'paytirish (g > 1) chiziqli, jami nusxalash g/(g - 1) * n dan kam. V8 formulasi old + old/2 + 16: 1.5 baravar (implementatsiya tafsiloti).
- Qisqarish uchun chegaralar orasida bufer qoldiring: to'rtdan birida yarmiga; yarmida qisqartirish thrashing beradi.
- Amortizatsiya o'tkazuvchanlik kafolati: alohida push Theta(n) bo'lishi mumkin va bu kechikishga ta'sir qiladi.
