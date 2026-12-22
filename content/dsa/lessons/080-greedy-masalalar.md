---
n: 80
slug: greedy-masalalar
title: "Greedy masalalari: interval scheduling, jump game, gas station"
summary: "Uchta klassik greedy masala to'liq tahlil bilan: maksimal sondagi kesishmaydigan intervallar (eng erta tugaydigani birinchi), jump game va minimal sakrashlar (erishish mumkin bo'lgan oraliqni kengaytirish), gas station (jami balans va noldan qayta boshlash). Har birida qarshi misollar, almashtirish yoki 'oldinda qolmaydi' isboti, qo'lda bajarilish jadvali va brute force bilan stress-test."
duration: 60
sources:
  - id: erickson
    note: "Greedy Algorithms bobi: interval scheduling (eng erta tugash vaqti bo'yicha tanlash) va uning to'g'riligi isboti"
  - id: cph
    note: "Greedy algorithms bobi: 'scheduling' bo'limi: tadbirlarni tanlash masalasi va qaysi tartiblash mezoni ishlashini solishtirish"
  - id: tih
    note: "Interval sahifasi (algorithms): intervyuda yopiq va yarim ochiq chegarani aniqlashtirish maslahati, intervallar bo'yicha mashq masalalari ro'yxati"
quiz:
  - q: "Intervallar [0,10), [1,3), [3,5), [5,7). 'Eng erta boshlanadigani birinchi' strategiyasi (sig'sa oladi) nechta intervalni tanlaydi va optimal nechta?"
    options:
      - "3 ta, optimal ham 3 ta"
      - "2 ta, optimal 4 ta"
      - "1 ta, optimal 3 ta"
      - "4 ta, optimal 4 ta"
    answer: 2
    explain: "Eng erta boshlanadigani [0,10): u qolgan hammasini yopadi, natija 1 ta. Optimal [1,3), [3,5), [5,7): 3 ta (chegara nuqtalari tegib o'tadi, kesishmaydi). Boshlanish vaqti bo'yicha tanlash uzun intervalni oldinga olib chiqadi. Tugash vaqti bo'yicha tanlash esa [1,3) ni, keyin [3,5) va [5,7) ni oladi."
  - q: "Nega interval scheduling'da eng erta tugaydigan intervalni tanlash xavfsiz?"
    options:
      - "Chunki u doim eng qisqa interval bo'ladi, qisqa intervallar esa vaqt o'qida kam joy egallaydi"
      - "Chunki optimal yechimning birinchi intervalini u bilan almashtirsak, intervallar soni saqlanadi"
      - "Chunki u eng kam sonli intervallar bilan kesishadi, shuning uchun uni olishga isbot shart emas"
      - "Chunki tugash vaqti bo'yicha tartiblash O(n log n) da ishlaydi va barcha variantlarni qamraydi"
    answer: 1
    explain: "Optimal yechimning birinchi intervali g dan keyin tugaydi yoki unga teng (g eng erta tugaydigan), keyingi intervallar esa birinchi intervalning tugashidan keyin boshlanadi, demak g ning tugashidan ham keyin: kesishish yo'q. Eng qisqa interval strategiyasi qarshi misolga ega ([1,5), [4,6), [5,9): eng qisqa [4,6) ikkala boshqasini yopadi). 'Isbot shart emas' deb bo'lmaydi, shuning uchun tartiblash mezoni to'g'ri tanlanishi kerak."
  - q: "Kod `if (interval.start > lastEnd)` shartidan foydalanadi (>= emas), intervallar yarim ochiq [start, end). [1,3), [3,5), [5,7) uchun natija nima?"
    options:
      - "3 ta: > sharti yarim ochiq intervallarni to'g'ri ajratadi"
      - "1 ta: faqat [1,3), qolganlari unga tegib turadi"
      - "1 ta: [1,3) dan keyin lastEnd yangilanmay, 7 bo'lib qoladi"
      - "2 ta: [1,3) va [5,7); 3 > 3 yolg'on, [3,5) tashlanadi"
    answer: 3
    explain: "[1,3) olinadi (lastEnd = -Infinity dan katta), lastEnd = 3. [3,5): 3 > 3 yolg'on, tashlanadi. [5,7): 5 > 3 to'g'ri, olinadi. Jami 2, to'g'ri javob 3. Yarim ochiq intervallarda tegib turish kesishish emas, shuning uchun shart start >= lastEnd. Agar masala yopiq intervallar [start, end] desa, > to'g'ri bo'lardi. Chegara shartini masalada aniqlash kerak."
  - q: "Jump game: nums = [2, 1, 0, 0, 3], nums[i] - i-katakdan ko'pi bilan sakrash uzunligi. Oxirgi katakka yetish mumkinmi va greedy qayerda javob beradi?"
    options:
      - "Mumkin: 0-katakdan 2-katakka, keyin 3 qadam bilan oxiriga sakraladi"
      - "Mumkin emas: i = 3 da i > far (far = 2) bo'lgani uchun false qaytadi"
      - "Mumkin emas: i = 2 da nums[i] = 0 ko'rinishi bilan false qaytadi"
      - "Mumkin: far = max(i + nums[i]) oxirida 4 ga yetadi, demak true"
    answer: 1
    explain: "far har qadamda max(far, i + nums[i]): i = 0 da 2, i = 1 da max(2, 2) = 2, i = 2 da max(2, 2) = 2. i = 3 ga kelganda 3 > far = 2: 3-katakka hech qaysi oldingi katakdan yetib bo'lmaydi. Nol qiymatning o'zi to'siq emas: to'siq - erishiladigan oraliq [0, far] ning tugashi. Bu yerda 0 va 1 dan ko'pi bilan 2-katakka, 2-katakdan esa 0 uzunlikda sakraladi, shuning uchun 3-katakka yetib bo'lmaydi."
  - q: "Gas station'da s dan boshlab j-stansiyada tank manfiy bo'ldi. Nega keyingi nomzod s + 1 emas, j + 1 bo'ladi?"
    options:
      - "s + 1 dan davom etish shart, chunki u yerdan boshlansa oraliqdagi minus yo'qolishi mumkin"
      - "Jami gas jami cost dan kam bo'lmagani uchun j + 1 dan boshqa nomzodni ko'rish taqiqlanadi"
      - "s dan keyingi stansiyalar sikl ichida ko'rilgani uchun ular tekshirilgan deb hisoblanadi"
      - "s..j dagi har qanday k dan bo'sh bak bilan boshlash s dan yaxshi emas va j dan o'tolmaydi"
    answer: 3
    explain: "s dan boshlaganda k ga kelgan tank >= 0 (j dan oldin to'xtamagan). k dan bo'sh bak bilan boshlasak, s dan kelganga nisbatan tank kam yoki teng bo'ladi va j da ham manfiy bo'ladi. Shuning uchun s..j orasidagi hech biri boshlang'ich bo'la olmaydi, keyingi nomzod j + 1. Natijada massiv bir marta o'tiladi. Bu 'tekshirilgan deb hisoblash' emas, isbot."
  - q: "Minimal sakrashlar: nums = [3, 1, 1, 1, 1, 1], nums[i] - ko'pi bilan sakrash uzunligi. Greedy (curEnd va far bilan) javobi?"
    options:
      - "3"
      - "2"
      - "5"
      - "4"
    answer: 0
    explain: "i = 0: far = 3, i == curEnd = 0: jumps = 1, curEnd = 3. i = 1, 2: far = 3. i = 3: far = 4, i == curEnd: jumps = 2, curEnd = 4. i = 4: far = 5, i == curEnd: jumps = 3, curEnd = 5 (oxirgi indeks). Yo'l 0 -> 3 -> 4 -> 5 (3 ta sakrash). 2 ta sakrash yetmaydi: 0 dan eng ko'pi 3 ga, 3 dan eng ko'pi 4 ga o'tiladi."
