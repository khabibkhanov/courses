---
n: 37
slug: btree-tuzilishi
title: "B-tree tuzilishi: Lehman-Yao B-link tree, high key, sahifalar"
summary: "PostgreSQL B-tree'i Lehman va Yao algoritmining amalga oshirilishi: har sahifada o'ng qo'shni (right-link) va yuqori chegara (high key) bor, shuning uchun qidiruv bir vaqtdagi page split'ni payqab, o'ngga o'ta oladi. Indeks fayli: 0-sahifa meta (root va fast root), keyin root, internal va leaf sahifalar; har daraja ikki tomonlama bog'langan ro'yxat; btpo_level leaf'dan nolga teng. Pivot va non-pivot tuple'lar, minus infinity, heap TID tiebreaker sifatida, suffix truncation va 1/3 sahifa chegarasi. pageinspect bilan meta, root, internal va leaf sahifalarni ochib, high key'ning ota-onadagi pivot bilan bir xilligini ko'ramiz."
duration: 60
sources:
  - id: src-nbtree
    note: "nbtree README: Lehman-Yao algoritmi, right-link va high key, pivot tuple'lar, heap TID tiebreaker, suffix truncation, high key birinchi item sifatida, page level pastdan sanalishi, meta sahifa va fast root, 1/3 sahifa chegarasi"
  - id: lehman-yao
    note: "Original maqola: right-link va high key qo'shilgan B-tree sahifa bo'linishini qidiruv bir vaqtda payqashiga va o'qishda qulfsiz yurishga imkon beradi (README shu g'oyani PostgreSQL uchun qanday moslashtirilganini tushuntiradi)"
  - id: pg-btree
    note: "B-Tree Indexes hujjati, Implementation bo'limi: meta sahifa birinchi segmentning boshida, leaf va internal sahifalar, odatda 99% dan ortig'i leaf, har daraja ikki tomonlama bog'langan ro'yxat, page split va root split, indeks yozuvi hajmi sahifaning 1/3 qismi atrofida cheklangan"
