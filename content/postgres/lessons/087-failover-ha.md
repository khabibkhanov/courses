---
n: 87
slug: failover-ha
title: "Failover va HA: Patroni va split-brain"
summary: "PostgreSQL o'zi failure detection qilmaydi: promote qilish, eski primary'ni to'xtatish va mijozlarni yangi primary'ga yo'naltirish tashqi vosita ishi. Failover va switchover farqi, nomzod tanlash (eng ilg'or WAL, sinxron holat), split-brain va fencing (STONITH, witness), pg_rewind, libpq target_session_attrs, Patroni va DCS leader lock g'oyasi. Laboratoriyada timeline va pg_promote xatosini ko'ramiz, mashqda nomzod tanlash va yo'qotilgan WAL hajmini hisoblaymiz."
duration: 60
sources:
  - id: patroni
    note: "Patroni g'oyasi umumiy ko'rinishda: DCS'dagi leader kaliti, avtomatik failover va switchover, sinxron rejim. Offline tekshirib bo'lmadi: aniq parametr nomlari va qiymatlari darsda keltirilmaydi"
  - id: pg-ha
    note: "high-availability.sgml: failover tushunchasi, PostgreSQL failure detection bermasligi, STONITH va witness server, standby'ni promote qilish (pg_ctl promote, pg_promote), promote paytida ProcSignalBarrier va tcp_user_timeout; ref/pg_rewind.sgml; libpq.sgml'dagi target_session_attrs"
  - id: ddia
    note: "Leader election, split-brain va fencing g'oyalari taqsimlangan tizimlar nuqtai nazaridan, fon sifatida; PostgreSQL xulq-atvori hujjat bilan tekshirilgan"
