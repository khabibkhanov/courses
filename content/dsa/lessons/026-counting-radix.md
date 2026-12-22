---
n: 26
slug: counting-radix
title: "Counting, radix va bucket sort"
summary: "Taqqoslashsiz saralash: counting sort (sanash, prefiks yig'indi, barqaror joylashtirish), LSD radix sort (razryadlar bo'yicha barqaror o'tishlar, asos tanlash) va bucket sort (tekis taqsimot farazi). Nega ular n log n chegarasini buzmaydi, qachon n + k va d(n + b) yutadi, qachon yutqazadi, JS'da manfiy sonlar va typed array bilan amalga oshirish."
duration: 55
sources:
  - id: clrs
    note: "8.2-8.4 bo'limlari (Counting sort, Radix sort, Bucket sort): Theta(n + k), razryad bo'yicha barqaror o'tishlar bilan Theta(d(n + b)), tekis taqsimotda bucket sort'ning kutilgan O(n) vaqti"
  - id: sedgewick
    note: "5.1 bo'limi (String Sorts): key-indexed counting va LSD/MSD radix sort; algs4 kutubxonasidagi LSD sinfi"
  - id: cph
    note: "Saralash bobi: counting sort (kalitlar kichik diapazonda) va taqqoslashsiz saralash haqida"
quiz:
  - q: "1000 ta butun son [0, 1 000 000 000) oraliqda. Counting sort qancha ish qiladi va bu nimani anglatadi?"
    options:
      - "Theta(n) = 1000 qadam: counting sort istalgan diapazonda chiziqli"
      - "Theta(n + k), taxminan 10^9: taqqoslashli saralash ancha arzon"
      - "Theta(n log n): sanash massivining o'zi ham saralanishi kerak"
      - "Ishlamaydi: 10^9 gacha kalitlarni indeksga aylantirib bo'lmaydi"
    answer: 1
    explain: "Counting sort'ning narxi n + k: k kalit diapazoni. k = 10^9 da sanash massivini yaratishning o'zi milliard qadam va xotira (n + k = 1 000 001 000), n log n esa taxminan 10 000. Shuning uchun u k = O(n) bo'lganda foydali. Bunday katta diapazonda radix sort (diapazonni razryadlarga bo'lib) yoki oddiy taqqoslashli saralash mos."
  - q: "LSD radix sort'da har razryad uchun ishlatiladigan saralash barqaror bo'lmasa nima bo'ladi?"
    options:
      - "Hech narsa: razryadlar mustaqil, shuning uchun tartib baribir to'g'ri chiqadi"
      - "Algoritm tezlashadi, natija esa oxirgi o'tishda o'z-o'zidan to'g'rilanadi"
      - "Faqat manfiy sonlar buziladi, musbat sonlar esa to'g'ri saralanaveradi"
      - "Quyi razryadlardagi tartib yo'qolib, natija buzilishi mumkin"
    answer: 3
    explain: "LSD radix invarianti: k-o'tishdan keyin massiv quyi k razryad bo'yicha saralangan. Keyingi o'tishda yuqori razryadi teng sonlar o'zaro tartibini saqlashi kerak, aks holda quyi razryaddagi tartib yo'qoladi. Masalan 21 va 25 yuqori razryadi teng: oldingi o'tishdan 21 oldin kelgan, barqaror bo'lmasa 25 oldinga o'tib ketishi mumkin. Barqarorlik bu algoritmning to'g'rilik shartidir (21-dars)."
  - q: "n ta son [0, n^2) oraliqda. Qaysi usul chiziqli vaqt beradi?"
    options:
      - "Radix sort, asos n: ikkita counting o'tish, jami Theta(n)"
      - "Counting sort, k = n^2: diapazon bitta o'tishda, Theta(n)"
      - "Bubble sort, erta to'xtash bilan: bitta o'tishda, Theta(n)"
      - "Hech qaysi: har qanday saralash kamida n log n talab qiladi"
    answer: 0
    explain: "n asosda har son ikkita razryaddan iborat (a * n + b, 0 <= a, b < n). Har o'tish Theta(n + n) = Theta(n), ikkita o'tish: Theta(n). Counting sort bu yerda Theta(n^2) bo'lardi. n log n chegarasi faqat taqqoslashli saralashga tegishli, radix sort uni buzmaydi: u kalitning ichki tuzilishidan foydalanadi (21-dars)."
  - q: "Bucket sort n ta bucket bilan n ta qiymatni saralaydi. Qaysi kirishda u kvadratik bo'lib qoladi?"
    options:
      - "Qiymatlar [0, 1) da tekis taqsimlansa: har bucket'ga element tushadi"
      - "Hamma qiymat bitta bucket'ga tushsa va u insertion sort bilan saralansa"
      - "Qiymatlar allaqachon saralangan bo'lsa: insertion sort bu holda eng sekin ishlaydi"
      - "Qiymatlar juda keng oraliqdan olinsa ham, bucket'larga tekis tushsa"
    answer: 1
    explain: "Bucket sort'ning O(n) kutilgan vaqti kirish tekis taqsimlangan degan farazga tayanadi: har bucket'da o'rtacha 1 ta element. Hammasi bitta bucket'ga tushsa, ish ichki saralashga o'tadi: insertion sort bilan Theta(n^2) (kodda 5000 element uchun 6.3 million taqqoslash). Ichki saralash sifatida n log n algoritm ishlatilsa, eng yomon holat n log n bo'ladi."
  - q: "32 bitli nomanfiy butun sonlar uchun LSD radix sort, har o'tishda 8 bit (asos 256). Nechta o'tish kerak va bir o'tishning narxi qancha?"
    options:
      - "8 ta o'tish, har biri Theta(n + 4)"
      - "1 ta o'tish, Theta(n + 2^32)"
      - "32 ta o'tish, har biri Theta(n)"
      - "4 ta o'tish, har biri Theta(n + 256)"
    answer: 3
    explain: "32 bit / 8 bit = 4 razryad, shuning uchun 4 o'tish. Har o'tishda 256 ta sanagich (asos) va n ta element: Theta(n + 256). Jami Theta(4(n + 256)). '8 ta o'tish, n + 4' degan javob 'asos' va 'bit' sonini aralashtiradi; '1 ta o'tish, n + 2^32' butun 32-bit kalitni bitta razryad deb counting sort qiladi (4 milliard sanagich); '32 ta o'tish' har bitni alohida o'tish qiladi (asos 2), bu savoldagi 8 bitli o'tishga mos kelmaydi va ortiqcha sekin ham."
  - q: "[-5, 3, -1, 0, 3] ni counting sort bilan saralash uchun kalit diapazonini qanday tayyorlaysiz?"
    options:
      - "Tayyorlab bo'lmaydi: counting sort manfiy sonlarni saralay olmaydi"
      - "Tayyorlash shart emas: `count[-5]` ham massivning oddiy elementi bo'ladi"
      - "min = -5 ni ayirib, kalitlarni [0, 8] ga o'tkazamiz (k = 9) va oxirida qaytaramiz"
      - "Hamma sonni kvadratga ko'tarib, manfiy bo'lmagan kalit hosil qilamiz"
    answer: 2
    explain: "Siljitish (offset): key = x - min. Bu tartibni saqlaydi va barcha kalitlarni 0 dan boshlaydi. k = max - min + 1 = 3 - (-5) + 1 = 9. Natijada x = key + min qaytariladi. JS massivlarida `count[-5]` obyekt xossasi bo'lib qolardi (massiv elementi emas) va tezlik yo'qoladi. Kvadratga ko'tarish tartibni buzadi (-5 va 5 tenglashadi)."