quiz:
  - q: "Qidiruv root'dan internal sahifaga tushdi, shu orada boshqa sessiya o'sha internal sahifani bo'ldi va izlanayotgan kalit endi yangi o'ng sahifaga tushdi. Qidiruv buni qanday bilib oladi?"
    options:
      - "Qidiruv butun daraxtga qulf qo'ygani uchun bu hech qachon sodir bo'lmaydi"
      - "Har sahifa yuqori chegarasini (high key) saqlaydi: kalit high key'dan katta bo'lsa, sahifa bo'linganini bilib, right-link orqali o'ngga o'tadi"
      - "Qidiruv qayta root'dan boshlanadi, chunki split paytida root o'zgaradi"
      - "Bo'lingan sahifa o'zini 'o'chirilgan' deb belgilaydi va qidiruv xato qaytaradi"
    answer: 1
    explain: "Lehman-Yao tuzilmasining mohiyati shu: right-link va high key tufayli qidiruv bir vaqtdagi split'ni payqab, o'ngga siljib davom etadi, daraxtga umumiy qulf kerak emas. Qayta boshlash ham, xato ham kerak emas; umumiy qulf haqidagi javob esa noto'g'ri, PostgreSQL faqat bitta sahifani o'zgarishdan himoya qiladigan qisqa sahifa qulflarini ishlatadi."
  - q: "bt_page_stats root sahifa uchun btpo_level = 2 ni qaytardi. Daraxt necha sahifa darajasidan iborat va bu raqam qanday sanaladi?"
    options:
      - "Ikki daraja: root va leaf"
      - "Ikki daraja, chunki meta sahifa ham hisobga olinmaydi"
      - "Uch daraja, lekin sanash root'dan boshlanadi: root = 0"
      - "Uch daraja: leaf'da btpo_level = 0, keyin 1 (internal), root'da 2"
    answer: 3
    explain: "btpo_level leaf sahifalarda nolga teng va yuqoriga o'sadi, shuning uchun root bo'linganda boshqa sahifalarni qayta raqamlash shart emas (README shunday sababni aytadi). Level 2 = leaf, bitta internal daraja va root: uch daraja. Qidiruv shuncha sahifani o'qiydi, heap sahifasi esa qo'shimcha."
  - q: "Internal sahifaning birinchi (ikkinchi, agar high key bo'lsa) elementida kalit bo'sh, uzunligi 8 bayt. Bu nimani bildiradi?"
    options:
      - "Sahifa shikastlangan"
      - "Bu element NULL kalit uchun ajratilgan"
      - "Bu minus infinity pivot: yagona downlink bor, kalit yo'q, ya'ni bu bola sahifa shu sahifa oralig'ining eng chap qismini egallaydi va pastki chegarasi yo'q"
      - "Bu high key, u har doim bo'sh bo'ladi"
    answer: 2
    explain: "Internal sahifada downlink'lar bir tadan ko'p, kalitlar esa bittaga kam: birinchi downlink uchun pastki chegara yo'q (minus infinity), shuning uchun kalit saqlanmaydi. Laboratoriyada root'ning 1-elementi (3,0) itemlen 8, kalitsiz. High key sahifaning yuqori chegarasi va u to'liq kalitga ega bo'lishi mumkin; NULL bilan aloqasi yo'q."
  - q: "Bir xil 30000 qatorga ikkita indeks qurildi: (token, id) va (id, token), token - 32 belgili md5. Birinchisida 3 daraja, ikkinchisida 2 daraja chiqdi. Sabab nima?"
    options:
      - "(id, token) da suffix truncation token'ni pivot'lardan olib tashlaydi (pivot 16 bayt), (token, id) da esa token pivotni ajratib turuvchi birinchi ustun, u olib tashlanmaydi (pivot 48 bayt), shuning uchun internal sahifalarga kamroq downlink sig'adi"
      - "Birinchi indeksda yozuvlar ko'p"
      - "Ikkinchi indeks ustida id unique bo'lgani uchun u kichikroq"
      - "Planner ikkinchi indeksni kichik qilib quradi"
    answer: 0
    explain: "Suffix truncation faqat butun ustunni olib tashlay oladi va faqat birinchi farqlovchi ustundan keyingilarini. id ajratib turadigan indeksda token pivotga kirmaydi, pivot kichik, fan-out katta, root sahifa 215 downlink'ni sig'diradi. token birinchi bo'lganda har pivotda uzun kalit, shuning uchun root bo'linib uchinchi daraja paydo bo'ladi. Qatorlar soni ikkalasida bir xil."
  - q: "Hech qachon bo'linmagan, bitta leaf sahifadan iborat (u ham root) indeksda bt_page_items nechanchi itemoffset'dan boshlab haqiqiy yozuvlarni ko'rsatadi?"
    options:
      - "1 dan: eng o'ngdagi sahifada high key yo'q (u cheksiz deb qabul qilinadi), shuning uchun bitta sahifali indeksda yozuvlar birinchi elementdan boshlanadi"
      - "2 dan: 1-element doim high key"
      - "0 dan, itemoffset nolga asoslangan"
      - "3 dan: 1-element meta, 2-element high key"
    answer: 0
    explain: "High key faqat o'ng qo'shnisi bor sahifada bo'ladi: u shu sahifaga kiradigan kalitlarning yuqori chegarasi. Eng o'ngdagi sahifada yuqori chegara ichki jihatdan musbat cheksizlik, uni saqlash shart emas. Meta sahifa alohida (0-blok), uning elementlari yo'q. itemoffset 1 dan boshlanadi (PostgreSQL'da sahifa elementlari 1 dan sanaladi)."
  - q: "Nega PostgreSQL B-tree'da barcha kalitlar daraja ichida noyob deb hisoblanadi, bir xil qiymatli ikkita qator bo'lsa ham?"
    options:
      - "Chunki B-tree faqat UNIQUE indekslar uchun ishlaydi"
      - "Chunki dublikat kalitlar yozilmaydi, ikkinchisi rad etiladi"
      - "Chunki yozuvlar tartibida heap TID oxirgi, yashirin kalit ustuni sifatida ishtirok etadi: mantiqiy dublikatlar TID bo'yicha saralanadi"
      - "Chunki dublikatlar doim bitta sahifaga sig'adi"
    answer: 2
    explain: "Lehman-Yao subtree oralig'i qat'iy tengsizlik bilan tasvirlanadi, shuning uchun daraja ichida kalitlar noyob bo'lishi kerak. PostgreSQL bunga heap TID'ni tiebreaker qilib erishadi. Dublikatlar rad etilmaydi (UNIQUE bo'lmasa), va ular bir necha sahifaga ham tarqalishi mumkin, shuning uchun dublikatlar doim bitta sahifaga sig'adi degan javob ham noto'g'ri."
  - q: "docs_body_idx indeksiga 2896 baytlik ustun qiymati qo'shilganda xato chiqdi: 'index row size 2896 exceeds btree version 4 maximum 2704'. Nega shunday chegara bor va nima qilish kerak?"
    options:
      - "Chegara max_index_row_size parametri bilan boshqariladi, uni oshirish kerak"
      - "Algoritm har sahifada kamida uchta element (high key va ikkita ma'lumot) turishini talab qiladi, shuning uchun bitta element sahifaning 1/3 qismidan oshmasligi kerak; uzun matn uchun hash (md5) ifodasiga yoki full-text indeksga o'ting"
      - "Faqat texnik cheklov: kelajak versiyada olib tashlanadi, hozircha VACUUM FULL yordam beradi"
      - "Xato TOAST ishlamayotganini bildiradi"
    answer: 1
    explain: "README ko'rsatadi: algoritm kamida uchta element (high key va ikkita ma'lumot elementi) sig'ishini taxmin qiladi; katta element ba'zan ishlab, keyinroq boshqa element qo'shilganda yiqilishi mumkin edi. Parametr yo'q, VACUUM FULL yordam bermaydi. TOAST siqish kalitga ham qo'llanadi, lekin 2896 baytga siqilmaydigan qiymat chegaradan oshdi (xatoning HINT'i hash ifodasi va full-text indeksni tavsiya qiladi)."
