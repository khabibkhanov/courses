---
n: 36
slug: indeks-ichida
title: "Indeks ichida: access method interfeysi va operator class"
summary: "Indeks asosiy jadvaldan ajralgan alohida relation bo'lib, kalit qiymatni tuple'ning TID'iga bog'laydi va MVCC'dan xabarsiz. Har indeks turi access method (pg_am, handler funksiya, IndexAmRoutine) orqali ulanadi: u bayroqlar (can_order, can_unique, can_include) va funksiyalar (ambuild, aminsert, amgettuple, amgetbitmap, ambulkdelete) to'plamini beradi. Qaysi so'rov qaysi indeksga mos kelishini operator class va operator family hal qiladi (pg_opclass, pg_opfamily, pg_amop, pg_amproc, strategy raqamlari, support function'lar). text_pattern_ops misolida planner nega indeksni tanlamasligi laboratoriyada ko'rsatiladi."
duration: 55
sources:
  - id: pg-indexam
    note: "Index Access Method Interface Definition: indeks asosiy jadvaldan ajralgan secondary indeks, pg_am va handler funksiya, IndexAmRoutine struct'idagi bayroqlar va callback'lar, amgettuple va amgetbitmap farqi, amcanorder va amcanreturn"
  - id: pg-indexes
    note: "Indexes bobi va 'Operator Classes and Operator Families': har indeks ustuni uchun operator class tanlanadi, default class mavjud, text_pattern_ops kabi qo'shimcha class'lar; pg_opclass va pg_amop katalog tavsifi"
  - id: rogov
    note: "Kitobning indekslar va access method interfeysi haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; bu darsdagi har bir fakt PostgreSQL 19 hujjati, manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Jadvaldagi 50 qator uchun UPDATE faqat indekslangan b ustunini o'zgartirdi. a ustunidagi alohida indeks uchun nima ro'y beradi?"
    options:
      - "Hech narsa: a ustuni o'zgarmagani uchun a indeksiga yangi yozuv qo'shilmaydi"
      - "Eski yozuvlardagi TID yangi versiyaga joyida almashtiriladi, indeks hajmi o'zgarmaydi"
      - "U yangi tuple versiyalari uchun yangi yozuvlar oladi, chunki bunday UPDATE HOT bo'la olmaydi"
      - "a indeksi UPDATE paytida eski yozuvlarsiz to'liq qayta quriladi va ixchamlashadi"
    answer: 2
    explain: "Indeks MVCC'ni bilmaydi: har tuple versiyasi uchun alohida yozuv kerak. UPDATE b ustunini o'zgartirgani uchun yangilanish HOT bo'la olmaydi, shuning uchun a indeksi ham yangi versiyalarga yozuv oladi (laboratoriyada 100 dan 150 ga o'sdi). Eski yozuvlarni VACUUM tozalaydi. Joyida almashtirish yo'q, to'liq qayta qurish ham yo'q."
  - q: "pg_am jadvalida 'heap' qatori ham bor, amtype = 't'. Bu nimani bildiradi?"
    options:
      - "heap jadval access method'i, 'i' turi esa indeks access method'lariga tegishli"
      - "pg_am indeks access method'lari uchun, heap qatori tarixiy qoldiq va ishlatilmaydi"
      - "heap ham indeks turi: planner uni indekslar orasida eng sekini sifatida tanlaydi"
      - "amtype ustuni access method interfeysining versiyasini bildiradi, 't' eng yangisi"
    answer: 0
    explain: "PostgreSQL'da jadval saqlash ham, indeks ham access method interfeysi orqali ulanadi. amtype = 't' table AM, 'i' index AM. Ikkalasida ham amhandler funksiyasi interfeys struct'ini qaytaradi. Boshqa javoblar pg_am mazmunini noto'g'ri tasvirlaydi."
  - q: "Ustunda text_pattern_ops indeksi bor. WHERE status >= 'shipped9998' uchun planner Seq Scan tanladi, = uchun esa Index Scan. Sabab nima?"
    options:
      - "Planner tengsizlik operatorlari uchun indeksni tanlamaydi, faqat = uchun ishlatadi"
      - "Oddiy `>=` bu indeksning operator family'sida yo'q: unda uning o'rniga `~>=~` turadi"
      - "Indeks statistikasi eskirgan: ANALYZE bajarilsa, `>=` ham shu indeksdan foydalanadi"
      - "Bu indeks LIKE uchun mo'ljallangan, = uchun Index Scan chiqishi planner xatosi"
    answer: 1
    explain: "Planner indeksni so'rovdagi operator indeks ustunining operator family'sida (pg_amop) bo'lsagina ishlatadi. text_pattern_ops oilasida = bor, lekin tartib operatorlari alohida (~<~ va boshqalar), oddiy >= yo'q. Shuning uchun = indeksga mos, >= mos emas. = bilan ham ishlamasligi kerak degan fikr noto'g'ri: = oilada bor."
  - q: "Hash indeks uchun pg_indexam_has_property(..., 'can_order') false chiqdi. Bundan qanday xulosa to'g'ri?"
    options:
      - "Hash indeks unique bo'la olmaydi, chunki can_order bo'lmasa can_unique ham bo'lmaydi"
      - "Hash indeks ustida `WHERE x = 5` so'rovi Index Scan bilan bajarila olmaydi"
      - "Hash indeks tartib talab qilmaydigan bitmap scan bilan ishlaydi, boshqasi bilan emas"
      - "Hash indeks ORDER BY'ni indeks orqali bajara olmaydi va CREATE INDEX'da ASC/DESC'ni qabul qilmaydi"
    answer: 3
    explain: "can_order access method kalit tartibida qaytara olishini va ASC, DESC kabi kalit so'zlarni qabul qilishini bildiradi. Hash indeks faqat tenglikni biladi, tartib yo'q. Tenglik so'rovi esa ishlaydi, shuning uchun WHERE x = 5 ishlamaydi degan javob xato. Hash indeks bitmap scan'ni ham, oddiy Index Scan'ni ham qo'llaydi, shuning uchun faqat bitmap scan bilan ishlaydi degan javob ham noto'g'ri. can_unique alohida xossa va can_order'dan kelib chiqmaydi."
  - q: "Planner bitta indeks bo'yicha ikki usulda ishlay oladi: Index Scan va Bitmap Index Scan. Interfeys darajasida bu farq nimadan?"
    options:
      - "Ikkalasi bir xil AM funksiyasini chaqiradi, farq EXPLAIN'dagi nomda va heap o'qishda"
      - "Birinchisi `amgettuple` (TID birma-bir), ikkinchisi `amgetbitmap` (hammasi birdan)"
      - "Index Scan unique indekslar uchun, Bitmap Index Scan esa unique bo'lmaganlari uchun"
      - "Bitmap Index Scan indeksni o'qimaydi, bitmap'ni heap sahifalarini skanlab tuzadi"
    answer: 1
    explain: "amgettuple har chaqiruvda bitta TID qaytaradi va tartib hamda scan yo'nalishini qo'llaydi; amgetbitmap barcha mos TID'larni bir chaqiruvda bitmap'ga yig'adi, tartib va index-only scan yo'q, lekin indeks sahifalari qulfini kamroq almashtiradi. Access method ikkalasini ham, bittasini ham amalga oshirishi mumkin: BRIN va GIN faqat amgetbitmap'ni beradi."
  - q: "Quyidagilardan qaysi biri operator class va operator family farqini to'g'ri aytadi?"
    options:
      - "Class bitta tur uchun to'plam, family esa bir necha class va tur-aro operatorlarni birlashtiradi"
      - "Family indeks turini (btree, hash) belgilaydi, class esa shu indeksdagi saralash yo'nalishini"
      - "Ular sinonim: ikkalasi ham `pg_opclass` jadvalidagi bitta yozuvning ikki xil nomlanishidir"
      - "Class C tilidagi kengaytma turlari uchun, family esa o'rnatilgan oddiy turlar uchun ishlatiladi"
    answer: 0
    explain: "pg_opclass har bir (access method, tur) uchun class'ni saqlaydi, pg_opfamily esa ularni guruhlaydi: integer_ops oilasida int2, int4 va int8 class'lari va ular orasidagi < <= = >= > operatorlari bor (laboratoriyada integer = bigint kabi qatorlar ko'rindi). Shu sababli planner WHERE int4col = 5::int8 uchun ham indeksni ishlata oladi."
  - q: "Jamoadagi dasturchi 'barcha text ustunlarga text_pattern_ops indeks qo'yaylik, LIKE tez bo'ladi' dedi. Eng muhim qarshi dalil qaysi?"
    options:
      - "Bunday indeks har doim taxminan ikki baravar katta bo'ladi, chunki matnni ikki tartibda saqlaydi"
      - "Bitta ustunda default indeks bilan yonma-yon bunday indeks yaratishga PostgreSQL ruxsat bermaydi"
      - "U oddiy `<`, `>` va ORDER BY'ga yaramaydi, ular uchun default indeks baribir kerak"
      - "Bunday indeks keyingi INSERT'larda yangilanmaydi, shuning uchun uni muntazam qayta qurish kerak"
    answer: 2
    explain: "Pattern class'lari oddiy tartib operatorlarini bermaydi, shuning uchun diapazon so'rovlari va ORDER BY ularni ishlatmaydi. Hajm bo'yicha farq yo'q (ikkalasi ham text kalitlarini saqlaydi), yaratish ham cheklanmagan. Kerak bo'lsa ikkala indeks yaratiladi, lekin har biri yozuvlarni sekinlashtiradi (48-darsda). Bu dars laboratoriyasida >= misolida ko'rinadi."
