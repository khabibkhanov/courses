---
n: 77
slug: durability
title: "Durability trade-off'lar: fsync, synchronous_commit va group commit"
summary: "COMMIT qaytishidan oldin server o'z WAL yozuvlarini diskka flush qiladi: bu durability narxi. synchronous_commit = off bu kutishni olib tashlaydi: tezlik oshadi, lekin oxirgi bir necha tranzaksiya yo'qolishi mumkin (ma'lumot buzilmaydi). fsync = off esa butun klasterni buzishi mumkin. Group commit bir flush bilan ko'p commit'ni qamrab oladi, commit_delay uni kuchaytiradi. Laboratoriyada flush va insert LSN orasidagi bo'shliq, DDL'ning majburiy sinxron commit'i va SET LOCAL ko'rsatiladi."
duration: 55
sources:
  - id: pg-async-commit
    note: "Asynchronous Commit bo'limi: async commit ma'lumot yo'qolishi xavfini beradi, buzilish xavfini emas; xavf oynasi wal_writer_delay'ning 3 baravarigacha; DROP TABLE kabi buyruqlar va 2PC doim sinxron; commit rejimi tranzaksiya bo'yicha tanlanadi; fsync = off bilan farqi; commit_delay async commit paytida e'tiborga olinmaydi"
  - id: pg-wal-reliability
    note: "Reliability bo'limi: OS buffer cache, disk controller va disk cache'lari, write-back kesh quvvat uzilishida ma'lumotni yo'qotishi, BBU, kesh'ni o'chirish yo'llari; WAL Internals bo'limi: XLogInsertRecord va XLogFlush, commit_delay uchun group commit tavsifi va pg_test_fsync tavsiyasi"
  - id: pg-wal-settings
    note: "Server sozlamalari (config.sgml): fsync, synchronous_commit qiymatlari va ta'siri, wal_sync_method qiymatlari (Linux'da default fdatasync), commit_delay (default 0 mikrosekund) va commit_siblings (default 5), wal_writer_delay va wal_writer_flush_after (default 1MB), full_page_writes; pg_test_fsync hujjati"
