---
n: 28
slug: binary-search
title: "Binary search: invariant va to'g'ri chegaralar"
summary: "Binary search'ni invariant orqali yozish: monoton predikat, yarim ochiq oraliq [lo, hi), lower bound va upper bound, takrorlar va chegaradan chiqish holatlari. Qadamlar soni isboti (floor(log2 n) + 1), cheksiz sikl va o'rta indeks xatolari, JavaScript'da >> 1 tuzog'i, yopiq oraliq variantlari bilan solishtirish."
duration: 55
sources:
  - id: clrs
    note: "Binary search masalasi 2-bobdagi mashqlarda; sikl invariantini isbotlash usuli (initialization, maintenance, termination) 2.1 bo'limida"
  - id: cph
    note: "Saralash bobidagi Binary search bo'limi: massivda qidirish, o'rta indeksni yangilash qoidasi va monoton shartni qanoatlantiradigan eng kichik qiymatni topish"
  - id: erickson
    note: "Rekursiya va rekurrens tenglamalari: har qadamda diapazonni yarmiga qisqartiradigan algoritm T(n) = T(n/2) + O(1) ko'rinishidagi rekurrensga olib keladi"
quiz:
  - q: "lowerBound(a, x) ni quyidagicha yozdik: lo = 0, hi = a.length; while (lo < hi) { mid = floor((lo + hi) / 2); if (a[mid] < x) lo = mid; else hi = mid; }. Qaysi kirishda sikl to'xtamaydi?"
    options:
      - "a = [], x = 1: hi = 0 bo'lgani uchun lo va hi hech qachon yaqinlashmaydi"
      - "a = [9, 9, 9], x = 9: teng elementlarda hi = mid diapazonni qisqartirmaydi"
      - "a = [1, 2], x = 5: lo = 1, hi = 2 bo'lganda mid = 1 chiqib, lo o'zgarmay qoladi"
      - "a = [3, 4], x = 3: javob 0-indeksda, hi = mid esa u yergacha tushmaydi"
    answer: 2
    explain: "lo = mid xato: mid pastga yaxlitlanadi, hi = lo + 1 bo'lganda mid = lo, shuning uchun a[lo] < x bo'lsa lo o'zgarmaydi va diapazon qisqarmaydi. To'g'ri yozuv lo = mid + 1. Bo'sh massivda sikl umuman boshlanmaydi. [9, 9, 9] va [3, 4] da a[mid] < x har doim yolg'on, shuning uchun faqat hi = mid ishlaydi, hi kamayadi va sikl tugaydi."
  - q: "Lower bound sikli qaysi invariantni saqlaydi (yarim ochiq [lo, hi) oraliq uchun)?"
    options:
      - "a[lo] <= x <= a[hi]: x doim ikki chegaradagi qiymatlar orasida yotadi"
      - "i < lo uchun a[i] < x va i >= hi uchun a[i] >= x; javob [lo, hi] ichida"
      - "x massivda mavjud va uning indeksi har qadamda lo va hi orasida yotadi"
      - "hi - lo har qadamda aniq ikki baravar kamayadi, shuning uchun sikl tugaydi"
    answer: 1
    explain: "Invariant javob (birinchi a[i] >= x) har doim [lo, hi] da ekanini kafolatlaydi, chunki chapdagilar kichik, o'ngdagilar yetarlicha katta. x massivda bo'lmasligi mumkin, a[hi] esa hi = n bo'lganda mavjud emas. Diapazon ikki baravar emas, kamida bittaga qisqaradi: har qadamda yangi o'lcham eski o'lchamning yarmidan oshmaydi, lekin aniq yarmi bo'lishi shart emas."
  - q: "n = 1 000 000 ta elementli massivda lower bound eng ko'pi bilan nechta o'rta nuqtani tekshiradi?"
    options:
      - "20: floor(log2 n) + 1"
      - "10^6: eng yomon holatda hammasini ko'radi"
      - "500 000: har safar faqat bitta element tashlaydi"
      - "1000: kvadrat ildiz"
    answer: 0
    explain: "Qolgan diapazon o'lchami har qadamda ko'pi bilan floor(m / 2) ga tushadi (m = hi - lo), chunki yoki hi = mid, yoki lo = mid + 1. 10^6 dan 0 gacha tushish uchun floor(log2 n) + 1 = 20 qadam kerak. Darsdagi o'lchov 10^6 elementda eng ko'pi 20 tekshiruv berdi."
  - q: "JavaScript'da lo = 1 500 000 000, hi = 2 000 000 000 bo'lsa, (lo + hi) >> 1 nima beradi va nega?"
    options:
      - "NaN: >> operatori 2^30 dan katta sonlar ustida ishlay olmaydi"
      - "1 750 000 001: >> operatori bo'linmani yuqoriga yaxlitlaydi"
      - "1 750 000 000: Number bu yig'indini aniq saqlaydi"
      - "Manfiy son: yig'indi 32-bitli butunga sig'may o'raladi"
    answer: 3
    explain: "Bitli operatorlar operandlarni 32-bitli ishorali butun songa o'tkazadi. 3 500 000 000 > 2^31 - 1 bo'lgani uchun natija manfiy (-397 483 648). lo + ((hi - lo) >> 1) yoki Math.floor((lo + hi) / 2) to'g'ri: Number 2^53 gacha butun sonlarni aniq saqlaydi."
  - q: "lowerBound(a, x) hamma elementdan katta x uchun nimani qaytaradi va bu nega qulay?"
    options:
      - "-1: element topilmaganining odatiy belgisi, tekshirish oson"
      - "a.length - 1: eng yaqin element, ya'ni massivning oxirgisi"
      - "a.length: bu x ni tartibni buzmay qo'yish mumkin bo'lgan o'rin"
      - "undefined: a[lo] massivdan tashqarida, xatoni darrov ko'rsatadi"
    answer: 2
    explain: "Birinchi a[i] >= x bo'lgan indeks yo'q bo'lsa, javob hi ning boshlang'ich qiymati a.length. Bu x ni saralangan massivga qo'shish indeksi ham. -1 yoki undefined har chaqiruvchida alohida tekshiruv talab qiladi, a.length - 1 esa noto'g'ri, chunki oxirgi element ham x dan kichik."
  - q: "Quyidagilardan qaysi birida binary search qo'llab bo'lmaydi?"
    options:
      - "Saralangan massivda a[i] >= 50 predikatining birinchi true'si"
      - "Saralangan massivda a[i] juft bo'lishi predikatining birinchi true'si"
      - "Saralangan massivda a[i] * a[i] > 1000 predikatining birinchi true'si (qiymatlar musbat)"
      - "Saralangan massivda a[i] > 7 predikatining birinchi true'si"
    answer: 1
    explain: "Binary search predikat false, false, ..., true, true ko'rinishida monoton bo'lishini talab qiladi. 'Juft' predikati [1, 2, 3, 4, 5] da false, true, false, true, false: monoton emas, o'rta nuqtadagi natija qaysi tomonga ketishni aytmaydi. Qolgan uchtasida saralangan musbat qiymatlar bilan predikat bir marta false dan true ga o'tadi."
