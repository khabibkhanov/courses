---
n: 99
slug: capstone
title: "Capstone: GPS telemetriya bazasini loyihalash va optimallash"
summary: "Yakuniy dars butun kursni bitta loyihaga yig'adi: GPS telemetriya jadvali. Kalit partition key (ts) bo'yicha sutkalik range partition'lar, PRIMARY KEY (device_id, ts) partition key'ni o'z ichiga olishi shart, ustunlar tartibi va turlari qator hajmini belgilaydi, vaqt bo'yicha tartibli ma'lumotga BRIN, retention esa DELETE emas, DETACH va DROP bilan. Laboratoriyada EXPLAIN partition pruning'ni, indeks hajmlarini va korrelyatsiyani, kelajak partition'ni ATTACH qilishni, partition yo'qligidagi xatoni va retention funksiyasini ko'ramiz."
duration: 55
sources:
  - id: pg-partitioning
    note: "Table Partitioning: deklarativ range partition'lar, PRIMARY KEY/UNIQUE partition key ustunlarini o'z ichiga olishi shart, partition pruning, default partition, DETACH PARTITION [CONCURRENTLY], ATTACH PARTITION oldidan CHECK constraint bilan skanerdan qochish, autovacuum partitsiyalangan jadvalga ANALYZE qilmasligi"
  - id: pg-brin
    note: "BRIN indekslari: har blok diapazoni uchun minimal/maksimal qiymat, pages_per_range, juda kichik indeks, jadval ichki tartibi qiymatlar bilan korrelyatsiyalangan bo'lganda samarali"
  - id: pg-explain
    note: "EXPLAIN: Append tugunlari, partition pruning natijasi (qolgan partition'lar, Subplans Removed), Bitmap Index Scan, COSTS OFF"
