---
n: 46
slug: red-black-btree
title: "Red-black tree va B-tree: DB indekslari bilan bog'lanish"
summary: "Balanslangan daraxtning ikkita yo'li: xotiradagi binary daraxt (red-black tree, balandligi 2 log2(n+1) dan oshmaydi) va diskka mo'ljallangan ko'p shoxli B-tree (balandlik fanout bilan keskin kamayadi). Left-leaning red-black qo'shish, 2-3-4 daraxt bilan bog'liqlik, B-tree split jadvali, PostgreSQL indeksi misolida sahifa va balandlik."
duration: 55
sources:
  - id: clrs
    note: "Red-black tree va B-tree boblari: red-black xossalari, balandlik chegarasi isboti, B-tree'da minimal daraja va split"
  - id: bayer-btree
    note: "B-tree g'oyasi birinchi marta: katta saralangan indeksni sahifalarga bo'lib saqlash va balansni qo'shish/o'chirishda saqlash"
  - id: pg-btree
    note: "PostgreSQL hujjatlari, 65.1: btree multi-way balanced tree; har daraja sahifalarning ikki yo'nalishli ro'yxati; barglar sahifalarning 99% dan ko'pini tashkil qiladi; page split yuqoriga tarqaladi; yozuv hajmi sahifaning uchdan biridan sal ko'prog'idan oshmasligi kerak (hujjatda 'approximately one-third')"
quiz:
  - q: "Red-black tree'da ildizdan har bir bo'sh havolagacha qora tugunlar soni bir xil bo'lishi va qizil tugunning bolasi qizil bo'lmasligi nimaga kafolat beradi?"
    options:
      - "Eng uzun yo'l eng qisqasidan ko'pi bilan 2 baravar uzun bo'lishiga"
      - "Hamma barglar ildizdan aynan bir xil chuqurlikda joylashishiga"
      - "Qidiruv rang bo'yicha yo'naltirilib, O(1) vaqtda ishlashiga"
      - "Qo'shishda rang almashtirish yetib, rotatsiya kerak bo'lmasligiga"
    answer: 0
    explain: "Qora tugunlar soni hamma yo'lda teng bo'lgani uchun eng qisqa yo'l kamida h_qora uzunlikda, qizillar faqat qora tugunlar orasiga joylasha oladi, shuning uchun eng uzun yo'l ko'pi bilan 2 * h_qora. Barglar bir xil chuqurlikda bo'lishi B-tree xossasi, red-black'da emas. Qidiruv O(log n), qo'shishda esa rotatsiya va rang almashtirish bo'ladi."
  - q: "n = 10^9 ta kalit uchun B-tree'ning har bir tugunida eng ko'pi bilan 1000 ta farzand bor. Eng kam necha daraja yetadi?"
    options:
      - "30 daraja: farzandlar soni qidiruv chuqurligiga ta'sir qilmaydi"
      - "4 daraja: 3 daraja ko'pi bilan 999 999 999 kalit sig'diradi"
      - "3 daraja: 1000^3 = 10^9 bo'lgani uchun hamma kalit sig'adi"
      - "2 daraja: ildiz va 1000 farzand 10^9 kalitga yetib ortadi"
    answer: 1
    explain: "Eng ko'pi bilan c farzandli daraxt h darajada c^h - 1 kalit sig'diradi. 1000^3 - 1 = 999 999 999 < 10^9, shuning uchun uch daraja yetmaydi, 4 daraja (10^12 - 1) yetadi. Binary daraxtda 2^30 - 1 > 10^9, shuning uchun 30 daraja kerak. 'c^h kalit' deb hisoblash (nol-bitta farqi) 3 darajaga olib kelardi: formulada minus 1 muhim. Bu farq diskdagi sahifa o'qishlari soniga to'g'ridan-to'g'ri o'tadi."
  - q: "B-tree'da barg sahifasi to'lib, yangi kalit sig'maganda nima bo'ladi?"
    options:
      - "Sahifa o'chirilib, undagi kalitlar boshqa barglarga qaytadan joylanadi"
      - "Butun daraxt qayta balanslanadi: barcha sahifalar O(n) da qayta yoziladi"
      - "Sahifa ikkiga bo'linib, o'rta kalit otaga ko'tariladi (yuqoriga tarqalishi mumkin)"
      - "Sahifa ostida yangi bola ochiladi va faqat shu shoxning balandligi bittaga oshadi"
    answer: 2
    explain: "Split mahalliy amal: faqat bitta yo'ldagi sahifalar o'zgaradi, ya'ni O(h). B-tree balandligi faqat ildiz bo'linganda oshadi, shuning uchun barcha barglar doim bir xil chuqurlikda qoladi. Qo'shniga ko'chirish (rotatsiya/borrow) ba'zi variantlarda bor, lekin split'siz bo'lmaydi."
  - q: "Left-leaning red-black tree'da qo'shishdan keyin h.right qizil, h.left esa qora bo'lib qoldi. Qaysi tuzatish kerak?"
    options:
      - "rotateRight(h): o'ngdagi qizil bola yuqoriga chiqadi"
      - "Hech narsa: o'ng qizil havola ruxsat etilgan holat"
      - "flipColors(h): h va ikkala bolaning rangi almashadi"
      - "rotateLeft(h): o'ngdagi qizil havola chap tomonga o'tadi"
    answer: 3
    explain: "Left-leaning variantda qizil havola faqat chapga qarashi kerak. O'ng qizil havola rotateLeft bilan chapga o'giriladi. flipColors ikkala bola ham qizil bo'lganda ishlatiladi (4-tugun bo'linadi), rotateRight esa ketma-ket ikkita chap qizil havola bo'lganda."
  - q: "Nega ma'lumotlar bazasi indeksi uchun BST yoki red-black tree emas, B-tree ishlatiladi?"
    options:
      - "B-tree qidiruvni O(1) da bajaradi, chunki har sahifa ichida hash jadval turadi"
      - "Red-black tree faqat xotirada ishlaydi, uning tugunlarini diskka yozib bo'lmaydi"
      - "B-tree sahifasida yuzlab kalit bor, shuning uchun diskka murojaat ancha kam"
      - "B-tree kalitlarni saralamay saqlaydi, shuning uchun qo'shish va qidirish tezroq"
    answer: 2
    explain: "Disk va SSD sahifa bo'yicha o'qiladi, bitta o'qish narxi katta. Binary daraxtda har bir qadam alohida sahifa bo'lishi mumkin: log2 n ga yaqin o'qish. B-tree sahifasida yuzlab kalit bor, shuning uchun balandlik 3-4 ga tushadi. Ikkala daraxt ham saralangan tartibni saqlaydi, ikkalasida qidiruv logarifmik."
  - q: "Quyidagi qaysi daraxt red-black emas? Barcha tugunlar qora, lekin chap bola bitta qora tugundan iborat, o'ng bola esa ikki qora tugun zanjiridan iborat."
    options:
      - "Red-black emas: yo'llarda qora tugunlar soni 2 va 3, teng emas"
      - "Red-black: barcha tugunlar qora bo'lsa, qoidalar o'z-o'zidan bajariladi"
      - "Red-black: ildiz qora va qizil-qizil juft yo'q, boshqa shart talab qilinmaydi"
      - "Red-black emas: hamma tuguni qora daraxt hech qanday shaklda bo'lmaydi"
    answer: 0
    explain: "To'rtta xossadan 'har bir yo'lda qora tugunlar soni teng' buzilgan: chap tomonda ildiz + 1 ta, o'ng tomonda ildiz + 2 ta qora tugun. Hammasi qora daraxt mumkin (mukammal to'la daraxt shunday), lekin shakli bunga mos bo'lishi shart."
