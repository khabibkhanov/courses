---
n: 68
slug: dp-holat
title: "DP holatini loyihalash: state, o'tish, asos, tartib"
summary: "DP ning eng qiyin qismi: holatni to'g'ri tanlash. Holat o'tmishdan kelajak uchun kerakli axborotni saqlashi shart (devorlarni bo'yash va uchta ketma-ket bir yo'q satrlar misollari), juda kichik holat xato beradi, juda katta holat sekin. Brute force rekursiyadan holat parametrlarini ajratish, o'tishlar va bog'liqlik tartibi, asos holatlar va javob joyi, qo'lda to'ldirilgan jadvallar, ko'pi bilan k ta qo'shni bo'lmagan element tanlash mashqi."
duration: 60
sources:
  - id: erickson
    note: "Dinamik dasturlash boblari: DP ni avval rekursiya sifatida yozish, rekursiya parametrlari holatni beradi, javob joyi va to'ldirish tartibini ma'lumotlar bog'liqligidan topish"
  - id: skiena
    note: "Dynamic Programming bobi: rekursiv algoritmdan jadvalga o'tish, rekurrensni tanlash va hisoblash tartibi"
  - id: cph
    note: "Dynamic programming bobi: rekursiv formula (recurrence) yozish, holat parametrlari va asos holatlar"
quiz:
  - q: "Devorlarni uchta rangda bo'yash masalasida (qo'shni devorlar farqli rangda) dp[i] = birinchi i ta devorni bo'yashning eng kam narxi deb holat tanlasak, nima yetishmaydi?"
    options:
      - "Hech narsa: devor raqami i holatni to'liq belgilab beradi"
      - "Har bir devorni har bir rangga bo'yashning alohida narxlari"
      - "Oxirgi devor rangi: keyingi devorning rangi shunga bog'liq"
      - "Devorlarning umumiy soni n: usiz o'tishni yozib bo'lmaydi"
    answer: 2
    explain: "Keyingi devorni bo'yash narxi va ruxsat etilgan ranglar oxirgi devor rangiga bog'liq, dp[i] esa bu axborotni yo'qotadi: eng arzon bo'yash oxirgi devorni ruxsat etilmagan rangda qoldirishi mumkin. Shuning uchun holat (i, oxirgi rang). Ranglar narxi massivning o'zida bor, n esa chegaradir, ikkalasi ham holatga kiritilmaydi."
  - q: "countNoTriple da holat (i, oxirgi ketma-ket birlar soni 0..2). Holatlar soni va vaqt murakkabligi qancha?"
    options:
      - "3 * (n + 1) ta holat, o'tish O(1): O(n)"
      - "2^n ta holat, har biri bitta satr: O(2^n)"
      - "n^2 ta holat, uzunlik va birlar: O(n^2)"
      - "3 ta holat, n ga bog'liq bo'lmagan: O(1)"
    answer: 0
    explain: "i = 0..n va har bir i uchun uchta qiymat: 3(n + 1) holat. O'tishda har biri oldingi qatorning bir-ikkita katagidan hisoblanadi, ya'ni O(1). Jami O(n); n = 40 uchun 43 844 049 029 usul sanaldi, brute force esa 2^40 satrni ko'rib chiqishi kerak edi. 2^n holat noto'g'ri tanlangan (butun satr saqlanadigan) holatga to'g'ri kelardi."
  - q: "Quyidagilardan qaysi biri 'uchta ketma-ket bir bo'lmagan satrlar soni' uchun kam, lekin yetarli holat?"
    options:
      - "Faqat i (uzunlik): oxirgi belgilar ahamiyatsiz"
      - "i va oxiridagi ketma-ket birlar soni (0, 1, 2)"
      - "i va satrdagi birlarning umumiy soni (0 dan i gacha)"
      - "i va butun satr: usiz keyingi belgini tanlab bo'lmaydi"
    answer: 1
    explain: "Keyingi belgini qo'shish mumkinmi, faqat oxirgi ikki belgiga bog'liq: ketma-ket birlar soni shuni aytadi. Faqat i yetmaydi (1 qo'shish mumkin yoki mumkin emasligini bilmaymiz). Birlar umumiy soni ketma-ketlikni ko'rsatmaydi. Butun satr yetarli, lekin 2^n holat beradi, kerak emas."
  - q: "best[i][j] = max(best[i-1][j], best[i-2][j-1] + v). Qaysi to'ldirish tartibi noto'g'ri?"
    options:
      - "i o'sish tartibida, ichida j o'sish tartibida"
      - "j o'sish tartibida, ichida i o'sish tartibida"
      - "i kamayish tartibida, ichida j o'sish tartibida"
      - "i o'sish tartibida, ichida j kamayish tartibida"
    answer: 2
    explain: "Har bir katak i - 1 va i - 2 qatordagi kataklarga bog'liq, ya'ni kichikroq i ga. Shuning uchun i o'sish tartibida bo'lishi shart: i kamayganda kerakli kataklar hali to'ldirilmagan bo'ladi. Ichki sikl yo'nalishi (j) va ikki sikl o'rni almashishi muhim emas, chunki bog'liqlik faqat i bo'yicha."
  - q: "Holat 'tanlangan elementlar soni aniq j ta' deb ta'riflansa, ko'pi bilan k ta tanlash masalasining javobi qayerda?"
    options:
      - "best[n][j] ning j = 0..k bo'yicha eng kattasida"
      - "best[n][k] da: ko'p element doim ko'p foyda"
      - "best[n][0] da: natijalar shu ustunga yig'iladi"
      - "best[0][k] da: jadval oxiridan to'lib boradi"
    answer: 0
    explain: "'Aniq j ta' ta'rifida best[n][k] faqat k ta tanlangan holatni beradi, k dan kam tanlash (masalan, manfiy qiymatlar tufayli) undan yaxshiroq bo'lishi mumkin. 'Ko'pi bilan j ta' ta'rifida javob best[n][k]. Bu javob joyi holat ta'rifidan kelib chiqishining yana bir namunasi."
  - q: "Nega holatga i ning o'zidan tashqari butun satrni (yoki tanlovlar tarixini) kiritish yomon?"
    options:
      - "Kod murakkablashadi, ammo holatlar soni va ish vaqti o'zgarmaydi"
      - "Natija noto'g'ri chiqadi, chunki tarix o'tish formulasini buzadi"
      - "Rekursiya cheksiz bo'lib qoladi, chunki holat hech qachon takrorlanmaydi"
      - "Holatlar eksponensial ko'payib, DP brute force'ga aylanadi"
    answer: 3
    explain: "Tarixning har bir turli qiymati alohida holat bo'lib qoladi, shuning uchun bir xil kelajakli turli tarixlar birlashtirilmaydi. Natija to'g'ri bo'lishi mumkin, lekin 2^n tartibidagi holat va vaqt. Yaxshi holat tarixning faqat kelajakka ta'sir qiladigan qismini saqlaydi."
