---
n: 91
slug: suffix-array
title: "Suffix array asoslari"
summary: "Suffix array: satrning barcha suffix'larini tartiblangan holda saqlash, uning yordamida bir xil matnda ko'p naqsh so'rovlarini O(m log n) da javoblash, prefix doubling bilan O(n log^2 n) qurish (qo'lda jadval), Kasai usulida LCP massivi, takrorlanuvchi va turli substring'larni sanash, qachon KMP, xesh yoki suffix array tanlanishi."
duration: 70
sources:
  - id: manber-myers
    note: "Manber va Myers maqolasi: suffix array tuzilmasini kiritadi va undan matnda naqshni qidirish (on-line string searches) uchun foydalanishni ko'rsatadi"
  - id: cp-algo
    note: "Suffix Array maqolasi: suffix'larni tartiblash (O(n^2 log n) sodda va 2^k uzunlikli prefikslarni sinflarga bo'lish orqali O(n log n)), binary search bilan qidiruv O(|s| log |t|), LCP massivi va Kasai algoritmi, turli substring'lar sonini hisoblash"
  - id: skiena
    note: "Algoritmlar katalogidagi Suffix Trees and Arrays va String Matching bo'limlari: suffix tuzilmalarining umumiy ko'rinishi va qaysi masalalarda ishlatilishi"