task:
  title: "Oraliqdagi elementlar soni"
  prompt: |
    Saralangan (o'sish tartibida, takrorlar bor) butun sonlar massivi `nums` va so'rov `[low, high]` berilgan. `countInRange(nums, low, high)` funksiyasi `low <= nums[i] <= high` shartini qanoatlantiradigan elementlar sonini qaytarsin (ikkala chegara kiradi). `low > high` bo'lsa natija 0.

    Har bir chaqiruv O(log n) vaqtda ishlashi kerak: so'rovlar soni ham 10^5 gacha.

    Cheklovlar: 0 <= nums.length <= 200000, qiymatlar -10^9 dan 10^9 gacha. Massiv bo'sh bo'lishi mumkin.

    Misollar:
    - `countInRange([1, 3, 3, 3, 5, 8, 9], 3, 5)` -> `4`
    - `countInRange([1, 3, 3, 3, 5, 8, 9], 4, 4)` -> `0`
    - `countInRange([], 0, 10)` -> `0`
  lang: ts
  starter: |
    function countInRange(nums: number[], low: number, high: number): number {
      // Hozir hech narsani sanamaydi
      return 0;
    }

    console.log(countInRange([1, 3, 3, 3, 5, 8, 9], 3, 5));
  solution: |
    function firstIndex(nums: number[], isEnough: (value: number) => boolean): number {
      let lo = 0;
      let hi = nums.length;
      while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        if (isEnough(nums[mid])) hi = mid;
        else lo = mid + 1;
      }
      return lo;
    }

    function countInRange(nums: number[], low: number, high: number): number {
      if (low > high) return 0;
      const start = firstIndex(nums, (value) => value >= low);
      const end = firstIndex(nums, (value) => value > high);
      return end - start;
    }

    console.log(countInRange([1, 3, 3, 3, 5, 8, 9], 3, 5));
  solutionNotes: |
    - Javob = (birinchi `value > high` indeksi) - (birinchi `value >= low` indeksi). Ikkalasi ham monoton predikat bo'yicha birinchi true'ni topadi, shuning uchun bitta umumiy `firstIndex` yetadi.
    - Yarim ochiq oraliq `[lo, hi)` va `hi = nums.length` boshlang'ich qiymati: hamma elementdan katta chegara uchun indeks `n` qaytadi, alohida holat kerak emas. Bo'sh massivda sikl ishlamaydi va ikkala indeks 0, javob 0.
    - `low > high` bo'lsa start end dan katta bo'lib qolishi mumkin, shuning uchun alohida tekshiruv bilan 0 qaytaramiz.
    - Murakkablik: har chaqiruv O(log n) vaqt, O(1) xotira. Chiziqli sanash 10^5 so'rovda 10^10 ga yaqin ish berardi.
  checklist:
    - "Ikkala chegara ham kiradi: low va high ga teng elementlar sanaladi"
    - "Takrorlanuvchi qiymatlar to'liq sanaladi"
    - "Bo'sh massiv, low > high va hamma elementdan katta/kichik chegaralar 0 yoki to'g'ri son beradi"
    - "Katta massiv va ko'p so'rovda tez ishlaydi"
