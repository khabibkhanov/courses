---
n: 3
slug: murakkablikni-hisoblash
title: "Kod murakkabligini hisoblash: sikllar, ichma-ich sikllar va log n"
summary: "Real kodning vaqt va xotira murakkabligini qadamma-qadam hisoblash: ketma-ket va ichma-ich sikllar, bog'liq chegarali ichki sikl (n(n-1)/2), ikkilanuvchi sikl va log n, geometrik va garmonik yig'indilar, kutubxona chaqiruvlarining yashirin narxi, kirish qiymati bilan kirish hajmining farqi va ikkilantirish tajribasi."
duration: 50
sources:
  - id: clrs
    note: "2.2 bo'limi (Analyzing algorithms): sikl iteratsiyalarini sanash; A-ilova (Summations): arifmetik va geometrik qatorlar, garmonik qator"
  - id: sedgewick
    note: "1.4 bo'limi (Analysis of Algorithms): ikkilantirish tajribasi (doubling test), nisbat bo'yicha o'sish tartibini topish, ThreeSum misoli"
  - id: cph
    note: "2-bob (Time complexity): hisoblash qoidalari (sikllar, ketma-ket qismlar, bir nechta o'zgaruvchi, rekursiya) va murakkablik sinflari"
quiz:
  - q: "for (let i = 0; i < n; i++) { for (let j = i + 1; j < n; j++) { work(); } } kodida work() necha marta chaqiriladi?"
    options:
      - "n * n"
      - "n * (n - 1) / 2"
      - "n * log n"
      - "n * (n + 1) / 2"
    answer: 1
    explain: "i = 0 da ichki sikl n - 1 marta, i = 1 da n - 2 marta, ..., i = n - 1 da 0 marta ishlaydi: (n - 1) + (n - 2) + ... + 0 = n(n - 1)/2. n * n ichki chegara n bo'lganda kelardi, n(n + 1)/2 esa j = i dan boshlangan holat (juft i = j ni ham sanaydi). Ichki sikl chegarasi tashqi o'zgaruvchiga bog'liq bo'lsa, ko'paytirish emas, yig'indi olinadi."
  - q: "for (let i = 1; i < n; i *= 2) { for (let j = 0; j < i; j++) { work(); } } kodining murakkabligi qanday?"
    options:
      - "Theta(n log n): tashqi sikl log n marta, ichkisi har safar n martagacha"
      - "Theta(n^2): ikkita ichma-ich sikl bor va ikkalasining chegarasi n ga bog'liq"
      - "Theta(log n): tashqi sikl i ni ikkilantirib, atigi log n marta ishlaydi"
      - "Theta(n): ichki iteratsiyalar 1 + 2 + 4 + ... geometrik qator, yig'indisi 2n dan kichik"
    answer: 3
    explain: "Ichki sikl i marta ishlaydi, i esa 1, 2, 4, ..., 2^(m-1) qiymatlarini oladi. Yig'indi 2^m - 1 < 2n, ya'ni chiziqli. 'log n marta n' bahosi ichki sikl hamma vaqt n marta ishlaydi deb faraz qiladi, aslida u faqat oxirgi iteratsiyalarda katta. Darsdagi hisobda n = 1000 uchun 1023 qadam chiqdi."
  - q: "Funksiya ro'yxatning har bir elementi uchun ikkinchi ro'yxatda arr.includes(x) chaqiradi (uzunliklar n va m). Murakkablik?"
    options:
      - "O(n): kodda bitta sikl bor, includes bitta amal"
      - "O(n + m): har ro'yxat bir martadan o'qiladi"
      - "O(n * m): includes chiziqli qidiruv qiladi"
      - "O(n log m): includes binary search qiladi"
    answer: 2
    explain: "Array.prototype.includes ro'yxatni boshidan ko'radi, eng yomon holatda m ta elementni. Uni n marta chaqirish O(n * m). Kutubxona chaqiruvi bir qatorli, lekin narxi uning ichidagi ishga teng. O(n + m) m uzunlikdagi ro'yxatni oldindan Set ga solib (O(m)), keyin har bir x uchun has chaqirilganda (o'rtacha O(1)) chiqardi."
  - q: "isPrimeNaive(n) ning for (d = 2; d < n; d++) sikli bor. n ning yozuviga bitta bit qo'shsak (qiymat ikki baravar oshadi), qadamlar soni nima bo'ladi?"
    options:
      - "Taxminan ikki baravar oshadi: vaqt bitlar soniga eksponensial"
      - "Bir qadamga ko'payadi: murakkablik bitlar soniga nisbatan chiziqli"
      - "O'zgarmaydi: bitta bit qo'shimchasi asimptotikaga ta'sir qilmaydi"
      - "To'rt baravar oshadi: qiymat ham, bitlar soni ham birga kattalashadi"
    answer: 0
    explain: "Sikl n - 2 marta ishlaydi: qadamlar soni qiymatga chiziqli. Qiymat bitlar soni b bilan 2^b kabi o'sadi, shuning uchun bitta bit qo'shish qadamlarni ikki baravar oshiradi. Darsdagi natijalarda 1 000 001, 2 000 001, 4 000 035 qadam. Kirish hajmi (bitlar) bilan o'lchasak algoritm eksponensial (psevdopolinomial)."
  - q: "Ikkilantirish tajribasida n ni 2000 dan 4000 ga oshirdik: qadamlar 22 000 dan 48 000 ga o'sdi (nisbat 2.18). Qaysi xulosa eng mantiqiy?"
    options:
      - "Kvadratik: n ikki baravar oshganda nisbat 2 dan katta chiqdi"
      - "Aniq chiziqli: 2.18 dagi ortiqcha 0.18 sanashdagi tasodifiy shovqin"
      - "Kubik: nisbat 2 dan katta, demak daraja ham 2 dan yuqori"
      - "n log n kabi, chiziqlidan sal yuqori: nisbat 2 ga juda yaqin"
    answer: 3
    explain: "Chiziqli uchun nisbat 2, kvadratik uchun 4, kubik uchun 8. 2.18 chiziqlidan biroz yuqori va kattaroq n da pasayib 2 ga intiladi (2.20, 2.18, 2.17 ...): n log n belgisi. Aniq chiziqli o'sishda nisbat 2 kutilardi, qadamlar sanog'ida esa shovqin yo'q. Tajriba faqat gipoteza beradi, isbot kodni tahlil qilish orqali bo'ladi."
  - q: "Funksiyada for (let i = 0; i < n; i++) arr.slice(i) chaqiriladi (slice nusxa yaratadi). Qo'shimcha nusxalangan elementlar soni va murakkablik?"
    options:
      - "n(n + 1)/2 element nusxalanadi: Theta(n^2)"
      - "n ta element, Theta(n): slice bitta amal hisoblanadi"
      - "n log n element, chunki nusxa har safar qisqarib boradi"
      - "Nusxalanmaydi, Theta(n): slice massiv ko'rinishini beradi"
    answer: 0
    explain: "arr.slice(i) n - i elementli yangi massiv yaratadi: n + (n-1) + ... + 1 = n(n + 1)/2 element. Darsdagi hisobda n = 1000 uchun 500 500. JavaScript'da slice haqiqiy nusxa qaytaradi (ko'rinish emas), shuning uchun yashirin kvadratik narx paydo bo'ladi. Indeks bilan o'tish nusxa talab qilmaydi."
