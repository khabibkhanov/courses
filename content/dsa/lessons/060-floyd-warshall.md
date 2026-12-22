---
n: 60
slug: floyd-warshall
title: "Floyd-Warshall: barcha juftliklar uchun eng qisqa yo'l"
summary: "Barcha tugun juftliklari orasidagi eng qisqa masofalar: oraliq tugunlar to'plamini bittadan kengaytiruvchi DP, nega k sikli eng tashqarida bo'lishi shart, bitta matritsada joyida yangilash, yo'lni tiklash, manfiy sikl aniqlash va tranzitiv yopilish."
duration: 50
sources:
  - id: floyd
    note: "Original maqola (Algorithm 97): tugunlar orasidagi eng qisqa yo'llarni matritsa ustida bosqichma-bosqich hisoblash tartibi"
  - id: clrs
    note: "Barcha juftliklar uchun eng qisqa yo'llar bobi: oraliq tugunlar bo'yicha DP, yo'lni tiklash uchun predecessor matritsasi, tranzitiv yopilish"
  - id: cph
    note: "Floyd-Warshall bo'limi: uch sikl realizatsiyasi va qo'llanish chegaralari"
quiz:
  - q: "Floyd-Warshall'da d[i][j] = min(d[i][j], d[i][k] + d[k][j]) yangilanishi uchta ichma-ich sikl ichida. Qaysi sikl eng tashqarida bo'lishi shart va nega?"
    options:
      - "i sikli: har bir manbaning masofalari alohida to'liq hisoblab olinishi kerak"
      - "j sikli: nishon tugun bo'yicha guruhlansa, oraliq natijalar qayta ishlatiladi"
      - "Tartib farqsiz: uchala o'zgaruvchidan istalgani tashqarida bo'lsa ham to'g'ri"
      - "k sikli: ruxsat etilgan oraliq tugunlar to'plami bosqichma-bosqich kengayadi"
    answer: 3
    explain: "Har bir k da d matritsasi 'oraliq tugunlar {0..k-1} dan' ma'nosida to'liq bo'lishi kerak, aks holda d[i][k] va d[k][j] hali yakuniy bo'lmagan qiymat bilan ishlatiladi. k ichkarida bo'lsa, ba'zi yo'llar (masalan, ketma-ket oraliq tugunlar bo'yicha o'tadiganlar) topilmay qoladi. Tartib farqsiz emas: eng ko'p uchraydigan xato aynan shu."
  - q: "n = 500 tugunli grafda Floyd-Warshall nechta d[i][k] + d[k][j] hisoblaydi va xotirada nima saqlaydi?"
    options:
      - "n^3 = 125 000 000 ta qo'shish, n^2 = 250 000 ta son"
      - "n^2 = 250 000 ta qo'shish, n^2 ta son"
      - "n^3 ta qo'shish va n^3 ta son (har k uchun alohida matritsa)"
      - "n * m * log n ta qo'shish, n ta son"
    answer: 0
    explain: "Uchta sikl, har biri n marta: n^3 ta qo'shish. Joyida yangilash tufayli bitta n x n matritsa yetadi, ya'ni O(n^2) xotira. Har k uchun alohida matritsa kerak emas. n * m * log n ko'rinishidagi narx esa Dijkstra'ni n marta ishga tushirishga xos."
  - q: "Floyd-Warshall tugagach, d[3][3] = -2. Bu nimani bildiradi?"
    options:
      - "3-tugundan o'ziga eng qisqa yo'l -2 ekan, bu odatiy va to'g'ri natija"
      - "Kod xato: d[i][i] har qanday grafda 0 bo'lib qolishi shart"
      - "3 dan 3 ga qaytadigan vazni manfiy yo'l bor, ya'ni manfiy sikl mavjud ekan"
      - "Graf yo'naltirilmagan: yo'naltirilgan grafda d[i][i] manfiy bo'lolmaydi"
    answer: 2
    explain: "Manfiy sikl bo'lmasa d[i][i] = 0 qoladi (bo'sh yo'l). d[i][i] < 0 bo'lsa i tugundan boshlanib i ga qaytadigan vazni manfiy yo'l bor, ya'ni manfiy sikl. Shuning uchun diagonal manfiy sikl aniqlagichi. Buni oddiy eng qisqa yo'l deb qabul qilish eng qisqa yo'l tushunchasi buzilganini yashiradi."
  - q: "Floyd-Warshall'ni joyida (bitta matritsa) yangilash k-bosqich ichida nega xavfsiz?"
    options:
      - "k-satr va k-ustun o'zgarmaydi, chunki d[k][k] = 0"
      - "JavaScript massivi o'qilganda nusxasi beriladi"
      - "Hamma masofa manfiy emas, qiymatlar faqat kamayadi"
      - "Aslida xavfsiz emas, lekin xato juda kichik chiqadi"
    answer: 0
    explain: "k-satr va k-ustun bosqich davomida o'zgarmaydi (manfiy sikl yo'q bo'lsa d[k][k] = 0), shuning uchun eski va yangi matritsa ayni qiymatlarni o'qiydi. Manfiy bo'lmagan vazn shart emas, manfiy qirralar ham mumkin; muhimi manfiy sikl yo'qligi. Massiv nusxalanmaydi: joyida yangilash aynan bitta massivning o'zgarishi."
  - q: "10^5 tugunli va 3 * 10^5 qirrali siyrak grafda barcha juftliklar masofasi kerak. Floyd-Warshall muammosi nima?"
    options:
      - "Manfiy qirralarni umuman qabul qilmaydi"
      - "O(n^3) vaqt va O(n^2) xotira juda katta"
      - "Yo'naltirilgan grafda noto'g'ri ishlaydi"
      - "Eng qisqa yo'lning o'zini tiklab bo'lmaydi"
    answer: 1
    explain: "Floyd-Warshall'ning narxi qirralar soniga bog'liq emas, faqat n ga: n^3 va n^2. Katta siyrak grafda har tugundan Dijkstra yoki alohida so'rovlar yaxshiroq. Manfiy qirralar, yo'naltirilgan graf va yo'lni tiklash esa Floyd-Warshall uchun muammo emas."
  - q: "Floyd-Warshall'da INF sifatida 10^9 ni olib, int (32 bit) turida d[i][k] + d[k][j] ni tekshirmasdan qo'shsak, qanday xavf bor?"
    options:
      - "Hech qanday xavf yo'q: 10^9 + 10^9 int ichida sig'adi, natija doim to'g'ri"
      - "Manfiy qirra bilan INF + w < INF bo'lib, soxta yo'l paydo bo'lishi mumkin"
      - "INF + INF min shartini buzib, algoritmni cheksiz siklga tushirib qo'yadi"
      - "Yetib bo'lmaydigan juftliklar sababli d[i][i] qiymati manfiy bo'lib qoladi"
    answer: 1
    explain: "INF + manfiy son INF dan kichik bo'ladi, natijada 'yetib bo'lmaydi' juftlik soxta qiymat oladi (INF - 3 kabi). Bundan tashqari 32 bitli turda INF + INF overflow qilishi mumkin (2 * 10^9 < 2^31 - 1 hozircha sig'adi, lekin INF kattaroq bo'lsa yo'q). Yechim: d[i][k] va d[k][j] ikkalasi ham INF emasligini tekshirish. JS'da Infinity bilan bu o'z-o'zidan to'g'ri ishlaydi."
