---
n: 29
slug: nega-vacuum
title: "Nega VACUUM kerak: dead tuple va bloat"
summary: "MVCC eski tuple versiyalarini o'chirmaydi: UPDATE va DELETE dead tuple qoldiradi, ROLLBACK qilingan INSERT ham. VACUUM nima uchun kerakligi (joyni qayta ishlatish, statistika, visibility map, wraparound), dead tuple qachon 'o'lgan' hisoblanishi (oldest xmin gorizonti), plain VACUUM joyni operatsion tizimga qaytarmasdan qayta ishlatishga tayyorlashi, bloat nima va u qanday paydo bo'lishi. Laboratoriyada: pageinspect bilan eski versiyalar, VACUUM bilan va VACUUM'siz jadval o'sishi, line pointer holatlari, pg_freespacemap."
duration: 45
sources:
  - id: pg-vacuum
    note: "Maintenance bo'limi 'Routine Vacuuming': VACUUM'ning to'rt sababi (joyni qaytarish, statistika, visibility map, wraparound), plain VACUUM va VACUUM FULL farqi, 'steady-state' g'oyasi, autovacuum hech qachon VACUUM FULL chaqirmasligi"
  - id: rogov
    note: "Kitobdagi tozalash (vacuum) mavzusi PostgreSQL 14 bo'yicha fon sifatida; bu darsdagi har bir fakt PostgreSQL 19 hujjati, manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
  - id: suzuki
    note: "Kitobning VACUUM bobi dead tuple va tozalash jarayoni g'oyasi uchun fon sifatida; faktlar 19 hujjati va vacuumlazy.c bilan tekshirilgan"
