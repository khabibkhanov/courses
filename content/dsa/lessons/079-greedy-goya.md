---
n: 79
slug: greedy-goya
title: "Greedy: g'oya va exchange argument bilan isbot"
summary: "Greedy algoritm har qadamda eng yaxshi ko'ringan tanlovni qiladi va uni qaytarmaydi. Dars vazifalarni tartiblash (kutish vaqti yig'indisini kamaytirish) misolida greedy tanlovni topish, exchange argument bilan isbotlash (yonma-yon almashtirish), vaznli variantda t/w nisbati, tanga masalasi va 0/1 knapsack'dagi qarshi misollar, hamda gipotezani brute force bilan stress-test qilishni o'rgatadi."
duration: 55
sources:
  - id: clrs
    note: "Greedy Algorithms bobi: greedy-choice property va optimal substructure, greedy strategiyaning elementlari; greedy va dinamik dasturlash farqi"
  - id: erickson
    note: "Greedy Algorithms bobi: tartiblash va scheduling masalalari, greedy tanlovni 'yaxshiroq yoki teng' almashtirish orqali isbotlash"
  - id: cph
    note: "Greedy algorithms bobi: tanga masalasi (greedy ba'zi tanga to'plamlarida ishlaydi), 'tasks and deadlines' masalasi va uni almashtirish isboti"
