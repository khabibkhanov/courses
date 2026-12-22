---
n: 49
slug: trie
title: "Trie"
summary: "Prefiks daraxti: har bir yo'l prefiks, umumiy prefikslar umumiy tugunlardan o'tadi. insert, search va startsWith O(L), prefiks bo'yicha so'zlarni tartib bilan topish, wildcard qidiruv, o'chirish va tugunlarni kesish, bolalarni massiv yoki Map'da saqlash va xotira narxi."
duration: 55
sources:
  - id: sedgewick
    note: "5.2 bo'limi (Tries): R-way trie, TrieST (qidirish, qo'shish, prefiks bo'yicha kalitlar, longest prefix), xotira masalasi; algs4 TrieST.java va TrieSET.java"
  - id: skiena
    note: "Trie va suffix tree bo'limi: satrlar uchun prefiks daraxti, xotira va tezlik trade-off"
  - id: cp-algo
    note: "Aho-Corasick maqolasidagi trie qurish bo'limi: so'zlar to'plamidan trie yasash va tugunlarni belgilash"
quiz:
  - q: "Lug'atda n ta so'z bor. Uzunligi L bo'lgan so'z trie'da bor-yo'qligini tekshirish murakkabligi?"
    options:
      - "O(n): so'z lug'atdagi har bir so'z bilan navbatma-navbat solishtiriladi"
      - "O(L log n): har bir belgi uchun so'zlar orasida binary search qilinadi"
      - "O(L): har belgiga bitta tugun o'tiladi, n ga bog'liq emas"
      - "O(1): trie so'zni hash jadvaldagi kabi bitta murojaatda topadi"
    answer: 2
    explain: "Trie'da so'zning har bir belgisi bitta tugundan bolaga o'tishga mos keladi, qadamlar soni L. n ning ahamiyati yo'q: lug'at katta bo'lsa tugunlar ko'p, lekin yo'l uzunligi L. O(1) bo'lmaydi, chunki so'zni o'qish uchun L qadam kerak (hash table ham hash hisoblashda L qadam sarflaydi)."
  - q: "Trie'ga faqat \"card\" qo'shildi. search(\"car\") va startsWith(\"car\") natijalari?"
    options:
      - "false va true: yo'l bor, lekin 'r' da so'z oxiri belgisi yo'q"
      - "true va true: yo'l mavjud bo'lgani uchun ikkalasi ham topiladi"
      - "false va false: 'car' alohida so'z sifatida hech qachon qo'shilmagan"
      - "true va false: search yo'lni, startsWith esa oxir belgisini tekshiradi"
    answer: 0
    explain: "'car' yo'li mavjud (c, a, r tugunlari bor), shuning uchun startsWith true. Lekin so'z sifatida 'car' qo'shilmagan, shuning uchun 'r' tugunida isEnd belgisi o'rnatilmagan va search false. Aynan shu belgi to'liq so'z bilan prefiksni farqlaydi: u bo'lmasa har qanday prefiks so'z bo'lib qolardi."
  - q: "26 ta kichik harfli alfavit, har bir tugunda 26 elementli massiv (R-way trie). Lug'atda jami 10^6 belgi bor, prefikslar kam umumiy. Xotira haqida qaysi gap to'g'ri?"
    options:
      - "Xotira lug'atdagi so'zlar va belgilar soniga deyarli bog'liq bo'lmaydi"
      - "Umumiy prefikslar tufayli tugunlar belgilardan 26 baravar kam bo'ladi"
      - "Xotira faqat eng uzun so'z uzunligiga, ya'ni daraxt chuqurligiga bog'liq"
      - "Tugunlar 10^6 gacha yetib, 26 * 10^6 slotning ko'pi bo'sh qolishi mumkin"
    answer: 3
    explain: "Eng yomon holatda har bir belgi alohida tugun, shuning uchun tugunlar soni jami belgilar soniga teng. Massiv ko'rinishida har tugun 26 slot egallaydi va ularning ko'pi bo'sh. Map (yoki faqat mavjud bolalar ro'yxati) xotirani tugun soniga mutanosib qiladi, lekin har bir kirish sekinroq va qo'shimcha narxga ega."
  - q: "Trie'da \"car\" va \"card\" bor. \"car\" ni o'chirish kerak. To'g'ri amal?"
    options:
      - "'c', 'a', 'r' tugunlarining uchalasini ham daraxtdan olib tashlash"
      - "Faqat 'r' tugunidagi isEnd belgisini olib, tugunning o'zini qoldirish"
      - "'r' tugunini uning barcha bolalari bilan birga daraxtdan o'chirish"
      - "Butun trie'ni 'car' so'zisiz, boshidan boshlab qaytadan qurib chiqish"
    answer: 1
    explain: "'r' tugunining 'd' bolasi bor: u 'card' yo'lining qismi. Tugunni o'chirsak 'card' yo'qoladi. Faqat belgi olinadi. Tugunni haqiqatan o'chirish faqat uning bolalari yo'q va u boshqa so'zning oxiri bo'lmaganda to'g'ri (pastdan yuqoriga kesish)."
  - q: "search(\"c.r\") ('.' istalgan bitta harf) wildcard qidiruvi trie'da qanday ishlaydi va narxi qanday?"
    options:
      - "O(L): '.' oddiy belgi kabi bitta tugunga o'tadi, shoxlanish yo'q"
      - "O(1): '.' bor so'z hash qilinib, to'g'ridan-to'g'ri jadvaldan topiladi"
      - "'.' da barcha bolalarga tushiladi; narx tugunlar soniga yetishi mumkin"
      - "O(n log n): avval so'zlar saralanib, keyin '.' o'rni binary search qilinadi"
    answer: 2
    explain: "Wildcard o'rnida aniq belgi yo'q, shuning uchun hamma bolalarni sinab ko'rish kerak. Har '.' bilan shoxlanish 26 martagacha ko'payishi mumkin, eng yomon holat 26^(wildcardlar soni) tartibida cheklanadi, lekin tugunlar sonidan oshmaydi. Aniq harflar yo'lni kesadi. Oddiy O(L) faqat wildcard yo'q holatga tegishli."
  - q: "Faqat `Set<string>` bilan startsWith(prefix) so'rovlariga javob berish nega qiyin?"
    options:
      - "Set faqat sonlarni prefiks bo'yicha solishtira oladi, satrlarni solishtira olmaydi"
      - "Set aniq moslikni topadi xolos, prefiks uchun hamma elementni ko'rish kerak"
      - "Set satrlarni saralab saqlaydi, shuning uchun prefiks oralig'i yo'qoladi"
      - "Set'ning o'z startsWith metodi har chaqiruvda yangi trie qurishi kerak"
    answer: 1
    explain: "Hash table aniq tenglikni tezlatadi, tartib yoki yaqinlik haqida ma'lumot saqlamaydi. Prefiksni topish uchun hamma elementni tekshirish kerak: O(n * L). Trie yoki tartiblangan massiv va binary search shu savol uchun yaratilgan. Set sonlardan boshqa narsani ham saqlaydi va tartibni saqlamaydi."
