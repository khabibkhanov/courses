---
n: 25
slug: heap-intro-timsort
title: "Heap sort, introsort va TimSort (Array.prototype.sort ichida)"
summary: "Heap sort: massivdagi binary heap, O(n) da qurish, joyida O(n log n); nega amalda quick sort'dan sekin va barqaror emas. Introsort: chuqurlik limiti va heap sort'ga o'tish. TimSort: tabiiy run'lar, minrun, binary insertion, run stack va barqaror birlashtirish, galloping; V8 7.0 da Array.prototype.sort ichiga kirishi, ECMAScript 2019 barqarorlik talabi."
duration: 65
sources:
  - id: v8-sort
    note: "Getting things sorted in V8: V8 7.0 / Chrome 70 da barqaror TimSort, eski quicksort + insertion sort (uzunlik < 10), run stack invariantlari, oldindan va keyin ishlov berish (undefined va bo'sh joylar)"
  - id: timsort
    note: "listsort.txt: natural run, minrun, binary insertion sort, faqat qo'shni run'larni birlashtirish (barqarorlik), galloping, vaqtinchalik massiv hajmi (N/2 gacha); hozirgi tavsif powersort birlashtirish strategiyasiga o'tgan"
  - id: clrs
    note: "6-bob (Heapsort): heap xossasi, Build-Max-Heap ning O(n) tahlili, heap sort; 7-bobdagi quicksort bilan taqqoslash"
quiz:
  - q: "Heap sort'ning birinchi bosqichi, massivni max-heap'ga aylantirish, qancha vaqt oladi va nega?"
    options:
      - "Theta(n log n): n ta elementning har biri log n qadam pastga tushadi"
      - "Theta(n^2): har element heap'dagi barcha boshqa elementlar bilan solishtiriladi"
      - "O(n): tugunlarning ko'pi past, sift-down ishlari yig'indisi n tartibida"
      - "O(log n): sift-down'ni faqat ildizdan bir marta pastga bajarish yetarli"
    answer: 2
    explain: "Barglar (tugunlarning yarmiga yaqini) allaqachon heap, ular uchun ish yo'q, sift-down faqat ichki tugunlardan boshlanadi. Balandligi h bo'lgan tugunlar ko'pi bilan taxminan n / 2^(h+1) ta va har biri sift-down'da ko'pi bilan h qadam qiladi. Yig'indi n * sum h / 2^(h+1) <= n bo'lib, O(n) chiqadi. Theta(n log n) ishonarli ko'rinadi, lekin bu yuqori chegara juda qo'pol. Butun heap sort baribir O(n log n): asosiy ish n - 1 marta maksimumni olib, sift-down qilishda."
  - q: "Heap sort eng yomon holatda ham O(n log n) va joyida, lekin amalda odatda quick sort'dan sekin. Asosiy sabab?"
    options:
      - "Xotirada sakrab o'tadi (cache'ga yomon) va ko'proq taqqoslaydi"
      - "Heap sort barqarorlikni saqlashga qo'shimcha vaqt sarflaydi"
      - "Heap sort O(n) qo'shimcha xotira ajratib, unga nusxa ko'chiradi"
      - "Heap qurish bosqichining o'zi O(n^2) bo'lib, vaqtni yeydi"
    answer: 0
    explain: "Sift-down elementni ota-ona, bola, nevara bo'ylab pastga tushiradi (indekslar 2i + 1, 2i + 2): indekslar ikki baravar sakraydi va katta massivda cache miss'lar ko'payadi. Bundan tashqari har qadamda ikkita taqqoslash (ikkala bola, keyin ota-ona), shuning uchun taqqoslashlar (2 n log2 n atrofida) quick sort'nikidan ko'p. Heap sort barqaror emas va joyida ishlaydi (O(1) qo'shimcha xotira), heap qurish esa O(n)."
  - q: "Introsort nega eng yomon holatda ham O(n log n)?"
    options:
      - "Pivotni har qadamda aniq median qilib, teng ikkiga bo'ladi"
      - "Butun massivni merge sort bilan saralab, buffer'dan foydalanadi"
      - "Tasodifiy pivot tanlab, yomon bo'linish ehtimolini nolga tushiradi"
      - "Chuqurlik 2 log2 n dan oshsa, o'sha qismni heap sort bilan tugatadi"
    answer: 3
    explain: "Quick sort chuqurlik chegarasigacha har darajada jami O(n) ish qiladi: 2 log2 n daraja = O(n log n). Chegaradan oshgan qism yomon bo'linish belgisi, uni heap sort'ga beramiz: u eng yomon holatda ham O(m log m). Ikkalasining yig'indisi O(n log n). Tasodifiy pivot kafolat emas (faqat kutilgan vaqt), median topish alohida qimmat. Merge sort ishlatilmaydi: u O(n) xotira talab qiladi."
  - q: "Allaqachon saralangan 1 000 000 elementli massivni TimSort qancha vaqtda saralaydi?"
    options:
      - "Theta(n log n): TimSort kirishning tayyor tartibini sezmaydi"
      - "O(n): butun massiv bitta run bo'ladi, birlashtirish kerak bo'lmaydi"
      - "O(1): massiv saralangani dvigatelga oldindan belgilab qo'yilgan"
      - "O(n^2): bitta uzun run'da binary insertion sort ishlaydi"
    answer: 1
    explain: "TimSort massivni chapdan o'ngga skanerlaydi va saralangan (yoki qat'iy kamayuvchi, uni teskarilaydi) qismlarni run sifatida ajratadi. Hamma massiv bitta run bo'lsa, birlashtirish yo'q va ish n - 1 taqqoslash. V8 blogi ham aynan shuni aytadi: allaqachon saralangan ketma-ketlik O(n) da saralanadi. O(1) bo'lmaydi: saralanganini bilish uchun hamma elementni ko'rish kerak."
  - q: "TimSort nega faqat qo'shni run'larni birlashtiradi (masalan, A, B, C ketma-ket run'larda A bilan C ni to'g'ridan-to'g'ri emas)?"
    options:
      - "Cache uchun: barqarorlik birlashtirish tartibiga bog'liq emas"
      - "Rekursiv tuzilishda faqat bitta ota-onadagi run'lar ko'rinadi"
      - "Barqarorlik uchun: aks holda teng elementlar tartibi buziladi"
      - "Qo'shni bo'lmagan run'larni merge qilish texnik jihatdan mumkinmas"
    answer: 2
    explain: "Agar A, B, C uchalasida ham teng kalitli element bo'lsa, boshlang'ich tartib A, B, C. A bilan C ni birlashtirsak, C ning elementi B ning elementidan oldinga o'tadi. Faqat qo'shni run'lar birlashtirilsa (A+B yoki B+C), teng elementlar nisbiy tartibini saqlaydi. Cache foydasi ikkinchi darajali sabab. Mumkin emas deb bo'lmaydi: birlashtirish texnik jihatdan ishlaydi, lekin natija noto'g'ri tartibli bo'lardi."
  - q: "ECMAScript 2019 dan keyin Array.prototype.sort haqida qaysi gap to'g'ri?"
    options:
      - "Saralash barqaror bo'lishi shart, algoritm esa belgilanmagan"
      - "Spetsifikatsiya aynan TimSort ishlatilishini talab qiladi"
      - "Spetsifikatsiya eng yomon holatda O(n log n) ni kafolatlaydi"
      - "Saralash barqarorligi shart emas, u faqat Chrome'da mavjud"
    answer: 0
    explain: "ECMA-262 saralash tartibi barqaror bo'lishini talab qiladi (teng kalitlarda boshlang'ich tartib saqlanadi) va algoritmni tanlashni dvigatelga qoldiradi; MDN ham vaqt va xotira murakkabligi kafolatlanmasligini yozadi. V8 7.0 (Chrome 70) dan beri TimSort ishlatadi. Boshqa dvigatellar boshqa barqaror algoritm ishlatishi mumkin."
