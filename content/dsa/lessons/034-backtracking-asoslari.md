---
n: 34
slug: backtracking-asoslari
title: "Backtracking asoslari: subset va permutatsiyalar"
summary: "Backtracking shabloni: tanlash, davom etish, tanlovni bekor qilish. Qaror daraxti, subset (2^n) va permutatsiyalar (n!) generatsiyasi, path nusxasini olish xatosi, daraxt tugunlari soni va murakkablik, holatni tiklash invarianti, iterativ va bitmask alternativalari."
duration: 55
sources:
  - id: erickson
    note: "Backtracking bobi: rekursiv qidiruv, qaror daraxti va holatni tiklash g'oyasi; bu bob subset sum, N-Queens kabi masalalarni backtracking sifatida ko'rsatadi"
  - id: skiena
    note: "Combinatorial Search bobi: backtracking'ni umumiy sxema sifatida (kandidatlar, qismiy yechim, yechim tekshiruvi) va subset hamda permutatsiyalarni qurish"
  - id: cph
    note: "Complete search bobi: subset va permutatsiyalarni rekursiv generatsiya qilish (Generating subsets, Generating permutations) va backtracking"
quiz:
  - q: "Subset'larni generatsiya qiluvchi kodda result.push(path) yozildi (path.slice() emas). Tugagach result qanday ko'rinadi?"
    options:
      - "Hamma subset'lar to'g'ri ko'rinadi, faqat xotira sarfi biroz ko'proq bo'ladi"
      - "2^n ta element bir xil path'ga havola, shuning uchun hammasi [] ko'rinadi"
      - "Faqat birinchi subset saqlanadi, chunki qayta push qilish e'tiborga olinmaydi"
      - "Har element to'liq massiv bo'lib ko'rinadi, chunki oxirgi holat saqlanib qoladi"
    answer: 1
    explain: "JavaScript'da massiv havola orqali uzatiladi. path butun jarayonda bitta obyekt bo'lib, push/pop bilan o'zgaradi. result.push(path) uning nusxasini emas, o'zini qo'shadi. Rekursiya tugaganda path bo'sh, shuning uchun result ning har elementi [] ko'rinadi. Nusxa (path.slice() yoki [...path]) javob qo'shilgan paytdagi holatni qotiradi."
  - q: "n = 4 elementli massivning barcha permutatsiyalarini used[] massivi bilan generatsiya qilganda daraxtda jami nechta tugun (rekursiv chaqiruv) bo'ladi?"
    options:
      - "24: har bir permutatsiyaga bitta chaqiruv"
      - "4 * 4 * 4 * 4 = 256"
      - "65: 1 + 4 + 12 + 24 + 24"
      - "16"
    answer: 2
    explain: "Daraxtning k-darajasida n * (n-1) * ... * (n-k+1) ta tugun bor: 1 (ildiz), 4, 12, 24, 24. Yig'indi 65. 24 faqat barglar soni. 4^4 = 256 used[] ishlatilmasa (har pozitsiyaga ixtiyoriy element) chiqardi. Darsdagi hisobda n = 4 uchun 65, n = 5 uchun 326, n = 6 uchun 1957 chaqiruv. Tugunlar soni barglarning O(1) karrasi (e ga yaqin)."
  - q: "Subset'larni 'include/exclude' qaror daraxti bilan generatsiya qilishda n = 20 elementli massiv uchun bargdagi javoblar soni va umumiy ish qancha?"
    options:
      - "2^20 ta javob; har biri nusxalanadi, jami O(n * 2^n) ish"
      - "20 ta javob: har element bitta bargni beradi, jami O(n) ish"
      - "20! ta javob: barglar soni tartiblar soniga teng, O(n!) ish"
      - "2^20 ta javob; nusxalash bepul bo'lgani uchun jami O(2^n)"
    answer: 0
    explain: "Har element uchun ikki qaror (olamiz yoki olmaymiz) mustaqil: 2^n barg. Har bargda path.slice() uzunligi o'rtacha n/2 ga teng nusxa yaratadi, shuning uchun jami O(n * 2^n). Nusxalash bepul emas. 20! (2.4 * 10^18) permutatsiyalar soni. Chiqish hajmi o'zi n * 2^(n-1) elementga teng, shuning uchun bundan tezroq bo'lishi mumkin emas."
  - q: "Permutatsiya kodida path.pop() ni chaqirdik, lekin used[i] = false qatorini unutdik. Nima bo'ladi?"
    options:
      - "Hech narsa bo'lmaydi: used[] massivi faqat tezlashtirish uchun saqlanadi"
      - "Faqat oxirgi permutatsiya noto'g'ri chiqadi, qolganlarining hammasi joyida"
      - "Cheksiz rekursiya bo'ladi, chunki path hech qachon n uzunlikka yetib bormaydi"
      - "Elementlar band bo'lib qoladi va birinchisidan keyingi tartiblar topilmaydi"
    answer: 3
    explain: "used[i] element hozirgi yo'lda bor-yo'qligini bildiradi. Qaytishda uni tiklamasak, o'sha element keyingi shoxlarda ham band qoladi: birinchi to'liq permutatsiyadan keyin hamma used[] true bo'lib qoladi va qolgan shoxlar bo'sh qaytadi. Backtracking invarianti: chaqiruvdan qaytganda holat chaqiruvdan oldingi holatga teng bo'lishi shart. Cheksiz rekursiya bo'lmaydi: path.length har chaqiruvda ortadi."
  - q: "Subset'larning 'har pozitsiyadan keyingisini tanlash' (for i = start; ...) variantida result'ga nusxa qaysi paytda qo'shiladi, include/exclude variantidan farqi nima?"
    options:
      - "Faqat barglarda (i === n): include/exclude'dan farqi sikl ishlatilishida xolos"
      - "Har chaqiruvga kirishda: har bir qismiy yo'lning o'zi ham alohida subset bo'ladi"
      - "Faqat path.length === n bo'lganda, include/exclude esa har tugunda qo'shadi"
      - "Faqat oxirgi chaqiruvda: undagi path qolgan barcha subset'larni qamraydi"
    answer: 1
    explain: "for i = start variantida har bir tugun bitta subset (path) ni ifodalaydi, shuning uchun javob tugunga kirganda qo'shiladi va daraxtda 2^n tugun bor. Include/exclude variantida esa javob faqat barglarda (i === n) qo'shiladi, daraxtda 2^(n+1) - 1 tugun bor. Ikki variant bir xil to'plamni boshqa tartibda beradi."
  - q: "n = 10 elementdan permutatsiya generatsiyasi 1 soniya olsa, n = 12 uchun qancha vaqt kutish kerak?"
    options:
      - "1.2 soniya atrofida: n atigi ikkiga, ya'ni 20% ga oshdi"
      - "4 soniya atrofida: har bir yangi element vaqtni 2 marta oshiradi"
      - "132 soniya atrofida, chunki 12!/10! = 132 marta ko'proq ish"
      - "1.44 soniya atrofida: vaqt n^2 ga mutanosib ravishda o'sadi"
    answer: 2
    explain: "Permutatsiyalar soni n!: 10! = 3 628 800, 12! = 479 001 600, nisbat 12 * 11 = 132. Ish bargdagi nusxalash va tugunlar soniga mutanosib, shuning uchun 132 marta o'sadi. Faktorial o'sish n = 12 da juda tez: backtracking yordamida ham n 10-12 dan oshgan to'liq permutatsiya generatsiyasi amaliy emas, buning o'rniga qidiruvni kesish (35-dars) kerak."
