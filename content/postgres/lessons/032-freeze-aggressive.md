---
n: 32
slug: freeze-aggressive
title: "Freeze, aggressive vacuum va failsafe"
summary: "VACUUM tomonidan freeze: tuple'ga frozen bayrog'i qo'yilishi (xmin saqlanadi), uch yosh parametri (vacuum_freeze_min_age, vacuum_freeze_table_age, autovacuum_freeze_max_age) va ularning ketma-ketligi, oddiy va aggressive vacuum farqi, relfrozenxid qachon oldinga suriladi, opportunistic va eager freezing (vacuum_max_eager_freeze_failure_rate), anti-wraparound autovacuum bekor qilinmasligi, failsafe rejimi (vacuum_failsafe_age) nimalarni o'chirishi, ogohlantirish va to'xtash chegaralari. Laboratoriyada frozen bayrog'i, relfrozenxid, visibility map all-frozen va yosh chegaralarini hisoblash."
duration: 50
sources:
  - id: pg-vacuum
    note: "Maintenance bo'limi 'Preventing Transaction ID Wraparound Failures': freeze tushunchasi, aggressive vacuum, eager scanning, vacuum_freeze_table_age va autovacuum_freeze_max_age munosabati, relfrozenxid/datfrozenxid, ogohlantirish va xid berishni to'xtatish chegaralari, tiklash tartibi; VACUUM (FREEZE) buyrug'i"
  - id: pg-autovacuum-config
    note: "config.sgml 'Freezing' va autovacuum bo'limlari: vacuum_freeze_min_age (50 million), vacuum_freeze_table_age (150 million, 95% chegara), vacuum_failsafe_age (1.6 milliard, kamida autovacuum_freeze_max_age ning 105%), autovacuum_freeze_max_age (200 million), vacuum_max_eager_freeze_failure_rate (0.03)"
  - id: rogov
    note: "Kitobdagi freeze bo'limi PostgreSQL 14 bo'yicha fon sifatida; eager scanning va failsafe tafsilotlari 19 hujjati hamda vacuumlazy.c bilan tekshirilgan"
