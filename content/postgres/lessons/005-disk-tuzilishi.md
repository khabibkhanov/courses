---
n: 5
slug: disk-tuzilishi
title: "Diskdagi tuzilish: PGDATA, relfilenode, fork'lar (main, fsm, vm) va segmentlar"
summary: "Klaster bitta katalogda (PGDATA) turadi: base/<baza OID>/ ichida har jadval va indeks alohida fayl, nomi pg_class.relfilenode (OID emas, TRUNCATE, VACUUM FULL va REINDEX uni almashtiradi). Har relation bir nechta fork'dan iborat: main, _fsm, _vm va unlogged jadvalda _init; 1 GB dan oshgan fork segmentlarga bo'linadi (N, N.1, N.2). pg_relation_filepath, pg_relation_size, pg_ls_dir bilan laboratoriyada ko'rish."
duration: 55
sources:
  - id: pg-file-layout
    note: "Database File Layout bo'limi: PGDATA tarkibi, base/<baza OID>, relfilenode nomlari, _fsm, _vm va _init fork'lari, 1 GB segmentlar (N.1, N.2), tablespace'lar (pg_tblspc va versiyaga bog'liq katalog), temporary fayl nomlari, pg_relation_filepath ishlatilishi"
  - id: pg-storage
    note: "Database Physical Storage bobi: FSM va VM tavsifi (har heap va indeks FSM'ga ega, hash indeksdan tashqari; VM faqat heap'da, bitlarni vacuum qo'yadi), initialization fork, sahifa tuzilishining qisqa ko'rinishi"
  - id: suzuki
    note: "Database cluster, baza va jadval fayllari haqidagi bo'lim: fayl nomlari va forks'ning umumiy tushunchasi; hamma tafsilot 19 hujjati, storage/smgr README, relmapper.c va laboratoriya bilan qayta tekshirilgan"
