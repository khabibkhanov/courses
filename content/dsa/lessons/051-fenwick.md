---
n: 51
slug: fenwick
title: "Fenwick tree"
summary: "Prefix yig'indi va nuqtaviy yangilanish uchun ixcham tuzilma: tree[i] oxirgi lowbit(i) ta element yig'indisini saqlaydi. Ikkilik yozuv bilan yo'l, O(log n) so'rov va yangilash, O(n) qurish, oraliq yangilash, inversiyalarni sanash, segment tree bilan taqqoslash."
duration: 55
sources:
  - id: fenwick
    note: "Fenwick'ning kumulativ chastota jadvallari uchun yangi tuzilma haqidagi maqolasi (1994): prefix yig'indisi va yangilash uchun massivdagi ikkilik indeksli daraxt g'oyasi"
  - id: cp-algo
    note: "Fenwick Tree maqolasi: prefix yig'indisi, yangilash, chiziqli qurish, oraliq yangilash va oraliq so'rovi uchun ikkita Fenwick (cp-algorithms.com, data_structures/fenwick); maqolada 0-asosli g(i) = i & (i + 1) varianti, bu darsda esa 1-asosli lowbit varianti"
  - id: cph
    note: "Binary indexed tree bo'limi: prefix yig'indi so'rovi va yangilash, lowbit yordamida yo'l"
quiz:
  - q: "1-asosli Fenwick tree'da tree[12] qaysi elementlarning yig'indisini saqlaydi?"
    options:
      - "a[1] dan a[12] gacha: to'liq prefix"
      - "Faqat a[12]: juft indeks o'zini saqlaydi"
      - "a[9] dan a[12] gacha: lowbit(12) = 4"
      - "a[8] dan a[12] gacha: 8 dan keyingi blok"
    answer: 2
    explain: "12 = 1100 (ikkilik), eng quyi o'rnatilgan bit 4, shuning uchun tree[12] oxirgi 4 ta elementni, ya'ni a[9..12] ni yig'adi. a[8] ni qo'shsak 5 element bo'lardi. a[1..12] to'liq prefix, uni bir nechta tugundan yig'amiz: tree[12] + tree[8]."
  - q: "prefix(13) hisoblanganda qaysi tugunlar qo'shiladi?"
    options:
      - "tree[13] + tree[12] + tree[8]"
      - "tree[13] + tree[12] + tree[11] + ... + tree[1]"
      - "tree[13] + tree[14] + tree[16]"
      - "tree[13] + tree[6] + tree[3]"
    answer: 0
    explain: "13 = 1101: tree[13] (a[13]), keyin eng quyi bitni o'chiramiz: 12 = 1100, tree[12] (a[9..12]), keyin 8 = 1000, tree[8] (a[1..8]), keyin 0 va to'xtaymiz. Qadamlar soni 13 ning ikkilik yozuvidagi birlar soni. Yuqoriga yurish (14, 16) yangilashga xos, so'rovga emas."
  - q: "n = 16 uchun update(5, +v) qaysi tugunlarni o'zgartiradi?"
    options:
      - "tree[5] va tree[4]"
      - "tree[5], tree[4], tree[2], tree[1]"
      - "Hamma tugunlarni"
      - "tree[5], tree[6], tree[8], tree[16]"
    answer: 3
    explain: "Yangilashda i += lowbit(i): 5 -> 6 (5 + 1), 6 -> 8 (6 + 2), 8 -> 16 (8 + 8), 16 -> 32 > n to'xtaydi. Bular a[5] ni o'z ichiga olgan tugunlar. Pastga (4, 2, 1) yurish so'rovga xos: yangilash ota-onalarga, so'rov yig'iladigan bo'laklarga boradi."
  - q: "Nega Fenwick oraliq yig'indisini prefix(r) - prefix(l - 1) bilan oladi, minimumni esa shu usul bilan olib bo'lmaydi?"
    options:
      - "Fenwick'da minimum faqat musbat sonlar uchun to'g'ri saqlanadi"
      - "Yig'indida ayirish bor, min'da esa teskari amal yo'q"
      - "Minimum uchun daraxt balandligi log n dan ancha katta bo'ladi"
      - "Fenwick yig'indida ham faqat prefix so'rovini bera oladi"
    answer: 1
    explain: "Prefix minimumi ikkita prefix qiymatidan [l, r] minimumini bermaydi: chap qismning ta'siri ayirib olinmaydi. Shu sababli Fenwick amali teskarisi bor (yig'indi, XOR) amallar uchun. Minimum va maksimum uchun segment tree (50-dars) yoki sparse table kerak. Fenwick manfiy sonlar bilan ham yaxshi ishlaydi."
  - q: "Fenwick tree 0-asosli indekslar bilan, `i += i & -i` yangilash sikli bilan yozilgan, update(0, v) chaqirildi. Nima bo'ladi?"
    options:
      - "update birinchi elementga to'g'ri qo'shiladi va sikl odatdagidek tugaydi"
      - "0 indeks mavjud emasligi uchun RangeError tashlanadi"
      - "lowbit(0) = 0 bo'lib, i o'zgarmaydi va sikl cheksiz aylanadi"
      - "v massivning hamma elementiga bir martadan qo'shiladi"
    answer: 2
    explain: "0 & -0 = 0, shuning uchun i += 0 indeksni siljitmaydi va sikl `i <= n` sharti bilan hech qachon to'xtamaydi. Shu sababli lowbit bilan ishlaydigan Fenwick 1-asosli indekslanadi (yoki tashqi indeks +1 qilinadi). cp-algorithms 0-asosli variantda boshqa formula (i & (i + 1)) ishlatadi."
  - q: "n ta elementli massivdan Fenwick tree qurishning ikki usuli: (A) n marta add(i, a[i]), (B) har i uchun tree[i] += a[i] va tree[i + lowbit(i)] += tree[i]. Murakkabligi?"
    options:
      - "Ikkalasi O(n log n): har element log n ta tugunga qo'shiladi"
      - "(A) O(n), (B) O(n log n): lowbit har qadamda qayta hisoblanadi"
      - "Ikkalasi O(n): add amortizatsiyada o'rtacha O(1) qadam qiladi"
      - "(A) O(n log n), (B) O(n): har tugun otasiga bir marta uzatiladi"
    answer: 3
    explain: "(A) har bir add O(log n), jami O(n log n). (B) da har bir tugunning to'liq yig'indisi tayyor bo'lgach, u faqat bitta ota-onaga (i + lowbit(i)) qo'shiladi: n ta O(1) amal. Bu heap'dagi heapify O(n) ga o'xshash g'oya (47-dars): har tugun o'z qismini bir marta yuqoriga uzatadi."
