---
n: 82
slug: streaming
title: "Streaming replikatsiya: walsender va walreceiver"
summary: "Physical streaming replication: primary'dagi walsender WAL'ni standby'dagi walreceiver'ga oqim qilib yuboradi, startup jarayoni uni REDO bilan doimiy qo'llaydi. Standby'ni sozlash (standby.signal, primary_conninfo, REPLICATION roli, max_wal_senders), pg_stat_replication'dagi sent/write/flush/replay LSN va lag ustunlari, uch xil lag'ni ajratish, wal_keep_size muammosi, cascading replication va PostgreSQL 19'dagi yangiliklar (WAIT FOR LSN, wal_sender_shutdown_timeout). Laboratoriyada LSN arifmetikasi va lag hisobotini o'zimiz yozamiz."
duration: 55
sources:
  - id: pg-standby
    note: "'Log-Shipping Standby Servers': standby'ning ishlash tartibi (archive, pg_wal, streaming), standby.signal, primary_conninfo, Streaming Replication, Monitoring, Cascading Replication va Read-Your-Writes bo'limlari; dars faktlari shu sahifa va config.sgml bilan tekshirilgan"
  - id: pg-ha
    note: "'High Availability, Load Balancing, and Replication' kirish bo'limi: WAL log shipping butun server uchun ishlashi, asinxron va sinxron variantlar, replikatsiya yechimlari taqqoslash jadvali"
  - id: suzuki
    note: "Kitobning streaming replikatsiya mavzusi walsender/walreceiver o'zaro ishlashini tushunish uchun fon sifatida ishlatildi; darsdagi har bir parametr va ustun PostgreSQL 19 hujjati bilan qayta tekshirilgan"
