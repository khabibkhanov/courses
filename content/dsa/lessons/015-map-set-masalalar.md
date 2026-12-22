---
n: 15
slug: map-set-masalalar
title: "Map va Set bilan masalalar: sanash, guruhlash, two sum oilasi"
summary: "Map va Set bilan ishlaydigan uch asosiy naqsh: sanash (frequency map), guruhlash (kanonik kalit) va complement qidirish (two sum oilasi). Bir o'tishda ishlash invarianti, prefix sum va Map bilan berilgan yig'indili qism massivlarni sanash, kalit tanlash nozikliklari (SameValueZero, massiv kalit, ajratgich) va Map ning chegaralari."
duration: 55
sources:
  - id: mdn-map
    note: "Map sahifasi: insertion order bo'yicha iteratsiya, SameValueZero tengligi (NaN kalit bo'la oladi, 0 va -0 bir xil), obyekt kalitlar havola bo'yicha solishtiriladi, spetsifikatsiya o'rtacha sublinear kirish vaqtini talab qiladi"
  - id: tih
    note: "Hash table cheatsheet: massivni bir marta o'tib elementlarni hash qilish orqali chiziqli qidiruvni almashtirish (space-time tradeoff); intervyuda hash table amallari o'rtacha O(1) deb olinadi"
  - id: cph
    note: "Massiv ustida qism massiv yig'indilari bilan bog'liq masalalar va ularni prefix yig'indilar orqali chiziqli vaqtga tushirish g'oyasi (kitobdagi massiv tahlili bo'limlari)"
