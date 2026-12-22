---
n: 16
slug: linked-list
title: "Linked list: singly, doubly va sentinel tugun"
summary: "Linked list nima uchun mavjud: massivning boshiga qo'shishdagi siljitish narxi. Singly va doubly list, tugunlarni ulash tartibi (pointer'larni qaysi ketma-ketlikda o'zgartirish), tail pointer, sentinel (soxta) tugun yordamida chekka holatlarni yo'qotish, massiv bilan solishtirish va linked list'ning haqiqiy chegaralari."
duration: 55
sources:
  - id: clrs
    note: "Linked list bo'limi (Elementary Data Structures): singly va doubly linked list, qidirish, qo'shish, o'chirish; sentinel tugun yordamida chegara shartlarini soddalashtirish"
  - id: sedgewick
    note: "Bags, Queues, and Stacks bo'limi: linked list tugun (Node) sifatida, boshiga va oxiriga qo'shish, tugunni o'chirish; massiv va linked list implementatsiyalarini taqqoslash"
  - id: skiena
    note: "Data structures bo'limidagi contiguous va linked structures taqqosi: massivda tez kirish, linked list'da tez qo'shish va o'chirish (tugun ma'lum bo'lsa)"
quiz:
  - q: "Singly linked list'da faqat o'chiriladigan tugunning o'ziga havola berilgan (head yo'q). Uni o'chirish uchun odatda nima kerak va narxi qancha?"
    options:
      - "Oldingi tugunni boshidan yurib topish kerak: O(n)"
      - "Tugunning next'ini null qilish yetarli bo'ladi: O(1)"
      - "Tugunni ikkilik qidiruv bilan topish kerak: O(log n)"
      - "Tail pointer orqali oxiridan orqaga yurish: O(1)"
    answer: 0
    explain: "Tugunni ro'yxatdan chiqarish uchun oldingi (predecessor) tugunning next'ini o'zgartirish kerak, singly list'da esa tugun oldingisini bilmaydi. Shuning uchun boshidan yurib predecessor topiladi: O(n). Doubly list'da prev bor, shuning uchun O(1). Tail pointer bu muammoni hal qilmaydi: u faqat oxirgi tugunga o'tishni tezlashtiradi. (Oxirgi bo'lmagan tugunni keyingisining qiymatini ko'chirib 'o'chirish' hiylasi ham bor, lekin u tugunning o'zini emas, qiymatini o'chiradi va boshqa havolalarni buzishi mumkin.)"
  - q: "insertAfter(p, x) da qaysi tartib to'g'ri (singly list)?"
    options:
      - "p.next = x; x.next = p.next"
      - "x.next = p.next; p.next = x"
      - "Tartib farq qilmaydi"
      - "p.next = null; x.next = p.next; p.next = x"
    answer: 1
    explain: "Avval yangi tugunni ro'yxatning davomiga ulaymiz (x.next = p.next), keyin p ni x ga yo'naltiramiz. Teskari tartibda, ya'ni p.next = x dan keyin x.next = p.next yozilsa, u aslida x.next = x bo'ladi: x o'ziga ulangan sikl, p dan keyingi qism esa yo'qoladi. p.next = null bilan boshlanadigan variant ro'yxatning davomini uzib tashlaydi."
  - q: "Singly list oxiriga qo'shishni O(1) qilish uchun nima kerak va removeLast hali ham nega O(n)?"
    options:
      - "Sentinel tugun kerak: shunda ikkala amal ham O(1) bo'lib qoladi"
      - "Hech narsa yordam bermaydi: singly list'da pushBack doim O(n)"
      - "size maydoni kerak: u oxirgi tugunga sakrashni O(1) qiladi"
      - "Tail pointer kerak; oxirgidan oldingi tugunni topish esa O(n)"
    answer: 3
    explain: "Tail pointer oxirgi tugunni darhol beradi, shuning uchun pushBack O(1). removeLast'da esa tail endi oxirgidan oldingi tugun bo'lishi kerak, singly list'da unga yo'l faqat boshidan o'tadi: O(n). Doubly list'da tail.prev bor, shuning uchun removeLast O(1). Sentinel faqat chegara shartlarini soddalashtiradi, asimptotikani o'zgartirmaydi."
  - q: "Sentinel (soxta) tugun nima beradi?"
    options:
      - "Qidiruvni O(log n) ga tushiradi: o'rtadan boshlab izlash mumkin bo'ladi"
      - "Xotirani tejaydi: head va tail havolalarini alohida saqlash shart emas"
      - "Bo'sh ro'yxat va chetki tugunlar uchun alohida if'larni yo'qotadi"
      - "Siklning oldini oladi: next hech qachon eski tugunga qaytmaydi"
    answer: 2
    explain: "Sentinel bilan head hech qachon null emas, birinchi tugun ham 'oldingi tuguni bor' tugun. Shunda qo'shish va o'chirish bir xil kod bilan har qanday joyda ishlaydi. Sentinel xotirani biroz ko'paytiradi (bitta qo'shimcha tugun) va asimptotikaga ta'sir qilmaydi."
  - q: "n = 100 000 ta element ketma-ket ro'yxatning o'rtasidagi tugun havolasi bo'yicha o'chirilishi kerak (har bir tugunga havola saqlangan). Qaysi tuzilma mos?"
    options:
      - "Massiv: splice har bir o'chirishda siljitadi, jami O(n^2) ga yaqin"
      - "Doubly linked list: har bir o'chirish O(1), jami O(n)"
      - "Singly linked list: har bir o'chirish O(1)"
      - "Farqi yo'q: hamma tuzilma bir xil"
    answer: 1
    explain: "Havola bor va oldingi tugun ham ma'lum bo'lsa doubly list o'chirishni O(1) da bajaradi. Singly list'da tugunning o'zi oldingisini bilmaydi, shuning uchun predecessor topish kerak (o'chirish O(n)). Massivda har bir o'chirish keyingi elementlarni suradi. Bu 'tugunga havola saqlangan' holat doubly list'ning tipik qo'llanilishi (masalan LRU cache, 95-dars)."
  - q: "Nega ko'pchilik amaliy kodda massiv linked list'dan tezroq ishlaydi, hatto o'rtaga qo'shishda ham?"
    options:
      - "Massivda o'rtaga qo'shish ham O(1), chunki indeks bo'yicha yoziladi"
      - "V8 linked list tugunlarini ichkarida baribir massivga ko'chirib oladi"
      - "Massiv xotirada ketma-ket (cache'ga qulay), list tugunlari esa tarqoq"
      - "Linked list'da o'rtaga qo'shish O(n^2), chunki havolalar qayta yoziladi"
    answer: 2
    explain: "Linked list'da qo'shish O(1) faqat joyga havola bor bo'lsa. Havola yo'q bo'lsa avval o'sha joyga yetish O(n). Massivning siljitishi esa ketma-ket xotirada bo'lgani uchun juda tez. 6-darsdagi cache va konstantalar fikri shu yerda ishlaydi: asimptotika bir xil bo'lsa-da, konstanta o'nlab marta farq qilishi mumkin."
