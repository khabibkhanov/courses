---
n: 52
slug: graf-asoslari
title: "Graf asoslari: turlari va ifodalash"
summary: "Graf nima: tugunlar va qirralar, yo'nalishli va yo'nalishsiz, vaznli graflar, daraja, yo'l, sikl. Uch ifodalash usuli (edge list, adjacency matrix, adjacency list), ularning xotira va vaqt narxi, qo'shnilarni aylanishning V + E ga bog'liqligi, izolyatsiyalangan tugun va dublikat qirra kabi nozik joylar, teskari graf va CSR formati."
duration: 50
sources:
  - id: clrs
    note: "Elementary Graph Algorithms bobining boshi: graflarni adjacency list va adjacency matrix bilan ifodalash, ikkalasining xotira va vaqt taqqoslashi"
  - id: sedgewick
    note: "4.1 (Undirected Graphs) va 4.2 (Directed Graphs) bo'limlari: graf API'si, adjacency list asosidagi implementatsiya, daraja va teskari graf tushunchalari"
  - id: skiena
    note: "Graflar uchun ma'lumotlar tuzilmalari bo'limi: adjacency matrix va adjacency list ning kamchilik-afzalliklari, qaysi biri qachon tanlanishi"
quiz:
  - q: "Yo'nalishsiz graf: 50 000 tugun, 200 000 qirra. Adjacency list'ning ichki ro'yxatlarida jami nechta yozuv saqlanadi (har bir qirra ikkala uchidan yozilgan)?"
    options:
      - "200 000: har bir qirra ro'yxatlarda bir marta saqlanadi"
      - "400 000: har bir qirra ikkala uchida yoziladi (2E)"
      - "2 500 000 000: har juft tugun uchun bitta yozuv (V * V)"
      - "250 000: har bir qirra va har bir tugunga bittadan (V + E)"
    answer: 1
    explain: "Yo'nalishsiz qirra (u, v) ham u ning, ham v ning qo'shnilar ro'yxatiga kiradi, shuning uchun yozuvlar soni 2E = 400 000 (daraja yig'indisi). 200 000 javobi yo'nalishli graf uchun to'g'ri bo'lardi. 2 500 000 000 matritsa kataklari soni, 250 000 esa V + E: bu massivning o'zi va qirralar sonini aralashtirib yuboradi."
  - q: "Tugunlari 2000 ta, qirralari atigi 3000 ta graf adjacency matrix bilan saqlangan. Barcha tugunlarning qo'shnilarini bir marta aylanib chiqish (masalan BFS ichida) qancha ish talab qiladi?"
    options:
      - "Theta(V + E), ya'ni 5000 qadam atrofida: qirralar kam"
      - "Theta(E): matritsa faqat mavjud qirralarni ko'rsatib beradi"
      - "Theta(V * log V): har qatordan qo'shnilar binary search bilan"
      - "Theta(V^2) = 4 000 000: har tugun uchun butun qator ko'riladi"
    answer: 3
    explain: "Matritsada u ning qo'shnilarini topish uchun u qatoridagi V ta katakni tekshirish kerak, deg(u) qanchaligidan qat'i nazar. V ta tugun uchun V^2. Adjacency list'da esa faqat mavjud qo'shnilar ko'riladi: yig'indi 2E. Shuning uchun siyrak graflarda matritsa BFS/DFS ni sekinlashtiradi."
  - q: "Oddiy yo'nalishsiz grafda 6 ta tugunning darajalari 3, 3, 2, 2, 1 va noma'lum x. x uchun qaysi qiymat mumkin?"
    options:
      - "3: darajalar yig'indisi juft bo'lishi shart"
      - "2: yig'indi 13 chiqsa ham bo'ladi"
      - "4: eng katta darajadan yuqori bo'lsin"
      - "0: tugun izolyatsiyalangan bo'la oladi"
    answer: 0
    explain: "Daraja yig'indisi 2E, ya'ni juft (qo'l siqish lemmasi). 3 + 3 + 2 + 2 + 1 = 11, demak x toq bo'lishi kerak. Variantlardan faqat 3 toq. x = 2, 4 yoki 0 bo'lsa yig'indi 13, 15 yoki 11 (toq) chiqadi va E = yig'indi / 2 butun son bo'lmay qoladi."
  - q: "Kirish: n = 6 va qirralar ro'yxati [[0,1],[1,2],[3,4]]. Dastur adjacency list'ni uzunligini edge list'dagi eng katta tugun raqami + 1 deb oladi. Nima xato bo'ladi?"
    options:
      - "Hech narsa: tugun raqamlari baribir 0 dan 4 gacha, hammasi sig'adi"
      - "Qirralar soni noto'g'ri sanaladi: 5-tugun sabab bittasi yo'qoladi"
      - "5-tugun graf'da yo'qdek bo'lib qoladi: komponentlar 1 ga kam chiqadi"
      - "Dastur adjacency list'ni qura olmaydi: `push` chaqiruvida TypeError chiqadi"
    answer: 2
    explain: "Edge list izolyatsiyalangan tugunlarni saqlamaydi: ularda qirra yo'q. Tugunlar sonini alohida (n) berish kerak. Aks holda 5-tugun (tugunlar soni 6 o'rniga 5) yo'qoladi va unga murojaat massivdan tashqariga chiqadi yoki natija noto'g'ri bo'ladi. Qirralar soni esa o'zgarmaydi: uchala qirra ham ro'yxatga yoziladi."
  - q: "Qaysi vaziyatda adjacency matrix adjacency list'dan yaxshiroq tanlov?"
    options:
      - "Millionlab tugun bor va har birining o'nlab qo'shnisi bor"
      - "V = 500, E V^2 ga yaqin va 'qirra bormi?' so'rovi juda ko'p"
      - "Tugunlar soni oldindan noma'lum va ish davomida doim o'sib boradi"
      - "Faqat qo'shnilar aylanib chiqiladi, qirra bor-yo'qligi so'ralmaydi"
    answer: 1
    explain: "Zich grafda matritsa xotirasi (V^2) qirralar soniga teng tartibda, hasEdge esa O(1). Birinchi va to'rtinchi holat siyrak va aylanishga yo'naltirilgan, list yutadi. Uchinchi holatda matritsani o'stirish qimmat: har safar V^2 ni qayta qurish kerak."
  - q: "Yo'nalishsiz grafni adjacency list bilan to'ldiruvchi kod: for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }. Kirishda [2, 2] qirra (o'ziga halqa) bor. Natija qanday?"
    options:
      - "adj[2] da 2 bir marta paydo bo'ladi: u = v bo'lsa ikkinchi push takrorlanmaydi"
      - "Kod xato beradi: massivga o'z indeksining raqamini push qilib bo'lmaydi"
      - "adj[2] da 2 umuman yozilmaydi: destructuring bir xil ikki qiymatni tashlaydi"
      - "adj[2] da 2 ikki marta yoziladi: halqa darajaga 2 qo'shadi"
    answer: 3
    explain: "u = v bo'lganda ikkala push ham adj[2] ga tushadi, ro'yxatda 2 ikki marta bo'ladi. Yo'nalishsiz grafda halqa darajaga 2 qo'shadi, shuning uchun qo'l siqish lemmasi (yig'indi = 2E) saqlanadi. Agar masalada halqalar bo'lmasligi kafolatlanmasa, bu holatni ongli hal qiling: tashlab yuborish yoki bir marta saqlash ham mumkin, lekin tanlov dastur boshqa qismlari (daraja, komponent) bilan mos bo'lsin."