task:
  title: "Indeks daraxtining o'lchamlarini o'qish"
  prompt: |
    Boshlang'ich kod `devices_serial_idx` indeksini quradi va `answer` view'sini yaratadi, lekin undagi uch ustun noto'g'ri. View bitta qator qaytarsin:

    - `root_block` (bigint): root sahifasining blok raqami (`bt_metap` dan, qo'lda yozilmagan);
    - `root_level` (integer): root sahifaning `btpo_level` qiymati;
    - `leaf_pages` (bigint): leaf sahifalar soni (`btpo_level = 0`), internal va root sahifalarsiz;
    - `leaf_high_keys` (bigint): high key'i bor leaf sahifalar soni, ya'ni o'ng qo'shnisi bor (`btpo_next <> 0`) leaf'lar.

    Qiymatlar `pageinspect` dan olinadi. Tekshiruv view'ni indeksning o'z sahifalaridan hisoblangan javob bilan solishtiradi.
  lang: sql
  starter: |
    create extension pageinspect;
    create table devices (id int primary key, serial text not null);
    insert into devices select g, md5(g::text) from generate_series(1, 30000) g;
    create index devices_serial_idx on devices (serial);

    create view answer as
    select
      1::bigint as root_block,
      (select btpo_level from bt_page_stats('devices_serial_idx', (select root from bt_metap('devices_serial_idx')))) as root_level,
      pg_relation_size('devices_serial_idx') / 8192 - 1 as leaf_pages,
      0::bigint as leaf_high_keys;

    select * from answer;
  solution: |
    create extension pageinspect;
    create table devices (id int primary key, serial text not null);
    insert into devices select g, md5(g::text) from generate_series(1, 30000) g;
    create index devices_serial_idx on devices (serial);

    create view answer as
    select
      (select root from bt_metap('devices_serial_idx'))::bigint as root_block,
      (select btpo_level from bt_page_stats('devices_serial_idx', (select root from bt_metap('devices_serial_idx')))) as root_level,
      (select count(*) from bt_multi_page_stats('devices_serial_idx', 1, pg_relation_size('devices_serial_idx') / 8192 - 1) where btpo_level = 0) as leaf_pages,
      (select count(*) from bt_multi_page_stats('devices_serial_idx', 1, pg_relation_size('devices_serial_idx') / 8192 - 1) where btpo_level = 0 and btpo_next <> 0) as leaf_high_keys;

    select * from answer;
  solutionNotes: |
    - Root hamma vaqt 1-blok emas: root bo'linganda yangi root yangi sahifada paydo bo'ladi va meta sahifa (0-blok) unga ko'rsatadi. Shuning uchun root'ni faqat `bt_metap().root` dan olish mumkin.
    - `pg_relation_size / 8192 - 1` meta'dan boshqa BARCHA sahifalarni sanaydi, internal va root'ni ham. Leaf'ni ajratish uchun `btpo_level = 0` (yoki `type = 'l'`) bo'yicha filtr kerak. Bir sahifali indeksda root ham leaf bo'lardi, shu sababli `type` emas, `btpo_level` ishonchliroq.
    - `bt_multi_page_stats(indeks, boshlang'ich blok, soni)` bir nechta sahifa statistikasini bir chaqiruvda qaytaradi; 0-blok meta, shuning uchun 1 dan boshlanadi.
    - Eng o'ngdagi leaf sahifada high key yo'q (`btpo_next = 0`), qolgan hamma leaf'larda bor, shuning uchun `leaf_high_keys = leaf_pages - 1`.
  checklist:
    - "root_block bt_metap dan olingan, 1 emas"
    - "root_level root sahifaning btpo_level qiymati"
    - "leaf_pages faqat btpo_level = 0 sahifalarni sanaydi"
    - "leaf_high_keys eng o'ngdagi leaf'ni hisobga olmaydi"
---

## Muammo

Jadvalda 50 ming qator, `token` ustida indeks. `where token = '...'` so'rovi `EXPLAIN (ANALYZE, BUFFERS)` da atigi 4 ta buffer o'qiydi, jadval o'sganda bu raqam juda sekin ko'tariladi. Bu qanday ishlaydi? Indeks nima ichida, nega daraxt past, qidiruv qaysi sahifalardan o'tadi?

Ikkinchi savol production'dan. Yuzlab sessiya bir vaqtda shu jadvalga qator qo'shadi, indeks sahifalari bo'linib turadi, qidiruvlar esa to'xtamaydi. Bitta sahifa ikkiga bo'linayotgan paytda boshqa sessiya xuddi shu sahifaga yo'l olgan bo'lsa, u nima ko'radi? Nega daraxtni butunlay qulflab qo'yish kerak emas?

Uchinchisi: bir xil ma'lumotga ikkita indeks, (token, id) va (id, token), bir xil qatorlar, lekin biri uch, ikkinchisi ikki daraja balandlikda. Yoki: uzun matn ustiga indeks qo'ygan edingiz, `index row size ... exceeds btree version 4 maximum` xatosi chiqdi.

Hammasini bitta tuzilma tushuntiradi: Lehman va Yao B-tree'i va uning PostgreSQL'dagi ko'rinishi. Bu dars indeksning jismoniy tuzilishini beradi (36-darsdagi access method nuqtai nazaridan: bu btree'ning ichi). Qidiruv, insert va split algoritmlari keyingi darsda (38).

## Asosiy g'oya

### Indeks fayli va uning sahifalari

B-tree indeksi, boshqa indekslar kabi, 8 KB'lik sahifalardan iborat alohida fayl (8-darsda sahifa tuzilishi). Sahifalar bir necha turda:

- **meta sahifa**: har btree'ning nol-sahifasi (0-blok). U root'ning manzilini saqlaydi.
- **root**: daraxtning ildizi, ota-onasiz sahifa. Mayda indeksda root bir vaqtda leaf ham bo'ladi.
- **internal** sahifalar: oraliq darajalar. Ularning elementlari quyi darajadagi sahifalarga yo'naltiruvchi downlink'lar.
- **leaf** sahifalar: eng pastki daraja. Ularning elementlari kalit qiymat va jadvaldagi tuple'ning TID'i (kalit, jadval joyi). Hujjatga ko'ra odatda sahifalarning 99% dan ortig'i leaf.

Darajalar `btpo_level` bilan sanaladi: leaf'da 0, har yuqori daraja bittaga ko'p, root eng katta. Pastdan sanash sabab bor: root bo'linib daraxt balandlashganda boshqa sahifalarni qayta raqamlash shart emas. Har daraja ikki tomonlama bog'langan ro'yxat: har sahifa chap va o'ng qo'shnisini biladi. Shu ro'yxat tufayli leaf'lar bo'ylab tartibli scan (`ORDER BY`, diapazon) o'ngga qarab sahifadan sahifaga o'tadi, yana yuqori darajalarga qaytmaydi; orqaga scan uchun chap havola bor.

```mermaid
flowchart TD
    M["blok 0: meta sahifa, root = 116"] --> R
    R["blok 116: root, level 2"] --> A["blok 3: internal, level 1"]
    R --> B["blok 115: internal, level 1"]
    R --> C["blok 227: internal, level 1"]
    A -- "downlink" --> L1["blok 1: leaf"]
    A -- "downlink" --> L2["blok 2: leaf"]
    A -. "right-link" .-> B
    B -. "right-link" .-> C
    L1 -. "right-link" .-> L2
    L2 -. "left-link" .-> L1
```

Qidiruv root'dan boshlanadi: kalitga qarab keyingi darajadagi bitta sahifani tanlaydi, leaf'ga yetguncha shunday pastga tushadi. Sahifada yuzlab element sig'adi (laboratoriyada leaf'da 141 ta), shuning uchun har keyingi daraja qamraydigan qatorlar soni internal sahifadagi downlink soniga ko'payadi va balandlik qatorlar soniga logarifmik bog'liq bo'ladi. Narxi: har daraja bitta sahifa o'qish, ya'ni nuqtaviy qidiruvda o'qiladigan sahifalar soni daraxt balandligi va yana heap sahifasi.

