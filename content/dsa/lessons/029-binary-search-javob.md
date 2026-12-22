---
n: 29
slug: binary-search-javob
title: "Javob bo'yicha binary search"
summary: "Optimallashtirish masalasini qaror masalasiga aylantirish: javob oralig'ida monoton 'yetadimi?' predikati bo'yicha binary search. Minimallashtirish (birinchi true) va maksimallashtirish (oxirgi true) shablonlari, greedy tekshiruv funksiyasi, chegaralarni tanlash, monotonlikni asoslash, haqiqiy sonlarda qidirish va O(n log S) murakkablik."
duration: 55
sources:
  - id: cph
    note: "Binary search bo'limida massivdan tashqari qo'llanish: monoton shartni qanoatlantiradigan eng kichik qiymatni qidirish (finding smallest solution) va funksiyaning ekstremumini topish"
  - id: cp-algo
    note: "Binary search maqolasi: ixtiyoriy monoton predikat bo'yicha qidirish, 'binary search on the answer' va uzluksiz qidirish (O(log((R - L) / delta)) qadam)"
  - id: tih
    note: "Sorting and searching cheatsheet: intervyuda binary search qachon va qanday qo'llanishi, murakkabliklar jadvali (massivdan tashqari javob maydoniga o'tkazish bu darsning o'z davomi)"