quiz:
  - q: "twoSumMap funksiyasida avval seen.set(nums[i], i), keyin seen.get(target - nums[i]) tartibida yozilsa, qaysi kirishda xato natija chiqadi?"
    options:
      - "nums = [3, 3], target = 6 da to'g'ri javob chiqadi, ammo nums = [1, 2], target = 3 da xato"
      - "nums = [3, 5], target = 6: bitta element o'zi bilan juftlanib [0, 0] qaytadi"
      - "Hech qaysi kirishda: tartib farq qilmaydi"
      - "Faqat bo'sh massivda"
    answer: 1
    explain: "Agar element avval map'ga yozilsa, keyingi get unga o'zini topadi: 3 + 3 = 6 bo'lgani uchun [3, 5] da i = 0 da juft o'zi bilan hosil bo'ladi. To'g'ri tartib: avval complement'ni qidirish, keyin joriy elementni yozish. Shunda map faqat i dan oldingi elementlarni saqlaydi va har bir indeks faqat bir marta ishlatiladi."
  - q: "Anagramlarni guruhlash uchun kalit sifatida satrning harflar yig'indisi (kodlar yig'indisi) ishlatilsa nima bo'ladi?"
    options:
      - "Natija to'g'ri, lekin katta n da yig'indini hisoblash sekinlashadi"
      - "Ayrim anagramlar harf tartibi sabab turli guruhlarga tushib qoladi"
      - "Anagram bo'lmagan so'zlar ham bir guruhga tushadi: 'ad' va 'bc'"
      - "Hech narsa: yig'indi tartibga bog'liq emas va har so'zga noyob"
    answer: 2
    explain: "Kalit anagramlar uchun bir xil bo'lishi va anagram bo'lmaganlar uchun har xil bo'lishi kerak. Kodlar yig'indisi birinchisini bajaradi, ikkinchisini bajarmaydi: 'ad' va 'bc' ning yig'indisi 197 (97 + 100 = 98 + 99). To'g'ri kalitlar: harflari saralangan satr yoki 26 ta harf soni (counts) ro'yxati."
  - q: "const m = new Map<number[], string>(); m.set([1, 2], 'a'); m.get([1, 2]) nima qaytaradi va nega?"
    options:
      - "'a': ikkala massivning elementlari va tartibi bir xil"
      - "'a': Map massiv kalitni avval satrga aylantirib saqlaydi"
      - "Xato tashlaydi: massiv o'zgaruvchan, u kalit bo'la olmaydi"
      - "undefined: ikkinchi [1, 2] boshqa obyekt, havola mos emas"
    answer: 3
    explain: "Map SameValueZero bilan ishlaydi: obyektlar uchun bu havola tengligi. Ikkita alohida massiv literal ikki xil obyekt. Juft yoki massivni kalit qilish kerak bo'lsa, uni satrga aylantiring, masalan `${a},${b}`. Ajratgichsiz yozilsa (1 va 11 ni '111' qilib) turli juftlar to'qnashadi."
  - q: "countSubarraysWithSum da freq map boshida {0: 1} bilan boshlanadi. Bu yozuv nima uchun kerak?"
    options:
      - "Boshidan boshlanuvchi qismlar sanalishi uchun (bo'sh prefiks)"
      - "Massiv bo'sh bo'lganda freq.get xato tashlamasligi uchun"
      - "Massivda nollar ko'p bo'lsa, ortiqcha hisobni kamaytirish uchun"
      - "Kod o'qilishi uchun: natijaga hech bir kirishda ta'sir qilmaydi"
    answer: 0
    explain: "Qism massiv i dan j gacha bo'lsa, uning yig'indisi prefix[j] - prefix[i] ga teng, bu yerda i = 0 uchun prefix[0] = 0 (bo'sh prefiks). Agar 0 ni map'ga solmasak, masalan [2, 1], k = 3 da butun massiv sanalmaydi: prefix = 3, kerakli 3 - 3 = 0 topilmaydi. Bu eng ko'p uchraydigan xato."
  - q: "n = 100 000 elementli massivda har bir element uchun ikkinchi massivdan (m = 100 000) 'bor-yo'qligini' includes bilan tekshiriladi. Qaysi o'zgartirish asimptotikani eng ko'p yaxshilaydi?"
    options:
      - "Ikkinchi massivni bir marta Set'ga solib, has chaqirish"
      - "includes o'rniga tezroq ishlaydigan indexOf'ni ishlatish"
      - "Birinchi massivni saralab, includes'ni o'zgarishsiz qoldirish"
      - "Ikkala massivni ham reverse qilib, oxiridan qidirish"
    answer: 0
    explain: "includes va indexOf ikkalasi chiziqli qidiradi, ularning farqi konstantada: umumiy O(n * m), ya'ni 10^10 amal. Set qurish O(m), har bir has o'rtacha O(1), jami O(n + m). Birinchi massivni saralash yoki reverse qilish ichki qidiruv narxiga ta'sir qilmaydi."
  - q: "Massivda yig'indisi k bo'lgan qism massivlar soni so'ralgan va sonlar manfiy bo'lishi mumkin. Nega two pointers (10-dars) bu yerda ishlamaydi, Map bilan prefix usuli esa ishlaydi?"
    options:
      - "Two pointers faqat saralangan massivda ishlaydi, Map esa massivni o'zi saralaydi"
      - "Aslida two pointers ham manfiy sonlarda to'g'ri ishlaydi, faqat sekinroq bo'ladi"
      - "Manfiy sonlarda oyna yig'indisi monoton emas, prefix usuli esa bunga tayanmaydi"
      - "Map kalit sifatida manfiy yig'indini musbatga aylantirib, monotonlikni tiklaydi"
    answer: 2
    explain: "Two pointers va sliding window oyna yig'indisi o'ng chegara o'sganda kamaymasligiga tayanadi. Manfiy sonlar bilan bu buziladi: kengaytirish yig'indini kamaytirishi mumkin, shuning uchun siljish qoidasi (yig'indi katta bo'lsa chapni suramiz) ishlamaydi. Prefix usuli esa faqat prefix[j] - prefix[i] = k tenglamasiga tayanadi va har bir j uchun mos i'larning sonini freq map'dan oladi."