task:
  title: "Ro'yxatdan qiymatni to'liq o'chirish"
  prompt: |
    Singly linked list berilgan: har bir tugun `{ value: number; next: ListNode | null }`. Ro'yxatdan qiymati `target` ga teng BARCHA tugunlarni olib tashlang va yangi boshlang'ich tugunni (head) qaytaring. Qolgan tugunlarning o'zaro tartibi o'zgarmasin. Yangi ro'yxat yaratmang: mavjud tugunlarni qayta ulang.

    `removeAll(head: ListNode | null, target: number): ListNode | null` funksiyasini yozing. Rekursiya ishlatmang (ro'yxat 100 000 tugunli bo'lishi mumkin).

    Cheklovlar: 0 <= tugunlar soni <= 100000, O(n) vaqt, O(1) qo'shimcha xotira. Boshdagi, o'rtadagi, oxiridagi va ketma-ket kelgan tugunlar o'chirilishi mumkin; barcha tugunlar o'chirilishi ham mumkin (natija `null`).

    Misollar:
    - `[1, 2, 6, 3, 4, 5, 6]`, target = 6 -> `[1, 2, 3, 4, 5]`
    - `[7, 7, 7]`, target = 7 -> `[]` (null)
    - `[]`, target = 1 -> `[]` (null)
  lang: ts
  starter: |
    type ListNode = { value: number; next: ListNode | null };

    function removeAll(head: ListNode | null, target: number): ListNode | null {
      // Hozir faqat boshdagi tugunlarni olib tashlaydi
      while (head !== null && head.value === target) head = head.next;
      return head;
    }

    const sample: ListNode = { value: 7, next: { value: 1, next: null } };
    console.log(removeAll(sample, 7)?.value);
  solution: |
    type ListNode = { value: number; next: ListNode | null };

    function removeAll(head: ListNode | null, target: number): ListNode | null {
      const sentinel: ListNode = { value: 0, next: head };
      let prev = sentinel;
      while (prev.next !== null) {
        if (prev.next.value === target) {
          prev.next = prev.next.next;
        } else {
          prev = prev.next;
        }
      }
      return sentinel.next;
    }

    const sample: ListNode = { value: 7, next: { value: 1, next: null } };
    console.log(removeAll(sample, 7)?.value);
  solutionNotes: |
    - Sentinel tugun head'dan oldin turadi, shuning uchun boshdagi tugunni o'chirish ham o'rtadagidek `prev.next = prev.next.next` bilan bajariladi: alohida `if (head...)` kerak emas.
    - `prev` har doim "natijada qoladigan oxirgi tugun". O'chirilganda `prev` joyida turadi (keyingi tugun ham o'chirilishi mumkin), qolganda oldinga suriladi. Shuning uchun ketma-ket kelgan target'lar ham to'g'ri o'chadi.
    - Murakkablik: vaqt O(n), har bir tugun bir marta ko'riladi; xotira O(1): faqat sentinel va prev.
    - Nozik joy: oxirgi tugun target bo'lsa, `prev.next` null bo'lib sikl tugaydi. Barcha tugunlar target bo'lsa `sentinel.next` null qoladi.
  checklist:
    - "Bo'sh ro'yxat va hamma tugunlar target bo'lgan ro'yxatda null qaytadi"
    - "Boshdagi, o'rtadagi va oxirgi tugunlar o'chiriladi"
    - "Ketma-ket kelgan target tugunlar to'liq o'chiriladi"
    - "Qolgan tugunlar tartibi saqlanadi"
    - "100 000 tugunli ro'yxatda rekursiyasiz ishlaydi"
