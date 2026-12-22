---
n: 85
slug: tasodifiy-algoritmlar
title: "Tasodifiy algoritmlar: Fisher-Yates va reservoir sampling"
summary: "Massivni tekis aralashtirish (Fisher-Yates) va uning isboti (n! ta tanlov = n! ta permutatsiya), sodda aralashtirishlarning noto'g'riligi (swap bilan n^n holat, tasodifiy komparator), oqimdan k ta elementni bir o'tishda va O(k) xotirada tanlash (reservoir sampling, har element k/n ehtimol bilan). Hamma tajribalar o'z seed'li generatori (mulberry32) bilan, ehtimollar to'liq sanab chiqish bilan tekshiriladi."
duration: 55
sources:
  - id: vitter
    note: "Reservoir sampling: oqimdan tasodifiy tanlash (random sampling with a reservoir) maqolasi va uning tezroq (elementlarni o'tkazib yuboruvchi) variantlari"
  - id: sedgewick
    note: "Algorithms (4th ed.) kutubxonasi: StdRandom.shuffle (Knuth shuffle), uning chiziqli vaqti va tekis permutatsiya kafolati"
  - id: clrs
    note: "Probabilistic Analysis and Randomized Algorithms bobi: tasodifiy permutatsiya hosil qilish, indikator tasodifiy miqdorlar, to'g'rilik isboti"
