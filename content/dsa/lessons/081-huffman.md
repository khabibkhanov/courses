---
n: 81
slug: huffman
title: "Huffman coding"
summary: "Belgilarni o'zgaruvchan uzunlikdagi prefiks kodlar bilan siqish: prefiks xossasi va daraxt, ikkita eng kichik chastotani birlashtiruvchi greedy algoritm, uning to'g'riligi isboti (ikki lemma), narx = ichki tugunlar vaznlari yig'indisi, entropiya chegarasi, ikki navbatli O(k) qurish, kodlash va dekodlash, hamda brute force bilan stress-test."
duration: 60
sources:
  - id: huffman
    note: "Original maqola (1952): chastotalari berilgan belgilar uchun minimal o'rtacha uzunlikdagi prefiks kodni qurish usuli"
  - id: clrs
    note: "Greedy Algorithms bobi, Huffman codes bo'limi: prefiks kodlar, kod daraxti, ikki lemma (eng kichik ikki belgi qo'shni barg; birlashtirish optimal substructure)"
  - id: sedgewick
    note: "Data Compression bobi, Huffman compression bo'limi (algs4 Huffman.java): prefiks kod trie ko'rinishida, trie siqilgan oqim boshiga yoziladi, MinPQ bilan qurish"
quiz:
  - q: "Kodlar: a = 0, b = 01, c = 1. Bu kod prefiks kod bo'ladimi va '01' ni dekodlashda nima bo'ladi?"
    options:
      - "Bo'ladi: uchala kod bir-biridan farqli, shuning uchun dekodlashda noaniqlik yo'q"
      - "Bo'lmaydi: a kodi b ning prefiksi, '01' ni b deb ham, a va c deb ham o'qish mumkin"
      - "Bo'lmaydi: c = 1 kodi juda qisqa, '01' faqat bitta b belgisi deb o'qiladi"
      - "Bo'ladi: birinchi bit a va c ni ajratadi, shuning uchun '01' doim a va c"
    answer: 1
    explain: "Prefiks kodda hech bir kod boshqa kodning boshlanishi bo'lmasligi kerak. 0 kodi 01 ning boshlanishi, shuning uchun '01' ikki xil o'qiladi: b yoki a, c. Kodlar farqli bo'lishi yetarli emas: farqli kodlar ham noaniqlik berishi mumkin. Prefiks xossasi kodni daraxt barglariga joylashtirishga teng: barcha kodlar barg, ichki tugunda kod yo'q."
  - q: "Chastotalar 5, 1, 1, 3. Huffman algoritmining birinchi birlashtirishi qaysi tugunlar orasida va yangi tugun vazni qancha?"
    options:
      - "5 va 3, vazni 8"
      - "1 va 3, vazni 4"
      - "1 va 1, vazni 2"
      - "1 va 5, vazni 6"
    answer: 2
    explain: "Har qadamda eng kichik ikkita vazn olinadi: bu 1 va 1, yangi tugun vazni 2. Keyin 2, 3, 5 qoladi: 2 + 3 = 5, keyin 5 + 5 = 10. Narx (ichki tugunlar vaznlari yig'indisi) 2 + 5 + 10 = 17. Eng katta chastotalarni birlashtirish teskari strategiya va narxni oshiradi."
  - q: "Nega Huffman algoritmida eng kichik chastotali ikki belgini birlashtirish xavfsiz (optimal yechimni buzmaydi)?"
    options:
      - "Chunki teng chastotada ular alifbo tartibida birinchi turadi va daraxt tartibi saqlanadi"
      - "Chunki eng kam uchraydigan belgilar eng qisqa kod olishi kerak, birlashtirish shuni beradi"
      - "Chunki birlashgan tugun doim ildizga eng yaqin joylashadi va uning kodi qisqa bo'ladi"
      - "Chunki optimal daraxtda ularni eng chuqur ikki qo'shni barglarga o'tkazish narxni oshirmaydi"
    answer: 3
    explain: "x eng kichik chastotali, a eng chuqur barg bo'lsin. Ularning o'rnini almashtirsak, narx (f_a - f_x)(d_x - d_a) ga o'zgaradi. f_a >= f_x bo'lgani uchun birinchi qavs >= 0, d_a >= d_x bo'lgani uchun ikkinchi qavs <= 0, ko'paytma <= 0: narx oshmaydi. Eng kam uchraydigan belgilar eng uzun kod oladi (chuqur barg), 'eng qisqa' degan javob teskari. Alifbo tartibi bu yerda ahamiyatsiz."
  - q: "Chastotalari [3, 3, 3, 3] bo'lgan to'rt belgi uchun Huffman narxi (jami bit) qancha?"
    options:
      - "24"
      - "12"
      - "18"
      - "36"
    answer: 0
    explain: "To'rt teng chastotali belgi uchun daraxt to'liq muvozanatli: har belgi 2 bit, narx 12 * 2 = 24. Ichki tugunlar: 3 + 3 = 6, 3 + 3 = 6, 6 + 6 = 12, yig'indi 24. 12 faqat 1 bit uchun bo'lardi (4 belgi uchun yetmaydi), 36 esa 3 bit beradi. 4 ta belgi uchun 2 bitli ota kod ham optimal: Huffman uni topadi."
  - q: "Huffman kodi har bir belgiga butun sonli bit beradi. Belgi ehtimoli 0.99 bo'lgan ikki belgili manba uchun o'rtacha bit/belgi eng kamida qancha va entropiya bilan nisbati?"
    options:
      - "1 bit/belgi: bu entropiyadan (~0.08 bit) ancha kattaroq"
      - "0.08 bit/belgi: Huffman entropiyaga aniq yetib boradi"
      - "0.5 bit/belgi: ikki belgiga bitta umumiy bit yetadi"
      - "1.08 bit/belgi: entropiya ustiga doim 1 bit qo'shiladi"
    answer: 0
    explain: "Ikki belgi uchun Huffman ularga 0 va 1 ni beradi: har bir belgi 1 bit, o'rtacha 1 bit/belgi. Entropiya p = 0.99 uchun -0.99 log2 0.99 - 0.01 log2 0.01 = 0.081 bit atrofida. Shuning uchun Huffman uchun H <= L < H + 1 chegarasi to'g'ri, lekin ehtimollar juda nomutanosib bo'lsa farq nisbatan katta bo'ladi. Bunday hollarda belgilarni guruhlash yoki arifmetik kodlash yaxshiroq."
  - q: "Huffman daraxtini qurishda ikkita eng kichik vazn tengligi (tie) uchraganda qaysini birinchi olishni tanlasak natija qanday o'zgaradi?"
    options:
      - "Jami narx o'zgarishi mumkin, shuning uchun aniq tie-break qoidasi optimallik isbotining bir qismi"
      - "Kod uzunliklari o'zgarishi mumkin, lekin jami narx o'zgarmaydi: lemma har qanday juftga ishlaydi"
      - "Daraxt ham, narx ham yagona bo'ladi: teng vaznli tugunlarning qaysi biri olinishi natijaga ta'sir qilmaydi"
      - "Faqat chap va o'ng shoxlar almashadi, har bir belgining kod uzunligi esa doim bir xil qoladi"
    answer: 1
    explain: "Lemma 'ixtiyoriy ikkita eng kichik chastotali belgi' uchun isbotlangan, shuning uchun har qanday tie-break optimal daraxt beradi va narx bir xil. Lekin daraxt shakli va alohida kod uzunliklari boshqacha bo'lishi mumkin: masalan [1, 1, 2, 2] da 1 + 1 = 2 dan keyin uchta 2 qoladi: ikkitasini birlashtirishning ikki yo'li kod uzunliklari {1, 2, 3, 3} yoki {2, 2, 2, 2} beradi, ikkala holatda narx 12. Chap-o'ng almashishi esa faqat bitlarni invert qiladi."
