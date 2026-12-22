---
n: 7
slug: konfiguratsiya
title: "Konfiguratsiya: postgresql.conf, kontekstlar (postmaster, sighup, user), pg_settings"
summary: "Har sozlama (GUC) bir nechta qatlamdan keladi: boshlang'ich qiymat, postgresql.conf, postgresql.auto.conf (ALTER SYSTEM), buyruq qatori, ALTER DATABASE / ALTER ROLE, sessiyadagi SET. Har sozlamaning konteksti uni qachon va kim o'zgartira olishini belgilaydi: internal, postmaster (qayta ishga tushirish), sighup (reload), backend, superuser, user. pg_settings qiymat, manba (source), fayl va qator, pending_restart va birliklarni ko'rsatadi, pg_file_settings esa fayldagi o'zgarishni reload'dan oldin tekshiradi. Laboratoriyada kontekstlar, manbalar, SET va RESET, xatolar va doimiy qatlamlar."
duration: 55
sources:
  - id: pg-config
    note: "Server Configuration, Setting Parameters bo'limi: parametr turlari va birliklar, postgresql.conf va postgresql.auto.conf, SIGHUP bilan qayta o'qish, ALTER SYSTEM / ALTER DATABASE / ALTER ROLE / SET, PGOPTIONS, include / include_if_exists / include_dir, allow_alter_system; pg_settings va pg_file_settings ustunlari, kontekst turlari system-views bobi va manba kodi (guc_tables.c, postinit.c) bilan tekshirilgan"
  - id: pg-resources
    note: "Resource Consumption bobi: work_mem, maintenance_work_mem va shared_buffers kabi parametrlar misol sifatida; ularning ma'nosi 3-darsda o'tilgan, bu darsda faqat qaysi kontekstda o'zgartirilishi muhim"
  - id: rogov
    note: "Sozlamalar va konfiguratsiya parametrlari haqidagi qism (PostgreSQL 14 bo'yicha) fon sifatida; bu darsdagi har bir ustun, kontekst va natija 19 hujjati, manba kodi va laboratoriya bilan qayta tekshirilgan"
