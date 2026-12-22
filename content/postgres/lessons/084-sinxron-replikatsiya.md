---
n: 84
slug: sinxron-replikatsiya
title: "Sinxron replikatsiya va quorum commit"
summary: "Sinxron replikatsiyada COMMIT standby tasdig'ini kutadi. synchronous_commit darajalari (remote_write, on, remote_apply) nimani kafolatlaydi, synchronous_standby_names sintaksisi (FIRST va ANY quorum), application_name orqali moslash, sync_state va pg_stat_replication, standby yiqilganda commit'lar muzlashi, per-transaction boshqaruv va PostgreSQL 19'dagi WAIT FOR LSN muqobili. Laboratoriyada sozlamalarni o'qiymiz va FIRST bilan ANY'ning commit kutish vaqtini hisoblaymiz."
duration: 55
sources:
  - id: pg-standby
    note: "'Synchronous Replication' bo'limi: asosiy sozlash, bir nechta sinxron standby (FIRST va ANY), Planning for Performance va Planning for High Availability, catchup va streaming holatlari, primary restart paytida kutayotgan tranzaksiyalar"
  - id: pg-repl-config
    note: "config.sgml'dagi synchronous_commit (darajalar jadvali, SET LOCAL misoli) va synchronous_standby_names (sintaksis, '*', registr qoidalari, default bo'sh) tavsiflari; wal_receiver_status_interval"
  - id: suzuki
    note: "Kitobdagi sinxron replikatsiya g'oyasi (commit kutish navbati) fon sifatida; tafsilotlar PostgreSQL 19 hujjati va manba kodi (xact.c, syncrep.c) bilan tekshirilgan"