---

## Muammo

Musiqa pleyerining navbati: foydalanuvchi qo'shiqni navbatning boshiga qo'shadi, o'rtadan o'chiradi, boshqasini oxiriga qo'yadi. Yoki buyurtmalar ro'yxati: yangi buyurtma doim boshida turishi kerak. Ro'yxatni massivda saqlasak, boshiga qo'shish hamma elementlarni bir joyga o'ngga siljitishni talab qiladi.

9-darsda ko'rdikki, massiv ketma-ket xotirada turadi. Shu sababli indeks bo'yicha kirish O(1), lekin boshiga yoki o'rtaga qo'shish qolgan elementlarni suradi. n ta element ketma-ket boshiga qo'shilsa, siljitishlar soni 0 + 1 + ... + (n-1) = n(n-1)/2. Quyida siljitishlarni qo'lda sanaymiz va ularni "tugunlarga bog'lab" qo'shish bilan solishtiramiz.

```ts run
type ListNode = { value: number; next: ListNode | null };

function frontInsertsArray(n: number): number {
  const arr: number[] = [];
  let moves = 0;
  for (let i = 0; i < n; i++) {
    for (let j = arr.length; j > 0; j--) {
      arr[j] = arr[j - 1];
      moves++;
    }
    arr[0] = i;
  }
  return moves;
}

function frontInsertsList(n: number): number {
  let head: ListNode | null = null;
  let links = 0;
  for (let i = 0; i < n; i++) {
    head = { value: i, next: head };
    links++;
  }
  return links;
}

for (const n of [1000, 2000, 4000]) {
  console.log(`n=${n} massiv siljitishlari=${frontInsertsArray(n)} list ulanishlari=${frontInsertsList(n)}`);
}
```

