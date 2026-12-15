---
n: 67
slug: deadlock
title: "Deadlock: aniqlash va oldini olish"
summary: "Deadlock nima va PostgreSQL uni qanday aniqlaydi: optimistik kutish (deadlock_timeout, default 1 soniya), waits-for graph, hard va soft edge'lar, navbatni qayta tartiblash, qurbon sifatida aniqlashni boshlagan jarayon tanlanishi. Xato xabari (SQLSTATE 40P01), log_lock_waits, tipik sabablar (teskari tartibda qatorlarni yangilash, qulfni kuchaytirish, tashqi kalitlar) va oldini olish: izchil tartib, qisqa tranzaksiya, retry. Laboratoriyada waits-for graph'ni rekursiv SQL bilan modellashtiramiz."
duration: 55
sources:
  - id: pg-locks
    note: "Explicit Locking, 'Deadlocks': deadlock ta'rifi, PostgreSQL avtomatik aniqlab bitta tranzaksiyani bekor qilishi (qaysi biri ekani oldindan aytib bo'lmaydi), qator qulflari orqali ham bo'lishi, izchil tartibda qulflash eng yaxshi himoya, deadlock'ni retry bilan hal qilish. config.sgml: deadlock_timeout (default 1s), log_lock_waits (default on), lock_timeout"
  - id: src-lmgr
    note: "lmgr README, 'The Deadlock Detection Algorithm': optimistic waiting, deadlock_timeout dan keyin tekshiruv, waits-for graph, hard va soft edge, uchta natija, navbatni topologik tartiblash; deadlock.c: DeadLockReport xabar shakli; proc.c: tekshiruvni boshlagan jarayon o'zini bekor qiladi"
  - id: rogov
    note: "Kitobning deadlock'lar haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; bu darsdagi har bir fakt PostgreSQL 19 hujjati, manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Sessiya A `UPDATE accounts ... WHERE id = 1`, keyin `WHERE id = 2` bajaradi. Sessiya B teskari tartibda: avval `id = 2`, keyin `id = 1`. Ikkalasi birinchi UPDATE'ni bajarib bo'lgach ikkinchisiga o'tdi. Nima bo'ladi?"
    options:
      - "Ikkalasi ham abadiy kutadi, chunki PostgreSQL deadlock'ni o'zi hal qilmaydi"
      - "Birinchi kelgan A yutadi, B darhol xato oladi, chunki lock manager so'rov tartibini biladi"
      - "Bir soniyadan keyin ulardan biri `deadlock detected` (SQLSTATE 40P01) xatosi bilan bekor qilinadi, ikkinchisi davom etadi; qaysi biri bekor bo'lishiga tayanib bo'lmaydi"
      - "Ikkalasi ham bekor qilinadi, shunda tranzaksiyalar qulflarni bo'shatadi"
    answer: 2
    explain: "Ikkalasi bir-birini kutadi, shuning uchun hech biri o'zi tugamaydi. PostgreSQL optimistik kutadi: `deadlock_timeout` (default 1 soniya) o'tgach, kutayotgan jarayon deadlock tekshiruvini ishga tushiradi, sikl topsa, shu jarayonning o'z so'rovini bekor qiladi (bitta tranzaksiya yetarli). Hujjat qaysi tranzaksiya bekor bo'lishi oldindan aytib bo'lmasligini ta'kidlaydi. Ikkalasini ham o'ldirish shart emas: sikl bittasi ketsa uziladi."
  - q: "`deadlock_timeout = 1s` aniq nimani bildiradi?"
    options:
      - "Qulf kutayotgan jarayon darhol tekshirmaydi: u shuncha kutadi va faqat shundan keyin deadlock tekshiruvini ishga tushiradi; tekshiruv qimmat, shuning uchun kutish odatda undan qisqaroq tugaydi deb taxmin qilinadi"
      - "Har tranzaksiya 1 soniyadan uzoq ishlasa avtomatik bekor qilinadi"
      - "Server har soniyada hamma jarayonlarni deadlock uchun skanerlaydi"
      - "Qulf kutish maksimal 1 soniya, shundan keyin so'rov xato bilan tugaydi"
    answer: 0
    explain: "Bu optimistic waiting: tez bo'shaydigan qulf uchun tekshiruv narxi to'lanmaydi. To'rtinchi variant `lock_timeout` ning xulqi (u default'da 0, ya'ni o'chiq). Birinchi variantdagi taxmin hujjatda ham: deadlock_timeout tipik tranzaksiya vaqtidan uzunroq bo'lishi tavsiya etiladi. Tekshiruv faqat kutayotgan jarayonning o'zida, taymer tugaganda ishga tushadi, periodik skaner yo'q."
  - q: "Ilova `40P01` xatosini oldi. To'g'ri javob qaysi?"
    options:
      - "Xatoni e'tiborsiz qoldirib, keyingi so'rovni shu tranzaksiyada davom ettirish: PostgreSQL faqat bitta so'rovni bekor qilgan"
      - "`deadlock_timeout` ni 0 ga tushirish, shunda deadlock bo'lmaydi"
      - "Faqat o'sha UPDATE'ni qayta yuborish: qulf allaqachon bo'shagan"
      - "Butun tranzaksiyani (ROLLBACK, keyin boshidan) qayta bajarish; tranzaksiya abort holatida, uning qulflari bo'shagan va natijalari yo'qolgan"
    answer: 3
    explain: "Xato tranzaksiyani abort holatiga o'tkazadi: u ROLLBACK'dan boshqa narsani qabul qilmaydi (17-dars) va barcha o'zgarishlar bekor. Faqat oxirgi buyruqni qayta yuborish bo'lmaydi, chunki oldingi qadamlar ham yo'qolgan. Butun tranzaksiya mantiqi bilan, qisqa kutish (backoff) va urinishlar chegarasi bilan qayta ishlanadi."
  - q: "Production'da deadlock'larni tezroq ko'rish uchun `deadlock_timeout` ni 10 millisekundga tushirishdi. Eng ehtimoliy oqibat qaysi?"
    options:
      - "Deadlock umuman yo'qoladi: qisqa timeout sikl hosil bo'lishiga ulgurtirmaydi"
      - "Oddiy uzoq qulf kutishlarda ham qimmat deadlock tekshiruvi tez-tez ishga tushadi (u hamma lock partition'larni qulflaydi), `log_lock_waits` log'i ham ko'payadi; haqiqiy deadlock'lar soni esa o'zgarmaydi"
      - "Haqiqiy deadlock'lar soni oshadi, chunki jarayonlar tezroq bekor qilinadi"
      - "Hech narsa o'zgarmaydi: parametr faqat log xabarlariga ta'sir qiladi"
    answer: 1
    explain: "Tekshiruv hamma lock partition'larni tartib bilan qulflaydi (README), shuning uchun u arzon emas. Kichik timeout bilan har qisqa kutish ham tekshiruvni ishga tushiradi. Deadlock'larning o'zi dastur mantiqidan kelib chiqadi va timeout bilan yo'qolmaydi. Parametr faqat logga ta'sir qiladi degani ham noto'g'ri: u tekshiruv kechikishini belgilaydi. Tekshirish uchun odatda `log_lock_waits` yetarli: u allaqachon 1 soniyadan uzoq kutishlarni yozadi."
  - q: "Tranzaksiya ko'p qatorni yangilashi kerak: `UPDATE ... WHERE id IN (...)` turli worker'larda turli tartibda keladi. Deadlock'ni eng ishonchli yo'qotadigan o'zgarish qaysi?"
    options:
      - "Har tranzaksiyaga `SET lock_timeout = '1s'` qo'shish: deadlock endi bo'lmaydi"
      - "Worker'lar sonini kamaytirish: deadlock faqat ko'p worker bilan bo'ladi"
      - "`SERIALIZABLE` ga o'tish: u deadlock'ga qarshi kafolat beradi"
      - "Avval `SELECT id FROM ... WHERE id IN (...) ORDER BY id FOR UPDATE` bilan hamma qatorni bir xil tartibda qulflash, keyin yangilash"
    answer: 3
    explain: "Deadlock siklini bir xil tartib uzadi: hamma tranzaksiya qatorlarni o'sish tartibida qulflasa, siklik kutish bo'lmaydi (hujjat: izchil tartib eng yaxshi himoya). `lock_timeout` xato beradi, deadlock'ni yo'qotmaydi. Serializable yangi 40001 xatolarini qo'shadi, qulflash tartibini tuzatmaydi. Worker'lar sonini kamaytirish ehtimolni pasaytiradi, sababni yo'qotmaydi."
  - q: "Sessiya 104 sessiya 101 ni kutyapti. 101, 102, 103 o'zaro deadlock'da (101 -> 102 -> 103 -> 101). 104 ning `deadlock_timeout` taymeri tugadi va u tekshiruv o'tkazdi. Natija?"
    options:
      - "104 xato olmaydi: sikl 104 ni o'z ichiga olmaydi, uni hal qilish sikldagilarning ishi; 104 kutishda davom etadi va sikl uzilgach navbat unga yetadi"
      - "104 `deadlock detected` bilan bekor qilinadi, chunki u deadlock'ga bog'langan"
      - "104 siklni uzish uchun 101 ni bekor qiladi"
      - "104 hamma sikl a'zolarini bekor qiladi"
    answer: 0
    explain: "README: tekshiruv faqat boshlovchi jarayonni o'z ichiga olgan sikllarni qidiradi; boshqa jarayonlarning sikli 'deadlock yo'q' deb hisoblanadi, chunki boshlovchini o'ldirish u siklni uzmaydi. Sikl a'zolaridan birining taymeri tugagach, u o'zini bekor qiladi va 104 ning kutishi davom etadi."
