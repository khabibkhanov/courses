---
n: 85
slug: hot-standby
title: "Hot standby: so'rov konfliktlari va hot_standby_feedback"
summary: "Hot standby'da o'qish so'rovlari WAL replay bilan to'qnashadi: primary VACUUM bilan standby'dagi snapshot hali ko'rishi mumkin bo'lgan qatorlarni o'chiradi, standby esa buni qo'llashi shart. Konflikt turlari, snapshotConflictHorizon bilan WAL yozuvi, max_standby_streaming_delay va max_standby_archive_delay, 'canceling statement due to conflict with recovery' xatosi (SQLSTATE 40001), pg_stat_database_conflicts, hot_standby_feedback va uning bloat narxi, hot standby cheklovlari. Laboratoriyada VACUUM yozuvidagi horizon'ni ko'ramiz va konflikt qoidasini modellaymiz."
duration: 55
sources:
  - id: pg-hot-standby
    note: "Hot Standby bo'limi: foydalanuvchi uchun ruxsat etilgan va taqiqlangan buyruqlar, Handling Query Conflicts (konflikt turlari, kechikish parametrlari, early cleanup, index-only scan va visibility map konflikti, hot_standby_feedback, pg_stat_database_conflicts), Administrator's Overview va Caveats"
  - id: pg-repl-config
    note: "config.sgml'dagi hot_standby_feedback (default off, wal_receiver_status_interval bilan cheklangan, kaskadda yuqoriga uzatiladi), max_standby_streaming_delay va max_standby_archive_delay (default 30 soniya, -1 cheksiz), wal_receiver_status_interval tavsiflari"
  - id: rogov
    note: "Kitobdagi hot standby va konfliktlar mavzusi PostgreSQL 14 bo'yicha fon sifatida; darsdagi xato matni, SQLSTATE va konflikt sabablari PostgreSQL 19 manba kodi (tcop/postgres.c) va hujjatidan tekshirilgan"