task:
  title: "Barcha permutatsiyalar"
  prompt: |
    Yetkazib berish tartibini rejalashtirish uchun nuqtalarning barcha tartiblarini ko'rib chiqish kerak. `permutations(nums)` funksiyasini yozing: u `nums` ning barcha permutatsiyalarini qaytarsin.

    Shartlar:
    - `nums` dagi elementlar har xil (takrorlanmaydi) va `0 <= nums.length <= 8`.
    - Permutatsiyalar quyidagi tartibda bo'lsin: elementlar `nums` dagi indekslari bo'yicha o'sish tartibida tanlanadi (har pozitsiyada eng kichik indeksli band bo'lmagan element birinchi). Masalan `[1, 2, 3]` uchun `[1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,1,2], [3,2,1]`.
    - Bo'sh massiv uchun bitta bo'sh permutatsiya: `[[]]`.
    - Kirish massivini o'zgartirmang.

    Misollar:
    - `permutations([1, 2])` -> `[[1,2],[2,1]]`
    - `permutations([5])` -> `[[5]]`
    - `permutations([])` -> `[[]]`
  lang: ts
  starter: |
    function permutations(nums: number[]): number[][] {
      // Hozir faqat joriy tartibni qaytaradi
      return [nums.slice()];
    }

    console.log(JSON.stringify(permutations([1, 2, 3])));
  solution: |
    function permutations(nums: number[]): number[][] {
      const result: number[][] = [];
      const path: number[] = [];
      const used: boolean[] = new Array(nums.length).fill(false);

      function walk(): void {
        if (path.length === nums.length) {
          result.push(path.slice());
          return;
        }
        for (let i = 0; i < nums.length; i++) {
          if (used[i]) continue;
          used[i] = true;
          path.push(nums[i]);
          walk();
          path.pop();
          used[i] = false;
        }
      }

      walk();
      return result;
    }

    console.log(JSON.stringify(permutations([1, 2, 3])));
  solutionNotes: |
    - G'oya: backtracking. `path` da hozirgacha tanlangan elementlar, `used[i]` esa i-element yo'lda borligini bildiradi. Har pozitsiyada band bo'lmagan elementlarni indeks tartibida sinaymiz: tanlaymiz, rekursiv chaqiramiz, tanlovni bekor qilamiz.
    - Natijaga `path.slice()` qo'shiladi: nusxa olinmasa hamma element bo'sh massivga aylanadi.
    - Murakkablik: n! ta permutatsiya, har birini nusxalash O(n), vaqt O(n * n!). Daraxt tugunlari soni barglarning O(1) karrasi (n = 8 da 109 601 chaqiruv). Xotira: rekursiya chuqurligi n, natija esa n * n! element.
    - Nozik joy: `used[i] = false` ni qaytishda tiklash shart. Bo'sh kirishda `path.length === 0 === nums.length` darhol bitta bo'sh permutatsiyani qo'shadi.
  checklist:
    - "Bo'sh massiv uchun [[]] qaytaradi"
    - "[1, 2, 3] uchun 6 ta permutatsiyani ko'rsatilgan tartibda qaytaradi"
    - "8 ta element uchun 40320 ta har xil permutatsiya qaytaradi"
    - "Natijadagi massivlar bir-biriga havola emas (har biri nusxa)"
    - "Kirish massivi o'zgarmaydi"
