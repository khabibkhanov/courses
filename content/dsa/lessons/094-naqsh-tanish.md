---
n: 94
slug: naqsh-tanish
title: "Naqshni tanib olish: masala shartidan texnikaga"
summary: "Masala shartidagi belgilar (saralangan kirish, qism massiv, k-chi element, barcha kombinatsiyalar, eng qisqa yo'l, eng kam son, n chegarasi) kursdagi qaysi texnikaga olib borishini ko'rsatuvchi amaliy xarita, darslar raqamlari bilan; har bir belgi uchun qisqa misol, texnikaning shartini tekshirish va chegaradan murakkablikni baholash."
duration: 50
sources:
  - id: tih
    note: "Coding interview techniques: ma'lumotlar tuzilmalari va marshrutlarni (hash map, graf, stack va queue, heap, trie; sorting, binary search, sliding window, two pointers, union find, BFS/DFS, topological sort) masalaga qo'llab ko'rish; algorithms cheatsheets: har mavzu uchun tanib olish belgilari va chekka holatlar"
  - id: cph
    note: "2-bob (Time complexity): kirish hajmidan kerakli murakkablikni baholash va murakkablik sinflari; 8-bob (Amortized analysis) two pointers tahlili uchun"
  - id: skiena
    note: "Algorithm Design Manual, dizayn texnikalari bo'yicha boblar: masalani ma'lum modelga (saralash, graf, DP, backtracking) keltirish g'oyasi"
quiz:
  - q: "'Massivning barcha qism to'plamlarini ko'rib chiqing', n <= 20. Qaysi texnika va nega?"
    options:
      - "Sliding window: har qism to'plam massivning ketma-ket bo'lagi bo'lib keladi"
      - "Binary search: qism to'plamlar ustida javob monoton bo'lgani uchun ishlaydi"
      - "Backtracking yoki bitmask: 2^20 ~ 10^6 holatni sanashga ulgursa bo'ladi"
      - "Dijkstra: har qism to'plam graf tuguni bo'lib, eng qisqa yo'l bilan topiladi"
    answer: 2
    explain: "n <= 20 eksponensial yechim belgisi: 2^20 = 1 048 576 ta qism to'plamni sanab chiqish mumkin (34 va 38-darslar). Sliding window faqat ketma-ket qism massivlarga mos (qism to'plam ixtiyoriy elementlardan). Binary search monoton javob so'raydi, Dijkstra esa graf va vaznlarni."
  - q: "Massivda manfiy sonlar bor, yig'indisi aynan k bo'lgan qism massivlar sonini topish kerak. Nega ikki pointerli sliding window ishlamaydi va nima mos?"
    options:
      - "Yig'indi monoton emas, chapni qachon surish noma'lum; prefix sum + map"
      - "Sliding window manfiy sonlarni qo'sha olmaydi; avval saralab, keyin oyna yuritish"
      - "Oyna ishlamaydi, chunki k manfiy bo'lishi mumkin; prefix massivda binary search"
      - "Oyna har qanday massivda ishlaydi, faqat chap pointerni k ga qarab surish kerak"
    answer: 0
    explain: "Sliding window oynani kengaytirganda yig'indi monoton oshishiga tayanadi (musbat sonlar). Manfiy son bo'lsa, yig'indi kamayishi mumkin va oynani qisqartirish qarori noto'g'ri. prefix[j] - prefix[i] = k ni hash map bilan sanash (12 va 15-darslar) monotonlikni talab qilmaydi."
  - q: "'Eng katta yukni minimal qiling' (minimize the maximum) turidagi masala ko'rinishi. Qaysi texnika birinchi navbatda sinab ko'riladi va uning sharti nima?"
    options:
      - "Segment tree; sharti: ko'p oraliq so'rovlari va yangilanishlar bo'lishi"
      - "Trie; sharti: kirish umumiy prefiksga ega satrlardan iborat bo'lishi"
      - "Union-find; sharti: elementlar guruhlarga birlashib, ajralmasligi"
      - "Javob bo'yicha binary search; sharti: mumkinlik xossasi monoton"
    answer: 3
    explain: "'Maksimumni minimallashtirish' va 'minimumni maksimallashtirish' javobning monotonligiga ishora: mumkinlik tekshiruvi (yes/no) oson bo'lsa, javob bo'yicha binary search (29-dars). Shart: mumkinlik monoton bo'lishi, aks holda ikkiga bo'lish noto'g'ri tomonni tashlaydi."
  - q: "n = 100 000 va vaqt 1 soniya. Sizning g'oyangiz ichma-ich ikki sikl (n^2). Nima qilasiz?"
    options:
      - "Davom etaman: 10^10 ta sodda amal bir soniyaga bemalol sig'adi"
      - "Boshqa g'oya izlayman: 10^10 amal chegaradan 100 marta ko'p"
      - "Tezroq tilga o'taman: C++ ga o'tish 100 baravar farqni yopadi"
      - "Kirishni qisqartiraman: n ning bir qismini ko'rib chiqish yetarli"
    answer: 1
    explain: "n^2 = 10^10, o'quv qoidasidagi soniyaga 10^8 sodda amaldan 100 baravar ko'p. n log n ~ 1.7 * 10^6 va n = 10^5 esa sig'adi. Chegara g'oyani almashtirish kerakligini aytadi: sort, hash, two pointers, heap kabi texnikalar. Tilni almashtirish 100 baravar farqni yopmaydi."
  - q: "Grid'da A nuqtadan B nuqtaga minimal qadamlar soni so'ralgan, har bir qadam bir xil narx. Qaysi texnika?"
    options:
      - "Dijkstra: eng qisqa yo'l uchun doim heap kerak"
      - "DFS: maqsadga chuqur yurib tezroq yetib boradi"
      - "BFS: vaznsiz graf, har qadamning narxi bir xil"
      - "Bellman-Ford: grid'da sikllar ko'p bo'ladi"
    answer: 2
    explain: "Barcha qirralar bir xil narxli bo'lsa, BFS qatlam-qatlam kengayadi va birinchi uchragan masofa eng qisqa (53 va 55-darslar). Dijkstra ishlaydi, lekin ortiqcha (heap kerak). DFS eng qisqa yo'lni kafolatlamaydi. Bellman-Ford manfiy vaznlar uchun."
  - q: "'Eng ko'p uchraydigan k ta so'zni toping'. Belgilarni qaysi tartibda qo'llaysiz?"
    options:
      - "Avval hash map bilan sanash, keyin top-k"
      - "Avval trie qurish, keyin DP bilan tanlash"
      - "Avval binary search, keyin union-find"
      - "Backtracking bilan barcha k likni sinash"
    answer: 0
    explain: "'Eng ko'p uchraydigan' sanashni bildiradi (hash map, 15-dars), 'k ta eng...' top-k belgisi (heap, 48-dars, yoki saralash). Handbook ham hash map'ni eng ko'p uchraydigan tuzilma sifatida birinchi sinashni tavsiya qiladi. Backtracking bu yerda 'barcha kombinatsiyalar' belgisi bo'lmagani uchun ortiqcha."
