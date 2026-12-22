---
n: 44
slug: bst-masalalar
title: "BST masalalari: validatsiya, k-chi eng kichik, LCA"
summary: "BST ustidagi uchta klassik masala: validatsiya (nega faqat bolalar bilan taqqoslash yetmaydi, chegaralar (lo, hi) va inorder usullari), k-chi eng kichik kalit (iterativ inorder O(h + k) va qism daraxt o'lchamlari bilan O(h)) va LCA (BST'da ajralish nuqtasi O(h), oddiy binary tree'da postorder O(n)). Nega o'tishlar BST tartibidan foydalanadi."
duration: 55
sources:
  - id: clrs
    note: "Binary Search Trees bobi: BST xossasi va inorder aylanish; Augmenting Data Structures bobidagi dinamik order statistics (qism daraxt o'lchamini saqlab k-chi kalitni topish)"
  - id: cp-algo
    note: "Lowest Common Ancestor maqolasi: LCA ta'rifi (tugun o'zining ajdodi hisoblanadi) va umumiy daraxtda ko'p so'rovli LCA usullari (Euler tour va binary lifting)"
  - id: tih
    note: "Tree cheatsheet: BST xossalarini va BST ekanini tekshirishni yaxshi bilish; BST masalalarida O(n) dan tezroq yechim kutilishi"
quiz:
  - q: "isValid(node) faqat node.left.key < node.key < node.right.key ni (va bolalar uchun xuddi shu tekshiruvni rekursiv) tekshiradi. Qaysi daraxt uchun xato 'true' beradi?"
    options:
      - "Ildiz 5, chap bolasi 9: chap bola otadan katta bo'lgan hol"
      - "Ildiz 5, o'ng bolasi 8, 8 ning chap bolasi 4 bo'lgan daraxt"
      - "Faqat bitta tugundan iborat, bolalari umuman yo'q daraxt"
      - "Ildiz 5, chap bolasi 3, o'ng bolasi 8 bo'lgan oddiy daraxt"
    answer: 1
    explain: "8 ning chap bolasi 4: 4 < 8 mahalliy shart bajarilgan, lekin 4 ildiz 5 ning o'ng qism daraxtida, demak 5 dan katta bo'lishi kerak edi. BST xossasi butun qism daraxt haqida: ajdodlarning cheklovlari pastga uzatilishi kerak. Birinchi daraxtda 9 > 5 mahalliy shartning o'zida topiladi."
  - q: "Chegaralar bilan validatsiyada (lo, hi) oraliq beriladi. Tugun 8 uchun oraliq (5, null) (null = cheklov yo'q). Uning chap bolasi qaysi oraliq bilan tekshiriladi?"
    options:
      - "(null, 8)"
      - "(5, null)"
      - "(8, null)"
      - "(5, 8)"
    answer: 3
    explain: "Chap bola 8 dan kichik bo'lishi kerak (yuqori chegara 8), ildiz 5 ning o'ng qism daraxtida bo'lgani uchun 5 dan katta bo'lishi kerak (quyi chegara 5 saqlanadi). Otaning o'z oralig'i bir tomondan qisqaradi, ikkinchi chegara o'zgarmay uzatiladi."
  - q: "BST'dan k-chi eng kichik kalitni iterativ inorder bilan, k-chi chiqarishda to'xtab topamiz. Vaqt murakkabligi?"
    options:
      - "O(h + k): h qadam tushib, k ta olamiz"
      - "O(n): inorder doim butun daraxtni ko'radi"
      - "O(log k): k har qadamda ikkiga bo'linadi"
      - "O(k log n): har kalitga yangi qidiruv kerak"
    answer: 0
    explain: "Stack'ni to'ldirish chapga h qadam, keyin har bir chiqarish va o'ngga o'tish jami k ta tugunga xizmat qiladi (har tugun ko'pi bilan bir marta kirib bir marta chiqadi, k tadan keyin to'xtaymiz). k kichik bo'lsa tez, k = n bo'lsa O(n). Darsdagi tajribada n = 100 000, k = 10 uchun 21 ta tugun ko'rildi, hamma tugunni massivga yig'ish esa 100 000."
  - q: "Har tugunda qism daraxt o'lchami (size) saqlanadi. Tugunning chap qism daraxti o'lchami 3, k = 5. Qayerdan davom etamiz?"
    options:
      - "Chap qism daraxtda, k = 5 ni o'zgartirmay turib"
      - "Hech qayerga: javob aynan shu tugunning o'zi"
      - "O'ng qism daraxtda, k = 1 bilan (5 - 3 - 1 = 1)"
      - "O'ng qism daraxtda, k = 2 bilan (5 - 3)"
    answer: 2
    explain: "Chap qism daraxtda 3 ta kalit bor, ular kichik. Tugunning o'zi 4-kalit. 5-kalit o'ng qism daraxtdagi 1-kalit: k - size(left) - 1 = 1. Javob shu tugun bo'lishi uchun k = size(left) + 1 bo'lishi kerak edi. Bu usul har so'rovda ildizdan bitta yo'l bo'ylab ketadi: O(h)."
  - q: "BST'da p < q uchun LCA qidirilmoqda, joriy tugun kaliti c. Qaysi holatda c LCA bo'ladi?"
    options:
      - "q < c bo'lsa: p va q dan c kattaroq"
      - "p <= c <= q bo'lsa: shu yerda ajraladi"
      - "c < p bo'lsa: p va q dan c kichikroq"
      - "c = p yoki c = q bo'lgandagina, xolos"
    answer: 1
    explain: "q < c bo'lsa ikkalasi ham chap qism daraxtda, chapga tushamiz; c < p bo'lsa ikkalasi o'ng qism daraxtda, o'ngga tushamiz. Qolgan holatda p <= c <= q: ular turli tomonga ajraladi (yoki biri c ning o'zi), shuning uchun c ularning eng pastki umumiy ajdodi. Faqat p yoki q bilan teng bo'lish ajdod holatini qamraydi, lekin ajralish holatini emas."
  - q: "Nega oddiy binary tree'da (BST emas) LCA O(h) emas, O(n) vaqt oladi?"
    options:
      - "Chunki tartibsiz daraxtda ikki tugunning LCA'si har doim ham mavjud emas"
      - "Chunki rekursiya oddiy daraxtda BST'dagiga qaraganda ancha sekin bajariladi"
      - "Tartib yo'qligi uchun p va q qayerdaligini bilmay, hammasini ko'ramiz"
      - "Chunki oddiy binary daraxtning balandligi ta'rifiga ko'ra doim n ga teng"
    answer: 2
    explain: "BST'da kalit taqqoslashi p va q ning qaysi tomonda ekanini aytadi va ikkinchi tomon butunlay tashlanadi. Oddiy daraxtda bunday yo'riqnoma yo'q: tugunlarni topish uchun ikkala qism daraxtni ham aylanish kerak, ya'ni O(n) postorder. Ko'p so'rovli holatda esa alohida tayyorlash (Euler tour, binary lifting) kerak."
