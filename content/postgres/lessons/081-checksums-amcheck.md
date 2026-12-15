---
n: 81
slug: checksums-amcheck
title: "Data checksums, korrupsiya va amcheck"
summary: "Data checksums har data sahifasining yozilishida hisoblanadi va o'qilganda tekshiriladi: disk yoki fayl tizimi sahifani buzsa, server buni xato bilan bildiradi. Lekin ular mantiqiy korrupsiyani (index'ning heap bilan mos kelmasligi, noto'g'ri IMMUTABLE funksiya, o'zgargan collation) topa olmaydi: buni amcheck (bt_index_check, bt_index_parent_check, verify_heapam, pg_amcheck) qiladi. Laboratoriyada sahifa checksum'i, block raqamiga bog'liqligi, amcheck natijalari va heapallindexed'ning haqiqiy xato ushlashi ko'rsatiladi."
duration: 55
sources:
  - id: pg-checksums
    note: "Data Checksums bo'limi va pg_checksums hujjati: sahifalar default checksum bilan himoyalangan, yozilganda hisoblanib o'qilganda tekshiriladi, faqat data sahifalari (ichki strukturalar va vaqtinchalik fayllar emas), butun klaster darajasida; initdb bilan o'chiriladi, keyin faqat oflayn yoqiladi yoki o'chiriladi (pg_checksums --enable, --disable, --check); SHOW data_checksums va pg_control_init; ignore_checksum_failure va zero_damaged_pages ogohlantirishlari; pg_stat_database.checksum_failures"
  - id: pg-amcheck
    note: "amcheck va pg_amcheck hujjatlari: bt_index_check (AccessShareLock), bt_index_parent_check (ShareLock, hot standby'da ishlamaydi, rootdescend), heapallindexed va checkunique, gin_index_check, verify_heapam (blkno, offnum, attnum, msg qatorlari, check_toast, skip, startblock, endblock); checksum topa olmaydigan mantiqiy korrupsiya, amcheck faqat korrupsiya borligini isbotlay oladi, ishlamasligini emas, umumiy tuzatish usuli yo'q"
  - id: pg-wal-reliability
    note: "WAL Reliability bo'limi: WAL yozuvlari CRC-32C bilan himoyalangan, data sahifalari default checksum bilan, WAL'dagi sahifa nusxalari doim checksum bilan himoyalangan, pg_xact kabi ichki tuzilmalar va vaqtinchalik fayllar checksum'lanmaydi, tuzatib bo'ladigan xotira xatolaridan PostgreSQL himoya qilmaydi (ECC RAM kutiladi)"