quiz:
  - q: "Jadvalning fayli `base/5/16385`. `VACUUM` dan keyin shu katalogda yana qaysi fayllarni kutish mumkin va ular nima saqlaydi?"
    options:
      - "`16385_fsm` (sahifalardagi bo'sh joy xaritasi) va `16385_vm` (all-visible va all-frozen bitlari)"
      - "`16385_wal` (jadvalning alohida WAL yozuvlari) va `16385_toast` (katta qiymatlar ombori)"
      - "`16385.idx` (jadvalning hamma indekslari) va `16385.log` (o'zgarishlarning alohida jurnali)"
      - "Yangi fayl paydo bo'lmaydi: ma'lumot bitta faylda, FSM va VM esa xotirada ushlab turiladi"
    answer: 0
    explain: "Heap jadval main fork (`16385`), free space map (`_fsm`) va visibility map (`_vm`) fork'lariga ega. Laboratoriyada VACUUM'dan keyin aynan `16385`, `16385_fsm`, `16385_vm` fayllari ko'rindi. Indekslar alohida relation: o'z relfilenode'i bor. WAL esa `pg_wal` da umumiy, per-table emas. FSM va VM ham diskda saqlanadi. VM o'zgarishlari WAL bilan himoyalanadi, FSM'ning oddiy yangilanishlari esa WAL'ga yozilmaydi: u taxminiy ma'lumot va VACUUM uni to'g'rilab boradi."
  - q: "`TRUNCATE orders` dan keyin `pg_relation_filepath('orders')` boshqa raqam qaytardi, jadvalning OID'i esa o'zgarmadi. Bundan nima kelib chiqadi?"
    options:
      - "Jadval qaytadan yaratildi, shuning uchun unga bog'liq view'lar va foreign key'lar uzildi"
      - "TRUNCATE ma'lumotni eski faylda joyida o'chiradi: yangi raqam vaqtinchalik ko'rsatkich xolos"
      - "Fayl nomi OID bilan bir xil bo'lishi shart edi, demak bu farq korrupsiya boshlanganini bildiradi"
      - "Yangi bo'sh fayl ulandi, OID esa saqlandi, shuning uchun bog'lanishlar buzilmaydi"
    answer: 3
    explain: "Hujjat TRUNCATE, REINDEX, CLUSTER va ba'zi ALTER TABLE shakllari OID'ni saqlab filenode'ni almashtirishini va ularni bir deb faraz qilmaslikni aytadi. TRUNCATE tezligi ham shundan: DELETE kabi qatorma-qator emas, yangi bo'sh fayl bilan almashtiradi. Laboratoriyada VACUUM FULL ham filenode'ni o'zgartirdi."
  - q: "`select relfilenode from pg_class where relname = 'pg_class'` nol qaytardi. Qayerdan fayl nomini olish mumkin?"
    options:
      - "Bu katalogning fayli yo'q: u server ishga tushganda xotirada quriladi va diskka yozilmaydi"
      - "`pg_relation_filepath('pg_class')` dan: mapped catalog nomi alohida map faylida turadi"
      - "Nol vaqtinchalik qiymat: relfilenode birinchi VACUUM'dan keyin pg_class'ga yozib qo'yiladi"
      - "Bu pg_class buzilganini bildiradi: avval `REINDEX` qilib, keyin so'rovni takrorlash kerak"
    answer: 1
    explain: "pg_class o'zi pg_class qatoriga ega emas, shuning uchun uning fayl nomini pg_class ichida saqlab bo'lmaydi (tovuq va tuxum muammosi). Bunday mapped catalog'lar uchun nom relation mapper fayliga yoziladi va pg_class.relfilenode nol bo'ladi. Haqiqiy nomni pg_relation_filenode() beradi (laboratoriyada u nolga teng emas)."
  - q: "Jadvalning main fork hajmi 3.5 GB (standart segment o'lchami). Diskda main fork nechta fayldan iborat va `pg_relation_filepath` nimani qaytaradi?"
    options:
      - "Bitta 3.5 GB fayl: segmentlash indekslarga xos, funksiya shu yagona faylni qaytaradi"
      - "To'rtta fayl (`N`, `N.1`, `N.2`, `N.3`); funksiya birinchi segment `N` ni qaytaradi"
      - "Uchta fayl (`N`, `N.1`, `N.2`), har biri 1.2 GB; funksiya ularning uchalasini qaytaradi"
      - "Ikkita fayl: `N` va tuzilmaviy `N.meta`; funksiya `N.meta` orqali yo'lni ko'rsatadi"
    answer: 1
    explain: "1 GB dan oshgan fork segmentlarga bo'linadi: birinchi segment relfilenode nomida, keyingilari N.1, N.2 va hokazo. 3.5 GB uchun 1+1+1+0.5 GB, ya'ni to'rt fayl. Funksiya hujjatga ko'ra faqat birinchi segmentning yo'lini beradi. Segment hajmi `segment_size` (laboratoriyada 1GB), uni faqat PostgreSQL'ni kompilyatsiya qilishda o'zgartirish mumkin."
  - q: "Quyidagi gaplardan qaysi biri forks haqida to'g'ri?"
    options:
      - "Visibility map har bir indeksda ham bor, free space map esa jadvalning o'zida bo'ladi"
      - "Visibility map bitlarini har bir UPDATE qo'yadi, VACUUM esa keyinroq ularni tozalab chiqadi"
      - "Unlogged jadvalda `_init` fork bor: crash'dan keyin u jadvalni bo'shatadi"
      - "Hamma fork bitta umumiy faylga yoziladi, alohida bo'lish faqat xotira ichida amalga oshadi"
    answer: 2
    explain: "Initialization fork unlogged relation'larga xos: u bo'sh jadval yoki indeks, crash'dan keyin main fork ustiga nusxalanadi va qolgan fork'lar o'chiriladi. Visibility map faqat heap'da (indeksda yo'q) va bitlarni asosan vacuum qo'yadi (PG 19 da oddiy skan ham qo'yishi mumkin), ma'lumotni o'zgartiruvchi har amal esa ularni tozalaydi, shuning uchun 'VM indeksda ham bor' va 'bitlarni UPDATE qo'yadi' degan gaplar teskari. FSM esa har heap va indeksda (hash indeksdan tashqari)."
  - q: "Production serverda disk to'lib borayapti. `du` PGDATA/base/16384 ichida `16397`, `16397_fsm`, `16397_vm` va ko'p `.1`, `.2` fayllarni ko'rsatdi. Bu fayllarning qaysi relation'ga tegishli ekanini qanday aniqlash mumkin?"
    options:
      - "Fayl nomi jadval nomidan yasaladi, shuning uchun katalogda `ls` chiqishini o'qish yetarli"
      - "`select oid::regclass from pg_class where oid = 16397` bilan, chunki filenode doim OID'ga teng"
      - "Bazani `pg_dump` qilib, dump ichidagi jadval tartib raqamlarini fayllarga moslab chiqish bilan"
      - "`pg_filenode_relation(0, 16397)` bilan qidirib: nom relfilenode'dan olinadi, OID'dan emas"
    answer: 3
    explain: "Fayl nomlari relfilenode asosida, jadval nomi bilan emas. Teskari qidirish: pg_filenode_relation(tablespace, filenode) yoki pg_class.relfilenode bo'yicha filtr (mapped catalog'larda relfilenode nol ekanini unutmang). Filenode = OID deb faraz qilish rewrite'dan keyin xato natija beradi."
