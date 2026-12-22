---
n: 20
slug: monotonic-queue
title: "Monotonic queue: sliding window maximum"
summary: "Oyna ichidagi maksimumni (yoki minimumni) har bir siljishda O(1) amortizatsiyalangan vaqtda topish: kamayuvchi indekslar deque'si (monotonic queue), invariant va to'g'rilik asosi, oynadan chiqib ketgan elementni olib tashlash, ikki deque bilan max - min <= limit shartli eng uzun qism massiv. Heap bilan taqqoslash va min queue g'oyasi."
duration: 60
sources:
  - id: cp-algo
    note: "Minimum stack / Minimum queue maqolasi: navbatda minimumni O(1) da topish, 'kesish' usuli (oxiridan katta elementlarni olib tashlash) va uni belgilangan uzunlikdagi barcha qism massivlarda minimumni O(n) da topishga qo'llash"
  - id: cph
    note: "Sliding window minimum bo'limi (Sliding window algorithms): oynadagi minimumni deque yordamida qo'llab turish g'oyasi, oyna siljiganda yangi element qo'shish va eski elementni chiqarish"
  - id: tih
    note: "Array cheatsheet: sliding window texnikasi va Sliding Window Maximum masalasi tavsiya etilgan savollar ro'yxatida; Queue cheatsheet: navbat amallarining narxi"
