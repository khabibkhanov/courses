---
n: 63
slug: bipartite
title: "Bipartite graflar"
summary: "Tugunlarni ikki guruhga bo'lish: 2-ranglash (BFS/DFS), bipartite graf va toq sikl o'rtasidagi teorema isboti bilan, toq siklni topish, bog'lanmagan graflar, ranglashlar sonini sanash va bipartite graflarda maksimal juftlashtirish (Kuhn algoritmi)."
duration: 50
sources:
  - id: clrs
    note: "Graflar bobining mashqlari va BFS bobi: bipartite grafni BFS bilan tekshirish; maksimal bipartite matching va oqim bilan aloqasi"
  - id: cp-algo
    note: "Bipartite tekshiruv maqolasi (2-ranglash) va Kuhn algoritmi maqolasi (maksimal juftlashtirish)"
  - id: skiena
    note: "Graf aylanish (BFS va DFS) bo'limi: grafni ikki rangga bo'yash orqali bipartite tekshiruv"
quiz:
  - q: "Quyidagi graflardan qaysi biri bipartite EMAS?"
    options:
      - "6 tugunli sikl (tugunlar ketma-ket bog'langan)"
      - "To'rt tugunli yo'l"
      - "Har bir tugun markazga ulangan yulduz (hub)"
      - "5 tugunli sikl"
    answer: 3
    explain: "Bipartite graf toq uzunlikdagi sikl saqlamaydi. 5 tugunli sikl toq (uzunlik 5), uni ranglashga urinsak: A=0, B=1, C=0, D=1, E=0, lekin E va A qo'shni va ikkalasi 0. 6 tugunli sikl juft, yo'l va yulduz esa daraxt, daraxt har doim bipartite."
  - q: "BFS bilan 2-ranglashda tugun u (rangi 0) ning qo'shnisi v ham rang 0 ekan. Bu nimani bildiradi?"
    options:
      - "Graf bipartite emas: unda toq uzunlikdagi sikl mavjud"
      - "BFS xato yozilgan: u qo'shnilarga bir xil rang bermaydi"
      - "v ni 1 ga qayta bo'yash kerak, so'ng graf bipartite"
      - "Graf bog'lanmagan: u va v boshqa-boshqa komponentda"
    answer: 0
    explain: "BFS'da rang tugunning daraxt chuqurligi juftligiga teng. u va v ning chuqurligi bir xil juftlikda, ularning umumiy ajdodigacha masofalari ham bir xil juftlikda, demak daraxt yo'llari va (u, v) qirrasi birgalikda toq uzunlikdagi sikl. Qayta bo'yash yordam bermaydi: rang u dan v ga majburiy qilib uzatilgan."
  - q: "Bipartite tekshiruvining vaqt murakkabligi qancha va nega?"
    options:
      - "O(V^2): har bir tugun juftining ranglari alohida tekshirib chiqiladi"
      - "O(2^V): tugunlarni ikki rangga bo'yashning hamma varianti sinab ko'riladi"
      - "O(V * E): rang mos kelishi uchun har bir tugundan alohida BFS qilinadi"
      - "O(V + E): rang majburiy uzatiladi, har tugun va qirra ko'riladi"
    answer: 3
    explain: "Sodda yechim 2^V ranglashni sinar edi. Kuzatish: bitta tugun rangi berilsa, bog'langan komponentdagi hammasining rangi majburiy aniqlanadi (qo'shni qarama-qarshi bo'ladi). Shuning uchun faqat tekshirish qoladi: BFS/DFS O(V + E). O(V * E) har tugundan alohida BFS'ga to'g'ri keladi, bunga hojat yo'q."
  - q: "Ranglash faqat 0-tugundan BFS bilan boshlansa va qolgan tugunlar uchun hech narsa qilinmasa, qaysi kirishda xato javob chiqadi?"
    options:
      - "Bog'langan va ichida toq uzunlikdagi sikli bor graf"
      - "Toq sikli 0 turgan komponentdan tashqaridagi graf"
      - "Ildizi 0 bo'lmagan, chuqur va shoxlangan daraxt"
      - "Qirrasi umuman yo'q, tugunlardan iborat bo'sh graf"
    answer: 1
    explain: "BFS faqat 0-tugun komponentini ko'radi. Boshqa komponentdagi toq sikl e'tibordan chetda qoladi va 'bipartite' deb noto'g'ri javob chiqadi. Hamma tugun uchun, ranglanmaganlardan yangi BFS boshlash kerak. Bog'langan graf va daraxtda bitta BFS yetadi, qirrasiz grafda esa javob (bipartite) to'g'ri."
  - q: "n ta tugunli bipartite grafda c ta bog'langan komponent bor (izolyatsiyalangan tugun ham komponent). Nechta to'g'ri 2-ranglash bor (ranglar 0 va 1, qo'shnilar farqli)?"
    options:
      - "2"
      - "2^n"
      - "2^c"
      - "c!"
    answer: 2
    explain: "Har komponentda bitta tugun rangini tanlasak, qolgani majburiy. Komponentlar mustaqil, shuning uchun har birida 2 ta tanlov: 2^c. Bog'langan graf uchun c = 1 va javob 2. Izolyatsiyalangan tugun alohida komponent va u ham ikkita rang olishi mumkin."
  - q: "Bipartite graf (chap: ishchilar, o'ng: vazifalar). Kuhn algoritmida yangi ishchi uchun vazifa band bo'lsa nima qilinadi?"
    options:
      - "Ishchi tashlab ketiladi: band vazifa boshqa ko'rib chiqilmaydi"
      - "Egasini boshqaga ko'chirib ko'riladi (augmenting path)"
      - "Vazifa egasidan tortib olinadi va eski egasi vazifasiz qoladi"
      - "Hamma juftlik bekor qilinib, juftlashtirish noldan boshlanadi"
    answer: 1
    explain: "Augmenting path: yangi ishchi -> band vazifa -> uning egasi -> egasi uchun boshqa vazifa -> ... bo'sh vazifagacha. Zanjir bo'ylab hammani siljitsak juftlashtirish kattaligi 1 ga oshadi, avvalgi juftlar saqlanib qoladi (faqat qayta taqsimlanadi). Tashlab ketish yoki tortib olish maksimal natijani kafolatlamaydi."
