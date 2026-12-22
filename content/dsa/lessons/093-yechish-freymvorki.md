---
n: 93
slug: yechish-freymvorki
title: "Masala yechish freymvorki: savol, misol, brute force, optimallash, kod, test"
summary: "Notanish masalani tizimli yechish tartibi: Polya'ning to'rt bosqichi va intervyu qadamlari (aniqlashtirish, misollar, brute force, optimallash, kod, test) bitta masalada, ya'ni tartibsiz kunlar ro'yxatidagi eng uzun ketma-ket seriya: brute force narxi, ortiqcha ishni topish, seriya boshidan boshlash g'oyasi, qo'lda yurgizish jadvali va O(n) isboti."
duration: 50
sources:
  - id: tih
    note: "Coding interview techniques: yechim topish usullari (chizish, qo'lda yechish, ko'proq misol, bo'laklarga ajratish, mos tuzilmani sinash), optimallash (Best Theoretical Time Complexity, takroriy hisobni topish, boshqa tuzilma); Coding interview best practices: aniqlashtirish, yondashuvni kelishish, kodlash, tekshirish tartibi"
  - id: polya
    note: "How to Solve It: masala yechishning to'rt bosqichi (masalani tushunish, reja tuzish, rejani bajarish, orqaga qarab tekshirish)"
  - id: skiena
    note: "Algorithm Design Manual, kirish bobi: avval oddiy to'g'ri yechim, so'ng uni yaxshilash; yechimning to'g'riligini asoslash"
