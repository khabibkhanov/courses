---
n: 25
slug: subtransaction
title: "Subtransaction'lar: SAVEPOINT narxi va pg_subtrans"
summary: "SAVEPOINT, PL/pgSQL'ning EXCEPTION bloki va boshqa 'ichki' tranzaksiyalar subtransaction'lardir: yozuv qilganda ularning har biri o'z xid'ini oladi (ota xid doim oldin), ota-bola aloqasi pg_subtrans'da saqlanadi, bekor qilingan subtransaction qoldirgan tuple'lar heap'da dead bo'lib qoladi. Har backend 64 tagacha subxid'ni PGPROC'da keshlaydi; undan oshsa snapshot suboverflowed bo'ladi va ko'rinish tekshiruvi pg_subtrans SLRU'ga tushadi. Xid sarfi, qulflar va narx."
duration: 60
sources:
  - id: pg-subxacts
    note: "Subtransactions bo'limi: subtransaction SAVEPOINT yoki PL/pgSQL EXCEPTION orqali boshlanadi; o'qiydigan subtransaction xid olmaydi, yozsa subxid oladi va ota xid'lar ham beriladi (ota xid doim kichik); ota-bola aloqasi pg_subtrans'da; backend boshiga 64 tagacha ochiq subxid keshlanadi, undan keyin pg_subtrans qidiruvlari I/O ni oshiradi"
  - id: src-transam
    note: "transam README: subtransaction'lar TransactionState stack'i bilan; xid faqat kerak bo'lganda beriladi va ota xid birinchi; savepoint'lar subtransaction orqali amalga oshiriladi; pg_xact'da subcommit holati va 'tugagan, lekin bekor bo'lmagan subtransaction ota tugaguncha in-progress ko'rinadi'; subtrans.c va snapmgr.c'dagi SubTransGetTopmostTransaction va suboverflowed mantig'i"
  - id: rogov
    note: "Kitobning subtransaction va snapshot'dagi overflow haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; 64 ta kesh, pg_subtrans va overflow mantig'i 19 hujjati, procarray.c va snapmgr.c bilan qayta tekshirilgan"
