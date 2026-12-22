---
n: 57
slug: union-find
title: "Union-Find (DSU)"
summary: "Disjoint Set Union: to'plamlarni birlashtirish va 'bir to'plamdami' savoliga deyarli O(1) da javob. Quick-find va naiv o'rmonning kamchiligi, union by size va path compression (path halving), nega balandlik log n dan oshmaydi, amortizatsiyalangan O(alpha(n)), komponentlar soni, sikl topish, cheklovlar."
duration: 55
sources:
  - id: tarjan-dsu
    note: "Tarjan 1975: union by rank va path compression bilan to'plamlarni birlashtirish algoritmining tahlili; teskari Ackermann funksiyasi bilan chegara shu ishga nisbat beriladi"
  - id: clrs
    note: "Disjoint sets bobi: o'rmon ko'rinishidagi tuzilma, union by rank va path compression, ikkalasi birgalikdagi amortizatsiyalangan baho"
  - id: cp-algo
    note: "Disjoint Set Union maqolasi: naiv, size/rank bo'yicha birlashtirish va path compression variantlari; teskari Ackermann funksiyasi bilan baho, amaliy qo'llanishlar"
quiz:
  - q: "Naiv DSU: union(a, b) = parent[find(a)] = find(b). union(0,1), union(1,2), ..., union(n-2,n-1) ketma-ketligidan keyin find(0) nechta qadam bosadi?"
    options:
      - "1: 0 to'g'ridan-to'g'ri oxirgi ildizga ulangan"
      - "log2 n: daraxt har union'da ikkiga bo'linadi"
      - "n - 1: daraxt zanjir, 0 eng chetda turadi"
      - "n / 2: ildizlar navbat bilan ikki tomonga"
    answer: 2
    explain: "union(0,1): 0 ning ildizi 1 ga ulanadi; union(1,2): 1 ning ildizi 2 ga ulanadi, va hokazo. Natija zanjir 0 -> 1 -> 2 -> ... -> n-1, find(0) n - 1 qadam. Ildizlarni tartibsiz ulash daraxtni cheksiz chuqurlashtiradi. Union by size bu holatda balandlikni 1 da ushlab turardi."
  - q: "Union by size bilan 10^6 elementli DSU da eng chuqur daraxt balandligi (qirralar soni) ko'pi bilan nechta bo'lishi mumkin?"
    options:
      - "19: floor(log2 10^6)"
      - "1000: kvadrat ildiz"
      - "10^6 - 1"
      - "4: teskari Ackermann"
    answer: 0
    explain: "Tugunning chuqurligi faqat uning ildizi kattaroq daraxt ostiga tushganda 1 ga oshadi va shunda daraxt hajmi kamida ikki baravar bo'ladi. Hajm n dan oshmagani uchun chuqurlik ko'pi bilan log2 n marta oshadi. 19 aynan shu: 2^19 = 524 288 <= 10^6 < 2^20. Teskari Ackermann balandlik emas, amortizatsiyalangan vaqt bahosi (path compression bilan)."
  - q: "Yo'nalishsiz grafning qirralarini ketma-ket DSU ga qo'shayotganda union(u, v) false qaytardi (ya'ni u va v allaqachon bir to'plamda). Bu nimani bildiradi?"
    options:
      - "Xato yuz berdi: union'ni bekor qilib, qirrani qayta kiritish kerak"
      - "Qirra sikl hosil qiladi: u va v orasida yo'l allaqachon bor"
      - "Graf to'liq bog'langan bo'ldi: endi hamma tugunlar bitta to'plamda"
      - "u yoki v ning ildizi almashdi, lekin to'plamlar soni 1 ga kamaydi"
    answer: 1
    explain: "Bir to'plamda bo'lish = qirralar orqali yo'l borligi. Yangi qirra shu ikki tugunni yana ulaydi: sikl yopiladi. Kruskal (62-dars) aynan shu qoida bilan sikl hosil qiladigan qirralarni tashlab ketadi. Graf bog'langanligi komponentlar soni 1 bo'lganda aniqlanadi, bitta false bilan emas."
  - q: "find(x) da path compression (yoki path halving) qo'llandi. Keyin nima o'zgaradi?"
    options:
      - "x o'z to'plamidan ajralib, ildizi qisqaroq bo'lgan boshqa to'plamga o'tadi"
      - "To'plamning ildizi o'zgaradi: x yuqoriga ko'tarilib, yangi ildiz bo'ladi"
      - "Hech narsa o'zgarmaydi: find faqat o'qiydi va ildizning raqamini qaytaradi"
      - "Yo'ldagi tugunlar ildizga yaqinlashadi, to'plamlar o'zgarmaydi"
    answer: 3
    explain: "Compression faqat ichki tuzilmani tekislaydi: bir to'plamdagi hamma tugunlar shu to'plamda qoladi, ildiz o'sha-o'sha. Foyda keyingi so'rovlarda: tugunlar ildizga to'g'ridan-to'g'ri ulanadi. Shuning uchun natija mantig'i buzilmasdan amortizatsiyalangan narx tushadi."
  - q: "Quyidagi amallardan qaysi birini oddiy DSU samarali qo'llab-quvvatlamaydi?"
    options:
      - "Ikkita to'plamni bittaga birlashtirish amalini"
      - "Ikki element bir to'plamda ekanini tekshirishni"
      - "Qirrani o'chirib, komponent bo'linishini kuzatish"
      - "Komponentlar sonini o'zgarishlarda ushlab turishni"
    answer: 2
    explain: "DSU faqat birlashtirishni biladi: ota-ona ko'rsatkichlari tugunlarni komponent ichida qaysi qirra birlashtirganini eslamaydi, shuning uchun o'chirishni bekor qilib bo'lmaydi. O'chirishlar oldindan ma'lum bo'lsa, vaqtni teskari aylantirib (oxirgi holatdan boshlab qo'shib borish) yechiladi. Qolgan uchta amal DSU ning asosiy imkoniyati."
  - q: "Quick-find: har tugun uchun komponent raqami massivda; find - bitta o'qish, union - bir komponent raqamini boshqasiga almashtirish (butun massiv bo'ylab). n - 1 ta ketma-ket union ning jami narxi?"
    options:
      - "Theta(n^2) eng yomon holatda: har union O(n)"
      - "Theta(n log n): har element log n marta yoziladi"
      - "Theta(n): har union bitta raqamni almashtiradi"
      - "O(n): har union O(1), chunki find bitta o'qish"
    answer: 0
    explain: "Almashtirish massivdagi n ta (yoki to'plam hajmicha) yozuvni o'zgartiradi. n - 1 ta union jami n^2 tartibida yozish: dars boshidagi tajribada n = 4000 da 8 million yozuv. Daraxt ko'rinishidagi DSU union ni ildizlarni bog'lashgacha, ya'ni bitta yozuvgacha tushiradi."
