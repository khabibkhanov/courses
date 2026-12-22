---
n: 56
slug: topologik-saralash
title: "Topologik saralash: Kahn va DFS"
summary: "Bog'liqliklar bo'yicha tartib: topologik tartib nima va qachon mavjud (faqat DAG), Kahn algoritmi (kiruvchi daraja va navbat), DFS bilan teskari tugash tartibi, siklni aniqlash, tartib yagonaligi, raundlar soni va DAG da eng uzun yo'l (kritik yo'l)."
duration: 55
sources:
  - id: kahn
    note: "Kahn 1962: katta tarmoqlarni topologik saralash algoritmi; kiruvchi qirrasi yo'q tugunni ketma-ket olib tashlash g'oyasi shu ishga nisbat beriladi"
  - id: clrs
    note: "Topological sort bo'limi (Elementary Graph Algorithms bobida): DFS tugash vaqtlari bo'yicha tartib, DAG xarakteristikasi (siklsiz bo'lsa va faqat shunda topologik tartib bor)"
  - id: sedgewick
    note: "4.2 bo'limi (Directed Graphs): topologik tartib, teskari postorder (DepthFirstOrder), Topological sinfi va sikl bilan bog'liqligi"
quiz:
  - q: "Yo'nalishli graf: a->b, b->c, c->a. Kahn algoritmi qanday natija beradi?"
    options:
      - "Uchala tugunni ham chiqaradi: tartib a, b, c bo'ladi"
      - "Navbat boshidanoq bo'sh: chiqqanlar 3 dan kam, sikl bor"
      - "Cheksiz siklga tushadi: daraja 0 bo'lishini kutaveradi"
      - "Faqat a ni chiqaradi, keyin navbat bo'shab to'xtaydi"
    answer: 1
    explain: "Sikldagi har tugunda sikldan kiruvchi qirra bor, shuning uchun kiruvchi daraja 0 ga tushmaydi. Navbat boshida bo'sh, chiqarilganlar soni 0 < 3. Algoritm cheksiz ishlamaydi: navbat tugagan zahoti to'xtaydi. 'Chiqarilgan tugunlar soni V dan kam' - sikl belgisi."
  - q: "DFS yordamida topologik tartib qanday olinadi?"
    options:
      - "Tugunlarni kirish vaqti (disc) o'sishi tartibida chiqarish"
      - "Tugunlarni tugash vaqti (fin) o'sishi tartibida chiqarish"
      - "Tugunlarni kirish vaqti (disc) kamayishi tartibida chiqarish"
      - "Tugash vaqti (fin) kamayishi tartibida chiqarish"
    answer: 3
    explain: "Har u -> v qirra uchun (sikl bo'lmasa) fin[u] > fin[v]: v ga yoki u ning ichidan kirilib u tugashidan oldin tugaydi, yoki u dan oldin tugagan. Shuning uchun tugash vaqtining kamayish tartibi hamma qirralarni 'oldin -> keyin' qiladi. Kirish vaqti bu kafolatni bermaydi: u va v boshqa shoxlarda bo'lsa disc tartibi qirraga mos kelmasligi mumkin."
  - q: "Kahn ishlayotganda har qadamda navbatda ko'pi bilan bitta tugun turdi. Bu haqda nima aytish mumkin?"
    options:
      - "Topologik tartib yagona: har qadamda boshqa tanlov yo'q"
      - "Graf siklli: navbat muddatidan oldin torayib qolgan"
      - "Graf daraxt: har bir tugunda bittadan bola bor xolos"
      - "Tartib bir nechta: navbat FIFO bo'lsa ham almashadi"
    answer: 0
    explain: "Navbatda bir nechta tugun bo'lsa, ularning har biri keyingi bo'lishi mumkin, ya'ni bir nechta to'g'ri tartib bor. Har qadamda faqat bittasi bo'lsa, tanlov yo'q va tartib yagona (graf Hamilton yo'li bo'yicha zanjir). Siklli grafda esa navbat erta bo'shab qoladi, yagonalik haqida gap bo'lmaydi."
  - q: "Kahn algoritmining murakkabligi nega Theta(V + E)?"
    options:
      - "Har tugun chiqqanda hamma tugunlarning kiruvchi darajasi qayta hisoblanadi"
      - "Navbat kiruvchi daraja bo'yicha saralanib turiladi va bu V + E ga tushadi"
      - "Har tugun navbatga bir marta tushadi va har qirra aniq bir marta ko'riladi"
      - "Ish faqat tugunlar bo'yicha bitta sikldan iborat, qirralar tekin o'qiladi"
    answer: 2
    explain: "Daraja hisobi E qadam, har tugun V marta navbatga kiradi-chiqadi, har qirra u chiqarilganda aniq bir marta ko'riladi (v ning darajasi kamayadi). Jami V + E. Navbat saralanmaydi (oddiy FIFO). Faqat V bo'lmaydi: qirralarni ko'rish ham ish."
  - q: "Kurslar ro'yxatida [x, y] 'x kursni o'qish uchun avval y kerak' degan ma'noda. Topologik tartib uchun graf qirralarini qanday yo'naltirish kerak?"
    options:
      - "x -> y: x oldin"
      - "y -> x: y oldin, x keyin"
      - "Yo'nalish ahamiyatsiz, tartib baribir bir xil"
      - "Ikkala yo'nalishga ham qirra qo'shish"
    answer: 1
    explain: "Qirra u -> v 'u v dan oldin kelishi shart' degani. Shartda y kerak bo'lgani uchun y oldin: y -> x. Teskari yo'naltirsak, chiqqan tartib teskari bo'ladi (natijani teskari aylantirib tuzatish mumkin, lekin shuni bilib qilish kerak). Ikki yo'nalishli qirra o'z-o'zidan sikl hosil qiladi."
  - q: "DAG da har bir tugun uchun 'eng erta qaysi raundda bajarish mumkin' (tugun faqat hamma oldingilari tugagan raunddan keyingisida bajariladi) hisoblandi. Raundlar soni nimaga teng?"
    options:
      - "Tugunlar soniga"
      - "Qirralar soniga"
      - "Boshlang'ich (kiruvchi darajasi 0) tugunlar soniga"
      - "Eng uzun yo'ldagi tugunlar soniga"
    answer: 3
    explain: "Eng uzun yo'ldagi har tugun oldingisidan keyin kutishi shart, shuning uchun raundlar soni undan kam bo'lolmaydi. Boshqa tugunlar bir xil raundlarga parallel joylashadi, shuning uchun ko'p ham emas. Tugunlar yoki qirralar soni faqat zanjirda bu qiymatga teng."