---

## Muammo

Kuryer 8 ta manzilga borishi kerak va qaysi tartibda borish eng qisqa yo'l berishini bilmoqchi. Eng sodda to'g'ri yechim: barcha tartiblarni ko'rib chiqish va eng qisqasini tanlash. Ikkinchi vaziyat: tizimda n ta feature flag bor, har bir kombinatsiyani sinab ko'rish kerak. Uchinchi: n ta mahsulotdan har bir mumkin bo'lgan savatni (to'plamni) ko'rish.

Birinchi qarashda bu oddiy. Uchta flag uchun uchta ichma-ich sikl yetadi:

```ts run
const flags = ["dark", "beta", "cache"];
const configs: string[] = [];
for (let a = 0; a < 2; a++) {
  for (let b = 0; b < 2; b++) {
    for (let c = 0; c < 2; c++) {
      const on: string[] = [];
      if (a) on.push(flags[0]);
      if (b) on.push(flags[1]);
      if (c) on.push(flags[2]);
      configs.push(`{${on.join(",")}}`);
    }
  }
}
console.log(configs.join(" "));

function factorial(n: number): number {
  let f = 1;
  for (let i = 2; i <= n; i++) f *= i;
  return f;
}
for (const n of [3, 5, 10, 15, 20]) {
  console.log(`n=${n} subset=2^n=${2 ** n} permutatsiya=n!=${factorial(n)}`);
}
```

```text
{} {cache} {beta} {beta,cache} {dark} {dark,cache} {dark,beta} {dark,beta,cache}
n=3 subset=2^n=8 permutatsiya=n!=6
n=5 subset=2^n=32 permutatsiya=n!=120
n=10 subset=2^n=1024 permutatsiya=n!=3628800
n=15 subset=2^n=32768 permutatsiya=n!=1307674368000
n=20 subset=2^n=1048576 permutatsiya=n!=2432902008176640000
```

Muammo shundaki: sikllar soni dasturni yozish paytida qattiq belgilangan. flag soni n o'zgaruvchi bo'lsa, n ta ichma-ich siklni yozib bo'lmaydi. Ikkinchi muammo hajm: n = 20 da 2^20 = 1 048 576 ta subset, n = 15 da 15! = 1 307 674 368 000 permutatsiya. Qidiruv maydoni juda tez o'sadi, shuning uchun qidiruvni tartibli va ortiqcha ishsiz qilish kerak. Backtracking ikkala muammoga javob beradi: u "o'zgaruvchan chuqurlikdagi ichma-ich sikl"ni rekursiya bilan yozadi va holatni boshqaradi.

## Asosiy g'oya

### Qaror daraxti

Har bir kombinatorial masalani ketma-ket qarorlar sifatida ko'rish mumkin. Subset uchun: har bir element uchun "olamizmi yoki yo'q?" Permutatsiya uchun: har pozitsiya uchun "qaysi elementni qo'yamiz?" Qarorlar ketma-ketligi daraxt hosil qiladi (qaror daraxti): ildiz - hech narsa tanlanmagan holat, har bir tugun qismiy yechim, barglar to'liq yechimlar.

`[1, 2]` ning subset'lari uchun include/exclude daraxti (chapga - elementni olamiz, o'ngga - olmaymiz):

