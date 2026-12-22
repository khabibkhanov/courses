---
n: 7
slug: invariant-induksiya
title: "To'g'rilikni isbotlash: loop invariant va induksiya"
summary: "Algoritm to'g'ri ekanini sinab ko'rishdan tashqari isbotlash: loop invariant (initialization, maintenance, termination), loop variant bilan to'xtashni asoslash, matematik va kuchli induksiya, rekursiv algoritmlar to'g'riligi, yarim ochiq oraliqlar bilan off-by-one xatolarini yo'qotish va uch hududli invariant (Dutch national flag) misoli."
duration: 55
sources:
  - id: clrs
    note: "2.1 bo'limi (Insertion sort): loop invariant va uning uch xossasi (initialization, maintenance, termination) bilan to'g'rilikni isbotlash"
  - id: erickson
    note: "Rekursiya bobi: rekursiv algoritmning to'g'riligini induksiya (jumladan kuchli induksiya) bilan isbotlash"
  - id: skiena
    note: "1-bob (Introduction to Algorithm Design): algoritmning to'g'riligi haqida mulohaza, noto'g'rilikni counterexample bilan ko'rsatish, induksiya va rekursiya"
quiz:
  - q: "Eng katta qiymatni topuvchi sikl let best = 0; for (const x of arr) if (x > best) best = x; invariant 'best = arr[0..i-1] ning maksimumi' bo'yicha qaysi xossada yiqiladi?"
    options:
      - "Maintenance: x > best bo'lganda best noto'g'ri elementga yangilanadi"
      - "Termination: for...of sikli manfiy sonli massivda to'xtamay qoladi"
      - "Initialization: hamma element manfiy bo'lsa best = 0 massivda yo'q"
      - "Hech qaysi: 0 har qanday massiv maksimumi uchun xavfsiz boshlanish"
    answer: 2
    explain: "Invariant sikl boshida (i = 0) ham rost bo'lishi kerak. Bo'sh prefiksning maksimumi yo'q (u -Infinity yoki aniqlanmagan), 0 esa massivda umuman bo'lmasligi mumkin: [-5, -2, -9] da javob 0, bu elementlar orasida yo'q. Maintenance to'g'ri (x > best bo'lsa yangilash), lekin boshlang'ich qiymat noto'g'ri bo'lgani uchun invariant tugaganda ham noto'g'ri qiymatni beradi. To'g'ri variant best = arr[0] va i = 1 dan boshlash."
  - q: "Dutch national flag sikli (low, mid, high) da arr[mid] === 2 bo'lganda arr[mid] va arr[high] almashtiriladi va high kamayadi. Nega mid bu holda oshmaydi?"
    options:
      - "Chunki high kamayganda mid unga nisbatan o'z-o'zidan oldinga siljigan bo'ladi"
      - "Chunki high'dan kelgan element hali ko'rilmagan, uni tekshirish kerak"
      - "Chunki 2 lar o'rta qismga tegishli va mid aynan ularning boshini belgilab turadi"
      - "Chunki bu holda mid oshirilsa, u massiv chegarasidan chiqib ketishi mumkin"
    answer: 1
    explain: "[mid, high] oralig'i hali ko'rilmagan elementlar. arr[high] ning qiymati noma'lum edi: almashtirishdan keyin u mid pozitsiyasiga tushdi va hali tekshirilmagan. mid ni oshirsak, 'low..mid-1 da 0 yoki 1' invariantini buzamiz (u yerda 2 yoki 0 qolib ketishi mumkin). Holat 0 da esa arr[low] allaqachon ko'rilgan 1 (yoki low = mid), shuning uchun u yerda mid xavfsiz oshadi."
  - q: "Induksiya 'isboti': 'n ta ot bo'lsa, hammasi bir rangda'. Baza n = 1. Qadam: n ta otdan birini olib tashlasak qolgan n - 1 tasi bir rangda, boshqasini olib tashlasak yana shunday, ikki guruh kesishadi, demak hammasi bir rangda. Xato qayerda?"
    options:
      - "n = 2 da ikki guruh kesishmaydi: induksiya qadami shu yerda uziladi"
      - "Baza n = 1 noto'g'ri: bitta otning rangini o'zi bilan solishtirib bo'lmaydi"
      - "Induksiya faraziyasi n - 1 ta otga emas, n + 1 ta otga yozilishi kerak edi"
      - "Isbot to'g'ri, xato faqat amalda otlar har xil rangda bo'lishidadir"
    answer: 0
    explain: "n = 2 da ikkala 1 elementli guruh kesishmaydi, shuning uchun 'umumiy ot orqali ranglar teng' deb bo'lmaydi. Induksiya zanjiri n = 1 dan n = 2 ga o'ta olmaydi, ya'ni qadam n = 2 da yopilmaydi. Induksiyada baza va qadam birga zanjirni tashkil qiladi: qadamning har bir n uchun ishlashi (kichik n lar ham) tekshirilishi kerak."
  - q: "Quyidagi sikl for (let i = 0; i !== n; i += 2) body(); n = 5 da qanday ishlaydi va qaysi xossa buziladi?"
    options:
      - "5 marta ishlaydi: i = 5 bo'lganda shart yolg'on va sikl tugaydi"
      - "Initialization buziladi: i = 0 dan boshlansa, 5 ta element qamrab olinmaydi"
      - "Maintenance buziladi: i juft bo'lgani uchun body() noto'g'ri holatda ishlaydi"
      - "Termination buziladi: i hech qachon 5 bo'lmaydi, shuning uchun sikl cheksiz"
    answer: 3
    explain: "Termination uchun sikl o'zgaruvchisidan manfiy bo'lmagan butun son (variant) tuzib, uning har iteratsiyada kamayishi va 0 dan pastga tushmasligini ko'rsatish kerak. Bu yerda n - i 5, 3, 1, -1, ... : 0 dan o'tib ketadi va i !== n sharti hech qachon yolg'on bo'lmaydi. Sharti i < n bo'lganda variant n - i > 0 va sikl to'xtaydi. Tenglik o'rniga tengsizlik ishlating."
  - q: "Quyidagi invariantlardan qaysi biri 'sum = arr[0..i-1] yig'indisi' sikli to'g'riligini isbotlash uchun foydali?"
    options:
      - "'i >= 0': har doim rost, lekin natija haqida hech narsa demaydi"
      - "'sum >= 0': massivda manfiy sonlar bo'lishi mumkin"
      - "'sum = arr[0] + ... + arr[i - 1]' (i = n bo'lganda sikl tugaydi)"
      - "'sum = i'"
    answer: 2
    explain: "Yaxshi invariant ikki shartni bajaradi: sikl boshida va har iteratsiyada rost, hamda chiqish shartidan (i = n) keyin kerakli natijani (sum = hamma elementlar yig'indisi) beradi. 'i >= 0' rost, lekin natija haqida hech narsa bermaydi (zaif invariant). 'sum >= 0' manfiy sonlarda noto'g'ri, 'sum = i' esa umuman noto'g'ri."
  - q: "binary search tipidagi siklda 'lo' va 'hi' ni yarim ochiq oraliq [lo, hi) sifatida yuritish off-by-one xatolarini kamaytiradi. Bu oraliqning bo'shligi qanday ifodalanadi va nega qulay?"
    options:
      - "lo > hi bo'lsa bo'sh: hi ham kirgani uchun uzunlik hi - lo + 1 bo'ladi"
      - "lo === hi bo'lsa bo'sh: uzunlik hi - lo, qo'shni oraliqlar kesishmaydi"
      - "hi - lo === 1 bo'lsa bo'sh: oxirgi element oraliqqa kirmagani uchun"
      - "hi === 0 bo'lsa bo'sh: uzunlik hi ga teng, lo hisobga olinmaydi"
    answer: 1
    explain: "Yarim ochiq oraliqda bo'shlik lo === hi, uzunlik hi - lo, bo'lishda mid = lo + ((hi - lo) >> 1) ikki qismni [lo, mid) va [mid, hi) beradi, ular aniq kesishmaydi. Yopiq [lo, hi] da bo'shlik lo > hi bo'ladi, +1 va -1 lar ko'payadi va xato imkoni oshadi. 28-darsda binary search'ni aynan shu usulda yozamiz."