quiz:
  - q: "Vazifalar bitta ishchida ketma-ket bajariladi. a (4 daqiqa) keyin b (1 daqiqa) tartibida turibdi, ikkalasi s vaqtida boshlanadi. Ularni b, a tartibiga almashtirsak, barcha vazifalarning tugash vaqtlari yig'indisi qanday o'zgaradi?"
    options:
      - "3 ga kamayadi: faqat a va b ning tugash vaqti o'zgaradi"
      - "5 ga kamayadi: keyingi barcha vazifalar ham erta boshlanadi"
      - "O'zgarmaydi: ikkalasining ish vaqti 5 daqiqa qoladi"
      - "3 ga ortadi: uzun vazifa a endi 1 daqiqa kechroq tugaydi"
    answer: 0
    explain: "Almashtirishdan oldin: a s + 4 da, b s + 5 da tugaydi, yig'indi 2s + 9. Keyin: b s + 1 da, a s + 5 da tugaydi, yig'indi 2s + 6. Farq 3 = t_a - t_b. Blokning umumiy davomiyligi o'zgarmagani uchun undan keyingi vazifalarning tugash vaqti ham o'zgarmaydi, shuning uchun 5 ga kamayish noto'g'ri. Yig'indi 'umumiy ish vaqti'ga emas, har bir vazifaning tugash momentiga bog'liq."
  - q: "Vaznli variant: (time = 3, weight = 1) va (time = 4, weight = 100) vazifalari bor, maqsad weight * tugash vaqti yig'indisini kamaytirish. To'g'ri tartib va sabab?"
    options:
      - "Avval (3, 1): davomiyligi kichik vazifa birinchi bo'lishi kerak"
      - "Farqi yo'q: ikkala tartibda yig'indi bir xil"
      - "Avval (4, 100): time / weight nisbati kichikroq (0.04 < 3)"
      - "Avval (3, 1): vazni kichik vazifa tezroq tugatilsa kam yo'qotiladi"
    answer: 2
    explain: "(4, 100) birinchi: 100 * 4 + 1 * 7 = 407. (3, 1) birinchi: 1 * 3 + 100 * 7 = 703. Almashtirish formulasiga ko'ra a birinchi bo'lishi uchun t_a / w_a <= t_b / w_b bo'lishi kerak: 4 / 100 = 0.04 va 3 / 1 = 3. Faqat davomiylik bo'yicha tartiblash vaznni e'tiborsiz qoldiradi va aynan shu misolda yomon natija beradi."
  - q: "Tangalar {1, 5, 12}, summa 15. Greedy (har safar eng katta sig'adigan tanga) nechta tanga beradi va optimal nechta?"
    options:
      - "Greedy 3 ta (5 + 5 + 5), optimal ham shu 3 ta"
      - "Greedy 2 ta (12 + 1), optimal esa 3 ta bo'ladi"
      - "Greedy 3 ta (12 + 1 + 1), optimal ham 3 ta"
      - "Greedy 4 ta (12+1+1+1), optimal 3 ta (5+5+5)"
    answer: 3
    explain: "Greedy avval 12 ni oladi, qolgan 3 ni uchta 1 bilan to'ldiradi: 4 ta tanga. Optimal 5 + 5 + 5. Bu tanga to'plamida 'eng kattasini olish' tanlovi exchange argument'dan o'tmaydi: 12 ni olgan yechimni 5 lik tangalar bilan almashtirish mumkin va natija yaxshiroq bo'ladi. Tangalar {1, 5, 10, 25} bo'lsa greedy to'g'ri ishlaydi, shuning uchun to'plamning o'zi muhim."
  - q: "Exchange argument'ning qaysi qadami greedy algoritmning optimal ekanini isbotlaydi?"
    options:
      - "100 ta tasodifiy kirishda greedy javobi brute force javobi bilan bir xil chiqishini ko'rsatish"
      - "Istalgan optimal yechimni narxni yomonlashtirmay greedy'ga aylantirishni ko'rsatish"
      - "Greedy algoritm barcha to'liq variantlarni ko'rishdan tezroq, O(n log n) da ishlashini ko'rsatish"
      - "Har qadamdagi greedy tanlov shu paytdagi eng foydali variant ekanini kichik misolda ko'rsatish"
    answer: 1
    explain: "Isbot barcha optimal yechimlar uchun ishlashi kerak: istalgan optimal yechimni qadam-baqadam greedy yechimga aylantiramiz, har qadamda narx oshmaydi. Tasodifiy testlar va qo'lda tekshirish gipotezani sinaydi, lekin isbotlamaydi (testlar qarshi misolni o'tkazib yuborishi mumkin). Vaqt murakkabligi to'g'rilik haqida hech narsa demaydi."
  - q: "Nega tartiblash komparatorida a.time / a.weight - b.time / b.weight o'rniga a.time * b.weight - b.time * a.weight yoziladi?"
    options:
      - "Ko'paytirish bo'lishdan ancha tez, shuning uchun saralash asimptotik jihatdan tezlashadi"
      - "JavaScript'da bo'lish natijasi butun songa kesilgani uchun yaqin nisbatlar teng chiqadi"
      - "weight = 0 da bo'lish Infinity va NaN berishi mumkin, ko'paytirish esa tartibni saqlaydi"
      - "Ikkala variant har qanday kirishda bir xil ishlaydi, farq faqat kod yozish uslubida"
    answer: 2
    explain: "t_a / w_a <= t_b / w_b tengsizligini ikkala tomonni w_a * w_b ga ko'paytirib t_a * w_b <= t_b * w_a ko'rinishiga keltirish mumkin. Bu butun sonlarda aniq (qiymatlar 2^53 dan kichik bo'lsa) va nolga bo'lishni keltirib chiqarmaydi. Bo'lishda w = 0 bo'lsa Infinity - Infinity = NaN chiqib, komparator nomuvofiq bo'lib qoladi. Tezlik sababi emas: ikkala variantda ham n log n taqqoslash bor."
  - q: "0/1 knapsack: sig'im 10, buyumlar A (og'irligi 6, qiymati 12), B (5, 9), C (5, 9). Qiymat/og'irlik nisbati bo'yicha greedy A ni oladi. Natija va sabab?"
    options:
      - "A va B olinadi: jami 21, chunki sig'im ikkalasiga yetadi va greedy optimal bo'ladi"
      - "Faqat A: 12, optimal B + C = 18; buyum bo'linmagani uchun isbot buziladi"
      - "A va C olinadi: jami 21, chunki B va C nisbati teng va greedy ikkinchisini tanlaydi"
      - "Greedy B + C = 18 ni topadi, chunki nisbat bo'yicha tartib 0/1 variantda ham optimal"
    answer: 1
    explain: "A dan keyin sig'imda 4 qoladi, B va C ga (5 dan) yetmaydi: jami 12. B + C esa 10 ga to'liq sig'adi va 18 beradi. Bo'laklanadigan (fractional) knapsack'da A ni olib, qolgan 4 birlikka B dan 4/5 qismni olish mumkin va nisbat bo'yicha greedy optimal bo'ladi. 0/1 variantda almashtirish butun buyum bilan qilinadi, shuning uchun 69-darsdagi dinamik dasturlash kerak. A + B og'irligi 11 > 10, sig'maydi."