task:
  title: "Qirra qo'shilgach komponentlar soni"
  prompt: |
    n ta tugun (0 dan n - 1 gacha), boshida hech qanday qirra yo'q: n ta komponent. Qirralar ro'yxati berilgan tartibda birin-ketin qo'shiladi.

    `componentsAfterEach(n, edges)` uzunligi `edges.length` bo'lgan massiv qaytarsin: `result[i]` - birinchi `i + 1` ta qirra qo'shilgandan keyingi komponentlar soni. Qirra allaqachon bog'langan ikki tugunni ulasa (takror qirra, sikl yopuvchi qirra yoki o'ziga halqa), komponentlar soni o'zgarmaydi.

    Cheklovlar: 1 <= n <= 100 000, qirralar soni 300 000 gacha. Kirishni o'zgartirmang.

    Misollar:
    - n = 4, edges = [[0,1],[1,2],[0,2]] -> `[3,2,2]`
    - n = 3, edges = [] -> `[]`
    - n = 3, edges = [[1,1],[0,1],[0,1]] -> `[3,2,2]`
  lang: ts
  starter: |
    function componentsAfterEach(n: number, edges: [number, number][]): number[] {
      const parent = new Int32Array(n);
      const size = new Int32Array(n).fill(1);
      for (let i = 0; i < n; i++) parent[i] = i;

      function find(x: number): number {
        while (parent[x] !== x) {
          parent[x] = parent[parent[x]]; // path halving
          x = parent[x];
        }
        return x;
      }

      let count = n;
      const result: number[] = [];
      for (const [a, b] of edges) {
        let ra = find(a);
        let rb = find(b);
        // Hozir ildizlar teng bo'lsa ham son kamaytiriladi
        if (size[ra] < size[rb]) [ra, rb] = [rb, ra];
        parent[rb] = ra;
        size[ra] += size[rb];
        count--;
        result.push(count);
      }
      return result;
    }

    console.log(JSON.stringify(componentsAfterEach(4, [[0, 1], [1, 2], [0, 2]])));
  solution: |
    function componentsAfterEach(n: number, edges: [number, number][]): number[] {
      const parent = new Int32Array(n);
      const size = new Int32Array(n).fill(1);
      for (let i = 0; i < n; i++) parent[i] = i;

      function find(x: number): number {
        while (parent[x] !== x) {
          parent[x] = parent[parent[x]]; // path halving
          x = parent[x];
        }
        return x;
      }

      let count = n;
      const result: number[] = [];
      for (const [a, b] of edges) {
        let ra = find(a);
        let rb = find(b);
        if (ra !== rb) {
          // kichik daraxt kattasining ostiga ulanadi
          if (size[ra] < size[rb]) [ra, rb] = [rb, ra];
          parent[rb] = ra;
          size[ra] += size[rb];
          count--;
        }
        result.push(count);
      }
      return result;
    }

    console.log(JSON.stringify(componentsAfterEach(4, [[0, 1], [1, 2], [0, 2]])));
  solutionNotes: |
    - G'oya: DSU. Har qirra uchun ikkala uchining ildizini topamiz. Ildizlar har xil bo'lsa to'plamlarni birlashtiramiz va komponentlar sonini bittaga kamaytiramiz; bir xil bo'lsa hech narsa o'zgarmaydi.
    - Union by size va path halving bilan har amal amortizatsiyalangan deyarli O(1): jami O((n + m) * alpha(n)).
    - Xotira O(n): `parent` va `size` massivlari. Qirralar saqlanmaydi.
    - Starter xatosi: ildizlar teng bo'lgan holatni tekshirmaydi va har qirra uchun sonni kamaytiradi. Takror qirra, sikl va halqada son noto'g'ri tushadi.
  checklist:
    - "Birlashtiruvchi qirra sonni 1 ga kamaytiradi"
    - "Takror qirra, sikl yopuvchi qirra va o'ziga halqa sonni o'zgartirmaydi"
    - "Qirra yo'q bo'lsa bo'sh massiv"
    - "Zanjir ko'rinishidagi 100 000 qirrada tez ishlaydi (naiv o'rmon yoki har qirrada BFS emas)"
    - "Natija har bir qirradan keyingi holatni beradi (faqat oxirgisini emas)"