task:
  title: "Gas station: aylanma marshrutning boshlang'ich stansiyasi"
  prompt: |
    Aylana yo'lda n ta stansiya bor, i-stansiyadan keyingisiga (oxirgisidan 0-chiga) o'tish. Mashina bak hajmi cheksiz, boshida bak bo'sh. `i`-stansiyada `gas[i]` litr benzin quyiladi, keyingi stansiyaga o'tish uchun `cost[i]` litr kerak. Mashina `s` stansiyadan boshlab ketma-ket (0 dan n - 1 tomonga, aylana bo'ylab) barcha stansiyalardan o'tib, yana `s` ga qaytishi kerak. Yo'lning hech bir joyida tank manfiy bo'lmasligi shart (tank aynan 0 bo'lishi mumkin).

    `gasStart(gas, cost)` funksiyasini yozing: aylanib chiqish mumkin bo'lgan boshlang'ich stansiya indeksini qaytarsin. Bir nechta mos stansiya bo'lsa, eng kichik indeksni, yo'q bo'lsa `-1` ni qaytarsin.

    Cheklovlar: 1 <= n <= 200000, 0 <= gas[i], cost[i] <= 10^9. Yig'indilar 2^53 dan kichik.

    Misollar:
    - `gasStart([4, 1, 2, 5], [3, 4, 3, 2])` -> `3`
    - `gasStart([2, 3], [3, 3])` -> `-1` (jami gas 5, cost 6)
    - `gasStart([5], [5])` -> `0`
  lang: ts
  starter: |
    function gasStart(gas: number[], cost: number[]): number {
      // Hozir: jami gas yetsa 0, aks holda -1
      let total = 0;
      for (let i = 0; i < gas.length; i++) total += gas[i] - cost[i];
      return total >= 0 ? 0 : -1;
    }

    console.log(gasStart([4, 1, 2, 5], [3, 4, 3, 2]));
  solution: |
    function gasStart(gas: number[], cost: number[]): number {
      let total = 0;
      let tank = 0;
      let start = 0;
      for (let i = 0; i < gas.length; i++) {
        const balance = gas[i] - cost[i];
        total += balance;
        tank += balance;
        if (tank < 0) {
          start = i + 1;
          tank = 0;
        }
      }
      return total >= 0 ? start : -1;
    }

    console.log(gasStart([4, 1, 2, 5], [3, 4, 3, 2]));
  solutionNotes: |
    - G'oya: d[i] = gas[i] - cost[i] balans. Jami balans manfiy bo'lsa javob yo'q. Aks holda boshlang'ich nomzod c = 0 dan boshlab bakni yig'ib boramiz; tank manfiy bo'lsa, c..j orasidagi hech bir stansiya boshlang'ich bo'la olmaydi (c dan k ga yetib kelgan tank manfiy emas edi, bo'sh bakdan boshlash undan yaxshi emas), shuning uchun c = j + 1 va tank = 0.
    - To'g'rilik: jami balans >= 0 bo'lsa oxirgi nomzod c to'g'ri. c dan oxirigacha balans R, oldingi to'xtagan bo'laklar yig'indisi -F (F > 0), jami R - F >= 0. Aylana boshiga o'tganda tank R dan boshlanadi va eng past nuqta R - F >= 0.
    - Eng kichik indeks: c dan kichik har bir s to'xtagan bo'laklardan birida yotadi va yuqoridagi dalil bo'yicha mos emas; shuning uchun topilgan c eng kichik mos indeks.
    - Murakkablik: bitta o'tish O(n) vaqt, O(1) qo'shimcha xotira.
    - Nozik joylar: tank aynan 0 ga tushishi mumkin (shart `< 0`, `<= 0` emas); n = 1 da gas[0] >= cost[0] bo'lsa javob 0; yig'indilar 2e5 * 1e9 = 2e14 < 2^53.
  checklist:
    - "Jami balans manfiy bo'lsa -1 qaytadi"
    - "Tank manfiy bo'lganda nomzod j + 1 ga siljiydi va tank 0 ga tushiriladi"
    - "Tank aynan 0 bo'lganda yo'l davom etadi (xato to'xtatish yo'q)"
    - "Bir nechta mos stansiyada eng kichik indeks qaytadi"
    - "n = 200000 da O(n) vaqtda ishlaydi"
---

## Muammo

Konferensiya xonasiga n ta bron so'rovi tushdi, har biri yarim ochiq oraliq [boshlanish, tugash). Xonani bir vaqtda bitta tadbir egallaydi. Maqsad: kesishmaydigan so'rovlarning maksimal sonini qabul qilish. Sodda yechim: barcha 2^n qism to'plamni ko'rib chiqib, kesishmaydiganlari ichidan eng kattasini olish. n = 30 bo'lsa bu milliarddan oshiq to'plam, n = 100 da esa hisoblab bo'lmaydi.

Ko'p kishining birinchi g'oyasi: "eng erta boshlanadigan so'rovdan boshlayman" yoki "eng qisqasini olaman". Bu ikki g'oya ham xato. [0, 10), [1, 3), [3, 5), [5, 7) da eng erta boshlanadigan [0, 10) ni oladi va undan keyin hech narsa sig'maydi (1 ta), optimal 3 ta ([1,3), [3,5), [5,7)). Uchinchi g'oya: tugash vaqti bo'yicha. Bu darsda uni isbotlaymiz va tartiblash mezoni qanday tanlanishini ko'rsatamiz. Keyin yana ikkita klassik greedy masalani ko'ramiz: sakrash o'yini (jump game) va aylanma yo'ldagi yoqilg'i stansiyalari (gas station). Uchalasida ham tartiblash yoki bir martalik o'tish bilan O(n log n) yoki O(n) ga yetamiz va to'g'rilik 79-darsdagi almashtirish g'oyasiga tayanadi.

## Asosiy g'oya

### Interval scheduling: eng erta tugaydigani

Kuzatish: birinchi qabul qilingan so'rovdan keyin biz uning tugashidan boshlanadigan so'rovlarni tanlaymiz. Bizga eng ko'p joy qoldiradigan birinchi so'rov - eng erta tugaydigani. Algoritm:

1. So'rovlarni tugash vaqti bo'yicha saralaymiz.
2. `lastEnd = -Infinity` bilan boshlaymiz. Har bir so'rov uchun: agar `start >= lastEnd` bo'lsa, uni olamiz va `lastEnd = end` qilamiz; aks holda tashlaymiz.

Shart `>=`: so'rovlar yarim ochiq, [1,3) va [3,5) tegib turadi, lekin kesishmaydi. Quyidagi kod algoritmni uch xil tartiblash mezoni (tugash, boshlanish, uzunlik) bilan bajaradi va 500 ta tasodifiy kichik kirishda brute force (barcha qism to'plamlar) bilan solishtiradi. Tasodif seed'li generatordan.

```ts run
type Interval = { start: number; end: number };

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

function pick(intervals: Interval[], compare: (a: Interval, b: Interval) => number): Interval[] {
  const sorted = [...intervals].sort(compare);
  const chosen: Interval[] = [];
  let lastEnd = -Infinity;
  for (const interval of sorted) {
    if (interval.start >= lastEnd) {
      chosen.push(interval);
      lastEnd = interval.end;
    }
  }
  return chosen;
}

function bruteForce(intervals: Interval[]): number {
  const n = intervals.length;
  let best = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    const subset: Interval[] = [];
    for (let i = 0; i < n; i++) if (mask & (1 << i)) subset.push(intervals[i]);
    subset.sort((a, b) => a.start - b.start);
    let ok = true;
    for (let i = 1; i < subset.length; i++) {
      if (subset[i].start < subset[i - 1].end) ok = false;
    }
    if (ok) best = Math.max(best, subset.length);
  }
  return best;
}

const byEnd = (a: Interval, b: Interval) => a.end - b.end;
const byStart = (a: Interval, b: Interval) => a.start - b.start;
const byLength = (a: Interval, b: Interval) => a.end - a.start - (b.end - b.start);

const sample: Interval[] = [
  [1, 3], [2, 5], [4, 7], [6, 8], [0, 9], [7, 10], [9, 12], [10, 11],
].map(([start, end]) => ({ start, end }));
const chosen = pick(sample, byEnd);
console.log("tanlangan: " + chosen.map((x) => "[" + x.start + "," + x.end + ")").join(" "));
console.log("brute force: " + bruteForce(sample));

const rand = mulberry32(7);
const randInt = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const wrong = { byEnd: 0, byStart: 0, byLength: 0 };
for (let round = 0; round < 500; round++) {
  const n = randInt(1, 9);
  const intervals: Interval[] = [];
  for (let i = 0; i < n; i++) {
    const start = randInt(0, 12);
    intervals.push({ start, end: start + randInt(1, 6) });
  }
  const best = bruteForce(intervals);
  if (pick(intervals, byEnd).length !== best) wrong.byEnd++;
  if (pick(intervals, byStart).length !== best) wrong.byStart++;
  if (pick(intervals, byLength).length !== best) wrong.byLength++;
}
console.log("500 ta testda noto'g'ri: " + JSON.stringify(wrong));
```

```text
tanlangan: [1,3) [4,7) [7,10) [10,11)
brute force: 4
500 ta testda noto'g'ri: {"byEnd":0,"byStart":87,"byLength":292}
```

Qo'lda bajarish. Intervallar tugash vaqti bo'yicha tartiblangan holda: [1,3), [2,5), [4,7), [6,8), [0,9), [7,10), [10,11), [9,12).

| Interval | lastEnd | start >= lastEnd? | Qaror | Yangi lastEnd |
| --- | --- | --- | --- | --- |
| [1,3) | -Infinity | ha | olinadi | 3 |
| [2,5) | 3 | 2 >= 3 yo'q | tashlanadi | 3 |
| [4,7) | 3 | ha | olinadi | 7 |
| [6,8) | 7 | yo'q | tashlanadi | 7 |
| [0,9) | 7 | yo'q | tashlanadi | 7 |
| [7,10) | 7 | ha | olinadi | 10 |
| [10,11) | 10 | ha | olinadi | 11 |
| [9,12) | 11 | yo'q | tashlanadi | 11 |

Natija 4 ta: [1,3), [4,7), [7,10), [10,11). Brute force ham 4 beradi. Tugash vaqti bo'yicha strategiya 500 testda bir marta ham adashmadi, boshlanish bo'yicha strategiya 87 marta, uzunlik bo'yicha 292 marta xato qildi.

Isbot (almashtirish): g - eng erta tugaydigan so'rov (tengliklarda saralashdagi birinchisi). O - ixtiyoriy optimal yechim, uning intervallari boshlanishi bo'yicha tartiblangan, birinchisi o. g.end <= o.end (g eng erta tugaydigan). O dagi o ni g bilan almashtiramiz. O ning keyingi intervallari o tugagandan keyin boshlanadi, o.end >= g.end, demak ular g bilan ham kesishmaydi. Tanlangan intervallar soni o'zgarmadi, yechim yana optimal va endi g ni o'z ichiga oladi. Keyin g bilan kesishmaydigan so'rovlar ustida qolgan masalani xuddi shunday yechamiz (optimal substructure). Induksiya (7-dars) bilan hamma qadam optimal.

Murakkablik: saralash O(n log n), o'tish O(n). Brute force O(2^n * n log n).

### Jump game: erishish mumkin bo'lgan oraliq

Masala: `nums[i]` - i-katakdan oldinga ko'pi bilan sakrash uzunligi (1 dan nums[i] gacha, ya'ni qisqaroq sakrash mumkin). 0-katakdan boshlab oxirgi katakka yetish mumkinmi?

Sodda yechim: rekursiya yoki DP: har bir katak uchun "yetish mumkinmi" ni oldingi hamma kataklardan tekshirish. O(n^2). Kuzatish: ko'pi bilan nums[i] sakrash mumkin, demak i dan i + 1, i + 2, ..., i + nums[i] ning har biriga o'tish mumkin. Shuning uchun 0 dan erishiladigan kataklar har doim 0 dan far gacha uzluksiz oraliq [0, far] tashkil qiladi. Katakni tekshirib, far ni `max(far, i + nums[i])` ga yangilaymiz; agar i > far bo'lsa, i-katakka hech qachon yetib bo'lmaydi va javob false. Agar far oxirgi indeksga yetsa, javob true.

Misol: [2, 1, 3, 0, 0, 2]. i = 0: far = 2. i = 1: far = max(2, 2) = 2. i = 2: far = max(2, 5) = 5. i = 3, 4: far = 5. i = 5 <= far, oxirgi katak. true. Misol 2: [1, 2, 0, 0, 5]. i = 0: far = 1. i = 1: far = 3. i = 2, 3: far = 3. i = 4 > far = 3: false.

### Minimal sakrashlar: qatlamlar bo'yicha

Endi oxirgi katakka yetishning minimal sakrashlar sonini topamiz (yetish mumkin deb faraz qilamiz). Bu BFS (53-dars) g'oyasi: 0 sakrashda 0-katak, 1 sakrashda [1, far_1] oralig'i, 2 sakrashda keyingi oraliq va hokazo. Oraliqlar uzluksiz bo'lgani uchun qatlam chegarasini ikki son bilan saqlash yetadi: `curEnd` - joriy sakrashlar soni bilan erishiladigan oxirgi katak, `far` - bitta ortiq sakrash bilan erishiladigan oxirgi katak. Har i uchun `far = max(far, i + nums[i])`; i == curEnd ga yetganda keyingi qatlamga o'tamiz: `jumps++`, `curEnd = far`.

Tasdiq: `far` har doim hozirgi qatlamdagi kataklardan bitta sakrash bilan yetiladigan eng uzoq katak, demak yangi qatlam [curEnd + 1, far] aynan bitta ortiq sakrash bilan erishiladi. Keyingi qatlam oxirgi indeksni o'z ichiga olgan birinchi jumps - minimal.

Kod ikkala masalani brute force/DP versiyalar bilan solishtiradi (1000 ta tasodifiy massiv) va [2, 3, 1, 1, 2, 4, 1] uchun qadamlarni chop etadi.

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

function canReach(nums: number[]): boolean {
  let far = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > far) return false;
    far = Math.max(far, i + nums[i]);
  }
  return true;
}

