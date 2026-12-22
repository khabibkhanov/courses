---
n: 40
slug: kop-ustunli
title: "Ko'p ustunli indeks va ustunlar tartibi"
summary: "Ko'p ustunli B-tree yozuvlari ustunlar bo'yicha leksikografik tartibda saqlanadi, shuning uchun qaysi shartlar indeksning qaysi oralig'ini o'qishini ustunlar tartibi belgilaydi: boshdagi tenglik shartlari va birinchi tengliksiz ustundagi tengsizlik oralig'ni cheklaydi, qolgan ustunlar faqat indeks ichida filtrlanadi. Skip scan boshdagi ustunsiz so'rovni ko'p qidiruvlarga aylantiradi (Index Searches), ASC/DESC aralash ORDER BY esa mos indeks tartibini talab qiladi. Laboratoriyada (a, b) va (b, a) indekslari EXPLAIN va buffer hisobi bilan solishtiriladi."
duration: 60
sources:
  - id: pg-multicolumn
    note: "Multicolumn Indexes hujjati: qaysi ma'lumot turlari ko'p ustunni qo'llaydi, 32 ustun chegarasi, B-tree uchun asosiy qoida (boshdagi tenglik va birinchi tengliksiz ustundagi tengsizlik oralig'ni cheklaydi), skip scan misollari; Indexes and ORDER BY: ASC/DESC/NULLS aralash tartib"
  - id: winand
    note: "Use The Index, Luke: ko'p ustunli indekslarda ustunlar tartibi va ularning so'rov shartlariga mosligi (tenglik avval, diapazon keyin) g'oyasi; bu darsdagi sonlar PostgreSQL 19 laboratoriyasidan olingan"
  - id: pg-btree
    note: "B-Tree Indexes hujjati: skipsupport (6-support funksiyasi), operator class'lar skip scan'ga yaroqli, hamda bt_page_items va EXPLAIN dagi Index Searches bilan birga o'qish; nbtpreprocesskeys.c izohi: skip array va SK_BT_REQFWD/REQBKWD bayroqlari"