task:
  title: "Graf markazi: eng kichik eksentrisitetli shahar"
  prompt: |
    n ta shahar (0 dan n - 1 gacha) va ikki tomonlama yo'llar `roads` ro'yxati berilgan: har bir element `[u, v, w]` - u va v orasidagi uzunligi w (w >= 1) bo'lgan yo'l. Shaharning **eksentrisiteti** - undan boshqa shaharlarning eng uzog'igacha bo'lgan eng qisqa masofa. Eksentrisiteti eng kichik shaharni qaytaradigan `centerCity(n, roads)` funksiyasini yozing. Eksentrisiteti teng bo'lsa, eng kichik indeksni qaytaring. Hamma shaharlarga yetib boradigan shahar bo'lmasa (graf bog'lanmagan) `-1` qaytaring.

    Cheklovlar: 1 <= n <= 150, 0 <= roads.length <= 5000, 1 <= w <= 10^6. n = 1 bo'lsa javob 0.

    Misollar:
    - n = 5, roads = [[0,1,1],[1,2,1],[2,3,1],[3,4,1]] -> `2` (eksentrisiteti 2)
    - n = 3, roads = [[0,1,1],[1,2,1],[0,2,10]] -> `1` (0 ning eksentrisiteti 2, 1 niki 1)
    - n = 3, roads = [[0,1,5]] -> `-1` (2-shaharga hech kim yetmaydi)
  lang: ts
  starter: |
    function centerCity(n: number, roads: [number, number, number][]): number {
      const d: number[][] = [];
      for (let i = 0; i < n; i++) {
        d.push(new Array(n).fill(Infinity));
        d[i][i] = 0;
      }
      for (const [u, v, w] of roads) {
        if (w < d[u][v]) {
          d[u][v] = w;
          d[v][u] = w;
        }
      }
      // Sikllar tartibi noto'g'ri: k eng ichkarida
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          for (let k = 0; k < n; k++) {
            if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
          }
        }
      }
      let best = -1;
      let bestEcc = Infinity;
      for (let i = 0; i < n; i++) {
        const ecc = Math.max(...d[i]);
        if (ecc < bestEcc) {
          bestEcc = ecc;
          best = i;
        }
      }
      return best;
    }

    console.log(centerCity(5, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1]]));
  solution: |
    function centerCity(n: number, roads: [number, number, number][]): number {
      const d: number[][] = [];
      for (let i = 0; i < n; i++) {
        d.push(new Array(n).fill(Infinity));
        d[i][i] = 0;
      }
      for (const [u, v, w] of roads) {
        if (w < d[u][v]) {
          d[u][v] = w;
          d[v][u] = w;
        }
      }
      // k eng tashqarida: d[i][j] = oraliq tugunlari 0..k bo'lgan eng qisqa masofa
      for (let k = 0; k < n; k++) {
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < n; j++) {
            if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
          }
        }
      }
      let best = -1;
      let bestEcc = Infinity;
      for (let i = 0; i < n; i++) {
        let ecc = 0;
        for (let j = 0; j < n; j++) ecc = Math.max(ecc, d[i][j]);
        if (ecc < bestEcc) {
          bestEcc = ecc;
          best = i;
        }
      }
      return best;
    }

    console.log(centerCity(5, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1]]));
  solutionNotes: |
    - G'oya: Floyd-Warshall bilan hamma juftlik masofalarini topamiz, keyin har satrdagi maksimum (eksentrisitet) bo'yicha minimumni olamiz.
    - Starter xatosi: k sikli eng ichkarida. Shunda d[i][j] hali yakuniy bo'lmagan d[i][k] va d[k][j] bilan yangilanadi va uzun yo'llar topilmay qoladi.
    - Bog'lanmagan graf: ba'zi d[i][j] = Infinity, eksentrisitet Infinity bo'ladi; `ecc < bestEcc` Infinity uchun false, shuning uchun best = -1 qoladi.
    - Parallel yo'llar: faqat eng qisqasini saqlaymiz.
    - Murakkablik: vaqt O(n^3), xotira O(n^2).
  checklist:
    - "k sikli eng tashqarida"
    - "Parallel yo'llardan eng qisqasi olinadi"
    - "Bog'lanmagan graf uchun -1 qaytariladi"
    - "Eksentrisitet teng bo'lsa eng kichik indeks tanlanadi"
    - "n = 1 da 0 qaytadi"