task:
  title: "Ko'pi bilan k ta qo'shni bo'lmagan element"
  prompt: |
    `values` massividan ko'pi bilan `k` ta elementni tanlang: ikkita qo'shni indeksli elementni birga tanlab bo'lmaydi. Tanlangan elementlar yig'indisi eng katta bo'lsin. Hech narsa tanlamaslik mumkin (yig'indi 0), shuning uchun javob hech qachon 0 dan kichik emas.

    `maxPickK(values, k)` funksiyasini yozing.

    Cheklovlar: 0 <= n <= 2000, 0 <= k <= 1000, -1000 <= values[i] <= 1000. Vaqt O(n * k).

    Misollar:
    - `maxPickK([2, 7, 9, 3, 1], 2)` -> `11` (2 + 9)
    - `maxPickK([4, 1, 1, 4], 1)` -> `4`, `maxPickK([4, 1, 1, 4], 2)` -> `8`
    - `maxPickK([-3, -1, -2], 2)` -> `0`
  lang: ts
  starter: |
    function maxPickK(values: number[], k: number): number {
      // Hozircha k ni hisobga olmaydi: oddiy house robber
      let skip = 0;
      let keep = 0;
      for (const value of values) {
        const next = Math.max(keep, skip + value);
        skip = keep;
        keep = next;
      }
      return keep;
    }

    console.log(maxPickK([2, 7, 9, 3, 1], 2));
  solution: |
    function maxPickK(values: number[], k: number): number {
      const n = values.length;
      // best[i][j]: birinchi i ta elementdan, ko'pi bilan j ta, qo'shni emas
      const best: number[][] = [];
      for (let i = 0; i <= n; i++) best.push(new Array(k + 1).fill(0));
      for (let i = 1; i <= n; i++) {
        for (let j = 1; j <= k; j++) {
          const skip = best[i - 1][j];
          const before = i >= 2 ? best[i - 2][j - 1] : 0;
          best[i][j] = Math.max(skip, before + values[i - 1]);
        }
      }
      return best[n][k];
    }

    console.log(maxPickK([2, 7, 9, 3, 1], 2));
  solutionNotes: |
    - Holat: `best[i][j]` - birinchi i ta elementdan, qo'shni bo'lmagan, ko'pi bilan j ta element tanlab olingan eng katta yig'indi. Bitta indeks yetmaydi: j ham javobga ta'sir qiladi.
    - O'tish: i-elementni olmaymiz (`best[i-1][j]`) yoki olamiz (`best[i-2][j-1] + values[i-1]`). Asos: `best[0][*] = 0`, `best[*][0] = 0`. Tartib: i o'sish tartibida. Javob: `best[n][k]`.
    - "Ko'pi bilan" ta'rifi tufayli hech narsa tanlamaslik (0) avtomatik hisobga olinadi va javob oxirgi katakda turadi. "Aniq j ta" ta'rifida esa 0..k bo'yicha maksimum kerak bo'lardi.
    - Vaqt O(n * k), xotira O(n * k) (faqat oxirgi uch qatorni saqlab O(k) ga tushirish mumkin).
  checklist:
    - "Bo'sh massiv va k = 0 da 0 qaytadi"
    - "k kichik bo'lsa, house robber'dan kam natija beradi"
    - "Manfiy qiymatlarni tanlamaydi (hech narsa tanlamaslik mumkin)"
    - "k >= ceil(n / 2) bo'lganda oddiy house robber bilan bir xil"
    - "n = 2000, k = 1000 da tez ishlaydi"