task:
  title: "Fayl yo'li, qayta yozilish va fork hajmlari"
  prompt: |
    Boshlang'ich kod uchta jadval yaratadi: `customers` o'zgarishsiz qoladi, `orders` TRUNCATE dan keyin qayta to'ldiriladi, `audit` esa VACUUM FULL dan o'tadi. Keyin u `answer` view'sini beradi, lekin view'dagi to'rt ustun noto'g'ri hisoblanadi.

    `answer` view'sini to'g'rilang. U `public` sxemadagi oddiy jadvallar (`relkind = 'r'`) uchun jadval nomi bo'yicha tartiblangan quyidagi ustunlarni qaytarsin:

    - `table_name` (text): jadval nomi;
    - `file_path` (text): jadvalning main fork birinchi segmenti yo'li, serverning o'zi hisoblagan (qo'lda yozilmasin);
    - `rewritten` (boolean): jadval OID'idan boshqa filenode'ga o'tganmi (TRUNCATE, VACUUM FULL va shu kabilardan keyin rost);
    - `main_bytes`, `fsm_bytes`, `vm_bytes` (bigint): shu fork'larning hajmi baytlarda.

    Qiymatlar katalog va hajm funksiyalaridan olinsin, qattiq yozilmasin. Tekshiruv natijani shu funksiyalarning o'z qiymatlari bilan solishtiradi.
  lang: sql
  starter: |
    create table customers (id int primary key, name text);
    insert into customers select g, 'c' || g from generate_series(1, 500) g;
    vacuum customers;

    create table orders (id int primary key, customer_id int, status text);
    insert into orders select g, g % 500 + 1, 'new' from generate_series(1, 3000) g;
    truncate orders;
    insert into orders select g, g % 500 + 1, 'new' from generate_series(1, 3000) g;
    vacuum orders;

    create table audit (id int, note text);
    insert into audit select g, 'x' from generate_series(1, 1000) g;
    delete from audit where id % 2 = 0;
    vacuum full audit;

    create view answer as
    select c.relname::text as table_name,
           'base/5/' || c.oid as file_path,
           c.relfilenode = c.oid as rewritten,
           pg_relation_size(c.oid, 'main') as main_bytes,
           pg_relation_size(c.oid, 'main') as fsm_bytes,
           pg_relation_size(c.oid, 'main') as vm_bytes
    from pg_class c
    where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
    order by c.relname;

    select * from answer;
  solution: |
    create table customers (id int primary key, name text);
    insert into customers select g, 'c' || g from generate_series(1, 500) g;
    vacuum customers;

    create table orders (id int primary key, customer_id int, status text);
    insert into orders select g, g % 500 + 1, 'new' from generate_series(1, 3000) g;
    truncate orders;
    insert into orders select g, g % 500 + 1, 'new' from generate_series(1, 3000) g;
    vacuum orders;

    create table audit (id int, note text);
    insert into audit select g, 'x' from generate_series(1, 1000) g;
    delete from audit where id % 2 = 0;
    vacuum full audit;

    create view answer as
    select c.relname::text as table_name,
           pg_relation_filepath(c.oid) as file_path,
           pg_relation_filenode(c.oid) <> c.oid as rewritten,
           pg_relation_size(c.oid, 'main') as main_bytes,
           pg_relation_size(c.oid, 'fsm') as fsm_bytes,
           pg_relation_size(c.oid, 'vm') as vm_bytes
    from pg_class c
    where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
    order by c.relname;

    select * from answer;
  solutionNotes: |
    - Fayl yo'li `'base/5/' || oid` ko'rinishida yig'ilmaydi: baza OID'i (5) qattiq yozilgan va jadval qayta yozilgandan keyin fayl nomi OID'ga teng emas. `pg_relation_filepath(oid)` hamma holatni (baza, tablespace, hozirgi filenode) o'zi hisoblaydi.
    - `rewritten` ni `relfilenode = oid` bilan hisoblash teskari mantiq edi: tenglik "qayta yozilmagan" degani. `pg_relation_filenode(oid)` ni OID bilan solishtirish to'g'ri va mapped catalog'larda ham ishlaydi (u yerda `pg_class.relfilenode` nol).
    - Starter uchala hajm ustunida ham `'main'` fork'ni o'qiydi. `pg_relation_size(rel, 'fsm')` va `'vm'` boshqa fork'lar: ular main bilan bog'liq emas va VACUUM'dan keyin paydo bo'ladi yoki bo'lmaydi.
    - `customers` hech qachon qayta yozilmagan (`rewritten` yolg'on), `orders` TRUNCATE tufayli va `audit` VACUUM FULL tufayli yangi filenode'ga o'tgan (`rewritten` rost).
  checklist:
    - "`file_path` `pg_relation_filepath` dan olingan, qo'lda yig'ilmagan"
    - "`rewritten` filenode OID bilan teng EMASligini ko'rsatadi: customers false, orders va audit true"
    - "`fsm_bytes` va `vm_bytes` mos ravishda 'fsm' va 'vm' fork'larni o'qiydi"
    - "view faqat `public` sxemadagi `relkind = 'r'` jadvallarni nomi bo'yicha tartiblab beradi"
---

## Muammo

Disk to'lib boryapti. `du` ko'rsatadi: `PGDATA/base/16384` ichida `16397`, `16397.1`, `16397.2`, `16397_fsm`, `16397_vm` fayllari bor, lekin bu qaysi jadval? Boshqa holat: kecha `TRUNCATE` bajargan jadvalingizning fayl nomi OID'ga teng emas, shuning uchun siz ilgari yozgan skript topolmaydi. Yana: sizga "jadvalni nusxalash uchun fayllarni kopiya qilib qo'ya qolsa bo'ladi" deyishdi. Bularning hammasi diskda PostgreSQL ma'lumotni qanday joylashtirishini bilishga tayanadi.

Bu darsda faqat fayl darajasi: qaysi katalog nimani saqlaydi, jadval qaysi fayl(lar)da turadi va nega bir jadval bir nechta faylga bo'linadi. Fayl ichidagi sahifalar va tuple'lar 8-darsdan boshlanadi. Bu qatlamni bilish `du` natijasini o'qish, "nega TRUNCATE tez" degan savolga javob berish va disk to'lishini tashxislash uchun kerak.

## Asosiy g'oya

### PGDATA: klasterning ildizi

Klaster ma'lumotlari bitta katalogda (PGDATA) turadi. Hujjat unda quyidagilarni sanaydi:

| Element | Nima |
|---|---|
| `PG_VERSION` | major versiya raqami |
| `base/` | har baza uchun papka, nomi `pg_database.oid` |
| `global/` | klaster bo'yicha umumiy jadvallar (`pg_database` va boshqalar) |
| `pg_wal/` | WAL fayllari (73-darsda) |
| `pg_xact/`, `pg_commit_ts/`, `pg_multixact/`, `pg_subtrans/` | tranzaksiya holati (17-26-darslar) |
| `pg_tblspc/` | tablespace'larga simvolik havolalar |
| `pg_stat/`, `pg_stat_tmp/` | statistika fayllari |
| `pg_logical/`, `pg_replslot/` | mantiqiy dekodlash va replikatsiya slot'lari |
| `postgresql.conf`, `postgresql.auto.conf`, `pg_hba.conf`, `pg_ident.conf` | sozlamalar (7-darsda) |
| `postmaster.pid` | postmaster PID, port, shared memory ID; server to'xtaganda yo'q |

PostgreSQL 19 da sozlamalar qatoriga yana `pg_hosts.conf` qo'shildi: u server tomonidagi SNI (hostname bo'yicha sertifikat tanlash) uchun host/kalit juftliklarini beradi (release notes).

Bu katalogni qo'lda o'zgartirmang va fayllarni o'chirmang: server ularga ishonadi (masalan `pg_wal` yoki `pg_xact` dan fayl o'chirish ma'lumotni yo'qotishga olib keladi). Nusxa olish ham fayllarni oddiy `cp` bilan emas, `pg_basebackup` yoki tegishli backup API bilan bajariladi (79-darsda), chunki ishlab turgan klasterda fayllar o'zaro mos emas.

