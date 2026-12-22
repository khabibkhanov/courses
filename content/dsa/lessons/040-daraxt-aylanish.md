---
n: 40
slug: daraxt-aylanish
title: "Binary tree aylanishi: DFS (rekursiv, iterativ) va BFS"
summary: "Binary tree'ni aylanishning to'rt tartibi: preorder, inorder, postorder (DFS) va level-order (BFS). Rekursiv yozuv, aniq stack bilan iterativ yozuv, queue bilan sathma-sath o'tish, O(n) vaqt va O(h) yoki O(kenglik) xotira isboti, har bir tartib qaysi masalaga mos kelishi va chuqur daraxtda rekursiya nega yiqilishi."
duration: 55
sources:
  - id: clrs
    note: "Binary Search Trees bobidagi inorder tree walk: rekursiv aylanish va uning Theta(n) vaqtini isbotlash; preorder va postorder tartiblari"
  - id: sedgewick
    note: "3.2 bo'limi (Binary Search Trees): inorder aylanish va level-order (sathma-sath) aylanishni queue bilan yozish"
  - id: tih
    note: "Tree cheatsheet: preorder, inorder, postorder tartiblari, ularni iterativ yozish intervyuda so'ralishi va chekka holatlar"
quiz:
  - q: "Daraxt: ildiz 1, chap bolasi 2 (uning bolalari 4 va 5), o'ng bolasi 3. Postorder tartibi qaysi?"
    options:
      - "1 2 4 5 3"
      - "4 2 5 1 3"
      - "4 5 2 3 1"
      - "1 2 3 4 5"
    answer: 2
    explain: "Postorder: chap qism daraxt, o'ng qism daraxt, keyin ildiz. 2 ning qism daraxti: 4, 5, 2; keyin 3; oxirida 1. '1 2 4 5 3' - preorder, '4 2 5 1 3' - inorder, '1 2 3 4 5' - level-order."
  - q: "Tugunlar soni n = 2^20 - 1 bo'lgan perfect binary tree'da qaysi aylanish eng kam qo'shimcha xotira ishlatadi?"
    options:
      - "BFS: queue bir vaqtda ko'pi bilan 20 tugun saqlaydi"
      - "DFS: stack'da 20 tugun, BFS queue'da esa n/2 ga yaqin tugun"
      - "Ikkalasi bir xil: ikkalasi ham O(n) xotira talab qiladi"
      - "BFS: queue'dagi element rekursiya stack frame'idan ancha arzon turadi"
    answer: 1
    explain: "DFS da stack ildizdan joriy tugungacha yo'lni saqlaydi: O(h) = O(log n). BFS bir sathning hamma tugunini navbatda ushlaydi, perfect daraxtning oxirgi sathida 2^19 tugun bor. Zanjirga o'xshash chuqur daraxtda esa teskari: DFS O(n), BFS O(1)."
  - q: "Iterativ inorder'da stack bo'sh emas va joriy ko'rsatkich null. Navbatdagi to'g'ri qadam qaysi?"
    options:
      - "Stack'dan pop qilib qiymatni chiqaramiz va o'ngga o'tamiz"
      - "Stack'ni tozalab, ildizdan aylanishni qaytadan boshlaymiz"
      - "Stack tepasini olmasdan chiqaramiz va yana chapga o'tamiz"
      - "Aylanishni tugatamiz: null daraxtning oxirini bildiradi"
    answer: 0
    explain: "Chap tomonga null'gacha tushdik, demak stack tepasidagi tugun inorder bo'yicha navbatdagi: uning chap qism daraxti tugagan. Uni pop qilamiz, chiqaramiz va o'ng qism daraxtga o'tamiz (u ham xuddi shunday chapdan boshlanadi). null aylanishni tugatmaydi, faqat stack ham bo'sh bo'lsa tugaydi."
  - q: "Postorder'ni iterativ yozishda 'ildiz, o'ng, chap' tartibida preorder qilib, natijani teskari aylantirdik. Nega bu to'g'ri postorder beradi?"
    options:
      - "Teskari aylantirish daraxtni ko'zgu aksiga o'giradi, ko'zgu preorder'i esa postorder"
      - "Faqat perfect daraxtlarda to'g'ri: ularda chap va o'ng qismlar o'rin almasha oladi"
      - "(ildiz, o'ng, chap) ning teskarisi (chap, o'ng, ildiz), ya'ni aynan postorder"
      - "To'g'ri bermaydi: teskari aylantirilgan preorder daraxtning level-order'i bo'ladi"
    answer: 2
    explain: "Ketma-ketlikni teskari aylantirsak, elementlar tartibi qarama-qarshi bo'ladi: ildiz oxirga, o'ng qism daraxt (teskari) o'rtaga, chap qism daraxt boshiga tushadi. Bu rekursiv ravishda har bir qism daraxt uchun ham to'g'ri, demak natija aynan chap, o'ng, ildiz tartibida. Perfect shartiga bog'liq emas."
  - q: "n tugunli binary tree'ning har qanday aylanishi O(n) vaqt oladi. Eng aniq sabab qaysi?"
    options:
      - "Balandlik log n bo'lib, har sathda ko'pi bilan n ta ish bajariladi"
      - "Har tugun bir marta qayta ishlanadi va har safar ish O(1) bo'ladi"
      - "Har tugunda qolganlari ham ko'riladi, lekin kesh buni chiziqli qiladi"
      - "Rekursiv funksiya har qanday tuzilmada chiziqli vaqtda ishlaydi"
    answer: 1
    explain: "Rekursiv funksiya har bir tugun uchun bir marta chaqiriladi, qo'shimcha null uchun ham bir marta (n + 1 ta null): jami 2n + 1 chaqiruv, har biri O(1). Balandlik bilan hech qanday bog'liqlik yo'q, balandlik faqat xotirani belgilaydi. 'Log n sath * n' hisobi sathdagi tugunlarni noto'g'ri sanaydi: sathlardagi tugunlar yig'indisi n."
  - q: "Daraxtni nusxalash (xuddi shunday yangi daraxt yaratish) va daraxtni bo'shatish (har bir tugunni o'chirish) uchun qaysi tartiblar mos?"
    options:
      - "Nusxalash: postorder (avval bolalar), bo'shatish: preorder (avval ota o'chiriladi)"
      - "Ikkalasiga inorder: u tugunni ikki bolasi orasida qayta ishlab, bog'lanishni saqlaydi"
      - "Ikkalasiga level-order: ikkala amal ham ildizdan boshlab, sathma-sath bajarilishi shart"
      - "Nusxalash: preorder (avval ota yaratiladi), bo'shatish: postorder (avval bolalar o'chadi)"
    answer: 3
    explain: "Nusxalashda yangi tugun yaratilib, keyin uning bolalari unga ulanadi: ota avval. O'chirishda tugunni o'chirsak, bolalariga havola yo'qoladi, shuning uchun avval bolalar o'chiriladi: ota oxirida. Inorder esa BST'da tartiblangan chiqarish uchun."