task:
  title: "Eng kam raundlar soni"
  prompt: |
    n ta vazifa (0 dan n - 1 gacha) va bog'liqliklar ro'yxati berilgan. `[a, b]` "a vazifa b dan oldin bajarilishi shart" degani. Bir raundda istalgan sondagi vazifa bajarilishi mumkin, lekin vazifa faqat hamma oldingi shartlari oldingi raundlarda bajarilgan bo'lsagina bajariladi.

    `minRounds(n, prereq)` hamma vazifalarni bajarish uchun eng kam raundlar sonini qaytarsin. Bog'liqliklarda sikl bo'lsa (yoki vazifa o'ziga bog'liq bo'lsa) `-1` qaytarsin.

    Cheklovlar: 1 <= n <= 100 000, bog'liqliklar soni 300 000 gacha, takror bog'liqliklar bo'lishi mumkin. Kirishni o'zgartirmang.

    Misollar:
    - n = 4, prereq = [[0,1],[0,2],[1,3],[2,3]] -> `3`
    - n = 3, prereq = [] -> `1`
    - n = 2, prereq = [[0,1],[1,0]] -> `-1`
  lang: ts
  starter: |
    function minRounds(n: number, prereq: [number, number][]): number {
      const adj: number[][] = Array.from({ length: n }, () => []);
      const indeg: number[] = new Array(n).fill(0);
      for (const [a, b] of prereq) {
        adj[a].push(b);
        indeg[b]++;
      }
      const queue: number[] = [];
      for (let v = 0; v < n; v++) if (indeg[v] === 0) queue.push(v);
      let processed = 0;
      for (let head = 0; head < queue.length; head++) {
        const u = queue[head];
        processed++;
        for (const v of adj[u]) {
          if (--indeg[v] === 0) queue.push(v);
        }
      }
      // Hozir har vazifa alohida raund deb hisoblanadi
      return processed === n ? processed : -1;
    }

    console.log(minRounds(4, [[0, 1], [0, 2], [1, 3], [2, 3]]));
  solution: |
    function minRounds(n: number, prereq: [number, number][]): number {
      const adj: number[][] = Array.from({ length: n }, () => []);
      const indeg: number[] = new Array(n).fill(0);
      for (const [a, b] of prereq) {
        adj[a].push(b);
        indeg[b]++;
      }
      let frontier: number[] = [];
      for (let v = 0; v < n; v++) if (indeg[v] === 0) frontier.push(v);
      let processed = 0;
      let rounds = 0;
      while (frontier.length > 0) {
        rounds++; // frontier'dagi hamma vazifa bitta raundda
        const next: number[] = [];
        for (const u of frontier) {
          processed++;
          for (const v of adj[u]) {
            if (--indeg[v] === 0) next.push(v);
          }
        }
        frontier = next;
      }
      return processed === n ? rounds : -1;
    }

    console.log(minRounds(4, [[0, 1], [0, 2], [1, 3], [2, 3]]));
  solutionNotes: |
    - G'oya: Kahn algoritmini qatlam bo'yicha bajaramiz. Frontier - hozir kiruvchi darajasi 0 bo'lgan tugunlar, ular bitta raundda bajariladi. Ularni chiqarib, qo'shnilarning darajasini kamaytiramiz, 0 ga tushganlari keyingi frontier.
    - Natija: frontier'lar soni = eng uzun yo'ldagi tugunlar soni. Chiqarilgan tugunlar soni n dan kam bo'lsa, sikl bor: `-1`.
    - Takror bog'liqliklar: kiruvchi daraja ham, kamaytirish ham har qirra uchun, shuning uchun izchil.
    - Murakkablik: vaqt O(V + E), xotira O(V + E).
    - Starter xatosi: oddiy Kahn bilan har tugunni alohida raund deb sanaydi (natija = chiqarilgan tugunlar soni). Parallel bajariladigan tugunlar uchun noto'g'ri.
  checklist:
    - "Diamond (0->1, 0->2, 1->3, 2->3) uchun 3"
    - "Bog'liqlik yo'q bo'lsa 1 raund"
    - "Sikl va o'ziga bog'liqlik uchun -1"
    - "Zanjir uzunligi raundlar soniga teng"
    - "n = 100 000 va 300 000 qirrada tez ishlaydi"
---

## Muammo

Build tizimi 2000 ta vazifadan iborat: kodni kompilyatsiya qilish, kutubxonalarni yig'ish, testlarni ishga tushirish. Har vazifa boshqalarga tayanadi ("A tugamasdan B boshlanmaydi"). Savol: vazifalarni qaysi tartibda bajaramiz? Bu **topologik saralash**: qirra u -> v "u v dan oldin kelishi shart" degan ma'noni bildiradigan yo'nalishli grafda hamma tugunlarni shunday tartiblash kerakki, har qirra oldinga qarasin.

Birinchi urinish: ro'yxatni qayta-qayta aylanib, hali bajarilmagan va hamma shartlari bajarilgan vazifani topib bajarish. Eng yomon kirishda (har vazifa keyingisiga tayanadi, lekin ro'yxat teskari tartibda) har aylanishda faqat bitta vazifa bajariladi:

```ts run
function naiveSchedule(n: number): { passes: number; checks: number } {
  // vazifa i faqat i + 1 tugagandan keyin bajariladi (i = n - 1 mustaqil)
  const done: boolean[] = new Array(n).fill(false);
  let finished = 0;
  let passes = 0;
  let checks = 0;
  while (finished < n) {
    passes++;
    for (let i = 0; i < n; i++) {
      if (done[i]) continue;
      checks++;
      if (i === n - 1 || done[i + 1]) {
        done[i] = true;
        finished++;
      }
    }
  }
  return { passes, checks };
}

for (const n of [1000, 2000, 4000]) {
  const r = naiveSchedule(n);
  console.log(`n=${n} aylanishlar=${r.passes} tekshiruvlar=${r.checks}`);
}
```

```text
n=1000 aylanishlar=1000 tekshiruvlar=500500
n=2000 aylanishlar=2000 tekshiruvlar=2001000
n=4000 aylanishlar=4000 tekshiruvlar=8002000
```

Vazifalar soni ikki baravar oshganda tekshiruvlar to'rt baravar o'sdi: Theta(V^2). Bundan tashqari, bu usul siklda cheksiz aylanadi: alohida "bu aylanishda hech narsa bajarilmadi" tekshiruvi qo'shish kerak. Yaxshi usul har qirrani bir marta ko'rishi kerak: V + E.

