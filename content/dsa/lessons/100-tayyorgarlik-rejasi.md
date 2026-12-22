---
n: 100
slug: tayyorgarlik-rejasi
title: "Tayyorgarlik rejasi: qanday mashq qilish va takrorlash"
summary: "Kursdan keyin intervyuga tayyorgarlik: nima uchun ko'p masala yechish yetmaydi, mavzuni o'rganish va darhol mashq qilish, takrorlash jadvali (quti tizimi) va uning kodi, xatolar jurnali, vaqtni o'lchash, sherik bilan mock intervyu va kurs darslariga bog'langan 12 haftalik reja."
duration: 50
sources:
  - id: tih
    note: "Coding interview prep va study plan sahifalari: tayyorgarlik vaqti (30 soat minimum, 100 soatga yaqin yaxshi tayyorgarlik), breadth-first va depth-first yondashuvlar, mavzuni o'rganib darhol mashq qilish, mock intervyularni reja 60% bajarilganda boshlash; mock interviews sahifasi: sherik bilan navbatma-navbat intervyu olish"
quiz:
  - q: "Quti tizimida masala 4-qutida (30 kunlik interval) turibdi va nomzod uni yana to'g'ri yechdi. Interval massivi [1, 3, 7, 14, 30] bo'lsa, applyResult da quti qanday yangilanadi?"
    options:
      - "quti 5 ga o'tadi: INTERVALS[5] yo'q, kun NaN bo'ladi"
      - "quti 0 ga qaytadi: tsikl eng kichik intervaldan boshlanadi"
      - "quti 4 da qoladi: Math.min yuqori chegarani kesadi"
      - "quti 3 ga tushadi: karta takrorlash uchun pastga qaytadi"
    answer: 2
    explain: "Eng yuqori qutidan keyin yana yuqoriga chiqish yo'q: Math.min bilan kesamiz, interval 30 kun bo'lib qoladi. Kesmasak INTERVALS[5] undefined bo'lib, lastDay + undefined = NaN: masala hech qachon 'due' bo'lmaydi (NaN <= today yolg'on). To'g'ri javob bo'lmagan variantlar: 0 ga qaytish faqat xato holatida, 3 ga tushish tizimda yo'q."
  - q: "Kursning tayyorgarlik rejasida 60% bajarilganda nima qilish tavsiya etiladi va nega?"
    options:
      - "Mock intervyularni boshlash: kamchiliklar o'z vaqtida ko'rinsin"
      - "O'tilgan mavzularni qayta o'qish: qolgan 40% ga asos bo'lsin"
      - "Yangi mavzuni to'xtatib, faqat qiyin masalalar yechishga o'tish"
      - "Hech narsani o'zgartirmaslik: mock faqat reja oxirida kerak"
    answer: 0
    explain: "Tech Interview Handbook mock coding intervyularni rejaning 60% bajarilgan nuqtasida jadvalga qo'yishni tavsiya qiladi. Sabab: intervyu alohida ko'nikma (ovoz chiqarib fikrlash, vaqt, aniqlashtirish), uni masalalardan alohida mashq qilish kerak, va natija qolgan haftalar rejasini to'g'rilaydi. Boshqa variantlar bu mantiqqa zid."
  - q: "Vaqtingiz bir oy. Handbook'dagi yondashuvlardan qaysi biri bu holatga ko'proq mos va nega?"
    options:
      - "Depth-first: har mavzuni to'liq tugatib o'tish, chunki bir oyda hammasiga ulgurilmaydi"
      - "Faqat qiyin masalalar: ular oson mavzularni ham yo'l-yo'lakay qamrab, vaqtni tejaydi"
      - "Breadth-first: avval barcha mavzularni ko'rib, so'ng aralash mashq qilish; unutilmaydi"
      - "Tasodifiy masalalar: intervyuda savol tasodifiy bo'lgani uchun tayyorgarlik ham shunday"
    answer: 2
    explain: "Handbook breadth-first yondashuvni bir oycha vaqti bor nomzodga tavsiya qiladi: hamma mavzuni ko'rib chiqib, keyin turli mavzularda mashq qilish. Depth-first esa vaqt juda kam bo'lsa, faqat yuqori ustuvor mavzularni chuqur o'rganish uchun. Tasodifiy yechish tizimsiz; faqat qiyin masalalar poydevorsiz ishlamaydi."
  - q: "dueCards(cards, today) n ta karta uchun qanday murakkablikka ega va nega?"
    options:
      - "O(n^2): har bir kartaning muddati qolgan kartalar bilan taqqoslanadi"
      - "O(n): filtrlashda har bir karta bir marta ko'riladi, boshqa ish yo'q"
      - "O(log n): muddati kelgan kartalar chegarasi binary search bilan topiladi"
      - "O(n log n): o'tish O(n), muddati kelganlarni saralash O(d log d)"
    answer: 3
    explain: "Filtrlash chiziqli, saralash esa kelgan (due) kartalar d ta bo'lsa O(d log d). Eng yomon holat d = n: O(n log n). Faqat O(n) bo'lishi uchun tartiblash kerak emas, lekin 'eng ko'p kechikkanlar birinchi' talabi saralashni majbur qiladi. Ichma-ich taqqoslash kerak emas, binary search tartiblanmagan kirishda ishlamaydi."
  - q: "Nomzod 3 oyda har kuni 3 soat masala yechadi, lekin xatolarini yozib bormaydi va masalalarni qayta ko'rmaydi. Handbook'dagi qaysi xavfni bu kuchaytiradi?"
    options:
      - "Mock intervyuda yechimni tushuntirmay, juda tez gapirib yuborish xavfi"
      - "Yondashuvni o'zlashtirmaslik va masalalarni unutib qo'yish xavfi"
      - "Intervyu uchun dasturlash tilini noto'g'ri tanlab, vaqt yo'qotish xavfi"
      - "Tayyorgarlikka keragidan ortiq vaqt ajratib, charchab to'xtab qolish xavfi"
    answer: 1
    explain: "Handbook buni ochiq aytadi: kuniga ko'p soat bilan 30 daqiqalik masalalar yechsangiz ham, to'g'ri yondashuvni o'zlashtirmasligingiz va yechgan masalalaringizni eslab qolmasligingiz mumkin. Davosi: tizimli reja, mavzuni o'rganib darhol mashq qilish, qayta ko'rish va xatolar jurnali. Qolgan variantlar bu mantiqqa mos emas."
  - q: "Xatolar jurnalida har bir xato uchun sabab toifasi (masalan, g'oyani topolmadim, implementatsiya xatosi, edge case, murakkablik) yozish nega foydali?"
    options:
      - "Jurnal tartibli ko'rinadi va yechilgan masalalar sonini ko'rsatib, motivatsiya beradi"
      - "Interviewer jurnalni ko'rib, nomzodning tayyorgarlik hajmini baholashi mumkin bo'ladi"
      - "Toifasi yozilgan masalani qayta yechishga hojat qolmaydi, sababni o'qish kifoya qiladi"
      - "Takrorlanuvchi zaif joyni ko'rsatadi va mashq rejasini shunga qarab o'zgartirasiz"
    answer: 3
    explain: "Toifalar xatolar taqsimotini ko'rsatadi, va bu rejani o'zgartirish uchun signal: g'oyani topolmaslik ko'p bo'lsa, 94-dars (naqshlar) va mavzu darslariga qaytish; implementatsiya ko'p bo'lsa, kodni qo'lda trace qilish; edge case ko'p bo'lsa, 96-dars ro'yxatidan foydalanish. Jurnal masalani qayta yechishni almashtirmaydi, uni to'ldiradi."
