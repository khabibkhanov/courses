---
n: 17
slug: linked-list-texnikalar
title: "Linked list texnikalari: fast/slow pointer, reverse, merge"
summary: "Linked list masalalarining uchta asosiy texnikasi: fast/slow pointer (o'rtani va siklni qo'shimcha xotirasiz topish, Floyd algoritmi va uning isboti), joyida teskarilash (prev, curr, next) va ikki saralangan ro'yxatni sentinel bilan birlashtirish. Texnikalarni birlashtirib palindrom ro'yxatni O(1) xotirada tekshirish."
duration: 60
sources:
  - id: tih
    note: "Linked list cheatsheet: texnikalar bo'limi (sentinel/dummy tugun, ikki pointer: o'rtani topish, sikl aniqlash, oxiridan k-chi tugun) va muhim savollar (Reverse a Linked List, Detect Cycle) hamda tavsiya etilgan masalalar (Merge Two Sorted Lists, Reorder List)"
  - id: clrs
    note: "Linked list bo'limi (Elementary Data Structures): ro'yxatni aylanish, tugunlarni qayta ulash; merge sort bo'limida saralangan ikki ro'yxatni birlashtirish g'oyasi (merge qadami)"
  - id: sedgewick
    note: "Bags, Queues, and Stacks bo'limi va merge sort bo'limi: linked list'ni teskarilash (iterativ va rekursiv) va saralangan ro'yxatlarni birlashtirish"
