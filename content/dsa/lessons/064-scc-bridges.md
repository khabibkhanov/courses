---
n: 64
slug: scc-bridges
title: "Kuchli bog'langan komponentlar, ko'priklar va artikulyatsiya nuqtalari"
summary: "DFS'dagi kirish vaqti (tin) va low-link qiymati bilan uchta masala: yo'naltirilmagan grafda ko'priklar va artikulyatsiya nuqtalari, yo'naltirilgan grafda kuchli bog'langan komponentlar (Tarjan), kondensatsiya DAG'i. Shartlar isboti, parallel qirralar va rekursiya chuqurligi."
duration: 60
sources:
  - id: tarjan-dfs
    note: "Original maqola: DFS asosida ikki bog'langan komponentlar, kuchli bog'langan komponentlar va artikulyatsiya nuqtalarini chiziqli vaqtda topish"
  - id: clrs
    note: "Graflar bobi: kuchli bog'langan komponentlar (Kosaraju tipidagi ikki o'tishli algoritm, kondensatsiya grafi) va DFS'da qirralar tasnifi"
  - id: cp-algo
    note: "Ko'priklarni va artikulyatsiya nuqtalarini topish maqolalari (tin va low), shuningdek kuchli bog'langan komponentlar va kondensatsiya grafi maqolasi"
quiz:
  - q: "Yo'naltirilmagan grafda DFS daraxti (u, v) qirrasi uchun (u ota, v bola) low[v] > tin[u] bo'lsa nima deyish mumkin?"
    options:
      - "u artikulyatsiya nuqtasi, ammo (u, v) qirrasi ko'prik emas"
      - "(u, v) qirrasi ko'prik: uni o'chirib tashlasak, graf ajraladi"
      - "Graf bipartite: (u, v) atrofida toq uzunlikdagi sikl yo'q"
      - "v sub-daraxtidan u ning ajdodiga back qirra bor"
    answer: 1
    explain: "low[v] > tin[u] degani v ning sub-daraxtidan u ga ham, undan yuqoriga ham tin <= tin[u] bo'lgan tugunga orqaga (back) qirra yo'q. (u, v) olib tashlansa sub-daraxt ajralib qoladi: ko'prik. Ko'prik uchun qat'iy tengsizlik (>) kerak: low[v] = tin[u] bo'lsa v sub-daraxti u ga orqa qirra bilan qaytadi va qirra ko'prik emas (u esa artikulyatsiya nuqtasi bo'lishi mumkin, ikkinchi shart bilan)."
  - q: "Artikulyatsiya nuqtasi tekshiruvi: root bo'lmagan u uchun qaysi shart to'g'ri, va root uchun?"
    options:
      - "Root emas: biror bolasida low[v] >= tin[u] bo'lsa. Root: kamida ikki bola"
      - "Root emas: biror bolada low[v] > tin[u]. Root: kamida bitta bola"
      - "Root emas: tin[u] = low[u] bo'lsa. Root: hech qachon bunday nuqta emas"
      - "Root emas: biror bolada low[v] < tin[u]. Root: kamida ikkita back qirra"
    answer: 0
    explain: "Root bo'lmagan u uchun bola sub-daraxti u dan yuqoriga o'tolmasa (low[v] >= tin[u], tenglik ham ketadi: u ga qaytish u olib tashlansa baribir yo'q), u olib tashlanganda sub-daraxt ajraladi. Bu ko'prik sharti (>) dan yengilroq. Root'da orqaga qaytadigan ajdod yo'q, shuning uchun u faqat bolalari sub-daraxtlari bir-biri bilan bog'lanmasa (kamida ikki bola) kesadi."
  - q: "Yo'naltirilmagan grafda DFS bajarilganda nega faqat daraxt va orqaga (back) qirralar bo'ladi, cross qirra yo'q?"
    options:
      - "Chunki yo'naltirilmagan grafda DFS o'tadigan qism aslida daraxt bo'ladi"
      - "Chunki DFS har qirrani bir marta ko'radi, cross uchun ikki marta kerak"
      - "Chunki cross qirra BFS turi, DFS stekka asoslangani uchun uni yaratmaydi"
      - "Chunki birinchi ochilgan uch tugamasdan oldin ikkinchisi kashf etiladi"
    answer: 3
    explain: "Yo'naltirilmagan qirra ikkala tomondan o'tiladi. Biri avval ochilsa, ikkinchisi birinchisi tugamasdan oldin kashf etilishi shart (aks holda birinchi tugab qirrani ko'rmagan bo'lardi). Demak ikkalasi ajdod-avlod. Yo'naltirilgan grafda bu emas, u yerda cross qirralar bor, shuning uchun Tarjan SCC'da stekda turish tekshiruvi kerak."
  - q: "Tarjan SCC algoritmida low[u] = min(low[u], tin[v]) yangilanishi faqat v hali stekda turgan bo'lsa bajariladi. Nega?"
    options:
      - "Samaradorlik uchun: tekshiruv olib tashlansa ham natija o'zgarmaydi"
      - "Chunki stekda bo'lmagan tugunlar hali kashf etilmagan, tin qiymati yo'q"
      - "Stekdan chiqqan v yopilgan boshqa SCC'da: undan u ga qaytib bo'lmaydi"
      - "Chunki cross qirralar stekda yo'q tugunlarga boradi va tin[v] ni buzadi"
    answer: 2
    explain: "Yopilgan (stekdan chiqarilgan) komponent boshqa SCC'ga tegishli: undan u ga yo'l yo'q, aks holda u ham o'sha komponentda bo'lardi. Unga qirra bor bo'lsa ham u kuchli bog'lanish hosil qilmaydi. Tekshiruvni olib tashlasak low qiymatlar noto'g'ri kichrayadi va alohida komponentlar birlashadi, ya'ni bu shunchaki samaradorlik masalasi emas: natija o'zgaradi."
  - q: "Ko'priklarni topishda ota tugunga qaytuvchi qirrani 'v === parent' bilan o'tkazib yuborsak, qaysi graf uchun xato bo'ladi?"
    options:
      - "Ikki tugun orasida parallel qirralari bor graf"
      - "Uchta tugunni halqa qilib bog'lagan uchburchak graf"
      - "Uchlari bir marta ulangan uzun yo'l (zanjir) ko'rinishidagi graf"
      - "Markazga ko'p barg ulangan yulduz ko'rinishidagi graf"
    answer: 0
    explain: "Parallel qirralar bo'lsa ota-bola orasida ikkinchi qirra orqali ham qaytish mumkin, shuning uchun u ko'prik emas. 'v === parent' tekshiruvi ikkala qirrani ham o'tkazib yuboradi, low[v] ota tin ini ko'rmaydi va qirra xato ko'prik bo'lib chiqadi. To'g'ri yo'l: o'tkazib yuboriladigan qirra identifikatori (id), tugun emas. Oddiy graflarda (uchburchak, yo'l, yulduz) farq yo'q."
  - q: "Tarjan SCC algoritmi komponentlarni topgan tartib kondensatsiya DAG'ida qanday?"
    options:
      - "Topologik tartibda: birinchi topilgani qolgan hammasidan oldin turadi"
      - "Teskari topologik tartibda: birinchi topilgan komponent har doim sink bo'ladi"
      - "Komponent hajmi bo'yicha: kichik komponentlar stekdan oldin chiqib ketadi"
      - "Qonuniyat yo'q: tartib DFS boshlangan tugunlarga qarab o'zgaradi"
    answer: 1
    explain: "Komponent yopilganda (low[u] == tin[u]) uning hamma chiquvchi qirralari allaqachon yopilgan yoki shu komponent ichida: aks holda DFS yana bir komponentni qamrab olgan bo'lardi. Demak birinchi topilgan komponent sink, keyingilar faqat oldin topilganlarga qirra chiqaradi: teskari topologik tartib. Shuning uchun topologik tartib kerak bo'lsa, topilgan ro'yxatni teskari aylantiriladi."
