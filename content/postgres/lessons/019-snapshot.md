---
n: 19
slug: snapshot
title: "Snapshot: xmin, xmax, xip va pg_current_snapshot"
summary: "Snapshot bazaning bir lahzadagi ko'rinishini xid'lar ro'yxati bilan beradi: xmin (eng eski ishlayotgan), xmax (oxirgi tugagandan keyingisi) va xip (ishlayotganlar). Hech qanday ma'lumot nusxalanmaydi. GetSnapshotData uni qanday quradi, nega o'z xid'i xip'da yo'q, Read Committed buyruq boshida, Repeatable Read tranzaksiya boshida olishi, VOLATILE va STABLE funksiyalar farqi, backend_xmin va VACUUM gorizonti. pg_snapshot matni, pg_visible_in_snapshot va pg_export_snapshot laboratoriyada."
duration: 55
sources:
  - id: src-transam
    note: "transam README 'Interlocking Transaction Begin, Transaction End, and Snapshots': xmax = latestCompletedXid + 1, commit va snapshot olish ProcArrayLock orqali ketma-ketlashtiriladi, har backend o'z snapshot xmin'ini e'lon qiladi (MyProc->xmin), v14 dan beri GetSnapshotData aniq oldest xmin hisoblamaydi"
  - id: pg-mvcc
    note: "Concurrency Control bobi: Read Committed har buyruq boshida, Repeatable Read tranzaksiyaning birinchi buyrug'ida snapshot oladi; Read Committed'da bitta buyruq ichida ham nomuvofiqlik mumkin"
  - id: pg-xid
    note: "'Transactions and Identifiers': xid8 funksiyalari (pg_current_snapshot va hamkasblari xid8 qaytaradi) va subxid'larning ota xid bilan bog'lanishi; pg_snapshot matn ko'rinishi va komponentlari 'System Information Functions' hujjatida (xmin:xmax:xip_list)"
  - id: suzuki
    note: "Concurrency Control bobi (5-bob): transaction snapshot va ko'rinish qoidalari tushuntirilishi; bu darsdagi har bir fakt 19 hujjati va manba kodi bilan qayta tekshirilgan"
