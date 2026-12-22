---
n: 48
slug: heap-masalalar
title: "Heap masalalari: top-k, k ta ro'yxatni birlashtirish, oqim medianasi"
summary: "Heap'ning uchta klassik qo'llanilishi: oqimdagi eng katta k ta element (hajmi k bo'lgan min-heap, O(n log k)), k ta saralangan ro'yxatni birlashtirish (O(N log k)) va oqim medianasi (ikkita heap, max-heap va min-heap). Hand trace, murakkablik asoslari, quickselect va saralash bilan taqqoslash."
duration: 55
sources:
  - id: sedgewick
    note: "2.4 bo'limi (Priority Queues): oqimdagi M ta eng katta elementni topish masalasi va hajmi M bo'lgan priority queue yechimi; ko'p yo'nalishli merge g'oyasi"
  - id: tih
    note: "Heap mavzusi va intervyu savollari ro'yxati (top-k, merge k lists, median of data stream turidagi masalalar nomlari)"
  - id: cph
    note: "Priority queue bo'limi: heap yordamida eng kichik elementni olish va heap asosidagi C++ priority_queue"
quiz:
  - q: "Oqimdagi eng katta k ta elementni saqlash kerak. Qaysi heap va qanday hajmda?"
    options:
      - "Max-heap, hamma element bilan: ildizda eng kattasi turadi"
      - "Min-heap, hajmi k: ildizda top-k ning eng kichigi turadi"
      - "Max-heap, hajmi k: ildizda chiqariladigan eng kattasi turadi"
      - "Min-heap, hamma element bilan: oxirida k marta pop qilinadi"
    answer: 1
    explain: "Top-k ichidagi eng kichigi chiqib ketadigan nomzod, shuning uchun u ildizda turishi kerak: bu min-heap. Hajm k bo'lgani uchun xotira O(k), har element O(log k). Hamma elementlarni heap'ga solish O(n) xotira va O(n log n) vaqt, ya'ni saralashdan farq qilmaydi. Max-heap k hajmda ildizni (eng kattani) chiqarar edi, bu noto'g'ri element."
  - q: "n = 10^6 ta element oqimidan eng katta k = 10 tasini min-heap bilan topish murakkabligi?"
    options:
      - "O(n log n): barcha elementlar heap'ga kirib, keyin chiqariladi"
      - "O(k log n): faqat k ta element uchun heap amali bajariladi"
      - "O(n): har element faqat ildiz bilan solishtirilib, heap o'zgarmaydi"
      - "O(n log k): har bir element uchun ko'pi bilan O(log k) lik ish qilinadi"
    answer: 3
    explain: "Har bir element uchun ildiz bilan bitta taqqoslash O(1), ildizdan katta bo'lsa pop va push O(log k). Eng yomon holatda (o'suvchi kirish) hammasi almashadi: O(n log k). log2(10) 3.3 ga teng, log2(10^6) esa 20 ga yaqin. O(n) faqat quickselect kabi o'rtacha holat usullarida (27-dars). O(k log n) heap hajmini n deb adashtirishdan chiqadi."
  - q: "Oqim medianasida past qism max-heap'da (3 element), yuqori qism min-heap'da (1 element) bo'lib qoldi. Keyingi qadam?"
    options:
      - "Past heap ildizini yuqori heap'ga ko'chirib, 2 va 2 qilamiz"
      - "Hech narsa qilmaymiz: o'lchamlar farqi 2 gacha ruxsat etiladi"
      - "Yuqori heap ildizini past heap'ga ko'chirib, 4 va 0 qilamiz"
      - "Ikkala heap'ni bitta massivga birlashtirib, qaytadan quramiz"
    answer: 0
    explain: "Invariant: past qism eng ko'pi bilan bitta ortiq elementga ega. 3 va 1 farqi 2 bo'lgani uchun muvozanat buzilgan. Past qismdagi eng katta element o'rta tomonga yaqin, uni yuqori qismga o'tkazish tartibni (past <= yuqori) saqlaydi. Aks tomondagi ko'chirish farqni 4 va 0 ga oshirardi."
  - q: "k ta saralangan ro'yxatda jami N ta element. Heap bilan birlashtirish murakkabligi?"
    options:
      - "O(N log N): barcha elementlar bitta heap'ga solinadi"
      - "O(k log N): heap amallari faqat ro'yxatlar soniga teng"
      - "O(N log k): heap'da ko'pi bilan k ta nomzod turadi"
      - "O(N + k): har element heap'dan O(1) vaqtda chiqadi"
    answer: 2
    explain: "Heap'da har bir ro'yxatning joriy boshi turadi: o'lcham k dan oshmaydi, shuning uchun har pop va push O(log k), jami N ta element uchun N log k. Hamma elementni birlashtirib saralash O(N log N) bo'lardi: ro'yxatlarning saralangani ishlatilmaydi. O(N + k) ikkita ro'yxat uchun (k = 2) to'g'ri keladi, umumiy k uchun emas."
  - q: "Stream'da k = 3 eng katta element heap'da: min-heap [4, 5, 8] (ildiz 4). Yangi element 3 keldi. Nima bo'ladi?"
    options:
      - "3 heap'ga qo'shiladi va yangi ildiz 3 bo'lib qoladi"
      - "Hech narsa: 3 ildizdagi 4 dan kichik, top-3 ga kirmaydi"
      - "Ildizdagi 4 chiqariladi va uning o'rniga 3 qo'yiladi"
      - "Eng katta 8 chiqariladi, 3 qo'shilib, heap qayta quriladi"
    answer: 1
    explain: "3 hozirgi uchinchi eng kattadan kichik, shuning uchun top-3 ga kirmaydi. Heap'ga qo'shilsa ham hajm 4 bo'lib, 3 darhol chiqib ketardi: ortiqcha ish. Yangi element ildizdan katta bo'lgandagina almashtiramiz. k-chi eng katta element doim ildizda."
  - q: "Massiv bir marta berilgan va unda k-chi eng katta elementni topish kerak (oqim emas). Qaysi yo'l o'rtacha holatda eng tez?"
    options:
      - "k marta max-heap'dan pop qilish: har qanday k uchun eng tez yo'l"
      - "Massivni to'liq saralash: O(n log n) o'rtachada eng tez natija"
      - "Quickselect: o'rtacha O(n), massivni joyida qayta tartiblaydi"
      - "Saralanmagan massivda binary search qilish: o'rtacha O(log n)"
    answer: 2
    explain: "Statik massivda quickselect o'rtacha O(n) beradi. k marta pop yoki hajmi k bo'lgan heap ham ishlaydi (n log k), lekin oqim, xotira cheklovi yoki massivni o'zgartirish mumkin emasligida heap qulay. Saralash eng sodda, lekin ortiqcha. Saralanmagan massivda binary search ishlamaydi."