quiz:
  - q: "Ro'yxatda 6 ta tugun bor (1, 2, 3, 4, 5, 6). while (fast !== null && fast.next !== null) { slow = slow.next; fast = fast.next.next; } sikli tugagach slow qaysi tugunda turadi?"
    options:
      - "3-tugunda (birinchi o'rta)"
      - "5-tugunda"
      - "4-tugunda (ikkinchi o'rta)"
      - "null da"
    answer: 2
    explain: "Boshida slow = fast = 1. Birinchi qadam: slow = 2, fast = 3. Ikkinchi: slow = 3, fast = 5. Uchinchi: fast = 5 va fast.next = 6 null emas, shuning uchun slow = 4, fast = null. Sikl tugaydi, slow 4-tugunda. Juft uzunlikda bu ikkinchi o'rta. Birinchi o'rta kerak bo'lsa shart fast.next !== null && fast.next.next !== null bo'ladi."
  - q: "Floyd algoritmida tezliklar aynan 1 va 2. Nega 1 va 3 emas (ya'ni fast har qadamda 3 qadam yursa, sikl ichida ixtiyoriy boshlang'ich farq bilan nima bo'lishi mumkin)?"
    options:
      - "Istalgan boshlang'ich farqda ham albatta uchrashadi, qadam ko'proq"
      - "1 va 3 da uchinchi pointer kerak bo'lib, O(1) xotira yo'qoladi"
      - "1 va 3 da fast siklni sakrab o'tib ketadi va null'ga yetib qoladi"
      - "Masofa har qadamda 2 ga o'zgaradi: ixtiyoriy farqda uchrashish kafolatsiz"
    answer: 3
    explain: "1 va 2 da sikl ichidagi masofa har qadamda aynan 1 ga o'zgaradi (mod sikl uzunligi), shuning uchun u nolni sakray olmaydi va istalgan boshlang'ich farqda bir sikldan oshmay uchrashadi. 1 va 3 da masofa 2 ga o'zgaradi: sikl uzunligi juft va masofa toq bo'lsa, masofa hech qachon nolga teng bo'lmaydi. Ikkalasi head'dan birga boshlasa, 1 va 3 ham uchrashadi, lekin bu boshlang'ich holatga bog'liq. Sikl bor ro'yxatda fast hech qachon null'ga yetmaydi."
  - q: "reverseList da `curr.next = prev` qatori `const next = curr.next` dan OLDIN yozilsa nima bo'ladi?"
    options:
      - "Hech narsa: next qiymati curr.next yozilgandan keyin ham saqlanib qoladi"
      - "Ro'yxatning davomiga havola yo'qoladi va u birinchi tugundayoq uziladi"
      - "Ro'yxat sikl bo'lib qoladi: curr o'ziga ulanadi va while to'xtamaydi"
      - "TypeScript xato beradi: next e'lon qilinishidan oldin curr.next o'zgargan"
    answer: 1
    explain: "curr.next hozircha yagona havola bo'lib, ro'yxatning qolgan qismiga ishora qiladi. Uni prev bilan almashtirsak va keyingi tugunni oldindan saqlamagan bo'lsak, qolgan tugunlarga yetib bo'lmaydi: next = curr.next endi prev ni (birinchi qadamda null) oladi. Shuning uchun tartib: next = curr.next, curr.next = prev, prev = curr, curr = next."
  - q: "Ikki saralangan ro'yxatni (uzunliklari n va m) sentinel va tail bilan birlashtirish uchun vaqt va qo'shimcha xotira qancha?"
    options:
      - "O(n + m) vaqt, O(1) xotira: tugunlar qayta ulanadi"
      - "O(n * m) vaqt: har tugun ikkinchi ro'yxatni yuradi"
      - "O((n + m) log(n + m)) vaqt: natija saralanadi"
      - "O(n + m) vaqt va xotira: tugunlar nusxalanadi"
    answer: 0
    explain: "Har qadamda ikki ro'yxat boshidan kichigini tail'ga ulaymiz va oldinga siljiymiz: jami n + m qadam. Yangi tugun yaratilmaydi, faqat next havolalari o'zgaradi, shuning uchun qo'shimcha xotira O(1) (sentinel va bir necha havola). Ro'yxatlar allaqachon saralangan, saralash kerak emas."
  - q: "Floyd algoritmida pointer'lar uchrashgach, slow ni head'ga qaytarib ikkalasini 1 qadamdan yurgizsak, ular qayerda uchrashadi va nega?"
    options:
      - "Sikl boshida: head ham, uchrashuv nuqtasi ham undan mu qadam (mod lambda)"
      - "Sikl o'rtasida: uchrashuv nuqtasi sikl boshidan doim lambda/2 narida bo'ladi"
      - "head'da: k qadam lambda ga karrali, shuning uchun ikkalasi boshga qaytib keladi"
      - "Ro'yxat oxirida: ikkala pointer oxirgi tugunga bir paytda yetadi"
    answer: 0
    explain: "Uchrashguncha slow k qadam yurgan, fast 2k, ularning farqi k sikl uzunligi lambda ning karrali. Uchrashuv nuqtasi sikl boshidan (k - mu) mod lambda uzoqlikda, ya'ni sikl boshiga yetish uchun yana mu qadam kerak (mod lambda). Head'dan sikl boshigacha ham mu qadam. Ikkalasi bir tezlikda yursa mu qadamdan keyin sikl boshida uchrashadi."
  - q: "n = 100 000 tugunli ro'yxatni teskarilash uchun rekursiv yechim (reverse(head.next), keyin ulash) nima uchun xavfli?"
    options:
      - "Rekursiv yechim uzun ro'yxatda tugunlarning bir qismini yo'qotib qo'yadi"
      - "Chuqurlik n ga teng: call stack to'lib, RangeError chiqishi mumkin"
      - "Rekursiv yechim har qaytishda ro'yxatni qayta yuradi: O(n^2) vaqt"
      - "Linked list havolalarini rekursiya ichida o'zgartirib bo'lmaydi"
    answer: 1
    explain: "Rekursiv teskarilash to'g'ri, lekin n ta ichma-ich chaqiruv ochadi: stack chuqurligi O(n), JavaScript'da cheklangan (32-dars). Iterativ usul faqat uchta havola ishlatadi. Vaqt ikkala usulda ham O(n)."