quiz:
  - q: "Standby'da WAL'ni primary'dan qabul qilib pg_wal'ga yozadigan va uni qo'llaydigan jarayonlar qaysilar?"
    options:
      - "Walreceiver qabul qilib diskka yozadi, startup jarayoni esa REDO bilan qo'llaydi"
      - "Walsender standby'da WAL'ni qabul qilib yozadi, walreceiver esa uni REDO bilan qo'llaydi"
      - "Checkpointer WAL'ni tarmoqdan olib yozadi, background writer esa uni sahifalarga qo'llaydi"
      - "Walreceiver'ning o'zi WAL'ni qabul qiladi, yozadi va sahifalarga qo'llaydi"
    answer: 0
    explain: "Walsender primary tomonda, walreceiver standby tomonda ishlaydi. Walreceiver WAL'ni yozadi va flush qiladi, qo'llash esa alohida startup jarayonining ishi (recovery). Shuning uchun pg_stat_replication'da flush_lsn va replay_lsn alohida ustun, ular o'rtasidagi farq esa standby'ning replay tezligini ko'rsatadi."
  - q: "pg_stat_replication'da sent_lsn = 0/9000000, flush_lsn = 0/8800000, replay_lsn = 0/8000000. pg_current_wal_lsn() = 0/9000000. Qaysi gap eng ko'p gumon tug'diradi?"
    options:
      - "Primary ortiqcha yuklangan: `pg_current_wal_lsn()` va `sent_lsn` orasida katta farq to'plangan"
      - "Standby disk va tarmog'ida muammo yo'q: barcha kechikish primary'ning sekin yuborishidan"
      - "Hech qanday lag yo'q, chunki `sent_lsn` primary'ning joriy LSN'iga to'liq teng"
      - "Flush'da (tarmoq yoki disk) 8 MB, replay'da esa yana 8 MB orqada qolish bor"
    answer: 3
    explain: "current - sent = 0, demak primary yuborishga ulgurmoqda. sent - flush = 0x800000 = 8 MB: standby WAL'ni yetarlicha tez flush qilmayapti (tarmoq yoki disk). flush - replay = 8 MB: yozilgan, lekin qo'llanmagan WAL bor, ya'ni startup jarayoni ortda. sent_lsn ning teng bo'lishi lag yo'qligini bildirmaydi: u faqat yuborilgan joyni ko'rsatadi."
  - q: "wal_keep_size = 0, slot yo'q, WAL arxivi yo'q. Standby bir soatga o'chib qoldi, primary shu vaqtda katta yozuv yukini ko'rdi. Standby yoqilganda nima bo'lishi mumkin?"
    options:
      - "Primary standby so'ragan WAL'ni cheksiz saqlab turadi, shuning uchun standby oson yetib oladi"
      - "Kerakli WAL o'chirilgan bo'lishi mumkin, u holda standby yangi base backup'dan quriladi"
      - "Standby primary bilan aloqa uzilganini sezib, yoqilishi bilanoq avtomatik primary bo'lib qoladi"
      - "Primary standby qayta ulanmaguncha yangi yozuv tranzaksiyalarini qabul qilmay turadi"
    answer: 1
    explain: "Slot yoki arxiv bo'lmasa va wal_keep_size nol bo'lsa, primary WAL'ni faqat o'z ehtiyoji (checkpoint, arxivlash) uchun saqlaydi. Standby orqada qolsa, kerakli segment allaqachon o'chirilgan bo'lishi mumkin va standby'ni qayta qurishga to'g'ri keladi. Yechimlar: wal_keep_size, replication slot (83-dars) yoki standby'dan o'qiladigan WAL arxivi."
  - q: "Asinxron streaming replikatsiyada ilova COMMIT'dan muvaffaqiyat javobini oldi, so'ng primary diski butunlay yo'qoldi. Standby promote qilindi. Nima kutish kerak?"
    options:
      - "Hamma commit saqlanadi, chunki COMMIT standby tasdig'ini kutib qaytadi"
      - "Oxirgi checkpoint'gacha bo'lgan ma'lumot qoladi, keyingisi yo'qoladi"
      - "Standby'ga yetib ulgurmagan oxirgi commit'lar yo'qolishi mumkin"
      - "Promote ishlamaydi, chunki asinxron standby'ni promote qilib bo'lmaydi"
    answer: 2
    explain: "Asinxron rejimda COMMIT lokal WAL flush'dan keyin qaytadi, standby tasdig'ini kutmaydi. Yo'qotish miqdori failover paytidagi lag'ga mutanosib. Buni kamaytirish uchun sinxron replikatsiya kerak (84-dars). Standby tasdig'ini kutish aynan sinxron rejimga tegishli. Asinxron standby'ni promote qilsa bo'ladi, checkpoint esa yo'qotish chegarasini belgilamaydi."
  - q: "Hot standby'da max_connections primary'dagidan kichik qo'yilgan. Primary'da kattaroq qiymat WAL orqali keldi. Nima ro'y beradi?"
    options:
      - "Standby jimgina primary'ning qiymatini qabul qiladi va replikatsiyani davom ettiradi"
      - "Standby qiymatni restart'siz o'zi oshiradi va recovery davom etadi"
      - "Recovery pauza qilinadi; standby sozlamasini tuzatib, qayta ishga tushirish kerak"
      - "Primary standby'dagi kichik qiymatni sezib, replikatsiya ulanishini uzadi"
    answer: 2
    explain: "Hujjatga ko'ra tranzaksiya ID'lari, qulflar va prepared tranzaksiyalar uchun shared memory hajmini belgilovchi parametrlar (max_connections, max_prepared_transactions, max_locks_per_transaction, max_wal_senders, max_worker_processes) standby'da primary'dagidan kichik bo'lmasligi kerak. Aks holda hot standby'da recovery pauza qilinadi. Qiymatlarni oshirishda avval standby'larni, kamaytirishda avval primary'ni o'zgartiring."
  - q: "Idle (yozuvsiz) primary'da pg_stat_replication'ning replay_lag ustuni biroz vaqtdan keyin NULL ko'rsatdi. Bu nimani bildiradi?"
    options:
      - "Standby uzilgan, shuning uchun primary lag qiymatini hisoblay olmay qolgan"
      - "Standby to'liq yetib olgan va yangi yozuv yo'q, ya'ni o'lchanadigan lag qolmagan"
      - "Standby replay'ni to'xtatgan, shuning uchun lag'ni o'lchab bo'lmay qolgan"
      - "`wal_receiver_status_interval` nolga teng, ya'ni standby hisobot yubormaydi"
    answer: 1
    explain: "Lag ustunlari so'nggi yozuvlar yozilib, standby'da qo'llanguncha ketgan vaqtni o'lchaydi, bashorat qilmaydi. Hujjatga ko'ra yetib olgan va faolsiz tizimda ular qisqa vaqtdan keyin NULL'ga qaytadi. Monitoring shuni 'ma'lumot yo'q' deb qabul qilsin, xato deb emas. Uzilgan standby esa pg_stat_replication'da umuman qator bo'lmasligi bilan ko'rinadi."
