---
n: 22
slug: oddiy-saralashlar
title: "Insertion, selection va bubble sort: qachon oddiy yaxshiroq"
summary: "Uch kvadratik saralash: insertion, selection va bubble sort. Har birining invarianti, qo'lda bajarilishi, taqqoslash va ko'chirishlar soni, inversiyalar bilan bog'liqligi (insertion sort Theta(n + inversiyalar)), barqarorlik, adaptivlik va nega kichik massivlarda hamda deyarli saralangan kirishlarda murakkab algoritmlardan yaxshiroq ishlashi."
duration: 50
sources:
  - id: clrs
    note: "2.1 bo'limi (Insertion sort): loop invariant bilan to'g'rilik isboti va tahlil; masalalar qismida bubble sort va inversiyalar"
  - id: sedgewick
    note: "2.1 bo'limi (Elementary Sorts): selection va insertion sort, taqqoslashlar va almashtirishlar soni, qisman tartiblangan massivlarda insertion sort"
  - id: skiena
    note: "Saralash bobidagi selection va insertion sort tahlili: n^2 algoritmlarning o'rni va ulardan foydalanish"
quiz:
  - q: "Insertion sort k ta inversiyaga ega n elementli massivni saralaydi. Taqqoslashlar va ko'chirishlar umumiy soni qanday o'sadi?"
    options:
      - "Theta(n^2): inversiyalar soni qancha bo'lishidan qat'i nazar"
      - "Theta(n + k): har ko'chirish bitta inversiyani tuzatadi"
      - "Theta(k log n): har inversiya o'rni binary search bilan topiladi"
      - "Theta(n log n): har element uchun o'rin alohida qidirib topiladi"
    answer: 1
    explain: "Ichki sikldagi har bir ko'chirish x ni bitta kattaroq elementdan o'tkazadi: bu aynan bitta (kattaroq, x) inversiyani yo'qotadi va yangisini yaratmaydi. Demak ko'chirishlar jami k ta. Har element uchun bitta to'xtatuvchi taqqoslash qo'shiladi: n - 1 ta. Shuning uchun deyarli saralangan (k kichik) kirishda O(n). Theta(n^2) degan javob eng yomon holatni umumlashtiradi, binary search esa boshqa algoritmga, binary insertion sort'ga tegishli (u ko'chirishlarni kamaytirmaydi)."
  - q: "Yozuvlarni xotiraga yozish juda qimmat bo'lgan holat (masalan, flesh-xotira) uchun qaysi sodda algoritm eng kam yozuv qiladi?"
    options:
      - "Bubble sort: faqat qo'shni elementlarni almashtiradi"
      - "Insertion sort: elementni bittalab o'z joyiga suradi"
      - "Merge sort: jami n log n ta yozuv bilan cheklanadi"
      - "Selection sort: ko'pi bilan n - 1 ta almashtirish"
    answer: 3
    explain: "Selection sort har qadamda bitta almashtirish qiladi (eng kichigini o'z o'rniga), jami ko'pi bilan n - 1 ta, taqqoslashlar esa har doim n(n-1)/2. Bubble va insertion sort'da yozuvlar soni inversiyalar soniga teng: kvadratik bo'lishi mumkin. Merge sort n log n ta yozuv qiladi va qo'shimcha massivga ham yozadi."
  - q: "Selection sort [B1, B2, A] massivini saralaydi (B1 va B2 kalitlari teng, A kichikroq). Natija qanday bo'ladi va nega?"
    options:
      - "[A, B2, B1]: almashtirish B1 ni B2 dan keyinga o'tkazadi"
      - "[A, B1, B2]: selection sort teng elementlar tartibini saqlaydi"
      - "[B1, B2, A]: teng kalitlar sabab hech narsa almashtirilmaydi"
      - "[A, B1, B2] yoki [A, B2, B1]: har ishga tushishda tasodifiy"
    answer: 0
    explain: "i = 0 da minimum A (indeks 2), u B1 bilan almashadi: [A, B2, B1]. Keyingi qadamlarda o'zgarish yo'q. B1 va B2 o'rin almashdi, demak selection sort barqaror emas: almashtirish uzoq masofaga sakraydi va teng elementni boshqa teng element ustidan o'tkazadi. Natija tasodifiy emas, aniq."
  - q: "Bubble sort [2, 3, 4, 5, 6, 1] ni saralaydi (erta to'xtash bilan). Nechta o'tishda almashtirish bo'ladi?"
    options:
      - "1 ta: katta elementlar joyida, faqat 1 bir yo'la boshiga o'tadi"
      - "3 ta: har o'tishda 1 ikki o'rin chapga siljib boradi"
      - "5 ta: 1 har o'tishda atigi bitta o'rin chapga siljiydi"
      - "6 ta: har bir element uchun alohida bitta o'tish kerak"
    answer: 2
    explain: "Bubble sort'da katta element bir o'tishda butun massiv bo'ylab o'ngga uchib boradi, kichik element esa faqat bitta o'rin chapga siljiydi (har o'tishda bir marta qo'shni bilan almashadi). 1 beshinchi o'rindan boshiga yetishi uchun 5 o'tish kerak, shuning uchun taqqoslashlar 5 + 4 + 3 + 2 + 1 = 15 ta. Insertion sort bu kirishda 9 ta taqqoslash qiladi. Bu 'toshbaqa' muammosi."
  - q: "n = 100 ta turli element tasodifiy tartibda. Inversiyalar soni o'rtacha qancha?"
    options:
      - "100 * log2(100), taxminan 664: saralash darajalari soni"
      - "100 * 99 / 4 = 2475: juftlik 1/2 ehtimol bilan inversiya"
      - "100 * 99 / 2 = 4950: har juftlik inversiya hisoblanadi"
      - "100 / 2 = 50: elementlarning yarmi o'z joyida turmaydi"
    answer: 1
    explain: "Har bir (i, j) juftligi uchun a[i] > a[j] va a[i] < a[j] teng ehtimolli (turli elementlar, tasodifiy tartib), shuning uchun inversiya bo'lish ehtimoli 1/2. Juftliklar C(100, 2) = 4950, kutilgani 4950 / 2 = 2475. 4950 faqat teskari saralangan massivda. Demak tasodifiy kirishda insertion sort eng yomon holatning yarmiga yaqinini bajaradi, lekin baribir kvadratik."
  - q: "Insertion sort ichki siklidagi shart `a[j] > x` o'rniga `a[j] >= x` yozildi. Nima o'zgaradi?"
    options:
      - "Natija saralangan, lekin barqarorlik yo'qoladi va ko'chirish ortadi"
      - "Teng elementlar uchraganda ichki sikl cheksiz aylanib qoladi"
      - "Hech narsa: teng elementlarni surish natijaga ham, tartibga ham ta'sir qilmaydi"
      - "Teng elementlar bo'lsa, natija noto'g'ri tartibda qoladi"
    answer: 0
    explain: "`>=` bilan x teng elementlarni ham ortiga qoldirib o'tadi: x endi teng elementlarning oldiga tushadi va ularning nisbiy tartibi teskari bo'ladi. Saralanganlik buzilmaydi (teng elementlar baribir yonma-yon), sikl ham tugaydi, lekin barqarorlik yo'qoladi va ko'chirishlar soni inversiyalardan ko'p bo'ladi. Aynan shu xato mashqning starter'ida."
