---
n: 39
slug: btree-dedup
title: "B-tree deduplication va bottom-up deletion"
summary: "B-tree leaf sahifasi to'lib, bo'linishi kerak bo'lganda PostgreSQL avval joy ochishga urinadi: LP_DEAD belgili yozuvlarni o'chiradi (simple deletion), keyin version churn'dan kelgan dublikatlarni o'chirishga (bottom-up deletion) va oxirida bir xil kalitli yozuvlarni bitta posting list tuple'ga birlashtirishga (deduplication) harakat qiladi. Posting list tuple tuzilishi (ctid ichidagi bayroq va TID'lar soni), lazy dedup va CREATE INDEX paytidagi dedup farqi, 132 va 222 TID chegaralari, dedup mumkin bo'lmagan turlar (numeric, float, jsonb, INCLUDE) va unique indekslarda dedup maqsadi laboratoriyada pageinspect va indeks hajmi bilan ko'rsatiladi."
duration: 65
sources:
  - id: pg-btree
    note: "B-Tree Indexes hujjati, Deduplication va Bottom-up Index Deletion bo'limlari: posting list ta'rifi, lazy dedup, CREATE INDEX va REINDEX strategiyasi, deduplicate_items parametri, dedup mumkin bo'lmagan turlar va INCLUDE, unique indekslarda dedup, simple deletion bilan farq"
  - id: src-nbtree
    note: "nbtree README (Notes about deduplication, Deduplication in unique indexes, Bottom-Up deletion, Simple deletion, Posting list splits) va nbtinsert.c dagi _bt_delete_or_dedup_one_page: uch usulning tartibi va ishga tushish shartlari; nbtdedup.c va nbtsort.c: posting list hajm chegaralari"
  - id: rogov
    note: "PostgreSQL 14 Internals, B-tree bobi: indeks yozuvlari, dublikatlar va indekslarga bog'liq qo'shimcha o'qish. Bu darsdagi raqamlar PostgreSQL 19 manbasi va laboratoriyadan olingan"
