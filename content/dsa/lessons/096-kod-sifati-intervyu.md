---
n: 96
slug: kod-sifati-intervyu
title: "Intervyuda kod sifati, edge case'lar va murakkablikni muhokama qilish"
summary: "Intervyuda kodning sifati qanday baholanishi (nomlar, modullik, ortiqcha kodsizlik), chekka holatlarni tizimli topish (umumiy va tuzilma bo'yicha ro'yxatlar), kodni qo'lda yurgizib tekshirish va murakkablikni ovoz chiqarib asoslash: jadvalli test, bitta xatoli kodning chekka holatda yiqilishi, yashirin narxlar va trade-off muhokamasi."
duration: 50
sources:
  - id: tih
    note: "Coding interview best practices: kodlash va tekshirish bosqichlari (nomlar, modullik, kod tugagach xatolarni skanerlash, chekka holatlar, murakkablikni qayta aytish); Coding interview rubrics: texnik malaka va testlash signallari; algorithms cheatsheets: massiv, satr, bog'langan ro'yxat, daraxt, graf bo'yicha corner cases ro'yxatlari"
  - id: google-interview
    note: "How we hire sahifasi: har bir nomzod bir xil rubric bilan baholanishi (structured interviewing) va ochiq, lavozimga oid savollar"
  - id: skiena
    note: "Algorithm Design Manual, kirish bobi: algoritm to'g'riligini asoslash va qarshi misol (counterexample) qidirish g'oyasi"