task:
  title: "Ikkilanuvchi ichma-ich sikl iteratsiyalari soni"
  prompt: |
    Quyidagi kod ichki sikl tanasini necha marta bajaradi?

    ```text
    count = 0
    for (i = 1; i <= n; i = i * 2)
      for (j = 0; j < i; j++)
        count++
    ```

    `countSteps(n)` funksiyasini yozing: u `count` ning oxirgi qiymatini ichki siklni bajarmasdan, O(log n) vaqtda qaytarsin. Tashqi sikl i = 1, 2, 4, ... qiymatlarini oladi (i <= n), ichki sikl i marta ishlaydi.

    Cheklovlar: 0 <= n <= 10^15 (natija 2^53 dan kichik). n = 0 da tashqi sikl umuman ishlamaydi.

    Misollar:
    - `countSteps(1)` -> `1`
    - `countSteps(8)` -> `15` (1 + 2 + 4 + 8)
    - `countSteps(1000)` -> `1023` (1 + 2 + ... + 512)
  lang: ts
  starter: |
    function countSteps(n: number): number {
      // Hozir faqat n ni qaytaradi
      return n;
    }

    console.log(countSteps(8));
  solution: |
    function countSteps(n: number): number {
      let total = 0;
      for (let power = 1; power <= n; power *= 2) {
        total += power;
      }
      return total;
    }

    console.log(countSteps(8));
  solutionNotes: |
    - Tashqi sikl i = 1, 2, 4, ... (i <= n) qiymatlarini oladi, ichki sikl har bir i uchun i marta ishlaydi. Demak jami iteratsiyalar soni i qiymatlarining yig'indisi: `1 + 2 + 4 + ... + 2^k`, bu yerda 2^k <= n eng katta daraja.
    - Yig'indini sikl bilan hisoblaymiz: faqat tashqi siklni bajaramiz, ichki iteratsiyalarni bitta qo'shish bilan almashtiramiz. Murakkablik O(log n) vaqt, O(1) xotira.
    - Yopiq formula: yig'indi `2^(k+1) - 1`, ya'ni `2 * (n dan oshmaydigan eng katta ikki darajasi) - 1`. n = 10^15 uchun k = 49, natija 2^50 - 1 = 1 125 899 906 842 623. Bu 2n dan kichik, shuning uchun asl kod O(n).
    - Nozik joy: n = 0 da `power = 1 <= 0` yolg'on, sikl ishlamaydi va natija 0. `power *= 2` suzuvchi nuqtali sonlarda 2^50 gacha aniq.
  checklist:
    - "n = 0 da 0 qaytadi"
    - "n = 1, 2, 8 uchun 1, 3, 15 qaytadi"
    - "Natija n = 1 dan 300 gacha asl sikllar bilan hisoblangan natijaga teng"
    - "n = 10^15 uchun darhol, O(log n) qadamda javob beradi"