task:
  title: "Trie: prefiks bo'yicha sanash"
  prompt: |
    `Trie` sinfini yozing. Metodlar:

    - `insert(word)` - so'zni qo'shadi (takror qo'shilsa hisob o'zgarmaydi).
    - `search(word)` - aynan shu so'z qo'shilgan bo'lsa `true`.
    - `startsWith(prefix)` - shu prefiksli kamida bitta so'z bo'lsa `true`.
    - `countWithPrefix(prefix)` - shu prefiksli turli so'zlar soni (bo'sh prefiks uchun hamma so'zlar).

    Cheklovlar: so'zlar kichik lotin harflaridan, uzunligi 1..20; jami 5 * 10^4 ta insert va 5 * 10^4 ta so'rov.

    Misol: `insert("car")`, `insert("card")`, `insert("cat")` dan keyin `search("ca")` -> `false`, `startsWith("ca")` -> `true`, `countWithPrefix("car")` -> `2`.
  lang: ts
  starter: |
    class Trie {
      private words = new Set<string>();

      insert(word: string): void {
        this.words.add(word);
      }

      search(word: string): boolean {
        return this.words.has(word);
      }

      startsWith(prefix: string): boolean {
        // Hozir hisobga olmaydi
        return false;
      }

      countWithPrefix(prefix: string): number {
        // Hozir hisobga olmaydi
        return 0;
      }
    }

    const trie = new Trie();
    for (const w of ["car", "card", "cat"]) trie.insert(w);
    console.log(trie.search("ca"), trie.startsWith("ca"), trie.countWithPrefix("car"));
  solution: |
    type TrieNode = { children: Map<string, TrieNode>; end: boolean; pass: number };

    class Trie {
      private root: TrieNode = { children: new Map(), end: false, pass: 0 };

      private find(prefix: string): TrieNode | null {
        let node = this.root;
        for (const ch of prefix) {
          const next = node.children.get(ch);
          if (next === undefined) return null;
          node = next;
        }
        return node;
      }

      insert(word: string): void {
        if (this.search(word)) return;
        let node = this.root;
        node.pass++;
        for (const ch of word) {
          let next = node.children.get(ch);
          if (next === undefined) {
            next = { children: new Map(), end: false, pass: 0 };
            node.children.set(ch, next);
          }
          node = next;
          node.pass++;
        }
        node.end = true;
      }

      search(word: string): boolean {
        const node = this.find(word);
        return node !== null && node.end;
      }

      startsWith(prefix: string): boolean {
        return this.countWithPrefix(prefix) > 0;
      }

      countWithPrefix(prefix: string): number {
        const node = this.find(prefix);
        return node === null ? 0 : node.pass;
      }
    }

    const trie = new Trie();
    for (const w of ["car", "card", "cat"]) trie.insert(w);
    console.log(trie.search("ca"), trie.startsWith("ca"), trie.countWithPrefix("car"));
  solutionNotes: |
    - G'oya: har tugunda bolalar, `end` belgisi (so'z shu yerda tugaydi) va `pass` hisoblagichi (bu tugundan o'tgan turli so'zlar soni). Takror so'z qo'shilmasligi uchun insert avval `search` qiladi.
    - Murakkablik: har bir amal O(L) vaqt, n ga bog'liq emas. Xotira tugunlar soniga mutanosib (eng yomon holatda jami belgilar soni).
    - Nozik joylar: `search("ca")` false, `startsWith("ca")` true (end belgisi farqlaydi); bo'sh prefiks ildizga mos kelib, hamma so'zlar sonini beradi; mavjud bo'lmagan prefiksda `find` null qaytaradi.
    - Set bilan startsWith O(n * L) bo'ladi: katta kirishda sekin.
  checklist:
    - "search to'liq so'zni, startsWith prefiksni farqlaydi"
    - "Takror insert hisobni oshirmaydi"
    - "Bo'sh prefiks hamma so'zlar sonini beradi"
    - "Mavjud bo'lmagan prefiks uchun 0 va false"
    - "5 * 10^4 insert va so'rov tez ishlaydi: har amal O(L)"