quiz:
  - q: "compressBuggy('a') natijasi '' (bo'sh), 'aaabcc' uchun esa 'a3b1'. Xato qaysi umumiy turga kiradi va qaysi chekka holat uni ochadi?"
    options:
      - "Oxirgi run yozilmaydi; bitta runli kirish buni ochadi"
      - "Ikki xonali son buziladi; 12 ta bir xil belgi ochadi"
      - "Birinchi run yo'qoladi; har xil belgili kirish ochadi"
      - "Katta kirishda run kesiladi; n = 10^6 kirish ochadi"
    answer: 0
    explain: "Kod run yakunlanishini keyingi belgi o'zgarganda yozadi, shuning uchun oxirgi run hech qachon yakunlanmaydi. 'a' va 'zzz...' kabi bitta runli kirishlar umuman chiqish bermaydi, 'aaabcc' da oxirgi 'c2' yo'qoladi. Bu off-by-one xatosi: sikl chegarasi oxirgi elementni qayta ishlamaydi. Aynan 'bitta element' va 'oxirgi element' chekka holatlari uni topadi."
  - q: "Funksiya arr ning har bir x elementi uchun arr.includes(target - x) chaqiradi. Intervyuda murakkablikni qanday aytish to'g'ri?"
    options:
      - "O(n): kodda bitta sikl bor, includes esa oddiy bitta amal"
      - "O(n^2): includes yashirin chiziqli qidiruv, Set bilan O(n)"
      - "O(n log n): includes massivda binary search bilan qidiradi"
      - "O(n): includes massivni ichkarida Set'ga aylantirib qidiradi"
    answer: 1
    explain: "includes massivni boshidan ko'radi, eng yomon holatda n element: n marta chaqirsak O(n^2). Kutubxona chaqiruvi bir qatorli bo'lsa ham narxi ichidagi ishga teng (3-dars, Qoida 5). Set'ga oldindan solish O(n) xotira evaziga o'rtacha O(n) vaqt beradi. Murakkablikni bir qatorlarga emas, yashirin chaqiruvlarga qarab hisoblang."
  - q: "Daraxt masalasida rekursiv yechim yozdingiz. Qaysi chekka kirish stack chuqurligini eng yomon qiladi va qo'shimcha xotira qancha?"
    options:
      - "Mukammal balansli daraxt: chuqurlik n, stack xotirasi O(n)"
      - "To'liq daraxtning barglar qatlami: stack O(n / 2)"
      - "Har tugunida ikki bolasi bor daraxt: stack O(n^2)"
      - "Juda qiyshaygan daraxt: chuqurlik n, stack xotirasi O(n)"
    answer: 3
    explain: "Rekursiyaning qo'shimcha xotirasi chuqurlikka teng. Balansli daraxtda chuqurlik O(log n), qiyshaygan daraxtda n (Handbook corner cases ro'yxatida 'very skewed tree' alohida). Katta n da bu stack overflow yoki iterativ yechim kerakligini bildiradi (32-dars)."
  - q: "Kodni yozib bo'lgach interviewer sizdan nima kutadi (Tech Interview Handbook tavsiyasiga ko'ra)?"
    options:
      - "Darhol 'tayyor' deb e'lon qilib, keyingi savolni yoki baholashni kutishingizni"
      - "Kodni ikkinchi tilda qayta yozib, tillarni bilish darajangizni ko'rsatishingizni"
      - "Jim o'tirib, interviewer kodni o'zi tekshirib, xatolarni aytishini kutishingizni"
      - "Xato qidirishingizni, testlarni yurgizishingizni va murakkablikni aytishingizni"
    answer: 3
    explain: "Handbook: kod tugagach 'tayyor' deb e'lon qilmang. Kodni begona odam kabi o'qing, off-by-one qidiring, interviewer bilan chekka holatlar o'ylab, ularni qadam-baqadam yurgizing, refaktoring imkoniyatini ko'ring va murakkablikni qayta ayting. Rubric'ning testlash yo'nalishi (o'zi topib tuzatish, tizimli tekshirish) aynan shunga tayanadi."
  - q: "Bog'langan ro'yxat masalasida 'ro'yxatda sikl bo'lishi mumkinmi?' deb so'rash nega foydali?"
    options:
      - "Savolning o'zi puxtalik belgisi: javob qanday bo'lmasin, yondashuv o'zgarmaydi"
      - "Javob 'yo'q' bo'lsa siklni ishlash shart emas, 'ha' bo'lsa yondashuv o'zgaradi"
      - "Bog'langan ro'yxatda sikl doim bor deb olinadi, savol uni tasdiqlatib oladi"
      - "Rubric'da aynan shu savol alohida ball turadi, shuning uchun so'ralishi shart"
    answer: 1
    explain: "Handbook'ga ko'ra sikl haqida oldindan so'rash tavsiya etiladi: ko'pincha javob 'yo'q' bo'ladi va uni qayta ishlash shart emas. Agar bor bo'lsa, fast/slow pointer kabi boshqa yondashuv kerak (17-dars). Aniqlashtirish keraksiz kod yozishdan saqlaydi va to'g'ri masalani hal qiladi."
  - q: "Quyidagilardan qaysi biri intervyu kodi uchun eng yaxshi nom tanlovi?"
    options:
      - "arr, arr2, tmp, x1: qisqa nomlar tez yoziladi"
      - "a, b, c, d: alifbo tartibi o'qishni osonlashtiradi"
      - "multiplesOfThree, runStart; sikl indekslari uchun i, n"
      - "theArrayOfAllNumbersDivisibleByThree kabi to'liq nom"
    answer: 2
    explain: "Handbook: o'zgaruvchi nomlari kodni tushuntirishga yordam berishi kerak, ortiqcha qisqa (arr, tmp) ham, haddan tashqari uzun nom ham yomon; i va n kabi an'anaviy nomlar mumkin. Interviewerga kodni tushuntirasiz, shuning uchun nomning o'zi izoh vazifasini bajaradi."