quiz:
  - q: "Tranzaksiya ichida SAVEPOINT a; SAVEPOINT b; qilindi, hali hech narsa yozilmadi (faqat SELECT). Subtransaction'lar xid oladimi?"
    options:
      - "Ha, har SAVEPOINT darhol yangi xid oladi, shuning uchun xid tez tugaydi"
      - "Yo'q: xid faqat yozish kerak bo'lganda beriladi; o'qiydigan subtransaction xid olmaydi. Birinchi yozuvda subtransaction xid oladi va undan oldin ota xid'lar ham beriladi"
      - "Faqat eng ichki subtransaction (b) xid oladi, ota'lar olmaydi"
      - "Faqat top-level tranzaksiya xid oladi, subtransaction'lar hech qachon xid olmaydi"
    answer: 1
    explain: "Hujjat va README: xid faqat kerak bo'lganda beriladi; bola uchun xid kerak bo'lsa, avval ota'ga beriladi (ota xid har doim bolanikidan kichik). Laboratoriyada savepoint'dan keyin pg_current_xact_id_if_assigned() NULL qaytardi. Subtransaction'lar xid oladi: ular pg_subtrans'da ota bilan bog'lanadi."
  - q: "Bir tranzaksiyada 100 marta 'BEGIN INSERT ... EXCEPTION WHEN unique_violation THEN NULL END' bloki bajarildi va hammasi muvaffaqiyatli INSERT qildi. Bu serverga nima qildi?"
    options:
      - "Hech narsa: EXCEPTION bloki faqat xato bo'lganda subtransaction yaratadi"
      - "Faqat bitta xid sarfladi, chunki hammasi bitta tranzaksiya ichida"
      - "100 ta subtransaction yaratdi va 100 ta qo'shimcha xid sarfladi; ular top-level tranzaksiya tugaguncha 'ishlayotgan' ko'rinadi, shuning uchun 64 ta kesh to'lib, snapshot suboverflowed bo'lishi mumkin"
      - "100 ta alohida commit qildi, shuning uchun WAL'ga 100 ta commit yozuvi tushdi"
    answer: 2
    explain: "EXCEPTION'li blok kirishda subtransaction ochadi (xato bo'lmasa ham) va yozuv xid talab qiladi. Laboratoriyada 100 iteratsiya 100 ta xid sarfladi. Muvaffaqiyatli (release qilingan) subtransaction xid'i PGPROC keshidan ketmaydi, faqat bekor qilinganlariniki ketadi, shuning uchun 64 dan oshgach overflow bo'ladi. Commit faqat bitta."
  - q: "SAVEPOINT s; INSERT ...; RELEASE SAVEPOINT s; bajarildi, tranzaksiya hali ochiq. Boshqa sessiya INSERT qilingan qatorni ko'radimi?"
    options:
      - "Yo'q: RELEASE faqat subtransaction'ni ota'ga qo'shadi, ma'lumot top-level tranzaksiya commit qilgandagina ko'rinadi (pg_xact'da u ota commit qilgunicha in-progress)"
      - "Ha, RELEASE subtransaction'ni commit qiladi va qator darhol hammaga ko'rinadi"
      - "Faqat READ COMMITTED sessiyalar ko'radi"
      - "Ha, lekin faqat xid keshi to'lmagan bo'lsa"
    answer: 0
    explain: "Subtransaction'ning taqdiri ota'ga bog'liq: u commit qilingan hisoblanadi, agar ota ham commit qilsa. pg_xact'da bunday subtransaction ota tugamaguncha in-progress ko'rinadi (laboratoriyada pg_xact_status 'in progress' berdi). RELEASE yangi darajadagi ko'rinishni o'zgartirmaydi."
  - q: "Sessiya A: SAVEPOINT s; SELECT * FROM inv WHERE id = 1 FOR UPDATE; ROLLBACK TO s. Hali A tranzaksiyasi ochiq. Sessiya B shu qatorni yangilamoqchi. Nima bo'ladi?"
    options:
      - "B A tranzaksiyasi tugaguncha kutadi, chunki qulf top-level tranzaksiyaga tegishli"
      - "B darhol deadlock oladi"
      - "B xato oladi: 'could not obtain lock on row'"
      - "B kutmaydi: qator qulfi shu subtransaction'ga tegishli edi va ROLLBACK TO uni bo'shatdi, shuning uchun B davom etadi"
    answer: 3
    explain: "README.tuplock: har qulf uni olgan subtransaction'ga bog'langan, shuning uchun bekor qilingan subtransaction qulfni bo'shatadi va boshqa tranzaksiyalar top-level tugashini kutmasdan davom eta oladi."
  - q: "Tranzaksiya ichida 80 ta subtransaction yozuv qildi va hammasi RELEASE qilindi. Concurrent boshqa sessiyalarning so'rovlari sekinlashdi, wait event'larda SubtransSLRU ko'p. Sabab nima?"
    options:
      - "80 ta qator qulfi lock table'ni to'ldirdi"
      - "Backend'ning subxid keshi (64 ta) to'ldi va overflow bo'ldi: yangi snapshot'lar suboverflowed bo'ladi va ko'rinish tekshiruvi har xid uchun pg_subtrans'dan top-level xid'ni qidiradi, bu SLRU'da raqobat yaratadi"
      - "pg_xact hajmi oshib ketdi, shuning uchun checkpoint sekinlashdi"
      - "autovacuum subtransaction'larni to'xtatdi"
    answer: 1
    explain: "PGPROC 64 tagacha subxid saqlaydi; ortig'i overflow belgisini qo'yadi. Overflow bo'lgan backend bo'lsa, snapshot'lar subxip massivini to'liq saqlay olmaydi va XidInMVCCSnapshot xid'ni pg_subtrans orqali top-level'ga aylantirishga majbur. Shu yo'l uchun SLRU'ga kirish kerak: SubtransSLRU va SubtransBuffer wait event'lari. Hammaga ta'sir qiladi, chunki bitta overflow qilgan backend global snapshot'ni o'zgartiradi."
  - q: "pg_subtrans nimani saqlaydi va u nega crash'dan keyin tiklanishi shart emas?"
    options:
      - "Har subxid uchun bevosita ota xid'ni (top-level xid'lar uchun yozuv yo'q); u faqat hozir ochiq tranzaksiyalar uchun kerak, crash'da ular hammasi bekor, shuning uchun uni tiklashga hojat yo'q"
      - "Har subxid uchun top-level tranzaksiyaning xid'ini; u commit holatini ham saqlaydi, shuning uchun tiklanishi shart"
      - "Savepoint nomlarini va ularning tartibini; crash'dan keyin foydalanuvchi ularni qayta yaratadi"
      - "Subtransaction'ning commit holatini; pg_xact faqat top-level uchun"
    answer: 0
    explain: "subtrans.c: pg_subtrans pg_xact'ga o'xshash, lekin faqat bevosita ota xid'ni saqlaydi va faqat ochiq tranzaksiyalar uchun kerak, shuning uchun WAL va crash-safety talab qilinmaydi (startup'da joriy sahifa nolga to'ldiriladi). Commit holati pg_xact'da. Top-level'ga yetish uchun zanjir bo'ylab ota'larni kuzatish kerak."
