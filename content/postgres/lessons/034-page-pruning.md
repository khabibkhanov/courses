---
n: 34
slug: page-pruning
title: "Page pruning va HOT chain tozalash"
summary: "HOT update nima (indekslanmagan ustun o'zgarganda yangi versiya bir sahifada qoladi va indeksga yozilmaydi), HOT chain va heap-only tuple, page pruning'ning qachon va kim tomonidan ishga tushishi (heap_page_prune_opt, pd_prune_xid, 10% yoki fillfactor chegarasi), redirect line pointer va LP_DEAD farqi, nega HOT bo'lmagan versiyalarni faqat VACUUM tozalaydi. Laboratoriyada pageinspect bilan chain, redirect va prune natijasi."
duration: 55
sources:
  - id: src-hot
    note: "src/backend/access/heap/README.HOT va pruneheap.c: HOT shartlari, HEAP_HOT_UPDATED va HEAP_ONLY_TUPLE bayroqlari (infomask2), redirect line pointer, heap_page_prune_opt ichidagi chegara (PageIsFull yoki bo'sh joy max(fillfactor, BLCKSZ/10) dan kam), shartli cleanup lock"
  - id: pg-hot
    note: "Hujjatdagi 'Heap-Only Tuples' bo'limi va storage page layout: HOT update indeks yozuvini talab qilmasligi, fillfactor bilan sahifada joy qoldirish"
  - id: pg-pageinspect
    note: "pageinspect: heap_page_items (lp_flags, t_ctid, t_infomask2) va page_header (lower, upper, prune_xid); lp_flags qiymatlari 0 unused, 1 normal, 2 redirect, 3 dead"
