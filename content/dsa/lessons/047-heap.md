---
n: 47
slug: heap
title: "Heap va priority queue: implementatsiya"
summary: "Priority queue uchun massivda saqlanadigan binary heap: heap xossasi, ota-bola indekslari, siftUp va siftDown, push va pop O(log n), bottom-up heapify O(n) isboti, taqqoslashlar soni tajribasi, heap va BST farqi, comparator bilan max-heap va yangilash muammosi."
duration: 55
sources:
  - id: clrs
    note: "Heapsort bobi: binary heap massivda, MAX-HEAPIFY va BUILD-MAX-HEAP, qurish O(n) isboti; priority queue bo'limi"
  - id: sedgewick
    note: "2.4 bo'limi (Priority Queues): swim va sink operatsiyalari, MinPQ/MaxPQ, indexed priority queue g'oyasi"
  - id: cph
    note: "Priority queue bo'limi: heap asosidagi C++ priority_queue, push va pop murakkabligi"
quiz:
  - q: "0-asosli massivda saqlangan binary heap'da 6-indeksdagi elementning ota-onasi qaysi indeksda?"
    options:
      - "5"
      - "3: ota doim i / 2 deb hisoblanadi"
      - "2"
      - "1"
    answer: 2
    explain: "0-asosli indekslashda ota = floor((i - 1) / 2) = floor(5 / 2) = 2, bolalar 2i + 1 va 2i + 2 (2-indeksning bolalari 5 va 6). i / 2 formulasi 1-asosli massivga tegishli; uni 0-asosli massivda ishlatsak 6 ning otasi 3 chiqadi, 3 ning bolalari esa 7 va 8 bo'ladi: tuzilma buziladi."
  - q: "n ta elementli massivdan heap qurishning ikki usuli: (A) n marta push, (B) pastdan yuqoriga heapify (oxirgi ichki tugundan 0 gacha siftDown). Murakkabligi?"
    options:
      - "(A) O(n log n), (B) O(n): pastki tugunlar ko'p, yo'li qisqa"
      - "Ikkalasi O(n log n): har element log n qadam yurishi mumkin"
      - "(A) O(n), (B) O(n log n): siftDown ikki bolani solishtiradi"
      - "Ikkalasi O(n): heap qurishda ko'p element joyidan qimirlamaydi"
    answer: 0
    explain: "Balandligi h bo'lgan tugunlar n / 2^(h+1) dan ko'p emas, ularning siftDown narxi h ga mutanosib, yig'indi n * sum(h / 2^(h+1)) = O(n). n marta push esa eng yomon holatda (kamayuvchi kirish) har bir element ildizgacha ko'tariladi: Theta(n log n). (B) usul ham eng yomon holatda chiziqli."
  - q: "siftDown'da faqat chap bola bilan taqqoslab, chap bola kichik bo'lsa almashtirish, aks holda to'xtash tuzilgan. Qaysi holatda heap xossasi buziladi?"
    options:
      - "Heap'da faqat ildiz bo'lib, uning birorta ham bolasi bo'lmasa"
      - "Hamma elementlar o'zaro teng bo'lib, chap bola otasidan kichik bo'lmasa"
      - "Elementlar soni 2 ta bo'lib, ildizning faqat chap bolasi bo'lsa"
      - "Ildiz 5, chap bola 3, o'ng bola 1: 3 ildizga chiqib, 1 pastda qoladi"
    answer: 3
    explain: "siftDown ikkala bolaning kichigini tanlashi shart. Misolda ildiz 3 bo'lib qoladi, o'ng bola 1 esa undan kichik: min-heap xossasi buzildi. Bitta element, ikkita element (faqat chap bola bor) va teng elementlar holatlarida xato ko'rinmaydi, shuning uchun bunday xato oddiy testlardan o'tib ketadi."
  - q: "Min-heap'da berilgan qiymat bor-yo'qligini tekshirish qancha vaqt oladi va nega?"
    options:
      - "O(log n): ildizdan binary search kabi bitta yo'l bo'ylab tushamiz"
      - "O(n): aka-ukalar orasida tartib yo'q, qayoqqa borishni bilmaymiz"
      - "O(1): ildizda eng kichigi turadi, qolganlari indeksidan topiladi"
      - "O(log n): balandlik log n, har sathda bitta tugunni ko'rish yetadi"
    answer: 1
    explain: "Heap xossasi faqat ota va bola orasida: ota <= bola. Chap va o'ng qism orasida hech qanday munosabat yo'q, shuning uchun qiymat qaysi tomonda ekanini bilmaymiz. Balandlik log n bo'lgani bilan hamma tugunlarni ko'rishga to'g'ri kelishi mumkin. Tartiblangan qidiruv BST'ning ishi."
  - q: "Faqat min-heap bor, lekin eng katta elementni tez-tez olish kerak. Eng to'g'ri yechim?"
    options:
      - "Har safar massivni teskari aylantirib, oxirgi elementni ildizga chiqaramiz"
      - "Hamma elementni qo'shib bo'lgach, heap massivini har so'rovda saralaymiz"
      - "pop'ni oxirigacha takrorlab, eng oxirgi chiqqan elementni javob qilamiz"
      - "Comparator'ni teskari qilamiz yoki sonlarni -x ko'rinishida saqlab boramiz"
    answer: 3
    explain: "Heap xossasi comparator orqali aniqlanadi: taqqoslashni teskari qilsak, xuddi shu kod max-heap bo'ladi. -x usuli sonlar uchun ishlaydi. Massivni teskari aylantirish heap'ni buzadi (ota-bola munosabati o'zgaradi), saralash esa heap'ning ma'nosini yo'qotadi (O(n log n) va dinamik emas), oxirgi pop esa eng katta elementni bermaydi."
  - q: "Min-heap'ga 1, 2, 3, ..., n (o'sish tartibida) elementlarni ketma-ket push qilamiz. Jami siftUp almashtirishlari soni?"
    options:
      - "0: har yangi element otasidan katta va joyida qoladi"
      - "n log n atrofida: har bir element ildizgacha ko'tariladi"
      - "n / 2 atrofida: har ikkinchi element bir sath ko'tariladi"
      - "n^2 atrofida: har element oldingilarning bari bilan almashadi"
    answer: 0
    explain: "Yangi element massiv oxiriga qo'yiladi va u allaqachon qo'yilgan hamma elementdan katta, shuning uchun ota-onasi undan kichik va siftUp birinchi taqqoslashdayoq to'xtaydi. Teskari tartibda (n, n-1, ..., 1) har bir yangi element ildizgacha ko'tariladi va jami n log n tartibida almashtirish bo'ladi. Heap'ning narxi kirish tartibiga bog'liq: eng yomon va o'rtacha holat farq qiladi."