task:
  title: "Yig'indisi kamida target bo'lgan eng qisqa qism massiv"
  prompt: |
    Musbat butun sonlardan iborat `nums` massivi va `target` berilgan. `minSubarrayLen(nums, target)` funksiyasi yig'indisi kamida `target` bo'lgan eng qisqa **ketma-ket** qism massivning uzunligini qaytarsin. Bunday qism massiv bo'lmasa 0.

    Belgilar: "ketma-ket qism massiv", "eng qisqa", barcha sonlar musbat (oyna kengayganda yig'indi faqat oshadi) va n katta.

    Cheklovlar: 0 <= nums.length <= 100000, 1 <= nums[i] <= 10000, 1 <= target <= 10^9. Vaqt: O(n).

    Misollar:
    - `minSubarrayLen([2, 3, 1, 2, 4, 3], 7)` -> `2` ([4, 3])
    - `minSubarrayLen([1, 1, 1], 10)` -> `0`
    - `minSubarrayLen([1, 4, 4], 4)` -> `1`
  lang: ts
  starter: |
    function minSubarrayLen(nums: number[], target: number): number {
      // Faqat boshidan boshlanuvchi qism massivlarni tekshiradi
      let sum = 0;
      for (let i = 0; i < nums.length; i++) {
        sum += nums[i];
        if (sum >= target) return i + 1;
      }
      return 0;
    }

    console.log(minSubarrayLen([2, 3, 1, 2, 4, 3], 7));
  solution: |
    function minSubarrayLen(nums: number[], target: number): number {
      let best = 0;
      let left = 0;
      let windowSum = 0;
      for (let right = 0; right < nums.length; right++) {
        windowSum += nums[right];
        while (windowSum >= target) {
          const length = right - left + 1;
          if (best === 0 || length < best) best = length;
          windowSum -= nums[left];
          left++;
        }
      }
      return best;
    }

    console.log(minSubarrayLen([2, 3, 1, 2, 4, 3], 7));
  solutionNotes: |
    - Belgi: musbat sonlar va ketma-ket qism massiv. O'ng chegarani siljitib yig'indini oshiramiz; yig'indi target ga yetgach, chap chegarani siljitib oynani imkon qadar qisqartiramiz va har qadamda eng yaxshi uzunlikni yangilaymiz.
    - To'g'rilik: sonlar musbat bo'lgani uchun oynaga element qo'shish yig'indini oshiradi, chiqarish kamaytiradi. Shuning uchun har bir right uchun eng qisqa mos oynaning chap chegarasi left bilan birga faqat o'ngga siljiydi.
    - Murakkablik: left ham, right ham ko'pi bilan n marta siljiydi, vaqt O(n), xotira O(1). Brute force O(n^2) (yoki prefix + binary search bilan O(n log n)).
    - Nozik joylar: javob yo'q bo'lsa 0; bitta element yetarli bo'lsa 1; manfiy sonlar bo'lsa bu usul ishlamaydi (prefix sum yondashuvi kerak).
  checklist:
    - "[2, 3, 1, 2, 4, 3] va target 7 uchun 2 qaytadi"
    - "Mos qism massiv yo'q bo'lsa va massiv bo'sh bo'lsa 0 qaytadi"
    - "Bitta element yetarli bo'lganda 1 qaytadi"
    - "100000 elementli kirishda O(n) da ishlaydi"
---

## Muammo

Masala shartini o'qidingiz va boshingiz qotdi. Qayerdan boshlash kerak? Sizda 90 ta darslik asbob bor, lekin ularning qaysi biri bu masalaga mos kelishi noma'lum. Tajribali yechuvchilar masalani "yechmaydi", ular uni tanib oladilar: shart ichida texnikaga ishora qiladigan belgilarni topadilar.

Bu dars xarita beradi. Masala shartining uchta qatlami bor:

1. **Kirish tuzilmasi:** saralangan massiv, satr, daraxt, graf, intervallar, grid.
2. **So'rov so'zi:** "k-chi", "eng kam son", "barcha kombinatsiyalar", "eng qisqa yo'l", "nechta usul bilan".
3. **Cheklovlar:** n <= 20, n <= 10^5, qiymat <= 10^9. Cheklov texnikani cheklaydi.

Eng arzon qatlam uchinchisi: cheklovdan kerakli murakkablikni oldindan aytib berish mumkin. O'quv qoidasi sifatida soniyada 10^8 ta sodda amal sig'adi deb olamiz (aniq son mashina va tilga bog'liq). Competitive Programmer's Handbook ham kirish hajmidan kerakli murakkablikni baholashni shu usulda o'rgatadi. Hisoblab ko'ramiz:

```ts run
const BUDGET = 100_000_000;

function operations(name: string, n: number): number {
  if (name === "log n") return Math.log2(n);
  if (name === "n") return n;
  if (name === "n log n") return n * Math.log2(n);
  if (name === "n^2") return n * n;
  if (name === "n^3") return n * n * n;
  if (name === "2^n") return n > 60 ? Infinity : 2 ** n;
  return Infinity; // n!
}

const classes = ["log n", "n", "n log n", "n^2", "n^3", "2^n"];
for (const n of [10, 20, 1000, 100000, 1000000000]) {
  const ok = classes.filter((name) => operations(name, n) <= BUDGET);
  console.log(`n=${n} sig'adi: ${ok.join(", ")}`);
}
```

```text
n=10 sig'adi: log n, n, n log n, n^2, n^3, 2^n
n=20 sig'adi: log n, n, n log n, n^2, n^3, 2^n
n=1000 sig'adi: log n, n, n log n, n^2
n=100000 sig'adi: log n, n, n log n
n=1000000000 sig'adi: log n
```

Bu jadval masala shartidagi n ning yarmini hal qiladi. n = 20 da 2^n = 1 048 576 sig'adi: bu backtracking va bitmask belgisi. n = 1000 da n^3 = 10^9 sig'maydi, lekin n^2 sig'adi. n = 10^5 da faqat n log n yoki n. n = 10^9 da kirishni to'liq o'qib bo'lmaydi: log n, formula yoki javob bo'yicha binary search.

## Asosiy g'oya

Quyidagi jadval asosiy xarita. Har bir qatorda: shartdagi belgi, mos texnika, kursdagi dars raqami va nima uchun. Keyingi bo'limda har bir belgi uchun qisqa misol.

| Belgi masala shartida | Texnika | Dars |
|---|---|---|
| Saralangan massiv, juft yoki uchlik, "target" | two pointers; yoki binary search | 10, 28 |
| "Ketma-ket qism massiv / qism satr", musbat sonlar, oyna sharti | sliding window | 11 |
| Qism massiv yig'indisi (manfiy bo'lishi mumkin), ko'p oraliq so'rov | prefix sum (+ hash map) | 12, 15 |
| Sanash, takror, anagram, "bor-yo'q" tekshiruv, juftlar | hash table, Map va Set | 14, 15 |
| "Keyingi kattaroq/kichikroq element", qavslar | stack, monotonic stack | 18 |
| Oyna ichidagi maksimum yoki minimum | monotonic queue | 20 |
| "k-chi eng katta", "top k", oqim medianasi | heap yoki quickselect | 47, 48, 27 |
| Intervallar, uchrashuvlar, qoplash | saralash + sweep line | 30 |
| "Barcha kombinatsiyalar / permutatsiyalar / qism to'plamlar" | backtracking, bitmask | 34, 35, 38 |
| Prefiks bo'yicha qidirish, lug'at | trie | 49 |
| Vaznsiz graf yoki grid'da eng qisqa yo'l, "minimal qadamlar" | BFS | 53, 55 |
| Vaznli yo'l (manfiy bo'lmagan) | Dijkstra | 58 |
| Bog'liqlik, "oldin nima kerak", tartib | topologik saralash | 56 |
| Guruhlarga birlashtirish, "bir komponentdami" | Union-Find | 57 |
| "Eng kam / eng ko'p / necha usul", qaror ketma-ketligi, takroriy qism masalalar | DP | 66, 67, 68, 69, 70 |
| "Maksimumni minimallashtir" yoki "minimumni maksimallashtir" | javob bo'yicha binary search | 29 |
| Mahalliy tanlov xavfsiz, jadval tuzish, "eng ko'p ishni sig'dir" | greedy | 79, 80 |
| Daraxt: balandlik, yo'l, eng yaqin umumiy ota | DFS rekursiyasi | 40, 41, 44 |
| Bitta toq element, juft-toqlik, kichik to'plamlar | bit manipulation | 37 |
| Bog'langan ro'yxatda sikl, o'rta element | fast/slow pointer | 17 |

Bu jadval to'liq emas, boshlash uchun. Tech Interview Handbook ham yondashuvni shu ruhda beradi: ma'lumotlar tuzilmalarini (hash map, graf, stack va queue, heap, trie) va marshrutlarni (saralash, binary search, sliding window, two pointers, union find, BFS/DFS, topologik saralash) masalaga birma-bir qo'llab ko'rish. Hash map'ni birinchi o'ringa qo'yadi: u eng ko'p uchraydi.

### Belgi, texnika, qisqa misol

Har bir misolda shartni o'z so'zim bilan yozaman.

1. **Saralangan + juft (two pointers, 10).** "Saralangan narxlardan yig'indisi aynan byudjetga teng ikki mahsulot toping." Chap va o'ng pointer: yig'indi katta bo'lsa o'ng pointer chapga, kichik bo'lsa chap pointer o'ngga. O(n), brute force O(n^2).
2. **Ketma-ket + musbat (sliding window, 11).** "Yig'indisi kamida X bo'lgan eng qisqa ketma-ket qism." O'ng chegara kengaytiradi, shart bajarilganda chap chegara qisqartiradi. Mashqda aynan shu.
3. **Manfiy sonli qism massiv yig'indisi (prefix + hash, 12 va 15).** "Yig'indisi aynan k bo'lgan qism massivlar soni." prefix[j] - prefix[i] = k, ya'ni prefix[i] = prefix[j] - k: map'dan qidiramiz.
4. **k-chi element (heap, 48).** "Log'dagi eng ko'p ko'rilgan 3 ta sahifa." Sanash (hash map), keyin hajmi k bo'lgan min-heap: O(n log k). Yoki saralash O(n log n) va quickselect o'rtacha O(n) (27-dars).
5. **Barcha kombinatsiyalar (backtracking, 34).** "Yig'indisi X bo'lgan barcha kombinatsiyalarni qaytaring." Chiqish hajmi o'zi eksponensial bo'lgani uchun yechimning ham eksponensialligi tabiiy. Pruning (35-dars) qidiruvni qisqartiradi.
6. **Eng qisqa yo'l (BFS, 53).** "Labirintda boshlang'ich nuqtadan chiqishgacha eng kam qadam." Qirralarning narxi bir xil: BFS. Narxlar har xil bo'lsa: Dijkstra (58-dars).
7. **"Minimal soni" (DP, 66-70).** "Berilgan miqdorni tangalar bilan to'lash uchun eng kam tanga soni." Har bir qadamda tanlov va takroriy qism masalalar: holat dp[miqdor] (70-dars).
8. **Minimaksimum (javob bo'yicha binary search, 29).** "Yuklarni d kunga bo'lib, kunlik maksimum yukni minimal qiling." Javobni (sig'im) sinab ko'ramiz va "shu sig'imda d kunga yetadimi" deb tekshiramiz; mumkinlik monoton.
9. **Bog'liqlik (topologik saralash, 56).** "Kurslar ro'yxati va talab qilinadigan kurslar bo'yicha o'qish tartibini toping."

Uchta ko'p uchraydigan texnikaning ishlashini bitta kodda ko'ramiz:

```ts run
// 1. Saralangan massivda yig'indisi target bo'lgan juft (two pointers)
function pairWithSum(sorted: number[], target: number): number[] {
  let left = 0;
  let right = sorted.length - 1;
  while (left < right) {
    const sum = sorted[left] + sorted[right];
    if (sum === target) return [left, right];
    if (sum < target) left++;
    else right--;
  }
  return [-1, -1];
}

// 2. Yig'indisi kamida target bo'lgan eng qisqa ketma-ket qism (sliding window)
function shortestWindow(nums: number[], target: number): number {
  let best = 0;
  let left = 0;
  let sum = 0;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum >= target) {
      const length = right - left + 1;
      if (best === 0 || length < best) best = length;
      sum -= nums[left];
      left++;
    }
  }
  return best;
}

