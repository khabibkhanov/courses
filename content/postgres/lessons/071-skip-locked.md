---
n: 71
slug: skip-locked
title: "SKIP LOCKED bilan job queue"
summary: "Postgres'ni job queue sifatida ishlatish: FOR UPDATE SKIP LOCKED qanday ishlaydi (qulflangan qatorni kutmay o'tkazib yuboradi), claim naqshi (CTE ichida tanlash va UPDATE ... RETURNING), nega oddiy FOR UPDATE ishchilarni ketma-ketlashtiradi, LIMIT bilan o'zaro ta'sir, qisman indeks, visibility timeout va qayta urinishlar, dead letter, queue jadvali bloat'i, qachon Kafka yoki RabbitMQ kerak."
duration: 55
sources:
  - id: pg-locks
    note: "Explicit Locking, 'Row-Level Locks': qator qulflari tranzaksiya oxirigacha ushlanadi, FOR UPDATE va NOWAIT/SKIP LOCKED qoidalari. select.sgml 'The Locking Clause': SKIP LOCKED qulflangan qatorlarni o'tkazib yuboradi, ko'rinish nomuvofiq bo'ladi, queue-ga o'xshash jadval uchun mos, faqat qator qulfiga qo'llanadi (jadvaldagi ROW SHARE kutiladi)"
  - id: src-tuplock
    note: "heapam.c va nodeLockRows.c: LockWaitSkip siyosati, ConditionalLockTupleTuplock muvaffaqiyatsiz bo'lsa qator o'tkazib yuboriladi (TM_WouldBlock), TM_Updated va TM_Deleted holatlari, EvalPlanQual bilan qayta tekshiruv"
  - id: ddia
    note: "Kleppmann, 'Designing Data-Intensive Applications': xabar brokerlari va ishchilar orasida ishni taqsimlash tushunchalari, kamida bir marta yetkazish va idempotentlik uchun fon. Postgres'ga xos faktlar PostgreSQL 19 hujjati va laboratoriya natijasidan"