---

## Muammo

Tarmoq monitoringi: 100 000 ta qurilma, ular orasida kabel ulanishlari ketma-ket paydo bo'ladi. Ikki turdagi hodisa keladi: "a va b orasida kabel ulandi" va "a bilan b bir-biriga yetib oladimi?". Ikkinchi savolga javob har safar tez bo'lishi kerak, qirralar esa qo'shilib boraveradi.

Birinchi urinish: har so'rovda BFS yoki DFS (53- va 54-darslar), har biri O(V + E). 100 000 so'rov va yuz minglab qirrada bu 10^10 tartibidagi ish. Ikkinchi urinish: har qurilma uchun komponent raqamini massivda saqlash (**quick-find**). So'rov O(1), lekin ulanish paytida bir komponentning hamma elementlari yangi raqamga o'tkaziladi:

```ts run
function quickFindWrites(n: number): number {
  const label: number[] = Array.from({ length: n }, (_, i) => i);
  let writes = 0;
  // union(i, i + 1): i komponentidagi hamma elementni i + 1 komponentiga o'tkazamiz
  for (let i = 0; i + 1 < n; i++) {
    const from = label[i];
    const to = label[i + 1];
    for (let x = 0; x < n; x++) {
      if (label[x] === from) {
        label[x] = to;
        writes++;
      }
    }
  }
  return writes;
}

for (const n of [1000, 2000, 4000]) console.log(`n=${n} yozuvlar=${quickFindWrites(n)}`);
```

```text
n=1000 yozuvlar=499500
n=2000 yozuvlar=1999000
n=4000 yozuvlar=7998000
```

