---
n: 79
slug: backup
title: "Backup: pg_dump, pg_basebackup va incremental backup"
summary: "PostgreSQL'da ikki oila backup bor. pg_dump mantiqiy: SQL yoki arxiv fayl, bitta baza, yangi versiyaga yuklash mumkin, lekin PITR bermaydi. pg_basebackup jismoniy: klasterning aniq nusxasi, manifest bilan, WAL arxivi bilan birga PITR beradi. Incremental backup (summarize_wal, WAL summaries) faqat o'zgargan bloklarni oladi, pg_combinebackup bilan tiklanadi. Laboratoriyada pg_backup_start va pg_backup_stop, backup_label maydonlari va jismoniy hajm bilan mantiqiy hajm farqi ko'rsatiladi."
duration: 55
sources:
  - id: pg-backup
    note: "Backup and Restore bo'limi: SQL dump va uni tiklash, file system level backup, base backup olish (history fayli, WAL kerakligi), incremental backup (WAL summaries, pg_combinebackup, zanjirni o'zingiz kuzatish), low level API (pg_backup_start va pg_backup_stop), cheklovlar; full_page_writes backup paytida majburan yoqilishi"
  - id: pg-basebackup
    note: "pg_basebackup hujjati: REPLICATION huquqi va max_wal_senders, -F plain yoki tar, -X none, fetch, stream (default), -c fast yoki spread (default spread), --incremental, siqish, --manifest-checksums (default CRC32C), standby'dan backup cheklovlari; pg_combinebackup, pg_verifybackup va summarize_wal, wal_summary_keep_time hujjatlari"
  - id: pg-dump
    note: "pg_dump hujjati: plain, custom, directory va tar formatlari, -j faqat directory formatida, pg_restore; 19 release notes: pg_dump kengaytirilgan statistikani (extended statistics) qo'shishi, pg_verifybackup tar ichidagi WAL'ni o'qiy olishi"
