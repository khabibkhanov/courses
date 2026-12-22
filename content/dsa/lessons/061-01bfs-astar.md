---
n: 61
slug: 01bfs-astar
title: "0-1 BFS va A*"
summary: "Qirra vazni faqat 0 yoki 1 bo'lgan graflarda deque bilan O(V + E) eng qisqa yo'l (0-1 BFS) va maqsad tugun ma'lum bo'lganda Dijkstra'ni evristika bilan yo'naltiruvchi A*: admissible va consistent evristika, qaysi holda optimal, qaysi holda yo'q."
duration: 50
sources:
  - id: astar
    note: "Original maqola: minimal narxli yo'lni evristika yordamida izlash, admissible evristika bilan topilgan yo'lning optimalligi"
  - id: cp-algo
    note: "0-1 BFS maqolasi: deque ning boshiga 0 vazndagi, oxiriga 1 vazndagi qirra bo'yicha tugun qo'shish"
  - id: skiena
    note: "Eng qisqa yo'l masalalari bo'yicha umumiy tavsiyalar: vazn turiga qarab BFS yoki Dijkstra tanlash"
quiz:
  - q: "0-1 BFS'da 0 vazndagi qirra bo'yicha topilgan tugun deque'ning qaysi tomoniga qo'shiladi va nega?"
    options:
      - "Oxiriga: hamma tugun topilgan navbati bo'yicha qayta ishlanishi kerak"
      - "Oxiriga: 0 vazn masofani o'zgartirmaydi, shoshilish shart emas"
      - "Boshiga: uning masofasi joriy d ga teng, shunda deque tartibi saqlanadi"
      - "Farqi yo'q: qaysi tomonga qo'shilsa ham masofa bir xil chiqadi"
    answer: 2
    explain: "Deque'da masofalar kamaymaydigan tartibda va faqat d va d + 1 qiymatlarda turadi. Hozirgi tugun masofasi d bo'lsa, 0-qirra bilan olingan tugun ham d: uni boshiga qo'ysak tartib saqlanadi. Oxiriga qo'ysak, u d + 1 masofali tugunlardan keyin turadi va tartib buziladi; Dijkstra mantiqi ishlamay qoladi."
  - q: "0-1 BFS ning vaqt murakkabligi nega Dijkstra'dan yaxshi (O(V + E) ga qarshi O((V + E) log V))?"
    options:
      - "Chunki u har bir tugunni qat'iy bir marta deque'ga qo'shadi, qayta tushish yo'q"
      - "Deque'ning ikki uchiga qo'shish O(1), tartib uchun heap'ning log V si kerak emas"
      - "Chunki u qirralarni oldindan vazni bo'yicha saralab oladi va shu tartibda yuradi"
      - "Chunki 0-1 BFS yo'naltirilmagan graflar uchun, unda ish ikki barobar kam"
    answer: 1
    explain: "Dijkstra heap yordamida eng kichik masofali tugunni topadi (log V). 0-1 BFS da deque'da faqat ikki xil masofa (d va d + 1) bor, shuning uchun deque o'zi saralangan tartibni saqlaydi va ikki uchiga qo'shish O(1). Tugun deque'ga bir necha marta tushishi mumkin (2 marta gacha), lekin umumiy ish O(V + E) bo'lib qoladi."
  - q: "A* da f(v) = g(v) + h(v). h(v) = 0 desak, algoritm nimaga aylanadi?"
    options:
      - "Dijkstra: tanlov faqat bosib o'tilgan g ga qaraydi"
      - "Greedy best-first search: tanlov faqat h ga qaraydi"
      - "DFS: h yo'qolgach, eng chuqur tugun oldin ochiladi"
      - "BFS: har qanday vaznda qirralar soni bo'yicha yuradi"
    answer: 0
    explain: "h = 0 bo'lganda tanlash g bo'yicha, ya'ni Dijkstra. Greedy best-first f = h (g ni hisobga olmaydi), bu teskari chekka. BFS vaznsiz holda Dijkstra'ning xususiy holi, lekin umumiy javob Dijkstra."
  - q: "Evristika h(v) maqsadgacha haqiqiy masofadan KATTA bo'lishi mumkin (admissible emas). A* ning natijasi haqida nima deyish to'g'ri?"
    options:
      - "Har doim optimal yo'l topadi, faqat ko'proq tugun kengaytiradi"
      - "Yo'l topilmaydi: maqsad tugun heap'da hech qachon navbatga yetib bormaydi"
      - "Manfiy vaznli graflardagina xato beradi, musbat vaznlarda javob optimal qoladi"
      - "Tezroq ishlashi mumkin, lekin topilgan yo'l optimal bo'lmay qolishi ham mumkin"
    answer: 3
    explain: "Admissible evristika (haqiqiy masofani oshirib yubormaydigan) optimallik kafolatidir. Oshirib yuborsa algoritm maqsadga 'yaqin ko'rinadigan' tugunlarni ortiqcha afzal ko'radi va optimal yo'lni o'tkazib yuborishi mumkin. Misolda h ni 3 ga ko'paytirganda A* tezroq (120 ta kengaytirish) lekin 64 uzunlikdagi yo'l topdi, optimal 52."
  - q: "To'rt yo'nalishda (yuqori, past, chap, o'ng) harakat qiladigan, har qadam narxi 1 bo'lgan to'rdagi grid uchun Manhattan masofasi |dr| + |dc| qanday evristika?"
    options:
      - "Admissible emas: devorlar haqiqiy yo'lni Manhattan masofasidan uzaytiradi"
      - "Admissible ham, consistent ham: bir qadam h ni ko'pi bilan 1 ga o'zgartiradi"
      - "4 yo'nalishda admissible emas, 8 yo'nalishli gridda esa admissible bo'ladi"
      - "Admissible, lekin consistent emas: devor yonida h bir qadamda sakrab ketadi"
    answer: 1
    explain: "Devorlar haqiqiy masofani uzaytiradi, evristika esa pastdan chegara bo'lib qoladi: Manhattan masofasi devorsiz minimal qadamlar soni, haqiqiy masofa undan kam bo'lolmaydi. Bir qadam r yoki c ni 1 ga o'zgartiradi, demak h(u) <= 1 + h(v): consistent. Sakkiz yo'nalishda (diagonal ruxsat) Manhattan oshirib yuboradi va admissible emas bo'ladi, shuning uchun u yerda Chebyshev yoki octile kerak."
  - q: "Quyidagilardan qaysi masalada 0-1 BFS to'g'ridan-to'g'ri qo'llanadi?"
    options:
      - "Grid'da bo'sh katakka o'tish 0, devorni buzish 1 turadi"
      - "Vazni 1 dan 10^9 gacha bo'lgan yo'l tarmog'ida eng qisqa yo'l"
      - "Vaznlari -1 va 1 bo'lgan yo'naltirilgan grafda eng qisqa yo'l"
      - "Ko'pi bilan 3 ta qirrali yo'llar orasidan eng arzonini topish"
    answer: 0
    explain: "Qirra vazni aynan 0 yoki 1 bo'lgan har qanday masala mos: devor buzish, 'bepul' va 'pullik' o'tishlar, yo'nalish o'zgartirish narxi. Katta vaznlar uchun Dijkstra, manfiy uchun Bellman-Ford (59-dars) kerak."
