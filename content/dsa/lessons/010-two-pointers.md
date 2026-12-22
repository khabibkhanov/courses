---
n: 10
slug: two-pointers
title: "Two pointers"
summary: "Ikki ko'rsatkich texnikasi: saralangan massivda juft topish (qarama-qarshi uchlardan), joyida takrorlarni olib tashlash (o'qish va yozish ko'rsatkichi), ikki saralangan massivni birlashtirish va three sum. Nega bir ko'rsatkichni surib qo'yish xavfsiz ekanini invariant bilan isbotlash, takrorlanuvchi qiymatlarni to'g'ri sanash."
duration: 50
sources:
  - id: cph
    note: "Two pointers method bo'limi: ikki ko'rsatkich bilan juft yig'indisini topish va subarray yig'indisi masalalari; ko'rsatkichlar jami O(n) qadam qiladi"
  - id: tih
    note: "Array cheatsheet, Techniques bo'limi: two pointers sliding window'ning umumiyroq varianti, ikki massiv uchun har biriga bitta indeks; merge sorted array misoli"
  - id: skiena
    note: "Ikki saralangan ro'yxatni birlashtirish (merge) va saralashdan keyin juft qidirish g'oyasi: saralash masalani soddalashtirishi mumkin; bobni emas, umumiy g'oyani oling"
quiz:
  - q: "Saralangan a massivda left va right ko'rsatkichlari bor, a[left] + a[right] < target. Nega left ni oshirish xavfsiz (a[left] bilan hech qaysi juft to'g'ri javob bo'la olmaydi)?"
    options:
      - "Chunki a[left] butun massivning eng kichik elementi bo'lib qolaveradi"
      - "Chunki left oshirilsa, yig'indi aynan target ga teng bo'lishi kafolatlanadi"
      - "Chunki right ni kamaytirish ham yig'indini xuddi shu tarzda oshirgan bo'lar edi"
      - "Chunki a[left] ning [left+1..right] dagi har bir jufti target dan kichik"
    answer: 3
    explain: "Massiv saralangan, shuning uchun left+1..right oralig'idagi har bir x uchun x <= a[right], demak a[left] + x <= a[left] + a[right] < target. a[left] ga mos juft qolmadi va uni olib tashlash mumkin. Chap tomonda a[left] eng kichik bo'lishi shart emas (undan chapdagilar avval olib tashlangan)."
  - q: "Quyidagi kirishlardan qaysi birida saralangan massiv uchun yozilgan two pointers juft qidirish algoritmi noto'g'ri javob berishi mumkin?"
    options:
      - "Saralanmagan massiv: [3, 1, 5, 2], target = 6"
      - "Manfiy sonli massiv: [-3, 0, 2, 5, 8, 9], target = 2"
      - "Bitta elementli massiv: [6], target = 6, juft yo'q"
      - "Bo'sh massiv: [], target = 6, juft ham yo'q"
    answer: 0
    explain: "Algoritm monotonlikka tayanadi: left ni oshirsak yig'indi kamaymaydi, right ni kamaytirsak oshmaydi. Saralanmagan massivda bu yo'q, shuning uchun chetlashtirish xavfsiz emas: [3, 1, 5, 2] da 3 + 2 = 5 < 6, left oshadi va 1 + 5 juftligi o'tkazib yuboriladi. Manfiy sonlar muammo emas (saralangan bo'lsa), bo'sh va bitta elementli massivda sikl left < right shartida umuman ishlamaydi."
  - q: "Juft qidirishda n elementli saralangan massiv uchun while (left < right) siklining eng ko'p iteratsiyalari soni?"
    options:
      - "n^2 / 2: har bir left uchun right butun massivni o'tadi"
      - "n log n: ko'rsatkichlar har qadamda qolgan yarmini tashlaydi"
      - "n - 1: har qadamda right - left aniq 1 ga kamayadi"
      - "log n: saralangan massivda juft binary search kabi topiladi"
    answer: 2
    explain: "Boshida right - left = n - 1 va har iteratsiyada bu ayirma aniq 1 ga kamayadi. Sikl right - left = 0 bo'lganda to'xtaydi, demak ko'pi bilan n - 1 qadam. Darsdagi hisobda n = 4000 uchun 3999 qadam, brute force esa 7 998 000."
  - q: "Joyida takrorlarni olib tashlashda (saralangan massiv) write = 1 dan boshlanadi va read = 1, 2, ... yuradi; qachon a[write] = a[read] yoziladi va write oshadi?"
    options:
      - "Har qadamda: read qanday qiymatda tursa ham, u natijaga yoziladi"
      - "a[read] !== a[write - 1] bo'lganda, ya'ni yangi qiymat topilganda"
      - "a[read] === a[write - 1] bo'lganda, ya'ni takror qiymat uchraganda"
      - "read juft indeksda bo'lganda, chunki takrorlar juft-juft keladi"
    answer: 1
    explain: "write - 1 - natijaga yozilgan oxirgi (eng katta) noyob qiymat. Saralangan massivda takrorlar yonma-yon, shuning uchun a[read] shu qiymatdan farq qilsa yangi noyob qiymat boshlanadi. Teng bo'lsa o'tkazib yuboriladi. Birinchi element hamma vaqt noyob, shuning uchun write = 1 dan boshlanadi."
  - q: "Saralangan [2, 2, 2, 2] da yig'indisi 4 bo'lgan (i < j) indeks juftlarini sanash kerak. Qaysi javob to'g'ri?"
    options:
      - "1: birinchi juft topilgach, qolganlari bir xil bo'lgani uchun to'xtaymiz"
      - "6: m ta teng elementdan m(m - 1)/2 ta turli indeks jufti chiqadi"
      - "4: ko'rsatkichlar qadamlab yuradi va har element bitta juft hosil qiladi"
      - "16: m ta teng elementda har element har biri bilan, ya'ni m^2 juft"
    answer: 1
    explain: "Indekslar bo'yicha juftlar sonini so'rayapmiz: 4 elementdan 2 tasini tanlash C(4, 2) = 6. Tengliklar bo'lganda ko'rsatkichlarni bittadan surib sanash xato (faqat bitta juft topiladi). Ikkala uch bir xil qiymatda turganda butun [left..right] oralig'i m = right - left + 1 element bo'lib, m(m - 1)/2 juft beradi."
  - q: "Ikki saralangan massiv (uzunliklari n va m) ni ikki ko'rsatkich bilan birlashtirish murakkabligi qanday?"
    options:
      - "O((n + m) log(n + m)): birlashgan natijani qayta saralash shart"
      - "O(n * m): har element ikkinchi massivning hammasi bilan solishtiriladi"
      - "O(n + m): har qadamda bitta ko'rsatkich oldinga siljiydi"
      - "O(min(n, m)): kalta massiv tugagach, algoritm ishi tugaydi"
    answer: 2
    explain: "Har taqqoslashdan keyin kichikroq element natijaga yoziladi va uning ko'rsatkichi oldinga o'tadi. Jami n + m ta element yoziladi, shuning uchun n + m dan ko'p qadam bo'lmaydi. Qayta saralash ham natija beradi, lekin ikkala massiv allaqachon tartiblangan degan ma'lumotni tashlab yuboradi. min(n, m) xato: qolgan dum ham natijaga nusxalanishi kerak."