task:
  title: "Dutch national flag: 0, 1, 2 ni bir o'tishda saralash"
  prompt: |
    `sortColors(nums)` funksiyasini yozing: massivda faqat 0, 1 va 2 qiymatlari bor. Massivni joyida (in-place), qo'shimcha massiv ishlatmasdan va bitta o'tishda o'sish tartibida saralang. Funksiya hech narsa qaytarmaydi, `nums` o'zgaradi.

    Tavsiya: uchta hudud invariantini yuriting. `low`, `mid`, `high` ko'rsatkichlari bilan: `nums[0..low)` hammasi 0, `nums[low..mid)` hammasi 1, `nums(high..n-1]` hammasi 2, `nums[mid..high]` hali ko'rilmagan.

    Cheklovlar: 0 <= nums.length <= 200000, har element 0, 1 yoki 2.

    Misollar:
    - `[2, 0, 1, 2, 1, 0]` -> `[0, 0, 1, 1, 2, 2]`
    - `[1, 1, 1]` -> `[1, 1, 1]`
    - `[]` -> `[]`
  lang: ts
  starter: |
    function sortColors(nums: number[]): void {
      // Hozir faqat 0 larni boshiga o'tkazadi, 1 va 2 aralash qoladi
      let low = 0;
      for (let i = 0; i < nums.length; i++) {
        if (nums[i] === 0) {
          const tmp = nums[low];
          nums[low] = nums[i];
          nums[i] = tmp;
          low++;
        }
      }
    }

    const sample = [2, 0, 1, 2, 1, 0];
    sortColors(sample);
    console.log(sample.join(" "));
  solution: |
    function sortColors(nums: number[]): void {
      let low = 0;
      let mid = 0;
      let high = nums.length - 1;
      while (mid <= high) {
        if (nums[mid] === 0) {
          const tmp = nums[low];
          nums[low] = nums[mid];
          nums[mid] = tmp;
          low++;
          mid++;
        } else if (nums[mid] === 1) {
          mid++;
        } else {
          const tmp = nums[high];
          nums[high] = nums[mid];
          nums[mid] = tmp;
          high--;
        }
      }
    }

    const sample = [2, 0, 1, 2, 1, 0];
    sortColors(sample);
    console.log(sample.join(" "));
  solutionNotes: |
    - Invariant: `nums[0..low)` = 0, `nums[low..mid)` = 1, `nums(high..n-1]` = 2, `[mid..high]` ko'rilmagan. Boshida low = mid = 0, high = n - 1: uchala ma'lum hudud bo'sh, hamma narsa ko'rilmagan, invariant ahamiyatsiz rost.
    - Maintenance: 0 bo'lsa `nums[low]` (u 1 yoki low = mid) bilan almashtirib ikkala ko'rsatkichni oshiramiz; 1 bo'lsa faqat mid; 2 bo'lsa high bilan almashtirib faqat high ni kamaytiramiz, chunki mid'ga tushgan element hali tekshirilmagan.
    - Termination: ko'rilmagan hudud uzunligi `high - mid + 1` har iteratsiyada kamida 1 ga kamayadi. mid > high bo'lganda hudud bo'sh va massiv uch qismga bo'lingan: saralangan.
    - Murakkablik: vaqt O(n) (har element ko'pi bilan ikki marta ko'rib chiqiladi), xotira O(1).
  checklist:
    - "Bo'sh va bitta elementli massiv xatosiz ishlaydi"
    - "[2, 0, 1, 2, 1, 0] saralanadi"
    - "Teskari tartibdagi [2, 2, 1, 1, 0, 0] saralanadi (2 bilan almashtirishdan keyin mid ko'rilmagan element oladi)"
    - "Hammasi bir xil qiymatli massivlar o'zgarmaydi"
    - "200000 elementli massiv tez saralanadi va elementlar soni saqlanadi"
