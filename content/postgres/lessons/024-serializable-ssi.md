---
n: 24
slug: serializable-ssi
title: "Serializable: SSI, predicate lock va rw-conflict"
summary: "PostgreSQL'ning Serializable darajasi Repeatable Read ustiga qurilgan bloklamaydigan kuzatuv: Serializable Snapshot Isolation (SSI). U concurrent tranzaksiyalar orasidagi rw-conflict'larni predicate lock (pg_locks'da SIReadLock) bilan topadi va 'Tin - Tpivot - Tout' xavfli tuzilmasi paydo bo'lganda tranzaksiyalardan birini 40001 bilan bekor qiladi. Lock granularity (tuple, page, relation), seq scan'ning narxi, READ ONLY DEFERRABLE, false positive'lar, hot standby va catalog cheklovlari, max_pred_locks_* sozlamalari."
duration: 70
sources:
  - id: ports-grittner
    note: "PostgreSQL'dagi SSI amalga oshirilishini bayon qiluvchi maqola (mualliflar Ports va Grittner, kod mualliflari ham shular). Darsdagi hamma fakt hujjat, README-SSI va manba kodi bilan tekshirilgan; maqola umumiy g'oya uchun fon"
  - id: src-ssi
    note: "README-SSI: rw-conflict, 'Tin - Tpivot - Tout' xavfli tuzilmasi, Tout birinchi commit qilishi sharti, Tin read-only bo'lganda optimallashtirish, predicate lock granularity (tuple, page, relation) va promotion, index AM'larda qulflash, READ ONLY va DEFERRABLE, SLRU'ga summarization"
  - id: pg-isolation
    note: "Serializable bo'limi: Repeatable Read bilan bir xil ishlaydi, qo'shimcha ravishda xavfli rw-dependency'larni bloklamasdan kuzatadi; SIReadLock pg_locks'da; performance tavsiyalari (READ ONLY, connection pool, index scan, max_pred_locks_*); hot standby va logical replica cheklovi"