task:
  title: "TimSort run'larini rejalashtirish"
  prompt: |
    TimSort massivni chapdan o'ngga skanerlab "run" larga ajratadi. `planRuns(arr, minrun)` funksiyasini yozing: har bir run uzunligini chapdan o'ngga qaytarsin (run'lar uzunliklari yig'indisi `arr.length` ga teng).

    Qoidalar, joriy boshlanish indeksi `lo` uchun:
    1. **Tabiiy run:** agar `arr[lo + 1] < arr[lo]` bo'lsa, u qat'iy kamayuvchi: `arr[k] < arr[k - 1]` bajarilguncha davom etadi. Aks holda kamaymaydigan: `arr[k] >= arr[k - 1]` bajarilguncha davom etadi. Bitta qolgan element bitta run.
    2. **To'ldirish:** tabiiy run uzunligi `minrun` dan kichik bo'lsa, run uzunligi `min(minrun, arr.length - lo)` bo'ladi (qisqa run keyingi elementlar hisobiga uzaytiriladi).
    3. Keyingi run `lo + uzunlik` dan boshlanadi.

    Qat'iy kamayuvchi (teng elementlarsiz) shart muhim: teskarilanganda teng elementlar tartibi buzilmasligi uchun.

    Cheklovlar: 0 <= n <= 200 000, minrun >= 1.

    Misollar:
    - [1, 2, 3, 4], minrun = 1 -> [4]
    - [4, 3, 2, 1], minrun = 1 -> [4]
    - [3, 2, 2, 1], minrun = 1 -> [2, 2]
    - [1, 2, 1, 2, 1, 2, 1, 2], minrun = 4 -> [4, 4]
  lang: ts
  starter: |
    function planRuns(arr: number[], minrun: number): number[] {
      const lengths: number[] = [];
      const n = arr.length;
      let lo = 0;
      while (lo < n) {
        // Hozir faqat kamaymaydigan run'lar qidiriladi, minrun hisobga olinmaydi
        let end = lo + 1;
        while (end < n && arr[end] >= arr[end - 1]) end++;
        lengths.push(end - lo);
        lo = end;
      }
      return lengths;
    }

    console.log(JSON.stringify(planRuns([4, 3, 2, 1], 1)));
  solution: |
    function planRuns(arr: number[], minrun: number): number[] {
      const lengths: number[] = [];
      const n = arr.length;
      let lo = 0;
      while (lo < n) {
        let end = lo + 1;
        if (end < n) {
          if (arr[end] < arr[lo]) {
            // Qat'iy kamayuvchi run
            end++;
            while (end < n && arr[end] < arr[end - 1]) end++;
          } else {
            // Kamaymaydigan run
            end++;
            while (end < n && arr[end] >= arr[end - 1]) end++;
          }
        }
        let length = end - lo;
        if (length < minrun) length = Math.min(minrun, n - lo);
        lengths.push(length);
        lo += length;
      }
      return lengths;
    }

    console.log(JSON.stringify(planRuns([4, 3, 2, 1], 1)));
  solutionNotes: |
    - G'oya: `lo` dan boshlab birinchi ikki elementga qarab yo'nalishni aniqlaymiz (qat'iy kamayuvchi yoki kamaymaydigan) va shu yo'nalish bo'yicha eng uzun prefiksni olamiz. Qisqa bo'lsa `minrun` gacha (yoki massiv oxirigacha) uzaytiramiz: TimSort buni binary insertion sort bilan bajaradi.
    - Qat'iy kamayuvchi shart: teskarilash teng elementlarning nisbiy tartibini buzadi, shuning uchun teng element run'ni uzmasa bo'lmaydi. `[3, 2, 2, 1]` da run `[3, 2]` va yangi run `[2, 1]`.
    - Starter xatosi: kamayuvchi run'larni tanimaydi (`[4, 3, 2, 1]` to'rtta run beradi) va `minrun` ni hisobga olmaydi.
    - Murakkablik: vaqt O(n) (har element bir marta ko'riladi), xotira O(n/minrun) natija uchun.
    - Nozik joy: run bitta element qolganda ham to'g'ri ishlashi kerak (`end < n` tekshiruvi), uzaytirishda esa `n - lo` dan oshmasligi kerak.
  checklist:
    - "To'liq o'suvchi va to'liq qat'iy kamayuvchi massiv bitta run beradi"
    - "Teng elementlar kamayuvchi run'ni uzadi: [3, 2, 2, 1] uchun [2, 2]"
    - "Qisqa run minrun gacha uzaytiriladi, oxirgi run massiv oxirida to'xtaydi"
    - "Bo'sh massiv va bitta element ishlanadi"
    - "200 000 elementli kirishda tez ishlaydi"
---

## Muammo

Quick sort (24-dars) o'rtacha tez, lekin eng yomon holati O(n^2) va barqaror emas. Merge sort (23-dars) barqaror va har doim n log n, lekin O(n) buffer talab qiladi hamda kirish tuzilishini ko'rmaydi. Real kutubxona uchun talablar uch: eng yomon holat kafolati, barqarorlik (ECMAScript 2019 dan talab) va real ma'lumotda tezlik. Real ma'lumot kamdan-kam butunlay tasodifiy: log'lar vaqt bo'yicha deyarli saralangan, jadval oldin tartibga solingan, kichik tuzatishlar bilan.

JavaScript tarixi shuni ko'rsatadi. `Array.prototype.sort` V8'da uzoq vaqt quick sort edi: pivot birinchi, oxirgi va uchinchi elementning medianasi, 10 dan qisqa bo'laklar insertion sort bilan, eng yomon holat O(n^2) va barqaror emas. V8 7.0 (Chrome 70) dan boshlab u TimSort: barqaror, eng yomon holat O(n log n), saralangan kirishda O(n). Bu darsda uchta algoritmni ko'ramiz. Heap sort va introsort quick sort'ning eng yomon holatiga qarshi choralar, TimSort esa real ma'lumot tuzilishidan foydalanuvchi algoritm.

Taqqoslash narxi ham muhim. V8 blogi qayd etadi: dinamik tillarda taqqoslash odatda xotiraga murojaatdan bir tartibga qimmat, chunki u foydalanuvchi kodini chaqiradi (`compareFn`). Demak taqqoslashlar sonini kamaytirish yutuq beradi va TimSort aynan shu yo'nalishda ishlaydi.

## Asosiy g'oya

### Heap sort

**Heap** massivda saqlanadigan to'liq ikkilik daraxt: `i`-elementning bolalari `2i + 1` va `2i + 2`, otasi `floor((i - 1) / 2)`. Max-heap xossasi: har element o'z bolalaridan kam emas, demak ildiz (`a[0]`) maksimum. Heap'ning to'liq nazariyasi (qo'shish, o'chirish, priority queue sifatida) 47-darsda. Hozir bizga ikki amal kerak.

**Sift-down:** elementni uning bolalaridan kattasi bilan solishtirib, kichik bo'lsa almashtiramiz va pastga davom etamiz. Ko'pi bilan daraxt balandligicha qadam: log n.

Heap sort ikki bosqich:

1. **Heap qurish.** Oxirgi ichki tugundan (`n/2 - 1`) ildizgacha sift-down qilamiz. Barglar allaqachon heap.
2. **Saralash.** Ildiz (maksimum) ni oxirgi o'ringa almashtiramiz, heap hajmini bittaga kamaytiramiz va yangi ildizni sift-down qilamiz. Takrorlaymiz.

**Invariant:** `end` iteratsiyasi boshida `a[0..end]` max-heap va `a[end+1..n-1]` eng katta elementlarning saralangan oxiri. Quyida `[4, 10, 3, 5, 1, 8, 7]` uchun har qadam.

```ts run
// a[0..end] oralig'ida root'dagi elementni pastga tushiradi (max-heap)
function siftDown(a: number[], root: number, end: number): void {
  while (true) {
    let child = 2 * root + 1;
    if (child > end) return;
    if (child + 1 <= end && a[child + 1] > a[child]) child++;
    if (a[root] >= a[child]) return;
    [a[root], a[child]] = [a[child], a[root]];
    root = child;
  }
}

function heapSort(a: number[]): void {
  const n = a.length;
  // 1) Heap qurish: oxirgi ota-onadan boshlab ildizgacha
  for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(a, i, n - 1);
  console.log(`heap: ${a.join(" ")}`);
  // 2) Maksimumni oxiriga o'tkazib, heap'ni qisqartiramiz
  for (let end = n - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    siftDown(a, 0, end - 1);
    console.log(`end=${end}: ${a.join(" ")}`);
  }
}

const data = [4, 10, 3, 5, 1, 8, 7];
console.log(`boshlang'ich: ${data.join(" ")}`);
heapSort(data);
```

```text
boshlang'ich: 4 10 3 5 1 8 7
heap: 10 5 8 4 1 3 7
end=6: 8 5 7 4 1 3 10
end=5: 7 5 3 4 1 8 10
end=4: 5 4 3 1 7 8 10
end=3: 4 1 3 5 7 8 10
end=2: 3 1 4 5 7 8 10
end=1: 1 3 4 5 7 8 10
```

Heap `10 5 8 4 1 3 7` daraxt shaklida: ildiz 10, bolalari 5 va 8, ularning bolalari 4, 1 va 3, 7. Har ota-ona o'z bolalaridan kam emas. Birinchi almashtirishdan keyin 10 oxirga ketdi, yangi ildiz 7 pastga tushdi (8 bilan almashdi) va massiv `8 5 7 4 1 3 | 10` bo'ldi. Chiziqdan o'ngdagi qism saralangan.

Murakkablik. Heap qurish O(n): balandligi h bo'lgan tugunlar ko'pi bilan n / 2^(h+1) ta, har biri sift-down'da ko'pi bilan h qadam qiladi, yig'indi n * sum h / 2^(h+1) <= n (3-dars: geometrik yig'indilar). Ikkinchi bosqichda n - 1 ta sift-down, har biri ko'pi bilan log2 n daraja, har darajada ikkita taqqoslash: jami ~2n log2 n taqqoslash (algs4 `Heap` izohi ham shunday yozadi). Umumiy vaqt eng yomon holatda O(n log n), qo'shimcha xotira O(1), barqaror emas (ildizni oxiriga almashtirish teng elementlarni sakratadi).

Nega amalda quick sort'dan sekin: sift-down indekslari ikki baravar sakraydi (`2i + 1`), katta massivda bu cache miss'lar ko'payishi demak (6-dars); taqqoslashlar ham ko'proq. Heap sort adaptiv ham emas: saralangan massivni ham to'liq vaqtda ishlaydi.

### Introsort

Quick sort yaxshi, lekin yomon kirishlarda sekin; heap sort sekinroq, lekin kafolatli. Introsort ikkalasini birlashtiradi: quick sort bilan boshlaymiz va rekursiya chuqurligini sanaymiz. Chuqurlik 2 * floor(log2 n) dan oshsa, bu quick sort yomon bo'linayotganini bildiradi: joriy oraliqni heap sort bilan tugatamiz. Odatda qisqa bo'laklarda insertion sort ham qo'shiladi (22-dars).

Kafolat isboti: chegaragacha quick sort ko'pi bilan 2 log2 n daraja chuqurlikka tushadi, har darajada partition'lar jami O(n) ish qiladi: O(n log n). Chegaradan oshgan har bir oraliq heap sort bilan O(m log m) da tugaydi, oraliqlar o'zaro kesishmaydi, yig'indi O(n log n). Eng yomon holat O(n log n), o'rtacha holat quick sort bilan bir xil. Introsort barqaror emas.

```ts run
type Counter = { comparisons: number; fallbacks: number };

function siftDown(a: number[], lo: number, root: number, end: number, c: Counter): void {
  // lo: heap boshlanadigan indeks; root va end mutlaq indekslar
  while (true) {
    let child = lo + 2 * (root - lo) + 1;
    if (child > end) return;
    if (child + 1 <= end) {
      c.comparisons++;
      if (a[child + 1] > a[child]) child++;
    }
    c.comparisons++;
    if (a[root] >= a[child]) return;
    [a[root], a[child]] = [a[child], a[root]];
    root = child;
  }
}

function heapSortRange(a: number[], lo: number, hi: number, c: Counter): void {
  const n = hi - lo + 1;
  for (let i = lo + (n >> 1) - 1; i >= lo; i--) siftDown(a, lo, i, hi, c);
  for (let end = hi; end > lo; end--) {
    [a[lo], a[end]] = [a[end], a[lo]];
    siftDown(a, lo, lo, end - 1, c);
  }
}

function partition(a: number[], lo: number, hi: number, c: Counter): number {
  const pivot = a[hi];
  let store = lo;
  for (let j = lo; j < hi; j++) {
    c.comparisons++;
    if (a[j] < pivot) {
      [a[store], a[j]] = [a[j], a[store]];
      store++;
    }
  }
  [a[store], a[hi]] = [a[hi], a[store]];
  return store;
}

// Introsort: ataylab oddiy (oxirgi element) pivot; chuqurlik limitidan oshsa heap sort
function introSort(a: number[], lo: number, hi: number, depthLimit: number, c: Counter): void {
  while (lo < hi) {
    if (depthLimit === 0) {
      c.fallbacks++;
      heapSortRange(a, lo, hi, c);
      return;
    }
    depthLimit--;
    const p = partition(a, lo, hi, c);
    // kichik qismga rekursiya, katta qismga sikl
    if (p - lo < hi - p) {
      introSort(a, lo, p - 1, depthLimit, c);
      lo = p + 1;
    } else {
      introSort(a, p + 1, hi, depthLimit, c);
      hi = p - 1;
    }
  }
}

function plainQuick(a: number[], lo: number, hi: number, c: Counter): void {
  if (lo >= hi) return;
  const p = partition(a, lo, hi, c);
  plainQuick(a, lo, p - 1, c);
  plainQuick(a, p + 1, hi, c);
}

const n = 2000;
const sorted = Array.from({ length: n }, (_, i) => i);
const limit = 2 * Math.floor(Math.log2(n));

const a1 = [...sorted];
const c1: Counter = { comparisons: 0, fallbacks: 0 };
plainQuick(a1, 0, n - 1, c1);
console.log(`oddiy quick sort: taqqoslash=${c1.comparisons}`);

const a2 = [...sorted];
const c2: Counter = { comparisons: 0, fallbacks: 0 };
introSort(a2, 0, n - 1, limit, c2);
console.log(`introsort: chuqurlik limiti=${limit} taqqoslash=${c2.comparisons} heap sort'ga o'tish=${c2.fallbacks} saralangan=${a2.every((v, i) => v === i)}`);
```

```text
oddiy quick sort: taqqoslash=1999000
introsort: chuqurlik limiti=20 taqqoslash=78644 heap sort'ga o'tish=1 saralangan=true
```

Ataylab eng yomon kirish: pivot oxirgi element, massiv saralangan. Oddiy quick sort n(n-1)/2 = 1 999 000 taqqoslash qiladi. Introsort 20 ta partition'dan keyin (har biri bitta elementni olib tashlaydi) chegaraga yetadi, qolgan 1980 elementni heap sort bilan tugatadi: jami 78 644 taqqoslash, 25 baravar kam. Real introsort tasodifiy yoki median pivot ishlatadi va heap sort'ga o'tish juda kam bo'ladi; biz uni ko'rsatish uchun ataylab yomon pivot ishlatdik.

### TimSort

Tim Peters 2002 yilda Python uchun yaratgan va V8 blogi uni "adaptiv barqaror merge sort varianti" deb ta'riflaydi. Asosiy kuzatish: real ma'lumotda allaqachon saralangan bo'laklar ko'p. TimSort ularni topadi va faqat ularni birlashtiradi.

**1. Run'larni topish.** Massiv chapdan o'ngga skanerlanadi. **Run**: boshlanishdagi eng uzun kamaymaydigan yoki qat'iy kamayuvchi qism. Qat'iy kamayuvchi run teskarilanib o'sadigan run'ga aylantiriladi (shuning uchun "qat'iy": teng elementlarni teskarilash barqarorlikni buzadi, `listsort.txt` ham shuni ta'kidlaydi).

**2. Minrun.** Run juda qisqa bo'lsa (tasodifiy kirishda ko'pincha 2-3 element), u keyingi elementlar hisobiga `minrun` gacha uzaytiriladi va uzaytirilgan qism **binary insertion sort** bilan saralanadi (22-dars: o'rin binary search bilan topiladi, taqqoslashlar kam, bo'lak qisqa bo'lgani uchun ko'chirishlar arzon). `listsort.txt` bo'yicha minrun 32-64 atrofida (hisoblash tafsiloti versiyalar orasida o'zgargan); N < 64 bo'lsa butun massiv binary insertion bilan saralanadi. Natijada tasodifiy kirishda barcha run'lar bir xil uzunlikda va birlashtirishlar muvozanatli.

**3. Run stack.** Topilgan run'lar stackka (boshlanish indeksi va uzunlik) qo'yiladi. Har yangi run'dan keyin stack tekshiriladi va run'lar qoida bo'yicha birlashtiriladi. V8 blogi invariantlarni beradi: stackdagi uchta yuqori run A (eng yuqori), B, C uchun |C| > |B| + |A| va |B| > |A|. Buzilsa, B ni A va C ning kichigi bilan birlashtiramiz (|C| <= |B| + |A| holatida), yoki A bilan (|B| <= |A| holatida). Birinchi invariant run uzunliklari kamida Fibonachchi sonlari kabi o'sishini kafolatlaydi, shuning uchun stack hajmi logarifmik va V8 uni 85 ga teng ajratadi (2^64 uzunlikka yetadi). Shu bilan birga birlashtirishni kechiktirib kirishdagi yangi tuzilishdan foydalanamiz, lekin juda kechiktirmaymiz (run'ning ma'lumoti hali cache'da).

**4. Faqat qo'shni run'lar.** Barqarorlik uchun faqat ketma-ket turgan run'lar birlashtiriladi. Agar A:10000, B:20000, C:10000 uchalasida teng element bo'lsa, A va C ni birlashtirsak, C dagi element B dagisi oldiga o'tadi. `listsort.txt` aynan shu misolni keltiradi.

**5. Galloping.** Birlashtirishda bir run ketma-ket MIN_GALLOP marta g'olib chiqsa, TimSort bitta-bitta taqqoslashni to'xtatib, ikkinchi run ichida exponential + binary search bilan butun bo'lakning o'rnini topadi va uni birdaniga ko'chiradi. Klasterlangan ma'lumotda bu taqqoslashlarni keskin kamaytiradi; tasodifiy ma'lumotda zarar bermasligi uchun chegara moslashadi.

**Xotira.** Birlashtirish qisqaroq run'ni vaqtinchalik massivga ko'chiradi: N/2 elementgacha (`listsort.txt`; V8 blogi ham "n/2 dan oshmaydi" deydi). Natija: TimSort O(n) gacha xotira ishlatadi, hamma holatda O(n log n), saralangan kirishda O(n) taqqoslash.

Merge strategiyasi haqida: hozirgi CPython `listsort.txt` birlashtirish tartibi uchun "powersort" (Munro va Wild) strategiyasidan foydalanishini yozadi: avvalgi, Fibonachchiga asoslangan invariantlar o'rniga. V8 blogi esa yuqoridagi invariantlarni tasvirlaydi. G'oya (run, minrun, qo'shni birlashtirish) bir xil, faqat qaysi run'larni qachon birlashtirish qoidasi farq qiladi.

## Chuqurroq: soddalashtirilgan TimSort va uning hisobi

Quyida TimSort'ning asosiy qismlarini (run topish, binary insertion, V8 blogidagi stack invariantlari, qo'shni birlashtirish) o'zimiz yozamiz. Galloping va minrun'ning murakkab hisobi yo'q: `minrun = 32` doimiy. U real implementatsiya emas, lekin g'oyani o'lchash uchun yetadi. Bir xil massivlarda oddiy merge sort bilan taqqoslash soni chiqariladi va natija o'rnatilgan barqaror `sort` bilan tekshiriladi (id bo'yicha). n = 4096.

```ts run
type Rec = { key: number; id: number };
type Run = { start: number; length: number };
type Counter = { comparisons: number };

const MINRUN = 32;

function timSortLike(a: Rec[], counter: Counter): void {
  const n = a.length;
  const stack: Run[] = [];
  let lo = 0;
  while (lo < n) {
    let runLength = countRun(a, lo, n, counter);
    if (runLength < MINRUN) {
      const forced = Math.min(MINRUN, n - lo);
      binaryInsertion(a, lo, lo + runLength, lo + forced, counter);
      runLength = forced;
    }
    stack.push({ start: lo, length: runLength });
    collapse(a, stack, counter);
    lo += runLength;
  }
  while (stack.length > 1) mergeAt(a, stack, stack.length - 2, counter);
}

// lo dan boshlanadigan tabiiy run uzunligi; qat'iy kamayuvchi bo'lsa teskarilaydi
function countRun(a: Rec[], lo: number, n: number, c: Counter): number {
  if (lo + 1 === n) return 1;
  let hi = lo + 1;
  c.comparisons++;
  if (a[hi].key < a[lo].key) {
    while (hi + 1 < n && (c.comparisons++, a[hi + 1].key < a[hi].key)) hi++;
    for (let i = lo, j = hi; i < j; i++, j--) [a[i], a[j]] = [a[j], a[i]];
  } else {
    while (hi + 1 < n && (c.comparisons++, a[hi + 1].key >= a[hi].key)) hi++;
  }
  return hi - lo + 1;
}

// a[lo..start-1] saralangan; a[start..end-1] ni binary insertion bilan qo'shadi (barqaror)
function binaryInsertion(a: Rec[], lo: number, start: number, end: number, c: Counter): void {
  for (let i = start; i < end; i++) {
    const item = a[i];
    let left = lo;
    let right = i;
    while (left < right) {
      const mid = (left + right) >> 1;
      c.comparisons++;
      if (item.key < a[mid].key) right = mid;
      else left = mid + 1;
    }
    for (let j = i; j > left; j--) a[j] = a[j - 1];
    a[left] = item;
  }
}

// Stack invariantlari: |C| > |B| + |A| va |B| > |A| (A eng yuqorida)
function collapse(a: Rec[], stack: Run[], c: Counter): void {
  while (stack.length > 1) {
    const top = stack.length - 1;
    const lenA = stack[top].length;
    const lenB = stack[top - 1].length;
    const lenC = top >= 2 ? stack[top - 2].length : Infinity;
    if (lenC <= lenB + lenA) {
      // B ni A va C dan kichigi bilan birlashtiramiz
      if (lenC < lenA) mergeAt(a, stack, top - 2, c);
      else mergeAt(a, stack, top - 1, c);
    } else if (lenB <= lenA) {
      mergeAt(a, stack, top - 1, c);
    } else {
      break;
    }
  }
}

// stack[i] va stack[i + 1] qo'shni run'larni birlashtiradi (chap run nusxalanadi)
function mergeAt(a: Rec[], stack: Run[], i: number, c: Counter): void {
  const left = stack[i];
  const right = stack[i + 1];
  const temp = a.slice(left.start, left.start + left.length);
  let p = 0;
  let q = right.start;
  let k = left.start;
  const rightEnd = right.start + right.length;
  while (p < temp.length && q < rightEnd) {
    c.comparisons++;
    if (a[q].key < temp[p].key) a[k++] = a[q++];
    else a[k++] = temp[p++];
  }
  while (p < temp.length) a[k++] = temp[p++];
  stack.splice(i, 2, { start: left.start, length: left.length + right.length });
}

// Taqqoslash uchun oddiy merge sort
function plainMerge(a: Rec[], c: Counter): void {
  const buffer: Rec[] = new Array(a.length);
  function sort(lo: number, hi: number): void {
    if (hi - lo < 2) return;
    const mid = lo + ((hi - lo) >> 1);
    sort(lo, mid);
    sort(mid, hi);
    let i = lo;
    let j = mid;
    let k = lo;
    while (i < mid && j < hi) {
      c.comparisons++;
      if (a[j].key < a[i].key) buffer[k++] = a[j++];
      else buffer[k++] = a[i++];
    }
    while (i < mid) buffer[k++] = a[i++];
    while (j < hi) buffer[k++] = a[j++];
    for (k = lo; k < hi; k++) a[k] = buffer[k];
  }
  sort(0, a.length);
}

let seed = 99;
function rand(max: number): number {
  seed = (seed * 48271) % 2147483647;
  return seed % max;
}

const n = 4096;
const mk = (keys: number[]): Rec[] => keys.map((key, id) => ({ key, id }));
const randomKeys = Array.from({ length: n }, () => rand(1000000));
const sortedKeys = Array.from({ length: n }, (_, i) => i * 3);
const reversedKeys = [...sortedKeys].reverse();
const tailKeys = [...sortedKeys.slice(0, n - 10), ...Array.from({ length: 10 }, () => rand(3 * n))];
const twoRuns = [...Array.from({ length: n / 2 }, (_, i) => i * 2), ...Array.from({ length: n / 2 }, (_, i) => i * 2 + 1)];
const fewValues = Array.from({ length: n }, () => rand(4));

const cases: [string, number[]][] = [
  ["tasodifiy", randomKeys],
  ["saralangan", sortedKeys],
  ["teskari", reversedKeys],
  ["saralangan + 10 tasodifiy", tailKeys],
  ["ikkita saralangan yarim", twoRuns],
  ["4 xil qiymat", fewValues],
];
for (const [name, keys] of cases) {
  const c1: Counter = { comparisons: 0 };
  const c2: Counter = { comparisons: 0 };
  const x = mk(keys);
  timSortLike(x, c1);
  const y = mk(keys);
  plainMerge(y, c2);
  const expected = mk(keys).sort((p, q) => p.key - q.key);
  const ok = x.every((r, i) => r.id === expected[i].id);
  console.log(`${name}: timsort-ga o'xshash=${c1.comparisons} oddiy merge=${c2.comparisons} ${ok ? "to'g'ri+barqaror" : "XATO"}`);
}
```

```text
tasodifiy: timsort-ga o'xshash=43868 oddiy merge=44036 to'g'ri+barqaror
saralangan: timsort-ga o'xshash=4095 oddiy merge=24576 to'g'ri+barqaror
teskari: timsort-ga o'xshash=4095 oddiy merge=24576 to'g'ri+barqaror
saralangan + 10 tasodifiy: timsort-ga o'xshash=7815 oddiy merge=24656 to'g'ri+barqaror
ikkita saralangan yarim: timsort-ga o'xshash=8190 oddiy merge=26623 to'g'ri+barqaror
4 xil qiymat: timsort-ga o'xshash=39737 oddiy merge=39933 to'g'ri+barqaror
```

Ko'zga tashlanadiganlar:

- **Tasodifiy kirish:** deyarli bir xil (43 868 va 44 036): tuzilish yo'q, TimSort yutmaydi, ham yutqazmaydi. n log2 n = 49 152.
- **Saralangan va teskari:** 4095 = n - 1 ta taqqoslash, butun massiv bitta run (teskari massiv run sifatida teskarilanadi). Oddiy merge sort 24 576 = (n log2 n) / 2.
- **Saralangan + 10 tasodifiy:** 7815. Bu soddalashtirilgan variantda birlashtirishning o'zi katta run'ni bosib o'tadi; haqiqiy TimSort'dagi galloping bu qismni deyarli logarifmik qiladi.
- **Ikkita saralangan yarim:** 8190: ikki run + bitta birlashtirish.
- **4 xil qiymat:** deyarli bir xil: bunday kirishda uzun run yo'q, ikkala algoritm ham tasodifiy kirishdagidek ishlaydi.

Barqarorlik tekshiruvi: har holatda natijadagi `id` tartibi o'rnatilgan `sort` natijasiga mos. O'rnatilgan `sort` ham ECMAScript 2019 dan beri barqaror, shuning uchun u to'g'ri etalon.

### V8 qanday ishlaydi

V8 blogidan: `Array.prototype.sort` saralashdan oldin `undefined` bo'lmagan qiymatlarni vaqtinchalik ro'yxatga yig'adi, `undefined` larni faqat sanaydi (ular `compareFn` ga berilmaydi), ro'yxatni TimSort bilan saralaydi va natijani asl massivga yozadi, oxiriga `undefined` lar, so'ng bo'sh joylar (holes). Shu sabab saralash paytida getter va prototype zanjiri bilan o'zaro ta'sir kam. Algoritm o'zi Torque tilida yozilgan. V8 bu o'zgartirishni barqarorlik uchun qildi: eng eski V8 bug'laridan biri barqaror `sort` so'rovi edi.

## Misol: run'larni rejalashtirish

TimSort ishining boshlanishi: massivni run'larga ajratish. Mashqda shu bosqich yoziladi: tabiiy run (kamaymaydigan yoki qat'iy kamayuvchi), qisqa run'ni `minrun` gacha uzaytirish.

### Mashq: planRuns

Starter faqat kamaymaydigan run'larni qidiradi va `minrun` ni hisobga olmaydi: `[4, 3, 2, 1]` uchun to'rtta run beradi.

```ts run
function planRuns(arr: number[], minrun: number): number[] {
  const lengths: number[] = [];
  const n = arr.length;
  let lo = 0;
  while (lo < n) {
    // Hozir faqat kamaymaydigan run'lar qidiriladi, minrun hisobga olinmaydi
    let end = lo + 1;
    while (end < n && arr[end] >= arr[end - 1]) end++;
    lengths.push(end - lo);
    lo = end;
  }
  return lengths;
}

console.log(JSON.stringify(planRuns([4, 3, 2, 1], 1)));
```

```ts test
const j = (v: number[]) => JSON.stringify(v);
check("kamaymaydigan massiv bitta run", () => j(planRuns([1, 2, 3, 4], 1)) === "[4]");
check("qat'iy kamayuvchi massiv bitta run", () => j(planRuns([4, 3, 2, 1], 1)) === "[4]");
check("teng element kamayuvchi run'ni uzadi", () => j(planRuns([3, 2, 2, 1], 1)) === "[2,2]");
check("teng element kamaymaydigan run'ni uzmaydi", () => j(planRuns([1, 2, 2, 1], 1)) === "[3,1]");
check("minrun gacha uzaytirish", () => j(planRuns([1, 2, 1, 2, 1, 2, 1, 2], 4)) === "[4,4]");
check("oxirgi run massiv oxirida to'xtaydi", () => j(planRuns([1, 2, 1, 2, 1, 2, 1], 4)) === "[4,3]");
check("kamayuvchi, so'ng o'suvchi run", () => j(planRuns([3, 2, 1, 2, 3], 1)) === "[3,2]");
check("bo'sh va bitta element", () => j(planRuns([], 5)) === "[]" && j(planRuns([7], 5)) === "[1]");
check("200 000 elementli zigzag tez ishlaydi va uzunliklar yig'indisi n ga teng", () => {
  const n = 200000;
  const arr = Array.from({ length: n }, (_, i) => (i % 3 === 0 ? i : i % 3 === 1 ? i + 100 : i - 50));
  const start = Date.now();
  const lengths = planRuns(arr, 32);
  const total = lengths.reduce((s, x) => s + x, 0);
  return total === n && lengths.every((x, i) => x >= 32 || i === lengths.length - 1) && Date.now() - start < 1000;
});
```

Yechim birinchi ikki elementga qarab yo'nalishni tanlaydi: `arr[lo + 1] < arr[lo]` bo'lsa qat'iy kamayuvchi (`<`), aks holda kamaymaydigan (`>=`). Run'ning tabiiy uzunligi `minrun` dan kichik bo'lsa, `min(minrun, n - lo)` gacha uzaytiriladi: TimSort bu qismni binary insertion sort bilan to'ldiradi (bu mashqda faqat uzunlik kerak). `[3, 2, 2, 1]` da 2 va 2 teng, shuning uchun kamayuvchi run `[3, 2]` da tugaydi va keyingi run `[2, 1]` bo'ladi.

## Qachon qo'llamaslik kerak

- **Heap sort.** Real ma'lumotda quick sort va TimSort'dan odatda sekin (cache, ko'p taqqoslash), barqaror emas, adaptiv emas. U asosan eng yomon holat kafolati va O(1) xotira kerak bo'lganda yoki introsort ichida zaxira sifatida ishlatiladi.
- **O'zingizning TimSort'ingiz.** Yuqoridagi kod o'quv uchun: galloping yo'q, minrun doimiy, chegara holatlari sinalmagan. Real loyihada `Array.prototype.sort` yoki kutubxona ishlating.
- **TimSort tasodifiy sonlar massivida.** Run topish va stack tashvishi tasodifiy kirishda foyda bermaydi, ustiga barqarorlik uchun O(n) xotira. Barqarorlik kerak bo'lmagan va xotira tor joyda (masalan, katta massiv, joyida) introsort yoki quick sort mos. JS'da bu tanlov yo'q: `sort` o'rnatilgan.
- **Butun sonlar tor diapazonda.** Counting va radix sort (26-dars) taqqoslashsiz chiziqli ishlaydi.
- **Faqat top-k kerak.** Heap yoki quickselect (27-, 48-dars): to'liq saralash ortiqcha.
- **`sort` ichida murakkab comparator.** Narx comparator'da bo'lsa, taqqoslashlar sonini kamaytirish muhim; murakkabligi `O(n log n)` kafolatlanmasligini ham yodda tuting: MDN va spetsifikatsiya vaqt va xotirani kafolatlamaydi.

## Intervyuda

Bu mavzudagi savollar: "JS `sort` qanday ishlaydi?", "Heap sort'ni yozing", "Nega quick sort emas, TimSort?", "Barqaror saralash nima uchun kerak?".

To'liq javob misoli: "V8'da (7.0 / Chrome 70 dan) TimSort: u kirishdagi tabiiy saralangan bo'laklarni (run) topadi, qisqalarini binary insertion sort bilan to'ldiradi va qo'shni run'larni birlashtiradi. Eng yomon holat O(n log n), saralangan kirishda O(n), barqaror, qo'shimcha xotira n/2 gacha. ECMAScript 2019 barqarorlikni talab qiladi, algoritmni emas."

Klassik masalalar (nomi bilan): "Sort an Array" (heap sort yoki merge sort yozish talabi bilan), "Kth Largest Element in an Array" (heap), "Merge k Sorted Lists" (48-dars), "Sort Colors". Heap sort'ni yozish intervyuda siftDown'ni to'g'ri yozishni sinaydi.

Ko'p uchraydigan xatolar:

- Heap qurishni O(n log n) deb hisoblash (aslida O(n)): ammo butun heap sort baribir O(n log n).
- Sift-down'da faqat bitta bolani tekshirish (kattasini tanlash kerak) yoki `child + 1 <= end` chegarasini unutish.
- Heap sort'ni barqaror deb aytish.
- "JS sort quick sort" deyish: bu V8 7.0 gacha edi; hozir TimSort va barqaror.
- Barqarorlik talab qilinganda introsort yoki quick sort tavsiya etish.

## Xulosa

- Heap sort massivdagi max-heap'ni O(n) da quradi, so'ng maksimumni oxiriga o'tkazib sift-down qiladi: eng yomon holat O(n log n), xotira O(1), barqaror emas, cache'ga yomon.
- Introsort quick sort'ni chuqurlik limiti (2 log2 n) bilan cheklaydi va limitdan oshsa heap sort'ga o'tadi: o'rtacha quick sort kabi tez, eng yomon holat O(n log n).
- TimSort tabiiy run'larni topadi, qisqalarini minrun gacha binary insertion bilan to'ldiradi, run'larni stack invariantlari bo'yicha va faqat qo'shni holda birlashtiradi (barqarorlik uchun) va galloping bilan taqqoslashlarni kamaytiradi.
- TimSort saralangan kirishda O(n), eng yomon holatda O(n log n), xotira n/2 gacha va barqaror. V8'da u 7.0 (Chrome 70) dan beri `Array.prototype.sort` ichida.
- ECMAScript 2019 `sort` barqaror bo'lishini talab qiladi, algoritm va murakkablikni belgilamaydi.
- Algoritm tanlovi: kafolat va xotira (heap, introsort), barqarorlik va real ma'lumot tuzilishi (TimSort, merge sort), tor butun diapazon (counting, radix).
