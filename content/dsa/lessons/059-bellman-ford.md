---
n: 59
slug: bellman-ford
title: "Bellman-Ford va manfiy sikllar"
summary: "Manfiy vazn bor graflarda bitta manbadan eng qisqa yo'llar: barcha qirralarni n - 1 marta relax qilish, nega Dijkstra ishlamasligi, manfiy siklni aniqlash va uning ta'siridagi tugunlarni -Infinity bilan belgilash, siklning o'zini topish va k ta qirrali chegara varianti."
duration: 50
sources:
  - id: bellman
    note: "Original maqola: tarmoqda marshrut tanlash masalasini ketma-ket yaqinlashtirish bilan yechish g'oyasi, ya'ni yo'l uzunligini qadam-baqadam yaxshilab borish"
  - id: clrs
    note: "Bitta manbadan eng qisqa yo'llar bobi: relaxation, path-relaxation xossasi, Bellman-Ford to'g'riligi va manfiy sikl aniqlash"
  - id: cp-algo
    note: "Bellman-Ford va grafdagi manfiy siklni topish maqolalari: n-inchi aylanishdagi relax, sikl tugunlarini parent orqali tiklash, SPFA haqidagi ogohlantirish"
quiz:
  - q: "Dijkstra algoritmi manfiy vaznli qirra bor graflarda nega noto'g'ri javob berishi mumkin?"
    options:
      - "Heap manfiy sonlarni to'g'ri tartiblay olmaydi, shuning uchun minimum adashadi"
      - "Heap'dan chiqqan tugun masofasini yakuniy deb oladi, keyingi qisqaroq yo'lni ko'rmay qoladi"
      - "Dijkstra yo'naltirilmagan graflar uchun, manfiy qirra esa yo'nalish talab qiladi"
      - "Manfiy qirra doim manfiy sikl hosil qiladi va Dijkstra cheksiz siklga tushadi"
    answer: 1
    explain: "Dijkstra'ning to'g'riligi 'kelajakdagi qirra masofani kamaytirmaydi' degan farazga tayanadi, bu faqat manfiy bo'lmagan vaznlarda to'g'ri. Heap texnik jihatdan manfiy sonlarni saqlay oladi, algoritm yo'naltirilgan graflarda ham ishlaydi va cheksiz sikl emas, balki noto'g'ri yakuniy masofa beradi."
  - q: "Manfiy sikl yo'q, n ta tugunli grafda Bellman-Ford nega aynan n - 1 marta aylanadi?"
    options:
      - "Har aylanishda bitta tugun yakunlanadi, shuning uchun n - 1 marta"
      - "n - 1 tajribada tanlangan son: kichik graflarda shuncha yetadi"
      - "Heap'ga manbadan tashqari n - 1 ta element tushishi mumkin"
      - "Eng qisqa oddiy yo'lda ko'pi bilan n - 1 qirra bor"
    answer: 3
    explain: "k-aylanishdan keyin dist[v] kamida k qirrali yo'llargacha to'g'ri (induksiya). Manfiy sikl yo'q bo'lsa eng qisqa yo'l oddiy (tugun takrorlanmaydi), oddiy yo'l esa n - 1 qirradan ko'p bo'lolmaydi, demak n - 1 aylanish yetadi. 'Har aylanishda bitta tugun yakunlanadi' Dijkstra'ga xos mantiq: Bellman-Ford har aylanishda bitta tugunni yakunlamaydi, ko'p tugun bir vaqtda yaxshilanishi mumkin."
  - q: "n - 1 aylanishdan keyin n-inchi aylanishda biror qirra relax bo'ldi (dist[v] kamaydi). Bu nimani bildiradi?"
    options:
      - "Manfiy sikl ta'siri bor, lekin v siklda bo'lishi shart emas"
      - "Graf yo'naltirilmagan: bunda relax hech qachon to'xtamaydi"
      - "Algoritm xato yozilgan: n - 1 aylanish har qanday grafda yetadi"
      - "v va unga yo'ldagi hamma tugunlar albatta manfiy sikl ichida"
    answer: 0
    explain: "Manfiy sikl yo'q bo'lsa n - 1 aylanishdan keyin hamma masofa yakuniy va relax bo'lmaydi. Relax bo'lsa, manbadan yetib boriladigan manfiy sikl bor; v siklning o'zida yoki undan yetib boriladigan joyda bo'lishi mumkin, shuning uchun v ni sikl tugunining o'zi deb olish xato (sikl topish uchun parent bo'ylab n qadam orqaga yuramiz). Hamma tugun siklda bo'lishi shart emas."
  - q: "'Eng ko'pi bilan k ta qirradan iborat eng arzon yo'l' ni Bellman-Ford bilan topishda har aylanishda dist ning nusxasidan o'qimay, o'sha massivning o'zida relax qilsak nima bo'ladi?"
    options:
      - "Hech narsa o'zgarmaydi: relax tartibi k qadamli natijaga ta'sir qilmaydi"
      - "Algoritm sekinlashadi, lekin k qirralik javob baribir to'g'ri chiqadi"
      - "Bir aylanishda bir necha qirra ketma-ket ishlab, k chegarasi buzilishi mumkin"
      - "Xato manfiy sikli bor graflardagina chiqadi, qolganlarida javob to'g'ri"
    answer: 2
    explain: "In-place relax qilganda bitta aylanish ichida u -> v, keyin v -> w qirralar tartibi bo'yicha ketma-ket ishlashi mumkin va yo'l uzunligi aylanishdan ko'p qirraga yetadi. Qat'iy k chegara kerak bo'lsa, aylanish boshidagi dist nusxasidan o'qib, yangisiga yozish kerak. Misol kodda aynan shu farq ko'rsatilgan."
  - q: "Quyidagi vaziyatlardan qaysi birida Bellman-Ford o'rniga boshqa algoritm aniq yaxshiroq?"
    options:
      - "Graf DAG (aksiklik), manfiy qirralar ham bo'lishi mumkin"
      - "Qirralar vazni manfiy bo'lishi mumkin va graf juda kichik"
      - "Manbadan yetib boriladigan manfiy sikl bor-yo'qligini topish"
      - "Yo'lda ko'pi bilan k ta qirra bo'lishi cheklovi qo'yilgan"
    answer: 0
    explain: "DAG da tugunlarni topologik tartibda (56-dars) bir marta o'tib relax qilish O(V + E) beradi va manfiy vaznlarga ham to'g'ri keladi, bu Bellman-Ford'ning O(VE) idan ancha tez. Qolgan uch holatda Bellman-Ford tabiiy tanlov."
  - q: "n - 1 aylanishdan keyin dist[2] = 7, lekin 2-tugun manfiy sikldan yetib boriladigan joyda. Javobda 2-tugun uchun nima chiqarish kerak?"
    options:
      - "7: n - 1 aylanishdan keyingi qiymat yakuniy"
      - "Infinity: aniq yo'l yo'q, demak yetib bo'lmaydi"
      - "-Infinity: masofani cheksiz kamaytirsa bo'ladi"
      - "0: sikl topilsa, masofa boshlang'ichga qaytadi"
    answer: 2
    explain: "Sikl manfiy bo'lsa uni yana bir marta aylansak yo'l qisqaradi, shuning uchun infimum -Infinity va eng qisqa yo'l mavjud emas. 7 faqat n - 1 aylanish bilan chegaralangan tasodifiy qiymat. Infinity 'yetib bo'lmaydi' degani, bu yerda esa yetib boriladi."