---

## Muammo

DP ni o'rganishdagi asosiy qiyinchilik formulalarni yozish emas. Holatni topishdir: nimani `dp` ning indeksi qilamiz? Noto'g'ri tanlangan holat ikki xil ko'rinadi: yo yechim xato javob beradi, yo yechim to'g'ri, lekin sekin.

Misol. Ko'chada n ta devor, ularni uch xil rangdan biriga bo'yaymiz. i-devorni c-rangda bo'yash narxi `cost[i][c]`. Qo'shni devorlar bir xil rangda bo'lmasligi shart. Umumiy narx eng kam bo'lsin. Brute force: birinchi devor uchun 3 ta tanlov, qolganlari uchun 2 tadan: 3 * 2^(n - 1) variant. n = 30 da bu 1.6 milliarddan ko'p.

Birinchi urinish: 66-67-darslardagi kabi `dp[i]` = birinchi i ta devorni bo'yashning eng kam narxi. O'tish qanday bo'ladi? i-devorni bo'yash narxi `cost[i][c]`, lekin c ni tanlash uchun (i-1)-devor c rangda emasligini bilishimiz kerak, `dp[i-1]` esa oxirgi devor qaysi rangda ekanini aytmaydi. Eng arzon bo'yash oxirgi devorni aynan keyingi devor uchun eng qulay rangda qoldirmasligi mumkin. Greedy ("har devorga oldingidan farqli eng arzon rang") ham xuddi shu sababdan xato. Kod bilan tekshiramiz: brute force, greedy va to'g'ri holatli DP yonma-yon.

