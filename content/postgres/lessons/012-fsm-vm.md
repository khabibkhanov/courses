---
n: 12
slug: fsm-vm
title: "Free space map va visibility map"
summary: "Har jadvalning asosiy faylidan tashqari ikkita kichik yordamchi fork bor: free space map (_fsm, har sahifa uchun 1 bayt: qayerga yozish mumkin) va visibility map (_vm, har sahifa uchun 2 bit: all-visible va all-frozen). Darsda FSM daraxti va 32 baytlik aniqlik, VACUUM'dan keyin bo'shagan joyning qayta ishlatilishi, VM bitlarini kim qo'yishi va kim o'chirishi (PostgreSQL 19 da oddiy skanlar ham qo'yadi), index-only scan'da Heap Fetches va pg_freespace, pg_visibility bilan kuzatish ko'rsatiladi."
duration: 60
sources:
  - id: pg-fsm
    note: "Storage bo'limi 'Free Space Map': har heap va indeks (hash'dan tashqari) uchun alohida fork, har sahifa uchun bitta bayt, pg_freespacemap moduli (pg_freespace); storage/freespace/README bo'yicha daraxt tuzilishi va aniqlik"
  - id: pg-vm
    note: "Storage bo'limi 'Visibility Map': sahifa uchun ikki bit (all-visible, all-frozen), konservativ xarakter, bitlarni VACUUM qo'yishi va o'zgartiruvchi operatsiyalar o'chirishi; maintenance bo'limidagi VM tavsifi va PostgreSQL 19 release notes (skan paytida all-visible belgilash)"
  - id: pg-visibility
    note: "pg_visibility moduli: pg_visibility_map, pg_visibility, pg_visibility_map_summary, pg_check_visible, pg_check_frozen; PD_ALL_VISIBLE va VM biti haqida"