quiz:
  - q: "Ilova to'lov yozuvlarini bir qatorli INSERT'lar bilan kiritadi va har COMMIT disk flush'ini kutadi. Jarayonda synchronous_commit = off qo'yildi. Server OS crash bo'ldi. Nima kutiladi?"
    options:
      - "Klaster buzilgan holatda qoladi va uni ko'tarish uchun pg_resetwal kerak bo'ladi"
      - "Hech narsa yo'qolmaydi, chunki WAL yozuvlari commit paytida baribir yoziladi"
      - "Commit qilingan hamma tranzaksiyalar yo'qoladi: ular WAL'ga yozilmagan"
      - "Klaster izchil qoladi, ammo eng oxirgi bir necha commit yo'qolishi mumkin"
    answer: 3
    explain: "Async commit faqat commit'ning flush'ini kutishni olib tashlaydi, WAL yozuvlari baribir yoziladi va WAL writer ularni tez orada flush qiladi. Crash'da recovery oxirgi flush qilingan yozuvgacha tiklaydi: holat izchil, lekin eng oxirgi tranzaksiyalar (xavf oynasi wal_writer_delay'ning 3 baravarigacha) yo'qolishi mumkin. Buzilish xavfi fsync = off bilan bog'liq, bu rejim bilan emas."
  - q: "Quyidagilardan qaysi biri fsync = off bilan synchronous_commit = off orasidagi asosiy farqni to'g'ri aytadi?"
    options:
      - "Farqi yo'q: ikkalasi ham oxirgi tranzaksiyalarni yo'qotadi, boshqa xavf yo'q"
      - "Birinchisi klasterni buzishi mumkin, ikkinchisi oxirgi commit'larni yo'qotadi"
      - "fsync = off tranzaksiya darajasida, synchronous_commit = off esa serverga qo'yiladi"
      - "synchronous_commit = off klasterni buzishi mumkin, fsync = off commit'ni yo'qotadi"
    answer: 1
    explain: "fsync = off butun serverda sinxronlash mantig'ini o'chiradi: WAL qoidasi ham, checkpoint tartibi ham kafolatsiz, shuning uchun OS yoki quvvat crash'i ma'lumotni buzishi mumkin. synchronous_commit = off WAL tartibini saqlaydi va faqat commit javobini flush'dan oldin qaytaradi. Birinchisini faqat postgresql.conf'da o'zgartirasiz, ikkinchisini tranzaksiya bo'yicha ham."
  - q: "Bitta sessiyada async commit yoqilgan va WAL hali flush qilinmagan. Keyin shu sessiyada DROP TABLE bajariladi. Flush qilinmagan WAL bilan nima bo'ladi?"
    options:
      - "DROP TABLE commit'i sinxron bo'ladi va undan oldingi WAL ham flush qilinadi"
      - "DROP TABLE ham async commit bo'ladi: sessiya sozlamasi DDL'ga ham amal qiladi"
      - "DROP TABLE xato beradi: flush qilinmagan WAL bor paytda DDL taqiqlanadi"
      - "DROP TABLE yozuvi alohida flush bo'ladi, oldingilari WAL writer'ga qoladi"
    answer: 0
    explain: "Hujjatga ko'ra DROP TABLE kabi buyruqlar synchronous_commit'dan qat'i nazar sinxron commit qilinadi (xact.c'da fayllarni o'chiradigan commit majburan sinxron bo'ladi). Flush WAL'ni ketma-ket tushiradi: bu commit yozuvigacha hamma oldingi yozuvlar, shu jumladan avvalgi async commit'lar ham, diskka tushadi. Laboratoriyada shuni ko'rdik."
  - q: "commit_delay = 10000 (10 ms) qo'yildi, lekin server o'zi bo'sh va bir vaqtda bitta tranzaksiya ishlaydi. Qanday natija kutiladi?"
    options:
      - "Har bir commit 10 ms sekinlashadi, sheriksiz ham kutiladi"
      - "Server ishga tushmaydi, chunki commit_delay qiymati 1000 dan osha olmaydi"
      - "Kechikish bo'lmaydi: faol tranzaksiyalar commit_siblings dan kam"
      - "Commit'lar asinxron bo'lib qoladi va 10 ms ichida fonda flush qilinadi"
    answer: 2
    explain: "Server commit_delay kutishini faqat hozir kamida commit_siblings boshqa faol tranzaksiya bo'lsa bajaradi, aks holda kutish behuda ketardi. Shuningdek fsync o'chiq bo'lsa ham, async commit paytida ham kutilmaydi. Bo'sh serverda commit_delay ta'sirsiz. Haddan katta qiymat esa band serverda latency'ni oshiradi."
  - q: "Production'da flush vaqti o'rtacha 2000 mikrosekund (pg_test_fsync, bitta 8kB yozuvdan keyin). commit_delay uchun hujjat tavsiya qiladigan boshlang'ich nuqta qaysi?"
    options:
      - "0 qoldirish: group commit baribir ishlaydi, o'lchashning hojati yo'q"
      - "2000 mikrosekund: to'liq flush vaqti, keyin uni 5 baravargacha oshirish"
      - "100 mikrosekund: flush vaqtidan qat'i nazar bundan oshirmaslik kerak"
      - "1000 mikrosekund (flush'ning yarmi), keyin yuklamada o'lchash"
    answer: 3
    explain: "wal.sgml'ga ko'ra pg_test_fsync bergan bitta 8kB yozuvdan keyingi flush o'rtacha vaqtining yarmi ko'pincha eng samarali commit_delay, lekin bu faqat boshlang'ich nuqta: uni vakillik qiluvchi yuklamada sinash kerak, chunki juda katta qiymat latency'ni oshirib, umumiy throughput'ni ham pasaytirishi mumkin. Nol bo'lganda ham group commit bir darajada bo'ladi."
  - q: "Mijoz 'DB tez ishlasin, fsync = off qo'yaylik, chunki SSD'ning o'zi ham tez' deydi. Eng to'g'ri javob qaysi?"
    options:
      - "Qo'ying: SSD juda tez bo'lgani uchun flush'siz ham hech narsa yo'qolmaydi"
      - "Qo'ymang: tezlik kerak bo'lsa, synchronous_commit = off ni ko'ring"
      - "Qo'ying, lekin full_page_writes yoqiq qolsin: buzilishdan shu himoya qiladi"
      - "Qo'ying, lekin wal_sync_method = open_sync qilib, flush'ni OS'ga topshiring"
    answer: 1
    explain: "Hujjat: yuqori sifatli apparat o'zi fsync'ni o'chirishga yetarli asos emas. fsync = off faqat ma'lumotni qayta yaratish oson bo'lgan holatlarga mos: yangi klasterni zaxiradan yuklash, keyin tashlab yuboriladigan klaster, tez-tez qayta yaratiladigan faqat o'qiladigan klon. Ko'p holatda ahamiyatsiz tranzaksiyalar uchun async commit (synchronous_commit = off) fsync = off'ning ko'p foydasini buzilish xavfisiz beradi."
