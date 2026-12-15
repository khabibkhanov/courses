---
n: 27
slug: quickselect
title: "Quickselect: k-chi element"
summary: "Butun massivni saralamasdan k-chi eng kichik elementni topish: partition natijasida pivot o'z o'rniga tushishini ishlatib, faqat bitta tomonga qaytish. Three-way partition bilan takrorlanuvchi qiymatlar, tasodifiy pivot bilan kutiladigan O(n) isboti, eng yomon O(n^2) holati va median of medians bilan kafolatlangan chiziqli vaqt."
duration: 55
sources:
  - id: clrs
    note: "Medians and Order Statistics bobi: tasodifiy tanlash (randomized select) va uning kutiladigan chiziqli vaqt tahlili, median of medians"
  - id: bfprt
    note: "Blum, Floyd, Pratt, Rivest, Tarjan: k-chi elementni eng yomon holatda ham chiziqli vaqtda topuvchi algoritm (guruhlarga bo'lib medianalar medianasini pivot qilish)"
  - id: erickson
    note: "Rekursiya va tanlash (selection) masalasi: quicksort partition'iga asoslangan tanlash va uning tahlili"
quiz:
  - q: "Massivda 100000 ta bir xil son bor (hammasi 5). Faqat ikki tomonlama (qiymat < pivot va qiymat >= pivot) partition ishlatadigan quickselect nega sekin?"
    options:
      - "Har bir partition'dan keyin pivotga teng elementlar bir tomonga tushadi, diapazon faqat bittaga kamayadi: O(n^2)"
      - "Teng elementlar taqqoslashdan chiqib ketadi va algoritm cheksiz sikl bo'lib qoladi"
      - "Tasodifiy pivot teng qiymatlarda ishlamaydi, shuning uchun har safar qayta tanlanadi"
      - "Bunday kirishda sekin emas: pivot har doim medianaga teng"
    answer: 0
    explain: "Hamma element pivotga teng bo'lsa, ikki tomonlama partition ularning hammasini bitta tomonga tashlaydi va diapazon bittaga kamayadi: n + (n - 1) + ... = O(n^2). Three-way partition teng elementlarni o'rta guruhga ajratadi va javob topiladi, ya'ni bitta o'tishda tugaydi. Sikl cheksiz bo'lmaydi, chunki diapazon har safar kamayadi, tasodifiy pivot ham yordam bermaydi: hamma qiymat bir xil."
  - q: "Tasodifiy pivotli quickselect nega kutiladigan O(n) vaqt oladi (n log n emas)?"
    options:
      - "Chunki har bir partition massivni aniq ikkiga bo'ladi va ikkala yarmi ham qayta ishlanadi"
      - "Chunki partition O(log n) vaqt oladi"
      - "Pivot kamida yarim holatda o'rtadagi yarmiga tushadi, diapazon ko'pi bilan 3/4 gacha kamayadi, qadamlar narxi n + 3n/4 + 9n/16 + ... geometrik yig'indi bo'ladi, faqat bitta tomonga qaytiladi"
      - "Chunki quickselect avval massivni merge sort bilan saralaydi"
    answer: 2
    explain: "Quicksort ikkala tomonga qaytadi, shuning uchun har darajada jami n ish va log n daraja: n log n. Quickselect faqat k joylashgan tomonga qaytadi. Yaxshi pivotda (tartibi o'rta yarmida) diapazon ko'pi bilan 3/4 gacha qisqaradi, shuning uchun narxlar geometrik qator hosil qiladi va yig'indisi n ning konstantaga ko'paytmasi. Partition o'zi O(n), saralash esa umuman ishlatilmaydi."
  - q: "a[lo..hi] diapazoni partition qilindi va three-way natijada teng elementlar a[lt..gt] oralig'ida turibdi. Qidirilayotgan indeks k = gt + 3. Keyingi qadam?"
    options:
      - "gt + 1 dan hi gacha davom etamiz (lo = gt + 1), chunki k o'ng tomondagi katta guruhda"
      - "Javob pivotning o'zi"
      - "Butun [lo, hi] ni qayta partition qilamiz"
      - "lt dan gt gacha davom etamiz"
    answer: 0
    explain: "Three-way partition'dan keyin [lo, lt) pivotdan kichik, [lt, gt] pivotga teng, (gt, hi] pivotdan katta. k > gt bo'lsa, k-chi eng kichik element o'ng guruhda: lo = gt + 1. k lt..gt orasida bo'lsa, javob pivotning o'zi. k < lt bo'lsa hi = lt - 1. Bu uchta holat quickselect siklining butun mantig'i."
  - q: "Bir xil 10^6 ta qiymatdan iborat o'zgarmas ma'lumotga 1000 ta har xil k bilan so'rov keladi. Qaysi yondashuv mantiqiy?"
    options:
      - "Har bir so'rovga quickselect: har biri O(n)"
      - "Bir marta saralab, har so'rovga indeks bilan javob berish: O(n log n + 1000)"
      - "Har so'rovga massivni to'liq saralash"
      - "Har so'rovga min-heap qurish"
    answer: 1
    explain: "Quickselect bitta so'rov uchun yutadi. Bir marta saralash taqqoslashlar soni n log n, ya'ni 10^6 uchun 2 * 10^7 atrofida, keyin har so'rov O(1). 1000 ta quickselect esa 1000 * n = 10^9 ga yaqin ish beradi. So'rovlar soni log n dan ko'p bo'lsa, bir marta saralash arzonroq. Har so'rovga to'liq saralash eng yomon tanlov."
  - q: "Median of medians algoritmida T(n) = T(n/5) + T(7n/10) + cn rekurrensi chiziqli yechimga ega. Nega?"
    options:
      - "Chunki rekursiya chuqurligi doim 5 ga teng"
      - "Chunki cn hadi dominant va qolgan hadlar e'tiborga olinmaydi"
      - "Chunki Master teoremasining uchinchi holati ikkita rekursiv chaqiruvda ham ishlaydi"
      - "Chunki n/5 + 7n/10 = 9n/10 < n: har bir darajadagi umumiy ish oldingisining 9/10 qismi, geometrik qator yig'indisi 10cn dan oshmaydi"
    answer: 3
    explain: "Induksiya: T(m) <= 10cm deb faraz qilsak, T(n) <= 10c(n/5 + 7n/10) + cn = 9cn + cn = 10cn. Kalit shart: o'lchamlar yig'indisi n dan qat'iy kichik. Agar guruh o'lchami 3 bo'lsa, yig'indi n ga teng bo'lib qoladi va chiziqli chegara bu dalil bilan chiqmaydi. Chuqurlik doimiy emas, va cn hadini tashlab bo'lmaydi: u javob."
  - q: "Quickselect sikli har qadamda qaysi invariantni saqlaydi?"
    options:
      - "Massiv [lo, hi] da saralangan"
      - "pivot doim massivning o'rtasida turadi"
      - "Qidirilayotgan k indeksi [lo, hi] ichida, [lo, hi] dan chapdagi barcha elementlar ichkaridagilardan kichik yoki teng, o'ngdagilar katta yoki teng"
      - "lo va hi orasidagi elementlar soni har safar aniq ikki baravar kamayadi"
    answer: 2
    explain: "Shu invariant tufayli [lo, hi] dan tashqaridagi elementlar javobga ta'sir qilmaydi va sikl tugaganda a[lo] ning o'zi k-chi eng kichik element. Diapazon saralanmagan bo'lishi mumkin, pivot o'rtada turishi shart emas, diapazon esa har safar ikki baravar emas, kamida bittaga kamayadi (yaxshi pivotda ancha ko'p)."