task:
  title: "Chuqur daraxtda iterativ inorder"
  prompt: |
    Binary tree tugunlari `{ val, left, right }` ko'rinishida berilgan (`left` va `right` - tugun yoki `null`). `inorder(root)` funksiyasini yozing: qiymatlarni inorder tartibida (chap qism daraxt, tugun, o'ng qism daraxt) massiv sifatida qaytarsin.

    Cheklovlar: 0 <= n <= 200000. Daraxt juda chuqur bo'lishi mumkin (n ta tugunli zanjir), shuning uchun rekursiya ishlatmang: aniq stack bilan iterativ yozing. Vaqt O(n), qo'shimcha xotira O(h).

    Misollar:
    - ildiz 2, chap 1, o'ng 3 -> `[1, 2, 3]`
    - ildiz 1, faqat o'ng bola 2, uning chap bolasi 3 -> `[1, 3, 2]`
    - `null` -> `[]`
  lang: ts
  starter: |
    type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

    function inorder(root: TreeNode | null): number[] {
      const out: number[] = [];
      function visit(node: TreeNode | null): void {
        if (node === null) return;
        visit(node.left);
        out.push(node.val);
        visit(node.right);
      }
      visit(root);
      return out;
    }

    console.log(JSON.stringify(inorder({ val: 2, left: { val: 1, left: null, right: null }, right: { val: 3, left: null, right: null } })));
  solution: |
    type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

    function inorder(root: TreeNode | null): number[] {
      const out: number[] = [];
      const stack: TreeNode[] = [];
      let current = root;
      while (current !== null || stack.length > 0) {
        while (current !== null) {
          stack.push(current);
          current = current.left;
        }
        const node = stack.pop() as TreeNode;
        out.push(node.val);
        current = node.right;
      }
      return out;
    }

    console.log(JSON.stringify(inorder({ val: 2, left: { val: 1, left: null, right: null }, right: { val: 3, left: null, right: null } })));
  solutionNotes: |
    - G'oya: rekursiyaning call stack'ini o'zimiz boshqaramiz. Chapga null'gacha tushib hamma tugunni stack'ga push qilamiz; pop qilingan tugun inorder bo'yicha navbatdagi, uni chiqarib o'ng bolasiga o'tamiz.
    - Murakkablik: vaqt O(n) (har tugun bir marta push va bir marta pop), xotira O(h): zanjirda O(n), perfect daraxtda O(log n).
    - Nozik joylar: sikl sharti `current !== null || stack.length > 0` (o'ng bola bor, stack bo'sh bo'lishi mumkin); bo'sh daraxt `[]`; 200000 chuqurlikdagi zanjirda rekursiv variant RangeError beradi.
    - Starter'dagi rekursiv yechim kichik daraxtda to'g'ri, lekin chuqur zanjirda stack to'ladi.
  checklist:
    - "null ildiz uchun bo'sh massiv"
    - "Bitta tugun, faqat chap yoki faqat o'ng bolali daraxtlar to'g'ri"
    - "Tasodifiy shakldagi daraxtda rekursiv yechim bilan bir xil natija"
    - "200000 tugunli chap zanjirda va o'ng zanjirda stack to'lmaydi"
    - "Har tugun bir marta ko'riladi: O(n)"
---

## Muammo

Daraxtni qurdik (39-dars). Endi uning ichidagi ma'lumotni ishlatish kerak: hamma qiymatni chiqarish, yig'indisini hisoblash, nusxalash, serverga yuborish, bo'shatish. Hammasi uchun daraxtning har bir tugunini ko'rib chiqish kerak va bu "aylanish" (traversal) deyiladi. Massivdan farqli, daraxtda "keyingi element" tushunchasi yo'q: tugundan bir nechta yo'l chiqadi. Qaysi tartibda yurishimizni o'zimiz tanlaymiz va tartib natijani o'zgartiradi.

Tartib muhimligiga uchta misol:

- Fayllar daraxtini nusxalaganda papka fayllardan oldin yaratilishi kerak, o'chirganda esa aksincha: avval fayllar, keyin papka.
- Tartiblangan daraxtdan (BST, 43-dars) qiymatlarni o'sish tartibida olish uchun ma'lum bir tartib bor.
- Tashkilot sxemasida "avval direktor, keyin bevosita xodimlar, keyin ularning xodimlari" ko'rinishida sathma-sath chiqarish kerak.

Ikkinchi muammo: dasturchilar daraxtni odatda rekursiya bilan aylanishadi, chunki tabiiy. Lekin daraxt zanjirga o'xshab ketsa (n = 200 000 ta tugun, har birida faqat chap bola), rekursiya chuqurligi 200 000 ga yetadi va dastur `RangeError` bilan yiqiladi. Quyida shu holatni ko'ramiz.

```ts run
type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function makeLeftChain(n: number): TreeNode | null {
  let root: TreeNode | null = null;
  for (let value = 1; value <= n; value++) root = { val: value, left: root, right: null };
  return root;
}

function sumRecursive(node: TreeNode | null): number {
  if (node === null) return 0;
  return node.val + sumRecursive(node.left) + sumRecursive(node.right);
}

function sumIterative(root: TreeNode | null): number {
  let total = 0;
  const stack: TreeNode[] = root === null ? [] : [root];
  while (stack.length > 0) {
    const node = stack.pop() as TreeNode;
    total += node.val;
    if (node.right !== null) stack.push(node.right);
    if (node.left !== null) stack.push(node.left);
  }
  return total;
}

for (const n of [1000, 200000]) {
  const root = makeLeftChain(n);
  let recursive: string;
  try {
    recursive = String(sumRecursive(root));
  } catch (error) {
    recursive = error instanceof RangeError ? "RangeError" : "boshqa xato";
  }
  console.log(`n=${n} recursive=${recursive} iterative=${sumIterative(root)}`);
}
```

```text
n=1000 recursive=500500 iterative=500500
n=200000 recursive=RangeError iterative=20000100000
```

Kichik daraxtda ikkala usul bir xil. n = 200 000 zanjirda rekursiv variant yiqiladi, iterativ variant esa bir xil ish qiladi, faqat stack'ni o'zi boshqaradi. Chegara dvigatelga va kadr o'lchamiga bog'liq (32-darsda call stack'ni batafsil ko'ramiz), shuning uchun "aniq shuncha chuqurlikkacha ishlaydi" deb hisoblash mumkin emas. Bu darsda har bir aylanishni ikki usulda yozamiz va qaysi biri qachon kerakligini bilamiz.

## Asosiy g'oya

Aylanish ikki oilaga bo'linadi.

- **Depth-first (DFS)**: bitta yo'ldan imkon qadar pastga tushamiz, tugagach qaytib keyingi tarmoqqa o'tamiz. Uch xil tartib: preorder, inorder, postorder.
- **Breadth-first (BFS)**: sath bo'yicha: avval ildiz, keyin 1-sath, keyin 2-sath va hokazo. Bitta tartib: level-order.

Misol daraxt (keyingi jadvallarda ham shu):

```mermaid
graph TD
  A["1"] --> B["2"]
  A --> C["3"]
  B --> D["4"]
  B --> E["5"]
  C --> F["6"]
  E --> G["7"]
```

Ildiz 1; 2 ning bolalari 4 va 5; 3 ning faqat o'ng bolasi 6; 5 ning chap bolasi 7.

### Uchta DFS tartibi

Hammasi bitta rekursiv sxema: tugunda uch ish bor - "chap qism daraxtni aylan", "o'ng qism daraxtni aylan", "tugunni qayta ishla". Faqat tugunni qayta ishlash o'rni farq qiladi.

| tartib | qoida | misoldagi natija |
|---|---|---|
| preorder | tugun, chap, o'ng | 1 2 4 5 7 3 6 |
| inorder | chap, tugun, o'ng | 4 2 7 5 1 3 6 |
| postorder | chap, o'ng, tugun | 4 7 5 2 6 3 1 |

Har tartibning o'z ishi:

- **Preorder**: ota bolalardan oldin chiqadi. Daraxtni nusxalash, serializatsiya (42-dars), prefiks ifoda.
- **Inorder**: BST'da kalitlarni o'sish tartibida beradi (43-dars): har bir tugun o'z chap qism daraxtidagi hamma kalitdan keyin va o'ng qism daraxtidagi hamma kalitdan oldin keladi.
- **Postorder**: bolalar otadan oldin tugaydi. Bo'shatish, o'lcham va balandlik hisoblash, bolalar natijasiga bog'liq har qanday yig'ish (41-dars).

### Level-order (BFS)

BFS queue (navbat) ishlatadi. Ildizni navbatga qo'yamiz. Takrorlaymiz: navbat boshidan tugunni olamiz, qayta ishlaymiz, uning bolalarini (chap, keyin o'ng) navbat oxiriga qo'shamiz. Navbat FIFO bo'lgani uchun tugunlar yaqinroq sathdan uzoqroq sathga qarab chiqadi.

