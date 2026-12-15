# Dars yozish qoidalari (Algoritmlar va ma'lumotlar tuzilmalari kursi)

Bu fayl DSA kursidagi har bir darsni yozish uchun yagona standart. Format Clean Code, Go va Rust kurslari bilan bir xil (`format: clean-code`): har dars bitta `.md` fayl, test va topshiriq frontmatter ichida. Tuzilma namunasi: `content/rust/lessons/001-rust-nima-uchun.md` (frontmatter va bo'limlar uchun; mazmun DSA'ga moslanadi).

## Fayl

- Yo'l: `content/dsa/lessons/NNN-slug.md` (NNN - uch xonali raqam, slug - `course.yaml`dagi bilan bir xil).
- Frontmatter sxemasi: `src/lib/content/loaders/clean-code.ts` (`n`, `slug`, `title`, `summary`, `duration`, `sources`, `quiz`, `task`). `title` `course.yaml`dagi bilan aynan bir xil bo'lsin. `sources` dagi id'lar `course.yaml`dagi shu dars uchun berilgan id'lar (kerak bo'lsa `sources.yaml`dagi boshqa id ham qo'shish mumkin).
- Tekshiruv (repo ildizida, ikkalasi ham xatosiz o'tishi shart):
  - `npx tsx scripts/validate.ts dsa N M` - struktura, so'z soni, taqiqlangan tirelar, quiz formati.
  - `node scripts/dsa-check.mjs content/dsa/lessons/NNN-*.md` - har bir ` ```ts run ` blokni ishga tushiradi va chiqishni keyingi ` ```text ` blok bilan solishtiradi; mashqda starter testdan yiqilishini va `task.solution` testlardan o'tishini tekshiradi.
- Agent faqat o'z dars fayllarini va o'z modulining lug'at faylini yozadi. `course.yaml`, `sources.yaml`, skriptlar va boshqa darslarga tegmaydi. git, npm install va build ishga tushirmaydi. Yangi manba kerak bo'lsa, hisobotda so'raydi (id, sarlavha, muallif, yil, kind, tekshirilgan URL).
- Lug'at atamalari: `content/glossary/dsa-mNN.yaml` (NN - modul raqami, masalan `dsa-m01.yaml`), `course: dsa`.

## Til va uslub

- O'zbek tili, lotin yozuvi. Apostrof oddiy `'` (o', g', ma'no).
- Texnik terminlar inglizcha: hash table, linked list, binary search, two pointers, sliding window, backtracking, heap, trie, memoization, invariant. Birinchi uchraganda qisqa o'zbekcha izoh berish mumkin.
- **Em-dash (—) va en-dash (–) taqiqlangan.** Faqat oddiy defis `-`. Oraliqlar ham defis bilan: "1-8 darslar". Validator buni tekshiradi.
- Emoji yo'q. Maqtov va bo'sh so'zlar yo'q. To'g'ridan-to'g'ri, aniq. "deylik", "taxminan", "xotiradan" so'zlari yo'q.
- O'quvchi: dasturlashni biladigan (JS/TS, Python yoki Go) dasturchi, algoritmlarni tizimli o'rganmagan yoki intervyuga tayyorlanmoqda. Sikl, funksiya, obyekt nima ekanini tushuntirmang. Har bir algoritm va tuzilmani esa to'liq, bosqichma-bosqich, "nega ishlaydi" va "nega shu murakkablik" bilan tushuntiring.
- Maqtash o'rniga o'rgatish: har yangi g'oya uchun tartib - (1) aniq masala, (2) sodda (brute force) yechim va uning narxi, (3) kuzatish (insight) - nimani qayta hisoblayapmiz yoki nimani bilmay qolyapmiz, (4) yaxshi yechim, (5) kichik kirishda qo'lda bosqichma-bosqich bajarilishi (jadval yoki ro'yxat), (6) murakkablik isboti yoki asoslanishi, (7) kod.
- Avvalgi darslarda o'rgatilmagan tushunchaga tayanmang; kerak bo'lsa "(47-darsda batafsil)" deb havola bering va bir gap bilan izoh qo'shing. Havola raqami va mavzusi `course.yaml`ga mos bo'lsin.
- Misollar domeni: haqiqiy dasturchi duch keladigan vaziyatlar (log'lar, buyurtmalar, marshrutlar, GPS nuqtalari, foydalanuvchilar, so'rovlar oqimi, paketlar bog'liqligi) va klassik intervyu masalalari. Kompaniya nomi yo'q. Foo/bar yo'q. "iQuariX" so'zi taqiqlangan.
- Intervyu masalalarida LeetCode/HackerRank masalasini so'zma-so'z ko'chirmang: shartni o'z so'zingiz bilan yozing. "Bu klassik masala 'Two Sum' nomi bilan mashhur" deyish mumkin.

## Aniqlik va manbalar

- Birlamchi manbalar ustun: darsliklar (CLRS 4th ed., Sedgewick & Wayne, Skiena, Erickson, Laaksonen), original maqolalar (`sources.yaml`dagi DOI havolalar), ECMA-262, MDN, V8 blog, cp-algorithms.
- **Offline nusxalar (`/home/user/refs/`, avval shulardan foydalaning, `grep` bilan):**
  - `cp-algorithms/src/` - cp-algorithms.com maqolalari (markdown).
  - `tech-interview-handbook/apps/website/contents/` - Tech Interview Handbook.
  - `v8.dev/src/blog/` - V8 blog (array-sort.md, elements-kinds.md, hash-code.md va boshqalar).
  - `content/files/en-us/web/javascript/` - MDN (Array, Map, String, Number, BigInt).
  - `algs4/src/main/java/edu/princeton/cs/algs4/` - Sedgewick & Wayne kod va izohlari.
- Darsliklar offline yo'q. Ulardan faqat umumiy ma'lum va o'zingiz tekshira oladigan narsani oling; `note`da bob nomini faqat aniq bilsangiz yozing, aks holda umumiyroq yozing ("quicksort tahlili bo'limi"). Manbaga nisbat berilgan fikr haqiqatan o'sha manbada bo'lishi shart.
- Offline bo'lmagan sahifa uchun Kernel cloud brauzeri (`mcp__Kernel__*`), WebFetch emas. Sessiya nomi `dsa-lesson-<raqamlar>`, tugagach o'chiring. Kerak bo'lmasa ochmang (sessiyalar soni cheklangan).
- Tarixiy da'volar (kim, qachon ixtiro qilgan) faqat `sources.yaml`dagi original maqola yoki ishonchli manba bilan. Ishonchingiz komil bo'lmasa, yozmang.
- Raqamlar (ms, operatsiyalar soni) faqat o'zingiz o'lchagan yoki hisoblagan bo'lsa; o'lchaganda sharoitni yozing (Node versiyasi, n). Murakkablik bo'yicha da'volar isbot yoki darslikka tayanadi.
- Mualliflik huquqi: manbadan uzun iqtibos yo'q. Bitta manbadan ko'pi bilan bitta, 15 so'zdan qisqa iqtibos. Darslik va cp-algorithms kodini ko'chirmang: o'z kodingizni yozing.

## Tuzilma (majburiy `##` bo'limlar, shu tartibda)

1. `## Muammo` - real vaziyat yoki masala; sodda yechim nega yetmaydi (aniq n va operatsiyalar soni bilan).
2. `## Asosiy g'oya` - algoritm yoki tuzilmaning o'zi, kuzatishdan boshlab. Kerak bo'lsa `###` kichik bo'limlar.
3. `## Chuqurroq: ...` - murakkablik isboti, invariant, nozik holatlar (bo'sh kirish, takrorlanuvchi elementlar, overflow, chegara indekslari), variantlar.
4. `## Misol: ...` - ishlaydigan TypeScript kodi, natijasi va bosqichma-bosqich izoh. Shu bo'lim ichida (yoki undan keyin alohida `### Mashq: ...` kichik bo'limida) bitta interaktiv mashq: ` ```ts run ` starter + ` ```ts test ` testlar.
5. `## Qachon qo'llamaslik kerak` - texnika zarar qiladigan yoki ortiqcha bo'lgan holatlar, alternativalar, trade-off'lar. Halol va aniq.
6. `## Intervyuda` (tavsiya etiladi, 10-modulda shart emas) - bu mavzu intervyuda qanday ko'rinishda keladi: tanib olish belgilari, tez-tez uchraydigan variantlar, ko'p qilinadigan xatolar. Masala nomlari (masalan, "Longest Substring Without Repeating Characters") faqat ro'yxat sifatida, shartni ko'chirmasdan.
7. `## Xulosa` - 4-6 ta qisqa band.

- Matn hajmi: kamida 1100 so'z (kod bloklarisiz), maqsad 1500-2200. Og'ir mavzularda (Master teorema, quick sort tahlili, AVL, Dijkstra isboti, DP holati, KMP) ko'proq.
- Mermaid diagramma (` ```mermaid `) daraxt, graf, holat yoki xotira ko'rinishini ko'rsatishda ishlating (daraxt va graf darslarida deyarli har doim). Oddiy sintaksis: `graph TD`, `flowchart LR`. Tugun matnida qavs yoki maxsus belgi bo'lsa qo'shtirnoqqa oling: `A["arr[0]"]`.
- Jadval bosqichma-bosqich bajarilishni ko'rsatishda juda foydali (pointer'lar, oyna chegaralari, DP jadvali).

## Kod

- Til: TypeScript, faqat oddiy qismi (type annotation, `type`/`interface`, generic'lar oddiy holda). `import`/`require` yo'q: kod bitta blokda o'zi yetarli bo'lishi kerak (brauzer runner'i import'ni qo'llamaydi). Node API (`fs`, `process`) yo'q.
- ` ```ts run ` blok: brauzerda o'quvchi tahrirlay oladigan va ishga tushira oladigan kod. Shartlar:
  - to'liq, o'zi ishlaydigan dastur: funksiya(lar) + `console.log` bilan natija;
  - natija har safar bir xil (`Math.random`, `Date.now` natijaga ta'sir qilmasin; tasodif kerak bo'lsa, o'z seed'li generatoringizni yozing);
  - 2 soniyadan kam ishlaydi;
  - darhol keyin ` ```text ` blokida aynan chiqish (dsa-check.mjs solishtiradi). `console.log` obyekt/massivni `JSON.stringify` ko'rinishida chiqaradi deb hisoblang: massivni chiqarishda o'zingiz `JSON.stringify(arr)` yoki `arr.join(" ")` ishlating, shunda brauzer va tekshiruv bir xil bo'ladi.
- Har darsda kamida ikkita ` ```ts run ` blok (bittasi mashq starter'i bo'lishi mumkin).
- Faqat illyustratsiya uchun (ishga tushirilmaydigan) kod oddiy ` ```ts ` blok.
- **Mashq** (har darsda bitta, `## Misol` ichida yoki undan keyin `### Mashq: ...`):
  - ` ```ts run ` - starter: funksiya imzosi va noto'g'ri, sodda yoki tugallanmagan tana (masalan `return -1;` yoki brute force with bug). Starter kompilyatsiya bo'lishi va ishga tushishi kerak, lekin kamida bitta testdan yiqilishi shart.
  - darhol keyin ` ```ts test ` - testlar: `check("nom", () => shart)`. Shart `true` bo'lishi kerak. 4-8 ta test: oddiy holat, chegara holatlari (bo'sh, bitta element, takrorlar, manfiy sonlar), kattaroq kirish (masalan, n = 100000 bilan tezlik testi - sodda O(n^2) yechim 2 soniyaga sig'masa, starter shunday yiqiladi; lekin test kodi o'zi tez bo'lsin). Test nomi o'zbekcha va aniq.
  - Massivlarni solishtirish uchun test ichida `JSON.stringify(a) === JSON.stringify(b)`.
- `task` (frontmatter) - shu mashqning o'zi: `lang: ts`, `starter` - body'dagi mashq starter'i bilan aynan bir xil, `solution` - to'liq to'g'ri yechim (dsa-check.mjs uni mashq testlari bilan tekshiradi), `solutionNotes` - markdown ro'yxat: g'oya, murakkablik (vaqt va xotira), nozik joylar. `checklist` - 3-6 ta band. `prompt` - masala sharti, kirish/chiqish formati, cheklovlar (n chegarasi), 1-2 ta misol.
- Kod sifati: aniq nomlar (`left`, `right`, `windowSum`, `dist`), bitta harfli nomlar faqat an'anaviy joyda (`i`, `j`, `n`, `u`, `v`). Izohlar o'zbekcha, qisqa.

## Mashqlar (quiz)

- `quiz`: 5-7 savol. Yodlash emas, tushunish: "bu kod qaysi kirishda xato beradi", "murakkablik qancha va nega", "qaysi texnika mos", "bu invariant qaysi qatorda buziladi", "keyingi qadamda pointer qayerda bo'ladi". Noto'g'ri variantlar ishonarli bo'lsin (keng tarqalgan xatolar). `answer` - 0 dan boshlanadigan indeks. **To'g'ri javob o'rnini aralashtiring** (0, 1, 2, 3 hammasi uchrasin, bitta darsda bir xil indeks ikki martadan ko'p takrorlanmasin). `explain` nega to'g'ri va nega boshqalari noto'g'ri ekanini aytadi.

## YAML ehtiyotkorligi

- `: ` yoki `#` bor, yoki `"`/`'`/`[`/`{`/`-`/`&`/`*`/`!`/`>`/`|`/`%`/`@`/`` ` `` bilan boshlanadigan qiymatlarni qo'shtirnoqqa oling. Kod va ko'p qatorli matn uchun `|` block scalar, bir xil chekinish bilan.
- Qo'shtirnoq ichida `"` bo'lsa `\"` qiling.
- Frontmatter ichida tab yo'q, 2 yoki 4 bo'shliq chekinish (izchil).

## Atamalar lug'ati

Dars yangi texnik atamani tushuntirsa, uni `content/glossary/dsa-mNN.yaml`ga qo'shing:

```yaml
- term: sliding window
  aliases: []
  uz: "Massiv yoki satr ustida chap va o'ng chegarasi bir yo'nalishda siljiydigan oyna: har qadamda oynaga bitta element qo'shiladi yoki chiqariladi, natija qayta hisoblanmaydi."
  course: dsa
  lesson: 11
```

- `term` va `aliases` - darslar matnida aynan shu ko'rinishda uchraydigan shakllar. Katta harfli qisqartmalar faqat katta harf bilan topiladi.
- `uz` - 1-2 gap, oddiy matn. `lesson` - atama batafsil tushuntirilgan dars.
- Juda keng so'zlarni (data, array, function) qo'shmang. Lug'at kurs bo'yicha ulanadi (`termMatcher` faqat shu kurs yozuvlarini oladi), shuning uchun boshqa kursda (cs50, system-design) bor atama DSA darslarida havola bo'lishi uchun `course: dsa` bilan qayta qo'shiladi. Takror faqat DSA ichida taqiqlangan: avval `grep -ri "term: <atama>" content/glossary/dsa-*` bilan tekshiring.
- Lug'at fayli nomi topshiriqda beriladi (masalan `dsa-m02a.yaml`): bir modulni ikki agent yozsa, har biri o'z faylini yozadi.

## Hisobot (agent oxirida, qisqa)

- Yozilgan fayllar va har birining so'z soni.
- Har dars uchun `validate.ts` va `dsa-check.mjs` natijasi.
- Ishonchsiz yoki tekshirib bo'lmagan faktlar.
- Qo'shilishi so'ralgan yangi manbalar (id, sarlavha, muallif, yil, kind, tekshirilgan URL).
