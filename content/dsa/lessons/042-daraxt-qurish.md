---
n: 42
slug: daraxt-qurish
title: "Daraxtni qurish va serializatsiya"
summary: "Binary tree'ni uning aylanishlaridan tiklash: nega bitta aylanish yetmaydi, preorder + inorder bilan yagona tiklash (indekslar oralig'i va Map bilan O(n)), preorder + postorder noaniqligi, null belgilari bilan serializatsiya (2n + 1 token) va level-order formati. Takroriy qiymatlar, rekursiya chuqurligi va slice'ning yashirin narxi."
duration: 55
sources:
  - id: clrs
    note: "Binary Search Trees bobi: inorder tree walk va tugunlarni chap, ildiz, o'ng tartibida chiqarish; aylanish tartiblari daraxt tuzilishini qanday aks ettirishi"
  - id: tih
    note: "Tree cheatsheet: inorder aylanish daraxtni yagona serializatsiya qilish uchun yetarli emas, preorder yoki postorder ham kerak"
  - id: cph
    note: "14-bob (Tree algorithms): ildizli daraxtni DFS bilan aylanish va daraxt atamalari"
quiz:
  - q: "Preorder = [1, 2, 3], inorder = [3, 2, 1] (qiymatlar takrorlanmaydi). Daraxt qanday?"
    options:
      - "1 ildiz, o'ng bolasi 2, uning o'ng bolasi 3"
      - "1 ildiz, ikki bolasi 2 va 3"
      - "1 ildiz, chap bolasi 2, uning chap bolasi 3"
      - "Bir nechta daraxt mos keladi, yagona emas"
    answer: 2
    explain: "Preorder boshidagi 1 ildiz. Inorder'da 1 oxirida, demak butun [3, 2] chap qism daraxt, o'ng bo'sh. Chap qism daraxtning preorder'i [2, 3], ildiz 2; inorder [3, 2] da 2 oxirida, demak 3 chap bola. Natija: 1 -> chap 2 -> chap 3. Yagonaligi qiymatlar takrorlanmagani uchun."
  - q: "buildTree(preorder, inorder) da ildizning inorder'dagi o'rnini har safar inorder.indexOf(root) bilan qidirsak va daraxt chap tomonga cho'zilgan zanjir bo'lsa, murakkablik qancha?"
    options:
      - "O(n log n): indexOf har safar qidiruv oralig'ini ikkiga bo'ladi"
      - "O(n): indexOf o'rnatilgan metod bo'lib, ildizni O(1) da topadi"
      - "O(n^2): har chaqiruvda qism ro'yxat bo'ylab chiziqli qidiriladi"
      - "O(2^n): har chaqiruv ikkita yangi qidiruvli chaqiruvga bo'linadi"
    answer: 2
    explain: "Zanjirda ildiz doim inorder qismining oxirida turadi, shuning uchun indexOf butun qismni ko'radi: n, n-1, ..., 1 taqqoslash, jami n(n+1)/2. Qiymat -> indeks Map'ini oldindan qurish (O(n)) bu qidiruvni O(1) ga tushiradi va jami O(n) bo'ladi. Darsdagi o'lchovda n = 4000 uchun 8 002 000 taqqoslashga qarshi 4000."
  - q: "Preorder + postorder daraxtni nega bir qiymatli tiklay olmaydi?"
    options:
      - "Postorder'da ildiz oxirida turgani uchun uni preorder ildiziga moslab bo'lmaydi"
      - "Yagona bolaning chap yoki o'ng ekanini bu ikki ketma-ketlikdan aniqlab bo'lmaydi"
      - "Preorder va postorder bir-birining teskarisi, demak ular bir xil ma'lumot beradi"
      - "Ulardan qism daraxtlar o'lchamini faqat perfect daraxtda aniqlash mumkin bo'ladi"
    answer: 1
    explain: "Ildiz 1 va yagona bolasi 2 bo'lsa, ikkala holat uchun preorder [1, 2] va postorder [2, 1]. Chap/o'ng ma'lumoti faqat inorder'da bo'ladi (ildizdan oldin yoki keyin). Agar har tugunda 0 yoki 2 ta bola bo'lsa (full tree), noaniqlik yo'qoladi va preorder + postorder yetarli."
  - q: "n ta tugunli binary tree'ni preorder bilan '#' (null) belgilarini qo'shib serializatsiya qilsak, jami nechta token chiqadi?"
    options:
      - "2n + 1: n ta tugun va yana n + 1 ta null belgi"
      - "n + 1: n ta tugun va bitta yakuniy null"
      - "3n: har tugun va uning ikkita null bolasi"
      - "2n - 1: n ta tugun va n - 1 ta null"
    answer: 0
    explain: "Har tugunda 2 ta havola bor, jami 2n; ulardan n - 1 tasi tugunlarga boradi (qirralar soni), qolgan n + 1 tasi null. Tokenlar: n tugun + n + 1 null = 2n + 1. Bo'sh daraxt uchun bitta '#' (n = 0: 2 * 0 + 1 = 1)."
  - q: "Preorder = [1, 1], inorder = [1, 1]. Nega bu juftlikdan daraxtni tiklab bo'lmaydi?"
    options:
      - "Inorder va preorder bir xil chiqadigan binary daraxt umuman bo'lishi mumkin emas"
      - "Preorder'ning birinchi elementi takrorlangani uchun daraxt ildizini topib bo'lmaydi"
      - "Ikki elementli ketma-ketliklar daraxt shaklini aniqlash uchun har doim kamlik qiladi"
      - "Ildizning inorder'dagi o'rni ikki xil bo'lib, ikki xil daraxt shu juftlikka mos keladi"
    answer: 3
    explain: "Ildiz inorder'ning 0-o'rnida bo'lsa o'ng bolasi bor, 1-o'rnida bo'lsa chap bolasi bor: ikkala daraxtning preorder'i [1, 1], inorder'i [1, 1]. Qiymat -> indeks Map'i bu holatda ma'nosiz. Qiymatlar noyob bo'lishi shart yoki aylanishga tugun identifikatori yoziladi."
  - q: "Postorder + inorder dan tiklashda postorder'ni oxiridan o'qiymiz. Qaysi qism daraxt avval quriladi va nega?"
    options:
      - "Chap: inorder'da u ildizdan oldin turgani uchun avval quriladi"
      - "O'ng: oxiridan o'qiganda ildizdan keyin o'ng qism ildizi keladi"
      - "Ikkalasi bir vaqtda: inorder ikkala qismning chegarasini beradi"
      - "Tartib muhim emas: ko'rsatkich qaysi qismga kirsa ham mos keladi"
    answer: 1
    explain: "Postorder: chap, o'ng, ildiz. Oxiridan o'qisak: ildiz, o'ng qism daraxt (teskari), chap qism daraxt. Shuning uchun ko'rsatkich oldin o'ng qism daraxt tugunlarini 'iste'mol qiladi', keyin chapnikini. Chap avval qurilsa, ko'rsatkich noto'g'ri tugunga to'xtaydi."