task:
  title: "Qaysi jarayonlar siklda"
  prompt: |
    `waits` jadvalida kimning kimni kutayotgani yozilgan (waits-for graph yoylari). Starter `answer` view'sini shunday yaratadiki, u hamma kutayotganlarni qaytaradi va `hops` doim 0. Bu noto'g'ri: hamma kutuvchi deadlock'da emas.

    `answer` view'ini to'g'rilang. U faqat o'z yo'li yana o'ziga qaytib keladigan jarayonlarni (deadlock siklidagilarni) ko'rsatsin. Ustunlar: `pid` va `hops` (shu jarayondan o'tadigan eng qisqa sikldagi yoylar soni). Sikl bo'lmagan jarayonlar (sikldagilarni kutayotgan, lekin o'zi siklda emas) kirmasin.

    Tekshiruv: `answer` da 201, 202, 203, 204, 205 va ularning `hops` qiymatlari.
  lang: sql
  starter: |
    create table waits (waiter int, holder int);
    insert into waits values
      (201, 202), (202, 201),
      (203, 204), (204, 205), (205, 203),
      (206, 201),
      (207, 208);

    create view answer as
    select distinct waiter as pid, 0 as hops
    from waits;

    select * from answer order by pid;
  solution: |
    create table waits (waiter int, holder int);
    insert into waits values
      (201, 202), (202, 201),
      (203, 204), (204, 205), (205, 203),
      (206, 201),
      (207, 208);

    create view answer as
    with recursive walk as (
      select waiter as start, holder as node, 1 as hops
      from waits
      union all
      select wk.start, e.holder, wk.hops + 1
      from walk wk
      join waits e on e.waiter = wk.node
      where wk.node <> wk.start
        and wk.hops < 10
    )
    select start as pid, min(hops) as hops
    from walk
    where node = start
    group by start;

    select * from answer order by pid;
  solutionNotes: |
    - Waits-for graph'da deadlock sikl bo'lganda va faqat shunda: jarayondan yoylar bo'ylab yurib yana o'ziga qaytib kelish mumkin. Bu `FindLockCycle` ning g'oyasi.
    - Rekursiv CTE har kutuvchidan boshlab yoylarni kuzatadi. `wk.node <> wk.start` sharti qaytib kelgandan keyin to'xtatadi. `wk.hops < 10` esa boshlang'ich jarayonni o'z ichiga olmagan sikllarda (206 -> 201 -> 202 -> 201 ...) cheksiz aylanishning oldini oladi.
    - 206 siklga bog'langan, lekin siklda emas: u 201 ni kutadi, 201 esa 206 ni kutmaydi. README'dagi uchinchi natija. 207 hech qachon qaytib kelmaydi (208 hech kimni kutmaydi).
    - `min(hops)` shu jarayondan o'tuvchi eng qisqa siklning yoylar soni: 201 va 202 uchun 2, 203-205 uchun 3.
  checklist:
    - "answer da faqat siklga kirgan 5 ta jarayon bor (201-205)"
    - "206 va 207 answer'da yo'q"
    - "hops: 201 va 202 uchun 2, 203, 204, 205 uchun 3"
    - "Hech qanday qiymat qo'lda yozilmagan: view waits jadvalidan hisoblaydi"