task:
  title: "k ta saralangan ro'yxatni birlashtirish"
  prompt: |
    `mergeKSorted(lists)` funksiyasini yozing: `lists` - o'sish tartibida saralangan sonlar ro'yxatlarining massivi (ba'zi ro'yxatlar bo'sh bo'lishi mumkin). Natija - hamma elementlardan iborat bitta saralangan massiv. Heap yordamida O(N log k) vaqtda ishlang (N - jami elementlar, k - ro'yxatlar soni).

    Cheklovlar: 0 <= k <= 1000, jami N <= 10^5, qiymatlar butun sonlar (manfiy ham bo'lishi mumkin), takrorlar bo'lishi mumkin.

    Misollar:
    - `mergeKSorted([[1, 4, 7], [2, 5], [3, 6, 8]])` -> `[1, 2, 3, 4, 5, 6, 7, 8]`
    - `mergeKSorted([[], [5], []])` -> `[5]`
    - `mergeKSorted([])` -> `[]`
  lang: ts
  starter: |
    function mergeKSorted(lists: number[][]): number[] {
      // Hozir ro'yxatlarni shunchaki ketma-ket yozadi, saralamaydi
      const result: number[] = [];
      for (const list of lists) {
        for (const value of list) result.push(value);
      }
      return result;
    }

    console.log(JSON.stringify(mergeKSorted([[1, 4, 7], [2, 5], [3, 6, 8]])));
  solution: |
    type Entry = { value: number; list: number; index: number };

    function mergeKSorted(lists: number[][]): number[] {
      const heap: Entry[] = [];

      function push(entry: Entry): void {
        heap.push(entry);
        let i = heap.length - 1;
        while (i > 0) {
          const parent = (i - 1) >> 1;
          if (heap[parent].value <= heap[i].value) break;
          [heap[parent], heap[i]] = [heap[i], heap[parent]];
          i = parent;
        }
      }

      function pop(): Entry {
        const top = heap[0];
        const last = heap.pop() as Entry;
        if (heap.length > 0) {
          heap[0] = last;
          let i = 0;
          while (true) {
            const left = 2 * i + 1;
            const right = left + 1;
            let best = i;
            if (left < heap.length && heap[left].value < heap[best].value) best = left;
            if (right < heap.length && heap[right].value < heap[best].value) best = right;
            if (best === i) break;
            [heap[i], heap[best]] = [heap[best], heap[i]];
            i = best;
          }
        }
        return top;
      }

      for (let l = 0; l < lists.length; l++) {
        if (lists[l].length > 0) push({ value: lists[l][0], list: l, index: 0 });
      }
      const result: number[] = [];
      while (heap.length > 0) {
        const { value, list, index } = pop();
        result.push(value);
        if (index + 1 < lists[list].length) push({ value: lists[list][index + 1], list, index: index + 1 });
      }
      return result;
    }

    console.log(JSON.stringify(mergeKSorted([[1, 4, 7], [2, 5], [3, 6, 8]])));
  solutionNotes: |
    - G'oya: heap'da har bir ro'yxatning hali olinmagan eng kichik elementi (qiymat, ro'yxat raqami, indeks) turadi. Ildizni olamiz, natijaga yozamiz va shu ro'yxatning keyingi elementini heap'ga qo'shamiz.
    - Murakkablik: heap hajmi k dan oshmaydi, har bir element bir marta push va bir marta pop qilinadi: O(N log k) vaqt, O(k) qo'shimcha xotira (natijadan tashqari).
    - Nozik joylar: bo'sh ro'yxatni boshida heap'ga qo'shmaslik; k = 0 da bo'sh natija; takroriy qiymatlar (taqqoslash `<=` va `<` farqi muhim emas, lekin almashtirish to'g'ri bo'lishi kerak); ro'yxat tugaganda keyingisini qo'shmaslik.
    - Alternativa: ro'yxatlarni juft-juft birlashtirish (merge sort kabi) ham O(N log k), lekin heap oqim bilan ishlashga qulay.
  checklist:
    - "Bo'sh ro'yxatlar va k = 0 to'g'ri ishlanadi"
    - "Natija saralangan va barcha elementlar saqlangan"
    - "Takrorlar va manfiy sonlar to'g'ri"
    - "Heap hajmi k dan oshmaydi: O(N log k)"
