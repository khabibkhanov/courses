---
n: 11
slug: sliding-window
title: "Sliding window"
summary: "Sliding window: uzluksiz qism (subarray, substring) bo'yicha masalalarda oynani qayta hisoblamasdan siljitish. Qat'iy o'lchamli oyna, o'zgaruvchan oyna (eng uzun va eng qisqa shablonlari), Map bilan hisoblagich, nega jami O(n) ekanligi, qaysi shartda texnika ishlashi va manfiy sonlarda nega buzilishi, atMost(k) bilan sanash."
duration: 55
sources:
  - id: cph
    note: "Two pointers method va sliding window minimum bo'limlari: oyna chegaralari faqat oldinga siljiydi, shuning uchun jami O(n)"
  - id: tih
    note: "Array cheatsheet, Techniques bo'limi, sliding window: ikki ko'rsatkich bir yo'nalishda yuradi va bir-birini quvib o'tmaydi, har qiymat ko'pi bilan ikki marta ko'riladi; string cheatsheet'dagi substring masalalari"
  - id: cp-algo
    note: "Stack va queue modifikatsiyalari maqolasi: oynadagi minimum masalasi (sliding window minimum) navbat orqali, bu mavzu 20-darsda"
quiz:
  - q: "O'zgaruvchan oynada tashqi for (right) va ichida while (shart buzilgan) left++ sikli bor. Nega umumiy murakkablik O(n^2) emas, O(n)?"
    options:
      - "Chunki ichki while har bir right uchun ko'pi bilan bir marta ishlaydi"
      - "left faqat oldinga siljiydi, shuning uchun jami qadam 2n dan oshmaydi"
      - "Chunki ichki while oynani yarmiga qisqartiradi va log n qadam qiladi"
      - "Chunki oyna hajmi doimiy k, ichki while esa ko'pi bilan k qadam"
    answer: 1
    explain: "Ichki while har iteratsiyada left ni 1 ga oshiradi, left esa hech qachon kamaymaydi va n dan oshmaydi. Demak ichki siklning jami iteratsiyalari (barcha right bo'yicha) n dan oshmaydi. Bu 3-darsdagi 'bog'liq ichki chegara' holatidan farq qiladi: iteratsiyalar umumiy byudjetdan olinadi."
  - q: "Massivda manfiy sonlar bo'lishi mumkin. 'Yig'indisi kamida S bo'lgan eng qisqa uzluksiz qism' uchun o'zgaruvchan oyna nega to'g'ri ishlamaydi?"
    options:
      - "Chunki manfiy sonlarni qo'shishda yig'indi aniqligi yo'qolib boradi"
      - "Chunki manfiy sonlarda oyna hajmini oldindan doimiy qilib olish kerak"
      - "Chunki manfiy yig'indini Map kalitiga aylantirishda to'qnashuv bo'ladi"
      - "Chunki yig'indi monoton emas: oynani kengaytirish uni kamaytirishi mumkin"
    answer: 3
    explain: "Texnika monotonlikka tayanadi: oynani kengaytirish yig'indini oshiradi va qisqartirish kamaytiradi. Manfiy son qo'shsak yig'indi kamayadi, chetdan manfiy son olib tashlasak oshadi: 'yig'indi >= S' bo'lganda left ni surish javobni yaxshilash o'rniga yo'qotishi mumkin. Bunday holda prefix sum va deque yoki hash kerak (12 va 20 darslar)."
  - q: "left = 2, right = 5 bo'lsa oyna [left, right] (ikkala uch ham kiradi) nechta elementdan iborat?"
    options:
      - "4"
      - "3"
      - "5"
      - "6"
    answer: 0
    explain: "Ikkala uch kiritilganda uzunlik right - left + 1 = 5 - 2 + 1 = 4 (indekslar 2, 3, 4, 5). right - left = 3 qiymati bitta kam: bu 'chetlar orasidagi masofa', element soni emas. Oyna chegaralarini yarim ochiq [left, right) qilsangiz, uzunlik right - left bo'ladi."
  - q: "Massivda aniq k ta turli qiymatli uzluksiz qismlar sonini topish kerak. Qaysi yo'l to'g'ri?"
    options:
      - "Bitta oyna: turli qiymatlar soni k ga yetgan har right uchun 1 qo'shiladi"
      - "Bitta oyna: turlilar k dan oshsa left suriladi, uzunliklar qo'shiladi"
      - "atMost(k) - atMost(k - 1), atMost har right da oyna uzunligini qo'shadi"
      - "Faqat O(n^2) brute force: aniq k shartini oyna bilan ifodalab bo'lmaydi"
    answer: 2
    explain: "'Aniq k' sharti ichki oynaga o'tganda saqlanmaydi: to'g'ri oynani qisqartirsak turlilar soni k dan kamayib, oyna shartni buzadi, shuning uchun bitta siljuvchi oyna yetmaydi. 'Ko'pi bilan k' esa monoton: har bir right uchun mos left lar oralig'i bor va ular right - left + 1 ta qism beradi. Ayirma aynan k ta turlini qoldiradi."
  - q: "Qat'iy o'lchamli oyna (o'lcham k) da windowSum ni yangilash: right = i ga o'tganda qaysi element oynadan chiqadi?"
    options:
      - "a[i - k + 1]"
      - "a[i - k]"
      - "a[i - 1]"
      - "a[i + k]"
    answer: 1
    explain: "i - 1 da oyna [i - k, i - 1], i ga o'tganda [i - k + 1, i]. Demak a[i] qo'shiladi va a[i - k] chiqadi. a[i - k + 1] hali oynada qoladi. Dastlabki k elementdan keyin (i >= k) yangilash boshlanadi."
  - q: "Eng uzun oyna shablonida (shart buzilganda left oshiriladi) javobni qachon yangilash kerak?"
    options:
      - "while tugagach, ya'ni oyna yana to'g'ri bo'lganda"
      - "while'dan oldin, oyna shartni hali buzib turganda ham"
      - "Massiv tugagach bir marta, oxirgi oyna uzunligi bo'yicha"
      - "while ichida, har left oshganda, shart hali tiklanmasdan"
    answer: 0
    explain: "while tugagach oyna shartni qanoatlantiradi (to'g'ri oyna), uning uzunligi nomzod javob: best = max(best, right - left + 1). while dan oldin yangilasak buzilgan oynaning uzunligini yozib qo'yamiz va javob oshib ketadi. Eng qisqa oyna shablonida esa teskari: shart bajarilgan paytda (while ichida) yangilaymiz, keyin qisqartiramiz."