quiz:
  - q: "Telemetriya jadvali ts bo'yicha partitsiyalangan. Dasturchi PRIMARY KEY (device_id) qo'shmoqchi. Nima bo'ladi va to'g'ri dizayn qaysi?"
    options:
      - "Ishlaydi: har partition o'z PK'sini oladi, global noyoblik avtomatik"
      - "Xato: PK partition key'ni o'z ichiga olishi shart, to'g'risi `(device_id, ts)`"
      - "Xato faqat `ts` NOT NULL bo'lmasa chiqadi, `ts`ga NOT NULL qo'shish kifoya"
      - "Ishlaydi, lekin noyoblik faqat birinchi yaratilgan partition'da tekshiriladi"
    answer: 1
    explain: "Hujjat: PRIMARY KEY va UNIQUE partition key'ni to'liq o'z ichiga olishi kerak, chunki indeks har partition ichida alohida. Shuning uchun (device_id, ts) ishlatiladi: bir qurilma bir vaqtda ikki nuqta yubormaydi degan shart ham biznes jihatidan to'g'ri."
  - q: "Laboratoriya ma'lumotida ts ustuni jismoniy tartib bilan bir xil o'sib boradi (korrelyatsiya 1). Nima uchun ts ga btree o'rniga BRIN ma'qul?"
    options:
      - "BRIN har qanday so'rovda, jumladan bitta qator qidiruvida ham, btree'dan tezroq ishlaydi"
      - "BRIN btree kabi noyoblikni ta'minlaydi, lekin yozishda indeksni umuman yangilamaydi"
      - "BRIN blok diapazonlarining min/max'ini saqlaydi: juda kichik va tartibli ustunga mos"
      - "BRIN partition pruning o'rnini bosadi, shuning uchun partitsiyalash ortiqcha bo'ladi"
    answer: 2
    explain: "BRIN lossy: u blok diapazonlarini tanlaydi, qatorlarni emas. Foydasi jadval tartibi qiymat bilan korrelyatsiyalangan bo'lganda. Korrelyatsiya buzilsa (masalan, ko'p UPDATE yoki tartibsiz yuklash) diapazonlar keng bo'ladi va BRIN foydasiz. Laboratoriyadagi o'lchamlar shu ma'lumotga xos. Laboratoriyada BRIN ts bo'yicha btree'dan ikki baravar, PK indeksidan esa o'n baravardan ko'p kichik chiqdi."
  - q: "SELECT distinct on (device_id) ... order by device_id, ts desc so'rovi laboratoriyada barcha partition'larni skanerladi. Nima uchun va qanday yaxshilash mumkin?"
    options:
      - "`ts` bo'yicha shart yo'q, pruning ishlamaydi: vaqt oynasi yoki latest jadvali kerak"
      - "`enable_partition_pruning` o'chirilgan: uni yoqsangiz, bitta partition o'qiladi"
      - "PRIMARY KEY indeksi buzilgan: REINDEX qilinsa, faqat bitta partition o'qiladi"
      - "`distinct on` partitsiyalangan jadvalda pruning'ni o'chiradi: `group by` kerak"
    answer: 0
    explain: "Pruning faqat partition key bo'yicha shartdan ishlaydi. Shart bo'lmasa planner hamma partition'ni qo'shadi. Real tizimda 'oxirgi pozitsiya' tez-tez so'raladi, shuning uchun oxirgi N soatlik oyna yoki alohida latest jadvali (qurilma boshiga bir qator) ishlatiladi."
  - q: "Retention siyosati: 90 kundan eski nuqtalarni o'chirish. Nima uchun DELETE emas, partition'ni DETACH va DROP qilish kerak?"
    options:
      - "Partitsiyalangan jadvalda DELETE ishlamaydi, shuning uchun qatorlarni faqat DROP o'chiradi"
      - "DROP eski qatorlarning indekslarini saqlab qoladi, qayta qurish shart bo'lmaydi"
      - "DETACH/DROP ma'lumotni darhol olib tashlaydi, dead tuple va bloat qoldirmaydi"
      - "DROP WAL yozmaydi, shuning uchun standby'da eski ma'lumot qolaveradi"
    answer: 2
    explain: "Partition fayllarini o'chirish katalog o'zgarishi va fayl o'chirish, qator-qator ish yo'q. DELETE esa har qatorga xmax yozadi, WAL hosil qiladi va keyin autovacuum ishlashi kerak (29 va 31-darslarda ko'rilgan). DETACH ... CONCURRENTLY esa qulfni qisqartiradi."
  - q: "Laboratoriyada 2026-03-06 00:10 vaqtli qator xato bilan rad etildi: no partition of relation found for row. Production'da bunga qarshi qaysi choralar kerak?"
    options:
      - "Kelgusi partition'larni oldindan yaratish va kuzatish, ixtiyoriy DEFAULT"
      - "Hech narsa shart emas: PostgreSQL yetishmagan partition'ni INSERT paytida o'zi yaratadi"
      - "`ts`ni NULL qabul qiladigan qilib, sig'magan qatorlarning vaqtini NULL yozish"
      - "Rad etilgan INSERT'larni e'tiborsiz qoldirish: qatorlar keyin partition'ga o'zi tushadi"
    answer: 0
    explain: "Deklarativ partitioning partition'larni avtomatik yaratmaydi. Qurilmalar yuborayotgan nuqta partition'siz davrga tushsa INSERT yiqiladi va ma'lumot yo'qoladi. Partition'lar oldindan yaratilishi (cron yoki pg_partman kabi vosita), kuzatuv esa 'keyingi N kunga partition bormi' tekshiradi."
  - q: "Qator hajmini kamaytirish uchun eng ishonchli va arzon qadam qaysi (laboratoriyadagi o'lchovga ko'ra)?"
    options:
      - "Hamma ustunni `text` qilish: matn turi tekislashni talab qilmagani uchun qator ixchamlashadi"
      - "Ustunlardan NOT NULL'ni olib tashlash: nullable ustunlar diskda kamroq joy oladi"
      - "Hamma sonli ustunni `double precision` qilish: bir xil tur padding'ni yo'q qiladi"
      - "Ustunlarni o'lchami bo'yicha, kattalarini oldinga tartiblab, padding'ni kamaytirish"
    answer: 3
    explain: "10-darsdagi alignment qoidasi: 8 baytli ustun 8 ga tekislanadi. device_id int dan keyin timestamptz kelsa, 4 bayt padding qoladi. Tartibni o'zgartirish bepul va har qatorda tejaydi; 43 milliondan ortiq qatorli sutkalik partitsiyada bu sezilarli. Laboratoriyada ts, device_id, lat, lon, speed tartibi qatorni 50 o'rniga 46 baytga tushirdi."
  - q: "Partition'langan jadvalga katta yuklashdan so'ng so'rovlar noto'g'ri reja tanlayapti. Autovacuum bu yerda nima qiladi?"
    options:
      - "Hamma partition'ni va ota jadvalni ham ANALYZE qiladi, qo'lda hech narsa shart emas"
      - "Partition'larni ANALYZE qiladi, ota jadvalni esa yo'q: uni qo'lda qilish kerak"
      - "Partitsiyalangan jadvalda statistika umuman yig'ilmaydi, planner qat'iy taxmin ishlatadi"
      - "Ota jadvalni ANALYZE qiladi, partition'larni esa har biriga qo'lda qilish kerak"
    answer: 1
    explain: "Hujjat: autovacuum partitsiyalangan jadvalning o'ziga ANALYZE ishga tushirmaydi (partition'larni qiladi), ota jadval statistikasi uchun qo'lda ANALYZE kerak. Bu partition'lar bo'yicha agregat va join rejalariga ta'sir qiladi."