task:
  title: "Saralangan massivda yig'indisi target bo'lgan juftlar soni"
  prompt: |
    `countPairs(sorted, target)` funksiyasini yozing: o'sish tartibida saralangan `sorted` massivida `i < j` bo'lib, `sorted[i] + sorted[j] === target` bo'ladigan **indeks juftlarining** sonini qaytarsin. Qiymatlar takrorlanishi mumkin: har bir indeks juftligi alohida sanaladi.

    Cheklovlar: 0 <= sorted.length <= 10^5, qiymatlar -10^9..10^9 oralig'ida butun sonlar. Vaqt O(n), qo'shimcha xotira O(1). Javob 2^53 dan kichik.

    Misollar:
    - `countPairs([1, 2, 3, 4, 5], 6)` -> `2` (1+5, 2+4)
    - `countPairs([2, 2, 3, 3], 5)` -> `4` (har 2 har 3 bilan)
    - `countPairs([1, 1, 1, 1], 2)` -> `6`
  lang: ts
  starter: |
    function countPairs(sorted: number[], target: number): number {
      // Hozir hech narsa sanamaydi
      return 0;
    }

    console.log(countPairs([1, 2, 3, 4, 5], 6));
  solution: |
    function countPairs(sorted: number[], target: number): number {
      let left = 0;
      let right = sorted.length - 1;
      let count = 0;
      while (left < right) {
        const sum = sorted[left] + sorted[right];
        if (sum < target) {
          left++;
        } else if (sum > target) {
          right--;
        } else if (sorted[left] === sorted[right]) {
          const m = right - left + 1;
          count += (m * (m - 1)) / 2;
          break;
        } else {
          const leftValue = sorted[left];
          const rightValue = sorted[right];
          let leftRun = 0;
          while (sorted[left] === leftValue) {
            left++;
            leftRun++;
          }
          let rightRun = 0;
          while (sorted[right] === rightValue) {
            right--;
            rightRun++;
          }
          count += leftRun * rightRun;
        }
      }
      return count;
    }

    console.log(countPairs([1, 2, 3, 4, 5], 6));
  solutionNotes: |
    - G'oya: qarama-qarshi uchlardan ikki ko'rsatkich. Yig'indi kichik bo'lsa left oshadi, katta bo'lsa right kamayadi (saralanganlik tufayli bu xavfsiz).
    - Teng yig'indida ikki holat: (1) a[left] === a[right]: oralikdagi hamma element bir xil, m ta elementdan m(m-1)/2 juft; (2) qiymatlar har xil: chapdagi bir xil qiymatli qatorning uzunligi cl, o'ngdagisi cr, jami cl * cr juft. Keyin ikkala qatordan o'tamiz.
    - Murakkablik: har qadamda ko'rsatkichlardan biri siljiydi, jami O(n) vaqt, O(1) xotira.
    - Nozik joy: left va right qatorlarni o'tishda left < right chegarasini tekshirish shart emas, chunki qiymatlar har xil (left qatori right qatoridan oldin tugaydi). Yig'indi 2^53 dan oshmaydi: n = 10^5 da 5 * 10^9.
  checklist:
    - "Bo'sh va bitta elementli massivda 0 qaytadi"
    - "Takrorlanuvchi qiymatlar uchun juftlar hammasi sanaladi (m(m-1)/2)"
    - "Manfiy sonlar va target = 0 holati to'g'ri ishlaydi"
    - "n = 10^5 da O(n) vaqtda ishlaydi"