---

## Muammo

To'lov servisi pul o'tkazadi: `from` hisobidan yechadi, `to` hisobiga qo'shadi, ikki `UPDATE` bitta tranzaksiyada. Oddiy kunda hammasi ishlaydi. Oylik to'lovlar kuni log'da paydo bo'ladi:

```text
ERROR:  deadlock detected
DETAIL:  Process 5101 waits for ShareLock on transaction 8402; blocked by process 5102.
         Process 5102 waits for ShareLock on transaction 8401; blocked by process 5101.
HINT:  See server log for query details.
```

Xato kamdan-kam, tasodifiy va qayta tiklab bo'lmaydigan: bir so'rov o'tadi, o'sha so'rovning o'zi ikkinchi marta o'tmaydi. Ilova kodi to'g'ridek ko'rinadi, kutish uzoq emas. Bu darsda deadlock'ning aniq mexanizmi: nega paydo bo'ladi, PostgreSQL uni qanday topadi va nega bitta tranzaksiyani o'ldirib hal qiladi, hamda uning oldini olishning ishonchli yo'llari. Lock manager asoslari 65-darsda, qator qulflari 66-darsda.

## Asosiy g'oya

### Deadlock nima

Ikki (yoki undan ko'p) tranzaksiya bir-birining qulfini kutsa, hech biri oldinga siljiy olmaydi. Klassik holat:

| Vaqt | Sessiya A | Sessiya B |
|---|---|---|
| 1 | `BEGIN; UPDATE accounts SET balance = balance - 100 WHERE id = 1;` | `BEGIN; UPDATE accounts SET balance = balance - 50 WHERE id = 2;` |
| 2 | `UPDATE accounts SET balance = balance + 100 WHERE id = 2;` kutadi (B ushlab turibdi) | |
| 3 | | `UPDATE accounts SET balance = balance + 50 WHERE id = 1;` kutadi (A ushlab turibdi) |
| 4 | ... ~1 soniyadan keyin ikkalasidan biri `ERROR: deadlock detected` oladi, ikkinchisi davom etadi | |

Deadlock'ga aniq qulf yoki `LOCK TABLE` kerak emas: oddiy `UPDATE` lar o'z qator qulflarini ushlaydi (66-dars) va ikkinchisini kutadi. Deadlock jadval qulflari, qator qulflari, advisory lock'lar (68-dars) yoki ularning aralashmasi orasida ham bo'ladi. Muhim istisno: lightweight lock'lar va spinlock'lar deadlock detector'ga qatnashmaydi (69-dars), ular ichida boshqa qoidalar bilan deadlock'dan saqlanadi.

### Optimistik kutish va qurbon

Har qulf kutishida deadlock tekshiruvini ishga tushirish isrof: ko'p kutishlar qisqa va tabiiy tugaydi. Shuning uchun PostgreSQL optimistik kutadi. Qulf darhol berilmasa, jarayon tekshirmasdan uxlaydi va taymer o'rnatadi. Taymer `deadlock_timeout` (default 1 soniya) dan keyin ishlaydi. Agar jarayon shu vaqtgacha qulfni olgan bo'lsa, tekshiruv bo'lmaydi. Taymer ishlasa, jarayon tekshiruvni o'zi bajaradi: odatda sikl yo'q va u uxlashda davom etadi. Sikl bor bo'lsa, tekshiruvni ishga tushirgan jarayon o'z so'rovini bekor qiladi: tranzaksiyasi `ERROR: deadlock detected` (SQLSTATE `40P01`) bilan abort bo'ladi va qulflari bo'shaydi. Bitta tranzaksiyani bekor qilish siklni uzish uchun yetarli, hammasini o'ldirish shart emas.

Demak, qurbon "kam ish qilgani" yoki "keyin kelgani" bo'lmaydi: u shunchaki taymeri birinchi tugagan jarayon. Hujjat ham qaysi tranzaksiya bekor bo'lishini oldindan aytib bo'lmasligini ta'kidlaydi. Parametr haqida: `deadlock_timeout` ni oshirish tekshiruvga sarflanadigan vaqtni kamaytiradi, lekin haqiqiy deadlock xabari kechikadi. Hujjat tavsiyasi: u tipik tranzaksiya vaqtidan uzunroq bo'lsin, shunda ko'p qulflar tekshiruvdan oldin bo'shaydi. Qiymatni superuser yoki tegishli `SET` privilegiyasi bor rol o'zgartira oladi.

## Chuqurroq: aniqlash algoritmi

### Waits-for graph

Tekshiruv jarayonlarni yo'naltirilgan graf tugunlari sifatida ko'radi. A dan B ga yoy bor, agar A qulf kutayotgan bo'lsa va B unga to'qnashadigan qulfni ushlab tursa. Deadlock bo'lishi uchun va faqat shunda graf siklga ega. Algoritm tekshiruvni boshlagan jarayondan chiqib, yoylar bo'ylab yuradi (`FindLockCycle`) va uch natijadan biriga keladi: hamma yo'l ishlab turgan (kutmayotgan) jarayonga tugaydi, ya'ni deadlock yo'q; yo'l boshlang'ich nuqtaga qaytadi, ya'ni deadlock bor va boshlang'ich so'rov bekor qilinadi; yo'l boshqa tugunning siklida aylanadi, lekin boshlang'ichni o'z ichiga olmaydi. Uchinchi holat ham "deadlock yo'q" deb hisoblanadi: bu boshqa jarayonlarning muammosi, ular o'z taymerlarida topadi, boshlang'ichni o'ldirish esa siklni uzmaydi. Jarayon bir vaqtda bir nechta jarayonni kutishi mumkin (bir-biri bilan to'qnashmaydigan, lekin so'ralgan qulf bilan to'qnashadigan qulflarni bir nechta jarayon ushlab tursa), shuning uchun bitta tugundan bir nechta yoy chiqadi.

### Hard va soft edge

Graf ikki turdagi yoyga ega. Hard edge: B A so'ragan qulf bilan to'qnashadigan qulfni allaqachon ushlab turibdi. Soft edge: A navbatda B ning orqasida turibdi va ularning so'rovlari to'qnashadi: lock manager hech qachon A ni B dan oldin uyg'otmaydi (65-dars), shuning uchun A B ni kutadi, garchi B hali qulf olmagan bo'lsa ham. Soft edge ham deadlock hosil qilishi mumkin, lekin uni bekor qilmasdan hal qilish mumkin: navbat tartibini o'zgartirish A ni B ning oldiga o'tkazadi va yoyni teskari qiladi. Algoritm sikldagi soft edge'larni birma-bir teskari qilib, yangi sikl hosil bo'lmayotganini tekshiradi (topologik tartiblash bilan) va bunday tartib topilsa, hech kimni bekor qilmaydi. Faqat hard edge'lardan iborat sikl (soft edge yo'q) tuzatib bo'lmaydi: bekor qilish shart.

