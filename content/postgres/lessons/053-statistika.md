---
n: 53
slug: statistika
title: "Statistika: pg_statistic, MCV, histogram va n_distinct"
summary: "Planner qatorlar sonini ANALYZE yig'gan statistikadan baholaydi: pg_class.reltuples va relpages, har ustun uchun pg_statistic (pg_stats view'si orqali o'qiladi): null_frac, avg_width, n_distinct (musbat yoki jadval hajmiga nisbatan manfiy), most_common_vals va most_common_freqs (MCV), histogram_bounds va correlation. ANALYZE 300 * statistics target qatorlik tanlama oladi, default_statistics_target 100, ustun bo'yicha ALTER TABLE SET STATISTICS bilan o'zgaradi. Eskirgan statistika va autovacuum ANALYZE chegarasi."
duration: 55
sources:
  - id: pg-planner-stats
    note: "Performance Tips, 'Statistics Used by the Planner': pg_class dagi reltuples va relpages (VACUUM, ANALYZE va ba'zi DDL yangilaydi, planner ularni joriy fizik hajmga moslab masshtablaydi), pg_statistic faqat superuser uchun va pg_stats hamma uchun, default_statistics_target = 100 va ALTER TABLE SET STATISTICS"
  - id: pg-row-estimation
    note: "Row Estimation Examples: MCV va histogram selectivity bahosiga qanday kirishi; bu darsda ular faqat statistika sifatida ko'riladi, baholash mexanikasi 54-darsda"
  - id: rogov
    note: "Kitobning statistika haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; bu darsdagi pg_stats ustunlari, ANALYZE tanlama hajmi (300 * target) va default'lar PostgreSQL 19 hujjati, manba kodi (analyze.c) va laboratoriya bilan qayta tekshirilgan"
