---
n: 41
slug: index-only-scan
title: "Index-only scan, visibility map va INCLUDE"
summary: "Index-only scan so'rovga kerak hamma ustun indeksda bo'lganda qiymatlarni indeksning o'zidan qaytaradi, lekin MVCC ko'rinish ma'lumoti faqat heap'da turadi, shuning uchun u har TID uchun visibility map'ning all-visible bitini tekshiradi; bit yo'q bo'lsa heap'ga boradi (EXPLAIN dagi Heap Fetches). Bitni VACUUM o'rnatadi, har o'zgartirish sahifa darajasida o'chiradi, planner esa relallvisible bo'yicha narxni baholaydi. INCLUDE ustunlari kalit emas, faqat yuk: yagonalikka ta'sir qilmaydi, yuqori darajalardagi pivot'larni kichik ushlaydi, lekin deduplication'ni o'chiradi. Laboratoriyada Heap Fetches VACUUM va UPDATE dan oldin va keyin ko'rsatiladi."
duration: 60
sources:
  - id: pg-ios
    note: "Index-Only Scans and Covering Indexes hujjati: ikki asosiy cheklov (indeks turi qiymatni qaytara olishi va so'rov faqat indeks ustunlarini ishlatishi), visibility map orqali ko'rinishni tekshirish, covering indeks va INCLUDE, yagonalik faqat kalit ustunlarga tegishli, suffix truncation yuqori darajalarda yuk ustunlarini olib tashlashi"
  - id: pg-vm
    note: "Visibility Map hujjati: har sahifaga ikki bit (all-visible va all-frozen), bitni faqat vacuum o'rnatadi, har qanday ma'lumot o'zgartirish o'chiradi, xarita konservativ; indekslarda VM yo'q"
  - id: winand
    note: "Use The Index, Luke: covering (index-only) indekslar g'oyasi; bu darsdagi sonlar PostgreSQL 19 laboratoriyasi va nodeIndexonlyscan.c dan olingan"