### Lehman-Yao: right-link va high key

Klassik B-tree'da bir vaqtdagi o'zgartirish xavfli: qidiruv ota sahifadan bola sahifaga tushayotganda bola bo'linib qolsa, qidirilayotgan kalit boshqa sahifaga ko'chgan bo'ladi. Oddiy yechim: pastga tushganda ota va bola qulflarini birga ushlash (lock coupling). Lehman va Yao (1981) boshqacha yo'l topdi: sahifaga ikki narsa qo'shish.

1. **Right-link**: har sahifada o'ng qo'shniga ko'rsatgich.
2. **High key**: sahifada ruxsat etilgan kalitlarning yuqori chegarasi.

Qidiruv bola sahifaga tushib, qidirilayotgan kalitni sahifaning high key'i bilan solishtiradi. Kalit high key'dan katta bo'lsa, sahifa o'zingiz tushayotgan paytda bo'linib bo'lgan: kerakli oraliq yangi o'ng sahifaga ko'chgan. Qidiruv right-link bo'yicha o'ngga o'tadi va kerak bo'lsa yana (sahifa bir necha marta bo'lingan bo'lishi mumkin). Bu mantiq qidiruvga ota sahifani qulflab turishsiz ishlashga imkon beradi: bir vaqtdagi split "o'ngda qolgan yozuv" sifatida tuzatiladi, xato sifatida emas.

PostgreSQL bu algoritmni to'g'ridan-to'g'ri qabul qilmaydi. README o'zgarishlarni sanaydi. Asl algoritm xotiradagi sahifa nusxalari bo'lishilmaydi deb hisoblaydi, PostgreSQL'da esa buffer'lar backend'lar o'rtasida umumiy (14-darsda), shuning uchun sahifani o'qiyotganda uning o'zgarmasligi uchun sahifa darajasidagi qisqa qulf qo'yiladi. Orqaga scan uchun chap qo'shni havolasi qo'shilgan. Kalitlar o'zgaruvchan uzunlikda, shuning uchun sahifada tayinlangan maksimal element soni yo'q: bo'lish nuqtasi elementlar sonini emas, baytlarni tenglashtiradi. Root bo'linishi (Lehman-Yao tasvirlamagan holat) oddiy sahifa bo'linishi kabi ishlaydi, so'ng meta sahifadagi root ko'rsatgichi yangilanadi.

### Pivot va non-pivot tuple, heap TID tiebreaker

README ikki xil tuple'ni farqlaydi. **Non-pivot** tuple leaf'da, u jadvalga ko'rsatadi: kalit va heap TID. **Pivot** tuple faqat navigatsiya uchun: kalit qiymatlar va downlink (internal sahifalarning hamma elementlari va leaf sahifalarning high key'i pivot). Pivot'ning kalit qiymatlari o'chirilgan non-pivot tuple'dan nusxa bo'lishi mumkin: ular faqat "oraliq shu yerdan boshlanadi" degan ma'noni bildiradi.

Lehman-Yao qat'iy tengsizlikni talab qiladi: pastki daraja oralig'i `Ki < v <= Ki+1`. Buning uchun daraja ichida kalitlar noyob bo'lishi shart. PostgreSQL'da mantiqiy dublikatlar bor (UNIQUE bo'lmagan indeks), shuning uchun **heap TID oxirgi, yashirin kalit ustuni** sifatida qatnashadi: bir xil qiymatli yozuvlar TID tartibida saralanadi va hammasi noyob.

## Chuqurroq: sahifa ichida

### Opaque ma'lumot, bayroqlar va meta sahifa

Har btree sahifasi oxirida o'zining maxsus (opaque) qismiga ega: `btpo_prev` (chap qo'shni), `btpo_next` (o'ng qo'shni), `btpo_level` (daraja), `btpo_flags` (bayroq bitlari) va VACUUM sikli identifikatori. Eng chapdagi sahifaning `btpo_prev` qiymati 0, eng o'ngdagining `btpo_next` qiymati 0 (nol sahifasi meta bo'lgani uchun "qo'shni yo'q" ma'nosida ishlatiladi). Bayroqlar: 1 leaf, 2 root, 4 deleted, 8 meta, 16 half-dead, 32 split-end, 64 has-garbage (eskirgan), 128 incomplete split, 256 has full XID. Laboratoriyada root'da `btpo_flags = 2`, leaf'da 1, oddiy internal sahifada 0.

Meta sahifa (`bt_metap`) ikkita ko'rsatgich saqlaydi: **root** va **fast root**. Ko'p o'chirishdan keyin daraxt tepasida bir sahifali darajalar qolishi mumkin: fast root eng pastki bir sahifali darajani ko'rsatadi va qidiruv shu yerdan boshlaydi. Daraxt balandligi hech qachon kamaymaydi: root va har darajaning eng o'ng sahifasi o'chirilmaydi (bo'sh sahifalarni o'chirish 38-darsda). Meta sahifani har qidiruvda o'qimaslik uchun nusxasi backend'ning relcache yozuvida (`rd_amcache`) turadi; eskirgan ko'rsatgich bo'lsa, qidiruv sahifa root yoki fast root ekanini tekshirib, kerak bo'lsa pastga tushib davom etadi. Meta sahifada magic (laboratoriyada 340322, ya'ni `0x053162`), versiya (4), `allequalimage` (deduplication uchun xavfsizlik, 39-darsda) ham bor.

### High key va minus infinity

Sahifadagi element tartibi kichik, lekin muhim tafsilotga ega. O'ng qo'shnisi bor sahifada high key sahifaning **birinchi elementi** (offset 1), haqiqiy yozuvlar 2 dan boshlanadi. High key'ni oxirga emas boshiga qo'yishdan maqsad: yozuv qo'shilganda uni siljitish shart emas. Eng o'ngdagi sahifada high key yo'q (yuqori chegara musbat cheksizlik deb qaraladi), yozuvlar 1 dan boshlanadi. High key'ning `ctid` maydonidagi blok raqami haqiqiy ko'rsatgich emas: README bo'yicha uning link qismi ishlatilmaydi (laboratoriyada leaf'ning high key'i `(184,1)` ko'rinadi, 184 hech narsaga ko'rsatmaydi), offset qismi esa kalit ustunlar sonini saqlaydi.