quiz:
  - q: "Jamoa har kecha pg_dump oladi. Qaysi vazifani shu backup bilan bajarib bo'lmaydi?"
    options:
      - "Bitta bazani boshqa serverga ko'chirib, u yerda tiklash"
      - "Bazani kecha 14:04:59 dagi holatiga qaytarish (PITR)"
      - "Dump ichidan bitta jadvalni ajratib olib tiklash"
      - "Bazani PostgreSQL'ning yangi major versiyasiga yuklash"
    answer: 1
    explain: "pg_dump dump boshlangan paytdagi bitta snapshot beradi: u WAL arxivi bilan bog'lanmagan, shuning uchun dump va keyingi nuqta o'rtasidagi holatga qaytib bo'lmaydi. PITR uchun base backup va arxivlangan WAL kerak (78-dars). Bitta jadval (-t), bitta baza va yangi versiyaga yuklash esa aynan pg_dump'ning kuchli tomonlari."
  - q: "Fayl darajasidagi backup (pg_basebackup) va pg_dump'ni versiya nuqtai nazaridan solishtiring. Qaysi gap to'g'ri?"
    options:
      - "Ikkala usulning natijasi ham istalgan major versiyaga muammosiz yuklanadi"
      - "pg_basebackup nusxasini yangi major versiya serverida to'g'ridan-to'g'ri ishga tushirsa bo'ladi"
      - "Fayl darajasidagi backup versiya va arxitekturadan mustaqil, pg_dump esa bog'liq"
      - "pg_dump chiqishi odatda yangiroq versiyaga yuklanadi, fayl backup'i esa yuklanmaydi"
    answer: 3
    explain: "Hujjat: pg_dump chiqishini odatda yangi PostgreSQL versiyalariga yuklash mumkin, fayl darajasidagi backup va uzluksiz arxivlash esa serverning aniq versiyasiga bog'liq. pg_dump yagona usul, u boshqa mashina arxitekturasiga ham ko'chirishga imkon beradi. Shuning uchun major versiya yangilashda mantiqiy dump yoki pg_upgrade ishlatiladi."
  - q: "pg_basebackup -X stream bilan ishga tushirilganda max_wal_senders = 1 bo'lsa nima uchun muammo bo'lishi mumkin?"
    options:
      - "`-X stream` ikkinchi ulanish ochadi: backup va WAL oqimiga alohida walsender kerak"
      - "`-X stream` walsender talab qilmaydi, chunki WAL oxirida arxivdan `restore_command` bilan olinadi"
      - "Ikkita walsender tar formatda kerak, plain formatda esa WAL backup ulanishining o'zida keladi"
      - "`max_wal_senders` standby'larga tegishli, pg_basebackup esa oddiy SQL ulanishidan foydalanadi"
    answer: 0
    explain: "Hujjat: server backup uchun kamida bitta walsender va (WAL oqimi ishlatilsa) yana bittasi bilan sozlangan bo'lishi kerak: -X stream (default) ikkita replikatsiya ulanishini ochadi. Bundan tashqari foydalanuvchida REPLICATION huquqi bo'lishi va pg_hba.conf'da replikatsiya ulanishiga ruxsat bo'lishi shart."
  - q: "Katta bazada kechagi to'liq backup bor. Bugun incremental backup olinmoqchi: pg_basebackup --incremental=... xato beradi: WAL summaries topilmadi. Nima kerak edi?"
    options:
      - "`full_page_writes = off` bo'lishi kerak edi, aks holda o'zgargan bloklarni ajratib bo'lmaydi"
      - "`archive_mode = always` kerak edi, chunki incremental backup bloklarni WAL arxividan oladi"
      - "`summarize_wal = on` va `wal_summary_keep_time` oldingi backup'dan beri oraliqni qoplashi"
      - "Oldingi to'liq backup pg_dump bilan olinishi kerak edi, chunki incremental unga tayanadi"
    answer: 2
    explain: "Incremental backup server qaysi bloklar o'zgarganini WAL summaries (pg_wal/summaries) orqali biladi. Ular oldingi backup boshlanishidan hozirgi backup boshlanishigacha butun LSN oralig'ini qoplashi shart, aks holda backup muvaffaqiyatsiz. summarize_wal default off, wal_summary_keep_time default 10 kun."
  - q: "pg_dump'ni 8 parallel jarayon bilan tezlatmoqchisiz. Qaysi variant ishlaydi?"
    options:
      - "pg_dump -j 8 (default plain format)"
      - "pg_dump -Fc -j 8"
      - "pg_dump -Ft -j 8"
      - "pg_dump -Fd -j 8 -f /backup/dir"
    answer: 3
    explain: "Parallel dump faqat directory formatida (-Fd) ishlaydi, chunki bu yagona format bo'lib, unda bir nechta jarayon bir vaqtda yoza oladi. Plain, custom va tar formatlarida -j ishlamaydi. Tiklash esa pg_restore bilan (u ham parallel bo'lishi mumkin)."
  - q: "pg_verifybackup backup'ingizni muvaffaqiyatli tekshirdi. Bundan nima kelib chiqadi?"
    options:
      - "Fayllar manifestga mos, lekin hujjat baribir test restore qilishni tavsiya etadi"
      - "Backup 100% tiklanishi isbotlandi, shuning uchun test restore o'tkazish endi kerak emas"
      - "Backup shifrlangan va butunligi tasdiqlangan, uni kalitsiz o'zgartirib yoki ochib bo'lmaydi"
      - "Server arxividagi butun WAL ham boshidan oxirigacha tekshirildi va unda bo'shliq yo'q"
    answer: 0
    explain: "pg_verifybackup backup_manifest'dagi fayl ro'yxati, o'lcham va checksum'larni tekshiradi va saqlash yoki foydalanuvchi xatolaridan kelib chiqqan ko'p muammoni topadi. Lekin u ishlayotgan server backup'dan foydalanishda bajaradigan hamma tekshiruvni qamrab ola olmaydi: hujjat test restore va natijaviy baza to'g'riligini tekshirishni baribir talab qiladi."