---

## Muammo

Code review'da hamkasbingiz yozdi: "bu sikl O(n log n)". Siz esa u O(n^2) deb o'ylaysiz. Kim haq? Ikkinchi holat: yangi funksiya 1000 qatorli test ma'lumotida tez ishladi, ishlab chiqarishda esa 100 000 qatorli log'da to'xtab qoldi. Uchinchi holat: intervyuda kod yozdingiz va "murakkabligi qancha?" deb so'rashdi.

Uchala holatda ham kerak bo'lgan ko'nikma bir xil: kodga qarab, uni ishga tushirmasdan, qadamlar soni n bilan qanday o'sishini aytish. 2-darsda notatsiyani o'rgandik, bu darsda hisoblash texnikasini o'rganamiz. Avval uchta sikl: har biri n = 1000, 2000, 4000 uchun qadam sanagich bilan.

```ts run
function linear(n: number): number {
  let steps = 0;
  for (let i = 0; i < n; i++) steps++;
  return steps;
}

function triangular(n: number): number {
  let steps = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) steps++;
  }
  return steps;
}

function halving(n: number): number {
  let steps = 0;
  for (let i = n; i > 1; i = Math.floor(i / 2)) steps++;
  return steps;
}

for (const n of [1000, 2000, 4000]) {
  console.log(`n=${n} linear=${linear(n)} triangular=${triangular(n)} halving=${halving(n)}`);
}
console.log((triangular(4000) / triangular(2000)).toFixed(2));
```

```text
n=1000 linear=1000 triangular=499500 halving=9
n=2000 linear=2000 triangular=1999000 halving=10
n=4000 linear=4000 triangular=7998000 halving=11
4.00
```

