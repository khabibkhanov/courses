---
n: 59
slug: sort-agg-workmem
title: "Saralash, agregatsiya va work_mem: disk'ga to'kilish"
summary: "work_mem butun so'rov uchun emas, har sort yoki hash operatsiyasi uchun chegara, hash operatsiyalarida u hash_mem_multiplier (default 2.0) ga ko'paytiriladi. Chegaradan oshganda Sort quicksort'dan external merge'ga o'tadi (Sort Method va Disk: kB), ORDER BY ... LIMIT esa top-N heapsort bilan kichik xotirada qoladi, HashAggregate esa partition'larga bo'lib diskka yozadi (Batches, Disk Usage), planner esa xotira kam bo'lsa GroupAggregate'ni afzal ko'radi. Laboratoriyada 2MB va 3MB, 64kB'dagi spill, temp buffer hisoblagichlari, Incremental Sort va hash_mem_multiplier ta'siri ko'rsatiladi; production'da log_temp_files, pg_stat_database va pg_stat_statements bilan kuzatish."
duration: 55
sources:
  - id: pg-resources
    note: "Resource Consumption bo'limi: work_mem (default 4MB) sort va hash operatsiyasi boshiga base chegara, murakkab so'rovda ko'p operatsiya va ko'p sessiya bir vaqtda; hash operatsiyalari work_mem * hash_mem_multiplier (default 2.0); temp_file_limit va log_temp_files (default -1) Server Configuration'dagi tegishli bo'limlarda"
  - id: pg-explain
    note: "Performance Tips 'Using EXPLAIN' va EXPLAIN buyrug'i sahifasi: Sort Method (quicksort, top-N heapsort, external merge), Memory/Disk qiymatlari, HashAggregate'dagi Batches, Memory Usage, Disk Usage, Buffers satrida temp read/written, Incremental Sort va Presorted Key"
  - id: rogov
    note: "Kitobning saralash va agregatsiya tugunlari haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; bu darsdagi har bir fakt PostgreSQL 19 hujjati, tuplesort.c va nodeAgg.c manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Ilovada 200 ta ulanish, har so'rovda uchta sort va bitta hash join. work_mem = 64MB qilindi. Eng yomon holatda xotira sarfi haqida qaysi gap to'g'ri?"
    options:
      - "64MB: work_mem butun serverga umumiy chegara"
      - "200 x 64MB = 12,8GB: chegara har ulanishga alohida, lekin ichkarida operatsiya soniga ko'paytirilmaydi"
      - "Sarf ulanishlar soniga, har so'rovdagi operatsiyalar soniga va work_mem ga ko'paytiriladi, hash operatsiyalari esa hash_mem_multiplier tufayli work_mem dan ham ko'p olishi mumkin"
      - "work_mem faqat sort uchun, hash join xotirasi shared_buffers'dan olinadi"
    answer: 2
    explain: "work_mem sort yoki hash operatsiyasi boshiga chegara: murakkab so'rovda bir nechtasi bir vaqtda xotira oladi, ko'p sessiya esa buni ko'paytiradi, hash'lar uchun chegara work_mem * hash_mem_multiplier. Umumiy chegara emas, shuning uchun global oshirish OOM xavfini yaratadi. Hash join xotirasi ham lokal, shared_buffers'dan olinmaydi."
  - q: "EXPLAIN ANALYZE'da 'Sort Method: external merge  Disk: 960kB' chiqdi. Qaysi xulosa to'g'ri?"
    options:
      - "Sort tuple'larning hammasini work_mem ga sig'dira olmadi, tartiblangan bo'laklarni (run) vaqtincha fayllarga yozdi va keyin birlashtirdi; so'rov sekinlashishi mumkin, lekin natija to'g'ri"
      - "Indeks yo'qligi sababli jadval diskdan o'qildi"
      - "Planner xato qildi: sort xotirada bajarilishi kerak edi"
      - "960kB jadvalning hajmi"
    answer: 0
    explain: "tuplesort.c: xotira yetmasa tuple'lar tartiblangan run'lar sifatida vaqtinchalik tape'larga yoziladi, keyin k-yo'nalishli birlashtirish qilinadi. Disk raqami temp fayl hajmi, jadval hajmi emas. Planner natijani xato qilmadi: sort hajmi bahosi yoki work_mem yetmasligi sababchi."
  - q: "SELECT ... ORDER BY created_at DESC LIMIT 10 jadvalning millionlab qatorini sort qiladi, lekin 64kB work_mem bilan ham 'Sort Method: top-N heapsort  Memory: 25kB' chiqdi. Nega spill bo'lmadi?"
    options:
      - "LIMIT work_mem ni avtomatik oshiradi"
      - "Postgres avval hamma qatorni diskka yozadi, keyin birinchi 10 tasini oladi"
      - "Sort faqat birinchi 10 qatorni o'qiydi, qolganini tashlab ketadi"
      - "Sort faqat eng yaxshi 10 ta tuple'ni heap'da saqlaydi: har kelgan tuple heap'dagi eng yomoni bilan solishtiriladi, shuning uchun xotira 10 qatorga bog'liq, jadval hajmiga emas"
    answer: 3
    explain: "top-N heapsort LIMIT va ORDER BY birga bo'lganda ishlatiladi: faqat N ta tuple'ni ushlaydi, shuning uchun work_mem 64kB bo'lsa ham spill bo'lmaydi. Sort hamma kirish qatorini o'qiydi (Seq Scan actual rows to'liq), lekin ularni saqlamaydi. LIMIT xotira sozlamasini o'zgartirmaydi."
  - q: "work_mem = 4MB da planner HashAggregate tanlagan so'rov, work_mem = 64kB qilinganda GroupAggregate + Sort bo'ldi. Sabab nima?"
    options:
      - "enable_hashagg avtomatik o'chdi"
      - "Planner baholangan guruhlar hash jadvali xotiraga sig'masligini hisoblab, hash agregatsiya narxini oshirdi va sort asosidagi variant arzonroq chiqdi"
      - "Hash agregatsiya 64kB da ishlay olmaydi"
      - "GroupAggregate doim HashAggregate'dan tezroq, 4MB da faqat tasodif tanlangan"
    answer: 1
    explain: "Planner work_mem va hash_mem_multiplier bo'yicha hash jadval hajmini baholaydi, katta bo'lsa spill narxini qo'shadi. Laboratoriyada ayni shu ko'rindi: kichik xotirada GroupAggregate (Sort ichida external merge), hash_mem_multiplier = 8 bilan esa HashAggregate qaytdi (Batches 5, Disk Usage bilan). Hash agregatsiya kichik xotirada ham ishlaydi (diskka to'kib), enable_hashagg o'zgarmaydi."
  - q: "HashAggregate'da 'Batches: 5  Memory Usage: 529kB  Disk Usage: 712kB' chiqdi. Bu nimani bildiradi va nimani o'zgartirish mantiqiy?"
    options:
      - "Agregatsiya 5 marta qayta ishga tushdi, chunki so'rov xato bilan to'xtagan"
      - "Hash jadvali limitga yetgach, yangi guruh ochadigan tuple'lar partition'larga bo'linib diskka yozildi va keyin batch'lar bo'yicha qayta ishlandi; guruhlar soni hash xotirasiga sig'maydi: hash_mem_multiplier yoki shu so'rov uchun work_mem ni oshirish yoki guruhlar sonini kamaytirish mumkin"
      - "5 ta parallel worker ishladi"
      - "529kB diskka yozilgan hajm, 712kB esa xotira"
    answer: 1
    explain: "nodeAgg.c: hash jadval chegaradan oshganda mavjud guruhlar xotirada yangilanadi, yangi guruh ochadigan tuple'lar esa partition qilinib diskka yoziladi va keyin batch'lar sifatida qayta o'qiladi. Memory Usage - xotiradagi hajm, Disk Usage - diskdagi spill hajmi. Parallel worker'lar EXPLAIN'da Workers Launched bilan ko'rinadi."
  - q: "Hisobot so'rovi spill qilmoqda, lekin u kuniga bir marta ishlaydi va 2 daqiqa oladi. Eng oqilona qaror qaysi?"
    options:
      - "Server bo'yicha work_mem ni 1GB ga ko'tarish: har kim foyda ko'radi"
      - "enable_sort = off qo'yish"
      - "Hech narsa qilmaslik: spill hech qachon zarar qilmaydi"
      - "Hisobot sessiyasi uchun SET LOCAL work_mem (yoki hisobot roliga ALTER ROLE ... SET work_mem) qo'yish va log_temp_files / pg_stat_statements orqali boshqa so'rovlar spill qilayotganini kuzatib borish"
    answer: 3
    explain: "Spill xato emas, narx: u disk I/O qo'shadi. Kam uchraydigan og'ir so'rov uchun xotirani lokal oshirish bahosi past. Global oshirish ko'p ulanishda OOM'ga olib kelishi mumkin. enable_sort = off sort'ni yo'qotmaydi, rejani yomonlashtiradi. 'Spill hech qachon zarar qilmaydi' ham noto'g'ri: tez-tez ishlaydigan so'rovda u sekinlashtiradi va temp_file_limit ga urilishi mumkin."
  - q: "Index Scan orqali user_id bo'yicha tartiblangan ma'lumot bor, so'rov esa ORDER BY user_id, id. 64kB work_mem'da ham spill bo'lmadi, EXPLAIN'da 'Incremental Sort', 'Presorted Key: user_id' chiqdi. Mexanizm nima?"
    options:
      - "Sort faqat user_id bo'yicha tartiblaydi, id ni e'tiborsiz qoldiradi"
      - "Hamma qator xotiraga yuklanib bitta katta sort bajariladi"
      - "Planner ORDER BY ni LIMIT bilan almashtiradi"
      - "Kirish allaqachon user_id bo'yicha tartiblangan, shuning uchun sort har bir user_id guruhini alohida, kichik partiyada tartiblaydi: xotira bir guruhga yetadi, butun jadvalga emas"
    answer: 3
    explain: "Incremental Sort kirish qisman (prefiks bo'yicha) tartiblangan bo'lsa ishlaydi: har bir bir xil prefiksli guruh alohida sort qilinadi (Full-sort Groups), shuning uchun xotira talabi eng katta guruhga bog'liq. id e'tiborsiz qoldirilmaydi, natija to'liq tartiblangan bo'ladi."