quiz:
  - q: "Serializable daraja Repeatable Read'dan nimasi bilan farq qiladi?"
    options:
      - "Har buyruq uchun yangi snapshot oladi, shuning uchun eng yangi ma'lumotni ko'radi"
      - "Qatorlarni o'qishda ularni FOR SHARE bilan qulflaydi, shuning uchun yozuvchilar kutadi"
      - "Xuddi shu snapshot isolation, lekin concurrent tranzaksiyalar orasidagi xavfli rw-dependency'larni bloklamasdan kuzatadi va anomaliya xavfi bo'lsa tranzaksiyalardan birini 40001 bilan bekor qiladi"
      - "Tranzaksiyalarni ketma-ket bajaradi: bir vaqtda faqat bitta serializable tranzaksiya ishlaydi"
    answer: 2
    explain: "Hujjat: Serializable Repeatable Read bilan bir xil ishlaydi, faqat qo'shimcha kuzatuv bor va bu kuzatuv bloklash qo'shmaydi. Snapshot butun tranzaksiya uchun bitta. Ketma-ket bajarish ham, qator qulflari ham SSI'da yo'q: bu S2PL yondashuvi, PostgreSQL uni ishlatmaydi."
  - q: "pg_locks'da bir tranzaksiya uchun mode = 'SIReadLock' bo'lgan bir necha qator ko'rindi. Bu nimani bildiradi?"
    options:
      - "Boshqa tranzaksiyalar shu qatorlarni o'zgartira olmaydi: ular yozishdan bloklangan"
      - "Tranzaksiya shu ob'ektlarni o'qigan; bu 'qulf' hech narsani bloklamaydi va deadlock'ka sabab bo'lmaydi, faqat keyingi yozuv bilan rw-conflict'ni aniqlash uchun belgi bo'lib turadi"
      - "Tranzaksiya shu qatorlarni yozgan va commit kutmoqda"
      - "Jadval darajasidagi SHARE qulfi olingan, DDL kutadi"
    answer: 1
    explain: "SIREAD predicate lock'lar blok qilmaydi, ular 'bayroq'ga o'xshaydi: kim nimani o'qiganini eslab qoladi. Boshqa tranzaksiya yozganda tizim shu belgilarga qarab rw-conflict'ni qayd qiladi. Shuning uchun ular deadlock'da qatnashmaydi. Yozish va DDL bloklari oddiy qulflarda."
  - q: "Uchta concurrent tranzaksiya: T1 -rw-> T2 -rw-> T3 (T2 pivot). T3 hali commit qilmagan, T1 va T2 ishlayapti. Tizim nima qiladi?"
    options:
      - "Hech kimni bekor qilmaydi: PostgreSQL xavfli tuzilmada faqat Tout (T3) boshqalardan oldin commit qilgandagina tranzaksiyani bekor qiladi"
      - "Darhol T2 ni bekor qiladi, chunki pivot har doim aybdor"
      - "Darhol T1 ni bekor qiladi, chunki u birinchi o'qigan"
      - "Uchalasini ham bekor qiladi, xavfsizlik uchun"
    answer: 0
    explain: "Anomaliya sikli bo'lishi uchun Tout hammadan oldin commit qilishi kerak (Fekete teoremasi). README: Tout Tpivot va Tin dan oldin commit qilgandagina rollback qilinadi. Bu optimallashtirish false positive'larni kamaytiradi va qayta urinish xuddi shu to'qnashuvga tushmasligiga yordam beradi: hech kim bekor qilinmaguncha biror ishtirokchi commit qilgan bo'ladi."
  - q: "Serializable tranzaksiyada reja Seq Scan tanlaganda xatolar soni oshdi. Nega?"
    options:
      - "Seq Scan har sahifani qulflaydi, shuning uchun lock table to'lib ketadi"
      - "Serializable'da seq scan taqiqlangan, shuning uchun planner xato qaytaradi"
      - "Seq Scan snapshot'ni yangilaydi, bu esa conflict'larni ko'paytiradi"
      - "Seq Scan butun jadvalga relation darajasidagi SIReadLock oladi, shuning uchun jadvaldagi har qanday concurrent yozuv rw-conflict beradi va false positive ko'payadi. Index scan aniqroq (tuple, index sahifa) lock oladi"
    answer: 3
    explain: "README: table scan butun relation'ni qulflaydi; hujjat tavsiyasi: index scan'ni rag'batlantirish (random_page_cost kamaytirish, cpu_tuple_cost oshirish). Laboratoriyada indeksi yo'q ustun bo'yicha so'rov 'relation' qulfini berdi, id bo'yicha so'rov esa tuple va index sahifa qulflarini. Lock table to'lishi alohida masala: u promotion bilan hal qilinadi."
  - q: "Hisobot tranzaksiyasi SERIALIZABLE READ ONLY DEFERRABLE bilan ochildi. Nima kutiladi?"
    options:
      - "U anomaliyaga uchramasligi kafolatlangan snapshot olinguncha kutadi; shundan keyin predicate lock olmaydi va hech qachon 40001 olmaydi. Serializable'ning Repeatable Read'dan farqli ravishda bloklaydigan yagona holati shu"
      - "U hech qanday xavfsizlikka ega emas, chunki READ ONLY SSI'dan tashqarida"
      - "Hech narsa kutilmaydi: DEFERRABLE faqat READ WRITE tranzaksiyalarda ma'noga ega"
      - "U boshqa tranzaksiyalarni bloklaydi, chunki butun jadvalni qulflaydi"
    answer: 0
    explain: "Hujjat: bu yagona holat, Serializable tranzaksiya bloklanadi, Repeatable Read esa yo'q. Evaziga hisobot SSI qoidalaridan ozod: o'qilgan ma'lumot o'qilgan zahoti haqiqiy deb hisoblanadi va retry kerak emas. Oddiy READ ONLY Serializable tranzaksiya ham ko'pincha lock olmaydi (laboratoriyada 0), lekin deferrable kafolati yo'q."
  - q: "Ilovada ko'p tranzaksiya SERIALIZABLE, lekin bitta eski modul Read Committed'da yozadi. Biznes qoidasi SSI'ga ishonib yozilgan. Nima bo'ladi?"
    options:
      - "SSI Read Committed tranzaksiyani ham kuzatadi va xavfli bo'lsa bekor qiladi"
      - "Read Committed tranzaksiya SSI kuzatuvidan tashqarida: u SIREAD lock olmaydi va rw-conflict'larda qatnashmaydi, shuning uchun qoida buzilishi mumkin. Qoida uchun hamma tegishli tranzaksiyalar Serializable bo'lishi kerak"
      - "PostgreSQL bunday aralashmaga ruxsat bermaydi va xato beradi"
      - "Read Committed tranzaksiya avtomatik Serializable'ga ko'tariladi"
    answer: 1
    explain: "README: SSI faqat SERIALIZABLE tranzaksiyalarga ta'sir qiladi; qoidani SSI bilan ta'minlamoqchi bo'lsangiz hammasi shu darajada bo'lishi kerak va default qilib qo'yish tavsiya etiladi. Hujjat triggerlarda daraja tekshiruvini ham maslahat beradi."
  - q: "Serializable tranzaksiya 40001 oldi, lekin keyin tahlil qilinsa serial tartib mavjud edi, ya'ni anomaliya bo'lmas edi. Bu xato (bug) mi?"
    options:
      - "Ha, SSI faqat haqiqiy anomaliyada xato berishi kerak"
      - "Ha, bu xotira yetishmasligi belgisi: max_pred_locks_per_transaction oshirilsa hal bo'ladi, boshqa sabab yo'q"
      - "Yo'q, bu faqat hot standby'da bo'ladi"
      - "Yo'q: SSI false positive beradi. U har bir xavfli tuzilma haqiqiy siklda emasligini va lock granularity qo'pol bo'lishini qabul qiladi; anomaliyaga hech qachon yo'l qo'ymaydi, lekin ba'zan keraksiz bekor qiladi"
    answer: 3
    explain: "README: SSI ba'zi false positive beradi (haqiqiy anomaliya bo'lmasa ham bekor qiladi) va hech qachon anomaliyaga yo'l qo'ymaydi. Sabablar: xavfli tuzilma har doim sikl emas va page/relation darajasidagi qo'pol lock'lar. Lock'lar page'ga yoki relation'ga ko'tarilsa false positive ko'payadi, shuning uchun max_pred_locks_* oshirish yordam berishi mumkin, lekin yagona sabab emas."