task:
  title: "Fenwick bilan inversiyalarni sanash"
  prompt: |
    `countInversions(arr)` funksiyasini yozing: massivdagi inversiyalar soni, ya'ni `i < j` va `arr[i] > arr[j]` bo'lgan juftliklar soni (teng elementlar inversiya emas). O(n log n) vaqtda, Fenwick tree bilan ishlang.

    Cheklovlar: 0 <= n <= 10^5, qiymatlar butun sonlar, -10^9 dan 10^9 gacha (manfiy ham bor), takrorlar bo'lishi mumkin. Natija 2^53 dan kichik.

    Misollar:
    - `countInversions([2, 4, 1, 3, 5])` -> `3` ((2,1), (4,1), (4,3))
    - `countInversions([5, 4, 3, 2, 1])` -> `10`
    - `countInversions([2, 2, 1])` -> `2`
  lang: ts
  starter: |
    function countInversions(arr: number[]): number {
      // Hozir hech narsa sanamaydi
      return 0;
    }

    console.log(countInversions([2, 4, 1, 3, 5]));
  solution: |
    function countInversions(arr: number[]): number {
      const n = arr.length;
      if (n < 2) return 0;
      // koordinatalarni siqish: qiymat -> 1..m rank
      const sorted = Array.from(new Set(arr)).sort((a, b) => a - b);
      const rank = new Map<number, number>();
      for (let i = 0; i < sorted.length; i++) rank.set(sorted[i], i + 1);

      const m = sorted.length;
      const tree: number[] = new Array(m + 1).fill(0);
      const add = (position: number): void => {
        for (let i = position; i <= m; i += i & -i) tree[i]++;
      };
      const prefix = (position: number): number => {
        let total = 0;
        for (let i = position; i > 0; i -= i & -i) total += tree[i];
        return total;
      };

      let inversions = 0;
      for (let i = 0; i < n; i++) {
        const r = rank.get(arr[i]) as number;
        // oldin kiritilganlar orasida arr[i] dan qat'iy kattasi
        inversions += i - prefix(r);
        add(r);
      }
      return inversions;
    }

    console.log(countInversions([2, 4, 1, 3, 5]));
  solutionNotes: |
    - G'oya: massivni chapdan o'ngga yuramiz va ko'rilgan qiymatlar chastotasini Fenwick tree'da saqlaymiz. i-element uchun inversiyalar soni `i - prefix(rank)`: oldin ko'rilgan i ta elementdan `rank` dan kichik yoki teng bo'lganlari ayriladi. Qolgani qat'iy kattalar.
    - Qiymatlar 10^9 gacha bo'lgani uchun daraxt qiymat bo'yicha emas, rank bo'yicha quriladi (koordinata siqish): saralangan noyob qiymatlarning o'rni.
    - Murakkablik: saralash O(n log n), har element uchun bitta prefix va bitta add O(log n): jami O(n log n), xotira O(n).
    - Nozik joylar: teng elementlar inversiya emas (`prefix(rank)` teng qiymatlarni ham ayiradi); n < 2 da 0; natija n(n - 1)/2 gacha o'sadi (n = 10^5 da 5 * 10^9), JavaScript Number'ida aniq; Fenwick 1-asosli, rank 1 dan boshlanadi.
  checklist:
    - "Bo'sh va bitta elementli massivda 0"
    - "Teng elementlar inversiya hisoblanmaydi"
    - "Manfiy va katta qiymatlar koordinata siqish bilan ishlanadi"
    - "Kamayuvchi massivda n(n - 1)/2 chiqadi"
    - "n = 10^5 da tez: O(n log n)"