quiz:
  - q: "`max_connections` ni 200 qilib `postgresql.conf` ga yozdingiz va `select pg_reload_conf()` bajardingiz. Qiymat o'zgarmadi, `pg_settings` da esa `pending_restart = true`. Nega?"
    options:
      - "pg_reload_conf superuser huquqisiz chaqirilgan va hech qanday xabar bermay muvaffaqiyatsiz tugagan"
      - "max_connections konteksti postmaster: u reload bilan emas, server qayta ishga tushganda qo'llanadi"
      - "Reload asinxron: yangi qiymat bir necha daqiqadan keyin, yangi ulanishlar ochilganda qo'llanadi"
      - "postgresql.conf dagi har qanday qiymatni postgresql.auto.conf doim bekor qiladi"
    answer: 1
    explain: "Hujjatga ko'ra postmaster kontekstidagi sozlamalar faqat server ishga tushganda qo'llanadi: fayldagi o'zgarish SIGHUP bilan ko'rinadi, lekin qiymat qo'llanmaydi va pg_settings.pending_restart rost bo'ladi. pg_file_settings da esa shu qator applied = false bo'lib, 'setting could not be applied' deb ko'rinadi. Yechim: serverni qayta ishga tushirish (rejalashtirilgan oynada)."
  - q: "Sessiyada `SET work_mem = '64MB'` qildingiz, keyin administrator `ALTER SYSTEM SET work_mem = '16MB'` va `pg_reload_conf()` bajardi. Sizning sessiyangizda work_mem nechaga teng?"
    options:
      - "16MB: ALTER SYSTEM va reload mavjud sessiyalarning hamma qiymatini darhol yangilaydi"
      - "4MB: reload sessiyadagi SET qiymatini bekor qilib, sozlamani sukut qiymatiga qaytaradi"
      - "Keyingi so'rov xato beradi: sessiya va fayl qiymatlari to'qnashib, RESET talab qilinadi"
      - "64MB: sessiyada SET bilan o'rnatilgan qiymat fayldagi yangi 16MB qiymatdan ustun qoladi"
    answer: 3
    explain: "Hujjatga ko'ra user va superuser kontekstidagi sozlamalar uchun postgresql.conf dagi o'zgarish mavjud sessiyalarga faqat ular o'zlari SET bilan qiymat o'rnatmagan bo'lsa ta'sir qiladi. SET (source = session) fayldan ustun. Sessiya RESET qilsa yoki yangi sessiya ochilsa, yangi 16MB ko'rinadi."
  - q: "Rol uchun `ALTER ROLE app SET statement_timeout = '30s'` bajarildi. Qaysi sessiyalar bu qiymatni oladi?"
    options:
      - "`app` roli bilan keyin ochiladigan yangi sessiyalar"
      - "Hozir ulangan barcha `app` sessiyalari, darhol"
      - "Restartdan keyin har qanday rolning sessiyalari"
      - "`app` a'zosi bo'lgan superuser'ning sessiyalari"
    answer: 0
    explain: "Hujjatga ko'ra ALTER DATABASE va ALTER ROLE qiymatlari faqat yangi sessiya boshlanganda qo'llanadi va sessiya oxirigacha default bo'lib qoladi. Ular pg_db_role_setting jadvalida saqlanadi. Server o'zi shu qatorlarni backend ishga tushishida o'qiydi (postinit.c, process_settings), shuning uchun mavjud sessiyaga ta'sir qilmaydi. Qatlam tartibi: baza + rol, keyin rol, keyin baza, keyin global."
  - q: "pg_settings'dagi `work_mem` qatorida `source = 'session'`, `setting = 16384`, `unit = kB`, `boot_val = 4096`, `reset_val = 4096`. Sessiyada `RESET work_mem` bajarilgach `source` va `setting` nima bo'ladi?"
    options:
      - "source = session, setting = 16384: RESET keyingi sessiya uchun reset_val'ni o'zgartiradi"
      - "source = default, setting = 4096: qiymat reset_val'ga qaytib, uning manbasi ko'rsatiladi"
      - "source = configuration file, setting = 16384: qiymat faylga yozilib, o'sha yerdan o'qiladi"
      - "Xato chiqadi: `work_mem` ni RESET qilish superuser huquqini talab qiladi, qiymat qoladi"
    answer: 1
    explain: "reset_val: RESET shu sessiya uchun qaytariladigan qiymat. Bu yerda reset_val boot_val bilan bir xil (4096 kB), chunki fayl yoki rol o'zgartirmagan. Laboratoriyada SET dan so'ng source = session, RESET dan so'ng source = default bo'ldi. Fayl, ALTER ROLE yoki ALTER DATABASE qiymat bergan bo'lsa, RESET shu qiymatga qaytaradi va source shu qatlamni ko'rsatadi."
  - q: "Quyidagi parametrlar uchun to'g'ri ro'yxat qaysi? (1) `shared_buffers`, (2) `autovacuum_naptime`, (3) `work_mem`, (4) `block_size`."
    options:
      - "(1) sighup, (2) sighup, (3) user, (4) internal"
      - "(1) postmaster, (2) postmaster, (3) user, (4) postmaster"
      - "(1) postmaster, (2) sighup, (3) user, (4) internal"
      - "(1) postmaster, (2) sighup, (3) sighup, (4) superuser"
    answer: 2
    explain: "shared_buffers ishga tushishda ajratiladigan umumiy xotira, shuning uchun postmaster. autovacuum_naptime launcher'ga tegishli, reload yetadi (sighup). work_mem sessiyada o'zgartiriladi (user). block_size esa kompilyatsiyada belgilanadi va faqat o'qish mumkin (internal). Aniq kontekstni doim pg_settings.context dan o'qing: u siz ishlatayotgan versiyaga mos."
  - q: "Production'da `postgresql.conf` ni o'zgartirishdan oldin xato bor-yo'qligini serverni reload qilmasdan qanday tekshirish mumkin?"
    options:
      - "`pg_settings` ni o'qish: u fayldagi hali qo'llanmagan yangi qiymatlarni va xatolarni ko'rsatadi"
      - "Faylni tahrirlab, serverni qayta ishga tushirish va xato chiqsa, eski faylni qaytarib qo'yish"
      - "`pg_file_settings` ni o'qish: unda har qator uchun `applied` va `error` ustunlari bor"
      - "`show all` ni bajarish: u har sozlama yonida fayldagi sintaksis xatolarini ham ro'yxatlaydi"
    answer: 2
    explain: "pg_file_settings fayllarning joriy tarkibini (include'lar bilan) ko'rsatadi va har qator uchun uni qo'llash mumkinligini belgilaydi: sintaksis xatosi bo'lsa hech bir qiymat applied bo'lmaydi. pg_settings esa serverda qo'llangan holat. Shuning uchun reload'dan oldin pg_file_settings tekshiriladi, keyin pg_settings va pending_restart."