quiz:
  - q: "Index'da collation qoidalari OS yangilanishidan keyin o'zgargan, endi ba'zi so'rovlar noto'g'ri natija beradi, lekin hech qanday checksum xatosi yo'q. Nima uchun va nima bilan topish mumkin?"
    options:
      - "Checksum yoqilmagan bo'lishi kerak: yoqilgan bo'lsa bu xatoni ushlardi"
      - "Checksum sahifa baytlarining butunligini tekshiradi, mantiqiy tartibni emas. Sahifalar ichki izchil, lekin index tartibi collation bilan mos emas: bt_index_check va bt_index_parent_check aynan shuni tekshiradi"
      - "Faqat pg_checksums --check topadi"
      - "Hech narsa topa olmaydi: REINDEX qilmaslik kerak"
    answer: 1
    explain: "Checksum fizik butunlikni (bitlar yozilgan va o'qilgan bir xilligini) ko'radi. O'zgargan collation yoki noto'g'ri operator class sahifalarni buzmaydi: ular to'g'ri yozilgan, faqat tartib qoidasi o'zgargan. amcheck hujjatida aynan shu holat sanalgan: bt_index_check indeksdagi tartib invariantlarini tekshiradi. Bunday muammo ko'pincha primary va standby'dagi OS farqi bilan paydo bo'ladi."
  - q: "Mavjud klasterda data checksums yoqilmagan. Uni qanday yoqish mumkin (bu darsdagi hujjatga ko'ra)?"
    options:
      - "ALTER SYSTEM SET data_checksums = on, keyin reload"
      - "Faqat yangi klaster yaratib, initdb --no-data-checksums bilan"
      - "Server ishlayotganda SELECT pg_enable_checksums()"
      - "Serverni toza to'xtatib, pg_checksums --enable bilan; u har blokni qayta yozadi. Replikatsiyali klasterda shu amal har tugunda bajariladi"
    answer: 3
    explain: "data_checksums faqat o'qiladigan parametr. Hujjat: checksum'larni keyinroq yoqish yoki o'chirish oflayn amal: pg_checksums --enable klasterni toza to'xtatish talab qiladi va har bloki o'zgargan relation faylini joyida qayta yozadi. Replikatsiyali klasterda amal server qayta ishga tushirilishidan oldin har tugunda bajariladi. --disable esa faqat pg_control'ni yangilaydi."
  - q: "Production'da bitta sahifada checksum xatosi paydo bo'ldi va hisobot so'rovi to'xtamoqda. Muhim bo'lgan boshqa qatorlarni o'qish uchun ignore_checksum_failure = on qo'yildi. Qaysi gap to'g'ri?"
    options:
      - "Server xatoni ogohlantirishga aylantiradi va davom etadi: bu serverni qulatishi, korrupsiyani yoyishi yoki yashirishi mumkin, sahifa sarlavhasi buzilgan bo'lsa esa baribir xato bo'ladi. Faqat favqulodda ma'lumotni qutqarish uchun"
      - "Xato qaytmaydi va ma'lumot to'liq tiklanadi"
      - "Sahifa avtomatik tuzatiladi"
      - "Faqat bu sessiya emas, butun server uchun doimiy ishlaydi"
    answer: 0
    explain: "Hujjat: ignore_checksum_failure checksum xatosini ogohlantirishga aylantirib davom etadi va 'crashes, propagate or hide corruption' xavfini eslatadi. Sahifa sarlavhasi buzilgan bo'lsa xato baribir ko'tariladi. Bu sozlama sessiya darajasida o'zgaradi (superuser huquqi bilan) va default off. Maqsadi buzilmagan tuple'larni olib qolish, tuzatish emas: keyin backup'dan tiklash kerak."
  - q: "Katta production jadvalda index'ni ish vaqtida (yozuvlar to'xtatmasdan) tekshirmoqchisiz. Qaysi funksiya mos va nima uchun?"
    options:
      - "bt_index_parent_check, chunki u eng chuqur tekshiradi"
      - "verify_heapam, chunki u indekslarni tekshiradi"
      - "bt_index_check: u faqat AccessShareLock oladi (oddiy SELECT kabi), parent_check esa ShareLock oladi va INSERT, UPDATE, DELETE, VACUUM'ni to'sadi, hot standby'da ishlamaydi"
      - "gin_index_check B-tree indeksi uchun ham ishlaydi"
    answer: 2
    explain: "Hujjat: bt_index_check indeks va heap'da AccessShareLock oladi (SELECT bilan bir xil), shuning uchun jonli production'da muntazam yengil tekshiruv uchun eng yaxshi muvozanat. bt_index_parent_check parent-child invariantlarni ham tekshiradi, lekin ShareLock oladi va hot standby'da ishlatib bo'lmaydi. verify_heapam jadvalni tekshiradi, indeksni emas."
  - q: "verify_heapam('orders') hech qanday qator qaytarmadi. Bundan nima kelib chiqadi?"
    options:
      - "Jadvalda 100% korrupsiya yo'qligi isbotlandi"
      - "Bu funksiya xato yuz bersa har doim istisno ko'taradi, shuning uchun bo'sh natija xato degani"
      - "Jadval bo'sh"
      - "Funksiya topgan korrupsiya yo'q: lekin amcheck faqat korrupsiya borligini isbotlay oladi, yo'qligini emas (masalan, bufer keshidagi nusxa tekshirilgan bo'lishi, TOAST tekshirilmagan bo'lishi mumkin)"
    answer: 3
    explain: "verify_heapam har topilgan korrupsiya uchun qator (blkno, offnum, attnum, msg) qaytaradi: bo'sh natija 'topilmadi' degani. Hujjat: amcheck faqat korrupsiya mavjudligini isbotlay oladi, yo'qligini emas. Shuningdek u sahifani shared buffer'dagi ko'rinishida tekshirishi mumkin va check_toast default o'chiq (u sekin). Jadval bo'sh ekanini bu natijadan bilib bo'lmaydi."
  - q: "bt_index_check indeksda xato topdi va siz REINDEX qilib qutuldingiz deb o'ylaysiz. Hujjat bunga nima deydi?"
    options:
      - "REINDEX har doim korrupsiyani tuzatadi"
      - "amcheck xatolari soxta bo'lishi mumkin, e'tibor bermang"
      - "amcheck xato bergan bo'lsa, u hech qachon soxta (false positive) emas: umumiy tuzatish usuli yo'q, avval ildiz sababni toping, REINDEX korrupsiyani tuzatmasligi ham mumkin"
      - "Korrupsiya faqat pg_checksums bilan tuzatiladi"
    answer: 0
    explain: "Hujjat: amcheck'ning korrupsiya xatosi hech qachon false positive bo'lmasligi kerak, chunki u hech qachon bo'lmasligi kerak bo'lgan holatlarda xato beradi. Umumiy tuzatish usuli yo'q, REINDEX korrupsiyani tuzatmasligi mumkin: sabab (disk, noto'g'ri IMMUTABLE funksiya, collation, bug) aniqlanmasa u qaytadi. pageinspect tashxis uchun foydali. Heap buzilgan bo'lsa backup'dan tiklash (79-dars)."
