---
n: 56
slug: scan-turlari
title: "Scan turlari: seq, index, bitmap va index-only"
summary: "Jadvalni o'qishning asosiy yo'llari: Seq Scan (hamma sahifa ketma-ket), Index Scan (indeks tartibida heap'ga tashrif), Bitmap Index Scan + Bitmap Heap Scan (joylashuvlar bitmap'i, heap fizik tartibda, Recheck Cond, BitmapAnd/Or) va Index Only Scan (visibility map va Heap Fetches, INCLUDE). Planner tanlovi selectivity, correlation va cost bilan belgilanadi; laboratoriyada bir xil so'rov uchun uchala yo'lning narxi solishtiriladi."
duration: 55
sources:
  - id: pg-explain
    note: "Using EXPLAIN: Seq Scan, Index Scan, Bitmap Heap Scan va Bitmap Index Scan namunalari, Recheck Cond, BitmapAnd, 'oddiy' index scan faqat kam qatorlar yoki ORDER BY indeks tartibiga mos kelganda tanlanishi haqidagi tushuntirish"
  - id: pg-indexes
    note: "Indexes bo'limi: bitmap scan va indekslarni birlashtirish (AND, OR), Index-Only Scans and Covering Indexes (visibility map biti, INCLUDE, faqat B-tree, GiST va SP-GiST INCLUDE'ni qo'llaydi); narx formulalari costsize.c (cost_index, cost_bitmap_heap_scan) bilan tekshirilgan"
  - id: winand
    note: "Kitobning indeks orqali olish va jadvalga tashrif xarajati haqidagi umumiy g'oyasi fon sifatida; bu darsdagi barcha plan va narx raqamlari PostgreSQL 19 hujjati, manba kodi va laboratoriyadan olingan"