quiz:
  - q: "Jadvalda 800 qator DELETE qilindi, VACUUM hali ishlamagan. pg_freespace(jadval) shu qatorlar turgan sahifalar uchun nimani ko'rsatadi?"
    options:
      - "Sahifalar to'liq bo'sh deb ko'rsatiladi, chunki DELETE joyni darhol bo'shatadi"
      - "Avvalgi qiymatlar o'zgarmaydi: o'chirilgan qatorlar hali o'lik tuple, joy VACUUM ularni tozalaguncha bo'sh hisoblanmaydi"
      - "FSM tozalanadi va jadval bo'sh ko'rinadi"
      - "pg_freespace xato beradi, chunki jadvalda o'lik tuple bor"
    answer: 1
    explain: "DELETE faqat xmax qo'yadi, tuple sahifada qoladi (9-dars). Joyni VACUUM (yoki pruning) qaytaradi va FSM'ni ham o'sha yangilaydi. Laboratoriyada DELETE'dan keyin 0-6 sahifalar hanuz 32 bayt ko'rsatdi, VACUUM'dan keyin esa to'liq tozalangan sahifalar 8160 (bo'sh sahifa sig'imi 32 baytga yaxlitlangan), qisman tozalangani 1376 bo'ldi."
  - q: "SELECT id FROM t WHERE id < 5000 Index Only Scan bilan bajarildi, lekin Heap Fetches qaytgan qatorlar soniga yaqin chiqdi. Sabab nima?"
    options:
      - "Indeksda id ustuni yo'q"
      - "Jadvalda FSM yo'q"
      - "Ko'p sahifalarda visibility map'da all-visible biti o'rnatilmagan, shuning uchun tuple ko'rinishini tekshirish uchun heap'ga borishga to'g'ri keladi"
      - "Heap Fetches doim qatorlar soniga teng bo'ladi"
    answer: 2
    explain: "Indeks yozuvida tuple ko'rinishi haqida ma'lumot yo'q. Planner heap sahifasi VM'da all-visible bo'lsa, heap'ga bormaydi; bit yo'q bo'lsa, har qator uchun sahifani tekshiradi. Odatda bit VACUUM bilan o'rnatiladi, shuning uchun yangi yuklangan yoki ko'p o'zgargan jadvalda Heap Fetches katta bo'ladi. Laboratoriyada VACUUM'dan keyin 0, bitta UPDATE'dan keyin 1 edi."
  - q: "all-visible bit o'rnatilgan sahifada bitta qatorga UPDATE qilindi. VM'da nima bo'ladi?"
    options:
      - "Hech narsa: VM faqat VACUUM bilan o'zgaradi"
      - "Butun jadvalning hamma sahifalarining biti o'chadi"
      - "Bit o'chiriladi, lekin VM faylining o'zi qayta yoziladi va qayta qurilishi uchun REINDEX kerak bo'ladi"
      - "Faqat shu sahifaning all-visible (va all-frozen) biti o'chadi, sahifa headeridagi PD_ALL_VISIBLE bayrog'i ham tushadi"
    answer: 3
    explain: "Bitlar sahifa bo'yicha yuritiladi va ma'lumotni o'zgartiruvchi har operatsiya (INSERT, UPDATE, DELETE, qatorni qulflash) shu sahifaning bitini o'chiradi. Laboratoriyada bitta UPDATE'dan keyin 18 sahifadan 17 tasi all-visible qoldi, 0-sahifaning page header bayroqlari 4 dan 0 ga tushdi. VM tiklash uchun REINDEX kerak emas: keyingi VACUUM sahifani qayta ko'radi."
  - q: "FSM bo'yicha backend INSERT uchun sahifa tanladi, lekin u sahifaga qator sig'madi (FSM noaniq edi). Nima bo'ladi?"
    options:
      - "Backend sahifaning haqiqiy bo'sh joyini FSM'ga yozadi va FSM'dan boshqa sahifa so'raydi; topilmasa jadval kengaytiriladi"
      - "INSERT xato bilan tugaydi"
      - "Qator baribir sig'maydigan sahifaga majburan yoziladi"
      - "Backend VACUUM'ni ishga tushiradi va kutadi"
    answer: 0
    explain: "FSM yo'l ko'rsatuvchi, kafolat emas: qiymatlar noaniq va doim yangilanmaydi. Backend sahifani qulflab haqiqiy bo'sh joyni tekshiradi, yetmasa shu haqiqiy qiymatni FSM'ga yozib, boshqa sahifa so'raydi (RecordAndGetPageWithFreeSpace). Mos sahifa bo'lmasa jadval oxiriga yangi sahifa qo'shiladi."
  - q: "pg_freespace('t') bir sahifa uchun avail = 6176 qaytardi. Bu nimani anglatadi?"
    options:
      - "Sahifada 6176 qator bo'sh joyi bor"
      - "Sahifada kamida 6176 bayt bo'sh joy bor deb hisoblanadi, FSM qiymatni 32 bayt (BLCKSZ/256) qadam bilan pastga yaxlitlaydi"
      - "Sahifa 6176 bayt band"
      - "6176 sahifaning tartib raqami"
    answer: 1
    explain: "Har sahifa uchun bitta bayt saqlanadi, ya'ni 256 ta kategoriya, 8 KB sahifada qadam 8192/256 = 32 bayt. 6176 = 193 * 32. Qiymat 'shuncha va undan ko'p bo'sh joy bor' degan konservativ taxmin, aniq bayt soni emas."
  - q: "Quyidagilardan qaysi biri to'g'ri: indekslarda FSM va VM bormi?"
    options:
      - "Ikkalasi ham hamma indeksda bor"
      - "Indekslarda FSM ham, VM ham yo'q"
      - "Hash'dan tashqari indeksda FSM bor (u faqat butunlay bo'sh sahifalarni kuzatadi), VM esa faqat jadvalda, indekslarda yo'q"
      - "VM indeksda bor, FSM faqat jadvalda"
    answer: 2
    explain: "Hujjat: hash'dan tashqari har heap va indeks relation'ida FSM bor; indeks uchun faqat butunlay ishlatilmayotgan sahifalar kuzatiladi, chunki indeks yozuvi joyi kalit tartibi bilan belgilanadi. VM esa faqat heap sahifalari uchun: 'indexes do not have VMs'. Laboratoriyada yangi indeksning _fsm va _vm hajmi 0 edi."
  - q: "VACUUM (FREEZE) dan keyin pg_visibility_map_summary 18 / 18 qaytardi (all_visible / all_frozen). all-frozen bitning foydasi nima?"
    options:
      - "Sahifadagi tuple'larni o'zgartirib bo'lmaydi"
      - "Sahifa avtomatik ravishda boshqa tablespace'ga ko'chadi"
      - "Index-only scan bu bit bo'lmasa ishlamaydi"
      - "Sahifadagi hamma tuple muzlatilgan, shuning uchun anti-wraparound VACUUM ham bu sahifani qayta ko'rishi shart emas"
    answer: 3
    explain: "all-frozen bit 'sahifadagi hamma tuple frozen, keyingi VACUUM unga tegmaydi, tuple qo'shilmaguncha, o'zgarmaguncha yoki qulflanmaguncha' degani. Bu transaction ID wraparound himoyasini arzonlashtiradi (32-dars). Sahifa o'zgarsa bit tushadi, o'zgartirish taqiqlanmaydi. Index-only scan uchun all-visible yetadi."
  - q: "PostgreSQL 19 da yangi jadvalga INSERT qilib, VACUUM'siz SELECT count(*) bajarilgandan keyin pg_visibility_map_summary 17 ta sahifani all-visible deb ko'rsatdi (jami 18). Nima uchun bu mumkin?"
    options:
      - "Bu xato: VM bitlarini faqat VACUUM qo'ya oladi"
      - "autovacuum fonda ishlab ulgurdi"
      - "PostgreSQL 19 da oddiy skan ham sahifani pruning qilganda uni all-visible deb belgilashi mumkin; to'lib qolgan 17 sahifa shunday belgilandi, deyarli bo'sh oxirgi sahifa esa yo'q"
      - "count(*) jadvalni VACUUM FULL qiladi"
    answer: 2
    explain: "Release notes: PostgreSQL 19 da so'rovlar skani sahifalarni all-visible qila oladi (avval faqat VACUUM va COPY ... FREEZE). On-access pruning sahifa deyarli to'lgan (bo'sh joy 10% dan kam) bo'lsagina ishga tushadi, shuning uchun 75% bo'sh oxirgi sahifa belgilanmadi. Laboratoriyada autovacuum o'chirilgan; hujjatning 'faqat VACUUM' degan eski iborasi 19 uchun to'liq emas."