Birinchi sikl n ga teng. Ikkinchisi ichma-ich, lekin n * n emas, n(n-1)/2: 499 500, keyin 1 999 000 (to'rt baravar). Uchinchisi n 1000 dan 4000 ga to'rt baravar oshganda atigi 9 dan 11 gacha o'sdi. Bu uch xil o'sishning har biri kodning shaklidan kelib chiqadi. Hozir shu bog'liqlikni qoidalarga aylantiramiz.

## Asosiy g'oya

Tahlilning asosi: "asosiy amal" tanlaymiz (eng ko'p bajariladigan yoki eng qimmat, masalan taqqoslash) va uning necha marta bajarilishini n ning funksiyasi sifatida yozamiz. Keyin 2-darsdagi qoidalar bilan soddalashtiramiz.

### Qoida 1: ketma-ket bloklar qo'shiladi

Ikki blok ketma-ket kelsa, vaqtlari qo'shiladi, yig'indida esa kattasi qoladi (2-dars). `n` qadamli sikl va undan keyingi `n^2` qadamli blok birgalikda O(n^2).

### Qoida 2: ichma-ich sikllar ko'paytiriladi, agar chegaralar mustaqil bo'lsa

Tashqi sikl a marta, ichki sikl har safar b marta ishlasa (b tashqi o'zgaruvchiga bog'liq emas), jami a * b. Ikki xil kirish bo'lsa (n ta so'rov, m ta qoida), natija O(n * m), O(n^2) emas.

### Qoida 3: ichki chegara tashqi o'zgaruvchiga bog'liq bo'lsa, yig'indi olinadi

Yuqoridagi `triangular` buning misoli. Ichki iteratsiyalar soni i bilan o'zgaradi: i = 0 da n - 1, i = 1 da n - 2, ..., i = n - 1 da 0. Yig'indi (n-1) + (n-2) + ... + 0. Bu arifmetik qator: oxirgi va birinchi hadlarni juftlab qo'shsak har juft n - 1 ni beradi, juftlar soni n/2, demak n(n-1)/2. Bu Theta(n^2): koeffitsient 1/2 tashlanadi. Muhimi: javob n * n emas, lekin tartibi bir xil.

### Qoida 4: ikkilanish yoki yarmiga bo'linish log n beradi

`halving` sikli i ni har safar yarmiga kamaytiradi. k qadamdan keyin i qiymati n / 2^k ga yaqin bo'ladi va 1 ga yetganda sikl to'xtaydi. n / 2^k = 1 tenglamadan k = log2 n. Aniq hisob: n = 1000 uchun sikl tanasi i = 1000, 500, 250, 125, 62, 31, 15, 7, 3 qiymatlarida ishlaydi, ya'ni 9 marta; bu log2(1000) = 9.97 ning butun qismi. Teskari tomoni ham xuddi shunday: `for (i = 1; i < n; i *= 2)` k-iteratsiyada i = 2^k, shart 2^k < n, ya'ni k < log2 n, shuning uchun iteratsiyalar soni log2 n ni yuqoriga yaxlitlaganga teng. Asos 2 yoki 10 bo'lishi farq qilmaydi (2-dars): log ning asosi o'zgarmas ko'paytuvchi.

Nega bu muhim? "Har qadamda qolgan ishning yarmini tashlab yuboramiz" binary search'ning mohiyati (28-dars). Millionlab elementdan atigi 20 qadamda topish shundan.

### Qoida 5: funksiya chaqiruvi narxi uning tanasiga teng

Sikl ichida funksiya chaqirilsa, uning narxini iteratsiyalar soniga ko'paytiramiz. Chaqirilayotgan funksiya kutubxonadan bo'lsa ham xuddi shunday, ular haqida pastda.

### Qoida 6: rekursiya uchun rekurrent tenglama

Rekursiv funksiyaning vaqti T(n) = (o'z chaqiruvlari) + (qolgan ish) ko'rinishidagi tenglama beradi. Uni yechish 4-darsda.

### Aralash shakllar

Ikkilanuvchi sikllar ichma-ich bo'lganda har xil natija beradi. Uchta shaklni ko'ramiz, ularning har birini "ichma-ich, demak n^2" qoidasi bilan adashtirish oson.

```ts run
function nLogN(n: number): number {
  let steps = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 1; j < n; j *= 2) steps++;
  }
  return steps;
}

function geometric(n: number): number {
  let steps = 0;
  for (let i = 1; i < n; i *= 2) {
    for (let j = 0; j < i; j++) steps++;
  }
  return steps;
}

function harmonic(n: number): number {
  let steps = 0;
  for (let i = 1; i <= n; i++) {
    for (let j = i; j <= n; j += i) steps++;
  }
  return steps;
}

let prev = { a: 0, b: 0, c: 0 };
for (const n of [1000, 2000, 4000, 8000]) {
  const cur = { a: nLogN(n), b: geometric(n), c: harmonic(n) };
  const ratio = (x: number, y: number) => (y === 0 ? "-" : (x / y).toFixed(2));
  console.log(
    `n=${n} nlogn=${cur.a} (x${ratio(cur.a, prev.a)}) geometric=${cur.b} (x${ratio(cur.b, prev.b)}) harmonic=${cur.c} (x${ratio(cur.c, prev.c)})`,
  );
  prev = cur;
}
```

```text
n=1000 nlogn=10000 (x-) geometric=1023 (x-) harmonic=7069 (x-)
n=2000 nlogn=22000 (x2.20) geometric=2047 (x2.00) harmonic=15518 (x2.20)
n=4000 nlogn=48000 (x2.18) geometric=4095 (x2.00) harmonic=33805 (x2.18)
n=8000 nlogn=104000 (x2.17) geometric=8191 (x2.00) harmonic=73147 (x2.16)
```

Uch shakl, uch javob:

- **nLogN.** Tashqi sikl n marta, ichki sikl har safar log n marta (chegaralar mustaqil, Qoida 2): n log n. n = 1000 da 1000 * 10 = 10 000.
- **geometric.** Ichki sikl i marta ishlaydi, i = 1, 2, 4, ... Yig'indi 1 + 2 + 4 + ... + 2^(m-1) = 2^m - 1, bu yerda 2^(m-1) < n, demak 2^m < 2n va yig'indi 2n dan kichik: Theta(n). "log n marta n" deb o'ylash xato: ichki sikl katta faqat oxirgi iteratsiyalarda. n = 1000 da 1023 qadam.
- **harmonic.** i-uchun ichki sikl j = i, 2i, 3i, ... ni ko'radi, ya'ni floor(n / i) marta. Yig'indi n/1 + n/2 + n/3 + ... + n/n = n * (1 + 1/2 + ... + 1/n) va garmonik qator 1 + ln n dan oshmaydi (qatorni integral bilan taqqoslash). Pastdan ham n(1 + ... + 1/n) - n bilan cheklanadi, shuning uchun Theta(n log n). Shu yig'indi Eratosfen elagi tahlilida ham uchraydi: elak faqat tub i lar uchun ichki siklni bajargani uchun u n log n dan tezroq ishlaydi (83-dars).

Ustunlardagi "x" nisbatlar ikkilantirish tajribasi (doubling test): n ni ikki baravar oshirib ishning necha marta o'sganini ko'ramiz. Sedgewick va Wayne buni tajribaviy tahlilning asosiy vositasi sifatida o'rgatadi. Chiziqli o'sishda nisbat 2, kvadratikda 4, kubikda 8, n log n da esa 2 dan biroz yuqori va n o'sganda 2 ga intiladi (jadvalda 2.20, 2.18, 2.17). Geometrik yig'indida nisbat aniq 2: u chiziqli.

## Chuqurroq: yashirin narxlar, xotira va kirish qiymati

### Kutubxona chaqiruvlarining yashirin narxi

Bir qatorli chaqiruv bir qadam degani emas. JavaScript'da quyidagilar massiv uzunligiga proporsional ish qiladi: `includes`, `indexOf`, `slice`, `concat`, `[...arr]`, `join`, `map`, `filter`, `reduce`, `Array.from`. `sort` taqqoslashlar soni bo'yicha n log n tartibida ishlaydi (21-dars). `Map` va `Set` ning `get`, `set`, `has` operatsiyalari o'rtacha tez: spetsifikatsiya o'rtacha sublinear vaqtni talab qiladi, V8 hash table ishlatadi (14-dars). Qoida 5 shu yerda ishlaydi: sikl ichida `arr.includes(x)` n marta chaqirilsa, bu O(n * |arr|).

Eng ko'p qilinadigan xato: massivni qismlarga bo'lish uchun `slice` ni siklda ishlatish. `arr.slice(i)` har safar yangi massiv yaratadi va n - i elementni ko'chiradi. n marta chaqirilsa n + (n-1) + ... + 1 = n(n+1)/2 element ko'chadi: Theta(n^2).

### Xotira murakkabligi

Vaqt bilan bir qatorda qo'shimcha (auxiliary) xotirani sanaymiz: kirishdan tashqari qancha joy kerak. Yig'indi uchun bitta o'zgaruvchi O(1), natijani yig'adigan yangi massiv O(n), n x n jadval O(n^2). Rekursiyada call stack ham xotira: chuqurligi d bo'lgan rekursiya O(d) qo'shimcha joy oladi (32-dars). Vaqt va xotira ko'pincha almashadi: 1-darsdagi Set tezlikni O(n) xotiraga almashtirdi.

### Kirish qiymati va kirish hajmi

Hamma qoidalarda n massiv uzunligi edi, ya'ni ma'lumotni yozish uchun kerak bo'ladigan hajm. Agar kirish bitta son bo'lsa, n qiymati va uni yozish uchun kerak bitlar soni b farq qiladi: n 2^b ga yaqin. Quyidagi kod ikki narsani ko'rsatadi: `slice` ning nusxalash narxi va tub sonlarni tekshirishning ikki usuli (har ikkalasi qadam sanagich bilan).

```ts run
function sumTailsSlice(arr: number[]): { total: number; copied: number } {
  let total = 0;
  let copied = 0;
  for (let i = 0; i < arr.length; i++) {
    const rest = arr.slice(i);
    copied += rest.length;
    total += rest[0];
  }
  return { total, copied };
}

for (const n of [1000, 2000, 4000]) {
  const arr: number[] = [];
  for (let i = 0; i < n; i++) arr.push(i);
  console.log(`n=${n} slice=${JSON.stringify(sumTailsSlice(arr))}`);
}

function isPrimeNaive(n: number): { prime: boolean; steps: number } {
  let steps = 0;
  for (let d = 2; d < n; d++) {
    steps++;
    if (n % d === 0) return { prime: false, steps };
  }
  return { prime: n > 1, steps };
}

function isPrimeSqrt(n: number): { prime: boolean; steps: number } {
  let steps = 0;
  for (let d = 2; d * d <= n; d++) {
    steps++;
    if (n % d === 0) return { prime: false, steps };
  }
  return { prime: n > 1, steps };
}

for (const n of [1000003, 2000003, 4000037]) {
  console.log(`n=${n} bits=${n.toString(2).length} naive=${isPrimeNaive(n).steps} sqrt=${isPrimeSqrt(n).steps}`);
}
```

```text
n=1000 slice={"total":499500,"copied":500500}
n=2000 slice={"total":1999000,"copied":2001000}
n=4000 slice={"total":7998000,"copied":8002000}
n=1000003 bits=20 naive=1000001 sqrt=999
n=2000003 bits=21 naive=2000001 sqrt=1413
n=4000037 bits=22 naive=4000035 sqrt=1999
```

Birinchi uch qator slice narxini ko'rsatadi: nusxalangan elementlar soni n(n+1)/2 (n = 1000 da 500 500), yig'indining o'zi esa n(n-1)/2 qiymatga teng. Oxirgi uch qatorda esa har bir qo'shilgan bit qiymatni ikki baravar oshiradi va `naive` qadamlari ham ikki baravar oshadi: qiymat bo'yicha chiziqli, bitlar bo'yicha eksponensial. Bunday algoritmlar psevdopolinomial deyiladi. `sqrt` versiyasi qiymatning kvadrat ildiziga mutanosib, bu ham bitlar bo'yicha eksponensial (2^(b/2)), lekin bu sonlarda ming va undan ko'p marta kam ish qiladi. Yuzlab bitli sonlar uchun esa ikkala usul ham amalda yaroqsiz.

### Erta chiqish va eng yomon holat

`break`, `return` yoki shartli to'xtatish bor sikl kirishga qarab kam ishlashi mumkin (1-darsdagi takror qidirish takror birinchi elementlarda bo'lsa tez tugaydi). Murakkablik odatda eng yomon holat uchun yoziladi: siklning to'liq iteratsiyalari. Ikkala holatni ham ayting.

### Tajriba gipoteza beradi, isbot emas

Ikkilantirish nisbati o'sish tartibi haqida gipoteza beradi, ammo uni isbotlamaydi: kichik n da konstantalar nisbatni buzishi mumkin. Isbot kodni tahlil qilish bilan beriladi. Tajriba esa tahlil xatosini tutadi (masalan, siz O(n) deb o'ylagan funksiyada nisbat 4 chiqsa, yashirin kvadratik narx bor).