---

## Muammo

Qidiruv satrining avtoto'ldirish funksiyasini yozyapsiz. Lug'atda 100 000 ta so'z, foydalanuvchi "pro" yozdi va siz "pro" bilan boshlanadigan so'zlarni qaytarishingiz kerak. Har bir tugma bosilganda yangilanadi, shuning uchun tezlik muhim.

Birinchi urinish: lug'at massivda, `words.filter(w => w.startsWith(prefix))`. Har bir so'rov hamma n ta so'zni ko'radi, har bir tekshiruv prefiks uzunligi L gacha belgi solishtiradi: O(n * L). n = 10^5 bo'lsa, har bir tugma bosilganda yuz minglab belgi taqqoslanadi. `Set<string>` ham yordam bermaydi: hash table aniq tenglikni tez topadi, lekin "bu so'z bilan boshlanadigan" so'rovga mos tuzilma emas (14-dars). Saralangan massiv va binary search (28-dars) prefiks oralig'ini O(L log n) da topadi, bu yaxshi yechim, lekin yangi so'z qo'shish O(n) (siljitish) va har bir qadamda butun satrlar solishtiriladi.

Kuzatish: lug'atdagi so'zlarning ko'pi umumiy prefikslarga ega: "car", "card", "care", "careful", "cat". Har bir so'zni alohida saqlasak, "car" prefiksini to'rt marta saqlaymiz va qidirganda to'rt marta solishtiramiz. Agar umumiy boshlanishni bir marta saqlasak-chi? Shu g'oya trie deb ataladigan prefiks daraxtiga olib keladi (nom inglizcha retrieval so'zidan olingan).

Bu darsda trie'ning tuzilishini, uch asosiy amalni (qo'shish, qidirish, prefiks tekshirish), prefiks bo'yicha ro'yxatlashni, wildcard qidiruvni va o'chirishni ko'ramiz. Eng muhimi, trie'da so'rov narxi lug'at hajmiga emas, so'rov uzunligiga bog'liq.

## Asosiy g'oya

### Tuzilma

Trie ildizli daraxt. Har bir qirra bitta belgiga mos keladi. Ildizdan biror tugungacha yo'ldagi belgilarni ketma-ket o'qisak, shu tugunga mos prefiksni olamiz. Har bir tugunda:

- `children`: belgidan bola tugunga akslantirish;
- `end` belgisi: shu prefiks to'liq so'z sifatida qo'shilganmi (misol: "car" va "card" bor bo'lsa, "r" tuguni ham, "d" tuguni ham `end` bo'ladi).