task:
  title: "backup_label ichidan boshlang'ich WAL"
  prompt: |
    Boshlang'ich kod `pg_backup_start('nightly', true)` bilan backup rejimini boshlaydi, ish bajaradi va `pg_backup_stop()` natijasini `res` jadvaliga yozadi (`labelfile` matni va tugash `lsn`). `bk` jadvalida `pg_backup_start` qaytargan LSN bor.

    `answer` view'i backup_label matnini tahlil qilib, tiklash uchun kerak bo'lgan WAL'ning boshlanishini aniqlashi kerak. Hozir u `CHECKPOINT LOCATION` ni oladi, lekin tiklash WAL'ni `START WAL LOCATION` dan boshlab o'qiydi. To'g'rilang: view bitta qator qaytarsin, ustunlari:

    - `backup_label`: `LABEL:` qatoridagi matn;
    - `start_lsn` (pg_lsn): `START WAL LOCATION` dagi LSN;
    - `wal_during_backup` (numeric): backup tugash LSN'i va `start_lsn` farqi, ya'ni backup davomida yozilgan WAL baytlari;
    - `first_wal_file`: tiklash uchun birinchi kerak bo'ladigan WAL fayl nomi (`start_lsn` bo'yicha).

    Tekshiruv natijani `bk` va `res` dan o'zi hisoblab solishtiradi.
  lang: sql
  starter: |
    create table t (a int);
    create table bk as select * from pg_backup_start('nightly', true);
    insert into t select generate_series(1, 100);
    create table res as select * from pg_backup_stop();

    create view answer as
    select substring(labelfile from 'LABEL: ([^\n]*)') as backup_label,
           substring(labelfile from 'CHECKPOINT LOCATION: ([0-9A-F]+/[0-9A-F]+)')::pg_lsn as start_lsn,
           lsn - substring(labelfile from 'CHECKPOINT LOCATION: ([0-9A-F]+/[0-9A-F]+)')::pg_lsn as wal_during_backup,
           pg_walfile_name(substring(labelfile from 'CHECKPOINT LOCATION: ([0-9A-F]+/[0-9A-F]+)')::pg_lsn) as first_wal_file
    from res;

    select backup_label, wal_during_backup > 0 as has_wal from answer;
  solution: |
    create table t (a int);
    create table bk as select * from pg_backup_start('nightly', true);
    insert into t select generate_series(1, 100);
    create table res as select * from pg_backup_stop();

    create view answer as
    select substring(labelfile from 'LABEL: ([^\n]*)') as backup_label,
           substring(labelfile from 'START WAL LOCATION: ([0-9A-F]+/[0-9A-F]+)')::pg_lsn as start_lsn,
           lsn - substring(labelfile from 'START WAL LOCATION: ([0-9A-F]+/[0-9A-F]+)')::pg_lsn as wal_during_backup,
           pg_walfile_name(substring(labelfile from 'START WAL LOCATION: ([0-9A-F]+/[0-9A-F]+)')::pg_lsn) as first_wal_file
    from res;

    select backup_label, wal_during_backup > 0 as has_wal from answer;
  solutionNotes: |
    - `backup_label` faylida ikki xil LSN bor: `START WAL LOCATION` (backup boshlangan paytdagi redo pozitsiyasi, `pg_backup_start` aynan shuni qaytaradi) va `CHECKPOINT LOCATION` (checkpoint yozuvining joyi, u redo pozitsiyasidan keyin yoziladi). Tiklashda WAL'ni birinchisidan boshlab o'qish kerak (75-76-darslar).
    - `wal_during_backup` - `pg_lsn - pg_lsn` farqi (numeric). Bu WAL backup bilan birga saqlanishi shart: `pg_basebackup -X stream` uni backup ichiga qo'shadi, qo'lda olingan backup'da esa arxivdan olinadi (78-dars).
    - `first_wal_file` - `pg_walfile_name(start_lsn)`: backup history fayli ham aynan shu segmentdan nom oladi, undan oldingi segmentlar bu backup'ni tiklash uchun kerak emas.
    - Laboratoriyada `pg_backup_start` ishlaydi, lekin faylga nusxalash yo'q: real serverda `labelfile` va `spcmapfile` matnlarini backup katalogiga o'zingiz yozasiz (ma'lumotlar katalogiga emas).
  checklist:
    - "answer view'i bitta qator qaytaradi"
    - "backup_label LABEL: qatoridan olinadi"
    - "start_lsn START WAL LOCATION dan olinadi (CHECKPOINT LOCATION dan emas)"
    - "wal_during_backup tugash LSN va start_lsn farqiga teng"
---

## Muammo

Do'konning bazasi yarim terabaytdan oshdi. Jamoa yillar davomida har kecha bitta buyruq ishlatgan: `pg_dump shop > shop.sql`. Hozir u ishlashga soatlar oladi, tiklash esa undan uzoqroq: jadvallar qatorma-qator yuklanadi, indekslar qayta quriladi. Dushanba kuni disk buzildi. Restore boshlandi, lekin "kecha soat 03:00 dagi holat" yetmaydi: yakshanba kuni kunduzgi buyurtmalar ham kerak edi.

Savollar: qanday backup turi nimaga yaraydi? `pg_dump` bilan `pg_basebackup` orasidagi farq nima? Katta bazada har kecha to'liq nusxa olish shartmi? Bu dars shu uch savolga javob beradi va 78-darsdagi WAL arxivi bilan birga to'liq zaxira sxemasini yig'adi.

## Asosiy g'oya

### Ikki oila: mantiqiy va jismoniy

**Mantiqiy backup** (`pg_dump`) ma'lumotni SQL buyruqlari yoki arxiv fayl ko'rinishida chiqaradi: yuklaganingizda server jadvallarni yaratadi, qatorlarni yozadi va indekslarni qaytadan quradi. Foydali tomonlari (hujjatga ko'ra):

- chiqish odatda yangi PostgreSQL versiyalariga yuklanadi, boshqa mashina arxitekturasiga ham ko'chadi (fayl darajasidagi backup va uzluksiz arxivlash serverning aniq versiyasiga bog'liq);
- dump boshlangan paytdagi izchil snapshot, boshqa operatsiyalarni to'smaydi (faqat eksklyuziv lock talab qiladigan `ALTER TABLE` kabilar bundan mustasno);
- ob'ektlarni tanlab olish mumkin: bitta baza, bitta sxema (`-n`), bitta jadval (`-t`);
- oddiy klient: istalgan hostdan ulanib ishlaydi, lekin butun bazani olish uchun odatda superuser huquqi kerak.

Kamchiliklari: tiklash sekin (hamma narsa qayta quriladi), PITR yo'q (faqat dump boshlangan nuqta), bitta bazani oladi (rollar va tablespace'lar uchun `pg_dumpall`).