quiz:
  - q: "Primary'ga tarmoq orqali ulanib bo'lmayapti, lekin u ishlayapti va mijozlarning bir qismi unga yozayapti. Avtomatik vosita standby'ni primary qilib ko'tardi. Bu holat qanday ataladi va nima xavfli?"
    options:
      - "Switchover: rejalashtirilgan va kutilgan o'tkazish, unda xavf yo'q"
      - "Replication lag: ma'lumot biroz kechikadi, lekin hech narsa yo'qolmaydi"
      - "Recovery conflict: yangi primary'dagi eski standby so'rovlari bekor bo'ladi"
      - "Split-brain: ikki primary ikki xil yozuv tarixini yaratadi"
    answer: 3
    explain: "Ikki primary bir vaqtda yozuv qabul qilsa, ikki bo'linadigan tarix hosil bo'ladi va keyin ularni birlashtirib bo'lmaydi. Himoya: eski primary'ni ishonchli to'xtatish (fencing, STONITH) va faqat bitta primary'ni tan olish (DCS'dagi leader lock, witness)."
  - q: "Failover paytida nomzod standby'ni tanlashda birinchi mezon qaysi?"
    options:
      - "Eng ko'p CPU va RAM'ga ega server: u yukni yaxshiroq ko'taradi"
      - "Eng ilg'or WAL pozitsiyasi: eng katta flush qilingan LSN"
      - "Ro'yxatdagi birinchi standby, uning LSN'i ortda bo'lsa ham"
      - "Eng oxirgi qo'shilgan standby: uning base backup'i eng yangi"
    answer: 1
    explain: "Standby qancha WAL olgan bo'lsa, promote'dan keyin shuncha tranzaksiya saqlanadi. Eng ilg'or LSN'li standby'ni tanlash yo'qotishni kamaytiradi; sinxron standby'ning LSN'i kafolatlangan commit'larni qamrab oladi. Boshqa standby'lar keyin yangi primary'ga qayta ulanadi."
  - q: "Eski primary tiklandi va uning WAL'ida yangi primary'da yo'q yozuvlar bor (timeline'lar ajralgan). Uni standby sifatida qaytarish uchun hujjat nimani taklif qiladi?"
    options:
      - "`pg_rewind`: ajralgan nuqtadan keyin o'zgargan bloklarni yangi primary'dan oladi"
      - "Shunchaki `standby.signal` yaratib ishga tushirish: ortiqcha WAL o'zi bekor bo'ladi"
      - "`pg_dump` bilan yangi primary'dan dump olib, eski klaster ustiga yuklash"
      - "Hech narsa: eski primary ulanganda yangi timeline'ga avtomatik moslashadi"
    answer: 0
    explain: "pg_rewind ajralish nuqtasini timeline tarixidan topadi va butun klasterni qayta nusxalash o'rniga faqat o'zgargan bloklarni oladi. Talab: target serverda wal_log_hints yoqilgan yoki data checksums yoqilgan (default), full_page_writes yoqilgan. Bo'lmasa standby'ni noldan qayta yaratish kerak."
  - q: "Mijoz ilovasi libpq bilan ulanadi: host=a,b,c target_session_attrs=read-write. Failover'dan keyin bu nimani beradi?"
    options:
      - "Doim ro'yxatdagi birinchi host'ga ulanadi va u primary bo'lmasa, xato qaytaradi"
      - "Faqat standby'larni tanlaydi, chunki o'qish yukini shu tarzda taqsimlaydi"
      - "Hostlarni tartib bilan sinab, yozuv qabul qiladigan birinchi serverga ulanadi"
      - "Ulanmaydi: bu parametr replikatsiya ulanishlari uchungina mo'ljallangan"
    answer: 2
    explain: "read-write rejimi serverning hot standby emasligini va default_transaction_read_only o'chiqligini talab qiladi. Libpq hostlarni tartib bilan sinaydi, shuning uchun failover'dan keyin ilova avtomatik yangi primary'ni topadi (DNS yoki VIP o'zgartirishsiz)."
  - q: "Patroni kabi vositalarda ikki server bir vaqtda primary bo'lib qolmasligining asosiy g'oyasi qaysi?"
    options:
      - "Primary'ni DCS'dagi muddatli leader kaliti belgilaydi, usiz node pasayadi"
      - "Standby'lar primary'ga har soniya ping yuboradi va javob kelmasa darhol ko'tariladi"
      - "Hamma server yozuv qabul qiladi, ziddiyatlar esa keyin timestamp bo'yicha hal bo'ladi"
      - "Operator primary almashganini kuzatib, DNS yozuvini har safar qo'lda o'zgartiradi"
    answer: 0
    explain: "G'oya: faqat DCS'da leader kalitini ushlab turgan node primary bo'lishi mumkin; kalit muddatli (TTL) va yangilab turilishi kerak. DCS bilan aloqani yo'qotgan primary o'zini standby rejimiga o'tkazadi. Bu Patroni haqidagi umumiy tavsif; aniq parametrlar vositaning hujjatida."
  - q: "Switchover va failover o'rtasidagi asosiy farq nima?"
    options:
      - "Farq yo'q: ikkalasi ham bitta standby'ni promote qiladigan aynan bir xil amal"
      - "Switchover monitoring tomonidan avtomatik, failover esa doim qo'lda bajariladi"
      - "Switchover rejalashtirilgan, failover esa primary yiqilganda bajariladi"
      - "Switchover logical replikatsiyada, failover esa fizik replikatsiyada bo'ladi"
    answer: 2
    explain: "Rejalashtirilgan o'tkazishda primary toza to'xtaydi, standby barcha WAL'ni oladi va yo'qotish bo'lmaydi. Failover'da primary kutilmaganda yo'qoladi: asinxron replikatsiyada standby'ga yetmagan commit'lar yo'qoladi; sinxron replikatsiya (84-dars) buni kamaytiradi."