quiz:
  - q: "Primary'da synchronous_standby_names = 'ANY 2 (s1, s2, s3)'. Standby'larning tasdiq vaqti: s1 = 5 ms, s2 = 40 ms, s3 = 8 ms. COMMIT qancha kutadi?"
    options:
      - "40 ms: ro'yxatdagi eng sekin standby kutiladi"
      - "5 ms: eng tez bitta standby'ning o'zi yetarli"
      - "8 ms: eng tez ikkitasi s1 va s3 yetarli"
      - "53 ms: uchala standby vaqti qo'shib kutiladi"
    answer: 2
    explain: "ANY 2 quorum: commit istalgan ikki standby tasdiqlashi bilan davom etadi. Eng tez ikkitasi s1 (5) va s3 (8), ikkinchisi kelgan vaqt 8 ms. FIRST 2 bo'lsa priority bo'yicha s1 va s2 tanlanardi va 40 ms kutilardi. Vaqtlar qo'shilmaydi, standby'lar parallel javob beradi."
  - q: "Faqat bitta standby bor, synchronous_standby_names = 'FIRST 1 (s1)'. s1 serveri o'chdi. Primary'da yangi yozuv tranzaksiyalari nima qiladi?"
    options:
      - "Commit'lar avtomatik ravishda asinxron rejimga o'tadi"
      - "Tasdiq kelmagani uchun commit'lar kutib qoladi"
      - "Primary ma'lumotni himoyalash uchun o'zi to'xtaydi"
      - "Commit'lar qisqa timeout'dan keyin xato bilan tugaydi"
    answer: 1
    explain: "Hujjatga ko'ra sinxron standby yiqilsa, kutayotgan commit'lar hech qachon tugamasligi mumkin. PostgreSQL o'zi asinxronga o'tmaydi: davomli xizmat kerak bo'lsa, sinxron standby'lar sonini kamaytirib (yoki o'chirib) reload qilish yoki ko'proq nomzod standby saqlash kerak. Shuning uchun ANY bilan yetarli zaxira ko'rsatiladi."
  - q: "Standby'da primary_conninfo'da application_name ko'rsatilmagan, primary'da synchronous_standby_names = 'FIRST 1 (replica_a)'. Nima bo'ladi?"
    options:
      - "Default nom mos kelmaydi: standby sinxron bo'lmaydi, commit'lar kutib qoladi"
      - "Primary standby'ni IP manzili bo'yicha taniydi va uni sinxron standby qilib oladi"
      - "Standby ro'yxatdagi birinchi nomni oladi va avtomatik `replica_a` deb nomlanadi"
      - "Primary ro'yxatni bo'sh deb hisoblab, sinxron rejimni o'zi o'chirib qo'yadi"
    answer: 0
    explain: "Sinxron standby nomi application_name. Hujjatga ko'ra fizik standby uchun uni primary_conninfo'da ko'rsatish kerak; default qiymat cluster_name (agar berilgan bo'lsa), aks holda walreceiver. Ro'yxatdagi nomga mos kelmagan standby sinxron emas, ro'yxat esa bo'sh emas, shuning uchun commit'lar kutadi. pg_stat_replication.sync_state shuni ko'rsatadi."
  - q: "synchronous_commit = remote_apply. Ilova primary'da commit qildi va darhol sinxron standby'dan o'qidi. Nimani kafolatlaydi?"
    options:
      - "Standby commit'ni qabul qilgan, lekin uni hali qo'llamagan bo'lishi mumkin"
      - "Hech narsani: `remote_apply` faqat primary'dagi flush'ga ta'sir qiladi"
      - "Standby commit yozuvini OS'ga bergan, diskka flush qilish esa kutilmagan"
      - "Standby commit'ni qo'llagan: undagi yangi so'rovlar o'zgarishni ko'radi"
    answer: 3
    explain: "remote_apply'da commit sinxron standby commit yozuvini diskka yozib, qo'llab (replay), so'rovlarga ko'rinadigan qilganini kutadi. Bu oddiy hollarda causal consistency bilan replikadan o'qishga yo'l beradi, lekin faqat sinxron standby'lar uchun va commit kechikishi eng katta. remote_write va on faqat qabul qilish va yozishni kutadi."
  - q: "Ilova sinxron replikatsiya yoqilgan primary'da COMMIT yubordi va uzoq kutdi, so'ng foydalanuvchi so'rovni bekor qildi (cancel). Nima bo'ladi?"
    options:
      - "Tranzaksiya rollback bo'ladi, chunki standby uni hali tasdiqlamagan edi"
      - "Commit lokal bajarilgan: kutish to'xtaydi, standby'ga yetmagan bo'lishi mumkin"
      - "Tranzaksiya keyinroq ikki marta commit bo'ladi: lokal va standby tasdig'ida"
      - "Standby tasdiq bermagani uchun avtomatik ravishda yangi primary qilinadi"
    answer: 1
    explain: "Commit yozuvi allaqachon lokal flush qilingan va clog'da belgilangan, kutish esa oxirgi qadam. Bekor qilinsa server 'canceling wait for synchronous replication due to user request' ogohlantirishini beradi va tranzaksiya lokal commit bo'lib qoladi, standby'ga yetmaganligi mumkin. Shuning uchun cancel'ni 'rollback' deb o'ylamang."
  - q: "10 foizli muhim yozuvlar (to'lovlar) va 90 foiz oddiy yozuvlar (chat). Sinxron replikatsiyaning narxini qanday kamaytirish mumkin?"
    options:
      - "Butun klasterda `synchronous_commit = remote_apply` rejimini qo'yib chiqish"
      - "Hamma yozuvni, jumladan to'lovlarni ham, `synchronous_commit = off` qilish"
      - "Standby sonini bittaga tushirib, hamma tranzaksiyaga bir xil kutish vaqtini berish"
      - "Default'da yengil rejim, muhim tranzaksiyalarda `SET LOCAL synchronous_commit`"
    answer: 3
    explain: "synchronous_commit istalgan vaqtda o'zgartiriladi va har tranzaksiyaning xatti-harakati commit paytidagi qiymatga bog'liq. Hujjat aynan shu naqshni tavsiya qiladi: muhim o'zgarishlar sinxron, qolgan 90 foiz esa kutmaydi. Buni rol yoki baza darajasidagi sozlama bilan ham qilish mumkin. Butun klasterda remote_apply qo'yish esa eng katta kechikishni hammaga yuklaydi."