### Narx

Tekshiruv hamma lock partition'larni (65-dars) tartib bilan qulflaydi, chunki sikl istalgan partition'dagi qulflarga bog'liq bo'lishi mumkin. Shu sababli u "hamma kutish uchun" ishga tushirilmaydi va shu sababli kichik `deadlock_timeout` zararli (quiz). Deadlock bor-yo'qligi `pg_stat_database.deadlocks` ustunida (har baza bo'yicha hisoblagich) va server log'ida ko'rinadi.

### Xabar va log

Mijozga xato shu shaklda boradi (`deadlock.c`): "Process N waits for LOCKMODE on OBJECT; blocked by process M." sikl a'zolari bo'yicha ketma-ket, oxirgisi birinchisini kutadi. `OBJECT` qator qulfi uchun `transaction XID`, jadval uchun `relation OID of database OID`, tuple qulfi uchun `tuple (sahifa,yozuv) of relation ...`. Server log'iga bundan tashqari har jarayonning joriy so'rovi matni ham yoziladi (mijozga yuborilmaydi, shuning uchun `HINT: See server log for query details`). Qulf 1 soniyadan uzoq kutilsa, `log_lock_waits` (19 da default `on`) `process N still waiting for ShareLock on transaction X after 1000.xxx ms` xabarini va kutish tugagach `acquired ... after ...` xabarini yozadi. Bular deadlock'ga aylanmagan, lekin sekinlashtirgan kutishlarni topish uchun foydali.

