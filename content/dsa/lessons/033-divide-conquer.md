---
n: 33
slug: divide-conquer
title: "Divide and conquer masalalari: inversiyalar, eng yaqin juftlik"
summary: "Divide and conquer'ning ikki klassik misoli: massivdagi inversiyalarni merge sort ichida sanash (O(n log n)) va tekislikdagi eng yaqin juftlik nuqtani bo'lish, strip tekshiruvi va 7 ta qo'shni isboti bilan topish. Birlashtirish qadamida qo'shimcha ma'lumot yig'ish naqshi, takroriy elementlar va bo'lish chegarasi nozikliklari."
duration: 60
sources:
  - id: clrs
    note: "4-bob (Divide-and-Conquer): bo'lish, hal qilish, birlashtirish sxemasi va T(n) = 2T(n/2) + Theta(n) rekurrentsi; inversiyalar tushunchasi va merge sort bilan sanash masalasi (2-bobdagi masalalar qatorida)"
  - id: erickson
    note: "Rekursiya bobi: divide and conquer misollari (mergesort, quicksort), rekursiya daraxti bilan tahlil, inversiyalarni sanash mashqlari"
  - id: cph
    note: "Saralash bobida inversiyalar tushunchasi (bubble sort bilan bog'liq), sweep line bobida eng yaqin juftlik masalasi"
quiz:
  - q: "Merge jarayonida chap qism [2, 4] va o'ng qism [1, 3, 5] (ikkalasi saralangan). O'ng qismdan 1 olinganda chap qismda hali 2 ta element (i = mid - 2 pozitsiyada) qolgan. Inversiyalar hisobiga nima qo'shiladi?"
    options:
      - "1: faqat hozir solishtirilayotgan (2, 1) juftligi inversiya bo'ladi"
      - "0: inversiyalar chap va o'ng qismning ichida, rekursiyada sanaladi"
      - "2: chap qismda qolgan 2 va 4 ning har biri 1 bilan inversiya"
      - "3: o'ng qismning uzunligi, chunki 1 ulardan oldinga o'tib ketadi"
    answer: 2
    explain: "Chap qism saralangan, shuning uchun o'ng qismdan olinayotgan element chapda qolgan hamma elementlardan kichik (aniqrog'i, ulardan qat'iy kichik, agar taqqoslash <= bilan bo'lsa). Har biri 1 bilan inversiya hosil qiladi: (2, 1) va (4, 1). Qo'shiladigan son mid - i, ya'ni chapda qolganlar soni. Chap-o'ng juftliklar rekursiv chaqiruvlarda emas, aynan birlashtirish qadamida sanaladi."
  - q: "Merge ichida chap elementni olish sharti a[i] <= a[j] o'rniga a[i] < a[j] qilib yozildi. [2, 2] massivi uchun natija qanday bo'ladi?"
    options:
      - "1: tenglikda o'ng element olinib, juftlik inversiya deb sanaladi"
      - "0: o'zgarish yo'q, chunki teng elementlar hech qachon sanalmaydi"
      - "2: ikkala element ham inversiya sifatida hisobga qo'shilib ketadi"
      - "Xato: tenglikda ikkala ko'rsatkich ham surilmay, sikl to'xtamaydi"
    answer: 0
    explain: "Inversiya qat'iy: i < j va a[i] > a[j]. [2, 2] da inversiya yo'q. a[i] < a[j] sharti tenglikda yolg'on bo'ladi, shuning uchun o'ng 2 birinchi olinadi va chapda qolgan 1 ta element sanaladi: natija 1. To'g'ri shart a[i] <= a[j]: tenglikda chap element oldin olinadi va hech narsa qo'shilmaydi."
  - q: "Eng yaqin juftlikda strip tekshiruvi har bir nuqtani y bo'yicha keyingi nuqtalar bilan taqqoslaydi. Nega har nuqta uchun ko'pi bilan 7 ta taqqoslash yetadi?"
    options:
      - "Chunki algoritm kafolatiga ko'ra butun strip ichida ko'pi bilan 8 ta nuqta qoladi"
      - "Chunki strip'dagi har bir nuqtaning y qiymati oldingisidan delta ga farq qiladi"
      - "Chunki y bo'yicha tartibda 7 tadan uzoqdagi nuqtaning x farqi delta dan katta bo'ladi"
      - "Chunki delta x 2 delta to'rtburchakdagi 8 ta kichik kvadratga bittadan nuqta sig'adi"
    answer: 3
    explain: "Strip kengligi 2 delta, p dan yuqoriga delta balandlikdagi to'rtburchak 8 ta delta/2 tomonli kvadratga bo'linadi. Kvadrat diagonali delta/sqrt(2) < delta, bir yarmida esa nuqtalar orasi kamida delta, shuning uchun kvadratda ko'pi bilan bitta nuqta. Jami p bilan birga 8 tadan ko'p emas, ya'ni p dan keyin 7 tadan ortiq emas. Strip'dagi nuqtalar soni 7 bilan cheklanmagan, cheklangan narsa har bir nuqta uchun ko'riladigan qo'shnilar soni."
  - q: "Eng yaqin juftlik algoritmida har rekursiya darajasida strip'ni y bo'yicha qaytadan sort qilish o'rniga merge bilan y-tartibni saqlash nega muhim?"
    options:
      - "JavaScript'dagi sort stabil emas, shuning uchun y-tartib har darajada buzilib ketadi"
      - "Sort y koordinatalarni satr qilib solishtiradi, merge esa aniqroq natija beradi"
      - "Merge ishlatmasdan strip nuqtalarini umuman ajratib bo'lmaydi, javob xato chiqadi"
      - "Har darajada sort jami O(n log^2 n) beradi, merge bilan esa u O(n log n) bo'lib qoladi"
    answer: 3
    explain: "T(n) = 2T(n/2) + O(n log n) yechimi O(n log^2 n). Chap va o'ng yarmi allaqachon y bo'yicha saralangan bo'lgani uchun ularni O(n) da birlashtirish mumkin: T(n) = 2T(n/2) + O(n) = O(n log n). Strip'ni sort bilan ham topsa bo'ladi (to'g'ri javob chiqadi), farq faqat tezlikda."
  - q: "Nuqtalar ro'yxatida 1000 ta nuqtaning hammasi bir xil x = 5 da yotadi. Bo'lish mid = (lo + hi) >> 1 indeks bo'yicha qilingan. Nima bo'ladi?"
    options:
      - "Indeks bo'yicha ro'yxat teng bo'linaveradi va algoritm to'g'ri ishlaydi"
      - "Cheksiz rekursiya: bir xil x li nuqtalarni ikki yarimga bo'lib bo'lmaydi"
      - "Algoritm 0 qaytaradi: x farqi nol bo'lgani uchun eng yaqin masofa ham nol"
      - "Strip bo'sh qoladi: nuqtalar o'rta chiziqda yotgani uchun javob xato chiqadi"
    answer: 0
    explain: "Indeks bo'yicha bo'lishda rekursiya chuqurligi har doim log n, x qiymatlari takrorlansa ham. Qiymat bo'yicha bo'lish (x < 5 chap, x >= 5 o'ng) bu holatda bir tomonni bo'sh qoldirib, rekursiyani to'xtatmaydi. Bu holatda strip tekshiruvi: (x - midX)^2 = 0 < best, hamma nuqta strip'ga tushadi, lekin har biri faqat 7 ta qo'shni bilan solishtiriladi va y bo'yicha tartib to'g'ri javobni topadi."
  - q: "n = 100 000 uzunlikdagi teskari saralangan massivda inversiyalar soni hisoblanadi. Natija Int32Array yoki `| 0` bilan saqlansa nima bo'ladi?"
    options:
      - "Hech narsa bo'lmaydi: inversiyalar soni 2^31 - 1 dan kichik bo'lib qoladi"
      - "Son n(n-1)/2 = 4 999 950 000 bo'lib 32 bitga sig'maydi: natija noto'g'ri"
      - "Sig'adi: merge sort bilan sanalganda inversiyalar n log n tadan oshmaydi"
      - "JavaScript 32 bitdan oshgan qiymatni o'zi BigInt'ga o'tkazib, aniq saqlaydi"
    answer: 1
    explain: "Teskari saralangan massivda har bir juft inversiya: n(n-1)/2 = 4 999 950 000, bu 2^31 - 1 = 2 147 483 647 dan katta. Oddiy Number (double) 2^53 gacha butun sonlarni aniq saqlaydi va yetarli, lekin `| 0`, Int32Array va 32-bit bitwise amallar qiymatni qisqartiradi (37-darsda batafsil). Inversiyalar soni n log n emas, eng yomon holatda kvadratik. JavaScript Number'ni BigInt'ga o'zi aylantirmaydi."
