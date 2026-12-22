---
n: 19
slug: queue-deque
title: "Queue, deque va circular buffer"
summary: "Queue (FIFO) va deque (ikki uchli navbat): nega Array.shift() bilan navbat qurish xavfli, head indeksi bilan navbat, circular buffer (ring buffer) va uning to'lib ketish va o'sish holatlari, ikki stackdan navbat va amortizatsiyalangan tahlil. Oxirgi N hodisani saqlovchi halqa bufer mashqi."
duration: 55
sources:
  - id: clrs
    note: "Stacks and queues bo'limi (Elementary Data Structures): queue'ning massivda aylanma (circular) realizatsiyasi, head va tail indekslari, to'lib ketish va bo'sh navbat holatlari"
  - id: sedgewick
    note: "Bags, Queues, and Stacks bo'limi: queue API, linked list va o'lchami o'zgaruvchan massiv realizatsiyalari (ResizingArrayQueue: indekslarning aylanishi va massivni ikki baravar kattalashtirish); algs4 kodi"
  - id: tih
    note: "Queue cheatsheet: JavaScript'da massiv navbat sifatida ishlatilsa dequeue O(n) bo'ladi (qolgan elementlar chapga suriladi); intervyuda buni ta'kidlash va samarali dequeue'li navbat faraz qilish tavsiya etiladi"
  - id: mdn-array
    note: "Array.prototype.shift: birinchi elementni olib tashlaydi va qolgan hamma qiymatlarni chapga suradi, length 1 ga kamayadi; push/pop oxirgi elementlar bilan ishlaydi"
