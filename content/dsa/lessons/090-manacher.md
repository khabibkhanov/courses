---
n: 90
slug: manacher
title: "Palindromlar va Manacher algoritmi"
summary: "Palindromlar: markazdan kengaytirishning O(n^2) narxi, har bir markaz uchun radius massivi, toq va juft palindromlarni birlashtiruvchi separator usuli, Manacher algoritmining ko'zgu (mirror) g'oyasi va uch holati, qo'lda jadval, O(n) isboti, eng uzun palindrom va barcha palindrom substring'lar soni."
duration: 65
sources:
  - id: manacher
    note: "Manacher maqolasi: palindromlarni chiziqli vaqtda topish g'oyasi (maqolaning o'z masalasi eng qisqa boshlang'ich palindrom; bu darsdagi har bir markaz uchun radius massivi uning keng tarqalgan umumlashmasi)"
  - id: cp-algo
    note: "Manacher algoritmi maqolasi: toq va juft palindromlar uchun d1 va d2 massivlari, o'ng chegaradagi palindrom (l, r) va ko'zgu pozitsiyasidan foydalanish, O(n) tahlili"
  - id: cph
    note: "String algorithms bobi (satr xeshi, Z-algoritm): bu darsdagi xesh va binary search yo'li alternativasi uchun asos. Bob raqami keltirilmaydi"