quiz:
  - q: "Jadvalning age(relfrozenxid) qiymati vacuum_freeze_table_age (default 150 million) ga yetdi, lekin hali autovacuum_freeze_max_age (200 million) ga yetmagan. Navbatdagi VACUUM nima qiladi?"
    options:
      - "Aggressive rejimda ishlaydi: hali all-frozen bo'lmagan hamma sahifani, shu jumladan all-visible sahifalarni ham ko'radi va relfrozenxid ni oldinga suradi"
      - "Hech narsa o'zgarmaydi: aggressive faqat autovacuum_freeze_max_age'da boshlanadi"
      - "Failsafe rejimiga o'tadi"
      - "Jadvalni qayta yozadi (VACUUM FULL kabi)"
    answer: 0
    explain: "vacuum_freeze_table_age VACUUM qachon aggressive bo'lishini belgilaydi. Shuning uchun u autovacuum_freeze_max_age dan kichik (samarali chegara uning 95% idan oshmaydi): shunda majburiy anti-wraparound autovacuum'dan oldin oddiy vacuum o'z ishini qilish imkoniga ega. Failsafe 1.6 milliard yoshda boshlanadi, jadvalni qayta yozish esa VACUUM FULL/REPACK ishi."
  - q: "VACUUM (FREEZE) dan keyin pageinspect'da tuple'ning t_xmin ustuni qanday ko'rinadi?"
    options:
      - "2 (FrozenTransactionId)"
      - "NULL"
      - "Avvalgi xid o'z holicha qoladi; frozen ekani infomask'dagi HEAP_XMIN_FROZEN bayrog'idan bilinadi"
      - "0"
    answer: 2
    explain: "9.4 dan beri freeze xmin'ni almashtirmaydi, faqat infomask bitlarini o'rnatadi; asl xmin tahlil uchun saqlanadi. xmin = 2 faqat 9.4 dan oldingi versiyadan pg_upgrade qilingan bazalarda uchraydi. Laboratoriyada min t_xmin freeze'dan oldin ham keyin ham 665."
  - q: "Oddiy (non-aggressive) VACUUM tugadi, lekin relfrozenxid o'zgarmadi. Bu qanday bo'lishi mumkin?"
    options:
      - "VACUUM xato qilgan"
      - "VACUUM visibility map bo'yicha all-visible sahifalarni o'tkazib yubordi, ularda eski xid qolgan bo'lishi mumkin; relfrozenxid faqat xid saqlashi mumkin bo'lgan har bir sahifa ko'rilgandagina suriladi"
      - "relfrozenxid faqat autovacuum bilan yangilanadi"
      - "relfrozenxid faqat pg_upgrade'dan keyin o'zgaradi"
    answer: 1
    explain: "Hujjat: relfrozenxid faqat unfrozen xid bo'lishi mumkin bo'lgan har bir sahifa skanerlangandagina oldinga suriladi. Oddiy VACUUM all-visible sahifalarni o'tkazadi, shuning uchun u relfrozenxid'ni ko'pincha surmaydi; buni aggressive vacuum (yoki FREEZE) qiladi."
  - q: "VACUUM failsafe rejimiga o'tganda nimalar o'chadi?"
    options:
      - "Faqat logga yozish"
      - "Faqat cost-based delay"
      - "Faqat truncate"
      - "Indekslarni tozalash (index vacuum va cleanup), jadvalni truncate qilish va cost-based delay o'chadi, buffer access strategy ham qo'llanmaydi: vacuum butun shared_buffers'dan foydalanadi"
    answer: 3
    explain: "Failsafe 'oxirgi chora': relfrozenxid yoki relminmxid vacuum_failsafe_age (default 1.6 milliard) dan o'tganda vacuum faqat zarur ishni (freeze) qoldiradi va tezlikni cheklovchi hamma narsani olib tashlaydi. Tekshiruv VACUUM boshida, har 4 GB heap skanida va indekslarni tozalashdan oldin bajariladi."
  - q: "Katta jadvalda (100 000 sahifa) oddiy VACUUM ba'zan all-visible sahifalarni ham o'qiydi va ularni freeze qiladi, garchi aggressive emas. Bu qanday mexanizm va u har jadvalda ishlaydimi?"
    options:
      - "Eager scanning: vacuum_max_eager_freeze_failure_rate (default 0.03) chegarasigacha all-visible sahifalarni oldindan freeze qiladi; kichik jadvallarda, aggressive vacuum'da va freeze qilinadigan eski xid yo'q jadvallarda ishlamaydi"
      - "Eager scanning hamma jadvalda doim ishlaydi va o'chirib bo'lmaydi"
      - "Bu autovacuum_naptime ning xususiyati"
      - "Bu faqat VACUUM FULL'da bo'ladi"
    answer: 0
    explain: "Eager scanning aggressive vacuum'ning yukini oldindan tarqatadi. Kodga ko'ra u 8192 sahifadan kichik jadvallarda, aggressive vacuum'da va FreezeLimit'dan eski xid bo'lmaganda o'chiq; vacuum_max_eager_freeze_failure_rate = 0 uni butunlay o'chiradi."
  - q: "Log'da 'database must be vacuumed within 99985967 transactions' ogohlantirishi chiqdi. Qaysi qadam to'g'ri?"
    options:
      - "VACUUM FULL ni butun bazada ishga tushirish: u hamma narsani tozalaydi"
      - "Postmaster'ni to'xtatib single-user rejimida ishlash"
      - "Avval eski prepared tranzaksiya, uzoq tranzaksiya va keraksiz replication slot'larni bartaraf etish, so'ng bazada oddiy VACUUM ishga tushirish (VACUUM FULL ham, VACUUM FREEZE ham emas)"
      - "autovacuum_freeze_max_age ni kamaytirish va kutish"
    answer: 2
    explain: "Hujjat tartibi: gorizontni qotirayotgan sabablarni olib tashlash va oddiy VACUUM. VACUUM FULL xid talab qiladi va muvaffaqiyatsiz bo'lishi mumkin, VACUUM FREEZE keragidan ko'p ish qiladi, single-user rejimi 19 hujjatida ko'p holda keraksiz va xavfliroq deb ataladi. Ogohlantirish 19 da 100 million qolganda chiqadi (avval 40 million)."