quiz:
  - q: "Array va head indeksi bilan yozilgan navbatda dequeue faqat head++ qiladi (element joyida qoladi). Uzoq ishlaganda qanday muammo chiqadi?"
    options:
      - "dequeue asta-sekin O(n) bo'lib, head bilan birga sekinlashadi"
      - "Elementlar tartibi buziladi: head eski qiymatlarni qayta beradi"
      - "Chiqarilgan elementlar massivda qoladi va xotira bo'shamaydi"
      - "Muammo yo'q: head o'tgan elementlarni GC o'zi yig'ib oladi"
    answer: 2
    explain: "head++ dequeue ni O(1) qiladi, lekin massivning boshi bo'sh joy bo'lib qoladi va u saqlagan havolalar tirik qoladi, ya'ni GC (axlat yig'uvchi) ob'ektlarni tozalamaydi. Dequeue paytida joyni undefined qiling va head massivning yarmidan oshganda qolgan qismni yangi massivga ko'chiring (yoki circular buffer ishlating). Tartib buzilmaydi."
  - q: "Sig'imi 4 bo'lgan circular buffer'da head = 2, size = 3. Keyingi enqueue elementni qaysi indeksga yozadi?"
    options:
      - "1: (head + size) % capacity = 5 % 4"
      - "5: head + size, ya'ni 2 + 3 katak"
      - "3: size % capacity = 3 % 4 katak"
      - "2: head % capacity = 2 % 4 katak"
    answer: 0
    explain: "Elementlar 2, 3, 0 indekslarda (aylanib o'tgan). Keyingi bo'sh joy (head + size) % capacity = 5 % 4 = 1. Indeks 5 massiv chegarasidan tashqarida, 3 va 2 esa band joylar."
  - q: "Circular buffer'da faqat head va tail indekslari saqlansa (size yo'q), qaysi holat noaniq bo'lib qoladi?"
    options:
      - "Buferda bitta element qolgan holat va ikkita element holati"
      - "Sig'imi 2 ning darajasi bo'lgan va bo'lmagan bufer holati"
      - "Hech qanday holat: head va tail hamma narsani aniqlaydi"
      - "Bo'sh va to'la bufer: ikkalasida ham head === tail"
    answer: 3
    explain: "To'la buferda tail aylanib head'ga yetadi (head === tail), bo'sh buferda ham boshida head === tail. Ikkalasini farqlash uchun size hisoblagichi saqlanadi yoki bitta joy doim bo'sh qoldiriladi. Bu qadam chekka holatlarning eng ko'p xato beradigan joyi."
  - q: "Ikki stackdan qurilgan navbatda dequeue chiqish stacki bo'sh bo'lganda barcha elementlarni kirish stackidan ko'chiradi. Nega dequeue baribir amortizatsiyalangan O(1)?"
    options:
      - "Ko'chirish oddiy amal bo'lgani uchun uning narxi umuman hisobga olinmaydi"
      - "Har element chiqish stackiga umrida ko'pi bilan bir marta ko'chadi"
      - "Ko'chirish navbatning butun umri davomida atigi bir marta sodir bo'ladi"
      - "Aslida amortizatsiyalangan O(n): har dequeue hamma elementni ko'chiradi"
    answer: 1
    explain: "Bitta dequeue O(n) bo'lishi mumkin, lekin ko'chirilgan element chiqish stackidan boshqa kirish stackiga qaytmaydi. Har bir element ko'pi bilan bir marta ko'chiriladi va bir marta chiqariladi, jami ish operatsiyalar soniga mutanosib: amortizatsiyalangan O(1) (5-dars)."
  - q: "Qaysi deque realizatsiyasida pushFront, pushBack, popFront va popBack hammasi O(1) (amortizatsiyalangan yoki aniq)?"
    options:
      - "Singly linked list faqat head bilan"
      - "Oddiy massiv: unshift va shift ishlatiladi"
      - "Circular buffer yoki doubly linked list"
      - "Singly linked list head va tail bilan: popBack ham O(1)"
    answer: 2
    explain: "Circular buffer ikkala uchda indeksni aylantiradi (to'lganda o'sish amortizatsiyalangan O(1)). Doubly list'da prev bor, shuning uchun ikkala uchdan o'chirish O(1). Singly list'da popBack oxirgidan oldingi tugunni topishni talab qiladi: O(n), tail pointer buni hal qilmaydi (16-dars). unshift va shift massivning ichidagi elementlarni suradi."
  - q: "Grafda boshlang'ich tugundan har bir tugungacha eng kam qadamlar sonini topish uchun tugunlar qanday tartibda ishlanishi kerak va qaysi tuzilma shuni beradi?"
    options:
      - "Eng oxirgi topilgani birinchi ishlanadi: buni stack beradi"
      - "Topilish tartibida, yaqinlari avval: bu FIFO, ya'ni queue tartibi"
      - "Tugun qiymati bo'yicha o'sishda: buni saralangan massiv beradi"
      - "Istalgan tartibda: visited Set masofani o'zi to'g'ri beradi"
    answer: 1
    explain: "Yaqin tugunlar birinchi topiladi va birinchi ishlanishi kerak, shunda har bir tugun masofa tartibida navbatga tushadi. Bu BFS (53-dars). Stack esa chuqurlikka ketadi (DFS) va eng qisqa yo'lni kafolatlamaydi."