task:
  title: "Spill'siz saralash va agregatsiya"
  prompt: |
    Starter `events` jadvalini, ikki so'rovli `reports` jadvalini (`sort_report` va `agg_report`) va `plan_json(text)` funksiyasini yaratadi (u `EXPLAIN (ANALYZE, FORMAT JSON)` ni bajaradi). Sessiyada `work_mem = '64kB'`, shuning uchun ikkala so'rov diskka to'kadi.

    Sessiya sozlamalarini o'zgartiring (`set ...`), shunda:

    - ikkala so'rov rejasida na `Sort Space Type: Disk`, na noldan katta `Disk Usage` bo'lmasin;
    - `work_mem` 16MB dan oshmasin (kerak bo'lgandan ko'p xotira so'ramang);
    - so'rovlarning o'zi (`reports` jadvali) va `enable_*` sozlamalari o'zgarmasin.

    Maslahat: avval har so'rovni `plan_json` bilan ko'ring, spill qilayotgan operatsiyani toping va unga kerak xotira hajmini laboratoriyadagi raqamlardan (`Memory: ...kB`) baholang.
  lang: sql
  starter: |
    create table events (id int primary key, user_id int not null, kind text not null);
    insert into events select g, (g * 7919) % 15000, 'k' || (g % 10) from generate_series(1, 50000) g;
    analyze events;

    create function plan_json(q text) returns text language plpgsql as $$
    declare r text;
    begin
      execute 'explain (analyze, timing off, format json) ' || q into r;
      return r;
    end $$;

    create table reports (name text primary key, q text not null);
    insert into reports values
      ('sort_report', 'select user_id, id from events order by user_id, id'),
      ('agg_report', 'select user_id, count(*) from events group by user_id');

    set work_mem = '64kB';

    -- bu yerda sessiya sozlamalarini o'zgartiring:

    select name,
           plan_json(q) like '%"Sort Space Type": "Disk"%' as sort_disk,
           plan_json(q) ~ '"Disk Usage": [1-9]' as hash_disk
    from reports order by name;
  solution: |
    create table events (id int primary key, user_id int not null, kind text not null);
    insert into events select g, (g * 7919) % 15000, 'k' || (g % 10) from generate_series(1, 50000) g;
    analyze events;

    create function plan_json(q text) returns text language plpgsql as $$
    declare r text;
    begin
      execute 'explain (analyze, timing off, format json) ' || q into r;
      return r;
    end $$;

    create table reports (name text primary key, q text not null);
    insert into reports values
      ('sort_report', 'select user_id, id from events order by user_id, id'),
      ('agg_report', 'select user_id, count(*) from events group by user_id');

    set work_mem = '64kB';

    set work_mem = '4MB';

    select name,
           plan_json(q) like '%"Sort Space Type": "Disk"%' as sort_disk,
           plan_json(q) ~ '"Disk Usage": [1-9]' as hash_disk
    from reports order by name;
  solutionNotes: |
    - Laboratoriyadagi o'lchov: `order by user_id, id` quicksort uchun 2,7MB atrofida (`Memory: 2708kB`) talab qiladi, shuning uchun 3MB yetadi, 2MB yetmaydi. Default 4MB ikkala so'rovga ham yetadi.
    - Agregatsiya uchun hash chegarasi `work_mem * hash_mem_multiplier`: 4MB x 2.0 = 8MB hash jadvaliga yetadi (laboratoriyada u ~1MB oldi), shuning uchun `Batches: 1`.
    - Ortiqcha xotira so'ramaslik muhim: 16MB chegarasi shuni tekshiradi. Real serverda `SET LOCAL work_mem` bilan faqat shu hisobot tranzaksiyasi uchun qo'ying.
    - Muqobil yo'l: sort uchun `user_id, id` bo'yicha indeks yaratish (Index Scan tartibni o'zi beradi), lekin bu mashqda so'rovlar va jadvallar tuzilishi o'zgarmasligi shart, faqat sozlama.
    - Tekshiruv `plan_json` matnini ko'radi: JSON'da `Sort Space Type` ("Memory" yoki "Disk") va hash uchun noldan katta `Disk Usage` spill'ni bildiradi (xotirada ishlagan hash'da ham kalit bor, qiymati 0).
  checklist:
    - "Ikkala so'rov rejasida Sort Space Type Disk yo'q"
    - "Rejada noldan katta Disk Usage (HashAggregate spill) yo'q"
    - "work_mem 16MB dan oshmaydi"
    - "reports jadvali va enable_* sozlamalari o'zgarmagan"
---

## Muammo

Hisobot endpointi odatda tez ishlardi, lekin ba'zi kunlarda uch-to'rt baravar sekinlashadi. `EXPLAIN (ANALYZE)` da `Sort Method: external merge  Disk: ...` va `Buffers: ... temp read=... written=...` chiqadi: so'rov vaqtincha fayllarga yozyapti. Server log'ida esa boshqa tashvish: bitta so'rov ko'p xotira olib, serverda `out of memory` yoki OOM killer ishlagan. Birinchi refleks: `work_mem` ni 1GB ga ko'tarish. U spill'ni yo'qotadi, lekin kechqurun, ulanishlar ko'paygach, xotira tugaydi.

Ikkala hodisa bitta mexanizmdan: saralash va hash asosidagi operatsiyalar o'z xotira chegarasiga ega, chegaradan oshsa diskka to'kiladi. Shuning uchun `work_mem` ni bilmasdan sozlab bo'lmaydi: u nimaga qo'llanadi, nima uchun bir so'rovda bir necha marta hisoblanadi, spill qanday ishlaydi va uni qayerda ko'rish mumkin. Bu darsda sort va agregatsiya ko'riladi; hash join'dagi hash jadval (57-darsda batafsil) ham xuddi shu qoidaga bo'ysunadi.

## Asosiy g'oya

### work_mem: operatsiya boshiga chegara

`work_mem` (default 4MB) so'rov yoki ulanish uchun emas, bitta operatsiya uchun chegara. Hujjat aniq aytadi: murakkab so'rov bir vaqtda bir nechta sort va hash operatsiyasini bajarishi mumkin, har biri shu chegaragacha xotira oladi, ustiga bir nechta sessiya parallel ishlaydi. Sort `ORDER BY`, `DISTINCT` va merge join uchun, hash esa hash join, hash agregatsiya, memoize va `IN` subquery'larining hash ishlovi uchun kerak. Hash operatsiyalari sezgirroq: ularning chegarasi `work_mem` ga `hash_mem_multiplier` (default 2.0) ko'paytirilib hisoblanadi, ya'ni default'da hash 8MB gacha oladi. Parallel so'rovda chegara har worker'ga alohida qo'llanadi (60-darsda).

Demak xotira sarfini baholash formulasi: ulanishlar soni, har so'rovdagi xotira talab qiladigan tugunlar soni va `work_mem` ning ko'paytmasi. Real sarf odatda kamroq (hamma ulanish bir vaqtda og'ir so'rov bajarmaydi), lekin yuqori chegarani bilish kerak.

### Sort: quicksort, top-N va external merge

Sort tuple'larni xotirada yig'adi. `tuplesort.c` boshidagi tavsifga ko'ra: agar hamma kirish `work_mem` ga sig'sa, massiv xotirada saralanadi va tartib bilan qaytariladi (`Sort Method: quicksort`). Sig'masa, sort tuple'larni partiyalarga bo'lib xotirada saralaydi va har partiyani vaqtincha tape'ga (fayl) tartiblangan run sifatida yozadi, kirish tugagach run'larni k-yo'nalishli birlashtirish bilan qaytaradi. Bu `Sort Method: external merge  Disk: NkB`. 15-versiyagacha polyphase merge ishlatilgan, hozir oddiy balanslangan merge (kod izohi). `Disk` qiymati temp fayl hajmi va `Memory` bilan bevosita solishtirilmaydi: diskdagi format boshqacha.

`ORDER BY ... LIMIT N` uchun alohida usul bor: top-N heapsort. Sort faqat hozirgacha ko'rilgan eng yaxshi N ta tuple'ni heap'da ushlaydi, har yangi tuple'ni eng yomoni bilan solishtiradi. Xotira N qatorga bog'liq, kirish hajmiga emas, shuning uchun juda kichik `work_mem` da ham spill bo'lmaydi. Kirish esa baribir to'liq o'qiladi.

Kirish qisman tartiblangan bo'lsa (masalan indeks `user_id` bo'yicha tartib beradi, so'rov esa `user_id, id` so'raydi), planner Incremental Sort ishlatadi: har bir bir xil prefiksli guruh alohida kichik sort bilan tartiblanadi. `EXPLAIN` da `Presorted Key` va `Full-sort Groups` ko'rinadi.