task:
  title: "Barqaror insertion sort va ko'chirishlar soni"
  prompt: |
    `insertionSortRecords(records)` funksiyasini yozing: `records` massivini `key` bo'yicha o'sish tartibida **joyida** (in place) saralasin, barqaror bo'lsin va bajarilgan **ko'chirishlar soni**ni (ichki sikldagi har bir surilish) qaytarsin.

    Yozuv: `{ key: number; id: number }`. Teng `key`li yozuvlar boshlang'ich nisbiy tartibini saqlashi shart.

    Ko'chirishlar soni `key` bo'yicha qat'iy inversiyalar soniga teng (i < j va `records[i].key > records[j].key` juftliklar). Teng kalitlar inversiya emas.

    Cheklovlar: 0 <= n <= 100 000. Deyarli saralangan kirishlarda (kam inversiya) yechim O(n + inversiyalar) ishlashi kerak.

    Misollar:
    - keys = [3, 1, 2] -> saralangan [1, 2, 3], ko'chirishlar 2
    - keys = [2, 2, 2] -> o'zgarmaydi, ko'chirishlar 0
    - keys = [5, 1, 4, 1] -> id tartibi [1, 3, 2, 0] (key=1 yozuvlar 1, 3 tartibida), ko'chirishlar 4
  lang: ts
  starter: |
    type Rec = { key: number; id: number };

    function insertionSortRecords(records: Rec[]): number {
      let shifts = 0;
      for (let i = 1; i < records.length; i++) {
        const current = records[i];
        let j = i - 1;
        // Xato: teng kalitlar ham suriladi
        while (j >= 0 && records[j].key >= current.key) {
          records[j + 1] = records[j];
          j--;
          shifts++;
        }
        records[j + 1] = current;
      }
      return shifts;
    }

    const demo: Rec[] = [3, 1, 2].map((key, id) => ({ key, id }));
    console.log(insertionSortRecords(demo), demo.map((r) => r.key).join(" "));
  solution: |
    type Rec = { key: number; id: number };

    function insertionSortRecords(records: Rec[]): number {
      let shifts = 0;
      for (let i = 1; i < records.length; i++) {
        const current = records[i];
        let j = i - 1;
        // Faqat qat'iy kattalarni suramiz: teng kalitlar o'rnida qoladi
        while (j >= 0 && records[j].key > current.key) {
          records[j + 1] = records[j];
          j--;
          shifts++;
        }
        records[j + 1] = current;
      }
      return shifts;
    }

    const demo: Rec[] = [3, 1, 2].map((key, id) => ({ key, id }));
    console.log(insertionSortRecords(demo), demo.map((r) => r.key).join(" "));
  solutionNotes: |
    - G'oya: invariant: har iteratsiya boshida `records[0..i-1]` saralangan. `current` ni o'zidan qat'iy katta elementlar ortiga o'tkazib, bo'shagan joyga qo'yamiz.
    - Barqarorlik: shartda `>` (qat'iy). `>=` bo'lsa `current` teng kalitli elementlarning oldiga tushadi va ularning tartibi teskari bo'ladi. Ko'chirishlar soni ham ortadi.
    - Ko'chirishlar soni: har surilish aynan bitta (kattaroq, current) inversiyani yo'qotadi, shuning uchun jami qat'iy inversiyalar soniga teng.
    - Murakkablik: vaqt Theta(n + inversiyalar): eng yomon holatda O(n^2), saralangan kirishda O(n). Xotira O(1).
    - Nozik joy: `records[j + 1] = current` sikldan keyin ham bajariladi (hech narsa surilmasa ham `current` o'z joyiga yoziladi).
  checklist:
    - "[3, 1, 2] uchun 2 ta ko'chirish va [1, 2, 3] tartibi qaytadi"
    - "Teng kalitlar o'z nisbiy tartibini saqlaydi (barqaror)"
    - "Hamma kalit teng bo'lsa 0 ta ko'chirish qaytadi"
    - "Teskari saralangan n elementda n(n-1)/2 ta ko'chirish qaytadi"
    - "100 000 elementli deyarli saralangan massiv tez saralanadi"
---

## Muammo

Reyting jadvalida 1000 ta o'yinchi bor, ular ball bo'yicha tartiblangan. Har soniyada bitta o'yinchining balli o'zgaradi va jadvalni qayta tartiblash kerak. Eng oddiy yechim: har safar butun massivni `sort` bilan saralash, O(n log n). Lekin kirish deyarli saralangan: faqat bitta element o'z joyidan chiqqan. Bunday kirishda to'liq saralash ortiqcha ish qiladi.

Boshqa vaziyat: merge sort yoki quick sort rekursiyasi pastga tushib, 8-10 elementli bo'laklarga yetadi. Bunday bo'lakni rekursiv chaqiruv, qo'shimcha massiv va murakkab mantiq bilan saralash ularning o'zini saralashdan qimmatroq.

Ikkala holatda ham eng oddiy kvadratik algoritmlar yutadi. Qachon va nega, shuni bu darsda ko'ramiz. Quyida uchala algoritm (insertion, selection, bubble) to'rt xil kirishda nechta taqqoslash va nechta ko'chirish qilishini sanaydi. n = 1000, tasodifiy sonlar o'z seed'li generatordan.

```ts run
type Stats = { comparisons: number; moves: number };

function insertionSort(input: number[]): Stats {
  const a = [...input];
  const stats: Stats = { comparisons: 0, moves: 0 };
  for (let i = 1; i < a.length; i++) {
    const x = a[i];
    let j = i - 1;
    while (j >= 0) {
      stats.comparisons++;
      if (a[j] <= x) break;
      a[j + 1] = a[j];
      stats.moves++;
      j--;
    }
    a[j + 1] = x;
  }
  return stats;
}

function selectionSort(input: number[]): Stats {
  const a = [...input];
  const stats: Stats = { comparisons: 0, moves: 0 };
  for (let i = 0; i < a.length - 1; i++) {
    let min = i;
    for (let j = i + 1; j < a.length; j++) {
      stats.comparisons++;
      if (a[j] < a[min]) min = j;
    }
    if (min !== i) {
      [a[i], a[min]] = [a[min], a[i]];
      stats.moves++;
    }
  }
  return stats;
}

function bubbleSort(input: number[]): Stats {
  const a = [...input];
  const stats: Stats = { comparisons: 0, moves: 0 };
  let end = a.length - 1;
  let swapped = true;
  while (swapped && end > 0) {
    swapped = false;
    for (let j = 0; j < end; j++) {
      stats.comparisons++;
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        stats.moves++;
        swapped = true;
      }
    }
    end--;
  }
  return stats;
}

// Seed'li generator
let seed = 12345;
function rand(max: number): number {
  seed = (seed * 48271) % 2147483647;
  return seed % max;
}

const n = 1000;
const random = Array.from({ length: n }, () => rand(100000));
const sorted = [...random].sort((x, y) => x - y);
const reversed = [...sorted].reverse();
const nearly = [...sorted];
for (let k = 0; k < 10; k++) {
  const i = rand(n - 1);
  [nearly[i], nearly[i + 1]] = [nearly[i + 1], nearly[i]];
}

const inputs: [string, number[]][] = [
  ["tasodifiy", random],
  ["saralangan", sorted],
  ["teskari", reversed],
  ["deyarli saralangan", nearly],
];
const algos: [string, (a: number[]) => Stats][] = [
  ["insertion", insertionSort],
  ["selection", selectionSort],
  ["bubble", bubbleSort],
];
for (const [inputName, data] of inputs) {
  for (const [algoName, sort] of algos) {
    const s = sort(data);
    console.log(`${inputName} ${algoName}: taqqoslash=${s.comparisons} ko'chirish=${s.moves}`);
  }
}
```

```text
tasodifiy insertion: taqqoslash=250308 ko'chirish=249314
tasodifiy selection: taqqoslash=499500 ko'chirish=994
tasodifiy bubble: taqqoslash=498680 ko'chirish=249314
saralangan insertion: taqqoslash=999 ko'chirish=0
saralangan selection: taqqoslash=499500 ko'chirish=0
saralangan bubble: taqqoslash=999 ko'chirish=0
teskari insertion: taqqoslash=499500 ko'chirish=499497
teskari selection: taqqoslash=499500 ko'chirish=501
teskari bubble: taqqoslash=499500 ko'chirish=499497
deyarli saralangan insertion: taqqoslash=1009 ko'chirish=10
deyarli saralangan selection: taqqoslash=499500 ko'chirish=10
deyarli saralangan bubble: taqqoslash=1997 ko'chirish=10
```

Uch naqsh ko'zga tashlanadi. Selection sort hamma kirishda taqqoslashlar soni bir xil: 499 500 = 1000 * 999 / 2, kirish tuzilishini ko'rmaydi. Insertion va bubble sort saralangan kirishda atigi 999 taqqoslash qiladi, deyarli saralangan kirishda ham 1000 atrofida (insertion) yoki 2000 atrofida (bubble). Va tasodifiy kirishda insertion va bubble ko'chirishlari soni bir xil (249 314), selection'ning ko'chirishlari esa 994 ta. Keyingi bo'limlarda shularni tushuntiramiz.

## Asosiy g'oya

### Insertion sort

Qo'lda karta teradigan odamni tasavvur qiling: chap qo'lida tartiblangan kartalar, o'ng qo'lidan yangi kartani olib, chapdagilar orasida o'z joyiga qo'yadi. Algoritm xuddi shu.

**Invariant:** `i`-iteratsiya boshida `a[0..i-1]` o'sha elementlarning saralangan ro'yxati. `a[i]` ni olamiz (`x`), undan katta elementlarni bittadan o'ngga suramiz, bo'shagan joyga `x` ni qo'yamiz. Endi `a[0..i]` saralangan. `i = n - 1` dan keyin hamma massiv saralangan (7-dars: invariant orqali isbot).

Qo'lda bajarish, `[5, 2, 4, 6, 1, 3]`:

| i | x | surilganlar | massiv | ko'chirishlar |
|---|---|---|---|---|
| 1 | 2 | 5 | 2 5 4 6 1 3 | 1 |
| 2 | 4 | 5 | 2 4 5 6 1 3 | 1 |
| 3 | 6 | yo'q | 2 4 5 6 1 3 | 0 |
| 4 | 1 | 6, 5, 4, 2 | 1 2 4 5 6 3 | 4 |
| 5 | 3 | 6, 5, 4 | 1 2 3 4 5 6 | 3 |

Jami 9 ta ko'chirish. 3-qadamda 6 hech narsa surmadi: u allaqachon chap qismdagi eng kattasi. Shuni ko'ring: ko'chirishlar soni 9, boshlang'ich massivdagi inversiyalar soniga teng. Inversiya, i < j va a[i] > a[j] bo'lgan juftlik. Bu massivda ular: (5,2), (5,4), (5,1), (5,3), (2,1), (4,1), (4,3), (6,1), (6,3): ham 9 ta. Bu tasodif emas, quyida isbotlaymiz.

### Selection sort

**Invariant:** `i`-iteratsiya boshida `a[0..i-1]` butun massivdagi eng kichik `i` ta element, allaqachon yakuniy tartibda. Qolgan `a[i..n-1]` dan eng kichigini topamiz va `a[i]` bilan almashtiramiz.

Xuddi shu massivda: i = 0: eng kichik 1 (indeks 4), 5 bilan almashtiramiz: `1 2 4 6 5 3`. i = 1: 2 o'rnida, almashtirish yo'q. i = 2: eng kichik 3 (indeks 5), 4 bilan almashtiramiz: `1 2 3 6 5 4`. i = 3: eng kichik 4 (indeks 5), 6 bilan: `1 2 3 4 5 6`. Jami 3 ta almashtirish. Har qadamda qolgan qismni to'liq ko'rib chiqish shart (minimum qayerdaligini oldindan bilmaymiz), shuning uchun taqqoslashlar (n-1) + (n-2) + ... + 1 = n(n-1)/2, kirishdan qat'i nazar.

Selection sort barqaror emas. `[B1, B2, A]` da B1 va B2 teng, A kichik. i = 0 da A (indeks 2) B1 bilan almashadi: `[A, B2, B1]`. Teng elementlar o'rin almashdi. Sabab: almashtirish uzoq masofaga sakraydi va oradagi teng elementlar ustidan o'tadi.

### Bubble sort

Qo'shni juftliklarni chapdan o'ngga ko'rib chiqamiz va noto'g'ri tartibdagisini almashtiramiz. Bir o'tishdan keyin eng katta element oxirgi o'ringa "ko'pik kabi" chiqadi. **Invariant:** `k`-o'tishdan keyin eng katta `k` element yakuniy joyida. Almashtirish bo'lmagan o'tish massiv saralanganini bildiradi: shu yerda to'xtaymiz (erta to'xtash). Yuqoridagi kodda `end` har o'tishda kamayadi, chunki oxirgi element allaqachon joyida.

Teng elementlar uchun `a[j] > a[j + 1]` (qat'iy) ishlatilsa almashtirish bo'lmaydi, shuning uchun bubble sort barqaror. Bubble sort'ning kamchiligi: kichik element faqat bitta o'rin chapga siljiydi. `[2, 3, 4, 5, 6, 1]` ni olaylik: 1 boshiga yetishi uchun 5 o'tish kerak va taqqoslashlar 5 + 4 + 3 + 2 + 1 = 15 ta. Insertion sort xuddi shu kirishda 9 ta taqqoslash qiladi (5 ta ko'chirish, ikkala algoritmda ham). Bu "toshbaqa" muammosi: katta elementlar tez uchadi, kichiklari sekin siljiydi.

## Chuqurroq: inversiyalar nega hamma narsani aniqlaydi

### Insertion sort uchun isbot

Inversiya: i < j va a[i] > a[j]. Teskari saralangan massivda hamma C(n, 2) = n(n-1)/2 juftlik inversiya, saralangan massivda 0.

**Tasdiq:** insertion sort'dagi ko'chirishlar soni boshlang'ich inversiyalar soniga teng.

Isbot. Ichki sikldagi har bir ko'chirishda `x = a[i]` bitta kattaroq elementdan o'tadi. x ning chapidagi tartiblangan qismda x dan katta har element x bilan inversiya hosil qilgan edi; x ularning hammasidan o'tgach, bu inversiyalarning hammasi yo'qoladi. Chap qismning o'z ichidagi tartibi o'zgarmaydi (hammasi bir joyga suriladi), shuning uchun yangi inversiya paydo bo'lmaydi. Har ko'chirish aynan bitta inversiyani tuzatadi, demak jami ko'chirishlar soni boshlang'ich inversiyalar soniga teng. Yuqoridagi qo'lda hisoblashda 9 = 9. ∎

Taqqoslashlar: har `i` uchun ko'chirishlar soni + yana bitta taqqoslash (to'xtatuvchi, agar sikl indeks 0 gacha yetmasa). Demak taqqoslashlar <= (n - 1) + inversiyalar. Birgalikda vaqt **Theta(n + k)**, k inversiyalar soni. Saralangan kirishda k = 0, vaqt n (kodda 999 taqqoslash). Teskari kirishda k = n(n-1)/2, vaqt n^2.

Tasodifiy kirish uchun: turli elementlar tasodifiy tartibda bo'lsa, har bir (i, j) juftligi uchun a[i] > a[j] va a[i] < a[j] teng ehtimolli, ya'ni inversiya bo'lish ehtimoli 1/2. Kutilgan inversiyalar C(n, 2) / 2 = n(n-1)/4. n = 1000 da 249 750, kodda 249 314. Farq tasodifiy tebranish doirasida: inversiyalar sonining standart og'ishi bu n da 5000 dan oshadi. Demak tasodifiy kirishda insertion sort eng yomon holatning yarmini qiladi, lekin baribir Theta(n^2). n = 100 000 da bu 2.5 milliardga yaqin ko'chirish (n(n-1)/4 = 2 499 975 000).

### Bubble va selection sort

**Bubble sort.** Har almashtirish qo'shni noto'g'ri juftlikni to'g'rilaydi: bitta inversiyani yo'qotadi va boshqasini yaratmaydi. Demak bubble sort ham aynan inversiyalar soniga teng almashtirish qiladi (kodda ikkala algoritmning ko'chirishlari 249 314). Lekin bir almashtirish uchta yozuv, insertion'ning bir surilishi esa bitta yozuv. Bundan tashqari, bubble sort butun massiv bo'ylab yurib "toshbaqa" elementlarni kutadi. Hamma jihatdan insertion sort'dan yomonroq yoki teng. Bubble sort asosan tarixiy va o'quv misol sifatida qoladi.

**Selection sort.** Ko'chirishlar soni ko'pi bilan n - 1, lekin taqqoslashlar har doim n(n-1)/2. Selection sort adaptiv emas: saralangan massivni ham to'liq vaqtda "saralaydi" (kodda 499 500 taqqoslash). Faqat yozuv narxi taqqoslash narxidan juda yuqori bo'lgan holatlarda foydali (masalan, yozish soni cheklangan flesh-xotira yoki juda katta yozuvlarni ko'chirish). Boshqa hamma holatda insertion sort afzal.

### Binary insertion sort

Insertion sort chap qism saralanganini bilgani uchun x ning o'rnini binary search (28-dars) bilan topish mumkin: taqqoslashlar O(log i) ga tushadi, jami O(n log n). Lekin elementlarni surish baribir O(i), shuning uchun yozuvlar soni o'zgarmaydi: eng yomon holatda O(n^2). Kalitlarni taqqoslash qimmat bo'lsa (masalan, murakkab comparator), bu foydali. Aynan shu variant TimSort'da qisqa run'larni to'ldirish uchun ishlatiladi (25-dars; CPython'dagi `listsort.txt` stable binary insertion sort deb yozadi).

### Kichik n da nega oddiy yutadi

Taqqoslashlar sonini solishtiraylik. Quyidagi kod tasodifiy massivlarda 300 marta insertion sort va oddiy merge sort (23-dars) taqqoslashlarini sanab o'rtachasini chiqaradi.

```ts run
let seed = 2024;
function rand(max: number): number {
  seed = (seed * 48271) % 2147483647;
  return seed % max;
}