task:
  title: "Oxirgi N hodisani saqlovchi halqa bufer"
  prompt: |
    Monitoring tizimi so'nggi `capacity` ta hodisani eslab turadi: yangi hodisa kelganda bufer to'lgan bo'lsa, eng eskisi o'chiriladi. `RecentLog` sinfini yozing:

    - `constructor(capacity: number)` - 0 <= capacity <= 100000.
    - `add(x: number): void` - hodisani qo'shadi; bufer to'la bo'lsa eng eski hodisani almashtiradi. capacity = 0 bo'lsa hech narsa saqlanmaydi.
    - `toArray(): number[]` - saqlangan hodisalarni eskidan yangiga qaytaradi.
    - `size` - hozir saqlangan hodisalar soni (getter).

    `add` O(1) bo'lishi kerak (har safar massivni siljitish mumkin emas), xotira O(capacity).

    Misol: `capacity = 3`, `add(1)`, `add(2)`, `add(3)`, `add(4)` dan keyin `toArray()` -> `[2, 3, 4]`, `size` -> `3`.
  lang: ts
  starter: |
    class RecentLog {
      private items: number[] = [];

      constructor(private capacity: number) {}

      add(x: number): void {
        // Hozir hech narsani o'chirmaydi
        this.items.push(x);
      }

      get size(): number {
        return this.items.length;
      }

      toArray(): number[] {
        return [...this.items];
      }
    }

    const log = new RecentLog(3);
    for (const x of [1, 2, 3, 4]) log.add(x);
    console.log(JSON.stringify(log.toArray()), log.size);
  solution: |
    class RecentLog {
      private buf: number[];
      private start = 0;
      private count = 0;

      constructor(private capacity: number) {
        this.buf = new Array(capacity).fill(0);
      }

      add(x: number): void {
        if (this.capacity === 0) return;
        if (this.count < this.capacity) {
          this.buf[(this.start + this.count) % this.capacity] = x;
          this.count++;
        } else {
          this.buf[this.start] = x;
          this.start = (this.start + 1) % this.capacity;
        }
      }

      get size(): number {
        return this.count;
      }

      toArray(): number[] {
        const result: number[] = [];
        for (let i = 0; i < this.count; i++) result.push(this.buf[(this.start + i) % this.capacity]);
        return result;
      }
    }

    const log = new RecentLog(3);
    for (const x of [1, 2, 3, 4]) log.add(x);
    console.log(JSON.stringify(log.toArray()), log.size);
  solutionNotes: |
    - Circular buffer: `start` eng eski elementning indeksi, `count` hozirgi soni. Yangi element to'lmagan buferda `(start + count) % capacity` joyiga yoziladi.
    - Bufer to'la bo'lsa yangi element eng eskining joyiga yoziladi (`buf[start] = x`) va `start` bir qadam oldinga suriladi: eng eski element "o'chadi", boshqa hech narsa siljimaydi.
    - Murakkablik: `add` O(1), `toArray` O(capacity), xotira O(capacity).
    - Chekka holat: capacity = 0 da `% 0` NaN beradi, shuning uchun `add` boshida erta qaytadi.
  checklist:
    - "To'lmagan buferda hodisalar kiritilish tartibida qaytadi"
    - "To'lganda eng eski hodisa almashtiriladi, tartib eskidan yangiga"
    - "capacity = 0 va capacity = 1 to'g'ri ishlaydi"
    - "Bir necha marta aylanib o'tgandan keyin ham tartib to'g'ri"
    - "Katta oqimda (yuz minglab add) tez ishlaydi"
---

## Muammo

Vazifalar navbati: ishchi jarayon har safar eng erta kelgan vazifani oladi. Monitoring: oxirgi 1000 ta xatolikni eslab turish. Grafda eng qisqa yo'l: avval yaqin tugunlarni, keyin uzoqroqlarni ko'rish. Uchala holatda "birinchi kelgan birinchi chiqadi" (FIFO, first in first out) tartibi kerak.

JavaScript'da navbat uchun massiv bor: oxiriga `push`, boshidan `shift`. Lekin MDN `shift` ni shunday tasvirlaydi: u birinchi elementni olib tashlaydi va qolgan hamma qiymatlarni chapga suradi. JavaScript dvigatellari bu narxni qisman kamaytirishi mumkin, ammo kodning to'g'riligini va tezligini dvigatel optimallashtirishiga bog'lab bo'lmaydi. Siljitish narxini qo'lda sanash uchun shu amalni o'zimiz yozamiz va uni boshqa yondashuv (massiv va `head` indeksi) bilan solishtiramiz.

```ts run
class ShiftQueue {
  private items: number[] = [];
  moves = 0;
  enqueue(x: number): void {
    this.items.push(x);
  }
  dequeue(): number {
    const first = this.items[0];
    for (let i = 1; i < this.items.length; i++) {
      this.items[i - 1] = this.items[i];
      this.moves++;
    }
    this.items.length--;
    return first;
  }
}

class HeadQueue {
  private items: (number | undefined)[] = [];
  private head = 0;
  moves = 0;
  enqueue(x: number): void {
    this.items.push(x);
  }
  dequeue(): number {
    const first = this.items[this.head] as number;
    this.items[this.head] = undefined;
    this.head++;
    return first;
  }
}

for (const n of [1000, 2000, 4000]) {
  const a = new ShiftQueue();
  const b = new HeadQueue();
  for (let i = 0; i < n; i++) {
    a.enqueue(i);
    b.enqueue(i);
  }
  let sumA = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    sumA += a.dequeue();
    sumB += b.dequeue();
  }
  console.log(`n=${n} shift moves=${a.moves} head moves=${b.moves} sums equal=${sumA === sumB}`);
}
```

