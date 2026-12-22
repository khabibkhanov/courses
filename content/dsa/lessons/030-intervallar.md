---
n: 30
slug: intervallar
title: "Intervallar: saralash va sweep line"
summary: "Intervallar bilan ishlashning ikki asosiy texnikasi: boshlanish bo'yicha saralab birlashtirish (merge) va hodisalar bo'yicha sweep line. Yopiq va yarim ochiq intervallar kelishuvi, teng vaqtdagi hodisalar tartibi, bir vaqtdagi maksimal faol intervallar soni, ikki saralangan massiv varianti va difference array bilan solishtirish."
duration: 55
sources:
  - id: cph
    note: "Sweep line algoritmlari bobi: hodisalarni koordinata bo'yicha saralab, chiziq bo'ylab chapdan o'ngga o'tish g'oyasi"
  - id: clrs
    note: "Greedy algoritmlar bobidagi activity-selection masalasi: intervallarni tugash vaqti bo'yicha saralash; bu darsdagi birlashtirish esa boshlanish bo'yicha saralaydi, farqni solishtirish uchun"
  - id: tih
    note: "Interval cheatsheet: boshlanish bo'yicha saralash, ikki intervalning kesishishini tekshirish, [1, 2] va [2, 3] kesishadimi degan savolni aniqlash va chegaraviy holatlar ro'yxati"
quiz:
  - q: "Birlashtirish kodida kesishgan holatda last[1] = cur[1] deb yozildi (Math.max o'rniga). Qaysi kirishda natija xato?"
    options:
      - "[[1, 3], [2, 6]]: ikki interval qisman kesishgan"
      - "[[1, 10], [2, 3]]: biri ikkinchisining ichida"
      - "[[5, 6]]: ro'yxatda atigi bitta interval turibdi"
      - "[[1, 2], [4, 5]]: intervallar orasida bo'shliq bor"
    answer: 1
    explain: "[2, 3] interval [1, 10] ichida to'liq yotadi. last[1] = cur[1] qilsak oxirgi interval [1, 3] ga qisqaradi va keyingi intervallar bilan birlashtirish buziladi. To'g'risi last[1] = Math.max(last[1], cur[1]). Qolgan uch kirishda ichiga olingan interval yo'q, shuning uchun xato ko'rinmaydi: bunday xatolar oddiy testlardan o'tib ketadi."
  - q: "Yarim ochiq [start, end) intervallar uchun sweep line'da vaqti teng hodisalar qaysi tartibda ko'riladi va nega?"
    options:
      - "Boshlanish birinchi: yangi sessiya avval qo'shilsin"
      - "Tartib ahamiyatsiz: eng katta son o'zgarmay qoladi"
      - "Qisqa interval hodisasi birinchi: u oldin bo'shaydi"
      - "Tugash birinchi: [1, 2) va [2, 3) birga faol emas"
    answer: 3
    explain: "Yarim ochiq [1, 2) intervalda 2 vaqti kirmaydi. t = 2 da bitta sessiya tugab, boshqasi boshlansa, ular bir vaqtda faol emas. Boshlanishni oldin ko'rsak, hisoblagich 2 ga chiqib ketadi va natija bittaga oshib ketadi. Tartib hodisalar kelishuvi bilan belgilanadi: yopiq intervallarda esa teskarisi to'g'ri."
  - q: "n ta intervalni birlashtirish (merge) algoritmining murakkabligi nima va qaysi qadam asosiy?"
    options:
      - "O(n log n): saralash asosiy, keyingi o'tish O(n)"
      - "O(n): birlashtirish saralashsiz ham ishlaydi"
      - "O(n^2): har bir juftlik solishtiriladi"
      - "O(n log n): har bir interval uchun binary search qilinadi"
    answer: 0
    explain: "Saralash O(n log n), keyin bitta o'tish O(n): jami O(n log n). Saralashsiz kesishuvchi intervallar tasodifiy joylashadi va har biri uchun butun ro'yxatni tekshirish kerak bo'ladi (O(n^2)). Kirish allaqachon boshlanish bo'yicha saralangan bo'lsa, vaqt O(n)."
  - q: "Saralangan (boshlanish bo'yicha) ro'yxatda yangi interval nega faqat oxirgi birlashtirilgan interval bilan solishtiriladi?"
    options:
      - "Chunki oldingi birlashtirilgan intervallar oxirgisidan qisqaroq bo'lgani uchun yetib kelmaydi"
      - "Chunki birlashtirilgan ro'yxatda bir vaqtning o'zida faqat bitta interval ochiq holda saqlanadi"
      - "Chunki oldingilari oxirgisidan avval tugagan, yangisi esa undan erta boshlanmaydi"
      - "Chunki Math.max ikkita qiymatni solishtiradi va oldingi intervallarning oxiri unda yo'qoladi"
    answer: 2
    explain: "Birlashtirilgan ro'yxatda qo'shni intervallar kesishmaydi: oldingi interval oxirgi intervalning boshlanishidan oldin tugaydi. Yangi interval boshlanishi saralash tufayli oxirgi birlashganning boshlanishidan kichik emas, demak oldingilarning tugashidan ham keyin. Faqat oxirgisi bilan kesishishi mumkin."
  - q: "Saralangan boshlanishlar [1, 2, 4, 5, 10] va saralangan tugashlar [3, 5, 8, 9, 12] bo'lsa (yarim ochiq intervallar), t = 5 vaqtda nechta interval faol? (faol = start <= t va end > t)"
    options:
      - "4"
      - "3"
      - "1"
      - "2"
    answer: 3
    explain: "5 dan oshmaydigan boshlanishlar: 1, 2, 4, 5 (4 ta). 5 dan oshmaydigan tugashlar: 3, 5 (2 ta). Faol soni = 4 - 2 = 2. Tugash 5 ga teng interval yarim ochiq bo'lgani uchun t = 5 da faol emas va ayriladi. Bu hisob ikki saralangan massivda har t uchun binary search bilan ham, ikki pointer bilan ham bajariladi."
  - q: "Kuniga 10^6 ta band qilish so'rovi keladi, har birining vaqti 0 dan 1439 gacha butun daqiqa. Bir vaqtda maksimal band qilingan daqiqani topish uchun qaysi yondashuv eng arzon?"
    options:
      - "Har ikki so'rovni o'zaro solishtirib, kesishishlarni sanash: O(n^2)"
      - "1440 katakli difference array qurib, prefix sum hisoblash: O(n + 1440)"
      - "Barcha boshlanish va tugash hodisalarini saralab sweep line: O(n log n)"
      - "Har bir daqiqa uchun barcha so'rovlarni qayta tekshirish: O(1440 n)"
    answer: 1
    explain: "Koordinatalar kichik (1440 ta), shuning uchun saralash kerak emas: difference array va prefix sum (12-dars) O(n + C). Sweep line ham to'g'ri, lekin n log n ortiqcha. Juftliklarni solishtirish 10^12, har daqiqani tekshirish 1.4 * 10^9. Koordinatalar katta yoki haqiqiy bo'lsa, sweep line (yoki koordinata siqish) kerak."