### Relation = fayl

Har baza `base/<baza OID>/` papkasida. Ichida har jadval va har indeks alohida fayl, nomi `pg_class.relfilenode` (filenode). Hujjatga ko'ra vaqtinchalik relation'larda nom `tBBB_FFF` ko'rinishida: `BBB` yaratgan backend raqami, `FFF` filenode. Fayl nomining OID bilan mos kelishi ko'pincha tasodif: `CREATE TABLE` filenode'ga OID qiymatini beradi, lekin keyin filenode o'zgarishi mumkin. Hujjat bu haqda aniq ogohlantiradi: `TRUNCATE`, `REINDEX`, `CLUSTER` va ba'zi `ALTER TABLE` shakllari OID'ni saqlab filenode'ni o'zgartiradi, ikkalasini bir deb faraz qilmaslik kerak. Laboratoriyada `VACUUM FULL` ham filenode'ni almashtirdi.

Bu loyiha qulay: jadvalni "bo'shatish" yoki qayta yozish yangi fayl yaratib, eskisini o'chirish bilan bajariladi. Yangi fayl tayyor bo'lgach va tranzaksiya commit bo'lgach, `pg_class` qatori yangilanadi va eski fayl o'chiriladi. `TRUNCATE` aynan shunday ishlaydi: qatorlarni birma-bir o'chirmaydi (dead tuple va vacuum qoldirmaydi), yangi bo'sh fayl yaratadi.

Istisno bor: `pg_class` o'zi va boshqa "nailed" tizim kataloglari uchun fayl nomini `pg_class` ning o'zida saqlab bo'lmaydi (uni o'qishdan oldin kerak bo'ladi). Ular uchun nom alohida relation mapper fayliga yoziladi va `pg_class.relfilenode` nol bo'ladi. Haqiqiy nomni `pg_relation_filenode()` beradi.

### Fork'lar