task:
  title: "Sozlamani o'zgartirish yo'li"
  prompt: |
    Boshlang'ich kod `change_plan` jadvalini (o'zgartirmoqchi bo'lgan parametrlar) yaratadi va `answer` view'sini beradi. View har parametr uchun uni qanday o'zgartirish mumkinligini ko'rsatishi kerak, hozirgi variant esa xarita noto'g'ri.

    `answer` view'sini quyidagicha to'g'rilang. U `param`, `context`, `action` ustunlarini `param` bo'yicha tartiblab qaytarsin. `context` `pg_settings.context` dan olinadi, `action` esa shu kontekstdan:

    - `postmaster`: `restart`;
    - `sighup`: `reload`;
    - `backend` va `superuser-backend`: `new session`;
    - `user` va `superuser`: `session`;
    - `internal`: `impossible`.

    Kontekstni qo'lda yozmang, `pg_settings` dan oling. Tekshiruv natijani aynan shu qoidalar bo'yicha solishtiradi.
  lang: sql
  starter: |
    create table change_plan (param text primary key, wanted text);
    insert into change_plan values
      ('work_mem', '64MB'),
      ('max_connections', '200'),
      ('autovacuum_naptime', '30s'),
      ('log_min_duration_statement', '500ms'),
      ('block_size', '16384'),
      ('log_connections', 'all');

    create view answer as
    select s.name as param,
           s.context,
           case s.context
             when 'postmaster' then 'reload'
             when 'sighup' then 'restart'
             else 'session'
           end as action
    from pg_settings s
    join change_plan c on c.param = s.name
    order by s.name;

    select * from answer;
  solution: |
    create table change_plan (param text primary key, wanted text);
    insert into change_plan values
      ('work_mem', '64MB'),
      ('max_connections', '200'),
      ('autovacuum_naptime', '30s'),
      ('log_min_duration_statement', '500ms'),
      ('block_size', '16384'),
      ('log_connections', 'all');

    create view answer as
    select s.name as param,
           s.context,
           case s.context
             when 'postmaster' then 'restart'
             when 'sighup' then 'reload'
             when 'backend' then 'new session'
             when 'superuser-backend' then 'new session'
             when 'user' then 'session'
             when 'superuser' then 'session'
             when 'internal' then 'impossible'
           end as action
    from pg_settings s
    join change_plan c on c.param = s.name
    order by s.name;

    select * from answer;
  solutionNotes: |
    - Starter'da `postmaster` va `sighup` o'rnini almashtirgan: postmaster kontekstdagi parametr (`max_connections`) restart talab qiladi, sighup (`autovacuum_naptime`) esa reload bilan qo'llanadi.
    - `else 'session'` hamma qolgan kontekstni bitta xaritaga tiqadi. `block_size` `internal`: uni umuman o'zgartirib bo'lmaydi (`impossible`), `log_connections` `superuser-backend`: faqat yangi sessiya boshida, ya'ni `new session`.
    - `user` (`work_mem`) va `superuser` (`log_min_duration_statement`) sessiyada `SET` bilan o'zgaradi, ikkinchisi uchun superuser yoki tegishli SET privilegiyasi kerak.
    - Kontekstni `pg_settings` dan olish muhim: qo'lda yozilgan ro'yxat versiya o'zgarganda eskiradi (masalan `log_connections` 19 da matn qiymatli parametr).
  checklist:
    - "`context` `pg_settings.context` dan olingan, qo'lda yozilmagan"
    - "`postmaster` -> `restart`, `sighup` -> `reload`"
    - "`backend` va `superuser-backend` -> `new session`, `user` va `superuser` -> `session`"
    - "`internal` -> `impossible` (block_size)"
---

## Muammo

Sizga "yangi serverda `shared_buffers` ni oshiring va `work_mem` ni sinab ko'ring" deyishdi. Siz `postgresql.conf` ni tahrirlab, `pg_reload_conf()` ni chaqirdingiz. `work_mem` yangilandi, lekin `shared_buffers` o'sha-o'sha. Boshqa holat: bir hamkasbingiz `ALTER SYSTEM` bilan sozlama o'zgartirdi, siz esa faylda boshqa qiymat yozgan edingiz, va hech kim qaysi biri ishlayotganini bilmaydi. Yana: ilovada `SET statement_timeout` ishladi, lekin ilova qayta ulangach yo'qoldi.