quiz:
  - q: "Jadvalda 1000 ta qator bor. Hammasi bitta UPDATE bilan o'zgartirildi va tranzaksiya commit bo'ldi. Heap sahifalarida nima bor?"
    options:
      - "1000 ta qator: UPDATE eski qiymatni joyida yangilaydi, shuning uchun hajm o'zgarmaydi"
      - "1000 ta yangi va 1000 ta eski versiya: eskilari VACUUM tozalamaguncha shu sahifalarda qoladi"
      - "1000 ta yangi versiyaning o'zi: eski versiyalar commit paytida darhol o'chirib tashlanadi"
      - "1000 ta yangi versiya; eski versiyalar undo uchun WAL'ga ko'chiriladi va heap'da qolmaydi"
    answer: 1
    explain: "PostgreSQL UPDATE'ni 'eski versiyaga xmax qo'yish va yangi versiya qo'shish' sifatida bajaradi. Eski versiya boshqa snapshot'lar uchun kerak bo'lishi mumkin, shuning uchun commit uni o'chirmaydi. Uni tozalash VACUUM (yoki sahifa pruning, 34-dars) ishi. Joyida (in-place) yangilash boshqa DBMS'larga xos, PostgreSQL'da bunday emas."
  - q: "Jadvaldan qatorlarning 90% o'chirildi, so'ng oddiy VACUUM ishladi. pg_relation_size deyarli o'zgarmadi. Nega?"
    options:
      - "VACUUM xato bilan yakunlangan: muvaffaqiyatli o'tganda u faylni albatta qisqartirgan bo'lardi"
      - "Statistika hali yangilanmagan: ANALYZE ishlagach, pg_relation_size kamaygan hajmni ko'rsatadi"
      - "Bo'shagan joy jadval ichida qayta ishlatiladi; OS'ga esa faqat oxiridagi bo'sh sahifalar qaytadi"
      - "Oddiy VACUUM faqat indekslarni tozalaydi, heap'dagi o'lik tuple'lar VACUUM FULL'ni kutadi"
    answer: 2
    explain: "Plain VACUUM joyni free space map orqali yangi qatorlar uchun tayyorlaydi, faylni qisqartirmaydi (faqat oxiridagi bo'sh sahifalar, ACCESS EXCLUSIVE qulf olish mumkin bo'lsa, kesiladi). Fayl o'rtasidagi bo'sh joy fayl ichida qoladi. Hajmni kamaytirish uchun jadvalni qayta yozish kerak (33-dars)."
  - q: "Ikki bir xil jadval: 1000 ta tirik qator, har kuni har qator 10 marta yangilanadi. A jadvalida autovacuum vaqtida ishlaydi va hajm barqaror, B jadvalida vacuum o'chirilgan va hajm har kuni o'sadi. Farq nimada?"
    options:
      - "A'da UPDATE yangi versiya yaratmaydi, chunki autovacuum eski qatorni joyida yangilashga ruxsat beradi"
      - "A'da eski versiyalar joyi qayta ishlatiladi, B'da esa har yangi versiya faylni kengaytiradi"
      - "B'da indekslar bloat bo'ladi va heap fayli aynan indekslar o'sgani sababli kengayib boradi"
      - "A'da dead tuple'lar joyini operatsion tizim tozalaydi, B'da esa bu mexanizm ham o'chgan"
    answer: 1
    explain: "Jadval hajmi 'tirik ma'lumot + vacuum'lar orasida to'planadigan dead tuple'lar' yig'indisiga teng (steady-state). Vacuum tez-tez ishlasa, dead tuple joyi qayta ishlatiladi. Vacuum'siz esa har yangi versiya yangi joy talab qiladi va fayl faqat o'sadi."
  - q: "VACUUM (VERBOSE) chiqishida '0 are dead but not yet removable' emas, '250000 are dead but not yet removable' deb yozilgan. Eng ehtimolli sabab?"
    options:
      - "Jadvalda indeks yo'q, shuning uchun VACUUM o'lik tuple'larni topsa ham o'chira olmaydi"
      - "autovacuum_naptime juda katta, shuning uchun qo'lda VACUUM ham bu tuple'larni o'tkazib yuboradi"
      - "Ochiq turgan eski tranzaksiya yoki slot ularni hali ko'ra oladi: oldest xmin gorizonti orqada"
      - "Jadval TOAST ishlatadi: TOAST tozalanmaguncha heap tuple'lari o'chirilmay turadi"
    answer: 2
    explain: "Tuple faqat uni hech bir snapshot ko'ra olmasa tozalanadi. Gorizontni eng eski faol tranzaksiya, tayyorlangan (prepared) tranzaksiya, replication slot yoki hot_standby_feedback belgilaydi (28-darsda batafsil). Gorizont orqada tursa, VACUUM ishlaydi, lekin hech narsani o'chira olmaydi."
  - q: "Quyidagilardan qaysi biri dead tuple hosil qiladi?"
    options:
      - "Faqat UPDATE, chunki u yangi versiya yozadi"
      - "UPDATE va DELETE; INSERT hosil qilmaydi"
      - "Faqat DELETE, chunki u qatorni o'chiradi"
      - "UPDATE, DELETE va rollback qilingan INSERT"
    answer: 3
    explain: "Rollback qilingan INSERT versiyasi heap'da qoladi, uning xmin'i abort bo'lgan tranzaksiyaga tegishli va hech kimga ko'rinmaydi. Shuning uchun unique violation bilan tugaydigan INSERT'lar ko'p bo'ladigan jadvallar ham bloat to'playdi. Faqat UPDATE va DELETE'ni sanash ro'yxatni to'liq emas qiladi."
  - q: "Nega autovacuum hech qachon VACUUM FULL chaqirmaydi?"
    options:
      - "U ACCESS EXCLUSIVE qulf olib, butun jadvalni qayta yozadi va so'rovlarni to'xtatib qo'yadi"
      - "VACUUM FULL PostgreSQL 19'da butunlay olib tashlangan, o'rnida faqat REPACK buyrug'i qolgan"
      - "VACUUM FULL heap'dagi dead tuple'larga tegmaydi, u faqat bloat bo'lgan indekslarni tozalaydi"
      - "Autovacuum vazifasi faqat ANALYZE: u statistikani yangilaydi, VACUUM'ni esa bajarmaydi"
    answer: 0
    explain: "Hujjat aniq aytadi: autovacuum VACUUM FULL'ni hech qachon ishga tushirmaydi. VACUUM FULL ACCESS EXCLUSIVE qulf bilan jadvalni yangi faylga ko'chiradi. 19'da u eskirgan (deprecated) deb belgilangan va REPACK buyrug'iga teng (33-dars), lekin buyruq hali mavjud."
