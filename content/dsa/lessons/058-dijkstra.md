---
n: 58
slug: dijkstra
title: "Dijkstra"
summary: "Vaznli grafda (qirralar manfiy emas) bitta manbadan eng qisqa yo'llar: relaxation, eng yaqin hal qilinmagan tugunni tanlash, binary heap bilan O((V + E) log V), eskirgan yozuvlarni o'tkazib yuborish, yo'lni tiklash, to'g'rilik isboti, manfiy vaznda nega buziladi, massiv va heap variantlari."
duration: 60
sources:
  - id: dijkstra
    note: "Dijkstra 1959: grafda ikki masala (eng qisqa daraxt va ikki tugun orasidagi eng qisqa yo'l); shu maqola eng qisqa yo'l algoritmini beradi"
  - id: clrs
    note: "Single-Source Shortest Paths bobi: relaxation, Dijkstra algoritmi, to'g'rilik isboti (birinchi noto'g'ri tugun bo'yicha ziddiyat), Fibonacci heap bilan baho"
  - id: sedgewick
    note: "4.4 bo'limi (Shortest Paths): qirrani relax qilish (edge relaxation), DijkstraSP, priority queue bilan implementatsiya"
quiz:
  - q: "Dijkstra heap'ida (d, u) yozuvi chiqdi va d > dist[u]. Nima qilinadi va nega bu xavfsiz?"
    options:
      - "Xato beriladi: heap'da bunday katta yozuv umuman bo'lmasligi kerak edi"
      - "dist[u] = d qilinadi: keyin chiqqan yozuv yangiroq hisoblanadi"
      - "O'tkazib yuboriladi: yozuv eskirgan, yaxshiroq masofa bor"
      - "Qo'shnilar d bilan relax qilinadi va dist[u] shu d ga yangilanadi"
    answer: 2
    explain: "Dijkstra'ning lazy variantida masofa kamayganda yangi yozuv qo'shiladi, eskisi heap'dan o'chirilmaydi. Eski yozuv chiqqanda uning d qiymati dist[u] dan katta: u eskirgan. O'tkazish to'g'ri, chunki kichikroq masofadagi yozuv undan oldin chiqqan va u ning qo'shnilarini relax qilgan. 'Hamma qo'shnini relax qilish' ham natijani buzmaydi, lekin ishni ko'paytiradi: eskirganlarni o'tkazib yuborish murakkablikni O((V + E) log V) da ushlaydi."
  - q: "Dijkstra manfiy vaznli qirra bo'lgan grafda nega noto'g'ri natija berishi mumkin?"
    options:
      - "Chiqqan tugun masofasi qat'iy olinadi, keyin qisqaroq yo'l chiqishi mumkin"
      - "Heap manfiy qiymatlarni to'g'ri tartiblay olmaydi va minimumni adashtiradi"
      - "Manfiy qirra har doim sikl yaratadi, shu sabab algoritm cheksiz ishlab qoladi"
      - "Dijkstra manfiy bo'lmagan butun vaznlargagina mo'ljallangan, kasrda xato beradi"
    answer: 0
    explain: "Isbot manfiy emasligiga tayanadi: qolgan hamma yo'llar hozirgi eng kichik masofadan boshlanib faqat qo'shiladi. Manfiy qirra bilan s -> a = 1, s -> b = 3, b -> a = -5 grafda a 1 bilan chiqib ketadi, haqiqiy masofa esa -2. Heap manfiy sonni saqlay oladi, cheksiz sikl ham bo'lmaydi (har tugun bir marta qayta ishlanadi), butunlik muhim emas. Manfiy vaznlar uchun Bellman-Ford (59-dars)."
  - q: "Qirralar soni V * (V - 1) / 2 ga yaqin zich graf, V = 2000. Qaysi implementatsiya mantiqiy?"
    options:
      - "Binary heap, O((V + E) log V): heap har doim yutadi"
      - "Fibonacci heap: amalda hamisha eng tez ishlaydi"
      - "BFS: zich grafda vaznlarni hisoblash shart emas"
      - "Heap'siz: massivni skan qilib minimum topish, O(V^2)"
    answer: 3
    explain: "Zich grafda E ~ V^2, heap bilan O(V^2 log V), massiv bilan O(V^2). Massiv sodda va konstantasi kichik. Heap siyrak graflarda yutadi (E ~ V). Fibonacci heap nazariy jihatdan O(E + V log V) beradi, lekin amalda murakkab va katta konstantali. BFS vaznlarni hisobga olmaydi."
  - q: "Hamma qirralarning vazni 1. Qaysi algoritm to'g'ri va eng tez?"
    options:
      - "Dijkstra: BFS vazn 1 bo'lsa ham masofani xato beradi"
      - "BFS: O(V + E), heap va log V ko'paytuvchisi kerakmas"
      - "DFS: O(V + E), tugunga birinchi yetgan yo'li eng qisqa"
      - "Bellman-Ford: vaznlar teng bo'lsa bir aylanish yetadi"
    answer: 1
    explain: "Vazn bir xil bo'lsa eng qisqa yo'l = eng kam qirra, BFS buni O(V + E) da topadi. Dijkstra ham to'g'ri bo'lardi (har bir BFS qatlami heap'dan ketma-ket chiqadi), lekin sekinroq: O((V + E) log V). Vazn 0 yoki 1 bo'lsa 0-1 BFS (61-dars)."
  - q: "n = 3, qirralar 0->1 (5), 0->2 (2), 2->1 (1), manba 0. dist[1] ning yakuniy qiymati va tugunlar heap'dan chiqish tartibi?"
    options:
      - "dist[1] = 5, tartib 0, 2, 1: to'g'ridan-to'g'ri qirra bor"
      - "dist[1] = 1, tartib 0, 2, 1"
      - "dist[1] = 3, tartib 0, 2, 1: 0->2->1 yo'li 2 + 1 = 3 < 5"
      - "dist[1] = 3, tartib 0, 1, 2"
    answer: 2
    explain: "0 chiqadi: heap'ga (5, 1) va (2, 2) tushadi. Eng kichigi (2, 2): 2 chiqadi va 1 ni 2 + 1 = 3 ga yaxshilaydi, (3, 1) tushadi. Keyin (3, 1) chiqadi, eski (5, 1) oxirida eskirgan sifatida o'tkaziladi. Tartib 0, 2, 1 va dist[1] = 3."
  - q: "Grafda vazni 0 bo'lgan qirralar bor (hammasi manfiy emas). Dijkstra...?"
    options:
      - "Ishlaydi: vaznlar manfiy bo'lmasa bas, nol mumkin"
      - "Ishlamaydi: nol vaznli sikl cheksiz aylantiradi"
      - "Ishlamaydi: isbot vaznlar qat'iy musbat deb oladi"
      - "Nol vaznli qirralar tashlab yuborilsagina ishlaydi"
    answer: 0
    explain: "Isbotda ishlatiladigan xossa: qirra qo'shilganda masofa kamaymaydi (w >= 0). Nol vazn shu shartga mos. Har tugun bir marta qayta ishlanadi, shuning uchun nol vaznli sikl ham cheksiz aylanishga olib kelmaydi: relax faqat qat'iy yaxshilanishda (nd < dist) bajariladi."
