---
n: 63
slug: executor-jit
title: "Executor modeli (Volcano) va JIT"
summary: "Executor tayyor reja daraxtini demand-pull konveyer sifatida bajaradi: har tugun chaqirilganda keyingi qatorni qaytaradi yoki NULL, ota tugun bolalarini o'zi chaqiradi (Volcano modeli, Graefe 1994). Reja daraxti faqat o'qiladi, o'zgaruvchan holat parallel PlanState daraxtida saqlanadi; ifodalar ExprState ichida yassi qadamlar massivi bo'lib, interpretatsiya qilinadi yoki JIT bilan LLVM orqali native kodga kompilyatsiya qilinadi. Pipeline'ni uzadigan tugunlar (Sort, Hash qurish, agregatsiya) hamma kirishni kutadi, LIMIT esa konveyerni erta to'xtatadi. JIT ifoda hisoblash va tuple deforming'ni tezlashtiradi, qarori reja narxiga qarab plan paytida (jit_above_cost 100000, jit_inline_above_cost va jit_optimize_above_cost 500000) qabul qilinadi; PostgreSQL 19 da jit default'da o'chiq. Laboratoriyada JIT mavjud emas, demand-pull esa EXPLAIN ANALYZE bilan ko'rsatiladi."
duration: 55
sources:
  - id: volcano
    note: "Graefe, Volcano modeli: operatorlar bir xil next() interfeysi orqali chaqiriladi va qatorlar konveyer bo'ylab talab bo'yicha (demand-driven) uzatiladi. Maqola oflayn, bu yerda faqat modelning umumiy g'oyasi keltirilgan"
  - id: src-executor
    note: "executor/README: reja daraxti demand-pull konveyer, har tugun keyingi qatorni yoki NULL qaytaradi; scan direction va rescan; Plan, PlanState, Expr va ExprState to'rt tugun sinfi; reja daraxti faqat o'qiladi, o'zgaruvchan holat PlanState daraxtida; ExprState yassi steps[] massivi, interpretatsiya va native kodga kompilyatsiya uchun"
  - id: pg-jit
    note: "JIT bobi: LLVM bilan --with-llvm qurilganda, tezlashtiriladigan amallar (ifoda hisoblash va tuple deforming), inlining va optimizatsiya, qaror reja narxi bo'yicha plan paytida (jit_above_cost, jit_inline_above_cost, jit_optimize_above_cost), EXPLAIN'dagi JIT bo'limi. config.sgml va release-19.sgml: jit default'i PostgreSQL 19 da off"