task:
  title: "Yig'indisi k bo'lgan qism massivlar soni"
  prompt: |
    Butun sonlar massivi `nums` va butun `k` berilgan. Yig'indisi aynan `k` ga teng bo'lgan uzluksiz (ketma-ket) qism massivlar sonini qaytaring. Massivda manfiy sonlar va nollar bo'lishi mumkin; bir xil qiymatli lekin turli joylashgan qism massivlar alohida sanaladi.

    `countSubarraysWithSum(nums: number[], k: number): number` funksiyasini yozing. O(n) o'rtacha vaqtda ishlashi kerak.

    Cheklovlar: 0 <= nums.length <= 100000, |nums[i]| <= 1000, |k| <= 10^9. Yig'indilar xavfsiz butun sonlar doirasida.

    Misollar:
    - `countSubarraysWithSum([1, 1, 1], 2)` -> `2`
    - `countSubarraysWithSum([2, -1, 3, 1, 2], 3)` -> `3` ([-1, 3, 1], [3], [1, 2])
    - `countSubarraysWithSum([0, 0, 0], 0)` -> `6`
  lang: ts
  starter: |
    function countSubarraysWithSum(nums: number[], k: number): number {
      // Hozir faqat uzunligi 1 bo'lgan qism massivlarni sanaydi
      let count = 0;
      for (const x of nums) {
        if (x === k) count++;
      }
      return count;
    }

    console.log(countSubarraysWithSum([1, 1, 1], 2));
  solution: |
    function countSubarraysWithSum(nums: number[], k: number): number {
      const freq = new Map<number, number>();
      freq.set(0, 1);
      let prefix = 0;
      let count = 0;
      for (const x of nums) {
        prefix += x;
        count += freq.get(prefix - k) ?? 0;
        freq.set(prefix, (freq.get(prefix) ?? 0) + 1);
      }
      return count;
    }

    console.log(countSubarraysWithSum([1, 1, 1], 2));
  solutionNotes: |
    - G'oya: qism massiv (i, j] ning yig'indisi prefix[j] - prefix[i]. Har bir j uchun prefix[i] = prefix[j] - k bo'lgan i < j lar sonini topamiz. Ular soni freq map'da saqlanadi.
    - Tartib muhim: avval `freq.get(prefix - k)` ni o'qiymiz, keyin joriy prefix'ni yozamiz. Aks holda k = 0 da bo'sh qism massiv ham sanalib ketadi.
    - Boshlang'ich `freq.set(0, 1)` bo'sh prefiksni ifodalaydi, usiz boshidan boshlanuvchi qism massivlar sanalmaydi.
    - Murakkablik: vaqt O(n) o'rtacha (har bir Map amali o'rtacha O(1)), xotira O(n): eng ko'pi bilan n + 1 xil prefix.
    - Manfiy sonlar va nollar bilan ham to'g'ri: usul monotonlikka tayanmaydi, two pointers esa tayanadi.
  checklist:
    - "Bo'sh massivda 0 qaytadi"
    - "[0, 0, 0], k = 0 da 6 qaytadi (nollar ko'p)"
    - "Manfiy sonli kirishlarda qo'pol kuch bilan hisoblangan natijaga teng"
    - "Boshidan boshlanuvchi qism massivlar sanaladi ({0: 1} boshlang'ich)"
    - "n = 100000 da tez ishlaydi (O(n))"
---

## Muammo

Server log'ida 200 000 ta so'rov bor. Qaysi IP manzil eng ko'p murojaat qilgan? Ikkinchi vaziyat: kassadan o'tgan buyurtmalar ro'yxatida ikki buyurtmaning summasi aynan berilgan chekka teng bo'lgan juftni topish. Uchinchisi: so'zlar ro'yxatini harflari bir xil bo'lganlar bo'yicha guruhlash ("tola" va "alot" bir guruhda).

Uchala masalada ham birinchi fikr: ichma-ich sikl. Har bir elementni boshqa hamma element bilan solishtiramiz. n = 100 000 bo'lsa, juftlar soni n(n-1)/2 = 4 999 950 000: milliardlab amal. 3-darsda ko'rdikki, bu Theta(n^2).

Kuzatish: ichki sikl aslida "men izlayotgan narsa oldin uchraganmi?" degan savolga javob qidiryapti. Bu savolga hash table (14-dars) o'rtacha O(1) da javob beradi. Quyidagi kod ikkita usulni bir xil kirishda taqqoslaydi: yechim yo'q holat (eng yomon holat) uchun.

```ts run
function twoSumNaive(nums: number[], target: number): { found: number[] | null; steps: number } {
  let steps = 0;
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      steps++;
      if (nums[i] + nums[j] === target) return { found: [i, j], steps };
    }
  }
  return { found: null, steps };
}

function twoSumMap(nums: number[], target: number): { found: number[] | null; steps: number } {
  const seen = new Map<number, number>();
  let steps = 0;
  for (let i = 0; i < nums.length; i++) {
    steps++;
    const j = seen.get(target - nums[i]);
    if (j !== undefined) return { found: [j, i], steps };
    seen.set(nums[i], i);
  }
  return { found: null, steps };
}

console.log(JSON.stringify(twoSumNaive([2, 7, 11, 15], 9)), JSON.stringify(twoSumMap([2, 7, 11, 15], 9)));
for (const n of [1000, 2000, 4000]) {
  // Barcha sonlar juft, target toq: juft yo'q
  const nums = Array.from({ length: n }, (_, i) => 2 * i);
  console.log(`n=${n} naive=${twoSumNaive(nums, 1).steps} map=${twoSumMap(nums, 1).steps}`);
}
```