Internal sahifada bir tomondan downlink'lar, boshqa tomondan ularning kalitlari bor: har yozuvning kaliti shu bola uchun qat'iy pastki chegara. Birinchi downlink uchun pastki chegara yo'q, uning kaliti **minus infinity** va saqlanmaydi (laboratoriyada element uzunligi 8 bayt, kalitsiz). Shu sabab "downlink'lar kalitlardan bitta ko'p" qoidasi bajariladi. High key (agar bo'lsa) oxirgi downlink uchun yuqori chegara. Tuple'ning `ctid`'i pivot'da bola blok raqamini saqlaydi, offset qismi esa kalit ustunlar sonini beradi (nbtree.h sharhi), shuning uchun `(115,1)` "115-blokka downlink, bitta kalit ustun" degani.

### Suffix truncation

Leaf sahifa bo'linganda yangi high key va ota sahifadagi yangi pivot kerak. Ularga to'liq kalit shart emas: chap sahifaning oxirgi yozuvini o'ngdagi birinchisidan ajratish yetarli. Shuning uchun PostgreSQL pivot'dan keraksiz **kalit ustunlarning dumini** olib tashlaydi (suffix truncation): olib tashlangan ustun mantiqiy qiymati minus infinity bo'ladi, joy esa yo'q. Heap TID ham tiebreaker bo'lgani uchun odatda olib tashlanadi. Maqsad fan-out: pivot kichik bo'lsa, internal sahifaga ko'proq downlink sig'adi, daraxt past bo'ladi. Truncation ustun granulyarligida (matnning uzun qismini kesmaydi) va faqat leaf split'da; INCLUDE ustunlari pivot'ga hech qachon kirmaydi (41-darsda).

Leaf split nuqtasini tanlash ham shunga moslashgan: tenglikka yaqin bo'laklardan truncation eng samarali bo'ladigan joy tanlanadi (README bu mezonlarni "sophisticated" deydi, ularni 38-darsda ko'ramiz).

### Element hajmi chegarasi

Algoritm har sahifada kamida uch element turishiga tayanadi: high key va ikkita ma'lumot elementi. Shuning uchun bitta element sahifaning 1/3 qismidan oshmasligi kerak (8 KB sahifada xabardagi chegara 2704 bayt; hujjat bo'yicha TOAST siqishdan keyin hisoblanadi). Chegaradan oshgan qiymat `index row size ... exceeds btree version 4 maximum` xatosi bilan rad etiladi. Yechim: uzun matn o'rniga hash ifodasi (`md5(body)`, 42-darsda expression index) yoki full-text indeks.

### Sahifa to'lishi

Yangi indeks `CREATE INDEX` bilan qurilganda leaf sahifalar `fillfactor` (default 90) gacha to'ldiriladi, internal sahifalar uchun 70 (`BTREE_NONLEAF_FILLFACTOR`). Qolgan joy keyingi yozuvlarga zaxira. Bu raqamlar nbtree.h dagi konstantalar; laboratoriyada ham leaf sahifalar o'rtacha 90% to'lgan.

## Misol: haqiqiy indeksning sahifalarini ochamiz

Mashq va quyidagi bloklar `pageinspect` dan foydalanadi. Kalit qiymat `bt_page_items.data` da bayt ko'rinishida: biz uni o'qiladigan matnga aylantiramiz (birinchi bayt varlena sarlavhasi).

Avval daraxtning umumiy shakli: meta, darajalar bo'yicha sahifalar, va bitta qidiruv necha buffer o'qishi.

```pg run
create extension pageinspect;
create table events (id int generated always as identity, token text not null);
insert into events (token) select md5(g::text) from generate_series(1, 50000) g;
create index events_token_idx on events (token);
vacuum analyze events;

select * from bt_metap('events_token_idx');

select btpo_level as level, type, count(*) as pages,
       round(avg(live_items), 1) as avg_items,
       round(100 * avg(1 - free_size::numeric / page_size)) as avg_fill_pct
from bt_multi_page_stats('events_token_idx', 1, (pg_relation_size('events_token_idx') / 8192) - 1)
group by btpo_level, type
order by btpo_level desc;

select pg_relation_size('events_token_idx') / 8192 as total_pages;

explain (analyze, buffers, costs off, timing off, summary off)
select * from events where token = md5('777');
```

```text
 magic  | version | root | level | fastroot | fastlevel | last_cleanup_num_delpages | last_cleanup_num_tuples | allequalimage
--------+---------+------+-------+----------+-----------+---------------------------+-------------------------+---------------
 340322 | 4       | 116  | 2     | 116      | 2         | 0                         | -1                      | t
(1 row)

 level | type | pages | avg_items | avg_fill_pct
-------+------+-------+-----------+--------------
 2     | r    | 1     | 4.0       | 3
 1     | i    | 4     | 90.3      | 57
 0     | l    | 358   | 140.7     | 90
(3 rows)

 total_pages
-------------
 364
(1 row)

Index Scan using events_token_idx on events (actual rows=1.00 loops=1)
  Index Cond: (token = 'f1c1592588411002af340cbaedd6fc33'::text)
  Index Searches: 1
  Buffers: shared hit=4
Planning:
  Buffers: shared hit=19
```

