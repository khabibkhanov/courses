---
n: 21
slug: saralash-asoslari
title: "Saralash: barqarorlik, comparison model va n log n chegarasi"
summary: "Saralash masalasining aniq ta'rifi, barqarorlik (stability) va uning amaliy ahamiyati, algoritmlarni tasniflash mezonlari (in-place, qo'shimcha xotira, adaptivlik), comparison model va decision tree orqali n log n quyi chegarasining isboti, JS'dagi Array.prototype.sort kafolatlari: comparator talablari va ECMAScript 2019 dan beri barqarorlik."
duration: 50
sources:
  - id: clrs
    note: "Saralashning quyi chegarasi bo'limi (Lower bounds for sorting): decision tree modeli va Omega(n log n) isboti; 2-bobdagi insertion sort va in-place tushunchasi"
  - id: sedgewick
    note: "2.1 bo'limi (Elementary Sorts): saralash masalasining ta'rifi, barqarorlik, algoritmlarni tasniflash va 2.5 bo'limidagi umumiy xulosalar"
  - id: ecma262
    note: "Array.prototype.sort va SortIndexedProperties: consistent comparator talablari va saralash tartibi barqaror bo'lishi sharti (ECMAScript 2019 dan)"
quiz:
  - q: "Quyidagi algoritmlardan qaysi biri o'z tabiatiga ko'ra barqaror (stable)?"
    options:
      - "Selection sort: har qadamda eng kichigini topib, boshiga almashtiradi"
      - "Heap sort: massivni heap'ga aylantirib, maksimumni oxiriga almashtiradi"
      - "Merge sort: ikki yarmini birlashtirishda teng elementlarda chap yarmidagini oladi"
      - "Quick sort: pivot atrofida massivni ikkiga bo'lib, elementlarni almashtiradi"
    answer: 2
    explain: "Merge sort teng elementlarda chap yarmidagini oldin yozsa, teng elementlarning nisbiy tartibi saqlanadi. Selection, heap va quick sort esa bir-biridan uzoq indekslarga almashtirish (swap) qiladi va teng elementni boshqa teng elementning ustidan sakratib o'tkazishi mumkin. Barqarorlik algoritmning g'oyasidan keladi: uni swap'siz yoki qo'shimcha kalit bilan qayta yozish mumkin, lekin oddiy shaklida bu uchtasi barqaror emas."
  - q: "Beshta turli elementni faqat taqqoslash bilan saralash kerak. Eng yomon holatda kamida nechta taqqoslash zarur (decision tree quyi chegarasi)?"
    options:
      - "5, har bir element uchun bittadan"
      - "6, chunki 2^5 = 32 < 120"
      - "10, chunki hamma juftlik (5 * 4 / 2) solishtiriladi"
      - "7, chunki 5! = 120 va 2^6 = 64 < 120 <= 128 = 2^7"
    answer: 3
    explain: "Daraxtda 5! = 120 ta barg bo'lishi shart, balandligi h bo'lgan ikkilik daraxtda esa ko'pi bilan 2^h barg. 2^6 = 64 yetmaydi, 2^7 = 128 yetadi, demak h >= 7. Hamma juftlikni solishtirish shart emas (10 ta), tranzitivlik ko'p natijani o'zi beradi. Bu faqat quyi chegara: 7 ta taqqoslash yetishi uchun alohida algoritm kerak."
  - q: "Counting sort butun sonlarni O(n + k) vaqtda saralaydi. Bu n log n quyi chegarasiga nega zid emas?"
    options:
      - "Counting sort elementlarni bir-biri bilan solishtirmaydi: qiymatni indeks sifatida ishlatadi, shuning uchun comparison model unga tegishli emas"
      - "Chegara faqat o'rtacha holatga tegishli, counting sort esa eng yomon holatda ham tez"
      - "Counting sort aslida O(n log n), faqat konstantasi kichik"
      - "Chegara faqat katta n uchun ishlaydi, counting sort kichik n uchun mo'ljallangan"
    answer: 0
    explain: "Quyi chegara isboti algoritm faqat 'a < b?' savoliga javob olishiga tayanadi: har bir taqqoslash daraxtda ikki tarmoqqa bo'ladi. Counting sort qiymatni massiv indeksi sifatida ishlatadi, bu taqqoslash emas, shuning uchun model chegarasidan tashqarida. Ikkinchi variant xato: chegara eng yomon holatga ham, o'rtacha holatga ham tegishli. Uchinchisi va to'rtinchisi isbotni noto'g'ri tushunadi: n ham, k ham o'zgaruvchi, qo'shimcha shart k = O(n) kerak (26-dars)."
  - q: "Kimdir massivni shunday saraladi: arr.sort((a, b) => a > b). Nega bu ishonchsiz?"
    options:
      - "a > b JS'da xato beradi, chunki taqqoslash natijasi son emas"
      - "Funksiya faqat true (1) yoki false (0) qaytaradi, hech qachon manfiy emas: bu consistent comparator emas, natija implementatsiyaga bog'liq bo'lib qoladi"
      - "Saralash faqat kamayish tartibida ishlaydi"
      - "Faqat massivda undefined bo'lsa muammo chiqadi"
    answer: 1
    explain: "sort true ni 1 ga, false ni 0 ga aylantiradi. 'a b dan oldin kelsin' degan javob (manfiy son) hech qachon bermaydi, antisimmetriya buzilgan. ECMA-262 bo'yicha bunday comparator uchun saralash tartibi implementation-defined. Xato tashlanmaydi, shuning uchun nuqson jim o'tadi: bir dvigatelda 'ishlab' ketadi, boshqasida emas. To'g'ri variant: (a, b) => (a < b ? -1 : a > b ? 1 : 0) yoki sonlar uchun a - b."
  - q: "Buyurtmalarni avval shahar bo'yicha, har shahar ichida vaqt bo'yicha tartiblash kerak. Barqaror sort bilan qaysi tartibda saralash to'g'ri?"
    options:
      - "Avval shahar bo'yicha, keyin vaqt bo'yicha"
      - "Ikkala kalit bo'yicha bir vaqtda alohida sort chaqiruvlarsiz: barqaror sort bunda foydasiz"
      - "Avval vaqt bo'yicha, keyin shahar bo'yicha: oxirgi saralash eng muhim kalit"
      - "Tartib farq qilmaydi, barqarorlik faqat natija to'g'riligiga ta'sir qilmaydi"
    answer: 2
    explain: "Oxirgi saralash eng muhim kalit bo'yicha bo'lishi kerak. Shahar bo'yicha saralashda teng shaharlar o'z nisbiy tartibini saqlaydi, bu tartib esa oldingi saralashdan (vaqt bo'yicha) kelgan. Birinchi variant teskari: vaqt bo'yicha oxirgi saralash shahar guruhlarini buzadi. Barqaror bo'lmasa, shahar ichidagi vaqt tartibi tasodifiy bo'lib qoladi. Aynan shu g'oya radix sort'ning asosi (26-dars)."
  - q: "Massiv deyarli saralangan (hamma element o'z joyidan bir-ikki o'ringa surilgan). Insertion sort bunda O(n) ishlaydi. Bu n log n quyi chegarasini buzadimi?"
    options:
      - "Ha, shuning uchun chegara isbotida xato bor"
      - "Yo'q: chegara 'hamma kirishlar ichida eng yomoni' (va o'rtachasi) uchun, aniq kirishlar sinfi uchun emas; adaptiv algoritm yaxshi kirishda tez bo'lishi mumkin"
      - "Yo'q, chunki insertion sort comparison model'da ishlamaydi"
      - "Ha, lekin faqat n 1000 dan kichik bo'lganda"
    answer: 1
    explain: "Decision tree'da bir kirishga bitta barg to'g'ri keladi va uning chuqurligi o'sha kirish uchun taqqoslashlar soni. Eng chuqur barg kamida log2(n!) chuqurlikda, lekin ba'zi barglar sayoz bo'lishi mumkin: deyarli saralangan kirish aynan shunday barg. Chegara: har qanday algoritm uchun eng yomon kirish bor va u kamida log2(n!) taqqoslash talab qiladi. Insertion sort comparison model'da ishlaydi, shuning uchun uchinchi variant xato."
