---
n: 78
slug: pitr
title: "WAL arxivlash va PITR"
summary: "WAL arxivlash har to'lgan WAL segmentini xavfsiz joyga nusxalaydi (archive_mode, archive_command yoki archive_library). Base backup bilan birga bu point-in-time recovery (PITR) beradi: backup'ni tiklab, restore_command orqali arxivdagi WAL'ni vaqt, LSN, tranzaksiya yoki nomlangan restore point'gacha qayta o'ynash mumkin. Har tiklash yangi timeline yaratadi. Laboratoriyada restore point yozuvi, segment almashishi, WAL fayl nomi va timeline ko'rsatiladi, real serverga oid qadamlar sozlama va buyruq namunalari bilan beriladi."
duration: 55
sources:
  - id: pg-pitr
    note: "Continuous Archiving and PITR bo'limi: WAL arxivlashni sozlash (archive_mode, archive_command, archive_library, nolinchi chiqish kodi qoidasi, mavjud faylni ustidan yozmaslik), arxivdan tiklash qadamlari (recovery.signal, restore_command, recovery target), timeline'lar va history fayllari, cheklovlar (tablespace yo'llari, konfiguratsiya fayllari WAL'da emas)"
  - id: pg-wal-settings
    note: "Server sozlamalari (config.sgml): archive_mode (on, always, faqat server ishga tushganda), archive_command, archive_library, archive_timeout, restore_command, recovery_target_time, recovery_target_lsn, recovery_target_xid, recovery_target_name, recovery_target_inclusive, recovery_target_action (default pause), recovery_target_timeline (default latest); pg_stat_archiver ustunlari laboratoriyada tekshirilgan"
  - id: suzuki
    note: "Kitobdagi PITR va timeline bo'limlari umumiy tasavvur uchun fon (PostgreSQL ning eski versiyasi bo'yicha); bu darsdagi har bir fakt 19 hujjati va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Yangi serverda postgresql.conf'ga archive_mode = on va archive_command yozildi, pg_ctl reload bajarildi. pg_stat_archiver'da archived_count nolda turibdi. Eng ehtimoliy sabab?"
    options:
      - "archive_command faqat superuser sessiyasida o'qiladi"
      - "Arxiv faqat checkpoint'dan keyin ishlay boshlaydi"
      - "archive_mode faqat server ishga tushganda o'qiladi: restart kerak (wal_level ham minimal bo'lmasligi shart)"
      - "archive_mode = on faqat standby'da ma'noga ega"
    answer: 2
    explain: "Hujjat: archive_mode faqat server ishga tushganda o'rnatiladi, shuning uchun reload yetmaydi. archive_command esa reload bilan o'zgaradi, lekin u faqat archive_mode ishga tushishda yoqilgan bo'lsa ishlatiladi. Shuningdek archive_mode wal_level = minimal bilan yoqilmaydi. Arxivlash faqat to'lgan segment uchun chaqiriladi, checkpoint kutilmaydi."
  - q: "archive_command = 'cp %p /mnt/archive/%f || true' yozilgan. Disk to'lib, cp xato qaytaradi. Server nima qiladi va oqibati qanday?"
    options:
      - "Server arxivlashni to'xtatadi va pg_wal'ni o'chirmaydi: shuning uchun xavfsiz"
      - "Buyruq 0 qaytargani uchun server segmentni arxivlangan deb hisoblab o'chiradi yoki qayta ishlatadi: arxiv zanjiri buziladi, PITR mumkin bo'lmay qoladi"
      - "Server xato logiga yozadi va segmentni qayta-qayta nusxalaydi"
      - "Server PANIC bilan to'xtaydi"
    answer: 1
    explain: "Hujjat: buyruq faqat muvaffaqiyatda nol qaytarishi kerak. Nol olgach server segmentni arxivlangan deb hisoblab o'chiradi yoki qayta ishlatadi. '|| true' xatoni yashiradi, natijada arxivda teshik qoladi va keyingi barcha WAL'ni PITR uchun ishlatib bo'lmaydi. Nolga teng bo'lmagan natijada esa server xuddi shu faylni davriy qayta urinadi."
  - q: "Soat 14:05 da ishlab chiqaruvchi jadvalni tasodifan DROP qildi, siz 14:00 da backup olgansiz. PITR uchun to'g'ri tanlov?"
    options:
      - "recovery_target_time = '14:05' va recovery_target_inclusive = on"
      - "recovery_target = 'immediate'"
      - "recovery_target_timeline = 'current'"
      - "recovery_target_time ni DROP'dan sal oldingi vaqtga qo'ying (recovery_target_action = pause bilan ko'rib chiqing), maqsad vaqti base backup tugagandan keyin bo'lishi shart"
    answer: 3
    explain: "Maqsad DROP'dan oldin bo'lishi kerak, aks holda DROP ham qayta o'ynaladi. Default recovery_target_action = pause: maqsadga yetgach server to'xtab turadi va siz ma'lumotni tekshirib ko'rasiz, to'g'ri bo'lsa pg_wal_replay_resume() yoki promote. Maqsad nuqta base backup tugashidan keyin bo'lishi shart. 'immediate' esa backup tugagan nuqtada to'xtatadi, timeline esa boshqa narsa."
  - q: "PITR tugagach server yangi timeline (masalan 2) ni boshladi. WAL fayl nomi 000000020000000000000007 ko'rinishida. Timeline'ning vazifasi nima?"
    options:
      - "Tiklashdan keyin yozilgan WAL ni asl tarixdan ajratadi, shunda oldingi tarmoqdagi segmentlar ustidan yozilmaydi va keyinroq boshqa nuqtaga qaytish mumkin"
      - "Timeline faqat standby'larni ajratish uchun, PITR'ga aloqasi yo'q"
      - "Timeline 16MB segmentlarni bir-biriga bog'laydi"
      - "Timeline backup'ning shifrlash kaliti"
    answer: 0
    explain: "Arxiv tiklash tugaganda yangi timeline yaratiladi, uning ID'si WAL fayl nomining boshida. Shuning uchun yangi tarixning fayllari eski tarixnikini ezmaydi va siz bir nechta nuqtani ketma-ket sinab ko'ra olasiz. Har yangi timeline uchun history fayli yoziladi va arxivlanadi (hujjatga ko'ra uni abadiy saqlash arzon)."
  - q: "Kam yuklamali serverda soatiga bitta segment ham to'lmaydi. Arxivdagi yangiliklar 3 soat orqada. Nima qilish mumkin va uning narxi?"
    options:
      - "wal_level ni logical qilish: arxiv tezlashadi"
      - "fsync ni o'chirish: WAL tezroq tugallanadi"
      - "archive_timeout ni 1 daqiqa atrofida qo'yish: server har shu vaqtda segmentni majburan almashtiradi, lekin har bunday segment baribir to'liq 16MB hajmda arxivlanadi"
      - "archive_timeout = 1 sekund qo'yish: bepul va xavfsiz"
    answer: 2
    explain: "Arxiv faqat to'lgan segment uchun chaqiriladi, shuning uchun kam trafikda kechikish katta. archive_timeout segmentni majburan almashtiradi. Hujjat: erta yopilgan segment ham to'liq uzunlikda bo'ladi, shuning uchun juda qisqa timeout arxivni shishiradi. Daqiqa atrofida tavsiya etiladi, tezroq kerak bo'lsa streaming replikatsiya o'ylang."
  - q: "pg_stat_archiver'da failed_count tez o'smoqda, last_failed_wal bor. pg_wal diski to'lib boryapti. Eng muhim xavf nima?"
    options:
      - "Hech narsa: arxiv sekin bo'lsa ham normal ishlash davom etadi"
      - "pg_wal to'lib ketsa PostgreSQL PANIC bilan to'xtaydi (commit qilingan ma'lumot yo'qolmaydi, lekin baza disk bo'shatilgunga qadar o'chiq turadi)"
      - "Server avtomatik archive_mode = off ga o'tadi"
      - "Server eski segmentlarni arxivlanmasdan o'chiradi va ishlashda davom etadi"
    answer: 1
    explain: "Arxivlanmagan segmentlar pg_wal'da to'planadi. Hujjat: pg_wal joylashgan fayl tizimi to'lsa, PostgreSQL PANIC bilan to'xtaydi: commit qilingan tranzaksiyalar yo'qolmaydi, lekin baza joy bo'shatilgunga qadar ishlamaydi. Shuning uchun pg_stat_archiver va pg_wal hajmini kuzatish shart."
