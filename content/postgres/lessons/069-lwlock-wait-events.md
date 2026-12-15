---
n: 69
slug: lwlock-wait-events
title: "LWLock, spinlock va wait event'lar"
summary: "PostgreSQL'ning to'rt turdagi ichki qulfi: spinlock, lightweight lock (LWLock), regular (heavyweight) lock va predicate lock; ularning farqi (kutish usuli, rejimlar, deadlock aniqlash, xatoda bo'shash). LWLock'ning atomik holati va partition'lari, spinlock timeout'i. pg_stat_activity.wait_event_type va wait_event: Lock, LWLock, IO, Client, Activity, Timeout va boshqa turlar, pg_wait_events view, namuna olish orqali diagnostika, LockManager, BufferMapping, WALWrite kabi mashhur kutishlarning ma'nosi."
duration: 55
sources:
  - id: src-lmgr
    note: "lmgr README, birinchi bo'lim: spinlock, LWLock, regular lock va SIReadLock farqlari (kutish usuli, deadlock aniqlash, xatoda bo'shash, timeout, interrupt'lar); lwlock.c: atomik lockcount, wait-free shared olish, to'rt fazali algoritm; lwlock.h: lock partition'lari soni; s_lock.c: spinlock timeout"
  - id: pg-monitoring
    note: "monitoring.sgml: wait event turlari jadvali (Activity, Buffer, Client, Extension, InjectionPoint, IO, IPC, Lock, LWLock, Timeout), pg_stat_activity'da wait_event ko'rish misollari, pg_wait_events view, pg_stat_lock view (19 da yangi); wait_event_names.txt: Lock va LWLock nomlari va tavsiflari"
  - id: rogov
    note: "Kitobning ichki sinxronizatsiya va kutishlarni kuzatish haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; bu darsdagi har bir fakt PostgreSQL 19 hujjati, manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "To'rt turdagi qulfdan qaysi birida deadlock aniqlash va tranzaksiya oxirida avtomatik bo'shash bor, shuning uchun foydalanuvchi so'rovlariga tegishli hamma narsa shu orqali o'tadi?"
    options:
      - "Spinlock: u eng tez, shuning uchun hamma joyda ishlatiladi"
      - "LWLock: u shared va eksklyuziv rejimlarga ega va deadlock'ni aniqlaydi"
      - "SIReadLock: u serializable tranzaksiyalar uchun, shuning uchun hamma narsani qamrab oladi"
      - "Regular (heavyweight) lock: jadval, qator uchun tranzaksiya ID'si va boshqa obyektlarga, deadlock detector bilan va tranzaksiya oxirida o'zi bo'shaydi"
    answer: 3
    explain: "README: regular qulflar foydalanuvchi so'rovlari uchun mo'ljallangan, jadval bilan boshqariladigan rejimlarga, to'liq deadlock aniqlashga va tranzaksiya oxirida avtomatik bo'shashga ega. Spinlock va LWLock'da deadlock aniqlash yo'q (LWLock xatoda avtomatik bo'shaydi, tranzaksiya oxirida emas). SIReadLock serializable izolyatsiyaning predicate qulfi (24-dars)."
  - q: "`pg_stat_activity` ni sanab chiqdingiz: 40 ta faol sessiya `wait_event_type = LWLock`, `wait_event = LockManager` da turibdi, CPU esa band. Eng ehtimoliy sabab?"
    options:
      - "Ko'p qisqa so'rov ko'p relation (masalan, ko'p bo'limli jadvalning har bo'limi va indeksi) qulflaydi: fast-path slotlari yetmaydi va qulflar lock table partition'lari LWLock'lari uchun talashadi"
      - "Ko'p sessiya bir qatorni yangilayapti: bu qator qulfining oddiy kutishi"
      - "Disk sekin: ma'lumot fayllari o'qilishi kutilyapti"
      - "Mijoz ilovalari so'rov yubormayapti: sessiyalar bo'sh"
    answer: 0
    explain: "`LockManager` regular lock table partition'lari LWLock'larini bildiradi (16 ta partition). Ularga talash fast path'ga sig'magan qulflar ko'p bo'lganda kuchayadi (65-dars). Qator qulfini kutish `Lock: transactionid` ko'rinishida bo'lardi, disk kutishi `IO: DataFileRead` ko'rinishida, bo'sh mijoz esa `Client: ClientRead`."
  - q: "Sessiya `state = idle`, `wait_event_type = Client`, `wait_event = ClientRead`. Bu nimani anglatadi?"
    options:
      - "Baza sekin: backend ma'lumot o'qishni kutyapti"
      - "Backend boshqa tranzaksiyaning qulfini kutyapti"
      - "Backend mijozdan keyingi buyruq kelishini kutyapti: bu normal holat va bazaning muammosi emas (agar `idle in transaction` bo'lmasa)"
      - "Backend deadlock aniqlash tekshiruvini bajaryapti"
    answer: 2
    explain: "Client turi: server mijoz tomonidagi faollikni kutyapti. `idle` holatda `ClientRead` oddiy: so'rov yo'q. `idle in transaction` bilan birga bo'lsa, mijoz tranzaksiyani ochiq qoldirgan va qulflarini ushlab turgan bo'ladi (28-dars). Qulf kutishi `Lock` turida, disk esa `IO` turida ko'rinadi."
  - q: "Nega bitta marta `SELECT wait_event FROM pg_stat_activity` ning natijasiga qarab xulosa chiqarish yetarli emas?"
    options:
      - "Chunki `wait_event` ustuni faqat superuser uchun to'ldiriladi"
      - "Chunki wait event joriy lahzadagi holat: u millisekundlarda o'zgaradi. Doimiy muammo faqat ko'p marta olingan namunalarda (masalan, sekundiga bir marta) tez-tez uchragan kutish sifatida ko'rinadi"
      - "Chunki `wait_event` faqat server qayta ishga tushirilgandan keyin yig'iladi"
      - "Chunki bitta so'rovda hamma wait event'lar yig'indisi `NULL` bo'ladi"
    answer: 1
    explain: "pg_stat_activity kumulyativ emas: u har backend'ning hozirgi kutishini ko'rsatadi (`NULL` bo'lsa, u CPU'da ishlayapti). Shuning uchun sistematik diagnostika uchun namunalarni tez-tez yig'ib, wait event bo'yicha sanash kerak: ko'p uchragan kutish vaqtning katta qismi shunda o'tayotganini bildiradi. Bu darsdagi mashq aynan shu hisob."
  - q: "`Lock: transactionid` va `Lock: relation` kutishlarini farqlang."
    options:
      - "Ikkalasi bir xil: ikkalasi ham jadval qulfini bildiradi"
      - "`transactionid`: LWLock turidagi kutish; `relation`: IO turidagi"
      - "`transactionid`: boshqa tranzaksiyaning tugashini kutish (odatda qator qulfi yoki unique kalit); `relation`: jadval yoki indeksga heavyweight qulf kutish (masalan, navbatdagi ALTER TABLE)"
      - "`transactionid`: faqat deadlock'da paydo bo'ladi; `relation`: hamma `SELECT` larda"
    answer: 2
    explain: "Lock turidagi wait event nomlari `pg_locks.locktype` bilan bir xil (laboratoriyada 12 tasi mos tushadi). `relation` jadval/indeks qulfi, `transactionid` esa boshqa tranzaksiya tugashini kutish: qator qulflari shu orqali kutiladi (66-dars). Ikkalasi ham Lock turida, LWLock yoki IO emas."
  - q: "Spinlock va LWLock kutishi o'rtasidagi muhim farq nima?"
    options:
      - "Spinlock'da kutuvchi uxlaydi, LWLock'da CPU'da aylanadi"
      - "Spinlock'da kutuvchi CPU'da band aylanadi (busy-loop) va juda uzoq kutsa xato beradi; LWLock'da kutuvchi semaphore'da uxlaydi va CPU sarflamaydi"
      - "Ikkalasida ham kutuvchi uxlaydi, farq faqat rejimlar sonida"
      - "Spinlock foydalanuvchi so'rovlari uchun, LWLock ichki ma'lumot tuzilmalari uchun"
    answer: 1
    explain: "README: spinlock bo'yicha kutuvchilar qulf olinguncha aylanadi va u bir daqiqa atrofida olinmasa xato beriladi (u uchun deadlock aniqlash yo'q). LWLock kutuvchisi semaphore'da bloklanadi va CPU sarflamaydi, kutish tartibi kelish tartibi bo'yicha. Foydalanuvchi so'rovlari uchun regular lock ishlatiladi, oxirgi variant teskari."
  - q: "`pg_stat_activity` da `wait_event_type` va `wait_event` ikkalasi ham `NULL`, `state = active`. Bu nimani bildiradi?"
    options:
      - "Backend hozir hech narsani kutmayapti: u CPU'da ishlayapti (yoki kutish shu lahzada qayd etilmagan)"
      - "Backend osilib qolgan va uni tugatish kerak"
      - "Statistika yig'ish o'chirilgan"
      - "Backend deadlock'ga tushgan"
    answer: 0
    explain: "NULL wait event faol backend hozir hech narsani kutmayotganini ko'rsatadi, ya'ni hisob-kitob qilyapti. Tez-tez shunday namunalar so'rov CPU bilan bog'liqligini bildiradi. Deadlock'ga tushgan backend `Lock` turidagi kutishda bo'lardi, statistika sozlamasi esa wait event'ga bog'liq emas."
