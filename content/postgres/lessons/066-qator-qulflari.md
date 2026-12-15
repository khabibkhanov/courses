---
n: 66
slug: qator-qulflari
title: "Qator qulflari: FOR UPDATE/SHARE va ular tuple'da qanday saqlanadi"
summary: "Qator qulfining to'rt rejimi (FOR UPDATE, FOR NO KEY UPDATE, FOR SHARE, FOR KEY SHARE), ularning konflikt jadvali va qaysi buyruq qaysi rejimni olishi. Qulf shared memory'da emas, tuple sarlavhasida saqlanadi, shuning uchun qulflanadigan qatorlar soni cheklanmagan, lekin har qulf sahifani iflos qiladi va WAL yozadi. Kutish ikki bosqichli: tuple heavyweight lock va tranzaksiya ID'si. NOWAIT, SKIP LOCKED, lock_timeout, LIMIT va ORDER BY bilan xulq-atvor."
duration: 55
sources:
  - id: src-tuplock
    note: "README.tuplock: qator qulfi tuple sarlavhasida (xmax va infomask), ikki bosqichli kutish protokoli (LockTuple, XactLockTableWait), to'rt rejimning konflikt jadvali, qaysi buyruq qaysi rejimni olishi; heapam.c: tuple heavyweight lock rejimlari xaritasi"
  - id: pg-locks
    note: "Explicit Locking, 'Row-Level Locks': to'rt rejimning tavsifi, qaysi UPDATE FOR UPDATE oladi (kalit ustunlar), qator qulflari o'qishga ta'sir qilmasligi, diskka yozilishi va soni cheklanmaganligi; SELECT sahifasidagi 'The Locking Clause': NOWAIT, SKIP LOCKED, LIMIT va ORDER BY xulqi"
  - id: rogov
    note: "Kitobning qator qulflari haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; bu darsdagi har bir fakt PostgreSQL 19 hujjati, manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Sessiya A mijoz qatorini `UPDATE customers SET last_seen = ... WHERE id = 7` bilan yangilayapti (tranzaksiya ochiq). Sessiya B shu mijozga yangi buyurtma qo'shyapti (`orders.customer_id` tashqi kalit). B kutadimi?"
    options:
      - "Ha: UPDATE qatorni FOR UPDATE bilan qulflaydi, tashqi kalit tekshiruvi esa qatorni o'qishi kerak"
      - "Ha: tashqi kalit tekshiruvi FOR SHARE oladi, u UPDATE bilan to'qnashadi"
      - "Yo'q: kalit bo'lmagan ustunni o'zgartiruvchi UPDATE FOR NO KEY UPDATE oladi, tashqi kalit tekshiruvi esa FOR KEY SHARE; bu ikki rejim to'qnashmaydi"
      - "Yo'q, chunki qator qulflari faqat bir xil tranzaksiya ichida ishlaydi"
    answer: 2
    explain: "UPDATE kalit ustunlarga (tashqi kalitda ishlatilishi mumkin bo'lgan unique indeksdagi ustunlarga) tegmasa FOR NO KEY UPDATE oladi. Tashqi kalit tekshiruvi esa ota qatorni FOR KEY SHARE bilan qulflaydi, bu rejim faqat FOR UPDATE bilan to'qnashadi. Aynan shu ajratish tufayli tashqi kalit tekshiruvi kalitga tegmaydigan yangilanishlarni to'smaydi. Agar UPDATE id ustunini o'zgartirsa, u FOR UPDATE olardi va B kutardi."
  - q: "Quyidagilardan qaysi biri qatorda FOR UPDATE darajasidagi qulfni ham to'g'ridan-to'g'ri `FOR UPDATE` yozmasdan oladi?"
    options:
      - "Har qanday `UPDATE`: u qatorni o'zgartiradi, demak eng kuchli qulf kerak"
      - "`DELETE` va kalit ustunni (masalan, unique indeksli id'ni) o'zgartiruvchi `UPDATE`"
      - "`INSERT ... ON CONFLICT DO NOTHING`"
      - "Tashqi kalit tekshiruvi, chunki u ota qatorning o'chirilishini oldini oladi"
    answer: 1
    explain: "Hujjat: FOR UPDATE rejimini DELETE va kalit ustunlarni o'zgartiruvchi UPDATE oladi. Boshqa UPDATE'lar FOR NO KEY UPDATE oladi (birinchi variant noto'g'ri). Tashqi kalit tekshiruvi eng zaif rejim FOR KEY SHARE'ni oladi: u o'chirish va kalitni o'zgartirishni to'sadi, boshqasini emas."
  - q: "`SELECT * FROM events WHERE processed = false FOR UPDATE` 5 million qatorni qulfladi (tranzaksiya hali ochiq). Server uchun bu nimani anglatadi?"
    options:
      - "Shared memory'dagi lock table 5 million yozuv bilan to'ladi va `out of shared memory` xatosi chiqadi"
      - "Hech qanday narx yo'q: qator qulflari faqat mantiqiy belgi"
      - "Har qatorning tuple sarlavhasi o'zgaradi: sahifalar iflos bo'ladi va WAL yoziladi; lock table'ga esa yozuv tushmaydi, shuning uchun qulflar soni cheklanmagan"
      - "PostgreSQL avtomatik ravishda jadval qulfiga ko'taradi (lock escalation), shunda boshqa yozuvchilar umuman to'xtaydi"
    answer: 2
    explain: "Qator qulfi tuple'ning xmax maydoniga va infomask bitlariga yoziladi. Shuning uchun soni xotira bilan cheklanmaydi, lekin har qulf sahifani o'zgartiradi (dirty buffer va WAL yozuvi). Lock table to'lmaydi, lock escalation PostgreSQL'da yo'q. Bu laboratoriyada ko'rinadi: FOR UPDATE'dan keyin sahifa iflos va WAL oldi."
  - q: "Sessiya A qatorni `FOR UPDATE` bilan qulflagan. Sessiya B shu qatorni `UPDATE` qilishga urinib kutyapti. `pg_locks` da B qanday ko'rinadi?"
    options:
      - "`locktype = 'tuple'` qatorida A'ni kutayotgan, hamma qator qulflari shu yerda ko'rinadi"
      - "`locktype = 'transactionid'` bo'yicha A tranzaksiyasining ID'si uchun `ShareLock` ni kutayotgan (`granted = false`)"
      - "Umuman ko'rinmaydi: kutish ichki, `pg_locks` faqat jadval qulflarini ko'rsatadi"
      - "`locktype = 'relation'` bo'yicha jadvalga `AccessExclusiveLock` ni kutayotgan"
    answer: 1
    explain: "Qator qulflari diskda saqlanadi va odatda pg_locks'da ko'rinmaydi. Kutayotgan jarayon esa qator qulfini ushlab turgan tranzaksiyaning ID'siga ShareLock so'raydi: bu tranzaksiya tugaguncha berilmaydi. `tuple` qatori ham ko'rinishi mumkin: bu kutuvchi ushlagan yoki kutayotgan tuple heavyweight lock'i (navbat arbitri), lekin asosiy kutish baribir `transactionid` bo'yicha. Jadval darajasidagi qulf bu yerda ROW EXCLUSIVE, u to'qnashmaydi."
  - q: "`SELECT * FROM jobs WHERE status = 'new' ORDER BY id LIMIT 3 FOR UPDATE` bajarildi. Nechta qator qulflanadi?"
    options:
      - "Hamma `status = 'new'` qatorlari: qulf WHERE shartiga mos hamma qatorga qo'yiladi"
      - "Aynan 3 ta: LockRows tugun qatorni natijaga berishdan oldin qulflaydi, LIMIT yetarli qator olgach to'xtaydi"
      - "Hech qaysi: FOR UPDATE LIMIT bilan birga ishlamaydi"
      - "Hamma jadval qatorlari, chunki ORDER BY butun jadvalni saralaydi"
    answer: 1
    explain: "Hujjat: LIMIT bor bo'lsa, yetarli qator qaytarilgach qulflash to'xtaydi (OFFSET bilan o'tkazib yuborilganlar esa qulflanadi). Rejada LockRows tuguni Sort va Limit orasida turadi, shuning uchun faqat Limit so'ragan qatorlar qulflanadi. Read Committed'da ORDER BY bilan birga bu tartibning buzilishiga olib kelishi mumkin (darsda ko'rsatilgan)."
  - q: "`SELECT ... FOR UPDATE NOWAIT` bajarilyapti, qatorlar bo'sh. Lekin jadvalda boshqa sessiya `ALTER TABLE` uchun ACCESS EXCLUSIVE'ni kutyapti (ushlab turgan emas, navbatda turibdi). NOWAIT nima qiladi?"
    options:
      - "Darhol xato: NOWAIT har qanday kutishni taqiqlaydi, jadval qulfi ham"
      - "ALTER TABLE'ni bekor qiladi, chunki NOWAIT undan yuqori ustuvorlikka ega"
      - "NOWAIT'ni e'tiborsiz qoldiradi va jadvaldagi hamma qatorlarni o'tkazib yuboradi"
      - "Qator qulfi bo'yicha xato bermaydi, lekin jadval qulfini (ROW SHARE) oddiy tartibda, ya'ni kutib oladi: NOWAIT faqat qator qulflariga tegishli"
    answer: 3
    explain: "SELECT sahifasida aytilgani: NOWAIT va SKIP LOCKED faqat qator qulflariga tegishli, kerakli ROW SHARE jadval qulfi odatdagidek olinadi. Navbatdagi ACCESS EXCLUSIVE bilan ROW SHARE to'qnashadi, shuning uchun so'rov kutadi. Jadval qulfini ham kutmaslik kerak bo'lsa, avval `LOCK TABLE ... NOWAIT` yoki `lock_timeout` ishlatiladi (70-dars)."
  - q: "Nega tuple qulfini kutish faqat tranzaksiya ID'sini kutish bilan cheklanmaydi, balki yana `LockTuple` heavyweight lock ham ishlatiladi?"
    options:
      - "Tranzaksiya ID'sini kutish hamma kutuvchilarni bir vaqtda uyg'otadi va qaysi biri qatorni olishi tasodifga bog'liq bo'lib qoladi; tuple lock navbat tartibini beradi va kutuvchilarning ochlikdan o'lishini oldini oladi"
      - "Tranzaksiya ID'si faqat 32 bit, shuning uchun u hamma qatorlarni ajratib bera olmaydi"
      - "LockTuple deadlock'ni aniqlash uchun kerak: XactLockTableWait deadlock detector bilan ishlamaydi"
      - "LockTuple qatorni MultiXact'dan himoya qiladi"
    answer: 0
    explain: "README.tuplock: XactLockTableWait hamma kutuvchini birdan qo'yib yuboradi, shuning uchun poyga va (ayniqsa shared qulflar oqimida) kutuvchining abadiy kutib qolishi mumkin. Shu sabab kutish protokoli LockTuple, XactLockTableWait, tuple'ni o'zingniki deb belgilash, UnlockTuple tartibida. XactLockTableWait ham deadlock aniqlashga qatnashadi (ikkinchi variant noto'g'ri), MultiXact'ga bu qulfning aloqasi yo'q."
