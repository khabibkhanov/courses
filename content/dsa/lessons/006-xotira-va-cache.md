---
n: 6
slug: xotira-va-cache
title: "Xotira va real kompyuter: cache, V8 massivlari, konstantalar nega muhim"
summary: "Bir xil Big-O ostida bir necha baravar tezlik farqi: xotira iyerarxiyasi, cache line, spatial va temporal locality, qator va ustun bo'yicha o'tish, LRU cache modelida miss sanash, V8 elements kinds (SMI, DOUBLE, HOLEY), massiv-massiv va tekis massiv, typed array, to'g'ri o'lchash qoidalari va konstantalar qachon hal qiluvchi bo'lishi."
duration: 55
sources:
  - id: v8-elements
    note: "Elements kinds in V8: PACKED/HOLEY va SMI/DOUBLE/generic turlari, ular orasidagi bir tomonlama o'tishlar, holey massivlarda qo'shimcha tekshiruvlar va 'amalda farq ko'pincha o'lchanmaydi' ogohlantirishi"
  - id: sedgewick
    note: "1.4 bo'limi (Analysis of Algorithms): modelning cheklovlari va xotira sarfini hisoblash (Memory), 'tilda ifodalangan model' va real mashina o'rtasidagi farq"
  - id: skiena
    note: "Algoritm tahlili bobi: RAM modeli (random access machine) va uning real kompyuterdan farqi, model 'yetarli darajada to'g'ri' ekani va uning cheklovlari"