Sathlarni alohida guruhlash uchun har bosqichda navbat uzunligini eslab qolamiz: shu sondagi tugun joriy sathga tegishli.

| qadam | navbat boshida | joriy sath | navbatga qo'shiladi |
|---|---|---|---|
| 1 | [1] | 1 | 2, 3 |
| 2 | [2, 3] | 2 3 | 4, 5, 6 |
| 3 | [4, 5, 6] | 4 5 6 | 7 |
| 4 | [7] | 7 | - |

Natija: [[1], [2, 3], [4, 5, 6], [7]].

### Iterativ inorder

Rekursiv chaqiruvlar o'rniga stack. Qoida: joriy tugundan chapga null'gacha tushib, yo'ldagi hamma tugunni stack'ga qo'yamiz (ular o'z chap qism daraxtini kutmoqda). Null'ga yetgach, stack tepasidagi tugun inorder bo'yicha navbatdagi: uni olamiz, chiqaramiz va o'ng bolasidan xuddi shunday jarayonni boshlaymiz.

| amal | stack (pastdan yuqoriga) | chiqish |
|---|---|---|
| 1, 2, 4 push (chapga tushish) | 1 2 4 | |
| pop 4, chiqarish | 1 2 | 4 |
| pop 2, chiqarish, o'ngga: 5, 7 push | 1 5 7 | 4 2 |
| pop 7, chiqarish | 1 5 | 4 2 7 |
| pop 5, chiqarish (o'ng yo'q) | 1 | 4 2 7 5 |
| pop 1, chiqarish, o'ngga: 3 push | 3 | 4 2 7 5 1 |
| pop 3, chiqarish, o'ngga: 6 push | 6 | 4 2 7 5 1 3 |
| pop 6, chiqarish | | 4 2 7 5 1 3 6 |