task:
  title: "Vaznli vazifalar: tugash vaqtlari vaznli yig'indisini kamaytirish"
  prompt: |
    Bitta ishchi n ta vazifani ketma-ket bajaradi, tanaffussiz. i-vazifa `time` daqiqa davom etadi va `weight` muhimlikka ega. Vazifa tugagan vaqt (ishning boshidan hisoblab) `C`. Maqsad: barcha vazifalar uchun `weight * C` yig'indisini eng kichik qilish.

    `minWeightedCompletion(jobs)` funksiyasini yozing. `jobs` - `[time, weight]` juftliklari massivi. Funksiya eng kichik yig'indini qaytarsin (tartibni qaytarish shart emas).

    Cheklovlar: 0 <= n <= 100000, 1 <= time <= 1000, 0 <= weight <= 1000. Natija 2^53 dan kichik.

    Misollar:
    - `minWeightedCompletion([[3, 1], [4, 100]])` -> `407` (avval ikkinchisi: 100 * 4 + 1 * 7)
    - `minWeightedCompletion([[5, 1], [2, 1], [8, 1], [1, 1]])` -> `28`
    - `minWeightedCompletion([])` -> `0`
  lang: ts
  starter: |
    function minWeightedCompletion(jobs: [number, number][]): number {
      // [time, weight]; hozir faqat davomiylik bo'yicha saralaydi
      const order = [...jobs].sort((a, b) => a[0] - b[0]);
      let clock = 0;
      let total = 0;
      for (const [time, weight] of order) {
        clock += time;
        total += weight * clock;
      }
      return total;
    }

    console.log(minWeightedCompletion([[3, 1], [4, 100]]));
  solution: |
    function minWeightedCompletion(jobs: [number, number][]): number {
      // [time, weight]; t / w nisbati bo'yicha, bo'lishsiz taqqoslash
      const order = [...jobs].sort((a, b) => a[0] * b[1] - b[0] * a[1]);
      let clock = 0;
      let total = 0;
      for (const [time, weight] of order) {
        clock += time;
        total += weight * clock;
      }
      return total;
    }

    console.log(minWeightedCompletion([[3, 1], [4, 100]]));
  solutionNotes: |
    - G'oya: yonma-yon a, b vazifalarni almashtirsak, faqat ularning tugash vaqti o'zgaradi. a birinchi bo'lsa narx w_a * t_a + w_b * (t_a + t_b), b birinchi bo'lsa w_b * t_b + w_a * (t_a + t_b). Farq w_a * t_b - w_b * t_a: a birinchi bo'lishi uchun t_a / w_a <= t_b / w_b. Demak vazifalarni t / w nisbati o'sish tartibida saralaymiz.
    - Komparator `a.time * b.weight - b.time * a.weight`: bo'lishsiz, w = 0 da ham to'g'ri (vazni nol vazifalar oxiriga tushadi). Qiymatlar kichik, ko'paytma butun sonlarda aniq.
    - Tugash vaqtini yig'ib boramiz: `clock += time`, `total += weight * clock`.
    - Murakkablik: saralash O(n log n), qolgani O(n). Qo'shimcha xotira O(n) (kirishni buzmaslik uchun nusxa).
    - Nozik joylar: teng nisbatli vazifalar tartibi narxga ta'sir qilmaydi (almashtirish farqi 0). Boshlang'ich kod faqat davomiylik bo'yicha saralaydi va vaznni e'tiborsiz qoldiradi.
  checklist:
    - "Vazifalar t / w nisbati o'sish tartibida bajariladi"
    - "Komparatorda bo'lish ishlatilmaydi (w = 0 xavfsiz)"
    - "Bo'sh ro'yxat uchun 0 qaytadi"
    - "Kirish massivi o'zgartirilmaydi (nusxa saralanadi)"
    - "n = 100000 da n log n vaqtda ishlaydi"
---

## Muammo

Bitta ishchi (worker) jarayon fonda 4 ta vazifani bajaradi: eksport 5 daqiqa, hisobot 2 daqiqa, arxivlash 8 daqiqa, bildirishnoma jo'natish 1 daqiqa. Vazifalar bir vaqtda ishlamaydi, ular ketma-ket bajariladi. Har bir foydalanuvchi o'z vazifasi qachon tugashini kutadi. Agar eksportdan boshlasak, u 5-daqiqada, hisobot 7-daqiqada, arxivlash 15-daqiqada, bildirishnoma 16-daqiqada tugaydi. Tugash vaqtlari yig'indisi 5 + 7 + 15 + 16 = 43. Tartibni o'zgartirsak yig'indi o'zgaradi, ish vaqti esa har doim 16 daqiqa.

Savol: qaysi tartib yig'indini eng kichik qiladi? Sodda yechim (brute force): barcha n! tartibni sinab ko'rish. Quyidagi kod n = 4 uchun shuni qiladi va 10 ta vazifada nechta tartib borligini ham hisoblaydi.

```ts run
function totalCompletion(order: number[]): number {
  let clock = 0;
  let total = 0;
  for (const duration of order) {
    clock += duration;
    total += clock;
  }
  return total;
}

function bruteForce(durations: number[]): { best: number[]; cost: number; tried: number } {
  let best: number[] = [];
  let cost = Infinity;
  let tried = 0;
  const used: boolean[] = durations.map(() => false);
  const order: number[] = [];
  const go = (): void => {
    if (order.length === durations.length) {
      tried++;
      const c = totalCompletion(order);
      if (c < cost) {
        cost = c;
        best = [...order];
      }
      return;
    }
    for (let i = 0; i < durations.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      order.push(durations[i]);
      go();
      order.pop();
      used[i] = false;
    }
  };
  go();
  return { best, cost, tried };
}

const jobs = [5, 2, 8, 1];
const result = bruteForce(jobs);
console.log("tekshirilgan tartiblar: " + result.tried);
console.log("eng yaxshi: " + result.best.join(" ") + " yig'indi=" + result.cost);
const sorted = [...jobs].sort((a, b) => a - b);
console.log("saralangan: " + sorted.join(" ") + " yig'indi=" + totalCompletion(sorted));
console.log("boshlang'ich: " + jobs.join(" ") + " yig'indi=" + totalCompletion(jobs));
let factorial = 1;
for (let i = 2; i <= 10; i++) factorial *= i;
console.log("10 ta vazifada tartiblar soni: " + factorial);
```

