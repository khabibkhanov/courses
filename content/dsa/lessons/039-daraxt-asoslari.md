---
n: 39
slug: daraxt-asoslari
title: "Daraxtlar: atamalar va kodda ifodalash"
summary: "Ildizli daraxt va binary tree atamalari (ildiz, barg, chuqurlik, balandlik, qism daraxt), tugunlar va qirralar soni, perfect va complete daraxtning o'lchamlari, daraxtni kodda ifodalashning to'rt usuli: tugun obyektlari, parent massivi, bolalar ro'yxati va heap ko'rinishidagi massiv. Parent massividan chuqurlik, balandlik va qism daraxt o'lchamlarini O(n) da hisoblash."
duration: 50
sources:
  - id: clrs
    note: "Elementary Data Structures bobidagi ildizli daraxtlarni ifodalash bo'limi (binary tree uchun left/right/parent maydonlari, ko'p bolali daraxt uchun left-child right-sibling) va ilovadagi daraxt atamalari"
  - id: sedgewick
    note: "3.2 bo'limi (Binary Search Trees): binary tree ta'rifi, tugunni obyekt sifatida ifodalash, qism daraxt o'lchami"
  - id: skiena
    note: "Ma'lumotlar tuzilmalari bobidagi daraxt va binary search tree bo'limlari: daraxtni ko'rsatkichlar bilan saqlash va balandlikning ahamiyati"
quiz:
  - q: "Daraxtda 1000 ta tugun bor. Qirralar soni nechta?"
    options:
      - "1000: har bir tugun o'ziga tegishli bitta qirraga ega"
      - "999: ildizdan boshqa har tugunda otaga bitta qirra"
      - "Daraxt shakliga bog'liq, aniq sonni aytib bo'lmaydi"
      - "1001: ildizga kiruvchi qo'shimcha qirra ham sanaladi"
    answer: 1
    explain: "Ildizdan boshqa har bir tugun o'zining otasi bilan aynan bitta qirra hosil qiladi, ildizning otasi yo'q. Shuning uchun n tugunli daraxtda n - 1 qirra bor, shakldan qat'i nazar. Qirralar soni n bo'lsa, graf sikl hosil qilgan bo'lardi."
  - q: "Perfect binary tree balandligi h (ildiz balandligi 0 emas, ildizdan eng chuqur bargigacha qirralar soni h). Tugunlar soni qancha?"
    options:
      - "2^h"
      - "2h + 1"
      - "h^2"
      - "2^(h+1) - 1"
    answer: 3
    explain: "Sath d da 2^d tugun bor (d = 0..h), yig'indi 1 + 2 + 4 + ... + 2^h = 2^(h+1) - 1. Masalan h = 3 da 15 tugun. 2^h faqat oxirgi sathdagi barglar soni. Teskarisi ham muhim: n tugunli daraxt balandligi kamida floor(log2 n)."
  - q: "10 ta tugunli o'ng tomonga cho'zilgan zanjir (har tugunda faqat o'ng bola) heap ko'rinishidagi massivda (bola indekslari 2i + 1 va 2i + 2) saqlandi. Massiv uzunligi kamida qancha bo'lishi kerak?"
    options:
      - "10: massivda har bir tugun uchun bitta katak yetarli"
      - "20: har tugunning chap bolasi uchun ham joy kerak"
      - "1023: eng oxirgi tugunning indeksi 2^10 - 2 bo'ladi"
      - "100: kerakli joy tugunlar soni kvadratiga teng"
    answer: 2
    explain: "Ildiz indeksi 0, uning o'ng bolasi 2 * 0 + 2 = 2, keyingisi 6, 14, 30, ... Har qadamda indeks 2i + 2 bo'ladi: k-tugun indeksi 2^(k+1) - 2. 10-tugun (k = 9) indeksi 1022, demak uzunlik 1023. Massiv ko'rinishi faqat complete daraxt uchun zich, cho'zilgan daraxt uchun eksponensial joy isrof qiladi."
  - q: "Ota indeksi massivi parent[i] berilgan. Har bir tugun uchun 'bolalarini top' so'rovi n marta beriladi. parent massivini har safar boshidan ko'rib chiqsak murakkablik qancha, va uni qanday kamaytiramiz?"
    options:
      - "O(n^2); children ro'yxatini bir marta O(n) da quramiz"
      - "O(n log n); parent massivini saralab, binary search qilamiz"
      - "O(n); har so'rov parent massividan O(1) da javob oladi"
      - "O(n^2); parent massivi bilan buni kamaytirishning iloji yo'q"
    answer: 0
    explain: "Har bir so'rov parent massivini to'liq ko'radi: n * n qadam. Bir o'tishda children[parent[i]].push(i) bilan ro'yxatlarni qursak, keyingi so'rovlar jami n - 1 ta bola ni ko'radi. Darsdagi o'lchovda n = 4000 uchun 16 000 000 qadam o'rniga 8000 qadam chiqdi."
  - q: "Quyidagilardan qaysi biri 'balandlik' va 'chuqurlik' ta'riflarini to'g'ri ajratadi?"
    options:
      - "Chuqurlik tugundan eng uzoq bargigacha, balandlik ildizdan shu tugungacha bo'lgan yo'l"
      - "Ikkalasi bir xil kattalik: ikkalasi ham tugun turgan sathning raqamini bildiradi"
      - "Chuqurlik ildizdan tugungacha, balandlik tugundan uzoq bargigacha qirralar soni"
      - "Chuqurlik tugunning bolalari soni, balandlik qism daraxtidagi tugunlar soni"
    answer: 2
    explain: "Chuqurlik yuqoridan pastga o'lchanadi (ildizda 0), balandlik pastdan yuqoriga (bargda 0). Daraxtning balandligi ildiz balandligiga, ya'ni eng katta chuqurlikka teng. Bolalar soni daraja (degree) deyiladi."
  - q: "n tugunli binary tree balandligi h uchun qaysi chegara to'g'ri?"
    options:
      - "h = log2 n: binary daraxtda har sath to'ladi"
      - "floor(log2 n) <= h <= n - 1: zich va zanjir"
      - "h = n / 2: o'rtacha har ikki tugunga bir sath"
      - "1 <= h <= 2^n: balandlik eksponensial o'sadi"
    answer: 1
    explain: "Balandligi h bo'lgan binary tree'da ko'pi bilan 2^(h+1) - 1 tugun bor, demak n <= 2^(h+1) - 1 va h >= log2(n + 1) - 1, bu butun songa yaxlitlaganda kamida floor(log2 n). Zanjirda h = n - 1. Daraxt algoritmlarining tezligi ko'pincha h ga bog'liq, shuning uchun balandlikni nazorat qilish keyingi darslarning markaziy mavzusi."
