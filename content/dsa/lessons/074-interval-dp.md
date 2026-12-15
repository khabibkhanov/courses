---
n: 74
slug: interval-dp
title: "Interval DP"
summary: "Interval DP: holat sifatida [i, j] oralig'i, birinchi yoki oxirgi qarorga qarab oraliqni mustaqil ikki qismga ajratish, oraliq uzunligi bo'yicha to'ldirish tartibi, O(n^3) isboti. Yog'och kesish narxi, matritsalar ko'paytmasi tartibi va chiroqlarni o'chirish masalalari, qo'lda to'ldirilgan jadval, split nuqtalarni saqlash va Knuth optimizatsiyasi haqida."
duration: 60
sources:
  - id: clrs
    note: "Matrix-chain multiplication bo'limi: qavs qo'yish soni, m[i, j] jadvali va oraliq uzunligi bo'yicha to'ldirish"
  - id: erickson
    note: "Dinamik dasturlash bobi: rekursiv holatdan jadval tartibini chiqarish, oraliq ustida DP misollari"
  - id: cp-algo
    note: "Knuth's Optimization maqolasi: oraliq DP uchun O(n^3) dan O(n^2) ga tushirish sharti (opt(i, j-1) <= opt(i, j) <= opt(i+1, j))"
quiz:
  - q: "Interval DP'da dp[i][j] ni oraliq uzunligi o'sish tartibida to'ldiramiz. Nega bu tartib to'g'ri?"
    options:
      - "Chunki kichik indekslar doim oldin hisoblanishi kerak"
      - "Chunki dp[i][j] ning kirishlari dp[i][k] va dp[k][j] qisqaroq oraliqlar, ular uzunlik bo'yicha oldin hisoblangan bo'ladi"
      - "Chunki uzunlik bo'yicha o'tish O(n^2) da bajariladi, boshqa tartib O(n^3)"
      - "Chunki dp jadvali simmetrik"
    answer: 1
    explain: "Rekurrensiya [i, j] ni ichiga joylashgan [i, k] va [k, j] ga bog'laydi: ikkalasi [i, j] dan qisqa. Uzunlik bo'yicha o'tishda hamma qisqa oraliq tayyor. i ni kamayish, j ni o'sish tartibida o'tish ham to'g'ri: dp[k][j] (k > i) oldingi satrlarda hisoblangan. Murakkablik tartibga bog'liq emas, hammasi O(n^3)."
  - q: "n ta kesish nuqtasi bor yog'och uchun interval DP'ning vaqti va xotirasi qanday?"
    options:
      - "O(n^2) vaqt, O(n) xotira"
      - "O(n!) vaqt, O(n) xotira"
      - "O(2^n) vaqt, O(2^n) xotira"
      - "O(n^3) vaqt, O(n^2) xotira"
    answer: 3
    explain: "Holatlar - oraliqlar (i, j): O(n^2) ta. Har birida k ni (i, j) orasidan tanlaymiz: O(n) o'tish. Jami yig'indi C(n + 2, 3) ga teng, ya'ni O(n^3). Xotira n x n jadval: O(n^2). n! sodda (barcha tartiblarni sinash) yechimning narxi."
  - q: "Chiroqlarni o'chirish masalasida (o'chirilganda qo'shnilari ko'paytmasi qo'shiladi) nega 'qaysi chiroq OXIRGI o'chiriladi' deb tanlaymiz, 'qaysi birinchi' deb emas?"
    options:
      - "Chunki oxirgi chiroqning qo'shnilari oraliq chegaralari bo'lib qoladi va ikki tomon mustaqil bo'ladi; birinchi o'chirilganda esa qo'shnilar chap va o'ng qismlarni bog'lab qo'yadi"
      - "Chunki oxirgisi doim eng katta qiymatli chiroq bo'ladi"
      - "Chunki birinchi tanlashda dp jadvali bo'sh"
      - "Chunki oxirgi tanlash O(n^2) beradi, birinchisi O(n^3)"
    answer: 0
    explain: "k oxirgi o'chirilsa, uning chap va o'ng tomonidagi chiroqlar o'chirilayotganda k hali turibdi va qo'shni sifatida chegara vazifasini bajaradi: ikki tomon bir-biriga bog'liq emas. Birinchi o'chirilsa, k ketgach chap va o'ng chiroqlar qo'shni bo'lib qoladi va qismlar bog'lanadi. Murakkablik ikkala holatda ham bir xil (O(n^3)), farq to'g'rilikda."
  - q: "Matritsalar ko'paytmasi (o'lchamlar 5x10, 10x3, 3x12, 12x5) chapdan o'ngga ko'paytirilsa 630 amal, optimal qavs bilan 405. Nega ko'paytirish tartibi narxni o'zgartiradi, natijani esa o'zgartirmaydi?"
    options:
      - "Chunki ko'paytirish kommutativ emas"
      - "Chunki kichik matritsalar tezroq ko'paytiriladi"
      - "Chunki matritsa ko'paytmasi assotsiativ (natija bir xil), lekin oraliq matritsalarning o'lchamlari boshqacha bo'lib, amallar soni o'zgaradi"
      - "Chunki kompyuter ko'paytirish tartibini o'zi tanlaydi"
    answer: 2
    explain: "A(BC) = (AB)C, shuning uchun natija bir xil. Lekin p x q va q x r matritsalar ko'paytmasi p * q * r amal beradi va oraliq natija o'lchami qavsga bog'liq. Interval DP barcha qavs qo'yish usullaridan (soni Catalan sonlari bilan o'sadi) eng arzonini O(n^3) da topadi."
  - q: "dp[i][j] = min over k of (dp[i][k] + dp[k][j]) + (pos[j] - pos[i]) jadvalini i = 0..m-1 va j = i+1..m-1 tartibida (i o'sib, j o'sib) to'ldirsak nima xato bo'ladi?"
    options:
      - "dp[k][j] (k > i) hali hisoblanmagan bo'ladi, chunki k satri keyinroq to'ldiriladi: tartib bog'liqlikni buzadi"
      - "Xato bo'lmaydi, har qanday tartib ishlaydi"
      - "Javob doim 0 chiqadi"
      - "dp[i][k] noto'g'ri bo'ladi, chunki k < j"
    answer: 0
    explain: "i o'sib borsa, i satri to'ldirilayotganda k > i satrlari hali bo'sh (0 yoki Infinity), shuning uchun min noto'g'ri qiymatni oladi. To'g'ri variantlar: uzunlik bo'yicha yoki i ni kamayish tartibida (i = m-1 dan 0 gacha). dp[i][k] (k < j) esa shu satrda avvalroq to'ldirilgan, u muammo emas."
  - q: "Knuth optimizatsiyasi interval DP'ni O(n^3) dan O(n^2) ga tushiradi. Bu qachon qo'llanadi?"
    options:
      - "Har qanday interval DP'ga"
      - "Faqat n juda katta bo'lganda"
      - "Optimal bo'linish nuqtasi opt(i, j-1) <= opt(i, j) <= opt(i+1, j) shartini qanoatlantirganda (masalan, narx funksiyasi quadrangle inequality'ga bo'ysunganda)"
      - "Faqat matritsa ko'paytmasi masalasiga"
    answer: 2
    explain: "Optimizatsiya opt monotonligiga tayanadi: k ni faqat opt(i, j-1) va opt(i+1, j) orasidan qidiramiz, yig'indi yana O(n^2) bo'ladi. Narx funksiyasi shartlarni (quadrangle inequality) bajarmasa, usul noto'g'ri javob beradi. Shuning uchun uni sodda O(n^3) yechimni tekshirib, keyin qo'llash kerak."