### Agregatsiya: GroupAggregate va HashAggregate

`GROUP BY` ikki yo'l bilan bajariladi. `GroupAggregate` tartiblangan kirishni talab qiladi (indeksdan yoki `Sort` dan) va guruh o'zgarganda natija beradi: xotirasi kam, lekin oldin sort kerak. `HashAggregate` har guruh uchun hash jadvalda holat saqlaydi: sort kerak emas, lekin hamma guruh holati xotirada turadi.

Hash jadval chegaradan (`work_mem * hash_mem_multiplier`) oshganda executor spill rejimiga o'tadi (`nodeAgg.c`): xotiradagi guruhlar uchun holat yangilanishda davom etadi, yangi guruh ochadigan tuple'lar esa partition'larga bo'linib diskka yoziladi. Hash jadval ishlab bo'lgach, spill qilingan partition'lar navbat bilan o'qiladi va har biri yana hash jadval bilan qayta ishlanadi. Partition hali ham sig'masa, rekursiv bo'linadi. `EXPLAIN ANALYZE` da bu `Batches`, `Memory Usage` va `Disk Usage` satrlari.

Planner ham bu narxni biladi: u guruhlar sonini baholab hash jadval hajmini hisoblaydi va sig'masa spill xarajatini qo'shadi. Natijada xotira kamayganda planner o'zi `HashAggregate` ni `GroupAggregate` bilan almashtirishi mumkin (quyidagi laboratoriyada).