```mermaid
graph TD
    R["[] , 1-element"] -->|"1 ni olamiz"| A["[1] , 2-element"]
    R -->|"1 ni olmaymiz"| B["[] , 2-element"]
    A -->|"2 ni olamiz"| A1["[1,2] javob"]
    A -->|"2 ni olmaymiz"| A2["[1] javob"]
    B -->|"2 ni olamiz"| B1["[2] javob"]
    B -->|"2 ni olmaymiz"| B2["[] javob"]
```

Barglar soni 2^n, chunki n ta mustaqil ikki tomonli qaror bor.

### Backtracking shabloni

Daraxt xotirada tayyor turmaydi: uni chuqurlik bo'yicha yurib (DFS) o'tamiz va faqat joriy yo'lni ushlab turamiz. Shablon uch qadamdan iborat:

1. **Tanlash (choose):** bitta qaror qabul qilamiz: yo'lga (`path`) element qo'shamiz, `used` ni belgilaymiz.
2. **Davom etish (explore):** qolgan qarorlar uchun rekursiv chaqiramiz.
3. **Bekor qilish (unchoose):** chaqiruvdan qaytgach tanlovni qaytaramiz (`path.pop()`, `used[i] = false`), shunda keyingi shoxda holat toza bo'ladi.

```ts
function backtrack(holat): void {
  if (holat to'liq yechim) { natijaga nusxasini qo'shamiz; return; }
  for (const tanlov of mumkin bo'lgan tanlovlar(holat)) {
    tanlovni qo'llaymiz;
    backtrack(yangi holat);
    tanlovni bekor qilamiz;
  }
}
```