quiz:
  - q: "Standby'dagi 5 daqiqalik hisobot so'rovi ERROR: canceling statement due to conflict with recovery bilan to'xtadi, DETAIL: User query might have needed to see row versions that must be removed. Sababi nima?"
    options:
      - "Primary VACUUM snapshot'ga kerak versiyalarni o'chirdi va replay delay'i tugadi"
      - "Standby diski to'ldi, shuning uchun recovery eng eski so'rovni bekor qilib joy bo'shatdi"
      - "Primary'da shu jadvalga INSERT bo'ldi va yangi qatorlar so'rov snapshot'ini buzdi"
      - "Standby'da `statement_timeout` tugadi va server buni konflikt deb xabar qildi"
    answer: 0
    explain: "Bu snapshot konflikti: primary VACUUM standby'dagi so'rovlarni bilmaydi va qatorlarni o'chiradi; standby bu WAL yozuvini qo'llashi shart, shuning uchun delay parametri tugagach so'rovni bekor qiladi. INSERT yoki disk to'lishi bu xabarni bermaydi, statement_timeout esa boshqa xato matni (canceling statement due to statement timeout) chiqaradi."
  - q: "max_standby_streaming_delay = 30s. Standby'dagi so'rov A konflikt tufayli WAL replay'ni 28 soniya kechiktirdi va tugadi. Darhol ikkinchi konfliktli so'rov B boshlandi. B ga qancha vaqt beriladi?"
    options:
      - "Yana to'liq 30 soniya, chunki delay har bir so'rov uchun alohida hisoblanadi"
      - "Cheksiz, chunki bitta konfliktdan keyin delay tekshiruvi o'chib qoladi"
      - "Ancha kam: delay WAL yetib kelgan paytdan hisoblanadi va deyarli tugagan"
      - "0 soniya, chunki ikkinchi konfliktli so'rov darhol bekor qilinadi"
    answer: 2
    explain: "Hujjatga ko'ra delay parametri har so'rovga alohida berilgan vaqt emas, WAL standby'ga qabul qilinganidan boshlab hisoblanadigan umumiy chegara. A replay'ni 28 soniya ushlab turgani uchun keyingi yozuvlar allaqachon kechikkan va B uchun qolgan imkon kam. Bu parametr so'rov davomiyligi chegarasi emas."
  - q: "hot_standby_feedback = on qilindi va standby'dagi so'rovlar bekor bo'lishi to'xtadi. Primary'da nima kuzatiladi?"
    options:
      - "Hech qanday o'zgarish bo'lmaydi, chunki feedback faqat standby ichida ishlaydi"
      - "VACUUM standby'ga kerak dead qatorlarni o'chirmaydi va bloat o'sishi mumkin"
      - "Primary standby'ni sinxron qiladi va har commit uning javobini kutadi"
      - "Standby'dagi har so'rov primary'ni qo'shimcha WAL yozishga majburlaydi"
    answer: 1
    explain: "Standby xmin'ini primary'ga yuboradi va primary VACUUM shu gorizontdan keyin o'chirilgan qatorlarni olib tashlay olmaydi. Hujjatga ko'ra bu bloatga olib kelishi mumkin, lekin holat xuddi o'sha so'rovlar primary'ning o'zida ishlaganidek bo'ladi. Feedback sinxronlikni o'zgartirmaydi va WAL yozmaydi."
  - q: "Standby'ga ega klasterda hot_standby_feedback yoqilgan, slot yo'q. Standby tarmoq muammosi bilan 10 daqiqa uzildi, shu paytda primary'da VACUUM ishladi. Standby qaytganda uzoq so'rovlar nima bo'ladi?"
    options:
      - "Uzilishda VACUUM qatorlarni o'chirgan bo'lishi mumkin: konfliktlar qaytadi"
      - "Hech narsa o'zgarmaydi, chunki feedback'dagi xmin uzilishda ham saqlanib turadi"
      - "Primary 10 daqiqa javob bermagan standby'ni klasterdan butunlay o'chirib tashlaydi"
      - "Standby primary bilan aloqani yo'qotgani uchun avtomatik promote bo'ladi"
    answer: 0
    explain: "Hujjatga ko'ra hot_standby_feedback o'zi, physical slotsiz, standby uzilgan davrda himoya bermaydi. Physical slot xmin'ni slot'da saqlaydi va uzilishdan keyin ham qatorlarni VACUUM'dan himoya qiladi (83-dars). Shuning uchun feedback va slot'ni birga ishlatish tavsiya qilinadi."
  - q: "Standby'da index-only scan'ni bajarayotgan so'rov konflikt bilan bekor bo'ldi, holbuki primary'da jadvalda hech qator o'chirilmagan edi, faqat VACUUM ishladi. Qanday tushuntirasiz?"
    options:
      - "VACUUM standby'da ishlayotgan hamma so'rovni sababidan qat'i nazar bekor qiladi"
      - "Index-only scan primary'da ishlaydi, standby'da esa u doim konfliktga uchraydi"
      - "VACUUM sahifani all-visible qildi va bu standby'dagi eski snapshot'ga zid keldi"
      - "Standby'da indekslar yangilanmaydi, shuning uchun VACUUM'dan keyin ular buziladi"
    answer: 2
    explain: "Hujjat buni alohida aytadi: VACUUM sahifani all-visible deb belgilashi uchun standby'da hamma so'rovga ko'rinmaydigan qator bo'lmasligi kerak, aks holda konflikt. Shuning uchun o'chiriladigan qatori yo'q jadvalda ham VACUUM konflikt keltirishi mumkin (41-dars index-only scan va visibility map)."
  - q: "Standby ham HA uchun (tez failover kerak), ham uzoq analitik so'rovlar uchun ishlatiladi. Qaysi sozlama ikkalasini bir vaqtda ham qoniqtirmaydi?"
    options:
      - "`hot_standby = on`: standby so'rov qabul qilsa, failover imkonsiz bo'lib qoladi"
      - "Katta yoki -1 `max_standby_streaming_delay`: replay ortda qoladi, failover cho'ziladi"
      - "`primary_conninfo`: u ko'rsatilsa, standby analitik so'rovlarni rad eta boshlaydi"
      - "`wal_level = replica`: bu darajada standby'da uzoq so'rovlar ishga tushmaydi"
    answer: 1
    explain: "Delay parametri bekor qilish va replay lag o'rtasidagi savdo. Uzun delay so'rovlarni saqlaydi, lekin WAL qo'llanishi kechikadi: HA standby uchun bu failover paytidagi ma'lumot yo'qotish va tiklanish vaqtini oshiradi. Hujjat HA standby'da delay'ni qisqa, hisobot standby'ida esa uzun qo'yishni maslahat beradi; ular uchun ajratilgan alohida standby'lar eng toza yechim."
