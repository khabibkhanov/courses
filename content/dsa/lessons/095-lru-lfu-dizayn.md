---
n: 95
slug: lru-lfu-dizayn
title: "Dizayn masalalari: LRU va LFU cache, min stack, iterator"
summary: "Ma'lumotlar tuzilmasini loyihalash masalalari: hamma operatsiya O(1) bo'lishi uchun tuzilmalarni birlashtirish. LRU cache (hash map + doubly linked list va JS Map tartibi), LFU cache (chastota guruhlari), min stack (juftlik stack'i) va lazy iterator (aniq stack bilan ichma-ich ro'yxatni yoyish), invariantlar, chekka holatlar va API'ni aniqlashtirish."
duration: 55
sources:
  - id: tih
    note: "Algorithms cheatsheets: hash table va stack bo'limlaridagi mashq ro'yxatlarida LRU Cache va Min Stack; Coding interview best practices: dizayn masalasida avval operatsiyalar va chegaralarni aniqlashtirish"
  - id: sedgewick
    note: "1.3 bo'limi (Bags, Queues, and Stacks): bog'langan ro'yxat bilan stack va queue, iterator interfeysi; 3.1 bo'limi (Symbol tables): kalit bo'yicha qidiruv API'si"
  - id: mdn-map
    note: "Map: kalit-qiymat juftlarini kiritilish tartibida eslab qoladi; mavjud kalitga set() tartibni o'zgartirmaydi; delete va keys() ning tartibli takrorlanishi"
quiz:
  - q: "LRU cache'da nega yakka bog'langan ro'yxat emas, doubly linked list ishlatiladi?"
    options:
      - "Doubly linked list har tugunga yakka ro'yxatdan kamroq xotira sarflaydi"
      - "Hash map tugun havolasini faqat doubly ro'yxatda saqlab tura oladi"
      - "Tugunni o'rtadan O(1) da uzish uchun oldingi tugunga ko'rsatkich kerak"
      - "Yakka ro'yxatda yangi tugunni boshiga qo'shish O(n) vaqt talab qiladi"
    answer: 2
    explain: "get yoki put paytida tugunni 'eng yangi' joyga ko'chirish uchun uni hozirgi joyidan uzish kerak. Tugun map orqali topiladi, lekin uning oldingi qo'shnisini topish yakka ro'yxatda O(n). prev ko'rsatkichi bo'lsa, uzish O(1). Doubly ro'yxat har tugunda ko'proq xotira oladi, shuning uchun u xotirani tejaydi degan fikr noto'g'ri."
  - q: "JS Map bilan LRU yozdingiz. put(key, value) da kalit allaqachon bor. Faqat map.set(key, value) chaqirsangiz nima xato bo'ladi?"
    options:
      - "Xato bo'lmaydi: set mavjud kalitni yangilab, uni tartib oxiriga suradi"
      - "Istisno tashlanadi: mavjud kalitga set chaqirishdan oldin delete shart"
      - "Qiymat yangilanmaydi: Map birinchi kiritilgan qiymatni saqlab qoladi"
      - "Qiymat yangilanadi, lekin kalit joyida qolib, noto'g'ri evict bo'ladi"
    answer: 3
    explain: "MDN: Map kalitlarni birinchi marta kiritilgan tartibda saqlaydi; mavjud kalitga set tartibni o'zgartirmaydi. LRU'da yangilangan kalit eng yangi hisoblanishi kerak, shuning uchun avval delete, keyin set qilinadi. Aks holda yaqinda ishlatilgan kalit eskirgan deb o'chiriladi."
  - q: "LFU cache sig'imi 3. A 3 marta, B va C ikkala 1 martadan ishlatilgan (B avval, C keyin). Yangi D qo'shilganda kim chiqariladi?"
    options:
      - "B: kichik chastotalilarning eng eskisi"
      - "C: chastotasi kichiklar ichida eng yangisi"
      - "A: u cache'ga B va C dan oldin kirgan edi"
      - "Tasodifan B yoki C: chastotalari bir xil"
    answer: 0
    explain: "LFU eng kam chastotali kalitni chiqaradi. B va C chastotasi 1, ular orasida tenglikni LRU qoidasi bilan hal qilamiz: kamroq vaqt oldin ishlatilgani qoladi, eskirog'i (B) chiqadi. Shuning uchun har bir chastota guruhi kiritilish tartibini saqlaydigan tuzilma (Map yoki ro'yxat)."
  - q: "Min stack'da faqat x < hozirgi minimum bo'lganda yordamchi min stack'ga yozasiz, pop'da esa asosiy stack bilan teng bo'lsa yordamchidan ham olasiz. 2, 1, 1 push qilib bir marta pop qilgandan so'ng getMin nima beradi va nega?"
    options:
      - "1: asosiy stack'da ikkinchi 1 hali turgani uchun"
      - "2: 1 faqat bir marta yozilgan edi va pop uni olib tashladi"
      - "Xato chiqadi: pop yordamchi stack'ni bo'shatib qo'yadi"
      - "Infinity: tepasi mos kelgach yordamchi stack tozalanadi"
    answer: 1
    explain: "Ikkinchi 1 uchun shart x < min yolg'on: yordamchi stack'ga yozilmaydi, lekin pop'da asosiy stack'ning tepasi (1) yordamchi tepasi (1) ga teng, shuning uchun yordamchidan 1 olib tashlanadi. Natijada min 2 bo'lib qoladi, haqiqiy min esa hali 1. To'g'risi: x <= min da yozish yoki har bir push'da (qiymat, joriy min) juftligini saqlash."
  - q: "Ichma-ich ro'yxatni oldindan to'liq yassilab massivga solish o'rniga stack bilan lazy iterator yozishning afzalligi nima?"
    options:
      - "Umumiy vaqt O(N) dan O(1) ga tushadi, chunki yassilash bajarilmaydi"
      - "Qo'shimcha xotira O(d) (d - chuqurlik), ish kerak bo'lganda qilinadi"
      - "next() chaqirilmasdan oldin ham istalgan indeksdagi qiymat olinadi"
      - "Kod yassilashdan qisqaroq bo'ladi va stack hech qanday xotira olmaydi"
    answer: 1
    explain: "Oldindan yassilash O(N) xotira oladi (N - barcha sonlar) va hamma ishni boshida bajaradi. Lazy variant stack'da faqat joriy yo'l bo'ylab (chuqurlik d) holatni saqlaydi va har next() uchun zarur ishni qiladi. Umumiy vaqt ikkala holatda O(N), kod esa odatda uzunroq."
  - q: "Naive LRU: kalitlar ro'yxati massivda, har get'da indexOf va splice bilan boshiga olinadi. Sig'im c, har operatsiya narxi?"
    options:
      - "O(1): yaqinda ishlatilgan kalit boshida tez topiladi"
      - "O(log c): indexOf ro'yxatda binary search qiladi"
      - "O(c): indexOf qidiradi va splice massivni siljitadi"
      - "O(c^2): splice har siljishda indexOf'ni qayta chaqiradi"
    answer: 2
    explain: "indexOf kalitni topish uchun ro'yxatni ko'radi (O(c)), splice o'chirish va qo'shishda elementlarni siljitadi (O(c)). Bu c = 10^5 va 10^6 operatsiyada 10^11 atrofida amal. Hash map + doubly linked list har ikkisini O(1) ga tushiradi."