task:
  title: "Huffman narxi: minimal jami bit"
  prompt: |
    Matn belgilarining chastotalari berilgan: `freqs[i]` - i-belgi necha marta uchraydi. Belgilarni prefiks kod bilan kodlaymiz: har bir belgi uchun kod so'zi, hech bir kod boshqasining boshlanishi emas. Jami bit soni = `sum(freqs[i] * kodUzunligi[i])`.

    `huffmanCost(freqs)` funksiyasi shu jami bitning minimal qiymatini qaytarsin (daraxtni qaytarish shart emas).

    Kelishuv: 0 yoki 1 ta belgi bo'lsa narx 0 (kod uzunligi 0 deb olinadi).

    Cheklovlar: 0 <= k <= 100000, 1 <= freqs[i] <= 10^6. Natija 2^53 dan kichik.

    Misollar:
    - `huffmanCost([40, 25, 15, 10, 6, 4])` -> `225`
    - `huffmanCost([3, 3, 3, 3])` -> `24`
    - `huffmanCost([5])` -> `0`
  lang: ts
  starter: |
    function huffmanCost(freqs: number[]): number {
      // Hozir fixed-length kod narxi
      const k = freqs.length;
      if (k <= 1) return 0;
      const bits = Math.ceil(Math.log2(k));
      let total = 0;
      for (const f of freqs) total += f * bits;
      return total;
    }

    console.log(huffmanCost([40, 25, 15, 10, 6, 4]));
  solution: |
    function huffmanCost(freqs: number[]): number {
      if (freqs.length <= 1) return 0;
      const leaves = [...freqs].sort((a, b) => a - b);
      const merged: number[] = [];
      let li = 0;
      let mi = 0;
      const take = (): number => {
        if (li < leaves.length && (mi >= merged.length || leaves[li] <= merged[mi])) return leaves[li++];
        return merged[mi++];
      };
      let cost = 0;
      let remaining = leaves.length;
      while (remaining > 1) {
        const sum = take() + take();
        cost += sum;
        merged.push(sum);
        remaining--;
      }
      return cost;
    }

    console.log(huffmanCost([40, 25, 15, 10, 6, 4]));
  solutionNotes: |
    - G'oya: narx = Huffman daraxtidagi barcha ichki tugunlar vaznlari yig'indisi (har birlashtirish yangi tugun vaznini narxga qo'shadi). Ikkita eng kichik vaznni olib, yig'indisini qaytarib qo'yamiz.
    - Implementatsiya: chastotalarni saralaymiz (`leaves`), birlashtirilgan tugunlar uchun ikkinchi navbat (`merged`) qo'llaymiz. Birlashtirilgan vaznlar nokamayuvchi bo'lgani uchun navbat o'z-o'zidan saralangan; har qadamda ikkala navbat boshidan kichikrog'ini olamiz.
    - Murakkablik: saralash O(k log k), birlashtirish O(k). Xotira O(k). Min-heap bilan ham O(k log k).
    - To'g'rilik: eng kichik ikki belgi optimal daraxtda eng chuqur qo'shni barglar sifatida bo'lishi mumkin (almashtirish isboti), birlashtirishdan keyin qolgan masala xuddi shunday tipdagi kichikroq masala.
    - Nozik joylar: k <= 1 da narx 0; teng chastotalarda (tie) tartib narxga ta'sir qilmaydi; starter fixed-length kod narxini hisoblaydi va birinchi testdayoq noto'g'ri chiqadi.
  checklist:
    - "k <= 1 bo'lsa 0 qaytadi"
    - "Har qadamda ikkita eng kichik vazn birlashtiriladi, yig'indi narxga qo'shiladi"
    - "Birlashtirilgan tugunlar uchun saralangan ikkinchi navbat yoki heap ishlatiladi"
    - "Kirish massivi o'zgartirilmaydi"
    - "k = 100000 da O(k log k) vaqtda ishlaydi"
---

## Muammo

Datchik yuboradigan xabarlarda faqat 6 xil belgi bor: A, B, C, D, E, F. Standart kodlashda har bir belgi 8 bit (ASCII, UTF-8 ning lotin qismi). Alifbo 6 ta belgi bo'lgani uchun har biriga 3 bit yetadi: 100 ta belgi uchun 300 bit. Lekin belgilar bir tekis uchramaydi: 100 ta belgidan 40 tasi A, 25 tasi B, 15 tasi C, 10 tasi D, 6 tasi E va atigi 4 tasi F. Tez-tez uchraydigan belgiga qisqa, kam uchraydiganiga uzun kod bersak, o'rtacha uzunlik kamayadi.

Bu g'oya yangi emas: Morze alifbosida `e` bitta nuqta. Lekin o'zgaruvchan uzunlikdagi kodning bitta nozik joyi bor: bitlar ketma-ketligi ichida kod chegarasi ko'rinmaydi. Kodlar a = 0, b = 01, c = 1 bo'lsin. Oqimda `01` kelsa, uni b deb o'qiymizmi, yoki a keyin c deb? Noaniqlik. Muammo: a = 0 kodi b = 01 ning boshlanishi. Yechim: prefiks kod (prefix code): hech bir kod boshqa kodning boshlanishi bo'lmasin. Shunda bitlarni chapdan o'qib, kod tugagan zahoti belgini chiqarib, davom etish mumkin va noaniqlik yo'q.

Masala: belgilar chastotalari berilgan. Jami bit `sum(f_i * len_i)` ni minimal qiladigan prefiks kodni toping. Sodda yechim: barcha mumkin bo'lgan kod daraxtlarini sinash. Quyidagi kod k ta belgi uchun daraxtlar sonini (2k - 3)!! = 1 * 3 * 5 * ... * (2k - 3) formulasi bilan hisoblaydi (bu k ta belgili ikkilik daraxtlar soni; belgilar barglarga turli tartibda joylanishi hisobga olingan, chap-o'ng almashishi hisobga olinmagan).