task:
  title: "Konflikt qoidasi modeli"
  prompt: |
    Starter standby'dagi to'rtta so'rovni (`standby_query`), primary'dan kelgan ikkita cleanup WAL yozuvini (`wal_event`) va `max_standby_streaming_delay` ni (`cfg`, 30 soniya) yaratadi. `conflict_report` view'i hozir noto'g'ri. Hujjatdagi qoidani modellang. Soniyalar butun sonlarda.

    - So'rov va yozuv **to'qnashadi**, agar yozuv standby'ga kelgan paytda (`received_s`) so'rov ishlayotgan bo'lsa (`started_s <= received_s < finished_s`) va so'rov snapshot'i yozuv o'chiradigan qatorlarni ko'rishi mumkin bo'lsa (`snapshot_xmin <= horizon`). Bir necha yozuv bo'lsa, eng birinchisi hisobga olinadi.
    - To'qnashgan so'rov **bekor qilinadi**, agar u yozuv kelganidan keyin `max_standby_streaming_delay` dan uzoqroq ishlasa (`finished_s > received_s + delay`).
    - `replay_delay_s`: to'qnashuv bo'lsa, replay shu so'rovni kutgan vaqt: `least(finished_s - received_s, delay)`. To'qnashuv bo'lmasa 0.

    View ustunlari: `id`, `conflicts` (boolean), `cancelled` (boolean), `replay_delay_s` (integer). Har so'rov uchun bitta qator.
  lang: sql
  starter: |
    create table cfg (delay_s int);
    insert into cfg values (30);

    create table standby_query (id text, snapshot_xmin int, started_s int, finished_s int);
    insert into standby_query values
      ('q1', 100, 0, 20),
      ('q2', 100, 0, 120),
      ('q3', 200, 0, 120),
      ('q4', 300, 50, 55);

    create table wal_event (id text, received_s int, horizon int);
    insert into wal_event values
      ('e1', 10, 105),
      ('e2', 100, 250);

    create view conflict_report as
    select q.id,
           exists (select 1 from wal_event e where q.snapshot_xmin <= e.horizon) as conflicts,
           exists (select 1 from wal_event e where q.snapshot_xmin <= e.horizon) as cancelled,
           0 as replay_delay_s
    from standby_query q;

    select * from conflict_report order by id;
  solution: |
    create table cfg (delay_s int);
    insert into cfg values (30);

    create table standby_query (id text, snapshot_xmin int, started_s int, finished_s int);
    insert into standby_query values
      ('q1', 100, 0, 20),
      ('q2', 100, 0, 120),
      ('q3', 200, 0, 120),
      ('q4', 300, 50, 55);

    create table wal_event (id text, received_s int, horizon int);
    insert into wal_event values
      ('e1', 10, 105),
      ('e2', 100, 250);

    create view conflict_report as
    with hit as (
      select q.id, min(e.received_s) as at_s
      from standby_query q
      join wal_event e
        on q.snapshot_xmin <= e.horizon
       and q.started_s <= e.received_s
       and e.received_s < q.finished_s
      group by q.id
    )
    select q.id,
           h.at_s is not null as conflicts,
           coalesce(q.finished_s > h.at_s + c.delay_s, false) as cancelled,
           case when h.at_s is null then 0
                else least(q.finished_s - h.at_s, c.delay_s) end as replay_delay_s
    from standby_query q
    cross join cfg c
    left join hit h on h.id = q.id;

    select * from conflict_report order by id;
  solutionNotes: |
    - To'qnashuv ikki shartdan iborat: vaqt (so'rov yozuv kelgan paytda ishlayapti) va ko'rinish (`snapshot_xmin <= horizon`: so'rov o'chiriladigan versiyalarni hali ko'rishi mumkin). Faqat horizon'ga qarash noto'g'ri: 4-so'rov yozuv kelganda hali boshlanmagan.
    - Bekor qilish `finished_s` bilan `received_s + delay` solishtirishidan kelib chiqadi, ya'ni delay yozuv standby'ga kelgan paytdan hisoblanadi, so'rov boshlanishidan emas. Shuning uchun 2-so'rov (120 soniya) bekor bo'ladi, 1-so'rov (20 soniya) esa tugaydi.
    - 3-so'rov birinchi yozuv bilan to'qnashmaydi (snapshot yangiroq), lekin ikkinchisi bilan to'qnashadi va delay chegarasidan oldin tugaydi.
    - `replay_delay_s` replay qancha kutganini beradi. Bu model: real standby'da navbatdagi WAL ham kutadi va kechikish yig'iladi (keyingi so'rovlarga grace period kamayadi), model buni hisobga olmaydi.
    - `min(received_s)` birinchi to'qnashuvni tanlaydi: bekor qilingan so'rov keyingi yozuvlarga qadar ishlamaydi.
  checklist:
    - "view har so'rov uchun bitta qator beradi"
    - "To'qnashuv vaqt va snapshot shartlari bilan aniqlanadi"
    - "Bekor qilish `received_s + delay` bo'yicha hisoblanadi"
    - "Bir nechta yozuv bo'lsa birinchi to'qnashuv olinadi"
    - "To'qnashuvsiz so'rovda `replay_delay_s = 0`"
---

## Muammo

Analitik jamoa replikaga ulangan va hisobot so'rovlari yarim tunda ishlaydi. Har kecha ba'zilari `ERROR: canceling statement due to conflict with recovery` bilan tugaydi. Siz `hot_standby_feedback`ni yoqdingiz: xatolar yo'qoldi, lekin ikki hafta o'tib primary'dagi asosiy jadval 40 foizga shishdi va autovacuum tozalay olmayapti. Keyin boshqa yo'lni sinab, `max_standby_streaming_delay`ni `-1` qildingiz: so'rovlar tugaydigan bo'ldi, lekin replika bir soat orqada qoldi va failover tayyorligi yo'qoldi.

Uchala qaror ham bir sababning turli tomonlari: primary standby'dagi so'rovlar haqida bilmaydi va qator versiyalarini o'chiradi, standby esa o'sha o'chirishni qo'llashi shart. Bu dars to'qnashuvning mexanizmini ochadi, undan keyin har sozlamaning narxi aniq bo'ladi. Standby'ning WAL'ni qanday olishi 82-darsda, slot'lar 83-darsda ko'rilgan.

## Asosiy g'oya

Hot standby standby rejimidagi server ham o'qish so'rovlarini qabul qilishi: startup jarayoni WAL'ni qo'llayveradi, backend'lar esa shu holatni o'qiydi. Hamma ulanish faqat o'qish uchun: `INSERT`, `UPDATE`, DDL, `SELECT ... FOR UPDATE`, ikki bosqichli commit va `nextval()` taqiqlangan, chunki standby tranzaksiya ID bera olmaydi va WAL yoza olmaydi. Standby'dagi ma'lumot primary'ga nisbatan eventually consistent: commit yozuvi qo'llangach yangi snapshot'lar uni ko'radi.

Konflikt shu yerda boshlanadi. MVCC'da (17-20 darslar) qator versiyasini hech bir snapshot ko'rmasa VACUUM o'chiradi. Lekin "hech bir snapshot" faqat primary'dagi snapshot'lar uchun tekshiriladi. Standby'da hali eski snapshot'ni ushlab turgan 5 daqiqalik so'rov bo'lishi mumkin va primary bundan bexabar. VACUUM o'chirishni WAL'ga yozadi, WAL standby'ga keladi va endi standby ikki yo'ldan birini tanlashi kerak: replay'ni kutdirish yoki so'rovni bekor qilish.

```mermaid
flowchart TD
    A["Primary: VACUUM qatorlarni o'chiradi"] --> B["WAL: cleanup yozuvi, snapshotConflictHorizon"]
    B --> C["Standby: startup jarayoni yozuvni qo'llamoqchi"]
    C --> D{"Standby'da snapshot'i horizon'dan eski so'rov bormi?"}
    D -- "yo'q" --> E["yozuv darhol qo'llanadi"]
    D -- "ha" --> F["replay kutadi, delay hisoblanadi"]
    F --> G{"so'rov delay ichida tugadimi?"}
    G -- "ha" --> E
    G -- "yo'q" --> H["so'rov bekor: conflict with recovery"]
    H --> E
```

### Konflikt turlari

Hujjat standby so'rovlariga ta'sir qiladigan beshta hodisani sanaydi:

- primary'da olingan Access Exclusive qulflar (`LOCK`, ko'p DDL) standby'dagi shu jadvalga murojaat bilan to'qnashadi;
- tablespace'ni o'chirish standby'da uni vaqtinchalik fayllar uchun ishlatayotgan so'rovlar bilan;
- bazani o'chirish (`DROP DATABASE`) shu bazaga ulangan standby sessiyalari bilan;
- VACUUM cleanup yozuvi snapshot'i o'chiriladigan qatorlarni ko'ra oladigan so'rovlar bilan (eng keng tarqalgani);
- cleanup yozuvi ko'rinishidan qat'i nazar maqsad sahifaga murojaat qilayotgan so'rovlar bilan (buffer pin konflikti).