quiz:
  - q: "for (i = 0; i < n; i++) swap(a[i], a[randInt(0, n - 1)]) usuli n = 3 uchun nega tekis aralashtirish bermaydi?"
    options:
      - "Chunki ketma-ket swap'lar oldingilarini bekor qilib, massivni asliga qaytaradi"
      - "Chunki 3^3 = 27 teng ehtimolli tanlov 6 ta permutatsiyaga teng bo'linmaydi"
      - "Chunki birinchi element i = 0 qadamidan keyin boshqa hech qachon qo'zg'almaydi"
      - "Chunki randInt(0, n - 1) chegaralari sabab 0-indeks hech qachon tanlanmaydi"
    answer: 1
    explain: "Har qadamda n ta teng ehtimolli j, jami n^n ta tanlov ketma-ketligi, ularning har biri aynan bitta permutatsiya beradi. n^n ni n! ga bo'lganda butun son chiqmasa, tekislik mumkin emas. n = 3: 27 va 6. Fisher-Yates'da tanlovlar soni n * (n - 1) * ... * 2 = n!, har permutatsiya aynan bitta ketma-ketlikdan chiqadi. Birinchi element ham qo'zg'ala oladi, randInt 0 ni qaytaradi."
  - q: "Fisher-Yates sikli for (i = n - 1; i >= 1; i--) da j = floor(rand() * i) (j oralig'i [0, i - 1]) yozilsa nima bo'ladi?"
    options:
      - "Hech narsa o'zgarmaydi: [0, i - 1] va [0, i] bir xil tekis taqsimot beradi"
      - "Dastur i = 1 qadamida xato beradi, chunki tasodifiy oraliq bo'sh qoladi"
      - "Faqat 0-element o'z joyida qoladi, qolganlari tekis aralashtirilib chiqadi"
      - "Hech bir element joyida qolmaydi: faqat bitta siklli permutatsiyalar chiqadi"
    answer: 3
    explain: "i-pozitsiyaga [0, i - 1] dagi element tushadi, ya'ni i-pozitsiya hech qachon o'z qiymatini saqlamaydi. Hosil bo'lgan permutatsiyalar bitta uzun siklga ega (bunday algoritm Sattolo algoritmi deyiladi) va n! ta permutatsiyadan faqat (n - 1)! tasi chiqadi: masalan n = 3 da 6 emas, 2 ta permutatsiya. To'g'ri chegara j = floor(rand() * (i + 1)), ya'ni [0, i]: element o'z joyida qolishi ham mumkin."
  - q: "5 elementli oqimda (k = 1) reservoir sampling'da 3-elementning (1 dan hisoblasak) yakuniy javob bo'lish ehtimoli?"
    options:
      - "1/5: 1/3 bilan kiradi va keyin siqib chiqarilmaydi"
      - "1/3: u faqat o'z qadamidagi kirish ehtimoliga teng"
      - "3/5: 4- va 5-qadamlarda saqlanib qolish ehtimoli"
      - "1/15: 1/3 kirish ehtimoli 1/5 ga yana ko'paytiriladi"
    answer: 0
    explain: "i-qadamda element 1/i ehtimol bilan javobga kiradi. 3-element: 1/3. 4-qadamda u almashtirilmaydi: 1 - 1/4 = 3/4, 5-qadamda 1 - 1/5 = 4/5. Ko'paytma 1/3 * 3/4 * 4/5 = 1/5. Hamma elementlar uchun natija 1/n: teleskopik ko'paytma. 1/3 faqat 3-qadamdan keyingi vaqtinchalik ehtimol. 3/5 shu element 'saqlanib qolish' ehtimoli, kirish ehtimolini hisobga olmagan."
  - q: "arr.sort(() => Math.random() - 0.5) nega tekis aralashtirish uchun yaramaydi?"
    options:
      - "Sort O(n log n) bo'lgani uchun juda sekin, natija esa baribir to'liq tekis chiqadi"
      - "Math.random() - 0.5 hech qachon 0 bermaydi, shuning uchun elementlar joyida qolmaydi"
      - "Komparator nomuvofiq: tartib ishonchsiz va saralash algoritmiga bog'liq bo'lib qoladi"
      - "sort massivning nusxasini saralaydi, shuning uchun asl massiv aralashmasdan qoladi"
    answer: 2
    explain: "Saralash algoritmlari taqqoslash natijasi izchil (tranzitiv, antisimmetrik) deb faraz qiladi. Tasodifiy komparatorda shu faraz buziladi: har bir algoritm (insertion, merge, TimSort) turlicha taqsimot beradi va natija tekis emas. MDN izchil komparator xossalarini (pure, stable, reflexive, anti-symmetric, transitive) sanaydi. To'g'ri yo'l: Fisher-Yates (O(n)) yoki har elementga tasodifiy kalit berib shu kalit bo'yicha saralash (O(n log n))."
  - q: "Nega testlarda Math.random() o'rniga mulberry32 kabi seed'li generator ishlatiladi?"
    options:
      - "Chunki seed'li generator Math.random'dan tezroq bo'lib, testlar vaqtini qisqartiradi"
      - "Chunki Math.random tasodifiy emas: u har ishga tushirishda bir xil ketma-ketlik beradi"
      - "Chunki bir xil seed bir xil ketma-ketlik beradi va xatoni qayta chiqarish mumkin"
      - "Chunki seed'li generator kriptografik xavfsiz va natijani oldindan aytib bo'lmaydi"
    answer: 2
    explain: "ECMA-262 Math.random uchun aniq algoritm belgilamaydi (implementatsiyaga bog'liq) va seed berish imkonini bermaydi. V8'da u xorshift128+ asosida: yaxshi statistik sifatli, lekin kriptografik xavfsiz emas. Testda xato topilsa, uni takrorlash va avtomatik tekshirish kerak: shuning uchun seed'li generator. mulberry32 ham kriptografik xavfsiz emas: parol yoki token uchun crypto.getRandomValues kerak. Tezlik sababi emas."
  - q: "k = 2 va n = 5 uchun rezervuar algoritmi randInt ni 2 + 3 qadamda m = 3, 4, 5 bilan chaqiradi. Teng ehtimolli tanlovlar nechta va har element necha holatda javobda bo'ladi?"
    options:
      - "3 * 4 * 5 = 60 ta; har biri 24 holatda"
      - "3 + 4 + 5 = 12 ta; har biri 2 holatda"
      - "3 * 4 * 5 = 60 ta; har element 12 holatda"
      - "C(5, 2) = 10 ta; har element 4 holatda"
    answer: 0
    explain: "i = 2, 3, 4 (0 dan hisoblasak) qadamlarda randInt(i + 1) chaqiriladi: m = 3, 4, 5, jami 3 * 4 * 5 = 60 teng ehtimolli ketma-ketlik. Tekis tanlovda har element javobda k/n = 2/5 ehtimol bilan bo'lishi kerak: 60 * 2/5 = 24 holat. Mashq testi shu sanashni to'liq bajaradi. 10 = C(5, 2) javob to'plamlari soni, lekin tasodif ketma-ketliklari soni emas."
