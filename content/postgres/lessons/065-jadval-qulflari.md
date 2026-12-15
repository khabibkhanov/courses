---
n: 65
slug: jadval-qulflari
title: "Jadval qulflari: rejimlar va konflikt matritsasi"
summary: "PostgreSQL'ning heavyweight lock manager'i: sakkizta jadval qulf rejimi (ACCESS SHARE'dan ACCESS EXCLUSIVE'gacha), ularning konflikt matritsasi, qaysi buyruq qaysi rejimni olishi, qulflar tranzaksiya oxirigacha ushlanishi va savepoint rollback'da qaytarilishi. Ichki tuzilma: LOCK, PROCLOCK va LOCALLOCK, grantMask va waitMask bitmask'lari, 16 ta partition, kutish navbati tartibi, fast-path qulflar va max_locks_per_transaction. Hammasi pg_locks va pg_stat_lock orqali bitta sessiyada ko'rinadi."
duration: 55
sources:
  - id: pg-locks
    note: "Explicit Locking bo'limi, 'Table-Level Locks': sakkizta rejim, har birining konfliktlari, qaysi buyruq qaysi rejimni olishi, 'Conflicting Lock Modes' jadvali, qulf tranzaksiya oxirigacha ushlanishi va savepoint rollback'da bo'shashi, tranzaksiya o'zi bilan to'qnashmasligi"
  - id: src-lmgr
    note: "lmgr README: to'rt tur qulf (spinlock, LWLock, regular, SIReadLock), LOCK va PROCLOCK tuzilmalari, grantMask va waitMask bitmask'lari, lock table partition'lari, fast path locking (weak va strong qulflar, 1024 ta hisoblagich), kutish navbati qoidalari. lock.c va proc.h dan: fast-path slotlari 16 tadan guruhlarga bo'linishi"
  - id: rogov
    note: "Kitobning qulflar haqidagi qismi (PostgreSQL 14 bo'yicha) heavyweight lock'lar g'oyasi uchun fon sifatida; bu darsdagi har bir fakt PostgreSQL 19 hujjati, manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Production'da oddiy `SELECT * FROM payments` osilib qoldi. Jadvalda boshqa tranzaksiyalar yozyapti (INSERT, UPDATE), lekin ular o'qishni to'smaydi. Oddiy SELECT'ni jadval darajasida faqat qaysi qulf bloklay oladi?"
    options:
      - "SHARE: u hamma yozuvchilarni to'sadi, demak o'qishni ham"
      - "EXCLUSIVE: u faqat bitta tranzaksiyaga ruxsat beradi"
      - "ACCESS EXCLUSIVE: SELECT oladigan ACCESS SHARE faqat shu rejim bilan to'qnashadi"
      - "ROW EXCLUSIVE: UPDATE va INSERT shu rejimni oladi, demak o'quvchini kutdiradi"
    answer: 2
    explain: "ACCESS SHARE konflikt jadvalida faqat ACCESS EXCLUSIVE bilan to'qnashadi: bu rejimni DROP TABLE, TRUNCATE, VACUUM FULL, ko'p ALTER TABLE shakllari va `LOCK TABLE` (rejim ko'rsatilmasa) oladi. SHARE va EXCLUSIVE yozuvchilarni to'sadi, lekin ACCESS SHARE'ga tegmaydi (EXCLUSIVE faqat ACCESS SHARE bilan birga yashay oladi). ROW EXCLUSIVE esa yozuvchilarning o'z rejimi: u o'zi bilan ham, ACCESS SHARE bilan ham to'qnashmaydi."
  - q: "Ikki sessiya bir jadvalning har xil qatorlarini bir vaqtda UPDATE qilyapti. Jadval darajasida ular bir-birini kutadimi?"
    options:
      - "Ha: UPDATE jadvalga ACCESS EXCLUSIVE oladi, shuning uchun navbat bilan ishlaydi"
      - "Yo'q: ikkalasi ROW EXCLUSIVE oladi va bu rejim o'zi bilan to'qnashmaydi; kutish faqat bir xil qatorga tegsa bo'ladi (qator qulfi, 66-dars)"
      - "Ha: ROW EXCLUSIVE self-conflicting, ikkinchi UPDATE birinchisi commit bo'lguncha kutadi"
      - "Yo'q, chunki jadval qulfi umuman olinmaydi: UPDATE faqat qator qulfi bilan ishlaydi"
    answer: 1
    explain: "UPDATE, DELETE, INSERT va MERGE maqsad jadvalda ROW EXCLUSIVE oladi. Bu rejim SHARE, SHARE ROW EXCLUSIVE, EXCLUSIVE va ACCESS EXCLUSIVE bilan to'qnashadi, o'zi bilan esa yo'q, shuning uchun yozuvchilar jadval darajasida parallel ishlaydi. Jadval qulfi baribir olinadi (to'rtinchi variant noto'g'ri, buni laboratoriyada pg_locks'da ko'rasiz), faqat u yozuvchilarni to'smaydi."
  - q: "Sessiya A uzoq SELECT ichida (ACCESS SHARE ushlab turibdi). Sessiya B `ALTER TABLE payments ADD COLUMN note text` yubordi va kutyapti. Endi sessiya C oddiy `SELECT` yubordi. Nima bo'ladi?"
    options:
      - "C darhol ishlaydi: ACCESS SHARE'lar bir-biri bilan to'qnashmaydi, B esa hali qulfni olmagan"
      - "C ham B kabi A'ni kutadi, chunki A hamma narsani bloklab turibdi"
      - "C xato bilan tugaydi: kutish navbatida ikkita turli so'rov bo'lishi mumkin emas"
      - "C B'dan keyin navbatga tushadi va B tugamaguncha kutadi: kutayotgan ACCESS EXCLUSIVE so'rovi bilan to'qnashadigan yangi so'rov uning oldiga o'tib ketmaydi"
    answer: 3
    explain: "Lock manager so'rovni faqat ushlab turilgan qulflar bilan emas, navbatdagi kutuvchilar bilan ham solishtiradi: to'qnashadigan so'rovlar kelish tartibida beriladi. Shuning uchun C'ning ACCESS SHARE'i B'ning kutayotgan ACCESS EXCLUSIVE'i orqasiga o'tadi, A tugagach B oladi, B tugagach C. Bitta uzoq tranzaksiya va bitta ALTER butun jadvalni to'xtatadi. Bu 70-darsning asosiy mavzusi."
  - q: "Production'da `CREATE INDEX ix ON payments (customer_id)` (CONCURRENTLY'siz) ishlayapti. Bu vaqtda nima bloklanadi?"
    options:
      - "Faqat boshqa CREATE INDEX: SHARE o'zi bilan to'qnashmaydi, ammo indekslar bir-biriga halaqit beradi"
      - "Hamma narsa, SELECT ham: indeks qurilishi jadvalga ACCESS EXCLUSIVE oladi"
      - "INSERT, UPDATE, DELETE bloklanadi (SHARE ROW EXCLUSIVE bilan to'qnashadi), SELECT esa ishlayveradi"
      - "INSERT, UPDATE, DELETE bloklanadi: CREATE INDEX SHARE oladi, u ROW EXCLUSIVE bilan to'qnashadi; SELECT ishlayveradi"
    answer: 3
    explain: "CONCURRENTLY'siz CREATE INDEX jadvalga SHARE oladi. SHARE ROW EXCLUSIVE bilan to'qnashadi, ACCESS SHARE bilan yo'q: o'qish davom etadi, yozish indeks qurilguncha kutadi. Birinchi variant noto'g'ri: SHARE o'zi bilan to'qnashmaydi (ikki CREATE INDEX parallel ishlay oladi). Uchinchi variantda rejim noto'g'ri nomlangan: SHARE ROW EXCLUSIVE CREATE INDEX'ning emas, CREATE TRIGGER va ba'zi ALTER TABLE'larning rejimi."
  - q: "`pg_locks` da bir qatorda `fastpath = true`. Bu nimani anglatadi?"
    options:
      - "Qulf shared lock table'ga yozilmay, shu backend'ning PGPROC'idagi slotda saqlanyapti; bunday qulf hozir hech qanday boshqa qulf bilan to'qnashmasligi aniq tekshirilgan"
      - "Qulf boshqa tranzaksiyalardan tez beriladi, chunki u ACCESS EXCLUSIVE'ning tezlashtirilgan varianti"
      - "Qulf tranzaksiya oxirini kutmasdan, statement tugashi bilan bo'shatiladi"
      - "Qulf boshqa backend'lar tomonidan ko'rinmaydi va deadlock tekshiruviga umuman qatnashmaydi"
    answer: 0
    explain: "Fast path faqat 'zaif' qulflar (ACCESS SHARE, ROW SHARE, ROW EXCLUSIVE) uchun, faqat joriy bazadagi relation (jadval, indeks) qulflari uchun va faqat to'qnashuvchi 'kuchli' qulf yo'qligi tekshirilgandan keyin ishlatiladi. Kuchli qulf kelganda u mos fast-path yozuvlarni asosiy lock table'ga ko'chiradi, shu sabab deadlock tekshiruvi ularni ko'radi (to'rtinchi variant noto'g'ri). Qulf muddati o'zgarmaydi: u baribir tranzaksiya oxirigacha ushlanadi."
  - q: "Tranzaksiya `LOCK TABLE orders` (rejimsiz) bajardi, keyin shu jadvaldan `SELECT` va `UPDATE` qildi. Bu tranzaksiya o'zini bloklaydimi?"
    options:
      - "Ha: ACCESS EXCLUSIVE hamma rejim bilan, jumladan ACCESS SHARE va ROW EXCLUSIVE bilan ham to'qnashadi, shuning uchun tranzaksiya o'zini kutadi va deadlock'ga tushadi"
      - "Yo'q: tranzaksiya o'z qulflari bilan hech qachon to'qnashmaydi; u ACCESS EXCLUSIVE'dan keyin ACCESS SHARE va ROW EXCLUSIVE ham olaveradi"
      - "Faqat UPDATE bloklanadi, SELECT esa o'tadi"
      - "Faqat savepoint ochilgan bo'lsa bloklanadi: savepoint ichida tranzaksiya 'boshqa tranzaksiya' hisoblanadi"
    answer: 1
    explain: "Hujjatda aytilganidek, tranzaksiya o'zi bilan konflikt qilmaydi: ACCESS EXCLUSIVE'dan keyin shu jadvalga ACCESS SHARE olish mumkin. Lock manager shu sababli jarayonning o'z qulflarini konflikt tekshiruvidan chiqarib tashlaydi. Savepoint ham buni o'zgartirmaydi: qulflar bitta backend'ga tegishli (qator qulflarida subtransaction'lar alohida xid'ga ega, lekin jadval qulflari backend'ga bog'langan)."
  - q: "Tranzaksiyada `SAVEPOINT s; LOCK TABLE orders IN ACCESS EXCLUSIVE MODE; ROLLBACK TO s;` bajarildi. Tranzaksiya hali ochiq. Jadvaldagi ACCESS EXCLUSIVE qulfi haqida nima to'g'ri?"
    options:
      - "U tranzaksiya oxirigacha qoladi: qulf hech qachon oldin bo'shatilmaydi"
      - "U ACCESS SHARE'ga tushiriladi (downgrade), chunki tranzaksiya jadvalni o'qigan"
      - "U darhol bo'shatiladi, chunki savepoint'dan keyin olingan qulf ROLLBACK TO bilan qaytariladi"
      - "U faqat COMMIT'da bo'shatiladi, lekin boshqa sessiyalar uchun allaqachon ko'rinmaydi"
    answer: 2
    explain: "Hujjat: savepoint o'rnatilgandan keyin olingan qulf shu savepoint'ga ROLLBACK TO qilinganda darhol bo'shatiladi, chunki rollback savepoint'dan keyingi hamma ta'sirni bekor qiladi (PL/pgSQL exception bloki ham xuddi shunday). Laboratoriyada shuni pg_locks'da ko'rasiz. Qulf boshqa sessiyalar uchun ko'rinmay qolmaydi: u haqiqatan yo'qoladi."