quiz:
  - q: "s = \"abab\" uchun separatorli satr t = \"#a#b#a#b#\" va Manacher radiuslari p = [0, 1, 0, 3, 0, 3, 0, 1, 0]. p[5] = 3 nimani anglatadi?"
    options:
      - "t da 5-belgidan keyin 3 ta belgi turibdi"
      - "s[2] = 'a' markazli uzunligi 3 bo'lgan palindrom bor: s[1..3] = \"bab\""
      - "s da jami uchta palindrom bor"
      - "s[2] markazli uzunligi 7 bo'lgan palindrom bor: t da 2 * 3 + 1 belgi"
    answer: 1
    explain: "p[i] - t da i markazli eng katta palindromning radiusi, bu esa asl satrdagi palindrom uzunligiga teng. t[5] = 'a' (s[2]) markazli palindrom s[1..3] = \"bab\" va uning uzunligi 3. Uzunlik 7 degan talqin t dagi uzunlikni (2p + 1) asl satrdagi uzunlik bilan adashtiradi: asl satrda palindrom uzunligi aynan p. Bitta markazdagi palindromlar soni esa ceil(p / 2)."
  - q: "Nega Manacher algoritmida asl satr belgilari orasiga separator qo'yamiz (yoki toq va juft palindromlar uchun ikkita massiv saqlaymiz)?"
    options:
      - "Separator ishlatilsa p massivi qisqaradi va algoritm kamroq xotira sarflaydi"
      - "Separator tasodifiy belgi mosliklarini to'sib, kengaytirishni tezlashtiradi"
      - "Juft palindrom markazi belgilar orasida: separator uni belgiga aylantiradi"
      - "Separator har bir palindromni alifbo tartibida saqlashga imkon yaratib beradi"
    answer: 2
    explain: "\"abba\" ning markazi ikkita b orasida, ya'ni biror belgi emas. Separatorlar bilan \"#a#b#b#a#\" da markaz '#' belgisi bo'lib qoladi va juft palindromlar toq palindromlar kabi ko'riladi. Satr uzunligi 2n + 1 ga ortadi, shuning uchun xotira kamaymaydi, qidiruv ham tezlashmaydi: bu faqat soddalashtirish."
  - q: "Katta palindrom markazi c = 5, o'ng chegarasi r = 8 (t uzunligi 9). i = 7 uchun ko'zgu j = 2c - i = 3, p[3] = 3. p[7] nechaga teng bo'ladi (qo'shimcha taqqoslash kerak emas)?"
    options:
      - "1: r - i = 1, ko'zgu palindromi chegaradan chiqadi"
      - "3: p[7] ko'zgudagi p[3] dan aynan nusxa olinadi"
      - "0: i = 7 quti ichida, yangi radius 0 dan boshlanadi"
      - "4: p[3] + 1, chunki chegara yana bitta belgi beradi"
    answer: 0
    explain: "Ko'zgu faqat katta palindrom ichida ishonchli. p[3] = 3 > r - i = 1, ya'ni j atrofidagi palindrom katta palindromning chap chegarasidan chiqib ketadi. Katta palindromning maksimalligi (t[L - 1] != t[r + 1]) bilan birga bu p[i] = r - i ni beradi. Oddiy p[i] = p[j] nusxalash 3 beradi va xato: t[7] atrofida r dan keyin belgi yo'q."
  - q: "Manacher'ning umumiy vaqti nega O(n), holbuki har i uchun while kengaytirish sikli bor?"
    options:
      - "Chunki p massivi o'sib boradi va while sikli oldingi qiymatdan davom etib, tez tugaydi"
      - "Chunki while kengaytirish butun satr bo'yicha jami atigi bir necha marta ishga tushadi"
      - "Chunki har muvaffaqiyatli kengaytirish r ni suradi, muvaffaqiyatsizi har i da bittadan"
      - "Chunki ko'zgu qiymati har doim aniq javob berib, kengaytirishga amalda ehtiyoj qolmaydi"
    answer: 2
    explain: "Kengaytirish r dan boshlanadi yoki hech narsa topmaydi, shuning uchun har bir muvaffaqiyatli qadam r ni bittaga suradi. r 0 dan |t| = 2n + 1 gacha o'sishi mumkin. Boshqa variantlar noto'g'ri: ko'zgu har doim aniq emas (chekka holatda kengaytirish kerak), p tartiblanmagan. Bu amortizatsiya (5-dars), Z-function (89-dars) bilan bir xil argument."
  - q: "s = \"aaa\" ning barcha palindromik substring'lari (pozitsiya bo'yicha, takrorlar bilan) soni nechta? (t = \"#a#a#a#\", p = [0, 1, 2, 3, 2, 1, 0])"
    options:
      - "3: faqat bir belgili palindromlar sanaladi"
      - "4: a, aa, aaa va bo'sh satr ham sanaladi"
      - "9: p massividagi radiuslar yig'indisiga teng"
      - "6: a (3 marta), aa (2 marta), aaa (1 marta)"
    answer: 3
    explain: "Markaz i da p[i] radiusli palindrom bo'lsa, shu markazda ceil(p[i] / 2) ta palindrom bor (uzunliklari p, p - 2, ... gacha). Yig'indi: 0 + 1 + 1 + 2 + 1 + 1 + 0 = 6. Bu 3 + 2 + 1 = n(n + 1)/2. Darsda a^n da n(n + 1)/2 ta palindromik substring chiqdi."
  - q: "Manacher eng uzun palindromik substring'ni topadi. Eng uzun palindromik subsequence (ketma-ket bo'lishi shart emas) uchun u mos keladimi?"
    options:
      - "Ha: subsequence substring'ning umumlashmasi, shuning uchun radiuslar unga ham yetadi"
      - "Yo'q: u faqat ketma-ket belgilarni ko'radi, subsequence uchun esa O(n^2) DP kerak bo'ladi"
      - "Ha: '#' separator o'rniga bo'sh joy olinsa, tashlab ketiladigan belgilar ham qamraladi"
      - "Yo'q: subsequence ta'rifi bo'yicha palindrom bo'la olmaydi, shuning uchun masala yo'q"
    answer: 1
    explain: "Manacher markaz atrofida ketma-ket belgilar mosligini kengaytiradi. Subsequence'da belgilar orasidan o'tkazib yuborish mumkin, shuning uchun markaz tushunchasi ishlamaydi va masala DP bilan (satr va uning teskarisining eng uzun umumiy subsequence'i) yechiladi. 'Ha' javoblari substring va subsequence'ni adashtiradi. Subsequence palindrom bo'la olmaydi degan fikr ham noto'g'ri."