task:
  title: "Hammaga yetkaza oladigan serverlar"
  prompt: |
    n ta server (0 dan n - 1 gacha) va yo'naltirilgan aloqalar `links` berilgan: `[u, v]` - u server v ga to'g'ridan-to'g'ri xabar yubora oladi. Xabar zanjir orqali ham uzatiladi. Server u **hammaga yetkazuvchi** deyiladi, agar undan boshlab har bir serverga (o'ziga ham) yo'l bor bo'lsa. Hammaga yetkazuvchi serverlar sonini qaytaradigan `broadcastCount(n, links)` funksiyasini yozing. Bunday server bo'lmasa `0`.

    Diqqat: kirishi nol bo'lgan tugunlarni sanash yetmaydi. Hammaga yetkazuvchilar orasida sikl ichidagi serverlar bo'lishi mumkin (ularga ham kirish bor). Starter shunday xato qiladi.

    Cheklovlar: 1 <= n <= 100 000, 0 <= links.length <= 200 000. O'z-o'ziga qirra va parallel qirralar bo'lishi mumkin.

    Misollar:
    - n = 3, links = [[0,1],[1,2],[2,0]] -> `3` (har bir server hammaga yetadi)
    - n = 3, links = [[0,1],[1,2]] -> `1` (faqat 0)
    - n = 3, links = [[0,2],[1,2]] -> `0` (0 va 1 bir-biriga yetmaydi)
    - n = 4, links = [[0,1],[1,0],[1,2],[2,3]] -> `2` (0 va 1)
  lang: ts
  starter: |
    function broadcastCount(n: number, links: [number, number][]): number {
      // Kirishi nol bo'lgan tugunlarni sanaydi
      const indeg: number[] = new Array(n).fill(0);
      for (const [u, v] of links) if (u !== v) indeg[v]++;
      let sources = 0;
      for (let i = 0; i < n; i++) if (indeg[i] === 0) sources++;
      return sources === 1 ? 1 : 0;
    }

    console.log(broadcastCount(4, [[0, 1], [1, 0], [1, 2], [2, 3]]));
  solution: |
    function broadcastCount(n: number, links: [number, number][]): number {
      const adj: number[][] = Array.from({ length: n }, () => []);
      for (const [u, v] of links) adj[u].push(v);

      // Iterativ Tarjan: rekursiyasiz, n = 100 000 uchun xavfsiz
      const tin: number[] = new Array(n).fill(-1);
      const low: number[] = new Array(n).fill(0);
      const onStack: boolean[] = new Array(n).fill(false);
      const comp: number[] = new Array(n).fill(-1);
      const next: number[] = new Array(n).fill(0);
      const stack: number[] = [];
      const compSize: number[] = [];
      let timer = 0;

      for (let s = 0; s < n; s++) {
        if (tin[s] !== -1) continue;
        const call: number[] = [s];
        tin[s] = low[s] = timer++;
        stack.push(s);
        onStack[s] = true;
        while (call.length > 0) {
          const u = call[call.length - 1];
          if (next[u] < adj[u].length) {
            const v = adj[u][next[u]++];
            if (tin[v] === -1) {
              tin[v] = low[v] = timer++;
              stack.push(v);
              onStack[v] = true;
              call.push(v);
            } else if (onStack[v]) {
              low[u] = Math.min(low[u], tin[v]);
            }
          } else {
            call.pop();
            if (low[u] === tin[u]) {
              const id = compSize.length;
              let size = 0;
              for (;;) {
                const w = stack.pop()!;
                onStack[w] = false;
                comp[w] = id;
                size++;
                if (w === u) break;
              }
              compSize.push(size);
            }
            if (call.length > 0) {
              const p = call[call.length - 1];
              low[p] = Math.min(low[p], low[u]);
            }
          }
        }
      }

      // Kondensatsiya: komponentlar kirish darajasi
      const inDeg: number[] = new Array(compSize.length).fill(0);
      for (const [u, v] of links) if (comp[u] !== comp[v]) inDeg[comp[v]]++;
      let sourceComp = -1;
      let sourceCount = 0;
      for (let c = 0; c < compSize.length; c++) {
        if (inDeg[c] === 0) {
          sourceCount++;
          sourceComp = c;
        }
      }
      // Yagona manba komponent hammaga yetadi (DAG'da har tugun manbadan yetib boriladi)
      return sourceCount === 1 ? compSize[sourceComp] : 0;
    }

    console.log(broadcastCount(4, [[0, 1], [1, 0], [1, 2], [2, 3]]));
  solutionNotes: |
    - G'oya: kuchli bog'langan komponentlarni topib, kondensatsiya DAG'ini olamiz. DAG da kirishi nol bo'lgan komponent (manba) bo'ladi. Aniq bitta manba komponent bo'lsa, undan hamma komponentga yo'l bor (DAG ning har tugunida kirish yo'li manbagacha olib boradi) va faqat o'sha komponentning serverlari hammaga yetkazuvchi. Manba bir nechta bo'lsa hech qaysi server hammaga yetmaydi.
    - Nega faqat manba komponent: boshqa komponentga kiruvchi qirra bor, demak uning serverlariga manba komponent tomondan yo'l bor, lekin teskari yo'l yo'q (aks holda ular bitta komponent bo'lardi), shuning uchun u manbaga yeta olmaydi.
    - Tarjan SCC iterativ yozilgan: `call` - qo'lda yuritilgan chaqiruvlar steki, `next[u]` - u uchun keyingi ko'riladigan qirra.
    - Murakkablik: vaqt O(V + E), xotira O(V + E).
    - Starter xatosi: nol kirishli tugunlarni sanaydi. Sikl ichidagi manba komponentda (masalan 0 va 1 bir-biriga yetadi) kirish hech qachon nol bo'lmaydi.
  checklist:
    - "Kuchli bog'langan komponentlar topiladi"
    - "Kondensatsiya DAG'ida kirishi nol komponentlar sanaladi"
    - "Yagona manba komponentning hajmi qaytariladi, aks holda 0"
    - "Bir tugunli graf va qirrasiz graf to'g'ri ishlanadi"
    - "n = 100 000 da rekursiyasiz ishlaydi"
