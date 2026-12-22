---
n: 42
slug: partial-expression
title: "Partial va expression indekslar"
summary: "Partial indeks jadvalning faqat WHERE predikatiga mos qatorlarini indekslaydi: hajm va yozuv narxi kamayadi, noyoblik faqat qism ichida o'rnatiladi. Planner indeksni faqat so'rov sharti predikatni planning vaqtida mantiqan taqozo qilsagina ishlatadi, shuning uchun parametrli (generic) reja uni ishlata olmaydi. Expression indeks ifoda natijasini (lower(email)) saqlaydi: so'rov aynan shu ifodani ishlatishi, funksiyalar IMMUTABLE bo'lishi kerak; ANALYZE ifoda uchun statistika ham yig'adi. Laboratoriyada hajm, reja, soft delete unique indeksi, ON CONFLICT va md5 bilan uzun matn kaliti ko'rsatiladi."
duration: 60
sources:
  - id: pg-partial
    note: "Partial Indexes hujjati: predikat bilan indekslangan qism, umumiy qiymatlarni va keraksiz qiymatlarni chiqarib tashlash, partial unique indeks, planner faqat sodda implikatsiyalarni isbotlashi va parametrli so'rovlar uchun ishlamasligi, bo'linishga muqobil sifatida ishlatmaslik"
  - id: pg-expr-index
    note: "Indexes on Expressions hujjati: lower(col) misoli, ifodani saqlash va qidiruvda qayta hisoblamaslik, har insert va non-HOT update da hisoblash narxi, UNIQUE bilan kengaytirilgan cheklovlar; CREATE INDEX hujjati: indeks ifodasi va predikatidagi funksiyalar IMMUTABLE bo'lishi"
  - id: winand
    note: "Use The Index, Luke: funksional va partial indekslar va ularning so'rov shartiga aynan mos kelishi kerakligi g'oyasi; bu darsdagi sonlar PostgreSQL 19 laboratoriyasi va predtest.c izohlaridan olingan"