Primary'da bunday hodisalar shunchaki kutishga olib keladi. Standby'da tanlov yo'q: WAL'ga yozilgan o'zgarish allaqachon sodir bo'lgan. Konflikt hal bo'lmasa so'rov bekor qilinadi. Ko'p hollarda bu bekor qilish xatosi: `canceling statement due to conflict with recovery`; `DETAIL` sababni aytadi, masalan `User query might have needed to see row versions that must be removed`. Xatoning SQLSTATE kodi `40001` (serialization failure), ya'ni so'rovni yangi tranzaksiyada qayta urinish mumkin. `DROP DATABASE` konfliktida esa butun sessiya uziladi (`terminating connection due to conflict with recovery`). Hujjatga ko'ra konflikt idle tranzaksiya ushlab turgan qulf bo'yicha bo'lsa, sessiya ham to'xtatiladi.

## Chuqurroq: delay, horizon va feedback

### Kechikish parametrlari

`max_standby_streaming_delay` (default 30 soniya) standby streaming orqali WAL olayotganda qo'llanadi, `max_standby_archive_delay` (default 30 soniya) esa arxivdan o'qiganda (asosan boshlang'ich recovery va orqada qolgan standby'ni yetkazishda). Ikkalasi uchun `-1` cheksiz kutish. Muhim nozik joy: parametr so'rovning maksimal davomiyligi emas. Hujjat uni WAL standby'ga qabul qilingan paytdan boshlab hisoblanadigan chegara deb ta'riflaydi: bitta so'rov replay'ni uzoq ushlab tursa, undan keyingi konfliktli so'rovlar uchun grace period ancha qisqa qoladi. Hujjatga ko'ra tez yangilanadigan jadvallarda cheklangan delay amalda `statement_timeout`ga o'xshab ishlaydi.

