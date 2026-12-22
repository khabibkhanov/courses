---
n: 65
slug: max-flow
title: "Maksimal oqim: Ford-Fulkerson va Edmonds-Karp"
summary: "Sig'imli tarmoqda manbadan oqimgacha maksimal oqim: nega ochko'z yo'l tanlash yetmaydi, residual graf va teskari qirralar, Ford-Fulkerson usuli, BFS bilan Edmonds-Karp (O(V * E^2)), max-flow min-cut teoremasi, minimal kesimni topish va juftlashtirish masalasini oqimga keltirish."
duration: 60
sources:
  - id: edmonds-karp
    note: "Original maqola: oqim masalalari uchun algoritm samaradorligi; eng qisqa (qirralar soni bo'yicha) kengaytiruvchi yo'lni tanlash qadamlar sonini sig'imlarga bog'liq bo'lmagan chegara bilan cheklashi"
  - id: clrs
    note: "Maximum Flow bobi: oqim tarmog'i, residual tarmoq, Ford-Fulkerson usuli, Edmonds-Karp tahlili, max-flow min-cut teoremasi va bipartite matching"
  - id: cp-algo
    note: "Ford-Fulkerson va Edmonds-Karp maqolasi: O(E * F) va O(V * E^2) baholari, integral oqim teoremasi, minimal kesimni topish; Dinic algoritmi"
quiz:
  - q: "Residual grafda sig'imi 5 bo'lgan (u, v) qirra bo'ylab hozir 3 birlik oqim o'tmoqda. Residual graf bu juftlikni qanday ifodalaydi?"
    options:
      - "u -> v da qoldiq 2, v -> u da qoldiq 3"
      - "u -> v da qoldiq 5, v -> u da qoldiq 0"
      - "u -> v da qoldiq 3, v -> u da qoldiq 2"
      - "u -> v da qoldiq 2, v -> u da qoldiq 0"
    answer: 0
    explain: "Oldinga qoldiq: sig'im - oqim = 5 - 3 = 2 (yana shuncha yuborish mumkin). Teskariga qoldiq: oqim = 3 (shuncha oqimni qaytarish, ya'ni bekor qilish mumkin). Teskari qirra mavjud oqimni bekor qilish imkonini beradi, aynan shu tufayli ochko'z yo'lning xatosi tuzatiladi."
  - q: "Sig'imlari butun sonlar, maksimal oqim F = 10^9. Ford-Fulkerson (kengaytiruvchi yo'lni ixtiyoriy tanlab) eng yomon holatda necha marta yo'l topishi mumkin va Edmonds-Karp'da?"
    options:
      - "Ikkalasida ham O(V * E): yo'llar soni sig'imga umuman bog'liq emas"
      - "Ikkalasida ham O(F): har bir yo'l oqimni faqat 1 birlikka oshiradi"
      - "Ford-Fulkerson'da O(log F), Edmonds-Karp'da esa F gacha yo'l topiladi"
      - "Ford-Fulkerson'da F gacha, Edmonds-Karp'da O(V * E) ta yo'l"
    answer: 3
    explain: "Butun sig'imlarda har kengaytirish oqimni kamida 1 ga oshiradi, shuning uchun yomon yo'l tanlovida F ta kengaytirish mumkin, bu yerda 10^9. Edmonds-Karp eng kam qirrali yo'lni oladi (BFS) va kengaytirishlar soni O(V * E) bilan chegaralangan: har kengaytirishda bitta qirra to'yinadi, va qirra masofasi oshmay qayta to'yina olmaydi. Umumiy vaqt O(V * E^2)."
  - q: "Maksimal oqim topilgandan keyin minimal kesimni qanday topamiz?"
    options:
      - "Residual grafda s dan yetiladigan to'plamdan chiqqan asl qirralar"
      - "Sig'imi eng kichik qirralarni birma-bir tanlab, s va t ajralguncha olamiz"
      - "Oqimi nolga teng qolgan hamma qirralarni kesim sifatida olib tashlaymiz"
      - "t dan teskari BFS qilib, har bir yo'lda birinchi uchragan qirrani olamiz"
    answer: 0
    explain: "Oqim maksimal bo'lganda residual grafda s dan t ga yo'l yo'q. s dan yetib boriladigan tugunlar S bo'lsin. S dan chiqadigan har asl qirra to'yingan (aks holda uning uchi ham yetib boriladigan bo'lardi), S ga kiradigan qirralar oqimsiz. Demak kesim sig'imi oqim qiymatiga teng, va max-flow min-cut teoremasi bo'yicha u minimal. Eng kichik sig'imli qirra odatda kesim emas."
  - q: "Oqim tarmog'ida u tugunga kiruvchi oqim 7, chiquvchi oqim 5 (u manba ham, oqim ham emas). Bu holat haqida nima deyish to'g'ri?"
    options:
      - "Odatiy holat: oraliq tugunda oqimning bir qismi yo'qoladi"
      - "Sig'im cheklovi buzilgan: tugunga sig'imdan ko'p oqim kirgan"
      - "Saqlanish qonuni buzilgan: kirish va chiqish teng bo'lishi shart"
      - "u residual grafda sink: ortiqcha 2 birlik shu yerda tugaydi"
    answer: 2
    explain: "Oqim ikki shartga bo'ysunadi: sig'im (0 <= oqim <= sig'im) va saqlanish (manba va oqimdan boshqa tugunda kirish = chiqish). 7 != 5 saqlanishni buzadi, ya'ni 2 birlik oqim tugunda 'yo'qolgan'. Algoritm har kengaytirishda yo'l bo'ylab teng miqdorda yuboradi va shu sababli saqlanish buzilmaydi."
  - q: "Bipartite graf (chap: ishchilar, o'ng: vazifalar) uchun maksimal juftlashtirish maksimal oqimga qanday keltiriladi?"
    options:
      - "Manbasiz, hamma qirra sig'imi cheksiz: oqim juftlar sonini beradi"
      - "Manba -> ishchi -> vazifa -> oqim, hamma qirraning sig'imi 1"
      - "Manba -> ishchi -> vazifa -> oqim, hamma qirraning sig'imi 2"
      - "Manba -> vazifa, ishchi -> vazifa, ishchi -> oqim, sig'imlar 1"
    answer: 1
    explain: "Manbadan har ishchiga sig'imi 1 qirra har ishchining ko'pi bilan bitta vazifa olishini, vazifadan oqimga sig'imi 1 qirra esa har vazifaning ko'pi bilan bitta ishchiga berilishini kafolatlaydi. Butun sig'imlarda oqim butun bo'ladi (integral oqim teoremasi), uning 1 li qirralari juftlashtirishni beradi. 63-darsdagi Kuhn algoritmi aynan shu tarmoqda kengaytiruvchi yo'l qidirishga teng."
  - q: "Ochko'z usul: s dan t ga yo'l topamiz, bottleneck bo'yicha oqim yuboramiz, qirralarni kamaytiramiz, teskari qirra yaratmaymiz, yo'l qolmaguncha takrorlaymiz. U nima beradi?"
    options:
      - "Doim maksimal oqim: har bir qadam oqimni albatta oshiradi"
      - "Hech qachon tugamaydi: bitta yo'l qayta-qayta topiladi"
      - "Minimal oqim: har safar eng tor qirra bo'yicha oqim yuboradi"
      - "Ba'zan maksimaldan kam: tanlovni bekor qilib bo'lmaydi"
    answer: 3
    explain: "Teskari qirra bo'lmasa qaror qaytarilmaydi. Darsdagi misolda ochko'z usul 1 beradi, maksimum 2. Ochko'z oqimda yo'l yo'q bo'lgan holat 'mahalliy maksimum' deyiladi: qo'shimcha kengaytiruvchi yo'l bor, lekin u erta yuborilgan oqimning bir qismini bekor qilishni talab qiladi, ya'ni teskari qirra orqali o'tadi."