Ildizning o'zi bo'sh prefiksga mos keladi va `end` emas (bo'sh so'z qo'shilmasa).

```mermaid
graph TD
  R(("root")) --> C["c"]
  R --> D["d"]
  C --> A["a"]
  A --> RR["r *"]
  A --> T["t *"]
  RR --> DD["d *"]
  RR --> E["e *"]
  D --> O["o *"]
  O --> G["g *"]
```

Yulduzcha `end` belgisini bildiradi. Daraxt "car", "card", "care", "cat", "do", "dog" so'zlarini saqlaydi. "car" yo'li bitta (c, a, r), "card" va "care" esa shu yo'ldan keyin ajraladi: umumiy prefiks bir marta saqlanadi.

### Qo'shish (insert)

So'zning har bir belgisi uchun: joriy tugunda shu belgiga bola bor-yo'qligini ko'ramiz. Yo'q bo'lsa yangi tugun yaratamiz, keyin bolaga o'tamiz. So'z tugagach, joriy tugunga `end = true` qo'yamiz. Qadamlar soni L (so'z uzunligi).

### Qidirish va prefiks tekshirish

`search(word)`: belgi bo'yicha yuramiz; bola bo'lmasa `false`; oxirgi tugunga yetsak `end` qiymatini qaytaramiz. `startsWith(prefix)`: xuddi shunday yuramiz, lekin oxirida faqat yo'l mavjudligi muhim (`end` shart emas). Ikkalasi O(L).

Farq `end` belgisida. Trie'da faqat "card" bor bo'lsa, "car" yo'li mavjud, lekin `end` belgisi yo'q: `startsWith("car")` true, `search("car")` false. Agar belgi bo'lmasa "ca" kabi har bir prefiks so'z bo'lib qolardi.

### Prefiks bo'yicha so'zlarni chiqarish

`prefix` yo'lining oxiridagi tugunni topamiz, keyin undan boshlab DFS (40-dars) qilamiz: har bir `end` tugunida yig'ilgan satrni natijaga qo'shamiz. Bolalarni belgi bo'yicha tartiblab yursak natija leksikografik tartibda chiqadi: bu autocomplete uchun qulay (qo'shimcha saralash kerak emas). Narx: prefiksni topish O(L) plyus chiqarilayotgan natijalarning umumiy hajmi (va tartiblash narxi, agar bolalar saralanmagan bo'lsa).

### Hand trace

"car", "card", "cat" ni ketma-ket qo'shamiz va tugunlar sonini kuzatamiz.

| So'z | Yo'l | Yangi tugunlar | Jami tugunlar (ildizsiz) |
|---|---|---|---|
| car | c, a, r | c, a, r (3 ta) | 3 |
| card | c, a, r, d | faqat d: c, a, r mavjud | 4 |
| cat | c, a, t | faqat t: c, a mavjud | 5 |

Jami 3 + 4 + 3 = 10 belgi, tugunlar esa 5 ta: umumiy prefikslar tugunlarni baham ko'rdi.

```ts run
type TrieNode = { children: Map<string, TrieNode>; end: boolean };

class Trie {
  private root: TrieNode = { children: new Map(), end: false };
  nodeCount = 0;

  insert(word: string): void {
    let node = this.root;
    for (const ch of word) {
      let next = node.children.get(ch);
      if (next === undefined) {
        next = { children: new Map(), end: false };
        node.children.set(ch, next);
        this.nodeCount++;
      }
      node = next;
    }
    node.end = true;
  }

  private find(prefix: string): TrieNode | null {
    let node = this.root;
    for (const ch of prefix) {
      const next = node.children.get(ch);
      if (next === undefined) return null;
      node = next;
    }
    return node;
  }

  search(word: string): boolean {
    const node = this.find(word);
    return node !== null && node.end;
  }

  startsWith(prefix: string): boolean {
    return this.find(prefix) !== null;
  }

  // prefiksli so'zlar, leksikografik tartibda
  wordsWithPrefix(prefix: string, limit: number): string[] {
    const start = this.find(prefix);
    const result: string[] = [];
    if (start === null) return result;
    const walk = (node: TrieNode, path: string): void => {
      if (result.length >= limit) return;
      if (node.end) result.push(path);
      const keys = Array.from(node.children.keys()).sort();
      for (const key of keys) walk(node.children.get(key) as TrieNode, path + key);
    };
    walk(start, prefix);
    return result;
  }
}

const words = ["car", "card", "care", "careful", "cat", "do", "dog"];
const trie = new Trie();
let totalChars = 0;
for (const word of words) {
  trie.insert(word);
  totalChars += word.length;
}
console.log(`belgilar=${totalChars} tugunlar=${trie.nodeCount}`);
console.log(trie.search("car"), trie.search("ca"), trie.startsWith("ca"), trie.startsWith("cx"));
console.log(JSON.stringify(trie.wordsWithPrefix("car", 10)));
console.log(JSON.stringify(trie.wordsWithPrefix("d", 1)));
console.log(JSON.stringify(trie.wordsWithPrefix("z", 5)));
```

```text
belgilar=26 tugunlar=12
true false true false
["car","card","care","careful"]
["do"]
[]
```

Jami 7 so'zda belgilar soni (3 + 4 + 4 + 7 + 3 + 2 + 3) = 26, tugunlar esa kamroq: umumiy prefikslar tufayli. Chiqishda "car" prefiksi to'rt so'zni leksikografik tartibda beradi, `limit` esa natijani kesadi.

## Chuqurroq: xotira, o'chirish, wildcard

### Murakkablik va xotira

Vaqt: insert, search, startsWith O(L). Muhim farq: bu n (lug'at hajmi) ga bog'liq emas. Shuning uchun lug'at milliondan oshsa ham bitta so'rovga qadamlar soni so'z uzunligicha qoladi. Xotira: tugunlar soni eng yomon holatda jami belgilar soniga teng (umumiy prefiks bo'lmasa), lekin real lug'atlarda umumiy prefikslar tufayli ancha kam.

Bolalarni saqlash usuli xotiraga va tezlikka ta'sir qiladi:

- **Massiv (R-way trie)**: har tugunda alfavit o'lchamli massiv (masalan 26). Bola indeks bo'yicha O(1) da topiladi, lekin har tugun 26 slot egallaydi, ularning ko'pi bo'sh. Katta alfavitda (Unicode) mumkin emas.
- **Map yoki obyekt**: faqat mavjud bolalar saqlanadi, xotira tugunlar soniga mutanosib. Har kirish hash narxiga ega va tartib talab bo'lsa kalitlarni saralash kerak.
- **Bola ro'yxati yoki saralangan massiv**: kam bolali tugunlar uchun ixcham; qidirish chiziqli yoki binary.

Quyidagi kod tasodifiy lug'at ustida massiv ko'rinishining (26 slot) xotirasini Map ko'rinishi bilan solishtiradi: slotlar soni va ulardan band bo'lganlari.

```ts run
function makeRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state;
  };
}

// Massiv ko'rinishi: har tugun 26 ta bola indeksini saqlaydi (0 = yo'q)
class ArrayTrie {
  next: number[] = new Array(26).fill(0);
  private rows: number[][] = [this.next];
  private ends: boolean[] = [false];

  get nodes(): number {
    return this.rows.length;
  }

  insert(word: string): void {
    let node = 0;
    for (let i = 0; i < word.length; i++) {
      const c = word.charCodeAt(i) - 97;
      if (this.rows[node][c] === 0) {
        this.rows.push(new Array(26).fill(0));
        this.ends.push(false);
        this.rows[node][c] = this.rows.length - 1;
      }
      node = this.rows[node][c];
    }
    this.ends[node] = true;
  }

  usedSlots(): number {
    let used = 0;
    for (const row of this.rows) for (const x of row) if (x !== 0) used++;
    return used;
  }

  has(word: string): boolean {
    let node = 0;
    for (let i = 0; i < word.length; i++) {
      node = this.rows[node][word.charCodeAt(i) - 97];
      if (node === 0 || node === undefined) return false;
    }
    return this.ends[node];
  }
}

for (const n of [1000, 10000, 50000]) {
  const rng = makeRng(5);
  const trie = new ArrayTrie();
  let totalChars = 0;
  for (let i = 0; i < n; i++) {
    const length = 4 + (rng() % 6);
    let word = "";
    for (let j = 0; j < length; j++) word += String.fromCharCode(97 + (rng() % 26));
    totalChars += word.length;
    trie.insert(word);
  }
  const slots = 26 * trie.nodes;
  console.log(`n=${n} belgilar=${totalChars} tugunlar=${trie.nodes} slotlar=${slots} bandSlotlar=${trie.usedSlots()}`);
}
```

```text
n=1000 belgilar=6991 tugunlar=4943 slotlar=128518 bandSlotlar=4942
n=10000 belgilar=70181 tugunlar=40866 slotlar=1062516 bandSlotlar=40865
n=50000 belgilar=349943 tugunlar=172581 slotlar=4487106 bandSlotlar=172580
```

Tasodifiy so'zlarda faqat boshlanishdagi bir-ikki daraja baham ko'riladi, undan pastda deyarli har belgi alohida tugun (n = 50000 da 349 943 belgiga 172 581 tugun). 26 slotli massivda band slotlar soni tugunlar sonidan bitta kam (ildizdan tashqari har tugunga bitta kiruvchi qirra), ya'ni slotlarning faqat 1/26 qismi (4% ga yaqin) ishlatiladi. Real lug'atlarda (inglizcha so'zlar) prefikslar ko'proq takrorlanadi, lekin siyraklik baribir katta. Bu R-way trie'ning narxi: tezlik evaziga xotira. Sedgewick va Wayne shu sababli katta alfavit uchun ternary search trie variantini beradi (bu darsda yo'q).

### O'chirish

Trie'dan so'z o'chirish ikki bosqichli. Avval so'zning oxirgi tugunidagi `end` belgisi olinadi (so'z endi yo'q). Keyin pastdan yuqoriga qaytib, bolasi yo'q va o'zi boshqa so'zning oxiri bo'lmagan tugunlar daraxtdan kesiladi. Agar "car" va "card" bor bo'lsa, "car" ni o'chirish faqat `end` belgisini olib tashlaydi: "r" tuguni "card" uchun kerak. "card" ni o'chirish esa "d" tugunini kesadi, "r" tuguni esa qoladi (u hanuz "car" ning oxiri). Tugunlarni kesmasdan faqat belgi olinsa ham to'g'ri ishlaydi, lekin xotira bo'shamaydi.

### Wildcard qidiruv

Lug'at so'rovi `c.r` kabi bo'lsin, `.` istalgan bitta harf. Oddiy yo'l bo'yicha yurish yetmaydi: `.` o'rnida hamma bolalarni sinab ko'rish kerak. Rekursiya: aniq belgi bo'lsa o'sha bolaga, `.` bo'lsa har bir bolaga tushamiz va birortasi muvaffaqiyatli bo'lsa `true`. Eng yomon holat wildcard ko'p bo'lsa tugunlar soniga yetadi, aniq harflar yo'lni qisqartiradi. Bu masala "Design Add and Search Words Data Structure" deb ataladi.

```ts run
type Node = { children: Map<string, Node>; end: boolean };

class WordDictionary {
  private root: Node = { children: new Map(), end: false };

  add(word: string): void {
    let node = this.root;
    for (const ch of word) {
      let next = node.children.get(ch);
      if (next === undefined) {
        next = { children: new Map(), end: false };
        node.children.set(ch, next);
      }
      node = next;
    }
    node.end = true;
  }

  // '.' istalgan bitta belgi
  matches(pattern: string): boolean {
    const visit = (node: Node, index: number): boolean => {
      if (index === pattern.length) return node.end;
      const ch = pattern[index];
      if (ch === ".") {
        for (const child of node.children.values()) {
          if (visit(child, index + 1)) return true;
        }
        return false;
      }
      const next = node.children.get(ch);
      return next !== undefined && visit(next, index + 1);
    };
    return visit(this.root, 0);
  }

  // so'zni o'chirish: end belgisini olib, keraksiz tugunlarni kesish
  remove(word: string): boolean {
    const path: Node[] = [this.root];
    for (const ch of word) {
      const next = path[path.length - 1].children.get(ch);
      if (next === undefined) return false;
      path.push(next);
    }
    const last = path[path.length - 1];
    if (!last.end) return false;
    last.end = false;
    for (let i = word.length; i > 0; i--) {
      const node = path[i];
      if (node.end || node.children.size > 0) break;
      path[i - 1].children.delete(word[i - 1]);
    }
    return true;
  }

  size(): number {
    const count = (node: Node): number => {
      let total = 0;
      for (const child of node.children.values()) total += 1 + count(child);
      return total;
    };
    return count(this.root);
  }
}

const dict = new WordDictionary();
for (const word of ["car", "card", "cat", "dog"]) dict.add(word);
console.log(dict.matches("c.r"), dict.matches("c.."), dict.matches("c.d"), dict.matches("...."), dict.matches("..."));
console.log(`tugunlar=${dict.size()}`);
console.log(dict.remove("car"), dict.matches("car"), dict.matches("card"), `tugunlar=${dict.size()}`);
console.log(dict.remove("card"), dict.matches("card"), `tugunlar=${dict.size()}`);
console.log(dict.remove("cow"));
```

```text
true true false true true
tugunlar=8
true false true tugunlar=8
true false tugunlar=6
false
```

"car" o'chirilganda tugunlar soni o'zgarmadi (card uchun kerak), "card" o'chirilganda esa "d" va "r" tugunlari ham kesildi (endi ularning hech biri boshqa so'zga kerak emas).

### Variantlar

- **Compressed trie (radix tree)**: bitta bolali zanjirlar bir qirraga birlashtiriladi. Tugunlar soni so'zlar soniga mutanosib bo'ladi, lekin kod murakkabroq.
- **Bit trie**: alfavit {0, 1}, kalit sonning bitlari. Maksimal XOR juftligi kabi masalalarda ishlatiladi (37-38-darslardagi bit amallari bilan bog'liq).
- **Suffix trie**: satrning barcha suffixlari trie'ga qo'shiladi; suffix tree va suffix array tushunchasiga o'tish (91-dars).
- **Har tugunda hisoblagich**: `pass` (shu tugundan o'tgan so'zlar soni) prefiks bo'yicha sanashni O(L) da beradi (mashqda).

### JavaScript nozikliklari

`for (const ch of word)` satrni code point bo'yicha aylanadi, indeks bilan `word[i]` esa UTF-16 kod birliklari bo'yicha (13-dars). Surrogat juftlikli belgilar (emoji, ba'zi yozuvlar) uchun ikki yondashuv farq qiladi; bir xil usulni insert va search'da ishlating. Map kaliti sifatida bitta belgi (satr) olinadi, obyekt `{}` ishlatilsa `__proto__` kabi kalitlar muammo bo'lishi mumkin: Map xavfsizroq.

## Misol: prefiks bo'yicha sanash

Autocomplete'da ko'pincha nafaqat so'z mavjudligi, balki "shu prefiksli nechta so'z bor" ham kerak (masalan, tavsiyalar sonini ko'rsatish yoki prefiks juda keng bo'lsa taklifni cheklash). Buni har tugunda `pass` hisoblagichi bilan O(L) da olamiz: tugun yaratilganda emas, har bir yangi so'z shu tugundan o'tganda hisoblagich bittaga oshadi. Takror so'z qo'shilganda hisoblagich ikki marta oshmasligi kerak, shuning uchun insert avval so'z allaqachon bor-yo'qligini tekshiradi.

### Mashq: Trie va countWithPrefix

`Trie` sinfini yozing: `insert`, `search`, `startsWith`, `countWithPrefix`. Starter Set'ga tayangan va prefiks savollariga javob bermaydi.

```ts run
class Trie {
  private words = new Set<string>();

  insert(word: string): void {
    this.words.add(word);
  }

  search(word: string): boolean {
    return this.words.has(word);
  }

  startsWith(prefix: string): boolean {
    // Hozir hisobga olmaydi
    return false;
  }

  countWithPrefix(prefix: string): number {
    // Hozir hisobga olmaydi
    return 0;
  }
}

const trie = new Trie();
for (const w of ["car", "card", "cat"]) trie.insert(w);
console.log(trie.search("ca"), trie.startsWith("ca"), trie.countWithPrefix("car"));
```

```ts test
function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s;
  };
}

function build(words: string[]): Trie {
  const t = new Trie();
  for (const w of words) t.insert(w);
  return t;
}

check("search to'liq so'zni topadi, prefiksni emas", () => {
  const t = build(["car", "card", "cat"]);
  return t.search("car") && t.search("card") && !t.search("ca") && !t.search("cards");
});
check("startsWith prefiksni topadi", () => {
  const t = build(["car", "card", "cat"]);
  return t.startsWith("ca") && t.startsWith("card") && !t.startsWith("cx") && !t.startsWith("cards");
});
check("faqat card bor: car prefiks, lekin so'z emas", () => {
  const t = build(["card"]);
  return !t.search("car") && t.startsWith("car");
});
check("countWithPrefix", () => {
  const t = build(["car", "card", "cat", "dog"]);
  return t.countWithPrefix("car") === 2 && t.countWithPrefix("ca") === 3 && t.countWithPrefix("d") === 1 && t.countWithPrefix("x") === 0;
});
check("bo'sh prefiks hamma so'zlar sonini beradi", () => {
  const t = build(["a", "ab", "b"]);
  return t.countWithPrefix("") === 3 && t.startsWith("");
});
check("takror insert hisobni oshirmaydi", () => {
  const t = build(["go", "go", "go", "gopher"]);
  return t.countWithPrefix("go") === 2 && t.countWithPrefix("") === 2;
});
check("bitta harfli so'zlar va ularning prefiksi", () => {
  const t = build(["a"]);
  return t.search("a") && t.countWithPrefix("a") === 1 && !t.search("");
});
check("5 * 10^4 so'z va so'rov: javoblar to'g'ri va tez", () => {
  const next = rng(3);
  const words: string[] = [];
  for (let i = 0; i < 50000; i++) {
    const length = 1 + (next() % 8);
    let w = "";
    for (let j = 0; j < length; j++) w += String.fromCharCode(97 + (next() % 3));
    words.push(w);
  }
  const t = build(words);
  const distinct = new Set(words);
  if (t.countWithPrefix("") !== distinct.size) return false;
  const top = ["a", "b", "c"].reduce((sum, p) => sum + t.countWithPrefix(p), 0);
  if (top !== distinct.size) return false;
  let found = 0;
  for (let i = 0; i < 50000; i++) {
    if (t.search(words[i]) && t.startsWith(words[i])) found++;
  }
  return found === 50000;
});
```

Tahlil: har tugunda `pass` bu tugundan o'tgan turli so'zlar sonini saqlaydi, shuning uchun `countWithPrefix` prefiks tugunigacha O(L) yurib `pass` ni qaytaradi. Takror so'zni hisoblamaslik uchun insert avval `search` bilan tekshiradi. Set bilan startsWith yozish mumkin, lekin har so'rovda butun lug'atni aylanish O(n * L): bu testning oxirgi qismida sekin ishlaydi.

## Qachon qo'llamaslik kerak

- **Faqat aniq qidiruv kerak bo'lsa.** `Set<string>` yoki `Map` o'rtacha O(L) (hash narxi) va ancha kam xotira beradi. Prefiks, tartib yoki wildcard kerak bo'lmasa trie ortiqcha.
- **Xotira tor bo'lsa.** Har belgi uchun tugun obyekti JavaScript'da bir necha o'nlab bayt (Map bilan ko'proq). Bunday holda saralangan massiv va binary search yoki compressed trie yaxshiroq.
- **Lug'at kam o'zgaradigan va prefiks so'rovlari kam bo'lsa.** Saralangan massiv va ikkita binary search prefiks oralig'ini beradi (28-dars): oddiy va xotira jihatidan zich.
- **Qisman moslik, xato bilan qidiruv.** Fuzzy qidiruv (edit distance, 72-dars) trie bilan birga ishlatilishi mumkin, lekin trie o'zi bunga yetmaydi. To'liq matnli qidiruv uchun inverted index ishlatiladi.
- **Kalitlar uzun va kam umumiy prefiksli bo'lsa.** URL'lar yoki UUID kabi kalitlarda tugunlar soni belgilar soniga yaqin, tejash yo'q. Hash table sodda va tez.

## Intervyuda

Trie tanib olish belgilari: "prefiks bilan boshlanadigan so'zlar", "autocomplete", "lug'at", "so'zlar to'plamida bir vaqtda ko'p qidirish", "eng uzun umumiy prefiks", "XOR maksimal" (bit trie). Odatiy variantlar: `Trie` klassini yozish (insert, search, startsWith), wildcard bilan qidiruv, so'zlar ro'yxatidan grid'da so'zlarni topish (trie bilan backtracking, 34-36-darslar g'oyasi), eng uzun umumiy prefiks, prefiks bo'yicha eng ko'p uchraydigan so'zlar.

Masala nomlari: "Implement Trie (Prefix Tree)", "Design Add and Search Words Data Structure", "Word Search II", "Replace Words", "Longest Word in Dictionary", "Maximum XOR of Two Numbers in an Array", "Map Sum Pairs".

Ko'p qilinadigan xatolar: `end` belgisini unutish (har prefiks so'z deb hisoblanadi), takror so'zni ikki marta sanash, o'chirishda bolali tugunni kesib yuborish, obyekt bilan ishlaganda `__proto__` kabi kalitlar, murakkablikni O(n) deb aytish (to'g'risi O(L) so'rov uchun, O(jami belgilar) qurish uchun). Murakkablikni aytganda L va n ni ajrating; xotirani ham (tugunlar soni, bolalar ko'rinishi) eslang.

## Xulosa

- Trie har belgi bir qirra bo'lgan daraxt: ildizdan tugungacha yo'l prefiksni beradi, umumiy prefikslar umumiy tugunlardan o'tadi.
- insert, search va startsWith O(L), lug'at hajmi n ga bog'liq emas. `end` belgisi to'liq so'zni oddiy prefiksdan ajratadi.
- Prefiks bo'yicha so'zlarni chiqarish: prefiks tugunidan DFS; bolalarni saralab yursak natija leksikografik tartibda.
- Bolalarni massivda saqlash tez, lekin xotira ko'p va siyrak; Map xotirani tugunlar soniga mutanosib qiladi. Eng yomon holatda tugunlar soni jami belgilar soniga teng.
- O'chirishda avval `end` olinadi, keyin faqat bolasi yo'q va boshqa so'zga kerak bo'lmagan tugunlar pastdan yuqoriga kesiladi. Wildcard (`.`) qidiruvi hamma bolalarga rekursiv tushadi.
- Faqat aniq qidiruv, kichik lug'at yoki tor xotirada Set, Map yoki saralangan massiv trie'dan yaxshi.