task:
  title: "Ko'pi bilan k ta turli belgili eng uzun qism"
  prompt: |
    `longestAtMostKDistinct(s, k)` funksiyasini yozing: `s` satrining uzluksiz qismi (substring) ichida ko'pi bilan `k` ta **turli** belgi bo'lgan eng uzun qismning uzunligini qaytarsin.

    Cheklovlar: 0 <= s.length <= 10^5, `s` faqat kichik lotin harflaridan iborat, 0 <= k <= 26. `k = 0` da javob 0. Vaqt O(n).

    Misollar:
    - `longestAtMostKDistinct("eceba", 2)` -> `3` ("ece")
    - `longestAtMostKDistinct("aa", 1)` -> `2`
    - `longestAtMostKDistinct("abc", 0)` -> `0`
  lang: ts
  starter: |
    function longestAtMostKDistinct(s: string, k: number): number {
      // Hozir faqat birinchi belgini tekshiradi
      return s.length > 0 && k > 0 ? 1 : 0;
    }

    console.log(longestAtMostKDistinct("eceba", 2));
  solution: |
    function longestAtMostKDistinct(s: string, k: number): number {
      if (k === 0) return 0;
      const counts = new Map<string, number>();
      let left = 0;
      let best = 0;
      for (let right = 0; right < s.length; right++) {
        const added = s[right];
        counts.set(added, (counts.get(added) ?? 0) + 1);
        while (counts.size > k) {
          const removed = s[left];
          const remaining = counts.get(removed)! - 1;
          if (remaining === 0) counts.delete(removed);
          else counts.set(removed, remaining);
          left++;
        }
        best = Math.max(best, right - left + 1);
      }
      return best;
    }

    console.log(longestAtMostKDistinct("eceba", 2));
  solutionNotes: |
    - Oyna [left, right] ichida turli belgilar soni `counts.size`. Invariant: while tugagach `counts.size <= k`.
    - right ni oldinga suramiz, belgini hisoblagichga qo'shamiz. Turli belgilar k dan oshsa, left dan boshlab belgilarni chiqaramiz va hisoblagichi 0 ga tushgan belgini Map'dan o'chiramiz (aks holda size noto'g'ri bo'ladi).
    - Murakkablik: right n marta, left ham ko'pi bilan n marta oshadi: O(n) vaqt. Xotira O(k) (hisoblagich ko'pi bilan k + 1 ta belgi saqlaydi).
    - Nozik joylar: k = 0 alohida tekshiriladi; belgining hisoblagichi 0 bo'lganda Map'dan o'chirish; best ni while dan keyin yangilash.
  checklist:
    - "k = 0 va bo'sh satrda 0 qaytadi"
    - "Hisoblagich 0 ga tushgan belgi Map'dan o'chiriladi"
    - "Javob while dan keyin, oyna to'g'ri bo'lganda yangilanadi"
    - "n = 10^5 da O(n) vaqtda ishlaydi"