Tugun stack'ga bir marta kiradi va bir marta chiqadi. Sikl tugaydi, qachonki joriy tugun null va stack bo'sh.

### Iterativ preorder va postorder

Preorder juda sodda: stack'ga ildizni qo'yamiz; pop qilib chiqaramiz, keyin o'ng bolani, so'ng chap bolani push qilamiz (chap tepada turishi uchun, u avval chiqadi). Yuqoridagi `sumIterative` shu usulda.

Postorder uchun ayyor usul bor. (ildiz, o'ng, chap) tartibida preorder qilamiz (push tartibi teskari: avval chap, keyin o'ng) va natijani teskari aylantiramiz. Ketma-ketlikni teskari aylantirsak (ildiz, o'ng, chap) -> (chap, o'ng, ildiz) bo'ladi, bu aynan postorder. Bu har bir qism daraxt uchun ham to'g'ri, demak butun daraxt uchun ham.

## Chuqurroq: murakkablik va tanlov

### Nega hamma aylanish O(n)

Rekursiv aylanishda funksiya har bir tugun uchun bir marta, har bir null bola uchun ham bir marta chaqiriladi. n tugunli binary tree'da bo'sh havolalar soni n + 1: har tugunda 2 ta havola bor (jami 2n), ulardan n - 1 tasi tugunlarga boradi (qirralar soni, 39-dars), qolgan n + 1 tasi null. Jami chaqiruvlar n + (n + 1) = 2n + 1, har birida O(1) ish: T(n) = Theta(n). Bu balandlikka bog'liq emas: zanjirda ham, perfect daraxtda ham bir xil. Iterativ yozuvda har tugun stack yoki queue'ga bir marta kirib, bir marta chiqadi: yana Theta(n).

