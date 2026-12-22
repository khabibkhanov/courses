---
n: 18
slug: xid-clog
title: "Transaction ID, commit log (pg_xact) va hint bits"
summary: "Transaction ID (xid) 32 bitli global hisoblagich va u tuple'dagi xmin/xmax'ni to'ldiradi; xid8 esa epoch bilan 64 bitli. Tranzaksiya natijasi pg_xact (commit log) da xid boshiga 2 bit sifatida saqlanadi: in progress, committed, aborted, sub-committed. Har tuple uchun pg_xact'ga murojaat qimmat, shuning uchun natija tuple'ning o'ziga hint bit sifatida yoziladi va SELECT sahifani iflos qiladi. pg_xact_status, pageinspect, pg_buffercache va VACUUM FREEZE bilan laboratoriyada isbotlanadi."
duration: 60
sources:
  - id: pg-xid
    note: "'Transactions and Identifiers': xid global hisoblagichdan birinchi yozuvda beriladi, 32 bit va wraparound, xid8 epoch bilan, commit pg_xact'da belgilanadi, track_commit_timestamp bo'lsa pg_commit_ts'ga ham yoziladi"
  - id: src-transam
    note: "transam README bo'limlari 'pg_xact and pg_subtrans' (xid boshiga holat, sub-committed), 'Writing Hints' (hint bit WAL'siz yoziladi, checksum bilan XLOG_FPI_FOR_HINT) va 'Asynchronous Commit' (CLOG sahifasi uchun LSN)"
  - id: src-htup
    note: "htup_details.h: t_infomask bit'lari HEAP_XMIN_COMMITTED 0x0100, HEAP_XMIN_INVALID 0x0200, HEAP_XMAX_COMMITTED 0x0400, HEAP_XMAX_INVALID 0x0800 va HEAP_XMIN_FROZEN ikkala xmin bit'ining yig'indisi ekani"
  - id: src-heapam-visibility
    note: "heapam_visibility.c: avval ProcArray, keyin pg_xact tekshiriladi; SetHintBitsExt commit LSN flush qilinmaguncha commit hint'ini qo'ymaydi, abort hint'ini har doim qo'yadi"
  - id: rogov
    note: "Kitobning xid, pg_xact va hint bit'lar haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; darsdagi har bir fakt 19 hujjati, manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Katta jadval COPY bilan yuklandi, hech narsa o'zgartirilmadi. Birinchi SELECT count(*) shu jadvalning ko'p sahifasini iflos qildi va WAL yozdi. Sabab nima?"
    options:
      - "SELECT hint bit qo'yadi: commit holatini tuple'ga yozib, sahifani iflos qiladi"
      - "SELECT jadval statistikasini yangilab, uni jadvalning o'z sahifalariga yozib qo'yadi"
      - "Checkpointer yangi jadvalni birinchi o'qishda to'liq qayta yozib, WAL'ga tushiradi"
      - "Planner natijani keyingi so'rov uchun keshlab, sahifalarni diskka chiqarib yuboradi"
    answer: 0
    explain: "Yangi tuple'larda commit holati hint bit'larda yo'q. Birinchi o'quvchi pg_xact'dan natijani bilib, tuple'ga HEAP_XMIN_COMMITTED qo'yadi (MarkBufferDirtyHint). Data checksums yoqilgan bo'lsa (19 da initdb default'i) sahifadagi birinchi hint o'zgarishi checkpoint'dan keyin full page image sifatida WAL'ga yoziladi. Statistikani yangilash SELECT'ning ishi emas, checkpointer esa jadvalni qayta yozmaydi."
  - q: "pg_xact har xid uchun 2 bit saqlaydi. autovacuum_freeze_max_age default'i (200 million) chegarasida pg_xact qancha joy egallaydi?"
    options:
      - "200 million bayt atrofida: har bir xid uchun 1 bayt"
      - "400 million bayt atrofida: har bir xid uchun 2 bayt"
      - "50 million bayt atrofida: har baytda 4 ta xid holati"
      - "1 GB atrofida: 32 bitli butun xid maydoni uchun"
    answer: 2
    explain: "CLOG_BITS_PER_XACT = 2, ya'ni bir baytda 4 ta xid holati. 200 000 000 / 4 = 50 000 000 bayt. Bundan kattasi bo'lmasligi sababi: VACUUM xid'larni muzlatgach pg_xact'ning eski qismi o'chiriladi (hujjatdagi aynan shu sabab default 200 million kichik tanlangan)."
  - q: "Tuple'ning xmin'i boshqa tranzaksiyaga tegishli. Ko'rinish tekshiruvi nega avval snapshot/ProcArray'ni, keyin pg_xact'ni ko'radi, teskarisi emas?"
    options:
      - "ProcArray xotirada va tez, pg_xact esa har murojaatda diskdan o'qiladi, gap tezlikda"
      - "pg_xact'ga avval yoziladi: teskari tartib 'ishlayotgan'ni committed deb ko'rardi"
      - "pg_xact aborted holatini saqlaydi, committed ekanini esa ProcArray'ning o'zi aytadi"
      - "ProcArray har tranzaksiyaning yakuniy natijasini saqlaydi, pg_xact esa uning zaxirasi"
    answer: 1
    explain: "heapam_visibility.c sharhi: xact.c commit/abort'ni pg_xact'ga ProcArray'dan o'chirishdan oldin yozadi. Shu oraliqda TransactionIdIsInProgress ham, TransactionIdDidCommit ham true. Faqat pg_xact'ga qarasak, snapshot hali 'ishlayapti' deb hisoblagan tranzaksiyani committed deb ko'rib, snapshot ichida nomuvofiq natija chiqar edi. Shuning uchun tartib qat'iy: avval 'ishlayaptimi', keyin 'commit bo'ldimi'."
  - q: "synchronous_commit = off bilan commit qilingan tranzaksiyaning tuple'lariga birinchi o'quvchi HEAP_XMIN_COMMITTED qo'yishi mumkinmi?"
    options:
      - "Ha, darhol: commit pg_xact'da belgilangan, hint uchun shuning o'zi yetarli"
      - "Yo'q: asinxron commit qilingan tranzaksiya tuple'lariga hint bit qo'yilmaydi"
      - "Ha, lekin keyingi checkpoint tugaganidan keyin, undan oldin qo'yilmaydi"
      - "Ha, lekin commit WAL'i flush bo'lgach yoki sahifa LSN'i undan yangi bo'lsa"
    answer: 3
    explain: "Commit hint'i sahifada diskka commit yozuvidan oldin tushib qolsa, crash'dan keyin sahifa 'committed' deydi, WAL esa commit'ni bilmaydi. SetHintBitsExt shuning uchun XLogNeedsFlush(commitLSN) ni tekshiradi va hint'ni keyinga qoldiradi. Abort hint'ini esa har doim qo'yish mumkin."
  - q: "heap_tuple_infomask_flags natijasida combined_flags ustunida HEAP_XMIN_FROZEN ko'rindi, raw_flags da esa HEAP_XMIN_COMMITTED va HEAP_XMIN_INVALID ikkalasi bor. Bu nimani bildiradi?"
    options:
      - "Tuple muzlatilgan: ikki bit birga 'frozen' degan ma'noni beradi"
      - "Tuple buzilgan: bu ikki qarama-qarshi bit birga turmasligi kerak"
      - "Tuple'ni ikki tranzaksiya yozgan: biri commit, biri abort bo'lgan"
      - "Tuple o'chirilgan, keyin o'chirgan tranzaksiya abort bo'lib tiklangan"
    answer: 0
    explain: "htup_details.h: HEAP_XMIN_FROZEN = HEAP_XMIN_COMMITTED | HEAP_XMIN_INVALID. Alohida bit sifatida bu holat ma'nosiz, shuning uchun kombinatsiya 'xmin hamma snapshot uchun committed va ko'rinadi' degan ma'no uchun olingan. Tuple'dagi xmin raqami saqlanadi (laboratoriyada 664 qoldi), ko'rinish esa bit'lardan hal qilinadi (32-darsda)."
  - q: "Server tranzaksiya ichida crash bo'ldi. Qayta ishga tushgandan keyin pg_xact_status() shu tranzaksiya xid'i uchun nima qaytaradi?"
    options:
      - "in progress: crash paytida holat yozilmagan va pg_xact'da hali '00' turibdi"
      - "NULL: crash'dan keyin tugallanmagan xid unutiladi va uning holati saqlanmaydi"
      - "aborted: tranzaksiya endi ishlamayapti va pg_xact'da committed deb belgilanmagan"
      - "committed: recovery WAL'ni qayta o'ynaganda undagi hamma o'zgarishni commit qiladi"
    answer: 2
    explain: "pg_xact_status avval TransactionIdIsInProgress'ni, keyin TransactionIdDidCommit'ni tekshiradi, qolgan hammasi 'aborted'. Crash bo'lgan tranzaksiya pg_xact'da hech qachon committed bo'lmagan va endi hech qaysi backend'da ishlamayapti. Shu 'yo'qotish orqali topish' tamoyili ko'rinish qoidalarida ham ishlaydi."
  - q: "Ilova COMMIT yuborganda ulanish uzildi: commit bo'ldimi yoki yo'qmi, noma'lum. Bunda nima qilish mumkin?"
    options:
      - "Tranzaksiyani darhol qayta yuborish: ikkinchi commit'ni PostgreSQL o'zi inkor qiladi"
      - "Xid'ni yozishdan oldin saqlab, qayta ulangach `pg_xact_status(xid)` bilan tekshirish"
      - "Hech narsa: ulanish uzilgach tranzaksiya natijasini server tomonda aniqlab bo'lmaydi"
      - "Server logidan oxirgi `COMMIT` qatorini qidirib, uni shu tranzaksiya deb qabul qilish"
    answer: 1
    explain: "pg_xact_status hujjatda aynan shu holat uchun tavsiya etilgan: u committed, aborted yoki in progress qaytaradi (xid yetarlicha yangi bo'lsa). Qayta bajarish idempotent bo'lmasa, qo'sh to'lovga olib keladi. Xid'ni yozuvdan oldin ilovaga qaytarib olish kerak: tranzaksiya yozishga ulgurgandan keyin pg_current_xact_id() bir xil xid'ni beradi."
