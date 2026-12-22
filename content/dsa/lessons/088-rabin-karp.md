---
n: 88
slug: rabin-karp
title: "Rabin-Karp va rolling hash"
summary: "Polinomial rolling hash: oynaning xeshini O(1) da yangilash, Rabin-Karp qidiruvi, yolg'on moslik (false positive) va tekshiruv, to'qnashuv ehtimoli, JavaScript'da ko'paytma 2^53 dan oshishi sababli kichik modul va ikki xesh yoki BigInt tanlovi, eng yomon holat va bir xil uzunlikdagi takror substring'larni topish."
duration: 65
sources:
  - id: karp-rabin
    note: "Karp va Rabin maqolasi: naqsh va matn bo'lagini ularning qisqa 'izlari' (xesh) orqali solishtirish g'oyasi; algoritmlar randomizatsiyaga tayanadi"
  - id: clrs
    note: "String-matching bobi, Rabin-Karp bo'limi: oyna xeshini siljitib yangilash (eski belgini ayirish, yangisini qo'shish) va xesh mos kelganda to'g'ri moslikni tekshirish"
  - id: cp-algo
    note: "String hashing va Rabin-Karp maqolalari: polinomial xesh ta'rifi, modul tanlash, ikkita xesh bilan to'qnashuv ehtimolini kamaytirish, mod 2^64 xeshini buzish mumkinligi haqida ogohlantirish"
quiz:
  - q: "Nega har bir oynaning xeshini noldan (m ta belgi bo'yicha) hisoblash qidiruvni tezlashtirmaydi?"
    options:
      - "Chunki kichik oynalarning xeshlari ko'pincha teng chiqib, baribir tekshiruv kerak bo'ladi"
      - "Chunki katta modul bo'yicha hisoblash bitta belgi taqqoslashdan bir necha barobar qimmat"
      - "Chunki har oynaga O(m) ish ketib, jami O(n * m) bo'ladi: foyda O(1) da yangilashdan keladi"
      - "Chunki noldan hisoblangan xesh oynalar orasida taqqoslab bo'lmaydigan qiymat beradi"
    answer: 2
    explain: "Xeshning maqsadi taqqoslashni O(1) ga tushirish, lekin xeshni topishning o'zi O(m) bo'lsa, umumiy narx o'zgarmaydi. Rolling hash eski belgi hissasini ayirib, yangisini qo'shadi: O(1). Shuning uchun n - m + 1 oynaning hammasi O(n) da hisoblanadi."
  - q: "JavaScript'da M = 10^9 + 7, h va BASE ikkalasi ~ 10^9 bo'lsa, (h * BASE) % M nima uchun xato natija beradi?"
    options:
      - "Ko'paytma 2^53 dan oshib yaxlitlanadi va % noto'g'ri qoldiq qaytaradi"
      - "% operatori 2^53 dan katta sonlarda ishlamaydi va RangeError tashlaydi"
      - "Ko'paytma 32 bitga kesiladi, shuning uchun % har doim 0 qaytaradi"
      - "% operatori avval h va BASE ni 32 bitli butun songa aylantiradi"
    answer: 0
    explain: "Number - 64 bitli double: 53 bit mantissa. 2^53 dan katta sonlar orasidagi qadam 2, 4, ... bo'ladi, ya'ni ko'paytma yaxlitlanadi. Darsdagi misolda (M - 1)^2 ning aniq qiymati ...036 bilan tugaydi, Number esa ...000 beradi va qoldiq 1 o'rniga 999999972 chiqadi. 32 bitga kesish faqat Math.imul va bit amallarida bo'ladi, oddiy * da emas."
  - q: "Rabin-Karp'da xesh mos kelganda nega substring'ni belgima-belgi tekshirish kerak?"
    options:
      - "Aks holda oyna siljimaydi va keyingi pozitsiyalar o'tkazib yuboriladi"
      - "Rolling hash qayta hisoblanganda bir xil oynaga har xil qiymat beradi"
      - "Xesh mosligi satr bor joyni aytadi, lekin boshlanish indeksini aytmaydi"
      - "Har xil satrlar bir xil xesh berishi mumkin: yolg'on moslik chiqadi"
    answer: 3
    explain: "Satrlar soni xesh qiymatlari sonidan ko'p, shuning uchun to'qnashuv muqarrar (kaptar uyasi prinsipi). Tekshiruv natijani to'g'ri qiladi (Las Vegas variant): xato faqat vaqtga ta'sir qiladi. Tekshirmaslik algoritmni Monte Carlo qiladi: tez, lekin kichik ehtimol bilan noto'g'ri."
  - q: "M = 11, BASE = 10, pattern uzunligi 3, BASE^2 mod 11 = 1. Oyna xeshi h = 1 va chiqayotgan belgi qiymati 2, kiruvchi belgi 3 bo'lsa, JavaScript'da (h - 2 * 1) * 10 + 3 va to'g'ri yangi xesh nima?"
    options:
      - "17 va 17: ayirma ishorasi qoldiqqa ta'sir qilmaydi"
      - "-7 va 4: JavaScript qoldig'i manfiy bo'lib chiqadi"
      - "-7 va -7: modul arifmetikasida manfiy xesh to'g'ri"
      - "4 va 4: JavaScript'da % doim musbat qoldiq beradi"
    answer: 1
    explain: "(1 - 2) * 10 + 3 = -7. JavaScript'da % ning ishorasi bo'linuvchiniki bilan bir xil, shuning uchun -7 % 11 = -7, 4 emas. To'g'ri qiymat 4 (= -7 + 11). Kodda ayirishdan keyin M qo'shiladi: (h - out * pw % M + M) % M. Bu xato kichik testlarda ko'rinmasligi mumkin va faqat ayirma manfiy bo'lganda chiqadi."
  - q: "Bitta M ~ 10^8 modul bilan 10^6 ta oynani naqsh bilan solishtiramiz. Yolg'on moslik soni qancha kutiladi va ikkinchi mustaqil modul nimani o'zgartiradi?"
    options:
      - "Nol: 10^8 modul oynalardan ko'p, ikkinchi modul hech narsani o'zgartirmaydi"
      - "Taxminan 10^3 ta: ikkinchi modul bu sonni ikki baravar, ~500 gacha tushiradi"
      - "Taxminan 10^-2 ta; ikkinchi mustaqil modul bilan bu son ~10^-10 gacha tushadi"
      - "Taxminan 10^4 ta; ikkinchi mustaqil modul bilan bu ~10^2 gacha tushadi"
    answer: 2
    explain: "Har bir oyna uchun to'qnashuv ehtimoli ~ 1/M (tasodifiy baza bilan chegara (m - 1)/M). 10^6 oyna uchun kutilgan soni ~ 10^6 / 10^8 = 10^-2. Ikki mustaqil modulda ikkalasi ham to'qnashishi kerak: ehtimollar ko'paytiriladi, bitta oyna uchun ~ 10^-16, 10^6 oyna uchun jami ~ 10^-10. Tekshiruv bilan natija baribir to'g'ri, ikkinchi modul tekshiruv sonini kamaytiradi."
  - q: "text = a^n, pattern = a^m. Har bir xesh moslikda substring tekshiriladigan Rabin-Karp qancha vaqt oladi?"
    options:
      - "Theta((n - m + 1) * m): har oyna m belgi tekshiriladi"
      - "O(n + m): rolling hash bilan tekshiruv O(1)"
      - "O(n log m): har tekshiruv binary search kabi qisqaradi"
      - "O(n): naqsh bir marta xeshlanib, matn bir marta o'qiladi"
    answer: 0
    explain: "Hamma n - m + 1 oynada xesh mos keladi va moslik haqiqiy, shuning uchun tekshiruv har safar to'liq m belgini o'qiydi. Natija KMP'ning O(n + m) ga nisbatan sekin. Bunday kirish uchun faqat 'bormi?' savolida birinchi haqiqiy moslikda to'xtash kerak, hamma pozitsiyalar kerak bo'lsa KMP yoki ikkita xeshga ishonib tekshirishni o'tkazib yuborish (Monte Carlo)."