Aylanishdan tezroq bo'lmaydi: har bir tugunni kamida bir marta ko'rmasdan hamma qiymatni chiqarib bo'lmaydi, demak Theta(n) optimal.

### Xotira: O(h) va O(kenglik)

DFS da stack ildizdan joriy tugungacha yo'lni saqlaydi, shuning uchun xotira O(h). BFS da navbatda bir yoki ikki qo'shni sathning tugunlari turadi, xotira O(w), bu yerda w - eng keng sath tugunlari soni.

- Perfect daraxt (n = 2^(h+1) - 1): h = log2(n + 1) - 1, DFS O(log n). Oxirgi sathda 2^h ta tugun bor, bu n/2 dan sal ko'p, shuning uchun BFS O(n).
- Zanjir: h = n - 1, DFS O(n), BFS O(1).

Demak "BFS xotirani ko'p oladi" yoki "DFS ko'p oladi" deb aytib bo'lmaydi, daraxt shakliga qarab. Quyidagi dastur o'lchaydi.

### Queue va `shift`

BFS da navbatni massiv bilan yozamiz. `queue.shift()` boshidan chiqarish uchun qulay ko'rinadi, lekin massiv uzun bo'lsa bu elementlarni surishni talab qilishi mumkin (19-darsda queue'ni batafsil ko'ramiz). Xavfsiz usul: navbatni o'zgartirmaymiz, `head` indeksini oshiramiz. Quyidagi kodda shunday.

### Morris aylanishi

Stack ham, rekursiya ham ishlatmay, O(1) qo'shimcha xotira bilan inorder yurish mumkin (Morris traversal): vaqtincha tugunlarning bo'sh `right` havolalarini "ipga" aylantirib, keyin tiklaydi. Bu darsda ishlatmaymiz: daraxtni vaqtincha o'zgartiradi va xatoga moyil. Faqat shunday usul borligini bilish yetarli.

## Misol: hamma tartiblar bir joyda

Dastur 7 tugunli daraxtda to'rt tartibni ikki usulda hisoblaydi, keyin ikki xil shakldagi katta daraxtda stack va navbat o'lchamini taqqoslaydi.