task:
  title: "To'g'ri ikki ranglashlar soni"
  prompt: |
    n ta tugun (0 dan n - 1 gacha) va yo'naltirilmagan qirralar `edges` berilgan. Har tugunga 0 yoki 1 rang berish kerak, shunda har qirraning ikki uchi turli rangda bo'lsin. Bunday to'g'ri ranglashlar sonini 1 000 000 007 moduli bo'yicha qaytaradigan `countColorings(n, edges)` funksiyasini yozing. To'g'ri ranglash bo'lmasa `0` qaytaring.

    Izolyatsiyalangan tugun (qirrasi yo'q) ham ikkala rangni olishi mumkin. O'z-o'ziga qirra (u = v) ranglashni imkonsiz qiladi. Parallel qirralar bo'lishi mumkin.

    Diqqat: faqat 0-tugundan boshlab tekshirish yetmaydi (boshqa komponentlar ham bor). Starter shunday qiladi.

    Cheklovlar: 1 <= n <= 100 000, 0 <= edges.length <= 200 000.

    Misollar:
    - n = 4, edges = [[0,1],[1,2],[2,3]] -> `2` (yo'l: bitta komponent)
    - n = 5, edges = [] -> `32` (5 ta izolyatsiyalangan tugun, 2^5)
    - n = 5, edges = [[0,1],[2,3],[3,4],[4,2]] -> `0` (2-3-4 uchburchak)
    - n = 4, edges = [[0,1],[2,3]] -> `4` (ikki komponent)
  lang: ts
  starter: |
    function countColorings(n: number, edges: [number, number][]): number {
      const MOD = 1_000_000_007;
      const adj: number[][] = Array.from({ length: n }, () => []);
      for (const [u, v] of edges) {
        adj[u].push(v);
        adj[v].push(u);
      }
      // Faqat 0-tugun komponentini tekshiradi
      const color: number[] = new Array(n).fill(-1);
      color[0] = 0;
      const queue = [0];
      for (let head = 0; head < queue.length; head++) {
        const u = queue[head];
        for (const v of adj[u]) {
          if (color[v] === -1) {
            color[v] = 1 - color[u];
            queue.push(v);
          } else if (color[v] === color[u]) {
            return 0;
          }
        }
      }
      return 2 % MOD;
    }

    console.log(countColorings(4, [[0, 1], [2, 3]]));
  solution: |
    function countColorings(n: number, edges: [number, number][]): number {
      const MOD = 1_000_000_007;
      const adj: number[][] = Array.from({ length: n }, () => []);
      for (const [u, v] of edges) {
        adj[u].push(v);
        adj[v].push(u);
      }
      const color: number[] = new Array(n).fill(-1);
      let components = 0;
      for (let start = 0; start < n; start++) {
        if (color[start] !== -1) continue;
        components++;
        color[start] = 0;
        const queue = [start];
        for (let head = 0; head < queue.length; head++) {
          const u = queue[head];
          for (const v of adj[u]) {
            if (color[v] === -1) {
              color[v] = 1 - color[u];
              queue.push(v);
            } else if (color[v] === color[u]) {
              return 0; // toq sikl yoki o'z-o'ziga qirra
            }
          }
        }
      }
      // Har komponentda 2 ta tanlov
      let result = 1;
      for (let i = 0; i < components; i++) result = (result * 2) % MOD;
      return result;
    }

    console.log(countColorings(4, [[0, 1], [2, 3]]));
  solutionNotes: |
    - G'oya: har komponentda bitta tugun rangini tanlasak, qolgani majburiy. Komponentlar mustaqil, shuning uchun to'g'ri ranglashlar soni 2^c (c - komponentlar soni), agar hech bir komponentda ziddiyat bo'lmasa.
    - Ziddiyat: BFS paytida qo'shni tugun xuddi shu rangda bo'lsa, graf bipartite emas, javob 0. O'z-o'ziga qirra u = v da `color[v] === color[u]` ni beradi.
    - Hamma tugun uchun, rangsizlardan yangi BFS boshlanadi, shu bilan komponentlar sanaladi.
    - Murakkablik: vaqt O(V + E), xotira O(V + E). 2^c ni modulda ko'paytirib hisoblaymiz (c 100 000 gacha, oraliq qiymatlar 2^53 dan kichik).
    - Starter xatosi: faqat 0-tugun komponentini tekshiradi: boshqa komponentlardagi toq sikl ko'rinmaydi va javob doim 2 bo'ladi.
  checklist:
    - "Hamma komponent uchun BFS/DFS ishga tushiriladi"
    - "Toq sikl topilsa 0 qaytadi"
    - "Izolyatsiyalangan tugun alohida komponent hisoblanadi"
    - "O'z-o'ziga qirra javobni 0 qiladi"
    - "Javob 1 000 000 007 moduli bo'yicha"
---

## Muammo

Konferensiyada 12 ta ma'ruza ikki zalda o'tadi. Ba'zi ma'ruzalarni bir vaqtda o'tkazib bo'lmaydi: ular bir xil auditoriyani jalb qiladi yoki bir ma'ruzachi ikkalasida ham so'zlaydi (juftliklar ro'yxati beriladi). Vazifa: ma'ruzalarni ikki zalga shunday taqsimlash kerakki, ziddiyatli juftlik bir zalga tushmasin. Bu mumkinmi?

Graf tilida: ma'ruza - tugun, ziddiyat - qirra. Tugunlarni ikki guruhga bo'lib, har qirraning uchlari turli guruhga tushishi kerak. Bunday graf **bipartite** (ikki qismli) deyiladi.

Sodda yechim: barcha 2^n bo'linishni sinash. Tekshiruv har bo'linish uchun O(E):

```ts run
// Sodda tekshiruv: hamma 2^n bo'linish bo'yicha
function bruteForce(n: number, edges: [number, number][]): boolean {
  for (let mask = 0; mask < 1 << n; mask++) {
    let ok = true;
    for (const [u, v] of edges) {
      if (((mask >> u) & 1) === ((mask >> v) & 1)) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}

const square: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0]];
const triangle: [number, number][] = [[0, 1], [1, 2], [2, 0]];
console.log("kvadrat:", bruteForce(4, square));
console.log("uchburchak:", bruteForce(3, triangle));
for (const n of [12, 20, 30, 40]) console.log(`n=${n}: bo'linishlar soni ${2 ** n}`);
```

```text
kvadrat: true
uchburchak: false
n=12: bo'linishlar soni 4096
n=20: bo'linishlar soni 1048576
n=30: bo'linishlar soni 1073741824
n=40: bo'linishlar soni 1099511627776
```

n = 12 da 4096 ta bo'linish arzimas, lekin n = 30 da bir milliarddan oshadi, n = 40 da trillion. Kvadrat bipartite (0, 2 bir zalda, 1, 3 ikkinchisida), uchburchak esa yo'q: uchtasi ham bir-biri bilan ziddiyatli, ikki zalga sig'maydi. Bu kuzatuv yechimning kaliti.

## Asosiy g'oya

### Rang majburiy uzatiladi

Bitta tugunni zal 0 ga qo'ysak, uning hamma qo'shnisi zal 1 da bo'lishi **shart**. Ularning qo'shnilari yana zal 0 da va hokazo. Bog'langan komponentda bitta tugun rangi tanlansa, qolgan hammasining rangi majburiy aniqlanadi. Tanlov yo'q, 2^n sinashga hojat yo'q. Qoladigan ish: majburiy ranglashda ziddiyat chiqadimi (ikki qo'shni bir xil rangga tushadimi) tekshirish.

Bu BFS (53-dars) yoki DFS (54-dars) bilan qilinadi:

1. Rangsiz tugun s ni tanlaymiz, rang 0 beramiz, navbatga qo'yamiz.
2. Navbatdan u ni olamiz. Har qo'shni v uchun: v rangsiz bo'lsa, `color[v] = 1 - color[u]` va navbatga qo'shamiz; v rangli bo'lib `color[v] === color[u]` bo'lsa, ziddiyat: graf bipartite emas.
3. Navbat bo'shaganda komponent tugaydi. Hali rangsiz tugun bo'lsa, undan yangi BFS boshlaymiz (bog'lanmagan graf).

Murakkablik: har tugun navbatga bir marta tushadi, har qirra ikki marta ko'riladi (har uchidan bir marta): **O(V + E)**. Xotira O(V + E).

### Nega ziddiyat bo'lsa bipartite emas

Teorema: graf bipartite **faqat va faqat** unda toq uzunlikdagi sikl bo'lmasa.

*Bipartite => toq sikl yo'q.* Sikl ichida tugunlar guruhlarni almashtirib turadi: har qirra bir guruhdan ikkinchisiga o'tadi. Sikl boshlangan joyiga qaytishi uchun juft sonli qirra bosish kerak. Demak sikl uzunligi juft.

*Toq sikl yo'q => BFS ranglash ziddiyatsiz.* BFS daraxtida tugun rangini chuqurlik juftligi (juft yoki toq) deb olamiz. Faraz qilaylik, qirra (u, v) uchlari bir xil rangda, ya'ni chuqurliklari bir xil juftlikda. Daraxtda u va v ning eng yaqin umumiy ajdodi w bo'lsin. u dan w gacha yo'l uzunligi du - dw, v dan w gacha dv - dw. du va dv bir xil juftlikda, shuning uchun bu ikkala uzunlikning yig'indisi juft. Unga (u, v) qirrasini qo'shsak, sikl uzunligi (du - dw) + (dv - dw) + 1 toq. Demak ziddiyat chiqsa toq sikl bor. Qarama-qarshi: toq sikl yo'q bo'lsa ziddiyat chiqmaydi, ranglash to'g'ri.

Teorema BFS'ga bog'liq emas: isbot ixtiyoriy spanning daraxt (masalan DFS daraxti) bilan ham shunday ishlaydi.

### Qo'lda bajarish

Besh tugunli graf: 0-1, 0-3, 1-2, 2-3, 3-4. 0-1-2-3 to'rtlik sikl (juft), 4 esa 3 ga osilib turibdi.

```mermaid
graph LR
    N0["0"] --- N1["1"]
    N1 --- N2["2"]
    N2 --- N3["3"]
    N3 --- N0
    N3 --- N4["4"]
```

```ts run
const n = 5;
const edges: [number, number][] = [[0, 1], [0, 3], [1, 2], [2, 3], [3, 4]];
const adj: number[][] = Array.from({ length: n }, () => []);
for (const [u, v] of edges) {
  adj[u].push(v);
  adj[v].push(u);
}

const color: number[] = new Array(n).fill(-1);
color[0] = 0;
const queue = [0];
console.log("boshlandi: tugun 0 rang 0");
for (let head = 0; head < queue.length; head++) {
  const u = queue[head];
  for (const v of adj[u]) {
    if (color[v] === -1) {
      color[v] = 1 - color[u];
      queue.push(v);
      console.log(`  ${u} -> ${v}: rangsiz edi, rang ${color[v]}`);
    } else if (color[v] === color[u]) {
      console.log(`  ${u} -> ${v}: ziddiyat!`);
    } else {
      console.log(`  ${u} -> ${v}: rang ${color[v]}, mos`);
    }
  }
}
console.log("ranglar:", JSON.stringify(color));
```

```text
boshlandi: tugun 0 rang 0
  0 -> 1: rangsiz edi, rang 1
  0 -> 3: rangsiz edi, rang 1
  1 -> 0: rang 0, mos
  1 -> 2: rangsiz edi, rang 0
  3 -> 0: rang 0, mos
  3 -> 2: rang 0, mos
  3 -> 4: rangsiz edi, rang 0
  2 -> 1: rang 1, mos
  2 -> 3: rang 1, mos
  4 -> 3: rang 1, mos
ranglar: [0,1,0,1,0]
```

0 ga rang 0 berildi. Uning qo'shnilari 1 va 3 rang 1 oldi. 1 dan 2 ga o'tilganda 2 rang 0 oldi. 3 ning qo'shnilari: 0 (rang 0, mos), 2 (rang 0, mos) va 4 (rang 0 oldi, chunki 3 rang 1). Hamma qirra turli rang juftliklarini bog'laydi: guruhlar {0, 2, 4} va {1, 3}. Agar 1-3 qirrasi qo'shilsa, ikkalasi ham rang 1 bo'lgani uchun ziddiyat chiqardi: 0-1-3 uchburchak.

## Chuqurroq: toq siklni ko'rsatish va boshqa nozik joylar

### Toq siklning o'zini topish

"Bipartite emas" deb javob berish ko'pincha yetmaydi: foydalanuvchiga qaysi ziddiyat sababini ko'rsatish kerak (qaysi uchta ma'ruza bir-biri bilan ziddiyatda). Buning uchun BFS paytida `parent` va `depth` saqlaymiz. Ziddiyat qirrasi (u, v) topilganda ikkala tugundan daraxt bo'ylab yuqoriga ko'tarilamiz: chuqurroq tomondan bir qadam yuqoriga, bir xil chuqurlikka kelgach ikkalasini birga ko'taramiz, umumiy ajdodga uchrashguncha. Yig'ilgan yo'llar va (u, v) qirrasi toq sikl beradi.

```ts run
type Result = { ok: true; color: number[] } | { ok: false; cycle: number[] };

function twoColor(n: number, edges: [number, number][]): Result {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }
  const color: number[] = new Array(n).fill(-1);
  const parent: number[] = new Array(n).fill(-1);
  const depth: number[] = new Array(n).fill(0);
  for (let start = 0; start < n; start++) {
    if (color[start] !== -1) continue;
    color[start] = 0;
    const queue = [start];
    for (let head = 0; head < queue.length; head++) {
      const u = queue[head];
      for (const v of adj[u]) {
        if (color[v] === -1) {
          color[v] = 1 - color[u];
          parent[v] = u;
          depth[v] = depth[u] + 1;
          queue.push(v);
        } else if (color[v] === color[u]) {
          // u va v dan umumiy ajdodgacha ko'tarilamiz
          const left: number[] = [];
          const right: number[] = [];
          let a = u;
          let b = v;
          while (depth[a] > depth[b]) {
            left.push(a);
            a = parent[a];
          }
          while (depth[b] > depth[a]) {
            right.push(b);
            b = parent[b];
          }
          while (a !== b) {
            left.push(a);
            right.push(b);
            a = parent[a];
            b = parent[b];
          }
          left.push(a); // umumiy ajdod
          return { ok: false, cycle: left.concat(right.reverse()) };
        }
      }
    }
  }
  return { ok: true, color };
}

const even = twoColor(6, [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5]]);
console.log(JSON.stringify(even));
const odd = twoColor(7, [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 4]]);
console.log(JSON.stringify(odd));
const second = twoColor(5, [[0, 1], [1, 2], [2, 0], [3, 4]]);
console.log(JSON.stringify(second));
```

```text
{"ok":true,"color":[0,1,0,1,0,1]}
{"ok":false,"cycle":[5,4,6]}
{"ok":false,"cycle":[1,0,2]}
```

Birinchi grafda ikki komponent (to'rtlik va bitta qirra), ikkalasi ham ranglanadi. Ikkinchi grafda 4-5-6 uchburchak (toq sikl), u 0-tugundan yetib bo'lmaydigan komponentda: javob sikl tugunlarini qaytaradi. Uchinchisida 0-1-2 uchburchak. Qaytgan ro'yxat sikl bo'ylab ketma-ket tugunlardir: umumiy ajdod, undan bir tomonga, so'ng ikkinchi tomondan qaytish. Uzunligi har doim toq.

### Boshqa nozik joylar

- **O'z-o'ziga qirra (u, u)** bipartite grafni buzadi: u o'ziga qo'shni bo'lib, `color[u] === color[u]`. Kod buni o'z-o'zidan ushlaydi.
- **Parallel qirralar** zarar qilmaydi (ikkalasi ham bir xil juftlikni bog'laydi).
- **Daraxt va o'rmon** har doim bipartite: sikl yo'q. Grid ham bipartite: katak (i, j) rangi (i + j) juftligi (55-dars).
- **Rekursiya chuqurligi.** DFS bilan ranglashda zanjir shaklidagi graf (n = 10^5) rekursiya stekini to'ldiradi. BFS yoki iterativ DFS xavfsiz.
- **Qirralar ketma-ket keladigan (online) holat.** Hamma qirra oldindan ma'lum bo'lmasa, DSU paritet bilan: har tugunning ota-onasiga nisbatan juftligini saqlaydi. Yangi qirra bir komponentda va bir xil juftlikda bo'lsa, toq sikl paydo bo'ldi (57-darsdagi DSU'ning kengaytmasi).

### Maksimal juftlashtirish (Kuhn algoritmi)

Bipartite graflarning eng mashhur qo'llanishi - **matching** (juftlashtirish): chap guruh (ishchilar) va o'ng guruh (vazifalar), qirra "ishchi bu vazifani bajara oladi". Har ishchiga ko'pi bilan bitta vazifa, har vazifaga ko'pi bilan bitta ishchi berilganda eng ko'p nechta juft tuzish mumkin?

Ochko'z usul (har ishchiga birinchi bo'sh vazifa) xato qiladi: dastlabki tanlov keyingi ishchini vazifasiz qoldirishi mumkin. Kuhn algoritmi: har ishchi u uchun vazifa qidiramiz. Qo'shnilarni ko'ramiz: vazifa bo'sh bo'lsa olamiz. Band bo'lsa, uning hozirgi egasini boshqa vazifaga ko'chirishga urinamiz (rekursiv). Ko'chsa, vazifa u ga o'tadi. Bunday zanjir (u -> vazifa -> ega -> uning boshqa vazifasi -> ...) **augmenting path** (kengaytiruvchi yo'l) deyiladi: juftlashtirish kattaligi 1 ga oshadi, avvalgi juftlar zanjir bo'ylab siljiydi.

Murakkablik: har ishchi uchun bitta DFS (har vazifa bu DFS da bir marta ko'riladi, `seen` massivi), u O(E) vaqt oladi, jami **O(V * E)**. To'g'rilik Berge teoremasiga tayanadi: juftlashtirish maksimal faqat va faqat uni kengaytiradigan augmenting path yo'q bo'lganda. Tezroq algoritmlar ham bor: Hopcroft-Karp O(E sqrt(V)), yoki bipartite matching'ni sig'imi 1 bo'lgan maksimal oqimga keltirish (65-dars).

```ts run
// adj[u] = ishchi u bajara oladigan vazifalar
function maxMatching(workers: number, tasks: number, adj: number[][]): { size: number; taskOwner: number[] } {
  const taskOwner: number[] = new Array(tasks).fill(-1);

  function tryAssign(u: number, seen: boolean[]): boolean {
    for (const t of adj[u]) {
      if (seen[t]) continue;
      seen[t] = true;
      if (taskOwner[t] === -1 || tryAssign(taskOwner[t], seen)) {
        taskOwner[t] = u;
        return true;
      }
    }
    return false;
  }

  let size = 0;
  for (let u = 0; u < workers; u++) {
    const seen: boolean[] = new Array(tasks).fill(false);
    const ok = tryAssign(u, seen);
    if (ok) size++;
    console.log(`ishchi ${u}: ${ok ? "vazifa topildi" : "vazifa yo'q"}, egalar ${JSON.stringify(taskOwner)}`);
  }
  return { size, taskOwner };
}