task:
  title: "Diapazon so'rovi uchun to'g'ri operator class"
  prompt: |
    `sessions` jadvalida `token` ustuni bor va `sessions_token_idx` nomli indeks `text_pattern_ops` class'i bilan yaratilgan. Ilova esa `where token >= 'tok019990'` kabi diapazon so'rovlarini beradi: planner bu indeksni ishlatmaydi.

    Vazifa: `sessions_token_idx` ni shunday qayta yarating-ki, u `token` ustida **default operator class** (`text_ops`) bilan bo'lsin va diapazon so'rovi uni ishlatsin. Indeks nomi o'zgarmasin. Natijadan keyin jadvalga `analyze` bajaring.

    Tekshiruv katalogdan (`pg_index`, `pg_opclass`) indeks class'ini va rejani (`EXPLAIN (FORMAT JSON)` orqali) tekshiradi.
  lang: sql
  starter: |
    create table sessions (id int primary key, token text not null);
    insert into sessions select g, 'tok' || lpad(g::text, 6, '0') from generate_series(1, 20000) g;
    create index sessions_token_idx on sessions (token text_pattern_ops);
    analyze sessions;

    explain select * from sessions where token >= 'tok019990';
  solution: |
    create table sessions (id int primary key, token text not null);
    insert into sessions select g, 'tok' || lpad(g::text, 6, '0') from generate_series(1, 20000) g;
    create index sessions_token_idx on sessions (token text_pattern_ops);
    analyze sessions;

    drop index sessions_token_idx;
    create index sessions_token_idx on sessions (token);
    analyze sessions;

    explain select * from sessions where token >= 'tok019990';
  solutionNotes: |
    - `text_pattern_ops` oilasida `>=` o'rniga `~>=~` operatori bor, shuning uchun oddiy `>=` bu indeksning `pg_amop` yozuvlariga mos kelmaydi va planner indeksni ko'rib ham chiqmaydi.
    - Class `CREATE INDEX` paytida belgilanadi va keyin o'zgartirilmaydi: yagona yo'l indeksni `DROP` qilib, class'siz (ya'ni default `text_ops` bilan) qayta yaratish. Production'da jadvalni bloklamaslik uchun `CREATE INDEX CONCURRENTLY` ishlatiladi (47-darsda).
    - Default class'li indeks `=`, `<`, `<=`, `>=`, `>` va `ORDER BY token` ni qoplaydi. Prefiks `LIKE 'abc%'` kerak bo'lsa va baza collation'i `C` bo'lmasa, qo'shimcha `text_pattern_ops` indeksi kerak bo'ladi (49-darsda).
    - `analyze` indeks yaratgandan keyin jadval statistikasini yangilaydi; planner qatorlar sonini shu statistikadan baholaydi.
  checklist:
    - "sessions_token_idx hali ham mavjud va token ustida"
    - "Indeks default operator class (text_ops) bilan yaratilgan"
    - "Indeks btree"
    - "Diapazon so'rovi rejada sessions_token_idx ni ishlatadi"
    - "Eski text_pattern_ops indeksi qolmagan"