task:
  title: "Ishchilarga vazifa taqsimlash"
  prompt: |
    n ta ishchi va m ta vazifa berilgan. `capacity[i]` - i-ishchi nechta vazifa bajara olishi (ko'pi bilan). `canDo[i]` - i-ishchi bajara oladigan vazifalar raqamlari ro'yxati (0 dan m - 1 gacha, bir xil raqam takrorlanishi mumkin). Har vazifa ko'pi bilan bitta ishchiga beriladi. Eng ko'p nechta vazifa taqsimlash mumkinligini qaytaradigan `maxAssignments(capacity, canDo, taskCount)` funksiyasini yozing.

    Starterda tayyor `Flow` klassi bor: `addEdge(u, v, cap)` qirra qo'shadi, `maxFlow(s, t)` maksimal oqimni qaytaradi. Funksiya tanasi esa ochko'z (har ishchiga birinchi bo'sh vazifalar) va noto'g'ri. Tarmoq quring: manba -> ishchi -> vazifa -> oqim.

    Cheklovlar: 0 <= n <= 500, 0 <= taskCount <= 500, har ishchi uchun canDo uzunligi <= taskCount, 0 <= capacity[i] <= 500.

    Misollar:
    - capacity = [1, 1], canDo = [[0, 1], [0]], taskCount = 2 -> `2` (0-ishchi 1-vazifani, 1-ishchi 0-vazifani oladi; ochko'z usul 1 beradi)
    - capacity = [2], canDo = [[0, 1, 2]], taskCount = 3 -> `2`
    - capacity = [0, 3], canDo = [[0], [1]], taskCount = 2 -> `1`
  lang: ts
  starter: |
    class Flow {
      private to: number[] = [];
      private cap: number[] = [];
      private graph: number[][];

      constructor(private n: number) {
        this.graph = Array.from({ length: n }, () => []);
      }

      addEdge(u: number, v: number, c: number): void {
        this.graph[u].push(this.to.length);
        this.to.push(v);
        this.cap.push(c);
        this.graph[v].push(this.to.length);
        this.to.push(u);
        this.cap.push(0);
      }

      maxFlow(s: number, t: number): number {
        let flow = 0;
        for (;;) {
          const prev: number[] = new Array(this.n).fill(-1);
          prev[s] = -2;
          const queue = [s];
          for (let head = 0; head < queue.length && prev[t] === -1; head++) {
            const u = queue[head];
            for (const id of this.graph[u]) {
              const v = this.to[id];
              if (this.cap[id] > 0 && prev[v] === -1) {
                prev[v] = id;
                queue.push(v);
              }
            }
          }
          if (prev[t] === -1) return flow;
          let push = Infinity;
          for (let v = t; v !== s; v = this.to[prev[v] ^ 1]) push = Math.min(push, this.cap[prev[v]]);
          for (let v = t; v !== s; v = this.to[prev[v] ^ 1]) {
            this.cap[prev[v]] -= push;
            this.cap[prev[v] ^ 1] += push;
          }
          flow += push;
        }
      }
    }

    function maxAssignments(capacity: number[], canDo: number[][], taskCount: number): number {
      // Ochko'z: har ishchiga ketma-ket bo'sh vazifalar (Flow ishlatilmaydi)
      const taken: boolean[] = new Array(taskCount).fill(false);
      let total = 0;
      for (let w = 0; w < capacity.length; w++) {
        let left = capacity[w];
        for (const task of canDo[w]) {
          if (left > 0 && !taken[task]) {
            taken[task] = true;
            left--;
            total++;
          }
        }
      }
      return total;
    }

    console.log(maxAssignments([1, 1], [[0, 1], [0]], 2));
  solution: |
    class Flow {
      private to: number[] = [];
      private cap: number[] = [];
      private graph: number[][];

      constructor(private n: number) {
        this.graph = Array.from({ length: n }, () => []);
      }

      addEdge(u: number, v: number, c: number): void {
        this.graph[u].push(this.to.length);
        this.to.push(v);
        this.cap.push(c);
        this.graph[v].push(this.to.length);
        this.to.push(u);
        this.cap.push(0);
      }

      maxFlow(s: number, t: number): number {
        let flow = 0;
        for (;;) {
          const prev: number[] = new Array(this.n).fill(-1);
          prev[s] = -2;
          const queue = [s];
          for (let head = 0; head < queue.length && prev[t] === -1; head++) {
            const u = queue[head];
            for (const id of this.graph[u]) {
              const v = this.to[id];
              if (this.cap[id] > 0 && prev[v] === -1) {
                prev[v] = id;
                queue.push(v);
              }
            }
          }
          if (prev[t] === -1) return flow;
          let push = Infinity;
          for (let v = t; v !== s; v = this.to[prev[v] ^ 1]) push = Math.min(push, this.cap[prev[v]]);
          for (let v = t; v !== s; v = this.to[prev[v] ^ 1]) {
            this.cap[prev[v]] -= push;
            this.cap[prev[v] ^ 1] += push;
          }
          flow += push;
        }
      }
    }

    function maxAssignments(capacity: number[], canDo: number[][], taskCount: number): number {
      const workers = capacity.length;
      // Tugunlar: 0 = manba, 1..workers = ishchilar, keyin vazifalar, oxirgisi = oqim
      const source = 0;
      const sink = workers + taskCount + 1;
      const flow = new Flow(sink + 1);
      for (let w = 0; w < workers; w++) {
        flow.addEdge(source, 1 + w, capacity[w]);
        for (const task of canDo[w]) flow.addEdge(1 + w, 1 + workers + task, 1);
      }
      for (let task = 0; task < taskCount; task++) flow.addEdge(1 + workers + task, sink, 1);
      return flow.maxFlow(source, sink);
    }

    console.log(maxAssignments([1, 1], [[0, 1], [0]], 2));
  solutionNotes: |
    - G'oya: masalani oqimga keltiramiz. Manba -> ishchi (sig'im capacity[w]) ishchi bajaradigan vazifalar sonini cheklaydi; ishchi -> vazifa (sig'im 1) mumkin juftlik; vazifa -> oqim (sig'im 1) har vazifa bitta ishchiga beriladi. Maksimal oqim = eng ko'p taqsimlangan vazifalar.
    - Butun sig'imlarda oqim butun (integral oqim teoremasi), shuning uchun oqim qiymati to'g'ridan-to'g'ri javob.
    - Takrorlangan vazifa raqami ishchi -> vazifa parallel qirrasini beradi; vazifa -> oqim sig'imi 1 baribir uni cheklaydi.
    - Murakkablik: Edmonds-Karp O(V * E^2) yuqori chegara, amalda kichik: oqim qiymati ko'pi bilan vazifalar soni, har kengaytirish O(E).
    - Starter xatosi: ochko'z taqsimlash. Erta olingan vazifa keyingi ishchining yagona variantini to'sib qo'yadi va uni bekor qilib bo'lmaydi; oqim teskari qirrasi shuni qiladi.
  checklist:
    - "Tarmoq: manba -> ishchi -> vazifa -> oqim"
    - "Manba -> ishchi sig'imi ishchi imkoniyatiga teng"
    - "Ishchi -> vazifa va vazifa -> oqim sig'imlari 1"
    - "Ochko'z usul yutqazadigan holatda to'g'ri javob chiqadi"
    - "Ishchi yoki vazifa yo'q chegara holati ishlanadi"
---

## Muammo

Ma'lumot markazidan (manba s) mijozga (oqim t) tarmoq orqali trafik yuborish kerak. Har kabelning o'tkazuvchanligi (sig'imi) cheklangan. Savol: bir soniyada jami qancha ma'lumot yetkazish mumkin? Bu **maksimal oqim** masalasi: sig'imli yo'naltirilgan grafda s dan t ga eng katta oqim.

Oqim ikki shartga bo'ysunadi:

1. **Sig'im:** har qirra bo'ylab oqim 0 dan sig'imgacha.
2. **Saqlanish:** s va t dan boshqa har tugunda kirayotgan oqim chiqayotganiga teng.

Eng tabiiy g'oya: s dan t ga yo'l topamiz, uning eng tor joyi (bottleneck) qadar oqim yuboramiz, sig'imlarni kamaytiramiz, yo'l qolmaguncha takrorlaymiz. Bu ochko'z usul. Kichik graf:

```mermaid
graph LR
    S["s"] -->|1| A["a"]
    S -->|1| B["b"]
    A -->|1| B
    A -->|1| T["t"]
    B -->|1| T
```

Maksimal oqim 2: s -> a -> t va s -> b -> t. Lekin ochko'z usul birinchi bo'lib s -> a -> b -> t yo'lini tanlasa, nima bo'ladi?

```ts run
// cap[u][v] - qolgan sig'im. 0 = s, 1 = a, 2 = b, 3 = t
const cap: number[][] = [
  [0, 1, 1, 0],
  [0, 0, 1, 1],
  [0, 0, 0, 1],
  [0, 0, 0, 0],
];
const n = 4;

// DFS bilan yo'l topadi (qo'shnilar tartibi 0, 1, 2, 3)
function findPath(u: number, t: number, seen: boolean[], path: number[]): boolean {
  path.push(u);
  if (u === t) return true;
  seen[u] = true;
  for (let v = 0; v < n; v++) {
    if (!seen[v] && cap[u][v] > 0 && findPath(v, t, seen, path)) return true;
  }
  path.pop();
  return false;
}

let total = 0;
for (;;) {
  const path: number[] = [];
  if (!findPath(0, 3, new Array(n).fill(false), path)) break;
  let push = Infinity;
  for (let i = 0; i + 1 < path.length; i++) push = Math.min(push, cap[path[i]][path[i + 1]]);
  // Faqat oldinga qirralarni kamaytiramiz, teskari qirra yo'q
  for (let i = 0; i + 1 < path.length; i++) cap[path[i]][path[i + 1]] -= push;
  total += push;
  console.log("yo'l:", path.join(" -> "), "oqim:", push);
}
console.log("ochko'z usul:", total, "haqiqiy maksimum: 2");
```

```text
yo'l: 0 -> 1 -> 2 -> 3 oqim: 1
ochko'z usul: 1 haqiqiy maksimum: 2
```

Birinchi yo'l s -> a -> b -> t (DFS birinchi uchragan qo'shnini oladi) a-b va b-t va s-a ni to'ydirdi. Qolgan s -> b qirrasidan oqim t ga o'ta olmaydi (b -> t to'yingan), a ga esa s -> a to'yingan. Natija 1, maksimum esa 2. Xato birinchi yo'lda: u a -> b qirrasidan foydalanib, oqimni "noto'g'ri" taqsimladi. Bu qarorni qaytarib olish imkoni bo'lmasa, ochko'z usul yarim yo'lda qotadi.

## Asosiy g'oya

### Residual graf

Qaror qaytarilishi uchun **residual graf** tushunchasi kerak. Har asl qirra (u, v) sig'imi c va hozirgi oqimi f uchun ikki qirra saqlaymiz:

- **oldinga** u -> v, qoldiq sig'im `c - f` (yana shuncha yuborish mumkin);
- **teskari** v -> u, qoldiq sig'im `f` (shuncha oqimni qaytarish, ya'ni bekor qilish mumkin).

Teskari qirra bo'ylab "oqim yuborish" aslida v -> u yo'nalishida yuborish emas, (u, v) dagi oqimni kamaytirish: oqim v dan olib, boshqa yo'l orqali u dan yuboriladi.

### Ford-Fulkerson usuli

1. Hamma oqimni 0 deymiz.
2. Residual grafda s dan t ga **kengaytiruvchi yo'l** (augmenting path) qidiramiz, faqat qoldiq sig'imi musbat qirralar bo'ylab.
3. Topsak: yo'ldagi eng kichik qoldiq sig'im (bottleneck) b ni topamiz; yo'lning har qirrasida oldinga qoldiqni b ga kamaytiramiz, teskarisini b ga oshiramiz. Oqim b ga oshadi.
4. Yo'l qolmaguncha 2-qadamga qaytamiz.

Yo'l qayerdan topilishi usulda belgilanmagan: DFS, BFS yoki boshqa. Kod quyida ikkala holat uchun bir xil, faqat qidirish tartibi farq qiladi. Teskari qirralar bilan avvalgi misolni DFS yordamida qayta bajaramiz. Qirralar juft-juft saqlanadi: `i` qirra va `i ^ 1` uning teskarisi (bitli XOR bilan juftga o'tamiz). Yo'lni chop etganda teskari qirralardan o'tgan joylarni belgilaymiz.

```ts run
class Network {
  to: number[] = [];
  cap: number[] = [];
  graph: number[][];

  constructor(public n: number) {
    this.graph = Array.from({ length: n }, () => []);
  }

  addEdge(u: number, v: number, c: number): void {
    this.graph[u].push(this.to.length);
    this.to.push(v);
    this.cap.push(c);
    this.graph[v].push(this.to.length);
    this.to.push(u);
    this.cap.push(0);
  }
}

const names = ["s", "a", "b", "t"];
const net = new Network(4);
net.addEdge(0, 1, 1); // s -> a
net.addEdge(0, 2, 1); // s -> b
net.addEdge(1, 2, 1); // a -> b
net.addEdge(1, 3, 1); // a -> t
net.addEdge(2, 3, 1); // b -> t

// DFS bilan kengaytiruvchi yo'l (qirra id lari ro'yxati)
function dfs(u: number, t: number, seen: boolean[], edgesOnPath: number[]): boolean {
  if (u === t) return true;
  seen[u] = true;
  for (const id of net.graph[u]) {
    const v = net.to[id];
    if (net.cap[id] > 0 && !seen[v]) {
      edgesOnPath.push(id);
      if (dfs(v, t, seen, edgesOnPath)) return true;
      edgesOnPath.pop();
    }
  }
  return false;
}

let flow = 0;
for (;;) {
  const path: number[] = [];
  if (!dfs(0, 3, new Array(4).fill(false), path)) break;
  const push = Math.min(...path.map((id) => net.cap[id]));
  const text = path
    .map((id) => `${names[net.to[id ^ 1]]} -${id % 2 === 1 ? "(teskari)" : ""}> ${names[net.to[id]]}`)
    .join(", ");
  for (const id of path) {
    net.cap[id] -= push;
    net.cap[id ^ 1] += push;
  }
  flow += push;
  console.log(`yo'l: ${text} | b=${push}, oqim=${flow}`);
}
console.log("maksimal oqim:", flow);
```

```text
yo'l: s -> a, a -> b, b -> t | b=1, oqim=1
yo'l: s -> b, b -(teskari)> a, a -> t | b=1, oqim=2
maksimal oqim: 2
```

Birinchi kengaytirish ochko'z usul bilan bir xil: s -> a -> b -> t, oqim 1. Lekin endi a -> b qirrasi bilan birga b -> a teskari qirra paydo bo'ldi (qoldiq sig'im 1). Ikkinchi yo'l: s -> b (to'g'ridan-to'g'ri qoldiq 1), keyin b dan a ga **teskari** qirra, so'ng a -> t. Bu yo'l a -> b dagi oqimni bekor qiladi: b ga s dan to'g'ridan-to'g'ri kelgan oqim t ga ketadi, a ga s dan kelgan oqim a -> t orqali ketadi. Jami oqim 2, yo'l qolmadi. Teskari qirra ochko'z qarorni tuzatdi.

### Nega yo'l qolmaganda oqim maksimal

Yo'l qolmasa, s dan residual graf bo'ylab yetib boriladigan tugunlar to'plamini S deymiz (s ichida, t tashqarida). S dan chiqadigan har asl qirra to'yingan (aks holda oldinga qoldiq bor edi va uning uchi ham S da bo'lardi), S ga kiradigan qirralarda oqim nol (aks holda teskari qirra qoldiqli). Demak (S, V \ S) bo'yicha sof oqim S dan chiquvchi qirralar sig'imlari yig'indisiga teng. Har qanday oqim qiymati har qanday s-t kesimidan oshmaydi, bu esa shu kesimga erishgan oqimni maksimal qiladi. Bu **max-flow min-cut teoremasi**: maksimal oqim qiymati = minimal kesim sig'imi. Algoritm oxirida S ning o'zi minimal kesimni beradi.

### Murakkablik

Ford-Fulkerson. Butun sig'imlarda har kengaytirish oqimni kamida 1 ga oshiradi, kengaytirish bitta DFS/BFS (O(E)). Jami **O(E * F)**, F - maksimal oqim qiymati. F sig'imlarga bog'liq, bu yomon: sig'imlar 10^9 bo'lsa kengaytirishlar soni milliardga yetishi mumkin. Bunday holat har kengaytirish faqat 1 birlik qo'shganda bo'ladi.

```ts run
// Sig'im M, o'rtadagi qirra 1. Kengaytirish ketma-ketligi: s,a,b,t va s,b,a,t almashadi
function run(M: number, strategy: "adversarial" | "bfs"): { augmentations: number; flow: number } {
  // 0 = s, 1 = a, 2 = b, 3 = t; res[u][v] - qoldiq sig'im
  const res: number[][] = [
    [0, M, M, 0],
    [0, 0, 1, M],
    [0, 0, 0, M],
    [0, 0, 0, 0],
  ];
  let augmentations = 0;
  let flow = 0;
  const push = (path: number[]) => {
    let b = Infinity;
    for (let i = 0; i + 1 < path.length; i++) b = Math.min(b, res[path[i]][path[i + 1]]);
    if (b === 0) return 0;
    for (let i = 0; i + 1 < path.length; i++) {
      res[path[i]][path[i + 1]] -= b;
      res[path[i + 1]][path[i]] += b;
    }
    return b;
  };
  if (strategy === "adversarial") {
    // Har safar o'rtadagi qirrani (a-b yoki b-a) ishlatadigan yo'llarni almashtirib tanlaymiz
    for (;;) {
      const b1 = push([0, 1, 2, 3]);
      if (b1 > 0) {
        augmentations++;
        flow += b1;
      }
      const b2 = push([0, 2, 1, 3]);
      if (b2 > 0) {
        augmentations++;
        flow += b2;
      }
      if (b1 === 0 && b2 === 0) break;
    }
    return { augmentations, flow };
  }
  // BFS: eng qisqa yo'l (qirralar soni bo'yicha)
  for (;;) {
    const prev: number[] = [-1, -1, -1, -1];
    prev[0] = 0;
    const queue = [0];
    for (let h = 0; h < queue.length; h++) {
      for (let v = 0; v < 4; v++) {
        if (prev[v] === -1 && res[queue[h]][v] > 0) {
          prev[v] = queue[h];
          queue.push(v);
        }
      }
    }
    if (prev[3] === -1) break;
    const path = [3];
    while (path[0] !== 0) path.unshift(prev[path[0]]);
    const b = push(path);
    augmentations++;
    flow += b;
  }
  return { augmentations, flow };
}

