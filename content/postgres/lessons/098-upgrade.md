---
n: 98
slug: upgrade
title: "Major versiya upgrade: pg_upgrade va logical replication orqali"
summary: "Major versiya o'tishida data katalogi formati mos kelmaydi, shuning uchun uch yo'l bor: dump/restore (oddiy, lekin uzun to'xtash), pg_upgrade (katalog qayta quriladi, fayllar nusxalanadi, bog'lanadi, klonlanadi yoki almashtiriladi; --check bilan oldindan tekshiruv) va logical replication (yangi serverga to'xtashsiz oqim, lekin DDL, ketma-ketliklar va replica identity qo'lda). Dars har yo'lning ichki mexanizmi va tuzoqlarini, pg_upgrade'dan keyingi statistika va extension qadamlarini hamda PostgreSQL 19 ning moslik cheklovlarini ko'rsatadi. Laboratoriyada upgrade'dan oldingi tekshiruv so'rovlari: replica identity, reg* ustunlar, GiST inet indekslari va setval skripti."
duration: 55
sources:
  - id: pg-upgrade
    note: "pg_upgrade qo'llanmasi: --check, --link, --clone, --copy, --copy-file-range, --swap, --jobs, --no-statistics, qadamlar ketma-ketligi, statistikani ko'chirish va vacuumdb bilan to'ldirish, reg* ustunlari cheklovi, orqaga qaytish variantlari"
  - id: pg-upgrading
    note: "Upgrading a PostgreSQL Cluster: dump/restore yo'li, pg_upgrade yo'li, replikatsiya orqali yangilash va ularning kompromisslari; major versiyalar orasida data katalogi formati mos emasligi"
  - id: pg-logical
    note: "Logical Replication: replica identity, DDL replikatsiya qilinmasligi, ketma-ketliklar (sequence synchronization PostgreSQL 19 da), large object'lar replikatsiya qilinmasligi, Upgrade bo'limi (slot va subscription migratsiyasi 17.0 dan)"