task:
  title: "k-chi eng katta kechikish"
  prompt: |
    So'rovlar kechikishlari ro'yxati berilgan. `kthLargest(nums, k)` funksiyasini yozing: u k-chi eng katta qiymatni qaytarsin (k = 1 eng katta qiymat). Takrorlanuvchi qiymatlar alohida sanaladi: `[5, 5, 3]` da 2-chi eng katta qiymat 5.

    Cheklovlar: 1 <= k <= nums.length <= 200000, qiymatlar butun sonlar (manfiy ham bo'lishi mumkin). Kirish massivini o'zgartirmang. O'rtacha vaqt O(n) bo'lsin: ro'yxat tartiblangan yoki hammasi bir xil bo'lganda ham sekinlashmasin.

    Misollar:
    - `kthLargest([3, 2, 1, 5, 6, 4], 2)` -> `5`
    - `kthLargest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4)` -> `4`
    - `kthLargest([7, 7, 7], 3)` -> `7`
  lang: ts
  starter: |
    function kthLargest(nums: number[], k: number): number {
      // Hozir faqat k-chi elementni qaytaradi: bu noto'g'ri
      return nums[k - 1];
    }

    console.log(kthLargest([3, 2, 1, 5, 6, 4], 2));
  solution: |
    function kthLargest(nums: number[], k: number): number {
      const a = nums.slice();
      const target = a.length - k;
      let state = 2463534242;
      const next = (): number => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 4294967296;
      };
      let lo = 0;
      let hi = a.length - 1;
      while (lo < hi) {
        const pivot = a[lo + Math.floor(next() * (hi - lo + 1))];
        let lt = lo;
        let i = lo;
        let gt = hi;
        while (i <= gt) {
          if (a[i] < pivot) {
            const t = a[lt]; a[lt] = a[i]; a[i] = t;
            lt++;
            i++;
          } else if (a[i] > pivot) {
            const t = a[gt]; a[gt] = a[i]; a[i] = t;
            gt--;
          } else {
            i++;
          }
        }
        if (target < lt) hi = lt - 1;
        else if (target > gt) lo = gt + 1;
        else return pivot;
      }
      return a[lo];
    }

    console.log(kthLargest([3, 2, 1, 5, 6, 4], 2));
  solutionNotes: |
    - k-chi eng katta element o'sish tartibida `n - k` indeksida turadi (0 dan boshlab). Shu indeksni quickselect bilan topamiz.
    - Massivning nusxasida ishlaymiz (`slice`), shuning uchun kirish o'zgarmaydi. Pivot diapazondan tasodifiy (seed'li generator) tanlanadi: tartiblangan kirish ham o'rtacha chiziqli vaqtda ishlaydi.
    - Three-way partition teng elementlarni o'rta guruhga yig'adi: hamma qiymat bir xil bo'lsa ham birinchi partition'dan keyin javob topiladi. Ikki tomonlama partition bu kirishda O(n^2) bo'lardi.
    - Murakkablik: kutiladigan vaqt O(n), eng yomon O(n^2) (juda kam ehtimol), xotira O(n) nusxa uchun, qo'shimcha xotira O(1) (rekursiya yo'q).
  checklist:
    - "k = 1 va k = n chegara holatlarida to'g'ri javob beradi"
    - "Takrorlanuvchi qiymatlar alohida sanaladi"
    - "Kirish massivi o'zgarmaydi"
    - "Hammasi bir xil va tartiblangan 200000 elementli kirishda ham tez ishlaydi"
    - "Tasodifiy kirishlarda saralash natijasi bilan mos keladi"