task:
  title: "FIRST va ANY commit kutish vaqti"
  prompt: |
    Starter `standby_state` jadvalini (uch stsenariy, har birida uchta standby) va `commit_wait` view'ini yaratadi, lekin view noto'g'ri hisoblaydi. View'ni shunday yozing: har stsenariy uchun bitta qator va ustunlar:

    - `scenario`;
    - `first_wait_ms`: `synchronous_standby_names = 'FIRST 2 (s1, s2, s3)'` bo'lganda commit kutadigan vaqt;
    - `any_wait_ms`: `'ANY 2 (s1, s2, s3)'` bo'lganda commit kutadigan vaqt.

    Qoidalar: faqat ulangan (`connected`) va `state = 'streaming'` standby'lar nomzod. FIRST'da nomzodlar ichidan `priority` kichikroq (yuqoriroq) bo'lgan ikkitasi tanlanadi va commit ikkalasining ham tasdig'ini kutadi (ya'ni ularning `ack_ms` maksimumi). ANY'da commit istalgan ikki nomzod tasdig'ini kutadi (ya'ni `ack_ms` bo'yicha ikkinchi eng kichik qiymat). Nomzodlar ikkitadan kam bo'lsa commit tugamaydi: ikkala ustun ham NULL.
  lang: sql
  starter: |
    create table standby_state (
      scenario int,
      name text,
      priority int,
      connected boolean,
      state text,
      ack_ms int
    );
    insert into standby_state values
      (1, 's1', 1, true,  'streaming', 5),
      (1, 's2', 2, true,  'streaming', 40),
      (1, 's3', 3, true,  'streaming', 8),
      (2, 's1', 1, false, null,        null),
      (2, 's2', 2, true,  'streaming', 40),
      (2, 's3', 3, true,  'streaming', 8),
      (3, 's1', 1, false, null,        null),
      (3, 's2', 2, true,  'streaming', 40),
      (3, 's3', 3, true,  'catchup',   8);

    create view commit_wait as
    select scenario,
           max(ack_ms) as first_wait_ms,
           min(ack_ms) as any_wait_ms
    from standby_state
    group by scenario;

    select * from commit_wait order by scenario;
  solution: |
    create table standby_state (
      scenario int,
      name text,
      priority int,
      connected boolean,
      state text,
      ack_ms int
    );
    insert into standby_state values
      (1, 's1', 1, true,  'streaming', 5),
      (1, 's2', 2, true,  'streaming', 40),
      (1, 's3', 3, true,  'streaming', 8),
      (2, 's1', 1, false, null,        null),
      (2, 's2', 2, true,  'streaming', 40),
      (2, 's3', 3, true,  'streaming', 8),
      (3, 's1', 1, false, null,        null),
      (3, 's2', 2, true,  'streaming', 40),
      (3, 's3', 3, true,  'catchup',   8);

    create view commit_wait as
    with eligible as (
      select scenario, priority, ack_ms,
             row_number() over (partition by scenario order by priority) as by_priority,
             row_number() over (partition by scenario order by ack_ms) as by_ack,
             count(*) over (partition by scenario) as n
      from standby_state
      where connected and state = 'streaming'
    )
    select sc.scenario,
           (select max(e.ack_ms) from eligible e
             where e.scenario = sc.scenario and e.n >= 2 and e.by_priority <= 2) as first_wait_ms,
           (select max(e.ack_ms) from eligible e
             where e.scenario = sc.scenario and e.n >= 2 and e.by_ack <= 2) as any_wait_ms
    from (select distinct scenario from standby_state) sc;

    select * from commit_wait order by scenario;
  solutionNotes: |
    - Nomzodlarni avval filtrlang: `connected` va `state = 'streaming'`. `catchup`dagi standby sinxron bo'la olmaydi (hujjat: sinxron bo'lish uchun `streaming` holati kerak), uzilgan standby esa umuman ishtirok etmaydi.
    - FIRST: nomzodlar `priority` bo'yicha tartiblanadi, birinchi ikkitasi olinadi, commit ikkalasini ham kutadi, shuning uchun vaqt `max(ack_ms)`. ANY: commit eng tez ikkitani kutadi, shuning uchun vaqt ikkinchi eng kichik `ack_ms`, ya'ni eng tez ikkitaning maksimumi.
    - 1-stsenariyda FIRST sekin `s2` (40 ms) ni kutadi, ANY esa `s1` va `s3` bilan 8 ms'da tugaydi: quorum eng sekin standby'ning ta'sirini yo'qotadi. 2-stsenariyda `s1` uzilgan, shuning uchun FIRST va ANY bir xil ikki nomzod oladi.
    - 3-stsenariyda faqat bitta nomzod qoladi (`s3` hali catchup'da): ikkita tasdiq hech qachon kelmaydi. Real serverda bu muzlagan commit'lar, ya'ni `NULL` shunchaki ma'lumot yo'qligi emas, avariya.
    - Starter butun guruh bo'yicha `max` va `min` oladi, filtrni ham, priority va tartibni ham e'tiborsiz qoldiradi.
  checklist:
    - "view har stsenariy uchun bitta qator qaytaradi"
    - "Faqat `connected` va `streaming` standby'lar hisobga olinadi"
    - "FIRST: priority bo'yicha ikkitasi, vaqt ularning maksimumi"
    - "ANY: ikkinchi eng kichik ack_ms"
    - "Ikkitadan kam nomzodda ikkala qiymat NULL"
---

## Muammo

Asinxron standby bilan ishlayapsiz. Primary diski yo'qoldi, siz standby'ni promote qildingiz va ilova to'lovlar jadvalida oxirgi uch sekundlik commit'lar yo'qligini ko'rdi. Bu mijoz uchun "to'lov o'tdi, lekin tizimda yo'q" degani. Qaror tayyor: sinxron replikatsiya yoqiladi. Bir hafta o'tib boshqa xato: standby'ni texnik ishlar uchun o'chirdingiz va primary'dagi hamma yozuvlar bir lahzada muzlab qoldi. Uchinchi muammo: yozuv endi 2 millisekund o'rniga tarmoq aylanish vaqtiga teng qo'shimcha kutadi va ilova p99 kechikishi sezilarli o'sdi.

Sinxron replikatsiya yo'qotishdan himoya qiladi, lekin uning narxi kechikish va mavjudlik. Qaysi qarorni nega qabul qilayotganingizni bilish uchun mexanizmni ichidan ko'rish kerak.

## Asosiy g'oya

### Commit qayerda kutadi

Asinxron rejimda `COMMIT` lokal WAL flush'idan keyin qaytadi (77-darsda). Sinxron rejimda backend qo'shimcha bosqichni bajaradi: commit yozuvi LSN'i standby tasdiqlagunicha kutadi. Manba kodidagi izohga ko'ra bu bosqichda tranzaksiya clog'da belgilangan, lekin procarray'da hali "ishlayapti" ko'rinadi va qulflarni ushlab turadi. Ya'ni boshqa sessiyalar uning o'zgarishlarini ko'rmaydi va u bilan ziddiyatli qulflar kutadi. Hujjat ham shuni ta'kidlaydi: kutish resurs sarflamaydi, lekin qulflar ushlab turiladi, shuning uchun ehtiyotsiz ishlatish konkurentlikni ham yomonlashtiradi.

```mermaid
sequenceDiagram
    participant A as Ilova
    participant B as Backend (primary)
    participant W as walsender
    participant S as Standby
    A->>B: COMMIT
    B->>B: commit yozuvini lokal flush qiladi
    B->>B: navbatga turadi, qulflar ushlanadi
    W->>S: WAL oqimi
    S->>W: tasdiq: write / flush / replay LSN
    W->>B: kutayotgan backend'ni chiqaradi
    B->>A: COMMIT OK
```

Dizaynning muhim qismi: kutish mantig'i butunlay primary'da. Manba kodidagi izohga ko'ra, primary qaysi standby'larni kutishini o'zi belgilaydi, standby'lar tranzaksiyalarning chidamlilik talabidan bexabar. Standby faqat o'z LSN'larini yuboradi (82-dars), shuning uchun tranzaksiya bo'yicha qo'shimcha holat kerak emas. Faqat yozuv yozgan, tranzaksiya ID olgan commit'lar kutadi. Hujjatga ko'ra faqat o'qiydigan tranzaksiyalar, rollback va subtransaction commit'lari kutmaydi; ikki bosqichli commit'da esa prepare ham, commit ham kutadi. Uzoq ishlar (ma'lumot yuklash, indeks yaratish) faqat oxirgi commit'da kutadi.