HA uchun mo'ljallangan standby'da delay'ni qisqa (hatto nol) qo'yish tavsiya qilinadi, chunki replika primary'dan uzoq orqada qolmasligi kerak. Hisobot standby'ida esa soatlab yoki `-1` qabul qilinadi, lekin bu replay lag demakdir: standby yangi commit'larni ko'rmay turadi (82-darsdagi `replay_lag`).

### snapshotConflictHorizon

Konfliktning aniq mexanizmi WAL yozuvida ko'rinadi. Heap'ni tozalaydigan yozuvlar (`PRUNE_VACUUM_SCAN`, `PRUNE_VACUUM_CLEANUP`, `PRUNE_ON_ACCESS`) o'z tavsifida `snapshotConflictHorizon` maydonini olib yuradi: bu o'chirilgan qator versiyalarini yaratgan eng yangi tranzaksiya ID'si. Standby'da snapshot'i shu ID'dan eski bo'lgan hamma so'rov o'chiriladigan versiyalarni hali ko'rishi mumkin, demak yozuv bilan to'qnashadi. Snapshot'i yangiroq so'rovlar esa bu versiyalarni hech qachon ko'rmaydi va ta'sirlanmaydi. Laboratoriyada shuni o'z ko'zimiz bilan ko'ramiz (`pg_walinspect`, 74-dars).

Yana bir konflikt manbai kamroq ma'lum. Index-only scan (41-dars) visibility map bilan kelishgan snapshot talab qiladi. Shuning uchun VACUUM sahifani all-visible deb belgilaganda standby'dagi biror so'rovga ko'rinmaydigan qator bo'lsa, konflikt kerak bo'ladi. Hujjatga ko'ra o'chiriladigan qatori yo'q jadvalda ham VACUUM konflikt keltirishi mumkin.

### Konfliktni sanash

Standby'dagi `pg_stat_database_conflicts` view'i har baza uchun bekor qilingan so'rovlarni sabab bo'yicha sanaydi: `confl_tablespace`, `confl_lock`, `confl_snapshot`, `confl_bufferpin`, `confl_deadlock`, `confl_active_logicalslot`. Bu view faqat standby'da ma'lumot beradi, chunki konfliktlar primary'da sodir bo'lmaydi. `pg_stat_database`da yig'ma statistika ham bor. Qaysi sabab ko'p bo'lsa shu yo'nalishda sozlash kerak: `confl_snapshot` ko'p bo'lsa cleanup konflikti (feedback yoki delay), `confl_lock` Access Exclusive qulf, `confl_bufferpin` esa buffer pin konflikti. `log_recovery_conflict_waits` (default off) yoqilsa, replay `deadlock_timeout`dan uzoq kutganda log yoziladi.

### hot_standby_feedback