quiz:
  - q: "Bo'sh jadvalda indeks yaratib, keyin 50000 qator qo'shdingiz (50 xil qiymat, har biri 1000 marta). Posting list tuple'lar qachon paydo bo'ladi?"
    options:
      - "Har INSERT paytida: yangi dublikat darhol mavjud yozuvga qo'shiladi"
      - "Darhol emas: leaf sahifa to'lib, bo'linishi kerak bo'lganda va simple deletion joy ocha olmaganda dedup o'tishi ishlaydi"
      - "Faqat VACUUM paytida"
      - "Faqat CREATE INDEX yoki REINDEX paytida, oddiy INSERT hech qachon posting list yaratmaydi"
    answer: 1
    explain: "Dedup lazy: u sahifa bo'linishidan oldingi oxirgi himoya chizig'i. Laboratoriyada bo'sh jadvalga qo'shilgandan keyin indeksda 214 ta posting tuple va 6053 ta oddiy tuple bor edi. CREATE INDEX va REINDEX esa boshqacha: kalitlar saralangan holda keladi va posting list'lar sahifaga yozilishidan oldin yig'iladi. VACUUM dedup qilmaydi."
  - q: "bt_page_items leaf sahifada ctid = (16,8324), itemlen = 808, tids massivi 132 ta element. 8324 va 16 nimani bildiradi?"
    options:
      - "Yozuv 16-blokdagi 8324-qatorga ishora qiladi"
      - "8324 yozuvning bayt hajmi, 16 esa sahifa raqami"
      - "Bu pivot tuple, 16 downlink bloki"
      - "8324 = 8192 + 132: BT_IS_POSTING bayrog'i (0x2000) va TID'lar soni; 16 esa posting list tuple ichidagi boshlanish offset'i (sarlavha va kalitdan keyin)"
    answer: 3
    explain: "Posting tuple'da t_tid maydoni heap TID emas, boshqa ma'noda ishlatiladi: blok qismida posting list'ning tuple ichidagi offset'i (16 bayt: 8 bayt sarlavha va 8 bayt kalit), offset qismida esa BT_IS_POSTING (0x2000 = 8192) va TID'lar soni. 16 + 132 * 6 = 808, itemlen aynan shu. Haqiqiy TID'lar tids massivida."
  - q: "Quyidagi indekslardan qaysi birida deduplication ishlamaydi (bt_metap da allequalimage = f)?"
    options:
      - "int ustuni bo'yicha oddiy indeks"
      - "C collation'dagi text ustuni bo'yicha indeks"
      - "numeric ustuni bo'yicha indeks"
      - "Birlamchi kalit bo'lgan int ustuni bo'yicha indeks"
    answer: 2
    explain: "numeric da 1.0 va 1.00 teng deb hisoblanadi, lekin ularning ko'rinishi (display scale) boshqa. Dedup tengliklarni bitta nusxaga birlashtirgani uchun u ko'rinishni yo'qotadi, shuning uchun numeric (va undan foydalanadigan jsonb), float4 va float8 (-0 va 0), bpchar, nondeterministic collation, container turlari va INCLUDE indekslari dedup qilinmaydi. int va deterministik collation'dagi text uchun dedup xavfsiz."
  - q: "Leaf sahifa to'ldi va yangi yozuv sig'maydi. Backend qaysi tartibda urinadi?"
    options:
      - "Simple deletion (LP_DEAD yozuvlarni o'chirish), keyin bottom-up deletion, keyin dedup, oxirida split"
      - "Avval sahifani bo'ladi, keyin dedup'ni ishlatadi"
      - "Dedup, keyin bottom-up deletion, keyin simple deletion, oxirida split"
      - "Faqat bottom-up deletion, dedup indeks yaratilganda bir marta ishlaydi"
    answer: 0
    explain: "_bt_delete_or_dedup_one_page har doim avval simple deletion'ni ko'radi. Joy yetmasa, executor 'indeks mantiqan o'zgarmagan' degan hint bergan bo'lsa (yoki unique indeksda dublikat ko'rilgan bo'lsa), bottom-up deletion o'tishi ishlaydi. Va faqat shundan keyin, indeks dedup'ni qo'llab-quvvatlasa, dedup o'tishi. Bularning hammasi yordam bermasagina sahifa bo'linadi."
  - q: "UPDATE accounts SET balance = balance + 1 jadvalda ikki indeks bor: accounts_pkey (id) va accounts_bal_idx (balance). UPDATE HOT bo'lmadi. Bottom-up deletion qaysi indeksga ta'sir qiladi?"
    options:
      - "Ikkalasiga ham bir xil"
      - "Hech qaysisiga: bottom-up faqat VACUUM bilan birga ishlaydi"
      - "Faqat accounts_bal_idx ga, chunki u o'zgargan"
      - "Faqat accounts_pkey ga: u mantiqan o'zgarmagan, shuning uchun executor 'indexUnchanged' hint'ini beradi; accounts_bal_idx da kalit o'zgaradi, bu dublikat emas"
    answer: 3
    explain: "Hint faqat yangi yozuv eski versiyaning mantiqiy dublikati bo'lganda beriladi. Laboratoriyada 30 marta commit bilan UPDATE qilgandan keyin pkey 57 dan 68 sahifagacha o'sdi, balance indeksi esa 134 sahifagacha: har yangi qiymat yangi kalit, eski yozuvlar VACUUM'gacha qoladi. Bitta tranzaksiyada 30 UPDATE bo'lsa, eski versiyalar hali hamma uchun o'lik emas va pkey ham 134 sahifaga o'sadi."
  - q: "Indeks ALTER INDEX ... SET (deduplicate_items = off) bilan o'zgartirildi. Nima o'zgaradi?"
    options:
      - "Mavjud posting list tuple'lar darhol oddiy yozuvlarga ajraladi va indeks kattalashadi"
      - "Keyingi INSERT'lar dedup o'tishini ishga tushirmaydi, lekin mavjud posting list tuple'lar o'zgarmaydi; ularni oddiy ko'rinishga qaytarish uchun REINDEX kerak"
      - "Indeks yaroqsiz bo'lib qoladi va qayta yaratilishi shart"
      - "Hech narsa o'zgarmaydi: parametr faqat CREATE INDEX da o'qiladi"
    answer: 1
    explain: "Hujjat shunday deydi: ALTER INDEX orqali o'chirish kelajakdagi insertlarda dedup'ni to'xtatadi, lekin mavjud posting list tuple'larni standart ko'rinishga qaytarmaydi. Parametr indeks meta ma'lumotida saqlanadi va har insertda o'qiladi, shuning uchun ALTER ta'sir qiladi. Qayta qurish uchun REINDEX (47-darsda)."
  - q: "Unique indeksda (birlamchi kalitda) dedup nima uchun foydali, agar kalitlar noyob bo'lsa?"
    options:
      - "Unique indeksda dedup umuman ishlamaydi"
      - "Joy tejash uchun: unique indekslar ham dublikatlarga to'la"
      - "Maqsad joy tejash emas: UPDATE'lardan kelgan vaqtinchalik versiya dublikatlarini sahifa ichida sig'dirib, VACUUM va bottom-up deletion ishga tushguncha sahifa bo'linishini kechiktiradi"
      - "Dedup unique tekshiruvni tezlashtiradi"
    answer: 2
    explain: "README: unique indekslarda dedup uzoq muddatda dublikat qolmasligini hisobga oladi, shuning uchun maqsad boshqa. Sahifani versiya dublikatlari uchun bo'lish 'soxta tejash', chunki indeks tuzilishi doimiy buziladi. Unique indeksda dedup o'tishi faqat insert paytida sahifada dublikat ko'rilganda ishga tushadi, buning uchun alohida evristika bor."