```text
{"found":[0,1],"steps":1} {"found":[0,1],"steps":2}
n=1000 naive=499500 map=1000
n=2000 naive=1999000 map=2000
n=4000 naive=7998000 map=4000
```

Naive usulda qadamlar to'rt baravar o'sdi (n ikki baravar oshganda), Map usulida ikki baravar. Bu darsda shu yondashuvning uch ko'rinishini o'rganamiz.

## Asosiy g'oya

Map (kalit -> qiymat) va Set (faqat kalit) uchta savolga javob beradi: "bu qiymat necha marta uchragan?", "bu qiymatga qaysi elementlar tegishli?", "menga kerak bo'lgan juft oldin uchraganmi?". Mos ravishda uch naqsh.

### Naqsh 1: sanash (frequency map)

Har bir elementni kalit qilib, hisobini qiymat sifatida saqlaymiz. Bitta o'tishda O(n):

```ts
const freq = new Map<string, number>();
for (const ip of ips) freq.set(ip, (freq.get(ip) ?? 0) + 1);
```

`get` kalit bo'lmasa `undefined` qaytaradi, `?? 0` esa uni nolga aylantiradi. Keyingi savollar (eng ko'p uchragani, bir marta uchraganlar, ikki marta uchraganlar) frequency map'dan tayyor javob oladi. Eng ko'p uchraganini topish uchun map'ni bir marta aylanish yetadi: jami O(n).

### Naqsh 2: guruhlash (kanonik kalit)

Guruhlash uchun har bir elementga "guruh kaliti" beramiz: bir guruhdagi elementlar uchun bir xil, boshqalar uchun har xil. Keyin `Map<kalit, ro'yxat>` ga yig'amiz. Anagramlar uchun kalit sifatida harflari saralangan satrni olish mumkin: "tola" va "alot" ikkalasi "alot" kalitini beradi. Boshqa variant: 26 harfning soni ro'yxati. Uzunligi L bo'lgan so'z uchun saralash O(L log L), sanash O(L + 26): uzun so'zlarda ikkinchisi tezroq. Kalit anagramlarni birlashtirishi va anagram bo'lmaganlarni ajratishi shart: harflar kodlari yig'indisi birinchisini bajaradi, ikkinchisini bajarmaydi ("ad" va "bc" bir xil yig'indi beradi).

### Naqsh 3: complement qidirish (two sum oilasi)

Masala: massivda x + y = target bo'lgan juftni toping. Brute force har juftni sinaydi: O(n^2). Kuzatish: biz x ni ko'rib turganimizda y = target - x ni aniq bilamiz. Demak masala "target - x oldin uchraganmi?" savoliga aylanadi. Shu savol uchun ko'rilgan elementlarni Map'da saqlaymiz (qiymat -> indeks).

Invariant: i-qadam boshida `seen` aynan nums[0..i-1] elementlarini saqlaydi. i-qadamda avval complement'ni qidiramiz, keyin joriy elementni yozamiz. Tartib muhim: aks holda nums = [3, 5], target = 6 da 3 o'zi bilan juftlanadi. Bu tartib bilan har bir indeks faqat bir marta ishlatiladi va takroriy qiymatlar ham to'g'ri ishlaydi ([3, 3], target 6: ikkinchi 3 ni ko'rganda map'da birinchi 3 bor).

Tuzilishi: n ta qadam, har birida bitta `get` va bitta `set`, o'rtacha O(1). Jami O(n) vaqt va O(n) xotira. Biz vaqtni xotiraga almashtirdik (3-darsdagi space-time tradeoff).

### Naqsh 3 davomi: prefix sum va Map

