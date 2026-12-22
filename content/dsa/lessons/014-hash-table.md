---
n: 14
slug: hash-table
title: "Hash table ichida: hash funksiya, chaining va open addressing"
summary: "Hash table qanday ishlaydi: hash funksiya va indeksga keltirish, to'qnashuvlar (collision), chaining (har katakda ro'yxat) va open addressing (linear probing, tombstone bilan o'chirish), load factor, resize va rehash, o'rtacha O(1) va eng yomon O(n) holatlari, JavaScript Map va Set kalit tengligi va tartibi."
duration: 60
sources:
  - id: clrs
    note: "Hash tables bobi: direct-address table, hash funksiya, chaining va open addressing, load factor, 'simple uniform hashing' farazi ostida kutilgan vaqt Theta(1 + alpha)"
  - id: sedgewick
    note: "3.4 bo'limi (Hash Tables): separate chaining va linear probing, resize siyosati (kod: LinearProbingHashST n >= m/2 da kattalashtiradi, SeparateChainingHashST n >= 10m da), o'chirishda klasterni qayta joylashtirish"
  - id: v8-hash
    note: "'Optimizing hash tables: hiding the hash code' maqolasi: Map, Set, WeakMap, WeakSet hash table ishlatadi; V8 da obyekt kaliti uchun hash kod tasodifiy son va u saqlanadi, chunki qiymatdan qayta hisoblab bo'lmaydi"
quiz:
  - q: "Chaining'li hash table'da m ta katak va n ta kalit bor; yuk koeffitsienti (load factor) alpha = n / m. Kalitlar bir tekis taqsimlansa, muvaffaqiyatsiz qidiruv kutilgan narxi qanday va nega resize qilinadi?"
    options:
      - "O(1) va alpha ahamiyatsiz: resize faqat xotirani tejash uchun"
      - "O(n): kalitlar bitta ro'yxatga tushadi, resize uni qisqartiradi"
      - "O(1 + alpha): alpha o'sib ketmasligi uchun m oshiriladi"
      - "O(log n): har katakda daraxt, resize uni muvozanatlab turadi"
    answer: 2
    explain: "Bir tekis taqsimlanganda har ro'yxatning kutilgan uzunligi n / m = alpha. Qidiruv hash hisoblash (1) va ro'yxatni ko'rish (alpha). n o'sib m o'zgarmasa alpha o'sadi, shuning uchun alpha ma'lum chegaradan oshganda m ni ikki baravar oshirib hamma kalitni qayta joylashtiramiz."
  - q: "Hash table kattalashtirilganda (m dan 2m ga) kalitlarni nega qayta hash qilib joylashtirish (rehash) kerak, ularni eski indekslarida qoldirib bo'lmaydimi?"
    options:
      - "Yo'q: indeks hash(key) % m, m o'zgarsa kalit boshqa joydan qidiriladi"
      - "Bo'ladi: eski kalitlar joyida topiladi, yangi kataklar bo'sh turadi"
      - "Bo'ladi: rehash faqat ro'yxatlarni qisqartirib, qidiruvni tezlatadi"
      - "Yo'q: m o'zgarganda hash(key) funksiyasining o'zi boshqa son qaytaradi"
    answer: 0
    explain: "Indeks = hash(key) % m. m o'zgarsa, ko'p kalit uchun yangi indeks boshqacha bo'ladi va get uni eski joyda topa olmaydi (qidirish yangi formula bilan boshlanadi). Hamma kalit bir marta qayta joylashtiriladi: O(n), lekin kengayishlar kam (har safar ikki baravar), shuning uchun amortizatsiyalangan O(1) (9-darsdagi dinamik massiv bilan bir xil argument)."
  - q: "Linear probing jadvalida 10, 24, 17 kalitlari h = key % 7 bilan joylashgan (hammasi 3-katakka tushadi: 3, 4, 5 kataklarda turadi). 24 ni o'chirib 4-katakni bo'sh qilib qo'ysak, 17 ni qidirganda nima bo'ladi?"
    options:
      - "17 topiladi: qidiruv bo'sh katakni o'tkazib yuborib, davom etadi"
      - "Xato tashlanadi, chunki klaster o'rtasida bo'sh katak bo'lishi mumkin emas"
      - "17 topiladi: o'chirish paytida u o'zi avtomatik 4-katakka ko'chadi"
      - "17 topilmaydi: qidiruv bo'sh 4-katakka yetganda to'xtaydi"
    answer: 3
    explain: "Linear probing'da qidiruv kalitni topguncha yoki bo'sh katakka duch kelguncha yuradi: bo'sh katak 'bunday kalit yo'q' degan signal. O'chirilgan katak bo'sh bo'lsa, undan keyingi kalitlar uchun zanjir uziladi. Yechim: tombstone (o'chirilgan belgisi, qidiruv davom etadi) yoki Sedgewick'cha klasterdagi keyingi kalitlarni qayta kiritish."
  - q: "Hamma kalitlar bitta katakka tushadigan yomon hash funksiya ('return 0') bilan chaining jadvalida n ta kalit qo'shilsa, jami narx qancha?"
    options:
      - "O(n): har qo'shish ro'yxat boshiga yozadi va O(1) bo'lib qoladi"
      - "O(n^2): har qo'shish o'sayotgan bitta ro'yxatni yuradi"
      - "O(n log n): uzun ro'yxat avtomatik daraxtga aylantiriladi"
      - "O(n): resize kalitlarni yangi kataklarga bir tekis tarqatadi"
    answer: 1
    explain: "Hamma kalit bitta ro'yxatda: k-kalitni qo'shishda mavjudligini tekshirish uchun k - 1 ta kalitni solishtiramiz, jami n(n - 1)/2. 'return 0' bilan resize ham yordam bermaydi. 'O(1)' o'rtacha ta'rifi hash funksiya yaxshi taqsimlashiga tayanadi. Tajovuzkor ataylab to'qnashadigan kalitlar yuborsa (hash flooding), shu holat yuz beradi; himoya: tasodifiy tuz (seed) bilan hash."
  - q: "Open addressing jadvalida o'chirilgan joylar tombstone bilan belgilanadi. Nega resize qarori used + tombstone (bandlar + tombstone'lar) bo'yicha qabul qilinadi, faqat used bo'yicha emas?"
    options:
      - "Chunki tombstone eski qiymatni saqlab, used bilan teng xotira egallaydi"
      - "Chunki tombstone o'rniga yangi kalit yozilmaydi, u abadiy band qoladi"
      - "Tombstone qidiruvni to'xtatmaydi: ular ko'paysa, qidiruv juda uzayadi"
      - "Farqi yo'q: faqat used bo'yicha qaror qilinsa ham qidiruv bir xil ishlaydi"
    answer: 2
    explain: "Muvaffaqiyatsiz qidiruv haqiqiy bo'sh (hech qachon band bo'lmagan) katakkacha yuradi, tombstone'lar esa uni to'xtatmaydi. Ko'p qo'shish-o'chirish ketma-ketligida tombstone'lar bo'sh kataklarni egallaydi, used kichik bo'lsa ham bo'sh katak qolmay, qidiruv butun jadvalni yuradi. Shuning uchun used + tombstone chegaradan oshganda jadval qayta quriladi va tombstone'lar yo'qoladi."
  - q: "const m = new Map(); m.set(NaN, 1); m.set({ id: 1 }, 2); Natija: m.get(NaN) va m.get({ id: 1 })?"
    options:
      - "1 va undefined: NaN topiladi, obyekt esa havola bo'yicha"
      - "undefined va 2: NaN !== NaN, obyektlar tarkibi bo'yicha teng"
      - "1 va 2: Map NaN ni ham, obyektni ham qiymatidan topadi"
      - "undefined va undefined: ikkalasi ham === bilan teng emas"
    answer: 0
    explain: "MDN: Map kalitlari SameValueZero bilan solishtiriladi: NaN NaN ga teng, obyektlar esa havola (identity) bilan. m.get({ id: 1 }) yangi obyektni sinaydi, u saqlangan obyekt emas, shuning uchun undefined. Obyekt kalitlar uchun V8 hash kodni obyektning o'zida saqlaydi (tasodifiy son)."