task:
  title: "Dedup o'chirilgan indeksni tuzatish"
  prompt: |
    Boshlang'ich kod `events` jadvalini (30000 qator, `kind` ustuni 20 xil qiymatli) va `events_kind_idx` indeksini yaratadi, lekin indeks `deduplicate_items = off` bilan qurilgan: har dublikat alohida yozuv va indeks keraksiz katta.

    Indeksni shunday tuzatingki:

    - `events_kind_idx` nomi saqlansin va u `events (kind)` ustida qolsin;
    - `deduplicate_items = off` parametri indeksda bo'lmasin;
    - indeksning leaf sahifalarida posting list tuple'lar bo'lsin (hozir yo'q);
    - indeks hajmi 40 sahifadan oshmasin.

    Jadvalga tegmang. Eslatma: parametrni faqat o'zgartirish yetarli emas.
  lang: sql
  starter: |
    create extension pageinspect;
    create table events (id int generated always as identity, kind int not null, payload text);
    insert into events (kind, payload) select g % 20, 'x' from generate_series(1, 30000) g;
    create index events_kind_idx on events (kind) with (deduplicate_items = off);

    select pg_relation_size('events_kind_idx') / 8192 as pages;
  solution: |
    create extension pageinspect;
    create table events (id int generated always as identity, kind int not null, payload text);
    insert into events (kind, payload) select g % 20, 'x' from generate_series(1, 30000) g;
    create index events_kind_idx on events (kind) with (deduplicate_items = off);

    alter index events_kind_idx reset (deduplicate_items);
    reindex index events_kind_idx;

    select pg_relation_size('events_kind_idx') / 8192 as pages;
  solutionNotes: |
    - `ALTER INDEX ... RESET (deduplicate_items)` parametrni olib tashlaydi (default ON), lekin mavjud yozuvlarni qayta yozmaydi: indeks hajmi o'zgarmay turadi. Posting list'lar `REINDEX` paytida, kalitlar saralangan holda yig'ilganda hosil bo'ladi.
    - Boshqa to'g'ri yo'l: `drop index` va indeksni parametrsiz qayta yaratish. Ikkalasi ham indeksni qayta quradi; `REINDEX` nomni va bog'liq ob'ektlarni saqlaydi.
    - Ish serverida oddiy `REINDEX` jadvalga yozishni bloklaydi, shuning uchun `REINDEX CONCURRENTLY` (47-darsda) ishlatiladi.
    - Posting list borligini `bt_page_items` ning `tids` ustuni ko'rsatadi: oddiy yozuvda u `NULL`.
  checklist:
    - "events_kind_idx nomi va events (kind) ustuni saqlangan"
    - "deduplicate_items = off parametri olib tashlangan (reloptions da yo'q)"
    - "Parametr o'zgargandan keyin indeks REINDEX bilan qayta qurilgan"
    - "Leaf sahifalarda posting list tuple'lar bor, indeks 40 sahifadan oshmaydi"
---

## Muammo

Jadvalda `status` ustuni bor, faqat besh xil qiymat: `new`, `paid`, `shipped`, `done`, `canceled`. Ustunga indeks qurdingiz. Jadvalda millionlab qator, demak har qiymat yuz minglab marta takrorlanadi. B-tree'ning oddiy ko'rinishida har qator uchun alohida indeks yozuvi bor: bir xil kalit yuz minglab marta yoziladi, yana har biriga TID qo'shiladi. Indeks keraksiz katta, `shared_buffers` ga kam sig'adi, `VACUUM` uni uzoq aylanadi. Bu isrofni kamaytirish mumkinmi?

Ikkinchi holat: `accounts` jadvalida faqat `balance` yangilanadi, birlamchi kalit `id` esa hech qachon o'zgarmaydi. Shunga qaramay, bir necha kun to'xtovsiz `UPDATE`lardan keyin birlamchi kalit indeksi ham o'sib ketadi, `REINDEX` uni qayta kichraytiradi, keyin yana o'sadi. Kalit o'zgarmagan bo'lsa, nega indeks kattalashadi?

Ikkala savolning javobi 38-darsda qisqa tilga olingan edi: leaf sahifa to'lganda PostgreSQL darhol bo'lmaydi, avval joy ochishga urinadi. Bu darsda shu urinishlarni ochamiz: simple deletion, bottom-up deletion va deduplication.

## Asosiy g'oya

### Dublikat va posting list

Hujjatga ko'ra dublikat deb leaf sahifadagi shunday yozuvga aytiladi, uning barcha kalit ustunlari indeksdagi kamida bitta boshqa yozuvning mos ustunlari bilan bir xil. Deduplication shunday yozuvlar guruhini bitta posting list tuple'ga birlashtiradi: kalit qiymati faqat bir marta saqlanadi, undan keyin heap TID'lardan iborat tartiblangan massiv keladi. Har TID olti bayt, kalit esa uzun bo'lishi mumkin (masalan 32 belgili md5), shuning uchun tejash ko'p dublikatli ustunlarda katta. Indeks mantiqiy mazmuni o'zgarmaydi: bu yozuvlarning faqat jismoniy ko'rinishi, qidiruv va tartib bir xil.

NULL qiymatlar ham dublikat hisoblanadi: `=` operatori ularni teng deb hisoblamaydi, lekin indeks tuzilishi uchun NULL oddiy qiymat. Shu sababli `NULL` ko'p ustunlarda ham dedup ishlaydi.

### Dedup lazy: faqat split'dan oldin

Dedup har insertda ishlamaydi. Yangi yozuv leaf sahifaga sig'maganda va joy ochishning arzon usuli (LP_DEAD yozuvlarni o'chirish) yordam bermaganda bitta dedup o'tishi ishga tushadi: u sahifadagi dublikat guruhlarini posting list'larga birlashtirib, joy bo'shatadi. Joy yetarli bo'lsa, bo'linish bo'lmaydi. Shu yo'l bilan sahifa ancha vaqtgacha bo'linmaydi.

Sustlik sababi sodda: posting list'ni har yangi dublikatda kengaytirish va qayta yozish qimmat bo'lardi. GIN'ning posting list tuple'laridan farqli, B-tree posting list'i yangi dublikat qo'shilganda kengayib turmaydi: u faqat leaf sahifa mazmunining boshqa jismoniy ko'rinishi. Shu tufayli o'qish va yozish aralash kelganda tezlik barqaror turadi (hujjat shu maqsadni aytadi).

`CREATE INDEX` va `REINDEX` boshqacha ishlaydi. Ular jadvaldan kalitlarni saralangan holda oladi, shuning uchun dublikat guruhini sahifaga yozishdan oldin, bir xil kalitli yozuvlarni darhol posting list'ga yig'adi. Alohida dedup o'tishi kerak emas. Shu sabab yangi qurilgan indeks o'sha ma'lumotlar bilan insert orqali to'ldirilgan indeksdan ko'proq zich chiqadi (laboratoriyada ko'ramiz).

### Hamma tur ham dedup qilinmaydi

Dedup mantiqi ikkita yozuvni teng deb ko'rib, ularni bir nusxaga yig'adi. Agar teng qiymatlar baytma-bayt bir xil bo'lmasa, bir nusxa saqlash ma'lumotni yo'qotadi. Hujjat shunday holatlarni sanaydi: nondeterministic collation'li text va varchar (harf katta-kichikligi va aksentlar saqlanishi kerak), `character` (`bpchar`, chunki oxirgi bo'shliqlar), `numeric` (`1.0` va `1.00` teng, lekin ko'rinishi turlicha), `jsonb` (ichida `numeric` ishlatadi), `float4` va `float8` (`-0` va `0`), shuningdek container turlari (kompozit, massiv, range). Va operator class'dan qat'i nazar, `INCLUDE` ustunlari bor indekslarda dedup hech qachon ishlamaydi.

