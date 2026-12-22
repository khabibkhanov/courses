---
n: 50
slug: segment-tree
title: "Segment tree"
summary: "Oraliq so'rovlari va nuqtaviy yangilanishlar uchun daraxt: har tugun massiv bo'lagining agregatini (yig'indi, minimum) saqlaydi. Qurish O(n), so'rov va yangilash O(log n); so'rovning to'rt tugun qoidasi isboti, 4n xotira, qaysi amallar mos kelishi, lazy propagation bilan oraliqni yangilash."
duration: 60
sources:
  - id: cp-algo
    note: "Segment Tree maqolasi: tuzilma, 4n tugun, qurish, yig'indi so'rovi, yangilash, lazy propagation (cp-algorithms.com, data_structures/segment_tree)"
  - id: cph
    note: "Segment tree bo'limi: yig'indi va minimum so'rovlari, bottom-up amalga oshirish"
  - id: skiena
    note: "Ma'lumotlar tuzilmalari bo'limlari: daraxt asosidagi tuzilmalar va oraliq so'rovlari g'oyasi"
quiz:
  - q: "Segment tree'da [l, r] oraliq yig'indisi so'ralganda nega O(log n) tugun ko'riladi?"
    options:
      - "Har elementga alohida barg bor va oraliqdagi barglarning soni log n bo'ladi"
      - "Har darajada ko'pi bilan to'rtta tugun ko'riladi, darajalar soni esa log n atrofida"
      - "Daraxt so'rovlar paytida tasodifiy balanslanib, kutilgan yo'l log n bo'ladi"
      - "Ildizda butun massiv yig'indisi turadi, javob undan log n ta ayirishda chiqadi"
    answer: 1
    explain: "So'rov oralig'ining chap va o'ng chegarasi har darajada bitta tugundan o'tadi; oralig'i so'rovga to'liq kirgan tugunlarda to'xtaymiz, ichiga kirmaganlarda ham. Shu sabab har bir darajada kengayadigan tugun ko'pi bilan ikkita, ko'rilgan tugun ko'pi bilan to'rtta. Daraxt balandligi log n bo'lgani uchun jami O(log n)."
  - q: "Rekursiv segment tree uchun massiv uzunligi odatda 4n olinadi, 2n emas. Nega?"
    options:
      - "Har tugun to'rtta qiymat saqlaydi: yig'indi, min, max va lazy tag uchun"
      - "Lazy propagation qo'shilganda har bir tugunga ikkinchi nusxa kerak bo'ladi"
      - "2n - 1 ta tugun aslida 4n ga yaqin, chunki har bargning ikki null bolasi bor"
      - "2v, 2v+1 raqamlashda n ikki darajasi bo'lmasa indeks 2n dan oshishi mumkin"
    answer: 3
    explain: "Tugunlar soni 2n - 1 ta, lekin 1-asosli heap tartibidagi indekslash bilan oxirgi daraja to'liq bo'lmasa indekslar orasida bo'shliqlar qoladi. Eng katta indeks 2^(ceil(log2 n) + 1) dan kichik, bu esa 4n dan kichik. Shuning uchun 4n xavfsiz chegara. Bu 'tarixiy odat' emas, chegarani isbotlash mumkin; n ikkining darajasi bo'lsa 2n yetishi to'g'ri."
  - q: "Segment tree har bir tugunda bitta qiymat saqlaydi va qiymat bolalar qiymatlaridan birlashtiriladi. Quyidagilardan qaysi so'rov shu usul bilan to'g'ridan-to'g'ri yechilmaydi?"
    options:
      - "Oraliqdagi median: ikki bo'lakning mediani butun javobni bermaydi"
      - "Oraliq yig'indisi: bo'laklar yig'indisidan butunini olib bo'lmaydi"
      - "Oraliq minimumi: min'ning teskari amali yo'qligi xalaqit beradi"
      - "Oraliq EKUB (gcd): bo'laklar gcd'sidan butun gcd kelib chiqmaydi"
    answer: 0
    explain: "Yig'indi, minimum va gcd assotsiativ amallar: chap va o'ng bo'lak natijalaridan butun natija olinadi. Median bunday emas: ikkita bo'lak medianasi bilishdan butun medianani topib bo'lmaydi (har bir bo'lakning butun tarkibi kerak). Bunday so'rovlar uchun murakkabroq tuzilmalar (merge sort tree, persistent tree) kerak."
  - q: "Lazy propagation bilan oraliqqa qo'shish va yig'indi so'rovi bor. 4 elementli nol massivda add(0, 3, +1), keyin sum(0, 1). Tag'ni bolalarga tushirishni (push) unutsak natija nima bo'ladi?"
    options:
      - "2: to'g'ri natija, chunki ildiz yig'indisi yangilangan"
      - "4: ildizdagi butun massiv yig'indisi qaytib keladi"
      - "0: tag bolaga o'tmay, chap bola eski qiymatda qoladi"
      - "1: tag'ning yarmi chap bolaga o'z-o'zidan hisoblanadi"
    answer: 2
    explain: "add(0, 3) oraliqni to'liq qoplagan ildizda to'xtaydi: ildiz yig'indisi 4 bo'ladi va lazy tag qoladi, bolalar yangilanmaydi. Keyin sum(0, 1) chap bolaga tushadi; push qilinmasa chap bola hali 0 deb hisoblaydi va 0 qaytadi. To'g'ri javob 2. Query'dan oldin ham, update'dan oldin ham bolalarga tushirish shart."
  - q: "Massiv o'zgarmaydi va faqat oraliq yig'indi so'rovlari bor (10^6 ta). Qaysi yechim eng mos?"
    options:
      - "Segment tree: har bir so'rovga O(log n) da javob beradi"
      - "Prefix sum massivi: O(n) da quriladi, har so'rov esa O(1) bo'ladi"
      - "Har so'rovda oraliq bo'ylab oddiy sikl: O(n), xotirasiz"
      - "Lazy propagation'li segment tree: so'rovlarni kechiktiradi"
    answer: 1
    explain: "Yangilanish yo'q bo'lsa prefix sum eng sodda va tez: so'rov prefix[r + 1] - prefix[l]. Segment tree faqat yangilanish ham bo'lganda kerak. Sikl 10^6 so'rov * O(n) bo'lib sekin, lazy propagation esa oraliqli yangilanish uchun va bu yerda ortiqcha."
  - q: "n ta elementdan segment tree qurish murakkabligi va nega?"
    options:
      - "O(n log n): har bir elementning qiymati ildizgacha alohida ko'tariladi"
      - "O(log n): daraxt balandligi log n, har sathda bitta birlashtirish bajariladi"
      - "O(n^2): har ichki tugun o'z oralig'idagi elementlarni qaytadan qo'shib chiqadi"
      - "O(n): 2n - 1 ta tugunning har biri bitta birlashtirishda hisoblanadi"
    answer: 3
    explain: "Daraxtda 2n - 1 ta tugun bor (n barg va n - 1 ichki tugun). Rekursiv qurish har tugunga bitta marta kiradi va ichki tugunda bitta combine bajaradi: O(n). O(n log n) bo'lardi, agar elementlarni bittadan update bilan qo'shsak."
