---
n: 58
slug: join-tartibi
title: "Join tartibi: dinamik dasturlash va GEQO"
summary: "Planner ko'p jadvalli join'da faqat usulni emas, tartibni ham tanlaydi. Standart qidiruv System R'dan kelgan dynamic programming: har jadvallar to'plami uchun bitta joinrel va uning eng arzon yo'llari, chap-chuqur va bushy daraxtlar. join_collapse_limit va from_collapse_limit qidiruv hajmini va yozilgan tartibning qotishini boshqaradi (default 8), geqo_threshold (default 12) dan boshlab esa GEQO: genetik, tasodifga asoslangan, geqo_effort va geqo_seed bilan boshqariladigan qidiruv. Laboratoriyada join_collapse_limit = 1 bilan yomon yozilgan tartib qotishi va GEQO kichik populyatsiyada DP'dan qimmatroq reja topishi ko'rsatiladi."
duration: 55
sources:
  - id: src-optimizer
    note: "optimizer README: join daraxti 'dynamic programming' bilan quriladi (avval ikki elementli joinrel'lar, keyin uch, to'rt va h.k.), join shartli juftliklar afzal, left-handed, right-handed va bushy daraxtlar bitta RelOptInfo ichida add_path() orqali raqobatlashadi; GEQO alohida /geqo modulida"
  - id: pg-planner
    note: "Performance Tips bo'limi 'Controlling the Planner with Explicit JOIN Clauses' va Server Configuration 'Query Planning': join_collapse_limit, from_collapse_limit (default 8), geqo, geqo_threshold (12), geqo_effort (5), geqo_pool_size, geqo_generations, geqo_selection_bias, geqo_seed; GEQO bobi (traveling salesman muammosi sifatida kodlash, steady state GA, edge recombination)"
  - id: selinger
    note: "System R maqolasi: join tartibini qisman tartiblar bo'yicha dynamic programming bilan tanlash g'oyasi. Bu darsdagi PostgreSQL xatti-harakati README va laboratoriya bilan alohida tekshirilgan"
quiz:
  - q: "Planner 5 ta jadvalli inner join uchun hamma 5! = 120 ta tartibni alohida baholamaydi. Dynamic programming buni qanday qisqartiradi?"
    options:
      - "Faqat so'rovda yozilgan tartibni baholaydi, boshqa tartiblarga qaramaydi"
      - "Har jadvallar to'plami uchun bitta joinrel yuritadi: to'plamni hosil qilishning turli yo'llari shu joinrel ichida raqobatlashadi va keyingi daraja faqat eng arzon yo'llardan foydalanadi"
      - "Tartiblarni tasodifiy tanlaydi va eng yaxshisini saqlaydi"
      - "Avval eng katta jadvalni oladi, qolganlarini hajmi bo'yicha ketma-ket qo'shadi"
    answer: 1
    explain: "README bo'yicha avval ikki elementli to'plamlar, keyin uch, to'rt elementlilari quriladi. {A B C} ni olishda {A B} qanday hosil bo'lgani muhim emas, faqat uning eng arzon yo'li. Yozilgan tartibni baholash join_collapse_limit = 1 holatiga xos, tasodifiy tanlash GEQO'ga, hajm bo'yicha ketma-ket qo'shish esa PostgreSQL'da yo'q."
  - q: "Sessiyada join_collapse_limit = 1 qo'yildi. So'rov FROM a JOIN b ON ... JOIN c ON ... JOIN d ON ... shaklida yozilgan. Planner nima qiladi?"
    options:
      - "Join'larni yozilgan tartibda, ya'ni ((a b) c) d daraxti bo'yicha bajaradi, faqat har juftlik uchun usul va scan turini tanlaydi"
      - "Hamma join'larni baribir qayta tartiblaydi, parametr faqat FULL JOIN'ga ta'sir qiladi"
      - "So'rovni rad etadi, chunki 1 ta jadvaldan ko'pini birlashtirib bo'lmaydi"
      - "GEQO'ga o'tadi"
    answer: 0
    explain: "1 qiymati explicit JOIN'larni FROM ro'yxatiga yassilashni o'chiradi, shuning uchun yozilgan tartib qotadi. Usul (hash, nested loop, merge) va scan turi esa baribir narx bo'yicha tanlanadi. Parametr FULL JOIN'ga emas, aynan yassilashga ta'sir qiladi, GEQO esa geqo_threshold bilan boshqariladi."
  - q: "13 ta jadvalli so'rov (hammasi inner join) bir deploydan keyin boshqa reja berdi, jadvallar o'zgarmagan, statistika yangilangan. Eng ehtimolli sabab nima?"
    options:
      - "Planner har deploydan keyin planni tasodifiy qayta tuzadi"
      - "PostgreSQL 12 tadan ko'p jadvalni birlashtira olmaydi va ortiqchasini tashlab yuboradi"
      - "work_mem yetmagani uchun planner join tartibini o'zgartirdi"
      - "13 element geqo_threshold (12) dan ko'p, shuning uchun reja genetik qidiruv bilan topiladi: u hamma tartibni ko'rmaydi va so'rov yoki statistika ozgina o'zgarsa boshqa yo'l tanlashi mumkin"
    answer: 3
    explain: "geqo_threshold = 12: FROM elementlari soni shu songa yetsa GEQO ishlaydi. U heuristik qidiruv, shuning uchun topilgan reja DP'dagi eng yaxshisidan yomonroq bo'lishi va kirish o'zgarganda sakrashi mumkin. Jadval soniga qattiq chegara yo'q, work_mem join tartibiga emas bajarilishga ta'sir qiladi."
  - q: "a LEFT JOIN (b JOIN c ON b.ref = c.id) ON a.id = b.id so'rovida planner nega b va c ni a bilan istalgan tartibda birlashtira olmaydi?"
    options:
      - "LEFT JOIN planner uchun hamma tartibni taqiqlaydi"
      - "b va c orasida indeks bo'lmagani uchun"
      - "a ning har bir qatori natijada bo'lishi kerak, shuning uchun avval b va c birlashtirilib, keyin a shu natijaga LEFT JOIN qilinishi shart; tartib semantikani o'zgartirmasligi uchun cheklanadi"
      - "join_collapse_limit LEFT JOIN uchun doim 1 bo'ladi"
    answer: 2
    explain: "Outer join semantikasi tartibni cheklaydi: ichki join natijasi shakllanmasa, a ning mos kelmagan qatorlari to'g'ri to'ldirilmaydi. Boshqa holatlarda (masalan a LEFT JOIN b LEFT JOIN c) tartib almashinishi mumkin. Faqat FULL JOIN tartibni butunlay qotiradi."
  - q: "Laboratoriyada geqo_pool_size = 2 va geqo_generations = 1 qo'yilganda GEQO DP'dan qimmatroq reja topdi, default populyatsiyada esa DP bilan bir xil narx chiqdi. Bu nimani ko'rsatadi?"
    options:
      - "GEQO doim DP'dan yomon reja topadi"
      - "GEQO'ning sifati qidiruv resursiga (populyatsiya va avlodlar soni) bog'liq: kichik resurs tasodifiy yo'llardan birini beradi, default'da esa bu so'rovda DP natijasi topildi, lekin kafolat yo'q"
      - "geqo_seed faqat hisobot uchun, qidiruvga ta'sir qilmaydi"
      - "DP va GEQO bir xil algoritm, parametrlar faqat vaqtni o'zgartiradi"
    answer: 1
    explain: "GEQO tasodifli, heuristik qidiruv: populyatsiya va avlodlar soni qancha kam bo'lsa, topilgan yo'l shuncha ko'proq tasodifga bog'liq (geqo_seed boshqa yo'llarni ochadi). Default'da DP narxi chiqqani kafolat emas, faqat shu so'rovning natijasi."
  - q: "Production'da 11 jadvalli hisobot so'rovi har safar bir xil, lekin ba'zan sekin reja tanlanadi. Qaysi xulosa to'g'ri?"
    options:
      - "Statistika yangilanishi ham, join_collapse_limit ham so'rov rejasini o'zgartira olmaydi"
      - "Rejani faqat indekslar belgilaydi, join tartibi hech qachon o'zgarmaydi"
      - "Darhol geqo = off qilib, hamma so'rovlarni DP bilan rejalash kerak"
      - "Avval EXPLAIN'da baholangan va haqiqiy qatorlar soni farqini ko'rish kerak: tartib noto'g'ri baholangan oraliq natijadan kelib chiqadi. join_collapse_limit = 1 va qo'lda tartib faqat shu sabab aniqlangandan keyin, SET LOCAL bilan"
    answer: 3
    explain: "Tartib xatosi odatda noto'g'ri baholangan oraliq natija hajmidan keladi (54-darsda batafsil). Tartibni qo'lda qotirish kuchli, lekin keyin statistika o'zgarsa ham eski tartib qoladi, shuning uchun tor doirada (SET LOCAL) qo'llanadi. geqo = off ko'p jadvalli so'rovlarda rejalashni uzoq cho'zishi mumkin, hamma so'rovga bunday o'zgartirish tavsiya etilmaydi."