task:
  title: "Restore point'dan keyingi WAL"
  prompt: |
    Boshlang'ich kod `orders` jadvalini to'ldiradi, undagi eski qatorlarni tozalaydi, so'ng `before_cleanup` nomli restore point yaratadi va "xavfli" tozalashni (`id > 90` qatorlarini o'chirish) bajaradi. `marks` jadvalida uchta chegara bor: `start`, `rp` (restore point yozuvining LSN'i) va `end`.

    PITR'ni `before_cleanup` gacha qilsangiz, restore point'dan keyingi yozuvlar qayta o'ynalmaydi. `answer` view'i shu "o'ynalmaydigan" qismni tavsiflashi kerak. Hozir u butun oraliqni `start` dan boshlab sanaydi. To'g'rilang: view bitta qator qaytarsin, ustunlari:

    - `restore_point`: WAL'dagi `RESTORE_POINT` yozuvining nomi (tavsifi);
    - `records_after_point` (bigint): `rp` dan `end` gacha WAL yozuvlari soni;
    - `deletes_after_point` (bigint): shulardan `Heap` `DELETE` yozuvlari soni.

    Tekshiruv natijani `marks` dagi chegaralardan o'zi hisoblab solishtiradi.
  lang: sql
  starter: |
    create extension pg_walinspect;
    create table orders (id int primary key, status text not null);
    create table marks (step text, lsn pg_lsn);
    insert into marks select 'start', pg_current_wal_insert_lsn();
    insert into orders select g, 'new' from generate_series(1, 100) g;
    delete from orders where id <= 10;
    insert into marks select 'rp', pg_create_restore_point('before_cleanup');
    delete from orders where id > 90;
    insert into marks select 'end', pg_current_wal_insert_lsn();

    create view answer as
    select (select description from pg_get_wal_records_info(
              (select lsn from marks where step = 'start'),
              (select lsn from marks where step = 'end'))
            where record_type = 'RESTORE_POINT') as restore_point,
           count(*) as records_after_point,
           count(*) filter (where resource_manager = 'Heap' and record_type = 'DELETE') as deletes_after_point
    from pg_get_wal_records_info(
           (select lsn from marks where step = 'start'),
           (select lsn from marks where step = 'end'));

    select * from answer;
  solution: |
    create extension pg_walinspect;
    create table orders (id int primary key, status text not null);
    create table marks (step text, lsn pg_lsn);
    insert into marks select 'start', pg_current_wal_insert_lsn();
    insert into orders select g, 'new' from generate_series(1, 100) g;
    delete from orders where id <= 10;
    insert into marks select 'rp', pg_create_restore_point('before_cleanup');
    delete from orders where id > 90;
    insert into marks select 'end', pg_current_wal_insert_lsn();

    create view answer as
    select (select description from pg_get_wal_records_info(
              (select lsn from marks where step = 'start'),
              (select lsn from marks where step = 'end'))
            where record_type = 'RESTORE_POINT') as restore_point,
           count(*) as records_after_point,
           count(*) filter (where resource_manager = 'Heap' and record_type = 'DELETE') as deletes_after_point
    from pg_get_wal_records_info(
           (select lsn from marks where step = 'rp'),
           (select lsn from marks where step = 'end'));

    select * from answer;
  solutionNotes: |
    - `pg_create_restore_point('before_cleanup')` WAL'ga `XLOG/RESTORE_POINT` yozuvini yozadi va uning LSN'ini qaytaradi. PITR'da `recovery_target_name = 'before_cleanup'` aynan shu yozuvgacha o'ynaydi, undan keyingi yozuvlar qayta o'ynalmaydi.
    - Oraliqning pastki chegarasi `rp`: restore point'dan oldingi `DELETE`'lar (eski qatorlarni tozalash, `id <= 10`) tiklangan holatda bo'ladi. Starter ularni ham sanagani uchun `deletes_after_point` ikki baravar chiqadi.
    - `restore_point` ustuni restore point nomini WAL yozuvining tavsifidan oladi: shu qator oraliq `start` dan boshlansa ham topiladi, lekin sanash uchun `rp` dan boshlash kerak.
    - Natija `pg_get_wal_records_info` ning ikkala chegarasiga bog'liq: `end` insert pozitsiyasi, yozuvlar flush'ga yetgan bo'lishi shart emas, shuning uchun oraliq `rp` va `end` mark'lari bilan aniq belgilanadi.
  checklist:
    - "answer view'i bitta qator qaytaradi"
    - "restore_point nomi WAL yozuvidan olinadi"
    - "Oraliq rp mark'idan boshlanadi (start dan emas)"
    - "deletes_after_point faqat Heap DELETE yozuvlarini sanaydi"
---

## Muammo

Payshanba kuni soat 14:05 da yangi ishlab chiquvchi "tozalash skripti"ni production'da ishga tushirdi. `DELETE FROM orders WHERE ...` o'rniga WHERE'siz yozilgan edi. Tranzaksiya commit qilindi. Kechasi olingan `pg_dump` 13 soat eski: bugungi hamma buyurtma yo'qolgan bo'lardi. Replika yordam bermaydi: DELETE unga allaqachon yetib borgan.

Sizga kerak bo'lgani: "bazani soat 14:04:59 dagi holatiga qaytaring". Buning uchun bitta narsa kerak edi: kechasi olingan base backup va undan keyingi barcha WAL arxivi. Bu dars WAL arxivlashni sozlash, arxivdan tiklash va tiklash nuqtasini tanlashni ko'rsatadi, hamda timeline nima uchun kerakligini tushuntiradi. 73-77-darslardagi WAL, checkpoint, recovery va durability bilimiga tayanamiz.

## Asosiy g'oya

### Arxivlash nima qiladi

WAL segmentlari 16MB (default) fayllar. Arxivlash yoqilmaganda server bir nechta segmentni saqlab, eskilarini qayta ishlatadi: oxirgi checkpoint'dan oldingi yozuvlar crash recovery uchun keraksiz (75-76-darslar). Arxivlashda har to'lgan segment qayta ishlatilishidan oldin boshqa joyga nusxalanadi. Ketma-ket arxivlangan segmentlar bazaning butun WAL tarixini beradi. Base backup (79-dars) bilan birga bu istalgan nuqtaga qaytish imkonini yaratadi.

Postgres arxiv qanday amalga oshirilishini hal qilmaydi: u sizning buyrug'ingizni yoki kutubxonangizni chaqiradi. Yoqish uchun:

- `wal_level` `replica` yoki yuqori bo'lishi shart (`minimal` bilan `archive_mode` yoqilmaydi);
- `archive_mode = on` (yoki `always`);
- `archive_command` yoki `archive_library`ni o'rnating.

`archive_mode` faqat server ishga tushganda o'qiladi (restart kerak), `archive_command` esa reload bilan o'zgaradi. `always` rejimi tiklash yoki standby paytida ham arxivlashni yoqadi: arxivdan olingan yoki oqim bilan kelgan fayllar qayta arxivlanadi (82-darsda batafsil). `archive_library` bo'sh bo'lsa (default) shell buyrug'i ishlatiladi, ikkalasini birga o'rnatish xato. Kutubxona varianti C modul, shell'dan tezroq bo'lishi mumkin: `contrib/basic_archive` ishlaydigan namuna.

```ini
# postgresql.conf (restart kerak: archive_mode)
wal_level = replica
archive_mode = on
archive_command = 'test ! -f "/mnt/server/archivedir/%f" && cp "%p" "/mnt/server/archivedir/%f"'
archive_timeout = 60
```

`%p` fayl yo'li (ma'lumotlar katalogiga nisbatan), `%f` faqat fayl nomi. Hujjat bu buyruqni misol sifatida beradi, tavsiya sifatida emas.

