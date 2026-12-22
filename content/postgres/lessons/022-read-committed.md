---
n: 22
slug: read-committed
title: "Read Committed ichida: UPDATE qayta tekshiruvi (EvalPlanQual)"
summary: "Read Committed'da UPDATE, DELETE va SELECT FOR UPDATE qatorni buyruq snapshot'i bilan topadi, lekin qator boshqa tranzaksiya tomonidan o'zgartirilgan bo'lishi mumkin. U tranzaksiyaning transactionid qulfida kutadi, commit bo'lsa t_ctid zanjiri bo'ylab oxirgi versiyani bloklaydi va EvalPlanQual bilan WHERE shartini shu versiyada qayta tekshiradi. Repeatable Read'da esa 40001. Website misoli, navbat (queue) xatosi, InitPlan natijasi qayta hisoblanmasligi, ON CONFLICT va MERGE. Zanjir, pg_locks va EXPLAIN laboratoriyada."
duration: 65
sources:
  - id: pg-isolation
    note: "Concurrency Control bobi 'Read Committed Isolation Level': kutish, o'chirilgan qatorni o'tkazib yuborish, WHERE'ni yangi versiyada qayta tekshirish, SELECT FOR UPDATE yangi versiyani bloklaydi, ON CONFLICT DO UPDATE/SELECT va MERGE qoidalari, website.hits misoli va 'nomuvofiq snapshot' izohi"
  - id: src-executor
    note: "executor/README 'EvalPlanQual (READ COMMITTED Update Checking)': so'rov har o'zgargan tuple uchun qayta bajariladi, scan node'lar faqat joriy tuple'larni qaytaradi, faqat target relation qayta olinadi, boshqalari TID bilan; nodeModifyTable.c: TM_Updated tarmog'i, table_tuple_lock FIND_LAST_VERSION, EvalPlanQual, redo_act; execMain.c: InitPlan natijalari ota-estate'dan nusxalanadi"
  - id: rogov
    note: "Kitobning qator darajasidagi qulflar va Read Committed'da UPDATE'ning qayta tekshirilishi haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; darsdagi har bir fakt 19 manba kodi va laboratoriya bilan qayta tekshirilgan"