---

## Muammo

Saralangan narxlar ro'yxati berilgan. Ikkita mahsulot narxi yig'indisi aynan sovg'a kartasi miqdoriga teng bo'ladigan juftni topish kerak. Ro'yxat 100 000 ta. Sodda yechim: har bir juftni tekshirish. Juftlar soni n(n-1)/2 = 4 999 950 000, ya'ni beshta milliard tekshiruv. Bitta so'rov ham sezilarli vaqt oladi.

Lekin bizda ma'lumot bor, uni ishlatmayapmiz: ro'yxat **saralangan**. Qarang, sodda yechim nimani tekshiradi va yangi yechim nimani tekshirmaydi.

```ts run
function bruteForce(a: number[], target: number): number {
  let checks = 0;
  for (let i = 0; i < a.length; i++) {
    for (let j = i + 1; j < a.length; j++) {
      checks++;
      if (a[i] + a[j] === target) return checks;
    }
  }
  return checks;
}

function twoPointers(a: number[], target: number): number {
  let left = 0;
  let right = a.length - 1;
  let checks = 0;
  while (left < right) {
    checks++;
    const sum = a[left] + a[right];
    if (sum === target) return checks;
    if (sum < target) left++;
    else right--;
  }
  return checks;
}

for (const n of [1000, 2000, 4000]) {
  const a: number[] = [];
  for (let i = 0; i < n; i++) a.push(i * 2); // juft sonlar: 0, 2, 4, ...
  console.log(`n=${n} brute=${bruteForce(a, -1)} twoPointers=${twoPointers(a, -1)}`);
}
```

```text
n=1000 brute=499500 twoPointers=999
n=2000 brute=1999000 twoPointers=1999
n=4000 brute=7998000 twoPointers=3999
```

Javob yo'q holat (target = -1, eng yomon holat): brute force n(n-1)/2 tekshiruv qiladi, ikkinchi usul n - 1. n ikki baravar oshganda birinchisi to'rt baravar, ikkinchisi ikki baravar o'sdi: kvadratik va chiziqli. Ikkinchi usul **two pointers** (ikki ko'rsatkich) texnikasi.

## Asosiy g'oya