function insertionComparisons(input: number[]): number {
  const a = [...input];
  let count = 0;
  for (let i = 1; i < a.length; i++) {
    const x = a[i];
    let j = i - 1;
    while (j >= 0) {
      count++;
      if (a[j] <= x) break;
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = x;
  }
  return count;
}

function mergeComparisons(input: number[]): number {
  let count = 0;
  function sort(a: number[]): number[] {
    if (a.length <= 1) return a;
    const mid = a.length >> 1;
    const left = sort(a.slice(0, mid));
    const right = sort(a.slice(mid));
    const out: number[] = [];
    let i = 0;
    let j = 0;
    while (i < left.length && j < right.length) {
      count++;
      if (left[i] <= right[j]) out.push(left[i++]);
      else out.push(right[j++]);
    }
    while (i < left.length) out.push(left[i++]);
    while (j < right.length) out.push(right[j++]);
    return out;
  }
  sort(input);
  return count;
}

const trials = 300;
for (const n of [4, 8, 16, 32, 64]) {
  let insertionTotal = 0;
  let mergeTotal = 0;
  for (let t = 0; t < trials; t++) {
    const data = Array.from({ length: n }, () => rand(1000000));
    insertionTotal += insertionComparisons(data);
    mergeTotal += mergeComparisons(data);
  }
  console.log(`n=${n} insertion=${(insertionTotal / trials).toFixed(1)} merge=${(mergeTotal / trials).toFixed(1)}`);
}
```

```text
n=4 insertion=4.9 merge=4.7
n=8 insertion=19.4 merge=15.7
n=16 insertion=72.8 merge=45.6
n=32 insertion=274.2 merge=121.2
n=64 insertion=1064.2 merge=305.0
```

Taqqoslashlar soni bo'yicha merge sort n = 8 dan boshlab yutadi va farq n bilan o'sadi (n = 64 da 1064 ga 305). Lekin vaqt faqat taqqoslashlardan iborat emas: merge sort har chaqiruvda yangi massiv ajratadi, rekursiya ochadi, ko'p yozadi. Insertion sort esa joyida ishlaydi, ichki sikli qisqa va xotira bo'ylab ketma-ket yuradi (6-dars: cache). Shu sabab real kutubxonalar kichik bo'laklarni insertion sort'ga beradi. Misol: V8'ning eski quick sort implementatsiyasi uzunligi 10 dan kichik bo'laklarni insertion sort bilan saralagan (V8 blogi). Aniq chegara (10, 16, 32) kompyuter, til va kalit turiga bog'liq va o'lchov bilan topiladi, nazariya uni aytib bermaydi.

## Misol: barqaror insertion sort

Saralashni yozing va ko'chirishlar sonini qaytaring. Mashqning g'oyasi yuqoridagi tasdiq: ko'chirishlar soni qat'iy inversiyalar soniga teng, shartdagi bitta belgi (`>` yoki `>=`) esa barqarorlikni hal qiladi.

### Mashq: barqaror insertion sort

Starter ichki sikl shartida `>=` ishlatadi. Natija saralangan, lekin teng kalitli yozuvlar teskari tartibda chiqadi va ko'chirishlar soni inversiyalardan ko'p.

```ts run
type Rec = { key: number; id: number };

function insertionSortRecords(records: Rec[]): number {
  let shifts = 0;
  for (let i = 1; i < records.length; i++) {
    const current = records[i];
    let j = i - 1;
    // Xato: teng kalitlar ham suriladi
    while (j >= 0 && records[j].key >= current.key) {
      records[j + 1] = records[j];
      j--;
      shifts++;
    }
    records[j + 1] = current;
  }
  return shifts;
}

const demo: Rec[] = [3, 1, 2].map((key, id) => ({ key, id }));
console.log(insertionSortRecords(demo), demo.map((r) => r.key).join(" "));
```

```ts test
const mk = (keys: number[]): Rec[] => keys.map((key, id) => ({ key, id }));
const idsOf = (list: Rec[]) => list.map((r) => r.id).join(" ");
check("[3, 1, 2]: 2 ta ko'chirish va tartib 1 2 3", () => {
  const r = mk([3, 1, 2]);
  return insertionSortRecords(r) === 2 && r.map((x) => x.key).join(" ") === "1 2 3";
});
check("barqarorlik: teng kalitlar nisbiy tartibi saqlanadi", () => {
  const r = mk([5, 1, 4, 1]);
  insertionSortRecords(r);
  return idsOf(r) === "1 3 2 0";
});
check("[5, 1, 4, 1] uchun 4 ta ko'chirish (qat'iy inversiyalar)", () => insertionSortRecords(mk([5, 1, 4, 1])) === 4);
check("hamma kalit teng: 0 ta ko'chirish va tartib o'zgarmaydi", () => {
  const r = mk([2, 2, 2, 2]);
  return insertionSortRecords(r) === 0 && idsOf(r) === "0 1 2 3";
});
check("bo'sh va bitta element", () => insertionSortRecords([]) === 0 && insertionSortRecords(mk([7])) === 0);
check("teskari saralangan n = 2000: n(n-1)/2 ta ko'chirish", () => {
  const n = 2000;
  const r = mk(Array.from({ length: n }, (_, i) => n - i));
  return insertionSortRecords(r) === (n * (n - 1)) / 2 && r[0].key === 1 && r[n - 1].key === n;
});
check("100 000 elementli deyarli saralangan massiv tez saralanadi", () => {
  const n = 100000;
  const keys = Array.from({ length: n }, (_, i) => i);
  for (let k = 0; k < 20; k++) {
    const i = k * 4000 + 7;
    [keys[i], keys[i + 1]] = [keys[i + 1], keys[i]];
  }
  const r = mk(keys);
  const start = Date.now();
  const shifts = insertionSortRecords(r);
  return shifts === 20 && r.every((x, i) => x.key === i) && Date.now() - start < 1000;
});
```

Yechimda faqat bitta belgi o'zgaradi: `>=` o'rniga `>`. Shundan keyin `current` teng elementlarga yetganda to'xtaydi va ularning orqasiga tushadi, nisbiy tartib saqlanadi. Ko'chirishlar soni endi qat'iy inversiyalar soniga teng: `[5, 1, 4, 1]` da to'rtta inversiya bor: 5 > 1 (birinchi 1 bilan), 5 > 4, 5 > 1 (ikkinchi 1 bilan), 4 > 1; ikki birlik o'zaro teng, inversiya emas. Oxirgi test 100 000 elementli deyarli saralangan massivda 20 ta ko'chirish qilishini va tez ishlashini tekshiradi: n + k ning amaldagi ko'rinishi.

## Qachon qo'llamaslik kerak

- **Katta tasodifiy kirish.** n = 100 000 da insertion sort o'rtacha 2.5 milliard ko'chirish qiladi, merge sort yoki o'rnatilgan `sort` esa bir necha million. O(n^2) algoritmni n 1000-5000 dan oshgan joyda hech qachon qo'llamang, agar kirish tuzilishi aniq yaxshi bo'lmasa.
- **Kirish tuzilishini bilmasangiz.** Insertion sort'ning O(n + k) afzalligi k kichik bo'lgandagina. Foydalanuvchi yuklagan ma'lumot yoki teskari tartibda kelgan ro'yxat kvadratik vaqtga olib keladi, bu hujum vektori ham bo'lishi mumkin (sekin kirish orqali xizmatni to'xtatish).
- **Bubble sort.** Real kodda deyarli hech qachon: u insertion sort'dan yomonroq yoki teng. Intervyuda uni "bilaman, lekin ishlatmayman" darajasida tushuntirish yetarli.
- **Selection sort.** Faqat yozuv narxi taqqoslashdan keskin yuqori bo'lsa. Barqaror emas va adaptiv emas.
- **O'rnatilgan `sort` bor joyda.** Ko'p hollarda `Array.prototype.sort` TimSort bilan (25-dars) kichik massivlarni ham, deyarli saralanganlarini ham yaxshi hal qiladi: o'zingiz yozmang.
- **Linked list.** Insertion sort uchun list'da joy topish O(n) va ko'chirish kerak emas (havolani ulash yetadi), lekin baribir O(n^2). List saralash uchun merge sort afzal (17- va 23-dars).

## Intervyuda

Bu mavzu intervyuda uch xil ko'rinishda keladi.

1. **"Insertion sort'ni yozing va tahlil qiling."** Invariantni ayting ("chap qism saralangan"), eng yaxshi (O(n)) va eng yomon (O(n^2)) holatni va qaysi kirishlar ularga mos kelishini ayting, barqarorligini tushuntiring. Inversiya bilan bog'lang: bu javobingizni darslikdagi darajaga ko'taradi.
2. **"Qaysi sodda saralash qachon yaxshi?"** Deyarli saralangan kirish: insertion. Yozuv qimmat: selection. Kichik bo'laklar (rekursiv saralash ichida): insertion. Bubble sort uchun yaxshi holat topish qiyin.
3. **Linked list va massiv varianti.** "Insertion Sort List" masalasi nomi bilan mashhur: bir bog'langan ro'yxatni insertion sort bilan saralash, sentinel tugun (16-dars) bilan.

Ko'p uchraydigan xatolar:

- Ichki sikl shartida `>=` yozib barqarorlikni buzish yoki `j >= 0` tekshiruvini unutib indeksdan chiqib ketish.
- `x = a[i]` ni saqlamasdan surishni boshlab, qiymatni yo'qotish.
- Bubble sort'da erta to'xtashni unutib, saralangan kirishda ham O(n^2) vaqt sarflash.
- Selection sort'ni "barqaror" deb aytish: yuqoridagi `[B1, B2, A]` qarshi misol.
- "Sort Colors" masalasi (faqat uch qiymat) uchun ham ba'zan insertion yoki selection yoziladi; bu yerda bir o'tishli partition (24-dars) kerak.

## Xulosa

- Insertion sort chap qismni saralangan ushlab turadi va har yangi elementni o'z joyiga suradi. Vaqti Theta(n + k), k inversiyalar soni: ko'chirishlar soni aynan k.
- Selection sort har qadamda eng kichigini topib joyiga almashtiradi: taqqoslash har doim n(n-1)/2, almashtirish ko'pi bilan n - 1. Barqaror emas, adaptiv emas.
- Bubble sort qo'shni almashtirishlar bilan ishlaydi: almashtirishlar soni inversiyalarga teng, lekin har almashtirish qimmatroq va kichik elementlar sekin siljiydi. Insertion sort undan yomon emas: yo teng, yo yaxshiroq.
- Kvadratik saralashlar kichik n da va deyarli saralangan kirishda yutadi, chunki ular joyida ishlaydi, konstantasi kichik va rekursiyasiz. Kutubxonalar shu sabab kichik bo'laklarni insertion sort'ga beradi.
- Tasodifiy n elementda kutilgan inversiyalar n(n-1)/4: katta n da insertion sort kvadratik, shuning uchun uni faqat kichik yoki deyarli saralangan kirishda ishlating.