---

## Muammo

Server har soniyada minglab so'rov log'ini yozadi, har birida javob vaqti (ms). Dashboard uchun "eng sekin 10 ta so'rov" kerak. Log'lar oqim: uni xotiraga to'liq yig'ib bo'lmaydi (bir kunda milliardlab qator). Oddiy yechim: hammasini massivga yig'ib saralash va oxirgi 10 tasini olish. Bu O(n log n) vaqt va O(n) xotira. n = 10^9 bo'lsa xotiraga sig'maydi.

Kuzatish: biz 10 ta eng kattani bilishimiz kifoya, qolgan 10^9 - 10 elementning tartibi kerak emas. Har yangi qiymat uchun faqat bitta savol: "u hozirgi top-10 ga kiradimi?" Buning uchun top-10 ichidagi eng kichigini tez bilish kerak, va uni tez almashtirish kerak. Bu aynan min-heap amali (47-dars).

Heap uchta klassik masalani hal qiladi. Ularning umumiy g'oyasi: butun ma'lumotni tartiblash o'rniga tartibning faqat kerakli qismini (eng kichik/katta, joriy bosh elementlar, o'rta) ushlab turish.

1. **Top-k**: oqimda eng katta k ta element. Hajmi k bo'lgan min-heap.
2. **k ta saralangan ro'yxatni birlashtirish**: har bir ro'yxatning joriy boshi heap'da.
3. **Oqim medianasi**: ikkita heap, past yarmi va yuqori yarmi.

Quyida har birini naiv yechim bilan solishtirib ko'ramiz. Hamma kodda 47-darsdagi heap'ning ixcham varianti ishlatiladi: `before(a, b)` `a` `b` dan oldin turishi kerak bo'lsa `true` qaytaradi.

## Asosiy g'oya

### 1. Top-k: eng kattani ushlab turish uchun min-heap

Ilk qarashda "eng katta k ta" uchun max-heap kerak ko'rinadi, lekin aksincha. Min-heap'da hajmi k bo'lgan top-k to'plamini ushlab turamiz, ildizda esa to'plamdagi eng kichigi. Yangi `x` keldi:

- heap hajmi k dan kichik bo'lsa: `push(x)`;
- aks holda `x` ildizdan katta bo'lsa: ildiz top-k dan chiqib ketadi, `x` kiradi (`pop` va `push`);
- aks holda `x` ni tashlab yuboramiz.