Qaror `CREATE INDEX` yoki `REINDEX` paytida qabul qilinadi va meta sahifada `allequalimage` bayrog'i sifatida saqlanadi (`bt_metap` ning oxirgi ustuni). Bayroq operator class'ning `equalimage` qo'llab-quvvatlash funksiyasidan olinadi: 36-darsda B-tree'ning to'rtinchi support funksiyasi sifatida uni ko'rgan edik.

### Unique indekslarda dedup: boshqa maqsad

Birlamchi kalitda dublikat bo'lmaydi, lekin `UPDATE` har qatorning yangi versiyasini ham, eski versiyasini ham indeksda qoldiradi. Eski versiya o'lik bo'lgunicha, bir xil kalitli ikki yozuv sahifada yonma-yon turadi. Agar shunday yozuvlar sahifani to'ldirsa, sahifa bo'linishi kerak, lekin bu bo'linish keraksiz: versiyalar tez yo'qoladi, sahifa esa doim shunday ajratilgan bo'lib qoladi. README buni "soxta tejash" deydi.

Shuning uchun unique indeksda dedup joy tejash uchun emas, vaqt sotib olish uchun: versiya dublikatlarini vaqtincha posting list'ga siqib, `VACUUM` yoki bottom-up deletion ishga tushishini kutadi. Unique indekslarda dedup o'tishi faqat insert paytida sahifada dublikat ko'rilganda bajariladi, shunda hech qachon dublikati bo'lmagan indekslarda behuda urinish bo'lmaydi.

### Split'dan oldingi uch qurol

`_bt_delete_or_dedup_one_page` funksiyasi (nbtinsert.c) leaf sahifa bo'linishidan oldin uch amalni ketma-ket sinaydi:

1. **Simple deletion.** Sahifadagi LP_DEAD bilan belgilangan yozuvlar o'chiriladi. Bu har doim birinchi.
2. **Bottom-up deletion.** Faqat executor "bu yozuv mantiqan o'zgarmagan dublikat" degan hint bergan bo'lsa (yoki unique indeksda dublikat ko'rilgan bo'lsa) ishga tushadi.
3. **Deduplication.** Bottom-up yetarli joy bermasa va indeks dedup'ni qo'llab-quvvatlasa (`deduplicate_items` yoqilgan, `allequalimage` rost).

Uchalasi yordam bermasagina sahifa bo'linadi. Bo'linish eng qimmat: ikkita WAL yozuvi, yangi sahifa va indeks tuzilishining doimiy o'zgarishi (38-dars).

### LP_DEAD va simple deletion

Indeks yozuvi o'z-o'zidan o'lik emas, uning TID'i ko'rsatgan heap tuple o'lik. Oddiy index scan heap tuple'ni ko'rganda uning hamma uchun o'lik ekanini aniqlasa (20-darsdagi ko'rinish qoidalari bo'yicha, hamma snapshot uchun), indeksga qaytib yozuvning `lp_flags` ini `LP_DEAD` qilib belgilaydi (`kill_prior_tuple` optimallashtirishi). Bu hint bit kabi: faqat share lock bilan o'rnatiladi. Jismoniy o'chirish esa exclusive lock talab qiladi va sahifa bo'linishi oldidan simple deletion paytida bajariladi. Faqat oddiy index scan (Bitmap scan emas) LP_DEAD qo'yadi: faqat u indeks va heap'ni sinxron aylanadi. Unique tekshiruv paytida ham LP_DEAD ko'p qo'yiladi.

### Version churn va bottom-up deletion

Non-HOT `UPDATE` (13-dars) yangi tuple versiyasi uchun har indeksga yangi yozuv qo'shadi, hatto shu indeks ustuni o'zgarmagan bo'lsa ham. Bunday indekslar uchun yozuv eski versiyaning mantiqiy dublikati: kalit bir xil, faqat TID boshqa. Hujjat bu holatni version churn deydi: bitta mantiqiy qator uchun bir necha jismoniy yozuv to'planadi.

Executor shunday yangi yozuvni indeksga qo'shayotganda `indexUnchanged` hintini beradi (`index_unchanged_by_update`, execIndexing.c). Agar leaf sahifa to'lib qolsa va hint berilgan bo'lsa, indeks bottom-up deletion o'tishini ishga tushiradi: sahifadagi dublikatlarning TID'lari ko'rsatadigan heap bloklarini tekshirib, endi hamma uchun o'lik bo'lganlarini o'chiradi. Bu `VACUUM` ning yuqoridan pastga (top-down), miqdoriy chegaralarga (autovacuum threshold) asoslangan tozalashiga qarama-qarshi, pastdan yuqoriga, sifat belgisiga asoslangan usul: har bir to'lib qolgan sahifa o'zi javob beradi.

Bottom-up deletion evristika. Hech narsa o'chirmay qolishi mumkin, shuning uchun muvaffaqiyatsizlik narxi past ushlanadi: table access method (tableam) bir o'tishda heap'ning cheklangan bloklarini (kodda `BOTTOMUP_MAX_NBLOCKS` = 6) ochadi va natija kutilganidan yomon bo'lsa, erta to'xtaydi. Hujjatga ko'ra ba'zi indekslar o'lchami hatto doimiy `UPDATE` ostida ham bir sahifaga o'smasligi mumkin, lekin baribir `VACUUM` keyin to'liq tozalashi kerak.

## Chuqurroq: posting tuple tuzilishi va qoidalar

### Posting tuple ichida