task:
  title: "Hint bit va haqiqiy holatni solishtirish"
  prompt: |
    `events` jadvalida bitta sahifada 50 ta tuple bor: 40 tasi commit bo'lgan, 10 tasi rollback qilingan tranzaksiyadan. Boshlang'ich kod `answer` view'sini yaratadi, lekin u ikkita xato qiladi: `truth` ustuni to'ldirilmagan va hint bit'lar hali qo'yilmagan.

    Vazifa: `answer` view'si har tuple (line pointer) uchun to'rt ustun qaytarsin:

    - `lp`: line pointer raqami;
    - `xmin`: tuple'ning `t_xmin` qiymati;
    - `hint`: `committed` (HEAP_XMIN_COMMITTED bor), `aborted` (HEAP_XMIN_INVALID bor) yoki `none` (ikkalasi ham yo'q);
    - `truth`: `pg_xact_status()` qaytargan haqiqiy holat (`t_xmin` ni `xid8` ga o'tkazib).

    Shuningdek hint bit'lar tuple'larga tushishi uchun jadvalni o'qing (masalan oddiy `select count(*)`), shunda `hint` hech bir tuple uchun `none` bo'lmaydi va `truth` bilan mos keladi. Tekshiruv view'ni va sahifadagi bit'larni solishtiradi.
  lang: sql
  starter: |
    create extension pageinspect;
    create table events (id int, payload text);
    insert into events select g, 'e' || g from generate_series(1, 40) g;
    begin;
    insert into events select g, 'rolled back' from generate_series(41, 50) g;
    rollback;

    create view answer as
    select lp,
           t_xmin as xmin,
           case when t_infomask & 256 <> 0 then 'committed'
                when t_infomask & 512 <> 0 then 'aborted'
                else 'none' end as hint,
           null::text as truth
    from heap_page_items(get_raw_page('events', 0));

    select hint, count(*) from answer group by hint order by hint;
  solution: |
    create extension pageinspect;
    create table events (id int, payload text);
    insert into events select g, 'e' || g from generate_series(1, 40) g;
    begin;
    insert into events select g, 'rolled back' from generate_series(41, 50) g;
    rollback;

    create view answer as
    select lp,
           t_xmin as xmin,
           case when t_infomask & 256 <> 0 then 'committed'
                when t_infomask & 512 <> 0 then 'aborted'
                else 'none' end as hint,
           pg_xact_status(t_xmin::text::xid8) as truth
    from heap_page_items(get_raw_page('events', 0));

    select count(*) from events;

    select hint, truth, count(*) from answer group by hint, truth order by hint;
  solutionNotes: |
    - `t_xmin` `xid` turida va `xid8` ga to'g'ridan-to'g'ri o'tmaydi. `t_xmin::text::xid8` yo'li ishlaydi, chunki xid'ning matn ko'rinishi oddiy son. Epoch (yuqori 32 bit) 0 bo'lgani uchun bu yerda to'g'ri.
    - `pg_xact_status` avval ProcArray'ni, keyin pg_xact'ni tekshiradi: rollback qilingan tranzaksiya `aborted`, commit bo'lgani `committed` qaytaradi. Bu `hint` ustuniga mos kelishi kerak, chunki hint shu natijaning nusxasi.
    - `heap_page_items` sahifani xom o'qiydi va hint bit qo'ymaydi. Sahifani `select count(*) from events` kabi oddiy so'rov o'qiganda esa ko'rinish tekshiruvi (`HeapTupleSatisfiesMVCC`) har tuple uchun hint qo'yadi: committed tuple'larga `HEAP_XMIN_COMMITTED`, rollback qilinganlarga `HEAP_XMIN_INVALID`.
    - Hint bit'lar qo'yilguncha `hint` ustuni `none` bo'ladi, `truth` esa darhol to'g'ri. Shu farq hint'ning keshligini ko'rsatadi: haqiqat pg_xact'da, hint esa uning tuple ichidagi nusxasi.
  checklist:
    - "truth ustuni pg_xact_status(t_xmin::text::xid8) dan olinadi"
    - "Jadval o'qiladi va hint bit'lar tuple'larga tushadi"
    - "hint ustuni 40 ta committed va 10 ta aborted ko'rsatadi, none yo'q"
    - "hint har tuple uchun truth bilan mos keladi"
---

## Muammo

Kecha jadvalga 20 million qator yuklandi. Bugun ertalab birinchi analitik so'rov odatdagidan sekin ishladi va monitoring shu daqiqada disk yozuvi va WAL hajmi ko'tarilganini ko'rsatdi, holbuki so'rov faqat `SELECT count(*)`. Ikkinchi marta shu so'rov tez ishladi va yozuv yo'q. `EXPLAIN (ANALYZE, BUFFERS)` da `dirtied` hisoblagichi paydo bo'ladi: o'qish so'rovi sahifani iflos qilgan.

Boshqa savol: tuple'dagi `xmin = 664` tranzaksiya commit bo'lganini nimadan bilamiz? 664 shunchaki raqam. Har tuple uchun har so'rovda commit natijasini qayerdandir olish kerak, jadvalda esa milliardlab tuple bo'lishi mumkin. PostgreSQL bu muammoni ikki qatlam bilan hal qiladi: tranzaksiya natijasining markaziy jurnali `pg_xact` va natijaning tuple ichidagi keshi, hint bit'lar. Bu dars ikkalasini va ularni bog'laydigan xid'ni ochadi.

## Asosiy g'oya

### Xid: 32 bitli hisoblagich

Har yozuvchi tranzaksiyaga global hisoblagichdan xid beriladi (17-darsda ko'rdik: birinchi yozuvda, ketma-ket, butun klaster bo'yicha). Xid 32 bitli: 2^32, ya'ni 4 294 967 296 ta qiymat, keyin hisoblagich aylanib o'tadi (wraparound, 27-darsda). Aylanishga qaramay "kim oldin" degan savolga javob berish uchun xid'lar doira bo'yicha taqqoslanadi: ikki xid ayirmasi 32 bitli ishorali son sifatida olinadi, ya'ni har xid uchun 2 milliardtasi "o'tmish", 2 milliardtasi "kelajak". Shuning uchun 2 milliarddan eski xid mavjud bo'lib qolmasligi kerak: VACUUM eski tuple'larni muzlatadi (freeze, 32-darsda).

Uch xid maxsus: 0 yaroqsiz, 1 bootstrap (initdb yaratgan katalog qatorlarida), 2 muzlatilgan; oddiy xid'lar 3 dan boshlanadi. Tuple sarlavhasida `xmin` va `xmax` aynan shu 32 bitli xid'lar (9-dars). Funksiyalar esa 64 bitli `xid8` qaytaradi: u epoch (necha marta aylangani) va xid'dan iborat va o'rnatish umri davomida aylanmaydi. `xid8` ni `xid` ga cast bilan o'tkazish mumkin, teskarisi uchun epoch kerak, shuning uchun laboratoriyada `::text::xid8` yo'lidan foydalanamiz.

### pg_xact: tranzaksiya natijalari jurnali

Tranzaksiya yakunlanganda uning natijasi `pg_xact` (tarixiy nomi commit log, CLOG) ga yoziladi. Bu xid boshiga 2 bit:

| Bit'lar | Holat |
|---|---|
| `00` | in progress (hali tugamagan yoki crash bo'lgan) |
| `01` | committed |
| `10` | aborted |
| `11` | sub-committed (subtransaction tugagan, ota hali yo'q; 25-darsda) |

Bir bayt 4 ta xid holatini sig'diradi, 8 KB sahifa 32 768 ta. Faylning to'liq hajmi chegaralangan: VACUUM xid'larni muzlatgach pg_xact'ning eski qismi o'chiriladi, shuning uchun `autovacuum_freeze_max_age` default'i (200 million) ataylab past tanlangan: 200 000 000 xid uchun 50 000 000 bayt kerak. Tezlik uchun pg_xact SLRU keshida, shared memory'da turadi; hajmi `transaction_buffers` bilan beriladi (default 0: `shared_buffers`/512, ya'ni kamida 16, ko'pi bilan 1024 blok; server ishga tushganda belgilanadi). Bundan tashqari har backend oxirgi so'ralgan xid natijasini bitta elementli lokal keshda ushlaydi: kod izohiga ko'ra bulk insert'dan keyin jadvalni o'qiganda ketma-ket tuple'lar odatda bir xil xid'ga ega, shuning uchun bu kesh ko'p so'rovni yeydi.

Commit tartibi (soddalashtirilgan): avval commit yozuvi WAL'ga yoziladi (va `synchronous_commit` bo'lsa diskka flush qilinadi), keyin xid `pg_xact` da committed deb belgilanadi, keyin tranzaksiya ProcArray'dan chiqariladi, shundan keyingina yangi snapshot'lar uni tugagan deb ko'radi. Abort uchun WAL flush kerak emas: crash'dan keyin yozuvsiz tranzaksiya baribir aborted hisoblanadi. Crash paytida tugamagan tranzaksiya pg_xact'da `00` holatida qolishi mumkin, lekin u endi hech qaysi backend'da ishlamaydi, ya'ni "abort yoki crash" deb topiladi. `pg_xact_status()` shu mantiq bo'yicha ishlaydi: avval ProcArray, keyin pg_xact.

### Hint bit'lar: natijaning tuple ichidagi keshi

Ko'rinish tekshiruvi (20-dars) har tuple uchun xmin va xmax egalari qanday tugaganini bilishi kerak. Har gal ProcArray va pg_xact'ga murojaat qilish million tuple uchun qimmat. Shuning uchun natija aniq bo'lgach, uni tuple sarlavhasidagi `t_infomask` ga yozib qo'yamiz:

| Bit | Qiymat | Ma'no |
|---|---|---|
| `HEAP_XMIN_COMMITTED` | 0x0100 | xmin tranzaksiyasi commit bo'lgan |
| `HEAP_XMIN_INVALID` | 0x0200 | xmin tranzaksiyasi abort yoki crash |
| `HEAP_XMAX_COMMITTED` | 0x0400 | xmax tranzaksiyasi commit bo'lgan |
| `HEAP_XMAX_INVALID` | 0x0800 | xmax yo'q yoki abort (yangi tuple'da boshidan qo'yiladi) |

Ikkala xmin bit'i birga `HEAP_XMIN_FROZEN` ma'nosini beradi: tuple muzlatilgan, xmin hamma snapshot uchun committed.

Hint'ni birinchi bo'lib tuple'ni ko'rinish uchun tekshirgan har qanday jarayon qo'yadi: `SELECT`, `UPDATE`, `VACUUM`. Hint faqat keshi: haqiqat pg_xact'da va tuple hint'siz ham to'g'ri tekshiriladi, faqat sekinroq. Hint'ni qo'yish yozuv bo'lgani uchun sahifa iflos (dirty) bo'ladi. Shu muammo bobidagi savolning javobi: bulk load qilingan jadvalni birinchi o'qigan so'rov hamma sahifaga hint qo'yib, ularni yozishga majbur qiladi.

## Chuqurroq: hint bit qo'yish qoidalari

`heapam_visibility.c` da hint qo'yish bitta joyda, `SetHintBitsExt` orqali o'tadi, va shartlari bor:

- **Commit hint'i faqat commit yozuvi diskda bo'lgandagina.** Agar sahifa diskka commit yozuvidan oldin tushib, keyin server crash bo'lsa, sahifa "committed" der edi, WAL esa commit'ni bilmas edi. Shuning uchun kod tranzaksiyaning commit LSN'ini oladi va u hali flush qilinmagan, sahifaning LSN'i esa undan eski bo'lsa, hint'ni qo'ymaydi, keyingi tekshiruvga qoldiradi. Asinxron commit (`synchronous_commit = off`) uchun pg_xact sahifasida har 32 tranzaksiya guruhi uchun LSN eslab qolinadi, aynan shu interlock uchun. Vaqtinchalik va unlogged jadvallar crash'da baribir yo'qoladi, ularda bu tekshiruv kerak emas.
- **Abort hint'ini har doim qo'yish mumkin.**
- **Sahifa I/O jarayonida bo'lmasligi kerak.** REL_19_STABLE kodida hint qo'yish huquqi sahifa bo'yicha olinadi va sahifa yozilayotgan paytda berilmaydi (checksum yoki fayl tizimi buzilmasligi uchun). Huquq berilmasa, hint shunchaki qo'yilmaydi va keyingi o'qishga qoladi.
- **Recovery paytida hint WAL talab qiladigan sahifani iflos qilmaydi** (checksum yoki `wal_log_hints` yoqilgan bo'lsa: standby'da WAL yozilmaydi, hint esa sahifa chiqarilganda yo'qolishi mumkin).

Hint bitlarning o'zi uchun alohida WAL yozuvi yozilmaydi: ular qayta tiklanadigan ma'lumot. Lekin muhim istisno bor. Data checksums yoqilgan bo'lsa (PostgreSQL 19 hujjatiga ko'ra `initdb` da default'da yoqiladi) yoki `wal_log_hints = on` bo'lsa, sahifadagi birinchi hint o'zgarishi checkpoint'dan keyin sahifaning to'liq nusxasi (full page image, `XLOG_FPI_FOR_HINT`) sifatida WAL'ga yoziladi: aks holda yarim yozilgan sahifa checksum'ni buzar edi. Demak bulk load'dan keyingi birinchi `SELECT` ning narxi sahifa soniga ko'paytirilgan 8 KB WAL ham. `wal_log_hints` default'da `off`, lekin checksum yoqilgan bo'lsa u e'tiborga olinmaydi.

### xid va tashqi dunyo

`pg_xact_status(xid8)` tranzaksiya natijasini ilovaga ochadi. Standart foydalanish: COMMIT yuborilganda ulanish uzilsa, ilova oldindan saqlab qo'ygan xid bilan qayta ulanib holatini so'raydi. Natija `NULL` bo'lsa, xid pg_xact'dan allaqachon o'chirilgan (juda eski). Tayyorlangan (prepared) tranzaksiyalar `in progress` hisoblanadi. `track_commit_timestamp = on` bo'lsa, commit vaqti ham `pg_commit_ts` ga yoziladi (default'da o'chiq, server qayta ishga tushirilishini talab qiladi).

pg_xact keshida kutish `XactSLRU` va `XactBuffer` wait event'lari bilan ko'rinadi (91-darsda); `transaction_buffers` kichik bo'lib, ko'p eski tranzaksiya tekshirilsa, shu yerda tiqilish bo'lishi mumkin.

## Misol: xid, pg_xact va hint bit'larni ko'rish

Birinchi blok xid'ning lazy berilishini, `xid` va `xid8` farqini, bootstrap xid'ni ko'rsatadi.

```pg run
create table orders (id int, total int);

select pg_current_xact_id_if_assigned() is null as read_only_has_no_xid;

begin;
select pg_current_xact_id_if_assigned() is null as before_write;
insert into orders values (1, 100);
select pg_current_xact_id() as xid8_value,
       pg_current_xact_id()::xid as xid_value,
       (select xmin from orders) as row_xmin,
       pg_current_xact_id()::text::bigint >> 32 as epoch;
commit;

select pg_current_xact_id_if_assigned() is null as after_commit;
select count(*) as bootstrap_rows from pg_class where xmin::text = '1';
select pg_xact_status('5000000000'::xid8);
```

```text
 read_only_has_no_xid
----------------------
 t
(1 row)

 before_write
--------------
 t
(1 row)

 xid8_value | xid_value | row_xmin | epoch
------------+-----------+----------+-------
 663        | 663       | 663      | 0
(1 row)

 after_commit
--------------
 t
(1 row)

 bootstrap_rows
----------------
 194
(1 row)

ERROR: transaction ID 5000000000 is in the future
```

Yozishdan oldin xid yo'q (`before_write`). `INSERT` dan keyin `pg_current_xact_id()` 663 qaytaradi va qatorning `xmin` i aynan shu: tuple'ni yaratgan tranzaksiyaning xid'i. `xid8` va `xid` bir xil ko'rinadi, chunki epoch 0 (hisoblagich hali aylanmagan). Commit'dan keyin yangi tranzaksiya xid olmagan. `pg_class` ning 194 ta qatori `xmin = 1` bilan turibdi: bu initdb (bootstrap) yaratgan katalog qatorlari. Kelajakdagi xid so'ralsa, funksiya "in the future" xatosini beradi.

Ikkinchi blok `pg_xact_status` ni uchala holatda ko'rsatadi. Rollback qilingan tranzaksiyaning xid'ini yo'qotmaslik uchun sequence ishlatamiz: sequence rollback qilinmaydi (17-dars).

```pg run
create sequence seen_xid;
create table orders (id int, total int);

begin;
insert into orders values (1, 10);
select setval('seen_xid', pg_current_xact_id()::text::bigint) as xid;
commit;
select pg_xact_status(currval('seen_xid')::text::xid8) as after_commit;

begin;
insert into orders values (2, 20);
select setval('seen_xid', pg_current_xact_id()::text::bigint) as xid;
select pg_xact_status(currval('seen_xid')::text::xid8) as inside_tx;
rollback;
select pg_xact_status(currval('seen_xid')::text::xid8) as after_rollback;

select name, setting, unit, context
from pg_settings
where name in ('transaction_buffers', 'autovacuum_freeze_max_age', 'track_commit_timestamp')
order by name;
```

```text
 xid
-----
 664
(1 row)

 after_commit
--------------
 committed
(1 row)

 xid
-----
 665
(1 row)

 inside_tx
-------------
 in progress
(1 row)

 after_rollback
----------------
 aborted
(1 row)

 name                      | setting   | unit | context
---------------------------+-----------+------+------------
 autovacuum_freeze_max_age | 200000000 | NULL | postmaster
 track_commit_timestamp    | off       | NULL | postmaster
 transaction_buffers       | 32        | 8kB  | postmaster
(3 rows)
```

Commit bo'lgandan keyin `committed`, tranzaksiya ichida `in progress`, rollback'dan keyin `aborted`. Sozlamalar: `transaction_buffers` = 32 blok (8 KB), ya'ni 256 KB: `shared_buffers` 128 MB bo'lgani uchun 128 MB / 512 = 256 KB. `autovacuum_freeze_max_age` = 200 000 000, `track_commit_timestamp` o'chiq.

Uchinchi blok hint bit'larni ko'rsatadi. `heap_page_items` sahifani to'g'ridan-to'g'ri o'qiydi va tuple'larni ko'rinish uchun tekshirmaydi, shuning uchun u hint qo'ymaydi. Keyin oddiy `SELECT` ularni qo'yadi.

```pg run
create extension pageinspect;
create table ev (id int, payload text);
insert into ev select g, 'e' || g from generate_series(1, 5) g;
begin;
insert into ev values (100, 'rolled back');
rollback;

select lp, t_xmin,
       (select raw_flags from heap_tuple_infomask_flags(t_infomask, t_infomask2)) as flags
from heap_page_items(get_raw_page('ev', 0)) order by lp;

select count(*) from ev;

select lp, t_xmin,
       (select raw_flags from heap_tuple_infomask_flags(t_infomask, t_infomask2)) as flags
from heap_page_items(get_raw_page('ev', 0)) order by lp;
```

```text
 lp | t_xmin | flags
----+--------+--------------------------------------
 1  | 664    | {HEAP_HASVARWIDTH,HEAP_XMAX_INVALID}
 2  | 664    | {HEAP_HASVARWIDTH,HEAP_XMAX_INVALID}
 3  | 664    | {HEAP_HASVARWIDTH,HEAP_XMAX_INVALID}
 4  | 664    | {HEAP_HASVARWIDTH,HEAP_XMAX_INVALID}
 5  | 664    | {HEAP_HASVARWIDTH,HEAP_XMAX_INVALID}
 6  | 665    | {HEAP_HASVARWIDTH,HEAP_XMAX_INVALID}
(6 rows)

 count
-------
 5
(1 row)

 lp | t_xmin | flags
----+--------+----------------------------------------------------------
 1  | 664    | {HEAP_HASVARWIDTH,HEAP_XMIN_COMMITTED,HEAP_XMAX_INVALID}
 2  | 664    | {HEAP_HASVARWIDTH,HEAP_XMIN_COMMITTED,HEAP_XMAX_INVALID}
 3  | 664    | {HEAP_HASVARWIDTH,HEAP_XMIN_COMMITTED,HEAP_XMAX_INVALID}
 4  | 664    | {HEAP_HASVARWIDTH,HEAP_XMIN_COMMITTED,HEAP_XMAX_INVALID}
 5  | 664    | {HEAP_HASVARWIDTH,HEAP_XMIN_COMMITTED,HEAP_XMAX_INVALID}
 6  | 665    | {HEAP_HASVARWIDTH,HEAP_XMIN_INVALID,HEAP_XMAX_INVALID}
(6 rows)
```

Birinchi jadvalda hech bir tuple'da `HEAP_XMIN_COMMITTED` yo'q, faqat `HEAP_XMAX_INVALID` (u tuple yaratilganda qo'yiladi). Beshta qator xid 664 niki, oltinchisi 665 (rollback qilingan). `SELECT count(*)` dan keyin beshta committed tuple'da `HEAP_XMIN_COMMITTED` paydo bo'ldi, rollback qilinganda esa `HEAP_XMIN_INVALID`. Bu oltinchi tuple diskda qolgan, lekin hint endi uni "hech kimga ko'rinmaydi" deb belgilaydi.

To'rtinchi blok "SELECT yozadi" ni sonlar bilan isbotlaydi. `pg_buffercache` dan jadvalning iflos sahifalarini sanaymiz: avval `CHECKPOINT` hamma sahifani tozalaydi, so'ng bitta `SELECT`.

```pg run
create extension pg_buffercache;
create table x2 (id int, payload text);
insert into x2 select g, 'e' || g from generate_series(1, 1000) g;
checkpoint;

create temp table mark as select pg_current_wal_insert_lsn() as lsn;

select count(*) filter (where isdirty) as dirty_pages, count(*) as cached_pages
from pg_buffercache
where relfilenode = pg_relation_filenode('x2') and relforknumber = 0
  and reldatabase = (select oid from pg_database where datname = current_database());

select count(*) from x2;

select count(*) filter (where isdirty) as dirty_pages, count(*) as cached_pages
from pg_buffercache
where relfilenode = pg_relation_filenode('x2') and relforknumber = 0
  and reldatabase = (select oid from pg_database where datname = current_database());

select pg_current_wal_insert_lsn() > lsn as select_wrote_wal from mark;
show data_checksums;
```

```text
 dirty_pages | cached_pages
-------------+--------------
 0           | 6
(1 row)

 count
-------
 1000
(1 row)

 dirty_pages | cached_pages
-------------+--------------
 6           | 6
(1 row)

 select_wrote_wal
------------------
 t
(1 row)

 data_checksums
----------------
 on
(1 row)
```

Checkpoint'dan keyin jadvalning 6 sahifasi keshda va birortasi ham iflos emas. Bitta `SELECT count(*)` dan keyin 6 tasi ham iflos: so'rov faqat o'qidi, lekin har tuple'ga hint qo'ydi. `select_wrote_wal` = `t`: WAL oldinga siljidi, chunki `data_checksums` yoqilgan va har sahifaning birinchi hint o'zgarishi full page image yozdi. Ya'ni `SELECT` ning narxi ham disk yozuvi, ham WAL.

Beshinchi blok hint'ni VACUUM va `VACUUM FREEZE` bilan ko'rsatadi. Oddiy `VACUUM` ham hint qo'yadi; `FREEZE` esa hint'larni "frozen" kombinatsiyasiga aylantiradi.

```pg run
create extension pageinspect;
create table ev (id int, payload text);
insert into ev select g, 'e' || g from generate_series(1, 100) g;

select count(*) filter (where t_infomask & 256 <> 0) as xmin_committed
from heap_page_items(get_raw_page('ev', 0));

vacuum ev;

select count(*) filter (where t_infomask & 256 <> 0) as xmin_committed
from heap_page_items(get_raw_page('ev', 0));

vacuum (freeze) ev;

select lp, t_xmin,
       (select combined_flags from heap_tuple_infomask_flags(t_infomask, t_infomask2)) as combined,
       (select raw_flags from heap_tuple_infomask_flags(t_infomask, t_infomask2)) as raw
from heap_page_items(get_raw_page('ev', 0)) order by lp limit 2;
```

```text
 xmin_committed
----------------
 0
(1 row)

 xmin_committed
----------------
 100
(1 row)

 lp | t_xmin | combined           | raw
----+--------+--------------------+----------------------------------------------------------------------------
 1  | 664    | {HEAP_XMIN_FROZEN} | {HEAP_HASVARWIDTH,HEAP_XMIN_COMMITTED,HEAP_XMIN_INVALID,HEAP_XMAX_INVALID}
 2  | 664    | {HEAP_XMIN_FROZEN} | {HEAP_HASVARWIDTH,HEAP_XMIN_COMMITTED,HEAP_XMIN_INVALID,HEAP_XMAX_INVALID}
(2 rows)
```

Hech kim o'qimagan jadvalda committed hint 0 ta. `VACUUM` sahifani bir marta o'tib, 100 ta hint qo'yadi, shundan keyin ilova so'rovlari sahifani iflos qilmaydi. `VACUUM (FREEZE)` dan keyin `combined_flags` da `HEAP_XMIN_FROZEN` bor, `raw_flags` da esa `HEAP_XMIN_COMMITTED` va `HEAP_XMIN_INVALID` ikkalasi. `t_xmin` ustuni esa o'sha 664 qolgan: muzlatish xid'ni o'chirmaydi, uni tekshirmaslikni belgilaydi (32-darsda).

### Mashq: hint va haqiqiy holat

Starter `events` sahifasidagi har tuple uchun hint holatini beradi, lekin `truth` ustuni bo'sh va hint'lar hali qo'yilmagan. Vazifa: `truth` ni `pg_xact_status` bilan to'ldiring va hint'lar tushishi uchun jadvalni o'qing.

```pg run
create extension pageinspect;
create table events (id int, payload text);
insert into events select g, 'e' || g from generate_series(1, 40) g;
begin;
insert into events select g, 'rolled back' from generate_series(41, 50) g;
rollback;

create view answer as
select lp,
       t_xmin as xmin,
       case when t_infomask & 256 <> 0 then 'committed'
            when t_infomask & 512 <> 0 then 'aborted'
            else 'none' end as hint,
       null::text as truth
from heap_page_items(get_raw_page('events', 0));

select hint, count(*) from answer group by hint order by hint;
```

```pg test
select 'answer view 50 ta tuple qaytaradi' as test,
       (select count(*) from answer) = 50 as ok;
select 'truth pg_xact_status bilan to''ldirilgan' as test,
       (select count(*) from answer where truth is distinct from pg_xact_status(xmin::text::xid8)) = 0 as ok;
select 'rollback qilingan 10 ta tuple aborted' as test,
       (select count(*) from answer where truth = 'aborted') = 10 as ok;
select 'hech bir tuple none hint bilan qolmagan' as test,
       (select count(*) from answer where hint = 'none') = 0 as ok;
select 'hint har tuple uchun truth bilan mos' as test,
       (select count(*) from answer where hint is distinct from truth) = 0 as ok;
```

## Qachon qo'llamaslik kerak

- **Hint bit'larni "o'chirib" bo'lmaydi va kerak ham emas.** Ular sozlama emas, mexanizm. Yagona muhim sozlama `wal_log_hints`, uni faqat checksum yoqilmagan klasterda "agar checksum yoqsak WAL qancha o'sadi" degan sinov uchun qo'yish mantiqli.
- **Bulk load'dan keyin "SELECT sekin" bo'lsa, buni xato deb o'ylamang.** Bu yagona narx: har sahifa bir marta iflos bo'ladi. Uni ilova so'rovlari emas, yuklashdan keyingi `VACUUM` (yoki `ANALYZE` bilan birga) to'laydigan qilish yaxshiroq. Joriy (sub)tranzaksiyada yaratilgan yoki `TRUNCATE` qilingan jadvalga `COPY ... FREEZE` tuple'larni darhol muzlatilgan holda yozadi, lekin u cheklovli: ochiq kursor va eski snapshot bo'lmasligi kerak, partitsiyalangan jadvalga ishlamaydi va ma'lumot boshqa sessiyalarga MVCC qoidalarisiz darhol ko'rinadi.
- **`pg_xact_status` ni nazorat vositasi sifatida ishlatmang.** U "commit bo'ldimi" degan savolga ulanish uzilgan holatda javob beradi, ammo xid tarixiy qiymat: u yetarlicha yangi bo'lsa ishlaydi, eski bo'lsa `NULL` qaytadi. Idempotent operatsiyalar (unique kalit, idempotency key) ishonchliroq.
- **Xid tartibi tranzaksiya boshlanish tartibi emas.** Xid birinchi yozuvda beriladi, shuning uchun uzoq o'qib, keyin yozgan tranzaksiya yaqinda boshlangan, lekin erta yozgandan katta xid oladi.
- **Raqamlar bo'yicha vaqt qurmang.** Xid vaqt emas. Commit vaqti kerak bo'lsa `track_commit_timestamp` va `pg_xact_commit_timestamp()`, lekin bu qo'shimcha xarajat va qayta ishga tushirish talab qiladi.

## Production'da

- Katta yuklashdan keyin `VACUUM (ANALYZE)` ni rejalashtiring: hint bit'lar, visibility map va statistika bir o'tishda tayyor bo'ladi (12-darsda visibility map). Aks holda birinchi foydalanuvchi so'rovlari yozuv bilan sekinlashadi.
- Yozuv va WAL'ning o'qish so'rovlaridan ko'tarilishini `EXPLAIN (ANALYZE, BUFFERS)` dagi `dirtied` hisoblagichi va `pg_stat_statements` ustunlari (`shared_blks_dirtied`, `wal_fpi`) ko'rsatadi (64-darsda).
- Xid sarfini `pg_current_xact_id_if_assigned()` va `age(datfrozenxid)` bilan kuzating: xid'ni faqat yozuvchi tranzaksiyalar yeydi (17-dars), muzlatish esa 27 va 32-darslarda.
- pg_xact hajmi va `XactSLRU` kutishlari faqat xid juda eski bo'lganda ahamiyatli: muammoning asl sababi odatda uzoq tranzaksiya yoki muzlatilmagan eski xid'lar (28-dars).
- Ulanish `COMMIT` paytida uzilsa, ilova xid'ni oldindan saqlab olsa, `pg_xact_status()` bilan natijani aniqlash mumkin.

## Xulosa

- Xid 32 bitli global hisoblagich, yozuvda lazy beriladi va doira bo'yicha taqqoslanadi; funksiyalar epoch'li 64 bitli `xid8` qaytaradi. 0, 1 va 2 maxsus qiymatlar.
- `pg_xact` har xid uchun 2 bit saqlaydi: in progress, committed, aborted, sub-committed. U SLRU keshida turadi, hajmi VACUUM muzlatishi bilan chegaralanadi, crash bo'lgan tranzaksiya "ProcArray'da yo'q va committed emas" degan qoida bilan aborted hisoblanadi.
- Tekshiruv tartibi qat'iy: avval ProcArray (snapshot), keyin pg_xact, chunki commit pg_xact'ga ProcArray'dan chiqishdan oldin yoziladi.
- Hint bit'lar (`HEAP_XMIN_COMMITTED`, `HEAP_XMIN_INVALID`, `HEAP_XMAX_COMMITTED`, `HEAP_XMAX_INVALID`) natijaning tuple ichidagi keshi. Ularni birinchi o'quvchi qo'yadi, shuning uchun `SELECT` ham sahifani iflos qiladi; checksum yoqilgan bo'lsa u WAL ham yozadi.
- Commit hint'i commit yozuvi flush bo'lmaguncha qo'yilmaydi, abort hint'i esa har doim. `VACUUM` hint'larni oldindan qo'yib, ilova so'rovlarini yozuvdan xalos qiladi; `VACUUM (FREEZE)` ularni frozen holatiga o'tkazadi.
- Keyingi dars: snapshot. `xmin`, `xmax` va `xip` ro'yxati ko'rinishni qanday hal qiladi va `pg_current_snapshot()` nimani ko'rsatadi.