## Misol: iteratsiyalarni sikllarsiz sanash

Yuqorida `geometric` sikli iteratsiyalarini yig'indi sifatida hisobladik. Endi buni funksiyaga aylantiramiz: ichki siklni bajarmasdan umumiy sonni topamiz. n = 10^15 bo'lsa, asl kod 10^15 ga yaqin iteratsiya qilgan bo'lardi; siklning tuzilishini ishlatib O(log n) qadamda javob olish mumkin.

### Mashq: ikkilanuvchi ichma-ich sikl iteratsiyalari

`countSteps(n)` quyidagi kodda `count` oxirgi qiymatini qaytarsin, lekin ichki siklni bajarmasdan:

`for (i = 1; i <= n; i *= 2) for (j = 0; j < i; j++) count++`

```ts run
function countSteps(n: number): number {
  // Hozir faqat n ni qaytaradi
  return n;
}

console.log(countSteps(8));
```

```ts test
function simulate(n: number): number {
  let count = 0;
  for (let i = 1; i <= n; i *= 2) {
    for (let j = 0; j < i; j++) count++;
  }
  return count;
}
check("n = 0: sikl ishlamaydi", () => countSteps(0) === 0);
check("n = 1: bitta iteratsiya", () => countSteps(1) === 1);
check("n = 2: 1 + 2", () => countSteps(2) === 3);
check("n = 8: 1 + 2 + 4 + 8", () => countSteps(8) === 15);
check("n = 1000: 1 + 2 + ... + 512", () => countSteps(1000) === 1023);
check("n = 0..300 uchun asl sikl bilan bir xil", () => {
  for (let n = 0; n <= 300; n++) {
    if (countSteps(n) !== simulate(n)) return false;
  }
  return true;
});
check("n = 10^15 da darhol javob: 2^50 - 1", () => countSteps(1e15) === 1125899906842623);
```