quiz:
  - q: "Production bazani 15 dan 19 ga o'tkazish kerak, to'xtash oynasi 10 daqiqa, hajmi 4 TB. Qaysi yondashuv realistik?"
    options:
      - "`pg_dump` va `pg_restore`: zamonaviy disklarda to'xtash vaqti ma'lumot hajmiga bog'liq emas"
      - "`pg_upgrade --link` (yoki clone/swap), yoxud logical replication va qisqa cutover"
      - "Eski data katalogini 19-versiya serveri bilan konvertatsiyasiz shunchaki ochish"
      - "Streaming replika qo'yib, unga 19-versiyani o'rnatish va keyin promote qilish"
    answer: 1
    explain: "Dump/restore 4 TB da soatlar oladi. Data katalogi major versiyalar orasida mos emas, shuning uchun to'g'ridan-to'g'ri ochib bo'lmaydi; streaming replika ham bir xil major versiyani talab qiladi. Link/clone/swap rejimlarida ma'lumot fayllari nusxalanmaydi. Logical replication esa eski server ishlayotgan paytda yangisini to'ldiradi."
  - q: "pg_upgrade --check nimani kafolatlaydi va nimani kafolatlamaydi?"
    options:
      - "Upgrade'ning albatta muvaffaqiyatli o'tishini va so'rovlar sekinlashmasligini kafolatlaydi"
      - "Klasterlarni tekshirmaydi, faqat eski va yangi versiya raqamlarini chop etadi"
      - "Ma'lum moslik muammolarini topadi, muvaffaqiyat va tezlikni kafolatlamaydi"
      - "Faqat diskda bo'sh joy yetishini kafolatlaydi, moslikni esa tekshirmaydi"
    answer: 2
    explain: "Hujjat: --check klasterlarni tekshiradi va ma'lumotni o'zgartirmaydi; link/clone/swap rejimlarida shu rejimga xos tekshiruvlar uchun o'sha opsiya bilan birga ishlatish tavsiya qilinadi. Bu qadamni test nusxada oldindan bajarish kerak, lekin u dastur so'rovlari yangi versiyada tez ishlashini kafolatlamaydi."
  - q: "pg_upgrade tugadi, yangi server ishga tushdi, lekin so'rovlar sekin va autovacuum ishlamayapti. Qaysi qadam o'tkazib yuborilgan bo'lishi mumkin?"
    options:
      - "`vacuumdb` bilan yetishmayotgan statistikani yig'ish qadami qolib ketgan"
      - "Har bir jadvalda VACUUM FULL bajarib, fayllarni yangi formatga qayta yozish qolgan"
      - "`pg_upgrade`ni ikkinchi marta ishga tushirib, qolgan obyektlarni ko'chirish qolgan"
      - "Hech narsa: hamma statistika, jumladan kumulyativi ham, ko'chadi"
    answer: 0
    explain: "pg_upgrade optimizer statistikasining ko'pini ko'chiradi, lekin hammasini emas: extension statistikasi va kumulyativ statistika (autovacuum triggerlari uchun kerak) ko'chmaydi. Hujjat oxirida aytilgan vacuumdb buyruqlarini ishga tushirish kerak. Buyruqlar: vacuumdb --all --analyze-in-stages --missing-stats-only, so'ng vacuumdb --all --analyze-only."
  - q: "Logical replication orqali upgrade'da jadvalda PRIMARY KEY yo'q va replica identity default. Publisher'da UPDATE bajarilsa nima bo'ladi?"
    options:
      - "UPDATE replikatsiya qilinadi, subscriber qatorni barcha ustunlari bo'yicha topib yangilaydi"
      - "Subscriber kalit topolmagani uchun jadvalni o'chirib, qaytadan nusxalaydi"
      - "UPDATE publisher'da bajariladi, lekin replikatsiya uni jimgina o'tkazadi"
      - "UPDATE publisher'da xato bilan rad etiladi: jadvalda replica identity yo'q"
    answer: 3
    explain: "Hujjat: nashr etiladigan jadval replica identity'ga ega bo'lishi kerak, aks holda UPDATE va DELETE rad etiladi (INSERT'lar ishlayveradi). Yechim: PK qo'shish, noyob NOT NULL indeksni REPLICA IDENTITY USING INDEX qilish yoki oxirgi chora sifatida FULL (subscriber tomonda samarasiz bo'lishi mumkin). Laboratoriyadagi so'rov shunday jadvallarni ro'yxatlaydi."
  - q: "Logical replication bilan yangi serverga o'tildi, cutover'dan keyin ilova INSERT qilganda 'duplicate key' xatosi chiqdi (id identity ustunida). Eng ehtimoliy sabab va tuzatish?"
    options:
      - "Ilova har yozuvni ikki marta yuborayotgan: kodga idempotency kalitini qo'shish kerak"
      - "Sequence qiymati ko'chmagan: cutover oldidan `setval` bilan oldinga surish kerak"
      - "Nusxalash paytida primary key indeksi buzilgan: uni `REINDEX` qilish kerak"
      - "Replica identity noto'g'ri tanlangan: uni `FULL` qilib, qayta sinxronlash kerak"
    answer: 1
    explain: "Hujjat: sequence'ning ketma-ket o'zgarishlari replikatsiya qilinmaydi (jadval ma'lumoti qiymat bilan keladi, sequence esa emas). Switchover oldidan sequence'larni yangilash kerak; laboratoriyada pg_sequences dan setval skriptini hosil qildik. PostgreSQL 19 da FOR ALL SEQUENCES va REFRESH SEQUENCES bor, lekin nashr qiluvchi ham 19 bo'lishi kerak."
  - q: "PostgreSQL 19 ga o'tishda cluster'da btree_gist extension'ining inet/cidr opclass'lari bilan yaratilgan GiST indeksi bor. pg_upgrade nima qiladi?"
    options:
      - "Indeksni jimgina core GiST `inet_ops` opclass'iga o'tkazib, o'zi qayta qurib beradi"
      - "Indeksni o'zgarishsiz ko'chiradi va u yangi versiyada ham to'g'ri ishlayveradi"
      - "Indeksni avtomatik o'chiradi va bu haqda log'ga bitta ogohlantirish yozadi"
      - "Upgrade'ni rad etadi: indeksni o'chirib, core `inet_ops` bilan qayta qurish kerak"
    answer: 3
    explain: "PostgreSQL 19 eslatmasi: inet/cidr uchun default GiST opclass core'dagisiga almashtirildi, btree_gist'dagilari esa noto'g'ri deb topildi va pg_upgrade ularni ishlatadigan klasterni rad etadi. Shuning uchun --check va o'zingizning preflight so'rovingiz zarur."