Bularning hammasi bitta savolga tayanadi: bu sozlamaning qiymati qayerdan keladi, qachon kuchga kiradi va kim o'zgartira oladi. PostgreSQL har sozlama uchun bunga aniq javob beradi, uni to'g'ri o'qiy bilsangiz, "nega o'zgarmadi" degan savolga daqiqada javob topasiz.

## Asosiy g'oya

### GUC va uning qatlamlari

Sozlamalar (GUC, Grand Unified Configuration) beshta turda bo'ladi: bool, butun son, haqiqiy son, satr va enum. Nom katta-kichik harfga sezgir emas. Xotira va vaqt o'lchamlari birlik bilan yoziladi: xotira uchun `B`, `kB`, `MB`, `GB`, `TB` (ko'paytirgich 1024), vaqt uchun `us`, `ms`, `s`, `min`, `h`, `d`. Birliksiz son parametrning o'z birligida o'qiladi (`pg_settings.unit`): masalan `work_mem = 100000` 100000 kB. Birlik bilan yozganda qiymat qo'shtirnoqda bo'lishi kerak.

Qiymat bir nechta joydan kelishi mumkin va ular qatlamlanadi. Hujjat va kodga qarab tartib quyidagicha (past qatlam ustida yuqorisi turadi):

| Qatlam | Qanday o'rnatiladi | Qachon ta'sir qiladi |
|---|---|---|
| boshlang'ich qiymat | kod ichida (`boot_val`) | server ishga tushganda |
| `postgresql.conf` | faylni tahrirlash | serverni ishga tushirish yoki reload |
| `postgresql.auto.conf` | `ALTER SYSTEM` | xuddi shunday; `postgresql.conf` dan ustun |
| buyruq qatori | `postgres -c name=value` | faqat qayta ishga tushirishda; fayldan ustun |
| baza va rol | `ALTER DATABASE ... SET`, `ALTER ROLE ... SET` | faqat yangi sessiya boshlanishida |
| sessiya | `SET`, `set_config()`, `PGOPTIONS` | shu sessiyaga, darhol |
| tranzaksiya | `SET LOCAL` | tranzaksiya tugaguncha |

Fayldagi bir parametr bir necha marta yozilsa, oxirgisi hisobga olinadi. `postgresql.auto.conf` shu formatda, lekin avtomatik tahrir uchun mo'ljallangan: `ALTER SYSTEM` uni yozadi va u `postgresql.conf` dan keyin o'qiladi, shuning uchun ustun keladi. Baza va rol darajasida kod (`postinit.c`) qatlamlarni quyidagi tartibda qo'llaydi: avval "shu baza va shu rol" juftligi, keyin faqat rol, keyin faqat baza, keyin global (`ALTER ROLE ALL SET`); oldin qo'llangani ustun. Natijada ma'lum bir bazaga ulangan rol uchun juftlik qatori hammadan kuchli.

Konfiguratsiya faylini bo'laklarga bo'lish uchun `include 'fayl'`, `include_if_exists 'fayl'` (fayl yo'q bo'lsa faqat xabar yozadi) va `include_dir 'katalog'` (faqat `.conf` bilan tugaydigan fayllar, nom tartibida) direktivalari bor. Bu bir necha serverga umumiy va alohida qismlarni ajratishda qulay.

Sessiya darajasida ikki yo'l mavjud: `SET` (va unga mos `set_config(name, value, is_local)`) hamda `SHOW` (va `current_setting(name)`). `pg_settings` ni `UPDATE` qilish ham `SET` bilan bir xil. `SET` ko'p parametr uchun har foydalanuvchiga ruxsat etilgan, ba'zilari uchun superuser yoki shu parametrga `SET` privilegiyasi kerak.

### Kontekst: qachon va kim o'zgartiradi

Eng muhim ustun `pg_settings.context`. Hujjat uni "o'zgartirish qiyinligi kamayish tartibida" yetti turga bo'ladi:

- `internal`: o'zgartirib bo'lmaydi, qiymat serverning o'zidan (masalan `block_size`, `server_version_num`); ba'zilari server kompilyatsiyasi yoki `initdb` opsiyalariga bog'liq;
- `postmaster`: faqat server ishga tushganda; o'zgarish uchun qayta ishga tushirish kerak (`shared_buffers`, `max_connections`, `wal_level`);
- `sighup`: faylda o'zgartirib, SIGHUP (reload) yuboriladi: `pg_ctl reload` yoki `select pg_reload_conf()`. Postmaster signalni bolalariga ham yetkazadi, mavjud sessiyalar joriy buyruq tugagach yangi qiymatni oladi;
- `superuser-backend` va `backend`: faylda o'zgartirib reload qilish mumkin, lekin yangi qiymat faqat keyin boshlanadigan sessiyalarga ta'sir qiladi; sessiya boshlangandan keyin ular o'zgarmaydi. Ulanish paketida (masalan `PGOPTIONS` bilan) o'rnatish mumkin: `backend` uchun har kim, `superuser-backend` uchun faqat superuser yoki tegishli privilegiya egasi;
- `superuser`: faylda yoki sessiyada `SET` bilan, lekin `SET` faqat superuser yoki shu parametrga `SET` privilegiyasi bor rollar uchun;
- `user`: faylda yoki sessiyada `SET` bilan, har foydalanuvchi o'z sessiyasi uchun.

`user` va `superuser` uchun fayldagi o'zgarish mavjud sessiyaga faqat ular `SET` bilan qiymat o'rnatmagan bo'lsagina ta'sir qiladi.

### pg_settings va pg_file_settings

`pg_settings` serverning joriy sessiyasidagi holatni ko'rsatadi. Asosiy ustunlar: `setting` va `unit`, `source` (qiymat qayerdan keldi), `context`, `vartype`, `min_val` va `max_val`, `enumvals`, `boot_val` (hech narsa o'rnatilmasa), `reset_val` (`RESET` shu qiymatga qaytaradi), `sourcefile` va `sourceline` (faqat superuser va `pg_read_all_settings` privilegiyasi egalariga), `pending_restart`. `source` qiymatlari kodda belgilangan: `default`, `environment variable`, `configuration file`, `command line`, `global`, `database`, `user`, `database user`, `client`, `override`, `interactive`, `test`, `session`.