```ts run
type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function node(val: number, left: TreeNode | null = null, right: TreeNode | null = null): TreeNode {
  return { val, left, right };
}

function preorderRec(root: TreeNode | null, out: number[] = []): number[] {
  if (root === null) return out;
  out.push(root.val);
  preorderRec(root.left, out);
  preorderRec(root.right, out);
  return out;
}

function inorderRec(root: TreeNode | null, out: number[] = []): number[] {
  if (root === null) return out;
  inorderRec(root.left, out);
  out.push(root.val);
  inorderRec(root.right, out);
  return out;
}

function postorderRec(root: TreeNode | null, out: number[] = []): number[] {
  if (root === null) return out;
  postorderRec(root.left, out);
  postorderRec(root.right, out);
  out.push(root.val);
  return out;
}

function preorderIter(root: TreeNode | null): number[] {
  const out: number[] = [];
  const stack: TreeNode[] = root === null ? [] : [root];
  while (stack.length > 0) {
    const current = stack.pop() as TreeNode;
    out.push(current.val);
    if (current.right !== null) stack.push(current.right);
    if (current.left !== null) stack.push(current.left);
  }
  return out;
}

function inorderIter(root: TreeNode | null): number[] {
  const out: number[] = [];
  const stack: TreeNode[] = [];
  let current = root;
  while (current !== null || stack.length > 0) {
    while (current !== null) {
      stack.push(current);
      current = current.left;
    }
    const top = stack.pop() as TreeNode;
    out.push(top.val);
    current = top.right;
  }
  return out;
}

function postorderIter(root: TreeNode | null): number[] {
  const out: number[] = [];
  const stack: TreeNode[] = root === null ? [] : [root];
  while (stack.length > 0) {
    const current = stack.pop() as TreeNode;
    out.push(current.val);
    if (current.left !== null) stack.push(current.left);
    if (current.right !== null) stack.push(current.right);
  }
  return out.reverse();
}

function levelOrder(root: TreeNode | null): number[][] {
  const levels: number[][] = [];
  if (root === null) return levels;
  const queue: TreeNode[] = [root];
  let head = 0;
  while (head < queue.length) {
    const levelEnd = queue.length;
    const level: number[] = [];
    while (head < levelEnd) {
      const current = queue[head++];
      level.push(current.val);
      if (current.left !== null) queue.push(current.left);
      if (current.right !== null) queue.push(current.right);
    }
    levels.push(level);
  }
  return levels;
}

const tree = node(1, node(2, node(4), node(5, node(7))), node(3, null, node(6)));
console.log("preorder ", preorderRec(tree).join(" "), "|", preorderIter(tree).join(" "));
console.log("inorder  ", inorderRec(tree).join(" "), "|", inorderIter(tree).join(" "));
console.log("postorder", postorderRec(tree).join(" "), "|", postorderIter(tree).join(" "));
console.log("level    ", JSON.stringify(levelOrder(tree)));

// Xotira: DFS stack va BFS navbat cho'qqisi
function perfect(height: number, start = 1): TreeNode | null {
  if (height < 0) return null;
  return node(start, perfect(height - 1, start * 2), perfect(height - 1, start * 2 + 1));
}

function peaks(root: TreeNode | null): { dfs: number; bfs: number } {
  // DFS: inorder stack'i (chap yo'l bo'ylab to'planadi, rekursiya chuqurligiga teng)
  let dfs = 0;
  const stack: TreeNode[] = [];
  let current = root;
  while (current !== null || stack.length > 0) {
    while (current !== null) {
      stack.push(current);
      dfs = Math.max(dfs, stack.length);
      current = current.left;
    }
    const top = stack.pop() as TreeNode;
    current = top.right;
  }
  let bfs = 0;
  const queue: TreeNode[] = root === null ? [] : [root];
  let head = 0;
  while (head < queue.length) {
    const front = queue[head++];
    if (front.left !== null) queue.push(front.left);
    if (front.right !== null) queue.push(front.right);
    bfs = Math.max(bfs, queue.length - head);
  }
  return { dfs, bfs };
}

let chain: TreeNode | null = null;
for (let value = 1; value <= 1000; value++) chain = node(value, chain);
console.log("perfect n=65535", JSON.stringify(peaks(perfect(15))));
console.log("zanjir  n=1000 ", JSON.stringify(peaks(chain)));
```