quiz:
  - q: "Planner Bitmap Heap Scan'ni Index Scan'ga qaraganda qachon afzal ko'radi?"
    options:
      - "Hech qachon: Index Scan heap'ga to'g'ridan-to'g'ri borgani uchun tezroq"
      - "Jadvalda mos indeks bo'lmaganda: bitmap indeks o'rnini vaqtincha bosadi"
      - "Ko'p qator topilib, ular jadvalda tarqoq bo'lsa: sahifalar tartib bilan o'qiladi"
      - "So'rovda ORDER BY bo'lsa: bitmap qatorlarni indeks tartibida qaytaradi"
    answer: 2
    explain: "Index Scan har qatorga indeks tartibida, tarqoq joylashganda tasodifiy sahifaga boradi, bir sahifaga qayta-qayta qaytishi mumkin. Bitmap avval hamma joylashuvlarni yig'adi va sahifalarni fizik tartibda bir martadan o'qiydi. Laboratoriyada user_id < 150 uchun bitmap 409.66, Index Scan 1518.54 narxga ega edi."
  - q: "EXPLAIN'da Bitmap Heap Scan ostida 'Recheck Cond: (user_id < 150)' ko'rinadi. Bu nimani bildiradi?"
    options:
      - "Bitmap lossy bo'lishi mumkin: qatorlarda shart qayta tekshiriladi"
      - "Planner bajarish davomida shartni qayta baholab, rejani yangidan tuzmoqda"
      - "Indeks buzilgan: PostgreSQL uni so'rov davomida heap orqali qayta qurmoqda"
      - "Shart indeksda ham, heap'da ham qo'llanib, natija qatorlari ikki marta chiqadi"
    answer: 0
    explain: "Bitmap sahifalar darajasida lossy bo'lishi mumkin (work_mem yetmasa), shuning uchun Bitmap Heap Scan shartni sahifadan o'qilgan qatorlarga qayta qo'llaydi. Planner narxda qayta tekshirishni har doim hisobga oladi. Natijaga ta'siri yo'q, faqat qo'shimcha CPU ishi."
  - q: "SELECT user_id, region FROM visits WHERE user_id < 100 so'rovi indeksi faqat (user_id) bo'lganda Bitmap Heap Scan edi. (user_id) INCLUDE (region) indeksi va VACUUM'dan keyin Index Only Scan chiqdi, Heap Fetches: 0. Nima uchun heap'ga umuman borilmadi?"
    options:
      - "INCLUDE indeksi qatorlarning to'liq nusxasini saqlab, heap o'rnini bosadi"
      - "Planner natijani oldingi so'rovdan qolgan keshdan olib, heap'ni o'qimadi"
      - "region NOT NULL bo'lgani uchun uning qiymatini heap'dan tekshirish shart emas"
      - "Ikkala ustun indeksda va sahifalar all-visible: ko'rinish VM'dan aniqlanadi"
    answer: 3
    explain: "Index-only scan uchun ikki shart: indeks kerakli hamma ustunni bersin va sahifalarning visibility map biti o'rnatilgan bo'lsin. VACUUM bitlarni o'rnatadi (laboratoriyada relallvisible = relpages). Yangi yoki o'zgargan sahifalar uchun bit yo'q, shuning uchun Heap Fetches ortadi."
  - q: "Jadvalda 300 qator UPDATE qilindi (VACUUM'siz). Shu jadval ustida Index Only Scan Heap Fetches: 334 ko'rsatdi, VACUUM'dan keyin 0 edi. Nima o'zgardi?"
    options:
      - "Indeks UPDATE'dan keyin kattalashib, bitta sahifaga sig'may qolgan"
      - "Yangilangan sahifalarda all-visible biti tozalanib, heap tekshirildi"
      - "Planner Index Only Scan'ni xato tanlagan va natija noto'g'ri chiqqan"
      - "UPDATE indeksga yozilmagani uchun yangi qiymatlar heap'dan olingan"
    answer: 1
    explain: "UPDATE yangi qator versiyasini yozadi va sahifaning all-visible bitini tozalaydi. Index Only Scan bunday sahifalar uchun heap'ga tashrif buyurishga majbur (Heap Fetches). VACUUM bitni qayta o'rnatadi. Shuning uchun tez o'zgaradigan jadvalda index-only foydasi kam."
  - q: "created_at ustuni (correlation 1.000) bo'yicha jadvalning yarmini tanlovchi so'rov Index Scan bilan 619.77 narxga ega, Seq Scan esa 746.00. Nega indeks yutdi?"
    options:
      - "Indeks skan istalgan selectivity'da Seq Scan'dan arzon baholanadi"
      - "work_mem yetarli bo'lgani uchun indeks sahifalari xotiraga yig'ilgan"
      - "Planner xato qildi: jadvalning yarmiga Seq Scan arzonroq chiqishi kerak"
      - "Qiymatlar diskdagi tartibga mos: sahifalar deyarli ketma-ket o'qiladi"
    answer: 3
    explain: "cost_index narxni eng yaxshi (ketma-ket) va eng yomon (tasodifiy) hollar orasida correlation kvadrati bo'yicha interpolyatsiya qiladi. correlation 1 bo'lsa heap sahifalari ketma-ket o'qiladi. Tarqoq user_id (correlation 0) bo'yicha esa 10% qator uchun ham Index Scan o'rniga bitmap yoki Seq Scan tanlandi."
  - q: "WHERE region = 3 AND user_id < 300 uchun ikkala ustunda alohida indeks bor. Reja nima qiladi?"
    options:
      - "Ikkala Bitmap Index Scan, BitmapAnd va bitta Bitmap Heap Scan"
      - "Ikkala indeks bo'yicha Index Scan qilib, natijalarni JOIN qiladi"
      - "Indekslarning bittasini ishlatadi: bir jadvalga ikkitasi qo'llanmaydi"
      - "Seq Scan: alohida indekslarni bitta shart uchun birlashtirib bo'lmaydi"
    answer: 0
    explain: "Bitmap'lar xotirada AND (kesishma) va OR (birlashma) bilan birlashtiriladi, shuning uchun alohida indekslar birlashtiriladi. Laboratoriyada BitmapAnd ikki Bitmap Index Scan'ni birlashtirdi va 300 qator qaytdi. Ko'p ustunli indeks ko'pincha samaraliroq, lekin bitmap moslashuvchan."
  - q: "Bitmap Heap Scan'dan keyin natija ORDER BY user_id bilan tartiblangan bo'lishi kerak. Nima kutiladi?"
    options:
      - "Saralash bepul: bitmap qatorlarni indeks tartibida saqlab qoladi"
      - "Sort tuguni qo'shiladi: bitmap qatorlarni heap tartibida qaytaradi"
      - "ORDER BY bor so'rovda planner bitmap skanni ishlata olmaydi"
      - "Index Only Scan avtomatik tanlanadi, chunki u ORDER BY'ni qo'llaydi"
    answer: 1
    explain: "Hujjatga ko'ra bitmap ketma-ketligi fizik joylashuv bo'yicha, shuning uchun asl indeks tartibi yo'qoladi va alohida tartiblash kerak. Laboratoriyada user_id < 500 order by user_id rejasida Bitmap Heap Scan ustida Sort bor edi. Indeks tartibiga mos ORDER BY esa Index Scan'ni yoqlaydi."