task:
  title: "Faol sessiyalarning asosiy kutishlari"
  prompt: |
    `samples` jadvali `pg_stat_activity` dan olingan namunalarni saqlaydi (`state`, `wait_event_type`, `wait_event`). Starter `answer` view'si hamma namunani sanaydi, shuning uchun eng ko'p uchragan kutish `Client: ClientRead` bo'lib chiqadi: bu bo'sh sessiyalar, bazaning muammosi emas.

    View'ni to'g'rilang. U faqat `state = 'active'` bo'lgan va `wait_event` bo'sh bo'lmagan namunalarni sanasin. Ustunlar: `wait_event_type`, `wait_event`, `n` (namunalar soni) va `pct` (shu kutishning faol kutishlar orasidagi ulushi, foizda, bitta kasr xonagacha yaxlitlangan).

    Tekshiruv: eng ko'p uchragan kutish `transactionid`, jami faol kutish namunalari 17 ta, `ClientRead` ro'yxatda yo'q.
  lang: sql
  starter: |
    create table samples (pid int, state text, wait_event_type text, wait_event text);
    insert into samples
    select 100 + g, 'active', 'Lock', 'transactionid' from generate_series(1, 6) g;
    insert into samples
    select 200 + g, 'active', 'LWLock', 'LockManager' from generate_series(1, 4) g;
    insert into samples
    select 300 + g, 'active', 'IO', 'DataFileRead' from generate_series(1, 5) g;
    insert into samples
    select 400 + g, 'active', 'LWLock', 'WALWrite' from generate_series(1, 2) g;
    insert into samples
    select 500 + g, 'active', null, null from generate_series(1, 8) g;
    insert into samples
    select 600 + g, 'idle', 'Client', 'ClientRead' from generate_series(1, 30) g;
    insert into samples
    select 700 + g, 'idle in transaction', 'Client', 'ClientRead' from generate_series(1, 3) g;

    create view answer as
    select wait_event_type, wait_event, count(*) as n,
           round(100.0 * count(*) / sum(count(*)) over (), 1) as pct
    from samples
    group by wait_event_type, wait_event;

    select * from answer order by n desc;
  solution: |
    create table samples (pid int, state text, wait_event_type text, wait_event text);
    insert into samples
    select 100 + g, 'active', 'Lock', 'transactionid' from generate_series(1, 6) g;
    insert into samples
    select 200 + g, 'active', 'LWLock', 'LockManager' from generate_series(1, 4) g;
    insert into samples
    select 300 + g, 'active', 'IO', 'DataFileRead' from generate_series(1, 5) g;
    insert into samples
    select 400 + g, 'active', 'LWLock', 'WALWrite' from generate_series(1, 2) g;
    insert into samples
    select 500 + g, 'active', null, null from generate_series(1, 8) g;
    insert into samples
    select 600 + g, 'idle', 'Client', 'ClientRead' from generate_series(1, 30) g;
    insert into samples
    select 700 + g, 'idle in transaction', 'Client', 'ClientRead' from generate_series(1, 3) g;

    create view answer as
    select wait_event_type, wait_event, count(*) as n,
           round(100.0 * count(*) / sum(count(*)) over (), 1) as pct
    from samples
    where state = 'active' and wait_event is not null
    group by wait_event_type, wait_event;

    select * from answer order by n desc;
  solutionNotes: |
    - `state = 'active'` bo'sh va `idle in transaction` sessiyalarni olib tashlaydi: ularning `ClientRead` kutishi bazaning sekinligi emas, mijozni kutish.
    - `wait_event is not null` CPU'da ishlayotgan (kutmayotgan) namunalarni chiqarib tashlaydi, ular kutish emas. Ularni alohida sanash ham mumkin: ular so'rov CPU bilan bog'liqligini ko'rsatadi.
    - `WHERE` oyna funksiyasidan oldin bajariladi, shuning uchun `sum(count(*)) over ()` faqat filtrlangan qatorlar yig'indisi: 6 + 4 + 5 + 2 = 17. Ulushlar: 35,3, 23,5, 29,4 va 11,8.
    - Haqiqiy diagnostikada namunalar `pg_stat_activity` dan har sekund yig'ib saqlanadi (masalan, tashqi monitoring), bir martalik so'rov esa lahzalik tasvir xolos.
  checklist:
    - "Faqat state = 'active' va wait_event bo'sh bo'lmagan namunalar sanalgan"
    - "Jami faol kutish namunalari 17 ta"
    - "Eng ko'p uchragan kutish transactionid (6 ta)"
    - "ClientRead ro'yxatda yo'q, pct ustuni yig'indisi 100"