task:
  title: "Open addressing: butun sonlar to'plami (tombstone bilan)"
  prompt: |
    `IntHashSet` sinfini yozing: butun sonlar to'plami, **linear probing** (ochiq manzillash) va o'chirishda **tombstone** bilan. Dasturda `Set` yoki `Map` ishlatmang: jadvalni o'zingiz massivda quring.

    Metodlar:
    - `add(x)`: `x` to'plamda yo'q bo'lsa qo'shadi va `true` qaytaradi, bor bo'lsa `false`.
    - `has(x)`: bor-yo'qligini qaytaradi.
    - `delete(x)`: bor bo'lsa o'chiradi va `true`, aks holda `false`.
    - `size`: elementlar soni (o'zgaruvchi xossa).

    Cheklovlar: `x` butun son, |x| <= 10^9. Operatsiyalar soni 10^5 gacha, kutilgan vaqt har amal uchun O(1). Jadval to'lib qolmasligi va tombstone'lar to'planib ketmasligi kerak (qo'shish va o'chirish aralash ketma-ketliklarda ham).

    Misol:
    ```text
    const set = new IntHashSet();
    set.add(5)      -> true
    set.add(5)      -> false
    set.has(5)      -> true
    set.delete(5)   -> true
    set.has(5)      -> false
    set.size        -> 0
    ```
  lang: ts
  starter: |
    class IntHashSet {
      // Hozir hech narsa saqlamaydi
      add(x: number): boolean {
        return false;
      }
      has(x: number): boolean {
        return false;
      }
      delete(x: number): boolean {
        return false;
      }
      get size(): number {
        return 0;
      }
    }

    const set = new IntHashSet();
    console.log(set.add(5), set.has(5), set.size);
  solution: |
    class IntHashSet {
      private capacity = 8;
      private keys = new Int32Array(8);
      private states = new Uint8Array(8); // 0 bo'sh, 1 band, 2 tombstone
      private used = 0;
      private tombs = 0;

      get size(): number {
        return this.used;
      }

      private slotOf(x: number): number {
        return (Math.imul(x, 0x9e3779b1) >>> 0) % this.capacity;
      }

      private find(x: number): number {
        let i = this.slotOf(x);
        while (this.states[i] !== 0) {
          if (this.states[i] === 1 && this.keys[i] === x) return i;
          i = (i + 1) % this.capacity;
        }
        return -1;
      }

      private rebuild(newCapacity: number): void {
        const oldKeys = this.keys;
        const oldStates = this.states;
        this.capacity = newCapacity;
        this.keys = new Int32Array(newCapacity);
        this.states = new Uint8Array(newCapacity);
        this.tombs = 0;
        for (let j = 0; j < oldKeys.length; j++) {
          if (oldStates[j] === 1) {
            let i = this.slotOf(oldKeys[j]);
            while (this.states[i] === 1) i = (i + 1) % this.capacity;
            this.keys[i] = oldKeys[j];
            this.states[i] = 1;
          }
        }
      }

      has(x: number): boolean {
        return this.find(x) !== -1;
      }

      add(x: number): boolean {
        if (this.find(x) !== -1) return false;
        if ((this.used + this.tombs + 1) * 2 > this.capacity) {
          this.rebuild((this.used + 1) * 4 > this.capacity ? this.capacity * 2 : this.capacity);
        }
        let i = this.slotOf(x);
        while (this.states[i] === 1) i = (i + 1) % this.capacity;
        if (this.states[i] === 2) this.tombs--;
        this.keys[i] = x;
        this.states[i] = 1;
        this.used++;
        return true;
      }

      delete(x: number): boolean {
        const i = this.find(x);
        if (i === -1) return false;
        this.states[i] = 2;
        this.used--;
        this.tombs++;
        return true;
      }
    }

    const set = new IntHashSet();
    console.log(set.add(5), set.has(5), set.size);
  solutionNotes: |
    - Jadval: `keys` (Int32Array) va `states` (0 bo'sh, 1 band, 2 tombstone). Indeks: `hash(x) % capacity`, to'qnashuvda linear probing: keyingi katak (aylana bo'ylab).
    - `find`: bo'sh (0) katakkacha yuramiz; tombstone'dan o'tib ketamiz (zanjir uzilmasin), faqat band va kalit teng bo'lsa topildi.
    - `delete`: katakni tombstone qilamiz (bo'sh emas): aks holda undan keyingi kalitlar topilmay qoladi.
    - `add`: avval kalit yo'qligini tekshiramiz (`find`), keyin birinchi band bo'lmagan katakka (bo'sh yoki tombstone) yozamiz; tombstone ishlatilsa `tombs` kamayadi.
    - Resize: `used + tombs + 1` ning ikki baravari sig'imdan oshsa jadval qayta quriladi. Band kalitlar ko'p bo'lsa sig'im ikki baravar ortadi, asosan tombstone bo'lsa sig'im o'zgarmaydi va tombstone'lar yo'qoladi. Shu bilan yuk koeffitsienti (tombstone bilan) 1/2 dan oshmaydi va bo'sh katak doim bor, qidiruv to'xtaydi.
    - Murakkablik: kutilgan O(1) har amal (amortizatsiyalangan, rebuild hisobiga), xotira O(n). Nozik joy: har qo'shishdan oldin `find` va `used + tombs`ni hisobga olish.
  checklist:
    - "add va delete to'g'ri boolean qaytaradi, size mos o'zgaradi"
    - "O'chirilgan kalitdan keyingi kalitlar qidiruvda topilaveradi (tombstone)"
    - "Qo'shish-o'chirish aralash ketma-ketlikda jadval to'lib qolmaydi va sikl to'xtamay qolmaydi"
    - "Manfiy va nol kalitlar ishlaydi, 10^5 amal tez ishlaydi"
---

## Muammo

Servis so'rovlar oqimini qabul qiladi, har so'rovda foydalanuvchi ID'si bor. Bir xil ID dan qayta kelgan so'rovni rad etish kerak ("bu so'rovni avval ko'rdikmi?"). Ko'rilgan ID'larni massivda saqlab, har safar `seen.includes(id)` chaqirsak, bitta so'rov O(n), n ta so'rov esa O(n^2). Quyidagi hisob faqat solishtirishlar sonini beradi (barcha ID yangi, eng yomon holat):

```ts run
function linearDedupe(n: number): number {
  const seen: number[] = [];
  let comparisons = 0;
  for (let id = 0; id < n; id++) {
    let found = false;
    for (const x of seen) {
      comparisons++;
      if (x === id) {
        found = true;
        break;
      }
    }
    if (!found) seen.push(id);
  }
  return comparisons;
}

for (const n of [1000, 2000, 4000]) {
  console.log(`n=${n} comparisons=${linearDedupe(n)}`);
}
```

```text
n=1000 comparisons=499500
n=2000 comparisons=1999000
n=4000 comparisons=7998000
```

Kvadratik o'sish. ID'lar 0 dan 10^6 gacha son bo'lsa, `seen[id] = true` kabi bool massiv ishlardi (**direct-address table**): kalit o'zi indeks. Muammo: kalit maydoni katta bo'lsa (32-bitli ID: 4 milliard katak), satr kalitlar bo'lsa, bu yo'l yaroqsiz. G'oya: kalitni **hash funksiya** bilan kichik indeksga aylantiramiz va massivni kichik (m ta katak) qilamiz. Kalitlar maydoni m dan katta, shuning uchun ikki kalit bitta katakka tushishi mumkin (**to'qnashuv**, collision). Hash table shu g'oya va to'qnashuvni hal qilish usullari.

## Asosiy g'oya

### Hash funksiya va indeks

Hash funksiya kalitni butun songa aylantiradi: `h(key)`. Indeks `h(key) % m`. Yaxshi hash funksiya: bir xil kalit uchun doim bir xil natija (determinizm), tez hisoblanadi, turli kalitlar bo'yicha natijani bir tekis taqsimlaydi. Satrlar uchun odatiy usul: polinomial hash, `h = h * 31 + code` har belgi uchun (32-bit). `Math.imul` 32-bitli ko'paytirishni to'g'ri bajaradi.

Hech qanday hash funksiya to'qnashuvdan qutqarmaydi: kalitlar maydoni m dan katta bo'lsa, kamida ikki kalit bitta katakka tushadi (kabutarxona tamoyili). Savol to'qnashuv bo'lganda nima qilish. Ikkita asosiy yo'l bor.

### 1. Chaining (separate chaining)

Har katak ro'yxat (zanjir) saqlaydi. Kalit qo'shishda `h(key) % m` katagidagi ro'yxatga qo'shamiz. Qidirishda shu katakning ro'yxatini yuramiz. Narxi: hash hisoblash va ro'yxat uzunligi. Ro'yxat o'rtacha uzunligi **yuk koeffitsienti** (load factor) `alpha = n / m` (n - kalitlar soni, m - kataklar soni). CLRS: kalitlar har katakka teng ehtimol bilan tushadi degan faraz (simple uniform hashing) ostida muvaffaqiyatsiz qidiruvning kutilgan narxi Theta(1 + alpha). alpha ni chegaralab ushlash uchun n o'sganda m ni ham oshiramiz.

Resize qoidasi: `alpha` chegaradan (masalan, 0.75) oshganda m ni ikki baravar qilamiz va hamma kalitni qayta joylashtiramiz (**rehash**). Qayta joylashtirish shart, chunki indeks `h(key) % m` formulasi m ga bog'liq: m o'zgarsa eski indeks yaroqsiz. Kengayish O(n), lekin har safar ikki baravar, shuning uchun n ta qo'shishda jami ko'chirishlar < 2n va qo'shish amortizatsiyalangan O(1): 9-darsdagi dinamik massiv bilan bir xil hisob.

```ts run
function hashString(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (Math.imul(h, 31) + key.charCodeAt(i)) | 0;
  }
  return h >>> 0; // 0 .. 2^32 - 1
}

class ChainedMap {
  private buckets: [string, number][][];
  size = 0;
  resizes = 0;

  constructor(public capacity = 4) {
    this.buckets = Array.from({ length: capacity }, () => [] as [string, number][]);
  }

  private index(key: string): number {
    return hashString(key) % this.capacity;
  }

  get(key: string): number | undefined {
    for (const [k, v] of this.buckets[this.index(key)]) {
      if (k === key) return v;
    }
    return undefined;
  }

  set(key: string, value: number): void {
    const chain = this.buckets[this.index(key)];
    for (const entry of chain) {
      if (entry[0] === key) {
        entry[1] = value;
        return;
      }
    }
    chain.push([key, value]);
    this.size++;
    if (this.size > this.capacity * 0.75) this.resize(this.capacity * 2);
  }

  private resize(newCapacity: number): void {
    const old = this.buckets;
    this.capacity = newCapacity;
    this.buckets = Array.from({ length: newCapacity }, () => [] as [string, number][]);
    for (const chain of old) {
      for (const [k, v] of chain) this.buckets[this.index(k)].push([k, v]);
    }
    this.resizes++;
  }

  layout(): string {
    return this.buckets.map((chain, i) => `${i}:[${chain.map(([k]) => k).join(",")}]`).join(" ");
  }
}

const map = new ChainedMap();
for (const name of ["ali", "vali", "hasan", "husan", "zuhra", "bobur", "dilnoza"]) {
  map.set(name, name.length);
  console.log(`${name} size=${map.size} capacity=${map.capacity} resizes=${map.resizes}`);
}
console.log(map.layout());
console.log(map.get("zuhra"), String(map.get("kamola")));
```

```text
ali size=1 capacity=4 resizes=0
vali size=2 capacity=4 resizes=0
hasan size=3 capacity=4 resizes=0
husan size=4 capacity=8 resizes=1
zuhra size=5 capacity=8 resizes=1
bobur size=6 capacity=8 resizes=1
dilnoza size=7 capacity=16 resizes=2
0:[] 1:[] 2:[bobur] 3:[husan] 4:[] 5:[] 6:[] 7:[hasan] 8:[vali] 9:[] 10:[] 11:[] 12:[zuhra] 13:[] 14:[ali] 15:[dilnoza]
5 undefined
```

Trace: boshlang'ich sig'im m = 4. To'rtinchi kalitda (`husan`) `size = 4 > 4 * 0.75 = 3`, jadval m = 8 ga kengaydi (`resizes=1`). Yettinchi kalitda (`dilnoza`) `size = 7 > 8 * 0.75 = 6`, jadval m = 16 ga kengaydi. Oxirgi qator jadvalning m = 16 dagi holati: har kalit `hash % 16` indeksida turibdi. m o'zgarganda kalitlar `hash % m` formulasi bo'yicha qayta joylashtirildi va ko'plarining indeksi o'zgardi (masalan, `ali` m = 4 da 2-katakda edi, m = 16 da 14-katakda). Oxirgi qatorda `get("zuhra")` 5 (uzunligi) va yo'q kalit uchun `undefined` qaytdi.

### 2. Open addressing

Ro'yxatlar o'rniga barcha kalitlar massivning o'zida saqlanadi (xotira ketma-ket, cache uchun qulay; 6-dars). Kalit uchun katak band bo'lsa, boshqa katakni sinaymiz: **probe ketma-ketligi**. Eng sodda: **linear probing**: `i, i + 1, i + 2, ...` (aylana bo'ylab). Qidirish: shu ketma-ketlikni kalitni topguncha yoki **bo'sh** katakka duch kelguncha yuramiz; bo'sh katak "bu kalit yo'q" degan belgi, chunki qo'shilganda kalit birinchi bo'sh katakkacha joylashtirilgan bo'lardi.

Trace: `m = 7`, `h(key) = key % 7`. Kalitlar 10, 24, 17, 5 ketma-ket qo'shiladi.

| Kalit | h | Sinalgan kataklar | Joylashgan katak |
| --- | --- | --- | --- |
| 10 | 3 | 3 | 3 |
| 24 | 3 | 3 (band), 4 | 4 |
| 17 | 3 | 3, 4 (band), 5 | 5 |
| 5 | 5 | 5 (band), 6 | 6 |

Jadval: `[_, _, _, 10, 24, 17, 5]`. 17 ni qidirish: 3, 4, 5 kataklar: 3 prob. Bir xil hash'ga tushgan kalitlar ketma-ket katakka yig'ilib **klaster** hosil qildi va 5 kaliti o'zining hash'i 5 bo'lsa ham klaster tufayli 6-katakka ketdi: klasterlar o'z-o'zini kattalashtiradi.

### O'chirish muammosi: tombstone

Kalitni o'chirishda katakni shunchaki bo'sh qilsak, undan keyingi kalitlarga yo'l uziladi. Yuqoridagi jadvalda 24 ni o'chirib 4-katakni bo'sh qilsak, 17 ni qidirish 3-katakdan boshlanadi, 4-katakda bo'sh joyni ko'rib to'xtaydi va 17 "yo'q" deb chiqadi, aslida u 5-katakda turibdi. Ikkita yechim:

1. **Tombstone**: katakni "o'chirilgan" deb belgilaymiz. Qidirish uni o'tkazib davom etadi, qo'shishda esa uni qayta ishlatish mumkin.
2. Sedgewick va Wayne (LinearProbingHashST): o'chirilgan kalitdan keyingi klasterdagi har kalitni olib tashlab qayta kiritadi.

```ts run
type Slot = number | null | "tomb";

function layout(slots: Slot[]): string {
  return slots.map((s) => (s === null ? "_" : s === "tomb" ? "x" : String(s))).join(" ");
}

function insertKey(slots: Slot[], key: number): void {
  const m = slots.length;
  let i = key % m;
  while (slots[i] !== null && slots[i] !== "tomb") i = (i + 1) % m;
  slots[i] = key;
}

function find(slots: Slot[], key: number): { index: number; probes: number } {
  const m = slots.length;
  let i = key % m;
  let probes = 0;
  while (slots[i] !== null) {
    probes++;
    if (slots[i] === key) return { index: i, probes };
    i = (i + 1) % m;
  }
  return { index: -1, probes: probes + 1 };
}

function build(): Slot[] {
  const slots: Slot[] = new Array<Slot>(7).fill(null);
  for (const key of [10, 24, 17, 5]) insertKey(slots, key);
  return slots;
}

const a = build();
console.log(layout(a), JSON.stringify(find(a, 17)));

const naive = build();
naive[find(naive, 24).index] = null; // noto'g'ri: katakni bo'sh qilish
console.log(layout(naive), JSON.stringify(find(naive, 17)), JSON.stringify(find(naive, 5)));

const safe = build();
safe[find(safe, 24).index] = "tomb"; // to'g'ri: tombstone
console.log(layout(safe), JSON.stringify(find(safe, 17)), JSON.stringify(find(safe, 5)));
```

```text
_ _ _ 10 24 17 5 {"index":5,"probes":3}
_ _ _ 10 _ 17 5 {"index":-1,"probes":2} {"index":6,"probes":2}
_ _ _ 10 x 17 5 {"index":5,"probes":3} {"index":6,"probes":2}
```

`naive` jadvalida 17 yo'qolgan ko'rinadi (`index: -1`), chunki uning zanjiri 4-katakdan o'tadi. 5 esa topiladi: uning hash'i 5, qidiruv 4-katakka umuman tegmaydi. Ya'ni faqat o'chirilgan katakdan o'tgan zanjirlar uziladi, bu xatoni ushlash qiyin (ba'zi kalitlar ishlaydi, ba'zilari yo'q). `safe` jadvalida ikkalasi ham topildi (17 uchun 3 prob, tombstone ham sanaladi). Tombstone to'plansa muammo: qidiruv ular ustidan yuradi va bo'sh katak yo'qolsa muvaffaqiyatsiz qidiruv butun jadvalni aylanadi. Shuning uchun qayta qurish (rebuild) qarori `used + tombstone` bo'yicha qabul qilinadi va qayta qurishda tombstone'lar tashlab yuboriladi.

## Chuqurroq: yuk koeffitsienti, eng yomon holat, JavaScript

### Yuk koeffitsienti: chaining va linear probing

Chaining'da `alpha > 1` bo'lishi mumkin (katakdan ko'p kalit), muvaffaqiyatsiz qidiruv narxi `alpha` ga chiziqli. Open addressing'da `alpha < 1`, va alpha 1 ga yaqinlashganda narx keskin oshadi. Linear probing'da muvaffaqiyatsiz qidiruvdagi kutilgan probelar soni klassik tahlilda (linear probing bo'limida darsliklarda keltiriladi) `(1 + 1/(1 - alpha)^2) / 2`: alpha = 0.5 da 2.5, 0.75 da 8.5, 0.9 da 50.5. Sedgewick LinearProbingHashST jadvalni `n >= m/2` bo'lganda ikki baravar kattalashtiradi, ya'ni alpha ni 1/2 dan oshirmaydi. Separate chaining'da u `n >= 10m` da kattalashtiradi. Biz tajribada ko'ramiz: bir xil kalitlar to'plami, bitta m, har xil yuk.

```ts run
function mix(key: number, m: number): number {
  return (Math.imul(key, 0x9e3779b1) >>> 0) % m;
}

function measure(m: number, n: number): string {
  // MINSTD: deterministik generator
  let state = 7;
  const next = () => (state = (state * 48271) % 2147483647);

  const slots = new Int32Array(m).fill(-1);
  const chains: number[] = new Array<number>(m).fill(0);
  for (let k = 0; k < n; k++) {
    const key = next() * 2; // juft kalitlar
    let i = mix(key, m);
    while (slots[i] !== -1) i = (i + 1) % m;
    slots[i] = key;
    chains[mix(key, m)]++;
  }

  let probes = 0;
  let chainScan = 0;
  const queries = 20000;
  for (let q = 0; q < queries; q++) {
    const key = next() * 2 + 1; // toq kalit: jadvalda yo'q
    let i = mix(key, m);
    probes++;
    while (slots[i] !== -1) {
      i = (i + 1) % m;
      probes++;
    }
    chainScan += chains[mix(key, m)];
  }
  const alpha = n / m;
  const theory = (1 + 1 / ((1 - alpha) * (1 - alpha))) / 2;
  return `alpha=${alpha.toFixed(2)} linear=${(probes / queries).toFixed(2)} (nazariya ${theory.toFixed(2)}) chaining=${(chainScan / queries).toFixed(2)}`;
}

const m = 10007;
for (const n of [5003, 7505, 9006]) console.log(measure(m, n));
```

```text
alpha=0.50 linear=2.48 (nazariya 2.50) chaining=0.49
alpha=0.75 linear=9.36 (nazariya 8.50) chaining=0.75
alpha=0.90 linear=43.01 (nazariya 50.47) chaining=0.90
```

O'lchov (Node, m = 10007, 20 000 ta muvaffaqiyatsiz so'rov, kalitlar MINSTD generatoridan) nazariya bilan bir tartibda: linear probing 0.5 da 2.48, 0.75 da 9.36, 0.9 da 43 ta katak yuradi (nazariyadagi 2.50, 8.50, 50.47 dan chekinish tasodifiy kalitlar va hash funksiyaning ideal emasligidan). Chaining'da esa yurilgan ro'yxat uzunligi alpha ning o'zi: 0.49, 0.75, 0.90. Xulosa: ochiq manzillashda jadvalni to'ldirmang, 1/2 dan 3/4 gacha chegarada ushlang.

### Eng yomon holat va hash flooding

"O(1)" kutilgan narx, hash funksiya kalitlarni yaxshi taqsimlaganda. Hamma kalit bitta katakka tushsa, har amal O(n) va n ta qo'shish O(n^2). Haqiqiy tizimlarda bu xavf: tajovuzkor hash funksiyani bilsa, ataylab to'qnashadigan kalitlar (so'rov parametrlari, JSON kalitlari) yuborib serverni sekinlashtirishi mumkin (hash flooding). Himoya: hash'da tasodifiy boshlang'ich qiymat (seed) ishlatish yoki chuqur zanjirlarni daraxtga aylantirish. V8 obyektlar uchun hash kodni tasodifiy son qilib tanlaydi va obyektda saqlaydi: u qiymatdan hisoblanmaydi, shuning uchun qayta hisoblab bo'lmaydi va saqlanishi shart (V8 blogi). Qiymatdan hisoblanadigan hash (satrlar) uchun boshqa yo'l.

### Kalit tengligi va tartib: JavaScript Map va Set

MDN ga ko'ra `Map` va `Set` kalit tengligi **SameValueZero**: `NaN` o'ziga teng, `0` va `-0` bir xil, obyektlar esa havola bo'yicha. Spetsifikatsiya o'rtacha vaqtni "sublinear" talab qiladi, ya'ni daraxt ham bo'lishi mumkin, lekin real dvigatellar hash table ishlatadi (V8 blogi ham Map va Set hash table ekanini aytadi). `Map` yana **kiritilish tartibini** eslab qoladi: oddiy hash table buni qilmaydi, shuning uchun amalga oshirish qo'shimcha tuzilma talab qiladi. Oddiy `Object` ham xossa kaliti sifatida satr yoki Symbol qabul qiladi (son kalit satrga aylanadi); ixtiyoriy kalitlar to'plami uchun `Map` toza tanlov: prototip kalitlari (`constructor`) bilan to'qnashmaydi. Map va Set bilan masalalar 15-darsda.

### Kalit tanlash

Hash kalitning o'zgarmasligini talab qiladi: obyektni kalit qilib saqlab, keyin uning maydonini o'zgartirsangiz, hash qiymati o'zgargan bo'lishi mumkin. JavaScript'da obyekt kalitlari havola bo'yicha, shuning uchun bu xavf yo'q, lekin qo'lda yaratilgan kalitlar (masalan, `${x},${y}` satri) uchun kalit formatini izchil qiling. Murakkab kalit (juft, koordinata) uchun satr yoki songa o'tkazish keng tarqalgan: `x * 100003 + y` kabi, lekin to'qnashuvsiz (bir-biriga teskari) bo'lishi uchun diapazonni tekshiring.

## Misol: o'z IntHashSet'ingiz

Yuqoridagi g'oyalar mashqda birlashadi: linear probing, tombstone, `used + tombs` bo'yicha qayta qurish. Qayta qurish siyosati:

| Holat | Qaror |
| --- | --- |
| `(used + tombs + 1) * 2 <= capacity` | qayta qurish kerak emas, qo'shamiz |
| ko'p band (`(used + 1) * 4 > capacity`) | sig'imni ikki baravar oshirib qayta quramiz |
| asosan tombstone | sig'im o'zgarmaydi, qayta qurish faqat tombstone'larni yo'qotadi |

Bu holda jadvalda hamisha kamida yarim bo'sh katak qoladi va `find` bo'sh katakka duch kelib to'xtaydi. Tekshirish oson: har amalga qarab `used`, `tombs`, `capacity` o'zgarishini ko'ring.

### Mashq: IntHashSet

`IntHashSet` ni `add`, `has`, `delete` va `size` bilan yozing. `Set` va `Map` ishlatmang.

```ts run
class IntHashSet {
  // Hozir hech narsa saqlamaydi
  add(x: number): boolean {
    return false;
  }
  has(x: number): boolean {
    return false;
  }
  delete(x: number): boolean {
    return false;
  }
  get size(): number {
    return 0;
  }
}

const set = new IntHashSet();
console.log(set.add(5), set.has(5), set.size);
```

```ts test
check("qo'shish va qidirish", () => {
  const s = new IntHashSet();
  return s.add(5) === true && s.has(5) === true && s.size === 1;
});
check("takroriy qo'shish false qaytaradi, size o'zgarmaydi", () => {
  const s = new IntHashSet();
  s.add(7);
  return s.add(7) === false && s.size === 1;
});
check("o'chirish va qayta qo'shish", () => {
  const s = new IntHashSet();
  s.add(3);
  return s.delete(3) === true && s.has(3) === false && s.size === 0 && s.delete(3) === false && s.add(3) === true;
});
check("nol va manfiy kalitlar", () => {
  const s = new IntHashSet();
  s.add(0);
  s.add(-1);
  s.add(-1000000000);
  s.add(1000000000);
  return s.has(0) && s.has(-1) && s.has(-1000000000) && s.has(1000000000) && !s.has(1) && s.size === 4;
});
check("tombstone: o'chirishdan keyin boshqa kalitlar topiladi", () => {
  const s = new IntHashSet();
  for (let i = 0; i < 1000; i++) s.add(i * 8);
  for (let i = 0; i < 1000; i += 2) s.delete(i * 8);
  for (let i = 0; i < 1000; i++) {
    if (s.has(i * 8) !== (i % 2 === 1)) return false;
  }
  return s.size === 500;
});
check("tasodifiy amallar Set bilan bir xil natija beradi (kalitlar kichik diapazonda)", () => {
  const mine = new IntHashSet();
  const oracle = new Set<number>();
  let state = 99;
  const next = () => (state = (state * 48271) % 2147483647);
  for (let step = 0; step < 50000; step++) {
    const x = (next() % 200) - 100;
    const op = next() % 3;
    if (op === 0 && mine.add(x) !== !oracle.has(x)) return false;
    if (op === 0) oracle.add(x);
    if (op === 1 && mine.delete(x) !== oracle.has(x)) return false;
    if (op === 1) oracle.delete(x);
    if (op === 2 && mine.has(x) !== oracle.has(x)) return false;
    if (mine.size !== oracle.size) return false;
  }
  return true;
});
check("n = 100000 ketma-ket qo'shish, qidirish va o'chirish", () => {
  const s = new IntHashSet();
  const n = 100000;
  for (let i = 0; i < n; i++) s.add(i);
  if (s.size !== n || !s.has(0) || !s.has(n - 1) || s.has(n)) return false;
  for (let i = 0; i < n; i += 2) s.delete(i);
  return s.size === n / 2 && !s.has(0) && s.has(1);
});
```

## Qachon qo'llamaslik kerak

- **Tartiblangan ma'lumot kerak.** Hash table kalitlarni tartiblamaydi: "k dan katta eng kichik kalit", diapazon so'rovlari, saralangan chiqarish uchun BST yoki saralangan massiv + binary search (28 va 43 darslar). JavaScript `Map` kiritilish tartibini saqlaydi, lekin kalit bo'yicha tartiblamaydi.
- **Kichik n.** 10-20 elementgacha massivda chiziqli qidirish tez va xotira tejaydi. Hash hisoblash va indirekt kirish konstanta oshiradi.
- **Kalit maydoni kichik va zich.** Kalitlar 0..10^6 butun sonlar bo'lsa, oddiy massiv (direct-address) tezroq va hash'siz.
- **Eng yomon holat kafolati kerak.** Real vaqt tizimida bitta amal ba'zan O(n) bo'lishi (rehash paytida) yoki to'qnashuvlar ko'p bo'lishi mumkin. Bunday tizimlarda balanslangan daraxt (O(log n) kafolat) yoki oldindan o'lchamlangan jadval.
- **Ishonib bo'lmaydigan kalitlar.** Kalitlar tashqaridan kelsa, hash flooding xavfi bor: seed'li hash yoki kafolatli tuzilma.
- **Kalit sifatida o'zgaruvchan obyekt.** O'zgarmas kalitlardan foydalaning (primitiv yoki o'zgarmas satr).

## Intervyuda

Hash table intervyuda deyarli har bir masalada yordamchi sifatida keladi, to'g'ridan-to'g'ri implementatsiya esa kamroq so'raladi. Tech Interview Handbook ham amalda ko'pincha kollizyani hal qilish detallari so'ralmasligini aytadi, lekin chaining va open addressing nomini va farqini bilish kutiladi. Tayyor javob: "hash funksiya kalitni indeksga aylantiradi; to'qnashuvlar chaining (har katakda ro'yxat) yoki open addressing (jadvalning o'zida keyingi bo'sh katakni qidirish) bilan hal qilinadi; yuk koeffitsienti oshganda jadval ikki baravar kattalashadi va rehash qilinadi; o'rtacha O(1), eng yomon O(n)".

Dizayn masalasi sifatida "LRU cache", "HashMap'ni noldan yozing" (shu darsdagi sinf shakli) va "Design HashSet" uchraydi. Ko'p xatolar: o'chirishda katakni shunchaki bo'sh qilish; resize'dan keyin eski indekslarni ishlatish; `get` ni kalit yo'q holatda `undefined` qaytarishini unutish; manfiy hash'ni `%` bilan manfiy indeksga aylantirish (JavaScript'da `-5 % 3 === -2`: `>>> 0` yoki `((h % m) + m) % m` ishlating); eng yomon holatni aytmaslik.

## Xulosa

- Hash table kalitni hash funksiya bilan indeksga aylantiradi: `h(key) % m`. Hech qanday hash funksiya to'qnashuvdan qutqarmaydi, shuning uchun to'qnashuvni hal qilish usuli kerak.
- Chaining har katakda ro'yxat saqlaydi: kutilgan qidiruv narxi Theta(1 + alpha), alpha = n / m. Open addressing hamma kalitni massivning o'zida saqlaydi va probe ketma-ketligi bilan bo'sh katak izlaydi; linear probing klasterlarga moyil.
- alpha chegaradan oshsa jadval ikki baravar kattalashadi va hamma kalit rehash qilinadi (indeks m ga bog'liq), shuning uchun qo'shish amortizatsiyalangan O(1). Linear probing'da alpha 1/2 atrofida ushlanadi (o'lchovda 0.9 da muvaffaqiyatsiz qidiruv o'rtacha 43 katak yurdi, 0.5 da 2.48).
- Open addressing'da o'chirish tombstone talab qiladi: bo'sh katak zanjirni uzadi. Tombstone'lar ham yuk hisobiga kiradi va qayta qurishda yo'qotiladi.
- Eng yomon holat O(n) (hamma kalit bitta katakda); hash flooding himoyasi: seed'li hash. V8 obyektlar uchun tasodifiy hash kodni saqlaydi.
- JavaScript Map va Set: kalit tengligi SameValueZero, kiritilish tartibi saqlanadi. Hash table tartibli so'rovlarga (oraliq, eng yaqin kalit) mos emas: BST yoki saralangan massiv.