quiz:
  - q: "Vazifalar ketma-ket bloklarga bo'linadi. blocks(L) greedy usulda limit L bilan kerak bo'ladigan bloklar soni. Qaysi predikat bo'yicha binary search noto'g'ri ishlaydi?"
    options:
      - "blocks(L) <= k, ya'ni limit L bilan k ta yoki kamroq blok yetadi"
      - "blocks(L) < k + 1, ya'ni bloklar soni k + 1 dan qat'iy kichik chiqadi"
      - "blocks(L) === k: L ortganda u false, true, false ko'rinishida bo'lishi mumkin"
      - "L >= max(tasks) va blocks(L) <= k, ya'ni ikkala shart birga bajariladi"
    answer: 2
    explain: "L kattalashganda blocks(L) o'smaydi (kamayadi yoki o'zgarmaydi). 'blocks(L) <= k' bir marta false dan true ga o'tadi. 'blocks(L) === k' esa blocks k dan katta bo'lganda false, k ga teng bo'lganda true, k dan kichik bo'lganda yana false: monoton emas. 'blocks(L) <= k' va unga max(tasks) sharti qo'shilgan predikat monoton, 'blocks(L) < k + 1' esa 'blocks(L) <= k' ning o'zi."
  - q: "minMaxLoad'da qidiruvni lo = max(tasks) dan boshladik. lo = 0 qilsak va tekshiruvda 'vazifa limitdan katta bo'lsa alohida bloklash' qoidasi bo'lmasa nima xato bo'ladi?"
    options:
      - "Hech narsa: qidiruv bir-ikki qadam ko'proq ishlab, baribir max(tasks) dan yuqoriga chiqadi"
      - "Faqat tezlik buziladi: har tekshiruv kichik limitlarda O(n) o'rniga O(n^2) bo'lib qoladi"
      - "Overflow bo'ladi: lo = 0 dan boshlanganda mid hisobidagi yig'indi 32 bitga sig'may qoladi"
      - "Greedy limitdan katta vazifani ham o'z blokiga solib, noto'g'ri kichik javob berishi mumkin"
    answer: 3
    explain: "Greedy blokni cur + t > limit bo'lganda yangi bloklaydi, ammo t > limit bo'lsa ham yangi blokka qo'yadi va blok yig'indisi limitdan oshib qoladi. Shuning uchun lo = max(tasks) yoki tekshiruvdagi tushirib bo'lmaydi degan shart majburiy. Boshlang'ich lo qiymati tezlikdan ko'ra to'g'rilik uchun kerak."
  - q: "n = 10^5 ta vazifa, har biri <= 10^9, jami S <= 10^14. Javob bo'yicha binary search va O(n) tekshiruv bilan umumiy murakkablik?"
    options:
      - "O(n log S): log2(S) ga yaqin qadam, har qadamda O(n) tekshiruv"
      - "O(n * S): har bir mumkin bo'lgan limitni navbat bilan tekshiramiz"
      - "O(log S): javobni ikkiga bo'lish narxi, tekshiruv hisobga kirmaydi"
      - "O(n log n): vazifalarni saralab, keyin javobni ikkiga bo'lamiz"
    answer: 0
    explain: "Javob oralig'i uzunligi S dan oshmaydi, qadamlar soni log2(S) ga yaqin (10^14 uchun 47). Har qadamda O(n) tekshiruv: 10^5 * 47 = 4.7 * 10^6 operatsiya. O(n * S) chiziqli qidiruv yondashuvi 10^19 ga yaqin ish berardi. Saralash umuman kerak emas, tartib berilgan."
  - q: "k ta routerni nuqtalarga qo'yamiz va eng kichik masofa d ni maksimallashtiramiz. pred(d) = 'masofalar >= d bilan k ta joylash mumkin'. Oxirgi true topiladi. pred(mid) true bo'lganda lo = mid yozilsa, mid qanday hisoblanishi kerak?"
    options:
      - "lo + floor((hi - lo) / 2): pastga yaxlitlash har qanday yangilashda xavfsiz"
      - "lo + ceil((hi - lo) / 2): aks holda hi = lo + 1 da sikl to'xtamasligi mumkin"
      - "mid = hi: eng katta nomzodni tekshirsak, oxirgi true bir qadamda topiladi"
      - "mid = lo: chap chegaradan boshlasak, lo = mid hech bir true ni o'tkazib yubormaydi"
    answer: 1
    explain: "hi = lo + 1 va pred(lo) true bo'lsin. mid = lo bo'lsa, pred(mid) true bo'lib lo = mid o'zgarmaydi: cheksiz sikl. Yuqoriga yaxlitlansa mid = hi bo'ladi va diapazon albatta qisqaradi (lo = hi yoki hi = mid - 1 = lo). Birinchi true qidirganda pastga yaxlitlash va hi = mid bilan bu muammo yo'q."
  - q: "Haqiqiy sonlar oralig'ida (masalan, ildizni topishda) while (hi - lo > 1e-12) sikli lo = 0, hi = 1e18 bilan cheksiz aylanishi mumkin. Nega?"
    options:
      - "Chunki ildiz 1e18 dan katta bo'lib chiqsa, lo va hi unga hech qachon yaqinlasha olmaydi"
      - "Chunki binary search faqat butun indekslarda ishlaydi, haqiqiy sonlarda oraliq qisqarmaydi"
      - "Chunki katta sonlarda qo'shni double'lar farqi 1e-12 dan ancha katta bo'lib qoladi"
      - "Chunki Number butun sonlarni saqlaydi, (lo + hi) / 2 esa har safar pastga yaxlitlanadi"
    answer: 2
    explain: "Double'ning nisbiy aniqligi cheklangan: 1e9 atrofida qo'shni sonlar farqi 1.2 * 10^-7 ga yaqin. mid = (lo + hi) / 2 lo yoki hi ga teng chiqib qoladi va oraliq endi qisqarmaydi. Darsdagi tajriba hi - lo = 1.19e-7 da to'xtab qolganini ko'rsatdi. Chora: iteratsiyalar sonini qat'iy belgilash (60-100) yoki nisbiy aniqlik ishlatish."
  - q: "Fayllar ro'yxati a = [5, 9, 4, 12], H = 8 soat. Tezlik s da i-chi fayl ceil(a[i] / s) soat oladi, jami <= H bo'lishi kerak. Eng kichik butun s?"
    options:
      - "5"
      - "4"
      - "9"
      - "6"
    answer: 0
    explain: "s = 4: 2 + 3 + 1 + 3 = 9 soat > 8, yetmaydi. s = 5: 1 + 2 + 1 + 3 = 7 <= 8, yetadi. Predikat monoton (tezlik oshsa vaqt kamayadi), shuning uchun [1, max(a)] oralig'ida birinchi true topiladi. s = 6 ham yetadi, lekin eng kichik emas."