Bu shablon keyingi uch darsda ham ishlaydi: 35-darsda "mumkin bo'lgan tanlovlar" ro'yxatini kesish (pruning), 36-darsda cheklovlar bilan.

Nega "backtracking" - ortga qaytish? Chunki tugun tugagach (hamma shoxi ko'rilgach) dastur bir qadam orqaga, ota-tugunga qaytadi va u yerdan boshqa tanlovni sinaydi. Bu rekursiya call stack'idan (32-dars) tabiiy foydalanadi: har bir chaqiruv frame'i bitta qarorni "eslab turadi".

### Subset'lar

Include/exclude varianti: `walk(i)` i-element haqida qaror qabul qiladi.

```ts run
function subsets(nums: number[]): number[][] {
  const result: number[][] = [];
  const path: number[] = [];

  function walk(i: number): void {
    if (i === nums.length) {
      result.push(path.slice());
      return;
    }
    path.push(nums[i]); // tanlash: nums[i] ni olamiz
    walk(i + 1); // davom etish
    path.pop(); // bekor qilish
    walk(i + 1); // olmaymiz
  }

  walk(0);
  return result;
}

console.log(JSON.stringify(subsets([1, 2, 3])));
console.log(subsets([]).length, subsets([1, 2, 3, 4, 5]).length);
```

```text
[[1,2,3],[1,2],[1,3],[1],[2,3],[2],[3],[]]
1 32
```

Izlash tartibi daraxtni chapdan o'ngga yurib chiqish: avval hamma narsani olamiz ([1,2,3]), keyin oxirgisini tashlaymiz ([1,2]), va hokazo. Bo'sh massiv uchun javob bitta bo'sh subset: `[[]]` (uzunligi 1), chunki `walk(0)` darhol `i === nums.length` ga tushadi.

### Qo'lda bajarish: permutatsiyalar

Permutatsiyada har pozitsiyaga band bo'lmagan elementlardan birini qo'yamiz. `[1, 2, 3]` uchun birinchi qadamlar:

| Qadam | Harakat | path | used | Izoh |
|---|---|---|---|---|
| 1 | 1 ni tanlash | [1] | 1 | |
| 2 | 2 ni tanlash | [1,2] | 1,2 | |
| 3 | 3 ni tanlash | [1,2,3] | 1,2,3 | to'liq: javob [1,2,3] |
| 4 | 3 ni bekor qilish | [1,2] | 1,2 | qaytdik |
| 5 | 2 ni bekor qilish | [1] | 1 | |
| 6 | 3 ni tanlash | [1,3] | 1,3 | 2 dan keyingi tanlov |
| 7 | 2 ni tanlash | [1,3,2] | 1,2,3 | javob [1,3,2] |
| 8 | 2, so'ng 3, so'ng 1 ni bekor qilish | [] | - | ildizga qaytdik |
| 9 | 2 ni tanlash | [2] | 2 | ikkinchi shox boshlandi |

Qadam 4-5 dagi bekor qilish asosiy: ularsiz 6-qadamda 2 band bo'lib qolardi.

```ts run
let nodes = 0;

function permutations(nums: number[]): number[][] {
  const result: number[][] = [];
  const path: number[] = [];
  const used: boolean[] = new Array(nums.length).fill(false);

  function walk(): void {
    nodes++;
    if (path.length === nums.length) {
      result.push(path.slice());
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true; // tanlash
      path.push(nums[i]);
      walk(); // davom etish
      path.pop(); // bekor qilish
      used[i] = false;
    }
  }

  walk();
  return result;
}

console.log(JSON.stringify(permutations([1, 2, 3])));
for (const n of [3, 4, 5, 6]) {
  nodes = 0;
  const all = permutations(Array.from({ length: n }, (_, i) => i + 1));
  console.log(`n=${n} permutatsiyalar=${all.length} chaqiruvlar=${nodes}`);
}
```

```text
[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]
n=3 permutatsiyalar=6 chaqiruvlar=16
n=4 permutatsiyalar=24 chaqiruvlar=65
n=5 permutatsiyalar=120 chaqiruvlar=326
n=6 permutatsiyalar=720 chaqiruvlar=1957
```

Daraxtning k-darajasida n * (n-1) * ... * (n-k+1) ta tugun bor (k ta element tanlangan), shuning uchun jami tugunlar 1 + n + n(n-1) + ... + n!: n = 4 da 1 + 4 + 12 + 24 + 24 = 65, jadvaldagi natijaga teng. Bu yig'indi n! ning O(1) karrasi: barglarning o'zi n!, qolgan darajalar uning kichik qismini tashkil qiladi (oxirgi ikki daraja bir xil n! tugun beradi).

### Nusxa olish xatosi

Eng keng tarqalgan xato: natijaga `path` ning o'zini qo'shish. `path` butun jarayonda bitta massiv, shuning uchun result ichida bitta massivga havolalar to'planadi va oxirida u bo'sh bo'ladi.

```ts run
function subsetsBuggy(nums: number[]): number[][] {
  const result: number[][] = [];
  const path: number[] = [];
  function walk(i: number): void {
    if (i === nums.length) {
      result.push(path); // XATO: nusxa emas
      return;
    }
    path.push(nums[i]);
    walk(i + 1);
    path.pop();
    walk(i + 1);
  }
  walk(0);
  return result;
}

const bad = subsetsBuggy([1, 2, 3]);
console.log(JSON.stringify(bad), bad[0] === bad[1]);
```

```text
[[],[],[],[],[],[],[],[]] true
```

Natijada 8 ta `[]` va `bad[0] === bad[1]` true: hammasi bitta obyekt. To'g'ri yozuv: `path.slice()` yoki `[...path]`.

## Chuqurroq: invariant, murakkablik va variantlar

### Invariant: holatni tiklash

Backtracking'ning to'g'riligi bitta qoidaga tayanadi: **`walk` ni chaqirganda holat qanday bo'lsa, undan qaytganda ham xuddi shunday bo'lishi kerak**. Har "tanlash" qatoriga mos "bekor qilish" qatori bo'lishi shart. Ikkala qator ham bir joyda, bir xil blokda tursin: `path.push` va `path.pop` ni bir-birining ostida yozish xatoni oldini oladi. Agar holat obyekt bo'lib, uni har chaqiruvda nusxalab uzatsangiz (`walk(path.concat(x))`), bekor qilish kerak emas, lekin har chaqiruvda O(n) nusxalash narxi qo'shiladi.

### Murakkablik

- **Subset'lar.** 2^n ta barg (include/exclude), 2^(n+1) - 1 ta tugun. Har bargda nusxalash O(n): vaqt O(n * 2^n). Chiqish hajmi o'zi n * 2^(n-1) element, shuning uchun bundan tez bo'lmaydi (output-sensitive).
- **Permutatsiyalar.** n! ta barg, tugunlar soni n! ning O(1) karrasi, nusxalash O(n): O(n * n!). Chiqish hajmi n * n!.
- **Xotira.** Rekursiya chuqurligi n (har chaqiruvda bitta element qo'shiladi), qo'shimcha holat (`path`, `used`) O(n). Natijaning o'zi esa katta (faqat uni saqlasak).

Bu hisob 3-4 darslardagi texnikalarga tayanadi. Muhim xulosa: n ning amaliy chegarasi. Subset uchun n 20-25 gacha (millionlab javob), permutatsiya uchun n 9-10 gacha (3,6 million). Undan keyin qidiruvni kesish kerak (35-dars) yoki boshqa algoritm (DP, 66-dars).

### Subset'larning ikkinchi shakli

Include/exclude o'rniga har tugunda "keyingi qaysi elementni qo'shamiz?" deb sikl yozish mumkin:

```ts
function walk(start: number): void {
  result.push(path.slice()); // har tugun javob
  for (let i = start; i < nums.length; i++) {
    path.push(nums[i]);
    walk(i + 1);
    path.pop();
  }
}
```

Bu yerda javob har tugunga kirganda qo'shiladi (barglar emas), daraxtda aynan 2^n tugun bor. `start` parametri elementlarni faqat o'sish indeksi tartibida qo'shishga majbur qiladi, shuning uchun `[1,2]` va `[2,1]` ikkalasi chiqmaydi (subset'da tartib ahamiyatsiz). Aynan shu shakl 35-darsda kombinatsiyalar va pruning uchun asos.

Permutatsiyalarda esa tartib muhim, shuning uchun har pozitsiyada hamma ishlatilmagan elementlar ko'riladi: `start` emas, `used[]`.

### Permutatsiyaning almashtirish (swap) varianti

`used[]` o'rniga massivning o'zida elementlarni almashtirish mumkin: `swap(arr, pos, i)`, `walk(pos + 1)`, yana `swap(arr, pos, i)`. Qo'shimcha massiv kerak emas, lekin tartib boshqacha bo'ladi (leksikografik emas). Tartib muhim bo'lsa `used[]` varianti qulay.

### Takroriy elementlar

Kirishda takrorlar bo'lsa (`[1, 1, 2]`), shu algoritm bir xil permutatsiyani bir necha marta beradi. Ularni saralab, "o'tgan safar shu qiymatni ishlatganmiz" deb o'tkazib yuborish bilan hal qilinadi (35-dars). Bu darsda elementlar har xil deb olamiz.

### Backtracking va bitmask

Subset'larni 0 dan 2^n - 1 gacha sonlarning bitlari sifatida ham yurib chiqish mumkin (38-dars). Bu rekursiyasiz va tez, lekin qidiruvni kesish (35-36 darslar) imkoni yo'q: har bir maska majburan ko'rib chiqiladi. Backtracking esa cheklov buzilgan zahoti butun shoxni tashlab yuboradi.

## Misol: yetkazib berish tartiblari

Kuryer masalasida 8 manzil uchun 8! = 40 320 ta tartib bor. Ularni yig'ib chiqish va har birining yo'l uzunligini hisoblash orqali eng qisqa tartibni topish mumkin. Quyida permutatsiyalarni hosil qilishni mashq qilamiz; yo'l uzunligini hisoblash esa bu natija ustida oddiy sikl.

### Mashq: barcha permutatsiyalar

`permutations(nums)` barcha permutatsiyalarni indeks tartibida qaytarsin. Starter faqat joriy tartibni qaytaradi.

```ts run
function permutations(nums: number[]): number[][] {
  // Hozir faqat joriy tartibni qaytaradi
  return [nums.slice()];
}

console.log(JSON.stringify(permutations([1, 2, 3])));
```

```ts test
check("bo'sh massiv uchun bitta bo'sh permutatsiya", () => JSON.stringify(permutations([])) === "[[]]");
check("bitta element", () => JSON.stringify(permutations([5])) === "[[5]]");
check("ikki element", () => JSON.stringify(permutations([1, 2])) === "[[1,2],[2,1]]");
check("uch element, indeks tartibida", () =>
  JSON.stringify(permutations([1, 2, 3])) === "[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]");
check("tartib qiymatga emas, indeksga bog'liq", () =>
  JSON.stringify(permutations([3, 1, 2])) === "[[3,1,2],[3,2,1],[1,3,2],[1,2,3],[2,3,1],[2,1,3]]");
check("8 ta element: 40320 ta har xil permutatsiya", () => {
  const all = permutations([1, 2, 3, 4, 5, 6, 7, 8]);
  const seen = new Set(all.map((p) => p.join(",")));
  return all.length === 40320 && seen.size === 40320 && all.every((p) => p.length === 8);
});
check("natijalar bir-biriga havola emas", () => {
  const all = permutations([1, 2, 3]);
  return all[0] !== all[1] && all[0].join("") === "123";
});
check("kirish o'zgarmaydi", () => {
  const input = [4, 5, 6];
  permutations(input);
  return JSON.stringify(input) === "[4,5,6]";
});
```

Tahlil: har pozitsiyada band bo'lmagan elementlarni indeks tartibida sinaymiz; tanlaymiz, rekursiv chaqiramiz, bekor qilamiz. Natijaga `path.slice()` qo'shiladi. Vaqt O(n * n!), rekursiya chuqurligi n.

## Qachon qo'llamaslik kerak

- **n katta bo'lganda.** Kuryer masalasida 20 manzil uchun 20! = 2.4 * 10^18 tartib bor: hech qanday backtracking buni tugatmaydi. Bunday masalalarda DP bilan bitmask (76-dars), yoki approximation va heuristic usullar ishlatiladi.
- **Faqat bitta javob yoki optimal qiymat kerak bo'lsa.** Hamma variantni generatsiya qilish ortiqcha. Masalan, "subset yig'indisi target ga tengmi" masalasi uchun DP ko'pincha tezroq (pseudo-polinomial), hamma subset'larni sanab o'tish emas.
- **Qismlar takrorlansa.** Bir xil qismiy holatga bir necha yo'l bilan kelinsa, backtracking uni har safar qayta hisoblaydi. Bunda memoization yoki DP (66-dars) mos.
- **Javob tartibi/tuzilishi oddiy formula bilan berilsa.** Masalan, k-chi permutatsiyani to'g'ridan-to'g'ri hisoblash mumkin, hammasini generatsiya qilish shart emas.
- **Chuqurlik katta bo'lsa.** Bu darsdagi masalalarda chuqurlik n, kichik. Lekin chuqurlik minglab bo'lgan qidiruvlarda explicit stack kerak (32-dars).

## Intervyuda

Tanib olish belgilari: "barcha", "hamma mumkin bo'lgan" tartiblar, to'plamlar, kombinatsiyalar; kirish kichik (n <= 10-20). Bunday cheklov kutilgan javob eksponensial ekanini bildiradi.

Ko'p xatolar:

- `result.push(path)` (nusxa olmaslik).
- `pop()` yoki `used[i] = false` ni unutish.
- Rekursiyada holatni global o'zgaruvchida saqlab, bekor qilishni noto'g'ri tartibda yozish.
- Murakkablikni O(2^n) yoki O(n!) deb aytib, nusxalash ko'paytuvchisi n ni tashlab ketish: aniq javob O(n * 2^n) va O(n * n!).
- Bo'sh kirishni tekshirmaslik: javob `[]` emas, `[[]]`.

Mashhur masalalar: "Subsets", "Permutations", "Letter Case Permutation", "Subsets II" va "Permutations II" (takrorli elementlar bilan, 35-dars), "Generate Parentheses". Intervyuda avval qaror daraxtini chizish, so'ng kodga o'tish yaxshi usul: daraxt chuqurligi va tarmoqlanish sonidan murakkablik darhol ko'rinadi.

## Xulosa

- Backtracking - qaror daraxtini DFS bilan yurib chiqish: tanlash, rekursiv davom etish, tanlovni bekor qilish.
- Qoida: chaqiruvdan qaytganda holat chaqiruvdan oldingi holatga teng. Har `push` ga `pop`, har `used[i] = true` ga `used[i] = false` mos kelishi shart.
- Javobga `path` ning nusxasi (`slice()`) qo'shiladi; aks holda hamma natija bitta massivga havola bo'ladi.
- Subset'lar: 2^n barg, vaqt O(n * 2^n). Permutatsiyalar: n! barg, tugunlar soni n! ning O(1) karrasi (n = 4 da 65), vaqt O(n * n!).
- Rekursiya chuqurligi n, qo'shimcha holat O(n). Amaliy chegara: subset n 20-25 gacha, permutatsiya n 9-10 gacha.
- Cheklovlar bo'lsa shoxlarni erta kesish (35-dars) backtracking'ni oddiy sanab chiqishdan ajratib turadi.