---

## Muammo

Log fayl vaqt tamg'asi bo'yicha saralangan va 1 000 000 ta yozuvdan iborat. "14:00 dan keyingi birinchi yozuv qayerda?" degan savolga oddiy sikl yozuvlarni boshidan ko'radi: eng yomon holatda 10^6 qadam. Bunday savol soniyasiga yuzlab marta kelsa, bu hisob yetmaydi.

Ma'lumot saralangan, bu esa muhim ma'lumot. Biror o'rtadagi yozuvga qarasak, uning vaqti 14:00 dan kichik bo'lsa, undan chapdagi hamma yozuv ham kichik: ularni ko'rish shart emas. Bir tekshiruv yarim massivni yo'q qiladi. 10^6 dan 1 gacha yarmiga bo'lib tushish uchun 20 qadam yetadi.

G'oya oddiy, amalda esa xato qilish oson. Quyidagi nozik joylar har yili ko'p odamni to'xtatadi:

- oraliq chegarasi qaysi biri ichkarida: `lo <= hi` yoki `lo < hi`;
- `hi = mid` yoki `hi = mid - 1`; `lo = mid` yoki `lo = mid + 1`;
- element topilmasa nima qaytariladi;
- takrorlar bor bo'lsa qaysi birini topamiz: birinchisini, oxirgisini yoki ixtiyoriyisini;
- o'rta indeksni hisoblashda overflow.