quiz:
  - q: "pg_stats da bir ustun uchun n_distinct = -0.27, jadvalda 15000 qator. Bu nimani bildiradi?"
    options:
      - "Ustunda 0.27 ta noyob qiymat bor, ya'ni deyarli bitta qiymat takrorlanadi"
      - "Statistika buzilgan: n_distinct manfiy bo'lmaydi, ANALYZE'ni takrorlash kerak"
      - "Noyob qiymatlar qatorlarning 27% i (4000 ga yaqin) va jadval bilan o'sadi"
      - "Qatorlarning 27% i NULL, qolgan 73% ida esa turli qiymatlar turadi"
    answer: 2
    explain: "n_distinct manfiy bo'lsa, u noyob qiymatlar sonining qatorlar soniga nisbati bilan teng, minus ishorasi bilan: 0.27 * 15000 = 4050 ga yaqin. ANALYZE noyob qiymatlar soni jadval bilan birga o'sadi deb o'ylaganda manfiy shakl yoziladi (-1 ustundagi hamma qiymat noyob ekanini bildiradi). NULL ulushi alohida ustunda, null_frac da."
  - q: "Katta jadvalda ANALYZE ikki marta ketma-ket ishga tushirilsa, pg_stats ning n_distinct yoki histogram_bounds qiymatlari bir oz farq qilishi mumkin. Sabab nima?"
    options:
      - "ANALYZE tasodifiy tanlama oladi va u har safar boshqacha bo'ladi"
      - "ANALYZE parallel worker'larda ishlab, natija tartibini o'zgartiradi"
      - "Orada autovacuum jadvalni tozalab, qiymatlarning o'zini o'zgartiradi"
      - "pg_stats keshlanadi va ikkinchi safar eskirgan qiymatni ko'rsatadi"
    answer: 0
    explain: "Hujjat statistikani hatto yangilangan bo'lsa ham har doim yaqinlashtirilgan deb ataydi, chunki ANALYZE tanlamaga tayanadi (analyze.c da minrows = 300 * statistics target). Jadval tanlama hajmidan kichik bo'lsa ANALYZE hamma qatorni o'qiydi va natija barqaror; kattaroq bo'lsa tasodifiy farqlar paydo bo'ladi."
  - q: "kind ustunida 4 ta qiymat bor: view 70%, click 25%, buy 4%, refund 1%. ALTER TABLE ... SET STATISTICS 1 va ANALYZE'dan keyin pg_stats'da faqat view qoldi, refund uchun reja rows=1500 (15000 qatorda). Nega?"
    options:
      - "refund qatorlari ANALYZE paytida o'chirilgan, planner taxminiy son beradi"
      - "refund MCV'dan chiqdi: qolgan 30% uchta qiymatga teng bo'lib berildi"
      - "SET STATISTICS 1 tanlamani bitta qatorga qisqartirib, sonlarni buzgan"
      - "Planner MCV'da yo'q qiymat uchun jadvalning qat'iy 10% ini oladi"
    answer: 1
    explain: "MCV ro'yxati bittaga qisqargach, qolgan qiymatlar bir-biridan ajratilmaydi: ularning umumiy ulushi (1 - 0.7 = 0.3) qolgan noyob qiymatlar soniga (4 - 1 = 3) bo'linadi: 0.1, ya'ni 1500 qator, haqiqiy 150 o'rniga. Shuning uchun noto'g'ri baho ko'pincha statistika detalining yetarli emasligidan, kam uchraydigan qiymatlar bilan skew bo'lganda."
  - q: "Jadvalga 12000 yangi qator qo'shildi, ANALYZE qilinmadi. pg_class.reltuples hali eski (15000), lekin EXPLAIN select * rows=25694 ko'rsatdi. Bu nimaga mos?"
    options:
      - "Planner reltuples'ga qaramaydi, har EXPLAIN'da jadval qatorlarini sanaydi"
      - "EXPLAIN xato ishlayapti: ANALYZE'gacha rows 15000 ligicha qolishi kerak"
      - "INSERT pg_class.reltuples'ni yangilagan, katalog esa eskisini ko'rsatmoqda"
      - "Planner reltuples'ni jadvalning joriy fizik hajmiga moslab masshtablaydi"
    answer: 3
    explain: "Hujjatga ko'ra reltuples va relpages doim yangilanmaydi, planner esa ularni joriy fizik jadval hajmiga masshtablaydi. Shu sababli qator soni baholari yangi hajmga yaqinlashadi (25694 haqiqiy 27000 ga yaqin), lekin ustun statistikasi (MCV, histogram) eski taqsimotni tasvirlashda davom etadi: refund uchun 257 qator kutildi, haqiqatda 12150 edi."
  - q: "default_statistics_target = 100 va ustunda 300 ta noyob qiymat bo'lib, chastotalari ancha farq qiladi. Qaysi qiymatlar uchun baho eng xato bo'ladi?"
    options:
      - "MCV'ga kirgan eng ko'p uchraydigan 100 ta qiymat uchun"
      - "MCV'ga kirmagan, o'rtachadan ancha farqli qiymatlar uchun"
      - "NULL qiymatlar uchun: ularning ulushi statistikada yo'q"
      - "Hamma qiymat uchun xato bir xil, MCV bunga ta'sir qilmaydi"
    answer: 1
    explain: "MCV'dagi qiymatlar uchun chastota saqlangan (tanlama xatosigacha aniq). Ro'yxatdan tashqari qiymatlarga planner qolgan ulushni qolgan noyob qiymatlar soniga bo'lib beradi. Shuning uchun uzun dumdagi qiymatlarning chastotalari bir-biridan farq qilsa, bahoning xatosi ularda yig'iladi. Yechim: ustun uchun statistics target'ni oshirish (laboratoriya mashqi)."
  - q: "pg_stats.correlation = 0.99 bo'lgan ustun bo'yicha range so'rov uchun bu nimani anglatadi?"
    options:
      - "Ustundagi qiymatlarning 99 foizi noyob, takrorlanishlar deyarli uchramaydi"
      - "Bu ustun jadvaldagi boshqa ustun bilan 0.99 darajada bog'liqligini bildiradi"
      - "Qiymatlar diskda deyarli tartib bilan turadi: range skan arzon baholanadi"
      - "Qatorlarning 99 foizi NULL emas, shuning uchun indeks deyarli to'liq bo'ladi"
    answer: 2
    explain: "pg_stats.correlation bu ustun qiymatlarining mantiqiy tartibi va jadvaldagi jismoniy tartib orasidagi korrelyatsiya (-1..1). 1 ga yaqin bo'lsa, indeks bo'yicha o'qilgan qatorlar yonma-yon sahifalarda joylashgan: heap sahifalari kam, shuning uchun cost modeli indeks skanini arzon baholaydi (52-dars). Ustunlar orasidagi bog'liqlik extended statistics mavzusi (55-dars)."
  - q: "Ilova yangi 5 million qator yukladi, keyin darhol so'rovlar sekinlashdi. Autovacuum ishlamoqda, lekin ANALYZE hali o'tmadi. Autovacuum ANALYZE qachon ishga tushadi?"
    options:
      - "O'zgargan qatorlar 50 + 0.1 * reltuples chegarasidan oshganda"
      - "Har 5 daqiqada, jadvaldagi o'zgarishlar soniga qaramasdan"
      - "Har kuni tunda, autovacuum_naptime belgilagan soatda bir marta"
      - "Jadvalga ommaviy yuklash tugagan zahoti, COMMIT'ning ichida"
    answer: 0
    explain: "Autovacuum jadvalga ANALYZE ni o'zgargan (insert, update, delete) qatorlar soni 50 + 0.1 * reltuples chegarasidan oshganda va worker bo'sh bo'lganda ishga tushiradi. Katta ommaviy yuklashdan keyin esa autovacuum kelguncha reja eski statistikaga tayanadi: bunday yuklashdan keyin qo'lda ANALYZE chaqirish odatiy amaliyot."