---

## Muammo

Jamoa `status` ustiga `text_pattern_ops` indeksi qo'ydi, chunki bir maqolada `LIKE 'abc%'` uchun shunday yozilgan edi. `status = 'paid2'` tez ishlaydi. Lekin `where status >= 'shipped9998'` yoki `order by status` so'rovlari baribir butun jadvalni o'qiydi, `EXPLAIN` esa indeks haqida jim. Kimdir "indeksni planner ko'rmayapti" deb `enable_seqscan = off` qiladi, natija o'zgarmaydi.

Boshqa holat: jadvalda `a` va `b` ustunlariga alohida indeks bor. Ilova faqat `b` ni yangilaydi, lekin `a` indeksi ham o'sib boradi. Va uchinchisi: yangi turdagi indeks (GIN, BRIN) haqida o'qiyapsiz, uning `CREATE INDEX` sintaksisi bir xil, xatti-harakati esa butunlay boshqacha.

Bu hodisalarning ildizi bitta: indeks nima va PostgreSQL uni qanday tanib, qaysi so'rovga mos deb biladi. Bu rasmni bilmasdan 37-49-darslardagi har bir indeks turini tushunib bo'lmaydi. Bu dars ularning umumiy asosini beradi: indeks relation sifatida, access method interfeysi va operator class.

## Asosiy g'oya

### Indeks asosiy jadvaldan ajralgan relation

PostgreSQL'dagi barcha indekslar secondary indeks: ular jadval faylidan jismonan ajralgan. Har indeks o'zining faylida saqlanadi va `pg_class` da alohida qator bilan (`relkind = 'i'`) tasvirlanadi. Indeks mohiyatan "kalit qiymat dan TID'ga" xaritasi. TID (tuple identifier) tuple'ning jadvaldagi joyi: sahifa raqami va sahifa ichidagi item raqami (8-darsda). Shu ikki raqam jadvaldan aniq tuple'ni olish uchun yetarli.

Eng muhim oqibat: indeks MVCC'dan xabarsiz. Indeks uchun har tuple versiyasi mustaqil obyekt. UPDATE qatorning yangi versiyasini yaratganda, hujjatga ko'ra, kalit qiymat o'zgarmagan bo'lsa ham indeksga yangi yozuv kerak (faqat HOT yangilanish bundan mustasno, 13-darsda). Eski versiyalarning yozuvlarini esa tuple'larning o'zi tozalanganda VACUUM olib tashlaydi. Buni quyida laboratoriyada sanab ko'ramiz.

### Access method: indeks turini ulash