task:
  title: "Minimum segment tree: update va query"
  prompt: |
    `MinSegmentTree` sinfini yozing:

    - `constructor(values: number[])` - massivdan daraxt quradi (O(n)).
    - `update(index, value)` - `index` dagi qiymatni `value` ga almashtiradi (O(log n)).
    - `query(left, right)` - `left..right` oralig'idagi (ikkala chegara kiradi) minimumni qaytaradi (O(log n)).

    Cheklovlar: 1 <= n <= 10^5, 10^5 tagacha operatsiya, qiymatlar butun sonlar (manfiy ham bo'lishi mumkin), 0 <= left <= right < n.

    Misol: `[5, 3, 8, 6, 2, 7, 4, 1]` da `query(1, 3)` -> `3`, `update(1, 9)` dan keyin `query(1, 3)` -> `6`.
  lang: ts
  starter: |
    class MinSegmentTree {
      private values: number[];

      constructor(values: number[]) {
        this.values = values.slice();
      }

      update(index: number, value: number): void {
        this.values[index] = value;
      }

      query(left: number, right: number): number {
        // Hozir faqat chap chegara qiymatini qaytaradi
        return this.values[left];
      }
    }

    const tree = new MinSegmentTree([5, 3, 8, 6, 2, 7, 4, 1]);
    console.log(tree.query(1, 3));
    tree.update(1, 9);
    console.log(tree.query(1, 3));
  solution: |
    class MinSegmentTree {
      private size: number;
      private tree: number[];

      constructor(values: number[]) {
        this.size = values.length;
        this.tree = new Array(4 * this.size).fill(Infinity);
        this.build(1, 0, this.size - 1, values);
      }

      private build(node: number, lo: number, hi: number, values: number[]): void {
        if (lo === hi) {
          this.tree[node] = values[lo];
          return;
        }
        const mid = (lo + hi) >> 1;
        this.build(2 * node, lo, mid, values);
        this.build(2 * node + 1, mid + 1, hi, values);
        this.tree[node] = Math.min(this.tree[2 * node], this.tree[2 * node + 1]);
      }

      update(index: number, value: number): void {
        const walk = (node: number, lo: number, hi: number): void => {
          if (lo === hi) {
            this.tree[node] = value;
            return;
          }
          const mid = (lo + hi) >> 1;
          if (index <= mid) walk(2 * node, lo, mid);
          else walk(2 * node + 1, mid + 1, hi);
          this.tree[node] = Math.min(this.tree[2 * node], this.tree[2 * node + 1]);
        };
        walk(1, 0, this.size - 1);
      }

      query(left: number, right: number): number {
        const walk = (node: number, lo: number, hi: number): number => {
          if (right < lo || hi < left) return Infinity;
          if (left <= lo && hi <= right) return this.tree[node];
          const mid = (lo + hi) >> 1;
          return Math.min(walk(2 * node, lo, mid), walk(2 * node + 1, mid + 1, hi));
        };
        return walk(1, 0, this.size - 1);
      }
    }

    const tree = new MinSegmentTree([5, 3, 8, 6, 2, 7, 4, 1]);
    console.log(tree.query(1, 3));
    tree.update(1, 9);
    console.log(tree.query(1, 3));
  solutionNotes: |
    - G'oya: har tugun o'z oralig'ining minimumini saqlaydi. So'rovda to'liq kirgan tugunda to'xtaymiz, kesishmaydigan tugunda `Infinity` (minimum uchun neytral element) qaytaramiz, qisman kesishganda ikkala bolaga tushamiz. Yangilashda barg qiymatini o'zgartirib, yo'ldagi tugunlarni qayta hisoblaymiz.
    - Murakkablik: qurish O(n); update O(log n) (bitta yo'l); query O(log n) (har darajada ko'pi bilan 4 tugun). Xotira O(n): `4n` massiv.
    - Nozik joylar: kesishmaydigan oraliqqa neytral element (`Infinity`) qaytarish; chegaralar ikkala tomondan kiradi (`right` ham); n = 1 da daraxt bitta barg; `4 * size` xotira yetarli; rekursiya chuqurligi log n.
    - Yangilash ham, so'rov ham massivning nusxasiga emas, daraxtga tayanadi; shuning uchun update'dan keyingi query yangi qiymatni ko'radi.
  checklist:
    - "Qurish O(n), update va query O(log n)"
    - "Kesishmaydigan oraliq uchun neytral element (Infinity) qaytariladi"
    - "n = 1 va butun oraliq so'rovi to'g'ri ishlaydi"
    - "update'dan keyin query yangi qiymatni ko'radi"
    - "Tasodifiy operatsiyalar brute force bilan mos"
---

## Muammo

Do'kon tarmog'ining kunlik savdosi massivda: `sales[0..n-1]`, n = 100 000. Ikki xil operatsiya keladi va ular aralash: "i-kunning savdosi tuzatildi: yangi qiymat v" (nuqtaviy yangilash) va "l-kundan r-kungacha jami savdo (yoki eng kam savdo kuni) qancha?" (oraliq so'rovi). Har biridan 100 000 tadan.

Eng sodda yechim: oraliq so'rovi uchun siklda yig'amiz. Oraliqning uzunligi o'rtacha n/3 bo'lsa, 10^5 so'rov uchun 3 * 10^9 ga yaqin qadam. Yangilash O(1), so'rov O(n).

Prefix sum (12-dars) so'rovni O(1) ga tushiradi: `prefix[r + 1] - prefix[l]`. Lekin bitta qiymat o'zgarsa, undan keyingi barcha prefix'lar o'zgaradi, yangilash O(n). Ikkala operatsiya ham ko'p bo'lsa bu yo'l yaramaydi, minimum uchun esa prefix sum umuman ishlamaydi (ayirib bo'lmaydi). Quyida bu uch yo'lning narxini hisoblaymiz (so'rovlar tasodifiy, seed'li).

```ts run
function makeRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state;
  };
}

const n = 100000;
const queries = 100000;
const rng = makeRng(77);

let scanSteps = 0; // har so'rovda sikl: uzunlik
for (let q = 0; q < queries; q++) {
  const a = rng() % n;
  const b = rng() % n;
  const length = Math.abs(a - b) + 1;
  scanSteps += length;
}
const updates = 100000;
const prefixRebuildSteps = updates * n; // har yangilashda prefix qayta quriladi (eng yomon holat)
const log2n = Math.ceil(Math.log2(n));

console.log(`sikl: ${scanSteps} qadam (${(scanSteps / queries).toFixed(0)} qadam / so'rov)`);
console.log(`prefix sum + qayta qurish: ${prefixRebuildSteps} qadam yangilashlar uchun`);
console.log(`daraxt: chegara ${4 * log2n} qadam / so'rov, ${log2n} qadam / yangilash`);
```

```text
sikl: 3344214274 qadam (33442 qadam / so'rov)
prefix sum + qayta qurish: 10000000000 qadam yangilashlar uchun
daraxt: chegara 68 qadam / so'rov, 17 qadam / yangilash
```

Daraxtdagi sonlar chegara: so'rov uchun har darajada ko'pi bilan to'rtta tugun va darajalar soni ceil(log2 n) = 17. Shu sababli har ikkala operatsiya ham 70 qadam atrofida, 10^5 tadan operatsiya uchun 10^7 tartibida. Segment tree shuni beradi.

## Asosiy g'oya

### Kuzatish: oraliqni bo'laklarga bo'lib hisoblaymiz

Har bir oraliq so'rovi uchun nimani qayta-qayta hisoblayapmiz? Bir xil bo'laklarni. Massivni yarmiga bo'lamiz, har bir yarmini yana yarmiga va hokazo, yakka elementga yetguncha. Har bir bo'lak uchun javobni (yig'indi, minimum) oldindan saqlaymiz. Bo'laklar daraxt hosil qiladi: ildiz butun massiv `[0, n-1]`, uning bolalari `[0, mid]` va `[mid+1, n-1]`, barglar yakka elementlar.

Ixtiyoriy `[l, r]` oraliqni shu bo'laklarning kam sonli to'plamiga ajratish mumkin (aniqrog'i, ko'pi bilan 2 log n ta), ularning javoblarini birlashtirsak, `[l, r]` javobi chiqadi. Yangilanishda faqat o'zgargan element joylashgan bo'laklar (barg va uning ota-onalari: bitta yo'l) qayta hisoblanadi.

Agregatni "birlashtirish" amali assotsiativ bo'lishi va neytral elementga ega bo'lishi kerak (yig'indi uchun 0, minimum uchun cheksiz, ko'paytirish uchun 1). Bunday struktura monoid deyiladi. Yig'indi, minimum, maksimum, gcd, XOR shunga mos keladi.

```mermaid
graph TD
  N1["[0,7] sum=36"] --> N2["[0,3] sum=22"]
  N1 --> N3["[4,7] sum=14"]
  N2 --> N4["[0,1] 8"]
  N2 --> N5["[2,3] 14"]
  N3 --> N6["[4,5] 9"]
  N3 --> N7["[6,7] 5"]
  N4 --> L0["5"]
  N4 --> L1["3"]
  N5 --> L2["8"]
  N5 --> L3["6"]
  N6 --> L4["2"]
  N6 --> L5["7"]
  N7 --> L6["4"]
  N7 --> L7["1"]
```

Massiv `[5, 3, 8, 6, 2, 7, 4, 1]` uchun yig'indi daraxti. Har ichki tugun bolalari yig'indisiga teng: `[2,3]` = 8 + 6 = 14, `[0,3]` = 8 + 14 = 22.

### Qurish

Rekursiya: `build(node, lo, hi)`. Agar `lo == hi`, tugun massivning shu elementiga teng. Aks holda `mid = (lo + hi) >> 1`, ikkala yarmini quramiz va tugunni bolalaridan birlashtiramiz. Tugunlar soni 2n - 1 (n barg va n - 1 ichki tugun), har birida O(1) ish: qurish O(n). Tugunlarni massivda heap kabi saqlaymiz: ildiz 1-indeksda, `v` ning bolalari `2v` va `2v + 1` (47-darsdagi formulaning 1-asosli varianti).

### So'rov

`query(node, lo, hi, l, r)`:

1. Tugun oralig'i so'rovdan butunlay tashqarida (`hi < l` yoki `r < lo`): neytral element qaytaramiz.
2. Tugun oralig'i so'rovga butunlay kirgan (`l <= lo` va `hi <= r`): tugunning saqlangan qiymatini qaytaramiz.
3. Qisman kesishsa: ikkala bolaga tushamiz va natijalarni birlashtiramiz.

Nega O(log n)? Har bir darajada oraliqni qisman kesadigan tugunlar ko'pi bilan ikkita: ular so'rov oralig'ining chap va o'ng chegarasini o'z ichiga olgan tugunlar. Qolgan tugunlar to'liq tashqarida yoki to'liq ichkarida, ulardan pastga tushilmaydi. Qisman kesadigan tugunning ikki bolasi bor, ko'rilgan tugunlar har darajada ko'pi bilan 2 * 2 = 4 ta. Daraja soni ceil(log2 n) + 1, demak jami ko'rilgan tugunlar 4 log n tartibida.

### Yangilash

`update(i, v)`: ildizdan `i` joylashgan bargga tushamiz (har tugunda `i <= mid` bo'lsa chapga, aks holda o'ngga), bargni almashtiramiz va qaytishda yo'ldagi har tugunni bolalaridan qayta hisoblaymiz. Yo'l uzunligi balandlikka teng: O(log n).

### Hand trace

Massiv `[5, 3, 8, 6, 2, 7, 4, 1]`, `sum(2, 5)`. Ildiz `[0,7]` qisman kesishadi, chap bola `[0,3]` qisman, o'ng bola `[4,7]` qisman. `[0,3]` dan: `[0,1]` to'liq tashqarida (0 qaytadi), `[2,3]` to'liq ichkarida (14). `[4,7]` dan: `[4,5]` to'liq ichkarida (9), `[6,7]` to'liq tashqarida (0). Natija 14 + 9 = 23, ya'ni 8 + 6 + 2 + 7. Ikkita tugun ishlatildi.

| Tugun | Oraliq | Holat | Qaytadi |
|---|---|---|---|
| 1 | [0,7] | qisman | bolalar yig'indisi |
| 2 | [0,3] | qisman | bolalar yig'indisi |
| 4 | [0,1] | tashqarida | 0 |
| 5 | [2,3] | ichkarida | 14 |
| 3 | [4,7] | qisman | bolalar yig'indisi |
| 6 | [4,5] | ichkarida | 9 |
| 7 | [6,7] | tashqarida | 0 |

Quyidagi kod umumiy segment tree: `combine` va neytral element tashqaridan beriladi. Kodda ishlatilgan bo'laklarni ham yig'amiz.

```ts run
class SegmentTree {
  private size: number;
  private tree: number[];

  constructor(values: number[], private combine: (a: number, b: number) => number, private identity: number) {
    this.size = values.length;
    this.tree = new Array(4 * this.size).fill(identity);
    this.build(1, 0, this.size - 1, values);
  }

  private build(node: number, lo: number, hi: number, values: number[]): void {
    if (lo === hi) {
      this.tree[node] = values[lo];
      return;
    }
    const mid = (lo + hi) >> 1;
    this.build(2 * node, lo, mid, values);
    this.build(2 * node + 1, mid + 1, hi, values);
    this.tree[node] = this.combine(this.tree[2 * node], this.tree[2 * node + 1]);
  }

  update(index: number, value: number): void {
    const walk = (node: number, lo: number, hi: number): void => {
      if (lo === hi) {
        this.tree[node] = value;
        return;
      }
      const mid = (lo + hi) >> 1;
      if (index <= mid) walk(2 * node, lo, mid);
      else walk(2 * node + 1, mid + 1, hi);
      this.tree[node] = this.combine(this.tree[2 * node], this.tree[2 * node + 1]);
    };
    walk(1, 0, this.size - 1);
  }

  query(left: number, right: number, used: string[] = []): number {
    const walk = (node: number, lo: number, hi: number): number => {
      if (right < lo || hi < left) return this.identity;
      if (left <= lo && hi <= right) {
        used.push(`[${lo},${hi}]=${this.tree[node]}`);
        return this.tree[node];
      }
      const mid = (lo + hi) >> 1;
      return this.combine(walk(2 * node, lo, mid), walk(2 * node + 1, mid + 1, hi));
    };
    return walk(1, 0, this.size - 1);
  }
}

const values = [5, 3, 8, 6, 2, 7, 4, 1];
const sumTree = new SegmentTree(values, (a, b) => a + b, 0);
const used: string[] = [];
console.log(`sum(2,5) = ${sumTree.query(2, 5, used)} bo'laklar: ${used.join(" ")}`);
console.log(`sum(0,7) = ${sumTree.query(0, 7)}`);

const minTree = new SegmentTree(values, (a, b) => Math.min(a, b), Infinity);
console.log(`min(1,5) = ${minTree.query(1, 5)}`);
minTree.update(4, 10);
console.log(`update(4, 10): min(1,5) = ${minTree.query(1, 5)}, min(0,7) = ${minTree.query(0, 7)}`);
sumTree.update(2, 0);
console.log(`update(2, 0): sum(2,5) = ${sumTree.query(2, 5)}`);
```

```text
sum(2,5) = 23 bo'laklar: [2,3]=14 [4,5]=9
sum(0,7) = 36
min(1,5) = 2
update(4, 10): min(1,5) = 3, min(0,7) = 1
update(2, 0): sum(2,5) = 15
```

`sum(2,5)` ikki bo'lakdan yig'ildi: `[2,3]=14` va `[4,5]=9`, jadvaldagidek. Bir xil sinf yig'indi va minimum uchun ishlaydi, faqat `combine` va neytral element almashadi.

## Chuqurroq: xotira, oraliqli yangilash, variantlar

### Nega 4n

Tugunlar soni 2n - 1, lekin 1-asosli heap kabi indekslash (`2v`, `2v + 1`) bilan, n ikkining darajasi bo'lmasa, oxirgi daraja to'liq emas va indekslar oralig'ida bo'shliqlar qoladi. Eng katta indeks 2^(ceil(log2 n) + 1) dan kichik, bu esa 4n dan kichik: shuning uchun `4n` massiv xavfsiz. Misol: n = 6 da eng katta indeks 13, bu 2n = 12 dan katta, lekin 4n = 24 dan kichik. cp-algorithms ham `4n` ni chegara sifatida beradi va xotirani 2n gacha qisqartiradigan raqamlash usulini eslatadi. Zich variant: bottom-up (iterativ) segment tree 2n ta element bilan ishlaydi: barglar `[n, 2n)` da, `v` ning bolalari `2v` va `2v + 1`. U qisqa va tez, lekin amal komutativ bo'lishi yoki chap-o'ng tartibini hisobga olish kerak.

### Qaysi amallar mos

Birlashtirish amali assotsiativ bo'lishi kerak: `combine(combine(a, b), c) == combine(a, combine(b, c))`. Yig'indi, minimum, maksimum, gcd, XOR, ko'paytirish (mod p) shunday. Neytral element `identity` kesishmaydigan bo'laklar uchun kerak: `combine(x, identity) == x`. Median, mode (eng ko'p uchraydigan) kabi so'rovlar bu usul bilan to'g'ridan-to'g'ri chiqmaydi (bo'laklarning medianasi butun medianani aniqlamaydi). Ularga merge sort tree yoki persistent segment tree kabi ilg'or tuzilmalar kerak (kurs doirasidan tashqarida).

Tugunda bitta son o'rniga kichik struktura saqlash mumkin: masalan, (minimum, uning necha marta uchrashi) yoki maksimal yig'indili qism massiv uchun (jami, eng yaxshi prefiks, eng yaxshi suffix, eng yaxshi). Qoida o'sha: ikki bola ma'lumotidan ota ma'lumoti hisoblanadi.

### Lazy propagation: oraliqni yangilash

Agar yangilash ham oraliqqa tegishli bo'lsa ("l dan r gacha hamma qiymatga v qo'shing"), har bir bargni yangilash O(n). Kuzatish: oralig'i to'liq kirgan tugun uchun bolalarni darhol yangilash shart emas: "bu tugun ostidagi hamma element v ga o'sishi kerak" degan va'dani tugunda `lazy` sifatida saqlab qo'yamiz va faqat kerak bo'lganda bolalarga tushiramiz. Yig'indi daraxtida tugunning yig'indisi `v * (oraliq uzunligi)` ga oshadi.

Qoidalar: har safar bolaga tushishdan oldin `push(node)` qilamiz (ota'ning lazy qiymatini bolalarning yig'indisi va lazy qiymatiga ko'chirib, ota'niki 0 ga qaytaramiz), yangilash va so'rovda ham. Push unutilsa, quizdagidek bolalar eski qiymatda qoladi va so'rov xato natija beradi. Har bir operatsiya yana O(log n): push har tugunga O(1) qo'shadi.

```ts run
class LazySumTree {
  private size: number;
  private sum: number[];
  private lazy: number[];

  constructor(values: number[]) {
    this.size = values.length;
    this.sum = new Array(4 * this.size).fill(0);
    this.lazy = new Array(4 * this.size).fill(0);
    this.build(1, 0, this.size - 1, values);
  }

  private build(node: number, lo: number, hi: number, values: number[]): void {
    if (lo === hi) {
      this.sum[node] = values[lo];
      return;
    }
    const mid = (lo + hi) >> 1;
    this.build(2 * node, lo, mid, values);
    this.build(2 * node + 1, mid + 1, hi, values);
    this.sum[node] = this.sum[2 * node] + this.sum[2 * node + 1];
  }

  // otaning kutilayotgan qo'shimchasini bolalarga tushiramiz
  private push(node: number, lo: number, hi: number): void {
    const add = this.lazy[node];
    if (add === 0) return;
    const mid = (lo + hi) >> 1;
    this.sum[2 * node] += add * (mid - lo + 1);
    this.lazy[2 * node] += add;
    this.sum[2 * node + 1] += add * (hi - mid);
    this.lazy[2 * node + 1] += add;
    this.lazy[node] = 0;
  }

  rangeAdd(left: number, right: number, add: number): void {
    const walk = (node: number, lo: number, hi: number): void => {
      if (right < lo || hi < left) return;
      if (left <= lo && hi <= right) {
        this.sum[node] += add * (hi - lo + 1);
        this.lazy[node] += add;
        return;
      }
      this.push(node, lo, hi);
      const mid = (lo + hi) >> 1;
      walk(2 * node, lo, mid);
      walk(2 * node + 1, mid + 1, hi);
      this.sum[node] = this.sum[2 * node] + this.sum[2 * node + 1];
    };
    walk(1, 0, this.size - 1);
  }

  rangeSum(left: number, right: number): number {
    const walk = (node: number, lo: number, hi: number): number => {
      if (right < lo || hi < left) return 0;
      if (left <= lo && hi <= right) return this.sum[node];
      this.push(node, lo, hi);
      const mid = (lo + hi) >> 1;
      return walk(2 * node, lo, mid) + walk(2 * node + 1, mid + 1, hi);
    };
    return walk(1, 0, this.size - 1);
  }
}

const tree = new LazySumTree([1, 2, 3, 4]);
console.log(`boshida sum(0,3) = ${tree.rangeSum(0, 3)}`);
tree.rangeAdd(1, 2, 10);
console.log(`add(1,2,+10): sum(0,3) = ${tree.rangeSum(0, 3)}, sum(1,1) = ${tree.rangeSum(1, 1)}, sum(0,1) = ${tree.rangeSum(0, 1)}`);
tree.rangeAdd(0, 3, 5);
console.log(`add(0,3,+5): sum(0,3) = ${tree.rangeSum(0, 3)}, sum(2,3) = ${tree.rangeSum(2, 3)}`);

// brute force bilan tasodifiy solishtirish
function makeRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state;
  };
}
const rng = makeRng(9);
const size = 40;
const plain: number[] = [];
for (let i = 0; i < size; i++) plain.push(rng() % 20);
const lazyTree = new LazySumTree(plain);
let same = true;
for (let step = 0; step < 3000; step++) {
  const a = rng() % size;
  const b = rng() % size;
  const left = Math.min(a, b);
  const right = Math.max(a, b);
  if (rng() % 2 === 0) {
    const add = (rng() % 11) - 5;
    lazyTree.rangeAdd(left, right, add);
    for (let i = left; i <= right; i++) plain[i] += add;
  } else {
    let expected = 0;
    for (let i = left; i <= right; i++) expected += plain[i];
    if (lazyTree.rangeSum(left, right) !== expected) same = false;
  }
}
console.log(`3000 tasodifiy operatsiya brute force bilan mos: ${same}`);
```

```text
boshida sum(0,3) = 10
add(1,2,+10): sum(0,3) = 30, sum(1,1) = 12, sum(0,1) = 13
add(0,3,+5): sum(0,3) = 50, sum(2,3) = 27
3000 tasodifiy operatsiya brute force bilan mos: true
```

Natijalar qo'lda hisoblanganga mos: `[1,2,3,4]` jami 10; `[1,2]` ga 10 qo'shilsa `[1,12,13,4]`, jami 30, `sum(1,1) = 12`, `sum(0,1) = 13`; butun massivga 5 qo'shilgach jami 50 va `sum(2,3) = 27`. Oxirgi qator tasodifiy operatsiyalarda daraxt va oddiy massiv natijalari bir xilligini ko'rsatadi: bu stress-test (8-dars) naqshi.

### Ikki operatsiyaning o'zaro ta'siri

Lazy bilan ikki xil yangilash (qo'shish va tayinlash) birga bo'lsa, tag'larning tartibi va ustma-ust tushishi murakkablashadi: tayinlash avval qo'shilgan tag'ni bekor qiladi. Bunday joyda tag'ni (amal turi, qiymat) juftligi sifatida saqlab, ularni birlashtirish qoidalarini aniq yozish kerak.

## Misol: minimum segment tree

Oldingi bo'limlarda yig'indi ustida ishladik. Endi minimum bilan ishlaymiz: bu holda prefix sum umuman ishlamaydi (ayirib bo'lmaydi), shuning uchun segment tree tabiiy tanlov. Kesishmaydigan oraliq uchun neytral element `Infinity`.

### Mashq: MinSegmentTree

`constructor`, `update` va `query` ni yozing. Starter faqat massivni nusxalab, so'rovda chap chegara qiymatini qaytaradi.

```ts run
class MinSegmentTree {
  private values: number[];

  constructor(values: number[]) {
    this.values = values.slice();
  }

  update(index: number, value: number): void {
    this.values[index] = value;
  }

  query(left: number, right: number): number {
    // Hozir faqat chap chegara qiymatini qaytaradi
    return this.values[left];
  }
}

const tree = new MinSegmentTree([5, 3, 8, 6, 2, 7, 4, 1]);
console.log(tree.query(1, 3));
tree.update(1, 9);
console.log(tree.query(1, 3));
```

```ts test
function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s;
  };
}