task:
  title: "Inversiyalar soni"
  prompt: |
    Ikki reytingni solishtiramiz: birinchi reytingda mahsulotlar `1..n` tartibida, ikkinchisida esa `arr` tartibida turibdi. `arr` dagi inversiya - `i < j` bo'lib `arr[i] > arr[j]` bo'lgan juftlik. Inversiyalar soni reytinglar qanchalik farq qilishini ko'rsatadi.

    `countInversions(arr)` funksiyasini yozing: u inversiyalar sonini qaytarsin. Teng elementlar inversiya emas. Kirish massivini o'zgartirmang.

    Cheklov: `0 <= arr.length <= 100000`, qiymatlar butun sonlar. O(n^2) yechim vaqtga sig'maydi: O(n log n) yozing. Natija 2^31 dan katta bo'lishi mumkin (oddiy Number yetadi).

    Misollar:
    - `countInversions([2, 4, 1, 3, 5])` -> `3` (juftliklar (2,1), (4,1), (4,3))
    - `countInversions([3, 2, 1])` -> `3`
    - `countInversions([2, 2, 2])` -> `0`
    - `countInversions([])` -> `0`
  lang: ts
  starter: |
    function countInversions(arr: number[]): number {
      // Hozir faqat qo'shni juftliklarni sanaydi
      let count = 0;
      for (let i = 0; i + 1 < arr.length; i++) {
        if (arr[i] > arr[i + 1]) count++;
      }
      return count;
    }

    console.log(countInversions([2, 4, 1, 3, 5]));
  solution: |
    function countInversions(arr: number[]): number {
      const a = arr.slice();
      const buf: number[] = new Array(a.length);

      function sortCount(lo: number, hi: number): number {
        if (hi - lo < 2) return 0;
        const mid = lo + Math.floor((hi - lo) / 2);
        let count = sortCount(lo, mid) + sortCount(mid, hi);
        let i = lo;
        let j = mid;
        let k = lo;
        while (i < mid && j < hi) {
          if (a[i] <= a[j]) {
            buf[k++] = a[i++];
          } else {
            buf[k++] = a[j++];
            count += mid - i;
          }
        }
        while (i < mid) buf[k++] = a[i++];
        while (j < hi) buf[k++] = a[j++];
        for (let t = lo; t < hi; t++) a[t] = buf[t];
        return count;
      }

      return sortCount(0, a.length);
    }

    console.log(countInversions([2, 4, 1, 3, 5]));
  solutionNotes: |
    - G'oya: merge sort'ni ishlatamiz. Massivni ikkiga bo'lamiz, har yarmidagi inversiyalarni rekursiv sanaymiz, keyin ikki yarmi orasidagi (chapdagi element o'ngdagidan katta) inversiyalarni merge paytida sanaymiz.
    - Merge'da chap va o'ng qism saralangan. O'ngdan `a[j]` olinganda chapda qolgan `mid - i` ta element ham `a[j]` dan katta (chap saralangan), shuning uchun hisobga `mid - i` qo'shiladi.
    - Teng elementlar uchun `a[i] <= a[j]`: tenglikda chap olinadi va hech narsa qo'shilmaydi.
    - Murakkablik: T(n) = 2T(n/2) + Theta(n) = Theta(n log n) vaqt, O(n) qo'shimcha xotira (buf va nusxa). Rekursiya chuqurligi log n.
    - Nozik joy: natija n(n-1)/2 gacha bo'ladi (n = 100000 da 4 999 950 000), oddiy Number buni aniq saqlaydi, lekin `| 0` yoki Int32Array saqlamaydi.
  checklist:
    - "Bo'sh va bitta elementli massivda 0 qaytaradi"
    - "Teng elementlarni inversiya deb sanamaydi"
    - "Teskari saralangan 100000 elementda 4999950000 ni tez beradi"
    - "Kirish massivini o'zgartirmaydi"
    - "Tasodifiy kirishda sodda juftlik sanash bilan bir xil natija beradi"