task:
  title: "Vaznli graf: eng qisqa masofalar"
  prompt: |
    Yo'nalishli vaznli graf n ta tugundan (0 dan n - 1 gacha) va qirralar ro'yxatidan iborat: `[u, v, w]` - u dan v ga vazni w (butun, w >= 0) qirra. Manba tugun `source` berilgan.

    `shortestDistances(n, edges, source)` uzunligi n bo'lgan massiv qaytarsin: `result[v]` - source dan v gacha eng kichik umumiy vazn. source dan yetib bo'lmaydigan tugun uchun `-1`. `result[source] = 0`.

    Cheklovlar: 1 <= n <= 100 000, qirralar soni 300 000 gacha, 0 <= w <= 1000. Bir juft tugun orasida takror qirralar bo'lishi mumkin. Kirishni o'zgartirmang. Eslatma: tugunlar soni katta, shuning uchun har qadamda massivni skan qiladigan O(n^2) yechim vaqtga sig'maydi.

    Misollar:
    - n = 4, edges = [[0,1,10],[1,2,10],[2,3,10],[0,3,100]], source = 0 -> `[0,10,20,30]`
    - n = 3, edges = [[0,1,5]], source = 0 -> `[0,5,-1]`
    - n = 2, edges = [[0,1,9],[0,1,2]], source = 0 -> `[0,2]`
  lang: ts
  starter: |
    function shortestDistances(n: number, edges: [number, number, number][], source: number): number[] {
      const adj: number[][] = Array.from({ length: n }, () => []);
      for (const [u, v] of edges) adj[u].push(v);
      const dist: number[] = new Array(n).fill(-1);
      dist[source] = 0;
      const queue: number[] = [source];
      // Hozir vaznlar hisobga olinmaydi: qirralar soni qaytariladi
      for (let head = 0; head < queue.length; head++) {
        const u = queue[head];
        for (const v of adj[u]) {
          if (dist[v] === -1) {
            dist[v] = dist[u] + 1;
            queue.push(v);
          }
        }
      }
      return dist;
    }

    console.log(JSON.stringify(shortestDistances(4, [[0, 1, 10], [1, 2, 10], [2, 3, 10], [0, 3, 100]], 0)));
  solution: |
    class MinHeap {
      private a: [number, number][] = [];

      get size(): number {
        return this.a.length;
      }

      push(item: [number, number]): void {
        const a = this.a;
        a.push(item);
        let i = a.length - 1;
        while (i > 0) {
          const p = (i - 1) >> 1;
          if (a[p][0] <= a[i][0]) break;
          [a[p], a[i]] = [a[i], a[p]];
          i = p;
        }
      }

      pop(): [number, number] {
        const a = this.a;
        const top = a[0];
        const last = a.pop()!;
        if (a.length > 0) {
          a[0] = last;
          let i = 0;
          for (;;) {
            const l = 2 * i + 1;
            const r = l + 1;
            let m = i;
            if (l < a.length && a[l][0] < a[m][0]) m = l;
            if (r < a.length && a[r][0] < a[m][0]) m = r;
            if (m === i) break;
            [a[m], a[i]] = [a[i], a[m]];
            i = m;
          }
        }
        return top;
      }
    }

    function shortestDistances(n: number, edges: [number, number, number][], source: number): number[] {
      const adj: [number, number][][] = Array.from({ length: n }, () => []);
      for (const [u, v, w] of edges) adj[u].push([v, w]);
      const dist: number[] = new Array(n).fill(Infinity);
      dist[source] = 0;
      const heap = new MinHeap();
      heap.push([0, source]);
      while (heap.size > 0) {
        const [d, u] = heap.pop();
        if (d > dist[u]) continue; // eskirgan yozuv
        for (const [v, w] of adj[u]) {
          const nd = d + w;
          if (nd < dist[v]) {
            dist[v] = nd;
            heap.push([nd, v]);
          }
        }
      }
      return dist.map((d) => (d === Infinity ? -1 : d));
    }

    console.log(JSON.stringify(shortestDistances(4, [[0, 1, 10], [1, 2, 10], [2, 3, 10], [0, 3, 100]], 0)));
  solutionNotes: |
    - G'oya: Dijkstra. Min-heap'da (masofa, tugun) juftliklari; eng kichik masofali tugunni olamiz, eskirgan yozuvni (d > dist[u]) o'tkazamiz, qo'shnilarni relax qilamiz.
    - Heap'ni o'zimiz yozamiz (47-dars): massivda binary heap, push va pop O(log n).
    - Murakkablik: vaqt O((V + E) log V) (heap'dagi yozuvlar soni E + 1 dan oshmaydi, log E <= 2 log V), xotira O(V + E).
    - Takror qirralar muammo emas: relax faqat qat'iy yaxshilanishda ishlaydi.
    - Nol vazn ruxsat: isbot w >= 0 ga tayanadi.
    - Starter xatosi: vaznlarni e'tiborsiz qoldirib BFS qiladi, ya'ni eng kam qirra sonini beradi, eng kichik vaznni emas.
  checklist:
    - "Vaznli yo'l qirralar soni kam yo'ldan qisqa bo'lgan holatni to'g'ri hal qiladi"
    - "Yetib bo'lmaydigan tugunlar uchun -1, manba uchun 0"
    - "Takror qirralardan eng arzoni olinadi, nol vaznli qirralar ishlaydi"
    - "Qirralar yo'nalishli: teskari yo'nalishda yurilmaydi"
    - "n = 100 000, 300 000 qirrada tez ishlaydi"
---

## Muammo

Navigatsiya ilovasi A nuqtadan B nuqtaga eng tez yo'lni topishi kerak. Yo'llar vaqt (daqiqa) bilan baholanadi. BFS (53-dars) bu yerda yetmaydi: u eng kam qirra soni yo'lini topadi, ya'ni eng kam yo'l bo'lagi bilan borishni. Quyidagi mini-tarmoqda to'g'ridan-to'g'ri yo'l 100 daqiqa, aylanma yo'l esa uch bo'lakdan iborat, lekin jami 30 daqiqa:

```ts run
// 0-1: 10, 1-2: 10, 2-3: 10, 0-3: 100 (yo'nalishsiz)
const edges: [number, number, number][] = [[0, 1, 10], [1, 2, 10], [2, 3, 10], [0, 3, 100]];
const adj: [number, number][][] = Array.from({ length: 4 }, () => []);
for (const [u, v, w] of edges) {
  adj[u].push([v, w]);
  adj[v].push([u, w]);
}

// BFS: eng kam qirra
const hops = [0, -1, -1, -1];
const parent = [-1, -1, -1, -1];
const queue = [0];
for (let head = 0; head < queue.length; head++) {
  const u = queue[head];
  for (const [v] of adj[u]) {
    if (hops[v] === -1) {
      hops[v] = hops[u] + 1;
      parent[v] = u;
      queue.push(v);
    }
  }
}
const path: number[] = [];
for (let v = 3; v !== -1; v = parent[v]) path.push(v);
path.reverse();
let cost = 0;
for (let i = 0; i + 1 < path.length; i++) {
  cost += adj[path[i]].find(([v]) => v === path[i + 1])![1];
}
console.log("BFS yo'li:", path.join(" -> "), "qirralar:", hops[3], "vaqt:", cost);
console.log("haqiqiy eng tez yo'l: 0 -> 1 -> 2 -> 3, vaqt: 30");
```

```text
BFS yo'li: 0 -> 3 qirralar: 1 vaqt: 100
haqiqiy eng tez yo'l: 0 -> 1 -> 2 -> 3, vaqt: 30
```

BFS 1 qirrali yo'lni topdi, uning narxi 100. Hamma yo'llarni sanab eng arzonini tanlash esa kuchli eksponensial (53-darsdagi qatlamli grafda 2^k yo'l). Bizga har tugunga faqat bir marta yetib, eng arzon masofani topadigan algoritm kerak. Bu **Dijkstra algoritmi** (1959; sources). Shart: hamma qirra vazni **manfiy emas**.

## Asosiy g'oya

### Relaxation va greedy tanlov

Har tugun uchun joriy eng yaxshi ma'lum masofani `dist[v]` saqlaymiz: boshida `dist[s] = 0`, qolganlari cheksiz. Qirra (u, v, w) ni **relax qilish** - agar `dist[u] + w < dist[v]` bo'lsa, `dist[v] = dist[u] + w` qilish: u orqali v ga yaxshiroq yo'l topildi.

Kuzatish (greedy): hozir hali "hal qilinmagan" tugunlar orasida `dist` si eng kichigi bo'lgan tugun u ni olaylik. Uning `dist[u]` qiymati qat'iy (yakuniy). Chunki unga boshqa yo'l hal qilinmagan biror tugun orqali o'tadi, u tugunning `dist` si hozirgi `dist[u]` dan kam emas va qolgan qirralar manfiy emas, shuning uchun bu yo'l ham `dist[u]` dan qisqa bo'la olmaydi.

Algoritm:

```text
dist[hamma] = cheksiz; dist[s] = 0
hal qilinmaganlar to'plami = hamma tugun
to'plam bo'sh bo'lmaguncha:
    u = dist si eng kichik hal qilinmagan tugun
    u ni hal qilingan deb belgilaymiz
    u dan chiqadigan har bir (v, w) uchun relax: dist[v] = min(dist[v], dist[u] + w)
```

"Eng kichik dist li tugun" ni tez topish uchun **min-heap** (priority queue, 47-dars) ishlatiladi. Heap'da (masofa, tugun) juftliklari turadi. Muhim amaliy nuqta: relax masofani kamaytirganda tugunning heap'dagi eski yozuvini o'zgartirish qiyin, shuning uchun **yangi yozuv qo'shamiz**, eskisini qoldiramiz. Heap'dan chiqqan yozuvning masofasi `dist[u]` dan katta bo'lsa, u **eskirgan (stale)** va o'tkazib yuboriladi.

### Qo'lda bajarish

Yo'nalishsiz graf, 5 tugun: 0-1 (4), 0-2 (1), 2-1 (2), 1-3 (1), 2-3 (5), 3-4 (3). Manba 0.

| Qadam | Heap'dan chiqdi | Natija | dist (0..4) |
|---|---|---|---|
| 0 | - | boshlanish | 0 inf inf inf inf |
| 1 | (0, 0) | 1: 4, 2: 1 relax qilindi | 0 4 1 inf inf |
| 2 | (1, 2) | 1: 1 + 2 = 3 yaxshilandi, 3: 6 | 0 3 1 6 inf |
| 3 | (3, 1) | 3: 3 + 1 = 4 yaxshilandi | 0 3 1 4 inf |
| 4 | (4, 1) | eskirgan (4 > 3), o'tkazildi | 0 3 1 4 inf |
| 5 | (4, 3) | 4: 4 + 3 = 7 | 0 3 1 4 7 |
| 6 | (6, 3) | eskirgan (6 > 4) | 0 3 1 4 7 |
| 7 | (7, 4) | qo'shnilar yaxshilanmaydi | 0 3 1 4 7 |

0-1 to'g'ridan-to'g'ri qirrasi 4 edi, lekin 0 -> 2 -> 1 yo'li 1 + 2 = 3: Dijkstra shuni topdi. Quyida shu kod, o'zimiz yozgan binary heap bilan:

```ts run
// Min-heap: (masofa, tugun) juftliklari, masofa bo'yicha (47-dars)
class MinHeap {
  private a: [number, number][] = [];

  get size(): number {
    return this.a.length;
  }

  push(item: [number, number]): void {
    const a = this.a;
    a.push(item);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p][0] <= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }

  pop(): [number, number] {
    const a = this.a;
    const top = a[0];
    const last = a.pop()!;
    if (a.length > 0) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
}

function dijkstra(adj: [number, number][][], s: number, log: boolean): { dist: number[]; parent: number[] } {
  const dist: number[] = new Array(adj.length).fill(Infinity);
  const parent: number[] = new Array(adj.length).fill(-1);
  dist[s] = 0;
  const heap = new MinHeap();
  heap.push([0, s]);
  while (heap.size > 0) {
    const [d, u] = heap.pop();
    if (d > dist[u]) {
      if (log) console.log(`(${d}, ${u}) eskirgan`);
      continue;
    }
    if (log) console.log(`(${d}, ${u}) qayta ishlanadi`);
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        parent[v] = u;
        heap.push([dist[v], v]);
      }
    }
  }
  return { dist, parent };
}

const edges: [number, number, number][] = [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5], [3, 4, 3]];
const adj: [number, number][][] = Array.from({ length: 5 }, () => []);
for (const [u, v, w] of edges) {
  adj[u].push([v, w]);
  adj[v].push([u, w]);
}

const { dist, parent } = dijkstra(adj, 0, true);
console.log("dist:", dist.join(" "));
const path: number[] = [];
for (let v = 4; v !== -1; v = parent[v]) path.push(v);
console.log("0 dan 4 gacha:", path.reverse().join(" -> "));
```

```text
(0, 0) qayta ishlanadi
(1, 2) qayta ishlanadi
(3, 1) qayta ishlanadi
(4, 1) eskirgan
(4, 3) qayta ishlanadi
(6, 3) eskirgan
(7, 4) qayta ishlanadi
dist: 0 3 1 4 7
0 dan 4 gacha: 0 -> 2 -> 1 -> 3 -> 4
```

`parent` massivi BFS dagi kabi yo'lni tiklaydi: oxirgi marta yaxshilagan tugun saqlanadi.

## Chuqurroq: to'g'rilik, murakkablik, chegaralar

### To'g'rilik isboti

Belgilar: delta(v) - s dan v gacha haqiqiy eng qisqa masofa, S - hal qilingan tugunlar to'plami. Isbotlaymiz: tugun u heap'dan (yangi, eskirmagan holda) chiqayotganda `dist[u] = delta(u)`.

Dastlab `dist[v] >= delta(v)` har doim (dist har doim haqiqiy yo'lning uzunligi). Teskaridan: u shunday birinchi tugun bo'lsin, chiqayotganda `dist[u] > delta(u)`. s dan u gacha eng qisqa yo'lni olaylik. s hal qilingan (S da), u esa S da emas, shuning uchun yo'lda S dan tashqaridagi birinchi tugun y bor, undan oldingi x S da. x hal qilingan va u birinchi xato tugun emas, shuning uchun `dist[x] = delta(x)`. x qayta ishlanganida (x, y) relax qilingan, demak `dist[y] <= delta(x) + w(x, y) = delta(y)`, ya'ni `dist[y] = delta(y)`. Yo'lda y u dan oldin, qirralar manfiy emas, shuning uchun `delta(y) <= delta(u)`. Heap u ni y dan oldin tanladi: `dist[u] <= dist[y]`. Hammasini birlashtirsak: `dist[u] <= dist[y] = delta(y) <= delta(u) <= dist[u]`. Demak `dist[u] = delta(u)`: zid. Isbotda **manfiy emaslik** faqat `delta(y) <= delta(u)` qadamida ishlatiladi.

### Manfiy vaznda nega buziladi

Aynan shu qadam manfiy qirrada buziladi. Misol: s -> a = 1, s -> b = 3, b -> a = -5, a -> c = 1. Haqiqiy eng qisqa yo'l c gacha s -> b -> a -> c = 3 - 5 + 1 = -1. Dijkstra a ni 1 bilan "yakuniy" deb hal qiladi. b dan keyin a ning `dist` qiymati -2 ga yangilanadi, lekin a allaqachon hal qilingan va uning qo'shnilari qayta ko'rilmaydi, shuning uchun c = 2 qoladi:

```ts run
function dijkstraOnce(n: number, edges: [number, number, number][], s: number): number[] {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) adj[u].push([v, w]);
  const dist: number[] = new Array(n).fill(Infinity);
  const done: boolean[] = new Array(n).fill(false);
  dist[s] = 0;
  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let v = 0; v < n; v++) if (!done[v] && (u === -1 || dist[v] < dist[u])) u = v;
    if (u === -1 || dist[u] === Infinity) break;
    done[u] = true; // hal qilingan: boshqa qayta ishlanmaydi
    for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
  }
  return dist;
}

// Bellman-Ford g'oyasi: hamma qirralarni n marta relax qilish (59-dars)
function relaxAll(n: number, edges: [number, number, number][], s: number): number[] {
  const dist: number[] = new Array(n).fill(Infinity);
  dist[s] = 0;
  for (let round = 0; round < n; round++) {
    for (const [u, v, w] of edges) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
  }
  return dist;
}

// 0 = s, 1 = a, 2 = b, 3 = c
const edges: [number, number, number][] = [[0, 1, 1], [0, 2, 3], [2, 1, -5], [1, 3, 1]];
console.log("Dijkstra:", dijkstraOnce(4, edges, 0).join(" "));
console.log("haqiqiy:  ", relaxAll(4, edges, 0).join(" "));
```

```text
Dijkstra: 0 -2 3 2
haqiqiy:   0 -2 3 -1
```

Dijkstra c ni 2 deb topdi, haqiqiy qiymat -1. (Ba'zi implementatsiyalar manfiy qirrada tugunni qayta heap'ga solib "tuzatib" yuboradi. Bu ba'zi misollarda to'g'ri javob beradi, lekin ish soni eksponensial bo'lib ketishi mumkin va kafolat yo'q.) Manfiy qirralar uchun Bellman-Ford (59-dars). Vazn 0 bo'lsa muammo yo'q: isbotda faqat `w >= 0` kerak.

### Murakkablik

Lazy variantda har relax heap'ga ko'pi bilan bitta yozuv qo'shadi, relax ko'pi bilan E marta bajariladi (har qirra u qayta ishlanganda bir marta; har tugun faqat bir marta qayta ishlanadi, eskirgan yozuvlar o'tkazib yuboriladi). Heap'dagi yozuvlar soni <= E + 1. Har push va pop O(log E) = O(log V), chunki E <= V^2 va log V^2 = 2 log V. Jami **O((V + E) log V)**, xotira O(V + E).

Variantlar:

- **Massiv skan (heap'siz).** Har qadamda hal qilinmagan tugunlar orasidan minimumni chiziqli qidirish: O(V^2 + E). Zich grafda (E ~ V^2) heap'dan yaxshi: log ko'paytuvchisi yo'q va konstanta kichik. Mashq bunday yechimni vaqt bo'yicha yiqitadi (V = 100 000).
- **Decrease-key heap.** Heap'dagi yozuv masofasini yangilash (indeksli heap): yozuvlar V dan oshmaydi, lekin kod murakkabroq.
- **Fibonacci heap.** CLRS'da O(E + V log V) baho keltiriladi. Amalda konstantasi katta, kamdan-kam ishlatiladi.

### Nozik joylar

- **Early exit.** Faqat bitta nishon t kerak bo'lsa, t heap'dan chiqqan zahoti to'xtash mumkin: dist[t] allaqachon yakuniy.
- **Cheksizlik va sonlar.** `Infinity` bilan boshlanadi. JavaScript sonlari 2^53 - 1 gacha butunlarni aniq saqlaydi (MDN), shuning uchun butun vaznlarda yig'indi aniq. Kasr vaznlarda yig'indi xatosi tengliklarda ehtiyotkorlik talab qiladi.
- **Yo'nalish.** Yo'nalishsiz graf ikki yo'nalishli qirralar sifatida yoziladi (52-dars).
- **Eng qisqa yo'l daraxti.** `parent` massivi s ildizli daraxt tuzadi: har tugun uchun eng qisqa yo'l.
- **Qo'shimcha holat.** Tugun - (joy, qo'shimcha holat) bo'lishi mumkin (masalan, qolgan yoqilg'i): Dijkstra holatlar grafida ishlaydi (55-dars g'oyasi).
- **Bog'liq algoritmlar.** Prim (62-dars) deyarli shu kod, faqat masofa o'rniga qirra vazni. A* (61-dars) heap kalitiga nishongacha baholangan masofa (heuristic) qo'shadi. 0-1 BFS vazn 0 va 1 bo'lganda heap'siz.

## Misol: o'zingizning Dijkstra

Mashqda Dijkstra'ni siz yozasiz. Yuqoridagi kod mos asos: `MinHeap` klassini solution ham ishlatadi. Starter vaznlarni e'tiborsiz qoldirib BFS qiladi.

### Mashq: eng qisqa masofalar

`shortestDistances` ni vaznli graf uchun yozing. Heap'ni o'zingiz yozing yoki yuqoridagi `MinHeap` ni ko'chiring (kod brauzerda bitta blok bo'lishi kerak, import yo'q). Yetib bo'lmaydigan tugunlar uchun `-1`.

```ts run
function shortestDistances(n: number, edges: [number, number, number][], source: number): number[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) adj[u].push(v);
  const dist: number[] = new Array(n).fill(-1);
  dist[source] = 0;
  const queue: number[] = [source];
  // Hozir vaznlar hisobga olinmaydi: qirralar soni qaytariladi
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    for (const v of adj[u]) {
      if (dist[v] === -1) {
        dist[v] = dist[u] + 1;
        queue.push(v);
      }
    }
  }
  return dist;
}

console.log(JSON.stringify(shortestDistances(4, [[0, 1, 10], [1, 2, 10], [2, 3, 10], [0, 3, 100]], 0)));
```

```ts test
const js = (a: number[]) => JSON.stringify(a);
check("vaznli yo'l qisqa qirra sonidan arzon", () => js(shortestDistances(4, [[0, 1, 10], [1, 2, 10], [2, 3, 10], [0, 3, 100]], 0)) === js([0, 10, 20, 30]));
check("yetib bo'lmaydigan tugun -1", () => js(shortestDistances(3, [[0, 1, 5]], 0)) === js([0, 5, -1]));
check("takror qirralar: arzoni olinadi", () => js(shortestDistances(2, [[0, 1, 9], [0, 1, 2]], 0)) === js([0, 2]));
check("nol vaznli qirralar", () => js(shortestDistances(3, [[0, 1, 0], [1, 2, 0]], 0)) === js([0, 0, 0]));
check("manba 0 emas, qirralar yo'nalishli", () => js(shortestDistances(3, [[1, 2, 4], [2, 0, 1]], 1)) === js([5, 0, 4]));
check("teskari yo'nalishda yurilmaydi", () => js(shortestDistances(2, [[0, 1, 3]], 1)) === js([-1, 0]));
check("bitta tugun", () => js(shortestDistances(1, [], 0)) === js([0]));
check("aylanma yo'l to'g'ridan arzonroq (uchburchak)", () => js(shortestDistances(3, [[0, 1, 2], [1, 2, 2], [0, 2, 7]], 0)) === js([0, 2, 4]));
check("n = 100000, 300000 qirra: sertifikat bilan tekshiruv va tezlik", () => {
  const n = 100000;
  const edges: [number, number, number][] = [];
  let seed = 99;
  const rnd = (): number => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed;
  };
  for (let i = 0; i + 1 < n; i++) edges.push([i, i + 1, 1 + (rnd() % 100)]);
  for (let i = 0; i < 200000; i++) edges.push([rnd() % n, rnd() % n, 1 + (rnd() % 100)]);
  const start = Date.now();
  const d = shortestDistances(n, edges, 0);
  const elapsed = Date.now() - start;
  if (elapsed > 1500 || d[0] !== 0) return false;
  // sertifikat: uchburchak tengsizligi va har tugun uchun aniq (tight) kiruvchi qirra
  const tight: boolean[] = new Array(n).fill(false);
  tight[0] = true;
  for (const [u, v, w] of edges) {
    if (d[u] === -1) continue;
    if (d[v] === -1 || d[v] > d[u] + w) return false;
    if (d[v] === d[u] + w) tight[v] = true;
  }
  for (let v = 0; v < n; v++) if (d[v] !== -1 && !tight[v]) return false;
  return d.every((x) => x !== -1);
});
```

Tuzatish: `adj` da `[v, w]` juftliklari; `dist` boshida `Infinity`; min-heap'ga `[0, source]`; `pop` qilib `d > dist[u]` bo'lsa o'tkazing; har qo'shni uchun `d + w < dist[v]` bo'lsa yangilab heap'ga qo'shing; oxirida `Infinity` ni `-1` ga almashtiring. Oxirgi test natijani tekshirish uchun sertifikatdan foydalanadi: har qirrada `dist[v] <= dist[u] + w` va har tugunga aniq (teng) kiruvchi qirra mavjud.

## Qachon qo'llamaslik kerak

- **Manfiy vazn.** Dijkstra noto'g'ri. Bellman-Ford (59-dars), manfiy sikl bo'lsa eng qisqa yo'l aniqlanmagan.
- **Vazn bir xil.** BFS (53-dars) tezroq va sodda: log ko'paytuvchisi yo'q. Vazn 0 yoki 1 bo'lsa 0-1 BFS (61-dars).
- **Barcha juftliklar uchun masofa.** Har tugundan Dijkstra V marta ishlatish mumkin, lekin zich va kichik grafda Floyd-Warshall (60-dars) soddaroq.
- **Faqat bog'langanlik savoli.** Masofa kerak bo'lmasa DFS/BFS yoki Union-Find yetarli (57-dars).
- **Nishon bor va yo'nalish ma'lum.** Xarita kabi muhitda A* (61-dars) Dijkstra'dan ko'p tugunni o'tkazib yuboradi.
- **Juda katta graf.** Millionlab tugun va dinamik traffik (vaznlar tez-tez o'zgaradi): amaliy navigatsiya tizimlari oldindan hisoblangan tuzilmalar ishlatadi, bu kurs doirasidan tashqarida.

## Intervyuda

Belgilar: "eng qisqa yo'l", "eng arzon marshrut", "eng tez yetib borish", "vazn manfiy emas". Birinchi savol: qirra vaznlari bormi va manfiy bo'lishi mumkinmi? Vaznsiz bo'lsa BFS, manfiy bo'lsa Bellman-Ford, aks holda Dijkstra.

JavaScript'da standart priority queue yo'q: intervyuda "o'z min-heap'imni yozaman" deb ayting yoki intervyuer ruxsat bersa tayyor kutubxona so'rang. 25-30 qatorli heap sinab olingan bo'lishi kerak: sift-up va sift-down.

Ko'p qilinadigan xatolar:

- Eskirgan yozuvni tekshirmaslik (`d > dist[u]`): ish ko'payadi, ba'zan sezilarli.
- Manfiy qirrali grafda Dijkstra ishlatish.
- Yo'nalishsiz grafda qirrani faqat bir yo'nalishda yozish.
- Boshlang'ich masofani 0 emas, noto'g'ri qiymatga qo'yish yoki `Infinity` bilan taqqoslashni unutish.
- Heap'ni qirralar bo'yicha tartiblash o'rniga tugunlar raqami bo'yicha tartiblash.

Mashhur masalalar: "Network Delay Time" (hamma tugunga signal yetish vaqti: dist ning maksimumi), "Path With Minimum Effort" (grid va minimax variant, 55-dars), "Cheapest Flights Within K Stops" (holat kengaytirish), "Path with Maximum Probability" (ko'paytma, logarifm bilan yig'indiga aylanadi).

## Xulosa

- Dijkstra manfiy bo'lmagan vaznli grafda bitta manbadan hamma tugunlarga eng qisqa masofani topadi: har safar hal qilinmagan tugunlar orasidan eng kichik `dist` lisini tanlab, uning qirralarini relax qiladi.
- Heap bilan lazy variant: relax'da yangi yozuv qo'shiladi, chiqqan eskirgan yozuv (`d > dist[u]`) o'tkaziladi. Vaqt O((V + E) log V), xotira O(V + E). Zich grafda massiv skan O(V^2) yaxshiroq.
- To'g'rilik: eng kichik `dist` li tugunning masofasi yakuniy, chunki qolgan yo'llar hal qilinmagan tugun orqali o'tadi va manfiy bo'lmagan qirralar uni kamaytirolmaydi. Isbot ziddiyat bilan.
- Manfiy qirrada bu fikr buziladi: hal qilingan tugun keyin yaxshilanishi mumkin. Manfiy vazn uchun Bellman-Ford (59-dars). Vazn 0 ruxsat.
- Yo'lni `parent` massivi tiklaydi; faqat bitta nishon kerak bo'lsa heap'dan chiqqanda to'xtash mumkin.
- Vazn bir xil bo'lsa BFS, 0 va 1 bo'lsa 0-1 BFS yetarli; Prim va A* Dijkstra'ning qarindoshlari.