task:
  title: "Bir vaqtdagi maksimal sessiyalar soni"
  prompt: |
    Foydalanuvchi sessiyalari `[start, end)` yarim ochiq intervallar ko'rinishida berilgan: sessiya `start` vaqtida boshlanadi va `end` vaqtidan oldin tugaydi (`end` vaqtida u endi faol emas). `maxConcurrent(sessions)` funksiyasi bir vaqtning o'zida faol bo'lgan sessiyalarning eng katta sonini qaytarsin. Bo'sh ro'yxat uchun 0.

    Cheklovlar: 0 <= sessions.length <= 100000, 0 <= start < end <= 10^9, butun sonlar. Kirish massivini o'zgartirmang.

    Misollar:
    - `maxConcurrent([[1, 5], [2, 3], [4, 8], [5, 9], [10, 12]])` -> `2`
    - `maxConcurrent([[1, 2], [2, 3], [3, 4]])` -> `1` (tugash vaqtida boshqa boshlansa, ular bir vaqtda faol emas)
    - `maxConcurrent([])` -> `0`
  lang: ts
  starter: |
    function maxConcurrent(sessions: [number, number][]): number {
      // Hozir sessiyalar sonini qaytaradi: faqat hammasi kesishsa to'g'ri
      return sessions.length;
    }

    console.log(maxConcurrent([[1, 5], [2, 3], [4, 8], [5, 9], [10, 12]]));
  solution: |
    function maxConcurrent(sessions: [number, number][]): number {
      const events: [number, number][] = [];
      for (const [start, end] of sessions) {
        events.push([start, 1]);
        events.push([end, -1]);
      }
      events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      let active = 0;
      let best = 0;
      for (const [, delta] of events) {
        active += delta;
        if (active > best) best = active;
      }
      return best;
    }

    console.log(maxConcurrent([[1, 5], [2, 3], [4, 8], [5, 9], [10, 12]]));
  solutionNotes: |
    - Har bir sessiyadan ikki hodisa: `(start, +1)` va `(end, -1)`. Hodisalarni vaqt bo'yicha saralab, hisoblagichni yangilaymiz va eng katta qiymatni eslab qolamiz.
    - Teng vaqtda tugash (`-1`) boshlanishdan (`+1`) oldin ko'riladi, chunki intervallar yarim ochiq: `[1, 2)` va `[2, 3)` bir vaqtda faol emas. Saralash kaliti `a[0] - b[0] || a[1] - b[1]`: -1 < +1.
    - Murakkablik: O(n log n) vaqt (2n hodisani saralash), O(n) xotira. Kirish massivi o'zgarmaydi.
    - Muqobil: boshlanishlarni va tugashlarni alohida saralab ikki pointer bilan yurish ham O(n log n).
  checklist:
    - "Bo'sh ro'yxatda 0 qaytadi"
    - "Tugash vaqti boshqa boshlanish vaqtiga teng bo'lsa, ular kesishmaydi"
    - "Bir xil va ichma-ich intervallar to'g'ri sanaladi"
    - "Tasodifiy kichik kirishlarda har bir vaqt nuqtasini tekshiradigan sodda usul bilan mos keladi"
    - "n = 100000 va 10^9 gacha qiymatlarda tez ishlaydi"