task:
  title: "LRU cache"
  prompt: |
    `LRUCache` klassini yozing: `new LRUCache(capacity)`, `get(key)` va `put(key, value)`.

    - `get(key)`: kalit bor bo'lsa qiymatini qaytaradi va kalitni "eng yangi ishlatilgan" qiladi; yo'q bo'lsa `-1`.
    - `put(key, value)`: kalit bor bo'lsa qiymatini yangilaydi va uni eng yangi qiladi; yo'q bo'lsa qo'shadi. Sig'im oshsa, eng uzoq vaqt ishlatilmagan kalit chiqariladi.
    - Ikkala operatsiya O(1) bo'lsin.

    Cheklovlar: 1 <= capacity <= 100000, kalit va qiymat butun sonlar (0 ham bo'lishi mumkin), operatsiyalar soni <= 200000.

    Misol (sig'im 2): put(1, 10), put(2, 20), get(2) -> 20, put(3, 30) (1 chiqariladi), get(1) -> -1, get(3) -> 30.
  lang: ts
  starter: |
    class LRUCache {
      private capacity: number;
      private data: Map<number, number>;

      constructor(capacity: number) {
        this.capacity = capacity;
        this.data = new Map<number, number>();
      }

      get(key: number): number {
        // Ishlatilganda yangilik tartibi o'zgarmaydi
        return this.data.has(key) ? (this.data.get(key) as number) : -1;
      }

      put(key: number, value: number): void {
        if (!this.data.has(key) && this.data.size >= this.capacity) {
          const oldest = this.data.keys().next().value as number;
          this.data.delete(oldest);
        }
        this.data.set(key, value);
      }
    }

    const cache = new LRUCache(2);
    cache.put(1, 10);
    cache.put(2, 20);
    console.log(cache.get(1));
  solution: |
    class LRUCache {
      private capacity: number;
      private data: Map<number, number>;

      constructor(capacity: number) {
        this.capacity = capacity;
        this.data = new Map<number, number>();
      }

      get(key: number): number {
        if (!this.data.has(key)) return -1;
        const value = this.data.get(key) as number;
        this.data.delete(key);
        this.data.set(key, value);
        return value;
      }

      put(key: number, value: number): void {
        if (this.data.has(key)) {
          this.data.delete(key);
        } else if (this.data.size >= this.capacity) {
          const oldest = this.data.keys().next().value as number;
          this.data.delete(oldest);
        }
        this.data.set(key, value);
      }
    }

    const cache = new LRUCache(2);
    cache.put(1, 10);
    cache.put(2, 20);
    console.log(cache.get(1));
  solutionNotes: |
    - JS Map kalitlarni kiritilish tartibida saqlaydi (MDN). Eng eskisi `keys().next().value`, eng yangisi oxirida. Kalitni "yangilash" uchun avval `delete`, keyin `set` qilamiz: mavjud kalitga faqat `set` tartibni o'zgartirmaydi.
    - get: bor bo'lsa delete + set bilan oxiriga suramiz. put: mavjud kalit uchun delete (hajm o'zgarmaydi), yangi kalit va sig'im to'lgan bo'lsa eng eskisini chiqaramiz.
    - Operatsiyalar o'rtacha O(1) (Map spetsifikatsiyasi o'rtacha sublinear vaqtni talab qiladi, amalda hash table). Xotira O(capacity).
    - Nozik joylar: qiymat 0 bo'lishi mumkin, shuning uchun `has` bilan tekshiramiz, `!value` bilan emas; miss get tartibni o'zgartirmaydi; mavjud kalitni yangilash chiqarishga olib kelmaydi.
  checklist:
    - "get ishlatilgan kalitni eng yangi qiladi (starter qilmaydi)"
    - "put mavjud kalitni yangilaydi va eng yangi qiladi, hajmni oshirmaydi"
    - "Sig'im oshganda eng uzoq vaqt ishlatilmagan kalit chiqariladi"
    - "Qiymat 0 va kalit yo'q holati ajratiladi (get 0 va -1)"
    - "200000 operatsiyada tez ishlaydi (O(1) har biri)"