## Chuqurroq: spill narxi va nozik joylar

**Spill nima beradi.** Spill so'rovni to'xtatmaydi, faqat vaqtincha fayllar orqali I/O qo'shadi. `EXPLAIN (ANALYZE, BUFFERS)` da bu `temp read=N written=M` (8kB bloklarda). Birlashtirishda sort har run'dan oldindan ketma-ket bloklar o'qiydi (tuplesort.c'dagi preread), shuning uchun I/O iloji boricha ketma-ket bo'ladi, lekin baribir xotira tezligida emas. Bir backend'ning temp fayllari umumiy hajmini `temp_file_limit` (default -1, cheklovsiz) cheklaydi: chegaradan oshgan tranzaksiya bekor qilinadi.

**Hash xotirasi aniq emas.** `nodeAgg.c` izohida aytilgan: o'tish holati kichik boshlanib keyin juda katta bo'lishi mumkin (masalan `array_agg`), shuning uchun hash jadvali baribir chegaradan oshib ketishi mumkin. Executor buni baholash va guruhlar sonini alohida cheklash bilan yumshatadi, lekin `work_mem` qat'iy devor emas.

**hash_mem_multiplier nega bor.** Hash operatsiyalari spill'ga sort'dan ko'ra sezgirroq: sort kichik xotirada ham tartiblangan run'lar bilan ishlayveradi, hash esa chegaradan oshgach tuple'larni partition'lab tashiydi. Shuning uchun hujjat hash'larga ko'proq (default 2 baravar) xotira beradi va spill ko'p uchraydigan muhitda ko'paytiruvchini oshirishni tavsiya qiladi, ayniqsa `work_mem` ni oshirish bilan xotira bosimi paydo bo'layotgan bo'lsa. Katta `work_mem` (40MB dan yuqori) bo'lgan muhitlarda 2.0 dan 8.0 gacha va undan yuqori qiymatlar foydali bo'lishi mumkin.

