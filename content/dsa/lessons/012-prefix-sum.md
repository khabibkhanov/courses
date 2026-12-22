---
n: 12
slug: prefix-sum
title: "Prefix sum va difference array"
summary: "Oraliq yig'indisi so'rovlarini O(1) da javoblash uchun prefix sum, uni aniq yig'indili qismlarni sanashga (Map bilan) va ikki o'lchamga (inclusion-exclusion) kengaytirish, teskari amal sifatida difference array va oraliqqa qo'shish yangilanishlarini O(1) da yozish. Statik massivning chegarasi: yangilanish bo'lsa Fenwick yoki segment tree."
duration: 55
sources:
  - id: cph
    note: "Range queries bobi, static array queries bo'limi: prefix sum massivi, oraliq yig'indisi ikki prefix farqi sifatida, ikki o'lchamli prefix sum"
  - id: cp-algo
    note: "Fenwick tree va segment tree maqolalari: prefix sum massivi sum so'rovlarini O(1) da beradi, lekin elementni yangilash O(n); shuning uchun yangilanish bo'lsa boshqa tuzilma"
  - id: clrs
    note: "A-ilova (Summations): teleskopik qatorlar; prefix farqi va difference array o'zaro teskari amallar ekanligi shu g'oyaning massiv ko'rinishi"