```text
tekshirilgan tartiblar: 24
eng yaxshi: 1 2 5 8 yig'indi=28
saralangan: 1 2 5 8 yig'indi=28
boshlang'ich: 5 2 8 1 yig'indi=43
10 ta vazifada tartiblar soni: 3628800
```

4 ta vazifada 24 tartib bor va eng yaxshisi davomiyligi o'sish tartibida: 1, 2, 5, 8. Bu tasodif emas. 10 ta vazifada tartiblar soni 3 628 800, 20 tasida qariyb 2.4 * 10^18, ya'ni brute force yaroqsiz. Bu darsda savolga javob beramiz: nega saralangan tartib optimal, buni qanday isbotlaymiz va bunday g'oya qachon ishlamaydi.

## Asosiy g'oya

### Greedy nima

Greedy (ochko'z) algoritm qarorni bosqichma-bosqich qabul qiladi: har qadamda ayni paytda eng yaxshi ko'ringan tanlovni qiladi va uni keyin qaytarib ko'rmaydi. Odatda bu "tartiblash + bitta o'tish" yoki "heap'dan eng yaxshisini olish" ko'rinishida chiqadi, shuning uchun u tez va qisqa. Lekin "eng yaxshi ko'rinadi" degani "umumiy natija eng yaxshi" degani emas. Greedy g'oya hamisha isbotni talab qiladi: aks holda u shunchaki taxmin (heuristic).

Buni yaqqol ko'rsatadigan misol: tangalar {1, 5, 12}, summa 15. Greedy "eng kattasini ol" qoidasi bilan ishlaydi. Quyidagi kod uni dinamik dasturlash bilan (70-darsda batafsil) topilgan optimal natija bilan solishtiradi.

```ts run
function greedyCoins(coins: number[], target: number): number {
  const sorted = [...coins].sort((a, b) => b - a);
  let left = target;
  let count = 0;
  for (const coin of sorted) {
    count += Math.floor(left / coin);
    left %= coin;
  }
  return left === 0 ? count : -1;
}

function optimalCoins(coins: number[], target: number): number {
  const best: number[] = new Array(target + 1).fill(Infinity);
  best[0] = 0;
  for (let sum = 1; sum <= target; sum++) {
    for (const coin of coins) {
      if (coin <= sum) best[sum] = Math.min(best[sum], best[sum - coin] + 1);
    }
  }
  return best[target];
}

for (const [coins, target] of [
  [[1, 5, 12], 15],
  [[1, 5, 10, 25], 63],
  [[1, 3, 4], 6],
] as [number[], number][]) {
  console.log(
    "tangalar=" + JSON.stringify(coins) + " summa=" + target + " greedy=" + greedyCoins(coins, target) + " optimal=" + optimalCoins(coins, target),
  );
}
```

```text
tangalar=[1,5,12] summa=15 greedy=4 optimal=3
tangalar=[1,5,10,25] summa=63 greedy=6 optimal=6
tangalar=[1,3,4] summa=6 greedy=3 optimal=2
```

{1, 5, 12} da greedy 12 + 1 + 1 + 1 = 4 ta tanga beradi, optimal esa 5 + 5 + 5 = 3 ta. {1, 5, 10, 25} da ikkalasi mos. Demak greedy g'oyaning o'zi to'g'ri yoki noto'g'ri emas: u masalaga bog'liq. Bizga ishlaydimi-yo'qmi degan savolga ishonchli javob beradigan usul kerak.

### Kuzatish: yonma-yon ikki vazifa

Vazifalar tartibi a_1, a_2, ..., a_n. Ichidan yonma-yon turgan ikkitasini olamiz: a (davomiyligi t_a) va undan keyin b (t_b). Blok s vaqtida boshlanadi (s - ulardan oldingi vazifalarning umumiy davomiyligi). Bu bloklardan keyingi vazifalarga qaraymiz: blok jami t_a + t_b davom etadi, ikki tartibda ham bir xil. Demak blokdan keyingi vazifalarning tugash vaqti o'zgarmaydi. O'zgaradigan faqat a va b ning o'z tugash vaqtlari:

- a, keyin b: a s + t_a da, b s + t_a + t_b da tugaydi. Yig'indi 2s + 2t_a + t_b.
- b, keyin a: b s + t_b da, a s + t_a + t_b da tugaydi. Yig'indi 2s + 2t_b + t_a.

Farq (ikkinchi minus birinchi) t_b - t_a. Agar t_a > t_b bo'lsa, ya'ni uzun vazifa qisqasidan oldin turgan bo'lsa, ularni almashtirish yig'indini t_a - t_b ga qat'iy kamaytiradi. Bunday juftlik inversiya deyiladi (inversiyalarni sanash 33-darsda). Optimal tartibda bunday juftlik bo'lishi mumkin emas: bo'lsa, almashtirib yaxshiroq tartib hosil qilgan bo'lardik.

### Exchange argument

Yuqoridagi mulohaza exchange argument (almashtirish isboti) deb ataladigan umumiy usulning bir qismi. Uning qadamlari:

1. Greedy yechim G va ixtiyoriy optimal yechim O olamiz.
2. O ni G dan farq qiladigan joyini topamiz (bizda: yonma-yon inversiya).
3. O ni o'zgartirib (almashtirib) G ga yaqinlashtiramiz va narx yomonlashmasligini ko'rsatamiz.
4. Bu jarayon cheklangan qadamda tugashini ko'rsatamiz: oxirida O to G ga aylanadi, narxi esa hech qachon ortmagan. Demak G ning narxi O nikidan yomon emas, ya'ni G ham optimal.

```mermaid
flowchart LR
  A["Ixtiyoriy optimal yechim O"] --> B["O da inversiya bormi?"]
  B -- "ha" --> C["Yonma-yon almashtirish: narx oshmaydi"]
  C --> D["Inversiyalar soni 1 ga kamaydi"]
  D --> B
  B -- "yo'q" --> E["O saralangan tartibda, ya'ni greedy yechim"]
```

Nega jarayon tugaydi? Har almashtirish inversiyalar sonini aynan 1 ga kamaytiradi (yonma-yon uzun-qisqa juftligi tartibga tushadi, qolgan juftliklar nisbati o'zgarmaydi). Inversiyalar soni n(n-1)/2 dan ko'p emas va manfiy bo'lmaydi, demak ko'pi bilan shuncha qadamda inversiyasiz tartibga yetamiz. Inversiyasiz tartib esa davomiyligi kamaymaydigan tartib, ya'ni saralangan. Teng davomiylikli vazifalar o'rni almashsa ham yig'indi bir xil (farq t_b - t_a = 0), shuning uchun natija G ning narxiga teng. Bu yerda "nega faqat yonma-yon almashtirdik" degan savol tug'ilishi mumkin: ixtiyoriy inversiyasi bor tartibda albatta yonma-yon inversiya ham bor (agar hamma yonma-yon juftliklar tartibda bo'lsa, butun ketma-ketlik tartibda). Shuning uchun faqat yonma-yon holatni tahlil qilish yetadi.

### Qo'lda bajarilishi

Davomiyliklar 5, 2, 8, 1. Boshlang'ich tartibda tugash vaqtlari 5, 7, 15, 16 (yig'indi 43). Inversiyalarni yonma-yon almashtirib boramiz (bubble sort kabi):

| Qadam | Tartib | Tugash vaqtlari | Yig'indi |
| --- | --- | --- | --- |
| 0 | 5 2 8 1 | 5, 7, 15, 16 | 43 |
| 1 | 2 5 8 1 | 2, 7, 15, 16 | 40 |
| 2 | 2 5 1 8 | 2, 7, 8, 16 | 33 |
| 3 | 2 1 5 8 | 2, 3, 8, 16 | 29 |
| 4 | 1 2 5 8 | 1, 3, 8, 16 | 28 |

Har qadamda yig'indi aynan almashtirilgan juftlik davomiyliklari farqiga kamaydi: 43 - 40 = 3 = 5 - 2, 40 - 33 = 7 = 8 - 1, 33 - 29 = 4 = 5 - 1, 29 - 28 = 1 = 2 - 1. Oxirgi tartib birinchi koddagi brute force natijasi (28) bilan mos.

### Murakkablik

Greedy yechim: davomiylik bo'yicha saralash O(n log n), keyin bitta o'tish O(n). Brute force O(n * n!). Isbot orqali n! ta tartibni tekshirish o'rniga bitta tartibni topamiz.

## Chuqurroq: vaznli variant, greedy shartlari va stress-test

### Vaznli variant

Endi har vazifaning vazni (muhimligi) bor: maqsad weight * tugash vaqti yig'indisi. Davomiylik bo'yicha saralash bu yerda ishlamaydi: (time 3, weight 1) va (time 4, weight 100) uchun avval qisqasi bajarilsa 1 * 3 + 100 * 7 = 703, avval og'iri bajarilsa 100 * 4 + 1 * 7 = 407.

Tartibni topish uchun yana yonma-yon almashtirishni hisoblaymiz. a keyin b: w_a * (s + t_a) + w_b * (s + t_a + t_b). b keyin a: w_b * (s + t_b) + w_a * (s + t_a + t_b). Ikkinchisidan birinchisini ayirsak (s va t_a * w_a, t_b * w_b hadlari qisqaradi): w_a * t_b - w_b * t_a. b ni oldinga qo'yish yig'indini shuncha oshiradi. Demak a birinchi tursa yaxshi (yoki teng), qachonki w_a * t_b - w_b * t_a >= 0, ya'ni t_a / w_a <= t_b / w_b. Tartib: t / w nisbati o'sish tartibida. Hamma weight = 1 bo'lsa, bu oldingi qoidaga (davomiylik bo'yicha) aylanadi.

Taqqoslashda bo'lish emas, ko'paytirish ishlatamiz: komparator `a.time * b.weight - b.time * a.weight` qaytaradi. Sabab: bo'lish w = 0 da Infinity beradi va Infinity - Infinity = NaN komparatorni buzadi (31-dars: komparator izchil bo'lishi shart); ko'paytirish esa butun sonlarda aniq, kattalik 2^53 dan oshmasa. Vazni nol vazifa bu komparatorda oxiriga tushadi, bu to'g'ri: uning kechikishi narxga ta'sir qilmaydi. Teng nisbatli vazifalar uchun farq 0, ularning tartibi natijaga ta'sir qilmaydi.