quiz:
  - q: "Partial indeks WHERE status = 'pending' predikati bilan yaratilgan. Planner uni qachon ishlatishi mumkin?"
    options:
      - "So'rovning WHERE sharti status ustunini istalgan qiymat bilan ishlatgan holda"
      - "So'rovda ORDER BY status bo'lib, natija shu ustun bo'yicha tartiblanishi kerak holda"
      - "So'rov sharti predikatni planning vaqtida mantiqan taqozo qilsa, ya'ni isbotlasa"
      - "Run vaqtida parametr qiymati 'pending' chiqsa, generic rejada ham ishlataveradi"
    answer: 2
    explain: "Hujjat: partial indeks faqat tizim so'rovning WHERE sharti indeks predikatini mantiqan taqozo qilishini taniy olsagina ishlatiladi. Mos kelish planning vaqtida, run vaqtida emas. Murakkab teoremalar isbotlanmaydi, faqat sodda holatlar (x < 1 dan x < 2) va aynan mos kelgan shartlar tanilishi mumkin."
  - q: "prepared statement select * from orders where status = $1 force_generic_plan bilan Seq Scan qildi, custom plan esa partial indeksni ishlatdi. Sabab?"
    options:
      - "Generic plan parametr qiymatini bilmaydi, predikat isbotlanmaydi va indeks tushib qoladi"
      - "Generic plan umuman indeks ishlatmaydi, parametrli so'rovlarni Seq Scan bilan bajaradi"
      - "Partial indekslar custom planlar uchun mo'ljallangan alohida indeks turi hisoblanadi"
      - "force_generic_plan sozlamasi enable_indexscan'ni o'chirib, indekslarni yopib qo'yadi"
    answer: 0
    explain: "Laboratoriyada generic plan Seq Scan (Filter: status = $1), custom plan esa orders_status_part_idx bilan Index Scan chiqdi. Hujjat: mos kelish planning vaqtida bo'ladi, shuning uchun x < ? sharti hech qachon x < 2 ni taqozo qilmaydi. ORM va driver parametrli so'rovlar yuborsa, plan_cache_mode va predikat bilan ehtiyot bo'ling."
  - q: "CREATE INDEX ON events ((created_at::date)) (created_at timestamptz) xato berdi: functions in index expression must be marked IMMUTABLE. Nega va nima qilish kerak?"
    options:
      - "Indeks ifodasi int turini qaytarishi shart: ((extract(epoch from created_at))::int)"
      - "timestamptz::date TimeZone ga bog'liq: zonani bering, ((created_at at time zone 'UTC')::date)"
      - "Ifodali indeks sana uchun yo'q: alohida date ustunini trigger bilan to'ldirish kerak"
      - "Cast immutable bo'lishi uchun avval text'ga o'tkazing: ((created_at::text)::date)"
    answer: 1
    explain: "Indeks ifodasidagi hamma funksiya va operator immutable bo'lishi shart: natija faqat argumentlarga bog'liq bo'lib, tashqi omillarga (sessiya zonasi, joriy vaqt) bog'liq bo'lmasin. timestamptz'ni date'ga aylantirish TimeZone ga bog'liq. at time zone 'UTC' bilan zona aniq berilgach, ifoda immutable bo'ladi va indeks yaratiladi (laboratoriyada ok)."
  - q: "50000 qatorli jadvalda lower(email) = 'x' so'rovi indekssiz plan_rows = 100 ko'rsatdi, expression indeks va ANALYZE dan keyin plan_rows = 1. Nima o'zgardi?"
    options:
      - "Indeks yaratilgach planner so'rovni qayta yozib, shartni tezroq shaklga keltirdi"
      - "ANALYZE jadval qatorlarini email bo'yicha tartiblab, bahoni aniqroq qildi"
      - "Indeks yaratilishi qatorlarni keshga olib, planner aniq sonni xotiradan ko'rdi"
      - "ANALYZE lower(email) ifodasi uchun statistika yig'di va selektivlik baholandi"
    answer: 3
    explain: "Hujjat: ifodali indeks yaratilsa, funksiya haqida foydali statistika yig'iladi va bu rejalarni sezilarli yaxshilaydi. Statistika yozuvi indeks relation'iga (starelid) tegishli; pg_stats da tablename sifatida indeks nomi ko'rinadi. Indeks bo'lmaganda planner funksiyaning selektivligini bilmay standart baholaydi."
  - q: "soft delete jadvalida unique indeks (email) WHERE deleted_at IS NULL bor. INSERT ... ON CONFLICT (email) DO NOTHING 'there is no unique or exclusion constraint matching the ON CONFLICT specification' xatosini berdi. Yechim?"
    options:
      - "ON CONFLICT ni olib tashlash: unique indeks takrorni jimgina o'tkazib yuboradi"
      - "Indeksni predikatsiz qilish shart: ON CONFLICT partial indeks bilan ishlay olmaydi"
      - "DO NOTHING o'rniga DO UPDATE yozish: u partial indeksni target'siz ham topadi"
      - "Predikatni ham yozish: ON CONFLICT (email) WHERE deleted_at IS NULL DO NOTHING"
    answer: 3
    explain: "Unique index inference ustun ro'yxatidan tashqari predikatga ham qaraydi. Predikatsiz yozilgan ON CONFLICT (email) predikatli indeksni topmaydi (hujjat faqat predikatsiz unique indeksni bu holda tanlashini aytadi). Laboratoriyada predikat ko'rsatilgan so'rov o'tdi, predikatsizi xato berdi."
  - q: "category 1 dan N gacha har qiymat uchun alohida partial indeks yaratish (WHERE category = 1, = 2, ...) haqida hujjat nima deydi?"
    options:
      - "Yomon fikr: bitta (category, data) indeksi deyarli har doim yaxshiroq bo'ladi"
      - "Tavsiya etiladigan usul: har indeks kichik, planner kerakligini darhol tanlaydi"
      - "Bu partitioning'ning to'liq o'rnini bosadi va uni sozlashdan ancha soddaroqdir"
      - "Bu N 10 dan kichik bo'lganda ishlaydi, kattaroq N da PostgreSQL xato beradi"
    answer: 0
    explain: "Hujjat aniq: 'Do Not Use Partial Indexes as a Substitute for Partitioning'. Planner bog'liqlikni tushunmaydi va har indeksni so'rovga mosligi uchun sinaydi, bu rejalashtirish vaqtini oshiradi. Bitta (category, data) indeksi ikki-uch daraja chuqurroq bo'lsa ham, arzonroq. Haqiqiy bo'linish uchun partitioning kerak."
  - q: "bio ustuni 3856 baytlik matn: CREATE INDEX ON people (bio) xato berdi (index row size exceeds maximum 2704), CREATE INDEX ON people (md5(bio)) esa o'tdi. So'rov qanday yozilishi kerak?"
    options:
      - "WHERE bio = 'matn': planner md5(bio) indeksini bu shartga o'zi moslab oladi"
      - "WHERE md5(bio) = md5('matn') AND bio = 'matn': indeks, so'ng aniq tekshiruv"
      - "WHERE bio LIKE 'matn%': md5 indeksi matn boshlanishi bo'yicha ham qidira oladi"
      - "WHERE md5(bio) = md5('matn') yetarli: md5 to'qnashuvi nazariy jihatdan mumkin emas"
    answer: 1
    explain: "Expression indeks so'rovda aynan shu ifoda bo'lganda ishlatiladi. md5 32 belgilik qisqa kalit beradi va 1/3 sahifa chegarasiga tushmaydi (37-dars). Hash qiymatlari nazariy jihatdan to'qnashishi mumkin, shuning uchun asl ustun bo'yicha tenglikni ham qo'shish to'g'ri. Faqat md5 tengligi bilan qolgan so'rov to'qnashuvda xato qator qaytarishi mumkin."