Two pointers texnikasi ikkita indeksni massivda yuritadi va har qadamda ulardan birini siljitadi. Brute force har juftni mustaqil ko'rsa, bu texnika "bu juft yaramasa, ming boshqa juft ham yaramaydi" kuzatishidan foydalanib, butun guruh variantlarni bir qadamda tashlab yuboradi. Uchta asosiy shakli bor.

### 1. Qarama-qarshi uchlardan (opposite ends)

`left = 0`, `right = n - 1`. Yig'indi `sum = a[left] + a[right]` ni target bilan solishtiramiz:

- `sum === target`: topildi.
- `sum < target`: `left++`.
- `sum > target`: `right--`.

Nega xavfsiz? Massiv saralangan. Faraz qiling `sum < target`. `left + 1 .. right` oralig'idagi har bir x uchun `x <= a[right]`, demak `a[left] + x <= a[left] + a[right] < target`. Ya'ni `a[left]` qolgan hech bir element bilan target ni bera olmaydi, uni tashlab yuborish mumkin. `sum > target` bo'lsa simmetrik: `a[right]` ni undan chapdagi har qanday element bilan juftlasak yig'indi kamida `a[left] + a[right] > target` bo'ladi.

Invariant: **hali tekshirilmagan oraliq `[left, right]` dan tashqaridagi hech bir indeks javobning qismi bo'la olmaydi** (yoki javob allaqachon topilgan). Boshida oraliq butun massiv, invariant bo'sh ma'noda to'g'ri. Har qadamda bitta indeks oraliqdan chiqadi va yuqoridagi argument uni chiqarish xavfsizligini beradi. Oraliq bo'shaganda (`left >= right`) javob yo'q.

Trace: `a = [1, 3, 4, 6, 8, 11]`, `target = 10`.

| Qadam | left | right | a[left] + a[right] | Qaror |
| --- | --- | --- | --- | --- |
| 1 | 0 | 5 | 1 + 11 = 12 | katta, right-- |
| 2 | 0 | 4 | 1 + 8 = 9 | kichik, left++ |
| 3 | 1 | 4 | 3 + 8 = 11 | katta, right-- |
| 4 | 1 | 3 | 3 + 6 = 9 | kichik, left++ |
| 5 | 2 | 3 | 4 + 6 = 10 | topildi |

Brute force 15 juftni ko'rardi, biz 5 tasini. Kod bilan tasdiqlaymiz:

```ts run
function pairSum(a: number[], target: number): [number, number] | null {
  let left = 0;
  let right = a.length - 1;
  while (left < right) {
    const sum = a[left] + a[right];
    console.log(`left=${left} right=${right} sum=${sum}`);
    if (sum === target) return [left, right];
    if (sum < target) left++;
    else right--;
  }
  return null;
}

console.log(JSON.stringify(pairSum([1, 3, 4, 6, 8, 11], 10)));
console.log(JSON.stringify(pairSum([1, 3, 4, 6, 8, 11], 2)));
```

```text
left=0 right=5 sum=12
left=0 right=4 sum=9
left=1 right=4 sum=11
left=1 right=3 sum=9
left=2 right=3 sum=10
[2,3]
left=0 right=5 sum=12
left=0 right=4 sum=9
left=0 right=3 sum=7
left=0 right=2 sum=5
left=0 right=1 sum=4
null
```

### 2. Bir yo'nalishda: o'qish va yozish ko'rsatkichi

Ikkinchi shakl massivni **joyida** o'zgartirish uchun: `read` hamma elementni ko'rib chiqadi, `write` natija qayerda tugashini ko'rsatadi. Har doim `write <= read`, shuning uchun yozish hali o'qilmagan elementni buzmaydi. Misol: saralangan massivdan takrorlarni olib tashlash. `a[0]` albatta noyob, shuning uchun `write = 1` dan boshlaymiz; `read = 1..n-1` da, agar `a[read] !== a[write - 1]` bo'lsa, `a[write] = a[read]` yozib `write++` qilamiz.

Trace: `[1, 1, 2, 2, 2, 3, 5, 5]`.

| read | a[read] | a[write - 1] | Amal | write keyin | Massiv boshi |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | 1 | teng, o'tkazamiz | 1 | 1 |
| 2 | 2 | 1 | yozamiz | 2 | 1 2 |
| 3 | 2 | 2 | teng | 2 | 1 2 |
| 4 | 2 | 2 | teng | 2 | 1 2 |
| 5 | 3 | 2 | yozamiz | 3 | 1 2 3 |
| 6 | 5 | 3 | yozamiz | 4 | 1 2 3 5 |
| 7 | 5 | 5 | teng | 4 | 1 2 3 5 |