---

## Muammo

Kodni sinab ko'rdingiz: uch-to'rtta misolda to'g'ri ishladi. Lekin to'g'rimi? Eng katta elementni topuvchi sodda funksiyani olaylik: `best = 0` dan boshlaymiz va har bir `x` uchun `x > best` bo'lsa yangilaymiz. Musbat massivlarda ishlaydi. `[-5, -2, -9]` da esa 0 qaytaradi: bu qiymat massivda yo'q. Test yozmagan odam bu xatoni sinovdan keyin kunlar o'tgach topadi. Testlash (8-dars) xatoni topadi, lekin "xato yo'q" deb kafolatlay olmaydi. Kafolat uchun mulohaza kerak: kod nima uchun to'g'ri.

Bu darsda ikkita asosiy qurol: sikl uchun **loop invariant** va rekursiya uchun **induksiya**. Ikkalasi bitta g'oyaning ikki yuzi: kichik qadamda isbotlangan xossa katta qadamga o'tadi. Ular intervyuda ("nega bu to'g'ri ishlaydi?") va real kodda (qanday qilib off-by-one dan qutulish) kerak. Keyingi darslarda (binary search, quick sort partition, Dijkstra, greedy) har algoritmning to'g'riligi shu texnika bilan beriladi.

Boshlanishiga xato kodni invariant nuqtai nazaridan ko'ramiz.