task:
  title: "Radix sort: manfiy sonlar bilan"
  prompt: |
    `radixSort(nums)` funksiyasini yozing: butun sonlar massivining saralangan (o'sish tartibida) **nusxasini** qaytarsin, kirish massivi o'zgarmasin. Taqqoslashsiz LSD radix sort ishlating: har o'tishda 8 bit (asos 256), har o'tish barqaror counting sort.

    Sonlar manfiy bo'lishi mumkin: `-1 000 000 000 <= x <= 1 000 000 000`.

    Cheklovlar: 0 <= n <= 200 000. Taqqoslashli `sort` ishlatilmasin. Vaqt Theta(p * (n + 256)), bu yerda p o'tishlar soni (eng ko'pi bilan 4).

    Misollar:
    - [170, 45, 75, 90, 802, 24, 2, 66] -> [2, 24, 45, 66, 75, 90, 170, 802]
    - [-5, 3, -1, 0, 3] -> [-5, -1, 0, 3, 3]
  lang: ts
  starter: |
    function radixSort(nums: number[]): number[] {
      const n = nums.length;
      // Hozir faqat eng quyi baytga ko'ra bitta o'tish, manfiylar hisobga olinmaydi
      const count: number[] = new Array(257).fill(0);
      for (const x of nums) count[(x & 255) + 1]++;
      for (let d = 1; d < 257; d++) count[d] += count[d - 1];
      const out: number[] = new Array(n);
      for (const x of nums) out[count[x & 255]++] = x;
      return out;
    }

    console.log(radixSort([170, 45, 75, 90, 802, 24, 2, 66]).join(" "));
  solution: |
    function radixSort(nums: number[]): number[] {
      const n = nums.length;
      if (n < 2) return [...nums];
      let min = nums[0];
      let max = nums[0];
      for (const x of nums) {
        if (x < min) min = x;
        if (x > max) max = x;
      }
      // Siljitish: kalitlar [0, max - min], eng ko'pi bilan 2 * 10^9 < 2^32
      let src = Uint32Array.from(nums, (x) => x - min);
      let dst = new Uint32Array(n);
      const range = max - min;
      for (let shift = 0; shift < 32 && range >>> shift > 0; shift += 8) {
        const start = new Uint32Array(257);
        for (let i = 0; i < n; i++) start[((src[i] >>> shift) & 255) + 1]++;
        for (let d = 1; d < 257; d++) start[d] += start[d - 1];
        // Chapdan o'ngga, boshlanish o'rinlari bilan: barqaror
        for (let i = 0; i < n; i++) dst[start[(src[i] >>> shift) & 255]++] = src[i];
        const swap = src;
        src = dst;
        dst = swap;
      }
      return Array.from(src, (x) => x + min);
    }

    console.log(radixSort([170, 45, 75, 90, 802, 24, 2, 66]).join(" "));
  solutionNotes: |
    - G'oya: manfiy sonlar uchun `min` ni ayirib kalitlarni [0, max - min] ga o'tkazamiz (tartib saqlanadi), so'ng eng quyi baytdan boshlab har 8 bit bo'yicha barqaror counting sort qilamiz. Oxirida `min` ni qaytaramiz.
    - Invariant: k-o'tishdan keyin massiv quyi 8k bit bo'yicha saralangan. Barqarorlik tufayli keyingi o'tish oldingi tartibni teng baytlar ichida saqlaydi.
    - O'tishlar soni `range` ning bit uzunligiga bog'liq: `range >>> shift > 0` bo'lguncha. Hamma element teng bo'lsa o'tish yo'q.
    - Murakkablik: vaqt Theta(p * (n + 256)), p <= 4, ya'ni Theta(n); xotira O(n) (ikkita massiv almashtiriladi) va 257 ta sanagich.
    - Starter xatosi: faqat bitta bayt bo'yicha o'tadi (255 dan katta sonlarda noto'g'ri) va manfiy sonlarda `x & 255` bayt tartibini buzadi (-1 & 255 = 255).
    - Nozik joy: `>>>` argumentni uint32 ga o'tkazadi, shuning uchun siljitilgan nomanfiy qiymatlar (2 * 10^9 gacha) xavfsiz. Oddiy `>>` 2^31 dan katta qiymatda manfiy beradi.
  checklist:
    - "[170, 45, 75, 90, 802, 24, 2, 66] to'g'ri saralanadi (255 dan katta sonlar bilan)"
    - "Manfiy sonlar, nol va takrorlar to'g'ri joylashadi"
    - "Bo'sh, bitta element va hamma element teng massivlar ishlanadi"
    - "Chegaraviy qiymatlar -10^9 va 10^9 to'g'ri ishlanadi"
    - "200 000 elementli massiv tez saralanadi va kirish o'zgarmaydi"