### Tipik sabablar

- Qatorlarni teskari tartibda yangilash (yuqoridagi jadval). `UPDATE ... WHERE id IN (...)` qatorlarni skan tartibida qulflaydi va bu tartib turli so'rovlarda farq qilishi mumkin.
- Qulfni kuchaytirish: ikki sessiya qatorni `FOR SHARE` bilan o'qib, keyin `UPDATE` qiladi. Ikkalasi shared qulf ushlab turadi, ikkalasi eksklyuzivni kutadi (shu sabab hujjat birinchi qulfni eng kuchli kerakli rejimda olishni tavsiya qiladi).
- Unique indeks bo'yicha qo'shish: ikki tranzaksiya bir xil kalitlarni teskari tartibda `INSERT` qiladi, har biri ikkinchisining commit'ini kutadi (22-dars).
- Tashqi kalitlar: child'ga qo'shish ota qatorni `KEY SHARE` bilan qulflaydi, ota qatorning kalitini o'zgartirish `UPDATE` oladi (66-dars).
- Jadval qulflari: `LOCK TABLE` yoki `ALTER TABLE` boshqa tranzaksiya qulflari bilan teskari tartibda.
- Advisory lock'lar turli tartibda olinsa (68-dars).

## Misol: deadlock'ni SQL bilan modellashtirish