task:
  title: "MinHeap.pop: siftDown bilan"
  prompt: |
    Quyida generic `MinHeap<T>` sinfi berilgan: `push` (siftUp bilan) tayyor. `pop()` metodini yozing: u eng kichik elementni (ildizni) olib tashlab qaytarsin va heap xossasini O(log n) da tiklasin. Heap bo'sh bo'lsa `undefined` qaytarsin.

    Sinf konstruktori `less(a, b)` funksiyasini oladi: `a` `b` dan oldin turishi kerak bo'lsa `true`. Massiv 0-asosli, ota = (i - 1) >> 1, bolalar 2i + 1 va 2i + 2.

    Cheklovlar: n <= 10^5 push va pop; elementlar takrorlanishi mumkin.

    Misollar:
    - 5, 3, 8, 1 push qilinsa, ketma-ket pop: `1, 3, 5, 8`
    - bo'sh heap'da `pop()` -> `undefined`
  lang: ts
  starter: |
    class MinHeap<T> {
      private items: T[] = [];
      constructor(private less: (a: T, b: T) => boolean) {}

      get size(): number {
        return this.items.length;
      }

      push(value: T): void {
        this.items.push(value);
        let i = this.items.length - 1;
        while (i > 0) {
          const parent = (i - 1) >> 1;
          if (!this.less(this.items[i], this.items[parent])) break;
          [this.items[i], this.items[parent]] = [this.items[parent], this.items[i]];
          i = parent;
        }
      }

      pop(): T | undefined {
        // Hozir birinchi elementni olib tashlaydi, heap xossasini tiklamaydi
        return this.items.shift();
      }
    }

    const heap = new MinHeap<number>((a, b) => a < b);
    for (const x of [5, 3, 8, 1]) heap.push(x);
    console.log(heap.pop(), heap.pop(), heap.pop(), heap.pop());
  solution: |
    class MinHeap<T> {
      private items: T[] = [];
      constructor(private less: (a: T, b: T) => boolean) {}

      get size(): number {
        return this.items.length;
      }

      push(value: T): void {
        this.items.push(value);
        let i = this.items.length - 1;
        while (i > 0) {
          const parent = (i - 1) >> 1;
          if (!this.less(this.items[i], this.items[parent])) break;
          [this.items[i], this.items[parent]] = [this.items[parent], this.items[i]];
          i = parent;
        }
      }

      pop(): T | undefined {
        if (this.items.length === 0) return undefined;
        const top = this.items[0];
        const last = this.items.pop() as T;
        if (this.items.length === 0) return top;
        this.items[0] = last;
        let i = 0;
        const n = this.items.length;
        while (true) {
          const left = 2 * i + 1;
          const right = left + 1;
          let smallest = i;
          if (left < n && this.less(this.items[left], this.items[smallest])) smallest = left;
          if (right < n && this.less(this.items[right], this.items[smallest])) smallest = right;
          if (smallest === i) break;
          [this.items[i], this.items[smallest]] = [this.items[smallest], this.items[i]];
          i = smallest;
        }
        return top;
      }
    }

    const heap = new MinHeap<number>((a, b) => a < b);
    for (const x of [5, 3, 8, 1]) heap.push(x);
    console.log(heap.pop(), heap.pop(), heap.pop(), heap.pop());
  solutionNotes: |
    - G'oya: ildizni saqlab olamiz, massivning oxirgi elementini ildizga qo'yamiz (shakl to'liq daraxt bo'lib qoladi) va siftDown qilamiz: har qadamda ikkala bola va joriy tugunning eng kichigini topib, u joriy tugun bo'lmasa almashtiramiz.
    - Murakkablik: siftDown balandlik bo'yicha, ya'ni O(log n); xotira O(1) qo'shimcha.
    - Nozik joylar: bitta element qolganda (pop dan keyin bo'sh) ildizga qayta yozmaslik; o'ng bola mavjudligini (`right < n`) tekshirish; ikkala bolani joriy tugun bilan solishtirish (faqat chap bolani emas); takroriy qiymatlarda `less` qat'iy bo'lgani uchun keraksiz almashtirish bo'lmaydi.
  checklist:
    - "Bo'sh heap'da pop undefined qaytaradi"
    - "Bitta elementli heap'da pop elementni qaytaradi va size 0 bo'ladi"
    - "Ketma-ket pop'lar saralangan tartibda qaytaradi"
    - "Takroriy qiymatlar yo'qolmaydi"
    - "10^5 element tez ishlaydi (siftDown O(log n))"
---

## Muammo

Tasklarni ishga tushiruvchi sodda planirovshchik yozyapsiz. Har bir taskning ustuvorligi (priority) bor, tizim har safar eng ustuvorini ajratib oladi. Yangi tasklar doim kelib turadi. Kerak bo'lgan tuzilma: `push(task)` va `pop()` (eng kichik qiymatli elementni olib tashlab qaytaradi). Bunday tuzilma priority queue deyiladi. U Dijkstra algoritmida (58-dars), top-k masalalarida (48-dars), hodisalar simulyatsiyasida va intervallarni birlashtirishda uchraydi.

Eng sodda yechim: tasklar oddiy massivda, `pop` uchun butun massivni ko'rib eng kichigini topamiz. `push` O(1), `pop` O(n). n ta task qo'shib hammasini olsak, taqqoslashlar soni (n-1) + (n-2) + ... + 0 = n(n-1)/2. Yoki massivni tartiblangan holda saqlaymiz: `pop` O(1), lekin `push` o'rnini topib siljitish O(n). Qaysi usul bo'lmasin, bitta operatsiya O(n). n = 10^5 uchun umumiy ish 5 * 10^9 qadamga yaqin.

```ts run
// Sodda priority queue: tartibsiz massiv, pop uchun chiziqli qidiruv
function naiveDrain(values: number[]): { order: number[]; comparisons: number } {
  const items = values.slice();
  const order: number[] = [];
  let comparisons = 0;
  while (items.length > 0) {
    let best = 0;
    for (let i = 1; i < items.length; i++) {
      comparisons++;
      if (items[i] < items[best]) best = i;
    }
    order.push(items[best]);
    items[best] = items[items.length - 1];
    items.pop();
  }
  return { order, comparisons };
}

for (const n of [1000, 2000, 4000]) {
  const values: number[] = [];
  for (let i = 0; i < n; i++) values.push((i * 7919) % n);
  const result = naiveDrain(values);
  console.log(`n=${n} comparisons=${result.comparisons} first=${result.order.slice(0, 5).join(",")}`);
}
```

```text
n=1000 comparisons=499500 first=0,1,2,3,4
n=2000 comparisons=1999000 first=0,1,2,3,4
n=4000 comparisons=7998000 first=0,1,2,3,4
```

n ikki baravar oshganda taqqoslashlar to'rt baravar o'sdi: kvadratik. Bu orada biz to'liq tartibni (barcha elementlarni saralangan holda) ham hosil qilmadik, har safar faqat eng kichigi kerak bo'ldi. Savol: har safar faqat bitta eng kichik elementni topish uchun nega butun massivni ko'rishimiz kerak? Heap shu savolga javob beradi: ichki tartibni to'liq saqlamay, faqat "eng kichigi doim yuqorida" degan yengil tartibni saqlaydi.

## Asosiy g'oya

### Heap xossasi

Binary heap shaklan to'liq binary daraxt: hamma daraja to'la, oxirgi daraja chapdan o'ngga to'lgan. Qiymatlar bo'yicha esa min-heap xossasi: har bir tugun o'z bolalaridan kichik yoki teng. Bundan ildiz butun daraxtdagi eng kichik, degan xulosa chiqadi (ildizdan har qanday tugungacha yo'lda qiymatlar kamaymaydi). Aka-ukalar orasida hech qanday tartib talab qilinmaydi: bu BST'dan (43-dars) asosiy farq. BST har bir tugun uchun "chapi kichik, o'ngi katta" deydi va shuning uchun qidirish bor. Heap kamroq va'da beradi, shuning uchun arzonroq.

To'liq daraxt shakli massivda uzluksiz saqlanadi, ko'rsatkichlar kerak emas. 0-asosli massivda `i` indeksdagi tugun uchun:

- ota-ona: `(i - 1) >> 1` (ya'ni `floor((i - 1) / 2)`),
- chap bola: `2i + 1`, o'ng bola: `2i + 2`.

Tekshirish: 2-indeks bolalari 5 va 6, 6 ning otasi (6 - 1) >> 1 = 2. Massivdagi tartib daraxtni darajama-daraja (BFS, 40-dars) o'qigandagi tartib. Shu sababli heap xotirada zich joylashadi va cache uchun qulay (6-dars).

```mermaid
graph TD
  A["0: 1"] --> B["1: 3"]
  A --> C["2: 2"]
  B --> D["3: 7"]
  B --> E["4: 4"]
  C --> F["5: 9"]
  C --> G["6: 5"]
```

Massiv: `[1, 3, 2, 7, 4, 9, 5]`. Har bir ota bolalaridan kichik: 1 <= 3, 2; 3 <= 7, 4; 2 <= 9, 5.

### Ikki asosiy qadam: siftUp va siftDown

Daraxtning shakli doim to'liq, shuning uchun o'zgartirish faqat massivning oxirida bo'ladi. Qiymatlarning munosabatini esa quyidagi ikki amal tiklaydi.

**siftUp (push).** Yangi element massiv oxiriga qo'yiladi (shakl to'liq bo'lib qoladi). Agar u otasidan kichik bo'lsa, ota bilan almashtiramiz va yana tekshiramiz, otasidan katta yoki teng bo'lguncha yoki ildizga yetguncha. Har almashtirish bitta daraja yuqoriga, shuning uchun qadamlar soni balandlikdan oshmaydi: floor(log2 n). Nega to'g'ri? Almashtirishdan oldin heap xossasi "yangi tugundan tashqari" hamma joyda bajarilgan. Yangi element o'rniga yuqoridagi ota tushsa, u eski bolalaridan kichik (chunki yangi element ota'dan kichik edi, ota esa o'z boshqa bolasidan kichik edi), shuning uchun xossa saqlanadi.

**siftDown (pop).** Ildizni qaytaramiz. Bo'sh joyni to'ldirish uchun massivning oxirgi elementini ildizga ko'chiramiz (shakl to'liq qoladi). Endi u katta bo'lishi mumkin. Joriy tugun va uning ikkala bolasidan eng kichigini tanlaymiz: agar u joriy tugun bo'lsa, tamom; aks holda joriy tugunni o'sha bola bilan almashtirib, pastga tushamiz. Eng kichik bolani tanlash shart: boshqa bola ota bo'lib qolsa, undan kichik bo'lib qolmasligi kerak. Yana balandlik bo'yicha O(log n).

Demak push va pop O(log n), `peek` (ildizga qarash) O(1). Taqqoslash uchun naiv massivda pop O(n) edi.

### Trace

Min-heap'ga 5, 3, 8, 1, 9, 2 ni ketma-ket qo'shib, keyin ikki marta pop qilamiz.

| Qadam | Amal | Massiv |
|---|---|---|
| 1 | push 5 | [5] |
| 2 | push 3: ota 5 > 3, almashadi | [3, 5] |
| 3 | push 8: ota 3 < 8 | [3, 5, 8] |
| 4 | push 1: ota 5, keyin 3, ikkala almashtirish | [1, 3, 8, 5] |
| 5 | push 9: ota 3 < 9 | [1, 3, 8, 5, 9] |
| 6 | push 2: ota 8 > 2, almashadi; ota 1 < 2 | [1, 3, 2, 5, 9, 8] |
| 7 | pop: 1 qaytadi, oxirgi 8 ildizga; bolalar 3, 2, eng kichigi 2 bilan almashadi | [2, 3, 8, 5, 9] |
| 8 | pop: 2 qaytadi, oxirgi 9 ildizga; bolalar 3, 8: 3 bilan almashadi, keyin 9 ning bolasi 5 kichik, almashadi | [3, 5, 8, 9] |

Quyidagi kod xuddi shu ketma-ketlikni bajaradi va massivni har qadamdan keyin chop etadi.

```ts run
class MinHeap {
  items: number[] = [];

  push(value: number): void {
    this.items.push(value);
    let i = this.items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.items[parent] <= this.items[i]) break;
      [this.items[parent], this.items[i]] = [this.items[i], this.items[parent]];
      i = parent;
    }
  }

  pop(): number | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop() as number;
    if (this.items.length > 0) {
      this.items[0] = last;
      this.siftDown(0);
    }
    return top;
  }

  private siftDown(start: number): void {
    const n = this.items.length;
    let i = start;
    while (true) {
      const left = 2 * i + 1;
      const right = left + 1;
      let smallest = i;
      if (left < n && this.items[left] < this.items[smallest]) smallest = left;
      if (right < n && this.items[right] < this.items[smallest]) smallest = right;
      if (smallest === i) return;
      [this.items[i], this.items[smallest]] = [this.items[smallest], this.items[i]];
      i = smallest;
    }
  }
}

const heap = new MinHeap();
for (const x of [5, 3, 8, 1, 9, 2]) {
  heap.push(x);
  console.log(`push ${x}: ${JSON.stringify(heap.items)}`);
}
for (let k = 0; k < 2; k++) {
  const top = heap.pop();
  console.log(`pop ${top}: ${JSON.stringify(heap.items)}`);
}
```

```text
push 5: [5]
push 3: [3,5]
push 8: [3,5,8]
push 1: [1,3,8,5]
push 9: [1,3,8,5,9]
push 2: [1,3,2,5,9,8]
pop 1: [2,3,8,5,9]
pop 2: [3,5,8,9]
```

Natija jadval bilan mos: pop'dan keyin ildiz yangi eng kichik element. Takroriy pop elementlarni o'sish tartibida beradi: bu heap sort'ning mohiyati (25-dars).

## Chuqurroq: qurish O(n), nozik joylar va variantlar

### Massivdan heap qurish: n ta push kerak emas

Massiv tayyor bo'lsa, uni heap'ga aylantirishning ikki yo'li bor. Birinchisi: n marta `push`. Eng yomon holatda (kamayuvchi kirish) har yangi element ildizgacha ko'tariladi, jami Theta(n log n). Ikkinchisi: pastdan yuqoriga `heapify`. Oxirgi ichki tugundan (indeks `floor(n/2) - 1`) ildizgacha har bir tugun uchun `siftDown` chaqiramiz. Barglar allaqachon (bir elementli) heap, ularni o'tkazib yuboramiz. Tugunni ko'rganimizda uning ikkala qismi heap bo'lgani uchun `siftDown` to'g'ri ishlaydi.

Nima uchun O(n)? Balandligi `h` bo'lgan tugunlar (h = o'zidan eng uzoq bargigacha masofa) ko'pi bilan `ceil(n / 2^(h+1))` ta, ularning siftDown narxi ko'pi bilan `h` almashtirish. Jami ish ko'pi bilan `n * (0/2 + 1/4 + 2/8 + 3/16 + ...)` tartibida: bu `n * sum h / 2^(h+1)` qatori, uning yig'indisi 1 ga teng (sum h / 2^h = 2). Demak ish O(n). Intuitsiya: tugunlarning yarmi barg (nol ish), to'rtdan biri bir daraja ko'tariladi, va hokazo: katta masofa faqat kam tugunga to'g'ri keladi. Quyidagi tajriba ikkala usulni taqqoslaydi.

```ts run
// Seed'li tasodifiy generator: natija har safar bir xil
function makeRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state;
  };
}

function siftUp(a: number[], start: number, counter: { n: number }): void {
  let i = start;
  while (i > 0) {
    const parent = (i - 1) >> 1;
    counter.n++;
    if (a[parent] <= a[i]) return;
    [a[parent], a[i]] = [a[i], a[parent]];
    i = parent;
  }
}

function siftDown(a: number[], start: number, size: number, counter: { n: number }): void {
  let i = start;
  while (true) {
    const left = 2 * i + 1;
    const right = left + 1;
    let smallest = i;
    if (left < size) {
      counter.n++;
      if (a[left] < a[smallest]) smallest = left;
    }
    if (right < size) {
      counter.n++;
      if (a[right] < a[smallest]) smallest = right;
    }
    if (smallest === i) return;
    [a[i], a[smallest]] = [a[smallest], a[i]];
    i = smallest;
  }
}

for (const n of [1000, 10000, 100000]) {
  const rng = makeRng(42);
  const data: number[] = [];
  for (let i = 0; i < n; i++) data.push(rng() % 1000000);

  const pushed: number[] = [];
  const pushCount = { n: 0 };
  for (const x of data) {
    pushed.push(x);
    siftUp(pushed, pushed.length - 1, pushCount);
  }

  const built = data.slice();
  const buildCount = { n: 0 };
  for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(built, i, n, buildCount);

  // kamayuvchi kirishda n marta push
  const worst: number[] = [];
  const worstCount = { n: 0 };
  for (let x = n; x >= 1; x--) {
    worst.push(x);
    siftUp(worst, worst.length - 1, worstCount);
  }
  console.log(`n=${n} push=${pushCount.n} heapify=${buildCount.n} pushDescending=${worstCount.n}`);
}
```

```text
n=1000 push=2230 heapify=1863 pushDescending=7987
n=10000 push=22718 heapify=18770 pushDescending=113631
n=100000 push=227934 heapify=187894 pushDescending=1468946
```

Heapify taqqoslashlari n ning 2 baravaridan oshmaydi (har tugunda ko'pi bilan ikkita taqqoslash, ko'p tugun esa pastki darajalarda). Tasodifiy kirishda n marta push biroz ko'proq taqqoslash qiladi (n = 100000 da 227 934 ga qarshi 187 894), kamayuvchi kirishda esa ancha ko'p: n = 100000 da 1 468 946, bu n log2 n = 1.7 * 10^6 ga yaqin. Bu amalda: massiv tayyor bo'lsa heap'ni O(n) da quring. Aynan shu sikl heap sort'ning (25-dars) birinchi bosqichi.

### Takroriy qiymatlar va barqarorlik

Heap barqaror emas: teng ustuvorlikdagi tasklar kirish tartibida chiqishiga kafolat yo'q. Agar tartib kerak bo'lsa, kalitga ketma-ket raqam qo'shamiz: `(priority, sequenceNumber)` juftligi comparator bilan taqqoslanadi. Bu 31-darsdagi comparator naqshining davomi.

### Max-heap va comparator

Heap xossasi `less(a, b)` funksiyasi bilan beriladi. Teskari taqqoslash (`a > b`) max-heap beradi. Sonlar uchun yana bir usul: qiymatning ishorasini o'zgartirib (`-x`) min-heap'ga solamiz va chiqarganda yana ishorani o'zgartiramiz. JavaScript'da tayyor priority queue yo'q (`Array` va `Map` bor, lekin heap yo'q), shuning uchun intervyuda uni o'zingiz yozasiz; qisqa implementatsiya yodda turishi kerak.