---

## Muammo

Ma'lumot markazida n ta server va kabel tarmog'i bor. Savol uch xil:

1. Qaysi **kabel** uzilsa tarmoq ikki qismga bo'linib qoladi? (yagona nosoz nuqta)
2. Qaysi **server** o'chsa tarmoq bo'linadi?
3. Mikroservislar bir-birini chaqiradigan **yo'naltirilgan** tarmoqda qaysi servislar bir-biriga o'zaro bog'liq (siklik bog'liqlik), ya'ni guruh sifatida birga ishga tushishi kerak?

Birinchi ikki savol uchun sodda yechim: har qirrani (yoki tugunni) olib tashlab, graf hali bog'langanmi DFS bilan tekshiramiz. Narxini va kichik misolda natijani ko'ramiz:

```ts run
type Edge = [number, number];

function components(n: number, edges: Edge[], skip: number): number {
  const adj: number[][] = Array.from({ length: n }, () => []);
  edges.forEach(([u, v], i) => {
    if (i === skip) return;
    adj[u].push(v);
    adj[v].push(u);
  });
  const seen: boolean[] = new Array(n).fill(false);
  let count = 0;
  for (let s = 0; s < n; s++) {
    if (seen[s]) continue;
    count++;
    const stack = [s];
    seen[s] = true;
    while (stack.length > 0) {
      const u = stack.pop()!;
      for (const v of adj[u]) {
        if (!seen[v]) {
          seen[v] = true;
          stack.push(v);
        }
      }
    }
  }
  return count;
}

// 0-1-2 uchburchak, 2-3 qirra, 3-4-5 uchburchak, 5-6 qirra
const edges: Edge[] = [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 3], [5, 6]];
const base = components(7, edges, -1);
const bridges: Edge[] = [];
edges.forEach((e, i) => {
  if (components(7, edges, i) > base) bridges.push(e);
});
console.log("ko'priklar:", JSON.stringify(bridges));
const n = 100000;
const m = 200000;
console.log("n=100000, m=200000: amallar ~", m * (n + m));
```