task:
  title: "Bo'shatish va muzlatish"
  prompt: |
    Starter `readings` jadvalini yaratadi (2000 qator, autovacuum o'chirilgan), birinchi 800 qatorni o'chiradi va VM hamda FSM holatini chiqaradi. Hozir hech bir sahifa all-visible emas, o'chirilgan qatorlar joyi FSM'da ko'rinmaydi. Vazifa: bitta buyruq bilan o'lik tuple'larni tozalang, bo'shagan joy FSM'ga tushsin, hamma sahifa all-visible va all-frozen bo'lsin.

    Talablar:

    - `pg_visibility_map_summary('readings')` bo'yicha hamma sahifa all-visible;
    - hamma sahifa all-frozen;
    - FSM'da kamida 13 ta butunlay bo'sh sahifa ko'rinsin (`pg_freespace` bo'yicha `avail >= 8000`);
    - jadvalda 1200 qator qolsin.
  lang: sql
  starter: |
    create extension pg_visibility;
    create extension pg_freespacemap;
    create table readings (id int primary key, note text) with (autovacuum_enabled = off);
    insert into readings select g, repeat('r', 100) from generate_series(1, 2000) g;
    delete from readings where id <= 800;

    select * from pg_visibility_map_summary('readings');
    select count(*) filter (where avail >= 8000) as empty_pages from pg_freespace('readings');
  solution: |
    create extension pg_visibility;
    create extension pg_freespacemap;
    create table readings (id int primary key, note text) with (autovacuum_enabled = off);
    insert into readings select g, repeat('r', 100) from generate_series(1, 2000) g;
    delete from readings where id <= 800;

    vacuum (freeze) readings;

    select * from pg_visibility_map_summary('readings');
    select count(*) filter (where avail >= 8000) as empty_pages from pg_freespace('readings');
  solutionNotes: |
    - `VACUUM` o'lik tuple'larni olib tashlaydi, bo'shagan joyni FSM'ga yozadi va tozalangan sahifalarni VM'da all-visible qiladi. Oddiy `VACUUM` bilan all-frozen bit hammasiga qo'yilmaydi: hamma tuple'ni muzlatish uchun `VACUUM (FREEZE)` kerak.
    - Boshida 35 sahifa bor; 800 qator 13 ta sahifani to'liq bo'shatadi (sahifada 58 qator). Bu sahifalar tozalangach FSM'da `avail >= 8000` bo'ladi, boshlang'ich holatda esa FSM eski qiymatni ko'rsatadi.
    - Muzlatish yozuv hajmini oshiradi (WAL), shuning uchun production'da bu operatsiyani odatda autovacuum o'z vaqtida bajaradi (31-32-darslar); qo'lda `VACUUM (FREEZE)` ni katta jadvalda ish vaqtida ehtiyot bo'lib ishlating.
    - Jadval kichrayishi shart emas: bo'sh sahifalar jadval o'rtasida, fayl hajmi o'zgarmaydi. Faqat oxiridagi bo'sh sahifalarni VACUUM faylni qisqartirib qaytaradi.
  checklist:
    - "VACUUM ishlatilgan: o'lik tuple'lar tozalangan"
    - "Hamma sahifa all-visible"
    - "Hamma sahifa all-frozen (oddiy VACUUM emas, FREEZE varianti)"
    - "FSM'da kamida 13 ta bo'sh sahifa ko'rinadi"
---

## Muammo

Ikki g'alati holat. Birinchisi: `orders` jadvalidan 100 000 qator o'chirdingiz, `pg_relation_size` baribir o'sha. Keyin yangi qatorlar kiritdingiz va fayl o'smayapti. Ya'ni joy qayta ishlatilyapti. Lekin PostgreSQL yangi qator uchun bo'sh joyni qanday topadi? Jadvalning har sahifasini ko'rib chiqsa, har INSERT jadvalni to'liq skan qilgandek sekin bo'lardi.

Ikkinchisi: `SELECT id FROM orders WHERE id < 5000` Index Only Scan bilan bajariladi, lekin `EXPLAIN (ANALYZE)` da `Heap Fetches` qatorlar soniga yaqin, ya'ni "faqat indeksdan" degan reja har qator uchun jadvalga ham boryapti. Bir `VACUUM` dan keyin esa `Heap Fetches: 0` va so'rov bir necha marta tez.