---

## Muammo

Onlayn buyurtmalar tizimida soatlik buyurtmalar soni jadvali bor: `orders[1..24]` (yoki ko'proq, masalan soniyalar bo'yicha 86 400 ta uyacha). Ikki operatsiya: "t-soatda yana bitta buyurtma tushdi" va "ertalabdan h-soatgacha jami nechta buyurtma?". Bunday jadval kumulativ chastota jadvali deyiladi.

Oddiy yechimlar: (1) massivni saqlab, har so'rovda 1..h bo'yicha yig'ish: so'rov O(n), yangilash O(1). (2) Prefix sum massivini saqlash (12-dars): so'rov O(1), lekin yangilashda t dan keyingi hamma prefix o'zgaradi, O(n). n = 86 400 va operatsiyalar ko'p bo'lsa har ikki yo'l ham sekin. 50-darsda segment tree O(log n) ga erishdi, lekin u yig'indi uchun kerak bo'lgandan ortiq: har tugunda oraliq, 4n xotira, rekursiya.

Kuzatish: yig'indi uchun bizga oraliqlar emas, faqat prefix yig'indilari kerak, chunki `sum(l, r) = prefix(r) - prefix(l - 1)`: yig'indini ayirish mumkin. Bundan tashqari prefix'ni butun massiv bo'yicha emas, faqat kam sonli tayyor bo'laklardan yig'ish kifoya, agar bo'laklarni raqamning ikkilik yozuvi belgilasa. Shu g'oya Fenwick tree (binary indexed tree) deb ataladi. Peter Fenwick uni 1994-yilda kumulativ chastota jadvallari uchun taklif qilgan. U bitta massivda, bir necha qatorli kod bilan yoziladi.

```ts run
// Bitta so'rov va bitta yangilash uchun qadamlar soni (eng yomon va o'rtacha)
function lowbit(i: number): number {
  return i & -i;
}

function queryDepth(i: number): number {
  let steps = 0;
  for (let j = i; j > 0; j -= lowbit(j)) steps++;
  return steps;
}

function updateDepth(i: number, n: number): number {
  let steps = 0;
  for (let j = i; j <= n; j += lowbit(j)) steps++;
  return steps;
}

for (const n of [1000, 100000, 1000000]) {
  let maxQuery = 0;
  let maxUpdate = 0;
  let totalQuery = 0;
  for (let i = 1; i <= n; i++) {
    const q = queryDepth(i);
    const u = updateDepth(i, n);
    if (q > maxQuery) maxQuery = q;
    if (u > maxUpdate) maxUpdate = u;
    totalQuery += q;
  }
  console.log(`n=${n} maxQuery=${maxQuery} maxUpdate=${maxUpdate} avgQuery=${(totalQuery / n).toFixed(2)} log2n=${Math.log2(n).toFixed(2)}`);
}
```

```text
n=1000 maxQuery=9 maxUpdate=10 avgQuery=4.94 log2n=9.97
n=100000 maxQuery=16 maxUpdate=17 avgQuery=8.15 log2n=16.61
n=1000000 maxQuery=19 maxUpdate=20 avgQuery=9.88 log2n=19.93
```

Natija: n = 10^6 uchun ham bitta so'rov yoki yangilash 20 qadamdan oshmaydi, o'rtacha so'rov esa log2(n)/2 ga yaqin. Qadamlar nimaga bog'liq ekanini va bu raqamlar qanday kelib chiqishini quyida ko'ramiz.

## Asosiy g'oya

### lowbit va tugunning mazmuni

Indekslar 1 dan boshlanadi (sababi pastda). `lowbit(i)` - `i` ning ikkilik yozuvidagi eng quyi o'rnatilgan bitning qiymati: `i & -i`. Masalan 12 = 1100, lowbit = 4; 7 = 111, lowbit = 1; 8 = 1000, lowbit = 8. (`-i` ikkilik to'ldiruvchi: u eng quyi birdan yuqoridagi bitlarni teskari qiladi, shuning uchun `&` faqat eng quyi birni qoldiradi.)