### Kafolat darajalari

`synchronous_commit` kutish nuqtasini belgilaydi. `synchronous_standby_names` bo'sh bo'lsa (default) faqat `on` va `off` ma'noli; qolgan darajalar lokal `on` bilan bir xil. Ro'yxat bo'sh bo'lmasa:

| Daraja | Commit nimani kutadi | Standby PostgreSQL crash'dan keyin | Standby OS crash'dan keyin | Standby so'rovlari ko'radi |
| --- | --- | --- | --- | --- |
| `remote_write` | standby WAL'ni oldi va OS'ga yozdi | saqlanadi | yo'qolishi mumkin | yo'q |
| `on` (default) | standby WAL'ni diskka flush qildi | saqlanadi | saqlanadi | yo'q |
| `remote_apply` | standby WAL'ni qo'lladi (replay) | saqlanadi | saqlanadi | ha |
| `local` | faqat lokal flush | yo'q | yo'q | yo'q |
| `off` | hech narsa | yo'q | yo'q | yo'q |

Jadval hujjatdagi mos jadvalga tayanadi. Eng muhim hukm: `on` da ma'lumot faqat primary va barcha sinxron standby'lar saqlash qatlamida bir vaqtda buzilsagina yo'qoladi. `remote_apply` eng katta kechikish beradi, chunki replay'ni kutadi, lekin replikadan o'qishni sinxron standby'lar bo'yicha tutarli qiladi. `off` esa hujjatga ko'ra ma'lumot buzilishini keltirmaydi: crash'da yaqinda commit qilingan tranzaksiyalar yo'qolishi mumkin, lekin baza ular bekor qilingandek izchil qoladi (77-dars).