task:
  title: "BST ekanini tekshirish"
  prompt: |
    Binary tree tugunlari `{ key, left, right }` ko'rinishida. `isValidBST(root)` funksiyasini yozing: daraxt to'g'ri BST bo'lsa `true` qaytarsin. Qoida: har bir tugun uchun chap qism daraxtdagi HAMMA kalit undan qat'iy kichik, o'ng qism daraxtdagi HAMMA kalit undan qat'iy katta (takroriy kalit mumkin emas). Bo'sh daraxt to'g'ri.

    Cheklovlar: 0 <= n <= 100000, balandligi 5000 dan oshmaydi, kalitlar butun yoki haqiqiy sonlar (ichida juda katta va juda kichik qiymatlar bo'lishi mumkin). Vaqt O(n).

    Misollar:
    - ildiz 2, bolalari 1 va 3 -> `true`
    - ildiz 5, chap 3, o'ng 8, 8 ning chap bolasi 4 -> `false` (4 ildizdan kichik, lekin o'ng qism daraxtda)
    - ildiz 2, chap bolasi 2 -> `false` (takror)
  lang: ts
  starter: |
    type BSTNode = { key: number; left: BSTNode | null; right: BSTNode | null };

    function isValidBST(root: BSTNode | null): boolean {
      // Hozir faqat to'g'ridan-to'g'ri bolalarni tekshiradi
      if (root === null) return true;
      if (root.left !== null && root.left.key >= root.key) return false;
      if (root.right !== null && root.right.key <= root.key) return false;
      return isValidBST(root.left) && isValidBST(root.right);
    }

    console.log(isValidBST({ key: 2, left: { key: 1, left: null, right: null }, right: { key: 3, left: null, right: null } }));
  solution: |
    type BSTNode = { key: number; left: BSTNode | null; right: BSTNode | null };

    function isValidBST(root: BSTNode | null): boolean {
      function check(node: BSTNode | null, lo: number | null, hi: number | null): boolean {
        if (node === null) return true;
        if (lo !== null && node.key <= lo) return false;
        if (hi !== null && node.key >= hi) return false;
        return check(node.left, lo, node.key) && check(node.right, node.key, hi);
      }
      return check(root, null, null);
    }

    console.log(isValidBST({ key: 2, left: { key: 1, left: null, right: null }, right: { key: 3, left: null, right: null } }));
  solutionNotes: |
    - G'oya: har tugun uchun ruxsat etilgan ochiq oraliq (lo, hi) uzatamiz. Chap bola (lo, node.key), o'ng bola (node.key, hi) oralig'ini oladi: ajdodlarning cheklovlari pastga yetib boradi. Tugun kaliti oraliqdan tashqarida bo'lsa, daraxt BST emas.
    - Murakkablik: vaqt O(n), har tugun bir marta; xotira O(h) rekursiya uchun.
    - Nozik joylar: chegaralar uchun `null` ishlatiladi (`-Infinity` ham ishlaydi, lekin kalit shu qiymatga teng bo'lsa muammo); tengsizlik qat'iy (takror kalit xato); mahalliy tekshiruv (faqat bolalar bilan) 5 -> 8 -> 4 holatini o'tkazib yuboradi.
    - Muqobil: iterativ inorder va oldingi kalit bilan taqqoslash (kalitlar qat'iy o'sishi kerak).
  checklist:
    - "Bo'sh daraxt va bitta tugun to'g'ri"
    - "Faqat bolalar bilan taqqoslash yetmaydi: chuqur ajdod chegarasi buzilgan daraxt rad etiladi"
    - "Takroriy kalit (chapda yoki o'ngda teng) rad etiladi"
    - "Juda katta va juda kichik kalitlar (masalan, 1e15, -1e15) to'g'ri ishlaydi"
    - "Balandligi 5000 gacha bo'lgan zanjirda va 100000 tugunli tasodifiy BST'da ishlaydi"
---

## Muammo

BST (43-dars) bilan ishlaganda uchta savol tez-tez chiqadi.

1. **Bu daraxt haqiqatan BST'mi?** Daraxt tashqaridan keladi (serializatsiya, 42-dars) yoki kod xato qilgan bo'lishi mumkin, tekshirish kerak.
2. **k-chi eng kichik kalit qaysi?** Masalan, vaqt tamg'alari daraxtida "eng eski 10-yozuv".
3. **Ikki kalitning eng pastki umumiy ajdodi (LCA) qaysi?** Masalan, tashkilot daraxtida ikki xodimning umumiy boshlig'i.

Birinchisida eng ko'p uchraydigan xato: har tugunni faqat bolalari bilan taqqoslash. Ikkinchisida: hamma kalitni massivga yig'ish. Ikkala xatoni bitta kodda ko'ramiz: mahalliy tekshiruv noto'g'ri daraxtni qabul qiladi; "massivga yig'ish" esa k = 10 uchun ham butun daraxtni ko'radi.

```ts run
type BSTNode = { key: number; left: BSTNode | null; right: BSTNode | null };

function node(key: number, left: BSTNode | null = null, right: BSTNode | null = null): BSTNode {
  return { key, left, right };
}

// Xato: faqat to'g'ridan-to'g'ri bolalarni tekshiradi
function isValidLocal(root: BSTNode | null): boolean {
  if (root === null) return true;
  if (root.left !== null && root.left.key >= root.key) return false;
  if (root.right !== null && root.right.key <= root.key) return false;
  return isValidLocal(root.left) && isValidLocal(root.right);
}

// To'g'ri: ajdodlardan kelgan oraliq (lo, hi)
function isValidBounds(root: BSTNode | null): boolean {
  function check(current: BSTNode | null, lo: number | null, hi: number | null): boolean {
    if (current === null) return true;
    if (lo !== null && current.key <= lo) return false;
    if (hi !== null && current.key >= hi) return false;
    return check(current.left, lo, current.key) && check(current.right, current.key, hi);
  }
  return check(root, null, null);
}

const bad = node(5, node(3), node(8, node(4), node(9)));
const good = node(5, node(3), node(8, node(6), node(9)));
console.log("mahalliy tekshiruv:", isValidLocal(bad), isValidLocal(good));
console.log("chegaralar bilan  :", isValidBounds(bad), isValidBounds(good));

// k-chi kichik kalit: massivga yig'ish va erta to'xtash, ko'rilgan tugunlar soni
function shuffled(n: number, seed: number): number[] {
  const keys = Array.from({ length: n }, (_, i) => i);
  let state = seed;
  for (let i = n - 1; i > 0; i--) {
    state = (state * 48271) % 2147483647;
    const j = state % (i + 1);
    [keys[i], keys[j]] = [keys[j], keys[i]];
  }
  return keys;
}

function insert(root: BSTNode | null, key: number): BSTNode {
  const fresh = node(key);
  if (root === null) return fresh;
  let current = root;
  while (true) {
    if (key < current.key) {
      if (current.left === null) {
        current.left = fresh;
        break;
      }
      current = current.left;
    } else {
      if (current.right === null) {
        current.right = fresh;
        break;
      }
      current = current.right;
    }
  }
  return root;
}

function kthByArray(root: BSTNode | null, k: number): { key: number; visited: number } {
  const all: number[] = [];
  const stack: BSTNode[] = [];
  let current = root;
  let visited = 0;
  while (current !== null || stack.length > 0) {
    while (current !== null) {
      stack.push(current);
      visited++;
      current = current.left;
    }
    const top = stack.pop() as BSTNode;
    all.push(top.key);
    current = top.right;
  }
  return { key: all[k - 1], visited };
}

function kthEarlyStop(root: BSTNode | null, k: number): { key: number; visited: number } {
  const stack: BSTNode[] = [];
  let current = root;
  let visited = 0;
  let popped = 0;
  while (current !== null || stack.length > 0) {
    while (current !== null) {
      stack.push(current);
      visited++;
      current = current.left;
    }
    const top = stack.pop() as BSTNode;
    popped++;
    if (popped === k) return { key: top.key, visited };
    current = top.right;
  }
  return { key: -1, visited };
}

let big: BSTNode | null = null;
for (const key of shuffled(100000, 5)) big = insert(big, key);
console.log("massivga yig'ish :", JSON.stringify(kthByArray(big, 10)));
console.log("erta to'xtash    :", JSON.stringify(kthEarlyStop(big, 10)));
```

```text
mahalliy tekshiruv: true true
chegaralar bilan  : false true
massivga yig'ish : {"key":9,"visited":100000}
erta to'xtash    : {"key":9,"visited":21}
```

Birinchi ikki qatorda mahalliy tekshiruv noto'g'ri daraxtni (`bad`) ham qabul qiladi: 4 ning otasi 8 dan kichik, lekin ildiz 5 dan ham kichik, holbuki u ildizning o'ng qism daraxtida. Keyingi ikki qatorda ikkala usul 9 qaytaradi (0..99999 permutatsiyasi, 10-eng kichik 9), lekin birinchisi 100 000 ta tugunni ko'radi, ikkinchisi atigi 21 tasini. Bu darsdagi barcha yechimlarning umumiy g'oyasi: **BST tartibini ishlatib, daraxtning katta qismini ko'rmaslik**.

## Asosiy g'oya

### Validatsiya: nega bolalar yetmaydi

BST invarianti: tugunning chap qism daraxtidagi **hamma** kalit undan kichik, o'ng qism daraxtidagi **hamma** kalit undan katta. Bolalar bilan taqqoslash bu shartning faqat bir qismi: u 5 -> 8 -> 4 holatini o'tkazib yuboradi (4 < 8, lekin 4 < 5 ham, o'ng tomonda esa 5 dan katta bo'lishi shart).

```mermaid
graph TD
  A["5"] --> B["3"]
  A --> C["8"]
  C --> D["4"]
  C --> E["9"]
```

Kuzatish: tugun uchun ruxsat etilgan kalitlar to'plami ochiq oraliq (lo, hi). Ildizda cheklov yo'q: (null, null). Chap bolaga tushsak yuqori chegara tugunning kalitiga tushadi: (lo, key). O'ngga tushsak quyi chegara ko'tariladi: (key, hi). Ikkinchi chegara o'zgarmaydi va ajdodlardan merosga o'tadi. Tugun kaliti oraliqqa kirmasa, BST emas.

| tugun | oraliq (lo, hi) | tekshiruv | natija |
|---|---|---|---|
| 5 | (null, null) | cheklov yo'q | ok |
| 3 | (null, 5) | 3 < 5 | ok |
| 8 | (5, null) | 8 > 5 | ok |
| 4 | (5, 8) | 4 > 5? yo'q | **xato** |

Bu usul vaqt O(n) (har tugun bir marta), xotira O(h).

Muqobil: inorder aylanish BST'da qat'iy o'suvchi ketma-ketlik berishi kerak. Iterativ inorder (40-dars) bilan oldingi chiqarilgan kalitni eslab turamiz va har yangi kalitni u bilan solishtiramiz: kichik yoki teng bo'lsa BST emas. Ikkala usul ekvivalent, har biri yaxshi bilinishi kerak.

### k-chi eng kichik kalit

BST'da inorder kalitlarni o'sish tartibida beradi, demak k-chi chiqarilgan kalit k-chi eng kichigi. Butun daraxtni aylanib massivga yig'ish shart emas: iterativ inorder bilan k-chi chiqarishda to'xtaymiz.

Jadval: daraxt 50 30 70 20 40 60 80 (43-dars), k = 3.

| qadam | amal | stack | chiqarilgan |
|---|---|---|---|
| 1 | chapga tushish | 50 30 20 | |
| 2 | pop 20 (1-chi) | 50 30 | 20 |
| 3 | pop 30 (2-chi), o'ngga: 40 push | 50 40 | 20 30 |
| 4 | pop 40 (3-chi), to'xtash | 50 | 20 30 40 |

Javob 40. Ko'rilgan tugunlar: chapga tushish h ta (eng kichikka yetish) va keyin k ta pop. Vaqt O(h + k).

Agar daraxt tez-tez o'zgarib tursa va k-chi kalitga ko'p so'rov kelsa, har tugunda qism daraxt o'lchami `size` saqlanadi (CLRS dinamik order statistics deb ataydi). So'rov: tugun chap qism daraxtida `s = size(left)` kalit bor.

- `k <= s`: javob chap qism daraxtda, k o'zgarmaydi;
- `k == s + 1`: javob shu tugun;
- `k > s + 1`: javob o'ng qism daraxtda, `k - s - 1` bo'yicha.

Har qadam bitta tomonni tashlaydi: O(h). O'lchamlarni qo'shish va o'chirishda ildizdan o'sha tugungacha yo'ldagi tugunlar uchun yangilash kerak (qo'shimcha O(h)).