Bitta relation bir nechta jismoniy faylga ega bo'lishi mumkin. Ularni fork deyiladi va ular bir-biridan mustaqil o'sadi va qisqaradi (storage manager README: 8.4 versiyasidan beri):

- **main**: asosiy ma'lumot, nomi `N`. Har relation'da bor;
- **free space map** (`N_fsm`): har sahifadagi bo'sh joy haqida bir baytlik ma'lumot. Har heap va indeksda bor, hash indeksdan tashqari (12-darsda);
- **visibility map** (`N_vm`): faqat heap jadvallarda, har sahifa uchun ikki bit: sahifa hamma uchun ko'rinadimi (all-visible) va hamma tuple muzlatilganmi (all-frozen). Bitlarni asosan vacuum qo'yadi (PostgreSQL 19 da oddiy skan ham qo'yishi mumkin), ma'lumotni o'zgartiruvchi har amal tozalaydi (12 va 41-darslarda);
- **initialization** (`N_init`): faqat unlogged jadval va indekslarda: bo'sh jadvalning nusxasi. Crash'dan keyin u main fork ustiga ko'chiriladi, qolgan fork'lar o'chiriladi, shu tufayli unlogged jadval bo'sh holatga qaytadi (80-darsda).

TOAST jadvali (11-darsda) va uning indeksi esa alohida relation'lar: ularning o'z filenode'lari va fork'lari bor.

### Segmentlar

Fayl 1 GB dan oshsa, fork segmentlarga bo'linadi: birinchi segment `N`, keyingilari `N.1`, `N.2` va hokazo. Bu fayl hajmiga cheklov qo'ygan platformalar uchun. 1 GB standart qiymat: uni PostgreSQL'ni kompilyatsiya qilishda `--with-segsize` bilan o'zgartirish mumkin va server ishga tushgach o'zgarmaydi (`segment_size` parametri shuni ko'rsatadi, laboratoriyada 131072 blok x 8kB = 1GB). Demak 3.5 GB jadval to'rt fayl: `N`, `N.1`, `N.2`, `N.3`. Teoriyada FSM va VM ham segmentlanishi mumkin, amalda bu bo'lmaydi.

Shuning uchun `pg_relation_filepath` faqat birinchi segmentning main fork yo'lini qaytaradi: qolgan fayllar uchun segment raqami va `_fsm`, `_vm`, `_init` qo'shimchalarini o'zingiz qo'shasiz. Hajm funksiyalari esa hammasini hisoblaydi: `pg_relation_size(rel, fork)` tanlangan fork'ning, `pg_table_size` jadvalning (TOAST, FSM va VM bilan, indekslarsiz), `pg_indexes_size` indekslarning, `pg_total_relation_size` hammasining yig'indisi.

### Tablespace va vaqtinchalik fayllar

`pg_default` tablespace `PGDATA/base` ga, `pg_global` esa `PGDATA/global` ga mos keladi. Foydalanuvchi tablespace'i `pg_tblspc/<tablespace OID>` simvolik havolasi orqali `CREATE TABLESPACE` da ko'rsatilgan joyga olib boradi; u joyda server versiyasiga bog'liq papka (masalan `PG_9.0_201008051`), uning ichida baza OID'i nomli papka bor. Tablespace haqida 16-darsda. `work_mem` yetmay to'kilgan sort va hash fayllari (3-dars) `PGDATA/base/pgsql_tmp` ichida, nomi `pgsql_tmpPPP.NNN` ko'rinishida, bunda `PPP` backend PID'i.

## Chuqurroq: bu qatlam nimaga olib keladi

- Relation har doim bitta yoki ko'p fayl, lekin faylning ichi o'zgartirilishi sahifa (8 kB) bo'yicha. Storage manager (`smgr`, `md.c`) bu fayllar ustida ishlaydi: sahifa raqami va fork raqami bo'yicha o'qiydi va yozadi. Standart storage manager nomi "magnetic disk", lekin README'ga ko'ra u operatsion tizim fayl tizimi ustidagi oddiy interfeys.
- Jadvalni o'chirish (`DROP TABLE`) commit'dan keyin fayllarni o'chirishga aylanadi: katta jadval ham tez o'chadi, chunki sahifalarni birma-bir tozalash kerak emas. Shu sababli "katta jadvalni yo'q qilish" uchun `DELETE` o'rniga `TRUNCATE` yoki `DROP` ishlatiladi: `DELETE` dead tuple qoldiradi va faylni kichraytirmaydi (29-darsda).
- Fayl hajmi doim sahifa hajmiga karrali: laboratoriyada `pg_relation_size` 8192 ga bo'linib `relpages` ga teng chiqadi.
- Fayl o'rtasida bo'sh joyni operatsion tizimga qaytarish VACUUM'ning ishi: odatda faqat fayl oxiridagi bo'sh sahifalar kesiladi (truncate bosqichi, 30-dars).
- OID va filenode farqi ko'pchilik monitoring skriptlarida xatoga olib keladi: fayl nomidan relation'ni topish uchun `pg_filenode_relation(tablespace, filenode)` yoki `pg_class.relfilenode` ishlatiladi (mapped catalog'larda nol bo'lishini hisobga oling).