---

## Muammo

Servisingiz bir daqiqada n = 1 000 000 ta so'rovning kechikishini (millisekundlarda) yig'di. Monitoring p50 (median) va p99 ni ko'rsatishi kerak: ro'yxat tartiblanganda o'rtadagi va oxiridan bir foiz oldingi element. Bu "k-chi eng kichik element" masalasi, adabiyotda k-chi tartib statistikasi (order statistic) deyiladi.

Birinchi fikr: `sort` qilib, kerakli indeksni olish. 21-darsda ko'rdikki, taqqoslashga asoslangan saralash kamida n log n tartibidagi ish qiladi: n = 10^6 uchun qariyb 2 * 10^7 taqqoslash. Biz esa butun tartibni emas, bitta elementni so'rayapmiz. Saralash 999 999 ta ortiqcha javobni ham tayyorlaydi.

Pastki chegarani ham ko'raylik. Hech bo'lmaganda har bir elementga bir marta qarash kerak: qarab chiqilmagan element javobni o'zgartira oladi (masalan, u hammadan kichik bo'lishi mumkin). Demak masala Omega(n) vaqt talab qiladi, va savol: shu chegaraga yetish mumkinmi? k = 0 bo'lsa (minimum) ha: bitta o'tish yetadi. Ixtiyoriy k uchun ham ha, va bu darsda shunday algoritmni ko'ramiz. k ta eng kichik elementni heap bilan ushlab turish O(n log k) beradi (48-dars), quickselect esa har qanday k uchun o'rtacha O(n).

## Asosiy g'oya