quiz:
  - q: "Yangi x elementi deque'ga qo'shilishidan oldin oxiridagi (qiymati x dan kichik yoki teng) elementlar nega o'chirilishi mumkin?"
    options:
      - "Ular deque'da joy egallaydi, k esa deque sig'imini qat'iy cheklab qo'yadi"
      - "Ular x dan eski va katta emas: hech bir oynada maksimum bo'lmaydi"
      - "Ular x bilan birga saralanmagan, deque esa binary search talab qiladi"
      - "O'chirish shart emas: bu faqat xotirani tejaydi, front esa o'zgarmaydi"
    answer: 1
    explain: "Eskiroq element oynadan oldinroq chiqadi. Agar u x dan oshmasa, u mavjud bo'lgan har bir keyingi oynada x ham mavjud va x kamida shunchalik katta. Shuning uchun u maksimum bo'lolmaydi va uni saqlashdan foyda yo'q. O'chirmasak deque kamayuvchi tartibda bo'lmaydi va front maksimum emas, to'g'rilik buziladi."
  - q: "Deque'da nega qiymatlarni emas, indekslarni saqlaymiz?"
    options:
      - "Indeks son bo'lgani uchun kamroq xotira oladi, boshqa farqi yo'q"
      - "Takror qiymatlar deque'ga ikki marta tushib qolmasligi uchun"
      - "Deque faqat butun sonlarni saqlaydi, qiymatlar esa har xil bo'ladi"
      - "Front oynadan chiqqanini bilish uchun uning o'rni kerak bo'ladi"
    answer: 3
    explain: "Oyna [i - k + 1, i] ko'rinishida indekslar bilan beriladi. Front'ning indeksi i - k + 1 dan kichik bo'lsa, u oynadan chiqqan. Faqat qiymat saqlasak, uning massivdagi o'rnini bilmaymiz. Qiymatning o'zi esa nums[idx] bilan olinadi."
  - q: "Qaysi kirishda deque bir vaqtda eng ko'p (k ta) element saqlaydi?"
    options:
      - "Qat'iy kamayuvchi massivda: hech bir element boshqasini siqib chiqarmaydi"
      - "Qat'iy o'suvchi massivda: har bir yangi element oldingilarni siqib chiqaradi"
      - "Hamma elementlari teng massivda: teng elementlar bir-birini siqib chiqaradi"
      - "Hech qaysi kirishda: deque doim bir nechta element saqlaydi"
    answer: 0
    explain: "Kamayuvchi massivda yangi element oxirgidan kichik, shuning uchun hech narsa o'chirilmaydi va deque oyna bilan birga k ta element saqlaydi (front faqat oynadan chiqib ketganda olinadi). O'suvchi massivda har bir yangi element oldingisini siqib chiqaradi va deque bitta element saqlaydi. Eng yomon holatda ham umumiy ish O(n)."
  - q: "Oyna [i - k + 1, i] bo'lsa, front indeksi idx qachon oynadan chiqib ketgan hisoblanadi?"
    options:
      - "idx > i - k bo'lganda, ya'ni chap chegaradan o'ngda"
      - "idx === i bo'lganda, ya'ni front joriy elementda"
      - "idx <= i - k bo'lganda, ya'ni idx < i - k + 1"
      - "idx < i - k bo'lganda, ya'ni idx <= i - k - 1"
    answer: 2
    explain: "Oynaning chap chegarasi i - k + 1. Undan kichik indekslar tashqarida: idx <= i - k. 'idx < i - k' bir birlikka noto'g'ri (off-by-one): idx = i - k oynaga kirmaydi, lekin deque'da qolib ketadi va eski maksimum qaytariladi."
  - q: "Sliding window maximum uchun heap (priority queue) va 'lazy deletion' ishlatilsa, umumiy murakkablik qanday va deque bilan solishtirganda?"
    options:
      - "O(n): lazy deletion tufayli heap amallari amortizatsiyada O(1)"
      - "O(n log n): heap amallari log n, deque esa jami O(n) da bajaradi"
      - "O(n * k): har oyna siljiganda heap k ta elementdan qayta quriladi"
      - "O(n log n): deque ham xuddi shunday, chunki u ichida heap tutadi"
    answer: 1
    explain: "Heap'ga n ta element kiritiladi, har bir kiritish va olish O(log n), eskirgan (oynadan chiqqan) tepani kerak bo'lganda tashlab yuboramiz. Jami O(n log n). Deque monoton tuzilmaga tayanadi va har bir indeksni bir marta kiritib bir marta chiqaradi: O(n) (47-dars)."
  - q: "Deque'dan oxirgi elementlarni o'chirishda shart nums[back] < x o'rniga nums[back] <= x yozilsa (yoki teskarisi), natijaga ta'sir qiladimi?"
    options:
      - "Ha: < bilan teng qiymatlar qolib, noto'g'ri maksimum qaytadi"
      - "Ha: <= bilan bitta element qayta-qayta o'chirilib, sikl qotadi"
      - "Ha: <= bilan kerakli indeks yo'qolib, oyna chegarasi surilib ketadi"
      - "Yo'q: maksimumlar bir xil, <= bilan esa deque qisqaroq bo'ladi"
    answer: 3
    explain: "Teng qiymatli ikki element uchun maksimum qiymati bir xil. <= bilan eskisi o'chiriladi (yangisi keyinroq chiqadi, shuning uchun u foydaliroq), < bilan ikkalasi qoladi (deque kamaymaydigan emas, o'smaydigan tartibda). Ikkala holatda ham front maksimum qiymatga ega. <= deque'ni qisqaroq qiladi, shuning uchun odatda afzal."