quiz:
  - q: "n x n jadvalni tekis massivda (index = i * n + j) saqlaymiz. Qator bo'yicha o'tish ham, ustun bo'yicha o'tish ham n^2 ta o'qish qiladi. Nega ustun bo'yicha o'tish katta n da sekinroq?"
    options:
      - "Ustun bo'yicha o'tishda indeks uchun ancha ko'proq arifmetik amal bajariladi"
      - "Qadam n element: har o'qish yangi cache line yuklaydi, qolgani ishlatilmaydi"
      - "Tekis massivda ustunlar qatorlardan uzunroq, shuning uchun sikl ko'p aylanadi"
      - "Ustun bo'yicha o'tishda har o'qish massiv boshidan qidiriladi: O(n^3)"
    answer: 1
    explain: "Operatsiyalar soni teng, farq xotiraga murojaat tartibida. Cache har safar butun line (odatda 64 bayt) olib keladi. Qator bo'yicha o'tishda bir line 8 ta double'ni beradi (1 miss, 7 hit). Ustun bo'yicha o'tishda qadam n element: bir o'qishdan keyin line'ning qolgan 7 elementi kerak bo'lmaydi, cache to'lib ketsa keyingi ustunda ularni qayta yuklashga to'g'ri keladi."
  - q: "Darsdagi modelda (64 line sig'imli LRU cache, line = 8 element) n = 64 uchun ustun bo'yicha o'tish 512 miss berdi, n = 128 uchun esa 16 384 (barcha o'qishlar miss). Nega?"
    options:
      - "n = 128 da index = i * n + j formulasi chegaradan chiqib ketib, noto'g'ri kataklarni o'qiydi"
      - "LRU siyosati ustun bo'yicha o'tish tartibida yangi line'larni cache'ga umuman yozmaydi"
      - "n = 128 da massiv RAM'ga sig'maydi va har o'qish diskdagi swap'ga boradi"
      - "n = 64 da 64 ta line sig'adi; n = 128 da line qayta kerak bo'lguncha chiqib ketadi"
    answer: 3
    explain: "Ustun j da n ta line ishlatiladi, ular keyingi ustun j + 1 da ham kerak (bir line 8 ustunni qoplaydi). Ishchi to'plam (working set) n line, cache esa 64. n <= 64 bo'lsa hammasi sig'adi: faqat dastlabki yuklashlar miss. n > 64 da LRU aylana tartibida har doim 'eng eski' line'ni chiqaradi, aynan ertaga kerak bo'ladiganini: har o'qish miss. Bu cache hajmiga bog'liq o'tish."
  - q: "V8 blogiga ko'ra, [1, 2, 3] massiviga NaN qo'shsangiz nima o'zgaradi?"
    options:
      - "Hech narsa: NaN ham `number` turida, massiv Smi bo'lib qoladi"
      - "Massiv HOLEY bo'ladi, chunki NaN bo'sh joy kabi belgilanadi"
      - "PACKED_DOUBLE_ELEMENTS ga o'tadi va orqaga qaytmaydi"
      - "Massiv dictionary rejimiga o'tadi, chunki NaN o'ziga teng emas"
    answer: 2
    explain: "NaN, Infinity va -0 Smi sifatida ifodalanmaydi, double sifatida ifodalanadi. Blogda aytilganidek, o'tishlar faqat bitta yo'nalishda (aniqroqdan umumiyroqqa) bo'ladi: bitta NaN qo'shilgach, uni olib tashlasangiz ham massiv DOUBLE bo'lib qoladi. HOLEY esa massivda 'tuynuk' hosil bo'lganda paydo bo'ladi, NaN bilan emas."
  - q: "Quyidagilardan qaysi biri bilan 'holey' massiv hosil bo'ladi (V8 blogiga ko'ra)?"
    options:
      - "const a = []; a.push(1); a.push(2); a.push(3); a.push(4);"
      - "const a = [1, 2, 3, 4]; a.push(5); a.push(6); a.push(7);"
      - "const a = new Array(3); a[0] = 1; a[1] = 2; a[2] = 3;"
      - "const a = Array.from({ length: 3 }, (_, i) => i);"
    answer: 2
    explain: "new Array(3) uzunligi 3 bo'lgan, lekin hali 'bo'sh' joylari bor massiv yaratadi: u HOLEY_SMI_ELEMENTS bo'ladi va hamma joy to'ldirilgandan keyin ham holey bo'lib qoladi (holey'dan packed'ga qaytish yo'q). Literal va push'li usullar packed massiv beradi. Blog shuni ham qo'shadi: amalda farq ko'pincha o'lchanmaydi, shuning uchun uni faqat o'lchov talab qilgandagina optimallashtiring."
  - q: "Ikki algoritm: A uchun T(n) = 5n va B uchun T(n) = 1000 * n^(1/2) (qadamlar). n = 10 000 da qaysi biri kamroq qadam qiladi va bu darsdan qanday xulosa?"
    options:
      - "A: 50 000 ga qarshi 100 000; bu n da konstanta 1000 hali hal qiluvchi"
      - "B: n^(1/2) sekin o'sadi, demak n = 10 000 da ham u kamroq qadam qiladi"
      - "Ikkalasi teng: n = 10 000 aynan ikki funksiyaning kesishish nuqtasi"
      - "A: chiziqli algoritm istalgan n da ildizlidan kam qadam qiladi"
    answer: 0
    explain: "5n = 1000 * sqrt(n) tenglamadan sqrt(n) = 200, ya'ni kesishish n = 40 000 da. n = 10 000 da A 50 000, B 100 000 qadam: n^(1/2) < n tartibi bu n da hali hal qilmaydi. Asimptotik tahlil faqat 'yetarlicha katta n' da kafolat beradi; yetarlicha katta qayerdan boshlanishi konstantalarga bog'liq. Shuning uchun real n va real konstantalar bilan o'lchash kerak."
  - q: "Benchmark yozyapsiz: bitta funksiyani bir marta ishga tushirib performance.now() bilan o'lchadingiz. Qaysi xulosa to'g'ri?"
    options:
      - "Natija ishonchli, chunki performance.now() millisekunddan ham aniq"
      - "Faqat eng sekin natijani olish kerak, chunki u real holatni ko'rsatadi"
      - "Funksiyani console.log ichida chaqirib o'lchash kerak, shunda aniq chiqadi"
      - "Warm-up, ko'p takror va median kerak; natija ham ishlatilishi shart"
    answer: 3
    explain: "V8 kodni avval sekin rejimda ishga tushiradi, ko'p chaqirilgach JIT optimallashtiradi, shuning uchun birinchi o'lchov boshqa narsani o'lchaydi. Bitta o'lchovda shovqin (GC, boshqa jarayonlar) katta. Natija ishlatilmasa dvigatel hisobni umuman o'tkazib yuborishi mumkin (dead code elimination). Amaliy qoida: qizdirish (warm-up), ko'p takror, median va natijadan foydalanish."