```ts run
function makeRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state;
  };
}

// Brute force: barcha bo'yash usullari, 3 * 2^(n-1) ta to'g'ri variant
function paintBrute(cost: number[][], i = 0, last = -1): number {
  if (i === cost.length) return 0;
  let best = Infinity;
  for (let color = 0; color < 3; color++) {
    if (color === last) continue;
    best = Math.min(best, cost[i][color] + paintBrute(cost, i + 1, color));
  }
  return best;
}

// Greedy: har devor uchun oldingisidan farqli eng arzon rang
function paintGreedy(cost: number[][]): number {
  let total = 0;
  let last = -1;
  for (const row of cost) {
    let pick = -1;
    for (let color = 0; color < 3; color++) {
      if (color !== last && (pick === -1 || row[color] < row[pick])) pick = color;
    }
    total += row[pick];
    last = pick;
  }
  return total;
}

// DP: dp[i][c] = i + 1 ta devor bo'yaldi va oxirgisi c rangda bo'lgandagi eng kam narx
function paintDp(cost: number[][]): number[][] {
  const dp: number[][] = [];
  for (let i = 0; i < cost.length; i++) {
    const row: number[] = [];
    for (let color = 0; color < 3; color++) {
      if (i === 0) {
        row.push(cost[0][color]);
      } else {
        const prev = dp[i - 1];
        const other = Math.min(prev[(color + 1) % 3], prev[(color + 2) % 3]);
        row.push(cost[i][color] + other);
      }
    }
    dp.push(row);
  }
  return dp;
}

const cost = [
  [6, 3, 9],
  [8, 5, 7],
  [8, 9, 5],
  [7, 9, 7],
];
const table = paintDp(cost);
for (let i = 0; i < table.length; i++) console.log(`dp[${i}] = ${table[i].join(" ")}`);
console.log("javob:", Math.min(...table[table.length - 1]), "brute:", paintBrute(cost), "greedy:", paintGreedy(cost));

const rng = makeRng(99);
let greedyWrong = 0;
let dpWrong = 0;
for (let t = 0; t < 500; t++) {
  const n = 1 + (rng() % 8);
  const rows: number[][] = [];
  for (let i = 0; i < n; i++) rows.push([1 + (rng() % 9), 1 + (rng() % 9), 1 + (rng() % 9)]);
  const want = paintBrute(rows);
  if (paintGreedy(rows) !== want) greedyWrong++;
  const last = paintDp(rows)[n - 1];
  if (Math.min(...last) !== want) dpWrong++;
}
console.log("greedy xato:", greedyWrong, "dp xato:", dpWrong);
```

```text
dp[0] = 6 3 9
dp[1] = 11 11 10
dp[2] = 18 19 16
dp[3] = 23 25 25
javob: 23 brute: 23 greedy: 25
greedy xato: 155 dp xato: 0
```

Misolimizda greedy 25 topdi, to'g'ri javob 23; 500 ta tasodifiy kirishning 155 tasida greedy xato qildi. DP hamma joyda brute force bilan mos keldi. Farq: DP holatga rangni kiritdi. Bu darsda shunday qarorni qanday qabul qilishni o'rganamiz.

## Asosiy g'oya

### Holat nimadan iborat bo'lishi kerak

DP'ning ishlash sharti: kichik masalaning javobi bir marta hisoblanadi va keyin undan har xil joydan foydalaniladi. Bu mumkin bo'lishi uchun holat quyidagi xususiyatga ega bo'lishi kerak:

> **Kelajak o'tmishga faqat holat orqali bog'liq.** Qolgan qarorlar qanday natijaga olib kelishi va ular qancha turishi faqat holatga bog'liq, o'sha holatga qanday yo'l bilan kelganimizga bog'liq emas.

Devorlarda keyingi qarorlar uchun o'tmishdan faqat oxirgi devor rangi kerak: oldingi devorlar qanday bo'yalgani endi ahamiyatsiz. Demak holat (i, oxirgi rang) yetarli. Faqat i kam, chunki kelajak yana oxirgi rangga bog'liq. (i, butun bo'yalish tarixi) yetarli, lekin ortiqcha: 3 * 2^(i-1) turli tarix bor.

Qisqa qoida: **holat kelajak uchun zarur va yetarli axborotning eng kichik to'plami.**

### Holatni topish tartibi

Quyidagi usul 66-darsdagi "avval rekursiya" yo'lini davom ettiradi:

1. **Brute force rekursiyani yozing.** Funksiyaning parametrlari nima? Har bir parametr nima uchun kerak?
2. **Har bir parametr uchun so'rang:** "Kelajakdagi javob bu qiymatga bog'liqmi?" Bog'liq bo'lmasa, uni tashlang. Bog'liq bo'lsa, qoldiring.
3. **Parametr qiymatlari to'plamini cheklang.** Masalan, `last` faqat 0, 1, 2 va "yo'q"; `i` 0 dan n gacha. Bu holatlar sonini beradi.
4. **Holatlar sonini sanang** va o'tishlar narxini ko'paytiring. Bu butun vaqt (66-darsdagi qoida). Katta bo'lsa, holatni kichiklashtirishga urining.
5. Faqat shundan keyin jadvalni yozing: beshta qismni to'ldiring.

Odatiy holat parametrlari (keyingi darslarda hammasi uchraydi):

- **Kirishdagi o'rin:** i (prefiks yoki suffiks), ikkita satrda (i, j) (72-dars), interval (l, r) (74-dars).
- **Qolgan resurs:** sig'im W (69-dars), qolgan summa (70-dars).
- **Oxirgi tanlov:** oxirgi rang, oxirgi belgi, oxirgi tanlangan element (71-dars).
- **Holat bayrog'i:** "hozir ichkaridamiz / tashqaridamiz", "oldingi harakat nima edi".
- **Sanagich:** nechta tanlandi, nechta ishlatildi (quyidagi mashq).
- **Qism to'plam (bitmask):** qaysi elementlar ishlatilgan (76-dars).