### Yangilash va o'chirish

Heap'da berilgan elementni topish O(n): aka-ukalar orasida tartib yo'q, qiymat qaysi tomonda ekanini bilmaymiz. Shuning uchun "ustuvorlikni o'zgartirish" (decrease-key) oddiy heap'da qimmat. Ikkita yechim: (1) lazy deletion, ya'ni eski yozuvni qoldirib yangisini qo'shamiz, `pop` da eski yozuvni tekshirib tashlaymiz (Dijkstra'da shunday qilinadi, 58-dars); (2) indexed priority queue: har bir kalitning heap'dagi o'rnini alohida massivda saqlab, o'zgartirishni O(log n) da qilamiz (Sedgewick va Wayne'ning IndexMinPQ g'oyasi).

### d-ary heap

Binary heap o'rniga har bir tugunga d ta bola berish mumkin. Balandlik log_d n ga tushadi, siftUp arzonlashadi, siftDown esa har qadamda d ta bolani ko'radi. Shuning uchun decrease-key ko'p bo'ladigan tizimlarda d-ary heap foydali bo'lishi mumkin. Bu darsda binary variantni ishlatamiz.

## Misol: o'z MinHeap sinfingiz

Heap'ni generic sinf sifatida yozamiz: `less(a, b)` comparator bilan, shu sababli juftlik, obyekt yoki max-heap uchun bir xil kod ishlaydi. Sinf kerakli tezlikni beradi: push va pop O(log n).