---

## Muammo

Imtihon natijalari: 1 000 000 ta talaba, ball 0 dan 100 gacha butun son. Ballar bo'yicha saralash kerak, teng ballilar ro'yxatdagi tartibini saqlashi shart (masalan, ro'yxatdan o'tish vaqti bo'yicha). `sort` bilan n log2 n = 20 million taqqoslash. Lekin bu yerda faqat 101 xil ball bor. Bu bizga taqqoslashdan boshqa ma'lumot beradi: ball ichida turli talabalar bir xil. Oddiy g'oya: har ball nechta uchrashini sanaymiz va elementlarni to'g'ridan-to'g'ri o'z o'rniga joylashtiramiz.

21-darsda ko'rdik: taqqoslashga asoslangan saralash Omega(n log n) dan tez bo'lmaydi. Bu isbot algoritm elementlar haqida faqat "a < b?" savoliga javob oladi, degan modelga tayanadi. Agar kalit kichik butun son bo'lsa, uni massiv indeksi sifatida ishlatish mumkin: bu taqqoslash emas va model chegarasidan tashqarida. Shu darsda uch algoritm: counting sort (kalitni indeks sifatida), radix sort (katta kalitni razryadlarga bo'lib counting sort ishlatish) va bucket sort (qiymatni kovakka tarqatish).

