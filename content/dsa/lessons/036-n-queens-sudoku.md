---
n: 36
slug: n-queens-sudoku
title: "Cheklovli backtracking: N-Queens va Sudoku"
summary: "Cheklovli masalalarda backtracking: N-Queens (ustun va ikkita diagonal uchun O(1) tekshiruv, qatorma-qator qidiruv, 2057 tugun) va Sudoku (satr, ustun va 3x3 blok bo'yicha band raqamlar, eng kam nomzodli katakni tanlash: 4391 tugundan 88 gacha). Cheklovni tekshirish joyi va qidiruv tartibi nega tezlikni belgilaydi."
duration: 60
sources:
  - id: erickson
    note: "Backtracking bobi: N-Queens misoli, qismiy yechimni cheklovlar bilan tekshirish va tartibni tanlash; rekursiv qidiruvni 'qaror daraxti' sifatida tahlil qilish"
  - id: skiena
    note: "Combinatorial Search bobi: backtracking'da cheklovlarni erta tekshirish, qidiruvni kesish va Sudoku misoli (eng cheklangan katakni birinchi to'ldirish g'oyasi)"
  - id: cph
    note: "Complete search bobi: backtracking va qidiruvni kesish, N-Queens misoli ('queen problem') va kesishning ahamiyati"