task:
  title: "Bir xil belgi guruhlarini siqish"
  prompt: |
    `compressRuns(s)` funksiyasi satrni ketma-ket takrorlanuvchi belgilar guruhlari (run) bo'yicha siqsin: har bir guruh uchun belgi va uning uzunligi yoziladi. Masalan `"aaabcc"` -> `"a3b1c2"`. Guruh uzunligi bitta bo'lsa ham `1` yoziladi, ikki xonali uzunliklar to'liq yoziladi (`"zzzzzzzzzzzz"` -> `"z12"`). Bo'sh satr uchun bo'sh satr.

    Belgilar UTF-16 kod birliklari deb olinadi (oddiy ASCII kirish). Bir xil belgi ikki xil joyda kelsa, ular alohida guruhlar (`"aabbaa"` -> `"a2b2a2"`).

    Cheklovlar: 0 <= s.length <= 200000. Vaqt O(n).

    Misollar:
    - `compressRuns("aaabcc")` -> `"a3b1c2"`
    - `compressRuns("a")` -> `"a1"`
    - `compressRuns("")` -> `""`
  lang: ts
  starter: |
    function compressRuns(s: string): string {
      let out = "";
      let count = 1;
      for (let i = 1; i < s.length; i++) {
        if (s[i] === s[i - 1]) {
          count++;
        } else {
          out += s[i - 1] + String(count);
          count = 1;
        }
      }
      return out;
    }

    console.log(compressRuns("aaabcc"));
  solution: |
    function compressRuns(s: string): string {
      const parts: string[] = [];
      let runStart = 0;
      for (let i = 1; i <= s.length; i++) {
        if (i === s.length || s[i] !== s[runStart]) {
          parts.push(s[runStart] + String(i - runStart));
          runStart = i;
        }
      }
      return parts.join("");
    }

    console.log(compressRuns("aaabcc"));
  solutionNotes: |
    - Starter oxirgi guruhni yozmaydi: guruh faqat keyingi belgi boshqacha bo'lganda yakunlanadi, oxirgi guruhdan keyin esa keyingi belgi yo'q. Natijada "a" -> "" va "aaabcc" -> "a3b1" bo'ladi (off-by-one).
    - To'g'ri yechim sikl chegarasini `i <= s.length` qiladi: `i === s.length` sun'iy "keyingi belgi" vazifasini bajaradi va oxirgi guruhni yakunlaydi. `runStart` guruh boshini eslab qoladi, uzunlik `i - runStart`.
    - Bo'sh satrda sikl umuman ishlamaydi (i = 1 > 0), natija "". Bitta belgida i = 1 = length bo'lib "a1" yoziladi.
    - Vaqt O(n), qo'shimcha xotira O(n) (parts va natija). Bo'laklarni massivga yig'ib join qilish katta kirishda qulay va aniq.
  checklist:
    - "Bo'sh satr uchun bo'sh satr qaytadi"
    - "Bitta belgi va oxirgi guruh yoziladi (a -> a1, aaabcc -> a3b1c2)"
    - "Ikki xonali va uzun guruhlar to'liq yoziladi (z12, a100000)"
    - "Bir xil belgi uzoq joylarda alohida guruh bo'ladi (aabbaa)"
    - "200000 uzunlikdagi kirishda tez ishlaydi"
---

## Muammo

Ahmad intervyuda masalani yechdi: kod misoldagi javobni berdi. Interviewer "bo'sh satr uchun nima bo'ladi?" deb so'radi. Ahmad "ishlashi kerak" dedi, lekin hech qachon tekshirmagan edi. Keyin interviewer "murakkabligi qancha?" deb so'radi. Ahmad "O(n), deb o'ylayman" dedi. Kodda sikl ichida `includes` bor edi: haqiqiy javob O(n^2).