Fenwick tree'ning asosiy qoidasi: `tree[i]` massivning `i` da tugaydigan va uzunligi `lowbit(i)` bo'lgan bo'lagining yig'indisini saqlaydi: `a[i - lowbit(i) + 1 .. i]`.

| i | ikkilik | lowbit | tree[i] qamrovi |
|---|---|---|---|
| 1 | 0001 | 1 | a[1] |
| 2 | 0010 | 2 | a[1..2] |
| 3 | 0011 | 1 | a[3] |
| 4 | 0100 | 4 | a[1..4] |
| 5 | 0101 | 1 | a[5] |
| 6 | 0110 | 2 | a[5..6] |
| 7 | 0111 | 1 | a[7] |
| 8 | 1000 | 8 | a[1..8] |

Toq indekslar bitta element, 4 ga karrali indekslar 4 ta, 8 ga karrali 8 ta. Bo'laklar o'zaro qamrab olinadi, lekin kesishmaydi: bu ularni daraxtga o'xshatadi.

### Prefix so'rovi

`prefix(i)` = `a[1] + ... + a[i]`. Raqam ikkilik yozuvida eng quyi bitni ketma-ket o'chirib boramiz: `i`, `i - lowbit(i)`, ... 0 gacha. Har qadamda `tree[i]` ni qo'shamiz. Nega to'g'ri? `tree[i]` qamrovi `(i - lowbit(i), i]`, keyingi qadam aynan `i - lowbit(i)` da tugaydigan bo'lakni oladi, ya'ni bo'laklar o'ngdan chapga ketma-ket, bo'shliq va kesishmasiz butun `[1, i]` ni qoplaydi.

Misol: `prefix(7)`: 7 -> tree[7] = a[7]; 7 - 1 = 6 -> tree[6] = a[5..6]; 6 - 2 = 4 -> tree[4] = a[1..4]; 4 - 4 = 0 to'xtaymiz. Jami a[7] + a[5..6] + a[1..4] = a[1..7].

Qadamlar soni `i` ning ikkilik yozuvidagi birlar soniga teng: har qadam bitta birni o'chiradi. Birlar soni ko'pi bilan floor(log2 i) + 1. Shuning uchun so'rov O(log n).

### Yangilash

`add(i, delta)`: `a[i]` ga `delta` qo'shilsa, `a[i]` ni qamrab olgan hamma tugunlar o'zgaradi. Ularni topish uchun teskari yo'l: `i`, `i + lowbit(i)`, ..., `n` dan oshmaguncha. Har qadam `tree[i] += delta`. `i + lowbit(i)` - `i` ni qamrab oladigan keyingi (kattaroq) bo'lak: `i` ning eng quyi bitiga qo'shish ikkilik yozuvda tashishni (carry) keltirib chiqaradi va yuqoriroq bitga o'tkazadi. Har qadam `lowbit` kamida ikki baravar oshadi (yoki kamida bir bit yuqoriga siljiydi), shuning uchun qadamlar soni ko'pi bilan log2 n + 1. Yangilash O(log n).

Misol: n = 8, `add(5, d)`: 5 -> tree[5]; 5 + 1 = 6 -> tree[6]; 6 + 2 = 8 -> tree[8]; 8 + 8 = 16 > 8 to'xtaymiz. Haqiqatan a[5] faqat tree[5] (a[5]), tree[6] (a[5..6]), tree[8] (a[1..8]) qamrovida.

```mermaid
graph TD
  A1["1"] --> A2["2"]
  A2 --> A4["4"]
  A4 --> A8["8"]
  A3["3"] --> A4
  A5["5"] --> A6["6"]
  A6 --> A8
  A7["7"] --> A8
```

Rasmda har `i` dan `i + lowbit(i)` ga o'tish ko'rsatilgan: yangilash shu yo'ldan ko'tariladi, so'rov esa teskari yo'nalishda `i - lowbit(i)` bilan tushadi.

### Hand trace

Massiv `a = [3, 2, 5, 1, 4, 6, 2, 7]` (n = 8). Tugunlar: tree[1] = 3, tree[2] = 3 + 2 = 5, tree[3] = 5, tree[4] = 3 + 2 + 5 + 1 = 11, tree[5] = 4, tree[6] = 4 + 6 = 10, tree[7] = 2, tree[8] = 30.

| Operatsiya | Yo'l | Hisob | Natija |
|---|---|---|---|
| prefix(7) | 7, 6, 4 | 2 + 10 + 11 | 23 |
| prefix(5) | 5, 4 | 4 + 11 | 15 |
| range(3, 7) | prefix(7) - prefix(2) | 23 - 5 | 18 |
| add(3, +4) | 3, 4, 8 | tree[3], tree[4], tree[8] ga +4 | |
| prefix(7) yana | 7, 6, 4 | 2 + 10 + 15 | 27 |