task:
  title: "Logical replication uchun to'siqlarni topuvchi view"
  prompt: |
    Boshlang'ich kod `public` sxemasida beshta jadval yaratadi va `replication_blockers` view'ining sodda (noto'g'ri) variantini: u PRIMARY KEY'i yo'q barcha jadvallarni chiqaryapti, replica identity'ni hisobga olmaydi.

    View'ni to'g'rilang. U logical replication'da UPDATE/DELETE ni o'tkaza olmaydigan jadvallarni qaytarsin, ya'ni:

    - replica identity `NOTHING` bo'lgan jadvallar (PK bor yoki yo'qligidan qat'i nazar);
    - replica identity `DEFAULT` bo'lib, PRIMARY KEY yo'q jadvallar.

    `FULL` yoki `USING INDEX` bo'lgan jadvallar to'siq emas. Ustunlar: `table_name` (text) va `replica_identity` (text: `default` yoki `nothing`). Faqat `public` sxemasidagi oddiy jadvallar (`relkind = 'r'`) hisoblanadi.
  lang: sql
  starter: |
    create table orders (id int primary key, note text);
    create table logs (id int, msg text);
    create table cfg (k text, v text);
    alter table cfg replica identity full;
    create table tokens (id int primary key, t text);
    alter table tokens replica identity nothing;
    create table tags (id int not null, name text);
    create unique index tags_id_uq on tags (id);
    alter table tags replica identity using index tags_id_uq;

    create view replication_blockers as
    select c.relname::text as table_name, 'default'::text as replica_identity
    from pg_class c
    where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
      and not exists (select 1 from pg_index i where i.indrelid = c.oid and i.indisprimary);

    select * from replication_blockers order by 1;
  solution: |
    create table orders (id int primary key, note text);
    create table logs (id int, msg text);
    create table cfg (k text, v text);
    alter table cfg replica identity full;
    create table tokens (id int primary key, t text);
    alter table tokens replica identity nothing;
    create table tags (id int not null, name text);
    create unique index tags_id_uq on tags (id);
    alter table tags replica identity using index tags_id_uq;

    create view replication_blockers as
    select c.relname::text as table_name,
           case c.relreplident when 'n' then 'nothing' else 'default' end as replica_identity
    from pg_class c
    where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
      and (c.relreplident = 'n'
           or (c.relreplident = 'd'
               and not exists (select 1 from pg_index i where i.indrelid = c.oid and i.indisprimary)));

    select * from replication_blockers order by 1;
  solutionNotes: |
    - `pg_class.relreplident` harflari: `d` default (PK ishlatiladi), `n` nothing, `f` full, `i` index. PK bor-yo'qligi `pg_index.indisprimary` da.
    - Default identity PK'ga tayanadi, shuning uchun PK bo'lmasa UPDATE/DELETE o'tmaydi. `NOTHING` esa PK bo'lsa ham UPDATE/DELETE ni o'tkazmaydi: sodda variant bunday jadvalni (`tokens`) o'tkazib yuboradi, va aksincha, `FULL`/`INDEX` (`cfg`, `tags`) jadvallarni ortiqcha ko'rsatadi.
    - Chiqish: to'siq topilgan jadvalga PK qo'shing, noyob `NOT NULL` indeksni `REPLICA IDENTITY USING INDEX` qiling yoki oxirgi chora sifatida `FULL`. `FULL` subscriber tomonda qatorni to'liq solishtiradi va katta jadvalda samarasiz.
    - Bu faqat birinchi preflight; sequence'lar, extension'lar, reg* ustunlar va large object'lar alohida tekshiriladi.
  checklist:
    - "NOTHING identity'li tokens ro'yxatda"
    - "PK'siz DEFAULT identity'li logs ro'yxatda"
    - "FULL (cfg) va USING INDEX (tags) jadvallari ro'yxatda yo'q"
    - "PK'li DEFAULT jadval (orders) ro'yxatda yo'q"