### LCA

Ikki tugunning LCA'si - ikkalasi ham avlod bo'lgan eng pastki tugun. Bu yerda tugun o'zining ajdodi hisoblanadi (cp-algorithms ham shunday ta'riflaydi): agar p tugun q ning ajdodi bo'lsa, LCA(p, q) = p.

BST'da ildizdan boshlaymiz; p < q deb olamiz. Joriy kalit c:

- q < c: ikkalasi ham chap qism daraxtda, chapga tushamiz;
- c < p: ikkalasi ham o'ng qism daraxtda, o'ngga tushamiz;
- aks holda p <= c <= q: p va q turli tomonda (yoki biri c ning o'zi), c - javob.

Jadval: daraxt 50 30 70 20 40 60 80.

| juft (p, q) | yo'l | LCA |
|---|---|---|
| (20, 40) | 50 (ikkalasi kichik, chapga) -> 30 (20 <= 30 <= 40) | 30 |
| (20, 60) | 50 (20 <= 50 <= 60) | 50 |
| (30, 40) | 50 (chapga) -> 30 (p = 30) | 30 |
| (60, 80) | 50 (o'ngga) -> 70 (60 <= 70 <= 80) | 70 |

Vaqt O(h), xotira O(1) (sikl bilan). Daraxt balansli bo'lsa O(log n).

Oddiy binary tree'da (tartib yo'q) shunday yo'riqnoma yo'q. Postorder yordam beradi: funksiya qism daraxtda p yoki q topilsa shu tugunni qaytaradi, ikkalasi ham topilmasa null. Joriy tugun uchun chap va o'ng natijalar ikkalasi ham null emas bo'lsa, joriy tugun LCA. Bir tomondan topilsa, o'sha natijani yuqoriga uzatamiz. Bu O(n) (41-darsdagi "qaytarma qiymat" naqshi).

## Chuqurroq: to'g'rilik va nozik joylar

### Chegaralar nega yetarli

Da'vo: tugun BST xossasini qanoatlantiradi, agar uning kaliti ajdodlaridan keladigan oraliq (lo, hi) ichida bo'lsa. Sabab: tugun v ning kaliti ajdod a ning chap qism daraxtida bo'lsa, u a.key dan kichik bo'lishi shart, o'ng qism daraxtida bo'lsa katta. v ning har bir ajdodi uchun shu cheklov bor; oraliqni pastga uzatish ularni hammasini birdan to'playdi: yuqori chegara - chap tomonga burilgan eng yaqin ajdodning kaliti (eng kichik yuqori chegara), quyi chegara - o'ngga burilgan eng yaqin ajdodning kaliti. Qolgan ajdodlar cheklovlari bulardan kuchsizroq. Bu induksiya bilan ham ko'rsatiladi: otaning oralig'i to'g'ri bo'lsa, bolaning oralig'i ham to'g'ri.

### Chegara uchun null va `-Infinity`

`lo = -Infinity`, `hi = Infinity` ham ishlaydi, kalitlar chekli bo'lsa. Kalit shu qiymatga teng bo'lsa (yoki `Number.MIN_SAFE_INTEGER` kabi "kichik" qiymat tanlansa va kalit unga teng bo'lsa) xato beradi. `null` (cheklov yo'q) har doim xavfsiz. Boshqa tillarda 32-bitli int uchun sentinel qiymat odatiy xato manbai.

### Takroriy kalitlar

Qat'iy BST'da takror mumkin emas: `<=` va `>=` tekshiruvlari ularni rad etadi. Siyosat boshqa bo'lsa (masalan, teng kalitlar o'ngga), tekshiruv shartlarini moslang va intervyuda siyosatni so'rang.