quiz:
  - q: "UPDATE jadvaldagi indekslanmagan ustunni o'zgartirdi va sahifada yangi versiya uchun joy bor. Nima sodir bo'ladi?"
    options:
      - "Yangi versiya boshqa sahifaga yoziladi va hamma indekslarga yangi yozuv qo'shiladi"
      - "Eski versiya darhol o'chiriladi, chunki bunday UPDATE qiymatni joyida yozadi"
      - "Yangi versiya shu sahifaga heap-only tuple bo'lib yoziladi, indekslarga yozuv qo'shilmaydi"
      - "Yangi versiya shu sahifaga yoziladi, lekin har indeksga baribir yangi yozuv qo'shiladi"
    answer: 2
    explain: "Bu HOT update: eski versiya HEAP_HOT_UPDATED belgisini oladi, yangi versiya HEAP_ONLY_TUPLE bo'ladi va indekslar hamon chain boshidagi (root) line pointer'ga ishora qiladi. Hech bir indeks yozuvi qo'shilmagani uchun UPDATE arzonroq."
  - q: "Quyidagilardan qaysi biri UPDATE'ni HOT bo'lishiga to'sqinlik qiladi?"
    options:
      - "O'zgargan ustun indeksda qatnashishi yoki sahifada joy yetmasligi"
      - "Jadvalda birlamchi kalit borligi, uning qiymati o'zgarmasa ham"
      - "UPDATE'ning BEGIN bilan ochilgan tranzaksiya ichida bajarilishi"
      - "Jadval hajmining 1 GB dan oshib, bir nechta segmentga bo'linishi"
    answer: 0
    explain: "HOT uchun ikki shart: o'zgargan ustunlar hech bir indeksda qatnashmasligi va yangi versiya eskisi bilan bir sahifaga sig'ishi. Birlamchi kalitning mavjudligi yoki tranzaksiya HOT'ga to'sqinlik qilmaydi, qiymati o'zgarmasa indeks yozuvi kerak emas."
  - q: "Page pruning'ni kim va qachon ishga tushiradi?"
    options:
      - "Autovacuum worker: har autovacuum_naptime oralig'ida navbatdagi sahifalarni tozalaydi"
      - "Sahifaga kirgan oddiy backend (joy kam va eski versiya bo'lsa), VACUUM ham"
      - "Checkpointer: checkpoint paytida dirty sahifalarni diskka yozishdan oldin tozalaydi"
      - "Faqat VACUUM FULL: u jadvalni qayta yozayotganda eski versiyalarni tashlab ketadi"
    answer: 1
    explain: "heap_page_prune_opt sahifaga kirishda chaqiriladi va shartlar (yaroqli prune_xid, eski versiya hamma uchun ko'rinmas, bo'sh joy chegaradan kam yoki PageIsFull) bajarilsa va cleanup lock shartli olinsa, sahifani tozalaydi. VACUUM'ning heap scan bosqichi ham prune+freeze qiladi (30-dars)."
  - q: "Pruning'dan keyin HOT chain boshidagi line pointer qanday holatga tushadi va oraliqdagi o'lik heap-only tuple'lar nima bo'ladi?"
    options:
      - "Boshi unused bo'ladi, oraliqdagi o'lik versiyalar esa VACUUM'gacha dead bo'lib qoladi"
      - "Hamma line pointer normal holatda qoladi, o'lik versiyalarning xmax'i tozalanadi"
      - "Hamma line pointer darhol unused bo'ladi va indekslar tirik versiyaga qayta yoziladi"
      - "Boshi redirect bo'ladi, oraliqdagi o'lik heap-only tuple'lar esa darhol unused bo'ladi"
    answer: 3
    explain: "Indekslar root line pointer'ga ishora qilgani uchun u o'chirilmaydi, LP_REDIRECT bo'ladi va tirik versiyaga yo'naltiradi. Heap-only tuple'larga indeks yozuvi yo'q, shuning uchun ularning line pointer'lari bevosita LP_UNUSED bo'ladi va qayta ishlatiladi. Laboratoriyada 53 versiyadan 1 redirect va 1 tirik qoldi."
  - q: "HOT bo'lmagan UPDATE'lar (indekslangan ustun o'zgargan) ko'p. Pruning ulardan keyin nima qoldiradi va oxirgi tozalashni kim bajaradi?"
    options:
      - "Pruning tanani ham, uyani ham unused qiladi, shuning uchun VACUUM'ga ish qolmaydi"
      - "LP_DEAD line pointer qoladi, uni indekslar tozalangach VACUUM unused qiladi"
      - "Pruning bunday versiyalarga tegmaydi: u faqat HOT chain'lardagi tuple'larni tozalaydi"
      - "Pruning tana va uyani o'chiradi, indeks yozuvlarini esa keyin checkpointer tozalaydi"
    answer: 1
    explain: "Prune dead tuple tanasini bo'shatadi (joy qaytadi), lekin line pointer LP_DEAD sifatida qoladi, chunki indekslar ishora qiladi. Indeks yozuvlarini faqat VACUUM index vacuum bosqichida tozalaydi, shundan keyin heap vacuum line pointer'ni LP_UNUSED qiladi. Laboratoriyada nohot jadvalida 52 LP_DEAD qoldi."
  - q: "Jadvalda tez-tez UPDATE bo'ladi va indekslanmagan ustun o'zgaradi, lekin deyarli hamma UPDATE'lar HOT bo'lmayapti. Eng ehtimolli sabab va yechim qaysi?"
    options:
      - "Sahifalar to'la va yangi versiyaga joy yo'q: fillfactor'ni 100 dan pastga tushirish kerak"
      - "autovacuum o'chirilgan: HOT u yoqilgandagina ishlaydi, shuning uchun uni yoqish kerak"
      - "Jadvalda TOAST ustun bor: bunday jadvalda HOT bo'lmaydi, ustunni ajratish kerak"
      - "max_connections kichik: pruning uchun backend yetishmaydi, qiymatni oshirish kerak"
    answer: 0
    explain: "Sahifa to'lib qolsa yangi versiya boshqa sahifaga ketadi va HOT bo'lmaydi. Fillfactor (masalan 80-90) sahifada joy qoldiradi. Ikkinchi mumkin bo'lgan sabab: o'zgaradigan ustun biror indeksda qatnashishi. Autovacuum HOT'ga bevosita bog'liq emas, pruning'ni backend'lar ham qiladi."