**Jismoniy backup** klaster fayllarining aniq nusxasi. U tez tiklanadi (fayllarni joyiga qo'yib, WAL'ni qayta o'ynash kifoya), butun klasterni oladi (alohida baza yoki jadval emas) va PITR uchun asos bo'ladi: base backup va arxivlangan WAL (78-dars) birgalikda istalgan nuqtaga qaytaradi. Uning ham tomonlari bor: nusxa aniq versiya va arxitekturaga bog'liq, bloat va indekslar bilan birga ko'chadi (fizik hajm mantiqiy hajmdan katta bo'lishi mumkin).

Tanlash qoidasi: katta va muhim baza uchun asosiy usul jismoniy backup + WAL arxivi, `pg_dump` esa qo'shimcha (versiya yangilash, bitta jadvalni ko'chirish, kichik baza). Ikkalasi bir-birini to'ldiradi.

### pg_dump va pg_restore formatlari

`pg_dump` to'rtta chiqish formatiga ega:

- `-Fp` (plain, default): matnli SQL skript, `psql` bilan yuklanadi;
- `-Fc` (custom): siqilgan arxiv, `pg_restore` bilan, ob'ektlarni tanlab tiklash va tartibini o'zgartirish mumkin;
- `-Fd` (directory): har jadval alohida fayl va mazmun fayli (TOC), siqilgan, parallel dumpni qo'llaydi;
- `-Ft` (tar): siqishsiz, directory formati bilan mos.

`-j njobs` bilan parallel dump faqat directory formatida ishlaydi, chunki shu yagona formatda bir nechta jarayon bir vaqtda yoza oladi. Parallel dump serverga yukni oshiradi. Plain dump `psql -X --set ON_ERROR_STOP=on dbname < dumpfile` bilan tiklanadi: aks holda xatodan keyin ham davom etadi va qisman tiklangan baza qoladi. Yoki butun tiklashni bitta tranzaksiya qilish uchun `--single-transaction`. Hujjat tiklangan bazada `ANALYZE` bajarishni tavsiya etadi, chunki optimizator statistikasi tiklangan bazada yo'q. Statistikani dump'ga qo'shish uchun `--statistics` varianti bor, 19 versiyada `pg_dump` tiklanadigan kengaytirilgan statistikani ham qo'sha oladi (release notes).

```bash
# mantiqiy backup: parallel, directory formati
pg_dump -Fd -j 4 -f /backup/shop.dir shop

# tiklash: avval bo'sh baza, keyin parallel pg_restore
createdb -T template0 shop_restored
pg_restore -j 4 -d shop_restored /backup/shop.dir
```

### pg_basebackup

`pg_basebackup` ishlayotgan klasterning base backup'ini oladi, boshqa mijozlarga xalaqit bermaydi, va o'zi serverni backup rejimiga kiritib chiqaradi. U oddiy replikatsiya ulanishidan foydalanadi: foydalanuvchida `REPLICATION` huquqi (yoki superuser) bo'lishi, `pg_hba.conf` replikatsiya ulanishiga ruxsat berishi va `max_wal_senders` yetarli bo'lishi shart: backup uchun bitta, WAL oqimi uchun yana bitta walsender. Backup har doim butun klasterniki, alohida baza yoki ob'ektniki emas.

Asosiy variantlar:

| Variant | Ma'nosi |
|---|---|
| `-D dir` | Chiqish katalogi (bo'sh bo'lishi shart) |
| `-F p` / `-F t` | Plain fayllar (default) yoki tar |
| `-X stream` (default) | WAL'ni backup davomida ikkinchi ulanish orqali oqimlaydi: backup mustaqil ishga tushadi |
| `-X fetch` | WAL oxirida yig'iladi: server `wal_keep_size` yetarli bo'lishi kerak |
| `-X none` | WAL'siz: tiklash arxivdan WAL oladi |
| `-c fast` / `spread` | Boshlang'ich checkpoint tez yoki yoyilgan (default spread, 75-dars) |
| `-z`, `--compress` | gzip, lz4, zstd siqish, klient yoki server tomonida |
| `-r rate` | Uzatish tezligi chegarasi: serverga ta'sirni kamaytiradi |
| `--manifest-checksums` | Manifest'dagi fayl checksum algoritmi (default CRC32C) |

```bash
pg_basebackup -h db1 -U backup_user -D /backup/base_2026_12_14 \
  -F t -z -X stream -c spread -P --manifest-checksums=SHA256
```

Backup tugagach u `backup_manifest` faylini beradi: har fayl uchun o'lcham, o'zgarish vaqti va checksum. `pg_verifybackup` shu manifest bilan backup'ni solishtiradi.

### Low level API: pg_backup_start va pg_backup_stop

`pg_basebackup` ichida nima bo'layotganini ko'rish uchun qo'lda ham backup olish mumkin. `pg_backup_start(label, fast)` server'ni backup rejimiga o'tkazadi, checkpoint so'raydi va boshlang'ich LSN'ni qaytaradi. Shundan keyin fayl tizimi vositasi (`tar`, `cpio`) bilan ma'lumotlar katalogini nusxalaysiz. `pg_backup_stop()` backup'ni tugatadi va uchta narsani qaytaradi: tugash `lsn`, `labelfile` (u `backup_label` fayli mazmuni) va `spcmapfile` (tablespace xaritasi). Ikkala matnni backup'ga o'zingiz yozasiz: jonli ma'lumotlar katalogiga emas. `pg_backup_start` chaqirgan ulanish backup oxirigacha ochiq turishi shart.

`backup_label` fayli tiklash uchun muhim: u LABEL, START WAL LOCATION, CHECKPOINT LOCATION, START TIMELINE, START TIME, BACKUP METHOD va BACKUP FROM qatorlarini saqlaydi. Server tiklashda shu fayl orqali qaysi WAL'dan boshlashni biladi. `pg_dump` yoki pg_dumpall bilan bu usulni aralashtirib bo'lmaydi: bular boshqa mexanizm.

Backup davomida server `full_page_writes` ni majburan yoqadi (hatto u o'chiq bo'lsa ham), shuning uchun backup paytida WAL hajmi oshishi mumkin (74, 77-darslar).

### Incremental backup

Katta bazaning ko'p qismi kam o'zgaradi. Incremental backup oldingi backup'dan beri o'zgargan bloklarnigina oladi. Qanday ishlashi:

- Serverda `summarize_wal = on` bo'lishi shart (default `off`, `wal_level = minimal` bilan yoqilmaydi). WAL summarizer jarayoni WAL'ni tahlil qilib, qaysi bloklar o'zgarganini `pg_wal/summaries` katalogiga yozadi.
- Summary fayllari oldingi backup boshlanishidan hozirgi backup boshlanishigacha butun LSN oralig'ini qoplashi kerak. `wal_summary_keep_time` (default 10 kun) ularni qancha saqlashni belgilaydi: uni backup'lar orasidagi vaqtdan ancha katta qiling, aks holda incremental backup muvaffaqiyatsiz bo'ladi.
- Olish: `pg_basebackup --incremental=/backup/full/backup_manifest -D /backup/incr1`. Oldingi backup'ning manifesti kerak.
- Tiklash: incremental backup to'g'ridan-to'g'ri ishlatilmaydi. `pg_combinebackup` to'liq backup va undan keyingi barcha incremental'larni (eskisidan yangisiga) birlashtirib, sintetik to'liq backup yaratadi (`-o` bilan chiqish katalogi). So'ng odatdagi tartib: WAL va `recovery.signal` (78-dars).

```bash
# 1) to'liq backup
pg_basebackup -D /backup/full -F p -X stream
# 2) ertasiga: incremental
pg_basebackup -D /backup/incr1 --incremental=/backup/full/backup_manifest
# 3) tiklash: zanjirni birlashtirish
pg_combinebackup /backup/full /backup/incr1 -o /restore/data
```

Eng muhim ogohlantirish (hujjatdan): PostgreSQL qaysi backup keyingi incremental'lar uchun hali kerakligini o'zi kuzatmaydi. Zanjirni o'zingiz boshqarasiz va kerak bo'lishi mumkin bo'lgan oldingi backup'ni o'chirmaysiz. Incremental backup faqat katta baza uchun mantiqli, kichik baza uchun to'liq backup soddaroq. Bazaning hammasi tez o'zgarsa, incremental to'liqdan deyarli kichik bo'lmaydi.

## Chuqurroq: izchillik, tekshirish va standby

### WAL kerakligi

Hujjat: base backup'dan foydalanish uchun uning davomida va keyin yaratilgan barcha WAL segmentlari saqlanishi kerak. Backup jarayoni backup history faylini yozadi: u birinchi kerakli segmentdan nom oladi (masalan `0000000100001234000055CD.007C9330.backup`) va label, boshlanish va tugash vaqtlarini saqlaydi. Shu segmentdan eski arxivlangan segmentlar bu backup'ni tiklash uchun kerak emas. Ammo bir nechta backup to'plamini saqlash tavsiya etiladi. Base backup'lar orasidagi interval qancha WAL saqlashingiz va tiklash qancha vaqt olishiga bog'liq: qancha WAL ko'p, shuncha uzoq REDO (76-dars).

### Standby'dan backup va cheklovlar

`pg_basebackup` standby'dan ham backup ola oladi (standby replikatsiya ulanishini qabul qilishi va primary'da `full_page_writes` yoqilgan bo'lishi shart). Cheklovlar: backup history fayli klasterda yaratilmaydi, standby'ni yangi WAL segmentiga o'tkaza olmaydi (`-X none` bilan kam yuklamada primary'da `pg_switch_wal` kerak bo'lishi mumkin) va backup davomida standby promote qilinsa, backup muvaffaqiyatsiz. Standby'da incremental backup, agar oxirgi backup'dan beri kam faoliyat bo'lsa, restartpoint yo'qligi uchun muvaffaqiyatsiz bo'lishi mumkin (82-darsda batafsil).

### pg_verifybackup

`pg_verifybackup` backup'ni `backup_manifest` bilan solishtiradi (plain yoki tar formatda): avval manifest'ning o'zini (shu jumladan ichki checksum'ini), keyin fayllar to'plami va checksum'larini tekshiradi. Yetishmayotgan, ortiqcha yoki o'zgargan fayllarni topadi. U ishlayotgan server backup'dan foydalanishda qiladigan hamma tekshiruvni bajara olmaydi: hujjat shuning uchun test restore'ni tavsiya qiladi. 19 versiyada u tar arxivlar ichidagi WAL fayllarini ham o'qiy oladi (release notes).