quiz:
  - q: "Index-only scan ishlashi uchun qaysi shartlar kerak?"
    options:
      - "Indeks B-tree bo'lsa yetarli: B-tree qiymatni saqlaydi, so'rov ustunlari muhim emas"
      - "Jadval yaqinda VACUUM qilingan bo'lsa yetarli: indeks tarkibining ahamiyati yo'q"
      - "WHERE dagi ustun indeksda bo'lishi kifoya: SELECT ustunlari heap'siz ham olinadi"
      - "Indeks turi qiymatni qaytara olishi va so'rovdagi hamma ustunlar indeksda bo'lishi"
    answer: 3
    explain: "Ikki asosiy cheklov: indeks qiymatni saqlashi yoki qayta tiklay olishi (B-tree har doim, GiST va SP-GiST ba'zi operator class'lar, GIN yo'q) va so'rov faqat indeksdagi ustunlarni ishlatishi (SELECT va WHERE ikkalasi). Ammo bu imkoniyat; heap'ga qancha borilishi va samara visibility map'dagi all-visible sahifalar ulushiga bog'liq."
  - q: "10 qator UPDATE qilingandan keyin Index Only Scan 210 ta mos qator uchun Heap Fetches: 211 ko'rsatdi (VACUUM'dan keyin 0 edi). Nega qatorlar soniga yaqin?"
    options:
      - "UPDATE o'sha sahifalarning all-visible bitini o'chirdi, ular heap'da tekshiriladi"
      - "UPDATE aslida 10 ta emas, 211 ta qatorni o'zgartirgan: har biri uchun heap o'qiladi"
      - "Indeks UPDATE'dan keyin buzilgan: u qayta qurilmaguncha heap'ga borishga majbur"
      - "Index-only scan istalgan UPDATE'dan keyin jadvaldagi hamma qatorlar uchun heap'ga boradi"
    answer: 0
    explain: "VM bitta bitda butun sahifani kuzatadi. Mos qatorlar bir necha sahifada zich turgan va ularning 10 tasi o'zgargani sababli o'sha sahifalar not all-visible bo'ldi: ulardagi 210 qatorning hammasi uchun heap tekshiriladi. VACUUM bitlarni qayta o'rnatgach Heap Fetches 0 ga qaytdi. Boshqa sahifalar ta'sirlanmaydi."
  - q: "Yangi yuklangan jadvalda (VACUUM qilinmagan) planner indeks bo'yicha ustun so'roviga Index Only Scan emas, Bitmap Heap Scan tanladi. VACUUM'dan keyin Index Only Scan chiqdi. Sabab?"
    options:
      - "VACUUM indeksni qayta quradi, undan oldin indeks index-only scan uchun yaroqsiz edi"
      - "Planner Index Only Scan'ni unique indekslarda tanlaydi, VACUUM indeksni unique qildi"
      - "VACUUM'gacha relallvisible = 0 edi: planner hamma heap sahifasiga borishni hisoblagan"
      - "VACUUM so'rov matnini qayta yozadi va planner boshqa shakldagi so'rovni rejalaydi"
    answer: 2
    explain: "costsize.c heap sahifalari sonini (1 - allvisfrac) ga ko'paytiradi, allvisfrac = relallvisible / relpages. VACUUM'gacha u nol, shuning uchun index-only scan oddiy index scan'dan arzon emas va bitmap yaxshiroq ko'rinadi. Katta jadvalda yangi yuklashdan keyin VACUUM shuning uchun muhim: ANALYZE statistikani yangilaydi, lekin VM bitlarini o'zi o'rnatmaydi."
  - q: "CREATE UNIQUE INDEX u ON t (x) INCLUDE (y) yaratilgan. (1, 'a') mavjud. INSERT (1, 'b') natijasi?"
    options:
      - "Muvaffaqiyatli: (x, y) juftligi mavjud qatordagidan farq qiladi"
      - "Xato: unique cheklov kalit ustun x ga tegishli, y esa hisobga olinmaydi"
      - "Xato, lekin y ning turi B-tree operator class'iga ega bo'lmagan holdagina"
      - "Muvaffaqiyatli: indeks birinchi to'qnashuvda (x, y) kalitiga aylanadi"
    answer: 1
    explain: "Hujjat: unique indeksda yagonalik faqat kalit ustunlar uchun, INCLUDE ustunlari unga kirmaydi. Shuning uchun (1, 'b') ikkinchi 1 bilan to'qnashadi. UNIQUE (x, y) esa kombinatsiyani noyoblaydi, ya'ni boshqacha cheklov. Laboratoriyada ikkala holat ko'rsatilgan."
  - q: "50000 qatorli jadvalda (grp, name) indeksida ichki sahifa yozuvlari o'rtacha 46.4 bayt, (grp) INCLUDE (name) indeksida esa 23.6 bayt. Sabab?"
    options:
      - "INCLUDE indeksi ichki sahifalarni siqib saqlaydi, oddiy indeks esa siqmaydi"
      - "INCLUDE indeksi kamroq qatorni indekslaydi: takrorlangan grp bir marta yoziladi"
      - "INCLUDE ustunidagi name uzunligi yozuv o'lchamini hisoblashda e'tiborga olinmaydi"
      - "INCLUDE ustunlari yuqori darajalarda saqlanmaydi, kalit name esa saqlanadi"
    answer: 3
    explain: "grp 100 xil qiymatli, shuning uchun pivot'ni (grp, name) bilan farqlash kerak: name ichki sahifalarga ham kiradi va yozuvlar kattalashadi. INCLUDE ustunlari esa kalit emas, ichki darajalarda hech qachon saqlanmaydi. Bu hujjatdagi 'explicit payload columns reliably keep upper level tuples small' ning isboti. Narxi: leaf sahifalarda deduplication ishlamaydi."
  - q: "Index-only scan visibility map biti yo'q bo'lgani uchun heap'ga bordi. Natijaviy qatordagi qiymatlar qayerdan olinadi?"
    options:
      - "Indeks yozuvidan: heap bu yerda qator ko'rinishini tekshirish uchun ochiladi"
      - "Heap tuple'dan: heap ochilgach, indeksdagi nusxa eskirgan deb hisoblanib tashlanadi"
      - "Ikkala joydan: kalit ustunlar indeksdan, INCLUDE ustunlari esa heap'dan olinadi"
      - "Visibility map'dan: u sahifadagi ko'rinadigan qiymatlarning nusxasini saqlaydi"
    answer: 0
    explain: "nodeIndexonlyscan.c izohi: heap'ga borilganda ham 'we'll use the index tuple not the heap tuple as the data source'. Heap tuple faqat ko'rinish uchun kerak. Shuning uchun IOS qaytaradigan qiymatlar indeksda saqlanganicha bo'lishi kerak (yuk ustunlari va operator class qaytara oladigan turlar)."
  - q: "GIN indeksi bo'yicha index-only scan nega ishlamaydi?"
    options:
      - "GIN MVCC'ni bilmaydi, shuning uchun qator ko'rinishini heap'siz tekshirib bo'lmaydi"
      - "GIN unique qiymatlarni saqlaydi, takrorlangan qiymatli qatorlar heap'dan o'qiladi"
      - "GIN yozuvida asl qiymatning bir qismi (kalit yoki so'z) bor: qiymat qaytarilmaydi"
      - "GIN'da o'z visibility map'i yo'q, shuning uchun u all-visible bitlarini ko'rmaydi"
    answer: 2
    explain: "Index-only scan uchun indeks asl qiymatni jismonan saqlashi yoki tiklay olishi kerak (hujjat: GIN yozuvida odatda qiymatning faqat qismi bor). Visibility map heap'ga tegishli, indekslarda VM yo'q, shuning uchun 'GIN da VM yo'q' degan javob sababni noto'g'ri qo'yadi. GIN va BRIN faqat bitmap scan beradi (36-dars)."