Bu vaziyat 92-darsdagi to'rt yo'nalishning ikkitasi: **texnik malaka** (toza, xatosiz kod) va **testlash** (chekka holatlar, o'zini tekshirish). Tech Interview Handbook rubric'ida ularning signallari aniq sanalgan: kod minimal xato bilan yoziladi, ortiqcha kod va takror yo'q, nomlar tushunarli; testlashda oddiy va chekka holatlar tekshiriladi, xatolar topib tuzatiladi, to'g'rilik tizimli (debugger kabi qadam-baqadam) tekshiriladi. Yaxshi algoritm bilgan, lekin bu signallarni bermagan nomzod yutqazadi.

Bu darsda uch ko'nikmani mashq qilamiz: kodni toza yozish, chekka holatlarni tizimli topish va murakkablikni ovoz chiqarib asoslash. Misol uchun satrni guruhlar bo'yicha siqish masalasini olamiz: `"aaabcc"` -> `"a3b1c2"`. Mana tez yozilgan, chekka holatda xato beradigan variant va tuzatilgani. Jadval bilan solishtiramiz:

```ts run
function compressBuggy(s: string): string {
  let out = "";
  let count = 1;
  for (let i = 1; i < s.length; i++) {
    if (s[i] === s[i - 1]) {
      count++;
    } else {
      out += s[i - 1] + String(count);
      count = 1;
    }
  }
  return out;
}

function compressFixed(s: string): string {
  let out = "";
  let count = 0;
  for (let i = 0; i < s.length; i++) {
    count++;
    if (i === s.length - 1 || s[i + 1] !== s[i]) {
      out += s[i] + String(count);
      count = 0;
    }
  }
  return out;
}

const table: [string, string][] = [
  ["", ""],
  ["a", "a1"],
  ["ab", "a1b1"],
  ["aaabcc", "a3b1c2"],
  ["aabbaa", "a2b2a2"],
  ["zzzzzzzzzzzz", "z12"],
];

for (const [input, expected] of table) {
  const buggy = compressBuggy(input);
  const fixed = compressFixed(input);
  console.log(`kirish=${JSON.stringify(input)} kutilgan=${JSON.stringify(expected)} xato=${JSON.stringify(buggy)} to'g'ri=${JSON.stringify(fixed)} ${buggy === expected ? "OK" : "YIQILDI"}`);
}
```

```text
kirish="" kutilgan="" xato="" to'g'ri="" OK
kirish="a" kutilgan="a1" xato="" to'g'ri="a1" YIQILDI
kirish="ab" kutilgan="a1b1" xato="a1" to'g'ri="a1b1" YIQILDI
kirish="aaabcc" kutilgan="a3b1c2" xato="a3b1" to'g'ri="a3b1c2" YIQILDI
kirish="aabbaa" kutilgan="a2b2a2" xato="a2b2" to'g'ri="a2b2a2" YIQILDI
kirish="zzzzzzzzzzzz" kutilgan="z12" xato="" to'g'ri="z12" YIQILDI
```

Xato versiya oxirgi guruhni yozmaydi. Misollardan faqat bo'sh satr o'tdi. Intervyuda taqdim etilgan oddiy misol (`"aaabcc"`) bu xatoni ko'rsatmasdi, agar uni qo'lda tekshirmasangiz: kutilgan `"a3b1c2"`, kod berdi `"a3b1"`. Chekka holatlarni oldindan tuzish va qo'lda yurgizish aynan shuning uchun.

## Asosiy g'oya

### 1. Kod sifati: rubric nimani ko'radi

Handbook'dagi texnik malaka signallari:

- Muhokama qilingan yechim kodga **minimal xatolar** bilan aylanadi.
- Kod **toza va sodda**: sintaksis xatosi yo'q, keraksiz kod yo'q, takror yo'q (DRY), to'g'ri abstraksiyalar.
- **Tartibli uslub**: chekinish, bo'shliqlar, nomlash.
- Ilg'or signal: bir nechta kod yondashuvini solishtirish va tilning imkoniyatlarini bilish.

Amaliy qoidalar (Handbook best practices'ga tayanib):

- **Nomlar mazmunni bildirsin.** `multiplesOfThree`, `runStart`, `windowSum` yaxshi, `arr`, `tmp`, `x1` yomon. Haddan tashqari uzun nom ham yomon; `i`, `n` kabi an'anaviy nomlar mumkin.
- **Modullik.** Katta funksiyani yuqori darajadagi qadamlardan boshlab (`parse`, `group`, `format`) kichik yordamchilarga bo'ling. Oddiy yordamchilarni yozmasdan, "bu yerda `max` ishlatsam bo'ladimi?" deb so'rang. Interviewer ruxsat beradi.
- **Haqiqiy kod, pseudokod emas.** Kompilyatsiya bo'ladigan kod yozing.
- **Qisqartirsangiz, ovoz chiqarib ayting.** "Real loyihada bu yerda regex ishlatgan bo'lardim, vaqt kam bo'lgani uchun `split` bilan yozyapman."
- **Kod tushuntirish bilan birga.** Qisqa va sekin gapirib yozing: shoshilmasdan, lekin vaqtni ham yo'qotmasdan.

### 2. Chekka holatlarni tizimli topish

Chekka holatni "o'ylab" topish noaniq, shuning uchun ro'yxatdan foydalaning. Umumiy ro'yxat:

| Toifa | Savol |
|---|---|
| Hajm | Bo'sh, 1 element, 2 element |
| Takror | Hamma bir xil, ba'zi takror, hammasi turli |
| Qiymat | Manfiy, nol, juda katta (overflow, 86-dars) |
| Tartib | Saralangan, teskari saralangan |
| Chegara | Birinchi va oxirgi element, run'ning oxiri |
| Tuzilma | Aloqasiz, sikl, qiyshaygan |

Handbook'ning tuzilma bo'yicha corner cases ro'yxatlari:

- **Massiv va satr:** bo'sh; 1 yoki 2 element; takrorlangan elementlar; hammasi turli.
- **Bog'langan ro'yxat:** bo'sh (`head` null); bitta tugun; ikkita tugun; sikl (oldindan so'rang, odatda javob "yo'q" va uni qayta ishlamasa ham bo'ladi).
- **Daraxt:** bo'sh; bitta tugun; ikkita tugun; juda qiyshaygan daraxt (bog'langan ro'yxatga o'xshash).
- **Graf:** bo'sh; bir yoki ikki tugun; ulanmagan graf; siklli graf.
- **Matritsa:** bo'sh; 1 x 1; faqat bitta qator yoki ustun.

Ikkinchi manba: sikl **chegaralari**. Har bir sikl uchun birinchi va oxirgi iteratsiyani qo'lda yuring. Yuqoridagi xatoda sikl `i < s.length` da to'xtaydi va oxirgi guruh yakunlanmaydi. 7-darsdagi invariant bilan: "sikl oxirida `out` hamma yakunlangan guruhlarni o'z ichiga oladi": oxirgi guruh bu invariantni buzadi.

### 3. Qo'lda yurgizish (dry run)

Kod tugagach, bitta oddiy va bitta chekka misolni qadam-baqadam yurgizing: o'zgaruvchilarni jadvalga yozing. To'g'ri variant `"aaabcc"` uchun (`runStart` bilan, mashqdagi yechim):

| i | s[i] | s[runStart] | Yangi guruhmi? | parts | runStart |
|---|---|---|---|---|---|
| 1 | a | a | yo'q | [] | 0 |
| 2 | a | a | yo'q | [] | 0 |
| 3 | b | a | ha: "a3" | ["a3"] | 3 |
| 4 | c | b | ha: "b1" | ["a3", "b1"] | 4 |
| 5 | c | c | yo'q | ["a3", "b1"] | 4 |
| 6 | (oxiri) | | ha: "c2" | ["a3", "b1", "c2"] | 6 |

Oxirgi qator `i === s.length` sharti: u sun'iy "keyingi belgi" bo'lib oxirgi guruhni yakunlaydi. Bo'sh satrda sikl boshlanmaydi (i = 1 > 0), shuning uchun natija `""`. Bitta belgida `i = 1 = length` birinchi iteratsiyada guruhni yozadi: `"a1"`.

### 4. Murakkablikni muhokama qilish

Handbook kod tugagach murakkablikni qayta aytishni va sababini aytishni kutadi (masalan: "vaqt O(n^2), chunki ichma-ich sikllar; xotira O(n), chunki qo'shimcha massiv"). Tartib:

1. **O'zgaruvchilarni nomlang:** n nima (massiv uzunligi, tugunlar soni), m nima.
2. **Har bir sikl uchun iteratsiya sonini yozing.** Ichki chegara tashqi o'zgaruvchiga bog'liq bo'lsa, yig'indi (3-dars).
3. **Yashirin narxlarni qo'shing:** `includes`, `indexOf`, `slice`, `concat`, `[...arr]`, `sort`. Handbook ham massivni kesish va birlashtirishni O(n) deb eslatadi.
4. **Xotirani ayting:** qo'shimcha tuzilmalar va rekursiya chuqurligi.
5. **Eng yomon va o'rtacha holatni ajrating** (hash table: o'rtacha O(1), eng yomon sekin; 14-dars).
6. **Trade-off:** "Set yechimi tezroq, lekin O(n) xotira oladi; saralash yechimi xotirasiz, lekin O(n log n)".