// 3. Yuklarni tartib bilan d kunga bo'lishda eng kichik sig'im (javob bo'yicha binary search)
function minCapacity(weights: number[], days: number): number {
  const fits = (capacity: number): boolean => {
    let used = 1;
    let load = 0;
    for (const w of weights) {
      if (load + w > capacity) {
        used++;
        load = 0;
      }
      load += w;
    }
    return used <= days;
  };
  let low = Math.max(...weights);
  let high = weights.reduce((a, b) => a + b, 0);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (fits(mid)) high = mid;
    else low = mid + 1;
  }
  return low;
}

console.log(JSON.stringify(pairWithSum([1, 3, 4, 6, 9, 11], 10)));
console.log(shortestWindow([2, 3, 1, 2, 4, 3], 7));
console.log(minCapacity([3, 2, 2, 4, 1, 4], 3));
```

```text
[0,4]
2
6
```

Uchalasi ham bitta fikrdan kelib chiqdi: shartdagi belgi nimani monoton qilishini topish. Two pointers'da saralangan tartib yig'indini boshqarish imkonini beradi. Sliding window'da musbat sonlar oyna kengayganda yig'indining oshishini kafolatlaydi. Binary search'da sig'im oshganda mumkinlik yo'qolmaydi.

## Chuqurroq: belgi dalil emas, gipoteza

### Texnika sharti

Belgi gipoteza beradi, uni texnikaning sharti bilan tekshirish kerak:

| Texnika | Shart | Shart buzilsa |
|---|---|---|
| Two pointers (saralangan) | Tartib pointer harakatini boshqaradi | Avval saralang (indekslar yo'qolishiga e'tibor bering) yoki hash map |
| Sliding window | Oynani kengaytirish natijani bir yo'nalishda o'zgartiradi (musbat sonlar, qo'shiluvchi xossa) | Manfiy sonlarda prefix sum + hash map |
| Javob bo'yicha binary search | "Javob x uchun mumkin" monoton | Boshqa texnika; monoton emasligini misol bilan ko'rsating |
| Greedy | Mahalliy tanlov xavfsizligining isboti (exchange argument, 79-dars) | DP |
| BFS | Barcha qirralar bir xil narx | 0-1 BFS (61), Dijkstra (58) |
| Dijkstra | Manfiy qirra yo'q | Bellman-Ford (59) |
| DP | Takroriy qism masalalar va optimal tuzilma | Qisqa yo'l: greedy yoki brute force |

### Bir nechta belgi: tanlov

Ko'pincha ikki texnika mos keladi: "k-chi eng katta" saralash (n log n) va heap (n log k) va quickselect (o'rtacha n) bilan yechiladi. Tanlash uchun cheklovga qarang: n = 10^5 da hammasi sig'adi, kod soddaligi hal qiladi (saralash). Xotira yoki oqim (ma'lumot qismlab keladi) shartida heap. Intervyuda bir nechta variantni aytib, tanlovni asoslash ilg'or signal (92-dars).

### Qadam-baqadam: tanib olish va tekshirish

Masalaga "yig'indisi kamida 7 bo'lgan eng qisqa ketma-ket qism, nums = [2, 3, 1, 2, 4, 3]" misolida belgilarni aniqlaymiz:

- "ketma-ket qism massiv" va "eng qisqa": sliding window nomzodi.
- Shart tekshiruvi: hamma son musbatmi? Ha. Demak oyna kengayganda yig'indi oshadi, qisqarganda kamayadi.
- Cheklov: n = 10^5, demak O(n) yoki O(n log n) kerak, window O(n).

Bajarish:

| right | nums[right] | windowSum (qo'shgandan so'ng) | Qisqartirish | best |
|---|---|---|---|---|
| 0 | 2 | 2 | yo'q | 0 |
| 1 | 3 | 5 | yo'q | 0 |
| 2 | 1 | 6 | yo'q | 0 |
| 3 | 2 | 8 | uzunlik 4 -> 4; chiqaramiz 2 -> 6, left = 1 | 4 |
| 4 | 4 | 10 | uzunlik 4 -> chiqaramiz 3 -> 7 (left = 2), uzunlik 3 -> chiqaramiz 1 -> 6 (left = 3) | 3 |
| 5 | 3 | 9 | uzunlik 3 -> chiqaramiz 2 -> 7 (left = 4), uzunlik 2 -> chiqaramiz 4 -> 3 (left = 5) | 2 |

Javob 2 ([4, 3]). Har bir element oynaga bir marta kiradi va bir martadan ortiq chiqmaydi: O(n).

### Qarshi belgilar

Ba'zi belgilar noto'g'ri yo'lga olib boradi:

- "Qism massiv" so'zi doim sliding window degani emas (manfiy sonlar).
- "Eng qisqa" doim BFS degani emas (vaznli graf).
- "Eng kam son" doim DP emas: greedy ishlasa (tangalar tizimi ma'lum xossaga ega bo'lsa) DP ortiqcha. Ammo greedy'ni isbotsiz ishlatmang (79-dars).
- "Barcha" so'zi chiqish hajmi eksponensial ekanligini bildiradi, "nechta" so'rasa DP bilan sanash mumkin (backtracking'dan arzon).

## Misol: belgidan yechimgacha

Mashq yuqoridagi belgilar ketma-ketligini amalda qo'llaydi. Starter faqat boshidan boshlanuvchi qism massivlarni tekshiradi, shuning uchun [2, 3, 1, 2, 4, 3] da 2 o'rniga 4 qaytaradi.

### Mashq: eng qisqa qism massiv

```ts run
function minSubarrayLen(nums: number[], target: number): number {
  // Faqat boshidan boshlanuvchi qism massivlarni tekshiradi
  let sum = 0;
  for (let i = 0; i < nums.length; i++) {
    sum += nums[i];
    if (sum >= target) return i + 1;
  }
  return 0;
}