task:
  title: "Indekslarni heapallindexed bilan tekshirish"
  prompt: |
    Boshlang'ich kod `accounts` jadvalini va `norm(email)` ifodasi bo'yicha indeksni yaratadi. Keyin `norm` funksiyasi IMMUTABLE deb belgilangan holda o'zgartiriladi (u endi boshqa natija qaytaradi): bu indeks bilan heap o'rtasida mantiqiy nomuvofiqlik yaratadi, lekin sahifalar buzilmagan, shuning uchun checksum buni sezmaydi.

    `check_index(idx)` funksiyasi indeksni amcheck bilan tekshirib `ok` yoki xato matnini qaytarishi kerak. Hozir u faqat indeks ichidagi tartibni tekshiradi va `norm` indeksidagi muammoni o'tkazib yuboradi. To'g'rilang: funksiya heap'dagi barcha tuple'lar indeksda borligini ham tekshirsin.

    `answer` view'i `accounts` jadvalining har indeksi uchun `index_name` va `status` qaytaradi (ustun nomlari o'zgarmasin). Tekshiruv: asosiy kalit indeksi `ok`, `norm` indeksi esa `ok` emas va xabarida `lacks matching index tuple` bor.
  lang: sql
  starter: |
    create extension amcheck;
    create table accounts (id int primary key, email text);

    create function norm(text) returns text language plpgsql immutable as $$
    begin
      return lower($1);
    end $$;

    insert into accounts select g, 'User' || g || '@Example.com' from generate_series(1, 100) g;
    create index accounts_norm_idx on accounts (norm(email));

    -- "yangilanish": funksiya natijasi o'zgardi, lekin indeks eski qiymatlarni saqlaydi
    create or replace function norm(text) returns text language plpgsql immutable as $$
    begin
      return upper($1);
    end $$;

    create function check_index(idx regclass) returns text language plpgsql as $$
    begin
      perform bt_index_check(idx, false);
      return 'ok';
    exception when others then
      return sqlerrm;
    end $$;

    create view answer as
    select c.relname::text as index_name, check_index(c.oid) as status
    from pg_index i
    join pg_class c on c.oid = i.indexrelid
    join pg_class t on t.oid = i.indrelid
    where t.relname = 'accounts';

    select * from answer order by index_name;
  solution: |
    create extension amcheck;
    create table accounts (id int primary key, email text);

    create function norm(text) returns text language plpgsql immutable as $$
    begin
      return lower($1);
    end $$;

    insert into accounts select g, 'User' || g || '@Example.com' from generate_series(1, 100) g;
    create index accounts_norm_idx on accounts (norm(email));

    -- "yangilanish": funksiya natijasi o'zgardi, lekin indeks eski qiymatlarni saqlaydi
    create or replace function norm(text) returns text language plpgsql immutable as $$
    begin
      return upper($1);
    end $$;

    create function check_index(idx regclass) returns text language plpgsql as $$
    begin
      perform bt_index_check(idx, true);
      return 'ok';
    exception when others then
      return sqlerrm;
    end $$;

    create view answer as
    select c.relname::text as index_name, check_index(c.oid) as status
    from pg_index i
    join pg_class c on c.oid = i.indexrelid
    join pg_class t on t.oid = i.indrelid
    where t.relname = 'accounts';

    select * from answer order by index_name;
  solutionNotes: |
    - `bt_index_check(idx, false)` indeksning ichki tartibini tekshiradi: `norm` indeksi o'z ichida izchil (tuple'lar saralangan), shuning uchun u xato bermaydi. `heapallindexed => true` esa har heap tuple uchun hozirgi `norm()` bilan yangi indeks yozuvini hisoblab, uni indeksda qidiradi: eski qiymat `lower(...)`, yangisi `upper(...)`, shuning uchun `heap tuple (0,1) from table "accounts" lacks matching index tuple within index "accounts_norm_idx"` xatosi chiqadi.
    - Funksiya xatoni `sqlerrm` bilan qaytaradi (`exception when others`): amcheck B-tree funksiyalari korrupsiyani xato ko'tarib bildiradi, shuning uchun bir qancha indeksni bitta so'rovda tekshirish uchun xatoni ushlash kerak.
    - `accounts_pkey` buzilmagan: u `id` bo'yicha va hech narsa o'zgarmagan, shuning uchun `ok`. Shuning uchun faqat ifodali indeks sinadi.
    - Bunday holat checksum bilan topilmaydi: sahifalar to'g'ri yozilgan va o'qilgan, faqat IMMUTABLE va'dasi buzilgan. Chora: funksiyani qaytarish yoki indeksni `REINDEX` bilan qayta qurish (funksiya o'zgargandan keyin).
  checklist:
    - "check_index funksiyasi heapallindexed => true bilan tekshiradi"
    - "accounts_pkey uchun status ok"
    - "accounts_norm_idx uchun status ok emas"
    - "norm indeksi xabarida lacks matching index tuple bor"
---

## Muammo

Dushanba kuni e'tibor bermasdan bitta buyurtma "yo'qoladi": mijoz uni ilovada ko'radi, lekin hisobot so'rovi uni ko'rsatmaydi. Soatlab tekshirgach sabab chiqadi: buyurtmalar jadvalidagi indeks heap'dagi qatorlar bilan mos emas. Index scan bu qatorni topmaydi, seq scan topadi. Server hech qanday xato bermadi: na `invalid page`, na checksum xabari.

Boshqa safar esa teskarisi: disk kamdan-kam bitni buzdi, serverning logi `page verification failed, calculated checksum ... but expected ...` deb yozdi va so'rov `invalid page in block 4182 of relation ...` bilan to'xtadi. Birinchisi mantiqiy, ikkinchisi fizik korrupsiya. Ularni topadigan vositalar ham har xil. Bu dars ikkalasini ko'rsatadi: data checksums (fizik) va amcheck (mantiqiy), va nima uchun ikkalasi ham kerak. 73-80-darslardagi WAL va backup bilimi shu yerda yakunlanadi: korrupsiya topilganda oxirgi himoya chizig'i backup va PITR.

## Asosiy g'oya

### Korrupsiya qayerdan keladi

Hujjat sabablarni sanaydi: noto'g'ri saqlash qurilmasi yoki fayl tizimi, relation fayllarini begona dastur ustidan yozishi, xotira xatolari (PostgreSQL tuzatiladigan RAM xatolaridan himoyalamaydi, ECC kutiladi), PostgreSQL'dagi bug'lar, noto'g'ri backup va restore vositalari, foydalanuvchi xatosi, noto'g'ri operator class yoki o'zgargan collation (OS yangilanishi, primary va standby'dagi OS farqi). Birinchi guruh fizik (sahifa baytlari buzilgan), ikkinchisi mantiqiy (sahifa to'g'ri formatlangan, lekin tarkibi izchil emas).