Quyida bitta masalaning (massivda yig'indisi target bo'lgan juft bormi) uch yechimini qadamlar bilan solishtiramiz. Kirish: juft sonlar, target toq, shuning uchun juft yo'q (eng yomon holat).

```ts run
function bruteForce(nums: number[], target: number): { found: boolean; steps: number } {
  let steps = 0;
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      steps++;
      if (nums[i] + nums[j] === target) return { found: true, steps };
    }
  }
  return { found: false, steps };
}

// nums saralangan deb olinadi
function twoPointers(nums: number[], target: number): { found: boolean; steps: number } {
  let left = 0;
  let right = nums.length - 1;
  let steps = 0;
  while (left < right) {
    steps++;
    const sum = nums[left] + nums[right];
    if (sum === target) return { found: true, steps };
    if (sum < target) left++;
    else right--;
  }
  return { found: false, steps };
}

function withSet(nums: number[], target: number): { found: boolean; steps: number } {
  const seen = new Set<number>();
  let steps = 0;
  for (const x of nums) {
    steps++;
    if (seen.has(target - x)) return { found: true, steps };
    seen.add(x);
  }
  return { found: false, steps };
}

for (const n of [1000, 2000, 4000]) {
  const nums: number[] = [];
  for (let i = 0; i < n; i++) nums.push(i * 2);
  const target = 1;
  console.log(`n=${n} brute=${bruteForce(nums, target).steps} ikki pointer=${twoPointers(nums, target).steps} set=${withSet(nums, target).steps}`);
}
```