### Beshta qism: devorlar

1. **State:** `dp[i][c]` - birinchi i + 1 ta devor bo'yaldi, oxirgisi c rangda, eng kam narx.
2. **O'tish:** `dp[i][c] = cost[i][c] + min(dp[i-1][c'])` barcha c' != c uchun.
3. **Asos:** `dp[0][c] = cost[0][c]`.
4. **Tartib:** i o'sish tartibida (har qator oldingi qatorga tayanadi).
5. **Javob:** `min(dp[n-1][0..2])`: oxirgi devor ixtiyoriy rangda bo'lishi mumkin, shuning uchun javob bitta katak emas, uchtasining minimumi.

Jadvalni qo'lda tekshiramiz. `cost = [[6,3,9],[8,5,7],[8,9,5],[7,9,7]]`.

| i | dp[i][0] | dp[i][1] | dp[i][2] | hisob |
|---|---|---|---|---|
| 0 | 6 | 3 | 9 | asos |
| 1 | 8 + min(3, 9) = 11 | 5 + min(6, 9) = 11 | 7 + min(6, 3) = 10 | oldingi qatorning boshqa ikki ustuni |
| 2 | 8 + min(11, 10) = 18 | 9 + min(11, 10) = 19 | 5 + min(11, 11) = 16 | |
| 3 | 7 + min(19, 16) = 23 | 9 + min(18, 16) = 25 | 7 + min(18, 19) = 25 | |

Javob min(23, 25, 25) = 23. Greedy 25 topdi: 1-devorni 3 ga (rang 1) bo'yadi, bu keyingi devorlarga qimmat ranglarni qoldirdi. Jadvalda esa (3, rang 1) katagi 25, rang 0 esa 23: yo'l (0, 1, 2, 0) = 6 + 5 + 5 + 7 = 23 (ranglar 0, 1, 2, 0).

Vaqt: 3n holat, har birida 2 ta qiyoslash: O(n). Holatga rang qo'shildi: holatlar 3 baravar ko'paydi, lekin vaqt 3 * 2^(n-1) dan O(n) ga tushdi.

## Chuqurroq: yetarlilik, kichiklik va tartib

### Kam, yetarli va ortiqcha holat

"Uchta ketma-ket 1 yo'q" masalasini ko'ring: uzunligi n bo'lgan 0 va 1 dan iborat nechta satr ketma-ket uchta 1 ni o'z ichiga olmaydi? Brute force 2^n satrni tekshiradi.

Satrni chapdan o'ngga yig'amiz. Keyingi belgini qo'shish mumkinmi? 0 har doim mumkin. 1 faqat oxirgi ikki belgi "11" bo'lmasa mumkin. Demak o'tmishdan kerakli axborot: oxiridagi ketma-ket birlar soni (0, 1 yoki 2). Holat: (i, oxiridagi birlar soni t). O'tish:

- 0 qo'shamiz: har qanday t dan t' = 0.
- 1 qo'shamiz: t = 0 dan t' = 1, t = 1 dan t' = 2. t = 2 dan mumkin emas.

```ts run
// Nechta uzunligi n bo'lgan 0/1 satrda ketma-ket uchta 1 yo'q?
// state: (i, oxiridagi ketma-ket birlar soni: 0, 1 yoki 2)
function countNoTriple(n: number): number[][] {
  const dp: number[][] = [[1, 0, 0]]; // bo'sh satr: oxirida 0 ta bir
  for (let i = 1; i <= n; i++) {
    const prev = dp[i - 1];
    dp.push([
      prev[0] + prev[1] + prev[2], // 0 qo'shamiz: ketma-ket birlar uziladi
      prev[0], // 1 qo'shamiz, oldin 0 ta bir edi
      prev[1], // 1 qo'shamiz, oldin 1 ta bir edi
    ]);
  }
  return dp;
}

function brute(n: number): number {
  let count = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    const bits = mask.toString(2).padStart(n, "0");
    if (!bits.includes("111")) count++;
  }
  return count;
}

