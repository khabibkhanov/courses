---
n: 27
slug: wraparound-freeze
title: "Transaction ID wraparound va freeze"
summary: "Xid 32-bitli va modulo-2^32 bo'yicha solishtiriladi: har xid uchun ikki milliard eski va ikki milliard yangi xid bor. Qator ikki milliard tranzaksiyadan eski bo'lib qolsa, kelajakka o'tib ketadi. VACUUM uni freeze qiladi (xmin saqlanadi, bayroq qo'yiladi), relfrozenxid va datfrozenxid yoshni kuzatadi, autovacuum_freeze_max_age majburiy vacuum'ni ishga tushiradi, 100 million qolganda ogohlantirish, 3 million qolganda yozuvlar rad etiladi."
duration: 70
sources:
  - id: pg-vacuum
    note: "maintenance.sgml 'Preventing Transaction ID Wraparound Failures': xid 32-bit va modulo-2^32 taqqoslash, freeze 9.4'dan beri xmin'ni o'zgartirmay bayroq qo'yadi, FrozenTransactionId=2 va BootstrapTransactionId=1, vacuum_freeze_min_age va vacuum_freeze_table_age, aggressive vacuum, eager scanning, relfrozenxid va datfrozenxid, 100 million ogohlantirish, 3 million rad etish, tiklash qadamlari; config.sgml'dagi default'lar; ref/vacuum.sgml FREEZE"
  - id: pg-xid
    note: "func-info.sgml: xid8 (64-bit, epoch bilan) va pg_current_xact_id, pg_xact_status, age(); varsup.c'dagi SetTransactionIdLimit: wrap limit = eng eski xid + 2^31-1, warn = wrap - 100M, stop = wrap - 3M, vacuum limit = eng eski xid + autovacuum_freeze_max_age; htup_details.h: HEAP_XMIN_FROZEN = COMMITTED | INVALID (0x0300)"
  - id: rogov
    note: "Kitobning vacuum, freeze va xid yoshi haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; default qiymatlar, ogohlantirish chegarasi (PG19'da 100 million) va xabar matnlari PG19 hujjati va manbasi bilan qayta tekshirilgan"