task:
  title: "max - min <= limit shartli eng uzun qism massiv"
  prompt: |
    Butun sonlar massivi `nums` va `limit >= 0` berilgan. Uzluksiz qism massiv ichidagi eng katta va eng kichik element farqi `limit` dan oshmasa, u yaroqli. Eng uzun yaroqli qism massivning uzunligini qaytaring.

    `longestWithinLimit(nums: number[], limit: number): number` funksiyasini yozing. O(n) vaqtda ishlashi kerak.

    Cheklovlar: 0 <= nums.length <= 100000, |nums[i]| <= 10^9, 0 <= limit <= 2 * 10^9. Bo'sh massivda javob 0.

    Misollar:
    - `longestWithinLimit([8, 2, 4, 7], 4)` -> `2` ([2, 4] yoki [4, 7])
    - `longestWithinLimit([5, 5, 5], 0)` -> `3`
    - `longestWithinLimit([1, 9, 2, 8, 3], 1)` -> `1`
  lang: ts
  starter: |
    function longestWithinLimit(nums: number[], limit: number): number {
      // Hozir faqat bitta element bo'lishi mumkin deb qaytaradi
      return nums.length === 0 ? 0 : 1;
    }

    console.log(longestWithinLimit([8, 2, 4, 7], 4));
  solution: |
    function longestWithinLimit(nums: number[], limit: number): number {
      const maxQ: number[] = []; // indekslar, qiymatlar kamayuvchi
      let maxHead = 0;
      const minQ: number[] = []; // indekslar, qiymatlar o'suvchi
      let minHead = 0;
      let left = 0;
      let best = 0;
      for (let right = 0; right < nums.length; right++) {
        const x = nums[right];
        while (maxQ.length > maxHead && nums[maxQ[maxQ.length - 1]] <= x) maxQ.pop();
        maxQ.push(right);
        while (minQ.length > minHead && nums[minQ[minQ.length - 1]] >= x) minQ.pop();
        minQ.push(right);
        while (nums[maxQ[maxHead]] - nums[minQ[minHead]] > limit) {
          left++;
          if (maxQ[maxHead] < left) maxHead++;
          if (minQ[minHead] < left) minHead++;
        }
        best = Math.max(best, right - left + 1);
      }
      return best;
    }

    console.log(longestWithinLimit([8, 2, 4, 7], 4));
  solutionNotes: |
    - Sliding window (11-dars) va ikkita monotonic deque: biri oynadagi maksimumni (kamayuvchi), ikkinchisi minimumni (o'suvchi) front'da saqlaydi.
    - Har bir `right` uchun yangi elementni ikkala deque'ga kiritamiz. Farq `limit` dan oshsa, `left` ni oldinga suramiz va front indeksi oynadan chiqqan deque'larni qisqartiramiz. Farq yana yaroqli bo'lguncha davom etamiz.
    - Oyna hech qachon bo'sh bo'lmaydi: faqat `right` elementining o'zi bo'lsa max - min = 0 <= limit, shuning uchun ichki sikl to'xtaydi.
    - Murakkablik: `left` va `right` n dan oshmaydi, har bir indeks har bir deque'ga bir marta kiradi va bir marta chiqadi: vaqt O(n), xotira O(n) (deque massivlari head indeksi bilan).
    - Nozik joy: `limit` farqni qat'iy taqqoslaydi (`>`), teng farq yaroqli.
  checklist:
    - "Bo'sh massivda 0 qaytadi"
    - "limit = 0 da teng elementlardan iborat eng uzun qism topiladi"
    - "Maksimum va minimum oynadan chiqib ketganda to'g'ri yangilanadi"
    - "Tasodifiy kirishlarda qo'pol kuch bilan bir xil natija"
    - "n = 100000 da tez ishlaydi (O(n))"
---

## Muammo

Server yuklamasi har daqiqada o'lchanadi: n = 100 000 ta qiymat. Dispetcherga har bir 60 daqiqalik oynadagi eng yuqori yuklama kerak. Oynalar ketma-ket siljiydi: har bir yangi daqiqada eskisi chiqadi va yangisi kiradi. Sodda yechim: har oyna uchun uning k = 60 ta elementini aylanib maksimumni topish. Jami (n - k + 1) * (k - 1) taqqoslash: n = 100 000 va k = 1000 uchun 99 001 * 999 = 98 901 999 taqqoslash. k = n/2 bo'lsa kvadratik hajm.

Sliding window (11-dars) bizga oyna yig'indisini O(1) da yangilashni o'rgatdi: yangi element qo'shiladi, eski ayriladi. Maksimum bilan bunday qilib bo'lmaydi: eski element maksimum bo'lgan bo'lsa, uni olib tashlagach yangi maksimumni bilmaymiz. Bu darsda oynadagi maksimumni har bir siljishda amortizatsiyalangan O(1) da topadigan tuzilmani (monotonic queue) o'rganamiz.

Avval ikkala usulning narxini ko'raylik: taqqoslashlar soni sanagich bilan, o'sish ko'rsatkichi esa n va k ni birga oshirib.

```ts run
function naiveSlidingMax(nums: number[], k: number): { result: number[]; compares: number } {
  const result: number[] = [];
  let compares = 0;
  for (let start = 0; start + k <= nums.length; start++) {
    let best = nums[start];
    for (let j = start + 1; j < start + k; j++) {
      compares++;
      if (nums[j] > best) best = nums[j];
    }
    result.push(best);
  }
  return { result, compares };
}

function dequeSlidingMax(nums: number[], k: number): { result: number[]; compares: number } {
  const result: number[] = [];
  const dq: number[] = [];
  let head = 0;
  let compares = 0;
  for (let i = 0; i < nums.length; i++) {
    while (dq.length > head) {
      compares++;
      if (nums[dq[dq.length - 1]] > nums[i]) break;
      dq.pop();
    }
    dq.push(i);
    if (dq[head] <= i - k) head++;
    if (i >= k - 1) result.push(nums[dq[head]]);
  }
  return { result, compares };
}

let seed = 2024;
const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648);
for (const [n, k] of [[1000, 100], [2000, 200], [4000, 400]]) {
  const nums = Array.from({ length: n }, () => next() % 1000);
  const a = naiveSlidingMax(nums, k);
  const b = dequeSlidingMax(nums, k);
  console.log(`n=${n} k=${k} naive=${a.compares} deque=${b.compares} same=${JSON.stringify(a.result) === JSON.stringify(b.result)}`);
}
```

```text
n=1000 k=100 naive=89199 deque=1970 same=true
n=2000 k=200 naive=358399 deque=3962 same=true
n=4000 k=400 naive=1436799 deque=7958 same=true
```

Sodda usul taqqoslashlari n va k ikkalasi o'sgani sayin kvadratik tezlikda ko'payadi (n va k ikki baravar oshsa, deyarli to'rt baravar: 89 199, 358 399, 1 436 799), deque usuli esa n dan oshmaydi. Natijalar bir xil. Deque qanday ishlaydi?

## Asosiy g'oya

### Kuzatish: kim maksimum bo'la olmaydi

Oyna [i - k + 1, i], yangi element nums[i] = x kirdi. Oynada x dan eskiroq y element bor va y <= x. Kelajakda oynalar o'ngga siljiydi. y x dan oldinroq oynadan chiqadi. y mavjud bo'lgan har bir oynada x ham bor, va x kamida y qadar katta. Demak y hech qachon maksimum bo'lolmaydi. Uni saqlash befoyda.

Shu qoidani ketma-ket qo'llab, oynada faqat "maksimum bo'lish imkoniyati bor" elementlar qoladi: ular chapdan o'ngga (eskidan yangiga) qat'iy kamayadi. Chunki o'ngroq element chapdagidan katta yoki teng bo'lsa, chapdagi allaqachon o'chirilgan. Bu ro'yxat bo'yicha:

- Eng chapdagi (eng eski) element eng katta: oynaning maksimumi shu.
- Oyna siljiganda eng eski element chiqib ketishi mumkin: uni chapdan olib tashlaymiz.
- Yangi element oxirgidan katta bo'lsa, oxirgilarni o'chiramiz va yangisini oxiriga qo'shamiz.

Ikkala uchdan o'chirish va oxiriga qo'shish kerak: bu deque (19-dars). Shu tuzilma **monotonic queue** deyiladi: tarkibi monoton (bu yerda kamayuvchi) saqlanadigan deque.

### Algoritm

Deque indekslarni saqlaydi (qiymat emas), qiymatlari nums[idx] orqali olinadi. Har bir i uchun:

1. **Oxiridan tozalash.** Deque oxiridagi indeksning qiymati nums[i] dan kichik yoki teng bo'lsa, uni olib tashlaymiz. Shartni qanoatlantirmaguncha takrorlaymiz.
2. **Qo'shish.** i ni deque oxiriga qo'shamiz.
3. **Chap tomondan eskirgan elementni olib tashlash.** Deque boshidagi indeks <= i - k bo'lsa (oynadan chiqqan), uni olib tashlaymiz.
4. **Javob.** i >= k - 1 bo'lsa (birinchi to'liq oyna shakllangan), nums[deque boshi] javobga qo'shiladi.

**Invariant:** i-qadam oxirida deque oynadagi elementlarning qism ketma-ketligini saqlaydi: indekslar o'sish tartibida, qiymatlar qat'iy kamayuvchi; oynadagi har bir element yo deque'da, yo undan keyin turgan va unga teng yoki katta bo'lgan deque elementi bor. Shuning uchun oyna maksimumi deque'ning birinchi elementi.

### Qo'lda bajarish

nums = [4, 2, 12, 3, 8, 1, 7, 6], k = 3. Deque'da indekslar (qavsda qiymatlar):

| i | x | Oxiridan o'chirildi | Deque (indeks:qiymat) | Boshdan chiqdi | Javob |
| --- | --- | --- | --- | --- | --- |
| 0 | 4 | - | 0:4 | - | - |
| 1 | 2 | - | 0:4, 1:2 | - | - |
| 2 | 12 | 1, 0 | 2:12 | - | 12 |
| 3 | 3 | - | 2:12, 3:3 | - | 12 |
| 4 | 8 | 3 | 2:12, 4:8 | - | 12 |
| 5 | 1 | - | 2:12, 4:8, 5:1 | 2 (2 <= 5 - 3) | 8 |
| 6 | 7 | 5 | 4:8, 6:7 | - | 8 |
| 7 | 6 | - | 4:8, 6:7, 7:6 | 4 (4 <= 7 - 3) | 7 |

Natija [12, 12, 12, 8, 8, 7]. Tekshiramiz: [4, 2, 12] -> 12, [2, 12, 3] -> 12, [12, 3, 8] -> 12, [3, 8, 1] -> 8, [8, 1, 7] -> 8, [1, 7, 6] -> 7. Mos.

### Nega O(n)?

`for` ichida `while` bor, lekin 18-darsdagi monotonic stack kabi har bir indeks deque'ga aynan bir marta kiradi va ko'pi bilan bir marta chiqadi (oxiridan yoki boshidan). Jami o'chirishlar n dan oshmaydi, shuning uchun umumiy vaqt O(n), k ga bog'liq emas. Qo'shimcha xotira: deque oynadan ko'p element saqlamaydi, O(k) (head indeksli massivda esa chiqarib bo'lingan indekslar ham turadi, ularni tozalash mumkin).

## Chuqurroq: to'g'rilik, variantlar va taqqoslash

### To'g'rilik

Invariantni induksiya bilan ko'rsatamiz (7-dars). Boshlanishida deque bo'sh, invariant to'g'ri. Qadamda: (1) oxiridan o'chirilgan element y <= x ni x o'zi "ushlab turadi", demak "har bir oyna elementi yo deque'da yo uni ushlovchi bor" xossasi saqlanadi. (2) i qo'shilgach qiymatlar yana qat'iy kamayuvchi: oxirgi qolgan element x dan qat'iy katta. (3) Front indeksi eskirgan bo'lsa olib tashlanadi; qolgan elementlar tartibi saqlanadi. Natijada oynadagi maksimum element yo deque'da (u o'chirilmagan) bo'ladi. Qiymatlar kamayuvchi bo'lgani uchun u front'da turadi.

### Minimum va umumiy shakl

Minimum uchun taqqoslash teskari: oxiridan nums[back] >= x bo'lganlarni o'chiramiz, deque o'suvchi bo'ladi. cp-algorithms maqolasi bu g'oyani "minimum queue" deb tushuntiradi va aynan shu usulni belgilangan uzunlikdagi barcha qism massivlarda minimumni O(n) da topishga qo'llaydi. Maqola uchta usul beradi. Birinchi usul o'chiriladigan element qiymatini bilib turishni talab qiladi, ikkinchisi (biz ishlatgan usul) indekslarni saqlab bu talabdan qutuladi, uchinchisi esa ikki stack va har bir elementda "shu joygacha minimum" (18-darsdagi min stack g'oyasi) bilan ishlaydi.

