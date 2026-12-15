---
n: 68
slug: advisory-lock
title: "Advisory lock"
summary: "Advisory lock: ilova o'zi belgilagan ma'noli qulflar, PostgreSQL ularni faqat saqlaydi va kutishni boshqaradi, ma'noni tushunmaydi. Session-level va transaction-level farqi (session-level lock rollback'dan keyin ham qoladi va stack bo'ladi), bigint va ikkita int kalit fazolari, pg_locks'da classid, objid, objsubid ko'rinishi, try variantlari, lock table hajmi cheklovi, LIMIT tuzog'i va connection pooler bilan muammo. Qaysi vaziyatlarda mos va qachon oddiy qator qulfi yaxshiroq."
duration: 50
sources:
  - id: pg-advisory
    note: "Advisory Locks funksiyalari: session-level va transaction-level, shared va exclusive, try variantlari, bigint yoki ikkita integer kalit (kalit fazolari kesishmaydi), session-level qulflar stack bo'lishi va unlock sonining mos kelishi"
  - id: pg-locks
    note: "Explicit Locking, 'Advisory Locks': advisory lock'ning ma'nosi ilovaga bog'liq, MVCC'ga mos kelmaydigan strategiyalar uchun, jadvaldagi flagdan tezroq va bloat qilmaydi, session-level tranzaksiya semantikasiga bo'ysunmaydi, umumiy lock pool va max_locks_per_transaction, LIMIT bilan tuzoq. system-views.sgml: pg_locks'da bigint kalit classid/objid/objsubid ko'rinishida"
  - id: rogov
    note: "Kitobning qulflar haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; bu darsdagi har bir fakt PostgreSQL 19 hujjati, manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Tranzaksiyada `SELECT pg_advisory_lock(10)` bajarildi, keyin tranzaksiya `ROLLBACK` qilindi. Sessiya yopilmagan. Kalit 10 bo'yicha qulf haqida nima to'g'ri?"
    options:
      - "U rollback bilan bo'shaydi, chunki hamma qulflar tranzaksiya bilan bog'liq"
      - "U sessiya tugaguncha yoki `pg_advisory_unlock(10)` gacha ushlanadi: session-level lock tranzaksiya semantikasiga bo'ysunmaydi"
      - "U savepoint'siz bo'lgani uchun avtomatik transaction-level'ga aylanadi va commit'da bo'shaydi"
      - "Server uni dangling deb belgilab, keyingi checkpoint'da o'chiradi"
    answer: 1
    explain: "Hujjat: session-level so'rovlar tranzaksiya semantikasini hurmat qilmaydi, rollback bo'lgan tranzaksiyada olingan qulf ham qoladi, unlock ham tranzaksiya keyin xato bersa ham kuchda. Tranzaksiya darajasidagi variant (`pg_advisory_xact_lock`) esa tranzaksiya oxirida o'zi bo'shaydi. Laboratoriyada shuni ko'rasiz."
  - q: "Sessiya bir xil kalit uchun `pg_advisory_lock(5)` ni ikki marta chaqirdi va bitta `pg_advisory_unlock(5)` chaqirdi. Qulf haqida nima to'g'ri?"
    options:
      - "Qulf bo'shaydi: unlock barcha so'rovlarni bekor qiladi"
      - "Ikkinchi `pg_advisory_lock` kutadi, chunki birinchisi ushlab turibdi (o'zi bilan ham to'qnashadi)"
      - "Ikkinchi `pg_advisory_lock` xato qaytaradi"
      - "Qulf hali ushlanyapti: bir sessiya bir kalitni bir necha marta olsa, so'rovlar stack bo'ladi va har biriga alohida unlock kerak"
    answer: 3
    explain: "Sessiya o'z qulfi bilan to'qnashmaydi, shuning uchun ikkinchi so'rov darhol beriladi (jarayon o'z LOCALLOCK'ida hisob yuritadi). Shu sababli unlock soni lock soniga teng bo'lishi kerak, aks holda qulf sessiya oxirigacha qoladi. Hujjat shuni aniq aytadi."
  - q: "Ilova PgBouncer'ning transaction pooling rejimi orqali ishlaydi. Singleton job uchun qaysi variant xavfsiz?"
    options:
      - "Tranzaksiya ichida `pg_advisory_xact_lock(k)`: u tranzaksiya oxirida o'zi bo'shaydi, shuning uchun server ulanishi boshqa mijozga o'tganda ham qulf qolmaydi"
      - "`pg_advisory_lock(k)` va ish oxirida `pg_advisory_unlock(k)`: session-level qulf hamma rejimda ishlaydi"
      - "`pg_try_advisory_lock(k)` va tekshirmasdan qoldirish: try variant avtomatik bo'shaydi"
      - "Hech qaysi variant: advisory lock pooler bilan ishlamaydi"
    answer: 0
    explain: "Transaction pooling'da bitta mijozning ketma-ket tranzaksiyalari turli server ulanishiga tushishi mumkin. Session-level qulf ulanishga bog'langan: u noto'g'ri ulanishda qolib ketadi yoki unlock boshqa ulanishdan chaqiriladi. Tranzaksiya darajasidagi qulf tranzaksiya doirasida olinadi va tugaydi, shuning uchun xavfsiz. Try variant faqat kutmaslikni o'zgartiradi, bo'shatishni emas (6- va 93-darslarda pooling)."
  - q: "`SELECT pg_advisory_lock(id) FROM jobs WHERE id > 100 ORDER BY id LIMIT 5` yozildi. Nega bu xavfli?"
    options:
      - "ORDER BY advisory lock bilan ishlamaydi va xato beradi"
      - "pg_advisory_lock faqat konstanta argument qabul qiladi"
      - "Funksiya LIMIT qo'llanishidan oldin ham chaqirilishi mumkin: kutilganidan ko'p qulf olinadi va ular sessiya tugaguncha qolib ketadi"
      - "LIMIT har doim saralanmagan natija beradi, shuning uchun id'lar tasodifiy bo'ladi"
    answer: 2
    explain: "Hujjat aynan shu tuzoqni keltiradi: LIMIT qo'llanishidan oldin funksiya bajarilishi mumkin, natijada ilova kutmagan qulflar olinadi va ularni bo'shatolmaydi (pg_locks'da ko'rinadi). Xavfsiz shakl: LIMIT'li so'rovni pastki so'rovga olib, qulfni tashqarida chaqirish."
  - q: "`pg_locks` da advisory qator: `classid = 1`, `objid = 705032704`, `objsubid = 1`. Qaysi kalit olingan?"
    options:
      - "Ikki integer kalit: (1, 705032704)"
      - "bigint 705032704, classid esa ma'lumotlar bazasi raqami"
      - "bigint 5000000000: `(classid::bigint << 32) | objid::bigint`"
      - "Kalit aniqlanmaydi, chunki advisory lock'lar hash qilingan"
    answer: 2
    explain: "bigint kalit yuqori yarmi classid, quyi yarmi objid ustunlarida ko'rinadi va objsubid 1. Ikkita integer kalitda esa objsubid 2. (1 << 32) + 705032704 = 5000000000. Birinchi variant objsubid = 2 bo'lardi."
  - q: "`pg_advisory_lock(1, 2)` va `pg_advisory_lock(8589934594)` (bu bigint 2^33 + 2). Ikki sessiya shularni chaqirsa nima bo'ladi? Va umuman advisory lock ma'lumotni himoya qiladimi?"
    options:
      - "Ikkalasi to'qnashadi, chunki bitta bigint ikki integerga bo'linadi va teng bo'lib chiqadi; ma'lumot esa avtomatik himoyalanadi"
      - "Ikkalasi to'qnashmaydi: ikki kalit fazosi kesishmaydi; advisory lock esa ma'lumotni himoyalamaydi, faqat ilovalar kelishib foydalansa ishlaydi"
      - "Ikkala so'rov ham xato beradi: bitta sessiyada ikki xil format aralashtirib bo'lmaydi"
      - "Ular to'qnashadi va ikkinchisi deadlock xatosi oladi"
    answer: 1
    explain: "Hujjat: ikki 32-bitli kalit va bitta 64-bitli kalit fazolari kesishmaydi (objsubid 2 va 1 bilan farqlanadi). Bundan tashqari qulf 'advisory': tizim uni qo'llashni majburlamaydi, o'sha kalitni so'ramagan kod jadvalga erkin yozadi. Shu sababli hamma kod yo'li bir xil kalit konvensiyasiga amal qilishi kerak."