quiz:
  - q: "longestStreak da seriyani faqat x - 1 to'plamda bo'lmasa boshlaymiz. Bu nega umumiy vaqtni O(n) qiladi?"
    options:
      - "Chunki Set'dan qidirish O(log n) oladi va bu saralashning n log n narxidan ancha arzonroq"
      - "Har qiymat ko'pi bilan bitta seriyada bosib o'tiladi: ichki qadamlar n dan oshmaydi"
      - "Chunki Set qiymatlarni tartiblangan holda saqlaydi va seriyalar ketma-ket o'qiladi"
      - "Chunki har bir seriyaning uzunligi o'rtacha o'zgarmas, ichki sikl O(1) marta aylanadi"
    answer: 1
    explain: "x - 1 to'plamda bo'lsa, x seriyaning o'rtasi yoki oxiri, uni tashqi sikl o'tkazib yuboradi. Faqat seriya boshlaridan yuqoriga yuramiz va har bir qiymat aynan bitta seriyaga tegishli, shuning uchun ichki sikl jami n dan ko'p qadam qilmaydi. Har bir boshdan boshlash esa n(n-1)/2 qadam beradi. To'plamdan qidirish O(1) o'rtacha, O(log n) emas."
  - q: "Saralash asosidagi yechim [1, 2, 2, 3] ni 2 deb hisobladi (to'g'risi 3). Xato qayerda?"
    options:
      - "Saralash asl tartibni buzib, seriyani uzib qo'ygan"
      - "Massiv juda qisqa, oxirgi seriya hisobga kirmay qolgan"
      - "Teng qo'shni qiymat seriyani uzib yuborgan"
      - "Komparatorsiz sort 1, 2, 2, 3 ni satr sifatida chalkashtirgan"
    answer: 2
    explain: "sorted[i] === sorted[i-1] + 1 sharti 2 va 2 uchun yolg'on, shuning uchun else shoxchasi run ni 1 ga tushiradi. Takror qiymat seriyani uzmasligi kerak: teng bo'lsa run o'zgarmaydi. Bu klassik chekka holat (takrorlar), uni qo'lda misol tuzishda topish mumkin."
  - q: "Polya'ning 'orqaga qarab tekshirish' bosqichi intervyuda nimaga mos keladi?"
    options:
      - "Kod yozishdan oldin masalani qayta o'qib, kirish va chiqishni aniqlashtirishga"
      - "Yechim to'g'ri yoki noto'g'riligini interviewerdan so'rab, tasdig'ini olishga"
      - "Optimal yechim yozilgach, brute force variantini kod ichidan o'chirib tashlashga"
      - "Kodni misollarda yurgizib, yechimni boshqa yo'l bilan ham tekshirishga"
    answer: 3
    explain: "To'rtinchi bosqich: natijani tekshirish, boshqa yo'l bilan olish mumkinmi, usulni boshqa masalaga qo'llab bo'ladimi. Intervyuda bu kodni misol va chekka holatlar bilan yurgizish, murakkablikni qayta aytish va trade-off'larni muhokama qilishga to'g'ri keladi. Masalani qayta o'qish birinchi bosqich, interviewerdan javob so'rash esa yechim emas."
  - q: "Tartibsiz massivdagi eng uzun ketma-ket seriyani topish uchun O(n) dan tezroq yechim bo'lishi mumkinmi?"
    options:
      - "Ha, O(log n): binary search seriya chegaralarini elementlarni o'qimay topadi"
      - "Ha, O(1): Set qurilgach, eng uzun seriya uzunligi to'g'ridan-to'g'ri o'qiladi"
      - "Yo'q: istalgan element javobga ta'sir qilishi mumkin, barchasini ko'rish shart"
      - "Ha, O(sqrt n): tasodifiy tanlangan elementlar atrofini tekshirish yetarli bo'ladi"
    answer: 2
    explain: "Best Theoretical Time Complexity: biz yengib bo'lmaydigan pastki chegara. Massiv tartibsiz, bitta o'qilmagan element seriyani uzaytirishi mumkin, shuning uchun hamma elementni ko'rish shart: Omega(n). Binary search saralangan kirishda ishlaydi (saralangan massivda son qidirish O(log n)), bu yerda esa kirish tartibsiz."
  - q: "Qo'lda yechib bo'lmaydigan (yo'l topilmayotgan) masalada Tech Interview Handbook tavsiya qilgan usullardan qaysi biri to'g'ri tartibda boshlanadi?"
    options:
      - "Darhol trie kabi kuchli tuzilmani tanlab kodlash, keyin misollar bilan moslashtirish"
      - "Masalani o'tkazib yuborib, vaqt qolsa oxirida yana qaytib, noldan boshlab o'ylash"
      - "Interviewerdan yechim g'oyasini to'g'ridan-to'g'ri so'rab, so'ng uni kodga aylantirish"
      - "Misolni chizib qo'lda yechish, qismlarga bo'lish, so'ng tuzilmalarni birma-bir sinash"
    answer: 3
    explain: "Handbook usullari: masalani chizish, qo'lda yechish, ko'proq misol keltirish, mustaqil qismlarga ajratish va keyin keng tarqalgan ma'lumotlar tuzilmalarini (hash map, graf, stack va queue, heap, trie) birma-bir sinash. Qo'lda yechilgan jarayon ko'pincha kodga aylanadigan reja bo'ladi."
  - q: "Brute force'da har bir x uchun yuqoriga qarab seriyani sanash n(n-1)/2 qadam berdi (n = 4000 da 7 998 000), optimal yechim 8000 qadam qildi. Ortiqcha ish nimada?"
    options:
      - "O'rtadan boshlangan sanashlar boshidan sanashdagi ishni qayta takrorlaydi"
      - "Set'dagi qiymatlar ko'payib, har bir qidiruv O(n) vaqt ola boshlaydi"
      - "Qiymatlar saralanmagani uchun har bir sanash butun massivni qayta o'qiydi"
      - "Har bir sanash yangi Set yaratadi va vaqt asosan xotira ajratishga ketadi"
    answer: 0
    explain: "Seriya 0..n-1 bo'lsa, x dan boshlangan sanash n - x qadam qiladi va u 0 dan boshlangan sanashning bir qismi. Takroriy ishni topish (Handbook texnikasi: overlapping and repeated computation) yaxshilash yo'lini ko'rsatadi: faqat seriyaning boshidan boshlang. Xotira yoki saralanganlik bu yerda sabab emas."