task:
  title: "To'lov sinxron, log async"
  prompt: |
    Boshlang'ich kod sessiyani `synchronous_commit = off` rejimida ishlatadi (ilova logi uchun maqbul) va ikkita yozuv kiritadi: `payment` (kritik to'lov) va `log` (ahamiyatsiz yozuv). Har commit'dan keyin `marks` jadvaliga flush qilinmagan WAL baytlari (`insert` va `flush` LSN farqi) yoziladi.

    Hozir ikkala commit async, shuning uchun `payment` commit'idan keyin ham flush qilinmagan WAL qoladi. To'g'rilang: faqat `payment` tranzaksiyasi sinxron commit bo'lsin (qolgan sessiya `off` da qolsin, o'zgarish faqat shu tranzaksiyaga tegsin), `log` esa async qolsin.

    Tekshiruv: `payment` mark'i 0 bo'lishi (hammasi flush qilingan), `log` mark'i noldan katta bo'lishi, sessiyaning oxirgi `synchronous_commit` qiymati `off` bo'lishi kerak.
  lang: sql
  starter: |
    create table events (id serial primary key, msg text);
    create table marks (step text, unflushed numeric);
    set synchronous_commit = off;

    insert into events (msg) values ('payment');
    insert into marks select 'payment', pg_current_wal_insert_lsn() - pg_current_wal_flush_lsn();

    insert into events (msg) values ('log');
    insert into marks select 'log', pg_current_wal_insert_lsn() - pg_current_wal_flush_lsn();

    select step, unflushed = 0 as fully_flushed from marks order by step;
  solution: |
    create table events (id serial primary key, msg text);
    create table marks (step text, unflushed numeric);
    set synchronous_commit = off;

    begin;
    set local synchronous_commit = on;
    insert into events (msg) values ('payment');
    commit;
    insert into marks select 'payment', pg_current_wal_insert_lsn() - pg_current_wal_flush_lsn();

    insert into events (msg) values ('log');
    insert into marks select 'log', pg_current_wal_insert_lsn() - pg_current_wal_flush_lsn();

    select step, unflushed = 0 as fully_flushed from marks order by step;
  solutionNotes: |
    - `SET LOCAL synchronous_commit = on` faqat joriy tranzaksiya oxirigacha amal qiladi. Commit rejimini commit boshlanganda amaldagi qiymat belgilaydi, shuning uchun `payment` commit'i sinxron, keyingi `log` esa yana sessiya qiymati (`off`) bilan o'tadi.
    - `payment` commit'i oxirgi flush'ni kutgani uchun uning mark'i 0. `log` commit'i kutmaydi, shuning uchun uning yozuvlari (INSERT va commit) hali flush qilinmagan: farq noldan katta.
    - Oddiy `set synchronous_commit = on` (LOCAL'siz) ham to'lovni sinxron qilardi, lekin keyin `off` ni qayta qo'yishni unutsangiz butun sessiya sekinlashadi yoki aksincha xavfli bo'ladi. `SET LOCAL` aynan tranzaksiya doirasini cheklaydi.
    - Lab'da `fsync` o'chiq (PGlite), shuning uchun flush ma'nosi LSN holati bilan ko'rinadi: `pg_current_wal_flush_lsn()` yozuv oxiriga yetganmi yoki yo'q.
  checklist:
    - "payment commit'idan keyingi flush qilinmagan WAL 0"
    - "log commit'i async qoladi (flush qilinmagan WAL noldan katta)"
    - "Sinxron rejim SET LOCAL bilan, faqat bitta tranzaksiyada"
    - "Sessiyaning synchronous_commit qiymati off qoladi"
---

## Muammo

To'lov servisi kuniga o'n millionlab kichik tranzaksiya yozadi: `INSERT INTO payments ...`, `COMMIT`. Profil oddiy: har COMMIT diskka WAL flush'ini kutadi: bu eng sekin qadam. Jamoadan biri aytadi: "`fsync = off` qo'yaylik, ancha tez bo'ladi". Boshqasi: "`synchronous_commit = off` yetadi". Uchinchisi: "SSD tez, shunday ham ketadi".

Hammasi to'g'ri ko'rinadi, lekin ularning oqibatlari butunlay boshqa. Biri ma'lumotni buzishi mumkin, biri esa faqat oxirgi bir necha tranzaksiyani yo'qotishi mumkin. Bu dars aynan shu farqni, WAL flush'i qayerda kutilishini va ko'p tranzaksiya bitta flush'ni qanday bo'lishishini ko'rsatadi. 73-76-darslardagi WAL, checkpoint va recovery bilimiga tayanamiz.

## Asosiy g'oya

### COMMIT nimani kutadi

73-darsdan: WAL yozuvi avval WAL buffer'ga tushadi (insert pozitsiyasi), keyin OS'ga yoziladi (write), keyin diskka flush qilinadi (flush pozitsiyasi). Tranzaksiya commit qilinganda server commit yozuvini WAL'ga yozadi va odatda `XLogFlush` ni chaqiradi: WAL shu commit yozuvining oxirigacha diskka tushguncha kutadi. Faqat shundan keyingina mijozga "COMMIT" qaytadi. Shu sabab commit qilingan tranzaksiya crash'dan keyin ham saqlanadi: recovery uni flush qilingan WAL'dan qayta o'ynaydi (76-dars).

Hujjat bu kutishni yo'qotishning asosiy qismi deb ataydi: qisqa tranzaksiyalar uchun flush umumiy vaqtning katta ulushi. Shuning uchun durability'ni sozlash deganda asosan shu kutishni boshqarish tushuniladi.

### synchronous_commit: nima kutiladi

`synchronous_commit` javob qaytarishdan oldin WAL qayta ishlashining qaysi qismi tugashi kerakligini belgilaydi. Qiymatlar: `on` (default), `off`, `local`, `remote_write`, `remote_apply`. Standby yo'q bo'lsa (`synchronous_standby_names` bo'sh) faqat ikki ma'no bor: `on` (va unga teng `local`, `remote_*`) lokal flush'ni kutadi, `off` esa kutmaydi. Standby bilan `remote_*` qiymatlari qo'shimcha kutish qo'shadi, ularni sinxron replikatsiya darsida ko'ramiz (84-darsda batafsil).

Muhim xususiyat: bu parametrni istalgan vaqt o'zgartirish mumkin va har tranzaksiyaning rejimini commit boshlangan paytdagi qiymat belgilaydi. Demak bir serverda ayni vaqtda sinxron va asinxron tranzaksiyalar yashashi mumkin: to'lov sinxron, ilova logi asinxron.

### Async commit: nima yo'qoladi

`synchronous_commit = off` bilan commit yozuvi WAL buffer'ga tushgach, server darhol mijozga muvaffaqiyat qaytaradi. Flush'ni keyinroq WAL writer jarayoni bajaradi (u har `wal_writer_delay` millisekundda, default 200 ms, ishlaydi). Hujjat xavf oynasining maksimal uzunligini `wal_writer_delay` ning uch baravari deb beradi, chunki WAL writer band paytda to'liq sahifalarni yozishni afzal ko'radi.

Shu oynada server crash bo'lsa, o'sha tranzaksiyalar yo'qoladi. Lekin bu faqat yo'qotish, buzilish emas: recovery oxirgi flush qilingan WAL yozuvigacha o'ynaydi va holat izchil bo'ladi. Tranzaksiyalar commit tartibida qayta o'ynalgani uchun "B tranzaksiya A ning natijasiga tayangan bo'lsa, A yo'qolib B qolishi mumkin emas". Natija: holat shu tranzaksiyalar toza abort bo'lganidek. Immediate rejimdagi to'xtatish crash'ga teng, u ham flush qilinmagan async commit'larni yo'qotadi.

Ikki istisno bor. DROP TABLE kabi buyruqlar (fayllarni o'chiradigan commit) va ikki fazali commit (`PREPARE TRANSACTION`) `synchronous_commit` dan qat'i nazar sinxron: aks holda fayl tizimi va mantiqiy holat o'rtasida nomuvofiqlik bo'lar edi. Shuningdek tranzaksiya WAL yozmagan bo'lsa (faqat o'qigan), flush kerak emas.

### fsync = off boshqa narsa

`fsync = off` butun serverda diskka sinxronlash mantig'ini o'chiradi. Tranzaksiya commit'i ham, checkpoint ham fayllarni `fsync` qilmaydi. WAL qoidasi (73-dars) kafolatsiz qoladi: sahifa WAL'dan oldin diskka tushgan bo'lishi, WAL esa yo'q bo'lishi mumkin. OS crash'i yoki quvvat uzilishida hujjat "ixtiyoriy darajada yomon buzilish" ni ogohlantiradi. Faqat ma'lumotni osonlik bilan qayta yaratish mumkin bo'lgan holatlar (zaxiradan yangi klasterni yuklash, keyin tashlab yuboriladigan klaster, tez-tez qayta yaratiladigan klon) xavfsiz deb sanaladi. Hujjat shuni ham aytadi: yuqori sifatli apparatning o'zi `fsync = off` uchun yetarli asos emas.

Taqqoslash: async commit odatda `fsync = off` ning foydasining ko'p qismini buzilish xavfisiz beradi. Yo'qotish hajmi va xavf turi shunday ajraladi:

| Rejim | Tezlik | Yo'qotish xavfi | Buzilish xavfi |
|---|---|---|---|
| `on` (default) | Eng sekin | Yo'q | Yo'q |
| `synchronous_commit = off` | Tez | Oxirgi tranzaksiyalar (3 x `wal_writer_delay` gacha) | Yo'q |
| `fsync = off` | Eng tez | Katta | OS crash'ida bor |

### Group commit

Bitta flush'ni bir nechta tranzaksiya bo'lishishi mumkin. Agar A flush qilayotgan paytda B va C ham commit'ga yetsa, ular A ning flush'i tugashini kutib, keyingi flush'da hammasi birgalikda diskka tushadi: bitta I/O uch commit'ga xizmat qiladi. Bu group commit. Hujjatga ko'ra `commit_delay = 0` bo'lganda ham shunday shakl bor: har guruh oldingi flush davom etayotgan oynada commit'ga yetgan sessiyalardan iborat. Mijozlar soni ko'paygan sari bu ta'sir kuchayadi.

## Chuqurroq: commit_delay, qurilma va full_page_writes

### commit_delay va commit_siblings

`commit_delay` flush boshlanishidan oldin mikrosekundlarda kechikish qo'shadi, shunda ko'proq tranzaksiya guruhga qo'shiladi: birinchi tayyor jarayon (guruh lideri) shu intervalcha kutadi, keyingilar esa liderning flush'i tugashini kutadi. Default 0 (kechikishsiz). Kechikish faqat hozir kamida `commit_siblings` (default 5) boshqa faol tranzaksiya bo'lsa bajariladi, aks holda kutish behuda ketardi. Manba kodida (`XLogFlush` atrofida) shart shunday: `CommitDelay > 0`, `fsync` yoqilgan va `MinimumActiveBackends(CommitSiblings)`. Shuning uchun `fsync = off` yoki async commit paytida `commit_delay` ishlamaydi.

`commit_delay` async commit emas: u hali sinxron commit, faqat flush'dan oldin kutadi. Qiymatni tanlash uchun hujjat `pg_test_fsync` dasturini tavsiya etadi: u har `wal_sync_method` uchun fayl sinxronlash o'rtacha vaqtini mikrosekundlarda o'lchaydi. Bitta 8kB yozuvdan keyingi flush o'rtacha vaqtining yarmi ko'pincha eng yaxshi boshlang'ich qiymat, lekin uni vakillik qiluvchi yuklamada sinash shart: haddan katta `commit_delay` latency'ni shunchalik oshirishi mumkinki, umumiy throughput ham tushadi. Agar katta yuklamada ham `commit_delay = 0` yaxshi ishlasa, uni tegmay qoldiring. Kamroq mijoz va sekin disk (aylanuvchi disklar) bo'lsa foyda ko'proq.

19-versiya yangiligi: release notes'ga ko'ra `commit_delay` kutishi uchun wait event qo'shilgan (`CommitDelay`, Timeout klassi). Endi `pg_stat_activity` da backend commit kechikishini kutayotganini ko'rish mumkin.

### wal_sync_method va qurilma

`wal_sync_method` WAL'ni diskka majburlash usulini tanlaydi: `open_datasync`, `fdatasync`, `fsync`, `fsync_writethrough`, `open_sync` (hammasi har platformada yo'q). Linux va FreeBSD'da default `fdatasync`. `fsync = off` bo'lsa bu parametr ahamiyatsiz. Hujjat default har doim ideal emasligini va crash-xavfsiz konfiguratsiya uchun tizimni ham sozlash kerakligini aytadi. Parametr faqat `postgresql.conf` yoki server buyruq satrida o'rnatiladi.

Disk keshlari muammosi hujjatning Reliability bo'limida: OS buffer cache, RAID kontroller keshi va disk keshi. Write-back kesh quvvat uzilishida ma'lumotni yo'qotishi mumkin, chunki uning xotirasi uchuvchan (BBU, ya'ni batareya bilan himoyalangan kesh bundan saqlaydi). Ko'p SSD ham uchuvchan write-back keshga ega. Bunday keshni o'chirish usullari OS va disk turiga bog'liq (Linux'da `hdparm -W 0`, `sdparm --clear=WCE`, macOS'da `wal_sync_method = fsync_writethrough`). Amalda: fsync yoqilgan bo'lsa ham, qurilma "flush qildim" deb yolg'on gapirsa, durability yo'q.

### full_page_writes bu yerda ham

74-darsdan: `full_page_writes` sahifaning checkpoint'dan keyingi birinchi o'zgarishida to'liq nusxani WAL'ga yozadi, shunda yarim yozilgan (torn) sahifa tiklanadi. Hujjat uni o'chirishning xavfini `fsync = off` ga o'xshash, lekin kichikroq deb baholaydi: tezlik oshadi, lekin tizim crash'idan keyin tiklab bo'lmaydigan yoki sezilmaydigan buzilish bo'lishi mumkin. Uni ham faqat `fsync` o'chirishga asos bo'ladigan holatlarda o'chiring. Bu sozlama PITR uchun arxivlashga ta'sir qilmaydi.

### Nimani kuzatish

`pg_stat_wal` (19 da) `wal_records`, `wal_fpi`, `wal_bytes`, `wal_fpi_bytes` va `wal_buffers_full` ustunlarini beradi. WAL yozish va fsync sonlari va vaqti `pg_stat_io` da `object = 'wal'` qatorlarida, vaqt esa `track_wal_io_timing` yoqilganda. Kutish hodisalari: `WALSync` (WAL fayl diskka tushishini kutish) va `WALWrite`.

## Misol: laboratoriyada flush bo'shlig'i

Laboratoriya PGlite'da ishlaydi: bitta backend, `fsync` o'chiq, WAL writer jarayoni yo'q. Shuning uchun real diskka tushish vaqtini o'lchay olmaymiz, lekin flush pozitsiyasi insert pozitsiyasiga yetdimi yoki yo'qmi, shuni ko'ramiz: bu async va sync commit orasidagi farqning mohiyati.

Avval sozlamalar:

```pg run
select name, setting, unit
from pg_settings
where name in ('fsync', 'synchronous_commit', 'wal_sync_method', 'commit_delay',
               'commit_siblings', 'wal_writer_delay', 'wal_writer_flush_after',
               'full_page_writes', 'synchronous_standby_names')
order by name;
```

```text
 name                      | setting   | unit
---------------------------+-----------+------
 commit_delay              | 0         | NULL
 commit_siblings           | 5         | NULL
 fsync                     | off       | NULL
 full_page_writes          | on        | NULL
 synchronous_commit        | on        | NULL
 synchronous_standby_names |           | NULL
 wal_sync_method           | fdatasync | NULL
 wal_writer_delay          | 200       | ms
 wal_writer_flush_after    | 128       | 8kB
(9 rows)
```

`fsync` laboratoriyada `off`, boshqa sozlamalar default. `wal_writer_flush_after` 128 blok: 8kB bilan 1MB.

Endi sinxron va asinxron commit. Har bosqichdan keyin flush pozitsiyasi insert pozitsiyasiga tengmi (`fully_flushed`) tekshiriladi. LSN'lar o'zgaruvchan, shuning uchun faqat mantiqiy natijani chiqaramiz:

```pg run
create table pay (id serial primary key, v int);
create temp table m (n int, step text, fully_flushed boolean);

set synchronous_commit = on;
insert into pay (v) values (1);
insert into m values (1, 'sinxron commit', pg_current_wal_flush_lsn() = pg_current_wal_insert_lsn());

set synchronous_commit = off;
insert into pay (v) values (2);
insert into m values (2, 'async commit', pg_current_wal_flush_lsn() = pg_current_wal_insert_lsn());

set synchronous_commit = on;
insert into pay (v) values (3);
insert into m values (3, 'keyingi sinxron commit', pg_current_wal_flush_lsn() = pg_current_wal_insert_lsn());

set synchronous_commit = off;
insert into pay (v) values (4);
create table tmp_x (a int);
drop table tmp_x;
insert into m values (4, 'async + DROP TABLE', pg_current_wal_flush_lsn() = pg_current_wal_insert_lsn());

select step, fully_flushed from m order by n;
```

```text
 step                   | fully_flushed
------------------------+---------------
 sinxron commit         | t
 async commit           | f
 keyingi sinxron commit | t
 async + DROP TABLE     | t
(4 rows)
```

Natijani o'qiymiz:

- Sinxron commit'dan keyin flush insert'ga yetgan: mijoz javobi flush'dan keyin keldi.
- Async commit'dan keyin flush insert'dan orqada: commit qaytdi, lekin WAL hali buffer yoki OS keshida. Real serverda WAL writer uni 200 ms ichida flush qilardi, bizda WAL writer yo'q.
- Keyingi sinxron commit oldingi async commit yozuvini ham o'zi bilan flush qiladi: flush WAL'ni ketma-ket tushiradi.
- `DROP TABLE` async rejimda ham sinxron commit bo'ldi va oldingi async yozuvlarni flush qildi.

Rejimni faqat bitta tranzaksiya uchun o'zgartirish uchun `SET LOCAL`:

```pg run
create table pay (id serial primary key, v int);
set synchronous_commit = off;

begin;
set local synchronous_commit = on;
select current_setting('synchronous_commit') as tranzaksiya_ichida;
insert into pay (v) values (1);
commit;

select current_setting('synchronous_commit') as commit_dan_keyin;
```

```text
 tranzaksiya_ichida
--------------------
 on
(1 row)

 commit_dan_keyin
------------------
 off
(1 row)
```

`SET LOCAL` tranzaksiya oxirida o'z-o'zidan tugaydi: to'lov tranzaksiyasi ichida `on`, undan keyin sessiya qiymati `off` ga qaytadi.

### Mashq: to'lov sinxron, log async

Starter ikkala commit'ni async qiladi, shuning uchun `payment` commit'idan keyin ham flush qilinmagan WAL qoladi. `payment` ni sinxron qiling, `log` ni async qoldiring.

```pg run
create table events (id serial primary key, msg text);
create table marks (step text, unflushed numeric);
set synchronous_commit = off;

insert into events (msg) values ('payment');
insert into marks select 'payment', pg_current_wal_insert_lsn() - pg_current_wal_flush_lsn();

insert into events (msg) values ('log');
insert into marks select 'log', pg_current_wal_insert_lsn() - pg_current_wal_flush_lsn();

select step, unflushed = 0 as fully_flushed from marks order by step;
```

```pg test
select 'marks da ikkita qator bor' as test,
       (select count(*) from marks) = 2 as ok;
select 'events da ikkala yozuv bor' as test,
       (select count(*) from events) = 2 as ok;
select 'payment commit''idan keyin flush qilinmagan WAL yo''q' as test,
       (select unflushed from marks where step = 'payment') = 0 as ok;
select 'log commit''i async qoldi' as test,
       (select unflushed from marks where step = 'log') > 0 as ok;
select 'sessiyaning synchronous_commit qiymati off' as test,
       current_setting('synchronous_commit') = 'off' as ok;
```

## Qachon qo'llamaslik kerak

- Async commit pul, buyurtma, huquqiy yozuv kabi mijozga "saqlandi" deb va'da beriladigan ma'lumot uchun emas. Hujjat misoli: bank bankomat pul bergani yozuvi uchun async commit ishlatmaydi. Qoida: tranzaksiya tashqi olamga ta'sir qilsa (xat, to'lov, boshqa tizimga chaqiruv), u yo'qolsa muammo bo'lsa, sinxron qoldiring.
- `fsync = off` ni production'da ishlatmang. Faqat boshlang'ich yuklash yoki tashlab yuboriladigan klaster uchun, va keyin `fsync` ni yoqishda barcha o'zgargan buffer'lar diskka tushishini ta'minlang (`initdb --sync-only`, `sync` yoki qayta ishga tushirish).
- `commit_delay` ni "yaxshi bo'lsa kerak" deb qo'ymang: bo'sh yoki kam mijozli serverda u ta'sirsiz yoki faqat kechikish qo'shadi. Sinab ko'rish uchun vakillik qiluvchi yuklama kerak.
- Async commit yo'qotishini "bir necha millisekund" deb qabul qilmang: chegara 3 x `wal_writer_delay` (default bilan 600 ms). Immediate to'xtatish va crash'da barcha flush qilinmagan async commit yo'qoladi.
- `wal_sync_method` ni o'lchovsiz o'zgartirmang: noto'g'ri tanlov throughput'ni tushiradi yoki (qurilma yolg'on flush qilsa) durability'ni buzadi. Avval `pg_test_fsync`.
- Sinxron replikatsiya (`remote_write`, `remote_apply`) bu darsning mavzusi emas: ular standby bilan birga ma'noga ega (84-darsda batafsil). Standby bo'lmasa, ular `on` bilan bir xil.