task:
  title: "Soft delete uchun partial va expression unique indeks"
  prompt: |
    Boshlang'ich kod `accounts` jadvalini va `accounts_email_uq` nomli oddiy unique indeksni (`email` bo'yicha) yaratadi. Ikkita muammo bor: soft delete qilingan hisob email'ini qayta ro'yxatdan o'tkazib bo'lmaydi, va `Ali@x.uz` bilan `ali@x.uz` ikki xil hisob hisoblanadi.

    Bitta yangi unique indeks bilan ikkalasini hal qiling:

    - `accounts_email_uq` olib tashlansin;
    - email faqat `deleted_at IS NULL` bo'lgan (faol) hisoblar ichida va harf registriga qaramay noyob bo'lsin (`lower(email)`);
    - `WHERE lower(email) = '...' AND deleted_at IS NULL` so'rovi indeks bilan bajarilsin.

    Jadval ma'lumotiga tegmang.
  lang: sql
  starter: |
    create table accounts (id int generated always as identity, email text not null, deleted_at timestamptz);
    insert into accounts (email, deleted_at)
    select 'user' || g || '@x.uz', case when g % 10 = 0 then timestamptz '2026-01-01' end
    from generate_series(1, 20000) g;
    insert into accounts (email) values ('active@x.uz');
    insert into accounts (email, deleted_at) values ('deleted@x.uz', timestamptz '2026-01-01');
    create unique index accounts_email_uq on accounts (email);
    analyze accounts;

    explain (costs off) select * from accounts where lower(email) = 'active@x.uz' and deleted_at is null;
  solution: |
    create table accounts (id int generated always as identity, email text not null, deleted_at timestamptz);
    insert into accounts (email, deleted_at)
    select 'user' || g || '@x.uz', case when g % 10 = 0 then timestamptz '2026-01-01' end
    from generate_series(1, 20000) g;
    insert into accounts (email) values ('active@x.uz');
    insert into accounts (email, deleted_at) values ('deleted@x.uz', timestamptz '2026-01-01');
    create unique index accounts_email_uq on accounts (email);
    analyze accounts;

    drop index accounts_email_uq;
    create unique index accounts_email_active_uq on accounts (lower(email)) where deleted_at is null;
    analyze accounts;

    explain (costs off) select * from accounts where lower(email) = 'active@x.uz' and deleted_at is null;
  solutionNotes: |
    - Oddiy `UNIQUE (email)` soft delete qilingan qatorlarni ham hisoblaydi, shuning uchun email qayta ishlatilmaydi. `WHERE deleted_at IS NULL` predikati noyoblikni faqat faol qatorlar bilan cheklaydi.
    - `lower(email)` ifodasi registrni e'tiborsiz qiladi: `Active@x.uz` va `active@x.uz` bitta qiymat bo'ladi. Ifoda immutable funksiya.
    - So'rov indeksni ishlatishi uchun u indeks ifodasini aynan (`lower(email)`) va predikatni aynan (`deleted_at IS NULL`) ishlatishi kerak. `WHERE email = ...` bu indeksga mos kelmaydi.
    - `ON CONFLICT` bilan ishlatganda predikatni ham yozing: `ON CONFLICT (lower(email)) WHERE deleted_at IS NULL`.
    - Ish serverida indeksni `CREATE UNIQUE INDEX CONCURRENTLY` bilan yarating (47-darsda): yangi indeks yaratilmaguncha eski indeks qolishi kerak.
  checklist:
    - "accounts_email_uq olib tashlangan"
    - "Yangi unique indeks lower(email) ifodasida va WHERE deleted_at IS NULL predikati bilan"
    - "Soft delete qilingan email qayta ro'yxatdan o'tadi, faol email rad etiladi (registrsiz)"
    - "lower(email) so'rovi indeks bilan bajariladi"
---

## Muammo

`orders` jadvalida 50000 qator bor, ulardan faqat 1% i `pending` holatida va ilova deyarli faqat shularni qidiradi. `status` ustuniga oddiy indeks qurdingiz: u 49500 ta `done` qiymatini ham saqlaydi, ularni hech kim qidirmaydi, har `UPDATE` va `INSERT` ularni baribir yangilaydi.

Ikkinchi holat: foydalanuvchini o'chirmaysiz, `deleted_at` belgilaysiz (soft delete). `email` ustida `UNIQUE` bor, shuning uchun o'chirilgan foydalanuvchi email'i bilan yangi hisob ochib bo'lmaydi. Uchinchisi: `WHERE lower(email) = 'ali@x.uz'` so'rovi `email` indeksini ishlatmaydi va butun jadvalni o'qiydi.

Uchala holatda ham yechim indeksga qaysi qatorlar va qanday qiymat kirishini o'zgartirish: partial va expression indekslar.

## Asosiy g'oya

### Partial indeks