`pending_restart` rost bo'lsa, qiymat fayl(lar)da o'zgargan, lekin qo'llash uchun qayta ishga tushirish kerak. `pg_file_settings` esa fayllarning joriy tarkibini ko'rsatadi: har `name = value` qatori uchun fayl, qator raqami, qo'llash mumkinmi (`applied`) va xato matni (`error`). Hujjat ta'kidlaydi: bu ko'rinish serverda qo'llangan holatni emas, fayllardagi hozirgi tarkibni ko'rsatadi; qo'llangan holat uchun `pg_settings`. Fayl sintaksis xatosiga ega bo'lsa, hech bir qiymat qo'llanmaydi (hamma `applied` yolg'on). Bir parametr keyingi qator bilan bekor qilingan bo'lsa ham `applied` yolg'on, lekin xato yo'q.

## Chuqurroq: bu mexanizm nimaga olib keladi

- Reload hamma qatlamni qaytadan o'qiydi. Fayldagi noto'g'ri qiymat reload paytida e'tiborsiz qoldiriladi va logga yoziladi, shuning uchun `pg_reload_conf()` jim muvaffaqiyatli ko'rinishi mumkin. Reload'dan oldin `pg_file_settings`, keyin `pg_settings` va `pending_restart` ni tekshiring.
- `ALTER SYSTEM` tranzaksiya ichida ishlamaydi; u `postgresql.auto.conf` ni qayta yozadi. Bu faylni qo'lda tahrirlamang. Konfiguratsiyani tashqi vosita (Ansible, operator) boshqarsa, `allow_alter_system = off` bilan `ALTER SYSTEM` ni o'chirish mumkin; hujjat buni xavfsizlik vositasi deb hisoblamaslikni ta'kidlaydi, chunki superuser baribir faylga yoza oladi.
- Baza va rol qatlamlari `pg_db_role_setting` jadvalida (`setdatabase`, `setrole`, `setconfig`). Backend ishga tushishda bu jadvalni o'qiydi. Shu sababli `ALTER ROLE ... SET` mavjud ulanishlarni o'zgartirmaydi, pool'dagi ulanishlar esa uzoq yashaydi: yangi qiymatni ular ulanishni qayta yaratganda oladi (6-dars).
- `SET` tranzaksiya rollback bo'lsa ham saqlanib qolishi mumkinmi? Yo'q: `SET` ham tranzaksiyaga bo'ysunadi, rollback uni bekor qiladi; `SET LOCAL` esa har holda tranzaksiya tugagach yo'qoladi.
- Parametr nomlari kengaytmalar uchun ham ochiq (`extension.parametr`), lekin ular `pg_settings` da faqat shu kengaytma yuklangan backend'da ko'rinadi.

## Misol: kontekstlar, manbalar va qatlamlar

Birinchi blok: kontekstlar bo'yicha parametrlar soni (shu laboratoriya build'ida) va tanish parametrlarning konteksti.