```ts run
function treeCount(k: number): number {
  let count = 1;
  for (let odd = 3; odd <= 2 * k - 3; odd += 2) count *= odd;
  return count;
}

for (const k of [4, 6, 8, 10, 15]) {
  console.log("k=" + k + " belgi: " + treeCount(k) + " ta daraxt");
}
```

```text
k=4 belgi: 15 ta daraxt
k=6 belgi: 945 ta daraxt
k=8 belgi: 135135 ta daraxt
k=10 belgi: 34459425 ta daraxt
k=15 belgi: 213458046676875 ta daraxt
```

k = 10 da 34 million, k = 15 da esa 2.1 * 10^14 daraxt. Haqiqiy alifbo 256 belgigacha bo'ladi. Brute force yaroqsiz. Bu darsda Huffman algoritmini ko'ramiz: u shunday kodni O(k log k) da topadi va optimalligi isbotlangan.

## Asosiy g'oya

### Prefiks kod va daraxt

Har bir prefiks kodni ikkilik daraxt sifatida chizish mumkin: chap shoxcha 0, o'ng shoxcha 1, belgi daraxtning bargida turadi. Kod so'zi ildizdan bargacha bo'lgan yo'l. Barcha belgilar barglarda bo'lgani uchun hech bir kod boshqasining boshlanishi emas: boshlanishi bo'lsa, uning bargi boshqa bargning yo'lida, ya'ni ichki tugunda bo'lardi. Dekodlash ham shu daraxt bo'ylab: bitlarni o'qib, 0 da chapga, 1 da o'ngga yuramiz, bargga yetganda belgini chiqarib, ildizga qaytamiz.