```text
n=1000 shift moves=499500 head moves=0 sums equal=true
n=2000 shift moves=1999000 head moves=0 sums equal=true
n=4000 shift moves=7998000 head moves=0 sums equal=true
```

n ta enqueue va n ta dequeue: siljitishli navbat n(n-1)/2 ta siljitish qiladi (n ikki baravar oshsa to'rt baravar), `head` indeksli navbat esa hech qanday siljitish qilmaydi. Natijalar bir xil. Navbatning to'g'ri realizatsiyasi O(1) enqueue va dequeue beradi. Shu darsda uchta usulni ko'ramiz: head indeksi, circular buffer va ikki stack.

## Asosiy g'oya

**Queue** (navbat): `enqueue` (oxiriga qo'shish), `dequeue` (boshidan olib tashlash va qaytarish), `peek` (boshiga qarash). **Deque** (double-ended queue, "dek" deb o'qiladi): ikkala uchda ham qo'shish va olib tashlash mumkin. Deque stack va queue'ning umumlashmasi.

### Variant 1: linked list

Singly list (16-dars) head va tail bilan: enqueue tail'ga ulaydi, dequeue head'ni olib tashlaydi. Ikkalasi O(1). Kamchiligi: har bir element alohida tugun obyekti.

### Variant 2: massiv va head indeksi

Yuqoridagi `HeadQueue`: `dequeue` elementni o'qiydi va `head++` qiladi. Massivning boshi "bo'sh joy"ga aylanadi. Ikki xavf: xotira (chiqarilgan elementlar joyida qoladi va ular ushlab turgan obyektlar tirik; shuning uchun dequeue paytida o'sha joyni `undefined` qilamiz) va massiv doim o'sib boradi. Birinchisini hal qilish oson, ikkinchisi uchun massivning yarmidan ko'pi bo'sh bo'lganda qolgan qismni yangi massivga ko'chiramiz. Bu ham amortizatsiyalangan O(1): ko'chirish narxi yarim massiv uzunligiga teng va u shuncha dequeue'dan keyin bo'ladi.

### Variant 3: circular buffer

Ikkinchi muammoni boshqacha hal qilamiz: massiv uzunligi o'zgarmaydi, indekslar esa oxiriga yetganda boshiga "aylanib" o'tadi. Uchta narsa saqlanadi: `buf` (sig'imi `cap` bo'lgan massiv), `head` (eng eski element indeksi) va `size` (hozirgi soni).

- Enqueue: `buf[(head + size) % cap] = x; size++`
- Dequeue: `x = buf[head]; head = (head + 1) % cap; size--`

Modulo indeksni massiv ichida ushlab turadi. `size` ni alohida saqlash kerak: faqat head va tail bilan bo'sh va to'la buferni farqlab bo'lmaydi (ikkalasida ham `head === tail` bo'lishi mumkin).

Sig'im 4 bo'lgan buferning holati (`_` - bo'sh joy, indekslar chapdan o'ngga 0, 1, 2, 3):

| Amal | buf | head | size |
| --- | --- | --- | --- |
| boshida | _ _ _ _ | 0 | 0 |
| enqueue a, b, c, d | a b c d | 0 | 4 |
| dequeue (a) | _ b c d | 1 | 3 |
| enqueue e: indeks (1 + 3) % 4 = 0 | e b c d | 1 | 4 |
| dequeue (b) | e _ c d | 2 | 3 |
| enqueue f: indeks (2 + 3) % 4 = 1 | e f c d | 2 | 4 |

Navbatning mantiqiy tartibi c, d, e, f: `head` dan boshlab aylanib. Massiv fizik jihatdan "e f c d" ko'rinishida turadi.