### Mashq: MinHeap.pop

`push` tayyor. `pop` ni yozing: ildizni oling, oxirgi elementni ildizga qo'ying va siftDown qiling.

```ts run
class MinHeap<T> {
  private items: T[] = [];
  constructor(private less: (a: T, b: T) => boolean) {}

  get size(): number {
    return this.items.length;
  }

  push(value: T): void {
    this.items.push(value);
    let i = this.items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!this.less(this.items[i], this.items[parent])) break;
      [this.items[i], this.items[parent]] = [this.items[parent], this.items[i]];
      i = parent;
    }
  }

  pop(): T | undefined {
    // Hozir birinchi elementni olib tashlaydi, heap xossasini tiklamaydi
    return this.items.shift();
  }
}

const heap = new MinHeap<number>((a, b) => a < b);
for (const x of [5, 3, 8, 1]) heap.push(x);
console.log(heap.pop(), heap.pop(), heap.pop(), heap.pop());
```

```ts test
function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s;
  };
}

check("bo'sh heap: pop undefined", () => new MinHeap<number>((a, b) => a < b).pop() === undefined);
check("bitta element: qaytadi va size 0", () => {
  const h = new MinHeap<number>((a, b) => a < b);
  h.push(7);
  return h.pop() === 7 && h.size === 0 && h.pop() === undefined;
});
check("5, 3, 8, 1 saralangan tartibda chiqadi", () => {
  const h = new MinHeap<number>((a, b) => a < b);
  for (const x of [5, 3, 8, 1]) h.push(x);
  const out: number[] = [];
  while (h.size > 0) out.push(h.pop() as number);
  return JSON.stringify(out) === "[1,3,5,8]";
});
check("takroriy qiymatlar yo'qolmaydi", () => {
  const h = new MinHeap<number>((a, b) => a < b);
  for (const x of [4, 2, 4, 2, 4, 1, 1]) h.push(x);
  const out: number[] = [];
  while (h.size > 0) out.push(h.pop() as number);
  return JSON.stringify(out) === "[1,1,2,2,4,4,4]";
});
check("push va pop aralash", () => {
  const h = new MinHeap<number>((a, b) => a < b);
  h.push(10);
  h.push(4);
  const first = h.pop();
  h.push(1);
  h.push(7);
  const second = h.pop();
  const third = h.pop();
  const fourth = h.pop();
  return first === 4 && second === 1 && third === 7 && fourth === 10;
});
check("comparator bilan max-heap", () => {
  const h = new MinHeap<number>((a, b) => a > b);
  for (const x of [3, 9, 1, 6]) h.push(x);
  return h.pop() === 9 && h.pop() === 6;
});
check("10^5 tasodifiy element saralangan chiqadi", () => {
  const next = rng(7);
  const h = new MinHeap<number>((a, b) => a < b);
  const data: number[] = [];
  for (let i = 0; i < 100000; i++) {
    const v = next() % 1000;
    data.push(v);
    h.push(v);
  }
  data.sort((a, b) => a - b);
  for (let i = 0; i < data.length; i++) {
    if (h.pop() !== data[i]) return false;
  }
  return h.size === 0;
});
```