Natija: yangi uzunlik `write = 4`, massivning birinchi to'rt elementi `[1, 2, 3, 5]`.

### 3. Ikki massiv, har biriga bitta ko'rsatkich

Ikki saralangan massivni birlashtirish (merge): `i` birinchi, `j` ikkinchi massivda. Har qadamda kichikroq elementni natijaga qo'shib, uning ko'rsatkichini oldinga suramiz. Ko'rsatkichlar hech qachon orqaga qaytmaydi, shuning uchun jami `n + m` qadam. Bu merge sort (23-dars) ning asosiy qadami.

```ts run
function dedupeSorted(a: number[]): number {
  if (a.length === 0) return 0;
  let write = 1;
  for (let read = 1; read < a.length; read++) {
    if (a[read] !== a[write - 1]) {
      a[write] = a[read];
      write++;
    }
  }
  return write;
}

function mergeSorted(x: number[], y: number[]): number[] {
  const result: number[] = [];
  let i = 0;
  let j = 0;
  while (i < x.length && j < y.length) {
    if (x[i] <= y[j]) result.push(x[i++]);
    else result.push(y[j++]);
  }
  while (i < x.length) result.push(x[i++]);
  while (j < y.length) result.push(y[j++]);
  return result;
}

const data = [1, 1, 2, 2, 2, 3, 5, 5];
const len = dedupeSorted(data);
console.log(len, JSON.stringify(data.slice(0, len)));
console.log(JSON.stringify(mergeSorted([1, 4, 9], [2, 3, 10, 11])));
console.log(JSON.stringify(mergeSorted([], [7])));
```

```text
4 [1,2,3,5]
[1,2,3,4,9,10,11]
[7]
```

## Chuqurroq: murakkablik, invariant va variantlar

### Murakkablik isboti

Qarama-qarshi shaklda `right - left` boshida `n - 1`, har iteratsiyada aniq 1 ga kamayadi va sikl `0` da to'xtaydi: ko'pi bilan `n - 1` iteratsiya, har biri O(1). Bir yo'nalishli shaklda `read` n marta oshadi, `write` hech qachon `read` dan oshmaydi. Umumiy tamoyil: **ko'rsatkichlar jami ko'pi bilan n (yoki n + m) qadam qiladi**, ichma-ich sikl ko'rinishida bo'lsa ham (masalan, takrorlarni o'tkazish uchun ichki `while`) har indeks bir marta ko'riladi. Bu hisob 3-darsdagi "ichki chegara tashqiga bog'liq" qoidasidan farq qiladi: bu yerda ichki sikl ko'rsatkichni umumiy "byudjet"dan sarflaydi. Cheksiz sarflab bo'lmaydi.

### Saralash sharti

Qarama-qarshi shakl monotonlikka tayanadi. Massiv saralanmagan bo'lsa, ikki yo'l bor. Birinchisi: massivni saralab (O(n log n), 21-dars) two pointers qo'llash. Bu faqat indekslar emas, qiymatlar kerak bo'lganda yaraydi, chunki saralash indekslarni buzadi. Ikkinchisi: hash table (15-dars): bitta o'tishda O(n) vaqt, lekin O(n) xotira va saralash ma'lumotidan foydalanilmaydi. Tanlov: massiv allaqachon saralangan yoki xotira cheklangan bo'lsa two pointers, indeks kerak bo'lsa va saralanmagan bo'lsa hash.

### Takrorlanuvchi qiymatlar