### k-chi kalit: murakkablik

O(h + k) yuqori chegara aniq: chapga tushish h, keyin har tugun ko'pi bilan bir marta push va pop. Eng yomon holat: k = n yoki balandligi n bo'lgan zanjir: O(n). Daraxtni o'zgartirmaydigan bitta so'rov uchun bu yetarli; ko'p so'rovda yoki k katta bo'lsa, `size` bilan O(h) afzal. O'lchamni saqlash tugunga bitta maydon va qo'shish/o'chirishda yo'ldagi tugunlarni yangilashni qo'shadi.

### LCA: p yoki q daraxtda bo'lmasa

BST'dagi sikl (p <= c <= q shartigacha tushish) p yoki q daraxtda yo'q bo'lsa ham biror tugun qaytaradi. Kirish nomaqbul bo'lishi mumkin bo'lsa, avval `has(p)` va `has(q)` (O(h)) bilan tekshiring. Oddiy daraxtdagi postorder funksiyasi ham p va q ikkalasi mavjud deb faraz qiladi: faqat bittasi bor bo'lsa, uni qaytaradi.

### Ko'p so'rovli LCA

Daraxt o'zgarmaydi, lekin LCA so'rovlari ko'p bo'lsa, O(n) har so'rovda qimmat. Euler tour va minimum so'rovi, yoki binary lifting bilan oldindan tayyorlab, har so'rovni O(1) yoki O(log n) da javoblash mumkin (cp-algorithms'dagi LCA maqolalari). Bu darsdagi BST'da esa tartib shu ishni bepul qiladi.