---

## Muammo

Server log'ida har daqiqadagi so'rovlar soni yozilgan: n = 100 000 ta o'lchov. Savol: ketma-ket k daqiqalik qaysi oraliqda jami so'rovlar soni eng ko'p? Sodda yechim har boshlang'ich nuqtadan k ta sonni yig'adi. Narxi (n - k + 1) * k. n = 100 000 va k = 50 000 da bu 2.5 milliard qo'shish.

Ikkinchi tipik vaziyat: foydalanuvchi sessiyasidagi so'rovlar ID'lari ketma-ketligida hech bir ID takrorlanmagan eng uzun uzluksiz bo'lakni topish. Har boshlang'ich nuqtadan takror uchramaguncha yurish yana kvadratik ish beradi.

Ikkala holatda ham qo'shni oraliqlar deyarli bir xil elementlardan iborat. [i, i + k - 1] oraliqdan [i + 1, i + k] ga o'tganda faqat bitta element chiqadi va bitta element kiradi, qolgan k - 1 ta element o'sha-o'sha. Sodda yechim ularni qaytadan hisoblayapti.

```ts run
function maxWindowNaive(a: number[], k: number): { best: number; ops: number } {
  let best = -Infinity;
  let ops = 0;
  for (let start = 0; start + k <= a.length; start++) {
    let sum = 0;
    for (let i = start; i < start + k; i++) {
      sum += a[i];
      ops++;
    }
    best = Math.max(best, sum);
  }
  return { best, ops };
}

function maxWindowSliding(a: number[], k: number): { best: number; ops: number } {
  let sum = 0;
  let ops = 0;
  for (let i = 0; i < k; i++) {
    sum += a[i];
    ops++;
  }
  let best = sum;
  for (let i = k; i < a.length; i++) {
    sum += a[i] - a[i - k]; // yangi element kiradi, eski chiqadi
    ops++;
    best = Math.max(best, sum);
  }
  return { best, ops };
}

for (const n of [1000, 2000, 4000]) {
  const a: number[] = [];
  for (let i = 0; i < n; i++) a.push((i * 37) % 101);
  const k = n / 2;
  const naive = maxWindowNaive(a, k);
  const sliding = maxWindowSliding(a, k);
  console.log(`n=${n} k=${k} naive=${naive.ops} sliding=${sliding.ops} bir xil=${naive.best === sliding.best}`);
}
```

```text
n=1000 k=500 naive=250500 sliding=1000 bir xil=true
n=2000 k=1000 naive=1001000 sliding=2000 bir xil=true
n=4000 k=2000 naive=4002000 sliding=4000 bir xil=true
```

Naive amallar soni to'rt baravar o'sdi (kvadratik), sliding esa ikki baravar (chiziqli). Bu texnika **sliding window** (siljuvchi oyna): massivning uzluksiz qismini "oyna" deb ko'ramiz va uni boshdan oxirga siljitamiz, har siljishda oynaning natijasini noldan emas, farq bo'yicha yangilaymiz.

## Asosiy g'oya

### Qat'iy o'lchamli oyna

Oyna uzunligi k oldindan berilgan. `windowSum` ni birinchi k element bilan boshlaymiz. Keyin `i = k, k + 1, ...` da `windowSum += a[i] - a[i - k]`: yangi `a[i]` kiradi, `a[i - k]` chiqadi. Trace: `a = [2, 1, 5, 1, 3, 2]`, `k = 3`.