n ikki baravar oshganda yozuvlar to'rt baravar: n(n - 1) / 2. Bundan tashqari har union butun massivni skan qiladi. Bizga ikkala amal ham arzon bo'lgan tuzilma kerak: **Union-Find** yoki **DSU (Disjoint Set Union)**.

## Asosiy g'oya

### O'rmon

DSU tugunlarni **o'zaro kesishmaydigan to'plamlarga** ajratadi. Operatsiyalar:

- `find(x)` - x joylashgan to'plamning vakili (ildizi). Ikki element bir to'plamda faqat va faqat `find(a) === find(b)` bo'lsa.
- `union(a, b)` - a va b to'plamlarini birlashtirish.

Kuzatish: har to'plam uchun hamma elementlarning raqamini saqlash shart emas. Har tugun faqat bitta **ota-ona** ko'rsatkichini (`parent`) saqlasin. Ildiz - o'z ota-onasi bo'lgan tugun. To'plam - ildizli daraxt, butun tuzilma - o'rmon.

- `find(x)`: ota-onalar bo'ylab ildizgacha yuramiz.
- `union(a, b)`: `find(a)` va `find(b)` ildizlarini topamiz; har xil bo'lsa bittasini ikkinchisining ostiga ulaymiz. Bu bitta yozuv.

Boshida `parent[i] = i`: n ta bir elementli to'plam.

### Naiv o'rmonning muammosi

Ildizlar qanday ulanishi muhim. `parent[find(a)] = find(b)` qoidasi bilan zanjirli unionlar (0,1), (1,2), (2,3), ... daraxtni uzun zanjirga aylantiradi, `find(0)` n - 1 qadam. Quyida bu va yaxshilangan variant solishtiriladi: size bo'yicha ulash.

```ts run
function maxDepthNaive(n: number): number {
  const parent: number[] = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) x = parent[x];
    return x;
  };
  for (let i = 0; i + 1 < n; i++) parent[find(i)] = find(i + 1);
  let steps = 0;
  for (let x = 0; parent[x] !== x; x = parent[x]) steps++;
  return steps; // find(0) qadamlari
}

function maxDepthBySize(n: number): number {
  const parent: number[] = Array.from({ length: n }, (_, i) => i);
  const size: number[] = new Array(n).fill(1);
  const find = (x: number): number => {
    while (parent[x] !== x) x = parent[x];
    return x;
  };
  for (let i = 0; i + 1 < n; i++) {
    let a = find(i);
    let b = find(i + 1);
    if (size[a] < size[b]) [a, b] = [b, a];
    parent[b] = a; // kichik daraxt kattasining ostiga
    size[a] += size[b];
  }
  let worst = 0;
  for (let x = 0; x < n; x++) {
    let d = 0;
    for (let y = x; parent[y] !== y; y = parent[y]) d++;
    worst = Math.max(worst, d);
  }
  return worst;
}

for (const n of [1000, 10000, 100000]) {
  console.log(`n=${n} naiv find(0)=${maxDepthNaive(n)} size bilan eng chuqur=${maxDepthBySize(n)}`);
}
```

```text
n=1000 naiv find(0)=999 size bilan eng chuqur=1
n=10000 naiv find(0)=9999 size bilan eng chuqur=1
n=100000 naiv find(0)=99999 size bilan eng chuqur=1
```

Naiv usulda find(0) n - 1 qadam, size bilan ulaganda eng chuqur tugunning chuqurligi 1 (bu ketma-ketlikda har safar bir elementli daraxt katta daraxt ostiga ulanadi). Umumiy holat uchun kafolat quyida isbotlanadi.

### Ikki yaxshilash

1. **Union by size (yoki rank).** Kichik daraxt ildizini kattasining ostiga ulaymiz. Hajm `size[root]` da saqlanadi.
2. **Path compression.** `find` ichida o'tgan tugunlarni ildizga yaqinlashtiramiz. Eng sodda iterativ shakl - **path halving**: yo'lda har tugunning ota-onasini bobosiga ko'tarish.

```ts
function find(x: number): number {
  while (parent[x] !== x) {
    parent[x] = parent[parent[x]]; // path halving
    x = parent[x];
  }
  return x;
}
```