---

## Muammo

Jamoa PostgreSQL 15 da, qo'llab-quvvatlash muddati tugayapti. Birinchi reja: "yangi serverni qo'yib, eski data katalogini unga ko'rsatamiz". Server ishga tushmadi: katalog formati major versiyalar orasida mos emas. Ikkinchi reja `pg_dump | psql`: 4 TB da u kechani emas, ikki kunni oldi, ilova esa shuncha vaqt yozishni to'xtata olmaydi. Uchinchi reja `pg_upgrade --link` ishladi va 10 daqiqada tugadi, lekin ertasi kuni so'rovlar sekinlashdi: optimizer statistikasining bir qismi, kumulyativ statistika esa umuman ko'chmagan, autovacuum triggerlari ishlamadi.

To'rtinchi jamoa logical replication bilan to'xtashsiz o'tishga uringan va cutover paytida ilova `duplicate key` bilan yiqildi: ketma-ketliklar eski qiymatda qolgan edi. Dars shu to'rt tuzoqni yopadi: qaysi yo'l qachon, har birining ichki mexanizmi va upgrade'dan oldin nimani tekshirish.

## Asosiy g'oya

### Nima uchun oddiy ochib bo'lmaydi

Major versiya o'tishida ichki format o'zgarishi mumkin: katalog jadvallari (`pg_class`, `pg_attribute` va boshqalar), WAL formati, data fayllarining sarlavhalari. Minor versiyalar (masalan, 19.1 dan 19.2) formatni saqlaydi va binarlarni almashtirish yetadi. Major versiyada esa ikki turli ish kerak: **katalog** yangi formatda qayta quriladi, **foydalanuvchi ma'lumoti** esa (sahifalar, indekslar) ko'chiriladi yoki qayta yaratiladi. Yo'llar shu ikki qismni qanday hal qilishi bilan farqlanadi.

### Uch yo'l

```mermaid
flowchart TD
    S["eski server"] --> D["1. dump/restore: mantiqiy nusxa, hamma narsa qayta yoziladi"]
    S --> U["2. pg_upgrade: katalog dump qilinadi, fayllar ko'chadi"]
    S --> L["3. logical replication: yangi server oqimdan to'ladi"]
    D --> N["yangi server"]
    U --> N
    L --> N
```

**1. Dump/restore.** `pg_dumpall` yoki `pg_dump`/`pg_restore`. Eng sodda va eng toza: indekslar qayta quriladi, bloat yo'qoladi, statistika qayta yig'iladi. Narxi: vaqt jadval hajmiga proporsional va butun vaqt davomida yozishni to'xtatish kerak.

**2. pg_upgrade.** Eski klasterning katalogini sxema-dump qiladi, yangi klasterga yuklaydi va foydalanuvchi ma'lumoti fayllarini rejimga qarab ko'chiradi (taqdim etilgan variantlar):