Hujjat konfliktdan chiqishning birinchi yo'lini aytadi: `hot_standby_feedback`. Standby primary'ga o'zining eng eski xmin'ini yuboradi va VACUUM shu gorizontdan keyin o'chirilgan qatorlarni olib tashlay olmaydi, shuning uchun cleanup konfliktlari bo'lmaydi. Default off. Xabarlar `wal_receiver_status_interval`dan (default 10 soniya) tez-tez yuborilmaydi. Cascading zanjirda feedback yuqoriga uzatiladi va primary'ga yetadi.

Narxi: primary'da dead tuple'larni tozalash standby so'rovlari tugaguncha kechikadi. Hujjat holat standby so'rovlari primary'ning o'zida ishlaganidan yomonroq bo'lmasligini aytadi, lekin bu ham bloat ekanini inkor qilmaydi (33 va 28-darslar). Ikkita nozik joy bor. Birinchisi: feedback o'zi uzilish paytida himoya bermaydi. Physical slot (83-dars) bilan birga ishlatilsa, slot xmin'ni saqlaydi va standby qaytguncha ham qatorlar o'chmaydi. Ikkinchisi: standby soati oldinga yoki orqaga surilsa, feedback intervalga yuborilmasligi mumkin, bu esa primary'da dead qatorlarni uzoq o'chirmaslikka olib kelishi mumkin. `recovery_min_apply_delay` bilan birga ishlatilsa feedback ham kechikadi.

### Chegaralar va ishga tushish

Hot standby ulanishlarni recovery izchil holatga yetgandan keyingina qabul qiladi, shundan oldin ulanish rad etiladi; log'da `consistent recovery state reached` va `database system is ready to accept read-only connections` ko'rinadi. 64 tadan ko'p subtransaction'li uzoq yozuv tranzaksiyasi bo'lsa (25-dars), standby ulanishlari shu tranzaksiya tugaguncha kechikadi. Serializable izolyatsiya standby'da hozircha mavjud emas (24-dars). Tranzaksiya status hint bit'lari WAL'ga yozilmaydi, shuning uchun standby faqat o'qish bo'lsa ham diskka yozadi. Standby'da `SHOW in_hot_standby` rejimni ko'rsatadi, PostgreSQL 19'da `psql` prompti ham `%i` belgisi bilan buni ko'rsata oladi.

## Misol: horizon'ni WAL'da ko'rish va konflikt qoidasini yozish

Laboratoriyada standby yo'q, lekin konfliktning primary tomonidagi sababini ko'rish mumkin: VACUUM yozgan WAL yozuvi. Avval sozlamalar va rejim.

```pg run
select name, setting, unit
from pg_settings
where name in ('hot_standby', 'hot_standby_feedback', 'max_standby_streaming_delay',
               'max_standby_archive_delay', 'wal_receiver_status_interval', 'log_recovery_conflict_waits')
order by name;

select current_setting('in_hot_standby') as in_hot_standby,
       current_setting('transaction_read_only') as transaction_read_only;

select datname, confl_tablespace, confl_lock, confl_snapshot, confl_bufferpin, confl_deadlock
from pg_stat_database_conflicts
where datname = current_database();
```

```text
 name                         | setting | unit
------------------------------+---------+------
 hot_standby                  | on      | NULL
 hot_standby_feedback         | off     | NULL
 log_recovery_conflict_waits  | off     | NULL
 max_standby_archive_delay    | 30000   | ms
 max_standby_streaming_delay  | 30000   | ms
 wal_receiver_status_interval | 10      | s
(6 rows)

 in_hot_standby | transaction_read_only
----------------+-----------------------
 off            | off
(1 row)

 datname  | confl_tablespace | confl_lock | confl_snapshot | confl_bufferpin | confl_deadlock
----------+------------------+------------+----------------+-----------------+----------------
 postgres | 0                | 0          | 0              | 0               | 0
(1 row)
```

Qiymatlar hujjatdagi default'lar: `hot_standby` yoqiq, `hot_standby_feedback` o'chiq, ikkala delay 30000 ms, `wal_receiver_status_interval` 10 s, `log_recovery_conflict_waits` o'chiq. Bu server standby emas (`in_hot_standby = off`, `transaction_read_only = off`), shuning uchun hisoblagichlar nol: konflikt sodir bo'lmagan. Endi VACUUM nima yozishini ko'ramiz. Jadvaldan 500 qatorni o'chiramiz (o'chiruvchi tranzaksiya ID'sini eslab qolamiz), VACUUM qilamiz va WAL yozuvlarini `pg_walinspect`bilan o'qiymiz. `checkpoint` WAL'ni diskka flush qiladi, shundan keyin yozuvlar o'qiladi.