Tahlil: tashqi sikl i = 1, 2, 4, ..., 2^k (2^k <= n). Ichki sikl har bir i uchun i marta ishlaydi, demak jami 1 + 2 + 4 + ... + 2^k. Yig'indini hisoblash uchun ichki siklni `total += power` bilan almashtirish yetadi. n = 1000 uchun 1 + 2 + ... + 512 = 1023, bu 2n dan kichik, shuning uchun asl kod O(n) edi, javobni esa O(log n) da topdik.

## Qachon qo'llamaslik kerak

Qadamlarni sanash ishlaydi, lekin hamma narsani ham tutmaydi.

- **Bir qadamning narxi farq qilsa.** Hash table'da `has` o'rtacha O(1), eng yomon holatda (ko'p to'qnashuv) sekin bo'lishi mumkin. Xotirani ajratish, cache o'tkazib yuborishlari ham "bir qadam"ni teng qilmaydi (6-dars). Bunday joylarda sanash shartli, o'lchash esa haqiqiy.
- **Murakkab to'xtash sharti.** `while` sikli o'zgaruvchisi har safar boshqa qonun bo'yicha o'zgarsa (masalan, Evklid algoritmida qoldiq bilan), oddiy "n marta" hisobi ishlamaydi. Bunday sikllarni potentsial funksiya yoki maxsus isbot bilan tahlil qilamiz.
- **Amortizatsiya.** Operatsiyaning bitta chaqiruvi qimmat, lekin ketma-ketligi arzon bo'lishi mumkin (dinamik massivga `push`). Sikl hisobi bu yerda ko'p baholaydi (5-dars).
- **Mikrooptimallash.** 2n yoki 3n qadam farqini sanash foydasiz: shuncha farq asimptotikada yo'qoladi, real tezlikni esa profiler o'lchaydi.
- **Kichik n.** n 10-20 dan oshmasa, tartib farqi sezilmaydi: o'qilishi osonroq kodni tanlang.

