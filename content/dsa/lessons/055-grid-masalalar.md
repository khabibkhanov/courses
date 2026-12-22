---
n: 55
slug: grid-masalalar
title: "Grid masalalari: matritsa graf sifatida"
summary: "Katakli maydon (grid) implicit graf sifatida: katak = tugun, qo'shnilar yo'nalish massivi bilan, chegara tekshiruvi, (r, c) ni bitta raqamga aylantirish. Flood fill va orollarni sanash, labirintda BFS bilan eng qisqa yo'l, grid'da multi-source BFS, 8 yo'nalish, holat kengaytirish, rekursiv DFS ning chuqurlik muammosi."
duration: 55
sources:
  - id: cph
    note: "Graph traversal bobi: DFS va BFS; grid'ni graf sifatida ko'rish bu asosga tayanadi (har katak tugun, qo'shni katak qirra)"
  - id: tih
    note: "Matrix va Graph cheatsheet sahifalari: matritsa tugunlari 4 qo'shnili graf sifatida, chegara va visited tekshiruvi, 1D va 2D indekslar orasida o'tish, yo'nalishlar massivi shabloni"
  - id: cp-algo
    note: "Breadth-first search maqolasi: eng qisqa yo'l va uni tiklash g'oyasi; grid labirint masalalari shu g'oyaning qo'llanishi"
