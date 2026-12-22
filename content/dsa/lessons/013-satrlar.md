---
n: 13
slug: satrlar
title: "Satrlar: immutability, satr yig'ish va UTF-16 nozikliklari"
summary: "JavaScript satrlari: o'zgarmasligi (immutability) va uning algoritmik narxi, siklda += o'rniga massiv va join, UTF-16 code unit va code point farqi (surrogate pair), length va indekslash tuzoqlari, normalizatsiya, katta-kichik harf almashtirish, kod bo'yicha teskari aylantirish va xavfsiz kesish, satrlarni taqqoslash."
duration: 55
sources:
  - id: mdn-string
    note: "String sahifasi, 'UTF-16 characters, Unicode code points, and grapheme clusters' bo'limi: satr UTF-16 code unit'lar ketma-ketligi, surrogate pair, split('') code unit bo'yicha ajratadi, iterator esa code point bo'yicha; length va isWellFormed sahifalari"
  - id: ecma262
    note: "String type bo'limi: satr 16 bitli code unit'larning tartiblangan ketma-ketligi; String qiymatlar o'zgarmas (primitive). Aniq bo'lim raqami keltirilmaydi"
  - id: tih
    note: "String cheatsheet va array cheatsheet'dagi maslahatlar: bo'sh satr, takrorlar, slice va concat O(n) ekanligi, palindrom uchun ikki ko'rsatkich"