---

## Muammo

Ikki reyting bor. Bir tomonda mahsulotlar sizning tavsiya tizimingiz tartibida, ikkinchi tomonda foydalanuvchining shaxsiy saralashi. Ular qanchalik farq qiladi? Sodda o'lchov: ikkita mahsulotni olamiz va ular ikki reytingda turlicha tartibda turganini tekshiramiz; farqli juftliklar soni qancha ko'p bo'lsa, reytinglar shuncha uzoq. Birinchi reytingni `1..n` deb tartiblab, ikkinchisini massiv desak, bu massivdagi inversiyalar soniga aylanadi: `i < j` bo'lib `arr[i] > arr[j]` bo'lgan juftliklar.

Sodda yechim hamma juftlikni ko'radi:

```ts run
function bruteInversions(arr: number[]): { inversions: number; pairs: number } {
  let inversions = 0;
  let pairs = 0;
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      pairs++;
      if (arr[i] > arr[j]) inversions++;
    }
  }
  return { inversions, pairs };
}

for (const n of [1000, 2000, 4000]) {
  const reversed: number[] = [];
  for (let i = n; i >= 1; i--) reversed.push(i);
  console.log(`n=${n} ${JSON.stringify(bruteInversions(reversed))}`);
}
```

```text
n=1000 {"inversions":499500,"pairs":499500}
n=2000 {"inversions":1999000,"pairs":1999000}
n=4000 {"inversions":7998000,"pairs":7998000}
```

Tekshiriladigan juftliklar soni n(n-1)/2: n ikki baravar oshsa, ish to'rt baravar o'sadi (3-dars). n = 100 000 da bu 4 999 950 000 taqqoslash. Teskari saralangan massivda har bir juftlik inversiya, shuning uchun bu massiv eng yomon holat. Bu darsda inversiyalarni O(n log n) da, merge sort ichida sanashni o'rganamiz, so'ng xuddi shu g'oyani geometriyada, tekislikdagi eng yaqin juft nuqtani topishga qo'llaymiz.

## Asosiy g'oya

### Divide and conquer sxemasi