quiz:
  - q: "Nega 32-bitli xid wraparound muammosini keltirib chiqaradi?"
    options:
      - "Chunki xid 4 milliarddan keyin 0 ga qaytadi va server ishga tushmaydi"
      - "Chunki xid har restart'da nolga tushadi"
      - "Chunki 32-bitli son diskka sig'maydi"
      - "Chunki oddiy xid'lar modulo-2^32 bo'yicha solishtiriladi: har xid uchun ikki milliard eski va ikki milliard yangi xid bor. Qator versiyasi ikki milliarddan ko'p tranzaksiyadan keyin ham mavjud bo'lsa, birdan 'kelajakda' ko'rinib qoladi va ko'rinmay qoladi"
    answer: 3
    explain: "Hujjat: xid doira bo'ylab joylashgan, shuning uchun yaratilgan qator keyingi ikki milliard tranzaksiya davomida 'o'tmishda' ko'rinadi, undan keyin 'kelajakda'. Ma'lumot diskda turaveradi, lekin ko'rinmaydi. Laboratoriyadagi precedes() funksiyasi shu taqqoslashni ko'rsatadi: 4294967290 soni 5 dan oldin keladi."
  - q: "VACUUM FREEZE (yoki oddiy freeze) tuple'ning xmin'iga nima qiladi?"
    options:
      - "xmin ustuni o'zgarmaydi; infomask'da HEAP_XMIN_COMMITTED va HEAP_XMIN_INVALID bitlari birga qo'yiladi (HEAP_XMIN_FROZEN) va tuple 'hamma uchun o'tmishda' hisoblanadi"
      - "xmin 2 (FrozenTransactionId) ga almashtiriladi"
      - "xmin 0 ga tenglashtiriladi"
      - "Tuple qayta yoziladi va yangi xid oladi"
    answer: 0
    explain: "9.4 dan beri freeze bayroq qo'yadi va xmin asl qiymatini saqlaydi (forensika uchun). Laboratoriyada freeze'dan keyin ham select xmin ni o'zgarishsiz berdi, heap_tuple_infomask_flags esa HEAP_XMIN_FROZEN ni ko'rsatdi. xmin=2 faqat pre-9.4'dan pg_upgrade qilingan bazalarda uchraydi."
  - q: "Jadvalning age(relfrozenxid) 160 million (default sozlamalar). Oddiy VACUUM ishga tushdi. U qanday ishlaydi?"
    options:
      - "Oddiy rejimda: faqat o'zgargan sahifalarni skanerlaydi, relfrozenxid o'zgarmaydi"
      - "Hech narsa qilmaydi, chunki 200 millionga yetmagan"
      - "Aggressive rejimda: 150 million (vacuum_freeze_table_age) dan oshgani uchun all-visible, lekin all-frozen bo'lmagan sahifalarni ham skanerlaydi va relfrozenxid'ni oldinga suradi"
      - "VACUUM FULL ga aylanadi"
    answer: 2
    explain: "vacuum_freeze_table_age (default 150 million) dan oshgan jadvalda VACUUM aggressive bo'ladi: freeze qilinishi mumkin barcha xid va MXID'larni yig'adi va relfrozenxid ni suradi. 200 million (autovacuum_freeze_max_age) esa majburiy autovacuum chegarasi."
  - q: "autovacuum o'chirilgan (autovacuum = off). Jadvalning age(relfrozenxid) i autovacuum_freeze_max_age ga yetdi. Nima bo'ladi?"
    options:
      - "Hech narsa: autovacuum o'chiq bo'lsa hech qanday avtomatik vacuum ishlamaydi"
      - "Autovacuum baribir ishga tushadi: wraparound'dan himoya majburiy vacuum autovacuum o'chiq bo'lsa ham bajariladi"
      - "Server darhol faqat o'qish rejimiga o'tadi"
      - "PostgreSQL jadvalni avtomatik DROP qiladi"
    answer: 1
    explain: "Hujjat (config.sgml va maintenance.sgml): tizim wraparound'ni oldini olish uchun autovacuum jarayonlarini autovacuum o'chiq bo'lsa ham ishga tushiradi. Faqat o'qish rejimi esa 3 million qolgandan keyin boshlanadi."
  - q: "Server 'database is not accepting commands that assign new transaction IDs to avoid wraparound data loss' xatosini beryapti. Hujjat tavsiya qiladigan to'g'ri harakatlar qaysi?"
    options:
      - "Postmaster'ni to'xtatib, har doim single-user rejimda VACUUM FULL ishga tushirish"
      - "Hamma jadvallar uchun VACUUM FREEZE ishga tushirish: u hammasini tezroq tuzatadi"
      - "Jadvallarni o'chirib qayta yaratish"
      - "Eski prepared tranzaksiyalarni hal qilish, uzoq ochiq tranzaksiyalarni tugatish, eski replication slot'larni o'chirish, so'ng bazada VACUUM (VACUUM FULL ham, VACUUM FREEZE ham emas)"
    answer: 3
    explain: "Hujjat: single-user rejim odatda kerak emas va xavfliroq. VACUUM FULL xid talab qilgani uchun ishlamaydi (superuser rejimida xid sarflaydi), VACUUM FREEZE esa kerakli minimumdan ko'proq ish qiladi. Avval vacuum freeze qilishga to'sqinlik qilayotgan sabablarni (prepared tranzaksiya, uzoq tranzaksiya, slot) olib tashlang."
  - q: "Nega eski replication slot yoki uzoq tranzaksiya wraparound xavfini oshiradi?"
    options:
      - "Ular xmin ufqini ushlab turadi: VACUUM undan yangiroq xid'larni freeze qila olmaydi va relfrozenxid oldinga siljimaydi, yosh o'sib boradi"
      - "Ular qo'shimcha xid sarflaydi"
      - "Ular pg_xact faylini bloklaydi"
      - "Ular autovacuum jarayonini o'chiradi"
    answer: 0
    explain: "Freeze faqat hamma tranzaksiya ko'ra oladigan (ufqdan eski) xid'larga qo'llanadi. Uzoq tranzaksiya, prepared tranzaksiya yoki slot ufqni orqada ushlab turadi, shuning uchun hujjat tiklash qadamlarida aynan ularni birinchi navbatda tugatishni aytadi."
  - q: "Katta, faqat INSERT qilinadigan (hech qachon UPDATE/DELETE bo'lmaydigan) jadvalda anti-wraparound autovacuum har safar butun jadvalni skanerlab, I/O'ni yuklaydi. Mantiqli yengillashtirish qaysi?"
    options:
      - "autovacuum'ni butunlay o'chirish"
      - "Hamma sozlamalarni nolga tushirish"
      - "Sahifalarni erta freeze qilish (yuklashdan keyin VACUUM (FREEZE) yoki shu jadval uchun vacuum_freeze_min_age ni kamaytirish): all-frozen sahifalar visibility map orqali keyingi aggressive vacuum'larda o'tkazib yuboriladi"
      - "autovacuum_freeze_max_age ni jadval uchun kattaroq qilib qo'yish: per-table qiymat global'dan katta bo'lishi mumkin"
    answer: 2
    explain: "Hujjat statik jadvallar uchun ikki yo'lni aytadi: autovacuum_freeze_max_age'ni oshirish yoki vacuum_freeze_min_age'ni kamaytirish. Ikkinchisi ma'qul, chunki all-frozen sahifalar keyin o'tkazib yuboriladi. Per-table autovacuum_freeze_max_age global'dan kattasi e'tiborga olinmaydi (faqat kichikroq bo'lishi mumkin)."