quiz:
  - q: "Grid 3 qator va 5 ustundan iborat. Katak (r, c) ning bitta raqamli id'si r * C + c (C = 5). id = 12 qaysi katakka mos?"
    options:
      - "(4, 2): qator 12 / 3 = 4, qatorlar soniga bo'linadi"
      - "(2, 4): qator 2, ustun 4, chunki 12 = 2 * 4 + 4"
      - "(2, 2): qator 12 / 5 = 2, ustun 12 % 5 = 2"
      - "(3, 2): qator 12 / 5 yuqoriga yaxlitlanadi"
    answer: 2
    explain: "r = Math.floor(id / C) = 2, c = id % C = 2. Bo'lish va qoldiq ustunlar soniga (C) nisbatan olinadi, qatorlar soniga emas. 4 qator 3 qatorli gridda umuman yo'q. (2, 4) ni tekshirsak: 2 * 5 + 4 = 14, 12 emas."
  - q: "1000 x 1000 gridda hamma katak 1 (yer). Rekursiv flood fill ishga tushirildi va RangeError berdi. Sabab nima?"
    options:
      - "Rekursiya chuqurligi 10^6 gacha yetib, call stack to'ladi"
      - "10^6 elementli visited massivi call stack'ga sig'may qoladi"
      - "Chegara tekshiruvi yo'q, indeks griddan chiqib RangeError beradi"
      - "Har katak qayta-qayta ko'riladi: vaqt O((R * C)^2), stack to'ladi"
    answer: 0
    explain: "Zich yer maydonida DFS bir katakdan keyingisiga chuqurlashib boradi, chaqiruvlar zanjiri minglab, yuz minglab uzunlikka yetadi. Muammo vaqt emas, chuqurlik (32-dars). Yechim: explicit stack yoki BFS navbati. Chegara tekshiruvi yo'q bo'lsa xato boshqacha (undefined bilan ishlash) bo'lardi."
  - q: "R x C gridda 4 yo'nalishli harakat. Grafning qirralari (yo'nalishsiz) soni qancha? 10 x 10 uchun hisoblang."
    options:
      - "400: har bir katakdan to'rttadan qirra chiqadi"
      - "360: chetdagi kataklarni ayirib, 4V - 2R - 2C"
      - "100: har bir katakka bittadan qirra to'g'ri keladi"
      - "180: R * (C - 1) gorizontal + C * (R - 1) vertikal"
    answer: 3
    explain: "Gorizontal qirralar: har qatorda C - 1 ta, qatorlar R ta: 10 * 9 = 90. Vertikal: har ustunda R - 1 ta, ustunlar C ta: 90. Jami 180. 400 qirrani ikki marta sanash va chetdagi kataklarning kam qo'shniga ega ekanini hisobga olmaslik natijasi. Muhimi: E 2V ga yaqin, ya'ni grid siyrak graf va BFS/DFS O(R * C)."
  - q: "Labirint 4 yo'nalishda BFS bilan yechilmoqda. Endi masala diagonal harakatga ham ruxsat beradi (har diagonal qadam ham 1 qadam). Nima o'zgaradi?"
    options:
      - "BFS yaramaydi: diagonal qadam uzunroq, shuning uchun Dijkstra kerak"
      - "Yo'nalishlar massivi 8 taga kengayadi, BFS algoritmining o'zi o'zgarmaydi"
      - "DFS ga o'tish kerak: 8 qo'shni bilan BFS tartibi buziladi"
      - "Grid'ni adjacency list'ga aylantirish shart: formula yetmaydi"
    answer: 1
    explain: "Agar har bir qadam (diagonal ham) bir xil narxga ega bo'lsa, masala vaznsiz graf masalasi, BFS to'g'ri. Faqat qo'shnilar soni 4 dan 8 ga oshadi. Diagonal qadam ikki baravar qimmat (yoki sqrt 2) deyilsa, vaznli graf bo'ladi va Dijkstra kerak. Adjacency list shart emas: qo'shnilar formuladan olinadi."
  - q: "Labirintda har bir katakni kesib o'tish narxi 1 yoki 5 (loy). Eng arzon yo'lni topish uchun nima to'g'ri?"
    options:
      - "Oddiy BFS: eng kam qadamli yo'l doim eng arzon bo'ladi"
      - "DFS: chuqurroq ketib, loy kataklarni aylanib o'tadi"
      - "Dijkstra: narxlar har xil, BFS faqat qadam sanaydi"
      - "Flood fill: yetib boriladigan kataklar narxni beradi"
    answer: 2
    explain: "BFS qadamlar sonini minimallashtiradi, narxni emas: 3 ta loyli katak (15) 8 ta oddiy katakdan (8) qimmat, lekin BFS qisqasini tanlaydi. Narxlar faqat 0 va 1 bo'lsa 0-1 BFS (61-dars), umumiy musbat narxlarda Dijkstra."
  - q: "Orollarni sanash funksiyasi grid'ni o'zi o'zgartiradi: ko'rilgan katakni '1' dan '0' ga aylantiradi (alohida visited massivi yo'q). Qaysi muammo bor?"
    options:
      - "Chaqiruvchining grid'i buziladi: ikkinchi chaqiruv natija sifatida 0 beradi"
      - "Algoritm sekinlashadi: yozish amallari sababli O((R * C)^2) bo'ladi"
      - "Birinchi natija ham noto'g'ri: bitta orol bir necha marta sanaladi"
      - "Muammo yo'q: massiv nusxa bo'lib uzatiladi, asli o'zgarmaydi"
    answer: 0
    explain: "Kirishni o'zgartirish yon ta'sir: funksiyani ikkinchi marta chaqirsak yoki grid boshqa joyda ishlatilsa, ma'lumot allaqachon buzilgan. Birinchi chaqiruv natijasi to'g'ri va tezlik o'zgarmaydi. Xavfsiz yo'l: alohida Uint8Array visited yoki gridning nusxasi."
  - q: "Gridda fire (yong'in) ko'p joyda bir vaqtda boshlanadi, har soniyada qo'shni kataklarga tarqaladi. Har katakka yong'in qachon yetishini hisoblashning eng yaxshi usuli?"
    options:
      - "Har yong'in manbasidan alohida BFS qilib, minimumni olish"
      - "Hamma manbalarni navbatga vaqt 0 bilan solib, bitta BFS"
      - "Rekursiv DFS"
      - "Har katakdan boshlab eng yaqin manbagacha DFS"
    answer: 1
    explain: "Multi-source BFS (53-dars): to'lqin hamma manbalardan bir vaqtda tarqaladi va har katakka eng yaqin manba to'lqini birinchi yetib keladi. Bitta o'tish, O(R * C). Har manbadan alohida BFS qilish ishni manbalar soniga ko'paytiradi."
