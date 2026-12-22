---
n: 2
slug: asimptotik-tahlil
title: "Asimptotik tahlil: Big-O, Big-Omega, Big-Theta"
summary: "Algoritm tezligini konstantalar va kichik hadlardan mustaqil tasvirlash tili: Big-O (yuqori chegara), Big-Omega (quyi chegara), Big-Theta (aniq chegara). Ta'riflar c va n0 bilan, isbot misoli, eng yomon holat bilan chalkashtirmaslik, asosiy o'sish tartiblari va asimptotikaning chegaralari."
duration: 45
sources:
  - id: clrs
    note: "3-bob (Characterizing Running Times): O, Omega, Theta ta'riflari, c va n0 bilan isbotlar, asimptotik notatsiya xossalari"
  - id: sedgewick
    note: "1.4 bo'limi (Analysis of Algorithms): o'sish tartiblari tasnifi (constant, logarithmic, linear, linearithmic, quadratic, cubic, exponential) va tajriba bilan tekshirish"
  - id: mit-6006
    note: "Kursning birinchi ma'ruzalari: algoritmlarni kirish hajmi bo'yicha solishtirish va asimptotik notatsiya"
quiz:
  - q: "f(n) = 5n^2 + 3n log n + 100 funksiyasi uchun qaysi gap to'g'ri?"
    options:
      - "Theta(n log n): logarifmli had bo'lgani uchun u o'sishni belgilaydi"
      - "Theta(n^2): yetakchi had 5n^2, qolgan hadlar tashlanadi"
      - "Theta(n^3): uchta had bor, ularning darajalari o'zaro qo'shiladi"
      - "O(n^2) deyish mumkin, lekin kichik hadlar sabab Theta aytib bo'lmaydi"
    answer: 1
    explain: "Katta n da 5n^2 qolgan hadlardan ustun: 3n log n va 100 n^2 ga nisbatan cheksiz kichik. 5n^2 <= f(n) <= 108 n^2 kabi chegaralar n >= 1 dan boshlab bajariladi (3n log n <= 3n^2 va 100 <= 100n^2), shuning uchun f = Theta(n^2). Theta aytib bo'ladi, chunki pastdan ham, yuqoridan ham n^2 ga mos."
  - q: "Chiziqli qidiruv (massivda qiymatni boshidan izlash) uchun qaysi gap to'g'ri?"
    options:
      - "Big-O eng yomon holatni bildiradi, shuning uchun eng yaxshi holatni u bilan yozib bo'lmaydi"
      - "Algoritm hamma kirishlarda Theta(n): massiv uzunligi n, demak bajariladigan ish ham n"
      - "Algoritm Omega(n), chunki qiymatni topish uchun massivning hamma elementini ko'rish kerak"
      - "Eng yaxshi holat Theta(1), eng yomon Theta(n): umumiy vaqtni bitta Theta tasvirlamaydi"
    answer: 3
    explain: "Qaysi holat (best, worst, average) va qaysi chegara (O, Omega, Theta) ikki alohida tanlov. Har bir holat uchun o'z funksiyasi bor va uni Theta bilan aniq tasvirlash mumkin: birinchi element bo'lsa Theta(1), eng yomon holatda Theta(n). Butun algoritm uchun faqat O(n) yuqori va Omega(1) quyi chegara to'g'ri, ikkalasi mos kelmaydi. 'Big-O eng yomon holatni bildiradi' degan gap O ni holat bilan adashtiradi, 'Omega(n)' degan gap esa qidiruv erta to'xtashi mumkinligini unutadi."
  - q: "f(n) = 2n^2 + 5n funksiyasi uchun f = O(n^2) ekanini isbotlovchi (c, n0) juftligi qaysi?"
    options:
      - "c = 2, n0 = 100"
      - "c = 3, n0 = 4"
      - "c = 3, n0 = 5"
      - "c = 1, n0 = 1000"
    answer: 2
    explain: "2n^2 + 5n <= 3n^2 shart 5n <= n^2, ya'ni n >= 5 ga teng. n = 4 da f = 52, 3n^2 = 48: tengsizlik buzilgan, shuning uchun (3, 4) yaramaydi. c = 2 hech qanday n0 da ishlamaydi (5n musbat), c = 1 ham (2n^2 > n^2)."
  - q: "Quyidagilardan qaysi biri noto'g'ri?"
    options:
      - "n = O(n^2), chunki O yuqori chegara aniq bo'lishini talab qilmaydi"
      - "3n + 7 = Theta(n), chunki o'zgarmas had va koeffitsient tashlanadi"
      - "log2 n = Theta(log10 n), chunki asoslar o'zgarmas ko'paytuvchiga farq qiladi"
      - "Agar f = O(g) bo'lsa, g = O(f) ham bo'ladi, chunki O ikki tomonlama munosabat"
    answer: 3
    explain: "O simmetrik emas: n = O(n^2), lekin n^2 = O(n) emas. Simmetriya faqat Theta uchun bor. Qolgan uch gap to'g'ri: n <= n^2 (n >= 1), 3n + 7 uchun c1 = 3, c2 = 10, n0 = 1, logarifm asoslari bir-biridan faqat o'zgarmas ko'paytuvchiga farq qiladi (log2 n = log2(10) * log10 n)."
  - q: "n^100 = O(2^n) to'g'ri. Bundan amalda qanday xulosa chiqadi?"
    options:
      - "n^100 algoritmi 2^n algoritmidan istalgan n da sekinroq ishlaydi"
      - "Bu yozuv 2^n qaysi n dan boshlab n^100 dan oshishini aytmaydi: u juda katta bo'lishi mumkin"
      - "2^n algoritmi hamma amaliy kirishlarda tezroq ishlaydi, chunki n^100 = O(2^n) o'rinli"
      - "n^100 va 2^n bir xil o'sish tartibiga ega, chunki ulardan biri ikkinchisining O sinfiga kiradi"
    answer: 1
    explain: "Big-O faqat yetarlicha katta n uchun gapiradi. Bu juftlikda 2^n > n^100 tengsizlik faqat n = 997 dan boshlanadi (BigInt bilan tekshirilgan), n = 2 dan 996 gacha esa 2^n kichikroq bo'ladi. Shuning uchun asimptotikani n chegaralangan holatda ko'r-ko'rona qo'llash xato. 'n^100 istalgan n da sekinroq' va '2^n hamma amaliy kirishlarda tezroq' degan gaplar aynan shu xatoga tayanadi, 'bir xil o'sish tartibi' esa O bilan Theta'ni aralashtiradi."
  - q: "A algoritmi 100n qadam, B algoritmi n^2 qadam qiladi. Qaysi n da A doim B dan tez bo'ladi?"
    options:
      - "n > 100: n = 100 da teng, undan keyin n^2 > 100n"
      - "n > 10: kesishish 100 ning ildizida bo'ladi"
      - "n > 1000: 100 ni yana 10 ga ko'paytiramiz"
      - "Hech qachon: B ning konstantasi 1, A niki esa 100 ga teng"
    answer: 0
    explain: "n^2 > 100n tengsizlik n > 100 ga teng. n = 100 da ikkalasi 10 000 qadam, n = 200 da A 20 000, B 40 000. Konstanta 100 katta ko'rinadi, lekin kvadratik o'sish baribir uni quvib o'tadi. Aynan shuning uchun asimptotikada konstantalar tashlanadi: u 'yetarlicha katta n' uchun qaror beradi."