task:
  title: "Failover nomzodini tanlash"
  prompt: |
    Starter `node` jadvalini yaratadi: eski primary `p1` (monitoring ko'rgan oxirgi `flushed_lsn`), to'rtta standby va ularning qabul qilingan LSN'i, sinxron holati va `priority`. Ulanib bo'lmaydigan node'larda `reachable = false`. `failover_plan` view'i hozir noto'g'ri nomzod tanlaydi va yo'qotishni hisoblamaydi. View'ni yozing: bitta qator va ustunlar:

    - `candidate`: nomzod standby nomi. Faqat ulanadigan (`reachable`) standby'lar ichidan eng katta `flushed_lsn`li; LSN teng bo'lsa `priority` kichigi;
    - `lost_bytes`: eski primary'ning `flushed_lsn`i bilan nomzodning `flushed_lsn`i farqi baytlarda (`pg_wal_lsn_diff`); manfiy bo'lmasin;
    - `rewind_needed` (boolean): eski primary'da nomzodda yo'q WAL bo'lsa `true` (eski primary'ni qaytarish uchun `pg_rewind` kerak).
  lang: sql
  starter: |
    create table node (
      name text primary key,
      role text not null,
      reachable boolean not null,
      flushed_lsn pg_lsn not null,
      sync_state text,
      priority int
    );
    insert into node values
      ('p1', 'primary', false, '0/5000200', null, null),
      ('s1', 'standby', true,  '0/50001C0', 'async', 3),
      ('s2', 'standby', true,  '0/50001C0', 'sync', 1),
      ('s3', 'standby', true,  '0/5000180', 'potential', 2),
      ('s4', 'standby', false, '0/5000300', 'async', 4);

    create view failover_plan as
    select name as candidate,
           0::numeric as lost_bytes,
           false as rewind_needed
    from node
    where role = 'standby'
    order by flushed_lsn desc
    limit 1;

    select * from failover_plan;
  solution: |
    create table node (
      name text primary key,
      role text not null,
      reachable boolean not null,
      flushed_lsn pg_lsn not null,
      sync_state text,
      priority int
    );
    insert into node values
      ('p1', 'primary', false, '0/5000200', null, null),
      ('s1', 'standby', true,  '0/50001C0', 'async', 3),
      ('s2', 'standby', true,  '0/50001C0', 'sync', 1),
      ('s3', 'standby', true,  '0/5000180', 'potential', 2),
      ('s4', 'standby', false, '0/5000300', 'async', 4);

    create view failover_plan as
    with old as (
      select flushed_lsn from node where role = 'primary'
    ),
    best as (
      select name, flushed_lsn
      from node
      where role = 'standby' and reachable
      order by flushed_lsn desc, priority
      limit 1
    )
    select b.name as candidate,
           greatest(pg_wal_lsn_diff(o.flushed_lsn, b.flushed_lsn), 0) as lost_bytes,
           o.flushed_lsn > b.flushed_lsn as rewind_needed
    from best b cross join old o;

    select * from failover_plan;
  solutionNotes: |
    - `pg_lsn` tipi tartiblanadi (`order by flushed_lsn desc`) va `pg_wal_lsn_diff(a, b)` baytlardagi farqni `numeric` sifatida beradi. LSN'ni matn sifatida solishtirmang: `0/9` matn tartibida `0/10` dan katta bo'lib chiqadi.
    - Ulanib bo'lmaydigan `s4` LSN'i eng katta bo'lsa ham nomzod emas: uni promote qilib bo'lmaydi. Bunday node'ni keyin `pg_rewind` yoki qayta yaratish bilan qaytarish kerak.
    - Tie-break: `s1` va `s2` LSN'i teng, `priority` kichigi (`s2`, sinxron) yutadi. Real vositalarda sinxron standby odatda afzal ko'riladi, chunki u kafolatlangan commit'larni to'liq qamraydi.
    - `lost_bytes > 0` bo'lsa eski primary'da yangi primary'ga yetmagan commit'lar bor. Asinxron replikatsiyada bu kutilgan narx; sinxron standby bo'lsa yo'qotish nolga yaqin (84-dars).
  checklist:
    - "view bitta qator beradi"
    - "ulanib bo'lmaydigan node nomzod bo'lmaydi"
    - "LSN teng bo'lsa priority kichigi tanlanadi"
    - "lost_bytes pg_wal_lsn_diff bilan hisoblanadi va manfiy emas"
    - "rewind_needed eski primary oldinda bo'lsa true"