task:
  title: "Palindromik substring'lar soni"
  prompt: |
    `countPalindromes(s)` funksiyasini yozing. U s satrining ketma-ket (substring) va palindrom bo'lgan bo'laklari sonini qaytarsin. Bir xil matnli bo'laklar turli pozitsiyalarda turgan bo'lsa, alohida sanaladi.

    Cheklovlar: 0 <= s.length <= 200000. Natija 2^53 dan kichik. Vaqt: O(n). Bo'sh satr uchun 0.

    Misollar:
    - `countPalindromes("abc")` -> `3`
    - `countPalindromes("aaa")` -> `6` (a, a, a, aa, aa, aaa)
    - `countPalindromes("abba")` -> `6` (a, b, b, a, bb, abba)
  lang: ts
  starter: |
    function countPalindromes(s: string): number {
      // Hozir faqat bir belgili palindromlarni sanaydi
      return s.length;
    }

    console.log(countPalindromes("aaa"));
  solution: |
    function countPalindromes(s: string): number {
      const n = s.length;
      const t: (string | null)[] = [null];
      for (let i = 0; i < n; i++) {
        t.push(s[i]);
        t.push(null);
      }
      const m = t.length;
      const p: number[] = new Array(m).fill(0);
      let c = 0;
      let r = 0;
      let total = 0;
      for (let i = 0; i < m; i++) {
        let k = 0;
        if (i < r) k = Math.min(r - i, p[2 * c - i]);
        while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] === t[i + k + 1]) k++;
        p[i] = k;
        if (i + k > r) {
          c = i;
          r = i + k;
        }
        total += Math.ceil(k / 2);
      }
      return total;
    }

    console.log(countPalindromes("aaa"));
  solutionNotes: |
    - Belgilar orasiga (va chetlariga) bo'sh belgi (null) qo'yamiz: t uzunligi 2n + 1, shuning uchun toq va juft palindromlar bir xil ko'riladi. null s ning belgisi bilan hech qachon to'qnashmaydi.
    - Manacher: p[i] - t da i markazli palindrom radiusi (asl satrdagi palindrom uzunligiga teng). O'ng chegaradagi palindrom markazi c va o'ng chegarasi r; i < r bo'lsa p[i] ni ko'zgu p[2c - i] dan, r - i bilan cheklab boshlaymiz, so'ng kengaytiramiz.
    - Markaz i dagi palindromlar soni ceil(p[i] / 2): toq markazda uzunliklar 1, 3, ..., p, juft markazda 2, 4, ..., p. Barcha markazlar yig'indisi javob.
    - Vaqt O(n) (r kamaymaydi), xotira O(n). a^n da javob n(n + 1)/2 va naive markazdan kengaytirish O(n^2) bo'lardi.
    - Nozik joylar: bo'sh satr (t = [null], javob 0), natijaning kattaligi (n = 200000 da ~ 2 * 10^10, Number'da aniq).
  checklist:
    - "Bo'sh satr uchun 0 qaytadi"
    - "'abc' -> 3, 'aaa' -> 6, 'abba' -> 6"
    - "Juft va toq palindromlar ikkalasi ham sanaladi"
    - "Kichik satrlarda brute force bilan bir xil"
    - "a^100000 da O(n) vaqtda 5000050000 qaytaradi"
---

## Muammo

Palindrom - oldidan ham, orqasidan ham bir xil o'qiladigan satr: `kayak`, `abba`. Bu intervyu va amaliy masalalarda tez-tez uchraydi: matndagi eng uzun palindromik bo'lakni topish, DNK ketma-ketligida teskari-komplementar simmetriyalarni izlash, satrni eng kam bo'laklarga bo'lib har bir bo'lak palindrom bo'lishini ta'minlash. Asosiy kerakli narsa: satrning har bir pozitsiyasida u yerdan o'sib chiqadigan palindrom qanchalik katta.

Hamma substring'ni tekshirish n^2 ta bo'lak, har birini O(n) da: O(n^3). Aqlliroq usul: palindromning markazi bor, uni markazdan tashqariga qarab kengaytiramiz. Markaz n ta belgi (toq uzunlik) va n - 1 ta belgilar orasi (juft uzunlik, masalan `abba` ning markazi ikkita b orasida): jami 2n - 1 ta. Har markazdan chap va o'ng belgilar teng bo'lguncha kengaytiramiz.

