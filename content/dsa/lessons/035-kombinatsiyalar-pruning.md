---
n: 35
slug: kombinatsiyalar-pruning
title: "Kombinatsiyalar va pruning"
summary: "k elementli kombinatsiyalar: start indeksi bilan takrorlarsiz generatsiya, qolgan elementlar soniga asoslangan chegara. Pruning: xavfsiz kesish shartlari (yig'indi oshib ketishi, qolgan yig'indi yetmasligi), takroriy elementlarni saralash va o'tkazib yuborish bilan hal qilish, tugunlar sonini o'lchash va kesishning eng yomon holatga ta'siri."
duration: 55
sources:
  - id: skiena
    note: "Combinatorial Search bobi: backtracking'da qismiy yechimni erta rad etish (pruning) va kandidatlar tartibining ahamiyati"
  - id: cph
    note: "Complete search bobi: qidiruvni kesish (Pruning the search) va meet in the middle texnikasi"
  - id: tih
    note: "Recursion sahifasi: permutatsiya va kombinatsiyalarni generatsiya qilish, takrorlarni boshqarish ko'nikmasi va tegishli intervyu masalalari ro'yxati"
quiz:
  - q: "1 dan 10 gacha sonlardan k = 4 ta element tanlanadi (kombinatsiya, tartib muhim emas). path da 2 ta element bor, demak yana 2 ta kerak. Sikl bu chaqiruvda eng ko'pi bilan qaysi i gacha yurishi kerak (qolganlar boshiga o'tmaydi)?"
    options:
      - "10 gacha: qolgan hamma son nomzod bo'la oladi"
      - "8 gacha: chegara n - k + 2 = 8 bo'lib chiqadi"
      - "9 gacha: i dan keyin 1 ta son qolishi shart"
      - "7 gacha: chegara doimo n - k + 1 ga teng bo'ladi"
    answer: 2
    explain: "i ni tanlagach yana bitta element kerak (jami 2 ta kerak edi), u i dan keyingi sonlardan olinadi. Shuning uchun i + (need - 1) <= n, ya'ni i <= n - need + 1 = 9. i = 10 da keyin element qolmaydi va bu shox hech qachon to'liq yechimga yetmaydi. Bu 'qolgan elementlar yetarlimi' tekshiruvi: javobni yo'qotmaydigan xavfsiz kesish."
  - q: "Takroriy elementli [1, 1, 2] massivdan yig'indisi 2 bo'lgan noyob kombinatsiyalar qidirilmoqda (saralangan, har element bir marta). Dublikatni o'tkazib yuborish sharti `i > 0 && a[i] === a[i - 1]` bilan yozildi (i > start emas). Natija?"
    options:
      - "[[1,1],[2]]: to'g'ri, chunki shart dublikatni kesadi"
      - "[[1],[2]]: yig'indisi 2 bo'lmagan [1] ham qo'shiladi"
      - "[[1,1]]: [2] yo'qoladi, chunki 2 o'tkazib yuboriladi"
      - "[[2]]: ikkinchi 1 doim o'tkazilib, [1,1] yo'qoladi"
    answer: 3
    explain: "Shart i > 0 bo'lsa, ikkinchi 1 (i = 1) har doim o'tkaziladi, hatto birinchi 1 allaqachon yo'lda bo'lganda ham. Shuning uchun [1,1] hech qachon qurilmaydi va faqat [2] qoladi. To'g'ri shart i > start: o'tkazish faqat shu darajada (bir xil start bilan) oldin ishlatilgan bir xil qiymat uchun. Chuqurroq darajada (start = 1) ikkinchi 1 ruxsat etiladi va [1,1] hosil bo'ladi."
  - q: "Pruning (yig'indi target dan oshsa to'xtash) darsda tugunlar sonini 8 388 607 dan 111 473 gacha tushirdi. Bu eng yomon holat murakkabligi haqida nimani bildiradi?"
    options:
      - "Murakkablik eksponensialdan polinomialga tushdi, chunki tugunlar 75 baravar kamaydi"
      - "Eng yomon holat o'zgarmaydi: kesish deyarli ishlamaydigan kirishlar mavjud"
      - "Murakkablik O(n log n) ga tushdi, chunki har shox o'rtacha erta to'xtaydi"
      - "Hech narsani: pruning faqat saralangan kirishda to'g'ri ishlaydigan hiyla"
    answer: 1
    explain: "Kesish daraxtning bir qismini tashlaydi, lekin eng yomon kirishda hamma shoxlar 'umidli' ko'rinadi va daraxt deyarli to'liq qoladi. Darsdagi ikkinchi sinov (target = 250, jami yig'indi 253) shuni ko'rsatadi: faqat 'oshib ketdi' sharti bu kirishda hech narsa kesmaydi, 8 388 607 tugunning hammasi qoladi. Pruning amaliy tezlashtirish, asimptotik kafolat emas."
  - q: "n = 20 elementdan k = 3 kombinatsiya. Include/exclude daraxtini to'liq yurib, oxirida path.length === 3 ni filtrlash 2 097 151 tugun ko'radi. start indeksi bilan k ta tanlangach to'xtash 1351 tugun ko'radi. Asosiy sabab nima?"
    options:
      - "Ikkinchisi k ta tanlangach to'xtaydi va tartiblarni takrorlamaydi"
      - "Ikkinchisi avval massivni saralaydi, saralash shoxlarni yo'q qiladi"
      - "Ikkinchisi rekursiyani siklga almashtirib, tugun hosil qilmaydi"
      - "Birinchisi dublikat javoblarni ham sanaydi, shuning uchun sekin"
    answer: 0
    explain: "Birinchisi hamma 2^n qaror daraxtini yuradi va k dan uzun yo'llarni oxirigacha davom ettiradi. Ikkinchisi yo'l uzunligi k ga yetishi bilan to'xtaydi va start tufayli [1,2] va [2,1] ni takrorlamaydi: yaxshi bo'lmagan shoxlarga umuman kirmaydi. C(20,3) = 1140 ta javob, 1351 tugun. Ikkala yondashuv ham to'g'ri javob beradi, farq faqat ishlagan ish miqdorida."
  - q: "Include/exclude yig'indi masalasida ikkita kesish bor: (a) sum > target bo'lsa to'xtash; (b) sum + qolgan_hammasi_yig'indisi < target bo'lsa to'xtash. 1..22 sonlari uchun target = 250 (jami 253) da qaysi kesish ko'proq yordam beradi?"
    options:
      - "(a): yig'indi target'dan tez-tez oshgani uchun ko'p shox erta kesiladi"
      - "Ikkalasi bir xil: ular bitta shartning ikki tomondan yozilgan shakli"
      - "Hech biri: target katta bo'lsa kesishlarning birontasi ham ishga tushmaydi"
      - "(b): target jamiga yaqin, 'qolganlar yetmaydi' sharti ko'p shoxni kesadi"
    answer: 3
    explain: "Target 250 bo'lganda yig'indi kamdan-kam oshib ketadi (jami bor-yo'g'i 253), shuning uchun 'sum > target' kesishi deyarli ishlamaydi. 'Qolganlar yetmaydi' kesishi esa ko'p elementni tashlagan shoxlarni darhol rad etadi. Kichik target (40) da aksincha: 'sum > target' ishlaydi, ikkinchisi deyarli yordam bermaydi. Qaysi kesish samarali ekani kirishning shakliga bog'liq."
  - q: "Combination Sum turidagi masalada har bir son cheksiz marta ishlatilishi mumkin. Rekursiv chaqiruvda start qanday uzatiladi?"
    options:
      - "walk(i + 1, ...): keyingi qadam keyingi sondan boshlanadi"
      - "walk(0, ...): har safar massiv boshidan qayta tanlanadi"
      - "walk(i, ...): shu son yana olinadi, oldingilari yo'q"
      - "walk(i - 1, ...): oldingi indeksdan boshlab qayta tanlanadi"
    answer: 2
    explain: "walk(i) shu elementni yana tanlashga ruxsat beradi, indeks o'smaydi, lekin kichikroq indekslarga qaytilmaydi, shuning uchun [2,3] va [3,2] bir marta, [2,3] shaklida chiqadi. walk(i + 1) har elementni ko'pi bilan bir marta ishlatadi. walk(0) tartiblarni takrorlaydi ([2,3] va [3,2] alohida), ya'ni kombinatsiya emas permutatsiya (ketma-ketlik) bo'ladi."