task:
  title: "Standby lag hisoboti"
  prompt: |
    Starter primary'ning joriy LSN'ini (`primary_state`) va uchta standby'ning `pg_stat_replication`ga o'xshash holatini (`standby_state`) yaratadi, so'ng `lag_report` view'ini noto'g'ri hisoblaydi. View'ni shunday qayta yarating (`create or replace view` yoki `drop view` + `create view`), ustunlari quyidagicha bo'lsin:

    - `application_name`;
    - `send_gap`: primary joriy LSN'i va `sent_lsn` farqi (bayt);
    - `network_gap`: `sent_lsn` va `flush_lsn` farqi;
    - `replay_gap`: `flush_lsn` va `replay_lsn` farqi;
    - `total_gap`: primary joriy LSN'i va `replay_lsn` farqi;
    - `diagnosis`: `state` `streaming` bo'lmasa `catchup`; aks holda `replay_gap` 8 MB (8388608 bayt) dan katta bo'lsa `replay orqada`; aks holda `network_gap` 8 MB dan katta bo'lsa `tarmoq yoki flush orqada`; aks holda `normal`.

    Farqlarni `pg_wal_lsn_diff` bilan hisoblang. Tekshiruv view'dagi qiymatlarni shu bazadagi ma'lumot bo'yicha qayta hisoblab solishtiradi.
  lang: sql
  starter: |
    create table primary_state (current_lsn pg_lsn);
    insert into primary_state values ('0/9000000');

    create table standby_state (
      application_name text primary key,
      state text,
      sent_lsn pg_lsn,
      write_lsn pg_lsn,
      flush_lsn pg_lsn,
      replay_lsn pg_lsn
    );
    insert into standby_state values
      ('replica_a', 'streaming', '0/9000000', '0/9000000', '0/9000000', '0/8F00000'),
      ('replica_b', 'streaming', '0/9000000', '0/8E00000', '0/8E00000', '0/8000000'),
      ('replica_c', 'catchup',   '0/6000000', '0/5800000', '0/5000000', '0/4000000');

    create view lag_report as
    select s.application_name,
           pg_wal_lsn_diff(p.current_lsn, s.sent_lsn) as send_gap,
           0::numeric as network_gap,
           0::numeric as replay_gap,
           pg_wal_lsn_diff(p.current_lsn, s.sent_lsn) as total_gap,
           'normal'::text as diagnosis
    from standby_state s cross join primary_state p;

    select * from lag_report order by application_name;
  solution: |
    create table primary_state (current_lsn pg_lsn);
    insert into primary_state values ('0/9000000');

    create table standby_state (
      application_name text primary key,
      state text,
      sent_lsn pg_lsn,
      write_lsn pg_lsn,
      flush_lsn pg_lsn,
      replay_lsn pg_lsn
    );
    insert into standby_state values
      ('replica_a', 'streaming', '0/9000000', '0/9000000', '0/9000000', '0/8F00000'),
      ('replica_b', 'streaming', '0/9000000', '0/8E00000', '0/8E00000', '0/8000000'),
      ('replica_c', 'catchup',   '0/6000000', '0/5800000', '0/5000000', '0/4000000');

    create view lag_report as
    select s.application_name,
           pg_wal_lsn_diff(p.current_lsn, s.sent_lsn) as send_gap,
           pg_wal_lsn_diff(s.sent_lsn, s.flush_lsn) as network_gap,
           pg_wal_lsn_diff(s.flush_lsn, s.replay_lsn) as replay_gap,
           pg_wal_lsn_diff(p.current_lsn, s.replay_lsn) as total_gap,
           case
             when s.state <> 'streaming' then 'catchup'
             when pg_wal_lsn_diff(s.flush_lsn, s.replay_lsn) > 8388608 then 'replay orqada'
             when pg_wal_lsn_diff(s.sent_lsn, s.flush_lsn) > 8388608 then 'tarmoq yoki flush orqada'
             else 'normal'
           end as diagnosis
    from standby_state s cross join primary_state p;

    select * from lag_report order by application_name;
  solutionNotes: |
    - `pg_wal_lsn_diff(a, b)` ikki LSN orasidagi baytlar sonini `numeric` sifatida qaytaradi (`a - b`). Argumentlar tartibi muhim: oldin katta, keyin kichik LSN.
    - Starter faqat `current - sent` ni hisoblaydi va uni `total_gap` deb ham ko'rsatadi. Bu ikki xato: yuborilgan WAL standby'da qo'llanganini bildirmaydi, shuning uchun to'liq lag `replay_lsn` bo'yicha o'lchanadi.
    - Uch gap uch xil sababni ajratadi: `send_gap` primary tomoni, `network_gap` tarmoq va standby'ning flush'i, `replay_gap` startup jarayonining tezligi.
    - `diagnosis` tartibi muhim: `catchup` holatidagi standby'da gap'lar katta bo'lishi tabiiy, shuning uchun `state` tekshiruvi birinchi turadi.
    - Real serverda `current_lsn` o'rniga `pg_current_wal_lsn()` chaqiriladi va `standby_state` o'rniga `pg_stat_replication` ishlatiladi; so'rovning o'zi bir xil.
  checklist:
    - "view `application_name`, `send_gap`, `network_gap`, `replay_gap`, `total_gap`, `diagnosis` ustunlarini beradi"
    - "Hamma gap `pg_wal_lsn_diff` bilan, to'g'ri tartibda hisoblangan"
    - "`total_gap` `replay_lsn` bo'yicha o'lchangan, `sent_lsn` bo'yicha emas"
    - "`catchup` holatidagi standby'ga boshqa diagnoz berilmaydi"
    - "Chegara 8 MB: 8388608 bayt"