task:
  title: "Eng yuklangan server yuki minimal"
  prompt: |
    n ta vazifaning bajarilish vaqtlari `tasks` ro'yxatida tartib bilan berilgan. k ta server bor. Vazifalarni tartibni o'zgartirmasdan k tagacha ketma-ket bo'lakka (blokka) bo'lamiz va har bir blokni bitta serverga beramiz. Server yuki = blokdagi vaqtlar yig'indisi. `minMaxLoad(tasks, k)` funksiyasi eng yuklangan serverning yuki mumkin bo'lgan eng kichik qiymatini qaytarsin. Bloklar soni k dan oshmasligi kerak (kamroq blok ishlatish mumkin).

    Cheklovlar: 1 <= tasks.length <= 100000, 1 <= tasks[i] <= 10^9, 1 <= k <= tasks.length. Yig'indi 10^14 gacha bo'lishi mumkin (Number ichida aniq).

    Misollar:
    - `minMaxLoad([7, 2, 5, 10, 8], 2)` -> `18` ([7, 2, 5] va [10, 8])
    - `minMaxLoad([1, 2, 3, 4], 1)` -> `10`
    - `minMaxLoad([4, 4, 4], 3)` -> `4`
  lang: ts
  starter: |
    function minMaxLoad(tasks: number[], k: number): number {
      // Hozir hamma vazifa bitta serverga beriladi: k > 1 da noto'g'ri
      return tasks.reduce((sum, t) => sum + t, 0);
    }

    console.log(minMaxLoad([7, 2, 5, 10, 8], 2));
  solution: |
    function blocksNeeded(tasks: number[], limit: number): number {
      let blocks = 1;
      let current = 0;
      for (const t of tasks) {
        if (current + t > limit) {
          blocks++;
          current = t;
        } else {
          current += t;
        }
      }
      return blocks;
    }

    function minMaxLoad(tasks: number[], k: number): number {
      let lo = 0;
      let hi = 0;
      for (const t of tasks) {
        if (t > lo) lo = t;
        hi += t;
      }
      while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        if (blocksNeeded(tasks, mid) <= k) hi = mid;
        else lo = mid + 1;
      }
      return lo;
    }

    console.log(minMaxLoad([7, 2, 5, 10, 8], 2));
  solutionNotes: |
    - Optimallashtirishni qaror masalasiga aylantiramiz: "limit L bilan k ta blokka sig'adimi?". Greedy tekshiruv: bloklarni imkon qadar uzun qilamiz, sig'masa yangi blok ochamiz. Bloklar soni L ortganda o'smaydi, shuning uchun predikat monoton.
    - Qidiruv oralig'i: pastki chegara `max(tasks)` (eng katta vazifa biror blokka sig'ishi kerak, shu sababli tekshiruvda t > limit bo'lmaydi), yuqori chegara `sum(tasks)` (bitta blok). hi har doim yaroqli, shuning uchun `[lo, hi]` yopiq va natija `lo`.
    - Murakkablik: O(n log S) vaqt, S = yig'indi (qadamlar 47 ga yaqin), O(1) qo'shimcha xotira.
    - Nozik joy: yig'indi 10^14, ya'ni 2^53 dan ancha kichik, shuning uchun Number aniq. O(n * S) chiziqli qidiruv bu cheklovda ishlamaydi.
  checklist:
    - "Misollarda 18, 10 va 4 qaytadi"
    - "k = 1 da yig'indi, k = n da eng katta vazifa qaytadi"
    - "Kichik tasodifiy kirishlarda brute force natijasi bilan mos"
    - "n = 100000 va 10^9 qiymatlarda tez ishlaydi (yig'indi 10^14)"
---

## Muammo

Sizda n = 100 000 ta vazifa bor, ularning bajarilish vaqti log fayllarga ko'ra ma'lum. Vazifalar tartib bilan kelgan va tartibni o'zgartirib bo'lmaydi (masalan, ketma-ket yozuvlar). Ularni k = 50 ta serverga ketma-ket bo'laklarga bo'lib beramiz. Maqsad: eng yuklangan server yuki iloji boricha kichik bo'lsin.

To'g'ridan-to'g'ri yondashuv bo'linishlarni sanab chiqish: n - 1 ta kesish joyidan k - 1 tasini tanlash, ya'ni C(99 999, 49) ta variant, amalda cheksiz. DP bilan O(k n^2) yechim bor (66-78-darslar), lekin n = 10^5 uchun u ham katta. Javobning o'ziga qarasak, bu butun son. Balki javobni to'g'ridan-to'g'ri qurish o'rniga uni mumkin bo'lgan qiymatlar orasidan qidirish osonroqdir?

Hamma qiymatni ketma-ket sinash ham yaramaydi. Mumkin bo'lgan javoblar (eng katta vazifadan jami yig'indigacha) 5 * 10^7 ga yaqin, har birini tekshirish O(n) = 10^5: 5 * 10^12 qadam. Ammo bitta narsa bizga yordam beradi: bitta qiymat uchun "yetadimi?" degan savolga javob berish juda oson, va bu savolning javoblari tartibli.

## Asosiy g'oya

### Optimallash o'rniga qaror

Savolni o'zgartiramiz. "Eng kichik yuk qancha?" o'rniga "yuk limiti L bo'lsa, vazifalarni k tadan ko'p bo'lmagan blokka bo'lish mumkinmi?". Bu ha/yo'q savol, uni feasible(L) deymiz.

feasible(L) ni O(n) da hisoblash mumkin, greedy usulda: bloklarni imkon qadar uzun qilamiz. Vazifalarni tartib bilan ko'ramiz, joriy blokka qo'shsak yig'indi L dan oshmasa qo'shamiz, oshsa yangi blok ochamiz. Hosil bo'lgan bloklar soni blocks(L), shart: `blocks(L) <= k`.

### Monotonlik