### Ikki deque: max - min shartli oyna

Mashqdagi masalada oyna uzunligi o'zgaruvchan: `left` va `right` ikkita pointer (10-11-darslar). Oyna yaroqli bo'lishi uchun max - min <= limit. Maksimum va minimumni bir vaqtda berish uchun ikkita deque ishlatamiz: biri kamayuvchi (maksimum front'da), biri o'suvchi (minimum front'da). Farq limit'dan oshganda `left` ni siljitamiz va front'i `left` dan chapda qolgan deque'dan ularni olib tashlaymiz. `left` va `right` ikkalasi ham faqat oldinga yuradi: jami O(n).

### Boshqa yondashuvlar

- **Heap** (47-dars): har bir element heap'ga qo'shiladi, maksimum tepada. Oynadan chiqqan tepa kerak bo'lganda tashlab yuboriladi ("lazy deletion"). O(n log n), amalda tushunish va yozish oson.
- **Qo'pol kuch:** O(nk), yuqorida ko'rdik.
- **Sparse table va segment tree** (segment tree 50-darsda): oralig'idagi maksimumni ixtiyoriy so'rov uchun beradi, lekin sliding window uchun ortiqcha: O(n log n) tayyorlash yoki so'rovda O(log n).
- **DP optimallashtirish:** `dp[i]` oxirgi k ta qiymatning maksimumiga bog'liq bo'lsa (masalan, k qadamgacha sakrash), monotonic queue qadamni O(k) dan O(1) ga tushiradi. DP darslarida qaytamiz.

### Chekka holatlar

- k = 1: har bir element o'zi oyna, javob massivning o'zi.
- k = n: bitta oyna, javob umumiy maksimum.
- k > n yoki k <= 0: shartga qarab bo'sh javob yoki xato; funksiya boshida tekshiring.
- Natija uzunligi n - k + 1.
- Teng qiymatlar: `<=` bilan o'chirsak deque qat'iy kamayuvchi va qisqaroq; `<` bilan teng qiymatlar qoladi, natija bir xil.
- Oyna chegarasi: front eskirgan sharti `idx <= i - k`. `idx < i - k` bir birlikka noto'g'ri.

## Misol: sliding maximum va minimum

Quyidagi funksiya umumiy shaklda yozilgan: `isDominated(backValue, x)` oxiridagi element o'chirilishini hal qiladi. Maksimum uchun `back <= x`, minimum uchun `back >= x`.

```ts run
function slidingExtreme(nums: number[], k: number, isDominated: (back: number, x: number) => boolean): number[] {
  const result: number[] = [];
  if (k <= 0) return result;
  const dq: number[] = [];
  let head = 0;
  for (let i = 0; i < nums.length; i++) {
    while (dq.length > head && isDominated(nums[dq[dq.length - 1]], nums[i])) dq.pop();
    dq.push(i);
    if (dq[head] <= i - k) head++;
    if (i >= k - 1) result.push(nums[dq[head]]);
  }
  return result;
}

const slidingMax = (nums: number[], k: number) => slidingExtreme(nums, k, (back, x) => back <= x);
const slidingMin = (nums: number[], k: number) => slidingExtreme(nums, k, (back, x) => back >= x);

const load = [4, 2, 12, 3, 8, 1, 7, 6];
console.log(JSON.stringify(slidingMax(load, 3)));
console.log(JSON.stringify(slidingMin(load, 3)));
console.log(JSON.stringify(slidingMax(load, 1)), JSON.stringify(slidingMax(load, 8)));
console.log(JSON.stringify(slidingMax([5, 5, 5, 5], 2)), JSON.stringify(slidingMax([], 3)), JSON.stringify(slidingMax([1, 2], 5)));
console.log(JSON.stringify(slidingMax([9, 8, 7, 6, 5], 3)), JSON.stringify(slidingMax([1, 2, 3, 4, 5], 3)));
```

```text
[12,12,12,8,8,7]
[2,2,3,1,1,1]
[4,2,12,3,8,1,7,6] [12]
[5,5,5] [] []
[9,8,7] [3,4,5]
```

Izoh. Birinchi qator trace jadvalidagi javob. Ikkinchi qator minimum: [4, 2, 12] -> 2, [2, 12, 3] -> 2, [12, 3, 8] -> 3, [3, 8, 1] -> 1, [8, 1, 7] -> 1, [1, 7, 6] -> 1. k = 1 massivning o'zini, k = n bitta umumiy maksimumni beradi. Teng elementlarda natija [5, 5, 5], bo'sh massivda va k > n da esa bo'sh natija qaytadi. Kamayuvchi massivda deque oyna bilan birga k ta element saqlaydi (hech narsa o'chirilmaydi), o'suvchida esa bitta.

### Mashq: max - min <= limit shartli eng uzun qism massiv

Sliding window va ikkita monotonic deque'ni birlashtiring. Starter har doim 1 qaytaradi.

```ts run
function longestWithinLimit(nums: number[], limit: number): number {
  // Hozir faqat bitta element bo'lishi mumkin deb qaytaradi
  return nums.length === 0 ? 0 : 1;
}

console.log(longestWithinLimit([8, 2, 4, 7], 4));
```

```ts test
function brute(nums: number[], limit: number): number {
  let best = 0;
  for (let i = 0; i < nums.length; i++) {
    let lo = nums[i];
    let hi = nums[i];
    for (let j = i; j < nums.length; j++) {
      lo = Math.min(lo, nums[j]);
      hi = Math.max(hi, nums[j]);
      if (hi - lo > limit) break;
      best = Math.max(best, j - i + 1);
    }
  }
  return best;
}
check("bo'sh massiv", () => longestWithinLimit([], 3) === 0);
check("misol: [8, 2, 4, 7], limit = 4", () => longestWithinLimit([8, 2, 4, 7], 4) === 2);
check("limit = 0, teng elementlar: [5, 5, 5]", () => longestWithinLimit([5, 5, 5], 0) === 3);
check("limit = 1: [1, 9, 2, 8, 3]", () => longestWithinLimit([1, 9, 2, 8, 3], 1) === 1);
check("butun massiv yaroqli", () => longestWithinLimit([3, 1, 2, 3, 2], 2) === 5);
check("manfiy sonlar", () => longestWithinLimit([-5, -3, -4, 10, -2], 2) === 3);
check("tasodifiy kirishlar qo'pol kuch bilan bir xil", () => {
  let seed = 99;
  const next = () => (seed = (seed * 48271) % 2147483647);
  for (let t = 0; t < 400; t++) {
    const nums = Array.from({ length: next() % 14 }, () => (next() % 11) - 5);
    const limit = next() % 8;
    if (longestWithinLimit(nums, limit) !== brute(nums, limit)) return false;
  }
  return true;
});
check("n = 100000, o'suvchi massiv, limit = 10", () => {
  const nums = Array.from({ length: 100000 }, (_, i) => i);
  return longestWithinLimit(nums, 10) === 11;
});
check("n = 100000, hamma teng", () => longestWithinLimit(new Array(100000).fill(7), 0) === 100000);
```

Tahlil: har bir `right` uchun yangi element ikkala deque'ga kiradi. Farq limit'dan oshsa `left` ni suramiz va front'i `left` dan chapda qolgan deque'dan olib tashlaymiz. Oyna doim kamida bitta element (right) saqlaydi, chunki bitta element uchun max - min = 0. Har bir indeks har bir deque'ga bir marta kiradi, bir marta chiqadi.

## Qachon qo'llamaslik kerak

- **Oyna yig'indisi yoki o'rtacha kerak bo'lsa.** Ular qo'shish va ayirish bilan O(1) da yangilanadi (11-dars): deque ortiqcha.
- **Median yoki k-chi element kerak bo'lsa.** Monotonic queue faqat ekstremumni (eng katta yoki eng kichik) beradi. Median uchun ikki heap yoki saralangan tuzilma (48-dars).
- **Oyna oldindan siljimasa.** Ixtiyoriy oraliqlar bo'yicha ko'p so'rovlar uchun sparse table yoki segment tree (50-dars) tabiiyroq.
- **Elementlar o'zgarsa.** Massivdagi qiymat yangilansa, deque eskirgan bo'ladi: segment tree kerak.
- **Kichik k.** k 3-5 bo'lsa, qo'pol kuch ham tez va sodda: murakkab kod asossiz.
- **Elementlar o'chirilishi FIFO bo'lmasa.** Deque g'oyasi eng eski elementning birinchi chiqishiga tayanadi. Ixtiyoriy elementni o'chirish kerak bo'lsa boshqa tuzilma (balanslangan daraxt, heap + lazy deletion).

## Intervyuda

Belgilar: "oyna", "so'nggi k ta", "har bir oynadagi maksimum/minimum", "uzunligi k bo'lgan barcha qism massivlar", "max - min <= x shartli eng uzun qism massiv". Sliding window yordamida yechiladigan masala shartida ekstremum bo'lsa, odatda monotonic deque kerak.

Ko'p uchraydigan masalalar: "Sliding Window Maximum", "Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit" (mashqdagi masala), "Shortest Subarray with Sum at Least K" (prefix yig'indilar va deque), "Jump Game VI" (DP va monotonic queue), "Constrained Subsequence Sum" (DP va monotonic queue).