task:
  title: "Keraksiz indeks HOT'ni to'sib turibdi"
  prompt: |
    `orders` jadvalidagi bitta qator 20 marta yangilanadi (`status` va `touched_at` o'zgaradi). Jadvalda `touched_at` ustuniga indeks bor, shuning uchun har bir UPDATE HOT bo'lmaydi: sahifada heap-only tuple'lar yo'q. Hech bir so'rov `touched_at` bo'yicha qidirmaydi, indeks keraksiz.

    Vazifa: 20 ta UPDATE'dan oldin (starter'dagi izoh o'rniga) keraksiz indeksni olib tashlang, shunda UPDATE'lar HOT bo'ladi. Birlamchi kalitga va jadvalga tegmang, UPDATE'larni o'zgartirmang.
  lang: sql
  starter: |
    create extension pageinspect;
    create table orders (id int primary key, status text, touched_at int, pad text) with (fillfactor = 100);
    create index orders_touched_idx on orders (touched_at);
    insert into orders values (1, 'new', 0, repeat('x', 100));

    -- Bu yerga yozing

    update orders set status = 'step1', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step2', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step3', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step4', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step5', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step6', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step7', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step8', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step9', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step10', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step11', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step12', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step13', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step14', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step15', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step16', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step17', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step18', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step19', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step20', touched_at = touched_at + 1 where id = 1;

    select count(*) filter (where (t_infomask2 & 32768) <> 0) as heap_only,
           count(*) filter (where (t_infomask2 & 16384) <> 0) as hot_updated,
           count(*) as versions
    from heap_page_items(get_raw_page('orders', 0));
  solution: |
    create extension pageinspect;
    create table orders (id int primary key, status text, touched_at int, pad text) with (fillfactor = 100);
    create index orders_touched_idx on orders (touched_at);
    insert into orders values (1, 'new', 0, repeat('x', 100));

    drop index orders_touched_idx;

    update orders set status = 'step1', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step2', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step3', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step4', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step5', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step6', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step7', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step8', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step9', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step10', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step11', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step12', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step13', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step14', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step15', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step16', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step17', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step18', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step19', touched_at = touched_at + 1 where id = 1;
    update orders set status = 'step20', touched_at = touched_at + 1 where id = 1;

    select count(*) filter (where (t_infomask2 & 32768) <> 0) as heap_only,
           count(*) filter (where (t_infomask2 & 16384) <> 0) as hot_updated,
           count(*) as versions
    from heap_page_items(get_raw_page('orders', 0));
  solutionNotes: |
    - HOT uchun yangilanayotgan ustunlar hech bir indeksda qatnashmasligi kerak. `touched_at` indeksda bo'lgani uchun har bir UPDATE yangi indeks yozuvi talab qildi va HOT bo'lmadi.
    - Indeksni olib tashlagandan keyin 20 ta UPDATE 20 ta heap-only tuple hosil qiladi: eski versiyada `HEAP_HOT_UPDATED`, yangisida `HEAP_ONLY_TUPLE`.
    - Indeks kerak bo'lsa, boshqa yo'l yo'q: yo ustunni yangilamaslik, yo HOT'dan voz kechish. Indeks yozuvlari narxi (yozish va keyin VACUUM'da tozalash) shu indeks foydasi bilan solishtiriladi.
    - Jadval qatorlari yangilangandan keyin, hali pruning bo'lmagani uchun chain to'liq ko'rinadi. Pruning chain'ni redirect va bitta tirik versiyaga qisqartiradi.
  checklist:
    - "HOT update shartlarini (indekslanmagan ustun va bir sahifada joy) ayta olaman"
    - "Keraksiz indeksni topib olib tashladim"
    - "heap_only va hot_updated sonlari 20 atrofida ekanini tekshirdim"
    - "Pruning'dan keyin chain nimaga aylanishini tushuntira olaman"
---

## Muammo

Jadvalda `id` va `status` ustunlari bor, `status` indekslanmagan. Tizim har sekundda bitta qatorning statusini o'zgartiradi. Hisob-kitob oddiy: har UPDATE yangi tuple versiyasi, eski versiya dead tuple. Autovacuum ularni bir necha daqiqada tozalaydi, shundan keyin joy qayta ishlatiladi. Lekin jadval o'z o'lchamidan o'sib ketmayapti, autovacuum esa deyarli ish qilmayapti. Nima uchun?

Chunki PostgreSQL ikkita oddiy narsani qiladi, ular autovacuum'dan ancha oldin ishlaydi. Birinchisi: indekslanmagan ustun yangilansa, yangi versiya o'sha sahifaga yoziladi va hech bir indeksga qo'shilmaydi (HOT update). Ikkinchisi: keyingi safar sahifaga kirgan oddiy so'rov sahifa to'layotganini ko'rsa, o'zi eski versiyalarni tozalab, joyni qaytaradi (page pruning). Ikkalasi birgalikda UPDATE ko'p bo'lgan jadvalda VACUUM'ga bo'lgan ehtiyojni va indekslar o'sishini keskin kamaytiradi.

29 va 30-darslarda dead tuple'lar va VACUUM'ning uch bosqichini ko'rdik. Bu darsda VACUUM'dan oldingi qatlam: sahifa ichidagi tozalash. Uni tushunmasdan fillfactor, "nega bu jadvalda HOT yo'q" va "nega bu jadvalda indekslar bloat qilyapti" degan savollarga javob berib bo'lmaydi.

## Asosiy g'oya

**HOT (Heap-Only Tuple) update.** Odatda UPDATE yangi tuple yaratadi va har bir indeksga yangi yozuv qo'shadi, chunki yangi versiyaning `ctid` manzili boshqa. HOT'da shart bor: yangilangan ustunlar hech bir indeksda qatnashmasligi va yangi versiya eskisi turgan sahifada joy topishi kerak. Shunda indekslarga tegilmaydi: ular avvalgidek chain boshidagi line pointer'ga ishora qiladi, eski versiya `t_ctid` orqali yangisiga bog'lanadi. Eski versiyada `HEAP_HOT_UPDATED` (infomask2 ning 0x4000 biti), yangisida `HEAP_ONLY_TUPLE` (0x8000 biti) o'rnatiladi. Heap-only tuple'ga indeks to'g'ridan-to'g'ri ishora qilmaydi: unga faqat chain orqali kelinadi.

**Page pruning.** Sahifa ichida chain uzayib boradi. Pruning shu chain'ni qisqartiradi: hamma tranzaksiyalar uchun ko'rinmas bo'lgan o'lik versiyalarni olib tashlaydi va joyni sahifa ichida birlashtiradi (defragmentatsiya). Muhimi: u indekslarni tozalamaydi va WAL'ga faqat bitta yozuv qo'shadi, shuning uchun uni oddiy backend arzon qiladi. VACUUM'ning heap scan bosqichi ham pruning qiladi: u shu tozalash mantiqini chaqiradi (30-dars).

**Chain tuzilishi pruning'dan keyin.** Chain boshidagi line pointer o'chirilmaydi, chunki indekslar unga ishora qiladi. U `LP_REDIRECT` bo'lib, birinchi tirik versiyaga yo'naltiradi. Oraliqdagi o'lik heap-only tuple'lar va ularning line pointer'lari to'g'ridan-to'g'ri `LP_UNUSED` bo'ladi, chunki ularga indeks yozuvi yo'q. Chain'ning o'zi o'lik bo'lsa (masalan, qator o'chirilgan), boshi `LP_DEAD` bo'ladi va uning indeks yozuvlarini keyinroq VACUUM tozalaydi.

**Indeks orqali o'qish.** Indeks skanerlashda backend indeks yozuvidan chain boshidagi line pointer'ga keladi va `t_ctid` bo'ylab chain'ni kuzatib, snapshot'ga ko'rinadigan versiyani topadi. Chain uzun bo'lsa, har bir o'qish ko'p tuple'ni ko'rib chiqadi. Pruning shu sababli ham foydali: u chain'ni bitta tirik versiyagacha qisqartiradi, redirect esa bu qisqartirishni indekslarga umuman bildirmasdan amalga oshiradi. Indeks va chain boshi o'rtasidagi bog'lanish hech qachon o'zgarmaydi, o'zgargan narsa faqat chain boshidan keyingi qism.

## Chuqurroq: qachon va kim tozalaydi

### Pruning'ning ishga tushishi

Sahifaga kirishda (SELECT yoki UPDATE yoki DELETE bilan) backend `heap_page_prune_opt` ni chaqiradi. U bir necha tekshiruvdan o'tadi:

1. Server tiklanish rejimida bo'lmasligi kerak (u WAL yoza olmaydi).
2. Sahifa sarlavhasida `pd_prune_xid` to'g'ri bo'lishi kerak: UPDATE yoki DELETE sahifaga "bu yerda tozalash mumkin bo'lgan narsa paydo bo'ldi" deb eng eski xid'ni yozib qo'yadi.
3. Shu xid barcha tranzaksiyalar uchun o'tmishda bo'lishi kerak (ya'ni uni hech bir snapshot hali ko'rishi mumkin emas). Uzoq ochiq tranzaksiya buni to'sadi: xuddi VACUUM kabi.
4. Sahifa to'la bo'lishi kerak: oldingi UPDATE yangi versiya uchun joy topolmaganda `PD_PAGE_FULL` belgisi qo'yiladi, yoki bo'sh joy `max(fillfactor bo'yicha qoldirilgan joy, BLCKSZ/10)` dan kam, ya'ni kamida 10% (8 KB sahifada 819 bayt).
5. Shundan keyingina cleanup lock shartli ravishda olinadi. Boshqa backend sahifani pin qilib turgan bo'lsa, pruning jim o'tkazib yuboriladi va keyingi safarga qoladi.

Bu shartlar shu uchun kerak: pruning bepul emas (buffer'ni eksklyuziv bloklaydi, WAL yozadi), shuning uchun u har kirishda emas, kerak bo'lganda ishlaydi. Natijada sahifa to'lishga yaqinlashguncha eski versiyalar yig'iladi, so'ng birinchi kirgan so'rov hammasini bir martada tozalaydi. Bu odatda SELECT, UPDATE va DELETE paytida bo'ladi; `INSERT ... VALUES` odatda sahifani pruning uchun tekshirmaydi.

19 da on-access pruning yana bir ish qiladi: agar jadvalga faqat o'qish kerak bo'lsa (masalan, oddiy SELECT) va pruning sahifani hamma uchun ko'rinadigan qilsa, u sahifani visibility map'da all-visible deb belgilashi mumkin. Bu index-only scan va VACUUM uchun foydali.

### Pruning nimani tozalay olmaydi

Pruning faqat sahifa ichida ishlaydi va indekslarga tegmaydi. HOT bo'lmagan UPDATE'da eski versiyaga indeks yozuvi ishora qiladi. Pruning tuple tanasini (ma'lumotni) bo'shatadi, lekin line pointer'ni `LP_DEAD` sifatida qoldiradi: indeks yozuvi hali o'sha raqamga qaraydi. Faqat VACUUM index vacuum bosqichida indeks yozuvlarini o'chirgandan keyin heap vacuum bosqichida line pointer'ni `LP_UNUSED` qila oladi (30-dars). Shuning uchun HOT bo'lmagan UPDATE'lar ko'p jadvalda autovacuum muhim bo'lib qoladi, HOT ko'p jadvalda esa deyarli kerak emas.

Xuddi shu sabab bilan HOT indekslarni ham bloat'dan saqlaydi: indekslangan ustun o'zgarmasa, indeks yozuvlari ko'paymaydi.

### HOT'ni to'sadigan narsalar va fillfactor

HOT bo'lmasligining ikki sababi bor: o'zgargan ustun biror indeksda qatnashadi (ifodali yoki qisman indeksdagi ustun ham hisobga olinadi), yoki sahifada yangi versiya uchun joy yo'q. Ikkinchisiga qarshi `fillfactor` bor: `ALTER TABLE ... SET (fillfactor = 85)` sahifaning 15% ini INSERT uchun emas, UPDATE'lar uchun ajratib qo'yadi. Eski sahifalarga bu o'zgarish ta'sir qilmaydi, ular qayta yozilganda (REPACK, 33-dars) yangi qiymat qo'llanadi. Ko'p UPDATE bo'ladigan va indekslari kam jadvalda fillfactor 80 dan 90 gacha qiymat tavsiya etiladi, faqat INSERT qilinadigan jadvalda 100 qoladi.

## Misol: chain, redirect va LP_DEAD

Birinchi tajribada bitta qatorni 52 marta yangilaymiz. `id` birlamchi kalit, `v` indekslanmagan, shuning uchun hammasi HOT. Pruning ishga tushmasdan oldingi holat va `SELECT` dan keyingi holat yonma-yon:

```pg run
create extension pageinspect;
create table hot (id int primary key, v int, pad text) with (fillfactor = 100);
insert into hot values (1, 0, repeat('x', 100));
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;
update hot set v = v + 1 where id = 1;

create view items as
select lp, lp_flags, t_ctid,
       (t_infomask2 & 16384) <> 0 as hot_updated,
       (t_infomask2 & 32768) <> 0 as heap_only
from heap_page_items(get_raw_page('hot', 0));

create view summary as
select count(*) as items,
       count(*) filter (where lp_flags = 1) as normal,
       count(*) filter (where lp_flags = 2) as redirect,
       count(*) filter (where lp_flags = 3) as dead,
       count(*) filter (where lp_flags = 0) as unused,
       count(*) filter (where heap_only) as heap_only
from items;

select * from summary;
select lp, lp_flags, t_ctid, hot_updated, heap_only from items order by lp limit 3;
select upper - lower as free_bytes, prune_xid::text from page_header(get_raw_page('hot', 0));

select * from hot;

select * from summary;
select upper - lower as free_bytes, prune_xid::text from page_header(get_raw_page('hot', 0));
select lp, lp_flags, t_ctid from items where lp_flags <> 0 order by lp;
```

```text
 items | normal | redirect | dead | unused | heap_only
-------+--------+----------+------+--------+-----------
 53    | 53     | 0        | 0    | 0      | 52
(1 row)

 lp | lp_flags | t_ctid | hot_updated | heap_only
----+----------+--------+-------------+-----------
 1  | 1        | (0,2)  | t           | f
 2  | 1        | (0,3)  | t           | t
 3  | 1        | (0,4)  | t           | t
(3 rows)

 free_bytes | prune_xid
------------+-----------
 748        | 664
(1 row)

 id | v  | pad
----+----+------------------------------------------------------------------------------------------------------
 1  | 52 | xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
(1 row)

 items | normal | redirect | dead | unused | heap_only
-------+--------+----------+------+--------+-----------
 53    | 1      | 1        | 0    | 51     | 1
(1 row)

 free_bytes | prune_xid
------------+-----------
 7820       | 0
(1 row)

 lp | lp_flags | t_ctid
----+----------+--------
 1  | 2        | NULL
 53 | 1        | (0,53)
(2 rows)
```

52 ta UPDATE'dan keyin sahifada 53 versiya bor, 52 tasi heap-only, chain `t_ctid` orqali bog'langan va bo'sh joy 748 bayt: 819 chegarasidan past, lekin pruning hali bo'lmagan, chunki uni faqat keyingi kirish ishga tushiradi. `pd_prune_xid` = 664: sahifada tozalash imkoniyati paydo bo'lgan eng eski xid, ya'ni birinchi eski versiyani yangilagan tranzaksiyaning xid'i. Oddiy `SELECT` dan keyin sahifa 7820 bayt bo'sh, 53 line pointer'dan faqat 2 tasi band: 1-chi `LP_REDIRECT` (flags = 2, `t_ctid` yo'q), 53-chi tirik versiya. 51 ta oraliq versiya `LP_UNUSED`. `prune_xid` nolga tushdi: sahifada tozalanadigan narsa qolmadi. Bu tozalashni autovacuum emas, SELECT'ning o'zi bajardi.

Ikkinchi tajribada xuddi shunday jadval, lekin `v` ustuniga indeks bor, shuning uchun UPDATE'lar HOT bo'lmaydi. `SELECT` dan keyin pruning nima qoldirganini va VACUUM'dan keyin nima o'zgarishini ko'ramiz:

```pg run
create extension pageinspect;
create table nohot (id int primary key, v int, pad text) with (fillfactor = 100);
create index nohot_v on nohot (v);
insert into nohot values (1, 0, repeat('x', 100));
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;
update nohot set v = v + 1 where id = 1;

create view items as
select lp, lp_flags, t_ctid,
       (t_infomask2 & 16384) <> 0 as hot_updated,
       (t_infomask2 & 32768) <> 0 as heap_only
from heap_page_items(get_raw_page('nohot', 0));

create view summary as
select count(*) as items,
       count(*) filter (where lp_flags = 1) as normal,
       count(*) filter (where lp_flags = 2) as redirect,
       count(*) filter (where lp_flags = 3) as dead,
       count(*) filter (where lp_flags = 0) as unused,
       count(*) filter (where heap_only) as heap_only
from items;

select * from summary;
select * from nohot;
select * from summary;
vacuum nohot;
select * from summary;
```

```text
 items | normal | redirect | dead | unused | heap_only
-------+--------+----------+------+--------+-----------
 53    | 53     | 0        | 0    | 0      | 0
(1 row)

 id | v  | pad
----+----+------------------------------------------------------------------------------------------------------
 1  | 52 | xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
(1 row)

 items | normal | redirect | dead | unused | heap_only
-------+--------+----------+------+--------+-----------
 53    | 1      | 0        | 52   | 0      | 0
(1 row)

 items | normal | redirect | dead | unused | heap_only
-------+--------+----------+------+--------+-----------
 53    | 1      | 0        | 0    | 52     | 0
(1 row)
```

Bu yerda hammasi boshqacha. Indeks bo'lgani uchun `heap_only` = 0: har bir yangi versiya alohida tuple va indeksda alohida yozuv. `SELECT` dan keyin 52 ta o'lik versiya `LP_DEAD` ga aylandi (dead = 52): tanalari bo'shatildi, lekin line pointer'lar qoldi, chunki `nohot_v` indeksi hali ularga ishora qiladi. Faqat `VACUUM` indeks yozuvlarini o'chirib, line pointer'larni `LP_UNUSED` qildi (unused = 52). Demak HOT bo'lmagan UPDATE'larning tozalash ishi ikki bosqichli va to'liq tugashi uchun VACUUM kerak.

Mashq: yuqoridagi `nohot` kabi, bu yerda ham indeks UPDATE'larni HOT bo'lishidan to'sib turibdi.

```pg run
create extension pageinspect;
create table orders (id int primary key, status text, touched_at int, pad text) with (fillfactor = 100);
create index orders_touched_idx on orders (touched_at);
insert into orders values (1, 'new', 0, repeat('x', 100));

-- Bu yerga yozing

update orders set status = 'step1', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step2', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step3', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step4', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step5', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step6', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step7', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step8', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step9', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step10', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step11', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step12', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step13', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step14', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step15', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step16', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step17', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step18', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step19', touched_at = touched_at + 1 where id = 1;
update orders set status = 'step20', touched_at = touched_at + 1 where id = 1;

select count(*) filter (where (t_infomask2 & 32768) <> 0) as heap_only,
       count(*) filter (where (t_infomask2 & 16384) <> 0) as hot_updated,
       count(*) as versions
from heap_page_items(get_raw_page('orders', 0));
```

```pg test
select 'UPDATE''lar HOT bo''lgan: heap-only tuple''lar 15 dan ko''p' as test,
       (select count(*) from heap_page_items(get_raw_page('orders', 0)) where (t_infomask2 & 32768) <> 0) > 15 as ok;
select 'jadvalda 1 ta tirik qator va oxirgi status' as test,
       (select count(*) from orders) = 1 and (select status from orders) = 'step20' as ok;
select 'birlamchi kalit indeksi saqlangan' as test,
       exists (select 1 from pg_indexes where tablename = 'orders' and indexname = 'orders_pkey') as ok;
select 'yangilanadigan ustunlarda indeks yo''q' as test,
       not exists (
         select 1 from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any (i.indkey)
         where i.indrelid = 'orders'::regclass and a.attname in ('status', 'touched_at')
       ) as ok;
select 'jadval fillfactor''i o''zgartirilmagan (100)' as test,
       (select reloptions::text from pg_class where relname = 'orders') = '{fillfactor=100}' as ok;
```

## Qachon qo'llamaslik kerak

- **HOT'ga hamma narsani qurbon qilmang.** Indeks so'rovlarni tezlashtirsa, UPDATE'ning HOT bo'lmasligi arziydi. Faqat hech kim ishlatmaydigan indekslarni olib tashlash mantiqli (35-darsda monitoring bilan topiladi).
- **Fillfactor'ni hamma jadvalda pasaytirmang.** U sahifalarni oldindan bo'sh qoldiradi: jadval kattaroq bo'ladi, keshga kamroq qator sig'adi. Faqat ko'p UPDATE bo'ladigan jadvallarda ishlating. Faqat INSERT'li jadvalda 100 qoldiring.
- **Pruning'ga ishonib autovacuum'ni o'chirmang.** Pruning faqat sahifaga kirilganda ishlaydi va indeks yozuvlarini tozalamaydi. HOT bo'lmagan UPDATE'lar, DELETE'lar va uzoq sahifalar uchun VACUUM kerak.
- **Pruning'ni majburlash mumkin deb o'ylamang.** Uni to'g'ridan-to'g'ri ishga tushiradigan buyruq yo'q; u xarajat va foyda hisobiga qarab o'zi ishlaydi. Tez natija kerak bo'lsa VACUUM chaqiriladi.
- **Standby'da pruning kutmang.** Tiklanish rejimida backend pruning qilmaydi: tozalash primary'dan WAL orqali keladi.

## Production'da

HOT samaradorligini `pg_stat_user_tables.n_tup_hot_upd` va `n_tup_upd` nisbati bilan kuzatish mumkin (stat hisoblagichlari haqiqiy serverda ishlaydi; laboratoriyada ular ishonchli emas, shuning uchun biz bu yerda `pageinspect` ishlatdik). Ko'p UPDATE bo'ladigan jadvalda HOT ulushi past bo'lsa, ikki narsani tekshiring: yangilanadigan ustunlar indekslarda qatnashayaptimi va sahifada joy yetyaptimi (fillfactor).

Indekslar sonini kamaytirish eng arzon HOT yaxshilash usuli. `pg_stat_user_indexes.idx_scan` nolga yaqin bo'lgan, yozuv ko'p bo'ladigan jadvaldagi indekslarni ko'rib chiqing; ularni olib tashlash HOT'ni oshiradi va indeks bloat'ini kamaytiradi. Birlamchi kalit va unique cheklovlarni olib tashlab bo'lmaydi, shuning uchun ularning ustunlarini yangilamaslik kerak (surrogate kalit).

Pruning ishlayotganini kuzatish uchun `pageinspect` bilan sahifani ochib ko'ring: `lp_flags` = 2 (redirect) va ko'p `LP_UNUSED` chain tozalanganini bildiradi, ko'p `LP_DEAD` esa HOT bo'lmagan versiyalar VACUUM kutayotganini. Bu tekshiruv faqat tashxis uchun: `pageinspect` sahifani o'qiydi, katta jadvalda hamma sahifani aylanib chiqmang. Muntazam monitoring uchun `n_tup_hot_upd` nisbati va autovacuum jurnali yetadi.

Uzoq tranzaksiyalar pruning'ni ham, VACUUM'ni ham to'sadi: eski xid hali ko'rinishi mumkin bo'lsa, versiyalarni olib tashlab bo'lmaydi. Kam o'zgaradigan, lekin qator-qatorlab tez yangilanadigan jadvallarda (queue, session) bu eng ko'p uchraydigan sabab (35-dars). Fillfactor'ni o'zgartirgandan keyin mavjud sahifalar o'zgarmaydi: yangi qiymatni qo'llash uchun jadvalni qayta yozish kerak (33-dars).

## Xulosa

- HOT update indekslangan ustun o'zgarmaganda va sahifada joy bo'lganda ishlaydi: yangi versiya o'sha sahifada heap-only tuple bo'ladi va hech bir indeksga yozilmaydi.
- Page pruning sahifaga kirgan oddiy backend tomonidan, `pd_prune_xid` to'g'ri va bo'sh joy `max(fillfactor, 10%)` dan kam bo'lganda, shartli cleanup lock bilan bajariladi.
- Pruning'dan keyin chain boshi `LP_REDIRECT` bo'ladi, oraliqdagi o'lik heap-only tuple'lar `LP_UNUSED` bo'ladi; HOT bo'lmagan o'lik tuple'lardan `LP_DEAD` qoladi va uni faqat VACUUM (index vacuum, keyin heap vacuum) bo'shatadi.
- Fillfactor sahifada HOT uchun joy qoldiradi; keraksiz indekslar HOT'ni to'sadi va olib tashlanishi kerak.
- Pruning indekslarni tozalamaydi va autovacuum o'rnini bosmaydi, lekin UPDATE ko'p jadvalda VACUUM'ga ehtiyojni keskin kamaytiradi.