quiz:
  - q: "(a, b) indeksi bor. Skip scan'siz, qaysi so'rov indeksning eng tor oralig'ini o'qiydi?"
    options:
      - "`WHERE b = 10`: ikkinchi ustundagi tenglik indeksda to'g'ridan-to'g'ri qidiriladi"
      - "`WHERE a > 5 AND b = 10`: diapazon va tenglik birga oraliqni eng ko'p toraytiradi"
      - "`WHERE a = 5 AND b > 10`: boshdagi tenglik va keyingi tengsizlik oraliqni cheklaydi"
      - "`WHERE a = 5 OR b = 10`: OR ikkala ustunni ishlatib, oraliqni ikki tomondan cheklaydi"
    answer: 2
    explain: "Qoida: boshdagi ustunlardagi tenglik shartlari va birinchi tengliksiz ustundagi tengsizlik oraliqni cheklaydi. Undan keyingi ustunlardagi shartlar faqat indeks ichida tekshiriladi (heap'ga borishni tejaydi), lekin o'qiladigan oraliqni kamaytirmaydi. a > 5 bo'lsa, undan keyingi b = 10 sharti oraliqni toraytira olmaydi. OR ikki indeks yoki bitmap birlashtirishni talab qiladi."
  - q: "t_ab (a, b) va t_ba (b, a) indekslari bir xil ma'lumotda. So'rov: WHERE a BETWEEN 5 AND 7 AND b = 123. Laboratoriyada (a, b) 3 qidiruv va 7 buffer, (b, a) esa 1 qidiruv va 3 buffer ko'rsatdi. Sabab?"
    options:
      - "(b, a) da tenglik ustuni birinchi, diapazon oxirgi: oraliq bitta qidiruv bilan to'liq cheklanadi"
      - "(b, a) indeksi kichikroq, shuning uchun tezroq"
      - "Planner har doim ikkinchi indeksni afzal ko'radi"
      - "b ustuni noyobroq (5000 xil qiymat, a da esa 20), shuning uchun u har doim birinchi bo'lishi kerak"
    answer: 0
    explain: "Tenglik ustunlarini oldinga, diapazon ustunini oxirga qo'yish oraliqni eng ko'p toraytiradi. (a, b) da diapazon birinchi, shuning uchun b = 123 sharti har a qiymati uchun alohida qidiruv talab qiladi (skip scan). Indeks hajmi ikkalasida bir xil, 276 sahifa. Noyoblik qoida emas: a = 5 AND b BETWEEN 100 AND 200 so'rovida aksincha, (a, b) 3 sahifa, (b, a) esa 8 sahifa o'qiydi. Tartibni noyoblik emas, so'rov shartlari belgilaydi."
  - q: "EXPLAIN (a, b) indeksida WHERE b = 123 uchun Index Searches: 21 ko'rsatdi (a ustuni 20 xil qiymatli). Bu nimani anglatadi?"
    options:
      - "Indeks so'rov davomida 21 marta qayta qurilgan va har safar boshidan o'qilgan"
      - "Planner xato qilgan: boshdagi ustunga shart yo'q, indeks ishlatilmasligi kerak edi"
      - "Har indeks sahifasi 21 martadan qayta o'qilgan, chunki a da 20 xil qiymat bor"
      - "Skip scan: a ning har qiymati (20 ta) uchun alohida qidiruv bajarilgan"
    answer: 3
    explain: "PostgreSQL 18 dan boshlab WHERE b = 123 qismida boshdagi ustun uchun skip array hosil bo'ladi: a = ANY(barcha a qiymatlari) AND b = 123. Har qiymat uchun indeksga yangi qidiruv bo'ladi, shuning uchun qidiruvlar soni qiymatlar soniga yaqin. Bu a ning kam xil qiymatlarida to'laroq scan'dan arzonroq; ko'p xil qiymatda planner skip scan'ni tanlamaydi."
  - q: "(user_id, score) indeksi bor. ORDER BY user_id, score DESC LIMIT 5 so'rovining rejasida Incremental Sort bor. Uni yo'qotish uchun nima qilish kerak?"
    options:
      - "Hech narsa: B-tree teskari yo'nalishda o'qilib, aralash tartibni ham bera oladi"
      - "(user_id ASC, score DESC) indeksini yaratish: aralash tartib indeksda saqlanadi"
      - "enable_sort = off qo'yish: planner saralashni rejadan butunlay olib tashlaydi"
      - "LIMIT ni olib tashlash: shunda planner indeksni tayyor tartibda oxirigacha o'qiydi"
    answer: 1
    explain: "(user_id, score) indeksi to'g'ri yo'nalishda user_id, score tartibini, teskari yo'nalishda user_id DESC, score DESC tartibini beradi. user_id ASC, score DESC aralash tartibni oddiy indeks bera olmaydi: planner indeksdan user_id bo'yicha tartiblangan oqimni oladi va ichida Incremental Sort qiladi. Aralash tartibli indeks bilan reja saralashsiz Index Scan bo'ladi."
  - q: "Ko'p ustunli indekslarda ustunlar tartibi haqidagi qaysi maslahat noto'g'ri yoki to'liq emas?"
    options:
      - "Tenglik ustunlari oldinda, keyin diapazon yoki ORDER BY ustuni tursin"
      - "Boshqa ustun tartibi boshqa shakldagi so'rovlarga xizmat qilishi mumkin"
      - "Tartibni noyoblikka emas, amaldagi so'rovlar shartiga qarab tanlang"
      - "Eng noyob ustunni doim birinchi qo'ying: shunda indeks eng tez torayadi"
    answer: 3
    explain: "Noyoblik bo'yicha qat'iy qoida noto'g'ri: tartibni so'rov shartlari belgilaydi. Laboratoriyada a = 5 AND b BETWEEN 100 AND 200 so'rovi (a, b) indeksida 3 sahifa, (b, a) indeksida 8 sahifa o'qidi, holbuki b noyobroq. Qolgan uch maslahat to'g'ri: tenglik ustunlari oldinda, keyin diapazon yoki ORDER BY ustuni; boshqa tartib boshqa so'rov shakllariga mos keladi. Ikkala indeks hajmi bir xil (276 sahifa)."
  - q: "(a, b) indeksi bor. Yana alohida (a) indeksi mavjud. Umuman olganda (a) indeksi haqida nima deyish to'g'ri?"
    options:
      - "Odatda ortiqcha: (a, b) a shartiga ham xizmat qiladi, (a) yozish narxini oshiradi"
      - "Majburiy: (a, b) da kalit juftlik bo'lib saqlanadi, a ning o'zi bo'yicha qidirib bo'lmaydi"
      - "Kerak: (a) bo'lmasa, a bo'yicha qidiruv (a, b) indeksini boshidan oxirigacha o'qiydi"
      - "Ortiqcha, chunki PostgreSQL bir xil ustunli ikkita indeksni avtomatik ravishda birlashtiradi"
    answer: 0
    explain: "(a) indeksi (a, b) ning boshi (prefiksi). a ga shart qo'yilgan so'rovlar (a, b) indeksini to'g'ridan-to'g'ri ishlatadi (laboratoriyada ab: a = 5 bitta qidiruv, 16 buffer). (a, b) kattaroq, shuning uchun faqat a ni juda ko'p o'qiydigan so'rovlarda (a) kichikroq bo'lgani foyda beradi; bu o'lchab ko'rilgan holda alohida qaror. Boshqa hollarda har qo'shimcha indeks har INSERT va UPDATE da yozuv narxi (48-darsda)."
  - q: "t_ba (b, a) indeksida WHERE a = 5 so'rovi uchun planner Seq Scan tanladi (541 buffer). enable_seqscan = off bilan indeks 1 qidiruv va 276 buffer o'qidi. Nega skip scan ishlatilmadi?"
    options:
      - "Skip scan boshdagi ustun unique bo'lgandagina ishlaydi, b ustuni esa unique emas"
      - "Skip scan UPDATE va DELETE rejalarida qo'llanadi, oddiy SELECT so'rovida ishlamaydi"
      - "b da 5000 xil qiymat bor: shuncha alohida qidiruv to'liq indeks scan'idan qimmat"
      - "Skip scan int turidagi ustunlarda ishlaydi, boshqa turlarda skipsupport yo'q"
    answer: 2
    explain: "Skip scan faqat kam xil qiymatli boshdagi ustunda arzon (hujjat shuni aytadi). Ko'p xil qiymat bo'lsa, planner indeksni to'liq o'qishni (276 sahifa) yoki jadvalni scan qilishni (541 buffer) afzal ko'radi. Skip scan turi bo'yicha cheklanmagan: skipsupport funksiyasi bo'lmasa ham ishlaydi, faqat samaradorligi pastroq bo'lishi mumkin."