quiz:
  - q: "Snapshot 102:110:102,105 ko'rinishida. Quyidagi xid'lardan qaysi biri bu snapshot uchun 'tugagan' hisoblanadi (commit bo'lgan bo'lsa tuple'lari ko'rinadi)?"
    options:
      - "105: u xmin va xmax orasida"
      - "110: u xmax'ga teng, ya'ni oxirgi hisobga olingan xid"
      - "103: u xmin va xmax orasida va xip ro'yxatida yo'q"
      - "102: u ro'yxatda, shuning uchun tugagan"
    answer: 2
    explain: "Qoida: xid < xmin tugagan; xid >= xmax tugamagan (ko'rinmaydi); xmin <= xid < xmax bo'lsa, xip ro'yxatida bo'lsa ishlayotgan, bo'lmasa tugagan. 102 va 105 xip'da, ya'ni snapshot olingan paytda ishlayotgan edi; keyin commit bo'lsa ham ular ko'rinmaydi. 110 xmax'ga teng, demak 'ko'rinmaydi'."
  - q: "Read Committed tranzaksiyada ikki ketma-ket SELECT bor, ular orasida boshqa sessiya commit qildi. Ikkinchi SELECT nimani ko'radi va nega?"
    options:
      - "Eski holatni: snapshot tranzaksiya boshida olinib, oxirigacha saqlanadi"
      - "Eski holatni: boshqa sessiya o'zgarishi Read Committed'da ko'rinmaydi"
      - "O'zgarishni ko'radi: har buyruqqa yangi snapshot olinadi"
      - "Eski holatni: yangilik o'z tranzaksiyasi COMMIT bo'lgach ko'rinadi"
    answer: 2
    explain: "GetTransactionSnapshot: Read Committed'da har buyruq GetSnapshotData bilan yangi snapshot oladi. Repeatable Read va Serializable esa birinchi snapshot'ni tranzaksiya oxirigacha saqlaydi. Shuning uchun Read Committed'da ikki SELECT turli natija berishi mumkin (nonrepeatable read, 21-darsda)."
  - q: "Nega backend o'z xid'ini snapshot'ning xip ro'yxatiga qo'shmaydi, lekin xmin hisobiga qo'shadi?"
    options:
      - "Bu kichik xato: o'z xid'i xip'da yo'qligi natijaga ta'sir qilmagani uchun qolib ketgan"
      - "O'z o'zgarishlari alohida hal qilinadi, gorizont esa bu xid'ni hisobga olishi kerak"
      - "O'z xid'i snapshot'ning xmax'idan katta bo'ladi, shuning uchun xip'ga yozish shart emas"
      - "xip boshqa bazalardagi xid'larni saqlaydi, o'z bazasidagilar xmin orqali hisoblanadi"
    answer: 1
    explain: "procarray.c: 'We don't include our own XIDs in the snapshot', lekin xmin hisobiga o'z xid'i kiradi (laboratoriyada 663:663: ko'rinadi: xmin o'z xid'ing, xip bo'sh). O'z qatorlarini esa HeapTupleSatisfiesMVCC TransactionIdIsCurrentTransactionId va command id (cmin) bilan hal qiladi (20-darsda)."
  - q: "Bitta Repeatable Read tranzaksiya 3 soat ochiq turibdi, hech narsa yozmayapti. Production'da bu nimaga olib keladi?"
    options:
      - "Hech narsaga: o'qiydigan tranzaksiya lock olmaydi va hech kimga xalaqit bermaydi"
      - "U o'qigan jadvallarda ACCESS EXCLUSIVE lock turib qoladi va yozuvlar kutib qoladi"
      - "Uning uzoq turgan snapshot'i pg_xact'ni to'ldirib, yangi xid berishni to'xtatadi"
      - "Uning snapshot'i xmin gorizontini ushlaydi: VACUUM tozalay olmaydi, bloat o'sadi"
    answer: 3
    explain: "Har backend o'z snapshot xmin'ini e'lon qiladi, ComputeXidHorizons ularning minimumini oladi va VACUUM faqat shu gorizontdan eski o'lik tuple'larni olib tashlaydi. O'qish tranzaksiyasi qulf ushlamaydi, lekin gorizontni ushlaydi (28-darsda monitoring)."
  - q: "select bump(), cnt_stable(), cnt_volatile() bitta buyruqda ishlaydi: bump() qator qo'shadi, qolgan ikkitasi count(*) qaytaradi. cnt_stable 0, cnt_volatile 1 chiqdi. Nega?"
    options:
      - "STABLE chaqiruvchi buyruqning snapshot'ini, VOLATILE esa har so'rovda yangisini ishlatadi"
      - "STABLE funksiya oldingi chaqiruvdan keshlangan natijani qaytaradi, VOLATILE qayta hisoblaydi"
      - "VOLATILE funksiya bump() dan boshqa tranzaksiyada ishlaydi va commit qilingan qatorni ko'radi"
      - "Bu PostgreSQL xatosi: bitta buyruqdagi ikkala count(*) bir xil natija berishi shart edi"
    answer: 0
    explain: "Hujjat (xfunc): STABLE va IMMUTABLE funksiyalar chaqiruvchi so'rov snapshot'idan, VOLATILE esa har ichki so'rov boshida yangi snapshot'dan foydalanadi. Yangi snapshot yangi command id (curcid) bilan olinadi, shuning uchun bump() ning o'z tranzaksiyasidagi yozuvi ko'rinadi. Read Committed'da VOLATILE funksiya boshqa sessiyalarning buyruq o'rtasida commit qilganlarini ham ko'radi."
  - q: "pg_dump -j 4 to'rt parallel ulanishdan bir xil, izchil holatni qanday o'qiydi?"
    options:
      - "Butun bazaga ACCESS EXCLUSIVE lock qo'yadi, shunda ishchilar o'qiyotganda hech narsa o'zgarmaydi"
      - "Boshqaruvchi sessiya snapshot'ini eksport qiladi, ishchi sessiyalar esa uni import qiladi"
      - "Har ishchi o'z snapshot'ini oladi, pg_dump esa natijalardagi farqni keyin birlashtiradi"
      - "PostgreSQL bir klientdan ochilgan ulanishlarning snapshot'larini avtomatik tenglashtiradi"
    answer: 1
    explain: "Snapshot faqat xid ro'yxati bo'lgani uchun uni matn identifikatori bilan boshqa tranzaksiyaga berish mumkin. Eksport qiluvchi tranzaksiya tugaguncha snapshot import uchun mavjud. Import qilayotgan tranzaksiya Repeatable Read yoki Serializable bo'lishi va snapshot'ni birinchi buyrug'ida o'rnatishi kerak."
  - q: "Snapshot olingan paytda 'xmax' qanday hisoblanadi va uni 'keyingi beriladigan xid' deb o'ylash nega xato?"
    options:
      - "latestCompletedXid + 1: undan katta xid berilgan bo'lishi mumkin"
      - "Keyingi beriladigan xid (nextXid): undan yuqori xid hali hech kimda yo'q"
      - "Ishlayotgan eng katta xid: u snapshot'ga ko'rinadigan oxirgi chegara"
      - "xmin + 1: xmin'dan katta xid'lar snapshot uchun tugamagan sanaladi"
    answer: 0
    explain: "README: xmax doim latestCompletedXid + 1 (oxirgi tugagan xid'dan keyingisi). Undan yuqori xid'lar snapshot uchun tugamagan, ular allaqachon xid olgan va ishlayotgan bo'lishi mumkin. Kichikroqlari esa xip ro'yxatidan topiladi. Faqat 'keyingi beriladigan xid' tushunchasi bilan bu qoidalarni tushuntirib bo'lmaydi."
