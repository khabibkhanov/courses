---
n: 41
slug: daraxt-naqshlari
title: "Daraxt masalalari naqshlari: balandlik, diametr, path sum"
summary: "Daraxt masalalarining ikki asosiy naqshi: pastdan yuqoriga (qism daraxt natijasini qaytarib, bitta o'tishda global javobni yangilash) va yuqoridan pastga (parametr uzatish). Balandlik, diametr (O(n^2) dan O(n) ga), root-to-leaf path sum, ixtiyoriy tugundan tugungacha maksimal yo'l yig'indisi va prefix sum bilan yo'llarni sanash."
duration: 55
sources:
  - id: cph
    note: "14-bob (Tree algorithms): daraxtni aylanish, diametrni hisoblash (har bir tugun uchun eng uzun pastga yo'l bo'yicha bitta o'tishda) va qism daraxt hisoblari"
  - id: tih
    note: "Tree cheatsheet: balandlik, tugunlar soni va shunga o'xshash tez-tez ishlatiladigan daraxt marshrutlari; chekka holatlar (bo'sh daraxt, zanjir)"
  - id: erickson
    note: "Rekursiya bobi: masalani qism daraxtlar uchun xuddi shu masalaga keltirish va rekursiv funksiya to'g'riligini induksiya bilan asoslash"