`bt_metap` root'ning 0-blokdan boshqa joyda ekanini ko'rsatadi: `root` va `fastroot` bir xil, `level` = 2. Sahifalar uch darajada: bitta root (`r`), bir nechta internal (`i`) va ko'p leaf (`l`). Leaf'lar o'rtacha 90% to'lgan (fillfactor), internal sahifalar kamroq, root deyarli bo'sh. Sahifalarning deyarli hammasi leaf. `EXPLAIN` `Buffers: shared hit=4` ko'rsatadi: root, internal, leaf (uch daraja) va jadvalning bitta sahifasi. "Planning" qismidagi buffer'lar katalog sahifalariga tegishli. Har yangi daraja avvalgisidan internal sahifadagi downlink soniga (bu indeksda o'rtacha 90 ga yaqin) ko'p leaf'ni qamraydi, shuning uchun balandlik qatorlar soniga logarifmik bog'liq.

Endi root, bitta internal sahifa va leaf sahifaning ichi. Hamma blok raqamlari yuqoridagi natijadan.

```pg run
create extension pageinspect;
create table events (id int generated always as identity, token text not null);
insert into events (token) select md5(g::text) from generate_series(1, 50000) g;
create index events_token_idx on events (token);

select itemoffset, ctid, itemlen,
       left(encode(substring(decode(replace(data, ' ', ''), 'hex') from 2), 'escape'), 8) as key_prefix
from bt_page_items('events_token_idx', 116);

select blkno, type, live_items, btpo_prev, btpo_next, btpo_level, btpo_flags
from bt_page_stats('events_token_idx', 3);

select itemoffset, ctid, itemlen,
       left(encode(substring(decode(replace(data, ' ', ''), 'hex') from 2), 'escape'), 8) as key_prefix
from bt_page_items('events_token_idx', 3)
where itemoffset <= 3;

select (select data from bt_page_items('events_token_idx', 3) where itemoffset = 1) =
       (select data from bt_page_items('events_token_idx', 116) where itemoffset = 2) as high_key_equals_root_pivot;

select blkno, type, live_items, btpo_prev, btpo_next, btpo_level, btpo_flags
from bt_page_stats('events_token_idx', 1);

select itemoffset, ctid, itemlen, htid,
       left(encode(substring(decode(replace(data, ' ', ''), 'hex') from 2), 'escape'), 8) as key_prefix
from bt_page_items('events_token_idx', 1)
where itemoffset <= 3;

select (select data from bt_page_items('events_token_idx', 1) where itemoffset = 1) =
       (select data from bt_page_items('events_token_idx', 3) where itemoffset = 3) as leaf_high_key_equals_parent_pivot;
```

```text
 itemoffset | ctid    | itemlen | key_prefix
------------+---------+---------+------------
 1          | (3,0)   | 8       |
 2          | (115,1) | 48      | 4e6809f2
 3          | (227,1) | 48      | 9d297429
 4          | (338,1) | 48      | ecc19ff8
(4 rows)

 blkno | type | live_items | btpo_prev | btpo_next | btpo_level | btpo_flags
-------+------+------------+-----------+-----------+------------+------------
 3     | i    | 111        | 0         | 115       | 1          | 0
(1 row)

 itemoffset | ctid    | itemlen | key_prefix
------------+---------+---------+------------
 1          | (112,1) | 48      | 4e6809f2
 2          | (1,0)   | 8       |
 3          | (2,1)   | 48      | 00ad4587
(3 rows)

 high_key_equals_root_pivot
----------------------------
 t
(1 row)

 blkno | type | live_items | btpo_prev | btpo_next | btpo_level | btpo_flags
-------+------+------------+-----------+-----------+------------+------------
 1     | l    | 141        | 0         | 2         | 0          | 1
(1 row)

 itemoffset | ctid     | itemlen | htid     | key_prefix
------------+----------+---------+----------+------------
 1          | (184,1)  | 48      | NULL     | 00ad4587
 2          | (44,49)  | 48      | (44,49)  | 00003e3b
 3          | (304,12) | 48      | (304,12) | 0002ac0d
(3 rows)

 leaf_high_key_equals_parent_pivot
-----------------------------------
 t
(1 row)
```

Root (blok 116) da 4 ta element: birinchisi `(3,0)`, uzunligi 8, kalitsiz: minus infinity pivot, 3-blokka downlink. Qolgan uchtasi kalitli pivot'lar va 115, 227, 338-bloklarga downlink; `ctid` offseti 1 kalit ustunlar sonini bildiradi. Pivot'ning kaliti shu bola sahifaga kiradigan kalitlarning pastki chegarasi.