task:
  title: "Snapshot qoidasini SQL bilan yozish"
  prompt: |
    `snap` jadvalida bitta snapshot (`102:110:102,105,108`), `xact_log` jadvalida esa 95 dan 112 gacha bo'lgan xid'lar va ularning yakuniy natijasi (`committed`: commit bo'lgan yoki rollback qilingan) turibdi. `xact_log` snapshot'dan keyingi yakuniy holatni ko'rsatadi: masalan 102 va 105 snapshot'dan keyin commit bo'lgan.

    `answer` view'si har xid uchun `state` ustunini hisoblashi kerak:

    - `running`: xid snapshot olingan paytda hali tugamagan (xmax'dan katta yoki teng yoki xip ichida);
    - `visible`: xid snapshot'dan oldin tugagan va commit bo'lgan;
    - `aborted`: xid snapshot'dan oldin tugagan, lekin rollback qilingan.

    Boshlang'ich view faqat `xid < xmax` ni tekshiradi va xip ro'yxatini unutgan. Uni to'g'rilang (`pg_snapshot_xmin`, `pg_snapshot_xmax`, `pg_snapshot_xip` yoki `pg_visible_in_snapshot` dan foydalaning). Tekshiruv view natijasini aniq xid'lar bo'yicha solishtiradi.
  lang: sql
  starter: |
    create table snap as select '102:110:102,105,108'::pg_snapshot as s;
    create table xact_log (xid xid8 primary key, committed boolean not null);
    insert into xact_log
    select x::text::xid8, x not in (99, 103, 107)
    from generate_series(95, 112) as x;

    create view answer as
    select l.xid::text::bigint as xid,
           case when l.xid >= pg_snapshot_xmax(s.s) then 'running'
                when l.committed then 'visible'
                else 'aborted' end as state
    from xact_log l, snap s;

    select state, count(*) from answer group by state order by state;
  solution: |
    create table snap as select '102:110:102,105,108'::pg_snapshot as s;
    create table xact_log (xid xid8 primary key, committed boolean not null);
    insert into xact_log
    select x::text::xid8, x not in (99, 103, 107)
    from generate_series(95, 112) as x;

    create view answer as
    select l.xid::text::bigint as xid,
           case when not pg_visible_in_snapshot(l.xid, s.s) then 'running'
                when l.committed then 'visible'
                else 'aborted' end as state
    from xact_log l, snap s;

    select state, count(*) from answer group by state order by state;
  solutionNotes: |
    - `pg_visible_in_snapshot(xid, snapshot)` aynan "xid snapshot olinishidan oldin tugaganmi" degan savolga javob beradi: `xid < xmin` bo'lsa `true`, `xid >= xmax` bo'lsa `false`, oraliqda esa `xip` ro'yxatida bo'lmasa `true`. Funksiya xid commit bo'lgan-bo'lmaganini aytmaydi: bu `pg_xact` dan, bizda `xact_log.committed` dan keladi.
    - Tartib muhim: avval "tugaganmi" (snapshot), keyin "commit bo'lganmi" (log). 102, 105 va 108 `xact_log` da commit bo'lgan, lekin snapshot olinganda ishlayotgan edi, shuning uchun `running`. Snapshot o'tmishni "muzlatadi": keyingi commit uni o'zgartirmaydi.
    - 103 va 107 xip'da yo'q va rollback qilingan: `aborted`. 99 esa `xmin` dan kichik va rollback qilingan: u ham `aborted`, "xmin'dan kichik hamma xid commit bo'lgan" degan taxmin xato bo'lar edi.
    - Xuddi shu ikki bosqichli tekshiruvni `HeapTupleSatisfiesMVCC` har tuple uchun bajaradi: `XidInMVCCSnapshot` snapshot bilan, keyin `TransactionIdDidCommit` pg_xact bilan (20-darsda).
  checklist:
    - "view har xid uchun running, visible yoki aborted qaytaradi"
    - "xip ichidagi xid'lar (102, 105, 108) running, commit bo'lgan bo'lsa ham"
    - "xmax dan katta yoki teng xid'lar (110, 111, 112) running"
    - "xmin'dan kichik rollback qilingan xid (99) aborted"
---

## Muammo

Hisobot servisi bitta tranzaksiyada ikki so'rov bajaradi: avval buyurtmalar umumiy summasi, keyin shu buyurtmalarning mijoz bo'yicha taqsimoti. Oraliqda to'lov servisi yangi buyurtmalarni commit qilgan va ikki raqam bir-biriga mos kelmaydi. Boshqa jamoada boshqa savol: `pg_dump` bir necha soat ishlaydi, shu vaqtda ilova yozishda davom etadi, lekin dump butun bazaning bir lahzadagi nusxasi bo'lib chiqadi. Qanday qilib bir lahzaga erishadi, hamma yozuvchilarni to'xtatmasdan?

Uchinchi holat: Repeatable Read'da ochilgan, hech narsa yozmaydigan tranzaksiya uch soat "idle in transaction" turibdi va shu vaqt ichida jadvallar bloat qila boshladi.

Hammasining javobi snapshot. U ma'lumotning nusxasi emas va qulf ham emas: faqat "qaysi tranzaksiyalar shu lahzada tugagan edi" degan kichik ro'yxat. Qaysi tuple ko'rinishi uni hal qiluvchi qoida esa 20-darsda. Bu dars snapshot nimadan iborat, qachon va qanday olinadi, qanday kuzatiladi degan savollarga javob beradi.

## Asosiy g'oya

### Uchta son: xmin, xmax, xip

Snapshot uchta narsadan iborat va matn ko'rinishi `xmin:xmax:xip_list`:

| Komponent | Ma'no |
|---|---|
| `xmin` | Snapshot olinganda hali ishlayotgan eng eski xid. Undan kichik xid'larning hammasi tugagan (commit yoki rollback) |
| `xmax` | Oxirgi tugagan xid'dan keyingi son. Unga teng yoki katta xid'lar snapshot uchun tugamagan va ko'rinmaydi |
| `xip` | `xmin <= xid < xmax` oralig'ida ishlayotgan (in progress) xid'lar ro'yxati |

Misol: tranzaksiya 100 va 101 ishlayapti, 102 commit qilib bo'lgan, 103 hozirgina xid olgan. Snapshot `100:103:100,101`. Hamma xid uchun qoida:

| xid | Holat | Snapshot nuqtai nazaridan |
|---|---|---|
| 99 | oldin tugagan | `xmin` dan kichik: tugagan |
| 100, 101 | ishlayapti | `xip` da: tugamagan, ko'rinmaydi |
| 102 | commit bo'lgan | oraliqda va `xip` da yo'q: tugagan |
| 103 | endi boshlandi | `xmax` ga teng: tugamagan, ko'rinmaydi |

Bu qoida faqat "tugaganmi" savoliga javob beradi. Tugagan xid commit bo'lganmi yoki rollback qilinganmi, buni pg_xact aytadi (18-dars): `xmin` dan kichik xid ham aborted bo'lishi mumkin. Ko'rinish ikki bosqichli: avval snapshot ("tugaganmi"), keyin pg_xact ("commit bo'ldimi").

```mermaid
flowchart LR
    A["xid xmin'dan kichik: tugagan, natijani pg_xact aytadi"] --> B["xmin va xmax oralig'i: xip'da bo'lsa ishlayapti, bo'lmasa tugagan"]
    B --> C["xid xmax'ga teng yoki katta: tugamagan, ko'rinmaydi"]
```

### Snapshot qanday quriladi

`GetSnapshotData` ProcArray'ni (hamma backend'ning xid'lari massivi) o'qib snapshot yasaydi:

- `xmax` = `latestCompletedXid + 1`: README bo'yicha bu qiymat ProcArray bilan birga yangilanadi, shuning uchun u "keyingi beriladigan xid" emas: undan katta xid'lar allaqachon berilgan va ishlayotgan bo'lishi mumkin, ular baribir "tugamagan".
- `xip` = ProcArray'dagi ishlayotgan yuqori darajali xid'lar (`xmax` dan kichiklari). Lazy VACUUM jarayonlari kiritilmaydi. Subtransaction xid'lari alohida `subxip` massivida (`pg_current_snapshot()` ularni ko'rsatmaydi).
- O'z xid'i `xip` ga kiritilmaydi, lekin `xmin` hisobiga kiradi (laboratoriyada ko'ramiz).
- `xmin` = ishlayotgan xid'larning eng kichigi (yo'q bo'lsa `xmax`).

Ketma-ketlik uchun muhim qoida: commit ProcArray'dan chiqishi uchun `ProcArrayLock` ni exclusive olishi kerak, snapshot esa uni shared olib quriladi. Shunday qilib snapshot olish paytida hech bir tranzaksiya "ishlayotganlar" to'plamidan chiqib keta olmaydi. Bu kafolat beradi: snapshot A tranzaksiya X ni commit deb ko'rsa va X ning snapshot'lari Y ni commit deb ko'rgan bo'lsa, A ham Y ni commit deb ko'radi. Shuning uchun snapshot ichida "yarim commit" holati bo'lmaydi.

### Snapshot qachon olinadi

| Daraja | Qachon |
|---|---|
| Read Committed | Har buyruq (va VOLATILE funksiyadagi har ichki so'rov) boshida yangi snapshot |
| Repeatable Read, Serializable | Tranzaksiyaning birinchi buyrug'ida (BEGIN o'zi emas, birinchi `SELECT`/`INSERT`...) olinadi va tranzaksiya oxirigacha saqlanadi |

Manba kodi (`GetTransactionSnapshot`) buni to'g'ridan-to'g'ri ko'rsatadi: transaction-snapshot rejimida birinchi snapshot nusxalanib saqlanadi va keyingi chaqiruvlarda qaytariladi, aks holda har chaqiruv `GetSnapshotData` ni qayta ishga tushiradi. Qolgan darajalar tafsilotlari 21-23-darslarda.

Snapshot ichida yana bir komponent bor: `curcid`, ya'ni tranzaksiyaning o'z buyruqlarini ajratadigan command id. Tranzaksiya ichidagi har keyingi buyruq command id'ni oshiradi va snapshot'ga "mening buyruqlarimdan qaysi biri ko'rinadi" degan ma'lumotni qo'shadi.

## Chuqurroq: gorizont, subtransaction'lar va narxi

### backend_xmin va VACUUM gorizonti

Har backend o'z snapshot'ining `xmin` ini umumiy xotirada e'lon qiladi (`MyProc->xmin`). `ComputeXidHorizons` hamma e'lon qilingan xmin'lar va faol xid'larning minimumini oladi. VACUUM faqat shu gorizontdan oldin o'chirilgan tuple'larni (hech bir snapshot ko'rmaydi) tozalay oladi. Shu qiymat `pg_stat_activity.backend_xmin` (hujjatda "joriy backend'ning xmin gorizonti") da ko'rinadi, `backend_xid` esa backend'ning o'z xid'i (bo'lsa). Uzoq ochiq Repeatable Read tranzaksiya, "idle in transaction" sessiya, replikatsiya slot'i va hot standby feedback gorizontni orqada ushlab turadi (28-darsda).

README yana bir narsani aytadi: v14 gacha `GetSnapshotData` aniq oldest xmin hisoblagan, endi esa faqat yuqori va quyi chegaralarni yangilaydi (backend'larning xmin'i xid'idan ko'ra tez-tez o'zgaradi va ularni o'qish keraksiz kesh to'qnashuvi yaratadi). Bunga tayanadigan `GlobalVisTest*` funksiyalari kerak bo'lsa aniq hisobga o'tadi.

### Subtransaction va overflow

Snapshot'ning `subxip` massivi ochiq subxid'larni saqlaydi, lekin har backend uchun faqat 64 tagacha xid ProcArray'da keshlanadi (17-darsdagi chegara). Bundan oshsa snapshot `suboverflowed` bo'ladi: endi xid snapshot'da bormi degan savol uchun `XidInMVCCSnapshot` xid'ni `pg_subtrans` orqali yuqori darajali ota xid'ga aylantirishi kerak, ya'ni xotira o'rniga disk keshiga murojaat. Shuning uchun `pg_current_snapshot()` va `pg_visible_in_snapshot()` subxid'lar uchun to'g'ri javob bermaydi, hujjat buni alohida ogohlantiradi (25-darsda).

### Snapshot nusxalash va eksport

Snapshot kichik struktura (uch son va ikki massiv), shuning uchun uni nusxalash va boshqa tranzaksiyaga berish mumkin. `pg_export_snapshot()` joriy snapshot'ni saqlab, matn identifikatorini qaytaradi; boshqa sessiya Repeatable Read yoki Serializable tranzaksiyaning birinchi buyrug'i sifatida `SET TRANSACTION SNAPSHOT '...'` bilan uni qabul qiladi. Eksport qiluvchi tranzaksiya tugagach identifikator yaroqsiz. `pg_dump -j` shu mexanizm bilan parallel ishchilarga bir xil holatni beradi.

`GetSnapshotDataReuse` esa tranzaksiyalar tugagan sonini hisoblaydigan umumiy hisoblagich o'zgarmasa, avval qurilgan snapshot'ni qayta ishlatadi: hech kim tugamagan bo'lsa, yangi snapshot avvalgisiga teng bo'ladi va ProcArray qayta o'qilmaydi.

## Misol: snapshot'ni laboratoriyada ko'rish

Birinchi blok haqiqiy snapshot'larni ko'rsatadi. Har autocommit yozuv buyrug'i o'z xid'ini oladi, shuning uchun keyingi snapshot'da `xmax` oshadi. `pg_visible_in_snapshot` esa snapshot'ni o'tmish haqidagi qotib qolgan fakt sifatida ko'rsatadi.

```pg run
create table t (id int);
create temp table snaps (label text, s pg_snapshot);

insert into snaps select 'oldin', pg_current_snapshot();
insert into t values (1);
insert into snaps select 'keyin', pg_current_snapshot();

select label, s as snapshot, pg_snapshot_xmin(s) as xmin, pg_snapshot_xmax(s) as xmax
from snaps order by label desc;

select xmin::text::bigint as row_xid from t;

select s.label,
       pg_visible_in_snapshot(t.xmin::text::xid8, s.s) as row_xid_completed
from snaps s, t
order by s.label desc;
```

```text
 label | snapshot | xmin | xmax
-------+----------+------+------
 oldin | 664:664: | 664  | 664
 keyin | 666:666: | 666  | 666
(2 rows)

 row_xid
---------
 665
(1 row)

 label | row_xid_completed
-------+-------------------
 oldin | f
 keyin | t
(2 rows)
```

Ikkala snapshot'da `xip` bo'sh: laboratoriyada boshqa tranzaksiya yo'q, shuning uchun `xmin` va `xmax` teng va hech kim "ishlayotgan" emas. `oldin` snapshot `INSERT INTO t` dan oldin olingan: unda `xmax` 664, qator esa 665 xid bilan yozilgan, ya'ni `xmax` dan katta, "tugamagan". `keyin` snapshot'da `xmin` 666: 665 undan kichik, demak tugagan. Shu sababli bir xil xid ikki snapshot'da turlicha: `oldin` uchun `f`, `keyin` uchun `t`. Snapshot o'tmishni qotirib qo'yadi, keyingi commit uni o'zgartirmaydi.

Ikkinchi blok qoidani to'g'ridan-to'g'ri sinaydi. Biz snapshot'ni qo'lda yozamiz (`xmin:xmax:xip_list`) va har xid qaysi qoidaga tushishini ko'ramiz.

```pg run
select x as xid,
       case when x < pg_snapshot_xmin(s) then 'xmin dan kichik'
            when x >= pg_snapshot_xmax(s) then 'xmax ga teng yoki katta'
            when x in (select pg_snapshot_xip(s)) then 'xip ichida'
            else 'oraliqda, xip da yo''q' end as qoida,
       pg_visible_in_snapshot(x, s) as tugagan
from unnest(array['5', '10', '12', '13', '14', '19', '20', '25']::xid8[]) as x,
     (select '10:20:12,14'::pg_snapshot as s) q;

select * from pg_snapshot_xip('10:20:12,14'::pg_snapshot);

select '10:20:14,12'::pg_snapshot;
```

```text
 xid | qoida                   | tugagan
-----+-------------------------+---------
 5   | xmin dan kichik         | t
 10  | oraliqda, xip da yo'q   | t
 12  | xip ichida              | f
 13  | oraliqda, xip da yo'q   | t
 14  | xip ichida              | f
 19  | oraliqda, xip da yo'q   | t
 20  | xmax ga teng yoki katta | f
 25  | xmax ga teng yoki katta | f
(8 rows)

 pg_snapshot_xip
-----------------
 12
 14
(2 rows)

ERROR: invalid input syntax for type pg_snapshot: "10:20:14,12"
```

`10:20:12,14` snapshot'da 12 va 14 ishlayotgan. 5 va 10 `xmin` bo'yicha tugagan (10 xmin'ga teng va xip'da yo'q, shuning uchun u ham tugagan). 12 va 14 `xip` da: tugamagan. 13 va 19 oraliqda va xip'da yo'q: tugagan. 20 va 25 `xmax` dan katta yoki teng: tugamagan. Oxirgi so'rov xip ro'yxati o'sish tartibida yozilishi shartligini ko'rsatadi: teskari tartib xato beradi.

Uchinchi blok Repeatable Read tranzaksiyada snapshot qotib turishini, o'z xid'i `xip` ga kirmasligini va `pg_stat_activity` dagi gorizont ustunlarini ko'rsatadi.

```pg run
create table t (id int);

begin isolation level repeatable read;
select pg_current_snapshot() as first_snapshot;
insert into t values (1);
select pg_current_xact_id() as my_xid, pg_current_snapshot() as second_snapshot;
select backend_xid, backend_xmin
from pg_stat_activity where pid = pg_backend_pid();
select pg_export_snapshot() is not null as exported;
commit;
```

```text
 first_snapshot
----------------
 663:663:
(1 row)

 my_xid | second_snapshot
--------+-----------------
 663    | 663:663:
(1 row)

 backend_xid | backend_xmin
-------------+--------------
 663         | 663
(1 row)

 exported
----------
 t
(1 row)
```

Ikkala snapshot bir xil matn: Repeatable Read'da snapshot tranzaksiya oxirigacha saqlanadi. `INSERT` dan keyin tranzaksiya xid oldi, ammo uni `xip` ga qo'shib qo'ymaydi: ro'yxat bo'sh, ya'ni o'z xid'ingiz snapshot'ga tegishli emas. `pg_stat_activity` da `backend_xid` o'z xid'ingiz, `backend_xmin` esa snapshot'ning `xmin` i: aynan shu qiymat VACUUM gorizontiga kiradi. `pg_export_snapshot()` identifikator qaytardi (uni boshqa sessiya `SET TRANSACTION SNAPSHOT` bilan import qila oladi).

To'rtinchi blok snapshot'ning command id komponentini va VOLATILE bilan STABLE funksiyalar farqini bitta buyruqda ko'rsatadi.

```pg run
create table t (id int);
create function bump() returns int language sql volatile
  as 'insert into t values (1) returning 1';
create function cnt_stable() returns bigint language sql stable
  as 'select count(*) from t';
create function cnt_volatile() returns bigint language sql volatile
  as 'select count(*) from t';

select bump() as inserted, cnt_stable() as stable_sees, cnt_volatile() as volatile_sees;
select count(*) as after_statement from t;
```

```text
 inserted | stable_sees | volatile_sees
----------+-------------+---------------
 1        | 0           | 1
(1 row)

 after_statement
-----------------
 1
(1 row)
```

Bir buyruq ichida `bump()` qator qo'shdi. `cnt_stable()` chaqiruvchi buyruqning snapshot'idan foydalangani uchun 0 ko'rdi, `cnt_volatile()` esa yangi snapshot (yangi command id bilan) olgani uchun 1 ko'rdi. Buyruq tugagach `count(*)` 1 ni ko'rsatadi. Read Committed'da VOLATILE funksiya xuddi shu mexanizm bilan boshqa sessiyalarning buyruq o'rtasidagi commit'larini ham ko'ra oladi.

### Mashq: snapshot qoidasini SQL bilan yozish

Starter `xid < xmax` qoidasi bilan cheklanadi va xip ro'yxatini unutgan, shuning uchun snapshot olingandan keyin commit bo'lgan 102, 105 va 108 ni `visible` deb ko'rsatadi.

```pg run
create table snap as select '102:110:102,105,108'::pg_snapshot as s;
create table xact_log (xid xid8 primary key, committed boolean not null);
insert into xact_log
select x::text::xid8, x not in (99, 103, 107)
from generate_series(95, 112) as x;

create view answer as
select l.xid::text::bigint as xid,
       case when l.xid >= pg_snapshot_xmax(s.s) then 'running'
            when l.committed then 'visible'
            else 'aborted' end as state
from xact_log l, snap s;

select state, count(*) from answer group by state order by state;
```

```pg test
select 'answer view 18 ta xid qaytaradi' as test,
       (select count(*) from answer) = 18 as ok;
select 'xip dagi 102, 105 va 108 running' as test,
       (select count(*) from answer where xid in (102, 105, 108) and state = 'running') = 3 as ok;
select 'xmax dan katta 110, 111, 112 running' as test,
       (select count(*) from answer where xid in (110, 111, 112) and state = 'running') = 3 as ok;
select 'xmin dan kichik rollback 99 aborted' as test,
       (select state from answer where xid = 99) = 'aborted' as ok;
select 'oraliqdagi rollback 103 va 107 aborted' as test,
       (select count(*) from answer where xid in (103, 107) and state = 'aborted') = 2 as ok;
select 'visible faqat 100, 101, 104, 106, 109 va 95-98' as test,
       (select array_agg(xid order by xid) from answer where state = 'visible') = array[95, 96, 97, 98, 100, 101, 104, 106, 109]::bigint[] as ok;
```

## Qachon qo'llamaslik kerak

- **Snapshot "o'tmishning nusxasi" emas.** U ma'lumotni saqlamaydi: eski tuple versiyalari diskda turgani uchun u ishlaydi. Shuning uchun uzoq snapshot VACUUM'ni to'xtatadi va bloat yaratadi.
- **Read Committed'da "tranzaksiya ichida hammasi bir xil" deb o'ylamang.** Har buyruq o'z snapshot'ini oladi. Bir nechta so'rovdan iborat hisobotga bir xil ko'rinish kerak bo'lsa, `REPEATABLE READ` (ko'pincha `READ ONLY`) ishlating yoki bitta so'rovga birlashtiring. VOLATILE funksiya ichida buyruq o'rtasida ham yangi ma'lumot ko'rinishi mumkin; faqat o'qiydigan funksiyani `STABLE` deb belgilash bu xavfni yo'q qiladi.
- **`pg_current_snapshot()` ni ilova mantiqida qaror uchun ishlatmang.** U xid'lar bilan ishlaydi, xid esa wraparound'ga uchrashi mumkin 32 bitli son; 64 bitli `xid8` funksiyalari yaxshiroq, lekin ular ham subxid'larni ko'rsatmaydi va `pg_visible_in_snapshot` subxid uchun noto'g'ri.
- **Snapshot olishning narxi ulanishlar soniga bog'liq.** Minglab faol backend bo'lganda ProcArray'ni o'qish va `ProcArrayLock` ustidagi raqobat sezilarli. Yechim ko'p ulanish ochmaslik: pooling (93-darsda).
- **Eksport qilingan snapshot'ni uzoq saqlamang.** Eksport qiluvchi tranzaksiya ochiq turishi kerak, u esa gorizontni ushlab turadi.

## Production'da

- `pg_stat_activity` da `backend_xmin` va `backend_xid` ustunlarini kuzating: `age(backend_xmin)` katta bo'lsa, shu sessiya gorizontni orqada ushlayapti. Odatda `state = 'idle in transaction'` yoki uzoq ishlayotgan Repeatable Read tranzaksiya (28-darsda).
- `pg_replication_slots.xmin`, `catalog_xmin` va `hot_standby_feedback` ham gorizontni ushlab turadi (83, 85-darslarda). Bloat sabablarini qidirganda barcha to'rt manbani ko'ring.
- Hisobotlar uchun `BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY` va tranzaksiya oxirida darhol `COMMIT`: snapshot kerak bo'lgandan uzoq turmasin.
- `pg_dump -j` va boshqa parallel eksport uchun `pg_export_snapshot()` va `SET TRANSACTION SNAPSHOT`.
- `max_connections` ni ehtiyotkorlik bilan oshiring: har faol backend snapshot qurishni va gorizont hisobini qimmatlashtiradi.

## Xulosa

- Snapshot uchta narsa: `xmin` (eng eski ishlayotgan xid), `xmax` (oxirgi tugagan xid + 1) va `xip` (ishlayotganlar). U ma'lumot nusxasi emas, faqat "kim tugagan" degan ro'yxat. Tugagan xid commit bo'lganmi, buni pg_xact aytadi.
- `GetSnapshotData` ProcArray'dan quradi: o'z xid'i `xip` da yo'q, lekin `xmin` hisobida; commit va snapshot ProcArrayLock bilan ketma-ketlashtirilgan, shuning uchun "yarim commit" bo'lmaydi.
- Read Committed har buyruq (va VOLATILE funksiyadagi har so'rov) boshida yangi snapshot oladi; Repeatable Read va Serializable tranzaksiyaning birinchi buyrug'ida bitta snapshot oladi va saqlaydi.
- Snapshot'ning `xmin` i `pg_stat_activity.backend_xmin` da ko'rinadi va VACUUM gorizontini belgilaydi: uzoq ochiq tranzaksiya qulf ushlamasa ham bloat yaratadi.
- Subtransaction'lar `subxip` da, 64 dan oshsa snapshot overflow bo'ladi va `pg_subtrans` ga murojaat boshlanadi. `pg_export_snapshot` snapshot'ni boshqa sessiyaga beradi.
- Keyingi dars: snapshot va pg_xact bilan qurollangan holda tuple'ning xmin/xmax/cmin'idan "ko'rinadimi?" qarori qanday chiqariladi.