```ts run
function maxBuggy(arr: number[]): number {
  let best = 0;
  for (const x of arr) {
    if (x > best) best = x;
  }
  return best;
}

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(msg);
}

function maxChecked(arr: number[]): number {
  let best = arr[0]; // bo'sh bo'lmagan massiv: prefiks arr[0..0]
  for (let i = 1; i < arr.length; i++) {
    // invariant: best === arr[0..i-1] ning maksimumi
    assert(best === Math.max(...arr.slice(0, i)), `invariant buzildi, i=${i}`);
    if (arr[i] > best) best = arr[i];
  }
  // chiqishda i === arr.length: best butun massivning maksimumi
  return best;
}

console.log(maxBuggy([3, 9, 4]), maxBuggy([-5, -2, -9]));
console.log(maxChecked([3, 9, 4]), maxChecked([-5, -2, -9]));

const sample = [3, -1, 7, 7, 2];
let best = sample[0];
console.log(`i=1 oldin: best=${best} (prefiks [3])`);
for (let i = 1; i < sample.length; i++) {
  if (sample[i] > best) best = sample[i];
  console.log(`i=${i} keyin: arr[${i}]=${sample[i]} best=${best} (prefiks 0..${i})`);
}
```

```text
9 0
9 -2
i=1 oldin: best=3 (prefiks [3])
i=1 keyin: arr[1]=-1 best=3 (prefiks 0..1)
i=2 keyin: arr[2]=7 best=7 (prefiks 0..2)
i=3 keyin: arr[3]=7 best=7 (prefiks 0..3)
i=4 keyin: arr[4]=2 best=7 (prefiks 0..4)
```

`maxBuggy([-5, -2, -9])` 0 qaytardi, `maxChecked` esa -2. Farq boshlang'ich qiymatda: invariant "best = prefiksning maksimumi" boshida rost bo'lishi uchun prefiks bo'sh emas bo'lishi va best u prefiksning aniq maksimumi bo'lishi kerak. Shuning uchun `best = arr[0]` va sikl `i = 1` dan boshlanadi.

## Asosiy g'oya

### Loop invariant

**Loop invariant** sikl iteratsiyalari orasida o'zgarmay turadigan, har iteratsiyaning boshida rost bo'lgan da'vo. Uni isbotlash uch bosqichli (CLRS'ning insertion sort bo'limidagi tuzilma):

1. **Initialization (boshlanish).** Invariant birinchi iteratsiyadan oldin rost.
2. **Maintenance (saqlanish).** Agar invariant iteratsiya boshida rost bo'lsa, tanani bajargandan keyin (keyingi iteratsiya boshida) ham rost.
3. **Termination (tugash).** Sikl tugaganda invariant va chiqish sharti birgalikda kerakli natijani beradi.

Bu matematik induksiyaning o'zi: initialization - baza, maintenance - induksion qadam, termination - "n bo'lgan qiymatda natija chiqadi". Farqi shuki, induksiya cheksiz zanjirga, sikl esa chekli zanjirga qo'llanadi va oxirida zanjir tugaydi, shunda invariantga natijani olish uchun kerakli shartni qo'shamiz.

`maxChecked` misolida: invariant "best = arr[0..i-1] ning maksimumi". Initialization: i = 1, prefiks [arr[0]], best = arr[0]. Maintenance: arr[i] ni ko'rib, `arr[i] > best` bo'lsa best = arr[i] qilamiz. Yangi prefiks arr[0..i] ning maksimumi eski maksimum va arr[i] dan kattasi, ya'ni aynan nima qilgan bo'lsak shu. Termination: sikl i = n da tugaydi, invariantda i o'rniga n qo'yilsa best = arr[0..n-1] ning maksimumi: butun massiv.

### Zaif va kuchli invariant

"i >= 0" har siklda rost, lekin natijani isbotlashga yaramaydi: termination bosqichida undan hech narsa chiqmaydi. Yaxshi invariant (a) boshida va har iteratsiyada rost bo'ladigan darajada zaif, (b) tugashda natijani beradigan darajada kuchli bo'lishi kerak. Invariantni topish ko'p hollarda bitta savolga javob: "iteratsiya boshida, ko'rilgan qismga nisbatan, men nimani bilaman?" Natija haqidagi gapni qisman bajarilgan variantda yozing. Yig'indi uchun: "sum = ko'rilgan elementlar yig'indisi". Maksimum uchun: "best = ko'rilgan elementlar maksimumi". Saralash uchun: "ko'rilgan qism saralangan".