## Asosiy g'oya

### Topologik tartib va DAG

Yo'nalishli grafda **topologik tartib** - hamma tugunlarning shunday ketma-ketligi, har qirra u -> v uchun u v dan oldin keladi. Misol: vazifalar 0..5, qirralar 0->1, 0->2, 1->3, 2->3, 3->4, 5->2.

```mermaid
graph LR
  0 --> 1
  0 --> 2
  1 --> 3
  2 --> 3
  3 --> 4
  5 --> 2
```

`0 5 1 2 3 4` topologik tartib: har qirra chapdan o'ngga. `5 0 2 1 3 4` ham to'g'ri. Tartib bir nechta bo'lishi mumkin.

**Teorema.** Topologik tartib mavjud faqat va faqat graf siklsiz bo'lsa (DAG: directed acyclic graph). Sabab: sikl v1 -> v2 -> ... -> vk -> v1 bo'lsa, tartibda v1 v2 dan oldin, v2 v3 dan oldin, ..., vk v1 dan oldin kelishi kerak, ya'ni v1 o'zidan oldin: bu mumkin emas. Teskarisini quyidagi ikki algoritm konstruktiv isbotlaydi.

### Kahn algoritmi

Kuzatish: tartibning birinchi elementi kiruvchi qirrasi bo'lmagan tugun bo'lishi shart (uning oldida hech kim turmaydi). Uni olib tashlasak, qolgan graf yana shu xususiyatga ega: yangi kiruvchi qirrasiz tugunlar paydo bo'ladi. Qadam takrorlanadi.

Kiruvchi darajani (in-degree, 52-dars) har tugun uchun "hali chiqarilmagan oldingilar soni" sifatida saqlaymiz:

```text
indeg[v] = v ga kiruvchi qirralar soni
navbat = indeg 0 bo'lgan hamma tugunlar
navbat bo'sh bo'lmaguncha:
    u = navbatdan olamiz, tartibga yozamiz
    u dan chiqadigan har bir v uchun:
        indeg[v]--
        agar indeg[v] == 0: v ni navbatga qo'shamiz
agar tartib uzunligi < V: sikl bor
```

Nom Kahn 1962 yilgi maqolasiga nisbat beriladi (sources). Qo'lda bajarish, yuqoridagi graf uchun. Boshida indeg = [0, 1, 2, 2, 1, 0], navbat [0, 5].