---

## Muammo

Logistika xizmatida 400 ta ombor bor. Dispetcher har kuni minglab so'rov beradi: "A ombordan B omborga eng qisqa yo'l qancha?". Har so'rovda Dijkstra (58-dars) ishga tushirish mumkin, lekin so'rovlar soni million bo'lsa, ularning ko'pchiligi bir xil manbadan boshlanadi va ishning katta qismi takrorlanadi. Boshqa yondashuv: barcha 400 x 400 juftlik masofasini bir marta hisoblab, jadvalga yozib qo'yamiz. Keyin har so'rov jadvaldan bitta o'qish, O(1).

Jadvalni qanday to'ldirish mumkin? Uch variant va ularning narxi (n = 400 tugun, m = 3000 qirra):

```ts run
const n = 400;
const m = 3000;

// Har tugundan Bellman-Ford (59-dars): n marta O(n * m)
const bellmanFordAll = n * n * m;
// Har tugundan Dijkstra (58-dars): n marta O(m log n), manfiy qirra bo'lmasa
const dijkstraAll = Math.round(n * m * Math.log2(n));
// Floyd-Warshall: uchta sikl
const floyd = n * n * n;

console.log("Bellman-Ford n marta:", bellmanFordAll);
console.log("Dijkstra n marta:", dijkstraAll);
console.log("Floyd-Warshall:", floyd);
```