task:
  title: "Bir xil uzunlikdagi takrorlanuvchi substring bormi"
  prompt: |
    `hasRepeat(s, k)` funksiyasini yozing. U s satrida uzunligi aynan k bo'lgan biror substring kamida ikki xil boshlanish pozitsiyasida uchrasa `true`, aks holda `false` qaytarsin. Ikki uchrash bir-birini qoplashi (overlap) mumkin.

    Cheklovlar: 0 <= s.length <= 200000, 1 <= k. k > s.length bo'lsa javob `false`. Vaqt: O(n) (kutilgan). Natija aniq bo'lsin: xesh mos kelganda substring'larni solishtirib tasdiqlang.

    Misollar:
    - `hasRepeat("abcabc", 3)` -> `true` ("abc" 0 va 3 da)
    - `hasRepeat("abcdef", 2)` -> `false`
    - `hasRepeat("aaaa", 3)` -> `true` ("aaa" 0 va 1 da, qoplanadi)
  lang: ts
  starter: |
    function hasRepeat(s: string, k: number): boolean {
      // Hozir har doim false qaytaradi
      return false;
    }

    console.log(hasRepeat("abcabc", 3));
  solution: |
    function hasRepeat(s: string, k: number): boolean {
      const n = s.length;
      if (k < 1 || k > n) return false;
      const M1 = 94906249;
      const M2 = 94906219;
      const B1 = 48271937;
      const B2 = 77341901;
      let pw1 = 1;
      let pw2 = 1;
      for (let i = 1; i < k; i++) {
        pw1 = (pw1 * B1) % M1;
        pw2 = (pw2 * B2) % M2;
      }
      let h1 = 0;
      let h2 = 0;
      for (let i = 0; i < k; i++) {
        const c = s.charCodeAt(i);
        h1 = (h1 * B1 + c) % M1;
        h2 = (h2 * B2 + c) % M2;
      }
      const seen = new Map<number, number[]>();
      for (let i = 0; ; i++) {
        const key = h1 * M2 + h2;
        const starts = seen.get(key);
        if (starts) {
          for (const start of starts) {
            if (s.startsWith(s.slice(i, i + k), start)) return true;
          }
          starts.push(i);
        } else {
          seen.set(key, [i]);
        }
        if (i + k >= n) break;
        const out = s.charCodeAt(i);
        const inn = s.charCodeAt(i + k);
        h1 = (h1 - ((out * pw1) % M1) + M1) % M1;
        h1 = (h1 * B1 + inn) % M1;
        h2 = (h2 - ((out * pw2) % M2) + M2) % M2;
        h2 = (h2 * B2 + inn) % M2;
      }
      return false;
    }

    console.log(hasRepeat("abcabc", 3));
  solutionNotes: |
    - Har oyna uchun ikkita polinomial rolling xesh (ikki xil tub modul) hisoblaymiz, ikkalasini bitta songa birlashtiramiz: h1 * M2 + h2 < M1 * M2 < 2^53, shuning uchun kalit aniq saqlanadi.
    - Oyna siljishi O(1): eski belgi hissasi out * B^(k-1) ayiriladi (manfiy bo'lsa M qo'shiladi), natija BASE ga ko'paytirilib yangi belgi qo'shiladi. Barcha ko'paytmalar 2^53 dan kichik: ko'paytuvchilar < M < 9.5 * 10^7.
    - Xesh oldin ko'rilgan bo'lsa, substring'larni solishtiramiz (startsWith), shuning uchun natija aniq; yolg'on to'qnashuv faqat vaqtni oshiradi.
    - Vaqt: kutilgan O(n) (xesh jadvali va kamdan-kam tekshiruvlar), eng yomon holat to'qnashuvlar ko'p bo'lsa kattaroq. Xotira O(n).
    - Nozik joylar: k > n (javob false), k = n (bitta oyna), oynalar qoplanadigan holat ("aaaa", k = 3).
  checklist:
    - "k > s.length yoki bo'sh satr uchun false"
    - "Qoplanuvchi uchrashlar ('aaaa', k = 3) true beradi"
    - "Kichik satrlarda Set asosidagi brute force bilan bir xil"
    - "Uzunligi 200000 satrda tez ishlaydi"
    - "Xesh to'qnashuvi natijani buzmaydi (tekshiruv bor)"