const adj = [[0, 1], [0], [1, 2], [2]];
const res = maxMatching(4, 3, adj);
console.log("maksimal juftlashtirish:", res.size);
```

```text
ishchi 0: vazifa topildi, egalar [0,-1,-1]
ishchi 1: vazifa topildi, egalar [1,0,-1]
ishchi 2: vazifa topildi, egalar [1,0,2]
ishchi 3: vazifa yo'q, egalar [1,0,2]
maksimal juftlashtirish: 3
```

0-ishchi 0-vazifani oldi. 1-ishchi faqat 0-vazifani bajaradi: u band, egasi (0-ishchi) boshqa vazifa topdi (1-vazifa) va ko'chdi, 1-ishchi 0-vazifani oldi (augmenting path). 2-ishchi uchun 1-vazifa band, egasi 0 ni ko'chirib bo'lmaydi, shuning uchun 2-vazifa olindi. 3-ishchi faqat 2-vazifani bajaradi: u band, 2-ishchi uni qo'yib 1-vazifaga o'tishga urinadi, lekin 1-vazifa egasi 0-ishchi, uning uchun 0-vazifa egasi 1-ishchi, 1-ishchining boshqa varianti yo'q: zanjir berk va 3-ishchi vazifasiz qoladi. Vazifalar 3 ta, shuning uchun 3 dan ortiq juft bo'lmaydi: javob 3.

## Misol: ranglar sonini sanash

Yuqorida ranglashni (`twoColor`, toq sikl bilan) va juftlashtirishni ko'rdik. Endi ranglashlarni sanaymiz: bu yerda komponentlar soni va "har komponentda 2 ta tanlov" g'oyasi ishlatiladi.

### Mashq: to'g'ri ranglashlar soni

Starter faqat 0-tugundan BFS qiladi. Boshqa komponentlarni ko'rmaydi: u yerdagi toq sikl va qo'shimcha komponentlar javobda hisobga olinmaydi.

```ts run
function countColorings(n: number, edges: [number, number][]): number {
  const MOD = 1_000_000_007;
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }
  // Faqat 0-tugun komponentini tekshiradi
  const color: number[] = new Array(n).fill(-1);
  color[0] = 0;
  const queue = [0];
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    for (const v of adj[u]) {
      if (color[v] === -1) {
        color[v] = 1 - color[u];
        queue.push(v);
      } else if (color[v] === color[u]) {
        return 0;
      }
    }
  }
  return 2 % MOD;
}

