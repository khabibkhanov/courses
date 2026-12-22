---
n: 23
slug: merge-sort
title: "Merge sort va divide and conquer"
summary: "Divide and conquer sxemasi (bo'l, hal qil, birlashtir) va merge sort: ikki saralangan ro'yxatni chiziqli vaqtda birlashtirish, rekursiya daraxti, T(n) = 2T(n/2) + Theta(n) dan Theta(n log n), qo'shimcha buffer, barqarorlik sharti, bottom-up variant, sodda optimizatsiyalar, linked list va tashqi saralashdagi o'rni."
duration: 55
sources:
  - id: clrs
    note: "2.3 bo'limi (Designing algorithms): divide-and-conquer paradigmasi, Merge protsedurasi va uning invarianti, merge sort tahlili; rekurrent tenglama bilan Theta(n log n)"
  - id: sedgewick
    note: "2.2 bo'limi (Mergesort): top-down va bottom-up variantlar, qo'shimcha massivli birlashtirish, taqqoslashlar soni chegaralari, barqarorlik"
  - id: erickson
    note: "Recursion va divide-and-conquer bobi: merge sort rekursiv tuzilishi va rekurrent tenglamasi"
quiz:
  - q: "Birlashtirishda ikki elementning kaliti teng bo'lsa, barqaror merge sort qaysi qoidadan foydalanadi?"
    options:
      - "O'ngdagisini oladi: o'ng yarmi keyin kelgani uchun ustun"
      - "Farqi yo'q: barqarorlikni rekursiya tuzilishi o'zi ta'minlaydi"
      - "Ikkalasidan bittasini oladi, ikkinchisini takror deb tashlaydi"
      - "Chapdagisini oladi: u kirishda oldin kelgan, tartib saqlanadi"
    answer: 3
    explain: "Chap yarmi massivda o'ng yarmidan oldin turgan. Teng kalitda chapdagini oldin yozsak, teng elementlarning boshlang'ich nisbiy tartibi saqlanadi. O'ngdagini olish teng elementlarni teskari tartibga tushiradi (mashqdagi starter shunday). Rekursiya tuzilishi barqarorlikni o'zi kafolatlamaydi: bitta noto'g'ri taqqoslash (`<` o'rniga `<=`) uni buzadi."
  - q: "n = 1 000 000 uchun top-down merge sort rekursiyasi nechta daraja chuqurlikka tushadi (barg darajasini hisobga olmasdan, bo'linishlar)?"
    options:
      - "10: log2(1 000 000) ikkiga bo'linadi, ikki tomon bor"
      - "20: log2(1 000 000) = 19.9, yuqoriga yaxlitlanadi"
      - "1000: daraja soni 1 000 000 ning kvadrat ildiziga teng"
      - "500 000: har daraja ikkita elementni bitta juftlaydi"
    answer: 1
    explain: "Har bo'linishda masala hajmi ikki baravar kamayadi. 2^19 = 524 288 < 1 000 000 <= 2^20 = 1 048 576, demak 20 ta daraja. Shu sabab rekursiya steki muammo emas (JS'da bir necha ming kadr chegarasidan ancha past) va umumiy ish 20 ta daraja * har darajada n. 500 000 va 1000 chiziqli yoki kvadrat ildiz tartibidagi chuqurlik, merge sort'da bunday emas."
  - q: "Uzunligi 5 va 6 bo'lgan ikkita saralangan massivni birlashtirishda eng ko'pi bilan nechta taqqoslash bo'ladi?"
    options:
      - "11: n + m, har bir element uchun bittadan taqqoslash"
      - "10: n + m - 1, oxirgi element taqqoslashsiz ko'chadi"
      - "30: n * m, har element ikkinchisining hammasi bilan"
      - "5: min(n, m), kalta massiv tugagach ish to'xtaydi"
    answer: 1
    explain: "Har taqqoslash bitta elementni chiqishga yozadi. Bitta massiv tugashi bilan qolgani taqqoslashsiz ko'chiriladi, shuning uchun taqqoslashlar n + m - 1 = 10 dan oshmaydi (eng yomon holat: massivlar navbatma-navbat chiqadi). Eng yaxshi holatda min(n, m) = 5: bir massivning hamma elementi ikkinchisidan kichik. 11 hamma elementlar taqqoslashga muhtoj deb o'ylaydi, 30 esa har juftlikni (5 * 6) solishtiradi."
  - q: "Nega merge sort'ni oddiy usulda joyida (O(1) qo'shimcha xotirada) birlashtirib bo'lmaydi?"
    options:
      - "Kirish ustiga yozsak, hali o'qilmagan elementlar yo'qoladi"
      - "Joyida saralash nazariy jihatdan hech bir algoritmda mumkin emas"
      - "Rekursiya steki O(n) joy oladi, shuning uchun O(1) ga erishilmaydi"
      - "JS massivlari o'zgarmas, har yozuv yangi massiv hosil qiladi"
    answer: 0
    explain: "Birlashtirishda chiquvchi element joyi hali birlashtirilmagan kirish elementi turgan joy bilan to'qnashadi: a[k] ga yozsak, hali o'qilmagan a[j] yo'qoladi. Buffer buni hal qiladi. Joyida birlashtiradigan murakkab algoritmlar bor, lekin ular ancha murakkab va sekin. Rekursiya steki O(log n), O(n) emas. Saralash joyida bo'lishi mumkin (heap sort, quick sort), JS massivlari esa o'zgaruvchan."
  - q: "Massiv allaqachon saralangan. Oddiy top-down merge sort (`a[mid - 1] <= a[mid]` tekshiruvisiz) qancha vaqt oladi?"
    options:
      - "O(n): algoritm massiv saralanganini o'zi aniqlab, to'xtaydi"
      - "O(1): saralangan kirishda rekursiya darhol qaytib ketadi"
      - "Theta(n log n): har darajada birlashtirish baribir ishlaydi"
      - "O(n^2): saralangan kirish merge sort uchun eng yomon holat"
    answer: 2
    explain: "Oddiy merge sort kirishning tuzilishini ko'rmaydi: har daraja n ta elementni qayta yozadi, jami n log n yozuv. Saralangan kirishda taqqoslashlar ham eng kam (har birlashtirishda faqat chap yarmi tugaguncha), n log n / 2 atrofida. `a[mid - 1] <= a[mid]` tekshiruvi qo'shilsa har birlashtirish O(1) ga tushadi va jami O(n) bo'ladi. Eng yomon holat hech qachon n log n dan oshmaydi, shuning uchun O(n^2) emas."
  - q: "Nega merge sort bog'langan ro'yxat (linked list) saralash uchun juda mos?"
    options:
      - "Chunki list'da o'rtani binary search bilan O(log n) da topish mumkin"
      - "Chunki list'da merge sort rekursiyasiz va bo'lishsiz bir o'tishda ishlaydi"
      - "Chunki list'da indeks yo'q, quick sort esa indekssiz umuman ishlay olmaydi"
      - "Tugunlarni qayta ulash yetadi, o'rtani esa slow/fast pointer bilan topsa bo'ladi"
    answer: 3
    explain: "Merge uchun ketma-ket o'qish yetadi, bu list'ga mos. Elementlarni ko'chirish o'rniga tugunlar havolalarini o'zgartiramiz, shuning uchun O(1) qo'shimcha xotira (rekursiyasiz bottom-up variantda). Bo'lish uchun o'rtani fast/slow pointer bilan topamiz (17-dars). Quick sort list'da ishlaydi, lekin pivot tanlash va partition noqulay. Binary search list'da ishlamaydi, bu merge sort'ga aloqasi yo'q."