L = 20 yetsa, L = 21 ham yetadi: o'sha bo'linishning har bir bloki 21 dan ham oshmaydi. Ya'ni feasible(L) true bo'lsa, undan katta hamma L uchun true. Ketma-ketlik `false, false, ..., false, true, true, ..., true` ko'rinishida: bir marta o'tish. Bizga kerak javob shu o'tish nuqtasi: birinchi true. Bu aynan 28-darsdagi `firstTrue` masalasi, faqat indekslar o'rniga qiymatlar oralig'ida.

```mermaid
flowchart LR
    A["optimallash: eng kichik L ni toping"] --> B["qaror: L yetadimi?"]
    B --> C{"L ortganda javob false dan true ga bir marta o'tadimi?"}
    C -- "ha" --> D["javob oralig'ida binary search"]
    C -- "yo'q" --> E["boshqa texnika: DP, ternary search, greedy"]
```

### Shablon: minimallashtirish

```ts
// pred(hi) true ekani oldindan ma'lum; [lo, hi] yopiq oraliq
function firstTrue(lo: number, hi: number, pred: (x: number) => boolean): number {
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (pred(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
```

Invariant: pred(hi) true, va birinchi true `[lo, hi]` da. 28-darsdagi `[lo, hi)` shakldan farqi: bu yerda hi ning o'zi ham javob bo'la oladi (masalan, hi = yig'indi, har doim yaroqli), shuning uchun oraliq yopiq. Sikl `lo == hi` da tugaydi va javob `lo`.

### Shablon: maksimallashtirish

Ba'zan eng katta yaroqli qiymat kerak: masalan, k ta routerni nuqtalarga shunday qo'yamizki, qo'shni routerlar orasidagi eng kichik masofa maksimal bo'lsin. pred(d) = "masofa kamida d bo'lishi sharti bilan k ta qo'yish mumkin". d kichik bo'lsa mumkin, d katta bo'lsa yo'q: ketma-ketlik `true, ..., true, false, ..., false`. Oxirgi true kerak.

```ts
// pred(lo) true ekani oldindan ma'lum
function lastTrue(lo: number, hi: number, pred: (x: number) => boolean): number {
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo + 1) / 2); // yuqoriga yaxlitlanadi
    if (pred(mid)) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}
```

Bu yerda `mid` yuqoriga yaxlitlanadi. Sabab: `lo = mid` yozayapmiz. `hi = lo + 1` bo'lganda pastga yaxlitlangan mid lo ga teng bo'lib, `lo = mid` o'zgarishsiz qoladi va sikl to'xtamaydi (28-darsdagi xato). Yuqoriga yaxlitlansa mid = hi bo'ladi va har ikki shoxda diapazon qisqaradi.

### Qo'lda bajarish

`tasks = [7, 2, 5, 10, 8]`, k = 2. Qidiruv oralig'i `[10, 32]`: pastki chegara eng katta vazifa 10, yuqorisi yig'indi 32.

| Qadam | lo | hi | mid | Greedy bloklar | blocks <= 2 | Natija |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 10 | 32 | 21 | [7, 2, 5], [10, 8] = 2 ta | ha | hi = 21 |
| 2 | 10 | 21 | 15 | [7, 2, 5], [10], [8] = 3 ta | yo'q | lo = 16 |
| 3 | 16 | 21 | 18 | [7, 2, 5], [10, 8] = 2 ta | ha | hi = 18 |
| 4 | 16 | 18 | 17 | [7, 2, 5], [10], [8] = 3 ta | yo'q | lo = 18 |
| tugadi | 18 | 18 | | | | javob 18 |

Jami 4 ta tekshiruv. 23 ta qiymatning hammasini sinash o'rniga 4 ta. Javob 18: bloklar `[7, 2, 5]` (14) va `[10, 8]` (18).

## Chuqurroq: asoslash, chegaralar va nozik holatlar

### Greedy tekshiruv nega to'g'ri

Savol: "bloklar soni <= k bo'lgan bo'linish limit L bilan mavjudmi?". Greedy eng kam bloklar sonini beradi. Isboti (almashtirish argumenti): ixtiyoriy yaroqli bo'linish olaylik. Uning birinchi bloki greedy birinchi blokidan uzun bo'la olmaydi, chunki greedy blokni limit ruxsat bergan eng uzun joygacha cho'zadi. Demak greedy'ning birinchi bloki oxiri yaroqli bo'linish birinchi blokining oxiridan kam emas. Qolgan vazifalarda greedy shundan boshlab xuddi shu mulohazani takrorlaydi (induksiya): har bir i-chi blok oxirida greedy yaroqli bo'linishdan orqada qolmaydi, shuning uchun uning bloklari soni kam yoki teng.

Bundan blocks(L) ham L ortganda o'smasligi ko'rinadi: kattaroq limitda hamma bloklar kamida shuncha cho'ziladi. Demak `blocks(L) <= k` monoton.

### Chegaralarni tanlash

- **Pastki chegara** javobdan oshmasligi kerak. Bizda javob >= max(tasks): eng katta vazifa biror blokka tushadi. Bundan kichik limit tekshirishga ma'no bermaydi, va greedy'da muammo ham chiqaradi: t > limit bo'lsa ham u yangi blok ochib, vazifani shu blokka soladi, blok limitdan oshadi, lekin hisob "yetdi" deb qoladi. Shuning uchun lo = max(tasks) yoki tekshiruvga `t > limit => false` shartini qo'shing.
- **Yuqori chegara** yaroqli bo'lishi kerak (pred(hi) true). Bizda hi = sum(tasks): bitta blok.
- Chegara qo'pol bo'lsa ham to'g'rilik buzilmaydi: qadamlar soni faqat log2(hi - lo) ga bog'liq, 10^18 uchun ham 60 qadam. Shart bitta: javob [lo, hi] da yotishi va pred(hi) true bo'lishi.

### Murakkablik

Qadamlar soni log2 (hi - lo + 1), har qadamda tekshiruv narxi C(n). Jami O(C(n) log S), bu yerda S javob oralig'i uzunligi. Bizning masalada C(n) = O(n), S <= 10^14: 10^5 * 47 = 4.7 * 10^6. Tajriba kodidagi n = 10^5, k = 50 holatida (qiymatlar 1-1000, S = 5 * 10^7) 25 ta tekshiruv yetdi, chiziqli qidiruv esa 5 * 10^7 ta tekshiruv talab qilardi.

Tekshiruv qimmatroq bo'lsa (O(n log n) yoki ichida boshqa qidiruv), umumiy narx shunga qarab o'sadi: bu texnikaning asosiy qiymati shuning uchun log S ko'paytuvchisi.

### Qachon predikat monoton emas

Monotonlikni faraz bilan qabul qilmang, asoslang. Xato misol: "ketma-ket bloklar soni aynan k bo'lsin". L ortganda blocks(L) kamayadi, demak `blocks(L) === k` false, keyin true, keyin yana false bo'ladi: monoton emas. Binary search o'rta nuqtada false ko'rib, qaysi tomonga ketishni bilmaydi. Yechim: predikatni `<= k` ko'rinishiga keltirish. Agar masala mohiyatan monoton bo'lmasa, boshqa texnika kerak: unimodal funksiyalar uchun ternary search (cp-algorithms'da bor), umumiy holda DP yoki sinab ko'rish.