for (const M of [10, 1000]) {
  for (const strategy of ["adversarial", "bfs"] as const) {
    const res = run(M, strategy);
    console.log(`M=${M} ${strategy}: kengaytirishlar ${res.augmentations}, oqim ${res.flow}`);
  }
}
```

```text
M=10 adversarial: kengaytirishlar 20, oqim 20
M=10 bfs: kengaytirishlar 2, oqim 20
M=1000 adversarial: kengaytirishlar 2000, oqim 2000
M=1000 bfs: kengaytirishlar 2, oqim 2000
```

Sig'imlar M bo'lganda "yomon" yo'l tanlash ikki M marta kengaytiradi (har safar 1 birlik), BFS esa ikki marta: s -> a -> t va s -> b -> t, ikkalasida M birlik. M = 10^9 bo'lsa birinchisi ikki milliard kengaytirish talab qiladi, ikkinchisi baribir ikki qadam.

**Edmonds-Karp** - Ford-Fulkerson'ning kengaytiruvchi yo'lni **BFS** bilan, ya'ni qirralar soni eng kam bo'lganini tanlash varianti. Chegara sig'imga bog'liq emas: **O(V * E^2)**. Fikr (Edmonds va Karp isbotining sezgisi): har kengaytirishda yo'ldagi kamida bitta qirra to'yinadi ("kritik" qirra). Eng qisqa yo'l tanlanganda s dan har tugungacha qirralar bo'yicha masofa residual grafda hech qachon kamaymaydi. Kritik qirra qayta kritik bo'lishi uchun avval teskarisi yo'lda bo'lishi kerak, va bunda uning uchlarigacha masofa kamida 2 ga oshgan bo'ladi. Masofa V dan oshmagani uchun har qirra O(V) marta kritik bo'ladi, jami O(V * E) kengaytirish, har biri O(E): O(V * E^2). Dinic algoritmi (kursdan tashqarida) O(V^2 * E), amalda ancha tez; birlik tarmoqlarda (masalan, bipartite matching tarmog'ida) O(E sqrt(V)).

## Chuqurroq: qo'llanish va nozik joylar

### Saqlanish va teskari qirralar

Har qirraning ikki nusxasi (oldinga va teskari) bitta massivda juft indekslarda turadi: `id` va `id ^ 1`. Kengaytirishda `cap[id] -= b; cap[id ^ 1] += b`. Bu teskari qirra uchun ham xuddi shunday ishlaydi: uni ishlatsak, asl qirra oqimi kamayadi. Shu sababli parallel qirralar, qarama-qarshi yo'nalishdagi qirralar (u -> v va v -> u) hammasi alohida id olib, o'zaro xalaqit bermaydi.

### Minimal kesimni topish

Maksimal oqimdan keyin s dan residual grafda BFS qilib yetib boriladigan tugunlarni belgilaymiz. S dan chiqib S ga kirmaydigan asl qirralar (sig'imi musbat) minimal kesim. Amaliy ma'nosi: tarmoqning "tor joyi", qaysi kabellarni kuchaytirish oqimni oshiradi. Kesim sig'imi oqim qiymatiga teng bo'lishi to'g'rilik tekshiruvi sifatida ishlatiladi.

### Modellashtirish

Ko'p masala oqimga keltiriladi:

- **Bipartite matching.** Manba -> chap tugun (1), chap -> o'ng (1), o'ng -> oqim (1). Maksimal oqim = maksimal juftlashtirish. 63-darsdagi Kuhn algoritmi aynan shu tarmoqda kengaytiruvchi yo'l qidiradi. Ishchi imkoniyati k bo'lsa, manba -> ishchi sig'imi k (mashq shu).
- **Ko'p manba va oqim.** Super-manba va super-oqim qo'shamiz.
- **Tugun sig'imi.** Tugunni ikkiga bo'lamiz: v_in -> v_out sig'imi tugun sig'imi, kiruvchi qirralar v_in ga, chiquvchilar v_out dan.
- **Qirra bo'yicha mos kelmaydigan yo'llar soni** = s-t orasida maksimal oqim (barcha sig'imlar 1). Tarmoq ishonchliligi: kamida nechta qirra uzilsa s va t ajraladi (64-dars ko'priklarining k qirrali umumlashmasi).
- **Yo'naltirilmagan graf.** Har qirrani ikkita yo'naltirilgan qirra qiladi, har birining sig'imi shu qirra sig'imi.

### Butun sig'imlar

Barcha sig'imlar butun bo'lsa, kengaytirish b ham butun, shuning uchun topilgan oqim butun: integral oqim teoremasi. Matching masalasida bu muhim: oqimning har qirrasida 0 yoki 1, ya'ni "qirra tanlandi yoki yo'q". Irratsional sig'imlarda ixtiyoriy yo'l tanlaydigan Ford-Fulkerson tugamasligi ham mumkin, Edmonds-Karp esa tugaydi (uning chegarasi sig'imga bog'liq emas).

## Misol: Edmonds-Karp va minimal kesim

Quyidagi kod tarmoq qurib, Edmonds-Karp bilan maksimal oqimni, minimal kesimni va kengaytirishlar sonini hisoblaydi. Qirra identifikatorlari `id` va `id ^ 1` juft.

```mermaid
graph LR
    S["0 (s)"] -->|10| N1["1"]
    S -->|10| N2["2"]
    N1 -->|2| N2
    N1 -->|4| N3["3"]
    N1 -->|8| N4["4"]
    N2 -->|9| N4
    N3 -->|10| T["5 (t)"]
    N4 -->|6| N3
    N4 -->|10| T