Xatolar: qiymat saqlab indeks saqlamaslik; eskirish sharti off-by-one (`idx <= i - k`); birinchi k - 1 qadamda javob yozish; `shift()` bilan deque boshini olish (19-dars: yashirin siljitish); bo'sh deque'dan front o'qish. Intervyuda avval O(nk) qo'pol kuchni ayting, keyin heap (O(n log n)), keyin deque (O(n)) ga o'ting va nega har bir indeks bir marta kirib bir marta chiqishini tushuntiring.

## Xulosa

- Oyna ekstremumi uchun oynada "ekstremum bo'lish imkoniyati bor" elementlarnigina saqlaymiz: yangi element undan eski va unga yetmaydigan elementlarni o'chiradi.
- Deque indekslarni saqlaydi, qiymatlari qat'iy kamayuvchi (maksimum uchun); front doim oynaning maksimumi.
- Har qadamda: oxiridan tozalash, qo'shish, front eskirgan bo'lsa chiqarish (`idx <= i - k`), javobni yozish.
- Har bir indeks bir marta kiradi va ko'pi bilan bir marta chiqadi: O(n) vaqt, k dan mustaqil; qo'pol kuch O(nk), heap O(n log n).
- Minimum uchun taqqoslash teskari. max va min bir vaqtda kerak bo'lsa ikki deque ishlating (o'zgaruvchan oyna bilan: max - min <= limit).
- Deque ekstremumdan boshqasini (yig'indi, median) bermaydi va ma'lumot o'zgarsa yaroqsiz bo'ladi.
