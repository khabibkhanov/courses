---
n: 76
slug: bitmask-dp
title: "Bitmask DP"
summary: "Bitmask DP: holat sifatida ishlatilgan elementlar to'plami (mask). Sayohatchi sotuvchi (TSP) uchun Held-Karp: dp[mask][last], O(2^n * n^2) va (n-1)! bilan taqqoslash, qo'lda to'ldirilgan jadval, yo'lni tiklash. Topshiriqlarni taqsimlash (dp[mask]), minimal reyslar soni (juft holat) va n chegarasi, JavaScript'dagi 32-bit tuzoqlari."
duration: 60
sources:
  - id: cph
    note: "Bit manipulation bobidagi dynamic programming bo'limi: subset'lar ustida DP, dp[mask] va dp[mask][last] ko'rinishidagi holatlar"
  - id: held-karp
    note: "Held va Karp (1962): sequencing masalalari uchun DP, sayohatchi sotuvchi masalasini qism to'plamlar bo'yicha hal qilish"
  - id: cp-algo
    note: "Submask Enumeration maqolasi: bitmask DP'da mask va uning submask'lari bo'yicha O(3^n) sikli"
quiz:
  - q: "Sayohatchi sotuvchi masalasida dp[mask] (faqat ko'rilgan shaharlar to'plami) holat sifatida nega yetmaydi?"
    options:
      - "Chunki mask faqat n gacha bo'lgan sonlarni saqlaydi"
      - "Chunki mask'ni massiv indeksi sifatida ishlatib bo'lmaydi"
      - "Chunki keyingi qadam narxi hozir qaysi shaharda turganimizga bog'liq, mask buni aytmaydi: bir xil to'plamda turli oxirgi shaharlar turli qiymat beradi"
      - "Chunki dp[mask] faqat minimal emas, maksimal qiymatni saqlay oladi"
    answer: 2
    explain: "To'plam bir xil bo'lsa ham, 'oxirgi shahar' boshqa bo'lsa, undan keyingi yoyning uzunligi boshqa. Holat kelajak uchun kerakli axborotni to'liq saqlashi kerak: (to'plam, oxirgi shahar). Mask n bit bilan istalgan indeks sifatida ishlatiladi; muammo faqat axborot yetishmasligida."
  - q: "Held-Karp n = 20 shahar uchun O(2^n * n^2) amal beradi. Amallar sonini (n-1)! bilan solishtiring."
    options:
      - "O(2^n * n^2) bu 4 * 10^8 atrofida, (n-1)! esa 1.2 * 10^17: farq minglab marta emas, yuz millionlab marta"
      - "Ikkalasi ham bir xil tartibda"
      - "(n-1)! kichikroq, chunki u faqat bir marta hisoblanadi"
      - "Held-Karp n = 20 uchun ham amaliy emas"
    answer: 0
    explain: "2^20 = 1 048 576, n^2 = 400: 4.2 * 10^8 amal, bir necha soniyada bajariladi. 19! = 1.2 * 10^17: amalda tugamaydi. Farq 2.9 * 10^8 marta. Lekin xotira ham muhim: 2^20 * 20 qiymat Float64Array'da 160 MiB atrofida."
  - q: "Held-Karp'da masklarni 1 dan 2^n - 1 gacha o'sish tartibida to'ldirish nega to'g'ri?"
    options:
      - "Chunki dp[mask | (1 << next)] ning mask'i mask dan kattaroq son: o'tish hamma vaqt kichik sondan katta songa yo'naladi, shuning uchun mask'ni ko'rganimizda unga kelgan hamma o'tishlar tugagan bo'ladi"
      - "Chunki kichik masklarda hisob tezroq"
      - "Chunki mask'lar tartiblangan massivda turadi"
      - "Chunki Held-Karp har doim eng kichik maskdan boshlanadi"
    answer: 0
    explain: "Bitni qo'shish sonni oshiradi: mask | bit > mask. Demak dp[mask] ga hamma kirishlar kichik masklardan keladi va ular oldin ishlanadi. Aniq o'sish tartibi qo'shimcha tartiblashsiz topologik tartib beradi. Subset DP'ning umumiy qoidasi shu."
  - q: "n = 31 uchun `for (let mask = 0; mask < (1 << n); mask++)` sikli JavaScript'da nima qiladi?"
    options:
      - "2^31 marta ishlaydi"
      - "Xotira yetmagani uchun xato beradi"
      - "Ishlaydi, lekin 2^32 marta"
      - "Umuman ishlamaydi: 1 << 31 manfiy son (-2147483648), shart darhol yolg'on"
    answer: 3
    explain: "Bit operatorlari 32-bitli ishorali butun son bilan ishlaydi (37-dars): 1 << 31 = -2147483648. Shart `0 < -2147483648` yolg'on, sikl bajarilmaydi. Bunday n bitmask DP uchun baribir katta (xotira), lekin 30 dan oshgan masklar uchun ayrim boshqa shartlar ham xato qilishi mumkin: n <= 30 qoidasi xavfsiz."
  - q: "Topshiriqlarni taqsimlash masalasida (i-xodim bitta topshiriq oladi) dp[mask] da xodim raqami nega alohida holat emas?"
    options:
      - "Chunki xodimlar teng"
      - "Chunki xodim raqami mask'dagi birlar soniga (popcount) teng: xodimlarni ketma-ket tayinlaymiz"
      - "Chunki cost matritsasi simmetrik"
      - "Chunki dp[mask] hamma xodimlar uchun bir xil narx saqlaydi"
    answer: 1
    explain: "Xodimlarni 0, 1, 2, ... tartibida tayinlasak, mask'da k ta topshiriq bor bo'lsa, k ta xodim allaqachon tayinlangan va navbat k-xodimda. Bu axborot mask'dan to'liq tiklanadi, shuning uchun uni alohida saqlash ortiqcha. Holatlar 2^n, ikki parametrli (xodim, mask) bo'lganda ham shuncha."
  - q: "Minimal reyslar soni masalasida dp[mask] = (reyslar soni, oxirgi reysdagi yuk) juftligi va uni leksikografik taqqoslaymiz (avval reyslar, keyin yuk kichik). Nega bu to'g'ri?"
    options:
      - "Chunki yuk va reyslar soni mustaqil"
      - "Chunki leksikografik tartib har doim tezroq"
      - "Chunki yuk bo'yicha avval taqqoslash ham ishlaydi"
      - "Chunki reyslari kam holatdan har doim yangi reys ochib davom ettirish mumkin, shuning uchun reyslari ko'p holat ustunlikka ega emas; reyslar teng bo'lsa, oxirgi reysda bo'sh joy ko'proq bo'lgani yaxshi"
    answer: 3
    explain: "Reyslari kam holat bilan (t, L) davom etib, boshqa (t', L') ning har qanday davomini taqlid qilish mumkin, agar t < t': yangi reys ochamiz va t + 1 <= t'. Teng t da kichik L ko'proq joy qoldiradi. Shuning uchun juftlikni leksikografik minimallash optimal. Faqat reyslar sonini yoki faqat yukni saqlash esa to'g'ri javob bermaydi."