quiz:
  - q: "P[0] = 0 va P[i + 1] = P[i] + a[i] bo'lsa, a[l..r] (ikkala uch kiritilgan) yig'indisi qaysi ifoda?"
    options:
      - "P[r] - P[l]"
      - "P[r] - P[l - 1]"
      - "P[r + 1] - P[l]"
      - "P[r + 1] - P[l + 1]"
    answer: 2
    explain: "P[i] - dastlabki i ta elementning yig'indisi (a[0..i-1]). a[0..r] yig'indisi P[r + 1], a[0..l-1] yig'indisi P[l]. Ayirma aynan a[l..r]. P[0] = 0 bo'lgani uchun l = 0 da P[0] = 0 ayriladi va maxsus holat kerak emas. Boshqa variantlar chetdagi elementlardan birini tashlab yuboradi."
  - q: "Yig'indisi aniq k bo'lgan uzluksiz qismlar sonini prefix sum va Map bilan sanashda Map ga boshida {0: 1} nega qo'yiladi?"
    options:
      - "Boshidan boshlanadigan qismlar (prefix = k) ham sanalishi uchun kerak"
      - "Bo'sh Map'da get chaqirilsa, xato tashlanib dastur to'xtamasligi uchun"
      - "Massivdagi nol qiymatli elementlar alohida bir marta sanalishi uchun"
      - "Zarurati yo'q: u faqat birinchi qadamdagi qidiruvni tezlashtiradi"
    answer: 0
    explain: "Har j uchun P[j + 1] - P[i] = k bo'ladigan i < j + 1 larni sanaymiz, ya'ni oldingi prefixlar orasidan P[j + 1] - k ni qidiramiz. i = 0 (hech narsa olinmagan prefix) ham nomzod, uning qiymati 0. {0: 1} bo'lmasa a[0..j] ning o'zi k ga teng bo'lgan qismlar sanalmay qoladi."
  - q: "n elementli massivning [l, r] oralig'iga v qo'shish uchun difference array d da nima qilinadi?"
    options:
      - "d[l] += v va d[r] -= v: o'sish l dan boshlanib, r da to'xtaydi"
      - "d[l..r] ning har bir katagiga v qo'shiladi, keyin prefix olinadi"
      - "d[l] += v va d[r] += v: oraliqning ikkala cheti belgilab qo'yiladi"
      - "d[l] += v va d[r + 1] -= v: r dan keyin o'sish bekor qilinadi"
    answer: 3
    explain: "Natijaviy massiv d ning prefix sum'i: d[l] ga v qo'shsak l dan boshlab hamma qiymat v ga oshadi; d[r + 1] dan v ayirsak r dan keyin yana o'z holiga qaytadi. d[r] -= v xato: r ham oraliqda. r = n - 1 da r + 1 = n indeksiga yozish uchun d ga bitta qo'shimcha katak kerak (uzunligi n + 1)."
  - q: "Massivda manfiy sonlar bor. Yig'indisi aniq k bo'lgan qismlarni sanash uchun nega o'zgaruvchan sliding window noto'g'ri, prefix sum + Map esa to'g'ri?"
    options:
      - "Sliding window ikki ko'rsatkichli, prefix sum esa bitta o'tishli usul"
      - "Prefix tenglamasi monotonlik talab qilmaydi, oyna esa unga tayanadi"
      - "Sliding window faqat musbat va juft uzunlikdagi oynalarda ishlaydi"
      - "Prefix sum manfiy sonlar ta'sirini yo'qotib, yig'indini o'suvchi qiladi"
    answer: 1
    explain: "Oynada left ni surish 'yig'indi kamayadi' degan monotonlikka asoslanadi, manfiy son uni buzadi. Prefix + Map har bir oxiri uchun mos boshlanishlarni P[j + 1] - P[i] = k ayirma tenglamasi bilan to'g'ridan-to'g'ri topadi, hech qanday monotonlik kerak emas. Narxi: O(n) qo'shimcha xotira."
  - q: "2D prefix sum P bo'lsa, (r1, c1) dan (r2, c2) gacha to'rtburchak yig'indisi P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1]. Oxirgi qo'shiluvchi nega ortiqcha emas?"
    options:
      - "U aslida ortiqcha: formuladan olib tashlansa ham natija bir xil"
      - "U to'rtburchakning o'z yuqori-chap katagi yo'qolmasligi uchun kerak"
      - "U faqat r1 = c1 bo'lganda, ya'ni diagonaldagi so'rovlarda kerak"
      - "Yuqori-chap burchak ikki marta ayrilgan, uni bir marta qaytaramiz"
    answer: 3
    explain: "Inclusion-exclusion: yuqori chiziq va chap chiziq ayrilganda, ikkalasiga ham kiruvchi yuqori-chap burchak ikki marta ayrilgan. Shu burchakni bir marta qo'shib qaytaramiz. Darsdagi 3 x 4 jadvalda markaziy 2 x 2 to'rtburchak uchun uni qo'shmasak 34 o'rniga 33 chiqadi."
  - q: "Massiv ustida q ta so'rov: har biri yoki 'a[i] ni o'zgartir', yoki 'a[l..r] yig'indisini top', aralash tartibda. n = q = 10^5. Prefix sum mos keladimi?"
    options:
      - "Yo'q: har o'zgartirish O(n), bunda Fenwick yoki segment tree kerak"
      - "Ha: a[i] o'zgarsa, bitta P[i + 1] qiymatini yangilash kifoya"
      - "Ha: prefix massivi tayyor bo'lgach, ikkala amal ham O(1)"
      - "Yo'q: prefix massividan yig'indini faqat bir marta o'qish mumkin"
    answer: 0
    explain: "a[i] o'zgarsa, P[i + 1], P[i + 2], ..., P[n] hammasi o'zgaradi: O(n). Yangilanishlar ko'p bo'lsa Fenwick yoki segment tree (50-51 darslar) har ikkala amalni O(log n) da beradi. Prefix sum faqat massiv o'zgarmaydigan (statik) yoki yangilanishlar oldindan ma'lum bo'lib, ular difference array bilan yig'iladigan holatlarda yaxshi."