task:
  title: "Qoplovchi indeks bilan Index Only Scan"
  prompt: |
    Boshlang'ich kod `visits` jadvalini (30000 qator) va `user_id` ustida oddiy indeksni yaratadi. `select user_id, region from visits where user_id < 100` hozir `Bitmap Heap Scan` bilan bajariladi, chunki `region` ustuni indeksda yo'q. `plan_info(q)` yordamchi funksiyasi so'rovning yuqori tuguni turini va `Heap Fetches` sonini qaytaradi.

    Vazifa: so'rov `Index Only Scan` bilan va heap'ga umuman tashrifsiz (`Heap Fetches: 0`) bajarilishi uchun mos indeks yarating (qo'shimcha ustun `INCLUDE` bilan) va sahifalarni all-visible deb belgilash uchun jadvalni tozalang. Mavjud indekslarni o'chirmang.
  lang: sql
  starter: |
    create table visits (
      id int primary key,
      user_id int not null,
      region int not null,
      created_at timestamp not null,
      note text not null
    );
    insert into visits
    select g, (g * 7919) % 3000, g % 10,
           timestamp '2025-01-01' + (g || ' minutes')::interval, repeat('x', 40)
    from generate_series(1, 30000) g;
    create index visits_user_idx on visits (user_id);
    analyze visits;

    create function plan_info(q text) returns table(node text, heap_fetches int)
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (analyze, timing off, buffers off, format json) ' || q into j;
      node := j->0->'Plan'->>'Node Type';
      heap_fetches := (j->0->'Plan'->>'Heap Fetches')::int;
      return next;
    end $$;

    select * from plan_info('select user_id, region from visits where user_id < 100');
  solution: |
    create table visits (
      id int primary key,
      user_id int not null,
      region int not null,
      created_at timestamp not null,
      note text not null
    );
    insert into visits
    select g, (g * 7919) % 3000, g % 10,
           timestamp '2025-01-01' + (g || ' minutes')::interval, repeat('x', 40)
    from generate_series(1, 30000) g;
    create index visits_user_idx on visits (user_id);
    analyze visits;

    create function plan_info(q text) returns table(node text, heap_fetches int)
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (analyze, timing off, buffers off, format json) ' || q into j;
      node := j->0->'Plan'->>'Node Type';
      heap_fetches := (j->0->'Plan'->>'Heap Fetches')::int;
      return next;
    end $$;

    create index visits_user_cov_idx on visits (user_id) include (region);
    vacuum visits;

    select * from plan_info('select user_id, region from visits where user_id < 100');
  solutionNotes: |
    - Index-only scan uchun so'rovga kerak bo'lgan hamma ustun indeksda bo'lishi shart. `region` qidiruv kaliti emas, shuning uchun uni `INCLUDE` bilan "yuk" sifatida qo'shamiz: indeks kaliti `user_id` bo'lib qoladi.
    - Faqat indeks yetarli emas: ko'rinuvchanlik heap sahifalarining visibility map bitidan aniqlanadi. `VACUUM` bitlarni o'rnatadi; usiz `Heap Fetches` noldan katta bo'lib, foyda kamayadi.
    - Narxi: qo'shimcha indeks joy egallaydi va har `INSERT` va `UPDATE` da yangilanadi. Faqat tez-tez takrorlanadigan so'rovlar uchun va jadval kam o'zgarsa yarating.
    - Qoplovchi indeksga `note` kabi keng ustunni qo'shmang: indeks kattalashadi va foyda yo'qoladi.
  checklist:
    - "indeks (user_id) INCLUDE (region) kabi yaratilgan va kalit ustun user_id"
    - "VACUUM bajarilgan va jadvalning hamma sahifasi all-visible"
    - "so'rov Index Only Scan bilan bajariladi"
    - "Heap Fetches 0"
---

## Muammo

Bir xil jadval, bir xil indeks. `WHERE id = 42` mikrosekundda bajariladi va `Index Scan` ko'rsatadi. `WHERE user_id < 150` shu jadvalda `Bitmap Heap Scan` ko'rsatadi. `WHERE user_id < 1500` indeksni umuman ishlatmaydi va `Seq Scan` bo'ladi. Foydalanuvchi bu indeksga ishonadi, lekin planner qaror qabul qilgan: ba'zi so'rovlarda indeks foyda emas, zarar beradi.

Bu dars planner tanlay oladigan jadvalni o'qish yo'llarini ko'rsatadi: `Seq Scan`, `Index Scan`, `Bitmap Index Scan` bilan `Bitmap Heap Scan` va `Index Only Scan`. Har birining mexanikasi, narx formulasidagi o'rni va qachon yutishi laboratoriyada, raqamlar bilan ko'riladi. Narxning o'zi (52-dars) va selectivity (54-dars) tayyor tushunchalar sifatida ishlatiladi.

## Asosiy g'oya

### Seq Scan

Jadvalning hamma sahifasi boshidan oxirigacha o'qiladi, har qator shartga tekshiriladi. Narx oldindan ma'lum: sahifalar soni * `seq_page_cost` + qatorlar soni * (`cpu_tuple_cost` + shart narxi). Indeksdan boshqa narsa kerak emas va sahifalar ketma-ket o'qilgani uchun disk va OS keshi uchun qulay. Jadvalning katta qismi kerak bo'lsa u eng arzon yo'l.

### Index Scan

B-tree'dan qidiruv shartiga mos kalitlar topiladi va har kalit uchun mos heap qatoriga tashrif buyuriladi, indeks tartibida. Natija shu tartibda chiqadi, shuning uchun indeksga mos `ORDER BY` qo'shimcha tartiblashsiz bajariladi. Kamchiligi: qatorlar jadvalda tarqoq joylashgan bo'lsa, har tashrif boshqa sahifaga olib boradi.

Narx shunga mos. `cost_index` heap'ga kirish narxini ikki chegara orasida topadi: eng yaxshi hol (sahifalar ketma-ket o'qiladi) va eng yomon hol (har qator tasodifiy sahifaga). Ularning orasida ustun statistikasidagi `correlation` kvadrati bo'yicha interpolyatsiya qilinadi. Correlation 1 ga yaqin bo'lsa narx ketma-ket o'qishga yaqin, 0 ga yaqin bo'lsa tasodifiy o'qishga yaqin.