### Termination va loop variant

Invariant to'g'rilikni beradi, lekin sikl **tugashini** ham isbotlash kerak. Odatda "variant" topiladi: sikl holatidan manfiy bo'lmagan butun son (masalan, `n - i`) va u har iteratsiyada qat'iy kamayadi. Manfiy bo'lmagan butun sonlar cheksiz kamaya olmaydi, demak sikl tugaydi. Shuning uchun `i !== n` shartidan ko'ra `i < n` xavfsizroq: `for (let i = 0; i !== n; i += 2)` da n toq bo'lsa i tenglikdan o'tib ketadi va sikl cheksiz (n - i 0 dan manfiyga tushadi). Tugamasligini ham qadam sanash bilan emas, variant bilan isbotlaymiz.

### Uchta misol

**Tez darajaga ko'tarish.** `x^n` ni O(log n) da hisoblaymiz (to'liq tahlil 82-darsda). Invariant: `result * base^exp = x^n`. Boshida result = 1, base = x, exp = n: 1 * x^n. Har qadamda exp toq bo'lsa result *= base, keyin base *= base, exp = floor(exp / 2). Kodda har qadamda invariantni tekshiramiz:

```ts run
function power(x: number, n: number): number {
  let result = 1;
  let base = x;
  let exp = n;
  const target = x ** n;
  while (exp > 0) {
    console.log(`result=${result} base=${base} exp=${exp} result*base^exp=${result * base ** exp}`);
    if (result * base ** exp !== target) throw new Error("invariant buzildi");
    if (exp % 2 === 1) result *= base;
    base *= base;
    exp = Math.floor(exp / 2);
  }
  console.log(`oxirida exp=${exp}: result=${result}`);
  return result;
}

console.log(power(3, 13));
```

```text
result=1 base=3 exp=13 result*base^exp=1594323
result=3 base=9 exp=6 result*base^exp=1594323
result=3 base=81 exp=3 result*base^exp=1594323
result=243 base=6561 exp=1 result*base^exp=1594323
oxirida exp=0: result=1594323
1594323
```

Har qatorda oxirgi ustun 1 594 323 = 3^13. Termination: `exp` har qadamda floor(exp / 2) ga almashadi, manfiy bo'lmagan va qat'iy kamayuvchi butun son (exp > 0 uchun floor(exp/2) < exp), demak ko'pi bilan log2(n) + 1 qadamda 0 ga yetadi. exp = 0 bo'lganda invariant `result * base^0 = result = x^n`: javob tayyor.

**Ikki hududli partition.** Massivni juft elementlar oldinda bo'ladigan qilib o'zgartiramiz (tartib muhim emas). Invariant: `arr[0..k)` juft, `arr[k..i)` toq, `arr[i..n)` ko'rilmagan. Quick sort'dagi partition (24-dars) aynan shu g'oya.

```ts run
function moveEvensFirst(arr: number[]): number {
  let k = 0; // juftlar soni
  for (let i = 0; i < arr.length; i++) {
    // invariant: [0,k) juft, [k,i) toq
    for (let j = 0; j < k; j++) if (arr[j] % 2 !== 0) throw new Error("juft hudud buzildi");
    for (let j = k; j < i; j++) if (arr[j] % 2 === 0) throw new Error("toq hudud buzildi");
    if (arr[i] % 2 === 0) {
      const tmp = arr[k];
      arr[k] = arr[i];
      arr[i] = tmp;
      k++;
    }
    console.log(`i=${i} k=${k} arr=${arr.join(" ")}`);
  }
  return k;
}

const data = [3, 8, 5, 2, 7, 4];
const evens = moveEvensFirst(data);
console.log(`juftlar=${evens} natija=${data.join(" ")}`);
```

```text
i=0 k=0 arr=3 8 5 2 7 4
i=1 k=1 arr=8 3 5 2 7 4
i=2 k=1 arr=8 3 5 2 7 4
i=3 k=2 arr=8 2 5 3 7 4
i=4 k=2 arr=8 2 5 3 7 4
i=5 k=3 arr=8 2 4 3 7 5
juftlar=3 natija=8 2 4 3 7 5
```