```ts run
function expandAround(s: string): { count: number; comparisons: number; longest: string } {
  let count = 0;
  let comparisons = 0;
  let longest = "";
  const n = s.length;
  for (let center = 0; center < 2 * n - 1; center++) {
    let left = center >> 1;
    let right = left + (center & 1);
    while (left >= 0 && right < n) {
      comparisons++;
      if (s[left] !== s[right]) break;
      count++;
      if (right - left + 1 > longest.length) longest = s.slice(left, right + 1);
      left--;
      right++;
    }
  }
  return { count, comparisons, longest };
}

for (const n of [500, 1000, 2000]) {
  const r = expandAround("a".repeat(n));
  console.log(`n=${n} palindromlar=${r.count} taqqoslash=${r.comparisons}`);
}
const sample = expandAround("xabbaxyz");
console.log(`${sample.longest} ${sample.count} ${sample.comparisons}`);
```

```text
n=500 palindromlar=125250 taqqoslash=125250
n=1000 palindromlar=500500 taqqoslash=500500
n=2000 palindromlar=2001000 taqqoslash=2001000
xabbax 11 23
```

Tasodifiy matnda har markazdan kengaytirish tez to'xtaydi: 8 belgili `xabbaxyz` da 23 ta taqqoslash, eng uzun palindrom `xabbax`. Lekin a^n da hamma markaz uchun kengaytirish chegaragacha davom etadi va taqqoslashlar soni n(n + 1)/2 ga teng: n 500 dan 2000 ga oshganda 125 250 dan 2 001 000 gacha, ya'ni Theta(n^2). Bunda palindrom substring'larning o'zi n(n + 1)/2 ta: ularni sanab chiqishning o'zi kvadratik, shuning uchun javobni ixcham ko'rinishda saqlash kerak. Manacher algoritmi (Glenn Manacher, 1975) buni O(n) da bajaradi.

## Asosiy g'oya

### Radius massivi