const table = countNoTriple(5);
for (let i = 0; i <= 5; i++) {
  const total = table[i][0] + table[i][1] + table[i][2];
  console.log(`i=${i} [${table[i].join(", ")}] jami=${total} brute=${brute(i)}`);
}
console.log(countNoTriple(40)[40].reduce((a, b) => a + b, 0));
```

```text
i=0 [1, 0, 0] jami=1 brute=1
i=1 [1, 1, 0] jami=2 brute=2
i=2 [2, 1, 1] jami=4 brute=4
i=3 [4, 2, 1] jami=7 brute=7
i=4 [7, 4, 2] jami=13 brute=13
i=5 [13, 7, 4] jami=24 brute=24
43844049029
```

Qo'lda tekshirish: i = 3 da jami 7 = 2^3 - 1: sakkizta satrdan faqat "111" taqiqlangan. i = 4 da 16 - 3 = 13 (taqiqlanganlar: 0111, 1110, 1111). Qatorlar brute force bilan mos va n = 40 da brute force 2^40 ≈ 10^12 satrni ko'rishi kerak edi, DP esa 123 katak to'ldirdi.

Bu masalada boshqa holatlar ham to'g'ri bo'lardi:

- **Kam:** faqat i. 1 qo'shish mumkinligini bilolmaymiz, shuning uchun noto'g'ri.
- **Kam:** (i, birlarning umumiy soni). Soni bor, ketma-ketlik yo'q.
- **Yetarli va kichik:** (i, oxirgi birlar soni 0..2): 3(n + 1) holat.
- **Yetarli, lekin kattaroq:** (i, oxirgi ikki belgi): 4(n + 1) holat. To'g'ri, ammo ortiqcha.
- **Yetarli, lekin ortiqcha:** (i, butun satr): 2^n holat, DP brute force'ga aylanadi.

Kam holat noto'g'ri javob beradi (kelajakni to'liq aniqlay olmaydi). Ortiqcha holat sekin. Maqsad kelajakni aniqlaydigan eng kichik holat.

### Tartib: bog'liqlik graf sifatida

Har bir holat o'zi tayanadigan holatlardan keyin hisoblanishi kerak. Bog'liqliklar (holat A holat B ga tayanadi) yo'naltirilgan graf tashkil qiladi. DP ishlashi uchun bu graf siklsiz bo'lishi kerak va tartib uning topologik saralashi (56-dars). Aksariyat masalalarda bu tartib sodda: i o'sish tartibida, yoki (i, j) bo'yicha ikkita sikl. Jadvalga qarang: o'tishda nimani o'qiyapmiz? Agar hammasi "kichikroq i" bo'lsa, i o'sish tartibi to'g'ri.

Agar holat o'zi bilan bog'liq bo'lib qolsa (masalan, grafda tugun holati qo'shnilarga, ular esa unga tayansa), jadval to'ldirib bo'lmaydi. Chora: holatga monoton o'sadigan o'lcham qo'shish (qadamlar soni: dp[k][v] = k ta qirra ishlatib v ga eng arzon yetish; bu Bellman-Ford g'oyasi, 59-dars) yoki boshqa algoritm (Dijkstra, 58-dars).

Memoization (66-dars) tartibni o'zingiz aniqlashingizni talab qilmaydi: rekursiya bog'liqliklarni o'zi hal qiladi. Lekin sikl bo'lsa, rekursiya cheksiz bo'ladi. Bu holat noto'g'ri ekanligining belgisi.

### Asos holatlar va javob joyi

- **Asos:** o'tishsiz javob ma'lum bo'lgan holatlar. Odatda eng kichik kirish: bo'sh prefiks (`dp[0]`), nol sig'im. Masalan: `dp[0][c] = cost[0][c]` yoki bo'sh satr uchun `[1, 0, 0]`. Asosni yozmasangiz, o'tish massivdan tashqariga o'qiydi.
- **Javob joyi:** holat ta'rifidan kelib chiqadi. Devorlarda javob oxirgi qatorning minimumi (oxirgi rang ixtiyoriy), "uchta bir" masalasida oxirgi qator yig'indisi (barcha t lar). Ta'rif o'zgarsa, javob joyi ham o'zgaradi: "ko'pi bilan j ta" ta'rifida javob `best[n][k]`, "aniq j ta" ta'rifida esa 0..k bo'yicha maksimum.

### Xotira: kerakli qatorlar

Devorlarda `dp[i]` faqat `dp[i-1]` ga tayanadi, shuning uchun bitta qator (3 ta son) yetadi: xotira O(n * 3) dan O(1) ga tushadi. Umumiy qoida: o'tish nechta oldingi qatorni o'qisa, shuncha qatorni saqlaymiz (78-dars).

## Misol: ko'pi bilan k ta qo'shni bo'lmagan element

67-darsdagi house robber'ga cheklov qo'shamiz: elementlardan ko'pi bilan k tasini olish mumkin (yana qo'shni bo'lmagan). Bu yerda `best[i]` yetmaydi: [5, 5, 5, 5] va k = 1 da javob 5, k = 2 da 10. i bir xil, javob esa k ga qarab o'zgaradi. Demak k ham holatga kiradi: `best[i][j]` - birinchi i ta elementdan ko'pi bilan j ta tanlab olingan eng katta yig'indi.

1. **State:** `best[i][j]`, i = 0..n, j = 0..k.
2. **O'tish:** i-elementni olmaymiz: `best[i-1][j]`. Olamiz: `best[i-2][j-1] + values[i-1]` (oldingisini olmaymiz, bitta joy ishlatildi). Ikkalasining maksimumi.
3. **Asos:** `best[0][j] = 0`, `best[i][0] = 0`.
4. **Tartib:** i o'sish tartibida.
5. **Javob:** `best[n][k]`.

`values = [2, 7, 9, 3, 1]`, k = 2 uchun jadvalni qo'lda ko'ramiz (qator = i, ustun = j):

| i (element) | j = 0 | j = 1 | j = 2 |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 1 (2) | 0 | 2 | 2 |
| 2 (7) | 0 | 7 | 7 |
| 3 (9) | 0 | 9 | 11 |
| 4 (3) | 0 | 9 | 11 |
| 5 (1) | 0 | 9 | 11 |

`best[3][2] = max(best[2][2], best[1][1] + 9) = max(7, 2 + 9) = 11`. `best[4][2] = max(best[3][2], best[2][1] + 3) = max(11, 10) = 11`. Javob 11 (2 va 9). Oddiy house robber esa 12 beradi (2 + 9 + 1), lekin u uchinchi elementni ham oladi: k = 2 cheklovi buni taqiqlaydi.

### Mashq: maxPickK

Starter k ni e'tiborsiz qoldiradi (oddiy house robber).

```ts run
function maxPickK(values: number[], k: number): number {
  // Hozircha k ni hisobga olmaydi: oddiy house robber
  let skip = 0;
  let keep = 0;
  for (const value of values) {
    const next = Math.max(keep, skip + value);
    skip = keep;
    keep = next;
  }
  return keep;
}