## Misol: uch masala bitta kodda

```ts run
type BSTNode = { key: number; left: BSTNode | null; right: BSTNode | null; size: number };

function node(key: number, left: BSTNode | null = null, right: BSTNode | null = null): BSTNode {
  return { key, left, right, size: 0 };
}

function fillSizes(root: BSTNode | null): number {
  if (root === null) return 0;
  root.size = 1 + fillSizes(root.left) + fillSizes(root.right);
  return root.size;
}

function isValidInorder(root: BSTNode | null): boolean {
  const stack: BSTNode[] = [];
  let current = root;
  let previous: number | null = null;
  while (current !== null || stack.length > 0) {
    while (current !== null) {
      stack.push(current);
      current = current.left;
    }
    const top = stack.pop() as BSTNode;
    if (previous !== null && top.key <= previous) return false;
    previous = top.key;
    current = top.right;
  }
  return true;
}

function kthBySize(root: BSTNode | null, k: number): number | null {
  let current = root;
  let rank = k;
  while (current !== null) {
    const leftSize = current.left === null ? 0 : current.left.size;
    if (rank <= leftSize) current = current.left;
    else if (rank === leftSize + 1) return current.key;
    else {
      rank -= leftSize + 1;
      current = current.right;
    }
  }
  return null;
}

function lcaBST(root: BSTNode | null, p: number, q: number): number | null {
  const low = Math.min(p, q);
  const high = Math.max(p, q);
  let current = root;
  while (current !== null) {
    if (high < current.key) current = current.left;
    else if (current.key < low) current = current.right;
    else return current.key;
  }
  return null;
}

// Oddiy binary tree uchun: p va q ikkalasi ham daraxtda deb faraz qilinadi
function lcaGeneral(current: BSTNode | null, p: number, q: number): BSTNode | null {
  if (current === null || current.key === p || current.key === q) return current;
  const left = lcaGeneral(current.left, p, q);
  const right = lcaGeneral(current.right, p, q);
  if (left !== null && right !== null) return current;
  return left !== null ? left : right;
}

const tree = node(50, node(30, node(20), node(40)), node(70, node(60), node(80)));
fillSizes(tree);
const bad = node(5, node(3), node(8, node(4), node(9)));

console.log("validatsiya (inorder):", isValidInorder(tree), isValidInorder(bad));
const kth: (number | null)[] = [];
for (let k = 1; k <= 8; k++) kth.push(kthBySize(tree, k));
console.log("k = 1..8:", JSON.stringify(kth));
for (const [p, q] of [[20, 40], [20, 60], [30, 40], [60, 80], [80, 60]]) {
  const general = lcaGeneral(tree, p, q);
  console.log(`LCA(${p}, ${q}) = ${lcaBST(tree, p, q)} (umumiy usul: ${general === null ? null : general.key})`);
}
```