task:
  title: "Oraliqqa qo'shish yangilanishlari"
  prompt: |
    Uzunligi `n` bo'lgan, boshida hammasi nol massiv bor. Har bir yangilanish `[l, r, v]` ko'rinishida: `l <= i <= r` indekslardagi (ikkala uch ham kiradi) har bir elementga `v` qo'shiladi. Barcha yangilanishlardan keyingi massivni qaytaring.

    `applyUpdates(n, updates)` funksiyasini yozing.

    Cheklovlar: 1 <= n <= 10^5, 0 <= updates.length <= 10^5, 0 <= l <= r <= n - 1, |v| <= 10^4. Vaqt O(n + q), bunda q yangilanishlar soni.

    Misollar:
    - `applyUpdates(5, [[1, 3, 2]])` -> `[0, 2, 2, 2, 0]`
    - `applyUpdates(4, [[0, 3, 1], [1, 2, 5]])` -> `[1, 6, 6, 1]`
    - `applyUpdates(3, [])` -> `[0, 0, 0]`
  lang: ts
  starter: |
    function applyUpdates(n: number, updates: number[][]): number[] {
      // Hozir yangilanishlarni hisobga olmaydi
      return new Array<number>(n).fill(0);
    }

    console.log(JSON.stringify(applyUpdates(5, [[1, 3, 2]])));
  solution: |
    function applyUpdates(n: number, updates: number[][]): number[] {
      const diff = new Array<number>(n + 1).fill(0);
      for (const [l, r, v] of updates) {
        diff[l] += v;
        diff[r + 1] -= v;
      }
      const result = new Array<number>(n);
      let running = 0;
      for (let i = 0; i < n; i++) {
        running += diff[i];
        result[i] = running;
      }
      return result;
    }

    console.log(JSON.stringify(applyUpdates(5, [[1, 3, 2]])));
  solutionNotes: |
    - G'oya: difference array. Har yangilanish ikkita katakni o'zgartiradi: `diff[l] += v`, `diff[r + 1] -= v`. Barcha yangilanishlardan keyin `diff` ning prefix sum'i natijaviy massivni beradi.
    - Murakkablik: yangilanishlar O(q), prefix sum O(n), jami O(n + q). Xotira O(n). Sodda yechim har yangilanishda r - l + 1 ta elementni yurar edi: eng yomon holatda O(n * q), n = q = 10^5 da 10^10.
    - Nozik joy: diff uzunligi n + 1, chunki r = n - 1 da diff[n] ga yoziladi. Natijaga diff[n] kirmaydi.
    - Ketma-ketlikning o'zi emas, faqat oxirgi natija kerak bo'lgani uchun bu texnika ishlaydi. Har yangilanishdan keyin massivni o'qish kerak bo'lsa, boshqa tuzilma (Fenwick, 51-dars) kerak.
  checklist:
    - "diff massivi n + 1 uzunlikda, r = n - 1 holati xatosiz o'tadi"
    - "Yangilanishlar bo'sh bo'lsa nollar massivi qaytadi"
    - "Manfiy v va ustma-ust tushgan oraliqlar to'g'ri yig'iladi"
    - "n = q = 10^5 da O(n + q) vaqtda ishlaydi"
---

## Muammo

Do'kon tarmog'ining kunlik savdosi (n = 100 000 kun) massivda saqlanadi. Tahlilchi minglab so'rov yuboradi: "l-kundan r-kungacha jami savdo qancha?" Har so'rovda `for` bilan l dan r gacha yig'ish o'rtacha n/3 ta qo'shish: q = 100 000 so'rovda 3 * 10^9 amal. Massiv esa so'rovlar orasida o'zgarmaydi.

Kuzatish: har so'rov oldingi so'rovlar bilan umumiy qismlarni qayta yig'adi. Agar hamma boshlang'ich yig'indilarni **bir marta** hisoblab saqlab qo'ysak, har so'rovni ikki sonning ayirmasi qilib javoblash mumkin. Avval farqni o'lchaymiz: bir xil deterministik so'rovlar uchun ikkala usulning amal sonini sanaymiz.

```ts run
// MINSTD: deterministik tasodifiy generator (natija har safar bir xil)
function makeRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state;
  };
}

function compare(n: number, q: number): string {
  const rng = makeRng(12345);
  const a: number[] = [];
  for (let i = 0; i < n; i++) a.push(rng() % 100);

  const prefix: number[] = [0];
  for (let i = 0; i < n; i++) prefix.push(prefix[i] + a[i]);

  let naiveOps = 0;
  let same = true;
  for (let k = 0; k < q; k++) {
    const x = rng() % n;
    const y = rng() % n;
    const l = Math.min(x, y);
    const r = Math.max(x, y);
    let sum = 0;
    for (let i = l; i <= r; i++) {
      sum += a[i];
      naiveOps++;
    }
    if (sum !== prefix[r + 1] - prefix[l]) same = false;
  }
  return `n=${n} q=${q} naive=${naiveOps} prefix=${n + q} bir xil=${same}`;
}

console.log(compare(1000, 1000));
console.log(compare(2000, 2000));
console.log(compare(4000, 4000));
```