quiz:
  - q: "10 ta ishchi har biri `SELECT id FROM jobs WHERE status = 'pending' ORDER BY id LIMIT 1 FOR UPDATE` bajaradi (SKIP LOCKED yo'q). Nima bo'ladi?"
    options:
      - "Har ishchi o'z qatorini oladi, chunki FOR UPDATE har bir sessiyaga alohida qator beradi"
      - "Xato: bir vaqtda FOR UPDATE ni ikki sessiya bajara olmaydi"
      - "Hammasi bir xil birinchi qatorga intiladi: bittasi qulfni oladi, qolganlari uning tranzaksiyasi tugashini kutadi va yana navbat bilan davom etadi, ya'ni ishlov amalda ketma-ket bo'ladi"
      - "Qatorlar tasodifiy taqsimlanadi, kutish bo'lmaydi"
    answer: 2
    explain: "Qator qulfi tranzaksiya oxirigacha ushlanadi va FOR UPDATE to'qnashgan qatorni kutadi. Hamma bir xil tartibda (ORDER BY id) birinchi qatorga tushadi, shuning uchun 10 ta ishchining samarasi bittanikidan farq qilmaydi. SKIP LOCKED aynan shu kutishni olib tashlaydi."
  - q: "`... ORDER BY id LIMIT 5 FOR UPDATE SKIP LOCKED` so'rovida tartib bo'yicha dastlabki 3 qatorni boshqa tranzaksiyalar qulflab turibdi. Natija qanday?"
    options:
      - "Qulflanmagan keyingi qatorlardan 5 tasi qaytadi: qulflangan 3 tasi o'tkazib yuboriladi, LIMIT esa qulflangan qatorlarni sanamaydi"
      - "Faqat 2 qator qaytadi, chunki LIMIT 5 qulflanganlarni ham hisoblaydi"
      - "So'rov birinchi qulflangan qatorda to'xtab, xato beradi"
      - "Kutadi, chunki ORDER BY tartibni buzishga yo'l qo'ymaydi"
    answer: 0
    explain: "LockRows tugunida qulflab bo'lmagan qator (TM_WouldBlock) tashlab ketiladi va tugun keyingisini so'raydi; Limit esa faqat qaytgan qatorlarni sanaydi. Natijada boshqalar qulflagan qatorlarni chetlab, beshta bo'sh qator olinadi."
  - q: "Bir tranzaksiyada `SELECT ... LIMIT 2 FOR UPDATE SKIP LOCKED` ikki marta ketma-ket bajarilsa, ikkinchi natija birinchisidan farq qiladimi?"
    options:
      - "Ha: birinchi so'rov qulflagan qatorlarni ikkinchisi o'tkazib yuboradi"
      - "Yo'q: o'z tranzaksiyasining qulfi unga to'sqinlik qilmaydi, shuning uchun bir xil qatorlar qaytadi; farq qiladigan hol boshqa sessiya qulflagani"
      - "Ikkinchi so'rov xato beradi: qator allaqachon qulflangan"
      - "Ikkinchi so'rov bo'sh natija beradi"
    answer: 1
    explain: "Tranzaksiya o'z qulfi bilan to'qnashmaydi. Laboratoriyada ikkala so'rov bir xil (5 va 2) qatorlarni qaytaradi. Shu sababli claim naqshida qatorning holati (`status = 'running'`) ham o'zgartiriladi: keyingi so'rovlar uni 'pending' sifatida ko'rmaydi."
  - q: "Ishchi job'ni claim qildi (`status = 'running'`, commit) va ishlov berish o'rtasida jarayon qulab tushdi. Job abadiy `running` bo'lib qolmasligi uchun nima qilinadi?"
    options:
      - "Hech narsa: PostgreSQL qulagan ishchining qatorlarini avtomatik `pending` ga qaytaradi"
      - "SKIP LOCKED o'zi buni hal qiladi, chunki qulfi bo'shaydi"
      - "Job'larni hech qachon claim qilmaslik kerak"
      - "Visibility timeout: claim vaqti (`locked_at`) saqlanadi va davriy vazifa muddati o'tgan `running` job'larni qayta `pending` ga o'tkazadi (urinishlar sonini hisoblab)"
    answer: 3
    explain: "Claim UPDATE'i commit bo'lgach qator qulfi bo'shaydi va holat 'running' bo'lib qoladi: PostgreSQL ishchining qulashini ilova ma'nosida bilmaydi. Shuning uchun lease/visibility timeout va urinishlar hisoblagichi kerak; u ham yetmasa job dead letter holatiga o'tkaziladi."
  - q: "PostgreSQL hujjati SKIP LOCKED haqida nima deydi?"
    options:
      - "U ma'lumotning izchil ko'rinishini kafolatlaydi va har qanday so'rovda ishlatsa bo'ladi"
      - "U faqat SERIALIZABLE izolyatsiyada ishlaydi"
      - "Qulflangan qatorlarni o'tkazish ma'lumotning nomuvofiq ko'rinishini beradi, shuning uchun umumiy ishlar uchun mos emas, lekin queue-ga o'xshash jadvalga bir nechta iste'molchi kirganda qulf kutishidan qochish uchun ishlatiladi"
      - "U jadval darajasidagi qulfni ham o'tkazib yuboradi"
    answer: 2
    explain: "select.sgml shu so'zlarni keltiradi. Shuningdek NOWAIT va SKIP LOCKED faqat qator qulfiga qo'llanadi: jadvaldagi ROW SHARE qulfi odatdagidek olinadi (va ACCESS EXCLUSIVE kutayotgan bo'lsa, u ham kutadi, 70-dars)."
  - q: "Claim so'rovi `REPEATABLE READ` tranzaksiyasida ishlayapti va tanlangan qatorni boshqa tranzaksiya commit qilib ulgurgan holda yangilagan. Nima bo'ladi?"
    options:
      - "`could not serialize access due to concurrent update` (SQLSTATE 40001) xatosi: shu sababli queue ishchilari default READ COMMITTED da ishlashi kerak"
      - "Qator jimgina o'tkazib yuboriladi, chunki SKIP LOCKED har qanday to'qnashuvni o'tkazadi"
      - "So'rov yangilangan versiyani avtomatik oladi, xato bo'lmaydi"
      - "Deadlock (40P01) xatosi"
    answer: 0
    explain: "nodeLockRows.c: TM_Updated holatida IsolationUsesXactSnapshot() bo'lsa serialization xatosi beriladi. READ COMMITTED da esa yangilangan qator EvalPlanQual bilan qayta tekshiriladi va shartga (status = 'pending') endi mos kelmasa tashlanadi. SKIP LOCKED faqat hozir qulflangan qatorni o'tkazadi, allaqachon commit bo'lgan o'zgarishni emas."