Laboratoriyada bitta sessiya bor, shuning uchun haqiqiy deadlock hosil qilib bo'lmaydi: sessiya o'zini kutmaydi. Boshqa tomondan aniqlash algoritmining o'zi oddiy graf masalasi va uni SQL'da modellashtirsa bo'ladi. Avval real sozlamalarga qaraymiz va sessiyaning o'zi hech kimni kutmayotganini tekshiramiz.

```pg run
select name, setting, unit, context
from pg_settings
where name in ('deadlock_timeout', 'log_lock_waits', 'lock_timeout', 'idle_in_transaction_session_timeout')
order by name;

select pg_blocking_pids(pg_backend_pid()) as blocked_by;
```

```text
 name                                | setting | unit | context
-------------------------------------+---------+------+-----------
 deadlock_timeout                    | 1000    | ms   | superuser
 idle_in_transaction_session_timeout | 0       | ms   | user
 lock_timeout                        | 0       | ms   | user
 log_lock_waits                      | on      | NULL | superuser
(4 rows)

 blocked_by
------------
 {}
(1 row)
```

`deadlock_timeout` = 1000 ms, uni superuser (yoki `SET` privilegiyasi bor rol) o'zgartiradi (`context = superuser`). `lock_timeout` va `idle_in_transaction_session_timeout` default'da 0: o'chiq, ya'ni qulfni abadiy kutish mumkin. `log_lock_waits` yoqiq. `pg_blocking_pids` bo'sh massiv: hech kim bu sessiyani bloklamayapti.