Bu xatolarning ko'pi bitta sababdan: kod yozilganda "ichkarida nima to'g'ri" aniq aytilmagan. Bu darsda binary search'ni invariantdan boshlab yozamiz (invariant: sikl har iteratsiya boshida bajarilishi kerak bo'lgan shart, 7-dars). Kod invariantdan o'zi kelib chiqadi.

## Asosiy g'oya

### Savolni predikat sifatida qo'yamiz

"x ni toping" o'rniga quyidagicha o'ylang: massivdagi har bir indeks i uchun `a[i] >= x` ni hisoblaymiz. Saralangan massivda bu javoblar ketma-ketligi albatta `false, false, ..., false, true, true, ..., true` ko'rinishida: bir marta o'tish. Bizga o'sha o'tish nuqtasi (birinchi true) kerak. Binary search shu nuqtani topadi. Predikat boshqacha bo'lsa, masalan `a[i] > x`, o'tish nuqtasi boshqa joyda, algoritm esa o'zgarmaydi. Shu g'oya 29-darsda massivdan tashqariga chiqadi.

Mana nima uchun bu qulay: "x bormi?", "x dan keyingi birinchi element", "x necha marta uchraydi" va "x ni qayerga qo'shish kerak" savollari bitta mexanizm ustida turadi.

### Invariant va yarim ochiq oraliq

Diapazonni `[lo, hi)` shaklida saqlaymiz: lo kiradi, hi kirmaydi. Dastlab `lo = 0`, `hi = n` (n ta indeks va "hammasi false" holati uchun hi = n ning o'zi ham mumkin bo'lgan javob). Invariant:

- barcha `i < lo` uchun predikat false (ular birinchi true bo'la olmaydi),
- barcha `i >= hi` uchun predikat true,
- shuning uchun birinchi true indeksi `[lo, hi]` ichida.

Boshida bu to'g'ri, chunki ikkala to'plam bo'sh. Sikl `lo < hi` ekan ishlaydi (`[lo, hi)` bo'sh bo'lmaguncha). O'rta indeks `mid = lo + floor((hi - lo) / 2)`, bu doim `lo <= mid < hi`. Ikki holat:

- `pred(mid)` true bo'lsa, mid va undan o'ngdagilar true. Javob mid dan chapda yoki mid o'zi: `hi = mid`. mid o'zi ham javob bo'lishi mumkin, shuning uchun uni tashlamaymiz.
- `pred(mid)` false bo'lsa, mid va undan chapdagilar false. Javob mid dan o'ngda: `lo = mid + 1`.

Sikl tugaganda `lo == hi`, invariantga ko'ra javob `[lo, lo]` ichida, ya'ni aynan lo. Hech qanday alohida holat, "topdimi" tekshiruvi yoki qo'shimcha chegara tuzatishi kerak emas.

```ts
function firstTrue(n: number, pred: (i: number) => boolean): number {
  let lo = 0;
  let hi = n;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (pred(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
```

Bundan lower bound va upper bound:

- `lowerBound(a, x) = firstTrue(n, i => a[i] >= x)`: x dan kichik bo'lmagan birinchi element indeksi.
- `upperBound(a, x) = firstTrue(n, i => a[i] > x)`: x dan qat'iy katta birinchi element indeksi.

x ga teng elementlar aynan `[lowerBound, upperBound)` oralig'ida turadi. Soni `upperBound - lowerBound`. x mavjudmi? `lowerBound < n && a[lowerBound] === x`. cp-algorithms ham shu g'oyaga (predikat va chegara juftligi) tayanadi.

### Qo'lda bajarish

`a = [1, 3, 3, 3, 5, 8, 9]` (n = 7), `x = 3`, lower bound.

| Qadam | lo | hi | mid | a[mid] | a[mid] >= 3 | Natija |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0 | 7 | 3 | 3 | ha | hi = 3 |
| 2 | 0 | 3 | 1 | 3 | ha | hi = 1 |
| 3 | 0 | 1 | 0 | 1 | yo'q | lo = 1 |
| tugadi | 1 | 1 | | | | javob 1 |

Upper bound uchun predikat `a[mid] > 3`: qadam 1 da mid = 3, a[3] = 3 > 3 yolg'on, lo = 4; keyin lo = 4, hi = 7, mid = 5, a[5] = 8 > 3, hi = 5; lo = 4, hi = 5, mid = 4, a[4] = 5 > 3, hi = 4. Javob 4. Uchlik soni: 4 - 1 = 3, bu to'g'ri.

## Chuqurroq: to'xtash, qadamlar soni va xatolar

### To'xtash va qadamlar soni

Sikl to'xtashi uchun har iteratsiyada `hi - lo` qat'iy kamayishi kerak. mid `[lo, hi)` ichida: `hi = mid` bo'lsa yangi hi eski hi dan kichik (mid < hi); `lo = mid + 1` bo'lsa yangi lo eski lo dan kattaroq (mid >= lo). Demak hi - lo har safar kamida bittaga qisqaradi va nolga yetadi.

Qanchaga? Diapazon o'lchami m = hi - lo bo'lsin. Birinchi holatda yangi o'lcham mid - lo = floor(m/2). Ikkinchi holatda hi - (mid + 1) = m - floor(m/2) - 1 = ceil(m/2) - 1 <= floor(m/2). Ikkala holatda ham yangi o'lcham floor(m/2) dan oshmaydi. m = n dan boshlab, floor(m/2) ni takror qo'llasak, m = 0 ga floor(log2 n) + 1 qadamda yetamiz. Ya'ni n = 10^6 uchun 20. Shu sababli T(n) = T(n/2) + O(1) rekurrensi (4-dars) Theta(log n) beradi. Pastdan: n + 1 ta turli javob bor (0 dan n gacha), har bir tekshiruv ikki natijaga ajratadi, demak kamida log2(n + 1) tekshiruv kerak. Shuning uchun binary search taqqoslash modelida optimal.

### Yopiq oraliq bilan variant

Ko'p darsliklar `[lo, hi]` ni yopiq oraliq sifatida saqlaydi (lo = 0, hi = n - 1):

- sikl sharti `lo <= hi`;
- `a[mid] < x` bo'lsa `lo = mid + 1`, aks holda `hi = mid - 1`.

Bu ham to'g'ri, lekin "birinchi yoki oxirgi takror" kabi masalalarda javobni saqlab turuvchi qo'shimcha o'zgaruvchi kerak bo'ladi, va tugagan paytda `lo` va `hi` aynan nimani anglatishini eslab turish qiyin. Yarim ochiq shaklda hamma narsa bitta invariantga bog'langan, shuning uchun biz uni asosiy qilib oldik. Tanlovdan qat'i nazar qoida: oraliqning ma'nosini va sikl oxiridagi lo, hi ma'nosini yozib qo'ying.

### Tipik xatolar

- **`lo = mid` (yoki `hi = mid + 1`...) bilan chegaralarni qo'lda "to'g'rilash".** mid pastga yaxlitlanadi, shuning uchun `hi = lo + 1` bo'lganda `mid == lo` va `lo = mid` diapazonni qisqartirmaydi: cheksiz sikl. Quyidagi kodda bu qasddan ko'rsatiladi (sikl himoya hisoblagichi bilan).
- **`while (lo <= hi)` bilan `hi = mid`.** Yopiq oraliq sharti yarim ochiq yangilash bilan aralashsa, `lo == hi` da `hi = mid` o'zgartirmaydi va sikl takrorlanadi.
- **Natijani tekshirmay ishlatish.** `a[lowerBound]` chegaradan chiqishi mumkin: lowerBound = n bo'lsa element yo'q.
- **O'rta indeks overflow'i.** Ko'p tillarda `(lo + hi) / 2` ikkita katta musbat indeks bo'lganda 32-bitli butun songa sig'masligi mumkin. cp-algorithms bunday xato JDK'da to'qqiz yilga yaqin yashaganini eslatadi. JavaScript'da `Number` 2^53 gacha butun sonlarni aniq saqlaydi, shuning uchun `Math.floor((lo + hi) / 2)` indekslar uchun xavfsiz. Tuzoq bitli operatorda: `(lo + hi) >> 1` operandni 32-bitli ishorali butun songa o'tkazadi. Massiv indekslari bunga yetmaydi, lekin 29-darsda javob oralig'i 10^9 va undan katta bo'ladi. Xavfsiz shakl: `lo + Math.floor((hi - lo) / 2)`.

### Predikat monoton bo'lishi kerak

Binary search faqat predikat bir marta false dan true ga o'tsagina to'g'ri. Saralangan massivda `a[i] >= x`, `a[i] > x`, `a[i] * a[i] > 1000` (musbat qiymatlar) monoton. `a[i]` juft bo'lishi esa yo'q: o'rta nuqtadagi natija chapga ketish kerakmi, o'ngga ketish kerakmi, aytmaydi. Predikatni yozganda "bir marta o'tadimi?" savolini o'zingizga bering.

### Saralangan massivga qo'shish

`lowerBound` x ni tartibni buzmasdan qo'yish indeksini beradi. Lekin `splice` bilan qo'shish massivda elementlarni surishni talab qiladi: O(n). Qidiruv O(log n), qo'shish O(n), shuning uchun qo'shishlar ko'p bo'lsa saralangan massiv emas, balanslangan daraxt (43-46-darslar) mos.

## Misol: lower bound, upper bound va o'lchovlar

Quyidagi kod qo'lda bajarilgan jadvalni chiqaradi, har xil x uchun chegaralarni va sonni hisoblaydi, seed'li tasodifiy massivlarda chiziqli qidiruv bilan solishtiradi va n = 10^6 da qadamlar sonini o'lchaydi.

```ts run
function lowerBound(a: number[], x: number, trace = false): number {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (trace) console.log(`lo=${lo} hi=${hi} mid=${mid} a[mid]=${a[mid]} -> ${a[mid] >= x ? "hi = mid" : "lo = mid + 1"}`);
    if (a[mid] >= x) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

function upperBound(a: number[], x: number): number {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (a[mid] > x) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const a = [1, 3, 3, 3, 5, 8, 9];
lowerBound(a, 3, true);
for (const x of [0, 1, 3, 4, 9, 10]) {
  const lb = lowerBound(a, x);
  const ub = upperBound(a, x);
  console.log(`x=${x} lower=${lb} upper=${ub} soni=${ub - lb} bor=${lb < a.length && a[lb] === x}`);
}

let state = 7;
const rnd = (): number => {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 4294967296;
};
let wrong = 0;
for (let t = 0; t < 500; t++) {
  const n = Math.floor(rnd() * 12);
  const arr = Array.from({ length: n }, () => Math.floor(rnd() * 8)).sort((p, q) => p - q);
  for (let x = -1; x <= 8; x++) {
    let lin = 0;
    while (lin < n && arr[lin] < x) lin++;
    let linUp = 0;
    while (linUp < n && arr[linUp] <= x) linUp++;
    if (lowerBound(arr, x) !== lin || upperBound(arr, x) !== linUp) wrong++;
  }
}
console.log(`chiziqli qidiruv bilan nomuvofiqlik: ${wrong}`);

function probes(n: number, target: number): number {
  let lo = 0;
  let hi = n;
  let count = 0;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    count++;
    if (mid >= target) hi = mid;
    else lo = mid + 1;
  }
  return count;
}
let worst = 0;
for (const target of [0, 1, 499999, 500000, 999999, 1000000]) worst = Math.max(worst, probes(1000000, target));
console.log(`n=1000000: eng ko'pi ${worst} ta tekshiruv`);
```

```text
lo=0 hi=7 mid=3 a[mid]=3 -> hi = mid
lo=0 hi=3 mid=1 a[mid]=3 -> hi = mid
lo=0 hi=1 mid=0 a[mid]=1 -> lo = mid + 1
x=0 lower=0 upper=0 soni=0 bor=false
x=1 lower=0 upper=1 soni=1 bor=true
x=3 lower=1 upper=4 soni=3 bor=true
x=4 lower=4 upper=4 soni=0 bor=false
x=9 lower=6 upper=7 soni=1 bor=true
x=10 lower=7 upper=7 soni=0 bor=false
chiziqli qidiruv bilan nomuvofiqlik: 0
n=1000000: eng ko'pi 20 ta tekshiruv
```

Birinchi uch qator jadvalning o'zi: uch qadamda lo = 1. Keyin oltita x uchun chegaralar: x = 0 hammadan kichik (lower = upper = 0, soni 0), x = 10 hammadan katta (ikkalasi 7 = n, "bor" false), x = 4 mavjud emas, lekin lower = upper = 4 uni qo'yish o'rnini ko'rsatadi, x = 3 uchun [1, 4) oralig'i uchta uchlikni beradi. 500 ta tasodifiy massiv va har biri uchun 10 ta x bo'yicha nomuvofiqlik yo'q, bo'sh massiv ham tekshirilgan (n = 0 chiqishi mumkin). Oxirgi qatorda eng yomon o'lchov 20.

Endi eng ko'p uchraydigan xatolarni ko'ramiz: `lo = mid` bilan cheksiz sikl (himoya hisoblagich bilan), va o'rta indeksning to'g'ri va noto'g'ri yozilishi.

```ts run
function buggyLower(a: number[], x: number): { index: number; iterations: number; stuck: boolean } {
  let lo = 0;
  let hi = a.length;
  let iterations = 0;
  while (lo < hi) {
    if (++iterations > 1000) return { index: lo, iterations, stuck: true };
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] < x) lo = mid;
    else hi = mid;
  }
  return { index: lo, iterations, stuck: false };
}