---

## Muammo

87-darsda KMP naqsh uchun deterministik O(n + m) qidiruv berdi. Lekin ko'p amaliy masalalar boshqa shaklda keladi: "bu log'da uzunligi 50 bo'lgan biror qator ikki marta uchraydimi?", "ikki hujjat orasida bir xil bo'laklar bormi?", "ko'rilgan DNK bo'laklarini eslab qol va takrorlarini top". Bunda bitta naqsh yo'q: har bir oyna (window) boshqa barcha oynalar bilan taqqoslanadi. Oynalarni belgima-belgi solishtirsak, har taqqoslash O(m), jami O(n^2 * m) yoki jadval bilan O(n * m).

G'oya: satr o'rniga uning "izi" - bitta sonni (xesh, hash) taqqoslaymiz. Ikki satr teng bo'lsa, xeshlari teng; xeshlar farq qilsa, satrlar farq qiladi. Taqqoslash O(1). Lekin xeshni topishning o'zi satrni o'qishni talab qiladi: har oyna uchun O(m). Quyidagi kod ikkala yo'lni solishtiradi: har oynaning xeshini noldan hisoblash va oyna siljiganda xeshni yangilash. Ikkala holatda ham sanalgan narsa o'qilgan belgilar soni.

```ts run
const MOD = 94906249; // tub son, (MOD - 1)^2 < 2^53 (pastda tushuntiriladi)
const BASE = 48271937;

function hashesFromScratch(text: string, m: number): { hashes: number[]; reads: number } {
  const hashes: number[] = [];
  let reads = 0;
  for (let start = 0; start + m <= text.length; start++) {
    let h = 0;
    for (let j = 0; j < m; j++) {
      reads++;
      h = (h * BASE + text.charCodeAt(start + j)) % MOD;
    }
    hashes.push(h);
  }
  return { hashes, reads };
}

function hashesRolling(text: string, m: number): { hashes: number[]; reads: number } {
  const hashes: number[] = [];
  let reads = 0;
  let pw = 1; // BASE^(m-1) mod MOD
  for (let i = 1; i < m; i++) pw = (pw * BASE) % MOD;
  let h = 0;
  for (let j = 0; j < m; j++) {
    reads++;
    h = (h * BASE + text.charCodeAt(j)) % MOD;
  }
  hashes.push(h);
  for (let start = 1; start + m <= text.length; start++) {
    const out = text.charCodeAt(start - 1);
    const inn = text.charCodeAt(start + m - 1);
    reads += 2;
    h = (h - ((out * pw) % MOD) + MOD) % MOD;
    h = (h * BASE + inn) % MOD;
    hashes.push(h);
  }
  return { hashes, reads };
}

let text = "";
for (let i = 0; i < 10000; i++) text += "abcde"[(i * i + 3 * i) % 5];
const slow = hashesFromScratch(text, 100);
const fast = hashesRolling(text, 100);
console.log(`noldan: oynalar=${slow.hashes.length} o'qilgan belgilar=${slow.reads}`);
console.log(`rolling: oynalar=${fast.hashes.length} o'qilgan belgilar=${fast.reads}`);
console.log("xeshlar bir xil: " + (JSON.stringify(slow.hashes) === JSON.stringify(fast.hashes)));
```

```text
noldan: oynalar=9901 o'qilgan belgilar=990100
rolling: oynalar=9901 o'qilgan belgilar=19900
xeshlar bir xil: true
```

Rolling usulida xeshlar bir xil, lekin o'qilgan belgilar 990 100 emas, 19 900. Hozir shu usulning ichiga kiramiz.

## Asosiy g'oya

### Polinomial xesh

m uzunlikdagi s satrining xeshini s ning belgi kodlarini B asosli (base) sanoq sistemasidagi raqamlar deb olib, M moduli bo'yicha hisoblaymiz:

H(s) = (s[0] * B^(m-1) + s[1] * B^(m-2) + ... + s[m-1]) mod M.

Hisoblash Horner usulida: `h = (h * B + belgi) % M`, har belgi uchun bitta amal. Ikki satr teng bo'lsa, xeshi teng bo'ladi (xesh faqat belgilarga bog'liq). Teskarisi o'rinli emas: M ta qiymat bor, satrlar esa undan ko'p, shuning uchun farqli satrlar bir xil xeshga ega bo'lishi mumkin. Bu to'qnashuv (collision).

### Oyna siljishi O(1) da

text[i .. i + m) oynasining xeshi h bo'lsin. Oyna bitta o'ngga siljiganda text[i] chiqadi, text[i + m] kiradi. Chiqayotgan belgi eng yuqori daraja B^(m-1) bilan turibdi, shuning uchun:

1. h dan text[i] * B^(m-1) ni ayiramiz (B^(m-1) mod M ni bir marta oldindan hisoblab qo'yamiz).
2. Natijani B ga ko'paytiramiz: qolgan belgilar bir daraja yuqoriga ko'tariladi.
3. Yangi belgini qo'shamiz.

Hamma amal modul bo'yicha. Qo'lda ko'rish uchun kichik sonlar olamiz: alifbo a = 1, b = 2, c = 3, B = 10, M = 11. Matn `abcbcabca` (n = 9), naqsh `cab` (m = 3). B^2 mod 11 = 100 mod 11 = 1, shuning uchun "chiqayotgan belgi hissasi" shunchaki belgining qiymati. Naqsh xeshi: 3 * 100 + 1 * 10 + 2 = 312, 312 mod 11 = 4. Birinchi oyna `abc` uchun 123 mod 11 = 2. Keyingi oynalar siljitish bilan:

| i | oyna | hisob (chiqadi, kiradi) | xesh | naqsh xeshi 4 bilan |
|---|------|-------------------------|------|---------------------|
| 0 | abc | to'g'ridan: 123 mod 11 | 2 | farq |
| 1 | bcb | (2 - 1) * 10 + 2 = 12 | 1 | farq |
| 2 | cbc | (1 - 2) * 10 + 3 = -7, M qo'shamiz: 4 | 4 | teng, tekshiruv: `cbc` != `cab`, yolg'on moslik |
| 3 | bca | (4 - 3) * 10 + 1 = 11 | 0 | farq |
| 4 | cab | (0 - 2) * 10 + 2 = -18, 22 qo'shamiz: 4 | 4 | teng, tekshiruv: mos, topildi |
| 5 | abc | (4 - 3) * 10 + 3 = 13 | 2 | farq |
| 6 | bca | (2 - 1) * 10 + 1 = 11 | 0 | farq |

Ikki narsaga e'tibor bering. Birinchisi, 2-oynada xesh naqshnikiga teng, lekin satrlar farq qiladi: bu to'qnashuv. Shuning uchun xesh teng bo'lganda har doim satrni belgima-belgi tekshiramiz. Ikkinchisi, 2 va 4-oynalarda ayirma manfiy chiqdi (-7, -18). JavaScript'da `%` ning ishorasi bo'linuvchiniki bilan bir xil, shuning uchun `-7 % 11` 4 emas, -7 bo'ladi. Ayirishdan keyin M ni qo'shib, qoldiqni qayta olish shart. Bu xato kichik testlarda ko'rinmay qolishi mumkin: faqat ayirma manfiy bo'lganda chiqadi.

```ts run
function windowHashes(text: string, m: number, base: number, mod: number): number[] {
  const value = (ch: string): number => ch.charCodeAt(0) - 96; // a = 1
  let pw = 1;
  for (let i = 1; i < m; i++) pw = (pw * base) % mod;
  let h = 0;
  for (let j = 0; j < m; j++) h = (h * base + value(text[j])) % mod;
  const result = [h];
  for (let i = 0; i + m < text.length; i++) {
    h = (h - ((value(text[i]) * pw) % mod) + mod) % mod;
    h = (h * base + value(text[i + m])) % mod;
    result.push(h);
  }
  return result;
}