### Bitmap Index Scan va Bitmap Heap Scan

Ikki bosqich. `Bitmap Index Scan` indeksdan mos qatorlarning joylashuvlarini (sahifa va qator raqami) xotiradagi bitmap'ga yig'adi. Keyin `Bitmap Heap Scan` shu bitmap bo'yicha heap sahifalarini fizik tartibda, har birini bir marta o'qiydi. Qatorlar tarqoq bo'lsa ham sahifa takror o'qilmaydi va tasodifiy o'qish ketma-ketga yaqinlashadi. Narxda har sahifaning narxi `random_page_cost` dan `seq_page_cost` gacha interpolyatsiya qilinadi: o'qilgan sahifalar jadvalning qancha ulushini tashkil qilsa, narx shuncha ketma-ket o'qishga yaqinlashadi.

Bitmap'ning ikki o'ziga xosligi bor. Birinchidan, `Recheck Cond`: bitmap yetarli katta bo'lsa (xotira `work_mem` bilan cheklangan) qator emas, butun sahifa darajasida lossy bo'lib qoladi, shuning uchun Bitmap Heap Scan sahifadagi qatorlarda shartni qayta tekshiradi. Ikkinchidan, tartib: natija heap'ning fizik tartibida chiqadi va indeks tartibi yo'qoladi, `ORDER BY` bo'lsa alohida `Sort` kerak.

Bitmap'larni xotirada AND va OR bilan birlashtirish mumkin. Shuning uchun bir nechta alohida indeksni bitta so'rovda ishlatsa bo'ladi: `BitmapAnd` va `BitmapOr` tugunlari.

### Index Only Scan

Agar so'rovga kerak bo'lgan hamma ustun indeksda bo'lsa, heap'ga umuman borish shart emasdek. Lekin ko'rinuvchanlik (MVCC) ma'lumoti indeks yozuvlarida emas, heap'da. Hal: har heap sahifasi uchun visibility map'da bir bit, u sahifadagi hamma qator hamma tranzaksiya uchun ko'rinuvchanligini bildiradi. Index Only Scan bit o'rnatilgan sahifa uchun heap'ga bormaydi. Bit o'rnatilmagan sahifa uchun heap'ga tashrif zarur, `EXPLAIN ANALYZE` buni `Heap Fetches` sifatida ko'rsatadi. Bitlarni `VACUUM` o'rnatadi (31-dars), o'zgargan sahifada esa bit tozalanadi. B-tree'ning o'zi doim index-only'ni qo'llaydi, GiST va SP-GiST ba'zi operator sinflari uchun, GIN esa yo'q.

## Chuqurroq: planner qanday tanlaydi

Planner har skan turi uchun narxni hisoblaydi va eng arzonini oladi. `ORDER BY` va `LIMIT` bu hisobni o'zgartiradi. Indeks tartibi `ORDER BY` ga mos bo'lsa, Index Scan alohida `Sort` talab qilmaydi va `LIMIT` bilan birga faqat birinchi qatorlarni o'qib to'xtashi mumkin: Limit tugunining narxi pastki tugun narxidan boshlanishi va oxiri orasida chiziqli olinadi (50-dars). Shuning uchun `ORDER BY created_at LIMIT 10` kabi so'rovda Index Scan kutilgan bo'lsa-da, `LIMIT` olib tashlansa boshqa yo'l chiqishi mumkin. Bitmap bu holatda yaramaydi: u butun bitmap'ni yig'ib bo'lmaguncha birorta qator qaytara olmaydi.

Tanlov asosan uchta omilga bog'liq:

- **Selectivity** (54-dars): qatorlarning qancha ulushi kerak. Juda kam bo'lsa Index Scan, o'rtacha bo'lsa Bitmap, ko'p bo'lsa Seq Scan.
- **Correlation**: qatorlar jismonan indeks tartibida joylashganmi. Tartiblangan ustunda Index Scan keng diapazonda ham arzon qoladi.
- **Cost parametrlari** (52-dars): `random_page_cost` pasaysa indeksli yo'llar arzonlashadi.

Index Only Scan uchun planner `pg_class.relallvisible` dan "all-visible" sahifalar ulushini oladi va heap'ga boriladigan sahifalar bahosini shunga kamaytiradi. Ya'ni index-only'ning foydasi planner bahosiga ham kiradi va yaqinda `VACUUM` qilinmagan jadvalda u kamroq jozibador.

Shartning hammasi ham indeks sharti bo'lavermaydi. `unique1 < 100 AND stringu1 = 'xxx'` misolida (hujjat) ikkinchi shart indeksda yo'q, shuning uchun u `Filter` sifatida indeks orqali topilgan qatorlarga qo'llanadi: kutilgan qatorlar kamayadi, lekin narx kamaymaydi, chunki baribir shu qatorlarga tashrif kerak. `EXPLAIN ANALYZE` dagi `Index Searches: 1` indeksga necha marta tushilganini ko'rsatadi (51-dars); `IN` ro'yxati yoki bir nechta qiymat uchun bu son ortishi mumkin.

Boshqa skan turlari ham bor: `Tid Scan` `ctid` (qator manzili) bo'yicha to'g'ridan-to'g'ri o'qiydi, `Function Scan` va `Values Scan` jadval o'rniga funksiya yoki qiymatlar ro'yxatini o'qiydi, `CTE Scan` va `Subquery Scan` esa 61-darsda.

`enable_seqscan`, `enable_bitmapscan` va `enable_indexscan` kabi sozlamalar yo'lni taqiqlamaydi, faqat uni juda qimmat qilib qo'yadi. 52-darsdagi usul tahlil uchun foydali: yo'llarni birma-bir o'chirib, planner rad etgan yo'llarning narxini ko'rish mumkin.

## Misol: bir jadval, to'rt skan