```pg run
create extension pg_walinspect;

create table orders (id int primary key, status text);
insert into orders select g, 'new' from generate_series(1, 1000) g;

begin;
delete from orders where id <= 500;
create table delete_xact as select pg_current_xact_id()::text::bigint as xid;
commit;

create table wal_mark as select pg_current_wal_insert_lsn() as start_lsn;
vacuum orders;
checkpoint;

select r.record_type,
       substring(r.description from 'snapshotConflictHorizon: (\d+)')::bigint = (select xid from delete_xact) as horizon_is_delete_xid,
       substring(r.description from 'isCatalogRel: (\w)') as is_catalog,
       substring(r.description from 'ndead: (\d+)')::int as ndead
from pg_get_wal_records_info((select start_lsn from wal_mark), pg_current_wal_insert_lsn()) r
where r.record_type = 'PRUNE_VACUUM_SCAN'
  and r.description ~ 'ndead: [1-9]'
order by r.start_lsn;
```

```text
 record_type       | horizon_is_delete_xid | is_catalog | ndead
-------------------+-----------------------+------------+-------
 PRUNE_VACUUM_SCAN | t                     | F          | 226
 PRUNE_VACUUM_SCAN | t                     | F          | 226
 PRUNE_VACUUM_SCAN | t                     | F          | 48
(3 rows)
```