```text
ko'priklar: [[2,3],[5,6]]
n=100000, m=200000: amallar ~ 60000000000
```

Kichik grafda natija to'g'ri: (2, 3) va (5, 6) qirralari ko'prik. Lekin har qirra uchun O(V + E) DFS: jami O(E * (V + E)). n = 10^5, m = 2 * 10^5 da bu 6 * 10^10, soniyalar emas, daqiqalar. Yaxshi yechim bitta DFS'da hammasini topadi, O(V + E). Uchinchi savol yo'naltirilgan graf uchun va u ham xuddi shu g'oyaga tayanadi.

## Asosiy g'oya

### DFS'da tin va low

54-darsdagi DFS'ni eslaymiz. Har tugun uchun ikkita son saqlaymiz:

- `tin[u]` - kirish vaqti: DFS u ga necha-nchi bo'lib kirdi (0, 1, 2, ...).
- `low[u]` - u ning sub-daraxtidan (u va uning avlodlaridan) daraxt qirralari bo'ylab yurib, **ko'pi bilan bitta orqaga (back) qirra** bilan yetib borish mumkin bo'lgan eng kichik `tin`.

Yo'naltirilmagan grafda DFS faqat ikki turdagi qirrani hosil qiladi: **daraxt qirrasi** (yangi tugunga o'tish) va **orqaga qirra** (ajdodga qaytish). Bu cross qirra yo'qligidan: u va v qo'shni bo'lsa, biri tugamasdan ikkinchisi kashf etiladi, shuning uchun ular ajdod va avlod.

`low` quyidagicha hisoblanadi. `low[u] = tin[u]` dan boshlab:

- orqaga qirra (u, w) uchun: `low[u] = min(low[u], tin[w])`;
- bola v (daraxt qirrasi) tugagach: `low[u] = min(low[u], low[v])`.

### Ko'prik sharti

Daraxt qirrasi (u, v), u ota. Sub-daraxt(v) dan u gacha yoki undan yuqoriga orqaga qirra bo'lsa, (u, v) olib tashlanganda ham sub-daraxt grafning qolgan qismiga bog'langan qoladi. Bo'lmasa, sub-daraxt ajralib qoladi. "Orqaga qirra u yoki yuqoriga boradi" ya'ni `low[v] <= tin[u]`. Shuning uchun

**(u, v) ko'prik  <=>  `low[v] > tin[u]`.**

Faqat daraxt qirralari ko'prik bo'lishi mumkin: orqaga qirra har doim sikl ichida.

### Artikulyatsiya nuqtasi sharti

Tugun u artikulyatsiya nuqtasi (cut vertex), agar uni olib tashlaganda komponentlar soni oshsa.