Tekshirish: a[1..7] = 3 + 2 + 5 + 1 + 4 + 6 + 2 = 23; yangilashdan keyin a[3] = 9, yig'indi 27.

Tuzilmani qurish uchun ikki yo'l bor. Birinchisi: n marta `add(i, a[i])`, O(n log n). Ikkinchisi chiziqli: har `i` uchun `tree[i] += a[i]`, so'ng `j = i + lowbit(i)` n dan oshmasa `tree[j] += tree[i]`. Har tugunning yig'indisi tayyor bo'lgach, u faqat bitta ota-onaga uzatiladi. Jami O(n).

```ts run
class Fenwick {
  private n: number;
  private tree: number[];

  // values: 0-asosli massiv; ichkarida 1-asosli indekslar
  constructor(values: number[]) {
    this.n = values.length;
    this.tree = new Array(this.n + 1).fill(0);
    for (let i = 1; i <= this.n; i++) {
      this.tree[i] += values[i - 1];
      const parent = i + (i & -i);
      if (parent <= this.n) this.tree[parent] += this.tree[i];
    }
  }

  snapshot(): number[] {
    return this.tree.slice(1);
  }

  // a[1..position] yig'indisi (1-asosli)
  prefix(position: number, path: number[] = []): number {
    let total = 0;
    for (let i = position; i > 0; i -= i & -i) {
      path.push(i);
      total += this.tree[i];
    }
    return total;
  }

  // 1-asosli position ga delta qo'shish
  add(position: number, delta: number, path: number[] = []): void {
    for (let i = position; i <= this.n; i += i & -i) {
      path.push(i);
      this.tree[i] += delta;
    }
  }

  // [left, right] yig'indisi (1-asosli, ikkala chegara kiradi)
  range(left: number, right: number): number {
    return this.prefix(right) - this.prefix(left - 1);
  }
}

const fen = new Fenwick([3, 2, 5, 1, 4, 6, 2, 7]);
console.log(`tree = ${JSON.stringify(fen.snapshot())}`);
const path1: number[] = [];
console.log(`prefix(7) = ${fen.prefix(7, path1)} yo'l ${path1.join(",")}`);
console.log(`prefix(5) = ${fen.prefix(5)}, range(3,7) = ${fen.range(3, 7)}`);
const path2: number[] = [];
fen.add(3, 4, path2);
console.log(`add(3, +4) yo'l ${path2.join(",")}`);
console.log(`tree = ${JSON.stringify(fen.snapshot())}`);
console.log(`prefix(7) = ${fen.prefix(7)}, range(3,3) = ${fen.range(3, 3)}`);
```

```text
tree = [3,5,5,11,4,10,2,30]
prefix(7) = 23 yo'l 7,6,4
prefix(5) = 15, range(3,7) = 18
add(3, +4) yo'l 3,4,8
tree = [3,5,9,15,4,10,2,34]
prefix(7) = 27, range(3,3) = 9
```

`tree` massivi qo'lda hisoblangan qiymatlarga mos: `[3,5,5,11,4,10,2,30]`. Yo'llar jadvaldagidek: `prefix(7)` uchun 7, 6, 4 va `add(3)` uchun 3, 4, 8.

## Chuqurroq: nega 1-asosli, oraliq yangilash, inversiyalar

### Nega 1-asosli

0-asosli indeksda `i = 0` uchun `lowbit(0) = 0 & -0 = 0`. Yangilash sikli `i += lowbit(i)` da indeks siljimaydi: cheksiz sikl. Shuning uchun lowbit formulasi 1-asosli indekslarda ishlaydi; foydalanuvchi API'si 0-asosli bo'lsa, ichkarida `+1` qilinadi. cp-algorithms boshqa yo'l tutadi: 0-asosli indekslarda `g(i) = i & (i + 1)` va `h(i) = i | (i + 1)` formulalari, ular boshqa tugun qamrovlarini beradi. Ikkala variant ekvivalent, lekin aralashtirib bo'lmaydi.

### Murakkablik va xotira

Vaqt: so'rov va yangilash O(log n), qurish O(n). Xotira: bitta massiv `n + 1`, ya'ni segment tree'ning `4n` yoki `2n` xotirasidan kam, rekursiyasiz, cache uchun qulay. Qadamlar soni ikkilik yozuv bilan bevosita bog'liq: so'rovda birlar soni (popcount), yangilashda yuqoriga o'tish soni. Quyidagi tajriba (Muammo bo'limidagi) n = 10^6 da 20 qadam chegarasini ko'rsatdi.

### Amal teskarisi kerak

`range(l, r) = prefix(r) - prefix(l - 1)` formulasi yig'indining teskari amali (ayirish) borligiga tayanadi. XOR ham shunday (o'ziga teskari). Minimum, maksimum, gcd uchun bunday emas: prefix qiymatlaridan oraliq natijasini ajratib bo'lmaydi. Prefix minimumi so'rovi (faqat [1, r] bo'yicha) va faqat kamaytiruvchi yangilashlar uchun Fenwick'ni moslash mumkin, lekin umumiy holat uchun segment tree kerak (50-dars).

### Oraliqni yangilash, nuqtaviy so'rov

Oraliqqa qo'shish va bitta element qiymatini so'rash: farq massivini (difference array, 12-dars) Fenwick'da saqlaymiz. `d[i] = a[i] - a[i - 1]` bo'lsin. `a[l..r]` ga `v` qo'shish: `d[l] += v`, `d[r + 1] -= v`: ikkita nuqtaviy yangilash. `a[i]` = `d[1] + ... + d[i]` = `prefix(i)`.

### Oraliqni yangilash, oraliq so'rovi: ikkita Fenwick

Ikkalasi ham oraliq bo'lsa, `prefixSum(i) = a[1] + ... + a[i]` ni farqlar orqali yozamiz: `a[k] = d[1] + ... + d[k]`, shuning uchun `a[1] + ... + a[i] = sum over j <= i of d[j] * (i - j + 1) = (i + 1) * sum d[j] - sum j * d[j]`. Ikkita Fenwick: biri `d[j]` ni, ikkinchisi `j * d[j]` ni saqlaydi. Natija `prefixSum(i) = (i + 1) * B1.prefix(i) - B2.prefix(i)`, oraliq yig'indi esa ikkita prefixSum ayirmasi.

```ts run
class Bit {
  private tree: number[];
  constructor(private n: number) {
    this.tree = new Array(n + 2).fill(0);
  }
  add(position: number, delta: number): void {
    for (let i = position; i <= this.n; i += i & -i) this.tree[i] += delta;
  }
  prefix(position: number): number {
    let total = 0;
    for (let i = position; i > 0; i -= i & -i) total += this.tree[i];
    return total;
  }
}