Quyidagi kod to'liq DSU va sakkiz elementdagi qo'lda trace.

```ts run
class DSU {
  readonly parent: Int32Array;
  private size: Int32Array;
  components: number;

  constructor(n: number) {
    this.parent = new Int32Array(n);
    this.size = new Int32Array(n).fill(1);
    for (let i = 0; i < n; i++) this.parent[i] = i;
    this.components = n;
  }

  find(x: number): number {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]];
      x = this.parent[x];
    }
    return x;
  }

  union(a: number, b: number): boolean {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) return false; // allaqachon bir to'plamda
    if (this.size[ra] < this.size[rb]) [ra, rb] = [rb, ra];
    this.parent[rb] = ra;
    this.size[ra] += this.size[rb];
    this.components--;
    return true;
  }

  connected(a: number, b: number): boolean {
    return this.find(a) === this.find(b);
  }
}

const dsu = new DSU(8);
const ops: [number, number][] = [[0, 1], [2, 3], [0, 2], [4, 5], [6, 7], [4, 6], [0, 4], [3, 7]];
for (const [a, b] of ops) {
  const merged = dsu.union(a, b);
  console.log(`union(${a},${b}) ${merged} parent=${Array.from(dsu.parent).join(" ")} komponentlar=${dsu.components}`);
}
console.log("connected(1, 7):", dsu.connected(1, 7));
```

```text
union(0,1) true parent=0 0 2 3 4 5 6 7 komponentlar=7
union(2,3) true parent=0 0 2 2 4 5 6 7 komponentlar=6
union(0,2) true parent=0 0 0 2 4 5 6 7 komponentlar=5
union(4,5) true parent=0 0 0 2 4 4 6 7 komponentlar=4
union(6,7) true parent=0 0 0 2 4 4 6 6 komponentlar=3
union(4,6) true parent=0 0 0 2 4 4 4 6 komponentlar=2
union(0,4) true parent=0 0 0 2 0 4 4 6 komponentlar=1
union(3,7) false parent=0 0 0 0 0 4 4 4 komponentlar=1
connected(1, 7): true
```

Hand-trace: dastlab `parent = 0 1 2 3 4 5 6 7`. union(0,1): ikkala hajm 1, teng bo'lsa a (0) ildiz qoladi, `parent[1] = 0`. union(2,3): `parent[3] = 2`. union(0,2): hajmlar 2 va 2, `parent[2] = 0`. Shu kabi union(4,5) da `parent[5] = 4`, union(6,7) da `parent[7] = 6`, union(4,6) da `parent[6] = 4`. union(0,4): hajmlar 4 va 4, `parent[4] = 0`. Oxirgi union(3,7) false: 3 va 7 allaqachon 0 ostida. Oxirgi union'dan oldingi daraxt (union(0,4) dan keyin):

```mermaid
graph TD
  0 --> 1
  0 --> 2
  0 --> 4
  2 --> 3
  4 --> 5
  4 --> 6
  6 --> 7
```

Eng chuqur tugun 7: chuqurlik 3 = log2 8. Bu hajmi 8 ga yetgan va balandligi eng katta bo'lishi mumkin bo'lgan daraxt.

## Chuqurroq: nega bu tez

### Union by size: balandlik log n

**Teorema.** Union by size bilan qurilgan har bir daraxtda har tugunning chuqurligi <= log2 n.

Isbot. Tugun x ning chuqurligi faqat uning ildizi r1 (daraxt hajmi s1) boshqa daraxt ildizi r2 (hajm s2 >= s1) ostiga ulanganda 1 ga oshadi. Yangi daraxt hajmi s1 + s2 >= 2 * s1: x tegishli daraxt hajmi kamida ikki baravar oshdi. Hajm n dan oshmaydi, shuning uchun bunday hodisa ko'pi bilan log2 n marta bo'ladi. Boshida chuqurlik 0, demak oxirida <= log2 n. Shuning uchun `find` eng yomon holatda O(log n), `union` ham.

### Path compression va amortizatsiya