task:
  title: "Saralash natijasi barqarormi: tekshiruvchi yozing"
  prompt: |
    Saralash algoritmini sinash uchun tekshiruvchi kerak. `isStableSorted(input, output)` funksiyasini yozing: `output` `input`ning to'g'ri va barqaror saralangan nusxasi bo'lsa `true`, aks holda `false` qaytarsin.

    Yozuv: `{ key: number; id: number }`. `id` yozuvning `input`dagi o'rni (`input[i].id === i`). Saralash `key` bo'yicha o'sish tartibida.

    `output` to'g'ri bo'lishi uchun hamma shart bajarilishi kerak:
    1. `output` `input`ning aynan shu yozuvlaridan iborat (hech biri yo'qolmagan, takrorlanmagan, o'zgartirilmagan: `id` bo'yicha `input`dagi yozuvning `key`i bilan mos).
    2. `key` kamaymaydi.
    3. `key`lari teng yozuvlarda `id` o'sadi (barqarorlik).

    Cheklovlar: 0 <= n <= 200 000. Yechim O(n) bo'lsin.

    Misollar:
    - input = [{key:2,id:0},{key:1,id:1},{key:2,id:2}], output = [{key:1,id:1},{key:2,id:0},{key:2,id:2}] -> `true`
    - xuddi shu input, output = [{key:1,id:1},{key:2,id:2},{key:2,id:0}] -> `false` (teng kalitlar o'rin almashgan)
  lang: ts
  starter: |
    type Rec = { key: number; id: number };

    function isStableSorted(input: Rec[], output: Rec[]): boolean {
      // Hozir faqat kalitlar kamaymasligini tekshiradi
      for (let i = 1; i < output.length; i++) {
        if (output[i - 1].key > output[i].key) return false;
      }
      return true;
    }

    const input: Rec[] = [{ key: 2, id: 0 }, { key: 1, id: 1 }, { key: 2, id: 2 }];
    console.log(isStableSorted(input, [input[1], input[2], input[0]]));
  solution: |
    type Rec = { key: number; id: number };

    function isStableSorted(input: Rec[], output: Rec[]): boolean {
      if (output.length !== input.length) return false;
      const seen: boolean[] = new Array(input.length).fill(false);
      for (let i = 0; i < output.length; i++) {
        const rec = output[i];
        // id input ichida bo'lishi, takrorlanmasligi va kalit o'zgarmaganligi shart
        if (!Number.isInteger(rec.id) || rec.id < 0 || rec.id >= input.length) return false;
        if (seen[rec.id]) return false;
        seen[rec.id] = true;
        if (rec.key !== input[rec.id].key) return false;
        if (i > 0) {
          const prev = output[i - 1];
          if (prev.key > rec.key) return false;
          if (prev.key === rec.key && prev.id > rec.id) return false;
        }
      }
      return true;
    }

    const input: Rec[] = [{ key: 2, id: 0 }, { key: 1, id: 1 }, { key: 2, id: 2 }];
    console.log(isStableSorted(input, [input[1], input[2], input[0]]));
  solutionNotes: |
    - G'oya: to'g'ri barqaror saralash natijasi uchta xossaga ega: permutatsiya, kalit bo'yicha tartib, teng kalitlarda `id` tartibi. Barchasini `output` bo'ylab bitta o'tishda tekshiramiz.
    - Permutatsiyani `seen` massivi bilan tekshiramiz: har `id` ko'pi bilan bir marta uchrasa va uzunliklar teng bo'lsa, `output` hamma yozuvni aynan bir marta o'z ichiga oladi. Kalit `input[rec.id].key` bilan mos bo'lishi yozuv almashtirilmaganini kafolatlaydi.
    - Barqarorlik: qo'shni juftlikda kalit teng bo'lsa, `id` kichigi oldin turishi kerak. Faqat qo'shni juftliklarni tekshirish yetarli, chunki tartib tranzitiv.
    - Murakkablik: vaqt O(n), xotira O(n) (`seen`).
    - Starter xatosi: faqat kalit tartibini tekshiradi, shuning uchun kalitlari teng yozuvlarning o'rin almashishini, yo'qolgan va takrorlangan yozuvni ko'rmaydi.
  checklist:
    - "To'g'ri barqaror natijada true qaytadi"
    - "Teng kalitli yozuvlar o'rin almashtirgan (barqaror emas) natijada false qaytadi"
    - "Kalitlari kamayuvchi natijada false qaytadi"
    - "Yozuv yo'qolgan yoki takrorlangan natijada false qaytadi"
    - "Bo'sh massivda true qaytadi va 200 000 yozuvda tez ishlaydi"
---

## Muammo

Internet-do'konning admin panelida buyurtmalar jadvali bor. Server buyurtmalarni yaratilgan vaqti bo'yicha beradi: eng eskisi birinchi. Operator "Holat" ustuni sarlavhasini bosadi va jadval holat bo'yicha saralanadi. Operator kutgan natija: har holat guruhi ichida buyurtmalar hamon vaqt bo'yicha turadi. Quyidagi kod bir xil ma'lumotni ikki usul bilan saralaydi.

```ts run
type Order = { id: number; status: string };

// Vaqt bo'yicha tartiblangan buyurtmalar (id kattalashgan sari yangiroq)
const orders: Order[] = [
  { id: 1, status: "yangi" },
  { id: 2, status: "yopilgan" },
  { id: 3, status: "yangi" },
  { id: 4, status: "kutilmoqda" },
  { id: 5, status: "yopilgan" },
  { id: 6, status: "yangi" },
];

// Selection sort: har qadamda eng kichigini topib, o'rniga almashtiramiz
function selectionSortByStatus(items: Order[]): Order[] {
  const a = [...items];
  for (let i = 0; i < a.length - 1; i++) {
    let min = i;
    for (let j = i + 1; j < a.length; j++) {
      if (a[j].status < a[min].status) min = j;
    }
    [a[i], a[min]] = [a[min], a[i]];
  }
  return a;
}

const ids = (list: Order[]) => list.map((o) => o.id).join(" ");
const byStatus = (x: Order, y: Order) => (x.status < y.status ? -1 : x.status > y.status ? 1 : 0);

console.log("selection:", ids(selectionSortByStatus(orders)));
console.log("Array.sort:", ids([...orders].sort(byStatus)));
```

```text
selection: 4 3 1 6 5 2
Array.sort: 4 1 3 6 2 5
```

Ikkala natija "holat bo'yicha saralangan", lekin birinchisida "yangi" guruhi 3, 1, 6 tartibida: 3-buyurtma 1-buyurtmadan oldin ketdi, garchi u keyinroq yaratilgan. Ikkinchisida 1, 3, 6: vaqt tartibi saqlangan. Birinchi algoritm "saralash" talabini bajardi, lekin ikkinchi, aytilmagan talabni buzdi. Bu talab barqarorlik (stability) deyiladi va u saralashni baholashning birinchi o'lchovi. Ikkinchisi: algoritm nechta taqqoslash qiladi va bundan tezroq bo'lishi mumkinmi, degan savol. Bu darsda ikkalasiga javob beramiz, keyingi besh darsda esa aniq algoritmlarni ko'ramiz.

## Asosiy g'oya

### Saralash masalasi

Kirish: a[0], a[1], ..., a[n-1] ketma-ketlik va ularni solishtirish qoidasi. Chiqish: shu elementlarning permutatsiyasi (hech biri yo'qolmagan va ortiqchasi yo'q), ketma-ket ikki element uchun oldingisi keyingisidan katta emas. Ikkita shart ham muhim: faqat "tartiblangan" chiqish yetmaydi, chiqish kirishning aynan qayta tartiblangani bo'lishi shart. Mashq aynan shu ikki shartni (va barqarorlikni) tekshiradi.

"Solishtirish qoidasi" teng muhim. ECMA-262 `Array.prototype.sort` uchun buni consistent comparator deb ataydi va talablarni sanaydi: bir juftlikka har safar bir xil javob, reflexivity (a o'ziga teng), simmetriya, har uch munosabat (kichik, teng, katta) uchun tranzitivlik. Bu matematik total preorder: elementlar teng sinflarga bo'linadi va sinflar ketma-ket tartiblanadi. Qoida buzilsa, spetsifikatsiya natijani implementation-defined deb e'lon qiladi, ya'ni har dvigatel o'zicha javob berishi mumkin.

### Barqarorlik

Saralash algoritmi barqaror (stable), agar kalitlari teng elementlar chiqishda kirishdagi nisbiy tartibini saqlasa. Aniqroq: i < j va a[i], a[j] teng bo'lsa, chiqishda a[i] a[j] dan oldin turadi. ECMA-262 buni aynan shunday yozadi: agar `comparator(old[j], old[k]) = 0` va j < k bo'lsa, yangi tartibda j-element k-elementdan oldin turishi shart. Bu talab ECMAScript 2019 da qo'shilgan (MDN ham, spetsifikatsiyaning 2019 nashri tavsifi ham shuni aytadi), V8 esa Array.prototype.sort'ni barqaror qilgan: V8 7.0 / Chrome 70 dan boshlab (V8 blogi).

Barqarorlik nega kerak? Ko'p kalitli saralash. Admin panelda operator avval "Holat", keyin "Shahar" ustunini bossa, jadval shahar bo'yicha tartiblangan va har shahar ichida holat bo'yicha tartiblangan bo'lishi kerak. Barqaror saralash bilan bu bepul: eng kam muhim kalit bo'yicha saralaymiz, keyin eng muhimi bo'yicha. Har keyingi saralash teng kalitlarni oldingi natijada qoldiradi. Barqaror bo'lmasa, har safar murakkab kompozit comparator yozish kerak. Xuddi shu g'oya radix sort'ning asosi (26-dars).

Barqaror bo'lmagan algoritmni ham barqaror qilish mumkin: har elementga boshlang'ich indeksini yopishtiramiz va teng kalitlarda indeks bo'yicha hal qilamiz. Narx: O(n) qo'shimcha xotira va har taqqoslashda bitta qo'shimcha tekshiruv.

### Algoritmlarni qanday tasniflaymiz

Faqat "tez" yoki "sekin" yetmaydi. Besh mezon bor:

- **Vaqt:** eng yomon, o'rtacha va eng yaxshi holat alohida (2-dars: holat va chegara ikki alohida tanlov).
- **Qo'shimcha xotira:** in-place algoritm qo'shimcha xotirani O(1) (yoki O(log n) rekursiya steki) bilan cheklaydi. Merge sort O(n) qo'shimcha xotira talab qiladi.
- **Barqarorlik:** yuqorida.
- **Adaptivlik:** kirish allaqachon qisman tartiblangan bo'lsa algoritm tezlashadimi.
- **Taqqoslash modeli:** faqat taqqoslash ishlatadimi yoki kalit tuzilishidan ham foydalanadimi.

Keyingi darslarda ko'radigan algoritmlarimizni jamlab, shu mezonlar bo'yicha chiqaramiz:

| Algoritm | Eng yomon vaqt | Qo'shimcha xotira | Barqaror | Dars |
|---|---|---|---|---|
| Insertion sort | n^2 | O(1) | ha | 22 |
| Selection sort | n^2 | O(1) | yo'q | 22 |
| Bubble sort | n^2 | O(1) | ha | 22 |
| Merge sort | n log n | O(n) | ha | 23 |
| Quick sort | n^2 (kutilgani n log n) | O(log n) stek | yo'q | 24 |
| Heap sort | n log n | O(1) | yo'q | 25 |
| TimSort | n log n | O(n) gacha | ha | 25 |
| Counting sort | n + k | O(n + k) | ha | 26 |

Ko'rib turganingizdek, yagona "eng yaxshi" yo'q: har bir satr o'z kelishuvi (trade-off). Tez, in-place va barqaror uchalasini birdan beruvchi oddiy algoritm yo'q.

## Chuqurroq: n log n chegarasi qayerdan keladi

Savol: merge sort va heap sort n log n qiladi. Bundan tezroq taqqoslash algoritmi mavjudmi? Yo'q, va buni isbotlash mumkin. Isbot uchun avval "faqat taqqoslash" nimani anglatishini aniqlaymiz.

### Comparison model

Algoritm elementlar haqida faqat "a[i] < a[j]?" shaklidagi savollarga javob olishi mumkin va javobdan boshqa hech narsa bilmaydi: element qiymatidan indeks hisoblashi, ularni son sifatida qo'shishi yoki bo'lishi mumkin emas. Insertion, merge, quick, heap sort shu modelda ishlaydi. Counting va radix sort ishlamaydi: ular qiymatni indeks sifatida ishlatadi.

### Decision tree

Uchta turli elementni saralaymiz: a, b, c. Har bir deterministik algoritmni daraxt sifatida chizish mumkin: har ichki tugun bitta taqqoslash, chap shoxcha "ha", o'ng "yo'q". Barg algoritm chiqargan xulosa: qaysi permutatsiya.

```mermaid
graph TD
    A["a < b ?"] -->|ha| B["b < c ?"]
    A -->|yo'q| C["a < c ?"]
    B -->|ha| L1["a b c"]
    B -->|yo'q| D["a < c ?"]
    D -->|ha| L2["a c b"]
    D -->|yo'q| L3["c a b"]
    C -->|ha| L4["b a c"]
    C -->|yo'q| E["b < c ?"]
    E -->|ha| L5["b c a"]
    E -->|yo'q| L6["c b a"]
```

Olti barg bor: 3! = 6 ta permutatsiyaning har biri uchun bittadan. Eng chuqur barg 3 ta taqqoslash chuqurlikda. Algoritm kirishni tegishli bargga yetguncha taqqoslaydi, shuning uchun bitta kirish uchun taqqoslashlar soni uning bargining chuqurligi. Eng yomon holat esa daraxt balandligi.

### Isbot

n ta turli element uchun quyidagicha:

1. Har bir permutatsiya natija sifatida chiqishi mumkin (kirish shu tartibda kelgan bo'lishi mumkin), va ikki xil permutatsiya bitta bargga tushmaydi: aks holda algoritm bitta javob bilan ikkita turli tartibni to'g'ri saralagan bo'lardi. Demak barglar soni kamida n!.
2. Balandligi h bo'lgan ikkilik daraxtda ko'pi bilan 2^h barg bor. Shuning uchun 2^h >= n!, ya'ni h >= log2(n!).
3. log2(n!) ni baholaymiz. n! = 1 * 2 * ... * n ning yuqori yarmidagi n/2 ta ko'paytuvchining har biri kamida n/2. Demak n! >= (n/2)^(n/2), logarifm olsak log2(n!) >= (n/2) * log2(n/2).

(n/2) * log2(n/2) = Omega(n log n). Demak taqqoslashga asoslangan har qanday saralash eng yomon holatda Omega(n log n) taqqoslash qiladi. Shu isbot sxemasi CLRS da ham keltiriladi. Aniq sonlar bilan: n = 1000 uchun log2(1000!) = 8529.4, ya'ni kamida 8530 taqqoslash. n log2 n = 9966, shuning uchun tartib to'g'ri, lekin aniq chegara biroz kam. n = 1 000 000 uchun log2(n!) = 18.5 million atrofida, n log2 n esa 19.9 million.

Quyidagi kod bu chegarani kichik n uchun haqiqiy algoritmlar bilan solishtiradi. Hamma n! ta kirishni sinab, insertion sort va merge sort'ning eng yomon taqqoslashlar sonini hisoblaydi, quyi chegara h ni esa 2^h >= n! tengsizlikdan topadi.

```ts run
// Eng kichik h: 2^h >= n!  (ya'ni ceil(log2(n!)))
function minHeight(n: number): number {
  let fact = 1;
  for (let k = 2; k <= n; k++) fact *= k;
  let h = 0;
  while (2 ** h < fact) h++;
  return h;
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

// Hamma permutatsiyalar (n <= 8 da 40 320 tadan oshmaydi)
function permutations(n: number): number[][] {
  const result: number[][] = [];
  const cur: number[] = [];
  const used: boolean[] = new Array(n).fill(false);
  function build(): void {
    if (cur.length === n) {
      result.push([...cur]);
      return;
    }
    for (let v = 0; v < n; v++) {
      if (used[v]) continue;
      used[v] = true;
      cur.push(v);
      build();
      cur.pop();
      used[v] = false;
    }
  }
  build();
  return result;
}

for (let n = 2; n <= 8; n++) {
  let worstInsertion = 0;
  let worstMerge = 0;
  for (const p of permutations(n)) {
    worstInsertion = Math.max(worstInsertion, insertionComparisons(p));
    worstMerge = Math.max(worstMerge, mergeComparisons(p));
  }
  console.log(`n=${n} quyi=${minHeight(n)} insertion=${worstInsertion} merge=${worstMerge}`);
}
```

```text
n=2 quyi=1 insertion=1 merge=1
n=3 quyi=3 insertion=3 merge=3
n=4 quyi=5 insertion=6 merge=5
n=5 quyi=7 insertion=10 merge=8
n=6 quyi=10 insertion=15 merge=11
n=7 quyi=13 insertion=21 merge=14
n=8 quyi=16 insertion=28 merge=17
```

Jadval nazariyani tasdiqlaydi. Quyi chegara (`quyi`) hech bir algoritmdan oshmaydi. Merge sort uni bir-ikkita taqqoslash farq bilan quvib boradi (n = 8 da 17 ga 16), insertion sort esa kvadratik o'sadi (28 ga 16) va n kattalashgan sari ajralish kattalashadi. Bu o'lchovlar kichik n ga tegishli: o'sish tartibi haqidagi xulosa uchun isbot kerak, jadval emas.

### Chegara nimani aytmaydi

- **Faqat taqqoslash modeli.** Counting, radix va bucket sort (26-dars) kalit tuzilishidan foydalanadi va bu chegaradan tashqarida. Ular chiziqli vaqt beradi, lekin kalit haqida qo'shimcha farazga muhtoj (butun son, cheklangan diapazon).
- **Eng yomon va o'rtacha holat.** Chegara kirishlar ichida eng yomoni uchun. Hamma n! kirish teng ehtimolli bo'lsa, o'rtacha holat uchun ham shu tartib to'g'ri: ikkilik daraxtda barglarning o'rtacha chuqurligi log2(barglar soni) dan kam bo'lmaydi.
- **Aniq kirish emas.** Saralangan massivni taqqoslashning bir marta o'tishi bilan tekshirib, O(n) da tugatish mumkin: decision tree'ning sayoz bargi. Bu adaptiv algoritmlar (22- va 25-dars) ishlatadigan imkoniyat. Chegara "hamma kirishlarda tez" bo'lishi mumkin emasligini aytadi.
- **Faqat turli elementlar emas.** Takrorlanuvchi qiymatlar ko'p bo'lsa, barglar soni n! dan kam, chegara pasayadi. 24-darsdagi 3-way partition shu kuzatishdan foydalanadi.

### JS'da kafolatlar

Array.prototype.sort bilan ishlaganda quyidagi kafolatlar bor (MDN va ECMA-262 bo'yicha):

- Saralash joyida (in place) bajariladi va o'sha massivga havolani qaytaradi. Nusxa kerak bo'lsa `[...arr].sort(...)` yoki `toSorted`.
- `compareFn` berilmasa, elementlar satrga aylantirilib UTF-16 kod birliklari bo'yicha solishtiriladi. Shuning uchun `[10, 9, 1, 100]` ning default saralashi `[1, 10, 100, 9]`.
- `undefined` elementlar `compareFn`ga berilmaydi va oxiriga o'tadi, bo'sh joylar (holes) ulardan ham keyin.
- Saralash barqaror. Vaqt va xotira murakkabligini esa MDN kafolatlamaydi: bu implementatsiyaga bog'liq. V8'da TimSort (25-dars).

```ts run
const nums = [10, 9, 1, 100, 25];
console.log([...nums].sort().join(" "));
console.log([...nums].sort((a, b) => a - b).join(" "));

const withHoles: (number | undefined)[] = [3, undefined, 1, 2];
const sorted = withHoles.sort((a, b) => (a as number) - (b as number));
console.log(sorted.map(String).join(" "));

// Faqat true/false qaytaradigan comparator: consistent emas
const bad = (a: number, b: number) => (a > b ? 1 : 0);
console.log(bad(1, 2), bad(2, 1));
```

```text
1 10 100 25 9
1 9 10 25 100
1 2 3 undefined
0 1
```

Oxirgi qator nuqsonni ko'rsatadi: `bad(1, 2)` ham, `bad(1, 1)` ham 0, ya'ni "1 2 dan oldin" degan javob umuman yo'q. Antisimmetriya buzilgan, shuning uchun bunday comparator bilan natija implementatsiyaga bog'liq.

## Misol: saralash natijasini tekshiruvchi

Saralash kodini yozganda uni sinash uchun avval to'g'ri natija nima ekanini aniq yozib olish foydali. Stress-test (8-dars) aynan shunday ishlaydi: tasodifiy kirish, o'zingizning saralashingiz, tekshiruvchi. Tekshiruvchi uchta narsani tekshiradi: permutatsiya, tartib, barqarorlik.

### Mashq: barqaror saralash tekshiruvchisi

Starter faqat kalitlar kamaymasligini tekshiradi. Shu bilan u barqarorlik buzilganini ham, yozuv yo'qolgan yoki takrorlanganini ham sezmaydi.

```ts run
type Rec = { key: number; id: number };

function isStableSorted(input: Rec[], output: Rec[]): boolean {
  // Hozir faqat kalitlar kamaymasligini tekshiradi
  for (let i = 1; i < output.length; i++) {
    if (output[i - 1].key > output[i].key) return false;
  }
  return true;
}

const input: Rec[] = [{ key: 2, id: 0 }, { key: 1, id: 1 }, { key: 2, id: 2 }];
console.log(isStableSorted(input, [input[1], input[2], input[0]]));
```

```ts test
const mk = (keys: number[]): Rec[] => keys.map((key, id) => ({ key, id }));
const base = mk([2, 1, 2]);
check("barqaror to'g'ri natija", () => isStableSorted(base, [base[1], base[0], base[2]]) === true);
check("teng kalitlar o'rin almashgan: barqaror emas", () => isStableSorted(base, [base[1], base[2], base[0]]) === false);
check("kalitlar kamayadi: saralanmagan", () => isStableSorted(base, [base[0], base[1], base[2]]) === false);
check("yozuv yo'qolgan", () => isStableSorted(base, [base[1], base[0]]) === false);
check("yozuv takrorlangan, boshqasi yo'q", () => isStableSorted(base, [base[1], base[0], base[0]]) === false);
check("kalit o'zgartirilgan yozuv", () => isStableSorted(base, [{ key: 1, id: 1 }, { key: 2, id: 0 }, { key: 3, id: 2 }]) === false);
check("bo'sh massiv", () => isStableSorted([], []) === true);
check("200 000 yozuv: barqaror saralash tez tekshiriladi", () => {
  const n = 200000;
  const big = mk(Array.from({ length: n }, (_, i) => (i * 7919) % 1000));
  const out = [...big].sort((x, y) => x.key - y.key);
  const start = Date.now();
  const ok = isStableSorted(big, out);
  return ok && Date.now() - start < 1000;
});
```

Yechim `output` bo'ylab bir o'tishda uchta narsani tekshiradi. `seen` massivi har `id` bir martadan ko'p uchramasligini kafolatlaydi, uzunliklar teng bo'lgani uchun bu permutatsiya ekanini isbotlaydi. `rec.key !== input[rec.id].key` yozuv o'zgartirilmaganini tekshiradi. Barqarorlik: qo'shni juftlikda kalit teng bo'lsa, `id` o'sishi shart. Tartib tranzitiv bo'lgani uchun faqat qo'shni juftliklarni ko'rish yetarli. Oxirgi test o'rnatilgan `sort`ning natijasini beradi: u barqaror, demak `true` qaytishi kerak. Bu bilan ham tekshiruvchi sinaladi, ham ECMAScript 2019 kafolati.

## Qachon qo'llamaslik kerak

Saralash qimmat: eng yaxshi holatda ham O(n log n) va hamma elementni ko'rish. Ko'p masalada to'liq tartib kerak emas.

- **Faqat minimum, maksimum yoki top-k kerak bo'lsa.** Minimum O(n) da topiladi. Top-k uchun heap (48-dars) O(n log k), k-chi element uchun quickselect (27-dars) o'rtacha O(n). Hammasini saralash ortiqcha ish.
- **Faqat mavjudlik yoki takrorlanishni bilish kerak bo'lsa.** Set yoki hash table (14-dars) o'rtacha O(1) da javob beradi. Takrorlarni topish uchun saralash O(n log n), Set esa O(n).
- **Ma'lumot oqimda kelsa va tartib doim kerak bo'lsa.** Har yangi elementdan keyin qayta saralash n^2 ga olib keladi. Balanslangan daraxt (45-dars) yoki heap'ga ma'lumotlarni tartibda ushlab turish mos.
- **Kalit kichik diapazonli butun son bo'lsa.** Taqqoslashli saralashni ishlatish ortiqcha: counting sort (26-dars) chiziqli vaqt beradi.
- **Massiv deyarli saralangan bo'lsa.** Umumiy maqsadli saralash ham ishlaydi, lekin adaptiv algoritm (insertion sort, TimSort) tezroq. JS'ning o'rnatilgan `sort`i aynan shunday.
- **Kichik n.** n = 5 da murakkab algoritm va oddiy insertion sort orasidagi farq o'lchanmaydi. O'rnatilgan `sort` qulay va yetarli.

Va yana bir tuzoq: `sort` o'zgartiruvchi (mutating) metod. Massiv boshqa joyda ishlatilsa, uni nusxalab saralang.

## Intervyuda

Saralash intervyuda ikki ko'rinishda keladi: bevosita nazariy savol va saralash orqali yechiladigan masala.

Nazariy savollar odatda shunday:

- "Nega taqqoslashli saralash n log n dan tez bo'lmaydi?" Javob: decision tree, n! barg, balandlik kamida log2(n!). Isbotni uch gapda ayta olish kerak.
- "Bu algoritm barqarormi?" va "barqarorlik qayerda kerak?" Ko'p kalitli saralash va oldingi tartibni saqlash.
- "Qaysi saralash in-place?" va "qo'shimcha xotira qancha?" Jadvalni bilish.
- "JS'da `[10, 9, 1].sort()` nima qaytaradi?" Default tartib satr bo'yicha: `[1, 10, 9]`. Bu juda tez-tez beriladigan savol.

Saralash orqali yechiladigan klassik masalalar (nomi bilan): "Merge Intervals", "Meeting Rooms", "Largest Number", "Sort Colors", "Top K Frequent Elements", "Kth Largest Element in an Array". Ko'pining g'oyasi: "saralab qo'ying, keyin yaqin elementlar yonma-yon bo'ladi".

Tez-tez qilinadigan xatolar:

- `(a, b) => a - b` ni sonlar uchun to'g'ri ishlatib, satrlarga yoki NaN bo'lishi mumkin qiymatlarga qo'llash. Overflow bo'lishi mumkin bo'lgan katta sonlar uchun (a < b ? -1 : a > b ? 1 : 0) xavfsizroq.
- Comparator'ga boolean qaytarish (yuqoridagi `a > b`).
- O'rnatilgan `sort`ning murakkabligi haqida "O(n log n) kafolatlangan" deyish. Spetsifikatsiya buni kafolatlamaydi, amalda esa V8 TimSort.
- Saralashni O(n log n) deb hisoblab, ichida satr taqqoslash yoki murakkab comparator narxini qo'shmaslik: satrlar uchun har taqqoslash O(uzunlik).

## Xulosa

- Saralash chiqishi kirishning permutatsiyasi bo'lishi va kalit bo'yicha tartiblangan bo'lishi shart; comparator consistent (reflexive, simmetrik, tranzitiv) bo'lmasa natija implementation-defined.
- Barqarorlik teng kalitli elementlarning nisbiy tartibini saqlaydi va ko'p kalitli saralashni soddalashtiradi: eng kam muhim kalit birinchi, eng muhimi oxirgi. `Array.prototype.sort` ECMAScript 2019 dan beri barqaror.
- Algoritmlar vaqt, qo'shimcha xotira, barqarorlik va adaptivlik bo'yicha taqqoslanadi; uchalasini (tez, in-place, barqaror) birdan beradigan oddiy algoritm yo'q.
- Comparison model'da decision tree n! bargga ega, balandligi kamida log2(n!) = Omega(n log n): taqqoslashli saralash bundan tez bo'lmaydi. Chegara faqat taqqoslash modeliga tegishli: counting va radix sort undan tashqarida (26-dars).
- Chegara eng yomon kirish haqida: adaptiv algoritmlar yaxshi kirishda O(n) ishlashi mumkin.
- Saralash har doim kerak emas: top-k, minimum, mavjudlik va oqim masalalarida boshqa tuzilma arzonroq.