task:
  title: "Bugun takrorlanishi kerak bo'lgan masalalar"
  prompt: |
    Takrorlash jadvali quti tizimida ishlaydi. `INTERVALS = [1, 3, 7, 14, 30]` - quti raqami bo'yicha keyingi takrorgacha kunlar. Har bir karta: `id`, `box` (0 dan 4 gacha) va `lastDay` (oxirgi marta ko'rilgan kun raqami). Kartaning muddati `lastDay + INTERVALS[box]` kuni keladi.

    `dueCards(cards, today)` funksiyasi `today` kuni yoki undan oldin muddati kelgan kartalarning `id` larini qaytarsin. Tartib: muddati eng ertaroq kelgan (eng ko'p kechikkan) birinchi; muddati teng bo'lsa, `id` bo'yicha alifbo tartibida (oddiy `<` taqqoslash).

    Cheklovlar: 0 <= n <= 100000, 0 <= box <= 4, 0 <= lastDay <= 10^6. `id` lar takrorlanmaydi.

    Misollar:
    - `cards = [{id:"b",box:0,lastDay:5},{id:"a",box:1,lastDay:3},{id:"c",box:4,lastDay:0},{id:"d",box:2,lastDay:4}]`
    - `dueCards(cards, 6)` -> `["a","b"]` (ikkalasining muddati 6-kun, id bo'yicha)
    - `dueCards(cards, 30)` -> `["a","b","d","c"]` (muddatlar 6, 6, 11, 30)
  lang: ts
  starter: |
    const INTERVALS = [1, 3, 7, 14, 30];

    type Card = { id: string; box: number; lastDay: number };

    function dueCards(cards: Card[], today: number): string[] {
      // Hozir intervalni hisobga olmaydi va tartiblamaydi
      const result: string[] = [];
      for (const card of cards) {
        if (card.lastDay <= today) result.push(card.id);
      }
      return result;
    }

    const sample: Card[] = [
      { id: "b", box: 0, lastDay: 5 },
      { id: "a", box: 1, lastDay: 3 },
      { id: "c", box: 4, lastDay: 0 },
      { id: "d", box: 2, lastDay: 4 },
    ];
    console.log(JSON.stringify(dueCards(sample, 6)));
  solution: |
    const INTERVALS = [1, 3, 7, 14, 30];

    type Card = { id: string; box: number; lastDay: number };

    function dueCards(cards: Card[], today: number): string[] {
      const due: { id: string; day: number }[] = [];
      for (const card of cards) {
        const day = card.lastDay + INTERVALS[card.box];
        if (day <= today) due.push({ id: card.id, day });
      }
      due.sort((a, b) => a.day - b.day || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
      return due.map((item) => item.id);
    }

    const sample: Card[] = [
      { id: "b", box: 0, lastDay: 5 },
      { id: "a", box: 1, lastDay: 3 },
      { id: "c", box: 4, lastDay: 0 },
      { id: "d", box: 2, lastDay: 4 },
    ];
    console.log(JSON.stringify(dueCards(sample, 6)));
  solutionNotes: |
    - Har bir kartaning muddati `lastDay + INTERVALS[box]`; `muddat <= today` bo'lsa karta "due".
    - Saralash kaliti ikkita: avval muddat (o'sish tartibida, ya'ni eng kechikkan birinchi), keyin id. `a.day - b.day || taqqoslash(id)` ikkala shartni bitta comparator'da beradi (31-dars).
    - Vaqt O(n + d log d) <= O(n log n), xotira O(d). Faqat due kartalar saralanadi.
    - Nozik joylar: box = 4 da interval 30; bo'sh ro'yxat bo'sh javob beradi; `a.day - b.day` butun sonlar uchun toshmaydi.
  checklist:
    - "Muddati kelmagan kartalar natijaga kirmaydi"
    - "Muddat lastDay + INTERVALS[box] bo'yicha hisoblanadi"
    - "Eng ko'p kechikkan birinchi tartiblanadi"
    - "Muddat teng bo'lsa id bo'yicha tartiblanadi"
    - "n = 100000 da tez ishlaydi"
---

## Muammo

Kursning 99 ta darsini o'qidingiz. Endi asosiy savol: bilimni intervyuda ishlaydigan ko'nikmaga qanday aylantirish? Uchta tipik xato:

- **Ko'p masala, kam tizim.** "Har kuni 5 ta masala yechaman" rejasi birinchi haftada ishlaydi, uchinchi haftada nimani yechganingiz va nega shunday yechganingiz esdan chiqadi.
- **Faqat o'qish.** Dars o'qib "tushundim" deyish va uni vaqt chegarasida, boshqa odamga ovoz chiqarib tushuntirib ko'rmaslik.
- **Faqat masalalar.** Mavzuni o'rganmasdan masalaga kirish: yechim qidirishga soatlar ketadi, o'rganilgan narsa esa qolmaydi.

Tech Interview Handbook bu haqda aniq gapiradi: kuniga o'rtacha 3 soat va masalaga 30 daqiqa bilan o'rtacha odam 3-4 haftada atigi 160 masala yechadi, lekin to'g'ri yondashuvni o'zlashtirmasligi va yechgan masalalarini eslab qolmasligi mumkin. Ularning tavsiyasi: tizimli reja, mavzuni o'rganib darhol mashq qilish, so'ng mock intervyular. Bu darsda shu uch qismni kursning darslariga bog'laymiz: **qanday mashq qilish** (takrorlash va xatolar jurnali), **qancha vaqt** (reja) va **qanday sinash** (mock).

Handbook vaqt haqida ham raqam beradi: minimal tayyorgarlik uchun o'rtacha 30 soat, yaxshi tayyorgarlik uchun 100 soatga yaqin. Uch oylik reja haftasiga 11 soat deb hisoblangan. Bu raqamlar sizning boshlang'ich darajangizga bog'liq: ularni mo'ljal sifatida oling, qonun sifatida emas.

## Asosiy g'oya

### Qanday mashq qilish: o'rganing, darhol yeching, qayta ko'ring

Handbook'dagi asosiy tamoyil: mavzuni o'rganing va xotira saqlanishi uchun darhol shu mavzu bo'yicha masalalar yeching. Bu kursda shu tartib tayyor: har bir dars o'rgatadi, mashq beradi va intervyu bo'limida klassik masalalarni nomlaydi. Qo'shimcha qadam: **qayta ko'rish**.

Takrorlashning oddiy usuli: quti tizimi. Har bir yechilgan masala "kartochka": u qaysi qutida turadi, oxirgi marta qachon ko'rilgan. Qutilar takrorlash oralig'ini belgilaydi:

| quti | keyingi takrorgacha |
|---|---|
| 0 | 1 kun |
| 1 | 3 kun |
| 2 | 7 kun |
| 3 | 14 kun |
| 4 | 30 kun |

Qoida: takrorlashda masalani (kodga qaramasdan) to'g'ri yechsangiz, quti bittaga ortadi (oraliq uzayadi); xato qilsangiz yoki yechim eslab qolmasa, 0-qutiga qaytadi. Kodning o'zi quyida. Muhim ogohlantirish: bu intervallar (1, 3, 7, 14, 30) amaliy boshlang'ich qiymatlar, ularni men tadqiqot natijasidan olmadim. Handbook ham aniq interval bermaydi: u faqat masalalarni eslab qolish muammosini aytadi. Intervallarni o'z tajribangizga qarab moslang: agar 7 kundan keyin ko'p narsani unutayotgan bo'lsangiz, oraliqlarni qisqartiring.

Takrorlashda nimani yechish kerak? To'liq kodni emas. Yaxshiroq tartib:

1. Masalani o'qing va 2 daqiqa ichida g'oyani (naqshni, murakkablikni) ovoz chiqarib ayting.
2. G'oyani eslay olmasangiz, yechimni emas, mavzu darsini (masalan, 11-dars) qayta ko'ring.
3. G'oya aniq bo'lsa, kodni noldan yozing va 2-3 edge case bilan tekshiring.

### Xatolar jurnali

Har yechilmagan yoki xato yechilgan masala uchun jadval qatori yozing:

| masala | sana | xato sababi | tuzatish |
|---|---|---|---|
| Shortest window, k ta har xil | 3-kun | edge case: k = 0 | k >= 1 ni aniqlash, 97-dars |
| Minimax bo'linish | 8-kun | g'oyani topolmadim | 29-dars, "javob bo'yicha" naqshi |

Sabab toifalari: (1) masalani noto'g'ri tushundim, (2) g'oyani topolmadim, (3) g'oya bor, kodda xato, (4) edge case, (5) murakkablikni noto'g'ri aytdim, (6) vaqt yetmadi. Haftada bir marta jadvalni ko'rib chiqing: qaysi toifa ko'p? (2) ko'p bo'lsa, naqshlarni (94-dars) qayta o'qing; (4) ko'p bo'lsa, kod yozgandan keyin test qilish odatini mashq qiling (8, 96-darslar). Xatolar jurnali Handbook'ning "intervyudan keyin savollarni yozib qo'ying" tavsiyasining mashq versiyasi: haqiqiy intervyudan keyin ham savollar va javoblarni yozib borish keyingi intervyularga foydali.

### Vaqt: soatni qo'yib mashq qilish

Handbook coding intervyu odatda 30-45 daqiqa davom etishini aytadi, va yondashuvni muhokama qilish 5-10 daqiqagacha olishi mumkin. Mashq vaqtini intervyu vaqtiga yaqinlashtiring:

- Birinchi bosqich (1-6 hafta): vaqtni cheklamang, maqsad g'oyani o'zlashtirish.
- Ikkinchi bosqich (7-12 hafta): taymer qo'ying, 45 daqiqa: 5 daqiqa aniqlash, 10 daqiqa yondashuv va murakkablik, 20 daqiqa kod, 10 daqiqa test. (Bu taqsimot mening tavsiyam, Handbook faqat umumiy 30-45 daqiqa va muhokama 5-10 daqiqa deydi. 97 va 98-darslardagi transkriptlar shu taqsimotga mos.)
- Yechimni ko'rishdan oldin 20-25 daqiqa o'zingiz urining; shundan keyin ham chiqmasa, yechimni o'qing va ertasiga noldan yozing, jurnalga qo'shing.

## Chuqurroq: 12 haftalik reja va mock intervyu

### Yondashuvlar

Handbook uch yondashuvni ajratadi: **breadth-first** (hamma mavzu, so'ng turli masalalar; bir oycha vaqti bor nomzod uchun), **depth-first** (bitta mavzu tugagach keyingisi; vaqt juda kam bo'lsa va faqat yuqori ustuvor mavzular uchun) va **depth-first-then-breadth** (har mavzuni o'rganish va bir necha masala, oxirida aralash mashq; bir oydan ko'p vaqt bo'lsa). Handbook breadth-first yoki depth-first-then-breadth ni tavsiya qiladi; biz ikkinchisini olamiz. Bu yerda kursning tuzilishi allaqachon "depth": modullar mavzu bo'yicha. "Breadth" ni takrorlash jadvali va oxirgi haftalardagi aralash mashq beradi.

Handbook ustuvorliklari: Array, String, Sorting va searching, Matrix, Tree, Graph yuqori; Hash table, Recursion, Linked list, Queue, Stack, Heap, Trie, Interval o'rta; Dynamic programming, Binary, Math, Geometry past. Bizning reja DP ga alohida ikki hafta ajratgan, lekin vaqt kam bo'lsa, DP va ixtiyoriy darslarni tashlab, yuqori ustuvor mavzularga qaytish mumkin.

### Reja jadvali

Quyidagi jadval kursning real darslariga bog'langan. "Asosiy" darslar har holda o'qiladi, "ixtiyoriy" darslar vaqt bo'lsa (yoki intervyuda ularni so'rashsa). Haftasiga 11 soat hisobida: darslar uchun 4-5 soat, qolgani masalalar, takrorlash va xatolar jurnali uchun.

| hafta | asosiy darslar | ixtiyoriy | mashq va izoh |
|---|---|---|---|
| 1 | 1-3, 7-8, 92-93 | 4-6 | murakkablik, testlash, intervyu jarayoni va freymvork; masala: birinchi 5 ta oddiy masala |
| 2 | 9-15 | - | massiv, two pointers, sliding window, prefix sum, satr, hash table |
| 3 | 16-20, 28-29 | - | linked list, stack, queue, monotonic queue; binary search va javob bo'yicha |
| 4 | 21-23, 30-31 | 24-27 | saralash, merge sort, intervallar, comparator |
| 5 | 32-35 | 36-38 | rekursiya, backtracking, pruning |
| 6 | 39-44, 94 | - | daraxtlar, BST; naqsh tanish (94) |
| 7 | 47-49 | 45-46, 50-51 | heap, trie. Bu hafta birinchi mock intervyu (60% nuqta) |
| 8 | 52-58 | 59-65 | graf, BFS, DFS, grid, topologik saralash, DSU, Dijkstra |
| 9 | 66-70 | - | DP g'oyasi, 1D DP, holat loyihalash, knapsack, coin change |
| 10 | 71-73, 77-80 | 74-76 | LIS, LCS, grid DP, palindrom DP, DP optimizatsiyasi, greedy |
| 11 | 95-98 | 81-91 | dizayn masalalari, kod sifati, mock 1 va 2; ixtiyoriy: sonlar va satr algoritmlari |
| 12 | 99-100 | - | mock 3, xatolar jurnali bo'yicha zaif mavzularga qaytish, ikki-uch to'liq mock intervyu |

Reja haqiqatan butun kursni qoplaydimi? Kod bilan tekshiramiz: har bir dars aniq bir marta uchrashi kerak (asosiy yoki ixtiyoriy).

```ts run
const INTERVALS = [1, 3, 7, 14, 30];

type Card = { id: string; box: number; lastDay: number };

function dueDay(card: Card): number {
  return card.lastDay + INTERVALS[card.box];
}

function applyResult(card: Card, solved: boolean, today: number): Card {
  const box = solved ? Math.min(card.box + 1, INTERVALS.length - 1) : 0;
  return { id: card.id, box, lastDay: today };
}

let card: Card = { id: "sliding-window-distinct", box: 0, lastDay: 0 };
const outcomes = [true, true, false, true, true, true, true, true];
console.log("kun 0: birinchi yechish, keyingi takror kun", dueDay(card));
for (const solved of outcomes) {
  const today = dueDay(card);
  card = applyResult(card, solved, today);
  console.log(`kun ${today}: ${solved ? "yechdi" : "xato"} -> quti ${card.box}, keyingi kun ${dueDay(card)}`);
}

type Week = { week: number; core: number[][]; optional: number[][] };
const plan: Week[] = [
  { week: 1, core: [[1, 3], [7, 8], [92, 93]], optional: [[4, 6]] },
  { week: 2, core: [[9, 15]], optional: [] },
  { week: 3, core: [[16, 20], [28, 29]], optional: [] },
  { week: 4, core: [[21, 23], [30, 31]], optional: [[24, 27]] },
  { week: 5, core: [[32, 35]], optional: [[36, 38]] },
  { week: 6, core: [[39, 44], [94, 94]], optional: [] },
  { week: 7, core: [[47, 49]], optional: [[45, 46], [50, 51]] },
  { week: 8, core: [[52, 58]], optional: [[59, 65]] },
  { week: 9, core: [[66, 70]], optional: [] },
  { week: 10, core: [[71, 73], [77, 80]], optional: [[74, 76]] },
  { week: 11, core: [[95, 98]], optional: [[81, 91]] },
  { week: 12, core: [[99, 100]], optional: [] },
];

function countLessons(ranges: number[][]): number {
  let total = 0;
  for (const [from, to] of ranges) total += to - from + 1;
  return total;
}

const seen: number[] = new Array(101).fill(0);
for (const w of plan) {
  for (const [from, to] of [...w.core, ...w.optional]) {
    for (let n = from; n <= to; n++) seen[n]++;
  }
}
let missing = 0;
let doubled = 0;
for (let n = 1; n <= 100; n++) {
  if (seen[n] === 0) missing++;
  if (seen[n] > 1) doubled++;
}
for (const w of plan) console.log(`hafta ${w.week}: asosiy ${countLessons(w.core)}, ixtiyoriy ${countLessons(w.optional)}`);
console.log("yetishmaydi:", missing, "takrorlangan:", doubled);
```

```text
kun 0: birinchi yechish, keyingi takror kun 1
kun 1: yechdi -> quti 1, keyingi kun 4
kun 4: yechdi -> quti 2, keyingi kun 11
kun 11: xato -> quti 0, keyingi kun 12
kun 12: yechdi -> quti 1, keyingi kun 15
kun 15: yechdi -> quti 2, keyingi kun 22
kun 22: yechdi -> quti 3, keyingi kun 36
kun 36: yechdi -> quti 4, keyingi kun 66
kun 66: yechdi -> quti 4, keyingi kun 96
hafta 1: asosiy 7, ixtiyoriy 3
hafta 2: asosiy 7, ixtiyoriy 0
hafta 3: asosiy 7, ixtiyoriy 0
hafta 4: asosiy 5, ixtiyoriy 4
hafta 5: asosiy 4, ixtiyoriy 3
hafta 6: asosiy 7, ixtiyoriy 0
hafta 7: asosiy 3, ixtiyoriy 4
hafta 8: asosiy 7, ixtiyoriy 7
hafta 9: asosiy 5, ixtiyoriy 0
hafta 10: asosiy 7, ixtiyoriy 3
hafta 11: asosiy 4, ixtiyoriy 11
hafta 12: asosiy 2, ixtiyoriy 0
yetishmaydi: 0 takrorlangan: 0
```

Natijalar: birinchi qismda "sliding window" masalasi kartasi: 11-kunda xato qilindi va quti 0 ga qaytdi, keyin intervallar yana 1, 3, 7, 14 kun bilan o'sdi; 4-qutiga yetgach interval 30 kunda qoladi (36-kundan 66-kunga, keyin 96-kunga). Ikkinchi qism: reja 100 ta darsning har birini aniq bir marta qoplaydi; asosiy darslar jami 65 ta (7 + 7 + 7 + 5 + 4 + 7 + 3 + 7 + 5 + 7 + 4 + 2), ixtiyoriy 35 ta.

### Mock intervyu: sherik bilan

Handbook'ning tavsiyasi: mock intervyularni reja 60% bajarilganda boshlang (12 haftalik rejada bu 7-hafta). Sabab: intervyu masalalar yechishdan farqli ko'nikma, va uni ertaroq sinash zaif joylarni ko'rsatadi. Handbook mock intervyu platformalarini ham tavsiflaydi, lekin bepul variant: do'st bilan navbatma-navbat bir-biringizni intervyu qilish (Handbook shuni tavsiya qiladi).

Mock tartibi (45 daqiqa):

1. **Tayyorgarlik (intervyu oluvchi).** Masalani oldindan tanlang (97-99-darslardagi kabi o'z so'zingiz bilan), yechimni va 2-3 follow-up'ni bilib oling.
2. **Intervyu (35 daqiqa).** Nomzod ovoz chiqarib fikrlaydi; oluvchi faqat aniqlashtirish va hint beradi. Kompyuter muharririda yoki oddiy matnli hujjatda yozing, kod ishlamasligi mumkin, lekin real kod bo'lsin.
3. **Baholash (10 daqiqa).** Handbook'ning to'rt mezoni bo'yicha: communication (aniqlashtirish, yondashuvni tushuntirish), problem solving (bir nechta yondashuv, murakkablik), technical competency (to'g'ri, toza kod), testing (normal va chekka holatlar). Har mezon uchun bitta yaxshi va bitta yaxshilanishi kerak bo'lgan nuqta yozing.
4. **Jurnal.** Baholashdagi kamchiliklarni xatolar jurnaliga qo'shing va keyingi hafta rejasiga kiriting.

Sherik topolmasangiz, o'zingizni yozib oling (ekran va ovoz) va keyin tinglang: ovoz chiqarib fikrlashdagi pauzalar, aniqlashtirishni o'tkazib yuborish aniq ko'rinadi.

## Misol: takrorlash jadvali funksiyasi

Takrorlash jadvali amalda qanday ishlashini ko'rdingiz (yuqoridagi birinchi blok). Kundalik ishlatish uchun bitta funksiya yetadi: bugun qaysi masalalar kerak? Kartalar ro'yxatidan muddati kelganlarini tanlab, eng kechikkanlarini birinchi qo'yamiz. Bu 31-darsdagi ikki kalitli comparator'ning amaliy qo'llanilishi.

### Mashq: bugun takrorlanishi kerak bo'lgan masalalar

`dueCards(cards, today)` funksiyasini yozing. Starter muddatni hisobga olmaydi va tartiblamaydi.

```ts run
const INTERVALS = [1, 3, 7, 14, 30];

type Card = { id: string; box: number; lastDay: number };

function dueCards(cards: Card[], today: number): string[] {
  // Hozir intervalni hisobga olmaydi va tartiblamaydi
  const result: string[] = [];
  for (const card of cards) {
    if (card.lastDay <= today) result.push(card.id);
  }
  return result;
}

const sample: Card[] = [
  { id: "b", box: 0, lastDay: 5 },
  { id: "a", box: 1, lastDay: 3 },
  { id: "c", box: 4, lastDay: 0 },
  { id: "d", box: 2, lastDay: 4 },
];
console.log(JSON.stringify(dueCards(sample, 6)));
```

```ts test
const base: Card[] = [
  { id: "b", box: 0, lastDay: 5 },
  { id: "a", box: 1, lastDay: 3 },
  { id: "c", box: 4, lastDay: 0 },
  { id: "d", box: 2, lastDay: 4 },
];
check("6-kun: a va b (id bo'yicha)", () => JSON.stringify(dueCards(base, 6)) === JSON.stringify(["a", "b"]));
check("30-kun: hammasi, muddat bo'yicha", () => JSON.stringify(dueCards(base, 30)) === JSON.stringify(["a", "b", "d", "c"]));
check("hech narsa muddati kelmagan: bo'sh", () => dueCards(base, 5).length === 0);
check("bo'sh ro'yxat: bo'sh", () => dueCards([], 10).length === 0);
check("4-quti 30 kun: 29-kunda hali yo'q, 30-kunda bor", () => {
  const one: Card[] = [{ id: "x", box: 4, lastDay: 0 }];
  return dueCards(one, 29).length === 0 && dueCards(one, 30).length === 1;
});
check("eng kechikkan birinchi: kichik muddat oldinda", () => {
  const cards: Card[] = [
    { id: "late", box: 0, lastDay: 10 },
    { id: "older", box: 0, lastDay: 2 },
    { id: "mid", box: 1, lastDay: 5 },
  ];
  return JSON.stringify(dueCards(cards, 12)) === JSON.stringify(["older", "mid", "late"]);
});
check("n=100000: tez va to'g'ri tartib", () => {
  const cards: Card[] = [];
  for (let i = 0; i < 100000; i++) cards.push({ id: "p" + String(i).padStart(6, "0"), box: i % 5, lastDay: (i * 7) % 1000 });
  const result = dueCards(cards, 100000);
  let ok = result.length === 100000;
  const dayOf = new Map<string, number>();
  for (const c of cards) dayOf.set(c.id, c.lastDay + INTERVALS[c.box]);
  for (let i = 1; i < result.length && ok; i++) {
    const prev = dayOf.get(result[i - 1]) as number;
    const cur = dayOf.get(result[i]) as number;
    if (prev > cur || (prev === cur && result[i - 1] > result[i])) ok = false;
  }
  return ok;
});
```

## Qachon qo'llamaslik kerak

Bu reja va takrorlash tizimi hamma uchun emas:

- **Intervyuga bir necha kun qolgan bo'lsa.** 12 haftalik reja va quti tizimi vaqt talab qiladi. Vaqt kam bo'lsa, depth-first: faqat yuqori ustuvor mavzular (massiv, satr, hash table, daraxt, graf, saralash va qidiruv), 93-96 darslar va 2-3 mock. Handbook ham vaqtga qarab rejani o'zgartirishni tavsiya qiladi.
- **Rejani ko'r-ko'rona ko'chirish.** Jadvalni o'z vaqtingiz va darajangizga moslang. Allaqachon sliding window yaxshi bilsangiz, 2-haftani qisqartiring; DP da zaif bo'lsangiz, uzaytiring. Haftasiga 11 soat sizga to'g'ri kelmasligi mumkin: Handbook ham "konservativ baholang, charchab qolmang" deydi.
- **Yodlash.** Takrorlashda yechimni so'zma-so'z yodlash maqsad emas. Agar masalani faqat yodlangan kod orqali yechsangiz, o'zgargan shart (follow-up) bilan to'xtab qolasiz. G'oyani va nega ishlashini takrorlang.
- **Takrorlash tizimi shunchaki ko'ngil uchun bo'lsa.** Kartalar soni 200 dan oshib, har kuni 30 ta "due" bo'lib qolsa, tizim yuk bo'ladi. Faqat o'zingiz qiynalgan masalalarni kartaga qo'ying.
- **Mock sherik topilmasa va yozib olish ham qiyin bo'lsa.** Hech bo'lmasa har masalada ovoz chiqarib gapiring: bu yakka mashq uchun eng arzon usul.
- **Til almashtirish.** Intervyu oldidan yangi til o'rganish tavsiya etilmaydi: Handbook o'zingiz biladigan, intervyuga mos tilni (JavaScript ham ro'yxatda) tanlashni aytadi.

## Intervyuda

Tayyorgarlikning yakuniy qismi intervyu kuniga tayyor bo'lish. Handbook'ning "intervyudan oldin" ro'yxatidan (virtual intervyu): qog'oz va qalam (daraxt va graf masalalarini chizish uchun), quloqchin, tinch joy, internet va mikrofonni tekshirish, kod muharriri (CoderPad yoki CodePen kabi) tezkor tugmalarini sozlab qo'yish. Intervyuda: 2-3 ta aniqlashtiruvchi savol, yondashuvlarni trade-off'lari bilan muhokama, kodni gapirib yozish, tugagach test case'lar va murakkablikni takrorlash. Intervyudan keyin: savollar va javoblarni yozib qo'yish, minnatdorchilik xati.

Intervyuda eng ko'p uchraydigan holat: bilgan masala boshqa shartda keladi. Shuning uchun tayyorgarlikda masala nomini emas, **naqshni** (94-dars) va **nega ishlashini** (isbotni, invariantni) takrorlang. Mock intervyularda esa aynan shuni sinab ko'ring: noma'lum masala, 45 daqiqa, ovoz chiqarib.

Yakuniy maslahat: reja 12 haftaga mo'ljallangan, lekin intervyu mustaqil jarayon. Bir intervyuda yiqilish sizning kuchingiz haqida hukm emas; xatolar jurnaliga yozing va davom eting.

## Xulosa

- Ko'p masala yechish o'zi yetmaydi: Handbook tizimli reja, mavzuni o'rganib darhol mashq qilish va mock intervyularni tavsiya qiladi; 30 soat minimal, 100 soatga yaqin yaxshi tayyorgarlik uchun mo'ljal.
- Takrorlash uchun quti tizimi (1, 3, 7, 14, 30 kun): to'g'ri yechsangiz quti oshadi (eng yuqorida kesiladi), xato qilsangiz 0 ga qaytadi. Intervallar boshlang'ich qiymat, ularni o'zingizga moslang.
- Xatolar jurnali (masala, sana, sabab toifasi, tuzatish) zaif joyni ko'rsatadi va haftalik rejani o'zgartiradi.
- 12 haftalik reja kurs darslariga bog'langan: asosiy 65 dars, ixtiyoriy 35 dars; vaqt kam bo'lsa depth-first: faqat yuqori ustuvor mavzular.
- Mock intervyularni reja 60% bajarilganda boshlang, sherik bilan navbatma-navbat va Handbook'ning to'rt mezoni bo'yicha baholang.
- Naqsh va "nega ishlaydi" ni takrorlang, yechim kodini emas: intervyuda shart o'zgaradi.