| i | Qo'shiladi | Chiqadi | Oyna | windowSum |
| --- | --- | --- | --- | --- |
| 0, 1, 2 | 2, 1, 5 | - | [2, 1, 5] | 8 |
| 3 | 1 | a[0] = 2 | [1, 5, 1] | 8 + 1 - 2 = 7 |
| 4 | 3 | a[1] = 1 | [5, 1, 3] | 7 + 3 - 1 = 9 |
| 5 | 2 | a[2] = 5 | [1, 3, 2] | 9 + 2 - 5 = 6 |

Eng katta yig'indi 9. Natija O(n): har element bir marta qo'shiladi va bir marta ayriladi. Yig'indi o'rniga har qanday "qaytariladigan" statistika ishlaydi: yig'indi, ko'paytma (nol bo'lmasa), belgilar soni, hisoblagichlar. Maksimum esa qaytarilmaydi (eski maksimum chiqib ketsa, yangisi nima?), uning uchun monotonic queue kerak (20-dars).

### O'zgaruvchan oyna

Ko'p masalada oyna uzunligi berilmagan: "shartni qanoatlantiradigan eng uzun" yoki "eng qisqa" oyna kerak. Shu yerda sliding window kuchli. Ikkita ko'rsatkich `left` va `right` oynaning chegaralari. Qoida:

1. `right` ni bittadan oldinga suramiz, elementni oynaga qo'shamiz.
2. Oyna shartni buzgan bo'lsa, `left` ni shart tiklanguncha suramiz va chiqayotgan elementlarni oynadan olib tashlaymiz.
3. Oyna to'g'ri bo'lgan paytda javobni yangilaymiz.

**Misol: takrorlanmaydigan eng uzun qism** (eng uzun shablon). Shart: oynadagi hamma belgi har xil. Hisoblagich Map'da belgi bo'yicha saqlanadi. Oynaga belgi qo'shsak va uning hisoblagichi 1 dan katta bo'lsa, shart buzilgan: hisoblagich 1 ga tushguncha chapdan chiqaramiz. Trace: `s = "abcbad"`.

| right | Belgi | Chiqarilgan | Oyna [left, right] | Uzunlik | best |
| --- | --- | --- | --- | --- | --- |
| 0 | a | - | [0, 0] "a" | 1 | 1 |
| 1 | b | - | [0, 1] "ab" | 2 | 2 |
| 2 | c | - | [0, 2] "abc" | 3 | 3 |
| 3 | b | a, b (left 0 dan 2 gacha) | [2, 3] "cb" | 2 | 3 |
| 4 | a | - | [2, 4] "cba" | 3 | 3 |
| 5 | d | - | [2, 5] "cbad" | 4 | 4 |

right = 3 da `b` takrorlandi: chapdan `a` chiqdi (hali `b` 2 ta), keyin birinchi `b` chiqdi va endi `b` bitta. Javob 4, oyna "cbad".

```ts run
function longestUnique(s: string): { length: number; start: number; steps: number } {
  const counts = new Map<string, number>();
  let left = 0;
  let best = 0;
  let start = 0;
  let steps = 0;
  for (let right = 0; right < s.length; right++) {
    const added = s[right];
    counts.set(added, (counts.get(added) ?? 0) + 1);
    steps++;
    while (counts.get(added)! > 1) {
      const removed = s[left];
      counts.set(removed, counts.get(removed)! - 1);
      left++;
      steps++;
    }
    if (right - left + 1 > best) {
      best = right - left + 1;
      start = left;
    }
  }
  return { length: best, start, steps };
}

for (const s of ["abcbad", "abcabcbb", "bbbbb", "pwwkew", ""]) {
  const r = longestUnique(s);
  console.log(`"${s}" -> length=${r.length} start=${r.start} steps=${r.steps}`);
}
```

```text
"abcbad" -> length=4 start=2 steps=8
"abcabcbb" -> length=3 start=0 steps=15
"bbbbb" -> length=1 start=0 steps=9
"pwwkew" -> length=3 start=2 steps=9
"" -> length=0 start=0 steps=0
```

Qadamlar soni (`steps`) har qatorda 2n dan oshmaydi: "abcbad" (n = 6) da 8, "abcabcbb" (n = 8) da 15, "bbbbb" (n = 5) da 9. Har belgi oynaga ko'pi bilan bir marta kiradi va ko'pi bilan bir marta chiqadi.

**Eng qisqa shablon.** Masalan, musbat sonlardan iborat massivda yig'indisi kamida S bo'lgan eng qisqa uzluksiz qism. Bu yerda tartib teskari: `right` ni oshirib yig'indiga qo'shamiz; **shart bajarilgan ekan** (`sum >= S`), while ichida javobni yangilaymiz va `left` ni oshirib oynani qisqartiramiz, shart buzilmaguncha.

```ts run
function shortestAtLeast(a: number[], target: number): number {
  let left = 0;
  let sum = 0;
  let best = Infinity;
  for (let right = 0; right < a.length; right++) {
    sum += a[right];
    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= a[left];
      left++;
    }
  }
  return best === Infinity ? 0 : best;
}

console.log(shortestAtLeast([2, 3, 1, 2, 4, 3], 7));
console.log(shortestAtLeast([1, 1, 1, 1], 10));
console.log(shortestAtLeast([5], 5));
```

```text
2
0
1
```

`[2, 3, 1, 2, 4, 3]` va S = 7 da oyna `[4, 3]` (uzunligi 2) eng qisqa. Ikkinchi chaqiruvda yig'indi 4 ga yetmaydi va javob 0 ("topilmadi" belgisi).

## Chuqurroq: qachon ishlaydi va qachon ishlamaydi

### Murakkablik isboti

Tashqi sikl n marta ishlaydi. `left` faqat oshadi (0 dan n gacha) va har iteratsiyada ichki `while` uni aniq 1 ga oshiradi. Demak ichki sikl iteratsiyalarining **jami** (hamma `right` lar bo'yicha) n dan oshmaydi. Umumiy qadamlar `n + n = 2n`, ya'ni O(n). Bu amortizatsiyalangan hisob (5-dars): alohida `right` uchun ichki sikl ko'p ishlashi mumkin, lekin umumiy ish kichik. Tech Interview Handbook ham shuni aytadi: ikki ko'rsatkich bir yo'nalishda yuradi va bir-birini quvib o'tmaydi, shuning uchun har qiymat ko'pi bilan ikki marta ko'riladi.

### Monotonlik sharti

Texnikaning to'g'riligi bitta xususiyatga tayanadi: **oyna to'g'ri bo'lsa, uning har qanday ichki oynasi ham to'g'ri** (eng uzun shablon uchun), yoki **oyna kengaygan sari shart hech qachon yo'qolmaydi** (eng qisqa shablon uchun). Takrorlanmaslik shartida shunday: to'g'ri oynani qisqartirsak, takror paydo bo'lmaydi. "Ko'pi bilan k turli belgi"da ham. Shunga ko'ra `left` ni bir marta o'tkazib yuborsak, kerakli oynani yo'qotmaymiz.

Shart monoton bo'lmasa, ishlamaydi. Eng muhim misol: **manfiy sonlar**. "Yig'indisi kamida S bo'lgan eng qisqa qism" uchun yuqoridagi kodni `a = [1, -1, 5]`, S = 5 ga qo'llang. right = 2 da yig'indi 5 >= 5, javob 3 yoziladi, keyin `a[0] = 1` chiqariladi (yig'indi 4 < 5) va sikl to'xtaydi. To'g'ri javob esa 1 (faqat `[5]`). Sababi: oynaning chap qismida manfiy element (-1) bor, uni olib tashlash yig'indini **oshirardi**, lekin algoritm `left` ni faqat bir tomonlama suradi va oynani qisqartirish yig'indini kamaytiradi deb hisoblaydi. Musbat sonlarda bu doim to'g'ri, manfiy sonlar bor bo'lsa yo'q. Bunday holda prefix sum va hash (12-dars) yoki monotonic deque (20-dars) ishlating.

### Hisoblagichni yuritish

Map hisoblagichi oynadagi elementlar sonini yuritadi. Ikkita nozik joy. Birinchisi: hisoblagich 0 ga tushganda kalitni Map'dan **o'chirish**, aks holda `counts.size` "turli belgilar soni" sifatida noto'g'ri bo'ladi. Ikkinchisi: oyna chegarasi: `right - left + 1` ikkala uchi kiritilgan oyna uzunligi. `right - left` bitta kam.

Alifbo kichik va ma'lum bo'lsa (a-z) Map o'rniga uzunligi 26 bo'lgan massiv va `s.charCodeAt(i) - 97` ishlatish tezroq: u ham O(1) kirish, lekin konstantasi kichik.

### Sanash: atMost(k)

"Nechta uzluksiz qism shartni qanoatlantiradi" masalasi ham oynada yechiladi, shart monoton bo'lsa: har `right` uchun mos `left` lar oralig'i `[left, right]` bo'ladi va shu `right` da tugaydigan to'g'ri qismlar soni `right - left + 1` (har bir left dan right gacha bitta qism). "Ko'pi bilan k turli qiymat" shuni beradi. "Aniq k turli qiymat" monoton emas, shuning uchun `atMost(k) - atMost(k - 1)`: ko'pi bilan k ta turlilar ichidan ko'pi bilan k - 1 ta turlilarni ayiramiz, qolgani aniq k.

```ts run
function atMostK(a: number[], k: number): number {
  if (k < 0) return 0;
  const counts = new Map<number, number>();
  let left = 0;
  let total = 0;
  for (let right = 0; right < a.length; right++) {
    counts.set(a[right], (counts.get(a[right]) ?? 0) + 1);
    while (counts.size > k) {
      const gone = counts.get(a[left])! - 1;
      if (gone === 0) counts.delete(a[left]);
      else counts.set(a[left], gone);
      left++;
    }
    total += right - left + 1;
  }
  return total;
}

function exactlyKBrute(a: number[], k: number): number {
  let total = 0;
  for (let i = 0; i < a.length; i++) {
    const seen = new Set<number>();
    for (let j = i; j < a.length; j++) {
      seen.add(a[j]);
      if (seen.size === k) total++;
    }
  }
  return total;
}

const arr = [1, 2, 1, 3, 2, 1, 2];
for (const k of [1, 2, 3]) {
  const fast = atMostK(arr, k) - atMostK(arr, k - 1);
  console.log(`k=${k} oyna=${fast} brute=${exactlyKBrute(arr, k)}`);
}
```

```text
k=1 oyna=7 brute=7
k=2 oyna=8 brute=8
k=3 oyna=13 brute=13
```

Jami uzluksiz qismlar 7 * 8 / 2 = 28 ta, va 7 + 8 + 13 = 28: har qism bitta k ga tushadi. Bu o'z-o'zini tekshirish: oyna usuli va brute force bir xil javob berdi.

### Oyna ichidagi maksimum

Oyna yig'indisi, soni, hisoblagichi yangilanadi. Maksimum yoki minimum esa chiqayotgan element maksimum bo'lsa yangisini topish kerak: bunga monotonic queue (20-dars) javob beradi, har bir oyna uchun O(1) amortizatsiyalangan vaqt bilan.

## Misol: ko'pi bilan k ta turli belgi

Sliding window shablonini yuqoridagi eng uzun shabloniga moslaymiz. Shart: `counts.size <= k` (turli belgilar soni). Trace: `s = "eceba"`, `k = 2`.

| right | Belgi | counts | Chiqarish | Oyna | best |
| --- | --- | --- | --- | --- | --- |
| 0 | e | e:1 | - | "e" | 1 |
| 1 | c | e:1 c:1 | - | "ec" | 2 |
| 2 | e | e:2 c:1 | - | "ece" | 3 |
| 3 | b | e:2 c:1 b:1 (size 3 > 2) | e (left 0), c (left 1, c o'chdi) | "eb" (left = 2) | 3 |
| 4 | a | e:1 b:1 a:1 (size 3 > 2) | e (left 2, e o'chdi) | "ba" (left = 3) | 3 |

Javob 3. right = 3 da `size = 3 > 2` bo'ldi: left = 0 dagi `e` hisoblagichi 2 dan 1 ga tushdi (oynada qoldi), keyin left = 1 dagi `c` 0 ga tushib o'chirildi va `size` 2 ga qaytdi.

### Mashq: ko'pi bilan k ta turli belgili eng uzun qism

`longestAtMostKDistinct(s, k)` ni yozing.

```ts run
function longestAtMostKDistinct(s: string, k: number): number {
  // Hozir faqat birinchi belgini tekshiradi
  return s.length > 0 && k > 0 ? 1 : 0;
}

console.log(longestAtMostKDistinct("eceba", 2));
```

```ts test
check("oddiy holat: eceba, k = 2", () => longestAtMostKDistinct("eceba", 2) === 3);
check("hamma belgi bir xil, k = 1", () => longestAtMostKDistinct("aa", 1) === 2);
check("k = 0 da javob 0", () => longestAtMostKDistinct("abc", 0) === 0);
check("bo'sh satr", () => longestAtMostKDistinct("", 3) === 0);
check("k butun alifbodan katta yoki teng: hamma satr", () => longestAtMostKDistinct("abcabc", 26) === 6);
check("k = 1: eng uzun bir xil belgili qator", () => longestAtMostKDistinct("aabbbcc", 1) === 3);
check("oyna o'rtada joylashgan", () => longestAtMostKDistinct("xxabababyy", 2) === 6);
check("n = 100000, 26 ta harf davriy, k = 5", () => {
  let s = "";
  const parts: string[] = [];
  for (let i = 0; i < 100000; i++) parts.push(String.fromCharCode(97 + (i % 26)));
  s = parts.join("");
  return longestAtMostKDistinct(s, 5) === 5 && longestAtMostKDistinct(s, 26) === 100000;
});
```

## Qachon qo'llamaslik kerak

- **Manfiy sonlar va monoton bo'lmagan shartlar.** Yuqorida ko'rilgan: oyna chetini surish javobni yo'qotishi mumkin. Prefix sum (12-dars) + hash yoki deque (20-dars).
- **Uzluksiz bo'lmagan qismlar (subsequence).** Oyna faqat uzluksiz bo'lak uchun. Subsequence masalalari odatda DP (66-dars va keyingilar).
- **Oyna ichidagi tartib yoki o'rta qiymat kerak bo'lganda.** Mediana, k-chi eng katta kabi statistikalar oddiy hisoblagich bilan yangilanmaydi: ikki heap (48-dars) yoki balanslangan daraxt kerak.
- **Bir marta o'tish yetadigan sodda masalalar.** Faqat maksimum yig'indili qism bo'lsa va tabiiy hal bor bo'lsa (Kadane), oyna kerak emas.
- **So'rovlar ko'p va oyna tasodifiy.** Har xil `[l, r]` so'rovlari uchun prefix sum (12-dars) bitta so'rovni O(1) da javoblaydi, oyna esa bitta o'tishda bitta oynalar oilasini ko'radi.

## Intervyuda

Tanib olish belgilari: "uzluksiz qism (subarray, substring)", "eng uzun" yoki "eng qisqa", "ko'pi bilan k ta", "o'lchami k bo'lgan har bir oyna". Tech Interview Handbook sliding window'ni massiv va satr masalalarining asosiy texnikasi sifatida ajratadi va ko'p substring masalalarini shu bilan yechishni tavsiya qiladi.

Klassik masalalar (nomlar ro'yxati): "Longest Substring Without Repeating Characters", "Minimum Size Subarray Sum", "Minimum Window Substring", "Longest Repeating Character Replacement", "Permutation in String", "Maximum Average Subarray", "Subarrays with K Different Integers", "Sliding Window Maximum".

Ko'p xatolar: manfiy sonlarda qo'llash; hisoblagich 0 ga tushganda Map'dan o'chirmaslik; javobni while dan oldin yangilash; `right - left` ni uzunlik deb olish; eng qisqa shablonida javobni while dan keyin yangilash (shart buzilgan oyna yozilib qoladi); bo'sh kirishda `Infinity` ni qaytarish. Intervyuda amortizatsiyani tushuntiring: ichki while bor, lekin `left` faqat oldinga yuradi, shuning uchun O(n).

## Xulosa

- Sliding window uzluksiz qism masalalarida qo'shni oynalarning umumiy qismini qayta hisoblamaydi: bitta element kiradi, bitta chiqadi. Qat'iy o'lchamda `sum += a[i] - a[i - k]`, n = 4000, k = 2000 da 4 002 000 ga qarshi 4000 amal.
- O'zgaruvchan oyna: `right` bilan kengaytiramiz, shart buzilsa `left` bilan qisqartiramiz. Eng uzun shablonda javob while dan keyin, eng qisqa shablonda while ichida yangilanadi.
- Murakkablik O(n): `left` va `right` faqat oldinga yuradi, har indeks bir marta kiradi va bir marta chiqadi (jami ko'pi bilan 2n qadam).
- Texnika monotonlikka tayanadi: to'g'ri oynaning qismi ham to'g'ri bo'lishi kerak. Manfiy sonlar yig'indi shartini buzadi; u holda prefix sum yoki deque.
- Map hisoblagichida 0 ga tushgan kalitni o'chiring, oyna uzunligi `right - left + 1`.
- Sanash masalalarida `atMost(k)` har right uchun `right - left + 1` qo'shadi; aniq k uchun `atMost(k) - atMost(k - 1)`.