task:
  title: "Parent massividan daraxt balandligi"
  prompt: |
    Ildizli daraxt `parent` massivi bilan berilgan: `parent[i]` - i-tugunning otasi, ildizning otasi `-1`. Tugunlar `0..n-1` raqamlangan, ildiz istalgan raqamda bo'lishi mumkin va ota raqami bola raqamidan kichik bo'lishi shart emas.

    `treeHeight(parent)` funksiyasini yozing: daraxt balandligini (ildizdan eng chuqur tugungacha qirralar soni) qaytarsin. Bo'sh daraxt (`parent = []`) uchun `-1`, bitta tugun uchun `0`.

    Cheklovlar: 0 <= n <= 100000, kirish to'g'ri daraxt (bitta ildiz, sikl yo'q). Ish vaqti O(n) bo'lishi kerak; rekursiya chuqurligi 100000 gacha bo'lishi mumkin, shuning uchun iterativ yozing.

    Misollar:
    - `treeHeight([-1, 0, 0, 1])` -> `2`
    - `treeHeight([2, 2, -1, 0])` -> `2` (ildiz 2)
    - `treeHeight([])` -> `-1`
  lang: ts
  starter: |
    function treeHeight(parent: number[]): number {
      // Hozir faqat zanjir uchun to'g'ri: n - 1
      return parent.length - 1;
    }

    console.log(treeHeight([-1, 0, 0, 1]));
  solution: |
    function treeHeight(parent: number[]): number {
      const n = parent.length;
      if (n === 0) return -1;
      const children: number[][] = Array.from({ length: n }, () => []);
      let root = -1;
      for (let i = 0; i < n; i++) {
        if (parent[i] === -1) root = i;
        else children[parent[i]].push(i);
      }
      let level = [root];
      let height = -1;
      while (level.length > 0) {
        height++;
        const next: number[] = [];
        for (const u of level) {
          for (const v of children[u]) next.push(v);
        }
        level = next;
      }
      return height;
    }

    console.log(treeHeight([-1, 0, 0, 1]));
  solutionNotes: |
    - G'oya: ota massividan bolalar ro'yxatlarini bir o'tishda quramiz (O(n)), ildizdan boshlab sathma-sath yuramiz; sathlar soni minus 1 balandlikka teng.
    - Murakkablik: vaqt O(n) (har tugun bir marta ro'yxatga tushadi va bir marta sathga kiradi), xotira O(n).
    - Nozik joylar: bo'sh massiv uchun -1; ildiz 0-indeksda bo'lishi shart emas; rekursiv chuqurlik hisobi 100000 uzunlikdagi zanjirda stack'ni to'ldiradi, shuning uchun sath bo'yicha iterativ o'tish ishlatildi.
    - Har tugundan ildizgacha yuqoriga yurish O(n * h) beradi: zanjirda O(n^2).
  checklist:
    - "Bo'sh massiv -1, bitta tugun 0 qaytaradi"
    - "Ildiz 0-indeksda bo'lmagan massivlarda ham to'g'ri ishlaydi"
    - "100000 uzunlikdagi zanjirda stack to'lmaydi"
    - "100000 bolali yulduzsimon daraxtda balandlik 1"
    - "Vaqt O(n): har tugundan yuqoriga yurmaydi"
---

## Muammo

Kompaniyada 100 000 xodim bor. Ma'lumotlar bazasidagi jadval oddiy: har bir qatorda `id` va `parent` (boshlig'ining id'si). Savollar: "Bu boshliqning bevosita xodimlari kimlar?", "Direktordan eng quyi xodimgacha nechta pog'ona bor?", "Bu bo'limda jami nechta odam ishlaydi?" Jadvalda javoblar yo'q, ularni har safar qatorlarni ko'rib topish kerak.

Eng sodda yo'l: "kimning boshlig'i X" savoli uchun butun ro'yxatni ko'rib chiqish. Bitta savol O(n), barcha boshliqlar uchun n ta savol O(n^2). n = 100 000 bo'lsa bu 10^10 qadam: bir necha soniyalar emas, daqiqalar. Quyida shu hisobni kichik n larda o'lchaymiz va ota-bola munosabatini bir marta "bolalar ro'yxati"ga aylantirgandagi farqni ko'ramiz.

```ts run
type Row = { id: number; parent: number };

function makeOrgChart(n: number): Row[] {
  // 0 - direktor, i-xodimning boshlig'i floor((i - 1) / 2)
  const rows: Row[] = [{ id: 0, parent: -1 }];
  for (let i = 1; i < n; i++) rows.push({ id: i, parent: Math.floor((i - 1) / 2) });
  return rows;
}

// Sodda: har bir boshliq uchun butun ro'yxatni ko'ramiz
function reportsNaive(rows: Row[]): { total: number; steps: number } {
  let steps = 0;
  let total = 0;
  for (const boss of rows) {
    for (const row of rows) {
      steps++;
      if (row.parent === boss.id) total++;
    }
  }
  return { total, steps };
}

// Bolalar ro'yxatini bir o'tishda quramiz, keyin hamma boshliqlar uchun o'qiymiz
function reportsLists(rows: Row[]): { total: number; steps: number } {
  let steps = 0;
  const children: number[][] = rows.map(() => []);
  for (const row of rows) {
    steps++;
    if (row.parent !== -1) children[row.parent].push(row.id);
  }
  let total = 0;
  for (const list of children) {
    steps++;
    total += list.length;
  }
  return { total, steps };
}

for (const n of [1000, 2000, 4000]) {
  const rows = makeOrgChart(n);
  console.log(`n=${n} naive=${JSON.stringify(reportsNaive(rows))} lists=${JSON.stringify(reportsLists(rows))}`);
}
```

```text
n=1000 naive={"total":999,"steps":1000000} lists={"total":999,"steps":2000}
n=2000 naive={"total":1999,"steps":4000000} lists={"total":1999,"steps":4000}
n=4000 naive={"total":3999,"steps":16000000} lists={"total":3999,"steps":8000}
```

Ikkala usul bir xil javob beradi (n - 1 ta ota-bola juftligi), lekin qadamlar soni n^2 ga qarshi 2n. n ikki baravar oshsa sodda usul to'rt baravar, ro'yxatli usul ikki baravar sekinlashadi. Muammoning ildizi: ota-bola munosabatini "tekis jadval" ko'rinishida saqlaymiz, ammo savollar daraxt shaklida. Daraxt tuzilmasining o'zini kodda to'g'ri ifodalash kerak. Buning uchun avval atamalarni kelishib olamiz.

## Asosiy g'oya

### Daraxt nima

Daraxt (tree) tugunlar (node) va ularni bog'lovchi qirralar (edge) dan iborat, sikl yo'q va hamma tugunlar bir-biri bilan bog'langan. Graflar tilida: bog'langan atsiklik graf (52-darsda graflarni boshlaymiz). Bu darsda ildizli daraxtni ko'ramiz: bitta tugun ildiz (root) deb tanlanadi, qolganlar ildizdan "pastga" joylashadi.

Ildizli daraxtdagi atamalar:

- **ota (parent)** va **bola (child)**: qirraning yuqori va pastki uchi. Ildizning otasi yo'q.
- **aka-uka (siblings)**: bir otaning bolalari.
- **barg (leaf)**: bolasi yo'q tugun. Bolasi bor tugun ichki tugun (internal node) deyiladi.
- **ajdod (ancestor)** va **avlod (descendant)**: otalar zanjiri bo'yicha yuqoriga yoki pastga erishiladigan tugunlar.
- **qism daraxt (subtree)**: tugun va uning barcha avlodlari. Har bir tugun o'z qism daraxtining ildizi.
- **daraja (degree)**: tugunning bolalari soni.
- **chuqurlik (depth)**: ildizdan tugungacha yo'ldagi qirralar soni. Ildizning chuqurligi 0. Bir xil chuqurlikdagi tugunlar bitta sath (level) ni tashkil qiladi.
- **balandlik (height)**: tugundan uning qism daraxtidagi eng uzoq bargigacha qirralar soni. Bargning balandligi 0. Daraxtning balandligi ildizning balandligi, ya'ni eng katta chuqurlik.

Chuqurlik yuqoridan pastga, balandlik pastdan yuqoriga o'lchanadi. Kitoblarda farq bor: ba'zilari balandlikni qirralar emas, tugunlar bilan sanaydi (bitta tugunli daraxt uchun 1) va bo'sh daraxtga 0 beradi. Biz qirralar bilan sanaymiz: bitta tugun 0, bo'sh daraxt -1. Intervyuda qaysi kelishuv ishlatilayotganini so'rab oling.

Quyidagi daraxt hamma atamalarni ko'rsatadi. Tugunlar 0..7 raqamlangan, ildiz 0.

```mermaid
graph TD
  N0["0"] --> N1["1"]
  N0 --> N2["2"]
  N1 --> N3["3"]
  N1 --> N4["4"]
  N2 --> N5["5"]
  N4 --> N6["6"]
  N4 --> N7["7"]
```

Bu yerda 3, 5, 6, 7 barglar; 1 va 2 aka-uka; 4 ning chuqurligi 2, balandligi 1; 1 ning qism daraxti {1, 3, 4, 6, 7} (5 ta tugun); daraxt balandligi 3 (yo'l 0-1-4-6).

### Tugunlar va qirralar soni

n tugunli daraxtda aynan n - 1 qirra bor. Sabab: ildizdan boshqa har bir tugunning bitta otasi bor, ya'ni bitta "yuqoriga" qirrasi. Har qirra aynan bitta bolaga tegishli, demak qirralar soni = bolalar soni = n - 1 (ildizdan tashqari barcha tugun). Bu hisob nega muhim? Daraxt bo'ylab to'liq aylanish tugunlar soniga proporsional ish qiladi: qirralar soni ham O(n), alohida hisoblash shart emas (40-dars).

### Binary tree va uning turlari

Binary tree - har bir tugunda ko'pi bilan ikkita bola bor, ular chap (left) va o'ng (right) deb ajratiladi. Chap va o'ng ajratilgani muhim: faqat chap bolasi bor daraxt bilan faqat o'ng bolasi bor daraxt turli daraxtlar. Maxsus shakllar:

- **full binary tree**: har bir tugunda 0 yoki 2 ta bola.
- **perfect binary tree**: hamma ichki tugunlarda 2 ta bola va hamma barglar bir sathda.
- **complete binary tree**: oxirgi sathdan boshqa hamma sath to'la, oxirgi sath chapdan o'ngga qatorlab to'lgan (heap shu shaklda, 47-dars).
- **degenerate (zanjir)**: har tugunda bittadan bola. Aslida bog'langan ro'yxat.

Perfect daraxtda sath d da 2^d ta tugun bor (d = 0, 1, ..., h). Yig'indi 1 + 2 + 4 + ... + 2^h = 2^(h+1) - 1. Demak balandligi h bo'lgan har qanday binary tree'da tugunlar soni n <= 2^(h+1) - 1, ya'ni h >= log2(n + 1) - 1. Zanjirda esa h = n - 1. Hamma binary tree uchun chegara: floor(log2 n) <= h <= n - 1. Bu keyingi darslarda tez-tez kerak bo'ladi: "daraxtda qidirish O(h)" degan gap h qiymatiga qarab O(log n) ham, O(n) ham bo'lishi mumkin.

## Daraxtni kodda ifodalash

Daraxtni saqlashning to'rt usuli bor, har birining joyi bor.

**1. Tugun obyektlari va ko'rsatkichlar.** Eng tabiiy ko'rinish: har bir tugun qiymat va bolalarga havolalarni saqlaydi. Binary tree uchun `left` va `right`, bo'sh bola `null`.

```ts
type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };
```

Intervyuda va kitoblarda deyarli doim shu ko'rinish ishlatiladi (CLRS va Sedgewick ham shunday). Yangi tugun qo'shish va qism daraxtni ko'chirish O(1), lekin otasiga chiqish uchun alohida `parent` maydoni kerak.

**2. Parent massivi.** `parent[i]` - i-tugunning otasi. Juda ixcham (n ta son), disjoint-set (57-dars) va ko'p grafli masalalarda uchraydi. Zaif tomoni: "bolalarni top" so'rovi n qadam, yuqorida ko'rganimizdek. Yuqoriga yurish arzon (ota bevosita berilgan), pastga yurish qimmat.

**3. Bolalar ro'yxati (adjacency list).** `children[i]` - i-tugunning bolalari massivi. Ko'p bolali (binary bo'lmagan) daraxt uchun standart, graf ko'rinishiga to'g'ri keladi. Parent massividan bir o'tishda quriladi.

**4. Heap ko'rinishidagi massiv.** Complete binary tree uchun: ildiz indeksi 0, i-tugunning chap bolasi 2i + 1, o'ng bolasi 2i + 2, otasi floor((i - 1) / 2). Ko'rsatkichlar yo'q, tugunlar ketma-ket joylashadi. Heap shu ko'rinishda saqlanadi (47-dars). Lekin shakli complete bo'lmagan daraxtda bo'sh joylar paydo bo'ladi: zanjir uchun k-tugun indeksi 2^(k+1) - 2 bo'lib, 10 ta tugunga 1023 uzunlikdagi massiv kerak.

Bundan tashqari ko'p bolali daraxtni binary tree ko'rinishiga keltirish mumkin: har tugunda "birinchi bola" va "keyingi aka/uka" havolasi (left-child right-sibling, CLRS bu ifodani ham beradi). Har tugunda bola soni kam bo'lsa va oldindan noma'lum bo'lsa qulay.

## Chuqurroq: hisoblash va nozik joylar

### Parent massividan o'lchamlarni topish

Sodda yondashuv: har bir tugundan ildizgacha yuqoriga yurish. Chuqurlik zanjirda i ga teng bo'lgani uchun jami 0 + 1 + ... + (n-1) = n(n-1)/2 qadam: O(n^2). Yaxshi yondashuv uch qadamli:

1. `children` ro'yxatlarini bir o'tishda quramiz (ildizni ham topamiz).
2. Ildizdan sathma-sath yuramiz (BFS, 40-darsda to'liq). Tugunlarni shu tartibda `order` massiviga yozamiz, `depth[child] = depth[parent] + 1`.
3. `order` ni teskari tartibda o'tamiz: bola otadan keyin turgani uchun teskari tartibda har bir tugun o'z bolalaridan keyin keladi. Shunda `size[parent] += size[child]` va `height[parent] = max(height[parent], height[child] + 1)` bevosita hisoblanadi.

Uchala qadam O(n). Teskari tartib trick'i rekursiyasiz "pastdan yuqoriga" hisoblash beradi: 100 000 uzunlikdagi zanjirda ham stack to'lmaydi.

Jadvalda yuqoridagi 8 tugunli daraxt uchun natija (parent = [-1, 0, 0, 1, 1, 2, 4, 4]):

| tugun | parent | chuqurlik | balandlik | qism daraxt o'lchami |
|---|---|---|---|---|
| 0 | -1 | 0 | 3 | 8 |
| 1 | 0 | 1 | 2 | 5 |
| 2 | 0 | 1 | 1 | 2 |
| 3 | 1 | 2 | 0 | 1 |
| 4 | 1 | 2 | 1 | 3 |
| 5 | 2 | 2 | 0 | 1 |
| 6 | 4 | 3 | 0 | 1 |
| 7 | 4 | 3 | 0 | 1 |

Tekshiruv: 4 ning bolalari 6 va 7, o'lchami 1 + 1 + 1 = 3. 1 ning bolalari 3 va 4: 1 + 1 + 3 = 5. Ildiz: 1 + 5 + 2 = 8.

### Nega chuqurlik va balandlik ikkalasi ham kerak

Chuqurlik "yuqoridan keladigan" ma'lumot: u otadan bolaga uzatiladi (`depth[child] = depth[parent] + 1`). Balandlik va o'lcham "pastdan keladigan" ma'lumot: ular bolalardan otaga yig'iladi. Daraxt masalalarining deyarli hammasi shu ikki yo'nalishdan biri yoki ikkalasi (41-dars). Qaysi biri kerakligini bilish yechimning yarmi.

### Heap ko'rinishining isrofi

Yuqorida zanjir 10 tugun uchun 1023 uyali massiv talab qilishini ko'rdik. Umuman h balandlikdagi daraxt uchun massiv uzunligi 2^(h+1) - 1 gacha o'sadi, tugunlar soni esa n. h = n - 1 bo'lsa eksponensial isrof. Shuning uchun heap faqat complete shaklni saqlaydi (47-dars), umumiy daraxt uchun esa tugun obyektlari ishlatiladi.

## Misol: parent massividan hamma xususiyatlar

Quyidagi dastur yuqoridagi jadvalni hisoblaydi va heap ko'rinishining isrofini ko'rsatadi.

```ts run
type Info = { depth: number[]; height: number[]; size: number[]; leaves: number };

function analyze(parent: number[]): Info {
  const n = parent.length;
  const children: number[][] = Array.from({ length: n }, () => []);
  let root = -1;
  for (let i = 0; i < n; i++) {
    if (parent[i] === -1) root = i;
    else children[parent[i]].push(i);
  }
  const depth = new Array<number>(n).fill(0);
  const order: number[] = [root];
  // order ham navbat, ham sathma-sath tartib
  for (let head = 0; head < order.length; head++) {
    const u = order[head];
    for (const v of children[u]) {
      depth[v] = depth[u] + 1;
      order.push(v);
    }
  }
  const height = new Array<number>(n).fill(0);
  const size = new Array<number>(n).fill(1);
  for (let k = n - 1; k > 0; k--) {
    const v = order[k];
    const p = parent[v];
    size[p] += size[v];
    height[p] = Math.max(height[p], height[v] + 1);
  }
  const leaves = children.filter((list) => list.length === 0).length;
  return { depth, height, size, leaves };
}

const parent = [-1, 0, 0, 1, 1, 2, 4, 4];
const info = analyze(parent);
console.log("depth ", info.depth.join(" "));
console.log("height", info.height.join(" "));
console.log("size  ", info.size.join(" "));
console.log("leaves", info.leaves);

// Heap ko'rinishi: zanjirning k-tugun indeksi 2^(k+1) - 2
let index = 0;
const indices: number[] = [];
for (let k = 0; k < 10; k++) {
  indices.push(index);
  index = 2 * index + 2;
}
console.log("zanjir indekslari", indices.join(" "));
console.log("kerakli massiv uzunligi", indices[9] + 1);

// Perfect daraxt: balandlik h bo'lsa 2^(h+1) - 1 tugun
for (const h of [0, 1, 2, 3, 10]) {
  console.log(`h=${h} nodes=${2 ** (h + 1) - 1} leaves=${2 ** h}`);
}
```

```text
depth  0 1 1 2 2 2 3 3
height 3 2 1 0 1 0 0 0
size   8 5 2 1 3 1 1 1
leaves 4
zanjir indekslari 0 2 6 14 30 62 126 254 510 1022
kerakli massiv uzunligi 1023
h=0 nodes=1 leaves=1
h=1 nodes=3 leaves=2
h=2 nodes=7 leaves=4
h=3 nodes=15 leaves=8
h=10 nodes=2047 leaves=1024
```

Dastur `order` massivini bir vaqtda navbat va "sathma-sath tartib" sifatida ishlatadi: `head` ko'rsatkichi navbat boshi. Birinchi qismda chuqurlik ildizdan pastga uzatiladi. Ikkinchi qismda `order` teskari yuriladi: har tugun otadan oldin qayta ishlanadi, shuning uchun `size[p]` va `height[p]` yig'ilgan qiymatlarni oladi. Natijalar jadval bilan mos: 4 ning balandligi 1, o'lchami 3; ildizniki 3 va 8.

### Mashq: parent massividan daraxt balandligi

`treeHeight(parent)` ni yozing. Starter hozir tugunlar sonidan bir kam qiymatni qaytaradi: bu faqat zanjirda to'g'ri.

```ts run
function treeHeight(parent: number[]): number {
  // Hozir faqat zanjir uchun to'g'ri: n - 1
  return parent.length - 1;
}

console.log(treeHeight([-1, 0, 0, 1]));
```

```ts test
function chain(n: number): number[] {
  const parent: number[] = [-1];
  for (let i = 1; i < n; i++) parent.push(i - 1);
  return parent;
}
check("bo'sh daraxt balandligi -1", () => treeHeight([]) === -1);
check("bitta tugun balandligi 0", () => treeHeight([-1]) === 0);
check("[-1, 0, 0, 1] balandligi 2", () => treeHeight([-1, 0, 0, 1]) === 2);
check("ildiz 2-indeksda: [2, 2, -1, 0]", () => treeHeight([2, 2, -1, 0]) === 2);
check("darslikdagi 8 tugunli daraxt: 3", () => treeHeight([-1, 0, 0, 1, 1, 2, 4, 4]) === 3);
check("yulduz: 100000 ta bola, balandlik 1", () => {
  const parent = [-1];
  for (let i = 1; i < 100000; i++) parent.push(0);
  return treeHeight(parent) === 1;
});
check("zanjir 100000: balandlik 99999", () => treeHeight(chain(100000)) === 99999);
check("teskari raqamlangan zanjir: ota raqami katta", () => {
  const n = 50000;
  const parent: number[] = [];
  for (let i = 0; i < n; i++) parent.push(i === n - 1 ? -1 : i + 1);
  return treeHeight(parent) === n - 1;
});
```

Eslatma: yechim starter'dan farqli o'laroq daraxt shaklini hisobga olishi kerak. Zanjirda balandlik n - 1, yulduzda esa 1: tugunlar soni bir xil, balandlik har xil.

## Qachon qo'llamaslik kerak

Daraxt har joyda ham to'g'ri tuzilma emas.

- **Ma'lumot ierarxik bo'lmasa.** Elementlar orasida faqat "bor yoki yo'q" yoki raqam bo'yicha qidiruv kerak bo'lsa, `Map` yoki `Set` oddiyroq va ko'pincha tezroq (14-dars). Daraxt tartib yoki ierarxiya kerak bo'lganda kerak.
- **Bir nechta ota bo'lishi mumkin bo'lsa.** Fayl tizimidagi "hard link", paketlar bog'liqligi, ijtimoiy tarmoq: bular daraxt emas, graf (52-dars). Daraxtga majburlash ma'lumotni yo'qotadi yoki takrorlaydi.
- **Massiv ko'rinishi uchun shakl noma'lum bo'lsa.** Heap ko'rinishidagi massiv faqat complete daraxt uchun yaxshi. Odatiy binary tree uchun tugun obyektlari yoki bolalar ro'yxati.
- **Ko'rsatkichli daraxt va cache.** Tugunlar xotirada tarqoq joylashadi, har bir qadam yangi xotira manziliga o'tishni talab qiladi. Kichik n da massivdagi ketma-ket qidiruv ko'rsatkichli daraxtdan tezroq bo'lishi mumkin (6-dars). Haqiqiy tezlikni o'lchang.
- **Chuqur daraxtda rekursiya.** Balandligi 100 000 ga yetishi mumkin bo'lgan daraxtda rekursiv funksiya stack'ni to'ldiradi (32-dars). Bunday holatda iterativ o'tish yoki sathma-sath yechim kerak.

## Intervyuda

Daraxt masalalarida birinchi qadam: kirish qanday berilgan. Ko'pincha `TreeNode` obyekti (`val`, `left`, `right`), ba'zan parent massivi yoki qirralar ro'yxati. Tech Interview Handbook ham intervyuda asosan binary tree va binary search tree so'ralishini aytadi va bo'sh daraxt, bitta tugun, ikki tugun hamda juda cho'zilgan daraxtni chekka holatlar sifatida sanaydi.

Aniqlashtiriladigan savollar: balandlik qirralar bilanmi yoki tugunlar bilanmi; daraxtda takroriy qiymat bormi; daraxt balanslanganmi (balandlik log n mi); kirishda ildiz berilganmi. Ko'p qilinadigan xatolar: bo'sh daraxtni (`null`) tekshirmaslik; balandlik bilan chuqurlikni aralashtirish; zanjir ko'rinishidagi kirishda rekursiya chuqurligini hisobga olmaslik; n - 1 qirra qoidasini bilmay graf masalalarida adashish.

Bu mavzudagi klassik masalalar: "Maximum Depth of Binary Tree", "N-ary Tree Level Order Traversal", "Count Complete Tree Nodes", "Find Root of N-Ary Tree" (barcha tugunlarning yig'indisi va bolalar yig'indisi ayirmasi bo'yicha). Hammasida asosiy qadam atamalarni aniq ishlatish va to'g'ri ifodalashni tanlash.

## Xulosa

- Ildizli daraxt: ildiz, ota-bola, barg, qism daraxt. n tugunli daraxtda aynan n - 1 qirra bor, chunki ildizdan boshqa hamma tugunning bitta ota qirrasi bor.
- Chuqurlik ildizdan pastga o'lchanadi (ildiz 0), balandlik tugundan pastga eng uzoq bargigacha (barg 0). Chuqurlik yuqoridan beriladi, balandlik va o'lcham pastdan yig'iladi.
- Binary tree'da n tugun uchun floor(log2 n) <= h <= n - 1: perfect daraxtda balandlik logarifmik, zanjirda chiziqli. Keyingi algoritmlar tezligi shu h ga bog'liq.
- To'rt ifoda: tugun obyektlari (umumiy holat), parent massivi (ixcham, yuqoriga yurish arzon), bolalar ro'yxati (pastga yurish arzon), heap ko'rinishidagi massiv (faqat complete daraxt).
- Parent massividan chuqurlik, balandlik va o'lchamlarni O(n) da topamiz: children qurish, sathma-sath tartib, teskari tartibda yig'ish. Har tugundan ildizgacha yurish O(n^2) beradi.
- Ma'lumotda bir nechta ota bo'lsa yoki ierarxiya bo'lmasa, daraxt emas, graf yoki Map kerak.