quiz:
  - q: "Naive diametr: har bir tugun uchun height(left) va height(right) ni alohida rekursiya bilan hisoblaymiz. n tugunli zanjirga o'xshash daraxtda jami necha tugun tashrifi bo'ladi?"
    options:
      - "O(n): har bir tugun butun hisob davomida bir marta ko'riladi"
      - "O(n log n): har tugundan faqat log n balandlikkacha tushiladi"
      - "O(n^2): har tugunning butun qism daraxti qaytadan ko'riladi"
      - "O(2^n): har tugunda ikkita rekursiya ishni ikkilantiradi"
    answer: 2
    explain: "height(v) v ning qism daraxtini to'liq aylanadi. Zanjirda qism daraxt o'lchamlari n-1, n-2, ..., 0, yig'indi n(n-1)/2. Darsdagi o'lchovda n = 2000 uchun 1 999 000 tashrif, bitta o'tishlik yechimda esa 2000. Perfect daraxtda yig'indi n log n atrofida, shuning uchun yomonlik daraxt shakliga bog'liq."
  - q: "Quyidagi usul diametrni (eng uzun yo'l, qirralarda) topishga urinadi: faqat ildiz uchun height(left) + height(right) + 2. Qaysi daraxtda xato beradi?"
    options:
      - "Perfect daraxtda, chunki unda eng uzun yo'llar juda ko'p"
      - "Bitta tugunli daraxtda, chunki formula u yerda 2 beradi"
      - "Ildizning bitta bolasi bor har qanday daraxtda xato beradi"
      - "Eng uzun yo'li ildizdan o'tmaydigan daraxtda xato beradi"
    answer: 3
    explain: "Eng uzun yo'l ildiz orqali o'tishi shart emas: u har qanday tugunda 'burilishi' mumkin. Shuning uchun har bir tugunni 'eng baland tugun' (yo'lning eng yuqori nuqtasi) deb ko'rib, height(left) + height(right) + 2 ni hisoblab, maksimumni olamiz. Faqat ildiz uchun hisoblash chap yoki o'ng qism daraxt ichidagi uzun yo'lni o'tkazib yuboradi."
  - q: "Max path sum (ixtiyoriy tugundan tugungacha) yechimida boladan kelgan 'gain' nega max(0, gain) bilan olinadi?"
    options:
      - "Manfiy shoxni olmaslik mumkin: u yo'l yig'indisini faqat kamaytiradi"
      - "Rekursiya manfiy qaytarma qiymatlarni to'g'ri birlashtira olmaydi"
      - "Yo'l bargda tugashi shart, 0 esa barg ostidagi null qiymatini bildiradi"
      - "Masala shartiga ko'ra eng katta javob hech qachon manfiy bo'lmaydi"
    answer: 0
    explain: "Yo'lni istalgan tugunda to'xtatish mumkin, shuning uchun bola shoxi yig'indiga manfiy hissa qo'shsa, uni umuman olmaymiz (hissa 0). Bu yo'l faqat bitta tugundan iborat bo'lishi mumkinligini ham beradi: barcha qiymatlar manfiy bo'lsa, javob eng katta (nolga eng yaqin) qiymat bo'ladi, nol emas. Javobni 0 dan boshlab maksimallashtirsak, bu holat buziladi."
  - q: "hasPathSum(root, target) (ildizdan bargga yo'l yig'indisi target ga teng bormi) yozilgan: `if (node === null) return remaining === 0;`. Qaysi kirishda yolg'on 'true' beradi?"
    options:
      - "Ildizda bitta bola bor va ildiz qiymati target'ga teng bo'lganda"
      - "Daraxt perfect bo'lib, target bitta barg yo'lining yig'indisi bo'lganda"
      - "Daraxtdagi barcha qiymatlar manfiy va target ham manfiy son bo'lganda"
      - "Daraxt bo'sh bo'lib, so'ralgan target noldan farqli son bo'lganda"
    answer: 0
    explain: "Ildiz 5, faqat chap bolasi bor, target = 5 bo'lsin. Ildizdan keyin o'ng null ga tushganda remaining = 0 bo'ladi va funksiya true qaytaradi, holbuki 5 bargda tugamaydi: bu ildizdan bargga yo'l emas. To'g'ri shart: tugun barg (ikkala bola null) va remaining shu tugun qiymatiga teng. Bo'sh daraxt esa false bo'lishi kerak."
  - q: "Quyidagilardan qaysi biri 'yuqoridan pastga' (parametr uzatiladigan) naqshga mos?"
    options:
      - "Daraxt balandligini bolalar balandligidan hisoblash"
      - "Qism daraxtdagi tugunlar sonini yig'ib chiqish"
      - "Ildizdan tugungacha yo'l yig'indisini uzatish"
      - "Diametrni bolalarning balandliklari orqali topish"
    answer: 2
    explain: "Ildizdan joriy tugungacha ma'lumot (yo'l yig'indisi, chuqurlik, yuqoridagi chegaralar) otadan bolaga parametr sifatida uzatiladi. Balandlik, o'lcham, diametr bolalarning natijasiga bog'liq, ular qaytarma qiymat bilan pastdan yuqoriga yig'iladi (postorder)."
  - q: "Prefix sum bilan 'pastga yo'llar soni' yechimida tugundan chiqishda seen[prefix] ni 1 ga kamaytiramiz. Agar kamaytirmasak nima bo'ladi?"
    options:
      - "Hech narsa: prefikslar noyob bo'lgani uchun javob baribir to'g'ri chiqadi"
      - "Boshqa shoxdagi prefiks ajdodniki deb olinib, mavjud bo'lmagan yo'llar sanaladi"
      - "Dastur cheksiz rekursiyaga tushadi, chunki seen ichidagi sonlar kamaymaydi"
      - "Faqat bargda tugaydigan yo'llar ikki marta sanaladi, qolganlari to'g'ri chiqadi"
    answer: 1
    explain: "seen faqat joriy ildizdan-tugungacha yo'ldagi prefikslarni saqlashi kerak. Shoxdan chiqqach prefiksni o'chirmasak, qo'shni shoxdagi tugun boshqa shoxdagi prefiksni ajdod yo'li deb sanab, mavjud bo'lmagan yo'llarni qo'shadi. Bu backtracking: kirishda qo'shamiz, chiqishda olib tashlaymiz (34-dars)."
