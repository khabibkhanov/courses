---
n: 31
slug: comparator
title: "Comparator va kalit bo'yicha saralash naqshlari"
summary: "Array.prototype.sort va comparator: standart tartib nega raqamlarni noto'g'ri saralaydi, comparator shartnomasi (ishorasi, anti-simmetriya, tranzitivlik), a - b va boolean qaytaruvchi comparator xatolari, ko'p kalitli tartib, stabillik va ikki bosqichli saralash, kalitni oldindan hisoblash (decorate-sort-undecorate) va comparator narxi."
duration: 55
sources:
  - id: mdn-array
    note: "Array.prototype.sort(): standart tartib (satrga aylantirish, UTF-16 kod birliklari), compareFn qaytaradigan qiymat ma'nosi, comparator xossalari (pure, anti-symmetric, transitive), stabillik (ES2019), 'Sorting with map' bo'limi va toSorted"
  - id: ecma262
    note: "Array.prototype.sort: undefined elementlar oxiriga qo'yilishi, stabil saralash talabi (ES2019) va izchil bo'lmagan comparator uchun natija implementatsiyaga bog'liqligi"
  - id: v8-sort
    note: "V8 blogi: comparator chaqiruvlari qimmatligi (foydalanuvchi kodi), saralashdan oldin va keyin ishlov berish (undefined'lar sanaladi), Chrome 70 / V8 7.0 da TimSort bilan stabil saralash"
quiz:
  - q: "[1, 30, 4, 21, 100000].sort() (comparator'siz) nimani qaytaradi?"
    options:
      - "[1, 4, 21, 30, 100000], chunki sort sonlarni o'sish bo'yicha joylaydi"
      - "[100000, 30, 21, 4, 1], chunki satrlar uzunligi bo'yicha kamayib boradi"
      - "[1, 4, 30, 21, 100000], chunki satrlar avval uzunligi bo'yicha solishtiriladi"
      - "[1, 100000, 21, 30, 4], chunki sonlar satrga aylantirilib solishtiriladi"
    answer: 3
    explain: "Standart saralash elementlarni satrga aylantiradi: '1', '30', '4', '21', '100000'. Satrlar belgima-belgi solishtiriladi: '1' va '100000' birinchi belgisi '1' (hammadan kichik), keyin '21' ('2'), '30' ('3'), '4' ('4'). Qisqa '1' o'zining davomi '100000' dan oldin keladi. Sonli tartib uchun (a, b) => a - b kerak."
  - q: "arr.sort((a, b) => a > b) nega xato (qaytarilgan qiymat true/false)?"
    options:
      - "a < b holatida ham 0 qaytadi: 'kichik' va 'teng' aralashib, natija ishonchsiz bo'ladi"
      - "sort boolean qaytaradigan comparator'ni qabul qilmaydi va darhol TypeError tashlaydi"
      - "> operatori satrlarni solishtira olmaydi, shuning uchun satrli massivda false qaytadi"
      - "Xato yo'q: true 1 ga, false 0 ga aylanadi, shu ikki qiymat saralashga yetarli"
    answer: 0
    explain: "compareFn manfiy, nol yoki musbat son qaytarishi kerak. true 1 ga, false 0 ga aylanadi: 'a oldin' ('manfiy') holati umuman yo'q, shuning uchun cmp(a, b) = 0 va cmp(b, a) = 1 bo'lib qoladi. MDN bunday comparator ishonchli saralamasligini aytadi. Xato yashirin: ba'zi dvigatel va uzunliklarda tasodifan to'g'ri ishlab, boshqasida buziladi."
  - q: "Xodimlarni avval bo'lim (dept), har bir bo'lim ichida ism (name) bo'yicha saralash kerak. Stabil sort bor, lekin faqat bitta kalit bo'yicha comparator yozasiz. Ikki marta saralash tartibi qaysi?"
    options:
      - "Avval dept, keyin name bo'yicha: birinchi qo'llangan kalit asosiy bo'lib qoladi"
      - "Tartib farq qilmaydi: stabil sort ikkala kalitni ham baribir saqlab qoladi"
      - "Avval name, keyin dept bo'yicha: stabillik name tartibini saqlaydi"
      - "Bu usul ishlamaydi: ikkinchi saralash birinchisining tartibini to'liq yo'qotadi"
    answer: 2
    explain: "Oxirgi saralash asosiy kalit bo'lishi kerak. Stabil sort teng kalitli (bir xil dept) elementlarning oldingi tartibini (name bo'yicha) saqlaydi. Teskari tartibda name bo'yicha oxirgi saralash dept tartibini buzadi. ES2019 dan beri sort stabil, shuning uchun bu usul ishlaydi; bitta comparator (a, b) => cmpDept || cmpName esa bitta o'tishda xuddi shuni beradi."
  - q: "n = 100000 ta versiya satrini saralaymiz, comparator har chaqiruvda ikkala satrni split va Number bilan qayta tahlil qiladi. Kalitni oldindan hisoblash (decorate-sort-undecorate) nimani yaxshilaydi?"
    options:
      - "Taqqoslashlar soni n log n dan n ga tushadi, chunki kalitlar tayyor turadi"
      - "Kalit hisoblash O(n log n) dan O(n) ga tushadi, taqqoslashlar soni o'zgarmaydi"
      - "Saralash stabil bo'lib qoladi, chunki teng kalitlar o'z indeksini saqlaydi"
      - "Xotira sarfi kamayadi, chunki satrlar o'rniga ixcham sonli kalitlar qoladi"
    answer: 1
    explain: "Saralash n log n marta taqqoslaydi va har taqqoslashda ikkita kalitni qayta hisoblasa, kalit hisobi ham n log n marta bo'ladi. Oldindan bir marta hisoblansa n marta. Taqqoslashlar soni algoritmga bog'liq, kalitga emas. Qo'shimcha massiv uchun O(n) xotira kerak (xotira kamaymaydi, oshadi). Stabillik algoritm xossasi."
  - q: "arr.sort(() => Math.random() - 0.5) aralashtirish uchun nega yaxshi emas?"
    options:
      - "Math.random() 0 qaytarmaydi, shuning uchun ayirma musbat tomonga og'ib ketadi"
      - "sort asl massivni o'zgartirmaydi, shuning uchun aralashtirilgan nusxa yo'qoladi"
      - "Aslida yaxshi usul: har juftlik tasodifiy solishtirilgani uchun taqsimot bir tekis"
      - "Comparator izchil emas, shuning uchun natija bir tekis taqsimlanishi kafolatsiz"
    answer: 3
    explain: "ECMA-262 izchil bo'lmagan comparator uchun natijani implementatsiyaga qoldiradi. Algoritm taqqoslash natijalari o'zgarmaydi deb ishlaydi: bir juftning natijasi tasodifiy bo'lsa, ba'zi o'rinlashuvlar boshqalardan ko'ra ko'proq chiqadi. Fisher-Yates O(n) vaqtda barcha n! o'rinlashuvni teng ehtimol bilan beradi. Math.random() 0 qaytarsa ham muammo shu emas."
  - q: "Mahsulotlarni narx bo'yicha kamayish, narxlari teng bo'lsa nom bo'yicha o'sish tartibida saralash kerak. Qaysi comparator to'g'ri?"
    options:
      - "(a, b) => b.price - a.price || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)"
      - "(a, b) => a.price - b.price || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)"
      - "(a, b) => b.price - a.price && (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)"
      - "(a, b) => (b.price - a.price) + (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)"
    answer: 0
    explain: "|| zanjiri birinchi nol bo'lmagan natijani qaytaradi: narx teng bo'lsagina (farq 0, ya'ni false) nom taqqoslanadi. b.price - a.price kamayish tartibini beradi. a.price - b.price bilan boshlangan variant narxni o'sish tartibida saralaydi. && teng narxda 0 qaytaradi va nomni umuman hisobga olmaydi. + esa narx farqiga -1, 0 yoki 1 qo'shadi va tartibni buzishi mumkin (farq kichik bo'lsa nom natijani o'zgartiradi)."