```mermaid
flowchart LR
  I0["0: e"] --> I1["1: f"]
  I1 --> I2["2: c (head)"]
  I2 --> I3["3: d"]
  I3 --> I0
```

### Deque: ikkala uchda

Circular buffer deque ham bo'ladi. `pushBack` va `popFront` yuqoridagidek. `pushFront`: `head = (head - 1 + cap) % cap; buf[head] = x; size++`. `popBack`: `idx = (head + size - 1) % cap; x = buf[idx]; size--`. `+ cap` manfiy qoldiq chiqmasligi uchun (JavaScript'da `-1 % 4` ning natijasi -1).

### Bufer to'lganda

Ikki strategiya. Birinchisi: o'sish (grow): yangi massiv sig'imi ikki baravar, elementlar `head` dan boshlab tartib bilan nusxalanadi va `head = 0` bo'ladi. Narxi O(n), lekin 5-darsdagi dinamik massiv kabi amortizatsiyalangan O(1). Ikkinchisi: sig'im qat'iy. Bufer to'lganda yangi element yoki rad etiladi (navbat to'lib ketdi, producer'ni sekinlashtirish) yoki eng eskisini almashtiradi (oxirgi N ta hodisa; mashq shu).

### Ikki stackdan navbat

Stack (18-dars) ikkita: `inbox` (enqueue shu yerga push) va `outbox` (dequeue shundan pop). `outbox` bo'sh bo'lganda `inbox` dagi hamma elementni birin-ketin pop qilib `outbox` ga push qilamiz: tartib teskarilanadi va eng eski element tepaga chiqadi. Bitta dequeue O(n) bo'lishi mumkin, lekin har bir element faqat bir marta ko'chiriladi. n ta amal uchun jami O(n): amortizatsiyalangan O(1).

## Chuqurroq: chekka holatlar va tanlov

- **Bo'sh navbat.** `dequeue` va `peek` bo'sh navbatda `undefined` qaytarsin yoki xato tashlasin: bu API shartnomasi, lekin aniq tanlang. Ichki holatni buzmaslik muhim: bo'sh bo'lsa `head` va `size` o'zgarmasin.
- **To'lib ketgan buferni tekshirish.** `size === cap` bo'lsa enqueue o'sishni, rad etishni yoki almashtirishni tanlaydi. `size === 0` bo'sh navbat belgisi.
- **Indekslarni aylantirish.** `% cap` sodda. Sig'im 2 ning darajasi bo'lsa `& (cap - 1)` tezroq bo'lishi mumkin (bit amallar, 37-dars), lekin o'qilishi qiyinroq: avval to'g'ri ishlatib, keyin o'lchab ko'ring.
- **Xotira va havolalar.** Dequeue qilingan joyni `undefined` qiling, aks holda ob'ektlar tirik qoladi (axlat yig'uvchi ularni tozalamaydi).
- **Navbat qayerlarda ishlatiladi.** BFS (53-dars) va daraxtni darajalar bo'yicha aylanish (40-dars), vazifalar navbati va producer-consumer, oxirgi N hodisa (rate limiting, log), sliding window'ning kengaytmalari (monotonic queue, 20-dars).
- **Qaysi variant.** Dasturda oddiy navbat kerak bo'lsa head indeksi yetarli va eng sodda. Cheklangan sig'im va kafolatlangan O(1) kerak bo'lsa circular buffer. Ikkala uch kerak bo'lsa circular deque yoki doubly list. Ikki stack variant intervyu masalasi sifatida muhim, amalda kam ishlatiladi.
- **JavaScript'da deque yo'q.** `Array.prototype.unshift` va `shift` massiv ichidagi elementlarni suradi; `push` va `pop` esa oxiri bilan ishlaydi. Deque kerak bo'lsa o'zingiz yozasiz (quyida).

### Variantlar taqqosi