function direct(s: string, base: number, mod: number): number {
  let h = 0;
  for (const ch of s) h = (h * base + (ch.charCodeAt(0) - 96)) % mod;
  return h;
}

const text = "abcbcabca";
const pattern = "cab";
const target = direct(pattern, 10, 11);
const hashes = windowHashes(text, 3, 10, 11);
const real: number[] = [];
const falseHits: number[] = [];
hashes.forEach((h, i) => {
  const window = text.slice(i, i + 3);
  const same = h === target;
  console.log(`i=${i} oyna=${window} rolling=${h} noldan=${direct(window, 10, 11)} teng=${same}`);
  if (same) (window === pattern ? real : falseHits).push(i);
});
console.log(`naqsh xeshi=${target} haqiqiy=${JSON.stringify(real)} yolg'on=${JSON.stringify(falseHits)}`);
```

```text
i=0 oyna=abc rolling=2 noldan=2 teng=false
i=1 oyna=bcb rolling=1 noldan=1 teng=false
i=2 oyna=cbc rolling=4 noldan=4 teng=true
i=3 oyna=bca rolling=0 noldan=0 teng=false
i=4 oyna=cab rolling=4 noldan=4 teng=true
i=5 oyna=abc rolling=2 noldan=2 teng=false
i=6 oyna=bca rolling=0 noldan=0 teng=false
naqsh xeshi=4 haqiqiy=[4] yolg'on=[2]
```

Natija jadval bilan mos. Bu qadar kichik modul faqat qo'lda hisoblash uchun; amalda M katta bo'ladi va yolg'on mosliklar kam uchraydi, lekin tekshiruv baribir kerak.

## Chuqurroq: JavaScript'da overflow, modul tanlash va to'qnashuv

### Nega ko'paytma 2^53 dan oshadi

Eng ko'p tarqalgan modul 10^9 + 7. Ikki qoldiq h va B ikkalasi ham 10^9 ga yaqin bo'lsa, h * B 10^18 ga yaqin. JavaScript'da Number - 64 bitli double (86-darsda batafsil): mantissasi 53 bit, shuning uchun butun sonlar faqat 2^53 - 1 = 9 007 199 254 740 991 gacha (`Number.MAX_SAFE_INTEGER`) aniq saqlanadi. Undan yuqorida qo'shni ifodalanadigan sonlar orasidagi qadam 2, 4, 8 va hokazo bo'ladi: ko'paytma eng yaqin ifodalanadigan songa yaxlitlanadi, pastki bitlar jim yo'qoladi. Xato yoki ogohlantirish yo'q, `%` esa yaxlitlangan sondan qoldiq oladi va xesh noto'g'ri bo'ladi.

```ts run
const MOD = 1000000007;
const a = MOD - 1;
const exact = BigInt(a) * BigInt(a);