---

## Muammo

Primary yonida standby bor, hammasi "ishlayapti" deb hisoblaysiz. Bir kuni primary'ning diski o'chadi va standby promote qilinadi. Ilova yarim soat oldingi buyurtmalarni ko'rmayapti: replika ketib qolgan edi, buni hech kim kuzatmagan. Boshqa kuni primary'da `pg_wal` katalogi to'lib ketdi, sabab: tushunarsiz tarzda uzilgan standby. Uchinchi holat: ilova yozadi va darhol replikadan o'qiydi, yozuvni topolmaydi.

Uchala holat ham bir savolga qaytadi: WAL primary'dan standby'ga qanday ko'chadi, qaysi nuqtada ortda qolishi mumkin va buni qaysi ustunlar ko'rsatadi? WAL va LSN'ni bilasiz (73-darsda), full page writes va yozuvlar tuzilishi 74-darsda, REDO jarayoni 76-darsda. Bu dars shu mexanizmlarni ikki serverga yoyadi: physical streaming replication.

## Asosiy g'oya

### Physical replication: WAL'ning o'zini ko'chirish

Physical replication ma'lumotni qator yoki jadval darajasida emas, WAL baytlari darajasida ko'chiradi. Standby primary'ning aynan o'sha fayllar tuzilishiga ega nusxasi: bir xil sahifalar, bir xil indekslar, bir xil OID'lar. Shuning uchun u butun instance uchun ishlaydi (alohida jadval yoki baza tanlab bo'lmaydi) va bir xil major versiyani talab qiladi: hujjatga ko'ra turli major versiyalar orasida log shipping mumkin emas. Tanlab replikatsiya va versiyalar aro ko'chirish logical replication'ning vazifasi (86-dars).

Oqim quyidagicha:

```mermaid
sequenceDiagram
    participant B as Backend (primary)
    participant S as walsender (primary)
    participant R as walreceiver (standby)
    participant U as startup (standby)
    B->>B: COMMIT: WAL'ni lokal flush qiladi
    S->>R: WAL oqimi (sent_lsn gacha)
    R->>R: pg_wal'ga yozadi (write), flush qiladi
    R->>S: javob: write, flush, replay LSN
    U->>U: WAL'ni qo'llaydi (REDO), replay_lsn oshadi
    R->>S: replay LSN'ni keyingi javobda yuboradi
```

Primary'da har standby uchun bitta walsender jarayoni bor, u WAL'ni o'qiydi va ulanish bo'yicha yuboradi. Hujjat ta'kidlaganidek, WAL segment to'lishini kutilmaydi: yozuvlar paydo bo'lishi bilan oqadi. Standby'da walreceiver WAL'ni qabul qilib `pg_wal`ga yozadi va flush qiladi. WAL'ni qo'llash esa boshqa jarayonning ishi: startup jarayoni crash recovery'dagi REDO bilan bir xil mantiqda, lekin tugamaydi, yangi WAL kelishini kutib davom etadi. Sizning hot standby'dagi so'rovlaringiz (85-dars) ana shu qo'llab borilayotgan holatni o'qiydi.

Replikatsiya default'da asinxron. Backend `COMMIT`da WAL'ni lokal diskka flush qiladi va javob qaytaradi; WAL'ning standby'ga yetib borishini kutmaydi. Hujjatga ko'ra standby yetarlicha kuchli bo'lsa, kechikish odatda soniyadan kam. Kechikish noldan katta bo'lgani uchun primary'ni yo'qotganda oxirgi commit'lar yo'qolishi mumkin. Buni yopish sinxron replikatsiyaning ishi (84-dars).

### Standby'ni sozlash

Standby quyidagi qadamlar bilan quriladi. Birinchi, primary'da replikatsiya uchun rol: `REPLICATION` atributi va `LOGIN`. Bu rol bazadagi ma'lumotni o'zgartira olmaydi, lekin butun WAL oqimini o'qiy oladi, shuning uchun uni maxsus rol sifatida saqlang va `pg_hba.conf`da `replication` pseudo-bazasi uchun alohida qator yozing. Ikkinchi, `max_wal_senders` (default 10) yetarli bo'lishi kerak: u standby'lar va oqimli base backup mijozlarining umumiy sonini cheklaydi, hujjat uni kutilayotgan mijozlardan sal ko'proq qo'yishni maslahat beradi, chunki uzilgan ulanish timeout'gacha uyani band qilib turishi mumkin. Uchinchi, `wal_level` default'da `replica`, bu replikatsiya uchun yetarli.