task:
  title: "claim_jobs funksiyasi"
  prompt: |
    `jobs` jadvalida 'pending' va 'done' holatidagi job'lar bor. Starter `claim_jobs(n)` funksiyasini yozadi, lekin u faqat tanlaydi: qulf olmaydi, holatni o'zgartirmaydi va SKIP LOCKED ishlatmaydi. Parallel ishchilar bir xil job'ni olib qo'yishi mumkin.

    Funksiyani to'g'rilang. U eng yuqori `priority` (teng bo'lsa kichik `id`) bo'yicha `n` ta 'pending' job'ni tanlab qulflasin, bo'sh bo'lmagan qatorlarni kutmasdan (`FOR UPDATE SKIP LOCKED`) o'tkazib yuborsin va ularni bitta buyruqda 'running' holatiga o'tkazsin: `status = 'running'`, `attempts + 1`, `locked_at = now()`. Qaytarish: yangilangan qatorlar (`returns setof jobs`).

    Tekshiruv: `answer` (funksiya natijasi) da id 2 va 5, ikkalasi 'running', `attempts = 1`, `locked_at` qo'yilgan; `jobs` da 4 ta pending va 2 ta running qolgan; funksiya matnida `skip locked` bor.
  lang: sql
  starter: |
    create table jobs (
      id int generated always as identity primary key,
      priority int not null,
      payload text,
      status text not null default 'pending',
      attempts int not null default 0,
      locked_at timestamptz
    );
    insert into jobs (priority, payload, status) values
      (1, 'a', 'pending'), (5, 'b', 'pending'), (5, 'c', 'pending'),
      (3, 'd', 'pending'), (9, 'e', 'pending'), (5, 'f', 'pending'), (100, 'g', 'done');

    create function claim_jobs(n int) returns setof jobs language sql as $$
      select * from jobs
      where status = 'pending'
      order by priority desc, id
      limit n;
    $$;

    create table answer as
    select id, status, attempts, locked_at is not null as stamped
    from claim_jobs(2)
    order by id;

    select * from answer;
  solution: |
    create table jobs (
      id int generated always as identity primary key,
      priority int not null,
      payload text,
      status text not null default 'pending',
      attempts int not null default 0,
      locked_at timestamptz
    );
    insert into jobs (priority, payload, status) values
      (1, 'a', 'pending'), (5, 'b', 'pending'), (5, 'c', 'pending'),
      (3, 'd', 'pending'), (9, 'e', 'pending'), (5, 'f', 'pending'), (100, 'g', 'done');

    create function claim_jobs(n int) returns setof jobs language sql as $$
      with next as (
        select id from jobs
        where status = 'pending'
        order by priority desc, id
        limit n
        for update skip locked
      )
      update jobs j
      set status = 'running', attempts = j.attempts + 1, locked_at = now()
      from next
      where j.id = next.id
      returning j.*;
    $$;

    create table answer as
    select id, status, attempts, locked_at is not null as stamped
    from claim_jobs(2)
    order by id;

    select * from answer;
  solutionNotes: |
    - Tanlash va yangilash bitta buyruqda: CTE ichidagi `SELECT ... FOR UPDATE SKIP LOCKED` qatorlarni qulflaydi, tashqi `UPDATE ... RETURNING` ularni 'running' ga o'tkazadi. Tanlash va yangilash orasida boshqa ishchi aralasha olmaydi.
    - `LIMIT` `FOR UPDATE` bilan birga ishlaydi: LockRows tugunidan keyin Limit turadi, shuning uchun faqat qaytgan `n` ta qator qulflanadi.
    - Faqat `FOR UPDATE` (SKIP LOCKED'siz) parallel ishchilarni bir qatorda kutishga majbur qilardi. Faqat `SKIP LOCKED` (qulfsiz oddiy select'da) esa ma'nosiz: qulf yo'q, o'tkazish ham yo'q.
    - Holat 'running' ga o'tgani uchun keyingi claim bu qatorlarni 'pending' sifatida ko'rmaydi; qulf esa UPDATE commit bo'lgunicha ushlanadi.
    - `order by priority desc, id` tartibida 9 (id 5) birinchi, keyin 5 lar orasida kichik id (2) keladi.
  checklist:
    - "claim_jobs CTE ichida FOR UPDATE SKIP LOCKED ishlatadi"
    - "Tanlash va holatni o'zgartirish bitta buyruqda (UPDATE ... RETURNING)"
    - "status = 'running', attempts + 1, locked_at = now() o'rnatiladi"
    - "Tartib: priority kamayish bo'yicha, teng bo'lsa id o'sish bo'yicha"
---

## Muammo

Servis har xabarnoma, hisobot va to'lov tekshiruvini `jobs` jadvaliga yozadi, 8 ta ishchi esa uni o'qib ishlaydi. Ilk yechim sodda ko'rinadi: ishchi `SELECT ... WHERE status = 'pending' ORDER BY id LIMIT 1` qiladi, job'ni oladi, ishlov beradi va `status = 'done'` qo'yadi. Ikki ishchi bir vaqtda bir xil birinchi qatorni o'qiydi va ikkalasi ham uni bajaradi: mijozga ikki marta SMS ketadi. Himoya uchun `FOR UPDATE` qo'shilsa, dublikatlar yo'qoladi, lekin boshqa muammo chiqadi: 8 ta ishchi hammasi bir xil birinchi qatorni qulflashga intiladi, bittasi oladi, qolganlari uning tranzaksiyasi tugashini kutadi (66-dars). 8 ta ishchi bittadek tez ishlaydi.

Bu darsda bu masalaning PostgreSQL yechimi: `FOR UPDATE SKIP LOCKED`. U qulflangan qatorlarni kutmaydi, o'tkazib yuboradi, shuning uchun har ishchi o'z bo'sh qatorini oladi. Mexanizmini, claim naqshini, laboratoriyada uni sinab ko'rishni va queue ishlatganda duch keladigan masalalarni (qulagan ishchi, qayta urinishlar, jadval bloat'i) ko'ramiz.

## Asosiy g'oya

### Kutmaslik: NOWAIT va SKIP LOCKED

Qator qulfi tranzaksiya oxirigacha ushlanadi, oddiy `FOR UPDATE` esa qulflangan qatorga tushsa kutadi. Locking clause'ga ikki variant qo'shiladi (66-dars): `NOWAIT` qulflab bo'lmasa xato beradi (SQLSTATE `55P03`), `SKIP LOCKED` esa qulflab bo'lmagan qatorni natijadan tashlab ketadi va keyingisiga o'tadi. Hujjat ikkinchisi haqida ochiq aytadi: qulflangan qatorlarni o'tkazish ma'lumotning nomuvofiq ko'rinishini beradi, shuning uchun umumiy ishlar uchun mos emas, lekin queue-ga o'xshash jadvalga bir nechta iste'molchi kirganda qulf kutishidan qochish uchun ishlatsa bo'ladi. Ya'ni bu "ko'rinadigan hamma qator" emas, "hozir menga bo'sh turgan qatorlar" so'rovi, va aynan queue uchun shu kerak.

### Claim naqshi

Ishchi job'ni bitta buyruqda tanlaydi va holatini o'zgartiradi:

```sql
with next as (
  select id from jobs
  where status = 'pending'
  order by priority desc, id
  limit 1
  for update skip locked
)
update jobs j
set status = 'running', attempts = j.attempts + 1, locked_at = now()
from next
where j.id = next.id
returning j.*;
```

Ichki `SELECT` qatorni qulflaydi va boshqa ishchilar uni o'tkazib yuboradi. Tashqi `UPDATE` uni 'running' qiladi va ishchiga qaytaradi. Buyruq commit bo'lgach, job allaqachon 'running' ligi hamma tomonidan ko'rinadi va qator qulfi bo'shaydi. Ishlov berish tranzaksiyadan tashqarida (yoki alohida tranzaksiyada), oxirida esa `status = 'done'` yoziladi.

Ikki ishchi bir vaqtda ishga tushgan jadval:

| Vaqt | Ishchi A | Ishchi B |
|---|---|---|
| 1 | claim: ID 5 ni qulflaydi va yangilaydi (commit hali yo'q) | |
| 2 | | claim: ID 5 ga tushadi, qulflab bo'lmaydi, o'tkazib yuboradi va ID 2 ni oladi |
| 3 | `COMMIT`: job 5 'running' | `COMMIT`: job 2 'running' |

B ni A kutmadi va ikkalasi bir xil job'ni olmadi. Muhim: claim buyrug'i commit bo'lishi bilan qator qulfi bo'shaydi, lekin job 'running' holatida qoladi. Qulf faqat claim paytidagi poyga uchun, ishlov davomida job'ni himoya qiladigan narsa holat ustuni. Shu farq tufayli ishlov uzoq (daqiqalar) bo'lsa ham claim tranzaksiyasi millisekundlarda tugaydi va ulanish bo'sh qoladi.

Ikkinchi variant ham bor: job'ni qulf ushlab turib bajarish (tranzaksiya ishlov oxirigacha ochiq). Qulagan ishchining qulfi o'zi bo'shaydi, shuning uchun visibility timeout kerak emas. Lekin bu uzoq tranzaksiya: u ulanishni band qiladi va vakuumni to'xtatadi, shuning uchun faqat juda qisqa ishlar uchun mos. Odatda holat ustuni va lease tanlanadi.

## Chuqurroq: SKIP LOCKED qanday ishlaydi

### LockRows va qulfni shartli olish

Rejada qulflash `LockRows` tugunida bajariladi (66-dars): u pastdagi tugundan qator oladi va har biri uchun qator qulfini so'raydi. `SKIP LOCKED` da so'rov wait policy `LockWaitSkip` bilan bajariladi. `heapam.c` da bu qator qulfi uchun tuple heavyweight lock'ni shartli olishga urinish (`ConditionalLockTupleTuplock`) va mavjud qator egasini kutish o'rniga shartli kutish degani. Qulflab bo'lmasa, `table_tuple_lock` `TM_WouldBlock` qaytaradi, `nodeLockRows.c` esa "couldn't lock tuple in SKIP LOCKED mode" deb qatorni tashlab, pastdagi tugundan keyingisini so'raydi.

Bu `LIMIT` bilan birga to'g'ri ishlaydi. `Limit` tuguni `LockRows` dan yuqorida turadi va faqat qaytgan qatorlarni sanaydi: tartib bo'yicha dastlabki 3 qator boshqalar qulflagan bo'lsa, `LIMIT 5` baribir keyingi bo'sh 5 qatorni qaytaradi va faqat o'sha 5 tasi qulflanadi.

### O'z qulfi va yangilangan qatorlar

Tranzaksiya o'zining qulfi bilan to'qnashmaydi: bir xil tranzaksiyada `SKIP LOCKED` so'rovini ikki marta bajarsangiz, ikkalasi ham bir xil qatorlarni qaytaradi (laboratoriyada ko'rasiz). Shuning uchun claim naqshida holat ustuni yangilanadi: keyingi so'rovlar claim qilingan qatorni 'pending' deb ko'rmaydi.

READ COMMITTED da (default) boshqa ishchi qatorni bizning snapshot'dan keyin yangilab commit qilgan bo'lishi mumkin. Qulflash yangilangan versiyani topadi va qator `EvalPlanQual` bilan qayta tekshiriladi (66-dars): yangi versiya `status = 'pending'` shartiga endi mos kelmasa, qator tashlanadi. Queue ishchilari shu sababli READ COMMITTED da ishlaydi: `REPEATABLE READ` va `SERIALIZABLE` da bunday holat `40001` xatosi beradi (`could not serialize access due to concurrent update`).

### Faqat qator qulfi uchun

`SKIP LOCKED` faqat qator darajasidagi qulfga qo'llanadi. Jadvaldagi `ROW SHARE` qulfi odatdagidek olinadi: agar jadvalga `ACCESS EXCLUSIVE` kutayotgan DDL bo'lsa, claim ham uning ortida kutadi (70-dars). Shu sababli `lock_timeout` ishchilarda ham kerak bo'ladi.

### Nega tez

Qulf va kutish yo'q, ishchilar bir-birini to'sib qo'ymaydi, har claim bir tranzaksiyada. Tartib bo'yicha dastlabki qatorlar boshqa ishchilarda band bo'lsa, `LockRows` ularni birin-ketin tekshirib o'tadi, shuning uchun juda ko'p band qatorlar bo'lsa har claim ko'proq skan qiladi. Pending job'larga qisman indeks (`WHERE status = 'pending'`) bu skanni kichik ro'yxat bilan cheklaydi.

## Misol: SKIP LOCKED laboratoriyada

Laboratoriyada bitta sessiya bor, shuning uchun ikkinchi ishchi o'tkazib yuboradigan holatni ko'rsatib bo'lmaydi: u yuqoridagi jadvalda. Bitta sessiyada esa uchta narsa ko'rinadi: o'z qulfi o'tkazilmasligi, reja va claim naqshining ketma-ket natijasi.

Birinchi tajriba: bir tranzaksiyada bir xil `SKIP LOCKED` so'rovini ikki marta bajaramiz.

```pg run
create table jobs (
  id int generated always as identity primary key,
  priority int not null,
  payload text,
  status text not null default 'pending',
  attempts int not null default 0,
  locked_at timestamptz
);
insert into jobs (priority, payload, status) values
  (1, 'a', 'pending'), (5, 'b', 'pending'), (5, 'c', 'pending'),
  (3, 'd', 'pending'), (9, 'e', 'pending'), (5, 'f', 'pending'), (100, 'g', 'done');
create index jobs_pending_idx on jobs (priority desc, id) where status = 'pending';

begin;
select id, priority from jobs where status = 'pending' order by priority desc, id limit 2 for update skip locked;
select id, priority from jobs where status = 'pending' order by priority desc, id limit 2 for update skip locked;
commit;
```

```text
 id | priority
----+----------
 5  | 9
 2  | 5
(2 rows)

 id | priority
----+----------
 5  | 9
 2  | 5
(2 rows)
```

Ikkala natija bir xil: 5 (priority 9) va 2 (priority 5, teng priority orasida kichik `id`). Ikkinchi so'rov birinchisining qulfini o'tkazmadi, chunki qulf shu tranzaksiyaniki. Ishchilar orasidagi haqiqiy o'tkazib yuborishni ko'rish uchun ikkinchi sessiya kerak: u yuqoridagi A/B jadvalida.

Ikkinchi tajriba: reja. Qisman indeks pending job'larni priority tartibida beradi, ustida `LockRows` va `Limit`.

```pg run
create table jobs (
  id int generated always as identity primary key,
  priority int not null,
  status text not null default 'pending'
);
insert into jobs (priority) select g from generate_series(1, 1000) g;
create index jobs_pending_idx on jobs (priority desc, id) where status = 'pending';
analyze jobs;
explain (costs off)
select id from jobs where status = 'pending' order by priority desc, id limit 3 for update skip locked;
```

```text
Limit
  ->  LockRows
        ->  Index Scan using jobs_pending_idx on jobs
              Filter: (status = 'pending'::text)
```

Reja: `Limit` -> `LockRows` -> `Index Scan using jobs_pending_idx`. Qatorlar indeksdan tartib bilan keladi, `LockRows` har birini qulflashga urinadi, band qatorni tashlaydi, `Limit` esa kerakli sonni yig'gach to'xtaydi. Alohida `Sort` yo'q: tartib indeksdan. `LockRows` `Limit` ostida turgani uchun faqat qaytgan qatorlar qulflanadi (66-dars).

Uchinchi tajriba: claim naqshi ketma-ket ikki marta. Birinchi claim 2 ta job oladi, ikkinchi esa keyingi 2 tasini: holat o'zgargani uchun avvalgilari 'pending' emas.

```pg run
create table jobs (
  id int generated always as identity primary key,
  priority int not null,
  payload text,
  status text not null default 'pending',
  attempts int not null default 0,
  locked_at timestamptz
);
insert into jobs (priority, payload, status) values
  (1, 'a', 'pending'), (5, 'b', 'pending'), (5, 'c', 'pending'),
  (3, 'd', 'pending'), (9, 'e', 'pending'), (5, 'f', 'pending'), (100, 'g', 'done');

with next as (
  select id from jobs where status = 'pending' order by priority desc, id limit 2 for update skip locked
)
update jobs j set status = 'running', attempts = j.attempts + 1, locked_at = now()
from next where j.id = next.id
returning j.id, j.priority, j.status, j.attempts;

with next as (
  select id from jobs where status = 'pending' order by priority desc, id limit 2 for update skip locked
)
update jobs j set status = 'running', attempts = j.attempts + 1, locked_at = now()
from next where j.id = next.id
returning j.id, j.priority, j.status, j.attempts;

select status, count(*) from jobs group by status order by status;
```

```text
 id | priority | status  | attempts
----+----------+---------+----------
 5  | 9        | running | 1
 2  | 5        | running | 1
(2 rows)

 id | priority | status  | attempts
----+----------+---------+----------
 3  | 5        | running | 1
 6  | 5        | running | 1
(2 rows)

 status  | count
---------+-------
 done    | 1
 pending | 2
 running | 4
(3 rows)
```

Birinchi claim: 5 va 2. Ikkinchi: 3 va 6 (teng priority orasida `id` tartibi), hamma `attempts = 1`. `returning` qatorlarining tartibi kafolatlanmagan, shuning uchun natijada 5 va 2 qaysi tartibda chiqishiga tayanmang. Oxirgi so'rov: 1 ta done, 2 ta pending (priority 1 va 3 dagi job'lar, ya'ni a va d), 4 ta running. Ikkita claim ikki xil to'plam berdi va hech bir qator ikki marta olinmadi.

### Mashq: claim_jobs funksiyasi

Starter funksiyasi faqat tanlaydi. Uni claim naqshiga o'tkazing: CTE ichida `FOR UPDATE SKIP LOCKED`, tashqarida `UPDATE ... RETURNING`.

```pg run
create table jobs (
  id int generated always as identity primary key,
  priority int not null,
  payload text,
  status text not null default 'pending',
  attempts int not null default 0,
  locked_at timestamptz
);
insert into jobs (priority, payload, status) values
  (1, 'a', 'pending'), (5, 'b', 'pending'), (5, 'c', 'pending'),
  (3, 'd', 'pending'), (9, 'e', 'pending'), (5, 'f', 'pending'), (100, 'g', 'done');

create function claim_jobs(n int) returns setof jobs language sql as $$
  select * from jobs
  where status = 'pending'
  order by priority desc, id
  limit n;
$$;

create table answer as
select id, status, attempts, locked_at is not null as stamped
from claim_jobs(2)
order by id;

select * from answer;
```

```pg test
select 'answer da id 2 va 5' as test,
       (select array_agg(id order by id) from answer) = array[2, 5] as ok;
select 'claim qilinganlar running holatida' as test,
       (select bool_and(status = 'running') from answer) as ok;
select 'attempts = 1 va locked_at qo''yilgan' as test,
       (select bool_and(attempts = 1 and stamped) from answer) as ok;
select 'jobs da 4 ta pending va 2 ta running' as test,
       (select count(*) filter (where status = 'pending') from jobs) = 4
       and (select count(*) filter (where status = 'running') from jobs) = 2 as ok;
select 'funksiya matnida skip locked bor' as test,
       position('skip locked' in lower(pg_get_functiondef('claim_jobs'::regproc))) > 0 as ok;
```

## Qachon qo'llamaslik kerak

- Yuqori hajm va murakkab marshrutlash. Sekundiga o'n minglab xabar, fan-out, bir necha iste'molchi guruhi, qayta o'qish (replay) kerak bo'lsa, Kafka yoki RabbitMQ kabi maxsus broker mos. Postgres queue odatda sekundiga yuzlab-minglab job uchun yetarli, aniq chegara jadval hajmi va ishlov vaqtiga bog'liq (o'zingiz o'lchang).
- Tartib qat'iy bo'lishi kerak bo'lganda. `SKIP LOCKED` ishchilar orasida tartibni buzadi: job 2 band bo'lsa, ikkinchi ishchi 3 ni oladi. Tartib saqlanishi kerak bo'lsa (bir xil mijoz uchun ketma-ket), alohida partition kaliti yoki advisory lock bilan guruhlash kerak (68-dars).
- Umumiy hisobotlarda. Hujjat aytadi: nomuvofiq ko'rinish umumiy ishlar uchun yaramaydi. `SKIP LOCKED` bilan jami yoki ro'yxat so'ramang.
- Job'ni qulf ushlab turib bajarish. Claim'dan keyin tranzaksiyani ishlov tugaguncha ochiq tutmang: u `idle in transaction` bo'lib qoladi (28-dars), vakuumni to'xtatadi va ulanishni band qiladi. Claim tranzaksiyasi qisqa, holat ustuni uzoq ishni ifodalaydi.
- Kamida bir marta yetkazish yetmaydigan joyda. Qulagan ishchi job'ni qayta bajarishga olib keladi; ilovada idempotentlik kerak: bir xil job ikki marta bajarilsa ham natija buzilmasin (masalan, tashqi servisga idempotency key bilan so'rov).

## Production'da

- Visibility timeout. Claim vaqtini `locked_at` ga yozing. Davriy vazifa muddati o'tgan 'running' job'larni qaytaradi: `UPDATE jobs SET status = 'pending' WHERE status = 'running' AND locked_at < now() - interval '5 minutes'`. Muddat eng uzun normal ishlov vaqtidan katta bo'lsin, aks holda sekin job ikki marta bajariladi. Uzoq job'larda ishchi `locked_at` ni davriy yangilab turadi (heartbeat).
- Urinishlar va dead letter. `attempts` ni claim paytida oshiring. Chegaradan oshsa (masalan 5) job'ni 'failed' yoki alohida `dead_jobs` jadvaliga o'tkazing va ogohlantiring: abadiy aylanadigan zaharli job butun queue'ni to'ldirmasin. Qayta urinishda kechikish uchun `run_at` ustuni va `WHERE run_at <= now()` shartini ishlating.
- Qisman indeks. `CREATE INDEX ... ON jobs (priority DESC, id) WHERE status = 'pending'` indeksi faqat kutayotgan job'larni saqlaydi, shuning uchun bajarilganlar ko'paysa ham kichik qoladi. Jadvalni `CONCURRENTLY` bilan indekslang (70-dars).
- Bloat. Har job bir necha marta yangilanadi (pending, running, done), har yangilanish yangi versiya qoldiradi (29-dars). Bloat'ni o'lchash va kurashish 33-darsda. Tez-tez 'done' qatorlarni o'chiring yoki arxivga ko'chiring, vaqt bo'yicha partitsiyalash eskisini `DETACH ... CONCURRENTLY` bilan olib tashlashni osonlashtiradi (88-89 darslar). Autovacuum'ni queue jadvali uchun sezgirroq sozlang: `autovacuum_vacuum_scale_factor` ni jadval darajasida kamaytirish (31-dars).
- Ulanishlar. Har ishchi alohida ulanish yoki pool'dan qisqa tranzaksiya oladi. Ishchilar soni pool hajmidan oshmasin. Claim tranzaksiyasi qisqa bo'lgani uchun pooling'da muammo yo'q (6- va 93-darslar).
- Node.js misoli:

```ts
async function claimOne(client: Client) {
  const { rows } = await client.query(`
    with next as (
      select id from jobs where status = 'pending' and run_at <= now()
      order by priority desc, id limit 1
      for update skip locked
    )
    update jobs j set status = 'running', attempts = j.attempts + 1, locked_at = now()
    from next where j.id = next.id
    returning j.*`);
  return rows[0] ?? null; // null: hozircha bo'sh job yo'q
}
```

- Bo'sh queue'da ishchi qisqa uxlab qayta so'raydi (polling) yoki `LISTEN/NOTIFY` bilan uyg'otiladi. Har soniyada yuzlab ishchi bilan to'xtovsiz so'rash keraksiz yuk.
- Ko'rish: `SELECT status, count(*) FROM jobs GROUP BY status`, eng eski 'pending' ning yoshi (`now() - min(created_at)`) queue orqada qolganini ko'rsatadi, `pg_stat_activity` da `idle in transaction` ishchilar.

## Xulosa

- Oddiy `FOR UPDATE` bilan parallel ishchilar bir qatorda navbatga tushadi. `SKIP LOCKED` qulflangan qatorni kutmay o'tkazadi, shuning uchun har ishchi o'z bo'sh qatorini oladi.
- Claim naqshi: CTE ichida `SELECT ... FOR UPDATE SKIP LOCKED LIMIT n`, tashqarida `UPDATE ... RETURNING`. Tanlash va holat o'zgarishi bitta buyruqda.
- Mexanizm: `LockRows` qulfni shartli olishga urinadi, bo'lmasa `TM_WouldBlock` va qator tashlanadi. `Limit` faqat qaytgan qatorlarni sanaydi. O'z tranzaksiya qulfi o'tkazilmaydi.
- Hujjat ogohlantiradi: ko'rinish nomuvofiq, umumiy ishlar uchun emas. Faqat qator qulfiga qo'llanadi, jadvaldagi ROW SHARE kutiladi. Queue ishchilari READ COMMITTED da ishlaydi.
- Ishonchlilik uchun: visibility timeout, urinishlar hisoblagichi, dead letter, idempotentlik, qisman indeks va 'done' qatorlarni tozalash.
- Katta hajm, replay, murakkab marshrutlash kerak bo'lsa, maxsus broker.
