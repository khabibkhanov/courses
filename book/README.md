# Kursdan kitob (Amazon KDP PDF + EPUB)

Kurs darslari (`content/<kurs>/`) bitta manba. Kitob build'i ularni o'zgartirmaydi, faqat o'qiydi:

- har dars bitta **bob**, har modul bitta **qism**; matndagi "N-dars" -> "N-bob" (havola bilan);
- ```` ```<til> run ```` namunalari kitob yig'ilayotganda **ishga tushiriladi** va ostiga haqiqiy natija ("Natija") qo'yiladi;
- ```` run ```` + ```` test ```` juftligi (testli mashq) - boshlang'ich kod va testlar bobda, tekshirilgan yechim "Javoblar" ilovasida.
  Yechimlar `book/<kurs>/solutions/NNN.py` da; build ularni testlar bilan ishga tushiradi va xato bo'lsa to'xtaydi;
- `*.quiz.json` - bob oxirida "Nazorat savollari", to'g'ri javob va izohi "Javoblar" ilovasida;
- "Amaliy topshiriq"dagi "Yaxshi javobda bo'lishi kerak..." mezonlari "Javoblar" ilovasiga ko'chadi;
- mermaid diagrammalar oq-qora "neutral" mavzuda qayta chiziladi: PDF uchun SVG (vektor), EPUB uchun PNG.
  Flowchart ikkala yo'nalishda (LR/TB) chiziladi va sahifaga yirikroq sig'adigani tanlanadi;
- `content/glossary` dagi atamalar - "Lug'at" ilovasi va sahifa raqamli "Indeks"
  (atama bobda kamida 2 marta uchrasa yoki shu bobda tushuntirilgan bo'lsa; qalin raqam - tushuntirilgan joy).

## Ishga tushirish

Talab: Node 22+, Python 3.10+, [pandoc](https://pandoc.org/installing.html) (EPUB uchun), Playwright Chromium
(`npx playwright install chromium`, bir marta).

```bash
npm ci
npm run book -- system-design                      # PDF jildlar + EPUB
npx tsx book/src/build.ts system-design --pdf      # faqat PDF
npx tsx book/src/build.ts system-design --epub     # faqat EPUB
npx tsx book/src/build.ts system-design --pdf --part 3   # tez ko'rish: bitta qism (~20 s)
npx tsx book/src/cover.ts system-design            # muqovalar (PDF jildlar yig'ilgandan keyin)
```

Natija `book/dist/` da (git'ga kirmaydi). Diagramma va kod natijalari `book/.cache/` da keshlanadi;
to'liq PDF jild ~5-6 daqiqa.

## Sozlamalar: `book/<kurs>/book.yaml`

Nomi, muallif, ISBN, o'lcham (trim), hoshiyalar, shrift o'lchami va jildlarga bo'linish.
KDP qog'oz kitob **828 sahifadan** oshmasligi kerak: build har jild sahifa sonini chiqaradi va oshsa ogohlantiradi.

## Amazon KDP'ga yuklash

1. **Ichki fayl (manuscript):** `book/dist/<kurs>-jild-N.pdf`. Paperback, trim size book.yaml dagi bilan bir xil (7 x 10 in),
   "No bleed", qog'oz: white, interior: black & white. Shriftlar PDF ichiga joylangan.
2. **Muqova** alohida PDF: `book/dist/covers/<kurs>-jild-N-cover.pdf` (orqa + qalinlik + old, bleed 0.125").
   O'lcham sahifa soni, bosmaxona va qog'ozdan hisoblanadi (`book.yaml` -> `cover.printer`: `kdp` yoki `lulu`,
   `cover.paper`; Lulu 60# white: umurtqa = sahifa / 444 + 0.06"), shuning uchun ichki PDF o'zgarsa
   muqovani ham qayta chiqaring. `*-preview.png` da chegaralar va shtrix-kod joyi ko'rinadi. Muqova kodi: `book/src/cover.ts`.
3. **ISBN:** KDP bepul beradi; uni `book.yaml` ga yozib, PDF'ni qayta yig'ing (copyright sahifasiga tushadi).
   Har jild alohida kitob, alohida ISBN.
4. **Kindle eBook:** `book/dist/<kurs>.epub` (butun kitob bitta faylda). Muqova rasmi `book/<kurs>/cover.jpg` bo'lsa,
   EPUB'ga qo'shiladi (KDP tavsiyasi: 2560 x 1600 px, JPG).
5. Yuklashdan oldin KDP "Launch Previewer" va Kindle Previewer'da ko'rib chiqing.