task:
  title: "Bloat to'plagan jadvalni oddiy VACUUM bilan tozalash"
  prompt: |
    `sessions` jadvali 1000 ta qatordan iborat va uch marta to'liq yangilangan: heap'da eski (dead) versiyalar to'planib qolgan. Starter jadvalni yaratadi va yangilaydi.

    Vazifa: jadvalni **oddiy `VACUUM`** bilan tozalang, `VACUUM FULL` ishlatmang (fayl o'zgarmasligi kerak, `relfilenode` bir xil qoladi). Tekshiruv quyidagilarni ko'radi: tirik qatorlar 1000 ta; heap'da xmax o'rnatilgan yoki LP_DEAD holatidagi versiyalar qolmagan; free space map'da bo'sh joy qayd etilgan; `pg_class.relallvisible` noldan katta (VACUUM visibility map'ni to'ldirgan).
  lang: sql
  starter: |
    create extension pageinspect;
    create extension pg_freespacemap;

    create table sessions (id int primary key, last_seen int);
    insert into sessions select g, 0 from generate_series(1, 1000) g;
    create table sessions_file as
      select relfilenode from pg_class where relname = 'sessions';

    update sessions set last_seen = last_seen + 1;
    update sessions set last_seen = last_seen + 1;
    update sessions set last_seen = last_seen + 1;

    -- Bu yerga tozalash buyrug'ini yozing

    select pg_relation_size('sessions') / 8192 as pages;
  solution: |
    create extension pageinspect;
    create extension pg_freespacemap;

    create table sessions (id int primary key, last_seen int);
    insert into sessions select g, 0 from generate_series(1, 1000) g;
    create table sessions_file as
      select relfilenode from pg_class where relname = 'sessions';

    update sessions set last_seen = last_seen + 1;
    update sessions set last_seen = last_seen + 1;
    update sessions set last_seen = last_seen + 1;

    vacuum sessions;

    select pg_relation_size('sessions') / 8192 as pages;
  solutionNotes: |
    - Uch marta `UPDATE` har qatorning yangi versiyasini yaratadi, eski versiyalar sahifalarda qoladi. Pruning ularning bir qismini `LP_DEAD` qoldig'iga aylantirgan bo'lishi mumkin, qolganini faqat `VACUUM` yo'qotadi.
    - Oddiy `VACUUM sessions` dead tuple'larni olib tashlaydi, line pointer'larni `LP_UNUSED` qiladi, bo'sh joyni free space map'ga yozadi va visibility map'ni yangilaydi (`relallvisible`).
    - `VACUUM FULL` yoki `REPACK` ham dead tuple'larni yo'qotadi, lekin yangi fayl yaratadi: `relfilenode` o'zgaradi va jadval `ACCESS EXCLUSIVE` qulf ostida qoladi. Mashq aynan oddiy `VACUUM` ni talab qiladi.
    - Jadval hajmi (`pages`) kamaymaydi: tirik versiyalar oxirgi sahifalarda turibdi, shuning uchun fayl oxiridan kesish bo'lmaydi. Joy qayta ishlatish uchun tayyor, qaytarilmagan.
  checklist:
    - "Jadvalda 1000 ta tirik qator qolgan"
    - "xmax o'rnatilgan eski versiyalar va LP_DEAD line pointer'lar yo'q"
    - "relfilenode o'zgarmagan: VACUUM FULL ishlatilmagan"
    - "Free space map'da bo'sh joy bor, relallvisible noldan katta"
---

## Muammo

`payments` jadvalida 1000 ta qator bor, ularning statusi kuniga bir necha marta o'zgaradi: `pending`, `authorized`, `paid`. Bir oy ichida jadval fayli yuz baravar kattalashdi, garchi tirik qatorlar soni hali ham 1000. `SELECT count(*)` sekinlashdi, keshga sig'adigan jadval endi sig'maydi, zaxira nusxa hajmi o'sdi. Siz eski ma'lumotni o'chirib ko'rasiz: `DELETE FROM payments WHERE created_at < now() - interval '30 days'`. Natija: qatorlar yo'q bo'ldi, lekin `df` o'sha raqamni ko'rsatadi, fayl kichrayganicha yo'q.

Savollar bir-biriga bog'liq: nega UPDATE jadvalni kattalashtiradi, nega DELETE joyni bo'shatmaydi, nega hajm "ma'lumot + biroz" emas, ma'lumotdan yuz baravar katta. Javob MVCC'ning narxida: PostgreSQL eski versiyani o'chirmaydi. Uni kim va qachon o'chiradi, shuni tushunmasdan autovacuum'ni (31-dars) sozlab bo'lmaydi.

## Asosiy g'oya

### Eski versiya nega saqlanadi

PostgreSQL'da `UPDATE` qatorni joyida o'zgartirmaydi. U eski versiyaning `xmax` maydoniga o'zining tranzaksiya ID'sini yozadi va yangi versiyani qo'shadi (tuple header, 9-darsda batafsil). `DELETE` esa faqat `xmax` qo'yadi. Sabab MVCC: commit bo'lgandan keyin ham boshqa tranzaksiyaning snapshot'i eski versiyani ko'rishi kerak bo'lishi mumkin (19-20-darslar). Eski versiya heap sahifasida turaveradi.

Versiya hech bir snapshot uchun kerak bo'lmay qolganda u **dead tuple** bo'ladi: uni o'chirgan (yoki almashtirgan) tranzaksiya commit bo'lgan va undan keyin ochilgan hamma snapshot'lar uni ko'rmaydi. "Hamma" chegarasini oldest xmin gorizonti belgilaydi: hozir ishlayotgan eng eski snapshot'dan oldin o'chirilgan hamma narsa tozalanishi mumkin. VACUUM bu gorizontni o'z boshlanishida hisoblaydi va manba kodida u `OldestXmin`, chiqishda esa `removable cutoff` deb ataladi.

Dead tuple faqat UPDATE va DELETE'dan paydo bo'lmaydi. Rollback qilingan `INSERT` ham versiya qoldiradi: uning `xmin`'i abort bo'lgan tranzaksiyaga tegishli, shuning uchun hech kimga ko'rinmaydi, lekin joy band. Unique violation bilan tugaydigan INSERT'larni ko'p urinadigan kod bunday chiqindini tez to'playdi.

### VACUUM nima uchun kerak

Hujjat VACUUM'ning to'rt sababini sanaydi:

1. UPDATE va DELETE band qilgan joyni qaytarish yoki qayta ishlatish.
2. Planner ishlatadigan statistikani yangilash (`VACUUM ANALYZE`, 53-dars).
3. Visibility map'ni yangilash: u index-only scan'ni tezlashtiradi (12- va 41-darslar).
4. Transaction ID va multixact wraparound'dan himoya (27-darsda asoslari, 32-darsda VACUUM tomoni).

Bu dars birinchisiga qaratilgan. Ikkinchi, uchinchi va to'rtinchi sabablar keyingi darslarda, chunki ular alohida tezlik va chastotani talab qiladi: joyni qaytarish "dead tuple ko'paysa", wraparound esa "xid yoshi oshsa" ishga tushadi.

### Plain VACUUM joyni qaytarmaydi, qayta ishlatadi

Oddiy `VACUUM` dead tuple'larni olib tashlaydi va bo'shagan joyni yangi versiyalar uchun tayyorlaydi. Bu joy free space map'ga yoziladi (12-dars). Faylni operatsion tizimga qaytarish faqat bitta holatda bo'ladi: bir yoki bir necha sahifa fayl **oxirida** to'liq bo'shab qolsa va jadvalga eksklyuziv qulfni osongina olish mumkin bo'lsa (truncate, 30-dars). O'rtadagi bo'sh joy fayl ichida qoladi.

Shu sababli maqsad jadvalni minimal hajmda saqlash emas, barqaror (steady-state) hajmga yetkazish: jadval hajmi tirik ma'lumot va ikki vacuum oralig'ida to'planadigan dead tuple'lar yig'indisiga teng bo'ladi. Vacuum tez-tez ishlasa, shu yig'indi kichik va o'zgarmas. Hujjat shuning uchun VACUUM FULL, CLUSTER va REPACK kabi jadvalni qayta yozadigan buyruqlarni tez-tez ishlatishni emas, oddiy VACUUM'ni tez-tez ishlatishni tavsiya qiladi, chunki jadval baribir yana o'sadi.

### Bloat

**Bloat** jadval yoki indeks faylining foydali ma'lumotga kerak bo'lgandan ortiq qismi: dead tuple'lar, hali qayta ishlatilmagan bo'sh joy, sahifalardagi bo'shliqlar. Bloat o'zi xato emas, vacuum'lar orasida doim biroz bo'ladi. U muammoga aylanadi, agar tozalash yangi dead tuple'lar paydo bo'lish tezligidan sekin bo'lsa, yoki tozalash gorizont orqada turgani uchun hech narsani o'chira olmasa.

## Chuqurroq: dead tuple'ning yo'li

Sahifa ichida versiya bir necha holatdan o'tadi. Holatlar `lp_flags` bilan ko'rinadi (8-dars): 1 - `LP_NORMAL` (tuple bor), 2 - `LP_REDIRECT` (HOT zanjirida yo'naltirish, 34-dars), 3 - `LP_DEAD` (tuple ma'lumoti yo'q, faqat indeks hali ishora qilib turgan line pointer), 0 - `LP_UNUSED` (bo'sh uya).

Eski versiya dastlab `LP_NORMAL` va `xmax` o'rnatilgan bo'ladi. Sahifaga navbatdagi murojaat yoki VACUUM uni pruning qilsa (34-dars), ma'lumot joyi bo'shaydi va line pointer `LP_DEAD` bo'ladi (HOT zanjiridagi oraliq versiyalar esa darhol `LP_UNUSED`). `LP_DEAD` uyani qayta ishlatib bo'lmaydi, chunki indekslarda unga ishora qiluvchi yozuvlar bor. Faqat VACUUM indekslarni tozalagandan keyin uni `LP_UNUSED` qiladi. Shu ketma-ketlik (heap'ni skanerlash, indekslarni tozalash, heap'da uyalarni bo'shatish) 30-darsning mavzusi.

Hajmga ta'sir ikki yo'ldan keladi. Birinchisi, bevosita: sekvensial skan butun faylni o'qiydi, shuning uchun 1000 qatorli jadval 800 sahifa bo'lsa, `SELECT count(*)` 800 sahifani o'qiydi. Ikkinchisi, kesh: bloat'li sahifalarda tirik ma'lumot siyrak, `shared_buffers` va OS keshi ma'lumotga emas, chiqindiga sarflanadi. Indekslar ham bloat to'playdi: B-tree sahifalari dead yozuvlar bilan to'lib, hatto bo'shagan sahifalar ham faqat ma'lum sharoitda qayta ishlatiladi (39-dars). Jadvalni tozalash indeks hajmini o'z-o'zidan kichraytirmaydi.

Gorizont masalasi: VACUUM faqat gorizontdan oldin o'lgan versiyalarni olib tashlaydi. Bitta uzoq tranzaksiya (yoki ishlamay qolgan replication slot, yoki `hot_standby_feedback` bilan uzoq so'rov bajaruvchi replika) gorizontni qotirib qo'yadi: vacuum ishlayveradi, lekin chiqishda "dead but not yet removable" qatori ortadi va bloat to'planaveradi (28-dars, 83-dars, 85-dars).

## Misol: eski versiyalar, o'sish va bo'sh joy

Birinchi blokda jadval yaratamiz, bitta `UPDATE` bilan 3 ta qatorni o'zgartiramiz va pageinspect bilan ikkala versiyani ko'ramiz. `payments` uchun `fillfactor` ni o'zgartirmaymiz, shuning uchun sahifalar to'la.

```pg run
create extension pageinspect;
create table payments (id int primary key, status text);
insert into payments select g, 'pending' from generate_series(1, 1000) g;
select pg_relation_size('payments') / 8192 as pages;

update payments set status = 'paid' where id <= 3;

select lp, lp_flags, t_xmin, t_xmax, t_ctid
from heap_page_items(get_raw_page('payments', 0))
where lp in (1, 2, 3, 4)
order by lp;
select pg_relation_size('payments') / 8192 as pages_after;
```

```text
 pages
-------
 6
(1 row)

 lp | lp_flags | t_xmin | t_xmax | t_ctid
----+----------+--------+--------+--------
 1  | 1        | 664    | 665    | (5,76)
 2  | 1        | 664    | 665    | (5,77)
 3  | 1        | 664    | 665    | (5,78)
 4  | 1        | 664    | 0      | (0,4)
(4 rows)

 pages_after
-------------
 6
(1 row)
```

Birinchi sahifa (0) to'la bo'lgani uchun yangi versiyalar jadvalning oxirgi sahifasiga (5) tushdi. U yerda bo'sh joy bor edi, shuning uchun jadval 6 sahifa bo'lib qoldi (`pages` va `pages_after` bir xil), lekin eski va yangi versiyalar endi yonma-yon turibdi. 1-3 raqamli qatorlarda `t_xmax` noldan farqli: bu eski versiyalar, ularni o'sha `UPDATE` o'chirgan. `t_ctid` yangi versiyaga ishora qiladi (bu yerda 5-sahifa). 4-qatorda `t_xmax = 0` va `t_ctid` o'ziga ishora qiladi: bu tirik, tegmagan qator. `lp_flags = 1` hammasida: dead tuple hali joyida turibdi, chunki hech kim uni tozalamagan.

Endi o'sishni solishtiramiz: bir xil ikki jadval, beshta to'liq `UPDATE`. `b` jadvalida har yangilashdan keyin `VACUUM` ishlaydi, `a` da yo'q.

```pg run
create table a (id int primary key, balance int);
create table b (id int primary key, balance int);
insert into a select g, 100 from generate_series(1, 1000) g;
insert into b select g, 100 from generate_series(1, 1000) g;

update a set balance = balance + 1;
update b set balance = balance + 1;
vacuum b;
update a set balance = balance + 1;
update b set balance = balance + 1;
vacuum b;
update a set balance = balance + 1;
update b set balance = balance + 1;
vacuum b;
update a set balance = balance + 1;
update b set balance = balance + 1;
vacuum b;
update a set balance = balance + 1;
update b set balance = balance + 1;
vacuum b;

select 'a (vacuum yo''q)' as jadval, pg_relation_size('a') / 8192 as pages
union all
select 'b (har yangilashdan keyin vacuum)', pg_relation_size('b') / 8192;
```

```text
 jadval                            | pages
-----------------------------------+-------
 a (vacuum yo'q)                   | 26
 b (har yangilashdan keyin vacuum) | 10
(2 rows)
```

Boshida har ikkala jadval 5 sahifa. `a` 26 sahifaga o'sdi, `b` esa 10 sahifada qoldi. `b` ning qiymati 5 emas, 10: to'liq yangilash paytida eski va yangi versiya yonma-yon turishi kerak, ya'ni hajm "tirik ma'lumot + vacuum oralig'idagi chiqindi" ga teng. Bu steady-state: ikkinchi yangilashdan boshlab yangi versiyalar vacuum bo'shatgan joyga yoziladi va fayl o'smaydi. `a` da esa vacuum bo'shatgan joy yo'q, har yangilash yangi sahifalar talab qiladi. Tozalashsiz beshta yangilash 5 + 5 * 5 = 30 sahifa talab qilar edi, 26 chiqishining sababi pruning (34-dars): u sahifalarning bir qismini murojaat paytida o'zi tozalaydi. Shunda ham `a` ikki yarim baravar kattaroq va vaqt o'tgan sari farq ochiladi.

Uchinchi blok VACUUM nimani qaytarishini ko'rsatadi: jadvalning yarmini o'chiramiz, `VACUUM` qilamiz va fayl hajmi hamda free space map'ni ko'ramiz.

```pg run
create extension pg_freespacemap;
create table log_rows (id int primary key, body text);
insert into log_rows select g, repeat('x', 200) from generate_series(1, 2000) g;
select pg_relation_size('log_rows') / 8192 as pages,
       (select sum(avail) from pg_freespace('log_rows')) as free_bytes;

delete from log_rows where id % 2 = 0;
vacuum log_rows;

select pg_relation_size('log_rows') / 8192 as pages,
       (select sum(avail) from pg_freespace('log_rows')) as free_bytes;

insert into log_rows select g, repeat('y', 200) from generate_series(2001, 3000) g;
select pg_relation_size('log_rows') / 8192 as pages_after_insert;
```

```text
 pages | free_bytes
-------+------------
 59    | 7424
(1 row)

 pages | free_bytes
-------+------------
 59    | 240512
(1 row)

 pages_after_insert
--------------------
 59
(1 row)
```

Qatorlarning yarmi o'chirildi, lekin `pages` o'zgarmadi (59): har sahifada tirik qatorlar bor, shuning uchun fayl oxiridan kesish yo'q. O'rniga free space map'dagi bo'sh joy yig'indisi (`free_bytes`) 7424 baytdan 240512 baytgacha o'sdi: VACUUM har sahifada o'chirilgan qatorlar band qilgan joyni bo'shatib, uni map'ga yozdi. Keyingi `INSERT` 1000 ta yangi qatorni fayl o'smasdan o'sha bo'sh joyga joyladi (`pages_after_insert` yana 59). Bu plain VACUUM'ning haqiqiy foydasi: joy qaytmaydi, qayta ishlatiladi.

### Mashq: sessions jadvalini tozalash

Starter jadvalni uch marta yangilaydi va tozalamaydi. Bitta buyruq qo'shing: jadvaldagi dead tuple'lar yo'qolsin, bo'sh joy free space map'ga tushsin, lekin fayl almashtirilmasin.

```pg run
create extension pageinspect;
create extension pg_freespacemap;

create table sessions (id int primary key, last_seen int);
insert into sessions select g, 0 from generate_series(1, 1000) g;
create table sessions_file as
  select relfilenode from pg_class where relname = 'sessions';

update sessions set last_seen = last_seen + 1;
update sessions set last_seen = last_seen + 1;
update sessions set last_seen = last_seen + 1;

-- Bu yerga tozalash buyrug'ini yozing

select pg_relation_size('sessions') / 8192 as pages;
```

```pg test
select 'tirik qatorlar 1000 ta' as test,
       (select count(*) from sessions) = 1000 as ok;
select 'xmax o''rnatilgan eski versiya va LP_DEAD qolmagan' as test,
       (select count(*)
        from generate_series(0, (pg_relation_size('sessions') / 8192)::int - 1) p,
             lateral heap_page_items(get_raw_page('sessions', p)) i
        where i.lp_flags = 3 or (i.lp_flags = 1 and i.t_xmax <> 0)) = 0 as ok;
select 'VACUUM FULL ishlatilmagan: relfilenode bir xil' as test,
       (select relfilenode from pg_class where relname = 'sessions') =
       (select relfilenode from sessions_file) as ok;
select 'free space map''da bo''sh joy qayd etilgan' as test,
       (select count(*) from pg_freespace('sessions') where avail > 0) > 0 as ok;
select 'visibility map to''ldirilgan (relallvisible > 0)' as test,
       (select relallvisible from pg_class where relname = 'sessions') > 0 as ok;
```

## Qachon qo'llamaslik kerak

Bu bo'limda VACUUM va bloat haqidagi keng tarqalgan noto'g'ri qarorlar.

- "Jadval o'sdi, `VACUUM FULL` qilamiz" yo'li odatda xato. U ACCESS EXCLUSIVE qulf bilan jadvalni to'xtatadi, butun jadval va indekslar nusxasi uchun qo'shimcha disk joyi talab qiladi va jadval yana o'sadi, agar sabab (vacuum'ning kechikishi yoki qotgan gorizont) bartaraf etilmagan bo'lsa. Avval nega vacuum yetishmaganini toping (31-35-darslar).
- "Autovacuum'ni o'chirsam yuklama kamayadi" xavfli fikr. Hujjat uni to'liq o'chirishni faqat ish yuki juda bashorat qilinadigan holatda maqbul deb hisoblaydi. Vacuum'siz hajm faqat o'sadi, planner statistikasi eskiradi, wraparound'dan himoya esa baribir majburiy vacuum'ni ishga tushiradi, va u ancha og'ir bo'ladi (32-dars).
- "VACUUM dead tuple'larni hamisha olib tashlaydi" noto'g'ri. Gorizont orqada tursa, VACUUM hech narsa o'chira olmaydi. Kamroq vacuum emas, ko'proq vacuum ham yordam bermaydi: sababi uzoq tranzaksiya yoki slot.
- "Hajmi katta jadval - bloat" ham har doim emas. 50 GB jadvalda 49 GB tirik ma'lumot bo'lishi mumkin. Bloat'ni o'lchash kerak, hajmga qarab faraz qilish emas (33-dars).
- Butun jadvalni davriy tozalash uchun `DELETE` o'rniga `TRUNCATE` yoki partition'ni olib tashlash (88-89-darslar) arzonroq: dead tuple umuman paydo bo'lmaydi. Kamchiligi: `TRUNCATE` qat'iy MVCC semantikasini buzadi (eski snapshot'lar jadvalni bo'sh ko'radi).

## Production'da

- `pg_stat_user_tables`: `n_live_tup`, `n_dead_tup`, `last_vacuum`, `last_autovacuum`, `autovacuum_count`, `n_ins_since_vacuum`. `n_dead_tup` statistika tizimi yig'adigan baho (hujjat uni "estimated" deb ataydi), shuning uchun u haqiqiy raqamdan farq qilishi mumkin. Nisbatni (`n_dead_tup / (n_live_tup + n_dead_tup)`) vaqt bo'yicha kuzating: u doim o'sib borsa, vacuum yetmayapti.
- Jadval hajmi dinamikasi: `pg_total_relation_size`ni bir necha kun yozib boring. Barqaror to'rtburchak bo'lishi kerak, ko'tarilayotgan to'g'ri chiziq emas.
- `VACUUM (VERBOSE)` chiqishidagi `tuples: ... removed, ... remain, ... are dead but not yet removable` qatori: oxirgi raqam doim yuqori bo'lsa, gorizontni qotirayotgan tranzaksiyani qidiring (`pg_stat_activity.backend_xmin`, `pg_replication_slots`, 28-dars).
- Steady-state yuklamaga bog'liq: yuklama o'zgarganda (yangi funksiya, ommaviy migratsiya) vacuum sozlamalarini qayta ko'rib chiqing.

## Xulosa

- UPDATE va DELETE eski versiyani o'chirmaydi, rollback qilingan INSERT ham versiya qoldiradi: ular VACUUM yoki pruning tozalaguncha dead tuple bo'lib heap'da turadi.
- Versiya dead bo'ladi, agar uni hech bir snapshot ko'rmasa; chegarani oldest xmin gorizonti belgilaydi, uni uzoq tranzaksiya, slot yoki tayyorlangan tranzaksiya orqaga suradi.
- VACUUM'ning sabablari: joyni qaytarish, statistika, visibility map va wraparound himoyasi.
- Oddiy VACUUM joyni operatsion tizimga qaytarmaydi, qayta ishlatishga tayyorlaydi; fayl faqat oxiridagi bo'sh sahifalar hisobiga kichrayadi. Maqsad barqaror hajm, minimal hajm emas.
- Bloat vacuum'lar orasidagi chiqindi hisobiga hajm oshishi; muammo tozalash paydo bo'lishdan sekin bo'lganda boshlanadi.
- Keyingi dars: VACUUM ichida nima bo'lishi (heap scan, index vacuum, heap vacuum, truncate).