```text
Bellman-Ford n marta: 480000000
Dijkstra n marta: 10372627
Floyd-Warshall: 64000000
```

Bellman-Ford n marta eng qimmat. Dijkstra n marta siyrak grafda eng tez, lekin manfiy qirralarni qabul qilmaydi. Floyd-Warshall o'rtada, lekin uning kodi uchta sikl va bitta tenglamadan iborat, manfiy qirralarni ham qabul qiladi (manfiy sikl bo'lmasa) va narxi qirralar soniga bog'liq emas. Zich grafda (m ~ n^2) Dijkstra n marta ham O(n^3 log n) ga yetadi, shuning uchun Floyd-Warshall afzal. Bu darsda uning g'oyasini va nozik joylarini ko'ramiz.

## Asosiy g'oya

### Savolni o'zgartiramiz

"i dan j gacha eng qisqa yo'l" ni to'g'ridan-to'g'ri qidirish qiyin. Savolni cheklaymiz: **faqat 0, 1, ..., k - 1 raqamli tugunlarni oraliq tugun sifatida ishlatish mumkin bo'lsa** i dan j gacha eng qisqa yo'l qancha? i va j ning o'zi har qanday raqamli bo'lishi mumkin. Buni `d_k[i][j]` bilan belgilaymiz.

- k = 0: oraliq tugun ruxsat etilmagan, faqat to'g'ridan-to'g'ri qirra. `d_0[i][j]` = qirra vazni (yo'q bo'lsa Infinity, d[i][i] = 0).
- k dan k + 1 ga o'tish: k-tugunni ham oraliq sifatida ruxsat etamiz. i dan j gacha eng qisqa yo'l k-tugundan **o'tmaydi** (u holda javob `d_k[i][j]` o'zgarmaydi) yoki **bir marta o'tadi** (eng qisqa yo'lda tugun takrorlanmaydi, manfiy sikl yo'q deb). Ikkinchi holatda yo'l i -> k va k -> j qismlarga bo'linadi va ikkala qismda k oraliq tugun emas, demak ularning uzunligi `d_k[i][k]` va `d_k[k][j]`.

Shunday qilib:

`d_{k+1}[i][j] = min(d_k[i][j], d_k[i][k] + d_k[k][j])`

n marta (k = 0 dan n - 1 gacha) takrorlasak, hamma tugun oraliq sifatida ruxsat etiladi va `d_n` haqiqiy eng qisqa masofalarni beradi. Bu 59-darsdagi "k ta qirra" DP'ning o'rniga "k ta tugun" DP'si. Har holatda holat ikkita tugun va k dan iborat (n^3 holat), o'tish esa O(1) (ikki qiymatning minimumi): jami **O(n^3)**.

### Joyida yangilash

Kod har k uchun alohida n x n matritsa saqlamaydi, bitta matritsani o'zgartiradi:

```ts
for (let k = 0; k < n; k++)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
```

Joyida yangilash xavfsiz, chunki k-bosqich davomida k-satr va k-ustun o'zgarmaydi: `d[i][k]` yangilanishi `d[i][k] + d[k][k]` ga tayanadi, `d[k][k] = 0`, demak qiymat bir xil qoladi (manfiy sikl yo'q deb). Boshqacha aytganda, `d_k[i][k] = d_{k+1}[i][k]`, eski va yangi matritsa o'sha ikki o'rinda ustma-ust tushadi. Xotira O(n^2).