task:
  title: "Yog'ochni minimal narxda kesish"
  prompt: |
    Uzunligi `length` bo'lgan yog'och bor. Uni `cuts` massividagi nuqtalarda (0 < nuqta < length, hammasi har xil, tartibsiz berilishi mumkin) kesish kerak. Kesishlar istalgan tartibda bajariladi. Bitta kesishning narxi - kesilayotgan bo'lakning hozirgi uzunligi. Hamma kesishlar bajarilgandan keyin yig'indi narx minimal bo'lishi kerak.

    `minCutCost(length, cuts)` funksiyasini yozing: minimal umumiy narxni qaytarsin.

    Cheklovlar: 1 <= length <= 10^9, 0 <= cuts.length <= 200.

    Misollar:
    - `minCutCost(10, [2, 4, 7])` -> `20` (avval 4: narx 10, keyin 2: narx 4, keyin 7: narx 6)
    - `minCutCost(10, [])` -> `0`
    - `minCutCost(8, [3])` -> `8`
  lang: ts
  starter: |
    function minCutCost(length: number, cuts: number[]): number {
      // Hozir: kesishlarni berilgan tartibda bajaradi. Bu optimal emas.
      const boundaries = [0, length];
      let total = 0;
      for (const cut of cuts) {
        let idx = 0;
        while (boundaries[idx + 1] < cut) idx++;
        total += boundaries[idx + 1] - boundaries[idx];
        boundaries.splice(idx + 1, 0, cut);
      }
      return total;
    }

    console.log(minCutCost(10, [2, 4, 7]));
  solution: |
    function minCutCost(length: number, cuts: number[]): number {
      const pos = [0, ...[...cuts].sort((a, b) => a - b), length];
      const m = pos.length;
      // dp[i][j]: pos[i] va pos[j] orasidagi bo'lakni ichidagi hamma nuqtalarda kesish narxi
      const dp: number[][] = [];
      for (let i = 0; i < m; i++) dp.push(new Array<number>(m).fill(0));
      for (let len = 2; len < m; len++) {
        for (let i = 0; i + len < m; i++) {
          const j = i + len;
          let best = Infinity;
          for (let k = i + 1; k < j; k++) best = Math.min(best, dp[i][k] + dp[k][j]);
          dp[i][j] = best + (pos[j] - pos[i]);
        }
      }
      return dp[0][m - 1];
    }

    console.log(minCutCost(10, [2, 4, 7]));
  solutionNotes: |
    - Chegaralarni tartiblab, 0 va length ni qo'shamiz: `pos`. `dp[i][j]` - pos[i] dan pos[j] gacha bo'lakni, ichidagi hamma nuqtalar bo'yicha kesishning minimal narxi. Qo'shni chegaralar (j = i + 1) orasida nuqta yo'q: 0.
    - O'tish: birinchi kesish nuqtasi k (i < k < j) bo'lsin. Bu kesish bo'lakning butun uzunligi `pos[j] - pos[i]` ga tushadi, so'ng ikki bo'lak mustaqil: `dp[i][k] + dp[k][j]`. Eng kichik k ni olamiz.
    - Tartib: oraliq uzunligi (j - i) bo'yicha o'sish. Javob `dp[0][m - 1]`.
    - Vaqt O(k^3), xotira O(k^2) (k - kesishlar soni): 200 ta kesish uchun 1.4 million ichki amal.
    - Nozik joylar: cuts tartibsiz bo'lishi mumkin (sort kerak, kirish massivini o'zgartirmaslik uchun nusxa olinadi); bo'sh cuts da javob 0; yig'indi 10^9 * 200 = 2 * 10^11, bu 2^53 dan kichik.
  checklist:
    - "Misolda 20 qaytadi (greedy tartib 24 beradi)"
    - "Bo'sh cuts da 0, bitta kesishda length qaytadi"
    - "Tartibsiz kiritilgan cuts to'g'ri ishlaydi"
    - "Kichik kirishlarda barcha tartiblarni sinovchi brute force bilan mos"
    - "200 ta kesishda tez ishlaydi (O(k^3))"