### Nol chiqish kodi qoidasi

Eng muhim qoida: buyruq faqat va faqat muvaffaqiyatda nol qaytarishi kerak. Nol olgach server segmentni arxivlangan deb hisoblab o'chiradi yoki qayta ishlatadi. Nolga teng bo'lmagan chiqishda esa server xuddi shu faylni davriy qayta urinadi. Shuning uchun `|| true` kabi "xatoni yashirish" arxivda teshik qoldiradi: undan keyingi hamma WAL PITR uchun foydasiz.

Ikkinchi qoida: mavjud arxiv faylini ustidan yozmang. Yuqoridagi `test ! -f` shu uchun. Kamdan-kam hollarda server allaqachon arxivlangan faylni qayta arxivlashi mumkin (masalan crash arxivlash yozuvidan oldin bo'lsa): bunda buyruq mazmuni bir xil fayl uchun nol, har xil mazmun uchun nolga teng bo'lmagan qiymat qaytarishi kerak. Oddiy `cp -i` bunga ishonchli emas: GNU `cp` mavjud fayl bo'lsa ham nol qaytaradi.

### Arxiv kechikishi va archive_timeout

Arxiv buyrug'i faqat to'lgan segment uchun chaqiriladi. Kam yuklamali serverda segment soatlab to'lmasligi mumkin, ya'ni arxivdagi eng yangi tranzaksiya soatlab eski. `archive_timeout` bu kechikishni chegaralaydi: server shu vaqt o'tgach (va faoliyat bo'lsa) segmentni majburan almashtiradi. Lekin erta yopilgan segment ham to'liq uzunlikda arxivlanadi, shuning uchun juda qisqa vaqt arxivni shishiradi. Hujjat daqiqa atrofini tavsiya qiladi, tezroq kerak bo'lsa streaming replikatsiyani (82-darsda batafsil).