Tahlil: `pop` uchta ish qiladi. Ildizni eslab qolish, massivning oxirgi elementini ildizga ko'chirish (shakl to'liq qoladi), keyin siftDown. siftDown'da har qadamda ikkala bolani joriy tugun bilan solishtirib eng kichigini tanlaymiz: faqat chap bolani ko'rish (yuqoridagi quizdagi xato) o'ng bola kichik bo'lganda xossani buzadi. Bo'sh va bir elementli holatlar alohida: oxirgi element ildiz bo'lgan holda uni qaytadan yozish yoki bo'sh massivda siftDown chaqirish kerak emas.

## Qachon qo'llamaslik kerak

- **To'liq tartib kerak bo'lsa.** Heap faqat eng kichigini beradi. Hamma elementlar tartiblangan bo'lishi, "k-chi" va "keyingi kattaroq" so'rovlari kerak bo'lsa, saralash (21-31-darslar) yoki tartiblangan daraxt (BST, B-tree) mos.
- **Qidirish va o'chirish kerak bo'lsa.** Heap'da qiymatni topish O(n). Ko'p `decrease-key` yoki o'zboshimchalik bilan o'chirish bo'lsa, indexed priority queue yoki balanslangan daraxt kerak.
- **Bitta eng kichigi kerak, ma'lumot o'zgarmasa.** Massivni bir marta aylanib `Math.min` O(n) topadi; heap quradigan ortiqcha narx.
- **Saralangan kirish bilan ishlayotganda.** Kirish allaqachon saralangan bo'lsa (masalan, k ta saralangan ro'yxat), ikki pointer yoki merge yetishi mumkin.
- **Barqarorlik kerak bo'lsa.** Heap teng ustuvorlikdagi elementlar tartibini saqlamaydi; ketma-ket raqam qo'shish kerak.
- **Kichik n.** n 10-20 dan oshmasa, oddiy massiv va chiziqli qidiruv ham yetadi va soddaroq.