```text
validatsiya (inorder): true false
k = 1..8: [20,30,40,50,60,70,80,null]
LCA(20, 40) = 30 (umumiy usul: 30)
LCA(20, 60) = 50 (umumiy usul: 50)
LCA(30, 40) = 30 (umumiy usul: 30)
LCA(60, 80) = 70 (umumiy usul: 70)
LCA(80, 60) = 70 (umumiy usul: 70)
```

Dastur ikkita validatsiya usulini (chegaralar yuqorida, inorder bu yerda) bir daraxtlarda ishlatadi: haqiqiy BST uchun `true`, `bad` uchun `false`. `kthBySize` 1..8 uchun [20, 30, 40, 50, 60, 70, 80, null] qaytaradi: oxirgisi daraxtda 7 ta kalit borligi uchun `null`. LCA natijalari jadvaldagi bilan bir xil; `(80, 60)` tartibi teskari bo'lsa ham javob 70 (`Math.min/max` bilan), umumiy usul ham BST usuli bilan bir xil javob beradi, faqat O(n) vaqt sarflaydi.

### Mashq: BST ekanini tekshirish

`isValidBST(root)` ni yozing. Starter faqat bolalar bilan taqqoslaydi: oddiy daraxtlarda to'g'ri, lekin ajdod chegarasi buzilganini topa olmaydi.