Quicksort'ning partition qadamini eslang (24-dars): pivot tanlanadi, massiv shunday qayta tartiblanadiki, pivotdan kichiklar chapda, kattalar o'ngda qoladi. Kuzatish: partition'dan keyin pivot o'zining yakuniy, saralangan massivdagi o'rniga tushadi. Chapda p ta element bo'lsa, pivot aniq p-indeksda turadi, chunki unga ko'ra kichiklar aynan p ta.

Bu k bilan solishtirish imkonini beradi:

- p = k: pivotning o'zi javob.
- k < p: javob chap tomonda, o'ngni butunlay tashlaymiz.
- k > p: javob o'ng tomonda, chapni tashlaymiz.

Quicksort ikkala tomonni ham saralashi kerak edi. Biz esa faqat bittasiga qaytamiz, ikkinchisi bizga kerak emas. Diapazon har qadamda qisqaradi, shuning uchun narx n + n/2 + n/4 + ... kabi geometrik yig'indi. Pivot aynan median bo'lsa jami 2n; ko'p holda ham bu tartib saqlanadi (pastda isbot).

```mermaid
flowchart TD
    A["diapazon a[lo..hi], qidiruv indeksi k"] --> B["pivot tanlash va partition"]
    B --> C{"k pivot guruhiga tushdimi?"}
    C -- "ha" --> D["javob: pivot qiymati"]
    C -- "k chapda" --> E["hi = lt - 1"]
    C -- "k o'ngda" --> F["lo = gt + 1"]
    E --> B
    F --> B
```

### Three-way partition

Real ma'lumotlarda qiymatlar takrorlanadi: kechikish 20 ms ni ko'p so'rov ko'rsatadi. Ikki guruhli partition (pivotdan kichik va qolganlari) bunda zarar qiladi: hamma qiymat bir xil bo'lsa, hamma elementlar bitta tomonga tushadi va diapazon bittaga kamayadi. Yechim: massivni uch guruhga bo'lamiz (Dutch national flag partition):

- `a[lo..lt)` pivotdan kichik,
- `a[lt..i)` pivotga teng,
- `a(gt..hi]` pivotdan katta,
- `a[i..gt]` hali ko'rilmagan.

`i` oldinga yuradi. `a[i] < pivot` bo'lsa, `a[lt]` bilan almashtirib, ikkala `lt` va `i` ni oshiramiz (almashgan element teng guruhdan keladi, uni ko'rib bo'lganmiz). `a[i] > pivot` bo'lsa, `a[gt]` bilan almashtirib `gt` ni kamaytiramiz, `i` o'rnida turadi: keyingi kelgan element hali ko'rilmagan. Teng bo'lsa faqat `i++`. `i > gt` bo'lganda ko'rilmagan qism tugaydi. Teng guruh `[lt, gt]` endi yakuniy o'rnida turibdi va quyidagicha ishlaydi:

- k < lt: `hi = lt - 1`,
- k > gt: `lo = gt + 1`,
- aks holda javob pivot.

### Qo'lda bajarish

`a = [7, 2, 9, 4, 1, 8, 5]`, k = 3 (0-dan boshlab, ya'ni 4-chi eng kichik). Saralangan massiv `[1, 2, 4, 5, 7, 8, 9]` bo'lardi va javob 5. Aniqlik uchun pivot sifatida har safar diapazonning birinchi elementini olamiz:

| Qadam | [lo..hi] | Pivot | Partition'dan keyin | lt, gt | Qaror |
| --- | --- | --- | --- | --- | --- |
| 1 | [0..6] | 7 | [2, 5, 4, 1 / 7 / 8, 9] | 4, 4 | k = 3 < 4: hi = 3 |
| 2 | [0..3] | 2 | [1 / 2 / 4, 5] | 1, 1 | k = 3 > 1: lo = 2 |
| 3 | [2..3] | 4 | [4 / 5] | 2, 2 | k = 3 > 2: lo = 3 |
| tugadi | [3..3] | | | | lo = hi: a[3] = 5 |

Uch qadamda 7 + 4 + 2 = 13 ta element ko'rildi. Kichik n da bu saralashdan deyarli farq qilmaydi; katta n da farq keskin bo'ladi: saralash n log n, quickselect esa o'rtacha n tartibida. Quyidagi kod shu hisobni bajaradi, bir nechta pivot strategiyasi uchun ko'rilgan elementlar sonini sanaydi, p50 va p99 ni topadi va natijani saralash bilan solishtiradi.

## Chuqurroq: o'rtacha va eng yomon holat

### Eng yomon holat

Pivot har gal diapazonning eng kichigi yoki eng kattasi bo'lsa, diapazon bittaga kamayadi: n + (n - 1) + ... + 1 = n(n + 1)/2, ya'ni Theta(n^2). Qat'iy qoida bilan tanlangan pivot (birinchi, oxirgi element) uchun xuddi shunday kirish yasash mumkin. Bu quicksort'dagi kabi muammo (24-dars), ammo bu yerda ham yechim bir xil: pivotni tasodifiy tanlash.

### Tasodifiy pivot: kutiladigan O(n)

Isbot g'oyasi. Diapazon o'lchami m bo'lsin. Pivotni "yaxshi" deymiz, agar uning tartib raqami (o'rni saralangan massivda) m/4 dan 3m/4 gacha oralig'ida bo'lsa. Tasodifiy pivot yaxshi bo'lish ehtimoli kamida 1/2 (elementlar har xil bo'lganda aynan shu; takrorlar bo'lsa teng guruh kattalashib, yaxshi pivotlar ko'payadi). Yaxshi pivotdan keyin qolgan diapazon 3m/4 dan oshmaydi, chunki ikkala tomon ham kamida m/4 element tashlaydi, mumkin bo'lgan eng katta qolgani esa 3m/4.