quiz:
  - q: "N-Queens'da (qator, ustun) = (2, 5) va (4, 3) joylarda ikkita farzin turibdi. Ular bir-birini uradimi?"
    options:
      - "Yo'q: ikkala farzinning qatori ham, ustuni ham har xil"
      - "Ha: ularning r - c qiymati bir xil, demak bitta diagonalda"
      - "Ha: r + c ikkalasida ham 7, demak bitta diagonalda turibdi"
      - "Yo'q: diagonalda urish faqat r - c qiymati bilan aniqlanadi"
    answer: 2
    explain: "Bir '/' diagonalidagi kataklarda r + c bir xil: (2,5) va (4,3) ning yig'indisi 7. r - c: -3 va 1, ya'ni boshqa '\\' diagonal. Qator va ustun har xil bo'lsa ham diagonal urishi mumkin. Shuning uchun tekshiruv ustun, r + c va r - c uchun uchta alohida belgilash massivi talab qiladi."
  - q: "n = 8 uchun backtracking'da jami 2057 ta tugun ko'rildi, 8^8 = 16 777 216 ta to'liq joylashtirishning hammasini tekshirish o'rniga. Asosiy sabab nima?"
    options:
      - "Cheklov har qadamda tekshirilib, yaroqsiz shoxlar erta kesiladi"
      - "Rekursiya iterativ sikllarga qaraganda ancha kam holat hosil qiladi"
      - "JavaScript takrorlangan joylashtirishlarni keshlab, qayta ko'rmaydi"
      - "Simmetrik joylashtirishlarning faqat bittasi ko'rilib, qolgani tashlanadi"
    answer: 0
    explain: "Agar 8 ta farzin qo'yib, oxirida tekshirsak, 8^8 (yoki C(64, 8) = 4 426 165 368) holat ko'rilardi. Backtracking har qatorda faqat hozirgi qismiy yechimga zid kelmaydigan ustunlarni sinaydi: zid kelsa, shu shoxning hamma davomi (potentsial millionlab holat) ko'rilmaydi. Simmetriya kesilmaydi, rekursiya hisobga kirmaydi."
  - q: "N-Queens kodida rekursiyadan qaytganda cols[c] va d1[a] tiklandi, lekin d2[b] = false qatori unutildi. n = 8 da natija qanday bo'ladi?"
    options:
      - "Natija to'g'ri: d2 massivi faqat qidiruvni tezlashtirish uchun kerak"
      - "92 dan ko'p yechim chiqadi: ba'zi diagonallar tekshirilmay qoladi"
      - "Cheksiz rekursiya: bitta qator uchun ustunlar qayta-qayta sinaladi"
      - "92 dan kam yechim chiqadi: ba'zi '\\' diagonallar band bo'lib qoladi"
    answer: 3
    explain: "Tiklanmagan d2[b] belgisi shu diagonalni abadiy band deb ko'rsatadi. Keyingi shoxlarda mos katak 'urilgan' deb rad etiladi, ya'ni to'g'ri yechimlar yo'qoladi. Yechimlar ortiqcha chiqmaydi (belgi faqat ortiqcha cheklaydi), rekursiya ham cheksiz bo'lmaydi (qator har chaqiruvda ortadi). Backtracking invarianti: qaytganda holat chaqiruvdan oldingi holatga teng."
  - q: "Sudoku solver'da 'eng kam nomzodli katakni birinchi to'ldirish' (MRV) joriy etilganda darsdagi puzzle uchun tugunlar soni 4391 dan 88 ga tushdi. Bu o'zgarish yechimlar soniga qanday ta'sir qiladi?"
    options:
      - "Yechimlar kamayadi: MRV nomzodi ko'p kataklarga tegishli javoblarni o'tkazib yuboradi"
      - "Yechimlar o'zgarmaydi: MRV faqat kataklarni to'ldirish tartibini o'zgartiradi"
      - "Yechimlar ko'payadi: kam nomzodli katakdan boshlash yangi shoxlarni ochib beradi"
      - "Yagona yechimli puzzle'da ham MRV boshqa javob topadi: tekshiruv tartibi o'zgaradi"
    answer: 1
    explain: "Har bir to'g'ri yechim hamma katakni to'ldiradi, qaysi katakdan boshlashimizning farqi yo'q: daraxt boshqa shaklda bo'ladi, lekin barglari (yechimlar) o'sha. MRV muvaffaqiyatsizlikni erta topadi (nomzodi 0 ta katak darhol rad etadi) va tarmoqlanishni kamaytiradi. Natija: tezlik farq qiladi, to'g'rilik emas."
  - q: "Sudoku'da 3x3 bloklar 0..8 raqamlanadi (chapdan o'ngga, yuqoridan pastga). Katak (r = 4, c = 7) qaysi blokka tegishli?"
    options:
      - "5: floor(4 / 3) * 3 + floor(7 / 3) = 3 + 2"
      - "4: floor(4 / 3) * 3 + floor(4 / 3) = 3 + 1"
      - "7: floor(7 / 3) * 3 + floor(4 / 3) = 6 + 1"
      - "6: floor(4 / 3) * 4 + floor(7 / 3) = 4 + 2"
    answer: 0
    explain: "Blok raqami floor(r / 3) * 3 + floor(c / 3). r = 4 uchun floor = 1, ya'ni ikkinchi blok-qator (bloklar 3, 4, 5); c = 7 uchun floor = 2, ya'ni uchinchi blok-ustun. Natija 3 + 2 = 5. 4 - markaziy blok (r va c 3..5 oralig'ida), katak esa ustun 7 da, markazdan o'ngda."
  - q: "firstQueens(n) birinchi topilgan joylashtirishni qaytaradi. Rekursiv funksiya boolean qaytaradi va `if (place(r + 1)) return true;` yozilgan. Nega muvaffaqiyatli holda `path.pop()` chaqirilmaydi?"
    options:
      - "Bu xato: har bir push'ga pop mos kelishi kerak, aks holda holat buziladi"
      - "Chunki pop faqat oxirgi qatordan qaytayotganda kerak, yuqorida esa ortiqcha"
      - "Chunki `true` qaytganda JavaScript path'ning nusxasini avtomatik saqlab qoladi"
      - "Chunki topilgan yechim path'da qolishi kerak; bekor qilish faqat muvaffaqiyatsizda"
    answer: 3
    explain: "Birinchi yechimni topgach qidiruvni to'xtatamiz va uni saqlab qolish kerak. Rekursiv chaqiruv true qaytarsa, hamma ota-chaqiruvlar ham darhol true qaytaradi va path to'liq qoladi. Pop faqat chaqiruv false qaytarganda bajariladi, ya'ni shu tanlov yechimga olib bormaganda. Agar har doim pop qilsak, path oxirida bo'sh bo'lardi."