Standby base backup'dan quriladi (79-darsda `pg_basebackup`). `-R` (`--write-recovery-conf`) flagi `standby.signal` faylini yaratadi va ulanish sozlamasini `postgresql.auto.conf`ga yozadi. Server `standby.signal` bilan ishga tushsa standby rejimiga o'tadi. Asosiy sozlama `primary_conninfo`: primary'ga libpq ulanish satri.

```ini
primary_conninfo = 'host=10.0.0.10 port=5432 user=replicator application_name=replica_a'
```

`application_name` e'tiborga loyiq: u `pg_stat_replication`da standby nomi sifatida ko'rinadi va sinxron replikatsiyada standby'ni nomlash uchun ishlatiladi (84-dars). Standby ishga tushganda WAL manbalarini tartib bilan sinaydi: avval `restore_command` orqali arxiv, so'ng `pg_wal`, so'ng primary'ga oqim. Ulanish uzilsa yana boshidan aylanadi; bu halqa promote qilinguncha davom etadi.

### Bir nechta standby va cascading

Standby'lar bir-biridan mustaqil, har biriga o'z walsender'i kerak. Primary'dagi yukni kamaytirish uchun standby boshqa standby'ga WAL berishi mumkin: bu cascading replication. Pastdagi standby faqat yuqoridagiga ulanadi, yuqoridagi esa arxivdan tiklangan WAL'ni ham uzatadi. Hujjatga ko'ra cascading hozircha faqat asinxron: sinxron sozlamalar unga ta'sir qilmaydi, `synchronous_standby_names` faqat primary'ga to'g'ridan-to'g'ri ulangan standby'larni biladi.

## Chuqurroq: pg_stat_replication va lag

Primary'dagi `pg_stat_replication` har walsender uchun bitta qator beradi. Eng muhim ustunlar:

- `state`: `startup`, `catchup`, `streaming`, `backup`, `stopping`. Standby avval `catchup`da yetib oladi, lag birinchi marta nolga tushgandan keyin `streaming`ga o'tadi. Sinxron standby bo'lish uchun `streaming` holati shart.
- `sent_lsn`, `write_lsn`, `flush_lsn`, `replay_lsn`: primary yuborgan joy; standby OS'ga yozgan joy; standby diskka flush qilgan joy; standby qo'llagan joy. LSN'lar o'sib boruvchi bayt pozitsiyalari, shuning uchun ularning farqi baytlardagi lag.
- `write_lag`, `flush_lag`, `replay_lag`: o'sha uch bosqichga yetish vaqti (interval). Ular sinxron commit'ning har rejimi (`remote_write`, `on`, `remote_apply`) qo'shadigan kechikishni ko'rsatadi; asinxron standby uchun `replay_lag` yozuv qachon ko'rinishini taxmin qilishga yordam beradi.
- `backend_xmin`: standby `hot_standby_feedback` yoqqan bo'lsa uning xmin gorizonti (85-dars).
- `sync_state`: `async`, `potential`, `sync`, `quorum` (84-dars).

Lag'ni uch qismga ajrating, chunki har qism boshqa joyga ishora qiladi. Primary'dagi joriy LSN (`pg_current_wal_lsn()`) bilan `sent_lsn` orasidagi farq katta bo'lsa, primary yuborishga ulgurmayapti (yuk). `sent_lsn` va standby'ning `flush_lsn` orasidagi farq tarmoqni yoki standby diskini ko'rsatadi. `flush_lsn` va `replay_lsn` orasidagi farq esa WAL kelayotgani, lekin startup jarayoni uni tez qo'llay olmayotganini bildiradi. Standby'ning o'zida shu ma'lumot `pg_stat_wal_receiver` (walreceiver holati va `flushed_lsn`) va `pg_last_wal_replay_lsn()` da bor; `pg_stat_recovery` view'i (PostgreSQL 19 release notes'ida ko'rsatilgan) recovery holatini beradi.

Lag ustunlarida bir tuzoq bor. Ular hozirgi ketma-ketlikning bashorati emas, so'nggi yozuvlar uchun o'lchangan vaqt. Standby to'liq yetib olgan va yangi WAL kelmayotgan tizimda hujjatga ko'ra ular qisqa vaqtdan keyin NULL'ga qaytadi. Yuk bo'lmagan klasterda `replay_lag IS NULL` standby sog'lom degani bo'lishi mumkin; uzilgan standby esa ustunlarda emas, qatorning o'zi yo'qligi bilan ko'rinadi.