### Haqiqiy sonlar

Javob haqiqiy son bo'lsa (ildiz, minimal radius, vaqt), oraliq `[lo, hi]` haqiqiy, `mid = (lo + hi) / 2`, va `pred(mid)` bo'yicha `lo = mid` yoki `hi = mid`. cp-algorithms uzluksiz qidirish O(log((R - L) / delta)) qadamda delta aniqlikka yetishini aytadi. Amaliy qoida: sikl shartini `hi - lo > eps` emas, iteratsiyalar soni (60-100 marta) bilan yozing. `eps` bilan sikl cheksiz aylanishi mumkin: katta qiymatlar atrofida qo'shni double'lar farqi eps dan katta bo'lib qoladi. Quyidagi kodda bu o'lchab ko'rsatiladi.

### Overflow va aniqlik

Yig'indilar 10^14 gacha bo'lganda Number aniq (2^53 qariyb 9 * 10^15). Tekshiruvda mid * count kabi ko'paytma 2^53 dan oshib ketishi mumkin: bunday holda BigInt yoki ko'paytmani bo'lishga almashtirish kerak (86-dars).

## Misol: eng yuklangan serverni minimallashtirish va routerlarni joylash

Birinchi kod: `blocksNeeded`, `minMaxLoad` (izlash qadamlari bilan), kichik tasodifiy kirishlar bo'yicha brute force bilan solishtirish va n = 10^5 vazifa uchun tekshiruvlar soni. Ikkinchi kod: routerlar, cheksiz sikl xatosi va haqiqiy sonlarda qidirish.