```text
preorder  1 2 4 5 7 3 6 | 1 2 4 5 7 3 6
inorder   4 2 7 5 1 3 6 | 4 2 7 5 1 3 6
postorder 4 7 5 2 6 3 1 | 4 7 5 2 6 3 1
level     [[1],[2,3],[4,5,6],[7]]
perfect n=65535 {"dfs":16,"bfs":32768}
zanjir  n=1000  {"dfs":1000,"bfs":1}
```

Birinchi to'rt qator rekursiv va iterativ natijalarning mosligini ko'rsatadi (jadvaldagi qo'lda hisoblangan natijalar bilan ham). `postorderIter` da `out.reverse()` yuqorida tushuntirilgan teskari aylantirish. `levelOrder` da `levelEnd = queue.length` joriy sath tugunlari sonini qotirib qo'yadi: ichki sikl shu sondagi tugunni chiqarib, bolalarini navbat oxiriga qo'shadi.

Oxirgi ikki qator xotira haqidagi gapni tasdiqlaydi. DFS ustuni inorder stack'ining cho'qqisi, ya'ni rekursiya chuqurligiga teng. Perfect daraxtda (balandlik 15, 65535 tugun) stack'da bir vaqtda ko'pi bilan 16 ta tugun turadi, BFS navbatida esa 32768 ta. 1000 tugunli chap zanjirda aksincha: DFS stack'i 1000 ga yetadi, navbatda esa har payt bitta tugun. Eslatma: bolalarini push qiladigan iterativ preorder zanjirda stack'ni kichik ushlaydi (faqat kutayotgan aka-ukalarni saqlaydi), lekin umumiy chegara baribir O(h), rekursiv va inorder yozuvlar esa chuqurlikka teng joy oladi.

### Mashq: chuqur daraxtda iterativ inorder

`inorder(root)` ni yozing. Starter rekursiv: kichik daraxtda to'g'ri ishlaydi, chuqur zanjirda esa yiqiladi. Uni aniq stack bilan almashtiring.

```ts run
type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function inorder(root: TreeNode | null): number[] {
  const out: number[] = [];
  function visit(node: TreeNode | null): void {
    if (node === null) return;
    visit(node.left);
    out.push(node.val);
    visit(node.right);
  }
  visit(root);
  return out;
}

console.log(JSON.stringify(inorder({ val: 2, left: { val: 1, left: null, right: null }, right: { val: 3, left: null, right: null } })));
```

```ts test
function leaf(val: number): TreeNode {
  return { val, left: null, right: null };
}
function reference(root: TreeNode | null, out: number[] = []): number[] {
  if (root === null) return out;
  reference(root.left, out);
  out.push(root.val);
  reference(root.right, out);
  return out;
}
let seed = 12345;
function random(): number {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
}
function randomTree(n: number): TreeNode | null {
  if (n === 0) return null;
  const leftSize = Math.floor(random() * n);
  const root = leaf(Math.floor(random() * 1000));
  root.left = randomTree(leftSize);
  root.right = randomTree(n - 1 - leftSize);
  return root;
}
check("bo'sh daraxt", () => JSON.stringify(inorder(null)) === "[]");
check("bitta tugun", () => JSON.stringify(inorder(leaf(7))) === "[7]");
check("ildiz 2, bolalar 1 va 3", () => {
  const root = leaf(2);
  root.left = leaf(1);
  root.right = leaf(3);
  return JSON.stringify(inorder(root)) === "[1,2,3]";
});
check("o'ng bolaning chap bolasi: [1, 3, 2]", () => {
  const right = leaf(2);
  right.left = leaf(3);
  const root = leaf(1);
  root.right = right;
  return JSON.stringify(inorder(root)) === "[1,3,2]";
});
check("tasodifiy daraxt (n = 300) rekursiv natija bilan bir xil", () => {
  const tree = randomTree(300);
  return JSON.stringify(inorder(tree)) === JSON.stringify(reference(tree));
});
check("chap zanjir 200000: 1..n o'sish tartibida", () => {
  const n = 200000;
  let root: TreeNode | null = null;
  for (let value = n; value >= 1; value--) {
    const next = leaf(value);
    next.left = root;
    root = next;
  }
  const result = inorder(root);
  return result.length === n && result[0] === n && result[n - 1] === 1;
});
check("o'ng zanjir 200000", () => {
  const n = 200000;
  let root: TreeNode | null = null;
  for (let value = n; value >= 1; value--) {
    const next = leaf(value);
    next.right = root;
    root = next;
  }
  const result = inorder(root);
  return result.length === n && result[0] === 1 && result[n - 1] === n;
});
```

## Qachon qo'llamaslik kerak

- **Faqat bitta qiymat kerak bo'lsa.** BST'da kalitni topish uchun hamma tugunni aylanish ortiqcha: qidiruv bitta yo'l bo'ylab O(h) ishlaydi (43-dars). Aylanish faqat hamma tugun kerak bo'lganda.
- **Rekursiv DFS chuqur daraxtda.** Balandligi minglardan oshishi mumkin bo'lgan daraxtda (zanjirga o'xshash BST, noma'lum kirish) rekursiya xavfli: iterativ stack yoki sathma-sath o'tish.
- **BFS kengligi katta daraxtda.** Perfect va keng daraxtda navbat n/2 gacha o'sadi. Xotira tanqis bo'lsa va tartib muhim bo'lmasa DFS arzonroq.
- **DFS eng qisqa yo'l uchun.** Daraxtda ildizdan tugunga yo'l bitta, lekin "eng yaqin barg" yoki "eng kam sathdagi shartga mos tugun" kerak bo'lsa DFS hamma tarmoqni ko'rishi mumkin, BFS esa topgan zahoti to'xtaydi. Graflarda DFS eng qisqa yo'lni kafolatlamaydi (53-dars).
- **Morris yoki parent ko'rsatkichli aylanish.** Qo'shimcha xotira juda qimmat bo'lgandagina; kodning murakkabligi evaziga.

## Intervyuda

Daraxt masalalarining yarmi shu aylanishlardan biri. Tanib olish belgilari: "tartibda chiqaring" (inorder), "sathma-sath" yoki "eng yaqin" (BFS), "bolalar natijasiga qarab ota qiymati" (postorder), "nusxala yoki serializatsiya qil" (preorder). Tech Interview Handbook rekursiv yozishni yaxshi bilishni, so'ng iterativ yozishni mashq qilishni tavsiya qiladi, chunki intervyuer ko'pincha rekursiv yechimdan keyin iterativni so'raydi.

Masala nomlari: "Binary Tree Inorder Traversal", "Binary Tree Level Order Traversal", "Binary Tree Zigzag Level Order Traversal", "Binary Tree Right Side View", "Binary Tree Postorder Traversal" (iterativ), "Average of Levels in Binary Tree".

Ko'p xatolar: sikl shartida `stack.length > 0` ni unutib, faqat `current !== null` ni tekshirish (o'ng bola bo'lsa ham to'xtab qoladi); preorder'da bolalarni noto'g'ri tartibda push qilish; BFS da `queue.shift()` ni uzun navbatda ishlatish; sath hajmini `queue.length` ni sikl ichida qayta o'qib, shu sathga tegishli bo'lmagan tugunlarni qo'shib yuborish; bo'sh daraxtni (`root === null`) tekshirmaslik.

## Xulosa

- DFS uch tartibda yuradi: preorder (tugun, chap, o'ng), inorder (chap, tugun, o'ng), postorder (chap, o'ng, tugun). BFS (level-order) queue bilan sathma-sath yuradi.
- Tartibni masala tanlaydi: nusxalash va serializatsiya preorder, BST'dan tartiblangan chiqarish inorder, bolalardan yig'ish va bo'shatish postorder, eng yaqin/sath bo'yicha BFS.
- Har qanday aylanish Theta(n): har tugun bir marta qayta ishlanadi (n tugun va n + 1 null, jami 2n + 1 chaqiruv). Balandlik vaqtga ta'sir qilmaydi.
- Xotira: DFS O(h), BFS O(eng keng sath). Perfect daraxtda DFS yutadi, zanjirda BFS.
- Rekursiya chuqur daraxtda call stack'ni to'ldiradi. Iterativ yozuvda stack o'zimizniki: inorder uchun chapga tushib push, pop, chiqarish, o'ngga o'tish; postorder uchun (ildiz, o'ng, chap) preorder'ni teskari aylantirish.
- BFS navbatini `head` indeksi bilan yuritamiz, sath chegarasi uchun sikl boshida navbat uzunligini eslab qolamiz.