## Misol: PGDATA va relation fayllari

Birinchi blok laboratoriyaning PGDATA katalogini ko'rsatadi (`pg_ls_dir`: odatda superuser uchun, laboratoriyada ishlaydi). Laboratoriya PGlite'ning virtual fayl tizimida ishlaydi, shuning uchun `postmaster.pid` kabi fayllar mavjud, real serverdagi ba'zilari (masalan `postmaster.opts`) yo'q bo'lishi mumkin.

```pg run
select pg_ls_dir('.') as pgdata_entry order by 1;

select oid, datname from pg_database order by oid;

select current_setting('segment_size') as segment_size,
       current_setting('block_size') as block_size;
```

```text
 pgdata_entry
----------------------
 PG_VERSION
 base
 global
 pg_commit_ts
 pg_dynshmem
 pg_hba.conf
 pg_hosts.conf
 pg_ident.conf
 pg_logical
 pg_multixact
 pg_notify
 pg_replslot
 pg_serial
 pg_snapshots
 pg_stat
 pg_stat_tmp
 pg_subtrans
 pg_tblspc
 pg_twophase
 pg_wal
 pg_xact
 postgresql.auto.conf
 postgresql.conf
 postmaster.pid
(24 rows)

 oid | datname
-----+-----------
 1   | template1
 4   | template0
 5   | postgres
(3 rows)

 segment_size | block_size
--------------+------------
 1GB          | 8192
(1 row)
```

Ro'yxatda hujjatdagi `PG_VERSION`, `base`, `global`, `pg_wal`, `pg_xact`, `pg_tblspc`, `postgresql.conf`, `postgresql.auto.conf` va boshqalar bor. Uchta baza (`template1`, `template0`, `postgres`) OID'lari 1, 4, 5: `base/` ichida shu raqamli papkalar. `segment_size` 1GB, `block_size` 8192: bitta segment 131072 sahifa.

Endi bitta jadvalning fayllari. Jadval, indeks, unlogged jadval yaratib, `VACUUM` dan keyin `base/<baza OID>` papkasidan ularning fayllarini ro'yxat qilamiz.

```pg run
create table orders (id serial primary key, status text, total numeric);
insert into orders (status, total) select 'new', g from generate_series(1, 2000) g;
vacuum orders;
create unlogged table jobs (id int);

select pg_relation_filepath('orders') as orders_path,
       pg_relation_filenode('orders') = 'orders'::regclass::oid as filenode_equals_oid;

select f as file
from pg_ls_dir('base/' || (select oid from pg_database where datname = current_database())) f
where f ~ ('^(' || pg_relation_filenode('orders') || '|' || pg_relation_filenode('jobs') || ')(_|$)')
order by f;

select relname, relfilenode, pg_relation_filenode(oid) <> 0 as has_real_filenode
from pg_class
where relname in ('orders', 'pg_class', 'pg_database')
order by relname;
```

```text
 orders_path  | filenode_equals_oid
--------------+---------------------
 base/5/16385 | t
(1 row)

 file
------------
 16385
 16385_fsm
 16385_vm
 16394
 16394_init
(5 rows)

 relname     | relfilenode | has_real_filenode
-------------+-------------+-------------------
 orders      | 16385       | t
 pg_class    | 0           | t
 pg_database | 0           | t
(3 rows)
```

`pg_relation_filepath` `base/<baza OID>/<filenode>` shaklida yo'l beradi (baza OID'i `postgres` uchun 5). Yangi jadvalda filenode OID ga teng. Fayllar ro'yxatida `orders` uchun `N`, `N_fsm` va `N_vm` (VACUUM'dan keyin), unlogged `jobs` uchun esa `M` va `M_init` fork'lari. Oxirgi so'rov: `pg_class` va `pg_database` uchun `pg_class.relfilenode` nol, lekin `pg_relation_filenode` haqiqiy nomni beradi.

Hajmlar va fork'lar:

```pg run
create table orders (id serial primary key, status text, total numeric);
insert into orders (status, total) select 'new', g from generate_series(1, 2000) g;

select pg_relation_size('orders', 'main') as main_before,
       pg_relation_size('orders', 'vm') as vm_before;

vacuum orders;
analyze orders;

select pg_relation_size('orders', 'main') as main_bytes,
       pg_relation_size('orders', 'vm') as vm_bytes,
       relpages,
       pg_relation_size('orders') / current_setting('block_size')::int as pages_by_size
from pg_class
where oid = 'orders'::regclass;

select pg_table_size('orders') as table_size,
       pg_indexes_size('orders') as indexes_size,
       pg_total_relation_size('orders') as total_size,
       pg_table_size('orders') + pg_indexes_size('orders') = pg_total_relation_size('orders') as sums_match;
```