task:
  title: "Jadvalni to'liq freeze qilish"
  prompt: |
    `ledger` jadvaliga 3000 qator qo'shilgan va oddiy `VACUUM` bajarilgan: sahifalar all-visible, lekin tuple'lar hali frozen emas va `relfrozenxid` orqada. Starter shu holatni yaratadi va `ledger_age` jadvaliga hozirgi `age(relfrozenxid)` ni yozadi.

    Vazifa: bitta buyruq bilan jadvalni to'liq freeze qiling: hamma sahifa all-frozen bo'lsin (`pg_visibility_map`, `relallfrozen`), hamma tirik tuple'da `HEAP_XMIN_FROZEN` bayrog'i bo'lsin va `age(relfrozenxid)` kamaysin. `VACUUM FULL` ishlatmang: fayl (`relfilenode`) o'zgarmasligi kerak.
  lang: sql
  starter: |
    create extension pageinspect;
    create extension pg_visibility;

    create table ledger (id int primary key, amount int);
    insert into ledger select g, g from generate_series(1, 3000) g;
    vacuum ledger;
    create table ledger_age as
      select age(relfrozenxid) as xid_age, relfilenode as file
      from pg_class where relname = 'ledger';

    -- Bu yerga buyruqni yozing

    select relpages, relallvisible, relallfrozen, age(relfrozenxid) as xid_age
    from pg_class where relname = 'ledger';
  solution: |
    create extension pageinspect;
    create extension pg_visibility;

    create table ledger (id int primary key, amount int);
    insert into ledger select g, g from generate_series(1, 3000) g;
    vacuum ledger;
    create table ledger_age as
      select age(relfrozenxid) as xid_age, relfilenode as file
      from pg_class where relname = 'ledger';

    vacuum (freeze) ledger;

    select relpages, relallvisible, relallfrozen, age(relfrozenxid) as xid_age
    from pg_class where relname = 'ledger';
  solutionNotes: |
    - `VACUUM (FREEZE)` hujjat bo'yicha `vacuum_freeze_min_age = 0` va `vacuum_freeze_table_age = 0` bilan vacuum qilishga teng: u aggressive rejimda hamma tuple'ni freeze qiladi, `relfrozenxid` ni jadvaldagi eng eski qolgan xid ga suradi va sahifalarni all-frozen deb belgilaydi.
    - Oddiy `VACUUM` allaqachon bajarilgan, lekin yosh tuple'lar `vacuum_freeze_min_age` (50 million) dan yosh, shuning uchun frozen bo'lmagan; `relallfrozen` 0 edi.
    - `VACUUM FULL` ham freeze qilardi (qayta yozishda aggressive freezing doim bajariladi), lekin yangi fayl yaratadi va `ACCESS EXCLUSIVE` qulf oladi; mashq oddiy `VACUUM (FREEZE)` ni talab qiladi.
    - `VACUUM (FREEZE)` ni haqiqiy serverda har katta jadvalda ishlatmang: u keragidan ko'p ish qiladi (wraparound'dan chiqishda ham hujjat uni tavsiya etmaydi). Bu yerda u mashq uchun mos, chunki jadval kichik va statik.
  checklist:
    - "Hamma sahifa all-frozen (pg_visibility_map va relallfrozen)"
    - "Hamma tirik tuple'da HEAP_XMIN_FROZEN bayrog'i"
    - "age(relfrozenxid) boshlang'ich qiymatdan kichik"
    - "relfilenode o'zgarmagan: VACUUM FULL ishlatilmagan"
---

## Muammo

Har bir necha haftada `events` jadvalida (2 TB, faqat INSERT) uzun ish boshlanadi: `pg_stat_activity` da `autovacuum: VACUUM public.events (to prevent wraparound)`. U olti soat ishlaydi, diskni to'ldirib o'qiydi, migratsiya `ALTER TABLE events ...` uning orqasida navbatda turadi, autovacuum esa bekor qilinmaydi. Jadvalda bitta ham dead tuple yo'q, ya'ni joyni tozalash kerak emas. Yana bir hodisa: logda `WARNING: database "app" must be vacuumed within 99985967 transactions`.

Bu hodisalar freeze mexanizmidan keladi. Lesson 27 xid wraparound muammosining o'zini tushuntirdi: 32 bitli xid doirasi va 2 milliardlik "o'tmish" oynasi. Bu darsda VACUUM tomoni: nima va qachon freeze qilinadi, nega ba'zi vacuum'lar butun jadvalni o'qiydi, va vaziyat yomonlashganda VACUUM o'zini qanday o'zgartiradi.

## Asosiy g'oya

### Freeze nima qiladi

Freeze tuple'ning `xmin` ini "hamma uchun o'tmishda" deb belgilaydi. Bunday tuple xid taqqoslashda qatnashmaydi, shuning uchun xid doirasi aylanganda ham yo'qolmaydi. 9.4 versiyadan beri freeze `xmin` ni almashtirmaydi: `t_infomask` dagi ikkita bit (`HEAP_XMIN_COMMITTED` va `HEAP_XMIN_INVALID` birgalikda, `HEAP_XMIN_FROZEN`) o'rnatiladi, asl xid esa qoladi. Xid tuple header'ning qaysi maydonida turishi 9-darsda ko'rsatilgan.

VACUUM har sahifada pruning'dan keyin tuple'larni ko'rib chiqadi va freeze qiladi: xmin yoshi `FreezeLimit` dan katta bo'lsa (`FreezeLimit = oldingi xid - vacuum_freeze_min_age`, default 50 million), freeze majburiy. Qo'shimcha: sahifa freeze qilinsa to'liq all-frozen bo'ladigan bo'lsa va VACUUM baribir sahifaning to'liq nusxasini (full page image) WAL'ga yozadigan bo'lsa, u tuple'larni **opportunistic** tarzda ham freeze qiladi: marginal narx kichik. Natijada sahifada visibility map'ning all-frozen biti qo'yiladi (12-dars).