| Realizatsiya | enqueue | dequeue | Ikkala uch | Xotira | Kamchilik |
| --- | --- | --- | --- | --- | --- |
| Massiv + `shift` | O(1) amortizatsiya | O(n) kutiladi | yo'q | O(n) | katta navbatda sekin |
| Massiv + `head` | O(1) amortizatsiya | O(1) | yo'q | O(n) | bo'sh boshni tozalash kerak |
| Singly list + tail | O(1) | O(1) | popBack O(n) | har tugunga obyekt | cache'ga noqulay (16-dars) |
| Circular buffer | O(1), o'sishda amortizatsiya | O(1) | ha | O(sig'im) | indekslarni xatosiz yuritish |
| Ikki stack | O(1) | amortizatsiya O(1) | yo'q | O(n) | bitta dequeue sekin bo'lishi mumkin |

Jadvalda "O(n) kutiladi" `shift` uchun spetsifikatsiyadagi tavsifga asoslangan (qolgan elementlar suriladi); dvigatel buni yengillashtirishi mumkin, lekin kafolat yo'q.

## Misol: circular deque va ikki stackli navbat

```ts run
class RingDeque<T> {
  private buf: (T | undefined)[];
  private head = 0;
  size = 0;

  constructor(private cap = 4) {
    this.buf = new Array(cap).fill(undefined);
  }

  get capacity(): number {
    return this.cap;
  }

  private grow(): void {
    const next: (T | undefined)[] = new Array(this.cap * 2).fill(undefined);
    for (let i = 0; i < this.size; i++) next[i] = this.buf[(this.head + i) % this.cap];
    this.buf = next;
    this.head = 0;
    this.cap *= 2;
  }

  pushBack(x: T): void {
    if (this.size === this.cap) this.grow();
    this.buf[(this.head + this.size) % this.cap] = x;
    this.size++;
  }

  pushFront(x: T): void {
    if (this.size === this.cap) this.grow();
    this.head = (this.head - 1 + this.cap) % this.cap;
    this.buf[this.head] = x;
    this.size++;
  }

  popFront(): T | undefined {
    if (this.size === 0) return undefined;
    const x = this.buf[this.head];
    this.buf[this.head] = undefined;
    this.head = (this.head + 1) % this.cap;
    this.size--;
    return x;
  }

  popBack(): T | undefined {
    if (this.size === 0) return undefined;
    const idx = (this.head + this.size - 1) % this.cap;
    const x = this.buf[idx];
    this.buf[idx] = undefined;
    this.size--;
    return x;
  }

  toArray(): T[] {
    const result: T[] = [];
    for (let i = 0; i < this.size; i++) result.push(this.buf[(this.head + i) % this.cap] as T);
    return result;
  }

  view(): string {
    const raw = this.buf.map((v) => (v === undefined ? "_" : String(v))).join(" ");
    return `[${raw}] head=${this.head} size=${this.size} cap=${this.cap}`;
  }
}

class TwoStackQueue<T> {
  private inbox: T[] = [];
  private outbox: T[] = [];
  moved = 0;
  enqueue(x: T): void {
    this.inbox.push(x);
  }
  dequeue(): T | undefined {
    if (this.outbox.length === 0) {
      while (this.inbox.length > 0) {
        this.outbox.push(this.inbox.pop() as T);
        this.moved++;
      }
    }
    return this.outbox.pop();
  }
}

const dq = new RingDeque<number>(4);
for (const x of [1, 2, 3, 4]) dq.pushBack(x);
console.log(dq.view());
console.log("popFront", dq.popFront(), dq.view());
dq.pushBack(5);
console.log("pushBack 5", dq.view());
dq.pushBack(6);
console.log("pushBack 6", dq.view());
dq.pushFront(0);
console.log("pushFront 0", dq.view());
console.log("popBack", dq.popBack(), JSON.stringify(dq.toArray()));

const q = new TwoStackQueue<number>();
const out: number[] = [];
for (const x of [1, 2, 3, 4, 5]) q.enqueue(x);
out.push(q.dequeue() as number, q.dequeue() as number);
q.enqueue(6);
for (let i = 0; i < 4; i++) out.push(q.dequeue() as number);
console.log(`out=${out.join(" ")} moved=${q.moved} empty=${q.dequeue()}`);
```