**Sozlama darajalari.** `work_mem` sessiya, tranzaksiya (`SET LOCAL`), rol (`ALTER ROLE ... SET`) yoki baza darajasida qo'yiladi. Global qiymatni kam ulanishli serverda ko'tarish xavfsiz, ko'p ulanishli serverda esa pooler va ulanishlar soniga qarab hisoblanadi (6- va 93-darslarda).

## Misol: spill'ni laboratoriyada ko'rish

Birinchi blok 50 000 qatorli `events` jadvalida sort'ni turli chegaralarda ko'rsatadi. Default 4MB da `quicksort` va u olgan xotira; 2MB da `external merge`; 3MB da yana `quicksort` (shu raqam so'rovning haqiqiy talabi ekanini ko'rsatadi); 64kB va `BUFFERS` bilan temp bloklar soni; `LIMIT 10` bilan top-N; va nihoyat `user_id` indeksi bilan Incremental Sort.

```pg run
create table events (id int primary key, user_id int not null, kind text not null);
insert into events select g, (g * 7919) % 15000, 'k' || (g % 10) from generate_series(1, 50000) g;
analyze events;

show work_mem;
explain (analyze, costs off, timing off, summary off, buffers off)
select user_id, id from events order by user_id, id;

set work_mem = '2MB';
explain (analyze, costs off, timing off, summary off, buffers off)
select user_id, id from events order by user_id, id;

set work_mem = '3MB';
explain (analyze, costs off, timing off, summary off, buffers off)
select user_id, id from events order by user_id, id;

set work_mem = '64kB';
explain (analyze, costs off, timing off, summary off, buffers on)
select user_id, id from events order by user_id, id;

explain (analyze, costs off, timing off, summary off, buffers off)
select user_id, id from events order by user_id, id limit 10;

create index on events (user_id);
explain (analyze, costs off, timing off, summary off, buffers off)
select user_id, id from events order by user_id, id;
```