quiz:
  - q: "A tranzaksiyasi id = 1 qatorni UPDATE qildi va hali commit qilmagan. B (Read Committed) shu qatorni UPDATE qilmoqchi. B nimada kutadi?"
    options:
      - "Qatorning alohida qulfida: lock jadvalida har bir o'zgargan qator uchun yozuv turadi"
      - "A tranzaksiyasining transactionid qulfida: A tugashi bilan B uyg'onadi"
      - "Hech narsani kutmaydi: B o'zi ko'rgan eski versiyani yangilab davom etadi"
      - "Jadvalning ACCESS EXCLUSIVE qulfida, uni A UPDATE bilan olib turadi"
    answer: 1
    explain: "Qator darajasidagi qulf tuple sarlavhasidagi xmax'da turadi, lock jadvalida emas (u millionlab qator uchun to'lib ketar edi). Kutish kerak bo'lganda backend xmax'dagi xid uchun transactionid qulfini so'raydi (XactLockTableWait, ShareLock). Tranzaksiya o'z xid'i uchun ExclusiveLock'ni oxirigacha ushlab turadi: laboratoriyadagi pg_locks ko'rsatadi."
  - q: "Website jadvalida hits = 9 va hits = 10 qatorlar. A: UPDATE website SET hits = hits + 1 (commit qilinmagan). B (Read Committed) shu paytda DELETE FROM website WHERE hits = 10 yubordi, A commit qildi. Nima bo'ladi?"
    options:
      - "B 40001 xatosini oladi, chunki u topgan qator concurrent o'zgartirilgan"
      - "Bitta qator o'chadi: B yangi ma'lumotda 9 dan 10 ga aylangan qatorni topadi"
      - "Ikkala qator ham o'chadi: eski 10 ham, A dan keyingi yangi 10 ham shartga mos keladi"
      - "Hech narsa o'chmaydi: eski 10 endi 11, yangi 10 esa B snapshot'ida yo'q"
    answer: 3
    explain: "B snapshot'i bo'yicha 9 ham, 10 ham bor. Faqat 10 shartga mos: B uni topadi, A tomonidan o'zgartirilganini ko'rib kutadi, commit'dan keyin yangi versiyani (11) bloklaydi va EvalPlanQual shartni qayta tekshiradi: 11 = 10 yolg'on. 9 dan paydo bo'lgan yangi 10 qiymatli versiya B'ning snapshot'ida yo'q, shuning uchun u topilmaydi. Hujjatda aynan shu misol."
  - q: "Ikki ishchi navbatdan vazifa oladi: UPDATE jobs SET state = 'taken' WHERE id = (SELECT id FROM jobs WHERE state = 'new' ORDER BY id LIMIT 1) RETURNING id. Birinchi ishchi commit qilmasdan, ikkinchisi ham shu so'rovni yubordi. Natija (Read Committed)?"
    options:
      - "Ikkinchisi kutadi, so'ng ichki SELECT qayta ishlab keyingi vazifani oladi"
      - "Ikkinchisi kutadi, so'ng `could not serialize access` xatosini oladi"
      - "Ikkalasi bitta vazifani oladi: ichki SELECT natijasi qayta hisoblanmaydi"
      - "Ikkinchisi 0 qator oladi, chunki qayta tekshiruvda state endi 'taken'"
    answer: 2
    explain: "InitPlan chiqishi ota-estate'dan nusxalanadi va EvalPlanQual uni qayta ishga tushirmaydi (execMain.c). Tashqi WHERE'da faqat id sharti bor, u yangi versiyada ham to'g'ri. Yechim: tashqariga AND state = 'new' qo'shish (u holda ikkinchisi 0 qator oladi va qayta urinadi) yoki ichki so'rovda FOR UPDATE SKIP LOCKED ishlatish (ikkinchisi keyingi vazifani oladi)."
  - q: "A qatorni DELETE qilib commit qildi. B (Read Committed) UPDATE ... WHERE id = 1 qilgan edi va A'ni kutayotgan edi. B uyg'ongach nima bo'ladi?"
    options:
      - "UPDATE o'chirilgan qatorni o'tkazib, xatosiz tugaydi"
      - "`could not serialize access due to concurrent delete` xatosi chiqadi"
      - "B o'z snapshot'idagi eski versiya asosida qatorni qayta yaratadi"
      - "B kutishda qoladi, chunki o'chirilgan qator qulfi bo'shamaydi"
    answer: 0
    explain: "nodeModifyTable.c: table_tuple_lock TM_Deleted qaytarsa 'tuple already deleted; nothing to do' va NULL qaytariladi, ya'ni qator o'tkazib yuboriladi. Repeatable Read va Serializable'da esa xuddi shu holat 'could not serialize access due to concurrent delete' xatosi beradi."
  - q: "EvalPlanQual UPDATE ... FROM yoki ko'p jadvalli SELECT FOR UPDATE da qayta tekshirishni qanday bajaradi?"
    options:
      - "Butun so'rovni qayta rejalashtirib, hamma jadvallarni yangi snapshot bilan qaytadan o'qiydi"
      - "Faqat o'zgargan qatorda WHERE filtrini qayta baholaydi, join shartlari esa tekshirilmaydi"
      - "Join va WHERE'ni qayta tekshirmaydi: target qatorning yangi versiyasi shundayligicha yangilanadi"
      - "So'rov qayta ishlaydi, lekin scan node'lar faqat shu join'dagi joriy tuple'larni qaytaradi"
    answer: 3
    explain: "executor README: har o'zgargan tuple uchun so'rov qayta bajariladi, relation scan'lar faqat joriy tuple'larni qaytaradi. UPDATE/DELETE/MERGE'da faqat target jadval qayta olinadi; qulflanmaydigan jadvallar uchun join natijasidagi TID saqlanib qayta olinadi (ValuesScan va FunctionScan uchun butun qator qiymati). Rejalashtirish qayta bajarilmaydi."
  - q: "Read Committed'da SELECT * FROM acc WHERE id = 1 FOR UPDATE qatorni boshqa tranzaksiya yangilab commit qilgunicha kutdi. Mijozga qaysi versiya qaytadi?"
    options:
      - "Eski versiya: buyruq snapshot'ida aynan shu versiya ko'ringan edi"
      - "Ikkala versiya: avval snapshot'dagisi, keyin yangisi qaytadi"
      - "Yangi versiya: aynan o'sha oxirgi versiya bloklanadi va qaytariladi"
      - "Hech qaysi: `could not serialize access` (40001) xatosi chiqadi"
    answer: 2
    explain: "nodeLockRows.c Read Committed'da TUPLE_LOCK_FLAG_FIND_LAST_VERSION bilan oxirgi versiyani bloklaydi (Repeatable Read'da bu bayroq qo'yilmaydi va xato chiqadi). Shundan keyin EvalPlanQual qayta tekshiradi va natija o'sha, oxirgi versiyadan olinadi. Shu sababli SELECT ... FOR UPDATE o'qish-yozish mantiqida lost update'ning arzon yechimi."
  - q: "Read Committed mexanizmi nega 'nomuvofiq snapshot' beradi deyiladi?"
    options:
      - "UPDATE o'zi yangilayotgan qatorlarning yangi versiyasini ko'radi, qolgan qatorlarni esa eski holatda"
      - "Snapshot buyruq davomida muntazam yangilanadi, shuning uchun turli qatorlar turli paytdan o'qiladi"
      - "UPDATE umuman snapshot ishlatmaydi va har qatorning eng oxirgi versiyasini to'g'ridan-to'g'ri o'qiydi"
      - "EvalPlanQual faqat SELECT'da ishlaydi, shuning uchun UPDATE eski versiyalarni yangilab yuboradi"
    answer: 0
    explain: "Hujjat: updating command bir xil qatorlar ustidagi concurrent o'zgarishlarni ko'radi, lekin ularning boshqa qatorlardagi ta'sirini ko'rmaydi. Shu sababli oddiy, aniq qatorga qaratilgan UPDATE (bal = bal + 100 WHERE acctnum = ...) ayni muddao, murakkab qidiruv shartli buyruqlar esa kutilmagan natija beradi."