Ikkala holatda ham bir xil mexanizm ishlaydi: har jadvalning asosiy faylidan tashqari ikkita juda kichik yordamchi fayl, free space map va visibility map.

## Asosiy g'oya

5-darsda ko'rdikki, relation bir necha fork'dan iborat. Ikkitasi shu darsning mavzusi:

| Fork | Fayl | Har sahifa uchun | Savol | Kim yozadi | Kim o'qiydi |
|---|---|---|---|---|---|
| Free space map | `<filenode>_fsm` | 1 bayt | "Qaysi sahifada qancha joy bor?" | VACUUM, INSERT'dagi backend | INSERT/UPDATE, yangi tuple uchun joy qidirganda |
| Visibility map | `<filenode>_vm` | 2 bit | "Qaysi sahifalarga tegmasa ham bo'ladi?" | VACUUM (PostgreSQL 19 da skan ham), tozalaydi: o'zgartiruvchi operatsiya | VACUUM, index-only scan |

Ikkalasi ham asosiy ma'lumotning nusxasi emas, tezlashtiruvchi maslahat. FSM noaniq bo'lishi mumkin va shunda ham to'g'ri ishlaydi: o'qiyotgan har kim haqiqiy sahifani tekshiradi. VM esa aksincha, konservativ: bit o'rnatilgan bo'lsa, shart rost, o'rnatilmagan bo'lsa noma'lum. Ikkala fork alohida fayl bo'lgani uchun juda zich: bir VM sahifasi (8 KB) har heap sahifasiga atigi 2 bit sarflaydi, ya'ni minglab heap sahifasini qamraydi va deyarli doim keshda turadi.

## Chuqurroq: FSM va VM ichida

### Free space map

Hujjatga ko'ra hash'dan tashqari har heap va indeks relation'ida FSM bor. U har sahifa uchun bitta bayt saqlaydi, ya'ni 256 ta kategoriya. 8 KB sahifada kategoriya qadami `BLCKSZ / 256 = 32` bayt, shuning uchun `pg_freespace` qiymatlari 32 ga karrali va pastga yaxlitlangan.