### Qo'lda bajarish

To'rt tugunli yo'naltirilgan graf: 0 -> 1 (3), 0 -> 3 (7), 1 -> 0 (8), 1 -> 2 (2), 2 -> 0 (5), 2 -> 3 (1), 3 -> 0 (2).

```mermaid
graph LR
    A["0"] -->|3| B["1"]
    A -->|7| D["3"]
    B -->|8| A
    B -->|2| C["2"]
    C -->|5| A
    C -->|1| D
    D -->|2| A
```

Kod har k dan keyin matritsani chiqaradi (`.` - Infinity). Qaysi katak o'zgargani ko'rinishi uchun faqat o'zgargan kataklar soni ham yoziladi.

```ts run
const n = 4;
const edges: [number, number, number][] = [
  [0, 1, 3], [0, 3, 7], [1, 0, 8], [1, 2, 2], [2, 0, 5], [2, 3, 1], [3, 0, 2],
];
const d: number[][] = [];
for (let i = 0; i < n; i++) {
  d.push(new Array(n).fill(Infinity));
  d[i][i] = 0;
}
for (const [u, v, w] of edges) d[u][v] = w;

const show = () => d.map((row) => row.map((x) => (x === Infinity ? "." : String(x)).padStart(2)).join(" "));

console.log("k boshlanishida:");
console.log(show().join("\n"));
for (let k = 0; k < n; k++) {
  let changed = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (d[i][k] + d[k][j] < d[i][j]) {
        d[i][j] = d[i][k] + d[k][j];
        changed++;
      }
    }
  }
  console.log(`k=${k} dan keyin (${changed} katak o'zgardi):`);
  console.log(show().join("\n"));
}
```

```text
k boshlanishida:
 0  3  .  7
 8  0  2  .
 5  .  0  1
 2  .  .  0