task:
  title: "Qoplovchi indeks va visibility map"
  prompt: |
    Boshlang'ich kod `orders` jadvalini (40000 qator) va faqat `customer_id` bo'yicha oddiy indeksni yaratadi. Quyidagi so'rov heap'ga murojaat qiladi:

    ```
    select customer_id, total from orders where customer_id = 42;
    ```

    Shunday qiling: so'rov Index Only Scan bo'lsin va `Heap Fetches: 0` ko'rsatsin.

    - `customer_id` kalit, `total` esa yuk ustun (`INCLUDE`) bo'lgan indeks yarating (nomi `orders_cust_total_idx`);
    - eski `orders_customer_idx` indeksini olib tashlang;
    - jadvaldagi hamma sahifalar uchun visibility map to'liq o'rnatilgan bo'lsin.

    Jadval ma'lumotiga tegmang.
  lang: sql
  starter: |
    create extension pg_visibility;
    create table orders (id int generated always as identity, customer_id int not null, total int not null, note text);
    insert into orders (customer_id, total, note) select g % 500, g % 1000, 'order ' || g from generate_series(1, 40000) g;
    create index orders_customer_idx on orders (customer_id);
    analyze orders;

    explain (analyze, costs off, timing off, summary off)
    select customer_id, total from orders where customer_id = 42;
  solution: |
    create extension pg_visibility;
    create table orders (id int generated always as identity, customer_id int not null, total int not null, note text);
    insert into orders (customer_id, total, note) select g % 500, g % 1000, 'order ' || g from generate_series(1, 40000) g;
    create index orders_customer_idx on orders (customer_id);
    analyze orders;

    create index orders_cust_total_idx on orders (customer_id) include (total);
    drop index orders_customer_idx;
    vacuum orders;

    explain (analyze, costs off, timing off, summary off)
    select customer_id, total from orders where customer_id = 42;
  solutionNotes: |
    - `INCLUDE (total)` `total` ni indeksning yuk ustuniga aylantiradi: so'rov qiymatni indeksdan oladi. Kalitga qo'shilgan `(customer_id, total)` ham ishlaydi, lekin `total` qidiruv kaliti bo'lib qoladi, yuqori darajalardagi pivot'larni kattalashtirishi mumkin va noyoblikni ham o'zgartiradi (bu yerda mashq `INCLUDE` ni talab qiladi).
    - Faqat indeks yetarli emas: yangi yuklangan jadvalda visibility map bitlari o'rnatilmagan, shuning uchun Index Only Scan har TID uchun heap'ga boradi (`Heap Fetches` > 0). `VACUUM orders` bitlarni o'rnatadi. `ANALYZE` buni qilmaydi (u faqat statistika yig'adi).
    - Eski indeksni olib tashlash shart: u yangi indeksning prefiksi, ortiqcha, har `INSERT` va `UPDATE` da yozuv narxini oshiradi (48-darsda).
    - Ish serverida indeksni `CREATE INDEX CONCURRENTLY` bilan yarating, eskisini `DROP INDEX CONCURRENTLY` bilan olib tashlang (47-darsda).
  checklist:
    - "orders_cust_total_idx indeksi customer_id kalit va total yuk ustun bilan yaratilgan"
    - "orders_customer_idx indeksi olib tashlangan"
    - "VACUUM bajarilgan: hamma heap sahifalari all-visible"
    - "so'rov Index Only Scan ishlatadi va Heap Fetches 0"
---

## Muammo

Hisobot so'rovi faqat `customer_id` va `total` ustunlarini o'qiydi. `(customer_id, total)` ustida indeks bor, shunday bo'lsa-da `EXPLAIN` hamon jadvaldan o'qiyapti va `Index Only Scan` qatorida `Heap Fetches: 40000` yozilgan. "Index-only" so'zining ma'nosi nima bo'ldi?

Ikkinchi holat: `SELECT count(*) FROM big_table` hamma qatorni hisoblash uchun sekin ishlaydi, ustiga ustun bo'yicha indeks bor. Yoki jadvalda bir ozgina yangilanishdan keyin avvalgi tez so'rov birdan sekinlashdi, indeks esa o'sha-o'sha.

Uchinchisi: `INCLUDE` nima uchun kerak, agar ustunni oddiy kalit sifatida qo'shsa ham indeks "qoplaydi"?

Javoblar bitta chiziqda: indeksda MVCC ko'rinish ma'lumoti yo'q, u faqat heap'da turadi. Index-only scan shu cheklovni visibility map yordamida chetlab o'tadi.

## Asosiy g'oya

### Index-only scan nima

PostgreSQL'dagi hamma indekslar ikkilamchi: har biri jadvalning asosiy ma'lumot maydonidan (heap) alohida saqlanadi. Oddiy index scan har qator uchun ham indeksni, ham heap'ni o'qiydi. Indeks yozuvlari bir-biriga yaqin turishi mumkin, ular ko'rsatgan heap qatorlari esa tarqoq, shuning uchun heap'ga murojaat ko'p tasodifiy o'qishdir.

Index-only scan qiymatlarni indeks yozuvining o'zidan qaytaradi va heap'ni o'qimaydi. Buning uchun hujjatdagi ikki asosiy cheklov bajarilishi kerak:

- Indeks turi qiymatni qaytara olishi kerak. B-tree har doim qaytara oladi. GiST va SP-GiST ba'zi operator class'lar uchun, qolgan turlar yo'q. Sabab: indeks har yozuv uchun asl qiymatni jismonan saqlashi yoki tiklay olishi kerak. GIN'da yozuv odatda qiymatning faqat qismini saqlaydi.
- So'rov faqat indeksdagi ustunlarni ishlatishi kerak: `SELECT` va `WHERE` ikkalasi ham. `(x, y)` indeksida `SELECT x, y FROM t WHERE x = 1` mumkin, `SELECT x, z FROM t WHERE x = 1` mumkin emas.

### Ko'rinish masalasi va visibility map

Shu ikki shart bajarilsa ham, hamma qiymat bor, lekin bitta muammo qoladi: har jadval scan'i qator joriy snapshot uchun ko'rinishini tekshirishi kerak (20-dars). Bu ma'lumot (`xmin`, `xmax`) heap tuple sarlavhasida va indeks yozuvida yo'q. Demak, hamma qatorlar uchun heap'ga borishga to'g'ri kelar edi.

Yo'l: visibility map (12-dars). PostgreSQL har heap sahifasi uchun uning hamma tuple'lari hozirgi va kelajakdagi hamma tranzaksiyalarga ko'rinadimi (all-visible) yoki yo'qligini bir bitda kuzatadi. Index-only scan topilgan har indeks yozuvi uchun TID ko'rsatgan heap sahifasining bitini tekshiradi. Bit o'rnatilgan bo'lsa, qator hamma uchun ko'rinadi va qiymat darhol qaytariladi. Bit yo'q bo'lsa, heap tuple ochilib ko'rinish tekshiriladi: oddiy index scan'dan farqi qolmaydi. `EXPLAIN (ANALYZE)` dagi `Heap Fetches` aynan shu holatlar sonini ko'rsatadi.

Visibility map heap'dan to'rt tartibga kichik, shuning uchun odatda xotirada turadi va VM'ga murojaat heap'ga murojaatdan ancha arzon. Hujjat: index-only scan faqat jadvaldagi sahifalarning katta qismi all-visible bo'lganda yutadi.

### Bitni kim o'rnatadi va kim o'chiradi

Hujjat qoidasi: bitlarni faqat vacuum o'rnatadi, har qanday ma'lumot o'zgartiruvchi amal sahifada ularni o'chiradi. VM konservativ: bit o'rnatilgan bo'lsa, shart aniq to'g'ri, o'rnatilmagan bo'lsa to'g'ri bo'lishi ham, bo'lmasligi ham mumkin. Bundan uch oqibat:

- Yangi yuklangan jadvalda bitlar yo'q: `VACUUM` (yoki `autovacuum`) kerak. Insert-only jadvallarda ham autovacuum ishlaydi: `autovacuum_vacuum_insert_threshold` (default 1000 tuple) shu uchun (31-dars).
- Granularlik sahifa: bitta qatorni o'zgartirish sahifadagi hamma qatorlar uchun heap tekshirishni majbur qiladi.
- Tez-tez o'zgaradigan jadvalda bitlar doim o'chib turadi, shuning uchun index-only scan samarasiz: u faqat kam o'zgaradigan ma'lumotlarda yaxshi.