## Production'da

- Standart bo'yicha `synchronous_commit = on` qoldiring. Async commit kerak bo'lgan yo'llarni (ilova logi, hodisa oqimi, keshlash jadvallari) aniqlang va ularni tranzaksiya yoki rol darajasida o'zgartiring: `ALTER ROLE app_logger SET synchronous_commit = off` yoki tranzaksiyada `SET LOCAL`. Shunda to'lov tranzaksiyalari hech qachon xavf ostida bo'lmaydi.
- Kuzating: `pg_stat_activity` da `wait_event` = `WALSync` ko'p bo'lsa, commit'lar flush kutmoqda: qurilma sekin yoki flush'lar ko'p. `track_wal_io_timing` ni yoqib, `pg_stat_io` dagi `object = 'wal'` qatorlarida `fsyncs` va fsync vaqtini ko'ring.
- Qurilma flush vaqtini `pg_test_fsync` bilan o'lchang (u sinov fayliga yozadi: serverning WAL diski bilan bir xil fayl tizimida va yuklama bo'lmaganda ishga tushiring). Natija har `wal_sync_method` uchun mikrosekundlarda. `commit_delay` ni kerak bo'lsa shu o'lchovning yarmidan boshlab sinang.
- Disk keshi: bulut va virtual diskda "flush" haqiqatan doimiy saqlashga yetganini provayder hujjatidan tekshiring. Lokal diskda write-back kesh yoqilgan bo'lsa, BBU yoki o'chirish kerak.
- Yo'qotish oynasini hujjatlashtiring: async commit'ni ishlatgan servisning RPO'si 3 x `wal_writer_delay` ga qo'shilishini jamoa bilsin.
- `fsync` yoki `full_page_writes` ni o'chirgan bo'lsangiz va server crash bo'lsa, klasterni "tiklangan" deb hisoblamang: uni zaxiradan qayta yarating (78-79-darslar).