```

```ts run
class Flow {
  private to: number[] = [];
  private cap: number[] = [];
  private from: number[] = [];
  private graph: number[][];
  augmentations = 0;

  constructor(private n: number) {
    this.graph = Array.from({ length: n }, () => []);
  }

  addEdge(u: number, v: number, c: number): void {
    this.graph[u].push(this.to.length);
    this.from.push(u);
    this.to.push(v);
    this.cap.push(c);
    this.graph[v].push(this.to.length);
    this.from.push(v);
    this.to.push(u);
    this.cap.push(0);
  }

  // BFS: s dan qoldiq sig'imi musbat qirralar bo'ylab; prev[v] = v ga kelgan qirra id
  private bfs(s: number): number[] {
    const prev: number[] = new Array(this.n).fill(-1);
    prev[s] = -2;
    const queue = [s];
    for (let head = 0; head < queue.length; head++) {
      const u = queue[head];
      for (const id of this.graph[u]) {
        const v = this.to[id];
        if (this.cap[id] > 0 && prev[v] === -1) {
          prev[v] = id;
          queue.push(v);
        }
      }
    }
    return prev;
  }

  maxFlow(s: number, t: number): number {
    let flow = 0;
    for (;;) {
      const prev = this.bfs(s);
      if (prev[t] === -1) return flow;
      let b = Infinity;
      const path: number[] = [];
      for (let v = t; v !== s; v = this.from[prev[v]]) {
        b = Math.min(b, this.cap[prev[v]]);
        path.push(v);
      }
      for (let v = t; v !== s; v = this.from[prev[v]]) {
        this.cap[prev[v]] -= b;
        this.cap[prev[v] ^ 1] += b;
      }
      flow += b;
      this.augmentations++;
      console.log(`yo'l: ${[s, ...path.reverse()].join(" -> ")}, b=${b}, oqim=${flow}`);
    }
  }