Yaxshi pivot topilguncha o'rtacha ko'pi bilan 2 ta urinish kerak (geometrik taqsimot, muvaffaqiyat ehtimoli >= 1/2). Har urinish diapazon bo'yicha bitta o'tish, ya'ni kamida m va ko'pi bilan m ta element ko'rish. Demak o'lchami m bo'lgan "bosqich" kutilgan hisobda 2m dan oshmaydi, bosqichdan keyin o'lcham 3m/4 dan oshmaydi. Jami:

2n * (1 + 3/4 + (3/4)^2 + ...) = 2n * 4 = 8n.

Bu yuqori chegara: amalda konstanta ancha kichik, ammo asimptotik tartib O(n). Muhim nozik joy: tasodifiylik pivot tanlashda, ma'lumotda emas. Kirish qanday bo'lsa ham kutiladigan vaqt chiziqli, va qaysidir kirish "yomon" bo'la olmaydi. Faqat yomon omad (ehtimoli juda kichik) sekinlashtiradi.

### Kafolatlangan chiziqli vaqt: median of medians

Eng yomon holatda ham O(n) kerak bo'lsa, pivotni "yetarlicha o'rtada" bo'lishiga kafolat bilan tanlaymiz. Blum, Floyd, Pratt, Rivest va Tarjan (1973) shunday algoritm berganlar. Darsliklarda keltiriladigan variant:

1. Massivni 5 tadan guruhlarga bo'lamiz (oxirgi guruh kichik bo'lishi mumkin).
2. Har guruhning medianasini topamiz (5 elementni saralash O(1)).
3. Shu n/5 ta mediananing medianasini rekursiv tarzda topamiz: bu pivot.
4. Shu pivot bilan partition qilib, odatdagidek bitta tomonga qaytamiz.

Pivot guruh medianalarining yarmidan katta yoki teng, har bir shunday guruhda yana 3 ta element (guruh medianasi va undan kichik ikkitasi) pivotdan kichik yoki teng. Demak kamida 3n/10 ga yaqin element pivotdan kichik yoki teng, shuncha element katta yoki teng. Rekursiv chaqiruv ko'pi bilan 7n/10 (+ kichik konstanta) elementga qoladi. Rekurrens:

T(n) = T(n/5) + T(7n/10) + cn.

Master teoremasi (4-dars) bu yerda to'g'ridan-to'g'ri ishlamaydi, chunki ikki xil o'lchamdagi chaqiruv bor. Induksiya bilan: T(m) <= 10cm barcha m < n uchun deb faraz qilsak, T(n) <= 10c(n/5 + 7n/10) + cn = 9cn + cn = 10cn. Kalit: 1/5 + 7/10 = 9/10 < 1, ya'ni o'lchamlar yig'indisi n dan kichik. Konstanta katta, shuning uchun amalda tasodifiy pivot tezroq, kafolat esa nazariy va "yomon kirish" ehtimoli ham bo'lmasligi kerak joylarda muhim. cp-algorithms ham eslatadi: C++ `std::nth_element` ning gcc realizatsiyasi eng yomon holatda O(n log n), ya'ni chiziqli kafolat bermaydi.