function minJumps(nums: number[], trace: string[] = []): number {
  const last = nums.length - 1;
  let jumps = 0;
  let curEnd = 0;
  let far = 0;
  for (let i = 0; i < last; i++) {
    far = Math.max(far, i + nums[i]);
    let line = "i=" + i + " nums=" + nums[i] + " far=" + far;
    if (i === curEnd) {
      jumps++;
      curEnd = far;
      line += " -> jumps=" + jumps + " curEnd=" + curEnd;
    }
    trace.push(line);
    if (curEnd >= last) break;
  }
  return jumps;
}

// O(n^2) tekshiruv: dp[i] = i ga yetish uchun minimal sakrashlar
function dpJumps(nums: number[]): number {
  const n = nums.length;
  const dp: number[] = new Array(n).fill(Infinity);
  dp[0] = 0;
  for (let i = 0; i < n; i++) {
    for (let step = 1; step <= nums[i] && i + step < n; step++) {
      dp[i + step] = Math.min(dp[i + step], dp[i] + 1);
    }
  }
  return dp[n - 1];
}

const trace: string[] = [];
console.log("[2,3,1,1,2,4,1] minJumps = " + minJumps([2, 3, 1, 1, 2, 4, 1], trace));
for (const line of trace) console.log(line);
console.log("[2,1,3,0,0,2] -> " + canReach([2, 1, 3, 0, 0, 2]));
console.log("[1,2,0,0,5] -> " + canReach([1, 2, 0, 0, 5]));