task:
  title: "Hisobot uchun eng yengil to'sish"
  prompt: |
    Hisobot tayyorlanayotganda `orders` jadvaliga hech kim yozmasligi kerak (INSERT, UPDATE, DELETE kutsin), lekin o'quvchilar (`SELECT`) bloklanmasligi kerak. Starter `LOCK TABLE orders` ni rejimsiz bajaradi: bu ACCESS EXCLUSIVE, u o'quvchilarni ham to'sadi.

    Tranzaksiyada `orders` jadvaliga kerakli eng yengil rejimni oling, so'ng shu tranzaksiya ichida `answer` jadvalini yarating: unda `pg_locks` dan joriy sessiyaning `orders` jadvalidagi qulf rejimlari (`mode` ustuni) bo'lsin. Tranzaksiya `COMMIT` bilan tugashi kerak.

    Tekshiruv: `answer` da aynan bitta qator, rejim yozuvchilarni to'sadi, o'quvchini to'smaydi va eng yengil mumkin bo'lgan rejim.
  lang: sql
  starter: |
    create table orders (id int primary key, status text not null, total numeric not null);
    insert into orders select g, 'new', g * 10 from generate_series(1, 20) g;

    begin;
    lock table orders;
    create table answer as
    select l.mode
    from pg_locks l
    where l.pid = pg_backend_pid()
      and l.locktype = 'relation'
      and l.relation = 'orders'::regclass;
    commit;

    select * from answer;
  solution: |
    create table orders (id int primary key, status text not null, total numeric not null);
    insert into orders select g, 'new', g * 10 from generate_series(1, 20) g;

    begin;
    lock table orders in share mode;
    create table answer as
    select l.mode
    from pg_locks l
    where l.pid = pg_backend_pid()
      and l.locktype = 'relation'
      and l.relation = 'orders'::regclass;
    commit;

    select * from answer;
  solutionNotes: |
    - Yozuvchilar jadvalda ROW EXCLUSIVE oladi. Unga to'qnashadigan rejimlar: SHARE, SHARE ROW EXCLUSIVE, EXCLUSIVE, ACCESS EXCLUSIVE. O'quvchi ACCESS SHARE oladi, u faqat ACCESS EXCLUSIVE bilan to'qnashadi. Demak mos nomzodlar: SHARE, SHARE ROW EXCLUSIVE, EXCLUSIVE.
    - Ulardan eng kam konflikt qiladigani `SHARE`: u o'zi bilan to'qnashmaydi (bir nechta hisobot parallel ishlaydi), `SHARE ROW EXCLUSIVE` esa o'zi bilan ham to'qnashadi, `EXCLUSIVE` yana `ROW SHARE` (`FOR UPDATE`) ni ham to'sadi.
    - `SHARE UPDATE EXCLUSIVE` yetmaydi: u ROW EXCLUSIVE bilan to'qnashmaydi, yozuvchilar o'tib ketadi.
    - `LOCK TABLE ... IN SHARE MODE` tranzaksiya blokidan tashqarida xato beradi, shuning uchun `begin` ... `commit` kerak. `answer` tranzaksiya ichida yaratiladi, chunki commit'dan keyin qulf bo'shaydi va `pg_locks` da hech narsa qolmaydi.
  checklist:
    - "answer jadvalida aynan bitta qator bor"
    - "Rejim ShareLock: yozuvchilarni to'sadi, o'quvchini to'smaydi"
    - "AccessExclusiveLock olinmagan"
    - "Tranzaksiya COMMIT bilan tugagan, orders ma'lumoti o'zgarmagan"