### Greedy qachon ishlaydi: ikki xossa

CLRS greedy to'g'rilikni ikki xossa orqali tushuntiradi. Birinchisi greedy-choice property: global optimal yechim ichida greedy tanlovni o'z ichiga olgani mavjud. Exchange argument aynan shuni ko'rsatadi: ixtiyoriy optimal yechimni almashtirib greedy tanlovni o'z ichiga oladigan qilamiz. Ikkinchisi optimal substructure: greedy tanlovdan keyin qolgan masala xuddi shunday turdagi kichikroq masala va uning optimali butun yechimga qo'shiladi. Dinamik dasturlashda ham optimal substructure kerak, lekin u barcha tanlovlarni sinab ko'radi; greedy faqat bittasini oladi va shuning uchun isbot talab qiladi.

Tanga masalasi {1, 5, 12} bu xossalarning birinchisi buzilishini ko'rsatadi: 15 uchun optimal yechim 5 + 5 + 5 va unda 12 yo'q. Eng katta tanga o'z ichiga olgan optimal yechim mavjud emas, demak "12 ni almashtirib" isbotlab bo'lmaydi.

0/1 knapsack ham shunday. Sig'im 10, buyumlar A (og'irlik 6, qiymat 12), B (5, 9), C (5, 9). Qiymat/og'irlik nisbati bo'yicha greedy A ni oladi, qolgan 4 birlikka B ham, C ham sig'maydi: jami 12. Optimal B + C = 18. Exchange argument buzildi: A ni B ga almashtirib bo'lmaydi, chunki buyumni bo'laklab bo'lmaydi va bo'sh joy qoladi. Buyumlarni bo'lakka bo'lish mumkin bo'lgan variantda (fractional knapsack) nisbat bo'yicha greedy optimal, bu holda almashtirish mumkin. Bu farq masala tuzilmasidan keladi, kod uslubidan emas.