const rand = mulberry32(99);
let mismatches = 0;
for (let round = 0; round < 1000; round++) {
  const n = 1 + Math.floor(rand() * 9);
  const nums: number[] = [];
  for (let i = 0; i < n; i++) nums.push(Math.floor(rand() * 4));
  const dp = dpJumps(nums);
  if (canReach(nums) !== (dp !== Infinity)) mismatches++;
  if (dp !== Infinity && minJumps(nums) !== dp) mismatches++;
}
console.log("1000 ta tasodifiy massivda nomuvofiqliklar: " + mismatches);
```

```text
[2,3,1,1,2,4,1] minJumps = 3
i=0 nums=2 far=2 -> jumps=1 curEnd=2
i=1 nums=3 far=4
i=2 nums=1 far=4 -> jumps=2 curEnd=4
i=3 nums=1 far=4
i=4 nums=2 far=6 -> jumps=3 curEnd=6
[2,1,3,0,0,2] -> true
[1,2,0,0,5] -> false
1000 ta tasodifiy massivda nomuvofiqliklar: 0
```

Jadvalda `i == curEnd` bo'lgan qatorlar qatlam almashishini ko'rsatadi: 0-katakdan 1 sakrash bilan [1, 2] ga, 2-katakdan [3, 4] ga, 4-katakdan [5, 6] ga yetiladi, jami 3 ta sakrash.

### Gas station: balans va noldan qayta boshlash

Masala: aylana yo'lda n ta stansiya bor, i-stansiyada gas[i] litr benzin quyiladi, keyingi stansiyaga o'tish uchun cost[i] litr kerak. Bak bo'sh boshlanadi, hajmi cheksiz. Hech bir joyda tank manfiy bo'lmasdan aylanib chiqish mumkin bo'lgan boshlang'ich stansiyani topish kerak.

Sodda yechim: har bir boshlang'ich s uchun aylanani simulyatsiya qilish: O(n^2). n = 200 000 da bu 4 * 10^10 qadam.

Kuzatish 1. Balans d[i] = gas[i] - cost[i] bo'lsin. Aylana to'liq o'tilganda tankdagi qoldiq boshlang'ichga bog'liq emas: u d[0] + ... + d[n-1] ga teng. Agar bu yig'indi manfiy bo'lsa, javob yo'q (-1).

Kuzatish 2. s dan boshlab, j-stansiyada tank birinchi marta manfiy bo'ldi. s va j orasidagi har qanday k uchun s dan k ga yetib kelganda tank manfiy emas edi, ya'ni k ga kirishda tankda 0 yoki undan ko'p benzin bor. k dan bo'sh bak bilan boshlasak, k dan j gacha har bir nuqtada tank s dan kelgandagidan kam yoki teng bo'ladi (farq k ga kirishdagi qoldiq), s dan boshlaganda esa j da tank manfiy bo'lgan. Demak k ham j dan o'ta olmaydi. Shuning uchun s, s+1, ..., j hammasi nomzod bo'la olmaydi va keyingi nomzod j + 1. Bu bitta o'tishda hamma nomzodlarni ko'rib chiqishga imkon beradi.

Algoritm: `total` va `tank` ni 0 qilamiz, `start = 0`. Har i uchun: `tank += d[i]`, `total += d[i]`; agar `tank < 0` bo'lsa, `start = i + 1`, `tank = 0`. Oxirida `total >= 0` bo'lsa start, aks holda -1.

Qo'lda: gas = [4, 1, 2, 5], cost = [3, 4, 3, 2], d = [1, -3, -1, 3].

| i | d[i] | tank | total | start |
| --- | --- | --- | --- | --- |
| 0 | 1 | 1 | 1 | 0 |
| 1 | -3 | -2 -> 0 | -2 | 2 |
| 2 | -1 | -1 -> 0 | -3 | 3 |
| 3 | 3 | 3 | 0 | 3 |

total = 0 >= 0, javob 3. Tekshiramiz: 3 dan boshlaymiz: tank 3 (stansiya 3), keyin 0-stansiyada 3 + 1 = 4, 1-stansiyada 4 - 3 = 1, 2-stansiyada 1 - 1 = 0 (manfiy emas). Yo'l tugadi: javob to'g'ri.

## Chuqurroq: isbotlar va chegaralar

### Yarim ochiq va yopiq intervallar

Masala shartida [1,3] va [3,5] kesishadimi? Yopiq intervallarda ha (3 nuqtasi umumiy), yarim ochiqda yo'q. Kodda farq bitta belgi: `start >= lastEnd` (yarim ochiq) va `start > lastEnd` (yopiq). Birini ikkinchisiga almashtirish natijani o'zgartiradi: [1,3), [3,5), [5,7) uchun `>` bilan 2 ta chiqadi (3 emas). Intervyuda shartni aniqlashtiring va bir-ikki misol bilan tasdiqlang.

Tugash vaqti teng bo'lgan intervallar tartibi natijaga ta'sir qilmaydi: ikkalasi ham bir xil lastEnd beradi. Uzunligi nol intervallar ([3,3)) bilan ehtiyot bo'ling: ular hech narsani egallamaydi va shartga ko'ra har doim qabul qilinadi.

### "Oldinda qolmaydi" isboti

Interval scheduling uchun almashtirishdan tashqari boshqa isbot ham bor. Greedy tanlagan i-intervalning tugash vaqti g_i, har qanday boshqa kesishmaydigan to'plamning i-intervali esa o_i bo'lsin (ikkalasi ham tugash bo'yicha tartiblangan). Induksiya bilan g_i <= o_i: g_1 eng erta tugaydigan; g_i <= o_i deb faraz qilsak, o_(i+1) o_i dan keyin boshlanadi, demak g_i dan keyin ham, shuning uchun u greedy uchun nomzod va greedy tanlagan g_(i+1) uning tugashidan oldin yoki u bilan birga tugaydi. Demak greedy hech qachon orqada qolmaydi; boshqa to'plam k ta interval olsa, greedy ham kamida k ta oladi. Bu usul "greedy stays ahead" deb ataladi (79-dars).

### Vaznli intervallar greedy'ga o'tmaydi

Har intervalning foydasi bo'lsa (maksimal umumiy foyda), tugash bo'yicha greedy endi optimal emas: [0,10) foydasi 100 va [0,5), [5,10) foydasi 1 dan bo'lsa, birinchisi yaxshiroq, lekin tugash tartibida u keyin keladi va kam intervalli tanlov yutadi. Bu masala dinamik dasturlash (saralangan intervallar va binary search) bilan yechiladi. Greedy faqat intervallar tengqiymatli bo'lganda ishlaydi.

### Jump game: nega 'ko'pi bilan' muhim

Jumpning "ko'pi bilan nums[i]" shartiga e'tibor bering: uzluksiz oraliq xossasi shundan kelib chiqadi. Agar sakrash aniq nums[i] bo'lsa (masalan, [2, 5, 0, 0, 0]: 0 dan faqat 2 ga o'tiladi), erishiladigan kataklar uzluksiz oraliq emas va far usuli noto'g'ri bo'ladi: u 1-katakni ham erishiladigan hisoblaydi. Bunday variantda BFS yoki DP kerak.

Minimal sakrashlarda `for (let i = 0; i < last; i++)` sikli oxirgi indeksgacha emas (last ni o'z ichiga olmaydi): oxirgi katakda sakrash kerak emas. n = 1 da javob 0. Yetib bo'lmaydigan kirishda bu kod noto'g'ri javob beradi: avval `canReach` bilan tekshiring.

### Gas station: to'g'rilik isboti

Algoritm total >= 0 bo'lganda oxirgi nomzod c ni qaytaradi. Nega c dan aylanib chiqish mumkin? Qayta boshlashlar aylanani bo'laklarga ajratadi: [0..c-1] birinchi bo'laklar, har birida tank birinchi marta oxirida manfiy bo'lgan, shuning uchun har bir bo'lak balansi manfiy; ularning jami -F (F >= 0). c dan oxirigacha balans R, ichida tank hech qachon manfiy bo'lmagan. total = R - F >= 0, ya'ni R >= F. Aylananing boshiga kelganda tank R. Birinchi bo'lak ichida qismiy yig'indilar uning oxirigacha manfiy emas, shuning uchun tank R dan kam emas; bo'lak oxirida tank R + (bo'lak balansi) >= R - F >= 0. Keyingi bo'lakda ham xuddi shunday: bo'lak ichida tank R + (oldingi bo'laklar balansi) dan kam emas, bu esa R - F dan katta yoki teng (chunki har bir bo'lak balansi manfiy, ya'ni oldingilarning yig'indisi -F dan kichik emas), bo'lak oxirida ham R - F dan kam emas. Demak butun yo'lda tank manfiy bo'lmaydi.

Eng kichik indeks: c dan kichik s to'xtagan bo'laklardan birida yotadi, u bo'lakdan boshlash 2-kuzatish bo'yicha mos emas. Shuning uchun c eng kichik mos indeks.

## Misol: gas station

Algoritm mohiyati: bitta o'tishda jami balans va hozirgi nomzoddan boshlangan tankni kuzatamiz.

### Mashq: gasStart

Starter jami gas yetarli bo'lsa 0 ni qaytaradi: bu noto'g'ri, chunki 0 dan boshlash tank manfiy bo'lishi mumkin. Uni to'g'rilang.

```ts run
function gasStart(gas: number[], cost: number[]): number {
  // Hozir: jami gas yetsa 0, aks holda -1
  let total = 0;
  for (let i = 0; i < gas.length; i++) total += gas[i] - cost[i];
  return total >= 0 ? 0 : -1;
}