---

## Muammo

Omborga uzunligi 10 metr bo'lgan yog'och keldi. Uni 2, 4 va 7 metr belgilarida kesish kerak. Arra bo'lakni kesish uchun butun bo'lakni siljitishi kerak va ish hajmi kesilayotgan bo'lakning uzunligiga teng. Kesishlar tartibi bizning ixtiyorimizda. Qaysi tartibda jami ish eng kam?

Tartib muhim. 2, 4, 7 tartibida: birinchi kesish 10 uzunlikdagi bo'lakni kesadi (narx 10), qolgan 8 metrlik bo'lakda 4 ni kesish narxi 8, keyin 6 metrlik bo'lakda 7 ni kesish 6: jami 24. 4 dan boshlasak: 10, keyin chap bo'lak (4 metr) ichida 2 ni kesish 4, o'ng bo'lak (6 metr) ichida 7 ni kesish 6: jami 20. Quyidagi kod hamma tartiblarni sinab ko'radi.

```ts run
// Bitta tartib uchun jami narx: har kesishda shu nuqtani o'z ichiga olgan bo'lak uzunligi
function orderCost(length: number, order: number[]): number {
  const boundaries = [0, length];
  let total = 0;
  for (const cut of order) {
    let idx = 0;
    while (boundaries[idx + 1] < cut) idx++;
    total += boundaries[idx + 1] - boundaries[idx];
    boundaries.splice(idx + 1, 0, cut);
  }
  return total;
}

function permutations(items: number[]): number[][] {
  if (items.length <= 1) return [items];
  const result: number[][] = [];
  for (let i = 0; i < items.length; i++) {
    const rest = items.slice(0, i).concat(items.slice(i + 1));
    for (const tail of permutations(rest)) result.push([items[i], ...tail]);
  }
  return result;
}

let best = Infinity;
for (const order of permutations([2, 4, 7])) {
  const cost = orderCost(10, order);
  if (cost < best) best = cost;
  console.log(`${order.join(",")} -> ${cost}`);
}
console.log("eng yaxshisi:", best);

let factorial = 1;
for (let k = 1; k <= 20; k++) {
  factorial *= k;
  if (k === 5 || k === 10 || k === 15 || k === 20) console.log(`${k} ta kesish: ${factorial} ta tartib`);
}
```