Optimal daraxtda har bir ichki tugunning ikkita bolasi bor: bitta bolali tugun bo'lsa, uni bolasi bilan almashtirib, shu ostidagi barcha kodlarni 1 bitga qisqartirgan bo'lardik. Bu "to'liq" ikkilik daraxt deyiladi.

Jami narx: `cost = sum(f_i * d_i)`, bu yerda d_i - i-belgi bargining chuqurligi (kod uzunligi). Narxni boshqacha ham yozish mumkin: har bir barg o'z ota-bobolari bo'ylab ildizgacha d_i ta ichki tugundan o'tadi va har birining vazniga (ostidagi barglar chastotasi yig'indisi) f_i qo'shadi. Demak `cost = barcha ichki tugunlar vaznlari yig'indisi`. Bu formula algoritmda ishlatiladi.

### Greedy qoida

Kuzatish: eng kam uchraydigan belgilar eng uzun kodni olishi kerak: ularning chastotasi kichik, uzun kod narxni kam oshiradi. Shu belgilar daraxtning eng chuqur joyida bo'ladi. Eng chuqur barg doim qo'shnisi (sibling) bilan turadi (to'liq daraxt). Demak eng kichik ikki belgini qo'shni qilish mumkin. Ularni bitta "super belgi"ga birlashtirsak (vazni = ikkalasining yig'indisi), k - 1 belgili xuddi shu masala hosil bo'ladi.

Algoritm:

1. Har bir belgidan bitta barg yaratamiz (vazn = chastota).
2. Ikkita eng kichik vaznli tugunni olamiz, ulardan yangi ichki tugun yasaymiz (vazni yig'indi) va uni qaytarib qo'yamiz.
3. Bitta tugun qolguncha takrorlaymiz. Qolgan tugun - ildiz.

Quyidagi jadval chastotalari A = 40, B = 25, C = 15, D = 10, E = 6, F = 4 (jami 100) bo'lgan misolni qadamma-qadam ko'rsatadi.

| Qadam | Tugunlar (vazn) | Birlashtiriladi | Yangi tugun | Narxga qo'shiladi |
| --- | --- | --- | --- | --- |
| 1 | F4, E6, D10, C15, B25, A40 | F4 + E6 | N10 | 10 |
| 2 | D10, N10, C15, B25, A40 | D10 + N10 | N20 | 20 |
| 3 | C15, N20, B25, A40 | C15 + N20 | N35 | 35 |
| 4 | B25, N35, A40 | B25 + N35 | N60 | 60 |
| 5 | A40, N60 | A40 + N60 | N100 | 100 |

Narx = 10 + 20 + 35 + 60 + 100 = 225 bit. Belgi uzunliklari bo'yicha ham: 40 * 1 + 25 * 2 + 15 * 3 + 10 * 4 + 6 * 5 + 4 * 5 = 40 + 50 + 45 + 40 + 30 + 20 = 225. Fixed 3 bit kod 300 bit bergan bo'lardi.

```mermaid
graph TD
  R["N100"] -->|0| A["A 40"]
  R -->|1| N60["N60"]
  N60 -->|0| B["B 25"]
  N60 -->|1| N35["N35"]
  N35 -->|0| C["C 15"]
  N35 -->|1| N20["N20"]
  N20 -->|0| D["D 10"]
  N20 -->|1| N10["N10"]
  N10 -->|0| F["F 4"]
  N10 -->|1| E["E 6"]
```

Kodlar: A = 0, B = 10, C = 110, D = 1110, F = 11110, E = 11111. Kod uzunliklari barg chuqurligiga teng.

### Kod

Quyidagi kod ikki navbat usulida daraxt quradi, kod jadvalini chiqaradi, matnni kodlaydi va dekodlab asl matn bilan solishtiradi. Ikki navbat: `leaves` (saralangan barglar) va `merged` (birlashtirilgan tugunlar). Birlashtirilgan tugunlar vazni nokamayuvchi bo'lgani uchun `merged` navbati o'z-o'zidan saralangan; har qadamda ikkala navbat boshidan kichigini olamiz. Teng vaznda bargni birinchi olamiz.

```ts run
type Node = { weight: number; symbol: string; left: Node | null; right: Node | null };