task:
  title: "Palindrom ro'yxat (O(1) qo'shimcha xotira)"
  prompt: |
    Singly linked list berilgan: har bir tugun `{ value: number; next: ListNode | null }`. Qiymatlar ketma-ketligi boshidan ham, oxiridan ham bir xil o'qilsa (palindrom) `true`, aks holda `false` qaytaring.

    `isPalindromeList(head: ListNode | null): boolean` funksiyasini yozing. Qo'shimcha xotira O(1) bo'lishi kerak: ro'yxatni massivga ko'chirish mumkin emas. Funksiya tugagach ro'yxat boshlang'ich holatda qolishi kerak.

    Cheklovlar: 0 <= tugunlar soni <= 100000, O(n) vaqt. Rekursiya ishlatmang.

    Misollar:
    - `[1, 2, 2, 1]` -> `true`
    - `[1, 2, 3, 2, 1]` -> `true`
    - `[1, 2, 3]` -> `false`
    - `[]` -> `true`
  lang: ts
  starter: |
    type ListNode = { value: number; next: ListNode | null };

    function isPalindromeList(head: ListNode | null): boolean {
      // Hozir faqat birinchi va ikkinchi tugunni solishtiradi
      if (head === null || head.next === null) return true;
      return head.value === head.next.value;
    }

    const sample: ListNode = { value: 1, next: { value: 1, next: null } };
    console.log(isPalindromeList(sample));
  solution: |
    type ListNode = { value: number; next: ListNode | null };

    function reverse(head: ListNode | null): ListNode | null {
      let prev: ListNode | null = null;
      let curr = head;
      while (curr !== null) {
        const next: ListNode | null = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
      }
      return prev;
    }

    function isPalindromeList(head: ListNode | null): boolean {
      if (head === null || head.next === null) return true;
      // slow birinchi yarmining oxirgi tuguniga to'xtaydi
      let slow: ListNode = head;
      let fast: ListNode = head;
      while (fast.next !== null && fast.next.next !== null) {
        slow = slow.next!;
        fast = fast.next.next;
      }
      const secondHalf = reverse(slow.next);
      let left: ListNode | null = head;
      let right: ListNode | null = secondHalf;
      let ok = true;
      while (right !== null) {
        if (left!.value !== right.value) {
          ok = false;
          break;
        }
        left = left!.next;
        right = right.next;
      }
      slow.next = reverse(secondHalf);
      return ok;
    }

    const sample: ListNode = { value: 1, next: { value: 1, next: null } };
    console.log(isPalindromeList(sample));
  solutionNotes: |
    - Uch texnika birga: fast/slow bilan o'rtani topamiz, ikkinchi yarmini teskarilaymiz, ikki yarmini boshidan solishtiramiz.
    - Sikl sharti `fast.next !== null && fast.next.next !== null` slow'ni birinchi yarmining OXIRGI tuguniga qo'yadi. Juft uzunlikda ikkinchi yarm `slow.next` dan boshlanadi, toq uzunlikda o'rta tugun birinchi yarmda qoladi va solishtirishda qatnashmaydi (ikkinchi yarm qisqaroq, `right !== null` bo'yicha to'xtaymiz).
    - Ikkinchi yarmini qaytib teskarilab `slow.next` ga ulaymiz: ro'yxat tiklanadi, hatto erta `break` bo'lsa ham.
    - Murakkablik: vaqt O(n) (uch marta o'tish), xotira O(1).
    - Nozik joy: bo'sh va bitta tugunli ro'yxat palindrom.
  checklist:
    - "Bo'sh va bir tugunli ro'yxat true"
    - "Juft va toq uzunlikdagi palindromlar true"
    - "Palindrom bo'lmagan ro'yxatlar (turli joyda farq) false"
    - "Funksiyadan keyin ro'yxat avvalgi holatda qoladi"
    - "n = 100000 da rekursiyasiz ishlaydi"
---

## Muammo

Ish jarayonida sizga bitta tugun orqali ulangan zanjir (singly linked list, 16-dars) beriladi. Uning uzunligi noma'lum, undan massiv yaratishga ham ruxsat yo'q (xotira tor). Beshta savol tug'iladi:

- O'rtadagi tugun qayerda? Uzunlikni bilmaymiz.
- Ro'yxat oxirida `null` bormi yoki xatolik tufayli tugun o'ziga yoki oldingisiga ulanib sikl hosil bo'lganmi? Siklli ro'yxatda oddiy `while (node !== null)` hech qachon tugamaydi.
- Ro'yxatni teskari tartibda yurish kerak (singly list'da `prev` yo'q).
- Ikki saralangan ro'yxatni bitta saralanganga birlashtirish.
- Hammasini qo'shimcha O(n) xotirasiz qilish mumkinmi?

Oddiy javoblar xotira bilan to'lanadi: o'rtani topish uchun uzunlikni sanab ikkinchi marta yurish, siklni topish uchun ko'rilgan tugunlarni Set'ga yozish (15-dars), teskarilash uchun massivga ko'chirish. Quyidagi kod siklni Set bilan va Floyd usuli bilan topadi va ikkalasining narxini sanaydi: Set nechta tugunni saqlagan, ikkinchi usul nechta qadam qilgan.

```ts run
type ListNode = { value: number; next: ListNode | null };

// 0..n-1 qiymatli ro'yxat; cycleTo >= 0 bo'lsa oxirgi tugun shu indeksdagi tugunga ulanadi
function build(n: number, cycleTo: number): ListNode | null {
  const nodes: ListNode[] = [];
  for (let i = 0; i < n; i++) nodes.push({ value: i, next: null });
  for (let i = 0; i + 1 < n; i++) nodes[i].next = nodes[i + 1];
  if (cycleTo >= 0 && n > 0) nodes[n - 1].next = nodes[cycleTo];
  return n > 0 ? nodes[0] : null;
}

function hasCycleSet(head: ListNode | null): { cycle: boolean; stored: number } {
  const seen = new Set<ListNode>();
  for (let node = head; node !== null; node = node.next) {
    if (seen.has(node)) return { cycle: true, stored: seen.size };
    seen.add(node);
  }
  return { cycle: false, stored: seen.size };
}

function hasCycleFloyd(head: ListNode | null): { cycle: boolean; rounds: number } {
  let slow = head;
  let fast = head;
  let rounds = 0;
  while (fast !== null && fast.next !== null) {
    slow = slow!.next;
    fast = fast.next.next;
    rounds++;
    if (slow === fast) return { cycle: true, rounds };
  }
  return { cycle: false, rounds };
}

for (const [n, cycleTo] of [[1000, -1], [1000, 250], [100000, -1], [100000, 25000]]) {
  const head = build(n, cycleTo);
  console.log(`n=${n} cycleTo=${cycleTo} set=${JSON.stringify(hasCycleSet(head))} floyd=${JSON.stringify(hasCycleFloyd(head))}`);
}
```

```text
n=1000 cycleTo=-1 set={"cycle":false,"stored":1000} floyd={"cycle":false,"rounds":500}
n=1000 cycleTo=250 set={"cycle":true,"stored":1000} floyd={"cycle":true,"rounds":750}
n=100000 cycleTo=-1 set={"cycle":false,"stored":100000} floyd={"cycle":false,"rounds":50000}
n=100000 cycleTo=25000 set={"cycle":true,"stored":100000} floyd={"cycle":true,"rounds":75000}
```

Set usuli sikl bo'lmaganda n ta tugunni saqlaydi: O(n) xotira. Floyd usuli faqat ikkita havola ishlatadi va siklni topishi uchun kerak bo'lgan qadamlar soni ro'yxat uzunligidan oshmaydi. Shu texnikani (ikki pointer har xil tezlikda) va yana ikkitasini (teskarilash va birlashtirish) ko'ramiz.

## Asosiy g'oya

### Fast/slow pointer

Ikkita havola boshlanadi: `slow` har qadamda 1 tugun, `fast` 2 tugun yuradi.

**O'rtani topish.** `fast` ro'yxat oxiriga yetganda `slow` aynan yarim yo'lda turadi: fast ikki baravar tez yurgani uchun u n qadam yurganda slow n/2 qadam yurgan bo'ladi. Uzunlikni bilish shart emas, bir o'tishda tugaydi.

```ts
while (fast !== null && fast.next !== null) {
  slow = slow.next;
  fast = fast.next.next;
}
```

6 va 5 tugunli ro'yxatda (qiymatlar 1 dan):

| Ro'yxat | Boshida | 1-qadam | 2-qadam | 3-qadam | Natija |
| --- | --- | --- | --- | --- | --- |
| 1 2 3 4 5 6 | slow=1, fast=1 | slow=2, fast=3 | slow=3, fast=5 | slow=4, fast=null | slow=4 |
| 1 2 3 4 5 | slow=1, fast=1 | slow=2, fast=3 | slow=3, fast=5 | fast.next null, to'xtadi | slow=3 |

Toq uzunlikda aniq o'rta (3), juft uzunlikda ikkinchi o'rta (4). Birinchi o'rta kerak bo'lsa sikl sharti `fast.next !== null && fast.next.next !== null` bo'ladi: slow birinchi yarmining oxirgi tuguniga to'xtaydi. Qaysi o'rta kerakligi masalaga bog'liq (ro'yxatni ikkiga bo'lishda odatda birinchi o'rta kerak).

**Siklni topish (Floyd algoritmi, "tortoise and hare").** Ro'yxatda sikl bo'lsa, `fast` hech qachon `null` ga yetmaydi, ikkala pointer siklga kiradi va u yerda aylanadi. Sikldagi `fast` har qadamda `slow` ga nisbatan 1 qadam yaqinlashadi (fast 2, slow 1 yuradi). Masofa har qadamda 1 ga kamayadi (mod sikl uzunligi), shuning uchun nolni sakray olmaydi: ular albatta uchrashadi. Sikl yo'q bo'lsa fast `null` ga yetadi va sikl tugaydi.

Misol: 1 -> 2 -> 3 -> 4 -> 5 -> 6 va 6 -> 3 (6-tugun 3-tugunga ulangan).

```mermaid
flowchart LR
  A["1"] --> B["2"]
  B --> C["3"]
  C --> D["4"]
  D --> E["5"]
  E --> F["6"]
  F --> C
```

| Qadam | slow | fast |
| --- | --- | --- |
| 0 | 1 | 1 |
| 1 | 2 | 3 |
| 2 | 3 | 5 |
| 3 | 4 | 3 (5 -> 6 -> 3) |
| 4 | 5 | 5 (3 -> 4 -> 5) |

To'rtinchi qadamda ikkalasi 5-tugunda uchrashdi. Ro'yxat boshidan sikl boshigacha mu = 2 tugun (1, 2), sikl uzunligi lambda = 4 (3, 4, 5, 6).

**Sikl boshini topish.** Uchrashgandan keyin `slow` ni head'ga qaytaramiz, ikkala pointer'ni 1 qadamdan yurgizamiz: ular sikl boshida uchrashadi. Sabab: uchrashguncha slow k qadam, fast 2k qadam yurgan. Ikkalasi sikl ichida bir joyda, shuning uchun farq k = 2k - k sikl uzunligining karrali: k = m * lambda. Uchrashuv nuqtasi sikl boshidan k - mu qadam keyinda (mod lambda), ya'ni sikl boshiga yetish uchun yana mu qadam kerak (chunki k - mu + mu = k, mod lambda 0). Head'dan sikl boshigacha ham mu qadam. Jadvalda: (slow, fast) = (1, 5) -> (2, 6) -> (3, 3): sikl boshi 3-tugun. Hisob to'g'ri.

Vaqt O(n): slow sikl boshigacha mu qadam, fast esa uni sikl ichida lambda dan ko'p bo'lmagan qadamda quvib yetadi, ya'ni jami mu + lambda <= n qadam. Xotira O(1).

### Joyida teskarilash

Uchta havola kerak: `prev` (teskarilangan qism boshi), `curr` (hali ko'rilmagan qism boshi) va `next` (curr dan keyingisini saqlash). Tartib shart:

```ts
const next = curr.next;   // 1. davomini saqlaymiz
curr.next = prev;         // 2. havolani teskari qilamiz
prev = curr;              // 3. teskarilangan qism kengaydi
curr = next;              // 4. keyingi tugunga o'tamiz
```

Invariant: har bir iteratsiya boshida `prev` bilan boshlanuvchi zanjir boshlang'ich ro'yxatning birinchi qismining teskari ko'rinishi, `curr` bilan boshlanuvchi zanjir esa qolgan qismi. [1, 2, 3] uchun:

| Iteratsiya | curr | next | Amal | prev (teskari qism) | qolgan |
| --- | --- | --- | --- | --- | --- |
| boshida | 1 | - | - | null | 1 -> 2 -> 3 |
| 1 | 1 | 2 | 1.next = null | 1 -> null | 2 -> 3 |
| 2 | 2 | 3 | 2.next = 1 | 2 -> 1 -> null | 3 |
| 3 | 3 | null | 3.next = 2 | 3 -> 2 -> 1 -> null | bo'sh |

Sikl `curr === null` bo'lganda tugaydi, natija `prev`. Vaqt O(n), xotira O(1). Next'ni saqlashdan oldin `curr.next = prev` yozsangiz, davomga havola yo'qoladi.

### Saralangan ro'yxatlarni birlashtirish

Ikki saralangan ro'yxat A va B berilgan. G'oya 23-darsdagi merge qadamining o'zi: har ikkala ro'yxatning boshini solishtiramiz, kichigini natijaga ulaymiz, o'sha ro'yxatda oldinga siljiymiz. Natija ro'yxatining boshi bo'lmaganda `if` kerak bo'ladi; sentinel (16-dars) buni yo'qotadi: `tail = sentinel`, har bir qadamda `tail.next = kichik`, `tail = kichik`. A = [1, 4], B = [2, 3]:

| Qadam | A boshi | B boshi | tanlandi | natija |
| --- | --- | --- | --- | --- |
| 1 | 1 | 2 | 1 (A) | 1 |
| 2 | 4 | 2 | 2 (B) | 1 2 |
| 3 | 4 | 3 | 3 (B) | 1 2 3 |
| 4 | 4 | tugadi | qolgan A | 1 2 3 4 |

Ro'yxatlardan biri tugasa, ikkinchisining qolgan qismini bir amal bilan ulaymiz: `tail.next = a ?? b`. Vaqt O(n + m), xotira O(1): yangi tugun yo'q, faqat `next` havolalari o'zgaradi. Teng qiymatlarda birinchi ro'yxatdagi tugunni olsak (`a.value <= b.value`), birlashtirish barqaror (stable) bo'ladi.

## Chuqurroq: nozik joylar va variantlar

- **Sikl sharti.** `while (fast !== null && fast.next !== null)`: tartib muhim. `fast.next` ni `fast` null bo'lmagan holdagina o'qiymiz (short-circuit). Aks holda bo'sh va juft uzunlikli ro'yxatlarda null'ga murojaat xatosi bo'ladi.
- **n-chi tugunni oxiridan o'chirish.** Bu ham ikki pointer: `fast` n qadam oldinga yuradi, keyin ikkalasi birga yuradi; fast oxirga yetganda `slow` kerakli joyda. Pointer'lar orasidagi masofa doim n. Sentinel bilan o'chirish ham chekka holatsiz bo'ladi.
- **Rekursiv teskarilash.** `reverse(head.next)` ni chaqirib orqaga ulash mumkin, lekin chuqurlik n: stack chegarasiga yetishi mumkin (32-dars). Iterativ usul O(1) xotira ishlatadi va ro'yxat uzunligi cheklanmaydi.
- **Ro'yxatni o'zgartirish.** Teskarilash kirishdagi ro'yxatni buzadi. Funksiya tashqariga ro'yxatni tegishli holda qoldirishi kerak bo'lsa (masalan palindrom tekshiruvi), ikkinchi marta teskarilab tiklang. Bu intervyuda alohida muhokama qilinadigan nuqta.
- **Birlashtirish va k ta ro'yxat.** Ikkitasi O(n + m). k ta ro'yxat uchun har safar boshlarining eng kichigini heap'dan olamiz: O(N log k), bu yerda N - jami tugunlar (48-dars).
- **Saralash.** Linked list'ni merge sort bilan saralash tabiiy: o'rtani fast/slow bilan topamiz, ikkiga bo'lamiz, rekursiv saralaymiz, birlashtiramiz (23-dars). Massivdan farqli, bu yerda birlashtirish uchun qo'shimcha massiv kerak emas.
- **Sikl uzunligi.** Uchrashgach bitta pointer'ni uchrashuv nuqtasiga qaytib kelguncha yurgizsak, sikl uzunligi lambda chiqadi.

## Misol: to'rt texnika bitta kodda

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

function middleNode(head: ListNode | null): ListNode | null {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow!.next;
    fast = fast.next.next;
  }
  return slow;
}

function cycleStart(head: ListNode | null): ListNode | null {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast) {
      slow = head;
      while (slow !== fast) {
        slow = slow!.next;
        fast = fast!.next;
      }
      return slow;
    }
  }
  return null;
}