k=0 dan keyin (3 katak o'zgardi):
 0  3  .  7
 8  0  2 15
 5  8  0  1
 2  5  .  0
k=1 dan keyin (2 katak o'zgardi):
 0  3  5  7
 8  0  2 15
 5  8  0  1
 2  5  7  0
k=2 dan keyin (3 katak o'zgardi):
 0  3  5  6
 7  0  2  3
 5  8  0  1
 2  5  7  0
k=3 dan keyin (3 katak o'zgardi):
 0  3  5  6
 5  0  2  3
 3  6  0  1
 2  5  7  0
```

k = 0 da 0-tugun oraliq: 1 -> 0 -> 3 yo'li 8 + 7 = 15 va 2 -> 0 -> 1 yo'li 5 + 3 = 8 paydo bo'ladi, 3 -> 0 -> 1 esa 2 + 3 = 5. k = 1 da 1-tugun oraliq: 0 -> 1 -> 2 (3 + 2 = 5) va hokazo. Oxirgi matritsada hamma qiymat yakuniy. Masalan 0 dan 3 gacha d = 6: yo'l 0 -> 1 -> 2 -> 3 (3 + 2 + 1), to'g'ridan-to'g'ri qirra 7 bo'lsa ham. Yo'l faqat k = 2 bosqichida topildi: 0 -> 1 -> 2 allaqachon 5 ga teng edi (k = 1 da), keyin 2 oraliq bo'lganda 5 + 1.

## Chuqurroq: nozik joylar

### k sikli nega eng tashqarida

Bu eng ko'p uchraydigan xato. Invariant: k-bosqich boshlanganda `d[i][j]` oraliq tugunlari {0, ..., k - 1} bo'lgan eng qisqa masofa, **hamma** (i, j) uchun. k-bosqichda `d[i][k]` va `d[k][j]` ham shu ma'noda to'liq bo'lishi shart. k ichkarida bo'lsa, i va j ning har bir juftligi uchun hamma k o'tiladi, lekin `d[k][j]` hali boshqa oraliq tugunlarni hisobga olmagan bo'lishi mumkin. Mashqdagi starter shu xatoni qiladi. Tugunlari raqamlari aralash bo'lgan zanjirda (masalan 2 - 1 - 4 - 3 - 0) (i, j, k) tartibi ba'zi juftliklar uchun uzun yo'lni topolmaydi, chunki kerakli d[i][k] yoki d[k][j] o'sha paytda hali to'liq emas. Tartib to'g'ri bo'lganda esa tugunlarni qanday raqamlamaylik natija to'g'ri. Tartibi tasodifan qulay raqamlangan graf (masalan 0 - 1 - 2 - 3 - 4) xatoni yashirib qo'yishi mumkin, shuning uchun mashq testlari ataylab aralash raqamlangan zanjirni ham tekshiradi.

### Infinity va overflow

Yo'q qirra uchun INF qo'yamiz. JS'da `Infinity + x = Infinity`, shuning uchun kod to'g'ri ishlaydi (`Infinity < Infinity` false). Tilda butun son bo'lsa ikki xavf bor. Birinchisi: INF + INF overflow qilishi mumkin. Ikkinchisi: INF + manfiy son INF dan kichik bo'lib, "yetib bo'lmaydi" juftlikka soxta qiymat beradi (cp-algorithms ham shuni ogohlantiradi). Yechim: `d[i][k]` va `d[k][j]` ikkalasi INF emasligini tekshirib, keyin qo'shish.

### Manfiy sikllar

Manfiy sikl bo'lmasa `d[i][i]` oxirigacha 0 qoladi. Agar i tugun manfiy siklda bo'lsa, i dan i ga qaytadigan vazni manfiy yo'l topiladi va `d[i][i] < 0` bo'ladi. Shu sababli oxirida diagonalni tekshirish manfiy sikl aniqlagichi. Manfiy sikl bo'lsa, ayrim juftliklar uchun eng qisqa yo'l aniq emas (sikl orqali o'tadigan yo'llar uchun), va kattaroq xavf: masofalar eksponensial tezlikda manfiyga ketishi mumkin, shuning uchun int turida overflow bo'lishi mumkin. Bunday hollarda masofani biror pastki chegara (-INF) bilan qirqish kerak.

### Yo'lni tiklash

Faqat uzunlik emas, yo'lning o'zi kerak bo'lsa, `next[i][j]` saqlaymiz: i dan j ga eng qisqa yo'lda keyingi tugun. Boshida qirra (i, j) uchun `next[i][j] = j`. d[i][j] yangilanganda `next[i][j] = next[i][k]`: i dan j ga yo'l endi i dan k ga boradigan yo'l bilan boshlanadi. Yo'lni tiklash: `i` dan boshlab `next[cur][j]` bo'ylab j ga yetguncha boramiz, O(yo'l uzunligi).

### Tranzitiv yopilish

Vazn o'rniga faqat "bor yoki yo'q" kerak bo'lsa, `d[i][j]` ni mantiqiy qiymat qilamiz: `reach[i][j] = reach[i][j] || (reach[i][k] && reach[k][j])`. Bu Warshall algoritmi: hamma juftlik uchun "i dan j ga yo'l bormi?". Paketlar bog'liqligi grafida "qaysi paket qaysi paketga (bevosita yoki bilvosita) bog'liq?" savoli shunday hal bo'ladi. Murakkablik O(n^3), bitlar bilan (har satr bitta bit massiv) 32 yoki 64 marta tezlashtirish mumkin.

## Misol: masofalar va yo'l

Quyidagi kod uchta narsani birlashtiradi: masofa matritsasi, `next` bo'yicha yo'lni tiklash, diagonal bo'yicha manfiy sikl tekshiruvi. Test grafida manfiy vazn bor (2 -> 1 vazni -2), lekin sikl yo'q.

```ts run
type Edge = [number, number, number];

function floyd(n: number, edges: Edge[]) {
  const d: number[][] = [];
  const next: number[][] = [];
  for (let i = 0; i < n; i++) {
    d.push(new Array(n).fill(Infinity));
    next.push(new Array(n).fill(-1));
    d[i][i] = 0;
    next[i][i] = i;
  }
  for (const [u, v, w] of edges) {
    if (w < d[u][v]) {
      d[u][v] = w;
      next[u][v] = v;
    }
  }
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      if (d[i][k] === Infinity) continue;
      for (let j = 0; j < n; j++) {
        if (d[i][k] + d[k][j] < d[i][j]) {
          d[i][j] = d[i][k] + d[k][j];
          next[i][j] = next[i][k];
        }
      }
    }
  }
  return { d, next };
}

function pathOf(next: number[][], from: number, to: number): number[] {
  if (next[from][to] === -1) return [];
  const path = [from];
  let cur = from;
  while (cur !== to) {
    cur = next[cur][to];
    path.push(cur);
  }
  return path;
}

const edges: Edge[] = [[0, 1, 4], [0, 2, 1], [2, 1, -2], [1, 3, 3], [2, 3, 6], [3, 4, 2]];
const { d, next } = floyd(5, edges);
console.log(JSON.stringify(d[0]));
console.log("0 -> 4:", d[0][4], JSON.stringify(pathOf(next, 0, 4)));
console.log("4 -> 0:", String(d[4][0]), JSON.stringify(pathOf(next, 4, 0)));

const bad = floyd(3, [[0, 1, 1], [1, 2, -3], [2, 0, 1]]);
console.log("diagonal:", JSON.stringify([0, 1, 2].map((i) => bad.d[i][i])));
```

```text
[0,-1,1,2,4]
0 -> 4: 4 [0,2,1,3,4]
4 -> 0: Infinity []
diagonal: [-1,-1,-2]
```

0 dan 4 gacha eng qisqa yo'l 0 -> 2 -> 1 -> 3 -> 4: 1 + (-2) + 3 + 2 = 4. To'g'ridan-to'g'ri qirra 0 -> 1 vazni 4, lekin 2 orqali 1 + (-2) = -1 dan arzon. 4 dan chiqadigan qirra yo'q, shuning uchun `4 -> 0` uchun `d = Infinity` va yo'l bo'sh. Ikkinchi grafda 0 - 1 - 2 sikli vazni 1 - 3 + 1 = -1: diagonalning hamma qiymati -1 yoki undan kichik. Aniq qiymatlar siklni necha marta "aylanishimiz"ga bog'liq, shuning uchun ularga tayanmaymiz: faqat manfiyligi muhim.

Kodda `if (d[i][k] === Infinity) continue;` qatori ikki ish qiladi: yetib bo'lmaydigan i uchun ichki siklni o'tkazib yuboradi (tezlashtirish) va INF bilan arifmetikaning oldini oladi.

### Mashq: graf markazi

Floyd-Warshall bilan hamma masofalarni topib, "eng uzoq shaharga eng qisqa masofasi eng kichik shahar"ni topamiz. Bu masofa shaharning eksentrisiteti deyiladi. Starter siklarni noto'g'ri tartibda yozgan.

```ts run
function centerCity(n: number, roads: [number, number, number][]): number {
  const d: number[][] = [];
  for (let i = 0; i < n; i++) {
    d.push(new Array(n).fill(Infinity));
    d[i][i] = 0;
  }
  for (const [u, v, w] of roads) {
    if (w < d[u][v]) {
      d[u][v] = w;
      d[v][u] = w;
    }
  }
  // Sikllar tartibi noto'g'ri: k eng ichkarida
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      for (let k = 0; k < n; k++) {
        if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
      }
    }
  }
  let best = -1;
  let bestEcc = Infinity;
  for (let i = 0; i < n; i++) {
    const ecc = Math.max(...d[i]);
    if (ecc < bestEcc) {
      bestEcc = ecc;
      best = i;
    }
  }
  return best;
}