function buildTree(text: string): Node | null {
  const counts = new Map<string, number>();
  for (const ch of text) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  const leaves: Node[] = [...counts.entries()]
    .map(([symbol, weight]) => ({ weight, symbol, left: null, right: null }) as Node)
    .sort((a, b) => a.weight - b.weight || (a.symbol < b.symbol ? -1 : 1));
  if (leaves.length === 0) return null;
  const merged: Node[] = [];
  let li = 0;
  let mi = 0;
  const take = (): Node => {
    const leafNext = li < leaves.length ? leaves[li] : null;
    const mergedNext = mi < merged.length ? merged[mi] : null;
    if (leafNext && (!mergedNext || leafNext.weight <= mergedNext.weight)) {
      li++;
      return leafNext;
    }
    mi++;
    return mergedNext as Node;
  };
  let remaining = leaves.length;
  while (remaining > 1) {
    const left = take();
    const right = take();
    merged.push({ weight: left.weight + right.weight, symbol: "", left, right });
    remaining--;
  }
  return take();
}

function assignCodes(root: Node | null): Map<string, string> {
  const codes = new Map<string, string>();
  if (root === null) return codes;
  const walk = (node: Node, path: string): void => {
    if (node.left === null || node.right === null) {
      codes.set(node.symbol, path === "" ? "0" : path); // bitta belgi bo'lsa ham 1 bit
      return;
    }
    walk(node.left, path + "0");
    walk(node.right, path + "1");
  };
  walk(root, "");
  return codes;
}

function encode(text: string, codes: Map<string, string>): string {
  let bits = "";
  for (const ch of text) bits += codes.get(ch);
  return bits;
}

function decode(bits: string, root: Node): string {
  if (root.left === null) return bits.length > 0 ? root.symbol.repeat(bits.length) : "";
  let out = "";
  let node: Node = root;
  for (const bit of bits) {
    node = (bit === "0" ? node.left : node.right) as Node;
    if (node.left === null) {
      out += node.symbol;
      node = root;
    }
  }
  return out;
}