task:
  title: "Teskari graf"
  prompt: |
    Yo'nalishli graf n ta tugundan (0 dan n - 1 gacha) va qirralar ro'yxatidan iborat. Qirra `[u, v]` "u dan v ga yo'l bor" degani (masalan, u v ga havola beradi). Teskari grafni quring: har bir `[u, v]` qirra uchun teskari grafda `v -> u` qirra bo'lsin.

    `reverseGraph(n, edges)` uzunligi n bo'lgan `number[][]` qaytarsin: `result[v]` - v ga kiruvchi qirralarning boshlanish tugunlari (ya'ni `[u, v]` qirralardagi hamma u), o'sish tartibida saralangan. Takror qirralar (bir xil `[u, v]` ikki marta) ikki marta hisoblanadi. Qirrasi bo'lmagan tugun uchun bo'sh ro'yxat.

    Cheklovlar: 1 <= n <= 100 000, qirralar soni 300 000 gacha, 0 <= u, v < n (o'ziga halqa bo'lishi mumkin). Kirishni o'zgartirmang.

    Misollar:
    - n = 4, edges = [[0,1],[2,1],[1,3]] -> `[[],[0,2],[],[1]]`
    - n = 3, edges = [] -> `[[],[],[]]`
    - n = 2, edges = [[1,1],[0,1],[0,1]] -> `[[],[0,0,1]]`
  lang: ts
  starter: |
    function reverseGraph(n: number, edges: [number, number][]): number[][] {
      const result: number[][] = Array.from({ length: n }, () => []);
      for (const [u, v] of edges) {
        // Hozir to'g'ri yo'nalishdagi ro'yxat quriladi
        result[u].push(v);
      }
      for (const list of result) list.sort((a, b) => a - b);
      return result;
    }

    console.log(JSON.stringify(reverseGraph(4, [[0, 1], [2, 1], [1, 3]])));
  solution: |
    function reverseGraph(n: number, edges: [number, number][]): number[][] {
      const result: number[][] = Array.from({ length: n }, () => []);
      for (const [u, v] of edges) {
        // [u, v] qirrasi teskari grafda v dan u ga boradi
        result[v].push(u);
      }
      for (const list of result) list.sort((a, b) => a - b);
      return result;
    }

    console.log(JSON.stringify(reverseGraph(4, [[0, 1], [2, 1], [1, 3]])));
  solutionNotes: |
    - G'oya: har bir `[u, v]` uchun `result[v].push(u)`. Bu teskari adjacency list, qurish O(V + E).
    - Saralash: har bir ro'yxatni alohida saralaymiz, jami O(E log E) eng yomon holatda. Muqobil: qirralarni `u` bo'yicha o'sish tartibida aylansak, ro'yxatlar o'zi saralangan chiqadi (counting sort g'oyasi, 26-dars), lekin oddiy `sort` yetarli.
    - Nozik joy: `sort()` argumentsiz satr bo'yicha saralaydi (10 < 9), shuning uchun `(a, b) => a - b` kerak.
    - Starter xatosi: u to'g'ri yo'nalishdagi (forward) ro'yxatni quradi, ya'ni `result[u]` ga `v` ni qo'shadi. Teskari graf emas.
    - Xotira: O(V + E).
  checklist:
    - "Misol: [[0,1],[2,1],[1,3]] uchun [[],[0,2],[],[1]]"
    - "Qirra yo'q bo'lsa n ta bo'sh ro'yxat"
    - "Takror qirralar va o'ziga halqa ikki marta hisoblanadi"
    - "Ro'yxatlar son bo'yicha saralangan (10 dan keyin 9 emas)"
    - "n = 100 000 va 300 000 qirrada tez ishlaydi"