task:
  title: "Ustunlar tartibini tuzatish"
  prompt: |
    Boshlang'ich kod `bookings` jadvali va `(night, hotel_id)` indeksini yaratadi. Quyidagi so'rov har kuni takrorlanadi:

    ```
    select hotel_id, night from bookings
    where hotel_id = 17 and night between date '2026-03-01' and date '2026-03-07'
    order by night;
    ```

    Hozirgi indeksda ustunlar tartibi so'rov uchun noqulay: bir necha qidiruv va ko'p buffer. Indeksni almashtiring:

    - `bookings` da (`hotel_id`, `night`) ustunlari tartibida indeks bo'lsin;
    - eski `(night, hotel_id)` indeksi olib tashlansin;
    - so'rov Index Only Scan ishlatsin, `Index Searches` 1 bo'lsin va 4 tadan ortiq sahifa o'qilmasin.

    Jadvalga tegmang.
  lang: sql
  starter: |
    create table bookings (id int generated always as identity, hotel_id int not null, night date not null, guests int not null);
    insert into bookings (hotel_id, night, guests)
    select g % 200, date '2026-01-01' + ((g / 200) % 300), 1 + g % 4 from generate_series(1, 60000) g;
    create index bookings_night_hotel_idx on bookings (night, hotel_id);
    vacuum analyze bookings;

    explain (costs off)
    select hotel_id, night from bookings
    where hotel_id = 17 and night between date '2026-03-01' and date '2026-03-07'
    order by night;
  solution: |
    create table bookings (id int generated always as identity, hotel_id int not null, night date not null, guests int not null);
    insert into bookings (hotel_id, night, guests)
    select g % 200, date '2026-01-01' + ((g / 200) % 300), 1 + g % 4 from generate_series(1, 60000) g;
    create index bookings_night_hotel_idx on bookings (night, hotel_id);
    vacuum analyze bookings;

    drop index bookings_night_hotel_idx;
    create index bookings_hotel_night_idx on bookings (hotel_id, night);

    explain (costs off)
    select hotel_id, night from bookings
    where hotel_id = 17 and night between date '2026-03-01' and date '2026-03-07'
    order by night;
  solutionNotes: |
    - So'rovda `hotel_id` tenglik, `night` esa diapazon. Qoidaga ko'ra tenglik ustuni birinchi, diapazon ustuni ikkinchi bo'lishi kerak: (hotel_id, night) bitta qidiruv bilan kerakli oraliqqa tushadi va `ORDER BY night` uchun saralash ham kerak emas.
    - Eski (night, hotel_id) indeksida diapazon birinchi: PostgreSQL 19 skip scan bilan ishlay oladi, lekin har kun uchun alohida qidiruv bo'ladi (laboratoriyada bu so'rov uchun 4 qidiruv va 12 buffer, yangi indeksda 1 qidiruv va 3 buffer).
    - Eski indeksni olib tashlash shart: ikkita indeks har INSERT va UPDATE da yozuv narxini oshiradi va ortiqcha. Ish serverida uni `DROP INDEX CONCURRENTLY` bilan olib tashlang.
    - `vacuum analyze` jadval o'zgarmagani uchun qayta kerak emas: visibility map allaqachon o'rnatilgan, shuning uchun Index Only Scan heap'ga bormaydi (41-darsda).
  checklist:
    - "bookings da (hotel_id, night) ustunlari tartibida indeks bor"
    - "(night, hotel_id) indeksi olib tashlangan"
    - "so'rov Index Only Scan bilan ishlaydi, Index Searches 1"
    - "o'qilgan sahifalar soni 4 dan oshmaydi"
---

## Muammo

`orders` jadvalida `(customer_id, created_at)` indeksi bor. Jamoadagi hamkasbingiz `WHERE created_at > now() - interval '1 day'` so'rovi sekin ishlayotganini aytadi va "indeks bor-ku, nega ishlatmayapti?" deb so'raydi. Ikkinchisi yangi indeks yaratayotib "eng noyob ustunni birinchi qo'yish kerak" degan maslahatga amal qiladi, natijada eng ko'p ishlatiladigan so'rov sekinlashadi. Uchinchisi `ORDER BY user_id, score DESC LIMIT 5` so'rovi uchun `(user_id, score)` indeksi qurdi, lekin reja baribir saralaydi.

Uchala holat ham bitta savolga tayanadi: ko'p ustunli B-tree'da yozuvlar qaysi tartibda joylashgan va so'rov shartlari shu tartibning qaysi qismini o'qishga majbur qiladi. 37-darsda indeks sahifalarida kalitlar (va oxirida heap TID) tartiblangan holda turishini ko'rdik. Bu darsda shu tartib ko'p ustun uchun nimani anglatishini, skip scan'ni va `ORDER BY` bilan aloqani ko'ramiz.