```text
 work_mem
----------
 4MB
(1 row)

Sort (actual rows=50000.00 loops=1)
  Sort Key: user_id, id
  Sort Method: quicksort  Memory: 2708kB
  ->  Seq Scan on events (actual rows=50000.00 loops=1)

Sort (actual rows=50000.00 loops=1)
  Sort Key: user_id, id
  Sort Method: external merge  Disk: 888kB
  ->  Seq Scan on events (actual rows=50000.00 loops=1)

Sort (actual rows=50000.00 loops=1)
  Sort Key: user_id, id
  Sort Method: quicksort  Memory: 2708kB
  ->  Seq Scan on events (actual rows=50000.00 loops=1)

Sort (actual rows=50000.00 loops=1)
  Sort Key: user_id, id
  Sort Method: external merge  Disk: 960kB
  Buffers: shared hit=271, temp read=341 written=377
  ->  Seq Scan on events (actual rows=50000.00 loops=1)
        Buffers: shared hit=271

Limit (actual rows=10.00 loops=1)
  ->  Sort (actual rows=10.00 loops=1)
        Sort Key: user_id, id
        Sort Method: top-N heapsort  Memory: 25kB
        ->  Seq Scan on events (actual rows=50000.00 loops=1)

Incremental Sort (actual rows=50000.00 loops=1)
  Sort Key: user_id, id
  Presorted Key: user_id
  Full-sort Groups: 1465  Sort Method: quicksort  Average Memory: 25kB  Peak Memory: 25kB
  ->  Index Scan using events_user_id_idx on events (actual rows=50000.00 loops=1)
        Index Searches: 1
```