task:
  title: "Xavfli tuzilmani aniqlash"
  prompt: |
    SSI qoidasini SQL bilan ifodalang. `sx` jadvalida tranzaksiyalar (`read_only`, snapshot olingan lahza `snap_seq`, commit lahzasi `commit_seq`, NULL bo'lsa hali tugamagan), `rw` jadvalida rw-conflict qirralari bor: `reader` o'qigan ma'lumotni `writer` yozgan, ya'ni reader apparent tartibda writer'dan oldin turadi. Hamma tranzaksiyalar bir-biriga concurrent.

    `Tin -rw-> Tpivot -rw-> Tout` zanjirini toping va faqat SSI bekor qiladigan pivot'larni `answer` view'siga chiqaring (ustun nomi `pivot`):

    - `Tout` commit qilgan bo'lishi va `Tpivot` hamda `Tin` dan oldin (yoki bir vaqtda, `Tin` = `Tout` bo'lsa) commit qilgan bo'lishi kerak; commit qilmagan tranzaksiya "cheksiz kech" hisoblanadi;
    - `Tin` read-only bo'lsa, `Tout` `Tin` snapshot olishdan oldin commit qilgan bo'lishi shart.

    Starter har qanday ikki qirrali zanjirning pivot'ini qaytaradi, ya'ni juda ko'p tranzaksiyani bekor qiladi.
  lang: sql
  starter: |
    create table sx (
      tx text primary key,
      read_only boolean not null,
      snap_seq int not null,
      commit_seq int
    );
    insert into sx values
      ('T1', false, 1, 9),  ('T2', false, 2, 8),  ('T3', false, 3, 5),
      ('T4', true, 10, 14), ('T5', false, 11, 16), ('T6', false, 12, 13),
      ('T7', false, 20, 30), ('T8', false, 21, 25), ('T9', false, 22, null),
      ('T10', false, 40, 50), ('T11', false, 41, 60), ('T12', false, 42, 55),
      ('T13', true, 80, 100), ('T14', false, 71, 99), ('T15', false, 72, 75),
      ('T16', false, 110, 120), ('T17', false, 111, 125);

    create table rw (reader text not null, writer text not null);
    insert into rw values
      ('T1', 'T2'), ('T2', 'T3'),
      ('T4', 'T5'), ('T5', 'T6'),
      ('T7', 'T8'), ('T8', 'T9'),
      ('T10', 'T11'), ('T11', 'T12'),
      ('T13', 'T14'), ('T14', 'T15'),
      ('T16', 'T17'), ('T17', 'T16');

    create view answer as
    select distinct e1.writer as pivot
    from rw e1
    join rw e2 on e2.reader = e1.writer;

    select * from answer order by pivot;
  solution: |
    create table sx (
      tx text primary key,
      read_only boolean not null,
      snap_seq int not null,
      commit_seq int
    );
    insert into sx values
      ('T1', false, 1, 9),  ('T2', false, 2, 8),  ('T3', false, 3, 5),
      ('T4', true, 10, 14), ('T5', false, 11, 16), ('T6', false, 12, 13),
      ('T7', false, 20, 30), ('T8', false, 21, 25), ('T9', false, 22, null),
      ('T10', false, 40, 50), ('T11', false, 41, 60), ('T12', false, 42, 55),
      ('T13', true, 80, 100), ('T14', false, 71, 99), ('T15', false, 72, 75),
      ('T16', false, 110, 120), ('T17', false, 111, 125);

    create table rw (reader text not null, writer text not null);
    insert into rw values
      ('T1', 'T2'), ('T2', 'T3'),
      ('T4', 'T5'), ('T5', 'T6'),
      ('T7', 'T8'), ('T8', 'T9'),
      ('T10', 'T11'), ('T11', 'T12'),
      ('T13', 'T14'), ('T14', 'T15'),
      ('T16', 'T17'), ('T17', 'T16');

    create view answer as
    select distinct e1.writer as pivot
    from rw e1
    join rw e2 on e2.reader = e1.writer
    join sx tin on tin.tx = e1.reader
    join sx tpv on tpv.tx = e1.writer
    join sx tout on tout.tx = e2.writer
    where tout.commit_seq is not null
      and tout.commit_seq < coalesce(tpv.commit_seq, 2147483647)
      and tout.commit_seq <= coalesce(tin.commit_seq, 2147483647)
      and (not tin.read_only or tout.commit_seq < tin.snap_seq);

    select * from answer order by pivot;
  solutionNotes: |
    - Zanjir `e1` (Tin -> Tpivot) va `e2` (Tpivot -> Tout) qirralarini `e2.reader = e1.writer` bilan ulashdan hosil bo'ladi. Starter shu yerda to'xtaydi, shuning uchun T2, T5, T8, T11, T14 va T17 chiqadi.
    - Asosiy shart: Tout birinchi commit qilishi. Siklda Tout hammadan oldin commit qilmasa, anomaliya yuz bermaydi. Shuning uchun T8 (Tout = T9 hali tugamagan, `commit_seq` NULL) va T11 (Tout = T12 Tin = T10 dan keyin commit qilgan) chiqarib tashlanadi.
    - Read-only optimallashtirishi: Tin read-only bo'lsa, anomaliya faqat Tout Tin snapshot olishdan oldin commit qilgan bo'lsa mumkin. T4 va T13 read-only: T5 uchun Tout (T6) 13 da commit qilgan, T4 esa 10 da snapshot olgan, demak xavf yo'q; T14 uchun Tout (T15) 75 da, T13 snapshot 80 da, xavf bor.
    - T16 va T17 klassik write skew: bir-birining o'qigan ma'lumotini yozdi, qirralar ikki tomonga. Birinchi commit qilgan (T16) yashaydi, keyin commit qilayotgan T17 pivot sifatida bekor qilinadi. `Tin = Tout` bo'lgani uchun solishtirishda `<=` kerak.
    - Haqiqiy SSI bu mantiqni tranzaksiyalar ishlayotgan vaqtda, rw-conflict ro'yxatlari (`inConflicts`, `outConflicts`) bilan yuritadi va tekshiruvlarni yozish, o'qish va commit paytlarida qiladi. Bu mashq faqat qoidaning o'zini ko'rsatadi.
  checklist:
    - "Zanjir Tin -> Tpivot -> Tout rw jadvalini ikki marta ulash orqali topiladi"
    - "Tout commit qilgan va Tpivot hamda Tin dan oldin commit qilgan bo'lishi shart (NULL = cheksiz kech)"
    - "Tin read-only bo'lsa Tout Tin snapshot'idan oldin commit qilgan bo'lishi shart"
    - "Natija: T2, T14 va T17"