## Xulosa

- COMMIT odatda o'z WAL yozuvi diskka flush qilinishini kutadi; bu durability'ning narxi va qisqa tranzaksiyalarda vaqtning katta qismi.
- `synchronous_commit = off` flush kutishni olib tashlaydi: oxirgi tranzaksiyalar (3 x `wal_writer_delay` gacha) yo'qolishi mumkin, lekin ma'lumot buzilmaydi va commit tartibi saqlanadi. Rejimni tranzaksiya bo'yicha `SET LOCAL` bilan tanlash mumkin.
- DROP TABLE kabi buyruqlar va ikki fazali commit doim sinxron; sinxron commit oldingi async yozuvlarni ham flush qiladi.
- `fsync = off` butun klasterni OS crash'ida buzishi mumkin: faqat qayta yaratish oson bo'lgan holatlarda. `full_page_writes = off` ham shunga o'xshash, lekin kichikroq xavf.
- Group commit bir flush bilan ko'p commit'ni qamrab oladi. `commit_delay` (default 0) uni kuchaytiradi, lekin faqat kamida `commit_siblings` ta boshqa faol tranzaksiya va yoqilgan `fsync` bo'lsa; qiymatni `pg_test_fsync` o'lchovining yarmidan boshlab, yuklama ostida sinang.
- Durability qurilma keshiga ham bog'liq: uchuvchan write-back kesh `fsync` ni yolg'onga aylantiradi. Keyingi dars: WAL arxivlash va PITR.