task:
  title: "Uzun dumli ustun uchun statistics target"
  prompt: |
    Boshlang'ich kod `clicks` jadvalini yaratadi: `page` ustunida 300 ta noyob qiymat bor, ular uch bosqichda taqsimlangan (birinchi 100 qiymatda 100 tadan, keyingi 100 tada 60 tadan, oxirgi 100 tada 10 tadan qator). Default statistics target 100 bo'lgani uchun MCV ro'yxatiga faqat birinchi 100 qiymat sig'adi va `page = 'p150'` (haqiqatda 60 qator) hamda `page = 'p250'` (haqiqatda 10 qator) uchun planner o'rtacha baho (35) beradi.

    Vazifa: `clicks.page` ustuni uchun statistics target'ni oshiring (faqat shu ustun uchun, `default_statistics_target` ni emas) va `ANALYZE` ni qayta ishga tushiring, shunda MCV ro'yxati hamma 300 qiymatni qamrab olsin va ikkala so'rov baholari haqiqiyga yaqin bo'lsin. Tekshiruv `pg_attribute`, `pg_stats` va `estimate_rows(q)` yordamchi funksiyasi orqali ishlaydi.
  lang: sql
  starter: |
    create table clicks (
      id int primary key,
      page text not null,
      at timestamp not null
    );
    insert into clicks
    select g,
           'p' || (case when g <= 10000 then (g - 1) / 100 + 1
                        when g <= 16000 then 100 + (g - 10001) / 60 + 1
                        else 200 + (g - 16001) / 10 + 1 end),
           timestamp '2025-01-01' + (g || ' seconds')::interval
    from generate_series(1, 17000) g;
    analyze clicks;

    create function estimate_rows(q text) returns numeric
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (format json) ' || q into j;
      return (j->0->'Plan'->>'Plan Rows')::numeric;
    end $$;

    select estimate_rows('select * from clicks where page = ''p150''') as p150,
           estimate_rows('select * from clicks where page = ''p250''') as p250;
  solution: |
    create table clicks (
      id int primary key,
      page text not null,
      at timestamp not null
    );
    insert into clicks
    select g,
           'p' || (case when g <= 10000 then (g - 1) / 100 + 1
                        when g <= 16000 then 100 + (g - 10001) / 60 + 1
                        else 200 + (g - 16001) / 10 + 1 end),
           timestamp '2025-01-01' + (g || ' seconds')::interval
    from generate_series(1, 17000) g;
    analyze clicks;

    create function estimate_rows(q text) returns numeric
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (format json) ' || q into j;
      return (j->0->'Plan'->>'Plan Rows')::numeric;
    end $$;

    alter table clicks alter column page set statistics 400;
    analyze clicks;

    select estimate_rows('select * from clicks where page = ''p150''') as p150,
           estimate_rows('select * from clicks where page = ''p250''') as p250;
  solutionNotes: |
    - `default_statistics_target` = 100 MCV ro'yxatini 100 ta qiymat bilan cheklaydi. 300 qiymatli ustunda qolgan 200 tasi ro'yxatdan tashqarida va ularning hammasiga qolgan qatorlarning o'rtachasi (7000 / 200 = 35) beriladi: `p150` uchun 60 o'rniga 35, `p250` uchun 10 o'rniga 35.
    - `ALTER TABLE ... ALTER COLUMN page SET STATISTICS 400` faqat shu ustunning targetini o'zgartiradi. Target 300 dan kam bo'lmasligi kerak, aks holda MCV hamma qiymatni sig'dirmaydi. Tanlama hajmi ham oshadi (300 * 400 = 120000), jadval esa 17000 qator, shuning uchun ANALYZE hamma qatorni o'qiydi.
    - Faqat `SET STATISTICS` yetarli emas: yangi target keyingi `ANALYZE` da qo'llanadi, shuning uchun `analyze clicks` ni qayta chaqirish shart.
    - Narxi: `pg_statistic` da ko'proq joy va har `ANALYZE` va rejalashtirishda biroz ko'proq ish. Shuning uchun target faqat kerakli ustunlar uchun oshiriladi, global emas.
  checklist:
    - "page ustuni uchun statistics target 300 dan katta (pg_attribute.attstattarget)"
    - "ANALYZE yangi target bilan qayta ishga tushirilgan"
    - "most_common_vals 300 ta qiymatni o'z ichiga oladi"
    - "p150 va p250 uchun baho haqiqiyga (60 va 10) yaqin"