task:
  title: "Eng katta orol maydoni"
  prompt: |
    Katakli xarita berilgan: `grid[r][c]` yo `1` (yer) yo `0` (suv). Orol - yuqori, past, chap va o'ng qo'shni (4 yo'nalish) bo'ylab bog'langan yer kataklari to'plami. Diagonal qo'shnilar bog'lamaydi.

    `largestIsland(grid)` eng katta orolning katak sonini qaytarsin. Yer bo'lmasa yoki grid bo'sh bo'lsa (`[]` yoki `[[]]`) `0`. Kirishni (grid ni) o'zgartirmang.

    Cheklovlar: qatorlar va ustunlar soni 1000 gacha (ya'ni 10^6 katak). Hamma katak yer bo'lishi mumkin, shuning uchun rekursiyasiz yozing.

    Misollar:
    - `[[1,1,0],[0,1,0],[0,0,1]]` -> `3` (o'ng pastdagi 1 diagonal, alohida orol)
    - `[[0,0],[0,0]]` -> `0`
    - `[[1,0,1],[1,0,1],[1,0,1]]` -> `3`
  lang: ts
  starter: |
    function largestIsland(grid: number[][]): number {
      const rows = grid.length;
      const cols = rows > 0 ? grid[0].length : 0;
      // Hozir bog'langanlik e'tiborga olinmaydi: hamma yer kataklari sanaladi
      let total = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c] === 1) total++;
        }
      }
      return total;
    }

    console.log(largestIsland([[1, 1, 0], [0, 1, 0], [0, 0, 1]]));
  solution: |
    function largestIsland(grid: number[][]): number {
      const rows = grid.length;
      const cols = rows > 0 ? grid[0].length : 0;
      const visited = new Uint8Array(rows * cols);
      const dr = [1, -1, 0, 0];
      const dc = [0, 0, 1, -1];
      let best = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c] !== 1 || visited[r * cols + c]) continue;
          // yangi orol: stack bilan flood fill
          let area = 0;
          const stack: number[] = [r * cols + c];
          visited[r * cols + c] = 1;
          while (stack.length > 0) {
            const id = stack.pop()!;
            area++;
            const cr = Math.floor(id / cols);
            const cc = id % cols;
            for (let k = 0; k < 4; k++) {
              const nr = cr + dr[k];
              const nc = cc + dc[k];
              if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
              const nid = nr * cols + nc;
              if (grid[nr][nc] === 1 && !visited[nid]) {
                visited[nid] = 1;
                stack.push(nid);
              }
            }
          }
          if (area > best) best = area;
        }
      }
      return best;
    }

    console.log(largestIsland([[1, 1, 0], [0, 1, 0], [0, 0, 1]]));
  solutionNotes: |
    - G'oya: har bir ko'rilmagan yer katagidan stack bilan flood fill, katta orol maydonini hisoblab, maksimumni olamiz. Qo'shnilar 4 yo'nalish massividan, chegara tekshiruvi bilan.
    - Kirish o'zgarmaydi: alohida `Uint8Array` visited, id = r * cols + c.
    - Rekursiyasiz: 10^6 katakli zich gridda rekursiya chuqurligi 10^6 gacha borardi (RangeError). Stack massivda saqlanadi.
    - Murakkablik: vaqt O(R * C), xotira O(R * C) (visited va stack).
    - Starter xatosi: u hamma yer kataklarini sanaydi, ya'ni bog'langanlikni hisobga olmaydi: bir nechta orol bo'lsa yig'indi chiqadi.
  checklist:
    - "Bir nechta orol bo'lsa eng kattasi qaytariladi, yig'indisi emas"
    - "Diagonal qo'shnilar bog'lamaydi"
    - "Bo'sh grid ([] va [[]]) va suvdan iborat grid uchun 0"
    - "Kirish grid o'zgartirilmaydi"
    - "1000 x 1000 zich gridda RangeError yo'q va tez ishlaydi"
---

## Muammo