| Qadam | Olingan u | Darajalar o'zgarishi | Navbat keyin | Tartib |
|---|---|---|---|---|
| 1 | 0 | 1: 1 -> 0 (qo'shildi), 2: 2 -> 1 | 5, 1 | 0 |
| 2 | 5 | 2: 1 -> 0 (qo'shildi) | 1, 2 | 0 5 |
| 3 | 1 | 3: 2 -> 1 | 2 | 0 5 1 |
| 4 | 2 | 3: 1 -> 0 (qo'shildi) | 3 | 0 5 1 2 |
| 5 | 3 | 4: 1 -> 0 (qo'shildi) | 4 | 0 5 1 2 3 |
| 6 | 4 | - | bo'sh | 0 5 1 2 3 4 |

```ts run
function kahn(n: number, edges: [number, number][]): { order: number[]; stuck: number[] } {
  const adj: number[][] = Array.from({ length: n }, () => []);
  const indeg: number[] = new Array(n).fill(0);
  for (const [u, v] of edges) {
    adj[u].push(v);
    indeg[v]++;
  }
  const order: number[] = [];
  for (let v = 0; v < n; v++) if (indeg[v] === 0) order.push(v);
  for (let head = 0; head < order.length; head++) {
    for (const v of adj[order[head]]) {
      if (--indeg[v] === 0) order.push(v);
    }
  }
  // chiqmagan tugunlar: sikldagilar yoki sikldan keyingilar
  const stuck: number[] = [];
  for (let v = 0; v < n; v++) if (indeg[v] > 0) stuck.push(v);
  return { order, stuck };
}

const dag: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [5, 2]];
const a = kahn(6, dag);
console.log("tartib:", a.order.join(" "), "| qolganlar:", a.stuck.length);

const cyclic: [number, number][] = [[0, 1], [1, 2], [2, 1], [2, 3]];
const b = kahn(4, cyclic);
console.log("tartib:", b.order.join(" "), "| qolganlar:", b.stuck.join(" "));
```

```text
tartib: 0 5 1 2 3 4 | qolganlar: 0
tartib: 0 | qolganlar: 1 2 3
```

Bu yerda `order` massivining o'zi navbat vazifasini bajaradi: oxiriga qo'shamiz, `head` bilan o'qiymiz (53-darsdagi usul). Ikkinchi grafda 1 -> 2 -> 1 sikl: 1 va 2 ning kiruvchi darajasi hech qachon 0 ga tushmaydi, 3 esa 2 ga tayanadi, shuning uchun u ham qolib ketadi. `stuck` = [1, 2, 3]: sikl va undan keyingi tugunlar.

### DFS bilan

Ikkinchi yo'l: DFS (54-dars) hamma tugunlardan ishga tushiriladi va tugash tartibi eslab qolinadi. **Tugash vaqtining kamayish tartibi** (ya'ni teskari postorder) topologik tartib bo'ladi.

Nega: sikl bo'lmasa har qirra u -> v uchun fin[u] > fin[v]. Qirra ko'rilayotganda v ning rangi uch xil bo'lishi mumkin. Oq: v u ning avlodi bo'ladi va u dan oldin tugaydi. Qora: v allaqachon tugagan, demak fin[v] < fin[u] (u hali tugamagan). Kulrang: back edge, ya'ni sikl, bu holda tartib mavjud emas. Shuning uchun fin kamayish tartibida u har doim v dan oldin turadi.

```ts run
function dfsOrder(n: number, edges: [number, number][]): number[] | null {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) adj[u].push(v);
  const color: number[] = new Array(n).fill(0); // 0 oq, 1 kulrang, 2 qora
  const ptr: number[] = new Array(n).fill(0);
  const finished: number[] = [];
  for (let s = 0; s < n; s++) {
    if (color[s] !== 0) continue;
    color[s] = 1;
    const stack = [s];
    while (stack.length > 0) {
      const u = stack[stack.length - 1];
      if (ptr[u] < adj[u].length) {
        const v = adj[u][ptr[u]++];
        if (color[v] === 1) return null; // back edge: sikl
        if (color[v] === 0) {
          color[v] = 1;
          stack.push(v);
        }
      } else {
        color[u] = 2;
        finished.push(u);
        stack.pop();
      }
    }
  }
  return finished.reverse();
}

const dag: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [5, 2]];
console.log("DFS tartibi:", dfsOrder(6, dag)!.join(" "));
console.log("siklli graf:", dfsOrder(4, [[0, 1], [1, 2], [2, 1], [2, 3]]));
```

```text
DFS tartibi: 5 0 2 1 3 4
siklli graf: null
```

DFS tartibi Kahn tartibidan farq qiladi, lekin ikkalasi ham to'g'ri: hamma qirra oldinga qaraydi. Tartib qo'shnilar ro'yxati tartibiga va boshlanish tugunlariga bog'liq.

## Chuqurroq: to'g'rilik va variantlar

### Kahn to'g'riligi

Invariant: `indeg[v]` = v ning hali tartibga yozilmagan oldingilari soni. v navbatga faqat `indeg[v] = 0` bo'lganda tushadi, ya'ni uning hamma oldingilari tartibda v dan oldin turibdi. Shuning uchun har qirra oldinga qaraydi: tartib to'g'ri.

Agar graf DAG bo'lsa, algoritm hamma tugunni chiqaradi. Teskaridan: qolgan (chiqmagan) tugunlar to'plami bo'sh emas bo'lsin. Ularning har birining kamida bitta oldingisi ham qolganlar orasida (aks holda daraja 0 bo'lib chiqarilgan bo'lardi). Qolganlardan birini olib, oldingilari bo'ylab orqaga yuramiz: har qadam yana qolganlardan tugunga olib boradi. Qolganlar chekli, shuning uchun tugun takrorlanadi, ya'ni sikl topildi: DAG emas, zid. Demak chiqarilgan tugunlar soni V dan kam bo'lishi aynan sikl borligini bildiradi.

### Murakkablik

Ikkala usul Theta(V + E): Kahn'da daraja hisobi E, har tugun navbatga bir marta tushadi, har qirra bir marta ko'riladi (u chiqarilganda). DFS'da har tugun va qirra bir marta. Xotira Theta(V + E).

### Kahn yoki DFS

| Mezon | Kahn | DFS |
|---|---|---|
| Sikl aniqlash | chiqarilganlar < V; siklning o'zini topish uchun qo'shimcha ish | back edge topilganda yo'lni tiklash oson |
| Qatlamlar (raundlar) | tabiiy: navbatni qatlam bilan aylanish | qo'shimcha hisob kerak |
| Rekursiya | yo'q | explicit stack kerak (54-dars) |
| Lug'at tartibida eng kichigi | navbat o'rniga min-heap | bevosita emas |

Eng kichik leksikografik tartib kerak bo'lsa (masalan, nomlar bo'yicha barqaror tartib), Kahn navbati o'rniga min-heap (47-dars) ishlatiladi: murakkablik O((V + E) log V).

### Yagonalik va qatlamlar

Navbat har qadamda bitta tugundan iborat bo'lsa, tartib yagona. Bir nechta bo'lsa, hamma tanlovlar tartiblarning ko'payishiga olib keladi. Qatlam bo'yicha (hamma darajasi 0 tugunlarni bir vaqtda olib) ishlasak, qatlamlar soni = eng uzun yo'ldagi tugunlar soni; bu mashqdagi raundlar soni. Parallel build tizimlarida aynan shu: bir qatlamdagi vazifalar bir vaqtda bajariladi.

### Topologik tartibda DP: kritik yo'l

Tartib tayyor bo'lgach, DAG da "oldingi hamma shartlardan keyin" turdagi qiymatlarni bitta o'tishda hisoblash mumkin: har tugunni uning oldingilari tugagandan keyin ko'ramiz. Misol: har vazifaning davomiyligi bor; loyiha eng kamida qancha vaqtda tugaydi? `finish[v] = dur[v] + max(finish[u])` hamma oldingi u lar uchun.

```ts run
function projectTime(dur: number[], edges: [number, number][]): { total: number; finish: number[] } {
  const n = dur.length;
  const adj: number[][] = Array.from({ length: n }, () => []);
  const indeg: number[] = new Array(n).fill(0);
  for (const [u, v] of edges) {
    adj[u].push(v);
    indeg[v]++;
  }
  const start: number[] = new Array(n).fill(0); // eng erta boshlanish
  const finish: number[] = new Array(n).fill(0);
  const queue: number[] = [];
  for (let v = 0; v < n; v++) if (indeg[v] === 0) queue.push(v);
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    finish[u] = start[u] + dur[u];
    for (const v of adj[u]) {
      start[v] = Math.max(start[v], finish[u]);
      if (--indeg[v] === 0) queue.push(v);
    }
  }
  return { total: Math.max(...finish), finish };
}

// 0 -> 1 -> 3 -> 4, 0 -> 2 -> 3, 5 -> 2
const durations = [3, 2, 4, 1, 2, 6];
const r = projectTime(durations, [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [5, 2]]);
console.log("tugash vaqtlari:", r.finish.join(" "));
console.log("loyiha davomiyligi:", r.total);
```

```text
tugash vaqtlari: 3 5 10 11 13 6
loyiha davomiyligi: 13
```

3-vazifa 1-vazifa (5 da tugaydi) va 2-vazifa (10 da tugaydi) tugagandan keyin boshlanadi. 2-vazifa 0 (3 da tugaydi) va 5 (6 da tugaydi) ni kutadi, ya'ni 6 da boshlanib 10 da tugaydi. Demak 3-vazifa 10 da boshlanib 11 da, 4-vazifa esa 13 da tugaydi. Eng uzun (kritik) yo'l 5 -> 2 -> 3 -> 4: 6 + 4 + 1 + 2 = 13. Bu DAG da eng uzun yo'l: umumiy grafda NP-qiyin, DAG da topologik tartib tufayli chiziqli. Bu g'oya dinamik dasturlashning DAG ko'rinishi (66-dars).

### Nozik joylar

- **Qirra yo'nalishi.** "x y ga tayanadi" bo'lsa qirra y -> x. Yo'nalishni teskari olish tartibni teskari qiladi.
- **O'ziga qirra va takror qirralar.** Halqa sikl hisoblanadi (daraja hech qachon 0 ga tushmaydi). Takror qirralar Kahn'da izchil ishlaydi, chunki daraja ham, kamaytirish ham har qirra uchun.
- **Bog'lanmagan komponentlar.** Kahn va DFS hammasini qamraydi: boshlanish nuqtalari barcha tugunlar ichidan olinadi.
- **Tartib yagona emas.** Testlarda aniq tartibni solishtirmang: tartib to'g'ri ekanini (hamma qirra oldinga qaraydi) tekshiring.

## Misol: raundlar soni

Mashq Kahn'ni qatlam bo'yicha bajarishdan iborat. `minRounds` bir raundda parallel bajariladigan vazifalarni bitta qatlam sifatida sanaydi va sikl bo'lsa -1 qaytaradi. Starter oddiy Kahn bo'lib, chiqarilgan tugunlar sonini qaytaradi: raundlarni emas, tugunlarni sanaydi.

### Mashq: Eng kam raundlar

Starter'dagi navbatni qatlamli frontier'ga almashtiring: har while iteratsiyasi bitta raund.

```ts run
function minRounds(n: number, prereq: [number, number][]): number {
  const adj: number[][] = Array.from({ length: n }, () => []);
  const indeg: number[] = new Array(n).fill(0);
  for (const [a, b] of prereq) {
    adj[a].push(b);
    indeg[b]++;
  }
  const queue: number[] = [];
  for (let v = 0; v < n; v++) if (indeg[v] === 0) queue.push(v);
  let processed = 0;
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    processed++;
    for (const v of adj[u]) {
      if (--indeg[v] === 0) queue.push(v);
    }
  }
  // Hozir har vazifa alohida raund deb hisoblanadi
  return processed === n ? processed : -1;
}

console.log(minRounds(4, [[0, 1], [0, 2], [1, 3], [2, 3]]));
```

```ts test
check("diamond: 3 raund", () => minRounds(4, [[0, 1], [0, 2], [1, 3], [2, 3]]) === 3);
check("bog'liqlik yo'q: 1 raund", () => minRounds(3, []) === 1);
check("ikki vazifali sikl: -1", () => minRounds(2, [[0, 1], [1, 0]]) === -1);
check("o'ziga bog'liqlik: -1", () => minRounds(3, [[1, 1]]) === -1);
check("zanjir 0->1->2->3->4: 5 raund", () => minRounds(5, [[0, 1], [1, 2], [2, 3], [3, 4]]) === 5);
check("ikki zanjir (3 va 2): 3 raund", () => minRounds(5, [[0, 1], [1, 2], [3, 4]]) === 3);
check("takror bog'liqliklar", () => minRounds(2, [[0, 1], [0, 1], [0, 1]]) === 2);
check("sikl bir qismda, qolgan vazifalar oddiy: -1", () => minRounds(5, [[0, 1], [2, 3], [3, 4], [4, 2]]) === -1);
check("zanjir 100000: 100000 raund", () => {
  const n = 100000;
  const edges: [number, number][] = [];
  for (let i = 0; i + 1 < n; i++) edges.push([i, i + 1]);
  const start = Date.now();
  return minRounds(n, edges) === n && Date.now() - start < 1500;
});
check("bitta ildiz va 99999 bola: 2 raund", () => {
  const n = 100000;
  const edges: [number, number][] = [];
  for (let i = 1; i < n; i++) edges.push([0, i]);
  return minRounds(n, edges) === 2;
});
```

Tuzatish: boshlang'ich frontier = daraja 0 tugunlar; `while (frontier.length > 0)` ichida `rounds++`, hamma frontier tugunlarini chiqarib, darajasi 0 ga tushganlarni `next` ga yig'ing, so'ng `frontier = next`. Oxirida chiqarilgan tugunlar soni n ga teng bo'lsa `rounds`, aks holda -1.

## Qachon qo'llamaslik kerak

- **Graf siklli bo'lishi kutilsa.** Topologik tartib mavjud emas. Sikllarni oldin kuchli bog'langan komponentlarga ajratish (64-dars) va komponentlarni DAG sifatida saralash mumkin; boshqa hollarda "sikl bor" xabari yetarli natija.
- **Faqat bir nechta element yoki tartib oldindan ma'lum bo'lsa.** Kichik ro'yxat uchun oddiy saralash yoki qo'lda tartib yetarli.
- **Bog'liqliklar dinamik o'zgarsa.** Har o'zgarishdan keyin to'liq qayta hisoblash O(V + E). Tez-tez o'zgaradigan (inkremental) tartib uchun maxsus tuzilmalar kerak, bu kurs doirasidan tashqarida.
- **Qirralar "afzal" tartibni bildirsa, qat'iy shart emas.** Bu optimizatsiya yoki greedy masalasi, topologik saralash faqat qat'iy "oldin kerak" shartlari uchun.
- **Yagona javob talab qilinsa.** Tartib bir nechta bo'lishi mumkin. Qat'iy tartib kerak bo'lsa tie-break qoidasini (min-heap) oldindan belgilang.

## Intervyuda

Belgilar: "bog'liqliklar", "oldin kerak", "kurs prerequisite", "build tartibi", "bir vaqtda bajariladigan qatlamlar", "sikl bor bo'lsa yo'q deb javob ber". Birinchi qadam: tugun va qirra yo'nalishini aniq ayting ("qirra u -> v: u oldin").

Kahn'ni ko'pchilik osonroq topadi: darajalar massivi, navbat, hisoblagich. Siklni "chiqarilganlar < n" bilan aniqlaysiz. DFS variantini ham bilib qo'ying: u rekursiv yoziladi, ammo chuqur kirishda explicit stack kerakligini ayting (54-dars).

Ko'p qilinadigan xatolar: qirra yo'nalishini teskari qo'yish; izolyatsiyalangan tugunlarni darajasi 0 sifatida boshlang'ich navbatga solmaslik (n ni alohida bering); sikl tekshiruvini unutish; DFS'da faqat bitta tugundan boshlash; tartib yagona deb faraz qilish.

Mashhur masalalar: "Course Schedule" va "Course Schedule II" (mavjudlik va tartib), "Alien Dictionary" (so'zlar tartibidan harflar tartibini chiqarish), "Minimum Height Trees" (Kahn'ga o'xshash qatlamli chetdan tozalash), "Parallel Courses" (raundlar soni, mashq shu).

## Xulosa

- Topologik tartib yo'nalishli grafda hamma qirrani oldinga qaratadi. U mavjud faqat va faqat graf DAG bo'lsa: sikl "o'zidan oldin" talab qiladi.
- Kahn: kiruvchi daraja 0 tugunlarni navbatga, har chiqarishda qo'shnilar darajasini kamaytirish. Chiqarilganlar soni V dan kam bo'lsa sikl bor. Vaqt Theta(V + E).
- DFS: tugash vaqti kamayish tartibi (teskari postorder). Kulrang tugunga qaytuvchi qirra (back edge) sikl demak.
- Tartib yagona emas: navbatda bir nechta tugun bo'lsa tanlov bor. Leksikografik eng kichik tartib uchun Kahn'da min-heap.
- Qatlamli Kahn raundlar sonini beradi (eng uzun yo'ldagi tugunlar soni); topologik tartibda DAG ustida DP (kritik yo'l) bitta o'tishda hisoblanadi.
- Qirra yo'nalishiga e'tibor bering: "x y ga tayanadi" - qirra y -> x.