task:
  title: "Singleton job uchun tranzaksiya darajasidagi qulf"
  prompt: |
    Kechasi ishlaydigan hisobot job'i bir vaqtda faqat bitta nusxada ishlashi kerak. Kalit 7001. Starter session-level `pg_advisory_lock(7001)` oladi: tranzaksiya tugagach ham qulf sessiyada qoladi va job qayta ishga tushganda yo'qolmaydi.

    Starter'ni shunday o'zgartiring: qulf tranzaksiya darajasida, kutmasdan (try varianti) olinsin va `COMMIT` bilan o'zi bo'shasin. `answer` jadvali tranzaksiya ichida `pg_locks` dan joriy sessiyaning advisory qulflarini saqlaydi: `key` (bigint kalit, `classid` va `objid` dan yig'ilgan), `mode` va `objsubid`.

    Tekshiruv: `answer` da aynan bitta qator, `key = 7001`, rejim eksklyuziv, kalit bigint (`objsubid = 1`) va `COMMIT` dan keyin sessiyada advisory qulf qolmagan.
  lang: sql
  starter: |
    begin;
    select pg_advisory_lock(7001);
    create table answer as
    select (classid::bigint << 32) | objid::bigint as key, mode, objsubid
    from pg_locks
    where pid = pg_backend_pid() and locktype = 'advisory';
    commit;

    select * from answer;
  solution: |
    begin;
    select pg_try_advisory_xact_lock(7001);
    create table answer as
    select (classid::bigint << 32) | objid::bigint as key, mode, objsubid
    from pg_locks
    where pid = pg_backend_pid() and locktype = 'advisory';
    commit;

    select * from answer;
  solutionNotes: |
    - `pg_try_advisory_xact_lock` ikki narsani bir vaqtda hal qiladi: `try` kutmaydi (qulf band bo'lsa `false` qaytaradi, job o'zini o'tkazib yuboradi) va `xact` qulfni tranzaksiya oxirida o'zi bo'shatadi, unlock chaqirish kerak emas.
    - Session-level qulf `commit` dan keyin ham qoladi (starter shu sababli yiqiladi): tranzaksiya xato bilan tugasa ham u bo'shamaydi. Faqat `pg_advisory_unlock` yoki sessiya oxiri uni bo'shatadi.
    - `pg_locks` da bigint kalit `classid` (yuqori 32 bit) va `objid` (quyi 32 bit) sifatida ko'rinadi, `objsubid = 1`. 7001 kichik, shuning uchun `classid = 0`.
    - Haqiqiy job'da `pg_try_advisory_xact_lock` natijasini tekshiring: `false` bo'lsa boshqa nusxa ishlayapti va hech narsa qilmasdan chiqing.
  checklist:
    - "answer da aynan bitta qator, key = 7001"
    - "Rejim ExclusiveLock, objsubid = 1 (bigint kalit)"
    - "Qulf transaction-level: COMMIT dan keyin pg_locks da advisory qulf qolmagan"
    - "try varianti ishlatilgan: qulf band bo'lsa kutmaydi"
---

## Muammo

Servisning uchta nusxasi bor va ularning har biri soat 02:00 da "kunlik hisobot" job'ini ishga tushiradi. Hisobot bir marta tuzilishi kerak, aks holda mijozlarga ikki xat ketadi. Birinchi fikr: `jobs` jadvaliga `running` flag qo'yish. Uning muammolari tez ko'rinadi: flag o'qish va yozish orasida poyga bor, nusxa halok bo'lsa flag qolib ketadi (qo'lda tozalash kerak), jadval har ishga tushishda yangilanib, bloat hosil qiladi (29-dars).

Boshqa vaziyat: bir mijozning to'lovlari ketma-ket qayta ishlanishi kerak, lekin turli mijozlar parallel. `SELECT ... FOR UPDATE` uchun mijozning jadvalda qatori bo'lishi shart, tashqi tizimdagi resurs (fayl, API kvotasi) uchun esa qator yo'q. Ikkala holat uchun PostgreSQL advisory lock beradi: ilova o'zi belgilagan kalit bo'yicha qulf. Bu darsda uning ikki darajasi, `pg_locks` da ko'rinishi, xavfli joylari va qachon oddiy qator qulfi (66-dars) yaxshiroq ekani.

## Asosiy g'oya

### Advisory: tizim ma'noni bilmaydi

Advisory lock regular lock manager'ning oddiy qulfi (65-dars), lekin uning obyekti jadval emas, ilova beradigan son. Tizim bu sonning nimani anglatishini bilmaydi va uni majburlamaydi: hamma kod yo'li o'sha kalitni so'rashga kelishishi kerak. Shuning uchun "advisory" (maslahat beruvchi) deyiladi. Hujjat qachon foydali ekanini aytadi: MVCC modeliga noqulay strategiyalar uchun, masalan eski fayl-asosli tizimlardagi pessimistik qulflashni taqlid qilish. Jadvaldagi flagga qaraganda u tezroq, bloat hosil qilmaydi va server tomonidan avtomatik tozalanadi.

Qulf rejimi ikkita: `ExclusiveLock` va `ShareLock`. Ikkita shared qulf to'qnashmaydi, eksklyuziv hammasi bilan to'qnashadi. Advisory lock'lar deadlock aniqlashda ishtirok etadi (67-dars): ikki sessiya kalitlarni teskari tartibda olsa, deadlock bo'ladi.

### Kalit: bitta bigint yoki ikkita int

Kalit yo bitta `bigint`, yo ikkita `integer`. Ikki kalit fazosi kesishmaydi: `pg_advisory_lock(1, 2)` va `pg_advisory_lock(8589934594)` o'zaro to'qnashmaydi. Ikki integerli shakl odatda "tur, id" juftligi uchun qulay: masalan, birinchisi resurs turi, ikkinchisi uning raqami. Matn kalitni (`'daily-report'`) songa aylantirish kerak bo'lsa, ilovada yoki `hashtext('...')` bilan hash qilish mumkin. `hashtext` hujjatda tasvirlanmagan, shuning uchun unga tayanishdan oldin o'ylab ko'ring: kalitlarni ilovada o'zingiz hisoblash yoki jadvaldagi raqamli ID'ni ishlatish barqarorroq. Qulflar bazaga xos: advisory lock'lar har bazada alohida.

### Ikki daraja: session va transaction

| | session-level | transaction-level |
|---|---|---|
| Olish | `pg_advisory_lock`, `pg_try_advisory_lock` | `pg_advisory_xact_lock`, `pg_try_advisory_xact_lock` |
| Bo'shatish | `pg_advisory_unlock`, `pg_advisory_unlock_all` yoki sessiya oxiri | tranzaksiya oxirida avtomatik; qo'lda bo'shatish yo'q |
| Rollback'ga munosabat | rollback'dan keyin ham qoladi | rollback bilan bo'shaydi |
| Takror so'rov | stack: har so'rovga bitta unlock | qo'lda unlock yo'q, tranzaksiya oxirida bo'shaydi |

Shared varianti `_shared` qo'shimchasi bilan: `pg_advisory_lock_shared` va hokazo. `try` variantlari kutmaydi: qulf olinsa `true`, band bo'lsa darhol `false` qaytaradi. Qolgan (`try`siz) variantlar qulf bo'shaguncha kutadi. Sessiya o'z qulfi bilan to'qnashmaydi: bir sessiya qulfni ushlab tursa, undan keyingi so'rovlari har doim muvaffaqiyatli (boshqa sessiyalar kutayotgan bo'lsa ham).

## Chuqurroq: pg_locks, resurs cheklovi va tuzoqlar

### pg_locks da ko'rinishi

`locktype = 'advisory'` qatorida kalit uch ustunga yoyiladi. bigint kalitning yuqori 32 biti `classid`, quyi 32 biti `objid` da va `objsubid = 1`; asl kalit `(classid::bigint << 32) | objid::bigint` bilan tiklanadi. Ikki integer kalit uchun birinchisi `classid`, ikkinchisi `objid`, `objsubid = 2`. Qulf bazaga xos, shuning uchun `database` ustuni ma'noli. Kutayotgan sessiya `granted = false` bilan ko'rinadi va `pg_stat_activity` da `wait_event_type = Lock`, `wait_event = advisory`. Bu wait event'lar ro'yxatida alohida nomga ega (69-dars).

### Umumiy lock pool

Advisory lock'lar va oddiy qulflar shu bir shared memory pool'da yashaydi, uning hajmi `max_locks_per_transaction` va `max_connections` bilan belgilanadi (65-dars). Pool to'lsa, server hech qanday qulf bera olmaydi. Hujjatga ko'ra advisory lock soni odatda o'n minglardan yuz minglargacha bilan cheklangan. Ya'ni "har qator uchun advisory lock" strategiyasi million qatorda ishlamaydi, qator qulflari esa (66-dars) shu pool'ga kirmaydi.

### LIMIT tuzog'i

Funksiya so'rov rejasi bo'yicha qatorlar ustida chaqiriladi. `SELECT pg_advisory_lock(id) FROM jobs WHERE id > 100 LIMIT 5` da qaysi tartibda qatorlar o'tib, qaysi paytda funksiya baholanishi kafolatlanmagan: ba'zan beshtadan ko'p qulf olinadi. Ortiqcha qulflar ilova bilmagan holda ushlab turiladi (pg_locks'da ko'rinadi) va sessiya tugaguncha bo'shamaydi, ya'ni dangling lock. To'g'ri shakl:

```sql
SELECT pg_advisory_lock(q.id) FROM (
  SELECT id FROM jobs WHERE id > 100 ORDER BY id LIMIT 5
) q;
```

### Connection pooler

Session-level qulf server ulanishiga bog'langan. Transaction pooling'da mijozning keyingi tranzaksiyasi boshqa server ulanishida bajarilishi mumkin: qulf bir ulanishda qoladi, unlock esa boshqasidan chaqiriladi va `you don't own a lock` ogohlantirishi bilan `false` qaytaradi (6- va 93-darslarda pooling). Bunday muhitda faqat transaction-level qulflar xavfsiz. Yana bir xavf: ilova halok bo'lsa, ulanish pooler'da ochiq qolishi va session-level qulfni ushlab turishi mumkin.

### Tipik naqshlar

Birinchi naqsh: singleton job. Job tranzaksiya ochadi, `pg_try_advisory_xact_lock(kalit)` ni chaqiradi va `false` kelsa hech narsa qilmasdan chiqadi: boshqa nusxa ishlayapti. Qulf commit yoki rollback bilan o'zi bo'shaydi, shuning uchun halok bo'lgan nusxa qulfni osilib qoldirmaydi. Ikkinchi naqsh: bir obyekt bo'yicha ketma-ketlik. Jadvalda qatori yo'q resurs (masalan, tashqi API'dagi mijoz hisobi) uchun kalit sifatida `(resurs turi, resurs raqami)` juftligi olinadi va o'sha resurs bilan ishlaydigan hamma kod avval shu qulfni oladi. Turli resurslar bir-birini kutmaydi. Uchinchi naqsh: "qator hali yo'q" holati. `INSERT ... ON CONFLICT` ko'p holatda yetadi (22-dars), lekin bir nechta jadvalga tegadigan "avval tekshir, keyin yoz" mantiqi uchun qulf butun mantiqni ketma-ket qiladi.

```ts
const client = await pool.connect();
try {
  await client.query("BEGIN");
  const { rows } = await client.query("SELECT pg_try_advisory_xact_lock($1) AS got", [7001]);
  if (!rows[0].got) {
    await client.query("ROLLBACK"); // boshqa nusxa ishlayapti
    return;
  }
  await buildDailyReport(client);
  await client.query("COMMIT"); // qulf shu yerda o'zi bo'shaydi
} catch (err) {
  await client.query("ROLLBACK");
  throw err;
} finally {
  client.release();
}
```

Bu kod pooler bilan ham ishlaydi: qulf olish va bo'shash bitta tranzaksiya ichida.

## Misol: advisory lock'larni pg_locks da ko'rish

Laboratoriyada bitta sessiya, shuning uchun boshqa sessiya qulfimizni kuta olmaydi, lekin qulflarning o'zi ko'rinadi. Birinchi tajriba: to'rt xil qulf va ularning `pg_locks` dagi ko'rinishi, jumladan 5 milliard (`bigint`) va ikki integer kalit. `my_adv` view qulfning `classid`, `objid`, `objsubid` ustunlarini va bigint kalitni qaytadan yig'adi (faqat `objsubid = 1` bo'lganda ma'noli).

```pg run
create view my_adv as
select classid, objid, objsubid, mode, granted,
       case when objsubid = 1 then (classid::bigint << 32) | objid::bigint end as key
from pg_locks
where pid = pg_backend_pid() and locktype = 'advisory';

select pg_try_advisory_lock(42) as a,
       pg_try_advisory_lock(5000000000) as b,
       pg_try_advisory_lock(7, 8) as c,
       pg_try_advisory_lock_shared(42) as d;
select * from my_adv order by objsubid, key, mode;
```

```text
 a | b | c | d
---+---+---+---
 t | t | t | t
(1 row)

 classid | objid     | objsubid | mode          | granted | key
---------+-----------+----------+---------------+---------+------------
 0       | 42        | 1        | ExclusiveLock | t       | 42
 0       | 42        | 1        | ShareLock     | t       | 42
 1       | 705032704 | 1        | ExclusiveLock | t       | 5000000000
 7       | 8         | 2        | ExclusiveLock | t       | NULL
(4 rows)
```

Kalit 42 uchun ikki qator: `ExclusiveLock` (a) va `ShareLock` (d): bir sessiya o'z qulfi bilan to'qnashmaydi va ikki rejimni ham ushlay oladi. Kalit 5000000000 kichik kalit emas: u `classid = 1` va `objid = 705032704` bo'lib yoyilgan (`1 << 32 = 4294967296`, qo'shilsa 5 milliard) va `key` ustuni uni tiklaydi. Kalit `(7, 8)` esa `objsubid = 2` bilan: u ikki integer fazosida, `key` uchun `NULL`.