```text
[1 2 3 4] head=0 size=4 cap=4
popFront 1 [_ 2 3 4] head=1 size=3 cap=4
pushBack 5 [5 2 3 4] head=1 size=4 cap=4
pushBack 6 [2 3 4 5 6 _ _ _] head=0 size=5 cap=8
pushFront 0 [2 3 4 5 6 _ _ 0] head=7 size=6 cap=8
popBack 6 [0,2,3,4,5]
out=1 2 3 4 5 6 moved=6 empty=undefined
```

Izoh. 1, 2, 3, 4 dan keyin bufer to'la ("1 2 3 4", head=0). `popFront` 1 ni olgach `head=1`. `pushBack(5)` indeks (1 + 3) % 4 = 0 ga yozildi: massiv aylanib o'tdi. `pushBack(6)` da bufer to'la: sig'im 8 ga o'sdi, elementlar `head` dan boshlab tartib bilan ko'chdi (2 3 4 5) va head 0 ga qaytdi. `pushFront(0)` `head` ni 0 dan 7 ga o'tkazdi: yangi element massivning oxirgi katagiga tushdi. `popBack` 6 ni qaytardi. Ikki stackli navbat 1 dan 6 gacha FIFO tartibida chiqardi, hamma elementlar jami 6 marta ko'chdi (har biri bir marta), bo'sh navbatdan `undefined` keldi.

### Mashq: oxirgi N hodisani saqlovchi halqa bufer

Circular buffer g'oyasini to'lib ketgan holatda eng eskisini almashtirish bilan qo'llang. Starter hech narsani o'chirmaydi, shuning uchun to'lgandan keyin xato beradi.

```ts run
class RecentLog {
  private items: number[] = [];

  constructor(private capacity: number) {}

  add(x: number): void {
    // Hozir hech narsani o'chirmaydi
    this.items.push(x);
  }

  get size(): number {
    return this.items.length;
  }

  toArray(): number[] {
    return [...this.items];
  }
}

const log = new RecentLog(3);
for (const x of [1, 2, 3, 4]) log.add(x);
console.log(JSON.stringify(log.toArray()), log.size);
```

```ts test
check("to'lmagan bufer: kiritilish tartibida", () => {
  const log = new RecentLog(5);
  log.add(1);
  log.add(2);
  return JSON.stringify(log.toArray()) === "[1,2]" && log.size === 2;
});
check("to'lganda eng eskisi almashadi: [1, 2, 3, 4] -> [2, 3, 4]", () => {
  const log = new RecentLog(3);
  for (const x of [1, 2, 3, 4]) log.add(x);
  return JSON.stringify(log.toArray()) === "[2,3,4]" && log.size === 3;
});
check("capacity = 1: faqat oxirgisi", () => {
  const log = new RecentLog(1);
  for (const x of [7, 8, 9]) log.add(x);
  return JSON.stringify(log.toArray()) === "[9]" && log.size === 1;
});
check("capacity = 0: hech narsa saqlanmaydi", () => {
  const log = new RecentLog(0);
  log.add(5);
  return log.size === 0 && JSON.stringify(log.toArray()) === "[]";
});
check("bir necha marta aylanish: 1..11, capacity = 4", () => {
  const log = new RecentLog(4);
  for (let x = 1; x <= 11; x++) log.add(x);
  return JSON.stringify(log.toArray()) === "[8,9,10,11]";
});
check("toArray ichki holatni o'zgartirmaydi", () => {
  const log = new RecentLog(3);
  for (const x of [1, 2, 3, 4]) log.add(x);
  log.toArray();
  log.add(5);
  return JSON.stringify(log.toArray()) === "[3,4,5]";
});
check("300000 ta hodisa, capacity = 50000", () => {
  const log = new RecentLog(50000);
  for (let x = 0; x < 300000; x++) log.add(x);
  const arr = log.toArray();
  return arr.length === 50000 && arr[0] === 250000 && arr[49999] === 299999;
});
```