```text
 main_before | vm_before
-------------+-----------
 90112       | 0
(1 row)

 main_bytes | vm_bytes | relpages | pages_by_size
------------+----------+----------+---------------
 90112      | 8192     | 11       | 11
(1 row)

 table_size | indexes_size | total_size | sums_match
------------+--------------+------------+------------
 131072     | 65536        | 196608     | t
(1 row)
```

Main fork 90112 bayt, ya'ni 11 sahifa (90112 / 8192). VACUUM'dan oldin `vm` fork bo'sh (0), keyin sahifalar all-visible bo'lib, bir sahifalik `vm` paydo bo'ladi (8192). `relpages` (ANALYZE'dan keyin) hajmdan hisoblangan sahifalar soniga teng. `pg_table_size` main fork'dan kattaroq: unga TOAST jadvali, TOAST indeksi va FSM/VM kiradi (`orders` da `text` va `numeric` ustunlari bor). `pg_table_size + pg_indexes_size = pg_total_relation_size`.

Endi qayta yozilishlar. Fayl nomi o'zgarishini va OID o'zgarmasligini tekshiramiz:

```pg run
create table orders (id serial primary key, status text);
insert into orders (status) select 'new' from generate_series(1, 1000) g;

create temp table snapshot as select pg_relation_filenode('orders') as fn, 'orders'::regclass::oid as oid_value;

truncate orders;
select pg_relation_filenode('orders') <> (select fn from snapshot) as truncate_changed_file,
       'orders'::regclass::oid = (select oid_value from snapshot) as oid_same;

update snapshot set fn = pg_relation_filenode('orders');
insert into orders (status) select 'new' from generate_series(1, 1000) g;
vacuum full orders;
select pg_relation_filenode('orders') <> (select fn from snapshot) as vacuum_full_changed_file;

update snapshot set fn = pg_relation_filenode('orders_pkey');
reindex index orders_pkey;
select pg_relation_filenode('orders_pkey') <> (select fn from snapshot) as reindex_changed_file;
```

```text
 truncate_changed_file | oid_same
-----------------------+----------
 t                     | t
(1 row)

 vacuum_full_changed_file
--------------------------
 t
(1 row)

 reindex_changed_file
----------------------
 t
(1 row)
```

Uchala buyruq ham filenode'ni almashtirdi (`true`), `TRUNCATE` dan keyin OID esa o'sha-o'sha. Ya'ni "yangi fayl, eski ma'no": bog'lanishlar OID bilan, fayl esa almashtirilishi mumkin.

### Mashq: fayl yo'li, qayta yozilish va fork hajmlari

Starter'dagi `answer` view'sida to'rt xato: fayl yo'li `'base/5/' || oid` bilan qo'lda yig'iladi, `rewritten` teskari hisoblanadi, `fsm_bytes` va `vm_bytes` ikkalasi ham main fork'ni o'qiydi. Ularni to'g'rilang.

```pg run
create table customers (id int primary key, name text);
insert into customers select g, 'c' || g from generate_series(1, 500) g;
vacuum customers;

create table orders (id int primary key, customer_id int, status text);
insert into orders select g, g % 500 + 1, 'new' from generate_series(1, 3000) g;
truncate orders;
insert into orders select g, g % 500 + 1, 'new' from generate_series(1, 3000) g;
vacuum orders;

create table audit (id int, note text);
insert into audit select g, 'x' from generate_series(1, 1000) g;
delete from audit where id % 2 = 0;
vacuum full audit;

create view answer as
select c.relname::text as table_name,
       'base/5/' || c.oid as file_path,
       c.relfilenode = c.oid as rewritten,
       pg_relation_size(c.oid, 'main') as main_bytes,
       pg_relation_size(c.oid, 'main') as fsm_bytes,
       pg_relation_size(c.oid, 'main') as vm_bytes
from pg_class c
where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
order by c.relname;

select * from answer;
```

```pg test
select 'view uchta jadvalni beradi' as test,
       (select count(*) from answer) = 3 as ok;
select 'file_path pg_relation_filepath ga teng' as test,
       (select bool_and(a.file_path = pg_relation_filepath(a.table_name::regclass)) from answer a) as ok;
select 'rewritten: audit va orders rost, customers yolg''on' as test,
       (select array_agg(table_name order by table_name) from answer where rewritten) = array['audit', 'orders'] as ok;
select 'main_bytes main fork hajmi' as test,
       (select bool_and(a.main_bytes = pg_relation_size(a.table_name::regclass, 'main')) from answer a) as ok;
select 'fsm_bytes fsm fork hajmi' as test,
       (select bool_and(a.fsm_bytes = pg_relation_size(a.table_name::regclass, 'fsm')) from answer a) as ok;
select 'vm_bytes vm fork hajmi' as test,
       (select bool_and(a.vm_bytes = pg_relation_size(a.table_name::regclass, 'vm')) from answer a) as ok;
```