console.log(minSubarrayLen([2, 3, 1, 2, 4, 3], 7));
```

```ts test
check("[2, 3, 1, 2, 4, 3], target 7: javob 2", () => minSubarrayLen([2, 3, 1, 2, 4, 3], 7) === 2);
check("Yig'indi yetmaydi: 0", () => minSubarrayLen([1, 1, 1], 10) === 0);
check("Bo'sh massiv: 0", () => minSubarrayLen([], 5) === 0);
check("Bitta element yetarli: 1", () => minSubarrayLen([1, 4, 4], 4) === 1);
check("Butun massiv kerak: 3", () => minSubarrayLen([2, 2, 2], 6) === 3);
check("Oxirgi qism eng qisqa", () => minSubarrayLen([1, 1, 1, 1, 9], 9) === 1);
check("n = 100000 birlardan iborat, target 50000: tez va 50000", () => {
  const nums: number[] = [];
  for (let i = 0; i < 100000; i++) nums.push(1);
  return minSubarrayLen(nums, 50000) === 50000;
});
check("Kirish massivi o'zgarmaydi", () => {
  const input = [5, 1, 3];
  minSubarrayLen(input, 4);
  return JSON.stringify(input) === "[5,1,3]";
});
```

## Qachon qo'llamaslik kerak

Naqshni tanib olish kuchli, lekin cheklovlari bor.

- **Yuzaki o'xshashlik.** Shartda "qism massiv" so'zi borligi uchun sliding window'ni qo'llab, manfiy sonlarni tekshirmaslik noto'g'ri javob beradi. Har doim texnikaning shartini tekshiring.
- **Naqshlarni yodlash o'rniga tushunish.** Shablonni yodlagan nomzod masala biroz o'zgarganda yiqiladi. Texnikaning nega ishlashini (monotonlik, invariant) bilish kerak (7-dars).
- **Aralash masalalar.** Ko'p masalada ikki texnika kerak: hash map + heap, BFS + bitmask, binary search + greedy tekshiruv. Birinchi mos texnikada to'xtab qolmang.
- **Yangi masala.** Hamma masala kursdagi texnikalarga tushmaydi. Unda 93-dars freymvorki ishlaydi: qo'lda yechish va brute force'dan yaxshilash.
- **Cheklov noma'lum.** Agar n berilmagan bo'lsa, so'rang. Cheklovsiz texnika tanlash tavakkal.
- **Soniyadagi 10^8 qoidasi qo'pol baho.** U tilga, operatsiya turiga va xotiraga bog'liq (6-dars). Unga bo'lgan ishonchni bir tartib aniqligi bilan cheklang: 10^7 va 10^9 farq qiladi, 10^8 va 3 * 10^8 emas.

## Intervyuda

- Masalani o'qiyotganda uch narsani belgilang: kirish tuzilmasi, so'rov so'zi, cheklov. Shundan keyin mos texnikalarni sanab, bittasini tanlang.
- Ovoz chiqarib ayting: "n = 10^5, demak n^2 sig'maydi; massiv saralangan, demak two pointers yoki binary search".
- Texnikaning shartini aytib o'ting: "oynada faqat musbat sonlar, shuning uchun sliding window to'g'ri".
- Ko'p uchraydigan xatolar: belgini ko'rib shartni tekshirmaslik; cheklovni e'tiborsiz qoldirish; yagona texnikaga yopishib qolish; murakkablikni asoslamaslik.
- Masala nomlari bo'yicha mashq (har bir belgi uchun): "Two Sum II", "Minimum Size Subarray Sum", "Subarray Sum Equals K", "Kth Largest Element in an Array", "Top K Frequent Elements", "Combination Sum", "Shortest Path in Binary Matrix", "Capacity To Ship Packages", "Course Schedule", "Coin Change".

## Xulosa

- Masala shartining uch qatlami texnikaga olib boradi: kirish tuzilmasi, so'rov so'zi va cheklovlar.
- Cheklovdan murakkablik baholanadi: n <= 20 eksponensial (backtracking, bitmask), n = 10^3 uchun n^2, n = 10^5 uchun n log n yoki n, n = 10^9 uchun log n yoki formula.
- Belgi gipoteza, dalil emas: texnikaning sharti (oyna monotonligi, saralangan tartib, javob monotonligi, qirralar narxi) tekshirilishi shart.
- Xaritadagi asosiy juftliklar: saralangan va juft: two pointers; ketma-ket va musbat: sliding window; sanash: hash; k-chi: heap; barcha kombinatsiyalar: backtracking; vaznsiz eng qisqa yo'l: BFS; eng kam son: DP; minimaksimum: javob bo'yicha binary search.
- Bir nechta texnika mos kelsa, cheklov, xotira va kod soddaligi bo'yicha tanlang va tanlovni asoslang.
- Texnikaga tushmaydigan masalada 93-darsdagi freymvorkka qayting.