---

## Muammo

23-darsdagi navbatchi shifokorlar misoli production'da qaytadi: ikki tranzaksiya "kamida bitta navbatchi qolsin" qoidasini tekshirdi, turli qatorlarni yangiladi va ikkalasi commit qildi. Repeatable Read buni ushlamaydi. Jamoa yechim qidiradi. Birinchi fikr: har joyga `SELECT ... FOR UPDATE` qo'yish. Ammo qoida bir nechta jadvalga tayansa va uni yangi kod yozayotgan dasturchilar bilmasa, qulflar yetishmay qoladi. Ikkinchi fikr: darajani `SERIALIZABLE` ga ko'tarish. Ilovada bir kechada hech qanday anomaliya qolmaydi, lekin logda yangi xato paydo bo'ladi: `could not serialize access due to read/write dependencies among transactions`. Ba'zi tranzaksiyalar hech qanday ko'rinadigan sababsiz bekor qilinadi.

Bu darsning savollari: tizim anomaliyani qanday topadi, nega hech narsani bloklamasdan topadi, qaysi tranzaksiya nega bekor qilinadi, nima uchun ba'zan keraksiz bekor qilinadi va buning narxini nima oshiradi. Hammasi bitta mexanizmdan: Serializable Snapshot Isolation (SSI) va predicate lock.

## Asosiy g'oya

### Serializable: Repeatable Read va kuzatuv

Hujjatdagi ta'rif aniq: Serializable Repeatable Read bilan bir xil ishlaydi, faqat qo'shimcha ravishda concurrent tranzaksiyalar to'plamini ketma-ket bajarishga to'g'ri kelmaydigan holatlarni kuzatadi. Bu kuzatuv Repeatable Read'dagidan ortiq bloklash qo'shmaydi. Snapshot butun tranzaksiya uchun bitta (23-darsda), yozuv-yozuv to'qnashuvi esa avvalgidek `concurrent update` xatosi. Yangi narsa: tizim tranzaksiyalar orasidagi o'qish-yozish bog'liqliklarini yuritadi va anomaliya mumkin bo'lganda bittasini bekor qiladi.

Natija kafolati kuchli: agar tranzaksiya yolg'iz ishlaganda to'g'ri ishlashini ko'rsata olsangiz, u istalgan Serializable tranzaksiyalar aralashmasida to'g'ri ishlaydi yoki 40001 bilan bekor qilinadi. Shuning uchun `FOR UPDATE` va `FOR SHARE` ni olib tashlash mumkin: ularning vazifasini tizim o'zi bajaradi.

### rw-conflict: kim kimdan oldin turadi

Snapshot isolation'da o'qish yozishni bloklamaydi va aksincha. Shuning uchun tranzaksiyalarning "ko'rinadigan tartibi" commit tartibi bilan mos kelmasligi mumkin. README uch xil bog'liqlikni ajratadi:

- `wr`: tranzaksiya boshqasi yozgan ma'lumotni o'qidi (yozuvchi snapshot'dan oldin commit qilgan), demak o'qiydigan yozuvchidan keyin turadi;
- `ww`: tranzaksiya boshqasi yozgan qatorning yangi versiyasini yozdi, demak keyin turadi;
- `rw`: o'qiydigan tranzaksiya boshqasi yozgan (yoki yozadigan) versiyani ko'ra olmaydi, chunki yozuvchi concurrent. O'qiydigan apparent tartibda yozuvchidan oldin turadi, kim birinchi boshlagan yoki commit qilgan bo'lishidan qat'i nazar.

Birinchi ikkisi commit tartibiga mos keladi. Faqat `rw` concurrent tranzaksiyalar orasida paydo bo'ladi va tartibni buzishi mumkin. Anomaliya bu bog'liqliklar grafida sikl bo'lishi: A B dan oldin turadi, lekin boshqa zanjir bo'yicha B A dan oldin turadi. Bunday tartib hech qanday ketma-ket bajarishga to'g'ri kelmaydi.

### Xavfli tuzilma: Tin - Tpivot - Tout

SSI nazariyasining asosiy kuzatuvi (Fekete va boshqalar): snapshot isolation'dagi har bir anomaliya sikli ikkita ketma-ket `rw` qirrasi bo'lgan "xavfli tuzilma"ni o'z ichiga oladi. PostgreSQL shuning uchun faqat `rw` qirralarini kuzatadi, `wr` va `ww` ni emas:

```mermaid
flowchart LR
    Tin["Tin"] -- "rw" --> Tpivot["Tpivot"]
    Tpivot -- "rw" --> Tout["Tout"]
```

Tin Tpivot yozgan ma'lumotni ko'rmadi, Tpivot esa Tout yozgan ma'lumotni ko'rmadi. Har xavfli tuzilma sikl emas, shuning uchun SSI false positive beradi, lekin hech qachon anomaliyani o'tkazib yubormaydi. Amalda false positive'lar kam, bu esa kuzatuvni arzon qiladi. Ikkita muhim optimallashtirish:

- Tranzaksiya faqat `Tout` `Tpivot` va `Tin` dan oldin commit qilgan bo'lsa bekor qilinadi. Siklda `Tout` hammadan oldin commit qilishi shart, aks holda anomaliya yo'q.
- `Tin` read-only bo'lsa, anomaliya faqat `Tout` `Tin` snapshot olishdan oldin commit qilgan bo'lsagina mumkin.

Birinchisining yana bir foydasi: hech qanday tranzaksiya, ishtirokchilardan biri commit qilmaguncha, bekor qilinmaydi. Shuning uchun tizim bekor qilinadiganni shunday tanlaydi (README), qayta urinish xuddi shu tranzaksiyalar bilan yana to'qnashmasin. Bunga erishish uchun boshqa sessiyadagi tranzaksiyani, hatto u `idle in transaction` bo'lsa ham, 40001 bilan bekor qila olish kerak.

Navbatchilar misoli Serializable'da:

| Vaqt | Sessiya A (Anya) | Sessiya B (Boris) |
|---|---|---|
| 1 | `BEGIN ISOLATION LEVEL SERIALIZABLE` | `BEGIN ISOLATION LEVEL SERIALIZABLE` |
| 2 | `SELECT count(*) FROM doctors WHERE on_call` (2) | `SELECT count(*) FROM doctors WHERE on_call` (2) |
| 3 | `UPDATE doctors SET on_call = false WHERE name = 'Anya'` | `UPDATE doctors SET on_call = false WHERE name = 'Boris'` |
| 4 | `COMMIT` muvaffaqiyatli | `UPDATE` yoki `COMMIT` da `ERROR: could not serialize access due to read/write dependencies among transactions`, SQLSTATE 40001 |
| 5 | | B rollback qiladi va qayta boshlaydi: endi 1 ta navbatchi ko'radi va o'zini chiqarmaydi |

Mantiq: A B yozgan qatorlarni o'qidi (A -rw-> B), B A yozgan qatorlarni o'qidi (B -rw-> A). Sikl bor, ikkinchi commit qilmoqchi bo'lgan tranzaksiya pivot sifatida to'xtatiladi. Qayta urinishda yangi snapshot A'ning o'zgarishini ko'radi va ilova to'g'ri qaror qiladi.

### Predicate lock: o'qilganni eslab qolish

`rw` qirrasini topish uchun tizim nima o'qilganini bilishi kerak. Buning uchun predicate lock ishlatiladi. Ular oddiy qulflarga o'xshamaydi: hech narsani bloklamaydi, deadlock'da qatnashmaydi, tranzaksiya tugagandan keyin ham (concurrent yozuvchilar tugamaguncha) saqlanishi mumkin. `pg_locks` da ular `mode = 'SIReadLock'`. Ishlash tamoyili:

- O'qiganda: ko'rinadigan har tuple uchun SIREAD lock olinadi, shart bo'yicha mos kelmasa ham.
- Yozganda (qo'shish, o'zgartirish): yozuvchi o'sha ob'ektdagi SIREAD lock'larni tekshiradi; lock egasi bilan `rw` qirrasi paydo bo'ladi.
- O'qiganda yana bir tekshiruv: o'qilgan tuple'ning `xmin`/`xmax` si concurrent tranzaksiyaga tegishli bo'lsa va uni ko'rmasangiz, bu ham `rw` qirrasi (MVCC ma'lumotidan aniqlanadi, ikkita xotira lock'ini solishtirish kerak emas).

## Chuqurroq: granularity, indekslar va chegaralar

**Granularity va promotion.** Predicate lock tuple darajasidan boshlanadi. Lock'lar xotirada saqlanadi va soni cheklangan, shuning uchun mayda lock'lar yirikroqqa ko'tariladi: bir sahifadagi tuple lock'lar soni `max_pred_locks_per_page` (default 2) dan oshsa, ular sahifa lock'iga aylanadi; bir relation'dagi sahifa yoki tuple lock'lari `max_pred_locks_per_relation` dan oshsa, relation lock'iga. Bu parametrning default'i -2: manfiy qiymat `max_pred_locks_per_transaction` ni uning moduliga bo'lish degani (kodda yana bittasi ayiriladi, default'larda 64 / 2 - 1 = 31). `max_pred_locks_per_transaction` (default 64) umumiy jadval hajmini belgilaydi, u faqat server ishga tushganda o'qiladi va qatorlar soni emas, ob'ektlar sonini cheklaydi. Yirik lock'ning narxi: false positive ko'payadi. Jadval to'lib qolsa `out of shared memory` xatosi chiqadi va hint `max_pred_locks_per_transaction` ni oshirishni aytadi.

**Qaysi ob'ektlar qulflanadi.** README bo'yicha:

- Jadval scan (`Seq Scan`) butun relation'ni qulflaydi. Concurrent yozuvchi jadvalning istalgan qatoriga tegsa, `rw` qirrasi paydo bo'ladi. Hujjat shuning uchun index scan'ni rag'batlantirishni maslahat beradi (`random_page_cost` ni kamaytirish, `cpu_tuple_cost` ni oshirish).
- Heap tuple lock'lari ko'rilgan hamma tuple'larni qoplaydi. Qo'shimcha: indeks bo'yicha qidirilganda, qidiruv oralig'idagi "bo'shliqlar" (gap) ham himoyalanishi kerak, aks holda yangi qator qo'shish (phantom) ko'rinmay qoladi. Shu sababli indeks sahifalari qulflanadi. B-tree'da faqat leaf sahifalar. Mos qator topilmasa ham qidiruv oralig'iga lock qo'yiladi.
- Indeks access method'i predicate lock'ni qo'llab-quvvatlamasa, har qidiruvda butun indeks qulflanadi. GIN, GiST va hash'ning o'z qoidalari bor (masalan GIN'da `fastupdate` pending list'ga qo'shilganlar hamma qidiruvlar bilan to'qnashadi).
- O'zi yozgan tuple uchun SIREAD lock kerak emas: yozuv allaqachon `ww` bog'liqlik yaratadi va u kuchliroq himoya. Shuning uchun yozganda o'sha tuple'dagi o'z lock'i olib tashlanadi.

**Subtransaction'lar.** Predicate lock'lar subtransaction rollback'idan omon qoladi, chunki subtransaction ichida o'qilgan narsa hamon top-level tranzaksiya qarorlariga ta'sir qilgan bo'lishi mumkin. SSI'dagi hamma xid ishi top-level xid bo'yicha ketadi (25-darsda subtransaction'lar).

**READ ONLY va DEFERRABLE.** Read-only tranzaksiya SSI'dan "chiqib ketishi" mumkin, agar unga xavfli tuzilmaga aylana oladigan READ WRITE tranzaksiyalar yo'q bo'lsa. Ko'pincha buni boshlanishdayoq aniqlaydi va lock olmaydi (laboratoriyada shu). `SERIALIZABLE READ ONLY DEFERRABLE` esa anomaliyaga uchramasligi kafolatlangan snapshot olinguncha kutadi. Bu Serializable'ning Repeatable Read'dan farqli ravishda bloklaydigan yagona holati. Evaziga bunday tranzaksiya hech qachon 40001 olmaydi va o'qiganini darhol to'g'ri deb hisoblash mumkin: uzoq hisobotlar uchun mos.

**Commit'dan keyin lock'lar.** SIREAD lock'lar ko'pincha tranzaksiya tugagandan keyin ham, u bilan concurrent bo'lgan READ WRITE tranzaksiyalar tugaguncha saqlanadi. Eski commit qilingan tranzaksiyalarning xulosasi (summarization) SLRU'ga, `pg_serial` katalogiga o'tkaziladi, uning bufer hajmi `serializable_buffers` (default 32 sahifa). Shu bilan xotira cheklanadi: pessimal holatda sekinlashadi, lekin tranzaksiyalar bekor qilinmaydi va bloklanmaydi.

**Xato ma'lumoti.** Serialization failure `DETAIL` ida "Reason code" beradi, masalan "Canceled on identification as a pivot, during commit attempt" yoki "during write", "during conflict out checking". Hint har doim: "The transaction might succeed if retried". Reason code'dan muammoning qayerdan chiqqanini tashxis qilish mumkin, lekin ilova uchun ahamiyatli narsa faqat SQLSTATE 40001.

**Cheklovlar.**

- SSI snapshot isolation'ga asoslangan, shuning uchun uning tashqarisidagi narsalar himoyalanmaydi: system catalog'lar, temp jadvallar, sequence'lar.
- Faqat `SERIALIZABLE` tranzaksiyalar kuzatiladi. Aralashmada Read Committed yoki Repeatable Read tranzaksiya qoidani buzishi mumkin. Daraja default qilib qo'yiladi va hujjat triggerlarda tekshirishni tavsiya etadi.
- Hot standby'da Serializable ishlamaydi: `cannot use serializable mode in a hot standby`. Hujjatdagi ogohlantirishga ko'ra, Serializable kafolati logical replika va hot standby'ga ham tarqalmaydi.
- Unique constraint buzilishi serialization failure o'rniga chiqishi mumkin. Hujjat tavsiyasi: potentsial to'qnashuvchi kalit qo'shadigan hamma Serializable tranzaksiyalar avval o'sha kalit mavjudligini tekshirsin.

## Misol: SIReadLock'larni laboratoriyada ko'rish

Bitta sessiya anomaliyani ko'rsata olmaydi, lekin predicate lock'lar sessiyaning o'z `pg_locks` ida ko'rinadi. 1000 qatorli jadval, `id` bo'yicha primary key bor, `grp` ustuni indekssiz. Birinchi blok granularity va promotion'ni ko'rsatadi.

```pg run
create table acc (id int primary key, bal int not null, grp int);
insert into acc select g, 100, g % 3 from generate_series(1, 1000) g;
analyze acc;

begin isolation level serializable;
select bal from acc where id in (1, 2);
select locktype, relation::regclass as rel, page, tuple
from pg_locks where mode = 'SIReadLock' order by 1, 2, 3, 4;
select bal from acc where id = 3;
select locktype, relation::regclass as rel, page, tuple
from pg_locks where mode = 'SIReadLock' order by 1, 2, 3, 4;
rollback;

select count(*) as rollbackdan_keyin from pg_locks where mode = 'SIReadLock';
```

```text
 bal
-----
 100
 100
(2 rows)

 locktype | rel      | page | tuple
----------+----------+------+-------
 page     | acc_pkey | 1    | NULL
 tuple    | acc      | 0    | 1
 tuple    | acc      | 0    | 2
(3 rows)

 bal
-----
 100
(1 row)

 locktype | rel      | page | tuple
----------+----------+------+-------
 page     | acc      | 0    | NULL
 page     | acc_pkey | 1    | NULL
(2 rows)

 rollbackdan_keyin
-------------------
 0
(1 row)
```

Ikki qatorni o'qiganda: `acc` ning 0-sahifasidagi (0,1) va (0,2) tuple'lari uchun ikkita `tuple` lock, shuningdek `acc_pkey` indeksining 1-sahifasi uchun `page` lock (qidiruv oralig'i). Uchinchi qator o'qilganda bir sahifadagi tuple lock'lar soni `max_pred_locks_per_page` = 2 dan oshdi va ular `acc` ning 0-sahifasi uchun bitta `page` lock'ga aylandi. Tuple lock'lar yo'qoldi: yirik lock kichiklarni qoplaydi. `rollback` dan keyin lock qolmaydi.

Endi seq scan, mavjud bo'lmagan kalit va o'z yozuvi.

```pg run
create table acc (id int primary key, bal int not null, grp int);
insert into acc select g, 100, g % 3 from generate_series(1, 1000) g;
analyze acc;

begin isolation level serializable;
select bal from acc where id = 99999;
select locktype, relation::regclass as rel, page, tuple
from pg_locks where mode = 'SIReadLock' order by 1, 2, 3, 4;
select count(*) from acc where bal > 50 and grp = 7;
select locktype, relation::regclass as rel, page, tuple
from pg_locks where mode = 'SIReadLock' order by 1, 2, 3, 4;
rollback;

begin isolation level serializable;
update acc set bal = bal + 1 where id = 5;
select locktype, relation::regclass as rel, page, tuple
from pg_locks where mode = 'SIReadLock' order by 1, 2, 3, 4;
rollback;
```

```text
 bal
-----
(0 rows)

 locktype | rel      | page | tuple
----------+----------+------+-------
 page     | acc_pkey | 4    | NULL
(1 row)

 count
-------
 0
(1 row)

 locktype | rel      | page | tuple
----------+----------+------+-------
 page     | acc_pkey | 4    | NULL
 relation | acc      | NULL | NULL
(2 rows)

 locktype | rel      | page | tuple
----------+----------+------+-------
 page     | acc_pkey | 1    | NULL
(1 row)
```

`id = 99999` hech narsa topmadi, lekin `acc_pkey` ning o'ng chekka sahifasiga (4) `page` lock qo'yildi: kelajakda shu oraliqqa qo'shiladigan qator `rw` qirrasini hosil qilishi kerak. Heap'da lock yo'q, chunki o'qilgan tuple yo'q. Keyingi so'rov `grp` bo'yicha, indeks yo'q, shuning uchun `Seq Scan`: butun `acc` jadvaliga `relation` lock, natija bo'sh bo'lsa ham. Oxirgi tranzaksiyada `UPDATE` indeks bo'yicha qatorni topdi: indeks sahifasi lock'i qoldi, lekin heap tuple'ning o'z lock'i yo'q: yozish uni olib tashlagan, chunki yozuv o'zi kuchliroq himoya.

Endi READ ONLY va DEFERRABLE.

```pg run
create table acc (id int primary key, bal int not null, grp int);
insert into acc select g, 100, g % 3 from generate_series(1, 1000) g;
analyze acc;

begin isolation level serializable read only;
select count(*) from acc;
select count(*) as sireadlocklar from pg_locks where mode = 'SIReadLock';
commit;

begin isolation level serializable read only deferrable;
select count(*) from acc where id < 10;
select count(*) as sireadlocklar from pg_locks where mode = 'SIReadLock';
commit;

select name, setting, context from pg_settings
where name in ('max_pred_locks_per_transaction', 'max_pred_locks_per_relation',
               'max_pred_locks_per_page', 'serializable_buffers')
order by name;
```

```text
 count
-------
 1000
(1 row)

 sireadlocklar
---------------
 0
(1 row)

 count
-------
 9
(1 row)

 sireadlocklar
---------------
 0
(1 row)

 name                           | setting | context
--------------------------------+---------+------------
 max_pred_locks_per_page        | 2       | sighup
 max_pred_locks_per_relation    | -2      | sighup
 max_pred_locks_per_transaction | 64      | postmaster
 serializable_buffers           | 32      | postmaster
(4 rows)
```

Butun jadvalni (seq scan) o'qigan `READ ONLY` tranzaksiyada ham SIREAD lock yo'q: concurrent READ WRITE tranzaksiyalar bo'lmagani uchun u SSI'dan chiqib ketgan. `DEFERRABLE` bu yerda kutmadi, chunki xavfsiz snapshot darhol mavjud; ishlayotgan yozuvchilar bor server'da u shu snapshot paydo bo'lguncha kutardi. `context` ustuni: `max_pred_locks_per_transaction` va `serializable_buffers` faqat restart bilan, per_page va per_relation `sighup` bilan o'zgaradi.

### Mashq: xavfli tuzilmani aniqlash

`sx` tranzaksiyalar, `rw` rw-conflict qirralari. Starter har qanday ikki qirrali zanjirning pivot'ini oladi, shuning uchun juda ko'p tranzaksiya "bekor qilinadi". Uni README'dagi qoidaga moslang: faqat SSI haqiqatan bekor qiladigan pivot'lar qolsin.

```pg run
create table sx (
  tx text primary key,
  read_only boolean not null,
  snap_seq int not null,
  commit_seq int
);
insert into sx values
  ('T1', false, 1, 9),  ('T2', false, 2, 8),  ('T3', false, 3, 5),
  ('T4', true, 10, 14), ('T5', false, 11, 16), ('T6', false, 12, 13),
  ('T7', false, 20, 30), ('T8', false, 21, 25), ('T9', false, 22, null),
  ('T10', false, 40, 50), ('T11', false, 41, 60), ('T12', false, 42, 55),
  ('T13', true, 80, 100), ('T14', false, 71, 99), ('T15', false, 72, 75),
  ('T16', false, 110, 120), ('T17', false, 111, 125);

create table rw (reader text not null, writer text not null);
insert into rw values
  ('T1', 'T2'), ('T2', 'T3'),
  ('T4', 'T5'), ('T5', 'T6'),
  ('T7', 'T8'), ('T8', 'T9'),
  ('T10', 'T11'), ('T11', 'T12'),
  ('T13', 'T14'), ('T14', 'T15'),
  ('T16', 'T17'), ('T17', 'T16');

create view answer as
select distinct e1.writer as pivot
from rw e1
join rw e2 on e2.reader = e1.writer;

select * from answer order by pivot;
```

```pg test
select 'answer view mavjud' as test,
       exists (select 1 from pg_views where viewname = 'answer') as ok;
select 'T2 pivot: Tout birinchi commit qildi' as test,
       exists (select 1 from answer where pivot = 'T2') as ok;
select 'T5 chiqarib tashlandi: Tin read-only va Tout uning snapshot''idan keyin commit qilgan' as test,
       not exists (select 1 from answer where pivot = 'T5') as ok;
select 'T8 chiqarib tashlandi: Tout hali commit qilmagan' as test,
       not exists (select 1 from answer where pivot = 'T8') as ok;
select 'T11 chiqarib tashlandi: Tout Tin dan keyin commit qilgan' as test,
       not exists (select 1 from answer where pivot = 'T11') as ok;
select 'faqat T2, T14 va T17 bekor qilinadi' as test,
       (select array_agg(pivot order by pivot) from answer) = array['T14', 'T17', 'T2'] as ok;
```

## Qachon qo'llamaslik kerak

- Retry infratuzilmasi bo'lmasa Serializable'ni yoqmang. U oddiy kodni xavfsiz qiladi, lekin 40001 ni ilova ushlab, butun tranzaksiyani qayta bajarishi shart (23-darsdagi qoidalar). Retry yozilmagan joyda xatolar foydalanuvchiga chiqadi.
- Qoida bitta qatorga tayansa, oddiyroq vosita bor: `SELECT FOR UPDATE` yoki atomik `UPDATE`, unique yoki exclusion constraint, advisory lock (66-68, 72-darslar). SSI bir nechta qator va oraliqqa tayanadigan qoidalar uchun qimmatli.
- Ko'p parallel uzun tranzaksiyali, qaynoq ma'lumotli ish yukida SSI qimmat bo'ladi. README: samaradorlik faol tranzaksiyalar soni ko'paygani sari boshqa darajalarga qaraganda tezroq tushadi. Connection pool bilan ulanishlar sonini cheklash hujjat tavsiyasi.
- Seq scan ko'p bo'lgan so'rovlarda ehtiyot bo'ling: relation lock concurrent yozuvlarning hammasi bilan `rw` qirrasi yaratadi va false positive'larni ko'paytiradi. Indekslarni to'g'rilash yordam beradi.
- Aralash darajalarda SSI'ga ishonmang. Bitta modul Read Committed'da yozsa, qoidani buzishi mumkin.
- Hot standby, logical replika va catalog/temp jadvallarda kafolat yo'q. Replikada izchil o'qish kerak bo'lsa, Repeatable Read va primary'da aniq qulflar ishlatiladi (hujjat tavsiyasi).
- `idle in transaction` sessiyalarni Serializable'da qoldirmang: ularning predicate lock'lari va SSI ma'lumotlari uzoq saqlanadi, yaqin tranzaksiyalarga false positive beradi. `idle_in_transaction_session_timeout` bilan cheklang (28-darsda).

## Production'da

- Log'da 40001 va uning `DETAIL` idagi "Reason code" ni kuzating. Ularning ulushi retry yuklamasini ko'rsatadi; keskin o'sish yangi ish yuki, yangi seq scan yoki yangi uzun tranzaksiyadan darak.
- `select locktype, count(*) from pg_locks where mode = 'SIReadLock' group by locktype` lock'lar tarkibini ko'rsatadi: `relation` lock'larning ko'pligi seq scan va promotion belgisi.
- Promotion tez-tez bo'lsa va false positive o'ssa, `max_pred_locks_per_transaction` ni (restart kerak), `max_pred_locks_per_relation` va `max_pred_locks_per_page` ni (reload yetadi) oshirishni o'ylang; `out of shared memory` xatosi va hint shu parametrga ishora qiladi.
- Hisobot va eksport tranzaksiyalarini `READ ONLY` (kerak bo'lsa `DEFERRABLE`) qiling. Tranzaksiyalarni qisqa tuting, ularda tashqi chaqiruvlar bo'lmasin.
- `default_transaction_isolation = 'serializable'` ni rol yoki baza darajasida qo'yish va hamma ilovalar uchun bir xil retry middleware ishlatish aralash darajalar xavfini yo'qotadi.
- Ulanishlar sonini pool bilan cheklang: faol serializable tranzaksiyalar soni ko'paygani sari xarajat tez o'sadi.

## Xulosa

- Serializable = Repeatable Read + bloklamaydigan kuzatuv (SSI). Concurrent tranzaksiyalar orasidagi `rw` bog'liqliklar kuzatiladi va xavfli `Tin - Tpivot - Tout` tuzilmasi paydo bo'lganda bir tranzaksiya 40001 bilan bekor qilinadi.
- Tizim faqat `Tout` birinchi commit qilganda va (read-only `Tin` bo'lsa) uning snapshot'idan oldin commit qilgan bo'lsa bekor qiladi. False positive bor, anomaliya o'tib ketishi yo'q.
- Predicate lock (`pg_locks`da `SIReadLock`) o'qilganni eslaydi: tuple, page, relation darajalarida, indeks oraliqlari bilan. Seq scan butun relation'ni qulflaydi. Promotion `max_pred_locks_*` bilan boshqariladi.
- `READ ONLY` ko'pincha lock olmaydi; `READ ONLY DEFERRABLE` xavfsiz snapshot kutadi va hech qachon 40001 olmaydi.
- Kafolat faqat hamma tegishli tranzaksiyalar `SERIALIZABLE` bo'lganda, standby va catalog/temp jadvallardan tashqarida amal qiladi; retry majburiy.
- Keyingi dars: subtransaction'lar: SAVEPOINT va PL/pgSQL `EXCEPTION` ichki ishi va ularning narxi.