task:
  title: "Minimal reyslar soni (bitmask DP)"
  prompt: |
    Kuryerda `weights[i]` og'irlikdagi n ta buyurtma bor. Mashina bir reysda ko'pi bilan `capacity` og'irlik ko'tara oladi (har bir `weights[i] <= capacity`). Hamma buyurtmalarni yetkazish uchun eng kam reyslar sonini toping. Buyurtmani bo'lib bo'lmaydi.

    `minTrips(weights, capacity)` funksiyasini yozing: minimal reyslar sonini qaytarsin; buyurtma yo'q bo'lsa 0.

    Cheklovlar: 0 <= n <= 18, 1 <= weights[i] <= capacity <= 10^6.

    Misollar:
    - `minTrips([2, 5, 4, 7, 1, 3, 8], 10)` -> `3` (2+8, 5+4+1, 7+3)
    - `minTrips([3, 3, 4, 4, 5, 5], 12)` -> `2`
    - `minTrips([], 10)` -> `0`
  lang: ts
  starter: |
    function minTrips(weights: number[], capacity: number): number {
      // Hozir: har bir buyurtmani birinchi sig'adigan reysga soladi (first-fit). Bu optimal emas.
      const loads: number[] = [];
      for (const w of weights) {
        let placed = false;
        for (let i = 0; i < loads.length; i++) {
          if (loads[i] + w <= capacity) {
            loads[i] += w;
            placed = true;
            break;
          }
        }
        if (!placed) loads.push(w);
      }
      return loads.length;
    }

    console.log(minTrips([2, 5, 4, 7, 1, 3, 8], 10));
  solution: |
    function minTrips(weights: number[], capacity: number): number {
      const n = weights.length;
      if (n === 0) return 0;
      const size = 1 << n;
      // trips[mask]: mask dagi buyurtmalar yetkazilganda reyslar soni (ochiq reys ham hisobda),
      // load[mask]: oxirgi reysdagi yuk. Juftlik leksikografik minimallanadi.
      const trips = new Int32Array(size).fill(1 << 30);
      const load = new Int32Array(size).fill(1 << 30);
      trips[0] = 1;
      load[0] = 0;
      for (let mask = 0; mask < size - 1; mask++) {
        const t = trips[mask];
        const l = load[mask];
        for (let i = 0; i < n; i++) {
          if (mask & (1 << i)) continue;
          let nextTrips = t;
          let nextLoad = l + weights[i];
          if (nextLoad > capacity) {
            nextTrips = t + 1;
            nextLoad = weights[i];
          }
          const next = mask | (1 << i);
          if (nextTrips < trips[next] || (nextTrips === trips[next] && nextLoad < load[next])) {
            trips[next] = nextTrips;
            load[next] = nextLoad;
          }
        }
      }
      return trips[size - 1];
    }

    console.log(minTrips([2, 5, 4, 7, 1, 3, 8], 10));
  solutionNotes: |
    - Holat: `mask` - yetkazib bo'lingan (yoki joylangan) buyurtmalar to'plami; `dp[mask] = (reyslar soni, oxirgi reysdagi yuk)` juftligining leksikografik minimumi. Reyslar kam bo'lgani doim yaxshi, teng bo'lsa yuki kam reys ko'proq joy qoldiradi.
    - O'tish: i buyurtma mask'da yo'q bo'lsa, `load + w[i] <= capacity` bo'lsa shu reysga qo'shiladi, aks holda yangi reys ochiladi: `(trips + 1, w[i])`. Asos: `(1, 0)`, javob `dp[full].trips`; n = 0 alohida holat.
    - Tartib: mask'lar o'sish tartibida (o'tish kattaroq mask'ga yo'naladi). Vaqt O(2^n * n), xotira O(2^n). n = 18 uchun 4.7 million o'tish.
    - Nozik joylar: n = 0 da javob 0 (aks holda dp[0] ning "1 reys" qiymati noto'g'ri chiqadi); 1 << n 32-bitli, n <= 18 da xavfsiz; `Int32Array` ni yetarlicha katta qiymat (1 << 30) bilan to'ldirish.
    - First-fit greedy xato: [2,5,4,7,1,3,8] va 10 da 4 reys beradi, optimal 3.
  checklist:
    - "Misolda 3 reys, ikkinchi misolda 2 reys qaytadi"
    - "Bo'sh ro'yxatda 0, bitta buyurtmada 1 qaytadi"
    - "Kichik kirishlarda barcha tartiblarni sinovchi brute force bilan mos"
    - "n = 14 da submask asosidagi mustaqil yechim bilan mos"
    - "n = 18 da tez ishlaydi (O(2^n * n))"
---

## Muammo

Kuryer ombordan chiqadi, n ta manzilni bir martadan aylanib, omborga qaytadi. Manzillar orasidagi masofalar ma'lum. Eng qisqa aylanma yo'l qaysi? Bu sayohatchi sotuvchi masalasi (traveling salesman problem, TSP). Sodda yechim: manzillar tartibini (permutatsiya) sinab ko'rish. Birinchi manzil omborga qat'iy, qolgan n - 1 tasi ixtiyoriy tartibda: (n - 1)! tartib.

```ts run
const dist = [
  [0, 7, 3, 9],
  [7, 0, 5, 2],
  [3, 5, 0, 6],
  [9, 2, 6, 0],
];

function tourCost(d: number[][], order: number[]): number {
  let total = 0;
  for (let i = 0; i < order.length; i++) total += d[order[i]][order[(i + 1) % order.length]];
  return total;
}

function permute(items: number[]): number[][] {
  if (items.length <= 1) return [items];
  const result: number[][] = [];
  for (let i = 0; i < items.length; i++) {
    const rest = items.slice(0, i).concat(items.slice(i + 1));
    for (const tail of permute(rest)) result.push([items[i], ...tail]);
  }
  return result;
}

for (const p of permute([1, 2, 3])) console.log(`0 ${p.join(" ")} 0 -> ${tourCost(dist, [0, ...p])}`);

let factorial = 1;
for (let n = 2; n <= 20; n++) {
  factorial *= n - 1;
  if ([5, 10, 12, 15, 20].includes(n)) console.log(`n=${n}: (n-1)! = ${factorial}`);
}
```

```text
0 1 2 3 0 -> 27
0 1 3 2 0 -> 18
0 2 1 3 0 -> 19
0 2 3 1 0 -> 18
0 3 1 2 0 -> 19
0 3 2 1 0 -> 27
n=5: (n-1)! = 24
n=10: (n-1)! = 362880
n=12: (n-1)! = 39916800
n=15: (n-1)! = 87178291200
n=20: (n-1)! = 121645100408832000
```

Uch manzil uchun 6 tartib, eng yaxshisi 18. n = 12 da 40 million, n = 15 da 87 milliard, n = 20 da 1.2 * 10^17: amalda hisoblab bo'lmaydi. Bu masala uchun ma'lum bo'lgan polinomial algoritm yo'q, lekin 20 atrofidagi n uchun eksponensial, ammo ancha tez yechim bor: DP.

## Asosiy g'oya

Kuzatish: yo'lning davomi qanday tanlanishi nimalarga bog'liq? Biz allaqachon ko'rgan shaharlar to'plamiga (ularni qayta ko'rib bo'lmaydi) va hozir turgan shahrimizga. Qaysi tartibda kelganimiz muhim emas: 1, 2, 3 bilan kelib 3 da turish ham, 2, 1, 3 bilan kelib 3 da turish ham, davomi uchun bir xil. Demak, har bir (to'plam, oxirgi shahar) juftligi uchun uni eng arzon yo'l bilan hosil qilish narxini saqlasak yetadi. Bunday juftliklar 2^n * n tadan oshmaydi, (n-1)! esa 2^n * n dan juda tez o'sadi.

To'plamni butun son (mask) bilan ifodalaymiz (37 va 38-darslar): i-bit 1 bo'lsa, i-shahar ko'rilgan. Besh qism:

- **Holat ma'nosi.** `dp[mask][last]` - 0-shahardan chiqib, mask dagi hamma shaharlarni roppa-rosa bir martadan ko'rib, `last` da tugaydigan yo'lning eng kichik uzunligi (last mask'da bo'lishi shart).
- **O'tish.** Mask'da yo'q `next` shaharga o'tamiz: `dp[mask | (1 << next)][next] = min(dp[mask][last] + dist[last][next])`.
- **Asos holat.** `dp[1][0] = 0` (faqat 0-shahar ko'rilgan, undamiz). Qolgan hamma holat `Infinity`.
- **To'ldirish tartibi.** mask o'sish tartibida. O'tish `mask` dan `mask | bit` ga, ya'ni kattaroq songa yo'naladi: mask ni ko'rganda unga kiradigan hamma o'tishlar tugagan.
- **Javob.** Hamma shahar ko'rilgan holat `full = 2^n - 1`, keyin 0 ga qaytamiz: `min over last (dp[full][last] + dist[last][0])`.

Bu usul Held va Karp (1962) nomi bilan mashhur. Jadvalni qo'lda to'ldiramiz: n = 4, masklar faqat 0-bitni o'z ichiga oladi (juft raqamlar emas, toq masklar). `dp[mask][last]`:

| mask | last=0 | last=1 | last=2 | last=3 |
|---|---|---|---|---|
| 0001 | 0 | | | |
| 0011 | | 7 | | |
| 0101 | | | 3 | |
| 1001 | | | | 9 |
| 0111 | | 8 | 12 | |
| 1011 | | 11 | | 9 |
| 1101 | | | 15 | 9 |
| 1111 | | 11 | 15 | 10 |

Hisoblash. Bir shahar qo'shilgan masklar: `0011` (1 ga o'tish): 0 + dist[0][1] = 7; `0101`: 3; `1001`: 9. Ikki shahar: `0111`, last = 1: 2 dan keldik: dp[0101][2] + dist[2][1] = 3 + 5 = 8; last = 2: dp[0011][1] + dist[1][2] = 7 + 5 = 12. `1011`: last = 1: dp[1001][3] + dist[3][1] = 9 + 2 = 11; last = 3: dp[0011][1] + dist[1][3] = 7 + 2 = 9. `1101`: last = 2: dp[1001][3] + dist[3][2] = 9 + 6 = 15; last = 3: dp[0101][2] + dist[2][3] = 3 + 6 = 9. Oxirgi qator: `1111`, last = 1: min(dp[1101][2] + 5, dp[1101][3] + 2) = min(20, 11) = 11; last = 2: min(dp[1011][1] + 5, dp[1011][3] + 6) = min(16, 15) = 15; last = 3: min(dp[0111][1] + 2, dp[0111][2] + 6) = min(10, 18) = 10. Yopilish: 11 + dist[1][0] = 18, 15 + dist[2][0] = 18, 10 + dist[3][0] = 19. Javob 18, brute force bilan mos.

```ts run
function heldKarp(d: number[][]) {
  const n = d.length;
  const full = (1 << n) - 1;
  const dp = new Float64Array((1 << n) * n).fill(Infinity);
  const prev = new Int8Array((1 << n) * n).fill(-1);
  let transitions = 0;
  dp[1 * n + 0] = 0;
  for (let mask = 1; mask <= full; mask += 2) {
    for (let last = 0; last < n; last++) {
      const cur = dp[mask * n + last];
      if (cur === Infinity) continue;
      for (let next = 1; next < n; next++) {
        if (mask & (1 << next)) continue;
        transitions++;
        const nextMask = mask | (1 << next);
        const candidate = cur + d[last][next];
        if (candidate < dp[nextMask * n + next]) {
          dp[nextMask * n + next] = candidate;
          prev[nextMask * n + next] = last;
        }
      }
    }
  }
  let best = Infinity;
  let bestLast = -1;
  for (let last = 1; last < n; last++) {
    const total = dp[full * n + last] + d[last][0];
    if (total < best) {
      best = total;
      bestLast = last;
    }
  }
  // Yo'lni tiklash: prev orqali orqaga
  const route: number[] = [];
  let mask = full;
  let cur = bestLast;
  while (cur !== -1) {
    route.push(cur);
    const before = prev[mask * n + cur];
    mask ^= 1 << cur;
    cur = before;
  }
  route.reverse();
  return { dp, best, route, transitions };
}

const dist = [
  [0, 7, 3, 9],
  [7, 0, 5, 2],
  [3, 5, 0, 6],
  [9, 2, 6, 0],
];
const result = heldKarp(dist);
for (let mask = 1; mask < 16; mask += 2) {
  const cells: string[] = [];
  for (let last = 0; last < 4; last++) {
    const value = result.dp[mask * 4 + last];
    cells.push(value === Infinity ? "-" : String(value));
  }
  console.log(mask.toString(2).padStart(4, "0") + ": " + cells.join(" "));
}
console.log("eng qisqa:", result.best, "yo'l:", result.route.join(" "), "0");

// n o'sganda o'tishlar soni (eslatma: 20 gacha (n-1)! hisoblab bo'lmaydi)
for (const n of [8, 10, 12, 14, 16]) {
  const d: number[][] = [];
  for (let i = 0; i < n; i++) {
    d.push([]);
    for (let j = 0; j < n; j++) d[i].push(i === j ? 0 : 1 + ((i * 7 + j * 13) % 29));
  }
  console.log(`n=${n}: o'tishlar=${heldKarp(d).transitions}`);
}
```

```text
0001: 0 - - -
0011: - 7 - -
0101: - - 3 -
0111: - 8 12 -
1001: - - - 9
1011: - 11 - 9
1101: - - 15 9
1111: - 11 15 10
eng qisqa: 18 yo'l: 0 2 3 1 0
n=8: o'tishlar=1351
n=10: o'tishlar=9225
n=12: o'tishlar=56331
n=14: o'tishlar=319501
n=16: o'tishlar=1720335
```

Jadval qo'lda hisoblanganga to'liq mos, tiklangan yo'l 0 2 3 1 0 (uzunligi 3 + 6 + 2 + 7 = 18). O'tishlar soni n = 16 da 1.7 million, (n-1)! esa 15! = 1.3 * 10^12: farq 7 * 10^5 baravardan ortiq.

### Murakkablik

Holatlar: mask 2^(n-1) ta (0-bit doim 1), last n - 1 tadan biri: 2^n * n dan oshmaydi. Har holatdan n gacha o'tish: jami O(2^n * n^2) vaqt, O(2^n * n) xotira. n = 20 da n^2 * 2^n = 400 * 1 048 576 = 4.2 * 10^8 amal (bir necha soniya), (n-1)! esa 1.2 * 10^17. Xotira ham chegarani belgilaydi: 2^20 * 20 = 20 971 520 qiymat, Float64Array'da 168 MB, Int32Array'da 84 MB. Amalda n = 20-22 atrofi chegara.

## Chuqurroq: boshqa mask holatlari, submask'lar va tuzoqlar

### dp[mask]: holat faqat to'plam

Ko'pincha oxirgi element kerak emas, to'plamning o'zi yetadi. Topshiriqlarni taqsimlash: n xodim va n topshiriq, `cost[i][j]` - i-xodim j-topshiriqni bajarishining narxi, har xodimga bitta topshiriq. Xodimlarni 0, 1, 2, ... tartibida tayinlaymiz. Mask - allaqachon band topshiriqlar. Mask'da k bit bo'lsa, k xodim tayinlangan va navbat k-xodimda (popcount, 37-dars). Shuning uchun alohida "xodim" parametri kerak emas: `dp[mask]` - mask dagi topshiriqlarni birinchi popcount(mask) xodimga tayinlashning eng kichik narxi. O'tish: `dp[mask | (1 << task)] = min(dp[mask] + cost[worker][task])`, bu yerda `worker = popcount(mask)`. Holatlar 2^n, har birida n o'tish: O(2^n * n), permutatsiyalar (n!) o'rniga.

```ts run
function popcount(x: number): number {
  let count = 0;
  while (x > 0) {
    count += x & 1;
    x >>= 1;
  }
  return count;
}

function assign(cost: number[][]): { dp: number[]; best: number } {
  const n = cost.length;
  const dp = new Array<number>(1 << n).fill(Infinity);
  dp[0] = 0;
  for (let mask = 0; mask < (1 << n) - 1; mask++) {
    const worker = popcount(mask);
    for (let task = 0; task < n; task++) {
      if (mask & (1 << task)) continue;
      const next = mask | (1 << task);
      dp[next] = Math.min(dp[next], dp[mask] + cost[worker][task]);
    }
  }
  return { dp, best: dp[(1 << n) - 1] };
}

function assignBrute(cost: number[][]): number {
  const n = cost.length;
  const used = new Array<boolean>(n).fill(false);
  function go(worker: number, total: number): number {
    if (worker === n) return total;
    let best = Infinity;
    for (let task = 0; task < n; task++) {
      if (used[task]) continue;
      used[task] = true;
      best = Math.min(best, go(worker + 1, total + cost[worker][task]));
      used[task] = false;
    }
    return best;
  }
  return go(0, 0);
}

const cost = [
  [9, 2, 7],
  [6, 4, 3],
  [5, 8, 1],
];
const res = assign(cost);
for (let mask = 0; mask < 8; mask++) {
  console.log(`mask=${mask.toString(2).padStart(3, "0")} dp=${res.dp[mask] === Infinity ? "-" : res.dp[mask]}`);
}
console.log("eng arzon taqsimot:", res.best, "brute:", assignBrute(cost));
```

```text
mask=000 dp=0
mask=001 dp=9
mask=010 dp=2
mask=011 dp=8
mask=100 dp=7
mask=101 dp=12
mask=110 dp=5
mask=111 dp=9
eng arzon taqsimot: 9 brute: 9
```

Masalan, mask = 101 (0- va 2-topshiriqlar band) birinchi ikki xodimga tayinlanganda: 9 + 3 = 12 (0-xodim 0-topshiriq, 1-xodim 2-topshiriq) yoki 7 + 6 = 13, eng kichigi 12. Javob 9: 0-xodim 1-topshiriq (2), 1-xodim 0-topshiriq (6), 2-xodim 2-topshiriq (1).

### Reyslar soni: holat juft qiymat

Mashqdagi masala: n ta buyurtma, reysga sig'im cheklangan, eng kam reyslarni topish. Holat mask (yetkazilgan buyurtmalar) va bu holatga erishishning ikki xususiyati: nechta reys ishlatildi va oxirgi (ochiq) reysda qancha yuk bor. Bu ikkisini juftlik sifatida saqlaymiz va leksikografik minimallaymiz: avval reyslar kam, keyin yuk kam. Nega bitta son yetmaydi va nega aynan shu tartib: ikki holatdan birida reyslar bittaga kam, lekin oxirgi reys to'la; ikkinchisida reyslar bittaga ko'p, lekin oxirgi reys bo'sh. Birinchisi yomon emas: undan yangi reys ochsak, ikkinchisi bilan teng holatga kelamiz. Demak reyslari kam holat hech qachon yutqazmaydi. Bu "holatda yetarli axborot" g'oyasi (68-dars): bitta son kelajak uchun yetmaydi, ikkita son yetadi.

### Submask'lar bo'yicha DP

Ba'zi masalalarda `dp[mask]` ni mask'ning bir qismi (submask) bilan hisoblaymiz: `dp[mask] = min over sub of dp[mask ^ sub] + cost[sub]`. Hamma mask va ularning submask'lari bo'yicha ichma-ich sikl O(3^n) (38-dars, cp-algorithms'dagi submask maqolasida isbot bilan). n = 16 da 3^16 = 43 million, n = 20 da 3.5 milliard, shuning uchun bunday DP n = 16-18 gacha. Mashqdagi reyslar masalasi uchun bu muqobil yechim: `fits[sub]` (submask sig'adimi) oldindan hisoblanadi, `dp[mask] = min(dp[mask ^ sub] + 1)` (sub mask'ning eng kichik bitini o'z ichiga oladi, takrorni kamaytirish uchun). Biz mashqda O(2^n * n) li pair-DP ishlatamiz, u tezroq.

### JavaScript tuzoqlari

Bit operatorlari 32-bitli ishorali butun son bilan ishlaydi (37-dars). Shuning uchun:

- `1 << 31` manfiy son (-2147483648). `mask < (1 << n)` sharti n = 31 da yolg'on bo'ladi. n <= 30 chegarasini saqlang; amalda xotira n ni 20-24 gacha cheklaydi.
- `mask & (1 << i)` natijasi 0 yoki 2^i: tekshirish uchun `!== 0` yoki shunchaki shart sifatida ishlating, `=== 1` deb tekshirmang (i > 0 da xato).
- 2^n * n qiymatni bitta tekis massivda (`Float64Array`, `Int32Array`) saqlash ichma-ich massivlardan ancha tez va xotirani kam oladi (6-dars).
- `Infinity` ni `Int32Array` ga yozib bo'lmaydi (u 0 ga aylanadi). Katta, lekin overflow bermaydigan son (masalan, 1 << 30) ishlating.

## Misol: minimal reyslar soni

Kuryer n <= 18 buyurtmani yetkazadi. Greedy (birinchi sig'adigan reysga solish) bir necha holatda xato beradi: [2, 5, 4, 7, 1, 3, 8] va sig'im 10 bo'lsa, first-fit 4 reys beradi, optimal 3 (2+8, 5+4+1, 7+3). Mask DP har bir to'plam uchun eng yaxshi (reyslar, yuk) juftligini saqlaydi.

### Mashq: minTrips

Starter first-fit greedy usulida ishlaydi. DP bilan almashtiring.

```ts run
function minTrips(weights: number[], capacity: number): number {
  // Hozir: har bir buyurtmani birinchi sig'adigan reysga soladi (first-fit). Bu optimal emas.
  const loads: number[] = [];
  for (const w of weights) {
    let placed = false;
    for (let i = 0; i < loads.length; i++) {
      if (loads[i] + w <= capacity) {
        loads[i] += w;
        placed = true;
        break;
      }
    }
    if (!placed) loads.push(w);
  }
  return loads.length;
}

console.log(minTrips([2, 5, 4, 7, 1, 3, 8], 10));
```

```ts test
// Brute force: barcha tartiblar bo'yicha ketma-ket joylash (next-fit)
function bruteTrips(weights: number[], capacity: number): number {
  const n = weights.length;
  if (n === 0) return 0;
  const used = new Array<boolean>(n).fill(false);
  let best = n;
  function go(count: number, trips: number, load: number): void {
    if (trips >= best) return;
    if (count === n) {
      best = trips;
      return;
    }
    for (let i = 0; i < n; i++) {
      if (used[i]) continue;
      used[i] = true;
      if (load + weights[i] <= capacity) go(count + 1, trips, load + weights[i]);
      else go(count + 1, trips + 1, weights[i]);
      used[i] = false;
    }
  }
  go(0, 1, 0);
  return best;
}
// Mustaqil yechim: submask DP, O(3^n)
function submaskTrips(weights: number[], capacity: number): number {
  const n = weights.length;
  const size = 1 << n;
  const fits = new Uint8Array(size);
  for (let mask = 1; mask < size; mask++) {
    let sum = 0;
    for (let i = 0; i < n; i++) if (mask & (1 << i)) sum += weights[i];
    fits[mask] = sum <= capacity ? 1 : 0;
  }
  const dp = new Int32Array(size).fill(1 << 30);
  dp[0] = 0;
  for (let mask = 1; mask < size; mask++) {
    const low = mask & -mask;
    for (let sub = mask; sub > 0; sub = (sub - 1) & mask) {
      if ((sub & low) === 0 || fits[sub] === 0) continue;
      if (dp[mask ^ sub] + 1 < dp[mask]) dp[mask] = dp[mask ^ sub] + 1;
    }
  }
  return dp[size - 1];
}
check("misol: 3 reys", () => minTrips([2, 5, 4, 7, 1, 3, 8], 10) === 3);
check("ikkinchi misol: 2 reys", () => minTrips([3, 3, 4, 4, 5, 5], 12) === 2);
check("buyurtma yo'q: 0", () => minTrips([], 10) === 0);
check("bitta buyurtma: 1", () => minTrips([7], 10) === 1);
check("hammasi bitta reysga sig'adi", () => minTrips([1, 2, 3, 4], 10) === 1);
check("har biri sig'imga teng: n ta reys", () => minTrips([5, 5, 5, 5], 5) === 4);
check("n <= 7 tasodifiy holatlar brute force bilan mos (40 ta)", () => {
  let seed = 2024;
  const rand = (limit: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed % limit;
  };
  for (let t = 0; t < 40; t++) {
    const n = 1 + rand(7);
    const capacity = 5 + rand(20);
    const weights: number[] = [];
    for (let i = 0; i < n; i++) weights.push(1 + rand(capacity));
    if (minTrips(weights, capacity) !== bruteTrips(weights, capacity)) return false;
  }
  return true;
});
check("n = 14 da submask DP bilan mos (10 ta)", () => {
  let seed = 777;
  const rand = (limit: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed % limit;
  };
  for (let t = 0; t < 10; t++) {
    const capacity = 30 + rand(40);
    const weights: number[] = [];
    for (let i = 0; i < 14; i++) weights.push(1 + rand(capacity));
    if (minTrips(weights, capacity) !== submaskTrips(weights, capacity)) return false;
  }
  return true;
});
check("n = 18: tez va mantiqiy chegarada", () => {
  const weights: number[] = [];
  for (let i = 0; i < 18; i++) weights.push(3 + ((i * 11) % 17));
  const capacity = 25;
  const answer = minTrips(weights, capacity);
  const total = weights.reduce((a, b) => a + b, 0);
  return answer >= Math.ceil(total / capacity) && answer <= 18;
});
```

Tahlil: `trips[mask]` ochiq reysni ham hisoblaydi, shuning uchun `dp[0] = (1, 0)` va bo'sh kirish alohida qaytariladi. Yangi buyurtma joriy reysga sig'masa, yangi reys ochiladi va yuk shu buyurtmaning og'irligiga teng. O'tish har doim kattaroq mask'ga yo'naladi, shuning uchun o'sish tartibi to'g'ri.

## Qachon qo'llamaslik kerak

- **n katta bo'lsa.** 2^n holat n = 25 dan keyin xotiraga sig'maydi (2^25 * 25 qiymat). Bunday cheklovlarda TSP uchun taqribiy algoritmlar (heuristikalar), branch and bound yoki masalaning maxsus tuzilmasi kerak.
- **Greedy yoki oddiyroq DP bor bo'lsa.** Elementlar tartibga bog'liq bo'lsa (ketma-ketlik ustida), odatda 1D yoki 2D DP kifoya. Bitmask faqat "qaysi elementlar ishlatilgan" axboroti kelajak uchun zarur bo'lganda kerak.
- **Mask'dagi bitlar mustaqil bo'lsa.** Agar elementlar bir-biriga ta'sir qilmasa, hamma subset'ni sanashning ma'nosi yo'q: masalani mustaqil qismlarga bo'ling.
- **Chegara 20 dan katta, qiymatlar kichik bo'lsa.** Bunday holatlarda "meet in the middle" (35-dars) yoki profil DP (broken profile) ko'pincha yaxshiroq: holat to'plamning faqat chegara qismini saqlaydi.
- **Aniq javob kerak emas bo'lsa.** TSP'ning amaliy yo'nalish rejalashtirishida (yuzlab nuqta) aniq DP emas, yaxshi heuristika ishlatiladi.

## Intervyuda

Tanib olish belgisi: "hamma elementni bir marta ishlatish" va n <= 15-20 (kichik n cheklovi!). Cheklov n = 20 ni ko'rsangiz, bitmask DP yoki backtracking o'ylang.

Masalalar (shartlarni ko'chirmay): "Shortest Path Visiting All Nodes", "Partition to K Equal Sum Subsets", "Minimum Number of Work Sessions", "Number of Ways to Wear Different Hats", "Maximum Students Taking Exam" (profil DP), "Find the Shortest Superstring", TSP va topshiriq taqsimlash.

Ko'p qilinadigan xatolar:

1. `dp[mask]` ni yetarli deb o'ylash, aslida oxirgi element kerak (TSP).
2. Boshlang'ich holatni unutish (`dp[1][0] = 0`) yoki hamma holatni 0 bilan boshlash.
3. `1 << n` n = 31 da; yoki `Infinity` ni `Int32Array` ga yozish.
4. Mask o'sish tartibida yurmaslik yoki o'tishni kichikroq mask'ga yo'naltirish.
5. O'tish soni va xotirani hisoblamaslik: intervyuer "n = 22 da sig'adimi?" deb so'raydi.

Javobni ayting: holat (to'plam, oxirgi), o'tish, asos, tartib (mask o'sish), murakkablik O(2^n * n^2), xotira O(2^n * n).

## Xulosa

- Bitmask DP'da holat - elementlar to'plami (mask) va ba'zan oxirgi element yoki shu kabi qo'shimcha axborot. Mask 0 dan 2^n - 1 gacha o'sish tartibida yurish topologik tartib beradi.
- Held-Karp: `dp[mask][last]`, vaqt O(2^n * n^2), xotira O(2^n * n). (n-1)! o'rniga n = 20 da 4 * 10^8 amal.
- Ba'zi masalalarda mask'dan navbatdagi element (popcount) o'zi chiqadi va `dp[mask]` yetadi: topshiriqlarni taqsimlash O(2^n * n).
- Holatga bitta son yetmasa, juftlik saqlanadi va leksikografik minimallanadi (reyslar soni va oxirgi reys yuki).
- Submask bo'yicha DP O(3^n): n = 16-18 gacha.
- JavaScript'da n <= 30 (32-bitli bit amallari), amalda xotira n ni 20-24 gacha cheklaydi; tekis `Float64Array` yoki `Int32Array` ishlating.