console.log("MAX_SAFE_INTEGER = " + Number.MAX_SAFE_INTEGER);
console.log("a * a (Number)   = " + String(a * a));
console.log("a * a (BigInt)   = " + exact.toString());
console.log("Number xavfsizmi: " + Number.isSafeInteger(a * a));
console.log("(a * a) % MOD, Number : " + ((a * a) % MOD));
console.log("(a * a) % MOD, BigInt : " + (exact % BigInt(MOD)).toString());

// Uchinchi yo'l: bitta ko'paytuvchini 16 bitli ikki qismga bo'lib, har qadamni 2^53 ichida ushlash
function mulMod(x: number, y: number, mod: number): number {
  const hi = Math.floor(y / 65536);
  const lo = y % 65536;
  return (((x * hi) % mod) * 65536 + x * lo) % mod;
}

let seed = 2024;
function nextBelow(limit: number): number {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed % limit;
}
let allSame = true;
for (let t = 0; t < 2000; t++) {
  const x = nextBelow(MOD);
  const y = nextBelow(MOD);
  const want = Number((BigInt(x) * BigInt(y)) % BigInt(MOD));
  if (mulMod(x, y, MOD) !== want) allSame = false;
}
console.log("mulMod(a, a): " + mulMod(a, a, MOD));
console.log("mulMod BigInt bilan 2000 juftda mos: " + allSame);
```

```text
MAX_SAFE_INTEGER = 9007199254740991
a * a (Number)   = 1000000012000000000
a * a (BigInt)   = 1000000012000000036
Number xavfsizmi: false
(a * a) % MOD, Number : 999999972
(a * a) % MOD, BigInt : 1
mulMod(a, a): 1
mulMod BigInt bilan 2000 juftda mos: true
```

`a * a` ning aniq qiymati ...036 bilan tugaydi, Number esa ...000 beradi va qoldiq 1 o'rniga 999 999 972 chiqadi. Xatoning o'zi emas, jimligi xavfli: noto'g'ri xesh bilan dastur yiqilmaydi, shunchaki ba'zi mosliklarni o'tkazib yuboradi yoki yolg'on moslik beradi. Uch yo'l bor.

**Birinchi: modul kichik, ko'paytma xavfsiz.** Ikki ko'paytuvchi ham M dan kichik bo'lsa, ko'paytma (M - 1)^2 dan oshmaydi. Bu 2^53 dan kichik bo'lishi uchun M < sqrt(2^53) = 94 906 265.6. Bu chegara ostidagi eng katta tub son 94 906 249. Bazani ham [0, M) dan olsak, `h * B + belgi` har doim `Number.MAX_SAFE_INTEGER` ichida. Kamchilik: bitta modul ~ 10^8 uchun to'qnashuv ehtimoli katta (pastda), shuning uchun ikkita xesh ishlatamiz.

**Ikkinchi: xavfsiz ko'paytma (mulMod).** Kattaroq modul (10^9 + 7) kerak bo'lsa, ko'paytuvchini 16 bitli ikki qismga bo'lamiz: har bir oraliq ko'paytma 2^47 dan kichik. Kod yuqorida, natija BigInt bilan solishtirilgan. Narxi: har ko'paytma uchun ikkita ko'paytma va ikkita qoldiq.

**Uchinchi: BigInt.** `BigInt` ixtiyoriy kattalikdagi butun son, shuning uchun 2^61 - 1 kabi bitta katta modul bilan oddiy kod yoziladi. Narxi: BigInt arifmetikasi sekinroq va Number bilan aralashtirib bo'lmaydi (`BigInt(x)` konvertatsiyasi kerak).

Qaysini tanlash kerak? Bu darsda ikkita kichik modulli (har biri < 94 906 265) Number xeshi tanlangan. Sabab, o'lchov: Node 22 da 2 * 10^6 uzunlikdagi matn, m = 1000 naqsh, rolling qidiruvini uch marta ishga tushirganda ikki-modulli Number versiyasi ~ 110-125 ms, bitta 2^61 - 1 modulli BigInt versiyasi ~ 290-300 ms oldi (BigInt 2.5 baravar sekin; bu bitta mashinadagi o'lchov, mutlaq raqamlar boshqa muhitda boshqacha bo'ladi). Ikki modul birgalikda ~ 9 * 10^15 qiymatlar fazosini beradi, bu bitta 2^53 ga yaqin modul bilan teng. Qo'shimcha afzallik: Number kodi oddiy, `BigInt` konvertatsiyasi va tipni aralashtirish xatolari yo'q. BigInt'ni tanlash mantiqli, agar kod sodda bo'lishi tezlikdan muhim bo'lsa yoki modul 2^61 - 1 kabi aniq bo'lishi kerak bo'lsa. Ikkala yo'lda ham tekshiruvli moslik natijani to'g'ri qiladi: tanlov faqat tezlik va soddalikka ta'sir qiladi.

### To'qnashuv ehtimoli

Ikki farqli, uzunligi m bo'lgan satr uchun ularning xeshlari farqi B ning m - 1 darajali ko'phadi bo'ladi, koeffitsientlari belgilar kodlari farqi (noldan farqli, chunki kodlar M dan kichik). Tub M bo'yicha noldan farqli ko'phad ko'pi bilan m - 1 ta ildizga ega. Baza B ni [0, M) dan tasodifiy tanlasak, ikki satr to'qnashish ehtimoli ko'pi bilan (m - 1) / M. Bu qat'iy chegara (qaysi satrlar bo'lishidan qat'i nazar), lekin baza tasodifiy bo'lgandagina. Baza qat'iy va hammaga ma'lum bo'lsa, qarshi tomon to'qnashuvchi satrlarni oldindan yasashi mumkin; cp-algorithms ham M = 2^64 bilan (overflow bilan avtomatik modul) buzuvchi qator yasash mumkinligini ogohlantiradi. Shuning uchun amalda baza ishga tushganda `Math.random` dan olinadi. Bu darsdagi misollarda natija har safar bir xil chiqishi uchun baza qat'iy yozilgan.

Ko'p oyna bo'lsa ehtimollar yig'iladi (union bound): n ta oyna va bitta modul ~ 10^8 uchun kutilgan yolg'on moslik soni ~ n / 10^8 (n = 10^6 da ~ 10^-2). Ikki mustaqil modulda ehtimollar ko'paytiriladi: bitta oyna uchun ~ 10^-16, 10^6 oyna uchun jami ~ 10^-10. Tekshiruv bor bo'lsa, to'qnashuv natijani buzmaydi, faqat bitta ortiqcha belgilarni solishtirish qo'shadi.

### Vaqt va ikki variant

Kutilgan vaqt O(n + m): m ta belgi bilan boshlang'ich xesh, so'ng n - m siljish, har biri O(1), yolg'on moslik kam. Lekin eng yomon holat Theta(n * m): text = a^n, pattern = a^m da hamma oynada xesh mos keladi va moslik haqiqiy, tekshiruv har safar m belgi o'qiydi. Ikkita variant bor. Las Vegas (tekshiruv bilan): natija har doim to'g'ri, vaqt tasodifiy. Monte Carlo (tekshiruvsiz): vaqt har doim O(n + m), natija kichik ehtimol bilan noto'g'ri. Birinchisi "topilgan joylar ro'yxati" uchun xavfsiz tanlov, ikkinchisi "bormi?" va takrorlarni sanash masalalarida, katta modul bilan, maqbul bo'lishi mumkin. Yuqorida eslatilgan Karp-Rabin maqolasi nomida ham "randomized" so'zi bor: algoritmning tezligi tasodifiy tanlovga tayanadi.

## Misol: Rabin-Karp va oldingi darsdagi KMP

To'liq Rabin-Karp: ikkita modul, Number arifmetikasi, tekshiruv va statistika.

```ts run
const M1 = 94906249;
const M2 = 94906219;
const B1 = 48271937;
const B2 = 77341901;