### Monitoring

Backup davomida `pg_stat_progress_basebackup` view'i jarayonni ko'rsatadi (19 da `backup_type` ustuni `full` yoki `incremental` qiymatini beradi). `-P` bilan klient ham taxminiy progress chiqaradi, lekin bazaning o'zi o'zgarib turgani uchun u yaqinlashtirilgan qiymat.

## Misol: laboratoriyada backup rejimi va hajm farqi

Laboratoriya PGlite'da: replikatsiya protokoli va fayllar yo'q, shuning uchun `pg_basebackup` va `pg_dump` ishlamaydi. Lekin low level API funksiyalari ishlaydi, jismoniy va mantiqiy hajm farqi ham ko'rinadi.

Avval incremental backup uchun sozlamalar va backup holati:

```pg run
select name, setting, unit
from pg_settings
where name in ('summarize_wal', 'wal_summary_keep_time', 'wal_level', 'max_wal_senders', 'full_page_writes')
order by name;

select count(*) as faol_basebackup from pg_stat_progress_basebackup;
select count(*) as wal_summary_fayllari from pg_available_wal_summaries();
```

```text
 name                  | setting | unit
-----------------------+---------+------
 full_page_writes      | on      | NULL
 max_wal_senders       | 10      | NULL
 summarize_wal         | off     | NULL
 wal_level             | replica | NULL
 wal_summary_keep_time | 14400   | min
(5 rows)

 faol_basebackup
-----------------
 0
(1 row)

 wal_summary_fayllari
----------------------
 0
(1 row)
```