### Timeout'lar va ulanish

`wal_sender_timeout` va `wal_receiver_timeout` default'da 60 soniya: jim qolgan ulanishni primary va standby shu vaqtdan keyin uzadi, bu tarmoq yo'qolishini aniqlaydi. Standby primary'ga o'z holatini kamida `wal_receiver_status_interval` (default 10 soniya) oralig'ida yuboradi; WAL yozilganda yoki flush qilinganda javob shu intervaldan mustaqil ketadi. Kernel darajasida uzilishni tezroq sezish uchun hujjat TCP keepalive sozlamalarini tavsiya etadi.

### WAL saqlanishi

Standby orqada qolsa, primary kerakli WAL segmentini checkpoint'dan keyin o'chirib yuborgan bo'lishi mumkin (75-darsda). Default'da `wal_keep_size` = 0: primary standby uchun qo'shimcha WAL ushlab turmaydi. Uch yo'l bor: `wal_keep_size`ni kerakli hajmga ko'tarish, standby uchun replication slot ochish (83-dars) yoki standby o'qiy oladigan WAL arxivi (78-dars). Arxiv bo'lsa standby yetib olishni arxivdan davom ettiradi va birinchi ikki yechim shart emas. Aks holda standby'ni yangi base backup'dan qayta qurishga to'g'ri keladi.

### Parametrlar bir xil bo'lishi

Hot standby'da shared memory hajmini belgilovchi parametrlar (`max_connections`, `max_prepared_transactions`, `max_locks_per_transaction`, `max_wal_senders`, `max_worker_processes`) standby'da primary'dagidan kichik bo'lmasligi shart. Primary'da qiymat oshgani WAL orqali keladi va standby'da kichik bo'lsa, recovery pauza qilinadi (u haqda ogohlantirish yoziladi). Qoida: oshirishda avval standby'larni, kamaytirishda avval primary'ni o'zgartiring. Standby promote qilinsa u yangi etalon bo'ladi, shuning uchun hamma serverda bir xil qiymat saqlash eng xavfsiz.

### PostgreSQL 19 yangiliklari

PostgreSQL 19 release notes'iga ko'ra, ikki o'zgarish shu mavzuga tegishli. Birinchisi `WAIT FOR LSN` buyrug'i: standby ko'rsatilgan LSN yozilgunicha, flush qilinguncha yoki qo'llanguncha kutadi. Bu asinxron replikada read-your-writes tutarlilik uchun hujjatda tavsiya qilingan usul: yozuvdan keyin primary'dan LSN olinadi, ilova uni standby'ga uzatadi, standby `WAIT FOR LSN` bilan shu nuqtagacha qo'llanishini kutadi, shundan keyin o'qiladi. Ikkinchisi `wal_sender_shutdown_timeout`: primary to'xtaganda walsender standby yetib olishini qancha kutishi (default -1, ya'ni cheksiz kutadi, 0 esa kutmaydi). Hujjat bunga bog'liq tavakkalni aytadi: kutishni qisqartirsangiz, to'xtashdan keyin sender va receiver sinxron bo'lmasligi mumkin.

## Misol: LSN'ni o'qish va lag hisobotini yozish

Laboratoriya bitta jarayon, shuning uchun unda walsender ham, standby ham yo'q. Lekin LSN arifmetikasi, WAL fayl nomi va replikatsiya sozlamalarini ko'rish mumkin. Avval ikki LSN orasidagi farq va WAL segmentidagi pozitsiya.

```pg run
select pg_walfile_name('0/3000060') as wal_file,
       pg_walfile_name_offset('0/3000060') as wal_offset,
       '0/3000060'::pg_lsn - '0/3000000'::pg_lsn as diff_bytes,
       pg_wal_lsn_diff('0/5000000', '0/3000060') as lag_bytes,
       pg_size_pretty(pg_wal_lsn_diff('0/5000000', '0/3000060')) as lag_pretty,
       current_setting('wal_segment_size') as segment_size;
```

```text
 wal_file                 | wal_offset                    | diff_bytes | lag_bytes | lag_pretty | segment_size
--------------------------+-------------------------------+------------+-----------+------------+--------------
 000000010000000000000003 | (000000010000000000000003,96) | 96         | 33554336  | 32 MB      | 16MB
(1 row)
```