function closedLower(a: number[], x: number): number {
  let lo = 0;
  let hi = a.length - 1;
  let answer = a.length;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (a[mid] >= x) {
      answer = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
  return answer;
}

const data = [2, 4, 4, 4, 4, 7];
console.log(JSON.stringify(buggyLower(data, 4)));
console.log(JSON.stringify(buggyLower(data, 5)));
console.log(`yopiq oraliq: ${closedLower(data, 4)} ${closedLower(data, 5)} ${closedLower(data, 8)} ${closedLower([], 1)}`);

const lo = 1500000000;
const hi = 2000000000;
console.log(`(lo + hi) >> 1 = ${(lo + hi) >> 1}`);
console.log(`lo + ((hi - lo) >> 1) = ${lo + ((hi - lo) >> 1)}`);
console.log(`Math.floor((lo + hi) / 2) = ${Math.floor((lo + hi) / 2)}`);
```

```text
{"index":0,"iterations":1001,"stuck":true}
{"index":4,"iterations":1001,"stuck":true}
yopiq oraliq: 1 5 6 0
(lo + hi) >> 1 = -397483648
lo + ((hi - lo) >> 1) = 1750000000
Math.floor((lo + hi) / 2) = 1750000000
```

`buggyLower` ikkala so'rovda ham 1000 qadamdan keyin majburan to'xtatildi (`stuck: true`). Sababi: x = 4 da lo = 0, hi = 1 holatiga kelinadi, mid = 0, a[0] = 2 < 4 va `lo = mid` lo ni o'zgartirmaydi. x = 5 da ham shu: lo = 4, hi = 5, mid = 4, a[4] = 4 < 5. Himoya hisoblagichi bo'lmasa, bu sikl abadiy aylanardi. Yopiq oraliq varianti (`lo <= hi`, `hi = mid - 1`) javobni alohida `answer` o'zgaruvchisida saqlaydi va to'g'ri natijalar beradi: 1, 5, 6 va bo'sh massivda 0. Oxirgi uch qator JavaScript'dagi `>> 1` tuzog'ini ko'rsatadi.

### Mashq: oraliqdagi elementlar soni

`countInRange(nums, low, high)` saralangan massivda `[low, high]` oralig'idagi elementlar sonini O(log n) da qaytarsin. Starter hozir 0 qaytaradi. Yo'l: upper bound(high) - lower bound(low).

```ts run
function countInRange(nums: number[], low: number, high: number): number {
  // Hozir hech narsani sanamaydi
  return 0;
}

console.log(countInRange([1, 3, 3, 3, 5, 8, 9], 3, 5));
```

```ts test
check("misol: [3, 5] oralig'ida 3, 3, 3, 5", () => countInRange([1, 3, 3, 3, 5, 8, 9], 3, 5) === 4);
check("oraliqda element yo'q", () => countInRange([1, 3, 3, 3, 5, 8, 9], 4, 4) === 0);
check("bo'sh massiv", () => countInRange([], 0, 10) === 0);
check("low > high bo'lsa 0", () => countInRange([1, 2, 3], 5, 2) === 0);
check("hamma elementdan katta yoki kichik chegaralar", () =>
  countInRange([1, 2, 3], 10, 20) === 0 && countInRange([1, 2, 3], -9, 0) === 0 && countInRange([1, 2, 3], -9, 99) === 3);
check("manfiy qiymatlar va takrorlar", () => countInRange([-5, -5, -2, 0, 0, 0, 4], -5, 0) === 6);
check("tasodifiy kirishlar chiziqli sanash bilan mos", () => {
  let s = 11;
  const rnd = (): number => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let t = 0; t < 300; t++) {
    const n = Math.floor(rnd() * 15);
    const arr = Array.from({ length: n }, () => Math.floor(rnd() * 10) - 5).sort((p, q) => p - q);
    const low = Math.floor(rnd() * 14) - 7;
    const high = Math.floor(rnd() * 14) - 7;
    const expected = arr.filter((v) => v >= low && v <= high).length;
    if (countInRange(arr, low, high) !== expected) return false;
  }
  return true;
});
check("200000 elementli massivda 100000 ta so'rov tez bajariladi", () => {
  const n = 200000;
  const arr = Array.from({ length: n }, (_, i) => 2 * i);
  let s = 5;
  for (let t = 0; t < 100000; t++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const low = (s % 400000) - 10;
    const high = low + (s % 977);
    const first = Math.max(0, Math.ceil(low / 2));
    const last = Math.min(n - 1, Math.floor(high / 2));
    const expected = Math.max(0, last - first + 1);
    if (countInRange(arr, low, high) !== expected) return false;
  }
  return true;
});
```

Tahlil: ikki marta bitta `firstIndex` funksiyasi, faqat predikat farq qiladi. Bu invariantga asoslangan yozuvning foydasi: qayta ishlatiladigan bitta tekshirilgan qism.

## Qachon qo'llamaslik kerak

- **Ma'lumot saralanmagan.** Saralash O(n log n) bo'ladi. Bir marta qidirish uchun chiziqli o'tish arzonroq. Binary search ko'p qidiruv bo'lganda yoki ma'lumot allaqachon saralangan bo'lganda to'g'ri.
- **Ko'p qo'shish va o'chirish.** Saralangan massivga qo'shish O(n). Dinamik to'plam kerak bo'lsa, balanslangan daraxt yoki heap (43-47-darslar), faqat mavjudlikni so'rasangiz Set (14-dars).
- **Faqat "bormi" so'raladi.** `Set.has` o'rtacha O(1). Tartib bo'yicha so'rovlar (lower bound, oraliq soni, eng yaqin qiymat) kerak bo'lsagina binary search.
- **Kichik n.** n 10-20 atrofida bo'lsa chiziqli qidiruv deyarli bir xil tez va xatosizroq. Saralangan massiv xotirada ketma-ket turgani uchun cache'ga qulay (6-dars), shuning uchun kichik massivda chiziqli qidiruv ko'pincha yutadi.
- **Bog'langan ro'yxat.** O'rtadagi elementga O(1) da yetib bo'lmaydi: binary search'ning asosiy afzalligi yo'qoladi.
- **Predikat monoton emas.** Natija kafolatlanmaydi; avval masalani qayta shakllantiring (masalan, ma'lumotni saralang yoki boshqa texnika tanlang).

## Intervyuda

Binary search intervyuda ikki shaklda keladi: massivda qidirish va "javob bo'yicha" qidirish (29-dars). Tanib olish belgisi: saralangan kirish, "O(log n)" talabi yoki "minimal/maksimal shunday qiymatki...". Intervyuchi ko'pincha chegara holatlarini tekshiradi: bo'sh massiv, bitta element, hamma element x dan kichik yoki katta, takrorlar, x yo'q.

Masala nomlari ro'yxati: "Binary Search", "Search Insert Position", "First and Last Position of Element in Sorted Array", "Search in Rotated Sorted Array", "Find Minimum in Rotated Sorted Array", "Find Peak Element", "Sqrt(x)". Aylantirilgan (rotated) massivda ham predikat gapi bor: "a[i] <= a[n - 1]" predikati aylantirilgan massivda (takrorsiz) bir marta false dan true ga o'tadi, minimumning o'rni esa o'sha o'tish nuqtasi.

Tavsiya etilgan tartib: (1) predikatni yozing va monotonligini asoslang, (2) `[lo, hi)` va invariantni ayting, (3) kodni yozing, (4) bo'sh massiv va hamma false/hamma true holatlarini qo'lda tekshiring, (5) murakkablik O(log n), xotira O(1). Ko'p xatolar: `lo = mid` bilan cheksiz sikl, natijani tekshirmay `a[idx]` ga murojaat qilish, `<` va `<=` ni almashtirib, birinchi o'rniga oxirgi takrorni topish, `>> 1` ni katta qiymatlarda ishlatish.

## Xulosa

- Binary search saralangan massivda "false...false true...true" ketma-ketligining o'tish nuqtasini topadi; predikat monoton bo'lishi shart.
- Yarim ochiq `[lo, hi)`, `hi = n` boshlang'ich qiymati va `lo < hi` sharti bilan kod invariantdan chiqadi: `pred(mid)` true bo'lsa `hi = mid`, aks holda `lo = mid + 1`; sikl oxirida javob `lo`.
- `lowerBound` (birinchi `>= x`) va `upperBound` (birinchi `> x`) bilan mavjudlik, takrorlar soni va qo'yish o'rni bitta mexanizmda hal bo'ladi: soni `upperBound - lowerBound`.
- Diapazon har safar floor(m/2) dan oshmaydi, shuning uchun qadamlar soni floor(log2 n) + 1 (n = 10^6 da 20); taqqoslash modelida pastki chegara ham shu tartibda.
- Xatolar: `lo = mid` bilan cheksiz sikl, natija chegaradan chiqishi, o'rta indeksda `>> 1` va overflow, monoton bo'lmagan predikat.
- Saralangan massivga qo'shish O(n), shuning uchun dinamik to'plam uchun daraxt yoki heap; kichik n yoki saralanmagan ma'lumotda chiziqli qidiruv mantiqiy.