```text
2,4,7 -> 24
2,7,4 -> 23
4,2,7 -> 20
4,7,2 -> 20
7,2,4 -> 22
7,4,2 -> 21
eng yaxshisi: 20
5 ta kesish: 120 ta tartib
10 ta kesish: 3628800 ta tartib
15 ta kesish: 1307674368000 ta tartib
20 ta kesish: 2432902008176640000 ta tartib
```

Uch kesishda 6 tartib bor, 20 kesishda 2.4 * 10^18 (bu son 2^53 dan katta, tartiblarni sanab chiqishning iloji yo'q). Kerak bo'lgan narsa: tartiblarni sanamasdan, eng yaxshisini topish. Buni oraliqlar ustidagi DP beradi.

## Asosiy g'oya

Kuzatish: birinchi kesish qaysi nuqtada bo'lishidan qat'i nazar, yog'och ikki bo'lakka ajraladi va ular endi bir-biriga ta'sir qilmaydi. Chap bo'lakdagi kesishlar o'ng bo'lakdagi kesishlarga hech qachon aralashmaydi: arra faqat bitta bo'lakda ishlaydi. Demak, "[a, b] bo'lakni, ichidagi hamma nuqtalar bo'yicha, eng arzon kesish" masalasi hal qilinsa, uning javobi o'z-o'zidan o'sha bo'lakning o'zi uchun to'liq masala. Bu naqsh interval DP'ning asosi: holat - oraliq, qaror - oraliqni ikki mustaqil qismga ajratuvchi nuqta.

Chegaralarni tartiblaymiz: `pos = [0, ...kesish nuqtalari, length]`. m ta chegara bor (kesishlar soni + 2). `dp[i][j]` (i < j) - `pos[i]` dan `pos[j]` gacha bo'lakni, ichidagi hamma nuqtalar bo'yicha kesishning minimal narxi. Besh qism:

- **Holat ma'nosi.** `dp[i][j]` - pos[i] va pos[j] orasidagi bo'lakni to'liq kesishning eng kichik narxi (i va j chegaralarning o'zi bo'lakni bildiradi, ular kesilmaydi).
- **O'tish.** Birinchi kesish nuqtasi `k` (i < k < j) bo'lsin. Bu kesish butun bo'lakni kesadi: narxi `pos[j] - pos[i]`. Undan keyin ikki bo'lak mustaqil: `dp[i][k]` va `dp[k][j]`. Shuning uchun `dp[i][j] = min over k (dp[i][k] + dp[k][j]) + (pos[j] - pos[i])`.
- **Asos holat.** `dp[i][i+1] = 0`: qo'shni chegaralar orasida kesish nuqtasi yo'q.
- **To'ldirish tartibi.** Oraliq uzunligi (j - i) bo'yicha 2 dan m - 1 gacha. Kirishlar `dp[i][k]` va `dp[k][j]` qisqaroq oraliqlar bo'lgani uchun tayyor.
- **Javob qayerda.** `dp[0][m-1]`: butun yog'och.

Misol uchun jadvalni qo'lda to'ldiramiz. Chegaralar `pos = [0, 2, 4, 7, 10]`, indekslar 0..4. Uzunlik 2 oraliqlar (ichida bitta nuqta): dp[0][2] (0 dan 4 gacha, nuqta 2): narx 4. dp[1][3] (2 dan 7 gacha, nuqta 4): narx 5. dp[2][4] (4 dan 10 gacha, nuqta 7): narx 6. Uzunlik 3: dp[0][3] (0 dan 7 gacha): bo'lak uzunligi 7, k = 1 bo'lsa dp[0][1] + dp[1][3] = 0 + 5 = 5, k = 2 bo'lsa dp[0][2] + dp[2][3] = 4 + 0 = 4, min 4, jami 11. dp[1][4] (2 dan 10 gacha): uzunlik 8, k = 2: 0 + 6 = 6, k = 3: 5 + 0 = 5, jami 8 + 5 = 13. Uzunlik 4: dp[0][4]: uzunlik 10, k = 1: 0 + 13 = 13, k = 2: 4 + 6 = 10, k = 3: 11 + 0 = 11, min 10, jami 20.

| dp | j=1 | j=2 | j=3 | j=4 |
|---|---|---|---|---|
| **i=0** | 0 | 4 | 11 | **20** |
| **i=1** | | 0 | 5 | 13 |
| **i=2** | | | 0 | 6 |
| **i=3** | | | | 0 |

Javob 20, birinchi kesish k = 2, ya'ni pos[2] = 4 nuqtasida. Bu tartiblarni sanab chiqish natijasi (20) bilan mos.

```ts run
function cutTable(length: number, cuts: number[]): { dp: number[][]; pos: number[]; ops: number } {
  const pos = [0, ...[...cuts].sort((a, b) => a - b), length];
  const m = pos.length;
  const dp: number[][] = [];
  for (let i = 0; i < m; i++) dp.push(new Array<number>(m).fill(0));
  let ops = 0;
  for (let len = 2; len < m; len++) {
    for (let i = 0; i + len < m; i++) {
      const j = i + len;
      let best = Infinity;
      for (let k = i + 1; k < j; k++) {
        ops++;
        best = Math.min(best, dp[i][k] + dp[k][j]);
      }
      dp[i][j] = best + (pos[j] - pos[i]);
    }
  }
  return { dp, pos, ops };
}

const r = cutTable(10, [4, 2, 7]);
console.log(r.pos.join(" "));
for (const row of r.dp) console.log(row.join(" "));

for (const k of [25, 50, 100, 200]) {
  const cuts: number[] = [];
  for (let i = 1; i <= k; i++) cuts.push(i * 3);
  console.log(`kesishlar=${k} ichki amallar=${cutTable(3 * (k + 1), cuts).ops}`);
}
```

```text
0 2 4 7 10
0 0 4 11 20
0 0 0 5 13
0 0 0 0 6
0 0 0 0 0
0 0 0 0 0
kesishlar=25 ichki amallar=2925
kesishlar=50 ichki amallar=22100
kesishlar=100 ichki amallar=171700
kesishlar=200 ichki amallar=1353400
```

Jadvalning yuqori uchburchagi qo'lda hisoblanganga to'liq mos (pastki uchburchak ishlatilmaydi). Kesishlar soni ikki baravar oshganda amallar soni sakkiz baravarga yaqin oshadi (2925 dan 22100, 171700, 1353400): bu kubik o'sish.

### Murakkablik isboti

Holatlar - m ta chegaradan tanlangan (i, j) juftliklar, jami m(m-1)/2 ta, ya'ni O(m^2). Har bir holatda k ni (i, j) orasidan tanlaymiz: j - i - 1 ta variant. Hamma oraliqlar bo'yicha yig'indi: i < k < j shartini qanoatlantiradigan uchlik (i, k, j) larning soni, ya'ni m ta chegaradan 3 tasini tanlash: C(m, 3) = m(m-1)(m-2)/6. Kodda ham shunday: kesishlar = 25 da m = 27, C(27, 3) = 2925. Demak vaqt Theta(m^3), xotira O(m^2). Koeffitsient 1/6 kichik, shuning uchun m = 200 da bir necha million amal yetadi.

## Chuqurroq: qaror tanlash, ketma-ketlik tartibi va optimizatsiya

### Birinchi yoki oxirgi qaror

Kesish masalasida "birinchi kesish" deb o'yladik: undan keyin ikki tomon mustaqil. Ba'zan to'g'ri qaror aksincha "oxirgi" bo'ladi. Misol: n ta chiroq qatori, har birining qiymati bor. Chiroqni o'chirganda hozir qo'shni turgan chiroqlar qiymatlari bilan o'zining qiymati ko'paytmasi ballga qo'shiladi (chetda qo'shni yo'q bo'lsa, 1 deb olinadi). Hamma chiroqlarni o'chirib, maksimal ball olish kerak.

"Birinchi o'chiriladigan chiroq" desak, u ketgach, uning ikki qo'shnisi yonma-yon bo'lib qoladi va ikki tomon bog'lanib qoladi: mustaqillik yo'q. "Oxirgi o'chiriladigan chiroq k" desak, boshqa hamma chiroqlar o'chirilayotganda k hali joyida turadi va chap va o'ng qism uchun chegara vazifasini bajaradi. Chap qism ichidagi o'chirishlar o'ng qismga ta'sir qilmaydi. Shuning uchun `dp[i][j]` ni ochiq oraliq (i, j) ichidagi chiroqlarni o'chirishning eng yaxshi bali deb olamiz, chegaralar i va j hali o'chirilmagan: `dp[i][j] = max over k of dp[i][k] + dp[k][j] + a[i] * a[k] * a[j]`. Bu yerda a massivining ikkala chetiga 1 qo'shilgan. Umumiy qoida: qarorni shunday tanlang-ki, oraliq mustaqil qismlarga ajralsin.

### Matritsalar ko'paytmasi

Klassik misol (CLRS): n ta matritsa A1, A2, ..., An ko'paytmasi. p x q va q x r matritsalar ko'paytmasi p * q * r skalyar ko'paytirish talab qiladi. Matritsa ko'paytmasi assotsiativ, shuning uchun natija qavsga bog'liq emas, lekin amallar soni bog'liq. O'lchamlar 5x10, 10x3, 3x12, 12x5 bo'lsa, chapdan o'ngga ko'paytirish 5*10*3 + 5*3*12 + 5*12*5 = 150 + 180 + 300 = 630 amal beradi, eng yaxshi qavs esa 405. Qavs qo'yish usullari soni Catalan sonlari bilan o'sadi (4 ta matritsa uchun 5 ta usul), shuning uchun sinab chiqish yaroqsiz. Interval DP: `dp[i][j]` - Ai..Aj ko'paytmasining minimal narxi; oxirgi ko'paytirish k va k + 1 orasida bo'lsin: `dp[i][j] = min over k of dp[i][k] + dp[k+1][j] + p[i] * p[k+1] * p[j+1]`.

Quyidagi kod ikkalasini bajaradi va kichik kirishlarda sodda qidiruv bilan solishtiradi. Matritsa uchun `dims = [5, 10, 3, 12, 5]` (i-matritsa dims[i] x dims[i+1]).

```ts run
function matrixChain(dims: number[]): number[][] {
  const n = dims.length - 1;
  const dp: number[][] = [];
  for (let i = 0; i < n; i++) dp.push(new Array<number>(n).fill(0));
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;
      let best = Infinity;
      for (let k = i; k < j; k++) {
        best = Math.min(best, dp[i][k] + dp[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1]);
      }
      dp[i][j] = best;
    }
  }
  return dp;
}

const chain = matrixChain([5, 10, 3, 12, 5]);
for (const row of chain) console.log(row.join(" "));
console.log("matritsalar:", chain[0][3]);

// Chiroqlar: o'chirilgan oxirgi chiroq k
function lamps(values: number[]): number {
  const a = [1, ...values, 1];
  const m = a.length;
  const dp: number[][] = [];
  for (let i = 0; i < m; i++) dp.push(new Array<number>(m).fill(0));
  for (let len = 2; len < m; len++) {
    for (let i = 0; i + len < m; i++) {
      const j = i + len;
      for (let k = i + 1; k < j; k++) {
        dp[i][j] = Math.max(dp[i][j], dp[i][k] + dp[k][j] + a[i] * a[k] * a[j]);
      }
    }
  }
  return dp[0][m - 1];
}

// Tekshiruv uchun: birinchi o'chiriladigan chiroqni hamma variantda sinash
function lampsBrute(values: number[]): number {
  if (values.length === 0) return 0;
  let best = 0;
  for (let i = 0; i < values.length; i++) {
    const left = i > 0 ? values[i - 1] : 1;
    const right = i + 1 < values.length ? values[i + 1] : 1;
    const rest = values.slice(0, i).concat(values.slice(i + 1));
    best = Math.max(best, left * values[i] * right + lampsBrute(rest));
  }
  return best;
}

for (const values of [[], [7], [2, 4, 3, 5]]) {
  console.log(`chiroqlar [${values.join(",")}]: dp=${lamps(values)} brute=${lampsBrute(values)}`);
}
```

```text
0 150 330 405
0 0 360 330
0 0 0 180
0 0 0 0
matritsalar: 405
chiroqlar []: dp=0 brute=0
chiroqlar [7]: dp=7 brute=7
chiroqlar [2,4,3,5]: dp=115 brute=115
```

Matritsa jadvalida dp[0][3] = 405, qo'lda tekshiramiz: oxirgi ko'paytirish k = 1 bo'lsa dp[0][1] + dp[2][3] + 5 * 3 * 5 = 150 + 180 + 75 = 405; k = 0 bo'lsa 0 + 330 + 5 * 10 * 5 = 580; k = 2 bo'lsa 330 + 0 + 5 * 12 * 5 = 630. Eng kichigi 405: (A1 A2)(A3 A4) tartibi.

### To'ldirish tartibining variantlari

Uzunlik bo'yicha o'tish yagona to'g'ri tartib emas. Ikkinchi variant: `i` ni oxiridan 0 gacha kamaytirib, har birida `j` ni i + 1 dan o'stirib o'tish. dp[i][k] (k < j) joriy satrda allaqachon hisoblangan, dp[k][j] (k > i) esa oldingi (i dan kattaroq) satrlarda tayyor. Teskarisi, ya'ni i ni o'stirib o'tish, noto'g'ri: i satri to'ldirilayotganda k > i satrlari hali bo'sh. Uchinchi variant: memoization (66-dars). Rekursiya dp(i, j) ni so'raydi va kerakli qisqa oraliqlar o'z-o'zidan hisoblanadi. Interval DP'da bu ko'pincha eng qisqa yozuv: tartibni o'ylash kerak emas, faqat chuqurlik O(n) ekanini hisobga olish (32-dars).

### Bo'linish nuqtalarini saqlash

Faqat narx emas, tartib ham kerak bo'lsa, har bir (i, j) uchun eng yaxshi k ni `split[i][j]` massivida saqlaymiz. Keyin rekursiv ravishda `split[0][m-1]` dan boshlab bo'laklarga ajratamiz: bu kesishlar tartibini yoki qavs qo'yishni beradi. 78-darsda javobni tiklash batafsil ko'riladi.

### Knuth optimizatsiyasi

Ba'zi interval DP'larda eng yaxshi bo'linish nuqtasi `opt(i, j)` monoton: `opt(i, j-1) <= opt(i, j) <= opt(i+1, j)`. Bunday holda k ni faqat shu ikki qiymat orasidan qidirish kifoya va yig'indi umumiy O(n^2) bo'ladi, ya'ni O(n^3) dan chiziqli omil kamayadi. Bu cp-algorithms maqolasida shartlar (narx funksiyasi uchun quadrangle inequality) va isboti bilan bayon etilgan. Shart bajarilmasa usul noto'g'ri javob beradi, shuning uchun avval oddiy O(n^3) yechimni yozib tekshirib, keyin tezlashtirish kerak. Oddiy yechim n = 500 gacha yetadi: 500^3 / 6 yigirma million amal chiqadi.

## Misol: yog'ochni minimal narxda kesish

Mashqda yog'och kesish masalasini yechamiz. Kesish nuqtalari tartibsiz berilishi mumkin, shuning uchun avval `pos` massivini tartiblaymiz va chegaralarni qo'shamiz. Keyin uzunlik bo'yicha jadvalni to'ldiramiz.

### Mashq: minCutCost

Starter kesishlarni berilgan tartibda bajaradi: [2, 4, 7] da 24 beradi (to'g'ri javob 20). DP bilan to'g'rilang.

```ts run
function minCutCost(length: number, cuts: number[]): number {
  // Hozir: kesishlarni berilgan tartibda bajaradi. Bu optimal emas.
  const boundaries = [0, length];
  let total = 0;
  for (const cut of cuts) {
    let idx = 0;
    while (boundaries[idx + 1] < cut) idx++;
    total += boundaries[idx + 1] - boundaries[idx];
    boundaries.splice(idx + 1, 0, cut);
  }
  return total;
}

console.log(minCutCost(10, [2, 4, 7]));
```

```ts test
function bruteForce(length: number, cuts: number[]): number {
  function go(lo: number, hi: number, rest: number[]): number {
    if (rest.length === 0) return 0;
    let best = Infinity;
    for (const c of rest) {
      const cost = hi - lo + go(lo, c, rest.filter((x) => x < c)) + go(c, hi, rest.filter((x) => x > c));
      if (cost < best) best = cost;
    }
    return best;
  }
  return go(0, length, cuts);
}
check("misol: 10, [2, 4, 7] -> 20", () => minCutCost(10, [2, 4, 7]) === 20);
check("bo'sh cuts: 0", () => minCutCost(10, []) === 0);
check("bitta kesish: length", () => minCutCost(8, [3]) === 8);
check("tartibsiz kiritilgan nuqtalar: 4, 2, 7", () => minCutCost(10, [4, 2, 7]) === 20);
check("kirish massivi o'zgarmaydi", () => {
  const cuts = [7, 2, 4];
  minCutCost(10, cuts);
  return JSON.stringify(cuts) === "[7,2,4]";
});
check("ikki kesish: 7 uzunlik, [1, 6]", () => minCutCost(7, [1, 6]) === 7 + 6);
check("brute force bilan 60 ta tasodifiy holat (k <= 6)", () => {
  let seed = 99;
  const rand = (limit: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed % limit;
  };
  for (let t = 0; t < 60; t++) {
    const length = 20 + rand(80);
    const count = 1 + rand(6);
    const set = new Set<number>();
    while (set.size < count) set.add(1 + rand(length - 1));
    const cuts = [...set];
    if (minCutCost(length, cuts) !== bruteForce(length, cuts)) return false;
  }
  return true;
});
check("200 ta kesish, uzunlik 10^9: tez va to'g'ri", () => {
  const cuts: number[] = [];
  for (let i = 1; i <= 200; i++) cuts.push(i * 4999999);
  const length = 1000000000;
  const got = minCutCost(length, cuts);
  // Mustaqil tekshiruv: memoizatsiyali rekursiya
  const pos = [0, ...cuts, length];
  const memo = new Map<number, number>();
  const solve = (i: number, j: number): number => {
    if (j - i < 2) return 0;
    const key = i * 1000 + j;
    const cached = memo.get(key);
    if (cached !== undefined) return cached;
    let best = Infinity;
    for (let k = i + 1; k < j; k++) best = Math.min(best, solve(i, k) + solve(k, j));
    best += pos[j] - pos[i];
    memo.set(key, best);
    return best;
  };
  return got === solve(0, pos.length - 1);
});
```

Tahlil: `dp[i][k] + dp[k][j]` ikki mustaqil bo'lak narxi, `pos[j] - pos[i]` esa shu birinchi kesishning o'zi. Boshlang'ich qiymat `Infinity`: har bir (i, j) uchun kamida bitta k bor (len >= 2 bo'lgani uchun). Eng katta yig'indi 200 * 10^9 = 2 * 10^11, bu butun sonlar uchun xavfsiz.

## Qachon qo'llamaslik kerak

- **n katta bo'lsa.** O(n^3) vaqt va O(n^2) xotira n = 5000 da 2 * 10^10 amal va 25 million katak degani. Bunday cheklovda Knuth optimizatsiyasi yoki boshqa tuzilma kerak (yoki masalaning boshqa xossasi, masalan greedy).
- **Oraliqlar mustaqil bo'lmasa.** Qismlar bir-biriga ta'sir qilsa (masalan, chiroqlarni "birinchi o'chirish" bilan tanlash), `dp[i][k] + dp[k][j]` noto'g'ri. Avval qarorni boshqa tomondan tanlab ko'ring.
- **Struktura ketma-ketlik emas, to'plam bo'lsa.** Elementlar oraliq bo'lib joylashmasa (masalan, ixtiyoriy to'plamdan tanlash), interval emas, bitmask (76-dars) yoki boshqa holat kerak.
- **Faqat bitta uchidan olinadigan masalalar.** Ba'zi masalalar [i, j] oralig'ida faqat chap yoki o'ng uchini olish bilan ishlanadi (o'yinlar, ikki uchli tanlash). U ham interval DP, lekin O(n^2) ta o'tish bilan; k bo'yicha ichki sikl kerak emas. Ichki sikl kerakligini oldindan faraz qilmang.
- **Brute force yetarli.** n <= 10-12 bo'lsa, backtracking (34-dars) oddiyroq.