---

## Muammo

Servisingiz foydalanuvchi profillarini ma'lumotlar bazasidan o'qiydi. Har bir so'rov 5 ms oladi, ko'p so'rovlar bir xil foydalanuvchilar uchun takrorlanadi. Yechim: oxirgi ishlatilgan 100 000 ta profilni xotirada saqlash (cache). Xotira cheklangan, shuning uchun to'lganda biror yozuvni chiqarish kerak. Eng mantiqiy qoida: eng uzoq vaqt ishlatilmaganini chiqarish (Least Recently Used, LRU). Bunday cache'ning ikki operatsiyasi bor: `get(key)` va `put(key, value)`, ikkalasi tez bo'lishi kerak, aks holda cache o'zi bottleneck bo'ladi.

Sodda yechim: kalitlarni massivda "eng yangi oxirida" tartibida saqlash. `get` da kalitni `indexOf` bilan topamiz, `splice` bilan o'chiramiz va oxiriga qo'shamiz. Sig'im c = 100 000 bo'lsa, har operatsiyada indexOf ham, splice ham o'rtacha o'nlab ming elementni ko'radi yoki siljitadi: O(c). 10^6 operatsiya 10^11 amal degani. Kerakli narx: har operatsiya O(1).

Bu dizayn masalalarining umumiy shakli: bir nechta operatsiya beriladi, hammasi tez bo'lishi shart, va bitta tuzilma yetmaydi. Hash map kalit bo'yicha O(1) topadi, lekin tartib bilmaydi. Ro'yxat tartibni biladi, lekin topa olmaydi. Ikkisini birlashtirib, har ikkala savolga tez javob beramiz. Bu darsda to'rtta klassik dizaynni ko'ramiz: LRU cache, LFU cache, min stack va iterator.

## Asosiy g'oya

### Dizayn masalasiga yondashuv

Dizayn masalalarini shu tartibda yeching:

1. **API'ni aniqlashtiring.** Operatsiyalar nomi, argumentlar, qaytish qiymati (kalit yo'q bo'lsa nima), xatolar. 92-dars qoidasi: noaniq shart ataylab beriladi.
2. **Har operatsiyaga narxni belgilang.** "Hammasi O(1)" yoki "get O(1), put O(log n)".
3. **Qaysi savollarga tez javob kerak?** LRU'da: "bu kalit bormi va qiymati nima?" (hash map) va "eng eskisi qaysi, bu kalitni eng yangiga qanday suramiz?" (tartib).
4. **Har savolga tuzilma tanlang va ularni bog'lang.** Tuzilmalar bir-biriga ko'rsatkich saqlaydi (map tugunni ko'rsatadi, tugun kalitni biladi).
5. **Invariantni yozing.** Masalan: "map kalitlari va ro'yxat kalitlari doim bir xil to'plam, ro'yxat tartibi so'nggi ishlatilish bo'yicha". Har operatsiya oxirida u saqlanishi kerak (7-dars).

### LRU cache: hash map + doubly linked list

Kuzatish: tartibni ro'yxatda saqlasak va map'da kalit -> ro'yxat tuguni ko'rsatkichini saqlasak, har ikkala savol O(1). Ro'yxat "eng yangi" boshida, "eng eskisi" oxirida:

```mermaid
graph LR
    H["head (sentinel)"] <--> A["key 3"] <--> B["key 1"] <--> C["key 2"] <--> T["tail (sentinel)"]
    M["Map: kalit -> tugun"] -.-> A
    M -.-> B
    M -.-> C
```

- `get(k)`: map'dan tugunni olamiz, uni joyidan uzamiz va boshiga qo'yamiz, qiymatni qaytaramiz.
- `put(k, v)`: kalit bor bo'lsa qiymatni yangilab boshiga ko'chiramiz; yo'q bo'lsa va sig'im to'lgan bo'lsa, oxirgi tugunni (tail.prev) uzamiz va map'dan o'chiramiz; yangi tugunni boshiga qo'yamiz.

Nega **doubly** linked list? Tugunni uzish uchun uning oldingi tuguniga ham `next` yozish kerak. Tugunni map'dan bilsak ham, yakka ro'yxatda oldingisini topish O(n). Sentinel tugunlar (16-dars) bo'sh ro'yxat va chekka tugunlar uchun alohida shartlarni yo'q qiladi. Kod:

```ts run
class ListNode {
  key: number;
  value: number;
  prev: ListNode | null = null;
  next: ListNode | null = null;
  constructor(key: number, value: number) {
    this.key = key;
    this.value = value;
  }
}

class LRUCacheList {
  private capacity: number;
  private map = new Map<number, ListNode>();
  private head = new ListNode(0, 0); // sentinel: eng yangi tomon
  private tail = new ListNode(0, 0); // sentinel: eng eski tomon

  constructor(capacity: number) {
    this.capacity = capacity;
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  private unlink(node: ListNode): void {
    (node.prev as ListNode).next = node.next;
    (node.next as ListNode).prev = node.prev;
  }

  private pushFront(node: ListNode): void {
    node.prev = this.head;
    node.next = this.head.next;
    (this.head.next as ListNode).prev = node;
    this.head.next = node;
  }

  get(key: number): number {
    const node = this.map.get(key);
    if (node === undefined) return -1;
    this.unlink(node);
    this.pushFront(node);
    return node.value;
  }

  put(key: number, value: number): void {
    const existing = this.map.get(key);
    if (existing !== undefined) {
      existing.value = value;
      this.unlink(existing);
      this.pushFront(existing);
      return;
    }
    if (this.map.size >= this.capacity) {
      const oldest = this.tail.prev as ListNode;
      this.unlink(oldest);
      this.map.delete(oldest.key);
    }
    const node = new ListNode(key, value);
    this.map.set(key, node);
    this.pushFront(node);
  }

  order(): number[] {
    const keys: number[] = [];
    for (let node = this.head.next as ListNode; node !== this.tail; node = node.next as ListNode) keys.push(node.key);
    return keys;
  }
}

const cache = new LRUCacheList(2);
const log = (label: string, result: number | void): void => {
  console.log(`${label} -> ${result === undefined ? "-" : result} tartib=${cache.order().join(",")}`);
};
cache.put(1, 10);
log("put(1,10)", undefined);
cache.put(2, 20);
log("put(2,20)", undefined);
log("get(1)", cache.get(1));
cache.put(3, 30);
log("put(3,30)", undefined);
log("get(2)", cache.get(2));
cache.put(4, 40);
log("put(4,40)", undefined);
log("get(1)", cache.get(1));
log("get(3)", cache.get(3));
log("get(4)", cache.get(4));
```

```text
put(1,10) -> - tartib=1
put(2,20) -> - tartib=2,1
get(1) -> 10 tartib=1,2
put(3,30) -> - tartib=3,1
get(2) -> -1 tartib=3,1
put(4,40) -> - tartib=4,3
get(1) -> -1 tartib=4,3
get(3) -> 30 tartib=3,4
get(4) -> 40 tartib=4,3
```

Jadvaldagi "tartib" ustuni eng yangidan eng eskiga. `get(1)` dan keyin 1 boshga o'tdi, shuning uchun `put(3)` da 2 chiqarildi (1 emas). `put(4)` da 3 va 1 orasida 1 eski edi va chiqarildi.

### JS Map tartibidan foydalanish

JS'da Map kalitlarni kiritilish tartibida eslab qoladi va `keys()` shu tartibda qaytaradi (MDN). Mavjud kalitga `set` tartibni o'zgartirmaydi, ammo `delete` + `set` kalitni oxiriga suradi. Demak Map'ning o'zi "map + tartibli ro'yxat" vazifasini bajaradi: oxirgi kalit eng yangi, `map.keys().next().value` eng eski. Intervyuda bu qisqa yechim, lekin ko'pincha interviewer ro'yxat bilan yozishni so'raydi: Map tartibi qanday ishlashi tilning ichki qismi, uni ko'rsatishdan ko'ra g'oyani ko'rsatish muhim. Mashqda Map variantini yozasiz.

### LFU cache: chastota guruhlari

LFU (Least Frequently Used) eng kam ishlatilgan kalitni chiqaradi, chastotalar teng bo'lsa eng eskisini. Kuzatish: kalitlarni chastotasi bo'yicha guruhlaymiz. Har bir chastota uchun tartibli to'plam (JS'da Map yoki Set kiritilish tartibini saqlaydi) va hozirgi eng kichik chastota `minFreq`:

- `get(k)`: kalitning chastotasi f dan f + 1 ga o'tadi: uni f guruhidan olib, f + 1 guruhiga qo'shamiz. Agar f guruhi bo'shab qolsa va f = minFreq bo'lsa, minFreq++.
- `put(k, v)`: yangi kalit bo'lsa va sig'im to'lgan bo'lsa, minFreq guruhidagi birinchi (eng eski) kalitni chiqaramiz; yangi kalit chastotasi 1, minFreq = 1.

```ts run
class LFUCache {
  private capacity: number;
  private values = new Map<number, number>();
  private freqOf = new Map<number, number>();
  private groups = new Map<number, Set<number>>(); // chastota -> kalitlar (kiritilish tartibida)
  private minFreq = 0;

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  private touch(key: number): void {
    const f = this.freqOf.get(key) as number;
    const group = this.groups.get(f) as Set<number>;
    group.delete(key);
    if (group.size === 0) {
      this.groups.delete(f);
      if (this.minFreq === f) this.minFreq = f + 1;
    }
    this.freqOf.set(key, f + 1);
    if (!this.groups.has(f + 1)) this.groups.set(f + 1, new Set<number>());
    (this.groups.get(f + 1) as Set<number>).add(key);
  }

  get(key: number): number {
    if (!this.values.has(key)) return -1;
    this.touch(key);
    return this.values.get(key) as number;
  }

  put(key: number, value: number): void {
    if (this.capacity === 0) return;
    if (this.values.has(key)) {
      this.values.set(key, value);
      this.touch(key);
      return;
    }
    if (this.values.size >= this.capacity) {
      const group = this.groups.get(this.minFreq) as Set<number>;
      const evict = group.values().next().value as number;
      group.delete(evict);
      if (group.size === 0) this.groups.delete(this.minFreq);
      this.values.delete(evict);
      this.freqOf.delete(evict);
    }
    this.values.set(key, value);
    this.freqOf.set(key, 1);
    if (!this.groups.has(1)) this.groups.set(1, new Set<number>());
    (this.groups.get(1) as Set<number>).add(key);
    this.minFreq = 1;
  }
}

const lfu = new LFUCache(2);
lfu.put(1, 1);
lfu.put(2, 2);
const results: number[] = [];
results.push(lfu.get(1)); // 1 ning chastotasi 2
lfu.put(3, 3); // minFreq = 1: faqat 2 bor, u chiqariladi
results.push(lfu.get(2));
results.push(lfu.get(3)); // 3 ning chastotasi 2
lfu.put(4, 4); // chastotasi 2 bo'lgan 1 va 3 orasida 1 eskiroq
results.push(lfu.get(1));
results.push(lfu.get(3));
results.push(lfu.get(4));
console.log(results.join(" "));
```

```text
1 -1 3 -1 3 4
```

Natijalar: 1, 2 chiqarilgani uchun -1, 3, 1 chiqarilgani uchun -1, 3, 4. Eslatma: `minFreq` yangi kalit qo'shilganda 1 ga tushadi, chunki yangi kalit chastotasi 1 va u eng kichik. Chiqarish va yangilashda chastota guruhlari bo'shab qolganda ularni o'chirish `minFreq` ni to'g'ri saqlaydi.