quiz:
  - q: "s = \"banana\" uchun suffix array (suffix'larning boshlanish indekslari, leksikografik tartibda) qaysi?"
    options:
      - "[0, 1, 2, 3, 4, 5]: suffix'lar boshlanish tartibida"
      - "[5, 3, 1, 0, 4, 2]: a, ana, anana, banana, na, nana"
      - "[5, 3, 1, 4, 2, 0]: a, ana, anana, na, nana, banana"
      - "[0, 2, 4, 1, 3, 5]: juft indekslar oldin"
    answer: 1
    explain: "Suffix'lar: 0 banana, 1 anana, 2 nana, 3 ana, 4 na, 5 a. Tartib: a (5), ana (3), anana (1), banana (0), na (4), nana (2). Qisqa satr o'zining davomidan oldin turadi (a < ana), 'banana' esa 'b' bilan boshlangani uchun 'a...' lardan keyin va 'n...' lardan oldin keladi."
  - q: "Nega P naqshining matndagi barcha uchrashlari suffix array'da ketma-ket joylashadi?"
    options:
      - "Har uchrash P bilan boshlanuvchi suffix: bir xil prefikslilar yonma-yon turadi"
      - "Suffix array boshlanish indekslari bo'yicha tartiblangani uchun uchrashlar ketma-ket"
      - "Barcha uchrashlar bir-biridan P uzunligicha masofada bo'lgani uchun ular yonma-yon"
      - "P ni o'z ichiga olgan suffix'lar bir xil uzunlikda bo'lib, tartibda birga turadi"
    answer: 0
    explain: "Agar ikkita suffix ikkalasi P bilan boshlansa, ularning orasidagi har qanday suffix ham P bilan boshlanadi (tartib birinchi belgilar bo'yicha). Shuning uchun barcha mos suffix'lar bitta uzluksiz bo'lak hosil qiladi va uning chegaralarini binary search topadi. Uchrashlarning uzunliklari yoki orasidagi masofa bunga ta'sir qilmaydi."
  - q: "Prefix doubling ikkinchi kalit sifatida i + len >= n bo'lganda -1 oladi. Nega?"
    options:
      - "Massiv chegarasidan chiqmaslik uchun xolos: o'rniga istalgan boshqa son ham bo'ladi"
      - "Oxirgi suffix'larning ranki 0 bo'lgani uchun -1 ularni o'zaro teng qilib qo'yadi"
      - "Manfiy kalit sort funksiyasiga bunday juftliklarni taqqoslamay o'tish imkonini beradi"
      - "Tugagan suffix kichikroq turishi kerak ('a' < 'ab'), -1 har qanday rank'dan kichik"
    answer: 3
    explain: "Leksikografik tartibda satr o'zining davomidan oldin turadi. Teng boshlanishli ikki suffix'dan qisqasi (o'zini tugatgani) kichik. Ikkinchi kalitga eng kichik qiymatni berish aynan shuni ta'minlaydi. 0 olinsa u haqiqiy rank 0 bilan adashadi va tartib buziladi."
  - q: "n = 200000 uzunlikdagi satr uchun prefix doubling nechta davr (round) bajaradi va nega?"
    options:
      - "n ta: har davrda bitta suffix o'z yakuniy o'rniga qo'yiladi"
      - "2 ta: birinchi davr rank beradi, ikkinchisi tenglikni yechadi"
      - "~18 ta (ceil(log2 n)): prefiks har davrda ikkilanadi"
      - "~450 ta (sqrt(n)): har davrda prefiks sqrt(n) belgiga uzayadi"
    answer: 2
    explain: "Davr k dan keyin suffix'lar 2^k belgilik prefikslari bo'yicha tartiblangan. 2^k >= n bo'lganda prefikslar butun suffix'ga teng va hammasi farqli. n = 200000 uchun 2^18 = 262144 >= n, demak ko'pi bilan 18 davr (ko'pincha oldinroq to'xtaydi, rank'lar hammasi farqli bo'lganda)."
  - q: "s = \"abab\" ning turli (takrorlanmaydigan) substring'lari soni nechta? (suffix array: [2, 0, 3, 1], LCP: [0, 2, 0, 1])"
    options:
      - "10: n(n + 1)/2 ning o'zi"
      - "6: 10 - 4"
      - "7: 10 - (0 + 2 + 0 + 1)"
      - "8: 10 - 2"
    answer: 2
    explain: "Har suffix o'z prefikslarini beradi: jami n(n + 1)/2 = 10 ta substring (takrorlar bilan). Tartibda qo'shni suffix bilan umumiy LCP uzunlikdagi prefikslar avval sanalgan, shuning uchun ularni ayiramiz: 10 - 3 = 7: a, b, ab, ba, aba, bab, abab. n(n + 1)/2 ning o'zini javob deb olish takrorlarni hisobga olmaydi."
  - q: "10^6 belgili o'zgarmas matnda 10^5 ta turli naqsh so'rovi kelmoqda. Qaysi yondashuv mantiqiy?"
    options:
      - "Har so'rovda KMP: naqshni qayta ishlab, butun matnni O(n + m) da bir marta o'qish"
      - "Har so'rovda naive qidiruv: qo'shimcha xotira ketmagani uchun u eng tejamli yechim"
      - "Har so'rovda oynalar xeshini solishtirish: matnni tekshiruvsiz O(1) da javoblaydi"
      - "Suffix array'ni bir marta qurib, keyin har so'rovga O(m log n) da javob berish"
    answer: 3
    explain: "Matn o'zgarmas va so'rovlar ko'p bo'lsa, narx bir marta to'lanadi va so'rovlar ikkita logarifmik qadamga tushadi. KMP va naive har so'rovda butun matnni o'qiydi (~ 10^11 amal). Xesh variantida har so'rov baribir O(n) va ehtimoliy. Suffix array faqat n ta son saqlaydi."