```text
n=1000 massiv siljitishlari=499500 list ulanishlari=1000
n=2000 massiv siljitishlari=1999000 list ulanishlari=2000
n=4000 massiv siljitishlari=7998000 list ulanishlari=4000
```

Massivda 499 500, 1 999 000, 7 998 000: n ikki baravar oshsa to'rt baravar. Ro'yxatda har bir qo'shish bitta yangi tugun va bitta ulanish: n. Fark shundan: ro'yxatda elementlar xotirada ketma-ket turishi shart emas, tartibni tugunlar orasidagi havolalar belgilaydi. Shu g'oyani batafsil ko'ramiz.

## Asosiy g'oya

**Linked list** - tugunlar (node) zanjiri. Har bir tugun qiymat va keyingi tugunga havolani (`next`) saqlaydi. Birinchi tugunga `head` ishora qiladi, oxirgisining `next` qiymati `null`.

```mermaid
flowchart LR
  H["head"] --> A["10"]
  A --> B["20"]
  B --> C["30"]
  C --> N["null"]
```

Bu **singly linked list** (bir yo'nalishli). Faqat oldinga yurish mumkin. **Doubly linked list**da har bir tugunda `prev` ham bor: ikki yo'nalishda yurish va tugundan oldingisiga o'tish mumkin, narxi har bir tugunda bitta qo'shimcha havola.

### Amallar va narxlar

| Amal | Singly | Doubly | Massiv |
| --- | --- | --- | --- |
| i-elementga kirish | O(n) | O(n) | O(1) |
| Qiymatni qidirish | O(n) | O(n) | O(n) |
| Boshiga qo'shish | O(1) | O(1) | O(n) |
| Tugun p dan keyin qo'shish (p ma'lum) | O(1) | O(1) | O(n) |
| Tugunni o'chirish (oldingisi ma'lum) | O(1) | O(1) | O(n) |
| Tugunni o'chirish (faqat tugun ma'lum) | O(n) | O(1) | O(n) |
| Oxiriga qo'shish (tail pointer bilan) | O(1) | O(1) | O(1) amortizatsiya |

Kalit shart: "p ma'lum". Ro'yxat joy topishda yordam bermaydi: o'rtadagi joyga yetish uchun boshidan yurish kerak, bu O(n). Ro'yxat afzalligi faqat joyga havola allaqachon qo'lda bo'lganda ishlaydi.

### Pointer'larni ulash tartibi

Tugun p dan keyin x ni qo'shish ikki qadam. Tartibi muhim:

| Qadam | To'g'ri tartib | Natija |
| --- | --- | --- |
| 1 | `x.next = p.next` | x p dan keyingi qismga ulandi, p hali eskicha |
| 2 | `p.next = x` | p x ga yo'naltirildi, qism yig'ildi |

Teskari tartibda `p.next = x` dan keyin `p.next` allaqachon x, shuning uchun `x.next = p.next` x ni o'ziga ulaydi: p dan keyingi qism yo'qoladi (unga hech qanday havola qolmaydi; JavaScript'da u axlat yig'uvchiga tushadi). Umumiy qoida: avval yangi (hali ulanmagan) tugunning havolalarini to'ldiring, oxirida mavjud tugunlarning havolalarini o'zgartiring.

O'chirish: p.next = p.next.next. Olib tashlangan tugunga endi hech kim ishora qilmaydi.

### Tail pointer

Oxiriga qo'shish uchun har safar boshidan oxirigacha yurish O(n). Buning o'rniga `tail` havolasini saqlaymiz: `tail.next = x; tail = x` O(1). Bo'sh ro'yxatda tail ham, head ham null: bu chekka holat uchun alohida shart kerak. Lekin oxirgini o'chirish singly list'da hali ham O(n): tail endi oxirgidan oldingi tugun bo'lishi kerak, unga faqat boshidan yetiladi.

### Doubly list va sentinel