task:
  title: "Reservoir sampling: oqimdan k ta element"
  prompt: |
    `reservoirSample(stream, k, randInt)` funksiyasini yozing: `stream` (Iterable) elementlaridan tekis tasodifiy `k` tasini qaytarsin. Oqim uzunligi oldindan noma'lum, stream'ni faqat bir marta aylanib chiqing va faqat O(k) qo'shimcha xotira ishlating (oqimni massivga to'plamang).

    `randInt(m)` - berilgan tasodif manbai: `[0, m)` oralig'idagi tekis butun sonni qaytaradi (m >= 1).

    Agar oqimda k tadan kam element bo'lsa, hamma elementlarni (kelgan tartibda) qaytaring. `k = 0` da bo'sh massiv.

    Cheklovlar: 0 <= k <= 10^5, oqim uzunligi 10^7 gacha.

    Misollar:
    - `reservoirSample([10, 20, 30], 5, randInt)` -> `[10, 20, 30]`
    - `reservoirSample([10, 20, 30], 0, randInt)` -> `[]`
    - `reservoirSample(oqim, 2, randInt)` -> har bir elementning chiqish ehtimoli 2 / n
  lang: ts
  starter: |
    function reservoirSample<T>(stream: Iterable<T>, k: number, randInt: (m: number) => number): T[] {
      // Hozir: faqat birinchi k element (tekis emas)
      const result: T[] = [];
      for (const item of stream) {
        if (result.length < k) result.push(item);
      }
      return result;
    }

    console.log(JSON.stringify(reservoirSample([10, 20, 30], 5, (m) => 0)));
  solution: |
    function reservoirSample<T>(stream: Iterable<T>, k: number, randInt: (m: number) => number): T[] {
      const reservoir: T[] = [];
      let seen = 0;
      for (const item of stream) {
        if (seen < k) {
          reservoir.push(item);
        } else {
          const j = randInt(seen + 1);
          if (j < k) reservoir[j] = item;
        }
        seen++;
      }
      return reservoir;
    }

    console.log(JSON.stringify(reservoirSample([10, 20, 30], 5, (m) => 0)));
  solutionNotes: |
    - G'oya: birinchi k elementni rezervuarga olamiz. Keyingi i-elementda (0 dan hisoblaganda) `j = randInt(i + 1)`: agar j < k bo'lsa rezervuarning j-o'rniga yangi elementni yozamiz, aks holda tashlaymiz.
    - To'g'rilik: i-element (i >= k) k / (i + 1) ehtimol bilan kiradi, undan keyingi t-qadamda (t > i) almashtirilmaslik ehtimoli t / (t + 1). Ko'paytma k / (i + 1) * (i + 1) / n = k / n. Birinchi k element uchun ham k / n.
    - Murakkablik: vaqt O(n) (oqim bir marta), xotira O(k). n oldindan kerak emas.
    - Nozik joylar: `randInt(seen + 1)` aynan seen + 1 ta qiymatdan tanlaydi (seen - ko'rilgan elementlar soni, 0 dan); k = 0 da rezervuar bo'sh qoladi; k dan kam element bo'lsa hammasi qaytadi. Starter faqat birinchi k elementni oladi va tekis emas.
  checklist:
    - "Birinchi k element rezervuarga to'g'ridan-to'g'ri tushadi"
    - "Keyingi elementlar uchun randInt(ko'rilganlar soni + 1) chaqiriladi va j < k bo'lsa almashtiriladi"
    - "Oqim bir marta aylanib chiqiladi, xotira O(k)"
    - "Elementlar k dan kam bo'lsa hammasi qaytadi, k = 0 da bo'sh massiv"
    - "Barcha elementlarning chiqish ehtimoli k / n (sanab chiqish testidan o'tadi)"
---

## Muammo

Musiqa pleyerida 50 ta qo'shiq bor va "tasodifiy tartib" tugmasi bosiladi. Ishchi "shuffle" kodi qo'shiqlar tartibini tasodifiy qilishi kerak, va har bir tartib teng imkoniyatga ega bo'lishi kerak. Sodda g'oyalar ko'p: "massivni tasodifiy komparator bilan saralash", "har pozitsiyani tasodifiy pozitsiya bilan almashtirish". Ikkalasi ham tekis natija bermaydi, buni quyida ko'ramiz.

Ikkinchi vaziyat: log server soatiga 10^8 satr yozadi. Monitoring uchun shulardan 1000 ta tasodifiy satr kerak, har bir satrning tanlanish ehtimoli bir xil bo'lishi shart. Oqim uzunligi oldindan noma'lum (jarayon davom etyapti) va hammasini xotiraga olish mumkin emas. Sodda yechim: hamma satrlarni massivga yig'ib, aralashtirib, boshidan 1000 tasini olish: O(n) xotira, n = 10^8 satr gigabaytlar.

Ikkala masala "tasodifiy" so'zini aniqlashtirishni talab qiladi: tekis taqsimot, ya'ni har natija teng ehtimol bilan. Bu darsda Fisher-Yates (aralashtirish) va reservoir sampling (oqimdan tanlash) algoritmlarini ko'ramiz va ularning tekisligini sanab chiqish bilan isbotlaymiz.

## Asosiy g'oya

### Sodda aralashtirish nega xato

Birinchi sodda g'oya: har i uchun a[i] ni tasodifiy j in [0, n - 1] bilan almashtirish. Tanlovlar ketma-ketligi soni n^n, har biri bitta permutatsiya beradi. Tekis bo'lishi uchun n^n permutatsiyalar soni n! ga bo'linishi kerak, lekin n = 3 da 27 / 6 butun emas. Demak ba'zi permutatsiyalar kamida bitta ko'proq tanlov ketma-ketligidan chiqadi: tekis emas.

Fisher-Yates (Knuth shuffle) boshqacha: oxirgi pozitsiyadan boshlab, i-pozitsiya uchun faqat [0, i] orasidan tanlaymiz, ya'ni hali "qaror qilinmagan" qismdan:

```ts
for (let i = a.length - 1; i >= 1; i--) {
  const j = randInt(i + 1); // [0, i]
  [a[i], a[j]] = [a[j], a[i]];
}
```

Tanlovlar soni: i = n - 1 da n ta, i = n - 2 da n - 1 ta, ..., i = 1 da 2 ta. Jami n * (n - 1) * ... * 2 = n!. Eng muhimi: har bir tanlov ketma-ketligi boshqa permutatsiya beradi (i-pozitsiyaga qaysi element tushganini ketma-ketlikdan qaytarib tiklash mumkin), shuning uchun n! ketma-ketlik va n! permutatsiya o'rtasida o'zaro bir qiymatli moslik bor. Har ketma-ketlik ehtimoli 1 / n!, demak har permutatsiya ehtimoli ham 1 / n!. Tekis.

Qo'lda: [A, B, C, D], tasodif tanlovlari j = 1, 2, 0 bo'lsin.

| i | j | Almashtirish | Massiv |
| --- | --- | --- | --- |
| 3 | 1 | a[3] <-> a[1] | A D C B |
| 2 | 2 | a[2] <-> a[2] (o'zi bilan) | A D C B |
| 1 | 0 | a[1] <-> a[0] | D A C B |

Natija [D, A, C, B]. i = 3 da 4 ta, i = 2 da 3 ta, i = 1 da 2 ta tanlov: 4 * 3 * 2 = 24 = 4!. j = i bo'lishi (element o'z joyida qoladi) ham ruxsat etilgan: aks holda tekislik buziladi.

Quyidagi kod tekislikni isbotsiz, to'g'ridan-to'g'ri sanab ko'rsatadi: n = 3 uchun barcha tanlov ketma-ketliklarini yuramiz va har permutatsiya necha marta hosil bo'lishini sanaymiz. Tasodif kerak emas.

```ts run
function countOutcomes(n: number, fisherYates: boolean): Map<string, number> {
  const counts = new Map<string, number>();
  const tape: number[] = [];
  const visit = (position: number): void => {
    // position - qaysi qadamdamiz
    const step = fisherYates ? n - 1 - position : position;
    if (position === n - (fisherYates ? 1 : 0)) {
      const a: number[] = Array.from({ length: n }, (_, index) => index);
      for (let s = 0; s < tape.length; s++) {
        const i = fisherYates ? n - 1 - s : s;
        const j = tape[s];
        [a[i], a[j]] = [a[j], a[i]];
      }
      const key = a.join("");
      counts.set(key, (counts.get(key) ?? 0) + 1);
      return;
    }
    const range = fisherYates ? step + 1 : n;
    for (let j = 0; j < range; j++) {
      tape.push(j);
      visit(position + 1);
      tape.pop();
    }
  };
  visit(0);
  return counts;
}

function show(label: string, counts: Map<string, number>): void {
  const keys = [...counts.keys()].sort();
  console.log(label + ": " + keys.map((key) => key + "=" + counts.get(key)).join(" "));
}

show("sodda swap n=3", countOutcomes(3, false));
show("Fisher-Yates n=3", countOutcomes(3, true));
for (const n of [4, 5]) {
  const counts = countOutcomes(n, false);
  const values = [...counts.values()];
  console.log(
    "sodda swap n=" + n + ": " + Math.pow(n, n) + " ketma-ketlik, " + counts.size + " permutatsiya, har biri " + Math.min(...values) + " dan " + Math.max(...values) + " martagacha",
  );
}
```

```text
sodda swap n=3: 012=4 021=5 102=5 120=5 201=4 210=4
Fisher-Yates n=3: 012=1 021=1 102=1 120=1 201=1 210=1
sodda swap n=4: 256 ketma-ketlik, 24 permutatsiya, har biri 8 dan 15 martagacha
sodda swap n=5: 3125 ketma-ketlik, 120 permutatsiya, har biri 16 dan 47 martagacha
```

n = 3 da sodda usul 27 ketma-ketlikni 6 permutatsiyaga notekis taqsimlaydi: ba'zilari 4 marta, ba'zilari 5 marta chiqadi. Fisher-Yates har permutatsiyani aynan bir marta beradi (6 ta ketma-ketlik, 6 ta permutatsiya). n = 4 va 5 da ham sodda usulda sonlar farq qiladi (n^n / n! butun emas).

### Tasodifiy komparator bilan saralash

`arr.sort(() => Math.random() - 0.5)` ham keng tarqalgan xato. MDN saralash komparatori izchil bo'lishi kerakligini yozadi: toza (pure), barqaror, refleksiv, antisimmetrik, tranzitiv. Tasodifiy komparator har chaqiruvda har xil javob beradi va shartlarni buzadi. Natija saralash algoritmiga bog'liq (V8'da TimSort, boshqa dvigatelda boshqa), hech qaysisi tekislikni kafolatlamaydi. To'g'ri variant: har elementga tasodifiy kalit berib shu kalit bo'yicha saralash (decorate-sort-undecorate, 31-dars) O(n log n) vaqtda tekis natija beradi, lekin Fisher-Yates O(n) va o'rniga joyida ishlaydi.

### Tasodif manbai va tekis butun son

Aralashtirish `randInt(m)` ga tayanadi: [0, m) oralig'ida tekis butun son. Odatda `Math.floor(rand() * m)` yoziladi, bu yerda rand() [0, 1) dagi son. Ikki nozik joy:

1. Math.random() ECMA-262'da [0, 1) oralig'idagi son qaytaradi, taqsimoti shu oraliqda yaqin tekis deb ta'riflanadi, algoritm esa implementatsiyaga bog'liq; seed berish yo'q. V8'da u xorshift128+ algoritmiga asoslangan va kriptografik jihatdan xavfsiz emas (V8 blogi). Parol, token, tasodifiy kalitlar uchun `crypto.getRandomValues` ishlatiladi.
2. rand() 2^32 ta qiymat bersa va m 2^32 ga bo'linmasa, `floor(rand() * m)` natijalari mutlaqo teng ehtimolli emas: farq 2^(-32) tartibida. Amalda sezilmaydi, lekin qat'iy tekislik talab qilinsa rad etish usuli (rejection sampling) ishlatiladi.

Darslarda va testlarda takrorlanuvchi natija kerak, shuning uchun o'z seed'li generatorimiz: mulberry32. U 32 bitli holatni siljitib, aralashtiradi va [0, 1) dagi son beradi. Bir xil seed har doim bir xil ketma-ketlikni beradi.

### Reservoir sampling

Endi oqimdan k ta element. Brute force: hamma elementni massivga yig'ish va Fisher-Yates'ning birinchi k qadamini bajarish (O(n) xotira). Kuzatish: birinchi i ta element ko'rilganda rezervuar shu i ta element ichidan tekis tanlangan k ta (yoki i < k bo'lsa hammasi) bo'lsin. Yangi (i + 1)-elementni ko'rsak, uni ehtimol k / (i + 1) bilan rezervuarga kiritamiz va rezervuardagi tasodifiy bittasini chiqaramiz.

Algoritm (0 dan hisoblasak):

1. Birinchi k elementni rezervuarga olamiz.
2. i = k, k + 1, ... uchun: `j = randInt(i + 1)`. Agar j < k bo'lsa `reservoir[j] = element`, aks holda element tashlanadi.

j [0, i] orasida tekis, shuning uchun j < k ehtimoli k / (i + 1), va kiritilganda aynan j-o'rin (k ta teng imkoniyatdan biri) almashtiriladi.

Isbot: i-element (i >= k) yakunda rezervuarda qolishi uchun (a) i-qadamda kirishi: k / (i + 1); (b) har keyingi t-qadamda (t = i + 1, ..., n - 1) almashtirilmasligi. t-qadamda almashtirilish ehtimoli: (k / (t + 1)) * (1 / k) = 1 / (t + 1), demak almashtirilmaslik t / (t + 1). Ko'paytma:

k / (i + 1) * (i + 1)/(i + 2) * (i + 2)/(i + 3) * ... * (n - 1)/n = k / n.

Teleskopik: oraliq hadlar qisqaradi. Birinchi k element uchun ham: ular rezervuarda boshida, keyin t = k, ..., n - 1 qadamlarda almashtirilmaslik: k/(k + 1) * ... * (n - 1)/n = k / n. Demak har element k / n ehtimol bilan javobda: tekis. Vitter maqolasi shu usulni va uning elementlarni o'tkazib yuboradigan tezlashtirilgan variantlarini tahlil qiladi.

Yuqorida har element uchun ehtimol k / n ekanini isbotladik; quyida buni kichik n uchun to'liq sanab chiqish bilan tekshiramiz (mashq testi ham shu xossani tekshiradi).

### Qo'lda va kodda

n = 5, k = 2, elementlar 0..4. 0 va 1 rezervuarga to'g'ridan-to'g'ri tushadi. i = 2: randInt(3), i = 3: randInt(4), i = 4: randInt(5). Tanlovlar soni 3 * 4 * 5 = 60. Har element necha holatda javobda bo'lishi kerak: 60 * 2 / 5 = 24. Kod barcha 60 ta ketma-ketlikni bajarib sanaydi (odometer usuli: tasodif o'rniga tanlovlarni ketma-ket sanab chiqamiz), keyin seed'li generator bilan 10^6 elementli oqimdan 5 ta tanlaydi.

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