## Chuqurroq: qaysi standby sinxron va nima bo'ladi

### synchronous_standby_names

Parametr uch sintaksis qabul qiladi:

```ini
synchronous_standby_names = 'FIRST 2 (s1, s2, s3)'   # priority bo'yicha ikkitasi
synchronous_standby_names = 'ANY 2 (s1, s2, s3)'     # quorum: istalgan ikkitasi
synchronous_standby_names = 's1, s2'                 # eski shakl, FIRST 1 (s1, s2) bilan teng
```

`FIRST n` priority-based: ro'yxatda oldinroq turgan `n` ta ulangan standby sinxron bo'ladi, qolganlari potensial (`potential`). Sinxron standby uzilsa, uning o'rniga darhol keyingi priority'dagi standby chiqadi. `ANY n` quorum-based: ro'yxatdagi hamma standby nomzod va commit istalgan `n` tasi tasdiqlashi bilan davom etadi. Ro'yxatdagi nomlar `application_name` bilan solishtiriladi; solishtirish registrga befarq. Fizik standby uchun nom `primary_conninfo`da beriladi (default: `cluster_name`, u yo'q bo'lsa `walreceiver`). Logical replication subscriber ham sinxron standby bo'la oladi, uning nomi default'da subscription nomi (86-dars). `*` istalgan nomga mos keladi. Hujjat nomlar noyobligini tekshirmasligini ta'kidlaydi. `FIRST` va `ANY` so'zlari standby nomi bo'lsa, qo'shtirnoqqa olinadi.

Standby sinxron bo'la olishi uchun `streaming` holatida bo'lishi kerak: yangi ulangan standby avval `catchup`da yetib oladi va shu davrda sinxron emas. `pg_stat_replication`ning `sync_state` ustuni natijani ko'rsatadi: `sync`, `potential`, `quorum` yoki `async`; `sync_priority` esa faqat priority-based rejimda ma'noli. Cascading standby'lar (82-dars) sinxron bo'la olmaydi: primary pastdagi standby'larni bilmaydi.

### FIRST yoki ANY

Ikkala usul ham `n` ta tasdiqni kutadi, farqi kim tasdiqlashida. `FIRST` aniq nomlangan standby'larni kafolatlaydi: "Toshkentdagi replika har doim sinxron" kabi talab uchun mos, chunki priority tartibi sizning qo'lingizda. Lekin sinxron guruhdagi eng sekin standby butun commit tezligini belgilaydi: `FIRST 2` da commit ikkalasini ham kutadi. `ANY` esa "ma'lumot kamida `n` ta joyda bor" kafolatini beradi va qaysi joyda ekanini bildirmaydi. Shuning uchun tasodifiy sekinlashgan yoki vaqtincha uzilgan standby'lar commit'ga ta'sir qilmaydi; yo'qotish talabi "istalgan bitta server yoki bitta data center yo'qolsa ham ma'lumot saqlansin" bo'lsa, ANY aynan shu talabni ifodalaydi. Failover paytida ANY'ning bir nozik tomoni bor: sinxron standby'lar qaysi ekanini oldindan aytib bo'lmaydi, promote qilinadigan standby esa o'sha commit'ni olgan bo'lishi kerak. Primary yiqilganda uning `pg_stat_replication` view'i ham yo'q, shuning uchun failover vositasi nomzodni standby'larning o'zi qabul qilgan LSN'iga qarab tanlashi kerak (87-dars).