### Tiklash: restore_command va recovery target

Tiklash tartibi (hujjat bo'yicha): serverni to'xtating, ma'lumotlar katalogini base backup bilan almashtiring, `pg_wal` ichidagi eskirgan fayllarni olib tashlang, tiklash sozlamalarini yozing va ma'lumotlar katalogida bo'sh `recovery.signal` faylini yarating, so'ng serverni ishga tushiring. Server tiklash rejimiga o'tib arxivdagi WAL'ni o'qiydi. Tugagach u `recovery.signal` ni o'zi o'chiradi va odatiy ishga o'tadi. Tiklash paytida odamlar ulanmasligi uchun `pg_hba.conf` ni vaqtincha cheklash tavsiya etiladi.

Majburiy narsa `restore_command`: arxivdan segmentni olib keladi. U ham nol/nolga teng bo'lmagan chiqish kodi bilan ishlaydi: arxivda yo'q fayl so'ralsa nolga teng bo'lmagan qiymat qaytarishi kerak va bu xato emas. Tiklash odatda arxiv tugagan joyda "file not found" xabari bilan yakunlanadi, boshida esa `.history` faylini so'rash ham normal. Arxivda bo'lmagan segment `pg_wal/` ichidan qidiriladi, lekin arxivdagi versiya afzal.

```ini
# postgresql.conf (tiklanayotgan klaster)
restore_command = 'cp "/mnt/server/archivedir/%f" "%p"'
recovery_target_time = '2026-12-10 14:04:59+05'
recovery_target_action = 'pause'
```

```bash
# tiklash: tayyorgarlikdan keyin
touch "$PGDATA/recovery.signal"
pg_ctl -D "$PGDATA" start
```

Agar maqsad ko'rsatilmasa, tiklash arxivdagi barcha WAL'ni o'ynab, iloji boricha oxirgi holatga keladi. Aks holda maqsadni qo'yasiz:

| Parametr | Maqsad |
|---|---|
| `recovery_target_time` | Vaqt (vaqt zonasi ofseti yoki to'liq nomi bilan, qisqartma emas) |
| `recovery_target_lsn` | WAL pozitsiyasi |
| `recovery_target_xid` | Tranzaksiya ID (hujjat: bu qiymatni aniq tanlaydigan vositalar yo'q) |
| `recovery_target_name` | `pg_create_restore_point()` bilan yaratilgan nom |
| `recovery_target = 'immediate'` | Birinchi izchil holat (backup tugagan nuqta) |

`recovery_target_inclusive` (default `on`) maqsad nuqtadagi tranzaksiyani qo'shish yoki qo'shmaslikni belgilaydi. `recovery_target_action` maqsadga yetgach nima qilishni aytadi: `pause` (default) serverni to'xtatib turadi, `promote` tiklashni yakunlab ulanishlarni ochadi, `shutdown` serverni o'chiradi. `pause` ko'rish uchun: o'qiydigan so'rovlar bilan maqsad to'g'riligini tekshirasiz. To'g'ri bo'lsa `pg_wal_replay_resume()` tiklashni tugatadi, noto'g'ri bo'lsa serverni to'xtatib maqsadni keyinroqqa o'zgartirasiz. Maqsadga yetilmasdan arxiv tugasa server fatal xato bilan to'xtaydi. Maqsad base backup tugagan vaqtdan keyin bo'lishi shart: backup davom etayotgan paytga tiklab bo'lmaydi, oldingi backup'ni oling.

## Chuqurroq: timeline'lar, restore point va kuzatish

### Timeline'lar

Tiklash tugaganda yangi timeline yaratiladi va undan keyin yozilgan WAL shu timeline'ga tegishli. Timeline ID WAL fayl nomining birinchi 8 hex belgisi (73-dars). Shunday qilib yangi tarix eski tarixning segmentlarini ezmaydi. Siz bir necha PITR'ni ketma-ket sinab, eng yaxshi nuqtani topishingiz mumkin. Har yangi timeline uchun kichik matnli `.history` fayli yoziladi (qaysi timeline'dan va qachon ajralgani) va WAL bilan birga arxivlanadi: hujjatga ko'ra uni abadiy saqlash arzon.

`recovery_target_timeline` default `latest`: arxivdagi eng oxirgi timeline. `current` base backup olingan paytdagi timeline bo'ylab ketadi, aniq ID esa murakkab qayta tiklash holatlari uchun. Odatda bu parametr kerak emas. Hexadecimal ID ni `0x` prefiksi bilan yozish mumkin: `00000011...` fayl nomida timeline `0x11`, ya'ni 17.

### Nomlangan restore point

`pg_create_restore_point('nom')` WAL'ga nomli belgi yozadi. Xavfli ish (migratsiya, ommaviy o'chirish) oldidan uni yaratib, tiklashda `recovery_target_name` bilan aniq shu nuqtaga qaytasiz: vaqtni izlash shart emas. Hujjat bu usulni va vaqtni "amalda foydali" deb, tranzaksiya ID ni esa tanlash qiyin deb beradi.

### Nimani arxiv qamramaydi

WAL arxivi faqat SQL orqali bo'lgan o'zgarishlarni tiklaydi: `postgresql.conf`, `pg_hba.conf`, `pg_ident.conf` kabi qo'lda tahrirlanadigan fayllarni emas. Ularni alohida saqlang. Cheklovlar (hujjatdan): base backup paytida shablon baza o'zgarsa, `CREATE DATABASE` natijasi noto'g'ri tiklanishi mumkin. `CREATE TABLESPACE` WAL'ga mutlaq yo'l bilan yoziladi, shuning uchun boshqa mashinada tiklash xavfli: tablespace o'zgargandan keyin yangi base backup oling.

### Hajm va kuzatish

Default WAL formati sahifa nusxalari tufayli ancha katta (74-dars). Ularni kamaytirish: checkpoint intervalini oshirish (75-dars) yoki `wal_compression`. `full_page_writes = off` PITR'ga halal bermaydi, lekin uning xavfi bor (77-dars).

Arxivlash holati `pg_stat_archiver` view'ida: `archived_count`, `last_archived_wal`, `last_archived_time`, `failed_count`, `last_failed_wal`, `last_failed_time`. Arxiv buyrug'i signal yoki shell xatosi (chiqish kodi 125 dan katta, masalan "command not found") bilan tugasa, arxivlovchi jarayon to'xtab qayta ishga tushadi va bu `pg_stat_archiver` da ko'rinmaydi. Shuning uchun log'ni ham kuzating, skript yozsangiz `log_destination` da stderr'ni yoqing. Arxiv sekin yursa, `pg_wal` o'sadi. Agar `pg_wal` fayl tizimi to'lsa, server PANIC bilan to'xtaydi: commit qilingan tranzaksiyalar yo'qolmaydi, lekin baza joy bo'shatilgunga qadar o'chiq.

## Misol: laboratoriyada arxivlash belgilari

Laboratoriya PGlite'da: arxivlash o'chiq, tiklash yo'q. Shuning uchun biz arxivlash atrofidagi narsalarni ko'ramiz: sozlamalar, restore point yozuvi, segment almashishi va fayl nomi. Arxivlashning o'zi va tiklash real serverda.

Avval sozlamalar va arxivlash statistikasi:

```pg run
select name, setting
from pg_settings
where name in ('archive_mode', 'archive_command', 'archive_library', 'archive_timeout',
               'wal_level', 'restore_command', 'recovery_target_action',
               'recovery_target_timeline', 'recovery_target_inclusive')
order by name;

select archived_count, failed_count, last_archived_wal is null as hali_arxivlanmagan
from pg_stat_archiver;
```

```text
 name                      | setting
---------------------------+------------
 archive_command           | (disabled)
 archive_library           |
 archive_mode              | off
 archive_timeout           | 0
 recovery_target_action    | pause
 recovery_target_inclusive | on
 recovery_target_timeline  | latest
 restore_command           |
 wal_level                 | replica
(9 rows)

 archived_count | failed_count | hali_arxivlanmagan
----------------+--------------+--------------------
 0              | 0            | t
(1 row)
```

`archive_mode = off`, shuning uchun `archive_command` "(disabled)" va hech narsa arxivlanmagan. Default'lar hujjatga mos: `recovery_target_action = pause`, `recovery_target_timeline = latest`, `recovery_target_inclusive = on`.

Endi restore point va segment almashishi. `pg_create_restore_point` nomli yozuv qo'yadi. `pg_switch_wal` joriy segmentni yopib yangisini boshlaydi: arxivlash aynan shu yopilgan segmentlarga ishlaydi. Yozuvlarni `pg_walinspect` bilan o'qiymiz:

```pg run
create extension pg_walinspect;
create table marks (step text, lsn pg_lsn, seg text);
insert into marks select 'start', pg_current_wal_insert_lsn(), pg_walfile_name(pg_current_wal_insert_lsn());

create table t (a int);
insert into t select generate_series(1, 10);
select pg_create_restore_point('before_drop') is not null as yaratildi;

insert into marks select 'rp', pg_current_wal_insert_lsn(), pg_walfile_name(pg_current_wal_insert_lsn());
select pg_switch_wal() is not null as almashdi;
insert into marks select 'switch', pg_current_wal_insert_lsn(), pg_walfile_name(pg_current_wal_insert_lsn());

select (select seg from marks where step = 'start') = (select seg from marks where step = 'rp') as rp_gacha_bir_segment,
       (select seg from marks where step = 'rp') <> (select seg from marks where step = 'switch') as switch_dan_keyin_yangi_segment;

select resource_manager, record_type, description
from pg_get_wal_records_info((select lsn from marks where step = 'start'), 'FFFFFFFF/FFFFFFFF')
where record_type in ('RESTORE_POINT', 'SWITCH');
```

```text
 yaratildi
-----------
 t
(1 row)

 almashdi
----------
 t
(1 row)

 rp_gacha_bir_segment | switch_dan_keyin_yangi_segment
----------------------+--------------------------------
 t                    | t
(1 row)

 resource_manager | record_type   | description
------------------+---------------+-------------
 XLOG             | RESTORE_POINT | before_drop
 XLOG             | SWITCH        | NULL
(2 rows)
```

`XLOG/RESTORE_POINT` yozuvining tavsifi nomning o'zi: `recovery_target_name` aynan shuni qidiradi. `XLOG/SWITCH` yozuvi segmentni to'ldirmasdan yopadi (shuning uchun `archive_timeout` arxivga to'liq hajmli fayl beradi, hujjat ham shuni ogohlantiradi).

Endi fayl nomining tuzilishi. `pg_split_walfile_name` nomni timeline va segment raqamiga ajratadi (hujjat misolidagi `00000011000000A10000004F` fayli 17-timeline):

```pg run
select * from pg_split_walfile_name('00000011000000A10000004F');

select pg_walfile_name('A9/65123456') as segment_nomi,
       length(pg_walfile_name(pg_current_wal_lsn())) as nom_uzunligi,
       (select timeline_id from pg_control_checkpoint()) as joriy_timeline;
```

```text
 segment_number | timeline_id
----------------+-------------
 41295          | 17
(1 row)

 segment_nomi             | nom_uzunligi | joriy_timeline
--------------------------+--------------+----------------
 00000001000000A900000065 | 24           | 1
(1 row)
```

Birinchi 8 belgi timeline (hex), keyingi 16 belgi segment raqami. PITR'dan keyin server odatda 2 va undan yuqori timeline'da ishlaydi.

### Mashq: restore point'dan keyingi WAL

Starter `marks` ga `start`, `rp` va `end` ni qo'yadi. `answer` view'i butun oraliqni `start` dan sanaydi, shuning uchun restore point'dan oldingi `DELETE`'larni ham qo'shadi. To'g'rilang.

```pg run
create extension pg_walinspect;
create table orders (id int primary key, status text not null);
create table marks (step text, lsn pg_lsn);
insert into marks select 'start', pg_current_wal_insert_lsn();
insert into orders select g, 'new' from generate_series(1, 100) g;
delete from orders where id <= 10;
insert into marks select 'rp', pg_create_restore_point('before_cleanup');
delete from orders where id > 90;
insert into marks select 'end', pg_current_wal_insert_lsn();

create view answer as
select (select description from pg_get_wal_records_info(
          (select lsn from marks where step = 'start'),
          (select lsn from marks where step = 'end'))
        where record_type = 'RESTORE_POINT') as restore_point,
       count(*) as records_after_point,
       count(*) filter (where resource_manager = 'Heap' and record_type = 'DELETE') as deletes_after_point
from pg_get_wal_records_info(
       (select lsn from marks where step = 'start'),
       (select lsn from marks where step = 'end'));

select * from answer;
```

```pg test
select 'answer view bitta qator qaytaradi' as test,
       (select count(*) from answer) = 1 as ok;
select 'restore_point nomi WAL yozuvidan olingan' as test,
       (select restore_point from answer) = 'before_cleanup' as ok;
select 'records_after_point rp dan end gacha sanalgan' as test,
       (select records_after_point from answer) =
       (select count(*) from pg_get_wal_records_info(
          (select lsn from marks where step = 'rp'), (select lsn from marks where step = 'end'))) as ok;
select 'deletes_after_point faqat rp dan keyingi Heap DELETE' as test,
       (select deletes_after_point from answer) =
       (select count(*) from pg_get_wal_records_info(
          (select lsn from marks where step = 'rp'), (select lsn from marks where step = 'end'))
        where resource_manager = 'Heap' and record_type = 'DELETE') as ok;
select 'deletes_after_point yozuvlardan kam' as test,
       (select deletes_after_point from answer) > 0
       and (select deletes_after_point from answer) < (select records_after_point from answer) as ok;
```

## Qachon qo'llamaslik kerak

- PITR "bitta jadvalni qaytarish" uchun qulay emas: u butun klasterni tiklaydi. Bitta jadval kerak bo'lsa, boshqa serverda tiklab, kerakli jadvalni `pg_dump` bilan ko'chiring (79-dars).
- Arxivlash backup'ning o'rnini bosmaydi: WAL arxivi faqat base backup bilan birga ishlaydi. Faqat arxiv bo'lsa, boshlang'ich nuqta yo'q.
- Arxivni sinab ko'rmasdan ishonmang: nol qaytaruvchi `archive_command` ni yozish oson, lekin tiklash yo'li ishlamasligi mumkin. Tiklashni muntazam sinang.
- `archive_timeout` ni juda qisqa qo'ymang: har segment 16MB (default) hajmda arxivlanadi, 1 sekundlik timeout arxivni haddan ortiq shishiradi.
- PITR'ni hozirgi vaqtga yaqin "oxirgi tranzaksiyagacha" kafolati deb o'ylamang: arxivda faqat to'lgan (yoki majburan almashtirilgan) segmentlar bor. Oxirgi segmentdagi o'zgarishlar yo'qolishi mumkin. Kamroq yo'qotish uchun streaming replikatsiya (82-darsda batafsil).
- Tablespace'lar, shablon bazalar va konfiguratsiya fayllari alohida e'tibor talab qiladi (yuqoridagi cheklovlar).

## Production'da

- Arxivlash va base backup'ni birga rejalashtiring: faqat birining mavjudligi yetarli emas. Odatda real loyihalarda pgBackRest yoki Barman kabi vositalar ishlatiladi (bu darsda ularning tafsilotlari yo'q): ular arxivlash, backup va tiklashni boshqaradi.
- `archive_command` ni skript qiling va `log_destination` orqali stderr'ni log'ga yozing: shunda xato sabablari ko'rinadi. Skript mavjud faylni ustidan yozmasin va to'liq yozilgandan keyingina nol qaytarsin.
- Monitoring: `pg_stat_archiver.failed_count` va `last_archived_time` ning kechikishi, `pg_wal` hajmi va diskning bo'sh joyi. Alert: oxirgi muvaffaqiyatli arxivdan beri 2 x `archive_timeout` o'tsa.
- Tiklash mashqini muntazam bajaring: staging'da base backup + arxivdan klasterni tiklab, `recovery_target_time` bilan nuqtani sinang. Tiklash vaqti arxivdagi WAL hajmiga bog'liq (76-dars).
- Xavfli o'zgartirishdan oldin `pg_create_restore_point('migration_2026_12')` qiling: vaqtni qidirishdan ko'ra nom aniqroq.
- Tiklangan klasterda `recovery_target_action = pause` bilan tekshiring: so'rovlar bilan nuqta to'g'riligiga ishonch hosil qilgach `pg_wal_replay_resume()` (yoki `promote`). Natijani olgach, `pg_hba.conf` ni asl holatiga qaytaring.
- Arxivni himoyalang: arxivlangan WAL bazaning butun mazmunini o'z ichiga oladi, shuning uchun guruh yoki hamma o'qiy olmaydigan joyga yozing.

## Xulosa

- WAL arxivlash har to'lgan segmentni `archive_command` yoki `archive_library` bilan saqlaydi: `archive_mode` (restart kerak) va `wal_level` `replica` yoki yuqori bo'lishi shart. Buyruq faqat muvaffaqiyatda nol qaytarsin va mavjud faylni ustidan yozmasin.
- PITR = base backup + arxivdagi WAL. Tiklashda `recovery.signal`, `restore_command` va recovery target (vaqt, LSN, tranzaksiya yoki nomlangan restore point) beriladi. Maqsad base backup tugagandan keyin bo'lishi shart.
- Default `recovery_target_action = pause`: nuqtani tekshirib, so'ng tiklashni tugatasiz. Maqsadga yetilmasdan arxiv tugasa, server fatal xato bilan to'xtaydi.
- Har arxiv tiklash yangi timeline yaratadi: ID WAL fayl nomining boshida, `.history` fayli arxivlanadi. Shu bilan yangi tarix eskisini ezmaydi.
- `archive_timeout` kam trafikda arxiv kechikishini chegaralaydi, lekin har majburan yopilgan segment to'liq hajmda arxivlanadi.
- Arxivlash buzilsa `pg_wal` o'sib, disk to'lganda PANIC bo'ladi: `pg_stat_archiver` va disk hajmini kuzating. Keyingi dars: backup turlari (`pg_dump`, `pg_basebackup`, incremental).