Bu baytlar oddiy massiv emas, daraxt. FSM sahifasi ichida bu ikkilik daraxt: barg tuguni heap sahifasining kategoriyasi, ichki tugun esa ikki farzandining maksimumi. Shuning uchun "hech qaysi sahifada N bayt yo'q" degan javob faqat ildizga qarab olinadi: ildizdagi qiymat butun jadvaldagi eng katta bo'sh joyga teng. FSM sahifalari ham uch darajali daraxtga ulanadi (ildiz sahifa fayldagi 0-blok), shuning uchun FSM fayli paydo bo'lgach kamida uch sahifa (24 KB) bo'ladi: misolda aynan shunday. Hamma backend bitta sahifaga yopirilmasligi uchun README'ga ko'ra har FSM sahifasida keyingi qidiruv qaysi slotdan boshlanishini ko'rsatuvchi `fp_next_slot` bor va u parallel kiritishlarni turli sahifalarga tarqatadi (README bo'yicha).

FSM'ni kim yangilaydi:

- VACUUM har sahifani tozalagach sahifaning haqiqiy bo'sh joyini yozadi va oxirida yuqori daraja tugunlarini qayta hisoblaydi (`FreeSpaceMapVacuum`). Asosiy manba shu.
- INSERT/UPDATE paytida tanlangan sahifaga qator sig'masa, backend shu sahifaning haqiqiy bo'sh joyini yozib, FSM'dan boshqasini so'raydi. Jadval kengayganda ham yangi sahifalar yoziladi.
- Oddiy so'rov paytida sodir bo'ladigan sahifa pruning'i (34-dars) ham tozalagan sahifaning bo'sh joyini yozishi mumkin (`heap_page_prune_opt`).

DELETE yoki UPDATE esa FSM'ga tegmaydi: o'lik tuple joyi hali bo'sh emas. Qiymatlar "doim yangi" bo'lishga intilmaydi, shuning uchun noaniq. Bu xavfsiz: backend FSM ko'rsatgan sahifani qulflab, joyni o'zi tekshiradi. FSM xatosi faqat vaqtinchalik ortiqcha o'qishga yoki keraksiz kengayishga olib keladi.

Indekslarda FSM faqat butunlay ishlatilmayotgan sahifalarni kuzatadi: indeks yozuvi joyi kalit tartibi bilan belgilanadi (37-dars), shuning uchun bo'sh joyi bor sahifaga ixtiyoriy yozuv qo'yib bo'lmaydi.

### Visibility map

VM har heap sahifasi uchun ikki bit saqlaydi:

- **all-visible**: sahifadagi hamma tuple hozirgi va kelajakdagi hamma tranzaksiyaga ko'rinadi. Ya'ni sahifada VACUUM tozalashi kerak bo'lgan hech narsa yo'q (o'lik tuple'lar yo'q).
- **all-frozen**: sahifadagi hamma tuple muzlatilgan. Anti-wraparound VACUUM ham bu sahifani qayta ko'rmaydi, sahifa o'zgarmaguncha.

Ikki foydasi bor. Birinchi, VACUUM all-visible sahifalarni o'tkazib yuboradi, shuning uchun katta, ko'p o'zgarmaydigan jadvalda u arzon (30-31-darslar), all-frozen sahifalar esa muzlatish (32-dars) ishini ham kamaytiradi. Ikkinchi, index-only scan indeksdagi yozuv uchun tuple ko'rinishini heap'ga bormasdan hal qila oladi (41-darsda batafsil): indeks yozuvida xmin/xmax yo'q, shuning uchun planner sahifa VM'da all-visible bo'lsa heap'ga bormaydi, aks holda ko'rinishni tekshirish uchun sahifaga o'tadi. `EXPLAIN (ANALYZE)` dagi `Heap Fetches` aynan shu o'tishlar soni.

Bitlarning hayot sikli hujjatda shunday: bit o'rnatilganda shart rost bo'lishi kafolatlanadi (konservativ), o'rnatilmagan bo'lsa ham shart rost bo'lishi mumkin. Hujjat "bitlarni faqat VACUUM o'rnatadi, o'zgartiruvchi har operatsiya o'chiradi" deydi. PostgreSQL 19 release notes qo'shimcha qiladi: skan ham, pruning paytida sahifa all-visible bo'lib chiqsa, uni belgilashi mumkin (avval faqat VACUUM va `COPY ... FREEZE` qila olardi). Kodda (`heap_page_prune_opt`) bu faqat so'rov jadvalni o'zgartirmasligi plan vaqtida ma'lum bo'lganda va sahifa deyarli to'lgan bo'lganda (bo'sh joy 10% dan kam yoki fillfactor chegarasi) amalga oshadi. Misol qismida buni ko'ramiz.

Sahifaning o'z headerida ham bunga mos bayroq bor: `PD_ALL_VISIBLE` (qiymat 4, 8-darsdagi `flags`). U VM'dagi all-visible bit bilan bir ma'noda, lekin sahifaning o'zida saqlanadi. Odatda ikkalasi mos keladi, lekin hujjatga ko'ra crash recovery'dan keyin sahifa bayrog'i o'rnatilgan, VM biti esa yo'q bo'lishi mumkin.

### pg_visibility va pg_freespacemap

Bular tekshirish uchun kontrib modullar. `pg_freespace(rel)` har sahifaning FSM qiymatini (`blkno`, `avail`) qaytaradi. `pg_visibility_map(rel)` va `pg_visibility(rel)` sahifa bo'yicha bitlarni (ikkinchisi `PD_ALL_VISIBLE` ni ham), `pg_visibility_map_summary(rel)` esa umumiy sonlarni beradi. `pg_check_visible` va `pg_check_frozen` VM yolg'on bit saqlayotganini tekshiradi: ular bo'sh bo'lmasa, VM buzilgan. `pg_truncate_visibility_map` VM'ni tozalaydi, keyingi VACUUM uni qayta quradi. `PD_ALL_VISIBLE` ni o'qiydigan funksiyalar VM'dan ancha qimmat: ular heap sahifalarini o'qiydi.

## Misol: ikkala xaritani ko'ramiz

Birinchi tajriba: fork'lar va FSM. 1000 qatorli jadval 18 sahifa egallaydi. `pg_relation_size` ning ikkinchi argumenti fork nomi.

```pg run
create extension pg_freespacemap;
create extension pageinspect;
create table t (id int, pad text) with (autovacuum_enabled = off);
insert into t select g, repeat('x', 100) from generate_series(1, 1000) g;

select pg_relation_size('t', 'main') as main, pg_relation_size('t', 'fsm') as fsm, pg_relation_size('t', 'vm') as vm;
select blkno, avail from pg_freespace('t') where blkno >= 16;

vacuum t;

select pg_relation_size('t', 'fsm') as fsm, pg_relation_size('t', 'vm') as vm;
select blkno, avail from pg_freespace('t') where blkno >= 16;
select (regexp_match(fsm_page_contents(get_raw_page('t', 'fsm', 0)), '^0: ([0-9]+)'))[1]::int * 32 as root_avail;
```

```text
 main   | fsm   | vm
--------+-------+----
 147456 | 24576 | 0
(1 row)

 blkno | avail
-------+-------
 16    | 32
 17    | 0
(2 rows)

 fsm   | vm
-------+------
 24576 | 8192
(1 row)

 blkno | avail
-------+-------
 16    | 32
 17    | 6176
(2 rows)

 root_avail
------------
 6176
(1 row)
```

Asosiy fayl 18 sahifa (147456 bayt). FSM fayli INSERT'dan keyin ham bor: 24576 bayt, ya'ni uch sahifa, daraxtning uch darajasi. VM fayli esa hali yo'q (0): uni birinchi VACUUM yaratadi. Sahifalar to'ldirilganda backend ularni FSM'ga "32 bayt qoldi" deb yozib borgan, lekin oxirgi sahifa hali to'lmagan, backend uni FSM'ga yozmagan va u 0 ko'rsatadi. VACUUM uni haqiqiy qiymat 6176 bilan yangiladi (193 * 32) va VM faylini yaratdi (8192 bayt, bir sahifa). Oxirgi qatordagi `root_avail` FSM'ning ildiz tuguni: u butun jadvaldagi eng katta qiymatga (6176) teng.

Ikkinchi tajriba: o'chirilgan joy qayerga ketadi. Boshidagi 300 qatorni o'chiramiz.

```pg run
create extension pg_freespacemap;
create table t (id int, pad text) with (autovacuum_enabled = off);
insert into t select g, repeat('x', 100) from generate_series(1, 1000) g;
vacuum t;

delete from t where id <= 300;
select blkno, avail from pg_freespace('t') where blkno <= 6;

vacuum t;
select blkno, avail from pg_freespace('t') where blkno <= 6;

select pg_relation_size('t') as size_before;
insert into t select g, repeat('x', 100) from generate_series(2001, 2100) g;
select pg_relation_size('t') as size_after;
select (ctid::text::point)[0]::int as blkno, count(*) as rows from t where id > 2000 group by 1 order by 1;
```

```text
 blkno | avail
-------+-------
 0     | 32
 1     | 32
 2     | 32
 3     | 32
 4     | 32
 5     | 32
 6     | 32
(7 rows)

 blkno | avail
-------+-------
 0     | 8160
 1     | 8160
 2     | 8160
 3     | 8160
 4     | 8160
 5     | 1376
 6     | 32
(7 rows)

 size_before
-------------
 147456
(1 row)

 size_after
------------
 147456
(1 row)

 blkno | rows
-------+------
 0     | 58
 1     | 42
(2 rows)
```

DELETE'dan keyin FSM o'zgarmadi: o'lik tuple'lar hali joy egallaydi. VACUUM'dan keyin 0-4 sahifalar to'liq bo'sh (8160: to'liq bo'sh sahifa sig'imi, 32 baytga yaxlitlangan), 5-sahifada qisman (1376). Keyingi INSERT fayl hajmini oshirmadi: 100 yangi qator bo'shagan 0 va 1-sahifalarga tushdi (58 va 42). Aynan FSM shu sahifalarni topib berdi.

Uchinchi tajriba: VM va sahifa bayrog'i. VACUUM bitlarni qo'yadi, UPDATE o'chiradi.

```pg run
create extension pg_visibility;
create extension pageinspect;
create table t (id int, pad text) with (autovacuum_enabled = off);
insert into t select g, repeat('x', 100) from generate_series(1, 1000) g;
select * from pg_visibility_map_summary('t');

vacuum t;
select * from pg_visibility_map_summary('t');
select * from pg_visibility('t', 0);
select flags from page_header(get_raw_page('t', 'main', 0));

update t set pad = 'y' where id = 1 returning ctid;
select * from pg_visibility('t', 0);
select flags from page_header(get_raw_page('t', 'main', 0));
select * from pg_visibility_map_summary('t');

vacuum t;
select * from pg_visibility_map_summary('t');
vacuum (freeze) t;
select * from pg_visibility_map_summary('t');
```

```text
 all_visible | all_frozen
-------------+------------
 0           | 0
(1 row)

 all_visible | all_frozen
-------------+------------
 18          | 0
(1 row)

 all_visible | all_frozen | pd_all_visible
-------------+------------+----------------
 t           | f          | t
(1 row)

 flags
-------
 4
(1 row)

 ctid
--------
 (0,59)
(1 row)

 all_visible | all_frozen | pd_all_visible
-------------+------------+----------------
 f           | f          | f
(1 row)

 flags
-------
 0
(1 row)

 all_visible | all_frozen
-------------+------------
 17          | 0
(1 row)

 all_visible | all_frozen
-------------+------------
 18          | 0
(1 row)

 all_visible | all_frozen
-------------+------------
 18          | 18
(1 row)
```

INSERT'dan keyin birorta ham sahifa all-visible emas. VACUUM 18 sahifaning hammasini all-visible qildi, all-frozen esa hali 0: oddiy VACUUM hamma tuple'ni muzlatmaydi. `pg_visibility('t', 0)` uchta bitni ko'rsatadi: VM'dagi all-visible, all-frozen va sahifa bayrog'i `pd_all_visible`; `flags` 4 (8-darsdagi `PD_ALL_VISIBLE`). Bitta UPDATE yangi versiyani o'sha 0-sahifaga qo'ydi (`ctid = (0,59)`) va u sahifaning ikkala belgisi o'chdi: `flags` 0 ga tushdi, jami 17 sahifa all-visible qoldi. Keyingi VACUUM yana 18 ga qaytardi, `VACUUM (FREEZE)` esa ikkala sonni 18 ga yetkazdi.

To'rtinchi tajriba: PostgreSQL 19 da VACUUM'siz ham bitlar paydo bo'ladi.

```pg run
create extension pg_visibility;
create table t (id int, pad text) with (autovacuum_enabled = off);
insert into t select g, repeat('x', 100) from generate_series(1, 1000) g;
select * from pg_visibility_map_summary('t');
select count(*) from t;
select * from pg_visibility_map_summary('t');
```

```text
 all_visible | all_frozen
-------------+------------
 0           | 0
(1 row)

 count
-------
 1000
(1 row)

 all_visible | all_frozen
-------------+------------
 17          | 0
(1 row)
```

Oddiy `SELECT count(*)` dan keyin 17 sahifa all-visible. Sahifalarning har biri deyarli to'la (bo'sh joy 10% dan kam), skan ularga tekkanda pruning ularning all-visible ekanini ko'rib belgiladi. Oxirgi sahifa (bo'sh joyi 75%) pruning shartiga tushmadi, shuning uchun u belgilanmadi. Demak PostgreSQL 19 da yangi yuklangan jadvalda ham birinchi o'qishlar VM'ni to'ldiradi, ammo bunga tayanib bo'lmaydi: faqat to'la sahifalar, faqat o'qiydigan so'rovlar va faqat sahifa pruning chegarasiga tushganda.