3-blok: `type = i`, `btpo_level = 1`, `btpo_prev = 0` (eng chap), `btpo_next = 115` (o'ng qo'shni, ya'ni root'ning keyingi downlink'i). `btpo_flags = 0`: root ham, leaf ham emas. Uning 1-elementi high key: kaliti `4e6809f2`, ya'ni root'dagi 3-blok va 115-blok orasidagi pivot bilan bir xil (`high_key_equals_root_pivot = t`): bo'lish paytida yaratilgan high key ota sahifaga pivot sifatida ham o'tgan. 2-element `(1,0)` kalitsiz: minus infinity, 1-leaf'ga downlink. 3-element `(2,1)`, kaliti `00ad4587`: 2-leaf'ning pastki chegarasi.

1-blok leaf: `type = l`, `btpo_flags = 1`, `btpo_prev = 0`, `btpo_next = 2`. Uning 1-elementi `00ad4587` kalitli high key: aynan 3-blokdagi 2-leaf pivot'i (`leaf_high_key_equals_parent_pivot = t`), `htid` bo'sh: heap TID truncation bilan olib tashlangan. 2-elementdan haqiqiy yozuvlar: `ctid` va `htid` endi jadvalning TID'i, `(44,49)` degani 44-blok, 49-element. Kalitlar tartibda: `00003e3b`, `0002ac0d`. Bu high key va downlink'lar zanjiri shu tuzilmaning mohiyati: qidiruvda 1-leaf'ga kelgan kalit `00ad4587` dan katta bo'lsa, sahifa bo'linganini bilib o'ngga o'tadi.

Leaf darajasi ro'yxat ekanini tekshiramiz: 1-blokdan boshlab `btpo_next` bo'ylab yurib barcha leaf'larni sanaymiz va ulardagi yozuvlarni qo'shamiz (har high key ni ayirib).

```pg run
create extension pageinspect;
create table events (id int generated always as identity, token text not null);
insert into events (token) select md5(g::text) from generate_series(1, 50000) g;
create index events_token_idx on events (token);

with recursive leaves as (
  select 1::bigint as blk
  union all
  select s.btpo_next
  from leaves l, lateral bt_page_stats('events_token_idx', l.blk) s
  where s.btpo_next <> 0
)
select count(*) as leaf_pages_walked,
       sum(s.live_items) - (count(*) - 1) as leaf_entries,
       (select count(*) from events) as table_rows
from leaves l, lateral bt_page_stats('events_token_idx', l.blk) s;
```

```text
 leaf_pages_walked | leaf_entries | table_rows
-------------------+--------------+------------
 358               | 50000        | 50000
(1 row)
```

Rekursiv so'rov 1-leaf'dan o'ngga qarab hamma leaf'ni bosib o'tdi: ularning barcha yozuvlari (har sahifadagi high key'ni ayirgach, oxirgisida yo'q) jadval qatorlari soniga teng. Ya'ni leaf darajasi barcha qatorlarni tartibda va bir marta saqlaydi, `btpo_next` zanjiri esa hammasini yagona ro'yxatga bog'laydi.

Endi suffix truncation. Bir xil ma'lumotga ikkita indeks: (token, id) va (id, token). Birinchisida pivot'ni ajratib turadigan birinchi ustun token, ikkinchisida id.

```pg run
create extension pageinspect;
create table ev_a (id int, token text);
insert into ev_a select g, md5(g::text) from generate_series(1, 30000) g;
create index ev_a_token_idx on ev_a (token, id);
create index ev_a_id_idx on ev_a (id, token);

select 'token, id' as idx, btpo_level as level, type, count(*) as pages, round(avg(avg_item_size)) as avg_item_size
from bt_multi_page_stats('ev_a_token_idx', 1, (pg_relation_size('ev_a_token_idx') / 8192) - 1)
group by btpo_level, type
union all
select 'id, token', btpo_level, type, count(*), round(avg(avg_item_size))
from bt_multi_page_stats('ev_a_id_idx', 1, (pg_relation_size('ev_a_id_idx') / 8192) - 1)
group by btpo_level, type
order by 1, 2 desc;
```

```text
 idx       | level | type | pages | avg_item_size
-----------+-------+------+-------+---------------
 id, token | 1     | r    | 1     | 15
 id, token | 0     | l    | 215   | 47
 token, id | 2     | r    | 1     | 28
 token, id | 1     | i    | 2     | 47
 token, id | 0     | l    | 215   | 48
(5 rows)
```

Ikkala indeksda 215 ta leaf, o'rtacha element 47-48 bayt: leaf'lar bir xil. Farq internal pivot'larda. `(id, token)` da pivot'ga faqat `id` kerak (ikki leaf'ni ajratish uchun `id` yetarli, `token` pivot'dan olib tashlanadi), shuning uchun root'dagi o'rtacha element 15 bayt va 215 ta downlink bitta root sahifaga sig'di: ikki daraja. `(token, id)` da pivot'ni ajratadigan ustun 32 belgili `token`, truncation faqat id'ni olib tashlay oladi, internal sahifalardagi o'rtacha element 47 bayt, root'ga sig'maydi va uchinchi daraja paydo bo'ldi. Bir xil qatorlar, ustun tartibi farqi bilan daraxt balandligi o'zgardi (40-darsda ustun tartibini mantiqiy tomondan ko'ramiz).

Va oxirgi chegara: 1/3 sahifa.

```pg run
create table docs (id int, body text);
create index docs_body_idx on docs (body);
insert into docs select 1, (select string_agg(md5(i::text), '') from generate_series(1, 80) i);
select length(body) as len, pg_column_size(body) as stored_size from docs;
insert into docs select 2, (select string_agg(md5(i::text), '') from generate_series(1, 90) i);
select id from docs order by id;
```

```text
 len  | stored_size
------+-------------
 2560 | 2560
(1 row)

ERROR: index row size 2896 exceeds btree version 4 maximum 2704 for index "docs_body_idx"
DETAIL: Index row references tuple (0,2) in relation "docs".
HINT: Values larger than 1/3 of a buffer page cannot be indexed.
Consider a function index of an MD5 hash of the value, or use full text indexing.

 id
----
 1
(1 row)
```

2560 belgili qiymat o'tdi, 2880 belgili qiymatdan hosil bo'lgan indeks yozuvi (sarlavhasi bilan 2896 bayt) chegaradan oshdi va butun `INSERT` rad etildi: ikkinchi so'rovdagi `ERROR` ni ko'ring, jadvalda faqat 1 qator qoldi. Xabarning HINT qismi aynan shu yechimni aytadi: qiymatning md5 hash'iga indeks yoki full-text indeks.

### Mashq: indeks daraxtining o'lchamlarini o'qish

Starter `devices_serial_idx` ni quradi va `answer` view'sini yaratadi. Uch ustun noto'g'ri: root blok qo'lda yozilgan (1), leaf sahifalar soni indeksning hamma sahifalarini sanaydi, high key'li leaf'lar soni esa 0 deb yozilgan. Hammasini `pageinspect` dan oling.

```pg run
create extension pageinspect;
create table devices (id int primary key, serial text not null);
insert into devices select g, md5(g::text) from generate_series(1, 30000) g;
create index devices_serial_idx on devices (serial);

create view answer as
select
  1::bigint as root_block,
  (select btpo_level from bt_page_stats('devices_serial_idx', (select root from bt_metap('devices_serial_idx')))) as root_level,
  pg_relation_size('devices_serial_idx') / 8192 - 1 as leaf_pages,
  0::bigint as leaf_high_keys;

select * from answer;
```

```pg test
select 'answer view bitta qator qaytaradi' as test,
       (select count(*) from answer) = 1 as ok;
select 'root_block meta sahifadagi root bilan bir xil' as test,
       (select root_block from answer) = (select root from bt_metap('devices_serial_idx')) as ok;
select 'root_level root sahifaning btpo_level qiymati' as test,
       (select root_level from answer) =
       (select btpo_level from bt_page_stats('devices_serial_idx', (select root from bt_metap('devices_serial_idx')))) as ok;
select 'leaf_pages faqat btpo_level = 0 sahifalar soni' as test,
       (select leaf_pages from answer) =
       (select count(*) from bt_multi_page_stats('devices_serial_idx', 1, pg_relation_size('devices_serial_idx') / 8192 - 1) where btpo_level = 0) as ok;
select 'leaf_high_keys eng o''ngdagi leaf''siz sanaydi' as test,
       (select leaf_high_keys from answer) =
       (select count(*) from bt_multi_page_stats('devices_serial_idx', 1, pg_relation_size('devices_serial_idx') / 8192 - 1) where btpo_level = 0 and btpo_next <> 0) as ok;
```

## Qachon qo'llamaslik kerak

- "Indeks hamma narsani tezlashtiradi" tasavvuri noto'g'ri: B-tree har yozuvda kalitni to'g'ri joyga qo'yishi, ba'zan sahifani bo'lishi kerak. Bu narx 48-darsda. Uzun kalitlar fan-out'ni kamaytiradi, daraxt balandlashadi va indeks hajmi o'sadi: kalit hajmi hamma narsaga ta'sir qiladi.
- Uzun matn yoki kattalik chegarasi noma'lum qiymatlarga to'g'ridan-to'g'ri indeks qo'ymang (jsonb hujjatlar, to'liq URL, tavsif maydonlari). 1/3 sahifa chegarasi xatoga olib keladi, hatto siqilgan holda sig'adigan qiymat ham indeksni juda seyrak qiladi. Hash ifodasi, prefiks yoki GIN/full-text variant ko'pincha to'g'ri.
- "Indeks sahifalari faylda ham tartibda yotadi" deb o'ylamang. Mantiqiy tartib `btpo_next` zanjirida, jismoniy tartib esa fayldagi blok raqamlarida. Bo'lingan sahifa fayl oxiriga yoki bo'sh joyga yoziladi. Shuning uchun mantiqiy ketma-ket sahifalar diskda tarqoq bo'lishi mumkin (16-darsda jismoniy tartib haqida).
- `pageinspect` faqat tashxis uchun va superuser huquqi bilan ishlaydi. Ilova mantiqini sahifa ichidagi ma'lumotlarga bog'lamang: format versiyadan versiyaga o'zgarishi mumkin (nbtree versiya raqamiga ega: 4).
- Suffix truncation avtomatik, uni boshqarib bo'lmaydi. Lekin ustun tartibi daraxt balandligiga ta'sir qilishini bilish kerak: ko'p qiymatli, qisqa ustun birinchi bo'lsa, pivot'lar kichikroq. Faqat shu sababdan ustunlar tartibini o'zgartirmang: tartibni so'rovlar belgilaydi (40-darsda).

## Production'da

- Indeks balandligi: `select level from bt_metap('indeks')`. `pageinspect` kengaytmasi o'rnatilgan va ruxsat bo'lsa. Daraja soni qatorlar soniga logarifmik bog'liq, shuning uchun uni vaqt bo'yicha kuzating: kutilmagan ko'tarilish uzun kalit, samarasiz truncation yoki bloat belgisi.
- Sahifalar zichligi: `bt_multi_page_stats` dagi `free_size` va `page_size` dan (laboratoriyadagi `avg_fill_pct` kabi), yoki real serverda `pgstattuple` ning `pgstatindex()` funksiyasi (`avg_leaf_density`, `leaf_fragmentation`). `pgstattuple` laboratoriyada yo'q, shuning uchun bu yerda faqat hujjatdagi ustun nomlari ko'rsatilgan (33-darsda). O'rtacha zichlik 50% dan past tushsa, indeks bloat bo'lgan bo'lishi mumkin (REINDEX, 47-darsda).
- Indeks hajmi: `pg_relation_size('indeks')`, `pg_size_pretty` bilan. Jadvalga nisbatan keskin katta indeks (masalan, jadvalning o'zidan katta) kalit uzunligi yoki ortiqcha indekslarni ko'rsatadi.
- Indeks yaratilgandan keyin `INSERT` oqimi tartibsiz bo'lsa (UUID v4, md5), leaf sahifalar tez-tez bo'linadi va zichlik 70% atrofiga tushadi, ketma-ket kalitlarda esa o'ng chetda to'ldiriladi (38-darsda).
- Shikastlangan indeksdan shubha qilsangiz `amcheck` dagi `bt_index_check` va `bt_index_parent_check` daraxt tuzilmasi invariantlarini (high key, tartib, ota-bola bog'lanishi) tekshiradi (81-darsda).

## Xulosa

- B-tree indeksi 8 KB sahifalar fayli: 0-sahifa meta (root va fast root), qolgani root, internal va leaf. Leaf'larda (kalit, heap TID), internal'larda (pivot kalit, bola blok). `btpo_level` leaf'da 0 va yuqoriga o'sadi.
- Lehman-Yao tuzilmasi: har sahifada right-link va high key. Kalit high key'dan katta bo'lsa, sahifa bir vaqtda bo'linib ketgan: qidiruv o'ngga o'tadi. Shu tufayli qidiruv ota va bola sahifalarni birga qulflamaydi.
- Har daraja ikki tomonlama bog'langan ro'yxat, leaf zanjiri barcha yozuvlarni tartibda bir marta saqlaydi.
- Pivot tuple'lar faqat navigatsiya uchun, heap TID oxirgi kalit ustuni: daraja ichida kalitlar noyob. Internal sahifaning birinchi downlink'i kalitsiz (minus infinity), high key o'ng qo'shnisi bor sahifaning 1-elementi.
- Suffix truncation pivot'dan keraksiz ustunlarni olib tashlaydi, fan-out va balandlikni yaxshilaydi; yozuv 1/3 sahifadan oshsa rad etiladi.
- Keyingi dars: shu tuzilma ustida qidiruv, insert va page split qanday ishlaydi.