`visits` jadvali: 30000 qator, `id` birlamchi kalit, `user_id` (tasodifiy tarqoq, 3000 xil qiymat), `created_at` (o'sib boradi), `region` (10 xil qiymat). Avval selectivity oshgani sari reja qanday o'zgarishi:

```pg run
create table visits (
  id int primary key,
  user_id int not null,
  region int not null,
  created_at timestamp not null,
  note text not null
);
insert into visits
select g, (g * 7919) % 3000, g % 10,
       timestamp '2025-01-01' + (g || ' minutes')::interval, repeat('x', 40)
from generate_series(1, 30000) g;
create index visits_user_idx on visits (user_id);
create index visits_created_idx on visits (created_at);
create index visits_region_idx on visits (region);
vacuum analyze visits;

select attname, round(correlation::numeric, 3) as corr from pg_stats
where tablename = 'visits' and attname in ('user_id', 'created_at', 'region') order by attname;
select relpages from pg_class where relname = 'visits';

explain select * from visits where id = 42;
explain select * from visits where user_id < 3;
explain select * from visits where user_id < 150;
explain select * from visits where user_id < 1500;
explain select * from visits where created_at < timestamp '2025-01-01' + interval '3000 minutes';
explain select * from visits where created_at < timestamp '2025-01-01' + interval '15000 minutes';
```

```text
 attname    | corr
------------+-------
 created_at | 1.000
 region     | 0.100
 user_id    | 0.000
(3 rows)

 relpages
----------
 371
(1 row)

Index Scan using visits_pkey on visits  (cost=0.29..8.30 rows=1 width=61)
  Index Cond: (id = 42)

Bitmap Heap Scan on visits  (cost=4.57..115.39 rows=37 width=61)
  Recheck Cond: (user_id < 3)
  ->  Bitmap Index Scan on visits_user_idx  (cost=0.00..4.56 rows=37 width=0)
        Index Cond: (user_id < 3)

Bitmap Heap Scan on visits  (cost=19.91..409.66 rows=1500 width=61)
  Recheck Cond: (user_id < 150)
  ->  Bitmap Index Scan on visits_user_idx  (cost=0.00..19.54 rows=1500 width=0)
        Index Cond: (user_id < 150)

Seq Scan on visits  (cost=0.00..746.00 rows=15000 width=61)
  Filter: (user_id < 1500)

Index Scan using visits_created_idx on visits  (cost=0.29..129.77 rows=2999 width=61)
  Index Cond: (created_at < '2025-01-03 02:00:00'::timestamp without time zone)

Index Scan using visits_created_idx on visits  (cost=0.29..619.77 rows=14999 width=61)
  Index Cond: (created_at < '2025-01-11 10:00:00'::timestamp without time zone)
```

`id = 42` bitta qator: Index Scan. `user_id` ustuni tarqoq (correlation 0): 37 qator (`< 3`) uchun ham, 1500 qator (`< 150`) uchun ham Bitmap, chunki Index Scan har qator uchun boshqa sahifaga boradi. 15000 qator (`< 1500`, yarmi) uchun esa Seq Scan: deyarli hamma sahifa baribir kerak. `created_at` esa jismoniy tartibga mos (correlation 1): 3000 qator ham, yarim jadval (15000 qator) ham Index Scan va yarim jadval uchun narx (619.77) Seq Scan narxidan (746.00 yuqoridagi `user_id < 1500` rejasida ko'rinadi) past. Correlation bir xil selectivity'da boshqa yo'lni tanlatadi.

Endi bir so'rovning uchala yo'li narxini solishtiramiz:

```pg run
create table visits (
  id int primary key,
  user_id int not null,
  region int not null,
  created_at timestamp not null,
  note text not null
);
insert into visits
select g, (g * 7919) % 3000, g % 10,
       timestamp '2025-01-01' + (g || ' minutes')::interval, repeat('x', 40)
from generate_series(1, 30000) g;
create index visits_user_idx on visits (user_id);
vacuum analyze visits;

explain select * from visits where user_id < 150;

set enable_bitmapscan = off;
explain select * from visits where user_id < 150;

set enable_seqscan = off;
explain select * from visits where user_id < 150;
```

```text
Bitmap Heap Scan on visits  (cost=19.91..409.66 rows=1500 width=61)
  Recheck Cond: (user_id < 150)
  ->  Bitmap Index Scan on visits_user_idx  (cost=0.00..19.54 rows=1500 width=0)
        Index Cond: (user_id < 150)

Seq Scan on visits  (cost=0.00..746.00 rows=1500 width=61)
  Filter: (user_id < 150)

Index Scan using visits_user_idx on visits  (cost=0.29..1518.54 rows=1500 width=61)
  Index Cond: (user_id < 150)
```

Planner `user_id < 150` uchun Bitmap'ni tanladi (409.66). Bitmap o'chirilgach Seq Scan (746.00), uni ham o'chirgach Index Scan chiqdi va uning narxi 1518.54: har bir qator uchun tasodifiy sahifa. Uchala narxni ko'rib, tanlov ixtiyoriy emasligini ko'ramiz.

Bitmap'ning kuchi: bir nechta indeksni birlashtirish.

```pg run
create table visits (
  id int primary key,
  user_id int not null,
  region int not null,
  created_at timestamp not null,
  note text not null
);
insert into visits
select g, (g * 7919) % 3000, g % 10,
       timestamp '2025-01-01' + (g || ' minutes')::interval, repeat('x', 40)
from generate_series(1, 30000) g;
create index visits_user_idx on visits (user_id);
create index visits_region_idx on visits (region);
vacuum analyze visits;

explain (analyze, buffers off, timing off) select * from visits where region = 3 and user_id < 300;
explain select * from visits where user_id = 5 or region = 3;
explain select * from visits where user_id < 500 order by user_id;
```

```text
Bitmap Heap Scan on visits  (cost=73.98..446.88 rows=300 width=61) (actual rows=300.00 loops=1)
  Recheck Cond: ((region = 3) AND (user_id < 300))
  Heap Blocks: exact=204
  ->  BitmapAnd  (cost=73.98..73.98 rows=300 width=0) (actual rows=0.00 loops=1)
        ->  Bitmap Index Scan on visits_region_idx  (cost=0.00..34.79 rows=3000 width=0) (actual rows=3000.00 loops=1)
              Index Cond: (region = 3)
              Index Searches: 1
        ->  Bitmap Index Scan on visits_user_idx  (cost=0.00..38.79 rows=3000 width=0) (actual rows=3000.00 loops=1)
              Index Cond: (user_id < 300)
              Index Searches: 1
Planning Time: 0.333 ms
Execution Time: 0.851 ms

Bitmap Heap Scan on visits  (cost=40.65..456.80 rows=3009 width=61)
  Recheck Cond: ((user_id = 5) OR (region = 3))
  ->  BitmapOr  (cost=40.65..40.65 rows=3010 width=0)
        ->  Bitmap Index Scan on visits_user_idx  (cost=0.00..4.36 rows=10 width=0)
              Index Cond: (user_id = 5)
        ->  Bitmap Index Scan on visits_region_idx  (cost=0.00..34.79 rows=3000 width=0)
              Index Cond: (region = 3)

Sort  (cost=803.73..816.23 rows=5000 width=61)
  Sort Key: user_id
  ->  Bitmap Heap Scan on visits  (cost=63.04..496.54 rows=5000 width=61)
        Recheck Cond: (user_id < 500)
        ->  Bitmap Index Scan on visits_user_idx  (cost=0.00..61.79 rows=5000 width=0)
              Index Cond: (user_id < 500)
```

Birinchi so'rov ikki indeksdan ikkita `Bitmap Index Scan` yig'adi, `BitmapAnd` ularni kesishtiradi va bitta `Bitmap Heap Scan` 300 ta qatorni o'qiydi: 204 ta sahifa (`Heap Blocks: exact=204`). Har bitmap'dan 3000 qatordan ko'p kelgan, kesishmada 300 qoldi. `OR` uchun `BitmapOr`. Uchinchi so'rov `ORDER BY user_id` talab qiladi, lekin bitmap qatorlarni fizik tartibda beradi: Bitmap Heap Scan ustida alohida `Sort`.

Index-only: visibility map ishini ko'ramiz.

```pg run
create table visits (
  id int primary key,
  user_id int not null,
  region int not null,
  created_at timestamp not null,
  note text not null
);
insert into visits
select g, (g * 7919) % 3000, g % 10,
       timestamp '2025-01-01' + (g || ' minutes')::interval, repeat('x', 40)
from generate_series(1, 30000) g;
create index visits_user_idx on visits (user_id);
vacuum analyze visits;

select relallvisible, relpages from pg_class where relname = 'visits';

explain (analyze, buffers off, timing off, costs off) select id from visits where id < 1000;
explain (analyze, buffers off, timing off, costs off) select id, note from visits where id < 1000;

update visits set region = 11 where id <= 300;
explain (analyze, buffers off, timing off, costs off) select id from visits where id < 1000;
```

```text
 relallvisible | relpages
---------------+----------
 371           | 371
(1 row)

Index Only Scan using visits_pkey on visits (actual rows=999.00 loops=1)
  Index Cond: (id < 1000)
  Heap Fetches: 0
  Index Searches: 1
Planning Time: 0.110 ms
Execution Time: 0.201 ms

Index Scan using visits_pkey on visits (actual rows=999.00 loops=1)
  Index Cond: (id < 1000)
  Index Searches: 1
Planning Time: 0.047 ms
Execution Time: 0.156 ms

Index Only Scan using visits_pkey on visits (actual rows=999.00 loops=1)
  Index Cond: (id < 1000)
  Heap Fetches: 334
  Index Searches: 1
Planning Time: 0.053 ms
Execution Time: 0.319 ms
```

`VACUUM` dan keyin hamma sahifa all-visible (`relallvisible` = `relpages`), shuning uchun `select id` `Index Only Scan` va `Heap Fetches: 0`. `note` ustunini so'rasak indeks kerakli ustunni bermaydi: oddiy Index Scan. 300 qator `UPDATE` bo'lgandan keyin ularning sahifalaridagi bit tozalandi va Index Only Scan ularni heap'dan tekshirdi (`Heap Fetches` noldan katta).

### Mashq: qoplovchi indeks bilan Index Only Scan

Starter `user_id` ustida oddiy indeks yaratadi, `select user_id, region` esa `Bitmap Heap Scan` ishlatadi. Vazifa: `region` ni indeksga yuk sifatida qo'shing va visibility map'ni to'ldiring.

```pg run
create table visits (
  id int primary key,
  user_id int not null,
  region int not null,
  created_at timestamp not null,
  note text not null
);
insert into visits
select g, (g * 7919) % 3000, g % 10,
       timestamp '2025-01-01' + (g || ' minutes')::interval, repeat('x', 40)
from generate_series(1, 30000) g;
create index visits_user_idx on visits (user_id);
analyze visits;

create function plan_info(q text) returns table(node text, heap_fetches int)
language plpgsql as $$
declare
  j json;
begin
  execute 'explain (analyze, timing off, buffers off, format json) ' || q into j;
  node := j->0->'Plan'->>'Node Type';
  heap_fetches := (j->0->'Plan'->>'Heap Fetches')::int;
  return next;
end $$;

select * from plan_info('select user_id, region from visits where user_id < 100');
```

```pg test
select 'so''rov Index Only Scan ishlatadi' as test,
       (select node from plan_info('select user_id, region from visits where user_id < 100')) = 'Index Only Scan' as ok;
select 'Heap Fetches 0' as test,
       coalesce((select heap_fetches from plan_info('select user_id, region from visits where user_id < 100')), -1) = 0 as ok;
select 'qoplovchi indeks INCLUDE bilan yaratilgan' as test,
       exists (select 1 from pg_index where indrelid = 'visits'::regclass and indnatts > indnkeyatts) as ok;
select 'visibility map to''ldirilgan (hamma sahifa all-visible)' as test,
       (select relallvisible = relpages from pg_class where relname = 'visits') as ok;
select 'mavjud visits_user_idx o''chirilmagan' as test,
       exists (select 1 from pg_class where relname = 'visits_user_idx') as ok;
```

## Qachon qo'llamaslik kerak

- Index Only Scan'ga ishonib, jadvali tez o'zgaradigan ish yukida qoplovchi indeks yaratmang. Har yangilangan sahifada visibility bit tozalanadi, `Heap Fetches` o'sadi va qoplovchi ustunlar bo'sh joyga yuk bo'ladi (indeks kattalashadi, har `INSERT` va `UPDATE` sekinlashadi).
- Qoplovchi indeksga keng ustunni (`text`, `jsonb`) qo'shmang: indeks yozuvi kattalashadi, qidiruv sekinlashadi, hajm limiti ham bor.
- Seq Scan'ni har doim muammo deb hisoblamang. Kichik jadvalda yoki jadvalning katta qismi kerak bo'lganda u eng arzon, indeks majburan ishlatilsa sekinlashadi.
- `enable_seqscan = off` kabi sozlamalarni production'da qoldirmang: ular tahlil uchun, doimiy yechim emas (52-dars). Baho yoki indeks muammosini tuzating.
- Hamma ustunga indeks yaratish yo'li ham noto'g'ri. Har indeks yozishni sekinlashtiradi va VACUUM ishini oshiradi; bitmap bir nechta indeksni birlashtira olishi har so'rovga alohida indeks kerak degani emas.

## Production'da

- `EXPLAIN (ANALYZE, BUFFERS)` da `Index Only Scan` ostida `Heap Fetches` ni tekshiring. Doimiy yuqori son: VACUUM yetishmayapti yoki jadval tez o'zgaryapti. `pg_class.relallvisible` va `relpages` nisbatini kuzating.
- `Rows Removed by Filter` katta bo'lgan Index Scan yoki Bitmap Heap Scan: shartning bir qismi indeks sharti emas, filtr. Ko'p ustunli indeks yoki boshqa ustun tartibi yordam berishi mumkin.
- `Heap Blocks: lossy=N` ko'rinsa bitmap `work_mem` ga sig'madi va Recheck katta qatorlar bo'ylab ishlaydi: sozlamani va so'rov selectivity'sini ko'rib chiqing (59-dars).
- SSD va keshlangan ish yukida `random_page_cost` ni pasaytirish indeks yo'llarini adolatli narxlaydi (52-dars). O'zgartirishdan oldin ish yukida qayta o'lchang.
- Indeksni tanlamayotganini ko'rganda tartib: (1) shart indeks ustuni va operatoriga mos kelishini tekshiring, (2) `rows` bahosini haqiqiy bilan solishtiring (54-dars), (3) `correlation` va `random_page_cost` ni ko'ring, (4) enable_* bilan yo'l narxini tahlil qiling.
- Skan turini o'zgartirish uchun avval baho va statistikani tuzating, keyin indeks tuzilmasini. Bitta so'rov uchun qo'shilgan indeks boshqa so'rovlarning rejasini ham o'zgartirishi mumkin, shuning uchun o'zgarishdan keyin muhim so'rovlarning rejalarini qayta ko'rib chiqing.
- Parallel variantlar (`Parallel Seq Scan`, `Parallel Bitmap Heap Scan`) shu turlarning ishchi jarayonlar orasida bo'lingan ko'rinishi: 60-darsda.

## Xulosa

- Planner to'rt asosiy yo'ldan eng arzonini tanlaydi: `Seq Scan`, `Index Scan`, `Bitmap Index Scan` bilan `Bitmap Heap Scan` va `Index Only Scan`.
- Index Scan kam qator yoki indeks tartibiga mos `ORDER BY` uchun; narxi `correlation` kvadrati bo'yicha ketma-ket va tasodifiy o'qish orasida interpolyatsiya qilinadi.
- Bitmap o'rtacha selectivity'da tarqoq qatorlar uchun: sahifalar fizik tartibda bir martadan o'qiladi, `Recheck Cond` bor, indeks tartibi yo'qoladi va indekslar `BitmapAnd` va `BitmapOr` bilan birlashadi.
- Index Only Scan kerakli hamma ustun indeksda bo'lsa va visibility map biti o'rnatilgan bo'lsa heap'ga bormaydi; `VACUUM` bitlarni o'rnatadi, `UPDATE` tozalaydi, `Heap Fetches` buni ko'rsatadi, `INCLUDE` ustunlarni qo'shadi.
- Tanlov selectivity, correlation va cost parametrlariga bog'liq; `enable_*` yo'llarning narxini solishtirish uchun, doimiy yechim emas.