Beshinchi tajriba: index-only scan'da `Heap Fetches`.

```pg run
create table t (id int primary key, pad text) with (autovacuum_enabled = off);
insert into t select g, repeat('x', 100) from generate_series(1, 10000) g;
vacuum t;
explain (analyze, costs off, timing off, summary off, buffers off) select id from t where id < 5000;
update t set pad = 'z' where id = 10;
explain (analyze, costs off, timing off, summary off, buffers off) select id from t where id < 5000;
explain (analyze, costs off, timing off, summary off, buffers off) select id from t where id < 5000;
```

```text
Index Only Scan using t_pkey on t (actual rows=4999.00 loops=1)
  Index Cond: (id < 5000)
  Heap Fetches: 0
  Index Searches: 1

Index Only Scan using t_pkey on t (actual rows=4999.00 loops=1)
  Index Cond: (id < 5000)
  Heap Fetches: 1
  Index Searches: 1

Index Only Scan using t_pkey on t (actual rows=4999.00 loops=1)
  Index Cond: (id < 5000)
  Heap Fetches: 0
  Index Searches: 1
```

VACUUM'dan keyin hamma 4999 qator indeksdan o'qildi, heap'ga bormadi (`Heap Fetches: 0`). Bitta UPDATE shu sahifaning bitini o'chirdi va keyingi so'rov bitta sahifa uchun heap'ga bordi (`Heap Fetches: 1`). Uchinchi so'rov yana 0: o'sha so'rov o'tayotib sahifani qayta all-visible qilgan (yuqoridagi PostgreSQL 19 qoidasi). Eski versiyalarda bit tiklanishi uchun VACUUM kerak bo'lardi, ya'ni VACUUM kam ishlaydigan, tez o'zgaradigan jadvalda index-only scan'ning foydasi tez yo'qolardi.