---

## Muammo

Reja `rows=30` dedi, haqiqatda 4000 qator chiqdi. Yoki aksincha: `rows=5000`, haqiqatda 3 qator. Oldingi darslarda ko'rdik: baho xatosi noto'g'ri join tartibiga, noto'g'ri skan turiga va minglab marta sekinlashishga olib keladi. Xatoning ildizi ko'pincha planner "ko'rgan" ma'lumotda: u jadvalni o'qimaydi, rejalashda faqat oldindan yig'ilgan statistikaga tayanadi.

Savol: planner aynan nimani biladi? `status = 'refund'` uchun nega 150 qator kutiladi? Nega ba'zan ustunda ma'lumot kam bo'lsa ham baho bir qiymat uchun yaxshi, boshqasi uchun yomon? Bu dars statistikaning o'zini ko'rsatadi: qayerda saqlanadi, `ANALYZE` uni qanday yig'adi, qaysi sozlama detalni belgilaydi va qachon eskiradi. Statistikadan baho qanday hosil bo'lishi (selectivity) 54-darsda.

## Asosiy g'oya

### Ikki daraja: jadval va ustun

Statistika ikki joyda turadi.

**Jadval va indeks darajasi: `pg_class`.** `reltuples` (qatorlar soni) va `relpages` (sahifalar soni). Ularni `VACUUM`, `ANALYZE` va `CREATE INDEX` kabi ba'zi DDL buyruqlari yangilaydi, doim emas. Jadval qismini skanerlagan `VACUUM` yoki `ANALYZE` `reltuples` ni ham qisman o'qilgan qism asosida yangilaydi. Muhim nozik joy: planner bu ikki sonni joriy fizik hajmga moslab masshtablaydi, ya'ni jadval fayli o'sgan bo'lsa, qator soni bahosi ham o'sadi (laboratoriyada ko'ramiz).

**Ustun darajasi: `pg_statistic`.** Har ustun uchun `ANALYZE` quyidagilarni saqlaydi. Katalogning o'zini faqat superuser o'qiy oladi, hamma uchun qulay shakli `pg_stats` view'si (u foydalanuvchi o'qiy oladigan jadvallarni ko'rsatadi):

| `pg_stats` ustuni | Ma'nosi |
|---|---|
| `null_frac` | NULL qatorlar ulushi |
| `avg_width` | qiymatning o'rtacha kengligi, baytlarda (50-darsdagi `width` shundan hosil bo'ladi) |
| `n_distinct` | noyob qiymatlar soni; musbat bo'lsa shu son, manfiy bo'lsa qatorlar sonining ulushi (-1: hamma qiymat noyob) |
| `most_common_vals`, `most_common_freqs` | eng ko'p uchraydigan qiymatlar (MCV) va ularning chastotalari |
| `histogram_bounds` | MCV'dan tashqari qiymatlarni teng populatsiyali guruhlarga bo'luvchi chegaralar |
| `correlation` | qiymatlar mantiqiy tartibi va jadvaldagi jismoniy tartib orasidagi bog'liqlik (-1 dan 1 gacha) |

Manfiy `n_distinct` hujjatga ko'ra `ANALYZE` noyob qiymatlar soni jadval bilan o'sadi deb o'ylaganda yoziladi. Musbat shakl ustunda qat'iy son qiymat bor deb hisoblaganda: masalan `status` ustunida 4 qiymat.

### ANALYZE nima qiladi