task:
  title: "Jadvalni freeze qilish"
  prompt: |
    `ledger` jadvaliga 50 qator qo'shildi, so'ng 300 ta alohida tranzaksiya xid sarfladi (jadval 'qarib qoldi'). Starter shu holatni yaratadi, lekin freeze qilmaydi: tuple'larning xmin bayroqlari hali oddiy, `age(relfrozenxid)` esa 300 dan ortiq.

    Skriptning oxiriga shunday buyruq qo'shingki, `ledger` dagi hamma tuple `HEAP_XMIN_FROZEN` bo'lsin va `relfrozenxid` yoshi kichik qolsin. Avto-vacuum'ga ishonmang: qo'lda buyruq bering. Qatorlarning o'zi o'zgarmasligi va `xmin` ustuni almashtirilmasligi kerak.
  lang: sql
  starter: |
    create extension pageinspect;
    create table ledger (id int primary key, note text);
    create table burn (x int);
    insert into ledger select g, 'n' || g from generate_series(1, 50) g;

    do $$
    begin
      for i in 1..300 loop
        insert into burn values (i);
        commit;
      end loop;
    end $$;
  solution: |
    create extension pageinspect;
    create table ledger (id int primary key, note text);
    create table burn (x int);
    insert into ledger select g, 'n' || g from generate_series(1, 50) g;

    do $$
    begin
      for i in 1..300 loop
        insert into burn values (i);
        commit;
      end loop;
    end $$;

    vacuum (freeze) ledger;
  solutionNotes: |
    - `VACUUM (FREEZE)` `vacuum_freeze_min_age` va `vacuum_freeze_table_age` ni 0 qilgandek ishlaydi: jadvaldagi hamma ko'rinadigan tuple freeze qilinadi va `relfrozenxid` oldinga suriladi.
    - Oddiy `VACUUM` bu yerda yetmasdi: 300 tranzaksiya `vacuum_freeze_min_age` (50 million) dan ancha kichik, shuning uchun oddiy vacuum hech narsani freeze qilmaydi.
    - `xmin` ustuni o'zgarmaydi (9.4 dan beri). Freeze faqat `HEAP_XMIN_COMMITTED | HEAP_XMIN_INVALID` bitlarini qo'yadi, ya'ni `HEAP_XMIN_FROZEN` (0x0300).
    - `VACUUM (FREEZE)` ni production'da har jadvalga muntazam bermang: tez-tez o'zgaradigan qatorlarni freeze qilish bekor ish (qator keyin baribir yangi xid oladi). U yuklashdan keyin statik jadvallar uchun foydali.
    - Tiklash vaziyatida (3 million qolganda) esa hujjat `VACUUM FREEZE` ni tavsiya qilmaydi: u minimal kerakli ishdan ko'proq qiladi.
  checklist:
    - "ledger'dagi hamma tuple HEAP_XMIN_FROZEN"
    - "age(relfrozenxid) kichik (jadval yangilangan)"
    - "xmin ustuni almashtirilmagan (oddiy xid qoladi)"
    - "50 qator o'zgarmagan"
---

## Muammo

Tunda monitoring ogohlantirish yuboradi, PostgreSQL logida shunday xabar: `database "app" must be vacuumed within 99985967 transactions`. Hech kim e'tibor bermaydi: ilova ishlayapti. Qolgan tranzaksiyalar soni har kuni kamayadi va oxiri shu bo'ladi: `database is not accepting commands that assign new transaction IDs to avoid wraparound data loss`. Hamma `INSERT`, `UPDATE`, `DELETE` rad etiladi, faqat o'qish ishlaydi. Sabab bir yil oldin unutilgan replication slot: u xmin ufqini ushlab turgan, `VACUUM` esa eski tuple'larni freeze qila olmagan.