### Mashq: bo'shatish va muzlatish

Starter `readings` jadvalini yaratadi, birinchi 800 qatorni o'chiradi va ikkala xaritaning holatini chiqaradi: VM bo'sh, FSM'da bo'sh sahifalar ko'rinmaydi. Bitta `VACUUM` varianti bilan hammasini tuzating: o'lik tuple'lar tozalansin, bo'shagan joy FSM'ga tushsin, hamma sahifa all-visible va all-frozen bo'lsin.

```pg run
create extension pg_visibility;
create extension pg_freespacemap;
create table readings (id int primary key, note text) with (autovacuum_enabled = off);
insert into readings select g, repeat('r', 100) from generate_series(1, 2000) g;
delete from readings where id <= 800;

select * from pg_visibility_map_summary('readings');
select count(*) filter (where avail >= 8000) as empty_pages from pg_freespace('readings');
```

```pg test
select 'hamma sahifa all-visible' as test,
       (select all_visible from pg_visibility_map_summary('readings')) = pg_relation_size('readings') / 8192 as ok;
select 'hamma sahifa all-frozen' as test,
       (select all_frozen from pg_visibility_map_summary('readings')) = pg_relation_size('readings') / 8192 as ok;
select 'FSM da kamida 13 ta bo''sh sahifa' as test,
       (select count(*) from pg_freespace('readings') where avail >= 8000) >= 13 as ok;
select 'jadvalda 1200 qator qolgan' as test,
       (select count(*) from readings) = 1200 as ok;
```

## Qachon qo'llamaslik kerak