```pg run
select context, count(*) as params
from pg_settings
group by context
order by params desc, context;

select name, context
from pg_settings
where name in ('block_size', 'max_connections', 'shared_buffers', 'autovacuum_naptime',
               'log_connections', 'log_min_duration_statement', 'work_mem')
order by name;
```

```text
 context           | params
-------------------+--------
 user              | 155
 sighup            | 115
 postmaster        | 71
 superuser         | 51
 internal          | 22
 superuser-backend | 4
 backend           | 2
(7 rows)

 name                       | context
----------------------------+-------------------
 autovacuum_naptime         | sighup
 block_size                 | internal
 log_connections            | superuser-backend
 log_min_duration_statement | superuser
 max_connections            | postmaster
 shared_buffers             | postmaster
 work_mem                   | user
(7 rows)
```

Ko'pchilik parametr `user` yoki `sighup`; `postmaster` konteksti ham yirik guruh. `internal` esa `block_size` kabi o'zgarmas qiymatlar.

Ikkinchi blok: bitta parametr (`work_mem`) va uning qiymati qayerdan kelishi.

```pg run
select name, setting, unit, source, boot_val, reset_val
from pg_settings
where name = 'work_mem';

set work_mem = '16MB';
select name, setting, unit, source, boot_val, reset_val
from pg_settings
where name = 'work_mem';
show work_mem;

reset work_mem;
select setting, source from pg_settings where name = 'work_mem';

set work_mem = 100000;
show work_mem;
```

```text
 name     | setting | unit | source  | boot_val | reset_val
----------+---------+------+---------+----------+-----------
 work_mem | 4096    | kB   | default | 4096     | 4096
(1 row)

 name     | setting | unit | source  | boot_val | reset_val
----------+---------+------+---------+----------+-----------
 work_mem | 16384   | kB   | session | 4096     | 4096
(1 row)

 work_mem
----------
 16MB
(1 row)

 setting | source
---------+---------
 4096    | default
(1 row)

 work_mem
----------
 100000kB
(1 row)
```

Boshlang'ich holatda `source = default`. `SET work_mem = '16MB'` dan keyin `setting` 16384 (kB birligida), `source = session`, `boot_val` va `reset_val` esa o'zgarmaydi. `RESET` qiymatni 4096 ga, manbani `default` ga qaytaradi. Oxirgi `SET work_mem = 100000` birliksiz son: u kB deb o'qiladi va `SHOW` buni `100000kB` shaklida chiqaradi.

Uchinchi blok: o'zgartirib bo'lmaydigan yoki noto'g'ri qiymatlar va `set_config`.

```pg run
set max_connections = 200;
set block_size = 4096;
set synchronous_commit = 'bogus';

select current_setting('no_such_param', true) is null as missing_ok;

select set_config('work_mem', '12MB', false) as session_value;
show work_mem;

begin;
select set_config('work_mem', '20MB', true) as local_value;
show work_mem;
rollback;
show work_mem;
```

```text
ERROR: parameter "max_connections" cannot be changed without restarting the server

ERROR: parameter "block_size" cannot be changed

ERROR: invalid value for parameter "synchronous_commit": "bogus"
HINT: Available values: local, remote_write, remote_apply, on, off.

 missing_ok
------------
 t
(1 row)

 session_value
---------------
 12MB
(1 row)

 work_mem
----------
 12MB
(1 row)

 local_value
-------------
 20MB
(1 row)

 work_mem
----------
 20MB
(1 row)

 work_mem
----------
 12MB
(1 row)
```

`max_connections` (postmaster) sessiyada o'zgarmaydi va xabar buni aytadi. `block_size` (internal) umuman o'zgarmaydi. Noto'g'ri enum qiymat rad etiladi. `current_setting(name, true)` mavjud bo'lmagan parametr uchun xato o'rniga NULL qaytaradi. `set_config(..., false)` oddiy `SET` ga teng, `true` esa `SET LOCAL` ga: qiymat faqat tranzaksiya ichida, `ROLLBACK` dan keyin sessiya qiymati (12MB) qaytadi.