---

## Muammo

Dushanba ertalab deploy: migratsiya `payments` jadvaliga bitta ustun qo'shadi. Jadvalda atigi bir necha million qator, ustun `NULL`, ya'ni ish bir necha millisekundga mo'ljallangan. Lekin 40 soniya davomida ilovaning hamma so'rovlari to'xtab qoldi: to'lovlar sahifasi, hisobotlar, hatto oddiy `SELECT`'lar. 40 soniyadan keyin hammasi o'zi tuzaldi.

Savol ikkita. Birinchi: oddiy `SELECT` nimaga bloklanadi, axir o'qish yozishga halaqit bermaydi-ku (MVCC, 17-24 darslar)? Ikkinchi: migratsiya o'zi tez bo'lsa, nega hamma narsa 40 soniya turdi? Javob PostgreSQL'ning heavyweight lock manager'ida: har so'rov jadvalga qulf oladi va qulflar o'rtasida aniq konflikt jadvali bor. Bu darsda sakkizta qulf rejimini, ularning konflikt matritsasini va qulflar ichkarida qanday saqlanishini ko'rasiz. Qator qulflari 66-darsda, kutish navbatidan kelib chiqadigan migratsiya muammosi 70-darsda.

## Asosiy g'oya

### Sakkizta rejim