- **Root bo'lmagan u:** biror bola v da `low[v] >= tin[u]`. Sub-daraxt(v) u dan yuqoriga o'tolmaydi (u ga qaytishi mumkin, lekin u olib tashlansa u ham yo'q), demak u ketsa sub-daraxt ajraladi. Ko'prik shartidan farqi: tenglik ham mos (`>=`).
- **Root:** DFS daraxtida kamida **ikki** bola bo'lsa. Root'ning bolalari sub-daraxtlari orasida cross qirra yo'q (yuqorida ko'rdik), shuning uchun root ketsa ular bir-biridan ajraladi. Bitta bolali root esa artikulyatsiya nuqtasi emas.

### Qo'lda bajarish

Yuqoridagi graf: ikki uchburchak (0-1-2 va 3-4-5), ularni (2, 3) bog'laydi, 5 ga yana 6 osilib turibdi.

```mermaid
graph LR
    N0["0"] --- N1["1"]
    N1 --- N2["2"]
    N2 --- N0
    N2 --- N3["3"]
    N3 --- N4["4"]
    N4 --- N5["5"]
    N5 --- N3
    N5 --- N6["6"]
```

DFS 0 dan boshlanadi, qo'shnilar kiritilgan tartibda. Jadval har tugunning `tin` va `low` qiymatini beradi (kod keyingi bo'limda):

| Tugun | tin | low | izoh |
|---|---|---|---|
| 0 | 0 | 0 | root |
| 1 | 1 | 0 | 2 orqali 0 ga orqaga qirra (2, 0) |
| 2 | 2 | 0 | (2, 0) orqaga qirra |
| 3 | 3 | 3 | sub-daraxtidan orqaga qirra yo'q |
| 4 | 4 | 3 | (5, 3) orqali 3 ga yetadi |
| 5 | 5 | 3 | (5, 3) orqaga qirra |
| 6 | 6 | 6 | barg, orqaga qirra yo'q |

Tekshiramiz. (2, 3): low[3] = 3 > tin[2] = 2: **ko'prik**. (5, 6): low[6] = 6 > tin[5] = 5: ko'prik. (1, 2): low[2] = 0 <= tin[1] = 1: emas. (0, 1): low[1] = 0 <= tin[0] = 0: emas. Artikulyatsiya nuqtalari: 2 (bola 3, low[3] = 3 >= tin[2] = 2), 3 (bola 4, low[4] = 3 >= tin[3] = 3), 5 (bola 6, low[6] = 6 >= tin[5] = 5). 0 root va uning bitta bolasi (1) bor, shuning uchun u emas. 1 uchun bola 2 da low[2] = 0 < tin[1] = 1: emas.

## Chuqurroq: nozik joylar va yo'naltirilgan graf

### Parallel qirralar

Ota tugunga qaytuvchi qirrani o'tkazib yuborish kerak (aks holda har daraxt qirrasi "orqaga qirra" bo'lib ko'rinadi va low har doim tin ning o'ziga yetadi). Lekin o'tkazib yuboriladigan **tugun emas, qirraning identifikatori** bo'lishi shart: ota va bola orasida ikkita parallel qirra bo'lsa, ikkinchisi orqaga qirra bo'lib hisoblanadi va ko'prik emas. Kodda har qirraga id beramiz.

### Rekursiya chuqurligi

