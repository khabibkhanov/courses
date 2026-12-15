---
n: 14
slug: buffer-manager
title: "Buffer manager: shared buffers, clock sweep, pin va dirty sahifalar"
summary: "Hech bir backend jadval sahifasini bevosita diskdan o'qib ishlatmaydi: hamma sahifa shared buffers deb nomlangan umumiy xotira massivida o'tadi. Darsda buffer tag va hash jadval orqali sahifani topish, pin (reference count) va content lock, usage_count bilan clock sweep almashtirish algoritmi, dirty buffer'lar va ularni kim diskka yozishi, WAL'ning oldin yozilishi, hamda pg_buffercache va EXPLAIN (ANALYZE, BUFFERS) bilan kuzatish laboratoriyada ko'rsatiladi."
duration: 60
sources:
  - id: src-buffer
    note: "src/backend/storage/buffer/README: pin va content lock qoidalari, BufMappingLock bo'limlari, clock sweep (usage counter, nextVictimBuffer), buffer ring strategiyasi (15-darsda), background writer; buf_internals.h dagi BufferTag, BM_MAX_USAGE_COUNT, flag'lar"
  - id: pg-buffercache
    note: "pg_buffercache moduli: pg_buffercache view (bufferid, relfilenode, relforknumber, relblocknumber, isdirty, usagecount, pinning_backends), pg_buffercache_summary, pg_buffercache_evict_relation; view buffer manager lock'larini olmasligi sababli natija butunlay izchil emasligi"
  - id: suzuki
    note: "The Internals of PostgreSQL: buffer manager tuzilishi (buffer table, buffer descriptor, buffer pool) va clock sweep tushunchasi uchun umumiy fon; barcha raqamlar va xulq PostgreSQL 19 kodi, hujjati va laboratoriyasidan tekshirilgan"