`summarize_wal = off`, shuning uchun summary fayllari yo'q va incremental backup bu serverda ishlamaydi. `wal_summary_keep_time` 14400 daqiqa, ya'ni 10 kun (default).

Endi low level API. `pg_backup_start` boshlang'ich LSN'ni qaytaradi, `pg_backup_stop` tugash LSN'i va backup_label matnini. Raqamlar o'zgaruvchan, shuning uchun maydonlar nomlari va mantiqiy natijalarni chiqaramiz:

```pg run
create table orders (id int primary key, note text);
create table bk as select * from pg_backup_start('nightly', true);
insert into orders select g, 'new' from generate_series(1, 100) g;
create table res as select * from pg_backup_stop();

select split_part(l, ':', 1) as maydon
from res, regexp_split_to_table(labelfile, E'\n') as l
where l <> ''
order by 1;

select substring(labelfile from 'LABEL: ([^\n]*)') as label,
       substring(labelfile from 'BACKUP METHOD: ([^\n]*)') as method,
       substring(labelfile from 'BACKUP FROM: ([^\n]*)') as backup_from,
       lsn > (select pg_backup_start from bk) as stop_start_dan_keyin,
       spcmapfile = '' as tablespace_yoq
from res;
```

```text
NOTICE: WAL archiving is not enabled; you must ensure that all required WAL segments are copied through other means to complete the backup

 maydon
---------------------
 BACKUP FROM
 BACKUP METHOD
 CHECKPOINT LOCATION
 LABEL
 START TIME
 START TIMELINE
 START WAL LOCATION
(7 rows)

 label   | method   | backup_from | stop_start_dan_keyin | tablespace_yoq
---------+----------+-------------+----------------------+----------------
 nightly | streamed | primary     | t                    | t
(1 row)
```