Har qadamdagi holatda `[0, k)` juft, `[k, i)` toq. `arr[i]` juft bo'lsa `arr[k]` (toq yoki k = i) bilan almashtiramiz: yangi juft `[0, k+1)` ga qo'shiladi, `arr[k]` ning toq elementi esa `arr[i]` ga o'tadi va `[k+1, i+1)` ga tegishli. Toq bo'lsa hech narsa qilmaymiz, `[k, i+1)` toq. Termination: i = n da ko'rilmagan hudud bo'sh, massiv ikki qismga bo'lingan.

## Chuqurroq: induksiya, rekursiya va chegaralar

### Matematik va kuchli induksiya

Matematik induksiya: P(1) rost (baza) va har k uchun P(k) dan P(k+1) kelib chiqsa, P(n) hamma n uchun rost. Misol: 1 + 2 + ... + n = n(n+1)/2. Baza n = 1: 1 = 1 * 2 / 2. Qadam: faraz qilaylik n = k da rost; n = k + 1 da yig'indi k(k+1)/2 + (k+1) = (k+1)(k+2)/2, ya'ni formulaning n = k + 1 dagi ko'rinishi. 3-darsdagi n(n-1)/2 ham shu usul bilan isbotlanadi.

**Kuchli induksiya** (strong induction): P(n) ni isbotlash uchun 1 dan n - 1 gacha hamma qiymatlar uchun P rost deb olamiz. Bu rekursiv algoritmlar uchun tabiiy, chunki ular kichik kirishlarning bir nechtasiga bo'linadi. Misol: massiv yig'indisini ikkiga bo'lib hisoblovchi `sum(lo, hi)`. Da'vo: `sum(lo, hi)` [lo, hi) oraliqdagi elementlar yig'indisini qaytaradi. Baza: uzunlik 0 (qaytaradi 0) va 1 (qaytaradi arr[lo]). Qadam: uzunlik L >= 2 bo'lsa mid = lo + floor((hi - lo)/2); ikkala qism [lo, mid) va [mid, hi) uzunligi 1 dan L - 1 gacha (ikkalasi ham L dan kichik, ikkalasi >= 1), induksiya faraziyasiga ko'ra to'g'ri yig'indi qaytaradi; ularning yig'indisi butun oraliq yig'indisi. Bu aniq 4-darsdagi substitution usulining ham asosi: T(n) <= c n log n ni induksiya bilan isbotlaymiz.

Rekursiyada uchta narsani tekshiring: (1) baza holat to'g'ri javob beradi, (2) rekursiv chaqiruvlar **kichikroq** kirishga qilinadi (aks holda cheksiz rekursiya), (3) kichik kirishlar bo'yicha javoblarni birlashtirish butun javobni beradi. Bu uchtasi induksiyaning baza, "o'lcham kamayadi" va qadamiga aynan mos keladi.

### Noto'g'ri induksiya

Yuqoridagi quizdagi "hamma otlar bir rangda" isboti: qadam n = 2 uchun ishlamaydi, chunki ikki 1 elementli guruh kesishmaydi. Dars: induksiya qadami bazadan keyingi **birinchi** qiymatda ham ishlashi kerak. Intervyuda ham shunday: "bu qadam n = 1 va n = 2 da ishlaydimi?" deb o'zingizdan so'rang.

### Yarim ochiq oraliqlar

Off-by-one xatolarining ko'pi invariantda "chegara kiradimi?" savoliga aniq javob bo'lmagani sababli. Qoida: oraliqni `[lo, hi)` (lo kiradi, hi kirmaydi) yuriting. Uzunlik `hi - lo`, bo'shlik `lo === hi`, `[a, b)` va `[b, c)` kesishmaydi va birlashmasi `[a, c)`. Yuqoridagi barcha invariantlar shunday yozilgan: `[0, k)`, `[k, i)`, `[i, n)`: har uch hudud bo'sh bo'lishi mumkin va ular birlashib butun massivni qoplaydi. Bu binary search'dagi invariantlarni (28-dars) ham soddalashtiradi.

### Invariantning boshqa qo'llanishi