Chekka holatlar (bo'sh ro'yxat, birinchi tugun, oxirgi tugun) kodni `if` bilan to'ldiradi. **Sentinel** (soxta tugun) buni yo'qotadi: ro'yxatning boshida (va doubly list'da oxirida ham) qiymatsiz maxsus tugun turadi. Eng qulay shakl: bitta sentinel, aylana shaklida.

```mermaid
flowchart LR
  S["sentinel"] <--> A["10"]
  A <--> B["20"]
  B <--> C["30"]
  C <--> S
```

Bo'sh ro'yxatda `sentinel.next = sentinel.prev = sentinel`. Endi har bir haqiqiy tugunning `prev` va `next` qiymati bor (null emas), shuning uchun "p dan keyin qo'shish" va "tugunni o'chirish" kodi har qanday joyda bir xil. Boshiga qo'shish = sentinel'dan keyin qo'shish, oxiriga qo'shish = `sentinel.prev` dan keyin qo'shish.

Quyidagi implementatsiyada shu g'oya. `link` yangi tugunni berilgan tugundan keyin ulaydi, `unlink` tugunni zanjirdan chiqaradi. `remove(node)` esa tugunga havola bo'lsa O(1) da ishlaydi.

```ts run
class DNode<T> {
  prev: DNode<T> = this;
  next: DNode<T> = this;
  constructor(public value: T) {}
}

class DoublyList<T> {
  private sentinel = new DNode<T>(undefined as unknown as T);
  size = 0;

  private link(node: DNode<T>, after: DNode<T>): void {
    node.prev = after;
    node.next = after.next;
    after.next.prev = node;
    after.next = node;
    this.size++;
  }

  private unlink(node: DNode<T>): void {
    node.prev.next = node.next;
    node.next.prev = node.prev;
    this.size--;
  }

  pushFront(value: T): DNode<T> {
    const node = new DNode(value);
    this.link(node, this.sentinel);
    return node;
  }

  pushBack(value: T): DNode<T> {
    const node = new DNode(value);
    this.link(node, this.sentinel.prev);
    return node;
  }

  remove(node: DNode<T>): void {
    this.unlink(node);
  }

  moveToFront(node: DNode<T>): void {
    this.unlink(node);
    this.link(node, this.sentinel);
  }

  popFront(): T | undefined {
    if (this.size === 0) return undefined;
    const node = this.sentinel.next;
    this.unlink(node);
    return node.value;
  }

  toArray(): T[] {
    const result: T[] = [];
    for (let node = this.sentinel.next; node !== this.sentinel; node = node.next) result.push(node.value);
    return result;
  }

  toArrayReversed(): T[] {
    const result: T[] = [];
    for (let node = this.sentinel.prev; node !== this.sentinel; node = node.prev) result.push(node.value);
    return result;
  }
}

const list = new DoublyList<string>();
list.pushBack("a");
const b = list.pushBack("b");
const c = list.pushBack("c");
list.pushFront("z");
console.log(list.toArray().join(" "), list.size);
list.remove(b);
console.log(list.toArray().join(" "), list.size);
list.moveToFront(c);
console.log(list.toArray().join(" "));
console.log(list.toArrayReversed().join(" "));
console.log(`popFront=${list.popFront()} qoldi=${list.toArray().join(" ")}`);
const empty = new DoublyList<number>();
console.log(`bo'sh: popFront=${empty.popFront()} size=${empty.size} items=${JSON.stringify(empty.toArray())}`);
```

```text
z a b c 4
z a c 3
c z a
a z c
popFront=c qoldi=z a
bo'sh: popFront=undefined size=0 items=[]
```

Birinchi qatorda ro'yxat `z a b c` (4 ta element). `remove(b)` dan keyin `z a c`: b ga havola bor edi, shuning uchun boshidan yurmadik. `moveToFront(c)` tugunni qayta yaratmasdan boshiga ko'chiradi: `c z a`. Teskari yurish `a z c` ni beradi: `prev` havolalari to'g'ri ulangan. `popFront` `c` ni qaytarib, `z a` ni qoldiradi. Bo'sh ro'yxatda `popFront` `undefined` qaytaradi va buning uchun alohida chekka shart yozilmadi: `size === 0` tekshiruvidan boshqa hech narsa kerak emas.

## Chuqurroq: sentinel, xotira va chegaralar

### Sentinel kodni qanday qisqartiradi

Singly list'dan birinchi uchragan qiymatni o'chirish masalasini ikki usulda yozamiz: sentinelsiz (boshdagi tugunni alohida ko'rib) va sentinel bilan.

```ts run
type ListNode = { value: number; next: ListNode | null };