task:
  title: "Row-by-row EXCEPTION o'rniga to'plam INSERT"
  prompt: |
    `staging` jadvalida 100 qator bor, ularning ichida takroriy `id` lar (20 tasi). `import_events()` funksiyasi ularni `events` jadvaliga ko'chiradi. Starter har qatorni alohida `BEGIN ... EXCEPTION WHEN unique_violation` bloki ichida qo'shadi: har muvaffaqiyatli qator uchun alohida subtransaction va alohida xid sarflanadi, 64 dan ko'p ochiq subxid esa snapshot overflow'iga olib keladi.

    `import_events()` ni qayta yozing: bitta `INSERT ... ON CONFLICT DO NOTHING` buyrug'i bilan; qo'shilgan qatorlar sonini `GET DIAGNOSTICS ... = ROW_COUNT` bilan oling va qaytaring; funksiyada `EXCEPTION` bloki qolmasin. Oxirida `select import_events();` ni chaqiring. Tekshiruv: `events` da 80 ta noyob qator va hammasining `xmin` i bir xil (subtransaction yo'q).
  lang: sql
  starter: |
    create table events (id int primary key, payload text);
    create table staging (id int, payload text);
    insert into staging
    select (g % 80) + 1, 'p' || g from generate_series(1, 100) g;

    create function import_events() returns int
    language plpgsql as $$
    declare
      r record;
      n int := 0;
    begin
      for r in select id, payload from staging loop
        begin
          insert into events values (r.id, r.payload);
          n := n + 1;
        exception when unique_violation then
          null;
        end;
      end loop;
      return n;
    end $$;

    select import_events();
  solution: |
    create table events (id int primary key, payload text);
    create table staging (id int, payload text);
    insert into staging
    select (g % 80) + 1, 'p' || g from generate_series(1, 100) g;

    create function import_events() returns int
    language plpgsql as $$
    declare
      n int;
    begin
      insert into events
      select id, payload from staging
      on conflict (id) do nothing;
      get diagnostics n = row_count;
      return n;
    end $$;

    select import_events();
  solutionNotes: |
    - `BEGIN ... EXCEPTION` bloki har kirishda subtransaction ochadi. Qator qo'shilsa, subtransaction xid oladi va u top-level tugaguncha PGPROC keshida qoladi (faqat bekor qilinganlari chiqadi). 80 muvaffaqiyatli qator 80 xid va 64 dan oshgan kesh degani: snapshot overflow.
    - `ON CONFLICT (id) DO NOTHING` bir xil buyruq ichidagi takrorlarni ham to'g'ri hal qiladi (`DO UPDATE` bo'lsa, bir buyruqda ikki marta bitta qatorga tegish xatosi chiqardi). Subtransaction ham, qo'shimcha xid ham kerak emas, shuning uchun hamma qator bitta xid bilan yoziladi.
    - Takroriy `id` larda qaysi `payload` qolishi `staging` ni o'qish tartibiga bog'liq: birinchi uchragani yutadi. Ma'no muhim bo'lsa, `select distinct on (id) ... order by id, payload` kabi aniq tartib qo'shing.
    - `get diagnostics n = row_count` DO NOTHING'da o'tkazib yuborilgan qatorlarni hisobga olmaydi, shuning uchun 80 qaytadi; qayta chaqirilganda 0.
    - Umumiy qoida: tez-tez bajariladigan kodda `EXCEPTION` o'rniga `ON CONFLICT`, `INSERT ... SELECT ... WHERE NOT EXISTS` yoki to'plam so'rovlarini afzal ko'ring.
  checklist:
    - "import_events() ichida EXCEPTION bloki yo'q"
    - "Bitta INSERT ... ON CONFLICT DO NOTHING ishlatiladi"
    - "Qo'shilgan qatorlar soni row_count orqali olinadi"
    - "events'dagi hamma qator bitta xmin ga ega"
---

## Muammo

Importer job'i har kuni millionlab yozuvni jadvalga yuklaydi. Dasturchi "dublikat chiqsa o'tkazib yuboraylik" deb, har qatorni `BEGIN ... EXCEPTION WHEN unique_violation THEN NULL; END` bloki ichiga o'raydi. Kichik hajmda hammasi yaxshi. Hajm o'sgach, production'da g'alati narsa ko'rinadi: job ishlaganda faqat shu job emas, butun serverdagi oddiy `SELECT`'lar sekinlashadi, `pg_stat_activity` da `LWLock: SubtransSLRU` kutishlari ko'payadi, `xid age` odatdagidan tez o'sadi. Job'ni to'xtatsangiz, hammasi tuzaladi.

Sabab: har bir `EXCEPTION` bloki va har bir `SAVEPOINT` subtransaction, subtransaction esa o'zining xid'iga, o'zining pg_subtrans yozuviga va o'zining narxiga ega. Bu darsda subtransaction ichkaridan qanday ishlashini, qachon xid olishini, qanday saqlanishini va nega ularning soni muhimligini ko'rasiz. Savepoint'ning foydalanuvchi ko'rinishi (qanday yoziladi, `ROLLBACK TO`) 17-darsda; bu dars mexanizm va narx haqida.

## Asosiy g'oya

### Subtransaction nima va uni nima boshlaydi

Subtransaction tranzaksiya ichidagi tranzaksiya: u o'zi commit yoki abort bo'lishi mumkin, ota tranzaksiyaga ta'sir qilmasdan. Bu katta ishni bo'laklarga bo'lish va xatolarni qayta ishlash uchun kerak. Uni ochishning yo'llari:

- `SAVEPOINT` buyrug'i (aniq usul);
- PL/pgSQL'dagi `EXCEPTION` bloki (blokka kirishda ichki subtransaction ochiladi, xato bo'lmasa ham);
- PL/Python va PL/Tcl'ning aniq subtransaction konstruksiyalari;
- ba'zi driver va ORM'lar sizning o'rningizga savepoint qo'yadi (masalan JDBC'dagi `autosave` rejimi, ichma-ich tranzaksiya bloklari). Bu ulardagi sozlamaga bog'liq, shuning uchun ilovangiz va driver hujjatini tekshiring.

Subtransaction'lar daraxt hosil qiladi: top-level tranzaksiya ildiz, subtransaction'lar bolalar, ular ham o'z bolalariga ega bo'lishi mumkin. Manba kodida (`xact.c`) ular `TransactionState` stack'i bilan tasvirlanadi: `SAVEPOINT` yangi stack elementini qo'shadi, `ROLLBACK TO` esa ichki subtransaction'larni bekor qilib, shu nomli savepoint'ni yangi subtransaction sifatida qayta ochadi. Ichki jihatdan savepoint nomi emas, `SubTransactionId` (top-level uchun 1, subtransaction'lar uchun 2 va undan katta) muhim.

### Xid faqat yozishda beriladi

17 va 18-darslarda ko'rganingizdek, tranzaksiya xid'ni faqat unga haqiqatan kerak bo'lganda oladi, odatda tuple yozilganda. Subtransaction uchun ham xuddi shu: o'qiydigan subtransaction xid olmaydi, birinchi yozuvda "subxid" oladi. Qoida: bola xid olsa, avval ota'ga xid beriladi, shuning uchun ota xid har doim bolanikidan kichik. Bu qoidaga ko'plab joylar tayanadi, masalan pg_subtrans'dagi ota-bola zanjiri doim kamayib boradi.

Tuple'ning `xmin` i uni yozgan subtransaction'ning xid'i, top-level'ning emas. Shuning uchun bitta tranzaksiya yozgan qatorlarda bir nechta har xil `xmin` bo'lishi mumkin. Subtransaction'ning taqdiri ota'ga bog'liq: u commit qilingan hisoblanadi, agar uning o'zi va barcha ajdodlari commit qilgan bo'lsa. Top-level tranzaksiya commit qilganda, uning subcommit qilingan barcha bolalari `pg_xact` da birga commit deb yoziladi. Top-level abort bo'lsa, hamma bola ham abort. Bekor qilingan subtransaction yozuvlari esa darhol `pg_xact` da aborted deb belgilanadi: boshqa tranzaksiyalar uni kutmasligi uchun.

### pg_subtrans: bola qaysi ota'ga tegishli

Tuple'da faqat yozgan subtransaction'ning xid'i turadi. "Bu xid hozir ishlayotgan tranzaksiyaning bir qismimi?" degan savolga javob berish uchun ota-bola aloqasi kerak. U `pg_subtrans` da saqlanadi: har subxid uchun uning bevosita ota xid'i (top-level xid uchun yozuv yo'q, yozmaydigan subtransaction uchun ham). Top-level'ga yetish uchun zanjir bo'ylab ota'larni kuzatadilar (`SubTransGetTopmostTransaction`). Bu SLRU (simple least-recently-used) kesh bilan ishlaydigan, `pg_xact` ga o'xshash tuzilma, lekin crash'dan keyin tiklash shart emas: u faqat ochiq tranzaksiyalar uchun kerak, ular esa tiklashda hammasi bekor. Shuning uchun WAL yozilmaydi va server ishga tushganda joriy sahifa nol bilan to'ldiriladi.

### 64 ta kesh va overflow

Ko'rinishni tekshirish (19, 20-darslar) tez bo'lishi uchun har backend o'zining ochiq subxid'larini `PGPROC` ichidagi kichik massivda saqlaydi: 64 tagacha (`PGPROC_MAX_CACHED_SUBXIDS`). Snapshot olinayotganda server hamma jarayonlarning xid'larini va shu massivlarni yig'adi. Agar birorta backend'da subxid'lar 64 dan oshgan bo'lsa, u "overflowed" belgilanadi va snapshot ham `suboverflowed` deb belgilanadi: unda subxid'lar to'liq ro'yxati yo'q.

Overflow'li snapshot'da har xid uchun savol "bu xid hozir ishlayotgan tranzaksiyaga tegishlimi" tez javob bermaydi. `XidInMVCCSnapshot` xid'ni oldin `pg_subtrans` orqali top-level'ga aylantirishga majbur, keyin snapshot'dagi top-level ro'yxatidan qidiradi. Ya'ni har ko'rinish tekshiruvi SLRU sahifalariga tushadi. SLRU buferlari hajmi chekli (`subtransaction_buffers`), kirish esa lock bilan himoyalangan. Natija: faqat bitta backend'ning overflow'i butun serverga ta'sir qiladi: tuple ko'rinishini tekshiradigan har so'rov sekinlashadi va `SubtransSLRU`, `SubtransBuffer` kutishlari ko'payadi. Hujjat buni shunday xulosa qiladi: ochiq subtransaction'lar ko'p bo'lsa, `pg_subtrans` qidiruvlari tufayli I/O sezilarli oshadi.

```mermaid
flowchart TD
    S["Snapshot: tuple xmin = subxid"] --> C{"suboverflowed?"}
    C -- "yo'q" --> F["subxip va xip massivlarida qidirish: tez"]
    C -- "ha" --> T["pg_subtrans: subxid -> ota -> top-level"]
    T --> F2["top-level xid'ni xip massivida qidirish"]
```

Bir nozik joy: faqat bekor qilingan subtransaction xid'lari `PGPROC` keshidan darhol chiqariladi. Muvaffaqiyatli tugagan (`RELEASE` qilingan yoki `EXCEPTION` bloki xatosiz tugagan) subtransaction'ning xid'i top-level tugaguncha keshda qoladi: README'ga ko'ra tugagan, lekin abort bo'lmagan subtransaction ota tugamaguncha "in-progress" ko'rinadi. Shuning uchun 100 ta muvaffaqiyatli yozuvli `EXCEPTION` iteratsiyasi 64 dan oshgan kesh degani.

## Chuqurroq: narxlar va qulflar

**Xid sarfi.** Har yozuvchi subtransaction 32 bitli xid maydonidan bittasini sarflaydi. 27-darsda ko'rasiz: xid soni wraparound'ga yaqinlashishning asosiy o'lchovi. Ming tranzaksiya bo'lib, har biri 100 savepoint yozuvi qilsa, 100 ming xid sarflanadi. Ko'p xid ko'p `pg_xact` sahifasi va tez-tez freeze demakdir.

**Dead tuple'lar.** `ROLLBACK TO SAVEPOINT` qator yozgan bo'lsa, heap'da dead tuple qoladi: uning `xmin` i aborted subxid. Bu tuple'larni VACUUM tozalaydi (29-darsda). Savepoint xatolarni "tuzatadi", lekin diskdagi narxini to'laydi.

**Qulflar.** README.tuplock bo'yicha qator qulfi uni olgan subtransaction'ga bog'lanadi. Shuning uchun bekor qilingan subtransaction qulfni bo'shatadi va boshqa tranzaksiyalar kutishni to'xtatadi. Yana bir oqibat: subtransaction avvalgisidan kuchliroq qulfga o'tishi mumkin va u bekor qilinsa, avvalgi zaifroq qulf qoladi. Biroq ko'p qulflovchi bo'lganda tuple'da bitta xid sig'maydi, shuning uchun MultiXact kerak bo'ladi. Savepoint ichida `FOR KEY SHARE` (masalan foreign key tekshiruvi) va keyin shu qatorni yangilash aynan shunday holat. Bu 26-darsning mavzusi.

**Commit.** Top-level commit qilganda uning commit yozuviga subtransaction xid'lari ro'yxati ham qo'shiladi, ularning hammasi `pg_xact` da commit deb belgilanadi. `pg_xact` bir sahifaga sig'masa, ikki bosqichli protokol kerak: avval subtransaction'lar "sub-committed" holatiga o'tadi, keyin top-level va hamma bola commit qilinadi. Subtransaction'lar ko'p bo'lsa, commit ham og'irlashadi.

**Sozlamalar.** `subtransaction_buffers` pg_subtrans keshining hajmi: default 0, bu `shared_buffers`/512 ni bildiradi (kamida 16, ko'pi bilan 1024 blok). Faqat server ishga tushganda o'qiladi. Uni oshirish SLRU raqobatini kamaytirishi mumkin, lekin overflow'ning o'zini bartaraf qilmaydi.

## Misol: subtransaction'lar xid va pg_xact orqali

Birinchi blok ikki savepoint ichida to'rtta qator yozadi, bittasini `ROLLBACK TO SAVEPOINT` bilan bekor qiladi. Har qatorning `xmin` i uni yozgan subtransaction'ning xid'i. Commit'dan keyin `pg_xact_status` va `pageinspect` bekor qilingan tuple'ni ham ko'rsatadi.

```pg run
create extension pageinspect;
create table ev (id int, note text);

begin;
insert into ev values (1, 'top');
savepoint s1;
insert into ev values (2, 's1');
savepoint s2;
insert into ev values (3, 's2');
rollback to savepoint s2;
insert into ev values (4, 's2 again');
release savepoint s1;
select id, note, xmin from ev order by id;
select pg_current_xact_id() as top_xid;
select pg_xact_status(xmin::text::xid8) as release_dan_keyin from ev where id = 2;
commit;

select id, xmin, pg_xact_status(xmin::text::xid8) as status from ev order by id;
select lp, t_xmin, pg_xact_status(t_xmin::text::xid8) as status
from heap_page_items(get_raw_page('ev', 0)) order by lp;
```

```text
 id | note     | xmin
----+----------+------
 1  | top      | 664
 2  | s1       | 665
 4  | s2 again | 667
(3 rows)

 top_xid
---------
 664
(1 row)

 release_dan_keyin
-------------------
 in progress
(1 row)

 id | xmin | status
----+------+-----------
 1  | 664  | committed
 2  | 665  | committed
 4  | 667  | committed
(3 rows)

 lp | t_xmin | status
----+--------+-----------
 1  | 664    | committed
 2  | 665    | committed
 3  | 666    | aborted
 4  | 667    | committed
(4 rows)
```

Top-level xid birinchi yozuvda berildi (`top_xid`), keyingi har savepoint o'z xid'ini keyingi qiymatlardan oldi: `s1` ota'dan keyingi raqam, `s2` undan keyingi. `s2` rollback qilindi, shuning uchun uning xid'i (ketma-ketlikda uchinchi) hech qaysi ko'rinadigan qatorda yo'q, `s2 again` esa to'rtinchi xid oldi. `release savepoint s1` dan keyin ham `s1` ning holati `in progress`: ota commit qilmaguncha tugagan subtransaction ham shunday ko'rinadi. Commit'dan keyin hammasi `committed`. `heap_page_items` esa uchinchi tuple'ni (`lp = 3`) ko'rsatadi: uni yozgan `s2` xid'i `aborted`. U heap'da dead tuple bo'lib turibdi va uni VACUUM tozalaydi.

Endi xid sarfi: 100 ta yozuvchi `EXCEPTION` iteratsiyasi, xuddi shuncha o'qiydigan iteratsiya va oddiy 100 ta `INSERT`. Har blokdan keyin `txid_current()` keyingi bo'sh xid'ni ko'rsatadi (chaqiruvning o'zi bitta xid oladi).

```pg run
create table t (id int, v int);

select txid_current() as boshida;

do $$
begin
  for i in 1..100 loop
    begin
      insert into t values (i, 1);
    exception when others then null;
    end;
  end loop;
end $$;
select txid_current() as exception_yozuv;

do $$
begin
  for i in 1..100 loop
    begin
      perform 1;
    exception when others then null;
    end;
  end loop;
end $$;
select txid_current() as exception_oqish;

do $$
begin
  for i in 1..100 loop
    insert into t values (i, 2);
  end loop;
end $$;
select txid_current() as oddiy_insert;

select count(distinct xmin::text) as xidlar_v1 from t where v = 1;
select count(distinct xmin::text) as xidlar_v2 from t where v = 2;
```

```text
 boshida
---------
 663
(1 row)

 exception_yozuv
-----------------
 765
(1 row)

 exception_oqish
-----------------
 766
(1 row)

 oddiy_insert
--------------
 768
(1 row)

 xidlar_v1
-----------
 100
(1 row)

 xidlar_v2
-----------
 1
(1 row)
```

Birinchi `DO` bloki ketma-ket xid'larni 102 ga oshirdi: top-level uchun bitta, 100 ta iteratsiya uchun 100 ta subxid va keyingi `txid_current()` chaqiruvi uchun bitta. Ikkinchi blok (faqat `perform 1`, yozuv yo'q) deyarli xid sarflamadi: faqat `txid_current()` ning o'zi. Uchinchi blokda 100 ta `INSERT` bitta top-level xid bilan bajarildi (ayirma 2: `DO` ning xid'i va keyingi chaqiruv). Oxirgi ikki so'rov buni qatorlar bo'yicha tasdiqlaydi: `EXCEPTION` li siklda 100 qator uchun 100 xil `xmin`, oddiy siklda bitta. `EXCEPTION` bloki o'zi xid sarflamaydi, yozuv sarflaydi, lekin kirish va chiqish narxi (subtransaction ochish va yopish) o'qish bloklarida ham bor.

Va oxirida pg_subtrans keshi qanday sozlanishini va qaysi SLRU'lar mavjudligini ko'ring.

```pg run
select name from pg_stat_slru order by name;

select name, setting
from pg_settings
where name in ('subtransaction_buffers', 'transaction_buffers',
               'multixact_member_buffers', 'multixact_offset_buffers')
order by name;
```

```text
 name
------------------
 commit_timestamp
 multixact_member
 multixact_offset
 notify
 other
 serializable
 subtransaction
 transaction
(8 rows)

 name                     | setting
--------------------------+---------
 multixact_member_buffers | 32
 multixact_offset_buffers | 16
 subtransaction_buffers   | 32
 transaction_buffers      | 32
(4 rows)
```

`subtransaction` va `transaction` (pg_xact) alohida SLRU keshlari, `multixact_member` va `multixact_offset` esa 26-darsning mavzusi. Bu laboratoriyada `subtransaction_buffers` 32: default 0 so'rovi `shared_buffers`/512 ga (128MB uchun 16384 / 512 = 32) hal qilingan, hujjatdagi qoida bilan mos.

### Mashq: row-by-row EXCEPTION o'rniga to'plam INSERT

Starter importer funksiyasi har qator uchun alohida subtransaction ochadi. Uni bitta `INSERT ... ON CONFLICT DO NOTHING` bilan almashtiring.

```pg run
create table events (id int primary key, payload text);
create table staging (id int, payload text);
insert into staging
select (g % 80) + 1, 'p' || g from generate_series(1, 100) g;

create function import_events() returns int
language plpgsql as $$
declare
  r record;
  n int := 0;
begin
  for r in select id, payload from staging loop
    begin
      insert into events values (r.id, r.payload);
      n := n + 1;
    exception when unique_violation then
      null;
    end;
  end loop;
  return n;
end $$;

select import_events();
```

```pg test
select 'events jadvalida 80 ta noyob id bor' as test,
       (select count(*) from events) = 80 as ok;
select 'hamma qator bitta xmin bilan yozilgan (subtransaction yo''q)' as test,
       (select count(distinct xmin::text) from events) = 1 as ok;
select 'import_events ichida EXCEPTION bloki yo''q' as test,
       exists (select 1 from pg_proc where proname = 'import_events'
               and prosrc !~* 'exception') as ok;
select 'import_events ON CONFLICT ishlatadi' as test,
       exists (select 1 from pg_proc where proname = 'import_events'
               and prosrc ~* 'on conflict') as ok;
select 'qayta chaqirilganda 0 qator qo''shiladi' as test,
       import_events() = 0 as ok;
```

## Qachon qo'llamaslik kerak

- Ichki siklda `SAVEPOINT` yoki `EXCEPTION` ishlatmang. "Har qatorda xatoni ushlayman" naqshi 64 dan ortiq subxid va overflow bilan tugaydi. Alternativlar: `INSERT ... ON CONFLICT`, `INSERT ... SELECT ... WHERE NOT EXISTS`, `MERGE`, xatoni oldindan tekshiradigan to'plam so'rovi. Hujjatning o'zi PL/pgSQL'da "zarurat bo'lmasa `EXCEPTION` ishlatmang" deydi.
- "Har so'rovdan oldin savepoint" naqshini (ba'zi driver va ORM'larda yoqilishi mumkin) hisobga olmasdan yoqmang. U har buyruqni subtransaction'ga aylantirishi va yozuvchi tranzaksiyalarda xid sarfini oshirishi mumkin. Ilovada nima yoqilganini tekshiring.
- Savepoint'ni uzoq tranzaksiyalarda xatoni "yutish" uchun ishlatmang. Xatoni savepoint bilan ushlab, tranzaksiyani davom ettirish ba'zan to'g'ri (masalan, bitta ixtiyoriy yozuv), lekin Repeatable Read va Serializable'da 40001 dan keyin savepoint yordam bermaydi: butun tranzaksiyani qayta boshlash kerak (23-dars).
- Savepoint bilan "qisman rollback" xotirjamlik beradi, lekin dead tuple va xid sarfini bartaraf qilmaydi. Katta qismlarni bekor qilish kerak bo'lsa, tranzaksiyani kichikroq qismlarga bo'lish (har bo'lak o'z tranzaksiyasi) arzonroq.
- `subtransaction_buffers` ni oshirish bilan overflow'ni "hal qilmoqchi" bo'lmang. U SLRU raqobatini yumshatadi, sababini (juda ko'p subxid) yo'q qilmaydi.
- Subtransaction'siz yashash mumkin degan xulosa ham noto'g'ri: kam sonli savepoint (bir tranzaksiyada bir necha o'nta emas, bir necha dona) deyarli bepul. Muammo ko'plikda.

## Production'da

- `pg_stat_activity` da `wait_event = 'SubtransSLRU'` yoki `'SubtransBuffer'` ko'p qatorlarda ko'rinsa, subxid overflow ehtimoli yuqori. Real serverda `pg_stat_get_backend_subxact(pid)` har backend uchun `subxact_count` va `subxact_overflowed` ni qaytaradi (PGlite'da bu ma'lumot yo'q, shuning uchun laboratoriyada ko'rsatilmadi): ularni `pg_stat_activity` bilan birlashtirib, 64 dan oshgan backend'ni topasiz.
- `pg_stat_slru` da `subtransaction` qatorining `blks_read` o'sishi pg_subtrans'dan diskka tushayotganini ko'rsatadi; `blks_hit` ga nisbati asosiy ko'rsatkich.
- Xid sarfini kuzating: bir xil ish yukida xid tezligi (`txid_current()` o'sishi, 27-dars) keskin oshsa, kod subtransaction'ni ko'paytirgan bo'lishi mumkin.
- Ilova kodida va ORM sozlamasida savepoint qayerda yaratilishini toping: ichma-ich tranzaksiya bloklari, har so'rov uchun avtomatik savepoint rejimlari, PL/pgSQL `EXCEPTION`.
- Sekinlashishning sababi overflow bo'lsa, birinchi chora kodni to'plam so'roviga o'tkazish yoki job'ni qisqa tranzaksiyalarga bo'lish. Faqat undan keyin `subtransaction_buffers` ni sinab ko'ring.

## Xulosa

- `SAVEPOINT` va PL/pgSQL `EXCEPTION` bloki subtransaction ochadi. Subtransaction yozuv qilsa o'z xid'ini oladi (ota xid doim oldin beriladi), o'qiydigan subtransaction xid olmaydi.
- Subtransaction'ning taqdiri ota'ga bog'liq: `RELEASE` ma'lumotni ko'rinadigan qilmaydi, top-level commit hammasini birga commit qiladi; bekor qilingan subtransaction qoldirgan tuple heap'da dead bo'ladi.
- Ota-bola aloqasi `pg_subtrans` da (bevosita ota xid, faqat ochiq tranzaksiyalar uchun, crash-safe emas). Backend 64 tagacha subxid'ni `PGPROC` da keshlaydi, undan oshsa snapshot `suboverflowed` bo'ladi va ko'rinish tekshiruvi `pg_subtrans` SLRU'ga tushadi.
- Narx: xid sarfi (wraparound'ga yaqinlashish), dead tuple'lar, SLRU raqobati, MultiXact xavfi. Bir necha savepoint arzon, ko'plik qimmat.
- Tez-tez bajariladigan kodda `EXCEPTION` va savepoint o'rniga `ON CONFLICT` va to'plam so'rovlarini afzal ko'ring.
- Keyingi dars: MultiXact: bir qatorni bir necha tranzaksiya qulflaganda xmax qanday saqlanadi.