`0/3000060` LSN'i `000000010000000000000003` faylining 96-baytiga to'g'ri keladi: fayl nomining birinchi sakkiz raqami timeline (1), keyingi ikki guruh LSN'ning yuqori qismi va segment raqami, offset esa segment ichidagi pozitsiya (0x60 = 96). Ikki LSN farqi oddiy ayirma bilan ham, `pg_wal_lsn_diff` bilan ham bayt beradi; shu farq replikatsiya lag'ining o'lchov birligi. Segment 16 MB, shuning uchun `0/5000000` va `0/3000060` orasidagi 33554336 bayt ikki segmentdan 96 bayt kam.

Endi bu sessiya qaysi rolda ekanini va replikatsiya sozlamalarini ko'ramiz.

```pg run
select pg_is_in_recovery() as in_recovery,
       current_setting('in_hot_standby') as in_hot_standby,
       (select count(*) from pg_stat_replication) as walsenders,
       (select count(*) from pg_stat_wal_receiver) as walreceivers;

select name, setting, unit, context
from pg_settings
where name in ('max_wal_senders', 'wal_keep_size', 'wal_sender_timeout', 'wal_receiver_timeout',
               'wal_receiver_status_interval', 'wal_level', 'hot_standby', 'archive_mode')
order by name;
```

```text
 in_recovery | in_hot_standby | walsenders | walreceivers
-------------+----------------+------------+--------------
 f           | off            | 0          | 0
(1 row)

 name                         | setting | unit | context
------------------------------+---------+------+------------
 archive_mode                 | off     | NULL | postmaster
 hot_standby                  | on      | NULL | postmaster
 max_wal_senders              | 10      | NULL | postmaster
 wal_keep_size                | 0       | MB   | sighup
 wal_level                    | replica | NULL | postmaster
 wal_receiver_status_interval | 10      | s    | sighup
 wal_receiver_timeout         | 60000   | ms   | user
 wal_sender_timeout           | 60000   | ms   | user
(8 rows)
```

Bu sessiya primary yoki oddiy server rolida: recovery'da emas, walsender'lar ham walreceiver'lar ham nol. Sozlamalar hujjatdagi default'larga mos: `max_wal_senders` 10, `wal_keep_size` 0, ikkala timeout 60000 ms, `wal_receiver_status_interval` 10 s. Contextga e'tibor bering: `max_wal_senders` va `wal_level` `postmaster`, ya'ni faqat restart bilan o'zgaradi, `wal_keep_size` `sighup`, ya'ni reload yetadi (7-darsda). Standby'ga tegishli funksiyalar primary'da xato beradi:

```pg run
select pg_promote();
```

```text
ERROR: recovery is not in progress
HINT: Recovery control functions can only be executed during recovery.
```

Xabar sabab va yo'lni aytadi: promote faqat recovery davomida mumkin.

### Mashq: standby lag hisoboti