Uch `PRUNE_VACUUM_SCAN` yozuvi: har biri bitta sahifa guruhini tozalagan (`ndead` 226, 226 va 48, jami 500 ta o'chirilgan qator). `horizon_is_delete_xid = t`: yozuvdagi `snapshotConflictHorizon` aynan o'chiruvchi tranzaksiya ID'siga teng. Demak standby'da snapshot'i shu ID'dan eski bo'lgan har bir so'rov bu yozuv bilan to'qnashadi. `isCatalogRel = F` esa bu oddiy jadval yozuvi: katalog jadvali bo'lganda logical slot'lar ham konfliktga tushar edi (`confl_active_logicalslot`, 83-dars). Aynan shu maydon bo'yicha standby qaror qabul qiladi.

### Mashq: konflikt qoidasi modeli

Konflikt qoidasini SQL'da yozamiz. Starter to'rt so'rov va ikki yozuvni yaratadi, lekin `conflict_report` view'i faqat `snapshot_xmin <= horizon` shartiga qaraydi, hammasini bekor qiladi va replay kechikishini hisoblamaydi.

```pg run
create table cfg (delay_s int);
insert into cfg values (30);

create table standby_query (id text, snapshot_xmin int, started_s int, finished_s int);
insert into standby_query values
  ('q1', 100, 0, 20),
  ('q2', 100, 0, 120),
  ('q3', 200, 0, 120),
  ('q4', 300, 50, 55);

create table wal_event (id text, received_s int, horizon int);
insert into wal_event values
  ('e1', 10, 105),
  ('e2', 100, 250);

create view conflict_report as
select q.id,
       exists (select 1 from wal_event e where q.snapshot_xmin <= e.horizon) as conflicts,
       exists (select 1 from wal_event e where q.snapshot_xmin <= e.horizon) as cancelled,
       0 as replay_delay_s
from standby_query q;

select * from conflict_report order by id;
```

```pg test
select 'view har so''rov uchun bitta qator beradi' as test,
       (select count(*) from conflict_report) = 4 and (select count(distinct id) from conflict_report) = 4 as ok;
select 'q1: to''qnashadi, bekor qilinmaydi, replay 10 s kutadi' as test,
       (select conflicts and not cancelled and replay_delay_s = 10 from conflict_report where id = 'q1') as ok;
select 'q2: to''qnashadi va bekor qilinadi, replay 30 s kutadi' as test,
       (select conflicts and cancelled and replay_delay_s = 30 from conflict_report where id = 'q2') as ok;
select 'q3: ikkinchi yozuv bilan to''qnashadi, 20 s kutadi, bekor qilinmaydi' as test,
       (select conflicts and not cancelled and replay_delay_s = 20 from conflict_report where id = 'q3') as ok;
select 'q4: yozuv kelganda ishlamayotgan, to''qnashuv yo''q' as test,
       (select not conflicts and not cancelled and replay_delay_s = 0 from conflict_report where id = 'q4') as ok;
```

## Qachon qo'llamaslik kerak

- `hot_standby_feedback`ni "xatolarni o'chirish" tugmasi deb o'ylamang. U konfliktni primary'dagi bloatga almashtiradi. Uzoq ishlaydigan hisobot standby'i bilan feedback birga bo'lsa, primary'dagi tez yangilanadigan jadvallar `VACUUM`siz o'sadi (29 va 33-darslar). Qaror: feedback faqat qisqa so'rovlar uchun yoki bloat'ni kuzatish sharti bilan.
- `max_standby_streaming_delay = -1` ni HA standby'ida qo'ymang. Replay'ni cheksiz kutish lag'ni cheksiz o'stiradi va failover paytida yo'qotish va tiklanish vaqtini oshiradi. Hisobot standby'ida esa ruxsat etiladi, lekin shunda standby failover nomzodi bo'lmasligi kerak.
- Bir standby'ni ham HA, ham analitika uchun ishlatmang, ikkala talab teskari. Ajratilgan hisobot replikasi eng toza yechim.
- Konfliktni "bug" deb qabul qilmang. `40001` kodli xato retry qilinadigan holat: ilova so'rovni qayta urinishi (yangi tranzaksiya) kerak va hisobot ishlari uchun uzoq so'rovlarni bo'laklarga bo'lish yaxshi.
- Standby'da konflikt bo'lmasa ham so'rov sekin bo'lishi mumkin: hint bit'lar yozish, katta saralash fayllari va replay bilan I/O raqobati. "Faqat o'qish" diskka yozmaydi degani emas.
- `pg_stat_database_conflicts` ni primary'da qidirmang: u faqat standby'da to'ldiriladi.

## Production'da

- Standby'da `pg_stat_database_conflicts` hisoblagichlarining o'sishini sabab bo'yicha kuzating; `confl_snapshot` ko'p bo'lsa feedback yoki delay masalasi, `confl_lock` bo'lsa primary'dagi DDL va `LOCK` (70-dars, migratsiyalar).
- Primary'da `pg_stat_replication.backend_xmin` (slotsiz feedback) yoki `pg_replication_slots.xmin` (slotli): bu qiymatning yoshi (`age`) VACUUM'ni kim ushlab turganini ko'rsatadi. Eski xmin bloat belgisi (28-dars).
- `pg_stat_replication.replay_lag` va 82-darsdagi gap'lar: katta delay lag'ni oshirgan-oshirmaganini tekshiring.
- Standby'dagi uzoq so'rovlarni `statement_timeout` bilan cheklang: u bilan ham primary VACUUM kechikishi chegaralanadi.
- Parametrlar tengligini unutmang: standby'da `max_connections` va boshqa shared-memory parametrlari primary'dan kichik bo'lmasin (82-dars).
- Failover'dan oldin standby'da `hot_standby_feedback` yoqilgan bo'lsa, promote'dan keyin u ma'nosiz bo'ladi; yangi standby'lar uchun qayta sozlang.
- Hisobot va BI so'rovlari uchun alohida standby ajrating va uni sinxron ro'yxatga kiritmang. U yerda uzun delay yoki `hot_standby_feedback` xavfsiz, chunki primary'ning bloat'i va failover tezligi shu standby'ga bog'liq emas. Bunday standby'ni monitoring'da ham alohida belgilang, aks holda uning replay lag'i HA standby'ning lag'i bilan aralashib ketadi.
- Konflikt xabarini ilova darajasida qayta urinish bilan hal qiling: SQLSTATE 40001 (`serialization_failure`) bilan bekor qilingan so'rovni ilova bir marta qayta yuborishi mumkin. Qayta urinish cheklanmagan bo'lsa, u bir xil konfliktni takrorlab standby'ni yuklaydi.

## Xulosa

- Primary standby'dagi so'rovlarni bilmaydi: VACUUM o'chirgan qator versiyasini standby'dagi snapshot hali ko'rishi mumkin. Standby WAL'ni qo'llashi shart, shuning uchun replay'ni kutdiradi, so'ng so'rovni bekor qiladi.
- Cleanup WAL yozuvi `snapshotConflictHorizon` bilan keladi: snapshot'i undan eski so'rovlar to'qnashadi. Index-only scan uchun visibility map ham konflikt manbai.
- `max_standby_streaming_delay` va `max_standby_archive_delay` (default 30 s, `-1` cheksiz) WAL standby'ga kelgan paytdan hisoblanadigan chegara; so'rov davomiyligi chegarasi emas.
- Xato `conflict with recovery`, SQLSTATE `40001`: qayta urinish mumkin. `pg_stat_database_conflicts` standby'da sababni ko'rsatadi.
- `hot_standby_feedback` konfliktni o'chiradi, lekin VACUUM'ni kechiktirib primary'da bloat keltiradi; physical slot bilan birga ishlatiladi.
- Keyingi dars: standby'ni promote qilish, failover vositalari va split-brain xavfi.