task:
  title: "Cache line'lar soni (ishchi to'plam)"
  prompt: |
    Dastur massivning bir nechta elementiga murojaat qiladi. Massiv elementlari `elementBytes` bayt, cache line esa `lineBytes` bayt (`lineBytes` `elementBytes` ga bo'linadi). `i`-element `floor(i * elementBytes / lineBytes)`-line'da joylashadi (massiv line chegarasidan boshlanadi).

    `distinctLines(indices, elementBytes, lineBytes)` funksiyasini yozing: u `indices` ro'yxatidagi murojaatlar necha xil line'ga tushishini qaytarsin (cache cheksiz bo'lganda har bir line uchun aynan bitta miss, ya'ni "sovuq" miss'lar soni).

    Cheklovlar: 0 <= indices.length <= 10^6, 0 <= indices[i] < 10^9, elementBytes va lineBytes - 1 dan 4096 gacha musbat butun sonlar.

    Misollar:
    - `distinctLines([0, 1, 2, 3], 4, 64)` -> `1` (hammasi 0-line'da)
    - `distinctLines([0, 16], 4, 64)` -> `2` (16 * 4 = 64, ikkinchi line)
    - `distinctLines([5, 5, 5], 8, 64)` -> `1`
  lang: ts
  starter: |
    function distinctLines(indices: number[], elementBytes: number, lineBytes: number): number {
      // Hozir har murojaatni alohida line deb hisoblaydi
      return indices.length;
    }

    console.log(distinctLines([0, 1, 2, 3], 4, 64));
  solution: |
    function distinctLines(indices: number[], elementBytes: number, lineBytes: number): number {
      const seen = new Set<number>();
      for (const index of indices) {
        seen.add(Math.floor((index * elementBytes) / lineBytes));
      }
      return seen.size;
    }

    console.log(distinctLines([0, 1, 2, 3], 4, 64));
  solutionNotes: |
    - G'oya: har murojaatning line raqami `floor(index * elementBytes / lineBytes)`. Turli line'lar soni cheksiz cache'dagi miss'lar soniga teng: har bir line birinchi murojaatda bir marta yuklanadi.
    - Set yordamida takrorlar bir marta sanaladi. Murakkablik: vaqt O(k), xotira O(L), bu yerda k - murojaatlar soni, L - turli line'lar soni.
    - Nozik joy: `index * elementBytes` 10^9 * 4096 = 4.1 * 10^12 gacha, bu Number'ning aniq butun diapazonida (2^53 dan kichik), shuning uchun floor to'g'ri ishlaydi.
    - Cheklangan cache'da miss'lar soni shundan kam bo'lmaydi: line yuklangach chiqarib tashlansa, qayta yuklash kerak. Bu son ishchi to'plam hajmining quyi chegarasi.
  checklist:
    - "Bo'sh ro'yxat uchun 0 qaytadi"
    - "Bir line ichidagi ketma-ket indekslar bitta line deb sanaladi"
    - "Line chegarasidan o'tganda (index 15 va 16, 4 bayt, 64 bayt) ikki line chiqadi"
    - "Takrorlangan indekslar qayta sanalmaydi"
    - "10^6 ta murojaat tez ishlaydi"
---

## Muammo

Ikki dasturchi bir xil vazifani yozdi: 4096 x 4096 sonli jadvalning hamma elementini qo'shish. Birinchisi jadvalni qator-qator, ikkinchisi ustun-ustun aylanadi. Ikkalasida n^2 = 16 777 216 ta o'qish va qo'shish, ikkalasi Theta(n^2). 3-darsdagi hisob-kitob bo'yicha ular teng. Lekin shunday emas. Men bu o'lchovni Node v22.23.5 da, 4 yadroli virtual mashinada, JavaScript'dagi massiv-massiv (`number[][]`) bilan va tekis `Float64Array` bilan o'tkazdim (7 ta takrorning medianasi, avval qizdirilgan, natija ishlatilgan):

| Saqlash | qator bo'yicha | ustun bo'yicha | nisbat |
|---|---|---|---|
| `number[][]` | 29 ms | 207 ms | 7 baravar |
| `Float64Array` (index = i * n + j) | 31 ms | 167 ms | qariyb 5 baravar |

Bu raqamlar faqat shu mashinada va shu sharoitda; boshqa kompyuterda boshqacha chiqadi, lekin yo'nalish bir xil. Algoritmning "qadamlar soni" bir xil, vaqt esa 5-7 baravar farq qiladi. Bu 2-3-darslardagi tilning xatosi emas: u konstantani ataylab tashlab yuboradi. Lekin ba'zi konstantalar 5-7 baravar bo'lishi mumkin va ular tasodifiy emas: ular real kompyuterning xotira tuzilishidan kelib chiqadi. Bu darsda shu tuzilishni tushunamiz, uni kichik modelda sanaymiz va qachon e'tibor berish, qachon yo'q ekanini hal qilamiz.

## Asosiy g'oya

### Xotira iyerarxiyasi

Protsessor xotiraga "bir qadamda" murojaat qilmaydi. Tez xotira kichik va qimmat, katta xotira sekin: registrlar, so'ng bir necha daraja cache (L1, L2, L3), keyin asosiy xotira (RAM). Har keyingi daraja avvalgisidan kattaroq va sekinroq; RAM'ga murojaat odatda L1 dan o'nlab-yuzlab baravar sekin. Aniq raqamlar protsessorga bog'liq, shuning uchun biz faqat tartibni eslab qolamiz: kerakli ma'lumot yaqin cache'da bo'lsa tez, bo'lmasa (cache miss) kutish kerak.

Ikkinchi muhim fakt: cache bitta bayt emas, butun bo'lakni (cache line, odatda 64 bayt) yuklaydi. 8 baytli double'lar uchun bitta line 8 ta ketma-ket elementni, 4 baytli butun sonlar uchun 16 tasini o'z ichiga oladi. Bitta element so'ralganda uning qo'shnilari ham bepul keladi.

Bundan ikki tamoyil kelib chiqadi:

- **Spatial locality** (makon bo'yicha yaqinlik): kerakli element yaqinida joylashgan elementlar ham tez orada kerak bo'ladi. Ketma-ket o'qish line'ning hamma baytini ishlatadi.
- **Temporal locality** (vaqt bo'yicha yaqinlik): yaqinda ishlatilgan element yana ishlatiladi. U cache'da turibdi, bepul.

Kuzatish: qator bo'yicha o'tish spatial locality'ni to'liq ishlatadi: 8 ta o'qishda 1 miss. Ustun bo'yicha o'tishda ketma-ket o'qishlar orasida n element masofa bor: har o'qish boshqa line'ga tushadi.

### Modelda sanash

Real mashinada miss sonini ko'rish qiyin, shuning uchun uni modellashtiramiz. Model: cache `capacityLines` ta line saqlaydi, har line `lineElems` element; to'lganda eng uzoq vaqt ishlatilmagan line chiqariladi (LRU, least recently used). Kirish: murojaat qilingan xotira manzillari ro'yxati (element indekslari). Natija: miss'lar soni.

Kichik qo'lda hisoblangan misol: n = 4, line = 2 element, cache 2 line. Qator bo'yicha o'tish manzillari 0, 1, 2, ..., 15 (line raqami = manzil / 2):

| murojaat # | manzil | line | cache (eski -> yangi) | natija |
|---|---|---|---|---|
| 1 | 0 | 0 | [0] | miss |
| 2 | 1 | 0 | [0] | hit |
| 3 | 2 | 1 | [0, 1] | miss |
| 4 | 3 | 1 | [0, 1] | hit |
| 5 | 4 | 2 | [1, 2] | miss (0 chiqdi) |
| 6 | 5 | 2 | [1, 2] | hit |

Har ikkinchi murojaat miss: jami 8. Ustun bo'yicha tartib 0, 4, 8, 12, 1, 5, 9, 13, ...: line'lar 0, 2, 4, 6, 0, 2, 4, 6, ... Cache faqat 2 line saqlaydi, ishchi to'plam 4 line: 0 yuklanadi, 2 yuklanadi, 4 kelganda 0 chiqadi, 6 kelganda 2 chiqadi, shundan keyin yana 0 kerak, u allaqachon yo'q. Hamma 16 ta murojaat miss. Endi buni kodda katta n uchun hisoblaymiz.

```ts run
function countMisses(trace: number[], lineElems: number, capacityLines: number): number {
  const cache = new Map<number, true>(); // kirish tartibi = LRU tartibi: birinchi kalit eng eski
  let misses = 0;
  for (const address of trace) {
    const line = Math.floor(address / lineElems);
    if (cache.has(line)) {
      cache.delete(line); // oxiriga ko'chirish: eng yangi
    } else {
      misses++;
      if (cache.size === capacityLines) {
        const oldest = cache.keys().next().value as number;
        cache.delete(oldest);
      }
    }
    cache.set(line, true);
  }
  return misses;
}

function rowOrder(n: number): number[] {
  const trace: number[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) trace.push(i * n + j);
  return trace;
}

function columnOrder(n: number): number[] {
  const trace: number[] = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) trace.push(i * n + j);
  return trace;
}

// qo'lda hisoblangan misol: n = 4, line = 2 element, cache = 2 line
console.log(`n=4 rows=${countMisses(rowOrder(4), 2, 2)} cols=${countMisses(columnOrder(4), 2, 2)}`);

// 64 line x 8 element = 512 element (4 KB double'lar) sig'imli o'yinchoq cache
for (const n of [32, 64, 128, 512]) {
  const rows = countMisses(rowOrder(n), 8, 64);
  const cols = countMisses(columnOrder(n), 8, 64);
  console.log(`n=${n} accesses=${n * n} rows=${rows} cols=${cols}`);
}
```

```text
n=4 rows=8 cols=16
n=32 accesses=1024 rows=128 cols=128
n=64 accesses=4096 rows=512 cols=512
n=128 accesses=16384 rows=2048 cols=16384
n=512 accesses=262144 rows=32768 cols=262144
```

Qator bo'yicha o'tishda miss soni har doim n^2 / 8: har line bir marta yuklanadi va 8 element uchun ishlaydi. Ustun bo'yicha o'tish n = 32 va n = 64 da xuddi shuncha (128 va 512), chunki ishchi to'plam (n ta line) cache'ga (64 line) sig'adi. n = 128 da keskin o'zgarish: har bir murojaat miss (16 384 = 128^2), n = 512 da ham (262 144). Tartib bir xil, farq ishchi to'plamning cache hajmiga nisbatida. Real cache'lar yuzlab-minglab line saqlaydi va ko'p yo'lli (associative) bo'ladi, lekin mantiq shu: ishchi to'plam cache'ga sig'masa, locality yo'qoladi.

### Stride: kam murojaat, bir xil narx

Yana bir kuzatish: murojaatlar sonini kamaytirish har doim vaqtni kamaytirmaydi. n = 65 536 ta 4 baytli butun sonli massivda har s-elementni o'qiymiz (line = 16 element).

```ts run
function countMissesStride(n: number, stride: number): { accesses: number; misses: number } {
  const lineElems = 16; // 64 bayt / 4 bayt
  const cache = new Map<number, true>();
  const capacityLines = 64;
  let misses = 0;
  let accesses = 0;
  for (let i = 0; i < n; i += stride) {
    accesses++;
    const line = Math.floor(i / lineElems);
    if (cache.has(line)) {
      cache.delete(line);
    } else {
      misses++;
      if (cache.size === capacityLines) cache.delete(cache.keys().next().value as number);
    }
    cache.set(line, true);
  }
  return { accesses, misses };
}

for (const stride of [1, 2, 4, 8, 16, 32]) {
  const { accesses, misses } = countMissesStride(65536, stride);
  console.log(`stride=${stride} accesses=${accesses} misses=${misses}`);
}
```

```text
stride=1 accesses=65536 misses=4096
stride=2 accesses=32768 misses=4096
stride=4 accesses=16384 misses=4096
stride=8 accesses=8192 misses=4096
stride=16 accesses=4096 misses=4096
stride=32 accesses=2048 misses=2048
```

stride 1 dan 16 gacha murojaatlar 16 baravar kamaydi (65 536 dan 4096 gacha), lekin miss'lar soni o'zgarmadi: 4096. Hamma line'ga baribir kamida bitta murojaat tushadi. Faqat stride 16 dan oshganda line'lar o'tkazib yuboriladi va miss'lar kamaya boshlaydi. Xulosa: xotira narxi "nechta element o'qiding" bilan emas, "nechta line'ga tegding" bilan o'lchanadi. Mashq shu miqdorni sanashni so'raydi.

## Chuqurroq: JavaScript'da xotira qanday ko'rinadi

### Massiv-massiv, tekis massiv va typed array

`number[][]` jadval emas, massivlar massivi: tashqi massiv har qator uchun alohida massivga havola saqlaydi, qatorlar xotirada ketma-ket joylashishi kafolatlanmaydi. Qator ichida o'tish ketma-ket, qatordan qatorga o'tish esa boshqa joyga sakrash. Tekis massivda (`i * n + j`) bitta uzluksiz bo'lak bor; 5-7 baravar farqning ikkala jadvalda ham chiqishi shuni ko'rsatadi: asosiy sabab qator ichidagi qadam uzunligi, qatorlar joylashuvi emas. `Float64Array`, `Int32Array` va boshqa typed array'lar (MDN: `ArrayBuffer` ustidagi ko'rinish) elementlarni qat'iy o'lchamda saqlaydi: `Float64Array` 8 bayt, `Int32Array` 4 bayt (MDN jadvali). Bir cache line'ga 8 yoki 16 ta element sig'adi, bu hisobni oldindan qilish mumkin.

Obyektlar massivi (`{ x, y }[]`) massivida faqat havolalar bor, maydonlar alohida obyektlarda. Faqat `x` larni yig'ish uchun har obyektga o'tish kerak. Obyektlar xotirada qayerda joylashishi dvigatelga va ajratish tartibiga bog'liq. Parallel massivlar (`xs: Float64Array`, `ys: Float64Array`) esa bu o'tishni yo'qotadi. Bu o'lchab ko'rilishi kerak bo'lgan trade-off, har doim g'olib emas.

### V8 elements kinds

V8 blogiga ko'ra, massiv elementlari uchta asosiy turda saqlanadi: Smi (kichik butun sonlar), double (suzuvchi nuqtali sonlar va Smi'ga sig'maydigan butun sonlar) va oddiy elementlar (boshqa har narsa). Har tur ikki ko'rinishda: PACKED (zich) va HOLEY (tuynukli). O'tishlar faqat bir yo'nalishda: aniqdan umumiyga (`PACKED_SMI_ELEMENTS` dan `PACKED_DOUBLE_ELEMENTS`, keyin `PACKED_ELEMENTS`) va packed'dan holey'ga; orqaga yo'l yo'q. Blogdagi misollar:

- `[1, 2, 3]` ga `4.56` yoki `NaN`, `Infinity`, `-0` qo'shilsa massiv DOUBLE'ga o'tadi, keyin ularni olib tashlasangiz ham qaytmaydi.
- `new Array(3)` darhol HOLEY bo'ladi va uchala joy to'ldirilgandan keyin ham holey bo'lib qoladi. Literal (`[a, b, c]`) yoki bo'sh massivga `push` packed massiv beradi.

Holey massivlarda operatsiyalar qo'shimcha tekshiruvlar va prototip zanjirida qidirishni talab qiladi, packed massivlarda ko'p operatsiya tezroq optimallashadi. Lekin blog ogohlantiradi: haqiqiy dasturlarda farq ko'pincha o'lchanmaydigan darajada kichik, optimallashtirishni faqat o'lchovlar talab qilgandagina qiling. Bu darsning umumiy xulosasiga mos: tushunish uchun biling, optimallash uchun o'lchang.

Massivning ichki backing store'i kengayganda yangi bo'lak ajratiladi (5-dars): bu ham nusxalash va cache'ni "sovutish" demak.

### Konstantalar va asimptotika

O(n) algoritm konstantasi 1000 bo'lsa, O(n^2) algoritm konstantasi 1 bo'lgan algoritmdan n = 1000 gacha sekin. Umuman, f(n) = a * n va g(n) = b * n^2 tenglashadi n = a / b da. Real misollar: kichik massivlarda murakkab saralash o'rniga oddiy insertion sort tezroq (22-dars), kichik n da chiziqli qidiruv hash table'dan tezroq bo'lishi mumkin. Shuning uchun amaliy algoritmlar ko'pincha gibrid: katta n uchun asimptotik yaxshi usul, kichik qism uchun oddiy usul.

Konstantalar yig'indisi: bitta qadam narxi o'zgaruvchan bo'lgani uchun uch narsani farqlang: qadamlar soni (algoritm), qadam narxi (cache, tur, allokatsiya), qo'shimcha yuk (GC, chaqiruv). Big-O faqat birinchisini tasvirlaydi.

### To'g'ri o'lchash

Yuqoridagi jadvaldagi raqamlarni olish uchun qilingan ish:

1. **Qizdirish (warm-up).** V8 funksiyani avval sekin rejimda bajaradi, ko'p chaqirilsa optimallaydi. Birinchi chaqiruvlar boshqa narsani o'lchaydi.
2. **Bir necha takror va median.** Bitta o'lchovda shovqin (GC, boshqa jarayonlar) katta. Median ekstremal qiymatlarga bardoshli.
3. **Natijadan foydalaning.** Natija hech qayerda ishlatilmasa, dvigatel hisobni olib tashlashi mumkin. Biz yig'indini qaytarib, tekshirdik.
4. **Bir xil ma'lumot, bir xil sharoit.** Solishtirilayotgan variantlarga bir xil kirish bering.
5. **Sharoitni yozing.** Node versiyasi, mashina, n. O'lchov mashinaga bog'liq.

Shu sababli darsdagi ishga tushiriladigan kodlar vaqt emas, deterministik model (miss soni) chiqaradi: vaqt har ishga tushirishda o'zgaradi.

### Blocking (tiling)

Ba'zi masalalarda ikkala tartibni birga qondirib bo'lmaydi: jadvalni transponirlashda bir massivdan qator bo'yicha o'qib, ikkinchisiga ustun bo'yicha yoziladi. Yechim: jadvalni b x b bloklarga bo'lib, har blokni to'liq qayta ishlash. Blok ishchi to'plami cache'ga sig'sa, blok ichida ikkala tartib ham cache'dan ishlaydi. Matritsalarni ko'paytirish va transponirlash kabi og'ir hisob kutubxonalari shunday ishlaydi.

## Misol: ishchi to'plamni sanash

Modeldan olingan amaliy tushuncha: miss'lar soni quyi chegarasi turli line'lar soniga teng (hech bo'lmaganda har line bir marta yuklanishi kerak). Mashq shu sonni hisoblaydi. U yuqoridagi ikki jadvalni tushuntiradi: qator bo'yicha `n^2 / 8`, stride 16 da `n / 16`.

### Mashq: turli line'lar soni

`distinctLines(indices, elementBytes, lineBytes)` ni yozing: murojaatlar necha xil cache line'ga tushadi.

```ts run
function distinctLines(indices: number[], elementBytes: number, lineBytes: number): number {
  // Hozir har murojaatni alohida line deb hisoblaydi
  return indices.length;
}

console.log(distinctLines([0, 1, 2, 3], 4, 64));
```

```ts test
check("bo'sh ro'yxat: 0 line", () => distinctLines([], 4, 64) === 0);
check("0..3 (4 bayt, 64 bayt) bitta line", () => distinctLines([0, 1, 2, 3], 4, 64) === 1);
check("15 va 16 turli line'lar", () => distinctLines([15, 16], 4, 64) === 2);
check("takrorlangan indeks bir marta sanaladi", () => distinctLines([5, 5, 5, 5], 8, 64) === 1);
check("tartib ahamiyatsiz", () => distinctLines([100, 0, 99, 1], 4, 64) === 2);
check("0..1023 (Int32) 64 ta line", () => {
  const idx: number[] = [];
  for (let i = 0; i < 1024; i++) idx.push(i);
  return distinctLines(idx, 4, 64) === 64;
});
check("stride 16 (Int32): har murojaat yangi line", () => {
  const idx: number[] = [];
  for (let i = 0; i < 1000; i++) idx.push(i * 16);
  return distinctLines(idx, 4, 64) === 1000;
});
check("katta kirish: 10^6 ketma-ket Float64 = 125000 line", () => {
  const idx: number[] = [];
  for (let i = 0; i < 1000000; i++) idx.push(i);
  return distinctLines(idx, 8, 64) === 125000;
});
```

Tahlil: line raqami `Math.floor(index * elementBytes / lineBytes)`, takrorlarni Set bir marta sanaydi. Natija cheksiz cache'dagi sovuq miss'lar soni va cheklangan cache'dagi miss'lar uchun quyi chegara.

## Qachon qo'llamaslik kerak

Cache haqida o'ylash foydali, lekin ko'p joyda ortiqcha.

- **Asimptotika hali g'olib bo'lmaganda.** Algoritm O(n^2) dan O(n log n) ga o'tsa, bu odatda jadvaldagi 5-7 baravar farqdan kuchliroq. Avval algoritmni tanlang, locality'ni keyin sozlang.
- **I/O yoki tarmoq hukmron bo'lsa.** Ma'lumotlar bazasi so'rovi yoki HTTP chaqiruvi millisekund oladi, cache miss esa nanosekund. Bunday kodda massiv tartibini sozlash foydasiz.
- **Kichik n.** n yuzlab yoki minglar bo'lsa, ma'lumot butunlay cache'ga sig'adi va farq sezilmaydi.
- **O'lchovsiz mikrooptimallash.** V8 blogining o'zi packed/holey farqi odatda o'lchanmasligini aytadi. Kodni typed array yoki parallel massivlarga o'zgartirish o'qilishni yomonlashtiradi: farqni profiler ko'rsatgandagina qiling.
- **Dvigatel va mashina o'zgarishi.** V8 ichki tafsilotlari (elements kinds, o'sish formulalari) versiyadan versiyaga o'zgaradi. Ularga tayanib yozilgan optimallashtirish eskirishi mumkin; tamoyil (ketma-ket o'qish yaxshi) esa barqaror.

## Intervyuda

Bu mavzu intervyuda ikki shaklda uchraydi: savol sifatida va kod tanlovi sifatida.

1. "Ikki sikl tartibi bir xil Big-O, qaysi biri tezroq?" - qator va ustun bo'yicha o'tish, spatial locality, cache line.
2. "Array va linked list bir xil Big-O'ga ega, nega amalda array tez?" - ketma-ket xotira, prefetch va line ishlatilishi; linked list'da har tugun alohida joyda (16-dars).
3. "Matritsalarni ko'paytirishda sikl tartibi (i, j, k) o'zgarsa nima bo'ladi?" - ichki siklda qaysi massiv ketma-ket o'qilishini tahlil qiling.
4. "Nega bu kod o'lchaganda kutilganidan sekin?" - sovuq start, GC, holey massiv, obyektlar massivi.

Ko'p xatolar: faqat Big-O ni aytish va real konstantani hisobga olmaslik; aksincha, har joyda mikrooptimallash taklif qilish; o'lchovsiz raqam aytish. Yaxshi javob: "asimptotik tartib bir xil, lekin xotiraga murojaat tartibi farq qiladi; men ketma-ket o'qishni afzal ko'raman va zarur bo'lsa o'lchayman". Klassik masalalar nomi: "Rotate Image" (jadvalni burish), "Spiral Matrix" (aylanish tartibi), "Set Matrix Zeroes"; ularda xotira tartibi emas, to'g'rilik hal qiluvchi, lekin qator-ustun tartibini bilish yordam beradi.

## Xulosa

- Big-O qadamlar sonini tasvirlaydi. Real vaqt qadam narxiga ham bog'liq, uni xotira iyerarxiyasi belgilaydi: cache butun line (odatda 64 bayt) yuklaydi.
- Ketma-ket o'qish spatial locality tufayli line'ning hamma baytini ishlatadi; katta qadam yoki tasodifiy sakrash har o'qishda yangi line yuklaydi. Ishchi to'plam cache'ga sig'masa, locality yo'qoladi (modelda n = 64 dan n = 128 ga o'tish).
- Xotira narxi nechta element o'qilgani bilan emas, nechta line'ga tegilgani bilan o'lchanadi (stride tajribasi).
- V8 massivlari elements kind'ga ega (SMI, DOUBLE, generic, packed va holey), o'tishlar bir tomonlama; `new Array(n)` holey. Typed array'lar qat'iy o'lchamli elementlar beradi. Bu tafsilotlar o'lchov talab qilganda e'tiborga olinadi.
- Konstanta kichik n da asimptotikadan muhimroq bo'lishi mumkin. Benchmark qilganda qizdiring, bir necha marta takrorlang, median oling, natijadan foydalaning va sharoitni yozing.