Eng ko'p xato qilinadigan joy. "Yig'indisi target bo'lgan juft bormi" savoliga takrorlar xalaqit bermaydi. Lekin "nechta juft" yoki "barcha noyob juftlar" so'ralsa, teng yig'indida ikkala ko'rsatkichni bittadan surib yuborish xato: `[1, 1, 1, 1]`, target 2 da 6 juft bor, bittadan surish faqat 2 tasini sanaydi. To'g'ri: teng qiymatli qatorlarni butun o'tamiz. Chap va o'ng qiymatlar har xil bo'lsa, `chapQator * o'ngQator` juft; qiymatlar bir xil bo'lsa, oralik uzunligi m uchun `m(m-1)/2`. Mashq aynan shu holatlarni tekshiradi.

### Three sum: bitta indeksni qotirish

Uchta son yig'indisi nol bo'lishi kerak bo'lsa: massivni saralaymiz, har `i` uchun `[i+1, n-1]` oralig'ida yig'indisi `-a[i]` bo'lgan juftni two pointers bilan qidiramiz. Jami O(n^2): n ta qotirish, har biri O(n) ko'rsatkich yurishi. Brute force O(n^3). Noyob uchliklar uchun takroriy `i` va takroriy juftlarni o'tkazib yuboramiz.

```ts run
function threeSum(nums: number[]): number[][] {
  const a = [...nums].sort((x, y) => x - y);
  const result: number[][] = [];
  for (let i = 0; i < a.length - 2; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue; // takroriy asosiy element
    let left = i + 1;
    let right = a.length - 1;
    while (left < right) {
      const sum = a[i] + a[left] + a[right];
      if (sum < 0) left++;
      else if (sum > 0) right--;
      else {
        result.push([a[i], a[left], a[right]]);
        left++;
        right--;
        while (left < right && a[left] === a[left - 1]) left++;
        while (left < right && a[right] === a[right + 1]) right--;
      }
    }
  }
  return result;
}

console.log(JSON.stringify(threeSum([-1, 0, 1, 2, -1, -4])));
console.log(JSON.stringify(threeSum([0, 0, 0, 0])));
console.log(JSON.stringify(threeSum([1, 2])));
```

```text
[[-1,-1,2],[-1,0,1]]
[[0,0,0]]
[]
```

Saralangan massiv `[-4, -1, -1, 0, 1, 2]`: i = 0 (-4) da juft 4 ni bermaydi; i = 1 (-1) da juftlar (-1, 2) va (0, 1) topiladi; i = 2 da `a[2] === a[1]` bo'lgani uchun o'tkaziladi. `sort` bu yerda yangi nusxada ishlaydi, kirish massivi o'zgarmaydi. Sort uchun taqqoslash funksiyasi muhim: standart `sort` elementlarni satr sifatida solishtiradi (31-dars).

### Partition: ikki ko'rsatkich bilan bo'lish

Massivni "birinchi guruh, keyin ikkinchisi" ko'rinishida joyida bo'lish ham shu texnika: masalan, nollarni oxiriga surish (o'qish/yozish shakli) yoki 0, 1, 2 dan iborat massivni uchta ko'rsatkich bilan tartiblash (Dutch national flag). Quick sort ning partition qadamining Hoare sxemasi (24-dars) ham ikki ko'rsatkichli: ular o'rtada uchrashguncha tashqaridan ichkariga yuradi.

## Misol: juftlarni to'g'ri sanash

Yuqorida `pairSum` birinchi topilgan juftni qaytardi. Endi hamma juftlar sonini sanaymiz. Trace uchun `[2, 2, 3, 3]`, target 5: `left = 0, right = 3`: 2 + 3 = 5, qiymatlar har xil. Chap qator `2, 2` (uzunligi 2), o'ng qator `3, 3` (uzunligi 2): 2 * 2 = 4 juft. Ikkala qatordan o'tgach `left = 2, right = 1`, sikl tugaydi. Natija 4. `[1, 1, 1, 1]` va target 2 da: 1 + 1 = 2 va `a[left] === a[right]`, `m = 4`, juftlar 4 * 3 / 2 = 6, darhol to'xtaymiz.

### Mashq: juftlarni sanash

`countPairs(sorted, target)` ni yozing. Saralangan massivda `i < j` va `sorted[i] + sorted[j] === target` shartli indeks juftlari sonini qaytarsin.

```ts run
function countPairs(sorted: number[], target: number): number {
  // Hozir hech narsa sanamaydi
  return 0;
}