const text = "info info info warn info error info info warn debug info info";
const root = buildTree(text) as Node;
const codes = assignCodes(root);
const bits = encode(text, codes);
const table = [...codes.entries()].sort((a, b) => a[1].length - b[1].length || (a[0] < b[0] ? -1 : 1));
console.log(table.map(([symbol, code]) => JSON.stringify(symbol) + "=" + code).join(" "));
const distinct = codes.size;
const fixedBits = text.length * Math.ceil(Math.log2(distinct));
console.log("belgilar: " + text.length + ", turli belgi: " + distinct);
console.log("huffman: " + bits.length + " bit, fixed: " + fixedBits + " bit, ASCII: " + text.length * 8 + " bit");
console.log("dekodlash mos: " + (decode(bits, root) === text));
```

```text
" "=00 "f"=011 "i"=100 "n"=111 "o"=101 "r"=1101 "a"=01010 "e"=01011 "g"=01000 "u"=01001 "w"=11000 "b"=110010 "d"=110011
belgilar: 61, turli belgi: 13
huffman: 199 bit, fixed: 244 bit, ASCII: 488 bit
dekodlash mos: true
```

### Murakkablik

Chastotalarni sanash O(n) (n - matn uzunligi). k - turli belgilar soni. Barglarni saralash O(k log k), keyin k - 1 ta birlashtirish har biri O(1) (ikki navbat). Heap usulida har qadam O(log k): jami yana O(k log k). Kodlash va dekodlash O(n) (har bit bir qadam). Xotira O(k).

## Chuqurroq: to'g'rilik isboti, tie va chegaralar

### Birinchi lemma: eng kichik ikkitasi qo'shni va eng chuqur

Lemma 1. x va y - eng kichik chastotali ikkita belgi (f_x <= f_y <= qolgan hammasi). U holda shunday optimal daraxt bor, unda x va y qo'shni barglar va eng chuqur darajada turadi.

Isbot (almashtirish). T - ixtiyoriy optimal daraxt, a va b - T dagi eng chuqur ikkita qo'shni barg (to'liq daraxtda eng chuqur bargning qo'shnisi albatta barg, chunki ostida chuqurroq daraja yo'q). Faraz qilamiz f_a <= f_b va f_x <= f_y. x va a ning o'rnini almashtiramiz. T' narxi T dan:

cost(T') - cost(T) = f_x * d_a + f_a * d_x - f_x * d_x - f_a * d_a = (f_a - f_x) * (d_x - d_a).

f_a >= f_x (x eng kichik) va d_a >= d_x (a eng chuqur), demak (f_a - f_x) >= 0 va (d_x - d_a) <= 0, ko'paytma <= 0. Narx oshmadi, optimal yechim T' ham optimal. Xuddi shunday y va b ni almashtiramiz. Natijada x va y eng chuqur qo'shni barglar. Bu ketma-ketlik 79-darsdagi almashtirish dalilining aynan o'zi: optimal yechimni narxi oshmaydigan almashtirish bilan greedy tanlovga yaqinlashtirdik.

### Ikkinchi lemma: birlashtirishdan keyin optimal substructure

Lemma 2. x va y qo'shni barg bo'lgan T daraxtda ularni ota-onasi z bilan almashtirib, f_z = f_x + f_y qilamiz: T' - alifbo {x, y} o'rniga z bo'lgan daraxt. U holda cost(T) = cost(T') + f_x + f_y. Chunki x va y bitta chuqurroq (d_z + 1) joyda, z esa d_z da: f_x * (d_z + 1) + f_y * (d_z + 1) = (f_x + f_y) * d_z + f_x + f_y.

Natija: T optimal bo'lishi uchun T' kichik masala uchun optimal bo'lishi kerak (aks holda T' ni yaxshiroq T'' bilan almashtirib T ni ham yaxshilardik). Birinchi lemmadan x, y optimal daraxtda qo'shni, demak optimal daraxtni qurishni "x, y ni birlashtir, qolgan masalani yech" deb qisqartirish mumkin. Induksiya (7-dars) bilan har qadam optimal.

### Entropiya chegarasi

Belgi ehtimoli p_i = f_i / n. Entropiya H = -sum(p_i * log2 p_i) har qanday belgi-belgi kodlash uchun o'rtacha uzunlikning quyi chegarasi. Huffman kodining o'rtacha uzunligi L uchun H <= L < H + 1 bajariladi. Yuqoridagi A, B, C, D, E, F misolda H = 2.2008 bit, Huffman o'rtachasi 2.25 bit. Chegara butun sonli bit cheklovidan keladi: ikki belgili manbada ehtimollar 0.99 va 0.01 bo'lsa ham Huffman har biriga 1 bit beradi, manba entropiyasi esa 0.081 bit atrofida.

### Teng chastotalar va noyoblik

Eng kichik chastotalar teng bo'lsa (masalan, [1, 1, 2, 2] da ikkita 1 va ikkita 2) qaysi ikkitasini birlashtirish tanlovi daraxt shaklini o'zgartiradi. Lemma "ixtiyoriy eng kichik ikkitalik" uchun isbotlangan, shuning uchun har qanday tie-break optimal narx beradi. Lekin kod so'zlari va alohida belgi uzunliklari boshqacha bo'lishi mumkin. Shu sababli siqish formati dekoderga qaysi kod ishlatilganini aytishi shart: daraxtni (yoki chastotalar jadvalini) siqilgan ma'lumot bilan birga yozish kerak. Sedgewick va Wayne'ning Huffman realizatsiyasi trie'ni oqim boshiga yozadi. Amalda (masalan, DEFLATE formatida) faqat kod uzunliklari yoziladi va kodlar uzunliklardan yagona qoida bilan qayta tiklanadi (kanonik Huffman).

### Bitta belgi va bo'sh matn

Bitta turli belgi bo'lsa daraxtda faqat ildiz-barg bor, kod uzunligi 0 chiqadi va dekoder nechta belgi borligini bilolmaydi. Amalda bunday holda belgiga "0" beriladi (kod yuqorida shunday qiladi) yoki uzunlik alohida yoziladi. Bo'sh matn uchun daraxt yo'q.

### Stress-test: brute force bilan solishtirish

Huffman optimalligini kichik kirishda boshqa usul bilan tekshirish mumkin. Narx = ichki tugunlar vaznlari yig'indisi bo'lgani uchun brute force barcha juftlarni birlashtirib ko'radi va eng arzonini oladi. Quyidagi kod 300 ta tasodifiy chastotalar ro'yxatida (k <= 7) Huffman bilan solishtiradi, shuningdek "ikkita eng katta"ni birlashtiruvchi teskari qoida xato qilishini ko'rsatadi.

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

// Greedy: har safar ikkita eng kichik (pickSmall = true) yoki eng katta vaznni birlashtiradi
function mergeCost(freqs: number[], pickSmall: boolean): number {
  const weights = [...freqs].sort((a, b) => a - b);
  let cost = 0;
  while (weights.length > 1) {
    const first = pickSmall ? (weights.shift() as number) : (weights.pop() as number);
    const second = pickSmall ? (weights.shift() as number) : (weights.pop() as number);
    const sum = first + second;
    cost += sum;
    weights.push(sum);
    weights.sort((a, b) => a - b);
  }
  return cost;
}

// Brute force: barcha juftliklarni sinaydi
function bruteCost(weights: number[]): number {
  if (weights.length <= 1) return 0;
  let best = Infinity;
  for (let i = 0; i < weights.length; i++) {
    for (let j = i + 1; j < weights.length; j++) {
      const rest = weights.filter((_, index) => index !== i && index !== j);
      rest.push(weights[i] + weights[j]);
      best = Math.min(best, weights[i] + weights[j] + bruteCost(rest));
    }
  }
  return best;
}

console.log("misol: " + mergeCost([40, 25, 15, 10, 6, 4], true));
const rand = mulberry32(31);
let hufWrong = 0;
let reverseWrong = 0;
for (let round = 0; round < 300; round++) {
  const k = 2 + Math.floor(rand() * 6);
  const freqs: number[] = [];
  for (let i = 0; i < k; i++) freqs.push(1 + Math.floor(rand() * 20));
  const best = bruteCost(freqs);
  if (mergeCost(freqs, true) !== best) hufWrong++;
  if (mergeCost(freqs, false) !== best) reverseWrong++;
}
console.log("huffman noto'g'ri: " + hufWrong + ", eng kattalarni birlashtirish noto'g'ri: " + reverseWrong);
```