| rejim | nima qiladi | eski klaster keyin |
|---|---|---|
| `--copy` (default) | fayllarni nusxalaydi | tegilmagan, ishga tushirsa bo'ladi |
| `--link` | qattiq havola (hard link) | yangi klaster ishga tushgach yaroqsiz |
| `--clone` | reflink (faqat ba'zi OS va fayl tizimlarida: masalan Linux'da Btrfs/XFS, macOS'da APFS) | tegilmagan |
| `--copy-file-range` | `copy_file_range` chaqiruvi (Linux va FreeBSD) | tegilmagan |
| `--swap` | ma'lumot kataloglarini eski klasterdan yangisiga ko'chiradi va katalog fayllarini almashtiradi | fayl o'tkazish boshlangach yaroqsiz |

`--link` va `--swap` tezroq, chunki ma'lumot fayllari nusxalanmaydi, lekin orqaga yo'l yopiladi. Hujjatga ko'ra `--link` rejimida yangi klaster ishga tushgandan so'ng eski klasterdan foydalanish xavfsiz emas va uni zaxiradan tiklash kerak bo'ladi. `--jobs` bilan parallellik beriladi, `--check` hech narsani o'zgartirmaydi. Hujjat link/clone/copy-file-range/swap rejimida ham `--check` ni shu opsiya bilan ishga tushirishni tavsiya qiladi.

**3. Logical replication.** Yangi server oldindan o'rnatiladi, sxema `pg_dump --schema-only` bilan ko'chiriladi, publisher'da `CREATE PUBLICATION`, yangi serverda `CREATE SUBSCRIPTION` boshlanadi. Eski server ishlayveradi, yangisi oqim bilan to'lib boradi, so'ng qisqa cutover. Narxi: ko'p qo'lda qadamlar (86-darsda mexanizm).

## Chuqurroq: har yo'lning tuzoqlari

- **Statistika.** Hujjatga ko'ra `pg_upgrade` optimizer statistikasining ko'pini ko'chiradi (`--no-statistics` bilan o'chiriladi), lekin extension statistikasi va kumulyativ statistika ko'chmaydi. Tugagach hujjat ko'rsatgan buyruqlarni bajaring: `vacuumdb --all --analyze-in-stages --missing-stats-only`, so'ng `vacuumdb --all --analyze-only` (autovacuum triggerlari uchun, 91 va 92-darslar). `vacuum_cost_delay` nolga teng bo'lmasa `PGOPTIONS` bilan o'chirib tezlatish mumkin.
- **Extension'lar.** Yangi serverga C kutubxonalarini (`.so`) oldindan o'rnatish kerak; `CREATE EXTENSION` ni yangidan bajarmang, chunki u eski klasterdan keladi. `pg_upgrade` yangilanish mavjudligini bildiradi va keyin ishga tushiriladigan skript yaratadi (97-dars: `ALTER EXTENSION ... UPDATE`).
- **Qo'llab-quvvatlanmaydigan ustunlar.** Jadval ustunlarida `regproc`, `regprocedure`, `regoper`, `regoperator`, `regnamespace`, `regconfig`, `regdictionary`, `regcollation` turlari bo'lsa `pg_upgrade` ishlamaydi (`regclass`, `regtype`, `regrole`, `regdatabase` mumkin). Bu OID'larni saqlaydigan ustunlar, OID'lar esa yangi klasterda boshqacha.
- **Katalog darajasidagi o'zgarishlar.** PostgreSQL 19 eslatmalaridan: `btree_gist` ning `inet`/`cidr` opclass'lari noto'g'ri deb topildi va `pg_upgrade` ularni ishlatadigan indeksli klasterni rad etadi; database, rol va tablespace nomlarida CR/LF taqiqlandi va shunday nomli klasterni ham rad etadi; full text search va `pg_trgm` indekslari (locale provider libc bo'lmaganda) hamda `dmetaphone`/`soundex` ishlatadigan indekslar upgrade'dan keyin qayta indekslanishi tavsiya qilinadi.
- **Logical replication cheklovlari.** Hujjatga ko'ra DDL replikatsiya qilinmaydi, sxemani qo'lda ko'chirib, keyin sinxron saqlash kerak. Ketma-ketliklarning ketma-ket o'zgarishlari replikatsiya qilinmaydi: switchover'dan oldin ularni yangilash zarur. PostgreSQL 19 da `FOR ALL SEQUENCES` nashri va `ALTER SUBSCRIPTION ... REFRESH SEQUENCES` qo'shildi, lekin publisher ham 19 bo'lishi kerak: 19 dan eski publisher'dan o'tishda `setval` qo'lda. Large object'lar replikatsiya qilinmaydi. UPDATE/DELETE uchun replica identity kerak.
- **Slot va subscription migratsiyasi.** Hujjat: logical replication klasterini `pg_upgrade` bilan yangilash faqat barcha a'zolar 17.0 va undan yangi bo'lganda mumkin (slotlar ko'chadi); undan eskilarida slotlar jimgina e'tiborga olinmaydi. Publisher'ni yangilashdan oldin subscription'ni vaqtincha `DISABLE` qilish, keyin yoqish kerak.
- **Orqaga qaytish.** `--check` yoki `--copy` rejimida eski klaster tegilmagan va qayta ishga tushirsa bo'ladi. `--link` da yangi klaster ishga tushishidan oldingina oson (faqat `pg_control.old` ni qaytarish), keyin esa zaxiradan tiklash kerak. Shuning uchun upgrade'dan oldin backup va PITR tekshirilgan bo'lishi shart (78-dars).

## Misol: upgrade'dan oldingi tekshiruv so'rovlari

Birinchi blok: jadvallarning replica identity'si. Ketma-ketlik: `orders` PK bilan, `logs` PK'siz default, `cfg` `FULL`, `tokens` PK bilan, lekin `NOTHING`, `tags` PK'siz, lekin noyob indeks orqali identity.

```pg run
select current_setting('server_version_num')::int / 10000 as major;
create table orders (id int primary key, note text);
create table logs (id int, msg text);
create table cfg (k text, v text);
alter table cfg replica identity full;
create table tokens (id int primary key, t text);
alter table tokens replica identity nothing;
create table tags (id int not null, name text);
create unique index tags_id_uq on tags (id);
alter table tags replica identity using index tags_id_uq;
select c.relname, c.relreplident,
       exists (select 1 from pg_index i where i.indrelid = c.oid and i.indisprimary) as has_pk
from pg_class c
where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
order by 1;
```

```text
 major
-------
 19
(1 row)

 relname | relreplident | has_pk
---------+--------------+--------
 cfg     | f            | f
 logs    | d            | f
 orders  | d            | t
 tags    | i            | f
 tokens  | n            | t
(5 rows)
```

Laboratoriya serverining major versiyasi 19. `relreplident` qiymatlari: `d` (default), `f` (full), `i` (index), `n` (nothing). Faqat `logs` (default va PK yo'q) va `tokens` (`n`) UPDATE/DELETE'ni o'tkaza olmaydi. `cfg` va `tags` PK'siz bo'lsa ham ishlaydi, chunki identity aniq belgilangan. Bu mashqdagi view'ning mantig'i.

Ikkinchi blok: `pg_upgrade` ishlamaydigan ustunlar va GiST inet indekslari. Birinchi so'rov `reg*` turidagi ustunlarni qidiradi, ikkinchisi GiST indekslarini `inet`/`cidr` operator class'lari bilan, va opclass extension'ga tegishlimi.

```pg run
create table r1 (id int, f regproc, c regclass, ty regtype, ns regnamespace);
create table okt (id int);
select a.attrelid::regclass as tbl, a.attname, t.typname
from pg_attribute a
join pg_type t on t.oid = a.atttypid
join pg_class c on c.oid = a.attrelid
where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
  and not a.attisdropped and a.attnum > 0
  and t.typname in ('regcollation','regconfig','regdictionary','regnamespace','regoper','regoperator','regproc','regprocedure')
order by 1, 2;

create table hosts (ip inet);
create index hosts_gist on hosts using gist (ip inet_ops);
select i.indexrelid::regclass as idx, oc.opcname, a.amname,
       exists (select 1 from pg_depend d
               where d.classid = 'pg_opclass'::regclass and d.objid = oc.oid and d.deptype = 'e') as opclass_in_extension
from pg_index i
join pg_opclass oc on oc.oid = any (i.indclass)
join pg_am a on a.oid = oc.opcmethod
where a.amname = 'gist' and oc.opcintype in ('inet'::regtype, 'cidr'::regtype);
```

```text
 tbl | attname | typname
-----+---------+--------------
 r1  | f       | regproc
 r1  | ns      | regnamespace
(2 rows)

 idx        | opcname  | amname | opclass_in_extension
------------+----------+--------+----------------------
 hosts_gist | inet_ops | gist   | f
(1 row)
```

Birinchi natijada `r1.f` (`regproc`) va `r1.ns` (`regnamespace`) topildi: ular `pg_upgrade` ni to'xtatadi, `regclass` va `regtype` esa topilmadi (ruxsat etilgan). Ikkinchi natijada `hosts_gist` core'ning `inet_ops` opclass'ida va `opclass_in_extension` `f`: bu o'zgartirilgan, xavfsiz variant. `btree_gist` ning noto'g'ri opclass'lari uchun shu so'rovda `opclass_in_extension` `t` chiqadi, bunday indeksni upgrade'dan oldin o'chirish va qayta yaratish kerak.

Uchinchi blok: ketma-ketliklar. Logical replication'da (19 dan eski publisher'da) ularni cutover'dan oldin oldinga surish kerak. Skriptni `pg_sequences` dan hosil qilamiz va xavfsizlik zaxirasi 1000 qo'shamiz.

```pg run
create table devices (id int generated always as identity primary key, name text);
insert into devices (name) select 'd' || g from generate_series(1, 250) g;
select schemaname, sequencename, last_value from pg_sequences;
select format('select setval(%L, %s);', schemaname || '.' || sequencename, last_value + 1000) as stmt
from pg_sequences order by sequencename;
```

```text
 schemaname | sequencename   | last_value
------------+----------------+------------
 public     | devices_id_seq | 250
(1 row)

 stmt
-----------------------------------------------
 select setval('public.devices_id_seq', 1250);
(1 row)
```

Identity ustuni uchun `devices_id_seq` yaratilgan va oxirgi qiymat 250. `format('%L')` sequence nomini xavfsiz qo'shtirnoqlaydi va `setval` buyrug'i yangi serverda bajarilsa, keyingi `INSERT` 1251 dan boshlanadi. Zaxira cutover paytida eski serverga tushgan yozuvlar uchun: hech qachon pastroq qiymat qo'ymang, chunki takrorlanish `duplicate key` beradi.

### Mashq: logical replication to'siqlarini topuvchi view

Starter sodda view bilan keladi: u PK'siz hamma jadvalni chiqaradi. View'ni replica identity'ni hisobga oladigan qilib to'g'rilang.

```pg run
create table orders (id int primary key, note text);
create table logs (id int, msg text);
create table cfg (k text, v text);
alter table cfg replica identity full;
create table tokens (id int primary key, t text);
alter table tokens replica identity nothing;
create table tags (id int not null, name text);
create unique index tags_id_uq on tags (id);
alter table tags replica identity using index tags_id_uq;

create view replication_blockers as
select c.relname::text as table_name, 'default'::text as replica_identity
from pg_class c
where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
  and not exists (select 1 from pg_index i where i.indrelid = c.oid and i.indisprimary);

select * from replication_blockers order by 1;
```

```pg test
select 'tokens (NOTHING) ro''yxatda' as test,
       exists (select 1 from replication_blockers where table_name = 'tokens' and replica_identity = 'nothing') as ok;
select 'logs (PK yo''q, default) ro''yxatda' as test,
       exists (select 1 from replication_blockers where table_name = 'logs' and replica_identity = 'default') as ok;
select 'cfg (FULL) va tags (INDEX) ro''yxatda yo''q' as test,
       not exists (select 1 from replication_blockers where table_name in ('cfg', 'tags')) as ok;
select 'orders (PK, default) ro''yxatda yo''q' as test,
       not exists (select 1 from replication_blockers where table_name = 'orders') as ok;
select 'aniq 2 qator' as test, (select count(*) from replication_blockers) = 2 as ok;
```

## Qachon qo'llamaslik kerak

- Kichik bazada (bir necha GB) va to'xtash oynasi bor bo'lsa, logical replication bilan o'tishga urinmang: dump/restore oddiyroq, indekslarni qayta quradi va bloat'ni tozalaydi.
- Bir yo'lga ko'r-ko'rona ishonmang: `pg_upgrade --link` ni test nusxada ishlatmasdan production'da birinchi marta bajarmang, chunki orqaga qaytish yo'li yopiladi.
- Logical replication'ni PK'siz jadvallar, large object'lar yoki sequence'larga tayanadigan ilova bilan "avtomatik" deb hisoblamang: yuqoridagi to'siqlar qo'lda hal qilinadi.
- Minor versiya yangilash uchun (masalan, 19.1 dan 19.2) bu yo'llar kerak emas: binarlarni almashtirish va qayta ishga tushirish yetadi.
- `pg_upgrade` dan keyin statistikani qayta yig'maslik yoki `VACUUM FULL` bilan "tozalash": ikkinchisi og'ir va keraksiz, birinchisi sekin so'rovlarga olib keladi.
- Upgrade bilan birga ilova yangilash va sxema o'zgarishlarini bir kechada qilmang: muammo chiqsa sababni ajratib bo'lmaydi.

## Production'da

- Rejaga kiriting: `pg_upgrade --check` ni test nusxada, `--link` yoki `--clone` bilan to'liq mashq, ilova uchun yuklama testi, orqaga qaytish rejasi (eski klaster va oxirgi backup, 78-dars).
- Upgrade'dan oldin: replica identity va PK tekshiruvi (laboratoriyadagi so'rovlar), `reg*` ustunlar, `btree_gist` inet/cidr indekslari, extension'lar ro'yxati va ularning yangi serverdagi mavjudligi (`pg_available_extension_versions`), `wal_level` va slot'lar.
- Upgrade'dan keyin: `vacuumdb` buyruqlari (statistika), `ALTER EXTENSION ... UPDATE` skripti, hujjat ko'rsatgan qayta indekslash tavsiyalari (full text search, `pg_trgm`, `dmetaphone`/`soundex`), sekin so'rovlarni qiyoslash (64-dars: `pg_stat_statements` ni oldingi bilan).
- Logical replication yo'lida: slot lag'ini (86-dars) cutover'gacha kuzating, sequence'larni cutover tranzaksiyasi tinch bo'lgach yangilang, ilova ulanishlarini yangi serverga pooler (93-dars) orqali o'tkazing.
- Replika (standby) larni alohida yangilash bo'limi hujjatda (rsync bilan) bor: standby'ni qayta qurishdan tezroq, lekin qadamma-qadam bajarish shart.
- Ilova tomonda: yangi versiyada o'zgargan default'lar (masalan, 19 da `standard_conforming_strings` doim yoqiq, JIT default o'chiq) xatti-harakatni o'zgartirishi mumkin: release eslatmalarini "migration" bo'limi bilan o'qing.

## Xulosa

- Major versiyada data katalogi formati mos emas; uch yo'l: dump/restore (oddiy, uzun to'xtash), `pg_upgrade` (katalog qayta quriladi, ma'lumot fayllari rejimga qarab ko'chadi) va logical replication (to'xtashsiz, ko'p qo'lda qadam).
- `pg_upgrade --check` ma'lumotni o'zgartirmaydi va ma'lum muammolarni oldindan topadi; `--link`/`--swap` tezroq, lekin orqaga yo'lni yopadi, `--copy`/`--clone` da eski klaster saqlanadi.
- `pg_upgrade` dan keyin statistika qadami shart: `vacuumdb --all --analyze-in-stages --missing-stats-only` va `--analyze-only`; extension C kutubxonalari oldindan o'rnatiladi va keyin yangilanadi.
- Logical replication'da DDL, large object va (19 dan eski publisher'da) sequence replikatsiya qilinmaydi; UPDATE/DELETE uchun replica identity kerak, sequence'lar cutover'dan oldin `setval` bilan suriladi.
- PostgreSQL 19 da `btree_gist` ning inet/cidr indekslari upgrade'ni to'xtatadi, CR/LF li nomlar taqiqlangan va FTS/`pg_trgm`/`dmetaphone` indekslari qayta indekslanishi tavsiya qilinadi.
- Keyingi (oxirgi) dars: capstone, GPS telemetriya bazasini loyihalash va optimallash.