Invariant: har qadamdan keyin heap shu paytgacha ko'rilgan elementlar orasidagi eng katta k tasini (yoki hammasini, agar k tadan kam bo'lsa) o'z ichiga oladi. Isbot induksiya bilan: yangi element top-k ga kirsa, u eski top-k'ning eng kichigidan katta bo'lishi shart; bu holda chiqib ketadigan eng kichik element. Aks holda top-k o'zgarmaydi.

Narx: har bir element uchun bitta taqqoslash (O(1)), almashtirish bo'lsa O(log k). Eng yomon holatda (o'suvchi kirish) hamma element almashadi: O(n log k). Xotira O(k). Tasodifiy tartibda almashtirishlar kam: i-element top-k'ga k/i ehtimol bilan kiradi, kutilgan almashtirishlar soni sum_{i=k+1..n} k/i, bu k ln(n/k) ga yaqin. n = 10^5, k = 10 uchun 92 ga yaqin: bu 10^5 ta element ichida juda kam.

Oqimdagi k-chi eng katta element masalasi ("k-th largest in a stream") xuddi shu heap: javob doim ildizda.

### Hand trace

Oqim `4, 1, 7, 3, 8, 5`, k = 3. Min-heap massivi (daraxt tartibida):

| Element | Amal | Heap |
|---|---|---|
| 4 | hajm < 3, push | [4] |
| 1 | hajm < 3, push | [1, 4] |
| 7 | hajm < 3, push | [1, 4, 7] |
| 3 | 3 > ildiz 1: ildiz chiqadi, 3 kiradi (siftUp) | [3, 7, 4] |
| 8 | 8 > ildiz 3: almashadi | [4, 7, 8] |
| 5 | 5 > ildiz 4: almashadi | [5, 8, 7] |

Oxirida heap'da 5, 7, 8 (eng katta uchta), ildiz 5 - uchinchi eng katta element.

```ts run
class Heap<T> {
  private items: T[] = [];
  constructor(private before: (a: T, b: T) => boolean) {}

  get size(): number {
    return this.items.length;
  }

  peek(): T | undefined {
    return this.items[0];
  }

  push(value: T): void {
    this.items.push(value);
    let i = this.items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!this.before(this.items[i], this.items[parent])) break;
      [this.items[i], this.items[parent]] = [this.items[parent], this.items[i]];
      i = parent;
    }
  }

  pop(): T | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop() as T;
    if (this.items.length > 0) {
      this.items[0] = last;
      let i = 0;
      const n = this.items.length;
      while (true) {
        const left = 2 * i + 1;
        const right = left + 1;
        let best = i;
        if (left < n && this.before(this.items[left], this.items[best])) best = left;
        if (right < n && this.before(this.items[right], this.items[best])) best = right;
        if (best === i) break;
        [this.items[i], this.items[best]] = [this.items[best], this.items[i]];
        i = best;
      }
    }
    return top;
  }
}
// Seed'li tasodifiy generator: natija har safar bir xil
function makeRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state;
  };
}

function topK(stream: number[], k: number): { top: number[]; replacements: number } {
  const heap = new Heap<number>((a, b) => a < b);
  let replacements = 0;
  for (const x of stream) {
    if (heap.size < k) {
      heap.push(x);
    } else if (x > (heap.peek() as number)) {
      heap.pop();
      heap.push(x);
      replacements++;
    }
  }
  const top: number[] = [];
  while (heap.size > 0) top.push(heap.pop() as number);
  return { top: top.reverse(), replacements };
}

console.log(JSON.stringify(topK([4, 1, 7, 3, 8, 5], 3)));

const rng = makeRng(2024);
const stream: number[] = [];
for (let i = 0; i < 100000; i++) stream.push(rng() % 1000000);
const result = topK(stream, 10);
const sorted = stream.slice().sort((a, b) => b - a).slice(0, 10);
console.log(`replacements=${result.replacements}`);
console.log(`top=${result.top.join(",")}`);
console.log(`sortBilanTeng=${JSON.stringify(result.top) === JSON.stringify(sorted)}`);
```

```text
{"top":[8,7,5],"replacements":3}
replacements=92
top=999999,999974,999973,999959,999944,999918,999915,999909,999904,999872
sortBilanTeng=true
```

Natijaning birinchi qatori jadval bilan mos: top = [8, 7, 5], almashtirishlar 3 ta (3, 8 va 5 kirganda). 100 000 ta tasodifiy elementda almashtirishlar soni nazariy kutilmaga (92 atrofida) yaqin, saralash bilan natija teng. Chunki heap'da faqat 10 element, katta oqimda ham xotira o'zgarmaydi.

### 2. k ta saralangan ro'yxatni birlashtirish