### Boshqa nozik joylar

- **Indeks.** Biz 0 dan boshlab hisoblaymiz: eng kichik element k = 0. "k-chi eng katta" uchun indeks `n - k` (k = 1 eng katta). Bu chegara xatosining eng ko'p uchraydigan joyi.
- **Kirishni o'zgartirish.** Partition massivni joyida qayta tartiblaydi. Chaqiruvchi massivi o'zgarmasligi kerak bo'lsa, nusxa olamiz (O(n) xotira).
- **k ta eng kichik element.** Quickselect tugagach `a[0..k)` aynan k ta eng kichik element (saralanmagan). Ya'ni top-k ni ham O(n) kutiladigan vaqtda olish mumkin.
- **Rekursiyasiz.** Biz bitta tomonga qaytamiz, shuning uchun sikl yetadi: call stack kerak emas.
- **Taqqoslash.** Hamma taqqoslashlar `<` va `>` bilan; sonlar uchun NaN bo'lmasligi kerak, aks holda ikkala shart ham yolg'on bo'ladi va element teng guruhga tushib qoladi.

## Misol: p50 va p99 ni saralamasdan topish

Quyidagi kod seed'li generator bilan 1000 ta kechikish yaratadi (asosan 20-99 ms, 1 foiz katta chetga chiqishlar), quickselect bilan p50 va p99 ni topadi (nearest-rank usuli: p99 uchun `k = ceil(0.99 * n) - 1`) va natijani saralash bilan tekshiradi. Pivot strategiyasi parametr: tasodifiy, birinchi element va "har doim eng kichik" (eng yomon holat modeli).

```ts run
function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

type Pick = (a: number[], lo: number, hi: number) => number;

function quickselect(nums: number[], k: number, pick: Pick): { value: number; scanned: number } {
  const a = nums.slice();
  let lo = 0;
  let hi = a.length - 1;
  let scanned = 0;
  while (lo < hi) {
    const pivot = a[pick(a, lo, hi)];
    let lt = lo;
    let i = lo;
    let gt = hi;
    while (i <= gt) {
      if (a[i] < pivot) {
        [a[lt], a[i]] = [a[i], a[lt]];
        lt++;
        i++;
      } else if (a[i] > pivot) {
        [a[gt], a[i]] = [a[i], a[gt]];
        gt--;
      } else {
        i++;
      }
    }
    scanned += hi - lo + 1;
    if (k < lt) hi = lt - 1;
    else if (k > gt) lo = gt + 1;
    else return { value: pivot, scanned };
  }
  return { value: a[lo], scanned };
}

const rng = makeRng(2024);
const randomPick: Pick = (_a, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const firstPick: Pick = (_a, lo) => lo;
const smallestPick: Pick = (a, lo, hi) => {
  let best = lo;
  for (let i = lo + 1; i <= hi; i++) if (a[i] < a[best]) best = i;
  return best;
};

const n = 1000;
const latency: number[] = [];
for (let i = 0; i < n; i++) {
  const base = 20 + Math.floor(rng() * 80);
  latency.push(rng() < 0.01 ? base + 400 : base);
}
const sorted = latency.slice().sort((x, y) => x - y);
const k50 = Math.ceil(0.5 * n) - 1;
const k99 = Math.ceil(0.99 * n) - 1;
const p50 = quickselect(latency, k50, randomPick);
const p99 = quickselect(latency, k99, randomPick);
console.log(`p50=${p50.value} (saralash: ${sorted[k50]}), p99=${p99.value} (saralash: ${sorted[k99]})`);

let mismatches = 0;
for (let t = 0; t < 300; t++) {
  const m = 1 + Math.floor(rng() * 40);
  const arr = Array.from({ length: m }, () => Math.floor(rng() * 10));
  const k = Math.floor(rng() * m);
  if (quickselect(arr, k, randomPick).value !== arr.slice().sort((x, y) => x - y)[k]) mismatches++;
}
console.log(`300 ta tasodifiy sinov, nomuvofiqlik: ${mismatches}`);

const ascending = Array.from({ length: 2000 }, (_, i) => i);
const allEqual = new Array(2000).fill(5);
console.log(`o'sish tartibida, tasodifiy pivot: ${quickselect(ascending, 1999, randomPick).scanned}`);
console.log(`o'sish tartibida, har doim eng kichik pivot: ${quickselect(ascending, 1999, smallestPick).scanned}`);
console.log(`hammasi bir xil, birinchi element pivot: ${quickselect(allEqual, 1000, firstPick).scanned}`);
```

```text
p50=59 (saralash: 59), p99=425 (saralash: 425)
300 ta tasodifiy sinov, nomuvofiqlik: 0
o'sish tartibida, tasodifiy pivot: 2544
o'sish tartibida, har doim eng kichik pivot: 2000999
hammasi bir xil, birinchi element pivot: 2000
```

Natijani o'qiymiz. p50 va p99 saralash natijasi bilan mos tushdi, 300 ta kichik tasodifiy kirishda (ko'p takrorlar bilan, qiymatlar 0-9) ham nomuvofiqlik yo'q. Uchta oxirgi qator pivot tanlovining ta'sirini ko'rsatadi, n = 2000 uchun. "Har doim eng kichik pivot" diapazonni har safar bittaga kamaytiradi: 2000 + 1999 + ... + 2 = 2 000 999 element ko'riladi, ya'ni n(n + 1)/2 ga yaqin. Tasodifiy pivot esa 2544 element bilan qutuladi: n ning 1.3 baravariga yaqin. Hammasi bir xil bo'lgan massivda three-way partition birinchi o'tishdayoq tugaydi: aynan n = 2000 element. Ikki tomonlama partition bu kirishda ham kvadratik bo'lardi.

### Mashq: k-chi eng katta kechikish

`kthLargest(nums, k)` funksiyasini yozing. Starter hozir `nums[k - 1]` ni qaytaradi: bu ro'yxat tartiblangan bo'lsagina to'g'ri. Yuqoridagi quickselect'ni moslashtiring: indeks `n - k`, kirish o'zgarmasin, takrorlar va tartiblangan kirish tez ishlasin.

```ts run
function kthLargest(nums: number[], k: number): number {
  // Hozir faqat k-chi elementni qaytaradi: bu noto'g'ri
  return nums[k - 1];
}