task:
  title: "Grafda manfiy sikl bormi"
  prompt: |
    n ta tugun (0 dan n - 1 gacha) va yo'naltirilgan vaznli qirralar ro'yxati `edges` (har biri `[u, v, w]`: u dan v ga w vazn bilan, w manfiy bo'lishi mumkin) berilgan. Grafning HAR QAYSI joyida (qaysi tugundan yetib borishidan qat'i nazar) umumiy vazni manfiy bo'lgan yo'naltirilgan sikl bor bo'lsa `true`, aks holda `false` qaytaradigan `hasNegativeCycle(n, edges)` funksiyasini yozing.

    Diqqat: faqat 0-tugundan yetib boriladigan sikllarni tekshirish yetarli emas. Starter aynan shunday qiladi.

    Cheklovlar: 1 <= n <= 2000, 0 <= edges.length <= 5000, |w| <= 10^6. Nol vazndagi sikl manfiy emas. O'z-o'ziga qirra (u = v) ham sikl.

    Misollar:
    - n = 3, edges = [[0,1,1],[1,2,-3],[2,0,1]] -> `true` (1 - 3 + 1 = -1)
    - n = 3, edges = [[0,1,2],[1,2,-1]] -> `false` (sikl yo'q)
    - n = 4, edges = [[0,1,5],[2,3,-2],[3,2,1]] -> `true` (2-3 sikli 0-tugundan yetib bo'lmaydi, vazni -1)
  lang: ts
  starter: |
    function hasNegativeCycle(n: number, edges: [number, number, number][]): boolean {
      // Hozir faqat 0-tugundan yetib boriladigan sikllarni ko'radi
      const dist: number[] = new Array(n).fill(Infinity);
      dist[0] = 0;
      for (let round = 0; round < n - 1; round++) {
        for (const [u, v, w] of edges) {
          if (dist[u] !== Infinity && dist[u] + w < dist[v]) dist[v] = dist[u] + w;
        }
      }
      for (const [u, v, w] of edges) {
        if (dist[u] !== Infinity && dist[u] + w < dist[v]) return true;
      }
      return false;
    }

    console.log(hasNegativeCycle(4, [[0, 1, 5], [2, 3, -2], [3, 2, 1]]));
  solution: |
    function hasNegativeCycle(n: number, edges: [number, number, number][]): boolean {
      // Hamma tugun masofasi 0 dan boshlanadi: xuddi hamma tugunga 0 vazndagi
      // qirra bilan boradigan xayoliy manba bor
      const dist: number[] = new Array(n).fill(0);
      for (let round = 0; round < n; round++) {
        let changed = false;
        for (const [u, v, w] of edges) {
          if (dist[u] + w < dist[v]) {
            dist[v] = dist[u] + w;
            changed = true;
          }
        }
        if (!changed) return false;
      }
      // n aylanishning har birida o'zgarish bo'ldi: manfiy sikl bor
      return true;
    }

    console.log(hasNegativeCycle(4, [[0, 1, 5], [2, 3, -2], [3, 2, 1]]));
  solutionNotes: |
    - G'oya: hamma tugunga 0 vazndagi qirra bilan boradigan xayoliy manba qo'shilgandek, hamma dist ni 0 dan boshlaymiz. Shunda har bir sikl "yetib boriladigan" bo'ladi.
    - Boshlang'ich dist = 0 xayoliy manbadan birinchi aylanishni allaqachon bajargan. Qolgan n - 1 aylanish masofalarni yakunlaydi, n-inchi aylanishda o'zgarish bo'lsa manfiy sikl bor.
    - Aylanishda o'zgarish bo'lmasa darhol `false`: masofalar barqaror, boshqa o'zgarish bo'lmaydi.
    - Murakkablik: vaqt O(n * m) eng yomon holatda, xotira O(n).
    - Starter xatosi: faqat 0 dan yetib boriladigan tugunlarni relax qiladi, shuning uchun boshqa komponentdagi manfiy sikl ko'rinmaydi.
  checklist:
    - "0-tugundan yetib bo'lmaydigan manfiy sikl topiladi"
    - "Manfiy qirralar bor, lekin sikl yo'q graf uchun false qaytadi"
    - "Umumiy vazni 0 bo'lgan sikl manfiy emas deb hisoblanadi"
    - "O'z-o'ziga manfiy qirra (u = v) sikl hisoblanadi"
    - "n = 2000 da tez ishlaydi"
---

## Muammo

Kurs platformasida sotib olingan kurslar uchun cashback tizimi bor. Har kurs tugun, bir kursdan boshqasiga o'tish esa qirra: "A kursidan B kursiga o'tish 5 so'm turadi", "B dan C ga o'tish 3 so'm qaytaradi" kabi. Qaytarilgan pul manfiy vazn. Vazifa: boshlang'ich kursdan hamma kurslargacha eng arzon (eng ko'p cashback) yo'lni topish.

58-darsdagi Dijkstra bu yerda nima qilishini ko'rib chiqamiz. Dijkstra tugunni heap'dan chiqarganda uning masofasini yakuniy deb belgilaydi. Bu faqat qirralar manfiy bo'lmaganda to'g'ri: keyingi har qanday qirra masofani oshiradi, kamaytirmaydi. Manfiy qirra bu kafolatni buzadi.

```mermaid
graph LR
    A["0"] -->|2| B["1"]
    A -->|5| C["2"]
    C -->|-4| B
```

0 dan 1 ga ikki yo'l bor: to'g'ridan-to'g'ri (2) yoki 2 orqali (5 + (-4) = 1). To'g'ri javob 1. Dijkstra 1-tugunni birinchi chiqaradi (masofa 2) va uni yakunlaydi.

```ts run
type Edge = [number, number, number];

// Dijkstra'ning soddalashgan O(n^2) varianti: yakunlangan tugun qayta ko'rilmaydi
function naiveDijkstra(n: number, edges: Edge[], src: number): number[] {
  const dist: number[] = new Array(n).fill(Infinity);
  const done: boolean[] = new Array(n).fill(false);
  dist[src] = 0;
  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (!done[i] && (u === -1 || dist[i] < dist[u])) u = i;
    }
    if (u === -1 || dist[u] === Infinity) break;
    done[u] = true;
    for (const [a, b, w] of edges) {
      if (a === u && !done[b] && dist[u] + w < dist[b]) dist[b] = dist[u] + w;
    }
  }
  return dist;
}

const edges: Edge[] = [[0, 1, 2], [0, 2, 5], [2, 1, -4]];
console.log("Dijkstra:", JSON.stringify(naiveDijkstra(3, edges, 0)));
console.log("haqiqiy 0 -> 2 -> 1:", 5 + -4);
```

```text
Dijkstra: [0,2,5]
haqiqiy 0 -> 2 -> 1: 1
```

Dijkstra 1-tugun uchun 2 chiqardi, aslida 1. Xato algoritm kodida emas, mantiqida: yakunlash qarori manfiy qirra bo'lmasligiga tayanadi. Yechim sifatida barcha vaznlarga bir xil son qo'shib, hammasini manfiy bo'lmagan qilish ham ishlamaydi: ko'p qirrali yo'llar ko'proq qo'shiladi va eng qisqa yo'l o'zgarib ketadi. Shuning uchun boshqa algoritm kerak, u hech qaysi tugunni "yakunlamaydi", balki masofalarni qayta-qayta yaxshilab boradi.

## Asosiy g'oya

### Relaxation va yo'l uzunligi

Har tugunga `dist[v]` saqlaymiz: hozirgacha topilgan eng yaxshi yo'l uzunligi (boshida manba uchun 0, qolganlar uchun Infinity). Qirra (u, v, w) ni **relax qilish** deganda shuni tekshiramiz: agar `dist[u] + w < dist[v]` bo'lsa, `dist[v]` ni yangilaymiz. Bu yangi yo'l uzunligi doim haqiqiy bir yo'lning uzunligi, shuning uchun `dist[v]` hech qachon haqiqiy eng qisqa masofadan pastga tushmaydi. Savol faqat: qachon u haqiqiyga yetadi?

Kuzatish: eng qisqa yo'l s -> v1 -> v2 -> ... -> v bir necha qirradan iborat. Agar qirralarni aynan shu tartibda relax qilsak, `dist` har bir bo'g'inda to'g'rilanadi. Biz tartibni bilmaymiz, lekin buning hojati yo'q: **hamma qirralarni ketma-ket relax qilib chiqamiz, buni takrorlaymiz**. Birinchi aylanishda yo'lning birinchi qirrasi to'g'rilanadi (qolgan qirralar tartibga qarab yana to'g'rilanishi mumkin, lekin kafolat faqat birinchisiga). Ikkinchi aylanishda ikkinchi qirra va hokazo.

Aniqrog'i, **k-aylanishdan keyin `dist[v]` kamida k ta qirradan iborat har qanday yo'l uzunligidan katta emas.** Induksiya: k = 0 da faqat manba (uzunligi 0) to'g'ri. Faraz qilaylik, (k - 1)-aylanishdan keyin bu to'g'ri. Eng ko'pi bilan k qirrali eng qisqa yo'lning oxirgi qirrasi (u, v) bo'lsin; uning u gacha qismi k - 1 qirrali, demak `dist[u]` shu uzunlikdan oshmaydi. k-aylanishda (u, v) relax qilinganda `dist[v]` kerakli qiymatga tushadi yoki undan ham pastga.

### Nega n - 1 aylanish yetadi

Manbadan yetib boriladigan manfiy sikl yo'q bo'lsin. U holda eng qisqa yo'lda tugun takrorlanmaydi: takrorlansa, orasidagi sikl vazni manfiy emas, uni olib tashlash yo'lni uzaytirmaydi. n ta tugunli oddiy yo'lda eng ko'pi bilan n - 1 qirra bor. Demak n - 1 aylanishdan keyin hamma masofalar yakuniy.

### Bellman-Ford DP sifatida

Bu aslida dinamik dasturlash (66-darsda tizimli o'rganamiz): `d[k][v]` - eng ko'pi bilan k qirra ishlatib v gacha eng arzon yo'l. O'tish: `d[k][v] = min(d[k-1][v], min(d[k-1][u] + w))` hamma (u, v, w) qirralar bo'yicha. Kod bitta massiv saqlaydi va uni joyida yangilaydi, shuning uchun aslida k-aylanishdan keyin k dan ham ko'p qirrali yo'llar hisobga olinishi mumkin. Bu zarar qilmaydi (dist baribir haqiqiy yo'l uzunligi), lekin keyinroq ko'ramiz: k qirra cheklovi kerak bo'lsa, farq muhim.

### Qo'lda bajarish

Besh tugun, qirralar shu tartibda: (3,4,-1), (1,3,6), (2,1,-3), (0,2,5), (0,1,4). Manba 0. Qirralar ataylab "teskari" tartibda: eng qisqa yo'l 0 -> 2 -> 1 -> 3 -> 4 (4 qirra) har aylanishda bitta qirrani oladi.

```ts run
type Edge = [number, number, number];

const edges: Edge[] = [[3, 4, -1], [1, 3, 6], [2, 1, -3], [0, 2, 5], [0, 1, 4]];
const n = 5;
const dist: number[] = new Array(n).fill(Infinity);
dist[0] = 0;
const show = (d: number[]) => d.map((x) => (x === Infinity ? "inf" : String(x))).join(" ");

console.log("boshlang'ich:", show(dist));
for (let round = 1; round <= n; round++) {
  let changed = false;
  for (const [u, v, w] of edges) {
    if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
      dist[v] = dist[u] + w;
      changed = true;
    }
  }
  console.log(`aylanish ${round}:`, show(dist), changed ? "" : "(o'zgarish yo'q)");
}
```

```text
boshlang'ich: 0 inf inf inf inf
aylanish 1: 0 4 5 inf inf 
aylanish 2: 0 2 5 10 inf 
aylanish 3: 0 2 5 8 9 
aylanish 4: 0 2 5 8 7 
aylanish 5: 0 2 5 8 7 (o'zgarish yo'q)
```

Aylanish 1 da faqat 0 dan chiqadigan qirralar ishladi (0 -> 2 va 0 -> 1). Aylanish 2 da 1 -> 3 va 2 -> 1 ishladi: 1 ning masofasi 4 dan 2 ga tushdi (yo'l 0 -> 2 -> 1). Lekin 1 -> 3 qirrasi 2 -> 1 dan oldin ko'rilgani uchun 3-tugun hali 10 (eski 4 + 6). Aylanish 3 da 3 ning masofasi 8 ga tushdi va 4 birinchi marta 9 oldi. Aylanish 4 da 4 yakuniy 7. Aylanish 5 da o'zgarish yo'q: n - 1 = 4 aylanishdan keyin hamma yakuniy, beshinchi aylanishda o'zgarish bo'lmaydi.

Murakkablik: har aylanish O(E), aylanish n - 1 ta, jami **O(V * E)**. Xotira O(V). Dijkstra'ning O(E log V) idan ancha qimmat: 10^5 tugun va 10^5 qirrada 10^10 amal. Bu manfiy vazn uchun to'lanadigan narx.

## Chuqurroq: manfiy sikllar

### Aniqlash

Manfiy sikl bor bo'lsa, "eng qisqa yo'l" tushunchasi buziladi: siklni yana bir marta aylanish yo'lni qisqartiradi. Bellman-Ford'da bu shunday ko'rinadi: n - 1 aylanishdan keyin ham biror qirra relax bo'ladi. Isbot: oddiy yo'llar n - 1 qirradan oshmaydi, manfiy sikl yo'q bo'lsa n - 1 aylanishdan keyin hamma `dist[v]` yakuniy, demak relax bo'lmaydi. Relax bo'lsa, manbadan yetib boriladigan manfiy sikl bor.

Muhim cheklov: algoritm faqat manbadan **yetib boriladigan** sikllarni ko'radi (Infinity masofali tugunlar relax qilinmaydi). Butun grafdagi sikl kerak bo'lsa, hamma `dist` ni 0 dan boshlaymiz (mashq shu haqda).

### Ta'sirlangan tugunlarni belgilash

Manfiy sikl bor deb to'xtash ko'p masalada yetmaydi: odatda "qaysi tugunlar uchun javob mavjud, qaysilar uchun yo'q" kerak. Siklga yetib boriladigan har bir tugun uchun eng qisqa yo'l yo'q (siklni istagancha aylanib, masofani cheksiz kamaytirish mumkin) va javob -Infinity. Siklga bog'liq bo'lmagan tugunlar uchun oddiy javob qoladi.

Usul: n - 1 aylanishdan keyin yana n aylanish qilamiz; unda relax bo'lgan har bir tugunga `-Infinity` yozamiz. -Infinity qiymat keyingi qirralar orqali tarqaladi: `dist[u] = -Infinity` bo'lsa, `dist[u] + w` ham -Infinity va u `dist[v]` dan kichik. Siklga yetish uchun eng ko'pi bilan n - 1 qirra kerak, shuning uchun n qo'shimcha aylanish yetadi.

### Siklning o'zini topish

Ba'zan sikl tugunlari kerak (masalan, valyuta ayirboshlashda arbitraj zanjiri). Har relax qilganda `parent[v] = u` yozamiz. n-inchi aylanishda relax bo'lgan tugun x siklda bo'lmasligi mumkin: u siklga yetib boriladigan "dum"da turadi. Parent bo'ylab n marta orqaga yursak, aniq siklning ichiga tushamiz (n qadamda dumdan chiqib ketmasak, n tugunli grafda tugun takrorlanishi shart). Shundan keyin parent bo'ylab boshlang'ich tugunga qaytguncha yurib siklni yig'amiz.

### k qirra bilan chegaralash

"Eng ko'pi bilan k ta qirra ishlatib" masalasida (bu intervyuda "k ta to'xtash bilan eng arzon parvoz" ko'rinishida uchraydi) Bellman-Ford aynan k aylanish qiladi, lekin har aylanishda **oldingi aylanish nusxasidan** o'qiymiz, yangisiga yozamiz. Aks holda bitta aylanishda zanjir bo'ylab bir necha qirra o'tilishi mumkin.

```ts run
type Edge = [number, number, number];

// 0 -> 1 -> 2 -> 3 zanjiri, qirralar tartibi aylanishda hammasini ketma-ket o'tkazadi
const edges: Edge[] = [[0, 1, 1], [1, 2, 1], [2, 3, 1]];

function inPlace(n: number, k: number): number[] {
  const dist: number[] = new Array(n).fill(Infinity);
  dist[0] = 0;
  for (let round = 0; round < k; round++) {
    for (const [u, v, w] of edges) {
      if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
  }
  return dist;
}

function withCopy(n: number, k: number): number[] {
  let dist: number[] = new Array(n).fill(Infinity);
  dist[0] = 0;
  for (let round = 0; round < k; round++) {
    const next = dist.slice();
    for (const [u, v, w] of edges) {
      if (dist[u] + w < next[v]) next[v] = dist[u] + w;
    }
    dist = next;
  }
  return dist;
}

console.log("1 aylanish, joyida:", JSON.stringify(inPlace(4, 1)));
console.log("1 aylanish, nusxa bilan:", JSON.stringify(withCopy(4, 1)));
console.log("2 aylanish, nusxa bilan:", JSON.stringify(withCopy(4, 2)));
```

```text
1 aylanish, joyida: [0,1,2,3]
1 aylanish, nusxa bilan: [0,1,null,null]
2 aylanish, nusxa bilan: [0,1,2,null]
```

JSON.stringify Infinity ni `null` deb yozadi, shuning uchun chiqishda `null` "yetib bo'lmaydi" ma'nosida. Joyida variant bitta aylanishda 3 qirrali yo'lni topib qo'ydi (3-tugun uchun 3), nusxali variant esa faqat 1 qirrali masofalarni beradi. "k qirra" cheklovida to'g'ri javob nusxali variant.

### SPFA

Bellman-Ford'ni tezlashtirish: faqat masofasi o'zgargan tugunning chiquvchi qirralarini relax qilish. O'zgargan tugunlarni queue'ga solamiz (19-dars), tugun queue'da bo'lmasa qo'shamiz. Bu SPFA nomi bilan mashhur. Amalda tez ishlaydi, lekin eng yomon holati O(V * E), va maxsus tuzilgan kirishlar bilan shu holatga tushirish oson (cp-algorithms ham shu haqda ogohlantiradi). Kafolatli vaqt kerak bo'lsa oddiy Bellman-Ford yoki boshqa algoritm.

## Misol: -Infinity va sikl topish

Quyidagi kod ikki funksiyani beradi. `shortest` manfiy sikl ta'siridagi tugunlarga -Infinity yozadi; `findNegativeCycle` siklning tugunlarini qaytaradi. Test grafida 1 -> 2 -> 1 sikli vazni 3 + (-4) = -1, 3-tugun 2 dan yetib boriladi, 4-tugun esa manbadan yetib bo'lmaydi.

```ts run
type Edge = [number, number, number];

function shortest(n: number, edges: Edge[], src: number): number[] {
  const dist: number[] = new Array(n).fill(Infinity);
  dist[src] = 0;
  for (let round = 0; round < n - 1; round++) {
    let changed = false;
    for (const [u, v, w] of edges) {
      if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        changed = true;
      }
    }
    if (!changed) break;
  }
  // Yana n aylanish: relax bo'lsa tugun siklga bog'liq, -Infinity tarqaladi
  for (let round = 0; round < n; round++) {
    for (const [u, v, w] of edges) {
      if (dist[u] !== Infinity && dist[u] + w < dist[v]) dist[v] = -Infinity;
    }
  }
  return dist;
}

function findNegativeCycle(n: number, edges: Edge[], src: number): number[] | null {
  const dist: number[] = new Array(n).fill(Infinity);
  const parent: number[] = new Array(n).fill(-1);
  dist[src] = 0;
  let last = -1;
  for (let round = 0; round < n; round++) {
    last = -1;
    for (const [u, v, w] of edges) {
      if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        parent[v] = u;
        last = v;
      }
    }
    if (last === -1) return null;
  }
  // last siklga yetib boriladigan tugun: n qadam orqaga yurib siklning ichiga tushamiz
  let x = last;
  for (let i = 0; i < n; i++) x = parent[x];
  const cycle: number[] = [x];
  for (let v = parent[x]; v !== x; v = parent[v]) cycle.push(v);
  return cycle.reverse();
}

const edges: Edge[] = [[0, 1, 2], [1, 2, 3], [2, 1, -4], [2, 3, 1], [0, 5, 7]];
console.log(JSON.stringify(shortest(6, edges, 0).map((x) => (x === Infinity ? "inf" : String(x)))));
console.log(JSON.stringify(findNegativeCycle(6, edges, 0)));
console.log(JSON.stringify(findNegativeCycle(3, [[0, 1, 4], [1, 2, -2]], 0)));
```

```text
["0","-Infinity","-Infinity","-Infinity","inf","7"]
[2,1]
null
```

Birinchi qatorda 0 uchun 0, siklga tegishli 1, 2 va ulardan yetib boriladigan 3 uchun `-Infinity` (chiqishda qiymatlar satrga aylantirilgan, shuning uchun `-Infinity` matn bo'lib ko'rinadi), 4 uchun `inf` (yetib bo'lmaydi), 5 uchun 7. Ikkinchi qator sikl tugunlarini ko'rsatadi, uchinchisi sikl yo'q grafda `null`.

Sikl topishda `last` har aylanish boshida -1 ga tushadi; aylanishda relax bo'lmasa, to'xtaymiz va sikl yo'q. `parent` bo'ylab n marta orqaga yurish siklga tushish kafolati uchun kerak: n-inchi aylanishda relax bo'lgan `last` dumda turishi mumkin.

### Mashq: manfiy sikl bormi

Mashqda butun grafni tekshirasiz, faqat manbadan yetib boriladiganlarni emas. Starter 0-tugundan boshlaydi va boshqa komponentdagi manfiy siklni o'tkazib yuboradi.

```ts run
function hasNegativeCycle(n: number, edges: [number, number, number][]): boolean {
  // Hozir faqat 0-tugundan yetib boriladigan sikllarni ko'radi
  const dist: number[] = new Array(n).fill(Infinity);
  dist[0] = 0;
  for (let round = 0; round < n - 1; round++) {
    for (const [u, v, w] of edges) {
      if (dist[u] !== Infinity && dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
  }
  for (const [u, v, w] of edges) {
    if (dist[u] !== Infinity && dist[u] + w < dist[v]) return true;
  }
  return false;
}

console.log(hasNegativeCycle(4, [[0, 1, 5], [2, 3, -2], [3, 2, 1]]));
```

```ts test
check("uchburchak manfiy sikl", () => hasNegativeCycle(3, [[0, 1, 1], [1, 2, -3], [2, 0, 1]]) === true);
check("manfiy qirra bor, sikl yo'q", () => hasNegativeCycle(3, [[0, 1, 2], [1, 2, -1]]) === false);
check("0 dan yetib bo'lmaydigan manfiy sikl", () => hasNegativeCycle(4, [[0, 1, 5], [2, 3, -2], [3, 2, 1]]) === true);
check("vazni 0 bo'lgan sikl manfiy emas", () => hasNegativeCycle(2, [[0, 1, 3], [1, 0, -3]]) === false);
check("o'z-o'ziga manfiy qirra", () => hasNegativeCycle(2, [[1, 1, -1]]) === true);
check("qirrasiz graf", () => hasNegativeCycle(5, []) === false);
check("katta zanjir, sikl yo'q", () => {
  const n = 2000;
  const edges: [number, number, number][] = [];
  for (let i = n - 2; i >= 0; i--) edges.push([i, i + 1, -1]);
  return hasNegativeCycle(n, edges) === false;
});
check("katta zanjir va oxirida manfiy sikl", () => {
  const n = 2000;
  const edges: [number, number, number][] = [];
  for (let i = n - 2; i >= 0; i--) edges.push([i, i + 1, 1]);
  edges.push([n - 1, n - 2, -5]);
  return hasNegativeCycle(n, edges) === true;
});
```

## Qachon qo'llamaslik kerak

- **Hamma vazn manfiy bo'lmasa.** Dijkstra (58-dars) O(E log V) beradi, Bellman-Ford O(V * E). Manfiy qirra yo'q bo'lsa Bellman-Ford'ni tanlash ortiqcha sekinlashtiradi.
- **Graf aksiklik (DAG).** Tugunlarni topologik tartibda (56-dars) bir marta o'tib relax qilish O(V + E) va manfiy vazn bilan ham to'g'ri ishlaydi. Qirralar soni katta bo'lganda farq millionlab marta.
- **Vaznsiz graf.** BFS (53-dars) yetadi. Vaznlar 0 va 1 bo'lsa, 61-darsdagi 0-1 BFS tezroq.
- **Barcha juftliklar kerak.** n marta Bellman-Ford O(V^2 * E) bo'ladi. Zich grafda Floyd-Warshall (60-dars) O(V^3), manfiy qirrali siyrak grafda Johnson algoritmi (reweighting va Dijkstra, bu kursda batafsil yo'q) yaxshiroq.
- **Yo'naltirilmagan graf va manfiy vazn.** Ma'nosiz: bitta manfiy qirra o'zi manfiy sikl.

## Intervyuda

Tanib olish belgisi: "qirra vazni manfiy bo'lishi mumkin", "arbitraj bormi", "eng ko'pi bilan k ta to'xtash". Tez-tez uchraydigan masalalar: "Cheapest Flights Within K Stops" (k + 1 aylanish, nusxadan o'qish), "Network Delay Time" (manfiy bo'lmagan vaznda Dijkstra ham ishlaydi, Bellman-Ford sekinroq lekin to'g'ri), valyuta arbitraji (log(kurs) vaznlarida manfiy sikl, ko'paytma yig'indiga aylanadi).

Ko'p qilinadigan xatolar: Infinity + manfiy son ni tekshirmasdan relax qilish (JS da Infinity + (-5) = Infinity, xato bermaydi, boshqa tillarda butun son overflow bo'ladi); yetib bo'lmaydigan tugunlarni manfiy sikl deb hisoblash; k qirra cheklovida joyida relax qilish; yo'naltirilmagan grafda manfiy qirrani oddiy deb qabul qilish. Intervyuchi "nega n - 1?" deb so'rasa, oddiy yo'l uzunligi va k-aylanish induksiyasini ayting.

## Xulosa

- Bellman-Ford hamma qirralarni n - 1 marta relax qiladi; k-aylanishdan keyin kamida k qirrali yo'llar bo'yicha masofalar to'g'ri bo'ladi.
- Manfiy sikl yo'q bo'lsa eng qisqa yo'l oddiy va n - 1 qirradan oshmaydi, shuning uchun n - 1 aylanish yetadi. Murakkablik O(V * E).
- n-inchi aylanishda relax bo'lsa, manbadan yetib boriladigan manfiy sikl bor. Ta'sirlangan tugunlar uchun javob -Infinity, yetib bo'lmaydiganlar uchun Infinity.
- Siklning o'zini topish uchun parent bo'ylab n qadam orqaga yurib siklga tushamiz.
- Qat'iy k qirra cheklovida oldingi aylanish nusxasidan o'qing.
- Manfiy bo'lmagan vaznda Dijkstra, DAG da topologik tartib, barcha juftliklarda Floyd-Warshall yaxshiroq.