quiz:
  - q: "Executor modeli haqida qaysi gap to'g'ri?"
    options:
      - "Har bir tugun o'z kirishini to'liq o'qib bo'lgach, natijani ota tugunga bir yo'la beradi"
      - "Planner natija qatorlarini oldindan hisoblaydi, executor esa ularni klientga yuboradi xolos"
      - "Har bir reja tuguni uchun alohida jarayon ochilib, qatorlar shu jarayonlar orasida oqib o'tadi"
      - "Har tugun chaqirilganda keyingi qatorni yoki NULL qaytaradi, kerak bo'lsa bolasini chaqiradi"
    answer: 3
    explain: "executor README: reja daraxti demand-pull konveyer, har tugun chaqirilganda keyingi chiqish qatorini yoki qator qolmasa NULL qaytaradi, skan bo'lmagan tugun esa kirish qatorlarini olish uchun bolalarini chaqiradi. Bu Volcano (iterator) modeli; parallel bajarishdagina alohida jarayonlar ishtirok etadi (60-darsda)."
  - q: "SELECT * FROM events WHERE kind = 'k3' LIMIT 5 so'rovida EXPLAIN ANALYZE da Seq Scan actual rows=5 va Rows Removed by Filter: 26 ko'rsatdi, jadvalda 30 000 qator bor. Bu nimani isbotlaydi?"
    options:
      - "Statistika noto'g'ri: planner 30 000 o'rniga 31 ta qator bor deb hisoblagan"
      - "Limit beshta qatorni olgach skanni to'xtatdi, jadvalning qolgan qismi o'qilmadi"
      - "Filtr aslida indeks bo'yicha ishladi, EXPLAIN esa uni Seq Scan deb ko'rsatdi"
      - "Jadval to'liq o'qildi, Rows Removed by Filter esa oxirgi sahifani sanaydi"
    answer: 1
    explain: "Limit beshinchi qatorni olgach bolasini boshqa chaqirmaydi, shuning uchun skan to'xtaydi: 5 mos qatorga 26 mos kelmagan qator o'qilgan, qolgan 30 000 dan ko'pi tegilmagan. Bu demand-pull modelning to'g'ridan-to'g'ri natijasi."
  - q: "SELECT * FROM events ORDER BY user_id LIMIT 5 so'rovida user_id bo'yicha indeks yo'q. EXPLAIN ANALYZE da Limit ostida Sort bor, Sort ostidagi Seq Scan esa actual rows=30000. Nega Limit erta to'xtatolmadi?"
    options:
      - "Sort blocking tugun: birinchi qatorni berishdan oldin butun kirishni o'qiydi"
      - "Limit erta to'xtatishni bevosita Seq Scan ustida turgandagina bajaradi"
      - "Planner LIMIT'ni Sort'dan keyinga surib qo'ygan, ANALYZE qilinsa to'xtaydi"
      - "work_mem yetmadi: sort xotiraga sig'sa, Seq Scan besh qatordan keyin to'xtardi"
    answer: 0
    explain: "Eng kichik user_id qaysi qatorda ekanini hamma qatorni ko'rmasdan bilib bo'lmaydi. Sort (top-N heapsort bilan bo'lsa ham) birinchi chiqish qatorini berishdan oldin butun kirishni o'qiydi. Indeks tartiblangan o'qishni beradi va Limit konveyerni erta to'xtatadi."
  - q: "Reja daraxti (Plan) va PlanState daraxti nega ikkita?"
    options:
      - "Biri SELECT so'rovlari uchun, ikkinchisi ma'lumot yozadigan so'rovlar uchun quriladi"
      - "PlanState daraxti parallel so'rovlarda worker'larga holat uzatish uchungina yaratiladi"
      - "Reja daraxti faqat o'qiladi va qayta ishlatiladi, o'zgaruvchan holat PlanState'da turadi"
      - "Planner ikkita nomzod rejani alohida daraxt qilib quradi va ijroda arzonini tanlaydi"
    answer: 2
    explain: "executor README: ijro boshlanishida reja daraxtiga parallel PlanState daraxti quriladi; reja daraxti executor uchun to'liq read-only, ijro davomida o'zgaradigan hamma ma'lumot state daraxtida. Read-only reja daraxti plan cache uchun hayotni ancha osonlashtiradi (62-darsda)."
  - q: "jit = on, so'rov narxi 40 000, jit_above_cost = 100000. EXPLAIN ANALYZE da JIT bo'limi chiqadimi?"
    options:
      - "Chiqmaydi: JIT qarori plan paytida olinadi, narx esa jit_above_cost dan ancha past"
      - "Chiqadi: jit = on bo'lsa narxidan qat'i nazar har bir so'rov kompilyatsiya qilinadi"
      - "Chiqadi, lekin jit_above_cost dan past narxda faqat inlining qismi ko'rsatiladi"
      - "Ijro vaqtiga bog'liq: so'rov uzoq ishlasa, JIT ijro o'rtasida o'zi yoqiladi"
    answer: 0
    explain: "pg-jit: qaror reja umumiy narxining jit_above_cost bilan solishtirilishi orqali plan paytida qabul qilinadi; narx past bo'lsa JIT ishlamaydi. Narx jit_inline_above_cost dan yuqori bo'lsa inlining, jit_optimize_above_cost dan yuqori bo'lsa qimmat optimizatsiya qo'shiladi."
  - q: "PostgreSQL 19 da yangi o'rnatilgan serverda katta analitik so'rov JIT ishlatmayapti, EXPLAIN ANALYZE da JIT bo'limi yo'q. Birinchi tekshiriladigan narsa?"
    options:
      - "work_mem yetarlimi: xotira kichik bo'lsa LLVM kompilyatsiyasi jimgina bekor bo'ladi"
      - "jit yoqilganmi (19 da default off), pg_jit_available() va jit_above_cost qiymati"
      - "max_parallel_workers: JIT kompilyatsiyasi alohida worker jarayonida bajariladi"
      - "ANALYZE ishlatilganmi: statistikasiz jadvalda JIT o'chib qoladi"
    answer: 1
    explain: "PostgreSQL 19 da jit default'da o'chirilgan (release notes: jit default off). Undan tashqari JIT faqat LLVM bilan qurilgan serverda mavjud, ya'ni pg_jit_available() true bo'lishi kerak, va reja narxi jit_above_cost dan yuqori bo'lishi kerak."