Quyidagi starter `pg_stat_replication`ga o'xshash ma'lumot yaratadi: bir primary LSN va uch standby (sog'lom, replay orqada qolgan, yetib olayotgan). `lag_report` view'i faqat `current - sent`ni hisoblaydi, shuning uchun uchala standby ham yaxshi ko'rinadi. Uni uch gap va diagnoz bilan to'g'rilang.

```pg run
create table primary_state (current_lsn pg_lsn);
insert into primary_state values ('0/9000000');

create table standby_state (
  application_name text primary key,
  state text,
  sent_lsn pg_lsn,
  write_lsn pg_lsn,
  flush_lsn pg_lsn,
  replay_lsn pg_lsn
);
insert into standby_state values
  ('replica_a', 'streaming', '0/9000000', '0/9000000', '0/9000000', '0/8F00000'),
  ('replica_b', 'streaming', '0/9000000', '0/8E00000', '0/8E00000', '0/8000000'),
  ('replica_c', 'catchup',   '0/6000000', '0/5800000', '0/5000000', '0/4000000');

create view lag_report as
select s.application_name,
       pg_wal_lsn_diff(p.current_lsn, s.sent_lsn) as send_gap,
       0::numeric as network_gap,
       0::numeric as replay_gap,
       pg_wal_lsn_diff(p.current_lsn, s.sent_lsn) as total_gap,
       'normal'::text as diagnosis
from standby_state s cross join primary_state p;

select * from lag_report order by application_name;
```

```pg test
select 'lag_report view mavjud' as test,
       exists (select 1 from pg_views where viewname = 'lag_report') as ok;
select 'replica_a total_gap = 1 MB' as test,
       (select total_gap from lag_report where application_name = 'replica_a') = 1048576 as ok;
select 'replica_b gap''lari: network 2 MB, replay 14 MB' as test,
       (select network_gap = 2097152 and replay_gap = 14680064 from lag_report where application_name = 'replica_b') as ok;
select 'replica_b total_gap = 16 MB' as test,
       (select total_gap from lag_report where application_name = 'replica_b') = 16777216 as ok;
select 'replica_b diagnozi: replay orqada' as test,
       (select diagnosis from lag_report where application_name = 'replica_b') = 'replay orqada' as ok;
select 'replica_c catchup, replica_a normal' as test,
       (select diagnosis from lag_report where application_name = 'replica_c') = 'catchup'
       and (select diagnosis from lag_report where application_name = 'replica_a') = 'normal' as ok;
```

## Qachon qo'llamaslik kerak

Physical streaming replication ko'p narsa uchun emas, va buni bilmaslik ko'p xato qaror sababi.

- U backup emas. `DROP TABLE` yoki xato `DELETE` standby'ga bir necha soniyada o'tadi. Backup va PITR alohida (78 va 79-darslar). `recovery_min_apply_delay` ma'lum vaqtga kechiktirilgan nusxa beradi, lekin hujjat ham bunda WAL standby'da to'planishini va `hot_standby_feedback` bilan birga ehtiyotkorlik talab qilinishini yozadi; u PITR o'rnini bosmaydi.
- Yozuvni masshtablamaydi. Standby faqat o'qiydi, hamma yozuv bitta primary'dan o'tadi. Yozuv bo'yicha gorizontal masshtablash partitioning va sharding masalasi (88-90-darslar).
- Qisman replikatsiya emas. Faqat bitta jadvalni yoki bazani ko'chirish kerak bo'lsa yoki versiyalar orasida o'tish kerak bo'lsa, logical replication ishlatiladi (86-dars).
- Standby o'qiganda eski ma'lumot ko'rishi normal: hujjat uni eventually consistent deb ataydi. "Yozdim va darhol o'qidim, topolmadim" xatosini ilovada replikadan o'qishni `WAIT FOR LSN` bilan yoki kritik o'qishlarni primary'ga yo'naltirish bilan hal qiling.
- Asinxron replika "avtomatik xavfsiz failover" emas: yo'qotish miqdori failover paytidagi lag'ga teng. Aniq nol yo'qotish kerak bo'lsa sinxron rejim va uning narxi (84-dars). Failover'ni kim va qanday qaror qiladi, uni PostgreSQL o'zi hal qilmaydi (87-dars).

## Production'da

Kuzatish ro'yxati:

- Primary'da `pg_stat_replication`: har standby uchun `state = 'streaming'`, `replay_lsn` ning primary LSN'dan baytlardagi farqi va `replay_lag`. Hech bir qator yo'qligi (kutilgan standby ulanmagan) alohida ogohlantirish bo'lsin: lag ustunlaridan farqli, bu holatni NULL ko'rsatmaydi.
- Standby'da `pg_stat_wal_receiver.status` va `pg_last_wal_replay_lsn()` bilan `flushed_lsn` farqi: kattalashsa replay sekin.
- Primary'da `pg_wal` hajmi va slot'lar (83-dars): uzilgan standby WAL ushlab turishi mumkin.
- Server logida walreceiver ulanish xatolari va recovery pauza ogohlantirishlari. Standby sozlamasi primary'dagidan kichik bo'lsa shu yerda ko'rinadi.
- Primary va standby sozlamalari izchilligi: yuqoridagi besh parametr; versiyalar (minor yangilashda avval standby'lar).
- `wal_sender_timeout` va `wal_receiver_timeout`ni geografik taqsimlangan klasterda har ulanish uchun alohida qo'yish mumkin (`primary_conninfo` ichida `options=-c wal_sender_timeout=...`, hujjat misolidagi usul).

## Xulosa

- Physical replication WAL'ning o'zini ko'chiradi: primary'da walsender yuboradi, standby'da walreceiver yozadi va flush qiladi, startup jarayoni REDO bilan qo'llaydi. Butun instance va bir xil major versiya uchun.
- Standby base backup, `standby.signal`, `primary_conninfo`, `REPLICATION` roli, `pg_hba.conf`dagi `replication` qatori va yetarli `max_wal_senders` bilan quriladi; default rejim asinxron.
- `pg_stat_replication`dagi to'rtta LSN lag'ni uch qismga ajratadi: primary tomoni, tarmoq va flush, replay. Lag ustunlari idle tizimda NULL bo'lishi normal; qator yo'qligi esa uzilish belgisi.
- Standby orqada qolsa, kerakli WAL o'chib ketishi mumkin: `wal_keep_size`, replication slot yoki arxiv bilan himoyalang.
- Standby'da shared memory'ga ta'sir qiluvchi parametrlar primary'dagidan kichik bo'lmasin; aks holda recovery pauza qilinadi.
- Keyingi dars: replication slot'lar WAL'ni standby uchun avtomatik ushlab turadi va uning narxi nima.