### Mavjudlik: kim yiqilsa nima bo'ladi

Bu qism sinxron replikatsiyaning eng xavfli joyi. Hujjatga ko'ra sinxron standby yiqilsa, kutayotgan commit'lar hech qachon tugamasligi mumkin. PostgreSQL asinxronga o'zi o'tmaydi: chunki aks holda kafolat sezdirmay yo'qolardi. Shuning uchun HA uchun ikki yo'l bor:

- `ANY` bilan zaxirali quorum: `ANY 1 (s1, s2, s3)` yoki `ANY 2 (s1, s2, s3)`. Bitta standby yiqilsa, qolganlari kafolatni saqlaydi. Quorum bonus ham beradi: eng sekin standby'ning kechikishi commit'ga ta'sir qilmaydi (laboratoriya mashqida shuni hisoblaymiz).
- `FIRST` va keyingi priority'dagi nomzodlar: yiqilgan standby o'rniga darhol keyingi chiqadi. Lekin ro'yxatda yetarli nomzod bo'lmasa, muzlash bo'ladi.

Agar yetarli standby saqlab bo'lmasa, sinxron standby'lar sonini kamaytirish (yoki parametrni bo'shatish) va reload qilish kerak. Primary restart bo'lsa, kutib turgan tranzaksiyalar recovery'dan keyin to'liq commit qilingan deb belgilanadi: standby'da ba'zilari ko'rinmasligi mumkin, lekin ilovaga muvaffaqiyat xabari faqat tasdiqdan keyin berilgan degan kafolat saqlanadi. Backup olish uchun `pg_backup_start`/`pg_backup_stop` chaqiriladigan sessiyada `synchronous_commit = off` qo'yish kerak, aks holda ular standby paydo bo'lishini abadiy kutadi (79-dars).

### Kutishni to'xtatish

Foydalanuvchi so'rovni bekor qilsa yoki server to'xtatilsa (fast shutdown), kutish to'xtaydi. Tranzaksiya lokal commit bo'lib qoladi va server ogohlantiradi: u standby'ga yetmagan bo'lishi mumkin. Bu rollback emas. Server to'xtatilganda replikatsiya yoqiq bo'lsa, primary hamma WAL ulangan standby'larga uzatilmaguncha to'liq o'chmaydi; PostgreSQL 19'da bu kutishni `wal_sender_shutdown_timeout` bilan cheklash mumkin (82-dars).

### Narxni boshqarish

Minimal qo'shimcha kutish primary va standby orasidagi aylanish vaqti (round-trip). Tarmoq o'tkazuvchanligi WAL hosil bo'lish tezligidan yuqori bo'lishi kerak. Eng muhim vosita: `synchronous_commit` har tranzaksiya, rol, baza yoki sessiya darajasida o'zgartiriladi, tranzaksiya xatti-harakati commit paytidagi qiymatga bog'liq. Hujjat misoli: o'zgarishlarning 10 foizi muhim (mijoz ma'lumotlari), 90 foizi kam muhim (chat); birinchisi sinxron, ikkinchisi kutmasin.

```sql
-- default: sinxron; chat xabarlari uchun kutishni o'chirish
begin;
set local synchronous_commit = 'off';
insert into chat_messages (room_id, body) values (42, 'salom');
commit;
```

PostgreSQL 19'da yana bir yo'l bor: `remote_apply` o'rniga asinxron replikada `WAIT FOR LSN` bilan read-your-writes (82-dars). U faqat o'qishni kutadi, hamma commit'ni emas.

## Misol: sozlamalar va per-transaction boshqaruv

Laboratoriyada standby ham, walsender ham yo'q, lekin sozlamalarning o'zi ishlaydi. Avval `synchronous_commit` qiymatlari va default'lar.

```pg run
select name, setting, enumvals, context, boot_val
from pg_settings
where name in ('synchronous_commit', 'synchronous_standby_names');
```