To'rtinchi blok: doimiy qatlamlar. Laboratoriyada postmaster yo'q, shuning uchun reload signalini yuboradigan jarayon ham yo'q va `pg_reload_conf()` ga tayanmaymiz. Shu sababli `ALTER SYSTEM` ning faylga yozilganini `pg_file_settings` dan, hali qo'llanmaganini `pg_settings` dan ko'rsatamiz.

```pg run
alter system set work_mem = '32MB';
alter system set max_connections = 150;

select name, setting, applied, error,
       sourcefile like '%postgresql.auto.conf' as from_auto
from pg_file_settings
where name in ('work_mem', 'max_connections')
order by name, seqno;

select name, setting, source from pg_settings where name = 'work_mem';

alter system reset all;

alter database postgres set work_mem = '8MB';
alter role current_user set statement_timeout = '30s';
select setdatabase <> 0 as per_database, setrole <> 0 as per_role, setconfig
from pg_db_role_setting
order by per_database, per_role;
show work_mem;
```

```text
 name            | setting | applied | error                        | from_auto
-----------------+---------+---------+------------------------------+-----------
 max_connections | 100     | f       | NULL                         | f
 max_connections | 150     | f       | setting could not be applied | t
 work_mem        | 32MB    | t       | NULL                         | t
(3 rows)

 name     | setting | source
----------+---------+---------
 work_mem | 4096    | default
(1 row)

 per_database | per_role | setconfig
--------------+----------+-------------------------
 f            | t        | {statement_timeout=30s}
 t            | f        | {work_mem=8MB}
(2 rows)

 work_mem
----------
 4MB
(1 row)
```

`work_mem` uchun `ALTER SYSTEM` qatori `postgresql.auto.conf` dan (`from_auto` rost) va `applied` rost: uni qo'llash mumkin, lekin `pg_settings` hali eski qiymatni (4096 kB, `source = default`) ko'rsatadi, chunki reload bo'lmagan. `max_connections` uchun `postgresql.conf` dagi qator keyingi (auto.conf dagi) qator bilan bekor qilingani sababli `applied` yolg'on, auto.conf qatori esa `setting could not be applied` xatosi bilan: bu parametr postmaster konteksti. Keyin `ALTER DATABASE` va `ALTER ROLE` qatorlari `pg_db_role_setting` ga tushadi (`setdatabase` yoki `setrole` nolga teng emas), lekin joriy sessiyaning `work_mem` qiymati o'zgarmaydi: bu qatlam faqat yangi sessiyada qo'llanadi.

### Mashq: o'zgartirish yo'li

Starter'dagi `answer` view'sida kontekstdan harakatga xarita noto'g'ri: `postmaster` va `sighup` ning o'rni almashgan va qolgan hamma kontekst bitta `session` ga tushadi. To'g'rilang.

```pg run
create table change_plan (param text primary key, wanted text);
insert into change_plan values
  ('work_mem', '64MB'),
  ('max_connections', '200'),
  ('autovacuum_naptime', '30s'),
  ('log_min_duration_statement', '500ms'),
  ('block_size', '16384'),
  ('log_connections', 'all');

create view answer as
select s.name as param,
       s.context,
       case s.context
         when 'postmaster' then 'reload'
         when 'sighup' then 'restart'
         else 'session'
       end as action
from pg_settings s
join change_plan c on c.param = s.name
order by s.name;

select * from answer;
```

```pg test
select 'view oltita qator beradi' as test,
       (select count(*) from answer) = 6 as ok;
select 'max_connections: restart' as test,
       (select action from answer where param = 'max_connections') = 'restart' as ok;
select 'autovacuum_naptime: reload' as test,
       (select action from answer where param = 'autovacuum_naptime') = 'reload' as ok;
select 'block_size: impossible' as test,
       (select action from answer where param = 'block_size') = 'impossible' as ok;
select 'log_connections: new session' as test,
       (select action from answer where param = 'log_connections') = 'new session' as ok;
select 'work_mem va log_min_duration_statement: session' as test,
       (select count(*) from answer
        where param in ('work_mem', 'log_min_duration_statement') and action = 'session') = 2 as ok;
```

## Qachon qo'llamaslik kerak