- **Ma'lumotlar tuzilmasi invarianti** (class invariant). Dinamik massivda har doim `length <= capacity` (5-dars). Heap'da har ota-tugun bolalaridan katta emas (47-dars). Har metod boshida va oxirida invariant rost bo'lishi kerak: metod o'rtasida buzilishi mumkin.
- **Debug.** Invariantni `assert` bilan sikl ichiga yozish (yuqoridagi kodlarda shunday) xatoni sodir bo'lgan joyda tutadi. Bu qimmat tekshiruv: ishlab chiqarishda o'chiriladi, lekin testlash paytida kuchli qurol (8-dars).
- **Dizayn.** Algoritmni yozishdan oldin invariantni yozish ko'pincha kodni o'zi aytib beradi: qaysi hududlar bor, ko'rsatkichlar qaysi tomonga siljiydi, qachon to'xtash kerak.

### Dutch national flag: hand trace

Uchta hududli invariant: `[0, low)` hammasi 0, `[low, mid)` hammasi 1, `(high, n)` hammasi 2, `[mid, high]` ko'rilmagan. Misol: `[2, 0, 1, 2, 1, 0]`, n = 6:

| qadam | low | mid | high | massiv | amal |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 5 | 2 0 1 2 1 0 | arr[0] = 2: high bilan almashtir, high-- |
| 1 | 0 | 0 | 4 | 0 0 1 2 1 2 | arr[0] = 0: low bilan almashtir, low++, mid++ |
| 2 | 1 | 1 | 4 | 0 0 1 2 1 2 | arr[1] = 0: low++, mid++ |
| 3 | 2 | 2 | 4 | 0 0 1 2 1 2 | arr[2] = 1: mid++ |
| 4 | 2 | 3 | 4 | 0 0 1 2 1 2 | arr[3] = 2: high bilan almashtir, high-- |
| 5 | 2 | 3 | 3 | 0 0 1 1 2 2 | arr[3] = 1: mid++ |
| 6 | 2 | 4 | 3 | 0 0 1 1 2 2 | mid > high: tugadi |

Ko'rilmagan hudud `[mid, high]` uzunligi har qadamda kamayadi (6, 5, 4, 3, 2, 1, 0): termination. 2 ni almashtirganda mid o'zgarmaydi (0 qadamda, 4 qadamda): u yerga kelgan element hali ko'rilmagan.

## Misol: bir o'tishda uch hudud

Mashq Dutch national flag. Starter faqat 0 larni oldinga o'tkazadi, bu yuqoridagi "juft/toq" partition'ning bir turi: ikki hudud. Uchinchi hududni qo'shish uchun `high` ko'rsatkichi va 2 holati kerak.

### Mashq: sortColors

`nums` ni joyida, bitta o'tishda, qo'shimcha massivsiz saralang (qiymatlar faqat 0, 1, 2).

```ts run
function sortColors(nums: number[]): void {
  // Hozir faqat 0 larni boshiga o'tkazadi, 1 va 2 aralash qoladi
  let low = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] === 0) {
      const tmp = nums[low];
      nums[low] = nums[i];
      nums[i] = tmp;
      low++;
    }
  }
}

const sample = [2, 0, 1, 2, 1, 0];
sortColors(sample);
console.log(sample.join(" "));
```

```ts test
function sorted(a: number[]): number[] {
  const copy = a.slice();
  sortColors(copy);
  return copy;
}
function isSorted(a: number[]): boolean {
  for (let i = 1; i < a.length; i++) if (a[i - 1] > a[i]) return false;
  return true;
}
check("bo'sh massiv", () => JSON.stringify(sorted([])) === "[]");
check("bitta element", () => JSON.stringify(sorted([2])) === "[2]");
check("[2,0,1,2,1,0] saralanadi", () => JSON.stringify(sorted([2, 0, 1, 2, 1, 0])) === "[0,0,1,1,2,2]");
check("teskari tartib [2,2,1,1,0,0]", () => JSON.stringify(sorted([2, 2, 1, 1, 0, 0])) === "[0,0,1,1,2,2]");
check("hammasi bir xil", () => JSON.stringify(sorted([1, 1, 1, 1])) === "[1,1,1,1]");
check("2 va 1 aralash: [1,2,1,2,1]", () => JSON.stringify(sorted([1, 2, 1, 2, 1])) === "[1,1,1,2,2]");
check("0 va 2 faqat: [2,0,2,0]", () => JSON.stringify(sorted([2, 0, 2, 0])) === "[0,0,2,2]");
check("200000 elementli tasodifiy massiv: saralangan va tarkibi saqlangan", () => {
  let seed = 12345;
  const a: number[] = [];
  const counts = [0, 0, 0];
  for (let i = 0; i < 200000; i++) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const v = seed % 3;
    a.push(v);
    counts[v]++;
  }
  sortColors(a);
  const after = [0, 0, 0];
  for (const v of a) after[v]++;
  return isSorted(a) && after[0] === counts[0] && after[1] === counts[1] && after[2] === counts[2];
});
```