task:
  title: "Eng kam devor buzish"
  prompt: |
    `grid` - qatorlar massivi, har bir belgi `.` (bo'sh katak) yoki `#` (devor). Boshlang'ich katak (0, 0), maqsad katak (R - 1, C - 1); ikkalasi ham `.`. Harakat to'rt yo'nalishda (yuqori, past, chap, o'ng). Bo'sh katakka kirish narxi 0, devor katakka kirish (uni buzish) narxi 1. Boshlang'ichdan maqsadgacha buziladigan devorlarning eng kam sonini qaytaradigan `minWalls(grid)` funksiyasini yozing.

    Diqqat: oddiy BFS qadamlar sonini minimallashtiradi, devor sonini emas. Starter shunday qiladi: eng qisqa (qadam bo'yicha) yo'lni topib, undagi devorlarni sanaydi.

    Cheklovlar: 1 <= R, C <= 500. Javob doim mavjud (devorlarni buzib o'tish mumkin).

    Misollar:
    - `[".#.", "##.", "..."]` -> `1`
    - `["...", "...", "..."]` -> `0`
    - `[".##", "###", "##."]` -> `3` (har qanday yo'lda uchta devor bor)
  lang: ts
  starter: |
    function minWalls(grid: string[]): number {
      const R = grid.length;
      const C = grid[0].length;
      const walls: number[] = new Array(R * C).fill(-1);
      const queue: number[] = [0];
      walls[0] = 0;
      // Oddiy BFS: kiritilgan tugun qayta ko'rilmaydi, devor soni yo'l bo'yicha yig'iladi
      for (let head = 0; head < queue.length; head++) {
        const cur = queue[head];
        const r = Math.floor(cur / C);
        const c = cur % C;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;
          const next = nr * C + nc;
          if (walls[next] !== -1) continue;
          walls[next] = walls[cur] + (grid[nr][nc] === "#" ? 1 : 0);
          queue.push(next);
        }
      }
      return walls[R * C - 1];
    }

    console.log(minWalls([".#.", "##.", "..."]));
  solution: |
    function minWalls(grid: string[]): number {
      const R = grid.length;
      const C = grid[0].length;
      const dist: number[] = new Array(R * C).fill(Infinity);
      // Deque: massiv o'rtasidan boshlanadi, har tugun eng ko'pi bilan bir marta push qilinadi
      // (relax muvaffaqiyatli bo'lganda), jami push 4 * R * C dan oshmaydi
      const cap = 4 * R * C + 2;
      const buf: number[] = new Array(2 * cap + 2);
      let head = cap + 1;
      let tail = cap + 1;
      dist[0] = 0;
      buf[tail++] = 0;
      while (head < tail) {
        const cur = buf[head++];
        const r = Math.floor(cur / C);
        const c = cur % C;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;
          const next = nr * C + nc;
          const cost = grid[nr][nc] === "#" ? 1 : 0;
          if (dist[cur] + cost < dist[next]) {
            dist[next] = dist[cur] + cost;
            if (cost === 0) buf[--head] = next;
            else buf[tail++] = next;
          }
        }
      }
      return dist[R * C - 1];
    }

    console.log(minWalls([".#.", "##.", "..."]));
  solutionNotes: |
    - G'oya: qirra vazni (nishon katak narxi) 0 yoki 1, shuning uchun 0-1 BFS: 0 vazndagi o'tish deque boshiga, 1 vazndagi o'tish oxiriga. Deque'dagi masofalar kamaymaydigan tartibda va faqat d, d + 1 qiymatlarda.
    - Relax faqat masofa kamayganda bajariladi; shuning uchun har bir katak deque'ga bir necha marta tushishi mumkin, lekin umuman push soni qirralar soniga (4 * R * C) bilan chegaralangan.
    - Murakkablik: vaqt O(R * C), xotira O(R * C).
    - Starter xatosi: oddiy BFS tugunni birinchi ko'rganda belgilaydi va qadamlar bo'yicha eng qisqa yo'ldagi devorlarni sanaydi. Lekin devor kam yo'l uzunroq bo'lishi mumkin.
  checklist:
    - "Bo'sh katakka o'tish deque boshiga, devor katakka o'tish oxiriga qo'shiladi"
    - "Devorsiz grid uchun 0 qaytadi"
    - "Faqat devor orqali o'tish mumkin bo'lganda hamma devorlar sanaladi"
    - "Uzunroq, lekin devori kam yo'l tanlanadi"
    - "500 x 500 grid tez ishlaydi"
---

## Muammo

O'yin ishlab chiqaruvchisi xarita ustida yo'l qidirmoqda. Xarita to'r: har katak yo bo'sh, yo devor. Qahramon devorni buza oladi, lekin har devor bitta "zaryad" turadi. Vazifa: boshlang'ich katakdan chiqishga eng kam zaryad sarflab yetib borish. Bo'sh katakka o'tish bepul (0), devorli katakka o'tish 1.

53-darsdagi BFS qadamlar sonini minimallashtiradi, zaryadni emas. Eng qisqa (qadam bo'yicha) yo'l devorlardan ko'p o'tishi mumkin, devorsiz yo'l esa uzunroq bo'lishi mumkin. Yetarlicha kichik misolda oddiy BFS xatosini ko'ramiz:

```ts run
// Tugunlar 0..3. Qirralar: [u, v, vazn]. Vazn faqat 0 yoki 1.
type Edge = [number, number, number];
const edges: Edge[] = [[0, 1, 1], [0, 2, 0], [2, 1, 0], [1, 3, 1]];
const n = 4;

// Oddiy BFS: tugunni birinchi ko'rganda belgilaydi, vaznni yig'adi
function plainBfs(): number[] {
  const dist: number[] = new Array(n).fill(-1);
  dist[0] = 0;
  const queue = [0];
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    for (const [a, b, w] of edges) {
      if (a === u && dist[b] === -1) {
        dist[b] = dist[u] + w;
        queue.push(b);
      }
    }
  }
  return dist;
}

console.log("oddiy BFS:", JSON.stringify(plainBfs()));
console.log("haqiqiy:", JSON.stringify([0, 0, 0, 1]), "(1 ga 0 -> 2 -> 1 orqali 0, 3 ga 1)");
```

```text
oddiy BFS: [0,1,0,2]
haqiqiy: [0,0,0,1] (1 ga 0 -> 2 -> 1 orqali 0, 3 ga 1)
```

0 dan 1 gacha ikki yo'l: to'g'ridan-to'g'ri (narxi 1) yoki 2 orqali (0 + 0 = 0). BFS 1-tugunni birinchi ko'rgan qirrasi (0 -> 1) bo'yicha belgiladi va keyin o'zgartirmadi. Natija noto'g'ri: 1 va 3 uchun javoblar bittaga ortiq. Dijkstra (58-dars) buni to'g'ri hal qiladi, lekin heap uchun log V ortiqcha ish to'laydi. Vaznlar faqat 0 va 1 ekanidan foydalanib, heap'dan voz kechish mumkin.

## Asosiy g'oya

### Deque bilan 0-1 BFS

Dijkstra'ni eslaymiz: har qadamda masofasi eng kichik tugun olinadi. Vazn faqat 0 yoki 1 bo'lganda bu tugunlar ro'yxati juda sodda tuzilishga ega. Hozirgi tugun u masofasi d bo'lsin. Undan chiqadigan qirra bo'yicha yangi masofa yo d (vazn 0), yo d + 1 (vazn 1). Boshqa tugunlar masofasi esa d yoki d + 1 (Dijkstra tartibida olinganda navbatdagilar shu ikki qiymatdan oshmaydi).

Demak, heap ichidagi qiymatlar doim faqat ikki xil: d va d + 1. Ularni saralab turish uchun heap kerak emas, yetarlicha **ikki uchli navbat (deque)**: unda tugunlar masofasi kamaymaydigan tartibda turadi, d lilar oldinda, d + 1 lilar orqada.

- 0 vazndagi qirra: yangi masofa d, hammadan kichik yoki teng, shuning uchun tugun **boshiga** qo'yiladi (`pushFront`).
- 1 vazndagi qirra: yangi masofa d + 1, hammadan katta yoki teng, shuning uchun tugun **oxiriga** qo'yiladi (`pushBack`).

Har qo'shishdan keyin deque tartibi saqlanadi (invariant): masofalar boshdan oxirga kamaymaydigan, eng katta va eng kichik farq 1 dan oshmaydi. Shuning uchun boshidan olingan tugun doim hozirgi eng kichik masofali tugun, xuddi heap kabi.

Murakkablik: har bir relax muvaffaqiyatli bo'lganda tugun bir marta push qilinadi, har bir push O(1). Relax faqat masofa kamayganda bajariladi. Tugun masofasi d + 1 bilan kiritilib, keyin d ga tushirilishi mumkin (2 marta), shundan keyin kamaymaydi. Jami push soni qirralar soni E + 1 dan oshmaydi, jami **O(V + E)**.

### Qo'lda bajarish

Yo'naltirilgan graf, manba 0: 0 -> 1 (1), 0 -> 2 (0), 2 -> 3 (1), 2 -> 1 (0), 1 -> 4 (1), 3 -> 4 (0). Deque'ni massiv va ikkita indeks bilan yozamiz: o'rtadan boshlanadi, `pushFront` boshni kamaytiradi, `pushBack` oxirni oshiradi. Har qadamda deque tarkibi chiqariladi (tugun: masofa).

```ts run
type Edge = [number, number, number];
const edges: Edge[] = [[0, 1, 1], [0, 2, 0], [2, 3, 1], [2, 1, 0], [1, 4, 1], [3, 4, 0]];
const n = 5;

// Deque: massiv, o'rtadan boshlanadi. Jami push soni qirralar sonidan oshmaydi.
const cap = edges.length + 2;
const buf: number[] = new Array(2 * cap);
let head = cap;
let tail = cap;

const dist: number[] = new Array(n).fill(Infinity);
dist[0] = 0;
buf[tail++] = 0;
const snapshot = () => "[" + buf.slice(head, tail).map((v) => `${v}:${dist[v]}`).join(" ") + "]";

while (head < tail) {
  const u = buf[head++];
  console.log(`olindi ${u} (d=${dist[u]}), qoldi ${snapshot()}`);
  for (const [a, b, w] of edges) {
    if (a !== u || dist[u] + w >= dist[b]) continue;
    dist[b] = dist[u] + w;
    if (w === 0) buf[--head] = b;
    else buf[tail++] = b;
    console.log(`  ${u} -> ${b} (vazn ${w}): masofa ${dist[b]}, ${w === 0 ? "boshga" : "oxiriga"}, deque ${snapshot()}`);
  }
}
console.log("masofalar:", JSON.stringify(dist));
```

```text
olindi 0 (d=0), qoldi []
  0 -> 1 (vazn 1): masofa 1, oxiriga, deque [1:1]
  0 -> 2 (vazn 0): masofa 0, boshga, deque [2:0 1:1]
olindi 2 (d=0), qoldi [1:1]
  2 -> 3 (vazn 1): masofa 1, oxiriga, deque [1:1 3:1]
  2 -> 1 (vazn 0): masofa 0, boshga, deque [1:0 1:0 3:1]
olindi 1 (d=0), qoldi [1:0 3:1]
  1 -> 4 (vazn 1): masofa 1, oxiriga, deque [1:0 3:1 4:1]
olindi 1 (d=0), qoldi [3:1 4:1]
olindi 3 (d=1), qoldi [4:1]
olindi 4 (d=1), qoldi []
masofalar: [0,0,0,1,1]
```

Kuzatuvlar. 0 dan chiqib, 0 -> 1 (vazn 1) oxiriga tushdi (1: 1), 0 -> 2 (vazn 0) boshiga (2: 0). Keyin 2 olindi: 2 -> 3 (vazn 1) oxiriga, 2 -> 1 (vazn 0) boshiga, va bu yerda 1 ning masofasi 1 dan 0 ga tushdi: 1-tugun deque'da ikki nusxada turibdi (yangisi boshida, eskisi oxirida; ikkalasi ham dist massividagi hozirgi qiymatga, ya'ni 0 ga qaraydi). Bu normal: eski nusxa keyin olinganda uning relax'i hech narsa o'zgartirmaydi, chunki qo'shnilar allaqachon shu masofa bilan yangilangan. Aynan shuning uchun jami push soni qirralar soni bilan chegaralangan, tugunlar soni bilan emas.

Oxirgi masofalar: 4 uchun 1 (yo'l 0 -> 2 -> 1 -> 4 yoki 0 -> 2 -> 3 -> 4, ikkalasi 1), 3 uchun 1.

## Chuqurroq: A*

### Maqsad ma'lum bo'lganda

Dijkstra manbadan hamma tomonga bir xil tezlikda "to'lqin" yuboradi. Agar bizga faqat bitta maqsad tugunga yo'l kerak bo'lsa, bu isrofgarchilik: maqsaddan teskari tomondagi tugunlar ham ko'riladi. Xaritada Toshkentdan Samarqandga yo'l qidirganda Nukus atrofini tekshirishning hojati yo'q. A* (Hart, Nilsson, Raphael, 1968) har tugunni `f(v) = g(v) + h(v)` bo'yicha tanlaydi: g(v) - manbadan v gacha topilgan masofa, h(v) - v dan maqsadgacha qolgan masofaning **bahosi** (evristika). Natijada maqsad tomonga yo'naltirilgan qidiruv bo'ladi.

h(v) = 0 bo'lsa f = g va A* aynan Dijkstra. Demak A* Dijkstra'ning umumlashmasi: yaxshi baho qo'shilsa tezlashadi, noaniq baho (0) bo'lsa Dijkstra.

### Admissible va consistent

- **Admissible:** h(v) hech qachon v dan maqsadgacha haqiqiy masofadan katta emas (pastdan chegara, "optimist baho"). Admissible evristika bilan A* optimal yo'lni topadi (Hart va hammualliflar shuni isbotlagan). Sezgi: topilgan maqsadga yo'l f = g qiymatga ega; undan kichik f li tugunlar hammasi allaqachon kengaytirilgan, demak boshqa yo'l kamida shuncha.
- **Consistent (monoton):** har qirra (u, v, w) uchun h(u) <= w + h(v). Bu admissible'dan kuchliroq (h(maqsad) = 0 bilan). Consistent evristikada tugun birinchi marta heap'dan chiqqanda uning g si allaqachon optimal, shuning uchun tugunni qayta ochish (reopen) kerak emas, har tugun bir marta kengaytiriladi. Faqat admissible bo'lsa, yangi yaxshiroq g topilganda yopilgan tugunni qaytadan ochish kerak bo'lishi mumkin.

Grid uchun: to'rt yo'nalishda, har qadam narxi 1 bo'lsa, Manhattan masofasi `|dr| + |dc|` consistent: har qadam r yoki c ni 1 ga o'zgartiradi, demak h eng ko'pi bilan 1 ga o'zgaradi, va devorlar haqiqiy masofani faqat oshiradi, Manhattan esa devorsiz minimum. Sakkiz yo'nalishda (diagonal qadam ham narxi 1) Manhattan oshirib yuboradi, u yerda Chebyshev masofasi `max(|dr|, |dc|)` kerak.

### Tajriba

Quyidagi kod bitta `search` funksiyasi bilan Dijkstra (`hScale = 0`), A* (`hScale = 1`) va oshirilgan evristikali variant (`hScale = 3`) ni solishtiradi. Heap'ni o'zimiz yozdik (47-dars). Heap kaliti `f * 1_000_000 + h`: f teng bo'lsa kichikroq h afzal (maqsadga yaqinroq). "Kengaytirilgan" - heap'dan chiqarib qayta ishlangan tugunlar soni.

```ts run
class MinHeap {
  private keys: number[] = [];
  private vals: number[] = [];
  get size(): number {
    return this.keys.length;
  }
  push(key: number, val: number): void {
    let i = this.keys.length;
    this.keys.push(key);
    this.vals.push(val);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.keys[p] <= this.keys[i]) break;
      [this.keys[p], this.keys[i]] = [this.keys[i], this.keys[p]];
      [this.vals[p], this.vals[i]] = [this.vals[i], this.vals[p]];
      i = p;
    }
  }
  pop(): number {
    const top = this.vals[0];
    const lastKey = this.keys.pop()!;
    const lastVal = this.vals.pop()!;
    const n = this.keys.length;
    if (n > 0) {
      this.keys[0] = lastKey;
      this.vals[0] = lastVal;
      let i = 0;
      for (;;) {
        let s = i;
        const l = 2 * i + 1;
        const r = l + 1;
        if (l < n && this.keys[l] < this.keys[s]) s = l;
        if (r < n && this.keys[r] < this.keys[s]) s = r;
        if (s === i) break;
        [this.keys[s], this.keys[i]] = [this.keys[i], this.keys[s]];
        [this.vals[s], this.vals[i]] = [this.vals[i], this.vals[s]];
        i = s;
      }
    }
    return top;
  }
}

function search(grid: string[], sr: number, sc: number, gr: number, gc: number, hScale: number) {
  const R = grid.length;
  const C = grid[0].length;
  const g: number[] = new Array(R * C).fill(Infinity);
  const closed: boolean[] = new Array(R * C).fill(false);
  const h = (r: number, c: number) => hScale * (Math.abs(r - gr) + Math.abs(c - gc));
  const heap = new MinHeap();
  const start = sr * C + sc;
  g[start] = 0;
  heap.push(h(sr, sc) * 1_000_000 + h(sr, sc), start);
  let expanded = 0;
  while (heap.size > 0) {
    const cur = heap.pop();
    if (closed[cur]) continue;
    closed[cur] = true;
    expanded++;
    const r = Math.floor(cur / C);
    const c = cur % C;
    if (r === gr && c === gc) return { length: g[cur], expanded };
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= R || nc >= C || grid[nr][nc] === "#") continue;
      const next = nr * C + nc;
      if (g[cur] + 1 < g[next]) {
        g[next] = g[cur] + 1;
        const hv = h(nr, nc);
        heap.push((g[next] + hv) * 1_000_000 + hv, next);
      }
    }
  }
  return { length: -1, expanded };
}

const open = Array.from({ length: 40 }, () => ".".repeat(40));
// Ikki o'tish joyli devor: 8-qatorda (to'g'ri yo'l) va 36-qatorda (maqsadga "yaqinroq ko'ringan")
const gaps = Array.from({ length: 40 }, (_, r) => ".".repeat(20) + (r === 8 || r === 36 ? "." : "#") + ".".repeat(19));

const cases: [string, string[], number, number, number, number, number][] = [
  ["ochiq maydon, Dijkstra", open, 0, 0, 39, 39, 0],
  ["ochiq maydon, A*", open, 0, 0, 39, 39, 1],
  ["ikki o'tish, Dijkstra", gaps, 8, 5, 30, 35, 0],
  ["ikki o'tish, A*", gaps, 8, 5, 30, 35, 1],
  ["ikki o'tish, h * 3", gaps, 8, 5, 30, 35, 3],
];
for (const [name, grid, sr, sc, gr, gc, scale] of cases) {
  const res = search(grid, sr, sc, gr, gc, scale);
  console.log(`${name}: uzunlik ${res.length}, kengaytirilgan ${res.expanded}`);
}
```

```text
ochiq maydon, Dijkstra: uzunlik 78, kengaytirilgan 1600
ochiq maydon, A*: uzunlik 78, kengaytirilgan 79
ikki o'tish, Dijkstra: uzunlik 52, kengaytirilgan 1463
ikki o'tish, A*: uzunlik 52, kengaytirilgan 383
ikki o'tish, h * 3: uzunlik 64, kengaytirilgan 120
```

Ochiq maydonda Dijkstra hamma 1600 katakni ko'radi, A* esa 79 ta: yo'l uzunligi 78 va deyarli faqat yo'l ustidagi kataklar. Ikki o'tishli devorda A* Dijkstra'dan kamroq kengaytiradi, uzunlik bir xil (52): bu admissible evristikaning kafolati. Oxirgi qatorda h 3 baravar oshirilgan, ya'ni haqiqiy masofadan katta (admissible emas): algoritm tezlashdi (120 ta kengaytirish), lekin 36-qatordagi o'tish joyi "maqsadga yaqinroq ko'ringani" uchun uni tanladi va yo'l 64 bo'ldi. Optimal emas. Bu "weighted A*" nomi bilan ma'lum savdo: tezlik evaziga optimallikdan voz kechish.

A* eng yomon holatda Dijkstra'dan yaxshi emas: evristika foydasiz bo'lsa (masalan, maqsad devor ichida chuqur labirint tubida) h ning ma'lumoti bo'lmaydi. Xotira ham ko'p talab qilinadi, chunki g qiymatlari va heap'dagi tugunlarni saqlash kerak.

## Misol: 0-1 BFS ni tekshirish

Quyidagi kod umumiy `zeroOneBfs` funksiyasini beradi (qo'shnilik ro'yxati bilan) va uni oddiy, ishonchli, lekin sekin Bellman-Ford relaxation bilan 200 ta tasodifiy graf (seed'li generator) bo'yicha solishtiradi. Bu mashqda ishlatiladigan texnikaning o'zi, shuning uchun to'g'riligini alohida ko'ramiz.

```ts run
type Adj = [number, number][][]; // adj[u] = [[v, w], ...]

function zeroOneBfs(n: number, adj: Adj, src: number): number[] {
  let edgeCount = 0;
  for (const list of adj) edgeCount += list.length;
  const cap = edgeCount + 2;
  const buf: number[] = new Array(2 * cap);
  let head = cap;
  let tail = cap;
  const dist: number[] = new Array(n).fill(Infinity);
  dist[src] = 0;
  buf[tail++] = src;
  while (head < tail) {
    const u = buf[head++];
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        if (w === 0) buf[--head] = v;
        else buf[tail++] = v;
      }
    }
  }
  return dist;
}

// Sekin lekin ishonchli tekshiruv
function reference(n: number, adj: Adj, src: number): number[] {
  const dist: number[] = new Array(n).fill(Infinity);
  dist[src] = 0;
  for (let round = 0; round < n; round++) {
    for (let u = 0; u < n; u++) {
      for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
  }
  return dist;
}

// Seed'li tasodifiy generator (natija har safar bir xil)
let seed = 12345;
const rand = (m: number) => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return Math.floor(seed / 65536) % m;
};

let same = 0;
let reachable = 0;
for (let t = 0; t < 200; t++) {
  const n = 2 + rand(12);
  const adj: Adj = Array.from({ length: n }, () => []);
  const m = rand(3 * n);
  for (let i = 0; i < m; i++) adj[rand(n)].push([rand(n), rand(2)]);
  const a = zeroOneBfs(n, adj, 0);
  const b = reference(n, adj, 0);
  if (JSON.stringify(a) === JSON.stringify(b)) same++;
  reachable += a.filter((x) => x !== Infinity).length;
}
console.log("mos kelgan graflar:", same, "dan 200");
console.log("yetib boriladigan tugunlar jami:", reachable);
```

```text
mos kelgan graflar: 200 dan 200
yetib boriladigan tugunlar jami: 599
```

`reference` hamma qirralarni n marta relax qiladi (Bellman-Ford, 59-dars), 0-1 BFS esa bir o'tishda. 200 ta grafning hammasida natijalar mos. Kod kichik detalni ko'rsatadi: `cap = edgeCount + 2` va massivning o'rtasidan boshlanishi. Har muvaffaqiyatli relax bir marta push qiladi, relax soni esa qirralar sonidan oshmaydi, shuning uchun hech bir tomonga `cap` dan ko'p qo'shilmaydi va massiv indeksi chegaradan chiqmaydi.

### Mashq: eng kam devor buzish

Grid'dagi masala yuqoridagi texnikaning to'g'ridan-to'g'ri qo'llanishi: katakka o'tish narxi nishon katak turiga bog'liq. Starter oddiy BFS ishlatadi, shuning uchun uzunroq, lekin devori kam yo'lni topa olmaydi.

```ts run
function minWalls(grid: string[]): number {
  const R = grid.length;
  const C = grid[0].length;
  const walls: number[] = new Array(R * C).fill(-1);
  const queue: number[] = [0];
  walls[0] = 0;
  // Oddiy BFS: kiritilgan tugun qayta ko'rilmaydi, devor soni yo'l bo'yicha yig'iladi
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    const r = Math.floor(cur / C);
    const c = cur % C;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;
      const next = nr * C + nc;
      if (walls[next] !== -1) continue;
      walls[next] = walls[cur] + (grid[nr][nc] === "#" ? 1 : 0);
      queue.push(next);
    }
  }
  return walls[R * C - 1];
}

console.log(minWalls([".#.", "##.", "..."]));
```

```ts test
check("misol: bitta devor", () => minWalls([".#.", "##.", "..."]) === 1);
check("devorsiz grid", () => minWalls(["...", "...", "..."]) === 0);
check("faqat devor orqali yo'l", () => minWalls([".##", "###", "##."]) === 3);
check("bitta katak", () => minWalls(["."]) === 0);
check("uzun lekin devorsiz aylanma yo'l", () => minWalls([".#...", ".#.#.", ".#.#.", "...#."]) === 0);
check("tasodifiy kichik gridlar (sekin etalon bilan)", () => {
  function ref(grid: string[]): number {
    const R = grid.length;
    const C = grid[0].length;
    const d: number[][] = grid.map((row) => row.split("").map(() => Infinity));
    d[0][0] = 0;
    let changed = true;
    while (changed) {
      changed = false;
      for (let r = 0; r < R; r++) {
        for (let c = 0; c < C; c++) {
          for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;
            const cost = grid[nr][nc] === "#" ? 1 : 0;
            if (d[r][c] + cost < d[nr][nc]) {
              d[nr][nc] = d[r][c] + cost;
              changed = true;
            }
          }
        }
      }
    }
    return d[R - 1][C - 1];
  }
  let seed = 777;
  const rand = (m: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor(seed / 65536) % m;
  };
  for (let t = 0; t < 60; t++) {
    const R = 1 + rand(7);
    const C = 1 + rand(7);
    const grid: string[] = [];
    for (let r = 0; r < R; r++) {
      let row = "";
      for (let c = 0; c < C; c++) row += rand(10) < 4 ? "#" : ".";
      grid.push(row);
    }
    grid[0] = "." + grid[0].slice(1);
    grid[R - 1] = grid[R - 1].slice(0, C - 1) + ".";
    if (minWalls(grid) !== ref(grid)) return false;
  }
  return true;
});
check("500 x 500 grid, tez", () => {
  const R = 500;
  const rows: string[] = [];
  for (let r = 0; r < R; r++) rows.push(r % 2 === 1 ? "#".repeat(499) + "." : ".".repeat(500));
  return minWalls(rows) === 0;
});
```

## Qachon qo'llamaslik kerak

- **Vaznlar 0 va 1 dan boshqa bo'lsa.** 0-1 BFS faqat ikki xil vaznga mos. Vaznlar kichik butun sonlar bo'lsa (0 dan K gacha) K + 1 ta navbatli umumlashtirish (Dial algoritmi) bor, lekin odatda Dijkstra oddiyroq. Katta yoki kasr vaznlar uchun Dijkstra (58-dars).
- **Manfiy vazn.** 0-1 BFS ham Dijkstra kabi manfiy qirrani ko'tarmaydi, Bellman-Ford (59-dars) kerak.
- **A* uchun yaxshi evristika yo'q.** Evristika maqsadgacha masofani yaxshi baholay olmasa (graf geometriyasi yo'q, vazn tasodifiy), A* Dijkstra'dan farq qilmaydi va qo'shimcha hisob beradi. Abstrakt graflarda ko'pincha evristika topilmaydi.
- **Optimallik muhim, evristika admissible emas.** Oshirilgan evristika tezlashtiradi, lekin yo'l optimal bo'lmasligi mumkin (darsdagi 52 o'rniga 64). Kafolat kerak bo'lsa, h oshirib yubormasligini isbotlang.
- **Ko'p maqsad yoki "hammaga masofa".** A* bitta maqsad uchun. Hamma tugunlargacha masofa kerak bo'lsa oddiy Dijkstra/0-1 BFS.
- **Xotira cheklangan, graf juda katta.** A* heap va g massivini saqlaydi. Bunday holda IDA* (iterativ chuqurlashtirish) kabi variantlar bor, lekin ular bu kursdan tashqarida.

## Intervyuda

0-1 BFS tanib olish belgisi: "ba'zi harakatlar bepul, ba'zilari 1 turadi", "eng kam buzish/aylantirish/almashtirish soni", "yo'nalishni o'zgartirish narxi 1, yo'nalish bo'yicha yurish 0". Tez-tez uchraydigan masalalar: "Minimum Obstacle Removal to Reach Corner", "Minimum Cost to Make at Least One Valid Path in a Grid" (strelkalar bo'yicha yurish bepul, o'zgartirish 1). Holat ko'pincha (katak) dan boshqa narsani o'z ichiga oladi (masalan, (katak, yo'nalish)), bu holda graf tugunlari holatlar bo'ladi.

A* intervyuda deyarli kod sifatida so'ralmaydi, lekin "navigatsiya, o'yin AI" kontekstida so'raladi. Intervyuchi "A* Dijkstra'dan nimasi bilan farq qiladi", "qachon optimal" deb so'rashi mumkin: javob: f = g + h, h = 0 da Dijkstra, admissible h bilan optimal, consistent h bilan har tugun bir marta.

Ko'p qilinadigan xatolar: 0-qirrani deque oxiriga qo'yish (tartib buziladi); deque'dagi eski nusxalarni ham qayta ishlab, relax shartisiz yangilash; BFS'ning "birinchi ko'rganda belgilash" qoidasini 0-1 BFS'ga olib o'tish; A* da heap'dan chiqarilgan tugunni yopilgan deb belgilamasdan qayta ishlash; sakkiz yo'nalishda Manhattan masofasini ishlatish.

## Xulosa

- Qirra vazni 0 yoki 1 bo'lganda oddiy BFS xato, Dijkstra to'g'ri lekin heap uchun log V ortiqcha. 0-1 BFS deque bilan O(V + E).
- 0 vazndagi qirra bo'yicha tugun deque boshiga, 1 vazndagi qirra bo'yicha oxiriga qo'shiladi; deque'da masofalar doim kamaymaydigan tartibda va faqat d, d + 1 qiymatlarda.
- A* tugunni `f = g + h` bo'yicha tanlaydi. h = 0 bo'lsa Dijkstra, yaxshi evristika qidiruvni maqsad tomonga yo'naltiradi.
- Admissible evristika (haqiqiy masofadan oshmaydi) optimal yo'lni kafolatlaydi; consistent bo'lsa har tugun bir marta kengaytiriladi. Grid'da to'rt yo'nalishda Manhattan masofasi consistent.
- h ni oshirsak tezroq, lekin yo'l optimal bo'lmasligi mumkin (weighted A*).
- Qirra vazni boshqa bo'lsa Dijkstra, manfiy bo'lsa Bellman-Ford.