Masala: k ta saralangan ro'yxat (masalan, k ta serverning vaqt bo'yicha saralangan log'lari), ularni bitta saralangan oqimga birlashtirish. Naiv: hammasini qo'shib saralash, O(N log N) (N - jami elementlar), saralanganlik e'tiborga olinmaydi. Ikki ro'yxatni birlashtirish (merge sort, 23-dars) ikkita pointer bilan O(N) edi; k ta ro'yxat uchun har qadamda k ta bosh orasidan eng kichigini topish kerak. Chiziqli qidiruv O(k), jami O(N k). Heap shu qidiruvni O(log k) ga tushiradi.

Heap'da har bir ro'yxatning joriy boshi turadi: (qiymat, ro'yxat raqami, ro'yxatdagi indeks). Eng kichigini chiqaramiz, natijaga yozamiz, o'sha ro'yxatning keyingi elementini heap'ga qo'shamiz. Heap hajmi k dan oshmaydi, N ta element, har biri bir push va bir pop: O(N log k).

Nega to'g'ri? Har bir ro'yxat saralangan, shuning uchun uning joriy boshi shu ro'yxatda hali olinmagan eng kichigi. Hamma boshlar orasidagi eng kichigi butun qolgan elementlar orasidagi eng kichigi.

```ts run
class Heap<T> {
  private items: T[] = [];
  constructor(private before: (a: T, b: T) => boolean) {}

  get size(): number {
    return this.items.length;
  }

  peek(): T | undefined {
    return this.items[0];
  }

  push(value: T): void {
    this.items.push(value);
    let i = this.items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!this.before(this.items[i], this.items[parent])) break;
      [this.items[i], this.items[parent]] = [this.items[parent], this.items[i]];
      i = parent;
    }
  }

  pop(): T | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop() as T;
    if (this.items.length > 0) {
      this.items[0] = last;
      let i = 0;
      const n = this.items.length;
      while (true) {
        const left = 2 * i + 1;
        const right = left + 1;
        let best = i;
        if (left < n && this.before(this.items[left], this.items[best])) best = left;
        if (right < n && this.before(this.items[right], this.items[best])) best = right;
        if (best === i) break;
        [this.items[i], this.items[best]] = [this.items[best], this.items[i]];
        i = best;
      }
    }
    return top;
  }
}
type Head = { value: number; list: number; index: number };

function mergeLists(lists: number[][], log: string[]): number[] {
  const heap = new Heap<Head>((a, b) => a.value < b.value);
  for (let l = 0; l < lists.length; l++) {
    if (lists[l].length > 0) heap.push({ value: lists[l][0], list: l, index: 0 });
  }
  const result: number[] = [];
  while (heap.size > 0) {
    const head = heap.pop() as Head;
    result.push(head.value);
    const next = head.index + 1;
    if (next < lists[head.list].length) {
      heap.push({ value: lists[head.list][next], list: head.list, index: next });
    }
    log.push(`chiqdi ${head.value} (ro'yxat ${head.list}), heap hajmi ${heap.size}`);
  }
  return result;
}