### Uch yosh parametri

Jadvalning "yoshi" `age(relfrozenxid)`: `relfrozenxid` jadvalda hali unfrozen bo'lishi mumkin bo'lgan eng eski xid, yosh esa joriy xid bilan farq. Uch parametr uch bosqichni belgilaydi:

| Yosh | Parametr (default) | Nima bo'ladi |
|---|---|---|
| tuple yoshi >= `vacuum_freeze_min_age` (50 million) | tuple darajasida | VACUUM shu tuple'larni freeze qiladi (majburiy) |
| jadval yoshi >= `vacuum_freeze_table_age` (150 million) | VACUUM darajasida | VACUUM **aggressive** bo'ladi |
| jadval yoshi >= `autovacuum_freeze_max_age` (200 million) | autovacuum | jadval uchun majburiy autovacuum (anti-wraparound), autovacuum o'chiq bo'lsa ham |
| jadval yoshi >= `vacuum_failsafe_age` (1.6 milliard) | VACUUM | failsafe rejimi |

Chegaralar bir-biriga bog'langan. Samarali `vacuum_freeze_table_age` `autovacuum_freeze_max_age` ning 95% idan oshmaydi: shunda majburiy autovacuum boshlanishidan oldin oddiy vacuum aggressive bo'lib ulgurishi mumkin. `vacuum_freeze_min_age` esa `autovacuum_freeze_max_age` ning yarmidan oshmaydi. Samarali failsafe yoshi `autovacuum_freeze_max_age` ning kamida 105%. Majburiy autovacuum'dan keyin ham jadvalga hech kim tegmasa, har `autovacuum_freeze_max_age - vacuum_freeze_min_age` tranzaksiyada autovacuum qaytadi.

### Oddiy va aggressive vacuum

Oddiy VACUUM visibility map bo'yicha all-visible sahifalarni o'tkazib yuboradi (30-dars). Ularda dead tuple yo'q, lekin eski xid bo'lishi mumkin. Shuning uchun oddiy vacuum `relfrozenxid` ni ko'pincha oldinga sura olmaydi: hujjatga ko'ra `relfrozenxid` faqat unfrozen xid saqlashi mumkin bo'lgan **har bir** sahifa ko'rilgandagina suriladi. Bunga **aggressive** vacuum erishadi: u hali all-frozen deb belgilanmagan hamma sahifani ko'radi, all-visible sahifalarni ham. All-frozen sahifalarni o'tkazadi. Shu sababli sahifani bir marta freeze qilib all-frozen deb belgilash keyingi aggressive vacuum'ning ishini kamaytiradi. VACUUM qaysi rejimda ekani `pg_stat_progress_vacuum.mode` da ko'rinadi (`normal`, `aggressive`, `failsafe`), autovacuum logida esa `automatic aggressive vacuum to prevent wraparound of table ...` kabi qator.

Hamma tuple allaqachon frozen bo'lgan faqat INSERT jadvalida aggressive vacuum arzon bo'lishi kerak. Muammo shundaki, faqat yangi sahifalar frozen bo'lib borishi uchun kimdir ularni vaqtida vacuum qilishi lozim. Insert-only jadval o'sgan sari `autovacuum_vacuum_insert_threshold` (31-dars) va eager scanning shu yukni bo'lishadi.

### Eager scanning

Oddiy vacuum ham all-visible, lekin hali all-frozen bo'lmagan sahifalarning bir qismini ko'rib, freeze qilishi mumkin (eager scanning, `vacuum_max_eager_freeze_failure_rate`). Maqsad: orqada qolgan "all-visible, lekin frozen emas" sahifalar yukini keyingi aggressive vacuum'ga yig'ib qo'ymaslik. Qoidalar kodda:

- muvaffaqiyatli eager freeze soni boshlanishdagi (all-visible - all-frozen) sahifalarning 20% idan oshmaydi: shuning uchun ish ko'p vacuum'lar orasida bo'linadi;
- jadval 4096 sahifalik hududlarga bo'linadi; har hududda `vacuum_max_eager_freeze_failure_rate` (default 0.03) ulushidagi urinish freeze qilinmasa, hudud oxirigacha eager scanning to'xtaydi (sahifa yana o'zgarib, freeze behuda ketgan bo'lishi mumkin);
- eager scanning kichik jadvallarda (8192 sahifadan kam), aggressive vacuum'da va jadvalda `FreezeLimit` dan eski xid yo'q bo'lganda ishlamaydi;
- `0` qiymati uni butunlay o'chiradi; parametr jadval darajasida ham beriladi.