## Intervyuda

Heap quyidagi belgilar bilan tanib olinadi: "eng kichik/katta element doim kerak, element tez-tez qo'shiladi", "k ta eng yaxshi", "bir nechta saralangan manbadan keyingi eng kichigi", "hodisalar vaqt bo'yicha qayta ishlanadi". Odatiy variantlar: top-k va ko'p ro'yxatni birlashtirish (48-dars), tasklarni rejalashtirish, "Kth Largest Element in a Stream", "Last Stone Weight", "Merge k Sorted Lists" (48-dars).

Ko'p qilinadigan xatolar: 0-asosli va 1-asosli indekslarni aralashtirish (`i / 2` va `(i - 1) >> 1`), siftDown'da faqat bitta bolani tekshirish, `pop` dan keyin bo'sh massivga yozish, `less` ni teskari qo'yish (max o'rniga min). Murakkablikni aytganda: push va pop O(log n), peek O(1), massivdan qurish O(n), xotira O(n). JavaScript'da heap tayyor emasligini tushuntiring va qisqa implementatsiyani tayyor qiling. Tech Interview Handbook algoritmlar bo'yicha qo'llanmasida heap alohida mavzu sifatida keltirilgan.

## Xulosa

- Binary heap to'liq binary daraxt, massivda saqlanadi: ota (i - 1) >> 1, bolalar 2i + 1 va 2i + 2. Min-heap xossasi: har bir tugun bolalaridan kichik yoki teng.
- push siftUp, pop siftDown bilan ishlaydi, ikkalasi balandlik bo'yicha O(log n); peek O(1). pop'da eng kichik bolani tanlash shart.
- Massivdan heap qurish pastdan yuqoriga heapify bilan O(n), n marta push eng yomon holatda Theta(n log n).
- Heap faqat ildizdagi eng kichikni kafolatlaydi; aka-ukalar orasida tartib yo'q, shuning uchun qidirish O(n) va heap BST o'rnini bosmaydi.
- Max-heap uchun comparator'ni teskari qiling; tartib barqarorligi uchun ketma-ket raqam qo'shing; ustuvorlikni o'zgartirish uchun lazy deletion yoki indexed priority queue ishlating.