Har indeks turi (btree, hash, gin, gist, spgist, brin) access method (AM) deb ataladi. U `pg_am` katalogida nom va handler funksiya bilan ro'yxatdan o'tadi. Handler `IndexAmRoutine` struct'iga ko'rsatgich qaytaradi, shuning uchun yadro indeks turining ichini bilmaydi: u faqat shu struct bilan gaplashadi. Yangi indeks turini qo'shimcha kod sifatida yozib, `CREATE ACCESS METHOD` bilan ulash mumkin. Qiziq tafsilot: `pg_am` da jadval saqlash usuli ham turadi (`heap`, `amtype = 't'`), indekslar esa `amtype = 'i'` bilan.

`IndexAmRoutine` ikki qismdan iborat. Birinchisi bayroqlar, ular access method'ning o'zgarmas xossalarini aytadi:

| Bayroq | Ma'nosi |
|---|---|
| `amcanorder` | kalit tartibida qaytara oladi, `ASC` va `DESC` ni qabul qiladi |
| `amcanunique` | UNIQUE indeks yarata oladi |
| `amcanmulticol` | bir necha ustunli indeks yarata oladi |
| `amcaninclude` | `INCLUDE` ustunlarini qabul qiladi (41-darsda) |
| `amsearcharray` | `col = ANY(massiv)` ni indeksning o'zi bajaradi |
| `amsearchnulls` | `IS NULL` va `IS NOT NULL` ni indeksdan oladi |
| `amcanreturn` funksiyasi | kalit qiymatni indeksdan qaytara oladi (index-only scan uchun) |

Ikkinchi qism callback funksiyalar, haqiqiy ishni shular qiladi. Qurish: `ambuild` (`CREATE INDEX`). Yozuv qo'shish: `aminsert` (har INSERT yoki yangi tuple versiyasida). Qidiruv: `ambeginscan`, `amrescan`, `amgettuple` yoki `amgetbitmap`, `amendscan`. Tozalash: `ambulkdelete` va `amvacuumcleanup` (VACUUM chaqiradi, 30-darsda). Va `amcostestimate`: planner uchun indeks scan'ining narxini baholaydi (48-darsda).

Qidiruvda ikki yo'l bor. `amgettuple` har chaqiruvda bitta TID qaytaradi, tartibni va orqaga yurishni qo'llaydi: Index Scan va Index Only Scan shu orqali ishlaydi. `amgetbitmap` barcha mos TID'larni bir chaqiruvda tartibsiz bitmap sifatida beradi: Bitmap Index Scan. Bitmap'da tartib va index-only scan yo'q, lekin indeks sahifalarini qulflash va qulfni qaytarish almashinuvi kamayadi. Access method ikkalasini yoki bittasini amalga oshirishi mumkin. Indeks tuple'ni jadvaldan olish va ko'rinishini tekshirish bilan shug'ullanmaydi: u faqat TID qaytaradi, qolgan ishni executor bajaradi.

### Operator class va operator family

Access method kalit turi haqida hech narsa bilmaydi: btree `integer` ni ham, `text` ni ham, `inet` ni ham saralay olishi uchun ularni qanday taqqoslashni kimdir aytishi kerak. Planner esa `WHERE a OP b` dagi `OP` bu indeksga mos yoki yo'qligini bilishi kerak. Ikkala vazifani **operator class** hal qiladi: bitta access method va bitta ma'lumot turi uchun (1) indeks qo'llay oladigan operatorlar va ularning **strategy raqamlari**, (2) access method ishlatadigan **support function**'lar to'plami.

btree uchun strategy raqamlari qat'iy: 1 - `<`, 2 - `<=`, 3 - `=`, 4 - `>=`, 5 - `>`. Support function 1 (taqqoslash funksiyasi, `<0`, `0` yoki `>0` qaytaradi) majburiy. Qolganlari ixtiyoriy: 2 - sortsupport (tezroq saralash), 3 - `in_range` (window funksiyalarning `RANGE` freymlari uchun), 4 - `equalimage` (deduplication xavfsizligi, 39-darsda), 5 - class parametrlari, 6 - skipsupport (skip scan, 40-darsda).

Operator class'lar **operator family**'ga birlashadi. Masalan `integer_ops` oilasida `int2`, `int4` va `int8` class'lari va ular orasidagi tur-aro operatorlar (`int4 = int8`) bor. Shu tufayli planner `int4` ustunli indeksni `where x = 5::bigint` uchun ham ishlata oladi. Family ichidagi barcha tur uchun tenglik ekvivalentlik munosabati, tartib esa to'liq tartib bo'lishi shart: aks holda btree saralab bo'lmaydi. Hujjatdagi misol: `float8` bilan `numeric` bir oilada bo'la olmaydi, chunki `numeric` ni `float8` ga o'tkazib taqqoslanadi va tranzitivlik buziladi.

Har tur uchun bitta class default deb belgilangan (`pg_opclass.opcdefault`). `CREATE INDEX ... (token)` class ko'rsatilmasa shuni oladi. Boshqa class kerak bo'lsa ustun nomidan keyin yoziladi: `(token text_pattern_ops)`. Planner qarori shunday: so'rovdagi operator indeks ustunining operator family'sida (`pg_amop`) bo'lsagina va operand'lar turi mos bo'lsagina indeks shu so'rovga yaroqli deb hisoblanadi.

