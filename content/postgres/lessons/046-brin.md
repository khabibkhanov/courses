---
n: 46
slug: brin
title: "BRIN: katta, tartibli jadvallar uchun"
summary: "BRIN (Block Range Index) har block range (pages_per_range, default 128 sahifa) uchun faqat umumlashtirilgan ma'lumot saqlaydi (minmax: eng kichik va eng katta qiymat), shuning uchun yuz million qatorli jadvalda ham indeks kilobaytlarda o'lchanadi. Faqat jadvaldagi fizik joylashuv bilan qiymat o'rtasida korrelyatsiya bo'lganda ishlaydi (pg_stats.correlation). Lossy bitmap scan, unsummarized range'lar, VACUUM va brin_summarize_new_values, minmax-multi, bloom va inclusion opclass'lar, BRIN va HOT, pageinspect bilan brin_page_items."
duration: 50
sources:
  - id: pg-brin
    note: "BRIN Indexes bo'limi: block range, pages_per_range, har range uchun summary, lossy bitmap scan, unsummarized range'lar va ularni VACUUM, autosummarize hamda brin_summarize_new_values bilan summarizatsiya qilish, brin_desummarize_range, minmax/inclusion/bloom/minmax-multi opclass'lar"
  - id: rogov
    note: "Kitobning BRIN haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; xossalar va parametrlar 19 hujjati, manba kodi (brinhandler) va laboratoriya natijalari bilan qayta tekshirilgan"
  - id: pg-indexes
    note: "Indexes bobi: indeks turlari va ularning qo'llanilish sohalari; BRIN bu yerda B-tree'dan farqli, juda katta jadvallar uchun mo'ljallangan summarizing indeks sifatida"