```text
n=1000 q=1000 naive=351693 prefix=2000 bir xil=true
n=2000 q=2000 naive=1344322 prefix=4000 bir xil=true
n=4000 q=4000 naive=5254514 prefix=8000 bir xil=true
```

Naive amallar n va q ikkalasi ikki baravar oshganda deyarli to'rt baravar ko'payadi (351 693, 1 344 322, 5 254 514: n * q ga mutanosib), prefix usuli n + q: ikki baravar, ya'ni chiziqli. Bu **prefix sum** (prefiks yig'indi) texnikasi.

## Asosiy g'oya

### Prefix sum massivi

`P` massivini quramiz: `P[0] = 0`, `P[i + 1] = P[i] + a[i]`. Ya'ni `P[i]` - `a` ning dastlabki i ta elementining yig'indisi. Uzunligi n + 1. Qurish O(n).

Oraliq `[l, r]` (ikkala uch kiritilgan) yig'indisi: `a[0..r]` yig'indisi (`P[r + 1]`) dan `a[0..l-1]` yig'indisi (`P[l]`) ni ayiramiz:

`sum(l, r) = P[r + 1] - P[l]`

Har so'rov bitta ayirish: O(1). `P[0] = 0` sentinel `l = 0` holatini alohida ko'rishdan qutqaradi: `P[0] = 0` ayriladi.

Trace: `a = [3, 1, 4, 1, 5, 9, 2, 6]`.

| i | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a[i] | | 3 | 1 | 4 | 1 | 5 | 9 | 2 | 6 |
| P[i] | 0 | 3 | 4 | 8 | 9 | 14 | 23 | 25 | 31 |

Jadvalda a[i] qatori P[i] ga mos keladigan, ya'ni a[i - 1] elementi. `sum(2, 5)` = a[2] + a[3] + a[4] + a[5] = 4 + 1 + 5 + 9 = 19. Formula: `P[6] - P[2] = 23 - 4 = 19`. Boshidan: `sum(0, 3) = P[4] - P[0] = 9 - 0 = 9` (3 + 1 + 4 + 1).

Nega ishlaydi: `P[r + 1]` ichida `a[l..r]` ham, undan oldingi `a[0..l-1]` ham bor. Ikkinchisi `P[l]` ga teng, ayirsak qoladi kerakli oraliq. Bu teleskopik yig'indining (CLRS A-ilovasi) massiv ko'rinishi.

Murakkablik: qurish O(n), har so'rov O(1), xotira O(n). q ta so'rov uchun O(n + q), brute force O(n * q).

Texnika yig'indi bilan cheklanmaydi: qo'shish kabi birlashadigan va teskarisi (ayirish) mavjud har qanday statistika ishlaydi: yig'indi, mod bo'yicha yig'indi, XOR (o'z-o'zining teskarisi), 0/1 belgilar soni (masalan, "l dan r gacha nechta unli harf": prefix unlilar soni). Maksimum va minimum teskarisi yo'q, ular uchun boshqa tuzilmalar (sparse table, segment tree, 50-dars).

### Aniq yig'indili qismlarni sanash

Eng chiroyli qo'llanish: nechta uzluksiz qismning yig'indisi aniq `k` ga teng? 11-darsdagi oyna manfiy sonlarda yaramaydi, prefix sum esa yaraydi. `a[i..j]` yig'indisi `P[j + 1] - P[i] = k` bo'lsa, `P[i] = P[j + 1] - k`. Har `j` uchun oldingi prefixlar orasidan `P[j + 1] - k` qiymatiga ega nechta prefix borligini bilish kerak. Buning uchun qiymat bo'yicha hisoblagich (`Map`): oldin uchragan prefixlarning chastotasi. Map bilan ishlash (15-dars), hozircha `get`, `set` yetarli.