task:
  title: "Barqaror merge sort"
  prompt: |
    `mergeSortRecords(records)` funksiyasini yozing: `records` massivining **yangi** saralangan nusxasini qaytarsin (kirish massivi o'zgarmasin). Saralash `key` bo'yicha o'sish tartibida, **barqaror** va vaqti O(n log n) bo'lishi kerak.

    Yozuv: `{ key: number; id: number }`. `key` lar manfiy bo'lishi va takrorlanishi mumkin.

    Cheklovlar: 0 <= n <= 200 000. Rekursiya chuqurligi O(log n) bo'lsin.

    Misollar:
    - keys = [3, 1, 2] -> [1, 2, 3]
    - keys = [2, 1, 2, 1] (id 0..3) -> id tartibi [1, 3, 0, 2]
  lang: ts
  starter: |
    type Rec = { key: number; id: number };

    function mergeSortRecords(records: Rec[]): Rec[] {
      const a = [...records];
      const buffer: Rec[] = new Array(a.length);
      sortRange(a, buffer, 0, a.length);
      return a;
    }

    function sortRange(a: Rec[], buffer: Rec[], lo: number, hi: number): void {
      if (hi - lo < 2) return;
      const mid = lo + ((hi - lo) >> 1);
      sortRange(a, buffer, lo, mid);
      sortRange(a, buffer, mid, hi);
      let i = lo;
      let j = mid;
      let k = lo;
      while (i < mid && j < hi) {
        // Xato: teng kalitda o'ngdagi olinadi
        if (a[i].key < a[j].key) buffer[k++] = a[i++];
        else buffer[k++] = a[j++];
      }
      while (i < mid) buffer[k++] = a[i++];
      while (j < hi) buffer[k++] = a[j++];
      for (k = lo; k < hi; k++) a[k] = buffer[k];
    }

    const demo: Rec[] = [2, 1, 2, 1].map((key, id) => ({ key, id }));
    console.log(mergeSortRecords(demo).map((r) => r.id).join(" "));
  solution: |
    type Rec = { key: number; id: number };

    function mergeSortRecords(records: Rec[]): Rec[] {
      const a = [...records];
      const buffer: Rec[] = new Array(a.length);
      sortRange(a, buffer, 0, a.length);
      return a;
    }

    function sortRange(a: Rec[], buffer: Rec[], lo: number, hi: number): void {
      if (hi - lo < 2) return;
      const mid = lo + ((hi - lo) >> 1);
      sortRange(a, buffer, lo, mid);
      sortRange(a, buffer, mid, hi);
      // Allaqachon tartibda bo'lsa birlashtirish kerak emas
      if (a[mid - 1].key <= a[mid].key) return;
      let i = lo;
      let j = mid;
      let k = lo;
      while (i < mid && j < hi) {
        // Faqat o'ngdagi qat'iy kichik bo'lsa olinadi: teng kalitda chapdagi
        if (a[j].key < a[i].key) buffer[k++] = a[j++];
        else buffer[k++] = a[i++];
      }
      while (i < mid) buffer[k++] = a[i++];
      while (j < hi) buffer[k++] = a[j++];
      for (k = lo; k < hi; k++) a[k] = buffer[k];
    }

    const demo: Rec[] = [2, 1, 2, 1].map((key, id) => ({ key, id }));
    console.log(mergeSortRecords(demo).map((r) => r.id).join(" "));
  solutionNotes: |
    - G'oya: ikkiga bo'l, har yarmini rekursiv saralash, so'ng ikkita saralangan yarmni buffer yordamida birlashtirish. Oraliq `[lo, hi)` yarim ochiq, shuning uchun `mid` ikkala yarmni aniq ajratadi.
    - Barqarorlik: birlashtirishda o'ngdagi element faqat chapdagidan qat'iy kichik bo'lsagina olinadi. Teng kalitda chapdagi (kirishda oldin kelgan) chiqadi. Starter `a[i].key < a[j].key` yozadi: teng kalitda o'ng olinadi va tartib buziladi.
    - Murakkablik: T(n) = 2T(n/2) + Theta(n), ya'ni Theta(n log n). Xotira O(n) (bitta buffer, har chaqiruvda yangi massiv ajratilmaydi) va rekursiya steki O(log n).
    - `slice` bilan har darajada yangi massiv yaratmaslik: umumiy vaqt o'zgarmaydi, lekin ajratishlar va ko'chirishlar ko'payadi.
    - Yengil optimizatsiya: `a[mid - 1].key <= a[mid].key` bo'lsa birlashtirish tashlab ketiladi (saralangan kirishda O(n)).
  checklist:
    - "[3, 1, 2] uchun [1, 2, 3] tartibi qaytadi"
    - "Teng kalitli yozuvlar boshlang'ich nisbiy tartibini saqlaydi"
    - "Kirish massivi o'zgarmaydi, yangi massiv qaytadi"
    - "Bo'sh massiv, bitta element va manfiy kalitlar to'g'ri ishlaydi"
    - "200 000 yozuv tez saralanadi va stek to'lmaydi"
---

## Muammo

Ikki server bir xil xizmat log'larini alohida yozadi. Har server o'z yozuvlarini vaqt bo'yicha saralangan holda saqlaydi. Ikkalasini bitta xronologik ro'yxatga birlashtirish kerak. Ikkala ro'yxatni ketma-ket qo'shib, butun natijani qayta saralash ishlaydi, lekin ikki ro'yxatning saralanganligi haqidagi ma'lumotni tashlab yuboradi. n + m elementni noldan saralash n log n tartibida, bu ma'lumotdan foydalansak esa chiziqli vaqt yetadi. G'oya: ikkala ro'yxatning boshiga ko'rsatkich qo'yamiz, har safar kichikrog'ini chiqaramiz va o'sha ko'rsatkichni suramiz.

```ts run
type Entry = { time: number; source: string };

// Ikki saralangan ro'yxatni birlashtirish: ikkita ko'rsatkich
function mergeLogs(left: Entry[], right: Entry[]): { merged: Entry[]; comparisons: number } {
  const merged: Entry[] = [];
  let comparisons = 0;
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    comparisons++;
    if (right[j].time < left[i].time) merged.push(right[j++]);
    else merged.push(left[i++]); // teng bo'lsa chapdagini olamiz
  }
  while (i < left.length) merged.push(left[i++]);
  while (j < right.length) merged.push(right[j++]);
  return { merged, comparisons };
}

const serverA: Entry[] = [1, 4, 6, 9, 12].map((time) => ({ time, source: "A" }));
const serverB: Entry[] = [2, 3, 7, 10, 11, 13].map((time) => ({ time, source: "B" }));
const result = mergeLogs(serverA, serverB);
console.log(result.merged.map((e) => `${e.time}${e.source}`).join(" "));
console.log(`elementlar=${result.merged.length} taqqoslash=${result.comparisons}`);
```

```text
1A 2B 3B 4A 6A 7B 9A 10B 11B 12A 13B
elementlar=11 taqqoslash=10
```

11 ta elementga 10 ta taqqoslash: har taqqoslash bittasini chiqishga yozadi, oxirgi element esa taqqoslashsiz qoladi. Umuman n va m uzunlikdagi ikki saralangan ro'yxatni birlashtirish Theta(n + m) vaqt oladi. Bu kuzatish butun saralash algoritmini beradi: agar ikki saralangan yarmni arzon birlashtira olsak, massivni ikkiga bo'lib, har yarmini saralab (shu usulning o'zi bilan), natijani birlashtiramiz. Bu merge sort.

## Asosiy g'oya

### Divide and conquer

Merge sort divide and conquer (bo'l va hukmronlik qil) sxemasining toza namunasi. Sxema uch qadam:

1. **Bo'l (divide):** masalani bir xil turdagi kichikroq masalalarga ajrat.
2. **Hal qil (conquer):** kichik masalalarni rekursiv hal qil; juda kichik bo'lsa to'g'ridan-to'g'ri javob ber (base case).
3. **Birlashtir (combine):** kichik javoblardan asl javobni yig'.

Merge sort'da bo'lish arzon (o'rtani topish, O(1)), asosiy ish birlashtirishda. Quick sort'da (24-dars) aksincha: asosiy ish bo'lishda (partition), birlashtirish bo'sh. Base case: uzunligi 0 yoki 1 massiv allaqachon saralangan.

### Birlashtirish (merge)

Ikkita saralangan oraliq `[lo, mid)` va `[mid, hi)` berilgan. Natijani buffer'ga yozamiz, so'ng buffer'dan asl massivga ko'chiramiz. **Invariant:** har qadam oldidan buffer'ga yozilgan `k - lo` ta element ikkala oraliqdagi eng kichik elementlar, tartibda; qolgan elementlarning hech biri ulardan kichik emas. Ikkala oraliq saralangan bo'lgani uchun qolganlarning eng kichigi `i` yoki `j` ko'rsatkichdagi elementlardan biri. Shu ikkisini solishtirib kichigini olamiz.

Teng kalitlar uchun qoida muhim: faqat o'ngdagi element **qat'iy** kichik bo'lsagina uni olamiz, aks holda chapdagini. Chap oraliq kirishda oldin kelgan, shuning uchun teng elementlar nisbiy tartibini saqlaydi: merge sort barqaror.

Birlashtirish izi: chap `[2, 5, 8]`, o'ng `[3, 5, 9]`. Tenglikni ko'rsatish uchun 5 larni belgilaymiz: chapdagi `5L`, o'ngdagi `5R`.

| qadam | taqqoslash | olinadi | natija |
|---|---|---|---|
| 1 | 2 va 3 | 2 | 2 |
| 2 | 5L va 3 | 3 | 2 3 |
| 3 | 5L va 5R | 5L (teng: chap) | 2 3 5L |
| 4 | 8 va 5R | 5R | 2 3 5L 5R |
| 5 | 8 va 9 | 8 | 2 3 5L 5R 8 |
| oxiri | chap tugadi | 9 ko'chiriladi | 2 3 5L 5R 8 9 |

5 ta taqqoslash, 6 ta element. 5L va 5R boshlang'ich tartibda qoldi.

### Rekursiya

Butun algoritm:

1. Uzunlik <= 1 bo'lsa, qayt.
2. `mid` = o'rta. Chap yarmini saralang. O'ng yarmini saralang.
3. Ikkala yarmini birlashtirib asl joyga yozing.

`[6, 3, 8, 1, 5, 2, 7, 4]` da bo'linishlar daraxti:

```mermaid
graph TD
    A["6 3 8 1 5 2 7 4"] --> B["6 3 8 1"]
    A --> C["5 2 7 4"]
    B --> D["6 3"]
    B --> E["8 1"]
    C --> F["5 2"]
    C --> G["7 4"]
    D --> D1["6"]
    D --> D2["3"]
    E --> E1["8"]
    E --> E2["1"]
    F --> F1["5"]
    F --> F2["2"]
    G --> G1["7"]
    G --> G2["4"]
```

Birlashtirishlar daraxtning barglaridan ildiziga qarab bajariladi: avval juft-juft, keyin to'rttalik, oxirida butun massiv. Quyidagi kod buni bajaradi va har birlashtirishdan keyingi oraliqni chiqaradi. U bitta `buffer` ishlatadi va oraliqlarni `[lo, hi)` yarim ochiq shaklda uzatadi: massivlarni `slice` bilan nusxalamaydi.

```ts run
function mergeSort(a: number[]): void {
  const buffer: number[] = new Array(a.length);
  sortRange(a, buffer, 0, a.length);
}

// [lo, hi) oralig'ini saralaydi
function sortRange(a: number[], buffer: number[], lo: number, hi: number): void {
  if (hi - lo < 2) return;
  const mid = lo + ((hi - lo) >> 1);
  sortRange(a, buffer, lo, mid);
  sortRange(a, buffer, mid, hi);
  let i = lo;
  let j = mid;
  let k = lo;
  while (i < mid && j < hi) {
    if (a[j] < a[i]) buffer[k++] = a[j++];
    else buffer[k++] = a[i++];
  }
  while (i < mid) buffer[k++] = a[i++];
  while (j < hi) buffer[k++] = a[j++];
  for (k = lo; k < hi; k++) a[k] = buffer[k];
  console.log(`birlashtirish [${lo},${mid},${hi}): ${a.slice(lo, hi).join(" ")}`);
}

const data = [6, 3, 8, 1, 5, 2, 7, 4];
mergeSort(data);
console.log(data.join(" "));
```

```text
birlashtirish [0,1,2): 3 6
birlashtirish [2,3,4): 1 8
birlashtirish [0,2,4): 1 3 6 8
birlashtirish [4,5,6): 2 5
birlashtirish [6,7,8): 4 7
birlashtirish [4,6,8): 2 4 5 7
birlashtirish [0,4,8): 1 2 3 4 5 6 7 8
1 2 3 4 5 6 7 8
```

Oxirgi qator `console.log(data.join(" "))` natijasi.

Birlashtirishlarning tartibiga e'tibor bering: `[0,1,2)` va `[2,3,4)` dan keyin `[0,2,4)`, ya'ni chap yarmi to'liq saralanib bo'lgandan keyingina o'ng yarmiga o'tiladi (chuqurlik bo'yicha birinchi aylanish).

## Chuqurroq: murakkablik, xotira va variantlar

### Nega Theta(n log n)

n elementli massivni saralash vaqtini T(n) desak: ikkita n/2 uzunlikdagi masalani hal qilamiz va Theta(n) vaqtda birlashtiramiz.

T(n) = 2T(n/2) + Theta(n), T(1) = Theta(1).

Rekursiya daraxti bilan hisoblaymiz (4-dars). 0-darajada bitta birlashtirish, n element. 1-darajada ikkita birlashtirish, har biri n/2, jami n. k-darajada 2^k ta birlashtirish, har biri n/2^k, jami yana n. Har daraja n ish qiladi. Daraxt balandligi: hajm n dan 1 gacha ikki baravar kamayadi, demak log2 n ta daraja (yuqoriga yaxlitlanadi). Jami Theta(n * log n). Bu Master teoremaning 2-holati: a = 2, b = 2, f(n) = Theta(n) = Theta(n^(log_2 2)).

Muhim farq: daraxt shakli kirish qiymatlariga bog'liq emas, faqat n ga. Shuning uchun merge sort'ning eng yomon, o'rtacha va eng yaxshi holati bir xil tartibda: Theta(n log n). Sedgewick va Wayne aniqroq chegaralar beradi: n log2 n / 2 dan n log2 n gacha taqqoslash (algs4 kutubxonasidagi izohda ham shunday). Eng yomon holat uchun aniq formula ham ma'lum: n ceil(log2 n) - 2^ceil(log2 n) + 1. n = 2, 3, ..., 8 uchun u 1, 3, 5, 8, 11, 14, 17 beradi: bu 21-darsdagi jadvalning `merge` ustuni bilan to'liq mos (u yerda hamma n! kirish sinalgan).

### Xotira

Birlashtirish uchun buffer kerak: massivni to'g'ridan-to'g'ri o'ziga birlashtirsak, natija elementi hali o'qilmagan elementning ustiga yoziladi. Shuning uchun merge sort O(n) qo'shimcha xotira ishlatadi. Muhim amaliy detal: buffer **bir marta** ajratiladi va hamma rekursiya chaqiruvlari uni qayta ishlatadi. `left = a.slice(0, mid)` kabi har chaqiruvda yangi massiv yaratadigan variantda vaqt hamon n log n, lekin ajratishlar va axlat yig'uvchiga (garbage collector) yuk ancha ko'p. Bu 21-darsdagi taqqoslashlarni sanash kodiga ta'sir qilmaydi, lekin katta massivlarda sezilarli sekinlashtiradi.

Rekursiya steki O(log n): har darajada bitta kadr faol. 1 000 000 element uchun 20 daraja.

### Bottom-up variant

Rekursiyasiz ham yozish mumkin: kenglik `width = 1` dan boshlab, har o'tishda `[0, width)` bilan `[width, 2*width)` ni, keyin navbatdagi juftlikni birlashtiramiz, so'ng `width` ni ikki baravar oshiramiz. Oxirgi juftlik to'liq bo'lmasligi mumkin: u shunchaki qisqaroq bo'ladi. Natija o'sha Theta(n log n), steksiz. Sedgewick bu variantni alohida ko'rib chiqadi.

### Oddiy optimizatsiyalar

Quyidagi kod 1024 elementli massivda oddiy variant bilan `a[mid - 1] <= a[mid]` tekshiruvi qo'shilgan variantni solishtiradi (tekshiruvning o'zi ham taqqoslash sifatida sanaladi). Tasodifiy kirishlar o'z seed'li generatordan.

```ts run
let seed = 777;
function rand(max: number): number {
  seed = (seed * 48271) % 2147483647;
  return seed % max;
}

function countComparisons(input: number[], skipIfOrdered: boolean): number {
  const a = [...input];
  const buffer: number[] = new Array(a.length);
  let comparisons = 0;
  function sortRange(lo: number, hi: number): void {
    if (hi - lo < 2) return;
    const mid = lo + ((hi - lo) >> 1);
    sortRange(lo, mid);
    sortRange(mid, hi);
    if (skipIfOrdered) {
      comparisons++;
      if (a[mid - 1] <= a[mid]) return;
    }
    let i = lo;
    let j = mid;
    let k = lo;
    while (i < mid && j < hi) {
      comparisons++;
      if (a[j] < a[i]) buffer[k++] = a[j++];
      else buffer[k++] = a[i++];
    }
    while (i < mid) buffer[k++] = a[i++];
    while (j < hi) buffer[k++] = a[j++];
    for (k = lo; k < hi; k++) a[k] = buffer[k];
  }
  sortRange(0, a.length);
  return comparisons;
}

const n = 1024;
const random = Array.from({ length: n }, () => rand(1000000));
const sorted = [...random].sort((x, y) => x - y);
const reversed = [...sorted].reverse();
console.log(`n log2 n = ${n * Math.log2(n)}, n log2 n / 2 = ${(n * Math.log2(n)) / 2}`);
for (const [name, data] of [["tasodifiy", random], ["saralangan", sorted], ["teskari", reversed]] as [string, number[]][]) {
  console.log(`${name}: oddiy=${countComparisons(data, false)} tekshiruv bilan=${countComparisons(data, true)}`);
}
```

```text
n log2 n = 10240, n log2 n / 2 = 5120
tasodifiy: oddiy=8951 tekshiruv bilan=9627
saralangan: oddiy=5120 tekshiruv bilan=1023
teskari: oddiy=5120 tekshiruv bilan=6143
```

Natijalar nazariya bilan mos. Oddiy variant uchala kirishda n log2 n / 2 = 5120 va n log2 n = 10 240 orasida (5120 dan 8951 gacha). Saralangan kirishda oddiy variant eng kam taqqoslaydi (5120), tekshiruv bilan esa atigi 1023 ta: har birlashtirishda bitta tekshiruv, jami n - 1, birlashtirishning o'zi esa o'tkazib yuboriladi. Narx: teskari kirishda tekshiruv hech qachon ishlamaydi va n - 1 = 1023 ta qo'shimcha taqqoslash qo'shadi (5120 o'rniga 6143). Tasodifiy kirishda ortiqcha xarajat 676 ta (8951 o'rniga 9627): kichik oraliqlarda ba'zan tekshiruv ishlaydi, lekin ko'pchiligida foyda yo'q. Shunday arzon tekshiruv deyarli saralangan kirishlarni keskin tezlashtiradi: bu TimSort g'oyasining boshlang'ich ko'rinishi (25-dars).

Ikkinchi optimizatsiya: kichik oraliqlarda (masalan, 7-15 element) rekursiyani to'xtatib insertion sort'ga o'tish (22-dars).

### Boshqa muhitlar

- **Linked list.** Birlashtirish tugunlar havolasini qayta ulash bilan bajariladi, ko'chirish ham, buffer ham kerak emas. O'rtani fast/slow pointer bilan topamiz (17-dars). Bottom-up variantda O(1) qo'shimcha xotira (stek ham yo'q).
- **Tashqi saralash.** Ma'lumot xotiraga sig'masa: bo'laklarni xotirada saralab diskka yozamiz, keyin saralangan fayllarni ketma-ket o'qib birlashtiramiz. Birlashtirish faqat ketma-ket o'qishni talab qiladi, shuning uchun disk uchun mos.
- **Divide and conquer boshqa masalalarda.** Birlashtirish bosqichida qo'shimcha ma'lumot yig'ish mumkin, masalan inversiyalarni sanash (33-dars).

## Misol: barqaror merge sort

Mashqda yozuvlarni (kalit va id) barqaror saralaysiz. Starter oddiy merge sort, lekin birlashtirishdagi bitta shart noto'g'ri tomonga yozilgan.

### Mashq: barqaror merge sort

```ts run
type Rec = { key: number; id: number };

function mergeSortRecords(records: Rec[]): Rec[] {
  const a = [...records];
  const buffer: Rec[] = new Array(a.length);
  sortRange(a, buffer, 0, a.length);
  return a;
}

function sortRange(a: Rec[], buffer: Rec[], lo: number, hi: number): void {
  if (hi - lo < 2) return;
  const mid = lo + ((hi - lo) >> 1);
  sortRange(a, buffer, lo, mid);
  sortRange(a, buffer, mid, hi);
  let i = lo;
  let j = mid;
  let k = lo;
  while (i < mid && j < hi) {
    // Xato: teng kalitda o'ngdagi olinadi
    if (a[i].key < a[j].key) buffer[k++] = a[i++];
    else buffer[k++] = a[j++];
  }
  while (i < mid) buffer[k++] = a[i++];
  while (j < hi) buffer[k++] = a[j++];
  for (k = lo; k < hi; k++) a[k] = buffer[k];
}

const demo: Rec[] = [2, 1, 2, 1].map((key, id) => ({ key, id }));
console.log(mergeSortRecords(demo).map((r) => r.id).join(" "));
```

```ts test
const mk = (keys: number[]): Rec[] => keys.map((key, id) => ({ key, id }));
const idsOf = (list: Rec[]) => list.map((r) => r.id).join(" ");
check("[3, 1, 2] saralanadi", () => mergeSortRecords(mk([3, 1, 2])).map((r) => r.key).join(" ") === "1 2 3");
check("barqarorlik: [2, 1, 2, 1] da id tartibi 1 3 0 2", () => idsOf(mergeSortRecords(mk([2, 1, 2, 1]))) === "1 3 0 2");
check("hamma kalit teng: tartib o'zgarmaydi", () => idsOf(mergeSortRecords(mk(new Array(1000).fill(5)))) === Array.from({ length: 1000 }, (_, i) => i).join(" "));
check("kirish massivi o'zgarmaydi", () => {
  const input = mk([5, 3, 4, 1]);
  const copy = idsOf(input);
  mergeSortRecords(input);
  return idsOf(input) === copy;
});
check("bo'sh massiv, bitta element, manfiy kalitlar", () => {
  const neg = mergeSortRecords(mk([0, -5, 3, -5, -1]));
  return mergeSortRecords([]).length === 0 && mergeSortRecords(mk([9])).length === 1 && neg.map((r) => r.key).join(" ") === "-5 -5 -1 0 3" && idsOf(neg) === "1 3 4 0 2";
});
check("o'rnatilgan barqaror sort bilan bir xil natija (5000 ta, 10 xil kalit)", () => {
  const keys: number[] = [];
  let s = 99;
  for (let i = 0; i < 5000; i++) {
    s = (s * 48271) % 2147483647;
    keys.push(s % 10);
  }
  const recs = mk(keys);
  const expected = [...recs].sort((x, y) => x.key - y.key);
  return idsOf(mergeSortRecords(recs)) === idsOf(expected);
});
check("200 000 yozuv tez saralanadi", () => {
  const n = 200000;
  const keys = Array.from({ length: n }, (_, i) => (i * 7919 + 13) % 100003);
  const recs = mk(keys);
  const start = Date.now();
  const out = mergeSortRecords(recs);
  const ordered = out.every((r, i) => i === 0 || out[i - 1].key <= r.key);
  return ordered && out.length === n && Date.now() - start < 1500;
});
```

Yechimda ikki o'zgarish: taqqoslash `a[j].key < a[i].key` shaklida (faqat o'ngdagi qat'iy kichik bo'lsa olinadi) va ixtiyoriy tekshiruv `a[mid - 1].key <= a[mid].key` (saralangan bo'lsa birlashtirishsiz qaytadi). Xato sababi: starter'da `a[i].key < a[j].key` bo'lmasa, ya'ni teng bo'lsa ham o'ngdagi olinadi. Test `[2, 1, 2, 1]` da id tartibi `1 3 0 2` kutadi: kalit 1 li yozuvlar (id 1, 3), keyin kalit 2 lilar (id 0, 2), har guruh ichida boshlang'ich tartib. Starter esa `3 1 2 0` beradi: har guruh ichida tartib teskari.

## Qachon qo'llamaslik kerak

- **Xotira tor bo'lsa.** O(n) buffer katta massivlarda sezilarli. Joyida saralash kerak bo'lsa heap sort yoki quick sort (24-, 25-dars). 1 000 000 son uchun buffer o'zi 8 MB (Float64 sifatida).
- **Primitiv sonlar va cache.** Merge sort ko'p yozadi (har daraja n ta yozuv va buffer'dan qayta ko'chirish). Quick sort joyida ishlaydi va cache'ga yaxshi mos, shuning uchun sonlar massivida odatda tezroq bo'lishi mumkin. Bunday farqni nazariya emas, o'lchov hal qiladi (6-dars).
- **Deyarli saralangan yoki bir nechta saralangan bo'laklardan iborat kirish.** Oddiy merge sort buni ishlatmaydi. TimSort tabiiy saralangan bo'laklarni (run) topadi va ularni birlashtiradi: bunday kirishda O(n) (25-dars).
- **Faqat k ta eng kichik yoki k-chi element kerak.** To'liq saralash ortiqcha: heap (48-dars) yoki quickselect (27-dars).
- **Juda kichik massivlar.** Rekursiya va buffer sarfi n = 5-10 da insertion sort'dan qimmat. Real kutubxonalar pastki darajada insertion sort ishlatadi.

## Intervyuda

Merge sort'ni xotirada yozib bera olish va tahlil qila olish kutiladi. Tanib olish belgilari: "O(n log n) kafolat va barqarorlik kerak", "ikki saralangan ro'yxat", "list'ni O(n log n) da saralang".

Klassik masalalar (nomi bilan): "Merge Two Sorted Lists", "Merge Sorted Array" (joyida, oxiridan boshlab birlashtirish), "Sort List" (merge sort + fast/slow pointer, O(1) xotira bilan bottom-up), "Merge k Sorted Lists" (48-dars: heap bilan), "Count of Smaller Numbers After Self" va "Reverse Pairs" (birlashtirish bosqichida sanash: 33-dars), "Sort an Array".

Ko'p uchraydigan xatolar:

- Yarim ochiq `[lo, hi)` va yopiq `[lo, hi]` oraliqlarni aralashtirish: `mid` noto'g'ri hisoblanib cheksiz rekursiya yoki bitta elementni yo'qotish.
- Birlashtirishdan keyin buffer'dan asl massivga ko'chirishni unutish.
- Taqqoslashda `<=` va `<` ni almashtirish: barqarorlik yo'qoladi (mashqdagi xato).
- Har chaqiruvda `slice` bilan massiv nusxalash va "O(n) xotira" deyish: aslida O(n log n) umumiy ajratish, tahlilda aniq ayting.
- Murakkablik izohi: "merge sort har doim O(n log n)", lekin "faqat birlashtirishda O(n) xotira kerak" deb qo'shmaslik.

## Xulosa

- Divide and conquer: bo'l, har qismni rekursiv hal qil, javoblarni birlashtir. Merge sort'da bo'lish arzon, asosiy ish birlashtirishda.
- Ikki saralangan ro'yxatni birlashtirish ikkita ko'rsatkich bilan Theta(n + m); teng kalitda chapdagini olish barqarorlikni kafolatlaydi.
- T(n) = 2T(n/2) + Theta(n) dan Theta(n log n): daraxtda log2 n daraja, har darajada n ish. Hamma holatda bir xil, eng yomon holati n^2 emas.
- Xotira O(n) (bitta qayta ishlatiladigan buffer) va rekursiya steki O(log n). Joyida birlashtirish oddiy emas.
- `a[mid - 1] <= a[mid]` tekshiruvi saralangan kirishni O(n) ga tushiradi, kichik oraliqlarda insertion sort'ga o'tish konstantani kamaytiradi.
- Merge sort linked list va tashqi (diskdagi) saralash uchun tabiiy tanlov, joyida saralash yoki minimal xotira kerak bo'lsa quick yoki heap sort mos.