## Chuqurroq: failsafe va chegara holatlar

### Failsafe

Hamma ish yaxshi bo'lmasa (autovacuum haddan tashqari kech boshlangan, vacuum sekin ishlayapti, gorizont qotib qolgan) jadval yoshi o'sib `vacuum_failsafe_age` (default 1.6 milliard) dan o'tadi. Shunda VACUUM "oxirgi chora" rejimiga o'tadi: 

- indekslarni tozalash va index cleanup o'chadi (30-dars, bypass);
- jadvalni truncate qilish o'chadi;
- cost-based delay (35-dars) endi qo'llanmaydi;
- buffer access strategy ham tashlanadi: VACUUM butun `shared_buffers` dan foydalanishi mumkin;
- log'ga `WARNING: bypassing nonessential maintenance of table ...` chiqadi, `pg_stat_progress_vacuum.mode` esa `failsafe` bo'ladi.

Faqat zarur ish qoladi: sahifalarni ko'rib freeze qilish va `relfrozenxid` ni oldinga suring. Failsafe tekshiruvi VACUUM boshida (u failsafe'da boshlanishi mumkin), heap skani davomida har 4 GB'da va indekslarni tozalash oldidan bajariladi, shuning uchun uzoq ishlayotgan vacuum ham o'rtasida unga o'tishi mumkin. Multixact uchun xuddi shunday `vacuum_multixact_failsafe_age` (26-dars).

`INDEX_CLEANUP OFF` hujjatda "qo'lda failsafe" kabi tavsiflanadi, lekin hujjat tabiiy failsafe'ga tayanishni afzal ko'radi. Failsafe'dan keyin indekslar bloat bo'lib qoladi: normal vaziyat tiklangach vacuum'ni oddiy rejimda qayta ishlatib, indekslarni tozalash kerak.

### Anti-wraparound autovacuum bekor qilinmaydi

Oddiy autovacuum unga to'qnashadigan qulf (ALTER TABLE) so'ralganda bekor qilinadi (31-dars). `autovacuum_freeze_max_age` tufayli ishga tushgan vacuum esa bekor qilinmaydi: `pg_stat_activity.query` oxirida `(to prevent wraparound)` bo'ladi va `pg_stat_progress_vacuum.started_by = autovacuum_wraparound`. Natijada uning orqasida `ALTER TABLE` va undan keyingi hamma so'rovlar navbatda qoladi (lock queue, 70-dars). Autovacuum'ni `pg_terminate_backend` bilan o'ldirsangiz, u darhol qaytib boshlaydi. To'g'ri yo'l: vaqtida (200 milliondan oldin) aggressive vacuum'ning ishlashini ta'minlash va migratsiyani uning tugashidan keyin rejalashtirish.

### Ogohlantirish va to'xtash

Bazaning eng eski xid'i wraparound nuqtasidan 100 million qolganda log'ga ogohlantirish chiqa boshlaydi (19 da: avval 40 million edi). Uch million qolganda tizim yangi xid berishni rad etadi: ishlayotgan tranzaksiyalar davom etadi, lekin faqat read-only tranzaksiyalar boshlanadi, ma'lumot o'zgartiruvchi buyruqlar va truncate xato beradi. `VACUUM` ishlayveradi. Hujjat tiklash tartibini beradi: eski prepared tranzaksiyalarni (`pg_prepared_xacts`), uzoq ochiq tranzaksiyalarni (`pg_stat_activity`) va keraksiz replication slot'larni (`pg_replication_slots`) bartaraf etish, so'ng bazada VACUUM. `VACUUM FULL` ishlatmang (xid kerak, muvaffaqiyatsiz bo'lishi mumkin), `VACUUM FREEZE` ni ham (keragidan ko'p ish). Postmaster'ni to'xtatib single-user rejimiga o'tish odatda keraksiz va xavfliroq: u wraparound himoyalarini o'chiradi.

### Freeze narxi va parametr tanlash