  // Maksimal oqimdan keyin: s dan yetib boriladigan tugunlar va kesim qirralari
  minCut(s: number): { side: number[]; edges: [number, number][] } {
    const prev = this.bfs(s);
    const side: number[] = [];
    for (let v = 0; v < this.n; v++) if (prev[v] !== -1) side.push(v);
    const inS = new Set(side);
    const edges: [number, number][] = [];
    for (let id = 0; id < this.to.length; id += 2) {
      // faqat asl qirralar (juft id); asl sig'im = cap[id] + cap[id ^ 1]
      if (inS.has(this.from[id]) && !inS.has(this.to[id])) edges.push([this.from[id], this.to[id]]);
    }
    return { side, edges };
  }

  originalCap(id: number): number {
    return this.cap[id] + this.cap[id ^ 1];
  }
}

const flow = new Flow(6);
const input: [number, number, number][] = [
  [0, 1, 10], [0, 2, 10], [1, 2, 2], [1, 3, 4], [1, 4, 8], [2, 4, 9], [3, 5, 10], [4, 3, 6], [4, 5, 10],
];
for (const [u, v, c] of input) flow.addEdge(u, v, c);

const total = flow.maxFlow(0, 5);
console.log("maksimal oqim:", total, "kengaytirishlar:", flow.augmentations);