task:
  title: "Ixtiyoriy tugundan tugungacha maksimal yo'l yig'indisi"
  prompt: |
    Binary tree tugunlari `{ val, left, right }` ko'rinishida berilgan; qiymatlar manfiy bo'lishi mumkin. Yo'l - qirralar bo'ylab ketma-ket bog'langan tugunlar ketma-ketligi, har tugun ko'pi bilan bir marta ishtirok etadi, yo'l ildizdan ham, bargdan ham boshlanishi shart emas (kamida bitta tugun).

    `maxPathSum(root)` funksiyasini yozing: barcha mumkin bo'lgan yo'llar ichida tugun qiymatlari yig'indisi eng katta bo'lganini qaytarsin.

    Cheklovlar: 1 <= n <= 200000, daraxt balandligi 5000 dan oshmaydi (rekursiya yetadi). Vaqt O(n).

    Misollar:
    - bitta tugun `-3` -> `-3`
    - ildiz 2, chap -4 (bolalari 7 va -1), o'ng 6 (o'ng bolasi 3) -> `14` (yo'l 7, -4, 2, 6, 3)
    - ildiz 1, chap -2, o'ng -3 -> `1`
  lang: ts
  starter: |
    type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

    function maxPathSum(root: TreeNode | null): number {
      // Hozir faqat ildiz qiymatini qaytaradi
      return root === null ? 0 : root.val;
    }

    console.log(maxPathSum({ val: -3, left: null, right: null }));
  solution: |
    type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

    function maxPathSum(root: TreeNode | null): number {
      let best = -Infinity;
      function gain(node: TreeNode | null): number {
        if (node === null) return 0;
        const left = Math.max(0, gain(node.left));
        const right = Math.max(0, gain(node.right));
        best = Math.max(best, node.val + left + right);
        return node.val + Math.max(left, right);
      }
      gain(root);
      return root === null ? 0 : best;
    }

    console.log(maxPathSum({ val: -3, left: null, right: null }));
  solutionNotes: |
    - G'oya: har bir tugunni yo'lning eng yuqori nuqtasi deb olamiz. `gain(node)` - tugundan pastga qarab boshlanadigan eng yaxshi yo'l yig'indisi (ko'pi bilan bitta bola shoxi). Tugun orqali o'tadigan yo'l: `val + chapGain + o'ngGain`, maksimumi `best` da saqlanadi; otaga esa faqat `val + max(chapGain, o'ngGain)` qaytadi, chunki yo'l otaga o'tsa ikkala shoxni olib bo'lmaydi.
    - Manfiy gain `max(0, ...)` bilan kesiladi: shoxni olmaslik mumkin. `best` boshlang'ich qiymati -Infinity, shuning uchun hamma qiymat manfiy bo'lganda ham to'g'ri.
    - Murakkablik: vaqt O(n), xotira O(h) rekursiya uchun.
    - Nozik joy: javob 0 dan boshlanmasin (hamma manfiy daraxt); rekursiyada yo'l hech qachon bir tugunni ikki marta o'tmaydi.
  checklist:
    - "Bitta manfiy tugunda uning qiymatini qaytaradi (0 emas)"
    - "Hamma qiymat manfiy bo'lsa eng katta qiymat qaytadi"
    - "Eng yaxshi yo'l ildizdan o'tmasa ham topiladi"
    - "Kichik tasodifiy daraxtlarda brute force bilan mos"
    - "n = 200000 da O(n) vaqtda ishlaydi"
---

## Muammo

Daraxtda eng uzun yo'lni topish kerak: tashkilotda ikki xodim orasidagi eng uzun boshqaruv zanjiri, tarmoq topologiyasida eng uzoq ikki qurilma orasidagi qadamlar soni. Bu daraxt diametri deyiladi. Sodda g'oya: har bir tugunni "yo'l burilish nuqtasi" deb olib, uning chap va o'ng shoxlari balandligini qo'shamiz. Balandlikni esa alohida funksiya hisoblaydi. Kod ko'rinishi toza va to'g'ri, lekin yashirin narxi bor: har bir tugunda balandlik funksiyasi uning butun qism daraxtini qayta aylanadi.

Naive va bitta o'tishli yechimlarni zanjirga o'xshash daraxtda solishtiramiz. Tugun tashrifi sonini sanaymiz.

```ts run
type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function makeChain(n: number): TreeNode | null {
  let root: TreeNode | null = null;
  for (let value = 1; value <= n; value++) root = { val: value, left: root, right: null };
  return root;
}

// Naive: har bir tugun uchun balandlik alohida hisoblanadi
function diameterNaive(root: TreeNode | null): { answer: number; visits: number } {
  let visits = 0;
  function height(node: TreeNode | null): number {
    if (node === null) return -1;
    visits++;
    return 1 + Math.max(height(node.left), height(node.right));
  }
  let best = 0;
  function visit(node: TreeNode | null): void {
    if (node === null) return;
    best = Math.max(best, height(node.left) + height(node.right) + 2);
    visit(node.left);
    visit(node.right);
  }
  visit(root);
  return { answer: best, visits };
}

// Bitta o'tish: balandlikni qaytaramiz, diametrni yo'lda yangilaymiz
function diameterOnePass(root: TreeNode | null): { answer: number; visits: number } {
  let visits = 0;
  let best = 0;
  function height(node: TreeNode | null): number {
    if (node === null) return -1;
    visits++;
    const left = height(node.left);
    const right = height(node.right);
    best = Math.max(best, left + right + 2);
    return 1 + Math.max(left, right);
  }
  height(root);
  return { answer: best, visits };
}

for (const n of [500, 1000, 2000]) {
  const root = makeChain(n);
  console.log(`n=${n} naive=${JSON.stringify(diameterNaive(root))} onePass=${JSON.stringify(diameterOnePass(root))}`);
}
```

```text
n=500 naive={"answer":499,"visits":124750} onePass={"answer":499,"visits":500}
n=1000 naive={"answer":999,"visits":499500} onePass={"answer":999,"visits":1000}
n=2000 naive={"answer":1999,"visits":1999000} onePass={"answer":1999,"visits":2000}
```

Javoblar bir xil (zanjirda diametr n - 1), lekin naive usulda tashrif soni n(n-1)/2: n ikki baravar o'ssa to'rt baravar. Bitta o'tishda esa har tugun bir marta. Bu darsning asosiy g'oyasi: daraxt masalalarida "qism daraxt haqidagi ma'lumotni qaytarish va shu o'tishning o'zida global javobni yangilash" ko'p masalani chiziqli qiladi.

## Asosiy g'oya

### Ikki yo'nalish: yuqoridan pastga va pastdan yuqoriga

Rekursiv daraxt funksiyasi ikki xil ma'lumot oqimiga ega.

- **Yuqoridan pastga (top-down)**: ota bolaga parametr beradi. Masalan, "ildizdan shu tugungacha yo'l yig'indisi", "joriy chuqurlik", "ruxsat etilgan qiymatlar oralig'i" (44-dars). Bu preorder tipidagi oqim.
- **Pastdan yuqoriga (bottom-up)**: bolalar otaga natija qaytaradi. Masalan, balandlik, qism daraxt o'lchami, eng yaxshi pastga yo'l. Bu postorder tipidagi oqim (40-dars).

Masalani ko'rganda ikki savol: "joriy tugun uchun javobni nima bilan aniqlaymiz: yuqoridan kelgan kontekst bilanmi yoki bolalarning natijasi bilanmi?" Ko'p masalada ikkalasi kerak. Ikkinchi savol: "javob daraxtning bitta joyida (tugunda) hosil bo'ladimi, qaytarma qiymatda emasmi?" Agar shunday bo'lsa, qaytarma qiymat va global javob ikkita alohida narsa bo'ladi: bu quyida diametr va max path sum masalasining mohiyati.

### Balandlik

`height(null) = -1`, aks holda `1 + max(height(left), height(right))`. Bo'sh daraxtga -1 berish bargni 0 qiladi: `1 + max(-1, -1) = 0`. T(n) = Theta(n), har tugun bir marta.

### Diametr

Diametr - daraxtdagi ikki tugun orasidagi eng uzun yo'ldagi qirralar soni. Kuzatish: har qanday yo'lning bitta eng yuqori tugunni bor (ildizga eng yaqin nuqta), yo'l o'sha tugundan chap va o'ng shoxga tushadi (yoki faqat bittasiga). Agar eng yuqori tugun v bo'lsa, yo'lning eng uzuni `(height(v.left) + 1) + (height(v.right) + 1)` qirradan iborat. Bo'sh shox balandligi -1, shuning uchun u 0 qirra beradi. Demak diametr = barcha v lar bo'yicha `height(left) + height(right) + 2` maksimumi.

Misol daraxt:

```mermaid
graph TD
  A["1"] --> B["2"]
  A --> C["3"]
  B --> D["4"]
  B --> E["5"]
  D --> F["6"]
```

Postorder tartibda har tugunning balandligi va "shu tugundan burilgan yo'l" uzunligi:

| tugun | height(left) | height(right) | burilish yo'li (hl + hr + 2) | qaytadigan balandlik |
|---|---|---|---|---|
| 6 | -1 | -1 | 0 | 0 |
| 4 | 0 | -1 | 1 | 1 |
| 5 | -1 | -1 | 0 | 0 |
| 2 | 1 | 0 | 3 | 2 |
| 3 | -1 | -1 | 0 | 0 |
| 1 | 2 | 0 | 4 | 3 |

Maksimum 4: yo'l 6-4-2-1-3. Ildiz orqali o'tdi, lekin boshqa daraxtda eng yaxshi yo'l ichki tugundan o'tishi mumkin (2-savol).

Naive usul har tugun uchun `height` ni yangidan chaqiradi. Bitta o'tishli usul postorder tartibda bolalarning balandligini bir marta hisoblab, shu qiymatlar bilan ham burilish yo'lini hisoblaydi va ham balandlikni qaytaradi. Naive tashriflar soni: har v uchun uning bolalari qism daraxtlarining o'lchami (qism daraxt o'lchami minus 1), ya'ni barcha tugunlar chuqurliklari yig'indisi. Zanjirda n(n-1)/2: Theta(n^2); perfect daraxtda n log n tartibida.

### Root-to-leaf path sum

Masala: ildizdan bargga yo'l bormi, uning yig'indisi target ga tengmi. Bu yuqoridan pastga: har qadamda qolgan yig'indi `remaining = target - node.val` uzatiladi. Bargda (ikkala bola null) `remaining === 0` bo'lsa yo'l topildi. Ehtiyot bo'ling: shartni "null'da remaining 0" deb yozish xato, chunki bitta bolali ichki tugunda ham bir bola null bo'ladi va yo'l bargda tugamagan bo'ladi (4-savol). Bo'sh daraxtda javob false.

### Maksimal yo'l yig'indisi

Yo'l istalgan tugundan boshlanib istalgan tugunda tugaydi, qiymatlar manfiy bo'lishi mumkin. Diametr kabi: har tugunni yo'lning eng yuqori nuqtasi deb olamiz. Farqi: qirralar soni emas, qiymatlar yig'indisi. Bola shoxidan faqat yo'lga **qo'shiladigan** hissa kerak, u manfiy bo'lsa, shoxga umuman kirmaymiz: `gain = max(0, childGain)`.

Ikkita narsa ajratiladi:

- global javob: `node.val + leftGain + rightGain` (yo'l tugun orqali ikkala shoxga tushadi);
- qaytariladigan qiymat: `node.val + max(leftGain, rightGain)` (yo'l otaga davom etsa, faqat bitta shoxni olishi mumkin, aks holda yo'l tugunni ikki marta kesib o'tgan bo'lardi).

Bu ajratish diametrdagi "burilish yo'li" va "qaytadigan balandlik" ajratishi bilan bir xil.

Misol daraxt: ildiz 2; chap -4 (bolalari 7 va -1); o'ng 6 (o'ng bolasi 3).

| tugun | chap gain | o'ng gain | tugun orqali yo'l | qaytadigan gain |
|---|---|---|---|---|
| 7 | 0 | 0 | 7 | 7 |
| -1 | 0 | 0 | -1 | -1 |
| -4 | 7 | 0 (kesildi) | 3 | 3 |
| 3 | 0 | 0 | 3 | 3 |
| 6 | 0 | 3 | 9 | 9 |
| 2 | 3 | 9 | 14 | 11 |

Javob 14 (yo'l 7, -4, 2, 6, 3).

### Prefix sum bilan "pastga yo'llar soni"

Masala: otadan avlodga qarab boruvchi (barg bo'lishi shart emas, ildizdan boshlanishi shart emas) yo'llar ichida yig'indisi target bo'lganlari nechta? Naive: har tugunni boshlanish deb olib pastga yurish: O(n * h). 12-darsdagi prefix sum g'oyasi daraxtga o'tadi. Ildizdan joriy tugungacha prefix yig'indisi `P`. Ajdod a dan joriy tugungacha yo'l yig'indisi `P - P(a)`. Demak shunday ajdodlar kerakki `P(a) = P - target`. Joriy yo'ldagi prefikslarni `Map` da sanab turamiz: har tugunda `seen.get(P - target)` javobga qo'shiladi. Boshida `seen[0] = 1` (ildizdan boshlanadigan yo'llar uchun). Shoxdan chiqishda `seen[P]` ni kamaytiramiz: u faqat joriy yo'lga tegishli bo'lishi kerak.

## Chuqurroq: to'g'rilik va murakkablik

### Nega bitta o'tish yetadi

Induksiya bilan: faraz qilaylik funksiya bolalar uchun to'g'ri qaytarma qiymat (balandlik yoki gain) beradi. Joriy tugun uchun ikkita bola natijasidan: (1) qaytarma qiymat formula bilan hisoblanadi, (2) shu tugunni "eng yuqori nuqta" deb olgan eng yaxshi yo'l formula bilan hisoblanadi. Har qanday yo'l bitta aniq eng yuqori tugunga ega, shuning uchun hamma yo'llar aynan bir marta hisobga olinadi va maksimum to'g'ri. Murakkablik: har tugunda O(1) ish, jami Theta(n); rekursiya chuqurligi h tufayli xotira O(h).

### Bo'sh daraxt, bitta tugun, manfiy qiymatlar

- Balandlik: `null -> -1`, shu kelishuv bilan bargda `hl + hr + 2 = 0` va bitta tugunli daraxt diametri 0 chiqadi. Agar balandlikni tugunlar bilan sanasangiz (null -> 0), formula `hl + hr` bo'ladi. Formulani kelishuvga moslang.
- Max path sum: boshlang'ich `best = -Infinity`. `0` dan boshlansa, barcha qiymatlar manfiy daraxtda javob 0 chiqadi, bu bo'lmagan yo'l (kamida bitta tugun kerak).
- Path sum: manfiy qiymatlar bo'lsa, `remaining < 0` bo'lgani uchun shoxni kesib bo'lmaydi (yig'indi keyin yana ko'tarilishi mumkin).

### Global o'zgaruvchi yoki juft qaytarish

Global javobni yopilma (closure) ichidagi o'zgaruvchida saqlash qulay. Muqobil: har chaqiruv `[balandlik, diametr]` juftini qaytaradi. Bu sof funksiya, lekin har chaqiruvda massiv yaratadi. Intervyuda ikkalasi ham maqbul; global o'zgaruvchi qisqaroq.

## Misol: to'rt naqsh bitta kodda

```ts run
type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function node(val: number, left: TreeNode | null = null, right: TreeNode | null = null): TreeNode {
  return { val, left, right };
}

function diameter(root: TreeNode | null): number {
  let best = 0;
  function height(current: TreeNode | null): number {
    if (current === null) return -1;
    const left = height(current.left);
    const right = height(current.right);
    best = Math.max(best, left + right + 2);
    return 1 + Math.max(left, right);
  }
  height(root);
  return best;
}

function hasPathSum(current: TreeNode | null, remaining: number): boolean {
  if (current === null) return false;
  const rest = remaining - current.val;
  if (current.left === null && current.right === null) return rest === 0;
  return hasPathSum(current.left, rest) || hasPathSum(current.right, rest);
}

function maxPathSum(root: TreeNode | null): number {
  let best = -Infinity;
  function gain(current: TreeNode | null): number {
    if (current === null) return 0;
    const left = Math.max(0, gain(current.left));
    const right = Math.max(0, gain(current.right));
    best = Math.max(best, current.val + left + right);
    return current.val + Math.max(left, right);
  }
  gain(root);
  return best;
}

function countDownPaths(root: TreeNode | null, target: number): number {
  const seen = new Map<number, number>([[0, 1]]);
  let count = 0;
  function walk(current: TreeNode | null, prefix: number): void {
    if (current === null) return;
    const total = prefix + current.val;
    count += seen.get(total - target) ?? 0;
    seen.set(total, (seen.get(total) ?? 0) + 1);
    walk(current.left, total);
    walk(current.right, total);
    seen.set(total, (seen.get(total) as number) - 1);
  }
  walk(root, 0);
  return count;
}

function countDownPathsNaive(root: TreeNode | null, target: number): number {
  function from(current: TreeNode | null, rest: number): number {
    if (current === null) return 0;
    const remaining = rest - current.val;
    return (remaining === 0 ? 1 : 0) + from(current.left, remaining) + from(current.right, remaining);
  }
  function all(current: TreeNode | null): number {
    if (current === null) return 0;
    return from(current, target) + all(current.left) + all(current.right);
  }
  return all(root);
}

const shape = node(1, node(2, node(4, node(6)), node(5)), node(3));
console.log("diametr", diameter(shape));
console.log("bitta tugun diametri", diameter(node(9)));

const sums = node(5, node(4, node(11, node(7), node(2))), node(8, node(13), node(4, null, node(1))));
console.log("path sum 22", hasPathSum(sums, 22), "path sum 26", hasPathSum(sums, 26), "path sum 9", hasPathSum(sums, 9));
console.log("bo'sh daraxt", hasPathSum(null, 0));

const gains = node(2, node(-4, node(7), node(-1)), node(6, null, node(3)));
console.log("max path sum", maxPathSum(gains));
console.log("hamma manfiy", maxPathSum(node(-5, node(-2), node(-9))));

const paths = node(10, node(5, node(3, node(3), node(-2)), node(2, null, node(1))), node(-3, null, node(11)));
console.log("pastga yo'llar 8:", countDownPaths(paths, 8), "naive:", countDownPathsNaive(paths, 8));
console.log("pastga yo'llar 18:", countDownPaths(paths, 18), "naive:", countDownPathsNaive(paths, 18));
```

```text
diametr 4
bitta tugun diametri 0
path sum 22 true path sum 26 true path sum 9 false
bo'sh daraxt false
max path sum 14
hamma manfiy -2
pastga yo'llar 8: 3 naive: 3
pastga yo'llar 18: 3 naive: 3
```

Natijalarni qo'lda tekshiramiz. `shape` daraxtida diametr 4 (jadvaldagi 6-4-2-1-3). `hasPathSum(sums, 22)` ildizdan bargga 5-4-11-2 yo'lini topadi (5 + 4 + 11 + 2 = 22), 26 uchun 5-8-13 (26), 9 uchun 5-4 bargda tugamaydi: 4 ning chap bolasi bor, shuning uchun false. `maxPathSum(gains)` jadvaldagi 14, hamma manfiy daraxtda -2 (eng katta bitta tugun, chunki yo'lga manfiy qo'shilmaydi). `paths` daraxtida prefix sum yechimi va naive yechim bir xil sonni beradi: ular faqat tezligi bilan farq qiladi (O(n) ga qarshi O(n h)).

### Mashq: maksimal yo'l yig'indisi

`maxPathSum(root)` ni yozing. Starter faqat ildiz qiymatini qaytaradi: bitta tugunli daraxtda to'g'ri, qolganida xato.

```ts run
type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function maxPathSum(root: TreeNode | null): number {
  // Hozir faqat ildiz qiymatini qaytaradi
  return root === null ? 0 : root.val;
}

console.log(maxPathSum({ val: -3, left: null, right: null }));
```

```ts test
function leaf(val: number, left: TreeNode | null = null, right: TreeNode | null = null): TreeNode {
  return { val, left, right };
}
function brute(root: TreeNode): number {
  const nodes: TreeNode[] = [];
  const parent = new Map<TreeNode, TreeNode | null>([[root, null]]);
  const depth = new Map<TreeNode, number>([[root, 0]]);
  const stack: TreeNode[] = [root];
  while (stack.length > 0) {
    const current = stack.pop() as TreeNode;
    nodes.push(current);
    for (const child of [current.left, current.right]) {
      if (child === null) continue;
      parent.set(child, current);
      depth.set(child, (depth.get(current) as number) + 1);
      stack.push(child);
    }
  }
  let best = -Infinity;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i; j < nodes.length; j++) {
      let a = nodes[i];
      let b = nodes[j];
      let sum = 0;
      while (a !== b) {
        if ((depth.get(a) as number) >= (depth.get(b) as number)) {
          sum += a.val;
          a = parent.get(a) as TreeNode;
        } else {
          sum += b.val;
          b = parent.get(b) as TreeNode;
        }
      }
      sum += a.val;
      best = Math.max(best, sum);
    }
  }
  return best;
}
let seed = 987654;
function random(): number {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
}
function randomTree(n: number, low: number, high: number): TreeNode | null {
  if (n === 0) return null;
  const leftSize = Math.floor(random() * n);
  const value = low + Math.floor(random() * (high - low + 1));
  return leaf(value, randomTree(leftSize, low, high), randomTree(n - 1 - leftSize, low, high));
}
check("bitta manfiy tugun", () => maxPathSum(leaf(-3)) === -3);
check("ildiz 1, bolalar -2 va -3: javob 1", () => maxPathSum(leaf(1, leaf(-2), leaf(-3))) === 1);
check("misol: 7, -4, 2, 6, 3 yo'li = 14", () => maxPathSum(leaf(2, leaf(-4, leaf(7), leaf(-1)), leaf(6, null, leaf(3)))) === 14);
check("hamma manfiy: eng katta qiymat", () => maxPathSum(leaf(-5, leaf(-2, leaf(-8)), leaf(-9))) === -2);
check("eng yaxshi yo'l ildizdan o'tmaydi", () => {
  const rich = leaf(20, leaf(15), leaf(7));
  return maxPathSum(leaf(-100, rich, leaf(-50))) === 42;
});
check("kichik tasodifiy daraxtlar brute force bilan mos (qiymatlar -20..20)", () => {
  for (let trial = 0; trial < 40; trial++) {
    const tree = randomTree(1 + Math.floor(random() * 50), -20, 20) as TreeNode;
    if (maxPathSum(tree) !== brute(tree)) return false;
  }
  return true;
});
check("kichik tasodifiy daraxtlar, hamma qiymat manfiy", () => {
  for (let trial = 0; trial < 20; trial++) {
    const tree = randomTree(1 + Math.floor(random() * 30), -30, -1) as TreeNode;
    if (maxPathSum(tree) !== brute(tree)) return false;
  }
  return true;
});
check("n = 200000 (balandligi kichik) tez ishlaydi", () => {
  const big = randomTree(200000, 1, 5) as TreeNode;
  const result = maxPathSum(big);
  return Number.isFinite(result) && result >= 1;
});
```

## Qachon qo'llamaslik kerak

- **Daraxt bo'lmagan ma'lumotda.** Diametr formulasi (`hl + hr + 2`) faqat daraxt uchun. Umumiy grafda eng uzun oddiy yo'l masalasi ancha qiyin (NP-qiyin), eng qisqa yo'llar esa boshqa algoritm (53-dars). Daraxt bo'lmagan graf uchun diametrni bu usul bilan hisoblamang.
- **Rekursiya chuqur daraxtda.** Hamma yuqoridagi funksiyalar rekursiv. Daraxt balandligi minglardan oshishi mumkin bo'lsa, stack to'ladi. Postorder'ni 40-darsdagi teskari tartib usuli bilan iterativ qilib, bola natijalarini massivlarda saqlash mumkin.
- **Ko'p marta so'raladigan natija.** Bir marta hisoblangan balandlik yoki o'lchamni har so'rovda qayta hisoblamang: bu qiymatlarni tugunga yozib qo'ying (AVL daraxtida shunday, 45-dars). Daraxt o'zgarsa, faqat yo'ldagi tugunlarni yangilash kerak.
- **Daraxtda aralash so'rovlar.** Ko'p yo'l yoki oraliq so'rovlari bo'lsa (har so'rovda "u dan v gacha yo'l yig'indisi"), alohida tuzilma (segment tree, 50-dars) yoki LCA ustida oldindan hisoblash kerak.

## Intervyuda

Tanib olish belgisi: "eng uzun/eng katta/eng chuqur" so'zlari va javob tugunlarning birida "burilishi" mumkin bo'lgan yo'l. Shunday masalada darhol savol: qaytarma qiymat nima, global javob nima? Tech Interview Handbook ham balandlik, tugunlar soni va shunga o'xshash marshrutlarni daraxt masalalarining asosi sifatida ro'yxatlaydi. Chekka holatlar: bo'sh daraxt, bitta tugun, zanjir, manfiy qiymatlar.

Masala nomlari: "Maximum Depth of Binary Tree", "Diameter of Binary Tree", "Path Sum", "Path Sum III", "Binary Tree Maximum Path Sum", "Balanced Binary Tree", "Longest Univalue Path".

Ko'p xatolar: diametrni faqat ildiz uchun hisoblash; balandlikni qirralar va tugunlar bilan aralashtirib, `+ 2` ni `+ 1` ga almashtirish; max path sum'da global javobni 0 dan boshlash; path sum'da barg shartini unutish; prefix sum yechimida backtracking'ni (kamaytirishni) unutish; balandlikni qayta-qayta hisoblab O(n^2) yechim yozish.

"Balanced Binary Tree" (har tugunda chap va o'ng balandlik farqi 1 dan oshmaydi) ham shu naqsh: balandlik qaytariladi, nomutanosiblik topilsa, maxsus qiymat (masalan -2) qaytarib, tekshiruvni O(n) da bajaramiz. Bu g'oya AVL daraxtining (45-dars) asosi.

## Xulosa

- Daraxt rekursiyasida ikki oqim: yuqoridan pastga (parametr: yo'l yig'indisi, chuqurlik, chegaralar) va pastdan yuqoriga (qaytarma qiymat: balandlik, o'lcham, gain).
- Javob tugunda "burilib" hosil bo'lsa (diametr, maksimal yo'l), qaytarma qiymat va global javob alohida: otaga faqat bitta shox davom etadi, global javob ikkala shoxni oladi.
- Balandlikni har tugun uchun qayta hisoblash O(n^2) (zanjirda n(n-1)/2); bitta o'tishda qaytarish O(n).
- Kelishuvga e'tibor: `height(null) = -1` bilan diametr `hl + hr + 2`, tugunlar bilan sanalsa `hl + hr`. Max path sum'da `-Infinity` bilan boshlash va manfiy gain'ni 0 ga kesish.
- Root-to-leaf path sum'da yo'l bargda tugashi shart: `null` da emas, ikkala bola `null` bo'lgan tugunda tekshiring.
- Prefix sum va `Map` bilan pastga yo'llarni O(n) da sanaymiz; shoxdan chiqishda prefiksni olib tashlash (backtracking) shart.