Two sum g'oyasi yig'indisi k bo'lgan qism massivlarni sanashga ham ko'chadi. 12-darsda ko'rdikki, qism massiv (i, j] yig'indisi prefix[j] - prefix[i]. Shart prefix[j] - prefix[i] = k, ya'ni prefix[i] = prefix[j] - k. Bu yana "complement": har bir j uchun prefix[j] - k qiymatiga teng oldingi prefix'lar nechta ekanini bilishimiz kerak. Ularning sonini frequency map beradi.

Qo'lda bajarilish: nums = [2, -1, 3, 1, 2], k = 3. Boshida freq = {0: 1} (bo'sh prefiks).

| qadam | x | prefix | kerak = prefix - k | freq[kerak] | count | freq (qadamdan keyin) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 2 | 2 | -1 | 0 | 0 | {0:1, 2:1} |
| 2 | -1 | 1 | -2 | 0 | 0 | {0:1, 2:1, 1:1} |
| 3 | 3 | 4 | 1 | 1 | 1 | {0:1, 2:1, 1:1, 4:1} |
| 4 | 1 | 5 | 2 | 1 | 2 | {0:1, 2:1, 1:1, 4:1, 5:1} |
| 5 | 2 | 7 | 4 | 1 | 3 | {0:1, 2:1, 1:1, 4:1, 5:1, 7:1} |

Natija 3: [3] (3-qadam), [-1, 3, 1] (4-qadam), [1, 2] (5-qadam). Manfiy son bor, lekin usul buni sezmaydi: u faqat tenglamaga tayanadi.

## Chuqurroq: kalit tanlash va chegaralar

### Map qanday solishtiradi

Map kalitlarni SameValueZero algoritmi bilan solishtiradi (MDN). Natijalari: `NaN` kalit sifatida o'ziga teng (garchi `NaN !== NaN`), `0` va `-0` bir kalit, obyektlar esa havola bo'yicha solishtiriladi. Shuning uchun `new Map().set([1, 2], "a").get([1, 2])` natijasi `undefined`: ikkinchi `[1, 2]` boshqa obyekt. Juft nuqta, `[x, y]` koordinata yoki massivni kalit qilish kerak bo'lsa, uni satrga aylantiramiz: `${x},${y}`. Ajratgich shart: ajratgichsiz (1, 11) va (11, 1) ikkalasi ham "111" bo'ladi.

### Map yoki oddiy obyekt

Oddiy obyekt ham kalit-qiymat saqlaydi, lekin kalitlari satr yoki Symbol bo'lishi kerak: son 1 kalit sifatida "1" ga aylanadi. Merosga olingan nomlar (`toString`, `constructor`) tasodifan "mavjud kalit" bo'lib chiqishi mumkin. Map'da bunday muammolar yo'q, o'lchamini `size` beradi va iteratsiya kalitlarning kiritilish tartibida bo'ladi. Shu sababli sanash va guruhlashda `Map` ni tanlang.

### Murakkablik: "o'rtacha" nimani bildiradi

Spetsifikatsiya Map va Set uchun o'rtacha sublinear kirish vaqtini talab qiladi, V8 hash table ishlatadi (14-dars). Intervyuda `get`, `set`, `has` o'rtacha O(1) deb olinadi. Lekin bu kafolat emas: ko'p to'qnashuvda amal sekinlashadi, qayta o'lchash (rehash) ba'zi `set` chaqiruvlarini qimmatlashtiradi (5-darsdagi amortizatsiya). Xotira ham bepul emas: n elementli Map massivdan ancha ko'p joy oladi.

### Two sum variantlari

- **Indekslar yoki qiymatlar.** Indeks kerak bo'lsa map qiymati indeks, faqat "bor-yo'q" kerak bo'lsa Set yetadi.
- **Barcha juftlar soni.** Takrorlar bo'lsa freq map ishlatiladi: har bir x uchun hozirgacha ko'rilgan `target - x` sonini qo'shamiz.
- **Saralangan massiv.** Two pointers (10-dars) O(n) vaqt va O(1) xotirada ishlaydi; Map kerak emas.
- **Uchta son (3Sum).** Saralash va ichkarida two pointers: O(n^2). Map bilan ham yechiladi, lekin takrorlarni olib tashlash noqulay.
- **Manfiy sonlar bilan qism massiv.** Yuqorida ko'rdik: Map + prefix.

### Set va "ko'rilganmi" savoli