## Intervyuda

Tanib olish belgisi: massiv yoki satr ustida "qismlarga ajrat", "birlashtir", "o'chir" amali, narx qismlar uzunligi yoki chegaralariga bog'liq, va qarorlar tartibi javobga ta'sir qiladi. n odatda 100-500 (O(n^3) sig'adi).

Masalalar ro'yxati (shartlarni ko'chirmay): "Burst Balloons", "Minimum Cost to Cut a Stick", "Matrix Chain Multiplication", "Minimum Score Triangulation of Polygon", "Strange Printer", "Remove Boxes", "Stone Game" variantlari, "Optimal Binary Search Tree". Palindrom va satr bilan bog'liq interval DP 77-darsda.

Ko'p qilinadigan xatolar:

1. Noto'g'ri tartib: i ni o'stirib to'ldirish, bog'liq oraliqlar hali tayyor emas.
2. Chegara qo'shishni unutish (pos massivining uchlari, chiroqlardagi 1 lar).
3. "Birinchi" va "oxirgi" qarorni adashtirish: mustaqillik buziladi.
4. Asos holatni noto'g'ri qo'yish: qo'shni chegaralar orasidagi narx 0, `Infinity` emas.
5. Intervyuerga murakkablikni aytmaslik: holatlar O(n^2), o'tish O(n), jami O(n^3).

## Xulosa

- Interval DP'da holat - oraliq [i, j], qaror - oraliqni ikki mustaqil qismga ajratuvchi nuqta k. Narx odatda `dp[i][k] + dp[k][j] + (shu qadamning narxi)`.
- Mustaqillik uchun qaror to'g'ri tanlanishi kerak: kesish masalasida birinchi kesish, chiroqlarda oxirgi o'chirilgan chiroq.
- Tartib bog'liqlikdan chiqadi: uzunlik bo'yicha o'sish yoki i ni kamayish tartibida; memoization tartibni o'zi hal qiladi.
- Holatlar O(n^2), har birida O(n) o'tish: vaqt Theta(n^3) (aniq C(m, 3)), xotira O(n^2). Ikkilantirish tajribasida nisbat 8 ga yaqin.
- Narxdan tashqari tartib kerak bo'lsa, `split[i][j]` saqlanadi va rekursiv tiklanadi (78-dars).
- Opt monotonligi bajarilganda Knuth optimizatsiyasi O(n^2) ga tushiradi, lekin shart tekshirilishi kerak.