```ts run
function blocksNeeded(tasks: number[], limit: number): number {
  let blocks = 1;
  let current = 0;
  for (const t of tasks) {
    if (current + t > limit) {
      blocks++;
      current = t;
    } else {
      current += t;
    }
  }
  return blocks;
}

function minMaxLoad(tasks: number[], k: number, trace = false): { answer: number; checks: number } {
  let lo = Math.max(...tasks);
  let hi = tasks.reduce((sum, t) => sum + t, 0);
  let checks = 0;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const blocks = blocksNeeded(tasks, mid);
    checks++;
    if (trace) console.log(`lo=${lo} hi=${hi} mid=${mid} bloklar=${blocks} -> ${blocks <= k ? "hi = mid" : "lo = mid + 1"}`);
    if (blocks <= k) hi = mid;
    else lo = mid + 1;
  }
  return { answer: lo, checks };
}

// brute force: barcha bo'linishlar (faqat kichik n uchun)
function brute(tasks: number[], k: number): number {
  const n = tasks.length;
  let best = Infinity;
  const go = (start: number, left: number, worst: number): void => {
    if (start === n) {
      best = Math.min(best, worst);
      return;
    }
    if (left === 0) return;
    let sum = 0;
    for (let end = start; end < n; end++) {
      sum += tasks[end];
      go(end + 1, left - 1, Math.max(worst, sum));
    }
  };
  go(0, k, 0);
  return best;
}

console.log(JSON.stringify(minMaxLoad([7, 2, 5, 10, 8], 2, true)));

let state = 3;
const rnd = (): number => {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 4294967296;
};
let wrong = 0;
for (let t = 0; t < 300; t++) {
  const n = 1 + Math.floor(rnd() * 8);
  const tasks = Array.from({ length: n }, () => 1 + Math.floor(rnd() * 20));
  const k = 1 + Math.floor(rnd() * n);
  if (minMaxLoad(tasks, k).answer !== brute(tasks, k)) wrong++;
}
console.log(`brute force bilan nomuvofiqlik: ${wrong}`);

const big = Array.from({ length: 100000 }, () => 1 + Math.floor(rnd() * 1000));
const total = big.reduce((sum, t) => sum + t, 0);
const result = minMaxLoad(big, 50);
console.log(`n=100000, k=50: javob=${result.answer}, tekshiruvlar=${result.checks}`);
console.log(`chiziqli qidiruvda tekshiruvlar soni: ${total - Math.max(...big) + 1}`);
```

```text
lo=10 hi=32 mid=21 bloklar=2 -> hi = mid
lo=10 hi=21 mid=15 bloklar=3 -> lo = mid + 1
lo=16 hi=21 mid=18 bloklar=2 -> hi = mid
lo=16 hi=18 mid=17 bloklar=3 -> lo = mid + 1
{"answer":18,"checks":4}
brute force bilan nomuvofiqlik: 0
n=100000, k=50: javob=999673, tekshiruvlar=25
chiziqli qidiruvda tekshiruvlar soni: 49967388
```

Jadvaldagi to'rt qadam kodda ham chiqdi. 300 ta kichik tasodifiy kirishda brute force bilan nomuvofiqlik yo'q. Katta kirishda 5 * 10^7 atrofidagi javob oralig'ida atigi 25 ta tekshiruv kifoya qildi, chiziqli qidiruv esa qariyb 5 * 10^7 ta tekshiruv (har biri 10^5 qadam) talab qilardi.

Endi maksimallashtirish: routerlar. Nuqtalar saralangan: `[1, 2, 4, 8, 9]`, k = 3. Javob 3 bo'lishi kerak (masalan 1, 4, 8 yoki 1, 4, 9). Kod bundan tashqari `lo = mid` xatosini (pastga yaxlitlash bilan) va haqiqiy sonlardagi ikki yondashuvni ko'rsatadi.

```ts run
function canPlace(points: number[], k: number, gap: number): boolean {
  let placed = 1;
  let last = points[0];
  for (let i = 1; i < points.length; i++) {
    if (points[i] - last >= gap) {
      placed++;
      last = points[i];
    }
  }
  return placed >= k;
}

function maxMinGap(points: number[], k: number): number {
  let lo = 0;
  let hi = points[points.length - 1] - points[0];
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo + 1) / 2);
    if (canPlace(points, k, mid)) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

function maxMinGapBuggy(points: number[], k: number): { answer: number; stuck: boolean } {
  let lo = 0;
  let hi = points[points.length - 1] - points[0];
  let guard = 0;
  while (lo < hi) {
    if (++guard > 1000) return { answer: lo, stuck: true };
    const mid = lo + Math.floor((hi - lo) / 2); // pastga yaxlitlash: xato
    if (canPlace(points, k, mid)) lo = mid;
    else hi = mid - 1;
  }
  return { answer: lo, stuck: false };
}

const points = [1, 2, 4, 8, 9];
console.log(`maxMinGap = ${maxMinGap(points, 3)}`);
console.log(`maxMinGap, k=2 = ${maxMinGap(points, 2)}, k=5 = ${maxMinGap(points, 5)}`);
console.log(JSON.stringify(maxMinGapBuggy(points, 3)));

function sqrtBisect(x: number, iterations: number): number {
  let lo = 0;
  let hi = Math.max(1, x);
  for (let i = 0; i < iterations; i++) {
    const mid = (lo + hi) / 2;
    if (mid * mid <= x) lo = mid;
    else hi = mid;
  }
  return lo;
}
console.log(`sqrt(2): ${sqrtBisect(2, 60)} (Math.sqrt: ${Math.sqrt(2)})`);

let lo = 0;
let hi = 1e18;
let rounds = 0;
while (hi - lo > 1e-12 && rounds < 1000) {
  rounds++;
  const mid = (lo + hi) / 2;
  if (mid * mid <= 1e18) lo = mid;
  else hi = mid;
}
console.log(`eps sikli: ${rounds} aylanishdan keyin hi - lo = ${hi - lo}, lo = ${lo}`);
```