## Chuqurroq: katalog va xossalar

Hamma shu mexanizm katalogda yotadi, shuning uchun uni SQL bilan o'qish mumkin.

- `pg_am`: access method nomi (`amname`), handler (`amhandler`), turi (`amtype`).
- `pg_opfamily`: oilalar. `pg_opclass`: class'lar, ularning `opcmethod` (qaysi AM), `opcintype` (qaysi tur), `opcdefault`, `opcfamily`.
- `pg_amop`: oila ichidagi operatorlar: `amopstrategy` (strategy raqami), `amoplefttype`, `amoprighttype`, `amopopr`. `amoppurpose` qidiruv ('s') yoki tartiblash ('o') uchunligini bildiradi.
- `pg_amproc`: oila ichidagi support function'lar: `amprocnum` (support raqami), tur juftligi, funksiya.
- `pg_index`: har indeks uchun mantiqiy tarkib: `indkey` (qaysi ustunlar), `indclass` (har ustun uchun class), `indoption` (DESC, NULLS FIRST bitlari), `indnkeyatts` (kalit ustunlar soni) va `indnatts` (INCLUDE bilan birga jami ustun).

Xossalarni to'g'ridan-to'g'ri so'rash mumkin: `pg_indexam_has_property(am_oid, 'can_order')` access method uchun, `pg_index_has_property(indeks, 'bitmap_scan')` aniq indeks uchun, `pg_index_column_has_property(indeks, ustun_raqami, 'returnable')` ustun uchun. Hujjat quyidagi nomlarni beradi: AM uchun `can_order`, `can_unique`, `can_multi_col`, `can_exclude`, `can_include`; indeks uchun `clusterable`, `index_scan`, `bitmap_scan`, `backward_scan`; ustun uchun `asc`, `desc`, `nulls_first`, `nulls_last`, `orderable`, `distance_orderable`, `returnable`, `search_array`, `search_nulls`.

Yana bir nozik joy: lossy indekslar. Access method indeks "bu TID'lar mos kelishi mumkin" deb qaytarib, aniq tekshirishni yadroga topshirishi mumkin: shunda executor har tuple uchun shartni qayta tekshiradi (recheck). Bunday indeksda ortiqcha TID bo'lishi mumkin, lekin yo'qolgani bo'lmaydi. Shu sababli EXPLAIN'da `Recheck Cond` va `Rows Removed by Index Recheck` qatorlari ko'rinishi mumkin (GiST, GIN, BRIN uchun xos, 44-46-darslarda). btree esa aniq natija qaytaradi.

Va yana: `UNIQUE` cheklovini access method o'zi ta'minlaydi. Yadro faqat `amcanunique` bayrog'iga qaraydi, dublikatni topish va rad etish btree kodida bajariladi. Shuning uchun faqat btree unique indeks yarata oladi, laboratoriyada ham shuni ko'rasiz.

## Misol: indeks relation'ini va katalogni o'qiymiz

Birinchi blok indeksning MVCC'ni bilmasligini isbotlaydi. Jadvalda 100 qator, ikki indeks: `a` va `b` ustunlarida. `pageinspect` ning `bt_page_items` funksiyasi indeks sahifasidagi yozuvlarni qaytaradi (kichik indeks bitta sahifaga, blok 1 ga sig'adi, sahifa tuzilishi 37-darsda). Faqat `b` ni o'zgartiramiz.

```pg run
create extension pageinspect;
create table acc (id int primary key, a int, b int);
insert into acc select g, g, g from generate_series(1, 100) g;
create index acc_a_idx on acc (a);
create index acc_b_idx on acc (b);

select count(*) as a_entries from bt_page_items('acc_a_idx', 1);
update acc set b = b + 1000 where id <= 50;
select count(*) as a_entries_after_update from bt_page_items('acc_a_idx', 1);
select count(*) as b_entries_after_update from bt_page_items('acc_b_idx', 1);
vacuum acc;
select count(*) as a_entries_after_vacuum from bt_page_items('acc_a_idx', 1);
select count(*) as b_entries_after_vacuum from bt_page_items('acc_b_idx', 1);
```

```text
 a_entries
-----------
 100
(1 row)

 a_entries_after_update
------------------------
 150
(1 row)

 b_entries_after_update
------------------------
 150
(1 row)

 a_entries_after_vacuum
------------------------
 100
(1 row)

 b_entries_after_vacuum
------------------------
 100
(1 row)
```

UPDATE faqat `b` ustunini o'zgartirdi, lekin 50 ta qator uchun yangi tuple versiyalari paydo bo'ldi va ular HOT bo'la olmadi, chunki `b` indekslangan. `acc_a_idx` kalitlari o'zgarmagan bo'lsa ham 100 dan 150 gacha o'sdi: yangi tuple versiyasi uchun a indeksi ham yangi yozuv oldi. `acc_b_idx` ham 150 ta. `VACUUM` eski versiyalarni tozalaganda ularning indeks yozuvlari ham ketdi va ikkala indeks 100 ga qaytdi. Indeks hajmini o'zgartirgan narsa UPDATE'ning qaysi ustunga tegishida emas, tuple versiyalarining soni ekan. 48-darsda shu hodisaning narxini (write amplification) ko'ramiz.