Freeze o'zi WAL yozadi va sahifani o'zgartiradi. Shuning uchun tez o'zgaradigan jadvalda `vacuum_freeze_min_age` ni juda kichik qilish behuda: freeze qilingan tuple yana UPDATE qilinsa, yangi versiya yangi xid oladi va ish bekor ketadi. Hujjat tavsiyasi: qiymat qatorlar endi o'zgarmaydigan darajada katta bo'lsin. Teskari holat: faqat INSERT qiladigan katta jadvallar. Ularda dead tuple yo'qligi uchun vacuum faqat freeze uchun kerak va hujjat majburiy autovacuum oralig'ini cho'zish uchun `autovacuum_freeze_max_age` ni oshirish yoki `vacuum_freeze_min_age` ni kamaytirishni tavsiya etadi. Oshirishning yagona kamchiligi: `pg_xact` (har xid uchun 2 bit, default 200 million uchun taxminan 50 MB) va `pg_commit_ts` (track_commit_timestamp yoqilgan bo'lsa, 200 million uchun 2 GB) kattalashadi: hujjatga ko'ra 2 milliardda ular 0.5 GB va 20 GB gacha o'sadi.

`autovacuum_freeze_max_age` va `autovacuum_multixact_freeze_max_age` faqat server ishga tushganda o'qiladi (`postmaster`), jadval darajasida esa faqat kamaytirish mumkin. `autovacuum_freeze_min_age` va `autovacuum_freeze_table_age` esa jadval darajasida ham o'zgartiriladi.

## Misol: yosh chegaralari va freeze'ni ko'rish

Birinchi blok parametrlardan hisoblangan chegaralarni bitta jadvalga yig'adi. Real serverda bu raqamlar va sizning `age(relfrozenxid)` ingiz bir xil shkalada solishtiriladi. Ogohlantirish va to'xtash chegaralari kodda `xidWrapLimit - 100 million` va `xidWrapLimit - 3 million`, `xidWrapLimit` esa eng eski `datfrozenxid` ga 2^31 - 1 qo'shilganiga teng, shuning uchun yoshda ular 2 147 483 647 - 100 000 000 va 2 147 483 647 - 3 000 000.

```pg run
select stage, age
from (values
  ('vacuum_freeze_min_age: shundan eski tuple freeze qilinadi',
   current_setting('vacuum_freeze_min_age')::bigint),
  ('vacuum_freeze_table_age: VACUUM aggressive bo''ladi (samarali)',
   least(current_setting('vacuum_freeze_table_age')::bigint,
         (0.95 * current_setting('autovacuum_freeze_max_age')::bigint)::bigint)),
  ('autovacuum_freeze_max_age: majburiy autovacuum',
   current_setting('autovacuum_freeze_max_age')::bigint),
  ('vacuum_failsafe_age: failsafe rejimi (samarali)',
   greatest(current_setting('vacuum_failsafe_age')::bigint,
            (1.05 * current_setting('autovacuum_freeze_max_age')::bigint)::bigint)),
  ('ogohlantirish boshlanadi', 2147483647 - 100000000),
  ('yangi xid berish to''xtaydi', 2147483647 - 3000000),
  ('wraparound', 2147483647)
) t(stage, age)
order by age;
```

```text
 stage                                                         | age
---------------------------------------------------------------+------------
 vacuum_freeze_min_age: shundan eski tuple freeze qilinadi     | 50000000
 vacuum_freeze_table_age: VACUUM aggressive bo'ladi (samarali) | 150000000
 autovacuum_freeze_max_age: majburiy autovacuum                | 200000000
 vacuum_failsafe_age: failsafe rejimi (samarali)               | 1600000000
 ogohlantirish boshlanadi                                      | 2047483647
 yangi xid berish to'xtaydi                                    | 2144483647
 wraparound                                                    | 2147483647
(7 rows)
```

Hammasi tartibli: 50 million, 150 million, 200 million, 1.6 milliard, undan keyin ogohlantirish va to'xtash. `vacuum_failsafe_age` default'i (1.6 milliard) `autovacuum_freeze_max_age` ning 105% idan katta, shuning uchun samarali qiymat default qoladi. Endi freeze'ning o'zi. `ledger` jadvaliga 3000 qator qo'shamiz, oddiy VACUUM qilamiz, keyin `VACUUM (FREEZE)`. `ledger_tuples` view'si hamma tirik tuple'ni sanaydi, nechtasida `HEAP_XMIN_FROZEN` borligini va eng kichik `t_xmin` ni ko'rsatadi.

```pg run
create extension pageinspect;
create extension pg_visibility;
create table ledger (id int primary key, amount int);
insert into ledger select g, g from generate_series(1, 3000) g;

create view ledger_tuples as
select count(*) as live_tuples,
       count(*) filter (where (heap_tuple_infomask_flags(i.t_infomask, i.t_infomask2)).combined_flags
                              @> array['HEAP_XMIN_FROZEN']) as frozen,
       min(i.t_xmin::text::int) as min_xmin
from generate_series(0, (pg_relation_size('ledger') / 8192)::int - 1) p,
     lateral heap_page_items(get_raw_page('ledger', p)) i
where i.lp_flags = 1 and i.t_xmax = 0;

vacuum ledger;
select * from ledger_tuples;
select relpages, relallvisible, relallfrozen, relfrozenxid::text as relfrozenxid, age(relfrozenxid) as xid_age
from pg_class where relname = 'ledger';

vacuum (freeze) ledger;
select * from ledger_tuples;
select relpages, relallvisible, relallfrozen, relfrozenxid::text as relfrozenxid, age(relfrozenxid) as xid_age
from pg_class where relname = 'ledger';
select count(*) filter (where all_frozen) as all_frozen_pages, count(*) as pages from pg_visibility_map('ledger');
```

```text
 live_tuples | frozen | min_xmin
-------------+--------+----------
 3000        | 0      | 665
(1 row)

 relpages | relallvisible | relallfrozen | relfrozenxid | xid_age
----------+---------------+--------------+--------------+---------
 14       | 14            | 0            | 665          | 2
(1 row)

 live_tuples | frozen | min_xmin
-------------+--------+----------
 3000        | 3000   | 665
(1 row)

 relpages | relallvisible | relallfrozen | relfrozenxid | xid_age
----------+---------------+--------------+--------------+---------
 14       | 14            | 14           | 667          | 0
(1 row)

 all_frozen_pages | pages
------------------+-------
 14               | 14
(1 row)
```

Oddiy VACUUM'dan keyin hamma sahifa all-visible (`relallvisible` = `relpages`), lekin `relallfrozen` = 0 va `frozen` = 0: tuple'lar `vacuum_freeze_min_age` (50 million) dan juda yosh, shuning uchun majburiy freeze yo'q, opportunistic shart ham bajarilmadi. `relfrozenxid` 665 va yoshi 2. `VACUUM (FREEZE)` dan keyin `frozen` = 3000: hamma tuple'da bayroq, `relallfrozen` = `relpages` = 14, `pg_visibility_map` ham 14 sahifani all-frozen deb ko'rsatadi, `relfrozenxid` 667 ga o'tdi va yosh 0. `min_xmin` esa 665 bo'lib qoldi: xmin o'zgarmagan, faqat bayroq qo'yilgan.

`VACUUM (FREEZE)` hujjatda `vacuum_freeze_min_age = 0` va `vacuum_freeze_table_age = 0` bilan vacuum'ga teng deyiladi. Birinchi parametrni o'zgartirib ko'ramiz.

```pg run
create extension pageinspect;
create table t_default (id int primary key, v int);
create table t_zero (id int primary key, v int);
insert into t_default select g, g from generate_series(1, 3000) g;
insert into t_zero select g, g from generate_series(1, 3000) g;

vacuum t_default;

set vacuum_freeze_min_age = 0;
vacuum t_zero;
reset vacuum_freeze_min_age;

select relname, relpages, relallvisible, relallfrozen
from pg_class where relname in ('t_default', 't_zero') order by relname;
```

```text
 relname   | relpages | relallvisible | relallfrozen
-----------+----------+---------------+--------------
 t_default | 14       | 14            | 0
 t_zero    | 14       | 14            | 14
(2 rows)
```

`t_default` da `relallfrozen` = 0, `t_zero` da esa hamma sahifa frozen: `vacuum_freeze_min_age = 0` tuple yoshi shartini yo'qotdi (tuple yoshi 0 dan katta), shuning uchun VACUUM hamma commit bo'lgan tuple'ni freeze qildi. Bu faqat o'rganish uchun: real jadvalda shunday sozlash UPDATE bo'ladigan jadvallarni keraksiz freeze qiladi.

### Mashq: ledger jadvalini freeze qilish

```pg run
create extension pageinspect;
create extension pg_visibility;

create table ledger (id int primary key, amount int);
insert into ledger select g, g from generate_series(1, 3000) g;
vacuum ledger;
create table ledger_age as
  select age(relfrozenxid) as xid_age, relfilenode as file
  from pg_class where relname = 'ledger';

-- Bu yerga buyruqni yozing

select relpages, relallvisible, relallfrozen, age(relfrozenxid) as xid_age
from pg_class where relname = 'ledger';
```

```pg test
select 'hamma sahifa all-frozen (pg_visibility_map)' as test,
       (select count(*) from pg_visibility_map('ledger') where not all_frozen) = 0 as ok;
select 'relallfrozen = relpages' as test,
       (select relallfrozen = relpages and relpages > 0 from pg_class where relname = 'ledger') as ok;
select 'hamma tirik tuple''da HEAP_XMIN_FROZEN' as test,
       (select count(*) = 3000 and bool_and((heap_tuple_infomask_flags(i.t_infomask, i.t_infomask2)).combined_flags @> array['HEAP_XMIN_FROZEN'])
        from generate_series(0, (pg_relation_size('ledger') / 8192)::int - 1) p,
             lateral heap_page_items(get_raw_page('ledger', p)) i
        where i.lp_flags = 1 and i.t_xmax = 0) as ok;
select 'age(relfrozenxid) kamaygan' as test,
       (select age(relfrozenxid) from pg_class where relname = 'ledger') < (select xid_age from ledger_age) as ok;
select 'VACUUM FULL ishlatilmagan: relfilenode bir xil' as test,
       (select relfilenode from pg_class where relname = 'ledger') = (select file from ledger_age) as ok;
```

## Qachon qo'llamaslik kerak

- `VACUUM (FREEZE)` ni muntazam, hamma jadvalga ishlatmang. U butun jadvalni o'qiydi va yozadi, tez o'zgaradigan jadvalda freeze qilingan tuple yana yangilanib, ish bekor ketadi. U statik jadval yuklanganidan keyin (masalan, katta import) foydali.
- `vacuum_freeze_min_age` ni kamaytirib "wraparound'dan qutulaman" deb o'ylamang. Muammo odatda freeze'da emas, vacuum'ning umuman ishga tushmasligida (gorizont qotgan, worker'lar band). Avval sabab (28-dars), keyin parametr.
- Anti-wraparound autovacuum'ni "ortiqcha yuk" deb o'ldirmang: u qaytib boshlaydi va ish takrorlanadi. Failsafe esa uni tezlashtirgan bo'lishi mumkin, tugashiga imkon bering.
- `autovacuum_freeze_max_age` ni juda oshirish `pg_xact` va `pg_commit_ts` hajmini oshiradi, wraparound chegarasiga esa yaqinlashtiradi. Faqat katta statik jadvallarda ongli ravishda va monitoring bilan oshiring.
- Single-user rejimi, `VACUUM FULL` va `VACUUM FREEZE` wraparound'dan chiqishning to'g'ri yo'llari emas. Hujjatdagi tartibga ergashing.