Ikkinchi tajriba: stack va unlock. Bir kalit ikki marta olinadi, `pg_locks` da esa bitta qator.

```pg run
create view my_adv as
select objid, mode from pg_locks where pid = pg_backend_pid() and locktype = 'advisory';

select pg_try_advisory_lock(42) as first, pg_try_advisory_lock(42) as second;
select count(*) as rows_in_pg_locks from my_adv;
select pg_advisory_unlock(42) as unlock_1;
select count(*) as rows_in_pg_locks from my_adv;
select pg_advisory_unlock(42) as unlock_2;
select count(*) as rows_in_pg_locks from my_adv;
select pg_advisory_unlock(42) as unlock_3;
```

```text
 first | second
-------+--------
 t     | t
(1 row)

 rows_in_pg_locks
------------------
 1
(1 row)

 unlock_1
----------
 t
(1 row)

 rows_in_pg_locks
------------------
 1
(1 row)

 unlock_2
----------
 t
(1 row)

 rows_in_pg_locks
------------------
 0
(1 row)

WARNING: you don't own a lock of type ExclusiveLock

 unlock_3
----------
 f
(1 row)
```

Ikki so'rovning ikkalasi `true`, lekin `pg_locks` da bitta qator: takror so'rovlarni backend o'zining lokal hisobida yuritadi (65-dars, `LOCALLOCK`), umumiy jadvalga bir marta yoziladi. Birinchi unlock `true` qaytaradi, lekin qator qoldi. Faqat ikkinchi unlock qulfni haqiqatan bo'shatadi (`0` qator). Uchinchi unlock `false` qaytaradi va ogohlantirish beradi: sessiya bu qulfni ushlamaydi.