Set faqat a'zolikni biladi: dublikat borligini aniqlash, ikki ro'yxatning kesishmasi, "bu holat oldin bo'lganmi" (siklni tanish). Set'ga o'tish `includes` ning yashirin O(n) narxini (3-dars) o'rtacha O(1) ga almashtiradi.

## Misol: sanash, guruhlash va juftlar soni

```ts run
function topWord(words: string[]): { word: string; count: number } {
  const freq = new Map<string, number>();
  for (const w of words) freq.set(w, (freq.get(w) ?? 0) + 1);
  let best = { word: "", count: 0 };
  for (const [word, count] of freq) {
    if (count > best.count) best = { word, count };
  }
  return best;
}

function groupAnagrams(words: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const w of words) {
    const key = w.split("").sort().join("");
    const group = groups.get(key);
    if (group) group.push(w);
    else groups.set(key, [w]);
  }
  return [...groups.values()];
}

function countPairsWithSum(nums: number[], target: number): number {
  const seen = new Map<number, number>();
  let pairs = 0;
  for (const x of nums) {
    pairs += seen.get(target - x) ?? 0;
    seen.set(x, (seen.get(x) ?? 0) + 1);
  }
  return pairs;
}

console.log(JSON.stringify(topWord(["get", "post", "get", "put", "get", "post"])));
console.log(JSON.stringify(groupAnagrams(["tola", "olma", "alot", "mola", "lato", "ol"])));
console.log(countPairsWithSum([1, 5, 3, 3, 3, 5, 1], 6));
console.log(`${new Map<number, string>().set(NaN, "nan").get(NaN)} ${new Map().set([1, 2], "a").get([1, 2])}`);
```

```text
{"word":"get","count":3}
[["tola","alot","lato"],["olma","mola"],["ol"]]
7
nan undefined
```

Izoh. `topWord`: freq map'ni qurish O(n), eng kattasini topish map hajmiga O(u), bu yerda u - noyob so'zlar soni. `groupAnagrams`: har bir so'zda saralash O(L log L), jami O(n * L log L). Map guruhlarni kiritilish tartibida beradi: birinchi uchragan so'zning guruhi birinchi bo'ladi. `countPairsWithSum`: [1, 5, 3, 3, 3, 5, 1], target 6: ikkita 1 va ikkita 5 dan 2 * 2 = 4 juft, uchta 3 dan 3 juft (har ikkitasi), jami 7. Oxirgi qator Map ning `NaN` ni topishini va massiv kalit topilmasligini ko'rsatadi.

### Mashq: yig'indisi k bo'lgan qism massivlar soni

Yuqoridagi jadvaldagi usulni funksiyaga aylantiring. Starter faqat bir elementli qism massivlarni sanaydi.

```ts run
function countSubarraysWithSum(nums: number[], k: number): number {
  // Hozir faqat uzunligi 1 bo'lgan qism massivlarni sanaydi
  let count = 0;
  for (const x of nums) {
    if (x === k) count++;
  }
  return count;
}

console.log(countSubarraysWithSum([1, 1, 1], 2));
```

```ts test
function brute(nums: number[], k: number): number {
  let count = 0;
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) {
      sum += nums[j];
      if (sum === k) count++;
    }
  }
  return count;
}
check("bo'sh massiv", () => countSubarraysWithSum([], 0) === 0);
check("[1, 1, 1], k = 2", () => countSubarraysWithSum([1, 1, 1], 2) === 2);
check("manfiy son: [2, -1, 3, 1, 2], k = 3", () => countSubarraysWithSum([2, -1, 3, 1, 2], 3) === 3);
check("nollar: [0, 0, 0], k = 0", () => countSubarraysWithSum([0, 0, 0], 0) === 6);
check("boshidan boshlanuvchi: [2, 1], k = 3", () => countSubarraysWithSum([2, 1], 3) === 1);
check("tasodifiy kirishlar qo'pol kuch bilan bir xil", () => {
  let seed = 12345;
  const next = () => (seed = (seed * 48271) % 2147483647);
  for (let t = 0; t < 300; t++) {
    const len = next() % 12;
    const nums = Array.from({ length: len }, () => (next() % 7) - 3);
    const k = (next() % 7) - 3;
    if (countSubarraysWithSum(nums, k) !== brute(nums, k)) return false;
  }
  return true;
});
check("n = 100000, hammasi 1, k = 3", () => countSubarraysWithSum(new Array(100000).fill(1), 3) === 99998);
```