function fromArray(values: number[]): ListNode | null {
  let head: ListNode | null = null;
  for (let i = values.length - 1; i >= 0; i--) head = { value: values[i], next: head };
  return head;
}

function toArray(head: ListNode | null): number[] {
  const result: number[] = [];
  for (let node = head; node !== null; node = node.next) result.push(node.value);
  return result;
}

function removeFirstPlain(head: ListNode | null, target: number): ListNode | null {
  if (head === null) return null;
  if (head.value === target) return head.next;
  let prev = head;
  while (prev.next !== null && prev.next.value !== target) prev = prev.next;
  if (prev.next !== null) prev.next = prev.next.next;
  return head;
}

function removeFirstSentinel(head: ListNode | null, target: number): ListNode | null {
  const sentinel: ListNode = { value: 0, next: head };
  let prev = sentinel;
  while (prev.next !== null && prev.next.value !== target) prev = prev.next;
  if (prev.next !== null) prev.next = prev.next.next;
  return sentinel.next;
}

for (const [values, target] of [[[1, 2, 3], 1], [[1, 2, 3], 2], [[1, 2, 3], 3], [[1, 2, 3], 9], [[], 5]] as [number[], number][]) {
  const a = toArray(removeFirstPlain(fromArray(values), target));
  const b = toArray(removeFirstSentinel(fromArray(values), target));
  console.log(JSON.stringify(values), target, JSON.stringify(a), JSON.stringify(b));
}
```

```text
[1,2,3] 1 [2,3] [2,3]
[1,2,3] 2 [1,3] [1,3]
[1,2,3] 3 [1,2] [1,2]
[1,2,3] 9 [1,2,3] [1,2,3]
[] 5 [] []
```

Ikkala versiya bir xil natija beradi, lekin sentinelli versiyada `if (head === null)` va `if (head.value === target)` yo'q: boshdagi tugun ham `sentinel.next` sifatida o'rtadagi tugunlar bilan bir xil ko'riladi. Chekka holatlar kamaygani sari xato ham kamayadi. Mashqda shu usulni ishlatamiz.

### Yurish andozasi

Ro'yxat ustidagi deyarli har bir kod bitta andozaga tayanadi: `for (let node = head; node !== null; node = node.next)`. Bu sikl n ta tugunni bir marta ko'radi: O(n) vaqt va O(1) xotira. Tugunni o'zgartiradigan kodda (qo'shish, o'chirish) odatda ikkita havola yuritiladi: `prev` va `curr`, chunki singly list'da tugun o'z oldingisini bilmaydi. Sentinel bilan `prev` boshidan beri mavjud, shuning uchun `prev = sentinel`, `curr = head` dan boshlash mumkin. Uchinchi havola (`next`) faqat tugunning o'z `next` ini o'zgartirishdan oldin saqlash kerak bo'lganda paydo bo'ladi (teskarilash, 17-dars).

### Havola va axlat yig'ish

JavaScript'da tugunni "free" qilmaymiz. Unga hech qaysi havola qolmasa, axlat yig'uvchi uni o'zi tozalaydi. Shu sababli o'chirishda `node.next = null` yozish shart emas, lekin o'chirilgan tugunga tashqarida havola saqlansa (masalan Map'da), u xotirada qoladi. Handle saqlaydigan kodda o'chirishda Map yozuvini ham o'chirishni unutmang.

### Ro'yxat va massiv: haqiqiy taqqoslash

Asimptotik jadvalda ro'yxat boshiga qo'shishda yutadi, lekin amalda quyidagilar hisobga olinadi (6-dars):

- **Xotira ketma-ketligi.** Massiv elementlari ketma-ket joylashgan, protsessor ularni bloklab cache'ga oladi. Ro'yxat tugunlari xotirada tarqoq bo'lishi mumkin: har bir `next` ga o'tish yangi cache miss berishi mumkin.
- **Xotira hajmi.** Har bir tugun alohida obyekt: qiymat, `next`, doubly list'da `prev` va obyektning o'z sarlavhasi. Massivda faqat qiymatlar.
- **Joyga yetish.** "Bu joyga qo'shing" deyilsa, joyni topish O(n). O(1) faqat joyga havola bor bo'lsa.
- **Massivning o'zi ham yaxshilangan.** Dinamik massiv oxiriga amortizatsiyalangan O(1) qo'shadi (5-dars), bu ko'p masalada stack uchun yetarli (18-dars).

Natija: ro'yxatni "tugunlarga havola" saqlanganda tanlang. LRU cache bunga klassik misol: Map kalitdan tugunga o'tadi, doubly list esa tugunni O(1) da olib boshiga ko'chiradi (95-dars).

### Ro'yxatni buzish xatolari

Eng ko'p xatolar: ulash tartibini buzish (yuqoridagi jadval), `tail` ni yangilashni unutish (oxirgi tugun o'chirilganda yoki bo'sh ro'yxatga birinchi qo'shishda), `size` ni noto'g'ri yuritish, `while (node.next.next)` kabi null tekshirmasdan yurish. Ro'yxat siklga aylanib qolsa, oddiy yurish hech qachon tugamaydi: siklni topishni keyingi darsda ko'ramiz (17-dars).

## Misol: tugunlarni qayta ulash

Yuqorida doubly list'ni va sentinelning ta'sirini ko'rdik. Endi singly list'dan qiymatning barcha uchrashlarini olib tashlash masalasi: yangi tugun yaratilmaydi, faqat mavjud tugunlarning `next` havolalari qayta ulanadi.

### Mashq: ro'yxatdan qiymatni to'liq o'chirish

```ts run
type ListNode = { value: number; next: ListNode | null };