type Result = { indices: number[]; verifications: number; falseHits: number };

function rabinKarp(text: string, pattern: string): Result {
  const n = text.length;
  const m = pattern.length;
  const result: Result = { indices: [], verifications: 0, falseHits: 0 };
  if (m === 0 || m > n) return result;

  let pw1 = 1;
  let pw2 = 1;
  for (let i = 1; i < m; i++) {
    pw1 = (pw1 * B1) % M1;
    pw2 = (pw2 * B2) % M2;
  }
  let target1 = 0;
  let target2 = 0;
  let h1 = 0;
  let h2 = 0;
  for (let i = 0; i < m; i++) {
    const p = pattern.charCodeAt(i);
    const t = text.charCodeAt(i);
    target1 = (target1 * B1 + p) % M1;
    target2 = (target2 * B2 + p) % M2;
    h1 = (h1 * B1 + t) % M1;
    h2 = (h2 * B2 + t) % M2;
  }

  for (let i = 0; ; i++) {
    if (h1 === target1 && h2 === target2) {
      result.verifications++;
      if (text.startsWith(pattern, i)) result.indices.push(i);
      else result.falseHits++;
    }
    if (i + m >= n) break;
    const out = text.charCodeAt(i);
    const inn = text.charCodeAt(i + m);
    h1 = (h1 - ((out * pw1) % M1) + M1) % M1;
    h1 = (h1 * B1 + inn) % M1;
    h2 = (h2 - ((out * pw2) % M2) + M2) % M2;
    h2 = (h2 * B2 + inn) % M2;
  }
  return result;
}