Algoritm: `running = 0` va Map `{0: 1}` (bo'sh prefix `P[0]` bir marta); har `x` uchun `running += x`, `answer += map.get(running - k) ?? 0`, `map[running]++`. Map boshida `{0: 1}` bo'lishi shart: aks holda `a[0..j]` yig'indisi o'zi `k` bo'lgan qismlar sanalmaydi.

Trace: `a = [1, 2, 3, -3, 3]`, `k = 3`.

| x | running | running - k | map da necha marta | answer | map keyin |
| --- | --- | --- | --- | --- | --- |
| (boshida) | 0 | | | 0 | {0:1} |
| 1 | 1 | -2 | 0 | 0 | {0:1, 1:1} |
| 2 | 3 | 0 | 1 | 1 | {0:1, 1:1, 3:1} |
| 3 | 6 | 3 | 1 | 2 | {0:1, 1:1, 3:1, 6:1} |
| -3 | 3 | 0 | 1 | 3 | {0:1, 1:1, 3:2, 6:1} |
| 3 | 6 | 3 | 2 | 5 | {0:1, 1:1, 3:2, 6:2} |

Javob 5: `[1, 2]`, `[3]`, `[1, 2, 3, -3]`, `[3, -3, 3]`, `[3]` (oxirgi 3). Brute force bilan solishtiramiz.

```ts run
function countSubarraysWithSum(a: number[], k: number): number {
  const seen = new Map<number, number>();
  seen.set(0, 1);
  let running = 0;
  let answer = 0;
  for (const x of a) {
    running += x;
    answer += seen.get(running - k) ?? 0;
    seen.set(running, (seen.get(running) ?? 0) + 1);
  }
  return answer;
}

function countBrute(a: number[], k: number): number {
  let answer = 0;
  for (let i = 0; i < a.length; i++) {
    let sum = 0;
    for (let j = i; j < a.length; j++) {
      sum += a[j];
      if (sum === k) answer++;
    }
  }
  return answer;
}

for (const [arr, k] of [
  [[1, 2, 3, -3, 3], 3],
  [[1, 1, 1], 2],
  [[0, 0, 0], 0],
  [[-1, -1, 1], 0],
] as [number[], number][]) {
  console.log(`${JSON.stringify(arr)} k=${k} map=${countSubarraysWithSum(arr, k)} brute=${countBrute(arr, k)}`);
}
```

```text
[1,2,3,-3,3] k=3 map=5 brute=5
[1,1,1] k=2 map=2 brute=2
[0,0,0] k=0 map=6 brute=6
[-1,-1,1] k=0 map=1 brute=1
```

`[0, 0, 0]` va `k = 0` da 6 ta qism bor (har bir uzluksiz bo'lak yig'indisi 0): bu tekshirish nol uchraganda Map tez-tez bir xil kalitga tushishini ko'rsatadi.

### Ikki o'lchamli prefix sum

Matritsada to'rtburchak yig'indilari uchun `P[i][j]` - yuqori-chap `i x j` to'rtburchak yig'indisi. Qurish: `P[i + 1][j + 1] = a[i][j] + P[i][j + 1] + P[i + 1][j] - P[i][j]`. Chiziqlar `P[i][j+1]` (yuqori) va `P[i+1][j]` (chap) ichida `P[i][j]` ikki marta bor, shuning uchun bir marta ayriladi. So'rov `(r1, c1)` dan `(r2, c2)` gacha: `P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1]`. Oxirgi had qo'shiladi, chunki yuqori va chap ayirishlarda burchak to'rtburchak ikki marta ayrilgan.

```ts run
function build2D(grid: number[][]): number[][] {
  const rows = grid.length;
  const cols = rows === 0 ? 0 : grid[0].length;
  const P: number[][] = [];
  for (let i = 0; i <= rows; i++) P.push(new Array<number>(cols + 1).fill(0));
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      P[i + 1][j + 1] = grid[i][j] + P[i][j + 1] + P[i + 1][j] - P[i][j];
    }
  }
  return P;
}

function rectSum(P: number[][], r1: number, c1: number, r2: number, c2: number): number {
  return P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1];
}

const grid = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
];
const P = build2D(grid);
console.log(JSON.stringify(P[3]));
console.log(rectSum(P, 1, 1, 2, 2));
console.log(rectSum(P, 0, 0, 2, 3));
console.log(rectSum(P, 1, 2, 1, 2));
```

```text
[0,15,33,54,78]
34
78
7
```

`rectSum(P, 1, 1, 2, 2)` - markaziy `[[6, 7], [10, 11]]` to'rtburchak: 6 + 7 + 10 + 11 = 34. Butun jadval 78, bitta katak (`1, 2` indeksida) 7.

### Difference array: teskari amal

Endi teskari masala. Massivga `q` ta yangilanish keladi: "l dan r gacha hammasiga v qo'sh". Hamma yangilanish tugagach natijani bilish kerak (so'rovlar oralig'ida emas). Sodda yechim har yangilanishda `r - l + 1` ta elementni yuradi: O(n * q).

**Difference array** `d` - qo'shni elementlar farqi: `d[0] = a[0]`, `d[i] = a[i] - a[i - 1]`. Uning prefix sum'i `a` ni qaytaradi. Shu xususiyat bilan "oraliqqa v qo'shish" ikki nuqtadagi o'zgarish bo'ladi: `d[l] += v` (l dan boshlab hamma qiymat v ga oshdi) va `d[r + 1] -= v` (r dan keyin yana o'z holiga qaytdi). Barcha yangilanishlar O(1) dan, oxirida bitta prefix sum O(n).

Trace: `n = 8`, nol massiv, yangilanishlar `[1, 4, 5]`, `[3, 6, 2]`, `[0, 0, 1]`.

| Yangilanish | d (indekslar 0..8) |
| --- | --- |
| boshlang'ich | 0 0 0 0 0 0 0 0 0 |
| [1, 4, 5] | 0 5 0 0 0 -5 0 0 0 |
| [3, 6, 2] | 0 5 0 2 0 -5 0 -2 0 |
| [0, 0, 1] | 1 4 0 2 0 -5 0 -2 0 |

Oxirgi yangilanishda `d[0] += 1` va `d[1] -= 1` (1 ta element: l = r = 0). Prefix sum: 1, 5, 5, 7, 7, 2, 2, 0; to'qqizinchi katak (`d[8]`) natijaga kirmaydi. Tekshirish: indeks 1..4 ga 5, indeks 3..6 ga 2, indeks 0 ga 1 qo'shilgan: natija `[1, 5, 5, 7, 7, 2, 2, 0]`.

```ts run
function applyRangeAdds(n: number, updates: number[][]): { diff: number[]; result: number[] } {
  const diff = new Array<number>(n + 1).fill(0);
  for (const [l, r, v] of updates) {
    diff[l] += v;
    diff[r + 1] -= v;
  }
  const result: number[] = [];
  let running = 0;
  for (let i = 0; i < n; i++) {
    running += diff[i];
    result.push(running);
  }
  return { diff, result };
}

const out = applyRangeAdds(8, [
  [1, 4, 5],
  [3, 6, 2],
  [0, 0, 1],
]);
console.log(JSON.stringify(out.diff));
console.log(JSON.stringify(out.result));
```

```text
[1,4,0,2,0,-5,0,-2,0]
[1,5,5,7,7,2,2,0]
```

## Chuqurroq: chegaralar, to'lib ketish, variantlar

### Indekslar va sentinel

Eng ko'p xato: indeks siljishi. `P` uzunligi n + 1, `P[i]` - dastlabki i ta element. Formula `P[r + 1] - P[l]` ikkala uch kiritilgan oraliq uchun; yarim ochiq `[l, r)` uchun `P[r] - P[l]`. Difference array uzunligi ham n + 1, chunki `r = n - 1` da `d[n]` ga yoziladi. Intervyuda ikkala shaklni bir tekis tanlab, indeks bilan bir marta kichik misolda tekshiring.

### Statik massiv sharti

Prefix sum massiv **o'zgarmasa** yaxshi. `a[i]` o'zgarsa `P[i + 1..n]` ning hammasi o'zgaradi: O(n). Cp-algorithms ham segment tree maqolasida shuni ta'kidlaydi: tayyor prefix sum yig'indini O(1) da beradi, lekin elementni yangilash O(n) o'zgarish talab qiladi. Yangilanish va so'rov aralash kelsa, Fenwick tree (51-dars) yoki segment tree (50-dars): ikkala amal O(log n). Difference array ham shunday cheklangan: bu "hamma yangilanish avval, so'ng bitta o'qish" (offline) texnika. Har yangilanishdan keyin qiymat o'qilsa, prefix sum'ni qayta hisoblash O(n).

### Prefix va difference o'zaro teskari

Prefix sum `a` dan `P` ni quradi, difference array `d` esa prefix yig'indi orqali `a` ni qaytaradi. Matematik ma'noda bu "integral" va "hosila" juftligi. Shu bilan 2D'ga ham ko'chiriladi (to'rtburchakka qo'shish 4 ta burchak yangilanishi), ammo bu darsda 1D bilan chegaralanamiz.

### To'lib ketish

JavaScript `Number` 2^53 - 1 gacha butun sonni aniq saqlaydi. 100 000 ta 10^9 qiymatning yig'indisi 10^14: sig'adi. Lekin 10^6 element, har biri 10^12 bo'lsa, 10^18 > 2^53 va xato ketadi; bunda BigInt (37-dars) yoki mod arifmetikasi (82-dars). Difference array'da oraliq qiymatlar ham shu chegarada qolishi kerak.

### Mod bo'yicha prefix va "k ga bo'linadigan qism"

Prefix sum'ni mod k bo'yicha olsak, ikki prefix bir xil qoldiq bersa, ular orasidagi qism yig'indisi k ga bo'linadi. Bu "k ga bo'linadigan qismlar" masalalarining asosi. Manfiy qoldiqlar uchun JavaScript'da `%` manfiy natija berishi mumkin: `((x % k) + k) % k` bilan normallashtiring.

## Misol: yangilanishlar oqimi

Yuqoridagi `applyRangeAdds` mashqning asosi. Mashqda faqat natijaviy massivni qaytaramiz, `diff` ni chiqarish shart emas. Katta kirishda (n = q = 10^5) sodda yechim 10^10 ga yaqin amal qiladi, difference array esa 2 * 10^5 ga yaqin.

### Mashq: oraliqqa qo'shish yangilanishlari

`applyUpdates(n, updates)` ni yozing: nol massivga `[l, r, v]` yangilanishlarini qo'llab natijani qaytarsin.

```ts run
function applyUpdates(n: number, updates: number[][]): number[] {
  // Hozir yangilanishlarni hisobga olmaydi
  return new Array<number>(n).fill(0);
}

console.log(JSON.stringify(applyUpdates(5, [[1, 3, 2]])));
```

```ts test
check("bitta oraliq", () => JSON.stringify(applyUpdates(5, [[1, 3, 2]])) === "[0,2,2,2,0]");
check("ustma-ust tushgan oraliqlar", () => JSON.stringify(applyUpdates(4, [[0, 3, 1], [1, 2, 5]])) === "[1,6,6,1]");
check("yangilanishlar yo'q", () => JSON.stringify(applyUpdates(3, [])) === "[0,0,0]");
check("oxirgi katakni qamrab oladi (r = n - 1)", () => JSON.stringify(applyUpdates(3, [[2, 2, 7]])) === "[0,0,7]");
check("manfiy qiymat", () => JSON.stringify(applyUpdates(4, [[0, 2, 5], [1, 3, -2]])) === "[5,3,3,-2]");
check("bitta elementli massiv", () => JSON.stringify(applyUpdates(1, [[0, 0, 4], [0, 0, 6]])) === "[10]");
check("n = q = 100000: hamma oraliq butun massiv", () => {
  const n = 100000;
  const updates: number[][] = [];
  for (let i = 0; i < n; i++) updates.push([0, n - 1, 1]);
  const res = applyUpdates(n, updates);
  return res[0] === n && res[n - 1] === n && res[n >> 1] === n;
});
check("n = q = 100000: har xil oraliqlar, yig'indi tekshiruvi", () => {
  const n = 100000;
  const updates: number[][] = [];
  let expectedSum = 0;
  for (let i = 0; i < n; i++) {
    const l = i;
    const r = Math.min(n - 1, i + 99);
    updates.push([l, r, 2]);
    expectedSum += 2 * (r - l + 1);
  }
  const res = applyUpdates(n, updates);
  let sum = 0;
  for (const x of res) sum += x;
  return sum === expectedSum && res[0] === 2 && res[99] === 200;
});
```

## Qachon qo'llamaslik kerak

- **Massiv tez-tez o'zgarsa.** Har yangilanish prefix massivini buzadi. Fenwick yoki segment tree (50-51 darslar).
- **Maksimum, minimum, GCD kabi teskarisi yo'q amallar.** Prefix sum faqat ayirish mumkin bo'lgan amallar uchun (yig'indi, XOR). Maksimum uchun sparse table yoki segment tree.
- **Bir marta so'rov.** So'rov bitta bo'lsa, prefix qurish (O(n)) to'g'ridan-to'g'ri yig'ishdan (O(n)) yaxshi emas. Ustunlik so'rovlar ko'p bo'lganda.
- **Xotira juda tor.** Prefix ham n ta qo'shimcha son. O(1) xotira kerak bo'lsa, oyna (11-dars) yoki joyida hisob.
- **Difference array va oraliq o'qishlar aralash.** Har yangilanishdan keyin ko'rinadigan qiymat kerak bo'lsa, difference array har o'qishda O(n). Bu holda Fenwick.

## Intervyuda

Tanib olish belgilari: "ko'p marta oraliq yig'indisi", "yig'indisi k ga teng bo'lgan qismlar soni", "oraliqqa qo'shish", "ko'p yangilanishdan keyingi massiv", "matritsada to'rtburchak yig'indisi". Tech Interview Handbook prefix sum yoki hash bilan oldindan hisoblashni (precomputation) bo'lakli yig'indi masalalari uchun tavsiya qiladi.

Klassik masalalar: "Range Sum Query - Immutable", "Subarray Sum Equals K", "Product of Array Except Self" (prefix va suffix ko'paytma), "Range Sum Query 2D", "Corporate Flight Bookings" (difference array), "Continuous Subarray Sum" (mod prefix), "Car Pooling" (difference array).

Ko'p xatolar: `P` uzunligini n qilib `P[-1]` bilan ishlash; `Map` ga boshida `{0: 1}` ni qo'ymaslik; difference arrayni `n` uzunlikda yaratib `r + 1 = n` da chegaradan chiqish; 2D'da burchak qo'shiluvchini unutish; manfiy sonlarda oynani qo'llash. Eng yaxshi javob: formulani ayting, kichik massivda (4-5 element) tekshirib ko'rsating.

## Xulosa

- Prefix sum `P[0] = 0`, `P[i + 1] = P[i] + a[i]`: oraliq yig'indisi `P[r + 1] - P[l]` bitta ayirish. Qurish O(n), so'rov O(1), xotira O(n).
- Prefix + Map aniq yig'indili qismlarni O(n) da sanaydi va manfiy sonlarda ham ishlaydi; Map boshida `{0: 1}` bo'lishi shart.
- 2D prefix sum inclusion-exclusion bilan to'rtburchak yig'indisini O(1) da beradi: burchak to'rtburchak ikki marta ayrilgani uchun bir marta qo'shiladi.
- Difference array teskari amal: oraliqqa qo'shish ikki katakni o'zgartirishga aylanadi (`d[l] += v`, `d[r + 1] -= v`), oxirida bitta prefix sum. n = q = 10^5 da O(n + q).
- Ikkala texnika statik (yoki offline) vaziyatda ishlaydi: yangilanish va so'rov aralash bo'lsa Fenwick yoki segment tree.
- Indeks siljishi va to'lib ketishni (2^53 - 1) tekshiring; ayirib bo'lmaydigan amallar (maksimum) uchun prefix mos emas.