Oddiy leaf tuple: sarlavha (`t_tid` = heap TID, `t_info`), kalit. Posting list tuple'da `t_tid` maydoni boshqacha ishlatiladi (nbtree.h): uning blok qismida posting list'ning tuple ichidagi boshlanish offset'i, offset qismida esa `BT_IS_POSTING` (0x2000) bayrog'i va TID'lar soni (`BT_OFFSET_MASK` = 0x0FFF). Shuning uchun `bt_page_items` da `(16,8324)` ko'rinadi: 8324 = 8192 + 132. Hajm: 8 bayt sarlavha, 8 bayt kalit (int uchun, `MAXALIGN` bilan), keyin `6 * TID soni` bayt: 16 + 6 * 132 = 808, `itemlen` aynan shu.

Posting tuple ham sahifada joy egallaydi va 1/3 sahifa qoidasi (37-dars) unga ham taalluqli, shuning uchun uning hajmi cheklangan. Ikki chegara bor:

- `CREATE INDEX` paytida posting tuple sahifaning 10% idan oshmaydi: `MAXALIGN_DOWN(8192 * 10 / 100) - 4` = 812 bayt, ya'ni int kaliti uchun eng ko'pi 132 TID (nbtsort.c). Kod izohiga ko'ra bu fillfactor 90 da har leaf sahifada qoldiriladigan bo'sh joyning o'ndan biri.
- Lazy dedup o'tishida chegara `BTMaxItemSize / 2` = 1352 bayt, int uchun 222 TID (nbtdedup.c).

Ikkala son laboratoriyada ko'rinadi: `max_tids` 132 (build) va 222 (lazy).

### Posting list ustida amallar

Yangi yozuv mavjud posting list oralig'iga tushsa, posting list split bajariladi: u ham, sahifa bo'linishi kabi, kerakli yangi yozuvni bitta atomik amalda kiritadi. Posting list ichidagi alohida TID'lar o'lik bo'lsa, `VACUUM` ularni tuple'ni qayta yozib, massivdan olib tashlaydi (tuple'ning o'zi qoladi). LP_DEAD esa posting tuple'da faqat uning hamma TID'lari o'lik bo'lganda qo'yiladi. README bunga e'tibor qaratadi: LP_DEAD faqat boshlanish nuqtasi, asosiysi, split'dan oldin bir yaqin heap bloklarga ishora qilgan TID guruhlarini o'chiradigan biror deletion bo'lishi.