Uchinchi tajriba: session va transaction darajasi, rollback bilan.

```pg run
create view my_adv as
select objid, mode from pg_locks where pid = pg_backend_pid() and locktype = 'advisory';

begin;
select pg_try_advisory_xact_lock(1) as xact_lock;
select pg_try_advisory_lock(2) as session_lock;
select objid, mode from my_adv order by objid;
rollback;
select objid, mode from my_adv order by objid;
select pg_advisory_unlock_all();
select count(*) as left_over from my_adv;
```

```text
 xact_lock
-----------
 t
(1 row)

 session_lock
--------------
 t
(1 row)

 objid | mode
-------+---------------
 1     | ExclusiveLock
 2     | ExclusiveLock
(2 rows)

 objid | mode
-------+---------------
 2     | ExclusiveLock
(1 row)

 pg_advisory_unlock_all
------------------------

(1 row)

 left_over
-----------
 0
(1 row)
```

Tranzaksiya ichida ikkala qulf ko'rinadi. `ROLLBACK` dan keyin faqat kalit 2 (session-level) qoldi: u tranzaksiya semantikasiga bo'ysunmadi. Kalit 1 (transaction-level) rollback bilan yo'qoldi. `pg_advisory_unlock_all()` hamma session-level qulflarni bo'shatadi (u sessiya tugaganda ham o'zi chaqiriladi). `pg_advisory_unlock_all` natijasi `void`, shuning uchun bo'sh ustun chiqadi.

To'rtinchi tajriba: tranzaksiya blokisiz transaction-level qulf. Har buyruq o'z tranzaksiyasida (autocommit), shuning uchun transaction-level qulf buyruq tugagach darhol bo'shaydi. `hashtext` esa matn kalitni songa aylantirishning bir usuli.

```pg run
select hashtext('order:123') = hashtext('order:123') as stable,
       pg_typeof(hashtext('order:123')) as hash_type;

create view my_adv as
select classid, objid, objsubid from pg_locks where pid = pg_backend_pid() and locktype = 'advisory';
select pg_try_advisory_xact_lock(hashtext('order:123')) as got;
select count(*) as held_after_statement from my_adv;
```

```text
 stable | hash_type
--------+-----------
 t      | integer
(1 row)

 got
-----
 t
(1 row)

 held_after_statement
----------------------
 0
(1 row)
```

`hashtext` bir xil matn uchun bir xil `integer` beradi. Lekin transaction-level qulf uchun alohida `BEGIN` bo'lmasa, buyruqning o'z implicit tranzaksiyasi tugashi bilan qulf bo'shaydi: `held_after_statement = 0`. Ya'ni `pg_advisory_xact_lock` ni faqat `BEGIN ... COMMIT` ichida ishlatish ma'noli.

### Mashq: singleton job uchun tranzaksiya darajasidagi qulf

Starter 7001 kalitiga session-level qulf oladi va `COMMIT` dan keyin ham qulf qoladi. Uni kutmasdan olinadigan va tranzaksiya oxirida o'zi bo'shaydigan variantga almashtiring.

```pg run
begin;
select pg_advisory_lock(7001);
create table answer as
select (classid::bigint << 32) | objid::bigint as key, mode, objsubid
from pg_locks
where pid = pg_backend_pid() and locktype = 'advisory';
commit;

select * from answer;
```

```pg test
select 'answer da bitta qator' as test,
       (select count(*) from answer) = 1 as ok;
select 'kalit 7001' as test,
       (select count(*) from answer where key = 7001) = 1 as ok;
select 'eksklyuziv rejim, bigint kalit' as test,
       (select count(*) from answer where mode = 'ExclusiveLock' and objsubid = 1) = 1 as ok;
select 'COMMIT dan keyin advisory qulf qolmagan' as test,
       (select count(*) from pg_locks where pid = pg_backend_pid() and locktype = 'advisory') = 0 as ok;
```

## Qachon qo'llamaslik kerak

- Qator mavjud bo'lsa, `SELECT ... FOR UPDATE` (66-dars) yaxshiroq: u ma'lumot bilan bog'liq, MVCC bilan integratsiyalangan va lock table'ga kirmaydi. Advisory lock faqat qator yo'q (tashqi resurs, "mavjud emas" tekshiruvi, bir nechta jadvalga tegishli mantiqiy kalit) bo'lganda yaxshi.
- Million kalit uchun advisory lock olmang: ular umumiy lock pool'ga yoziladi. Kalitlar soni `max_locks_per_transaction` bilan cheklangan o'rtacha hajmga sig'ishi kerak.
- Session-level qulfni transaction pooling orqali ishlatmang. Ulanish almashadi, qulf yo'qoladi yoki osilib qoladi.
- Advisory lock ma'lumotni himoya qilmaydi: kalitni so'ramaydigan kod jadvalga erkin yozadi. Hamma yo'l bir xil kalit konvensiyasiga amal qilishi kerak, aks holda qulf bor, lekin ma'nosi yo'q.
- "Bir marta ishlasin" kafolati uchun qulfning o'zi yetmasligi mumkin: job qulf bo'shagandan keyin ham ikkinchi marta ishlashi mumkin. Natijani idempotent qiling (unique cheklov, `INSERT ... ON CONFLICT`).
- Matn kalitni `hashtext` bilan songa aylantirish to'qnashuv beradi: ikki xil matn bir xil son bo'lishi mumkin. Bu zararsiz (ortiqcha kutish), lekin kutilmagan bloklanishga olib keladi.

## Production'da

- Hozir ushlanayotgan advisory lock'lar: `SELECT pid, classid, objid, objsubid, mode, granted FROM pg_locks WHERE locktype = 'advisory'`, `pg_stat_activity` bilan `pid` bo'yicha birlashtiring: kim ushlab turibdi va sessiya nima qilyapti.
- `idle in transaction` sessiyalar transaction-level qulfni cho'zadi, session-level qulf esa sessiya yashagunicha. Shubhali uzoq yashovchi ulanishlarni tekshiring.
- `pg_blocking_pids(pid)` advisory qulfni kutayotgan sessiyani kim bloklayotganini ko'rsatadi (70-dars).
- Migratsiya yoki cron kabi ishlarni ikki nusxada bir vaqtda ishga tushmasligi uchun advisory lock ishlatish keng tarqalgan naqsh. Qulfni faqat ishning davomida ushlang va tranzaksiya darajasidagi variantni afzal ko'ring.
- Qulflar bilan ishlaganda `lock_timeout` o'rnating yoki `try` variantidan foydalaning: qulf band bo'lsa job abadiy kutmasligi uchun.

## Xulosa

- Advisory lock: ilova belgilagan bigint yoki ikkita int kalit bo'yicha oddiy lock manager qulfi. Tizim ma'noni bilmaydi, majburlamaydi.
- Session-level qulf rollback'dan keyin ham qoladi va stack bo'ladi (har lock uchun bitta unlock); transaction-level qulf tranzaksiya oxirida o'zi bo'shaydi va uni qo'lda bo'shatib bo'lmaydi.
- `pg_locks` da kalit `classid`, `objid` va `objsubid` (1 bigint uchun, 2 ikki integer uchun) bo'lib ko'rinadi. Ikki fazo kesishmaydi.
- Qulflar umumiy lock pool'da yashaydi, ularning soni cheklangan. LIMIT bilan birga ishlatish xavfli, funksiyani pastki so'rovdan tashqarida chaqiring.
- Transaction pooling bilan faqat transaction-level qulflar xavfsiz. Kutmaslik kerak bo'lsa `try` variantlarini ishlating.
- Qator mavjud bo'lsa, oddiy qator qulfi (`FOR UPDATE`) advisory lock'dan yaxshiroq.