task:
  title: "Preorder va inorder'dan daraxtni qurish"
  prompt: |
    Binary tree'ning preorder va inorder aylanishlari berilgan, qiymatlar takrorlanmaydi. `buildTree(preorder, inorder)` funksiyasini yozing: daraxtni tiklab, ildizni (`{ val, left, right }`, bola yo'q bo'lsa `null`) qaytarsin. Bo'sh massivlarda `null`.

    Cheklovlar: 0 <= n <= 5000 (zanjir bo'lishi mumkin: rekursiya chuqurligi 5000 gacha), qiymatlar butun va noyob, massivlar bir xil uzunlikda va bitta daraxtdan olingan. Vaqt O(n) bo'lsin: har bir chaqiruvda qism massivni nusxalamang (`slice`) va inorder'da chiziqli qidirmang.

    Misollar:
    - `buildTree([1, 2, 3], [3, 2, 1])` -> ildiz 1, chap 2, uning chap bolasi 3
    - `buildTree([2, 1, 3], [1, 2, 3])` -> ildiz 2, bolalari 1 va 3
    - `buildTree([], [])` -> `null`
  lang: ts
  starter: |
    type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

    function buildTree(preorder: number[], inorder: number[]): TreeNode | null {
      // Hozir inorder'ni hisobga olmaydi: faqat o'ng zanjir yasaydi
      let root: TreeNode | null = null;
      for (let i = preorder.length - 1; i >= 0; i--) {
        root = { val: preorder[i], left: null, right: root };
      }
      return root;
    }

    console.log(JSON.stringify(buildTree([2, 1, 3], [1, 2, 3])));
  solution: |
    type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

    function buildTree(preorder: number[], inorder: number[]): TreeNode | null {
      const position = new Map<number, number>();
      inorder.forEach((value, index) => position.set(value, index));
      function build(preStart: number, inLo: number, inHi: number): TreeNode | null {
        if (inLo > inHi) return null;
        const value = preorder[preStart];
        const middle = position.get(value) as number;
        const leftSize = middle - inLo;
        return {
          val: value,
          left: build(preStart + 1, inLo, middle - 1),
          right: build(preStart + 1 + leftSize, middle + 1, inHi),
        };
      }
      return build(0, 0, inorder.length - 1);
    }

    console.log(JSON.stringify(buildTree([2, 1, 3], [1, 2, 3])));
  solutionNotes: |
    - G'oya: preorder'ning birinchi elementi ildiz. Uning inorder'dagi o'rni chap qism daraxt o'lchamini beradi (`leftSize = middle - inLo`). Chap qism daraxt preorder'da ildizdan keyin darhol `leftSize` ta element, o'ng qism daraxt undan keyin.
    - Murakkablik: Map oldindan O(n); rekursiya n ta tugun va n + 1 ta bo'sh chaqiruv, har biri O(1): jami O(n) vaqt, O(n) Map va O(h) stack.
    - Nozik joylar: qismlar nusxalanmaydi, faqat indekslar uzatiladi (`slice` O(n h) qiladi); `inLo > inHi` bo'sh qism daraxt; qiymatlar noyobligi Map uchun shart.
    - Zanjirda rekursiya chuqurligi n ga teng, shuning uchun cheklov 5000.
  checklist:
    - "Bo'sh massivlarda null qaytadi"
    - "Bitta tugun, chap zanjir va o'ng zanjir to'g'ri tiklanadi"
    - "Tasodifiy daraxtlarda tiklangan daraxtning aylanishlari kirish bilan mos"
    - "Har chaqiruvda slice yoki indexOf ishlatilmaydi"
    - "5000 uzunlikdagi zanjirda tez ishlaydi"
---

## Muammo

Ikki tizim daraxt ko'rinishidagi ma'lumot almashadi: biri ierarxiyani diskka yozadi, ikkinchisi o'qiydi. Yoki mijoz daraxtni serverga yuboradi. Obyektlarni yuborib bo'lmaydi: faqat matn yoki sonlar massivi. Demak daraxtni ketma-ketlikka aylantirish (serializatsiya) va ketma-ketlikdan daraxtni tiklash (deserializatsiya) kerak. Ikkinchi holat: log'da faqat ikkita aylanish saqlangan (masalan, preorder va inorder), daraxtning o'zi yo'qolgan.

Birinchi savol: bitta aylanish yetadimi? 40-darsda daraxtni aylanish n ta qiymatdan iborat ketma-ketlik berishini ko'rdik. Agar ketma-ketlikdan daraxt bir qiymatli tiklansa, ma'lumotni saqlash oson. Tekshirib ko'ramiz: qiymatlari 1..n bo'lgan va inorder'i 1, 2, ..., n bo'lgan barcha binary tree shakllarini yasaymiz va ularning aylanishlari qancha farqli ekanini sanaymiz.

```ts run
type Shape = { val: number; left: Shape | null; right: Shape | null };

// lo..hi qiymatlari inorder tartibida kelgan barcha binary tree shakllari
function allTrees(lo: number, hi: number): (Shape | null)[] {
  if (lo > hi) return [null];
  const trees: (Shape | null)[] = [];
  for (let root = lo; root <= hi; root++) {
    for (const left of allTrees(lo, root - 1)) {
      for (const right of allTrees(root + 1, hi)) trees.push({ val: root, left, right });
    }
  }
  return trees;
}

function preorder(tree: Shape | null, out: number[] = []): number[] {
  if (tree === null) return out;
  out.push(tree.val);
  preorder(tree.left, out);
  preorder(tree.right, out);
  return out;
}

function inorder(tree: Shape | null, out: number[] = []): number[] {
  if (tree === null) return out;
  inorder(tree.left, out);
  out.push(tree.val);
  inorder(tree.right, out);
  return out;
}

function postorder(tree: Shape | null, out: number[] = []): number[] {
  if (tree === null) return out;
  postorder(tree.left, out);
  postorder(tree.right, out);
  out.push(tree.val);
  return out;
}

for (let n = 1; n <= 6; n++) {
  const trees = allTrees(1, n) as Shape[];
  const inorders = new Set(trees.map((tree) => inorder(tree).join(" ")));
  const preorders = new Set(trees.map((tree) => preorder(tree).join(" ")));
  console.log(`n=${n} daraxtlar=${trees.length} farqli inorder=${inorders.size} farqli preorder=${preorders.size}`);
}

// Preorder + postorder: ikki tugun, ikki xil daraxt
const leftChild: Shape = { val: 1, left: { val: 2, left: null, right: null }, right: null };
const rightChild: Shape = { val: 1, left: null, right: { val: 2, left: null, right: null } };
console.log("chap bola :", preorder(leftChild).join(" "), "|", postorder(leftChild).join(" "), "|", inorder(leftChild).join(" "));
console.log("o'ng bola :", preorder(rightChild).join(" "), "|", postorder(rightChild).join(" "), "|", inorder(rightChild).join(" "));
```

```text
n=1 daraxtlar=1 farqli inorder=1 farqli preorder=1
n=2 daraxtlar=2 farqli inorder=1 farqli preorder=2
n=3 daraxtlar=5 farqli inorder=1 farqli preorder=5
n=4 daraxtlar=14 farqli inorder=1 farqli preorder=14
n=5 daraxtlar=42 farqli inorder=1 farqli preorder=42
n=6 daraxtlar=132 farqli inorder=1 farqli preorder=132
chap bola : 1 2 | 2 1 | 2 1
o'ng bola : 1 2 | 2 1 | 1 2
```

Hamma shakllarning inorder'i bir xil ("1 2 ... n"), shuning uchun inorder bitta o'zi daraxtni aniqlamaydi: n = 6 da 132 ta daraxt bitta ketma-ketlikka tushadi (bu sonlar Catalan sonlari). Preorder esa shu daraxtlarni to'liq ajratadi: farqli preorder soni daraxtlar soniga teng. Oxirgi ikki qator: preorder + postorder ikkala ikki tugunli daraxtni ajrata olmaydi (ikkalasida `1 2 | 2 1`), faqat inorder ajratadi.

Xulosa: kerak bo'ladigan ma'lumot ikki aylanish (inorder va yana bittasi) yoki bitta aylanish va bo'sh havolalar haqida qo'shimcha belgi. Ikkalasini ko'ramiz.

## Asosiy g'oya

### Preorder + inorder

Kuzatish: preorder'ning birinchi elementi har doim ildiz. Inorder'da ildiz ikki qismni ajratadi: undan chapdagilar chap qism daraxt tugunlari, o'ngdagilar o'ng qism daraxt tugunlari. Chap qism daraxtning o'lchami `leftSize` ma'lum bo'lgach, preorder'ning qolgan qismi ham bo'linadi: ildizdan keyin darhol `leftSize` ta element chap qism daraxtniki, ular ortidan o'ng qism daraxtniki. Ikkala qism daraxt xuddi shu masalaning kichikroq nusxasi.

Misol: 40-darsdagi daraxt. preorder = [1, 2, 4, 5, 7, 3, 6], inorder = [4, 2, 7, 5, 1, 3, 6].

```mermaid
graph TD
  A["1"] --> B["2"]
  A --> C["3"]
  B --> D["4"]
  B --> E["5"]
  C --> F["6"]
  E --> G["7"]
```

`build(preStart, inLo, inHi)`: preorder'da ildiz o'rni `preStart`, inorder'dagi qism `inLo..inHi`.

| chaqiruv | ildiz | inorder'da o'rni | chap o'lchami | chap chaqiruv | o'ng chaqiruv |
|---|---|---|---|---|---|
| build(0, 0, 6) | 1 | 4 | 4 | build(1, 0, 3) | build(5, 5, 6) |
| build(1, 0, 3) | 2 | 1 | 1 | build(2, 0, 0) | build(3, 2, 3) |
| build(2, 0, 0) | 4 | 0 | 0 | bo'sh | bo'sh |
| build(3, 2, 3) | 5 | 3 | 1 | build(4, 2, 2) | bo'sh |
| build(4, 2, 2) | 7 | 2 | 0 | bo'sh | bo'sh |
| build(5, 5, 6) | 3 | 5 | 0 | bo'sh | build(6, 6, 6) |
| build(6, 6, 6) | 6 | 6 | 0 | bo'sh | bo'sh |

Tekshiruv: 1 ning chap qism daraxti inorder'da 0..3 (4, 2, 7, 5), preorder'da 1..4 (2, 4, 5, 7): to'rt element, to'g'ri. O'ng chaqiruvning preorder indeksi `preStart + 1 + leftSize` formulasi bilan topiladi: `0 + 1 + 4 = 5`.

### Naive usul va uning narxi

Ildizning inorder'dagi o'rnini `inorder.indexOf(root)` bilan topsak va qismlarni `slice` bilan kesib uzatsak, kod qisqa chiqadi. Lekin har chaqiruv qism uzunligiga mutanosib ish qiladi: qidiruv va nusxalash. Daraxt perfect bo'lsa, daraja bo'yicha jami O(n log n); zanjirda n + (n-1) + ... + 1 = Theta(n^2) (3-darsdagi `slice` tuzog'i).

### Map va indekslar

Hal qilish ikki qadamda:

1. Qiymat -> inorder indeksi `Map` ni bir marta quramiz: O(n). Bu qiymatlar noyob bo'lishini talab qiladi.
2. Massivlarni kesmaymiz: faqat uchta son uzatamiz (`preStart`, `inLo`, `inHi`).

Endi har chaqiruv O(1): jami n ta tugun chaqiruvi va n + 1 ta bo'sh chaqiruv (40-dars): Theta(n) vaqt.

### Null belgilari bilan preorder

Ikkinchi yo'l: bitta aylanish, lekin bo'sh havolalarni ham yozamiz. Preorder'da null uchun `#` belgisi: `1 2 4 # # 5 7 # # # 3 # 6 # #`. Bu ketma-ketlik daraxtni yagona aniqlaydi, chunki o'qiganda nima kutilayotgani doim ma'lum: token ko'ramiz; `#` bo'lsa shu havola bo'sh; aks holda yangi tugun, keyin uning chap qism daraxti (rekursiv), keyin o'ng qism daraxti. Qaysi qism daraxt qayerda tugashini belgilar o'zi ko'rsatadi, inorder kerak emas.

Tokenlar soni: n tugun va n + 1 null (40-darsdagi hisob), jami 2n + 1.

### Level-order format

Ko'pgina tizimlarda daraxt sathma-sath yoziladi: `[1, 2, 3, 4, 5, null, 6, null, null, 7]`. Qoida: faqat haqiqiy (null bo'lmagan) tugunlarning bolalari yoziladi, bo'sh tugunlar ostidagi bo'sh joylar tushirib qoldiriladi. Tiklash queue bilan: navbatga ildizni qo'yamiz; navbatdan tugun olib, ketma-ketlikdan ikki token o'qiymiz (chap, o'ng), null bo'lmasa tugun yaratib navbatga qo'shamiz. Qulayligi: odam o'qiy oladi va sath tuzilishi ko'rinadi.

## Chuqurroq: to'g'rilik va noaniqlik

### Nega yagona (induksiya)

n ta tugunli daraxt uchun: preorder'ning birinchi qiymati ildiz bo'lishi shart. Qiymatlar noyob bo'lgani uchun inorder'dagi o'rni bir qiymatli. Shuning uchun chap va o'ng qism daraxtlarning tugunlar to'plami va o'lchamlari kirishdan bir qiymatli aniqlanadi, kichik daraxtlar uchun esa induksiya farazi bo'yicha tiklash bir qiymatli. Demak butun daraxt yagona. Bitta daraxtdan olingan aylanishlarda chap qism daraxtning o'lchami ikkala massivda ham bir xil. Mos kelmaydigan kirishda (masalan, tugunlar to'plamlari farq qilsa) Map `undefined` qaytaradi: kod ishonchsiz kirishda tekshiruv qo'shishi kerak.

### Takroriy qiymatlar

Qiymat -> indeks Map'i qiymatlar noyobligini talab qiladi. Takrorlansa (preorder [1, 1], inorder [1, 1]) chap bola va o'ng bola ikkalasi ham mos keladi. Yechim: aylanishga qiymat emas, tugun identifikatori yozish yoki null belgilari bilan serializatsiya qilish.

### Preorder + postorder

Faqat bitta bolali tugun noaniqlik beradi (yuqoridagi `1 2 | 2 1`). Agar har tugunda 0 yoki 2 ta bola bo'lsa (full tree), tiklash mumkin: preorder'dagi ikkinchi element chap bolaning ildizi; uni postorder'da topib, chap qism daraxt o'lchamini olamiz. Intervyuda bu holat kamroq uchraydi. Tech Interview Handbook ham inorder yolg'iz serializatsiya uchun yetarli emasligini, preorder yoki postorder ham kerakligini aytadi.

### Postorder + inorder

Postorder'da ildiz oxirida. Uni oxiridan o'qiymiz: avval ildiz, keyin o'ng qism daraxt ildizi, keyin chapniki. Shu sababli rekursiyada **o'ng qism daraxt avval quriladi**: ko'rsatkich postorder bo'ylab teskari yuradi, o'ng qism daraxt tugunlarini iste'mol qiladi, so'ng chapnikini. Chap avval qurilsa ko'rsatkich noto'g'ri tugunga to'xtaydi.

### BST uchun preorder yetarli

Binary search tree'da inorder doim tartiblangan, shuning uchun uni alohida saqlash kerak emas: preorder'ning o'zi daraxtni aniqlaydi (qiymatlarni shu tartibda BST ga qo'shamiz, 43-dars yoki chegaralar bilan O(n) da). Bu BST serializatsiyasini ikki baravar qisqartiradi.

### Serializatsiya formati

Raqamlarni vergul bilan ajratib yozish yetarli (manfiy ham bo'ladi). Satr qiymatlarida vergul yoki `#` bo'lishi mumkin: bunday holda JSON ishlating yoki qiymatlarni qochirish (escape) qoidasini kiriting. Chuqur zanjirda rekursiv serializatsiya ham stack'ni to'ldiradi: iterativ yozuv kerak (40-dars). Deserializatsiyada `split(",")` bilan token massivi olib, indeks bilan yuramiz; `shift()` ni ishlatmang (40-dars).

## Misol: qurish va serializatsiya

Dastur preorder + inorder'dan daraxt quradi, `#` bilan serializatsiya qilib qayta tiklaydi, level-order massivdan ham quradi va naive va Map usullarining taqqoslashlar sonini zanjirda solishtiradi.

```ts run
type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function buildTree(preorder: number[], inorder: number[]): TreeNode | null {
  const position = new Map<number, number>();
  inorder.forEach((value, index) => position.set(value, index));
  function build(preStart: number, inLo: number, inHi: number): TreeNode | null {
    if (inLo > inHi) return null;
    const value = preorder[preStart];
    const middle = position.get(value) as number;
    const leftSize = middle - inLo;
    return {
      val: value,
      left: build(preStart + 1, inLo, middle - 1),
      right: build(preStart + 1 + leftSize, middle + 1, inHi),
    };
  }
  return build(0, 0, inorder.length - 1);
}

function serialize(root: TreeNode | null): string {
  const tokens: string[] = [];
  function walk(node: TreeNode | null): void {
    if (node === null) {
      tokens.push("#");
      return;
    }
    tokens.push(String(node.val));
    walk(node.left);
    walk(node.right);
  }
  walk(root);
  return tokens.join(",");
}

function deserialize(data: string): TreeNode | null {
  const tokens = data.split(",");
  let next = 0;
  function read(): TreeNode | null {
    const token = tokens[next++];
    if (token === "#") return null;
    const left = read();
    const right = read();
    return { val: Number(token), left, right };
  }
  return read();
}

// Level-order: [1, 2, 3, 4, 5, null, 6, null, null, 7]
function fromLevelOrder(values: (number | null)[]): TreeNode | null {
  if (values.length === 0 || values[0] === null) return null;
  const root: TreeNode = { val: values[0], left: null, right: null };
  const queue: TreeNode[] = [root];
  let head = 0;
  let index = 1;
  while (head < queue.length && index < values.length) {
    const current = queue[head++];
    const leftValue = values[index++];
    if (leftValue !== null && leftValue !== undefined) {
      current.left = { val: leftValue, left: null, right: null };
      queue.push(current.left);
    }
    if (index >= values.length) break;
    const rightValue = values[index++];
    if (rightValue !== null && rightValue !== undefined) {
      current.right = { val: rightValue, left: null, right: null };
      queue.push(current.right);
    }
  }
  return root;
}

const tree = buildTree([1, 2, 4, 5, 7, 3, 6], [4, 2, 7, 5, 1, 3, 6]);
const text = serialize(tree);
console.log("serializatsiya:", text);
console.log("tokenlar soni:", text.split(",").length, "(2n + 1, n = 7)");
console.log("qayta tiklash mosligi:", serialize(deserialize(text)) === text);
console.log("level-order dan:", serialize(fromLevelOrder([1, 2, 3, 4, 5, null, 6, null, null, 7])));
console.log("bo'sh daraxt:", serialize(null), serialize(deserialize("#")));

// Naive (indexOf) va Map: zanjirda inorder qidiruvidagi taqqoslashlar soni
function countComparisons(n: number): { naive: number; map: number } {
  const preorder: number[] = [];
  const inorder: number[] = [];
  for (let value = n; value >= 1; value--) preorder.push(value);
  for (let value = 1; value <= n; value++) inorder.push(value);
  let naive = 0;
  function build(preStart: number, inLo: number, inHi: number): void {
    if (inLo > inHi) return;
    const value = preorder[preStart];
    let middle = inLo;
    while (inorder[middle] !== value) {
      middle++;
      naive++;
    }
    naive++;
    build(preStart + 1, inLo, middle - 1);
    build(preStart + 1 + (middle - inLo), middle + 1, inHi);
  }
  build(0, 0, n - 1);
  return { naive, map: n };
}
for (const n of [1000, 2000, 4000]) console.log(`n=${n}`, JSON.stringify(countComparisons(n)));
```

```text
serializatsiya: 1,2,4,#,#,5,7,#,#,#,3,#,6,#,#
tokenlar soni: 15 (2n + 1, n = 7)
qayta tiklash mosligi: true
level-order dan: 1,2,4,#,#,5,7,#,#,#,3,#,6,#,#
bo'sh daraxt: # #
n=1000 {"naive":500500,"map":1000}
n=2000 {"naive":2001000,"map":2000}
n=4000 {"naive":8002000,"map":4000}
```

Yuqoridagi natijalar nimani ko'rsatadi: serializatsiya matni 15 ta token (2 * 7 + 1) bo'lib, `deserialize` uni aynan o'sha matnga qaytaradi, ya'ni yo'qotishsiz. Level-order massivi `[1, 2, 3, 4, 5, null, 6, null, null, 7]` ham aynan shu daraxtni beradi: 1 ning bolalari 2 va 3; 2 ning bolalari 4 va 5; 3 ning chap bolasi yo'q, o'ng bolasi 6; 4 ning bolalari yo'q (ikkita null); 5 ning chap bolasi 7. Naive hisoblash zanjirda n(n+1)/2 taqqoslash qiladi (n = 4000 da 8 002 000), Map esa n ta qidiruv, har biri O(1).

### Mashq: preorder va inorder'dan daraxtni qurish

`buildTree(preorder, inorder)` ni yozing. Starter faqat preorder'dan o'ng tomonga cho'zilgan zanjir qiladi (inorder'ni e'tiborsiz qoldiradi): u faqat o'ng zanjirda to'g'ri.

```ts run
type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function buildTree(preorder: number[], inorder: number[]): TreeNode | null {
  // Hozir inorder'ni hisobga olmaydi: faqat o'ng zanjir yasaydi
  let root: TreeNode | null = null;
  for (let i = preorder.length - 1; i >= 0; i--) {
    root = { val: preorder[i], left: null, right: root };
  }
  return root;
}

console.log(JSON.stringify(buildTree([2, 1, 3], [1, 2, 3])));
```

```ts test
function leaf(val: number): TreeNode {
  return { val, left: null, right: null };
}
function pre(node: TreeNode | null, out: number[] = []): number[] {
  if (node === null) return out;
  out.push(node.val);
  pre(node.left, out);
  pre(node.right, out);
  return out;
}
function ino(node: TreeNode | null, out: number[] = []): number[] {
  if (node === null) return out;
  ino(node.left, out);
  out.push(node.val);
  ino(node.right, out);
  return out;
}
function show(node: TreeNode | null): string {
  if (node === null) return "#";
  return `${node.val}(${show(node.left)},${show(node.right)})`;
}
let seed = 2024;
function random(): number {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
}
let counter = 0;
function randomTree(n: number): TreeNode | null {
  if (n === 0) return null;
  const leftSize = Math.floor(random() * n);
  const left = randomTree(leftSize);
  const node = leaf(++counter * 3 - 100);
  node.left = left;
  node.right = randomTree(n - 1 - leftSize);
  return node;
}
check("bo'sh massivlar: null", () => buildTree([], []) === null);
check("bitta tugun", () => show(buildTree([5], [5])) === "5(#,#)");
check("[1, 2, 3] / [3, 2, 1]: chap zanjir", () => show(buildTree([1, 2, 3], [3, 2, 1])) === "1(2(3(#,#),#),#)");
check("[2, 1, 3] / [1, 2, 3]: ildiz 2", () => show(buildTree([2, 1, 3], [1, 2, 3])) === "2(1(#,#),3(#,#))");
check("40-darsdagi daraxt", () => {
  const tree = buildTree([1, 2, 4, 5, 7, 3, 6], [4, 2, 7, 5, 1, 3, 6]);
  return show(tree) === "1(2(4(#,#),5(7(#,#),#)),3(#,6(#,#)))";
});
check("manfiy qiymatlar", () => show(buildTree([-1, -5, 4], [-5, -1, 4])) === "-1(-5(#,#),4(#,#))");
check("tasodifiy daraxtlar: aylanishlar mos (n = 1500)", () => {
  for (let trial = 0; trial < 5; trial++) {
    counter = 0;
    const original = randomTree(1500);
    const rebuilt = buildTree(pre(original), ino(original));
    if (show(rebuilt) !== show(original)) return false;
  }
  return true;
});
check("o'ng zanjir 5000", () => {
  const n = 5000;
  const values = Array.from({ length: n }, (_, i) => i + 1);
  const rebuilt = buildTree(values, values);
  return pre(rebuilt).length === n && ino(rebuilt)[n - 1] === n;
});
check("chap zanjir 5000", () => {
  const n = 5000;
  const down = Array.from({ length: n }, (_, i) => n - i);
  const up = Array.from({ length: n }, (_, i) => i + 1);
  const rebuilt = buildTree(down, up);
  return pre(rebuilt)[0] === n && ino(rebuilt)[0] === 1 && ino(rebuilt).length === n;
});
```

## Qachon qo'llamaslik kerak

- **Takroriy qiymatlar bo'lsa.** Aylanishlardan tiklash qiymat noyob bo'lgandagina bir qiymatli. Aks holda null belgilari yoki tugun identifikatorli serializatsiya.
- **Faqat bitta aylanish bo'lsa.** Faqat inorder yoki faqat preorder (null belgilarisiz) bilan daraxtni tiklab bo'lmaydi: bu darsning muammosi.
- **Katta, chuqur daraxtda rekursiya.** `build` va `deserialize` rekursiv: balandligi minglardan oshishi mumkin bo'lgan kirishda iterativ yozuv yoki chuqurlikni cheklash kerak.
- **Odam o'qiydigan yoki tiplangan format kerak bo'lsa.** `JSON.stringify` daraxt obyektini to'g'ridan-to'g'ri yozib beradi (ichma-ich obyektlar). Maxsus kompakt format faqat hajm yoki tezlik muhim bo'lganda kerak.
- **Faqat tuzilmani saqlash kerak bo'lsa va daraxt o'zgarmasa.** `parent` massivi (39-dars) ham yetarli: u ham serializatsiya.

## Intervyuda

Tanib olish belgilari: "ikki aylanishdan daraxt tikla", "daraxtni satrga aylantir va qayta tikla", "daraxtlarni solishtir/takrorlanuvchi qism daraxtlarni top" (serializatsiya shu yerda kalit sifatida ishlatiladi). Aniqlashtiring: qiymatlar noyobmi, daraxt BST'mi, qaysi format kutiladi, chuqurlik cheklanganmi.

Masala nomlari: "Construct Binary Tree from Preorder and Inorder Traversal", "Construct Binary Tree from Inorder and Postorder Traversal", "Serialize and Deserialize Binary Tree", "Serialize and Deserialize BST", "Construct Binary Tree from Preorder and Postorder Traversal", "Find Duplicate Subtrees" (har qism daraxtni serializatsiya qilib Map'da sanash).

Ko'p xatolar: `slice` bilan massivni kesib O(n^2) qilish; `indexOf` ni har chaqiruvda ishlatish; o'ng chaqiruvning preorder indeksini noto'g'ri hisoblash (`preStart + 1 + leftSize`); postorder'dan tiklashda chap qism daraxtni avval qurish; serializatsiyada `#` bo'lmagan bo'sh qism daraxtlarni o'tkazib yuborish; deserializatsiyada tokenlarni `shift()` bilan olish.

## Xulosa

- Bitta aylanish daraxtni aniqlamaydi: bir xil inorder'ga n = 6 da 132 ta daraxt mos keladi. Inorder + preorder (yoki postorder) noyob qiymatlarda daraxtni bir qiymatli beradi.
- Preorder + inorder: preorder boshi ildiz, uning inorder'dagi o'rni chap qism daraxt o'lchamini beradi; o'ng qism daraxtning preorder boshi `preStart + 1 + leftSize`. Postorder bilan oxiridan o'qiladi va o'ng qism daraxt avval quriladi.
- Map (qiymat -> indeks) va indekslar bilan vaqt O(n); `indexOf` va `slice` zanjirda O(n^2) beradi.
- Preorder + postorder faqat full tree (0 yoki 2 bola) uchun bir qiymatli; bitta bolali tugunda chap yoki o'ngligi noaniq.
- Null belgilari bilan serializatsiya bitta aylanish bilan yetadi: 2n + 1 token (n tugun, n + 1 null). Level-order format odam o'qishi uchun qulay.
- Takroriy qiymatlar yoki juda chuqur daraxtlarda formatni va rekursiyani ehtiyotkor tanlang; BST uchun preorder yetarli.