quiz:
  - q: "Ikkinchi marta bajarilgan bir xil SELECT count(*) FROM t birinchisidan tez va EXPLAIN (ANALYZE, BUFFERS) da 'shared hit=18' ko'rsatdi, birinchisida esa 'shared read=18' edi. Bu nimani bildiradi?"
    options:
      - "Ikkinchi so'rovda indeks ishlatilgan"
      - "Planner ikkinchi marta boshqa reja tanlagan"
      - "read sahifa shared buffers'da topilmay, diskdan (yoki OS keshidan) o'qilganini, hit esa shared buffers'da tayyor turganini bildiradi"
      - "hit sahifalar o'zgartirilganini, read esa faqat o'qilganini bildiradi"
    answer: 2
    explain: "hit: so'ralgan sahifa buffer tag bo'yicha shared buffers hash jadvalidan topildi. read: topilmadi, buffer manager boshqa sahifani siqib chiqarib (yoki bo'sh buffer olib) sahifani fayldan o'qidi; bu fayl o'qish OS page cache'dan ham bo'lishi mumkin (15-dars). Laboratoriyada jadval buffer'dan chiqarilgach birinchi o'tish 18 read, ikkinchisi 18 hit berdi."
  - q: "Buffer'ning usage_count qiymati nimaga xizmat qiladi va chegarasi qancha?"
    options:
      - "Shu sahifani nechta backend o'qiyotganini sanaydi, chegarasi yo'q"
      - "Sahifa nechta marta o'zgartirilganini sanaydi, chegarasi 255"
      - "Sahifaning diskdagi nusxasi nechta ekanini ko'rsatadi"
      - "Buffer pin qilingan sayin oshadi (eng ko'pi 5), clock sweep uni har o'tishda kamaytiradi; 0 ga yetib pin qilinmagan buffer almashtirishga nomzod bo'ladi"
    answer: 3
    explain: "usage_count BM_MAX_USAGE_COUNT = 5 bilan cheklangan. Tez-tez ishlatiladigan sahifa 5 ga yetadi va clock hand'ning bir necha aylanishiga chidaydi, bir marta o'qilgan sahifa esa tez 0 ga tushadi. Laboratoriyada jadvalni birinchi o'qishdan keyin usagecount 1, ikkinchisidan keyin 2, beshinchidan keyin 5 edi va keyingi o'qishlar uni oshirmadi. Pin soni (pinning_backends) alohida hisoblagich."
  - q: "Bitta backend ochiq kursor orqali jadvalni o'qiyapti (FETCH 1 qildi). pg_buffercache'da shu jadvalning ikkita buffer'i pinning_backends = 1 ko'rsatdi. Kursor yopilgach?"
    options:
      - "Pin'lar yopishdan keyin ham transaction oxirigacha turadi"
      - "Pin'lar olib tashlanadi: skan sahifa bilan ishlashni tugatgach pin bo'shatiladi, hech narsa transaction chegarasidan o'tmaydi"
      - "Pin'lar VACUUM ishga tushguncha qoladi"
      - "Pin'lar abadiy qoladi, buffer'ni faqat qayta ishga tushirish bo'shatadi"
    answer: 1
    explain: "Pin buffer'ni almashtirishdan himoya qiladi: pin'langan buffer boshqa sahifa uchun olinmaydi. README: skan joriy sahifani u bilan ishlab bo'lguncha ushlab turishi mumkin, lekin pin transaction chegarasidan o'tmaydi. Laboratoriyada kursorni yopgandan keyin pin'langan buffer 0 ga tushdi. Shuning uchun uzoq ochiq kursor yoki skan sahifaning cleanup lock'ini (VACUUM va pruning uchun kerak) kechiktirishi mumkin."
  - q: "Backend yangi sahifani o'qimoqchi, clock hand ko'rsatgan buffer dirty, pin'lanmagan va usage_count = 0. Nima bo'ladi?"
    options:
      - "Backend buffer'ni darhol yangi sahifa bilan ustidan yozadi, o'zgarishlar yo'qoladi"
      - "Backend avval dirty sahifani diskka yozadi (WAL shu sahifaning LSN'igacha yozilgan bo'lishi kerak), keyin buffer'ni yangi sahifaga beradi"
      - "Backend dirty buffer'ni o'tkazib yuboradi va hech qachon ishlatmaydi"
      - "Backend checkpoint tugashini kutadi"
    answer: 1
    explain: "README: tanlangan buffer dirty bo'lsa, uni qayta ishlatishdan oldin yozish kerak. Sahifani diskka yozishdan oldin uning o'zgarishlarini tasvirlovchi WAL yozuvlari diskka tushgan bo'lishi shart (sahifa LSN'i, 8-dars; 73-dars). Backend yozishi sekin yo'l: shu sababli background writer va checkpointer oldindan dirty sahifalarni yozib boradi."
  - q: "pg_buffercache orqali 128 MB shared_buffers bilan jami nechta buffer ko'rinadi va nega?"
    options:
      - "16384: 128 MB / 8 KB, har buffer bitta sahifa"
      - "128: bir buffer bitta megabayt"
      - "131072: bir buffer bitta kilobayt"
      - "Soni jadvallar soniga bog'liq"
    answer: 0
    explain: "shared_buffers = 128MB va BLCKSZ = 8 KB, ya'ni 128 * 1024 / 8 = 16384 buffer. pg_buffercache bufferid bo'yicha har buffer uchun bir qator qaytaradi, ishlatilmaganlarning maydonlari bufferid'dan tashqari NULL. Laboratoriyada count(*) aynan 16384 chiqdi."
  - q: "Quyidagilardan qaysi biri dirty buffer'ni diskka yozmaydi?"
    options:
      - "Background writer"
      - "Checkpointer"
      - "Backend, almashtirish uchun dirty buffer tanlaganda"
      - "SELECT'ni bajarayotgan backend har safar o'qigan sahifasini yozadi"
    answer: 3
    explain: "Dirty buffer'larni uch manba yozadi: background writer (clock hand oldida dirty, pin'lanmagan, usage_count = 0 buffer'larni), checkpointer (checkpoint paytida hammasini) va backend (o'zi tanlagan victim dirty bo'lsa). Oddiy o'qish dirty bo'lmagan sahifani yozmaydi; sahifa faqat o'zgartirilgandan keyin dirty bo'ladi. Laboratoriyada bitta UPDATE bitta buffer'ni dirty qildi, CHECKPOINT esa dirty sonini 0 ga tushirdi."
  - q: "Nega buffer'ning content lock'i bilan pin bir narsa emas?"
    options:
      - "Ular bir xil, faqat nomi boshqa"
      - "Pin buffer'ni almashtirishdan saqlaydi va uzoq ushlanishi mumkin; content lock sahifa ma'lumotiga kirish huquqi, qisqa muddatli (shared/exclusive)"
      - "Pin faqat yozish uchun, content lock faqat o'qish uchun"
      - "Content lock disk fayliga, pin esa xotiraga tegishli"
    answer: 1
    explain: "README: sahifa bilan ishlash uchun avval pin, so'ng kerakli content lock olinadi. Sahifadan tuple o'qish uchun pin va kamida shared lock, tuple qo'shish yoki xmin/xmax o'zgartirish uchun exclusive lock kerak; tuple'ni topgach lock'ni qo'yib yuborib, pin ushlanib qolishi mumkin. Content lock qisqa, pin esa uzun bo'la oladi. PostgreSQL 19 da share-exclusive rejimi qo'shilgan."
  - q: "shared_buffers ni 25% RAM atrofida boshlash tavsiyasi (hujjat) nega 'ko'proq doim yaxshi' emas?"
    options:
      - "PostgreSQL 40% dan ortiq RAM'ni umuman ishlatolmaydi"
      - "Ko'p shared_buffers PostgreSQL'ni sekin ishga tushiradigan yagona sabab"
      - "Katta shared_buffers jadval fayllarini siqib qo'yadi"
      - "PostgreSQL OS page cache'ga ham tayanadi; hujjat 40% dan ortiq ajratish kam hollarda yaxshiroq ishlashini aytadi, katta shared_buffers esa max_wal_size ni ham oshirishni talab qiladi"
    answer: 3
    explain: "Hujjat dedicated server uchun 25% RAM'ni boshlang'ich qiymat deydi, 40% dan ortig'i kamdan-kam yaxshi ishlaydi, chunki OS keshi ham ishtirok etadi (double buffering, 15-dars). Katta shared_buffers ko'proq dirty ma'lumot to'plashi mumkin, shu sabab max_wal_size ham oshiriladi. Bu chegara qat'iy emas va ish yukiga bog'liq: o'lchash kerak (92-dars)."