task:
  title: "Retention: eski partition'larni olib tashlash funksiyasi"
  prompt: |
    Boshlang'ich kod `positions` jadvalini (kunlik range partition'lar `positions_20260301` ... `positions_20260305`, har birida 100 qator) va `drop_partitions_before(cutoff date)` funksiyasining bo'sh versiyasini yaratadi: u hech narsa qilmaydi va 0 qaytaradi.

    Funksiyani to'ldiring: u nomi `positions_YYYYMMDD` bo'lgan va sanasi `cutoff` dan **oldin** bo'lgan partition'larni `DETACH` va `DROP` qilsin hamda o'chirilganlar sonini qaytarsin. Partition'larni `pg_inherits` orqali toping, sanani nomdan `to_date` bilan oling, buyruqlarni `EXECUTE format(... %I ...)` bilan bajaring. Qayta chaqirilganda funksiya 0 qaytarishi (idempotent) kerak.

    Tekshiruv `drop_partitions_before('2026-03-03')` ni chaqiradi: 2 ta partition (01 va 02) o'chishi, 3 ta qolishi, qatorlar soni 300 bo'lishi va ikkinchi chaqiruv 0 qaytarishini tekshiradi.
  lang: sql
  starter: |
    create table positions (
      ts timestamptz not null,
      device_id int not null,
      speed smallint not null,
      primary key (device_id, ts)
    ) partition by range (ts);
    create table positions_20260301 partition of positions for values from ('2026-03-01') to ('2026-03-02');
    create table positions_20260302 partition of positions for values from ('2026-03-02') to ('2026-03-03');
    create table positions_20260303 partition of positions for values from ('2026-03-03') to ('2026-03-04');
    create table positions_20260304 partition of positions for values from ('2026-03-04') to ('2026-03-05');
    create table positions_20260305 partition of positions for values from ('2026-03-05') to ('2026-03-06');
    insert into positions
    select timestamptz '2026-03-01 00:00:00+00' + d * interval '1 day' + g * interval '1 minute', g, (g % 90)::smallint
    from generate_series(0, 4) d, generate_series(1, 100) g;

    create function drop_partitions_before(cutoff date) returns int
    language plpgsql as $$
    begin
      return 0;
    end $$;

    select count(*) as rows_total from positions;
  solution: |
    create table positions (
      ts timestamptz not null,
      device_id int not null,
      speed smallint not null,
      primary key (device_id, ts)
    ) partition by range (ts);
    create table positions_20260301 partition of positions for values from ('2026-03-01') to ('2026-03-02');
    create table positions_20260302 partition of positions for values from ('2026-03-02') to ('2026-03-03');
    create table positions_20260303 partition of positions for values from ('2026-03-03') to ('2026-03-04');
    create table positions_20260304 partition of positions for values from ('2026-03-04') to ('2026-03-05');
    create table positions_20260305 partition of positions for values from ('2026-03-05') to ('2026-03-06');
    insert into positions
    select timestamptz '2026-03-01 00:00:00+00' + d * interval '1 day' + g * interval '1 minute', g, (g % 90)::smallint
    from generate_series(0, 4) d, generate_series(1, 100) g;

    create function drop_partitions_before(cutoff date) returns int
    language plpgsql as $$
    declare
      part record;
      dropped int := 0;
    begin
      for part in
        select c.relname
        from pg_inherits i join pg_class c on c.oid = i.inhrelid
        where i.inhparent = 'positions'::regclass
          and to_date(substr(c.relname, length('positions_') + 1), 'YYYYMMDD') < cutoff
        order by c.relname
      loop
        execute format('alter table positions detach partition %I', part.relname);
        execute format('drop table %I', part.relname);
        dropped := dropped + 1;
      end loop;
      return dropped;
    end $$;

    select count(*) as rows_total from positions;
  solutionNotes: |
    - Partition'ni `DROP` qilish katalog yozuvi va fayl o'chirish xolos: `DELETE` kabi dead tuple, WAL oqimi va keyingi `VACUUM` yo'q. Shuning uchun vaqt qatorlari uchun retention partition darajasida bajariladi.
    - `DETACH` dan keyin `DROP` ikki bosqichli: o'rtada partition mustaqil jadval, uni arxivga (`COPY`, boshqa sxema) ko'chirish mumkin. Production'da band jadvalda `DETACH PARTITION ... CONCURRENTLY` qulfni qisqartiradi, lekin u tranzaksiya blokida ishlamaydi, shuning uchun PL/pgSQL funksiyasi ichida emas, alohida buyruq sifatida chaqiriladi.
    - Nomdan sana olish oddiy, lekin nom konvensiyasiga tayanadi. Qat'iyroq variant `pg_get_expr(relpartbound, oid)` dagi chegarani o'qish; bu murakkabroq va versiyalar orasida matn formatiga bog'liq.
    - Funksiya idempotent: cutoff dan oldingi partition qolmaganda 0 qaytaradi, shuning uchun cron'dan xavfsiz qayta chaqiriladi.
  checklist:
    - "cutoff dan oldingi 2 ta partition o'chadi"
    - "3 ta partition va 300 qator qoladi"
    - "ikkinchi chaqiruv 0 qaytaradi"
---

## Muammo