Divide and conquer (bo'lib hal qilish) uch qadamdan iborat:

1. **Bo'lish (divide):** masalani bir xil turdagi kichikroq qismlarga bo'lamiz (odatda teng ikkiga).
2. **Hal qilish (conquer):** har bir qismni rekursiv yechamiz; yetarlicha kichik qism uchun to'g'ridan-to'g'ri javob beramiz (base case).
3. **Birlashtirish (combine):** qismlarning javoblaridan butun masalaning javobini yig'amiz.

Muhim qadam odatda uchinchisi. Merge sort'da (23-dars) birlashtirish ikki saralangan ro'yxatni birlashtirish. Bu darsdagi g'oya: **birlashtirish qadamida qo'shimcha narsani ham hisoblash mumkin**, chunki shu paytda ikki qism orasidagi munosabat ochiq ko'rinadi. Birlashtirish O(n) bo'lsa, T(n) = 2T(n/2) + Theta(n) rekurrentsi chiqadi va u Master teoremasining ikkinchi holati bo'yicha Theta(n log n) ga teng (4-dars).

### Inversiyalarni sanash: kuzatish

Massivni ikkiga bo'lamiz: `left = arr[0..mid)` va `right = arr[mid..n)`. Har inversiya (i, j) uch xil bo'ladi: ikkalasi ham chap qismda, ikkalasi ham o'ng qismda yoki i chapda, j o'ngda. Birinchi ikki turni rekursiya sanaydi. Uchinchi tur: chapdagi har bir x uchun o'ngdagi undan kichik elementlar soni.

Agar ikkala qism saralangan bo'lsa, bu sonlarni sanash oson. Chap qismdagi x uchun o'ngdagi undan kichiklar soni - o'ng qismning boshlang'ich prefiksi. Merge jarayonida esa ikkita ko'rsatkich (`i` chapda, `j` o'ngda) bir marta o'tib chiqadi va har bir qadamda quyidagi qoida ishlaydi:

- agar `left[i] <= right[j]` bo'lsa, chap element olinadi. U o'ngdagi hali olinmagan elementlarning hech biridan katta emas, o'ngdan avval olinganlar bilan juftliklar esa o'sha paytda sanalgan: hisobga hech narsa qo'shilmaydi;
- agar `left[i] > right[j]` bo'lsa, o'ngdagi `right[j]` olinadi. Chap qism saralangan, demak `left[i]`, `left[i+1]`, ..., `left[mid-1]` hammasi `right[j]` dan katta (yoki teng emas, qat'iy katta). Bularning soni `mid - i`. Hisobga shuncha qo'shamiz.

Shunday qilib, har bir "chap element o'ngdagi elementdan katta" juftligi to'g'ri bir marta sanaladi: u o'ng element olingan paytda. Buni qo'lda ko'raylik.

### Qo'lda bajarish

Massiv `[2, 4, 1, 3, 5]`. Rekursiya daraxti (har tugunda qism massiv va uning natijasi):

```mermaid
graph TD
    A["[2,4,1,3,5] jami 3"] --> B["[2,4] ichki 0"]
    A --> C["[1,3,5] ichki 0"]
    B --> B1["[2]"]
    B --> B2["[4]"]
    C --> C1["[1]"]
    C --> C2["[3,5] ichki 0"]
    C2 --> C21["[3]"]
    C2 --> C22["[5]"]
```

Ildizdagi birlashtirish: chap `[2, 4]`, o'ng `[1, 3, 5]`, `mid = 2`.

| Qadam | i (chap) | j (o'ng) | Solishtirish | Olinadi | Qo'shiladi | Jami |
|---|---|---|---|---|---|---|
| 1 | 0 (2) | 0 (1) | 2 > 1 | 1 (o'ng) | mid - i = 2 | 2 |
| 2 | 0 (2) | 1 (3) | 2 <= 3 | 2 (chap) | 0 | 2 |
| 3 | 1 (4) | 1 (3) | 4 > 3 | 3 (o'ng) | mid - i = 1 | 3 |
| 4 | 1 (4) | 2 (5) | 4 <= 5 | 4 (chap) | 0 | 3 |
| 5 | chap tugadi | 2 (5) | - | 5 | 0 | 3 |

Birinchi qadam (2, 1) va (4, 1) juftliklarini, uchinchi qadam (4, 3) juftligini sanadi. Javob 3, sodda hisob bilan mos.

```ts run
function countInversions(arr: number[]): { count: number; merges: number } {
  const a = arr.slice();
  const buf: number[] = new Array(a.length);
  let merges = 0;

  function sortCount(lo: number, hi: number): number {
    if (hi - lo < 2) return 0;
    const mid = lo + Math.floor((hi - lo) / 2);
    let count = sortCount(lo, mid) + sortCount(mid, hi);
    let i = lo;
    let j = mid;
    let k = lo;
    while (i < mid && j < hi) {
      merges++;
      if (a[i] <= a[j]) {
        buf[k++] = a[i++];
      } else {
        buf[k++] = a[j++];
        count += mid - i; // chapda qolganlarning hammasi a[j] dan katta
      }
    }
    while (i < mid) buf[k++] = a[i++];
    while (j < hi) buf[k++] = a[j++];
    for (let t = lo; t < hi; t++) a[t] = buf[t];
    return count;
  }

  const count = sortCount(0, a.length);
  return { count, merges };
}

function brute(arr: number[]): number {
  let c = 0;
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) if (arr[i] > arr[j]) c++;
  }
  return c;
}

console.log(JSON.stringify(countInversions([2, 4, 1, 3, 5])));
console.log(JSON.stringify(countInversions([2, 2, 2])));

let seed = 2024;
function nextRandom(limit: number): number {
  seed = (seed * 48271) % 2147483647;
  return seed % limit;
}

const sample: number[] = [];
for (let i = 0; i < 3000; i++) sample.push(nextRandom(1000));
console.log(`n=3000 merge=${countInversions(sample).count} brute=${brute(sample)}`);

const big: number[] = [];
for (let i = 100000; i >= 1; i--) big.push(i);
console.log(`n=100000 teskari: ${JSON.stringify(countInversions(big))}`);
```

```text
{"count":3,"merges":7}
{"count":0,"merges":2}
n=3000 merge=2222828 brute=2222828
n=100000 teskari: {"count":4999950000,"merges":853904}
```

Oxirgi qatorda 100 000 elementli teskari massiv uchun 4 999 950 000 inversiya sanaldi, bunda merge qadamlari soni atigi 853 904 (n log n tartibida), n^2/2 emas. Natija 32-bit songa sig'maydi, shuning uchun oddiy Number ishlatamiz (37-darsda sababini ko'ramiz).

## Chuqurroq: to'g'rilik va nozik joylar

### Nega birlashtirish qadamida bu hisob to'g'ri

Invariant: har bir qadamda `left[i..mid)` va `right[j..hi)` saralangan va `buf` ga ikkala qismning eng kichik elementlari tartib bilan o'tgan. O'ngdan `right[j]` olinishi uchun `left[i] > right[j]` bo'lishi kerak; saralanganlik tufayli `left[i..mid)` ning hammasi `right[j]` dan katta. Bu elementlar `right[j]` olinmaguncha chiqmaydi (ular chapda turibdi), shuning uchun juftlik (left[t], right[j]) bu paytdan oldin ham, keyin ham sanalmaydi: har bir chap-o'ng inversiya aynan bir marta, o'ng element olinayotgan paytda sanaladi. Chap element olinganda, uning o'ngdagi "kichik" juftliklari allaqachon o'sha o'ng elementlar olinganda sanalgan.

### Takroriy elementlar

Inversiya qat'iy: `arr[i] > arr[j]`. Tenglikda chap element oldin olinishi kerak (`<=`), aks holda teng juftliklar inversiya bo'lib hisoblanadi. Quiz'dagi `[2, 2]` misoli shuni ko'rsatadi.

### Murakkablik

Har merge O(hi - lo) ish qiladi, rekursiya chuqurligi log2 n, har darajada jami ish n: T(n) = 2T(n/2) + Theta(n) = Theta(n log n). Qo'shimcha xotira O(n) (`buf` va nusxa). Rekursiya chuqurligi log n, shuning uchun 32-darsdagi stack muammosi yo'q. Sodda yondashuv Theta(n^2) edi: n = 100 000 da teskari massivda farq 5 milliarddan 853 904 merge qadamigacha.

Inversiyalarni sanashning boshqa usullari ham bor (masalan, Fenwick tree bilan, 51-dars). Bu usulning afzalligi: qo'shimcha tuzilma kerak emas, merge sort kodi yetadi. Inversiyalar bilan insertion sort ham bog'liq: insertion sort aynan inversiyalar soniga teng siljitish bajaradi (22-dars), shuning uchun deyarli saralangan massivda tez.

Variant: "muhim inversiyalar" (`arr[i] > 2 * arr[j]`) sanashda ham shu g'oya ishlaydi, lekin sanash merge'dan oldin alohida ikki ko'rsatkichli o'tishda bajariladi, chunki shart saralash tartibi bilan mos kelmaydi.

## Eng yaqin juftlik

### Masala va sodda yechim

Tekislikda n ta nuqta berilgan (butun koordinatalar). Ular orasidagi eng kichik masofani toping. GPS nuqtalari orasida ikki mijozni eng yaqin joylashgan juftligini topish, to'qnashuvni oldindan aniqlash shunday masala. Sodda yechim hamma juftlikni ko'radi: n(n-1)/2 masofa, Theta(n^2). Masofalarni taqqoslash uchun kvadrat masofa `dx^2 + dy^2` yetadi: ildiz olish shart emas, butun koordinatalarda esa natija aniq.

### Kuzatish

Nuqtalarni x bo'yicha saralab, vertikal chiziq bilan teng ikkiga bo'lamiz. Eng yaqin juftlik uchta joyda bo'lishi mumkin: ikkalasi chap yarmida, ikkalasi o'ng yarmida, yoki bittadan har yarmida. Birinchi ikkisini rekursiya topadi; `delta` ularning kichigi. Qolgan holat: ikki nuqta har xil yarmida va ular orasidagi masofa `delta` dan kichik. Bunday nuqtalarning ikkalasi ham chiziqdan `delta` dan kam masofada turishi kerak (aks holda x bo'yicha farqning o'zi `delta` dan katta). Demak faqat kengligi 2 delta bo'lgan **strip** dagi nuqtalarni tekshirish yetadi.

Strip'da ham nuqtalar ko'p bo'lishi mumkin, hamma juftlikni tekshirsak yana kvadratik bo'ladi. Ikkinchi kuzatish: strip'dagi nuqtalarni y bo'yicha saralasak, har bir nuqtani undan keyingi **ko'pi bilan 7 ta** nuqta bilan solishtirish yetadi.

### 7 ta qo'shni isboti

p strip'dagi nuqta va biz p dan yuqoridagi (y ni katta yoki teng) nuqtalarni qidiramiz. Faqat y farqi `delta` dan kichik bo'lganlar kerak. Bular kengligi 2 delta va balandligi delta bo'lgan to'g'ri to'rtburchakda yotadi. Uni tomoni delta/2 bo'lgan 8 ta kvadratga bo'lamiz (chap yarmida 4 ta, o'ng yarmida 4 ta). Bir kvadratning diagonali (delta/2) * sqrt(2) = 0,707 delta < delta. Bir yarmidagi har ikki nuqta orasidagi masofa kamida `delta` (chunki `delta` shu yarmidagi eng yaqin juftlikdan kichik emas edi), shuning uchun har kvadratda ko'pi bilan 1 nuqta bor. Demak to'rtburchakda p bilan birga ko'pi bilan 8 nuqta, p dan keyin y bo'yicha ko'pi bilan 7 ta. cp-algorithms maqolasida ham xuddi shu 8 nuqtalik chegara isbotlangan.

### Qo'lda bajarish

6 nuqta: A(1,1), B(4,5), C(5,9), D(6,5), E(9,2), F(10,8). x bo'yicha chap yarmi {A, B, C}, o'ng yarmi {D, E, F}.

- Chap yarmi: AB = 3^2 + 4^2 = 25, AC = 16 + 64 = 80, BC = 1 + 16 = 17. Eng kichik 17.
- O'ng yarmi: DE = 9 + 9 = 18, DF = 16 + 9 = 25, EF = 1 + 36 = 37. Eng kichik 18.
- `best` = 17 (kvadrat masofa). Chiziq x = 6 (o'ng yarmining birinchi nuqtasi D).
- Strip: (x - 6)^2 < 17 shartiga B (4), C (1), D (0), E (9), F (16) kiradi; A (25) kirmaydi. y bo'yicha tartib: E(2), B(5), D(5), F(8), C(9).

| Nuqta | Strip'dagi oldingi nuqtalar | Tekshiruv | Natija |
|---|---|---|---|
| E | - | - | strip = [E] |
| B | E: dy^2 = 9 < 17 | d(B,E) = 25 + 9 = 34 | best = 17 |
| D | B: dy^2 = 0 < 17 | d(D,B) = 4 | best = 4 |
| D (davom) | E: dy^2 = 9 < 4? yo'q | to'xtadi | |
| F | D: dy^2 = 9 < 4? yo'q | to'xtadi | |
| C | F: dy^2 = 1 < 4 | d(C,F) = 25 + 1 = 26 | best = 4 |
| C (davom) | D: dy^2 = 16 < 4? yo'q | to'xtadi | |

Javob 4 (B va D, har xil yarmidan). Muhim: har yarmning ichida eng yaqin juftlik 17 va 18 edi, kesib o'tuvchi juftlik esa undan yaxshiroq chiqdi. Taqqoslash sharti `dy^2 < best`: best kamaygani sari ichki sikl qisqaradi.

### Kod

Rekursiya x bo'yicha saralangan massiv bo'lagi `[lo, hi)` ustida ishlaydi va qaytishda bo'lakni y bo'yicha saralangan holda qoldiradi (merge sort kabi). Shu tufayli strip'ni topish uchun alohida sort kerak emas.

```ts run
type Point = { x: number; y: number };

let evaluations = 0;
function dist2(p: Point, q: Point): number {
  evaluations++;
  return (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
}

function closestBrute(points: Point[]): number {
  let best = Infinity;
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) best = Math.min(best, dist2(points[i], points[j]));
  }
  return best;
}

function closestPair(points: Point[]): number {
  if (points.length < 2) return Infinity;
  const px = points.slice().sort((a, b) => a.x - b.x || a.y - b.y);
  const buf: Point[] = new Array(px.length);

  function solve(lo: number, hi: number): number {
    if (hi - lo <= 3) {
      let best = Infinity;
      for (let i = lo; i < hi; i++) {
        for (let j = i + 1; j < hi; j++) best = Math.min(best, dist2(px[i], px[j]));
      }
      const part = px.slice(lo, hi).sort((a, b) => a.y - b.y);
      for (let t = 0; t < part.length; t++) px[lo + t] = part[t];
      return best;
    }
    const mid = lo + Math.floor((hi - lo) / 2);
    const midX = px[mid].x;
    let best = Math.min(solve(lo, mid), solve(mid, hi));

    // y bo'yicha merge: endi px[lo..hi) y bo'yicha saralangan
    let i = lo;
    let j = mid;
    let k = lo;
    while (i < mid && j < hi) buf[k++] = px[i].y <= px[j].y ? px[i++] : px[j++];
    while (i < mid) buf[k++] = px[i++];
    while (j < hi) buf[k++] = px[j++];
    for (let t = lo; t < hi; t++) px[t] = buf[t];

    // strip: chiziqdan delta dan kam masofadagi nuqtalar, y tartibida
    const strip: Point[] = [];
    for (let t = lo; t < hi; t++) {
      const p = px[t];
      if ((p.x - midX) ** 2 >= best) continue;
      for (let s = strip.length - 1; s >= 0 && (p.y - strip[s].y) ** 2 < best; s--) {
        best = Math.min(best, dist2(p, strip[s]));
      }
      strip.push(p);
    }
    return best;
  }

  return solve(0, px.length);
}

const demo: Point[] = [
  { x: 1, y: 1 }, { x: 4, y: 5 }, { x: 5, y: 9 },
  { x: 6, y: 5 }, { x: 9, y: 2 }, { x: 10, y: 8 },
];
console.log(`demo: ${closestPair(demo)} (brute ${closestBrute(demo)})`);

let seed = 777;
function nextRandom(limit: number): number {
  seed = (seed * 48271) % 2147483647;
  return seed % limit;
}

for (const n of [1000, 2000, 4000]) {
  const pts: Point[] = [];
  for (let i = 0; i < n; i++) pts.push({ x: nextRandom(1000000), y: nextRandom(1000000) });
  evaluations = 0;
  const slow = closestBrute(pts);
  const slowEvals = evaluations;
  evaluations = 0;
  const fast = closestPair(pts);
  console.log(`n=${n} brute=${slow} (${slowEvals}) dc=${fast} (${evaluations})`);
}
```

```text
demo: 4 (brute 4)
n=1000 brute=317780 (499500) dc=317780 (1119)
n=2000 brute=154530 (1999000) dc=154530 (2286)
n=4000 brute=25681 (7998000) dc=25681 (4591)
```

Ikkala usul bir xil javob beradi, masofa hisoblashlari soni esa keskin farq qiladi: n = 4000 da brute 7 998 000 ta, divide and conquer esa 4591 ta. Bu tasodifiy nuqtalar uchun; eng yomon holat uchun kafolat quyidagicha.

### Murakkablik

Dastlabki sort O(n log n). Rekursiyada har darajada merge va strip tekshiruvi O(n): strip'dagi har nuqta uchun ko'pi bilan 7 ta masofa (isbot yuqorida), ya'ni O(n) masofa. T(n) = 2T(n/2) + O(n) = O(n log n). Xotira O(n).

### Nozik joylar

- **Bo'lish indeks bo'yicha.** Hamma nuqtaning x qiymati bir xil bo'lsa ham `mid` bo'lakni teng bo'ladi, rekursiya chuqurligi log n bo'ladi. Qiymat bo'yicha bo'lish (`x < midX`) bu holatda bo'lakni bo'sh qoldiradi.
- **Takroriy nuqtalar.** Ikkita bir xil nuqta masofasi 0. Base case yoki strip uni topadi; `best` 0 bo'lgach `< best` shartlari hech narsani o'tkazmaydi, bu to'g'ri: 0 dan yaxshi javob yo'q.
- **Ildiz olinmaydi.** Kvadrat masofa butun koordinatalarda aniq: suzuvchi nuqtali xato yo'q. Haqiqiy masofa kerak bo'lsa, oxirida bir marta `Math.sqrt`.
- **Base case.** `hi - lo <= 3` bo'lakni to'g'ridan-to'g'ri hal qilish merge uchun ikkitadan kam bo'lak qoldirmaslik uchun ham kerak.
- **Boshqa yondashuv.** cp-algorithms'da nuqtalarni `delta` o'lchamli kvadratlar to'riga joylab, faqat qo'shni kvadratlarni tekshiruvchi tasodifiy usul ham tasvirlangan (hash table kerak). Bu darsdagi usul deterministik.

## Misol: reyting farqi

Reyting farqi masalasi (inversiyalar) yuqorida ishladi. Endi uni mashq qilamiz.

### Mashq: inversiyalar soni

`countInversions(arr)` funksiyasini yozing. Starter faqat qo'shni juftliklarni sanaydi: `[3, 2, 1]` da 2 qaytaradi, to'g'risi 3. Uni merge sort asosidagi O(n log n) yechimga almashtiring.

```ts run
function countInversions(arr: number[]): number {
  // Hozir faqat qo'shni juftliklarni sanaydi
  let count = 0;
  for (let i = 0; i + 1 < arr.length; i++) {
    if (arr[i] > arr[i + 1]) count++;
  }
  return count;
}

console.log(countInversions([2, 4, 1, 3, 5]));
```

```ts test
function bruteCount(arr: number[]): number {
  let c = 0;
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) if (arr[i] > arr[j]) c++;
  }
  return c;
}
check("bo'sh massiv", () => countInversions([]) === 0);
check("bitta element", () => countInversions([7]) === 0);
check("saralangan massiv", () => countInversions([1, 2, 3, 4]) === 0);
check("[2, 4, 1, 3, 5] uchun 3", () => countInversions([2, 4, 1, 3, 5]) === 3);
check("teskari [3, 2, 1] uchun 3", () => countInversions([3, 2, 1]) === 3);
check("teng elementlar inversiya emas", () => countInversions([2, 2, 2]) === 0 && countInversions([2, 2, 1]) === 2);
check("tasodifiy kirish sodda hisob bilan mos", () => {
  let seed = 99;
  const arr: number[] = [];
  for (let i = 0; i < 800; i++) {
    seed = (seed * 48271) % 2147483647;
    arr.push((seed % 200) - 100);
  }
  return countInversions(arr) === bruteCount(arr);
});
check("kirish o'zgarmaydi", () => {
  const arr = [5, 1, 4, 2];
  countInversions(arr);
  return JSON.stringify(arr) === "[5,1,4,2]";
});
check("teskari saralangan 100000 elementda 4999950000", () => {
  const arr: number[] = [];
  for (let i = 100000; i >= 1; i--) arr.push(i);
  return countInversions(arr) === 4999950000;
});
```

Tahlil: har merge o'ngdan element olganda `mid - i` ni qo'shamiz; teng elementlarda chap oldin olinadi. Vaqt Theta(n log n), qo'shimcha xotira O(n).

## Qachon qo'llamaslik kerak

- **Kichik kirish.** n 100 atrofida bo'lsa, ikki halqali yechim aniqroq, qisqaroq va yetarlicha tez. Divide and conquer kodi (buf, rekursiya, base case) ko'proq xato imkoniyati beradi.
- **Qismlar bir-biriga bog'liq bo'lsa.** Ikki yarmi mustaqil hal qilinmasa va birlashtirish O(n) dan qimmat bo'lsa, T(n) = 2T(n/2) + f(n) foyda bermaydi (f(n) yetakchi hadga aylanadi, 4-dars).
- **Qismlar takrorlansa.** Bo'lingan qismlar bir-biriga o'xshash va ko'p marta qayta hisoblansa (Fibonacci), divide and conquer emas, dynamic programming kerak (66-dars).
- **Onlayn so'rovlar.** Inversiyalar soni har yangi element qo'shilganda so'ralsa, merge sort har safar hammasini qayta hisoblaydi. Bunday holatda Fenwick tree kabi tuzilmalar mos.
- **Yaqin nuqtalarni ko'p so'rash.** "Bu nuqtaga eng yaqin qo'shni qaysi?" kabi so'rovlar uchun alohida tuzilma (k-d daraxt, grid) kerak; bu darsdagi algoritm bitta global eng yaqin juftlikni topadi.
- **Rekursiya chuqurligi.** Bu darsdagi ikki algoritmda chuqurlik log n, shuning uchun xavfsiz. Bo'lish teng bo'lmasa (qiymat bo'yicha bo'lish), chuqurlik n ga yetishi mumkin (32-dars).

## Intervyuda

Tanib olish belgilari: "juftliklarni sanash, juftlikda tartib shart", "massiv qanchalik saralanmagan", "ikki reyting farqi". Birinchi fikr "O(n^2), ikki sikl", keyingisi "merge sort paytida sanasa bo'ladimi?". Geometriyada: "n ta nuqta, eng yaqin ikkitasi".

Ko'p xatolar:

- Merge'da `mid - i` o'rniga 1 qo'shish (faqat bitta inversiya sanaladi).
- Tenglikda noto'g'ri tomonni olish (`<` o'rniga `<=`).
- Natijani 32-bit bilan saqlash.
- Merge'dan keyin massivni asl joyiga qaytarib yozishni unutish: keyingi daraja saralanmagan qismni ko'radi.
- Eng yaqin juftlikda strip uchun `delta` ni ildiz bilan, yarmlar natijasini esa kvadrat bilan solishtirib, o'lchovlarni aralashtirish.
- Strip'ni y bo'yicha saralamasdan "keyingi 7 ta" qoidasini qo'llash.

Mashhur masalalar: "Count of Smaller Numbers After Self", "Reverse Pairs", "Global and Local Inversions", "Closest Pair of Points" (klassik masala).

## Xulosa

- Divide and conquer: bo'lish, hal qilish, birlashtirish. Birlashtirish O(n) bo'lsa, T(n) = 2T(n/2) + Theta(n) = Theta(n log n).
- Inversiyalar merge sort paytida sanaladi: o'ngdan element olinganda chapda qolgan `mid - i` ta element unga nisbatan inversiya hosil qiladi. Tenglikda chap element oldin olinadi.
- Inversiyalar soni n(n-1)/2 gacha bo'ladi (n = 100 000 da 4 999 950 000): 32-bitga sig'maydi, oddiy Number yetadi.
- Eng yaqin juftlik: x bo'yicha teng bo'lamiz, delta = ikki yarmning eng yaxshisi, faqat chiziqdan delta masofadagi strip'ni y tartibida tekshiramiz, har nuqtani keyingi 7 tagacha nuqta bilan solishtiramiz (8 ta kvadrat isboti).
- y bo'yicha tartibni merge bilan saqlasak O(n log n), har safar sort qilsak O(n log^2 n).
- Bo'lish indeks bo'yicha qilinadi; kvadrat masofa butun koordinatalarda aniq va ildizsiz.