Bu avariyani oldini olish oson, lekin uni bilmaslik qimmatga tushadi. Bu darsda xid nega tugaydigan resurs ekanini, "freeze" aslida nimani o'zgartirishini, serverning himoya chegaralari (autovacuum majburiy ishga tushishi, 100 million ogohlantirish, 3 million qolganda rad etish) qanday ishlashini va nimalarni kuzatish kerakligini ko'rasiz. Vacuum'ning umumiy ishi (dead tuple'larni tozalash) 29-31 darslarda, aggressive vacuum va failsafe'ning amaliy tomoni 32-darsda; bu dars xid yoshi va freeze'ning nima uchun kerakligi haqida. Uzoq tranzaksiyalar ufqni qanday ushlab turishi 28-darsda.

## Asosiy g'oya

### Xid 32-bitli va aylanadi

Har tranzaksiya yozuv qilganda 32-bitli tartib raqam (xid) oladi. Ko'rinish qoidasi (18-20 darslarda batafsil) tuple'ning `xmin` ini joriy snapshot bilan solishtiradi: "xmin mendan keyin boshlangan tranzaksiyaniki bo'lsa, tuple kelajakda, ko'rinmaydi". 32-bit esa qariyb 4,3 milliard qiymat beradi. Agar xid oddiy butun son sifatida solishtirilsa, 4 milliarddan keyin hammasi buziladi. Shuning uchun oddiy xid'lar modulo-2^32 bo'yicha solishtiriladi: xid'lar doira bo'ylab joylashgan, har xid uchun ikki milliard xid eski va ikki milliard yangi hisoblanadi.

Natija: tuple yaratilgandan keyingi ikki milliard tranzaksiya davomida u "o'tmishda" ko'rinadi, undan keyin birdan "kelajakda" bo'lib qoladi va ko'rinmay qoladi. Hujjat buni "catastrophic data loss" deydi: ma'lumot diskda turadi, lekin unga yetib bo'lmaydi. Shuning uchun ikki milliard tranzaksiya o'tmasdan har jadvalni vacuum qilish kerak.

### Freeze: tuple'ni "doim o'tmishda" deb belgilash

`VACUUM` yetarlicha eski tuple'larni freeze qiladi. Freeze bu tuple'ga "uni yaratgan tranzaksiya shunchalik avval commit qilganki, hozir va kelajakdagi hamma tranzaksiya uni ko'radi" degan belgi qo'yish. Frozen tuple'lar xid taqqoslashda qatnashmaydi, shuning uchun wraparound ularga ta'sir qilmaydi va ular o'chirilguncha amal qiladi.

9.4 gacha freeze `xmin` ni maxsus `FrozenTransactionId` (2) ga almashtirar edi. Hozir faqat infomask bayrog'i qo'yiladi (`HEAP_XMIN_COMMITTED` va `HEAP_XMIN_INVALID` birga, `HEAP_XMIN_FROZEN`), `xmin` esa asl qiymatida qoladi (forensika uchun). `xmin = 2` faqat pre-9.4 bazalardan `pg_upgrade` qilinganlarda topiladi, `xmin = 1` (`BootstrapTransactionId`) esa initdb'ning birinchi bosqichida yaratilgan katalog qatorlarida; ikkalasi ham har qanday oddiy xid'dan eski hisoblanadi.

### Yosh: relfrozenxid va datfrozenxid

Server har jadval uchun "bu jadvalda hali freeze qilinmagan eng eski xid qaysi" ni `pg_class.relfrozenxid` da, har baza uchun esa minimumni `pg_database.datfrozenxid` da saqlaydi. `age(relfrozenxid)` joriy xid bilan shu qiymat orasidagi tranzaksiyalar soni. Hujjatdagi monitoring so'rovi:

```sql
SELECT c.oid::regclass AS table_name,
       greatest(age(c.relfrozenxid), age(t.relfrozenxid)) AS age
FROM pg_class c
LEFT JOIN pg_class t ON c.reltoastrelid = t.oid
WHERE c.relkind IN ('r', 'm');

SELECT datname, age(datfrozenxid) FROM pg_database;
```

Jadvalning yoshi uning TOAST jadvali bilan birga olinadi, chunki ikkalasi ham vacuum qilinishi kerak.

### Chegaralar zinapoyasi

Yosh o'sgani sari server ketma-ket choralar ko'radi. Chegaralar `SetTransactionIdLimit` (varsup.c) da eng eski `datfrozenxid` dan hisoblanadi:

1. `autovacuum_freeze_max_age` (default 200 million): jadval uchun majburiy autovacuum. U autovacuum o'chiq bo'lsa ham ishlaydi.
2. `vacuum_failsafe_age` (default 1.6 milliard): VACUUM "oxirgi chora" rejimiga o'tadi: cost-based kechikishni o'chiradi, indeks tozalash kabi qo'shimcha ishlarni o'tkazib yuboradi.
3. wrap limit minus 100 million (PG19'da; avval 40 million): har tranzaksiyada ogohlantirish xabari.
4. wrap limit minus 3 million: yangi xid ajratadigan buyruqlar rad etiladi (`database is not accepting commands that assign new transaction IDs`). Ochiq tranzaksiyalar davom etadi, yangi faqat o'qish tranzaksiyalari boshlanadi, `VACUUM` ishlaydi.
5. wrap limit o'zi: eng eski xid + 2^31 - 1.

Quyidagi laboratoriya sozlamalarni va bu chegaralarni joriy bazaning `datfrozenxid` idan hisoblab ko'rsatadi. Formulalar manbadagi `SetTransactionIdLimit` ga mos; ular tushuntirish uchun SQL'da qayta yozilgan.

```pg run
select name, setting, context from pg_settings where name in ('vacuum_freeze_min_age','vacuum_freeze_table_age','autovacuum_freeze_max_age','vacuum_failsafe_age','vacuum_max_eager_freeze_failure_rate','autovacuum') order by name;
with d as (select datfrozenxid::text::bigint as oldest from pg_database where datname = current_database())
select oldest,
       oldest + current_setting('autovacuum_freeze_max_age')::bigint as majburiy_autovacuum,
       oldest + 2147483647 - 100000000 as ogohlantirish,
       oldest + 2147483647 - 3000000 as yozuv_rad_etiladi,
       oldest + 2147483647 as wrap_limit
from d;
select pg_typeof(pg_current_xact_id()) as joriy_xid_turi, pg_typeof(xmin) as xmin_turi from pg_database limit 1;
```

```text
 name                                 | setting    | context
--------------------------------------+------------+------------
 autovacuum                           | on         | sighup
 autovacuum_freeze_max_age            | 200000000  | postmaster
 vacuum_failsafe_age                  | 1600000000 | user
 vacuum_freeze_min_age                | 50000000   | user
 vacuum_freeze_table_age              | 150000000  | user
 vacuum_max_eager_freeze_failure_rate | 0.03       | user
(6 rows)

 oldest | majburiy_autovacuum | ogohlantirish | yozuv_rad_etiladi | wrap_limit
--------+---------------------+---------------+-------------------+------------
 654    | 200000654           | 2047484301    | 2144484301        | 2147484301
(1 row)

 joriy_xid_turi | xmin_turi
----------------+-----------
 xid8           | xid
(1 row)
```

Birinchi so'rovda `autovacuum_freeze_max_age` ning `postmaster` kontekstiga e'tibor bering: uni faqat server restart bilan o'zgartirish mumkin (pg_xact kataloglari hajmi unga bog'liq). Qolgan sozlamalar `user` kontekstida: sessiya darajasida o'zgaradi. Ikkinchi so'rov chegaralarni mutlaq xid raqami sifatida beradi. Laboratoriyadagi baza yangi bo'lgani uchun ular kichik raqamlar; real serverda `datfrozenxid` millionlab bo'ladi va qiymatlar `% 2^32` bo'yicha o'raladi. Uchinchi so'rov: `pg_current_xact_id()` 64-bitli `xid8` qaytaradi, u epoch'ni ham o'z ichiga oladi va doira bo'ylab aylanmaydi; tuple'dagi `xmin` esa 32-bitli oddiy `xid`.

## Chuqurroq: taqqoslash, aggressive vacuum va hajmlar

### Modulo-2^32 taqqoslash

Server ikki oddiy xid'ni farqini int32 sifatida tekshirib solishtiradi: `a` `b` dan oldin bo'ladi, agar `(int32)(a - b) < 0`. SQL'da buni bigint modulo arifmetikasi bilan takrorlash mumkin. Quyidagi funksiya `a - b` ni 0..2^32-1 oralig'iga keltiradi va natija ikki milliarddan katta bo'lsa, `a` oldin deb hisoblaydi.

```pg run
create function precedes(a bigint, b bigint) returns boolean
language sql immutable as $$ select (((a - b) % 4294967296) + 4294967296) % 4294967296 >= 2147483648 $$;
select a, b, precedes(a, b) as a_oldin from (values (100::bigint, 200::bigint), (200, 100), (4294967290, 5), (5, 4294967290), (3, 2147483650), (2147483650, 3)) t(a, b);
```