Endi access method'lar va ularning bayroqlari. Quyidagi so'rov har indeks AM uchun `pg_am` qatorini va hujjatdagi xossalarini ko'rsatadi.

```pg run
select a.amname, a.amtype,
       pg_indexam_has_property(a.oid, 'can_order') as can_order,
       pg_indexam_has_property(a.oid, 'can_unique') as can_unique,
       pg_indexam_has_property(a.oid, 'can_multi_col') as can_multi_col,
       pg_indexam_has_property(a.oid, 'can_exclude') as can_exclude,
       pg_indexam_has_property(a.oid, 'can_include') as can_include
from pg_am a
order by a.amtype desc, a.amname;
```

```text
 amname | amtype | can_order | can_unique | can_multi_col | can_exclude | can_include
--------+--------+-----------+------------+---------------+-------------+-------------
 heap   | t      | NULL      | NULL       | NULL          | NULL        | NULL
 brin   | i      | f         | f          | t             | f           | f
 btree  | i      | t         | t          | t             | t           | t
 gin    | i      | f         | f          | t             | f           | f
 gist   | i      | f         | f          | t             | t           | t
 hash   | i      | f         | f          | f             | t           | f
 spgist | i      | f         | f          | f             | t           | t
(7 rows)
```

`heap` qatori `amtype = 't'` (table AM), qolganlari `i`. Faqat `btree` `can_order` va `can_unique` ga ega: saralash va UNIQUE shu sababli faqat unda mumkin. `hash` va `spgist` bir necha ustunli indeks yarata olmaydi. `can_include` btree, gist va spgist'da bor. Exclusion constraint (`can_exclude`) esa btree, hash, gist va spgist'da ishlaydi.

Bitta btree indeksning o'zi va uning ustun xossalari:

```pg run
create table orders (id int primary key, customer_id int, status text);
insert into orders select g, g % 1000, (array['new','paid','shipped'])[g % 3 + 1] || g from generate_series(1, 20000) g;
create index orders_customer_idx on orders (customer_id);

select i.relname, i.relkind, a.amname,
       pg_index_has_property(i.oid, 'index_scan') as index_scan,
       pg_index_has_property(i.oid, 'bitmap_scan') as bitmap_scan,
       pg_index_has_property(i.oid, 'backward_scan') as backward_scan
from pg_class i join pg_am a on a.oid = i.relam
where i.relname = 'orders_customer_idx';

select p as property, pg_index_column_has_property('orders_customer_idx'::regclass, 1, p) as value
from unnest(array['asc','desc','orderable','returnable','search_array','search_nulls','distance_orderable']) as p;
```

```text
 relname             | relkind | amname | index_scan | bitmap_scan | backward_scan
---------------------+---------+--------+------------+-------------+---------------
 orders_customer_idx | i       | btree  | t          | t           | t
(1 row)

 property           | value
--------------------+-------
 asc                | t
 desc               | f
 orderable          | t
 returnable         | t
 search_array       | t
 search_nulls       | t
 distance_orderable | f
(7 rows)
```

Indeks `relkind = 'i'` bilan `pg_class` da alohida relation sifatida turibdi. Ustun oldinga tartibda saralanadi (`asc` true), qiymatni qaytara oladi (`returnable`: index-only scan mumkin) va `= ANY(massiv)` ni indeksning o'zi bajaradi (`search_array`). Masofa bo'yicha tartiblash (`distance_orderable`) btree'da yo'q: u GiST ning xossasi.

Endi operator class'lar. Avval `integer_ops` oilasining `int4 OP int4` operatorlari va btree support function'lari, keyin `text_pattern_ops` oilasi.

```pg run
select o.oprname, am.amopstrategy as strategy
from pg_amop am
join pg_opfamily f on f.oid = am.amopfamily
join pg_operator o on o.oid = am.amopopr
join pg_am a on a.oid = am.amopmethod
where a.amname = 'btree' and f.opfname = 'integer_ops'
  and am.amoplefttype = 'int4'::regtype and am.amoprighttype = 'int4'::regtype
order by am.amopstrategy;

select p.amprocnum as support_no, p.amproc::regproc as support_function
from pg_amproc p
join pg_opfamily f on f.oid = p.amprocfamily
join pg_am a on a.oid = f.opfmethod
where a.amname = 'btree' and f.opfname = 'integer_ops'
  and p.amproclefttype = 'int4'::regtype and p.amprocrighttype = 'int4'::regtype
order by p.amprocnum;

select o.oprname, am.amopstrategy as strategy
from pg_amop am
join pg_opfamily f on f.oid = am.amopfamily
join pg_operator o on o.oid = am.amopopr
join pg_am a on a.oid = am.amopmethod
where a.amname = 'btree' and f.opfname = 'text_pattern_ops'
order by am.amopstrategy;
```