Natija boshidagi `NOTICE` laboratoriyada WAL arxivlash yoqilmaganini eslatadi: real backup'da kerakli WAL segmentlarini boshqa yo'l bilan ham saqlash kerak. `backup_label` yetti maydondan iborat. `BACKUP FROM: primary` backup asosiy serverdan olinganini bildiradi (standby'dan olinsa u boshqa qiymat bo'ladi). Tablespace'lar yo'q, shuning uchun `spcmapfile` bo'sh.

Jismoniy va mantiqiy hajm. Jismoniy backup sahifalarni nusxalaydi, shu jumladan o'lik qatorlarni ham. `pg_dump` esa faqat tirik qatorlarni yozadi (va indekslarni qaytadan quradi). Ikki marta UPDATE'dan keyin farqni ko'ramiz:

```pg run
create table items (id int primary key, note text);
insert into items select g, repeat('x', 100) from generate_series(1, 20000) g;
create temp table sz (step text, bytes bigint);
insert into sz select 'yangi', pg_relation_size('items');

update items set note = repeat('y', 100);
update items set note = repeat('z', 100);
insert into sz select 'ikki_update_dan_keyin', pg_relation_size('items');

select (select bytes from sz where step = 'ikki_update_dan_keyin') >
       2 * (select bytes from sz where step = 'yangi') as jadval_ikki_baravardan_katta,
       (select pg_relation_size('items') > 2 * sum(pg_column_size(i.*)) from items i) as jismoniy_hajm_mantiqiydan_katta,
       (select count(*) from items) as tirik_qatorlar;
```

```text
 jadval_ikki_baravardan_katta | jismoniy_hajm_mantiqiydan_katta | tirik_qatorlar
------------------------------+---------------------------------+----------------
 t                            | t                               | 20000
(1 row)
```

Jadvalning fayl hajmi ikki baravardan ko'p oshgan, tirik qatorlar esa 20000 qolgan. VACUUM o'lik joyni qayta ishlatishga tayyorlaydi, lekin fayl odatda kichraymaydi: jismoniy backup bu hajmni olib yuradi, dump esa yo'q.

### Mashq: backup_label ichidan boshlang'ich WAL

Starter backup rejimini boshlab tugatadi va `answer` view'ida `CHECKPOINT LOCATION` ni ishlatadi. Tiklash esa `START WAL LOCATION` dan boshlanadi. To'g'rilang.

```pg run
create table t (a int);
create table bk as select * from pg_backup_start('nightly', true);
insert into t select generate_series(1, 100);
create table res as select * from pg_backup_stop();

create view answer as
select substring(labelfile from 'LABEL: ([^\n]*)') as backup_label,
       substring(labelfile from 'CHECKPOINT LOCATION: ([0-9A-F]+/[0-9A-F]+)')::pg_lsn as start_lsn,
       lsn - substring(labelfile from 'CHECKPOINT LOCATION: ([0-9A-F]+/[0-9A-F]+)')::pg_lsn as wal_during_backup,
       pg_walfile_name(substring(labelfile from 'CHECKPOINT LOCATION: ([0-9A-F]+/[0-9A-F]+)')::pg_lsn) as first_wal_file
from res;

select backup_label, wal_during_backup > 0 as has_wal from answer;
```

```pg test
select 'answer view bitta qator qaytaradi' as test,
       (select count(*) from answer) = 1 as ok;
select 'backup_label LABEL qatoridan olingan' as test,
       (select backup_label from answer) = 'nightly' as ok;
select 'start_lsn START WAL LOCATION ga teng' as test,
       (select start_lsn from answer) = (select pg_backup_start from bk) as ok;
select 'wal_during_backup tugash va boshlanish farqi' as test,
       (select wal_during_backup from answer) = (select lsn from res) - (select pg_backup_start from bk) as ok;
select 'first_wal_file boshlang''ich LSN segmenti' as test,
       (select first_wal_file from answer) = pg_walfile_name((select pg_backup_start from bk)) as ok;
select 'backup davomida WAL yozilgan' as test,
       (select wal_during_backup from answer) > 0 as ok;
```