- `postgresql.conf` ni qo'lda tahrirlab, `postgresql.auto.conf` ni unutmang: ikkinchisi ustun. Bitta joyni tanlang (fayl yoki `ALTER SYSTEM`) va jamoa uchun qoida qiling; tashqi vosita boshqarsa `allow_alter_system = off`.
- `ALTER SYSTEM` yoki `postgresql.conf` orqali `postmaster` parametrini o'zgartirib, "reload yetadi" deb o'ylamang: bunday parametr faqat restart bilan qo'llanadi. Avval `pg_settings.context` ga qarang.
- Sessiya darajasidagi `SET` ni doimiy sozlama deb hisoblamang: u ulanish tugaguncha yoki pooler ulanishni boshqa klientga bergunga qadar (6-dars). Doimiy qiymat uchun rol yoki baza darajasi (`ALTER ROLE`, `ALTER DATABASE`) va ilovaning o'zida aniq `SET LOCAL` tranzaksiyalar ichida.
- `ALTER ROLE ... SET` dan mavjud ulanishlarning o'zgarishini kutmang: u faqat yangi sessiyalarga ta'sir qiladi.
- Sozlamani "tuning" qilishdan oldin uning ta'sirini o'lchamasdan global qiymatni o'zgartirmang: ko'pgina parametrlarni (masalan `work_mem`) avval bitta so'rov yoki bitta rol uchun sinash yaxshi (3-dars, 92-dars).

## Production'da

- Konfiguratsiyani versiya nazoratida saqlang: `postgresql.conf` ichida `include_dir 'conf.d'` ishlatib, har maqsad uchun alohida `.conf` faylga bo'ling (xotira, logging, autovacuum). Fayllar nom tartibida o'qiladi, shuning uchun nomga raqam qo'shish tartibni aniq qiladi.
- Har o'zgartirishdan oldin `select * from pg_file_settings where error is not null or not applied` bilan tekshiring; reload'dan keyin `select name, setting, pending_restart from pg_settings where pending_restart` bilan restart talab qiladigan qoldiqlarni toping.
- Qiymat kutilmagan bo'lsa, `select name, setting, source, sourcefile, sourceline from pg_settings where name = '...'`: `source` qaysi qatlam g'olib ekanini, `sourcefile` va `sourceline` esa aniq qatorni ko'rsatadi (superuser yoki `pg_read_all_settings` roli bilan).
- Rolga xos timeout'lar (`statement_timeout`, `idle_in_transaction_session_timeout`, `lock_timeout`) ni `ALTER ROLE ... SET` bilan ilova roliga bering: bu pooler va ulanish usulidan mustaqil. Tekshirish: `select * from pg_db_role_setting`.
- Qayta ishga tushirish talab qiladigan parametrlar (`shared_buffers`, `max_connections`, `wal_level`, `max_wal_senders` kabi) ni bir to'plamga yig'ib, rejalashtirilgan oynada o'zgartiring. Qaysi parametr nima kontekstda ekanini oldindan `pg_settings` dan so'rang.
- Birliklarni aniq yozing (`'64MB'`, `'30s'`): birliksiz son parametrning o'z birligida (kB, ms, 8 kB blok) o'qiladi, bu xatoning keng tarqalgan manbai.

## Xulosa

- Har sozlamaning qiymati qatlamlardan keladi: boshlang'ich qiymat, `postgresql.conf`, `postgresql.auto.conf`, buyruq qatori, baza va rol, sessiya (`SET`), tranzaksiya (`SET LOCAL`); yuqori qatlam pastni bekor qiladi.
- `pg_settings.context` qachon va kim o'zgartira olishini aytadi: `internal` (hech kim), `postmaster` (restart), `sighup` (reload), `backend` va `superuser-backend` (yangi sessiya), `superuser` va `user` (sessiyada `SET`).
- `pg_settings.source`, `sourcefile`, `sourceline`, `boot_val`, `reset_val` va `pending_restart` "nega bunday qiymat" savoliga javob beradi; `pg_file_settings` esa fayllarni reload'dan oldin tekshiradi.
- `ALTER SYSTEM` `postgresql.auto.conf` ga yozadi va reload kerak; `ALTER DATABASE` va `ALTER ROLE` (`pg_db_role_setting`) faqat yangi sessiyalarga ta'sir qiladi.
- Birliksiz son parametrning o'z birligida o'qiladi; birlikni aniq yozing (`'64MB'`).
- Keyingi modul 8-darsdan boshlanadi: sahifa (8 KB page) tuzilishi: header, line pointer va tuple.