task:
  title: "Eng uzun ketma-ket kunlar seriyasi"
  prompt: |
    Foydalanuvchi tizimga kirgan kunlar raqamlari ro'yxati berilgan (tartibsiz, takrorlar bo'lishi mumkin). `longestStreak(days)` funksiyasi qiymatlari ketma-ket (x, x + 1, x + 2, ...) keladigan eng uzun seriyaning uzunligini qaytarsin. Elementlar massivda ketma-ket joylashishi shart emas. Bo'sh ro'yxatda 0.

    Cheklovlar: 0 <= days.length <= 100000, qiymatlar butun sonlar, |qiymat| <= 10^9. Vaqt: O(n).

    Misollar:
    - `longestStreak([100, 4, 200, 1, 3, 2])` -> `4` (1, 2, 3, 4)
    - `longestStreak([1, 2, 2, 3])` -> `3` (takror seriyani uzmaydi)
    - `longestStreak([])` -> `0`
  lang: ts
  starter: |
    function longestStreak(days: number[]): number {
      if (days.length === 0) return 0;
      const sorted = [...days].sort((a, b) => a - b);
      let best = 1;
      let run = 1;
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i] === sorted[i - 1] + 1) run++;
        else run = 1;
        best = Math.max(best, run);
      }
      return best;
    }

    console.log(longestStreak([100, 4, 200, 1, 3, 2]));
  solution: |
    function longestStreak(days: number[]): number {
      const present = new Set<number>(days);
      let best = 0;
      for (const start of present) {
        if (present.has(start - 1)) continue;
        let length = 1;
        while (present.has(start + length)) length++;
        if (length > best) best = length;
      }
      return best;
    }

    console.log(longestStreak([100, 4, 200, 1, 3, 2]));
  solutionNotes: |
    - Qiymatlarni Set ga solamiz (takrorlar yo'qoladi, qidirish o'rtacha O(1)).
    - Faqat seriya boshidan, ya'ni start - 1 to'plamda bo'lmagan qiymatdan boshlaymiz va yuqoriga qarab sanaymiz. Har bir qiymat ko'pi bilan bitta seriyaga tegishli, shuning uchun ichki sikl jami n dan ko'p qadam qilmaydi: vaqt O(n), xotira O(n).
    - Starter (saralash) O(n log n), lekin takror qiymatda seriyani uzib qo'yadi: [1, 2, 2, 3] da 2 qaytaradi. Uni tuzatish uchun teng qo'shnini o'tkazib yuborish kerak, bu ham to'g'ri yo'l (O(n log n), qo'shimcha xotirasiz).
    - Chekka holatlar: bo'sh massiv 0, bitta element 1, manfiy qiymatlar, katta qiymatlar (10^9 + 1 xavfsiz: Number ning aniq butun diapazonida).
  checklist:
    - "[1, 2, 2, 3] uchun 3 qaytadi (takror seriyani uzmaydi)"
    - "Bo'sh massiv 0, bitta element 1 qaytaradi"
    - "Manfiy va katta qiymatlar (masalan -1, 0, 1 va 10^9) to'g'ri ishlaydi"
    - "100000 elementli kirishda tez ishlaydi, asl massiv o'zgarmaydi"
---

## Muammo

Intervyuda notanish masala berildi: "tizimga kirgan kunlar raqamlari ro'yxatidan eng uzun ketma-ket seriyaning uzunligini toping". Siz bunday masalani oldin ko'rmagansiz. Ko'pchilik shu paytda ikki xatoga yo'l qo'yadi: yoki jim qolib "o'ylayman" deb 5 daqiqa o'tkazadi, yoki birinchi kelgan g'oya (masalan "saralayman") bilan kodlashga o'tib, chekka holatda yiqiladi.

Yechim vaziyatga bog'liq emas: notanish masala uchun ham takrorlanadigan tartib bor. 92-darsda interviewer nimani ko'rishini bilib oldik (aniqlashtirish, yondashuv, kod, test). Bu darsda shu bosqichlarni bitta masalada ishlatamiz. Tartibni Polya'ning "How to Solve It" kitobidagi to'rt bosqichga bog'laymiz: masalani tushunish, reja tuzish, rejani bajarish, orqaga qarab tekshirish. Tech Interview Handbook bu bosqichlarni intervyu uchun qadamlarga aylantiradi: aniqlashtirish va misollar, brute force, optimallash, kod, test.

Avval narxni his qilaylik. Eng sodda yo'l: har bir qiymatdan boshlab yuqoriga qarab "x + 1 bormi, x + 2 bormi" deb sanash. Ikkinchi yo'l: faqat seriya boshidan boshlash. Ikkalasini 0..n-1 kunlari aralashtirilgan (eng uzun seriya, eng yomon holat) massivda qadamlar bilan o'lchaymiz:

```ts run
function streakEveryStart(days: number[]): { best: number; steps: number } {
  const present = new Set(days);
  let best = 0;
  let steps = 0;
  for (const start of present) {
    let length = 1;
    while (present.has(start + length)) {
      length++;
      steps++;
    }
    best = Math.max(best, length);
  }
  return { best, steps };
}

function streakOnlyStarts(days: number[]): { best: number; steps: number } {
  const present = new Set(days);
  let best = 0;
  let steps = 0;
  for (const start of present) {
    if (present.has(start - 1)) continue;
    let length = 1;
    while (present.has(start + length)) {
      length++;
      steps++;
    }
    best = Math.max(best, length);
  }
  return { best, steps };
}

// O'z seed'li generator: natija har safar bir xil
function shuffled(n: number): number[] {
  const arr: number[] = [];
  for (let i = 0; i < n; i++) arr.push(i);
  let seed = 12345;
  for (let i = n - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

for (const n of [1000, 2000, 4000]) {
  const days = shuffled(n);
  const a = streakEveryStart(days);
  const b = streakOnlyStarts(days);
  console.log(`n=${n} har bir boshdan: best=${a.best} qadam=${a.steps}; faqat seriya boshidan: best=${b.best} qadam=${b.steps}`);
}
```

```text
n=1000 har bir boshdan: best=1000 qadam=499500; faqat seriya boshidan: best=1000 qadam=999
n=2000 har bir boshdan: best=2000 qadam=1999000; faqat seriya boshidan: best=2000 qadam=1999
n=4000 har bir boshdan: best=4000 qadam=7998000; faqat seriya boshidan: best=4000 qadam=3999
```

Ikkala yechim bir xil javob beradi, lekin birinchisi kvadratik (n ikki baravar oshsa to'rt baravar), ikkinchisi chiziqli. Bu farqni qanday topamiz? Aynan freymvork shu uchun.

## Asosiy g'oya

Oltita qadam, har biri uchun nima qilish va nima aytish kerakligi bilan.

### 1. Tushunish: savol

Masalani o'z so'zingiz bilan qayta ayting va aniqlashtiring. Handbook bo'yicha bu kamida 2-3 aniqlashtiruvchi savol: kirish formati, qiymat diapazoni, bo'sh kirish, takrorlar, manfiy sonlar, kirishni o'zgartirish mumkinmi. Bizning masalada:

- "Ketma-ket" qiymatlar bo'yicha (x, x + 1, ...), massivdagi joylashuv bo'yicha emas.
- Takror qiymat bo'lishi mumkin va u seriyani uzmaydi.
- Bo'sh ro'yxat uchun 0.
- n <= 100 000: kvadratik yechim (10^10 qadam) o'tmaydi.

### 2. Misollar

Kamida uchta misol: oddiy, chekka va "qiyin". Ular keyin testga aylanadi.

| Kirish | Javob | Nimani tekshiradi |
|---|---|---|
| `[100, 4, 200, 1, 3, 2]` | 4 | tartibsiz, seriya aralash |
| `[1, 2, 2, 3]` | 3 | takror |
| `[]` | 0 | bo'sh |
| `[7]` | 1 | bitta element |
| `[-1, 0, 1]` | 3 | manfiy |

### 3. Brute force

Eng sodda to'g'ri yechimni ayting, hatto yaxshi emas bo'lsa ham: u (a) to'g'rilikning mezoni bo'ladi, (b) qanday yaxshilashni ko'rsatadi, (c) qo'lingizda ish yechim bo'ladi. Bizda: har bir qiymat uchun yuqoriga qarab sanash. Agar `includes` bilan qilsak, har bir tekshiruv O(n), hammasi O(n^3) gacha; Set bilan O(n^2) (yuqoridagi jadval: n = 4000 da 7 998 000 qadam). Ikkinchi sodda yo'l: saralab, ketma-ket qo'shnilarni sanash, O(n log n).

### 4. Optimallash

Handbook'ning uchta amaliy savoli bor:

1. **Eng yaxshi nazariy murakkablik (BTTC) qancha?** Biz yengib bo'lmaydigan pastki chegara. Tartibsiz massivda hamma elementni kamida bir marta ko'rish kerak: Omega(n). Demak maqsad O(n). Bu cheklov kirishning xususiyatiga bog'liq: saralangan massivda son qidirish O(log n), maksimumni olish O(1). Shuning uchun kirish haqidagi har bir tafsilotga e'tibor bering.
2. **Qayerda takroriy hisob bor?** 0..n-1 massivida 5 dan boshlangan sanash 5, 6, 7, ... ni tekshiradi, 0 dan boshlangani esa ularni qaytadan tekshiradi. Seriyaning o'rtasidan boshlangan sanash boshidan boshlanganining bir qismi.
3. **Boshqa ma'lumotlar tuzilmasi yordam beradimi?** Handbook tartibi: hash map birinchi, so'ng graf, stack/queue, heap, trie. Bizda a'zolikni tekshirish bottleneck, demak Set.

Kuzatish: agar `x - 1` to'plamda bo'lsa, `x` seriyaning boshi emas, uni o'tkazib yuboramiz. Seriya boshi (`x - 1` yo'q) har bir seriyada bitta.

### 5. Kod

Faqat kelishilgan yondashuvdan keyin va interviewer ruxsat bergach. Kodlash paytida ovoz chiqarib izohlang, aniq nom bering (`present`, `start`, `length`), mantiqni kichik qismlarga bo'ling. Bizning tanlov:

```ts
function longestStreak(days: number[]): number {
  const present = new Set<number>(days);
  let best = 0;
  for (const start of present) {
    if (present.has(start - 1)) continue; // o'rtadan boshlamaymiz
    let length = 1;
    while (present.has(start + length)) length++;
    if (length > best) best = length;
  }
  return best;
}
```

### 6. Test: qo'lda yurgizish

Kod tugadi, "tayyor" demang: misolni qadam-baqadam yurgizing (dry run). `[100, 4, 200, 1, 3, 2]` uchun `present = {100, 4, 200, 1, 3, 2}`:

| start | start - 1 bormi | Amal | length | best |
|---|---|---|---|---|
| 100 | 99 yo'q | seriya boshi; 101 yo'q | 1 | 1 |
| 4 | 3 bor | o'tkazib yuboriladi | | 1 |
| 200 | 199 yo'q | seriya boshi; 201 yo'q | 1 | 1 |
| 1 | 0 yo'q | seriya boshi; 2, 3, 4 bor, 5 yo'q | 4 | 4 |
| 3 | 2 bor | o'tkazib yuboriladi | | 4 |
| 2 | 1 bor | o'tkazib yuboriladi | | 4 |

Natija 4. Ichki sikl faqat 1 dan boshlangan seriyada ishladi (3 qadam), boshqa joylarda bitta ham qadam yo'q.

## Chuqurroq: nega bu O(n) va freymvorkning nozik joylari

### O(n) isboti

Tashqi sikl present dagi har bir qiymat uchun bir marta ishlaydi, jami k <= n ta (k - turli qiymatlar soni). Ichki `while` faqat seriya boshlarida ishlaydi va seriyaning uzunligi L_j - 1 qadam qiladi. Seriyalar qiymatlarni bo'lishadi: har bir turli qiymat aynan bitta seriyaga tegishli, shuning uchun L_1 + L_2 + ... = k. Ichki siklning hamma ishi yig'indisi k dan oshmaydi. Jami: k (tashqi) + k (ichki) + tekshiruvlar (har bir qiymat uchun `start - 1`) = O(n) o'rtacha (Set operatsiyalari o'rtacha O(1), 14-dars). Bu amortizatsiyalangan tahlilga o'xshash fikr (5-dars): ichki sikl bitta chaqiruvda qimmat bo'lishi mumkin, lekin jami cheklangan.