## Asosiy g'oya

### Tartib leksikografik

`(a, b)` indeksida yozuvlar avval `a` bo'yicha, `a` teng bo'lganda `b` bo'yicha saralanadi. Telefon daftarini tasavvur qiling: familiya bo'yicha tartiblangan, ichida ism bo'yicha. Familiyani bilsangiz kerakli joyga darhol tushasiz, faqat ismni bilsangiz hamma sahifalarni varaqlashingiz kerak edi.

Indeksning bitta `a` qiymatiga tegishli yozuvlari ketma-ket turadi va `b` bo'yicha tartiblangan. Shuning uchun `a = 5` sharti indeksda bitta uzluksiz oraliq beradi, `a = 5 AND b = 123` esa shu oraliq ichida bitta nuqta.

### Qaysi shartlar oraliqni cheklaydi

Hujjatdagi aniq qoida shunday: boshdagi ustunlardagi tenglik shartlari va birinchi tengliksiz ustundagi tengsizlik shartlari indeksning o'qiladigan qismini cheklaydi. Undan o'ngdagi ustunlarga qo'yilgan shartlar indeksning ichida tekshiriladi (shuning uchun jadvalga ortiqcha borishni tejaydi), lekin o'qiladigan oraliqni kamaytirmaydi.

Misol, `(a, b, c)` indeksi va `WHERE a = 5 AND b >= 42 AND c < 77`:

- `a = 5` va `b >= 42` oraliqni belgilaydi: `a = 5, b = 42` dan `a = 5` ning oxirigacha;
- `c < 77` shartiga to'g'ri kelmaydigan yozuvlar o'sha oraliq ichida bo'ladi, indeks ularni ko'radi va tashlab ketadi, heap'ga bormaydi (skip scan foydali bo'lsa, ularni indeks ichida o'tkazib yuborish ham mumkin, quyida).

Shu qoidadan ikki oqibat: tenglik shartlari bor ustunlar oldinda, diapazon yoki tengsizlik shartli ustun oxirda bo'lsa, oraliq eng tor bo'ladi; va `a > 5 AND b = 10` kabi shartda birinchi ustun diapazon bo'lgani uchun `b = 10` oraliqni toraytirmaydi (skip scan qo'llanmasa).

### Skip scan: boshdagi ustunsiz so'rov

`(a, b)` indeksida `WHERE b = 123` oldin (PostgreSQL 18 dan avval) to'liq indeks scan'iga aylanardi. Endi B-tree shartni `a = ANY('{a ning barcha qiymatlari}') AND b = 123` ko'rinishiga keltira oladi. Bu skip scan: indeks `a` ning har bir real qiymati uchun alohida qidiruv bajaradi, har safar `(a_i, 123)` nuqtasiga tushadi va keyingi `a` ga sakraydi. Hujjat shartlarini aniq aytadi: u faqat boshdagi ustunning xil qiymatlari kam bo'lganda foydali, chunki aks holda qidiruvlar soni ko'payib ketadi. Planner narxni baholab, yo skip scan'ni, yo to'liq indeks scan'ini, yo jadvalning ketma-ket scan'ini tanlaydi.

`EXPLAIN (ANALYZE)` da `Index Searches` qatori shu qidiruvlar sonini ko'rsatadi. Birinchi ustuni 20 xil qiymatli indeksda skip scan 21 qidiruv qildi (laboratoriyada ko'ramiz): qidiruvlar soni boshdagi ustunning xil qiymatlari soniga yaqin, so'rovdagi shartlar soniga emas.

### ASC, DESC va ORDER BY

B-tree standart ravishda o'sish tartibida va NULL oxirida saqlaydi. Indeks oldinga o'qilsa `ORDER BY a, b`, orqaga o'qilsa `ORDER BY a DESC, b DESC` beradi: ikkala yo'nalishda ham hamma ustunlar birgalikda teskari bo'ladi. `ORDER BY a ASC, b DESC` esa oddiy `(a, b)` indeksida mavjud emas va shu tartib kerak bo'lsa indeks `(a ASC, b DESC)` ko'rinishida yaratiladi (38-darsda aytganimizdek, bir ustunli indeksda DESC ortiqcha, ko'p ustunlida ma'noli). Oddiy indeks bilan planner Incremental Sort ishlatadi: indeks `a` bo'yicha tartiblangan oqim beradi, `b` bo'yicha tartiblashni har `a` guruhi ichida qiladi.