Tahlil: `start` eng eski elementning joyi, `count` hozirgi soni. To'lmagan buferda yangi element `(start + count) % capacity` ga yoziladi. To'lgan buferda eng eski element joyiga yangi element yoziladi va `start` oldinga suriladi: hech narsa siljimaydi, `add` O(1). `capacity = 0` da `% 0` NaN beradi, shuning uchun alohida shart kerak.

## Qachon qo'llamaslik kerak

- **Navbat kichik va umri qisqa bo'lsa.** `push` va `shift` bilan oddiy massiv yetadi: o'qilishi oson, n yuzlab bo'lsa farq sezilmaydi (3-dars: kichik n).
- **Ustuvorlik kerak bo'lsa.** Navbat faqat kelish tartibini biladi. "Eng muhimini oldin" kerak bo'lsa priority queue (heap, 47-dars).
- **Tasodifiy kirish yoki qidirish kerak bo'lsa.** Navbat faqat uchlar bilan ishlaydi: o'rtadagini topish O(n). Map yoki massiv.
- **Hajm oldindan noma'lum bo'lsa va qat'iy sig'imli bufer.** Qat'iy sig'im ma'lumotni jim yo'qotadi (almashtirish rejimida) yoki rad etadi. Yo'qotish qabul qilinmasa o'suvchi navbat kerak.
- **Ko'p oqimli (concurrent) kod.** Bu darsdagi tuzilmalar bitta oqim uchun yozilgan; parallel ishlatishda qulf yoki maxsus tuzilma kerak.
- **Doubly list kerak bo'lmasa.** Faqat boshdan chiqarish va oxiriga qo'shish bo'lsa, ikki yo'nalishli ro'yxat ortiqcha: head indeksli massiv yoki circular buffer yengilroq.

## Intervyuda

Belgilar: "navbat", "vazifalar tartibi", "oxirgi N ta", "eng qisqa yo'l (vaznsiz)", "daraja bo'yicha", "oyna chegarasida maksimum/minimum" (monotonic queue, keyingi dars). Ko'pincha masala shartida "queue" so'zi ko'rinmaydi: BFS yoki sliding window ichida bo'ladi.

Ko'p uchraydigan masalalar: "Implement Queue using Stacks", "Implement Stack using Queues", "Design Circular Queue", "Design Circular Deque", "Moving Average from Data Stream", "Number of Recent Calls", "Binary Tree Level Order Traversal" (40-dars), "Rotting Oranges" (multi-source BFS, 53-dars), "Design Hit Counter".

Xatolar: `shift()` ni katta siklda ishlatib yashirin O(n^2) yaratish; circular buffer'da `size` ni yuritmasdan bo'sh va to'la holatni adashtirish; `pushFront` da manfiy indeks (`+ cap` ni unutish); sig'imi 0 yoki 1 bo'lgan holatni sinamaslik; o'sishda elementlarni `head` dan emas, 0 indeksdan nusxalash. Tech Interview Handbook ham JavaScript'da massivni navbat qilib ishlatganda dequeue O(n) bo'lishini intervyuda ayrim aytib o'tishni tavsiya qiladi. `shift` ning narxini ayting va kerak bo'lsa head indeksi yoki circular buffer'ni taklif qiling.

## Xulosa

- Queue FIFO: enqueue oxiriga, dequeue boshidan. Deque ikkala uchda ishlaydi.
- `Array.shift` qolgan elementlarni suradi (MDN), shuning uchun katta navbatda uni ishlatmang: head indeksi, circular buffer yoki linked list bilan enqueue va dequeue O(1) bo'ladi.
- Circular buffer: `head`, `size` va modulo; enqueue `(head + size) % cap` ga yozadi. `size` bo'sh va to'la buferni farqlaydi.
- To'lganda bufer o'sadi (amortizatsiyalangan O(1)), rad etadi yoki eng eskisini almashtiradi (oxirgi N hodisa).
- Ikki stackdan navbat: har bir element bir marta ko'chadi, shuning uchun dequeue amortizatsiyalangan O(1).
- Navbat BFS, vazifalar tartibi va oyna masalalarining asosi; ustuvorlik yoki tasodifiy kirish kerak bo'lsa boshqa tuzilma.