## Production'da

- Jadval yoshi: hujjatdagi so'rov (`age(c.relfrozenxid)` va TOAST jadvalining yoshi bilan `greatest`). Yoshi `vacuum_freeze_table_age` ga yaqin jadvallar yaqinda aggressive vacuum oladi.
- Baza yoshi: `select datname, age(datfrozenxid) from pg_database;`. Alert chegarasi `autovacuum_freeze_max_age` ning 50-70% ida bo'lsin, ogohlantirishdan ancha oldin.
- `pg_stat_autovacuum_scores` (19): `for_wraparound` va `xid_score`, `mxid_score` ustunlari qaysi jadval wraparound uchun navbatda ekanini ko'rsatadi.
- `pg_stat_progress_vacuum.mode` va `started_by`: `aggressive` ko'p vaqt va `autovacuum_wraparound` ishlayotgan bo'lsa, bu jadval uchun vaqtida freeze bajarilmayapti. Log'da `automatic aggressive vacuum to prevent wraparound` qatorini va `frozen: N pages` hisobotini kuzating.
- Faqat INSERT qiladigan katta jadvalda `autovacuum_vacuum_insert_scale_factor` ni kamaytirish va `vacuum_max_eager_freeze_failure_rate` ni tekshirish aggressive vacuum'ni arzonlashtiradi.
- Gorizontni qotiruvchilar: `pg_prepared_xacts`, uzoq tranzaksiyalar, replication slot'lar (28-dars, 83-dars): yosh o'sib borsa va vacuum ishlayotgan bo'lsa, ularni birinchi tekshiring.

## Xulosa

- Freeze tuple'ga HEAP_XMIN_FROZEN bayrog'ini qo'yadi (xmin saqlanadi) va sahifani all-frozen deb belgilaydi; shunda xid wraparound'dan himoyalangan bo'ladi.
- Uch chegara: tuple freeze (`vacuum_freeze_min_age` 50 million), aggressive vacuum (`vacuum_freeze_table_age` 150 million), majburiy autovacuum (`autovacuum_freeze_max_age` 200 million); undan keyin failsafe (1.6 milliard).
- Oddiy vacuum all-visible sahifalarni o'tkazadi va `relfrozenxid` ni ko'pincha surmaydi; aggressive vacuum hali all-frozen bo'lmagan hamma sahifani ko'rib suradi. Eager scanning va opportunistic freezing bu yukni oldindan tarqatadi.
- Failsafe indeks tozalash, truncate, cost delay va buffer strategiyasini o'chiradi, faqat freeze'ni qoldiradi.
- Anti-wraparound autovacuum qulf to'qnashuvida bekor qilinmaydi; migratsiyani unga qarab rejalashtiring.
- Keyingi dars: bloat'ni o'lchash va unga qarshi kurash.