Endi waits-for graph. `waits` jadvali `FindLockCycle` kiritiladigan yoylarni saqlaydi: 101, 102 va 103 siklda (101 kutadi 102 ni, 102 kutadi 103 ni, 103 kutadi 101 ni). 104 sikldagi 101 ni kutadi, lekin o'zi siklda emas. 105 esa hech kimni siklda kutmaydi. Rekursiv so'rov har jarayondan boshlab yoylar bo'ylab yuradi va yana o'ziga qaytib kelsa, deadlock'da deydi. Bu algoritmning soddalashtirilgan modeli, `deadlock.c` ning nusxasi emas.

```pg run
create table waits (waiter int, holder int, kind text);
insert into waits values
  (101, 102, 'hard'), (102, 103, 'hard'), (103, 101, 'hard'),
  (104, 101, 'hard'),
  (105, 106, 'soft');

with recursive walk as (
  select waiter as start, holder as node, array[waiter, holder] as path
  from waits
  union all
  select wk.start, e.holder, wk.path || e.holder
  from walk wk
  join waits e on e.waiter = wk.node
  where wk.node <> wk.start
    and array_length(wk.path, 1) < 8
)
select start as pid, bool_or(node = start) as in_cycle
from walk
group by start
order by start;
```

```text
 pid | in_cycle
-----+----------
 101 | t
 102 | t
 103 | t
 104 | f
 105 | f
(5 rows)
```

101, 102, 103 uchun `in_cycle = t`: ulardan o'z yoylari bo'ylab yurib yana o'ziga qaytish mumkin. 104 uchun `f`: u siklga ulangan, lekin boshlang'ich nuqtaga hech qachon qaytmaydi. Aynan shu README'dagi uchinchi natija: 104 ning taymeri tugab tekshirsa, "deadlock yo'q" deydi va kutishda davom etadi, 101 yoki boshqa sikl a'zosi o'z taymerida o'zini bekor qilgach, navbat 104 ga yetadi. `path` uzunligi chegarasi (`< 8`) 104 ning sikl ichida cheksiz aylanishini to'xtatadi.

### Mashq: qaysi jarayonlar siklda

Starter `answer` view'ini yaratadi, lekin hamma kutuvchini deadlock'da deb ko'rsatadi. View'ni rekursiv so'rovga almashtiring: faqat siklga kirgan jarayonlar va ularning eng qisqa sikl uzunligi (`hops`).

```pg run
create table waits (waiter int, holder int);
insert into waits values
  (201, 202), (202, 201),
  (203, 204), (204, 205), (205, 203),
  (206, 201),
  (207, 208);

create view answer as
select distinct waiter as pid, 0 as hops
from waits;

select * from answer order by pid;
```

```pg test
select 'answer da aynan 5 ta jarayon' as test,
       (select count(*) from answer) = 5 as ok;
select 'siklga kirmaganlar (206, 207) yo''q' as test,
       (select count(*) from answer where pid in (206, 207)) = 0 as ok;
select 'ikki a''zoli sikl: hops = 2' as test,
       (select array_agg(hops order by pid) from answer where pid in (201, 202)) = array[2, 2] as ok;
select 'uch a''zoli sikl: hops = 3' as test,
       (select array_agg(hops order by pid) from answer where pid in (203, 204, 205)) = array[3, 3, 3] as ok;
```

## Qachon qo'llamaslik kerak