task:
  title: "Yomon yozilgan join tartibini tuzatish"
  prompt: |
    Starter besh jadvalli `order_items`, `orders`, `customers`, `products`, `categories` bazasini, `plan_cost(text)` funksiyasini va `reports` jadvalini yaratadi. `reports` da bitta so'rov bor: u eng katta jadvaldan boshlab join qiladi, selektiv filtr (`customers.country = 'UZ'` va `categories.id = 7`) esa oxirida. Sessiyada `join_collapse_limit = 1`, ya'ni yozilgan tartib qotgan.

    `reports.q` ni shunday qayta yozing (`update reports set q = ...`):

    - natija (bitta son: mos qatorlar soni) o'zgarmasin;
    - so'rov beshta jadvalning hammasini ishlatsin;
    - `join_collapse_limit = 1` qolgan holda `plan_cost(q)` boshlang'ich narxdan kamida 2 baravar past bo'lsin.

    Maslahat: selektiv filtrli jadvaldan boshlang va har keyingi join oldingi natijaga indeks orqali ulansin. Tekshiruv `reports` jadvalini, sessiya sozlamasini va rejaning narxini ko'radi.
  lang: sql
  starter: |
    create table categories (id int primary key, name text);
    create table products (id int primary key, category_id int not null, price numeric(8,2));
    create table customers (id int primary key, country text);
    create table orders (id int primary key, customer_id int not null);
    create table order_items (id int primary key, order_id int not null, product_id int not null, qty int);
    insert into categories select g, 'cat' || g from generate_series(1, 50) g;
    insert into products select g, 1 + g % 50, 5 + g % 90 from generate_series(1, 2000) g;
    insert into customers select g, case when g % 100 = 0 then 'UZ' else 'XX' end from generate_series(1, 5000) g;
    insert into orders select g, 1 + g % 5000 from generate_series(1, 15000) g;
    insert into order_items select g, 1 + g % 15000, 1 + (g * 7) % 2000, 1 + g % 5 from generate_series(1, 30000) g;
    create index on orders (customer_id);
    create index on order_items (order_id);
    create index on order_items (product_id);
    create index on products (category_id);
    analyze;

    create function plan_cost(q text) returns numeric language plpgsql as $$
    declare r json;
    begin
      execute 'explain (format json) ' || q into r;
      return (r->0->'Plan'->>'Total Cost')::numeric;
    end $$;
    create function run_value(q text) returns bigint language plpgsql as $$
    declare n bigint;
    begin
      execute q into n;
      return n;
    end $$;

    create table reports (name text primary key, q text not null);
    insert into reports values ('kategoriya hisoboti', $q$
    select count(*) from order_items oi
    join orders o on o.id = oi.order_id
    join customers cu on cu.id = o.customer_id
    join products p on p.id = oi.product_id
    join categories c on c.id = p.category_id
    where cu.country = 'UZ' and c.id = 7 $q$);
    set join_collapse_limit = 1;

    create table baseline as
      select plan_cost(q) as cost, run_value(q) as n from reports;

    -- bu yerda reports.q ni yangilang:

    select name, plan_cost(q) as cost, (select cost from baseline) as baseline_cost from reports;
  solution: |
    create table categories (id int primary key, name text);
    create table products (id int primary key, category_id int not null, price numeric(8,2));
    create table customers (id int primary key, country text);
    create table orders (id int primary key, customer_id int not null);
    create table order_items (id int primary key, order_id int not null, product_id int not null, qty int);
    insert into categories select g, 'cat' || g from generate_series(1, 50) g;
    insert into products select g, 1 + g % 50, 5 + g % 90 from generate_series(1, 2000) g;
    insert into customers select g, case when g % 100 = 0 then 'UZ' else 'XX' end from generate_series(1, 5000) g;
    insert into orders select g, 1 + g % 5000 from generate_series(1, 15000) g;
    insert into order_items select g, 1 + g % 15000, 1 + (g * 7) % 2000, 1 + g % 5 from generate_series(1, 30000) g;
    create index on orders (customer_id);
    create index on order_items (order_id);
    create index on order_items (product_id);
    create index on products (category_id);
    analyze;

    create function plan_cost(q text) returns numeric language plpgsql as $$
    declare r json;
    begin
      execute 'explain (format json) ' || q into r;
      return (r->0->'Plan'->>'Total Cost')::numeric;
    end $$;
    create function run_value(q text) returns bigint language plpgsql as $$
    declare n bigint;
    begin
      execute q into n;
      return n;
    end $$;

    create table reports (name text primary key, q text not null);
    insert into reports values ('kategoriya hisoboti', $q$
    select count(*) from order_items oi
    join orders o on o.id = oi.order_id
    join customers cu on cu.id = o.customer_id
    join products p on p.id = oi.product_id
    join categories c on c.id = p.category_id
    where cu.country = 'UZ' and c.id = 7 $q$);
    set join_collapse_limit = 1;

    create table baseline as
      select plan_cost(q) as cost, run_value(q) as n from reports;

    update reports set q = $q$
    select count(*) from customers cu
    join orders o on o.customer_id = cu.id
    join order_items oi on oi.order_id = o.id
    join products p on p.id = oi.product_id
    join categories c on c.id = p.category_id
    where cu.country = 'UZ' and c.id = 7 $q$
    where name = 'kategoriya hisoboti';

    select name, plan_cost(q) as cost, (select cost from baseline) as baseline_cost from reports;
  solutionNotes: |
    - `join_collapse_limit = 1` bo'lganda planner `FROM ... JOIN ... JOIN ...` ni yozilgan daraxt bo'yicha qoldiradi. Starter'dagi tartib eng katta jadval `order_items` dan boshlanadi, shuning uchun oraliq natija avval kattaligicha qoladi, filtr esa oxirida ishlaydi.
    - Yechim `customers` (filtr `country = 'UZ'`, ya'ni jadvalning bir foizi) dan boshlaydi, har keyingi join oldingi kichik natijani indeks orqali (`orders.customer_id`, `order_items.order_id`, `products.id`) ulaydi. Shu tartib `join_collapse_limit = 8` bilan DP topadigan rejaning narxiga teng.
    - Natija o'zgarmasligi shart: join'lar inner, shuning uchun tartib qiymatni o'zgartirmaydi, faqat narxni. `run_value` shuni solishtiradi.
    - Boshqa to'g'ri tartiblar ham bo'lishi mumkin (masalan `categories` dan boshlash). Tekshiruv aniq tartibni emas, narx pasayishini talab qiladi.
    - Real loyihada bunday qotirishni `SET LOCAL join_collapse_limit = 1` bilan faqat bitta tranzaksiyada qo'llang: statistika o'zgarsa qotgan tartib eskirib qolishi mumkin.
  checklist:
    - "reports jadvalida hali bitta so'rov bor"
    - "So'rov natijasi (mos qatorlar soni) boshlang'ich bilan bir xil"
    - "So'rov beshta jadvalning hammasini ishlatadi"
    - "join_collapse_limit = 1 qolgan holda reja narxi boshlang'ichdan kamida 2 baravar past"
---

## Muammo

Hisobot so'rovi oylar davomida uch jadvalni birlashtirib, tez ishlab keldi. Keyin ORM har yangi filtr uchun yana bitta `JOIN` qo'sha boshladi va so'rov to'qqiz, o'n, o'n ikki jadvalga yetdi. Bir deploydan keyin ikki xil hodisa ko'rinishi mumkin. Birinchisida so'rov birdaniga sekinlashadi, `EXPLAIN` esa boshqa reja ko'rsatadi: jadvallar boshqa tartibda birlashtirilgan, oraliq natija bir necha baravar katta. Ikkinchisida `EXPLAIN ANALYZE` oxirida `Planning Time` `Execution Time` dan katta: so'rovni bajarishdan ko'ra rejalashtirish ko'proq vaqt oladi.

Ikkalasi bitta savolga borib taqaladi: planner jadvallarni qaysi tartibda birlashtiradi va bu tartibni qanday topadi? Natija qiymati tartibga bog'liq emas, narxi esa juda bog'liq. Uch jadval uchun tartiblar kam, o'nta jadval uchun ular millionlab (10! = 3 628 800), o'n ikkitasi uchun yuz millionlab (12! = 479 001 600) bo'ladi. Bu dars qidiruvning ichini ochadi: standart dynamic programming, uni boshqaradigan `join_collapse_limit` va `from_collapse_limit`, va o'n ikki elementdan boshlab ishga tushadigan GEQO. Har juftlik uchun usulni (nested loop, hash join, merge join) tanlash 57-darsda batafsil, bu yerda savol boshqa: qaysi jadvallar birinchi bo'lib birlashadi.

## Asosiy g'oya

### Tartib narxni belgilaydi

Inner join assotsiativ va kommutativ: `(a JOIN b) JOIN c` va `a JOIN (b JOIN c)` bir xil qatorlarni beradi. Farq oraliq natijada. Agar `order_items` ni avval `orders` bilan birlashtirsangiz, oraliq natija butun jadval kattaligida bo'ladi va filtr (masalan `customers.country = 'UZ'`) faqat oxirida ishlaydi. Agar avval selektiv filtrli kichik jadvaldan boshlasangiz, har bosqichda bir necha o'nlab qator qoladi va keyingi join'lar indeks bo'yicha nuqtaviy qidiruvga aylanadi. Planner oraliq natija hajmini selectivity baholaridan hisoblaydi (54-darsda batafsil), shuning uchun tartibni tanlash aslida eng arzon daraxtni topish masalasi.

Faqat chap-chuqur (har bosqichda bitta jadval qo'shiladigan) tartiblarning o'zi n! ta. Ularga bushy daraxtlar (ikkala tomoni ham join natijasi) va har juftlik uchun usul va scan varianti qo'shiladi. Hammasini alohida baholab bo'lmaydi.

### Dynamic programming

Standart planner qidiruvni optimizer README'dagi "dynamic programming" bilan quradi, g'oya System R maqolasidan (Selinger va boshqalar, 1979). Qadamlari:

1. Birinchi o'tishda bevosita join sharti bor ikki jadvalli juftliklar ko'riladi, har juftlik uchun har bir usul bilan path tuziladi.
2. Ikkinchi o'tishda uch jadvalli to'plamlar, keyin to'rt jadvalli va hokazo. Oxirgi o'tishda hamma jadvalni qamragan yagona to'plam.
3. Har jadvallar to'plami uchun bitta joinrel (`RelOptInfo`) yuritiladi. To'plamni hosil qilishning hamma yo'llari (turli tartib, turli usul) shu joinrel ichida `add_path()` orqali raqobatlashadi va faqat arzonlari qoladi.

Mohiyati shu: `{A B C}` ni `{A B}` ga `C` ni qo'shib olishda `{A B}` qanday hosil qilingani ahamiyatsiz, faqat uning eng arzon yo'li (va keyingi bosqichga foydali saralangan tartibli yo'li) kerak. Shuning uchun n! o'rniga jadvallar to'plamlari soni sanaladi. Planner `{1 2 3}` ni `{1 2}` + `{3}` (chap-chuqur), `{3}` + `{1 2}` (o'ng tomonli) va `{1 2}` + `{3 4}` kabi bushy kombinatsiyalardan oladi.

Qidiruvni yana bir qoida kichraytiradi: join sharti bor juftliklar afzal, shartsiz juftlik (Cartesian product) faqat boshqa yo'l qolmaganda ko'riladi. Natijada qidiruv hajmi so'rov shakliga bog'liq. Zanjir shaklidagi so'rovda (`a-b-c-d`) faqat ketma-ket bo'laklar to'plam bo'la oladi, ya'ni jadval soniga nisbatan kvadratik o'sadi. Yulduz shaklida (bitta fakt jadvali va k ta o'lchov jadvali, o'lchovlar bir-biri bilan bog'lanmagan) fakt jadvali bilan o'lchovlarning har qanday qismi to'plam bo'la oladi: 2 ning k-darajasi. Demak "12 jadval" o'z-o'zidan hajm emas, shakl ham muhim.

### Qidiruvni cheklash: join_collapse_limit va from_collapse_limit

`FROM a JOIN b ON ... JOIN c ON ...` parse daraxtida ichma-ich join'lar. Planner ularni "yassilab" (flatten) bitta FROM ro'yxatiga aylantirsa, DP hamma tartibni ko'ra oladi. Yassilash faqat natijada ro'yxat `join_collapse_limit` (default 8) dan uzun bo'lmasa bajariladi. Ro'yxat uzun bo'lsa yassilash to'xtaydi va yozilgan daraxtning ichki bo'laklari alohida masala sifatida rejalanadi: tartibning bir qismi sintaksis bilan qotadi. `from_collapse_limit` (default 8) xuddi shuni FROM dagi subquery'lar uchun qiladi (subquery'larni birlashtirish 61-darsda).

Qiymat 1 bo'lsa hech qanday yassilash bo'lmaydi: yozilgan tartib aynan bajariladi, faqat har juftlik uchun usul va scan turi narx bo'yicha tanlanadi. Hujjat buni ongli vosita sifatida tilga oladi: planner noto'g'ri tartib tanlasa, siz tartibni `JOIN` sintaksisi bilan qo'lda bera olasiz, rejalash ham tezlashadi. Narxi: tartib qotgandan keyin statistika yoki ma'lumot hajmi o'zgarsa ham planner uni o'zgartira olmaydi.

Outer join'lar tartibni cheklaydi, lekin turlicha. `a LEFT JOIN (b JOIN c ...) ON ...` da planner b va c ni avval birlashtirishga majbur: `a` ning har qatori natijada bo'lishi kerak. `a LEFT JOIN b ... LEFT JOIN c ...` da esa b yoki c ni birinchi qo'shish mumkin. Faqat `FULL JOIN` tartibni butunlay qotiradi. Oddiy `INNER JOIN`, `CROSS JOIN` va vergul bilan yozilgan FROM semantik jihatdan bir xil va tartibni cheklamaydi.

### GEQO

Elementlar soni `geqo_threshold` (default 12) ga yetganda planner DP'dan voz kechib GEQO'ga o'tadi (`FULL JOIN` bitta element deb sanaladi). GEQO tartibni sayohatchi savdogar masalasi (TSP) sifatida ko'radi: reja butun sonlar qatori, masalan `4-1-3-2` "avval 4 va 1, keyin 3, keyin 2" deydi. Populyatsiya shunday qatorlardan iborat, har bir qator baholanadi, eng yomonlari yangilari bilan almashtiriladi (steady state), yangilari juftlarni "chatishtirish" (edge recombination) orqali hosil bo'ladi. Har tartib uchun usul va scan baribir oddiy narx modeli bilan tanlanadi (README bunga alohida urg'u beradi: har juftlik uchun hamma path'lar GEQO rejimida ham ko'riladi).

GEQO rejalashni qisqartiradi, lekin kafolat bermaydi: eng yaxshi tartib topilmasligi mumkin. Parametrlar: `geqo_effort` (1 dan 10 gacha, default 5) o'zi hech narsa qilmaydi, faqat boshqa parametrlarning default'ini hisoblaydi; `geqo_pool_size` (0 bo'lsa effort va jadval soniga qarab tanlanadi), `geqo_generations`, `geqo_selection_bias` (1.5 dan 2.0 gacha, default 2.0) va `geqo_seed` (0 dan 1 gacha, default 0). `geqo_seed` tasodifiy sonlar generatorining boshlang'ich qiymati: uni o'zgartirsangiz boshqa yo'llar ko'riladi va natija yaxshiroq yoki yomonroq chiqishi mumkin.

## Chuqurroq: join tartibi nimaga bog'liq

Rejadagi tartib hamisha uchta narsa natijasi: statistika, join shartlari va qidiruv chegaralari.

**Statistika va oraliq hajm.** DP har joinrel uchun qator sonini baholaydi. Baho xato bo'lsa (masalan bog'liq ustunlar, 55-darsda), eng arzon deb tanlangan tartib aslida qimmat chiqadi. Tartib sozlamalari bundan oldin kelmaydi: avval baholash xatosini `EXPLAIN ANALYZE` da topish kerak (51-darsda batafsil).

**Tranzitiv shartlar.** Planner `a.id = b.id AND b.id = c.id` dan `a.id = c.id` ni ham chiqarib oladi (EquivalenceClass), shuning uchun yozilmagan juftliklar ham join shartli bo'lib qoladi va qidiruv kengayadi. Bu foydali: ko'proq tartib ochiladi. Narxi: rejalash vaqti oshadi.

**Chegaralar o'zaro ta'sirida.** Ikkala `collapse_limit` default'da 8, GEQO esa 12 dan ishlaydi. Hujjat ogohlantiradi: collapse limit'larni `geqo_threshold` ga teng yoki undan katta qilish GEQO ishga tushishiga olib kelishi mumkin. Ya'ni "limitni 20 ga ko'tarayin" o'ylanmagan qaror bo'lishi mumkin: DP o'rniga GEQO ishlab, reja sifati pasayishi ehtimoli bor.

**GEQO barqarorligi.** `geqo_seed` aniq bo'lgani uchun bir xil so'rov va bir xil statistika bilan GEQO reja ham bir xil chiqadi. Lekin so'rovga bitta jadval qo'shsangiz yoki ro'yxat tartibini o'zgartirsangiz, tasodifiy yo'l butunlay boshqacha ketadi. Shu sababli 12 jadvaldan oshgan so'rovda "kichik o'zgarish katta reja farqi" kuzatiladi.

**Rejalash vaqti ham xarajat.** Planner har bajarilishda qaytadan rejalashtiradi (prepared statement bo'lmasa, 62-darsda). Murakkab join'li so'rov tez-tez va qisqa ishlasa, rejalash bajarilishdan qimmatroq bo'lishi mumkin. Bunday joyda tartibni qotirish yoki so'rovni soddalashtirish ikkala xarajatni kamaytiradi.

## Misol: tartib qotganda va GEQO ichida

Birinchi blok besh jadvalli bazani yaratadi va bitta so'rovni uch xil rejimda baholaydi. `plan_cost` funksiyasi `EXPLAIN (FORMAT JSON)` dan umumiy narxni oladi va har chaqiruvda `join_collapse_limit` ni o'zi qo'yadi. So'rov 'UZ' mamlakatidagi mijozlarning 7-kategoriya mahsulotlari bo'yicha buyurtma qatorlarini sanaydi. Ikki xil yozilish: yomoni eng katta jadval `order_items` dan boshlaydi, yaxshisi selektiv `customers` dan.

```pg run
create table categories (id int primary key, name text);
create table products (id int primary key, category_id int not null, price numeric(8,2));
create table customers (id int primary key, country text);
create table orders (id int primary key, customer_id int not null);
create table order_items (id int primary key, order_id int not null, product_id int not null, qty int);
insert into categories select g, 'cat' || g from generate_series(1, 50) g;
insert into products select g, 1 + g % 50, 5 + g % 90 from generate_series(1, 2000) g;
insert into customers select g, case when g % 100 = 0 then 'UZ' else 'XX' end from generate_series(1, 5000) g;
insert into orders select g, 1 + g % 5000 from generate_series(1, 15000) g;
insert into order_items select g, 1 + g % 15000, 1 + (g * 7) % 2000, 1 + g % 5 from generate_series(1, 30000) g;
create index on orders (customer_id);
create index on order_items (order_id);
create index on order_items (product_id);
create index on products (category_id);
analyze;

create function plan_cost(q text, jcl int) returns numeric language plpgsql as $$
declare r json;
begin
  perform set_config('join_collapse_limit', jcl::text, true);
  execute 'explain (format json) ' || q into r;
  return (r->0->'Plan'->>'Total Cost')::numeric;
end $$;

select current_setting('join_collapse_limit') as jcl,
       current_setting('from_collapse_limit') as fcl,
       current_setting('geqo_threshold') as geqo_threshold;

select 'default (8)' as rejim, plan_cost($q$
select c.name, count(*) from order_items oi
join orders o on o.id = oi.order_id
join customers cu on cu.id = o.customer_id
join products p on p.id = oi.product_id
join categories c on c.id = p.category_id
where cu.country = 'UZ' and c.id = 7 group by c.name $q$, 8) as cost
union all
select 'limit 1, yomon tartib', plan_cost($q$
select c.name, count(*) from order_items oi
join orders o on o.id = oi.order_id
join customers cu on cu.id = o.customer_id
join products p on p.id = oi.product_id
join categories c on c.id = p.category_id
where cu.country = 'UZ' and c.id = 7 group by c.name $q$, 1)
union all
select 'limit 1, yaxshi tartib', plan_cost($q$
select c.name, count(*) from customers cu
join orders o on o.customer_id = cu.id
join order_items oi on oi.order_id = o.id
join products p on p.id = oi.product_id
join categories c on c.id = p.category_id
where cu.country = 'UZ' and c.id = 7 group by c.name $q$, 1);
```

```text
 jcl | fcl | geqo_threshold
-----+-----+----------------
 8   | 8   | 12
(1 row)

 rejim                  | cost
------------------------+---------
 default (8)            | 422.66
 limit 1, yomon tartib  | 1130.41
 limit 1, yaxshi tartib | 422.66
(3 rows)
```

Birinchi jadval ikkala limit default 8 ekanini va `geqo_threshold` 12 ekanini tasdiqlaydi. Ikkinchida DP (limit 8) so'rovning yozilishidan qat'i nazar eng arzon tartibni topdi. Tartib qotganda (limit 1) yomon yozilgan variant 2,7 baravar qimmat, yaxshi yozilgani esa aynan DP'ning narxiga teng: planner shu tartibni o'zi ham tanlagan edi. Bu hujjat aytgan texnikaning mohiyati: agar tartibni siz planner'dan yaxshiroq bilsangiz, uni `JOIN` sintaksisi bilan qotirasiz. Odatda aksincha bo'ladi, shuning uchun qotirishni ehtiyotkorlik bilan qo'llang. Endi yomon tartibning rejasi qanday ko'rinishini ko'ramiz.

```pg run
create table categories (id int primary key, name text);
create table products (id int primary key, category_id int not null, price numeric(8,2));
create table customers (id int primary key, country text);
create table orders (id int primary key, customer_id int not null);
create table order_items (id int primary key, order_id int not null, product_id int not null, qty int);
insert into categories select g, 'cat' || g from generate_series(1, 50) g;
insert into products select g, 1 + g % 50, 5 + g % 90 from generate_series(1, 2000) g;
insert into customers select g, case when g % 100 = 0 then 'UZ' else 'XX' end from generate_series(1, 5000) g;
insert into orders select g, 1 + g % 5000 from generate_series(1, 15000) g;
insert into order_items select g, 1 + g % 15000, 1 + (g * 7) % 2000, 1 + g % 5 from generate_series(1, 30000) g;
create index on orders (customer_id);
create index on order_items (order_id);
create index on order_items (product_id);
create index on products (category_id);
analyze;

set join_collapse_limit = 1;

explain (costs off)
select c.name, count(*)
from order_items oi
join orders o on o.id = oi.order_id
join customers cu on cu.id = o.customer_id
join products p on p.id = oi.product_id
join categories c on c.id = p.category_id
where cu.country = 'UZ' and c.id = 7
group by c.name;
```

```text
GroupAggregate
  Group Key: c.name
  ->  Sort
        Sort Key: c.name
        ->  Nested Loop
              ->  Seq Scan on categories c
                    Filter: (id = 7)
              ->  Hash Join
                    Hash Cond: (oi.product_id = p.id)
                    ->  Hash Join
                          Hash Cond: (o.customer_id = cu.id)
                          ->  Hash Join
                                Hash Cond: (oi.order_id = o.id)
                                ->  Seq Scan on order_items oi
                                ->  Hash
                                      ->  Seq Scan on orders o
                          ->  Hash
                                ->  Seq Scan on customers cu
                                      Filter: (country = 'UZ'::text)
                    ->  Hash
                          ->  Bitmap Heap Scan on products p
                                Recheck Cond: (category_id = 7)
                                ->  Bitmap Index Scan on products_category_id_idx
                                      Index Cond: (category_id = 7)
```

Reja yozilgan tartibni aynan takrorlaydi: eng ichkarida `order_items` va `orders` birlashadi (ikkalasi ham butun jadval), ularga `customers`, keyin `products`, eng oxirida `categories` ulanadi (yuqori `Nested Loop` ning bir qatorli tashqi tomoni). Selektiv filtr (`country = 'UZ'`, `c.id = 7`) har bosqichga keyinroq yetib boradi, shuning uchun oraliq natijalar katta qoladi. Hash Join'lar va Seq Scan'lar shundan. Default limit bilan DP filtrli jadvallarni oldinga olib o'tgan bo'lardi.

Endi GEQO. Yulduz shaklidagi so'rov: bitta fakt jadvali va o'n bitta o'lchov jadvali, jami o'n ikki element, ya'ni `geqo_threshold` ga teng. `geqo_cost` funksiyasi bitta so'rovni berilgan GEQO sozlamalari bilan baholaydi. Birinchi qator DP (chegarani 100 ga qo'yib GEQO o'chiriladi), keyingilari GEQO: ataylab juda kichik populyatsiya (2 ta) va bitta avlod bilan, uch xil `geqo_seed`, oxirgisi esa default populyatsiya bilan.

```pg run
create table fact (id int primary key, d1 int, d2 int, d3 int, d4 int, d5 int, d6 int, d7 int, d8 int, d9 int, d10 int, d11 int);
create table dim1 (id int primary key, v int);
create table dim2 (id int primary key, v int);
create table dim3 (id int primary key, v int);
create table dim4 (id int primary key, v int);
create table dim5 (id int primary key, v int);
create table dim6 (id int primary key, v int);
create table dim7 (id int primary key, v int);
create table dim8 (id int primary key, v int);
create table dim9 (id int primary key, v int);
create table dim10 (id int primary key, v int);
create table dim11 (id int primary key, v int);
insert into fact select g, g%10+1, g%17+1, g%24+1, g%31+1, g%38+1, g%45+1, g%52+1, g%59+1, g%66+1, g%73+1, g%80+1 from generate_series(1, 20000) g;
insert into dim1 select g, g from generate_series(1, 10) g;
insert into dim2 select g, g from generate_series(1, 17) g;
insert into dim3 select g, g from generate_series(1, 24) g;
insert into dim4 select g, g from generate_series(1, 31) g;
insert into dim5 select g, g from generate_series(1, 38) g;
insert into dim6 select g, g from generate_series(1, 45) g;
insert into dim7 select g, g from generate_series(1, 52) g;
insert into dim8 select g, g from generate_series(1, 59) g;
insert into dim9 select g, g from generate_series(1, 66) g;
insert into dim10 select g, g from generate_series(1, 73) g;
insert into dim11 select g, g from generate_series(1, 80) g;
analyze;

create function geqo_cost(q text, threshold int, pool int, gens int, seed float8) returns numeric language plpgsql as $$
declare r json;
begin
  perform set_config('geqo_threshold', threshold::text, true);
  perform set_config('geqo_pool_size', pool::text, true);
  perform set_config('geqo_generations', gens::text, true);
  perform set_config('geqo_seed', seed::text, true);
  execute 'explain (format json) ' || q into r;
  return (r->0->'Plan'->>'Total Cost')::numeric;
end $$;

with q(sql) as (values ($q$
select count(*) from fact f
join dim1 t1 on t1.id = f.d1 join dim2 t2 on t2.id = f.d2 join dim3 t3 on t3.id = f.d3
join dim4 t4 on t4.id = f.d4 join dim5 t5 on t5.id = f.d5 join dim6 t6 on t6.id = f.d6
join dim7 t7 on t7.id = f.d7 join dim8 t8 on t8.id = f.d8 join dim9 t9 on t9.id = f.d9
join dim10 t10 on t10.id = f.d10 join dim11 t11 on t11.id = f.d11
where t1.v < 3 and t4.v < 12 and t7.v < 21 and t9.v < 27 $q$))
select 'DP (GEQO o''chiq)' as rejim, geqo_cost(sql, 100, 0, 0, 0) as cost from q
union all select 'GEQO, pool 2, seed 0', geqo_cost(sql, 2, 2, 1, 0) from q
union all select 'GEQO, pool 2, seed 0.3', geqo_cost(sql, 2, 2, 1, 0.3) from q
union all select 'GEQO, pool 2, seed 0.6', geqo_cost(sql, 2, 2, 1, 0.6) from q
union all select 'GEQO, default pool', geqo_cost(sql, 2, 0, 0, 0) from q;
```

```text
 rejim                  | cost
------------------------+--------
 DP (GEQO o'chiq)       | 495.29
 GEQO, pool 2, seed 0   | 503.27
 GEQO, pool 2, seed 0.3 | 499.03
 GEQO, pool 2, seed 0.6 | 507.60
 GEQO, default pool     | 495.29
(5 rows)
```

DP narxi 495.29. Kichik populyatsiyali GEQO uch xil `geqo_seed` bilan uch xil, hammasi DP'dan qimmat reja topdi: tasodifiy yo'l qanchalik omadli bo'lishi seed'ga bog'liq. Default populyatsiya (pool size va generations 0, ya'ni effort bo'yicha hisoblanadi) bu so'rovda DP bilan bir xil narxni topdi. Bu kafolat emas: bu yerda so'rov oddiy yulduz, murakkab shaklda GEQO boshqacha bo'lishi mumkin.

### Mashq: yomon yozilgan join tartibini tuzatish

Starter yuqoridagi besh jadvalni, `plan_cost` va `run_value` funksiyalarini va `reports` jadvalini yaratadi. `reports.q` eng katta jadvaldan boshlanadi, sessiyada esa `join_collapse_limit = 1`. `update reports set q = ...` bilan so'rovni shunday qayta yozingki, natija o'zgarmasin, hamma jadval ishlatilsin va reja narxi kamida ikki baravar kamaysin.

```pg run
create table categories (id int primary key, name text);
create table products (id int primary key, category_id int not null, price numeric(8,2));
create table customers (id int primary key, country text);
create table orders (id int primary key, customer_id int not null);
create table order_items (id int primary key, order_id int not null, product_id int not null, qty int);
insert into categories select g, 'cat' || g from generate_series(1, 50) g;
insert into products select g, 1 + g % 50, 5 + g % 90 from generate_series(1, 2000) g;
insert into customers select g, case when g % 100 = 0 then 'UZ' else 'XX' end from generate_series(1, 5000) g;
insert into orders select g, 1 + g % 5000 from generate_series(1, 15000) g;
insert into order_items select g, 1 + g % 15000, 1 + (g * 7) % 2000, 1 + g % 5 from generate_series(1, 30000) g;
create index on orders (customer_id);
create index on order_items (order_id);
create index on order_items (product_id);
create index on products (category_id);
analyze;

create function plan_cost(q text) returns numeric language plpgsql as $$
declare r json;
begin
  execute 'explain (format json) ' || q into r;
  return (r->0->'Plan'->>'Total Cost')::numeric;
end $$;
create function run_value(q text) returns bigint language plpgsql as $$
declare n bigint;
begin
  execute q into n;
  return n;
end $$;

create table reports (name text primary key, q text not null);
insert into reports values ('kategoriya hisoboti', $q$
select count(*) from order_items oi
join orders o on o.id = oi.order_id
join customers cu on cu.id = o.customer_id
join products p on p.id = oi.product_id
join categories c on c.id = p.category_id
where cu.country = 'UZ' and c.id = 7 $q$);
set join_collapse_limit = 1;

create table baseline as
  select plan_cost(q) as cost, run_value(q) as n from reports;

-- bu yerda reports.q ni yangilang:

select name, plan_cost(q) as cost, (select cost from baseline) as baseline_cost from reports;
```

```pg test
select 'join_collapse_limit = 1 qolgan' as test,
       current_setting('join_collapse_limit') = '1' as ok;
select 'reports da bitta so''rov bor' as test,
       (select count(*) from reports) = 1 as ok;
select 'natija o''zgarmagan' as test,
       (select run_value(q) from reports) = (select n from baseline) as ok;
select 'so''rov beshta jadvalni ishlatadi' as test,
       (select q from reports) ~* 'customers' and (select q from reports) ~* 'orders'
       and (select q from reports) ~* 'order_items' and (select q from reports) ~* 'products'
       and (select q from reports) ~* 'categories' as ok;
select 'reja narxi boshlang''ichdan kamida 2 baravar past' as test,
       (select plan_cost(q) from reports) * 2 <= (select cost from baseline) as ok;
```

## Qachon qo'llamaslik kerak

- `join_collapse_limit = 1` ni global qilmang. U hamma so'rovda planner'ni "ko'r" qiladi: har ORM so'rovi yozilgan tartibda ishlaydi va statistika o'zgarganda ham tartib qotib qoladi. Qo'llasangiz, `SET LOCAL` bilan bitta tranzaksiyada va faqat tartib xatosi `EXPLAIN ANALYZE` da isbotlangandan keyin.
- Collapse limit'larni katta qiymatga ko'tarish "ko'proq optimal reja" kafolati emas. Rejalash vaqti jadval soniga qarab tez o'sadi, `geqo_threshold` ga yetgach esa GEQO ishlaydi va sifat tushishi mumkin. Avval so'rovni soddalashtiring: ortiqcha `JOIN`, ishlatilmaydigan jadvallar, ko'rinishlar zanjiri.
- `geqo = off` ham, `geqo_threshold` ni juda katta qilish ham hujjat tavsiyasi emas ("production'da o'chirmaslik ma'qul"). Ko'p jadvalli so'rovda DP rejalash vaqtini sekundlarga yetkazishi mumkin, bu esa har bajarilishda to'lanadi.
- Tartib xatosini tartib bilan emas, sababi bilan davolang. Ko'pincha muammo noto'g'ri baholangan qator soni: bog'liq ustunlar, eskirgan statistika. Statistikani tuzatish (53-55 darslar) rejani hamma so'rovda yaxshilaydi, tartibni qotirish esa bitta so'rovda.
- GEQO natijasiga "determinizm" sifatida tayanmang. `geqo_seed` aniq bo'lsa ham, so'rov va statistika o'zgarsa tanlangan yo'l boshqa bo'ladi. Seed'ni "yaxshi reja" topguncha aylantirish production'da qabul qilinmaydi.

## Production'da

- Rejalash vaqtini o'lchang: `EXPLAIN (ANALYZE)` oxiridagi `Planning Time` va (agar `pg_stat_statements.track_planning` yoqilgan bo'lsa, 64-darsda) `mean_plan_time`. Ko'p jadvalli so'rovlarda bu qiymat bajarilishdan qimmatroq bo'lsa, muammo join tartibining qidiruv hajmida.
- So'rovdagi FROM elementlari sonini (join qilingan jadvallar, subquery'lar, ko'rinishlarning ichidagilari) sanang: 8 va 12 ikki chegara. ORM yoki view qatlami elementlarni sezdirmay oshirib yuborishi mumkin.
- Reja o'zgarganda `EXPLAIN ANALYZE` da oraliq join'larning baholangan va haqiqiy qator sonini solishtiring. Farq katta bo'lgan joydan boshlab (51-darsda batafsil) statistika yoki extended statistics orqali tuzating.
- Tartibni qotirish zarur bo'lsa: tranzaksiya ichida `SET LOCAL join_collapse_limit = 1`, `JOIN` larni kerakli tartibda yozing, va izohda sababini qoldiring. Statistika yoki ma'lumot hajmi o'zgarganda qayta ko'ring.
- GEQO ostida reja sakrashi kuzatilsa, `auto_explain` (64-darsda) bilan ikkala rejani log'ga yozing va farq qaysi tartibdan kelganini solishtiring.

## Xulosa

- Join natijasi tartibga bog'liq emas, narxi bog'liq: planner oraliq natija hajmini baholab eng arzon tartibni qidiradi.
- Standart qidiruv dynamic programming: har jadvallar to'plami uchun bitta joinrel, to'plamni hosil qilishning hamma yo'llari (chap-chuqur, o'ng tomonli, bushy) `add_path()` da raqobatlashadi.
- `join_collapse_limit` va `from_collapse_limit` (default 8) yassilash chegarasi; 1 qiymati yozilgan tartibni qotiradi. `FULL JOIN` tartibni to'liq, `LEFT JOIN` qisman cheklaydi.
- `geqo_threshold` (default 12) dan boshlab GEQO: tasodifga asoslangan heuristik qidiruv, `geqo_effort`, `geqo_pool_size`, `geqo_seed` bilan boshqariladi, DP'dan yomon reja topishi mumkin.
- Tartib xatosini avval baholash xatosi sifatida tekshiring, tartibni qotirish esa tor doirada (`SET LOCAL`) oxirgi chora.
- Keyingi dars: saralash, agregatsiya va `work_mem`: operator xotiraga sig'masa nima bo'ladi.