## Asosiy g'oya

### Counting sort

Kalitlar `[0, k)` butun sonlar. Uch qadam.

1. **Sanash.** `count[v]` = kalit `v` ga teng elementlar soni. Bir o'tish: Theta(n).
2. **Prefiks yig'indi.** `start[v]` = kalit `v` bilan boshlanadigan birinchi o'rin = `count[0] + ... + count[v-1]`. Bu prefix sum (12-dars): Theta(k).
3. **Joylashtirish.** Elementlarni chapdan o'ngga ko'rib, har birini `out[start[key]]` ga yozamiz va `start[key]` ni bittaga oshiramiz. Theta(n).

Invariant: har kalit `v` uchun `start[v]` hozircha joylashtirilgan `v`-elementlar o'rnidan keyingi bo'sh o'rin. Elementlar kirishdagi tartibda yozilgani uchun teng kalitlar nisbiy tartibini saqlaydi: **barqaror**. Jami vaqt Theta(n + k), xotira O(n + k).

`[3, 1, 3, 0, 1, 3, 2, 1]` kalitlari (har elementning `id` si o'z indeksi) uchun:

```ts run
type Rec = { key: number; id: number };

// Barqaror counting sort: kalitlar 0..k-1
function countingSort(items: Rec[], k: number): Rec[] {
  const count: number[] = new Array(k).fill(0);
  for (const item of items) count[item.key]++;
  console.log(`count: ${count.join(" ")}`);

  // start[v] = kalit v bilan boshlanadigan birinchi o'rin
  const start: number[] = new Array(k).fill(0);
  for (let v = 1; v < k; v++) start[v] = start[v - 1] + count[v - 1];
  console.log(`start: ${start.join(" ")}`);

  const out: Rec[] = new Array(items.length);
  for (const item of items) out[start[item.key]++] = item; // chapdan o'ngga: barqaror
  return out;
}

const keys = [3, 1, 3, 0, 1, 3, 2, 1];
const items: Rec[] = keys.map((key, id) => ({ key, id }));
const sorted = countingSort(items, 4);
console.log(sorted.map((r) => `${r.key}:${r.id}`).join(" "));
```

```text
count: 1 3 1 3
start: 0 1 4 5
0:3 1:1 1:4 1:7 2:6 3:0 3:2 3:5
```

`count = [1, 3, 1, 3]`: bitta 0, uchta 1, bitta 2, uchta 3. `start = [0, 1, 4, 5]`: 0 lar 0-o'rindan, 1 lar 1-o'rindan, 2 lar 4-o'rindan, 3 lar 5-o'rindan boshlanadi. Chiqishda `1:1 1:4 1:7` (kalit 1 bo'lgan elementlarning `id` si 1, 4, 7) kirishdagi tartibda, `3:0 3:2 3:5` ham.

Nega bu n log n chegarasini buzmaydi? Kod hech qachon ikki elementni bir-biri bilan solishtirmaydi. U kalitni massiv indeksi sifatida ishlatadi: `count[item.key]++`. Decision tree isboti shu yerda qo'llanmaydi, chunki bitta amal ikki tarmoqqa emas, k tarmoqqa bo'ladi. Narxi: kalit diapazoni k ga bog'liq. k = O(n) bo'lsa Theta(n); k = 10^9, n = 1000 bo'lsa millionlab marta ortiqcha.

### Radix sort

Kalit katta bo'lsa (masalan, 32 bitli son), k juda katta. Fikr: kalitni **razryadlarga** bo'lamiz (o'nlik sanoqda birlar, o'nlar, yuzlar; ikkilikda baytlar) va har razryad bo'yicha counting sort qilamiz, eng quyi razryaddan boshlab (LSD, least significant digit).

**Invariant:** `j`-o'tishdan keyin massiv quyi `j` razryad bo'yicha saralangan. Induksiya bilan: `j + 1`-razryad bo'yicha barqaror saralaymiz. Yuqori razryadi har xil sonlar to'g'ri tartibga tushadi; yuqori razryadi teng sonlar o'zaro oldingi tartibini (quyi `j` razryad bo'yicha tartiblangan) saqlaydi, chunki saralash barqaror. Demak quyi `j + 1` razryad bo'yicha tartib to'g'ri.

`[170, 45, 75, 90, 802, 24, 2, 66]` ni o'nlik sanoqda:

```ts run
// LSD radix sort, o'nlik sanoq sistemasi: har razryad bo'yicha barqaror counting sort
function radixSortBase10(input: number[]): number[] {
  let a = [...input];
  const max = Math.max(...a);
  for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
    const count: number[] = new Array(10).fill(0);
    for (const x of a) count[Math.floor(x / exp) % 10]++;
    const start: number[] = new Array(10).fill(0);
    for (let d = 1; d < 10; d++) start[d] = start[d - 1] + count[d - 1];
    const out: number[] = new Array(a.length);
    for (const x of a) out[start[Math.floor(x / exp) % 10]++] = x;
    a = out;
    console.log(`razryad ${exp}: ${a.join(" ")}`);
  }
  return a;
}

const data = [170, 45, 75, 90, 802, 24, 2, 66];
console.log(`boshlang'ich: ${data.join(" ")}`);
radixSortBase10(data);
```

```text
boshlang'ich: 170 45 75 90 802 24 2 66
razryad 1: 170 90 802 2 24 45 75 66
razryad 10: 802 2 24 45 66 170 75 90
razryad 100: 2 24 45 66 75 90 170 802
```

Birinchi o'tishdan keyin sonlar birlar razryadi bo'yicha: 170, 90 (0), 802, 2 (2), 24 (4), 45, 75 (5), 66 (6). Ikkinchi o'tish o'nlar razryadi bo'yicha: 802 va 2 (0), 24 (2), 45 (4), 66 (6), 170, 75 (7), 90 (9). 170 va 75 ning o'nlari teng (7): 170 birinchi o'tishdan keyin 75 dan oldin edi va shunday qoldi. Aynan shu barqarorlik. Uchinchi o'tish yuzlar bo'yicha va tamom.

Murakkablik. `d` ta razryad va asos `b` bo'lsa, har o'tish Theta(n + b), jami **Theta(d(n + b))**. `w` bitli kalitlar uchun asos `b = 2^r` tanlasak, `d = ceil(w / r)` razryad.

### Bucket sort

Qiymatlar `[0, 1)` oraliqda tekis taqsimlangan deb faraz qilamiz. `n` ta bucket (kovak) yaratamiz, `v` qiymatni `floor(v * n)` bucket'ga tashlaymiz, har bucket'ni alohida (odatda insertion sort bilan) saralaymiz va bucket'larni ketma-ket birlashtiramiz. Tekis taqsimotda har bucket'ga o'rtacha 1 ta element tushadi, shuning uchun kutilgan vaqt Theta(n) (CLRS: bucket sort'ning kutilgan vaqti O(n)). Taqsimot tekis bo'lmasa, ish ichki saralashga o'tadi. Quyidagi kod beshta ming qiymat uchun uch holatni solishtiradi: tekis, 90 foizi oraliqning o'ndan birida to'plangan va hammasi bitta bucket'ga tushgan.

```ts run
let seed = 2025;
function rand(max: number): number {
  seed = (seed * 48271) % 2147483647;
  return seed % max;
}

// [0, 1) oraliqdagi qiymatlar uchun bucket sort; ichki saralash: insertion sort
function bucketSort(values: number[], bucketCount: number): { sorted: number[]; comparisons: number; largest: number } {
  const buckets: number[][] = Array.from({ length: bucketCount }, () => []);
  for (const v of values) buckets[Math.min(bucketCount - 1, Math.floor(v * bucketCount))].push(v);
  let comparisons = 0;
  let largest = 0;
  const sorted: number[] = [];
  for (const bucket of buckets) {
    largest = Math.max(largest, bucket.length);
    for (let i = 1; i < bucket.length; i++) {
      const x = bucket[i];
      let j = i - 1;
      while (j >= 0) {
        comparisons++;
        if (bucket[j] <= x) break;
        bucket[j + 1] = bucket[j];
        j--;
      }
      bucket[j + 1] = x;
    }
    for (const v of bucket) sorted.push(v);
  }
  return { sorted, comparisons, largest };
}

const n = 5000;
const uniform = Array.from({ length: n }, () => rand(1000000) / 1000000);
// Qiymatlarning 90 foizi [0, 0.1) oralig'ida: notekis taqsimot
const skewed = Array.from({ length: n }, () => (rand(10) < 9 ? rand(100000) / 1000000 : rand(1000000) / 1000000));
// Hamma qiymat [0, 0.0001) oralig'ida: bitta bucket'ga tushadi
const clustered = Array.from({ length: n }, () => rand(1000) / 10000000);

for (const [name, data] of [["tekis", uniform], ["notekis", skewed], ["bitta bucket'da", clustered]] as [string, number[]][]) {
  const r = bucketSort(data, n);
  const ok = r.sorted.every((v, i) => i === 0 || r.sorted[i - 1] <= v);
  console.log(`${name}: eng katta bucket=${r.largest} taqqoslash=${r.comparisons} ${ok ? "saralangan" : "XATO"}`);
}
```

```text
tekis: eng katta bucket=6 taqqoslash=2237 saralangan
notekis: eng katta bucket=18 taqqoslash=13568 saralangan
bitta bucket'da: eng katta bucket=5000 taqqoslash=6319016 saralangan
```

Tekis taqsimotda 5000 element uchun 2237 taqqoslash: n dan ham kam. Notekis taqsimotda 6 baravar ko'p, hammasi bir bucket'da bo'lsa 6.3 million, ya'ni insertion sort'ning kvadratik holati (22-dars: tasodifiy kirishda n(n-1)/4 = 6.25 million atrofida). Bucket sort tezligi faqat taqsimot haqidagi farazga bog'liq.

## Chuqurroq: qachon n + k yutadi va asos tanlash

### Uchta algoritm, uchta shart

| Algoritm | Shart | Vaqt | Xotira | Barqaror |
|---|---|---|---|---|
| Counting sort | butun kalitlar [0, k) | Theta(n + k) | O(n + k) | ha |
| LSD radix sort | w bitli butun kalit, asos b | Theta(d(n + b)), d = ceil(w / log2 b) | O(n + b) | ha |
| Bucket sort | tekis taqsimot (kutilgan) | O(n) kutilgan, O(n^2) eng yomon (insertion bilan) | O(n) | ichki saralashga bog'liq |

Hammasida shart bor va bu n log n chegarasiga zid emas: chegara hech qanday farazsiz hamma kirishga mos taqqoslashli algoritmlar uchun. Bu algoritmlar kalit haqida qo'shimcha ma'lumotdan foydalanadi.

### Asos tanlash

`w` bitli kalitda har o'tishda `r` bit olinsa (asos `2^r`), o'tishlar soni `ceil(w / r)`, har o'tish narxi `n + 2^r`. Kichik `r` ko'p o'tish, katta `r` katta sanagich massivi (cache'ga sig'maslik xavfi). Quyida n = 1 000 000 va 32 bitli kalit uchun narxlar (operatsiyalar soni formuladan hisoblangan, vaqt o'lchovi emas):

```ts run
const n = 1000000;
const w = 32;
for (const r of [4, 8, 11, 16]) {
  const passes = Math.ceil(w / r);
  const perPass = n + 2 ** r;
  console.log(`r=${r} bit: o'tishlar=${passes} bir o'tish=${perPass} jami=${passes * perPass}`);
}
console.log(`n log2 n = ${Math.round(n * Math.log2(n))}`);
```

```text
r=4 bit: o'tishlar=8 bir o'tish=1000016 jami=8000128
r=8 bit: o'tishlar=4 bir o'tish=1000256 jami=4001024
r=11 bit: o'tishlar=3 bir o'tish=1002048 jami=3006144
r=16 bit: o'tishlar=2 bir o'tish=1065536 jami=2131072
n log2 n = 19931569
```

Formula bo'yicha `r` ni oshirish o'tishlar sonini kamaytiradi, lekin `2^r` ning `n` bilan solishtirilgudek bo'lishi bilan foyda tugaydi (bu yerda r = 16 da 65 536 hali n = 10^6 dan ancha kichik, 2 ta o'tish yetadi). Katta `r` da sanagich massivi ham kattalashadi: 4 baytli 65 536 ta sanagich 256 KB, bu kichik cache'larga sig'maydi, 256 ta sanagich esa (1 KB) har qanday cache'da turadi. Shuning uchun amalda 8 yoki 11 bit ham tez bo'lishi mumkin. Qaysi biri tez ekani o'lchov bilan hal bo'ladi (6-dars). Bu jadvaldagi sonlar faqat operatsiyalar soni, vaqt emas. Taqqoslash uchun n log2 n = 19.9 million (merge sort taqqoslashlari ~n log2 n gacha), ya'ni radix o'tishlarida operatsiyalar 5-10 baravar kam, lekin har operatsiya xotiraga tarqoq yozadi.

### Manfiy sonlar va JS

Kalit `[0, k)` bo'lishi kerak. Manfiy sonlarda `min` ni ayiramiz (offset): `key = x - min`, chiqishda qaytaramiz. Natijada k = max - min + 1. Massiv indeksi sifatida `count[-5]` ishlatmang: JS'da bu massiv elementi emas, oddiy obyekt xossasi. Hisoblagichlar uchun `Int32Array` yoki `Uint32Array` qulay: tezroq va xotirasi kompakt. Razryad ajratish uchun `(x >>> shift) & 255` ishlatiladi; `>>>` argumentni 32 bitli nomanfiy butun songa aylantiradi, shuning uchun 2^31 dan katta (lekin 2^32 dan kichik) qiymatlarda ham to'g'ri. Oddiy `>>` shu yerda manfiy javob beradi. 2^32 dan katta sonlar (float64 butun sonlari) uchun bu usul ishlamaydi: BigInt yoki bo'lish va qoldiq ishlatiladi (86-dars).

Float sonlar uchun radix sort ham mumkin (bit ko'rinishini tartib saqlaydigan butun songa aylantirib), lekin bu murakkab va JS'da kamdan-kam kerak.

### Xotira va barqarorlik

Counting va radix sort O(n) qo'shimcha massiv talab qiladi, ya'ni joyida emas. Barqarorligi bor: radix sort uchun bu zarur shart, counting sort uchun esa joylashtirish tartibidan kelib chiqadi (chapdan o'ngga, `start` bilan, yoki o'ngdan chapga, `end` bilan; ikkala usul tartibni saqlaydi, `end` bilan chapdan o'ngga esa teskarilaydi).

MSD radix sort (eng yuqori razryaddan boshlab rekursiv) satrlarni saralash uchun yaxshi: bir xil prefiksli satrlar bir guruhda qoladi va rekursiya faqat zarur chuqurlikkacha. Sedgewick va Wayne satr saralashda LSD va MSD variantlarini ko'radi; bu kursda MSD'ni alohida o'rganmaymiz.

## Misol: manfiy sonlar bilan radix sort

Mashqda 8 bitli LSD radix sort yoziladi, manfiy sonlarni offset bilan qayta ishlab. Starter bitta bayt bo'yicha o'tadi va manfiy sonlarni to'g'ri ishlamaydi.

### Mashq: radixSort

```ts run
function radixSort(nums: number[]): number[] {
  const n = nums.length;
  // Hozir faqat eng quyi baytga ko'ra bitta o'tish, manfiylar hisobga olinmaydi
  const count: number[] = new Array(257).fill(0);
  for (const x of nums) count[(x & 255) + 1]++;
  for (let d = 1; d < 257; d++) count[d] += count[d - 1];
  const out: number[] = new Array(n);
  for (const x of nums) out[count[x & 255]++] = x;
  return out;
}

console.log(radixSort([170, 45, 75, 90, 802, 24, 2, 66]).join(" "));
```

```ts test
const ref = (v: number[]) => [...v].sort((p, q) => p - q).join(",");
let rng = 7;
const next = (m: number) => {
  rng = (rng * 48271) % 2147483647;
  return rng % m;
};
check("255 dan katta sonlar: [170, 45, 75, 90, 802, 24, 2, 66]", () => radixSort([170, 45, 75, 90, 802, 24, 2, 66]).join(" ") === "2 24 45 66 75 90 170 802");
check("manfiy sonlar, nol va takrorlar", () => radixSort([-5, 3, -1, 0, 3]).join(" ") === "-5 -1 0 3 3");
check("bo'sh, bitta va hamma teng", () => radixSort([]).length === 0 && radixSort([9]).join("") === "9" && radixSort([4, 4, 4]).join(" ") === "4 4 4");
check("chegaraviy qiymatlar -10^9 va 10^9", () => radixSort([1000000000, -1000000000, 0, 999999999, -999999999]).join(" ") === "-1000000000 -999999999 0 999999999 1000000000");
check("kirish massivi o'zgarmaydi", () => {
  const input = [5, -2, 9, 1];
  radixSort(input);
  return input.join(" ") === "5 -2 9 1";
});
check("5000 ta tasodifiy son o'rnatilgan sort bilan bir xil", () => {
  const data = Array.from({ length: 5000 }, () => next(2000000001) - 1000000000);
  return radixSort(data).join(",") === ref(data);
});
check("200 000 ta son tez saralanadi", () => {
  const data = Array.from({ length: 200000 }, () => next(2000000001) - 1000000000);
  const start = Date.now();
  const out = radixSort(data);
  const ok = out.every((x, i) => i === 0 || out[i - 1] <= x);
  return ok && out.length === 200000 && Date.now() - start < 1000;
});
```

Yechim bosqichlari: (1) `min` va `max` topiladi, kalitlar `x - min` bilan [0, max - min] ga o'tkaziladi (oraliq 2 * 10^9 dan oshmaydi va `Uint32Array` ga sig'adi); (2) `shift = 0, 8, 16, 24` bo'yicha, `range >>> shift > 0` bo'lguncha, har o'tishda `start` massivi yoziladi, prefiks yig'indi olinadi va elementlar chapdan o'ngga `dst` ga joylanadi; (3) ikkita massiv almashtiriladi; (4) oxirida `min` qaytariladi. Starter `x & 255` bilan bitta o'tish qiladi: 802 va 2 kabi sonlarda (802 & 255 = 34) tartib buziladi va manfiy sonlarda `-1 & 255 = 255`. Test aynan shu holatlarni sinaydi.

## Qachon qo'llamaslik kerak

- **Kalit diapazoni katta, n kichik.** Counting sort n + k: k = 10^9 va n = 1000 da bu milliard qadam. Bunday holda taqqoslashli saralash yoki radix sort.
- **Kalit butun son emas.** Obyektlar, murakkab comparator, ko'p kalitli taqqoslash: radix va counting sort faqat tartiblash kaliti nomanfiy butun songa (yoki fiksirlangan uzunlikdagi baytlar ketma-ketligiga) keltirilganda mos.
- **Taqsimot noma'lum yoki notekis (bucket sort).** Kvadratik holatga tushish xavfi; kirishga ishonch yo'q joyda ishlatmang.
- **Joyida saralash kerak.** Bu algoritmlar O(n) qo'shimcha xotira talab qiladi.
- **Kichik n.** Sanagich massivini yaratish va nollash (k yoki 256 ta) kichik massiv uchun `sort` dan qimmatroq.
- **JS'da oddiy sonlar massivi.** O'rnatilgan `sort` (TimSort, 25-dars) juda yaxshi optimallashgan. Radix sort yutishi uchun n katta va kalit butun son bo'lishi kerak; o'lchamasdan almashtirmang. Typed array uchun `sort()` default taqqoslash bilan sonlarni son sifatida saralaydi, satr sifatida emas.

## Intervyuda

Bu mavzu intervyuda "n log n dan tez saralash mumkinmi?" savolida yoki chegaralangan diapazonli masalada chiqadi. Tanib olish belgilari: "ballar 0 dan 100 gacha", "yosh", "belgilar (26 ta harf)", "sonlar [0, n^2) oraliqda", "tezlik kerak, chiziqli".

Klassik masalalar (nomi bilan): "Sort Colors" (counting sort yoki 3-way partition; counting bilan ikki o'tish, partition bilan bir o'tish), "Maximum Gap" (bucket yoki radix g'oyasi: chiziqli vaqtda qo'shni qiymatlar orasidagi eng katta farq), "Top K Frequent Elements" (bucket sort chastotalar bo'yicha), "Relative Sort Array", "Sort Characters By Frequency".

Ko'p uchraydigan xatolar:

- Radix sort'da barqaror bo'lmagan ichki saralash ishlatish.
- Counting sort'ni manfiy sonlarda offset'siz qo'llash.
- `>>` va `>>>` ni aralashtirish: katta nomanfiy qiymatlar `>>` bilan manfiy bo'ladi.
- "Counting sort O(n)" deb k ni aytmaslik: to'g'ri javob O(n + k).
- Counting va radix sort n log n chegarasini buzadi deb o'ylash: bu chegara faqat taqqoslash modeliga tegishli.

## Xulosa

- Counting sort kalit `[0, k)` ni indeks sifatida ishlatadi: sanash, prefiks yig'indi (boshlanish o'rinlari), barqaror joylashtirish. Vaqt Theta(n + k), xotira O(n + k), taqqoslash yo'q.
- LSD radix sort kalitni razryadlarga bo'lib, eng quyisidan boshlab har razryad bo'yicha barqaror counting sort qiladi: Theta(d(n + b)). Barqarorlik to'g'rilik sharti.
- Bucket sort qiymatlarni tekis taqsimotda kovaklarga tarqatadi: kutilgan O(n), lekin hamma qiymat bitta kovakka tushsa ichki saralash kvadratik.
- Bu algoritmlar n log n quyi chegarasini buzmaydi: chegara faqat taqqoslash modeli uchun, ular esa kalitning tuzilishi (butun son, cheklangan diapazon, tekis taqsimot) haqidagi farazdan foydalanadi.
- Asos tanlash: kichik asos ko'p o'tish, katta asos katta sanagich massivi va cache muammosi; amalda 8-16 bit atrofi, aniq tanlov o'lchovdan.
- JS'da manfiy sonlar uchun `min` offset, razryad uchun `>>>`, hisoblagichlar uchun typed array ishlating; oddiy hollarda o'rnatilgan `sort` yetarli.