task:
  title: "Turli substring'lar soni"
  prompt: |
    `countDistinct(s)` funksiyasini yozing. U s satrining turli (matni bo'yicha takrorlanmaydigan) bo'sh bo'lmagan substring'lari sonini qaytarsin.

    Cheklovlar: 0 <= s.length <= 200000. Natija 2^53 dan kichik. Vaqt: O(n log^2 n) yoki yaxshiroq. Bo'sh satr uchun 0.

    Misollar:
    - `countDistinct("aaa")` -> `3` (a, aa, aaa)
    - `countDistinct("abab")` -> `7` (a, b, ab, ba, aba, bab, abab)
    - `countDistinct("banana")` -> `15`
  lang: ts
  starter: |
    function countDistinct(s: string): number {
      // Hozir faqat bir belgili substring'lar soniga teng qiymat qaytaradi
      return s.length;
    }

    console.log(countDistinct("abab"));
  solution: |
    function countDistinct(s: string): number {
      const n = s.length;
      if (n === 0) return 0;
      const sa = Array.from({ length: n }, (_, i) => i);
      let rank: number[] = new Array(n);
      for (let i = 0; i < n; i++) rank[i] = s.charCodeAt(i);
      let next: number[] = new Array(n).fill(0);
      if (n > 1) {
        for (let len = 1; ; len *= 2) {
          const second = (i: number) => (i + len < n ? rank[i + len] : -1);
          sa.sort((a, b) => rank[a] - rank[b] || second(a) - second(b));
          next[sa[0]] = 0;
          for (let i = 1; i < n; i++) {
            const same = rank[sa[i]] === rank[sa[i - 1]] && second(sa[i]) === second(sa[i - 1]);
            next[sa[i]] = next[sa[i - 1]] + (same ? 0 : 1);
          }
          [rank, next] = [next, rank];
          if (rank[sa[n - 1]] === n - 1) break;
        }
      }
      const position: number[] = new Array(n);
      for (let i = 0; i < n; i++) position[sa[i]] = i;
      let total = (n * (n + 1)) / 2;
      let h = 0;
      for (let i = 0; i < n; i++) {
        if (position[i] === 0) {
          h = 0;
          continue;
        }
        const j = sa[position[i] - 1];
        while (i + h < n && j + h < n && s[i + h] === s[j + h]) h++;
        total -= h;
        if (h > 0) h--;
      }
      return total;
    }

    console.log(countDistinct("abab"));
  solutionNotes: |
    - Har suffix o'z prefikslari bilan jami n(n + 1)/2 ta substring beradi (takrorlar bilan). Tartiblangan suffix'larda qo'shni suffix bilan umumiy prefiks (LCP) uzunligicha prefikslar avval sanalgan, shuning uchun javob n(n + 1)/2 minus LCP yig'indisi.
    - Suffix array'ni prefix doubling bilan quramiz: har davrda (rank[i], rank[i + len]) juftligi bo'yicha tartiblab, rank'larni yangilaymiz (ikkinchi kalit tugagan suffix uchun -1). Davrlar soni ceil(log2 n), har davr O(n log n): jami O(n log^2 n).
    - LCP'ni Kasai usulida O(n) da topamiz: suffix i ning tartibdagi oldingisi bilan umumiy prefiksi h bo'lsa, i + 1 uchun kamida h - 1.
    - Xotira O(n). Nozik joylar: bo'sh satr, bitta belgi (javob 1), hamma belgi bir xil (javob n).
  checklist:
    - "Bo'sh satr uchun 0, bitta belgi uchun 1"
    - "'aaa' -> 3, 'abab' -> 7, 'banana' -> 15"
    - "Kichik satrlarda Set asosidagi brute force bilan bir xil"
    - "a^200000 va (ab)^100000 satrlarida tez ishlaydi"
---

## Muammo

KMP, Z-function va Rabin-Karp (87-89 darslar) har so'rovda matnni boshidan oxirigacha o'qiydi. Matn bir marta beriladi va o'zgarmasa, lekin so'rovlar ko'p bo'lsa, bu isrof: masalan, 10^6 belgili log arxivida 10^5 ta turli qator qidirilsa, har so'rovga O(n) umumiy ~ 10^11 amal beradi. Xuddi shu holat DNK bazasida, kod qidiruvida, "bu so'z qaysi hujjatlarda bor" tizimlarida uchraydi. Matnni oldindan shunday qayta ishlash kerakki, har so'rov matnning uzunligiga emas, faqat naqshning uzunligiga (va logarifmga) bog'liq bo'lsin.

G'oya: naqsh P ning har bir uchrashi matnning biror pozitsiyasidan boshlanadi, ya'ni shu pozitsiyadan boshlanuvchi suffix'ning prefiksi P ga teng. Agar hamma suffix'larni leksikografik (lug'at) tartibda joylashtirsak, P bilan boshlanadigan suffix'lar yonma-yon turadi va ularni binary search bilan topish mumkin. Mana shu tartiblangan suffix'lar ro'yxati - suffix array.

```ts run
function naiveSuffixArray(s: string): number[] {
  const order = Array.from({ length: s.length }, (_, i) => i);
  order.sort((a, b) => {
    const x = s.slice(a);
    const y = s.slice(b);
    return x < y ? -1 : x > y ? 1 : 0;
  });
  return order;
}

const text = "cabaca";
const sa = naiveSuffixArray(text);
for (let i = 0; i < sa.length; i++) console.log(`${i} ${sa[i]} ${text.slice(sa[i])}`);

// Tartiblangan qo'shni suffix'lar umumiy prefiksi: tartiblash kamida shuncha belgini o'qishi shart
for (const n of [250, 500, 1000]) {
  const s = "a".repeat(n);
  const order = naiveSuffixArray(s);
  let total = 0;
  for (let i = 1; i < n; i++) {
    let k = 0;
    while (order[i] + k < n && order[i - 1] + k < n && s[order[i] + k] === s[order[i - 1] + k]) k++;
    total += k;
  }
  console.log(`n=${n} qo'shni suffix'lar umumiy prefiks yig'indisi=${total}`);
}
```

```text
0 5 a
1 1 abaca
2 3 aca
3 2 baca
4 4 ca
5 0 cabaca
n=250 qo'shni suffix'lar umumiy prefiks yig'indisi=31125
n=500 qo'shni suffix'lar umumiy prefiks yig'indisi=124750
n=1000 qo'shni suffix'lar umumiy prefiks yig'indisi=499500
```

Birinchi qismda `cabaca` ning oltita suffix'i tartiblangan holda: `a`, `abaca`, `aca`, `baca`, `ca`, `cabaca`. Ustun 2 (`sa[i]`) boshlanish indekslari: suffix array `[5, 1, 3, 2, 4, 0]`. Ikkinchi qismda sodda qurishning narxi ko'rinadi: a^n da qo'shni suffix'lar n(n - 1)/2 belgiga mos tushadi. Qo'shni juftlarning har birini tartiblash kamida bir marta solishtirishi shart (aks holda ularning o'zaro tartibi noma'lum), shuning uchun satr taqqoslaydigan har qanday saralash a^n da Theta(n^2) belgi o'qiydi. Sodda qurish O(n^2 log n) (n log n ta taqqoslash, har biri O(n)). Pastda uni O(n log^2 n) ga tushiramiz.

## Asosiy g'oya

### Qidiruv: binary search

P naqshi uchun ikkita chegara topamiz: lower bound - birinchi suffix, uning dastlabki |P| belgisi P dan kichik emas; upper bound - birinchi suffix, uning dastlabki |P| belgisi P dan katta. Ikkalasi orasidagi bo'lak (lower, upper) - P bilan boshlanadigan suffix'lar. Ularning soni upper - lower, boshlanish pozitsiyalari sa[lower .. upper - 1]. Binary search ichida taqqoslash faqat |P| belgi oladi. Natija: O(m log n) vaqt, bu yerda m = |P|, n - matn uzunligi (28-darsdagi binary search chegaralari, bu yerda predikat "suffix prefiksi < P").

Misol: `cabaca` da `ca` ni qidiramiz (m = 2). Tartiblangan suffix'larning dastlabki 2 belgisi: `a`, `ab`, `ac`, `ba`, `ca`, `ca`. `ca` dan kichik emas birinchisi 4-indeksda (lower = 4), katta birinchisi yo'q, ya'ni 6 (upper = 6). Bo'lak sa[4..5] = [4, 0]: `ca` pozitsiyalar 4 va 0 da uchraydi, soni 2.

### Qurish: prefix doubling

Hamma suffix'ni to'g'ridan-to'g'ri solishtirish qimmat. Kuzatish: ikki suffix'ni dastlabki 2L belgisi bo'yicha solishtirish uchun avval L belgilik prefikslarning tartibi (rank) yetarli. Suffix i ning 2L belgilik prefiksi = i dan boshlanuvchi L belgi + (i + L) dan boshlanuvchi L belgi. Demak 2L belgilik prefikslarni juftlik (rank[i], rank[i + L]) bo'yicha tartiblash mumkin: birinchi komponent birinchi yarim, ikkinchisi ikkinchi yarim. Agar i + L satrdan tashqarida bo'lsa, ikkinchi komponent -1 (suffix tugagan va eng kichik hisoblanadi: `a` < `ab`).

Algoritm: avval rank = belgi kodi (L = 1 prefikslar). Keyin L = 1, 2, 4, ... uchun: juftlik (rank[i], rank[i + L]) bo'yicha sa ni tartiblaymiz, so'ng yangi rank'ni belgilaymiz (teng juftliklar bir xil rank oladi). Hamma rank farqli bo'lganda to'xtaymiz. Har davrda tartiblangan prefiks uzunligi ikki baravar oshadi, shuning uchun davrlar soni ceil(log2 n).

Qo'lda: s = `cabaca` (n = 6). Birinchi rank belgilar bo'yicha: a = 0, b = 1, c = 2.

| i | suffix | rank (1 belgi) | juftlik (L = 1) | rank (2 belgi) | juftlik (L = 2) | rank (4 belgi) |
|---|--------|----------------|-----------------|----------------|-----------------|----------------|
| 0 | cabaca | 2 | (2, 0) | 4 | (4, 3) | 5 |
| 1 | abaca | 0 | (0, 1) | 1 | (1, 2) | 1 |
| 2 | baca | 1 | (1, 0) | 3 | (3, 4) | 3 |
| 3 | aca | 0 | (0, 2) | 2 | (2, 0) | 2 |
| 4 | ca | 2 | (2, 0) | 4 | (4, -1) | 4 |
| 5 | a | 0 | (0, -1) | 0 | (0, -1) | 0 |

L = 1 davrida juftliklar tartiblanadi: (0,-1) i = 5, (0,1) i = 1, (0,2) i = 3, (1,0) i = 2, (2,0) i = 0 va i = 4 (ikkalasi teng: `ca` = `ca`). Rank'lar 0, 1, 2, 3, 4, 4. i = 0 va i = 4 hali farqlanmadi: ikkalasining dastlabki 2 belgisi `ca`. L = 2 davrida juftliklar yangi rank'lar bilan olinadi: i = 4 uchun ikkinchi komponent i + 2 = 6 >= n, ya'ni -1, i = 0 uchun rank[2] = 3. (4, -1) < (4, 3), demak i = 4 oldin turadi. Endi hamma rank farqli (0, 1, 2, 3, 4, 5): suffix array rank'ning teskarisi, `sa = [5, 1, 3, 2, 4, 0]`. Ikki davr yetdi: 4 belgilik prefikslar hamma suffix'ni farqladi, chunki `ca` (i = 4) 2 belgidan keyin tugaydi, `cabaca` (i = 0) esa davom etadi.

## Chuqurroq: to'g'rilik, murakkablik va LCP

### Invariant va narx

Invariant (7-dars): L belgilik davrdan keyin rank[i] == rank[j] bo'ladi faqat va faqat i va j dan boshlanuvchi suffix'larning dastlabki L belgisi bir xil bo'lsa (suffix qisqa bo'lsa, uning butun suffix'i), va rank'lar tartibi shu prefikslarning lug'at tartibiga mos. Induksiya: 2L belgilik prefiks - ikki L belgilik prefiksning birlashmasi, juftlik tartibi lug'at tartibiga teng; "tugagan" suffix uchun ikkinchi bo'lak bo'sh satr, u har qanday bo'sh bo'lmagan satrdan kichik, shuning uchun -1.

Narx: ceil(log2 n) davr; har davrda `sort` O(n log n) taqqoslash (har taqqoslash O(1): ikkita rank), shuning uchun jami O(n log^2 n) vaqt, O(n) xotira. Har davrda tartiblash o'rniga sanab saralash (counting sort / radix sort, 26-dars) ishlatilsa, O(n log n) bo'ladi: cp-algorithms maqolasi aynan shu variantni beradi. Chiziqli vaqtli algoritmlar ham bor (masalan SA-IS), lekin ular bu kursdan tashqarida. n = 200 000 da O(n log^2 n) amalda ham tez: bu darsdagi mashq testlari bir soniyadan kam vaqtda ishlaydi.

### LCP massivi va Kasai algoritmi

LCP massivi: lcp[i] - tartiblangan suffix sa[i - 1] va sa[i] ning umumiy prefiksi uzunligi. `cabaca` uchun: `a`/`abaca` = 1, `abaca`/`aca` = 1, `aca`/`baca` = 0, `baca`/`ca` = 0, `ca`/`cabaca` = 2: lcp = [0, 1, 1, 0, 0, 2].

Uni hamma juftlik uchun taqqoslab topish O(n^2) bo'lardi. Kasai algoritmi (cp-algorithms'dagi Kasai bo'limi) suffix'larni boshlanish tartibida (i = 0, 1, ...) ko'radi. Kuzatish: suffix i va tartibda undan oldingi suffix j ning umumiy prefiksi h > 0 bo'lsa, ularning birinchi belgisini olib tashlasak, i + 1 va j + 1 ning umumiy prefiksi h - 1 bo'ladi. i + 1 ning haqiqiy tartibdagi qo'shnisi bilan LCP bundan kam emas (oradagi suffix'lar ham shu prefiksga ega). Shuning uchun h ni i + 1 da noldan emas, h - 1 dan boshlaymiz. h har qadamda ko'pi bilan 1 ga kamayadi va n dan oshmaydi: jami o'sishlar 2n dan ko'p emas (amortizatsiya, 5-dars). O(n) vaqt.

LCP bilan ko'p masala hal bo'ladi: turli substring'lar soni n(n + 1)/2 - sum(lcp). `cabaca`: 21 - 4 = 17 (21 ta (pozitsiya, uzunlik) juftligidan 4 tasi takror). Eng uzun takrorlanuvchi substring: max(lcp) uzunlikdagi prefiks (`banana` da `ana`). Ikki suffix orasidagi LCP esa lcp massivining shu oraliqdagi minimumi: RMQ masalasi (50-dars segment tree).

### Chekka holatlar

- **Bo'sh va bitta belgili satr.** n = 0 va n = 1 da sort hech narsa qilmaydi, davr kerak emas: kodda alohida tekshiriladi.
- **Barcha belgilar bir xil.** a^n da rank'lar har davrda sekin farqlanadi: ceil(log2 n) davr talab qilinadi (eng yomon holat davrlar bo'yicha).
- **Sentinel.** Ba'zi manbalarda satr oxiriga hamma belgidan kichik `$` qo'shiladi. Biz -1 kalit bilan kodda sentinelsiz ishlaymiz.
- **Satr taqqoslash.** `slice` va `<` UTF-16 code unit tartibida solishtiradi (13-dars); sort va qidiruv bir xil tartibni ishlatishi shart.

## Misol: suffix array, qidiruv va LCP

```ts run
function buildSuffixArray(s: string): number[] {
  const n = s.length;
  const sa = Array.from({ length: n }, (_, i) => i);
  if (n <= 1) return sa;
  let rank: number[] = new Array(n);
  for (let i = 0; i < n; i++) rank[i] = s.charCodeAt(i);
  let next: number[] = new Array(n).fill(0);
  for (let len = 1; ; len *= 2) {
    const second = (i: number): number => (i + len < n ? rank[i + len] : -1);
    sa.sort((a, b) => rank[a] - rank[b] || second(a) - second(b));
    next[sa[0]] = 0;
    for (let i = 1; i < n; i++) {
      const same = rank[sa[i]] === rank[sa[i - 1]] && second(sa[i]) === second(sa[i - 1]);
      next[sa[i]] = next[sa[i - 1]] + (same ? 0 : 1);
    }
    [rank, next] = [next, rank];
    if (rank[sa[n - 1]] === n - 1) break;
  }
  return sa;
}

function lcpArray(s: string, sa: number[]): number[] {
  const n = s.length;
  const position: number[] = new Array(n);
  for (let i = 0; i < n; i++) position[sa[i]] = i;
  const lcp: number[] = new Array(n).fill(0);
  let h = 0;
  for (let i = 0; i < n; i++) {
    if (position[i] === 0) {
      h = 0;
      continue;
    }
    const j = sa[position[i] - 1];
    while (i + h < n && j + h < n && s[i + h] === s[j + h]) h++;
    lcp[position[i]] = h;
    if (h > 0) h--;
  }
  return lcp;
}

function findAll(s: string, sa: number[], pattern: string): number[] {
  const m = pattern.length;
  const prefix = (idx: number): string => s.slice(sa[idx], sa[idx] + m);
  let lo = 0;
  let hi = sa.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (prefix(mid) < pattern) lo = mid + 1;
    else hi = mid;
  }
  const lower = lo;
  hi = sa.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (prefix(mid) <= pattern) lo = mid + 1;
    else hi = mid;
  }
  return sa.slice(lower, lo).sort((a, b) => a - b);
}