```text
maxMinGap = 3
maxMinGap, k=2 = 8, k=5 = 1
{"answer":2,"stuck":true}
sqrt(2): 1.414213562373095 (Math.sqrt: 1.4142135623730951)
eps sikli: 1000 aylanishdan keyin hi - lo = 1.1920928955078125e-7, lo = 1000000000
```

Birinchi qator 3: bu 1, 4, 8 kabi joylashuvdan chiqadi (qo'shni masofalar 3 va 4, eng kichigi 3). Ikkita router uchun 8 (1 va 9), beshta uchun 1 (hamma nuqta). `maxMinGapBuggy` pastga yaxlitlangan mid bilan 1000 qadamdan keyin to'xtatildi: cheksiz sikl. Haqiqiy sonlar: 60 iteratsiya yetadi, `sqrt(2)` ning ko'rinishi `Math.sqrt` dan oxirgi raqamda farq qiladi, bu normal (aniqlik chegarasi). `eps` sikli esa 1000 aylanishdan keyin ham to'xtamadi: `hi - lo` 1.19e-7 da qotib qoldi.

### Mashq: eng yuklangan server yuki minimal

`minMaxLoad(tasks, k)` ni yozing. Starter hamma vazifani bitta serverga beradi (k = 1 uchun to'g'ri javob). Yuqoridagi shablonni o'zingizning qadamlaringiz bilan to'ldiring: tekshiruv funksiyasi, oraliq `[max, yig'indi]` va birinchi true.

```ts run
function minMaxLoad(tasks: number[], k: number): number {
  // Hozir hamma vazifa bitta serverga beriladi: k > 1 da noto'g'ri
  return tasks.reduce((sum, t) => sum + t, 0);
}

console.log(minMaxLoad([7, 2, 5, 10, 8], 2));
```

```ts test
function bruteForce(tasks: number[], k: number): number {
  const n = tasks.length;
  let best = Infinity;
  const go = (start: number, left: number, worst: number): void => {
    if (start === n) {
      best = Math.min(best, worst);
      return;
    }
    if (left === 0) return;
    let sum = 0;
    for (let end = start; end < n; end++) {
      sum += tasks[end];
      go(end + 1, left - 1, Math.max(worst, sum));
    }
  };
  go(0, k, 0);
  return best;
}
check("misol: [7, 2, 5, 10, 8] va k = 2 uchun 18", () => minMaxLoad([7, 2, 5, 10, 8], 2) === 18);
check("k = 1 da yig'indi", () => minMaxLoad([1, 2, 3, 4], 1) === 10);
check("k = n da eng katta vazifa", () => minMaxLoad([4, 4, 4], 3) === 4 && minMaxLoad([1, 9, 2, 3], 4) === 9);
check("bitta vazifa", () => minMaxLoad([42], 1) === 42);
check("eng katta vazifa oxirida yoki boshida", () => minMaxLoad([1, 1, 1, 100], 2) === 100 && minMaxLoad([100, 1, 1, 1], 3) === 100);
check("tasodifiy 300 ta kichik kirish brute force bilan mos", () => {
  let s = 17;
  const rnd = (): number => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let t = 0; t < 300; t++) {
    const n = 1 + Math.floor(rnd() * 8);
    const tasks = Array.from({ length: n }, () => 1 + Math.floor(rnd() * 15));
    const k = 1 + Math.floor(rnd() * n);
    if (minMaxLoad(tasks, k) !== bruteForce(tasks, k)) return false;
  }
  return true;
});
check("100000 ta 10^9 vazifa: k = 1, k = n, k = n / 2", () => {
  const tasks = new Array(100000).fill(1e9);
  return minMaxLoad(tasks, 1) === 1e14 && minMaxLoad(tasks, 100000) === 1e9 && minMaxLoad(tasks, 50000) === 2e9;
});
```

Tahlil: yig'indi aniq, `firstTrue` chegaralari `[max, sum]`, har bir `mid` uchun O(n) tekshiruv. Starter k = 1 testlarida o'tadi, qolganlarida yiqiladi: ulardan har birida "bitta blokdan ko'p bo'lsa nima o'zgaradi" degan savol turibdi.

## Qachon qo'llamaslik kerak

- **Predikat monoton emas.** Bu texnikaning asosiy sharti. Monotonligini asoslay olmasangiz, bu yo'ldan yurmang. Masalan "aynan k ta blok" kabi shartlarni `<= k` ga keltirish kerak, keltirib bo'lmasa boshqa texnika.
- **Tekshiruv javobdan qimmatroq.** Javob oralig'i kichik (masalan, 1 dan 50 gacha) bo'lsa, hammasini sinab ko'rish ham arzon va soddaroq.
- **To'g'ridan-to'g'ri formula bor.** Javobni yopiq formula yoki chiziqli o'tish bilan topish mumkin bo'lsa (masalan, minimum, yig'indi), qidiruv ortiqcha.
- **Tekshiruvni qurish qiyin.** Greedy tekshiruv noto'g'ri bo'lsa (isbotsiz greedy), butun yechim noto'g'ri. Tekshiruvni brute force bilan kichik kirishlarda solishtiring (28-darsda va bu darsda shunday qildik).
- **Aniq tartib kerak, faqat qiymat emas.** Binary search faqat javob qiymatini beradi. Bo'linishning o'zini ham so'rashsa, topilgan javob bilan tekshiruvni yana bir marta ishga tushirib bo'linishni tiklaysiz.
- **Ko'p o'lchovli javob.** Ikki o'zgaruvchi birga qidirilsa, bitta binary search yetmaydi. Odatda biri bo'yicha qidirib, ikkinchisini tekshiruv ichida hal qilishga urinib ko'ring.

## Intervyuda

Tanib olish belgilari: "eng kichik ... eng katta ... minimallashtiring" va "maksimal qiymat minimal bo'lsin" (minimax), "kamida k ta ... maksimal masofa" (maximin), "H soat ichida ulgurish uchun eng kichik tezlik", "eng kichik hajm/quvvat", masala shartidagi cheklov esa katta (10^9) va javob butun. Alomat: javob qiymati oralig'ida tartiblangan va bitta qiymatni tekshirish oson.

Masala nomlari: "Capacity To Ship Packages Within D Days", "Split Array Largest Sum", "Koko Eating Bananas", "Aggressive Cows" va "Magnetic Force Between Two Balls" (maximin), "Find the Smallest Divisor Given a Threshold", "Sqrt(x)", "Median of Two Sorted Arrays" (bo'linish nuqtasi bo'yicha qidirish).

Intervyuda tartib: (1) savolni qaror masalasiga aylantiring va ayting, (2) monotonligini bir gapda asoslang ("L yetsa, L + 1 ham yetadi"), (3) chegaralarni yozing va nega yaroqli ekanini ayting, (4) tekshiruvni yozing, (5) minimallashtirishda `hi = mid`, maksimallashtirishda yuqoriga yaxlitlangan `lo = mid`, (6) murakkablik: O(tekshiruv * log(oraliq)). Ko'p xatolar: chegarani noto'g'ri tanlash (lo < max), maximin'da pastga yaxlitlash, tekshiruvdagi `<` va `<=` ni adashtirish, haqiqiy sonlarda eps bilan cheksiz sikl.

## Xulosa

- Optimallashtirish masalasi qaror masalasiga aylanadi: "x yetadimi?". Javob x bo'yicha monoton bo'lsa, javob oralig'ida binary search qo'llanadi.
- Minimallashtirish: birinchi true, `hi = mid` yoki `lo = mid + 1`, pred(hi) true bo'lishi shart. Maksimallashtirish: oxirgi true, `lo = mid`, `mid` yuqoriga yaxlitlanadi.
- Tekshiruv funksiyasi to'g'ri (greedy bo'lsa isbot bilan) va monoton bo'lishi shart; "aynan k" kabi shartlarni "<= k" ga keltiring.
- Murakkablik O(C * log S): C bitta tekshiruv narxi, S javob oralig'i uzunligi. Misolda 25 ta tekshiruv 5 * 10^7 tekshiruv o'rnini bosdi.
- Haqiqiy sonlarda iteratsiyalar sonini qat'iy belgilang; `hi - lo > eps` katta qiymatlarda cheksiz aylanishi mumkin.
- Chegaralar yaroqli bo'lishi shart (lo <= javob <= hi, pred(hi) true), aks holda xato javob chiqadi, hatto tezlik yaxshi bo'lsa ham.