// 1..n oraliq: rangeAdd va rangeSum ikkalasi O(log n)
class RangeBit {
  private first: Bit;
  private second: Bit;
  constructor(private n: number) {
    this.first = new Bit(n);
    this.second = new Bit(n);
  }
  private pointDiff(position: number, v: number): void {
    if (position > this.n) return;
    this.first.add(position, v);
    this.second.add(position, position * v);
  }
  rangeAdd(left: number, right: number, v: number): void {
    this.pointDiff(left, v);
    this.pointDiff(right + 1, -v);
  }
  private prefixSum(i: number): number {
    return (i + 1) * this.first.prefix(i) - this.second.prefix(i);
  }
  rangeSum(left: number, right: number): number {
    return this.prefixSum(right) - this.prefixSum(left - 1);
  }
}

function makeRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state;
  };
}

const small = new RangeBit(8);
small.rangeAdd(2, 5, 3);
small.rangeAdd(4, 8, 1);
console.log(`a = ${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => small.rangeSum(i, i)).join(" ")}`);
console.log(`sum(1,8) = ${small.rangeSum(1, 8)}, sum(3,6) = ${small.rangeSum(3, 6)}`);

// brute force bilan solishtirish
const rng = makeRng(17);
const size = 30;
const plain: number[] = new Array(size + 1).fill(0);
const bit = new RangeBit(size);
let same = true;
for (let step = 0; step < 4000; step++) {
  const a = 1 + (rng() % size);
  const b = 1 + (rng() % size);
  const left = Math.min(a, b);
  const right = Math.max(a, b);
  if (rng() % 2 === 0) {
    const v = (rng() % 9) - 4;
    bit.rangeAdd(left, right, v);
    for (let i = left; i <= right; i++) plain[i] += v;
  } else {
    let expected = 0;
    for (let i = left; i <= right; i++) expected += plain[i];
    if (bit.rangeSum(left, right) !== expected) same = false;
  }
}
console.log(`4000 tasodifiy operatsiya brute force bilan mos: ${same}`);
```

```text
a = 0 3 3 4 4 1 1 1
sum(1,8) = 17, sum(3,6) = 12
4000 tasodifiy operatsiya brute force bilan mos: true
```

Dastlabki massiv nol, `[2,5]` ga +3 va `[4,8]` ga +1 qo'shilgandan keyin elementlar `0 3 3 4 4 1 1 1`, yig'indi 17, `sum(3,6) = 3 + 4 + 4 + 1 = 12`.

### Inversiyalarni sanash

Inversiya: `i < j` va `a[i] > a[j]`. 33-darsda buni merge sort bilan O(n log n) da sanadik. Fenwick bilan boshqa yo'l: massivni chapdan o'ngga yuramiz va ko'rilgan qiymatlarni "chastota jadvali"ga qo'shamiz. `a[j]` uchun undan oldingi katta elementlar soni: ko'rilganlar soni minus chastotasi `a[j]` dan kichik yoki teng elementlar (prefix so'rovi). Qiymatlar katta bo'lsa, ularni saralangan o'rniga (rank) almashtiramiz: koordinata siqish. Bu g'oya "o'ng tomondagi kichiklar soni" kabi ko'p masalaning asosi: ularni qiymatlar bo'yicha Fenwick bilan hal qilamiz.

```ts run
function countInversionsBrute(arr: number[]): number {
  let count = 0;
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) if (arr[i] > arr[j]) count++;
  }
  return count;
}