FSM va VM'ni to'g'ridan-to'g'ri boshqarib bo'lmaydi, lekin ularga bog'liq qarorlarda xatoga yo'l qo'yish oson.

- VM'ga tayanib "index-only scan doim heap'ga bormaydi" deb o'ylamang. Ko'p yoziladigan jadvalda bitlar tez o'chadi va `Heap Fetches` katta qoladi. Index-only scan uchun indeks qo'shishdan oldin jadval qanchalik tez o'zgarishini va VACUUM qanchalik tez ishlashini hisoblang (41-dars).
- Katta production jadvalida `pg_visibility(rel)`, `pg_check_visible` va `pg_check_frozen` ni ehtiyotsiz ishlatmang: ular `PD_ALL_VISIBLE` ni tekshirish uchun butun heap'ni o'qiydi. Umumiy holat uchun `pg_visibility_map_summary` yetarli va arzon.
- `pg_truncate_visibility_map` ni ehtiyotsiz ishlatmang. U faqat VM buzilganiga ishonchingiz komil bo'lganda mo'ljallangan; bu superuser funksiyasi va keyingi VACUUM butun jadvalni skan qiladi.
- FSM qiymatini aniq deb hisoblamang. `pg_freespace` natijasi ma'lumot sifatida foydali (qaysi sahifalar bo'sh), lekin bloat hajmini hisoblash uchun emas: u 32 bayt aniqlikda, yangilanishi kechikkan. Bloat uchun 33-darsdagi vositalar.
- Bo'sh joy kamayganda FSM'ni "tuzatishga" urinmang. Uni VACUUM tuzatadi. Agar jadval bo'sh joyga qaramay o'sayotgan bo'lsa, sabab VACUUM o'lik tuple'larni tozalay olmayotganida (uzun tranzaksiya, 28-dars), FSM'da emas.

## Production'da

- `Heap Fetches` ni kuzating. Index-only scan'li so'rov sekin bo'lsa, `EXPLAIN (ANALYZE)` da `Heap Fetches` ni ko'ring. Katta qiymat VM to'lmagan degani. Yangi yuklangan (masalan, katta import) jadvalda bir marta `VACUUM` yoki `VACUUM (ANALYZE)` ni qo'lda bajarish bitlarni to'ldiradi.
- Katta import'dan keyin `VACUUM` bajarish yaxshi odat: u VM'ni, FSM'ni va statistikani yangilaydi. `COPY ... FREEZE` ham sahifalarni darhol all-visible/all-frozen qila oladi (faqat shu jadval shu tranzaksiyada yaratilgan yoki TRUNCATE qilingan bo'lsa).
- VM va FSM fork'lari hajmi kichik, lekin zaxira, replikatsiya va `pg_relation_size(rel, 'fsm')` bilan o'lchanishi mumkin. Jadval faylini nusxalovchi vositalar ularni ham olishi kerak.
- Katta DELETE'dan keyin joy faylga qaytmaydi, jadval ichida qayta ishlatiladi. Faylni kichraytirish kerak bo'lsa, `VACUUM FULL` yoki `pg_repack` (33-dars), lekin qulf narxini hisoblang (70-dars). Faqat fayl oxiridagi bo'sh sahifalarni oddiy VACUUM qisqartiradi.
- VM bitlari noto'g'ri deb gumon qilinsa (qaytarilgan noto'g'ri index-only natijalar, crash'dan keyin), `pg_check_visible` va `pg_check_frozen` ni ishlating; ular qaytargan har TID buzilish belgisi.

## Xulosa

- Har heap va (hash'dan tashqari) indeks relation'ida free space map bor: har sahifa uchun 1 bayt, 256 kategoriya, 8 KB sahifada 32 baytlik qadam. Ichida ikkilik daraxt, ildiz eng katta bo'sh joyni beradi.
- FSM yo'l ko'rsatuvchi, kafolat emas: VACUUM va to'lib qolgan sahifani ko'rgan backend yozadi, qiymat noaniq bo'lishi mumkin. DELETE joyni darhol FSM'ga qo'shmaydi, VACUUM qo'shadi.
- Visibility map faqat heap uchun, har sahifada 2 bit: all-visible (VACUUM kerak emas, index-only scan uchun heap'ga bormaslik) va all-frozen (muzlatish kerak emas). Bit konservativ: o'rnatilgan bo'lsa rost.
- Bitni VACUUM o'rnatadi (PostgreSQL 19 da to'la sahifalarni skan ham); sahifaga tegadigan har INSERT, UPDATE, DELETE va qulflash uni o'chiradi. Sahifa headeridagi `PD_ALL_VISIBLE` (4) VM biti bilan bir ma'noda.
- `Heap Fetches` index-only scan'da VM bo'lmagan sahifalarga o'tishlar soni; `pg_freespace`, `pg_visibility_map_summary`, `pg_visibility` bularni ko'rsatadi. Keyingi dars: fillfactor va HOT update.