check("oddiy so'rov", () => {
  const t = new MinSegmentTree([5, 3, 8, 6, 2, 7, 4, 1]);
  return t.query(0, 7) === 1 && t.query(0, 3) === 3 && t.query(4, 5) === 2 && t.query(2, 3) === 6;
});
check("yangilashdan keyin so'rov", () => {
  const t = new MinSegmentTree([5, 3, 8, 6, 2, 7, 4, 1]);
  t.update(1, 9);
  const a = t.query(1, 3);
  t.update(7, 100);
  return a === 6 && t.query(0, 7) === 2 && t.query(6, 7) === 4;
});
check("bitta element", () => {
  const t = new MinSegmentTree([42]);
  const a = t.query(0, 0);
  t.update(0, -7);
  return a === 42 && t.query(0, 0) === -7;
});
check("bitta elementli oraliq", () => {
  const t = new MinSegmentTree([9, 4, 7]);
  return t.query(1, 1) === 4 && t.query(2, 2) === 7;
});
check("manfiy sonlar va takrorlar", () => {
  const t = new MinSegmentTree([3, -1, -1, 5, -9, 5]);
  return t.query(0, 3) === -1 && t.query(3, 5) === -9 && t.query(0, 0) === 3;
});
check("tasodifiy operatsiyalar brute force bilan mos (n = 200)", () => {
  const next = rng(21);
  const plain: number[] = [];
  for (let i = 0; i < 200; i++) plain.push((next() % 2001) - 1000);
  const t = new MinSegmentTree(plain);
  for (let step = 0; step < 5000; step++) {
    if (next() % 2 === 0) {
      const index = next() % 200;
      const value = (next() % 2001) - 1000;
      plain[index] = value;
      t.update(index, value);
    } else {
      const a = next() % 200;
      const b = next() % 200;
      const left = Math.min(a, b);
      const right = Math.max(a, b);
      let expected = Infinity;
      for (let i = left; i <= right; i++) expected = Math.min(expected, plain[i]);
      if (t.query(left, right) !== expected) return false;
    }
  }
  return true;
});
check("n = 10^5, 10^5 operatsiya: tez va to'g'ri", () => {
  const next = rng(5);
  const n = 100000;
  const plain: number[] = [];
  for (let i = 0; i < n; i++) plain.push(next() % 1000000);
  const t = new MinSegmentTree(plain);
  let checksum = 0;
  for (let step = 0; step < 100000; step++) {
    if (step % 2 === 0) {
      const index = next() % n;
      const value = next() % 1000000;
      plain[index] = value;
      t.update(index, value);
    } else {
      const a = next() % n;
      const b = next() % n;
      checksum += t.query(Math.min(a, b), Math.max(a, b)) % 7;
    }
  }
  let globalMin = Infinity;
  for (let i = 0; i < n; i++) globalMin = Math.min(globalMin, plain[i]);
  return t.query(0, n - 1) === globalMin && checksum >= 0;
});
```

Tahlil: daraxt massivi `4n` o'lchamda `Infinity` bilan to'ldiriladi (minimum uchun neytral). Qurish har tugunni bir marta ko'radi: O(n). So'rovda to'liq ichkaridagi tugunlarda to'xtaymiz, kesishmaydigan oraliqda `Infinity` qaytaramiz, qisman kesishganda ikkala bolaga tushamiz. Eng ko'p uchraydigan xato: chegara shartlarini adashtirish (`right` ham kiradi), shuning uchun testlarda bitta elementli oraliq va butun massiv ham tekshiriladi.

## Qachon qo'llamaslik kerak

- **Massiv o'zgarmaydi, faqat yig'indi so'raladi.** Prefix sum (12-dars): O(1) so'rov, oddiy kod. Minimum/maksimum uchun o'zgarmas massivda sparse table so'rovni O(1) beradi (cp-algorithms'dagi boshqa tuzilma), yangilash bo'lmasa u ham yaxshi variant.
- **Faqat yig'indi va nuqtaviy yangilash kerak.** Fenwick tree (51-dars) qisqaroq, tezroq va 2 baravar kam xotira oladi; segment tree'ning ortiqcha kuchi kerak emas.
- **Kichik n va kam so'rov.** n = 100 va 10 ta so'rov uchun oddiy sikl yetadi va xatosiz.
- **Amal assotsiativ bo'lmasa.** Median, mode, "k-chi eng kichigi" uchun oddiy segment tree yetmaydi; boshqa tuzilma kerak.
- **Oraliqni o'zgartirish ham, ko'p marta kerak bo'lsa.** Lazy propagation murakkab; xato qilish oson (push unutiladi, tag'lar o'zaro ta'siri). Oldin oddiy variantni brute force bilan stress-test qiling.
- **Xotira tor bo'lsa.** `4n` massiv ortiqcha bo'lishi mumkin; bottom-up (2n) variantga yoki Fenwick'ga o'ting.

## Intervyuda

Tanib olish belgilari: "massiv va ko'p so'rov: [l, r] bo'yicha yig'indi/minimum/maksimum" bilan birga "qiymatlar o'zgaradi" (update). Faqat so'rov bo'lsa prefix sum yoki sparse table, yangilash ham bo'lsa Fenwick yoki segment tree. Odatiy variantlar: nuqtaviy yangilash + oraliq so'rovi, oraliqni yangilash + oraliq so'rovi (lazy), "qadam bilan inversiyalarni sanash" (qiymatlar bo'yicha daraxt), "skyline" (oraliq maksimum), to'rtburchaklarning umumiy yuzi (sweep line + segment tree, 30-dars g'oyasi).

Masala nomlari: "Range Sum Query - Mutable", "Count of Smaller Numbers After Self", "The Skyline Problem", "Range Sum Query 2D - Mutable", "My Calendar" oilasi, "Falling Squares".

Ko'p qilinadigan xatolar: oraliq chegarasini (yarim ochiq yoki yopiq) adashtirish, neytral elementni noto'g'ri tanlash (minimum uchun 0 qo'yish), `4n` o'rniga `2n` ajratib indeksdan chiqib ketish, lazy'da push'ni unutish va yig'indi tag'ini oraliq uzunligiga ko'paytirmaslik, rekursiyada `mid` ni noto'g'ri hisoblash. Murakkablikni ayting: qurish O(n), operatsiya O(log n), xotira O(n).

## Xulosa

- Segment tree massiv bo'laklarining agregatini daraxtda saqlaydi: ildiz butun massiv, barglar yakka elementlar. Qurish O(n), nuqtaviy yangilash va oraliq so'rovi O(log n).
- Oraliq so'rovi tugun oralig'i to'liq tashqarida, to'liq ichkarida yoki qisman kesishgan holatlariga bo'linadi. Har darajada qisman kesishgan tugun ko'pi bilan ikkita, shuning uchun ko'rilgan tugunlar ko'pi bilan 4 log n.
- Daraxt massivi 4n o'lchamda ajratiladi (indekslar 2v va 2v + 1); bottom-up variant 2n bilan ishlaydi.
- Birlashtirish amali assotsiativ va neytral elementli bo'lishi kerak: yig'indi, minimum, maksimum, gcd, XOR. Median kabi so'rovlar bu usulga mos emas.
- Lazy propagation oraliqli yangilashni O(log n) ga tushiradi: tag tugunda saqlanadi va bolalarga faqat kerak bo'lganda (push) tushiriladi. Push unutilsa natija noto'g'ri bo'ladi.
- Yangilanish bo'lmasa prefix sum, faqat yig'indi bo'lsa Fenwick tree sodda va yengilroq tanlov.