Bir markazli palindromlar ketma-ketlik hosil qiladi: uzunligi 5 bo'lgan palindromning o'rtasidagi 3 belgisi ham palindrom, uning o'rtasidagi 1 belgisi ham. Shuning uchun markaz bo'yicha faqat eng katta palindromni eslab qolish yetarli: qolganlari uni qisqartirish bilan olinadi. 2n - 1 ta markaz uchun 2n - 1 ta son: palindromlarning hammasi ixcham saqlanadi (a^n da n(n + 1)/2 ta palindrom 2n - 1 ta songa sig'adi).

Toq va juft markazlarni birlashtirish uchun satrning har belgisi orasiga va ikki chetiga separator qo'yamiz: `abab` dan `#a#b#a#b#` hosil bo'ladi (uzunligi 2n + 1). Endi har palindromning markazi t da bitta belgi: toq palindromniki - asl belgi, juftniki - `#`. Radius p[i]: t[i - p[i] .. i + p[i]] palindrom bo'lgan eng katta p. Muhim fakt: t dagi radius asl satrdagi palindrom uzunligiga teng. Sabab: t da palindrom har ikki chetida `#` bilan tugaydi, asl belgilari esa p tadan iborat. Masalan `aba` uchun markazi `b`, p = 3.

### Ko'zgu

i markazning p[i] sini topayotganimizda bizda bir narsa oldingi hisobdan ma'lum: eng o'ngga yetgan palindrom. Uning markazi c, o'ng chegarasi r = c + p[c], chap chegarasi L = c - p[c]. Agar i < r bo'lsa, i bu palindrom ichida. Palindrom simmetrik, shuning uchun i atrofi j = 2c - i atrofining aksi: ikkala markazda ham chap-o'ng belgilar bir xil joylashgan. Demak p[i] kamida min(p[j], r - i) (r - i - i dan o'ng chegaragacha masofa: undan ortig'ini simmetriya kafolatlamaydi).

Uch holat (z-function'ning uch holatiga o'xshash):

1. **Ichki (p[j] < r - i).** j atrofidagi palindrom katta palindrom ichida to'liq, uni to'xtatgan mos kelmaslik ham ichida: bu mos kelmaslik i atrofida ham aks etadi. p[i] = p[j], kengaytirishga hojat yo'q.
2. **Kesilgan (p[j] > r - i).** j atrofidagi palindrom chap chegara L dan chiqib ketadi. U holda p[i] aynan r - i bo'ladi (pastda isbot). Kengaytirish kerak emas.
3. **Chekka (p[j] = r - i).** j atrofidagi palindrom aynan L da tugaydi. r dan keyingi belgilar haqida hech narsa bilmaymiz: p[i] = r - i dan boshlab kengaytiramiz.

i >= r bo'lsa, ma'lumot yo'q: noldan kengaytiramiz. Kengaytirgandan keyin i + p[i] > r bo'lsa, eng o'ngdagi palindromni yangilaymiz: c = i, r = i + p[i].

### Qo'lda: s = "abab"

t = `#a#b#a#b#` (indekslar 0..8), p ning hisobi:

| i | t[i] | c, r (oldin) | holat | boshlang'ich k | kengaytirish | p[i] | c, r (keyin) |
|---|------|--------------|-------|----------------|--------------|------|--------------|
| 0 | # | 0, 0 | i >= r | 0 | chap chegara tugadi | 0 | 0, 0 |
| 1 | a | 0, 0 | i >= r | 0 | t[0] = t[2] = # mos, keyin chegara | 1 | 1, 2 |
| 2 | # | 1, 2 | i >= r | 0 | t[1] = a, t[3] = b farq | 0 | 1, 2 |
| 3 | b | 1, 2 | i >= r | 0 | t[2] = t[4], t[1] = t[5], t[0] = t[6] mos, keyin chegara | 3 | 3, 6 |
| 4 | # | 3, 6 | ichki: j = 2, p[2] = 0 < r - i = 2 | 0 | t[3] = b, t[5] = a farq | 0 | 3, 6 |
| 5 | a | 3, 6 | chekka: j = 1, p[1] = 1 = r - i = 1 | 1 | t[3] = t[7], t[2] = t[8] mos, keyin chegara | 3 | 5, 8 |
| 6 | # | 5, 8 | ichki: j = 4, p[4] = 0 < 2 | 0 | t[5] = a, t[7] = b farq | 0 | 5, 8 |
| 7 | b | 5, 8 | kesilgan: j = 3, p[3] = 3 > r - i = 1 | 1 | t[5] = a, t[9] yo'q: chegara | 1 | 5, 8 |
| 8 | # | 5, 8 | i >= r | 0 | t[7] = b, t[9] yo'q: chegara | 0 | 5, 8 |

Natija `p = [0, 1, 0, 3, 0, 3, 0, 1, 0]`. Eng katta radius 3: `aba` (i = 3, ya'ni s[0..2]) va `bab` (i = 5, ya'ni s[1..3]). Asl satrdagi boshlanish pozitsiyasi (i - p[i]) / 2. i = 5 da p[5] = 3 kengaytirishning bir qismi ko'zgudan keldi (k = 1), qolgan ikki qadam yangi taqqoslash. i = 7 da ko'zgu p[3] = 3 ni berar edi, lekin quti ikkinchi belgidan keyin tugaydi: javob 1.

## Chuqurroq: to'g'rilik va O(n)

### Nega uch holat to'g'ri

Katta palindrom [L, r] va j = 2c - i, i < r bo'lsin. d = r - i deymiz. Muhim: j - d = L (chunki j - d = 2c - i - r + i = 2c - r = L).

Ichki holat. p[j] < d bo'lsa, j atrofidagi palindrom [j - p[j], j + p[j]] qutining ichida (j - p[j] > L). Simmetriya bilan uni to'xtatgan juft t[j - p[j] - 1] != t[j + p[j] + 1] belgilar ham ichkarida va i atrofida ularning aksi turibdi: t[i + p[j] + 1] != t[i - p[j] - 1]. Demak p[i] = p[j].

Kesilgan holat. p[j] > d bo'lsa, j atrofidagi palindrom L ni ham o'z ichiga oladi va t[L - 1] ni ham: t[L - 1] = t[j + d + 1] (chunki L - 1 = j - d - 1 ning j-simmetrik belgisi j + d + 1). j + d + 1 qutining ichida va uning c-ko'zgusi i - d - 1. Demak t[L - 1] = t[i - d - 1]. Katta palindrom [L, r] maksimal, ya'ni t[L - 1] != t[r + 1] (yoki biri satrdan tashqarida). t[r + 1] = t[i + d + 1], demak t[i - d - 1] != t[i + d + 1]: i atrofidagi palindrom d dan kattaga o'sa olmaydi. p[i] = d.

Chekka holat. p[j] = d bo'lsa, j atrofidagi palindrom aynan L da tugaydi; i atrofida r gacha mos kelish kafolatli, undan keyin noma'lum: shu yerdan kengaytiramiz.

### Vaqt: amortizatsiya

Kengaytirish hamma holatda i + k > r bo'lgan nuqtadan boshlanadi yoki bir marta taqqoslab to'xtaydi. Har bir muvaffaqiyatli taqqoslash i + p[i] ni, ya'ni r ning potentsial yangi qiymatini bittaga oshiradi. r kamaymaydi va |t| = 2n + 1 dan oshmaydi: jami muvaffaqiyatli taqqoslashlar 2n + 1 dan ko'p emas. Muvaffaqiyatsiz taqqoslash har markazda ko'pi bilan bitta: yana 2n + 1. Umuman O(n), xotira O(n). Bu 89-darsdagi Z-function argumentining aynan o'zi, faqat quti o'rniga palindrom turibdi (amortizatsiya: 5-dars).

### Javobni o'qish

- **Eng uzun palindrom.** Maksimal p[i] ni topamiz: uzunligi p[i], boshlanishi (i - p[i]) / 2 (butun bo'linish aniq: i - p[i] har doim juft).
- **Palindromik substring'lar soni.** Markaz i da uzunliklari p[i], p[i] - 2, ... bo'lgan ceil(p[i] / 2) ta palindrom (toq markazda 1, 3, ..., p; juft markazda 2, 4, ..., p). Hamma markazlar bo'yicha yig'indi.
- **Berilgan oraliq palindrommi?** s[a..b] palindrom bo'lishi uchun markaz i = a + b + 1 (t da) va p[i] >= b - a + 1.

### Chekka holatlar

- **Separator belgisi.** Satrda `#` uchrashi mumkin. Shuning uchun kodda separator o'rniga `null` ishlatamiz: u hech qanday belgi bilan teng emas, faqat boshqa separator bilan.
- **Bo'sh satr.** t = [null], p = [0]: javob 0.
- **Teng uzunlikdagi bir nechta eng uzun palindrom.** Algoritm birinchisini (eng chapdagini) topadi, agar taqqoslashda `>` ishlatilsa.
- **Alternativa.** Separatorsiz variantda toq va juft palindromlar uchun ikki massiv (d1 va d2) saqlanadi: g'oya bir xil, kod uzunroq. Xesh bilan ham yechish mumkin: oldinga va teskari xeshni solishtirib har markaz uchun binary search qilsak O(n log n) (88-dars), lekin ehtimoliy.

## Misol: Manacher, eng uzun palindrom va tekshiruv

```ts run
function manacher(s: string): number[] {
  const t: (string | null)[] = [null];
  for (const ch of s) {
    t.push(ch);
    t.push(null);
  }
  const m = t.length;
  const p: number[] = new Array(m).fill(0);
  let c = 0;
  let r = 0;
  for (let i = 0; i < m; i++) {
    let k = 0;
    if (i < r) k = Math.min(r - i, p[2 * c - i]);
    while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] === t[i + k + 1]) k++;
    p[i] = k;
    if (i + k > r) {
      c = i;
      r = i + k;
    }
  }
  return p;
}

function longestPalindrome(s: string): string {
  if (s.length === 0) return "";
  const p = manacher(s);
  let best = 0;
  for (let i = 1; i < p.length; i++) if (p[i] > p[best]) best = i;
  const start = (best - p[best]) / 2;
  return s.slice(start, start + p[best]);
}

function countPalindromesSlow(s: string): number {
  let count = 0;
  for (let i = 0; i < s.length; i++) {
    for (let j = i; j < s.length; j++) {
      let ok = true;
      for (let a = i, b = j; a < b; a++, b--) {
        if (s[a] !== s[b]) {
          ok = false;
          break;
        }
      }
      if (ok) count++;
    }
  }
  return count;
}

console.log(manacher("abab").join(" "));
console.log(manacher("abaab").join(" "));
console.log(longestPalindrome("xabbaxyz"), longestPalindrome("abacdfgdcaba"), JSON.stringify(longestPalindrome("")));

let seed = 31;
function nextInt(limit: number): number {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return (seed >>> 16) % limit;
}
let different = 0;
for (let round = 0; round < 300; round++) {
  let s = "";
  const length = nextInt(14);
  for (let i = 0; i < length; i++) s += "ab"[nextInt(2)];
  const p = manacher(s);
  let total = 0;
  for (const radius of p) total += Math.ceil(radius / 2);
  if (total !== countPalindromesSlow(s)) different++;
}
console.log("farq qilgan holatlar: " + different);

const big = manacher("a".repeat(100000));
let bigTotal = 0;
for (const radius of big) bigTotal += Math.ceil(radius / 2);
console.log("a x 100000: " + bigTotal);
```

```text
0 1 0 3 0 3 0 1 0
0 1 0 3 0 1 4 1 0 1 0
xabbax aba ""
farq qilgan holatlar: 0
a x 100000: 5000050000
```

Birinchi qator qo'lda jadvalimizdagi `p` ga mos. `abaab` uchun `p[6] = 4`: markaz ikkita `a` orasida, palindrom `baab` (juft markaz separator `#` bilan). Eng uzun palindrom `xabbaxyz` da `xabbax`, `abacdfgdcaba` da esa `aba` (ikkita teng uzunlikdagi `aba` bor, algoritm chap tomondagisini topadi; matni ikkalasida bir xil). 300 tasodifiy satrda ceil(p / 2) yig'indisi uch sikllik brute force bilan bir xil. n = 100 000 da hisob bir zumda tugaydi va n(n + 1)/2 = 5 000 050 000 chiqadi.

### Mashq: palindromik substring'lar soni

`countPalindromes(s)` - s ning palindrom bo'lgan substring'lari soni (pozitsiya bo'yicha). Starter hozir s.length ni qaytaradi: faqat bir belgili palindromlarni sanaydi.

```ts run
function countPalindromes(s: string): number {
  // Hozir faqat bir belgili palindromlarni sanaydi
  return s.length;
}

console.log(countPalindromes("aaa"));
```

```ts test
function brute(s: string): number {
  let count = 0;
  for (let i = 0; i < s.length; i++) {
    for (let j = i; j < s.length; j++) {
      let ok = true;
      for (let a = i, b = j; a < b; a++, b--) {
        if (s[a] !== s[b]) {
          ok = false;
          break;
        }
      }
      if (ok) count++;
    }
  }
  return count;
}
check("bo'sh satr: 0", () => countPalindromes("") === 0);
check("bitta belgi: 1", () => countPalindromes("a") === 1);
check("abc -> 3", () => countPalindromes("abc") === 3);
check("aaa -> 6", () => countPalindromes("aaa") === 6);
check("juft palindrom: abba -> 6", () => countPalindromes("abba") === 6);
check("toq va juft aralash: abaab -> 8", () => countPalindromes("abaab") === 8);
check("barcha ikkilik satrlar (uzunlik <= 10) brute force bilan bir xil", () => {
  for (let len = 0; len <= 10; len++) {
    for (let mask = 0; mask < 1 << len; mask++) {
      let s = "";
      for (let b = 0; b < len; b++) s += (mask >> b) & 1 ? "b" : "a";
      if (countPalindromes(s) !== brute(s)) return false;
    }
  }
  return true;
});
check("'#' belgisi satrda bo'lsa ham to'g'ri: a#a -> 4", () => countPalindromes("a#a") === 4);
check("a x 100000 -> n(n + 1)/2 = 5000050000, tez", () => countPalindromes("a".repeat(100000)) === 5000050000);
```

## Qachon qo'llamaslik kerak

- **Faqat bir-ikki qisqa satr.** Markazdan kengaytirish (yuqoridagi `expandAround`) o'qilishi oson va tasodifiy matnda tez; qisqa satr (yuzlab belgi) uchun Manacher'ning murakkabroq kodi ortiqcha. Eng yomon holat (takrorlanuvchi satr) kutilsa, Manacher.
- **Subsequence, ya'ni ketma-ket bo'lmagan palindrom.** Manacher substring uchun. Eng uzun palindromik subsequence yoki satrni eng kam bo'laklarga palindromlarga bo'lish dinamik dasturlash masalalari (O(n^2)).
- **Bir nechta xato bilan palindrom.** "k ta belgini o'zgartirib palindrom qilish" kabi masalalarda mos kelish xato bilan: xesh bilan binary search (88-dars) yoki DP qulayroq.
- **Ko'p so'rov: [a, b] palindrommi?** Manacher bir marta O(n) da hamma markazni beradi va har so'rovni O(1) da javoblaydi: bu yerda to'g'ri tanlov. Lekin satr o'zgarib tursa, massiv qayta hisoblanadi.
- **Unicode.** s[i] UTF-16 code unit. Surrogate pair'li satrda palindromni code point bo'yicha tekshirish uchun avval `Array.from(s)` bilan ajratib oling (13-dars).

## Intervyuda

Palindrom masalalari intervyuda juda mashhur. Tipik ro'yxat: "Longest Palindromic Substring" (markazdan kengaytirish O(n^2) odatda yetarli, Manacher bonus sifatida), "Palindromic Substrings" (aynan bu darsdagi mashq), "Valid Palindrome" (ikki pointer, 10-dars), "Shortest Palindrome" (prefiks-funksiya yoki Manacher), "Palindrome Partitioning" (backtracking, 34-dars), "Longest Palindromic Subsequence" (DP).

Tanib olish belgisi: "ketma-ket", "markaz" yoki "ko'zgu simmetriya". Ko'pincha markazdan kengaytirish yetarli: uning O(n^2) va O(1) xotira ekanini ayting, a^n eng yomon holat deb ko'rsating, so'ng Manacher g'oyasini ayting (ko'zgu va o'ng chegara). Ko'p xatolar: juft markazlarni unutish (faqat 2n - 1 ning yarmi); satrda separator belgisi uchrashi; `i - p[i]` ni 2 ga bo'lishni unutish (t va s indekslari farq qiladi); ko'zgu natijasini r - i bilan cheklamaslik (qutidan tashqaridagi belgilar haqida ma'lumot yo'q).

## Xulosa

- Palindrom markazga ega; 2n - 1 ta markaz bor (toq va juft). Markazdan kengaytirish O(n^2): a^n da n(n + 1)/2 taqqoslash.
- Separator bilan satr 2n + 1 ga cho'ziladi va hamma palindromlar toq bo'ladi; radius p[i] asl satrdagi palindrom uzunligiga teng.
- Manacher ko'zgudan foydalanadi: eng o'ngdagi palindrom (c, r) ichida p[i] ni p[2c - i] dan, r - i bilan cheklab oladi. Ichki holatda p[2c - i] aniq, kesilganda r - i aniq, chekkada kengaytiriladi.
- r kamaymaydi: jami taqqoslashlar 2(2n + 1) dan oshmaydi, vaqt va xotira O(n).
- Eng uzun palindrom: max p[i], boshlanish (i - p[i]) / 2. Palindromik substring'lar soni: p[i] ning ceil(p[i] / 2) yig'indisi.
- Manacher substring uchun, subsequence uchun emas; qisqa satrda markazdan kengaytirish yetarli.