console.log(kthLargest([3, 2, 1, 5, 6, 4], 2));
```

```ts test
function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
check("oddiy misol: 2-chi eng katta", () => kthLargest([3, 2, 1, 5, 6, 4], 2) === 5);
check("takrorlar alohida sanaladi", () => kthLargest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4) === 4);
check("k = 1 eng katta, k = n eng kichik", () => kthLargest([4, 9, 1, 7], 1) === 9 && kthLargest([4, 9, 1, 7], 4) === 1);
check("bitta element va manfiy sonlar", () => kthLargest([-5], 1) === -5 && kthLargest([-3, -1, -2], 2) === -2);
check("kirish massivi o'zgarmaydi", () => {
  const input = [9, 1, 8, 2, 7];
  const copy = input.slice();
  kthLargest(input, 3);
  return JSON.stringify(input) === JSON.stringify(copy);
});
check("tasodifiy 300 ta kirish saralash bilan mos", () => {
  const rnd = lcg(99);
  for (let t = 0; t < 300; t++) {
    const m = 1 + Math.floor(rnd() * 30);
    const arr = Array.from({ length: m }, () => Math.floor(rnd() * 12) - 6);
    const k = 1 + Math.floor(rnd() * m);
    const expected = arr.slice().sort((x, y) => y - x)[k - 1];
    if (kthLargest(arr, k) !== expected) return false;
  }
  return true;
});
check("200000 ta bir xil qiymat tez ishlaydi", () => kthLargest(new Array(200000).fill(7), 100000) === 7);
check("200000 ta tartiblangan qiymat tez ishlaydi", () => {
  const arr = Array.from({ length: 200000 }, (_, i) => i);
  return kthLargest(arr, 1) === 199999 && kthLargest(arr, 200000) === 0 && kthLargest(arr, 100000) === 100000;
});
```

Yechim g'oyasi: `target = n - k` indeksini o'sish tartibida izlaymiz, nusxada ishlaymiz, pivotni tasodifiy tanlaymiz va three-way partition ishlatamiz. Murakkablik: kutiladigan O(n), qo'shimcha xotira nusxa uchun O(n).

## Qachon qo'llamaslik kerak

- **Ko'p so'rov, o'zgarmas ma'lumot.** Bir xil massivga ko'p marta har xil k so'ralsa, bir marta saralash (n log n) va keyin indeks bo'yicha javob arzonroq: so'rovlar soni log n dan oshgach quickselect yutqazadi.
- **Oqim va xotira cheklovi.** Ma'lumot oqib keladi va hammasini saqlab bo'lmasa, quickselect massivni talab qiladi. Top-k uchun k o'lchamli heap (48-dars) yoki yaqinlashtirilgan (approximate) kvantil strukturalari mos.
- **Tartiblangan natija kerak.** Top-k elementni tartib bilan chiqarish kerak bo'lsa, quickselect'dan keyin k elementni saralash lozim. Bu hali ham O(n + k log k), lekin k kichik bo'lmasa to'liq saralashdan farq qolmaydi.
- **Kichik n.** n bir necha yuzdan oshmasa `sort` oddiy, xatosiz va tez: quickselect'ni yozish va tekshirish narxi yutuqdan ko'p.
- **Qat'iy eng yomon kafolat kerak.** Tasodifiy pivot kafolat bermaydi. Kafolat zarur bo'lsa median of medians yoki introselect kabi gibrid usul kerak, lekin ularning konstantasi katta.
- **Stabillik kerak.** Quickselect elementlarni joyida almashtiradi va teng elementlarning tartibini buzadi. Obyektlarni kalit bo'yicha tanlayotganda teng kalitlarning asl tartibi muhim bo'lsa, boshqa yondashuv tanlang (21-dars).

## Intervyuda

Quickselect kodi ko'p so'raladi, lekin undan oldin so'raladigan narsa: "saralash bilan qancha, undan yaxshiroq bormi?" Tanib olish belgilari: "k-chi eng katta/kichik", "median", "percentile", "k ta eng yaqin/eng chastotali" va javob tartiblanishi shart emas.

Tez-tez uchraydigan masalalar: "Kth Largest Element in an Array", "K Closest Points to Origin", "Top K Frequent Elements" (chastota bo'yicha), "Find Median" turlari. Yondashuvlarni solishtiring va aytib bering: sort O(n log n); heap O(n log k) va oqimga yaroqli; quickselect o'rtacha O(n), joyida, lekin eng yomon O(n^2) va tasodifiy pivot kerak.

Ko'p xatolar: indeks `k - 1` va `n - k` ni adashtirish; takrorlar bo'lganda ikki tomonlama partition bilan cheksiz yoki kvadratik ishlash; pivot indeksini diapazon chegarasiga nisbatan emas, butun massivga nisbatan hisoblash (`lo + rand` o'rniga `rand`); kirish massivini kutilmaganda o'zgartirish; k diapazondan tashqarida bo'lsa nima bo'lishini aytmaslik. Algoritmni yozgandan keyin invariantni (javob [lo, hi] da) ovoz chiqarib ayting.

## Xulosa

- Quickselect partition'dan keyin pivot yakuniy o'rniga tushishidan foydalanadi: k pivotning chap, o'ng yoki o'zi bo'lishiga qarab faqat bitta tomonga qaytiladi.
- Three-way partition (kichik, teng, katta) takrorlanuvchi qiymatlarda ham diapazonni kafolatli qisqartiradi; ikki guruhli partition hamma qiymat teng bo'lsa O(n^2) bo'ladi.
- Tasodifiy pivot bilan kutiladigan vaqt O(n): yaxshi pivot ehtimoli >= 1/2, diapazon ko'pi bilan 3/4 gacha qisqaradi, narxlar geometrik qator (yuqori chegara 8n).
- Eng yomon holat O(n^2) (pivot doim chetda). Median of medians (guruh 5) T(n) = T(n/5) + T(7n/10) + cn rekurrensi bilan eng yomon holatda ham O(n) beradi, lekin konstantasi katta.
- Quickselect bitta so'rov uchun yaxshi; ko'p so'rov yoki tartiblangan natija kerak bo'lsa saralash, oqim uchun heap mos.
- Invariant: k [lo, hi] ichida, chapdagilar kichik yoki teng, o'ngdagilar katta yoki teng; indekslarda `n - k` va `k - 1` ni adashtirmang.