task:
  title: "Navbatdagi uchta buyurtmani qulflash"
  prompt: |
    Worker `orders` jadvalidan keyingi 3 ta `new` buyurtmani (eng kichik `id` bo'yicha) qulflab olishi kerak. Starter hamma `new` buyurtmalarni qulflaydi: boshqa worker'lar uchun hech narsa qolmaydi.

    So'rovni to'g'rilang: faqat `status = 'new'` bo'lgan eng kichik 3 ta `id` qulflansin (boshqa qatorlar emas). Tranzaksiya ichida `answer` jadvali yaratiladi: u `pageinspect` orqali shu tranzaksiya qulflagan (`xmax` o'ziniki, `HEAP_XMAX_LOCK_ONLY` yoqiq) qatorlarning `id` larini saqlaydi. Tranzaksiya `COMMIT` bilan tugashi kerak.

    Tekshiruv `answer` da aynan `3, 4, 5` ni kutadi (1 va 2 allaqachon `paid`).
  lang: sql
  starter: |
    create extension pageinspect;
    create table orders (id int primary key, status text not null);
    insert into orders select g, case when g <= 2 then 'paid' else 'new' end from generate_series(1, 10) g;

    begin;
    select id from orders where status = 'new' for update;
    create table answer as
    select o.id
    from heap_page_items(get_raw_page('orders', 0)) h
    join orders o on o.ctid = ('(0,' || h.lp || ')')::tid
    where (h.t_infomask & 128) <> 0
      and h.t_xmax = pg_current_xact_id()::text::xid;
    commit;

    select * from answer order by id;
  solution: |
    create extension pageinspect;
    create table orders (id int primary key, status text not null);
    insert into orders select g, case when g <= 2 then 'paid' else 'new' end from generate_series(1, 10) g;

    begin;
    select id from orders where status = 'new' order by id limit 3 for update;
    create table answer as
    select o.id
    from heap_page_items(get_raw_page('orders', 0)) h
    join orders o on o.ctid = ('(0,' || h.lp || ')')::tid
    where (h.t_infomask & 128) <> 0
      and h.t_xmax = pg_current_xact_id()::text::xid;
    commit;

    select * from answer order by id;
  solutionNotes: |
    - `ORDER BY id LIMIT 3 FOR UPDATE`: rejada `LockRows` tuguni `Limit` ostida turadi, ya'ni qator natijaga berilishidan oldin qulflanadi va 3 ta qatordan keyin to'xtaydi. `FOR UPDATE` ni subquery ichiga olib tashlash esa, aksincha, hamma qatorni qulflardi.
    - `HEAP_XMAX_LOCK_ONLY` (`0x0080` = 128) biti tuple'ning `xmax` maydoni o'chirish emas, faqat qulf ekanini aytadi. `t_xmax` ni `pg_current_xact_id()` bilan solishtirish bu qulf aynan shu tranzaksiyaniki ekanini tasdiqlaydi.
    - `lp` (line pointer raqami) va `ctid` mos keladi: `(0, lp)`. Shu bilan `heap_page_items` qatori `orders` qatori bilan bog'lanadi. Jadval bitta sahifaga sig'adi, shuning uchun faqat 0-sahifa o'qiladi.
    - `pg_locks` bu qatorlarni ko'rsatmaydi (faqat tranzaksiya ID'sini): shu sababli qator qulfini tekshirish uchun tuple sarlavhasi o'qiladi.
  checklist:
    - "answer da aynan 3 ta id bor"
    - "id'lar 3, 4, 5 (eng kichik new buyurtmalar)"
    - "Boshqa new buyurtmalar (6-10) qulflanmagan"
    - "Tranzaksiya COMMIT bilan tugagan"
---

## Muammo

Buyurtmalarni qayta ishlaydigan servis har buyurtma uchun `SELECT ... FOR UPDATE`, so'ng mablag'ni yechish va `UPDATE` bajaradi. Bir kuni bir nechta savol paydo bo'ladi. Nega mijoz qatorini yangilash (`last_seen`) shu mijozga buyurtma qo'shishni bloklamaydi, lekin mijoz `id` sini o'zgartirish bloklaydi? Nega 5 million qatorli `FOR UPDATE` xotirani to'ldirmaydi, lekin diskni va WAL'ni to'ldiradi? Nega `pg_locks` da hech qanday qator qulfi ko'rinmaydi, garchi o'nlab tranzaksiya bir-birini kutayotgan bo'lsa ham?

Hamma javob bitta joyda: qator qulfi jadval qulfidan butunlay boshqacha saqlanadi. Bu darsda to'rt rejimni, ularning konfliktlarini, qaysi buyruq qaysi rejimni olishini va qulf tuple ichida qanday yashashini ko'rasiz. Tuple sarlavhasidagi `xmax` va infomask bitlari hamda MultiXact'ning o'zi 26-darsda batafsil, bu darsda biz ularni foydalanuvchi nuqtayi nazaridan ishlatamiz.

## Asosiy g'oya

### To'rt rejim

Jadval qulflari 65-darsda: ularda sakkizta rejim bor. Qator qulflarida to'rtta rejim bor, ular kuchi bo'yicha tartiblangan:

| Rejim | Kim oladi | Nimani to'sadi |
|---|---|---|
| `FOR KEY SHARE` | tashqi kalit tekshiruvi; `SELECT ... FOR KEY SHARE` | qatorni o'chirish va kalit ustunlarini o'zgartirish |
| `FOR SHARE` | `SELECT ... FOR SHARE` | har qanday o'zgartirish va o'chirish |
| `FOR NO KEY UPDATE` | kalit ustunlarga tegmaydigan `UPDATE`; `SELECT ... FOR NO KEY UPDATE` | boshqa `NO KEY UPDATE`, `SHARE`, `UPDATE` |
| `FOR UPDATE` | `DELETE`; kalit ustunni o'zgartiradigan `UPDATE`; `SELECT ... FOR UPDATE` | hamma narsani |

"Kalit ustun" hujjatda aniq ta'riflangan: tashqi kalitda ishlatilishi mumkin bo'lgan unique indeksdagi ustunlar (qisman va ifodali indekslar hisobga olinmaydi). Shuning uchun `UPDATE customers SET last_seen = now()` `NO KEY UPDATE` oladi, `UPDATE customers SET id = ...` esa `FOR UPDATE`.

Konflikt jadvali (README.tuplock va hujjat bir xil): `FOR KEY SHARE` faqat `FOR UPDATE` bilan to'qnashadi. `FOR SHARE` `FOR NO KEY UPDATE` va `FOR UPDATE` bilan. `FOR NO KEY UPDATE` o'zi, `FOR SHARE` va `FOR UPDATE` bilan. `FOR UPDATE` hamma rejim bilan. Boshqacha aytganda ikki shared rejim (`SHARE`, `KEY SHARE`) o'zaro to'qnashmaydi, eksklyuziv rejimlar o'zi bilan to'qnashadi. Muammodagi savolning javobi shu jadvalda: tashqi kalit tekshiruvi (`KEY SHARE`) `last_seen` yangilashi (`NO KEY UPDATE`) bilan to'qnashmaydi, `id` o'zgartirish (`UPDATE`) bilan to'qnashadi. Bir tranzaksiyaning o'z qulflari bir-biri bilan to'qnashmaydi, hatto turli subtransaction'larda (25-dars) ham.

Qator qulflari o'qishni umuman to'smaydi: oddiy `SELECT` MVCC bo'yicha ishlaydi (17-20 darslar). Ular faqat yozuvchilar va boshqa qulflovchilarni to'sadi. `SELECT ... FOR UPDATE` jadvalning o'zida `ROW SHARE` jadval qulfini ham oladi (65-dars), u faqat `EXCLUSIVE` va `ACCESS EXCLUSIVE` bilan to'qnashadi.

### Qulf tuple ichida

Million qatorni qulflash kerak bo'lishi mumkin, shared memory esa cheklangan. Shuning uchun qator qulflari lock table'ga yozilmaydi. Tuple sarlavhasidagi `xmax` ga qulflagan tranzaksiyaning xid'i yoziladi va infomask bitlari "bu o'chirish emas, qulf" ekanini va qulf kuchini belgilaydi. Bir nechta tranzaksiya bitta qatorni qulflasa, `xmax` MultiXact ID'ga aylanadi (26-dars). Bu yondashuv qatorlar sonini cheklamaydi, lekin narxi bor: qulflash sahifani o'zgartiradi. Hujjat shuni ochiq aytadi: `SELECT FOR UPDATE` tanlangan qatorlarni qulflangan deb belgilash uchun o'zgartiradi, demak diskka yozuv hosil qiladi. Lock escalation (ko'p qator qulfini jadval qulfiga almashtirish) PostgreSQL'da yo'q.

### Kutish: ikki bosqich

Qulflangan qatorni kutish uchun oddiy yo'l tayyor: `xmax` dagi tranzaksiya tugashini kutish (`XactLockTableWait` yoki MultiXact uchun `MultiXactIdWait`). Bu 22-darsda ko'rgan "tranzaksiya ID'sini ShareLock bilan kutish". Lekin bu yo'l hamma kutuvchini bir vaqtda uyg'otadi. Qaysi biri qatorni olishi tasodifga qoladi, ayniqsa shared qulflar oqimi eksklyuziv qulf kutayotganni abadiy to'sib qo'yishi mumkin. Shuning uchun lock manager ikkinchi bosqich qo'shadi. Protokol README.tuplock'da shunday: tuple heavyweight lock (`LockTuple`) olinadi, keyin `XactLockTableWait`, keyin tuple "meniki" deb belgilanadi, keyin `UnlockTuple`. Bir nechta kutuvchi bo'lsa, kim keyingi bo'lishini `LockTuple` navbati hal qiladi. Har backend bir vaqtda ko'pi bilan bitta tuple qulfini ushlaydi yoki kutadi, shuning uchun lock table to'lib ketmaydi.

Bu heavyweight qulf rejimi yuqoridagi to'rt rejimdan olinadi: `KEY SHARE` uchun `AccessShareLock`, `SHARE` uchun `RowShareLock`, `NO KEY UPDATE` uchun `ExclusiveLock`, `UPDATE` uchun `AccessExclusiveLock` (heapam.c). Demak 65-darsdagi konflikt matritsasi shu yerda ham ishlaydi. Natijada `pg_locks` da qator qulflari odatda yo'q, kutayotgan jarayon esa qator qulfini ushlab turgan tranzaksiya ID'siga `ShareLock` kutayotgan `transactionid` qatori bo'lib ko'rinadi. `tuple` turidagi qator ham ko'rinadi: birinchi kutuvchi tuple heavyweight lock'ni ushlab turadi, keyingi kutuvchilar unda navbatda turadi (`granted = false`).

| Vaqt | Sessiya A | Sessiya B |
|---|---|---|
| 1 | `BEGIN; SELECT * FROM accounts WHERE id = 1 FOR UPDATE;` | |
| 2 | | `UPDATE accounts SET balance = balance + 1 WHERE id = 1;` kutadi |
| 3 | | `pg_locks`: `transactionid`, `ShareLock`, `granted = false` (A ning xid'i) |
| 4 | `COMMIT;` | `UPDATE` davom etadi va bajariladi |

## Chuqurroq: qulflash xulq-atvori

### Qaysi qatorlar qulflanadi

Hujjatdan: eng yuqori darajali `SELECT ... FOR UPDATE` natijada qaytgan qatorlarni qulflaydi, join'da faqat natijaga hissa qo'shganlarni. `LIMIT` bo'lsa, yetarli qator qaytarilgach qulflash to'xtaydi, lekin `OFFSET` bilan o'tkazib yuborilgan qatorlar qulflanadi. Kursor ichida qulflanadigan qatorlar faqat o'qilgan yoki o'tib ketilganlar. `OF jadval` bilan faqat shu jadval qatorlari qulflanadi. Aggregatsiya, `DISTINCT`, `GROUP BY`, `UNION` bilan qulflash xato beradi: natija qatori jadval qatoriga aniq mos kelmaydi. `WITH` so'rovi ichiga qulf tashqaridan o'tmaydi, uni ichida yozish kerak.

Read Committed'da (22-dars) `ORDER BY` bilan `FOR UPDATE` ning nozik joyi bor. Avval saralanadi, keyin qatorlar qulflanadi va bu yerda kutish bo'lishi mumkin. Kutish tugagach, qator yangilangan bo'lishi mumkin (EvalPlanQual qatorni qayta tekshiradi), natijada tartib buzilgandek ko'rinadi. Hujjat yechimni beradi: qulfni pastki so'rovga olish (`SELECT * FROM (SELECT * FROM t FOR UPDATE) ss ORDER BY ...`), lekin shunda hamma qator qulflanadi, shuning uchun bu faqat kerak bo'lganda. Repeatable Read va Serializable'da bunday vaziyatda tartib emas, `40001` serialization xatosi chiqadi: qator snapshot'dan keyin o'zgargan bo'lsa, qulflash urinishi `could not serialize access due to concurrent update` bilan tugaydi.

### Kutmaslik: NOWAIT, SKIP LOCKED, lock_timeout

`FOR UPDATE NOWAIT` qulflangan qatorga duch kelsa kutmaydi: `could not obtain lock on row in relation "..."` xatosi (SQLSTATE `55P03`). `SKIP LOCKED` esa qulflangan qatorlarni natijadan olib tashlaydi. Hujjat ogohlantiradi: bu "nomuvofiq ko'rinish", umumiy maqsadlar uchun yaroqsiz, lekin navbat (queue) jadvalidan bir nechta iste'molchi o'qishi uchun mos (71-darsda). Ikkala variant faqat qator qulfiga tegishli: jadval darajasidagi `ROW SHARE` odatdagidek olinadi va kutadi. Ichkarida bu `heap_acquire_tuplock` dagi shartli (`Conditional`) `LockTuple` va shartli kutish orqali amalga oshiriladi. `lock_timeout` esa har qanday qulf kutishiga vaqt chegarasi qo'yadi (qator va jadval qulflariga ham) va xuddi shu `55P03` bilan `canceling statement due to lock timeout` beradi.

## Misol: qulflar tuple'da

Birinchi tajriba: qaysi buyruq qanday belgi qoldiradi. Bitta tranzaksiyada uchta qatorga uch xil ish qilamiz: kalitga tegmaydigan `UPDATE`, kalitni o'zgartiruvchi `UPDATE` va `DELETE`. Eski tuple versiyalarining `t_xmax` ini va `HEAP_KEYS_UPDATED` bitini (`t_infomask2` ning `0x2000` biti) ko'ramiz. `HEAP_XMAX_LOCK_ONLY` (`0x0080`) bu yerda yoqilmaydi: bu update/delete, shunchaki qulf emas.

```pg run
create extension pageinspect;
create table accounts (id int primary key, owner text, balance int not null);
insert into accounts select g, 'u' || g, 100 from generate_series(1, 6) g;

begin;
update accounts set balance = balance + 5 where id = 1;
update accounts set id = 20 where id = 2;
delete from accounts where id = 3;
select lp, t_ctid, t_xmax = pg_current_xact_id()::text::xid as xmax_me,
       (t_infomask2 & 8192) <> 0 as keys_updated,
       (t_infomask & 128) <> 0 as lock_only
from heap_page_items(get_raw_page('accounts', 0)) order by lp;
rollback;
```

```text
 lp | t_ctid | xmax_me | keys_updated | lock_only
----+--------+---------+--------------+-----------
 1  | (0,7)  | t       | f            | f
 2  | (0,8)  | t       | t            | f
 3  | (0,3)  | t       | t            | f
 4  | (0,4)  | f       | f            | f
 5  | (0,5)  | f       | f            | f
 6  | (0,6)  | f       | f            | f
 7  | (0,7)  | f       | f            | f
 8  | (0,8)  | f       | f            | f
(8 rows)
```

1-qator: `balance` (kalit emas) o'zgardi, `xmax` bizniki, lekin `keys_updated = f`: bu `FOR NO KEY UPDATE` darajasi. 2-qator: `id` o'zgartirildi, `keys_updated = t`: `FOR UPDATE` darajasi. 3-qator: `DELETE`, u ham `keys_updated = t`. 7 va 8-qatorlar (`xmax_me = f`) yangi tuple versiyalari. Bu aynan hujjatdagi qoida: kalitga tegmagan `UPDATE` boshqa tranzaksiyalarning tashqi kalit tekshiruvlarini (`KEY SHARE`) to'smaydi, kalitni o'zgartirgani esa to'saydi.

Ikkinchi tajriba: `FOR UPDATE` va `pg_locks`. Ikki qatorni qulflaymiz va ikki joyga qaraymiz: lock table'ga (`pg_locks`) va tuple sarlavhalariga.

```pg run
create extension pageinspect;
create table accounts (id int primary key, owner text, balance int not null);
insert into accounts select g, 'u' || g, 100 from generate_series(1, 6) g;

begin;
select id from accounts where id between 2 and 3 for update;
select locktype, mode, granted from pg_locks
where pid = pg_backend_pid() and locktype in ('tuple', 'transactionid', 'page');
select count(*) filter (where (t_infomask & 128) <> 0) as lock_only_tuples, count(*) as tuples
from heap_page_items(get_raw_page('accounts', 0));
rollback;
```

```text
 id
----
 2
 3
(2 rows)

 locktype      | mode          | granted
---------------+---------------+---------
 transactionid | ExclusiveLock | t
(1 row)

 lock_only_tuples | tuples
------------------+--------
 2                | 6
(1 row)
```

`pg_locks` da qator qulfi uchun hech narsa yo'q: faqat bizning tranzaksiya ID'imizga `ExclusiveLock` (har yozuvchi tranzaksiya o'z xid'ini shunday ushlaydi). Qulflar esa tuple sarlavhalarida: oltita tuple'dan ikkitasida `HEAP_XMAX_LOCK_ONLY` yoqilgan. Boshqa sessiyalar aynan shu ikki qatorda to'xtaydi va bizning `transactionid` qulfimizni kutadi.

Uchinchi tajriba: qulflash diskka yozuv. `checkpoint` hamma sahifani tozalaydi, keyin bitta qatorni `FOR UPDATE` qilamiz va sahifa holatini hamda WAL pozitsiyasini solishtiramiz.

```pg run
create extension pg_buffercache;
create table accounts (id int primary key, owner text, balance int not null);
insert into accounts select g, 'u' || g, 100 from generate_series(1, 6) g;
checkpoint;

create table mark as select pg_current_wal_insert_lsn() as lsn;
create view dirty_pages as
select count(*) filter (where b.isdirty) as dirty
from pg_buffercache b where b.relfilenode = pg_relation_filenode('accounts');

select * from dirty_pages;
begin;
select id from accounts where id = 1 for update;
select * from dirty_pages;
select pg_current_wal_insert_lsn() > (select lsn from mark) as wal_written;
rollback;
```

```text
 dirty
-------
 0
(1 row)

 id
----
 1
(1 row)

 dirty
-------
 1
(1 row)

 wal_written
-------------
 t
(1 row)
```

Checkpoint'dan keyin `accounts` ning iflos buffer'i yo'q (`dirty = 0`). Hech narsani o'zgartirmaydigan `SELECT ... FOR UPDATE` dan keyin esa bitta iflos buffer paydo bo'ldi va WAL oldi. Bu "o'qish" emas, yozuv: million qatorni qulflasangiz, million tuple sarlavhasi o'zgaradi. Shuning uchun qatorlarni "ehtiyot uchun" qulflash qimmat.

To'rtinchi tajriba: `LIMIT` va `LockRows`. Rejada qulflash tuguni Sort va Limit orasida turadi, qulflangan qatorlarni esa bevosita sanaymiz.

```pg run
create extension pageinspect;
create table jobs (id int primary key, status text);
insert into jobs select g, 'new' from generate_series(1, 20) g;

explain (costs off) select * from jobs where status = 'new' order by id limit 3 for update;

begin;
select id from jobs where status = 'new' order by id limit 3 for update;
select count(*) filter (where (t_infomask & 128) <> 0) as locked, count(*) as tuples
from heap_page_items(get_raw_page('jobs', 0));
rollback;
```

```text
Limit
  ->  LockRows
        ->  Sort
              Sort Key: id
              ->  Seq Scan on jobs
                    Filter: (status = 'new'::text)

 id
----
 1
 2
 3
(3 rows)

 locked | tuples
--------+--------
 3      | 20
(1 row)
```

`LockRows` tuguni `Limit` ning ostida, `Sort` ning ustida turadi: saralangan qatorlar ketma-ket olinadi, har biri natijaga berilishidan oldin qulflanadi va uchinchidan keyin `Limit` to'xtaydi. Natija: 20 tuple'dan faqat 3 tasi qulflangan.

### Mashq: navbatdagi uchta buyurtmani qulflash

Starter hamma `new` buyurtmalarni qulflaydi. So'rovni shunday o'zgartiringki, faqat eng kichik uchta `new` buyurtma qulflansin. `answer` jadvali qulflangan `id` larni tuple sarlavhalaridan yig'adi.

```pg run
create extension pageinspect;
create table orders (id int primary key, status text not null);
insert into orders select g, case when g <= 2 then 'paid' else 'new' end from generate_series(1, 10) g;

begin;
select id from orders where status = 'new' for update;
create table answer as
select o.id
from heap_page_items(get_raw_page('orders', 0)) h
join orders o on o.ctid = ('(0,' || h.lp || ')')::tid
where (h.t_infomask & 128) <> 0
  and h.t_xmax = pg_current_xact_id()::text::xid;
commit;

select * from answer order by id;
```

```pg test
select 'answer da 3 ta id' as test,
       (select count(*) from answer) = 3 as ok;
select 'id''lar 3, 4, 5' as test,
       (select array_agg(id order by id) from answer) = array[3, 4, 5] as ok;
select 'paid buyurtmalar qulflanmagan' as test,
       (select count(*) from answer where id <= 2) = 0 as ok;
select 'orders o''zgarmagan' as test,
       (select count(*) from orders) = 10 as ok;
```

## Qachon qo'llamaslik kerak

- `FOR UPDATE` ni "har ehtimolga qarshi" qo'ymang. U sahifani iflos qiladi, WAL yozadi va boshqa yozuvchilarni to'sadi. Agar faqat o'qiyotgan bo'lsangiz, oddiy `SELECT` yetadi. `UPDATE` o'zi qatorni qulflaydi, avval `SELECT ... FOR UPDATE` qilish faqat o'qiganingizga qarab yozish qarori bo'lsa kerak.
- Kalitga tegmaydigan o'qishda ham `FOR UPDATE` o'rniga `FOR NO KEY UPDATE` yoki `FOR SHARE` ni ko'rib chiqing: ular tashqi kalit tekshiruvlarini to'smaydi. Aksincha, `FOR UPDATE` bilan ota jadval qatorlarini keraksiz qulflash child jadvaldagi `INSERT` larni to'xtatadi.
- Ko'p qatorni bir tartibda qulflamasangiz deadlock paydo bo'ladi (67-dars). Bir nechta qatorni qulflaganda `ORDER BY id` bilan izchil tartib bering.
- `SKIP LOCKED` va `NOWAIT` qator qulfi uchungina; jadval qulfini kutishdan ular saqlamaydi. `lock_timeout` har ikkalasiga ham ishlaydi.
- `FOR SHARE` bilan o'qib, keyin shu qatorni `UPDATE` qilish ikki sessiyada deadlock beradi (ikkalasi ham shared qulf oladi, keyin eksklyuzivga ko'tarilolmaydi). Dastlab kerakli eng kuchli qulfni so'rang.
- Qator qulfi lock table'da ko'rinmaydi, shuning uchun uni `pg_locks` bilan "sanash" yaroqsiz; qator qulflarini tekshirish uchun `pageinspect` yoki contrib'dagi `pgrowlocks` extension'i kerak. `pgrowlocks` laboratoriyada yo'q.

## Production'da

- Qator qulfini kutayotgan sessiyalarni `pg_stat_activity` dan toping: `wait_event_type = 'Lock'`, `wait_event = 'transactionid'` (qator qulfi yoki yozuvchini kutish) yoki `tuple`. Kim bloklayotganini `pg_blocking_pids(pid)` beradi (70-dars).
- Uzoq ochiq `idle in transaction` sessiyalar o'z qator qulflarini ham ushlab turadi (28-dars): bunday sessiyalarni `idle_in_transaction_session_timeout` bilan cheklang.
- `log_lock_waits` (19 da default `on`) `deadlock_timeout` dan uzoq kutishlarni log'ga yozadi: xabarda kimni kutgani va navbat ham ko'rinadi.
- Ko'p qatorli `FOR UPDATE` dan keyin autovacuum va WAL hajmini kuzating: qulflangan qatorlarning `xmax`i keyinchalik tozalanishi kerak (MultiXact bo'lsa 26-27 darslar).
- Tashqi kalit ustunlariga indeks qo'ying: aks holda ota qatorni o'chirish yoki kalitini o'zgartirish child jadvalni to'liq skan qiladi va uzoq qulf ushlaydi.

## Xulosa

- Qator qulfining to'rt rejimi: `FOR KEY SHARE`, `FOR SHARE`, `FOR NO KEY UPDATE`, `FOR UPDATE`. `DELETE` va kalitni o'zgartiruvchi `UPDATE` oxirgisini, boshqa `UPDATE` uchinchisini, tashqi kalit tekshiruvi birinchisini oladi.
- Qulf tuple sarlavhasida (`xmax` va infomask) saqlanadi: soni cheklanmagan, lekin har qulf sahifani o'zgartiradi va WAL yozadi.
- Kutish ikki bosqichli: avval tuple heavyweight lock navbati, keyin qulflagan tranzaksiya ID'sini kutish. `pg_locks` da qator qulfi emas, `transactionid` kutishi ko'rinadi.
- `LIMIT` bilan faqat qaytarilgan qatorlar qulflanadi; Read Committed'da `ORDER BY` bilan qulf qatorlar tartibini buzishi mumkin.
- `NOWAIT` va `SKIP LOCKED` faqat qator qulfi uchun; jadval qulfini kutmaslik uchun `lock_timeout` yoki `LOCK TABLE ... NOWAIT`.