const log: string[] = [];
const merged = mergeLists([[1, 4, 7], [2, 5], [3, 6, 8]], log);
console.log(merged.join(" "));
console.log(log.join("\n"));
```

```text
1 2 3 4 5 6 7 8
chiqdi 1 (ro'yxat 0), heap hajmi 3
chiqdi 2 (ro'yxat 1), heap hajmi 3
chiqdi 3 (ro'yxat 2), heap hajmi 3
chiqdi 4 (ro'yxat 0), heap hajmi 3
chiqdi 5 (ro'yxat 1), heap hajmi 2
chiqdi 6 (ro'yxat 2), heap hajmi 2
chiqdi 7 (ro'yxat 0), heap hajmi 1
chiqdi 8 (ro'yxat 2), heap hajmi 0
```

Jadvalning har qatori bitta pop. Heap hajmi uchtadan oshmaydi, ro'yxatlardan biri tugasa kamayadi. Oxirgi qadamlarda u 0 ga yetadi.

### 3. Oqim medianasi: ikkita heap

Median saralangan ketma-ketlikning o'rtasi (juft sonda ikkita o'rta elementning o'rtachasi). Elementlar bittalab keladi va har biridan keyin median kerak. Naiv: har safar massivni saralash O(n log n) yoki tartiblangan massivga binary search bilan joy topib kiritish (28-dars): qidirish O(log n), lekin kiritish siljitish O(n). n marta chaqirilsa O(n^2).

Kuzatish: median bilishimiz uchun elementlarni butunlay tartiblash shart emas. Ketma-ketlikni ikki teng yarimga bo'lamiz: past yarmi (kichiklari) va yuqori yarmi (kattalari). Past yarmidagi eng kattasi va yuqori yarmidagi eng kichigi median atrofida. Past yarmida max-heap (ildiz eng kattasi), yuqori yarmida min-heap (ildiz eng kichigi). Invariantlar:

1. past yarmidagi hamma element <= yuqori yarmidagi hamma element;
2. `lower.size` yoki `upper.size` bilan teng, yoki `lower` bitta ko'p.

Median: o'lchamlar teng bo'lsa ikki ildizning o'rtachasi, aks holda `lower` ildizi. Qo'shish: yangi `x` ni `lower` ildizi bilan solishtirib mos yarmga push qilamiz (x <= lower ildizi bo'lsa `lower` ga, aks holda `upper` ga), keyin o'lchamlarni tenglaymiz: `lower` ikkitadan ko'p bo'lib qolsa uning ildizini `upper` ga o'tkazamiz; `upper` `lower` dan ko'p bo'lsa ildizini `lower` ga o'tkazamiz. Har qadam O(log n), median O(1).

Trace: oqim 5, 15, 1, 3, 8, 7.

| x | Amal | lower (max-heap) | upper (min-heap) | median |
|---|---|---|---|---|
| 5 | lower bo'sh, lower ga | {5} | {} | 5 |
| 15 | 15 > 5, upper ga | {5} | {15} | 10 |
| 1 | 1 <= 5, lower ga; o'lchamlar 2 va 1, farq ruxsat etilgan | {5, 1} | {15} | 5 |
| 3 | 3 <= 5, lower ga; o'lchamlar 3 va 1, farq 2: 5 ni upper ga | {3, 1} | {5, 15} | 4 |
| 8 | 8 > 3, upper ga; o'lchamlar 2 va 3, upper ko'p: 5 ni lower ga | {5, 3, 1} | {8, 15} | 5 |
| 7 | 7 > 5, upper ga; o'lchamlar 3 va 3 | {5, 3, 1} | {7, 8, 15} | 6 |

```ts run
class Heap<T> {
  private items: T[] = [];
  constructor(private before: (a: T, b: T) => boolean) {}

  get size(): number {
    return this.items.length;
  }

  peek(): T | undefined {
    return this.items[0];
  }

  push(value: T): void {
    this.items.push(value);
    let i = this.items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!this.before(this.items[i], this.items[parent])) break;
      [this.items[i], this.items[parent]] = [this.items[parent], this.items[i]];
      i = parent;
    }
  }

  pop(): T | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop() as T;
    if (this.items.length > 0) {
      this.items[0] = last;
      let i = 0;
      const n = this.items.length;
      while (true) {
        const left = 2 * i + 1;
        const right = left + 1;
        let best = i;
        if (left < n && this.before(this.items[left], this.items[best])) best = left;
        if (right < n && this.before(this.items[right], this.items[best])) best = right;
        if (best === i) break;
        [this.items[i], this.items[best]] = [this.items[best], this.items[i]];
        i = best;
      }
    }
    return top;
  }
}
class MedianFinder {
  private lower = new Heap<number>((a, b) => a > b); // max-heap
  private upper = new Heap<number>((a, b) => a < b); // min-heap

  add(x: number): void {
    if (this.lower.size === 0 || x <= (this.lower.peek() as number)) this.lower.push(x);
    else this.upper.push(x);
    if (this.lower.size > this.upper.size + 1) this.upper.push(this.lower.pop() as number);
    else if (this.upper.size > this.lower.size) this.lower.push(this.upper.pop() as number);
  }

  median(): number {
    if (this.lower.size === this.upper.size) {
      return ((this.lower.peek() as number) + (this.upper.peek() as number)) / 2;
    }
    return this.lower.peek() as number;
  }
}

const finder = new MedianFinder();
const rows: string[] = [];
for (const x of [5, 15, 1, 3, 8, 7]) {
  finder.add(x);
  rows.push(`add ${x} -> median ${finder.median()}`);
}
console.log(rows.join("\n"));
```

```text
add 5 -> median 5
add 15 -> median 10
add 1 -> median 5
add 3 -> median 4
add 8 -> median 5
add 7 -> median 6
```

Chiqish jadval bilan mos. Oxirgi qatorda lower = {5, 3, 1}, upper = {7, 8, 15}: o'lchamlar teng, median (5 + 7) / 2 = 6. Medianlar ketma-ketligi 5, 10, 5, 4, 5, 6: har bir element qo'shilgach O(log n) da yangilanadi.

## Chuqurroq: murakkablik, chegaralar va variantlar

### Top-k: heap, saralash va quickselect

Uch usul va ularning o'rni:

- **Saralash**: O(n log n) vaqt, massiv xotirada bo'lishi kerak; eng sodda, kichik n da yetarli.
- **Hajmi k bo'lgan heap**: O(n log k) vaqt, O(k) xotira; oqim va katta n uchun yagona mantiqiy yo'l, k n ga yaqin bo'lsa saralashdan farq qilmaydi.
- **Quickselect** (27-dars): o'rtacha O(n), massiv xotirada va o'zgartirilishi mumkin; faqat k-chi elementni (yoki top-k ni tartibsiz) beradi.

Eng kichik k ta uchun hammasini teskari: max-heap hajmi k, ildiz top-k ichidagi eng kattasi.

### Murakkablik "log k" aniqligi

Hajmi k bo'lgan heap'ning balandligi floor(log2 k) ga teng, shuning uchun push va pop log k bo'ladi. Bu k = 10 uchun 3 ga yaqin, n = 10^6 da log n = 20 ga nisbatan 6-7 baravar kam. k n ga yaqin bo'lganda (masalan, n/2) yutuq yo'qoladi. Tezlik yutug'i k ning kichikligidan.

### Takroriy qiymatlar va juftlar

Elementlar (qiymat, id) juftligi bo'lsa, comparator bilan qiymatni solishtiramiz, teng qiymatlarda id bo'yicha farqlash natijani izchil qiladi. "Eng ko'p uchraydigan k ta so'z" masalasi: avval hash table bilan sanaymiz (15-dars), keyin (soni, so'z) juftlari bo'yicha hajmi k bo'lgan min-heap.

### Merge: pointer va heap

k = 2 bo'lsa ikki pointer oddiy va tez. k katta bo'lsa heap yoki juft-juft birlashtirish (daraxt ko'rinishida): ikkalasi ham O(N log k). Heap oqim bilan ishlashga qulay, chunki hamma ro'yxat xotirada bo'lishi shart emas, faqat joriy bosh.

### Median: boshqa yo'llar

Ikkita heap olib tashlashni (ma'lum elementni) qo'llamaydi, chunki heap'dan o'zboshimchalik bilan o'chirish qimmat; sliding window medianasi uchun (oyna siljiganda element chiqadi) lazy deletion yoki tartiblangan daraxt kerak (46-dars). Qiymatlar kichik oraliqda (masalan, 0-100) bo'lsa, sanagich massivi yetadi. Tartiblangan massivga binary search bilan kiritish massiv siljitish tufayli O(n), lekin kichik n va xotira zichligi uchun amalda tez bo'lishi mumkin: o'lchang.

## Misol: k ta saralangan ro'yxatni birlashtirish

Yuqorida heap'ni uchta masalada ko'rdik. Endi birlashtirishni sifatli funksiya sifatida o'zingiz yozasiz: u 47-darsdagi `MinHeap` g'oyasini ishlatadi, lekin heap'da oddiy son emas, (qiymat, ro'yxat, indeks) yozuvi turadi.

### Mashq: k ta saralangan ro'yxatni birlashtirish

`mergeKSorted(lists)` yozing: saralangan ro'yxatlar massivi kirishda, saralangan bitta massiv chiqishda.

```ts run
function mergeKSorted(lists: number[][]): number[] {
  // Hozir ro'yxatlarni shunchaki ketma-ket yozadi, saralamaydi
  const result: number[] = [];
  for (const list of lists) {
    for (const value of list) result.push(value);
  }
  return result;
}

console.log(JSON.stringify(mergeKSorted([[1, 4, 7], [2, 5], [3, 6, 8]])));
```

```ts test
function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s;
  };
}
const same = (a: number[], b: number[]) => JSON.stringify(a) === JSON.stringify(b);

check("uchta ro'yxat birlashadi", () => same(mergeKSorted([[1, 4, 7], [2, 5], [3, 6, 8]]), [1, 2, 3, 4, 5, 6, 7, 8]));
check("k = 0: bo'sh natija", () => same(mergeKSorted([]), []));
check("bo'sh ro'yxatlar aralash", () => same(mergeKSorted([[], [5], []]), [5]));
check("hamma ro'yxat bo'sh", () => same(mergeKSorted([[], [], []]), []));
check("bitta ro'yxat o'zgarmaydi", () => same(mergeKSorted([[1, 2, 2, 9]]), [1, 2, 2, 9]));
check("takrorlar va manfiy sonlar", () => same(mergeKSorted([[-5, -1, 3], [-5, 0, 3], [3]]), [-5, -5, -1, 0, 3, 3, 3]));
check("kirish massivlari o'zgartirilmaydi", () => {
  const input = [[1, 3], [2, 4]];
  mergeKSorted(input);
  return JSON.stringify(input) === "[[1,3],[2,4]]";
});
check("1000 ta ro'yxat, jami 10^5 element: saralangan va to'liq", () => {
  const next = rng(11);
  const lists: number[][] = [];
  const all: number[] = [];
  for (let l = 0; l < 1000; l++) {
    const list: number[] = [];
    for (let i = 0; i < 100; i++) list.push((next() % 2001) - 1000);
    list.sort((a, b) => a - b);
    lists.push(list);
    for (const v of list) all.push(v);
  }
  all.sort((a, b) => a - b);
  return same(mergeKSorted(lists), all);
});
```

Tahlil: boshida har bir bo'sh bo'lmagan ro'yxatning birinchi elementini heap'ga qo'yamiz (k ta), keyin N marta ildizni olib, shu ro'yxatning keyingi elementini qo'shamiz. Heap hajmi k dan oshmaydi, shuning uchun har bir amal O(log k). Hamma ro'yxatni birlashtirib saralash ham to'g'ri natija beradi, lekin saralanganlikdan foydalanmaydi va O(N log N) bo'ladi.

## Qachon qo'llamaslik kerak

- **n kichik yoki bir martalik hisob.** 1000 elementdan top-10 uchun `sort` yetadi va qisqaroq: kodning soddaligi tezlikdan muhimroq bo'lishi mumkin.
- **k = 1 yoki k = n.** k = 1 da eng kattasi uchun bitta o'tish `Math.max`; k = n da saralash.
- **Massiv xotirada va statik, faqat k-chi element kerak.** Quickselect o'rtacha O(n) beradi (27-dars), heap O(n log k).
- **Qiymatlar kichik oraliqda.** Sanagich massivi (counting sort, 26-dars) O(n + oraliq) vaqtda median va top-k beradi.
- **Ma'lum elementni o'chirish yoki oyna medianasi kerak bo'lsa.** Oddiy heap'dan o'zboshimchalik bilan o'chirish O(n); lazy deletion yoki tartiblangan daraxt kerak.
- **Tartib barqarorligi muhim bo'lsa.** Heap teng elementlar tartibini saqlamaydi; juftlikka ketma-ket raqam qo'shing.

## Intervyuda

Tanib olish belgilari: "k ta eng katta/kichik/eng ko'p/eng yaqin", "oqim (stream)", "doim o'rtacha/median kerak", "bir nechta saralangan ro'yxat". "Ketma-ket kelayotgan", "xotiraga sig'maydi" so'zlari heap'ni, "to'g'ridan-to'g'ri k-chi" esa quickselect'ni eslatishi kerak.

Masala nomlari: "Kth Largest Element in an Array", "Kth Largest Element in a Stream", "Top K Frequent Elements", "K Closest Points to Origin", "Merge k Sorted Lists", "Find Median from Data Stream", "Sliding Window Median", "Task Scheduler", "Reorganize String".

Ko'p qilinadigan xatolar: top-k eng kattalar uchun max-heap olish (to'g'risi min-heap), heap'ga hamma elementni solib hajmni cheklamaslik, medianda o'lcham invariantini buzish (har qo'shishdan keyin tenglash), juft va toq sonli holatlarda medianni noto'g'ri hisoblash, bo'sh ro'yxatni birlashtirishda indeks xatosi. Murakkablikni aytganda k va n ni farqlang: O(n log k), O(N log k), median qo'shish O(log n).

## Xulosa

- Top-k eng katta elementlar uchun hajmi k bo'lgan min-heap ishlatiladi: ildiz top-k ichidagi eng kichigi, yangi element undan katta bo'lsagina almashadi. Vaqt O(n log k), xotira O(k), oqimda ishlaydi.
- k ta saralangan ro'yxatni birlashtirishda heap'da har bir ro'yxatning joriy boshi turadi: har bir element bir push va bir pop, jami O(N log k).
- Oqim medianasi uchun past yarmi max-heap'da, yuqori yarmi min-heap'da; o'lchamlar farqi 1 dan oshmaydi. Qo'shish O(log n), median O(1).
- Heap tartibning faqat kerakli qismini (eng chekka element) saqlaydi: shu sabab saralashdan arzon.
- Statik massivda k-chi element uchun quickselect (o'rtacha O(n)) va qiymat oralig'i kichik bo'lsa sanagich massivi heap'dan yaxshiroq bo'lishi mumkin.