task:
  title: "Pipeline'ni uzmaydigan indeks"
  prompt: |
    Starter `events` jadvalini, `first5` view'ini (`select * from events order by user_id limit 5`) va ikkita yordamchi funksiyani yaratadi: `plan_json(text)` va `leaf_rows(text)` (so'rov bajarilganda jadval tugunlari jami nechta qator o'qiganini hisoblaydi). Hozir `first5` ostida `Sort` bor va `events` ning hamma 30 000 qatori o'qiladi, chunki Limit Sort'dan keyingina ishlaydi.

    `events` jadvalida shunday indeks yarating, `first5` rejasi `Sort` siz bo'lsin va ijro 100 qatordan kam o'qisin. View'ni o'zgartirmang.
  lang: sql
  starter: |
    create table events (id int primary key, user_id int not null, kind text);
    insert into events select g, g % 3000, 'k' || (g % 7) from generate_series(1, 30000) g;
    analyze events;

    create function leaf_rows(q text) returns numeric language plpgsql as $$
    declare r jsonb;
    begin
      execute 'explain (analyze, format json, costs off, timing off, summary off) ' || q into r;
      return (select coalesce(sum((n->>'Actual Rows')::numeric * (n->>'Actual Loops')::numeric), 0)
              from jsonb_path_query(r, 'strict $.**') n
              where n ? 'Relation Name');
    end $$;

    create function plan_json(q text) returns text language plpgsql as $$
    declare r text;
    begin
      execute 'explain (format json) ' || q into r;
      return r;
    end $$;

    create view first5 as select * from events order by user_id limit 5;

    -- bu yerda indeks yarating:

    select leaf_rows('select * from first5') as o_qilgan_qatorlar;
  solution: |
    create table events (id int primary key, user_id int not null, kind text);
    insert into events select g, g % 3000, 'k' || (g % 7) from generate_series(1, 30000) g;
    analyze events;

    create function leaf_rows(q text) returns numeric language plpgsql as $$
    declare r jsonb;
    begin
      execute 'explain (analyze, format json, costs off, timing off, summary off) ' || q into r;
      return (select coalesce(sum((n->>'Actual Rows')::numeric * (n->>'Actual Loops')::numeric), 0)
              from jsonb_path_query(r, 'strict $.**') n
              where n ? 'Relation Name');
    end $$;

    create function plan_json(q text) returns text language plpgsql as $$
    declare r text;
    begin
      execute 'explain (format json) ' || q into r;
      return r;
    end $$;

    create view first5 as select * from events order by user_id limit 5;

    create index on events (user_id);

    select leaf_rows('select * from first5') as o_qilgan_qatorlar;
  solutionNotes: |
    - `ORDER BY user_id LIMIT 5` indeksiz holatda `Sort` ni talab qiladi: Sort pipeline'ni uzadi, birinchi qatorni berishdan oldin hamma 30 000 qatorni o'qiydi (top-N heapsort faqat xotirani tejaydi, o'qishni emas).
    - `events(user_id)` bo'yicha btree indeks qatorlarni allaqachon tartiblangan holda beradi. Reja `Limit` -> `Index Scan` bo'ladi va Limit beshinchi qatordan keyin bolasini chaqirmaydi, shuning uchun jami 5 qator o'qiladi.
    - Bu demand-pull modelning amaliy foydasi: tartibni indeks beradigan bo'lsa, `LIMIT` qiymati kichik bo'lgan so'rovlar jadval hajmiga bog'liq bo'lmaydi.
    - Narx: indeks yozuvlarni sekinlashtiradi va joy egallaydi. Faqat shu so'rovlar tez-tez ishlasa va `LIMIT` kichik bo'lsa yarating.
    - View'ni o'zgartirish shart emas: reja tuzilishi indeks mavjudligiga bog'liq.
  checklist:
    - "events(user_id) ustida indeks bor"
    - "first5 rejasida Sort yo'q"
    - "first5 ijrosi 100 qatordan kam o'qiydi"
    - "first5 5 qator qaytaradi va ularning user_id si 0"
---

## Muammo

`EXPLAIN ANALYZE` da `Limit` ostida `Sort`, uning ostida butun jadvalni o'qiyotgan `Seq Scan` turibdi, va so'rov faqat beshta qator so'ragan edi. Boshqa so'rovda xuddi shunday `LIMIT 5`, lekin reja uch qatorni o'qib to'xtaydi. Birinchi so'rov jadval hajmiga qarab sekinlashadi, ikkinchisi yo'q. Farq qayerda? Va yana: katta analitik so'rov 8 soniya ishlayapti, bir kishi "JIT yoqing, tezlashadi" deydi, boshqasi "JIT bizda yoqilgan bo'lsa ham yordam bermadi, `EXPLAIN` da JIT yo'q" deydi.

Bu savollarga javob planner emas, executor beradi. Planner rejani tuzdi, undan keyin tayyor reja daraxtini bajaradigan qism executor: qatorlar qanday oqadi, qaysi tugun kutadi, qaysi biri erta to'xtay oladi, ifodalar qanday hisoblanadi. Bu dars executor modelini va uning ifoda hisoblash qismini tezlashtiradigan JIT'ni ko'rsatadi, hammasi `EXPLAIN ANALYZE` orqali ko'rinadi. Laboratoriyada JIT mavjud emas (buni ham ko'ramiz), shuning uchun JIT qismi hujjat va sozlamalar asosida, demand-pull qismi esa to'liq amaliy.

## Asosiy g'oya

### Demand-pull konveyer

Executor README (`executor/README`) modelni bir jumlada aytadi: reja daraxti qatorlarni qayta ishlaydigan operatsiyalarning demand-pull konveyeri. Har tugun chaqirilganda keyingi chiqish qatorini qaytaradi, qator qolmasa `NULL`. Birlamchi skan bo'lmagan tugunning bolalari bor va u kirish qatorlarini olish uchun bolalarini o'zi chaqiradi. Executor ildiz tugunni qayta-qayta chaqiradi va chiqqan qatorlarni klientga yuboradi (`SELECT` uchun). Bu 1994 yilda Graefe tasvirlagan Volcano modeli: har operator bir xil interfeys (`next`) orqali chaqiriladi, shuning uchun operatorlarni istalgan tartibda birlashtirish mumkin va qatorlar oraliq jadvalsiz oqadi.

Bu modelning ikki oqibati bor. Birinchisi: qator faqat so'ralganda hisoblanadi. `Limit` beshta qatorni olgach bolasini boshqa chaqirmaydi va butun quyi daraxt to'xtaydi. Ikkinchisi: har tugun chaqiruvi funksiya chaqiruvi, shuning uchun har qator uchun tugunlar soniga proporsional narx bor (ifodalarni tezlashtirish aynan shu narxni kamaytirishga qaratilgan, quyida).

Yana ikkita tushuncha. Rescan: tugunni qayta o'qish uchun boshiga qaytarish buyrug'i. Nested loop'ning ichki tomoni tashqi qator o'zgargan sari rescan qilinadi, `EXPLAIN ANALYZE` da bu `loops` ustuni. Parametrlar: tashqi qator qiymati ichki tomonga parametr bo'lib uzatiladi (`Index Cond: (customer_id = o.customer_id)`), va README'ga ko'ra parametr o'zgargach tugun va uning ustidagi hamma tugunlar rescan qilinadi (Sort ichki tomonida parametr o'zgarmagan bo'lsa, o'z saqlagan natijasini qayta o'qiydi).

### Tugunlar: pipeline va blocking

Hamma tugun bir xil oqmaydi. Streaming tugunlar (`Seq Scan`, `Index Scan`, `Nested Loop`, `Limit`, `Append`) qatorni olishi bilan darrov o'tkazadi. Pipeline'ni uzadigan (blocking) tugunlar birinchi qatorni berishdan oldin kirishning hammasini o'qishi kerak: `Sort` (eng kichik qiymat qayerda ekanini hamma qatorni ko'rmay bilib bo'lmaydi), `Hash Join` ning hash qurish tomoni (hash jadval to'liq qurilguncha probe boshlanmaydi), `HashAggregate` va oddiy `Aggregate` (hamma kirishni ko'rmay natija yo'q), `Materialize`. Shuning uchun `LIMIT 5` ning narxi uning ostiga bog'liq: ostida streaming tugunlar bo'lsa 5 qatordan keyin hamma to'xtaydi, blocking tugun bo'lsa avval blocking qism to'liq bajariladi.

Bu `EXPLAIN ANALYZE` da bevosita ko'rinadi: `Limit` ostidagi `actual rows` kichik, lekin `Sort` ostidagi `Seq Scan` da butun jadval. Eslang: `Sort` ning top-N heapsort usuli (59-darsda) faqat xotirani tejaydi, kirishni to'liq o'qishni to'xtatmaydi. Shu sababli `ORDER BY ... LIMIT` uchun tartibni indeks berishi katta farq qiladi: indeks qatorlarni allaqachon tartiblangan beradi va `Limit` konveyerni erta to'xtatadi.

### Plan, PlanState, Expr va ExprState

README to'rt sinf tugunni sanaydi. `Plan` tugunlari planner bergan reja daraxti. Ijro boshida executor shunga parallel shaklda bir xil tuzilishdagi `PlanState` daraxtini quradi: har reja tuguni uchun mos state tuguni, unda reja tuguniga ko'rsatkich va ijro paytida o'zgaradigan ma'lumot. Natijada reja daraxti executor uchun to'liq read-only. Bu plan cache uchun muhim: bir xil reja daraxti ketma-ket bajarishlarda qayta ishlatilishi mumkin va bajarish uni buzmaydi (62-darsda).

Ifodalar (`WHERE` sharti, target ro'yxat) uchun `Expr` daraxti `ExprState` ga aylantiriladi. Bu yerda boshqa yondashuv: ifoda daraxtini aks ettiruvchi state daraxti yo'q, har bir bajariladigan ifoda uchun bitta `ExprState`, ichida yassi `steps[]` massivi. README sabablarini sanaydi: ifodaning har bir tuguni juda kam ish qiladi, shuning uchun daraxtni aylanib chiqish xarajati sezilarli; yassi ko'rinish rekursiyasiz bitta funksiyada baholanadi (stek chuqurligi va chaqiruv narxi kamayadi); va shu ko'rinish ham tez interpretatsiya uchun, ham native kodga kompilyatsiya uchun yaroqli. `a + b` ikki qadam (ustunlarni olish) va operator funksiyasini chaqiruvchi bitta qadamga aylanadi. Aynan shu yassi massiv JIT uchun kirish.

## Chuqurroq: JIT nimani tezlashtiradi va qachon ishlaydi

JIT (just-in-time) kompilyatsiya runtime'da interpretatsiya qilinadigan ishni native dasturga aylantirishdir. Misol (`jit.sgml`): `WHERE a.col = 3` ni har safar umumiy ifoda baholagich bilan hisoblash o'rniga, aynan shu shart uchun native funksiya yaratiladi. PostgreSQL JIT'i LLVM bilan ishlaydi va server `--with-llvm` bilan qurilgan bo'lishi kerak; aks holda JIT mavjud emas.

Hozirgi implementatsiya ikki amalni tezlashtiradi (hujjat: "Several other operations could be accelerated in the future"): ifoda hisoblash (`WHERE`, target ro'yxat, agregatlar, projeksiyalar) va tuple deforming (diskdagi tuple'ni xotiradagi shaklga aylantirish: jadval tuzilishi va ustunlar soniga maxsus funksiya). Qo'shimcha ikki daraja bor: inlining (kichik funksiya va operatorlar tanasini ifodaga kiritish, chaqiruv xarajatini yo'qotadi) va optimizatsiya (LLVM'ning qimmatroq optimizatsiya o'tishlari).

JIT kompilyatsiya xarajatli, shuning uchun u faqat uzoq CPU-og'ir so'rovlarda (odatda analitik) foyda beradi; qisqa so'rovda kompilyatsiya tejagandan qimmat. Qaror reja umumiy narxi bo'yicha, plan paytida qabul qilinadi:

- `jit_above_cost` (default 100000): narx shundan yuqori bo'lsa JIT bajariladi;
- `jit_inline_above_cost` (default 500000): narx shundan yuqori bo'lsa qisqa funksiya va operatorlar inline qilinadi;
- `jit_optimize_above_cost` (default 500000): narx shundan yuqori bo'lsa qimmat optimizatsiya qo'llanadi.

Qaror plan paytida qabul qilingani uchun prepared statement'da generic plan ishlatilsa, tayyorlash paytidagi sozlamalar hal qiladi, bajarish paytidagi emas (`jit = off` esa istisno: u plan va ijro ikkalasida ham ta'sir qiladi). Yana bir yangilik: PostgreSQL 19 da `jit` default'da o'chirilgan (release notes: "Change JIT to be disabled by default"). Oldingi versiyalardan ko'chgan kishi buni sezmasligi mumkin: eski serverda JIT o'zi ishlagan, yangisida yo'q. Qo'shimcha sozlamalar: `jit_expressions` va `jit_tuple_deforming` (ikki amalni alohida o'chirish), `jit_provider` (default `llvmjit`).

JIT ishlagan bo'lsa `EXPLAIN ANALYZE` oxirida `JIT:` bo'limi chiqadi: yaratilgan funksiyalar soni, `Options` (Inlining, Optimization, Expressions, Deforming) va `Timing` (Generation, Inlining, Optimization, Emission, Total). Hujjatdagi misol (laboratoriyada ko'rinmaydi, chunki bu yerda JIT mavjud emas):

```sql
-- PostgreSQL hujjatidagi misol (jit_above_cost = 10 bilan):
-- JIT:
--   Functions: 3
--   Options: Inlining false, Optimization false, Expressions true, Deforming true
--   Timing: Generation 1.259 ms (Deform 0.000 ms), Inlining 0.000 ms, Optimization 0.797 ms, Emission 5.048 ms, Total 7.104 ms
```

Bu misolda ham ko'rinadi: kichik so'rovda (`pg_class` dan 356 qator) JIT'ning o'zi 7 ms oldi, ijro esa 0.4 ms edi. JIT'ning foydasi katta analitik so'rovda, jami bajarish soniyalar bo'lganda.

## Misol: Limit konveyerni to'xtatadi

Birinchi blok demand-pull'ni ko'rsatadi. Jadval `events` (30 000 qator) va `users` (3000 qator). Birinchi so'rov: `LIMIT 5` va filtr, ostida `Seq Scan`. Ikkinchisi: `ORDER BY user_id LIMIT 5`, indekssiz. Uchinchisi: `Hash Join` ustida `LIMIT 3`. To'rtinchisi: Nested Loop'ning ichki tomoni (indeks bilan), `loops` ni ko'rsatadi.

```pg run
create table events (id int primary key, user_id int not null, kind text);
insert into events select g, g % 3000, 'k' || (g % 7) from generate_series(1, 30000) g;
create table users (id int, name text);
insert into users select g, 'u' || g from generate_series(1, 3000) g;
analyze;

explain (analyze, costs off, timing off, summary off, buffers off)
select * from events where kind = 'k3' limit 5;

explain (analyze, costs off, timing off, summary off, buffers off)
select * from events order by user_id limit 5;

explain (analyze, costs off, timing off, summary off, buffers off)
select * from events e join users u on u.id = e.user_id where u.id < 2000 limit 3;

create index on events (user_id);
create index on users (id);
explain (analyze, costs off, timing off, summary off, buffers off)
select * from users u join events e on e.user_id = u.id where u.id < 4;
```

```text
Limit (actual rows=5.00 loops=1)
  ->  Seq Scan on events (actual rows=5.00 loops=1)
        Filter: (kind = 'k3'::text)
        Rows Removed by Filter: 26

Limit (actual rows=5.00 loops=1)
  ->  Sort (actual rows=5.00 loops=1)
        Sort Key: user_id
        Sort Method: top-N heapsort  Memory: 25kB
        ->  Seq Scan on events (actual rows=30000.00 loops=1)

Limit (actual rows=3.00 loops=1)
  ->  Hash Join (actual rows=3.00 loops=1)
        Hash Cond: (e.user_id = u.id)
        ->  Seq Scan on events e (actual rows=3.00 loops=1)
        ->  Hash (actual rows=1999.00 loops=1)
              Buckets: 2048  Batches: 1  Memory Usage: 74kB
              ->  Seq Scan on users u (actual rows=1999.00 loops=1)
                    Filter: (id < 2000)
                    Rows Removed by Filter: 1001

Nested Loop (actual rows=30.00 loops=1)
  ->  Index Scan using users_id_idx on users u (actual rows=3.00 loops=1)
        Index Cond: (id < 4)
        Index Searches: 1
  ->  Bitmap Heap Scan on events e (actual rows=10.00 loops=3)
        Recheck Cond: (u.id = user_id)
        Heap Blocks: exact=30
        ->  Bitmap Index Scan on events_user_id_idx (actual rows=10.00 loops=3)
              Index Cond: (user_id = u.id)
              Index Searches: 3
```

Birinchi reja: `Limit` actual rows=5, uning ostida `Seq Scan` ham actual rows=5 va `Rows Removed by Filter: 26`. Beshta mos qator topish uchun 31 qator o'qildi, jadvalning qolgan qismiga tegilmagan: Limit bolasini boshqa chaqirmadi. Ikkinchi reja: `Limit` ostida `Sort` (`top-N heapsort`, `Memory: 25kB`), uning ostida `Seq Scan` actual rows=30000. Sort blocking: eng kichik beshta `user_id` ni topish uchun hamma qator o'qildi. Uchinchi reja: `Limit` ostida `Hash Join`, uning probe tomoni `Seq Scan on events` faqat 3 qator o'qigan, hash tomoni esa to'liq qurilgan (`Hash` va uning `Seq Scan`'i actual rows=1999): blocking tomon har doim to'liq bajariladi, streaming tomon erta to'xtaydi. To'rtinchi reja: ichki tomon (`Bitmap Heap Scan` va uning `Bitmap Index Scan`'i) `loops=3`: tashqi tomon uch qator berdi va har biri uchun ichki tugun parametr (`u.id`) o'zgargach qayta ishga tushirildi.

Ikkinchi blok JIT holatini ko'rsatadi: bu laboratoriyada u mavjud emas, ya'ni `pg_jit_available()` false. `jit = on` va `jit_above_cost = 0` bilan ham `EXPLAIN ANALYZE` da `JIT:` bo'limi chiqmaydi.

```pg run
create table events (id int primary key, user_id int not null, kind text);
insert into events select g, g % 3000, 'k' || (g % 7) from generate_series(1, 30000) g;
analyze;

select pg_jit_available() as available,
       current_setting('jit') as jit,
       current_setting('jit_above_cost') as above,
       current_setting('jit_inline_above_cost') as inl,
       current_setting('jit_optimize_above_cost') as opt,
       current_setting('jit_provider') as provider;

set jit = on;
set jit_above_cost = 0;
explain (analyze, costs off, timing off, summary off, buffers off)
select count(*) from events where user_id % 7 = 3;
```

```text
 available | jit | above  | inl    | opt    | provider
-----------+-----+--------+--------+--------+----------
 f         | off | 100000 | 500000 | 500000 | llvmjit
(1 row)

Aggregate (actual rows=1.00 loops=1)
  ->  Seq Scan on events (actual rows=4290.00 loops=1)
        Filter: ((user_id % 7) = 3)
        Rows Removed by Filter: 25710
```

`available` false: server LLVM'siz qurilgan. `jit` default'da `off` (PostgreSQL 19), narx chegaralari hujjatdagidek 100000 va 500000, provider `llvmjit`. `jit = on` va `jit_above_cost = 0` qilganimizda ham reja oxirida `JIT:` yo'q: JIT amalga oshishi uchun implementatsiya mavjud bo'lishi kerak. Production'da bu savol shunday ishlaydi: `pg_jit_available()` ni tekshiring, `jit` ni sozlang, keyin katta so'rovlarni `EXPLAIN ANALYZE` bilan solishtiring.

### Mashq: pipeline'ni uzmaydigan indeks

Starter `first5` view'ini (`select * from events order by user_id limit 5`) yaratadi. Hozir uning rejasi `Sort` ni o'z ichiga oladi va hamma qator o'qiladi. Indeks yarating, shunda `Limit` konveyerni erta to'xtatsin.

```pg run
create table events (id int primary key, user_id int not null, kind text);
insert into events select g, g % 3000, 'k' || (g % 7) from generate_series(1, 30000) g;
analyze events;

create function leaf_rows(q text) returns numeric language plpgsql as $$
declare r jsonb;
begin
  execute 'explain (analyze, format json, costs off, timing off, summary off) ' || q into r;
  return (select coalesce(sum((n->>'Actual Rows')::numeric * (n->>'Actual Loops')::numeric), 0)
          from jsonb_path_query(r, 'strict $.**') n
          where n ? 'Relation Name');
end $$;

create function plan_json(q text) returns text language plpgsql as $$
declare r text;
begin
  execute 'explain (format json) ' || q into r;
  return r;
end $$;

create view first5 as select * from events order by user_id limit 5;

-- bu yerda indeks yarating:

select leaf_rows('select * from first5') as o_qilgan_qatorlar;
```

```pg test
select 'events(user_id) ustida indeks bor' as test,
       exists (select 1 from pg_index i
               join pg_class c on c.oid = i.indrelid
               join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
               where c.relname = 'events' and a.attname = 'user_id') as ok;
select 'first5 rejasida Sort yo''q' as test,
       plan_json('select * from first5') not like '%"Sort"%' as ok;
select 'first5 ijrosi 100 qatordan kam o''qiydi' as test,
       leaf_rows('select * from first5') < 100 as ok;
select 'first5 5 qator qaytaradi' as test,
       (select count(*) from first5) = 5 as ok;
select 'qaytgan qatorlarning user_id si 0' as test,
       (select max(user_id) from first5) = 0 as ok;
```

## Qachon qo'llamaslik kerak

- JIT'ni qisqa OLTP so'rovlari uchun yoqmang. Kompilyatsiya millisekundlar oladi va qisqa so'rovda tejagandan qimmat. `jit_above_cost` ni pasaytirib "hamma narsani kompilyatsiya qilish" sinov uchun, production uchun emas.
- JIT'ni muammoni tuzatish deb o'ylamang: u ifoda hisoblash va deforming'ni tezlashtiradi. Sekin so'rov yomon rejadan (noto'g'ri join tartibi, skan o'rnida indeks) yoki I/O'dan bo'lsa, JIT yordam bermaydi.
- `jit_inline_above_cost` va `jit_optimize_above_cost` ni juda past qilmang: ular kompilyatsiya vaqtini keskin oshiradi, va narx baholari noaniq bo'lgani uchun noto'g'ri baholangan so'rov keraksiz kompilyatsiya qilinadi.
- `LIMIT` ni "tez" deb hisoblamang: `LIMIT` ostida blocking tugun (`Sort`, hash qurish, agregatsiya) bo'lsa, narx to'liq kirish hajmiga bog'liq. `LIMIT` ning foydasi faqat ostida streaming reja bo'lganda.
- Laboratoriyada JIT amalga oshmaydi: bu darsdagi JIT ma'lumotlari hujjat va sozlamalarga tayanadi, bevosita kuzatuvga emas.

## Production'da

- Katta analitik so'rovda `EXPLAIN (ANALYZE)` dagi `JIT:` bo'limiga qarang. `Timing` dagi `Total` ijro vaqtining katta ulushini olayotgan bo'lsa, JIT zarar qilmoqda: `jit_above_cost` ni oshiring yoki so'rov/rol uchun `jit = off`.
- Serverda JIT mavjudligini tekshiring: `SELECT pg_jit_available()`. Paketlangan serverlarda LLVM qismi alohida paket bo'lishi mumkin. PostgreSQL 19 da `jit` default'da `off`: yoqishdan oldin o'z yuklamangizda solishtiring.
- `pg_stat_statements` (64-darsda) da `jit_functions`, `jit_generation_time`, `jit_inlining_time`, `jit_optimization_time` va `jit_emission_time` ustunlari JIT'ga sarflangan vaqtni so'rov bo'yicha yig'ib ko'rsatadi.
- Sekin `LIMIT` so'rovini ko'rganda `EXPLAIN ANALYZE` da `Limit` bilan hosil bo'lgan chiqish va ostidagi tugunlarning `actual rows` ini solishtiring: katta farq pipeline uzilganini (blocking tugun) bildiradi. Yechim ko'pincha tartibni beruvchi indeks.
- Prepared statement'larda JIT qarori plan paytida qabul qilinadi: generic plan keshlangan bo'lsa, `jit` sozlamasini bajarish paytida o'zgartirish bilan kutilgan natija chiqmasligi mumkin (`jit = off` istisno: u ijro paytida ham ta'sir qiladi).

## Xulosa

- Executor reja daraxtini demand-pull konveyer sifatida bajaradi (Volcano): ildiz chaqiriladi, har tugun keyingi qatorni yoki `NULL` qaytaradi va kerak bo'lsa bolalarini chaqiradi.
- `Limit` streaming reja ustida konveyerni erta to'xtatadi; `Sort`, hash qurish va agregatsiya kabi blocking tugunlar kirishni to'liq o'qiydi, shuning uchun ostidagi `LIMIT` ularning narxini kamaytirmaydi.
- Reja daraxti (`Plan`) read-only, o'zgaruvchan holat parallel `PlanState` daraxtida; ifodalar `ExprState` ichida yassi `steps[]` massivi, interpretatsiya yoki native kodga kompilyatsiya uchun yaroqli.
- JIT (LLVM, `--with-llvm`) ifoda hisoblash va tuple deforming'ni tezlashtiradi; qaror reja narxi bo'yicha plan paytida (`jit_above_cost` 100000, inlining va optimizatsiya uchun 500000). PostgreSQL 19 da `jit` default'da o'chiq.
- JIT uzoq CPU-og'ir so'rovlarda foyda beradi, qisqa so'rovda kompilyatsiya qimmat; foydasini `EXPLAIN ANALYZE` dagi `JIT:` bo'limi va `pg_stat_statements` bilan o'lchang.
- Keyingi dars: sekin so'rovni tahlil qilish amaliyoti, `pg_stat_statements` va `auto_explain`.