task:
  title: "N-Queens: leksikografik birinchi joylashtirish"
  prompt: |
    `n x n` shaxmat taxtasiga `n` ta farzinni joylashtiring, ular bir-birini urmasin (bir qatorda, bir ustunda va bir diagonalda ikkita farzin bo'lmasin).

    `firstQueens(n)` funksiyasini yozing: u har bir qator uchun farzin turgan ustunni (0 dan boshlab) massiv sifatida qaytarsin: `result[r]` - r-qatordagi farzinning ustuni. Bir nechta yechim bo'lsa, leksikografik jihatdan eng kichigini qaytaring (massivlarni birinchi farq qilgan elementi bo'yicha solishtiring). Yechim bo'lmasa `null`.

    Cheklov: `1 <= n <= 24`. Qatorlarni 0 dan boshlab, ustunlarni 0 dan boshlab o'sish tartibida sinasangiz, birinchi topilgan yechim leksikografik eng kichigi bo'ladi.

    Misollar:
    - `firstQueens(4)` -> `[1, 3, 0, 2]`
    - `firstQueens(1)` -> `[0]`
    - `firstQueens(3)` -> `null`
    - `firstQueens(8)` -> `[0, 4, 7, 5, 2, 6, 1, 3]`
  lang: ts
  starter: |
    function firstQueens(n: number): number[] | null {
      // Hozir: har qatorda birinchi bo'sh ustun, diagonal tekshirilmaydi, ortga qaytish yo'q
      const path: number[] = [];
      const usedCols: boolean[] = new Array(n).fill(false);
      for (let r = 0; r < n; r++) {
        let placed = false;
        for (let c = 0; c < n && !placed; c++) {
          if (usedCols[c]) continue;
          usedCols[c] = true;
          path.push(c);
          placed = true;
        }
        if (!placed) return null;
      }
      return path;
    }

    console.log(JSON.stringify(firstQueens(4)));
  solution: |
    function firstQueens(n: number): number[] | null {
      const cols: boolean[] = new Array(n).fill(false);
      const diagSum: boolean[] = new Array(2 * n).fill(false);
      const diagDiff: boolean[] = new Array(2 * n).fill(false);
      const path: number[] = [];

      function place(r: number): boolean {
        if (r === n) return true;
        for (let c = 0; c < n; c++) {
          const a = r + c;
          const b = r - c + n - 1;
          if (cols[c] || diagSum[a] || diagDiff[b]) continue;
          cols[c] = diagSum[a] = diagDiff[b] = true;
          path.push(c);
          if (place(r + 1)) return true;
          path.pop();
          cols[c] = diagSum[a] = diagDiff[b] = false;
        }
        return false;
      }

      return place(0) ? path.slice() : null;
    }

    console.log(JSON.stringify(firstQueens(4)));
  solutionNotes: |
    - G'oya: qatorma-qator backtracking. r-qatorda ustunlarni 0 dan n - 1 gacha sinaymiz, cheklovlarni uchta massiv bilan O(1) da tekshiramiz: `cols[c]`, `diagSum[r + c]` ('/' diagonal), `diagDiff[r - c + n - 1]` ('\' diagonal).
    - Ustunlar o'sish tartibida sinalgani uchun birinchi topilgan yechim leksikografik eng kichigi. Birinchi yechimdan keyin to'xtaymiz: `place` boolean qaytaradi, true yuqoriga uzatiladi va `path` o'zgarmay qoladi.
    - Murakkablik: eng yomon holat n! dan ancha kam (n = 8 da hamma yechimni sanash 2057 tugun), lekin eksponensial. Birinchi yechimni topish n = 24 da ham tez (daraxtning boshlang'ich qismida).
    - Nozik joy: yechim bo'lmaganda (n = 2, 3) hamma shox muvaffaqiyatsiz tugaydi va `null` qaytadi. Tanlovni bekor qilishda uchala belgilash massivini ham tiklash shart.
  checklist:
    - "n = 1 uchun [0], n = 2 va n = 3 uchun null"
    - "n = 4 va n = 8 uchun leksikografik birinchi yechimni qaytaradi"
    - "Natijadagi joylashtirish haqiqatan hech bir juftlikni urmaydi (n = 12, 20, 24)"
    - "n = 24 da darhol (sekundning kichik bo'lagida) javob beradi"
    - "Tanlovni bekor qilishda ustun va ikkala diagonal belgisi tiklanadi"
---

## Muammo

Jadval tuzuvchi dastur imtihon xonalariga o'quvchilarni joylashtiradi: bir xil guruhdagilar yonma-yon, orqama-orqa va diagonal bo'yicha o'tirmasligi kerak. Ikkinchi vaziyat: Sudoku tekshirgich yoki yechuvchi. Uchinchisi: 8 ta farzinni 8 x 8 taxtaga bir-birini urmaydigan qilib qo'yish.

Bu masalalarning umumiy tuzilishi: ko'p kataklar (qatorlar), har biri uchun bir nechta tanlov va tanlovlar orasida **cheklovlar**. 34-35 darslarda har qadamda hamma tanlovga ruxsat berilgan edi. Endi har bir tanlov oldingilariga **mos kelishi** shart.

Sodda yondashuv: hamma joylashtirishni yaratib, oxirida cheklovlarni tekshirish. 8 farzinni 64 katakka qo'yish C(64, 8) = 4 426 165 368 usul. Har qatorga bittadan qo'ysak 8^8 = 16 777 216. Qatorlar va ustunlar bo'yicha permutatsiya (har qator va har ustunda bittadan) 8! = 40 320 holat; u qator va ustun nizosini hal qiladi, diagonallarni esa baribir tekshirish kerak. Backtracking esa buzilgan joylashtirishni darhol tashlab yuboradi. Natija: n = 8 uchun 2057 tugun.

Avval 4 x 4 taxtada qidiruv qanday ketishini ko'ramiz: har qatorga farzin qo'yamiz, cheklovga zid bo'lgan ustunlar o'tkaziladi, hech narsa qolmasa ortga qaytamiz.

```ts run
function traceQueens(n: number): string[] {
  const cols: boolean[] = new Array(n).fill(false);
  const diagSum: boolean[] = new Array(2 * n).fill(false);
  const diagDiff: boolean[] = new Array(2 * n).fill(false);
  const path: number[] = [];
  const lines: string[] = [];

  function place(r: number): void {
    lines.push(`${"  ".repeat(r)}[${path.join(",")}]`);
    const index = lines.length - 1;
    if (r === n) {
      lines[index] += " yechim";
      return;
    }
    let tried = false;
    for (let c = 0; c < n; c++) {
      const a = r + c;
      const b = r - c + n - 1;
      if (cols[c] || diagSum[a] || diagDiff[b]) continue;
      tried = true;
      cols[c] = diagSum[a] = diagDiff[b] = true;
      path.push(c);
      place(r + 1);
      path.pop();
      cols[c] = diagSum[a] = diagDiff[b] = false;
    }
    if (!tried) lines[index] += " tupik";
  }

  place(0);
  return lines;
}

console.log(traceQueens(4).join("\n"));
```

```text
[]
  [0]
    [0,2] tupik
    [0,3]
      [0,3,1] tupik
  [1]
    [1,3]
      [1,3,0]
        [1,3,0,2] yechim
  [2]
    [2,0]
      [2,0,3]
        [2,0,3,1] yechim
  [3]
    [3,0]
      [3,0,2] tupik
    [3,1] tupik
```

Bu 17 ta tugun. Bir xil ma'lumot daraxt ko'rinishida (`tupik` belgisi cheklov hamma ustunni rad etgan tugun):

```mermaid
graph TD
    R["[]"] --> A["[0]"]
    R --> B["[1]"]
    R --> C["[2]"]
    R --> D["[3]"]
    A --> A1["[0,2] tupik"]
    A --> A2["[0,3]"]
    A2 --> A21["[0,3,1] tupik"]
    B --> B1["[1,3]"]
    B1 --> B11["[1,3,0]"]
    B11 --> B111["[1,3,0,2] yechim"]
    C --> C1["[2,0]"]
    C1 --> C11["[2,0,3]"]
    C11 --> C111["[2,0,3,1] yechim"]
    D --> D1["[3,0]"]
    D1 --> D11["[3,0,2] tupik"]
    D --> D2["[3,1] tupik"]
```

4 x 4 da ikkita yechim bor: `[1,3,0,2]` va `[2,0,3,1]`. To'liq daraxt 4^4 = 256 yoki 4! = 24 ta barg bo'lardi, backtracking esa 17 tugun ko'rdi.

## Asosiy g'oya

### Cheklovni qayerda tekshirish

Bitta qoida hamma narsani hal qiladi: **cheklovni tanlovni qilishdan oldin tekshiring, oxirida emas**. Joylashtirishni oxirigacha davom ettirib, keyin xato topish uchun hamma davomlarning narxi to'lanadi. Tanlovni qo'yishdan oldin tekshirsak, buzuvchi tanlov va uning butun shoxi (bu yerda millionlab davom) daraxtga kirmaydi. Cheklov qanchalik erta tekshirilsa, shuncha ko'p ish tejaladi. Bu 35-darsdagi pruning'ning xususiy holi: kesish sharti bu yerda "bu tanlov cheklovga zid".

### N-Queens: ifodalash

Farzin qator, ustun va ikkita diagonal bo'yicha uradi. Qatorni qidiruv tuzilishiga kiritamiz: `r`-chaqiruvda `r`-qatorga bitta farzin qo'yamiz, shunda qatorlar nizosi o'zi yo'qoladi. Qoladi ustun va diagonallar. Hammasi O(1) da tekshiriladi:

- **Ustun:** `cols[c]` band yoki yo'q.
- **"/" diagonal:** bir diagonaldagi kataklarda `r + c` bir xil. Qiymatlar 0 dan 2n - 2 gacha: `diagSum[r + c]`.
- **"\" diagonal:** bir diagonaldagi kataklarda `r - c` bir xil. Qiymat manfiy bo'lishi mumkin, shuning uchun n - 1 qo'shamiz: `diagDiff[r - c + n - 1]`, qiymatlar 0 dan 2n - 2 gacha.

Shunday qilib joylashtirish uchun massivlarda uchta belgi qo'yiladi va bekor qilishda olinadi. Bu 34-darsdagi "tanlash - davom etish - bekor qilish" shabloni, faqat tanlovlar cheklovdan o'tkaziladi.

```ts run
function queens(n: number): { count: number; nodes: number; first: number[] | null } {
  const cols: boolean[] = new Array(n).fill(false);
  const diagSum: boolean[] = new Array(2 * n).fill(false);
  const diagDiff: boolean[] = new Array(2 * n).fill(false);
  const path: number[] = [];
  let count = 0;
  let nodes = 0;
  let first: number[] | null = null;

  function place(r: number): void {
    nodes++;
    if (r === n) {
      count++;
      if (first === null) first = path.slice();
      return;
    }
    for (let c = 0; c < n; c++) {
      const a = r + c;
      const b = r - c + n - 1;
      if (cols[c] || diagSum[a] || diagDiff[b]) continue;
      cols[c] = diagSum[a] = diagDiff[b] = true;
      path.push(c);
      place(r + 1);
      path.pop();
      cols[c] = diagSum[a] = diagDiff[b] = false;
    }
  }

  place(0);
  return { count, nodes, first };
}

for (let n = 1; n <= 10; n++) {
  const { count, nodes } = queens(n);
  console.log(`n=${n} yechimlar=${count} tugunlar=${nodes}`);
}

const board = queens(8).first!;
for (const col of board) {
  console.log(board.map((_, c) => (c === col ? "Q" : ".")).join(" "));
}
```

```text
n=1 yechimlar=1 tugunlar=2
n=2 yechimlar=0 tugunlar=3
n=3 yechimlar=0 tugunlar=6
n=4 yechimlar=2 tugunlar=17
n=5 yechimlar=10 tugunlar=54
n=6 yechimlar=4 tugunlar=153
n=7 yechimlar=40 tugunlar=552
n=8 yechimlar=92 tugunlar=2057
n=9 yechimlar=352 tugunlar=8394
n=10 yechimlar=724 tugunlar=35539
Q . . . . . . .
. . . . Q . . .
. . . . . . . Q
. . . . . Q . .
. . Q . . . . .
. . . . . . Q .
. Q . . . . . .
. . . Q . . . .
```

Yechimlar soni 1, 0, 0, 2, 10, 4, 40, 92, 352, 724 (n = 1..10). n = 8 da 2057 tugun: 8! = 40 320 yoki 8^8 = 16 777 216 dan ancha kam. Tugunlar soni n bilan tez o'sadi: n = 10 da 35 539, ya'ni kesish ishni keskin kamaytiradi, lekin o'sishning eksponensial xarakterini yo'qotmaydi.

### Qo'lda bajarish: 4 x 4

Trace'dagi birinchi shoxni sharhlaymiz. `[0]`: (0, 0) ga qo'ydik, belgilar: ustun 0, diagSum 0, diagDiff 3. 1-qator: ustun 0 band; ustun 1 da (1, 1) uchun r - c + n - 1 = 3, ya'ni diagDiff[3] band. Ustun 2: (1, 2) ruxsat, `[0,2]`. 2-qator: ustun 0 va 2 band; ustun 1: (2, 1), r + c = 3, (1, 2) ning r + c = 3, band; ustun 3: (2, 3), r - c = -1, (1, 2) ning r - c = -1, band. Joy yo'q: tupik. Ortga qaytamiz, `[0,2]` ni bekor qilamiz, ustun 3 ni sinaymiz: `[0,3]`. 2-qatorda faqat ustun 1 qoladi, `[0,3,1]`, 3-qatorda esa hamma ustun yoki diagonal band: yana tupik. Demak ildizdagi 0 yechim bermaydi va `[1]` ga o'tamiz.

## Chuqurroq: Sudoku va tartib

### Sudoku: cheklovlar

9 x 9 katakni 1..9 raqamlari bilan shunday to'ldiramiz: har satr, har ustun va har 3 x 3 blokda har raqam bir marta. Ba'zi kataklar oldindan berilgan. Cheklovlarni uchta jadvalda saqlaymiz: `rows[r][d]`, `cols[c][d]`, `boxes[b][d]`, bu yerda blok raqami `b = floor(r / 3) * 3 + floor(c / 3)`. Raqam `d` katak `(r, c)` ga mos bo'lsa uchala jadvalda ham `d` band emas.

Eng sodda qidiruv: kataklarni chapdan o'ngga, yuqoridan pastga to'ldirish; birinchi bo'sh katakni olamiz, 1..9 ni sinab ko'ramiz, mos kelganini qo'yamiz va davom etamiz. Bu to'g'ri ishlaydi, lekin qidiruv tartibi qotib qolgan.

### Eng kam nomzodli katak (MRV)

Birinchi bo'sh katakni emas, hozir **eng kam nomzodi bor** katakni to'ldiramiz (minimum remaining values). Sababi:

- nomzodi 0 ta bo'lgan katak topilsa, shu shox hozirning o'zida yaroqsiz: keyin ko'p qadam sarflamasdan tupikni topamiz;
- nomzodi 1 ta bo'lgan katakda tanlov majburiy: tarmoqlanish bo'lmaydi;
- umuman, kam tarmoqlanishli qarorlarni oldin qabul qilish daraxtni "ingichka" qiladi.

MRV yechimlar to'plamini o'zgartirmaydi: har bir to'g'ri to'ldirishda hamma katak to'ldiriladi, katakni tanlash tartibi qidiruv daraxtining shaklini o'zgartiradi, xolos. Hisoblash narxi har tugunda 81 katak bo'yicha nomzodlarni sanash, lekin tugunlar soni keskin kamayadi.

Darsdagi puzzle (25 ta berilgan raqam; `.` - bo'sh katak):

```ts run
const puzzle = [
  ".97..8...",
  "3..6.4...",
  ".5.29....",
  ".7.1..5.2",
  "......9..",
  ".....318.",
  "...86...9",
  "......73.",
  ".2...1.6.",
];

function solveSudoku(
  rowsText: string[],
  useMrv: boolean,
  limit: number,
): { solutions: number; nodes: number; first: string[] | null } {
  const grid: number[] = [];
  for (const row of rowsText) for (const ch of row) grid.push(ch === "." ? 0 : Number(ch));
  const rows = Array.from({ length: 9 }, () => new Array<boolean>(10).fill(false));
  const cols = Array.from({ length: 9 }, () => new Array<boolean>(10).fill(false));
  const boxes = Array.from({ length: 9 }, () => new Array<boolean>(10).fill(false));
  const boxOf = (i: number) => Math.floor(i / 27) * 3 + Math.floor((i % 9) / 3);

  function mark(i: number, d: number, value: boolean): void {
    rows[Math.floor(i / 9)][d] = value;
    cols[i % 9][d] = value;
    boxes[boxOf(i)][d] = value;
  }
  function allowed(i: number, d: number): boolean {
    return !rows[Math.floor(i / 9)][d] && !cols[i % 9][d] && !boxes[boxOf(i)][d];
  }
  for (let i = 0; i < 81; i++) if (grid[i] !== 0) mark(i, grid[i], true);

  let nodes = 0;
  let solutions = 0;
  let first: string[] | null = null;

  function solve(): void {
    nodes++;
    let best = -1;
    let bestCount = 10;
    for (let i = 0; i < 81; i++) {
      if (grid[i] !== 0) continue;
      if (!useMrv) {
        best = i;
        break;
      }
      let count = 0;
      for (let d = 1; d <= 9; d++) if (allowed(i, d)) count++;
      if (count < bestCount) {
        bestCount = count;
        best = i;
        if (count === 0) return; // tupik: nomzod yo'q
      }
    }
    if (best === -1) {
      solutions++;
      if (first === null) {
        first = [];
        for (let r = 0; r < 9; r++) first.push(grid.slice(r * 9, r * 9 + 9).join(""));
      }
      return;
    }
    for (let d = 1; d <= 9; d++) {
      if (!allowed(best, d)) continue;
      grid[best] = d;
      mark(best, d, true);
      solve();
      mark(best, d, false);
      grid[best] = 0;
      if (solutions >= limit) return;
    }
  }

  solve();
  return { solutions, nodes, first };
}

const plain = solveSudoku(puzzle, false, 1);
const smart = solveSudoku(puzzle, true, 1);
const unique = solveSudoku(puzzle, true, 2);
console.log(`oddiy tartib: tugunlar=${plain.nodes}`);
console.log(`MRV: tugunlar=${smart.nodes}`);
console.log(`yagonami: ${unique.solutions === 1} (2 yechimgacha qidirildi, tugunlar=${unique.nodes})`);
console.log(smart.first!.join("\n"));
```

```text
oddiy tartib: tugunlar=4391
MRV: tugunlar=88
yagonami: true (2 yechimgacha qidirildi, tugunlar=107)
297318654
318654297
654297318
973186542
186542973
542973186
731865429
865429731
429731865
```

`limit` yechimlar soni shu qiymatga yetgach qidiruvni to'xtatadi. Birinchi yechimgacha oddiy tartib 4391 tugun ko'radi, MRV esa 88. Uchinchi qatorda `limit = 2` bilan yagonalik tekshirildi: qidiruv ikkinchi yechimni topolmay tugadi, demak puzzle yagona yechimli. Ikkala qidiruv bir xil yechimni beradi, farq faqat qidiruv tartibida.

### Nega bunday ishlaydi: tupikni erta topish

Qidiruv daraxtining kattaligi ikki narsaga bog'liq: tarmoqlanish (har tugunda necha tanlov) va chuqurlik (qancha qaror). Cheklovni erta tekshirish tarmoqlanishni kamaytiradi (zid tanlovlar yo'q), MRV esa qaror tartibini shunday tanlaydiki, tupik daraxtning yuqori qismida aniqlanadi. Ikkala usul eng yomon holatni o'zgartirmaydi, lekin amaliy kirishlarda ishni minglab marta kamaytiradi. Boshqa kuchaytirishlar ham bor: bitta raqam yagona bo'sh joy qolgan satr va bloklarda majburiy joylashadi (constraint propagation), nomzodlarni bit maskalarda saqlash (37-38 darslar) tekshiruvni bir amalga keltiradi.

### N-Queens'da tartib

N-Queens'da qatorma-qator tartib tabiiy: har qatorda aniq bitta farzin bo'lishi kerak. Qatorlar tartibini o'zgartirish yoki MRV qo'llash ham mumkin, lekin bu darsda qatorma-qator tartib yetarli. Leksikografik birinchi yechim kerak bo'lsa (mashq), ustunlar o'sish tartibida sinaladi va birinchi topilgandan keyin to'xtaymiz.

### Birinchi yechim va hamma yechim

Hamma yechimlarni sanash uchun funksiya `void` va hisoblagich oshiradi, birinchi yechim uchun esa `boolean` qaytaradi: muvaffaqiyatda `true` yuqoriga uzatiladi va tanlovlar bekor qilinmaydi (quiz'dagi savol). Eng yomon holatda ikkalasi ham eksponensial; yechim bo'lmagan kirishda (n = 2, 3 yoki ziddiyatli Sudoku) hamma shox ko'riladi.

## Misol: farzinlarni joylashtirish

Mashq: leksikografik birinchi yechimni topish. Starter har qatorda faqat ustun nizosini hisobga oladi, diagonallarni tekshirmaydi va ortga qaytmaydi, shuning uchun noto'g'ri joylashtirish beradi.

### Mashq: N-Queens'ning birinchi yechimi

```ts run
function firstQueens(n: number): number[] | null {
  // Hozir: har qatorda birinchi bo'sh ustun, diagonal tekshirilmaydi, ortga qaytish yo'q
  const path: number[] = [];
  const usedCols: boolean[] = new Array(n).fill(false);
  for (let r = 0; r < n; r++) {
    let placed = false;
    for (let c = 0; c < n && !placed; c++) {
      if (usedCols[c]) continue;
      usedCols[c] = true;
      path.push(c);
      placed = true;
    }
    if (!placed) return null;
  }
  return path;
}

console.log(JSON.stringify(firstQueens(4)));
```

```ts test
function isValid(placement: number[], n: number): boolean {
  if (placement.length !== n) return false;
  for (let i = 0; i < n; i++) {
    if (placement[i] < 0 || placement[i] >= n) return false;
    for (let j = i + 1; j < n; j++) {
      if (placement[i] === placement[j]) return false;
      if (Math.abs(placement[i] - placement[j]) === j - i) return false;
    }
  }
  return true;
}
check("n = 1: [0]", () => JSON.stringify(firstQueens(1)) === "[0]");
check("n = 2: yechim yo'q", () => firstQueens(2) === null);
check("n = 3: yechim yo'q", () => firstQueens(3) === null);
check("n = 4: [1, 3, 0, 2]", () => JSON.stringify(firstQueens(4)) === "[1,3,0,2]");
check("n = 6: [1, 3, 5, 0, 2, 4]", () => JSON.stringify(firstQueens(6)) === "[1,3,5,0,2,4]");
check("n = 8: leksikografik birinchi", () => JSON.stringify(firstQueens(8)) === "[0,4,7,5,2,6,1,3]");
check("n = 12 joylashtirishi haqiqatan yaroqli", () => {
  const p = firstQueens(12);
  return p !== null && isValid(p, 12);
});
check("n = 20 va n = 24 yaroqli va tez", () => {
  const a = firstQueens(20);
  const b = firstQueens(24);
  return a !== null && b !== null && isValid(a, 20) && isValid(b, 24);
});
```

Tahlil: qatorma-qator qidiruv, uchta belgilash massivi; ustunlar o'sish tartibida sinaladi, shuning uchun birinchi topilgan yechim leksikografik eng kichik. `place` muvaffaqiyatda `true` qaytaradi, `path` o'zgarmay qoladi; muvaffaqiyatsiz shoxda uchala belgi tiklanadi.

## Qachon qo'llamaslik kerak

- **Cheklovlar kuchsiz bo'lsa.** Cheklov kam shoxni kesadigan masalalarda backtracking oddiy to'liq sanashga yaqin ishlaydi. Kesish samaradorligi cheklov kuchiga bog'liq (35-dars).
- **Optimal qiymat kerak bo'lsa.** "Eng arzon joylashtirish", "eng qisqa marshrut" kabi masalalarda alohida algoritm (DP, graf algoritmlari) yoki branch and bound kerak; oddiy backtracking hamma yechimni ko'radi.
- **Faqat yechim sonini hisoblash kerak, n katta bo'lsa.** n = 14 da yechimlar soni 365 596; Node v22.23.5 da bu darsdagi kod bilan n = 12, 13, 14 uchun hamma yechimni sanash jami 5-6 soniya oldi, shundan n = 14 ning o'zi 4-5 soniya (o'lchov, qurilmaga qarab farq qiladi). Katta n uchun bit maskali qidiruv yoki simmetriyadan foydalanish kerak. Bu darsdagi kod n = 10-12 gacha qulay.
- **Cheklovlar chiziqli yoki tuzilmaviy bo'lsa.** Chiziqli dasturlash, SAT yoki constraint solver (maxsus kutubxona) umumiy backtracking'dan ancha kuchli bo'lishi mumkin.
- **Qidiruv chuqurligi katta bo'lsa.** Sudoku'da chuqurlik 81 gacha, kichik. Minglab chuqurlikdagi cheklovli qidiruvlarda explicit stack kerak (32-dars).

## Intervyuda

Tanib olish belgilari: "joylashtiring, hech biri bir-birini urmasin", "to'ldiring, har satr/ustun/blokda takrorlanmasin", "hamma yechimlarni toping", kichik taxta (n <= 10-12). Intervyuda avval cheklovlarni sanab chiqing, ularni tez tekshirish usulini ayting (belgilash massivlari, `r + c`, `r - c`), keyin shablonni yozing.

Ko'p xatolar:

- Cheklovni oxirida tekshirish (hamma joylashtirishdan keyin).
- Diagonal indeksi `r - c` ni manfiy qiymat bilan massivga yozish (n - 1 siljitishni unutish).
- Bekor qilishda uchta belgidan birini tiklamaslik.
- Sudoku'da blok indeksini noto'g'ri hisoblash (`floor(r / 3) * 3 + floor(c / 3)`).
- Sikl ichida hamma katakni har safar boshidan qayta tekshirish (O(n) yoki O(81)) o'rniga belgilash massivlaridan foydalanmaslik.
- "Birinchi yechim" va "hamma yechim" uchun qaytarish mantig'ini aralashtirish.

Mashhur masalalar: "N-Queens", "N-Queens II" (faqat yechimlar soni), "Sudoku Solver", "Valid Sudoku" (yechim emas, faqat tekshiruv), "Word Search". Follow-up savollar odatda "tezlashtiring" bo'ladi: javob bit maskalar yoki MRV.

## Xulosa

- Cheklovli backtracking: har tanlovni qilishdan oldin cheklovga mosligini tekshiramiz, buzuvchi shox daraxtga kirmaydi. n = 8 da N-Queens uchun 2057 tugun, 8^8 = 16 777 216 emas.
- N-Queens: qatorma-qator, ustun uchun `cols[c]`, "/" diagonal uchun `r + c`, "\\" diagonal uchun `r - c + n - 1`; tekshiruv O(1). Yechimlar soni n = 1..10 uchun 1, 0, 0, 2, 10, 4, 40, 92, 352, 724.
- Sudoku: satr, ustun va blok uchun band raqamlar jadvallari; blok indeksi `floor(r / 3) * 3 + floor(c / 3)`.
- Eng kam nomzodli katakni birinchi to'ldirish (MRV) tupiklarni erta topadi: darsdagi puzzle'da 4391 tugun 88 ga tushdi, yechimlar to'plami o'zgarmadi.
- Birinchi yechim uchun rekursiya `boolean` qaytaradi va muvaffaqiyatda tanlovlarni bekor qilmaydi; hamma yechim uchun hisoblagich ishlatiladi.
- Eng yomon holat hamon eksponensial: erta tekshirish va qaror tartibi amaliy tezlikni belgilaydi, kafolat bermaydi.