task:
  title: "Versiya satrlarini saralash"
  prompt: |
    Versiyalar nuqta bilan ajratilgan sonlar ko'rinishida satr sifatida berilgan: `"1.10"`, `"2"`, `"1.2.1"`. `sortVersions(versions)` funksiyasi yangi massiv qaytarsin: versiyalar o'sish tartibida, komponentlar son sifatida solishtiriladi (`1.9` < `1.10`). Komponenti yetishmasa 0 deb olinadi: `"1.2"` va `"1.2.0"` teng. Teng versiyalar boshlang'ich tartibini saqlasin (stabillik). Kirish massivini o'zgartirmang.

    Cheklovlar: 0 <= versions.length <= 50000, har bir satr 1-5 ta komponent, har komponent 0 dan 10^6 gacha butun son (yetakchi nollarsiz).

    Misollar:
    - `sortVersions(["1.10", "1.9", "1.2.1", "1.2"])` -> `["1.2", "1.2.1", "1.9", "1.10"]`
    - `sortVersions(["1.0.0", "1.0", "1"])` -> `["1.0.0", "1.0", "1"]` (hammasi teng, tartib saqlanadi)
    - `sortVersions([])` -> `[]`
  lang: ts
  starter: |
    function sortVersions(versions: string[]): string[] {
      // Hozir satr sifatida saralaydi: "1.10" < "1.9" chiqadi
      return versions.slice().sort();
    }

    console.log(JSON.stringify(sortVersions(["1.10", "1.9", "1.2.1", "1.2"])));
  solution: |
    function sortVersions(versions: string[]): string[] {
      const decorated = versions.map((text, index) => ({
        text,
        index,
        parts: text.split(".").map(Number),
      }));
      decorated.sort((a, b) => {
        const length = Math.max(a.parts.length, b.parts.length);
        for (let i = 0; i < length; i++) {
          const left = a.parts[i] ?? 0;
          const right = b.parts[i] ?? 0;
          if (left !== right) return left < right ? -1 : 1;
        }
        return a.index - b.index;
      });
      return decorated.map((item) => item.text);
    }

    console.log(JSON.stringify(sortVersions(["1.10", "1.9", "1.2.1", "1.2"])));
  solutionNotes: |
    - Standart `sort()` satr bo'yicha saralaydi: `"1.10"` `"1.9"` dan oldin keladi. Komponentlarni songa aylantirib, ketma-ket solishtiramiz; yetishmagan komponent 0.
    - Kalitni (`parts`) har bir versiya uchun bir marta hisoblaymiz (decorate-sort-undecorate): comparator ichida `split` va `Number` ni qayta chaqirmaymiz. Kalit hisoblashlari O(n) marta, taqqoslashlar O(n log n).
    - Comparator ishorani aniq qaytaradi (`-1`, `1`, `0`): ayirishdan foydalanmaymiz, chunki bu yerda ayirish ham ishlardi, lekin umumiy qoida sifatida `<` va `>` xavfsizroq. Teng versiyalarda `a.index - b.index` stabillikni ochiq kafolatlaydi (ES2019 dan beri `sort` o'zi ham stabil).
    - `versions.map(...)` yangi massiv yaratadi, shuning uchun kirish o'zgarmaydi. Murakkablik: O(n log n * m) vaqt (m komponentlar soni), O(n * m) xotira.
  checklist:
    - "1.9 < 1.10 kabi sonli tartib ishlaydi"
    - "Komponenti yetishmagan versiya 0 bilan to'ldirilib solishtiriladi"
    - "Teng versiyalar boshlang'ich tartibini saqlaydi"
    - "Kirish massivi o'zgarmaydi"
    - "50000 ta versiyada tez ishlaydi"
---

## Muammo

Mahsulot katalogini narxi bo'yicha saralash kerak. Birinchi urinish:

```ts
const prices = [1, 30, 4, 21, 100000];
prices.sort(); // [1, 100000, 21, 30, 4]
```

Natija sonli tartibda emas. Bu xato emas, `sort` ning ta'rifi: standart tartibda elementlar satrga aylantiriladi va UTF-16 kod birliklari bo'yicha solishtiriladi (MDN shu misolning o'zini keltiradi). `"100000"` `"21"` dan oldin keladi, chunki `"1" < "2"`.

Yechim: comparator funksiya berish. U ham tuzoqlarga boy. `(a, b) => a > b` yozish mumkin, lekin u noto'g'ri. `(a, b) => a.price - b.price` Infinity va NaN bilan buziladi. Ko'p kalitli tartib kerak bo'lganda ("avval bo'lim, keyin maosh kamayishi, keyin ism") comparator tez o'qib bo'lmas holga keladi. Va nihoyat, n = 100 000 elementni saralaganda comparator n log2 n ≈ 1.7 * 10^6 marta chaqiriladi: agar har chaqiruvda qimmat hisoblash bo'lsa, vaqt sezilarli bo'ladi. V8 blogi ham shuni eslatadi: dinamik tillarda taqqoslash ko'pincha xotira operatsiyasidan bir tartib qimmatroq, chunki foydalanuvchi kodini chaqiradi.

Bu darsda comparator nima ekanini, uning shartnomasini, ko'p kalitli tartib naqshlarini, stabillik bilan ikki bosqichli saralashni va kalitni oldindan hisoblashni ko'ramiz. Algoritmning o'zi (merge sort, TimSort) 23-25-darslarda, stabillik ta'rifi va taqqoslash modeli 21-darsda ko'rilgan.

## Asosiy g'oya

### Comparator nima

`arr.sort(compareFn)` har bir juft element uchun `compareFn(a, b)` ni chaqiradi. Qaytarilgan son ma'nosi (MDN):

- manfiy: `a` `b` dan oldin turishi kerak,
- musbat: `a` `b` dan keyin turishi kerak,
- nol (yoki `NaN`): ular teng deb hisoblanadi, tartibi saqlanadi.

Oddiy yodlash qoidasi: `(a, b) => a - b` sonlarni o'sish tartibida saralaydi. Tartibni teskari qilish uchun argumentlarni almashtiramiz: `(a, b) => b - a`.

Comparator'ning vazifasi tartibni aniqlash: "qaysi biri oldin keladi". Qanday saralash algoritmi ishlatilishi uning ishi emas.

### Comparator shartnomasi

Saralash algoritmi comparator'dan ma'lum xossalarni kutadi. MDN ularni shunday sanaydi:

- **Toza (pure):** comparator elementlarni yoki tashqi holatni o'zgartirmaydi.
- **Izchil:** bir xil juftga bir xil natija beradi.
- **Refleksiv:** `cmp(a, a) === 0`.
- **Anti-simmetrik:** `cmp(a, b)` va `cmp(b, a)` ikkalasi nol yoki ishoralari qarama-qarshi.
- **Tranzitiv:** `cmp(a, b) <= 0` va `cmp(b, c) <= 0` bo'lsa, `cmp(a, c) <= 0`.

Bu shartlar bajarilgan comparator "to'liq oldindan tartib" (total preorder) beradi: elementlarni teng guruhlarga ajratib, guruhlarni to'g'ri chiziqqa tizadi. Buzilsa, ECMA-262 natijani implementatsiyaga qoldiradi (implementation-defined): xato tashlamasligi ham, saralanmagan massiv qaytarishi ham mumkin, va dvigatel yoki versiya o'zgarsa o'zgaradi. Xato jimgina o'tib ketadi: shu sababli uni ishga tushirib ko'rib topib bo'lmaydi, shartnomani tekshirish kerak.

Shartnoma tekshiruvi kichik namunada oson: barcha juftliklar uchun anti-simmetriya, barcha uchliklar uchun tranzitivlikni sanaymiz. Quyidagi kod shuni qiladi va bir nechta comparator'ni sinaydi.

### Odatiy buzilishlar

- **Boolean qaytarish:** `(a, b) => a > b`. `true` 1 ga, `false` 0 ga aylanadi, manfiy qiymat hech qachon chiqmaydi. `cmp(a, b) = 0` va `cmp(b, a) = 1` kabi anti-simmetriyaga zid juftlar paydo bo'ladi.
- **`NaN`:** `a - b` ning argumentlaridan biri `NaN` bo'lsa, natija `NaN`, ya'ni "teng". `NaN` hamma bilan teng, boshqa elementlar esa o'zaro teng emas: tranzitivlik buziladi (`1 = NaN`, `NaN = 3`, lekin `1 < 3`). Saralashdan oldin `NaN` ni olib tashlang yoki aniq qoida belgilang.
- **Cheksizlik:** `Infinity - Infinity` ham `NaN`.
- **Tasodifiy comparator:** `() => Math.random() - 0.5` izchil emas; aralashtirish uchun noto'g'ri vosita (Fisher-Yates 85-darsda).
- **Tosh-qaychi-qog'oz:** tsiklik "kim yutadi" munosabati tranzitiv emas, uni saralab bo'lmaydi.
- **Toza emas:** comparator ichida hisoblagichni o'zgartirish (`calls++`) tashqi holatga ta'sir qiladi. Hisoblagich faqat o'lchash uchun mumkin, natijaga ta'sir qilmasa.

### `a - b` qachon xavfsiz

Chekli `Number`lar uchun `a - b` ishorasi to'g'ri ishlaydi (kichik farqlar ham 0 ga yumaloqlanmaydi: IEEE 754 da `a - b = 0` faqat `a == b` bo'lganda chiqadi). Muammolar: `NaN`, bir xil ishorali `Infinity`lar va `BigInt` (u `Number` qaytarmaydi). Umumiy, xavfsiz shakl: `a < b ? -1 : a > b ? 1 : 0`. Satrlar uchun ayirish umuman ma'noga ega emas: shu shakl ishlatiladi yoki `localeCompare` (inson tili tartibi uchun: MDN ASCII bo'lmagan harflar uchun uni tavsiya etadi).

## Chuqurroq: ko'p kalitli tartib, stabillik va kalit narxi

### Ko'p kalitli tartib

Birinchi kalit teng bo'lsa, ikkinchisini ko'ramiz. Natija `0` bo'lsa JavaScript `||` keyingi ifodani hisoblaydi, shuning uchun zanjir yaxshi ishlaydi:

```ts
(a, b) => cmpDept(a, b) || b.salary - a.salary || cmpName(a, b)
```

Bu "avval bo'lim o'sish, keyin maosh kamayish, keyin ism o'sish". Har bir bo'lakni aniq yozing: kamayish uchun argumentlar almashgan. `NaN` ham `||` da noto'g'ri (falsy) qiymat, shuning uchun u zanjirni keyingi kalitga o'tkazib yuboradi: bu holat `NaN` kalitlarni jimgina yutadi.

### Stabillik va ikki bosqichli saralash

Stabil saralash teng kalitli elementlarning dastlabki tartibini saqlaydi. ES2019 dan beri spetsifikatsiya `Array.prototype.sort` stabil bo'lishini talab qiladi (MDN va V8 blogi: V8 7.0 / Chrome 70 dan TimSort bilan). Shuning uchun ikki bosqichli saralash ishlaydi: avval ikkinchi darajali kalit bo'yicha, so'ng asosiy kalit bo'yicha saralang. Oxirgi saralash asosiy kalit bo'ladi, stabillik esa avvalgi tartibni teng guruhlar ichida saqlaydi. Bitta murakkab comparator o'rniga ikkita oddiy comparator, lekin ikki marta O(n log n).

### Kalitni oldindan hisoblash

Agar kalit qimmat hisoblansa (versiyani tahlil qilish, sanani parse qilish, satrni normallash), uni comparator ichida har chaqiruvda hisoblash n log n marta tahlil qilish demak. MDN "Sorting with map" bo'limida shuni tavsiya qiladi: har bir elementdan bir marta kalit chiqaramiz, kalit bo'yicha saralaymiz, keyin asl elementlarni qaytaramiz. Buni decorate-sort-undecorate (Schwartzian transform) deyiladi:

1. **decorate:** `items.map(item => ({ item, key: computeKey(item) }))`.
2. **sort:** `decorated.sort((a, b) => compareKeys(a.key, b.key))`.
3. **undecorate:** `decorated.map(d => d.item)`.

Kalit hisoblashlari O(n) marta (n log n o'rniga). Taqqoslashlar soni o'zgarmaydi, lekin har biri arzonlashadi. Qo'shimcha xotira O(n).

### Boshqa nozik joylar

- **`undefined` elementlar** comparator chaqirilmasdan oxirga o'tadi (MDN, ECMA-262; V8 ularni sanab, qolganlarni saralaydi). Comparator `undefined` argument olmaydi.
- **Joyida o'zgartirish:** `sort` massivning o'zini o'zgartiradi va o'sha referensni qaytaradi. Asl massiv kerak bo'lsa `[...arr].sort(...)` yoki ES2023 `arr.toSorted(...)`. Nusxa olish O(n).
- **Komparator narxi:** saralash taqqoslashlari n log n; har birining narxi comparator'ga bog'liq. Kalitlar kichik butun sonlar bo'lsa taqqoslashsiz saralash (counting, radix, 26-dars) tezroq.

## Misol: shartnomani tekshirish va ko'p kalitli saralash

Birinchi kod: standart tartib va sonli tartib, uch comparator'ning shartnoma tekshiruvi (anti-simmetriya va tranzitivlik buzilishlari soni) va stabillik. Tekshiruv natijalari dvigatelga bog'liq emas, chunki `sort` ning ichki ishiga tayanmaydi.

```ts run
type Compare<T> = (a: T, b: T) => number;

function sign(x: number): number {
  return x > 0 ? 1 : x < 0 ? -1 : 0;
}

function audit<T>(cmp: Compare<T>, items: T[]): { antisymmetry: number; transitivity: number } {
  let antisymmetry = 0;
  let transitivity = 0;
  for (const a of items) {
    for (const b of items) {
      if (sign(cmp(a, b)) !== -sign(cmp(b, a))) antisymmetry++;
    }
  }
  for (const a of items) {
    for (const b of items) {
      for (const c of items) {
        if (sign(cmp(a, b)) <= 0 && sign(cmp(b, c)) <= 0 && sign(cmp(a, c)) > 0) transitivity++;
      }
    }
  }
  return { antisymmetry, transitivity };
}

const prices = [1, 30, 4, 21, 100000];
console.log(`standart: ${JSON.stringify([...prices].sort())}`);
console.log(`sonli: ${JSON.stringify([...prices].sort((a, b) => a - b))}`);

const samples = [3, 1, 2, 5, 4];
console.log(`a - b: ${JSON.stringify(audit((a: number, b: number) => a - b, samples))}`);
console.log(`a > b: ${JSON.stringify(audit((a: number, b: number) => Number(a > b), samples))}`);

const beats: Record<string, string> = { tosh: "qaychi", qaychi: "qogoz", qogoz: "tosh" };
const rockPaperScissors = (a: string, b: string): number => (a === b ? 0 : beats[a] === b ? -1 : 1);
console.log(`tosh-qaychi-qog'oz: ${JSON.stringify(audit(rockPaperScissors, ["tosh", "qaychi", "qogoz"]))}`);

type Order = { id: number; city: string };
const orders: Order[] = [
  { id: 1, city: "Toshkent" },
  { id: 2, city: "Samarqand" },
  { id: 3, city: "Toshkent" },
  { id: 4, city: "Buxoro" },
  { id: 5, city: "Samarqand" },
  { id: 6, city: "Toshkent" },
];
const byCity = [...orders].sort((a, b) => (a.city < b.city ? -1 : a.city > b.city ? 1 : 0));
console.log(`shahar bo'yicha, id'lar: ${byCity.map((o) => o.id).join(" ")}`);
```

```text
standart: [1,100000,21,30,4]
sonli: [1,4,21,30,100000]
a - b: {"antisymmetry":0,"transitivity":0}
a > b: {"antisymmetry":20,"transitivity":0}
tosh-qaychi-qog'oz: {"antisymmetry":0,"transitivity":3}
shahar bo'yicha, id'lar: 4 2 5 1 3 6
```

`a - b` uchun ikkala son nol: shartnoma bajarilgan. `a > b` (0 yoki 1 qaytaradi) uchun anti-simmetriya buzilishlari soni juftliklar bilan o'sadi: 5 elementdan 10 ta har xil juft bor va har birida `cmp(a, b)` va `cmp(b, a)` ishorasi mos emas (`0` va `1`), shu sababli 20 ta (tartiblangan) buzilish. Tosh-qaychi-qog'oz'da tranzitivlik buzilishlari bor. Oxirgi qatorda buyurtmalar shahar bo'yicha tartiblandi va bir xil shahar ichida id'lar o'sish tartibida qoldi (Buxoro: 4; Samarqand: 2, 5; Toshkent: 1, 3, 6): bu stabillik.

Endi ko'p kalitli tartib, ikki bosqichli saralash va kalitni oldindan hisoblash. Hisoblagich faqat o'lchash uchun ishlatiladi va natijaga ta'sir qilmaydi.

```ts run
type Employee = { name: string; dept: string; salary: number };

const cmpText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

const staff: Employee[] = [
  { name: "Aziza", dept: "QA", salary: 900 },
  { name: "Bobur", dept: "Dev", salary: 1200 },
  { name: "Dilnoza", dept: "Dev", salary: 1500 },
  { name: "Eldor", dept: "QA", salary: 900 },
  { name: "Farhod", dept: "Dev", salary: 1200 },
  { name: "Gulnora", dept: "Ops", salary: 1000 },
];

const oneComparator = [...staff].sort(
  (a, b) => cmpText(a.dept, b.dept) || b.salary - a.salary || cmpText(a.name, b.name),
);
console.log(`bitta comparator: ${oneComparator.map((e) => e.name).join(" ")}`);

// bir necha bosqich: avval ikkinchi darajali kalitlar, oxirida asosiy kalit (stabillik kerak)
const twoPass = [...staff]
  .sort((a, b) => cmpText(a.name, b.name))
  .sort((a, b) => b.salary - a.salary)
  .sort((a, b) => cmpText(a.dept, b.dept));
console.log(`uch bosqich:      ${twoPass.map((e) => e.name).join(" ")}`);
console.log(`bir xil natija: ${JSON.stringify(oneComparator) === JSON.stringify(twoPass)}`);

// kalitni oldindan hisoblash
let keyCalls = 0;
function parseVersion(text: string): number[] {
  keyCalls++;
  return text.split(".").map(Number);
}
function compareParts(a: number[], b: number[]): number {
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) {
    const left = a[i] ?? 0;
    const right = b[i] ?? 0;
    if (left !== right) return left < right ? -1 : 1;
  }
  return 0;
}

let state = 17;
const rnd = (): number => {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 4294967296;
};
const versions: string[] = [];
for (let i = 0; i < 2000; i++) {
  versions.push(`${Math.floor(rnd() * 5)}.${Math.floor(rnd() * 30)}.${Math.floor(rnd() * 30)}`);
}

keyCalls = 0;
const naive = [...versions].sort((a, b) => compareParts(parseVersion(a), parseVersion(b)));
const naiveCalls = keyCalls;

keyCalls = 0;
const decorated = versions
  .map((text) => ({ text, key: parseVersion(text) }))
  .sort((a, b) => compareParts(a.key, b.key))
  .map((d) => d.text);
const decoratedCalls = keyCalls;

console.log(`natijalar bir xil: ${JSON.stringify(naive) === JSON.stringify(decorated)}`);
console.log(`n = ${versions.length}: oldindan hisoblashda kalit hisoblashlari = ${decoratedCalls}`);
console.log(`comparator ichida hisoblash n dan ko'p: ${naiveCalls > versions.length} (kamida 2 * (n - 1) = ${2 * (versions.length - 1)}: ${naiveCalls >= 2 * (versions.length - 1)})`);
```

```text
bitta comparator: Dilnoza Bobur Farhod Gulnora Aziza Eldor
uch bosqich:      Dilnoza Bobur Farhod Gulnora Aziza Eldor
bir xil natija: true
natijalar bir xil: true
n = 2000: oldindan hisoblashda kalit hisoblashlari = 2000
comparator ichida hisoblash n dan ko'p: true (kamida 2 * (n - 1) = 3998: true)
```

Bitta comparator va uch bosqichli saralash bir xil natija berdi: stabillikka tayanib, har bosqichda faqat bitta kalit bilan ishladik (oxirgi bosqich asosiy kalit). Kalitni oldindan hisoblash natijani o'zgartirmadi, `parseVersion` esa n = 2000 marta chaqirildi. Comparator ichida hisoblashda har taqqoslashda ikki marta chaqiriladi, taqqoslashlar soni esa kamida n - 1 (saralashning pastki chegarasi), shuning uchun hisoblashlar kamida 2(n - 1) = 3998 ta; amalda ancha ko'p. Aniq soni dvigatelga bog'liq, shuning uchun uni emas, chegarani chiqardik.

### Mashq: versiya satrlarini saralash

`sortVersions(versions)` yangi massiv qaytarsin: versiyalar sonli tartibda (`1.9` < `1.10`), yetishmagan komponent 0, teng versiyalar boshlang'ich tartibda. Starter oddiy `sort()` ni chaqiradi, ya'ni satr tartibini beradi.

```ts run
function sortVersions(versions: string[]): string[] {
  // Hozir satr sifatida saralaydi: "1.10" < "1.9" chiqadi
  return versions.slice().sort();
}

console.log(JSON.stringify(sortVersions(["1.10", "1.9", "1.2.1", "1.2"])));
```

```ts test
function reference(a: string, b: string): number {
  const x = a.split(".").map(Number);
  const y = b.split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const left = x[i] ?? 0;
    const right = y[i] ?? 0;
    if (left !== right) return left < right ? -1 : 1;
  }
  return 0;
}
check("misol: 1.9 < 1.10 va 1.2 < 1.2.1", () =>
  JSON.stringify(sortVersions(["1.10", "1.9", "1.2.1", "1.2"])) === JSON.stringify(["1.2", "1.2.1", "1.9", "1.10"]));
check("teng versiyalar boshlang'ich tartibda qoladi", () =>
  JSON.stringify(sortVersions(["1.0.0", "1.0", "1"])) === JSON.stringify(["1.0.0", "1.0", "1"]));
check("bo'sh ro'yxat", () => sortVersions([]).length === 0);
check("bitta element va bir komponentli versiyalar", () =>
  JSON.stringify(sortVersions(["10", "9", "2"])) === JSON.stringify(["2", "9", "10"]));
check("kirish massivi o'zgarmaydi", () => {
  const input = ["3.1", "2.0", "2.10"];
  const copy = JSON.stringify(input);
  sortVersions(input);
  return JSON.stringify(input) === copy;
});
check("teng versiyalar orasida tartib saqlanadi (aralash)", () =>
  JSON.stringify(sortVersions(["2.0", "1.5", "2", "1.5.0", "2.0.0"])) === JSON.stringify(["1.5", "1.5.0", "2.0", "2", "2.0.0"]));
check("50000 ta tasodifiy versiya: tartiblangan, barqaror, tez", () => {
  let s = 31;
  const rnd = (): number => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const list: string[] = [];
  for (let i = 0; i < 50000; i++) {
    const parts = 1 + Math.floor(rnd() * 3);
    const nums: number[] = [];
    for (let j = 0; j < parts; j++) nums.push(Math.floor(rnd() * 6));
    list.push(nums.join("."));
  }
  const result = sortVersions(list);
  if (result.length !== list.length) return false;
  // har bir satrning asl indekslarini ketma-ket beramiz: bir xil satrlar almashtiriladi
  const queues = new Map<string, number[]>();
  list.forEach((text, index) => {
    const queue = queues.get(text);
    if (queue) queue.push(index);
    else queues.set(text, [index]);
  });
  const used = new Map<string, number>();
  const origin = result.map((text) => {
    const k = used.get(text) ?? 0;
    used.set(text, k + 1);
    const queue = queues.get(text);
    return queue === undefined ? -1 : (queue[k] ?? -1);
  });
  if (origin.includes(-1)) return false;
  for (let i = 1; i < result.length; i++) {
    const order = reference(result[i - 1], result[i]);
    if (order > 0) return false;
    if (order === 0 && origin[i - 1] > origin[i]) return false;
  }
  return true;
});
```

Tahlil: har bir satr uchun komponentlar massivi bir marta hisoblanadi, comparator esa tayyor kalitlar ustida ishlaydi. Teng versiyalarda `index` bo'yicha taqqoslash stabillikni ochiq ko'rsatadi (sort o'zi ham stabil, lekin bu qoida kodni o'qigan odamga niyatni aytadi).

## Qachon qo'llamaslik kerak

- **Kalitlar kichik butun sonlar.** Counting yoki radix sort (26-dars) taqqoslashsiz O(n + k) ishlaydi; comparator bilan n log n yetarli bo'lmasa, shu yo'lni ko'ring.
- **Faqat k-chi element yoki top-k kerak.** To'liq saralash ortiqcha: quickselect (27-dars) yoki heap (48-dars).
- **Ko'p marta o'zgaradigan to'plam.** Har o'zgarishdan keyin qayta saralash qimmat. Saralangan tartibni saqlaydigan struktura (balanslangan daraxt, heap) mos (43-47-darslar).
- **Ma'lumot allaqachon saralangan yoki deyarli saralangan.** TimSort (25-dars) bunday kirishda tez, lekin qo'shimcha saralash baribir ortiqcha ish; kerakmi, avval tekshiring.
- **Inson tili tartibi.** Ismlar yoki shahar nomlarini `<` bilan solishtirish kod birliklari tartibini beradi, bu alifbo tartibi emas. `localeCompare` yoki `Intl.Collator` kerak, ularning natijasi muhit (locale) ga bog'liq.
- **Izchil bo'lmagan "tartib".** Tsiklik yoki ba'zi juftlar taqqoslanmaydigan munosabat saralashga mos emas: topologik tartib (56-dars) kabi boshqa vosita kerak.
- **Qimmat kalit bilan comparator ichida hisoblash.** Kalitni oldindan hisoblamasdan n log n marta tahlil qilish ayniqsa katta massivda sezilarli: decorate-sort-undecorate ishlating.

## Intervyuda

Comparator intervyuda alohida masala emas, balki ko'p masalaning bir qismi: intervallarni saralash (30-dars), "eng katta son hosil qilish" uchun sonlarni satr sifatida tartiblash, "k ta eng chastotali" va "ismlarni bir nechta kalit bilan tartiblash". Tez-tez beriladigan savollar: "`[10, 9, 1].sort()` nima qaytaradi?", "comparator nima qaytarishi kerak?", "sort stabilmi?", "`(a, b) => a > b` nega xato?"

Masala nomlari: "Largest Number" (sonlarni qo'shib yozib eng kattasini yasash: comparator `b + a` va `a + b` satrlarini solishtiradi; uning tranzitivligini asoslash kerak), "Sort Characters By Frequency", "Custom Sort String", "Reorder Data in Log Files", "Meeting Rooms" turkumi (boshlanish bo'yicha saralash), "K Closest Points to Origin" (kalit: masofa kvadrati). Bunday masalalarda comparator yozishdan oldin kalitni aniqlang: nima bo'yicha, qaysi tartibda, teng bo'lsa nima.

Tavsiya: (1) tartibni og'zaki ayting ("avval narx kamayish, teng bo'lsa nom o'sish"), (2) comparator ishorasini aniq qaytaring (-1, 0, 1), (3) tranzitivlikni bir gap bilan asoslang, (4) `NaN`, bo'sh va teng elementlarni ayting, (5) kalit qimmat bo'lsa oldindan hisoblashni taklif qiling, (6) murakkablikni "n log n taqqoslash, har biri comparator narxi" deb ayting. Ko'p xatolar: `sort()` ni sonlarda comparator'siz ishlatish, boolean qaytarish, ayirishning `NaN` va `Infinity` da buzilishi, kirish massivini jimgina o'zgartirish (`sort` joyida ishlaydi).

## Xulosa

- `sort()` comparator'siz elementlarni satrga aylantirib UTF-16 tartibida saralaydi: `[1, 30, 4, 21, 100000]` natijasi `[1, 100000, 21, 30, 4]`. Sonlar uchun `(a, b) => a - b` yoki `a < b ? -1 : a > b ? 1 : 0`.
- Comparator manfiy, nol yoki musbat son qaytaradi va shartnomaga bo'ysunadi: toza, izchil, anti-simmetrik, tranzitiv. Boolean qaytarish, `NaN`, tasodifiy va tsiklik comparator natijani implementatsiyaga bog'liq qiladi.
- Ko'p kalitli tartib `||` zanjiri bilan yoziladi (`cmp1 || cmp2 || cmp3`); kamayish uchun argumentlar almashtiriladi.
- Saralash ES2019 dan stabil, shuning uchun ikki bosqichli saralash ishlaydi: avval ikkinchi darajali kalit, oxirgi bosqichda asosiy kalit.
- Kalit qimmat bo'lsa, uni oldindan bir marta hisoblang (decorate-sort-undecorate): kalit hisoblashlari O(n log n) dan O(n) ga tushadi, taqqoslashlar soni o'zgarmaydi.
- `sort` massivni joyida o'zgartiradi; asl massiv kerak bo'lsa nusxa yoki `toSorted`. `undefined` elementlar comparator chaqirilmasdan oxirga ketadi.