```text
n=1000 brute=499500 ikki pointer=999 set=1000
n=2000 brute=1999000 ikki pointer=1999 set=2000
n=4000 brute=7998000 ikki pointer=3999 set=4000
```


Brute force n = 4000 da 7 998 000 qadam, ya'ni n(n-1)/2: ikki baravar n to'rt baravar ish. Ikki pointer (kirish saralangan bo'lsa) n - 1 qadam, Set n qadam. Intervyuda shu jadvalni og'zaki aytish kifoya: "brute force O(n^2) vaqt va O(1) xotira; ikki pointer saralangan kirishda O(n) vaqt va O(1) xotira, saralanmagan bo'lsa avval O(n log n) saralash kerak; Set O(n) vaqt va O(n) xotira". Interviewer follow-up berishi mumkin ("kirish saralangan va xotira cheklangan bo'lsa?") va bu javob tayyor.

## Chuqurroq: chekka holatlarni ovlash va murakkablik tuzoqlari

### Qarshi misol qidirish

Skiena kirish bobida algoritm to'g'riligini tekshirishning amaliy yo'lini beradi: noto'g'ri bo'lishi mumkin bo'lgan kirishni qidiring (counterexample). Kod uchun shu g'oya: kodni "buzadigan" kirishni o'ylang. Savollar:

- Eng kichik kirish qanday? (bo'sh, bitta element)
- Hamma element teng bo'lsa nima bo'ladi?
- Birinchi yoki oxirgi element o'zgacha bo'lsa-chi?
- Natija bir marta ham o'zgarmasa-chi (hech narsa topilmasa)?
- Qiymatlar manfiy yoki juda katta bo'lsa?

Yuqoridagi `compressBuggy` ni birinchi savol ("bitta element") darhol ochadi. Bu oddiy usul, ammo ko'pchilik nomzod uni qo'llamaydi, chunki berilgan misol o'tgan.

### Shartni oldindan cheklash

Aniqlashtiruvchi savol chekka holatlarni kamaytiradi. "Kirish bo'sh bo'lishi mumkinmi?" - javob "yo'q" bo'lsa, bo'sh holat uchun kod yozmaysiz, lekin farazni ayting. "Ro'yxatda sikl bormi?" - ko'pincha "yo'q". "Qiymatlar manfiy bo'lishi mumkinmi?" - javobga qarab texnika o'zgaradi (94-dars: manfiy sonlarda sliding window ishlamaydi). Rubric "masala yechish" yo'nalishida "yaxshi aniqlashtiruvchi savollar"ni signal deb hisoblaydi.

### Himoya kodi yoki faraz

Cheklovda aniq aytilgan bo'lsa (`1 <= n`), ortiqcha tekshiruv yozish shart emas. Lekin tekshirmasangiz, bu farazni ovoz chiqarib ayting: "Faraz qilaman, massiv bo'sh emas". Ortiqcha himoya kodni uzaytiradi va asosiy g'oyani yashiradi. Handbook rubric'i ham keraksiz kodni va takrorni kamchilik deb sanaydi.

### Yashirin narxlar (JS)

JS'da intervyu kodini sekinlashtiruvchi tuzoqlar (3-darsda batafsil):

- Siklda `arr.includes(x)` yoki `indexOf`: har biri O(n), siklda O(n^2).
- Siklda `arr.slice(i)`, `[...arr]`, `concat`: har safar nusxa, jami O(n^2).
- `sort()` standart taqqoslagichi elementlarni satr sifatida saralaydi: sonlar uchun `(a, b) => a - b` bering (31-dars).
- Satrni siklda `+=` bilan yig'ish juda ko'p holatda ishlaydi, lekin bo'laklarni massivga yig'ib `join` qilish aniqroq niyatni ko'rsatadi.
- Rekursiya chuqurligi xotira va stack limiti (32-dars).

### Murakkablikni kodga qarab baholash

Murakkablikni aytish uchun har bir qatorning narxini hisoblang va eng qimmatini oling. `compressFixed` da sikl n marta, har iteratsiyada konstanta ish (`out +=` satr qo'shish ham O(1) deb olinadi, chunki dvigatel satrlarni samarali birlashtirishi mumkin). Shuning uchun O(n). Qo'shimcha xotira: natija satri; massivga yig'sak qo'shimcha O(n). Savol "satrga += amortizatsiyalangan O(1) mi?" tug'ilsa, "bu dvigatelga bog'liq, kafolatlangan variant massivga yig'ib join" deb javob bering (13-dars).

## Misol: siqish masalasi bosqichma-bosqich

Yuqoridagi jadval qo'lda yurgizish uchun namuna edi. Endi yig'ib ko'ramiz:

1. **Aniqlashtirish:** bitta belgili guruh uchun `1` yoziladimi? (Ha: `"a"` -> `"a1"`.) Ikki xonali son to'liq yoziladimi? Bo'sh satr uchun nima?
2. **Misollar va chekka holatlar:** `""`, `"a"`, `"ab"`, `"aaabcc"`, `"aabbaa"`, 12 ta `z`.
3. **Yondashuv:** satrni bir marta o'tamiz, guruh boshini eslab qolamiz; guruh tugaganda belgi va uzunlikni yozamiz. O(n) vaqt.
4. **Kod:** guruh oxirini aniqlashda `i === s.length` sun'iy chegara.
5. **Test:** jadvaldagi har bir misolni yurgizish.
6. **Murakkablik:** O(n) vaqt, O(n) xotira (natija).

Starter shu masalaning xato nusxasi: oxirgi guruhni yozmaydi. Uni tuzating.

### Mashq: bir xil belgi guruhlarini siqish

```ts run
function compressRuns(s: string): string {
  let out = "";
  let count = 1;
  for (let i = 1; i < s.length; i++) {
    if (s[i] === s[i - 1]) {
      count++;
    } else {
      out += s[i - 1] + String(count);
      count = 1;
    }
  }
  return out;
}

console.log(compressRuns("aaabcc"));
```

```ts test
check("Bo'sh satr: bo'sh natija", () => compressRuns("") === "");
check("Bitta belgi: a1", () => compressRuns("a") === "a1");
check("Ikki xil belgi: a1b1", () => compressRuns("ab") === "a1b1");
check("Oddiy misol: a3b1c2", () => compressRuns("aaabcc") === "a3b1c2");
check("Uzoq joylarda bir xil belgi alohida guruh: a2b2a2", () => compressRuns("aabbaa") === "a2b2a2");
check("Ikki xonali uzunlik: z12", () => compressRuns("zzzzzzzzzzzz") === "z12");
check("Hammasi bir xil, n = 100000", () => compressRuns("a".repeat(100000)) === "a100000");
check("Almashinuvchi, n = 100000: tez va uzunligi 200000", () => {
  let s = "";
  const parts: string[] = [];
  for (let i = 0; i < 100000; i++) parts.push(i % 2 === 0 ? "x" : "y");
  s = parts.join("");
  const out = compressRuns(s);
  return out.length === 200000 && out.startsWith("x1y1x1y1");
});
```

## Qachon qo'llamaslik kerak

- **Haddan tashqari mukammallik.** Vaqt cheklangan: avval to'g'ri va sodda yechim, keyin ixchamlash. Interviewer kutib turganda kodni chiroyli qayta yozishga urinish signal bermaydi, muloqotni buzadi. Handbook ham mantiq yozishda ortiqcha izohlarga ko'p vaqt sarflamaslikni aytadi.
- **Barcha chekka holatlarni yozish.** Cheklovda taqiqlangan holat uchun kod yozmang; faraz sifatida ayting. Hamma ro'yxat bandi har masalaga mos emas (daraxt ro'yxati massivga kerak emas).
- **Murakkablikni cho'zish.** Aniq va qisqa: "O(n log n) vaqt, chunki saralash; O(1) qo'shimcha xotira". Uzoq nazariy ma'ruza interviewerning vaqtini oladi.
- **Mikro-optimallash.** `length` ni o'zgaruvchiga olish yoki shartlar tartibi kabi mayda narsalar asimptotikani o'zgartirmaydi (bu darsning o'z tavsiyasi: rubric asosiy e'tiborni to'g'rilik, aniqlik va murakkablikka qaratadi).
- **Real loyiha.** Haqiqiy kodda testlar fayllarda yoziladi va ishga tushiriladi; qo'lda yurgizish intervyu sharoitiga xos. Real ishda kodni yurgizing (8-dars: stress-test).
- **Kompaniya qoidalari.** Rubric va qoidalar kompaniyaga qarab farq qiladi (92-dars): aniq talablarni rekruterdan so'rang.

## Intervyuda

Kod tugagach (Handbook ro'yxati asosida):

1. "Tayyor" demang. Kodni begona odam kabi o'qing va off-by-one qidiring.
2. Bitta oddiy va ikki-uch chekka misolni qo'lda yurgizing (jadval bilan).
3. Murakkablikni ovoz chiqarib hisoblang: n nima, sikllar, yashirin chaqiruvlar, xotira.
4. Trade-off va yaxshilashni ayting: "Vaqt ko'proq bo'lsa, ... qilardim".
5. Interviewer savollariga tayyor bo'ling: "kirish saralangan bo'lsa?", "oqim kelsa?", "xotiraga sig'masa?".

Ko'p uchraydigan xatolar: sikl chegarasi bitta xato (oxirgi element); bo'sh va bitta elementli kirishni tekshirmaslik; murakkablikni noto'g'ri aytish (yashirin `includes` yoki `slice`); asosiy nomlar `arr`, `tmp`; "tayyor" deb e'lon qilish va test qilmaslik; kirishni qaytadan o'qimay xatoni qidirmaslik. Qo'shimcha mashq uchun masala nomlari: "Compress String / String Compression", "Merge Two Sorted Lists" (bo'sh ro'yxat, bitta tugun), "Reverse Linked List", "Maximum Depth of Binary Tree" (qiyshaygan daraxt), "Valid Parentheses" (bo'sh satr, faqat yopuvchi).

## Xulosa

- Texnik malaka va testlash yo'nalishlari kodning sifatini baholaydi: toza kod, mazmunli nomlar, ortiqcha va takror kodsizlik, o'zini tekshirish.
- Chekka holatlarni ro'yxatdan oling: hajm (bo'sh, 1, 2), takror, qiymat (manfiy, katta), tartib, chegara va tuzilma (sikl, qiyshaygan daraxt, ulanmagan graf); shartni aniqlashtirib ro'yxatni qisqartiring.
- Sikl chegaralarini qo'lda yurgizing: oxirgi guruh yoki oxirgi element qayta ishlanmasa invariant buziladi. `compressBuggy` shuning misoli.
- Kod tugagach "tayyor" demang: skanerlang, misol va chekka holatlarni jadval bilan yurgizing, murakkablikni qayta ayting.
- Murakkablikni asoslang: o'zgaruvchilarni nomlang, har sikl va yashirin chaqiruv narxini qo'shing, xotira va rekursiya chuqurligini ayting, trade-off'ni aytib tugating (brute force 7 998 000 qadam, Set 4000).
- Haddan tashqari himoya va mukammallikka urinmang: farazni ayting, avval to'g'ri sodda yechim, so'ng ixchamlash.