const cut = flow.minCut(0);
console.log("s tomoni:", JSON.stringify(cut.side));
console.log("kesim qirralari:", JSON.stringify(cut.edges));
let cutCapacity = 0;
for (const [u, v] of cut.edges) {
  const idx = input.findIndex(([a, b]) => a === u && b === v);
  cutCapacity += input[idx][2];
}
console.log("kesim sig'imi:", cutCapacity);
```

```text
yo'l: 0 -> 1 -> 3 -> 5, b=4, oqim=4
yo'l: 0 -> 1 -> 4 -> 5, b=6, oqim=10
yo'l: 0 -> 2 -> 4 -> 5, b=4, oqim=14
yo'l: 0 -> 2 -> 4 -> 3 -> 5, b=5, oqim=19
maksimal oqim: 19 kengaytirishlar: 4
s tomoni: [0,2]
kesim qirralari: [[0,1],[2,4]]
kesim sig'imi: 19
```

Birinchi kengaytirish eng kam qirrali yo'lni oladi, keyingilari residual grafda qolgan yo'llarni. Kengaytirishlar tugagach, maksimal oqim 19. Minimal kesim sig'imi ham 19: max-flow min-cut teoremasining kod bilan tekshiruvi. Kesim qirralari tarmoqning "tor joyi": ularning sig'imini oshirmasdan umumiy oqimni oshirib bo'lmaydi. Ikkinchi qator S tomonidagi tugunlar, ya'ni oxirgi residual grafda s dan yetib boriladiganlar.

### Mashq: ishchilarga vazifa taqsimlash

Starterda tayyor `Flow` klassi bor; ochko'z taqsimlash esa noto'g'ri. Modellashtirishni oqimga keltirib to'g'rilang.

```ts run
class Flow {
  private to: number[] = [];
  private cap: number[] = [];
  private graph: number[][];