Jadvaldagi sonlar shuni tasdiqlaydi: n = 4000 da `faqat seriya boshidan` 3999 qadam qiladi (seriya bitta, uzunligi n, ya'ni n - 1 qadam), `har bir boshdan` esa 7 998 000.

### Boshqa yechim: saralash

Saralash ham to'g'ri yo'l. Massivni saralab, qo'shni juftlarni ko'ramiz: teng bo'lsa o'tkazib yuboramiz (run o'zgarmaydi), farqi 1 bo'lsa run++, aks holda run = 1. Vaqt O(n log n), qo'shimcha xotira nusxaga bog'liq. Mashqdagi starter shu usulda, lekin teng qo'shnini seriyani uzuvchi deb hisoblaydi. Bu freymvorkning ikkinchi qadamida topiladigan xato: `[1, 2, 2, 3]` misoli bo'lsa, kodlashdan oldin ham bilib olinadi.

Trade-off: Set yechimi tezroq (O(n) o'rtacha), lekin O(n) qo'shimcha xotira va hash'ga tayanadi; saralash yechimi O(n log n), lekin o'rnida saralansa qo'shimcha xotira talab qilmaydi. Interviewga ikkalasini ayting va tanlovni asoslang. Handbook ham "bir nechta yechim va ularning trade-off'lari" ni ilg'or signal deb yozadi.

### Qotib qolsangiz

Handbook qotib qolgan paytda uchun tartibli yo'llarni beradi:

1. Masalani chizing (daraxt, graf, matritsa, ro'yxat uchun ayniqsa).
2. Qo'lda yeching: dasturchi bo'lmagandek, qanday qilardingiz? Ko'p holda ishlaydigan yechim shu jarayonning kodi.
3. Ko'proq misol keltiring: ular qonuniyatni ochadi va keyin testga aylanadi.
4. Katta masalani mustaqil bo'laklarga ajrating, har birini alohida yeching.
5. Keng tarqalgan tuzilmalarni birma-bir sinab ko'ring.

Bizning masalada "qo'lda yechish" (1, 2, 3, 4 ni topish) allaqachon g'oyani beradi: odam 1 dan boshlab sanaydi, 3 yoki 2 dan emas.

### Qadamlar orasidagi bog'lanish

Bosqichlar ketma-ket emas, tsikl: kodni yozayotib yangi chekka holat topsangiz, misollarga qayting. Eng muhimi, bosqichni o'tkazib yubormaslik: brute force'siz optimalni ayta olmaysiz (nima yaxshilanishini bilmaysiz), aniqlashtirishsiz esa noto'g'ri masalani yechasiz (92-dars).

## Misol: freymvorkni test bilan yopish

Yuqoridagi masalada barcha oltita qadamni ko'rdik. Endi o'zingiz bajaring: starter saralashga asoslangan va takror qiymatda xato beradi. Uni topib tuzating yoki Set yechimiga o'ting.

### Mashq: eng uzun ketma-ket kunlar seriyasi

```ts run
function longestStreak(days: number[]): number {
  if (days.length === 0) return 0;
  const sorted = [...days].sort((a, b) => a - b);
  let best = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === sorted[i - 1] + 1) run++;
    else run = 1;
    best = Math.max(best, run);
  }
  return best;
}

console.log(longestStreak([100, 4, 200, 1, 3, 2]));
```

```ts test
check("Tartibsiz: [100, 4, 200, 1, 3, 2] da 4", () => longestStreak([100, 4, 200, 1, 3, 2]) === 4);
check("Takror seriyani uzmaydi: [1, 2, 2, 3] da 3", () => longestStreak([1, 2, 2, 3]) === 3);
check("Bo'sh ro'yxat: 0", () => longestStreak([]) === 0);
check("Bitta element: 1", () => longestStreak([7]) === 1);
check("Manfiy qiymatlar: [-1, 0, 1, 5]", () => longestStreak([-1, 0, 1, 5]) === 3);
check("Hammasi bir xil: [5, 5, 5]", () => longestStreak([5, 5, 5]) === 1);
check("Katta qiymatlar: [1000000000, 999999999, 999999998]", () => longestStreak([1000000000, 999999999, 999999998]) === 3);
check("Kirish massivi o'zgarmaydi", () => {
  const input = [3, 1, 2];
  longestStreak(input);
  return JSON.stringify(input) === "[3,1,2]";
});
check("n = 100000 aralashgan: tez ishlaydi", () => {
  const days: number[] = [];
  for (let i = 0; i < 100000; i++) days.push((i * 7919) % 100000);
  return longestStreak(days) === 100000;
});
```

## Qachon qo'llamaslik kerak

Freymvork - yordamchi, qolip emas.

- **Brute force'ni majburan bosqichma-bosqich o'tkazish ortiqcha** bo'lgan paytlar: masala aniq tanish va yechim bir qatorli bo'lsa (ikki sonni qo'shish). Bunda brute force'ni bir jumlada ayting va davom eting.
- **Masala murakkab bo'lsa**, 6 qadam yetmaydi: DP holatini loyihalash (68-dars), graf modelini tanlash alohida ko'nikma. Freymvork faqat ularni qaerga qo'yishni aytadi.
- **Hamma masalada BTTC aniq emas.** Ba'zi masalalarda pastki chegara ma'lum emas (yoki isbotlash qiyin). Bunda "men bundan yaxshisini bilmayman" deb aytish, uydirma chegara aytishdan yaxshi.
- **Vaqt cheklangan.** Handbook yondashuvni muhokama qilishga masalaga qarab 5-10 daqiqagacha vaqt ajratiladi deydi. Muhokamani cho'zib yuborib kodlashga vaqt qoldirmaslik kerak.
- **Saralash yoki Set uchun cheklovlar.** Agar xotira qattiq cheklangan yoki hash'dan foydalanish mumkin bo'lmasa (masalan, qiymatlar juda katta oraliqdan, hash to'qnashuvlari xavfi), saralash yaxshiroq tanlov.

## Intervyuda

- Tartib: aniqlashtirish, misollar, brute force + narxi, "BTTC qancha?", takroriy ishni topish, kelishish, kodlash, qo'lda yurgizish, murakkablikni qayta aytish.
- Ko'p uchraydigan xatolar: shartni so'ramaslik; brute force'ni o'tkazib yuborish; birinchi g'oyani sinamasdan kodlash; chekka holat bo'yicha misol tuzmaslik; kod tugagach murakkablikni qayta tekshirmaslik.
- Bu masala ("Longest Consecutive Sequence" nomi bilan mashhur) hash set, saralash va union-find yondashuvlarini solishtirishni so'rashi mumkin.
- Yaqin masalalar: "Contains Duplicate", "Two Sum" (hash map), "Missing Number" (arifmetika yoki XOR), "Group Anagrams" (kalit yasash). Har birida freymvorkni mashq qiling.

## Xulosa

- Notanish masala uchun tartib: tushunish (aniqlashtirish), misollar, brute force, optimallash, kod, test; bu Polya'ning to'rt bosqichining intervyu shakli.
- Brute force to'g'rilik mezoni va yaxshilash yo'lini ko'rsatadi: bizda har bir boshdan boshlash n(n-1)/2 qadam berdi.
- Optimallash uchun uchta savol: BTTC qancha, qayerda takroriy hisob bor, boshqa tuzilma yordam beradimi. Bizda x - 1 tekshiruvi takrorni yo'qotdi va Set a'zolikni O(1) qildi.
- O(n) isboti: har bir qiymat aynan bitta seriyada, shuning uchun ichki sikllar jami n dan oshmaydi.
- Kodni "tayyor" demasdan, misolni qo'lda yurgizing (jadval bilan), chekka holatlarni (takror, bo'sh, manfiy) tekshiring va murakkablikni qayta ayting.
- Qotib qolsangiz: chizing, qo'lda yeching, ko'proq misol tuzing, qismlarga bo'ling, tuzilmalarni birma-bir sinang.