Birinchi reja: 4MB da quicksort, `Memory: 2708kB`. Shu raqam muhim: u tuple'lar va xizmat ma'lumotlarining haqiqiy sig'imi. Shuning uchun 2MB da `external merge  Disk: 888kB` chiqdi, 3MB da esa yana `quicksort  Memory: 2708kB`. Diskdagi 888kB xotiradagi 2708kB dan kichik: formatlar boshqa, ularni solishtirmang. 64kB da `Buffers` satri temp bloklarni ko'rsatadi: `temp read=341 written=377` (8kB'li bloklar). Shuncha ma'lumot vaqtincha faylga yozilib qayta o'qildi. `LIMIT 10` da `top-N heapsort  Memory: 25kB`: kirish ham 50 000 qator o'qildi (`Seq Scan` ning `actual rows`), lekin saqlandi faqat o'nta. `user_id` indeksi paydo bo'lgach planner `Incremental Sort` ni tanladi: 1465 ta guruh, har biri 25kB ga sig'ib, 64kB ham yetdi. Index Scan tartibni beryapti, sort faqat `id` bo'yicha guruh ichida tartiblaydi.

Endi agregatsiya. Xotira 64kB, avval `hash_mem_multiplier` default 2 (hash chegarasi 128kB), keyin 8 (512kB), keyin 20 (1,25MB).

```pg run
create table events (id int primary key, user_id int not null, kind text not null);
insert into events select g, (g * 7919) % 15000, 'k' || (g % 10) from generate_series(1, 50000) g;
analyze events;

set work_mem = '64kB';
set hash_mem_multiplier = 2;
explain (analyze, costs off, timing off, summary off, buffers off)
select user_id, count(*) from events group by user_id;

set hash_mem_multiplier = 8;
explain (analyze, costs off, timing off, summary off, buffers off)
select user_id, count(*) from events group by user_id;

set hash_mem_multiplier = 20;
explain (analyze, costs off, timing off, summary off, buffers off)
select user_id, count(*) from events group by user_id;
```

```text
GroupAggregate (actual rows=15000.00 loops=1)
  Group Key: user_id
  ->  Sort (actual rows=50000.00 loops=1)
        Sort Key: user_id
        Sort Method: external merge  Disk: 648kB
        ->  Seq Scan on events (actual rows=50000.00 loops=1)

HashAggregate (actual rows=15000.00 loops=1)
  Group Key: user_id
  Batches: 5  Memory Usage: 529kB  Disk Usage: 712kB
  ->  Seq Scan on events (actual rows=50000.00 loops=1)

HashAggregate (actual rows=15000.00 loops=1)
  Group Key: user_id
  Batches: 1  Memory Usage: 1001kB
  ->  Seq Scan on events (actual rows=50000.00 loops=1)
```

15 000 ta guruh uchun hash jadval 1MB ga yaqin joy so'raydi (1001kB). Birinchi rejada hash chegarasi (128kB) juda kichik, planner `HashAggregate` o'rniga `GroupAggregate` tanladi va `Sort` ichida `external merge` bor: spill saqlanadi, faqat boshqa joyda. `hash_mem_multiplier = 8` da chegara 512kB ga yetdi, planner hash'ga qaytdi, lekin guruhlar sig'maydi: `Batches: 5`, `Memory Usage: 529kB`, `Disk Usage: 712kB`. Chegaraga yaqin xotira ishlatildi, qolgani partition'lar bilan diskka tushdi. 20 da chegara 1,25MB, hammasi sig'adi: `Batches: 1`, `Memory Usage: 1001kB`, `Disk Usage` yo'q.

### Mashq: spill'siz saralash va agregatsiya

Starter ikkita so'rovni (`order by user_id, id` va `group by user_id`) 64kB `work_mem` bilan bajaradi: ikkalasi ham diskka to'kadi. Sessiya sozlamalarini shunday o'zgartiringki, hech qaysisi to'kmasin, lekin `work_mem` 16MB dan oshmasin.

```pg run
create table events (id int primary key, user_id int not null, kind text not null);
insert into events select g, (g * 7919) % 15000, 'k' || (g % 10) from generate_series(1, 50000) g;
analyze events;

create function plan_json(q text) returns text language plpgsql as $$
declare r text;
begin
  execute 'explain (analyze, timing off, format json) ' || q into r;
  return r;
end $$;

create table reports (name text primary key, q text not null);
insert into reports values
  ('sort_report', 'select user_id, id from events order by user_id, id'),
  ('agg_report', 'select user_id, count(*) from events group by user_id');

set work_mem = '64kB';

-- bu yerda sessiya sozlamalarini o'zgartiring:

select name,
       plan_json(q) like '%"Sort Space Type": "Disk"%' as sort_disk,
       plan_json(q) ~ '"Disk Usage": [1-9]' as hash_disk
from reports order by name;
```

```pg test
select 'sort_report rejasida Disk yo''q' as test,
       plan_json((select q from reports where name = 'sort_report')) not like '%"Sort Space Type": "Disk"%' as ok;
select 'agg_report rejasida Sort Disk yo''q' as test,
       plan_json((select q from reports where name = 'agg_report')) not like '%"Sort Space Type": "Disk"%' as ok;
select 'agg_report rejasida hash Disk Usage yo''q' as test,
       plan_json((select q from reports where name = 'agg_report')) !~ '"Disk Usage": [1-9]' as ok;
select 'work_mem 16MB dan oshmaydi' as test,
       pg_size_bytes(current_setting('work_mem')) <= pg_size_bytes('16MB') as ok;
select 'reports o''zgarmagan' as test,
       (select count(*) from reports) = 2
       and exists (select 1 from reports where name = 'sort_report' and q = 'select user_id, id from events order by user_id, id') as ok;
select 'enable_sort va enable_hashagg yoqilgan' as test,
       current_setting('enable_sort') = 'on' and current_setting('enable_hashagg') = 'on' as ok;
```

## Qachon qo'llamaslik kerak

- `work_mem` ni global va katta qilmang. Chegara operatsiyaga va ulanishga alohida, shuning uchun 200 ulanish, uchta sort/hash va 64MB qiymat eng yomon holatda o'nlab gigabayt demak. Og'ir hisobot uchun `SET LOCAL work_mem` yoki hisobot roliga `ALTER ROLE ... SET work_mem`.
- Spill'ni darhol "xato" deb hisoblamang. Kuniga bir marta ishlaydigan va bir necha soniya oladigan hisobotda temp fayl arzon. Tez-tez ishlaydigan va qisqa so'rovda esa spill sekinlashuvning asosiy sababi. Qaror so'rov chastotasi va ma'nosiga bog'liq.
- `enable_sort = off` yoki `enable_hashagg = off` bilan "spill'ni o'chirmoqchi" bo'lmang. Bu planner'ga boshqa, ko'pincha yomonroq yo'lni majburlaydi (yuqoridagi `GroupAggregate` kabi): sort yo'qolmaydi, faqat narxi o'zgaradi.
- Xotiradan oldin tuzilishni tuzating. Indeks kerakli tartibni bersa (Incremental Sort kabi), sort butunlay yo'qoladi yoki kichrayadi. Keraksiz `DISTINCT` va `ORDER BY` ni olib tashlash `work_mem` ni oshirishdan arzon. `ORDER BY ... LIMIT` ni hamma natijani olib, ilovada kesishdan afzal ko'ring (top-N heapsort).
- `hash_mem_multiplier` ni cheksiz ko'tarmang. Hash'lar hamma operatsiyada xotira olishda davom etadi, parallel worker'lar esa har biri o'z hash jadvalini quradi. Hujjatning tavsiyasi: avval spill ko'p uchraydigan muhitda, ayniqsa `work_mem` allaqachon oshirilgan bo'lsa.
- `temp_file_limit` himoya, davo emas. Chegaraga urilgan so'rov bekor qilinadi, shuning uchun uni ehtiyotkorlik bilan va so'rovlar spill hajmini bilgach qo'ying.

## Production'da

- `log_temp_files` (default -1, o'chiq) ni `0` yoki ma'noli chegara (masalan `10MB`) ga qo'ying: har vaqtincha fayl o'chirilganda log'ga hajmi bilan yoziladi. Qaysi so'rov va qancha spill qilayotganini shu ko'rsatadi.
- `pg_stat_database.temp_files` va `temp_bytes` har baza bo'yicha jami temp fayl soni va hajmini beradi; o'sish tezligi muhim. `pg_stat_statements` da (64-darsda) `temp_blks_read` va `temp_blks_written` har so'rov bo'yicha: eng ko'p spill qilayotgan so'rovlarni shu bilan toping.
- Aniq so'rovni tahlil qilishda `EXPLAIN (ANALYZE, BUFFERS)`: `Sort Method`, `Disk:`, `Batches`, `Disk Usage` va `temp read/written`. Memory raqami (`Memory: 2708kB`) shu operatsiya uchun kerakli `work_mem` ni ko'rsatadi: undan kichik chegara spill'ga olib keladi.
- `work_mem` ni so'rov turlari bo'yicha ajrating: OLTP rollari past (default atrofida), hisobot rollari yuqori. Yig'indini hisoblash: bir vaqtdagi faol ulanishlar x so'rovdagi xotirali tugunlar x `work_mem` (hash'lar uchun x `hash_mem_multiplier`).
- Spill ko'paysa, avval so'rovni tekshiring (qator soni bahosi to'g'rimi, 51-darsda, keraksiz sort bormi), keyin xotirani.

## Xulosa

- `work_mem` (default 4MB) har sort yoki hash operatsiyasi uchun chegara, so'rov yoki ulanish uchun emas; hash chegarasi `work_mem * hash_mem_multiplier` (default 2.0).
- Sort xotirada `quicksort`, `LIMIT` bilan `top-N heapsort` (xotira N ga bog'liq), sig'masa `external merge` (run'lar temp faylga, `Disk: kB`). Qisman tartiblangan kirishda `Incremental Sort`.
- `HashAggregate` chegaradan oshsa yangi guruhli tuple'larni partition'lab diskka yozadi (`Batches`, `Disk Usage`); planner kichik xotirada o'zi `GroupAggregate` ni tanlashi mumkin.
- Spill xato emas, I/O narxi: kam uchraydigan hisobotda arzon, tez-tez ishlaydigan so'rovda sekinlik sababi. Yechim: indeks yoki so'rovni soddalashtirish, keyin `SET LOCAL work_mem`, keyin `hash_mem_multiplier`; global oshirish oxirgi chora.
- Kuzatuv: `log_temp_files`, `pg_stat_database.temp_bytes`, `pg_stat_statements.temp_blks_written`, `EXPLAIN (ANALYZE, BUFFERS)`.
- Keyingi dars: parallel query: bir so'rovni bir nechta worker jarayonga bo'lish.