task:
  title: "Sovuq kesh"
  prompt: |
    Starter `cache_demo` jadvalini yaratadi (2000 qator). Yangi yozilgan sahifalar buffer'larda dirty va `usage_count` 5 da turibdi. Vazifa: kesh holatini boshqaring. Avval hamma o'zgarishlarni diskka tushiring (dirty qolmasin), jadvalni shared buffers'dan chiqaring, so'ng uni to'liq ikki marta o'qib, hamma sahifa keshga qaytsin va `usage_count` aynan 2 bo'lsin.

    Talablar:

    - `cache_demo` asosiy fork'ining hech bir buffer'i dirty bo'lmasin;
    - jadvalning hamma sahifasi shared buffers'da bo'lsin;
    - hamma buffer'da `usagecount = 2`;
    - jadvalda 2000 qator.

    Maslahat: `VACUUM` sahifalarda hint bit'larni o'rnatadi, shuning uchun keyingi o'qishlar sahifani qayta dirty qilmaydi.
  lang: sql
  starter: |
    create extension pg_buffercache;
    create table cache_demo (id int, pad text) with (autovacuum_enabled = off);
    insert into cache_demo select g, repeat('c', 100) from generate_series(1, 2000) g;

    select count(*) as pages,
           count(*) filter (where isdirty) as dirty,
           max(usagecount) as max_uc
    from pg_buffercache
    where relfilenode = pg_relation_filenode('cache_demo') and relforknumber = 0;
  solution: |
    create extension pg_buffercache;
    create table cache_demo (id int, pad text) with (autovacuum_enabled = off);
    insert into cache_demo select g, repeat('c', 100) from generate_series(1, 2000) g;

    vacuum cache_demo;
    checkpoint;
    select * from pg_buffercache_evict_relation('cache_demo');
    select count(*) from cache_demo;
    select count(*) from cache_demo;

    select count(*) as pages,
           count(*) filter (where isdirty) as dirty,
           max(usagecount) as max_uc
    from pg_buffercache
    where relfilenode = pg_relation_filenode('cache_demo') and relforknumber = 0;
  solutionNotes: |
    - Yangi yozilgan sahifalar dirty: ularning diskdagi nusxasi eski. `CHECKPOINT` hamma dirty buffer'ni diskka yozadi (75-dars). Undan oldin `VACUUM` hint bit'larni o'rnatib qo'yadi; aks holda keyingi birinchi `SELECT` sahifalarni hint bit sabab yana dirty qilardi (18-dars).
    - `pg_buffercache_evict_relation` jadvalning pin'lanmagan buffer'larini chiqaradi. Dirty buffer'lar avval yoziladi (`buffers_flushed`), shuning uchun eviction'dan oldin `CHECKPOINT` shart emas, lekin tartibni aniq qilish uchun qulay.
    - Birinchi o'qish sahifalarni diskdan olib keladi (`usage_count` 1), ikkinchisi 2 ga oshiradi. `usage_count` pin qilingan sari 5 gacha o'sadi, shuning uchun uchinchi o'qish natijani buzgan bo'lardi.
    - `VACUUM` ham sahifalarni buffer'larga olib keladi, lekin eviction undan keyin bajariladi, shuning uchun eski usage_count qolmaydi.
    - Production'da bunday qo'lda boshqaruv kam kerak bo'ladi. Cold cache testlari uchun yoki qayta ishga tushgandan keyingi isitish uchun `pg_prewarm` (agar o'rnatilgan bo'lsa) ishlatiladi.
  checklist:
    - "Hamma o'zgarishlar diskka yozilgan: dirty buffer yo'q (CHECKPOINT)"
    - "Jadval shared buffers'dan chiqarilgan (pg_buffercache_evict_relation)"
    - "Jadval ikki marta o'qilgan: usagecount aynan 2"
    - "Hamma sahifa keshda (count = sahifalar soni)"