console.log(centerCity(5, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1]]));
```

```ts test
check("yo'l graf: markaz o'rtada", () => centerCity(5, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1]]) === 2);
check("vazni katta qirra aylanib o'tiladi", () => centerCity(3, [[0, 1, 1], [1, 2, 1], [0, 2, 10]]) === 1);
check("bog'lanmagan graf", () => centerCity(3, [[0, 1, 5]]) === -1);
check("bitta shahar", () => centerCity(1, []) === 0);
check("eksentrisitet teng: eng kichik indeks", () => centerCity(4, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 0, 1]]) === 0);
check("aralash raqamlangan zanjir", () => centerCity(5, [[1, 2, 2], [0, 3, 1], [3, 4, 1], [4, 1, 1]]) === 1);
check("yulduz: markaz hub", () => centerCity(5, [[3, 0, 2], [3, 1, 2], [3, 2, 2], [3, 4, 2]]) === 3);
check("parallel yo'llar: eng qisqasi", () => centerCity(3, [[0, 1, 9], [0, 1, 1], [1, 2, 1]]) === 1);
check("uzun zanjir", () => {
  const n = 120;
  const roads: [number, number, number][] = [];
  for (let i = 0; i + 1 < n; i++) roads.push([i, i + 1, 1]);
  return centerCity(n, roads) === 59;
});
```

## Qachon qo'llamaslik kerak

- **Katta siyrak graf.** n = 10^5 da O(n^3) = 10^15 va n^2 xotira (10^10 son) amalga to'g'ri kelmaydi. Har manbadan Dijkstra, yoki manfiy qirra bo'lsa Johnson algoritmi (Bellman-Ford yordamida vaznlarni qayta tortib, so'ng Dijkstra), bu holda ancha yaxshi. Amaliy qoida: n bir necha yuzdan oshsa Floyd-Warshall'dan ehtiyot bo'ling.
- **Bitta manba yoki bir nechta so'rov.** Bitta manba uchun Dijkstra (58-dars) yoki Bellman-Ford (59-dars) yetadi; n^3 ortiqcha.
- **Vaznsiz graf.** Har tugundan BFS (53-dars) O(n * (n + m)): n^3 dan yaxshi.
- **Manfiy sikl ehtimoli bor va javob muhim.** Algoritm baribir tugaydi, lekin diagonalni tekshirmasangiz, ma'nosiz sonlar olasiz. Overflow xavfi ham bor.
- **Graf tez-tez o'zgaradigan holat.** Bitta qirra o'zgarsa butun matritsani qayta hisoblash kerak. Maxsus dinamik algoritmlar bor, lekin ular murakkab.

## Intervyuda

Floyd-Warshall intervyuda kam uchraydi (Dijkstra va BFS ko'proq), lekin bu o'rinda aniq signal bor: n kichik (100-400 atrofida), "har bir juftlik uchun", "shaharlar orasidagi eng qisqa yo'llar", "qaysi shaharni tanlasak, qo'shnilarga yetish masofasi minimal" ("Find the City With the Smallest Number of Neighbors at a Threshold Distance" turidagi masalalar), "tranzitiv bog'liqlik". Mashqdagi masala shu oilaga mansub.

Ko'p qilinadigan xatolar: k siklini ichkariga qo'yish; INF + INF overflow (C++ va Java'da); yo'naltirilmagan grafda `d[v][u]` ni to'ldirmaslik; parallel qirralarda oxirgisini yozib, eng kichigini yo'qotish; d[i][i] ni 0 qilmaslik; manfiy sikl yo'qligini tekshirmay javob qaytarish. Intervyuchi murakkablikni so'rasa: O(n^3) vaqt, O(n^2) xotira, va "Dijkstra n marta O(n m log n), siyrak grafda yaxshiroq" deb alternativani ayting.

## Xulosa

- Floyd-Warshall `d[i][j]` ni "oraliq tugunlari 0..k - 1 dan bo'lgan eng qisqa masofa" deb tushunib, k ni bittadan oshiradi: `d[i][j] = min(d[i][j], d[i][k] + d[k][j])`.
- k sikli eng tashqarida bo'lishi shart: invariant faqat shunda saqlanadi. Joyida yangilash xavfsiz, chunki k-satr va k-ustun o'zgarmaydi.
- Murakkablik O(n^3) vaqt va O(n^2) xotira, qirralar soniga bog'liq emas; manfiy qirralarni qabul qiladi.
- Diagonal `d[i][i] < 0` manfiy sikl belgisi. INF bilan arifmetikaga ehtiyot bo'ling.
- `next` matritsasi yo'lni tiklaydi; mantiqiy variant tranzitiv yopilish beradi.
- Siyrak katta grafda har manbadan Dijkstra yaxshiroq; n bir necha yuz bo'lganda Floyd-Warshall soddaligi uchun qulay.