### Data checksums

Hujjat: default bo'yicha data sahifalari checksum bilan himoyalangan. Har sahifa sarlavhasida checksum bor: u sahifa yozilganda hisoblanadi va har o'qilganda tekshiriladi. Muhim tafsilotlar:

- faqat data sahifalari himoyalangan: ichki strukturalar (`pg_xact`, `pg_multixact` va boshqalar) va vaqtinchalik fayllar emas. Ichki tuzilmalar uchun WAL yozuvlari bor, ular esa CRC-32C bilan himoyalangan; WAL'dagi sahifa nusxalari (FPI) doim checksum bilan himoyalangan (74-dars);
- checksum butun klaster darajasida: alohida baza, jadval yoki standby uchun emas;
- checksum sahifa raqamiga (block number) bog'liq: sahifani boshqa joyga nusxalasangiz, u o'qilganda xato beradi (laboratoriyada ko'ramiz);
- holatni `SHOW data_checksums` (faqat o'qiladigan) va `pg_control_init()` dagi `data_page_checksum_version` ko'rsatadi.

O'chirish `initdb` da bo'ladi. Keyinroq yoqish yoki o'chirish oflayn amal: `pg_checksums`. U serverni toza to'xtatishni talab qiladi: `--check` (default) hamma fayllarni skanerlaydi, `--enable` o'zgargan checksum'li har blokni joyida qayta yozadi, `--disable` esa faqat `pg_control` ni yangilaydi. Chiqish kodi: tekshirishda xato bo'lsa nolga teng emas. Replikatsiyali klasterda shu amal server qayta ishga tushirilishidan oldin har tugunda bajariladi. 19 versiyada checksum hisoblash mavjud bo'lsa AVX2 buyruqlaridan foydalanadi (release notes).

### Checksum xatosi nima beradi

Sahifa o'qilganda checksum mos kelmasa, server avval `WARNING: page verification failed, calculated checksum C but expected E` yozadi, so'ng so'rovni `ERROR: invalid page in block N of relation "..."` bilan to'xtatadi (`bufpage.c`, `bufmgr.c`). Shu hodisa `pg_stat_database` da hisoblanadi: `checksum_failures` va `checksum_last_failure` (checksum o'chiq bo'lsa `checksum_failures` NULL). Bu ikki ustunga alert qo'ying.

Favqulodda ma'lumotni qutqarish uchun ikki sozlama bor, ikkalasi ham xavfli:

- `ignore_checksum_failure = on`: xato ogohlantirishga aylanadi va so'rov davom etadi. Hujjat ogohlantiradi: bu serverni qulatishi, korrupsiyani yoyishi yoki yashirishi mumkin. Sahifa sarlavhasi buzilgan bo'lsa xato baribir bo'ladi. Default `off`.
- `zero_damaged_pages = on`: buzilgan sahifa sarlavhasi uchun sahifa xotirada nolga to'ldiriladi va davom etadi: sahifadagi hamma qator yo'qoladi. Hujjat: faqat tiklash umidi uzilgandan keyin. Nollangan sahifa diskka majburan yozilmaydi: keyin jadval yoki indeksni qayta yarating.

Ikkalasini ham faqat ma'lumotni boshqa joyga ko'chirib olish uchun qo'llang, so'ngra backup'dan tiklang (79-dars).

### Checksum topa olmaydigan narsa

Checksum faqat sahifa baytlarining yozilgan va o'qilgan holatda bir xil ekanini tekshiradi. Sahifa to'g'ri yozilgan, lekin mazmuni izchil emas bo'lsa, u hech narsani sezmaydi. Hujjat misollar keltiradi: asosiy jadvaldagi TOAST qiymatiga mos TOAST yozuvi yo'qligi, tuple'dagi tranzaksiya ID klaster uchun eng eski yaroqli ID'dan eskiligi. Shuningdek: indeks tartibi collation bilan mos emasligi, heap va indeks o'rtasidagi nomuvofiqlik. Bunday korrupsiya sabablari: PostgreSQL bug'lari, noto'g'ri backup va restore vositalari, foydalanuvchi xatosi. Buni amcheck topadi.

### amcheck

`amcheck` kengaytmasi relation'larning mantiqiy izchilligini tekshiradi. Asosiy funksiyalar:

| Funksiya | Nimani tekshiradi | Qulf |
|---|---|---|
| `bt_index_check(index, heapallindexed, checkunique)` | B-tree invariantlari (sahifalar tartibi) | AccessShareLock |
| `bt_index_parent_check(index, heapallindexed, rootdescend, checkunique)` | yuqoridagilar va parent-child invariantlar | ShareLock, hot standby'da ishlamaydi |
| `gin_index_check(index)` | GIN indeksining parent-child va balanslilik invariantlari | |
| `verify_heapam(relation, ...)` | jadval, sequence yoki materialized view sahifalari | |

B-tree funksiyalari korrupsiyani xato ko'tarib bildiradi; xato bo'lmasa struktura yaroqli. `verify_heapam` esa har topilgan korrupsiya uchun qator qaytaradi: `blkno`, `offnum`, `attnum`, `msg`. Uning parametrlari: `on_error_stop`, `check_toast` (sekin, default o'chiq), `skip` (all-visible yoki all-frozen bloklarni o'tkazib yuborish), `startblock` va `endblock`. `bt_index_check` `heapallindexed => true` bilan ham heap'dagi har tuple indeksda mavjudligini tekshiradi: hujjat buni "soxta CREATE INDEX CONCURRENTLY" deb ataydi. Bu bosqich tekshiruvni bir necha baravar sekinlashtiradi, xotirani `maintenance_work_mem` chegaralaydi (har tuple uchun 2 bayt atrofida xotira bo'lsa, o'tkazib yuborish ehtimoli 2% dan oshmaydi). `checkunique => true` unique indeksda bittadan ortiq ko'rinadigan dublikat yo'qligini tekshiradi.

Buyruq qatori dasturi `pg_amcheck` shu funksiyalarni bir yoki bir nechta baza bo'yicha parallel ishga tushiradi (sxema, jadval, indeks tanlash, parallel ulanishlar soni). U oddiy va TOAST jadvallar, materialized view'lar, sequence'lar va B-tree indekslarni tekshiradi, boshqa turlarni jimgina o'tkazib yuboradi.

## Chuqurroq: cheklovlar va tuzatish

### Amcheck nimani ko'rmaydi

Hujjatdagi muhim ogohlantirishlar: amcheck sahifani u shared buffer'da turgan ko'rinishida tekshiradi, shuning uchun u har doim fayl tizimidan o'qilgan ma'lumotni ko'rmasligi mumkin. Checksum yoqilgan bo'lsa, buzilgan blok buferga o'qilganda amcheck checksum xatosi ham berishi mumkin. U faqat korrupsiya borligini isbotlay oladi, yo'qligini emas. Shuningdek u katalog jadvallariga murojaat qiladi: katalog buzilgan bo'lsa, tekshiruv o'zi muammoli. Funksiyalarni superuser'siz ishga tushirishga ruxsat berish mumkin, lekin buni ehtiyotkorlik bilan: korrupsiya xabarlari ma'lumot haqida ma'lum fikr berishi mumkin.

### Collation va standby

Hujjat alohida holatni ko'rsatadi: standby va primary o'rtasida collation tartibi farq qilsa (OS major versiyasi har xil), index tartibi bitta serverda to'g'ri, ikkinchisida noto'g'ri bo'ladi. Bunday nomuvofiqlik odatda faqat standby'da paydo bo'ladi va faqat standby'da topiladi. Shuning uchun tekshiruvni standby'da ham ishga tushiring (`bt_index_check` hot standby'da ishlaydi, `bt_index_parent_check` ishlamaydi).

### Tuzatish

Umumiy tuzatish usuli yo'q. Hujjat: avval ildiz sababni toping, tashxis uchun `pageinspect` foydali, `REINDEX` korrupsiyani tuzatmasligi mumkin. Amalda: indeks buzilgan bo'lsa va heap sog'lom bo'lsa, sababni (masalan, noto'g'ri IMMUTABLE funksiya, collation o'zgarishi) bartaraf etib indeksni qayta qurish yordam beradi. Heap buzilgan bo'lsa, yo'l backup'dan yoki PITR bilan tiklash (78-79-darslar).

## Misol: laboratoriyada checksum va amcheck

Laboratoriya PGlite'da, `data_checksums` yoqilgan. Biz sahifa buzishni modellashtira olmaymiz (faylni tahrirlay olmaymiz), lekin checksum sahifada qanday turishini va mantiqiy korrupsiyani amcheck qanday ushlashini ko'ramiz.

Avval checksum holati va sahifa checksum'i:

```pg run
create extension pageinspect;
show data_checksums;
select data_page_checksum_version from pg_control_init();

create table t (id int primary key, v int);
insert into t select g, g from generate_series(1, 100) g;
checkpoint;

select (page_header(get_raw_page('t', 0))).checksum <> 0 as checksum_bor,
       (page_header(get_raw_page('t', 0))).checksum = page_checksum(get_raw_page('t', 0), 0) as sarlavha_hisobga_teng,
       page_checksum(get_raw_page('t', 0), 0) <> page_checksum(get_raw_page('t', 0), 1) as block_raqamiga_bogliq;

select checksum_failures from pg_stat_database where datname = current_database();
```

```text
 data_checksums
----------------
 on
(1 row)

 data_page_checksum_version
----------------------------
 1
(1 row)

 checksum_bor | sarlavha_hisobga_teng | block_raqamiga_bogliq
--------------+-----------------------+-----------------------
 t            | t                     | t
(1 row)

 checksum_failures
-------------------
 0
(1 row)
```

`data_checksums = on`, `pg_control_init()` da checksum versiyasi 1. Checkpoint'dan keyin sahifa sarlavhasidagi checksum `page_checksum` bilan hisoblanganga teng. Shu sahifa boshqa block raqami bilan hisoblansa, checksum boshqa chiqadi, ya'ni sahifani boshqa joyga ko'chirib bo'lmaydi. `checksum_failures` nolga teng (NULL emas, chunki checksum yoqilgan).

Endi sog'lom jadval va indeksda amcheck:

```pg run
create extension amcheck;
create table t (id int primary key, v int);
insert into t select g, g from generate_series(1, 100) g;

select bt_index_check('t_pkey'::regclass);
select bt_index_check(index => 't_pkey'::regclass, heapallindexed => true, checkunique => true);
select bt_index_parent_check(index => 't_pkey'::regclass, heapallindexed => true, rootdescend => true);
select count(*) as topilgan_korrupsiya from verify_heapam('t');
```

```text
 bt_index_check
----------------

(1 row)

 bt_index_check
----------------

(1 row)

 bt_index_parent_check
-----------------------

(1 row)

 topilgan_korrupsiya
---------------------
 0
(1 row)
```

B-tree funksiyalari `void` qaytaradi (bo'sh qator): xato yo'q degani. `verify_heapam` esa topilgan korrupsiya qatorlarini sanaydi: nol.

Mantiqiy korrupsiya. Funksiyani `IMMUTABLE` deb belgilab, indeks qurgach uning mantiqini o'zgartiramiz. Bu `IMMUTABLE` va'dasining buzilishi (yoki collation o'zgarishi) kabi: indeks eski qiymatlarni saqlaydi, heap esa yangi hisobga ko'ra boshqacha. Sahifalar to'g'ri, checksum xato bermaydi:

```pg run
create extension amcheck;
create function dbl(int) returns int language plpgsql immutable as $$
begin return $1 * 2; end $$;

create table e (a int);
insert into e select generate_series(1, 50);
create index e_dbl on e (dbl(a));

select bt_index_check('e_dbl'::regclass, true);

create or replace function dbl(int) returns int language plpgsql immutable as $$
begin return 1000 - $1; end $$;

set enable_seqscan = off;
select count(*) as indeks_bilan from e where dbl(a) = 998;
set enable_seqscan = on;
set enable_indexscan = off;
set enable_bitmapscan = off;
select count(*) as seq_scan_bilan from e where dbl(a) = 998;
reset enable_indexscan;
reset enable_bitmapscan;

select bt_index_check('e_dbl'::regclass) as heapallindexed_siz;

do $$
begin
  perform bt_index_check('e_dbl'::regclass, true);
exception when others then
  raise notice '%', sqlerrm;
end $$;
```

```text
 bt_index_check
----------------

(1 row)

 indeks_bilan
--------------
 0
(1 row)

 seq_scan_bilan
----------------
 1
(1 row)

 heapallindexed_siz
--------------------

(1 row)

NOTICE: heap tuple (0,1) from table "e" lacks matching index tuple within index "e_dbl"
```

Bitta so'rov, ikki yo'l, ikki xil natija: indeks `dbl(a) = 998` ni topa olmaydi (u eski qiymatlarni saqlaydi, `a = 2` uchun `4`), seq scan esa heap'ni hozirgi funksiya bilan hisoblab, bir qatorni topadi. `bt_index_check` `heapallindexed`'siz xato bermaydi: indeks o'z ichida izchil. `heapallindexed => true` esa hozirgi funksiya bilan har heap tuple uchun indeks yozuvini hisoblab, uni topolmaydi va xato beradi: `heap tuple (0,1) from table "e" lacks matching index tuple within index "e_dbl"`. Checksum hech narsani sezmagan bo'lardi.

### Mashq: indekslarni heapallindexed bilan tekshirish

Starter `accounts` jadvali va `norm(email)` indeksini yaratadi, so'ng `norm` ni o'zgartiradi. `check_index` funksiyasi faqat indeks ichini tekshiradi va muammoni o'tkazib yuboradi. To'g'rilang.

```pg run
create extension amcheck;
create table accounts (id int primary key, email text);

create function norm(text) returns text language plpgsql immutable as $$
begin
  return lower($1);
end $$;

insert into accounts select g, 'User' || g || '@Example.com' from generate_series(1, 100) g;
create index accounts_norm_idx on accounts (norm(email));

-- "yangilanish": funksiya natijasi o'zgardi, lekin indeks eski qiymatlarni saqlaydi
create or replace function norm(text) returns text language plpgsql immutable as $$
begin
  return upper($1);
end $$;

create function check_index(idx regclass) returns text language plpgsql as $$
begin
  perform bt_index_check(idx, false);
  return 'ok';
exception when others then
  return sqlerrm;
end $$;

create view answer as
select c.relname::text as index_name, check_index(c.oid) as status
from pg_index i
join pg_class c on c.oid = i.indexrelid
join pg_class t on t.oid = i.indrelid
where t.relname = 'accounts';

select * from answer order by index_name;
```

```pg test
select 'answer view ikkita indeks qaytaradi' as test,
       (select count(*) from answer) = 2 as ok;
select 'asosiy kalit indeksi ok' as test,
       (select status from answer where index_name = 'accounts_pkey') = 'ok' as ok;
select 'norm indeksi ok emas' as test,
       (select status from answer where index_name = 'accounts_norm_idx') <> 'ok' as ok;
select 'xabarda lacks matching index tuple bor' as test,
       (select status from answer where index_name = 'accounts_norm_idx') like '%lacks matching index tuple%' as ok;
select 'check_index xatoni qaytaradi, ko''tarmaydi' as test,
       check_index('accounts_pkey'::regclass) = 'ok' as ok;
```

## Qachon qo'llamaslik kerak

- Data checksums'ni backup o'rnini bosuvchi deb hisoblamang: ular faqat buzilganini aytadi, tuzatmaydi. Tiklash backup va PITR bilan (78-79-darslar).
- `ignore_checksum_failure` va `zero_damaged_pages` ni doimiy sozlama qilmang: ma'lumotni yo'qotadi yoki korrupsiyani yashiradi. Faqat ma'lumotni qutqarish uchun, nusxa olib bo'lgach o'chiring.
- `bt_index_parent_check` ni band production'da ishga tushirmang: u yozuvlarni va VACUUM'ni to'sadi. Muntazam tekshiruv uchun `bt_index_check`.
- `heapallindexed` va `check_toast` ni hamma indeksda doimiy yoqmang: ular sekin (bir necha baravar) va xotira talab qiladi. Ularni navbat bilan yoki yangilashdan keyin ishlating.
- Hech xato bermagan amcheck ni "baza sog'lom" deb qabul qilmang: u faqat korrupsiya borligini isbotlay oladi.
- `pg_checksums --enable` ni ishlayotgan serverda ishga tushirmang: klaster toza to'xtatilgan bo'lishi shart. Laboratoriyadagi natijalar real diskdagi buzilish uchun emas.

## Production'da

- Yangi klasterlarda checksum'lar yoqilgan holda qoldiring (default). Mavjud klasterda `SHOW data_checksums` ni tekshiring; o'chiq bo'lsa, rejalashtirilgan to'xtatish oynasida `pg_checksums --enable` ni (har tugunda) bajaring: bu klaster hajmiga proportsional vaqt oladi.
- Monitoring: `pg_stat_database.checksum_failures` va `checksum_last_failure` ni alert'ga qo'shing. Log'da `page verification failed` va `invalid page in block` qidiring.
- Muntazam tekshiruv: `pg_amcheck` ni (yoki `bt_index_check` ni skriptda) jadval bo'yicha navbat bilan, ayniqsa OS yoki major versiya yangilanishidan keyin, collation o'zgargan bo'lishi mumkin bo'lganda va standby'da ishga tushiring. Yengil rejim: `bt_index_check` heapallindexed'siz; chuqur rejim: kechasi, kam yuklamada.
- `IMMUTABLE` va'dasini buzmang: ifodali indeksda ishlatiladigan funksiya haqiqatan o'zgarmas bo'lsin. Funksiyani o'zgartirsangiz, bog'liq indekslarni `REINDEX` bilan qaytadan quring.
- Korrupsiya topilsa: bazani o'chirmang, avval nusxa oling, `ignore_checksum_failure` bilan faqat ma'lumotni chiqarib oling, sababni aniqlang (disk, RAM, bug, funksiya) va backup'dan tiklashni rejalashtiring. Shu paytgacha WAL arxivi (78-dars) va backup'larni saqlang.
- Backup'ni ham tekshiring: `pg_verifybackup` manifest checksum'larini, `pg_amcheck` esa tiklangan klasterning mantiqiy butunligini tekshiradi (79-dars).

## Xulosa

- Data checksums har data sahifasida yozilganda hisoblanib, o'qilganda tekshiriladi (default yoqilgan). Ular faqat sahifa baytlarining butunligini tekshiradi, ichki tuzilmalar va vaqtinchalik fayllarni emas, sahifa block raqamiga bog'liq.
- Checksum mos kelmasa, server `page verification failed` ogohlantirishidan keyin `invalid page in block ...` xatosini beradi; `pg_stat_database.checksum_failures` ni hisoblaydi. Mavjud klasterda checksum'ni faqat oflayn `pg_checksums` bilan yoqish yoki o'chirish mumkin.
- `ignore_checksum_failure` va `zero_damaged_pages` favqulodda ma'lumot qutqarish uchun: ular korrupsiyani yashirishi yoki ma'lumotni yo'q qilishi mumkin.
- Checksum mantiqiy korrupsiyani topa olmaydi (noto'g'ri IMMUTABLE funksiya, o'zgargan collation, indeks va heap nomuvofiqligi): buning uchun amcheck. `bt_index_check` (yengil, AccessShareLock), `bt_index_parent_check` (chuqur, ShareLock), `heapallindexed` bilan heap tekshiruvi, `verify_heapam` (jadval), `pg_amcheck` (CLI).
- amcheck faqat korrupsiya borligini isbotlay oladi, yo'qligini emas. Soxta xato bo'lmaydi, lekin umumiy tuzatish usuli ham yo'q: sababni toping, REINDEX yetmasligi mumkin, oxirgi chora backup va PITR.
- Bu bilan WAL va chidamlilik moduli yakunlanadi: WAL (73-74), checkpoint va recovery (75-76), durability (77), arxiv va backup (78-79), WAL hajmi (80) va butunlik (81). Keyingi modul replikatsiya (82-darsda batafsil).