Dedup indeks mantiqini o'zgartirmagani uchun o'qish qimmatlashmaydi (hujjat: posting tuple'ni o'qish standart ko'rinishdan kam emas, kamida teng). Yozuvda esa sinash, birlashtirish va qayta yozish uchun doimiy kichik xarajat bor, ayniqsa dublikatsiz indekslarda. Hujjat shuning uchun `deduplicate_items = off` ni faqat tanlab, o'lchab bajarishni aytadi va "o'chirib qo'yish odatda foydali emas" deb qo'shadi.

### Uchta WAL yo'li

Simple va bottom-up deletion bir xil WAL yozuvidan foydalanadi (`XLOG_BTREE_DELETE`), farqi faqat qaysi TID'lar nomzod bo'lishida. Dedup alohida yozuv (`XLOG_BTREE_DEDUP`) qoldiradi. `VACUUM` esa `XLOG_BTREE_VACUUM` bilan o'chiradi. Hamma biri bitta sahifa ustida atomik amal.

## Misol: indeks hajmi, posting list va version churn laboratoriyada

### 1. Dedup bor va dedup yo'q indeks

Bir xil 50000 qatorga ikkita indeks quramiz: biri default, ikkinchisi `deduplicate_items = off`. Kalit 50 xil qiymatdan iborat, har biri 1000 marta.

```pg run
create extension pageinspect;
create table orders (id int generated always as identity, status int not null);
insert into orders (status) select (g % 50) from generate_series(1, 50000) g;
create index orders_dedup_idx on orders (status);
create index orders_plain_idx on orders (status) with (deduplicate_items = off);

select relname, pg_relation_size(oid) / 8192 as pages, reloptions
from pg_class where relname in ('orders_dedup_idx', 'orders_plain_idx') order by relname;

select itemoffset, ctid, itemlen, htid, array_length(tids, 1) as ntids, tids[1:3] as first3
from bt_page_items('orders_dedup_idx', 2) where itemoffset <= 4;

select itemoffset, ctid, itemlen, htid, array_length(tids, 1) as ntids
from bt_page_items('orders_plain_idx', 2) where itemoffset <= 4;
```

```text
 relname          | pages | reloptions
------------------+-------+-------------------------
 orders_dedup_idx | 47    | NULL
 orders_plain_idx | 139   | {deduplicate_items=off}
(2 rows)

 itemoffset | ctid      | itemlen | htid     | ntids | first3
------------+-----------+---------+----------+-------+-----------------------------------
 1          | (16,4097) | 24      | (58,44)  | NULL  | NULL
 2          | (16,8324) | 808     | (29,47)  | 132   | {"(29,47)","(29,97)","(29,147)"}
 3          | (16,8324) | 808     | (58,93)  | 132   | {"(58,93)","(58,143)","(58,193)"}
 4          | (16,8324) | 808     | (87,139) | 132   | {"(87,139)","(87,189)","(88,13)"}
(4 rows)

 itemoffset | ctid       | itemlen | htid      | ntids
------------+------------+---------+-----------+-------
 1          | (162,4097) | 24      | (161,214) | NULL
 2          | (81,44)    | 16      | (81,44)   | NULL
 3          | (81,94)    | 16      | (81,94)   | NULL
 4          | (81,144)   | 16      | (81,144)  | NULL
(4 rows)
```

Dedup indeksi deyarli uch baravar kichik. Dedup indeksi 2-sahifasida 1-element high key (pivot, `ctid` ning offset qismi 4097 = 0x1000 + 1: `BT_PIVOT_HEAP_TID_ATTR` va bitta kalit ustuni), qolganlari posting tuple'lar: `ctid` = `(16,8324)`, 132 ta TID, hajmi 808 bayt. Oddiy indeksda har yozuv 16 bayt va bitta TID. Shu sahifada posting tuple 132 yozuvni 808 baytga sig'dirdi, oddiy ko'rinish uchun 2112 bayt kerak bo'lardi.

### 2. Lazy dedup va CREATE INDEX farqi

Endi indeks avval, qatorlar keyin: indeks insert orqali to'ladi, shuning uchun posting list'lar lazy dedup o'tishlari bilan hosil bo'ladi. Keyin `REINDEX` bilan shu indeksni qayta quramiz.

```pg run
create extension pageinspect;
create table lazy_on (status int not null);
create table lazy_off (status int not null);
create index lazy_on_idx on lazy_on (status);
create index lazy_off_idx on lazy_off (status) with (deduplicate_items = off);
insert into lazy_on select g % 50 from generate_series(1, 50000) g;
insert into lazy_off select g % 50 from generate_series(1, 50000) g;

create function posting_stats(ix text)
returns table (leaf_pages bigint, posting_tuples bigint, plain_tuples bigint, max_tids int)
language sql as $$
  select count(distinct b),
         count(*) filter (where i.tids is not null),
         count(*) filter (where i.tids is null),
         max(array_length(i.tids, 1))
  from generate_series(1, pg_relation_size(ix) / 8192 - 1) b,
       lateral bt_page_items(ix, b::int) i
  where (select btpo_level from bt_page_stats(ix, b::int)) = 0
    and i.itemoffset >= case when (select btpo_next from bt_page_stats(ix, b::int)) = 0 then 1 else 2 end
$$;

select 'lazy_on_idx' as idx, pg_relation_size('lazy_on_idx') / 8192 as pages
union all select 'lazy_off_idx', pg_relation_size('lazy_off_idx') / 8192;
select * from posting_stats('lazy_on_idx');
select * from posting_stats('lazy_off_idx');

reindex index lazy_on_idx;
select pg_relation_size('lazy_on_idx') / 8192 as pages_after_reindex;
select * from posting_stats('lazy_on_idx');
```

```text
 idx          | pages
--------------+-------
 lazy_on_idx  | 52
 lazy_off_idx | 152
(2 rows)

 leaf_pages | posting_tuples | plain_tuples | max_tids
------------+----------------+--------------+----------
 50         | 214            | 6053         | 222
(1 row)

 leaf_pages | posting_tuples | plain_tuples | max_tids
------------+----------------+--------------+----------
 150        | 0              | 50000        | NULL
(1 row)

 pages_after_reindex
---------------------
 47
(1 row)

 leaf_pages | posting_tuples | plain_tuples | max_tids
------------+----------------+--------------+----------
 45         | 400            | 0            | 132
(1 row)
```

Insert orqali to'lgan indeksda oddiy yozuvlar hali ko'p (`plain_tuples`), posting list'lar lazy o'tishlarda hosil bo'lgan va ularning eng kattasi 222 TID. `REINDEX` dan keyin hamma yozuv posting list'ga yig'ilgan (`plain_tuples` = 0), hech biri 132 TID'dan oshmaydi, indeks yana ixchamlashdi. `lazy_off_idx` da posting tuple umuman yo'q va u deyarli uch baravar katta (152 sahifaga qarshi 52).

### 3. Dedup qilinmaydigan indekslar

Bir xil ma'lumotga int, text, numeric, float8 va INCLUDE bilan indekslar quramiz va `bt_metap` dagi `allequalimage` ni o'qiymiz. Pastda nega numeric va float8 teng, lekin bir xil emasligi ko'rsatilgan.

```pg run
create extension pageinspect;
create table t (i int, tx text, n numeric, f float8, pad int);
insert into t select g % 20, (g % 20)::text, g % 20, g % 20, g from generate_series(1, 20000) g;
create index t_int on t (i);
create index t_text on t (tx);
create index t_num on t (n);
create index t_flt on t (f);
create index t_incl on t (i) include (pad);
create index t_uniq on t (pad);

select c.relname, (bt_metap(c.oid::regclass::text)).allequalimage as dedup_safe,
       pg_relation_size(c.oid) / 8192 as pages
from pg_class c where c.relname like 't\_%' and c.relkind = 'i' order by 1;

select 1.0::numeric = 1.00::numeric as numeric_equal,
       1.0::numeric::text as a, 1.00::numeric::text as b,
       '-0'::float8 = 0::float8 as float_equal,
       '-0'::float8::text as neg_zero, 0::float8::text as zero;
```

```text
 relname | dedup_safe | pages
---------+------------+-------
 t_flt   | f          | 57
 t_incl  | f          | 57
 t_int   | t          | 20
 t_num   | f          | 57
 t_text  | t          | 20
 t_uniq  | t          | 57
(6 rows)

 numeric_equal | a   | b    | float_equal | neg_zero | zero
---------------+-----+------+-------------+----------+------
 t             | 1.0 | 1.00 | t           | -0       | 0
(1 row)
```

`t_int` va `t_text` bir xil 20 sahifa, `t_num`, `t_flt` va `t_incl` esa 57 sahifa, ya'ni dedup'siz. `t_uniq` da ham 57: u dedup'ga yaroqli, lekin kalitlar noyob, birlashtiriladigan narsa yo'q. Hamma indekslarda yozuvlar soni bir xil, farq faqat jismoniy ko'rinishda. Pastdagi so'rov sababini ochadi: `1.0` va `1.00` teng, lekin matn ko'rinishi turlicha, `-0` va `0` ham teng, lekin ko'rinishi turlicha. Dedup bittasini saqlab qolsa, ikkinchisi yo'qoladi.

### 4. Simple deletion: LP_DEAD hint

Indeksdan 1000 qator o'chirib tashlaymiz va diapazonni oddiy index scan bilan o'qiymiz. `bt_page_items` ning `dead` ustuni LP_DEAD belgisini ko'rsatadi.

```pg run
create extension pageinspect;
create table t (k int, pad text);
create index t_k_idx on t (k);
insert into t select g, 'x' from generate_series(1, 20000) g;
delete from t where k between 1000 and 1999;

create function dead_items() returns bigint language sql as $$
  select count(*) from generate_series(1, pg_relation_size('t_k_idx') / 8192 - 1) b,
         lateral bt_page_items('t_k_idx', b::int) i where i.dead
$$;
select dead_items() as dead_before;

set enable_seqscan = off;
set enable_bitmapscan = off;
select count(*) as visible from t where k between 900 and 2100 and pad = 'x';
select dead_items() as dead_after_index_scan;
```

```text
 dead_before
-------------
 0
(1 row)

 visible
---------
 201
(1 row)

 dead_after_index_scan
-----------------------
 1000
(1 row)
```

`DELETE` indeksga tegmaydi: yozuvlar o'sha joyida, `dead` = 0. Index scan 1000 ta o'chirilgan tuple'ni heap'da ko'rib, ularning hamma uchun o'likligini aniqlaydi va indeksdagi yozuvlarni `LP_DEAD` qiladi. Endi keyingi scan ularni heap'ga bormay o'tkazib yuboradi, sahifa to'lganda esa simple deletion ularni jismonan o'chiradi. Bitmap scan bilan bu ishlamasdi.

### 5. Version churn: commit bilan va commit'siz

Ikkita bir xil jadval: `a` ni commit bilan har UPDATE'dan keyin, `b` ni bitta tranzaksiyada yangilaymiz. Har ikkalasida `bal` ustuni o'zgaradi (kalit o'zgarishi), `id` (birlamchi kalit) esa o'zgarmaydi. UPDATE HOT bo'la olmaydi, chunki `bal` indekslangan ustun o'zgaradi; fillfactor 100 sahifalarni to'la qoldiradi.

```pg run
create table a (id int primary key, bal int not null, note text) with (fillfactor = 100);
create index a_bal_idx on a (bal);
insert into a select g, g, 'x' from generate_series(1, 20000) g;
create table b (like a including all) with (fillfactor = 100);
insert into b select * from a;
select pg_relation_size('a_pkey') / 8192 as a_pk, pg_relation_size('b_pkey') / 8192 as b_pk;

create procedure churn_commit(n int) language plpgsql as $$
begin
  for i in 1..n loop
    update a set bal = bal + 1 where id <= 2000;
    commit;
  end loop;
end $$;
call churn_commit(30);

do $$ begin
  for i in 1..30 loop
    update b set bal = bal + 1 where id <= 2000;
  end loop;
end $$;

select pg_relation_size('a_pkey') / 8192 as a_pk, pg_relation_size('b_pkey') / 8192 as b_pk,
       pg_relation_size('a_bal_idx') / 8192 as a_bal, pg_relation_size('b_bal_idx') / 8192 as b_bal;
```

```text
 a_pk | b_pk
------+------
 57   | 57
(1 row)

 a_pk | b_pk | a_bal | b_bal
------+------+-------+-------
 68   | 134  | 134   | 134
(1 row)
```

Har tranzaksiya commit qilingan jadvalda `a_pkey` 57 dan 68 sahifagacha o'sdi: eski versiyalar commit'dan keyin hamma uchun o'lik, bottom-up deletion ularni tozalab turdi. Bitta tranzaksiyadagi `b_pkey` esa 134 sahifaga o'sdi: eski versiyalar hali kerak bo'lishi mumkin, o'chirib bo'lmaydi. Kalit o'zgargan `a_bal_idx` ikkala jadvalda 134 sahifa: har yangi qiymat yangi kalit, bu dublikat emas, hint berilmaydi, eski yozuvlar `VACUUM` gacha turadi. Ish serverida uzun tranzaksiya xuddi `b` kabi ta'sir qiladi (28-dars).

### Mashq: o'chirilgan dedup'ni qaytarish

Starter indeksni `deduplicate_items = off` bilan quradi. Indeksni shunday tuzatingki, posting list'lar paydo bo'lsin va hajmi 40 sahifadan oshmasin. Eslatma: faqat parametrni o'zgartirish yetmaydi.

```pg run
create extension pageinspect;
create table events (id int generated always as identity, kind int not null, payload text);
insert into events (kind, payload) select g % 20, 'x' from generate_series(1, 30000) g;
create index events_kind_idx on events (kind) with (deduplicate_items = off);

select pg_relation_size('events_kind_idx') / 8192 as pages;
```

```pg test
select 'events_kind_idx nomi va events (kind) ustuni saqlangan' as test,
       exists (select 1 from pg_index i
               join pg_class c on c.oid = i.indexrelid
               join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
               where c.relname = 'events_kind_idx' and i.indrelid = 'events'::regclass
                 and a.attname = 'kind' and i.indnatts = 1) as ok;
select 'deduplicate_items = off olib tashlangan' as test,
       not ('deduplicate_items=off' = any (coalesce((select reloptions from pg_class where relname = 'events_kind_idx'), '{}'::text[]))) as ok;
select 'indeks dedup uchun yaroqli (allequalimage)' as test,
       (bt_metap('events_kind_idx')).allequalimage as ok;
select 'leaf sahifalarda posting list tuple''lar bor' as test,
       (select count(*) from generate_series(1, pg_relation_size('events_kind_idx') / 8192 - 1) b,
               lateral bt_page_items('events_kind_idx', b::int) i
        where i.tids is not null) > 0 as ok;
select 'indeks hajmi 40 sahifadan oshmaydi' as test,
       pg_relation_size('events_kind_idx') / 8192 <= 40 as ok;
select 'jadval o''zgarmagan: 30000 qator' as test,
       (select count(*) from events) = 30000 as ok;
```

## Qachon qo'llamaslik kerak

- Dedup'ni "ehtiyot uchun" o'chirmang. Hujjat aytadi: o'qishga hech qanday zarar yo'q, yozishdagi xarajat kichik va doimiy, dublikatli indekslarda esa foyda katta. `deduplicate_items = off` faqat o'lchov (yozuv tezligi, WAL hajmi) haqiqatan yo'qotishni ko'rsatganda, va faqat o'sha indeksda.
- `numeric`, `float4`/`float8`, `jsonb`, `bpchar` va nondeterministic collation ustunlarida dedup'dan hech narsa kutmang. Ko'p dublikatli ustunlar uchun int, bigint, deterministik text yoki enum tanlash indeks hajmini keskin kamaytiradi. Mavjud numeric ustunni o'zgartirish kerakmi yoki yo'qligini ma'lumotlar mazmuni hal qiladi: `numeric(12,2)` pul qiymatlari uchun butun sonli tiyin (bigint) ko'pincha ma'qul, lekin bu butun boshli ilovaga ta'sir qiladi.
- `INCLUDE` ustunlarini "ehtiyot uchun" qo'shmang. Ular dedup'ni butunlay o'chiradi. Ko'p dublikatli ustunda covering indeks hajmini 41-darsda alohida o'lchang.
- Bottom-up deletion'ga tayanib HOT'ni e'tiborsiz qoldirmang. HOT umuman yangi indeks yozuvini yaratmaydi, bottom-up esa yozuv yaratilgandan keyin tozalaydi. Yaxshi fillfactor (13-dars) va indekslangan ustunlarni `UPDATE` da o'zgartirmaslik hamon arzonroq.
- Dedup bilan hamma `UPDATE` dagi bloat'ni hal qilmoqchi bo'lmang. U sahifa bo'linishini kechiktiradi, lekin o'lik tuple'larni yo'q qilmaydi. Buning uchun `VACUUM` (30-dars).

## Production'da

- Indeks hajmini kuzating: `pg_relation_size`. Ko'p dublikatli ustundagi indeks kutilganidan ancha katta bo'lsa, `bt_metap` dagi `allequalimage` ni tekshiring (rost bo'lishi kerak) va `reloptions` da `deduplicate_items=off` borligini ko'ring. Ish serverida `pgstattuple` ning `pgstatindex()` funksiyasi leaf zichligini beradi.
- Indeks `deduplicate_items=off` bilan yaratilgan yoki turi dedup'ni qo'llab-quvvatlamagan bo'lsa, parametrni o'zgartirish yetmaydi: mavjud indeksni `REINDEX CONCURRENTLY` bilan qayta quring (47-dars). `ALTER INDEX ... SET (deduplicate_items = off)` faqat kelajak insertlarga ta'sir qiladi va mavjud posting list'larni yoymaydi.
- Birlamchi kalit indeksi bir xil `UPDATE` oqimida o'sib borsa, birinchi sabab uzun tranzaksiya: u eski versiyalarni o'chirishga yo'l qo'ymaydi va bottom-up ishlamaydi. `pg_stat_activity.xact_start` va `backend_xmin` ga qarang (28-dars).
- `UPDATE`larning HOT ulushi: `pg_stat_user_tables.n_tup_hot_upd` va `n_tup_upd` nisbati. HOT ulushi past bo'lsa, har `UPDATE` har indeksga yozadi: indekslangan ustunlarni kamaytirish va fillfactor'ni pasaytirish (13-dars) bottom-up'dan ko'ra samaraliroq.
- `VACUUM` indekslarni baribir bir marta to'liq aylanadi: bottom-up va dedup bu ishni kamaytiradi, bekor qilmaydi (30-dars). Indeks yozuvlari narxi 48-darsda.

## Xulosa

- Leaf sahifa to'lganda PostgreSQL bo'linishdan oldin uch usul sinaydi, shu tartibda: simple deletion (LP_DEAD yozuvlar), bottom-up deletion (versiya dublikatlari) va deduplication. Faqat hammasi yordam bermasa sahifa bo'linadi.
- Deduplication bir xil kalitli yozuvlarni bitta posting list tuple'ga birlashtiradi: kalit bir marta, keyin tartiblangan TID massivi. Laboratoriyada 50 xil qiymatli 50000 qator uchun indeks 139 emas, 47 sahifa.
- Dedup lazy: faqat split oldidan ishlaydi. `CREATE INDEX` va `REINDEX` posting list'larni sahifaga yozishdan oldin yig'adi (eng ko'pi 132 TID), lazy o'tish esa kattaroq (222 TID) posting list yaratishi mumkin.
- Teng qiymatlar bir xil ko'rinishda bo'lmasa dedup mumkin emas: numeric, float4/float8, jsonb, bpchar, nondeterministic collation, container turlari va hamma `INCLUDE` indekslari. Bayroq meta sahifada (`allequalimage`) va faqat indeks qurilganda belgilanadi.
- Unique indekslarda dedup joy tejash uchun emas, version churn'dan kelgan dublikatlarni vaqtincha sig'dirib, split'ni kechiktirish uchun.
- Bottom-up deletion non-HOT `UPDATE` da mantiqan o'zgarmagan indekslarda (masalan, birlamchi kalit) versiya dublikatlarini o'chiradi. U faqat hamma uchun o'lik versiyalarni o'chira oladi, shuning uchun uzun tranzaksiya uni to'xtatadi.
- Keyingi dars: ko'p ustunli indekslar va ustunlar tartibi.