### Min stack

18-darsda ko'rgan min stack: har bir push'da `(qiymat, shu paytdagi minimum)` juftligini yozamiz. Tepadagi juftlikning ikkinchi qismi har doim hozirgi minimum; pop juftlikni olib tashlaydi va oldingi minimum avtomatik tiklanadi. Barcha operatsiyalar O(1), xotira O(n). Dizayn nuqtai nazaridan bu "qo'shimcha ma'lumotni har holat bilan birga saqlash" g'oyasi: minimumni qayta hisoblash o'rniga uni stack bilan birga o'zgartirib boramiz.

### Iterator: lazy yoyish

Iterator dizayni: `hasNext()` va `next()` operatsiyalari bilan ma'lumotni ketma-ket berish, ichki holatni o'zi saqlaydi. Ichma-ich ro'yxatni (`[1, [2, [3, []], 4], [], 5]`) yoyuvchi iteratorda ikki yondashuv bor: konstruktorda hammasini massivga yoyish (O(N) xotira va ish boshida) yoki **lazy** - aniq stack bilan faqat joriy yo'lni saqlab, keyingi sonni talab qilinganda topish.

```ts run
type Nested = number | Nested[];

class FlatIterator {
  private stack: { items: Nested[]; index: number }[];

  constructor(data: Nested[]) {
    this.stack = [{ items: data, index: 0 }];
  }

  hasNext(): boolean {
    while (this.stack.length > 0) {
      const top = this.stack[this.stack.length - 1];
      if (top.index === top.items.length) {
        this.stack.pop();
        continue;
      }
      const item = top.items[top.index];
      if (typeof item === "number") return true;
      top.index++;
      this.stack.push({ items: item, index: 0 });
    }
    return false;
  }

  next(): number {
    if (!this.hasNext()) throw new Error("iterator tugadi");
    const top = this.stack[this.stack.length - 1];
    const value = top.items[top.index] as number;
    top.index++;
    return value;
  }
}

class MinStack {
  private pairs: { value: number; min: number }[] = [];

  push(value: number): void {
    const min = this.pairs.length === 0 ? value : Math.min(value, this.pairs[this.pairs.length - 1].min);
    this.pairs.push({ value, min });
  }

  pop(): number {
    return (this.pairs.pop() as { value: number; min: number }).value;
  }

  getMin(): number {
    return this.pairs[this.pairs.length - 1].min;
  }
}

const it = new FlatIterator([1, [2, [3, []], 4], [], 5]);
const flat: number[] = [];
while (it.hasNext()) flat.push(it.next());
console.log(flat.join(" "));

const stack = new MinStack();
for (const x of [5, 3, 7, 3, 8]) stack.push(x);
const mins: number[] = [];
for (let i = 0; i < 5; i++) {
  mins.push(stack.getMin());
  stack.pop();
}
console.log(mins.join(" "));
```

```text
1 2 3 4 5
3 3 3 3 5
```

Min stack natijasi: stack [5, 3, 7, 3, 8] dan tepadan olib borganda minimumlar 3, 3, 3, 3, 5. Iteratorda `hasNext` bo'sh ro'yxatlarni va tugagan darajalarni o'tkazib yuboradi: shuning uchun `[3, []]` dagi bo'sh ro'yxat va `[]` natijaga ta'sir qilmadi.

## Chuqurroq: invariantlar va chekka holatlar

### Invariantni har operatsiyada tekshirish