quiz:
  - q: "100 000 qatorli jadval 8,9 MB, created_at bo'yicha B-tree 2,3 MB, BRIN esa 24 KB. BRIN nega bunchalik kichik?"
    options:
      - "BRIN har qatorning qiymatini kuchli siqib, B-tree'dan ancha zich saqlaydi"
      - "BRIN har blok oralig'i uchun min va max saqlaydi, har qator uchun emas"
      - "BRIN jadvalning oxirgi 128 sahifasini indekslab, eski qismini tashlab ketadi"
      - "BRIN har sahifadagi birinchi qator qiymatini saqlaydi, qolganlarini emas"
    answer: 1
    explain: "BRIN indeks tuple'i bitta block range uchun umumlashtirilgan ma'lumot (minmax opclass'da min va max). Yozuvlar soni = jadval sahifalari / pages_per_range. Bu holda 1088 / 128 = 9 yozuv. Siqish yo'q, hamma sahifa qoplanadi va NULL ham alohida belgilanadi."
  - q: "Jadvalga tasodifiy tartibda yozilgan created_at ustida BRIN indeks bor, pg_stats.correlation = -0.001. So'rov 600 qatorni qidiradi. Nima kuzatiladi?"
    options:
      - "BRIN xato qaytaradi: correlation nolga yaqin ustunda indeks yaroqsiz bo'ladi"
      - "Planner BRIN o'rniga o'zi vaqtinchalik B-tree quradi va undan foydalanadi"
      - "Seq Scan tanlanadi: deyarli hamma range mos keladi, BRIN foyda bermaydi"
      - "BRIN baribir tez ishlaydi, chunki created_at vaqt bo'lgani uchun monotondir"
    answer: 2
    explain: "BRIN faqat ustun qiymati jadvaldagi joylashuv bilan bog'liq bo'lganda ishlaydi. Tasodifiy tartibda har range ning min va max'i deyarli butun diapazonni qamraydi, shuning uchun har range so'rovga mos nomzod bo'ladi. Laboratoriyada enable_seqscan = off bilan ham 576 ta lossy sahifa o'qildi. 'BRIN baribir tez ishlaydi' tasavvuri noto'g'ri: monotonlik jadvaldagi joylashuvga tegishli, SQL qiymatiga emas."
  - q: "pages_per_range ni 128 dan 16 ga tushirdik: indeks 3 sahifa bo'lib qoldi (avval ham shu), 10 daqiqalik oraliq so'rovi esa 128 emas, 16 ta heap sahifasini o'qidi. Bu nimani bildiradi?"
    options:
      - "Kichik pages_per_range istalgan jadvalda tezroq va arzonroq natija beradi"
      - "pages_per_range natija qatorlarini o'zgartiradi: aniqroq summary kam qator beradi"
      - "Kichikroq range aniqroq summary beradi, evaziga indeks kattalashishi mumkin"
      - "pages_per_range INSERT tezligiga ta'sir qiladi, o'qishdagi farq tasodifiydir"
    answer: 2
    explain: "Hujjat: son qancha kichik bo'lsa, indeks tuple'lari ko'p (indeks kattaroq), lekin summary aniqroq va ko'proq blok o'tkazib yuboriladi. Laboratoriyada indeks hali 3 sahifada qolgani uchun narx sezilmadi, o'qish esa 8 baravar kamaydi. Lekin har doim 'kichikroq yaxshi' emas: juda kichik qiymat indeksni kattalashtiradi va BRIN'ning afzalligini yo'qotadi."
  - q: "Katta INSERT'dan keyin so'rov BRIN bilan kutilganidan ko'p sahifa o'qidi (lossy=191, keyin brin_summarize_new_values dan so'ng 128). Sabab nima?"
    options:
      - "BRIN indeksi katta INSERT paytida buzilgan va summarizatsiya uni tuzatgan"
      - "pages_per_range katta INSERT'dan keyin avtomatik oshib, range'lar yiriklashgan"
      - "Planner statistikani yangilamagan, funksiya esa ANALYZE'ni ham bajarib bergan"
      - "Yangi sahifalar summarizatsiya qilinmagan range'da edi va doim nomzod bo'lgan"
    answer: 3
    explain: "Yangi sahifa oxirgi summarizatsiya qilingan range'dan tashqarida ochilsa, uning range'i summary tuple olmaydi va BRIN uni har doim nomzod deb qaytaradi. VACUUM, autosummarize yoki brin_summarize_new_values range'ni summarizatsiya qiladi. Laboratoriyada 63 ta qo'shimcha sahifa shundan edi: 128 + 63 = 191."
  - q: "BRIN indeksli so'rov rejasida nega doim Bitmap Index Scan va Bitmap Heap Scan ko'rinadi, oddiy Index Scan emas?"
    options:
      - "Planner BRIN'ni Index Scan uchun qimmat deb baholab, bitmap yo'lini tanlaydi"
      - "BRIN aniq TID emas, blok oraliqlarini biladi: faqat bitmap beradi"
      - "BRIN unique indeks emas, unique bo'lmagan indekslarda Index Scan ishlamaydi"
      - "Rejadagi Index Scan nomi B-tree uchun, boshqa turlar Bitmap deb chiqariladi"
    answer: 1
    explain: "BRIN individual TID'larni emas, block range'ni biladi, shuning uchun natija aniq qatorlar ro'yxati emas, sahifalar bitmap'i. Heap'da shartni qayta tekshirish (Recheck Cond) shart: Rows Removed by Index Recheck ortiqcha qatorlar sonini ko'rsatadi. Laboratoriyada 600 ta kerakli qator uchun 11816 ta ortiqcha qator o'qildi."
  - q: "Quyidagi jadvallardan qaysi birida BRIN indeks eng ko'p foyda beradi?"
    options:
      - "telemetry: faqat qo'shiladigan jadval, recorded_at oralig'i bo'yicha, 10 milliard qator"
      - "payments: status har kuni tasodifiy yangilanadi, qidiruv status bo'yicha bo'ladi"
      - "orders: email bo'yicha UNIQUE cheklov va nuqtaviy qidiruv kerak bo'lgan jadval"
      - "users: id = uuid_generate_v4() bo'yicha nuqtaviy qidiruvlar ko'p bo'ladigan jadval"
    answer: 0
    explain: "BRIN uchun ideal: faqat qo'shiladigan (append-only) jadval, vaqt kabi monoton ustun (yuqori korrelyatsiya), oraliq so'rovlar va juda katta hajm. Tasodifiy UUID va tasodifiy yangilanadigan status korrelyatsiyasi yo'q, UNIQUE esa BRIN bilan mumkin emas."
  - q: "BRIN indeksi bor ustundagi qiymat UPDATE qilinganda HOT update ishlashi mumkinmi?"
    options:
      - "Yo'q: istalgan indekslangan ustun, BRIN bo'lsa ham, yangilansa HOT bloklanadi"
      - "Ha, lekin jadvalda primary key ham, boshqa indeks ham bo'lmagan taqdirda"
      - "Ha, fillfactor = 100 bo'lsa: shunda BRIN summary o'zgarmasdan qolaveradi"
      - "Ha, sahifada joy bo'lsa: BRIN summarizing indeks, HOT'ni bloklamaydi"
    answer: 3
    explain: "Hujjatga ko'ra HOT uchun yangilanish indekslangan ustunlarga tegmasligi kerak, summarizing indekslar bundan mustasno; core'dagi yagona summarizing metod BRIN. Yangi tuple versiyasi shu sahifada qolsa BRIN summary o'zgarmaydi yoki kengayadi. HOT uchun sahifada bo'sh joy baribir kerak (13-darsda, 48-darsda)."