---

## Muammo

Ijtimoiy tarmoqda 100 000 foydalanuvchi va 500 000 ta do'stlik bor. Ikki savolga tez javob kerak: "A bilan B do'stmi?" va "A ning hamma do'stlari kim?". Do'stliklar `[[0, 1], [0, 2], ...]` kabi juftliklar ro'yxati bo'lib saqlansa, ikkala savol ham butun ro'yxatni ko'rib chiqishni talab qiladi: har so'rovga 500 000 qadam. Soniyasiga 1000 ta so'rov kelsa, bu soniyasiga yarim milliard taqqoslash.

Boshqa yondashuv: har bir foydalanuvchi juftligi uchun katak ajratamiz ("i va j do'stmi" jadvali). Bu jadvalda 100 000 * 100 000 katak bor.

```ts run
const users = 100000;
const friendships = 500000;

console.log("juftliklar ro'yxati, bitta so'rov:", friendships, "qadam");
console.log("jadval kataklari:", users * users);
console.log("jadval, 1 bayt/katak, GB:", (users * users) / 1e9);
console.log("har kimga qo'shnilar ro'yxati, yozuvlar:", 2 * friendships);
```

```text
juftliklar ro'yxati, bitta so'rov: 500000 qadam
jadval kataklari: 10000000000
jadval, 1 bayt/katak, GB: 10
har kimga qo'shnilar ro'yxati, yozuvlar: 1000000
```

Jadval 10 GB, ro'yxat esa bir million yozuv. Ikkinchi yondashuvda hamma do'stliklar bir million ta songa sig'adi va "A ning do'stlari" so'rovi faqat A ning do'stlari qadar ish qiladi. Bu uchta ifodalash usuli orasidagi tanlov, va u butun graf algoritmlarining tezligini belgilaydi.