Partial indeks jadvalning bir qismi ustida quriladi: qism WHERE predikati bilan belgilanadi va indeksda faqat shu predikatga mos qatorlar bo'ladi. `CREATE INDEX ... ON t (col) WHERE pred`. Predikat faqat shu jadvalning ustunlariga tayanishi kerak (ular indekslangan ustunlar bo'lishi shart emas), pastki so'rov va agregat ifodalar taqiqlangan.

Hujjat uchta foydali holatni ko'rsatadi:

- Umumiy qiymatlarni chiqarib tashlash. Qator ulushi bir necha foizdan ko'p bo'lgan qiymatni qidirsangiz, planner indeksni baribir ishlatmaydi (jadvalni ketma-ket o'qish arzonroq). Demak ularni indeksda saqlashning ma'nosi yo'q: indeks kichrayadi va yozish arzonlashadi. Kamchilik: umumiy qiymatlar oldindan ma'lum bo'lishi kerak va taqsimot o'zgarsa indeksni qayta qurish kerak.
- Qiziq bo'lmagan qiymatlarni chiqarib tashlash. Misol: faqat to'lanmagan buyurtmalar (`WHERE billed IS NOT TRUE`) tez-tez qidiriladi, to'langanlari kam. Indeks kichik va u to'langanlarni indeks orqali o'qishga yo'l qo'ymaydi.
- Qism ichida noyoblikni o'rnatish: `CREATE UNIQUE INDEX ... WHERE success`. Predikatga mos qatorlar ichida noyoblik, qolganlar cheklanmagan. Soft delete shunga yaqin: faqat `deleted_at IS NULL` qatorlar noyob bo'lsin.

### Planner partial indeksni qachon ishlatadi

Hujjat aniq qoida beradi: partial indeks ishlatilishi uchun tizim so'rovning WHERE sharti indeks predikatini mantiqan taqozo qilishini (implication) taniy olishi kerak. PostgreSQL'da murakkab teorema isbotlagich yo'q. U sodda tengsizlik implikatsiyalarini taniy oladi (`x < 1` dan `x < 2` kelib chiqadi), qolgan hollarda predikat so'rov shartining bir qismiga aynan mos kelishi kerak. Mos kelish planning vaqtida bajariladi. Shuning uchun parametrli so'rov (`x < ?`) hech qachon `x < 2` ni taqozo qilmaydi: parametr qiymati rejalashtirishda noma'lum.

Oqibati amalda: `WHERE status = 'pending'` partial indeksdan foydalanadi, `WHERE status = 'done'` yoki `WHERE order_nr = 3501` (hujjatdagi misol) ishlatmaydi, chunki buyurtma boshqa qismda bo'lishi mumkin.

### Expression indeks

Indeks ustuni jadval ustuni bo'lishi shart emas: u jadval ustunlaridan hisoblangan funksiya yoki ifoda bo'lishi mumkin. Klassik misol: registrga befarq qidiruv, `CREATE INDEX ON t (lower(col))`, so'rov `WHERE lower(col) = 'qiymat'`. Indeks ifodaning natijasini saqlaydi, qidiruvda qayta hisoblanmaydi: planner so'rovni oddiy `WHERE indexedcolumn = 'constant'` kabi ko'radi va tezlik oddiy indeks bilan bir xil.

Narxi: ifoda har `INSERT` va non-HOT `UPDATE` da hisoblanishi kerak (13-dars). Hujjatning xulosasi: ifodali indeks qidiruv tezligi yozish tezligidan muhimroq bo'lganda mantiqli.

Ifodali indeks UNIQUE bo'lishi mumkin: `UNIQUE (lower(email))` registri farq qiladigan dublikatlarni ham rad etadi. Oddiy `UNIQUE` cheklov bunday qoidani ifodalay olmaydi.

### Immutable talabi

Indeks ta'rifidagi hamma funksiya va operator immutable bo'lishi shart (ifoda ham, predikat ham): natija faqat argumentlarga bog'liq, tashqi omilga (sessiya sozlamasi, joriy vaqt, boshqa jadval) emas. Shart indeks xatti-harakati aniq bo'lishi uchun: aks holda indeksga yozilgan qiymat bugun bir xil, ertaga boshqa bo'lardi. O'zingiz yozgan funksiyani ishlatsangiz, uni `IMMUTABLE` deb belgilash sizning javobgarligingiz: noto'g'ri belgilangan funksiya indeksni jimgina buzadi. `timestamptz::date` immutable emas (sessiya zonasiga bog'liq), `(created_at at time zone 'UTC')::date` esa immutable (laboratoriyada ko'ramiz).

## Chuqurroq: implikatsiya, statistika va narxlar

### predtest.c: isbotlash

`predicate_implied_by` funksiyasi (`optimizer/util/predtest.c`) so'rovning WHERE shartlari ro'yxatini indeks predikati ro'yxatiga solishtiradi. Fayl izohiga ko'ra WHERE shartini CHECK cheklovi kabi qattiq implikatsiya bilan isbotlash mumkin: isbotlash `AND` va `OR` tuzilmasi bo'ylab boradi, atomlar uchun B-tree operator oilasining strategiyalaridan (`<`, `<=`, `=` va hokazo) foydalaniladi: shu bilan `x < 1` dan `x < 2` kelib chiqishi chiqariladi. Muhimi: izoh predikat immutable funksiyalardan iborat deb faraz qilishini aytadi, chunki o'zgaruvchan funksiyalar reja tuzilgandan keyin boshqa javob berishi mumkin.

Kod yo'lining oqibati: indeks predikatiga mos so'rov yozishda predikat shaklini aynan takrorlash eng xavfsiz. `WHERE deleted_at IS NULL` predikatiga mos so'rovda ham `deleted_at IS NULL` bo'lsin, `NOT (deleted_at IS NOT NULL)` kabi ekvivalent shakl emas.

### Statistika va HOT

Ifodali indeks uchun `ANALYZE` ifoda qiymatlarining statistikasini `pg_statistic` ga yozadi (`starelid` indeksga ishora qiladi, oddiy ustunli indekslar uchun yozuv yo'q, chunki u jadval ustuni statistikasini takrorlardi). Hujjat: bu funksiya selektivligini sezilarli yaxshilaydi. Laboratoriyada `lower(email) = x` uchun planner indeksgacha 100 qatorni kutgan (standart baho), indeks va ANALYZE dan keyin 1 qator.

`relcache.c` indeks ifodalari va predikatidagi ustunlarni ham indekslangan ustunlar to'plamiga qo'shadi (`pull_varattnos`). Shu to'plam `UPDATE` HOT bo'la oladimi yoki yo'qligiga qaraydi (13-dars). Ya'ni predikatdagi ustunni yangilash (`deleted_at` ni belgilash) qatorning partial indeksga kirish-chiqishini o'zgartiradi, va bu HOT'ga to'sqinlik qilishi mumkin.

### Indeks va index-only scan

Hujjat 41-darsda aytilgan cheklovni eslatadi: ifodali indeks (`f(x)`) index-only scan uchun yaroqli bo'lishi mumkin, lekin planner `x` ning o'zi kerak bo'lmasa ham, uni indeksda yo'q deb hisoblab, rad etishi mumkin. Ifoda yuk ustun (`INCLUDE`) bo'la olmaydi.

### ON CONFLICT va inference

`INSERT ... ON CONFLICT (...)` conflict target orqali arbiter indeksni topadi: unique indekslar ustun va ifodalarning aynan shu to'plamini o'z ichiga olishi kerak. Predikat ko'rsatilsa, u indeks predikatini taqozo qilishi kerak. Predikatsiz yozilgan target predikatli indeksni topa olmaydi, topilmasa xato chiqadi.

## Misol: hajm, reja, soft delete va uzun matn

### 1. Partial indeks: hajm va rejalar

`orders` da `pending` qatorlar 1%. Partial indekslar: `status = 'pending'` va `qty < 10`. Hajmni solishtirish uchun `orders_copy` nusxasida oddiy `status` indeksi quriladi.

```pg run
create table orders (id int generated always as identity, status text not null, customer_id int not null, qty int not null);
insert into orders (status, customer_id, qty)
select case when g % 100 = 0 then 'pending' else 'done' end, g % 1000, g % 50 from generate_series(1, 50000) g;
create index orders_status_part_idx on orders (status) where status = 'pending';
create index orders_qty_part_idx on orders (qty) where qty < 10;
create table orders_copy as select * from orders;
create index orders_copy_status_idx on orders_copy (status);
vacuum analyze orders;
vacuum analyze orders_copy;

select relname, pg_relation_size(oid) / 8192 as pages from pg_class
where relname in ('orders_copy_status_idx', 'orders_status_part_idx', 'orders_qty_part_idx') order by relname;

create function plan_idx(q text) returns text language plpgsql as $$
declare j jsonb;
begin
  execute 'explain (costs off, format json) ' || q into j;
  return coalesce((select string_agg(distinct m[1], ',') from regexp_matches(j::text, '"Index Name": "([a-z_]+)"', 'g') m), 'no index');
end $$;

select 'status = pending' as q, plan_idx('select * from orders where status = ''pending''') as idx
union all select 'status = done', plan_idx('select * from orders where status = ''done''')
union all select 'qty < 5', plan_idx('select * from orders where qty < 5')
union all select 'qty < 20', plan_idx('select * from orders where qty < 20');

prepare by_status(text) as select * from orders where status = $1;
set plan_cache_mode = force_generic_plan;
explain (costs off) execute by_status('pending');
set plan_cache_mode = force_custom_plan;
explain (costs off) execute by_status('pending');
```

```text
 relname                | pages
------------------------+-------
 orders_copy_status_idx | 44
 orders_qty_part_idx    | 11
 orders_status_part_idx | 2
(3 rows)

 q                | idx
------------------+------------------------
 status = pending | orders_status_part_idx
 status = done    | no index
 qty < 5          | orders_qty_part_idx
 qty < 20         | no index
(4 rows)

Seq Scan on orders
  Filter: (status = $1)

Index Scan using orders_status_part_idx on orders
```

Oddiy `status` indeksi 44 sahifa, `pending` partial indeksi atigi 2 sahifa. `qty < 10` partial indeksi 11 sahifa. Rejalar: `status = 'pending'` va `qty < 5` mos partial indeksni topdi (`qty < 5` dan `qty < 10` kelib chiqadi, sodda implikatsiya), `status = 'done'` va `qty < 20` esa hech qaysisini ishlata olmadi (indekssiz). Prepared statement'da parametr bilan generic plan `Seq Scan` bo'ldi (`Filter: (status = $1)`), custom plan esa parametr qiymatini ko'rib partial indeksni ishlatdi.

### 2. Partial unique indeks va ON CONFLICT

Soft delete uchun `email` bo'yicha unique indeks faqat faol qatorlarda (`deleted_at IS NULL`). `try_sql` funksiyasi buyruqni bajarib, natija yoki xato matnini qaytaradi.

```pg run
create table users (id int generated always as identity, email text not null, deleted_at timestamptz);
create unique index users_email_active_uq on users (email) where deleted_at is null;

create function try_sql(q text) returns text language plpgsql as $$
begin
  execute q;
  return 'ok';
exception when others then
  return sqlerrm;
end $$;

insert into users (email) values ('a@x.uz');
select 'active duplicate' as q, try_sql($q$insert into users (email) values ('a@x.uz')$q$) as result
union all select 'soft delete first copy',
  try_sql($q$update users set deleted_at = timestamptz '2026-01-01' where email = 'a@x.uz'$q$)
union all select 'insert after soft delete', try_sql($q$insert into users (email) values ('a@x.uz')$q$)
union all select 'second soft-deleted copy', try_sql($q$insert into users (email, deleted_at) values ('a@x.uz', timestamptz '2026-02-01')$q$)
union all select 'on conflict with predicate',
  try_sql($q$insert into users (email) values ('a@x.uz') on conflict (email) where deleted_at is null do nothing$q$)
union all select 'on conflict without predicate',
  try_sql($q$insert into users (email) values ('a@x.uz') on conflict (email) do nothing$q$);

select email, deleted_at is null as active from users order by id;
```

```text
 q                             | result
-------------------------------+-----------------------------------------------------------------------------------
 active duplicate              | duplicate key value violates unique constraint "users_email_active_uq"
 soft delete first copy        | ok
 insert after soft delete      | ok
 second soft-deleted copy      | ok
 on conflict with predicate    | ok
 on conflict without predicate | there is no unique or exclusion constraint matching the ON CONFLICT specification
(6 rows)

 email  | active
--------+--------
 a@x.uz | f
 a@x.uz | t
 a@x.uz | f
(3 rows)
```

Faol dublikat rad etildi, soft delete qilingandan keyin email qayta ishlatildi, o'chirilgan nusxalar soni chegaralanmagan. `ON CONFLICT` predikat bilan ishladi, predikatsiz esa indeksni topa olmadi.

### 3. Expression indeks: lower(email), statistika, immutable va md5

`people` jadvalida `email` aralash registrda, `bio` esa 3840 belgili matn. Avval indekssiz baho, keyin `lower(email)` indeksi va `ANALYZE`, so'ng immutable talabi va uzun matn uchun `md5`.

```pg run
create table people (id int generated always as identity, email text not null, joined timestamptz not null, bio text);
insert into people (email, joined, bio)
select case when g % 2 = 0 then 'User' || g else 'user' || g end || '@Example.uz', timestamptz '2026-01-01' + g * interval '1 minute',
       (select string_agg(md5(g::text || i::text), '') from generate_series(1, 120) i)
from generate_series(1, 20000) g;
analyze people;

create function est_rows(q text) returns text language plpgsql as $$
declare j jsonb;
begin
  execute 'explain (format json) ' || q into j;
  return (j -> 0 -> 'Plan' ->> 'Node Type') || ', plan_rows ' || (j -> 0 -> 'Plan' ->> 'Plan Rows');
end $$;
create function plan_idx(q text) returns text language plpgsql as $$
declare j jsonb;
begin
  execute 'explain (costs off, format json) ' || q into j;
  return coalesce((select string_agg(distinct m[1], ',') from regexp_matches(j::text, '"Index Name": "([a-z_]+)"', 'g') m), 'no index');
end $$;
create function try_sql(q text) returns text language plpgsql as $$
begin
  execute q;
  return 'ok';
exception when others then
  return sqlerrm;
end $$;

select 'before index' as step, est_rows($q$select * from people where lower(email) = 'user100@example.uz'$q$) as plan;
create index people_lower_email_idx on people (lower(email));
analyze people;
select 'after index + analyze' as step, est_rows($q$select * from people where lower(email) = 'user100@example.uz'$q$) as plan;

select 'lower(email) = x' as q, plan_idx($q$select * from people where lower(email) = 'user100@example.uz'$q$) as result
union all select 'email = x', plan_idx($q$select * from people where email = 'User100@Example.uz'$q$)
union all select 'index on joined::date', try_sql($q$create index people_date_idx on people ((joined::date))$q$)
union all select 'index on joined at time zone', try_sql($q$create index people_date_idx on people (((joined at time zone 'UTC')::date))$q$)
union all select 'index on plain bio', try_sql($q$create index people_bio_idx on people (bio)$q$)
union all select 'index on md5(bio)', try_sql($q$create index people_bio_md5_idx on people (md5(bio))$q$);

select attname, n_distinct from pg_stats where tablename = 'people_lower_email_idx';
```

```text
 step         | plan
--------------+-------------------------
 before index | Seq Scan, plan_rows 100
(1 row)

 step                  | plan
-----------------------+-------------------------
 after index + analyze | Index Scan, plan_rows 1
(1 row)

 q                            | result
------------------------------+-------------------------------------------------------------------------------------
 lower(email) = x             | people_lower_email_idx
 email = x                    | no index
 index on joined::date        | functions in index expression must be marked IMMUTABLE
 index on joined at time zone | ok
 index on plain bio           | index row size 3856 exceeds btree version 4 maximum 2704 for index "people_bio_idx"
 index on md5(bio)            | ok
(6 rows)

 attname | n_distinct
---------+------------
 lower   | -1
(1 row)
```

Indeksdan oldin planner `lower(email) = x` uchun 100 qatorni kutdi (funksiya selektivligini bilmaydi, standart baho). `lower(email)` indeksi va `ANALYZE` dan keyin baho 1 qator va reja `Index Scan`. `email = 'User100@Example.uz'` bu indeksni ishlatmaydi: so'rovda indeks ifodasi yo'q. `joined::date` indeksi immutable xatosi berdi, vaqt zonasi aniq berilgan variant o'tdi. `bio` bo'yicha oddiy indeks 3856 baytlik yozuv sababli 2704 chegarasiga urildi (37-dars), `md5(bio)` esa qisqa 32 belgili kalit bilan o'tdi. `pg_stats` da statistika `tablename = 'people_lower_email_idx'` ostida, `attname = lower`.

### Mashq: soft delete uchun partial va expression unique indeks

Starter oddiy `UNIQUE (email)` bilan boshlanadi. Uni olib tashlang va faol hisoblar ichida registrsiz noyob bo'lgan bitta indeks yarating.

```pg run
create table accounts (id int generated always as identity, email text not null, deleted_at timestamptz);
insert into accounts (email, deleted_at)
select 'user' || g || '@x.uz', case when g % 10 = 0 then timestamptz '2026-01-01' end
from generate_series(1, 20000) g;
insert into accounts (email) values ('active@x.uz');
insert into accounts (email, deleted_at) values ('deleted@x.uz', timestamptz '2026-01-01');
create unique index accounts_email_uq on accounts (email);
analyze accounts;

explain (costs off) select * from accounts where lower(email) = 'active@x.uz' and deleted_at is null;
```

```pg test
select 'accounts_email_uq olib tashlangan' as test,
       not exists (select 1 from pg_class where relname = 'accounts_email_uq') as ok;
select 'unique indeks lower(email) ifodasida va deleted_at IS NULL predikati bilan' as test,
       exists (select 1 from pg_index i
               where i.indrelid = 'accounts'::regclass and i.indisunique
                 and pg_get_indexdef(i.indexrelid) ilike '%lower(email)%'
                 and pg_get_indexdef(i.indexrelid) ilike '%where (deleted_at is null)%') as ok;
create function try_insert(e text) returns boolean language plpgsql as $f$
begin
  insert into accounts (email) values (e);
  return true;
exception when unique_violation then
  return false;
end $f$;
select 'soft delete qilingan email qayta ro''yxatdan o''tadi' as test,
       try_insert('deleted@x.uz') as ok;
select 'faol email rad etiladi' as test,
       not try_insert('active@x.uz') as ok;
select 'faol email registrsiz rad etiladi' as test,
       not try_insert('ACTIVE@x.uz') as ok;
create function acc_plan() returns text language plpgsql as $f$
declare j jsonb;
begin
  execute $q$explain (costs off, format json)
    select * from accounts where lower(email) = 'active@x.uz' and deleted_at is null$q$ into j;
  return j -> 0 -> 'Plan' ->> 'Node Type';
end $f$;
select 'lower(email) so''rovi indeks bilan bajariladi' as test,
       acc_plan() in ('Index Scan', 'Bitmap Heap Scan') as ok;
```

## Qachon qo'llamaslik kerak

- Partial indeksni "har ehtimolga qarshi" yaratmang. Hujjat aytadi: ko'p holatda partial indeksning oddiyga nisbatan afzalligi minimal, ba'zida zararli. U sizning qaysi qatorlar kerak ekanini planner'dan yaxshiroq bilishingizni anglatadi: buni so'rovlar va `EXPLAIN` bilan isbotlang.
- Partial indekslarni bo'linish o'rniga ishlatmang: `WHERE category = 1`, `= 2`, ... ko'p partial indeks yomon fikr. Planner ularning orasidagi bog'lanishni bilmaydi va har birini sinab ko'radi. Bitta `(category, data)` indeksi deyarli har doim yaxshiroq, haqiqiy bo'linish uchun partitioning kerak.
- Parametrli so'rovlarga partial indeks bilan ishonmang. Predikatga tayanadigan so'rovlarda konstantani so'rov matniga yozing yoki predikatni parametr bilan almashtirmang: generic plan uni ishlata olmaydi (laboratoriyada Seq Scan).
- Ifodali indeksni ifodaga mos kelmaydigan so'rov bilan ishlatishni kutmang: `lower(email)` indeksi `email = 'X'` ga yordam bermaydi. Ifodani so'rovda aynan takrorlash kerak, ORM bunga ba'zan yo'l bermaydi.
- Immutable bo'lmagan funksiyani `IMMUTABLE` deb belgilab indeks qurmang. Kelajakda natija o'zgarsa, indeks va jadval kelishmaydi, qidiruv ba'zi qatorlarni topmaydi va buni faqat `amcheck` yoki qayta qurish ochadi.
- Ifodali indeks narxini unutmang: ifoda har `INSERT` va non-HOT `UPDATE` da qayta hisoblanadi. Qimmat funksiya yozish yuklamasini ancha sekinlashtiradi.

## Production'da

- Mavjud partial va ifodali indekslar ta'rifini `pg_indexes.indexdef` yoki `pg_get_indexdef` bilan ko'ring: predikat (`WHERE`) va ifoda shu yerda. Katta jadvalda yangi indeks qurish uchun `CREATE INDEX CONCURRENTLY` (47-dars).
- Soft delete bilan ishlaganda unique indeks, `ON CONFLICT` va tashqi kalitlarni birga rejalang. Tashqi kalit `UNIQUE` cheklovga ishora qiladi, partial unique indeksga emas: ya'ni `deleted_at` bo'yicha partial indeks tashqi kalit uchun nishon bo'la olmaydi.
- Partial indeks predikatidagi qiymat tez-tez o'zgarsa (masalan, status `pending` dan `done` ga o'tadi), qator indeksga kirib chiqib turadi: har o'tish indeksga yozuv qo'shadi va eskisini o'lik qoldiradi. Bu `deleted_at` kabi predikat ustunlari HOT'ni to'sganini yodda tuting (13-dars).
- Ifodali indeks yaratilgandan keyin `ANALYZE` ni ishga tushiring: statistikasiz planner funksiya selektivligini bilmaydi. Autovacuum ham `ANALYZE` ni ishlatadi (31-dars), lekin birinchi marta kutmang.
- Uzun matn kaliti o'rniga `md5(col)` ishlatilsa, so'rovda ham aynan `md5(col) = md5('qiymat')` yozing va to'qnashuvdan himoyalanish uchun `col = 'qiymat'` ni ham qo'shing. Matn qidiruvi uchun (`LIKE`, o'xshashlik) bu mos emas, ular uchun 49-darsga qarang.
- Indekslar ishlatilayotganini `pg_stat_user_indexes.idx_scan` ko'rsatadi. Predikati hech qachon mos kelmaydigan partial indeks `idx_scan = 0` bo'lib qoladi va faqat yozuv narxini oshiradi (48-dars).

## Xulosa

- Partial indeks faqat predikatga mos qatorlarni saqlaydi: laboratoriyada 1% qatorli `pending` uchun oddiy indeksga nisbatan 2 sahifa va 44 sahifa. Unique bo'lsa, noyoblik faqat shu qism ichida (soft delete uchun mos).
- Planner partial indeksni so'rov sharti predikatni planning vaqtida taqozo qilsagina ishlatadi: faqat sodda implikatsiyalar (`x < 5` dan `x < 10`) va aynan mos shartlar. Parametrli (generic) reja uni ishlata olmaydi.
- Expression indeks ifoda natijasini saqlaydi (`lower(email)`): so'rov aynan shu ifodani ishlatsa tezlik oddiy indeksniki bilan bir xil. Ifoda va predikatdagi funksiyalar immutable bo'lishi shart; `timestamptz::date` emas, `at time zone 'UTC'` bilan esa mumkin.
- `ANALYZE` ifoda uchun statistika yig'adi: laboratoriyada baho 100 qatordan 1 qatorga tushdi va indeks ishlatildi.
- `ON CONFLICT` predikatli unique indeksni topishi uchun predikatni ham yozish kerak. Uzun matn uchun `md5(col)` ifodali indeksi 1/3 sahifa chegarasini chetlab o'tadi, so'rovda esa aynan shu ifodani yozish kerak.
- Partial indekslarni bo'linish o'rniga ko'paytirmang: bitta `(category, data)` yaxshiroq.
- Keyingi dars: hash indeks (43-dars).