  constructor(private n: number) {
    this.graph = Array.from({ length: n }, () => []);
  }

  addEdge(u: number, v: number, c: number): void {
    this.graph[u].push(this.to.length);
    this.to.push(v);
    this.cap.push(c);
    this.graph[v].push(this.to.length);
    this.to.push(u);
    this.cap.push(0);
  }

  maxFlow(s: number, t: number): number {
    let flow = 0;
    for (;;) {
      const prev: number[] = new Array(this.n).fill(-1);
      prev[s] = -2;
      const queue = [s];
      for (let head = 0; head < queue.length && prev[t] === -1; head++) {
        const u = queue[head];
        for (const id of this.graph[u]) {
          const v = this.to[id];
          if (this.cap[id] > 0 && prev[v] === -1) {
            prev[v] = id;
            queue.push(v);
          }
        }
      }
      if (prev[t] === -1) return flow;
      let push = Infinity;
      for (let v = t; v !== s; v = this.to[prev[v] ^ 1]) push = Math.min(push, this.cap[prev[v]]);
      for (let v = t; v !== s; v = this.to[prev[v] ^ 1]) {
        this.cap[prev[v]] -= push;
        this.cap[prev[v] ^ 1] += push;
      }
      flow += push;
    }
  }
}

function maxAssignments(capacity: number[], canDo: number[][], taskCount: number): number {
  // Ochko'z: har ishchiga ketma-ket bo'sh vazifalar (Flow ishlatilmaydi)
  const taken: boolean[] = new Array(taskCount).fill(false);
  let total = 0;
  for (let w = 0; w < capacity.length; w++) {
    let left = capacity[w];
    for (const task of canDo[w]) {
      if (left > 0 && !taken[task]) {
        taken[task] = true;
        left--;
        total++;
      }
    }
  }
  return total;
}