function countInversionsFenwick(arr: number[]): number {
  const sorted = Array.from(new Set(arr)).sort((a, b) => a - b);
  const rank = new Map<number, number>();
  for (let i = 0; i < sorted.length; i++) rank.set(sorted[i], i + 1);
  const m = sorted.length;
  const tree: number[] = new Array(m + 1).fill(0);
  let inversions = 0;
  for (let i = 0; i < arr.length; i++) {
    const r = rank.get(arr[i]) as number;
    let notGreater = 0;
    for (let j = r; j > 0; j -= j & -j) notGreater += tree[j];
    inversions += i - notGreater;
    for (let j = r; j <= m; j += j & -j) tree[j]++;
  }
  return inversions;
}

function makeRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state;
  };
}

console.log(countInversionsFenwick([8, 4, 2, 1]), countInversionsFenwick([1, 2, 3]), countInversionsFenwick([3, 1, 3, 1]));
const rng = makeRng(31);
const data: number[] = [];
for (let i = 0; i < 2000; i++) data.push((rng() % 2001) - 1000);
console.log(countInversionsBrute(data), countInversionsFenwick(data));
```

```text
6 0 3
1002893 1002893
```

Oddiy ikki sikl va Fenwick bir xil natija beradi (brute force O(n^2), Fenwick O(n log n)). Bu mashqning mazmuni.

## Misol: inversiyalarni sanash

Mashqda yuqoridagi g'oyani o'zingiz amalga oshirasiz: koordinata siqish, Fenwick tree, har element uchun "oldin kiritilgan va undan katta" elementlar soni. Test massivi katta (n = 10^5) bo'lgani uchun ikki sikl yaramaydi.

### Mashq: Fenwick bilan inversiyalar

`countInversions(arr)` yozing. Starter faqat 0 qaytaradi.

```ts run
function countInversions(arr: number[]): number {
  // Hozir hech narsa sanamaydi
  return 0;
}

console.log(countInversions([2, 4, 1, 3, 5]));
```

```ts test
function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s;
  };
}

// tekshiruv uchun merge sort asosidagi mos yozuv
function reference(arr: number[]): number {
  const a = arr.slice();
  const buffer = new Array(a.length);
  function sort(lo: number, hi: number): number {
    if (hi - lo < 2) return 0;
    const mid = (lo + hi) >> 1;
    let count = sort(lo, mid) + sort(mid, hi);
    let i = lo;
    let j = mid;
    let k = lo;
    while (i < mid || j < hi) {
      if (j >= hi || (i < mid && a[i] <= a[j])) {
        buffer[k++] = a[i++];
      } else {
        count += mid - i;
        buffer[k++] = a[j++];
      }
    }
    for (let t = lo; t < hi; t++) a[t] = buffer[t];
    return count;
  }
  return sort(0, a.length);
}