task:
  title: "Yangilanish zanjirining oxirgi versiyasi"
  prompt: |
    Read Committed'da UPDATE kutganidan keyin `table_tuple_lock` `TUPLE_LOCK_FLAG_FIND_LAST_VERSION` bilan `t_ctid` zanjiri bo'ylab qatorning oxirgi versiyasiga boradi. Zanjir oxirida tuple'ning `t_ctid` i o'ziga ishora qiladi.

    `acc` jadvalida bitta qator uch marta yangilangan va `tuples` view'si sahifadagi tuple'lar uchun `lp` (satr raqami) va `next_lp` (`t_ctid` ko'rsatgan satr) ni beradi. `latest` view'si `lp = 1` dan boshlab zanjirni oxirigacha yurib, `start_lp`, `last_lp` (oxirgi versiyaning satr raqami) va `hops` (nechta qadam) ni qaytarishi kerak.

    Boshlang'ich view faqat bitta qadamni bajaradi. Uni rekursiv CTE bilan to'g'rilang: zanjir `next_lp` o'ziga teng bo'lganda tugaydi.
  lang: sql
  starter: |
    create extension pageinspect;
    create table acc (id int primary key, bal int) with (autovacuum_enabled = off);
    insert into acc values (1, 100);
    update acc set bal = 110 where id = 1;
    update acc set bal = 120 where id = 1;
    update acc set bal = 130 where id = 1;

    create view tuples as
    select lp, (t_ctid::text::point)[1]::int as next_lp
    from heap_page_items(get_raw_page('acc', 0))
    where t_xmin is not null;

    create view latest as
    select t1.lp as start_lp, t2.lp as last_lp, 1 as hops
    from tuples t1
    join tuples t2 on t2.lp = t1.next_lp
    where t1.lp = 1;

    select * from latest;
  solution: |
    create extension pageinspect;
    create table acc (id int primary key, bal int) with (autovacuum_enabled = off);
    insert into acc values (1, 100);
    update acc set bal = 110 where id = 1;
    update acc set bal = 120 where id = 1;
    update acc set bal = 130 where id = 1;

    create view tuples as
    select lp, (t_ctid::text::point)[1]::int as next_lp
    from heap_page_items(get_raw_page('acc', 0))
    where t_xmin is not null;

    create view latest as
    with recursive walk(lp, next_lp, hops) as (
      select lp, next_lp, 0 from tuples where lp = 1
      union all
      select t.lp, t.next_lp, w.hops + 1
      from walk w
      join tuples t on t.lp = w.next_lp
      where w.next_lp <> w.lp
    )
    select 1 as start_lp, lp as last_lp, hops
    from walk
    order by hops desc
    limit 1;

    select * from latest;
  solutionNotes: |
    - Rekursiv CTE zanjirni `next_lp` bo'ylab yuradi. To'xtash sharti `w.next_lp <> w.lp`: oxirgi versiyaning `t_ctid` i o'ziga qaraydi, shartsiz tsikl cheksiz bo'lar edi. `hops` ning eng kattasi oxirgi versiyani beradi.
    - Natija: `start_lp` 1, `last_lp` 4, `hops` 3: uch `UPDATE` uch qadam. Bu `table_tuple_lock` ning FIND_LAST_VERSION rejimi qiladigan ishning SQL ko'rinishi, faqat u zanjir bo'ylab har qadamda tuple'ning xmax'ini ham tekshiradi (o'chirilgan bo'lsa TM_Deleted, boshqa sahifaga ko'chgan bo'lsa ctid orqali boradi).
    - Zanjir bitta sahifa ichida ko'rinadi, chunki jadval kichik. Katta jadvalda yangi versiya boshqa sahifaga tushishi mumkin va `t_ctid` (blok, satr) juftligidir: biz faqat satr raqamini oldik.
    - Real UPDATE bu zanjirga faqat o'z qatori kutganda tushadi. Qator hech kim tomonidan o'zgartirilmagan bo'lsa, yo'l oddiy: topildi, yangiladi.
  checklist:
    - "view bitta qator qaytaradi: start_lp 1"
    - "last_lp zanjirning oxirgi tuple'i (4)"
    - "hops zanjirdagi qadamlar soni (3)"
    - "rekursiya next_lp o'ziga teng bo'lganda to'xtaydi"
---

## Muammo

Bir jamoa ish navbatini jadvalda saqlaydi. Har ishchi vazifani bitta so'rov bilan "oladi": `UPDATE jobs SET state = 'taken' WHERE id = (SELECT id FROM jobs WHERE state = 'new' ORDER BY id LIMIT 1) RETURNING id`. Bitta ishchi bilan ishlaydi. Ikkinchi ishchi qo'shilgach ba'zi vazifalar ikki marta bajarila boshlaydi. Qulf yo'q, xato yo'q, jurnalda ham hech narsa: ikkala `UPDATE` ham muvaffaqiyatli tugagan va ikkalasi bir xil `id` qaytargan.

Ikkinchi holat hujjatning o'zida: `website` jadvalida `hits = 9` va `hits = 10` ikki qator. Bir sessiya `UPDATE website SET hits = hits + 1`, boshqasi shu paytda `DELETE FROM website WHERE hits = 10`. Birinchi `UPDATE` tugagach jadvalda 10 va 11 turibdi, `DELETE` esa hech narsani o'chirmagan, garchi oldin ham keyin ham 10 qiymatli qator bor edi.

Ikkala holat bir mexanizmning natijasi: Read Committed'da yozuvchi buyruq o'z snapshot'idagi qatorni topadi, lekin yozayotganda boshqasi allaqachon o'zgartirgan bo'lishi mumkin. Shunda nima qilishi kerakligi qoidalar to'plami, nomi EvalPlanQual.

## Asosiy g'oya

Read Committed'dagi `UPDATE`, `DELETE` va `SELECT FOR UPDATE` qatorlarni buyruq boshidagi snapshot bilan qidiradi (21-dars), xuddi oddiy `SELECT` kabi. Topilgan qator uchun keyingi savol: u hozir ham o'sha holatdami? Tuple sarlavhasidagi `xmax` (20-dars) shuni aytadi. Uch holat bor:

1. **xmax yo'q yoki o'sha tranzaksiya rollback qilgan**: qator o'zgarmagan, oddiy yangilash davom etadi.
2. **xmax boshqa ishlayotgan tranzaksiyaniki**: buyruq kutadi. Birinchi tranzaksiya rollback qilsa, hamma ish tugallanmagandek davom etadi (1-holat). Commit qilsa, keyingi qadam uning qanday o'zgartirganiga bog'liq.
3. **xmax commit bo'lgan o'zgartirish yoki o'chirish**: qator o'chirilgan bo'lsa o'tkazib yuboriladi (0 qator, xato yo'q). Yangilangan bo'lsa oxirgi versiya topiladi, bloklanadi va `WHERE` sharti shu versiyada qayta tekshiriladi. Shart bajarilsa buyruq yangi versiya ustida ishlaydi, bajarilmasa qator o'tkazib yuboriladi.

Repeatable Read va Serializable'da 2-holatdan keyin commit bo'lgan o'zgartirish `could not serialize access due to concurrent update` (o'chirish bo'lsa `concurrent delete`) xatosi beradi: ular snapshot'dan keyin o'zgargan qatorga tegmaydi (23-dars).

| Boshqa tranzaksiya | Read Committed | Repeatable Read, Serializable |
|---|---|---|
| hali ishlayapti | kutadi | kutadi |
| rollback qildi | davom etadi, eski versiyani yangilaydi | davom etadi |
| qatorni yangiladi va commit | oxirgi versiyani bloklaydi, WHERE'ni qayta tekshiradi | 40001 (concurrent update) |
| qatorni o'chirdi va commit | qatorni o'tkazib yuboradi | 40001 (concurrent delete) |

### Ikki sessiyada: hisobni yangilash

Oddiy holat, `bal = bal + ...`:

| Vaqt | Sessiya A | Sessiya B (Read Committed) |
|---|---|---|
| 1 | `BEGIN; UPDATE acc SET bal = bal + 10 WHERE id = 1;` | |
| 2 | | `UPDATE acc SET bal = bal + 20 WHERE id = 1;` kutadi |
| 3 | `COMMIT;` | uyg'onadi, yangi versiyada hisoblaydi: `bal` 100 emas, 110 edi, natija 130 |

B o'zining snapshot'ida 100 ni ko'rgan, lekin natija 120 emas, 130: `bal = bal + 20` ifodasi oxirgi versiyaning qiymati ustida hisoblandi. Shu sababli bu shakl lost update'dan himoyalangan (21-dars), ilovada hisoblangan literal esa yo'q.

### Website misoli

| Vaqt | Sessiya A | Sessiya B (Read Committed) |
|---|---|---|
| 1 | `BEGIN; UPDATE website SET hits = hits + 1;` (9 va 10 endi 10 va 11) | |
| 2 | | `DELETE FROM website WHERE hits = 10;` snapshot'da 9 va 10 bor, 10 mos, A uni o'zgartirgan: kutadi |
| 3 | `COMMIT;` | oxirgi versiya 11: shart `hits = 10` endi yolg'on, qator o'tkazib yuboriladi, 0 qator |

B 9 dan paydo bo'lgan yangi "10" ni ko'rmaydi: u B'ning snapshot'ida yo'q. Shu tufayli hujjat Read Committed'ni murakkab qidiruv shartli buyruqlar uchun mos emas deb hisoblaydi: buyruq boshqa qatorlardagi o'zgarishlarni ko'rmay, faqat o'zi urinayotgan qatorlarning yangi versiyasini ko'radi.

## Chuqurroq: executor ichida

### Kutish: transactionid qulfi

Qator qulfi tuple'ning o'zida turadi (`xmax` va bayroqlar), lock jadvalida emas, aks holda bir `UPDATE` millionlab yozuv talab qilar edi. Kutish kerak bo'lganda backend o'zgartiruvchi tranzaksiyaning xid'i uchun `transactionid` qulfini `ShareLock` rejimida so'raydi (`XactLockTableWait`). Tranzaksiya o'z xid'ining qulfini `ExclusiveLock` bilan boshidan oxirigacha ushlab turadi, shuning uchun kutayotgan ham u tugaguncha uyg'onmaydi. Laboratoriya buni ko'rsatadi. Kutayotganlar `pg_locks` da `granted = false` bilan, `pg_stat_activity` da `wait_event = transactionid` bilan ko'rinadi. Navbat uzun bo'lsa va ikki tranzaksiya bir-birini kutsa, `deadlock_timeout` dan keyin deadlock detektori ularni topadi va bittasini `40P01` bilan to'xtatadi.

### TM_Updated: zanjirdan oxirgi versiyaga

`nodeModifyTable.c` dagi `ExecUpdate` tuple'ni yangilashni urinadi, `table_tuple_update` esa qatorni boshqa tranzaksiya o'zgartirganini `TM_Updated` bilan qaytaradi (u kutishdan keyin, commit bo'lsagina). Shu tarmoqda:

1. Repeatable Read/Serializable bo'lsa `could not serialize access due to concurrent update` xatosi.
2. Aks holda `table_tuple_lock(... TUPLE_LOCK_FLAG_FIND_LAST_VERSION)`: u `t_ctid` zanjiri bo'ylab oxirgi versiyaga boradi (20-dars, laboratoriyada zanjirni o'zingiz ko'rasiz) va uni bloklaydi.
3. Natija `TM_Ok` bo'lsa `EvalPlanQual` chaqiriladi. U `NULL` qaytarsa shart endi bajarilmaydi va qator o'tkazib yuboriladi.
4. Aks holda yangi qiymatlar oxirgi versiyadan olinadi va `redo_act` bilan yangilash qaytadan urinib ko'riladi. (U yana `TM_Updated` olishi mumkin: zanjir hali uzayishi mumkin, jarayon takrorlanadi.)
5. `TM_Deleted` bo'lsa qator o'chirilgan, ish yo'q. `TM_SelfModified` esa shu tranzaksiya o'zi allaqachon o'zgartirgan qatorga chiqib qolgani: o'zining shu buyrug'i qilgan bo'lsa ortiqcha yangilash e'tiborsiz qoldiriladi, boshqa buyruq (masalan trigger) qilgan bo'lsa `tuple to be updated was already modified by an operation triggered by the current command` xatosi.

`DELETE` va `MERGE` ham xuddi shu sxemada ishlaydi. `SELECT FOR UPDATE/SHARE` Read Committed'da `nodeLockRows.c` ichida `FIND_LAST_VERSION` bayrog'i bilan oxirgi versiyani bloklaydi va qaytaradi (Repeatable Read'da bayroq qo'yilmaydi, shuning uchun xato chiqadi).

### EvalPlanQual: so'rovni qayta ishga tushirish

Qayta tekshirish "faqat WHERE'ni qayta baholash" emas. Executor README: har o'zgargan tuple (yoki `SELECT FOR UPDATE` uchun tuple'lar to'plami) uchun so'rov noldan qayta ishga tushiriladi, faqat relation scan node'lar o'zgartirilgan: ular faqat joriy tuple'larni qaytaradi (asl yoki yangilangan va bloklangan versiyalar). So'rov tuple qaytarsa, tuple shartlardan o'tgan (va `UPDATE` uchun chiqish yangi qator qiymatidir); qaytarmasa o'tmagan. Tafsilotlar:

- `UPDATE/DELETE/MERGE`da faqat target jadval qayta olinadi. `SELECT FOR UPDATE`da bir nechta jadval bo'lsa, qayta tekshirishdan oldin hammasining joriy versiyasi bloklanadi.
- Bloklanmaydigan jadvallar (masalan `UPDATE ... FROM other`dagi `other`) uchun join natijasiga TID qo'shiladi va qayta tekshirishda aynan shu TID bo'yicha qator qayta olinadi: ya'ni boshqa jadvalning yangi qatori emas, avval join qilingan o'sha qator ishlatiladi. `VALUES` va funksiya skanerlarida TID yo'q, shuning uchun butun qator qiymati join chiqishida olib yuriladi.
- `InitPlan` natijalari (masalan ichki `(SELECT ...)`) qayta hisoblanmaydi: qayta tekshirish estate'iga ota estate'dan nusxalanadi. Navbat misolidagi xatoning sababi shu.
- `UPDATE` va `SELECT FOR UPDATE` ning target ro'yxatida set-returning funksiyalar taqiqlangan: qayta tekshirish bitta tuple chiqarishi shart.

### ON CONFLICT va MERGE

`INSERT ... ON CONFLICT DO UPDATE` Read Committed'da "yoki qo'shiladi yoki yangilanadi" degan kafolatga ega: unga snapshot'da ko'rinmagan boshqa tranzaksiyaning qatori to'qnashsa ham, `UPDATE` o'sha qatorni o'zgartiradi. `DO SELECT` ham xuddi shunday: boshqa tranzaksiya tugashini kutadi va commit bo'lgan to'qnashuvchi qatorni qaytaradi. `ON CONFLICT DO NOTHING` esa snapshot'ga ko'rinmaydigan o'zgarish tufayli qatorni qo'shmasligi mumkin. `MERGE` da `UPDATE`/`DELETE` bir vaqtda o'zgartirilgan qatorga kelsa va join sharti hamon bajarilsa, `UPDATE` kabi yangi versiyada ishlaydi, lekin har `WHEN` sharti birinchisidan boshlab qayta baholanadi. Qator o'chirilsa yoki join sharti buzilsa `NOT MATCHED` tarmoqlari ko'rib chiqiladi. Unique indeksga dublikat tushsa MERGE qayta urinmaydi, xato beradi.

## Misol: zanjir, qulf va rejani ko'rish

Birinchi blok `acc` jadvalida bitta qatorni uch marta yangilaydi va `t_ctid` zanjirini ko'rsatadi, so'ng uni rekursiv CTE bilan oxirigacha yuradi (`table_tuple_lock` ning FIND_LAST_VERSION qadamining SQL ko'rinishi).

```pg run
create extension pageinspect;
create table acc (id int primary key, bal int) with (autovacuum_enabled = off);
insert into acc values (1, 100);
update acc set bal = 110 where id = 1;
update acc set bal = 120 where id = 1;
update acc set bal = 130 where id = 1;
create view tuples as
select lp, (t_ctid::text::point)[1]::int as next_lp
from heap_page_items(get_raw_page('acc', 0))
where t_xmin is not null;
select * from tuples order by lp;
with recursive walk(lp, next_lp, hops) as (
  select lp, next_lp, 0 from tuples where lp = 1
  union all
  select t.lp, t.next_lp, w.hops + 1
  from walk w join tuples t on t.lp = w.next_lp
  where w.next_lp <> w.lp
)
select lp as last_lp, hops from walk order by hops desc limit 1;
```

```text
 lp | next_lp
----+---------
 1  | 2
 2  | 3
 3  | 4
 4  | 4
(4 rows)

 last_lp | hops
---------+------
 4       | 3
(1 row)
```

Jadvalda to'rt tuple: har biri keyingisiga ishora qiladi (1 dan 2, 2 dan 3, 3 dan 4), to'rtinchisi o'ziga: zanjirning oxiri. Rekursiya 1 dan boshlab 3 qadamda 4 ga yetadi. Boshqa tranzaksiya qatorni uch marta o'zgartirib commit qilsa, kutgan `UPDATE` aynan shu yo'ldan oxirgisiga boradi (u zanjirni bitta SQL so'rovi bilan emas, tuple'dan tuple'ga o'tib yuradi va har qadamda xmax holatini ham tekshiradi).

Ikkinchi blok transaction ichida o'zgartirgan tranzaksiya qaysi qulflarni ushlab turishini ko'rsatadi.

```pg run
create table acc (id int primary key, bal int);
insert into acc values (1, 100);
begin;
update acc set bal = bal + 1 where id = 1;
select locktype, mode, granted, (transactionid::text = pg_current_xact_id()::text) as mine
from pg_locks
where pid = pg_backend_pid() and locktype = 'transactionid';
select c.relname, l.mode
from pg_locks l join pg_class c on c.oid = l.relation
where l.pid = pg_backend_pid() and l.locktype = 'relation' and c.relname in ('acc', 'acc_pkey')
order by 1, 2;
rollback;
```

```text
 locktype      | mode          | granted | mine
---------------+---------------+---------+------
 transactionid | ExclusiveLock | t       | t
(1 row)

 relname  | mode
----------+------------------
 acc      | RowExclusiveLock
 acc_pkey | RowExclusiveLock
(2 rows)
```

`UPDATE` o'z xid'i uchun `transactionid` `ExclusiveLock` ni oldi (`mine` = `t`): aynan shu qulfni kutayotgan boshqa tranzaksiya `ShareLock` bilan so'raydi va tranzaksiya tugagunicha beriladi. Jadval va uning indeksi uchun `RowExclusiveLock`: oddiy yozish qulfi, `SELECT` bilan ham, boshqa `UPDATE` bilan ham to'qnashmaydi. Qatorning o'zi uchun lock jadvalida yozuv yo'q: u tuple sarlavhasida.

Uchinchi blok navbat so'rovining rejasini ko'rsatadi. Ichki `SELECT` bir marta bajariladigan `InitPlan` bo'ladi va EvalPlanQual uni qayta hisoblamaydi.

```pg run
create table jobs (id int primary key, state text not null);
insert into jobs select g, 'new' from generate_series(1, 3) g;
explain (costs off)
update jobs set state = 'taken'
where id = (select id from jobs where state = 'new' order by id limit 1)
  and state = 'new'
returning id;
explain (costs off)
select id from jobs where state = 'new' order by id limit 1
for update skip locked;
```

```text
Update on jobs
  InitPlan expr_1
    ->  Limit
          ->  Index Scan using jobs_pkey on jobs jobs_1
                Filter: (state = 'new'::text)
  ->  Index Scan using jobs_pkey on jobs
        Index Cond: (id = (InitPlan expr_1).col1)
        Filter: (state = 'new'::text)

Limit
  ->  LockRows
        ->  Index Scan using jobs_pkey on jobs
              Filter: (state = 'new'::text)
```

Reja: `InitPlan` ichki so'rovni bir marta hisoblaydi, tashqi `UPDATE` esa `id = (InitPlan).col1` bo'yicha qatorni qidiradi. Ikkinchi ishchi birinchisini kutib, uyg'ongach shu hisoblangan `id` qiymati bilan qayta tekshiradi. Faqat `state = 'new'` sharti qo'shilgani uchun u yangi versiyada ("taken") bajarilmaydi va ikkinchi ishchi 0 qator oladi. Shart bo'lmasa edi, `id = 1` yana to'g'ri chiqib, ikkinchi ishchi ham o'sha vazifani olardi. `FOR UPDATE SKIP LOCKED` rejasida esa `LockRows` node'i bor: u bloklangan qatorlarni kutmasdan o'tkazib yuboradi va ikkinchi ishchiga keyingi vazifa tushadi.

Ikki sessiyada navbat holati:

| Vaqt | Sessiya A | Sessiya B (Read Committed) |
|---|---|---|
| 1 | `BEGIN; UPDATE jobs SET state = 'taken' WHERE id = (SELECT id FROM jobs WHERE state = 'new' ORDER BY id LIMIT 1) RETURNING id;` natija 1 | |
| 2 | | xuddi shu so'rov: ichki so'rov 1 ni topadi, A uni o'zgartirgan: kutadi |
| 3 | `COMMIT;` | oxirgi versiyada `id = 1` hamon to'g'ri: yana 1 qaytaradi (xato) |

Tashqariga `AND state = 'new'` qo'shilsa 3-qadamda B 0 qator oladi va qayta urinadi. `FOR UPDATE SKIP LOCKED` bilan B 2 ni oladi va kutmaydi: bu navbatlar uchun to'g'ri shakl (71-dars).

### Mashq: yangilanish zanjirining oxirgi versiyasi

Starter faqat bitta qadamni bajaradi (1 dan 2 gacha). Uni oxirgi versiyagacha yuradigan rekursiv so'rovga aylantiring.

```pg run
create extension pageinspect;
create table acc (id int primary key, bal int) with (autovacuum_enabled = off);
insert into acc values (1, 100);
update acc set bal = 110 where id = 1;
update acc set bal = 120 where id = 1;
update acc set bal = 130 where id = 1;

create view tuples as
select lp, (t_ctid::text::point)[1]::int as next_lp
from heap_page_items(get_raw_page('acc', 0))
where t_xmin is not null;

create view latest as
select t1.lp as start_lp, t2.lp as last_lp, 1 as hops
from tuples t1
join tuples t2 on t2.lp = t1.next_lp
where t1.lp = 1;

select * from latest;
```

```pg test
select 'view bitta qator qaytaradi' as test,
       (select count(*) from latest) = 1 as ok;
select 'start_lp 1' as test,
       (select start_lp from latest) = 1 as ok;
select 'last_lp zanjirning oxirgi tuple''i (4)' as test,
       (select last_lp from latest) = 4 as ok;
select 'hops 3 qadam' as test,
       (select hops from latest) = 3 as ok;
select 'oxirgi tuple o''ziga ishora qiladi' as test,
       (select next_lp = lp from tuples where lp = (select last_lp from latest)) as ok;
```

## Qachon qo'llamaslik kerak

- **Read Committed'da "o'qi, hisobla, yoz" qilmang.** `SELECT bal`, ilovada +10, `UPDATE SET bal = 110`: EvalPlanQual literalni qayta hisoblamaydi. Ifodani `UPDATE` ichiga ko'chiring (`bal = bal + 10`), `SELECT ... FOR UPDATE` ishlating yoki Repeatable Read va qayta urinishni tanlang.
- **Murakkab qidiruv shartli `UPDATE/DELETE` ga ishonmang.** Qoida faqat o'zgargan qatorning yangi versiyasini qayta tekshiradi. Boshqa qatorlarning o'zgarishlari (website misoli), agregat yoki ichki `SELECT` natijalari (navbat misoli) yangilanmaydi.
- **Navbatda `LIMIT 1` + `UPDATE`ni qulfsiz yozmang.** Tashqi shartga navbat holati (`state = 'new'`) ni qo'shing yoki `FOR UPDATE SKIP LOCKED` ishlating.
- **EvalPlanQual "tezkor" yo'l emas.** Kutish, qulflash va so'rovni qayta ishga tushirish qimmat. Bir qatorni ko'p sessiya yangilasa, ular navbatga tizilib kutadi (hot row): arxitektura bilan hal qiling (shard qilingan hisoblagich, yig'ma yozuvlar).
- **Repeatable Read'da bu mexanizm yo'q.** U yerda o'zgargan qatorga tegish xato: ilova qayta urinishi kerak (23-dars).

## Production'da

- Uzoq `UPDATE` kutishlari `pg_stat_activity` da `wait_event_type = Lock`, `wait_event = transactionid` bilan ko'rinadi. Kimni kutayotganini `pg_blocking_pids(pid)` aytadi.
- Cheksiz kutishdan himoya: `lock_timeout` (qulf uchun), `statement_timeout` va `idle_in_transaction_session_timeout`: biror sessiya commit qilmay turib qolsa, boshqalar uni abadiy kutadi (28-dars).
- Navbat va "vazifani ol" so'rovlari uchun `FOR UPDATE SKIP LOCKED` (71-dars), "agar band bo'lsa darhol xato" uchun `NOWAIT`.
- Bir tranzaksiyada bir nechta qatorni bir tartibda yangilang (masalan `ORDER BY id`): har xil tartib deadlock'ning eng ko'p uchraydigan sababi, `40P01` ni retry bilan yuting (21-dars).
- `ON CONFLICT DO UPDATE` ni tez-tez to'qnashadigan kalitlarda ishlatsangiz ham har urinish tuple versiyasini yaratadi: bloat yig'ilishini kuzating.

## Xulosa

- Read Committed'da yozuvchi buyruq qatorni snapshot bilan topadi, so'ng boshqa tranzaksiyaning o'zgartirishini xmax orqali ko'radi va uning transactionid qulfida kutadi. Rollback bo'lsa davom etadi, o'chirish bo'lsa qatorni o'tkazib yuboradi.
- Yangilanish commit bo'lsa `table_tuple_lock` `t_ctid` zanjiri bo'ylab oxirgi versiyani bloklaydi (FIND_LAST_VERSION), `EvalPlanQual` shartni qayta tekshiradi va yangilash shu versiyada qaytadan urinib ko'riladi. Repeatable Read va Serializable bu yerda 40001 beradi.
- EvalPlanQual so'rovni qayta ishga tushiradi: scan'lar faqat joriy tuple'larni qaytaradi, target jadval qayta olinadi, boshqalar TID bo'yicha o'sha join qilingan qatorlarga qaytadi, InitPlan natijalari esa qayta hisoblanmaydi.
- Natijada buyruq nomuvofiq ko'rinishni oladi: o'z qatorlarining yangi versiyasini ko'radi, boshqa qatorlardagi o'zgarishlarni ko'rmaydi. Aniq qatorga qaratilgan `bal = bal + 100` xavfsiz, murakkab shartli buyruqlar (website, navbat) esa kutilmagan natija beradi.
- Navbat uchun `AND state = 'new'` yoki `FOR UPDATE SKIP LOCKED`; ilovada hisoblangan qiymat uchun `FOR UPDATE` yoki ifodani UPDATE ichiga olish.
- Keyingi dars: Repeatable Read'da shu holat nega xato bilan tugaydi va snapshot isolation anomaliyalari qanday.