---

## Muammo

Dushanba kuni ilova sekinlashdi. CPU 35%, disk bo'sh, so'rovlar rejasi yaxshi. `pg_stat_activity` da 60 ta sessiya `active`, lekin ular nima qilayotgani ma'lum emas. Bir sessiya `Lock: transactionid` da, boshqa 40 tasi `LWLock: LockManager` da, yana bir nechtasi `IO: DataFileRead` da. Ular uch xil sabab: kimdir qatorni ushlab turibdi, lock manager ichki tiqilinchga tushgan, disk o'qilmoqda. Har biriga boshqacha yechim kerak. Bu darsda PostgreSQL'dagi qulf turlari va kutish hodisalari (wait event) tushuniladi: ularni o'qish va namuna olib diagnostika qilish. Foydalanuvchi qulflari 65-67-darslarda ko'rildi, bu yerda ichki qatlam.

## Asosiy g'oya

### To'rt xil qulf

Lock manager README'si PostgreSQL'dagi jarayonlararo qulflarni to'rt turga bo'ladi.

| | Spinlock | LWLock | Regular (heavyweight) | SIReadLock |
|---|---|---|---|---|
| Vazifa | juda qisqa muddatli himoya, LWLock uchun poydevor | shared memory'dagi ma'lumot tuzilmalarini himoya qilish | foydalanuvchi so'rovlari: jadval, qator uchun tranzaksiya ID'si va boshqalar | serializable izolyatsiya (24-dars) |
| Rejimlar | yo'q | shared va eksklyuziv | sakkizta jadval rejimi (65-dars) | alohida protokol |
| Kutish | CPU'da aylanadi (busy-loop) | semaphore'da uxlaydi | uxlaydi, navbatda | - |
| Deadlock aniqlash | yo'q | yo'q | bor (67-dars) | alohida |
| Xatoda bo'shash | yo'q | avtomatik | tranzaksiya oxirida | alohida (commit'dan keyin ham qolishi mumkin) |
| Timeout | bir daqiqa atrofida kutgandan keyin xato | yo'q | `lock_timeout`, `deadlock_timeout` | - |

**Spinlock** atomik test-and-set instruksiyasiga asoslangan. Hujjatdagi qoida: ushlab turish vaqti bir necha o'nlab instruksiyadan oshmasligi kerak, boshqa funksiya yoki system call chaqirib bo'lmaydi. Kutuvchi qulf bo'shaguncha CPU'da aylanadi. Uzoq vaqt, bir daqiqa atrofida kutgandan keyin ham olinmasa, bu server xatosi deb hisoblanadi (`s_lock.c` da 1000 ta kechikishdan keyin xato beriladi). Spinlock'da kutish `Timeout: SpinDelay` wait event sifatida ko'rinadi. Foydalanuvchi spinlock'ni to'g'ridan-to'g'ri ko'rmaydi.

**LWLock** shared memory tuzilmalarini (buffer hash, WAL buffer'lari, ProcArray va boshqalar) himoya qiladi. Ikki rejim: shared (o'qish) va eksklyuziv (yozish). Qulf xotirada bitta 32-bitli atomik qiymat: pastki bitlarda shared egalar soni yoki eksklyuziv belgisi (`LW_VAL_EXCLUSIVE`), yuqori uch bit esa bayroqlar (kutuvchilar bor, uyg'otish davom etyapti, kutuvchilar ro'yxati qulflangan). Shared olish qulf eksklyuziv ushlanmagan bo'lsa spinlock'siz, bitta atomik compare-and-exchange bilan bajariladi. Bu LWLock'ni tez-tez shared o'qiladigan tuzilmalar uchun yaxshi qiladi. Kutish kerak bo'lsa, jarayon navbatga qo'shiladi, qulfni yana bir marta tekshiradi (poyga oldini olish) va semaphore'da uxlaydi: CPU sarflamaydi. LWLock'da deadlock aniqlash va timeout yo'q, lekin `elog()` xato qaytishida ushlab turilgan LWLock'lar avtomatik bo'shaydi, shuning uchun ularni ushlab turib xato berish xavfsiz. Spinlock yoki LWLock ushlab turilganda query cancel va `die()` interrupt'lar kechiktiriladi. Shu sababli LWLock'ni bir necha soniyadan uzoq kutilishi mumkin bo'lgan joyda ishlatib bo'lmaydi (README).

**Regular lock'lar** bu 65-67 darslardagi hamma narsa. **SIReadLock** serializable izolyatsiyada predicate qulf, uning o'z README-SSI hujjati bor (24-dars).

### Wait event

Qulfni kutish kuzatiladigan bo'lishi uchun backend kutishni boshlaganda `pg_stat_activity` da `wait_event_type` va `wait_event` ni to'ldiradi, tugagach `NULL` qiladi. `NULL` faol backend hozir hech narsa kutmayotganini, ya'ni CPU'da ishlayotganini bildiradi. Turlar (hujjatdagi jadval):

| Tur | Ma'nosi |
|---|---|
| `Activity` | backend o'z asosiy tsiklida bo'sh turibdi (odatda fon jarayonlari) |
| `Buffer` | buffer'ga kirishni (masalan, pin) kutish |
| `Client` | mijoz tomonidagi faollikni kutish (`ClientRead` va boshqalar) |
| `Extension` | extension belgilagan shartni kutish |
| `InjectionPoint` | test uchun injection point |
| `IO` | I/O operatsiyasi tugashini kutish (`DataFileRead`, `WALWrite` va boshqalar) |
| `IPC` | boshqa server jarayoni bilan o'zaro ta'sirni kutish |
| `Lock` | heavyweight lock kutish; nomi qulf turi (`relation`, `transactionid`, `tuple`, `advisory`...) |
| `LWLock` | lightweight lock kutish; nomi qulf yoki guruh nomi |
| `Timeout` | vaqt tugashini kutish (`PgSleep`, `SpinDelay`...) |

Har wait event'ning tavsifi `pg_wait_events` view'sida: `type`, `name`, `description`. Kutish nomlari yangi versiyalarda qo'shilib boradi, shuning uchun to'liq ro'yxat uchun doim shu view'ga qarang.

## Chuqurroq: qaysi kutish nimani bildiradi

### Lock turi

Heavyweight qulf kutish `wait_event_type = 'Lock'` va `wait_event` esa `pg_locks.locktype` nomi: `relation` (jadval yoki indeks), `extend` (relation kengaytirish), `transactionid` (boshqa tranzaksiyani kutish, qator qulflari uchun, 66-dars), `tuple` (tuple qulf navbati), `virtualxid`, `advisory` (68-dars), `object` va boshqalar. Qaysi sessiya kim tomonidan bloklanayotganini `pg_blocking_pids()` aytadi (70-dars). Lock kutishlari ilova darajasidagi sabab: uzoq tranzaksiya, noto'g'ri tartib, uzoq DDL. Ularni ilova mantig'ini o'zgartirib hal qilasiz.

### LWLock turi

`LWLock` kutishi ichki tiqilinchni bildiradi. Eng ko'p uchraydiganlari:

- `LockManager`: heavyweight lock table'ning 16 partition'i (65-dars). Odatiy sabab: juda ko'p relation'ni qulflaydigan ko'p qisqa so'rov (ko'p bo'limli jadvallar), fast-path slotlari yetmaydi (`LockFastPath` esa backend'ning fast-path ma'lumotini o'qish/yangilash uchun).
- `BufferMapping`: buffer hash jadvalining 128 partition'i (14-dars): ma'lumot bloki va buffer bog'lanishini o'zgartirish.
- `WALInsert`, `WALWrite`: WAL yozuvlarini buffer'ga qo'yish va diskka yozish (73-dars).
- `ProcArray`: snapshot olish va tranzaksiya tugashi. Ko'p qisqa tranzaksiya yoki juda ko'p ulanishda talash bo'lishi mumkin (19-dars).
- `MultiXactOffsetSLRU`, `MultiXactMemberSLRU`: MultiXact SLRU kesh'i (26-dars).

Aksariyat LWLock'lar nomi guruhga ega: bitta `wait_event` nomi ostida bir nechta qulf (partition'lar) yashiringan. `LockManager` shunday: undagi 16 qulf bitta nom bilan ko'rinadi. PostgreSQL 19 da heavyweight lock'lar statistikasi uchun `pg_stat_lock` view qo'shilgan: har qulf turi bo'yicha `waits` (kutib olingan so'rovlar soni, faqat `deadlock_timeout` dan uzoq kutilganlari), `wait_time` va `fastpath_exceeded`. Hujjatdagi `pg_stat_lock` faqat heavyweight lock'larga tegishli.

### IO, Client, Activity

`IO` turi diskka bog'liq kutishlar: ma'lumot faylini o'qish (`DataFileRead`), WAL yozish va sinxronlash. Bu kutishlar ustun bo'lsa, muammo qulflarda emas, I/O tezligida yoki keshning sig'imsizligida (14-15 darslar). `Client` va `Activity` turlari ko'p hollarda zararsiz: bo'sh sessiya mijozdan buyruq kutadi, fon jarayoni esa uxlaydi. Istisno: `idle in transaction` holatidagi `ClientRead` ilova tranzaksiyani ochiq qoldirganini bildiradi (28-dars).

### Diagnostika usuli

`pg_stat_activity` lahzalik tasvirni beradi, kumulyativ hisoblagich emas. Muammoni topish uchun uni tez-tez (masalan, sekundiga bir) o'qib, `state = 'active'` bo'lgan namunalarni `wait_event_type, wait_event` bo'yicha sanash kerak. Ko'p uchragan kutish vaqt qayerga ketayotganini ko'rsatadi, `NULL` namunalari esa CPU'da o'tgan vaqtni. Keyingi qadam har turga mos: `Lock` uchun bloklovchini toping (`pg_blocking_pids`), `LWLock` uchun ichki tiqilinchning sababini (partition, WAL, buffer), `IO` uchun disk va keshni.

## Misol: wait event'larni katalogdan o'qish

Laboratoriyada bitta backend bor va boshqa sessiyalar yo'q, shuning uchun jonli kutishlarni ko'rib bo'lmaydi. Lekin kutishlarning o'zi (nomlari va tavsiflari) `pg_wait_events` da ko'rinadi. Birinchi so'rov turlar bo'yicha hodisalar sonini beradi, ikkinchisi joriy sessiyaning o'z kutishini.

```pg run
select type, count(*) as events
from pg_wait_events
group by type
order by type;

select wait_event_type, wait_event, state from pg_stat_activity where pid = pg_backend_pid();
```

```text
 type      | events
-----------+--------
 Activity  | 18
 Buffer    | 4
 Client    | 9
 Extension | 1
 IO        | 83
 IPC       | 62
 LWLock    | 87
 Lock      | 12
 Timeout   | 11
(9 rows)

 wait_event_type | wait_event | state
-----------------+------------+--------
 NULL            | NULL       | active
(1 row)
```

Sonlar shu laboratoriya yig'ilmasining natijasi: boshqa build'da (extension'lar, platforma) boshqacha bo'lishi mumkin. Hodisa turlari hujjatdagi jadvalga mos: `Activity`, `Buffer`, `Client`, `Extension`, `IO`, `IPC`, `LWLock`, `Lock`, `Timeout`. `InjectionPoint` turi bu build'da yo'q. Sessiyaning o'z qatori: `wait_event_type` va `wait_event` ikkalasi `NULL`. U `pg_stat_activity` so'rovini bajarmoqda va hech narsani kutmayapti: CPU'dagi faol backend shunday ko'rinadi.

Endi bu darsda tilga olingan nomlarning tavsiflari:

```pg run
select type, name, left(description, 70) as description
from pg_wait_events
where (type = 'LWLock' and name in ('LockManager', 'LockFastPath', 'BufferMapping', 'WALWrite', 'WALInsert', 'ProcArray', 'MultiXactMemberSLRU'))
   or (type = 'Lock' and name in ('relation', 'transactionid', 'tuple', 'advisory'))
order by type, name;
```

```text
 type   | name                | description
--------+---------------------+------------------------------------------------------------------------
 LWLock | BufferMapping       | Waiting to associate a data block with a buffer in the buffer pool
 LWLock | LockFastPath        | Waiting to read or update a process' fast-path lock information
 LWLock | LockManager         | Waiting to read or update information about "heavyweight" locks
 LWLock | MultiXactMemberSLRU | Waiting to access the multixact member SLRU cache
 LWLock | ProcArray           | Waiting to access the shared per-process data structures (typically, t
 LWLock | WALInsert           | Waiting to insert WAL data into a memory buffer
 LWLock | WALWrite            | Waiting for WAL buffers to be written to disk
 Lock   | advisory            | Waiting to acquire an advisory user lock
 Lock   | relation            | Waiting to acquire a lock on a relation
 Lock   | transactionid       | Waiting for a transaction to finish
 Lock   | tuple               | Waiting to acquire a lock on a tuple
(11 rows)
```

`Lock` hodisalari heavyweight qulf turlari, `LWLock` esa ichki tuzilmalar nomlari. Tavsifni o'qish kutish nimani himoya qilishini aytadi: masalan `LockManager` "heavyweight" lock'lar haqidagi ma'lumotni o'qish yoki yangilash uchun kutish. Oxirgi tekshiruv: Lock turidagi wait event nomlari `pg_stat_lock` dagi `locktype` bilan bir xilmi?

```pg run
select (select count(*) from pg_wait_events where type = 'Lock') as lock_events,
       (select count(*) from pg_stat_lock) as lock_types,
       (select count(*) from pg_wait_events w join pg_stat_lock s on s.locktype = w.name where w.type = 'Lock') as matching;
select name, count(*) over () as lwlocks_total from pg_wait_events where type = 'LWLock' and name like 'Lock%' order by name;
```

```text
 lock_events | lock_types | matching
-------------+------------+----------
 12          | 12         | 12
(1 row)

 name         | lwlocks_total
--------------+---------------
 LockFastPath | 2
 LockManager  | 2
(2 rows)
```

12 ta `Lock` wait event, 12 ta qulf turi `pg_stat_lock` da va hammasi nom bo'yicha mos tushadi: `Lock` kutishining nomi aynan `pg_locks.locktype`. Demak `Lock: transactionid` ni ko'rganingizda `pg_locks` da `locktype = 'transactionid'` qatorini qidirasiz. LWLock'lar orasida `Lock` bilan boshlanadiganlar ikkita: `LockFastPath` va `LockManager`: ikkalasi ham 65-darsdagi mexanizmga tegishli.

### Mashq: faol sessiyalarning asosiy kutishlari

Starter `samples` jadvaliga `pg_stat_activity` namunalarini to'ldiradi va `answer` view'sini hamma qatorlar bo'yicha hisoblaydi. Natijada `ClientRead` birinchi bo'lib qoladi. Faqat faol sessiyalarning haqiqiy kutishlarini oling.

```pg run
create table samples (pid int, state text, wait_event_type text, wait_event text);
insert into samples
select 100 + g, 'active', 'Lock', 'transactionid' from generate_series(1, 6) g;
insert into samples
select 200 + g, 'active', 'LWLock', 'LockManager' from generate_series(1, 4) g;
insert into samples
select 300 + g, 'active', 'IO', 'DataFileRead' from generate_series(1, 5) g;
insert into samples
select 400 + g, 'active', 'LWLock', 'WALWrite' from generate_series(1, 2) g;
insert into samples
select 500 + g, 'active', null, null from generate_series(1, 8) g;
insert into samples
select 600 + g, 'idle', 'Client', 'ClientRead' from generate_series(1, 30) g;
insert into samples
select 700 + g, 'idle in transaction', 'Client', 'ClientRead' from generate_series(1, 3) g;

create view answer as
select wait_event_type, wait_event, count(*) as n,
       round(100.0 * count(*) / sum(count(*)) over (), 1) as pct
from samples
group by wait_event_type, wait_event;

select * from answer order by n desc;
```

```pg test
select 'answer da 4 ta kutish' as test,
       (select count(*) from answer) = 4 as ok;
select 'eng ko''p uchragani transactionid' as test,
       (select wait_event from answer order by n desc limit 1) = 'transactionid' as ok;
select 'jami faol kutish namunalari 17' as test,
       (select sum(n) from answer) = 17 as ok;
select 'ClientRead ro''yxatda yo''q' as test,
       (select count(*) from answer where wait_event = 'ClientRead') = 0 as ok;
select 'DataFileRead ulushi 29,4%' as test,
       (select pct from answer where wait_event = 'DataFileRead') = 29.4 as ok;
```

## Qachon qo'llamaslik kerak

- Wait event'ni "aybdor" deb o'qimang. `LWLock: WALWrite` ko'p bo'lsa, bu WAL yozuvini sekin disk yoki juda kichik `wal_buffers` bilan bog'lash mumkin, lekin ko'pincha sabab tranzaksiyalarning ko'pligi (har commit WAL'ni flush qiladi, 77-dars). Kutish alomat, sabab emas.
- Bir martalik so'rovga ishonmang. Bitta namuna tasodifiy: muhimi ko'p namunadagi ulush.
- `Client` va `Activity` kutishlarini muammo deb qaramang. Muammo faqat `idle in transaction` bilan birga bo'lganda.
- LWLock tiqilinchini "sozlash" bilan hal qilishga urinish ko'p hollarda behuda. Ularning sabab odatda ish yukining tuzilishida: ko'p relation qulflaydigan so'rov, ko'p ulanish, ko'p kichik tranzaksiya. Sozlamalar (`max_locks_per_transaction`, `shared_buffers`, WAL sozlamalari) yordam berishi mumkin, lekin avval nima talashayotganini aniqlang.
- PGlite'da bunday diagnostika ishlamaydi: bitta backend. Jonli kutishlarni faqat real serverda ko'rasiz.

## Production'da

- Namunalarni doimiy yig'ing. Sodda variant: har sekund `SELECT wait_event_type, wait_event, count(*) FROM pg_stat_activity WHERE state = 'active' GROUP BY 1, 2` ni tashqi monitoringga yozish. `NULL` kutishlarni ham saqlang: ular CPU vaqtining ulushi.
- `Lock` kutishlari uchun `pg_blocking_pids(pid)` bilan bloklovchini aniqlang va `pg_locks.waitstart` bo'yicha qarang (70-dars). `log_lock_waits` (19 da default `on`) `deadlock_timeout` dan uzoq kutishlarni log'ga yozadi.
- `LWLock: LockManager` o'sayotgan bo'lsa, so'rovlar nechta relation qulflashini tekshiring (partitioned jadvallar, ko'p indeks) va `pg_stat_lock.fastpath_exceeded` ning o'sishini kuzating. Eng ko'p yordam beradigan narsa odatda partition pruning va keraksiz indekslarni kamaytirish.
- `LWLock: MultiXact*SLRU` yoki `Lock: tuple` ko'p bo'lsa, tashqi kalitlar va qator qulflari ustiga qarang (26 va 66-darslar).
- `Timeout: SpinDelay` kamdan-kam ko'rinadi, lekin davomli bo'lsa, bu ichki spinlock'ga juda kuchli talash: bunday hodisani PostgreSQL versiyasi va ish yuki bilan birga hisobotga yozish kerak.

## Xulosa

- PostgreSQL'da to'rt turdagi qulf bor: spinlock (CPU'da aylanadi), LWLock (shared memory tuzilmalari uchun, semaphore'da uxlaydi), regular lock (foydalanuvchi so'rovlari uchun, deadlock aniqlash bilan) va SIReadLock (serializable uchun).
- LWLock bitta atomik 32-bitli qiymat; shared olish eksklyuziv bo'lmasa qulfsiz bajariladi. Deadlock aniqlash va timeout yo'q, xatoda avtomatik bo'shaydi.
- `pg_stat_activity.wait_event_type` va `wait_event` joriy kutishni ko'rsatadi. `NULL` faol backend CPU'da ekanini bildiradi. Hodisa tavsiflari `pg_wait_events` da.
- `Lock` kutishlari nomi `pg_locks.locktype` bilan bir xil (ilova darajasidagi sabab). `LWLock` kutishlari ichki tiqilinch: `LockManager`, `BufferMapping`, `WALWrite`, `ProcArray` va boshqalar. `IO` disk bilan bog'liq.
- Bir martalik tasvir yetarli emas: namunalarni tez-tez yig'ib, `state = 'active'` bo'yicha `wait_event` ulushini sanang.
- PostgreSQL 19 da `pg_stat_lock` heavyweight lock'lar uchun kumulyativ statistika (`waits`, `wait_time`, `fastpath_exceeded`) beradi.