check("bo'sh va bitta element: 0", () => countInversions([]) === 0 && countInversions([5]) === 0);
check("misol: [2, 4, 1, 3, 5] -> 3", () => countInversions([2, 4, 1, 3, 5]) === 3);
check("saralangan massiv: 0", () => countInversions([1, 2, 3, 4, 5, 6]) === 0);
check("kamayuvchi massiv: n(n - 1)/2", () => countInversions([5, 4, 3, 2, 1]) === 10);
check("teng elementlar inversiya emas", () => countInversions([2, 2, 1]) === 2 && countInversions([7, 7, 7, 7]) === 0);
check("manfiy va katta qiymatlar", () => countInversions([1000000000, -1000000000, 0, -5]) === 4);
check("tasodifiy n = 300 mos yozuv bilan teng", () => {
  const next = rng(4);
  const arr: number[] = [];
  for (let i = 0; i < 300; i++) arr.push((next() % 41) - 20);
  return countInversions(arr) === reference(arr);
});
check("n = 10^5 kamayuvchi: 4 999 950 000", () => {
  const arr: number[] = [];
  for (let i = 100000; i >= 1; i--) arr.push(i);
  return countInversions(arr) === 4999950000;
});
check("n = 10^5 tasodifiy: mos yozuv bilan teng va tez", () => {
  const next = rng(99);
  const arr: number[] = [];
  for (let i = 0; i < 100000; i++) arr.push((next() % 2000000001) - 1000000000);
  return countInversions(arr) === reference(arr);
});
```

Tahlil: chapdan o'ngga yurib, har `arr[i]` uchun `i - prefix(rank)` ni qo'shamiz: `i` ta oldingi elementdan rank'i `rank(arr[i])` dan kichik yoki teng bo'lganlar ayriladi, qolgani qat'iy kattalar. So'ngra `arr[i]` rank'ini Fenwick'ga qo'shamiz. Teng elementlar `prefix` ga kiradi, shuning uchun hisoblanmaydi. Koordinata siqish qiymatlarni 1..m ga keltiradi: daraxt o'lchami 10^9 emas, ko'pi bilan n.

## Qachon qo'llamaslik kerak

- **Massiv o'zgarmaydi.** Faqat yig'indi so'rovlari bo'lsa prefix sum (12-dars): O(1) so'rov, qurish O(n), oddiyroq.
- **Minimum, maksimum, gcd kabi teskarisiz amallar.** Oraliq so'rovi uchun Fenwick yaramaydi; segment tree (50-dars) yoki o'zgarmas massivda sparse table.
- **Oraliqni tayinlash ("l dan r gacha hamma qiymat x bo'lsin").** Fenwick qo'shishga mos, tayinlashga emas; lazy propagation'li segment tree kerak.
- **Murakkab agregat.** Tugunda juftlik yoki struktura (masalan, maksimal yig'indili qism massiv) saqlash kerak bo'lsa segment tree moslashuvchan.
- **Kichik n yoki kam so'rov.** n = 100 uchun oddiy sikl yetadi; Fenwick faqat operatsiyalar ko'p bo'lganda foyda beradi.
- **Kod o'qilishi muhim bo'lsa va ikki o'lchamli, murakkab variantlar.** Fenwick ixcham, lekin `i & -i` mantig'i yangi o'quvchiga qiyin; hujjatlashtiring yoki sinab ko'ring (brute force bilan stress-test, 8-dars).

## Intervyuda

Tanib olish belgilari: "prefix/oraliq yig'indi + qiymat o'zgaradi", "kumulativ chastota", "o'ng tomondagi kichik elementlar soni", "inversiyalar", "qiymatlar bo'yicha so'rov: sanash". Fenwick va segment tree ikkalasi to'g'ri javob bo'lsa, qisqa va tez yozilgani uchun Fenwick afzal, ammo amal teskarisiz bo'lsa segment tree.

Masala nomlari: "Range Sum Query - Mutable", "Count of Smaller Numbers After Self", "Reverse Pairs", "Count of Range Sum", "Number of Longest Increasing Subsequence" (qiymatlar bo'yicha), "Create Sorted Array through Instructions".

Ko'p qilinadigan xatolar: 0-asosli indeks bilan lowbit ishlatish (cheksiz sikl), yangilash yo'nalishini so'rov yo'nalishi bilan adashtirish (yangilash `+`, so'rov `-`), `range(l, r)` da `prefix(l)` ni ayirish (kerakligi `prefix(l - 1)`), koordinata siqishni unutish (10^9 uzunlikdagi massiv), teng elementlarni noto'g'ri sanash (qat'iy yoki qat'iy emas). Murakkablikni ayting: qurish O(n), so'rov va yangilash O(log n), xotira O(n).

## Xulosa

- Fenwick tree bitta massiv bo'lib, `tree[i]` oxirgi `lowbit(i) = i & -i` ta elementning yig'indisini saqlaydi; indekslar 1-asosli (0 da `lowbit` nol, yangilash sikli to'xtamaydi).
- `prefix(i)` eng quyi bitni ketma-ket o'chirib (`i -= i & -i`) tugunlarni qo'shadi: qadamlar soni ikkilik yozuvdagi birlar soni, ko'pi bilan log2 n + 1.
- `add(i, delta)` `i += i & -i` bilan yuqoriga ko'tarilib, `a[i]` ni qamrab olgan tugunlarni yangilaydi: O(log n). Massivdan qurish O(n) (har tugun yig'indisini bitta ota-onaga uzatadi).
- Oraliq yig'indi `prefix(r) - prefix(l - 1)`: amalning teskarisi (ayirish) borligiga tayanadi; minimum va maksimum uchun segment tree kerak.
- Farq massivi bilan oraliqqa qo'shish va nuqtaviy so'rov, ikkita Fenwick bilan oraliqqa qo'shish va oraliq yig'indisi hal bo'ladi. Qiymatlar bo'yicha Fenwick inversiyalarni va "o'ngdagi kichiklar sonini" O(n log n) da sanaydi (koordinata siqish bilan).
- Fenwick segment tree'dan qisqa, kam xotirali va tez, lekin kamroq universal: yig'indi, XOR kabi teskarisi bor amallar uchun tanlang.