PostgreSQL'da to'rt xil interprocess qulf bor: spinlock, lightweight lock (69-dars), regular (heavyweight) lock va SSI uchun predicate lock (24-dars). Foydalanuvchi so'rovlariga tegishli hamma narsa regular qulflar orqali o'tadi: ular jadval, indeks, tranzaksiya ID'si va boshqa obyektlarni qulflaydi, deadlock'ni aniqlaydi va tranzaksiya oxirida o'zi bo'shaydi. Jadval darajasida sakkizta rejim bor. Nomlardagi `ROW` so'zi aldamchi: hammasi jadval qulflari, nomlar tarixiy. Rejimlar orasidagi yagona haqiqiy farq: ular qaysi rejimlar bilan to'qnashadi.

| Rejim | Odatda kim oladi |
|---|---|
| `ACCESS SHARE` | oddiy `SELECT`, faqat o'qiydigan har qanday so'rov |
| `ROW SHARE` | `SELECT ... FOR UPDATE/SHARE` (qator qulflari bilan, 66-dars) |
| `ROW EXCLUSIVE` | `INSERT`, `UPDATE`, `DELETE`, `MERGE` |
| `SHARE UPDATE EXCLUSIVE` | `VACUUM` (FULL'siz), `ANALYZE`, `CREATE INDEX CONCURRENTLY`, ba'zi `ALTER TABLE` |
| `SHARE` | `CREATE INDEX` (CONCURRENTLY'siz) |
| `SHARE ROW EXCLUSIVE` | `CREATE TRIGGER`, `ADD FOREIGN KEY` kabi ba'zi `ALTER TABLE` |
| `EXCLUSIVE` | `REFRESH MATERIALIZED VIEW CONCURRENTLY` |
| `ACCESS EXCLUSIVE` | `DROP TABLE`, `TRUNCATE`, `VACUUM FULL`, `CLUSTER`, `REINDEX`, ko'p `ALTER TABLE`; `LOCK TABLE` rejimsiz |

Ro'yxatning tartibi ahamiyatli: yuqoridan pastga qulflar tobora ko'proq boshqa rejim bilan to'qnashadi. Eng pasti `ACCESS EXCLUSIVE` hamma rejim bilan, jumladan oddiy `SELECT` bilan to'qnashadi. Hujjat buni to'g'ridan-to'g'ri aytadi: oddiy `SELECT`'ni faqat `ACCESS EXCLUSIVE` bloklay oladi. Shuning uchun muammodagi migratsiya hammani to'xtatdi: `ALTER TABLE ... ADD COLUMN` aynan shu rejimni so'raydi.

### Konflikt matritsasi

Quyida hujjatdagi konflikt jadvali: `X` belgisi shu ikki rejim bir jadvalda bir vaqtda turli tranzaksiyalarda bo'la olmasligini bildiradi. Qisqartmalar: AS - ACCESS SHARE, RS - ROW SHARE, RE - ROW EXCLUSIVE, SUE - SHARE UPDATE EXCLUSIVE, S - SHARE, SRE - SHARE ROW EXCLUSIVE, E - EXCLUSIVE, AE - ACCESS EXCLUSIVE.

| Mavjud / so'ralgan | AS | RS | RE | SUE | S | SRE | E | AE |
|---|---|---|---|---|---|---|---|---|
| ACCESS SHARE |  |  |  |  |  |  |  | X |
| ROW SHARE |  |  |  |  |  |  | X | X |
| ROW EXCLUSIVE |  |  |  |  | X | X | X | X |
| SHARE UPDATE EXCLUSIVE |  |  |  | X | X | X | X | X |
| SHARE |  |  | X | X |  | X | X | X |
| SHARE ROW EXCLUSIVE |  |  | X | X | X | X | X | X |
| EXCLUSIVE |  | X | X | X | X | X | X | X |
| ACCESS EXCLUSIVE | X | X | X | X | X | X | X | X |

Matritsa simmetrik, uni yodlash shart emas: bir nechta qoida yetadi. `ACCESS SHARE`, `ROW SHARE` va `ROW EXCLUSIVE` "zaif" rejimlar: ular bir-biri bilan hech qachon to'qnashmaydi, shuning uchun oddiy o'qish, `FOR UPDATE` va yozish jadval darajasida parallel ishlaydi. `SHARE UPDATE EXCLUSIVE` yagona zaif-bo'lmagan rejim, u yozuvchilarni to'smaydi, lekin o'zi bilan to'qnashadi: shu sabab ikki `VACUUM` yoki `VACUUM` va `CREATE INDEX CONCURRENTLY` bir jadvalga bir vaqtda kirmaydi (31-dars). `SHARE` hamma yozuvchilarni to'sadi, lekin o'zi bilan to'qnashmaydi. `SHARE ROW EXCLUSIVE` ham yozuvchilarni to'sadi va o'zi bilan to'qnashadi. `ACCESS EXCLUSIVE` hammasini to'sadi.

### Qulf qancha vaqt ushlanadi

Olingan qulf odatda tranzaksiya oxirigacha ushlanadi: `UNLOCK TABLE` degan buyruq yo'q. Ikki istisno: savepoint'dan keyin olingan qulf `ROLLBACK TO` da darhol bo'shaydi va PL/pgSQL exception blokidan xato bilan chiqilganda ichkarida olingan qulflar ham bo'shaydi. Bundan muhim amaliy xulosa: tranzaksiya qancha uzoq ochiq tursa, u olgan qulflar shuncha uzoq turadi. `SELECT` bajarilib bo'lgan, lekin tranzaksiya `COMMIT` qilinmagan ilova `ACCESS SHARE`'ni ushlab turaveradi (`idle in transaction`, 28-dars) va navbatdagi `ALTER TABLE` uni kutadi. Yana bir qoida: tranzaksiya o'z qulflari bilan hech qachon to'qnashmaydi. `ACCESS EXCLUSIVE` ushlab turgan tranzaksiya shu jadvaldan `SELECT` qila oladi.

## Chuqurroq: lock manager ichida

### LOCK, PROCLOCK va LOCALLOCK

Shared memory'da (3-dars) ikkita asosiy tuzilma bor. Har qulflangan obyekt uchun bitta `LOCK` yozuvi mavjud: unda obyekt identifikatori (tag), `grantMask` va `waitMask` bitmask'lari, shu obyektni qulflayotgan jarayonlar ro'yxati va kutayotgan jarayonlar navbati (`waitProcs`). Har jarayon va obyekt juftligi uchun bitta `PROCLOCK` yozuvi bor: u shu jarayon qaysi rejimlarni ushlab turishini saqlaydi. Har backend yana o'zining lokal `LOCALLOCK` jadvalini yuritadi: bitta tranzaksiyada bir qulf ko'p marta so'ralishi mumkin va bu hisob shared tuzilmaga tegmasdan lokal yuritiladi.

Konfliktni aniqlash bitmask orqali, bitta amalda bajariladi. `grantMask` da `i`-bit shu `i` rejim hozir kamida bir marta berilganini bildiradi. Yangi so'rov rejimi uchun konflikt jadvalida bitmask turadi; ikkalasi `AND` qilinadi, natija nol bo'lmasa so'rov to'qnashadi. Hujjatdagi sakkiz qatorli jadval shu bitmask'larning ko'rinishi. `waitMask` esa kutilayotgan rejimlarni belgilaydi.

Butun lock table bitta LWLock bilan himoyalansa, u tiqilinch bo'lardi (PostgreSQL 8.2 gacha shunday edi). Hozir u partition'larga bo'lingan: har qulf o'z tag'ining hash'i bo'yicha bitta partition'ga tushadi va har partition o'zining LWLock'i bilan himoyalanadi. Manba kodida `LOG2_NUM_LOCK_PARTITIONS` = 4, ya'ni 16 ta partition. Oddiy qulf operatsiyasi faqat o'z partition'ini qulflaydi.

### Kutish navbati

Qulf so'rovi darhol beriladi, agar u mavjud qulflar bilan ham, navbatda kutayotgan so'rovlar bilan ham to'qnashmasa. Aks holda jarayon navbat oxiriga qo'shiladi va uxlaydi. Qulf bo'shaganda lock manager navbatni boshidan ko'radi va kutuvchini uyg'otadi, agar uning so'rovi berilgan qulflar bilan ham, oldingi uyg'otib bo'lmaydigan kutuvchilar bilan ham to'qnashmasa. Ikkinchi shart to'qnashadigan so'rovlar kelish tartibida berilishini kafolatlaydi. Aynan shu sabab kutayotgan `ALTER TABLE` o'z orqasiga tushgan `SELECT`'larni to'xtatadi: ular `ACCESS SHARE` va ushlab turilgan `ACCESS SHARE` bilan to'qnashmaydi, lekin kutayotgan `ACCESS EXCLUSIVE` bilan to'qnashadi. Bu holat 70-darsda batafsil. Bitta istisno: jarayon shu obyektda allaqachon kutuvchi so'rovi bilan to'qnashadigan qulf ushlab tursa, u navbatda o'sha kutuvchi oldiga qo'yiladi (aks holda deadlock detector baribir navbatni qayta tartiblardi).

### Fast path

Hamma `SELECT` va `UPDATE` jadvalga va uning indekslariga zaif qulf oladi. Bu qulflar juda tez-tez olinadi va deyarli hech qachon to'qnashmaydi, lekin ko'p qisqa so'rov bitta jadvalga kelsa, shu jadvalning partition LWLock'i tiqilinchga aylanadi. Yechim PostgreSQL 9.2 dan beri mavjud fast path: backend zaif qulfni (ACCESS SHARE, ROW SHARE yoki ROW EXCLUSIVE) umumiy lock table'ga yozmasdan, o'z PGPROC strukturasidagi slotga yozadi.

Bunday fast-path lock'ni berish uchun hech qanday to'qnashuvchi qulf yo'qligiga ishonch hosil qilish kerak, buni umumiy LWLock'siz tekshirish kerak. Buning uchun 1024 ta butun hisoblagich massivi bor: u relation'lar fazosini 1024 ga bo'ladi va har hisoblagich shu bo'lakdagi "kuchli" qulflarni (SHARE, SHARE ROW EXCLUSIVE, EXCLUSIVE, ACCESS EXCLUSIVE) sanaydi. Hisoblagich nol bo'lsa, zaif qulf fast path orqali beriladi. Kuchli qulf so'ragan jarayon avval hisoblagichni oshiradi, so'ng hamma backend'larning fast-path slotlarini ko'rib chiqadi va mos zaif qulflarni asosiy lock table'ga ko'chiradi, shundan keyingina o'z so'rovini beradi. Shu sabab deadlock aniqlash faqat asosiy lock table'ni ko'rsa yetadi.

Slotlar soni cheklangan: har backend uchun 16 tadan guruhlar, guruhlar soni `max_locks_per_transaction` (default 128) dan hisoblanadi (ikkining darajasi, 16 ga bo'linadi, kamida 1, ko'pi bilan 1024). Default'da 8 guruh, ya'ni 128 slot. Relation OID'si hash orqali bitta guruhga tushadi; guruh to'lgan bo'lsa qulf boshqa guruhlarda bo'sh joy bo'lsa ham asosiy lock table'ga o'tadi. PostgreSQL 19 da bunday holatlar `pg_stat_lock.fastpath_exceeded` da sanaladi, `waits` va `wait_time` ustunlari esa `deadlock_timeout` dan uzoq kutilgan qulflarni qayd etadi.

### Lock table hajmi

Asosiy lock table'ning hajmi `max_locks_per_transaction` * (ulanishlar + tayyorlangan tranzaksiyalar) obyektga yetadi: parametr o'rtacha chegarani beradi, alohida tranzaksiya undan ko'p qulflay oladi, agar umumiy jadval sig'sa. Jadval to'lsa, server `out of shared memory` xatosini beradi va `max_locks_per_transaction` ni oshirishni tavsiya qiladi. Qator qulflari bu jadvalga umuman kirmaydi (66-dars). Ko'p bo'limli (partitioned) jadvaldagi so'rov har bo'lim va har indeks uchun alohida qulf oladi, shuning uchun yuzlab partition bor tizimlarda bu parametr muhim.

## Misol: pg_locks bilan jadval qulflarini ko'rish

Laboratoriyada bitta sessiya bor, shuning uchun qulflar to'qnashishini ko'rib bo'lmaydi, lekin sessiyaning o'zi ushlagan qulflarni `pg_locks` ko'rsatadi (`pid = pg_backend_pid()`). Birinchi tajriba: har buyruq jadvalga qaysi rejimni oladi. Har buyruqni ichki blokda bajaramiz, `pg_locks` ni o'qiymiz va blokni xato bilan bekor qilamiz: ichki blokdagi qulflar bo'shaydi, keyingi buyruq toza holatdan boshlanadi. Natijani PL/pgSQL massivida yig'amiz (massiv o'zgaruvchisi rollback'dan zarar ko'rmaydi).

```pg run
create table customers (id int primary key, name text);
create table payments (id int primary key, customer_id int, amount numeric);
insert into customers select g, 'c' || g from generate_series(1, 3) g;
insert into payments select g, 1 + g % 3, g * 5 from generate_series(1, 10) g;

create table probe (n int, cmd text, modes text);

do $$
declare
  cmds text[] := array[
    'select * from payments',
    'select * from payments for update',
    'insert into payments values (100, 1, 5)',
    'analyze payments',
    'create index on payments (customer_id)',
    'create trigger t before insert on payments for each row execute function suppress_redundant_updates_trigger()',
    'alter table payments add constraint fk foreign key (customer_id) references customers (id)',
    'alter table payments add column note text'
  ];
  res text[] := '{}';
  c text;
  m text;
begin
  foreach c in array cmds loop
    begin
      execute c;
      select string_agg(mode, ', ' order by mode) into m
      from pg_locks
      where pid = pg_backend_pid() and relation = 'payments'::regclass;
      res := res || (c || '|' || m);
      raise exception 'undo';
    exception when raise_exception then
      null;
    end;
  end loop;
  for i in 1 .. array_length(res, 1) loop
    insert into probe values (i, split_part(res[i], '|', 1), split_part(res[i], '|', 2));
  end loop;
end $$;

select n, cmd, modes from probe order by n;
```

```text
 n | cmd                                                                                                           | modes
---+---------------------------------------------------------------------------------------------------------------+----------------------------------------
 1 | select * from payments                                                                                        | AccessShareLock
 2 | select * from payments for update                                                                             | RowShareLock
 3 | insert into payments values (100, 1, 5)                                                                       | RowExclusiveLock
 4 | analyze payments                                                                                              | ShareUpdateExclusiveLock
 5 | create index on payments (customer_id)                                                                        | ShareLock
 6 | create trigger t before insert on payments for each row execute function suppress_redundant_updates_trigger() | ShareRowExclusiveLock
 7 | alter table payments add constraint fk foreign key (customer_id) references customers (id)                    | AccessShareLock, ShareRowExclusiveLock
 8 | alter table payments add column note text                                                                     | AccessExclusiveLock
(8 rows)
```

Natija jadvaldagi mos kelishini tasdiqlaydi: oddiy `SELECT` - `AccessShareLock`, `FOR UPDATE` - `RowShareLock`, `INSERT` - `RowExclusiveLock`, `ANALYZE` - `ShareUpdateExclusiveLock`, `CREATE INDEX` - `ShareLock`, `CREATE TRIGGER` - `ShareRowExclusiveLock`, `ADD COLUMN` - `AccessExclusiveLock`. Tashqi kalit qo'shish `ShareRowExclusiveLock` oladi (hujjat: boshqa ko'p `ADD CONSTRAINT` shakllaridan farqli, `ACCESS EXCLUSIVE` emas), `AccessShareLock` esa mavjud qatorlarni tekshiradigan so'rovdan keladi. Jadvallarning ichki qulflari (indekslar, katalog jadvallari) bu ro'yxatga kirmagan, chunki biz faqat `payments` ni filtrladik.

Ikkinchi tajriba: fast path va kuchli qulf. Avval yozuvchi sifatida `UPDATE` bajaramiz, keyin xuddi shu tranzaksiyada `LOCK TABLE ... IN SHARE ROW EXCLUSIVE MODE`. `my_locks` view faqat `orders` va uning indeksini ko'rsatadi.

```pg run
create table orders (id int primary key, status text, total numeric);
insert into orders select g, 'new', g * 10 from generate_series(1, 5) g;

create view my_locks as
select c.relname, l.mode, l.granted, l.fastpath
from pg_locks l join pg_class c on c.oid = l.relation
where l.pid = pg_backend_pid() and l.locktype = 'relation' and c.relname like 'orders%';

begin;
update orders set status = 'paid' where id = 1;
select * from my_locks order by relname, mode;
lock table orders in share row exclusive mode;
select * from my_locks order by relname, mode;
commit;
```

```text
 relname     | mode             | granted | fastpath
-------------+------------------+---------+----------
 orders      | RowExclusiveLock | t       | t
 orders_pkey | RowExclusiveLock | t       | t
(2 rows)

 relname     | mode                  | granted | fastpath
-------------+-----------------------+---------+----------
 orders      | RowExclusiveLock      | t       | f
 orders      | ShareRowExclusiveLock | t       | f
 orders_pkey | RowExclusiveLock      | t       | t
(3 rows)
```

`UPDATE` dan keyin `orders` da `RowExclusiveLock`, uning `orders_pkey` indeksida ham `RowExclusiveLock`, ikkalasi `fastpath = t`: ularning hech biri umumiy lock table'ga yozilmagan. `LOCK TABLE ... SHARE ROW EXCLUSIVE` kuchli qulf. U avval jadvaldagi zaif qulfni asosiy lock table'ga ko'chirdi va o'zini ham o'sha yerga yozdi: ikkala qator `orders` uchun `fastpath = f`. Indeksdagi qulf esa fast path'da qoldi, chunki kuchli qulf indeksga emas, jadvalga olingan. Bu README'dagi tavsifning aynan o'zi.

Uchinchi tajriba: savepoint rollback'da qulf bo'shashi.

```pg run
create table orders (id int primary key, status text, total numeric);
insert into orders select g, 'new', g * 10 from generate_series(1, 5) g;

create view my_locks as
select c.relname, l.mode, l.granted
from pg_locks l join pg_class c on c.oid = l.relation
where l.pid = pg_backend_pid() and l.locktype = 'relation' and c.relname = 'orders';

begin;
select count(*) from orders;
savepoint s;
lock table orders in access exclusive mode;
select * from my_locks order by mode;
rollback to s;
select * from my_locks order by mode;
commit;
select count(*) as after_commit from my_locks;
```

```text
 count
-------
 5
(1 row)

 relname | mode                | granted
---------+---------------------+---------
 orders  | AccessExclusiveLock | t
 orders  | AccessShareLock     | t
(2 rows)

 relname | mode            | granted
---------+-----------------+---------
 orders  | AccessShareLock | t
(1 row)

 after_commit
--------------
 0
(1 row)
```

`ROLLBACK TO` dan keyin `AccessExclusiveLock` yo'q bo'ldi, `AccessShareLock` (savepoint'dan oldin olingan) qoldi. `COMMIT` dan keyin qulflar umuman yo'q: qulf tranzaksiya oxirigacha ushlanadi. Yana bir narsa: sessiya `AccessShareLock` ni ushlab turgan holda `AccessExclusiveLock` ni kutmasdan oldi. Tranzaksiya o'z qulflari bilan to'qnashmaydi.

To'rtinchi tajriba: fast-path slotlari. Avval formulani sozlamaga qo'llaymiz, keyin 120 ta jadvalni (har birida pkey indeksi) bitta tranzaksiyada o'qib, qulflar qanchasi fast path'ga sig'ganini sanaymiz. Natija relation OID'larining guruhlarga qanday tushishiga bog'liq, shuning uchun u sinov bazasining aniq qiymati, universal raqam emas.

```pg run
select current_setting('max_locks_per_transaction')::int as max_locks,
       least(1024, greatest(1, (2 ^ ceil(log(2, current_setting('max_locks_per_transaction')::int)))::int / 16)) as groups_per_backend,
       16 * least(1024, greatest(1, (2 ^ ceil(log(2, current_setting('max_locks_per_transaction')::int)))::int / 16)) as fastpath_slots;

do $$
begin
  for i in 1 .. 120 loop
    execute format('create table part_%s (id int primary key)', i);
  end loop;
end $$;

begin;
do $$
begin
  for i in 1 .. 120 loop
    execute format('select count(*) from part_%s', i);
  end loop;
end $$;
select count(*) filter (where fastpath) as fast, count(*) filter (where not fastpath) as slow
from pg_locks where pid = pg_backend_pid() and locktype = 'relation';
commit;
```

```text
 max_locks | groups_per_backend | fastpath_slots
-----------+--------------------+----------------
 128       | 8                  | 128
(1 row)

 fast | slow
------+------
 64   | 177
(1 row)
```

Birinchi so'rov formulani qo'llaydi: `max_locks_per_transaction` = 128 dan 8 guruh va 128 slot chiqadi. Lekin tranzaksiya 120 jadval va 120 indeksga, jami 240 ta relation qulfi oldi (so'rovning o'zi `pg_locks` ga olgan qulfi bilan 241 ta): faqat 64 tasi `fast` bo'ldi, qolganlari asosiy lock table'da (`slow`). Slotlar 128 ta bo'lsa ham, guruhlar notekis to'ldi: bir guruh 16 slotdan oshgach, qulf boshqa guruhda bo'sh joy bo'lsa ham asosiy jadvalga o'tadi. Real serverda bunday tranzaksiya ko'p partition'li jadvalga murojaat qilganda bo'ladi; oqibati `LWLock: LockManager` kutishlari (69-dars).

### Mashq: hisobot uchun eng yengil to'sish

Starter `orders` jadvalini yaratadi va `LOCK TABLE orders` ni rejimsiz bajaradi, ya'ni `ACCESS EXCLUSIVE`. Vazifa: yozuvchilarni to'sadigan, lekin o'quvchilarni to'smaydigan eng yengil rejimni tanlang. `answer` jadvali o'sha tranzaksiya ichida `pg_locks` dan olinadi.

```pg run
create table orders (id int primary key, status text not null, total numeric not null);
insert into orders select g, 'new', g * 10 from generate_series(1, 20) g;

begin;
lock table orders;
create table answer as
select l.mode
from pg_locks l
where l.pid = pg_backend_pid()
  and l.locktype = 'relation'
  and l.relation = 'orders'::regclass;
commit;

select * from answer;
```

```pg test
select 'answer jadvalida bitta qator' as test,
       (select count(*) from answer) = 1 as ok;
select 'rejim ShareLock' as test,
       (select count(*) from answer where mode = 'ShareLock') = 1 as ok;
select 'ACCESS EXCLUSIVE olinmagan' as test,
       (select count(*) from answer where mode = 'AccessExclusiveLock') = 0 as ok;
select 'orders ma''lumoti o''zgarmagan' as test,
       (select count(*) from orders) = 20 as ok;
select 'tranzaksiya tugagan: qulf qolmagan' as test,
       (select count(*) from pg_locks where pid = pg_backend_pid() and relation = 'orders'::regclass and mode = 'ShareLock') = 0 as ok;
```

## Qachon qo'llamaslik kerak

- `LOCK TABLE` ni kamdan-kam ishlating. PostgreSQL buyruqlar uchun avtomatik eng yengil rejimni tanlaydi; qo'lda qulf qo'yish odatda MVCC allaqachon beradigan narsani qimmatroq usulda takrorlaydi. Rejim ko'rsatmasdan yozilgan `LOCK TABLE t` `ACCESS EXCLUSIVE` oladi va hamma o'quvchini to'xtatadi.
- "Yozuvchilarni to'xtatib turaman" uchun jadval qulfi kamdan-kam to'g'ri tanlov. Odatda yaxshiroq yo'l qator qulflari (66-dars), advisory lock (68-dars) yoki tranzaksiya izolyatsiyasi (21-24 darslar). Jadval qulfi hamma yozuvchini ushlaydi, hatto o'sha qatorlarga tegmaydiganlarni ham.
- `max_locks_per_transaction` ni "ehtiyot uchun" oshirmang. U shared memory hajmini ko'paytiradi va ko'p slotli fast-path massivi har backend'da joy oladi. Oshirish kerak bo'lsa, sabab odatda ko'p partition yoki ko'p jadvalli tranzaksiya, shuni o'lchab ko'ring.
- `pg_locks` konfliktlarni topish uchun yaroqsiz: uni o'z-o'ziga `JOIN` qilib kim kimni bloklayotganini aniqlash qiyin, chunki bu so'rov konflikt jadvalini va navbat tartibini bilishi kerak. Buning uchun `pg_blocking_pids()` bor (70-dars).
- Laboratoriyada bitta sessiya bor: yuqoridagi tajribalar qulf rejimlarini ko'rsatadi, to'qnashuvlarni emas. Konfliktni isbotlash uchun ikki sessiya kerak; real serverda sinab ko'ring.

## Production'da

- Uzoq kutayotgan qulflarni `pg_locks` da `granted = false` va `waitstart` (qachondan beri kutyapti) bo'yicha toping. Kim bloklayotganini `pg_blocking_pids(pid)` aytadi.
- `log_lock_waits` PostgreSQL 19 da default `on`: sessiya `deadlock_timeout` (default 1 soniya) dan uzoq kutsa, log'ga xabar yoziladi. Bu xabarlar migratsiya va uzoq tranzaksiyalarni topishning eng arzon usuli.
- `pg_stat_lock` (19 da yangi) har qulf turi bo'yicha `waits`, `wait_time` va `fastpath_exceeded` ni ko'rsatadi. `fastpath_exceeded` o'sib borsa, tranzaksiyalar ko'p relation qulflaydi: `max_locks_per_transaction` va so'rovlar tuzilishini ko'rib chiqing.
- `out of shared memory` xatosi va `You might need to increase "max_locks_per_transaction"` maslahati lock table to'lganini bildiradi. Uni faqat restart bilan o'zgartirish mumkin.
- Migratsiyadan oldin buyruq qaysi rejimni olishini hujjatdan tekshiring: har `ALTER TABLE` shaklining rejimi `ALTER TABLE` sahifasida yozilgan. Aksariyati `ACCESS EXCLUSIVE`.

## Xulosa

- Jadval darajasida sakkizta qulf rejimi bor; ular faqat qaysi rejimlar bilan to'qnashishi bilan farqlanadi. `ROW` so'zi nomda bo'lsa ham hammasi jadval qulfi.
- Oddiy `SELECT` faqat `ACCESS EXCLUSIVE` bilan to'qnashadi. `INSERT`, `UPDATE`, `DELETE` olgan `ROW EXCLUSIVE` o'zi bilan to'qnashmaydi, shuning uchun yozuvchilar jadval darajasida parallel ishlaydi.
- Qulf tranzaksiya oxirigacha ushlanadi, faqat savepoint rollback'da va PL/pgSQL exception blokidan chiqishda erta bo'shaydi. Tranzaksiya o'z qulflari bilan to'qnashmaydi.
- Qulf so'rovi mavjud qulflar bilan ham, navbatdagi kutuvchilar bilan ham solishtiriladi, shuning uchun kutayotgan kuchli qulf orqasida yangi o'quvchilar ham to'planadi.
- Zaif qulflar fast path orqali (backend ichida, slotda) beriladi; kuchli qulf kelganda ular asosiy lock table'ga ko'chiriladi. Lock table partition'lari (16 ta) va `max_locks_per_transaction` ichki tiqilinchni cheklaydi.
- `pg_locks` (`pid`, `mode`, `granted`, `fastpath`) o'z qulflaringizni, `pg_stat_lock` esa klaster bo'yicha kutishlarni ko'rsatadi.