function shuffle<T>(items: T[], rand: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i >= 1; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function reservoir<T>(stream: Iterable<T>, k: number, randInt: (m: number) => number): T[] {
  const sample: T[] = [];
  let seen = 0;
  for (const item of stream) {
    if (seen < k) sample.push(item);
    else {
      const j = randInt(seen + 1);
      if (j < k) sample[j] = item;
    }
    seen++;
  }
  return sample;
}

// Barcha tanlov ketma-ketliklarini sanab chiqish (odometer)
function enumerate(n: number, k: number): { total: number; counts: number[] } {
  const items = Array.from({ length: n }, (_, index) => index);
  const choices: number[] = [];
  const limits: number[] = [];
  const counts: number[] = new Array(n).fill(0);
  let total = 0;
  for (;;) {
    let calls = 0;
    limits.length = 0;
    const randInt = (m: number): number => {
      limits.push(m);
      if (calls >= choices.length) choices.push(0);
      return choices[calls++];
    };
    for (const x of reservoir(items, k, randInt)) counts[x]++;
    total++;
    choices.length = calls;
    let index = calls - 1;
    while (index >= 0 && choices[index] + 1 >= limits[index]) index--;
    if (index < 0) break;
    choices[index]++;
    choices.length = index + 1;
  }
  return { total, counts };
}

const rand = mulberry32(2025);
console.log("shuffle: " + shuffle([1, 2, 3, 4, 5, 6, 7, 8], rand).join(" "));

const exhaustive = enumerate(5, 2);
console.log("n=5, k=2: " + exhaustive.total + " ketma-ketlik, har element: " + exhaustive.counts.join(" "));
const exhaustive2 = enumerate(6, 3);
console.log("n=6, k=3: " + exhaustive2.total + " ketma-ketlik, har element: " + exhaustive2.counts.join(" "));

function* numbers(count: number): Generator<number> {
  for (let i = 0; i < count; i++) yield i;
}
const sampled = reservoir(numbers(1000000), 5, (m) => Math.floor(rand() * m));
console.log("10^6 elementli oqimdan 5 ta: " + sampled.join(" "));

const hits = [0, 0, 0, 0, 0];
for (let round = 0; round < 50000; round++) {
  for (const x of reservoir([0, 1, 2, 3, 4], 2, (m) => Math.floor(rand() * m))) hits[x]++;
}
console.log("50000 marta tanlashda har element: " + hits.join(" ") + " (kutilgan 20000)");
```

```text
shuffle: 6 7 8 3 1 2 5 4
n=5, k=2: 60 ketma-ketlik, har element: 24 24 24 24 24
n=6, k=3: 120 ketma-ketlik, har element: 60 60 60 60 60 60
10^6 elementli oqimdan 5 ta: 899125 666015 185364 560149 870722
50000 marta tanlashda har element: 20135 20084 20008 19925 19848 (kutilgan 20000)
```

n = 5, k = 2 da 60 ta ketma-ketlikda har element aynan 24 marta javobda bo'ladi, n = 6, k = 3 da 4 * 5 * 6 = 120 ta ketma-ketlikda aynan 60 martadan. Bu isbotning kompyuter bilan tasdig'i. Oxirgi qatordagi 50000 tajribada ham chastotalar 20000 ga yaqin (tasodifiy tebranish bilan).

### Murakkablik

Fisher-Yates: n - 1 almashtirish, vaqt O(n), qo'shimcha xotira O(1) (joyida) yoki nusxa uchun O(n). Reservoir sampling: oqimning har elementi uchun bitta randInt va bitta taqqoslash: vaqt O(n), xotira O(k). k elementni oldindan ma'lum massivdan tanlash kerak bo'lsa Fisher-Yates'ning faqat birinchi k qadamini bajarish O(k) qo'shimcha ish beradi (massivning oxiridan k ta element tekis tanlanadi).

## Chuqurroq: nozik joylar va variantlar

### Fisher-Yates yo'nalishi va chegarasi

Ikki xil to'g'ri yozuv bor: i dan n - 1 dan 1 gacha va j in [0, i], yoki i dan 0 dan n - 2 gacha va j in [i, n - 1]. Ikkalasi ham tekis. Xato variantlar: j in [0, n - 1] (sodda usul, notekis) va j in [0, i - 1] (Sattolo usuli: hech bir element o'z joyida qolmaydi, faqat bitta siklli permutatsiyalar hosil bo'ladi). Birinchi pozitsiya uchun almashtirish (i = 0) kerak emas: qolgan bitta element avtomatik joyida.

### Seed va takrorlanuvchanlik

Testlarda va simulyatsiyada takrorlanuvchi ketma-ketlik kerak: bir xil seed har doim bir xil natija. Seed'siz Math.random bilan yozilgan test ba'zan o'tadi, ba'zan yiqiladi (flaky), xatoni qayta chiqarib bo'lmaydi. mulberry32 qisqa va tez, lekin kriptografik emas.

### Tekshirish: tebranish va isbot

Chastotalar 20000 ga aynan teng bo'lmaydi: tasodifiy tebranish bor (50000 tajribada har element uchun standart og'ish 110 atrofida). Bu tekis taqsimot va tekis bo'lmagan taqsimotni "ko'z bilan" ajratishni qiyinlashtiradi. Shuning uchun isbotli sanab chiqish (kichik n uchun) yoki statistik test (chi-kvadrat) kerak. Bu darsda birinchisini ishlatdik.

### Vaznli va boshqa variantlar

Elementlar vazniga proporsional tanlash kerak bo'lsa (masalan, har satrning "og'irligi" bor) reservoir sampling'ning vaznli variantlari bor, ular bu darsdan tashqarida. k = 1 holatida hamma element uchun rezervuar bitta o'zgaruvchi: `if (randInt(seen + 1) === 0) pick = item`.

### Algoritmning kuchlari

Bir o'tish, O(k) xotira va n ni oldindan bilmaslik: log fayl, tarmoq paketlari, katta ma'lumotlar oqimi uchun mos. Vitter maqolasidagi tezlashtirilgan variantlar har elementga randInt chaqirmasdan, qancha element o'tkazib yuborishni oldindan tasodifiy hisoblaydi va tasodif chaqiruvlarini kamaytiradi: ishlatilgan randInt soni n - k dan sezilarli kamayadi.

## Misol: reservoirSample

Algoritm kichik: rezervuar massivi, ko'rilgan elementlar soni va har yangi elementda bitta randInt chaqiruvi. Mashq shuni yozishni va tekislik testidan o'tkazishni so'raydi.

### Mashq: reservoirSample

Starter faqat birinchi k elementni qaytaradi: bu tekis emas (boshdagi elementlar doim tanlanadi). Uni to'g'rilang.

```ts run
function reservoirSample<T>(stream: Iterable<T>, k: number, randInt: (m: number) => number): T[] {
  // Hozir: faqat birinchi k element (tekis emas)
  const result: T[] = [];
  for (const item of stream) {
    if (result.length < k) result.push(item);
  }
  return result;
}

console.log(JSON.stringify(reservoirSample([10, 20, 30], 5, (m) => 0)));
```

```ts test
function enumerate(n: number, k: number): { total: number; counts: number[] } {
  const items = Array.from({ length: n }, (_, index) => index);
  const choices: number[] = [];
  const limits: number[] = [];
  const counts: number[] = new Array(n).fill(0);
  let total = 0;
  for (;;) {
    let calls = 0;
    limits.length = 0;
    const randInt = (m: number): number => {
      limits.push(m);
      if (calls >= choices.length) choices.push(0);
      return choices[calls++];
    };
    for (const x of reservoirSample(items, k, randInt)) counts[x]++;
    total++;
    choices.length = calls;
    let index = calls - 1;
    while (index >= 0 && choices[index] + 1 >= limits[index]) index--;
    if (index < 0) break;
    choices[index]++;
    choices.length = index + 1;
  }
  return { total, counts };
}
let seed = 99;
const rnd = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};
const randInt = (m: number) => Math.floor(rnd() * m);
check("k dan kam element: hammasi, kelgan tartibda", () => JSON.stringify(reservoirSample([10, 20, 30], 5, randInt)) === "[10,20,30]");
check("k = 0: bo'sh massiv", () => reservoirSample([1, 2, 3], 0, randInt).length === 0);
check("k = n: hamma element", () => JSON.stringify(reservoirSample([1, 2, 3], 3, randInt).sort()) === "[1,2,3]");
check("natija uzunligi k, elementlar takrorlanmaydi", () => {
  const result = reservoirSample(Array.from({ length: 100 }, (_, i) => i), 10, randInt);
  return result.length === 10 && new Set(result).size === 10;
});
check("n = 5, k = 2: har element 2/5 ehtimol (60 tanlovning 24 tasida)", () => {
  const { total, counts } = enumerate(5, 2);
  return total === 60 && counts.every((c) => c * 5 === total * 2);
});
check("n = 6, k = 3: har element 1/2 ehtimol", () => {
  const { total, counts } = enumerate(6, 3);
  return counts.every((c) => c * 6 === total * 3);
});
check("n = 4, k = 1: har element 1/4 ehtimol", () => {
  const { total, counts } = enumerate(4, 1);
  return total === 24 && counts.every((c) => c === 6);
});
check("generator oqimi (10^6 element): bir marta o'tiladi va qiymatlar oraliqda", () => {
  let produced = 0;
  function* stream(): Generator<number> {
    for (let i = 0; i < 1000000; i++) {
      produced++;
      yield i;
    }
  }
  const result = reservoirSample(stream(), 20, randInt);
  return produced === 1000000 && result.length === 20 && result.every((x) => x >= 0 && x < 1000000);
});
```


Tahlil: starter randInt ni umuman chaqirmaydi, shuning uchun sanab chiqishda bitta ketma-ketlik chiqadi va unda faqat birinchi ikki element bor: ikkita element 100 foiz, qolgan uchtasi 0 foiz (kerak: har biri 2/5). Yechimda `randInt(seen + 1)`: seen - hozirgacha ko'rilgan elementlar soni (0 dan boshlanadi), shuning uchun i-element uchun m = i + 1 ta teng imkoniyat. Test barcha tanlov ketma-ketliklarini yurib chiqadi: har element javobda 2/5 ulushda bo'lsa, algoritm tekis.

## Qachon qo'llamaslik kerak

- **Xavfsizlik uchun tasodif kerak bo'lsa.** Karta o'yini, lotereya, token yaratish: Math.random va mulberry32 bashorat qilinadi. `crypto.getRandomValues` va rad etish usuli bilan tekis butun son.
- **Massiv xotirada va k kichik bo'lsa.** n ma'lum va xotiraga sig'sa, Fisher-Yates'ning birinchi k qadami oddiyroq va natija tekis.
- **To'liq tartib kerak emas, faqat oxirgi javob.** Masalan, "faqat birinchi tasodifiy element": `arr[randInt(n)]` yetarli.
- **Vazn bor yoki tanlash takrorlanishi mumkin.** Bu yerda ko'rilgan oddiy reservoir ishlamaydi: vaznli variant yoki alias usuli kerak.
- **Tekshirib bo'lmaydigan tasodifga tayanadigan kod.** Seed va takrorlanuvchanlik talab qilingan testda yoki simulyatsiyada Math.random ishlatilmasin.
- **n juda kichik, k = n.** Aralashtirish va tanlash orasidagi farq yo'qoladi: butun massivni aralashtirish kifoya.

## Intervyuda

Intervyuda ikki savol turi bor. Birinchisi: "massivni aralashtiring" yoki "Shuffle an Array" (tekislikni va O(n) ni isbotlang). Ikkinchisi: "oqimdan tasodifiy element/k ta element" ("Linked List Random Node", "Random Pick Index": uzunlik noma'lum). Tanib olish belgisi: "uzunlik oldindan noma'lum", "bir o'tishda", "xotira cheklangan".

Tayyorlanadigan javoblar: nega sodda swap tekis emas (n^n va n! bo'linmaydi), Fisher-Yates isboti (n! tanlov = n! permutatsiya), reservoir ehtimoli (teleskopik ko'paytma k/n), k = 1 holat (i-elementda 1/i ehtimol bilan almashtirish). Ko'p qilinadigan xatolar: j ni [0, n - 1] dan olish, [0, i - 1] dan olish (Sattolo), chegarani bir marta xato qilish (i ni emas i + 1 ni ishlatish), reservoir'da `randInt(seen)` o'rniga `randInt(seen + 1)` yozish, tasodifiy komparator bilan sort.

## Xulosa

- Tekis aralashtirish: n! permutatsiyaning har biri 1/n! ehtimol bilan. Fisher-Yates i = n - 1 dan 1 gacha j in [0, i] bilan almashtiradi: n! tanlov ketma-ketligi n! permutatsiyaga bir qiymatli mos, vaqt O(n).
- Sodda swap (j in [0, n - 1]) n^n holat beradi va n! ga bo'linmaydi: tekis emas. Tasodifiy komparator bilan sort ham tekis emas (komparator izchil bo'lishi kerak).
- Reservoir sampling: birinchi k ta olinadi, i-elementda j = randInt(i + 1) < k bo'lsa rezervuarning j-o'rni almashtiriladi. Har element k/n ehtimol bilan javobda (teleskopik ko'paytma), vaqt O(n), xotira O(k), n noma'lum.
- Takrorlanuvchi tajriba uchun seed'li generator (mulberry32): Math.random seed qabul qilmaydi. Kriptografik ehtiyoj uchun crypto.getRandomValues.
- Kichik n uchun tanlov ketma-ketliklarini to'liq sanab chiqish tekislikni isbotsiz-tasdiqlaydi: n = 5, k = 2 da 60 ketma-ketlikda har element aynan 24 marta.