```ts run
type BSTNode = { key: number; left: BSTNode | null; right: BSTNode | null };

function isValidBST(root: BSTNode | null): boolean {
  // Hozir faqat to'g'ridan-to'g'ri bolalarni tekshiradi
  if (root === null) return true;
  if (root.left !== null && root.left.key >= root.key) return false;
  if (root.right !== null && root.right.key <= root.key) return false;
  return isValidBST(root.left) && isValidBST(root.right);
}

console.log(isValidBST({ key: 2, left: { key: 1, left: null, right: null }, right: { key: 3, left: null, right: null } }));
```

```ts test
function n(key: number, left: BSTNode | null = null, right: BSTNode | null = null): BSTNode {
  return { key, left, right };
}
function insertKey(root: BSTNode | null, key: number): BSTNode {
  const fresh = n(key);
  if (root === null) return fresh;
  let current = root;
  while (true) {
    if (key < current.key) {
      if (current.left === null) {
        current.left = fresh;
        break;
      }
      current = current.left;
    } else {
      if (current.right === null) {
        current.right = fresh;
        break;
      }
      current = current.right;
    }
  }
  return root;
}
let seed = 777;
function random(): number {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
}
check("bo'sh daraxt to'g'ri", () => isValidBST(null) === true);
check("bitta tugun to'g'ri", () => isValidBST(n(7)) === true);
check("[2; 1, 3] to'g'ri", () => isValidBST(n(2, n(1), n(3))) === true);
check("ildiz 5, o'ng 8, uning chap bolasi 4: noto'g'ri", () => isValidBST(n(5, n(3), n(8, n(4), n(9)))) === false);
check("chap qism daraxtda o'ng nabira ildizdan katta: noto'g'ri", () => isValidBST(n(10, n(5, n(1), n(12)), n(15))) === false);
check("takror kalit chapda: noto'g'ri", () => isValidBST(n(2, n(2))) === false);
check("takror kalit o'ngda: noto'g'ri", () => isValidBST(n(2, null, n(2))) === false);
check("katta va kichik kalitlar: 1e15 va -1e15", () => isValidBST(n(0, n(-1e15), n(1e15, n(5), null))) === true);
check("-1e15 ildizning o'ng qism daraxtida: noto'g'ri", () => isValidBST(n(0, null, n(10, n(-1e15)))) === false);
check("tasodifiy BST (n = 20000) to'g'ri", () => {
  let root: BSTNode | null = null;
  const used = new Set<number>();
  while (used.size < 20000) {
    const key = Math.floor(random() * 1e9);
    if (used.has(key)) continue;
    used.add(key);
    root = insertKey(root, key);
  }
  return isValidBST(root) === true;
});
check("zanjir 5000: oxirgi tugun faqat global chegarani buzadi", () => {
  const size = 5000;
  let tail: BSTNode = n(size * 10, n(5), null);
  let root: BSTNode = tail;
  for (let i = size - 1; i >= 1; i--) root = n(i * 10, null, root);
  return isValidBST(root) === false;
});
check("zanjir 5000 to'g'ri (o'sish tartibida)", () => {
  let root: BSTNode | null = null;
  for (let i = 5000; i >= 1; i--) root = n(i, null, root);
  return isValidBST(root) === true;
});
```