task:
  title: "Log jadvali uchun BRIN indeks"
  prompt: |
    `logs` jadvalida 100 000 ta qator bor: `created_at` ustuni vaqt bo'yicha o'sib boradi (faqat qo'shiladigan log). Hozir uning ustida B-tree indeks (`logs_created_btree`) turibdi, so'rovlar esa faqat vaqt oralig'i bo'yicha (`created_at >= ... and created_at < ...`).

    Vazifa: B-tree indeksni olib tashlab, o'rniga `logs_created_brin` nomli BRIN indeks yarating: `created_at` ustida, `pages_per_range = 32` bilan. Jadvalda shu bitta indeks qolsin, uning hajmi jadval hajmining yigirmadan bir qismidan kichik bo'lsin va 10 daqiqalik oraliq so'rovi rejasi shu indeksni ishlatsin. Tekshiruv katalogdan indeks turini, storage parametrini, hajmni va `EXPLAIN (FORMAT JSON)` rejasini tekshiradi.
  lang: sql
  starter: |
    create table logs as
    select i as id,
           timestamp '2026-01-01' + i * interval '1 second' as created_at,
           'req-' || md5(i::text) as msg
    from generate_series(1, 100000) i;

    create index logs_created_btree on logs (created_at);
    vacuum analyze logs;

    -- Shu yerdan pastga yozing: B-tree o'rniga BRIN.

    select c.relname, a.amname, c.reloptions, pg_relation_size(c.oid) as bytes
    from pg_index i
    join pg_class c on c.oid = i.indexrelid
    join pg_am a on a.oid = c.relam
    where i.indrelid = 'logs'::regclass;
  solution: |
    create table logs as
    select i as id,
           timestamp '2026-01-01' + i * interval '1 second' as created_at,
           'req-' || md5(i::text) as msg
    from generate_series(1, 100000) i;

    create index logs_created_btree on logs (created_at);
    vacuum analyze logs;

    -- Shu yerdan pastga yozing: B-tree o'rniga BRIN.
    drop index logs_created_btree;
    create index logs_created_brin on logs using brin (created_at) with (pages_per_range = 32);

    select c.relname, a.amname, c.reloptions, pg_relation_size(c.oid) as bytes
    from pg_index i
    join pg_class c on c.oid = i.indexrelid
    join pg_am a on a.oid = c.relam
    where i.indrelid = 'logs'::regclass;
  solutionNotes: |
    - `created_at` jadvalga o'sish tartibida yoziladi, shuning uchun uning `pg_stats.correlation` qiymati 1 ga teng va BRIN har range'ni aniq filtrlaydi. Tasodifiy tartibli ustunda bu yechim ishlamas edi.
    - `pages_per_range = 32` standart 128 dan kichik: summary aniqroq, indeks esa baribir juda kichik (bir necha sahifa). `with (...)` indeks yaratish buyrug'ida, ustun ro'yxatidan keyin yoziladi.
    - Eski B-tree'ni olib tashlash shart: aks holda planner ikkalasidan birini tanlaydi va jadvalga yozuv ikkala indeksni yangilaydi (48-darsda).
    - Rejada `Bitmap Index Scan on logs_created_brin` ko'rinadi: BRIN faqat bitmap scan beradi va heap'da shartni qayta tekshiradi.
  checklist:
    - "logs_created_btree o'chirilgan"
    - "logs_created_brin BRIN access method'ida, created_at ustida"
    - "pages_per_range = 32 berilgan"
    - "jadvalda aynan bitta indeks bor va uning hajmi jadvalning 1/20 qismidan kichik"
    - "10 daqiqalik oraliq so'rovi rejada logs_created_brin'ni ishlatadi"
---

## Muammo

Telemetriya servisida `logs` jadvali har soniyada minglab qator qabul qiladi va faqat yoziladi: eski qatorlar o'zgarmaydi. Asosiy so'rov: "oxirgi 10 daqiqa" yoki "kechagi kun" kabi `created_at` bo'yicha oraliq. Standart yo'l `created_at` ustida B-tree indeks. Yuz ming qatorda bu indeks 2,3 MB; milliardlab qatorda esa yuzlab gigabayt bo'lib, jadvalning o'zi bilan raqobatlashadi: `shared_buffers` ga sig'maydi, har INSERT uni yangilaydi, `VACUUM` uni aylanib chiqadi, backup va replikatsiya uni ko'chiradi.

Savol: ustun qiymati jadvaldagi fizik joylashuv bilan zich bog'liq bo'lsa (yangi qator har doim oxiriga qo'shiladi, demak vaqt jadvalda o'sib boradi), har qator uchun alohida indeks yozuvi kerakmi? Eski qator qaysi sahifada ekanini bilmasdan, "bu sahifalar guruhida 05:00 dan kichik vaqt yo'q" deb bilish yetarli emasmi? BRIN aynan shu g'oyaga asoslangan.

## Asosiy g'oya

### Block range va summary

BRIN Block Range Index degani. Jadvalning jismoniy yonma-yon sahifalari `pages_per_range` tadan guruhlanadi (default 128 sahifa, ya'ni 1 MB). Indeks har guruh (block range) uchun bitta kichik yozuv saqlaydi: ichidagi qiymatlarning umumlashtirilgan tavsifi. `minmax` opclass'da bu eng kichik va eng katta qiymat. Yozuvlar soni jadval sahifalari sonini `pages_per_range` ga bo'lgandek, qatorlar soniga bog'liq emas.

Qidiruv shunday: so'rov sharti `created_at >= 05:00 and created_at < 05:10`. BRIN har range'ning [min, max] oralig'ini shart bilan solishtiradi. Kesishmaydigan range'larni o'tkazib yuboradi, kesishadigan range'larning hamma sahifalarini bitmap'ga yozadi. Bitmap heap scan shu sahifalarni o'qiydi va shartni qayta tekshiradi. Shu sababli BRIN lossy: range ichida shartga mos kelmaydigan qatorlar ham o'qiladi, executor ularni tashlab yuboradi.

```mermaid
flowchart LR
    Q["created_at 05:00..05:10"] --> I["BRIN: har range uchun min va max"]
    I -->|"kesishmaydi"| S["o'tkazib yuboriladi"]
    I -->|"kesishadi"| B["bitmap: range'ning barcha sahifalari"]
    B --> H["heap scan + qayta tekshiruv"]
```

### Tabiiy korrelyatsiya sharti

BRIN ishlashi uchun qiymat jadvaldagi joylashuv bilan bog'liq bo'lishi shart. Mezon: `pg_stats.correlation` (53-darsda). Qiymat 1 ga (yoki -1 ga) yaqin bo'lsa, har range'ning [min, max] oralig'i tor va qo'shni range'lar deyarli kesishmaydi. 0 ga yaqin bo'lsa, har range deyarli butun diapazonni qamraydi va BRIN hech narsani o'tkazib yubora olmaydi. Odatda bu faqat qo'shiladigan jadvaldagi vaqt, ketma-ket ID yoki bir shaharning pochta indekslari kabi ustunlar.

### Xossalari

`brinhandler` bo'yicha: faqat `amgetbitmap` (oddiy Index Scan va index-only scan yo'q), `ORDER BY` yo'q, UNIQUE yo'q, `INCLUDE` yo'q, ko'p ustunli indeks mumkin, parallel qurish mumkin. Bundan tashqari BRIN `amsummarizing` = true: u alohida tuple'larga emas, block range'ga ko'rsatadi. Shuning uchun HOT update (13-darsda) BRIN'li ustun yangilanganda ham mumkin: hujjat HOT shartlarida summarizing indekslarni istisno qiladi, core'dagi yagona summarizing metod BRIN.

## Chuqurroq: opclass'lar, summarizatsiya va chegaralar

### Opclass oilalari

Hujjatda to'rt oila bor:

| Oila | Nimani saqlaydi | Qachon |
| --- | --- | --- |
| `minmax` | range ichidagi eng kichik va eng katta qiymat | tartiblanadigan tiplar, tartibli ma'lumot (default) |
| `minmax-multi` | bir nechta [min, max] oraliq | range ichida chetga chiqqan qiymatlar (outlier) bo'lsa |
| `inclusion` | qiymatlarni qamrab oluvchi qiymat (masalan bounding box) | geometriya, `inet`, range tiplar |
| `bloom` | range'dagi barcha qiymatlar uchun Bloom filter | faqat tenglik, qiymatlar range ichida tartibsiz |

`minmax-multi` va `bloom` ayrim opclass parametrlariga ega (masalan `values_per_range`, `n_distinct_per_range`, `false_positive_rate`); ular `CREATE INDEX` da opclass nomidan keyin qavsda beriladi. Tanlov oddiy: tartibli ma'lumotga `minmax`, kam chetga chiqishli ma'lumotga `minmax-multi`, tasodifiy joylashgan lekin tenglik bilan qidiriladigan ustunga `bloom`.

### pages_per_range

`pages_per_range` qancha kichik bo'lsa, summary aniqroq va ko'proq sahifa o'tkazib yuboriladi, lekin indeks yozuvlari ko'payadi. Katta qiymat indeksni minimal qiladi, lekin har kesishgan range'ning hamma sahifasi o'qiladi. Ma'lumot juda tartibli bo'lsa, kichik qiymat deyarli bepul aniqlik beradi; tartibsizlik oshgan sari katta indeks foydasiz bo'ladi.

### Summarizatsiya

Indeks yaratilganda hamma mavjud sahifalar o'qiladi va har range uchun summary yoziladi. Keyin ikki holat bor:

- Allaqachon summarizatsiya qilingan range'ga yangi qator tushsa, summary shu qator bilan kengayadi (yozuv arzon).
- Yangi sahifa oxirgi summarizatsiya qilingan range'dan keyin ochilsa, uning range'i summary tuple olmaydi (unsummarized). BRIN bunday range'ni har doim nomzod sifatida qaytaradi.

Unsummarized range'ni summarizatsiya qilish yo'llari: `VACUUM` (qo'lda yoki autovacuum, 31-darsda), indeksning `autosummarize` storage parametri (default o'chiq: yoqilsa autovacuum yangi range uchun maxsus so'rov oladi), yoki `brin_summarize_new_values(indeks)` va `brin_summarize_range(indeks, blok)` funksiyalari. Teskarisi `brin_desummarize_range(indeks, blok)`: u range'ning summary'sini o'chiradi, qiymatlar o'zgargandan keyin summary yomon tavsif bo'lib qolsa foydali.

### Chegaralar

- UPDATE yoki DELETE'dan keyin summary hech qachon torayib o'zi yangilanmaydi: min va max faqat kengayadi. Jadvalda tasodifiy yangilanishlar ko'p bo'lsa, range'lar tobora kengayib BRIN foydasi yo'qoladi.
- Yangi tuple versiyasi boshqa sahifaga tushsa (joy bo'lmasa), qiymat o'sha sahifa range'ining summary'sini kengaytiradi. Bu `fillfactor` va HOT bilan bog'liq (13-darsda).
- Jadvalning fizik tartibini o'zgartirish (`CLUSTER`, `VACUUM FULL`, qayta yuklash) korrelyatsiyani qaytarishi mumkin, lekin yozuvlarni qulflaydi (33-darsda).

## Misol: laboratoriyada BRIN

Avval hajm, korrelyatsiya va BRIN ichi. 100 000 qatorli log jadvali, `created_at` har qatorda bir soniya o'sadi.

```pg run
create extension pageinspect;
create table logs as
select i as id, timestamp '2026-01-01' + i * interval '1 second' as created_at, 'req-' || md5(i::text) as msg
from generate_series(1, 100000) i;
create index logs_btree on logs (created_at);
create index logs_brin on logs using brin (created_at);
vacuum analyze logs;

select relname, relpages, pg_relation_size(oid) as bytes
from pg_class where relname in ('logs', 'logs_btree', 'logs_brin') order by relname;

select attname, correlation from pg_stats where tablename = 'logs' and attname in ('id', 'created_at');

select * from brin_metapage_info(get_raw_page('logs_brin', 0));

select itemoffset, blknum, allnulls, hasnulls, value
from brin_page_items(get_raw_page('logs_brin', 2), 'logs_brin') limit 4;
select count(*) as ranges from brin_page_items(get_raw_page('logs_brin', 2), 'logs_brin');
```

```text
 relname    | relpages | bytes
------------+----------+---------
 logs       | 1088     | 8912896
 logs_brin  | 3        | 24576
 logs_btree | 276      | 2260992
(3 rows)

 attname    | correlation
------------+-------------
 id         | 1
 created_at | 1
(2 rows)

 magic      | version | pagesperrange | lastrevmappage
------------+---------+---------------+----------------
 0xA8109CFA | 1       | 128           | 1
(1 row)

 itemoffset | blknum | allnulls | hasnulls | value
------------+--------+----------+----------+----------------------------------------------
 1          | 0      | f        | f        | {2026-01-01 00:00:01 .. 2026-01-01 03:26:56}
 2          | 128    | f        | f        | {2026-01-01 03:26:57 .. 2026-01-01 06:53:52}
 3          | 256    | f        | f        | {2026-01-01 06:53:53 .. 2026-01-01 10:20:48}
 4          | 384    | f        | f        | {2026-01-01 10:20:49 .. 2026-01-01 13:47:44}
(4 rows)

 ranges
--------
 9
(1 row)
```

Jadval 1088 sahifa (8,9 MB), B-tree 276 sahifa (2,3 MB), BRIN esa 3 sahifa (24 KB): metapage, range map (revmap) va bitta summary sahifasi. Hajm bo'yicha BRIN B-tree'dan 92 baravar kichik. `correlation` = 1: vaqt va fizik tartib to'liq mos. `brin_metapage_info` da `pagesperrange` = 128. `brin_page_items` har range'ni ko'rsatadi: `blknum` range'ning boshlang'ich sahifasi (0, 128, 256, 384), `value` esa [min .. max]. Range'lar vaqt bo'yicha ketma-ket va kesishmaydi: 0-range 00:00:01 dan 03:26:56 gacha, keyingisi 03:26:57 dan. Jami 9 ta yozuv: 1088 / 128 = 8,5, yuqoriga yaxlitlanadi.

Endi qidiruv. B-tree'ni olib tashlab, 10 daqiqalik oraliqni BRIN bilan so'raymiz.

```pg run
create table logs as
select i as id, timestamp '2026-01-01' + i * interval '1 second' as created_at, 'req-' || md5(i::text) as msg
from generate_series(1, 100000) i;
create index logs_brin on logs using brin (created_at);
vacuum analyze logs;

explain (analyze, buffers, costs off, timing off, summary off)
select count(*) from logs
where created_at >= '2026-01-01 05:00:00' and created_at < '2026-01-01 05:10:00';
```

```text
Aggregate (actual rows=1.00 loops=1)
  Buffers: shared hit=133
  ->  Bitmap Heap Scan on logs (actual rows=600.00 loops=1)
        Recheck Cond: ((created_at >= '2026-01-01 05:00:00'::timestamp without time zone) AND (created_at < '2026-01-01 05:10:00'::timestamp without time zone))
        Rows Removed by Index Recheck: 11816
        Heap Blocks: lossy=128
        Buffers: shared hit=133
        ->  Bitmap Index Scan on logs_brin (actual rows=1280.00 loops=1)
              Index Cond: ((created_at >= '2026-01-01 05:00:00'::timestamp without time zone) AND (created_at < '2026-01-01 05:10:00'::timestamp without time zone))
              Index Searches: 1
              Buffers: shared hit=5
Planning:
  Buffers: shared hit=20 read=1
```

600 ta qator kerak. BRIN bitta range'ni nomzod qildi: `Heap Blocks: lossy=128`, ya'ni bitta range'ning hamma sahifasi o'qilgan (jami 133 buffer, indeksdan 5). Heap'da qayta tekshiruv ortiqcha 11816 ta qatorni tashlagan (`Rows Removed by Index Recheck`). Jadvalning 1088 sahifasidan 128 tasi o'qildi: 8,5 marta kam. Vaqt oralig'i bitta range ichida bo'lgani uchun bu eng yaxshi holat; oraliq range chegarasidan o'tsa, ikki range o'qilar edi.

Endi summarizatsiya va `pages_per_range`. Jadvalga 30 000 qator qo'shamiz va indeks yangilanishini kuzatamiz.

```pg run
create extension pageinspect;
create table logs as
select i as id, timestamp '2026-01-01' + i * interval '1 second' as created_at
from generate_series(1, 100000) i;
create index logs_brin on logs using brin (created_at);
vacuum analyze logs;

select count(*) as ranges from brin_page_items(get_raw_page('logs_brin', 2), 'logs_brin');

insert into logs select i, timestamp '2026-01-01' + i * interval '1 second' from generate_series(100001, 130000) i;
select pg_relation_size('logs') / 8192 as heap_pages;
select count(*) as ranges from brin_page_items(get_raw_page('logs_brin', 2), 'logs_brin');

explain (analyze, buffers, costs off, timing off, summary off)
select count(*) from logs
where created_at >= '2026-01-01 05:00:00' and created_at < '2026-01-01 05:10:00';

select brin_summarize_new_values('logs_brin') as summarized;
select count(*) as ranges from brin_page_items(get_raw_page('logs_brin', 2), 'logs_brin');

explain (analyze, buffers, costs off, timing off, summary off)
select count(*) from logs
where created_at >= '2026-01-01 05:00:00' and created_at < '2026-01-01 05:10:00';

drop index logs_brin;
create index logs_brin16 on logs using brin (created_at) with (pages_per_range = 16);
select pg_relation_size('logs_brin16') / 8192 as pages;
explain (analyze, buffers, costs off, timing off, summary off)
select count(*) from logs
where created_at >= '2026-01-01 05:00:00' and created_at < '2026-01-01 05:10:00';
```

```text
 ranges
--------
 5
(1 row)

 heap_pages
------------
 703
(1 row)

 ranges
--------
 5
(1 row)

Aggregate (actual rows=1.00 loops=1)
  Buffers: shared hit=259
  ->  Bitmap Heap Scan on logs (actual rows=600.00 loops=1)
        Recheck Cond: ((created_at >= '2026-01-01 05:00:00'::timestamp without time zone) AND (created_at < '2026-01-01 05:10:00'::timestamp without time zone))
        Rows Removed by Index Recheck: 34680
        Heap Blocks: lossy=191
        Buffers: shared hit=259
        ->  Bitmap Index Scan on logs_brin (actual rows=1910.00 loops=1)
              Index Cond: ((created_at >= '2026-01-01 05:00:00'::timestamp without time zone) AND (created_at < '2026-01-01 05:10:00'::timestamp without time zone))
              Index Searches: 1
              Buffers: shared hit=5
Planning:
  Buffers: shared hit=12

 summarized
------------
 1
(1 row)

 ranges
--------
 6
(1 row)

Aggregate (actual rows=1.00 loops=1)
  Buffers: shared hit=130
  ->  Bitmap Heap Scan on logs (actual rows=600.00 loops=1)
        Recheck Cond: ((created_at >= '2026-01-01 05:00:00'::timestamp without time zone) AND (created_at < '2026-01-01 05:10:00'::timestamp without time zone))
        Rows Removed by Index Recheck: 23080
        Heap Blocks: lossy=128
        Buffers: shared hit=130
        ->  Bitmap Index Scan on logs_brin (actual rows=1280.00 loops=1)
              Index Cond: ((created_at >= '2026-01-01 05:00:00'::timestamp without time zone) AND (created_at < '2026-01-01 05:10:00'::timestamp without time zone))
              Index Searches: 1
              Buffers: shared hit=2
Planning:
  Buffers: shared hit=1

 pages
-------
 3
(1 row)

Aggregate (actual rows=1.00 loops=1)
  Buffers: shared hit=18
  ->  Bitmap Heap Scan on logs (actual rows=600.00 loops=1)
        Recheck Cond: ((created_at >= '2026-01-01 05:00:00'::timestamp without time zone) AND (created_at < '2026-01-01 05:10:00'::timestamp without time zone))
        Rows Removed by Index Recheck: 2360
        Heap Blocks: lossy=16
        Buffers: shared hit=18
        ->  Bitmap Index Scan on logs_brin16 (actual rows=160.00 loops=1)
              Index Cond: ((created_at >= '2026-01-01 05:00:00'::timestamp without time zone) AND (created_at < '2026-01-01 05:10:00'::timestamp without time zone))
              Index Searches: 1
              Buffers: shared hit=2
Planning:
  Buffers: shared hit=6
```

Boshida 5 ta range. Qo'shishdan keyin jadval 703 sahifaga o'sdi, lekin indeks hanuz 5 ta range'ni biladi: 640-sahifadan boshlanadigan yangi range summary olmagan. Qidiruv natijasi o'sha 600 qator, lekin `Heap Blocks: lossy=191`: 128 sahifa haqiqiy nomzod va yana 63 sahifa (unsummarized range, 703 - 640) har doim bitmap'ga kiradi. `brin_summarize_new_values` bitta range'ni summarizatsiya qiladi (`summarized` = 1), range'lar soni 6 ga yetadi va keyingi reja yana 128 sahifaga (130 buffer) qaytadi. Real serverda buni `VACUUM` yoki `autosummarize` qiladi. Oxirgi indeks: `pages_per_range = 16`. Indeks hali 3 sahifa (summary juda ixcham), lekin so'rov faqat 16 sahifa o'qiydi (jami 18 buffer): range kichrayganda summary aniqroq.

Endi teskari holat: tasodifiy tartibda yozilgan `created_at`.

```pg run
create table shuffled as
select i as id, timestamp '2026-01-01' + ((i::bigint * 7919) % 100003) * interval '1 second' as created_at
from generate_series(1, 100000) i;
create index shuffled_brin on shuffled using brin (created_at);
vacuum analyze shuffled;

select attname, abs(correlation) < 0.05 as nolga_yaqin
from pg_stats where tablename = 'shuffled' and attname = 'created_at';

explain (analyze, buffers, costs off, timing off, summary off)
select count(*) from shuffled
where created_at >= '2026-01-01 05:00:00' and created_at < '2026-01-01 05:10:00';

set enable_seqscan = off;
explain (analyze, buffers, costs off, timing off, summary off)
select count(*) from shuffled
where created_at >= '2026-01-01 05:00:00' and created_at < '2026-01-01 05:10:00';
```

```text
 attname    | nolga_yaqin
------------+-------------
 created_at | t
(1 row)

Aggregate (actual rows=1.00 loops=1)
  Buffers: shared hit=576
  ->  Seq Scan on shuffled (actual rows=600.00 loops=1)
        Filter: ((created_at >= '2026-01-01 05:00:00'::timestamp without time zone) AND (created_at < '2026-01-01 05:10:00'::timestamp without time zone))
        Rows Removed by Filter: 99400
        Buffers: shared hit=576
Planning:
  Buffers: shared hit=20 read=1

Aggregate (actual rows=1.00 loops=1)
  Buffers: shared hit=581
  ->  Bitmap Heap Scan on shuffled (actual rows=600.00 loops=1)
        Recheck Cond: ((created_at >= '2026-01-01 05:00:00'::timestamp without time zone) AND (created_at < '2026-01-01 05:10:00'::timestamp without time zone))
        Rows Removed by Index Recheck: 99400
        Heap Blocks: lossy=576
        Buffers: shared hit=581
        ->  Bitmap Index Scan on shuffled_brin (actual rows=5760.00 loops=1)
              Index Cond: ((created_at >= '2026-01-01 05:00:00'::timestamp without time zone) AND (created_at < '2026-01-01 05:10:00'::timestamp without time zone))
              Index Searches: 1
              Buffers: shared hit=5
Planning:
  Buffers: shared hit=1
```

`correlation` nolga yaqin (`abs(correlation) < 0.05`; aniq qiymat har ANALYZE'da biroz o'zgaradi): vaqt jadvalda tasodifiy joylashgan. Planner BRIN indeksga qaramaydi va `Seq Scan` tanlaydi. Uni `enable_seqscan = off` bilan majburlasak (faqat diagnostika uchun), BRIN barcha 576 sahifani nomzod qiladi: `Heap Blocks: lossy=576`, ya'ni indeks hech narsani o'tkazib yubormaydi va oddiy skanerlashdan ham qimmatroq (581 buffer). Har range'ning min va max'i deyarli butun diapazonni qamraydi.

### Mashq: log jadvali uchun BRIN

`logs` jadvalida B-tree indeks bor. B-tree'ni BRIN bilan almashtiring: `logs_created_brin`, `pages_per_range = 32`.

```pg run
create table logs as
select i as id,
       timestamp '2026-01-01' + i * interval '1 second' as created_at,
       'req-' || md5(i::text) as msg
from generate_series(1, 100000) i;

create index logs_created_btree on logs (created_at);
vacuum analyze logs;

-- Shu yerdan pastga yozing: B-tree o'rniga BRIN.

select c.relname, a.amname, c.reloptions, pg_relation_size(c.oid) as bytes
from pg_index i
join pg_class c on c.oid = i.indexrelid
join pg_am a on a.oid = c.relam
where i.indrelid = 'logs'::regclass;
```

```pg test
select 'logs_created_brin BRIN access method''ida' as test,
       exists (
         select 1 from pg_index i
         join pg_class c on c.oid = i.indexrelid
         join pg_am a on a.oid = c.relam
         where c.relname = 'logs_created_brin' and a.amname = 'brin' and i.indrelid = 'logs'::regclass
       ) as ok;
select 'indeks created_at ustida' as test,
       coalesce((select pg_get_indexdef(indexrelid) like '%(created_at)%' from pg_index where indexrelid = to_regclass('logs_created_brin')), false) as ok;
select 'pages_per_range = 32' as test,
       coalesce((select reloptions @> array['pages_per_range=32'] from pg_class where oid = to_regclass('logs_created_brin')), false) as ok;
select 'logs_created_btree o''chirilgan va jadvalda bitta indeks bor' as test,
       to_regclass('logs_created_btree') is null and (select count(*) from pg_index where indrelid = 'logs'::regclass) = 1 as ok;
select 'indeks hajmi jadvalning 1/20 qismidan kichik' as test,
       coalesce(pg_relation_size(to_regclass('logs_created_brin')) * 20 < pg_relation_size('logs'), false) as ok;
create function pg_temp.plan_json(q text) returns text language plpgsql as $$
declare j json;
begin
  execute 'explain (format json) ' || q into j;
  return j::text;
end $$;
select 'oraliq so''rovi logs_created_brin''ni ishlatadi' as test,
       pg_temp.plan_json('select count(*) from logs where created_at >= ''2026-01-01 05:00:00'' and created_at < ''2026-01-01 05:10:00''') like '%logs_created_brin%' as ok;
```

## Qachon qo'llamaslik kerak

- Ustun qiymati jadvaldagi joylashuv bilan bog'liq bo'lmasa: tasodifiy UUID, tasodifiy status, "mijoz bo'yicha" filtr. Laboratoriyada ko'rdingiz: korrelyatsiya 0 bo'lsa BRIN foydasiz va planner uni ishlatmaydi.
- Nuqtaviy qidiruv (`id = 123`) va kichik natija kerak bo'lsa. BRIN eng yaxshi holatda ham kamida bir range (128 sahifa, 1 MB) o'qiydi; B-tree bir-ikki sahifa. BRIN oraliqli, ko'p qatorli so'rovlar uchun.
- UNIQUE, `ORDER BY` bo'yicha tartiblangan natija, index-only scan kerak bo'lsa: BRIN bularni bermaydi.
- Kichik jadvalda (bir necha ming sahifa) B-tree hajmi muammo emas, BRIN ning afzalligi sezilmaydi.
- Tasodifiy UPDATE/DELETE ko'p jadvalda. Summary faqat kengayadi: vaqt o'tib BRIN foydasiz bo'lib qoladi. Bunday jadvalda `brin_desummarize_range` yoki indeksni qayta qurish kerak (47-darsda).
- Tartibni buzadigan yuklash: bir necha manbadan parallel yozish yoki eski ma'lumotni keyin qo'shish range'larni kengaytiradi. Yuklashdan oldin tartiblash (`ORDER BY` bilan `INSERT`) yaxshi natija beradi.

Keng tarqalgan noto'g'ri tasavvur: "BRIN B-tree'ning kichik versiyasi". Yo'q: BRIN aniq qatorni emas, sahifalar guruhini topadi va natijani qayta tekshiradi. Shuning uchun u B-tree o'rnini bosmaydi, faqat tartibli katta jadvalda hajm va yozuv narxini kamaytiradi.

## Production'da

- `pg_stats.correlation` ni tekshiring: indeks qo'yishdan oldin 0,9 dan yuqori (mutlaq qiymat) bo'lishi kerak va vaqt o'tishi bilan tushib ketmasin. Qiymat `ANALYZE` dan keyin yangilanadi (53-darsda).
- Summarizatsiya: autovacuum jadvalga yetib bormasa yangi range'lar unsummarized qoladi va so'rovlar sekinlashadi. Yangi range'lar tez-tez paydo bo'lsa, indeksda `autosummarize = on` qiling yoki `brin_summarize_new_values` ni rejalashtiring.
- Rejada `Rows Removed by Index Recheck` va `Heap Blocks: lossy` ni kuzating: ortiqcha qatorlar jami qatorlardan ancha ko'p bo'lsa `pages_per_range` ni kamaytiring.
- Hajmni `pg_relation_size` bilan solishtiring: BRIN odatda jadvalning mingdan bir qismidan kichik. Kutilmagan o'sish unsummarized yoki tartibsizlik belgisi.
- Katta jadvalda indeksni `CREATE INDEX CONCURRENTLY` bilan yarating (47-darsda).
- Partitsiyalangan jadvalda (88-darsda) ko'pincha partitsiya kaliti vaqt bo'ladi va BRIN yordamchi ravishda qo'shiladi.

## Xulosa

- BRIN har block range uchun (default 128 sahifa) umumlashtirilgan ma'lumot (minmax: min va max) saqlaydi: indeks hajmi qatorlarga emas, sahifalar soniga bog'liq va B-tree'dan yuzlab marta kichik.
- BRIN faqat qiymat jadvaldagi joylashuv bilan bog'liq bo'lganda ishlaydi (`pg_stats.correlation` 1 yoki -1 ga yaqin); tasodifiy tartibda planner uni ishlatmaydi.
- Indeks lossy: faqat Bitmap Index Scan, heap'da qayta tekshiruv (`Rows Removed by Index Recheck`), `Heap Blocks: lossy`; UNIQUE, tartiblangan natija va index-only scan yo'q.
- Yangi sahifalar unsummarized range'ga tushadi va har doim nomzod bo'ladi: `VACUUM`, `autosummarize` yoki `brin_summarize_new_values` bilan summarizatsiya qiling.
- `pages_per_range` aniqlik va hajm o'rtasidagi tanlov; `minmax-multi`, `bloom` va `inclusion` opclass'lar boshqa ma'lumot shakllari uchun.
- BRIN summarizing indeks: u HOT update'ni bloklamaydi.