task:
  title: "Big-O uchun n0 ni toping"
  prompt: |
    Big-O ta'rifi: f(n) = O(g(n)), agar shunday c va n0 topilsaki, n >= n0 bo'lgan har bir n uchun f(n) <= c * g(n) bo'lsa. Berilgan c uchun n0 ni raqamli topadigan funksiya yozing.

    `smallestN0(f, g, c, limit)` eng kichik butun n0 ni (1 <= n0 <= limit) qaytarsin, shunday ki n0 dan limit gacha (ikkalasi ham kiradi) har bir butun n uchun `f(n) <= c * g(n)` bajarilsin. Bunday n0 yo'q bo'lsa (ya'ni tengsizlik n = limit da buzilsa) `-1` qaytarsin.

    Diqqat: "tengsizlik birinchi marta bajarilgan n" va "tengsizlik shu n dan keyin doim bajariladigan n" bir narsa emas. Starter birinchisini qidiradi.

    Cheklovlar: 1 <= limit <= 100 000. f va g manfiy bo'lmagan sonlar qaytaradi.

    Misollar:
    - f = 3n^2 + 10n, g = n^2, c = 4, limit = 1000 -> `10`
    - f = 3n^2 + 10n, g = n^2, c = 3, limit = 1000 -> `-1` (3n^2 + 10n > 3n^2 doim)
    - f = 5n + 20, g = n, c = 6, limit = 500 -> `20`
  lang: ts
  starter: |
    function smallestN0(
      f: (n: number) => number,
      g: (n: number) => number,
      c: number,
      limit: number,
    ): number {
      // Hozir tengsizlik birinchi marta bajarilgan n ni qaytaradi
      for (let n = 1; n <= limit; n++) {
        if (f(n) <= c * g(n)) return n;
      }
      return -1;
    }

    console.log(smallestN0((n) => 3 * n * n + 10 * n, (n) => n * n, 4, 1000));
  solution: |
    function smallestN0(
      f: (n: number) => number,
      g: (n: number) => number,
      c: number,
      limit: number,
    ): number {
      // Oxiridan boshlab yuramiz: birinchi buzilishdan keyingi n izlangan n0
      let n0 = limit + 1;
      for (let n = limit; n >= 1; n--) {
        if (f(n) <= c * g(n)) n0 = n;
        else break;
      }
      return n0 > limit ? -1 : n0;
    }

    console.log(smallestN0((n) => 3 * n * n + 10 * n, (n) => n * n, 4, 1000));
  solutionNotes: |
    - G'oya: n0 "doim bajariladigan" boshlanish nuqtasi. Shuning uchun limit'dan pastga qarab yuramiz va tengsizlik bajarilib turguncha n0 ni kamaytiramiz; birinchi buzilishda to'xtaymiz. Buzilishdan oldingi (kattaroq) n izlangan n0.
    - Agar tengsizlik n = limit da ham buzilgan bo'lsa, n0 `limit + 1` bo'lib qoladi va `-1` qaytadi.
    - Starter xatosi: u tengsizlik birinchi marta rost bo'lgan n ni qaytaradi. Funksiya keyinroq yana buzilishi mumkin (masalan n^2 <= 100n faqat n <= 100 da), shuning uchun "birinchi" n0 bo'la olmaydi.
    - Murakkablik: vaqt O(limit) (eng yomon holatda hamma n ko'riladi), xotira O(1).
    - Bu faqat raqamli tekshiruv: limit gacha bajarilishi cheksiz n uchun isbot emas. Isbot uchun tengsizlikni algebra bilan yechish kerak (masalan 10n <= n^2 dan n >= 10).
  checklist:
    - "3n^2 + 10n, g = n^2, c = 4 uchun 10 qaytadi"
    - "Tengsizlik hech qachon (limit'da ham) bajarilmasa -1 qaytadi"
    - "Tengsizlik avval bajarilib, keyin buzilgan holat to'g'ri ishlanadi (birinchi emas, doimiy n0)"
    - "Tengsizlik n = 1 dan boshlab bajarilsa 1 qaytadi"
    - "limit = 100 000 da tez ishlaydi"
---

## Muammo

Ikki jamoa bir xil vazifa uchun algoritm yozdi. Birinchisi har bir element uchun 100 ta qadam qiladi: jami 100n. Ikkinchisi sodda ichma-ich sikl ishlatadi: jami n^2 qadam. Test ma'lumotida 10 ta qator bor edi: ikkinchi yechim 100 qadam, birinchisi 1000 qadam qildi, shuning uchun ikkinchisi tanlanib, ishlab chiqarishga chiqdi.

```ts run
// A: 100n qadam, B: n^2 qadam
for (const n of [10, 50, 100, 200, 1000, 10000]) {
  const a = 100 * n;
  const b = n * n;
  console.log(`n=${n} A=${a} B=${b} tezroq=${a < b ? "A" : a > b ? "B" : "teng"}`);
}
```

```text
n=10 A=1000 B=100 tezroq=B
n=50 A=5000 B=2500 tezroq=B
n=100 A=10000 B=10000 tezroq=teng
n=200 A=20000 B=40000 tezroq=A
n=1000 A=100000 B=1000000 tezroq=A
n=10000 A=1000000 B=100000000 tezroq=A
```

n = 100 da ikkala yechim teng, undan keyin A yutadi va farq tez o'sadi: n = 10 000 da B yuz baravar ko'p ish qiladi. Kichik test ma'lumoti bu o'zgarishni ko'rsatmadi.

Bundan ikki xulosa chiqadi. Birinchisi: kichik kirishdagi o'lchov katta kirish haqida hech narsa demaydi. Ikkinchisi: qadamlarni aniq sanash (100n yoki 99n + 3 ekani) ko'pincha befoyda: "qadam" nimaligi (taqqoslashmi, massivga kirishmi, qo'shishmi) bizning kelishuvimizga bog'liq, konstanta esa kompilyator va protsessor bilan o'zgaradi. Bizga yetarlicha katta n da funksiya qanday o'sishini tasvirlaydigan til kerak: konstantalarga va kichik hadlarga befarq, lekin aniq. Shu til asimptotik notatsiya.

## Asosiy g'oya

### Yetakchi hadni qoldiramiz

Faraz qilaylik, algoritm f(n) = 3n^2 + 10n qadam qiladi. Kirish o'sganda ikkala had qanday ulushga ega? Ularning nisbati f(n) / n^2 ni ko'ramiz.

```ts run
const f = (n: number) => 3 * n * n + 10 * n;

for (let n = 8; n <= 12; n++) {
  console.log(`n=${n} f=${f(n)} 4n^2=${4 * n * n} ${f(n) <= 4 * n * n}`);
}
for (const n of [10, 100, 1000, 1000000]) {
  console.log(`n=${n} f(n)/n^2=${(f(n) / (n * n)).toFixed(5)}`);
}
```

```text
n=8 f=272 4n^2=256 false
n=9 f=333 4n^2=324 false
n=10 f=400 4n^2=400 true
n=11 f=473 4n^2=484 true
n=12 f=552 4n^2=576 true
n=10 f(n)/n^2=4.00000
n=100 f(n)/n^2=3.10000
n=1000 f(n)/n^2=3.01000
n=1000000 f(n)/n^2=3.00001
```

Ikki kuzatish. Birinchisi: nisbat 3 ga intiladi, 10n had n ortgan sari ahamiyatsizlashadi. Ikkinchisi: n = 10 dan boshlab f(n) <= 4n^2 doim bajariladi (n = 9 da hali yo'q). Mana shu ikki fikr, "konstanta ko'paytuvchi bilan yuqoridan cheklash" va "yetarlicha katta n dan boshlab", Big-O ta'rifining o'zi.

### Uchta ta'rif

Manfiy bo'lmagan f(n) va g(n) funksiyalar berilgan bo'lsin. CLRS ta'riflari bilan mos shakl:

- **Big-O (yuqori chegara).** f(n) = O(g(n)), agar shunday c > 0 va n0 topilsaki, har bir n >= n0 uchun 0 <= f(n) <= c * g(n). f g dan tezroq o'smaydi.
- **Big-Omega (quyi chegara).** f(n) = Omega(g(n)), agar shunday c > 0 va n0 topilsaki, har bir n >= n0 uchun 0 <= c * g(n) <= f(n). f g dan sekinroq o'smaydi.
- **Big-Theta (aniq chegara).** f(n) = Theta(g(n)), agar shunday c1, c2 > 0 va n0 topilsaki, har bir n >= n0 uchun c1 * g(n) <= f(n) <= c2 * g(n). f va g bir xil tartibda o'sadi. Teorema: f = Theta(g) faqat va faqat f = O(g) va f = Omega(g) bo'lganda.

Yuqoridagi misol uchun: n >= 10 da 3n^2 <= 3n^2 + 10n <= 4n^2. Demak c1 = 3, c2 = 4, n0 = 10 bilan 3n^2 + 10n = Theta(n^2). n0 = 10 qayerdan keldi? 3n^2 + 10n <= 4n^2 tengsizlik 10n <= n^2, ya'ni n >= 10 ga teng. n = 9 da bajarilmasligi jadvalda ko'rinadi (333 > 324). Isbot har doim shu shaklda: tengsizlikni n ga nisbatan yechamiz va n0 ni topamiz.

"=" belgisi bu yerda odatiy tenglik emas, odat bo'lib qolgan yozuv: aslida O(g) ma'lum funksiyalar to'plami va f shu to'plam a'zosi. Shuning uchun "O(n) = 3n + 1" deb teskari yozib bo'lmaydi va O simmetrik emas: n = O(n^2), lekin n^2 = O(n) emas.

## Chuqurroq: holat va chegara ikki alohida tanlov

Eng ko'p uchraydigan xato: "Big-O eng yomon holat, Big-Omega eng yaxshi holat, Big-Theta o'rtacha". Bu noto'g'ri. Ikkita mustaqil savol bor.

1. **Qaysi funksiyani o'lchaymiz?** Bir xil n uzunlikdagi turli kirishlar turli vaqt oladi. Eng yomon kirishdagi vaqt, eng yaxshi kirishdagi vaqt va o'rtacha vaqt uchta alohida funksiya.
2. **Shu funksiyani qanday tasvirlaymiz?** O, Omega yoki Theta bilan. Bu funksiya xossasi, algoritm holati emas.

Chiziqli qidiruvni olaylik: massivda qiymatni boshidan izlaymiz. Eng yaxshi holatda (birinchi element) T(n) = 1, bu Theta(1). Eng yomon holatda (oxirgi element yoki yo'q) T(n) = n, bu Theta(n). Demak "chiziqli qidiruv O(n)" gapi to'g'ri (hamma holat uchun yuqori chegara), "Omega(1)" ham to'g'ri (hamma holat uchun quyi chegara), lekin butun algoritm uchun bitta Theta yo'q. Eng yomon holat uchun esa Theta(n) deyish to'liq to'g'ri va ko'proq ma'lumot beradi.

Amaliyotda "algoritm O(n)" deganda odatda "eng yomon holatda Theta(n) yoki undan yaxshi" tushuniladi. Bu kelishuv, lekin intervyuda va maqolada farqni bilish kerak.

### Yuqori chegaraning foydasizligi

O faqat yuqoridan cheklaydi, shuning uchun "bu algoritm O(n^100)" ham rost. Rost, lekin foydasiz. Kelishuv: eng yaxshi (eng qat'iy) yuqori chegarani ayting. Aniqroq qilish uchun Theta ishlating, uni isbotlay olsangiz.

### Ishlatiladigan xossalar

Har bir xossani ta'rifdan olish mumkin, kod yozayotganda esa ularni doim ishlatamiz.

- **Konstanta ko'paytuvchi tashlanadi.** O(c * f) = O(f): c * f <= (c * c') * g.
- **Yig'indi: kattasi qoladi.** f1 = O(g1) va f2 = O(g2) bo'lsa, f1 + f2 = O(max(g1, g2)). Ketma-ket ikki blok (n va n^2 qadam) birgalikda O(n^2).
- **Ko'paytma.** f1 = O(g1) va f2 = O(g2) bo'lsa, f1 * f2 = O(g1 * g2). Ichma-ich sikllarda ishlaydi (3-dars).
- **Ko'phad.** a_d n^d + ... + a_0 (a_d > 0) = Theta(n^d). Yuqori chegara: n >= 1 da f(n) <= (|a_d| + ... + |a_0|) * n^d. Quyi chegara: pastki darajali hadlar yig'indisi yetarlicha katta n da (a_d / 2) * n^d dan oshmaydi, shuning uchun f(n) >= (a_d / 2) * n^d.
- **Logarifm asosi ahamiyatsiz.** log_a n = log_b n / log_b a, ya'ni asoslar o'zgarmas ko'paytuvchiga farq qiladi. Shuning uchun asosni yozmaymiz: O(log n).
- **Tranzitivlik.** f = O(g) va g = O(h) bo'lsa, f = O(h).

### O'sish tartiblari

Algoritmlarni asosan quyidagi sinflarga ajratamiz (Sedgewick va Wayne ham shunday tasniflaydi), eng sekin o'sadigandan boshlab.

| Sinf | Nomi | Kodda ko'rinishi |
|---|---|---|
| O(1) | konstanta | massiv indeksi bo'yicha o'qish |
| O(log n) | logarifmik | binary search (28-dars) |
| O(n) | chiziqli | massivni bir marta o'tish |
| O(n log n) | linearithmic | yaxshi saralash (23-dars) |
| O(n^2) | kvadratik | hamma juftliklarni ko'rish |
| O(n^3) | kubik | uch ichma-ich sikl |
| O(2^n) | eksponensial | hamma qism to'plamlarni sanash (34-dars) |
| O(n!) | faktorial | hamma almashtirishlarni sanash (34-dars) |

Bu tartibni raqamlar bilan ko'rish foydali. Quyidagi kod to'rt xil n uchun qiymatlarni hisoblaydi (log2 n ning butun qismi):

```ts run
function show(n: number): string {
  const lg = Math.floor(Math.log2(n));
  return `n=${n}: log=${lg} n*log=${n * lg} n^2=${n * n}`;
}
for (const n of [10, 100, 1000, 1000000]) console.log(show(n));

for (const n of [10, 20, 30, 40]) {
  console.log(`n=${n} 2^n=${2 ** n} n^3=${n ** 3}`);
}
```

```text
n=10: log=3 n*log=30 n^2=100
n=100: log=6 n*log=600 n^2=10000
n=1000: log=9 n*log=9000 n^2=1000000
n=1000000: log=19 n*log=19000000 n^2=1000000000000
n=10 2^n=1024 n^3=1000
n=20 2^n=1048576 n^3=8000
n=30 2^n=1073741824 n^3=27000
n=40 2^n=1099511627776 n^3=64000
```

Million element uchun n log n yigirma million qadamga yaqin (jadvalda log ning butun qismi olingani uchun 19 million), n^2 esa bir trillion: farq ellik mingdan ortiq marta. Pastki qatorlarda eksponensial o'sish: n = 40 da 2^n bir trillionga yetdi, kubik hali 64 000. Shuning uchun O(2^n) algoritm n 30-40 atrofigacha ishlaydi, undan keyin amalda yaroqsiz.

## Misol: n0 ni raqamli topish

Ta'rifdagi n0 ni topish qo'lda algebra bilan qilinadi, lekin raqamli tekshirish ham foydali: u noto'g'ri c tanlanganini tez ko'rsatadi. Mashq: berilgan f, g, c uchun eng kichik n0 ni topadigan funksiya.

### Mashq: n0 ni toping

Diqqat qiling: n0 "tengsizlik birinchi marta bajarilgan n" emas. Ta'rifga ko'ra tengsizlik n0 dan keyin har bir n da bajarilishi shart. Starter shu nuqtada xato qiladi.

```ts run
function smallestN0(
  f: (n: number) => number,
  g: (n: number) => number,
  c: number,
  limit: number,
): number {
  // Hozir tengsizlik birinchi marta bajarilgan n ni qaytaradi
  for (let n = 1; n <= limit; n++) {
    if (f(n) <= c * g(n)) return n;
  }
  return -1;
}

console.log(smallestN0((n) => 3 * n * n + 10 * n, (n) => n * n, 4, 1000));
```

```ts test
check("3n^2 + 10n, g = n^2, c = 4: n0 = 10", () => smallestN0((n) => 3 * n * n + 10 * n, (n) => n * n, 4, 1000) === 10);
check("c juda kichik: tengsizlik hech qachon bajarilmaydi", () => smallestN0((n) => 3 * n * n + 10 * n, (n) => n * n, 3, 1000) === -1);
check("5n + 20, g = n, c = 6: n0 = 20", () => smallestN0((n) => 5 * n + 20, (n) => n, 6, 500) === 20);
check("n = 1 dan boshlab bajariladi", () => smallestN0((n) => n, (n) => n * n, 1, 100) === 1);
check("avval bajarilib keyin buziladi: n^2 <= 100n faqat n <= 100 da", () => smallestN0((n) => n * n, (n) => n, 100, 1000) === -1);
check("avval bajarilib, buzilib, keyin doim bajariladi", () => {
  const f = (n: number) => (n < 5 ? 0 : n < 20 ? 1000 : n);
  return smallestN0(f, (n) => n, 1, 500) === 20;
});
check("limit = 100000 da tez ishlaydi", () => {
  const start = Date.now();
  const result = smallestN0((n) => 3 * n * n + 10 * n, (n) => n * n, 4, 100000);
  return result === 10 && Date.now() - start < 1000;
});
```

Yechim oxiridan boshlab yuradi. `n = limit` da tengsizlik rost bo'lsa, `n0 = limit`, keyin `n = limit - 1` ni tekshiramiz va hokazo. Birinchi buzilishda to'xtaymiz: undan oldin yozilgan `n0` izlanayotgan qiymat. Agar `n = limit` da ham buzilgan bo'lsa, `-1` qaytadi. Test `n^2 <= 100n` holati bilan oddiy "birinchi rost n" yondashuvini yiqitadi. Shuni ham bilib qo'ying: bu raqamli tekshiruv `limit` gacha, cheksiz n uchun esa isbot kerak.

## Qachon qo'llamaslik kerak

Asimptotik tahlil kuchli, lekin cheklangan asbob.

- **Kichik n va konstantalar.** O(n log n) algoritm O(n^2) dan sekin bo'lishi mumkin, agar n kichik va konstantasi katta bo'lsa. Yuqoridagi A va B misoli buning isboti: n < 100 da "kvadratik" yutdi. Shuning uchun real kutubxonalar kichik massivlarda oddiy algoritmga o'tadi: V8'ning eski quick sort implementatsiyasi 10 dan qisqa massivlarda insertion sort ishlatgan (22- va 25-darslar).
- **Eng yomon holat nodir bo'lsa.** Ba'zi algoritmlar eng yomon holatda sekin, lekin amalda deyarli hech qachon unga tushmaydi. Quick sort tahlilida (24-dars) shuni ko'ramiz. Eng yomon holatni bilish kerak, lekin faqat shunga qarab qaror qilmang.
- **Xotira va cache.** Bir xil O(n) bo'lgan ikki sikl cache sabab bir necha baravar farq qilishi mumkin (6-dars). Notatsiya bu farqni yashiradi.
- **Katta n asimptotik chegara haqida bilmaydi.** n^100 = O(2^n) rost, lekin 2^n > n^100 tengsizlik faqat n = 997 dan boshlanadi (BigInt bilan tekshirilgan). Chegaralangan n da asimptotikaga ko'r-ko'rona ishonmang.
- **Bitta funksiyaga ortiqcha ishonch.** Real tizimda sekinlik ko'pincha tarmoq, disk yoki ma'lumotlar bazasidan keladi. Murakkablik tahlili o'lchovning o'rnini bosmaydi, uni to'ldiradi.

## Intervyuda

Deyarli har bir algoritm masalasida "vaqt va xotira murakkabligi qancha?" degan savol bo'ladi. Tech Interview Handbook tavsiyasi: murakkablikni ayting va nega shunday ekanini tushuntiring (masalan, "ichma-ich sikl, shuning uchun O(n^2); qo'shimcha massiv, shuning uchun xotira O(n)"), ishni tugatgach yana bir bor tekshiring.

Tanib olish belgilari va tez-tez uchraydigan xatolar:

- **O va Theta'ni aralashtirish.** Intervyuer odatda "O(n)" deganda qat'iy chegarani kutadi. Siz "yuqori chegara" va "aniq chegara" farqini bilishingizni ko'rsatish uchun kerak bo'lganda aniqlashtiring.
- **Holatni aytmaslik.** "Quick sort O(n log n)" deb emas, "o'rtacha O(n log n), eng yomon holat O(n^2)" deb ayting.
- **O'zgaruvchini nomlamaslik.** Ikki kirish bo'lsa (masalan, n ta so'rov va m ta qoida), javob O(n * m) bo'ladi, faqat "O(n)" emas. O'zgaruvchilarni aniq nomlang.
- **Konstanta va kichik hadlarni qoldirish.** O(2n + 5) deb emas, O(n) deb ayting: ta'rifga ko'ra bir xil.
- **Klassik misol.** Maksimal qism massiv yig'indisi masalasi ("Maximum Subarray" nomi bilan mashhur) o'sish sinflarini ko'rsatishga qulay: sodda yechim kubik, yaxshilangani kvadratik, eng yaxshisi chiziqli.

## Xulosa

- Asimptotik notatsiya funksiya o'sishini konstantalar va kichik hadlardan mustaqil tasvirlaydi: 3n^2 + 10n va n^2 bir xil tartibda o'sadi.
- Big-O yuqori chegara (f <= c g, n >= n0), Big-Omega quyi chegara (f >= c g), Big-Theta ikkalasi (c1 g <= f <= c2 g). Isbot: tengsizlikni yechib c va n0 ni topish.
- O eng yomon holat degani emas: holat (best, worst, average) va chegara (O, Omega, Theta) ikki mustaqil tanlov. O simmetrik emas, Theta simmetrik.
- Asosiy sinflar: 1, log n, n, n log n, n^2, n^3, 2^n, n!. Ko'phadning tartibi eng katta daraja, yig'indida kattasi qoladi, logarifm asosi ahamiyatsiz.
- Asimptotika katta n haqida gapiradi: kichik n, konstantalar, cache va real o'lchov uni cheklaydi (n^100 = O(2^n), lekin 2^n ustun bo'lishi n = 997 dan).
- Intervyuda murakkablikni aniq o'zgaruvchilar bilan, holatni nomlab va sababi bilan ayting.