```text
 a          | b          | a_oldin
------------+------------+---------
 100        | 200        | t
 200        | 100        | f
 4294967290 | 5          | t
 5          | 4294967290 | f
 3          | 2147483650 | t
 2147483650 | 3          | f
(6 rows)
```

Birinchi ikki qator oddiy hol. Uchinchi qator wraparound'ni ko'rsatadi: 4294967290 soni 5 dan katta, lekin doirada u 5 dan oldin keladi (counter aylanib o'tgan). Oxirgi ikki qator ikki milliard chegarasi: 3 va 2147483650 orasidagi masofa ikki milliarddan oshgani uchun tartib teskari bo'lib ketadi. Aynan shu "tartib o'zgarib ketish" vacuum bilan oldini olinadigan holat.

### Normal va aggressive vacuum

Oddiy `VACUUM` visibility map yordamida dead tuple'siz sahifalarni o'tkazib yuboradi, shuning uchun u hamma eski xid'larni freeze qilavermaydi. Shu sababli vaqti-vaqti bilan aggressive vacuum kerak: u all-visible, lekin all-frozen bo'lmagan sahifalarni ham skanerlaydi va hamma freeze qilinishi mumkin xid va MXID'larni yig'adi. `relfrozenxid` faqat freeze qilinishi mumkin bo'lgan har sahifa ko'rib chiqilgandagina oldinga suriladi. Bu quyidagi hollarda bo'ladi:

- `age(relfrozenxid)` `vacuum_freeze_table_age` (150 million; samarali maksimum `0.95 * autovacuum_freeze_max_age`) dan oshgan;
- `VACUUM (FREEZE)` buyrug'i berilgan;
- yoki dead tuple tozalash uchun baribir hamma not-all-frozen sahifalarni ko'rish kerak bo'lgan.

`vacuum_freeze_min_age` (default 50 million) esa qanchalik eski xid freeze qilinishini belgilaydi. Uni kichik qilish qatorlar tez o'zgaradigan bo'lsa isrofgarchilik: tuple freeze qilingach yana UPDATE bo'lsa, yangi xid oladi. `VACUUM FREEZE` ikkala parametrni 0 qilgandek ishlaydi. PG19 hujjatida eager scanning ham bor: oddiy vacuum'ning o'zi ba'zi all-visible sahifalarni ham skanerlab freeze qilishga urinadi, bu `vacuum_max_eager_freeze_failure_rate` (default 0.03) bilan boshqariladi va keyingi aggressive vacuum'ning ishini kamaytiradi.

### Hajm: pg_xact va pg_commit_ts

`autovacuum_freeze_max_age` ni oshirishning yagona kamchiligi diskdagi hajm: `pg_xact` har tranzaksiya uchun 2 bit saqlaydi, `pg_commit_ts` (agar `track_commit_timestamp` yoqilgan bo'lsa) ham. Default 200 million qiymatda `pg_xact` qariyb 50MB, `pg_commit_ts` qariyb 2GB; ruxsat etilgan maksimum 2 milliardda `pg_xact` qariyb yarim gigabayt, `pg_commit_ts` qariyb 20GB bo'ladi. Agar bu hajm butun baza hajmiga nisbatan arzimas bo'lsa, hujjat qiymatni maksimumga qo'yishni tavsiya qiladi; aks holda `pg_xact` va `pg_commit_ts` uchun ajrata oladigan hajmga qarab tanlang.

Jadval darajasida `autovacuum_freeze_max_age` ni faqat global qiymatdan kichikroq qilib qo'yish mumkin; kattasi e'tiborga olinmaydi.

## Misol: jadvalni qaritib, freeze qilish

Bitta sessiyada xid sarflashning oddiy usuli: sikl ichida har iteratsiyada yozuv qilib `COMMIT` berish (har commit bitta xid sarflaydi). Quyida `ledger` jadvaliga 50 qator qo'shiladi, 300 tranzaksiya o'tadi, so'ng jadvalning yoshi, tuple bayroqlari va `VACUUM (FREEZE)` dan keyingi holat ko'rsatiladi. `frozen` ustuni infomask'dagi `HEAP_XMIN_COMMITTED | HEAP_XMIN_INVALID` (768) bitlari bo'yicha hisoblanadi.

```pg run
create extension pageinspect;
create table ledger (id int primary key, note text);
create table burn (x int);
insert into ledger select g, 'n' || g from generate_series(1, 50) g;
do $$
begin
  for i in 1..300 loop
    insert into burn values (i);
    commit;
  end loop;
end $$;
select age(relfrozenxid) as table_age, relfrozenxid from pg_class where relname = 'ledger';
select count(*) filter (where t_infomask & 768 = 768) as frozen, count(*) as total, min(t_xmin::text::bigint) as min_xmin from heap_page_items(get_raw_page('ledger', 0)) where t_xmin is not null;
vacuum (freeze) ledger;
select age(relfrozenxid) as table_age, relfrozenxid from pg_class where relname = 'ledger';
select count(*) filter (where t_infomask & 768 = 768) as frozen, count(*) as total, min(t_xmin::text::bigint) as min_xmin from heap_page_items(get_raw_page('ledger', 0)) where t_xmin is not null;
select lp, t_xmin, (heap_tuple_infomask_flags(t_infomask, t_infomask2)).combined_flags from heap_page_items(get_raw_page('ledger', 0)) where lp <= 2;
select xmin, id from ledger limit 2;
```

```text
 table_age | relfrozenxid
-----------+--------------
 303       | 663
(1 row)

 frozen | total | min_xmin
--------+-------+----------
 0      | 50    | 665
(1 row)

 table_age | relfrozenxid
-----------+--------------
 0         | 966
(1 row)

 frozen | total | min_xmin
--------+-------+----------
 50     | 50    | 665
(1 row)

 lp | t_xmin | combined_flags
----+--------+--------------------
 1  | 665    | {HEAP_XMIN_FROZEN}
 2  | 665    | {HEAP_XMIN_FROZEN}
(2 rows)

 xmin | id
------+----
 665  | 1
 665  | 2
(2 rows)
```

Freeze'dan oldin hech bir tuple frozen emas, `age(relfrozenxid)` 300 dan ortiq (jadval yaratilgandan beri sarflangan xid'lar). `VACUUM (FREEZE)` dan keyin 50 qator ham `HEAP_XMIN_FROZEN`, jadval yoshi 0 ga tushdi, `relfrozenxid` esa oldinga siljidi. `xmin` esa o'zgarmadi: freeze'dan oldin ham keyin ham `min_xmin` bir xil, oxirgi ikki so'rov ham o'sha xid'ni ko'rsatadi. Bayroq tuple'ni "hamma uchun o'tmishda" deb belgilaydi, xid raqamiga tegmaydi.

### Mashq: jadvalni freeze qilish

Starter yuqoridagi holatni yaratadi, lekin freeze qilmaydi. Tegishli buyruqni qo'shing.

```pg run
create extension pageinspect;
create table ledger (id int primary key, note text);
create table burn (x int);
insert into ledger select g, 'n' || g from generate_series(1, 50) g;

do $$
begin
  for i in 1..300 loop
    insert into burn values (i);
    commit;
  end loop;
end $$;
```

```pg test
select 'ledger''dagi hamma tuple HEAP_XMIN_FROZEN' as test,
       (select count(*) from heap_page_items(get_raw_page('ledger', 0))
        where t_xmin is not null and t_infomask & 768 = 768) = 50 as ok;
select 'jadval yoshi kichik (relfrozenxid yangilangan)' as test,
       (select age(relfrozenxid) from pg_class where relname = 'ledger') < 50 as ok;
select 'xmin ustuni almashtirilmagan (oddiy xid qolgan)' as test,
       (select min(xmin::text::bigint) from ledger) > 2 as ok;
select '50 qator o''zgarmagan' as test,
       (select count(*) from ledger) = 50 as ok;
```

## Qachon qo'llamaslik kerak

- Muntazam `VACUUM FREEZE` ni hamma jadvalga bermang. Tez-tez o'zgaradigan qatorlarni freeze qilish bekor ish: qator keyin UPDATE bo'lib, baribir yangi xid oladi. `vacuum_freeze_min_age` ni juda kichik qilishning ham shu kamchiligi bor. Freeze'ni yuklashdan keyingi statik jadvallar uchun saqlang.
- Avariya paytida `VACUUM FULL` yoki `VACUUM FREEZE` ni ishlatmang. Birinchisi xid talab qilgani uchun xato beradi (superuser rejimida esa xid sarflab xavfni oshiradi), ikkinchisi minimal kerakli ishdan ko'p ish qiladi. Oddiy `VACUUM` bilan, eng eski `relfrozenxid` li jadvallardan boshlang.
- Postmaster'ni to'xtatib single-user rejimga o'tmang: hujjat uni odatda kerak emas va xavfliroq deydi, chunki u wraparound himoyalarini o'chiradi. Yagona asos: keraksiz jadvalni `TRUNCATE` yoki `DROP` qilish kerak bo'lsa.
- Autovacuum'ni "tezlik uchun" o'chirmang va `autovacuum_freeze_max_age` ni ikki milliardga qo'yishni qaror qilmasdan oldin `pg_xact` va `pg_commit_ts` hajmini hisoblang. Majburiy anti-wraparound autovacuum o'chiq bo'lganda ham ishlaydi, lekin kech ishga tushadi va katta jadvalni to'liq skanerlaydi.
- Wraparound'ga yaqin bazada eski replication slot yoki prepared tranzaksiyani "keyinroq o'chirarman" deb qoldirmang: ular ufqni ushlab turadi va vacuum hech narsa qila olmaydi.
- `autovacuum_freeze_max_age` ni jadval uchun global qiymatdan oshirib qo'ymoqchi bo'lmang: autovacuum katta per-table qiymatni e'tiborsiz qoldiradi.

## Production'da

- Har baza uchun `age(datfrozenxid)` va har jadval uchun `age(relfrozenxid)` (TOAST bilan birga, yuqoridagi so'rovlar) ni monitoring'ga qo'shing. Alert chegarasini `autovacuum_freeze_max_age` ga nisbatan o'zingiz belgilang: majburiy autovacuum ishga tushishidan ancha oldin signal bering, kutilgan oddiy yosh esa doim shu chegaradan past bo'lishi kerak.
- Xid sarfining tezligini kuzating (`pg_current_xact_id()` ning vaqt bo'yicha o'sishi): bu "chegaraga necha kunda yetamiz" degan savolga javob beradi. 25-darsdagi savepoint va `EXCEPTION` bloklari xid sarfini keskin oshirishi mumkin.
- Yosh o'sib ketsa, birinchi sabab: `pg_stat_activity` da katta `age(backend_xid)` yoki `age(backend_xmin)` bo'lgan uzoq tranzaksiyalar, `pg_prepared_xacts` da katta `age(transactionid)`, `pg_replication_slots` da katta `age(xmin)` yoki `age(catalog_xmin)`. Ularni tugatish yoki o'chirish vacuum'ning ishini tiklaydi (28-dars).
- `VACUUM (VERBOSE)` va `log_autovacuum_min_duration` chiqishi `relfrozenxid` qanchaga oldinga surilganini va qancha sahifa freeze qilinganini ko'rsatadi: autovacuum haqiqatan yoshni siljitayotganini shundan bilib olasiz.
- Katta statik jadvallarni yuklagach darhol `VACUUM (FREEZE)` qiling (yoki uning o'zi uchun `vacuum_freeze_min_age` ni kamaytiring): all-frozen sahifalar keyingi aggressive vacuum'larda visibility map orqali o'tkazib yuboriladi.
- Wraparound ogohlantirishi (PG19'da 100 million qolganda) ni jiddiy qabul qiling va uni server log monitoringiga ulang: undan keyin to'xtash chegarasigacha atigi 97 million xid qoladi.

## Xulosa

- Xid 32-bitli va modulo-2^32 bo'yicha solishtiriladi: har xid uchun ikki milliard eski, ikki milliard yangi. Ikki milliard tranzaksiyadan keyin tegilmagan qator kelajakka o'tib ketadi va ko'rinmay qoladi.
- `VACUUM` tuple'ni freeze qiladi: `HEAP_XMIN_FROZEN` bayrog'i qo'yiladi, `xmin` asl qiymatida qoladi. Freeze'langan tuple wraparound'ga uchramaydi.
- `relfrozenxid` va `datfrozenxid` yoshni kuzatadi; `age()` bilan o'lchanadi. `vacuum_freeze_table_age` (150M) da vacuum aggressive bo'ladi, `autovacuum_freeze_max_age` (200M) da majburiy autovacuum (o'chiq bo'lsa ham) ishga tushadi.
- Himoya zinapoyasi: 200M majburiy autovacuum, 1.6 milliard failsafe, wrap limit minus 100M ogohlantirish (PG19), minus 3M da yozuvlar rad etiladi. Tiklash: prepared tranzaksiya, uzoq tranzaksiya, eski slot'larni olib tashlab, oddiy `VACUUM`.
- Yosh o'sishining odatiy sababi: ufqni ushlab turadigan uzoq tranzaksiya, prepared tranzaksiya yoki unutilgan slot.
- Keyingi dars: uzoq tranzaksiyalar va `idle in transaction`: ular nega xavfli va ularni qanday kuzatish kerak.