Planner ham shuni hisobga oladi: u `pg_class.relallvisible` dan `allvisfrac` ni oladi va heap sahifalarini `(1 - allvisfrac)` ga ko'paytirib narxlaydi. VACUUM'gacha `relallvisible` nol, shuning uchun planner index-only scan'ni afzal ko'rmaydi (laboratoriyada ko'ramiz). `ANALYZE` ham `relallvisible` ni yangilaydi, lekin u bitlarni o'zi o'rnatmaydi: faqat mavjud bitlarni sanab pg_class ga yozadi. Shuning uchun `ANALYZE` dan keyin ham yangi jadvalda qiymat nol bo'lib qolishi mumkin.

VM'ning ikkinchi biti all-frozen (12-dars): sahifadagi hamma tuple muzlatilgan va anti-wraparound VACUUM unga qaytib kelmaydi (32-dars). Index-only scan faqat birinchi bitga qaraydi. Sahifa all-visible bo'lishi uchun uning hamma tuple'lari eng eski ochiq snapshot'ga ham ko'rinishi kerak, shuning uchun uzun tranzaksiya (28-dars) yaqinda yozilgan sahifalarda bitni o'rnatishni kechiktiradi.

### INCLUDE: yuk ustunlari

Covering indeks so'rovga kerak hamma ustunni saqlaydi. Eski usul: yukni oddiy kalit ustun sifatida oxiriga yozish: `(x, y)`. `INCLUDE` buni yaxshiroq qiladi: `CREATE INDEX tab_x_y ON tab (x) INCLUDE (y)`. `y` kalit emas, shunchaki yuk:

- u qidiruvda ishtirok etmaydi va operator class kerak emas: indeks tushunmaydigan tur ham bo'lishi mumkin;
- `UNIQUE` indeksda yagonalik faqat kalit ustunlarga tegishli: `UNIQUE (x) INCLUDE (y)` `x` bo'yicha noyoblaydi, `(x, y)` kombinatsiya bo'yicha emas;
- `INCLUDE` PRIMARY KEY va UNIQUE cheklovlarda ham yoziladi;
- ifodalar yuk ustun bo'la olmaydi, va faqat B-tree, GiST va SP-GiST INCLUDE ni qo'llaydi;
- jami ustunlar (kalit + yuk) 32 tadan oshmaydi.

Hujjat ehtiyotkorlik haqida ogohlantiradi: yuk ustunlar jadvaldagi ma'lumotni takrorlaydi, indeksni kattalashtiradi, qidiruvni sekinlashtirishi mumkin, va indeks yozuvi chegaradan oshsa, insert xato bilan tugaydi (37-dars: 1/3 sahifa chegarasi). Indeks tez-tez ishlatiladigan index-only scan ga yo'l ochmasa, yuk ustun ma'nosiz: heap baribir ochilsa, qiymatni u yerdan olish qo'shimcha xarajat emas.

## Chuqurroq: executor va indeks ichida

### nodeIndexonlyscan.c: sikl

Index-only scan node'i har TID uchun `index_getnext_tid` ni chaqiradi, keyin `VM_ALL_VISIBLE` bilan heap sahifasining bitini tekshiradi. Bit yo'q bo'lsa `index_fetch_heap` bilan heap tuple ochilib ko'rinish tekshiriladi va `InstrCountTuples2` hisoblagich oshadi: `EXPLAIN` dagi `Heap Fetches` shu. Qiymat esa har holda indeks tuple'idan olinadi (`StoreIndexTuple`): kod izohi "we'll use the index tuple not the heap tuple as the data source" deydi. Bit tekshiruvi kamida bitta VM sahifasini pin qilib ushlaydi (`ioss_VMBuffer`) va keyingi TID uchun qayta ishlatadi.

Izohda muhim tafsilot: heap'da yozuvni o'zgartiruvchi amal VM bitini indeksga yangi yozuv qo'shishdan oldin o'chiradi. Index scan yozuvni ko'rganda, o'chirilgan bitni ham ko'rishi kafolatlanadi (indeks sahifasining qulflari xotira to'sig'i vazifasini bajaradi). O'chirish (DELETE) indeks sahifasiga tegmaydi, shuning uchun bit "eski" ko'rinishi mumkin, lekin buning zarari yo'q: o'chirilgan qator o'chirgan tranzaksiya tugaguncha hamon ko'rinadi.

### Buffer pin

Oddiy index scan imkon bo'lsa heap'ga borganda leaf sahifa pin'ini qo'yib yuboradi va VACUUM'ni to'smaydi (nbtree README). Index-only scan'da bu mumkin emas: u heap'ga umuman bormasligi mumkin va TID qayta ishlatilib qolgan bo'lsa ham bilmaydi, shuning uchun leaf pin ushlab turilishi kerak. README: index-only scan hech qachon pin'ni bo'shatmaydi. Amaliy oqibat: kursor orqali sekin o'qiladigan index-only scan shu leaf sahifada VACUUM'ning tozalashini kutishga majbur qilishi mumkin. Bu hamma gap emas, lekin uzun kursorlar (28-dars) yana bir sababga ega bo'ladi.

### INCLUDE va pivot'lar

Suffix truncation (37-dars) yuk ustunlarni ichki sahifalardan har doim olib tashlaydi, chunki ular qidiruvni yo'naltirmaydi. Kalit ustun sifatida yozilgan yuk esa, birinchi ustun takrorlansa, pivot'ni farqlash uchun saqlanib qolishi mumkin. Shu bois `INCLUDE` yuqori darajalarni kichik tutishning ishonchli yo'li. Narxi: INCLUDE indekslarida deduplication hech qachon ishlamaydi (39-dars), shuning uchun ko'p dublikatli kalitda leaf sahifalar ancha katta bo'ladi.

Indeks yozuvidagi ustunlar soni va kalit ustunlari soni `pg_index.indnatts` va `indnkeyatts` da alohida turadi: yuk ustunlar uchun `indnatts > indnkeyatts`.

## Misol: Heap Fetches VACUUM va UPDATE bilan o'zgaradi

### 1. Visibility map va Heap Fetches

50000 qatorli jadval, `val` ustuni bo'yicha indeks. `pg_visibility_map_summary` all-visible sahifalar sonini ko'rsatadi. Birinchi so'rov VACUUM'dan oldin, ikkinchisi keyin, uchinchisi 10 qator UPDATE qilingandan keyin, to'rtinchisi yana VACUUM'dan keyin. Oxirgi so'rov `note` ustunini ham so'raydi.

```pg run
create extension pg_visibility;
create table readings (id int generated always as identity, val int not null, note text);
insert into readings (val, note) select g % 5000, 'note ' || g from generate_series(1, 50000) g;
create index readings_val_idx on readings (val);
analyze readings;

select pg_relation_size('readings') / 8192 as heap_pages, (pg_visibility_map_summary('readings')).all_visible as vm_all_visible;
explain (analyze, buffers off, costs off, timing off, summary off) select val from readings where val between 100 and 120;

vacuum readings;
select pg_relation_size('readings') / 8192 as heap_pages, (pg_visibility_map_summary('readings')).all_visible as vm_all_visible;
explain (analyze, buffers, costs off, timing off, summary off) select val from readings where val between 100 and 120;

update readings set note = 'changed' where val = 110;
select (pg_visibility_map_summary('readings')).all_visible as vm_all_visible_after_update;
explain (analyze, buffers, costs off, timing off, summary off) select val from readings where val between 100 and 120;

vacuum readings;
explain (analyze, buffers, costs off, timing off, summary off) select val from readings where val between 100 and 120;
explain (analyze, buffers off, costs off, timing off, summary off) select val, note from readings where val between 100 and 120;
```

```text
 heap_pages | vm_all_visible
------------+----------------
 319        | 0
(1 row)

Bitmap Heap Scan on readings (actual rows=210.00 loops=1)
  Recheck Cond: ((val >= 100) AND (val <= 120))
  Heap Blocks: exact=11
  ->  Bitmap Index Scan on readings_val_idx (actual rows=210.00 loops=1)
        Index Cond: ((val >= 100) AND (val <= 120))
        Index Searches: 1

 heap_pages | vm_all_visible
------------+----------------
 319        | 319
(1 row)

Index Only Scan using readings_val_idx on readings (actual rows=210.00 loops=1)
  Index Cond: ((val >= 100) AND (val <= 120))
  Heap Fetches: 0
  Index Searches: 1
  Buffers: shared hit=3
Planning:
  Buffers: shared hit=4

 vm_all_visible_after_update
-----------------------------
 308
(1 row)

Index Only Scan using readings_val_idx on readings (actual rows=210.00 loops=1)
  Index Cond: ((val >= 100) AND (val <= 120))
  Heap Fetches: 211
  Index Searches: 1
  Buffers: shared hit=206

Index Only Scan using readings_val_idx on readings (actual rows=210.00 loops=1)
  Index Cond: ((val >= 100) AND (val <= 120))
  Heap Fetches: 0
  Index Searches: 1
  Buffers: shared hit=3

Bitmap Heap Scan on readings (actual rows=210.00 loops=1)
  Recheck Cond: ((val >= 100) AND (val <= 120))
  Heap Blocks: exact=12
  ->  Bitmap Index Scan on readings_val_idx (actual rows=210.00 loops=1)
        Index Cond: ((val >= 100) AND (val <= 120))
        Index Searches: 1
```

VACUUM'gacha VM bitlari yo'q (`vm_all_visible` = 0) va planner Index Only Scan emas, Bitmap Heap Scan tanladi: `relallvisible` nol bo'lgani uchun heap'ga hamma sahifa uchun borish hisoblangan. `VACUUM` dan keyin hamma 319 sahifa all-visible, reja Index Only Scan, `Heap Fetches: 0`, atigi 3 sahifa o'qildi. Keyin 10 qator `note` ni o'zgartirdik (`val` ga tegilmadi): VM'da 11 sahifa o'chdi (319 dan 308 qoldi), va so'rov 210 mos qatorning deyarli hammasi uchun heap'ga bordi (`Heap Fetches: 211`, 206 sahifa o'qildi). Mos qatorlar o'sha 11 sahifada tutash turgan edi, shuning uchun hammasi ta'sirlandi. Yana `VACUUM` bitlarni qaytardi va `Heap Fetches` yana 0. Oxirgi so'rovda `note` indeksda yo'q, shuning uchun index-only scan mumkin emas va Bitmap Heap Scan chiqdi.

### 2. INCLUDE yuk ustuni: hajm va pivot'lar

Bir xil 50000 qatorda uchta indeks: `(grp, name)` (yuk kalit sifatida), `(grp) INCLUDE (name)` va faqat `(grp)`. `grp` 100 xil qiymatli, `name` 32 belgili md5. Ichki sahifalar yozuvlarining o'rtacha uzunligini `bt_page_items` dan olamiz.

```pg run
create extension pageinspect;
create table acct (id int generated always as identity, grp int not null, name text not null);
insert into acct (grp, name) select g % 100, md5(g::text) from generate_series(1, 50000) g;
create index acct_key_idx on acct (grp, name);
create index acct_incl_idx on acct (grp) include (name);
create index acct_plain_idx on acct (grp);

select c.relname, i.indnatts, i.indnkeyatts, pg_relation_size(c.oid) / 8192 as pages, (bt_metap(c.oid::regclass::text)).level as levels
from pg_index i join pg_class c on c.oid = i.indexrelid
where i.indrelid = 'acct'::regclass order by c.relname;

create function avg_internal_item(ix text) returns numeric language sql as $$
  select round(avg(itemlen), 1) from generate_series(1, pg_relation_size(ix) / 8192 - 1) b,
    lateral bt_page_items(ix, b::int) i
  where (select btpo_level from bt_page_stats(ix, b::int)) > 0 and i.itemoffset > 1
$$;
select 'acct_key_idx' as idx, avg_internal_item('acct_key_idx') as avg_internal_item_bytes
union all select 'acct_incl_idx', avg_internal_item('acct_incl_idx')
union all select 'acct_plain_idx', avg_internal_item('acct_plain_idx');
```

```text
 relname        | indnatts | indnkeyatts | pages | levels
----------------+----------+-------------+-------+--------
 acct_incl_idx  | 2        | 1           | 362   | 2
 acct_key_idx   | 2        | 2           | 364   | 2
 acct_plain_idx | 1        | 1           | 47    | 1
(3 rows)

 idx            | avg_internal_item_bytes
----------------+-------------------------
 acct_key_idx   | 46.4
 acct_incl_idx  | 23.6
 acct_plain_idx | 22.0
(3 rows)
```

`indnatts` ikkalasida 2, lekin `indnkeyatts` faqat `acct_key_idx` da 2. Ikkala "qoplovchi" indeks deyarli bir xil hajmda (362 va 364 sahifa), lekin ichki sahifa yozuvlari farqli: `(grp, name)` da o'rtacha 46.4 bayt, `INCLUDE` variantida 23.6 bayt. `grp` takrorlanadi, shuning uchun kalit variantda pivot'ni farqlash uchun `name` ham kerak. `INCLUDE` da u ichki sahifalarga umuman kirmaydi. Narxi ham ko'rinadi: faqat `(grp)` indeksi 47 sahifa, chunki deduplication ishlaydi; qoplovchi indekslar 362-364 sahifa, ya'ni sakkiz baravarga yaqin katta (39-darsdagi cheklov: INCLUDE indeksida dedup yo'q; (grp, name) da esa har juftlik noyob, birlashtiriladigan dublikat yo'q).

### 3. Yagonalik: INCLUDE va kalit ustun

Ikki jadval: birida `UNIQUE (id) INCLUDE (name)`, ikkinchisida `UNIQUE (id, name)`. Ikkalasiga (1, 'a') qo'shib, keyin (1, 'b') ni sinaymiz.

```pg run
create table u_incl (id int not null, name text not null);
create table u_key (id int not null, name text not null);
create unique index u_incl_idx on u_incl (id) include (name);
create unique index u_key_idx on u_key (id, name);
insert into u_incl values (1, 'a');
insert into u_key values (1, 'a');

create function try_sql(q text) returns text language plpgsql as $$
begin
  execute q;
  return 'ok';
exception when others then
  return sqlerrm;
end $$;

select 'u_incl: insert (1, b)' as q, try_sql($q$insert into u_incl values (1, 'b')$q$) as result
union all select 'u_key: insert (1, b)', try_sql($q$insert into u_key values (1, 'b')$q$);
```

```text
 q                     | result
-----------------------+-------------------------------------------------------------
 u_incl: insert (1, b) | duplicate key value violates unique constraint "u_incl_idx"
 u_key: insert (1, b)  | ok
(2 rows)
```

`INCLUDE` variantida ikkinchi qator rad etiladi: noyoblik faqat `id` ga tegishli. `(id, name)` variantida u o'tadi, chunki kombinatsiya boshqa.

### Mashq: qoplovchi indeks va visibility map

Starter jadval va faqat `customer_id` bo'yicha indeks yaratadi. Vazifa: `total` yuk ustun bo'lgan qoplovchi indeks yaratish, eskisini olib tashlash va visibility map bitlarini o'rnatish, shunda so'rov `Heap Fetches: 0` bilan Index Only Scan bo'ladi.

```pg run
create extension pg_visibility;
create table orders (id int generated always as identity, customer_id int not null, total int not null, note text);
insert into orders (customer_id, total, note) select g % 500, g % 1000, 'order ' || g from generate_series(1, 40000) g;
create index orders_customer_idx on orders (customer_id);
analyze orders;

explain (analyze, costs off, timing off, summary off)
select customer_id, total from orders where customer_id = 42;
```

```pg test
select 'orders_cust_total_idx: customer_id kalit, total yuk ustun' as test,
       exists (select 1 from pg_index i
               join pg_class c on c.oid = i.indexrelid
               join pg_attribute a1 on a1.attrelid = i.indrelid and a1.attnum = i.indkey[0]
               join pg_attribute a2 on a2.attrelid = i.indrelid and a2.attnum = i.indkey[1]
               where c.relname = 'orders_cust_total_idx' and i.indrelid = 'orders'::regclass
                 and i.indnatts = 2 and i.indnkeyatts = 1
                 and a1.attname = 'customer_id' and a2.attname = 'total') as ok;
select 'orders_customer_idx olib tashlangan' as test,
       not exists (select 1 from pg_class where relname = 'orders_customer_idx') as ok;
select 'hamma heap sahifalari all-visible' as test,
       (pg_visibility_map_summary('orders')).all_visible = pg_relation_size('orders') / 8192 as ok;
create function ord_plan() returns jsonb language plpgsql as $f$
declare j jsonb;
begin
  execute $q$explain (analyze, costs off, timing off, summary off, format json)
    select customer_id, total from orders where customer_id = 42$q$ into j;
  return j -> 0 -> 'Plan';
end $f$;
select 'so''rov Index Only Scan ishlatadi' as test,
       ord_plan() ->> 'Node Type' = 'Index Only Scan' as ok;
select 'Heap Fetches 0 ga teng' as test,
       (ord_plan() ->> 'Heap Fetches')::int = 0 as ok;
select 'jadval o''zgarmagan: 40000 qator' as test,
       (select count(*) from orders) = 40000 as ok;
```

## Qachon qo'llamaslik kerak

- Tez-tez o'zgaradigan jadvalda covering indeksdan ko'p kutmang. VM bitlari tez-tez o'chib turadi, `Heap Fetches` yuqori, yuk ustun esa indeksni kattalashtirib, hech narsa bermaydi. Avval `EXPLAIN (ANALYZE)` da `Heap Fetches` ni o'lchang.
- `INCLUDE` ga keng ustunlarni (uzun matn, jsonb) qo'shmang. Indeks yozuvi 1/3 sahifa chegarasiga yaqinlashadi va `INSERT` xato beradi (37-dars). Bundan tashqari yuk ustun deduplication'ni butunlay o'chiradi (39-dars).
- `INCLUDE` ni "ehtiyot uchun" yoki hamma so'rovlar uchun qo'shmang. Har yuk ustun indeks hajmi va yozuv narxi. Faqat tez-tez va kam o'zgaradigan ma'lumotda ishlaydigan aniq so'rov uchun qo'shing.
- `SELECT *` index-only scan ga to'sqinlik qiladi. ORM ko'pincha hamma ustunni so'raydi: so'rovni kerakli ustunlargacha toraytirmaguncha qoplovchi indeks ishlamaydi.
- Ifoda yoki funksiya natijasini index-only scan bilan olishni kutmang: hujjat aytadi, planner `f(x)` indeksi uchun `x` ham kerak deb hisoblaydi va ba'zan index-only scan'ni rad etadi (42-darsda).
- Index-only scan "tezlik kafolati" emas: bu imkoniyat, uni VM ta'minlaydi. VACUUM kechiksa, u oddiy index scan darajasida qoladi.

## Production'da

- `EXPLAIN (ANALYZE, BUFFERS)` da `Index Only Scan` qatoridagi `Heap Fetches` ni kuzating. Nol emas va qatorlar soniga yaqin bo'lsa, VM bitlari kam: `VACUUM` yoki autovacuum kechikayotganini tekshiring (31-dars).
- `pg_visibility` kengaytmasidagi `pg_visibility_map_summary(regclass)` all-visible va all-frozen sahifalar sonini beradi, `pg_class.relallvisible` esa planner ko'radigan qiymat. Ularni `relpages` bilan solishtiring.
- Insert-only jadvallarda autovacuum default'da faqat `autovacuum_vacuum_insert_threshold` (default 1000) va scale factor bilan ishga tushadi. Katta insert-only jadvalda VM ni tez-tez yangilash kerak bo'lsa, shu parametrlarni jadval darajasida pasaytiring (35-dars).
- Uzun tranzaksiya (28-dars) VACUUM'ning bitlarni o'rnatishiga halal beradi: eski snapshot qatorni "hamma uchun ko'rinadi" deb belgilashga yo'l qo'ymaydi, `Heap Fetches` o'sadi.
- Covering indeks yaratishdan oldin indeks hajmini kutilgan foyda bilan solishtiring: `pg_relation_size` va `pg_stat_user_indexes.idx_scan`. Ishlatilmaydigan yoki ortiqcha indeks yozuv narxini bekorga oshiradi (48-dars).
- Mavjud covering indeksni `CREATE INDEX CONCURRENTLY` bilan qayta yarating (47-dars) va eski indeksni olib tashlashdan oldin planner yangisini tanlayotganini tekshiring.

## Xulosa

- Index-only scan qiymatlarni indeks yozuvidan qaytaradi, agar indeks turi qiymatni qaytara olsa (B-tree har doim) va so'rov faqat indeks ustunlarini ishlatsa. Heap tuple ochilganda ham ma'lumot manbai indeks tuple'i qoladi, heap faqat ko'rinish uchun.
- MVCC ma'lumoti indeksda yo'q, shuning uchun har TID uchun visibility map'ning all-visible biti tekshiriladi. Bit bo'lmasa heap ochiladi: `EXPLAIN` dagi `Heap Fetches`.
- Bitni faqat vacuum o'rnatadi, har o'zgartirish sahifa darajasida o'chiradi. Laboratoriyada 10 qator UPDATE 11 sahifani not all-visible qildi va 210 mos qatorning deyarli hammasi (211) heap'ga bordi; VACUUM'dan keyin yana 0.
- Planner `relallvisible` ni hisobga oladi: VACUUM'siz yangi jadvalda index-only scan tanlanmaydi (laboratoriyada Bitmap Heap Scan chiqdi).
- `INCLUDE` yuk ustunlari qidiruv kaliti emas: yagonalikka ta'sir qilmaydi, ichki sahifalardagi pivot'larni kichik tutadi (46.4 va 23.6 bayt), lekin leaf'da deduplication'ni o'chiradi (47 va 362 sahifa).
- Index-only scan sahifa pin'ini bo'shatmaydi va faqat kam o'zgaradigan ma'lumotda ishlaydi: bu imkoniyat, kafolat emas.
- Keyingi dars: partial va expression indekslar.