console.log(gasStart([4, 1, 2, 5], [3, 4, 3, 2]));
```

```ts test
function brute(gas: number[], cost: number[]): number {
  const n = gas.length;
  for (let s = 0; s < n; s++) {
    let tank = 0;
    let ok = true;
    for (let step = 0; step < n; step++) {
      const i = (s + step) % n;
      tank += gas[i] - cost[i];
      if (tank < 0) {
        ok = false;
        break;
      }
    }
    if (ok) return s;
  }
  return -1;
}
let seed = 2025;
const next = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};
check("misol: [4,1,2,5] / [3,4,3,2] -> 3", () => gasStart([4, 1, 2, 5], [3, 4, 3, 2]) === 3);
check("jami gas yetmasa: -1", () => gasStart([2, 3], [3, 3]) === -1);
check("bitta stansiya: gas == cost -> 0", () => gasStart([5], [5]) === 0);
check("bitta stansiya: gas < cost -> -1", () => gasStart([4], [5]) === -1);
check("tank aynan 0 ga tushadi: [3,0,0] / [0,3,0] -> 0", () => gasStart([3, 0, 0], [0, 3, 0]) === 0);
check("bir nechta mos stansiya: eng kichik indeks", () => gasStart([1, 1, 1], [1, 1, 1]) === 0);
check("1000 ta tasodifiy kichik kirish brute force bilan mos", () => {
  for (let round = 0; round < 1000; round++) {
    const n = 1 + Math.floor(next() * 7);
    const gas: number[] = [];
    const cost: number[] = [];
    for (let i = 0; i < n; i++) {
      gas.push(Math.floor(next() * 6));
      cost.push(Math.floor(next() * 6));
    }
    if (gasStart(gas, cost) !== brute(gas, cost)) return false;
  }
  return true;
});
check("n = 200000: javob oxirida (index 199999)", () => {
  const n = 200000;
  const gas: number[] = new Array(n).fill(0);
  const cost: number[] = new Array(n).fill(1);
  gas[n - 1] = n;
  return gasStart(gas, cost) === n - 1;
});
```


Tahlil: starter [4, 1, 2, 5] / [3, 4, 3, 2] uchun 0 qaytaradi, to'g'ri javob 3. [3, 0, 0] / [0, 3, 0] testida tank 3 dan 0 gacha tushadi va yo'l davom etishi kerak: shart `tank < 0`, `tank <= 0` emas. Oxirgi test n = 200000 da O(n) algoritm darhol javob beradi, O(n^2) simulyatsiya esa 4 * 10^10 qadam talab qilardi.

## Qachon qo'llamaslik kerak

- **Intervallar vaznli yoki masala "eng ko'p foyda"ni so'rasa.** Tugash bo'yicha greedy faqat sonni maksimallashtiradi. Vaznli variant DP talab qiladi (66-68-darslar).
- **Resursni bir nechta qismga bo'lish (masalan, k ta xona).** Bitta xona uchun greedy to'g'ri, k ta xonada minimal xonalar sonini topish uchun heap yoki sweep line (30-dars) kerak, boshqa g'oya.
- **Jump game'da sakrash uzunligi aniq bo'lsa.** "Ko'pi bilan" xossasi buzilsa, erishiladigan oraliq uzluksiz emas va greedy ishlamaydi: BFS yoki DP.
- **Yo'l narxli bo'lsa (har sakrash turli narx).** Minimal narxli yo'l uchun Dijkstra (58-dars) yoki DP; "qatlam" greedy faqat har qadam bir xil narx bo'lganda ishlaydi.
- **Gas station'da aylana emas, bir tomonlama yo'l yoki tanklar hajmi cheklangan bo'lsa.** Hajm cheklansa tank manfiylikdan tashqari yuqori chegara ham bor va "noldan qayta boshlash" isboti buziladi.
- **Isbot qilolmasangiz.** Greedy g'oya "ishlayotgandek" ko'rinsa ham qarshi misol qidiring (stress-test, 8-dars).

## Intervyuda

Bu uchta masala intervyuda eng ko'p uchraydigan greedy namunalar. Tanib olish: "maksimal sonda kesishmaydigan" - interval scheduling; "oxirgi katakka yetish mumkinmi" yoki "minimal sakrashlar" - far/curEnd; "aylanib chiqish uchun boshlang'ich" - balans va qayta boshlash.

Intervyuda quyidagilarni ayting: (1) brute force va uning narxi, (2) tartiblash mezoni va nega boshqalari (boshlanish, uzunlik) ishlamaydi, qarshi misol bilan, (3) yarim ochiq/yopiq chegara, (4) isbotning bir jumlasi ("eng erta tugaydigan interval o'rniga qo'ysak, keyingilar kesishmaydi"), (5) murakkablik. Ko'p qilinadigan xatolar: `start > lastEnd` va `>=` ni adashtirish, tengliklarda tartib, jump game'da i > far tekshiruvini unutish, gas station'da `tank <= 0` yozish va jami balansni tekshirmaslik.

Klassik masalalar (nomlari bilan): "Non-overlapping Intervals", "Minimum Number of Arrows to Burst Balloons", "Meeting Rooms", "Jump Game", "Jump Game II", "Gas Station", "Partition Labels". Intervallar bilan ishlash texnikasi 30-darsda ham bor.

## Xulosa

- Interval scheduling: tugash vaqti bo'yicha saralab, `start >= lastEnd` bo'lsa olamiz. Boshlanish yoki uzunlik bo'yicha tartiblash noto'g'ri; isbot almashtirish yoki "oldinda qolmaydi" bilan. O(n log n).
- Jump game: "ko'pi bilan nums[i]" shartida erishiladigan kataklar [0, far] oraliq. `i > far` bo'lsa false, aks holda far yangilanadi. O(n) vaqt, O(1) xotira.
- Minimal sakrashlar: `curEnd` va `far` qatlamlari (BFS g'oyasi), `i == curEnd` da `jumps++`. Yetish mumkinligini alohida tekshiring.
- Gas station: jami balans manfiy bo'lsa -1; bir o'tishda tank manfiy bo'lsa nomzod j + 1 ga o'tadi va tank 0 bo'ladi. Isbot: s..j nomzod emas, oxirgi nomzod jami balans >= 0 da to'g'ri.
- Uchalasida ham brute force/DP bilan stress-test g'oyani isbotdan oldin sinashga yordam beradi.