console.log(countPairs([1, 2, 3, 4, 5], 6));
```

```ts test
check("oddiy holat: 1+5 va 2+4", () => countPairs([1, 2, 3, 4, 5], 6) === 2);
check("takrorlar: har 2 har 3 bilan", () => countPairs([2, 2, 3, 3], 5) === 4);
check("hamma element teng: C(4, 2) = 6", () => countPairs([1, 1, 1, 1], 2) === 6);
check("bo'sh massiv", () => countPairs([], 0) === 0);
check("bitta element", () => countPairs([5], 10) === 0);
check("manfiy sonlar, target = 0", () => countPairs([-3, -1, 0, 1, 2, 3], 0) === 2);
check("javob yo'q", () => countPairs([1, 2, 3], 100) === 0);
check("n = 100000, hammasi bir xil: C(n, 2)", () => {
  const a = new Array<number>(100000).fill(1);
  return countPairs(a, 2) === 4999950000;
});
check("n = 100000, har xil qiymatlar: n / 2 juft", () => {
  const a: number[] = [];
  for (let i = 0; i < 100000; i++) a.push(i);
  return countPairs(a, 99999) === 50000;
});
```

## Qachon qo'llamaslik kerak

Two pointers hamma masalaga mos kelmaydi.

- **Saralanmagan massiv va indekslar kerak.** Saralash tartibni buzadi. Hash table (15-dars) mos: "Two Sum" shu nom bilan mashhur.
- **Monotonlik yo'q.** Chetlashtirish argumenti yig'indi, ko'paytma (musbat sonlarda) kabi tartibga bog'liq funksiyalarda ishlaydi. Funksiya ko'rsatkich surilganda bir xil yo'nalishda o'smasa (masalan, aralash ishorali sonlar ko'paytmasi), ko'rsatkichni xavfsiz tashlab bo'lmaydi.
- **Subarray yig'indisi va manfiy sonlar.** O'zgaruvchan oyna (11-dars) faqat musbat sonlarda to'g'ri ishlaydi; manfiy sonlarda prefix sum va hash kerak (12-dars).
- **Bir marta o'tish yetsa.** Maksimum yoki yig'indini bitta siklda topsangiz, ikkinchi ko'rsatkich ortiqcha murakkablik.
- **Linked list.** Indeks bo'yicha kirish yo'q, ko'rsatkichlar tugun havolalari (17-dars: fast/slow). Texnika o'xshash, shakli boshqacha.

## Intervyuda

Tanib olish belgilari: "saralangan massiv", "juft yoki uchlik", "joyida o'zgartirish", "palindrom", "ikki saralangan massiv". Tech Interview Handbook two pointers'ni sliding window'ning umumiyroq shakli deb ta'riflaydi: sliding window'da ko'rsatkichlar bir yo'nalishda yuradi, two pointers'da esa ular kesishishi va turli massivlarda bo'lishi mumkin.

Tez-tez uchraydigan masalalar: "Two Sum II (saralangan massiv)", "3Sum", "Container With Most Water", "Remove Duplicates from Sorted Array", "Valid Palindrome", "Merge Sorted Array", "Sort Colors", "Move Zeroes". Ko'p qilinadigan xatolar: saralanmagan massivda qarama-qarshi shaklni qo'llash, takrorlarni noto'g'ri sanash, `left < right` o'rniga `left <= right` yozib elementni o'zi bilan juftlash, joyida yozishda `write` ni `read` dan oshirib yuborish, `sort` ni taqqoslash funksiyasisiz ishlatish.

Intervyuda "nega bu ko'rsatkichni surish xavfsiz?" deb so'rashadi. Javob invariantda: tashlab yuborilgan indeks hech qaysi qolgan juft bilan target bermaydi, chunki massiv saralangan.

## Xulosa

- Two pointers ikkita indeks bilan massivni yuradi va har qadamda bittasini suradi. Brute force'dagi n(n-1)/2 juftni n - 1 qadamga qisqartiradi (n = 4000 da 7 998 000 ga qarshi 3999).
- Qarama-qarshi shaklda xavfsizlik saralanganlikka tayanadi: sum < target bo'lsa, a[left] qolgan hech qaysi element bilan target bera olmaydi. Invariant: javob faqat [left, right] ichida.
- O'qish va yozish shakli massivni joyida o'zgartiradi (takrorlarni olib tashlash): write <= read, shuning uchun hali o'qilmagan element buzilmaydi.
- Ikki saralangan massivni merge qilish O(n + m): ko'rsatkichlar orqaga qaytmaydi.
- Takrorlar bilan sanashda ko'rsatkichlarni bittadan surmang: bir xil qiymatli qatorlar uchun chapQator * o'ngQator yoki m(m-1)/2.
- Three sum: saralab, bitta indeksni qotirib, qolgani uchun two pointers: O(n^2). Saralanmagan va indeks kerak bo'lsa hash table tanlanadi.