Graflar faqat do'stlik emas. Paketlarning bog'liqligi (bu paket u paketga tayanadi), yo'l tarmog'i (chorraha va ko'chalar), veb-sahifalar va havolalar, vazifalar orasidagi tartib: hammasida "narsalar" va "ular orasidagi aloqalar" bor. 6-modul shu modelga bag'ishlangan. Bu dars asos: atamalar, uch ifodalash usuli, ularning narxi va nozik joylari. Keyingi darslarda BFS (53), DFS (54), topologik saralash (56) va eng qisqa yo'llar (58) shu ifodalash ustida quriladi.

## Asosiy g'oya

### Graf nima

Graf G = (V, E): V tugunlar (vertex, node) to'plami, E qirralar (edge) to'plami. Qirra ikki tugunni bog'laydi. Asosiy variantlar:

- **Yo'nalishsiz (undirected) graf.** Qirra {u, v} ikki tomonlama: do'stlik, ikki shahar orasidagi ikki tomonlama yo'l.
- **Yo'nalishli (directed) graf.** Qirra (u, v) faqat u dan v ga: "u v ga havola beradi", "u v ga bog'liq".
- **Vaznli (weighted) graf.** Har qirraga son biriktirilgan: masofa, narx, vaqt.

Asosiy atamalar:

- **Qo'shni (neighbor).** Qirra bilan bog'langan tugun. Yo'nalishli grafda u dan chiqadigan qirralarning uchlari u ning qo'shnilari hisoblanadi.
- **Daraja (degree).** Tugunga tegishli qirralar soni. Yo'nalishli grafda kiruvchi (in-degree) va chiquvchi (out-degree) darajalar alohida.
- **Yo'l (path).** Ketma-ket qirralar bilan bog'langan tugunlar ketma-ketligi. **Sikl (cycle)** - boshlanish va tugash tuguni bir xil yo'l.
- **Bog'langan (connected) graf.** Har ikki tugun orasida yo'l bor (yo'nalishsiz grafda).
- **DAG.** Siklsiz yo'nalishli graf (56-darsda batafsil).

Quyidagi diagramma kichik yo'nalishsiz grafni ko'rsatadi: 6 tugun, 5 qirra. Ikkinchi komponent yolg'iz 5-tugundan iborat.

```mermaid
graph LR
  0 --- 1
  0 --- 2
  1 --- 2
  1 --- 3
  3 --- 4
  5
```

Oddiy graf (simple graph) o'ziga halqa (u, u) va takror qirralarga ega emas. Bu darsda aksi aytilmasa, grafni oddiy deb olamiz, lekin real kirishda halqa va takror uchrashi mumkin: pastda bu holatlarni ko'ramiz.

Qirralar soni uchun chegara bor. Oddiy yo'nalishsiz grafda har bir tugun juftligi uchun ko'pi bilan bitta qirra: E <= V(V - 1) / 2. Yo'nalishli grafda ikki yo'nalish alohida: E <= V(V - 1). Qirralar soni shu chegaraga yaqin bo'lsa graf **zich (dense)**, V ga yaqin tartibda bo'lsa **siyrak (sparse)**. Real graflarning ko'pchiligi siyrak: foydalanuvchining do'stlari o'nlab, yuz minglab emas.

### Uchta ifodalash usuli

Bir xil grafni uch xil saqlash mumkin.

1. **Edge list.** Qirralar juftliklari ro'yxati: `[[0,1],[0,2],[1,2],[1,3],[3,4]]`. Qurish oson, xotira O(E). Lekin "u ning qo'shnilari" so'rovi butun ro'yxatni ko'radi.
2. **Adjacency matrix.** V x V jadval: `matrix[u][v] = 1`, agar qirra bor bo'lsa. Vaznli grafda 1 o'rniga vazn yoziladi. Xotira Theta(V^2).
3. **Adjacency list.** Har tugun uchun qo'shnilar ro'yxati: `adj[u]`. Xotira Theta(V + E).

Kuzatish: graf algoritmlarining deyarli hammasi "u tugunga yetdim, endi uning qo'shnilarini ko'raman" qadamini takrorlaydi. Shuning uchun qo'shnilarni tez berish asosiy talab. Adjacency list buni deg(u) qadamda bajaradi, matritsa esa har safar V ta katakni tekshiradi.

Quyidagi kod bir xil grafni uchala usulda quradi va to'rt amalni sinaydi.

```ts run
type Edge = [number, number];
const n = 6;
const edges: Edge[] = [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4]]; // 5-tugun yolg'iz

// adjacency matrix
const matrix: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
for (const [u, v] of edges) {
  matrix[u][v] = 1;
  matrix[v][u] = 1; // yo'nalishsiz: ikkala tomonga
}

// adjacency list
const adj: number[][] = Array.from({ length: n }, () => []);
for (const [u, v] of edges) {
  adj[u].push(v);
  adj[v].push(u);
}

console.log("matritsa:");
for (const row of matrix) console.log(row.join(" "));
console.log("ro'yxat:");
adj.forEach((list, u) => console.log((u + ": " + list.join(" ")).trimEnd()));

// 1) qirra bormi (0, 3)?
console.log("edge list:", edges.some(([a, b]) => (a === 0 && b === 3) || (a === 3 && b === 0)));
console.log("matritsa:", matrix[0][3] === 1);
console.log("ro'yxat:", adj[0].includes(3));

// 2) 1-tugunning qo'shnilari
const fromEdges: number[] = [];
for (const [a, b] of edges) {
  if (a === 1) fromEdges.push(b);
  else if (b === 1) fromEdges.push(a);
}
const fromMatrix: number[] = [];
for (let v = 0; v < n; v++) if (matrix[1][v] === 1) fromMatrix.push(v);
console.log("qo'shnilar:", fromEdges.join(" "), "|", fromMatrix.join(" "), "|", adj[1].join(" "));
```

```text
matritsa:
0 1 1 0 0 0
1 0 1 1 0 0
1 1 0 0 0 0
0 1 0 0 1 0
0 0 0 1 0 0
0 0 0 0 0 0
ro'yxat:
0: 1 2
1: 0 2 3
2: 0 1
3: 1 4
4: 3
5:
edge list: false
matritsa: false
ro'yxat: false
qo'shnilar: 0 2 3 | 0 2 3 | 0 2 3
```

Chiqishni qo'lda tekshirish oson: 0-tugunning qo'shnilari 1 va 2, matritsada 0-qator `0 1 1 0 0 0`. 5-qator butunlay nol: tugun bor, qirra yo'q. Matritsa simmetrik (matrix[u][v] = matrix[v][u]) chunki graf yo'nalishsiz; yo'nalishli grafda simmetriya kerak emas.

Xarajatlar jadvali (V tugun, E qirra, deg(u) - u ning darajasi):

| Amal | Edge list | Matritsa | Ro'yxat |
|---|---|---|---|
| Xotira | Theta(E) | Theta(V^2) | Theta(V + E) |
| u va v orasida qirra bormi | O(E) | O(1) | O(deg(u)) |
| u ning qo'shnilarini aylanish | O(E) | O(V) | O(deg(u)) |
| Qirra qo'shish | O(1) | O(1) | O(1) |
| Hamma tugun va qirralarni aylanish | O(E) | O(V^2) | O(V + E) |

Oxirgi qator eng muhimi: BFS va DFS har tugunning qo'shnilarini bir marta ko'radi. Ro'yxatda bu jami O(V + E), matritsada O(V^2). Siyrak grafda farq katta: V = 100 000 va E = 500 000 da V + E = 600 000, V^2 = 10 milliard.

## Chuqurroq: hajm hisobi va nozik joylar

### Daraja yig'indisi

Yo'nalishsiz grafda hamma tugunlar darajasining yig'indisi 2E ga teng. Sabab: har bir qirra aynan ikki tugunning darajasiga bittadan qo'shadi (uning ikki uchiga). Shuning uchun daraja yig'indisi doim juft (qo'l siqish lemmasi), va adjacency list'dagi yozuvlar soni aynan 2E. Yo'nalishli grafda har qirra bitta chiquvchi va bitta kiruvchi darajaga hissa qo'shadi: chiquvchi darajalar yig'indisi = kiruvchi darajalar yig'indisi = E.

Shundan algoritm tezligi chiqadi: hamma tugunning hamma qo'shnisini aylansak, jami ish yo'nalishsiz grafda 2E, yo'nalishli grafda E. Qirralar ustidan sikl V ta tugun ustidagi sikl bilan birgalikda V + E. Aynan shu hisob BFS va DFS ning O(V + E) ekanini beradi.

### Matritsa qachon yaxshi

Matritsaning afzalligi `hasEdge` ning O(1) ekani va qirra qo'shish/o'chirishning oddiyligi. U quyidagi holatlarda tanlanadi:

- V kichik (bir necha yuz yoki ming) va graf zich: xotira E bilan bir tartibda.
- Qirra mavjudligi ko'p so'raladi.
- Algoritm o'zi matritsa ustida ishlaydi: Floyd-Warshall (60-dars) har juft tugun orasidagi masofani V x V jadvalda saqlaydi.

Vaznli matritsada "qirra yo'q" belgisi sifatida 0 ishlatib bo'lmaydi: 0 vazn ham bo'lishi mumkin. Odatda `Infinity` yoki alohida sentinel ishlatiladi.

Ro'yxatda `hasEdge` O(deg(u)), kerak bo'lsa har tugun uchun `Set` saqlash mumkin (14-dars): so'rov O(1) bo'ladi, lekin xotira va qurish vaqti oshadi.

### Halqa, takror qirra, izolyatsiyalangan tugun

Real kirishda uch muammo uchraydi.

1. **Izolyatsiyalangan tugunlar.** Edge list faqat qirrasi bor tugunlarni eslaydi. Tugunlar soni n alohida berilishi shart, aks holda "eng katta raqam + 1" usuli yolg'iz tugunlarni yo'qotadi va komponentlar soni noto'g'ri chiqadi.
2. **Takror qirralar.** Kirishda `[1, 2]` ikki marta kelishi mumkin. Ro'yxatda `adj[1]` da 2 ikki marta bo'ladi. Ko'p algoritmlar bunga chidamli (visited belgisi tufayli), lekin darajani sanash yoki yo'llar sonini hisoblash natijasi o'zgaradi. Masala shartini o'qing: takror ruxsat etilganmi.
3. **O'ziga halqa.** `[2, 2]` yo'nalishsiz grafda `adj[2]` ga 2 ni ikki marta yozadi va darajaga 2 qo'shadi. Bu daraja ta'rifiga mos. Ko'p hollarda halqa yo'l topishga ta'sir qilmaydi, lekin siklni aniqlashda (54-dars) alohida hisobga olish kerak.

Tugun nomlari satr bo'lsa ("alice", "bob"), ularni `Map<string, number>` bilan 0..n-1 raqamlarga aylantirib, massivlar bilan ishlang va nomlarni alohida `names` massivida saqlang. Massiv indeksi Map qidiruvidan tezroq va xotira jihatidan ixchamroq.

### Teskari graf va CSR

Yo'nalishli grafda "kimlar menga havola beradi" savoli adjacency list'da qimmat: hamma ro'yxatni ko'rish kerak, O(V + E). Yechim: **teskari graf** (transpose) qurish, har [u, v] uchun v dan u ga qirra. Qurish O(V + E), shundan keyin "kiruvchi qo'shnilar" so'rovi deg(v) ga teng. Mashq shuning o'zi. Teskari graf keyin kuchli bog'langan komponentlarda (64-dars) kerak bo'ladi.

Katta statik graflarda har bir tugunga alohida massiv ajratish xotirani isrof qiladi (har massiv o'z sarlavhasi bilan). **CSR (compressed sparse row)** formati hamma qo'shnilarni bitta uzun massivga joylaydi va `offset[u]` bilan u ning qismini ko'rsatadi:

```ts run
// CSR: qo'shnilar bitta massivda, offset[u]..offset[u+1] - u ning qismi
const n = 6;
const edges: [number, number][] = [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4]];

const degree = new Int32Array(n);
for (const [u, v] of edges) {
  degree[u]++;
  degree[v]++;
}
const offset = new Int32Array(n + 1);
for (let u = 0; u < n; u++) offset[u + 1] = offset[u] + degree[u];

const target = new Int32Array(offset[n]);
const fill = offset.slice(0, n); // har tugun uchun keyingi bo'sh joy
for (const [u, v] of edges) {
  target[fill[u]++] = v;
  target[fill[v]++] = u;
}

console.log("offset:", Array.from(offset).join(" "));
console.log("target:", Array.from(target).join(" "));
for (let u = 0; u < n; u++) {
  console.log((u + ": " + Array.from(target.slice(offset[u], offset[u + 1])).join(" ")).trimEnd());
}
```

```text
offset: 0 2 5 7 9 10 10
target: 1 2 0 2 3 0 1 1 4 3
0: 1 2
1: 0 2 3
2: 0 1
3: 1 4
4: 3
5:
```

CSR ikki o'tishda quriladi (avval darajalar, keyin joylash), qirra qo'shib bo'lmaydi, lekin cache uchun qulay: qo'shnilar xotirada ketma-ket (6-dars). Katta graflarda (millionlab tugun) shu sababli ishlatiladi. Oddiy masalalarda `number[][]` yetarli.

## Misol: Graph klassi va teskari graf

Amalda graf kodi odatda bir xil: tugun nomlarini raqamlarga aylantirish, adjacency list qurish, yo'nalish bayrog'i. Quyidagi kichik klass shuni yig'adi. U vaznli qirralarni `[qo'shni, vazn]` ko'rinishida saqlaydi (58-darsda Dijkstra shu shaklni ishlatadi).

```ts run
class Graph {
  private ids = new Map<string, number>();
  readonly names: string[] = [];
  readonly adj: [number, number][][] = []; // adj[u] = [[v, vazn], ...]

  constructor(private directed: boolean) {}

  private id(name: string): number {
    let found = this.ids.get(name);
    if (found === undefined) {
      found = this.names.length;
      this.ids.set(name, found);
      this.names.push(name);
      this.adj.push([]);
    }
    return found;
  }

  addEdge(from: string, to: string, weight = 1): void {
    const u = this.id(from);
    const v = this.id(to);
    this.adj[u].push([v, weight]);
    if (!this.directed) this.adj[v].push([u, weight]);
  }

  neighbors(name: string): string[] {
    const u = this.ids.get(name);
    if (u === undefined) return [];
    return this.adj[u].map(([v]) => this.names[v]);
  }

  edgeCount(): number {
    const total = this.adj.reduce((sum, list) => sum + list.length, 0);
    return this.directed ? total : total / 2;
  }
}

const roads = new Graph(false);
roads.addEdge("Toshkent", "Samarqand", 300);
roads.addEdge("Samarqand", "Buxoro", 270);
roads.addEdge("Toshkent", "Andijon", 320);

console.log(roads.neighbors("Samarqand").join(", "));
console.log("tugunlar:", roads.names.length, "qirralar:", roads.edgeCount());

const links = new Graph(true);
links.addEdge("a.html", "b.html");
links.addEdge("a.html", "c.html");
links.addEdge("c.html", "a.html");
console.log(links.neighbors("a.html").join(", "), "|", links.neighbors("b.html").length);
console.log("qirralar:", links.edgeCount());
```

```text
Toshkent, Buxoro
tugunlar: 4 qirralar: 3
b.html, c.html | 0
qirralar: 3
```

Yo'nalishsiz grafda `adj` yozuvlari soni 2E, shuning uchun `edgeCount` ikkiga bo'ladi. Yo'nalishli grafda `b.html` ga hech qanday chiquvchi qirra yo'q, uning ro'yxati bo'sh, lekin `a.html` unga havola beradi: shu sababli kiruvchi qirralarni topish uchun teskari graf kerak.

### Mashq: Teskari graf

Starter to'g'ri yo'nalishdagi ro'yxatni quradi. Uni o'zgartiring: `[u, v]` qirrasi `v` ning ro'yxatiga `u` ni qo'shsin.

```ts run
function reverseGraph(n: number, edges: [number, number][]): number[][] {
  const result: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    // Hozir to'g'ri yo'nalishdagi ro'yxat quriladi
    result[u].push(v);
  }
  for (const list of result) list.sort((a, b) => a - b);
  return result;
}

console.log(JSON.stringify(reverseGraph(4, [[0, 1], [2, 1], [1, 3]])));
```

```ts test
const same = (a: number[][], b: number[][]) => JSON.stringify(a) === JSON.stringify(b);
check("misol: [[0,1],[2,1],[1,3]]", () => same(reverseGraph(4, [[0, 1], [2, 1], [1, 3]]), [[], [0, 2], [], [1]]));
check("qirra yo'q: n ta bo'sh ro'yxat", () => same(reverseGraph(3, []), [[], [], []]));
check("takror qirralar va o'ziga halqa", () => same(reverseGraph(2, [[1, 1], [0, 1], [0, 1]]), [[], [0, 0, 1]]));
check("ro'yxat son bo'yicha saralangan (10 va 9)", () => same(reverseGraph(12, [[10, 0], [9, 0], [2, 0]]).slice(0, 1), [[2, 9, 10]]));
check("bitta tugun, o'ziga halqa", () => same(reverseGraph(1, [[0, 0]]), [[0]]));
check("zanjir 0->1->...->n-1: teskarisida i ning kiruvchisi i - 1", () => {
  const n = 100000;
  const edges: [number, number][] = [];
  for (let i = 0; i + 1 < n; i++) edges.push([i, i + 1]);
  const r = reverseGraph(n, edges);
  return r[0].length === 0 && r[n - 1][0] === n - 2 && r[500][0] === 499;
});
check("n = 100000, 300000 qirra tez ishlaydi", () => {
  const n = 100000;
  const edges: [number, number][] = [];
  let seed = 12345;
  for (let i = 0; i < 300000; i++) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const u = seed % n;
    seed = (seed * 1103515245 + 12345) % 2147483648;
    edges.push([u, seed % n]);
  }
  const start = Date.now();
  const r = reverseGraph(n, edges);
  const total = r.reduce((s, l) => s + l.length, 0);
  return total === 300000 && Date.now() - start < 1500;
});
```

Yechim bitta o'zgarish: `result[v].push(u)`. Saralashda `(a, b) => a - b` kerakligini unutmang: standart `sort()` raqamlarni satr sifatida solishtiradi va 10 ni 9 dan oldin qo'yadi (comparator batafsil 31-darsda).

## Qachon qo'llamaslik kerak

Graf modeli hamma joyda kerak emas.

- **Ma'lumot daraxt yoki ketma-ketlik bo'lsa.** Har tugunning bitta ota-onasi bo'lsa, parent massivi yoki daraxt tuzilmasi (39-dars) oddiyroq va tezroq. Graf kodi bu yerda ortiqcha.
- **Faqat "bog'langanmi" savoli, qirralar oqim bilan kelsa.** Har yangi qirradan keyin yo'l borligini so'rash uchun adjacency list va BFS har safar O(V + E) ishlaydi. Union-Find (57-dars) deyarli O(1) da javob beradi.
- **Matritsani siyrak katta grafda qurmaslik.** V = 100 000 uchun V^2 xotira sig'maydi. Ro'yxat yoki CSR.
- **Nomlar bilan Map'ni hamma joyda ishlatmaslik.** Qidirish tez-tez bajariladigan ichki siklda `Map<string, ...>` massivdan sezilarli sekin. Nomlarni bir marta raqamga aylantirib, keyin massiv bilan ishlang.
- **Graf hajmi xotiraga sig'masa.** Milliardlab qirrali graflar (veb, ijtimoiy tarmoq) bitta jarayonga sig'maydi: tarqatilgan tizimlar va graf bazalari kerak. Bu kurs doirasidan tashqarida.
- **Implicit graf.** Grid yoki o'yin holati kabi hollarda qo'shnilarni formuladan olish mumkin: adjacency list qurish xotira va vaqtni bekorga sarflaydi (55-dars).

## Intervyuda

Graf masalasi odatda graf so'zi aytilmagan holda keladi. Tanib olish belgilari: "bog'liqliklar", "tarmoq", "bir joydan boshqasiga yetish mumkinmi", "eng kam qadam", "so'zlar bir harfga farq qiladi", "katakli xarita". Birinchi qadam ikki narsani aniqlash: tugun nima va qirra nima.

Intervyuda yozishdan oldin so'rang:

- Graf yo'nalishlimi? Vaznlimi? Vazn manfiy bo'lishi mumkinmi?
- V va E chegaralari qanday (ro'yxat yoki matritsa tanlovi shunga bog'liq)?
- Takror qirralar, o'ziga halqa, izolyatsiyalangan tugunlar bormi?
- Tugunlar 0 dan boshlanadimi yoki 1 dan?

Tez-tez uchraydigan xatolar: tugunlar sonini edge list'dan chiqarib izolyatsiyalangan tugunlarni yo'qotish; yo'nalishsiz grafda faqat bitta tomonga qirra qo'shish; ro'yxat o'rniga V x V matritsa qurib xotira va vaqt chegarasidan oshish; 1-dan boshlanuvchi raqamlarni 0-dan boshlanuvchi massivga to'g'ridan-to'g'ri yozish.

Mashhur masalalar (nomlari bilan): "Clone Graph" (grafni nusxalash), "Find if Path Exists in Graph" (yo'l borligini tekshirish), "Find the Town Judge" (in-degree va out-degree bilan). Birinchisi DFS yoki BFS, ikkinchisi ham, uchinchisi esa daraja hisobi bilan yechiladi: grafni qurmasdan ham.

## Xulosa

- Graf tugunlar va qirralar to'plami: yo'nalishli yoki yo'nalishsiz, vaznli yoki vaznsiz. Daraja, yo'l, sikl, komponent asosiy atamalar.
- Uch ifodalash: edge list (qurish oson, qo'shnilarni topish O(E)), matritsa (hasEdge O(1), xotira V^2), adjacency list (xotira V + E, qo'shnilar deg(u) da).
- Daraja yig'indisi yo'nalishsiz grafda 2E: shuning uchun ro'yxat bo'yicha butun grafni aylanish O(V + E), matritsada O(V^2).
- Siyrak grafda adjacency list standart tanlov; zich va kichik grafda yoki Floyd-Warshall kabi algoritmlarda matritsa.
- Nozik joylar: tugunlar sonini alohida bering, takror va o'ziga halqa qirralarni ongli hal qiling, yo'nalishsiz grafda ikki tomonga yozing.
- "Kim menga havola beradi" savoli uchun teskari graf quriladi (O(V + E)); katta statik graflarda CSR formati ishlatiladi.