console.log(JSON.stringify(rabinKarp("abracadabra", "abra")));

let seed = 99;
function nextInt(limit: number): number {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return (seed >>> 16) % limit;
}
function randomString(length: number): string {
  let s = "";
  for (let i = 0; i < length; i++) s += "abc"[nextInt(3)];
  return s;
}

let different = 0;
let totalFalse = 0;
for (let round = 0; round < 500; round++) {
  const text = randomString(60);
  const pattern = randomString(1 + nextInt(4));
  const r = rabinKarp(text, pattern);
  totalFalse += r.falseHits;
  const expected: number[] = [];
  for (let i = 0; i + pattern.length <= text.length; i++) {
    if (text.startsWith(pattern, i)) expected.push(i);
  }
  if (JSON.stringify(expected) !== JSON.stringify(r.indices)) different++;
}
console.log(`farq qilgan holatlar: ${different}, yolg'on moslik: ${totalFalse}`);

const worst = rabinKarp("a".repeat(10000), "a".repeat(100));
console.log(`eng yomon holat: topildi=${worst.indices.length} tekshiruv=${worst.verifications} yolg'on=${worst.falseHits}`);
console.log("xavfsiz: " + ((M1 - 1) * (M1 - 1) + 65535 <= Number.MAX_SAFE_INTEGER));
```

```text
{"indices":[0,7],"verifications":2,"falseHits":0}
farq qilgan holatlar: 0, yolg'on moslik: 0
eng yomon holat: topildi=9901 tekshiruv=9901 yolg'on=0
xavfsiz: true
```

Birinchi qator `abracadabra` da `abra` ni 0 va 7 pozitsiyalarida topadi. 500 ta tasodifiy sinovda natija oddiy `startsWith` siklidan farq qilmaydi va ikki modulli xesh bilan bitta ham yolg'on moslik uchramadi: ehtimol ~ 10^-16 bir oynada. Eng yomon holat qatorida 9901 ta haqiqiy moslik bor va har biri tekshiriladi: har tekshiruv 100 belgi o'qiydi, ya'ni deyarli 10^6 belgi. Oxirgi qator ko'paytma bo'yicha xavfsizlik shartini tekshiradi.

### Mashq: takrorlanuvchi substring

Rolling hash qidiruvdan tashqarida ham ishlatiladi: ko'p oynani bir-biri bilan solishtirish kerak bo'lganda. `hasRepeat(s, k)` uzunligi aynan k bo'lgan biror substring s da ikki xil pozitsiyada uchrasa `true` qaytarsin. Starter hozir har doim `false` qaytaradi.

```ts run
function hasRepeat(s: string, k: number): boolean {
  // Hozir har doim false qaytaradi
  return false;
}