---

## Muammo

Server hozirgina qayta ishga tushdi. Birinchi hisobot so'rovi sezilarli sekin ishlaydi. Ikkinchi marta shu so'rov ancha tez. Bir soat o'tgach jadval yana "sovuq": boshqa katta so'rov kelib, kerakli sahifalarni shared buffers dan siqib chiqardi. Sekinlik qayerdan keladi, tezlik qayerga ketadi?

Javob shared buffers'da. PostgreSQL jadval yoki indeks sahifasini hech qachon diskdan bevosita ishlatmaydi: hamma sahifa avval xotiradagi umumiy massivga o'qiladi va o'zgarishlar ham avval shu massivda bo'ladi. Savollar uchta. Sahifa allaqachon shu massivdami, buni qanday tez bilish mumkin? Massiv to'lganda yangi sahifa uchun qaysi eski sahifani chiqarish kerak? O'zgargan ("dirty") sahifa diskka qachon va kim tomonidan yoziladi? Shu uch savolga buffer manager javob beradi.

## Asosiy g'oya

Shared buffers: server ishga tushganda ajratiladigan umumiy xotira (3-dars), `BLCKSZ` (8 KB) o'lchamli slotlar massivi. `shared_buffers` default'da 128MB (`config.sgml`), ya'ni 128 MB / 8 KB = 16384 slot. Har slotga bitta sahifa sig'adi: jadval, indeks yoki boshqa relation sahifasi, istalgan fork'dan.

Har slotning o'z sarlavhasi (buffer descriptor) bor. Unda:

- buffer tag: sahifaning "manzili": tablespace, database, relation file number, fork va blok raqami;
- reference count, ya'ni pin soni: shu paytda nechta backend bu buffer'ni ushlab turibdi;
- usage count: tez-tez ishlatilishning o'lchovi, eng ko'pi 5;
- flag'lar: `BM_VALID` (ma'lumot to'g'ri), `BM_DIRTY` (diskka yozish kerak), `BM_IO_IN_PROGRESS` (o'qish yoki yozish davom etmoqda) va boshqalar.

Sahifa kerak bo'lganda backend uning tag'ini hisoblaydi va hash jadvaldan (buffer mapping) qidiradi.

```mermaid
flowchart TD
    A["backend: sahifa kerak (tag)"] --> B{"hash jadvalda bormi?"}
    B -->|"ha: hit"| C["pin qilish, usage_count + 1"]
    B -->|"yo'q: read"| D["clock sweep: victim buffer tanlash"]
    D --> E{"victim dirty mi?"}
    E -->|"ha"| F["avval WAL, keyin sahifani diskka yozish"]
    E -->|"yo'q"| G["sahifani fayldan o'qish"]
    F --> G
    G --> C
    C --> H["content lock bilan sahifani o'qish yoki o'zgartirish"]
    H --> I["pin ni bo'shatish"]
```

Topilsa (hit) ish tez: xotira o'qish. Topilmasa (read) buffer manager bo'sh yoki almashtiriladigan buffer tanlaydi, kerak bo'lsa eski sahifani yozadi va yangisini o'qiydi. Shu yerda "read" OS page cache'dan ham bo'lishi mumkin: ikki keshni 15-darsda ajratamiz.

## Chuqurroq: pin, clock sweep, dirty buffer

### Tag, hash jadval va ulardagi qulflar

Hash jadval "tag -> buffer raqami" xaritasi. Uni himoya qiluvchi qulf 128 ta bo'limga (`NUM_BUFFER_PARTITIONS`) bo'lingan: tag hash'ining quyi bitlari qaysi bo'lim ekanini belgilaydi. Mavjudlikni tekshirish uchun shared lock yetadi. Exclusive lock faqat buffer boshqa sahifaga tayinlanayotganda kerak, ya'ni sahifa keshda yo'q va diskdan o'qiladigan holatda, bu holat baribir sekin. Shu sababli ko'p backend parallel ishlaganda ham xaritaga kirish tor joy bo'lmaydi.

### Pin va content lock

Buffer bilan ishlash uchun ikki alohida mexanizm bor.

**Pin** (reference count): backend buffer'ni "ushlab turibman" deydi. Pin'lanmagan buffer istalgan paytda boshqa sahifa uchun olinishi mumkin, shuning uchun pin'siz unga tegib bo'lmaydi. Pin uzoq ushlanishi normal: README ga ko'ra ketma-ket skan joriy sahifada hamma tuple'ni ko'rib chiqquncha pin ushlab turadi. Lekin pin transaction chegarasidan o'tmaydi.

**Content lock**: sahifa mazmuniga kirish huquqi, qisqa muddatli. Sahifadan tuple o'qish uchun pin va kamida shared lock, tuple qo'shish yoki `xmin`/`xmax` ni o'zgartirish uchun exclusive lock kerak. Tuple ko'rinishi aniqlangach lock qo'yib yuboriladi, pin esa tuple ma'lumotlariga ishora qilib turishi uchun qoladi. PostgreSQL 19 da uchinchi rejim, share-exclusive qo'shilgan: hint bit'larni yozish va buffer'ni diskka yozish uchun kerak (README, qoida 4 va 6). Bunga mos ravishda 19 ning wait event'lari ham o'zgardi: `BufferShared`, `BufferShareExclusive`, `BufferExclusive`.

Tuple'ni jismoniy olib tashlash va sahifani siqish (VACUUM va pruning, 30 va 34-darslar) uchun yanada qattiq shart: exclusive lock va boshqa hech kim pin'lamagan bo'lishi (cleanup lock). Pin'ni ushlab turgan uzoq ochiq kursor yoki skan shuning uchun VACUUM'ni kechiktirishi mumkin. Laboratoriyada ochiq kursor `FETCH 1` dan keyin ikkita sahifani pin'lab turdi (joriy sahifa va skan oldindan o'qiyotgan keyingisi), kursor yopilgach pin'langan buffer qolmadi.

### Clock sweep

Keshda joy tugaganda victim tanlanadi. PostgreSQL oddiy clock-sweep ishlatadi:

1. Har buffer'da usage count bor; buffer pin qilinganda u oshadi, eng ko'pi `BM_MAX_USAGE_COUNT = 5`.
2. "Soat strelkasi" `nextVictimBuffer` buffer'lar bo'ylab aylana bo'ylab yuradi.
3. Strelka ko'rsatgan buffer pin'langan yoki usage count > 0 bo'lsa, tegilmaydi: usage count bittaga kamayadi va strelka keyingisiga o'tadi.
4. Pin'lanmagan va usage count = 0 bo'lgan birinchi buffer victim bo'ladi.

Natija: sahifa qanchalik tez-tez ishlatilsa, strelkaning shuncha ko'p aylanishiga chidaydi (eng ko'pi 5 aylanish), bir marta o'qilgan sahifa esa tez siqib chiqariladi. Bu LRU emas: vaqt tartibi saqlanmaydi, faqat "yaqinda ishlatilganmi" degan qo'pol belgi bor. Buning arzonligi asosiy ustunlik: usage count'ni oshirish buffer sarlavhasi uchun baribir olinadigan lock ichida bajariladi.

### Dirty buffer va kim yozadi

Sahifa o'zgartirilganda (`INSERT`, `UPDATE`, `DELETE`, hint bit) buffer `BM_DIRTY` bo'ladi: uning xotiradagi nusxasi diskdagidan yangi. Diskka yozish darhol shart emas, chunki WAL (73-dars) o'zgarishni saqlaydi. Lekin sahifani yozishdan oldin uning o'zgarishlarini tasvirlovchi WAL yozuvlari (sahifa LSN'igacha, 8-dars) diskka tushgan bo'lishi kerak. Yozishni uch jarayon bajaradi:

- background writer: strelka oldidagi dirty, pin'lanmagan, usage count = 0 buffer'larni oldindan yozadi, shunda backend'lar tayyor buffer topadi (`bgwriter_delay`, `bgwriter_lru_maxpages`, 3 va 7-darslar);
- checkpointer: checkpoint paytida hamma dirty buffer'ni yozadi (75-dars);
- backend: o'zi tanlagan victim dirty bo'lsa, ko'chirishdan oldin o'zi yozadi. Bu sekin yo'l: so'rov diskka yozishni kutadi.

### Kuzatish

`pg_buffercache` moduli har buffer uchun bir qator beradi: `bufferid`, `relfilenode`, `reltablespace`, `reldatabase`, `relforknumber`, `relblocknumber`, `isdirty`, `usagecount`, `pinning_backends`. Hujjat bir muhim eslatma qiladi: view buffer manager lock'larini olmaydi, shuning uchun u normal ishga kam xalaqit beradi, lekin natija butun buffer'lar bo'yicha izchil emas (har buffer ichki izchil). `pg_buffercache_summary()` arzonroq umumiy ko'rsatkichlar beradi. `pg_buffercache_evict_relation()` relation'ning pin'lanmagan buffer'larini chiqarib yuboradi (faqat superuser), sovuq kesh tajribalari uchun qulay. `EXPLAIN (ANALYZE, BUFFERS)` esa bitta so'rov uchun `shared hit`, `read`, `dirtied`, `written` ni ko'rsatadi. Umumiy statistika: `pg_stat_bgwriter` (`buffers_clean`, `buffers_alloc`), `pg_stat_checkpointer` (`buffers_written`), `pg_stat_io` (`hits`, `evictions`, `reuses` kabi ustunlar, backend turlari bo'yicha).

## Misol: buffer'larni to'g'ridan-to'g'ri ko'ramiz

Birinchi tajriba: hajm, dirty buffer va `CHECKPOINT`. Yangi yozilgan sahifalar dirty bo'ladi, `CHECKPOINT` ularni diskka yozadi.

```pg run
create extension pg_buffercache;
show shared_buffers;
select count(*) as buffers from pg_buffercache;

create table t (id int, pad text) with (autovacuum_enabled = off);
insert into t select g, repeat('x', 100) from generate_series(1, 1000) g;
select count(*) filter (where isdirty) as dirty, count(*) as pages
from pg_buffercache where relfilenode = pg_relation_filenode('t') and relforknumber = 0;

vacuum t;
checkpoint;
select count(*) filter (where isdirty) as dirty, count(*) as pages
from pg_buffercache where relfilenode = pg_relation_filenode('t') and relforknumber = 0;
```

```text
 shared_buffers
----------------
 128MB
(1 row)

 buffers
---------
 16384
(1 row)

 dirty | pages
-------+-------
 18    | 18
(1 row)

 dirty | pages
-------+-------
 0     | 18
(1 row)
```

`shared_buffers` 128MB, buffer'lar soni 16384 (128 MB / 8 KB). 1000 qator 18 sahifa bo'ldi va INSERT'dan keyin hammasi dirty. `CHECKPOINT` dan keyin sahifalar keshda qoldi (`pages = 18`), lekin dirty yo'q: ular diskka yozildi, keshdan chiqarilmadi. Dirty va keshdagi bu ikki xossa mustaqil.

Ikkinchi tajriba: hit va read, usage count. `pg_buffercache_evict_relation` jadvalni keshdan chiqaradi va keyin o'qishlar sonini ko'ramiz.

```pg run
create extension pg_buffercache;
create table t (id int, pad text) with (autovacuum_enabled = off);
insert into t select g, repeat('x', 100) from generate_series(1, 1000) g;
vacuum t;
checkpoint;
select * from pg_buffercache_evict_relation('t');
select count(*) as pages from pg_buffercache where relfilenode = pg_relation_filenode('t') and relforknumber = 0;

explain (analyze, buffers, costs off, timing off, summary off) select count(*) from t;
select count(*) as pages, min(usagecount) as min_uc, max(usagecount) as max_uc
from pg_buffercache where relfilenode = pg_relation_filenode('t') and relforknumber = 0;

explain (analyze, buffers, costs off, timing off, summary off) select count(*) from t;
select count(*) as pages, min(usagecount) as min_uc, max(usagecount) as max_uc
from pg_buffercache where relfilenode = pg_relation_filenode('t') and relforknumber = 0;

select count(*) from t;
select count(*) from t;
select count(*) from t;
select count(*) as pages, min(usagecount) as min_uc, max(usagecount) as max_uc
from pg_buffercache where relfilenode = pg_relation_filenode('t') and relforknumber = 0;

select count(*) from t;
select count(*) from t;
select count(*) as pages, min(usagecount) as min_uc, max(usagecount) as max_uc
from pg_buffercache where relfilenode = pg_relation_filenode('t') and relforknumber = 0;
```

```text
 buffers_evicted | buffers_flushed | buffers_skipped
-----------------+-----------------+-----------------
 22              | 0               | 0
(1 row)

 pages
-------
 0
(1 row)

Aggregate (actual rows=1.00 loops=1)
  Buffers: shared read=18
  ->  Seq Scan on t (actual rows=1000.00 loops=1)
        Buffers: shared read=18
Planning:
  Buffers: shared hit=2

 pages | min_uc | max_uc
-------+--------+--------
 18    | 1      | 1
(1 row)

Aggregate (actual rows=1.00 loops=1)
  Buffers: shared hit=18
  ->  Seq Scan on t (actual rows=1000.00 loops=1)
        Buffers: shared hit=18

 pages | min_uc | max_uc
-------+--------+--------
 18    | 2      | 2
(1 row)

 count
-------
 1000
(1 row)

 count
-------
 1000
(1 row)

 count
-------
 1000
(1 row)

 pages | min_uc | max_uc
-------+--------+--------
 18    | 5      | 5
(1 row)

 count
-------
 1000
(1 row)

 count
-------
 1000
(1 row)

 pages | min_uc | max_uc
-------+--------+--------
 18    | 5      | 5
(1 row)
```

`pg_buffercache_evict_relation` 22 buffer chiqardi: 18 tasi asosiy fork, qolganlari FSM va VM sahifalari (12-dars); hammasi toza (`buffers_flushed = 0`), chunki oldin `CHECKPOINT` bo'lgan. Eviction'dan keyin jadvalning buffer'lari 0. Birinchi o'qish 18 sahifani diskdan oldi (`shared read=18`) va ular usage count 1 bilan keshga tushdi. Ikkinchi o'qish 18 hit berdi va usage count 2 ga oshdi. Yana uch o'qishdan keyin 5 ga yetdi; ikki o'qishdan keyin ham 5 qoldi: 5 chegarasi.

Uchinchi tajriba: pin. Ochiq kursor sahifani pin'lab turadi.

```pg run
create extension pg_buffercache;
create table t (id int, pad text) with (autovacuum_enabled = off);
insert into t select g, repeat('x', 100) from generate_series(1, 1000) g;
begin;
declare c cursor for select * from t;
fetch 1 from c;
select relblocknumber, pinning_backends from pg_buffercache
where relfilenode = pg_relation_filenode('t') and relforknumber = 0 and pinning_backends > 0;
close c;
select count(*) as pinned from pg_buffercache where relfilenode = pg_relation_filenode('t') and pinning_backends > 0;
commit;
```

```text
 id | pad
----+------------------------------------------------------------------------------------------------------
 1  | xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
(1 row)

 relblocknumber | pinning_backends
----------------+------------------
 0              | 1
 1              | 1
(2 rows)

 pinned
--------
 0
(1 row)
```

`FETCH 1` bitta qator qaytardi, lekin 0 va 1-sahifalar `pinning_backends = 1` bilan pin'langan: 0-sahifa joriy, 1-sahifa skan oldindan o'qiyotgan sahifa. `CLOSE` dan keyin pin yo'q. Pin'langan buffer clock sweep'ga victim bo'la olmaydi.

To'rtinchi tajriba: bitta UPDATE nechta buffer'ni dirty qiladi. `fillfactor = 90` bilan sahifalarda joy bor (13-dars), shuning uchun yangi versiya o'sha sahifaga tushadi.

```pg run
create extension pg_buffercache;
create table t (id int primary key, pad text) with (fillfactor = 90, autovacuum_enabled = off);
insert into t select g, repeat('x', 100) from generate_series(1, 1000) g;
vacuum analyze t;
checkpoint;
select count(*) filter (where isdirty) as dirty, count(*) as pages
from pg_buffercache where relfilenode = pg_relation_filenode('t') and relforknumber = 0;

update t set pad = 'y' where id = 5;
select relblocknumber, isdirty from pg_buffercache
where relfilenode = pg_relation_filenode('t') and relforknumber = 0 and isdirty order by 1;

checkpoint;
select count(*) filter (where isdirty) as dirty from pg_buffercache
where relfilenode = pg_relation_filenode('t') and relforknumber = 0;
```

```text
 dirty | pages
-------+-------
 0     | 20
(1 row)

 relblocknumber | isdirty
----------------+---------
 0              | t
(1 row)

 dirty
-------
 0
(1 row)
```

Toza jadvalda (`dirty = 0`) bitta qatorning UPDATE'i faqat 0-sahifani dirty qildi. Keyingi `CHECKPOINT` uni yana toza qildi. Shu tarzda dirty buffer'lar yig'ilib, checkpoint'larda yoki background writer orqali diskka tushadi: UPDATE'ning o'zi sahifani yozmaydi.

### Mashq: sovuq kesh

Starter 2000 qatorli jadvalni yaratadi: sahifalar dirty, usage count 5. Vazifa: hamma o'zgarishlarni diskka tushiring, jadvalni keshdan chiqaring va uni aynan ikki marta o'qing: hamma sahifa keshda, toza va `usagecount = 2` bo'lsin.

```pg run
create extension pg_buffercache;
create table cache_demo (id int, pad text) with (autovacuum_enabled = off);
insert into cache_demo select g, repeat('c', 100) from generate_series(1, 2000) g;

select count(*) as pages,
       count(*) filter (where isdirty) as dirty,
       max(usagecount) as max_uc
from pg_buffercache
where relfilenode = pg_relation_filenode('cache_demo') and relforknumber = 0;
```

```pg test
select 'hech bir buffer dirty emas' as test,
       (select count(*) from pg_buffercache
        where relfilenode = pg_relation_filenode('cache_demo') and relforknumber = 0 and isdirty) = 0 as ok;
select 'hamma sahifa shared buffers da' as test,
       (select count(*) from pg_buffercache
        where relfilenode = pg_relation_filenode('cache_demo') and relforknumber = 0) = pg_relation_size('cache_demo') / 8192 as ok;
select 'hamma buffer da usagecount = 2' as test,
       (select count(*) from pg_buffercache
        where relfilenode = pg_relation_filenode('cache_demo') and relforknumber = 0 and usagecount <> 2) = 0 as ok;
select 'jadvalda 2000 qator' as test,
       (select count(*) from cache_demo) = 2000 as ok;
```

## Qachon qo'llamaslik kerak

- `shared_buffers` ni "ko'proq doim yaxshi" deb oshirmang. Hujjat dedicated server uchun 25% RAM'ni boshlang'ich qiymat deydi va 40% dan ortig'i kamdan-kam yaxshiroq ishlashini aytadi, chunki PostgreSQL OS keshiga ham tayanadi (15-dars). Oshirganda `max_wal_size` ham oshiriladi. Qiymat faqat o'lchov bilan (`pg_stat_io`, hit nisbati, 92-dars) tasdiqlanadi.
- `pg_buffercache` ni tez-tez va hamma buffer bo'ylab so'rovlarga qo'ymang. View 16384 va undan ko'p qatorni o'qiydi; katta serverda (millionlab buffer) har so'rov sezilarli ish. Umumiy holat uchun `pg_buffercache_summary()` arzonroq. Natija izchil snapshot emas, shuning uchun aniq hisob-kitob uchun ishlatmang.
- `pg_buffercache_evict_*` funksiyalarini production'da "keshni tozalash" uchun ishlatmang: ular faqat tajriba va tashxis uchun. Keshni evict qilish ma'lumotni yo'qotmaydi, lekin keyingi so'rovlar sovuq o'qishga tushadi.
- Hit nisbatiga ko'r-ko'rona ishonmang. Yuqori nisbat sekin so'rovni yo'q qilmaydi (masalan, juda ko'p sahifa keshdan o'qilsa ham CPU band) va past nisbat doim muammo emas (katta bir martalik skan). `EXPLAIN (ANALYZE, BUFFERS)` bilan aniq so'rovni ko'ring.
- Clock sweep'ni "LRU" deb tasavvur qilmang. Strelka tartib bilan emas, buffer indekslari bo'yicha yuradi; sahifa "eng uzoq ishlatilmagan" bo'lgani uchun emas, usage count 0 ga tushgani uchun chiqariladi.

## Production'da

- Kesh ishlashini ko'ring: `EXPLAIN (ANALYZE, BUFFERS)` da `shared hit`, `read`, `dirtied`, `written`; tizim bo'yicha `pg_stat_io` va `pg_stat_bgwriter`. Backend'lar ko'p yozayotgan bo'lsa (o'zi dirty victim yozadi), background writer yetarli ishlamayapti yoki checkpoint sozlamalari noto'g'ri: 75-dars.
- Restartdan keyin kesh bo'sh: birinchi so'rovlar sekin. `pg_prewarm` kengaytmasi bor muhitda kesh isitiladi; yo'q bo'lsa, muhim jadvallarni bir marta o'qish (masalan, tashxis so'rovi) shunday ta'sir qiladi. Isitilgan sahifalar `usage_count` ni osha oladi, lekin hajmi `shared_buffers` bilan cheklangan.
- Pin va cleanup lock: uzoq ochiq kursor yoki tranzaksiya VACUUM va pruning'ni kechiktiradi. `pg_stat_activity.wait_event` da `BufferCleanup` kutishini (PostgreSQL 19 dagi nomi) kuzating: u cleanup lock kutilayotganini bildiradi (28 va 30-darslar).
- `pg_buffercache` ni tashxis uchun: qaysi relation shared buffers'ni ko'proq egallayotganini `reldatabase` va `pg_class` bilan bog'lab ko'ring. Bog'lanishni faqat joriy database yoki 0 bilan cheklang (hujjat shuni tavsiya qiladi).
- Katta ketma-ket skanlar va VACUUM butun keshni almashtirmaydi: ular kichik halqa (ring) ishlatadi. Bu 15-darsning mavzusi.

## Xulosa

- Hamma sahifa shared buffers orqali o'tadi: 8 KB li slotlar massivi (128MB default'da 16384 slot), har slotning sarlavhasida tag, pin soni, usage count va flag'lar bor. Sahifa tag bo'yicha hash jadvaldan qidiriladi.
- Pin buffer'ni almashtirishdan saqlaydi va uzoq ushlanishi mumkin (transaction chegarasidan o'tmaydi); content lock qisqa va sahifa ma'lumotiga kirishni boshqaradi. VACUUM va pruning'ga cleanup lock (boshqa pin yo'q) kerak.
- Clock sweep: usage count pin qilinganda 5 gacha oshadi, strelka o'tganda kamayadi; pin'lanmagan, usage count = 0 buffer victim bo'ladi. Bu LRU emas.
- O'zgargan buffer dirty bo'ladi va darhol yozilmaydi; WAL oldin diskka tushadi. Dirty buffer'ni background writer, checkpointer yoki victim sifatida tanlagan backend yozadi.
- `pg_buffercache` va `EXPLAIN (ANALYZE, BUFFERS)` (`hit`, `read`, `dirtied`, `written`) keshni ko'rsatadi. Keyingi dars: ring buffer, OS page cache va double buffering.