function reverseList(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null;
  let curr = head;
  while (curr !== null) {
    const next: ListNode | null = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}

function mergeSorted(a: ListNode | null, b: ListNode | null): ListNode | null {
  const sentinel: ListNode = { value: 0, next: null };
  let tail = sentinel;
  while (a !== null && b !== null) {
    if (a.value <= b.value) {
      tail.next = a;
      a = a.next;
    } else {
      tail.next = b;
      b = b.next;
    }
    tail = tail.next;
  }
  tail.next = a ?? b;
  return sentinel.next;
}

console.log(middleNode(fromArray([1, 2, 3, 4, 5, 6]))!.value, middleNode(fromArray([1, 2, 3, 4, 5]))!.value);

const looped = fromArray([1, 2, 3, 4, 5, 6])!;
let last = looped;
while (last.next !== null) last = last.next;
last.next = looped.next!.next; // 6 -> 3
console.log(cycleStart(looped)!.value, cycleStart(fromArray([1, 2, 3])));

console.log(JSON.stringify(toArray(reverseList(fromArray([1, 2, 3, 4])))));
console.log(JSON.stringify(toArray(reverseList(null))));
console.log(JSON.stringify(toArray(mergeSorted(fromArray([1, 4, 7]), fromArray([2, 3, 9, 10])))));
console.log(JSON.stringify(toArray(mergeSorted(null, fromArray([5])))));
```

```text
4 3
3 null
[4,3,2,1]
[]
[1,2,3,4,7,9,10]
[5]
```

Izoh. Birinchi qator: 6 tugunda 4, 5 tugunda 3 (jadvaldagi natijalar). Ikkinchi qator: sikl boshi 3-tugun, siklsiz ro'yxatda `null`. Teskarilash bo'sh ro'yxatda `null` qaytaradi (sikl bajarilmaydi). `mergeSorted` bo'sh ro'yxat bilan ham ishlaydi: `a ?? b` qolganini ulaydi.

### Mashq: palindrom ro'yxat

Uch texnikani birlashtiramiz: o'rtani toping (fast/slow), ikkinchi yarmini teskarilang, ikki yarmini solishtiring. O(1) qo'shimcha xotirada va ro'yxatni avvalgi holatda qoldirib. Starter faqat birinchi ikki tugunni solishtiradi.

```ts run
type ListNode = { value: number; next: ListNode | null };

function isPalindromeList(head: ListNode | null): boolean {
  // Hozir faqat birinchi va ikkinchi tugunni solishtiradi
  if (head === null || head.next === null) return true;
  return head.value === head.next.value;
}

const sample: ListNode = { value: 1, next: { value: 1, next: null } };
console.log(isPalindromeList(sample));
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
check("bo'sh ro'yxat palindrom", () => isPalindromeList(null) === true);
check("bitta tugun palindrom", () => isPalindromeList(build([5])) === true);
check("[1, 2] palindrom emas", () => isPalindromeList(build([1, 2])) === false);
check("juft uzunlik: [1, 2, 2, 1]", () => isPalindromeList(build([1, 2, 2, 1])) === true);
check("toq uzunlik: [1, 2, 3, 2, 1]", () => isPalindromeList(build([1, 2, 3, 2, 1])) === true);
check("farq o'rtada: [1, 2, 3, 4, 2, 1]", () => isPalindromeList(build([1, 2, 3, 4, 2, 1])) === false);
check("farq oxirida: [1, 2, 3, 2, 2]", () => isPalindromeList(build([1, 2, 3, 2, 2])) === false);
check("ro'yxat tiklanadi", () => {
  const head = build([1, 2, 3, 3, 2, 1]);
  isPalindromeList(head);
  return JSON.stringify(dump(head)) === "[1,2,3,3,2,1]";
});
check("n = 100000 palindrom va unga yagona farq", () => {
  const half = Array.from({ length: 50000 }, (_, i) => i);
  const full = [...half, ...[...half].reverse()];
  const broken = [...full];
  broken[70000] = -1;
  return isPalindromeList(build(full)) === true && isPalindromeList(build(broken)) === false;
});
```

Tahlil: sikl `fast.next !== null && fast.next.next !== null` slow'ni birinchi yarmining oxirgi tuguniga qo'yadi. `slow.next` dan boshlanuvchi ikkinchi yarmini teskarilaymiz va ikkala yarmini boshidan solishtiramiz. Toq uzunlikda o'rta tugun birinchi yarmda qoladi va ikkinchi yarm bir tugun qisqa: solishtirish ikkinchi yarm tugaganda to'xtaydi. Oxirida ikkinchi yarmini yana teskarilab `slow.next` ga ulaymiz.

## Qachon qo'llamaslik kerak

- **Xotira muammo bo'lmasa va o'qilishi muhim bo'lsa.** Palindromni tekshirish uchun ro'yxatni massivga ko'chirib ikki pointer bilan solishtirish oddiy, tushunarli va O(n) xotirada ishlaydi. Joyida teskarilash ro'yxatni vaqtincha buzadi: parallel kodda (boshqa oqim ro'yxatni o'qiyotganda) xavfli.
- **Ro'yxat o'zgarmas (immutable) bo'lsa.** Teskarilash va birlashtirish tugunlarni o'zgartiradi. Kirish o'zgartirilmasligi kerak bo'lsa nusxa kerak.
- **Ro'yxat emas, massiv bo'lsa.** Massivda o'rta `arr[n >> 1]`, teskarilash `reverse()`, ikki pointer indeks bilan: fast/slow kerak emas.
- **Sikl turini ajratish kerak bo'lsa.** Floyd siklni topadi, lekin birinchi takrorlanuvchi qiymatni yoki aniq tugunni Set orqali topish ba'zan oddiyroq (agar xotira cheklanmagan bo'lsa).
- **Funksional uslub.** Tugunlarni joyida o'zgartirish bilan funksional kod nomuvofiq.

## Intervyuda

Ro'yxat masalalarining katta qismi shu uch texnikaning birikmasi. Belgilar: "o'rta", "sikl", "oxiridan n-chi", "qo'shimcha xotirasiz", "joyida", "saralangan ro'yxatlar".

Ko'p uchraydigan masalalar: "Middle of the Linked List", "Linked List Cycle" va "Linked List Cycle II" (sikl boshi), "Reverse Linked List", "Reverse Linked List II" (qism teskarilash), "Merge Two Sorted Lists", "Palindrome Linked List", "Remove Nth Node From End of List", "Reorder List" (o'rta + teskarilash + navbatlab birlashtirish), "Sort List" (merge sort), "Merge k Sorted Lists" (heap).

Ko'p qilinadigan xatolar: `next` ni saqlamasdan havolani o'zgartirish; sikl shartida `fast.next` ni `fast` tekshirmasdan o'qish; bo'sh va bir tugunli ro'yxatni sinamaslik; teskarilashdan keyin birinchi yarmining oxirini `null` ga ulashni (yoki tiklashni) unutish; uchrashgach slow'ni head'ga qaytarishni adashtirish. Yaxshi odat: kodni 0, 1, 2 va 3 tugunli ro'yxatlarda qo'lda bajaring va savol bering: "kirishni o'zgartirish mumkinmi?"

## Xulosa

- Fast/slow pointer bir o'tishda o'rtani topadi (fast ikki baravar tez), siklni O(1) xotirada aniqlaydi (masofa har qadamda 1 ga o'zgaradi, nolni sakramaydi).
- Sikl boshi: uchrashgach slow ni head'ga qaytarib ikkalasini bir tezlikda yurgizing; ular mu qadamdan keyin sikl boshida uchrashadi.
- Joyida teskarilash uchta havola bilan: avval `next` saqlanadi, keyin `curr.next = prev`. Vaqt O(n), xotira O(1).
- Ikki saralangan ro'yxatni sentinel va tail bilan birlashtirish O(n + m) vaqt va O(1) xotirada bajariladi; `<=` barqarorlikni saqlaydi.
- Texnikalar birlashadi: palindrom ro'yxat = o'rtani topish + ikkinchi yarmini teskarilash + solishtirish (+ tiklash).
- Rekursiv variant chiroyli, lekin chuqurligi n: katta ro'yxatlarda iterativ yozing.