---

## Muammo

Primary ertalab soat uchda yiqildi. Standby tirik, WAL deyarli hammasini olgan. Endi kimdir buyruq berishi kerak: standby'ni promote qilish, eski primary'ni boshqa hech narsa yozmaydigan holatga keltirish, ilovalarni yangi manzilga yo'naltirish. Qo'lda bu o'n daqiqa va xato ehtimoli ko'p. Avtomatlashtirsangiz, yangi xavf paydo bo'ladi: eski primary aslida o'chmagan, faqat tarmoq uzilgan bo'lsa, ikkita server o'zini primary deb biladi.

PostgreSQL'ning o'zi bu muammolarni hal qilmaydi. Hujjat ochiq aytadi: PostgreSQL primary'dagi nosozlikni aniqlaydigan va standby'ga xabar beradigan tizim dasturini taqdim etmaydi. Shunday vositalar ko'p va ular IP manzilni ko'chirish kabi operatsion tizim imkoniyatlari bilan yaxshi integratsiyalangan. Bu dars PostgreSQL beradigan qismni (promote, timeline, `pg_rewind`, libpq) va tashqi vositaning vazifasini (aniqlash, saylov, fencing) ajratadi.

## Asosiy g'oya

HA tizimi to'rt savolga javob berishi kerak.

1. **Primary yiqildimi?** Tashqi monitoring yoki heartbeat hal qiladi. Uzilgan tarmoq bilan o'lgan server farqlanmaydi: bu eng qiyin qism.
2. **Kim yangi primary bo'ladi?** Nomzod tanlash: eng ilg'or WAL'li standby (82-darsdagi `flush` pozitsiyasi), sinxron standby bo'lsa u afzal (84-dars).
3. **Eski primary qanday to'xtatiladi?** Aks holda split-brain. Hujjat bu uchun STONITH (Shoot The Other Node In The Head) nomini keltiradi: eski primary qaytganda u endi primary emasligini unga ishonchli bildirish kerak, aks holda ikkala tizim o'zini primary deb biladi, bu chalkashlik va oxir-oqibat ma'lumot yo'qotilishiga olib keladi. Ikki serverli sxemada noto'g'ri failoverning ayrim holatlarini uchinchi tizim, ya'ni witness server, oldini oladi; hujjat uning murakkabligi puxta sozlash va sinovsiz oqlanmasligi mumkinligini ham eslatadi.
4. **Mijozlar yangi primary'ni qanday topadi?** VIP, DNS, proksi yoki libpq'ning o'zi.

```mermaid
flowchart TD
    A["Primary javob bermayapti"] --> B{"Haqiqatan yiqildimi?"}
    B -- "noaniq" --> C["fencing: eski primary'ni ishonchli to'xtatish"]
    B -- "ha" --> D["nomzod tanlash: eng ilg'or LSN"]
    C --> D
    D --> E["promote: pg_ctl promote yoki pg_promote()"]
    E --> F["yangi timeline boshlanadi"]
    F --> G["boshqa standby'lar yangi primary'ga ulanadi"]
    F --> H["eski primary: pg_rewind yoki qayta yaratish"]
    F --> I["mijozlar: yangi primary'ni topadi"]
```

### Failover va switchover

**Switchover** rejalashtirilgan o'tkazish: primary toza to'xtatiladi, standby barcha WAL'ni oladi, so'ng promote qilinadi. Ma'lumot yo'qolmaydi, eski primary tezda standby bo'lib qaytadi. **Failover** esa primary kutilmaganda yo'qolganda bajariladi. Asinxron replikatsiyada standby'ga yetmagan commit'lar yo'qoladi; yo'qotish hajmi promote paytidagi replikatsiya lag'iga teng (82-dars). Sinxron replikatsiya (84-dars) bu xavfni kamaytiradi, lekin primary yiqilganda commit'larni muzlatib mavjudlikni qurbon qiladi.