task:
  title: "Yig'indisi target bo'lgan noyob kombinatsiyalar"
  prompt: |
    To'lov tizimida bir nechta kupon qiymatlari bor (ba'zilari takrorlanishi mumkin, har bir kupondan bitta). Qiymatlari yig'indisi aynan `target` bo'lgan barcha noyob kupon to'plamlarini toping.

    `uniqueSums(nums, target)` funksiyasini yozing:
    - `nums` dagi har element ko'pi bilan bir marta ishlatiladi;
    - natijada bir xil to'plam (qiymatlar multimajmuasi) ikki marta uchramasin;
    - har bir kombinatsiya ichida qiymatlar o'sish tartibida;
    - kombinatsiyalar leksikografik tartibda (saralangan `nums` bo'yicha DFS tartibi).

    Cheklov: `1 <= nums[i] <= 10^4`, `1 <= target <= 10^4`, `0 <= nums.length <= 60`. Kirishni o'zgartirmang. Mos kombinatsiya bo'lmasa `[]`.

    Misollar:
    - `uniqueSums([4, 1, 3, 1, 2, 1], 5)` -> `[[1,1,1,2],[1,1,3],[1,4],[2,3]]`
    - `uniqueSums([2, 2, 2, 2], 4)` -> `[[2,2]]`
    - `uniqueSums([5], 3)` -> `[]`
  lang: ts
  starter: |
    function uniqueSums(nums: number[], target: number): number[][] {
      const sorted = nums.slice().sort((a, b) => a - b);
      const result: number[][] = [];
      const path: number[] = [];

      function walk(start: number, remaining: number): void {
        if (remaining === 0) {
          result.push(path.slice());
          return;
        }
        for (let i = start; i < sorted.length; i++) {
          if (sorted[i] > remaining) break;
          path.push(sorted[i]);
          walk(i + 1, remaining - sorted[i]);
          path.pop();
        }
      }

      walk(0, target);
      return result;
    }

    console.log(JSON.stringify(uniqueSums([4, 1, 3, 1, 2, 1], 5)));
  solution: |
    function uniqueSums(nums: number[], target: number): number[][] {
      const sorted = nums.slice().sort((a, b) => a - b);
      const result: number[][] = [];
      const path: number[] = [];

      function walk(start: number, remaining: number): void {
        if (remaining === 0) {
          result.push(path.slice());
          return;
        }
        for (let i = start; i < sorted.length; i++) {
          if (sorted[i] > remaining) break;
          if (i > start && sorted[i] === sorted[i - 1]) continue;
          path.push(sorted[i]);
          walk(i + 1, remaining - sorted[i]);
          path.pop();
        }
      }

      walk(0, target);
      return result;
    }

    console.log(JSON.stringify(uniqueSums([4, 1, 3, 1, 2, 1], 5)));
  solutionNotes: |
    - G'oya: kirishni saralaymiz, so'ng `start` indeksi bilan DFS: har daraja faqat o'ngdagi elementlarni ko'radi (har element ko'pi bilan bir marta, kombinatsiya tartibi bir marta).
    - Dublikatlar: `i > start && sorted[i] === sorted[i - 1]` bo'lsa o'tkazib yuboramiz. Bu bir xil darajada (bir xil `start` bilan) bir xil qiymatni ikkinchi marta tanlamaslikni bildiradi; chuqurroq darajada oldingi nusxa allaqachon yo'lda bo'lgani uchun ikkinchisi ruxsat etiladi, shuning uchun `[1,1,...]` yo'qolmaydi.
    - Pruning: `sorted[i] > remaining` bo'lsa `break`, chunki saralanganligi tufayli keyingi elementlar ham katta.
    - Murakkablik: eng yomon holat O(2^n) (qidiruv daraxti), lekin kesish va dublikat o'tkazish uni keskin kamaytiradi: 60 ta bir xil `1000` va target = 500 da birinchi taqqoslashdayoq to'xtaydi.
    - `target >= 1` va musbat sonlar: `remaining === 0` bo'lgach yo'lni uzaytirish mumkin emas, shuning uchun darhol qaytamiz.
  checklist:
    - "Bir xil to'plam natijada ikki marta uchramaydi"
    - "[1,1,...] kabi takroriy qiymatli kombinatsiyalar yo'qolmaydi"
    - "Natija leksikografik tartibda"
    - "40 ta bir xil element va 60 ta katta element kabi kirishlarda tez ishlaydi"
    - "Kirish massivi o'zgarmaydi"
---

## Muammo

Jamoada 20 ta xizmat bor va ulardan 3 tasini bir vaqtda qayta ishga tushirish kerak. Barcha mumkin bo'lgan uchliklarni ko'rib chiqish kerak. Ikkinchi vaziyat: sizda turli qiymatli kuponlar to'plami bor va yig'indisi aynan 40 bo'lgan kombinatsiyalarni topish kerak.

34-darsdagi subset generatori hamma 2^n to'plamni beradi. Uchlik kerak bo'lsa, ularni oxirida uzunligi 3 bo'lganlargina ajratib olish mumkin, lekin bu juda isrofgarchilik: 2^20 = 1 048 576 to'plamning faqat 1140 tasi kerak. Quyidagi kod uch yondashuvni solishtiradi: (a) to'liq include/exclude daraxti va oxirida filtr; (b) `start` indeksi bilan, uzunlik k ga yetgach to'xtash; (c) bunga qo'shimcha "qolgan elementlar yetmaydi" kesishi. Hisoblagich rekursiv chaqiruvlar (daraxt tugunlari) sonini ko'rsatadi.

```ts run
function viaFilter(n: number, k: number): { found: number; nodes: number } {
  let nodes = 0;
  let found = 0;
  let size = 0;
  function walk(value: number): void {
    nodes++;
    if (value > n) {
      if (size === k) found++;
      return;
    }
    size++;
    walk(value + 1);
    size--;
    walk(value + 1);
  }
  walk(1);
  return { found, nodes };
}

function viaStart(n: number, k: number, prune: boolean): { found: number; nodes: number } {
  let nodes = 0;
  let found = 0;
  let size = 0;
  function walk(start: number): void {
    nodes++;
    if (size === k) {
      found++;
      return;
    }
    const last = prune ? n - (k - size) + 1 : n;
    for (let i = start; i <= last; i++) {
      size++;
      walk(i + 1);
      size--;
    }
  }
  walk(1);
  return { found, nodes };
}

for (const [n, k] of [[5, 3], [20, 3], [20, 10]]) {
  console.log(
    `n=${n} k=${k} filtr=${JSON.stringify(viaFilter(n, k))} start=${JSON.stringify(viaStart(n, k, false))} kesish=${JSON.stringify(viaStart(n, k, true))}`,
  );
}
```

```text
n=5 k=3 filtr={"found":10,"nodes":63} start={"found":10,"nodes":26} kesish={"found":10,"nodes":20}
n=20 k=3 filtr={"found":1140,"nodes":2097151} start={"found":1140,"nodes":1351} kesish={"found":1140,"nodes":1330}
n=20 k=10 filtr={"found":184756,"nodes":2097151} start={"found":184756,"nodes":616666} kesish={"found":184756,"nodes":352716}
```

n = 20, k = 3 da filtrli yondashuv 2 097 151 tugunni, `start` bilan 1351 tugunni, kesish bilan 1330 tugunni ko'radi, javoblar esa 1140 ta. Hamma yondashuvlar bir xil javob beradi: farq ishning hajmida. Bu darsda shu g'oya, ya'ni **yaroqsiz shoxlarni daraxtga kirmasdan kesish** (pruning), asosiy mavzu.

## Asosiy g'oya

### Kombinatsiyalar: start indeksi

Subset'ning ikkinchi shakli (34-dars): har tugunda sikl `start` dan boshlanadi va rekursiv chaqiruvga `i + 1` uzatiladi. Elementlar faqat o'sish tartibida qo'shiladi, shuning uchun har bir to'plam aynan bir marta chiqadi: `[1,3]` bor, `[3,1]` yo'q. Yo'l uzunligi k ga yetganda to'xtaymiz va javob qo'shamiz.

n = 4, k = 2 uchun daraxt. Qirrada qo'shilgan element, kvadrat qavsda yo'l. `[4]` tuguni kesishga misol: unda yana bitta element kerak, lekin 4 dan keyin element yo'q.

```mermaid
graph TD
    R["[]"] -->|1| A["[1]"]
    R -->|2| B["[2]"]
    R -->|3| C["[3]"]
    R -.->|4| D["[4] kesiladi"]
    A -->|2| A1["[1,2] javob"]
    A -->|3| A2["[1,3] javob"]
    A -->|4| A3["[1,4] javob"]
    B -->|3| B1["[2,3] javob"]
    B -->|4| B2["[2,4] javob"]
    C -->|4| C1["[3,4] javob"]
```

### Pruning: nimani kesish mumkin

Backtracking'da har tugunda savol: **bu qismiy yechim yaroqli yechimga aylanishi mumkinmi?** Javob "yo'q" bo'lsa, shoxni darhol tashlaymiz. Kesish **xavfsiz** bo'lishi shart: u hech qachon haqiqiy yechimni yo'qotmasligi kerak. Xavfsizlik asoslanadi: shart "bu shoxdagi hech bir davomi yechim emas" degan xulosani isbotlashi kerak.

Uchta asosiy kesish:

1. **Elementlar yetmaydi.** Yana `need = k - path.length` ta element kerak, i dan keyin esa `n - i` ta qolgan. `n - i < need - 1` bo'lsa davom ettirish befoyda. Sikl chegarasi `i <= n - need + 1`. Yuqoridagi `kesish` ustuni shu.
2. **Yig'indi oshib ketdi.** Elementlar musbat bo'lsa va `sum > target` bo'lsa, qo'shishda yig'indi faqat o'sadi: shox yaroqsiz. Kirish ascending saralangan bo'lsa, siklda `a[i] > remaining` paytida `break` mumkin (keyingi elementlar yanada katta), saralanmagan bo'lsa faqat `continue`.
3. **Qolgan elementlar yetmaydi (yig'indi bo'yicha).** `sum + (qolgan elementlar yig'indisi) < target` bo'lsa, hamma qolganini qo'shsak ham target ga yetmaymiz. Qolgan yig'indi suffix sum massivi bilan O(1) da olinadi.

### Tugunlar sonini o'lchash

Yig'indi masalasida (1..22 sonlari, har biri ishlatiladi yoki yo'q, yig'indisi target bo'lgan subset'lar soni) kesishlarni solishtiramiz. Ikkita target: 40 (kichik, sum > target tez sodir bo'ladi) va 250 (jami yig'indi 253, shuning uchun deyarli hamma elementni olish kerak).

```ts run
function countSubsets(
  nums: number[],
  target: number,
  overshoot: boolean,
  shortfall: boolean,
): { found: number; nodes: number } {
  const n = nums.length;
  const suffix: number[] = new Array(n + 1).fill(0);
  for (let i = n - 1; i >= 0; i--) suffix[i] = suffix[i + 1] + nums[i];
  let nodes = 0;
  let found = 0;

  function walk(i: number, sum: number): void {
    nodes++;
    if (overshoot && sum > target) return;
    if (shortfall && sum + suffix[i] < target) return;
    if (i === n) {
      if (sum === target) found++;
      return;
    }
    walk(i + 1, sum + nums[i]);
    walk(i + 1, sum);
  }

  walk(0, 0);
  return { found, nodes };
}

const nums: number[] = [];
for (let i = 1; i <= 22; i++) nums.push(i);

for (const target of [40, 250]) {
  console.log(`target=${target}`);
  console.log(`  kesishsiz:   ${JSON.stringify(countSubsets(nums, target, false, false))}`);
  console.log(`  oshib ketish:${JSON.stringify(countSubsets(nums, target, true, false))}`);
  console.log(`  yetmaslik:   ${JSON.stringify(countSubsets(nums, target, false, true))}`);
  console.log(`  ikkalasi:    ${JSON.stringify(countSubsets(nums, target, true, true))}`);
}
```

```text
target=40
  kesishsiz:   {"found":906,"nodes":8388607}
  oshib ketish:{"found":906,"nodes":111473}
  yetmaslik:   {"found":906,"nodes":8388193}
  ikkalasi:    {"found":906,"nodes":111059}
target=250
  kesishsiz:   {"found":2,"nodes":8388607}
  oshib ketish:{"found":2,"nodes":8388607}
  yetmaslik:   {"found":2,"nodes":205}
  ikkalasi:    {"found":2,"nodes":205}
```

Javoblar (906 va 2) hamma variantda bir xil: kesish xavfsiz. Tugunlar soni esa keskin farq qiladi. target = 40 da "oshib ketish" kesishi 8,4 million tugunni 111 mingga tushirdi (75 baravar), "yetmaslik" esa deyarli yordam bermadi. target = 250 da aksincha: "yetmaslik" tugunlarni 8,4 milliondan atigi 205 ga tushiradi, "oshib ketish" esa umuman hech narsa kesmaydi (8 388 607 tugun). Xulosa: kesish shartlarini kirishning shakliga qarab tanlang yoki ikkalasini birga qo'ying.

## Chuqurroq: xavfsizlik, dublikatlar va murakkablik

### Kesish nega javobni yo'qotmaydi

Har kesish uchun bitta gap isbotlanadi: "bu shoxning ixtiyoriy davomi yechim emas". Elementlar yetmaydi: davomda yetarli element bo'lmaydi. Yig'indi oshdi: musbat sonlar yig'indini kamaytirmaydi. Qolgan yig'indi yetmaydi: qolganlarning hammasini qo'shsak ham `target` dan kichik. Har gal isbot kirish xususiyatiga (musbatlik, saralanganlik) tayanadi: musbat bo'lmagan sonlar (manfiy yoki nol) bo'lsa, "oshib ketish" kesishi noto'g'ri bo'ladi, chunki keyingi manfiy son yig'indini qaytarishi mumkin.

### Takroriy elementlar

Kirishda takrorlar bo'lsa (`[1, 1, 1, 2, 3, 4]`), har xil indekslardan bir xil qiymat tanlash bir xil to'plamni beradi. Yechim: kirishni saralash va bir xil darajada bir xil qiymatni ikkinchi marta tanlamaslik:

```ts
for (let i = start; i < a.length; i++) {
  if (i > start && a[i] === a[i - 1]) continue; // shu darajada oldin tanlangan
  ...
}
```

Nega `i > start`, `i > 0` emas? `i > start` bo'lsa, `a[i - 1]` shu darajada allaqachon sinab ko'rilgan; uning shoxida `a[i]` ga teng ikkinchi nusxa chuqurroq darajada ishlatilishi mumkin edi, shuning uchun `a[i]` ni shu darajada qayta tanlash faqat takrorni beradi. `i == start` bo'lsa, oldingi nusxa (agar bor bo'lsa) yo'lning yuqoriroq darajasida tanlangan: hozir ikkinchisini tanlash `[1,1]` kabi to'plamni hosil qiladi va bu ruxsat etilishi kerak. Quiz'dagi `i > 0` varianti aynan shu sababli `[1,1]` ni yo'qotadi.

### Qo'lda bajarish: dublikatlar

`a = [1, 1, 2]` (saralangan), `target = 2`. `walk(start, remaining)`.

| Chaqiruv | Yo'l | Harakat |
|---|---|---|
| walk(0, 2) | [] | i = 0: 1 olinadi |
| walk(1, 1) | [1] | i = 1: 1 olinadi (i == start, ruxsat) |
| walk(2, 0) | [1,1] | remaining = 0: javob [1,1] |
| walk(1, 1) | [1] | i = 2: a[2] = 2 > 1, break |
| walk(0, 2) | [] | i = 1: a[1] == a[0] va i > start: o'tkaziladi |
| walk(0, 2) | [] | i = 2: 2 olinadi |
| walk(3, 0) | [2] | remaining = 0: javob [2] |

Natija `[[1,1],[2]]`. Ikkinchi `1` yuqori darajada o'tkazildi (i = 1 > start = 0), chunki birinchi `1` ning shoxi allaqachon ikkinchi `1` ni ham o'z ichiga oldi; chuqurroq darajada (start = 1) esa ruxsat etildi va `[1,1]` yo'qolmadi. Kodda hisoblagich bilan tekshiramiz:

```ts run
function uniqueSums(nums: number[], target: number, skipDuplicates: boolean): { result: number[][]; nodes: number } {
  const sorted = nums.slice().sort((a, b) => a - b);
  const result: number[][] = [];
  const path: number[] = [];
  let nodes = 0;

  function walk(start: number, remaining: number): void {
    nodes++;
    if (remaining === 0) {
      result.push(path.slice());
      return;
    }
    for (let i = start; i < sorted.length; i++) {
      if (sorted[i] > remaining) break;
      if (skipDuplicates && i > start && sorted[i] === sorted[i - 1]) continue;
      path.push(sorted[i]);
      walk(i + 1, remaining - sorted[i]);
      path.pop();
    }
  }

  walk(0, target);
  return { result, nodes };
}

const coupons = [4, 1, 3, 1, 2, 1];
const withSkip = uniqueSums(coupons, 5, true);
const noSkip = uniqueSums(coupons, 5, false);
console.log(JSON.stringify(withSkip.result), withSkip.nodes);
console.log(noSkip.result.length, noSkip.nodes);
console.log(JSON.stringify(uniqueSums([1, 1, 2], 2, true).result));
```

```text
[[1,1,1,2],[1,1,3],[1,4],[2,3]] 14
8 28
[[1,1],[2]]
```

O'tkazishsiz variantda 8 ta natija chiqadi (4 ta noyob javob, qolganlari takror) va tugunlar soni 14 dan 28 ga oshadi: dublikat o'tkazish ham to'g'rilik, ham tezlik uchun kerak. Takroriy 1 lar ko'p bo'lsa, farq keskin o'sadi.

### Murakkablik va kesishning chegarasi

Kombinatsiyalar uchun daraxtda C(n, k) ta barg bor; k = 10, n = 20 da bu 184 756 javob va 352 716 tugun (darsdagi o'lchov). Kesish tugunlar sonini barglarga yaqinlashtiradi (har ichki tugun kamida bitta javobga olib boradi), shuning uchun vaqt javob hajmiga mutanosib: O(k * C(n, k)).

Yig'indi masalalarida esa kesish eng yomon holatni o'zgartirmaydi. target = 250 misolida "oshib ketish" kesishi hech narsa kesmadi. Eng yomon holat hamon eksponensial: bunday masala (subset sum) NP-to'liq deb ma'lum, shuning uchun kesish tezlashtiradi, lekin kafolat bermaydi. Boshqa qidiruv usuli: meet in the middle (massivni ikkiga bo'lib, har yarmining subset yig'indilarini alohida hisoblash, so'ng saralash va ikki ko'rsatkich bilan birlashtirish; vaqt O(n * 2^(n/2))), ko'p hollarda to'liq qidiruvdan ancha yaxshi.

### Tartib kesishning samaradorligiga ta'sir qiladi

Kandidatlarni kamayish tartibida (katta birinchi) saralash yig'indi masalasida oshib ketishni tezroq topishga olib keladi va ko'pincha daraxtni qisqartiradi. Cheklovli masalalarda (36-dars) "eng cheklangan o'zgaruvchini birinchi tanlash" shu g'oyaning umumlashmasi.

### Cheksiz ishlatish varianti

Agar har bir qiymatni istalgancha marta ishlatish mumkin bo'lsa (kupon turlari), rekursiv chaqiruv `walk(i, ...)`: indeks o'zgarmaydi (shu elementni yana tanlash mumkin), lekin oldingiga qaytmaymiz. `walk(i + 1, ...)` bitta marta ishlatishni beradi, `walk(0, ...)` esa tartibni hisobga oladi va kombinatsiyalar emas, ketma-ketliklarni hosil qiladi.

## Misol: noyob kupon to'plamlari

Mashq: yig'indisi target bo'lgan noyob kombinatsiyalar. Starter saralash va `break` kesishiga ega, lekin dublikatlarni o'tkazib yubormaydi, shuning uchun takroriy natijalar chiqaradi.

### Mashq: yig'indisi target bo'lgan noyob kombinatsiyalar

```ts run
function uniqueSums(nums: number[], target: number): number[][] {
  const sorted = nums.slice().sort((a, b) => a - b);
  const result: number[][] = [];
  const path: number[] = [];

  function walk(start: number, remaining: number): void {
    if (remaining === 0) {
      result.push(path.slice());
      return;
    }
    for (let i = start; i < sorted.length; i++) {
      if (sorted[i] > remaining) break;
      path.push(sorted[i]);
      walk(i + 1, remaining - sorted[i]);
      path.pop();
    }
  }

  walk(0, target);
  return result;
}

console.log(JSON.stringify(uniqueSums([4, 1, 3, 1, 2, 1], 5)));
```

```ts test
check("bo'sh kirish", () => JSON.stringify(uniqueSums([], 5)) === "[]");
check("yagona mos element", () => JSON.stringify(uniqueSums([5], 5)) === "[[5]]");
check("mos kombinatsiya yo'q", () => JSON.stringify(uniqueSums([5], 3)) === "[]");
check("takroriy qiymatlar, noyob natija", () =>
  JSON.stringify(uniqueSums([4, 1, 3, 1, 2, 1], 5)) === "[[1,1,1,2],[1,1,3],[1,4],[2,3]]");
check("hamma element bir xil", () => JSON.stringify(uniqueSums([2, 2, 2, 2], 4)) === "[[2,2]]");
check("takrorsiz kirish: 1..10 uchun yig'indi 10", () => uniqueSums([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 10).length === 10);
check("40 ta bir xil element", () => {
  const ones: number[] = new Array(40).fill(1);
  return JSON.stringify(uniqueSums(ones, 3)) === "[[1,1,1]]";
});
check("60 ta katta element: darhol bo'sh", () => {
  const big: number[] = new Array(60).fill(1000);
  return JSON.stringify(uniqueSums(big, 500)) === "[]";
});
check("kirish o'zgarmaydi", () => {
  const input = [3, 1, 2, 1];
  uniqueSums(input, 4);
  return JSON.stringify(input) === "[3,1,2,1]";
});
```

Tahlil: saralangan massivda DFS; `i > start && sorted[i] === sorted[i - 1]` shu darajadagi takroriy tanlovni o'tkazadi, `sorted[i] > remaining` esa `break` bilan shoxni kesadi. Eng yomon holat eksponensial, lekin amaliy kirishlarda kesish daraxtni keskin kichraytiradi.

## Qachon qo'llamaslik kerak

- **Faqat sonini bilish kerak bo'lsa.** "Necha xil kombinatsiya bor?" degan savol uchun backtracking hamma variantni sanaydi. Kombinatorika formulalari (nCr, 84-dars) yoki DP (66-dars) bir zumda javob beradi.
- **Optimal qiymat kerak, to'plamning o'zi emas.** Yig'indi target ga teng subset borligi yoki eng yaxshi qiymat so'ralsa, DP (knapsack turi) psevdopolinomial vaqtda ishlaydi; backtracking eksponensial.
- **Kesish sharti ishonchsiz bo'lsa.** Manfiy sonlar yoki saralanmagan kirishda `break`/"oshib ketish" kesishlari noto'g'ri javob beradi. Avval kesishning xavfsizligini isbotlang.
- **n juda katta.** Kesish bilan ham eksponensial qidiruv n = 40-60 dan keyin qulaydi. Meet in the middle yoki boshqa model kerak.
- **Dublikatlar yo'q va kesish yo'q bo'lsa.** Bu holda 34-darsdagi oddiy shablon yetadi, qo'shimcha shartlar faqat murakkablik qo'shadi.

## Intervyuda

Tanib olish belgilari: "barcha noyob kombinatsiyalar", "yig'indisi target", "ketma-ketlik emas, to'plam", "takroriy elementlar bo'lishi mumkin". Birinchi savol: elementlar takrorlanadimi? har bir element bir marta yoki cheksizmi? tartib ahamiyatlimi?

Ko'p xatolar:

- Dublikat shartini `i > 0` bilan yozish; to'g'risi `i > start`.
- Kirishni saralamasdan dublikat o'tkazish yoki `break` ishlatish.
- Kombinatsiya (tartibsiz) uchun `start` o'rniga hamma indeksni ko'rib chiqib, permutatsiya hosil qilish.
- `walk(i + 1)` va `walk(i)` ni aralashtirish (elementni bir marta yoki ko'p marta ishlatish).
- Kesishni natijaga qo'llamay, faqat "tugunga kirish" paytida tekshirish va natijada ortiqcha tugunlar qoldirish.

Mashhur masalalar: "Combinations", "Combination Sum" va "Combination Sum II" (dublikatlar bilan), "Subsets II", "Letter Combinations of a Phone Number", "Generate Parentheses" (ochiq qavslar soni yopiq qavslar sonidan kam bo'lmasligi kesish sharti). Muhokamada kesish shartini ovoz chiqarib asoslash intervyuchiga qidiruvni tushunganingizni ko'rsatadi.

## Xulosa

- Kombinatsiyalar `start` indeksi bilan generatsiya qilinadi: elementlar faqat o'sish tartibida, shuning uchun har to'plam bir marta chiqadi. Uzunlik k ga yetganda to'xtaymiz.
- Pruning - shoxni kirmasdan tashlash. U xavfsiz bo'lishi shart: isbotlangan shart bilan hech qachon haqiqiy yechimni yo'qotmaydi.
- Asosiy kesishlar: qolgan elementlar yetmaydi (`i <= n - need + 1`), yig'indi oshib ketdi (musbat sonlar, saralangan kirishda `break`), qolgan yig'indi yetmaydi (suffix sum).
- Dublikatlar: kirishni saralash va `i > start && a[i] === a[i - 1]` bo'lsa o'tkazish; `i > 0` yozilsa `[1,1]` kabi to'plamlar yo'qoladi.
- Kesish tugunlarni keskin kamaytiradi (8,4 mln dan 111 minggacha), lekin eng yomon holat asimptotikasini o'zgartirmaydi; qaysi kesish samarali ekani kirish shakliga bog'liq.
- Faqat son yoki optimal qiymat kerak bo'lsa, formula yoki DP backtracking'dan tez; saralash tartibi va kesish shartlarining qo'llanilishi 36-darsdagi cheklovli masalalarga o'tadi.