const text = "cabaca";
const sa = buildSuffixArray(text);
const lcp = lcpArray(text, sa);
console.log("sa  " + sa.join(" "));
console.log("lcp " + lcp.join(" "));
for (const pattern of ["ca", "a", "cab", "x", "acab"]) {
  console.log(`${pattern}: ${JSON.stringify(findAll(text, sa, pattern))}`);
}

const total = (text.length * (text.length + 1)) / 2 - lcp.reduce((a, b) => a + b, 0);
console.log("turli substring'lar: " + total);

const banana = "banana";
const bananaSa = buildSuffixArray(banana);
const bananaLcp = lcpArray(banana, bananaSa);
let best = 0;
for (let i = 1; i < banana.length; i++) if (bananaLcp[i] > bananaLcp[best]) best = i;
console.log("banana sa " + bananaSa.join(" ") + ", eng uzun takror: " + banana.slice(bananaSa[best], bananaSa[best] + bananaLcp[best]));

// Tasodifiy tekshiruv: sodda tartiblash va Set bilan
let seed = 17;
function nextInt(limit: number): number {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return (seed >>> 16) % limit;
}
let different = 0;
for (let round = 0; round < 300; round++) {
  let s = "";
  const length = nextInt(16);
  for (let i = 0; i < length; i++) s += "abc"[nextInt(3)];
  const fast = buildSuffixArray(s);
  const slow = Array.from({ length: s.length }, (_, i) => i).sort((a, b) => (s.slice(a) < s.slice(b) ? -1 : 1));
  const lcpSum = lcpArray(s, fast).reduce((a, b) => a + b, 0);
  const distinct = new Set<string>();
  for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) distinct.add(s.slice(i, j));
  if (JSON.stringify(fast) !== JSON.stringify(slow) || (s.length * (s.length + 1)) / 2 - lcpSum !== distinct.size) different++;
}
console.log("farq qilgan holatlar: " + different);
```

```text
sa  5 1 3 2 4 0
lcp 0 1 1 0 0 2
ca: [0,4]
a: [1,3,5]
cab: [0]
x: []
acab: []
turli substring'lar: 17
banana sa 5 3 1 0 4 2, eng uzun takror: ana
farq qilgan holatlar: 0
```

`findAll` ikkita binary search qiladi: `prefix(mid) < pattern` birinchisi (lower bound), `<=` ikkinchisi (upper bound). Taqqoslash `slice` bilan faqat m belgi oladi, shuning uchun jami O(m log n). Natija pozitsiyalar tartiblanib qaytariladi, chunki suffix array tartibi emas, matndagi tartib odatda kerak. `x` yo'q, `acab` ham yo'q: bo'sh ro'yxat. `banana` da suffix array `[5, 3, 1, 0, 4, 2]`, eng uzun takrorlanuvchi bo'lak `ana`.

### Mashq: turli substring'lar soni

`countDistinct(s)` - s ning turli bo'sh bo'lmagan substring'lari soni. Yuqoridagi qismlar (suffix array, LCP) kerak bo'ladi. Starter hozir s.length ni qaytaradi.

```ts run
function countDistinct(s: string): number {
  // Hozir faqat bir belgili substring'lar soniga teng qiymat qaytaradi
  return s.length;
}