function removeAll(head: ListNode | null, target: number): ListNode | null {
  // Hozir faqat boshdagi tugunlarni olib tashlaydi
  while (head !== null && head.value === target) head = head.next;
  return head;
}

const sample: ListNode = { value: 7, next: { value: 1, next: null } };
console.log(removeAll(sample, 7)?.value);
```

```ts test
function build(values: number[]): ListNode | null {
  let head: ListNode | null = null;
  for (let i = values.length - 1; i >= 0; i--) head = { value: values[i], next: head };
  return head;
}
function dump(head: ListNode | null): number[] {
  const out: number[] = [];
  for (let node = head; node !== null; node = node.next) out.push(node.value);
  return out;
}
check("bo'sh ro'yxat", () => removeAll(null, 1) === null);
check("o'rtadagi va oxirgi: [1, 2, 6, 3, 4, 5, 6], 6", () => JSON.stringify(dump(removeAll(build([1, 2, 6, 3, 4, 5, 6]), 6))) === "[1,2,3,4,5]");
check("hamma tugun target: [7, 7, 7]", () => removeAll(build([7, 7, 7]), 7) === null);
check("boshdagi ketma-ket: [7, 7, 1, 2]", () => JSON.stringify(dump(removeAll(build([7, 7, 1, 2]), 7))) === "[1,2]");
check("o'rtada ketma-ket: [1, 6, 6, 6, 2]", () => JSON.stringify(dump(removeAll(build([1, 6, 6, 6, 2]), 6))) === "[1,2]");
check("target yo'q: ro'yxat o'zgarmaydi", () => JSON.stringify(dump(removeAll(build([1, 2, 3]), 9))) === "[1,2,3]");
check("tugunlar qayta ishlatiladi (yangi ro'yxat emas)", () => {
  const head = build([5, 1, 2]);
  const second = head!.next;
  return removeAll(head, 5) === second;
});
check("100000 tugun, har ikkinchisi target", () => {
  const values = Array.from({ length: 100000 }, (_, i) => (i % 2 === 0 ? 0 : i));
  const result = dump(removeAll(build(values), 0));
  return result.length === 50000 && result[0] === 1 && result[49999] === 99999;
});
```

Tahlil: `prev` natijada qoladigan oxirgi tugun. Keyingi tugun target bo'lsa, `prev.next = prev.next.next` bilan uni chiqaramiz va `prev` joyida qoladi, chunki yangi `prev.next` ham target bo'lishi mumkin. Aks holda `prev` bir qadam oldinga suriladi. Sentinel boshdagi tugunlarni ham shu qoida bilan o'chiradi.

## Qachon qo'llamaslik kerak

- **Indeks bo'yicha kirish kerak bo'lsa.** `list[i]` O(n). Tez-tez `arr[i]` kerak bo'lsa massiv.
- **Asosiy amallar oxiriga qo'shish va o'qish bo'lsa.** Dinamik massiv amortizatsiyalangan O(1) qo'shadi va cache'ga qulay: ro'yxat bu yerda hech narsa yutmaydi.
- **Joyga havola yo'q bo'lsa.** "O'rtaga qo'shing" deganda o'rtani topish O(n), massivni siljitishdan asimptotik farq yo'q, konstanta esa massivga qulay.
- **Xotira tor bo'lsa.** Har bir tugun alohida obyekt va qo'shimcha havolalar saqlaydi.
- **Navbat kerak bo'lsa.** Singly list yoki massiv + `head` indeksi yoki circular buffer yetadi (19-dars). Doubly list faqat ikki uchidan va o'rtadan o'chirish kerak bo'lganda.
- **Saralangan tuzilma kerak bo'lsa.** Ro'yxatda binary search yo'q: massiv yoki balanslangan daraxt.

## Intervyuda

Linked list intervyuda ikki shaklda keladi: masala ro'yxat sifatida beriladi (tugunlar `{ value, next }`) yoki LRU kabi dizayn masalasida doubly list kerak bo'ladi.

Tanib olish: "tugun", "next", "o'chirish joyida", "qo'shimcha xotirasiz". Birinchi qadam: sentinel kerakmi? Boshdagi tugun o'zgarishi mumkin bo'lsa (o'chirish, birlashtirish, qo'shish) sentinel deyarli har doim kodni soddalashtiradi.

Ko'p uchraydigan masalalar: "Remove Linked List Elements", "Delete Node in a Linked List" (faqat tugun berilgan: qiymatni keyingisidan ko'chirish hiyla), "Design Linked List", "Flatten a Multilevel Doubly Linked List", "LRU Cache". Texnikalar (reverse, fast/slow, merge) keyingi darsda.

Xatolar: ulash tartibi, `head` yoki `tail` yangilanmasligi, null'ga murojaat (`node.next.next`), bo'sh va bir elementli ro'yxatni sinab ko'rmaslik. Tekshirish usuli: kodni uzunligi 0, 1, 2 bo'lgan ro'yxatlarda qo'lda bajaring.

## Xulosa

- Linked list - tugunlar zanjiri: tartibni xotiradagi joy emas, `next` (va doubly list'da `prev`) havolalari belgilaydi. Shu sababli boshiga va havolasi bor joyga qo'shish O(1).
- Narxi: indeks bo'yicha kirish va qidirish O(n). O(1) amallar faqat joyga havola qo'lda bo'lganda ishlaydi.
- Pointer'lar tartibi muhim: avval yangi tugunning havolalarini to'ldiring, keyin mavjud tugunlarniki o'zgartiring.
- Singly list'da tugunni faqat o'zi bo'yicha o'chirish O(n) (oldingisi kerak), doubly list'da O(1). Tail pointer qo'shishni tezlashtiradi, lekin oxirgini o'chirishni emas.
- Sentinel tugun bo'sh ro'yxat va chekka tugunlar uchun `if` shartlarini yo'qotadi va kodni bir xil qiladi.
- Amalda ko'p hollarda massiv yaxshiroq (cache, xotira); ro'yxat joyga havola saqlanadigan holatlar (LRU) uchun.