quiz:
  - q: "const s = \"a\\u{1F600}b\"; (\\u{1F600} - bitta Unicode belgisi, code point > 0xFFFF). s.length nechaga teng va [...s].length nechaga teng?"
    options:
      - "3 va 3"
      - "4 va 3"
      - "4 va 4"
      - "3 va 4"
    answer: 1
    explain: "length UTF-16 code unit'larni sanaydi: 'a' (1) + surrogate pair (2) + 'b' (1) = 4. Spread iterator'i esa code point bo'yicha yuradi: 3 ta element. Darsdagi misolda bitta \\u{1F600} uchun length 2, code point soni 1 chiqdi."
  - q: "Siklda 100 000 marta s += ch bilan satr yig'ilmoqda. Qaysi usul har dvigatelda ham xavfsiz va nega?"
    options:
      - "s = s.concat(ch): metod chaqiruvi satrni joyida kengaytiradi"
      - "s ni const bilan e'lon qilish: dvigatel uni joyida o'zgartiradi"
      - "Har qanday usul bir xil: += spetsifikatsiya bo'yicha O(1) amal"
      - "parts.push(ch) bilan yig'ib, oxirida bir marta parts.join(\"\")"
    answer: 3
    explain: "Satrlar o'zgarmas, s += ch yangi satr yaratadi. Soddalashtirilgan modelda k-qadamda k ta belgi nusxalanadi: 1 + 2 + ... + n = n(n + 1)/2, ya'ni O(n^2). Ba'zi dvigatellar bunday ketma-ket birlashtirishni optimallashtiradi, lekin bu dvigatelga bog'liq va kafolat emas. concat va += bir xil semantika. join esa portativ va O(n): har belgi bir marta nusxalanadi."
  - q: "const a = \"\\u00E9\"; const b = \"e\\u0301\"; Ikkalasi ekranda bir xil ko'rinadi. a === b natijasi va nega?"
    options:
      - "false: code unit'lari har xil, normalize(\"NFC\") dan keyin esa teng"
      - "true: === satrlarni Unicode kanonik ko'rinishida solishtiradi"
      - "false: === ikkita alohida satr obyekti havolasini solishtiradi"
      - "true: e va birlashtiruvchi urg'u parse paytida bitta belgi bo'ladi"
    answer: 0
    explain: "=== code unit'lar ketma-ketligini solishtiradi. a bitta code point (precomposed), uzunligi 1; b ikkita (e va birlashtiruvchi urg'u), uzunligi 2, shuning uchun teng emas. Foydalanuvchi kiritgan matnni solishtirish yoki Map kaliti sifatida ishlatishdan oldin normalize(\"NFC\") qilish kerak. normalize'dan keyin ikkalasi bir xil qatorga keladi."
  - q: "s.split(\"\").reverse().join(\"\") kodi \"a\\u{1F600}b\" uchun nima uchun noto'g'ri natija beradi?"
    options:
      - "reverse massivga emas, satrga qo'llanadi va uni o'zgartira olmaydi"
      - "join(\"\") teskari massivdagi har belgini alohida kodlab, ajratib qo'yadi"
      - "split(\"\") surrogate pair'ni bo'lib, teskarisida yaroqsiz juftlik beradi"
      - "split(\"\") emoji'ni bitta element qilib, reverse uni ichidan teskarilaydi"
    answer: 2
    explain: "MDN: split(\"\") UTF-16 code unit bo'yicha ajratadi, surrogate pair buziladi. Teskarilanganda past surrogate yuqori surrogate'dan oldin keladi: bu yaroqli juftlik emas. To'g'risi: [...s].reverse().join(\"\") yoki Array.from(s). Darsda isWellFormed() false/true farqi ko'rsatildi."
  - q: "\"\\u00DF\" (nemis ß harfi) uchun toUpperCase() nima qaytaradi va bu qaysi taxminni buzadi?"
    options:
      - "O'sha \"ß\" ni: kichik ß harfining katta varianti umuman yo'q"
      - "\"SS\" ni: katta harfga o'tish uzunlikni saqlamasligi mumkin"
      - "TypeError: ASCII'dan tashqari harfni locale'siz o'girib bo'lmaydi"
      - "\"S\" ni: ß bitta belgi, shuning uchun natija ham bitta belgi"
    answer: 1
    explain: "Unicode'ning to'liq registr moslashtirishida ß katta harfda ikki harfli SS bo'ladi. Demak toUpperCase natijasining uzunligi asl satrnikidan farq qilishi mumkin, indekslar bo'yicha qiyoslash va olingan indekslarni ishlatish xato bo'ladi. MDN toLocaleUpperCase sahifasida ham 'Gesäß' -> 'GESÄSS' misoli bor."
  - q: "for (let i = 0; i < s.length; i++) bilan s.codePointAt(i) ni yig'ib, s = \"\\u{1F600}\" uchun nechta qiymat olinadi va ular nima?"
    options:
      - "2 ta: 128512 va past surrogate 56832"
      - "1 ta: 128512, emoji bitta belgi sanaladi"
      - "2 ta: 128512 va yana 128512 qaytadi"
      - "2 ta: 55357 va 56832, ya'ni code unit'lar"
    answer: 0
    explain: "length 2, shuning uchun sikl ikki marta ishlaydi. i = 0 da codePointAt butun juftlikni o'qiydi (128512 = 0x1F600), i = 1 da esa faqat past surrogate'ni (0xDE00 = 56832). for...of yoki Array.from belgilarni code point bo'yicha beradi, indeks bo'yicha sikl esa code unit bo'yicha."
  - q: "truncateSafe(s, maxUnits) funksiyasi s ni ko'pi bilan maxUnits code unit'ga kesadi. Qachon kesish nuqtasini bitta orqaga surish kerak?"
    options:
      - "Har safar: oxirgi code unit'ni tashlash satr yaroqli bo'lishini ta'minlaydi"
      - "maxUnits toq bo'lganda, chunki emoji'lar juft sonli code unit egallaydi"
      - "Kesish nuqtasi yuqori va past surrogate orasiga tushib, juftlikni bo'lganda"
      - "Hech qachon: slice code point bo'yicha kesadi va juftlikni o'zi saqlaydi"
    answer: 2
    explain: "slice code unit bo'yicha kesadi va surrogate juftlikni ikkiga bo'lib, yaroqsiz satr hosil qilishi mumkin. Faqat aynan juftlik o'rtasidan kesilganda (oldingi code unit yuqori surrogate 0xD800-0xDBFF, keyingisi past surrogate 0xDC00-0xDFFF) kesish nuqtasini bittaga orqaga suramiz. Toq/juft maxUnits ahamiyatga ega emas: BMP belgilari ham bor."