NULL qiymatlar ham tartibning qismi. Standart indeks `ASC NULLS LAST` tartibida saqlanadi, shuning uchun oldinga o'qish `ORDER BY x` ga, orqaga o'qish esa `ORDER BY x DESC` ga (u standart bo'yicha `NULLS FIRST`) mos keladi. Agar so'rovlaringiz `ORDER BY x NULLS FIRST` yoki `ORDER BY x DESC NULLS LAST` so'rasa, indeksni `(x NULLS FIRST)` bilan yaratish kerak: bunday indeks oldinga o'qilganda `ASC NULLS FIRST`, orqaga o'qilganda `DESC NULLS LAST` beradi. Ko'p ustunli indeksda har ustun uchun o'z tartibi alohida beriladi, shuning uchun bu variantlar aynan shu yerda ma'noga ega. Sahifalab ro'yxat (pagination) so'rovlarida odatiy `ORDER BY created_at DESC, id DESC LIMIT 20` shaklini `(created_at, id)` indeksi orqaga o'qib saralashsiz bajaradi, `created_at DESC, id ASC` esa aralash indeks talab qiladi.

## Chuqurroq: scan kalitlari, bayroqlar va qidiruvlar

`nbtpreprocesskeys.c` indeks shartlarini ustun tartibida joylab, har biriga qaysi yo'nalishda scan'ni davom ettirish uchun majburiy ekanini bildiruvchi bayroq qo'yadi (`SK_BT_REQFWD` va `SK_BT_REQBKWD`). Fayldagi izohdagi misol: `x = 1 AND y < 4 AND z < 5` sharti uchun `(1, 2, 7)` yozuvi rad etiladi, lekin scan to'xtamaydi, chunki `(1, 3, z)` yozuvlari bo'lishi mumkin. Scan faqat `(1, 4, z)` ga yetganda to'xtaydi, chunki undan keyin hech qaysi yozuv `y < 4` ga mos kelmaydi. Shu sababli oldingi ustunlardagi `=` kalitlar ikkala yo'nalishda majburiy, birinchi tengliksiz ustundagi `<` va `<=` oldinga, `>` va `>=` orqaga majburiy bo'ladi.

Skip scan shu mexanizmning kengaytmasi. Preprocessing tenglik sharti bo'lmagan ustun uchun `skip array` hosil qiladi: u oddiy `= ANY` massivi kabi ishlaydi, lekin elementlari oldindan emas, kerak bo'lganda indeksdagi qiymatlardan yaratiladi. Izoh aniq aytadi: 18 gacha `WHERE y = 4` doim to'liq scan bo'lgan, endi u `x = ANY(har qanday x) AND y = 4` ko'rinishiga keltiriladi va ko'p xil `x` bo'lganda to'liq scan kabi ishlaydi. Tengsizlik bo'lsa (`a BETWEEN 5 AND 7`), skip array shu oraliq ichidagi qiymatlardan hosil bo'ladi.

Operator class `skipsupport` funksiyasini (6-support funksiya, 36-darsda ko'rgan edik) bersa, B-tree keyingi qiymatni to'g'ridan-to'g'ri hisoblay oladi (masalan, `int` uchun `n + 1`), aks holda o'zining zaxira usulidan foydalanadi. Hujjat: skipsupport yo'q operator class'lar ham skip scan'ga yaroqli, faqat ba'zi diskret turlarda samaradorlik pastroq bo'lishi mumkin.

Oddiy `IN (1, 11, 19)` ham xuddi shu mexanizm bilan ishlaydi: har element uchun qidiruv. `Index Searches` har doim ham elementlar soniga teng emas: hujjat misolida `IN (1, 2, 3, 4)` bir qidiruv bilan bajariladi, chunki mos yozuvlar indeksda yonma-yon, bitta leaf sahifada turadi.

### Ustunlar tartibi va indeks hajmi

Ustunlar tartibi hajmga ham ta'sir qilishi mumkin, chunki pivot tuple'lar (37-dars) suffix truncation bilan faqat farqlovchi ustunlarni saqlaydi. Birinchi ustuni yetarlicha farqlovchi indeksda ichki pivot'lar qisqa. Laboratoriyada ikkita int ustun uchun hajm bir xil (276 sahifa), uzun matn kaliti bo'lganda esa 37-darsdagidek farq katta bo'lishi mumkin.

Ko'p ustunli indeks B-tree, GiST, GIN va BRIN'da bor, jami ustunlar (INCLUDE bilan) 32 tadan oshmaydi. Samaradorlik indeks turiga qarab farq qiladi: B-tree va GiST'da birinchi ustun muhim, GIN va BRIN'da hamma ustun shartlari bir xil samarali (45-46-darslar).

## Misol: ustunlar tartibi laboratoriyada

### 1. (a, b) va (b, a): qidiruvlar va buffer'lar

Bir xil 100000 qator ikki jadvalda: `t_ab` da indeks `(a, b)`, `t_ba` da `(b, a)`. `a` 20 xil qiymatli, `b` 5000 xil qiymatli, `(a, b)` juftliklari noyob. `probe` funksiyasi so'rovni `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` bilan ishga tushirib, reja turi, `Index Searches` va o'qilgan sahifalar (hit + read) sonini qaytaradi. Buffer yig'indisi hit va read nisbatiga bog'liq emas, shuning uchun natija barqaror.

```pg run
create table t_ab (a int not null, b int not null, pad text);
create table t_ba (a int not null, b int not null, pad text);
insert into t_ab select g % 20, (g / 20) % 5000, 'x' from generate_series(1, 100000) g;
insert into t_ba select * from t_ab;
create index t_ab_idx on t_ab (a, b);
create index t_ba_idx on t_ba (b, a);
vacuum analyze t_ab;
vacuum analyze t_ba;

create function probe(q text)
returns table (node text, searches int, buffers bigint)
language plpgsql as $$
declare j jsonb;
begin
  execute 'explain (analyze, buffers, costs off, timing off, summary off, format json) ' || q into j;
  return query select j -> 0 -> 'Plan' ->> 'Node Type',
                      (j -> 0 -> 'Plan' ->> 'Index Searches')::int,
                      (j -> 0 -> 'Plan' ->> 'Shared Hit Blocks')::bigint + (j -> 0 -> 'Plan' ->> 'Shared Read Blocks')::bigint;
end $$;

select 'ab: a = 5 and b = 123' as q, * from probe('select a, b from t_ab where a = 5 and b = 123')
union all select 'ba: a = 5 and b = 123', * from probe('select a, b from t_ba where a = 5 and b = 123')
union all select 'ab: a = 5', * from probe('select a, b from t_ab where a = 5')
union all select 'ab: b = 123', * from probe('select a, b from t_ab where b = 123')
union all select 'ba: b = 123', * from probe('select a, b from t_ba where b = 123')
union all select 'ba: a = 5', * from probe('select a, b from t_ba where a = 5');

select 'ab: a = 5 and b between 100 and 200' as q, * from probe('select a, b from t_ab where a = 5 and b between 100 and 200')
union all select 'ba: a = 5 and b between 100 and 200', * from probe('select a, b from t_ba where a = 5 and b between 100 and 200')
union all select 'ab: a between 5 and 7 and b = 123', * from probe('select a, b from t_ab where a between 5 and 7 and b = 123')
union all select 'ba: a between 5 and 7 and b = 123', * from probe('select a, b from t_ba where a between 5 and 7 and b = 123')
union all select 'ab: a in (1, 2, 3) and b = 123', * from probe('select a, b from t_ab where a in (1, 2, 3) and b = 123')
union all select 'ab: a in (1, 11, 19) and b = 123', * from probe('select a, b from t_ab where a in (1, 11, 19) and b = 123');

select 't_ab_idx' as idx, pg_relation_size('t_ab_idx') / 8192 as pages
union all select 't_ba_idx', pg_relation_size('t_ba_idx') / 8192;

set enable_seqscan = off;
select 'ba: a = 5 (seqscan off)' as q, * from probe('select a, b from t_ba where a = 5');
```

```text
 q                     | node            | searches | buffers
-----------------------+-----------------+----------+---------
 ab: a = 5 and b = 123 | Index Only Scan | 1        | 3
 ba: a = 5 and b = 123 | Index Only Scan | 1        | 3
 ab: a = 5             | Index Only Scan | 1        | 16
 ab: b = 123           | Index Only Scan | 21       | 46
 ba: b = 123           | Index Only Scan | 1        | 3
 ba: a = 5             | Seq Scan        | NULL     | 541
(6 rows)

 q                                   | node            | searches | buffers
-------------------------------------+-----------------+----------+---------
 ab: a = 5 and b between 100 and 200 | Index Only Scan | 1        | 3
 ba: a = 5 and b between 100 and 200 | Index Only Scan | 1        | 8
 ab: a between 5 and 7 and b = 123   | Index Only Scan | 3        | 7
 ba: a between 5 and 7 and b = 123   | Index Only Scan | 1        | 3
 ab: a in (1, 2, 3) and b = 123      | Index Only Scan | 3        | 7
 ab: a in (1, 11, 19) and b = 123    | Index Only Scan | 3        | 7
(6 rows)

 idx      | pages
----------+-------
 t_ab_idx | 276
 t_ba_idx | 276
(2 rows)

 q                       | node            | searches | buffers
-------------------------+-----------------+----------+---------
 ba: a = 5 (seqscan off) | Index Only Scan | 1        | 276
(1 row)
```

Natijani ketma-ket o'qiymiz. Birinchi jadval (`a = 5 AND b = 123`): ikkala tartibda ham 1 qidiruv va 3 sahifa: ikkala ustunga tenglik bo'lganda tartib farq qilmaydi. `ab: a = 5`: faqat birinchi ustunga shart bo'lsa ham (a, b) indeksi bitta qidiruv bilan ishlaydi (16 sahifa), ya'ni `(a)` ning o'zi alohida indeks kerak emas. `ab: b = 123` skip scan: 21 qidiruv va 46 sahifa, `ba: b = 123` esa 1 qidiruv va 3 sahifa. `ba: a = 5` uchun planner Seq Scan tanladi (541 buffer): `b` 5000 xil qiymatli, shuning uchun skip scan 5000 qidiruv talab qilardi. `enable_seqscan = off` bilan indeks 1 qidiruv bilan 276 sahifani, ya'ni butun indeksni o'qidi.

Ikkinchi jadval so'rov shakllari bo'yicha farqni ko'rsatadi. `a = 5 AND b BETWEEN 100 AND 200`: (a, b) 3 sahifa, (b, a) 8 sahifa, chunki (b, a) da oraliq `b` bo'yicha cheklanadi va unga `a` bo'yicha tegishli bo'lmagan yozuvlar ham kiradi. `a BETWEEN 5 AND 7 AND b = 123` da teskari: (a, b) 3 qidiruv va 7 sahifa, (b, a) 1 qidiruv va 3 sahifa. Ya'ni qoida "birinchi ustun noyobroq bo'lsin" emas: tenglik shartli ustun oldinda, diapazon shartli ustun oxirda. `IN` ro'yxatida har element uchun bitta qidiruv (3 ta), hajm esa ikkala indeksda bir xil (276 sahifa).

### 2. ORDER BY va aralash tartib

`feed` jadvalida har foydalanuvchining ballari bor. Avval oddiy `(user_id, score)` indeksi, keyin `(user_id ASC, score DESC)` indeksi bilan rejalarni solishtiramiz. `costs off` rejani barqaror qiladi.

```pg run
create table feed (user_id int not null, score int not null, id int generated always as identity);
insert into feed (user_id, score) select g % 100, (g * 7919) % 10007 from generate_series(1, 50000) g;
create index feed_plain_idx on feed (user_id, score);
vacuum analyze feed;

explain (costs off) select * from feed where user_id = 7 order by score desc limit 5;
explain (costs off) select * from feed order by user_id, score limit 5;
explain (costs off) select * from feed order by user_id, score desc limit 5;
create index feed_mixed_idx on feed (user_id asc, score desc);
explain (costs off) select * from feed order by user_id, score desc limit 5;
```

```text
Limit
  ->  Index Scan Backward using feed_plain_idx on feed
        Index Cond: (user_id = 7)

Limit
  ->  Index Scan using feed_plain_idx on feed

Limit
  ->  Incremental Sort
        Sort Key: user_id, score DESC
        Presorted Key: user_id
        ->  Index Scan using feed_plain_idx on feed

Limit
  ->  Index Scan using feed_mixed_idx on feed
```

Birinchi so'rovda `user_id` tenglik, shuning uchun indeks teskari o'qiladi (`Index Scan Backward`) va `score DESC` tartibi saralashsiz chiqadi. Ikkinchi so'rov uchun indeks to'g'ri yo'nalishda tartibni beradi. Uchinchisida `user_id` o'sish, `score` kamayish tartibi: oddiy indeks bunday tartibni bera olmaydi va reja `Incremental Sort` qiladi (`Presorted Key: user_id`): indeks `user_id` bo'yicha tartiblangan oqim beradi, `score` ni har guruh ichida saralaydi. `(user_id ASC, score DESC)` indeksi yaratilgach, shu so'rov saralashsiz oddiy `Index Scan` bo'ladi.

### Mashq: ustunlar tartibini tuzatish

Starter `bookings` jadvali va `(night, hotel_id)` indeksini yaratadi. So'rovda `hotel_id` tenglik, `night` diapazon. Indeksni almashtiring (tenglik oldinda) va eskisini olib tashlang.

```pg run
create table bookings (id int generated always as identity, hotel_id int not null, night date not null, guests int not null);
insert into bookings (hotel_id, night, guests)
select g % 200, date '2026-01-01' + ((g / 200) % 300), 1 + g % 4 from generate_series(1, 60000) g;
create index bookings_night_hotel_idx on bookings (night, hotel_id);
vacuum analyze bookings;

explain (costs off)
select hotel_id, night from bookings
where hotel_id = 17 and night between date '2026-03-01' and date '2026-03-07'
order by night;
```

```pg test
select 'bookings da (hotel_id, night) ustunlari tartibida indeks bor' as test,
       exists (select 1 from pg_index i
               join pg_attribute a1 on a1.attrelid = i.indrelid and a1.attnum = i.indkey[0]
               join pg_attribute a2 on a2.attrelid = i.indrelid and a2.attnum = i.indkey[1]
               where i.indrelid = 'bookings'::regclass and i.indnkeyatts = 2
                 and a1.attname = 'hotel_id' and a2.attname = 'night') as ok;
select '(night, hotel_id) indeksi olib tashlangan' as test,
       not exists (select 1 from pg_index i
                   join pg_attribute a1 on a1.attrelid = i.indrelid and a1.attnum = i.indkey[0]
                   where i.indrelid = 'bookings'::regclass and a1.attname = 'night') as ok;
create function bk_plan() returns jsonb language plpgsql as $f$
declare j jsonb;
begin
  execute $q$explain (analyze, buffers, costs off, timing off, summary off, format json)
    select hotel_id, night from bookings
    where hotel_id = 17 and night between date '2026-03-01' and date '2026-03-07'
    order by night$q$ into j;
  return j -> 0 -> 'Plan';
end $f$;
select 'so''rov Index Only Scan ishlatadi' as test,
       bk_plan() ->> 'Node Type' = 'Index Only Scan' as ok;
select 'Index Searches 1 ga teng' as test,
       (bk_plan() ->> 'Index Searches')::int = 1 as ok;
select 'o''qilgan sahifalar 4 dan oshmaydi' as test,
       (bk_plan() ->> 'Shared Hit Blocks')::bigint + (bk_plan() ->> 'Shared Read Blocks')::bigint <= 4 as ok;
select 'jadval o''zgarmagan: 60000 qator' as test,
       (select count(*) from bookings) = 60000 as ok;
```

## Qachon qo'llamaslik kerak

- Har so'rov uchun alohida ko'p ustunli indeks yaratmang. Har yangi indeks har `INSERT` va non-HOT `UPDATE` da yozuv qo'shadi (48-darsda). Avval haqiqiy so'rovlarni toping, ularni umumiy prefiks bilan guruhlang va ikki-uch indeksga siqing.
- Prefiksi mavjud indeksning boshi bo'lgan alohida indeks (masalan, `(a)` va `(a, b)`) ko'pincha ortiqcha. `(a)` kichikligi uchun foyda beradigan kam hollarni o'lchab ko'ring.
- Skip scan'ga tayanib ustunlar tartibini e'tiborsiz qoldirmang. U boshdagi ustun kam xil qiymatli bo'lgandagina arzon: laboratoriyada 20 xil qiymat 21 qidiruv va 46 sahifa bo'ldi, to'g'ri tartibda esa 3 sahifa.
- "Eng noyob ustun birinchi" yoki "eng kam noyob birinchi" kabi qoidaga ko'r-ko'rona ishonmang. Tartibni so'rov shartlari belgilaydi: tenglik, keyin diapazon yoki `ORDER BY`. Bir xil ustunlar bilan bir necha so'rov shakli bo'lsa, hammasiga mos tartib bo'lmasligi mumkin va ular alohida indeks talab qilishi mumkin.
- Ko'p ustunli indeksga "ehtiyot uchun" ustun qo'shmang. Har qo'shimcha ustun kalitni kattalashtiradi, pivot'larni kengaytiradi va indeksni ko'proq yangilanishga duchor qiladi. Faqat qo'shimcha ustun (masalan, index-only scan uchun) kerak bo'lsa, `INCLUDE` yaxshiroq (41-darsda).

## Production'da

- Ko'p ustunli indekslarni kuzating: `pg_stat_user_indexes.idx_scan`. Nol bo'lgan va boshqa indeksning prefiksi bo'lgan indekslar ortiqcha nomzodlar (48-darsda).
- Yangi indeks shaklini real so'rov bilan tekshiring: `EXPLAIN (ANALYZE, BUFFERS)`. `Index Searches` soni va `Buffers` bu darsdagi asosiy ko'rsatkichlar. `Index Searches` bir necha yuzdan oshsa, skip scan yoki katta `IN` ro'yxati ishlayotgan bo'lishi mumkin.
- ORM va hisobot so'rovlari tez-tez `ORDER BY a, b DESC` kabi aralash tartib so'raydi. Reja `Incremental Sort` yoki `Sort` ko'rsatsa va `LIMIT` kichik bo'lsa, mos aralash tartibli indeks to'g'ri yechim bo'lishi mumkin, lekin avval shu so'rov qanchalik tez-tez ishlashini hisoblang.
- Indeksni almashtirganda eski va yangi indeksni bir vaqtda ushlab turib (yangisini `CREATE INDEX CONCURRENTLY` bilan, 47-darsda), planner yangisini tanlayotganini tekshiring va keyin eskisini `DROP INDEX CONCURRENTLY` bilan olib tashlang.
- Boshdagi ustun kam xil qiymatli, lekin skip scan samarasiz bo'lsa (ko'p `Index Searches`), shu ustunga mos prefiks yoki alohida indeks yaratishni o'ylang. PostgreSQL 18 dan oldingi versiyalarda skip scan umuman yo'q, shuning uchun versiyani tekshiring.

## Xulosa

- Ko'p ustunli B-tree yozuvlari ustunlar bo'yicha leksikografik tartibda turadi. Boshdagi ustunlardagi tenglik va birinchi tengliksiz ustundagi tengsizlik indeksning o'qiladigan oralig'ini cheklaydi; qolgan shartlar faqat indeks ichida filtrlanadi.
- Ustunlar tartibini so'rov shartlari belgilaydi: tenglik ustunlari oldin, diapazon yoki `ORDER BY` ustuni oxirda. Laboratoriyada bir xil ikki shartli so'rov (a, b) da 3 qidiruv va 7 sahifa, (b, a) da 1 qidiruv va 3 sahifa talab qildi, indeks hajmi esa bir xil (276 sahifa).
- Skip scan (PostgreSQL 18 dan) boshdagi ustunsiz so'rovni har qiymat uchun qidiruvga aylantiradi: u kam xil qiymatli ustunda arzon (21 qidiruv, lekin planner tanlasa), ko'p xil qiymatda planner to'liq indeks yoki jadval scan'ini afzal ko'radi. `Index Searches` shuni ko'rsatadi.
- `ORDER BY a, b DESC` oddiy `(a, b)` indeksida saralashni (Incremental Sort) talab qiladi; `(a ASC, b DESC)` indeksi uni yo'qotadi.
- Prefiksi mavjud indeksning boshi bo'lgan alohida indeks ko'pincha ortiqcha; har qo'shimcha indeks yozuv narxini oshiradi.
- Keyingi dars: index-only scan, visibility map va INCLUDE.