```text
 oprname | strategy
---------+----------
 <       | 1
 <=      | 2
 =       | 3
 >=      | 4
 >       | 5
(5 rows)

 support_no | support_function
------------+---------------------
 1          | btint4cmp
 2          | btint4sortsupport
 3          | pg_catalog.in_range
 4          | btequalimage
 6          | btint4skipsupport
(5 rows)

 oprname | strategy
---------+----------
 ~<~     | 1
 ~<=~    | 2
 =       | 3
 ~>=~    | 4
 ~>~     | 5
(5 rows)
```

Birinchi jadval btree strategy raqamlarini ko'rsatadi: 1 `<`, 2 `<=`, 3 `=`, 4 `>=`, 5 `>`. Ikkinchi jadval `int4` uchun support function'lar: 1 taqqoslash (`btint4cmp`), 2 sortsupport, 3 `in_range`, 4 `equalimage`, 6 skipsupport. 5 raqami yo'q, hujjat ham yozadi: hozircha hech bir btree class'ida options funksiyasi yo'q. Uchinchi jadvalda `text_pattern_ops` uchun bir xil raqamlar boshqa operatorlarga ega: `~<~`, `~<=~`, `=`, `~>=~`, `~>~`. Oddiy `>=` bu oilada yo'q.

Endi buning planner uchun oqibati. Avval faqat `text_pattern_ops` indeksi bor.

```pg run
create table orders (id int primary key, customer_id int, status text);
insert into orders select g, g % 1000, (array['new','paid','shipped'])[g % 3 + 1] || g from generate_series(1, 20000) g;
create index orders_status_pat_idx on orders (status text_pattern_ops);
analyze orders;

explain select * from orders where status = 'paid2';
explain select * from orders where status >= 'shipped9998';

create index orders_status_idx on orders (status);
analyze orders;

explain select * from orders where status >= 'shipped9998';

select c.relname, a.amname, oc.opcname, oc.opcdefault
from pg_index i
join pg_class c on c.oid = i.indexrelid
join pg_am a on a.oid = c.relam
join pg_opclass oc on oc.oid = i.indclass[0]
where i.indrelid = 'orders'::regclass
order by c.relname;
```

```text
Index Scan using orders_status_pat_idx on orders  (cost=0.29..8.30 rows=1 width=18)
  Index Cond: (status = 'paid2'::text)

Seq Scan on orders  (cost=0.00..374.00 rows=2 width=18)
  Filter: (status >= 'shipped9998'::text)

Index Scan using orders_status_idx on orders  (cost=0.29..8.30 rows=1 width=18)
  Index Cond: (status >= 'shipped9998'::text)

 relname               | amname | opcname          | opcdefault
-----------------------+--------+------------------+------------
 orders_pkey           | btree  | int4_ops         | t
 orders_status_idx     | btree  | text_ops         | t
 orders_status_pat_idx | btree  | text_pattern_ops | f
(3 rows)
```

`=` pattern indeksga mos (3-strategiya shu oilada bor), shuning uchun Index Scan. `>=` oilada yo'q, shuning uchun Seq Scan: bu qaror narx hisobidan emas, indeks umuman nomzod bo'lmaganidan. Default class'li `orders_status_idx` yaratilgach, shu so'rov Index Scan oladi. Oxirgi so'rov har indeksning class'ini `pg_index.indclass` orqali ko'rsatadi: bu ustun indeksning har ustuni uchun class OID'larini saqlaydi.

### Mashq: diapazon so'rovi uchun to'g'ri operator class

Starter `sessions` jadvalida `token` ustuni uchun `text_pattern_ops` indeksi yaratadi va diapazon so'rovining rejasini ko'rsatadi. Reja Seq Scan. Vazifa: `sessions_token_idx` ni default class bilan qayta yarating.

```pg run
create table sessions (id int primary key, token text not null);
insert into sessions select g, 'tok' || lpad(g::text, 6, '0') from generate_series(1, 20000) g;
create index sessions_token_idx on sessions (token text_pattern_ops);
analyze sessions;

explain select * from sessions where token >= 'tok019990';
```

```pg test
select 'sessions_token_idx indeksi mavjud' as test,
       exists (select 1 from pg_indexes where tablename = 'sessions' and indexname = 'sessions_token_idx') as ok;
select 'indeks btree' as test,
       exists (select 1 from pg_class c join pg_am a on a.oid = c.relam where c.relname = 'sessions_token_idx' and a.amname = 'btree') as ok;
select 'indeks token ustida, bitta kalit ustun bilan' as test,
       exists (select 1 from pg_index i join pg_class c on c.oid = i.indexrelid
               join pg_attribute att on att.attrelid = i.indrelid and att.attnum = i.indkey[0]
               where c.relname = 'sessions_token_idx' and att.attname = 'token' and i.indnkeyatts = 1) as ok;
select 'indeks default operator class (text_ops) bilan' as test,
       exists (select 1 from pg_index i join pg_class c on c.oid = i.indexrelid
               join pg_opclass oc on oc.oid = i.indclass[0]
               where c.relname = 'sessions_token_idx' and oc.opcname = 'text_ops') as ok;
create function plan_uses(q text, idx text) returns boolean language plpgsql as $f$
declare p json;
begin
  execute 'explain (format json) ' || q into p;
  return p::text like '%' || idx || '%';
end $f$;
select 'diapazon so''rovi sessions_token_idx ni ishlatadi' as test,
       plan_uses('select * from sessions where token >= ''tok019990''', 'sessions_token_idx') as ok;
```