console.log(countColorings(4, [[0, 1], [2, 3]]));
```

```ts test
check("yo'l: bitta komponent", () => countColorings(4, [[0, 1], [1, 2], [2, 3]]) === 2);
check("qirrasiz graf: 2^n", () => countColorings(5, []) === 32);
check("ikkinchi komponentda uchburchak", () => countColorings(5, [[0, 1], [2, 3], [3, 4], [4, 2]]) === 0);
check("ikki komponent", () => countColorings(4, [[0, 1], [2, 3]]) === 4);
check("o'z-o'ziga qirra", () => countColorings(3, [[0, 1], [2, 2]]) === 0);
check("parallel qirralar", () => countColorings(2, [[0, 1], [0, 1], [1, 0]]) === 2);
check("bitta tugun", () => countColorings(1, []) === 2);
check("katta zanjir", () => {
  const n = 100000;
  const edges: [number, number][] = [];
  for (let i = 0; i + 1 < n; i++) edges.push([i, i + 1]);
  return countColorings(n, edges) === 2;
});
check("katta qirrasiz graf: modul", () => {
  const n = 100000;
  let expected = 1;
  for (let i = 0; i < n; i++) expected = (expected * 2) % 1_000_000_007;
  return countColorings(n, []) === expected;
});
```

## Qachon qo'llamaslik kerak

- **Uchta va undan ko'p guruhga bo'lish kerak.** k >= 3 rangli ranglash umuman olganda NP-to'liq masala; faqat 2 rang uchun chiziqli algoritm bor. Ikkitadan ko'p zal bo'lsa, boshqa usullar (backtracking, greedy evristika) kerak.
- **Tugunlarga rang berish emas, qirralarni guruhlash kerak.** Bu boshqa masala (edge coloring).
- **Juftlashtirish umumiy (bipartite bo'lmagan) grafda.** Kuhn algoritmi toq sikl bo'lsa to'g'ri ishlamaydi, umumiy graf uchun Edmonds'ning "blossom" algoritmi kerak (kursdan tashqarida).
- **Katta bipartite graflarda maksimal juftlashtirish.** Kuhn O(V * E): 10^5 tugun va 10^6 qirrada sekin. Hopcroft-Karp O(E sqrt(V)) yoki oqim (65-dars) yaxshiroq.
- **Vazn bor juftlashtirish.** Eng arzon yoki eng qimmat juftlashtirish (assignment problem) uchun Vengriya algoritmi yoki min-cost flow kerak, oddiy Kuhn faqat soni uchun.

## Intervyuda

Tanib olish belgilari: "ikki guruhga ajrating", "do'st/dushman", "ikki rangga bo'yang", "qo'shnilar turli bo'lsin", "juftlar", "sikl uzunligi toq/juft". Klassik masalalar: "Is Graph Bipartite?", "Possible Bipartition" (dislike juftliklari), "Maximum Number of ... Matching" turidagi vazifa-ishchi masalalari. Grid'da shaxmat tarzida bo'yash ham shu g'oya.

Ko'p qilinadigan xatolar: faqat 0-tugundan BFS boshlash (bog'lanmagan graf); `color[v] === color[u]` tekshiruvini unutib faqat "ranglanmaganmi" deb qarash; rangni global massivda saqlamay har komponentda qayta ishlatish natijasida eski qiymatlar bilan adashish; DFS rekursiyasi chuqur zanjirda stekni to'ldirishi; ikkitadan ko'p rang kerak bo'lganda ham shu usulni qo'llash. Intervyuchi "qanday isbotlaysiz" deb so'rasa: "toq sikl yo'q" teoremasi va BFS'dagi juftlik argumenti.

## Xulosa

- Graf bipartite, agar tugunlarni ikki guruhga shunday bo'lish mumkin bo'lsa, har qirra guruhlar orasida bo'lsin. Teorema: bipartite faqat va faqat toq sikl bo'lmaganda.
- Bog'langan komponentda bitta tugun rangi tanlangach, qolgani majburiy: BFS/DFS bilan O(V + E) da tekshiriladi, 2^V sinash kerak emas.
- Bog'lanmagan grafda har komponentdan alohida boshlash shart. To'g'ri ranglashlar soni 2^c (c - komponentlar soni).
- Ziddiyat qirrasi va daraxt yo'llari toq sikl beradi: uni parent va depth bilan tiklash mumkin.
- Bipartite graflarda maksimal juftlashtirish augmenting path bilan topiladi (Kuhn, O(V * E)); tezroq variantlar Hopcroft-Karp va oqim (65-dars).
- Grid, daraxt va o'rmon doim bipartite; uchta rangli ranglash esa qiyin masala.