```text
misol: 225
huffman noto'g'ri: 0, eng kattalarni birlashtirish noto'g'ri: 257
```

## Misol: huffmanCost

Narxning formulasi (ichki tugunlar yig'indisi) daraxtni qurmasdan javob olishga imkon beradi. Faqat chastotalar kerak: ikkita eng kichigini olamiz, yig'indisini narxga qo'shamiz va qaytarib qo'yamiz.

### Mashq: huffmanCost

Starter ota kod (fixed-length) narxini hisoblaydi: har belgi uchun `ceil(log2 k)` bit. Uni Huffman narxi bilan almashtiring. Tezlik: k = 100000 da har qadamda massivni qayta saralash O(k^2 log k) bo'ladi, shuning uchun ikki navbat yoki heap qo'llang.

```ts run
function huffmanCost(freqs: number[]): number {
  // Hozir fixed-length kod narxi
  const k = freqs.length;
  if (k <= 1) return 0;
  const bits = Math.ceil(Math.log2(k));
  let total = 0;
  for (const f of freqs) total += f * bits;
  return total;
}

console.log(huffmanCost([40, 25, 15, 10, 6, 4]));
```

```ts test
function heapCost(freqs: number[]): number {
  // test uchun mustaqil nazorat: oddiy binary heap
  const heap: number[] = [];
  const push = (v: number) => {
    heap.push(v);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p] <= heap[i]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = (): number => {
    const top = heap[0];
    const last = heap.pop() as number;
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        let m = i;
        const l = 2 * i + 1;
        const r = l + 1;
        if (l < heap.length && heap[l] < heap[m]) m = l;
        if (r < heap.length && heap[r] < heap[m]) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]];
        i = m;
      }
    }
    return top;
  };
  for (const f of freqs) push(f);
  let cost = 0;
  while (heap.length > 1) {
    const s = pop() + pop();
    cost += s;
    push(s);
  }
  return cost;
}
function brute(weights: number[]): number {
  if (weights.length <= 1) return 0;
  let best = Infinity;
  for (let i = 0; i < weights.length; i++) {
    for (let j = i + 1; j < weights.length; j++) {
      const rest = weights.filter((_, index) => index !== i && index !== j);
      rest.push(weights[i] + weights[j]);
      best = Math.min(best, weights[i] + weights[j] + brute(rest));
    }
  }
  return best;
}
let seed = 77;
const next = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};
check("misol: [40,25,15,10,6,4] -> 225", () => huffmanCost([40, 25, 15, 10, 6, 4]) === 225);
check("to'rt teng chastota: 24", () => huffmanCost([3, 3, 3, 3]) === 24);
check("bo'sh va bitta belgi: 0", () => huffmanCost([]) === 0 && huffmanCost([5]) === 0);
check("ikki belgi: har biri 1 bit", () => huffmanCost([7, 9]) === 16);
check("kirish massivi o'zgarmaydi", () => {
  const freqs = [9, 1, 5, 3];
  huffmanCost(freqs);
  return JSON.stringify(freqs) === "[9,1,5,3]";
});
check("300 ta tasodifiy kichik kirish brute force bilan mos", () => {
  for (let round = 0; round < 300; round++) {
    const k = 1 + Math.floor(next() * 7);
    const freqs: number[] = [];
    for (let i = 0; i < k; i++) freqs.push(1 + Math.floor(next() * 20));
    if (huffmanCost(freqs) !== brute(freqs)) return false;
  }
  return true;
});
check("k = 2^17 teng chastota: 17 * 2^17", () => huffmanCost(new Array(131072).fill(1)) === 17 * 131072);
check("k = 100000 tasodifiy chastotalar heap bilan mos", () => {
  const freqs: number[] = [];
  for (let i = 0; i < 100000; i++) freqs.push(1 + Math.floor(next() * 1000000));
  return huffmanCost(freqs) === heapCost(freqs);
});
```


Tahlil: starter [40, 25, 15, 10, 6, 4] uchun 300 qaytaradi, to'g'ri javob 225. Yechimda `take` ikkala navbat boshidan kichigini oladi (teng bo'lsa bargni). Birlashtirilgan vaznlar nokamayuvchi bo'lgani uchun `merged` o'z-o'zidan tartiblangan va shuning uchun qayta saralash kerak emas. `heapCost` testda faqat nazorat uchun yozilgan: ikki xil usul bir xil javob beradi.

## Qachon qo'llamaslik kerak

- **Kichik ma'lumot.** Huffman kodini dekoder bilishi kerak: daraxt yoki kod uzunliklari siqilgan oqim bilan birga yoziladi. Matn qisqa bo'lsa jadval siqishdan yutganidan ko'p joy olishi mumkin.
- **Belgilar chastotasi deyarli bir xil bo'lsa.** Fixed-length kodga yaqin natija beradi, foyda kam. Huffman foydasi chastotalar nomutanosib bo'lganda katta.
- **Juda nomutanosib ehtimollarda.** Har belgi butun sonli bit oladi, shuning uchun 0.99 ehtimolli belgi ham kamida 1 bit: entropiya chegarasidan ancha uzoq. Bunday hollarda belgilarni guruhlab kodlash yoki arifmetik kodlash (arithmetic coding) yaxshiroq.
- **Takrorlanuvchi qismlar bor ma'lumot.** Huffman har belgini alohida ko'radi, "bu satr oldin bo'lgan" kabi takrorni ko'rmaydi. Shu uchun real siqishda (masalan, DEFLATE) avval takrorlarni LZ77 bilan qisqartiriladi, keyin natija Huffman bilan kodlanadi. Takrorlar ko'p bo'lsa Huffman yolg'iz yetarli emas.
- **Oqim bo'yicha chastotalar o'zgarib tursa.** Statik Huffman butun ma'lumotni avval o'qib chiqishni talab qiladi (ikki o'tish). Oqimli yoki o'zgaruvchan chastotali holatda adaptiv variantlar ishlatiladi.
- **Siqish emas, boshqa maqsad.** Narxli birlashtirish (ropes, fayllarni birlashtirish) shaklida masala uchraganda Huffman g'oyasi tanlanadi, lekin daraxt qurilmaydi: ichki tugunlar yig'indisi yetadi (mashq shunday).

## Intervyuda

Huffman intervyuda ikki ko'rinishda keladi. Birinchisi to'g'ridan-to'g'ri: "Huffman daraxtini quring va kodlarni chiqaring". Ikkinchisi yashirin: "bir nechta sonni ketma-ket birlashtiring, har birlashtirish narxi ikki sonning yig'indisi, umumiy narxni minimal qiling". Bu ikkinchisi aynan huffmanCost: "Minimum Cost to Connect Sticks", "Optimal Merge Pattern" nomlari bilan uchraydi. Tanib olish belgisi: "har qadamda ikkitani olib qo'shamiz, narx yig'indi" - heap (47-dars) bilan ikkita eng kichikni ol.

Tayyorlanadigan savollar: nega eng kichik ikkitani olamiz (almashtirish isboti, ikki lemma), murakkablik (O(k log k) heap bilan), nega prefiks xossasi kerak (dekodlash noaniq bo'lmasligi), bitta belgi holati, teng chastotalar. Xatolar: katta chastotalarni birlashtirish, birlashtirilgan tugunni heap'ga qaytarib qo'ymaslik, bitta belgida kod uzunligi 0 chiqishini unutish, narxni belgilar soniga emas, vaznli yig'indiga hisoblash.

## Xulosa

- Prefiks kod: hech bir kod boshqasining boshlanishi emas; u ikkilik daraxt barglariga mos va noaniqliksiz dekodlanadi. Jami narx sum(f_i * d_i) = ichki tugunlar vaznlari yig'indisi.
- Huffman greedy: har qadamda ikkita eng kichik vaznni birlashtiramiz, yig'indini qaytarib qo'yamiz. O(k log k) heap bilan; barglar saralangan bo'lsa ikki navbat bilan birlashtirish O(k).
- To'g'rilik ikki lemmaga tayanadi: eng kichik ikki belgi optimal daraxtda eng chuqur qo'shni barglar (almashtirish isboti), birlashtirgandan keyin qolgan masala xuddi shunday tipda (cost(T) = cost(T') + f_x + f_y).
- Teng chastotalarda tie-break daraxtni o'zgartirishi mumkin, jami narxni emas. Dekoder uchun daraxt yoki kod uzunliklari oqim bilan birga saqlanadi.
- Huffman belgi-belgi kodlash uchun optimal va H <= L < H + 1; butun bit cheklovi va takrorlarni ko'rmasligi uning chegarasi, shuning uchun real formatlar uni LZ77 bilan birga ishlatadi.
