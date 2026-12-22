---
n: 75
slug: tree-dp
title: "Daraxtlarda DP"
summary: "Daraxtlarda DP: holat sifatida (tugun, qaror) juftligi, bolalar javoblaridan ota javobini yig'ish, post-order tartib. Eng og'ir mustaqil to'plam (take/skip), tanlangan to'plamni tiklash, chuqur daraxtda rekursiyani iterativga o'tkazish, diametr, rerooting bilan barcha ildizlar uchun javob va daraxt knapsack'i."
duration: 60
sources:
  - id: cph
    note: "Tree algorithms bobi: daraxt ustidagi DP, qism daraxt o'lchamlari va diametrni bolalar qiymatlaridan hisoblash"
  - id: erickson
    note: "Dinamik dasturlash bobi: rekursiv formuladan jadvalga o'tish va tartibni bog'liqlikdan chiqarish g'oyasi (daraxt ustida DP shu g'oyaning tatbig'i)"
  - id: cp-algo
    note: "Introduction to Dynamic Programming maqolasi: holat, o'tish va asos holat tushunchalari; 'Dynamic Programming on Trees' mavzusi maqolaning tegishli mavzulari ro'yxatida"
quiz:
  - q: "Eng og'ir mustaqil to'plam masalasida har bir tugun uchun nega ikkita qiymat (take va skip) saqlaymiz?"
    options:
      - "Daraxtda har tugunning ikki bolasi bor, har biriga bitta qiymat"
      - "Ikki qiymat bilan memoization kesh'i ikki baravar tezroq ishlaydi"
      - "Bolaning olinishi otaning qaroriga bog'liq, shuning uchun ikki holat"
      - "Ikkinchi qiymat birinchisining to'g'riligini tekshirishga ishlatiladi"
    answer: 2
    explain: "Ota va bola o'rtasidagi yagona bog'liqlik: ikkalasini birga olib bo'lmaydi. Shuning uchun qism daraxt javobi 'ildiz olingan' va 'ildiz olinmagan' deb ikkiga bo'linadi. Bolalar soni (ikkita yoki ko'p) bunga aloqador emas, ixtiyoriy daraxt uchun ham shu ikki holat yetadi. Holatga shu qaror qo'shilmasa, otaga kerakli ma'lumot yetishmaydi."
  - q: "Eng og'ir mustaqil to'plam uchun greedy (qiymati eng katta tugundan boshlab, qo'shni olinmagan bo'lsa olish) usuli nega xato beradi?"
    options:
      - "Katta qiymatli tugun jami og'irroq qo'shnilarni to'sadi"
      - "Greedy tugunlarni saralash sababli O(n^2) vaqt olib, ulgurmay qoladi"
      - "Greedy zanjirsimon daraxtlardagina qo'shnilik shartini tekshira oladi"
      - "Greedy ildizni hisobga olmaydi, ildiz esa javobga doim kirishi kerak"
    answer: 0
    explain: "Lokal eng yaxshi tanlov (eng katta qiymat) keyingi tanlovlarni cheklaydi. Yulduzda markaz olinsa, hamma barglar bloklanadi, yig'indi 10; barglarni olsak 18. DP har tugunda ikkala variantni ham saqlab, qaror eng oxirida qabul qilinishini ta'minlaydi."
  - q: "n = 200000 tugunli zanjirsimon daraxtda rekursiv DFS bilan DP qilsak nima bo'ladi va nima qilish kerak?"
    options:
      - "Hammasi ishlaydi: JavaScript'da call stack xotira yetguncha o'saveradi"
      - "O(n^2) vaqt ketadi: rekursiyaga memoization qo'shib tuzatish kerak"
      - "Javob xato chiqadi: rekursiv va iterativ DP zanjirda farqli ishlaydi"
      - "RangeError chiqadi: preorder yig'ib, teskari yuruvchi sikl yozish kerak"
    answer: 3
    explain: "Rekursiya chuqurligi daraxt balandligiga teng, zanjirda n. JavaScript dvigatellarida stack odatda o'n mingga yaqin kadr bilan cheklangan, shuning uchun 200000 chuqurlikda RangeError chiqadi. Preorder ro'yxatini teskari yurish bolalarni ota oldidan ko'rishni kafolatlaydi (post-order o'rniga), natija esa rekursiv versiya bilan bir xil bo'ladi."
  - q: "Rerooting formulasi ans[c] = ans[v] - size[c] + (n - size[c]) (v - c ning otasi, ans - qolgan tugunlargacha masofalar yig'indisi) nimani anglatadi?"
    options:
      - "size[c] ta tugun 1 ga yaqinlashadi, qolganlari 1 ga uzoqlashadi"
      - "Hamma tugunlar c ga o'tganda size[c] qadamga yaqinlashib qoladi"
      - "c ning bolalari soni ayirilib, qolgan barcha tugunlar soni qo'shiladi"
      - "Masofalar yig'indisi faqat zanjirda shunday o'zgaradi, daraxtda emas"
    answer: 0
    explain: "Ildizni v dan uning bolasi c ga ko'chirsak, c qism daraxtidagi size[c] ta tugungacha masofa 1 ga kamayadi (-size[c]), qolgan n - size[c] ta tugungacha 1 ga ortadi (+(n - size[c])). Shu sababli barcha tugunlar uchun javob ikki o'tishda O(n) da topiladi, har biri uchun alohida BFS esa O(n^2)."
  - q: "Eng og'ir mustaqil to'plamda vaqt murakkabligi nega O(n), garchi har bir tugun uchun bolalar bo'yicha sikl bor?"
    options:
      - "Har bir tugunning bolalari soni ko'pi bilan 2 ta bo'lib qoladi"
      - "Sikl ichidagi amal O(1) emas, lekin u o'rtacha hisobda sezilmaydi"
      - "Memoization bolalar siklini birinchi martadan keyin o'tkazib yuboradi"
      - "Bolalar sikllarining umumiy uzunligi n - 1 ga, yoylar soniga teng"
    answer: 3
    explain: "Bolalar bo'yicha sikllar uzunliklarining yig'indisi hamma tugunlarning bolalar sonlari yig'indisiga teng, ya'ni n - 1 ta yoy. Bitta tugunda ko'p bola bo'lishi mumkin, lekin hammasi birgalikda n - 1. Daraxtda bolalar soni cheklanmagan, shuning uchun 'doim 2' to'g'ri emas."
  - q: "Daraxt knapsack'ida dp[v][j] ('v qism daraxtidan j ta tugun tanlash') bolalar bilan birlashtirilganda jami vaqt nega O(n^2)?"
    options:
      - "j ko'pi bilan n bo'ladi va har tugunda j bo'yicha bitta sikl yuradi"
      - "Har bir tugun juftligi ko'pi bilan bir marta, umumiy ajdodida ko'riladi"
      - "Daraxt balansli bo'lib, har birlashtirishda o'lcham ikki baravar oshadi"
      - "dp jadvali n x n bo'lib, har bir katagi O(1) vaqtda to'ldirib chiqiladi"
    answer: 1
    explain: "Ikki qism daraxtni birlashtirish uchun o'lchamlar ko'paytmasi amal kerak: bu birinchi qism daraxtdan ikkinchisigacha har bir tugun juftligini bir marta ko'rish demak. Har bir juftlik faqat o'z ajdodida ko'riladi, shuning uchun yig'indi n ta tugundan tanlangan juftliklar sonidan oshmaydi. j bo'yicha cheklov size ga qirqilishi shart, aks holda O(n^3) bo'lib ketadi."