Logistika kompaniyasi 5000 ta GPS qurilmasini ulaydi. Faraz qilaylik, har qurilma 10 sekundda bir nuqta yuboradi: sekundiga 500 qator, sutkada 43 200 000 qator. Birinchi variant oddiy `positions` jadvali edi. Bir oyda u yuz millionlab qatorga yetdi, `PRIMARY KEY (id)` va ikki indeks har INSERT'ni sekinlashtirdi, 90 kundan eski nuqtalarni `DELETE` bilan o'chirish haftalab VACUUM va bloat qoldirdi, "oxirgi 6 soatlik trek" so'rovi esa butun jadvalni o'qidi.

Ikkinchi variant partitsiyalangan jadval edi, lekin partition'lar qo'lda yaratilgan: bir kuni yangi sutkaning birinchi nuqtasi `no partition of relation found for row` xatosi bilan yiqildi va ma'lumot yo'qoldi. Bu dars kursning umumlashmasi: sxema (95-dars), partitioning (88, 89), indekslar (46-dars: BRIN), `EXPLAIN` (50, 56), monitoring va sozlash (91, 92), migratsiya (47, 70, 98) bitta loyihada.

## Asosiy g'oya

### Talablar

Ish yuki aniq bo'lsa dizayn osonlashadi:

- **Yozish.** Juda ko'p INSERT, UPDATE deyarli yo'q (nuqta o'zgarmaydi): jadval faqat qo'shiladigan (append-only).
- **O'qish.** (a) vaqt oynasi bo'yicha: "oxirgi N soat", "shu sutka"; (b) bitta qurilma trekini vaqt oynasi bilan; (c) har qurilmaning oxirgi pozitsiyasi.
- **Saqlash.** Yangi nuqtalar tez-tez, eski nuqtalar 90 kun, keyin olib tashlanadi.

Bu uch gap butun dizaynni belgilaydi.

### Dizayn qarorlari

```mermaid
flowchart TD
    W["yozish: faqat INSERT, vaqt bo'yicha o'sadi"] --> P["PARTITION BY RANGE (ts), sutkalik"]
    P --> PR["so'rovlar ts oynasi bilan: partition pruning"]
    P --> RT["retention: DETACH + DROP"]
    W --> B["BRIN (ts): jismoniy tartib = vaqt tartibi"]
    P --> PK["PRIMARY KEY (device_id, ts): partition key kalitda"]
    PK --> T["trek: bitta qurilma + vaqt oynasi"]
    W --> C["ustun tartibi va turlari: ts, device_id, lat, lon, speed"]
```

1. **Partition key = `ts`, sutkalik range.** Har partition kichik, yozish "issiq" oxirgi partition'ga tushadi, o'qish oynasi esa pruning bilan bir-ikki partition'ga cheklanadi. Retention fayl darajasida: partition'ni olib tashlash `DELETE` kabi ish emas.
2. **`PRIMARY KEY (device_id, ts)`.** Hujjatga ko'ra noyoblik cheklovi partition key ustunlarini o'z ichiga olishi shart, chunki indeks har partition ichida alohida. `(device_id, ts)` ikki maqsadga xizmat qiladi: noyoblik ("qurilma bir vaqtda ikki nuqta yubormaydi") va trek so'rovi (b) uchun indeks.
3. **`BRIN (ts)`.** Ma'lumot vaqt tartibida yoziladi, shuning uchun `ts` ning jismoniy tartib bilan korrelyatsiyasi 1 ga yaqin, BRIN esa shunday ma'lumot uchun yaratilgan (46-dars). Indeks juda kichik va INSERT'ga deyarli yuk qo'shmaydi.
4. **Ustunlar tartibi va turlari.** `ts timestamptz` (8 bayt) birinchi, `device_id int` (4), `lat`, `lon` `real` (4 + 4), `speed smallint` (2). 8 baytlik ustunni boshiga qo'yish alignment padding'ni kamaytiradi (10-dars). `real` metr tartibidagi aniqlikdagi koordinata uchun yetadi; aniqroq kerak bo'lsa `double precision` va qator katta bo'ladi: bu biznes qarori.
5. **Hech narsa ortiqcha emas.** Har qo'shimcha indeks har INSERT'da yoziladi. Faqat so'rovlar talab qilganini qo'ying; UPDATE bo'lmasa HOT va `fillfactor` masalasi yo'q (13-dars).

## Chuqurroq: optimallash va ishlatish

- **Pruning faqat partition key shartidan ishlaydi.** `WHERE ts >= ... AND ts < ...` bo'lsa planner faqat kerakli partition'larni rejaga kiritadi (88-dars). Shart `now() - interval '1 day'` kabi stable ifoda bo'lsa pruning ijro boshida bo'ladi, `EXPLAIN` da `Subplans Removed` ko'rinadi. Shart bo'lmasa (masalan, "har qurilmaning oxirgi nuqtasi") hamma partition `Append` ostida o'qiladi.
- **Oxirgi pozitsiya (c).** Hamma partition'ni o'qimaslik uchun yoki oxirgi N soatlik oyna sharti qo'shiladi, yoki har qurilma uchun bitta qator saqlanadigan `latest_position` jadvali yuritiladi (UPDATE bilan: bu jadvalda HOT va past `fillfactor` o'rinli, 13-dars).
- **BRIN va btree.** BRIN `pages_per_range` bilan sozlanadi (kichikroq qiymat aniqroq, lekin kattaroq indeks). Jadval tartibi buzilsa (kechikib kelgan ma'lumotni orqaga qo'yish, ko'p UPDATE) BRIN foydasi pasayadi: `pg_stats.correlation` ni kuzating (16-dars).
- **Statistika.** Autovacuum partitsiyalangan ota jadvalga `ANALYZE` ishga tushirmaydi (hujjat); partition'larga tushiradi. Katta yuklashdan keyin ota jadvalda qo'lda `ANALYZE` bajaring. Faqat qo'shiladigan partition'lar uchun `autovacuum_vacuum_insert_threshold` visibility map va muzlatishni (freeze) o'z vaqtida bajartiradi (92-dars).
- **Partition'lar hayot sikli.** Kelajak partition'lar oldindan yaratiladi. Ulanadigan jadvalga partition chegarasiga mos `CHECK` constraint'ni oldindan qo'ysangiz, `ATTACH` butun jadvalni tekshirib chiqmaydi (89-dars). Katta jadvalda constraint'ni `NOT VALID` bilan qo'shib keyin `VALIDATE` qilish mumkin (70-dars); skanerdan qochish uchun constraint tasdiqlangan bo'lishi kerak. Retention `DETACH` + `DROP`; band jadvalda `DETACH PARTITION ... CONCURRENTLY` (tranzaksiya blokida emas).
- **Migratsiya va upgrade.** Mavjud katta jadvalni partition'langaniga o'tkazish yangi partitsiyalangan jadvalga bosqichma-bosqich ko'chirish va nomni almashtirish bilan bajariladi (70-dars: qulf ehtiyotkorligi); major versiyada pg_upgrade yoki logical replication yo'llari (98-dars).
- **Kuzatuv.** `pg_stat_user_tables` da partition bo'yicha `n_tup_ins`, `n_dead_tup`, autovacuum vaqtlari; `pg_stat_io` va `pg_stat_wal` yozish yukini ko'rsatadi (91-dars).

## Misol: partition'lar, indekslar va hayot sikli

Birinchi blok: sxema, 24000 qator yuklanishi (40 qurilma, har biri 600 nuqta, 10 daqiqalik qadam, vaqt tartibida) va `EXPLAIN` bilan pruning. Uchta so'rov: vaqt oynasi, qurilma va sutka, va vaqt sharti yo'q "oxirgi nuqta".

```pg run
create table positions (
  ts timestamptz not null,
  device_id int not null,
  lat real not null,
  lon real not null,
  speed smallint not null,
  primary key (device_id, ts)
) partition by range (ts);
create table positions_20260301 partition of positions for values from ('2026-03-01') to ('2026-03-02');
create table positions_20260302 partition of positions for values from ('2026-03-02') to ('2026-03-03');
create table positions_20260303 partition of positions for values from ('2026-03-03') to ('2026-03-04');
create table positions_20260304 partition of positions for values from ('2026-03-04') to ('2026-03-05');
create table positions_20260305 partition of positions for values from ('2026-03-05') to ('2026-03-06');
insert into positions
select timestamptz '2026-03-01 00:00:00+00' + n * interval '10 minutes', d,
       (41.0 + d * 0.01 + n * 0.0001)::real, (69.0 + d * 0.01 + n * 0.0001)::real, ((d * 7 + n) % 90)::smallint
from generate_series(0, 599) n, generate_series(1, 40) d
order by n, d;
analyze positions;

select tableoid::regclass as part, count(*) as n from positions group by 1 order by 1;

explain (costs off) select * from positions
where ts >= '2026-03-02 06:00+00' and ts < '2026-03-02 12:00+00';
explain (costs off) select * from positions
where device_id = 7 and ts >= '2026-03-02+00' and ts < '2026-03-03+00';
explain (costs off) select distinct on (device_id) device_id, ts from positions order by device_id, ts desc;
```

```text
 part               | n
--------------------+------
 positions_20260301 | 5760
 positions_20260302 | 5760
 positions_20260303 | 5760
 positions_20260304 | 5760
 positions_20260305 | 960
(5 rows)

Seq Scan on positions_20260302 positions
  Filter: ((ts >= '2026-03-02 06:00:00+00'::timestamp with time zone) AND (ts < '2026-03-02 12:00:00+00'::timestamp with time zone))

Bitmap Heap Scan on positions_20260302 positions
  Recheck Cond: ((device_id = 7) AND (ts >= '2026-03-02 00:00:00+00'::timestamp with time zone) AND (ts < '2026-03-03 00:00:00+00'::timestamp with time zone))
  ->  Bitmap Index Scan on positions_20260302_pkey
        Index Cond: ((device_id = 7) AND (ts >= '2026-03-02 00:00:00+00'::timestamp with time zone) AND (ts < '2026-03-03 00:00:00+00'::timestamp with time zone))

Unique
  ->  Sort
        Sort Key: positions.device_id, positions.ts DESC
        ->  Append
              ->  Seq Scan on positions_20260301 positions_1
              ->  Seq Scan on positions_20260302 positions_2
              ->  Seq Scan on positions_20260303 positions_3
              ->  Seq Scan on positions_20260304 positions_4
              ->  Seq Scan on positions_20260305 positions_5
```

Dastlabki to'rt sutkalik partition'da 5760 qatordan (40 qurilma x 144 nuqta), oxirgisida 960. Birinchi so'rov vaqt oynasi bitta sutkaga tushadi, shuning uchun reja faqat `positions_20260302` ni o'qiydi: boshqa to'rt partition rejaga umuman kirmagan (pruning). Ikkinchi so'rov (trek) `Bitmap Index Scan` ni `positions_20260302_pkey` bilan qiladi: `(device_id, ts)` kaliti ikkala shartni ham ishlatadi. Uchinchisida vaqt sharti yo'q: reja hamma beshta partition'ni `Append` ostida o'qiydi va saralaydi. Aynan shu so'rovni "oxirgi oyna" yoki `latest_position` jadvaliga o'tkazish kerak.

Ikkinchi blok: indekslar hajmi va korrelyatsiya. BRIN va btree indekslarni `ts` ga qo'yamiz, hajmlarni qo'shamiz va btree'ni tashlab, BRIN'ni majburan tanlaymiz.

```pg run
create table positions (
  ts timestamptz not null,
  device_id int not null,
  lat real not null,
  lon real not null,
  speed smallint not null,
  primary key (device_id, ts)
) partition by range (ts);
create table positions_20260301 partition of positions for values from ('2026-03-01') to ('2026-03-02');
create table positions_20260302 partition of positions for values from ('2026-03-02') to ('2026-03-03');
create table positions_20260303 partition of positions for values from ('2026-03-03') to ('2026-03-04');
create table positions_20260304 partition of positions for values from ('2026-03-04') to ('2026-03-05');
create table positions_20260305 partition of positions for values from ('2026-03-05') to ('2026-03-06');
insert into positions
select timestamptz '2026-03-01 00:00:00+00' + n * interval '10 minutes', d,
       (41.0 + d * 0.01 + n * 0.0001)::real, (69.0 + d * 0.01 + n * 0.0001)::real, ((d * 7 + n) % 90)::smallint
from generate_series(0, 599) n, generate_series(1, 40) d
order by n, d;

create index positions_ts_btree on positions (ts);
create index positions_ts_brin on positions using brin (ts);
select 'jadval' as obyekt, sum(pg_relation_size(relid)) as bytes from pg_partition_tree('positions') where isleaf
union all select 'pkey', sum(pg_relation_size(relid)) from pg_partition_tree('positions_pkey') where isleaf
union all select 'ts btree', sum(pg_relation_size(relid)) from pg_partition_tree('positions_ts_btree') where isleaf
union all select 'ts brin', sum(pg_relation_size(relid)) from pg_partition_tree('positions_ts_brin') where isleaf;

analyze positions;
select attname, correlation from pg_stats
where tablename = 'positions_20260302' and attname in ('ts', 'device_id') order by 1;

drop index positions_ts_btree;
set enable_seqscan = off;
explain (costs off) select count(*) from positions
where ts >= '2026-03-02 06:00+00' and ts < '2026-03-02 07:00+00';
```

```text
 obyekt   | bytes
----------+---------
 jadval   | 1269760
 pkey     | 1400832
 ts btree | 245760
 ts brin  | 122880
(4 rows)

 attname   | correlation
-----------+-------------
 device_id | 0.0319389
 ts        | 1
(2 rows)

Aggregate
  ->  Bitmap Heap Scan on positions_20260302 positions
        Recheck Cond: ((ts >= '2026-03-02 06:00:00+00'::timestamp with time zone) AND (ts < '2026-03-02 07:00:00+00'::timestamp with time zone))
        ->  Bitmap Index Scan on positions_20260302_ts_idx1
              Index Cond: ((ts >= '2026-03-02 06:00:00+00'::timestamp with time zone) AND (ts < '2026-03-02 07:00:00+00'::timestamp with time zone))
```

`ts` uchun BRIN barcha beshta partition'da birgalikda eng kichik indeks, undan keyin btree, PK esa eng katta: bu laboratoriya ma'lumotida PK jadvaldan ham katta, chunki kalit `device_id` bilan boshlanadi, qatorlar esa vaqt tartibida keladi: har yangi qator indeksning turli joyiga tushadi va sahifalar bo'linadi. `ts` ning korrelyatsiyasi 1, `device_id` ning esa 0 ga yaqin: shuning uchun `ts` ga BRIN to'g'ri, `device_id` ga esa emas. `enable_seqscan = off` dan keyin reja BRIN indeksini `Bitmap Index Scan` bilan ishlatdi va faqat bitta partition'ni o'qidi (pruning). Kichik jadvalda planner odatda `Seq Scan` ni tanlaydi: BRIN foydasi katta partition'larda seziladi.

Uchinchi blok: partition hayot sikli. Kelajak partition'ni `CHECK` bilan tayyorlab ATTACH qilamiz, partition yo'qligidagi xatoni ko'ramiz, eski partition'ni DETACH va DROP qilamiz, va ustun tartibining ta'sirini o'lchaymiz.

```pg run
create table positions (
  ts timestamptz not null,
  device_id int not null,
  lat real not null,
  lon real not null,
  speed smallint not null,
  primary key (device_id, ts)
) partition by range (ts);
create table positions_20260301 partition of positions for values from ('2026-03-01') to ('2026-03-02');
create table positions_20260302 partition of positions for values from ('2026-03-02') to ('2026-03-03');
create table positions_20260303 partition of positions for values from ('2026-03-03') to ('2026-03-04');
create table positions_20260304 partition of positions for values from ('2026-03-04') to ('2026-03-05');
create table positions_20260305 partition of positions for values from ('2026-03-05') to ('2026-03-06');
insert into positions
select timestamptz '2026-03-01 00:00:00+00' + n * interval '10 minutes', d,
       (41.0 + d * 0.01 + n * 0.0001)::real, (69.0 + d * 0.01 + n * 0.0001)::real, ((d * 7 + n) % 90)::smallint
from generate_series(0, 599) n, generate_series(1, 40) d
order by n, d;

insert into positions values ('2026-03-06 00:10+00', 1, 41, 69, 10);

create table positions_20260306 (like positions including defaults);
alter table positions_20260306 add constraint p6_range check (ts >= '2026-03-06+00' and ts < '2026-03-07+00');
alter table positions attach partition positions_20260306 for values from ('2026-03-06') to ('2026-03-07');
insert into positions values ('2026-03-06 00:10+00', 1, 41, 69, 10);
select tableoid::regclass as part, count(*) from positions where ts >= '2026-03-05' group by 1 order by 1;

alter table positions detach partition positions_20260301;
drop table positions_20260301;
select count(*) as left_rows, min(ts) as oldest from positions;

create table layout_a (device_id int, ts timestamptz, lat real, lon real, speed smallint);
create table layout_b (ts timestamptz, device_id int, lat real, lon real, speed smallint);
insert into layout_a values (1, now(), 1, 1, 1);
insert into layout_b values (now(), 1, 1, 1, 1);
select 'device_id birinchi' as tartib, pg_column_size(t) as row_bytes from layout_a t
union all select 'ts birinchi', pg_column_size(t) from layout_b t;
```

```text
ERROR: no partition of relation "positions" found for row
DETAIL: Partition key of the failing row contains (ts) = (2026-03-06 00:10:00+00).

 part               | count
--------------------+-------
 positions_20260305 | 960
 positions_20260306 | 1
(2 rows)

 left_rows | oldest
-----------+------------------------
 18241     | 2026-03-02 00:00:00+00
(1 row)

 tartib             | row_bytes
--------------------+-----------
 device_id birinchi | 50
 ts birinchi        | 46
(2 rows)
```

Birinchi `INSERT` partition yo'qligi uchun yiqildi: `no partition of relation "positions" found for row` va aynan qaysi qiymat sabab bo'lgani ko'rsatildi. `CHECK` constraint bilan tayyorlangan partition'ni `ATTACH` qilgach xuddi shu `INSERT` o'tdi: oldindan mos `CHECK` bo'lgani uchun server qatorlarni qayta tekshirmaydi (hujjat). `DETACH` + `DROP` dan keyin bitta sutka ma'lumoti butunlay yo'qoldi va eng eski qator endi 2026-03-02. Oxirgi so'rovda qatorlar `device_id int` birinchi qo'yilgan holda 50, `ts` birinchi qo'yilgan holda 46 bayt: bir xil ma'lumot, 4 bayt padding farqi (har qatorda).

### Mashq: retention: eski partition'larni olib tashlash funksiyasi

Starter beshta kunlik partition va bo'sh funksiya beradi. Uni to'ldiring.

```pg run
create table positions (
  ts timestamptz not null,
  device_id int not null,
  speed smallint not null,
  primary key (device_id, ts)
) partition by range (ts);
create table positions_20260301 partition of positions for values from ('2026-03-01') to ('2026-03-02');
create table positions_20260302 partition of positions for values from ('2026-03-02') to ('2026-03-03');
create table positions_20260303 partition of positions for values from ('2026-03-03') to ('2026-03-04');
create table positions_20260304 partition of positions for values from ('2026-03-04') to ('2026-03-05');
create table positions_20260305 partition of positions for values from ('2026-03-05') to ('2026-03-06');
insert into positions
select timestamptz '2026-03-01 00:00:00+00' + d * interval '1 day' + g * interval '1 minute', g, (g % 90)::smallint
from generate_series(0, 4) d, generate_series(1, 100) g;

create function drop_partitions_before(cutoff date) returns int
language plpgsql as $$
begin
  return 0;
end $$;

select count(*) as rows_total from positions;
```

```pg test
select 'birinchi chaqiruv 2 partition o''chiradi' as test,
       drop_partitions_before('2026-03-03') = 2 as ok;
select '3 partition qoldi' as test,
       (select count(*) from pg_inherits where inhparent = 'positions'::regclass) = 3 as ok;
select '300 qator qoldi' as test,
       (select count(*) from positions) = 300 as ok;
select 'eski partition yo''q' as test,
       to_regclass('positions_20260301') is null and to_regclass('positions_20260302') is null as ok;
select 'ikkinchi chaqiruv 0 qaytaradi' as test,
       drop_partitions_before('2026-03-03') = 0 as ok;
```

## Qachon qo'llamaslik kerak

- Hamma narsani partition'lamang. Jadval kichik bo'lsa yoki so'rovlar partition key bo'yicha shartsiz bo'lsa, partitioning rejalash xarajatini oshiradi va foyda bermaydi. Qoida: partition aniq retention yoki vaqt oynasi so'roviga xizmat qilsagina.
- Juda ko'p partition (minglab) qilmang: har partition rejalash vaqtini oshiradi va katalogni kattalashtiradi. Sutkalik 90 partition qulay, soatlik bir necha ming esa sezilarli yuk.
- Telemetriya hajmi bitta serverga sig'masa (yozish tezligi, saqlash), partitioning o'rniga ixtisoslashgan vaqt qatori yoki ustunli saqlash yechimini ko'rib chiqing: PostgreSQL bu yerda hamma narsaga yagona javob emas.
- BRIN'ni tartibsiz ma'lumotga qo'ymang: korrelyatsiya past bo'lsa u deyarli hamma blokni qaytaradi (46-dars).
- `latest_position` kabi tez-tez yangilanadigan jadvalni partition'lamang: u kichik va UPDATE'lar uchun mo'ljallangan.
- Oldindan partition yaratishni unutish xavfini e'tiborsiz qoldirmang: avtomatlashtirilmagan partitioning ertami-kechmi ma'lumot yo'qotadi.

## Production'da

- **Avtomatlashtirish.** Kelajak partition'larni cron yoki vosita bilan oldindan yarating (kamida bir necha kun oldin) va "keyingi N kun uchun partition bormi" tekshiruvini alert qiling.
- **Retention.** `DETACH` + `DROP` (yoki arxivga ko'chirish) jadvali; band jadvalda `DETACH PARTITION ... CONCURRENTLY`, uni tranzaksiya blokidan tashqarida chaqiring. Retention ishi natijasini jurnalga yozing.
- **Yozish yuki.** Katta yuklashni `COPY` yoki paketli `INSERT` bilan qiling, qurilmalardan keladigan oqimni pooler orqali (93-dars, 94-dars) cheklangan ulanishlar bilan qabul qiling.
- **Statistika va autovacuum.** Ota jadvalga qo'lda `ANALYZE`, faqat qo'shiladigan partition'lar uchun `autovacuum_vacuum_insert_threshold` (92-dars), `pg_stat_user_tables` kuzatuvi (91-dars).
- **Sekin so'rovlar.** `pg_stat_statements` va `auto_explain` (64-dars) pruning ishlamayotgan so'rovlarni topadi: `Append` ostida hamma partition ko'ringan reja signal.
- **Huquqlar.** Ilova roli partition'lar yaratadigan egasi bilan bir xil bo'lmasin; yozish uchun alohida rol (96-dars).
- **Upgrade.** Partitsiyalangan sxemani major upgrade'dan oldin test nusxada sinang va `pg_upgrade --check` ni ishga tushiring (98-dars).

## Xulosa

- Dizayn ish yukidan keladi: faqat qo'shiladigan telemetriya uchun `ts` bo'yicha sutkalik range partition, retention `DETACH` + `DROP`, o'qish esa vaqt oynasi bilan.
- Noyoblik cheklovi partition key'ni o'z ichiga olishi shart: `PRIMARY KEY (device_id, ts)` noyoblik va trek so'rovi uchun ishlaydi.
- `EXPLAIN` pruning'ni ko'rsatadi: faqat partition key shartidan ishlaydi; shart bo'lmasa hamma partition `Append` ostida o'qiladi.
- `ts` ga BRIN, jismoniy tartib vaqt bilan korrelyatsiyalangan bo'lganda, btree va PK'dan ancha kichik; korrelyatsiya `pg_stats.correlation` bilan tekshiriladi.
- Kelajak partition'lar oldindan yaratilishi va kuzatilishi shart, aks holda INSERT `no partition of relation found for row` bilan yiqiladi; ATTACH oldidan mos `CHECK` skanerdan qochiradi.
- Ustunlar tartibi (8 baytlilar oldinda), tur tanlovi va ortiqcha indekslarning yo'qligi har qatorda va har INSERT'da tejaydi; ota jadval statistikasini qo'lda `ANALYZE` qilish kerak.
- Kurs yakuni: ichki tuzilishni bilish dizayn, diagnostika va production qarorlarini asoslaydi.