console.log(hasRepeat("abcabc", 3));
```

```ts test
let rng = 12345;
function nextLetter(): string {
  rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
  return String.fromCharCode(97 + ((rng >>> 16) % 26));
}
function bruteHasRepeat(s: string, k: number): boolean {
  const seen = new Set<string>();
  for (let i = 0; i + k <= s.length; i++) {
    const part = s.slice(i, i + k);
    if (seen.has(part)) return true;
    seen.add(part);
  }
  return false;
}
check("abcabc, k = 3: abc ikki marta", () => hasRepeat("abcabc", 3) === true);
check("takror yo'q: abcdef, k = 2", () => hasRepeat("abcdef", 2) === false);
check("qoplanuvchi takror: aaaa, k = 3", () => hasRepeat("aaaa", 3) === true);
check("k satr uzunligiga teng yoki katta: false", () => hasRepeat("abab", 4) === false && hasRepeat("ab", 5) === false);
check("bo'sh satr: false", () => hasRepeat("", 1) === false);
check("barcha ikkilik satrlar (uzunlik <= 9) brute force bilan bir xil", () => {
  for (let len = 0; len <= 9; len++) {
    for (let mask = 0; mask < 1 << len; mask++) {
      let s = "";
      for (let b = 0; b < len; b++) s += (mask >> b) & 1 ? "b" : "a";
      for (let k = 1; k <= len + 1; k++) {
        if (hasRepeat(s, k) !== bruteHasRepeat(s, k)) return false;
      }
    }
  }
  return true;
});
let big = "";
for (let i = 0; i < 200000; i++) big += nextLetter();
const withCopy = big + big.slice(5000, 6000);
check("n = 200000 tasodifiy satr, k = 20: takror yo'q", () => hasRepeat(big, 20) === false);
check("1000 belgili nusxa qo'shilgan satr: k = 1000 true, k = 1001 false", () => hasRepeat(withCopy, 1000) === true && hasRepeat(withCopy, 1001) === false);
```

Yechim har oynaning ikkita rolling xeshini bitta songa birlashtiradi (`h1 * M2 + h2` 2^53 dan kichik), jadvalda saqlaydi va mos kelganda substring'larni solishtirib tasdiqlaydi.

## Qachon qo'llamaslik kerak

- **Bitta naqsh, kafolat kerak.** Kutilgan O(n + m) va eng yomon holat O(n * m) KMP'ning deterministik O(n + m) dan yomon. Bitta aniq qidiruvda (87-dars) KMP yoki ichki `indexOf` ni ishlating. O'lchovda 2 * 10^6 uzunlikdagi matnda `indexOf` bu darsdagi xeshli versiyadan (~ 110 ms) o'nlab marta tez (~ 4 ms) chiqdi.
- **Dushman kirish.** Foydalanuvchi baza va modulni bilsa, to'qnashuv yasashi mumkin. Bazani ishga tushganda tasodifiy tanlang yoki tekshiruvli variantni ishlating. Tekshiruv bo'lsa ham, ko'p ataylab yasalgan to'qnashuv vaqtni oshiradi.
- **Natija aniq bo'lishi shart va tekshiruv qimmat.** Moslik juda ko'p bo'lgan kirishda (a^n kabi) tekshiruv hamma yutuqni yo'qotadi. Bunday vaziyatda KMP yoki Z-function (89-dars).
- **Tartiblash yoki hash table yetarli.** Takrorlarni topish uchun satrlarni to'g'ridan-to'g'ri `Set` ga solish ham mumkin (14-dars): har satr xeshi hisoblanadi, lekin uzunligi katta bo'lsa va oynalar ko'p bo'lsa xotira va vaqt O(n * m) bo'ladi. Rolling hash aynan shu narxni O(n) ga tushiradi.
- **Tasodifiy ma'lumot va qisqa naqsh.** Xeshning qo'shimcha kodi hech narsa bermaydi.

## Intervyuda

Rabin-Karp va rolling hash intervyuda ikki joyda uchraydi. Birinchisi qidiruv: "Find the Index of the First Occurrence in a String" ni naive, KMP yoki xesh bilan yechish mumkin, intervyuerning "boshqa usul bormi?" savoliga javob sifatida xeshni aytish mumkin. Ikkinchisi takrorlar: "Repeated DNA Sequences" (uzunligi 10 bo'lgan takror bo'laklar), "Longest Duplicate Substring" (uzunlik bo'yicha binary search va har uzunlik uchun `hasRepeat` kabi tekshiruv, 29-dars), "Maximum Length of Repeated Subarray". Oxirgi ikkisida mantiq: javob uzunligi k monoton (k uchun takror bor bo'lsa, k - 1 uchun ham bor), shuning uchun k bo'yicha binary search va har bosqichda O(n) rolling hash tekshiruvi: jami O(n log n).

Tanib olish belgisi: "ikki bo'lak bir xilmi" savoli ko'p marta, oynalar bir xil uzunlikda. Ko'p xatolar: ayirishdan keyin manfiy qoldiqni to'g'rilamaslik; `h * B` ni modulsiz katta modul bilan hisoblab 2^53 dan oshib ketish (JavaScript'ga xos); belgi qiymatini 0 qilib olish (`a` = 0 bo'lsa `a`, `aa`, `aaa` hammasi 0 xesh beradi; charCodeAt bunda xavfsiz); xesh teng bo'lganda tekshirmaslik; bazani modulga teng yoki bir xil qilib olish. Murakkablikni aytganda "kutilgan O(n + m), eng yomon O(n * m)" deb ikkalasini ham ayting.

## Xulosa

- Rolling hash oynani siljitganda xeshni O(1) da yangilaydi: eski belgini ayirib, bazaga ko'paytirib, yangisini qo'shadi. Har oynani noldan hisoblash O(n * m) bo'lib qolardi.
- Xesh teng bo'lsa satrlar teng deb bo'lmaydi: to'qnashuv muqarrar, shuning uchun moslikni tekshiramiz (Las Vegas) yoki kichik xato ehtimolini qabul qilamiz (Monte Carlo).
- JavaScript'da h * B 2^53 dan oshsa pastki bitlar jim yo'qoladi. Yechim: ikkita modul < 94 906 265 bilan Number, 16 bitli bo'lib ko'paytirish yoki BigInt. Bu darsda ikki kichik modul tanlandi: BigInt'dan ~ 2.5 baravar tez va kod sodda.
- Ayirishdan keyin qoldiq manfiy bo'lishi mumkin (`%` bo'linuvchi ishorasini saqlaydi): M qo'shib qayta olamiz.
- Tasodifiy baza bilan to'qnashuv ehtimoli ko'pi bilan (m - 1) / M; ikkita mustaqil modul ehtimolni ko'paytiradi.
- Kutilgan vaqt O(n + m), eng yomon O(n * m) (a^n holati). Ko'p oyna va bir xil uzunlikdagi takrorlarda foydali, bitta naqsh uchun KMP yoki `indexOf` ishonchliroq.