task:
  title: "Surrogate juftlikni buzmasdan satrni kesish"
  prompt: |
    `truncateSafe(s, maxUnits)` funksiyasini yozing: `s` satrini ko'pi bilan `maxUnits` ta UTF-16 code unit uzunlikda kesib (ya'ni `length <= maxUnits`), uning **prefiksini** qaytarsin. Kesish surrogate juftlikni (yuqori surrogate 0xD800-0xDBFF, undan keyin past surrogate 0xDC00-0xDFFF) ikkiga bo'lmasligi kerak: juftlik sig'masa, butunlay tashlanadi. Boshqa joylarda eng uzun mumkin bo'lgan prefiks qaytadi.

    Cheklovlar: 0 <= s.length <= 10^5, 0 <= maxUnits <= 10^6. Vaqt O(1) (satrni kesishdan tashqari), qo'shimcha massivsiz.

    Misollar (`\u{1F600}` - 2 code unit'li bitta belgi):
    - `truncateSafe("abc", 2)` -> `"ab"`
    - `truncateSafe("ab\u{1F600}", 3)` -> `"ab"`
    - `truncateSafe("ab\u{1F600}", 4)` -> `"ab\u{1F600}"`
  lang: ts
  starter: |
    function truncateSafe(s: string, maxUnits: number): string {
      // Hozir juftlikni buzishi mumkin
      return s.slice(0, maxUnits);
    }

    console.log(truncateSafe("abc", 2));
  solution: |
    function truncateSafe(s: string, maxUnits: number): string {
      let end = Math.min(maxUnits, s.length);
      if (end > 0 && end < s.length) {
        const before = s.charCodeAt(end - 1);
        const after = s.charCodeAt(end);
        const splitsPair = before >= 0xd800 && before <= 0xdbff && after >= 0xdc00 && after <= 0xdfff;
        if (splitsPair) end--;
      }
      return s.slice(0, end);
    }

    console.log(truncateSafe("abc", 2));
  solutionNotes: |
    - G'oya: slice code unit bo'yicha kesadi. Faqat kesish nuqtasi yuqori surrogate bilan past surrogate orasiga tushsa juftlik buziladi, shunda nuqtani bittaga orqaga suramiz.
    - Tekshirish O(1): faqat ikkita code unit o'qiladi (`end - 1` va `end`). Butun satrni yurish yoki massivga aylantirish kerak emas.
    - Nozik joylar: maxUnits >= s.length bo'lsa kesish kerak emas (end < s.length sharti); maxUnits = 0 va end = 1 da yagona yuqori surrogate bo'lsa ham `end - 1 >= 0`; asl satrdagi yolg'iz (lone) surrogate'ni biz buzmaymiz: juftlik hosil qilmasa o'zgartirilmaydi.
    - Grapheme cluster (masalan, urg'u belgisi yoki oila emojisi) bu funksiyada to'liq saqlanmaydi: u faqat juftlik butunligini kafolatlaydi (Intl.Segmenter kerak bo'ladi).
  checklist:
    - "Oddiy (BMP) belgilarda slice kabi ishlaydi"
    - "Juftlik chegarada kesilsa tashlanadi (natija yaroqli satr)"
    - "maxUnits satrdan uzun yoki 0 bo'lganda xato bermaydi"
    - "Yolg'iz surrogate'larga tegmaydi, faqat haqiqiy juftlikni saqlaydi"
---

## Muammo

Mijoz xabarining saqlash maydoni 160 belgi bilan cheklangan. Dasturchi `message.slice(0, 160)` yozdi. Bir kuni xabar oxirida emoji turgan edi (kodda `\u{1F600}`), kesish aynan uning ikki code unit'i orasiga tushdi va satrda yolg'iz (juftsiz) yarim belgi qoldi. Ayrim tizimlar bunday satrni rad etadi yoki uni noto'g'ri belgi bilan almashtiradi. `length` 160 deydi, lekin oxirgi belgi yaroqsiz.

Ikkinchi vaziyat: log qatorlarini birlashtiruvchi kod:

```ts
let report = "";
for (const line of lines) report += line + "\n";
```

Sikl 10 000 qator uchun yaxshi ishlaydi, lekin kirish o'sganda sekinlashadi, deb shikoyat bor. Satrlar nima uchun bunday tuzoqlarga ega? Javob satrning ichki tuzilishida: ular o'zgarmas va UTF-16 code unit'lardan iborat.

Avval ikkinchisini son bilan ko'ramiz. Soddalashtirilgan model: `s += ch` yangi satr yaratadi va uning hamma belgisini nusxalaydi.

```ts run
function concatCopies(n: number): number {
  // s += ch: k-qadamda yangi satr k ta belgidan iborat, hammasi nusxalanadi
  let copied = 0;
  for (let length = 1; length <= n; length++) copied += length;
  return copied;
}

function joinCopies(n: number): number {
  // parts.push(ch): n ta bo'lak; join() har belgini bir marta yozadi
  return n + n;
}

for (const n of [1000, 2000, 4000]) {
  console.log(`n=${n} concat=${concatCopies(n)} join=${joinCopies(n)}`);
}

const parts: string[] = [];
let plain = "";
for (let i = 0; i < 1000; i++) {
  const ch = String.fromCharCode(97 + (i % 26));
  parts.push(ch);
  plain += ch;
}
console.log(parts.join("") === plain, plain.length);
```

```text
n=1000 concat=500500 join=2000
n=2000 concat=2001000 join=4000
n=4000 concat=8002000 join=8000
true 1000
```

Model bo'yicha n ikki baravar oshganda `+=` narxi to'rt baravar o'sadi (n(n+1)/2), `join` esa ikki baravar. Bu hisob **modeli**: real dvigatellar ketma-ket birlashtirishni ichkarida optimallashtirishi mumkin (shuning uchun real vaqt o'lchovi har dvigatelda har xil chiqadi), lekin spetsifikatsiya semantikasi "yangi satr" va buni kafolat deb o'ylab bo'lmaydi. Portativ yo'l: bo'laklarni massivda yig'ib, oxirida bir marta `join`.

## Asosiy g'oya

### Satrlar o'zgarmas

JavaScript'da string primitiv qiymat va **o'zgarmas** (immutable): uning mazmunini o'zgartirib bo'lmaydi. MDN `concat` sahifasida buning oqibati eslatilgan: satrlar o'zgarmas bo'lgani uchun argumentsiz `concat()` kuzatiladigan nusxa hosil qilmaydi (massivning `concat` metodidan farqli). Barcha "o'zgartiruvchi" metodlar (`toUpperCase`, `replace`, `slice`, `trim`, `+`) yangi satr qaytaradi, asl satr o'zgarmaydi. Qat'iy rejimda `s[0] = "x"` xato beradi, oddiy rejimda e'tiborsiz qoladi: ikkala holatda ham satr o'zgarmaydi.

Algoritmik oqibat: har "o'zgartirish" nusxalash narxiga ega. `s.slice(i)` yoki `s.replace(...)` ni siklda chaqirish 3-darsdagi `arr.slice(i)` kabi yashirin kvadratik narx berishi mumkin. Qoidalar:

- **Qismlarni massivga yig'ing, oxirida `join`.** Katta natija yig'ilganda `+=` o'rniga.
- **Satrni emas, indekslarni siljiting.** Substring ko'p kerak bo'lsa, `s.slice(l, r)` ni faqat zarur bo'lganda chaqiring; ikki ko'rsatkich (10-dars) yoki oyna (11-dars) bilan indekslar orqali ishlang.
- **Belgilarni sanash uchun massiv yoki Map.** Kichik alifbo bo'lsa (`a`-`z`), uzunligi 26 massiv va `s.charCodeAt(i) - 97`.
- **Satrni belgilar massiviga aylantiring**, agar ko'p marta o'zgartirish kerak bo'lsa (teskari aylantirish, almashtirish), keyin `join`.

Taqqoslash `===` va `<` code unit'lar bo'yicha ishlaydi: eng yomon holatda ikki satrning umumiy prefiksi uzunligicha, ya'ni O(n). Uzun satrlarni Map kaliti qilib ishlatganda kalitni hash qilish va taqqoslash ham kalit uzunligiga bog'liq (14-dars).

### UTF-16: code unit, code point, grapheme

MDN: satrlar UTF-16 **code unit**'lar ketma-ketligi, har biri 16 bit. Bu 65 536 ta qiymat: lotin, kirill, ko'p CJK belgilari (BMP, basic multilingual plane) bitta code unit'ga sig'adi. Qolganlari (emoji, matematik belgilar, kam uchraydigan ieroglif) **surrogate pair**: ikkita code unit, birinchisi yuqori surrogate (0xD800-0xDBFF), ikkinchisi past (0xDC00-0xDFFF). Bitta Unicode belgi (code point) 1 yoki 2 code unit'dan iborat.

Natija: `length`, `s[i]`, `charAt`, `charCodeAt`, `slice`, `split("")` hammasi code unit bo'yicha. Code point bo'yicha: `for...of`, spread `[...s]`, `Array.from(s)`, `codePointAt`. Uchinchi daraja grapheme cluster: foydalanuvchi bitta "belgi" deb ko'radigan birlik, bir nechta code point'dan iborat bo'lishi mumkin (asos harf va urg'u belgisi). Uni `Intl.Segmenter` ajratadi.

Kodda `\u{1F600}` yozuvi bilan bitta code point'ni ko'rsatamiz (yozuv fayli oddiy ASCII bo'lib qoladi).

```ts run
const smile = "\u{1F600}";
console.log(smile.length, [...smile].length, smile.codePointAt(0)!.toString(16));
console.log(smile.charCodeAt(0).toString(16), smile.charCodeAt(1).toString(16));

const word = "o\u02BBzbek"; // O'zbek yozuvidagi o' (modifier letter turn comma)
console.log(word.length, [...word].length);

const composed = "\u00E9";
const decomposed = "e\u0301";
console.log(composed.length, decomposed.length, composed === decomposed, composed === decomposed.normalize("NFC"));

const cut = ("ab" + smile).slice(0, 3);
console.log(cut.length, cut.isWellFormed(), ("ab" + smile).isWellFormed());

console.log(("ab" + smile).split("").length, Array.from("ab" + smile).length);
console.log("\u00DF".toUpperCase(), "\u00DF".toUpperCase().length);
```

```text
2 1 1f600
d83d de00
6 6
1 2 false true
3 false true
4 3
SS 2
```

Qatorma-qator:

1. Bitta belgi: `length` 2, code point soni 1, code point 0x1f600.
2. Code unit'lar: `d83d` (yuqori) va `de00` (past).
3. O'zbek `o'` (U+02BB) BMP ichida: 1 code unit, shuning uchun muammo yo'q.
4. Ikki ko'rinish: `\u00E9` bitta code point (precomposed), `e\u0301` esa ikkita (asos harf va birlashtiruvchi urg'u). Ekranda bir xil, `===` esa `false`. `normalize("NFC")` dan keyin teng.
5. `slice(0, 3)` juftlikni bo'ldi: uzunlik 3, lekin `isWellFormed()` `false` (yolg'iz yuqori surrogate bor). To'liq satr yaroqli.
6. `split("")` 4 ta bo'lak beradi (juftlik ikkiga bo'lindi), `Array.from` 3 ta.
7. `ß.toUpperCase()` natijasi `SS` va uzunligi 2: katta harf asl satr uzunligini saqlamaydi.

## Chuqurroq: indekslash, normalizatsiya, taqqoslash

### Teskari aylantirish va yaroqsiz satr

`s.split("").reverse().join("")` ASCII uchun to'g'ri, lekin surrogate pair bo'lsa juftlikni buzadi: teskari tartibda past surrogate yuqoridan oldin keladi. To'g'ri yo'l `[...s].reverse().join("")`. Hatto bu ham grapheme darajasida to'liq to'g'ri emas: asos harf va birlashtiruvchi urg'u teskari tartibda urg'u oldingi harfga yopishib qoladi. Intervyu uchun odatda code point darajasi yetarli, lekin cheklovni ovoz chiqarib ayting.

```ts run
function reverseUnits(s: string): string {
  return s.split("").reverse().join("");
}

function reverseCodePoints(s: string): string {
  return [...s].reverse().join("");
}

const text = "a\u{1F600}b";
const wrong = reverseUnits(text);
const right = reverseCodePoints(text);
console.log(wrong.length, wrong.isWellFormed());
console.log(right.length, right.isWellFormed());
console.log(JSON.stringify(Array.from(wrong).map((c) => c.codePointAt(0))));
console.log(JSON.stringify(Array.from(right).map((c) => c.codePointAt(0))));
```

```text
4 false
4 true
[98,56832,55357,97]
[98,128512,97]
```

`wrong` da code point'lar `[98, 56832, 55357, 97]`: ikki yolg'iz surrogate (past oldin, yuqori keyin). `right` esa `[98, 128512, 97]`.

### Indeks bo'yicha sikl va for...of

```ts
for (let i = 0; i < s.length; i++) { /* code unit */ }
for (const ch of s) { /* code point */ }
```

Algoritmik masalalarda (palindrom, anagram, takrorlanmaydigan belgilar) shartda ko'pincha "faqat kichik lotin harflari" yoki ASCII bo'ladi, shu holda indeks bo'yicha sikl to'g'ri va tez. Shart noaniq bo'lsa, intervyuda so'rang: "belgilar faqat ASCIImi?" Real mahsulot kodida foydalanuvchi matni bilan ishlasangiz code point va normalizatsiya haqida o'ylash kerak.

### Normalizatsiya va registr

Bir xil ko'rinadigan belgi turli ketma-ketlikda yozilishi mumkin. Taqqoslash yoki kalit sifatida ishlatishdan oldin `normalize("NFC")` qilish tavsiya etiladi. `toUpperCase` va `toLowerCase` satr uzunligini saqlamasligi mumkin (nemis ß -> SS), shuning uchun natijadagi indekslarni asl satrga ko'chirib bo'lmaydi. Til va locale'ga bog'liq qoidalar (`toLocaleUpperCase`, turk tilidagi i harfi) bor, shuning uchun case-insensitive taqqoslashni algoritmik masalada ASCII bilan cheklash soddaroq.

### Taqqoslash va saralash

`<` va `>` satrlarni code unit'lar bo'yicha leksikografik solishtiradi, shuning uchun saralangan tartib inson kutgan alifbo tartibi bo'lmasligi mumkin (katta harflar kichiklardan oldin, ASCII bo'lmagan belgilar oxirida). Tilga mos tartib uchun `localeCompare` yoki `Intl.Collator`. Taqqoslash funksiyalari 31-darsda.

### Qism satr qidirish

`s.indexOf(p)` naive yondashuvda eng yomon holatda O(n * m) bo'ladi (n - s uzunligi, m - p uzunligi): har pozitsiyada p ni belgi-belgi solishtiradi. Chiziqli algoritmlar (KMP, Z-function) 87-89 darslarda. Dvigatel ichida qanday amalga oshirilganini bilmasdan, hisoblashda `indexOf` va `includes` ni O(n * m) deb olish xavfsiz.

## Misol: xavfsiz kesish

Misolning boshidagi muammoga qaytamiz. `truncateSafe(s, maxUnits)` ko'pi bilan `maxUnits` code unit uzunlikdagi prefiks qaytaradi va juftlikni buzmaydi. Algoritm: `end = min(maxUnits, s.length)`. Agar kesish nuqtasidan oldingi code unit yuqori surrogate va undan keyingisi past surrogate bo'lsa, juftlik kesilayapti, `end--`. Trace: `s = "ab\u{1F600}"` (uzunlik 4: `a`, `b`, `d83d`, `de00`).

| maxUnits | end | s[end - 1] | s[end] | Juftlik kesilyaptimi | Natija |
| --- | --- | --- | --- | --- | --- |
| 2 | 2 | b | d83d | yo'q | "ab" |
| 3 | 3 | d83d (yuqori) | de00 (past) | ha, end = 2 | "ab" |
| 4 | 4 | (end = uzunlik) | - | tekshirilmaydi | "ab" + belgi |
| 10 | 4 | (end = uzunlik) | - | tekshirilmaydi | "ab" + belgi |

### Mashq: surrogate juftlikni buzmasdan kesish

`truncateSafe(s, maxUnits)` ni yozing.

```ts run
function truncateSafe(s: string, maxUnits: number): string {
  // Hozir juftlikni buzishi mumkin
  return s.slice(0, maxUnits);
}

console.log(truncateSafe("abc", 2));
```

```ts test
const smile = "\u{1F600}";
check("oddiy belgilar: slice kabi", () => truncateSafe("abc", 2) === "ab");
check("juftlik sig'masa tashlanadi", () => truncateSafe("ab" + smile, 3) === "ab");
check("juftlik sig'sa saqlanadi", () => truncateSafe("ab" + smile, 4) === "ab" + smile);
check("maxUnits = 0", () => truncateSafe("abc", 0) === "");
check("maxUnits uzunlikdan katta", () => truncateSafe("abc", 100) === "abc");
check("bo'sh satr", () => truncateSafe("", 5) === "");
check("faqat juftlik, maxUnits = 1: bo'sh qaytadi", () => truncateSafe(smile, 1) === "");
check("yolg'iz yuqori surrogate'ga tegmaydi", () => truncateSafe("a\ud83db", 2) === "a\ud83d");
check("natija har doim yaroqli satr, 100000 belgi", () => {
  const big = (smile + "x").repeat(33333);
  for (const limit of [1, 2, 3, 4, 99999, 100000]) {
    const res = truncateSafe(big, limit);
    if (res.length > limit || !res.isWellFormed() || !big.startsWith(res)) return false;
  }
  return true;
});
```

## Qachon qo'llamaslik kerak

- **Faqat ASCII va kichik alifbo.** Agar masala "kichik lotin harflari" deb cheklangan bo'lsa, code point, normalizatsiya va grapheme haqidagi qo'shimcha kod ortiqcha. Indeks bo'yicha sikl va `charCodeAt(i) - 97` yetarli.
- **Kichik satrlar.** Bir necha yuz belgili satrni `+=` bilan yig'ish xavfsiz va o'qishga oson. `join` ni katta hajmda ishlating.
- **Bayt hajmi muhim bo'lsa.** Saqlash yoki tarmoq chegarasi UTF-8 baytlarida bo'lsa, `length` yaramaydi: `TextEncoder` bilan baytga aylantirib o'lchang. Biz yuqorida code unit chegarasini hal qildik, bayt chegarasi boshqa masala.
- **Matnni qayta ishlash kutubxonalari.** Grapheme, til qoidalari, bidi matn, to'liq Unicode taqqoslash uchun `Intl` (`Segmenter`, `Collator`) mavjud. Algoritmik intervyuda ularni qo'lda yozmang.
- **Qism satrni ko'p marta ajratish.** Har safar `slice` bilan ajratib o'tish yashirin narx beradi. Indekslar bilan ishlash yaxshi.

## Intervyuda

Satr masalalari massiv masalalari bilan birga eng ko'p so'raladi. Tech Interview Handbook satr bo'yicha tavsiyalari: kirishdagi belgilar to'plami va registrni so'rang (odatda faqat a-z), bo'sh, bir yoki ikki belgili va takrorlanuvchi satrlarni tekshiring; belgilar sonini hisoblagich bilan yuriting (26 harfli alifbo uchun bu O(1) xotira, O(n) emas); palindromda ikki ko'rsatkichni chetlardan ichkariga yurgizing.

Aniqlashtiruvchi savollar: "belgilar faqat ASCIImi yoki Unicode?", "katta-kichik harf farqlanadimi?", "kirish juda uzun bo'lishi mumkinmi?". Bu savollar bilimni ko'rsatadi va yechimni soddalashtiradi.

Tez-tez uchraydigan masalalar: "Valid Anagram", "Valid Palindrome", "Reverse String", "Longest Common Prefix", "Group Anagrams", "Longest Substring Without Repeating Characters", "String Compression", "Reverse Words in a String". Ko'p xatolar: siklda `+=` bilan yig'ib murakkablikni O(n) deb aytish; `split("").reverse()` ni Unicode'ga ishlatish; `s.length` ni belgilar soni deb o'ylash; `toLowerCase` dan keyingi indekslar asl satrga mos deb hisoblash; satrni indeks orqali o'zgartirishga urinish.

## Xulosa

- JavaScript satrlari o'zgarmas: har "o'zgartirish" yangi satr beradi. Katta natijani massivga yig'ib, oxirida `join` qiling; `+=` ning kvadratik modeli n = 4000 da 8 002 000 ga qarshi 8000.
- Satr UTF-16 code unit'lar ketma-ketligi: `length`, `s[i]`, `slice`, `split("")` code unit bo'yicha ishlaydi, `for...of`, spread va `Array.from` code point bo'yicha.
- Emoji va kam uchraydigan belgilar surrogate pair (2 code unit). `slice` juftlikni buzib yaroqsiz satr yaratishi mumkin; `isWellFormed()` buni tekshiradi.
- Ko'rinishi bir xil satrlar turli code point ketma-ketligi bo'lishi mumkin (`\u00E9` va `e\u0301`): taqqoslashdan oldin `normalize("NFC")`.
- `toUpperCase` uzunlikni o'zgartirishi mumkin (ß -> SS), `<` code unit tartibida solishtiradi: tilga mos tartib uchun `localeCompare` yoki `Intl.Collator`.
- Intervyuda belgilar to'plamini (ASCII yoki Unicode) aniqlashtiring. ASCII bo'lsa indeks bo'yicha sodda yechim yetadi.