Tahlil: har bir qadamda `prefix - k` ni qidirib, keyin `prefix` ni yozamiz (tartib muhim: k = 0 da aks holda bo'sh qism massiv sanalardi). Boshlang'ich `{0: 1}` boshidan boshlanuvchi qism massivlarni beradi. n = 100000 va hammasi 1 bo'lganda k = 3 uchun n - 2 = 99998 ta qism massiv topiladi: har bir uzunligi 3 oyna.

## Qachon qo'llamaslik kerak

- **Massiv saralangan bo'lsa.** Two pointers O(1) xotira bilan ishlaydi, Map esa O(n) xotira oladi (10-dars).
- **Kalit oralig'i kichik va butun bo'lsa.** Qiymatlar 0 dan 25 gacha yoki 0 dan 1000 gacha bo'lsa, oddiy massiv Map'dan tezroq va ixchamroq: indeks kalitning o'zi.
- **Tartib muhim bo'lsa.** Map faqat kiritilish tartibini saqlaydi, kalit bo'yicha tartibni emas. "Eng kichik kalit" yoki "oraliqdagi kalitlar" kerak bo'lsa balanslangan daraxt yoki saralangan massiv kerak (43-dars).
- **Xotira tor bo'lsa.** Map har bir kalit uchun massivdagi elementdan ko'proq joy oladi (kalit, qiymat va hash table'ning bo'sh joylari). n juda katta bo'lsa, saralash va qo'shni elementlarni solishtirish xotirani tejaydi.
- **Kalit yaratish qimmat bo'lsa.** Har bir element uchun uzun satr kalit qurish (masalan, katta massivni `join`) O(L) narx qo'shadi va "o'rtacha O(1)" ni buzadi: haqiqiy narx kalit uzunligiga bog'liq.
- **Kirish kichik bo'lsa.** n = 20 da ichma-ich sikl ham tez va o'qishga osonroq.

## Intervyuda

Belgilar: "juft toping", "takrorlanuvchi borligini aniqlang", "guruhlang", "necha marta uchraydi", "qism massivlar soni". Savol "oldin uchraganmi?" yoki "necha marta?" shaklini olsa, Map yoki Set o'ylang.

Ko'p uchraydigan masalalar: "Two Sum", "Group Anagrams", "Subarray Sum Equals K", "Contains Duplicate", "Longest Consecutive Sequence" (Set bilan: faqat ketma-ketlik boshlanishidan sanaladi), "Valid Anagram", "Top K Frequent Elements" (freq map + heap, 48-dars).

Ko'p qilinadigan xatolar: elementni map'ga complement tekshirishdan oldin yozish; boshlang'ich `{0: 1}` ni unutish; massiv yoki obyektni kalit qilish; ajratgichsiz satr kalit; "O(1)" deganda "o'rtacha" ekanini aytmaslik; Map o'rniga massivda `includes` ishlatib yashirin O(n^2) hosil qilish. Aytish yaxshi: "xotira O(n), vaqt o'rtacha O(n); saralangan bo'lsa two pointers xotirani tejaydi".

## Xulosa

- Map va Set "men izlayotgan narsa oldin uchraganmi?" savoliga o'rtacha O(1) da javob beradi: ichki sikl bir qidiruvga aylanadi va O(n^2) O(n) ga tushadi, xotira hisobiga.
- Uch naqsh: sanash (frequency map), guruhlash (kanonik kalit) va complement qidirish (two sum oilasi).
- Two sum invarianti: i-qadam boshida map nums[0..i-1] ni saqlaydi; avval qidirish, keyin yozish.
- Qism massiv yig'indisi masalasi prefix[j] - k qidirishga keladi; freq map {0: 1} bilan boshlanadi va manfiy sonlarda ham ishlaydi.
- Map kalitlari SameValueZero bilan solishtiriladi: massiv va obyekt kalitlar havola bo'yicha, juftlar uchun ajratgichli satr kalit kerak.
- Tartib, oraliq so'rovlar yoki kichik butun kalit oralig'i kerak bo'lsa, boshqa tuzilma (daraxt, massiv, two pointers) yaxshiroq.