console.log(maxPickK([2, 7, 9, 3, 1], 2));
```

```ts test
function makeRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state;
  };
}
function brute(values: number[], k: number): number {
  const n = values.length;
  let best = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    let count = 0;
    let sum = 0;
    let ok = true;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        count++;
        sum += values[i];
        if (i + 1 < n && mask & (1 << (i + 1))) ok = false;
      }
    }
    if (ok && count <= k && sum > best) best = sum;
  }
  return best;
}
function robLine(values: number[]): number {
  let skip = 0;
  let keep = 0;
  for (const value of values) {
    const next = Math.max(keep, skip + value);
    skip = keep;
    keep = next;
  }
  return keep;
}
check("bo'sh massiv: 0", () => maxPickK([], 3) === 0);
check("k = 0: hech narsa olinmaydi", () => maxPickK([2, 7, 9, 3, 1], 0) === 0);
check("k = 1 bir xil qiymatlarda: bitta element", () => maxPickK([5, 5, 5, 5], 1) === 5);
check("k = 2: [2, 7, 9, 3, 1] -> 11", () => maxPickK([2, 7, 9, 3, 1], 2) === 11);
check("[4, 1, 1, 4]: k = 1 -> 4, k = 2 -> 8", () => maxPickK([4, 1, 1, 4], 1) === 4 && maxPickK([4, 1, 1, 4], 2) === 8);
check("hammasi manfiy: 0", () => maxPickK([-3, -1, -2], 2) === 0);
check("400 ta tasodifiy kirish brute force bilan bir xil", () => {
  const rng = makeRng(11);
  for (let t = 0; t < 400; t++) {
    const n = rng() % 11;
    const values: number[] = [];
    for (let i = 0; i < n; i++) values.push((rng() % 21) - 8);
    const k = rng() % 6;
    if (maxPickK(values, k) !== brute(values, k)) return false;
  }
  return true;
});
check("k katta bo'lsa house robber bilan bir xil (n = 2000, k = 1000)", () => {
  const values: number[] = [];
  for (let i = 0; i < 2000; i++) values.push((i * 37) % 101);
  return maxPickK(values, 1000) === robLine(values);
});
```

Tahlil: `best[i][j]` jadvali (n + 1) x (k + 1). i-element uchun ikki yo'l bor: o'tkazib yuborish yoki olish. Olishda oldingi element olinmagani uchun `best[i-2]` qatoriga o'tamiz va bitta joy sarflaymiz (`j - 1`). `i = 1` da `best[-1]` o'rniga 0 ishlatiladi. Murakkablik O(n * k). Oddiy house robber esa k >= ceil(n / 2) bo'lganda javobga teng chiqadi.

## Qachon qo'llamaslik kerak

- **Holat kichik emas.** Holatni minimal qilib bo'lmasa (kelajak butun tarixga bog'liq), holatlar soni eksponensial bo'ladi va DP yordam bermaydi. Bunday masalalar ko'pincha NP-qiyin: bitmask (76-dars) faqat n <= 20-25 gacha.
- **Mahalliy qaror yetarli.** Agar mahalliy tanlov isbotlansa, greedy kerak (79-dars). Yuqoridagi devor misoli greedy ishlamaydigan holat, lekin boshqa masalalarda greedy to'g'ri va DP ortiqcha.
- **Holatlar soni katta.** n * k = 10^9 bo'lsa, jadval sig'maydi. Bunday holda holatni boshqa tomondan qaraymiz (masalan, qiymat bo'yicha) yoki boshqa texnika (binary search javob bo'yicha, 29-dars) ishlatamiz.
- **Masala aslida graf masalasi bo'lsa.** Eng qisqa yo'l kabi masalalarda DP o'rniga BFS yoki Dijkstra tabiiy. Bog'liqliklar sikl hosil qilsa, jadvalni to'ldirish tartibi topilmaydi.

## Intervyuda

Intervyuda holat topish ko'pincha so'raladigan narsa: kodni emas, "nima bu holat?" degan savolga javobni tinglashadi. Tavsiya etilgan gap-so'z: "dp[i][c] - birinchi i + 1 ta devor, oxirgisi c rangda, eng kam narx". Keyin o'tishni, asosni va javob joyini aytasiz.

Tez-tez uchraydigan xatolar:

- Greedy ni sinab ko'rmasdan DP yozish yoki aksincha: kichik kirishda qarshi misol topishga urining.
- Holatga yetarli axborot qo'shmaslik: "bu yo'nalish uchun oldingi qadam muhim emasmi?" deb so'rang.
- Javob joyini adashtirish (oxirgi katak o'rniga qatordagi minimum).
- Ortiqcha o'lcham qo'shish va n^3 holatga kelish.
- Tartibni unutish: o'tish `dp[i+1]` ni o'qisa, i ni kamayish tartibida yurish kerak.

Bu darsdagi naqshlarga mos klassik masalalar: "Paint House", "Paint Fence", "Count Vowels Permutation" (oxirgi belgi holatda), "Best Time to Buy and Sell Stock with Cooldown" (bayroq holatda), "Knight Dialer" (oxirgi pozitsiya holatda), "Student Attendance Record II" (ketma-ketlik va sanagich holatda).

## Xulosa

- Holat kelajakni o'tmishdan to'liq ajratishi kerak: undan keyingi qarorlar va ularning narxi faqat holatga bog'liq, unga kelgan yo'lga emas.
- Kam holat (devorlarda faqat i) xato javob beradi, ortiqcha holat (butun tarix) eksponensial vaqt beradi. Maqsad zarur va yetarli axborotning eng kichik to'plami.
- Holatni topish yo'li: brute force rekursiya, har bir parametr kelajakka ta'sir qiladimi, qiymat to'plamini chegaralash, holatlar sonini sanash.
- Beshta qism holat ta'rifidan kelib chiqadi: o'tish, asos, tartib (bog'liqlik siklsiz bo'lishi shart) va javob joyi (ta'rif o'zgarsa, javob joyi ham o'zgaradi).
- Vaqt = holatlar soni * o'tishlar narxi. O'tish nechta oldingi qatorni o'qisa, xotirani shuncha qatorga qisqartirish mumkin.
- Qo'shimcha o'lcham (rang, sanagich, bayroq) holatga kiritilsa, bitta indeksli yechim yetmagan masalalar hal bo'ladi: bu keyingi darslarning (knapsack, LCS, interval) asosi.