## Chuqurroq: promote, timeline, pg_rewind va mijoz

### Promote va timeline

Standby promote qilinishi uchun `pg_ctl promote` ishga tushiriladi yoki `pg_promote()` chaqiriladi. Promote'da yangi **timeline** boshlanadi: WAL tarixi ikkiga ajraladi va shu paytdan boshlab har bir server o'z tarmog'iga ega. Timeline raqami `pg_control_checkpoint()` dagi `timeline_id` bilan ko'rinadi. Boshqa standby'lar yangi primary'ga ulansa, `recovery_target_timeline` default qiymati `latest` bo'lgani uchun ular yangi timeline'ga o'tadi (74-darsda timeline va WAL arxivi batafsil).

Hujjatdagi bitta nozik holat: standby'da `wal_level = replica` bo'lib, tugagan recovery'da yaroqli logical slot bo'lsa (masalan, primary'dan sinxronlangan failover slot, 83-dars), promote har bir jarayon logical decoding ma'lumotini WAL'ga qo'shish sozlamasini yangilashini kutadi. Mijozga yozish blokida qolgan backend buni qila olmaydi va promote kutib turadi; startup jarayoni har 5 soniyada `still waiting for backend ... ProcSignalBarrier` xabarini yozadi. Chora: shu backend'ga `pg_terminate_backend()` yoki mijoz ulanishini yopish. Oldindan `tcp_user_timeout` ni sozlab, bunday kutishni chegaralash tavsiya etiladi.

### Eski primary'ni qaytarish: pg_rewind

Eski primary tiklanganda uning WAL'ida yangi primary'da yo'q yozuvlar bo'lishi mumkin: timeline'lar ajralgan. Uni standby qilish uchun butun klasterni qayta nusxalash mumkin, lekin katta bazada bu soatlar oladi. `pg_rewind` timeline tarixlaridan ajralish nuqtasini topadi va faqat shundan keyin o'zgargan bloklarni yangi primary'dan nusxalaydi. Ajralishdan keyingi eski primary WAL'i yo'qoladi: bu qaytarib bo'lmaydigan yo'qotish, shuning uchun nusxa avval olinadi. Talab: target serverda `wal_log_hints` yoqilgan yoki klaster data checksums bilan yaratilgan (default), `full_page_writes` yoqilgan. Rewind'dan keyin target ishga tushganda archive recovery rejimida yangi primary'ning WAL'ini qo'llaydi; kerakli WAL manbada qolmagan bo'lsa `restore_command` va `recovery.signal` kerak bo'ladi.

### Mijoz tomoni: libpq

libpq bir nechta host qabul qiladi va `target_session_attrs` bilan mos serverni tanlaydi: `read-write` yozuv qabul qiladigan (hot standby emas va `default_transaction_read_only = off`) server, `primary` hot standby bo'lmagan server, `standby` hot standby, `prefer-standby` avval standby'ni qidiradi. Bu failover'dan keyin ilovani qayta sozlamasdan yangi primary'ga olib boradi. Ko'p tilli drayverlarda shu g'oya (`targetServerType`) bor, aniq nomi drayverga bog'liq.

```bash
# bir nechta host, yozuv qabul qiladiganini tanlaydi
psql "postgresql://db1:5432,db2:5432,db3:5432/shop?target_session_attrs=read-write"
```

### Nomzodni o'lchash

Nomzod tanlash qarori standby'dagi ikki pozitsiyaga tayanadi: qabul qilingan WAL (`pg_last_wal_receive_lsn()`, walreceiver diskka flush qilgan oxirgi pozitsiya) va qo'llangan WAL (`pg_last_wal_replay_lsn()`, startup jarayoni bajargani). Ularning farqi hali qo'llanmagan, ya'ni promote'dan oldin tugatilishi kerak bo'lgan ish. Promote qabul qilingan WAL'ning hammasini qo'llab bo'lgach yakunlanadi, shuning uchun replay orqada qolgan nomzod ilg'or bo'lsa ham sekinroq ko'tariladi.

```sql
-- har bir standby'da
select pg_is_in_recovery()          as in_recovery,
       pg_last_wal_receive_lsn()    as received,
       pg_last_wal_replay_lsn()     as replayed,
       pg_wal_lsn_diff(pg_last_wal_receive_lsn(), pg_last_wal_replay_lsn()) as pending_bytes;
```

Vosita bu qiymatlarni hamma ulanadigan standby'lardan yig'ib, eng kattasini tanlaydi. Primary yiqilgan bo'lsa, uning oxirgi pozitsiyasi faqat monitoring tarixidan ma'lum, shuning uchun yo'qotish hajmini aniq bilib bo'lmaydi: oxirgi o'lchovdan keyin primary yozgan WAL monitoringda ko'rinmaydi, shuning uchun hisoblangan `lost_bytes` pastki chegara. Mashqdagi `lost_bytes` ham aynan shu ma'noda.

### Switchover tartibi

Rejalashtirilgan o'tkazishda tartib muhim: avval ilovalar yozuvini to'xtatish yoki primary'ni toza to'xtatish (shunda u oxirgi WAL'ni yuborib tugatadi), keyin standby primary'ning oxirgi WAL pozitsiyasigacha qabul qilib va qo'llab bo'lganini tekshirish va faqat undan keyin promote. Eski primary yangi timeline'ni standby sifatida kuzatishi uchun sozlanadi. Vositalar buni bitta buyruq qilib beradi, lekin ichida aynan shu qadamlar bor.

### Aniqlash vaqti: tez yoki to'g'ri

Failure detection'da ikki xato bor: yiqilgan primary'ni kech aniqlash (uzoq to'xtab turish) va tirik primary'ni yiqilgan deb hisoblash (keraksiz failover). Heartbeat timeout'ini qisqartirsangiz birinchi xato kamayadi, ikkinchisi oshadi: bir soniyalik tarmoq to'xtashi yoki uzoq checkpoint to'liq failover'ni boshlab yuborishi mumkin. Har bir keraksiz failover esa o'zi xavf: timeline almashadi, ulanishlar uziladi, eski primary'ni qaytarish kerak. Shuning uchun production'da timeout'lar kerakli to'xtash vaqtidan (RTO) va tarmoqning haqiqiy tebranishidan kelib chiqib tanlanadi va sinov natijalariga qarab belgilanadi.

### Saylov, DCS va Patroni

Split-brain'dan himoya qilishning umumiy g'oyasi taqsimlangan tizimlardagi kabi: "kim primary" degan savolga bitta ishonchli manba javob beradi. Patroni kabi vositalarda bu **DCS** (distributed configuration store: etcd, Consul, ZooKeeper kabi kelishuv tizimi). Primary DCS'da muddatli leader kalitini ushlab turadi va uni muntazam yangilaydi. DCS bilan aloqani yo'qotgan yoki kalitni yangilay olmagan primary o'zini standby rejimiga tushiradi. Kalit muddati tugagach standby'lar saylov o'tkazadi va eng ilg'orini ko'taradi. Qo'shimcha himoya sifatida odatda watchdog ishlatiladi: vosita qotib qolsa, operatsion tizim serverni o'zi qayta ishga tushiradi.

Bu bo'lim Patroni va taqsimlangan tizimlar haqidagi umumiy tavsif; aniq parametr nomlari, standart qiymatlar va buyruqlar (`patronictl` va boshqalar) PostgreSQL hujjatida yo'q va bu darsda tekshirilmagan, vosita hujjatidan oling. Muhim tamoyil, ddia kitobidagi fencing g'oyasi bilan mos: eski rahbar o'zini rahbar deb hisoblab yozishda davom etishi mumkin, shuning uchun himoya tizim ichida (kalit muddati, watchdog) va tashqarida (STONITH) birga ishlaydi.

## Misol: timeline va promote xatosi

Laboratoriya bitta server, shuning uchun haqiqiy failover ko'rsata olmaymiz. Lekin PostgreSQL tomonidagi tayanch holatni o'qiymiz: server hozir recovery'dami, timeline raqami qancha, `pg_rewind` talablari va `tcp_user_timeout` qiymatlari.

```pg run
select pg_is_in_recovery() as in_recovery,
       (select timeline_id from pg_control_checkpoint()) as timeline_id,
       current_setting('default_transaction_read_only') as default_ro,
       current_setting('wal_log_hints') as wal_log_hints,
       current_setting('full_page_writes') as full_page_writes,
       current_setting('data_checksums') as data_checksums,
       current_setting('tcp_user_timeout') as tcp_user_timeout;
```

```text
 in_recovery | timeline_id | default_ro | wal_log_hints | full_page_writes | data_checksums | tcp_user_timeout
-------------+-------------+------------+---------------+------------------+----------------+------------------
 f           | 1           | off        | off           | on               | on             | 0
(1 row)
```

Server primary (`in_recovery = f`), timeline 1, yozuvga ochiq. Bu laboratoriya klasterida `wal_log_hints` o'chiq, lekin data checksums yoqilgan: `pg_rewind` talabi ikkalasidan bittasi bilan bajariladi. `tcp_user_timeout` 0 (OS default): promote'dagi uzoq kutishni chegaralash uchun production'da standby'da sozlanadi. Endi primary'da `pg_promote()` ni chaqiramiz.

```pg run
select pg_promote();
```

```text
ERROR: recovery is not in progress
HINT: Recovery control functions can only be executed during recovery.
```

Xato kutilgan: promote faqat recovery'dagi standby'da ishlaydi. Primary'ni "ko'tarish" mumkin emas va bu himoya: noto'g'ri node'da tasodifan chaqirilgan `pg_promote()` hech narsani buzmaydi. Endi mashq: nomzod tanlash qoidasini SQL'da yozamiz. LSN'larni haqiqiy `pg_lsn` tipida saqlaymiz.

### Mashq: failover nomzodini tanlash

```pg run
create table node (
  name text primary key,
  role text not null,
  reachable boolean not null,
  flushed_lsn pg_lsn not null,
  sync_state text,
  priority int
);
insert into node values
  ('p1', 'primary', false, '0/5000200', null, null),
  ('s1', 'standby', true,  '0/50001C0', 'async', 3),
  ('s2', 'standby', true,  '0/50001C0', 'sync', 1),
  ('s3', 'standby', true,  '0/5000180', 'potential', 2),
  ('s4', 'standby', false, '0/5000300', 'async', 4);

create view failover_plan as
select name as candidate,
       0::numeric as lost_bytes,
       false as rewind_needed
from node
where role = 'standby'
order by flushed_lsn desc
limit 1;

select * from failover_plan;
```

```pg test
select 'view bitta qator beradi' as test,
       (select count(*) from failover_plan) = 1 as ok;
select 'ulanib bo''lmaydigan s4 nomzod emas' as test,
       (select candidate <> 's4' from failover_plan) as ok;
select 'LSN teng bo''lsa priority kichigi: s2' as test,
       (select candidate = 's2' from failover_plan) as ok;
select 'lost_bytes 64 bayt' as test,
       (select lost_bytes = 64 from failover_plan) as ok;
select 'eski primary oldinda: pg_rewind kerak' as test,
       (select rewind_needed from failover_plan) as ok;
```

## Qachon qo'llamaslik kerak

- Avtomatik failover har doim ham kerak emas. Kichik tizimda, kam tushish mumkin bo'lsa, qo'lda promote qilish oddiyroq va xavfsizroq: noto'g'ri sozlangan avtomatika keraksiz failover va split-brain keltiradi.
- Ikki serverli sxemani witness va fencing'siz avtomatlashtirmang: tarmoq uzilishi va server o'chishi farqlanmaydi.
- Asinxron replikatsiyada nol ma'lumot yo'qotish va'dasini bermang: failover'da lag bo'yicha commit'lar yo'qoladi. Nol yo'qotish kerak bo'lsa sinxron replikatsiya (84-dars) va uning mavjudlik narxini qabul qiling.
- Faqat bitta DCS node yoki ikki node'li DCS'ga tayanmang: DCS o'zi nosozlik nuqtasi bo'lib qoladi, kelishuv tizimi toq sonli a'zolarni talab qiladi (taqsimlangan tizimlar umumiy qoidasi).
- Hisobot standby'ini failover nomzodi qilmang: uzoq `max_standby_streaming_delay` bilan WAL qo'llash orqada qoladi, promote esa qolgan WAL qo'llanib bo'lgunicha uzoq davom etishi mumkin (85-dars).

## Production'da

- Failover'ni muntazam sinang: switchover haftalik, failover (primary'ni qasddan o'chirish) chorakda. Sinalmagan HA tizimi ishlamaydi deb hisoblang.
- Failover'dan keyin eski primary'ni avtomatik standby qilishdan oldin nusxa oling: `pg_rewind` ajralishdan keyingi WAL'ni yo'q qiladi. `wal_log_hints` yoki data checksums borligini oldindan tekshiring.
- Mijoz ulanishlari uchun libpq'ning `target_session_attrs` yoki proksi qatlami ishlating; ilova ichida host nomini qattiq yozmang.
- Logical slot'lar va logical replication ishlatilsa, failover'dan oldin `failover = true`, `sync_replication_slots`, `synchronized_standby_slots` sozlamalarini tekshiring: slot standby'da bo'lmasa subscriber'lar ma'lumot yo'qotadi (83, 86-darslar). Promote'dan keyin subscription'ning ulanish satri yangi primary'ga o'zgartiriladi.
- Promote paytida uzoq backend qolsa `pg_terminate_backend()` va standby'da oldindan `tcp_user_timeout`.
- Monitoring: `pg_stat_replication` lag'lari (82-dars), sinxron holat (84-dars) va timeline o'zgarishini ogohlantirishga ulang; kutilmagan timeline sakrashi failover bo'lganini bildiradi.
- Primary'ning o'zi uzoq to'xtab qolishi (masalan, I/O muammosi) heartbeat'ni uzishi mumkin: bu holatni ham sinang, chunki server tirik, lekin vosita uni yiqilgan deb hisoblab failover boshlaydi va fencing aynan shu yerda ishlashi kerak.
- Failover'dan keyin birinchi checkpoint va autovacuum yuklamasini kuzating: yangi primary eski primary'dan farqli keshga ega va dastlab sekinroq javob beradi.
- Vosita (Patroni va shunga o'xshash) versiyasi va konfiguratsiyasini kod sifatida saqlang, DCS'ni alohida zaxiralang.

## Xulosa

- PostgreSQL failure detection, saylov va fencing bermaydi; promote va timeline mexanizmini beradi, qolganini tashqi vosita hal qiladi.
- Nomzod eng ilg'or LSN'li ulanadigan standby; sinxron standby kafolatlangan commit'larni qamraydi, yo'qotish hajmini LSN farqi ko'rsatadi.
- Split-brain'dan fencing (STONITH, watchdog) va DCS'dagi muddatli leader kaliti himoya qiladi; ikki serverli sxema witness'siz xavfli.
- Eski primary'ni `pg_rewind` bilan qaytarish tez, lekin `wal_log_hints` yoki data checksums talab qiladi va ajralishdan keyingi WAL'ni yo'qotadi.
- Mijozlar libpq'ning `target_session_attrs=read-write` yoki proksi bilan yangi primary'ni topadi; promote'ni muntazam sinab turing.