console.log(countDistinct("abab"));
```

```ts test
function brute(s: string): number {
  const seen = new Set<string>();
  for (let i = 0; i < s.length; i++) {
    for (let j = i + 1; j <= s.length; j++) seen.add(s.slice(i, j));
  }
  return seen.size;
}
check("bo'sh satr: 0", () => countDistinct("") === 0);
check("bitta belgi: 1", () => countDistinct("x") === 1);
check("aaa -> 3", () => countDistinct("aaa") === 3);
check("abab -> 7", () => countDistinct("abab") === 7);
check("banana -> 15", () => countDistinct("banana") === 15);
check("barcha uch harfli satrlar (uzunlik <= 7) brute force bilan bir xil", () => {
  const letters = ["a", "b", "c"];
  const walk = (s: string, left: number): boolean => {
    if (countDistinct(s) !== brute(s)) return false;
    if (left === 0) return true;
    for (const letter of letters) if (!walk(s + letter, left - 1)) return false;
    return true;
  };
  return walk("", 7);
});
check("a x 200000 -> 200000", () => countDistinct("a".repeat(200000)) === 200000);
check("(ab) x 100000 -> 2n - 1 = 399999", () => countDistinct("ab".repeat(100000)) === 399999);
```

## Qachon qo'llamaslik kerak

- **Bitta yoki bir nechta so'rov.** Suffix array qurish O(n log^2 n), bitta qidiruv uchun KMP yoki `indexOf` (87-dars) O(n) da tugaydi. Qurish faqat so'rovlar soni q ko'p bo'lganda to'lanadi (q * n ga nisbatan n log^2 n + q * m log n).
- **Matn o'zgarib tursa.** Har o'zgarishda massivni qayta qurish kerak. Dinamik ma'lumotda trie (49-dars) yoki boshqa tuzilma, yoki inverted index mos.
- **Faqat so'zlar bo'yicha qidiruv.** Matn so'zlarga bo'linadigan bo'lsa (qidiruv tizimi), har suffix emas, har so'zni indekslash arzonroq: hash table (14-dars) yoki inverted index.
- **Xotira juda tor.** n ta son va qurish vaqtidagi rank massivlari (3n atrofida) katta matnda sezilarli. Juda katta matn uchun siqilgan tuzilmalar bor, bu kursdan tashqarida.
- **Faqat takrorlarni tekshirish.** "Uzunligi k bo'lgan takror bormi?" masalasida rolling hash (88-dars) kodda sodda va O(n) kutilgan; suffix array qurish ortiqcha. Suffix array afzalligi: har k uchun bir marta qurilgan massivdan max(lcp) olib, deterministik javob berish.
- **Qisqa satr.** Yuzlab belgigacha oddiy `slice` bilan tartiblash va O(n^2) taqqoslash yetarli.

## Intervyuda

Suffix array intervyuda kam so'raladi, lekin suffix tuzilmalari va LCP g'oyasi qiyin masalalarda yordam beradi. Tipik masalalar: "Longest Duplicate Substring" (LCP maksimumi yoki xesh bilan binary search, 88-dars), "Number of Distinct Substrings in a String" (aynan shu darsdagi mashq), "Longest Repeating Substring", "Longest Common Substring" ikki satr uchun (satrlarni separator bilan birlashtirib, suffix array va LCP). Odatda to'g'ri javob: avval O(n^2) yoki xesh yechimini ayting, so'ngra suffix array g'oyasini (tartiblangan suffix'lar va qo'shnilarning LCP'si) tushuntiring.

Tanib olish belgisi: "ko'p so'rov, o'zgarmas matn", "turli substring'lar", "eng uzun takror". Ko'p xatolar: tugagan suffix uchun ikkinchi kalitni -1 o'rniga 0 qilish (haqiqiy rank bilan adashadi); har davrdan keyin rank'larni siqmasdan (teng juftlik bir xil rank) ishlatish; upper bound'da `<=` o'rniga `<` yozish (soni 0 chiqadi); LCP ni suffix tartibi emas, boshlanish tartibi bo'yicha indekslash; Kasai'da h ni har i da nolga tushirish (O(n^2) bo'lib qoladi).

## Xulosa

- Suffix array - suffix'larning boshlanish indekslari, leksikografik tartibda. P ning hamma uchrashlari shu massivda bitta uzluksiz bo'lak: ularni ikkita binary search (lower va upper bound) bilan O(m log n) da topamiz.
- Prefix doubling: L belgilik prefikslarning rank'laridan 2L belgilik prefikslar tartibi juftlik (rank[i], rank[i + L]) bilan olinadi; tugagan suffix uchun ikkinchi kalit -1. ceil(log2 n) davr, har biri O(n log n): jami O(n log^2 n); sanab saralash bilan O(n log n).
- LCP massivi (qo'shni suffix'larning umumiy prefiksi) Kasai usulida O(n) da: h har qadamda ko'pi bilan 1 ga kamayadi, jami o'sishlar 2n dan oshmaydi.
- LCP bilan: turli substring'lar soni n(n + 1)/2 - sum(lcp), eng uzun takror max(lcp).
- Suffix array matn o'zgarmaydigan va so'rovlar ko'p holatlar uchun. Bitta so'rov uchun KMP yoki `indexOf`, takrorni tekshirish uchun rolling hash yetarli.