Tahlil: uch ko'rsatkichli yechim invariantni saqlaydi va har qadamda ko'rilmagan hudud kamayadi: O(n) vaqt, O(1) xotira. Xato qilish oson joy: 2 ni almashtirgandan keyin `mid++` qilish. Bunda `[low, mid)` da 0 yoki 2 qolib ketadi: invariant buziladi. Isbotli yozilgan kod shu xatoni boshdan oldini oladi.

## Qachon qo'llamaslik kerak

Isbotlash kuchli, lekin har joyda emas.

- **Oddiy, ko'rinib turgan sikllar.** `for (const x of arr) total += x` uchun rasmiy invariant yozish ortiqcha: invariantni ongda bir qatorda aytib o'tish yetadi.
- **Spetsifikatsiya noaniq bo'lganda.** Isbotlash uchun "nima to'g'ri" aniq yozilgan bo'lishi kerak. Biznes qoidalari noaniq bo'lsa, invariant emas, tushunish va test kerak.
- **Kodning ko'p qismi tashqi tizimlarda.** Tarmoq, DB, parallel jarayonlar bilan o'zaro ta'sirda sodda sikl invarianti yetmaydi: u yerda boshqa vositalar (tranzaksiyalar, idempotentlik) kerak.
- **Isbot va test o'rnini bosmaydi.** Isbot xatosi ham bo'ladi (noto'g'ri invariant yoki unutilgan holat). Isbot kodning g'oyasini tekshiradi, test esa yozilgan kodni (8-dars). Ikkalasi birga ishlaydi.
- **Optimallash va heuristikalar.** Heuristika yoki yaqinlashtiruvchi algoritmda "to'g'ri" so'zining o'zi boshqacha ma'noga ega: sifat chegarasi isbotlanadi, aniq javob emas.

## Intervyuda

Intervyuda to'g'rilikni isbotlash ko'pincha ovoz chiqarib "nega ishlaydi" deb aytish ko'rinishida bo'ladi. Foydali tartib:

1. Invariantni bir gap bilan ayting: "iteratsiya boshida `[0, k)` hammasi juft".
2. Boshlanishda nima bo'sh va nega invariant rost ekanini ayting.
3. Har holat (if/else shoxi) invariantni qanday saqlashini ayting.
4. Tugashda invariant natijani qanday beradi va nega sikl tugaydi (nima kamayadi).
5. Bo'sh va bitta elementli kirishda tekshirib ko'ring.

Ko'p uchraydigan xatolar: qaysi chegara kirishini (`<` yoki `<=`) bilmaslik, birinchi iteratsiyada invariantni tekshirmaslik, 2 holatida ko'rsatkichni noto'g'ri siljitish (Dutch flag), induksiya bazasini yozmaslik, rekursiyada kirishni kichraytirmaslik. Invariant bilan yechiladigan klassik masalalar: "Sort Colors" (Dutch national flag), "Remove Duplicates from Sorted Array", "Move Zeroes", "Partition Array" va binary search turli variantlari. Ularning hammasida "ko'rilgan hududni bo'limlarga bo'lish" g'oyasi bor.

## Xulosa

- Loop invariant: sikl iteratsiyasi boshida rost bo'lgan da'vo. Isbot uch bosqichli: initialization, maintenance, termination. Bu matematik induksiyaning sikl shakli.
- Yaxshi invariant boshida rost va tugashda natijani beradi. "Ko'rilgan qismga nisbatan nimani bilaman" savoli uni topishga yordam beradi.
- Sikl tugashi alohida isbotlanadi: manfiy bo'lmagan va har iteratsiyada kamayuvchi o'lchov (loop variant). `!==` o'rniga `<` ishlatish bu isbotni osonlashtiradi.
- Rekursiv algoritm to'g'riligi induksiya bilan: baza holat, kichikroq kirishga chaqiruv, javoblarni birlashtirish. Ko'p bo'linishda kuchli induksiya ishlatiladi.
- Yarim ochiq oraliqlar `[lo, hi)` off-by-one xatolarini kamaytiradi. Dutch national flag uch hududli invariantga misol: `[0, low)`, `[low, mid)`, `(high, n)`, ko'rilmagan `[mid, high]`.