task:
  title: "Daraxtda eng og'ir mustaqil to'plam"
  prompt: |
    Kompaniya tuzilmasi daraxt: 0-xodim rahbar, qolganlar uning ostida. Har xodimning `values[i]` (>= 0) qiymati bor. Bayramga xodimlarni shunday taklif qilish kerakki, to'g'ridan-to'g'ri ota-bola munosabatidagi ikki xodim (rahbar va uning bevosita qo'l ostidagisi) birga taklif qilinmasin. Taklif qilinganlar qiymatlari yig'indisi maksimal bo'lsin.

    `maxIndependentSum(values, edges)` funksiyasini yozing: maksimal yig'indini qaytarsin. `edges` - n - 1 ta `[a, b]` juftlik (yo'naltirilmagan, daraxt bog'langan), n = `values.length`.

    Cheklovlar: 1 <= n <= 100000, 0 <= values[i] <= 10^9. Daraxt zanjirsimon bo'lishi mumkin (chuqurlik 10^5), shuning uchun rekursiya stack'idan ehtiyot bo'ling.

    Misollar:
    - `maxIndependentSum([5, 4, 3, 6, 2, 1, 7], [[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]])` -> `21`
    - `maxIndependentSum([10, 6, 6, 6], [[0,1],[0,2],[0,3]])` -> `18`
    - `maxIndependentSum([4], [])` -> `4`
  lang: ts
  starter: |
    function maxIndependentSum(values: number[], edges: number[][]): number {
      // Hozir: qiymati eng katta tugundan boshlab olishga urinadi (greedy). Bu noto'g'ri.
      const n = values.length;
      const adj: number[][] = Array.from({ length: n }, () => []);
      for (const [a, b] of edges) {
        adj[a].push(b);
        adj[b].push(a);
      }
      const order = values.map((_, i) => i).sort((a, b) => values[b] - values[a]);
      const taken = new Array<boolean>(n).fill(false);
      let sum = 0;
      for (const v of order) {
        if (adj[v].some((u) => taken[u])) continue;
        taken[v] = true;
        sum += values[v];
      }
      return sum;
    }

    console.log(maxIndependentSum([10, 6, 6, 6], [[0, 1], [0, 2], [0, 3]]));
  solution: |
    function maxIndependentSum(values: number[], edges: number[][]): number {
      const n = values.length;
      const adj: number[][] = Array.from({ length: n }, () => []);
      for (const [a, b] of edges) {
        adj[a].push(b);
        adj[b].push(a);
      }
      // Iterativ DFS: preorder ro'yxat va ota massivi
      const parent = new Array<number>(n).fill(-1);
      const order: number[] = [];
      const stack = [0];
      while (stack.length > 0) {
        const v = stack.pop()!;
        order.push(v);
        for (const u of adj[v]) {
          if (u !== parent[v]) {
            parent[u] = v;
            stack.push(u);
          }
        }
      }
      // take[v]: v olingan, skip[v]: v olinmagan holatda qism daraxtning eng yaxshi yig'indisi
      const take = values.slice();
      const skip = new Array<number>(n).fill(0);
      // Teskari preorder: bola otadan oldin ishlanadi
      for (let idx = n - 1; idx >= 0; idx--) {
        const v = order[idx];
        const p = parent[v];
        if (p >= 0) {
          take[p] += skip[v];
          skip[p] += Math.max(take[v], skip[v]);
        }
      }
      return Math.max(take[0], skip[0]);
    }

    console.log(maxIndependentSum([10, 6, 6, 6], [[0, 1], [0, 2], [0, 3]]));
  solutionNotes: |
    - Holat: `take[v]` - v olingan bo'lsa, v qism daraxtidagi eng katta yig'indi; `skip[v]` - v olinmagan bo'lsa. O'tish: `take[v] = values[v] + sum(skip[c])`, `skip[v] = sum(max(take[c], skip[c]))`. Barg: take = qiymat, skip = 0. Javob `max(take[0], skip[0])`.
    - Tartib: bolalar ota oldidan. Rekursiya o'rniga iterativ DFS preorder ro'yxatini quradi, uni teskari yurish har bola otasidan oldin ishlanishini kafolatlaydi.
    - Vaqt O(n) (har yoy bir marta), xotira O(n). 10^5 chuqurlikdagi zanjirda ham stack to'lmaydi.
    - Nozik joylar: n = 1 da edges bo'sh; yig'indi 10^5 * 10^9 = 10^14 < 2^53; `u !== parent[v]` sharti ildizda parent = -1 bilan to'g'ri ishlaydi (tugun raqami -1 emas).
    - Greedy xato: yulduzda markaz katta bo'lsa, barglarning yig'indisi bloklanadi.
  checklist:
    - "Misol daraxtida 21, yulduzda 18 qaytadi"
    - "Bitta tugunli daraxtda tugun qiymati qaytadi"
    - "Tasodifiy kichik daraxtlarda barcha qism to'plamlarni sinab ko'ruvchi brute force bilan mos"
    - "Zanjirsimon 100000 tugunli daraxtda stack to'lmaydi va tez ishlaydi"
    - "Qiymati 0 bo'lgan tugunlar to'g'ri ishlanadi"
---

## Muammo

Kompaniyada xodimlar tuzilmasi daraxt ko'rinishida: rahbar ildizda, uning qo'l ostidagilar bolalari. Bayram uchun xodimlarni taklif qilishmoqchi, lekin bevosita rahbar va uning qo'l ostidagisi birga kelishsa, ikkalasi ham noqulay his qiladi, shuning uchun bunday juftlikni taklif qilib bo'lmaydi. Har xodimning "qiymati" (masalan, jamoaga foydasi) bor. Qanday qilib taklif qilinganlar yig'indisini maksimal qilamiz?

Birinchi fikr: qiymati eng katta xodimdan boshlab olamiz, qo'shnisi olingan bo'lsa tashlab ketamiz (greedy). Ikkinchi fikr: hamma qism to'plamlarni sinab ko'ramiz. Ikkalasi ham yetmaydi, quyidagi kod sababini ko'rsatadi.

```ts run
function buildAdj(n: number, edges: number[][]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  return adj;
}

// Hamma qism to'plamlarni sinash: 2^n
function bruteIndependent(values: number[], edges: number[][]): number {
  const n = values.length;
  let best = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    let ok = true;
    for (const [a, b] of edges) {
      if ((mask >> a) & 1 && (mask >> b) & 1) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    let sum = 0;
    for (let i = 0; i < n; i++) if ((mask >> i) & 1) sum += values[i];
    if (sum > best) best = sum;
  }
  return best;
}

// Greedy: eng qimmatlisidan boshlab, qo'shnisi olinmagan bo'lsa oladi
function greedyIndependent(values: number[], edges: number[][]): number {
  const n = values.length;
  const adj = buildAdj(n, edges);
  const order = values.map((_, i) => i).sort((a, b) => values[b] - values[a]);
  const taken = new Array<boolean>(n).fill(false);
  let sum = 0;
  for (const v of order) {
    if (adj[v].some((u) => taken[u])) continue;
    taken[v] = true;
    sum += values[v];
  }
  return sum;
}

const starValues = [10, 6, 6, 6];
const starEdges = [[0, 1], [0, 2], [0, 3]];
console.log("greedy:", greedyIndependent(starValues, starEdges), "optimal:", bruteIndependent(starValues, starEdges));
for (const n of [10, 20, 30, 40]) console.log(`n=${n}: qism to'plamlar=${2 ** n}`);
```

```text
greedy: 10 optimal: 18
n=10: qism to'plamlar=1024
n=20: qism to'plamlar=1048576
n=30: qism to'plamlar=1073741824
n=40: qism to'plamlar=1099511627776
```

Markazi 10, uchta bargi 6, 6, 6 bo'lgan yulduzda greedy markazni oladi va hamma barglarni blokka qo'yadi: 10. Optimal yechim barglarni oladi: 18. Brute force esa n = 30 da milliard qism to'plamni ko'radi. Bizga daraxt tuzilishidan foydalanadigan yechim kerak: har bir tugun bir marta ko'riladigan, O(n).

## Asosiy g'oya

Kuzatish: daraxtda har bir tugun o'zining qism daraxtini (subtree) belgilaydi va turli bolalarning qism daraxtlari bir-biriga tegmaydi. Ota va bola o'rtasidagi yagona cheklov: ikkalasini birga olib bo'lmaydi. Demak v ning qism daraxtidagi eng yaxshi yechim faqat bitta narsaga bog'liq: v olinganmi yoki yo'qmi. Shundan keyin har bir bolaning qism daraxti mustaqil hal qilinadi.

Holatga qarorni qo'shamiz. Bu daraxt DP'ning asosiy naqshi: **holat = (tugun, shu tugun haqidagi qaror)**. Besh savol:

- **Holat ma'nosi.** `take[v]` - v olingan holatda v qism daraxtidagi eng katta yig'indi. `skip[v]` - v olinmagan holatda eng katta yig'indi.
- **O'tish.** v olinsa, bolalari olinmaydi: `take[v] = values[v] + sum(skip[c])` (c - v ning bolalari). v olinmasa, har bir bola ikki variantning yaxshisini tanlaydi: `skip[v] = sum(max(take[c], skip[c]))`.
- **Asos holat.** Barg uchun `take = values[v]`, `skip = 0` (bolalar yo'q, yig'indi bo'sh).
- **To'ldirish tartibi.** Bolalar ota oldidan: post-order (bolalar, keyin ota).
- **Javob qayerda.** `max(take[ildiz], skip[ildiz])`.

Tuzilmani ko'rish uchun 7 tugunli daraxt (ichida tugun raqami va qiymati):

```mermaid
graph TD
  A["0: 5"] --> B["1: 4"]
  A --> C["2: 3"]
  B --> D["3: 6"]
  B --> E["4: 2"]
  C --> F["5: 1"]
  C --> G["6: 7"]
```

Jadvalni pastdan yuqoriga to'ldiramiz. Barglar: 3 -> (take 6, skip 0), 4 -> (2, 0), 5 -> (1, 0), 6 -> (7, 0). Tugun 1 (qiymat 4): `take = 4 + skip[3] + skip[4] = 4 + 0 + 0 = 4`, `skip = max(6, 0) + max(2, 0) = 8`. Tugun 2 (qiymat 3): `take = 3 + 0 + 0 = 3`, `skip = max(1, 0) + max(7, 0) = 8`. Ildiz 0 (qiymat 5): `take = 5 + skip[1] + skip[2] = 5 + 8 + 8 = 21`, `skip = max(4, 8) + max(3, 8) = 16`.

| tugun | qiymat | take | skip |
|---|---|---|---|
| 3 | 6 | 6 | 0 |
| 4 | 2 | 2 | 0 |
| 5 | 1 | 1 | 0 |
| 6 | 7 | 7 | 0 |
| 1 | 4 | 4 | 8 |
| 2 | 3 | 3 | 8 |
| 0 | 5 | 21 | 16 |

Javob `max(21, 16) = 21`. To'plamni tiklash yuqoridan pastga: ildizda take > skip, demak 0 olinadi, bolalari (1 va 2) endi olinishi mumkin emas. 1 olinmaydi, shuning uchun uning bolalari o'z `take > skip` ni solishtiradi: 3 uchun 6 > 0 (olinadi), 4 uchun 2 > 0 (olinadi). Xuddi shunday 5 va 6 olinadi. Tanlangan: {0, 3, 4, 5, 6}, qiymatlar yig'indisi 5 + 6 + 2 + 1 + 7 = 21.

```ts run
function buildAdj(n: number, edges: number[][]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  return adj;
}

function solveRec(values: number[], edges: number[][]) {
  const n = values.length;
  const adj = buildAdj(n, edges);
  const take = new Array<number>(n).fill(0);
  const skip = new Array<number>(n).fill(0);
  // Post-order: avval bolalar, keyin ota
  function dfs(v: number, parent: number): void {
    take[v] = values[v];
    skip[v] = 0;
    for (const c of adj[v]) {
      if (c === parent) continue;
      dfs(c, v);
      take[v] += skip[c];
      skip[v] += Math.max(take[c], skip[c]);
    }
  }
  dfs(0, -1);
  // Tiklash: yuqoridan pastga, ota olingan bo'lsa bola olinmaydi
  const chosen: number[] = [];
  function pick(v: number, parent: number, parentTaken: boolean): void {
    const useV = !parentTaken && take[v] > skip[v];
    if (useV) chosen.push(v);
    for (const c of adj[v]) if (c !== parent) pick(c, v, useV);
  }
  pick(0, -1, false);
  return { take, skip, best: Math.max(take[0], skip[0]), chosen: chosen.sort((a, b) => a - b) };
}

const values = [5, 4, 3, 6, 2, 1, 7];
const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
const r = solveRec(values, edges);
for (let v = 0; v < values.length; v++) console.log(`v=${v} take=${r.take[v]} skip=${r.skip[v]}`);
console.log("javob:", r.best, "tanlangan:", r.chosen.join(" "));
```

```text
v=0 take=21 skip=16
v=1 take=4 skip=8
v=2 take=3 skip=8
v=3 take=6 skip=0
v=4 take=2 skip=0
v=5 take=1 skip=0
v=6 take=7 skip=0
javob: 21 tanlangan: 0 3 4 5 6
```

Natija qo'lda to'ldirilgan jadval bilan mos.

### Murakkablik

Har bir tugun uchun ikkita qiymat: 2n ta holat. v ning qiymatini hisoblash uning bolalari bo'yicha sikl: jami hamma tugunlar bo'yicha bolalar soni yig'indisi n - 1 (har bir tugun, ildizdan tashqari, aynan bitta otaning bolasi). Shuning uchun vaqt O(n), tugun darajalari qanday bo'lishidan qat'i nazar. Xotira ikkita massiv: O(n); rekursiv yozuvda stack chuqurligi daraxt balandligi h ga teng, ya'ni O(h). Brute force O(2^n) edi.

## Chuqurroq: stack, diametr, rerooting va knapsack

### Rekursiya chuqurligi va iterativ yozuv

Rekursiv yechim chiroyli, lekin daraxt zanjirsimon bo'lsa (har tugunning bitta bolasi), chuqurlik n ga teng. JavaScript'da call stack hajmi cheklangan: odatda o'n mingga yaqin kadr, aniq soni dvigatelga va kadr hajmiga bog'liq (32-dars). 200000 tugunli zanjirda `RangeError` chiqadi. Yechim: iterativ DFS bilan avval tugunlarni preorder tartibda bitta ro'yxatga yig'amiz va har tugunning otasini yozib qo'yamiz. Preorder'da ota har doim bolalaridan oldin keladi, shuning uchun ro'yxatni oxiridan boshiga qarab yursak, har bola otasidan oldin ishlanadi: bu post-order tartibining o'rnini bosadi. Ishlanayotgan bola o'z qiymatlarini otasiga qo'shib yuboradi (`take[p] += skip[v]`, `skip[p] += max(take[v], skip[v])`).

```ts run
function buildAdj(n: number, edges: number[][]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  return adj;
}

function recursiveSum(values: number[], edges: number[][]): number {
  const adj = buildAdj(values.length, edges);
  function dfs(v: number, parent: number): number[] {
    let take = values[v];
    let skip = 0;
    for (const c of adj[v]) {
      if (c === parent) continue;
      const [childTake, childSkip] = dfs(c, v);
      take += childSkip;
      skip += Math.max(childTake, childSkip);
    }
    return [take, skip];
  }
  const [t, s] = dfs(0, -1);
  return Math.max(t, s);
}

function iterativeSum(values: number[], edges: number[][]): number {
  const n = values.length;
  const adj = buildAdj(n, edges);
  const parent = new Array<number>(n).fill(-1);
  const order: number[] = [];
  const stack = [0];
  while (stack.length > 0) {
    const v = stack.pop()!;
    order.push(v);
    for (const u of adj[v]) {
      if (u !== parent[v]) {
        parent[u] = v;
        stack.push(u);
      }
    }
  }
  const take = values.slice();
  const skip = new Array<number>(n).fill(0);
  for (let idx = n - 1; idx >= 0; idx--) {
    const v = order[idx];
    const p = parent[v];
    if (p >= 0) {
      take[p] += skip[v];
      skip[p] += Math.max(take[v], skip[v]);
    }
  }
  return Math.max(take[0], skip[0]);
}

const small = [5, 4, 3, 6, 2, 1, 7];
const smallEdges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
console.log("kichik daraxt:", recursiveSum(small, smallEdges), iterativeSum(small, smallEdges));

const n = 200000;
const vals: number[] = [];
const chain: number[][] = [];
for (let i = 0; i < n; i++) {
  vals.push(i % 3 === 0 ? 5 : 3);
  if (i > 0) chain.push([i - 1, i]);
}
let overflow = false;
try {
  recursiveSum(vals, chain);
} catch (e) {
  overflow = e instanceof RangeError;
}
console.log("zanjir, rekursiv RangeError berdi:", overflow);
console.log("zanjir, iterativ natija:", iterativeSum(vals, chain));
```

```text
kichik daraxt: 21 21
zanjir, rekursiv RangeError berdi: true
zanjir, iterativ natija: 366668
```

Iterativ variant kichik daraxtda rekursiv bilan bir xil natija berdi va zanjirda ishladi. Natijaning to'g'riligini zanjir uchun mustaqil tekshirish mumkin: zanjirda mustaqil to'plam "ketma-ket ikki tugunni olmaslik" demak, bu 67-darsdagi house robber masalasi.

### Diametr

Daraxt diametri - ikki tugun orasidagi eng uzun yo'l (yoylar soni). Holat: `down[v]` - v dan uning qism daraxti ichidagi eng uzun pastga yo'l. O'tish: `down[v] = 1 + max(down[c])`, barg uchun 0. v orqali o'tadigan eng uzun yo'l - eng uzun ikki bola shoxining yig'indisi: `(down[c1] + 1) + (down[c2] + 1)`. Diametr - hamma v bo'yicha shu yig'indining maksimumi. Bu 41-darsdagi binary tree diametrining ixtiyoriy daraxt uchun umumlashmasi: ikkita eng katta qiymatni yuritish kifoya. Yig'ishni mustaqil `top` massivida yuritamiz (bolalardan ikkita eng uzunini).

### Rerooting: har bir tugun ildiz bo'lganda javob

Ba'zan har bir tugun ildiz bo'lganda javob kerak. Misol: har bir tugundan boshqa hamma tugunlargacha masofalar yig'indisi. Har bir tugundan BFS qilsak, O(n^2). Rerooting bilan O(n). Birinchi o'tish (pastdan yuqoriga): `size[v]` - qism daraxt o'lchami, `sums[v]` - v dan o'z qism daraxtigacha masofalar yig'indisi: `sums[p] += sums[v] + size[v]` (bolaning har bir tuguni otadan 1 uzoqroq). Ikkinchi o'tish (yuqoridan pastga): ildizning javobi tayyor. Ota v ildiz bo'lganda javobi ma'lum, bola c ildiz bo'lsa: c ning qism daraxtidagi `size[c]` ta tuguni 1 ga yaqinlashadi, qolgan `n - size[c]` tasi 1 ga uzoqlashadi: `ans[c] = ans[v] - size[c] + (n - size[c])`.

```ts run
function rootTree(n: number, edges: number[][]): { parent: number[]; order: number[] } {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  const parent = new Array<number>(n).fill(-1);
  const order: number[] = [];
  const stack = [0];
  while (stack.length > 0) {
    const v = stack.pop()!;
    order.push(v);
    for (const u of adj[v]) {
      if (u !== parent[v]) {
        parent[u] = v;
        stack.push(u);
      }
    }
  }
  return { parent, order };
}

function diameter(n: number, edges: number[][]): number {
  const { parent, order } = rootTree(n, edges);
  const down = new Array<number>(n).fill(0); // eng uzun pastga yo'l
  const second = new Array<number>(n).fill(0); // ikkinchi eng uzun shox
  let best = 0;
  for (let idx = n - 1; idx >= 0; idx--) {
    const v = order[idx];
    best = Math.max(best, down[v] + second[v]);
    const p = parent[v];
    if (p >= 0) {
      const len = down[v] + 1;
      if (len > down[p]) {
        second[p] = down[p];
        down[p] = len;
      } else if (len > second[p]) second[p] = len;
    }
  }
  return best;
}

function distanceSums(n: number, edges: number[][]): number[] {
  const { parent, order } = rootTree(n, edges);
  const size = new Array<number>(n).fill(1);
  const sums = new Array<number>(n).fill(0);
  for (let idx = n - 1; idx > 0; idx--) {
    const v = order[idx];
    const p = parent[v];
    size[p] += size[v];
    sums[p] += sums[v] + size[v];
  }
  for (let idx = 1; idx < n; idx++) {
    const v = order[idx];
    sums[v] = sums[parent[v]] - size[v] + (n - size[v]);
  }
  return sums;
}

function distanceSumsBrute(n: number, edges: number[][]): number[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  const result: number[] = [];
  for (let s = 0; s < n; s++) {
    const dist = new Array<number>(n).fill(-1);
    dist[s] = 0;
    const queue = [s];
    for (let head = 0; head < queue.length; head++) {
      for (const u of adj[queue[head]]) {
        if (dist[u] < 0) {
          dist[u] = dist[queue[head]] + 1;
          queue.push(u);
        }
      }
    }
    result.push(dist.reduce((a, b) => a + b, 0));
  }
  return result;
}

const treeEdges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
console.log("diametr:", diameter(7, treeEdges));
console.log("zanjir (5 tugun):", diameter(5, [[0, 1], [1, 2], [2, 3], [3, 4]]), "bitta tugun:", diameter(1, []));
console.log("masofalar yig'indisi:", distanceSums(7, treeEdges).join(" "));
console.log("BFS bilan tekshiruv: ", distanceSumsBrute(7, treeEdges).join(" "));
```

```text
diametr: 4
zanjir (5 tugun): 4 bitta tugun: 0
masofalar yig'indisi: 10 11 11 16 16 16 16
BFS bilan tekshiruv:  10 11 11 16 16 16 16
```

Diametr 4: yo'l 3-1-0-2-5 (yoki 6 bilan). Ildiz 0 uchun masofalar yig'indisi: 1, 1 (tugun 1, 2), 2 * 4 = 8 (tugunlar 3 dan 6 gacha), jami 10. Tugun 1 ga o'tganda: `10 - 3 + (7 - 3) = 11`, chunki 1 ning qism daraxti 3 ta tugun (1, 3, 4). Bargda: tugun 3 uchun `11 - 1 + 6 = 16`.

### Daraxt knapsack'i

Yana bir umumiy turdagi: `dp[v][j]` - v qism daraxtidan j ta tugun tanlashda eng yaxshi natija. Bolalarni birma-bir birlashtiramiz: ikki qism daraxt o'lchamlari a va b bo'lsa, birlashtirish a * b amal oladi (knapsack'dagi kabi, 69-dars). Hamma birlashtirishlarning yig'indisi O(n^2): har bir tugunlar juftligi faqat eng kichik umumiy ajdodida bir marta ko'riladi. Sharti: j ni qism daraxt o'lchami bilan cheklash. Aks holda O(n^3) bo'ladi.

## Misol: bayramga taklif

Mashqda xuddi shu masala: `values` va `edges` beriladi, daraxt zanjirsimon bo'lishi mumkin (n gacha 100000), shuning uchun iterativ yechim kerak. Starter greedy usulda: yulduzda 10 beradi, to'g'ri javob 18.

### Mashq: maxIndependentSum

```ts run
function maxIndependentSum(values: number[], edges: number[][]): number {
  // Hozir: qiymati eng katta tugundan boshlab olishga urinadi (greedy). Bu noto'g'ri.
  const n = values.length;
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  const order = values.map((_, i) => i).sort((a, b) => values[b] - values[a]);
  const taken = new Array<boolean>(n).fill(false);
  let sum = 0;
  for (const v of order) {
    if (adj[v].some((u) => taken[u])) continue;
    taken[v] = true;
    sum += values[v];
  }
  return sum;
}

console.log(maxIndependentSum([10, 6, 6, 6], [[0, 1], [0, 2], [0, 3]]));
```

```ts test
function bruteForce(values: number[], edges: number[][]): number {
  const n = values.length;
  let best = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    let ok = true;
    for (const [a, b] of edges) {
      if ((mask >> a) & 1 && (mask >> b) & 1) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    let sum = 0;
    for (let i = 0; i < n; i++) if ((mask >> i) & 1) sum += values[i];
    if (sum > best) best = sum;
  }
  return best;
}
check("misol daraxti: 21", () => maxIndependentSum([5, 4, 3, 6, 2, 1, 7], [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]) === 21);
check("yulduz: markaz katta, barglar yig'indisi ko'p -> 18", () => maxIndependentSum([10, 6, 6, 6], [[0, 1], [0, 2], [0, 3]]) === 18);
check("bitta tugun", () => maxIndependentSum([4], []) === 4);
check("ikki tugun: kattasi", () => maxIndependentSum([3, 8], [[0, 1]]) === 8);
check("hamma qiymat 0", () => maxIndependentSum([0, 0, 0], [[0, 1], [1, 2]]) === 0);
check("ildiz 0-tugun emas joylashgan yoylar tartibi (yoylar teskari)", () => maxIndependentSum([1, 10, 1], [[1, 0], [2, 1]]) === 10);
check("tasodifiy kichik daraxtlar brute force bilan mos (80 ta)", () => {
  let seed = 4242;
  const rand = (limit: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed % limit;
  };
  for (let t = 0; t < 80; t++) {
    const n = 1 + rand(13);
    const values: number[] = [];
    const edges: number[][] = [];
    for (let i = 0; i < n; i++) {
      values.push(rand(20));
      if (i > 0) edges.push(rand(2) === 0 ? [rand(i), i] : [i, rand(i)]);
    }
    if (maxIndependentSum(values, edges) !== bruteForce(values, edges)) return false;
  }
  return true;
});
check("100000 tugunli zanjir: stack to'lmaydi, natija to'g'ri", () => {
  const n = 100000;
  const values: number[] = [];
  const edges: number[][] = [];
  for (let i = 0; i < n; i++) {
    values.push(1 + ((i * 7) % 10));
    if (i > 0) edges.push([i - 1, i]);
  }
  // Mustaqil tekshiruv: zanjirda mustaqil to'plam (house robber)
  let prevTake = values[0];
  let prevSkip = 0;
  for (let i = 1; i < n; i++) {
    const nextTake = prevSkip + values[i];
    const nextSkip = Math.max(prevTake, prevSkip);
    prevTake = nextTake;
    prevSkip = nextSkip;
  }
  return maxIndependentSum(values, edges) === Math.max(prevTake, prevSkip);
});
```

Tahlil: ikkita yig'ish massivi (take, skip) bolalardan otaga bir marta uzatiladi. Greedy va brute force mos kelmaydigan holatlarni test topadi: starter yulduzda 10 beradi.

## Qachon qo'llamaslik kerak

- **Graf daraxt bo'lmasa.** Siklli graflarda qism daraxtlar mustaqil emas: bir tugundan ikkita yo'l bilan kelish mumkin. Umumiy grafda maksimal mustaqil to'plam NP-qiyin masala: daraxtdagi kabi O(n) yechim yo'q.
- **Cheklov faqat ota-bola emas, uzoq bog'lanishlarga ham bog'liq bo'lsa.** "Masofasi 2 dan kam bo'lgan tugunlarni birga olmaslik" kabi cheklovda holat kengayadi (qaror o'tgan 2 darajani eslab qolishi kerak), ammo tuzilma saqlanadi. Cheklov juda ko'p tugunni birdaniga bog'lasa, DP holati portlaydi.
- **Natija butun daraxt bo'ylab yig'indi bo'lsa, qaror kerak bo'lmasa.** Tugunlar sonini yoki balandlikni sanash oddiy DFS bilan hal bo'ladi, DP jadvali ortiqcha (40 va 41-darslar).
- **Daraxt juda chuqur va rekursiv yozuv majburiy bo'lsa.** Rekursiv yechim stack to'ldiradi; iterativ yozuv yoki chuqurlik chegarasini oshirish kerak. Iterativga o'tish ancha ishonchli.
- **So'rovlar daraxtni o'zgartirsa.** Qiymatlar yangilanib turilsa, har so'rovda O(n) qayta hisoblash qimmat. Bunda heavy-light decomposition va segment tree (50-dars) kabi tuzilmalar ishlatiladi.

## Intervyuda

Daraxtda "har bir tugun uchun ikkita holat" yoki "qism daraxtdan javob yig'iladi" iborasi daraxt DP belgisi. Odatda binary tree beriladi, lekin umumiy daraxt ham uchraydi.

Masalalar (shartlarni ko'chirmay): "House Robber III" (binary tree'da mustaqil to'plam), "Binary Tree Maximum Path Sum", "Diameter of Binary Tree", "Binary Tree Cameras", "Sum of Distances in Tree" (rerooting), "Longest Univalue Path", "Count Nodes with Highest Score".

Ko'p qilinadigan xatolar:

1. Ota-bola cheklovi uchun faqat bitta qiymat saqlash: ota qarori bolaga ta'sir qilishini unutish.
2. Rekursiv yechimni 10^5 chuqurlikdagi zanjirda sinab ko'rmaslik.
3. Diametrni hisoblashda faqat bitta eng uzun shoxni olish: yo'l ikki shoxdan o'tadi.
4. Rerooting'da `ans[c]` formulasidagi `size[c]` va `n - size[c]` ni almashtirib yuborish.
5. Qiymatlari manfiy bo'lishi mumkin bo'lganda `skip = 0` ni asos deb olish (bo'sh to'plam doim ruxsat etilgan, lekin bu aniq so'ralishi kerak).

Intervyuda avval holat ma'nosini ayting ("take - ildiz olingan bo'lsa qism daraxt javobi"), so'ng o'tish, tartib (bolalar ota oldidan) va murakkablik (O(n)).

## Xulosa

- Daraxt DP'da holat odatda (tugun, shu tugun haqidagi qaror): chunki bolalarning qism daraxtlari mustaqil, ota bilan bog'liqlik faqat shu qaror orqali.
- Ota javobi bolalar javoblaridan yig'iladi: post-order tartibi. Take/skip uchun `take[v] = values[v] + sum skip[c]`, `skip[v] = sum max(take[c], skip[c])`.
- Vaqt O(n): bolalar sikllarining yig'indisi n - 1. Greedy bu masalada xato beradi (yulduz: 10 va 18).
- Chuqur daraxtda rekursiya stack'ni to'ldiradi: preorder ro'yxatini teskari yurish post-order o'rnini bosadi: har bola otasidan oldin ishlanadi.
- Diametr va qism daraxt o'lchamlari kabi qiymatlar ham shu naqsh bilan hisoblanadi; barcha ildizlar uchun javob rerooting bilan ikki o'tishda O(n).
- Daraxt knapsack'ida birlashtirish o'lchamlar ko'paytmasi, jami O(n^2); j ni qism daraxt o'lchami bilan cheklash shart.