Path compression bilan daraxt tekislanadi: `find` yo'lidagi tugunlar ildizga (halving da yarmi) yaqinlashadi va keyingi `find` lar qisqa bo'ladi. Faqat compression (union by size'siz) amortizatsiyalangan O(log n) beradi (cp-algorithms bu bahoni isbotsiz keltiradi), faqat union by size esa har amal uchun O(log n) eng yomon holat. **Ikkalasi birgalikda** m ta amal uchun jami O(m * alpha(n)), bu yerda alpha(n) - **teskari Ackermann funksiyasi**: u shu qadar sekin o'sadiki, hamma amaliy n uchun 4 dan oshmaydi (cp-algorithms bu chegarani n < 10^600 deb keltiradi). Bu baho Tarjan 1975 yilgi maqolasi bilan bog'langan, to'liq isboti CLRS'da (isbot murakkab, bu darsda keltirilmaydi). Amalda har amal "deyarli konstanta" deb olinadi, lekin qat'iy O(1) emas.

Eslatma: bu amortizatsiyalangan baho (5-dars): bitta `find` uzoq ishlashi mumkin, lekin ketma-ket amallar yig'indisi kichik.

### Rank yoki size

Ba'zi darsliklar `rank` (balandlikka yuqori chegara) ishlatadi. Size soddaroq va qo'shimcha foyda beradi: har komponent hajmini bepul biladi. Ikkalasi bir xil asimptotik natija beradi. Path compression rank'ni aniq balandlikka tenglamaydi, shuning uchun rank "yuqori chegara" bo'lib qoladi.

### Tajriba: path halving ta'siri

Quyida 100 000 elementda tasodifiy (seed'li generator bilan, har safar bir xil) 100 000 ta union va keyin 100 000 ta find bajariladi. Ikki variant: faqat union by size va union by size + path halving. O'lchov: ota-ona bo'ylab qilingan jami qadamlar soni (vaqt emas, shuning uchun mashinaga bog'liq emas).

```ts run
function experiment(halving: boolean): number {
  const n = 100000;
  const parent = new Int32Array(n);
  const size = new Int32Array(n).fill(1);
  for (let i = 0; i < n; i++) parent[i] = i;
  let hops = 0;
  const find = (x: number): number => {
    while (parent[x] !== x) {
      if (halving) parent[x] = parent[parent[x]];
      x = parent[x];
      hops++;
    }
    return x;
  };
  let seed = 2024;
  const next = (): number => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed % n;
  };
  for (let i = 0; i < n; i++) {
    let a = find(next());
    let b = find(next());
    if (a === b) continue;
    if (size[a] < size[b]) [a, b] = [b, a];
    parent[b] = a;
    size[a] += size[b];
  }
  hops = 0; // faqat keyingi find lar hisobda
  for (let i = 0; i < n; i++) find(next());
  return hops;
}

console.log("faqat size:", experiment(false));
console.log("size + halving:", experiment(true));
```

```text
faqat size: 195332
size + halving: 99882
```

Natija: faqat size bilan 100 000 ta find 195 332 qadam oldi (o'rtacha 2 ga yaqin), halving bilan 99 882 (o'rtacha 1 ga yaqin): qadamlar deyarli ikki baravar kam, chunki oldingi find lar yo'lni qisqartirib ketgan. Tasodifiy unionlarda size o'zi balandlikni kichik ushlaydi, shuning uchun farq shu darajada; uzun yo'llar hosil bo'ladigan kirishlarda compression ta'siri kattaroq bo'ladi. Bu tajriba faqat shu kirish va seed uchun, asimptotik bahoning o'rnini bosmaydi.

### Rekursiv yoki iterativ find

Rekursiv `find` (ota-onani rekursiv topib, qaytishda ildizga ulash) compression'ni chiroyli yozadi, lekin balandligi katta bo'lsa call stack chuqurligini oshiradi. Union by size bilan chuqurlik log n, shuning uchun xavfsiz; faqat compression bilan esa zanjir hosil bo'lishi mumkin. Iterativ path halving bu savolni umuman yo'qotadi (32-dars).

### Komponentlarga qo'shimcha ma'lumot

Har ildizda to'plam haqidagi ma'lumotni (hajm, yig'indi, minimum, kerakli element) saqlash mumkin va `union` da birlashtirish: `sum[ra] += sum[rb]`. Faqat ildizdagi qiymat haqiqiy, boshqa tugundagisi eskirgan bo'lishi mumkin.

### Qo'llanishlar

- **Komponentlar soni, onlayn.** Qirra qo'shilganda `components--` faqat `union` true qaytsa (mashq).
- **Sikl aniqlash (yo'nalishsiz).** `union(u, v)` false bo'lsa qirra sikl hosil qiladi. Bir o'tishda hamma qirralar uchun O(m * alpha) (54-darsdagi DFS ga muqobil).
- **Minimal spanning tree.** Kruskal algoritmi qirralarni vazn bo'yicha saralab, sikl hosil qilmaydiganlarini oladi (62-dars).
- **Grid'da yer qo'shish.** Katak-katak yer paydo bo'lganda orollar sonini yangilash (55-dars): id = r * C + c.
- **Guruhlash.** Ekvivalentlik munosabatlari: bir xil email'li akkauntlarni birlashtirish, bir xil bog'langan fayllar. Kalitlar satr bo'lsa `Map` bilan raqamga aylantiring (52-dars).

### Cheklovlar

DSU faqat birlashtirishni biladi. Qirrani o'chirish (to'plamni bo'lish) qo'llab-quvvatlanmaydi. O'chirishlar oldindan ma'lum bo'lsa, vaqtni teskari aylantirish usuli bor: oxirgi holatdan boshlab qirralarni teskari tartibda qo'shamiz. DSU yo'lni ham saqlamaydi: "bog'langanmi" ni biladi, "qaysi yo'l bilan" ni emas. Yo'l kerak bo'lsa BFS (53-dars).

## Misol: komponentlar soni

Mashq yuqoridagi `DSU` dan bitta narsani chiqarib oladi: har qirradan keyingi komponentlar soni. Starter union by size va path halving'ni o'z ichiga oladi, lekin ildizlar tengligini tekshirmay har qirrada sonni kamaytiradi.

### Mashq: komponentlar soni

Starter'da `ra === rb` holatini hal qiling: ildizlar teng bo'lsa hech narsa o'zgarmaydi va son kamaymaydi.

```ts run
function componentsAfterEach(n: number, edges: [number, number][]): number[] {
  const parent = new Int32Array(n);
  const size = new Int32Array(n).fill(1);
  for (let i = 0; i < n; i++) parent[i] = i;

  function find(x: number): number {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]; // path halving
      x = parent[x];
    }
    return x;
  }

  let count = n;
  const result: number[] = [];
  for (const [a, b] of edges) {
    let ra = find(a);
    let rb = find(b);
    // Hozir ildizlar teng bo'lsa ham son kamaytiriladi
    if (size[ra] < size[rb]) [ra, rb] = [rb, ra];
    parent[rb] = ra;
    size[ra] += size[rb];
    count--;
    result.push(count);
  }
  return result;
}

console.log(JSON.stringify(componentsAfterEach(4, [[0, 1], [1, 2], [0, 2]])));
```

```ts test
const js = (a: number[]) => JSON.stringify(a);
check("uchburchak: oxirgi qirra son o'zgartirmaydi", () => js(componentsAfterEach(4, [[0, 1], [1, 2], [0, 2]])) === js([3, 2, 2]));
check("qirra yo'q", () => js(componentsAfterEach(3, [])) === js([]));
check("halqa va takror qirralar", () => js(componentsAfterEach(3, [[1, 1], [0, 1], [0, 1]])) === js([3, 2, 2]));
check("hammasi bir komponentga", () => js(componentsAfterEach(4, [[0, 1], [2, 3], [1, 2]])) === js([3, 2, 1]));
check("bitta tugun, halqa", () => js(componentsAfterEach(1, [[0, 0]])) === js([1]));
check("qirra ikki yo'nalishda takrorlanadi", () => js(componentsAfterEach(2, [[0, 1], [1, 0]])) === js([1, 1]));
check("zanjir 100000: n - 1 dan 1 gacha tushadi", () => {
  const n = 100000;
  const edges: [number, number][] = [];
  for (let i = 0; i + 1 < n; i++) edges.push([i, i + 1]);
  const start = Date.now();
  const res = componentsAfterEach(n, edges);
  return res[0] === n - 1 && res[n - 2] === 1 && res.length === n - 1 && Date.now() - start < 1500;
});
check("200000 ta bir xil qirra: faqat birinchisi birlashtiradi", () => {
  const edges: [number, number][] = [];
  for (let i = 0; i < 200000; i++) edges.push([0, 1]);
  const res = componentsAfterEach(100000, edges);
  return res[0] === 99999 && res[199999] === 99999;
});
```

Tuzatish: `if (ra !== rb) { ... count--; }` ichiga ulashni va kamaytirishni oling; `result.push(count)` esa shartdan tashqarida qoladi (har qirradan keyin bitta yozuv). Bu bitta o'zgarish takror qirra, sikl yopuvchi qirra va halqani to'g'ri hisoblaydi.

## Qachon qo'llamaslik kerak

- **Qirralar o'chirilsa.** DSU to'plamlarni bo'la olmaydi. Dinamik bog'langanlik uchun maxsus tuzilmalar kerak (bu kurs doirasidan tashqari). Offline bo'lsa, teskari vaqt hiylasi.
- **Yo'l yoki masofa kerak bo'lsa.** DSU faqat "bog'langanmi" ga javob beradi. Yo'l uchun BFS/DFS, masofa uchun BFS yoki Dijkstra (53-, 58-darslar).
- **Bir marta statik hisob.** Graf o'zgarmasa va bog'langanlik bir marta kerak bo'lsa, bitta DFS/BFS (O(V + E)) yetarli va soddaroq. DSU onlayn so'rovlar yoki qirralar ketma-ketligi bo'lganda yutadi.
- **Yo'nalishli bog'langanlik.** DSU yo'nalishsiz ("ikki tomonlama") munosabatni modellaydi. "a dan b ga yetib bo'ladimi" yo'nalishli grafda kuchli bog'langan komponentlar (64-dars) bilan bog'liq, DSU yetmaydi.
- **Elementlar oldindan raqamlanmagan va juda ko'p bo'lsa.** `Map` bilan DSU qurish mumkin, lekin massivdan sekinroq; mumkin bo'lsa raqamlang.

## Intervyuda

Belgilar: "qirralar ketma-ket qo'shiladi", "bog'langanmi", "nechta guruh", "birlashtir", "bir xil guruhda bormi", "ortiqcha (sikl yopuvchi) qirrani top". DSU yozish uchun 15-20 qator: `parent`, `find` (halving), `union` (size), `components`. Qo'lda yozishga tayyor turing.

Tez-tez uchraydigan xatolar:

- `union` da ildizlarni emas, tugunlarning o'zini ulash (`parent[a] = b`): daraxt strukturasi buziladi.
- Ildizlar tengligini tekshirmaslik: komponentlar soni noto'g'ri, size ikki marta qo'shiladi.
- Union by size'siz va compression'siz yozib, chuqur zanjirda sekinlashish.
- Rekursiv `find` chuqur zanjirda RangeError.
- Komponent hajmini ildizdan emas, ixtiyoriy tugundan o'qish.

Mashhur masalalar (nomlari): "Number of Connected Components in an Undirected Graph", "Redundant Connection" (sikl yopuvchi qirra), "Accounts Merge" (guruhlash), "Number of Islands II" (grid'da yer qo'shilib boradi), "Graph Valid Tree".

## Xulosa

- DSU to'plamlarni ildizli daraxtlar o'rmoni sifatida saqlaydi: `find` ildizni, `union` ikki ildizni bog'laydi. Ikki element bir to'plamda faqat va faqat ildizlari teng bo'lsa.
- Naiv ulash zanjir hosil qiladi (find O(n)); quick-find esa union da O(n). Ikkalasi ham n ta amalda n^2 tartibida.
- Union by size: kichik daraxt kattasi ostiga. Chuqurlik <= log2 n, chunki chuqurlik oshganda daraxt hajmi ikki baravar bo'ladi.
- Path compression (halving) yo'lni tekislaydi. Ikkalasi birgalikda amortizatsiyalangan O(alpha(n)) beradi, alpha hamma amaliy n uchun 4 dan oshmaydi.
- `union` false qaytarsa, bu qirra sikl hosil qiladi (Kruskal, "ortiqcha qirra" masalalari). Komponentlar soni faqat muvaffaqiyatli union da kamayadi.
- DSU o'chirishni, yo'lni va yo'nalishli bog'langanlikni bermaydi: shunda BFS/DFS yoki SCC kerak.