## Intervyuda

Murakkablikni ovoz chiqarib hisoblash intervyuning bir qismi. Foydali tartib:

1. O'zgaruvchilarni nomlang: nima n, nima m (massiv uzunligi, tugunlar soni, satr uzunligi).
2. Har bir siklning iteratsiyalar sonini alohida yozing, bog'liq chegaralarni yig'indi sifatida.
3. Sikl ichidagi chaqiruvlarning narxini qo'shing: `includes`, `slice`, `indexOf`, satrlarni birlashtirish.
4. Xotirani ham ayting, rekursiya chuqurligini hisobga olib.
5. Eng yomon va o'rtacha holatlarni ajrating.

Ko'p xatolar: "ichma-ich sikl demak O(n^2)", `slice` yoki `includes` ning yashirin narxini unutish, ikki xil kirishni bitta n deb olish, `i *= 2` siklini O(n) deb hisoblash. Tech Interview Handbook ham murakkablikni sababi bilan aytishni va ishni tugatgach qayta tekshirishni tavsiya qiladi.

Klassik masalalar, shu darsdagi texnikalarni talab qiladi: "Maximum Subarray" (kubik, kvadratik va chiziqli yechimlar), "Is Prime" variantlari (qiymat va bitlar), "Pow(x, n)" (n ning ikkilik yozuvi bo'yicha log n qadam).

## Xulosa

- Murakkablikni hisoblash: asosiy amalni tanlaymiz, bajarilish sonini n ning funksiyasi sifatida yozamiz, 2-darsdagi qoidalar bilan soddalashtiramiz.
- Ketma-ket bloklar qo'shiladi (kattasi qoladi), mustaqil ichma-ich sikllar ko'paytiriladi, ichki chegara tashqi o'zgaruvchiga bog'liq bo'lsa yig'indi olinadi: n(n-1)/2 = Theta(n^2).
- Yarmiga bo'linish yoki ikkilanish log n beradi; ichki sikli ikkilanuvchi tashqi sikl n log n, ichki chegarasi ikkilanuvchi sikl esa geometrik yig'indi: Theta(n).
- Kutubxona chaqiruvi bir qadam emas: `includes`, `slice`, `concat` chiziqli, shuning uchun siklda ular yashirin kvadratik narx beradi.
- Kirish qiymati bilan kirish hajmi (bitlar soni) farq qiladi: qiymatga chiziqli algoritm bitlar bo'yicha eksponensial bo'lishi mumkin (psevdopolinomial).
- Ikkilantirish tajribasi (nisbat 2, 4, 8, 2 dan biroz yuqori) gipoteza beradi, isbotni esa kodni tahlil qilish beradi.