---

## Muammo

Bron qilish tizimida har bir bron `[start, end)` oraliq: xona soat 14:00 da band bo'ladi va 15:30 da bo'shaydi. Ikkita tipik savol:

- Ustma-ust tushgan bronlarni bitta "band davr"ga birlashtiring (masalan, taqvimda band vaqtni ko'rsatish uchun).
- Bir vaqtning o'zida eng ko'pi bilan nechta bron faol? (nechta xona kerak, serverga eng ko'pi bilan nechta ulanish tushgan.)

n = 100 000 ta bron bo'lsa, sodda yechim har ikki intervalni solishtiradi: n(n - 1)/2 = 5 * 10^9 juftlik. Birlashtirish ancha murakkab: bir marta o'tish yetmaydi, chunki birlashgan interval yangi intervallar bilan kesisha boshlashi mumkin, shuning uchun "o'zgarish to'xtaguncha takrorlash" kerak bo'ladi. Faol intervallar sonini topish uchun har bir vaqt nuqtasida hamma intervalni tekshirish O(n) * (nuqtalar soni).

Intervallar ma'lumotlar bazalaridagi vaqt oraliqlari, GPS segmentlari, tarmoq paketlari, takvim va resurs rejalashtirishda uchraydi. Ikkala savol ham bitta kuzatishdan hal bo'ladi: intervallarni mos tartibda saralang, bundan keyin ularni bir marta o'tib chiqish yetadi.

## Asosiy g'oya

### Kelishuv: intervalning chegaralari

Ish boshlashdan oldin savol: `[1, 2]` va `[2, 3]` kesishadimi? Tech Interview Handbook ham intervyuda buni intervyuchidan aniqlashtirishni tavsiya etadi, chunki bu tenglik tekshiruvlarini (`<` yoki `<=`) o'zgartiradi. Bu darsda ikki kelishuvni ajratamiz:

- **Yarim ochiq `[start, end)`**: start kiradi, end kirmaydi. Vaqt, indekslar va segmentlar uchun qulay: `[1, 2)` va `[2, 3)` kesishmaydi, ularning birlashmasi `[1, 3)` esa uzluksiz.
- **Yopiq `[start, end]`**: ikkala chegara kiradi. `[1, 2]` va `[2, 3]` nuqta 2 da kesishadi.

Yarim ochiq intervallar uchun kesishish sharti: `a.start < b.end && b.start < a.end` (qat'iy tengsizliklar). Ikkita kesishgan intervalning birlashmasi: `[min(a.start, b.start), max(a.end, b.end))`.

### Birlashtirish: boshlanish bo'yicha saralash

Kuzatish: intervallarni boshlanishi bo'yicha saralasak, bir-biriga ulangan intervallar ketma-ket joylashadi. Ro'yxatni chapdan o'ngga yuramiz va "hozirgi birlashgan interval"ni saqlaymiz. Yangi interval kelganda:

- uning boshlanishi hozirgi birlashgan intervalning tugashidan oshmasa (kesishadi yoki tegadi), hozirgi intervalni uzaytiramiz: `end = max(end, yangi.end)`;
- aks holda hozirgi interval tugadi, uni natijaga qo'shib, yangisidan boshlaymiz.

`max` muhim: yangi interval hozirgining ichida bo'lishi mumkin, uning tugashi hozirgidan kichik bo'ladi.

Teguvchi intervallarni (`[1, 3)` va `[3, 5)`) birlashtirish yoki yo'qligi masalaga bog'liq: uzluksiz band davr kerak bo'lsa birlashtiriladi (`start <= end`), haqiqiy kesishish kerak bo'lsa yo'q (`start < end`).

### Invariant va nega faqat oxirgisi bilan solishtiramiz

Invariant: i-chi intervalni ko'rib chiqqandan keyin `merged` birinchi i ta intervalning birlashmasini tashkil qiladi, uning intervallari saralangan va bir-biri bilan kesishmaydi, oxirgi interval esa eng katta tugash qiymatiga ega.

Nega yangi interval faqat oxirgi interval bilan kesishishi mumkin? Oldingi birlashgan intervallar oxirgisidan qat'iy oldin tugaydi (aks holda ular birlashgan bo'lardi), ya'ni ularning tugashi oxirgi intervalning boshlanishidan kichik. Yangi intervalning boshlanishi esa saralash tufayli oxirgisining boshlanishidan kam emas. Demak yangi interval oldingilarning tugashidan keyin boshlanadi va ular bilan kesisha olmaydi.

Qo'lda bajarish. `[[8, 10], [1, 3], [2, 6], [15, 18], [17, 20], [6, 7]]`, teguvchi intervallar birlashtiriladi. Saralangandan keyin: `[1, 3], [2, 6], [6, 7], [8, 10], [15, 18], [17, 20]`.

| Interval | Oxirgi birlashgan | Qaror | Natija ro'yxati |
| --- | --- | --- | --- |
| [1, 3] | yo'q | yangi boshlaymiz | [1, 3] |
| [2, 6] | [1, 3] | 2 <= 3: uzaytiramiz, max(3, 6) = 6 | [1, 6] |
| [6, 7] | [1, 6] | 6 <= 6 (tegadi): max(6, 7) = 7 | [1, 7] |
| [8, 10] | [1, 7] | 8 > 7: yangi | [1, 7], [8, 10] |
| [15, 18] | [8, 10] | 15 > 10: yangi | [1, 7], [8, 10], [15, 18] |
| [17, 20] | [15, 18] | 17 <= 18: max(18, 20) = 20 | [1, 7], [8, 10], [15, 20] |

Natija: `[[1, 7], [8, 10], [15, 20]]`. Murakkablik: saralash O(n log n), o'tish O(n), jami O(n log n), xotira O(n) (natija va saralangan nusxa).

### Sweep line: hodisalar bo'yicha o'tish

Ikkinchi savol (maksimal faol intervallar) uchun boshqa ko'rinish kerak. Har bir intervalni ikki hodisa sifatida yozamiz: `(start, +1)` va `(end, -1)`. Hodisalarni vaqt bo'yicha saralab, vaqt chizig'i bo'ylab "supurib" o'tamiz va faol intervallar soni `active` ni yangilaymiz. `active` ning eng katta qiymati javob.

Bu texnikaning nomi sweep line (supuruvchi chiziq): tasavvur qiling, vertikal chiziq chapdan o'ngga yuradi va har hodisada holat yangilanadi. Holat har hodisada O(1) da yangilansa, jami narx hodisalarni saralashga teng: 2n ta hodisa, O(n log n).

Nozik joy: teng vaqtdagi hodisalar tartibi. Yarim ochiq `[1, 2)` va `[2, 3)` bir vaqtda faol emas, shuning uchun t = 2 da tugash (-1) boshlanishdan (+1) oldin ko'riladi. Aks holda hisoblagich vaqtinchalik 2 ga chiqib, natija noto'g'ri bo'ladi. Yopiq intervallarda teskarisi: boshlanish avval, chunki `[1, 2]` va `[2, 3]` nuqta 2 da ikkalasi faol.

Mana hodisalar jadvali: `[[1, 5], [2, 3], [4, 8], [5, 9], [10, 12]]` (yarim ochiq).

| Vaqt | Hodisa | active | best |
| --- | --- | --- | --- |
| 1 | +1 ([1, 5)) | 1 | 1 |
| 2 | +1 ([2, 3)) | 2 | 2 |
| 3 | -1 | 1 | 2 |
| 4 | +1 ([4, 8)) | 2 | 2 |
| 5 | -1 ([1, 5) tugadi) | 1 | 2 |
| 5 | +1 ([5, 9)) | 2 | 2 |
| 8 | -1 | 1 | 2 |
| 9 | -1 | 0 | 2 |
| 10 | +1 | 1 | 2 |
| 12 | -1 | 0 | 2 |

Javob 2. t = 5 dagi ikkita hodisa tartibi: avval -1, keyin +1. Teskarisi qilinsa active vaqtincha 3 bo'lib, javob noto'g'ri bo'lardi.

```mermaid
flowchart LR
    A["intervallar ro'yxati"] --> B{"nima kerak?"}
    B -- "birlashgan davrlar" --> C["boshlanish bo'yicha saralash va oxirgi bilan solishtirish"]
    B -- "bir vaqtdagi maksimal son" --> D["hodisalar (vaqt, +1 yoki -1) va sweep line"]
    B -- "kichik butun koordinatalar" --> E["difference array va prefix sum"]
```

## Chuqurroq: invariantlar, variantlar va xatolar

### Saralash kaliti

Birlashtirishda boshlanish bo'yicha saralaymiz. Tugash bo'yicha saralash boshqa masalalarga mos: "ustma-ust tushmaydigan eng ko'p interval tanlash" (interval scheduling) masalasida tugash vaqti bo'yicha saralash greedy tanlovni to'g'rilaydi (80-dars; CLRS'dagi activity selection masalasi ham shu). Ya'ni saralash kalitini masala belgilaydi: birlashtirishda "kim bilan kesishishi" muhim, shuning uchun boshlanish; tanlashda "keyingi interval uchun joyni ko'proq qoldirish" muhim, shuning uchun tugash.

### Ichiga olingan va bir xil intervallar

`[1, 10]` va `[2, 3]` birlashtirilsa, natija `[1, 10]`, `[1, 3]` emas: tugashni `max` bilan yangilash shart. Bu eng ko'p uchraydigan xato. Bir xil boshlanishlarda saralashni ikkinchi kalit (tugash) bilan to'ldirish natijaga ta'sir qilmaydi, lekin deterministik tartib uchun foydali.

### Ikki saralangan massiv va ikki pointer

Sweep line'ni hodisalar massivisiz ham yozish mumkin. Boshlanishlarni va tugashlarni alohida saralaymiz: `starts` va `ends`. Vaqt t da faol soni = (starts ichida `<= t` bo'lganlar) - (ends ichida `<= t` bo'lganlar), yarim ochiq intervallar uchun. Maksimum faqat biror boshlanish vaqtida bo'lishi mumkin, shuning uchun har boshlanish uchun hisoblash yetadi. Ikki pointer bilan: ikkala massiv saralangan, shuning uchun jami O(n) (saralashdan keyin). Dars kodida shu variant ham bor.

### Koordinatalar kichik bo'lsa: difference array

Vaqt butun va kichik diapazonda bo'lsa (masalan, kunning 1440 daqiqasi), hodisalarni saralash shart emas. `diff[start]++`, `diff[end]--`, keyin prefix sum (12-dars): `active[t] = diff[0] + ... + diff[t]`. Vaqt O(n + C), C diapazon uzunligi. Katta yoki haqiqiy koordinatalarda sweep line mos; koordinata siqish (compress) bilan ularni kichik diapazonga o'tkazish mumkin, lekin u ham saralashni talab qiladi.

### Intervalni kiritish va kesishmalar

Allaqachon birlashgan, saralangan intervallar ro'yxatiga yangi interval qo'shish uch bosqich: (1) yangi intervaldan oldin tugaganlarni ko'chiramiz, (2) yangi interval bilan kesishganlarni unga birlashtiramiz (min boshlanish, max tugash), (3) qolganlarni ko'chiramiz. Bu O(n) va saralashsiz ishlaydi, chunki ro'yxat allaqachon tartiblangan.

Ikkita saralangan va o'zaro kesishmaydigan ro'yxatning kesishmasi esa two pointers (10-dars) bilan topiladi: joriy juftning kesishmasi `[max(boshlanishlar), min(tugashlar))`, bo'sh bo'lmasa qo'shiladi, keyin tugashi kichik bo'lgan interval pointer'i oldinga suriladi.

### Murakkablik hisobi

Birlashtirishda saralash dominant: O(n log n). Kirish allaqachon saralangan bo'lsa O(n). Sweep line'da 2n ta hodisa saralanadi: O(n log n), xotira O(n).

### Kod nozikliklari

- `sort((a, b) => a[0] - b[0])` sonlar uchun to'g'ri (31-dars: bu qisqa komparator qachon xavfli). Kirish massivini o'zgartirmaslik uchun avval nusxa oling.
- Natijadagi intervalni o'zgartirganda (`last[1] = ...`) kirish obyektlarini emas, nusxalarni o'zgartirayotganingizga ishonch hosil qiling.
- Teng hodisalar tartibi komparatorda ifodalanadi: `a.time - b.time || a.delta - b.delta`.

## Misol: birlashtirish va faol sessiyalarni sanash

Birinchi kod yuqoridagi jadvalni chiqaradi, yarim ochiq va "teguvchi birlashadi" qoidalarini solishtiradi va tasodifiy kirishlarda butun koordinatali "katakchalar" usuli bilan tekshiradi. Ikkinchi kod hodisalar tartibi xatosini ko'rsatadi va ikkita variantni solishtiradi.

```ts run
type Interval = [number, number];

function mergeIntervals(intervals: Interval[], mergeTouching: boolean, trace = false): Interval[] {
  const sorted = intervals.map((item): Interval => [item[0], item[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: Interval[] = [];
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1];
    const joins = last !== undefined && (mergeTouching ? start <= last[1] : start < last[1]);
    if (joins) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
    if (trace) console.log(`[${start}, ${end}] -> ${JSON.stringify(merged)}`);
  }
  return merged;
}

const bookings: Interval[] = [[8, 10], [1, 3], [2, 6], [15, 18], [17, 20], [6, 7]];
console.log(JSON.stringify(mergeIntervals(bookings, true, true)));
console.log(`teguvchilar birlashmaydi: ${JSON.stringify(mergeIntervals(bookings, false))}`);
console.log(`ichiga olingan: ${JSON.stringify(mergeIntervals([[1, 10], [2, 3], [20, 25]], true))}`);
console.log(`kirish o'zgarmadi: ${JSON.stringify(bookings[0])}`);

// katakcha usuli: [s, e) intervallar 0..29 butun koordinatalarda, teguvchilar birlashadi
function mergeByCells(intervals: Interval[], size: number): Interval[] {
  const covered = new Array<boolean>(size).fill(false);
  for (const [start, end] of intervals) for (let t = start; t < end; t++) covered[t] = true;
  const result: Interval[] = [];
  let t = 0;
  while (t < size) {
    if (!covered[t]) {
      t++;
      continue;
    }
    const begin = t;
    while (t < size && covered[t]) t++;
    result.push([begin, t]);
  }
  return result;
}

let state = 99;
const rnd = (): number => {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 4294967296;
};
let wrong = 0;
for (let round = 0; round < 500; round++) {
  const count = Math.floor(rnd() * 8);
  const list: Interval[] = [];
  for (let i = 0; i < count; i++) {
    const start = Math.floor(rnd() * 28);
    list.push([start, start + 1 + Math.floor(rnd() * (29 - start))]);
  }
  if (JSON.stringify(mergeIntervals(list, true)) !== JSON.stringify(mergeByCells(list, 30))) wrong++;
}
console.log(`katakcha usuli bilan nomuvofiqlik: ${wrong}`);
```

```text
[1, 3] -> [[1,3]]
[2, 6] -> [[1,6]]
[6, 7] -> [[1,7]]
[8, 10] -> [[1,7],[8,10]]
[15, 18] -> [[1,7],[8,10],[15,18]]
[17, 20] -> [[1,7],[8,10],[15,20]]
[[1,7],[8,10],[15,20]]
teguvchilar birlashmaydi: [[1,6],[6,7],[8,10],[15,20]]
ichiga olingan: [[1,10],[20,25]]
kirish o'zgarmadi: [8,10]
katakcha usuli bilan nomuvofiqlik: 0
```

Birinchi oltita qator jadvalning o'zi: har intervaldan keyingi natija. `[6, 7]` `[1, 6]` ga tegadi va birlashadi; "teguvchilar birlashmaydi" qatorida `[6, 7]` alohida qoladi. Ichiga olingan `[2, 3]` natijani `[1, 10]` dan qisqartirmaydi. 500 ta tasodifiy kirishda katakchalar usuli bilan nomuvofiqlik yo'q.

```ts run
type Session = [number, number];

function maxConcurrent(sessions: Session[], endsFirst: boolean): number {
  const events: [number, number][] = [];
  for (const [start, end] of sessions) {
    events.push([start, 1]);
    events.push([end, -1]);
  }
  events.sort((a, b) => a[0] - b[0] || (endsFirst ? a[1] - b[1] : b[1] - a[1]));
  let active = 0;
  let best = 0;
  for (const [, delta] of events) {
    active += delta;
    best = Math.max(best, active);
  }
  return best;
}

function maxConcurrentTwoArrays(sessions: Session[]): number {
  const starts = sessions.map((s) => s[0]).sort((a, b) => a - b);
  const ends = sessions.map((s) => s[1]).sort((a, b) => a - b);
  let endPointer = 0;
  let best = 0;
  for (let i = 0; i < starts.length; i++) {
    while (ends[endPointer] <= starts[i]) endPointer++;
    best = Math.max(best, i + 1 - endPointer);
  }
  return best;
}

const sessions: Session[] = [[1, 5], [2, 3], [4, 8], [5, 9], [10, 12]];
console.log(`tugash birinchi: ${maxConcurrent(sessions, true)}`);
console.log(`ikki massiv: ${maxConcurrentTwoArrays(sessions)}`);
const touching: Session[] = [[1, 2], [2, 3], [3, 4]];
console.log(`teguvchilar, tugash birinchi: ${maxConcurrent(touching, true)}`);
console.log(`teguvchilar, boshlanish birinchi (xato): ${maxConcurrent(touching, false)}`);

let state = 5;
const rnd = (): number => {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 4294967296;
};
let mismatch = 0;
for (let round = 0; round < 500; round++) {
  const count = Math.floor(rnd() * 10);
  const list: Session[] = [];
  for (let i = 0; i < count; i++) {
    const start = Math.floor(rnd() * 20);
    list.push([start, start + 1 + Math.floor(rnd() * 10)]);
  }
  let expected = 0;
  for (let t = 0; t < 40; t++) {
    let active = 0;
    for (const [start, end] of list) if (start <= t && t < end) active++;
    expected = Math.max(expected, active);
  }
  if (maxConcurrent(list, true) !== expected || maxConcurrentTwoArrays(list) !== expected) mismatch++;
}
console.log(`har bir vaqt nuqtasini tekshirish bilan nomuvofiqlik: ${mismatch}`);
```

```text
tugash birinchi: 2
ikki massiv: 2
teguvchilar, tugash birinchi: 1
teguvchilar, boshlanish birinchi (xato): 2
har bir vaqt nuqtasini tekshirish bilan nomuvofiqlik: 0
```

Teng vaqtdagi hodisalar tartibi natijani o'zgartiradi: tugash birinchi bo'lganda `[1, 2), [2, 3), [3, 4)` uchun javob 1, boshlanish birinchi bo'lganda esa 2 (noto'g'ri). Ikki massiv varianti `endPointer` ni faqat oldinga suradi: har bir tugash va boshlanish bir martadan ko'riladi. Har bir vaqt nuqtasini alohida sanaydigan sodda usul bilan 500 ta tasodifiy kirishda nomuvofiqlik yo'q.

### Mashq: bir vaqtdagi maksimal sessiyalar soni

`maxConcurrent(sessions)` ni yozing. Starter sessiyalar sonini qaytaradi: bu hammasi bir vaqtda faol bo'lsagina to'g'ri. Yuqoridagi sweep line'dan foydalaning va teng vaqtdagi tugash/boshlanish tartibiga e'tibor bering.

```ts run
function maxConcurrent(sessions: [number, number][]): number {
  // Hozir sessiyalar sonini qaytaradi: faqat hammasi kesishsa to'g'ri
  return sessions.length;
}

console.log(maxConcurrent([[1, 5], [2, 3], [4, 8], [5, 9], [10, 12]]));
```

```ts test
check("misol: eng ko'pi bilan 2 ta faol", () => maxConcurrent([[1, 5], [2, 3], [4, 8], [5, 9], [10, 12]]) === 2);
check("teguvchi intervallar kesishmaydi", () => maxConcurrent([[1, 2], [2, 3], [3, 4]]) === 1);
check("bo'sh ro'yxat", () => maxConcurrent([]) === 0);
check("bitta sessiya", () => maxConcurrent([[7, 9]]) === 1);
check("bir xil va ichma-ich sessiyalar", () => maxConcurrent([[1, 10], [1, 10], [2, 3], [3, 4]]) === 3);
check("kirish massivi o'zgarmaydi", () => {
  const input: [number, number][] = [[5, 6], [1, 9], [2, 3]];
  const copy = JSON.stringify(input);
  maxConcurrent(input);
  return JSON.stringify(input) === copy;
});
check("tasodifiy 300 ta kirish vaqt nuqtalarini tekshirish bilan mos", () => {
  let s = 21;
  const rnd = (): number => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let round = 0; round < 300; round++) {
    const count = Math.floor(rnd() * 12);
    const list: [number, number][] = [];
    for (let i = 0; i < count; i++) {
      const start = Math.floor(rnd() * 15);
      list.push([start, start + 1 + Math.floor(rnd() * 8)]);
    }
    let expected = 0;
    for (let t = 0; t < 30; t++) {
      let active = 0;
      for (const [start, end] of list) if (start <= t && t < end) active++;
      expected = Math.max(expected, active);
    }
    if (maxConcurrent(list) !== expected) return false;
  }
  return true;
});
check("100000 ta katta qiymatli sessiya tez ishlaydi", () => {
  const list: [number, number][] = [];
  for (let i = 0; i < 100000; i++) list.push([i * 5000, i * 5000 + 7000000]);
  return maxConcurrent(list) === 1400;
});
```

Oxirgi testdagi javobni qo'lda tekshiramiz: i-chi sessiya `[5000 i, 5000 i + 7 000 000)`. Vaqt t da i-chi sessiya faol bo'lishi uchun `5000 i <= t < 5000 i + 7 000 000`, ya'ni t/5000 - 1400 < i <= t/5000: o'rtada aynan 7 000 000 / 5000 = 1400 ta butun i. Shuning uchun javob 1400. Yechimning murakkabligi O(n log n), xotira O(n).

## Qachon qo'llamaslik kerak

- **Faqat bitta juft tekshiriladi.** Ikkita intervalning kesishishini bilish uchun saralash kerak emas: `a.start < b.end && b.start < a.end` yetadi.
- **Koordinatalar kichik va butun.** Difference array (12-dars) O(n + C) beradi va saralashdan oddiyroq.
- **Dinamik to'plam.** Intervallar tez-tez qo'shiladi va o'chiriladi, so'rovlar esa aralash: massivni qayta saralash qimmat. Balanslangan daraxt (45-46-darslar) asosidagi interval daraxti (interval tree) kabi struktura mos, uning o'zi bu kursda o'rganilmaydi.
- **Tugash bo'yicha tanlash masalasi.** "Eng ko'p ustma-ust tushmaydigan interval tanlash" birlashtirish emas: bu greedy masala va tugash bo'yicha saralanadi (80-dars). Boshlanish bo'yicha saralab, adashib noto'g'ri greedy yozish mumkin.
- **Ko'p o'lchovli oraliqlar.** To'rtburchaklar yoki kub kesishmasi uchun bir o'lchovli saralash yetmaydi: bu yerda ikkinchi o'lchov uchun qo'shimcha struktura kerak (masalan, segment tree, 50-dars).
- **Intervallar juda kam.** n 10-20 atrofida bo'lsa juftma-juft solishtirish ham yetadi va o'qilishi osonroq.

## Intervyuda

Tanib olish belgilari: "vaqt oraliqlari", "ustma-ust tushish", "bir vaqtda", "minimal xonalar soni", "bo'sh vaqt", "birlashtirish", va ma'lumot `[start, end]` juftliklari. Tech Interview Handbook ro'yxatidagi qoidalar ham shu: avval boshlanish bo'yicha saralang, chegaraviy holatlarni sanab chiqing (bo'sh ro'yxat, bitta interval, ichiga olingan, bir xil, teguvchi).

Masala nomlari: "Merge Intervals", "Insert Interval", "Non-overlapping Intervals", "Meeting Rooms" va "Meeting Rooms II", "Interval List Intersections", "Employee Free Time", "My Calendar" turkumi, "The Skyline Problem" (sweep line + heap). Birinchi savol har doim bir xil: yopiq yoki yarim ochiq, teguvchi intervallar kesishadimi? Buni intervyuchidan so'rash yaxshi belgi.

Ko'p xatolar: `max` o'rniga yangi tugashni yozish; teng vaqtdagi hodisalar tartibini e'tiborsiz qoldirish; kirish massivini jimgina o'zgartirish; saralashni unutish; "Meeting Rooms II" masalasida har juftlikni tekshirish. Javobni kodlashdan oldin tartibni ayting: saralash kalitini va nega aynan shu kalit tanlanganini bir gap bilan asoslang.

## Xulosa

- Intervallar masalasida birinchi qadam: chegaralar kelishuvi (yopiq yoki yarim ochiq) va teguvchi intervallar kesishadimi. Yarim ochiq `[s, e)` uchun kesishish sharti `a.start < b.end && b.start < a.end`.
- Birlashtirish: boshlanish bo'yicha saralash, so'ng oxirgi birlashgan interval bilan solishtirish va `end = max(end, yangi.end)`; invariant: oldingi intervallar oxirgisidan oldin tugagan, shuning uchun faqat oxirgisi tekshiriladi. Vaqt O(n log n).
- Sweep line: har interval uchun `(start, +1)` va `(end, -1)` hodisalari, saralash va hisoblagich; eng katta hisoblagich bir vaqtdagi maksimal son. Teng vaqtda yarim ochiq intervallar uchun tugash avval.
- Ikki saralangan massiv (boshlanishlar va tugashlar) va ikki pointer bilan ham shu natija topiladi; kichik butun koordinatalarda difference array saralashsiz O(n + C) beradi.
- Saralash kaliti masalaga bog'liq: birlashtirishda boshlanish, ustma-ust tushmaydigan eng ko'p interval tanlashda tugash (80-dars).
- Xatolar: `max` unutish (ichiga olingan interval), teng vaqt tartibi, kirishni o'zgartirish, chegara kelishuvini aniqlamaslik.