### Boshqa isbot usuli: greedy stays ahead

Ba'zi masalalarda almashtirish o'rniga "greedy har qadamda boshqa har qanday yechimdan orqada qolmaydi" deb isbotlanadi: i-qadamdan keyin greedy yechimning ko'rsatkichi har qanday boshqa yechimnikidan yomon emasligini induksiya bilan ko'rsatamiz (7-darsdagi induksiya). Interval scheduling masalasida shu usul qulay, uni 80-darsda ko'ramiz.

### Gipotezani sinash: stress-test

Isbot topish uchun avval g'oya kerak, g'oya noto'g'ri bo'lsa vaqt behuda ketadi. Shuning uchun 8-darsdagi stress-test bu yerda juda foydali: kichik kirishlarda brute force javobi va greedy javobini ko'p marta solishtirib, noto'g'ri g'oyalarni tez yo'qotamiz. Quyidagi kod uchta nomzod tartibni (davomiylik o'sishi, vazn kamayishi, t / w nisbati) 500 ta tasodifiy kirishda brute force bilan solishtiradi. Tasodifiy sonlar seed'li generatordan keladi (natija har safar bir xil).

```ts run
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Job = { time: number; weight: number };

function cost(order: Job[]): number {
  let clock = 0;
  let total = 0;
  for (const job of order) {
    clock += job.time;
    total += job.weight * clock;
  }
  return total;
}

function bruteMin(jobs: Job[]): number {
  let best = Infinity;
  const used: boolean[] = jobs.map(() => false);
  const order: Job[] = [];
  const go = (): void => {
    if (order.length === jobs.length) {
      best = Math.min(best, cost(order));
      return;
    }
    for (let i = 0; i < jobs.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      order.push(jobs[i]);
      go();
      order.pop();
      used[i] = false;
    }
  };
  go();
  return best;
}

const strategies: Record<string, (a: Job, b: Job) => number> = {
  byTime: (a, b) => a.time - b.time,
  byWeight: (a, b) => b.weight - a.weight,
  byRatio: (a, b) => a.time * b.weight - b.time * a.weight,
};

const rand = mulberry32(2024);
const randInt = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const wrong: Record<string, number> = { byTime: 0, byWeight: 0, byRatio: 0 };

for (let round = 0; round < 500; round++) {
  const n = randInt(2, 6);
  const jobs: Job[] = [];
  for (let i = 0; i < n; i++) jobs.push({ time: randInt(1, 9), weight: randInt(1, 9) });
  const best = bruteMin(jobs);
  for (const name of Object.keys(strategies)) {
    if (cost([...jobs].sort(strategies[name])) !== best) wrong[name]++;
  }
}
console.log("500 ta testda noto'g'ri javoblar: " + JSON.stringify(wrong));
```

```text
500 ta testda noto'g'ri javoblar: {"byTime":334,"byWeight":337,"byRatio":0}
```

Davomiylik bo'yicha ham, vazn bo'yicha ham strategiyalar yuzlab marta brute force'dan yomon chiqdi, t / w nisbati esa bir marta ham adashmadi. Bu muhim ogohlantirish: test "t / w to'g'ri" deb isbotlamaydi, faqat uni isbotlashga arziydigini ko'rsatadi. Isbot yuqoridagi almashtirish hisobi.

## Misol: vaznli vazifalar tartibi

Endi vaznli yechimni yozamiz. Qadamlar: (1) kirishning nusxasini t / w nisbati bo'yicha komparator bilan saralaymiz, (2) tartib bo'yicha tugash vaqtini yig'ib boramiz va `weight * clock` ni qo'shamiz. Kirish massivini o'zgartirmaymiz.

### Mashq: minWeightedCompletion

Starter faqat davomiylik bo'yicha saralaydi va vaznni e'tiborsiz qoldiradi. Uni to'g'rilang.

```ts run
function minWeightedCompletion(jobs: [number, number][]): number {
  // [time, weight]; hozir faqat davomiylik bo'yicha saralaydi
  const order = [...jobs].sort((a, b) => a[0] - b[0]);
  let clock = 0;
  let total = 0;
  for (const [time, weight] of order) {
    clock += time;
    total += weight * clock;
  }
  return total;
}

console.log(minWeightedCompletion([[3, 1], [4, 100]]));
```

```ts test
function permutationsMin(jobs: [number, number][]): number {
  let best = Infinity;
  const used = jobs.map(() => false);
  const order: [number, number][] = [];
  const go = (): void => {
    if (order.length === jobs.length) {
      let clock = 0;
      let total = 0;
      for (const [time, weight] of order) {
        clock += time;
        total += weight * clock;
      }
      best = Math.min(best, total);
      return;
    }
    for (let i = 0; i < jobs.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      order.push(jobs[i]);
      go();
      order.pop();
      used[i] = false;
    }
  };
  go();
  return best;
}
let seed = 12345;
const next = () => {
  seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
  return seed / 4294967296;
};
check("bo'sh ro'yxat: 0", () => minWeightedCompletion([]) === 0);
check("bitta vazifa: weight * time", () => minWeightedCompletion([[7, 3]]) === 21);
check("vazn muhim: [[3,1],[4,100]] -> 407", () => minWeightedCompletion([[3, 1], [4, 100]]) === 407);
check("hamma vazn 1: [5,2,8,1] -> 28", () => minWeightedCompletion([[5, 1], [2, 1], [8, 1], [1, 1]]) === 28);
check("vazni nol vazifa oxirga ketadi", () => minWeightedCompletion([[10, 0], [1, 5], [2, 0], [3, 1]]) === 5 + 1 * 4);
check("kirish massivi o'zgarmaydi", () => {
  const jobs: [number, number][] = [[3, 1], [4, 100]];
  minWeightedCompletion(jobs);
  return JSON.stringify(jobs) === "[[3,1],[4,100]]";
});
check("200 ta tasodifiy kichik kirish brute force bilan mos", () => {
  for (let round = 0; round < 200; round++) {
    const n = 1 + Math.floor(next() * 6);
    const jobs: [number, number][] = [];
    for (let i = 0; i < n; i++) jobs.push([1 + Math.floor(next() * 9), Math.floor(next() * 10)]);
    if (minWeightedCompletion(jobs) !== permutationsMin(jobs)) return false;
  }
  return true;
});
check("n = 100000: nisbat bo'yicha saralash bilan mos", () => {
  const jobs: [number, number][] = [];
  for (let i = 0; i < 100000; i++) jobs.push([1 + Math.floor(next() * 1000), 1 + Math.floor(next() * 1000)]);
  const ref = [...jobs].sort((a, b) => a[0] / a[1] - b[0] / b[1]);
  let clock = 0;
  let want = 0;
  for (const [time, weight] of ref) {
    clock += time;
    want += weight * clock;
  }
  return minWeightedCompletion(jobs) === want;
});
```


Natija: starter 703 qaytaradi (vazn e'tiborsiz), to'g'ri javob 407. Tahlil: komparator ikkala vazifa uchun a birinchi bo'lsa-yu b birinchi bo'lsa narx farqining ishorasini beradi; saralash shu farq bo'yicha tartiblaydi. Bitta tekshiruv: [[10, 0], [1, 5], [2, 0], [3, 1]] da vazni nol vazifalar oxirga tushadi, avval (1, 5) (tugash 1, narx 5), keyin (3, 1) (tugash 4, narx 4).

## Qachon qo'llamaslik kerak

- **Isbot yo'q yoki qarshi misol bor.** Tanga masalasi {1, 5, 12} va 0/1 knapsack ko'rsatdi: "eng katta" yoki "eng yaxshi nisbat" tanlovi hamisha to'g'ri emas. Bunday masalalarda dinamik dasturlash (66-70-darslar) yoki to'liq qidiruv kerak.
- **Tanlovlar bir-biriga bog'liq bo'lsa.** Greedy tanlov qolgan masalani o'zgartiradi va bu o'zgarish optimal substructure'ga zid bo'lsa (masalan, bir tanlov boshqa tanlovlarni "yopib" qo'yadi), qaror qaytarilmasligi xatoga olib keladi. Backtracking (34-dars) qaytarishga imkon beradi.
- **Aniq optimal shart bo'lmasa.** Ba'zi qiyin masalalarda greedy optimalga yaqin (approximation) yechim beradi, lekin kafolatlangan optimal emas. Intervyuda "bu greedy optimal" deb aytsangiz, isbotga tayyor bo'ling.
- **Kirish kichik bo'lsa.** n <= 10 bo'lsa brute force yoki DP aniqroq va xatosiz, greedy isboti esa qo'shimcha xavf.
- **Bir nechta mezon bo'lsa.** "Ham tez, ham arzon" kabi bir nechta maqsadda yagona "eng yaxshi" yo'q: greedy bitta mezonni tanlab, boshqasini buzadi.

## Intervyuda

Greedy masalalari odatda yashirin turadi. Tanib olish belgilari: "eng ko'p", "eng kam", "minimal sonda" so'zlari bilan kelgan optimallashtirish; tartiblash natijani soddalashtirayotgani; har qadamda tanlov "lokal" qilinishi mumkinligi. Foydali tartib: (1) brute force g'oyasini ayting, (2) greedy qoidani taklif qiling, (3) kichik qarshi misol qidiring (3-5 element), (4) exchange argument'ni bir-ikki gapda ayting: "ikki yonma-yon element tartibi almashsa, qolganlarga ta'sir qilmaydi, ularning o'zlari esa yaxshilanadi".

Ko'p qilinadigan xatolar: qarshi misol qidirmasdan greedy'ni qabul qilish; tanga masalasida "har doim eng kattasi" deb yozish; saralashda noto'g'ri komparator (bo'lish, NaN); teng elementlar holatini unutish; isbotni "ishlab turibdi" bilan almashtirish.

Klassik masalalar (nomlari bilan): "Task Scheduler", "Minimum Number of Arrows to Burst Balloons", "Queue Reconstruction by Height", "Assign Cookies", "Lemonade Change", "Partition Labels". Ularning ko'pchiligida tartiblash va yonma-yon almashtirish isboti ishlaydi. Intervallar bilan bog'liq (80-dars) va siqish (81-dars) greedy masalalari keyingi darslarda.

## Xulosa

- Greedy har qadamda lokal eng yaxshi tanlovni qiladi va uni qaytarmaydi; odatda tartiblash va bitta o'tish, shuning uchun O(n log n).
- To'g'rilikni exchange argument bilan isbotlaymiz: ixtiyoriy optimal yechimni narxi oshmaydigan almashtirishlar bilan greedy yechimga aylantiramiz va jarayon tugashini ko'rsatamiz.
- Vazifalar tugash vaqtlari yig'indisi uchun yonma-yon almashtirish t_a - t_b ga farq beradi: qisqa vazifa birinchi. Vaznli variantda tartib t / w nisbati bo'yicha, komparatorda ko'paytirish bilan.
- Greedy hamisha ishlamaydi: tangalar {1, 5, 12} va 0/1 knapsack qarshi misollar. Ikki xossa kerak: greedy-choice property va optimal substructure.
- Stress-test (brute force bilan taqqoslash) noto'g'ri g'oyalarni tez yo'qotadi, lekin isbot o'rnini bosmaydi.