Quyidagi kodlar DFS'ni rekursiv yozadi: tushunish uchun qulay. Chuqur zanjir shaklidagi grafda (10^5 tugun) JS stekni to'ldiradi (odatda bir necha o'n ming chaqiruvdan keyin). Ishlab chiqarish kodida stekni qo'lda yuritiladigan iterativ variant kerak (mashq yechimida shunday qilingan).

### Ikki qirrali bog'langan komponentlar

Hamma ko'prikni olib tashlasak, graf **2-qirrali bog'langan komponentlarga** bo'linadi: ularning ichida har ikki tugun orasida kamida ikkita qirra bo'yicha mos kelmaydigan yo'l bor. Komponentlarni tugun, ko'priklarni qirra qilsak, daraxt (ko'priklar daraxti) chiqadi. Tarmoq ishonchliligini rejalashtirishda shu daraxt ishlatiladi: undan qaysi qirralarni ikkilantirish kerakligi ko'rinadi.

### Yo'naltirilgan graf: SCC

Yo'naltirilgan grafda u va v **kuchli bog'langan**, agar u dan v ga ham, v dan u ga ham yo'l bor. Bu ekvivalentlik munosabati, shuning uchun tugunlar **kuchli bog'langan komponentlarga (SCC)** bo'linadi. Hamma komponentni bittadan tugunga siqsak, **kondensatsiya** grafi chiqadi: u har doim DAG (sikl bo'lsa, o'sha sikl bitta komponent bo'lardi). Shunda siklik bog'liq servislarni guruhlab, guruhlar orasida topologik tartib (56-dars) qurish va DAG'da DP qilish mumkin.

**Tarjan algoritmi.** Bitta DFS, yana `tin` va `low`, yana **stek** (hozirgi tugunlar yo'li emas, hali komponentga biriktirilmagan tugunlar). Tugun kashf etilganda stekka tushadi. Qirra (u, v) uchun:

- v rangsiz bo'lsa: DFS(v), keyin `low[u] = min(low[u], low[v])`;
- v hali **stekda** bo'lsa: `low[u] = min(low[u], tin[v])`;
- v stekda bo'lmasa (komponenti allaqachon yopilgan): hech narsa qilmaymiz.

u dagi qirralar tugagach `low[u] == tin[u]` bo'lsa, u komponentning **ildizi**: u dan yuqoriga o'tib bo'lmaydi va stekdagi u dan keyingi hamma tugun u bilan bitta komponent. Stekdan u gachasini olamiz: bu bitta SCC.

**Nega stek tekshiruvi kerak.** Yopilgan komponentga boruvchi qirra (cross qirra) bor, lekin teskari yo'l yo'q (bo'lganida u ham o'sha komponentda bo'lardi). Bunday qirra bo'yicha `low` ni kamaytirsak, u ning komponenti noto'g'ri keng bo'ladi.

**Nega ildiz sharti to'g'ri.** `low[u] == tin[u]` bo'lsa, u sub-daraxtidagi hech qaysi tugun hali ochiq (stekdagi) tin < tin[u] tugunga qaytolmaydi: demak sub-daraxtning stekdagi qismi u dan tashqariga chiqmaydi va u dan keyingi hamma shu qismga kiradi, ular u ga yetadi (u ularni DFS orqali ochgan) va ular u ga qaytib yetadi (low bo'yicha). Aksincha, low[u] < tin[u] bo'lsa, u hali ochiq bo'lgan ajdodga yetadi, demak ajdod bilan bitta komponentda.

**Komponentlarning tartibi.** Komponent yopilganda uning hamma chiquvchi qirralari allaqachon yopilgan komponentlarga yoki shu komponentga olib boradi. Demak birinchi topilgan komponent sink, ular **teskari topologik tartibda** topiladi. Topologik tartib kerak bo'lsa, ro'yxat teskari aylantiriladi.

**Boshqa algoritm: Kosaraju.** DFS ikki marta: birinchisida tugash vaqti bo'yicha tartiblaymiz, ikkinchisida teskari graf bo'ylab shu tartibda aylanamiz; har bir DFS daraxti bitta SCC. Murakkablik ham O(V + E), kodi sodda, lekin graf va teskari graf kerak. Tarjan bitta o'tishda ishlaydi.

## Misol: ko'priklar va SCC

Birinchi kod yuqoridagi jadvalni va natijalarni hisoblaydi (qirra identifikatorlari bilan). Ikkinchi graf parallel qirralarni tekshiradi.

```ts run
type Edge = [number, number];

function analyze(n: number, edges: Edge[]) {
  const adj: [number, number][][] = Array.from({ length: n }, () => []); // [qo'shni, qirra id]
  edges.forEach(([u, v], id) => {
    adj[u].push([v, id]);
    adj[v].push([u, id]);
  });
  const tin: number[] = new Array(n).fill(-1);
  const low: number[] = new Array(n).fill(0);
  const bridges: number[] = [];
  const isCut: boolean[] = new Array(n).fill(false);
  let timer = 0;

  function dfs(u: number, parentEdge: number): void {
    tin[u] = low[u] = timer++;
    let children = 0;
    for (const [v, id] of adj[u]) {
      if (id === parentEdge) continue; // tugun emas, qirra bo'yicha o'tkazamiz
      if (tin[v] !== -1) {
        low[u] = Math.min(low[u], tin[v]); // orqaga qirra
      } else {
        dfs(v, id);
        children++;
        low[u] = Math.min(low[u], low[v]);
        if (low[v] > tin[u]) bridges.push(id);
        if (parentEdge !== -1 && low[v] >= tin[u]) isCut[u] = true;
      }
    }
    if (parentEdge === -1 && children >= 2) isCut[u] = true;
  }

  for (let s = 0; s < n; s++) if (tin[s] === -1) dfs(s, -1);
  const cuts: number[] = [];
  for (let i = 0; i < n; i++) if (isCut[i]) cuts.push(i);
  return { tin, low, bridges: bridges.sort((a, b) => a - b), cuts };
}

const edges: Edge[] = [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 3], [5, 6]];
const a = analyze(7, edges);
console.log("tin:", a.tin.join(" "));
console.log("low:", a.low.join(" "));
console.log("ko'priklar (id):", JSON.stringify(a.bridges), "=", JSON.stringify(a.bridges.map((i) => edges[i])));
console.log("artikulyatsiya nuqtalari:", JSON.stringify(a.cuts));

// Parallel qirra: 0-1 ikki marta, 1-2 bitta
const b = analyze(3, [[0, 1], [0, 1], [1, 2]]);
console.log("parallel: ko'priklar", JSON.stringify(b.bridges), "nuqtalar", JSON.stringify(b.cuts));
```

```text
tin: 0 1 2 3 4 5 6
low: 0 0 0 3 3 3 6
ko'priklar (id): [3,7] = [[2,3],[5,6]]
artikulyatsiya nuqtalari: [2,3,5]
parallel: ko'priklar [2] nuqtalar [1]
```

`tin` va `low` jadvalga mos. Ko'priklar 3 va 7 raqamli qirralar: (2, 3) va (5, 6). Artikulyatsiya nuqtalari 2, 3, 5. Ikkinchi graf: 0 va 1 orasidagi ikki qirra ko'prik emas (bittasi uzilsa ikkinchisi qoladi), faqat 1-2 qirra (id 2) ko'prik, 1 esa artikulyatsiya nuqtasi.

Endi yo'naltirilgan graf. Servislar: {0, 1, 2} aylana shaklida bir-birini chaqiradi, {3, 4, 5} ham, 2 dan 3 ga, 6 dan 5 va 7 ga chaqiruv bor.

```ts run
type Edge = [number, number];

function scc(n: number, edges: Edge[]) {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) adj[u].push(v);
  const tin: number[] = new Array(n).fill(-1);
  const low: number[] = new Array(n).fill(0);
  const onStack: boolean[] = new Array(n).fill(false);
  const comp: number[] = new Array(n).fill(-1);
  const stack: number[] = [];
  const found: number[][] = [];
  let timer = 0;

  function dfs(u: number): void {
    tin[u] = low[u] = timer++;
    stack.push(u);
    onStack[u] = true;
    for (const v of adj[u]) {
      if (tin[v] === -1) {
        dfs(v);
        low[u] = Math.min(low[u], low[v]);
      } else if (onStack[v]) {
        low[u] = Math.min(low[u], tin[v]);
      }
    }
    if (low[u] === tin[u]) {
      const members: number[] = [];
      for (;;) {
        const w = stack.pop()!;
        onStack[w] = false;
        comp[w] = found.length;
        members.push(w);
        if (w === u) break;
      }
      found.push(members.sort((x, y) => x - y));
    }
  }

  for (let s = 0; s < n; s++) if (tin[s] === -1) dfs(s);
  return { comp, found };
}

const edges: Edge[] = [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 3], [6, 5], [6, 7]];
const { comp, found } = scc(8, edges);
console.log("topilish tartibi:", JSON.stringify(found));

// Kondensatsiya qirralari (teskari topologik tartib: har qirra katta id dan kichik id ga)
const cond = new Set<string>();
for (const [u, v] of edges) if (comp[u] !== comp[v]) cond.add(`${comp[u]}->${comp[v]}`);
console.log("kondensatsiya qirralari:", JSON.stringify([...cond].sort()));
```

```text
topilish tartibi: [[3,4,5],[0,1,2],[7],[6]]
kondensatsiya qirralari: ["1->0","3->0","3->2"]
```

Birinchi topilgan komponent {3, 4, 5}: undan boshqa komponentga qirra chiqmaydi (sink). Keyin {0, 1, 2}, undan {3, 4, 5} ga qirra bor (2 -> 3). Oxirida 7 va 6 alohida komponentlar. Kondensatsiya qirralari hammasi katta id dan kichik id ga yo'nalgan: bu teskari topologik tartibning ko'rinishi.

### Mashq: hammaga yetkazuvchilar

Hammaga yetkazuvchi server SCC bilan hal qilinadi. Starter kirishi nol tugunlarni sanaydi va sikl ichidagi manba komponentni ko'rmaydi.

```ts run
function broadcastCount(n: number, links: [number, number][]): number {
  // Kirishi nol bo'lgan tugunlarni sanaydi
  const indeg: number[] = new Array(n).fill(0);
  for (const [u, v] of links) if (u !== v) indeg[v]++;
  let sources = 0;
  for (let i = 0; i < n; i++) if (indeg[i] === 0) sources++;
  return sources === 1 ? 1 : 0;
}

console.log(broadcastCount(4, [[0, 1], [1, 0], [1, 2], [2, 3]]));
```

```ts test
check("uch tugunli sikl", () => broadcastCount(3, [[0, 1], [1, 2], [2, 0]]) === 3);
check("zanjir DAG: faqat boshi", () => broadcastCount(3, [[0, 1], [1, 2]]) === 1);
check("ikkita manba", () => broadcastCount(3, [[0, 2], [1, 2]]) === 0);
check("sikl ichidagi manba va dum", () => broadcastCount(4, [[0, 1], [1, 0], [1, 2], [2, 3]]) === 2);
check("ikki alohida sikl", () => broadcastCount(4, [[0, 1], [1, 0], [2, 3], [3, 2]]) === 0);
check("qirrasiz bitta tugun", () => broadcastCount(1, []) === 1);
check("qirrasiz ikki tugun", () => broadcastCount(2, []) === 0);
check("o'z-o'ziga qirra e'tiborga olinmaydi", () => broadcastCount(2, [[0, 0], [0, 1]]) === 1);
check("katta halqa", () => {
  const n = 100000;
  const links: [number, number][] = [];
  for (let i = 0; i < n; i++) links.push([i, (i + 1) % n]);
  return broadcastCount(n, links) === n;
});
check("katta zanjir", () => {
  const n = 100000;
  const links: [number, number][] = [];
  for (let i = 0; i + 1 < n; i++) links.push([i, i + 1]);
  return broadcastCount(n, links) === 1;
});
```

## Qachon qo'llamaslik kerak

- **Faqat bog'lanishni bilish kerak, qayerda uzilishi emas.** Oddiy DFS/DSU (54, 57-darslar) yetadi. Low-link faqat uzilish nuqtalari uchun.
- **Ko'p marta o'zgaradigan tarmoq.** Qirralar qo'shilib-olib tashlansa, tin/low qayta hisoblanadi: O(V + E) har safar. Dinamik ko'priklar uchun maxsus tuzilmalar bor (kursdan tashqarida). Faqat qirra qo'shiladigan holda (online) ko'priklar DSU va daraxt bilan yuritiladi.
- **Yo'naltirilmagan grafda SCC.** Ma'nosiz: yo'naltirilmagan graf uchun SCC oddiy bog'langan komponent.
- **Ishonchlilik uchun faqat ko'prik topish yetmaydi.** Ko'prik yo'q tarmoq ham ikki qirra uzilsa bo'linishi mumkin. k ta uzilishga chidamlilik uchun qirra bog'langanligi (edge connectivity) va oqim (65-dars) kerak.
- **Rekursiv kodni chuqur grafda ishlatish.** 10^5 zanjirli grafda rekursiv DFS JS stekini to'ldiradi; iterativ yozing.
- **Ko'prik va artikulyatsiya nuqtasini aralashtirish.** Ko'prik - qirra, artikulyatsiya nuqtasi - tugun: shartlari har xil (`>` va `>=`), ikkalasini bitta shart bilan tekshirmang.

## Intervyuda

Tanib olish belgilari: "bitta qirra/tugun uzilsa bog'lanish buziladimi", "kritik ulanishlar", "o'zaro bog'liq guruhlar", "sikl ichidagi servislar", "bitta nuqtadan hammaga yetish". Klassik masalalar: "Critical Connections in a Network" (ko'priklar), "Find Critical and Pseudo-Critical Edges" (MST bilan), SCC bo'yicha "Course Schedule"ning kuchaytirilgan variantlari, 2-SAT (SCC bilan yechiladi, cp-algorithms'da bor), "Minimum number of edges to add to make graph strongly connected" (kondensatsiya manba va sinklari sonidan).

Ko'p qilinadigan xatolar: ko'prik uchun `>=` ishlatish (yoki artikulyatsiya uchun `>`); ota tugunni qirra id emas, tugun bo'yicha o'tkazish (parallel qirralarda xato); root uchun maxsus qoidani unutish (root'ni `low[v] >= tin[u]` bilan tekshirish uni har doim artikulyatsiya nuqtasi qiladi); Tarjan'da stekdagi-yo'qligini tekshirmaslik; bog'lanmagan grafda barcha tugunlardan DFS boshlamaslik; rekursiya chuqurligini hisobga olmaslik. Intervyuda `>` va `>=` farqi nima uchun degan savolga: "ko'prikda ota u ga qaytish ham yo'qni bildirishi shart, artikulyatsiyada u ga qaytish ham u o'chganda yo'qoladi".

## Xulosa

- `tin[u]` - kirish vaqti, `low[u]` - sub-daraxtdan bitta orqaga qirra bilan yetiladigan eng kichik tin. Bitta DFS, O(V + E).
- Daraxt qirrasi (u, v) ko'prik, agar `low[v] > tin[u]`. Root bo'lmagan u artikulyatsiya nuqtasi, agar biror bolada `low[v] >= tin[u]`; root uchun kamida ikki bola kerak.
- Parallel qirralarni to'g'ri ishlash uchun ota qirrani id bo'yicha o'tkazib yuboring.
- Yo'naltirilgan grafda kuchli bog'langan komponentlar (SCC): Tarjan bitta DFS va stek bilan; `low` faqat stekdagi tugunlar bo'yicha yangilanadi, `low[u] == tin[u]` komponent ildizi.
- Kondensatsiya grafi DAG; Tarjan komponentlarni teskari topologik tartibda topadi. Kosaraju ikki DFS bilan teng murakkablikka ega.
- Rekursiyani chuqur graflarda iterativ qiling; ko'prik va artikulyatsiya nuqtasi turli narsalar.