## Qachon qo'llamaslik kerak

- Fayl darajasida hech narsa qilmang. PGDATA ichidagi faylni qo'lda o'chirish, ko'chirish yoki tahrirlash ma'lumot yo'qotilishiga olib kelishi mumkin; `pg_wal` va `pg_xact` dagi "eski ko'ringan" fayllar ham kerak bo'ladi. Joy bo'shatish kerak bo'lsa, VACUUM, `TRUNCATE`, partitsiyani o'chirish yoki WAL arxiv/slot'larni tuzatish (83-dars) yo'li bor.
- Ishlab turgan klasterning `base/` papkasini `cp` yoki `rsync` bilan nusxalash yaroqli backup emas: nusxa olish paytida fayllar o'zgaradi. Backup `pg_basebackup` yoki backup API bilan (79-dars).
- Fayl nomini OID deb o'ylamang va ilovada fayl yo'liga tayanmang: filenode `TRUNCATE`, `VACUUM FULL`, `REINDEX`, `CLUSTER` va ba'zi `ALTER TABLE` dan keyin o'zgaradi. Fayl nomidan relation topish uchun `pg_filenode_relation` yoki `pg_class` ishlating.
- `pg_relation_size` ni "jadval hajmi" deb o'qimang: u faqat bitta fork. Jadval + TOAST uchun `pg_table_size`, indekslar bilan `pg_total_relation_size`. Katta TOAST ustunli jadvalda ular bir necha baravar farq qilishi mumkin.
- Laboratoriyadagi fayllar ro'yxati PGlite virtual fayl tizimi: real serverda `postmaster.opts`, `current_logfiles` kabi fayllar bo'lishi, `pg_wal` va `pg_stat_tmp` tarkibi esa boshqacha bo'lishi mumkin.

## Production'da

- Hajmni SQL bilan kuzating: `pg_database_size(current_database())`, eng katta relation'lar uchun `pg_total_relation_size(oid)` va `pg_relation_size(oid, fork)` (91-darsda). Hajmning o'sish tezligi muhim: `pg_table_size` va `pg_indexes_size` ni ajrating, indeks jadvaldan katta bo'lsa bu alohida e'tibor talab qiladi (48-dars).
- `du` natijasida nomi raqam bo'lgan faylni relation bilan bog'lash: `select pg_filenode_relation(0, <raqam>)` (default tablespace uchun) yoki `select relname from pg_class where relfilenode = <raqam>` (baza ichida).
- `.1`, `.2` fayllar jadval yoki indeks 1 GB dan oshganini bildiradi. Juda ko'p segmentli relation partitsiyalash kerakligi belgisi bo'lishi mumkin (88-dars).
- `_vm` va `_fsm` fayllarining yo'qligi o'z-o'zidan xato emas: ular VACUUM yoki FSM yangilanishidan keyin paydo bo'ladi. Katta jadvalda `_vm` yo'q bo'lsa index-only scan'lar sekinligini tekshiring (41-dars).
- Disk to'lishida avvalo `pg_wal` (replikatsiya slot'i yoki arxivlash tiqilib qolgan bo'lishi mumkin), keyin `base/pgsql_tmp` (to'kilgan sort va hash, 3-dars) va eng katta relation'lar tekshiriladi.

## Xulosa

- Klaster bitta PGDATA katalogda: `base/<baza OID>/` da jadval va indekslar, `global/` da umumiy kataloglar, `pg_wal/` da WAL, `pg_xact/` da tranzaksiya holati.
- Har jadval va indeks alohida fayl, nomi `relfilenode`. OID ob'ektning shaxsi, filenode esa fayl nomi: `TRUNCATE`, `VACUUM FULL`, `REINDEX`, `CLUSTER` uni almashtiradi, OID esa o'zgarmaydi.
- Relation bir nechta fork'dan iborat: main, `_fsm` (bo'sh joy), `_vm` (visibility, faqat heap) va unlogged jadvalda `_init`. Tizim kataloglarining ba'zilarida `relfilenode` nol va nom `pg_relation_filenode()` dan olinadi.
- Fork 1 GB dan oshsa, `N`, `N.1`, `N.2` segmentlarga bo'linadi; `pg_relation_filepath` faqat birinchi segmentni beradi, hajm funksiyalari hammasini sanaydi.
- Fayllarga qo'lda tegmang: nusxa, o'chirish va ko'chirish backup API va SQL orqali. Hajmni `pg_table_size`, `pg_indexes_size` va `pg_total_relation_size` bilan o'lchang.
- Keyingi dars: ulanish modeli: wire protocol, nega har ulanish alohida jarayon va connection pooling g'oyasi.