```text
 name                      | setting | enumvals                                 | context | boot_val
---------------------------+---------+------------------------------------------+---------+----------
 synchronous_commit        | on      | {local,remote_write,remote_apply,on,off} | user    | on
 synchronous_standby_names |         | NULL                                     | sighup  |
(2 rows)
```

`synchronous_commit` ning mumkin qiymatlari hujjatdagi besh daraja, default `on`, context `user`: sessiya o'zi o'zgartiradi. `synchronous_standby_names` default'da bo'sh va `sighup`: reload bilan o'zgaradi, restart shart emas. Ro'yxat bo'sh bo'lgani uchun bu server sinxron replikatsiyasiz ishlaydi: hujjatga ko'ra hamma `non-off` daraja lokal flush'ga tushadi.

Endi tranzaksiya darajasida boshqaruv: `SET LOCAL` faqat joriy tranzaksiya uchun amal qiladi.

```pg run
begin;
set local synchronous_commit = 'off';
show synchronous_commit;
commit;

show synchronous_commit;

set synchronous_commit = 'remote_apply';
show synchronous_commit;
reset synchronous_commit;

show synchronous_commit;
```

```text
 synchronous_commit
--------------------
 off
(1 row)

 synchronous_commit
--------------------
 on
(1 row)

 synchronous_commit
--------------------
 remote_apply
(1 row)

 synchronous_commit
--------------------
 on
(1 row)
```