## Qachon qo'llamaslik kerak

- `pg_dump`'ni yagona backup deb qoldirmang, katta va tez o'zgaradigan bazada: tiklash uzoq davom etadi va faqat dump paytiga qaytasiz. PITR uchun jismoniy backup va WAL arxivi kerak.
- Ishlayotgan ma'lumotlar katalogini `cp` yoki `rsync` bilan, `pg_backup_start`/`pg_backup_stop`siz va WAL'siz nusxalamang: nusxa izchil bo'lmaydi. Foydalaning `pg_basebackup` yoki low level API.
- Incremental backup kichik bazada yoki hamma ma'lumot tez o'zgaradigan bazada foyda bermaydi, faqat murakkablik qo'shadi. `summarize_wal` ni yoqmasdan oldin to'liq backup yetarli emasligini aniqlang.
- `pg_basebackup` bilan faqat bitta bazani yoki jadvalni olib bo'lmaydi: u butun klasterni oladi. Tanlab olish kerak bo'lsa `pg_dump`.
- Backup'ni `pg_verifybackup` o'tdi degan sabab bilan "ishlaydi" deb hisoblamang: test restore shart.
- Standby'da `-X none` bilan kam faoliyatli serverda backup uzoq kutishi mumkin: `pg_switch_wal` ni primary'da bajaring.

## Production'da

- Sxema odatda shunday: haftalik to'liq `pg_basebackup`, kunlik incremental (katta baza uchun), uzluksiz WAL arxivi (78-dars) va oyiga bir marta test restore. Backup davrini RPO va tiklash vaqti (RTO) maqsadiga qarab tanlang: arxivdagi WAL qancha ko'p bo'lsa, tiklash shuncha uzoq (76-dars).
- Backup uchun alohida `REPLICATION` huquqli rol oching va `pg_hba.conf` da faqat backup hostidan ruxsat bering. `max_wal_senders` ni backup parallelligiga ko'ra qo'ying: har `-X stream` backup ikkita ulanish oladi.
- Manifest checksum algoritmini tanlang: default CRC32C tez, tasodifiy buzilishlarni topadi. Kimdir backup'ni qasddan o'zgartirishi xavfi bo'lsa, SHA256 va manifest'ni boshqa joyda saqlang.
- Incremental backup zanjirini hujjatlashtiring: qaysi to'liq backup qaysi incremental'larga asos. `wal_summary_keep_time` ni backup'lar orasidagi vaqtdan ancha katta qiling va `pg_wal/summaries` hajmini kuzating.
- Backup'ni serverdan tashqariga, boshqa joyga ham saqlang va shifrlang: arxivdagi WAL va backup bazaning butun mazmuni (78-dars).
- Muntazam test restore: backup'ni staging'ga tiklab, `pg_verifybackup`, keyin haqiqiy so'rovlar bilan tekshiring. Tiklash vaqtini o'lchang va yozib qo'ying.
- Mantiqiy dump'ni ham saqlang, lekin kichik va muhim ma'lumotlar uchun (konfiguratsiya, ma'lumotnoma jadvallari) va major versiya yangilash uchun.

## Xulosa

- `pg_dump` mantiqiy: bitta baza yoki ob'ekt, yangi versiyaga yuklanadi, lekin PITR yo'q va tiklash sekin (hamma narsa qayta quriladi). `-j` faqat directory formatida.
- `pg_basebackup` jismoniy: butun klasterning nusxasi, REPLICATION huquqi va `max_wal_senders` talab qiladi, `-X stream` (default) WAL'ni backup ichiga qo'shadi. WAL arxivi bilan birga PITR beradi.
- Low level API: `pg_backup_start` va `pg_backup_stop`; `backup_label` ichidagi START WAL LOCATION tiklash qaysi WAL'dan boshlashini aytadi.
- Incremental backup `summarize_wal = on` va yetarli `wal_summary_keep_time` talab qiladi; tiklash `pg_combinebackup` bilan, zanjirni o'zingiz kuzatasiz.
- `backup_manifest` va `pg_verifybackup` fayl butunligini tekshiradi, lekin test restore o'rnini bosmaydi.
- Backup rejimida `full_page_writes` majburan yoqiladi; jismoniy backup bloat'ni ham nusxalaydi. Keyingi dars: unlogged jadvallar va WAL hajmini kamaytirish.