Server xonasining sensor xaritasi `R x C` katakdan iborat: `1` - ishlamayotgan qurilma, `0` - normal. Yonma-yon (4 yo'nalish) joylashgan nosoz qurilmalar bitta "klaster". Savollar: nechta klaster bor? Eng kattasi qancha? Kirishdan chiqishgacha devorlarni aylanib o'tuvchi eng qisqa yo'l necha qadam?

Bu graf masalalari, lekin graf berilmagan: faqat jadval bor. Birinchi urinish: oldin hamma qo'shnilarni adjacency list'ga ko'chirish (52-dars). 1000 x 1000 gridda bu million tugun va qariyb to'rt million yozuv (aniq: 2 * 1000 * 999 qirra, har biri ikki marta yoziladi, ya'ni 3 996 000), faqat qo'shnilarni yozish uchun. Ikkinchi urinish: klasterni rekursiv DFS bilan aylanish. Zich maydonda zanjir uzun bo'ladi:

```ts run
function floodRecursive(grid: number[][], r: number, c: number, seen: boolean[][]): number {
  if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) return 0;
  if (grid[r][c] !== 1 || seen[r][c]) return 0;
  seen[r][c] = true;
  return (
    1 +
    floodRecursive(grid, r + 1, c, seen) +
    floodRecursive(grid, r - 1, c, seen) +
    floodRecursive(grid, r, c + 1, seen) +
    floodRecursive(grid, r, c - 1, seen)
  );
}

for (const side of [20, 1000]) {
  const grid: number[][] = Array.from({ length: side }, () => new Array(side).fill(1));
  const seen: boolean[][] = Array.from({ length: side }, () => new Array(side).fill(false));
  try {
    console.log(side + "x" + side, "->", floodRecursive(grid, 0, 0, seen));
  } catch (e) {
    console.log(side + "x" + side, "-> RangeError");
  }
}
```

```text
20x20 -> 400
1000x1000 -> RangeError
```

Kichik gridda hammasi yaxshi, 1000 x 1000 da call stack to'ladi. Yechim ikki qismdan iborat: grafni oldindan qurmay, qo'shnilarni formuladan olish; rekursiya o'rniga stack yoki navbat ishlatish.

## Asosiy g'oya

### Grid - implicit graf

Katak (r, c) tugun, 4 yo'nalishdagi qo'shni katak - qirra. Tugunlar soni V = R * C. Yo'nalishsiz qirralar: gorizontal R * (C - 1), vertikal C * (R - 1), jami E ~ 2V. Graf siyrak, shuning uchun BFS va DFS O(V + E) = O(R * C) da ishlaydi (53- va 54-darslar).

Graf **implicit** (yashirin): adjacency list saqlanmaydi, qo'shnilar kerak bo'lganda hisoblanadi. Buning uchun yo'nalishlar massivi:

```ts
const dr = [1, -1, 0, 0]; // pastga, yuqoriga, o'ngga, chapga: qator o'zgarishi
const dc = [0, 0, 1, -1]; // ustun o'zgarishi
// 8 yo'nalish uchun diagonallar qo'shiladi: (1, 1), (1, -1), (-1, 1), (-1, -1)
```

`k` bo'yicha sikl hamma qo'shnilarni beradi: `nr = r + dr[k]`, `nc = c + dc[k]`. Har qo'shni uchun avval **chegara** tekshiriladi (`0 <= nr < R`, `0 <= nc < C`), keyin katak mazmuni (yer yoki devor) va visited.

(r, c) juftligini bitta raqamga aylantirish: `id = r * C + c`, teskarisi `r = Math.floor(id / C)`, `c = id % C`. Shunda visited `Uint8Array(R * C)` bo'ladi, navbat va stack'da faqat sonlar turadi. Diqqat: ko'paytiruvchi ustunlar soni C, qatorlar soni R emas: kvadrat bo'lmagan gridda bu xato yashirinib yuradi.

### Klasterlarni sanash (flood fill)

Flood fill: bitta yer katagidan boshlab unga bog'langan hamma katakni belgilash. Orollar sonini topish uchun: hamma kataklarni aylanamiz, ko'rilmagan yer katagiga duch kelsak, hisoblagichni oshiramiz va undan flood fill qilamiz. Bu bog'langan komponentlarni sanashning (54-dars) o'zi.

```ts run
function countIslands(grid: number[][]): { count: number; largest: number } {
  const rows = grid.length;
  const cols = rows > 0 ? grid[0].length : 0;
  const visited = new Uint8Array(rows * cols);
  const dr = [1, -1, 0, 0];
  const dc = [0, 0, 1, -1];
  let count = 0;
  let largest = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== 1 || visited[r * cols + c]) continue;
      count++;
      let area = 0;
      const stack = [r * cols + c];
      visited[r * cols + c] = 1;
      while (stack.length > 0) {
        const id = stack.pop()!;
        area++;
        const cr = Math.floor(id / cols);
        const cc = id % cols;
        for (let k = 0; k < 4; k++) {
          const nr = cr + dr[k];
          const nc = cc + dc[k];
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          if (grid[nr][nc] === 1 && !visited[nr * cols + nc]) {
            visited[nr * cols + nc] = 1;
            stack.push(nr * cols + nc);
          }
        }
      }
      largest = Math.max(largest, area);
    }
  }
  return { count, largest };
}

const map = [
  [1, 1, 0, 0, 1],
  [1, 0, 0, 1, 1],
  [0, 0, 1, 0, 0],
  [1, 0, 1, 0, 1],
];
console.log(JSON.stringify(countIslands(map)));
console.log(JSON.stringify(countIslands([])), JSON.stringify(countIslands([[0]])));
```

```text
{"count":5,"largest":3}
{"count":0,"largest":0} {"count":0,"largest":0}
```

Qo'lda tekshiramiz: yuqori chapda {(0,0), (0,1), (1,0)} - 3 katak. O'ng yuqorida {(0,4), (1,3), (1,4)} - 3 katak ((0,4) va (1,4) vertikal, (1,3) va (1,4) gorizontal bog'langan). O'rtada {(2,2), (3,2)} - 2. Pastda chapda (3,0) va pastda o'ngda (3,4) alohida bittadan. Jami 5 ta orol, eng kattasi 3.

Visited belgisi stack'ga **qo'shish paytida** qo'yilgan: bir katak stack'ga ikki marta tushmaydi (53-darsdagi qoida).

### Labirintda eng qisqa yo'l

Labirint: `0` - yo'l, `1` - devor. Kirishdan chiqishgacha eng kam qadam: vaznsiz grafda eng qisqa yo'l, ya'ni BFS. Implicit graf, shuning uchun BFS shu yerning o'zida yoziladi: navbatda katak id'lari, `dist` massivi `-1` bilan boshlanadi. Multi-source variantda hamma manbalar boshida navbatga masofa 0 bilan tushadi.

```ts run
function bfsGrid(grid: number[][], sources: [number, number][]): number[][] {
  const rows = grid.length;
  const cols = grid[0].length;
  const dist: number[][] = Array.from({ length: rows }, () => new Array(cols).fill(-1));
  const queue: number[] = [];
  for (const [r, c] of sources) {
    dist[r][c] = 0;
    queue.push(r * cols + c);
  }
  const dr = [1, -1, 0, 0];
  const dc = [0, 0, 1, -1];
  for (let head = 0; head < queue.length; head++) {
    const id = queue[head];
    const r = Math.floor(id / cols);
    const c = id % cols;
    for (let k = 0; k < 4; k++) {
      const nr = r + dr[k];
      const nc = c + dc[k];
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (grid[nr][nc] === 1 || dist[nr][nc] !== -1) continue;
      dist[nr][nc] = dist[r][c] + 1;
      queue.push(nr * cols + nc);
    }
  }
  return dist;
}

const maze = [
  [0, 0, 1, 0, 0],
  [1, 0, 1, 0, 1],
  [0, 0, 0, 0, 0],
  [0, 1, 1, 1, 0],
  [0, 0, 0, 1, 0],
];
const d = bfsGrid(maze, [[0, 0]]);
for (const row of d) console.log(row.map((x) => String(x).padStart(2)).join(" "));
console.log("chiqish (4,4):", d[4][4]);

// yong'in: ikki joydan boshlanadi, hamma kataklarga yetish vaqti
const fire = bfsGrid(maze, [[0, 0], [4, 4]]);
console.log("eng kech yonadigan katak vaqti:", Math.max(...fire.flat()));
```

```text
 0  1 -1  7  8
-1  2 -1  6 -1
 4  3  4  5  6
 5 -1 -1 -1  7
 6  7  8 -1  8
chiqish (4,4): 8
eng kech yonadigan katak vaqti: 8
```

Masofalar jadvalida `-1` devor (yoki yetib bo'lmaydigan joy). Chiqishgacha yo'l: (0,0) -> (0,1) -> (1,1) -> (2,1) -> (2,2) -> (2,3) -> (2,4) -> (3,4) -> (4,4): 8 qadam. Yo'lning o'zi kerak bo'lsa, 53-darsdagi kabi `parent` saqlanadi. Ikkinchi qism multi-source: ikki yong'in manbasidan eng uzoq katakka yetish vaqti.

## Chuqurroq: murakkablik va nozik joylar

### Murakkablik

Vaqt Theta(R * C): har katak ko'pi bilan bir marta navbat yoki stack'ga tushadi va har birida 4 (yoki 8) qo'shni tekshiriladi, ya'ni konstanta ish. Xotira Theta(R * C) visited, `dist` va navbat uchun. Har katakni kamida bir marta o'qish kerak, shuning uchun bu asimptotik jihatdan optimal.

### Implicit graf nega yutadi

1000 x 1000 gridda adjacency list qurish 3 996 000 ta son yozishni va ular uchun million massiv ajratishni talab qiladi. Implicit variantda esa faqat visited (million bayt) va navbat kerak, qo'shnilar esa `dr[k]` va `dc[k]` dan bir necha amalda olinadi. Bundan tashqari, grid ko'pincha o'zgaradi (devor qo'shiladi, katak tozalanadi): adjacency list'ni qayta qurish kerak bo'lardi, grid esa o'zi haqiqat manbai.

### Yo'lni o'qish va BFS yoki DFS tanlash

Masofalar jadvalini o'qish oson: chiqish katagidan boshlab har qadamda qiymati bittaga kam qo'shniga o'tamiz (yuqoridagi jadvalda 8 dan 7 ga, 6 ga va hokazo) va boshlang'ich katakka (0) yetamiz. Bu `parent` massivisiz yo'lni tiklash usuli. Tanlov qoidasi: eng qisqa yo'l, eng yaqin manba, tarqalish vaqti kerak bo'lsa BFS. Faqat bog'langanlik, maydon yoki orollar soni kerak bo'lsa BFS ham, stack bilan DFS ham to'g'ri, tezligi bir xil. Hamma yo'llarni sanash yoki holatlarni sinab ko'rish kerak bo'lsa backtracking (34-dars).

### Odatiy xatolar

1. **Chegara tekshiruvini unutish.** `grid[-1]` JavaScript'da `undefined`, `grid[-1][c]` esa TypeError beradi. Avval indeks diapazoni, keyin mazmun.
2. **R va C ni almashtirish.** `id = r * C + c`, `r < R`, `c < C`. Kvadrat grid'da xato bilinmaydi.
3. **Belgini kech qo'yish.** Bir katak navbatga bir necha marta tushadi (53-dars).
4. **Kirishni o'zgartirish.** "Ko'rilgan katakni 0 ga aylantiramiz" yo'li alohida visited'dan yengil, lekin chaqiruvchining ma'lumotini buzadi. Nusxa yoki `Uint8Array` ishlating.
5. **Bo'sh grid.** `[]` uchun `grid[0].length` TypeError beradi, `[[]]` esa 0 ustunli grid. Boshida tekshiring.
6. **Rekursiv DFS.** 1000 x 1000 zich gridda chuqurlik 10^6. Muammodagi tajriba shuni ko'rsatdi.

### Variantlar

- **8 yo'nalish.** `dr` va `dc` ga to'rtta diagonal qo'shiladi. Boshqa hech narsa o'zgarmaydi. Orol ta'rifi ham o'zgaradi: diagonal bog'langan kataklar bitta orol bo'ladi. Diqqat: masalada diagonal qadam ham 1 qadam bo'lsa BFS to'g'ri; diagonal qimmatroq bo'lsa vaznli graf, Dijkstra.
- **Chegaradan boshlash.** "Chegaraga tegmaydigan hudud" masalalarida chegaradagi kataklardan multi-source flood fill qilinadi: chegaradan yetib bo'lmaydigan kataklar "ichkarida". Hamma ichkarini tekshirishdan arzon.
- **Holat kengaytirish.** Tugun faqat katak emas: (r, c, k), bu yerda k - ishlatilgan "devor buzish" soni yoki yig'ilgan kalitlar to'plami. visited uch o'lchamli: R * C * (k + 1). BFS o'sha-o'sha, faqat holatlar ko'proq. Bu "implicit graf"ning umumiy g'oyasi: tugun - holat, qo'shnilar - bir amaldan keyingi holatlar.
- **Katak narxi har xil.** Vaznli graf: Dijkstra (58-dars); narx faqat 0 yoki 1 bo'lsa 0-1 BFS (61-dars); bitta aniq nishonga yo'l qidirilsa A* (61-dars).
- **Qo'shiladigan kataklar.** Suvga yer ketma-ket qo'shilib, orollar soni har qadamda so'ralsa, Union-Find (57-dars) BFS ni har qadamda qayta ishga tushirishdan tez.

## Misol: eng katta orol

Mashq yuqoridagi `countIslands` bilan bir xil asosga ega: stack bilan flood fill, id = r * cols + c, alohida visited. Farq: faqat eng katta maydon kerak va kirish o'zgarmasligi test qilinadi. Starter bog'langanlikni hisobga olmaydi va hamma yer kataklari sonini qaytaradi.

### Mashq: eng katta orol

`largestIsland` ni yozing: har orolning maydonini flood fill bilan hisoblab, maksimumni qaytaring. Gridning bo'sh bo'lishi, diagonal qo'shnilar va 10^6 kataklik zich grid test qilinadi.

```ts run
function largestIsland(grid: number[][]): number {
  const rows = grid.length;
  const cols = rows > 0 ? grid[0].length : 0;
  // Hozir bog'langanlik e'tiborga olinmaydi: hamma yer kataklari sanaladi
  let total = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 1) total++;
    }
  }
  return total;
}

console.log(largestIsland([[1, 1, 0], [0, 1, 0], [0, 0, 1]]));
```

```ts test
check("misol: diagonal alohida orol", () => largestIsland([[1, 1, 0], [0, 1, 0], [0, 0, 1]]) === 3);
check("hammasi suv", () => largestIsland([[0, 0], [0, 0]]) === 0);
check("uch ustun, eng katta bitta ustun", () => largestIsland([[1, 0, 1], [1, 0, 1], [1, 0, 1]]) === 3);
check("bo'sh grid", () => largestIsland([]) === 0 && largestIsland([[]]) === 0);
check("bitta katak", () => largestIsland([[1]]) === 1 && largestIsland([[0]]) === 0);
check("ilon shaklidagi orol", () => largestIsland([[1, 1, 1], [0, 0, 1], [1, 1, 1], [1, 0, 0], [1, 1, 1]]) === 11);
check("kirish o'zgartirilmaydi", () => {
  const g = [[1, 1], [0, 1]];
  const copy = JSON.stringify(g);
  largestIsland(g);
  return JSON.stringify(g) === copy;
});
check("1000 x 1000 hammasi yer: 1000000, tez", () => {
  const g: number[][] = Array.from({ length: 1000 }, () => new Array(1000).fill(1));
  const start = Date.now();
  const res = largestIsland(g);
  return res === 1000000 && Date.now() - start < 1500;
});
```

Tuzatish: har ko'rilmagan yer katagidan stack bilan flood fill; ichki siklda maydonni sanab, `best = Math.max(best, area)` yangilang. Chuqurlik muammosi stack massivi bilan yo'qoladi: u call stack'da emas, heap'da turadi.

## Qachon qo'llamaslik kerak

- **Grid juda katta yoki cheksiz.** Milliardlab katakli xaritada (yoki cheksiz maydonda) hamma katakni belgilash xotiraga sig'maydi. Qidiruvni chegaralash (radius) yoki A* (61-dars) kerak.
- **Narxlar har xil.** Loy, yo'l qiyaligi, trafik: BFS noto'g'ri. Dijkstra.
- **Katak soni kam, lekin graf siyrak ko'rinsa.** Agar "grid" aslida bir necha yuz tugunli kam ulangan tarmoq bo'lsa, grid sifatida emas, adjacency list sifatida saqlang (52-dars).
- **Yangilanishlar ko'p, savollar ko'p.** Har yangilanishdan keyin butun grid'ni qayta aylanish O(R * C). Qo'shimcha tuzilma (Union-Find, 57-dars) kerak.
- **Grid'ni o'zgartirib belgilash.** Kirish boshqa joyda ishlatilsa, nusxa oling yoki alohida visited saqlang.
- **Rekursiya sodda ko'rinsa ham.** Katta gridlarda rekursiv DFS ishonchsiz; BFS yoki explicit stack.

## Intervyuda

Grid masalalari intervyuda juda ko'p: grafni tanib olish belgisi - "katakli xarita", "matritsa", "qo'shni kataklar". Odatiy variantlar: orollarni sanash va ularning maydoni; eng qisqa yo'l; yong'in yoki infeksiya tarqalishi (multi-source); chegaradagi hududlar; holatli labirint (kalitlar, devor buzish).

Sizdan kutiladi: (1) tugun nima ekanini ayting (katak yoki katak + holat); (2) `dr`, `dc` massivlarini yozing va chegarani tekshiring; (3) visited uchun alohida massiv yoki nusxa; (4) murakkablikni ayting: O(R * C); (5) bo'sh grid va 1 x 1 holatlarni tekshiring.

Ko'p qilinadigan xatolar: chegara tekshiruvini noto'g'ri tartibda qilish; qator va ustunni almashtirish; rekursiyani 10^6 chuqurlikka ruxsat berish; belgini navbatdan olishda qo'yish; diagonallarni masalada ruxsat berilmagan bo'lsa ham qo'shish.

Masalalar (nomlari bilan): "Number of Islands", "Max Area of Island", "Rotting Oranges", "Surrounded Regions", "Shortest Path in Binary Matrix", "Pacific Atlantic Water Flow". Hammasi shu dars shablonining o'zgarishlari.

## Xulosa

- Grid - implicit graf: katak tugun, qo'shni katak qirra. Adjacency list qurish shart emas: `dr`, `dc` massivlari va chegara tekshiruvi yetadi. R * C tugun, 2 * R * C ga yaqin qirra, shuning uchun BFS/DFS O(R * C).
- (r, c) ni `r * C + c` bilan bitta raqamga aylantirsangiz, visited va navbat sonlar bilan ishlaydi. Ko'paytiruvchi ustunlar soni C.
- Orollar va maydon: har ko'rilmagan yer katagidan flood fill. Eng qisqa yo'l: BFS. Bir vaqtda tarqalish: multi-source BFS.
- Katta gridda rekursiv DFS yiqiladi: explicit stack yoki BFS ishlating. Kirishni o'zgartirmang, bo'sh gridni tekshiring.
- Diagonal yo'nalishlar 8 ta juftlik, narxlari teng bo'lsa BFS qoladi. Narx har xil bo'lsa Dijkstra yoki 0-1 BFS.
- Tugun katak bilan cheklanmaydi: (r, c, holat) bilan kalit va devor buzish masalalari ham BFS ga keladi.