## Qachon qo'llamaslik kerak

- "Hamma narsaga text_pattern_ops" qoidasi noto'g'ri. Pattern class'lar oddiy tartib operatorlarini bermaydi, shuning uchun diapazon va `ORDER BY` uchun alohida default class'li indeks kerak. Aksincha ham: agar baza collation'i `C` bo'lsa (laboratoriyada shunday), default class o'zi prefiks `LIKE` ni qamray oladi va pattern indeks ortiqcha. Qaror qabul qilishdan oldin `datcollate` va real so'rovlarni ko'ring (49-darsda).
- Indeks "tezlashtiruvchi" emas, u har yozuvda narx to'laydigan qo'shimcha struktura. Har tuple versiyasi har indeksga yozuv qo'shadi (yuqoridagi laboratoriya), shuning uchun ishlatilmaydigan indekslar sof zarar (48-darsda).
- Access method'ni odatga qarab tanlamang. btree universal, lekin tenglik uchun hash, massiv va jsonb uchun GIN, ulkan va tartibli jadval uchun BRIN ba'zan to'g'riroq. Tanlovning o'zi `can_*` bayroqlariga qarab boshlanadi: unique kerakmi (faqat btree), tartib kerakmi (btree), INCLUDE kerakmi.
- `enable_seqscan = off` indeks nomzod emas bo'lgan holatni hal qilmaydi. Bu parametr Seq Scan narxini ulkan qiladi, lekin operator oilada yo'q bo'lsa planner indeksni baribir ko'rmaydi. Avval `pg_amop` ni tekshiring.
- Operator class'ni indeks yaratilgandan keyin o'zgartirib bo'lmaydi: yagona yo'l qayta yaratish. Katta jadvalda buni `CREATE INDEX CONCURRENTLY` va keyin eskisini `DROP` bilan qiling (47-darsda).
- Custom operator class yozish katta mas'uliyat: noto'g'ri tartib (masalan tranzitivlik buzilgan) indeksni jimgina buzadi, qidiruv ba'zi qatorlarni topmay qo'yadi. Faqat kerak bo'lganda va `amcheck` bilan tekshirib (81-darsda).

## Production'da

- Barcha indekslarning access method'i va class'ini ko'rish uchun yuqoridagi `pg_index` va `pg_opclass` bog'lanishidan foydalaning. `opcdefault = false` bo'lgan indekslar maxsus maqsadga yaratilgan: ularning har biri uchun mos so'rov borligini tekshiring.
- `text` va `varchar` ustunlarida `text_pattern_ops` va `varchar_pattern_ops` indekslarini toping va ular yonida default class'li indeks bor-yo'qligini tekshiring. Diapazon so'rovlari uchun ko'pincha ikkalasi ham kerak.
- Indeks haqiqatan ishlatilayotganini `pg_stat_user_indexes.idx_scan` ko'rsatadi. Nol bo'lib qolgan indeks yozuv narxini to'lab foyda bermayapti.
- Qidiruv so'rovida indeks ishlatilmasa tartib shunday: (1) so'rovdagi operator va ustun turi, indeks class'ining oilasida bormi (`pg_amop`); (2) so'rov tuzilishi shu indeksga mosmi (ustun funksiya ichida emasmi, 42-darsda); (3) faqat shundan keyin narx va statistika (50-54-darslarda).
- `CREATE INDEX` va `REINDEX` uzun operatsiyalar: ularni 47-darsdagidek ehtiyotkorlik bilan rejalang.

## Xulosa

- Indeks asosiy jadvaldan ajralgan relation: kalitdan TID'ga xarita. U MVCC'ni bilmaydi, har tuple versiyasi uchun yozuv oladi va eski yozuvlar VACUUM bilan ketadi.
- Access method (`pg_am`) indeks turini yadroga `IndexAmRoutine` orqali ulaydi: bayroqlar (`can_order`, `can_unique`, `can_include`) va callback'lar (`ambuild`, `aminsert`, `amgettuple`, `amgetbitmap`, `ambulkdelete`, `amcostestimate`).
- `amgettuple` TID'larni birma-bir tartib bilan qaytaradi (Index Scan), `amgetbitmap` hammasini bir chaqiruvda tartibsiz beradi (Bitmap Index Scan).
- Operator class bitta tur uchun operatorlar (strategy raqamlari) va support function'larni beradi, operator family tur-aro operatorlar bilan class'larni guruhlaydi. Planner indeksni faqat so'rovdagi operator indeks ustunining family'sida (`pg_amop`) bo'lsa ko'radi.
- `text_pattern_ops` kabi maxsus class `=` ni beradi, lekin oddiy `<` va `>=` ni bermaydi: diapazon va `ORDER BY` uchun default class kerak.
- Keyingi dars: btree access method'ning ichi: sahifalar, high key va Lehman-Yao tuzilishi.