`ANALYZE` jadvalni to'liq o'qimaydi. U ikki bosqichli tasodifiy tanlama oladi (avval sahifalar, keyin ularning qatorlari) va tanlama hajmi `300 * statistics target`. Default target 100 (`default_statistics_target`), demak default'da 30000 qatorlik tanlama. Jadval shundan kichik bo'lsa hamma qator o'qiladi va statistika to'liq aniq, kattaroq bo'lsa tasodifiy farqlar bo'ladi: ikki `ANALYZE` biroz boshqa raqamlar berishi mumkin. Target ustun uchun `ALTER TABLE ... ALTER COLUMN ... SET STATISTICS N` bilan (0 dan 10000 gacha, `DEFAULT` default'ga qaytaradi) o'zgartiriladi va `pg_attribute.attstattarget` da saqlanadi.

Target bir vaqtda uch narsani belgilaydi: MCV ro'yxatining eng ko'p uzunligi, histogram chegaralari soni (target + 1 ta chegara = target ta guruh) va tanlama hajmi. Katta target aniqroq baho beradi, lekin `pg_statistic` da ko'proq joy, `ANALYZE` da ko'proq vaqt va rejalashda biroz ko'proq ish talab qiladi.

### MCV va histogram birgalikda

MCV ro'yxati qiymatning aniq chastotasini saqlaydi: `{view, click, buy, refund}` va `{0.7, 0.25, 0.04, 0.01}`. Ro'yxatga `ANALYZE` faqat tanlamada o'rtachadan statistik jihatdan sezilarli ko'p uchraydigan qiymatlarni kiritadi (eng ko'pi target ta). Qolgan qiymatlar uchun histogram bor: MCV'dagilar chiqarib tashlangan, qolgan qiymatlar teng sonli guruhlarga bo'lingan. Ya'ni ikkalasi bir-birini to'ldiradi: MCV mashhur qiymatlarni, histogram esa qolgan diapazonni tavsiflaydi. MCV tenglik so'rovlariga, histogram diapazon (`<`, `>`, `BETWEEN`) so'rovlariga xizmat qiladi (54-dars). Juda keng qiymatlar (1024 baytdan katta, detoast'dan keyin) statistikaga umuman olinmaydi.

## Chuqurroq: n_distinct, correlation va eskirish

`n_distinct` ni `ANALYZE` tanlamadan baholaydi (manba kodida Haas va Stokes ning Duj1 baholagichi). Tanlama bo'yicha bu kam ishonchli son: katta jadvalda ko'p noyob qiymatli ustun uchun u haqiqatdan ancha past chiqishi mumkin va bu `GROUP BY` va join bahosiga ta'sir qiladi. Agar siz haqiqiy qiymatni bilsangiz, `ALTER TABLE ... ALTER COLUMN ... SET (n_distinct = ...)` bilan uni qo'lda belgilash mumkin: musbat son aniq soni, 0 va -1 oralig'idagi kasr esa jadval hajmiga nisbat. Bu `ANALYZE` hisoblagandan ustun turadi va jadval hajmi o'zgarib turadigan holatda foydali.

`correlation` rejalashda indeks skan narxiga ta'sir qiladi (52-dars): 1 ga yaqin bo'lsa indeks tartibida o'qilgan qatorlar yonma-yon sahifalarda, -1 ga yaqin bo'lsa teskari tartibda, nolga yaqin bo'lsa tarqoq. Oddiy o'suvchi `id` va `created_at` uchun u odatda 1.

Statistika eskiradi. Autovacuum jadvalga `ANALYZE` ni o'zgargan qatorlar soni `autovacuum_analyze_threshold` (50) + `autovacuum_analyze_scale_factor` (0.1) * `reltuples` dan oshganda ishga tushiradi (31-dars). 10 millionli jadvalda bu million qator o'zgargandan keyin demak: o'rtadagi vaqtda reja eski taqsimotga tayanadi. Ommaviy yuklash, partiyani o'chirish yoki yangi ustunni to'ldirishdan keyin qo'lda `ANALYZE` chaqirish kerak. Taqsimot o'zgargan, lekin qatorlar soni deyarli o'zgarmagan jadvalda (masalan, `status` qiymatlari `UPDATE` bilan aylantirilganda) ham autovacuum ANALYZE chegarasi o'zgargan qatorlar bo'yicha hisoblanadi, shuning uchun yetarli o'zgarish bo'lsa ishlaydi.

## Misol: statistikani laboratoriyada o'qiymiz

`events` jadvali: 15000 qator, `kind` ustuni skew bilan (70% `view`, 25% `click`, 4% `buy`, 1% `refund`), `referrer` ustunida beshdan biri NULL, `user_id` 4000 xil qiymat, `created_at` o'suvchi. 15000 qator tanlama hajmidan (30000) kam, shuning uchun `ANALYZE` hamma qatorni o'qiydi va natija deterministik.

```pg run
create table events (
  id int primary key,
  user_id int not null,
  kind text not null,
  referrer text,
  created_at timestamp not null
);
insert into events
select g,
       (g * 7919) % 4000 + 1,
       case when g % 100 < 70 then 'view'
            when g % 100 < 95 then 'click'
            when g % 100 < 99 then 'buy'
            else 'refund' end,
       case when g % 5 = 0 then null else 'ref' || (g % 20) end,
       timestamp '2025-01-01' + (g || ' minutes')::interval
from generate_series(1, 15000) g;
analyze events;

select relpages, reltuples from pg_class where relname = 'events';

select attname, null_frac, avg_width, n_distinct, correlation
from pg_stats where tablename = 'events' order by attname;

select most_common_vals, most_common_freqs
from pg_stats where tablename = 'events' and attname = 'kind';

select array_length(histogram_bounds::text::text[], 1) as hist_bounds,
       (histogram_bounds::text::text[])[1:4] as first_bounds
from pg_stats where tablename = 'events' and attname = 'user_id';
```

```text
 relpages | reltuples
----------+-----------
 108      | 15000
(1 row)

 attname    | null_frac | avg_width | n_distinct  | correlation
------------+-----------+-----------+-------------+---------------
 created_at | 0         | 8         | -1          | 1
 id         | 0         | 4         | -1          | 1
 kind       | 0         | 5         | 4           | 0.55007124
 referrer   | 0.2       | 5         | 16          | 0.06218739
 user_id    | 0         | 4         | -0.26666668 | -0.0010530503
(5 rows)

 most_common_vals        | most_common_freqs
-------------------------+----------------------
 {view,click,buy,refund} | {0.7,0.25,0.04,0.01}
(1 row)

 hist_bounds | first_bounds
-------------+-----------------
 101         | {1,147,186,225}
(1 row)
```

`pg_class` da 15000 qator va 108 sahifa. Ustunlar jadvalida: `referrer` uchun `null_frac = 0.2` (beshdan biri NULL), `kind` uchun `n_distinct = 4` va `avg_width = 5`. `user_id` uchun `n_distinct = -0.2667`: 4000 / 15000, ya'ni `ANALYZE` noyob qiymatlar soni qatorlar bilan o'sadi deb hisobladi va manfiy shaklda yozdi. `id` va `created_at` uchun `-1` (hamma qiymat noyob) va `correlation = 1` (o'suvchi, fizik tartibga mos). `kind` uchun `most_common_vals = {view,click,buy,refund}` va chastotalar `{0.7, 0.25, 0.04, 0.01}`: statistika aniq taqsimotni qayta tiklagan. Ustunda MCV hamma qiymatni sig'dirgani uchun histogram bo'lmaydi. `user_id` da esa 101 ta chegara bor: target 100 ta guruh uchun 101 chegara.

Endi target'ni 1 ga tushiramiz va kam uchraydigan qiymat bahosi qanday buzilishini ko'ramiz.

```pg run
create table events (
  id int primary key,
  user_id int not null,
  kind text not null,
  referrer text,
  created_at timestamp not null
);
insert into events
select g,
       (g * 7919) % 4000 + 1,
       case when g % 100 < 70 then 'view'
            when g % 100 < 95 then 'click'
            when g % 100 < 99 then 'buy'
            else 'refund' end,
       case when g % 5 = 0 then null else 'ref' || (g % 20) end,
       timestamp '2025-01-01' + (g || ' minutes')::interval
from generate_series(1, 15000) g;
analyze events;

explain select * from events where kind = 'refund';

alter table events alter column kind set statistics 1;
analyze events;

select most_common_vals, most_common_freqs
from pg_stats where tablename = 'events' and attname = 'kind';

explain select * from events where kind = 'refund';

select 15000 * (1 - 0.7) / (4 - 1) as estimate_by_hand;

alter table events alter column kind set statistics default;
analyze events;

explain select * from events where kind = 'refund';
```

```text
Seq Scan on events  (cost=0.00..295.50 rows=150 width=26)
  Filter: (kind = 'refund'::text)

 most_common_vals | most_common_freqs
------------------+-------------------
 {view}           | {0.7}
(1 row)

Seq Scan on events  (cost=0.00..295.50 rows=1500 width=26)
  Filter: (kind = 'refund'::text)

 estimate_by_hand
-----------------------
 1500.0000000000000000
(1 row)

Seq Scan on events  (cost=0.00..295.50 rows=150 width=26)
  Filter: (kind = 'refund'::text)
```

Default target'da `refund` uchun baho aniq: `rows=150` (15000 * 0.01). Target 1 bo'lganda MCV'da faqat `view` qoladi va `refund` uchun baho `rows=1500`, 10 baravar ko'p. Qo'lda hisoblasak: qolgan 30% ni qolgan 3 noyob qiymatga bo'lamiz: 15000 * 0.3 / 3 = 1500. Planner `refund` ni `click` va `buy` dan ajrata olmaydi, chunki ularning alohida chastotasi yo'q. `SET STATISTICS DEFAULT` va `ANALYZE` bahoni qaytaradi. Bu ham tushuntiradi, nega kam uchraydigan qiymatlar va uzun dumli skew ustunlarda target ahamiyatli.

Oxirgi tajriba: statistika eskirsa.

```pg run
create table events (
  id int primary key,
  user_id int not null,
  kind text not null,
  referrer text,
  created_at timestamp not null
);
insert into events
select g,
       (g * 7919) % 4000 + 1,
       case when g % 100 < 70 then 'view'
            when g % 100 < 95 then 'click'
            when g % 100 < 99 then 'buy'
            else 'refund' end,
       case when g % 5 = 0 then null else 'ref' || (g % 20) end,
       timestamp '2025-01-01' + (g || ' minutes')::interval
from generate_series(1, 15000) g;
analyze events;

insert into events
select g, 1, 'refund', null, timestamp '2026-01-01' + (g || ' minutes')::interval
from generate_series(15001, 27000) g;

select relpages, reltuples from pg_class where relname = 'events';

explain select * from events;

explain select * from events where kind = 'refund';

analyze events;

explain select * from events where kind = 'refund';
```

```text
 relpages | reltuples
----------+-----------
 108      | 15000
(1 row)

Seq Scan on events  (cost=0.00..441.94 rows=25694 width=26)

Seq Scan on events  (cost=0.00..506.18 rows=257 width=26)
  Filter: (kind = 'refund'::text)

Seq Scan on events  (cost=0.00..522.50 rows=12150 width=27)
  Filter: (kind = 'refund'::text)
```

Ommaviy yuklashdan keyin `pg_class` hali eski: 15000 qator, 108 sahifa. Lekin `explain select * from events` `rows=25694` beradi: planner fayl hajmiga qarab masshtablagan (haqiqiy 27000 ga yaqin). `kind = 'refund'` uchun esa baho 257: planner `refund` chastotasini eski MCV bo'yicha (1%) olgan va yangi qator soniga ko'paytirgan, haqiqatda esa 12150 qator (150 eski va 12000 yangi). 47 martalik xato. `ANALYZE` dan keyin baho 12150 ga teng. Qator soni "masshtablash" tufayli to'g'ri, taqsimot esa eski bo'lib qoldi.

### Mashq: uzun dumli ustun uchun statistics target

Starter `clicks.page` ustunida uch bosqichli taqsimotni yaratadi. Default target'da MCV faqat birinchi 100 qiymatga yetadi. Vazifa: bu ustun uchun target'ni oshirib, `ANALYZE` ni qayta ishga tushiring.

```pg run
create table clicks (
  id int primary key,
  page text not null,
  at timestamp not null
);
insert into clicks
select g,
       'p' || (case when g <= 10000 then (g - 1) / 100 + 1
                    when g <= 16000 then 100 + (g - 10001) / 60 + 1
                    else 200 + (g - 16001) / 10 + 1 end),
       timestamp '2025-01-01' + (g || ' seconds')::interval
from generate_series(1, 17000) g;
analyze clicks;

create function estimate_rows(q text) returns numeric
language plpgsql as $$
declare
  j json;
begin
  execute 'explain (format json) ' || q into j;
  return (j->0->'Plan'->>'Plan Rows')::numeric;
end $$;

select estimate_rows('select * from clicks where page = ''p150''') as p150,
       estimate_rows('select * from clicks where page = ''p250''') as p250;
```

```pg test
select 'page ustuni uchun target 300 dan katta' as test,
       coalesce((select attstattarget from pg_attribute where attrelid = 'clicks'::regclass and attname = 'page'), 0) >= 300 as ok;
select 'MCV ro''yxati 300 ta qiymatni qamraydi' as test,
       coalesce((select array_length(most_common_vals::text::text[], 1) from pg_stats where tablename = 'clicks' and attname = 'page'), 0) = 300 as ok;
select 'p150 bahosi haqiqiyga yaqin (60)' as test,
       estimate_rows('select * from clicks where page = ''p150''') between 50 and 70 as ok;
select 'p250 bahosi haqiqiyga yaqin (10)' as test,
       estimate_rows('select * from clicks where page = ''p250''') between 7 and 14 as ok;
select 'default_statistics_target o''zgarmagan' as test,
       current_setting('default_statistics_target') = '100' as ok;
```

## Qachon qo'llamaslik kerak

- Hamma ustun uchun `default_statistics_target` ni 1000 qilmang. Har `ANALYZE` sekinlashadi, `pg_statistic` o'sadi va rejalash ham sekinlashadi (har so'rovda MCV va histogram bo'ylab qidiruv). Target'ni faqat baholari noto'g'ri bo'lgan skew'li ustunlar uchun, `ALTER TABLE ... SET STATISTICS` bilan oshiring.
- Target'ni oshirish har muammoni hal qilmaydi. U bitta ustunning taqsimotini aniqlashtiradi. Ustunlar orasidagi bog'liqlik (`city` va `zip`), ifodalar va ko'p ustunli shartlar uchun u yordam bermaydi: bunga extended statistics kerak (55-dars).
- `pg_stats` ga mutlaq ishonmang. U tanlama natijasi: noyob qiymatlar soni, chastotalar va histogram bir oz xato. Katta jadvalda ikki `ANALYZE` orasida farqlar normal.
- `pg_statistic` ga to'g'ridan-to'g'ri yozmang va uni qo'lda tahrirlamang. Statistikani qayta tiklash `ANALYZE`; `n_distinct` ni qo'lda belgilash kerak bo'lsa, `ALTER TABLE ... SET (n_distinct = ...)`.
- Statistikaning eskirishini avtomatik hal bo'ldi deb o'ylamang: ommaviy yuklash, partiyani almashtirish va katta migratsiyadan keyin autovacuum ANALYZE chegarasi kelguncha reja eski ma'lumotga tayanadi. 
- Faqat `pg_class.reltuples` ga qarab jadval hajmini baholamang: bu eskirgan bo'lishi mumkin bo'lgan qiymat (hujjat: u doim yangilanmaydi). Aniq son uchun `count(*)`, tez baho uchun `pg_class` va fizik hajm.

## Production'da

- `pg_stat_user_tables.last_analyze`, `last_autoanalyze` va `n_mod_since_analyze` ni kuzating: oxirgi ANALYZE dan beri nechta qator o'zgargan. `n_mod_since_analyze` chegaraga (50 + 0.1 * `reltuples`) yaqin yoki undan oshgan va `last_autoanalyze` eski jadvallar muammo manbai.
- Katta ommaviy yuklash, `COPY`, partiyani ulash (`ATTACH PARTITION`) yoki `UPDATE` bilan taqsimotni o'zgartirishdan keyin darhol `ANALYZE jadval` chaqiring, ayniqsa keyingi so'rovlar shu jadvalga tayansa.
- Baho xatosini topganda tartib: (1) `EXPLAIN (ANALYZE)` da qaysi tugunda `rows` farqi, (2) shu ustunning `pg_stats` qatori (`most_common_vals` da shu qiymat bormi, `n_distinct` real sonlarga yaqinmi), (3) oxirgi ANALYZE vaqti, (4) target yoki extended statistics.
- Yangi qiymat yoki yangi ustun qo'shilgan jadvalda ANALYZE'dan keyin `pg_stats` da ustun paydo bo'lganini tekshiring: `attstattarget = 0` bo'lsa statistika yig'ilmaydi.
- Partitsiyalangan jadvalda statistika har partitsiya uchun alohida va butun ierarxiya uchun (`inherited = true`) ham yig'iladi; autovacuum partitsiyalangan (ota) jadvalning o'ziga `ANALYZE` qilmaydi: uni qo'lda chaqirish kerak (hujjat: maintenance bo'limi).

## Xulosa

- Planner jadvalni o'qimaydi: `pg_class` (`reltuples`, `relpages`, joriy fizik hajmga masshtablanadi) va `pg_statistic` (`pg_stats` orqali) dagi statistikaga tayanadi.
- Ustun statistikasi: `null_frac`, `avg_width`, `n_distinct` (musbat yoki jadval hajmiga nisbat), MCV (`most_common_vals` va `most_common_freqs`), `histogram_bounds`, `correlation`.
- `ANALYZE` `300 * target` qatorlik tasodifiy tanlama oladi; default target 100; ustun uchun `ALTER TABLE ... SET STATISTICS` bilan oshiriladi: MCV va histogram aniqroq, narxi esa ko'proq joy va vaqt.
- Target past bo'lsa yoki uzun dum chastotalari bir xil bo'lmasa, MCV'da yo'q qiymatlarga o'rtacha chastota beriladi va baho xato bo'ladi.
- Statistika eskiradi: qator soni fizik hajmga qarab yangilanadi, taqsimot esa keyingi `ANALYZE` gacha eski qoladi; ommaviy o'zgarishdan keyin qo'lda `ANALYZE`.
- Keyingi dars: shu statistikadan selectivity qanday hisoblanadi va qaysi holatlarda baho xato bo'ladi.