## Qachon qo'llamaslik kerak

- **Kalitlar ichki tartibga ega bo'lmasa yoki tartib o'zgarib tursa.** BST xossasi taqqoslash tartibiga tayanadi. Tartib funksiyasi izchil bo'lmasa (masalan, taqqoslash qoidasi o'zgarsa), daraxt buziladi va hech qanday tekshiruv yordam bermaydi.
- **Balanslanmagan BST'da "O(h)" yaxshi emas.** Saralangan kirishda h = n - 1, LCA va k-chi kalit O(n). Balanslanadigan daraxt (45-dars) yoki oldindan tayyorlash kerak.
- **k-chi kalit juda ko'p so'ralsa va daraxt o'zgarmasa.** Inorder'ni bir marta massivga yig'ib qo'ysangiz (O(n)), har so'rov O(1). Daraxt o'zgaradigan holatda `size` maydoni.
- **Daraxt serializatsiyasidan keyin BST ekanini tekshirmasdan ishonish.** Tashqi manbadan kelgan daraxtda validatsiya shart; ichki, o'zimiz qurgan va faqat insert/remove orqali o'zgargan daraxtda keraksiz (invariant saqlanadi).
- **Oddiy daraxtda LCA ko'p marta so'ralsa.** Har so'rovda O(n) postorder qimmat: Euler tour va minimum so'rovi yoki binary lifting.

## Intervyuda

Tech Interview Handbook BST xossalarini va BST ekanini tekshirishni yaxshi bilishni alohida ta'kidlaydi ("kutilganidan tez-tez chiqadi") va BST'da intervyuer odatda O(n) dan tezroq yechimni kutishini aytadi: ya'ni tartibdan foydalanib bir tomonni tashlab ketish. Shu bilan bog'liq belgilar: "validatsiya" (chegaralar yoki inorder), "k-chi" (erta to'xtash yoki size), "ikki tugun orasidagi" (ajralish nuqtasi).

Masala nomlari: "Validate Binary Search Tree", "Kth Smallest Element in a BST", "Lowest Common Ancestor of a Binary Search Tree", "Lowest Common Ancestor of a Binary Tree", "Convert Sorted Array to Binary Search Tree", "Recover Binary Search Tree" (inorder'da ikki xato juftlik), "Two Sum IV - Input is a BST".

Ko'p xatolar: faqat bolalar bilan taqqoslash; chegara uchun `Number.MIN_VALUE` (u eng kichik musbat son, manfiy emas) yoki `INT_MIN` ishlatish (kalit shunga teng bo'lishi mumkin); takrorlarni noto'g'ri hal qilish (`<=` va `<`); LCA'da p yoki q ning o'zi ajdod bo'lgan holatni unutish; BST LCA'sida ikkala tomonni ham aylanish; k-chi kalitda 0-indekslash va 1-indekslashni aralashtirish; inorder'da "oldingi" qiymatni global o'zgaruvchida qoldirib, ikkinchi chaqiruvga o'tkazib yuborish.

Sorted massivdan balanslangan BST qurish ham shu mavzu: o'rtadagi element ildiz, chap va o'ng yarmi qism daraxtlar: bu o'ng va chap qismlar uchun bir xil masala (33-dars) va balandlik logarifmik bo'ladi.

## Xulosa

- BST xossasi butun qism daraxt haqida, shuning uchun validatsiya faqat bolalar bilan emas: ajdodlardan kelgan oraliq (lo, hi) pastga uzatiladi yoki inorder kalitlari qat'iy o'sishi tekshiriladi. Vaqt O(n), chegaralar uchun `null` xavfsiz.
- k-chi eng kichik: iterativ inorder k-chi chiqarishda to'xtaydi, vaqt O(h + k). Ko'p so'rovda har tugunda qism daraxt o'lchami saqlansa so'rov O(h): `k <= size(left)` chapga, `k == size(left) + 1` javob, aks holda o'ngga `k - size(left) - 1` bilan.
- BST'da LCA: ikkala kalit kichik bo'lsa chapga, katta bo'lsa o'ngga, aks holda joriy tugun (ajralish nuqtasi); vaqt O(h), xotira O(1). Tugun o'zining ajdodi hisoblanadi.
- Oddiy binary tree'da LCA postorder bilan O(n): tartib yo'qligi tufayli ikkala qism daraxtni ham ko'rish kerak. Ko'p so'rovli holatda oldindan tayyorlash (Euler tour, binary lifting).
- Hammasida umumiy g'oya: BST tartibi daraxtning katta qismini ko'rmaslikka imkon beradi, lekin natija balandlikka bog'liq, shuning uchun balanslash (45-dars) muhim.