- Deadlock'ni "retry bilan yashirish" yagona yechim emas. Retry zarur himoya, lekin sababni (qulflash tartibi) tuzatmasa, har deadlock tranzaksiyani qayta bajarishga, ya'ni qo'shimcha yukka olib keladi. Deadlock soni muntazam o'ssa, mantiqni qayta ko'ring.
- `deadlock_timeout` ni kamaytirmang va tekshiruvni "tezlashtirmoqchi" bo'lmang: u qimmat, deadlock'lar soni esa bunga bog'liq emas. Uni juda katta qilish ham xato: haqiqiy deadlock'da foydalanuvchi shuncha kutadi.
- `lock_timeout` deadlock'ning o'rnini bosmaydi. U har qanday uzoq kutishni uzadi (deadlock bo'lmagan kutishni ham), xato kodi `55P03`, deadlock esa `40P01`. Ular bir-birini to'ldiradi (70-dars).
- `SERIALIZABLE` yoki `REPEATABLE READ` ga o'tish deadlock'ni yo'qotmaydi: qulflar baribir olinadi, ustiga `40001` xatolari qo'shiladi. Retry mantiqi ikkala kodni ham ushlashi kerak (23-24 darslar).
- Hamma qatorni "ehtiyot uchun" oldindan qulflash deadlock'ni kamaytirmaydi, balki kutishni oshiradi. Tartibli qulflash faqat bir tranzaksiyada bir nechta qatorga tegilganda kerak.

## Production'da

- `pg_stat_database.deadlocks` ni vaqt bo'yicha kuzating: o'sish tezligi muhim. Bir-ikkita tasodifiy deadlock normal, muntazam o'sish mantiq xatosi.
- Log'da `deadlock detected` xabarini qidiring: `DETAIL` jarayonlar va kutilgan qulflarni, server log'i har jarayonning so'rovini ko'rsatadi. Aynan shu so'rovlar jufti qaysi kod yo'li teskari tartibda qulflayotganini aytadi.
- Retry'ni qo'shing: `40P01` va `40001` uchun butun tranzaksiyani qayta bajaring, qisqa tasodifiy backoff bilan va urinishlar soni chegarasi bilan. Node.js'da `pg` kutubxonasi xato kodini `err.code` da beradi:

```ts
async function withRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await fn(); // fn ichida BEGIN ... COMMIT, xato bo'lsa ROLLBACK
    } catch (err: any) {
      const retryable = err.code === "40P01" || err.code === "40001";
      if (!retryable || i >= attempts) throw err;
      await new Promise((r) => setTimeout(r, 20 * i + Math.random() * 30));
    }
  }
}
```

- Ko'p qatorni yangilashda qulfni tartib bilan oling: `SELECT id FROM accounts WHERE id = ANY($1) ORDER BY id FOR UPDATE`, keyin `UPDATE`. Ilova ichida ID'larni oldin saralab yuborish ham ishlaydi, agar hamma kod yo'li shuni qilsa.
- Tranzaksiyani qisqa saqlang: qulflar tranzaksiya oxirigacha ushlanadi. Tashqi chaqiruvlarni (HTTP, to'lov shlyuzi) ochiq tranzaksiya ichida qilmang.
- Tekshirish vositalari: kim kimni kutayotganini ko'rish uchun `pg_blocking_pids()` va `pg_locks` (70-dars), wait event'lar uchun `pg_stat_activity` (69-dars).

## Xulosa

- Deadlock - waits-for graph'dagi sikl: jarayonlar bir-birining qulfini kutadi va hech biri o'zi tugamaydi. U qator qulflari bilan ham, jadval qulflari bilan ham, advisory lock'lar bilan ham bo'ladi.
- PostgreSQL optimistik: qulf kutayotgan jarayon `deadlock_timeout` (default 1 soniya) o'tgach tekshiruvni o'zi ishga tushiradi. Sikl topilsa, tekshiruvni boshlagan jarayonning tranzaksiyasi `40P01` bilan bekor qilinadi.
- Soft edge'lar (navbat tartibidan kelib chiqqan kutishlar) navbatni qayta tartiblash bilan hech kimni o'ldirmasdan hal bo'lishi mumkin; hard edge sikli esa faqat abort bilan.
- Boshlovchini o'z ichiga olmagan sikl "deadlock yo'q" hisoblanadi: uni sikl a'zolarining o'zi o'z taymerida hal qiladi.
- Oldini olish: qulflarni izchil tartibda olish, eng kuchli kerakli qulfni birinchi olish, tranzaksiyani qisqa saqlash. Retry (butun tranzaksiyani qayta bajarish) zarur zaxira.
- Kuzatish: `pg_stat_database.deadlocks`, `log_lock_waits` va log'dagi `deadlock detected` xabarlari.