task:
  title: "Red-black ranglash to'g'riligini tekshirish"
  prompt: |
    Binary daraxt tugunlari `{ key, red, left, right }` ko'rinishida. `isValidRedBlack(root)` funksiyasini yozing: u daraxtning ranglanishi red-black tree xossalariga mos kelsa `true` qaytarsin. Kalitlar tartibini (BST xossasini) tekshirish shart emas, faqat ranglar:

    1. Ildiz qora (bo'sh daraxt to'g'ri hisoblanadi).
    2. Qizil tugunning ikkala bolasi qora (yoki yo'q).
    3. Ildizdan har bir bo'sh havolagacha yo'lda qora tugunlar soni bir xil.

    Cheklovlar: n <= 10^5 tugun, daraxt balandligi 40 dan oshmaydi. Bo'sh havola (`null`) qora hisoblanadi.

    Misollar:
    - qora ildiz, ikkita qizil bola -> `true`
    - qora ildiz, qizil chap bola, uning qizil chap bolasi -> `false`
    - qora ildiz, chapda bitta qora tugun, o'ngda yo'q -> `false`
  lang: ts
  starter: |
    type RBNode = { key: number; red: boolean; left: RBNode | null; right: RBNode | null };

    function isValidRedBlack(root: RBNode | null): boolean {
      // Hozir faqat ildiz qora ekanini tekshiradi
      return root === null || !root.red;
    }

    const leaf = (key: number, red: boolean): RBNode => ({ key, red, left: null, right: null });
    console.log(isValidRedBlack({ key: 2, red: false, left: leaf(1, true), right: leaf(3, true) }));
  solution: |
    type RBNode = { key: number; red: boolean; left: RBNode | null; right: RBNode | null };

    function isValidRedBlack(root: RBNode | null): boolean {
      if (root === null) return true;
      if (root.red) return false;
      // blackHeight: qora tugunlar soni yoki -1 (xato)
      function blackHeight(node: RBNode | null): number {
        if (node === null) return 1;
        const left = blackHeight(node.left);
        const right = blackHeight(node.right);
        if (left === -1 || right === -1 || left !== right) return -1;
        if (node.red && ((node.left !== null && node.left.red) || (node.right !== null && node.right.red))) return -1;
        return left + (node.red ? 0 : 1);
      }
      return blackHeight(root) !== -1;
    }

    const leaf = (key: number, red: boolean): RBNode => ({ key, red, left: null, right: null });
    console.log(isValidRedBlack({ key: 2, red: false, left: leaf(1, true), right: leaf(3, true) }));
  solutionNotes: |
    - G'oya: post-order aylanishda har bir tugun uchun "qora balandlik"ni qaytaramiz, xato bo'lsa -1. Ikkala bolaning qora balandligi teng bo'lishi uchinchi xossani, qizil tugunning bolalari rangi ikkinchisini tekshiradi; ildiz rangi alohida tekshiriladi.
    - Murakkablik: har bir tugun bir marta ko'riladi, O(n) vaqt; rekursiya chuqurligi daraxt balandligiga teng (cheklov bo'yicha 40), shuning uchun qo'shimcha xotira O(h).
    - Nozik joylar: `null` havola qora hisoblanadi va qora balandlikka 1 beradi (hammasi uchun bir xil, shuning uchun taqqoslash buzilmaydi). Qizil ildiz alohida holat. Bitta tomon bo'sh, ikkinchisi bitta qora tugun bo'lsa qora balandliklar farq qiladi.
    - Faqat tashqi (bir qismdagi) tekshiruv yetmaydi: xato pastda bo'lsa ham -1 yuqoriga uzatilishi shart.
  checklist:
    - "Bo'sh daraxt true, qizil ildiz false"
    - "Qizil tugunning qizil bolasi false beradi"
    - "Qora balandliklari farq qiladigan daraxt false beradi"
    - "Hamma tugun qora mukammal daraxt va to'g'ri aralash ranglar true beradi"
    - "Har bir tugun bir marta ko'riladi: O(n)"
---

## Muammo

43-darsda BST'ni qurdik, 45-darsda uning eng yomon holati (tartiblangan kirish zanjirga aylantiradi) AVL rotatsiyalari bilan tuzatilishini ko'rdik. Endi savol boshqacha: balanslangan binary daraxtning o'zi yetadimi? Ikkita real vaziyat.

Birinchi: sizga tartiblangan lug'at kerak (kalit bo'yicha qidirish, qo'shish, o'chirish, "bu kalitdan kattasi nima" so'rovi). Barcha ma'lumot xotirada. AVL ishlaydi, lekin u qat'iy balansni talab qiladi: har qo'shish va o'chirishda balans faktorlari yangilanadi. Kutubxonalarda ko'pincha boshqa tuzilma uchraydi: red-black tree. U AVL'dan sal bo'shroq balanslangan, evaziga qayta qurish kamroq. Java'ning `TreeMap` sinfi hujjatda red-black tree asosida ekanini aytadi.

Ikkinchi: bir milliard qatorli jadvalda `WHERE id = 123456789` so'rovi. Indeks diskda turadi. Disk (va SSD) ma'lumotni baytma-bayt emas, sahifa (blok) bilan o'qiydi, bitta sahifa odatda bir necha KB. Agar indeks balanslangan binary daraxt bo'lsa va har bir tugun alohida sahifada joylashsa, qidiruv log2(10^9) = 30 ga yaqin sahifa o'qishni talab qiladi. Har bir o'qish xotiradagi bitta qadamdan ancha qimmat. Sahifaning ichida esa yuzlab kalit sig'adi, binary tugun uni deyarli bo'sh qoldiradi.

Ikkala holatda ham bitta g'oya: daraxt balandligini qanday kichik saqlash va uning narxi qancha. Birinchi yo'l daraxtni binary qoldirib, tugunlarga rang berish (red-black). Ikkinchi yo'l tugunni kengaytirish: tugunda ko'p kalit, ko'p farzand (B-tree). Avval hajmlarni solishtiramiz. Eng ko'pi bilan `c` farzandli tugunlardan iborat `h` darajali daraxt eng ko'pi bilan `c^h - 1` ta kalit sig'diradi (har tugunda c - 1 ta kalit; daraja bo'yicha 1, c, c^2, ... tugun, jami (c^h - 1)/(c - 1) tugun, har birida c - 1 kalit).

```ts run
// n ta kalit sig'adigan eng kam daraja soni: c^h - 1 >= n
function levels(n: number, children: number): number {
  let capacity = 0;
  let level = 0;
  let power = 1;
  while (capacity < n) {
    power *= children;
    capacity = power - 1;
    level++;
  }
  return level;
}

for (const n of [1000, 1_000_000, 1_000_000_000]) {
  console.log(
    `n=${n} binary=${levels(n, 2)} c=16:${levels(n, 16)} c=100:${levels(n, 100)} c=500:${levels(n, 500)}`,
  );
}
```

```text
n=1000 binary=10 c=16:3 c=100:2 c=500:2
n=1000000 binary=20 c=16:5 c=100:4 c=500:3
n=1000000000 binary=30 c=16:8 c=100:5 c=500:4
```

Uch qatorning mazmuni bitta: farzandlar soni 2 dan yuzlabga o'tganda daraja soni 30 dan 3-4 ga tushadi. Balandlikning bunday qisqarishi B-tree'ning mohiyati. Quyida avval xotiradagi binary yo'lni (red-black) ko'ramiz, keyin B-tree'ga o'tamiz va ularning o'zaro bog'liqligini ko'rsatamiz.

## Asosiy g'oya

### Red-black tree: ranglar balansni nazorat qiladi

Har bir tugunga bitta bit qo'shamiz: rangi, qizil yoki qora. Daraxt BST bo'lib, quyidagi xossalarni saqlaydi:

1. Har bir tugun qizil yoki qora.
2. Ildiz qora.
3. Qizil tugunning bolalari qora (ikkita qizil tugun ketma-ket kelmaydi).
4. Ildizdan har bir bo'sh havolagacha (`null`, bu qora hisoblanadi) yo'lda qora tugunlar soni teng. Bu son daraxtning qora balandligi.

Bu qoidalar nimaga yetadi? Qora balandlik `b` bo'lsin. Eng qisqa yo'lda faqat qora tugunlar bo'lishi mumkin, uzunligi `b`. Qizil tugunlar ketma-ket kelolmaydi, shuning uchun har bir yo'lda qizillar faqat qora tugunlar orasiga joylasha oladi va yo'lning uzunligi ko'pi bilan `2b`. Demak eng uzun yo'l eng qisqasidan ikki baravardan ko'p emas. Qat'iy balansdan (AVL) kichik chegara, lekin yetarli.

Balandlik chegarasini aniqlashtiramiz. Qora balandligi `b` bo'lgan daraxtda kamida `2^b - 1` ta ichki tugun bor (hamma yo'l kamida `b` uzunlikda, shuning uchun yuqori `b` daraja to'la). Balandlik `h` bo'lsa, qora balandlik kamida `h/2` (qizillar yarmidan ko'p emas). Demak `n >= 2^(h/2) - 1`, ya'ni `h <= 2 log2(n + 1)`. 10^6 ta kalit uchun bu chegara 40 atrofida, lekin real daraxtlarda balandlik odatda undan ancha kam.

### Qo'shish: left-leaning varianti

CLRS'dagi klassik red-black qo'shish ko'p holatga ega (amaki rangi, ichki va tashqi holat). Sedgewick va Wayne soddalashtirilgan left-leaning red-black BST'ni beradi: qizil havola faqat chapga qaraydi. Uchta tugun amali yetadi:

- `rotateLeft(h)`: o'ng bola qizil havola bilan bog'langan bo'lsa, uni chapga o'giradi. O'ng bola yangi ildiz bo'ladi, `h` uning chap qizil bolasiga aylanadi.
- `rotateRight(h)`: ketma-ket ikkita chap qizil havolani balanslaydi.
- `flipColors(h)`: ikkala bola qizil bo'lsa, ularni qora qilib, `h` ni qizil qiladi (qizil havola yuqoriga ko'tariladi).

Yangi tugun doim qizil bo'lib qo'shiladi (qora balandlik o'zgarmasin). Rekursiyadan qaytayotganda har bir tugunda uchta tekshiruv ketma-ket bajariladi: o'ng havola qizil va chap qora bo'lsa `rotateLeft`; chapda ketma-ket ikkita qizil bo'lsa `rotateRight`; ikkala bola qizil bo'lsa `flipColors`. Oxirida ildiz qora qilinadi.

Bu qoidalarning ma'nosini bilish uchun red-black tree'ni boshqa tuzilma bilan bog'laymiz: qizil havola "bu tugun yuqoridagi bilan bitta katta tugunning ichida" degani. Chap qizil havola bilan bog'langan ikki tugun birgalikda ikki kalitli, uch farzandli tugunga o'xshaydi (2-3 daraxt). Shu nuqtai nazardan `flipColors` to'lgan 4-tugunni bo'ladi: o'rta kalit yuqoriga chiqadi. Demak red-black tree aslida B-tree'ning binary shaklda yozilgan kichik varianti (2-3 yoki 2-3-4 daraxt). Bu bog'lanish tasodif emas: ikkalasi ham balansni "qo'shilganda faqat yuqoriga bo'linish" bilan saqlaydi.

```ts run
type RB = { key: number; red: boolean; left: RB | null; right: RB | null };

const isRed = (node: RB | null): boolean => node !== null && node.red;

function rotateLeft(h: RB): RB {
  const x = h.right as RB;
  h.right = x.left;
  x.left = h;
  x.red = h.red;
  h.red = true;
  return x;
}

function rotateRight(h: RB): RB {
  const x = h.left as RB;
  h.left = x.right;
  x.right = h;
  x.red = h.red;
  h.red = true;
  return x;
}

function flipColors(h: RB): void {
  h.red = true;
  (h.left as RB).red = false;
  (h.right as RB).red = false;
}

function put(h: RB | null, key: number): RB {
  if (h === null) return { key, red: true, left: null, right: null };
  if (key < h.key) h.left = put(h.left, key);
  else if (key > h.key) h.right = put(h.right, key);
  if (isRed(h.right) && !isRed(h.left)) h = rotateLeft(h);
  if (isRed(h.left) && isRed((h.left as RB).left)) h = rotateRight(h);
  if (isRed(h.left) && isRed(h.right)) flipColors(h);
  return h;
}

function insert(root: RB | null, key: number): RB {
  const next = put(root, key);
  next.red = false;
  return next;
}

function height(node: RB | null): number {
  return node === null ? 0 : 1 + Math.max(height(node.left), height(node.right));
}

// chap yo'l bo'yicha qora tugunlar soni (hamma yo'lda bir xil)
function blackHeight(node: RB | null): number {
  let count = 0;
  for (let cur = node; cur !== null; cur = cur.left) if (!cur.red) count++;
  return count;
}

for (const n of [10, 1000, 100000]) {
  let root: RB | null = null;
  for (let key = 1; key <= n; key++) root = insert(root, key); // eng yomon kirish: tartiblangan
  const bound = Math.floor(2 * Math.log2(n + 1));
  console.log(`n=${n} height=${height(root)} blackHeight=${blackHeight(root)} bound=${bound}`);
}
```

```text
n=10 height=4 blackHeight=3 bound=6
n=1000 height=10 blackHeight=9 bound=19
n=100000 height=17 blackHeight=16 bound=33
```

Kirish tartiblangan, oddiy BST'da bu n balandlikli zanjir bo'lardi (n = 100000 bo'lsa 100000). Bu yerda esa balandlik 2 log2(n+1) chegarasidan ancha past. Qora balandlik (qora tugunlar soni) bu kirishda balandlikka deyarli teng: qizil tugunlar kam. Chegara esa eng yomon holat uchun: qizillar yo'lning yarmigacha bo'lishi mumkin.

### B-tree: tugunni sahifaga moslash

Endi disk. B-tree 1972-yilda Bayer va McCreight maqolasida tavsiflangan: katta saralangan indeksni sahifalarga bo'lib saqlash. Tugun bir sahifaga mos keladi va unda ko'p kalit bor. Tugunda `k` ta kalit bo'lsa, `k + 1` ta farzand bor, farzandlar kalitlar orasidagi oraliqlarni ifodalaydi (BST'ning umumlashmasi). Tuzilma qoidalari:

- Hamma barglar bir xil chuqurlikda.
- Ildizdan boshqa har bir tugun kamida yarim to'la (pastki chegara), eng ko'pi bilan to'la.
- Tugundagi kalitlar saralangan, farzandlar ular orasida joylashgan.

Qidiruv: tugunda kalitlar orasidan binary yoki chiziqli qidiruv bilan to'g'ri oraliqni topib, shu farzandga tushamiz. Daraja soni `h` bo'lsa, `h` ta sahifa o'qiladi. Sahifa ichidagi taqqoslashlar xotirada, narxi diskka nisbatan arzimas.

Qo'shish pastdan yuqoriga: kalit mos bargga qo'yiladi. Barg to'lib ketsa, u ikkiga bo'linadi (split): o'rta kalit ota tugunga ko'tariladi, chap yarmi eski sahifada, o'ng yarmi yangi sahifada qoladi. Ota ham to'lsa, u ham bo'linadi va jarayon yuqoriga tarqaladi. Ildiz bo'linsa, yangi ildiz yaratiladi va daraxt bir daraja o'sadi. Shu sababli barglar doim bir xil chuqurlikda, balandlik esa faqat yuqoridan oshadi. PostgreSQL hujjati aynan shu jarayonni "page splits cascade upwards" deb tasvirlaydi va ildiz bo'linganda yangi daraja qo'shilishini aytadi.

Quyida har bir tugunda eng ko'pi bilan 3 ta kalit (4 farzand) bo'lgan B-tree. Bu 2-3-4 daraxtga to'g'ri keladi, red-black tree'ning ham asl modeli shu. Kalitlarni 1 dan 10 gacha tartib bilan qo'shamiz va har qadamdan keyin daraxtni daraja bo'yicha chop etamiz.

```ts run
type BNode = { keys: number[]; kids: BNode[] };
const MAX_KEYS = 3;

type Split = { mid: number; right: BNode } | null;

function insertInto(node: BNode, key: number): Split {
  let i = 0;
  while (i < node.keys.length && node.keys[i] < key) i++;
  if (i < node.keys.length && node.keys[i] === key) return null; // takror kalit qo'shilmaydi
  if (node.kids.length === 0) {
    node.keys.splice(i, 0, key);
  } else {
    const split = insertInto(node.kids[i], key);
    if (split !== null) {
      node.keys.splice(i, 0, split.mid);
      node.kids.splice(i + 1, 0, split.right);
    }
  }
  if (node.keys.length <= MAX_KEYS) return null;
  // to'lib ketdi: o'rta kalit yuqoriga, o'ng yarmi yangi tugunga
  const m = Math.floor(node.keys.length / 2);
  const right: BNode = { keys: node.keys.slice(m + 1), kids: node.kids.slice(m + 1) };
  const mid = node.keys[m];
  node.keys = node.keys.slice(0, m);
  node.kids = node.kids.slice(0, m + 1);
  return { mid, right };
}

function insert(root: BNode, key: number): BNode {
  const split = insertInto(root, key);
  if (split === null) return root;
  return { keys: [split.mid], kids: [root, split.right] }; // ildiz bo'lindi: daraja o'sdi
}

function show(root: BNode): string {
  const rows: string[] = [];
  let level: BNode[] = [root];
  while (level.length > 0) {
    rows.push(level.map((node) => "[" + node.keys.join(",") + "]").join(" "));
    level = level.flatMap((node) => node.kids);
  }
  return rows.join(" / ");
}

let root: BNode = { keys: [], kids: [] };
for (let key = 1; key <= 10; key++) {
  root = insert(root, key);
  console.log(`${key}: ${show(root)}`);
}
```

```text
1: [1]
2: [1,2]
3: [1,2,3]
4: [3] / [1,2] [4]
5: [3] / [1,2] [4,5]
6: [3] / [1,2] [4,5,6]
7: [3,6] / [1,2] [4,5] [7]
8: [3,6] / [1,2] [4,5] [7,8]
9: [3,6] / [1,2] [4,5] [7,8,9]
10: [3,6,9] / [1,2] [4,5] [7,8] [10]
```

Jadvalning ma'nosi: 4 ni qo'shganda ildiz-barg `[1,2,3,4]` to'ladi va bo'linadi: o'rta kalit 3 yangi ildizga ko'tarilib, ikki barg hosil bo'ladi (daraja 1 dan 2 ga o'sdi). 5 va 6 o'ng bargga tushadi, 7 da o'sha barg to'lib bo'linadi va 6 ildizga ko'tariladi; 10 da yana bitta bo'linish (9 ko'tariladi). Ildiz bo'linmagani uchun daraja 2 da qoladi. Tartiblangan kirishda faqat o'ng chekka barg to'ladi, shuning uchun chap barglar yarim to'la qoladi: bu B-tree'ning tartiblangan kalit ostidagi holati. (Real tizimlarda o'ng chekka split'ni maxsus ishlash mumkin, bunga PostgreSQL ham misol; batafsil system-design kursidagi B-tree darsida, 15-dars.)

## Chuqurroq: balandlik isboti, o'chirish va real indeks

### B-tree balandligi

Ildizdan boshqa har bir tugun kamida `t` farzandli (ya'ni kamida `t - 1` kalitli), ildiz kamida 2 farzandli bo'lsin. Balandlik `h` (ildizdan bargacha qadamlar soni) bo'lsa, daraxtda kamida 2 ta tugun 1-chuqurlikda, 2t tugun 2-chuqurlikda, ..., 2 t^(h-1) tugun h-chuqurlikda bor. Kalitlar soni: n >= 1 + (t - 1) * 2 * (1 + t + ... + t^(h-1)) = 2 t^h - 1. Bundan `h <= log_t((n + 1)/2)` (CLRS'dagi B-tree balandligi teoremasi shu ko'rinishda). Muhimi: balandlik logarifmik, asos esa `t` (yuzlab), 2 emas. `t = 100` va `n = 10^9` uchun h <= 4, ya'ni eng yomon holatda ham 5 daraja. Tugunlar odatda yarimdan ko'proq to'la bo'ladi, shuning uchun amalda 3-4 daraja yetadi.

### O'chirish

B-tree'da o'chirish ham mahalliy: kalit tugundan olinadi, tugun kamida yarim to'la bo'lishi kerak. Agar kam bo'lib qolsa, qo'shni tugundan kalit qarz olinadi (rotatsiya) yoki ikki tugun bitta bo'lib birlashadi (merge) va ota tugundan ajratuvchi kalit tushadi. Birlashish yuqoriga tarqalishi mumkin, ildiz bitta farzandli bo'lib qolsa daraja kamayadi. Red-black tree'da o'chirish ham qo'shishdan murakkab: "ikki marta qora" muammosi paydo bo'ladi. Klassik (CLRS) variantda doimiy sondagi rotatsiya yetadi, lekin holatlar ko'p; shu sababli darslarda qo'shish ko'rsatiladi, o'chirish ko'p hollarda tayyor kutubxonaga qoldiriladi.

### Real B-tree: PostgreSQL misoli

PostgreSQL hujjatiga ko'ra (btree indekslari bo'limi) btree standart ko'p shoxli balanslangan daraxt. Hujjatda aytilgan va bizning modelga to'g'ri keladigan fakt va tafsilotlar:

- Har bir daraja sahifalarning ikki yo'nalishli bog'langan ro'yxati sifatida ishlatilishi mumkin. Shu sababli qidiruv oraliqni topgach, barglar bo'ylab o'ngga yurib `BETWEEN` yoki `ORDER BY` natijasini ketma-ket o'qiydi (BST'da buning uchun ichki tugunlarga qaytish kerak bo'lardi).
- Barg sahifalardagi yozuvlar jadval qatorlariga ko'rsatadi, ichki sahifalardagi yozuvlar keyingi darajaga. Hujjatga ko'ra sahifalarning 99% dan ko'pi barglardir: bu fanout katta bo'lganda tabiiy, chunki pastki daraja yuqoridagidan yuzlab marta katta.
- Yangi barg sahifa mavjud barg yangi yozuvga sig'masa qo'shiladi (page split), ota sahifaga yangi ko'rsatkich qo'shiladi, bu ota bo'linishiga olib kelishi mumkin; ildiz bo'linsa, daraxt yangi daraja oladi.
- Indeks yozuvi sahifaning uchdan biridan sal ko'prog'idan oshmasligi kerak (hujjatda "approximately one-third", TOAST siqishidan keyin). 

Hujjat B-tree'ni saralash bilan bog'laydi: tartiblash mumkin bo'lgan har qanday tur indekslanadi, tartib esa to'liq va izchil bo'lishi shart (`<`, `=`, `>` qonunlari), aks holda kalitlarni joylashtirib bo'lmaydi.

Sahifa soni, fillfactor, deduplication, bottom-up deletion va WAL tafsilotlari system-design kursining B-tree darsida (15-dars) batafsil yozilgan, bu yerda takrorlamaymiz. Bu darsda qidiruv balandligi bilan bog'liq asosiy xulosa kifoya: 8 KB sahifa va qisqa kalit bilan har sahifada yuzlab yozuv, milliardlab qator uchun 3-4 daraja, ildiz va yuqori darajalar odatda keshda, demak bitta qidiruv ko'pincha 1-2 ta disk o'qish.

### Red-black tree va B-tree: qachon qaysi biri

Xotirada ishlaydigan tartiblangan lug'atda daraxt tuguni alohida obyekt, ko'rsatkichdan o'tish xotirada sakrash. Bunda B-tree ham foyda berishi mumkin (cache sahifasi), lekin standart kutubxonalarda red-black tree uchrashining sababi: qo'shish va o'chirishda kam qayta qurish va oddiy tugun shakli. Disk va katta ma'lumotda esa B-tree'dan boshqa tanlov deyarli yo'q.

## Misol: red-black ranglashni tekshirish

Red-black daraxt yozayotganda yoki kutubxonani sinayotganda eng foydali vosita: invariantlarni tekshiruvchi funksiya. U "qora balandlik" tushunchasiga tayanadi: post-order aylanishda har bir tugun o'z qismdagi qora balandlikni qaytaradi, ikkala bolada u teng bo'lmasa yoki qizil tugunning qizil bolasi bo'lsa, xato belgisi (-1) yuqoriga uzatiladi.

### Mashq: red-black ranglash to'g'riligini tekshirish

`isValidRedBlack(root)` yozing: u yuqoridagi to'rtta xossadan ranglarga tegishlilarini (ildiz qora, qizil-qizil yo'q, qora balandlik teng) tekshirsin. Kalit tartibi bu mashqda tekshirilmaydi.

```ts run
type RBNode = { key: number; red: boolean; left: RBNode | null; right: RBNode | null };

function isValidRedBlack(root: RBNode | null): boolean {
  // Hozir faqat ildiz qora ekanini tekshiradi
  return root === null || !root.red;
}

const leaf = (key: number, red: boolean): RBNode => ({ key, red, left: null, right: null });
console.log(isValidRedBlack({ key: 2, red: false, left: leaf(1, true), right: leaf(3, true) }));
```

```ts test
const node = (key: number, red: boolean, left: RBNode | null = null, right: RBNode | null = null): RBNode => ({ key, red, left, right });

// balandligi d bo'lgan mukammal daraxt, hammasi qora
function perfect(depth: number, key: number): RBNode | null {
  if (depth === 0) return null;
  return node(key, false, perfect(depth - 1, key * 2), perfect(depth - 1, key * 2 + 1));
}

check("bo'sh daraxt to'g'ri", () => isValidRedBlack(null) === true);
check("bitta qora ildiz to'g'ri", () => isValidRedBlack(node(1, false)) === true);
check("qizil ildiz noto'g'ri", () => isValidRedBlack(node(1, true)) === false);
check("qora ildiz, ikkita qizil bola to'g'ri", () => isValidRedBlack(node(2, false, node(1, true), node(3, true))) === true);
check("qizilning qizil bolasi noto'g'ri", () => isValidRedBlack(node(3, false, node(2, true, node(1, true)), null)) === false);
check("qora balandliklar farq qiladi: chapda qora tugun, o'ngda yo'q", () => isValidRedBlack(node(2, false, node(1, false), null)) === false);
check("chuqur qora balandlik farqi pastda ham topiladi", () => {
  const bad = node(8, false, node(4, false, node(2, false), node(6, false, node(5, false), null)), node(12, false, node(10, false), node(14, false)));
  return isValidRedBlack(bad) === false;
});
check("mukammal 12 darajali qora daraxt to'g'ri", () => isValidRedBlack(perfect(12, 1)) === true);
check("mukammal daraxtga qizil-qizil juft qo'shilsa noto'g'ri", () => {
  const tree = perfect(5, 1) as RBNode;
  // chap bolani qizil, uning chap bolasini ham qizil qilamiz
  (tree.left as RBNode).red = true;
  ((tree.left as RBNode).left as RBNode).red = true;
  return isValidRedBlack(tree) === false;
});
```

Tahlil: har bir tugun bir marta ko'riladi, shuning uchun O(n) vaqt, rekursiya chuqurligi balandlikka teng. `null` qora hisoblanadi va qora balandlikka 1 qo'shadi: shu sababli bir tomoni bo'sh, ikkinchisida bitta qora tugun bor tugunda qora balandliklar 1 va 2 chiqadi va noto'g'ri deb topiladi. Xato qiymati -1 yuqoriga uzatilmasa, pastdagi buzilish yuqorida yo'qolib ketardi: eng ko'p uchraydigan xato shu.

## Qachon qo'llamaslik kerak

- **Tartib kerak bo'lmasa.** Faqat "bor yoki yo'q" va "qiymatni ol" kerak bo'lsa, hash table (14-dars) o'rtacha O(1) beradi, daraxt esa O(log n). Oraliq so'rovlari, "keyingi kattaroq kalit", tartiblangan bo'ylab yurish kerak bo'lsagina daraxt kerak.
- **Kichik ma'lumotlarda.** Bir necha yuz element uchun saralangan massiv va binary search (28-dars) yoki oddiy `Map` yetadi: massiv cache uchun qulay, daraxt tugunlari xotirada tarqoq.
- **Qo'shish kam, qidiruv ko'p bo'lsa.** Ma'lumot bir marta quriladi va keyin faqat o'qiladi: saralangan massiv eng zich va tez. Daraxtning qiymati dinamik o'zgarishda.
- **Faqat xotira, faqat o'qish uchun B-tree.** Ma'lumot xotiraga to'liq sig'sa va diskka tushmasa, B-tree'ning katta tugunlari foyda bermasligi mumkin; ko'p muhitlarda baribir ichma-ich massivlar tez bo'ladi. O'lchamasdan tanlamang.
- **Faqat yozuvlar oqimi bo'lsa.** Yozuvlarning juda katta oqimi uchun B-tree har yozuvda tasodifiy sahifaga yozadi; bunday yuklarda LSM-tree afzal ko'riladi (system-design kursidagi LSM va B-tree taqqoslash darslari).
- **O'zingiz red-black yozish.** Ishlab chiqarishda tayyor kutubxona ishlating; o'zingiz yozgan red-black tree o'chirishda xatoga eng moyil tuzilmalardan.

## Intervyuda

Intervyuda red-black tree'ni kodda yozish kutilmaydi, lekin quyidagi savollar uchraydi:

- "Nega balanslangan daraxt kerak?" - javob: tartiblangan kirish BST'ni zanjirga aylantiradi, balans balandlikni O(log n) da ushlaydi.
- "AVL va red-black farqi?" - AVL qat'iyroq balanslangan (qidiruv bir oz tezroq), red-black kamroq rotatsiya qiladi (qo'shish va o'chirish arzonroq).
- "Nega DB indeksi B-tree?" - disk sahifasi bo'yicha o'qish, katta fanout, kam balandlik.
- "B-tree balandligini baholang": `log_c(n)` ni c va n bilan hisoblang (yuqoridagi `levels` kabi).
- Dizayn savollarida: "oraliq so'rovlari uchun qanday tuzilma?" - tartiblangan daraxt (B-tree), range scan barglar bo'ylab.

Ko'p xato: red-black'da "barglar bir xil chuqurlikda" deb aytish (bu B-tree xossasi), B-tree'da "balandlik ildiz bo'linganda ham, barg bo'linganda ham o'sadi" deb aytish (faqat ildiz bo'linganda o'sadi), fanout o'rniga n ni asos qilib logarifm olish.

Mashhur masalalar: "Validate Binary Search Tree" (44-dars), "Design a TreeMap/Ordered Map" (iterator va floor/ceiling so'rovlari), "Count of Smaller Numbers After Self" (tartiblangan daraxt yoki Fenwick, 51-dars).

## Xulosa

- Red-black tree har bir tugunga rang beradi: ildiz qora, qizil tugunning bolalari qora, har yo'lda qora tugunlar soni teng. Natijada eng uzun yo'l eng qisqadan ikki baravardan ko'p emas va balandlik 2 log2(n+1) dan oshmaydi.
- Left-leaning red-black qo'shish uchta amal bilan yoziladi: rotateLeft, rotateRight, flipColors. Qizil havola 2-3 (yoki 2-3-4) daraxtdagi bitta katta tugunning ichini bildiradi.
- B-tree tugunda ko'p kalit saqlaydi: `c` farzandli `h` darajali daraxt `c^h - 1` kalit sig'diradi, shuning uchun fanout yuzlab bo'lganda milliardlab kalit uchun 3-4 daraja yetadi.
- B-tree qo'shishda to'lgan sahifani ikkiga bo'ladi (o'rta kalit yuqoriga), bo'linish yuqoriga tarqaladi; balandlik faqat ildiz bo'linganda oshadi, barglar doim bir xil chuqurlikda.
- Disk va SSD sahifa bo'yicha o'qiladi, shuning uchun ma'lumotlar bazasi indekslari (jumladan PostgreSQL btree) B-tree asosida: har bir sahifa o'qish ko'p kalitni beradi va barglar bo'ylab oraliq so'rovi tez.
- Tartib kerak bo'lmasa hash table, kichik yoki o'zgarmas ma'lumotda saralangan massiv daraxtdan yaxshi.