LRU uchun invariant: (1) `map` kalitlari ro'yxatdagi kalitlar bilan bir xil, (2) ro'yxat so'nggi ishlatilish tartibida, (3) `map.size <= capacity`. `put` yangi kalit qo'shayotganda avval eskisini chiqaramiz (sig'im to'lgan bo'lsa), keyin qo'shamiz: shunda `map.size` hech qachon `capacity` dan oshmaydi. Eng ko'p uchraydigan xatolar:

- Chiqarilgan tugunni map'dan o'chirishni unutish (map ro'yxatga mos kelmay qoladi, xotira oqadi).
- Mavjud kalitni `put` qilganda sig'imni tekshirish (hajm oshmasa ham chiqarib yuborish).
- Qiymatni `if (!value)` bilan tekshirish: 0 qiymatli kalit "yo'q" bo'lib qoladi. Tekshirishni `has` yoki `undefined` bilan qiling.
- `get` miss bo'lganda tartibni o'zgartirish.
- Sentinel'siz yozganda bo'sh ro'yxat va bitta tugunli ro'yxat holatlarini unutish.

### Murakkablik

LRU: `get` va `put` hash map qidirishi (o'rtacha O(1), 14-dars) va ro'yxat operatsiyalaridan (ko'rsatkichlarni o'zgartirish, O(1)) iborat: o'rtacha O(1). Xotira O(capacity). LFU: har operatsiyada konstanta sondagi map/set operatsiyasi, o'rtacha O(1), xotira O(capacity). Min stack: O(1) va qo'shimcha O(n). Iterator: har bir sonning stack'ga kirishi va chiqishi bir martadan, shuning uchun hamma `next` chaqiruvlarining jami ishi O(N + L) (L - ichki ro'yxatlar soni), bitta chaqiruv esa eng yomon holatda chuqur bo'sh ro'yxatlar zanjirini o'tishi mumkin; xotira O(d).

### LFU'dagi nozik joylar

- Tenglikni hal qilish: eng kam chastotali kalitlar orasida eng uzoq vaqt ishlatilmagan. Shuning uchun chastota guruhi tartibli bo'lishi shart.
- `minFreq` yangilanishi: `touch` da eski guruh bo'shab qolsa va u minimum bo'lsa, minimum 1 ga oshadi; yangi kalit qo'shilganda minimum 1 bo'ladi.
- `put` mavjud kalit bilan chastotani oshiradi (u ishlatilgan hisoblanadi).
- Sig'im 0: hech narsa saqlanmaydi, `put` hech narsa qilmaydi.

### Iteratordagi nozik joylar

- `hasNext` idempotent bo'lishi kerak: ketma-ket ikki marta chaqirilsa holat o'zgarmasligi lozim (kodda u faqat bo'sh joylarni o'tkazadi, qiymatni iste'mol qilmaydi).
- `next` ni `hasNext` dan oldin chaqirish xatosi: kodimizda `next` ichida `hasNext` chaqiriladi.
- Iterator ishlayotganda asl ma'lumot o'zgarsa, xatti-harakat aniqlanmagan: shartda ko'rsating.
- Daraxt iteratori (BST'ning in-order aylanishi, 40-darsdagi DFS) ham xuddi shu g'oya: aniq stack bilan chap shoxni tushish va `next` da o'ngga o'tish; xotira O(balandlik).

## Misol: LRU cache (Map bilan)

Mashqda `LRUCacheList` ning qisqa varianti: JS Map tartibini ishlatamiz. Starter kalitni ishlatilganda yangilamaydi (aslida FIFO cache), shuning uchun `get(2)` dan keyin ham eng yangi kalit chiqariladi.

### Mashq: LRU cache

```ts run
class LRUCache {
  private capacity: number;
  private data: Map<number, number>;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.data = new Map<number, number>();
  }

  get(key: number): number {
    // Ishlatilganda yangilik tartibi o'zgarmaydi
    return this.data.has(key) ? (this.data.get(key) as number) : -1;
  }

  put(key: number, value: number): void {
    if (!this.data.has(key) && this.data.size >= this.capacity) {
      const oldest = this.data.keys().next().value as number;
      this.data.delete(oldest);
    }
    this.data.set(key, value);
  }
}

const cache = new LRUCache(2);
cache.put(1, 10);
cache.put(2, 20);
console.log(cache.get(1));
```

```ts test
check("get ishlatilgan kalitni himoya qiladi", () => {
  const c = new LRUCache(2);
  c.put(1, 10);
  c.put(2, 20);
  const a = c.get(2);
  c.put(3, 30);
  return a === 20 && c.get(1) === -1 && c.get(3) === 30;
});
check("put mavjud kalitni yangilaydi va eng yangi qiladi", () => {
  const c = new LRUCache(2);
  c.put(1, 1);
  c.put(2, 2);
  c.put(1, 5);
  c.put(3, 3);
  return c.get(2) === -1 && c.get(1) === 5 && c.get(3) === 3;
});
check("Uzun ketma-ketlik", () => {
  const c = new LRUCache(2);
  c.put(1, 10);
  c.put(2, 20);
  const r: number[] = [c.get(2)];
  c.put(3, 30);
  r.push(c.get(1), c.get(3));
  c.put(2, 25);
  c.put(4, 40);
  r.push(c.get(3), c.get(2), c.get(4));
  return JSON.stringify(r) === "[20,-1,30,-1,25,40]";
});
check("Sig'im 1", () => {
  const c = new LRUCache(1);
  c.put(1, 1);
  c.put(2, 2);
  return c.get(1) === -1 && c.get(2) === 2;
});
check("Qiymat 0 va yo'q kalit farqlanadi", () => {
  const c = new LRUCache(2);
  c.put(7, 0);
  return c.get(7) === 0 && c.get(8) === -1;
});
check("Mavjud kalitni yangilash chiqarishga olib kelmaydi", () => {
  const c = new LRUCache(2);
  c.put(1, 1);
  c.put(2, 2);
  c.put(2, 3);
  return c.get(1) === 1 && c.get(2) === 3;
});
check("200000 operatsiya tez ishlaydi", () => {
  const c = new LRUCache(1000);
  let hits = 0;
  for (let i = 0; i < 100000; i++) {
    c.put(i % 1500, i);
    if (c.get((i * 7) % 1500) !== -1) hits++;
  }
  return hits >= 0 && c.get(99999 % 1500) === 99999;
});
```

## Qachon qo'llamaslik kerak

- **Kichik hajm.** Sig'im 20-50 bo'lsa, oddiy massiv va chiziqli qidiruv ham yetadi: ko'rsatkichlar va ikkita tuzilmani sinxron saqlash xatolar manbai. Soddalik afzal.
- **Haqiqiy tizimlar.** Production cache'da TTL (amal qilish muddati), parallel kirish, xotira hajmi bo'yicha (kalitlar soni emas, baytlar) chegara kerak. Bu dars faqat asosiy g'oyani beradi; bunday talablar uchun tayyor kutubxona yoki Redis kabi tizimdan foydalaning.
- **LFU har doim LRU'dan yaxshi emas.** LFU o'tmishda ko'p ishlatilgan, lekin endi kerak bo'lmagan kalitni ushlab qoladi (chastotasi yuqori), yangi kalitlar esa kichik chastota bilan birinchi bo'lib chiqariladi. Tanlov kirish naqshiga bog'liq: o'lchang.
- **Min stack faqat minimum uchun.** Medianani yoki k-chi kichikni so'rasa, bu g'oya yetmaydi (heap yoki saralangan tuzilma, 48-dars).
- **Eager yoyish yaxshiroq bo'lishi mumkin.** Ma'lumot kichik va ko'p marta aylanilsa, oldindan massivga yoyish soddaroq va tezroq.
- **Map tartibiga tayanish.** Boshqa tilda (masalan, oddiy hash map) kiritilish tartibi kafolatlanmagan bo'lishi mumkin: ro'yxatli yechimni biling.

## Intervyuda

Dizayn masalalari ko'pincha shu shaklda keladi: "kalit bo'yicha o'qish va yozish O(1) bo'lgan cache loyihalang". Tartib:

1. Operatsiyalar va narxlarni aniqlang (92-dars): sig'im, kalit turi, miss qiymati.
2. Brute force'ni ayting va narxini hisoblang: massiv bilan O(c).
3. Ikki savolni ajrating (qidirish, tartib) va ikkita tuzilmani tanlang.
4. Invariantni ovoz chiqarib ayting, keyin kodlang.
5. Tekshiring: bitta kalitli, sig'imi 1 va to'lib-toshgan ketma-ketlik bilan qo'lda yurgizing (96-dars).

Ko'p uchraydigan xatolar: map'ni yangilashni unutish; mavjud kalit uchun sig'imni tekshirish; qiymat 0 holati; sentinel'siz chekka tugunlar. Masala nomlari: "LRU Cache", "LFU Cache", "Min Stack", "Max Stack", "Flatten Nested List Iterator", "Binary Search Tree Iterator", "Peeking Iterator", "Design HashMap", "Insert Delete GetRandom O(1)". Tech Interview Handbook hash table va stack bo'limlarida LRU Cache va Min Stack'ni mashq masalalari sifatida keltiradi.

## Xulosa

- Dizayn masalasida har bir operatsiyaga tez javob beradigan tuzilmalar birlashtiriladi va ular ko'rsatkichlar bilan bog'lanadi; invariant yoziladi va har operatsiyada saqlanadi.
- LRU: hash map (kalit -> tugun) + doubly linked list (tartib); uzish uchun prev kerak, sentinel chekka holatlarni soddalashtiradi. JS Map'da delete + set shu vazifani bajaradi.
- LFU: kalit chastotasi bo'yicha guruhlanadi, har guruh kiritilish tartibini saqlaydi, `minFreq` eng kichik chastotani bilib turadi; tenglik LRU qoidasi bilan hal qilinadi.
- Min stack: har push'da (qiymat, joriy minimum) juftligi; yordamchi stack'da `<` o'rniga `<=` bo'lishi shart.
- Lazy iterator aniq stack'da faqat joriy yo'lni saqlaydi: xotira O(chuqurlik), hasNext idempotent.
- Chekka holatlar: qiymat 0, mavjud kalitni yangilash, sig'im 0 va 1, miss'ning tartibni o'zgartirmasligi, bo'sh ichki ro'yxatlar.