console.log(maxAssignments([1, 1], [[0, 1], [0]], 2));
```

```ts test
check("ochko'z yutqazadi: teskari qirra kerak", () => maxAssignments([1, 1], [[0, 1], [0]], 2) === 2);
check("bitta ishchi, ikkita vazifa", () => maxAssignments([2], [[0, 1, 2]], 3) === 2);
check("imkoniyati nol ishchi", () => maxAssignments([0, 3], [[0], [1]], 2) === 1);
check("ishchilar yo'q", () => maxAssignments([], [], 4) === 0);
check("vazifalar yo'q", () => maxAssignments([2, 2], [[], []], 0) === 0);
check("takrorlangan vazifa bir marta sanaladi", () => maxAssignments([2], [[0, 0]], 1) === 1);
check("zanjir: har ishchining yagona to'g'ri vazifasi", () => maxAssignments([1, 1, 1], [[0, 1], [1, 2], [2]], 3) === 3);
check("tasodifiy kichik kirishlar (to'liq tekshiruv bilan)", () => {
  function brute(capacity: number[], canDo: number[][], tasks: number): number {
    const left = capacity.slice();
    function go(task: number): number {
      if (task === tasks) return 0;
      let best = go(task + 1);
      for (let w = 0; w < capacity.length; w++) {
        if (left[w] > 0 && canDo[w].includes(task)) {
          left[w]--;
          best = Math.max(best, 1 + go(task + 1));
          left[w]++;
        }
      }
      return best;
    }
    return go(0);
  }
  let seed = 99;
  const rand = (m: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor(seed / 65536) % m;
  };
  for (let t = 0; t < 80; t++) {
    const workers = 1 + rand(4);
    const tasks = 1 + rand(5);
    const capacity: number[] = [];
    const canDo: number[][] = [];
    for (let w = 0; w < workers; w++) {
      capacity.push(rand(3));
      const list: number[] = [];
      for (let k = 0; k < tasks; k++) if (rand(2) === 1) list.push(k);
      canDo.push(list);
    }
    if (maxAssignments(capacity, canDo, tasks) !== brute(capacity, canDo, tasks)) return false;
  }
  return true;
});
check("katta kirish", () => {
  const n = 300;
  const capacity: number[] = new Array(n).fill(1);
  const canDo: number[][] = [];
  for (let i = 0; i < n; i++) canDo.push([i, (i + 1) % n, (i + 2) % n]);
  return maxAssignments(capacity, canDo, n) === n;
});
```

## Qachon qo'llamaslik kerak

- **Faqat bog'lanish kerak.** s dan t ga yo'l bormi, savoli oddiy BFS/DFS (53, 54-darslar). Oqim sig'imlar va miqdorlar kerak bo'lganda.
- **Juda katta tarmoq.** Edmonds-Karp O(V * E^2) amalda tez, lekin yomon holatlar bor. Katta masalalar uchun Dinic yoki push-relabel (kursdan tashqarida) tez; birlik sig'imli bipartite matching uchun Hopcroft-Karp.
- **Narx bor.** Har qirraning birlik narxi bor va eng arzon maksimal oqim kerak bo'lsa, min-cost flow kerak, oddiy oqim narxga befarq.
- **Faqat bir marta bipartite matching, o'lcham kichik.** Kuhn algoritmi (63-dars) kodi qisqaroq va oqim klassisiz yetarli.
- **Oqim sig'imlari kasr yoki juda katta va aniqlik muhim.** Floating-point bilan oqim yig'ish xatolarga olib keladi: sig'imlarni butun sonlarga keltiring.
- **Yo'naltirilmagan global minimal kesim (s va t ko'rsatilmagan).** Maxsus algoritm (Stoer-Wagner) tezroq; har juft uchun oqim hisoblash qimmat.

## Intervyuda

Oqim intervyuda ko'pincha yashirin keladi: "ko'proq vazifa/mijoz/quvur sig'imi", "ishchilarni vazifalarga taqsimlang", "uzilsa bog'lanish uzilishi uchun kamida nechta qirra", "turnirda eng ko'p g'olib". Tanib olish belgisi: har resursning cheklangan sig'imi bor va "eng ko'p" so'raladi. To'g'ridan-to'g'ri Edmonds-Karp'ni yozdirish kam, lekin tarmoqni qurish (modellashtirish) va g'oyani tushuntirish so'raladi: residual graf, teskari qirra, nega yo'l qolmaganda maksimal. Ko'p uchraydigan masalalar: bipartite matching (63-dars), qirra va tugun bo'yicha mos kelmaydigan yo'llar, "project selection" (kesim bilan).

Ko'p qilinadigan xatolar: teskari qirralarni qo'shmaslik (ochko'z oqim); `cap[id ^ 1] += b` ni unutish; yo'naltirilmagan qirrani bitta yo'nalishli qilish; oqim va kesim sig'imini aralashtirish; qirralarni ikkilab qo'shib `id ^ 1` juftligini buzish (har addEdge ikki yozuv qo'shishi shart); DFS rekursiyasi chuqur tarmoqda stekni to'ldirishi; matching'da vazifa -> oqim qirrasini unutish. "Nega max-flow = min-cut" deb so'rasa: yo'l qolmagan residual grafda S to'plamining chiquvchi qirralari to'yingan va kiruvchilari nol, shuning uchun oqim kesim sig'imiga teng.

## Xulosa

- Maksimal oqim: sig'im va saqlanish shartlari bilan s dan t ga eng katta oqim. Ochko'z yo'l tanlash qaror qaytarilmagani uchun xato qiladi.
- Residual graf har qirra uchun oldinga (c - f) va teskari (f) qoldiq saqlaydi; teskari qirra oqimni bekor qilish imkonini beradi.
- Ford-Fulkerson: kengaytiruvchi yo'l qolmaguncha oqimni bottleneck bo'yicha oshirish. Butun sig'imlarda O(E * F), sig'imga bog'liq.
- Edmonds-Karp: yo'lni BFS (eng kam qirra) bilan tanlash, O(V * E^2), sig'imga bog'liq emas.
- Yo'l qolmaganda s dan yetib boriladigan tugunlar minimal kesimni beradi: max-flow = min-cut.
- Ko'p masala (bipartite matching, mos kelmaydigan yo'llar, tugun sig'imi) tarmoq qurib oqimga keltiriladi.