Birinchi `show` tranzaksiya ichida `off` beradi; `commit`dan keyin sozlama o'z qiymatiga (`on`) qaytadi, chunki `SET LOCAL` shu tranzaksiyaga bog'liq edi. `SET` (LOCAL'siz) esa sessiya oxirigacha qoladi va `reset` uni default'ga qaytaradi. Noto'g'ri qiymat aniq xato beradi:

```pg run
set synchronous_commit = 'bogus';
```

```text
ERROR: invalid value for parameter "synchronous_commit": "bogus"
HINT: Available values: local, remote_write, remote_apply, on, off.
```

Xato mumkin qiymatlarni sanab beradi. Bu bosqichda sinxron standby bor yoki yo'qligi ahamiyatsiz: parametr o'zi doim tekshiriladi.

### Mashq: FIRST va ANY commit kutish vaqti

Starter uch stsenariyni beradi. 1: hamma standby sog'lom, 2: `s1` uzilgan, 3: `s1` uzilgan va `s3` hali catchup'da. `commit_wait` view'i hozir butun guruh bo'yicha `max` va `min` oladi. Uni hujjatdagi qoidalar bilan yozing.

```pg run
create table standby_state (
  scenario int,
  name text,
  priority int,
  connected boolean,
  state text,
  ack_ms int
);
insert into standby_state values
  (1, 's1', 1, true,  'streaming', 5),
  (1, 's2', 2, true,  'streaming', 40),
  (1, 's3', 3, true,  'streaming', 8),
  (2, 's1', 1, false, null,        null),
  (2, 's2', 2, true,  'streaming', 40),
  (2, 's3', 3, true,  'streaming', 8),
  (3, 's1', 1, false, null,        null),
  (3, 's2', 2, true,  'streaming', 40),
  (3, 's3', 3, true,  'catchup',   8);

create view commit_wait as
select scenario,
       max(ack_ms) as first_wait_ms,
       min(ack_ms) as any_wait_ms
from standby_state
group by scenario;

select * from commit_wait order by scenario;
```

```pg test
select 'commit_wait view har stsenariy uchun bitta qator beradi' as test,
       (select count(*) from commit_wait) = 3 and (select count(distinct scenario) from commit_wait) = 3 as ok;
select '1-stsenariy: FIRST 40 ms' as test,
       (select first_wait_ms from commit_wait where scenario = 1) = 40 as ok;
select '1-stsenariy: ANY 8 ms' as test,
       (select any_wait_ms from commit_wait where scenario = 1) = 8 as ok;
select '2-stsenariy: FIRST 40 ms va ANY 40 ms' as test,
       (select first_wait_ms = 40 and any_wait_ms = 40 from commit_wait where scenario = 2) as ok;
select '3-stsenariy: ikkala qiymat NULL' as test,
       (select first_wait_ms is null and any_wait_ms is null from commit_wait where scenario = 3) as ok;
```

## Qachon qo'llamaslik kerak

- Bitta standby bilan `on` darajasidagi sinxron replikatsiya mavjudlikni kamaytiradi: standby yiqilsa primary muzlaydi. Haqiqiy HA uchun kamida uchta server va `ANY 1` yoki `ANY 2` kerak, aks holda sinxron rejim "xavfsizlik" emas, yangi yagona nuqta.
- Sinxron replikatsiya backup emas va xato `DELETE`dan himoya qilmaydi: u ham standby'ga o'tadi (78 va 79-darslar).
- Yuqori latency'li bog'lanishda (turli mintaqalar) har commit tarmoq aylanish vaqtiga teng qo'shimcha kutadi. Bunday joyda sinxron replikatsiyani faqat muhim tranzaksiyalarga qo'llash kerak yoki asinxronda qolib, yo'qotish oynasini qabul qilish.
- `remote_apply`ni "replikadan o'qish har doim yangi" deb o'ylamang: u faqat sinxron standby'lar uchun; boshqa replikalar eski ma'lumot beradi. Load balancer so'rovni ixtiyoriy replikaga yuborsa, tutarlilik buziladi.
- Sinxron rejim yo'qotishni nolga tushirmaydi: primary va sinxron standby saqlash qatlamida bir vaqtda buzilsa ma'lumot yo'qoladi. Yana `remote_write` OS crash'dan himoya qilmaydi.
- Cascading va logical replication uchun sozlamalar alohida mantiqqa ega: kaskadda sinxron sozlamalar ta'sir qilmaydi.

## Production'da

- `pg_stat_replication`: har standby uchun `state`, `sync_state` va `sync_priority`. `sync_state = 'sync'` yoki `quorum` standby'lar soni `num_sync`dan kam bo'lsa, commit'lar muzlashi mumkin: bu ogohlantirish.
- `pg_stat_activity`: `wait_event_type = 'IPC'` va `wait_event = 'SyncRep'` bilan kutayotgan backend'lar (69-darsda wait event'lar) soni oshsa, standby tasdig'i kechikyapti yoki umuman kelmayapti.
- `pg_stat_replication.write_lag`, `flush_lag`, `replay_lag`: hujjatga ko'ra ular har `synchronous_commit` darajasi qo'shgan kechikishni o'lchaydi. `remote_write` qo'shimcha kechikishi `write_lag`, `on` ning `flush_lag`, `remote_apply` ning `replay_lag`.
- `application_name`ni har standby uchun noyob qilib `primary_conninfo`ga yozing va `synchronous_standby_names`dagi nom bilan solishtiring: eng keng tarqalgan xato nom mos kelmasligi.
- Standby'ni qasddan o'chirishdan oldin sinxron guruhda yetarli nomzod qolishini tekshiring; kerak bo'lsa `synchronous_standby_names`ni avval o'zgartirib reload qiling.
- Muhim yozuvlar uchun `SET LOCAL synchronous_commit` naqshini ilova darajasida qo'llang va kod ko'rib chiqishida qaysi tranzaksiyalar kutishini belgilang.

## Xulosa

- Sinxron rejimda commit yozuvi standby tasdiqlagunicha backend kutadi; bu vaqtda tranzaksiya boshqalarga ko'rinmaydi va qulflarni ushlab turadi. Kutish mantig'i faqat primary'da.
- `remote_write`, `on`, `remote_apply` kutish nuqtasini siljitadi: OS'ga yozish, diskka flush, replay. `remote_apply` o'qishni sinxron standby'larda tutarli qiladi va eng qimmat.
- `FIRST n` priority bo'yicha, `ANY n` quorum bilan ishlaydi; standby nomi `application_name`, uning holati `streaming` bo'lishi shart.
- Sinxron standby yiqilsa, PostgreSQL o'zi asinxronga o'tmaydi va commit'lar muzlashi mumkin. Zaxirali quorum yoki sozlamani o'zgartirib reload shart.
- `synchronous_commit` tranzaksiya darajasida boshqariladi: muhim yozuvlarga sinxron, qolganlarga kutishsiz.
- Keyingi dars: hot standby'da so'rovlar va WAL replay to'qnashadi, buni `hot_standby_feedback` va kechikish parametrlari boshqaradi.
